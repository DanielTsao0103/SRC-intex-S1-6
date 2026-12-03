-- Five-round QA corrections. Included by build_sql.py before schema COMMIT.
CREATE FUNCTION preserve_identity() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE k text;
BEGIN
 FOREACH k IN ARRAY TG_ARGV LOOP
  IF (to_jsonb(NEW)->k) IS DISTINCT FROM (to_jsonb(OLD)->k) THEN
   RAISE EXCEPTION 'Historical identity %.% is fixed; create a distinct source record',TG_TABLE_NAME,k USING ERRCODE='23514';
  END IF;
 END LOOP;
 RETURN NEW;
END $$;
CREATE TRIGGER report_identity BEFORE UPDATE ON business_report FOR EACH ROW EXECUTE FUNCTION preserve_identity('business_id','report_month');
CREATE TRIGGER work_identity BEFORE UPDATE ON work_log FOR EACH ROW EXECUTE FUNCTION preserve_identity('work_ref','worker_person_id','sponsoring_organization_id');
CREATE TRIGGER gift_identity BEFORE UPDATE ON donation FOR EACH ROW EXECUTE FUNCTION preserve_identity('donation_ref','provider','provider_account_ref','external_transaction_ref','recipient_organization_id','donor_person_id','donor_organization_id','acting_person_id');
CREATE TRIGGER field_identity BEFORE UPDATE ON field_entry FOR EACH ROW EXECUTE FUNCTION preserve_identity('client_uuid','entry_ref','entry_type','project_id','business_id','pillar_code','recorded_by','captured_at');
CREATE TRIGGER relation_identity BEFORE UPDATE ON business_project FOR EACH ROW EXECUTE FUNCTION preserve_identity('business_id','project_id');
CREATE TRIGGER account_identity BEFORE UPDATE ON account FOR EACH ROW EXECUTE FUNCTION preserve_identity('person_id','auth_subject');
CREATE TRIGGER employee_identity BEFORE UPDATE ON employee_profile FOR EACH ROW EXECUTE FUNCTION preserve_identity('person_id','employee_ref');
CREATE TRIGGER batch_identity BEFORE UPDATE ON payroll_export_batch FOR EACH ROW EXECUTE FUNCTION preserve_identity('batch_ref','payroll_provider_id','period_start','period_end','created_by','created_at','replaces_batch_id');
CREATE TRIGGER rates_immutable BEFORE UPDATE OR DELETE ON exchange_rate FOR EACH ROW EXECUTE FUNCTION reject_history_mutation();

CREATE FUNCTION freeze_inquiry_choices() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE rid bigint;
BEGIN
 IF TG_OP <> 'INSERT' THEN RAISE EXCEPTION 'Submitted choices are immutable; submit a corrected inquiry revision' USING ERRCODE='23514'; END IF;
 rid:=NEW.inquiry_revision_id;
 IF NOT EXISTS(SELECT 1 FROM inquiry_revision WHERE inquiry_revision_id=rid AND xmin::text=pg_current_xact_id()::text) THEN
  RAISE EXCEPTION 'Choices must be recorded in the inquiry revision transaction' USING ERRCODE='23514';
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER inquiry_pillar_frozen BEFORE INSERT OR UPDATE OR DELETE ON inquiry_pillar FOR EACH ROW EXECUTE FUNCTION freeze_inquiry_choices();
CREATE TRIGGER inquiry_support_frozen BEFORE INSERT OR UPDATE OR DELETE ON inquiry_support FOR EACH ROW EXECUTE FUNCTION freeze_inquiry_choices();

CREATE FUNCTION protect_gift_correction() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE rev donation_revision%ROWTYPE; prior donation_revision%ROWTYPE; adjustment numeric;
BEGIN
 IF NEW.decision<>'approved' THEN RETURN NEW; END IF;
 SELECT * INTO rev FROM donation_revision WHERE donation_revision_id=NEW.donation_revision_id;
 PERFORM 1 FROM donation WHERE donation_id=rev.donation_id FOR UPDATE;
 SELECT * INTO prior FROM current_verified_gifts WHERE donation_id=rev.donation_id;
 IF prior.donation_id IS NOT NULL AND prior.currency_code<>rev.currency_code THEN
  RAISE EXCEPTION 'Verified gift currency is fixed; reconcile a distinct transaction' USING ERRCODE='23514';
 END IF;
 SELECT COALESCE(sum(CASE WHEN event_type='refund_reversal' THEN -amount ELSE amount END),0) INTO adjustment FROM donation_event WHERE donation_id=rev.donation_id;
 IF adjustment>rev.gross_amount THEN RAISE EXCEPTION 'Corrected gift cannot be below existing adjustments' USING ERRCODE='23514'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER donation_correction_validate BEFORE INSERT ON donation_review FOR EACH ROW EXECUTE FUNCTION protect_gift_correction();

