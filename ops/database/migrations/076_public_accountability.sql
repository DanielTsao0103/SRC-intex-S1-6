-- All upload versions and profile sources stay private until an independent publication decision.
CREATE TABLE accountability_material (
  material_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  kind text NOT NULL CHECK(kind IN ('document','business')), category text,
  document_id bigint UNIQUE REFERENCES document, business_id bigint UNIQUE REFERENCES business,
  CHECK((kind='document' AND document_id IS NOT NULL AND business_id IS NULL AND category IS NOT NULL
    AND category IN ('annual_report','governance','financial_statement','other')) OR
    (kind='business' AND business_id IS NOT NULL AND document_id IS NULL AND category IS NULL))
);
CREATE TABLE accountability_file (
  document_version_id bigint PRIMARY KEY REFERENCES document_version,
  file_bytes bytea NOT NULL CHECK(octet_length(file_bytes) BETWEEN 1 AND 1048576)
);
CREATE TABLE accountability_revision (
  revision_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, material_id bigint NOT NULL REFERENCES accountability_material,
  version_no integer NOT NULL CHECK(version_no>0), title text NOT NULL CHECK(length(btrim(title)) BETWEEN 1 AND 140),
  created_by bigint NOT NULL REFERENCES account, created_at timestamptz NOT NULL DEFAULT now(),
  document_version_id bigint UNIQUE REFERENCES accountability_file, report_revision_id bigint REFERENCES report_revision,
  activity text, started_on date, progress_definition text, progress text, evidence_version_id bigint REFERENCES document_text_evidence,
  UNIQUE(material_id,version_no), UNIQUE(material_id,revision_id),
  CHECK((document_version_id IS NOT NULL AND num_nonnulls(report_revision_id,activity,started_on,progress_definition,progress,evidence_version_id)=0)
     OR (document_version_id IS NULL AND num_nonnulls(report_revision_id,activity,started_on,progress_definition,progress,evidence_version_id)=6))
);
CREATE TABLE accountability_decision (
  material_id bigint NOT NULL, revision_id bigint NOT NULL, event_no integer NOT NULL CHECK(event_no>0),
  action text NOT NULL CHECK(action IN ('publish','withdraw','reject')), reviewer bigint NOT NULL REFERENCES account,
  reason text NOT NULL CHECK(length(btrim(reason))>0), reviewed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(material_id,event_no), FOREIGN KEY(material_id,revision_id) REFERENCES accountability_revision(material_id,revision_id)
);
CREATE UNIQUE INDEX accountability_decided_once ON accountability_decision(revision_id) WHERE action IN ('publish','reject');
CREATE FUNCTION check_accountability_revision() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE m accountability_material%ROWTYPE; rep record;
BEGIN
  SELECT * INTO STRICT m FROM accountability_material WHERE material_id=NEW.material_id;
  IF m.kind='document' THEN
    IF NOT EXISTS(SELECT 1 FROM document_version v JOIN accountability_file f USING(document_version_id)
      WHERE v.document_version_id=NEW.document_version_id AND v.document_id=m.document_id AND v.version_no=NEW.version_no
      AND v.uploaded_by=NEW.created_by AND v.sha256=encode(sha256(f.file_bytes),'hex') AND v.mime_type IN ('text/plain','application/pdf'))
      THEN RAISE EXCEPTION 'Document bytes must match this version and uploader' USING ERRCODE='23514'; END IF;
  ELSE
    SELECT c.report_month INTO rep FROM current_business_metrics c JOIN current_field_releases f
      ON f.report_revision_id=c.report_revision_id AND f.field_revision_id=c.field_revision_id
      WHERE c.business_id=m.business_id AND c.report_revision_id=NEW.report_revision_id;
    IF NOT FOUND OR NEW.started_on>=rep.report_month+interval '1 month' THEN
      RAISE EXCEPTION 'Profile needs a matching released business month and documented start date' USING ERRCODE='23514'; END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER accountability_revision_guard BEFORE INSERT ON accountability_revision FOR EACH ROW EXECUTE FUNCTION check_accountability_revision();
