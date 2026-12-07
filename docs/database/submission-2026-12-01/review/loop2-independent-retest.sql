\set ON_ERROR_STOP on
SET search_path=src_course,public;
BEGIN;
CREATE FUNCTION pg_temp.must_reject(probe text, statement text, expected_state text DEFAULT '23514') RETURNS text LANGUAGE plpgsql AS $$
DECLARE msg text;
BEGIN
  BEGIN
    EXECUTE statement;
  EXCEPTION WHEN OTHERS THEN
    IF SQLSTATE<>expected_state THEN RAISE; END IF;
    GET STACKED DIAGNOSTICS msg=MESSAGE_TEXT;
    RETURN probe || ': REJECTED (' || msg || ')';
  END;
  RAISE EXCEPTION 'Regression: accepted %', probe;
END $$;
SELECT pg_temp.must_reject('approved AI output edit', $$UPDATE ai_run SET output_text='UNREVIEWED REPLACEMENT' WHERE ai_run_id=1$$);
SELECT pg_temp.must_reject('published media replacement', $$UPDATE media_asset SET object_key='synthetic/replacement-not-reviewed.jpg' WHERE media_asset_id=1$$);
SELECT pg_temp.must_reject('consent subject reassignment', $$UPDATE consent SET subject_person_id=1 WHERE consent_id=1 AND subject_person_id<>1$$);
SELECT pg_temp.must_reject('remove last inquiry pillar', $$DELETE FROM inquiry_pillar WHERE inquiry_revision_id=1$$);
SELECT pg_temp.must_reject('remove approved AI source', $$DELETE FROM ai_source WHERE ai_run_id=1$$);
SELECT pg_temp.must_reject('remove published content media', $$DELETE FROM content_media WHERE content_revision_id=1$$);
SELECT pg_temp.must_reject('remove used project pillar', $$DELETE FROM project_pillar WHERE project_id=1 AND pillar_code='JOB'$$,'23503');
ROLLBACK;
