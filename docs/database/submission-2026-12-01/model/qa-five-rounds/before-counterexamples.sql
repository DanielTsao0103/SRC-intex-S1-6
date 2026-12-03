-- Deliberately demonstrates defects in first-version SQL. Each exploit rolls back.
SET search_path=src_course,public;
BEGIN;
UPDATE business_report SET business_id=2 WHERE business_report_id=1;
SELECT 'DEFECT: approved January sales reassigned' finding,business_id,sales_amount FROM current_business_metrics WHERE business_report_id=1;
ROLLBACK;
BEGIN;
UPDATE work_log SET worker_person_id=1 WHERE work_log_id=2;
SELECT 'DEFECT: exported paid work assigned to another person' finding,worker_person_id,actual_minutes FROM current_approved_work WHERE work_log_id=2;
ROLLBACK;
BEGIN;
UPDATE payroll_export_batch SET payroll_provider_id=1,period_start='2027-01-01',period_end='2027-02-01' WHERE payroll_export_batch_id=1;
SELECT 'DEFECT: exported period can drift' finding,period_start FROM payroll_export_batch;
ROLLBACK;
BEGIN;
INSERT INTO donation_revision SELECT 99,donation_id,2,received_on,'SBD',gross_amount,fee_amount,restriction_text,evidence_version_id,recorded_by,created_at FROM donation_revision WHERE donation_revision_id=1;
INSERT INTO donation_review VALUES(99,99,'approved',3,now(),'Synthetic counterexample');
SELECT 'DEFECT: USD adjustment subtracted from SBD correction' finding,currency_code,adjustments,available_amount FROM gift_available_balance;
ROLLBACK;