CREATE FUNCTION check_accountability_decision() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE r accountability_revision%ROWTYPE; latest_event integer; current_release record;
BEGIN
  SELECT * INTO STRICT r FROM accountability_revision WHERE revision_id=NEW.revision_id AND material_id=NEW.material_id;
  PERFORM pg_advisory_xact_lock(hashtextextended('material:'||NEW.material_id,0));
  SELECT coalesce(max(event_no),0) INTO latest_event FROM accountability_decision WHERE material_id=NEW.material_id;
  IF NEW.event_no<>latest_event+1 THEN RAISE EXCEPTION 'Publication state changed' USING ERRCODE='23514'; END IF;
  IF NOT EXISTS(SELECT 1 FROM account a JOIN account_access_role ar USING(account_id)
    WHERE a.account_id=NEW.reviewer AND a.disabled_at IS NULL AND NOT a.field_only AND ar.role_code='admin') THEN
    RAISE EXCEPTION 'Active administrator clearance required' USING ERRCODE='23514'; END IF;
  IF NEW.action='withdraw' THEN
    SELECT action,revision_id INTO current_release FROM accountability_decision WHERE material_id=NEW.material_id AND action<>'reject' ORDER BY event_no DESC LIMIT 1;
    IF NOT FOUND OR current_release.action<>'publish' OR current_release.revision_id<>NEW.revision_id THEN
      RAISE EXCEPTION 'Withdraw the currently published version' USING ERRCODE='23514'; END IF;
  ELSE
    IF NEW.reviewer=r.created_by OR EXISTS(SELECT 1 FROM accountability_revision n WHERE n.material_id=r.material_id AND n.version_no>r.version_no)
    THEN RAISE EXCEPTION 'Latest version and independent reviewer required' USING ERRCODE='23514'; END IF;
    IF NEW.action='publish' AND r.report_revision_id IS NOT NULL AND NOT EXISTS(
      SELECT 1 FROM current_business_metrics c JOIN current_field_releases f ON f.report_revision_id=c.report_revision_id AND f.field_revision_id=c.field_revision_id
       WHERE c.report_revision_id=r.report_revision_id AND NOT EXISTS(SELECT 1 FROM current_business_metrics later WHERE later.business_id=c.business_id AND later.report_month>c.report_month))
    THEN RAISE EXCEPTION 'The latest business month must still be cleared for public reporting' USING ERRCODE='23514'; END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER accountability_decision_guard BEFORE INSERT ON accountability_decision FOR EACH ROW EXECUTE FUNCTION check_accountability_decision();
DO $$
DECLARE rel text;
BEGIN
  FOREACH rel IN ARRAY ARRAY['accountability_material','accountability_revision','accountability_decision','accountability_file'] LOOP
    EXECUTE format('CREATE TRIGGER preserve_history BEFORE UPDATE OR DELETE ON %I FOR EACH ROW EXECUTE FUNCTION reject_history_mutation()',rel);
  END LOOP;
END $$;
CREATE VIEW released_accountability AS
  SELECT m.*,r.revision_id,r.title,r.version_no,r.document_version_id,r.report_revision_id,r.started_on,r.activity,
    r.progress_definition,r.progress,last.reviewed_at
    FROM accountability_material m JOIN LATERAL (
      SELECT d.* FROM accountability_decision d WHERE d.material_id=m.material_id AND d.action<>'reject'
      ORDER BY d.event_no DESC LIMIT 1) last ON last.action='publish'
    JOIN accountability_revision r ON r.revision_id=last.revision_id;
CREATE VIEW public_business_profiles AS
  SELECT p.title,p.activity,p.started_on,p.progress_definition,p.progress,c.report_month,c.employee_headcount
    FROM released_accountability p JOIN business b USING(business_id)
    JOIN current_business_metrics c ON c.report_revision_id=p.report_revision_id AND c.business_id=p.business_id
    JOIN current_field_releases f ON f.report_revision_id=c.report_revision_id AND f.field_revision_id=c.field_revision_id
    WHERE p.kind='business' AND b.archived_at IS NULL AND NOT EXISTS(
      SELECT 1 FROM current_business_metrics latest WHERE latest.business_id=c.business_id AND latest.report_month>c.report_month);
CREATE VIEW public_accountability_documents AS
  SELECT doc.document_ref,r.title,r.category,r.version_no,r.document_version_id,v.mime_type,r.reviewed_at
    FROM released_accountability r JOIN document doc USING(document_id)
    JOIN document_version v ON v.document_version_id=r.document_version_id
    WHERE r.kind='document' AND doc.archived_at IS NULL;
