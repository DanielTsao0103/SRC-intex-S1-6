-- Preserve the original private grant. Additional permission to use an exact
-- source publicly is recorded and verified separately, never inferred.
CREATE TABLE field_consent_submission (
  consent_id bigint NOT NULL REFERENCES consent,
  version_no integer NOT NULL CHECK(version_no>0),
  recorded_by bigint NOT NULL REFERENCES account,
  recorded_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  granted_on date NOT NULL,
  policy_label text NOT NULL CHECK(length(btrim(policy_label)) BETWEEN 1 AND 120),
  policy_version_id bigint NOT NULL REFERENCES document_text_evidence,
  evidence_version_id bigint NOT NULL REFERENCES document_text_evidence,
  allows_story boolean NOT NULL, allows_media boolean NOT NULL,
  CHECK(allows_story OR allows_media), CHECK(policy_version_id<>evidence_version_id),
  PRIMARY KEY(consent_id,version_no)
);
CREATE TABLE field_consent_decision (
  consent_id bigint NOT NULL, version_no integer NOT NULL,
  decision text NOT NULL CHECK(decision IN ('verified','rejected')),
  reviewer bigint NOT NULL REFERENCES account, checked_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  reason text NOT NULL CHECK(length(btrim(reason)) BETWEEN 1 AND 700),
  PRIMARY KEY(consent_id,version_no), FOREIGN KEY(consent_id,version_no) REFERENCES field_consent_submission
);
CREATE TRIGGER consent_submission_history BEFORE UPDATE OR DELETE ON field_consent_submission FOR EACH ROW EXECUTE FUNCTION reject_history_mutation();
CREATE TRIGGER consent_decision_history BEFORE UPDATE OR DELETE ON field_consent_decision FOR EACH ROW EXECUTE FUNCTION reject_history_mutation();

CREATE FUNCTION guard_field_consent_submission() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE prior integer;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended('consent-evidence:'||NEW.consent_id,0));
  IF NOT EXISTS(SELECT 1 FROM consent c JOIN field_consent fc USING(consent_id) JOIN field_revision r USING(field_revision_id)
    JOIN field_entry e USING(field_entry_id) JOIN account a ON a.account_id=e.recorded_by
    WHERE c.consent_id=NEW.consent_id AND c.withdrawn_at IS NULL AND e.recorded_by=NEW.recorded_by AND a.disabled_at IS NULL)
    OR EXISTS(SELECT 1 FROM consent_evidence WHERE consent_id=NEW.consent_id)
  THEN RAISE EXCEPTION 'An active recorder and unwithdrawn unverified grant are required' USING ERRCODE='23514'; END IF;
  SELECT coalesce(max(version_no),0) INTO prior FROM field_consent_submission WHERE consent_id=NEW.consent_id;
  IF NEW.version_no<>prior+1 OR (prior>0 AND NOT EXISTS(SELECT 1 FROM field_consent_decision
     WHERE consent_id=NEW.consent_id AND version_no=prior AND decision='rejected'))
  THEN RAISE EXCEPTION 'The latest evidence is still awaiting a decision or has changed' USING ERRCODE='23514'; END IF;
  IF NEW.granted_on>(now() AT TIME ZONE 'Pacific/Guadalcanal')::date OR (SELECT count(*) FROM document_version v
      JOIN document d USING(document_id) JOIN document_text_evidence x USING(document_version_id)
      WHERE v.document_version_id IN(NEW.policy_version_id,NEW.evidence_version_id) AND d.access_class='private'
        AND v.uploaded_by=NEW.recorded_by AND v.sha256=encode(sha256(convert_to(x.excerpt,'UTF8')),'hex'))<>2
  THEN RAISE EXCEPTION 'Exact private policy and grant evidence are required' USING ERRCODE='23514'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER consent_submission_guard BEFORE INSERT ON field_consent_submission FOR EACH ROW EXECUTE FUNCTION guard_field_consent_submission();

CREATE FUNCTION check_field_consent_decision() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE proof field_consent_submission%ROWTYPE;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended('consent-evidence:'||NEW.consent_id,0));
  SELECT * INTO STRICT proof FROM field_consent_submission WHERE consent_id=NEW.consent_id AND version_no=NEW.version_no;
  IF proof.recorded_by=NEW.reviewer OR NOT EXISTS(SELECT 1 FROM account a JOIN account_access_role ar USING(account_id)
    WHERE a.account_id=NEW.reviewer AND NOT a.field_only AND a.disabled_at IS NULL AND ar.role_code IN ('editor','admin'))
    OR NOT EXISTS(SELECT 1 FROM consent WHERE consent_id=NEW.consent_id AND withdrawn_at IS NULL)
    OR EXISTS(SELECT 1 FROM field_consent_submission WHERE consent_id=NEW.consent_id AND version_no>NEW.version_no)
  THEN RAISE EXCEPTION 'Evidence needs an independent active reviewer and current grant' USING ERRCODE='23514'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER consent_decision_guard BEFORE INSERT ON field_consent_decision FOR EACH ROW EXECUTE FUNCTION check_field_consent_decision();

