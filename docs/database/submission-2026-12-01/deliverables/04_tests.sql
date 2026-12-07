-- Each rejected operation is rolled back inside its exception block.
SET search_path=src_course,public;
CREATE TEMP TABLE test_result(test text, outcome text);
CREATE FUNCTION pg_temp.rejects(label text, statement text, expected text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
 BEGIN
 EXECUTE statement;
 EXCEPTION WHEN OTHERS THEN
 IF SQLSTATE=expected THEN
 IF label='issued inputs frozen' AND SQLERRM NOT LIKE 'Issued inputs are immutable%' THEN RAISE; END IF;
 INSERT INTO test_result VALUES(label,'PASS'); RETURN; ELSE RAISE; END IF;
 END;
 RAISE EXCEPTION 'Expected rejection absent: %',label;
END $$;
SELECT pg_temp.rejects('duplicate business/month', $$INSERT INTO business_report VALUES(99,1,'2026-01-01',now())$$,'23505');
SELECT pg_temp.rejects('overlapping participation', $$INSERT INTO participation_period VALUES(99,1,'2026-01-15','2026-02-15')$$,'23P01');
SELECT pg_temp.rejects('approved allocation cannot move parent', $$UPDATE work_allocation SET work_revision_id=2 WHERE work_allocation_id=1$$,'23514');
SELECT pg_temp.rejects('approved allocation cannot delete', $$DELETE FROM work_allocation WHERE work_allocation_id=1$$,'23514');
SELECT pg_temp.rejects('approved allocation cannot append', $$INSERT INTO work_allocation VALUES(99,1,3,1,NULL,'EDU',10)$$,'23514');
SELECT pg_temp.rejects('submitted history immutable', $$UPDATE report_revision SET sales_amount=0 WHERE report_revision_id=1$$,'23514');
SELECT pg_temp.rejects('incomplete report not approved', $$INSERT INTO report_review VALUES(99,3,'approved',3,now(),'test')$$,'23514');
SELECT pg_temp.rejects('nonstaff cannot approve', $$INSERT INTO report_review VALUES(99,3,'approved',1,now(),'test')$$,'23514');
SELECT pg_temp.rejects('issued inputs frozen', $$INSERT INTO annual_issue_month VALUES(1,3)$$,'23514');
SELECT pg_temp.rejects('payroll instruction immutable', $$UPDATE payroll_export_item SET external_employee_ref='OTHER'$$,'23514');
SELECT pg_temp.rejects('volunteer not payroll', $$INSERT INTO payroll_export_item VALUES(1,1,'EXT01',NULL)$$,'23514');
SELECT pg_temp.rejects('submitter identity match', $$UPDATE inquiry_authentication SET account_id=2 WHERE inquiry_id=1$$,'23514');
SELECT pg_temp.rejects('wrong currency refund', $$INSERT INTO donation_event VALUES(99,1,'RF99','refund',1,'SBD',current_date,1,3)$$,'23514');
SELECT pg_temp.rejects('excess refund', $$INSERT INTO donation_event VALUES(99,1,'RF99','refund',101,'USD',current_date,1,3)$$,'23514');
SELECT pg_temp.rejects('duplicate offline operation', $$INSERT INTO work_revision SELECT 99,work_log_id,2,client_operation_uuid,work_date,work_class,actual_minutes,description,recorded_by,submitted_at FROM work_revision WHERE work_revision_id=1$$,'23505');
DO $$ BEGIN
 IF (SELECT sum(sales_amount) FROM current_business_metrics)<>2200 THEN RAISE EXCEPTION 'Pending revision or join inflated sales'; END IF;
 INSERT INTO test_result VALUES('pending revision excluded; approved sales2200','PASS');
 IF (SELECT sum(actual_minutes) FROM current_approved_work WHERE work_class='volunteer')<>60 OR (SELECT sum(minutes) FROM work_allocation WHERE work_revision_id=1)<>60 THEN RAISE EXCEPTION 'Minutes inflated'; END IF;
 INSERT INTO test_result VALUES('two projects share exactly60minutes','PASS');
 IF (SELECT available_amount FROM gift_available_balance WHERE donation_id=1)<>93 THEN RAISE EXCEPTION 'Gift adjustment incorrect'; END IF;
 INSERT INTO test_result VALUES('100gross minus2fee minus5refund equals93','PASS');
 IF (SELECT count(*) FROM safe_public_content)<>1 THEN RAISE EXCEPTION 'Public example absent'; END IF;
 UPDATE consent SET withdrawn_at=now() WHERE consent_id=1;
 IF EXISTS(SELECT 1 FROM safe_public_content) THEN RAISE EXCEPTION 'Withdrawn subject still public'; END IF;
 UPDATE consent SET withdrawn_at=NULL WHERE consent_id=1;
 INSERT INTO test_result VALUES('withdrawal hides linked public content','PASS');
END $$;
-- A new unreviewed hour cannot allocate a full hour to each of two projects.
BEGIN;
INSERT INTO work_log VALUES(99,'W99',2,NULL,now());
INSERT INTO work_revision VALUES(99,99,1,'99999999-9999-4999-8999-999999999999','2026-01-16','volunteer',60,'Synthetic split test',3,now());
INSERT INTO work_allocation VALUES(99,99,1,1,NULL,'JOB',60),(100,99,2,2,NULL,'JOB',60);
SELECT pg_temp.rejects('60min cannot become60plus60', $$INSERT INTO work_review VALUES(99,99,'approved',3,now(),'test')$$,'23514');
UPDATE work_allocation SET minutes=CASE allocation_no WHEN 1 THEN 40 ELSE 20 END WHERE work_revision_id=99;
INSERT INTO work_review VALUES(99,99,'approved',3,now(),'Synthetic valid split');
-- Persist only the test result outside this rollback; fixture stays disposable.
ROLLBACK;
INSERT INTO test_result VALUES('60plus60 rejected;40plus20 approved for one60min hour','PASS');
TABLE test_result;
SELECT count(*) AS checks_passed FROM test_result;
