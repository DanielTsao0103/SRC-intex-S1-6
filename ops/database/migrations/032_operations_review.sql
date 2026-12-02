-- The meaning of a month-end snapshot requires a closed local reporting month.
-- Preserve earlier records; current-period drafts remain available to staff.
CREATE FUNCTION check_operational_reviewer() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE submitter bigint; worker bigint; report_month_start date;
BEGIN
  PERFORM 1 FROM account a JOIN account_access_role ar USING(account_id)
   WHERE a.account_id=NEW.reviewed_by AND a.disabled_at IS NULL AND NOT a.field_only
     AND ar.role_code IN ('admin','editor') FOR SHARE OF a;
  IF NOT FOUND THEN RAISE EXCEPTION 'Active reviewing staff required' USING ERRCODE='23514'; END IF;

  IF TG_TABLE_NAME='report_review' THEN
    SELECT v.submitted_by,r.report_month INTO submitter,report_month_start FROM report_revision v
      JOIN business_report r USING(business_report_id) WHERE v.report_revision_id=NEW.report_revision_id;
    IF NEW.decision='approved' AND report_month_start >= date_trunc('month',now() AT TIME ZONE 'Pacific/Guadalcanal')::date THEN
      RAISE EXCEPTION 'Approval requires a completed reporting month' USING ERRCODE='23514';
    END IF;
  ELSIF TG_TABLE_NAME='work_review' THEN
    SELECT r.recorded_by,a.account_id INTO submitter,worker FROM work_revision r JOIN work_log l USING(work_log_id)
      LEFT JOIN account a ON a.person_id=l.worker_person_id WHERE r.work_revision_id=NEW.work_revision_id;
  ELSE
    SELECT recorded_by INTO submitter FROM donation_revision WHERE donation_revision_id=NEW.donation_revision_id;
  END IF;
  IF submitter=NEW.reviewed_by OR worker=NEW.reviewed_by THEN
    RAISE EXCEPTION 'Independent staff review required' USING ERRCODE='23514';
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER operational_report_reviewer BEFORE INSERT ON report_review FOR EACH ROW EXECUTE FUNCTION check_operational_reviewer();
CREATE TRIGGER operational_work_reviewer BEFORE INSERT ON work_review FOR EACH ROW EXECUTE FUNCTION check_operational_reviewer();
CREATE TRIGGER operational_gift_reviewer BEFORE INSERT ON donation_review FOR EACH ROW EXECUTE FUNCTION check_operational_reviewer();
