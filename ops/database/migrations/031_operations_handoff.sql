-- Permit replacing an undelivered draft without pretending it was handed to a provider.
CREATE OR REPLACE FUNCTION validate_batch_lifecycle() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE prior payroll_export_batch%ROWTYPE;
BEGIN
 IF TG_OP='INSERT' THEN
  IF NEW.status<>'draft' THEN RAISE EXCEPTION 'Batch starts as draft' USING ERRCODE='23514'; END IF;
  IF NEW.replaces_batch_id IS NOT NULL THEN
   SELECT * INTO prior FROM payroll_export_batch WHERE payroll_export_batch_id=NEW.replaces_batch_id FOR UPDATE;
   IF prior.payroll_export_batch_id IS NULL OR prior.status NOT IN ('draft','handed_off','accepted') OR prior.payroll_provider_id<>NEW.payroll_provider_id OR prior.period_start<>NEW.period_start OR prior.period_end<>NEW.period_end THEN
    RAISE EXCEPTION 'Replacement must reference a current batch for the same provider and period' USING ERRCODE='23514';
   END IF;
   IF EXISTS(SELECT 1 FROM payroll_export_batch WHERE replaces_batch_id=NEW.replaces_batch_id) THEN RAISE EXCEPTION 'Batch already has a replacement' USING ERRCODE='23514'; END IF;
  END IF;
 ELSE
  IF OLD.status<>NEW.status AND NOT ((OLD.status='draft' AND NEW.status IN ('handed_off','superseded')) OR (OLD.status='handed_off' AND NEW.status IN ('accepted','superseded')) OR (OLD.status='accepted' AND NEW.status='superseded')) THEN
   RAISE EXCEPTION 'Invalid payroll handoff state transition' USING ERRCODE='23514';
  END IF;
  IF OLD.status='draft' AND NEW.status='superseded' AND NOT EXISTS(SELECT 1 FROM payroll_export_batch WHERE replaces_batch_id=OLD.payroll_export_batch_id) THEN
    RAISE EXCEPTION 'A draft can only be superseded by a recorded replacement' USING ERRCODE='23514';
  END IF;
  IF OLD.status='draft' AND NEW.status='handed_off' AND NOT EXISTS(SELECT 1 FROM payroll_export_item WHERE payroll_export_batch_id=NEW.payroll_export_batch_id) THEN RAISE EXCEPTION 'Cannot hand off an empty batch' USING ERRCODE='23514'; END IF;
 END IF;
 RETURN NEW;
END $$;
