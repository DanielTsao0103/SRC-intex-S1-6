-- Run as the ordinary application login. All probe writes roll back.
BEGIN;
SET LOCAL search_path=src_course,public;
DO $verify$
DECLARE probe_key text := 'probe-' || gen_random_uuid()::text;
BEGIN
 IF current_user <> 'intex_app' OR NOT has_schema_privilege(current_user,'src_course','USAGE') THEN
   RAISE EXCEPTION 'Expected restricted application login';
 END IF;
 IF has_schema_privilege(current_user,'src_course','CREATE') OR has_schema_privilege(current_user,'public','CREATE')
    OR has_table_privilege(current_user,'public.src_migration','UPDATE')
    OR has_table_privilege(current_user,'src_course.media_archive_bytes','SELECT')
    OR has_table_privilege(current_user,'src_course.audit_event','DELETE') THEN
   RAISE EXCEPTION 'Runtime privilege boundary failed';
 END IF;
 IF (SELECT count(*) FROM access_role WHERE role_code IN ('admin','editor','viewer')) <> 3
    OR (SELECT count(*) FROM currency WHERE currency_code IN ('SBD','USD')) <> 2
    OR NOT EXISTS (SELECT FROM account WHERE auth_subject='system:form-recorder' AND disabled_at IS NOT NULL) THEN
   RAISE EXCEPTION 'Missing application reference data';
 END IF;
 INSERT INTO request_receipt(scope,request_key,fingerprint,result) VALUES ('installation-check',probe_key,'probe','{}');
 IF NOT EXISTS (SELECT FROM request_receipt WHERE request_key=probe_key AND scope='installation-check') THEN
   RAISE EXCEPTION 'Runtime could not read its probe';
 END IF;
 BEGIN
   INSERT INTO request_receipt(scope,request_key,fingerprint,result) VALUES ('installation-check',probe_key,'probe','{}');
   RAISE EXCEPTION 'Duplicate request was accepted';
 EXCEPTION WHEN unique_violation THEN NULL; END;
END $verify$;
ROLLBACK;