CREATE FUNCTION validate_batch_lifecycle() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE prior payroll_export_batch%ROWTYPE;
BEGIN
 IF TG_OP='INSERT' THEN
  IF NEW.status<>'draft' THEN RAISE EXCEPTION 'Batch starts as draft' USING ERRCODE='23514'; END IF;
  IF NEW.replaces_batch_id IS NOT NULL THEN
   SELECT * INTO prior FROM payroll_export_batch WHERE payroll_export_batch_id=NEW.replaces_batch_id FOR UPDATE;
   IF prior.payroll_export_batch_id IS NULL OR prior.status NOT IN ('handed_off','accepted') OR prior.payroll_provider_id<>NEW.payroll_provider_id OR prior.period_start<>NEW.period_start OR prior.period_end<>NEW.period_end THEN
    RAISE EXCEPTION 'Replacement must reference handed-off same-provider same-period batch' USING ERRCODE='23514';
   END IF;
   IF EXISTS(SELECT 1 FROM payroll_export_batch WHERE replaces_batch_id=NEW.replaces_batch_id) THEN RAISE EXCEPTION 'Batch already has a replacement' USING ERRCODE='23514'; END IF;
  END IF;
 ELSE
  IF OLD.status<>NEW.status AND NOT ((OLD.status='draft' AND NEW.status='handed_off') OR (OLD.status='handed_off' AND NEW.status IN ('accepted','superseded')) OR (OLD.status='accepted' AND NEW.status='superseded')) THEN
   RAISE EXCEPTION 'Invalid payroll handoff state transition' USING ERRCODE='23514';
  END IF;
  IF OLD.status='draft' AND NEW.status='handed_off' AND NOT EXISTS(SELECT 1 FROM payroll_export_item WHERE payroll_export_batch_id=NEW.payroll_export_batch_id) THEN RAISE EXCEPTION 'Cannot hand off an empty batch' USING ERRCODE='23514'; END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER batch_lifecycle BEFORE INSERT OR UPDATE ON payroll_export_batch FOR EACH ROW EXECUTE FUNCTION validate_batch_lifecycle();
CREATE FUNCTION prevent_same_session_export() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE workid bigint;
BEGIN
 SELECT work_log_id INTO workid FROM work_revision WHERE work_revision_id=NEW.work_revision_id;
 PERFORM 1 FROM work_log WHERE work_log_id=workid FOR UPDATE;
 IF EXISTS(SELECT 1 FROM payroll_export_item e JOIN work_revision r USING(work_revision_id) WHERE e.payroll_export_batch_id=NEW.payroll_export_batch_id AND r.work_log_id=workid) THEN
 RAISE EXCEPTION 'One work session may appear once in a batch' USING ERRCODE='23514'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER payroll_01_session BEFORE INSERT ON payroll_export_item FOR EACH ROW EXECUTE FUNCTION prevent_same_session_export();

CREATE FUNCTION validate_field_measures() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE r field_revision%ROWTYPE; kind text;
BEGIN
 IF NEW.decision<>'approved' THEN RETURN NEW; END IF;
 SELECT * INTO r FROM field_revision WHERE field_revision_id=NEW.field_revision_id;
 SELECT entry_type INTO kind FROM field_entry WHERE field_entry_id=r.field_entry_id;
 IF kind='people_served' AND r.people_served_count IS NULL THEN RAISE EXCEPTION 'People-served entry requires a count before approval' USING ERRCODE='23514'; END IF;
 IF kind='story' AND (r.story_text IS NULL OR btrim(r.story_text)='') THEN RAISE EXCEPTION 'Story entry requires story text before approval' USING ERRCODE='23514'; END IF;
 IF kind='business_metrics' AND NOT EXISTS(SELECT 1 FROM report_revision WHERE field_revision_id=r.field_revision_id AND sales_amount IS NOT NULL AND donation_amount IS NOT NULL AND grant_amount IS NOT NULL AND paid_minutes IS NOT NULL AND volunteer_minutes IS NOT NULL AND employee_headcount IS NOT NULL) THEN RAISE EXCEPTION 'Business-metric entry requires linked report facts before approval' USING ERRCODE='23514'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER field_measure_validate BEFORE INSERT ON field_review FOR EACH ROW EXECUTE FUNCTION validate_field_measures();

CREATE TRIGGER inquiry_identity_fixed BEFORE UPDATE ON inquiry FOR EACH ROW EXECUTE FUNCTION preserve_identity('inquiry_ref','submitter_person_id','acting_organization_id');
CREATE TRIGGER inquiry_auth_history BEFORE UPDATE OR DELETE ON inquiry_authentication FOR EACH ROW EXECUTE FUNCTION reject_history_mutation();
CREATE FUNCTION report_field_approval() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE fid bigint;
BEGIN
 IF NEW.decision<>'approved' THEN RETURN NEW; END IF;
 SELECT field_revision_id INTO fid FROM report_revision WHERE report_revision_id=NEW.report_revision_id;
 IF fid IS NOT NULL AND NOT EXISTS(SELECT 1 FROM field_review WHERE field_revision_id=fid AND decision='approved') THEN
 RAISE EXCEPTION 'Linked field source must be approved before monthly report approval' USING ERRCODE='23514'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER report_field_gate BEFORE INSERT ON report_review FOR EACH ROW EXECUTE FUNCTION report_field_approval();

