-- Drew requested preparing verified-consent photo publication (December 2, 2026).
-- Private capture/review and explicit public release remain distinct decisions.
CREATE FUNCTION field_media_permitted(asset bigint, as_of timestamptz) RETURNS boolean LANGUAGE sql STABLE AS $$
 SELECT EXISTS(SELECT 1 FROM media_asset m JOIN field_photo_transfer t USING(media_asset_id)
  WHERE m.media_asset_id=asset AND m.withdrawn_at IS NULL AND t.complete AND m.uploaded_at<=as_of
   AND ((t.no_people_declared AND NOT EXISTS(SELECT 1 FROM media_consent WHERE media_asset_id=asset))
    OR (NOT t.no_people_declared AND EXISTS(SELECT 1 FROM media_consent WHERE media_asset_id=asset)
      AND NOT EXISTS(SELECT 1 FROM media_consent mc JOIN consent c USING(consent_id)
        LEFT JOIN consent_evidence e USING(consent_id) WHERE mc.media_asset_id=asset
        AND (c.withdrawn_at IS NOT NULL OR e.allows_media IS DISTINCT FROM true OR e.verified_at>as_of
          OR (c.subject_was_minor AND (c.subject_person_id=c.given_by_person_id OR length(btrim(coalesce(c.guardian_relationship,'')))=0)))))))
$$;
CREATE OR REPLACE FUNCTION check_field_release() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF NOT EXISTS(SELECT 1 FROM account a JOIN account_access_role r USING(account_id)
   WHERE a.account_id=NEW.actor_account_id AND a.disabled_at IS NULL AND NOT a.field_only AND r.role_code='admin')
 THEN RAISE EXCEPTION 'Active admin required for public release' USING ERRCODE='23514'; END IF;
 IF NOT EXISTS(SELECT 1 FROM field_review WHERE field_revision_id=NEW.field_revision_id AND decision='approved')
 THEN RAISE EXCEPTION 'Release requires exact approved revision' USING ERRCODE='23514'; END IF;
 IF NEW.report_revision_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM current_business_metrics m
   WHERE m.report_revision_id=NEW.report_revision_id AND m.field_revision_id=NEW.field_revision_id)
 THEN RAISE EXCEPTION 'Release requires exact approved current report' USING ERRCODE='23514'; END IF;
 IF NEW.media_asset_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM field_media f WHERE f.field_revision_id=NEW.field_revision_id
   AND f.media_asset_id=NEW.media_asset_id AND field_media_permitted(f.media_asset_id,NEW.released_at))
 THEN RAISE EXCEPTION 'Photo needs completed bytes and current independently verified permission for everyone' USING ERRCODE='23514'; END IF;
 RETURN NEW;
END $$;
CREATE OR REPLACE VIEW current_field_releases AS
WITH approved AS (
 SELECT DISTINCT ON(r.field_entry_id) r.field_entry_id,r.field_revision_id,r.occurred_on
 FROM field_revision r JOIN field_review q USING(field_revision_id)
 JOIN field_public_release released USING(field_revision_id)
 WHERE q.decision='approved' ORDER BY r.field_entry_id,r.version_no DESC
), latest AS (
 SELECT DISTINCT ON(field_revision_id) * FROM field_public_release ORDER BY field_revision_id,version_no DESC
), eligible AS (
 SELECT l.*,CASE WHEN l.province_code IS NOT NULL THEN field_summary_permitted(l.field_revision_id,l.released_at) ELSE false END can_list FROM latest l
)
SELECT l.release_ref,CASE WHEN can_list THEN l.province_code END AS province_code,
 CASE WHEN can_list THEN l.public_title END AS public_title,CASE WHEN can_list THEN l.public_summary END AS public_summary,
 l.report_revision_id,l.released_at,a.occurred_on,a.field_entry_id,a.field_revision_id,e.project_id,e.business_id,e.pillar_code,
 CASE WHEN can_list AND field_media_permitted(l.media_asset_id,l.released_at) THEN l.media_asset_id END AS media_asset_id,
 CASE WHEN can_list THEN l.photo_description END AS photo_description
FROM eligible l JOIN approved a USING(field_revision_id) JOIN field_entry e USING(field_entry_id)
LEFT JOIN project p USING(project_id) LEFT JOIN business b USING(business_id)
WHERE p.archived_at IS NULL AND b.archived_at IS NULL AND (l.can_list OR l.report_revision_id IS NOT NULL)
 AND NOT EXISTS(SELECT 1 FROM field_consent f JOIN consent c USING(consent_id) WHERE f.field_revision_id=a.field_revision_id AND c.withdrawn_at IS NOT NULL);
GRANT EXECUTE ON FUNCTION field_media_permitted(bigint,timestamptz) TO intex_app;

-- SQL-language permission helpers must resolve operational relations under the web pool too.
ALTER FUNCTION field_media_permitted(bigint,timestamptz) SET search_path=src_course,pg_catalog;
ALTER FUNCTION field_summary_permitted(bigint,timestamptz) SET search_path=src_course,pg_catalog;
