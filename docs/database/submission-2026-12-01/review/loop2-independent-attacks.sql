\set ON_ERROR_STOP on
SET search_path=src_course,public;
-- All probes are synthetic and rolled back; no application data is touched.
BEGIN;
UPDATE ai_run SET output_text='UNREVIEWED REPLACEMENT' WHERE ai_run_id=1;
SELECT 'approved_AI_text_can_change' AS probe,status,output_text FROM ai_run WHERE ai_run_id=1;
ROLLBACK;
BEGIN;
UPDATE media_asset SET object_key='synthetic/replacement-not-reviewed.jpg' WHERE media_asset_id=1;
SELECT 'published_media_bytes_reference_can_change' AS probe,object_key,(SELECT count(*) FROM safe_public_content) AS visible_pages FROM media_asset WHERE media_asset_id=1;
ROLLBACK;
BEGIN;
UPDATE consent SET subject_person_id=2 WHERE consent_id=1;
SELECT 'consent_subject_can_change_after_publication' AS probe,subject_person_id,(SELECT count(*) FROM safe_public_content) AS visible_pages FROM consent WHERE consent_id=1;
ROLLBACK;