CREATE FUNCTION preserve_approved_ai() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF OLD.status='approved' THEN RAISE EXCEPTION 'Approved AI provenance is immutable; create a new run' USING ERRCODE='23514'; END IF;
 RETURN COALESCE(NEW,OLD);
END $$;
CREATE TRIGGER ai_approved_immutable BEFORE UPDATE OR DELETE ON ai_run FOR EACH ROW EXECUTE FUNCTION preserve_approved_ai();
CREATE FUNCTION validate_ai_source_link() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE kind text;
BEGIN
 IF TG_OP<>'INSERT' THEN RAISE EXCEPTION 'AI source references are immutable' USING ERRCODE='23514'; END IF;
 IF EXISTS(SELECT 1 FROM ai_run WHERE ai_run_id=NEW.ai_run_id AND status='approved' AND xmin::text<>pg_current_xact_id()::text) THEN RAISE EXCEPTION 'Approved AI source set is frozen' USING ERRCODE='23514'; END IF;
 IF NOT EXISTS(SELECT 1 FROM field_review WHERE field_revision_id=NEW.field_revision_id AND decision='approved') THEN RAISE EXCEPTION 'AI source must be an approved field revision' USING ERRCODE='23514'; END IF;
 SELECT e.entry_type INTO kind FROM field_entry e JOIN field_revision r USING(field_entry_id) WHERE r.field_revision_id=NEW.field_revision_id;
 IF kind='business_metrics' AND NOT EXISTS(SELECT 1 FROM report_revision r JOIN report_review q USING(report_revision_id) WHERE r.field_revision_id=NEW.field_revision_id AND q.decision='approved') THEN RAISE EXCEPTION 'Financial AI source needs exact approved linked monthly revision' USING ERRCODE='23514'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER ai_source_gate BEFORE INSERT OR UPDATE OR DELETE ON ai_source FOR EACH ROW EXECUTE FUNCTION validate_ai_source_link();
CREATE TRIGGER consent_grant_identity BEFORE UPDATE ON consent FOR EACH ROW EXECUTE FUNCTION preserve_identity('consent_ref','subject_person_id','given_by_person_id','subject_was_minor','guardian_relationship','scope','granted_at');
CREATE TRIGGER media_content_identity BEFORE UPDATE ON media_asset FOR EACH ROW EXECUTE FUNCTION preserve_identity('media_ref','object_key','sha256','mime_type','byte_size','uploaded_by','uploaded_at');
CREATE FUNCTION immutable_capture_links() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE rid bigint; created_here boolean;
BEGIN
 IF TG_OP<>'INSERT' THEN RAISE EXCEPTION 'Captured links are immutable; create a new revision' USING ERRCODE='23514'; END IF;
 rid:=(to_jsonb(NEW)->>TG_ARGV[1])::bigint;
 EXECUTE format('SELECT EXISTS(SELECT 1 FROM %I WHERE %I=$1 AND xmin::text=pg_current_xact_id()::text)',TG_ARGV[0],TG_ARGV[1]) INTO created_here USING rid;
 IF NOT created_here THEN RAISE EXCEPTION 'Capture links belong in their parent creation transaction' USING ERRCODE='23514'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER field_media_capture BEFORE INSERT OR UPDATE OR DELETE ON field_media FOR EACH ROW EXECUTE FUNCTION immutable_capture_links('field_revision','field_revision_id');
CREATE TRIGGER field_consent_capture BEFORE INSERT OR UPDATE OR DELETE ON field_consent FOR EACH ROW EXECUTE FUNCTION immutable_capture_links('field_revision','field_revision_id');
CREATE TRIGGER media_consent_capture BEFORE INSERT OR UPDATE OR DELETE ON media_consent FOR EACH ROW EXECUTE FUNCTION immutable_capture_links('media_asset','media_asset_id');
CREATE TRIGGER content_media_capture BEFORE INSERT OR UPDATE OR DELETE ON content_media FOR EACH ROW EXECUTE FUNCTION immutable_capture_links('content_revision','content_revision_id');
CREATE TRIGGER content_source_capture BEFORE INSERT OR UPDATE OR DELETE ON content_source FOR EACH ROW EXECUTE FUNCTION immutable_capture_links('content_revision','content_revision_id');
CREATE FUNCTION require_annual_input() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF NOT EXISTS(SELECT 1 FROM annual_issue_month WHERE annual_issue_id=NEW.annual_issue_id) THEN RAISE EXCEPTION 'Issued annual snapshot requires at least one monthly input' USING ERRCODE='23514'; END IF;
 RETURN NULL;
END $$;
CREATE CONSTRAINT TRIGGER annual_input_required AFTER INSERT ON annual_issue DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION require_annual_input();