CREATE FUNCTION record_verified_field_evidence() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.decision='verified' THEN
    INSERT INTO consent_evidence(consent_id,policy_version_id,evidence_version_id,allows_story,allows_media,recorded_by,verified_by,verified_at)
    SELECT consent_id,policy_version_id,evidence_version_id,allows_story,allows_media,recorded_by,NEW.reviewer,NEW.checked_at
    FROM field_consent_submission WHERE consent_id=NEW.consent_id AND version_no=NEW.version_no;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER consent_decision_evidence AFTER INSERT ON field_consent_decision FOR EACH ROW EXECUTE FUNCTION record_verified_field_evidence();

CREATE FUNCTION guard_verified_field_evidence() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF EXISTS(SELECT 1 FROM field_consent WHERE consent_id=NEW.consent_id) AND NOT EXISTS(
    SELECT 1 FROM field_consent_submission p JOIN field_consent_decision d USING(consent_id,version_no)
    WHERE p.consent_id=NEW.consent_id AND d.decision='verified' AND d.reviewer=NEW.verified_by AND d.checked_at=NEW.verified_at
      AND (p.policy_version_id,p.evidence_version_id,p.recorded_by,p.allows_story,p.allows_media)=
      (NEW.policy_version_id,NEW.evidence_version_id,NEW.recorded_by,NEW.allows_story,NEW.allows_media))
  THEN RAISE EXCEPTION 'Verified field evidence must match the documented independent decision' USING ERRCODE='23514'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER require_field_evidence_decision BEFORE INSERT ON consent_evidence FOR EACH ROW EXECUTE FUNCTION guard_verified_field_evidence();

CREATE FUNCTION field_summary_permitted(revision bigint,as_of timestamptz) RETURNS boolean LANGUAGE sql STABLE AS $$
  SELECT NOT EXISTS(SELECT 1 FROM field_revision r JOIN field_entry e USING(field_entry_id)
     WHERE r.field_revision_id=revision AND e.entry_type='story' AND NOT EXISTS(SELECT 1 FROM field_consent WHERE field_revision_id=revision))
    AND NOT EXISTS(SELECT 1 FROM field_consent f JOIN consent c USING(consent_id)
     LEFT JOIN consent_evidence v USING(consent_id)
     WHERE f.field_revision_id=revision AND (c.withdrawn_at IS NOT NULL OR v.allows_story IS DISTINCT FROM true OR v.verified_at>as_of))
$$;
CREATE FUNCTION require_field_summary_permission() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.province_code IS NOT NULL AND NOT field_summary_permitted(NEW.field_revision_id,NEW.released_at)
  THEN RAISE EXCEPTION 'Each person requires verified public story or summary permission' USING ERRCODE='23514'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER field_summary_permission BEFORE INSERT ON field_public_release FOR EACH ROW EXECUTE FUNCTION require_field_summary_permission();

-- Mask legacy public descriptions lacking a grant at their original release
-- time. Later verification requires a fresh release by a publishing admin.
CREATE OR REPLACE VIEW current_field_releases AS
WITH approved AS (
  SELECT DISTINCT ON(r.field_entry_id) r.field_entry_id,r.field_revision_id,r.occurred_on
    FROM field_revision r JOIN field_review q USING(field_revision_id)
   WHERE q.decision='approved' ORDER BY r.field_entry_id,r.version_no DESC
), latest AS (
  SELECT DISTINCT ON(field_revision_id) * FROM field_public_release ORDER BY field_revision_id,version_no DESC
), eligible AS (
  SELECT l.*,CASE WHEN l.province_code IS NOT NULL THEN field_summary_permitted(l.field_revision_id,l.released_at) ELSE false END can_list
    FROM latest l
)
SELECT l.release_ref,CASE WHEN can_list THEN l.province_code END AS province_code,
       CASE WHEN can_list THEN l.public_title END AS public_title,CASE WHEN can_list THEN l.public_summary END AS public_summary,
       l.report_revision_id,l.released_at,a.occurred_on,a.field_entry_id,a.field_revision_id,e.project_id,e.business_id,e.pillar_code,
       CASE WHEN can_list AND m.withdrawn_at IS NULL AND t.complete AND t.no_people_declared
            AND NOT EXISTS(SELECT 1 FROM media_consent c WHERE c.media_asset_id=l.media_asset_id)
            THEN l.media_asset_id END AS media_asset_id,CASE WHEN can_list THEN l.photo_description END AS photo_description
 FROM eligible l JOIN approved a USING(field_revision_id) JOIN field_entry e USING(field_entry_id)
 LEFT JOIN media_asset m USING(media_asset_id) LEFT JOIN field_photo_transfer t USING(media_asset_id)
 LEFT JOIN project p USING(project_id) LEFT JOIN business b USING(business_id)
 WHERE p.archived_at IS NULL AND b.archived_at IS NULL AND (l.can_list OR l.report_revision_id IS NOT NULL)
   AND NOT EXISTS(SELECT 1 FROM field_consent fc JOIN consent c USING(consent_id)
                  WHERE fc.field_revision_id=a.field_revision_id AND c.withdrawn_at IS NOT NULL);
