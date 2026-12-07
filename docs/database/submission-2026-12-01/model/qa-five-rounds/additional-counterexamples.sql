-- Independent fixtures, each expected failure asserts its actual diagnostic.
-- Entire added-fixture run rolls back; captures no real personal/financial data.
SET search_path=src_course,public;
BEGIN;
CREATE TEMP TABLE qa_case(label text, outcome text);
CREATE FUNCTION pg_temp.reject_case(label text,statement text,fragment text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
 BEGIN EXECUTE statement;
 EXCEPTION WHEN OTHERS THEN
  IF SQLERRM NOT LIKE '%'||fragment||'%' THEN RAISE EXCEPTION 'Wrong failure for %: %',label,SQLERRM; END IF;
  INSERT INTO qa_case VALUES(label,'PASS'); RETURN;
 END;
 RAISE EXCEPTION 'Missing rejection: %',label;
END $$;
CREATE FUNCTION pg_temp.check_case(label text,passed boolean) RETURNS void LANGUAGE plpgsql AS $$
BEGIN IF passed IS DISTINCT FROM true THEN RAISE EXCEPTION 'Assertion failed: %',label; END IF; INSERT INTO qa_case VALUES(label,'PASS'); END $$;
CREATE FUNCTION pg_temp.copy_row(tab text,idcol text,original bigint,changes jsonb) RETURNS void LANGUAGE plpgsql AS $$
BEGIN EXECUTE format('INSERT INTO %I SELECT (jsonb_populate_record(NULL::%I,to_jsonb(t)||$1)).* FROM %I t WHERE %I=$2',tab,tab,tab,idcol) USING changes,original; END $$;
SELECT pg_temp.reject_case('approved month attribution fixed', $$UPDATE business_report SET business_id=2 WHERE business_report_id=1$$,'Historical identity');
SELECT pg_temp.reject_case('approved month date fixed', $$UPDATE business_report SET report_month='2027-01-01' WHERE business_report_id=1$$,'Historical identity');
SELECT pg_temp.reject_case('exported worker identity fixed', $$UPDATE work_log SET worker_person_id=1 WHERE work_log_id=2$$,'Historical identity');
SELECT pg_temp.reject_case('donor identity fixed', $$UPDATE donation SET donor_person_id=2 WHERE donation_id=1$$,'Historical identity');
SELECT pg_temp.reject_case('field target identity fixed', $$UPDATE field_entry SET business_id=2 WHERE field_entry_id=1$$,'Historical identity');
SELECT pg_temp.reject_case('batch period fixed', $$UPDATE payroll_export_batch SET period_start='2027-01-01',period_end='2027-02-01' WHERE payroll_export_batch_id=1$$,'Historical identity');
SELECT pg_temp.reject_case('historical inquiry interests fixed', $$DELETE FROM inquiry_pillar WHERE inquiry_revision_id=1$$,'Submitted choices are immutable');
SELECT pg_temp.reject_case('historical FX fixed', $$UPDATE exchange_rate SET rate=9 WHERE exchange_rate_id=1$$,'Append-only');
SELECT pg_temp.reject_case('approved AI output fixed', $$UPDATE ai_run SET output_text='unreviewed' WHERE ai_run_id=1$$,'Approved AI provenance');
SELECT pg_temp.reject_case('media object identity fixed', $$UPDATE media_asset SET object_key='unreviewed.jpg' WHERE media_asset_id=1$$,'Historical identity');
SELECT pg_temp.reject_case('consent subject identity fixed', $$UPDATE consent SET subject_person_id=1 WHERE consent_id=1$$,'Historical identity');
SELECT pg_temp.reject_case('published media links fixed', $$DELETE FROM content_media WHERE content_revision_id=1$$,'Captured links are immutable');
SELECT pg_temp.reject_case('verified gift currency correction rejected', $$SELECT pg_temp.copy_row('donation_revision','donation_revision_id',1,'{"donation_revision_id":99,"version_no":2,"currency_code":"SBD"}'); INSERT INTO donation_review VALUES(99,99,'approved',3,now(),'test')$$,'Verified gift currency is fixed');
SELECT pg_temp.reject_case('verified gift below existing refund rejected', $$SELECT pg_temp.copy_row('donation_revision','donation_revision_id',1,'{"donation_revision_id":99,"version_no":2,"gross_amount":4,"fee_amount":0}'); INSERT INTO donation_review VALUES(99,99,'approved',3,now(),'test')$$,'below existing adjustments');
SELECT pg_temp.reject_case('zero gift is not a receipt', $$SELECT pg_temp.copy_row('donation_revision','donation_revision_id',1,'{"donation_revision_id":99,"version_no":2,"gross_amount":0,"fee_amount":0}')$$,'check constraint');
SELECT pg_temp.copy_row('payroll_export_batch','payroll_export_batch_id',1,'{"payroll_export_batch_id":99,"batch_ref":"X99"}');
SELECT pg_temp.reject_case('repeat payroll session in new batch rejected', $$INSERT INTO payroll_export_item VALUES(99,2,'EXT01',NULL)$$,'explicit replacement batch');
SELECT pg_temp.reject_case('empty batch cannot hand off', $$UPDATE payroll_export_batch SET status='handed_off' WHERE payroll_export_batch_id=99$$,'empty batch');
SELECT pg_temp.reject_case('replacement of draft not valid', $$SELECT pg_temp.copy_row('payroll_export_batch','payroll_export_batch_id',1,'{"payroll_export_batch_id":100,"batch_ref":"X100","replaces_batch_id":1}')$$,'Replacement must reference');
UPDATE payroll_export_batch SET status='handed_off' WHERE payroll_export_batch_id=1;
SELECT pg_temp.reject_case('handoff cannot return to draft', $$UPDATE payroll_export_batch SET status='draft' WHERE payroll_export_batch_id=1$$,'Invalid payroll');
SELECT pg_temp.copy_row('payroll_export_batch','payroll_export_batch_id',1,'{"payroll_export_batch_id":100,"batch_ref":"X100","status":"draft","replaces_batch_id":1}');
INSERT INTO payroll_export_item VALUES(100,2,'EXT01',NULL);
SELECT pg_temp.check_case('explicit same-period replacement accepted',(SELECT count(*)=1 FROM payroll_export_item WHERE payroll_export_batch_id=100));
SELECT pg_temp.copy_row('work_revision','work_revision_id',2,'{"work_revision_id":99,"version_no":2,"client_operation_uuid":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"}');
SELECT pg_temp.copy_row('work_allocation','work_allocation_id',3,'{"work_allocation_id":99,"work_revision_id":99}');
INSERT INTO work_review VALUES(99,99,'approved',3,now(),'test');
SELECT pg_temp.reject_case('two revisions of one session cannot enter same batch', $$INSERT INTO payroll_export_item VALUES(100,99,'EXT01',NULL)$$,'One work session');
UPDATE payroll_export_batch SET status='handed_off' WHERE payroll_export_batch_id=100;
SELECT pg_temp.copy_row('payroll_export_batch','payroll_export_batch_id',100,'{"payroll_export_batch_id":101,"batch_ref":"X101","status":"draft","replaces_batch_id":100}');
INSERT INTO payroll_export_item VALUES(101,99,'EXT01',NULL);
SELECT pg_temp.check_case('second correction follows explicit replacement chain',(SELECT count(*)=1 FROM payroll_export_item WHERE payroll_export_batch_id=101));
-- Legitimate archival/name corrections must not remove approved historical financial facts.
UPDATE business SET name='Corrected display name',archived_at=now() WHERE business_id=1;
UPDATE project SET archived_at=now() WHERE project_id=1;
SELECT pg_temp.check_case('archive and rename retain2200sales',(SELECT sum(sales_amount)=2200 FROM current_business_metrics));
SELECT pg_temp.check_case('archive retains60volunteer minutes',(SELECT sum(actual_minutes)=60 FROM current_approved_work WHERE work_class='volunteer'));
-- Separate year/currency/basis buckets and true zero versus unknown.
INSERT INTO business_report VALUES(91,1,'2026-12-01',now()),(92,1,'2027-12-01',now()),(93,1,'2027-01-01',now()),(94,1,'2027-02-01',now());
SELECT pg_temp.copy_row('report_revision','report_revision_id',2,'{"report_revision_id":91,"business_report_id":91,"sales_amount":0,"employee_headcount":7}');
SELECT pg_temp.copy_row('report_revision','report_revision_id',2,'{"report_revision_id":92,"business_report_id":92,"sales_amount":3000,"employee_headcount":8}');
SELECT pg_temp.copy_row('report_revision','report_revision_id',2,'{"report_revision_id":93,"business_report_id":93,"sales_amount":10,"currency_code":"USD"}');
SELECT pg_temp.copy_row('report_revision','report_revision_id',2,'{"report_revision_id":94,"business_report_id":94,"sales_amount":null}');
INSERT INTO report_review VALUES(91,91,'approved',3,now(),'test'),(92,92,'approved',3,now(),'test'),(93,93,'approved',3,now(),'test');
SELECT pg_temp.reject_case('unknown is not approved zero', $$INSERT INTO report_review VALUES(94,94,'approved',3,now(),'test')$$,'Complete, sourced metrics');
SELECT pg_temp.check_case('2026SBDsum2200andDecemberheadcount7',(SELECT sum(sales_amount)=2200 AND max(employee_headcount) FILTER(WHERE extract(month FROM report_month)=12)=7 FROM current_business_metrics WHERE extract(year FROM report_month)=2026 AND currency_code='SBD'));
SELECT pg_temp.check_case('2027SBDsum3000andDecemberheadcount8',(SELECT sum(sales_amount)=3000 AND max(employee_headcount) FILTER(WHERE extract(month FROM report_month)=12)=8 FROM current_business_metrics WHERE extract(year FROM report_month)=2027 AND currency_code='SBD'));
SELECT pg_temp.check_case('USD10keptseparate',(SELECT sum(sales_amount)=10 FROM current_business_metrics WHERE currency_code='USD'));
SELECT pg_temp.check_case('zeroDecemberisvaliddata',(SELECT sales_amount=0 FROM current_business_metrics WHERE report_revision_id=91));
-- Required measures and target classifications are checked only at appropriate lifecycle stage.
SELECT pg_temp.reject_case('field pillar must match selected target', $$SELECT pg_temp.copy_row('field_entry','field_entry_id',1,'{"field_entry_id":91,"client_uuid":"bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb","entry_ref":"E91","pillar_code":"EDU"}')$$,'foreign key constraint');
SELECT pg_temp.copy_row('field_entry','field_entry_id',1,'{"field_entry_id":91,"client_uuid":"bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb","entry_ref":"E91","entry_type":"people_served"}');
SELECT pg_temp.copy_row('field_revision','field_revision_id',1,'{"field_revision_id":91,"field_entry_id":91,"client_operation_uuid":"cccccccc-cccc-4ccc-8ccc-cccccccccccc"}');
SELECT pg_temp.reject_case('people-served NULL count cannot approve', $$INSERT INTO field_review VALUES(91,91,'approved',3,now(),'test')$$,'requires a count');
SELECT pg_temp.reject_case('annual snapshot requires some input', $$INSERT INTO annual_issue VALUES(99,1,'2027-01-01','2028-01-01',1,now(),3,NULL,3); SET CONSTRAINTS ALL IMMEDIATE$$,'at least one monthly input');
SELECT pg_temp.reject_case('used project pillar membership retained', $$DELETE FROM project_pillar WHERE project_id=1 AND pillar_code='JOB'$$,'foreign key constraint');
SELECT pg_temp.reject_case('used business pillar cannot be changed', $$UPDATE business_pillar SET pillar_code='EDU' WHERE business_id=1 AND pillar_code='JOB'$$,'foreign key constraint');
TABLE qa_case;
SELECT count(*) AS additional_cases_passed FROM qa_case;
ROLLBACK;
