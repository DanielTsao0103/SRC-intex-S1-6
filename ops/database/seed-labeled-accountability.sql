\set ON_ERROR_STOP on
BEGIN;
SET LOCAL search_path = src_course, pg_catalog;
SELECT set_config('intex.accountability_reviewer', :'reviewer_id', true);
SELECT pg_advisory_xact_lock(hashtextextended('policy:public-accountability', 0));

DO $seed$
DECLARE
  reviewer_id bigint := current_setting('intex.accountability_reviewer')::bigint;
  author_id bigint;
  author_person_id bigint;
  page_id bigint;
  content_id bigint;
  document_id_new bigint;
  upload_id bigint;
  material_id_new bigint;
  revision_id_new bigint;
  item record;
  file_content bytea;
BEGIN
  IF NOT EXISTS (
    SELECT FROM account a JOIN account_access_role ar USING (account_id)
    WHERE a.account_id = reviewer_id AND a.disabled_at IS NULL
      AND NOT a.field_only AND ar.role_code = 'admin'
  ) THEN
    RAISE EXCEPTION 'Provide the recorded independent active administrator reviewer';
  END IF;

  IF EXISTS (SELECT FROM content_page WHERE slug = '@policy/public-accountability') THEN
    RAISE NOTICE 'Accountability policy already exists. No figures or files were changed.';
    RETURN;
  END IF;

  INSERT INTO person(person_ref, full_name, created_at)
    VALUES ('system:labeled-accountability-import', 'Accountability content import', now())
    RETURNING person_id INTO author_person_id;
  INSERT INTO account(person_id, auth_subject, login_email, created_at, disabled_at)
    VALUES (author_person_id, 'system:labeled-accountability-import',
            'labeled-accountability-import@system.invalid', now(), now())
    RETURNING account_id INTO author_id;

  INSERT INTO content_page(slug, page_kind, created_at)
    VALUES ('@policy/public-accountability', 'policy', now()) RETURNING content_page_id INTO page_id;
  INSERT INTO content_revision(content_page_id, version_no, title, body, author_account_id, created_at)
  VALUES (page_id, 1, 'Labeled sample accountability figures', $json$
    {
      "sample": true,
      "finance": {
        "period": "January–December 2025",
        "currency": "SBD",
        "received": 480000,
        "byPillar": [
          {"name": "Education", "amount": 198000},
          {"name": "Basic needs", "amount": 144000},
          {"name": "Job creation", "amount": 102000}
        ]
      }
    }
    $json$, author_id, now()) RETURNING content_revision_id INTO content_id;
  INSERT INTO publication(content_revision_id, event_no, action, actor_account_id, occurred_at)
    VALUES (content_id, 1, 'publish', reviewer_id, clock_timestamp());

  FOR item IN
    SELECT * FROM (VALUES
      ('annual-2025', 'annual_report', '2025 annual report',
       E'Sample data\n\n2025 annual report\nJanuary–December 2025\n\nThis illustrative report uses fictional figures. It shows SBD 480,000 received and SBD 444,000 spent: SBD 198,000 on Education, SBD 144,000 on Basic needs, and SBD 102,000 on Job creation.'),
      ('financial-oversight', 'governance', 'Financial oversight and reporting',
       E'Sample data\n\nFinancial oversight and reporting\n\nThis illustrative document describes a fictional workflow. A preparer records the request and attaches supporting records. A separate reviewer records a decision before the expenditure is included in the monthly summary. The annual review compares the monthly summaries with supporting records.'),
      ('decision-making', 'governance', 'Decision-making and oversight',
       E'Sample data\n\nDecision-making and oversight\n\nThis illustrative document describes a fictional review process. A committee records its decisions, declares conflicts of interest, and assigns follow-up actions. The examples are for course judging.')
    ) AS docs(ref, category, title, body)
  LOOP
    file_content := convert_to(item.body || chr(10), 'UTF8');
    INSERT INTO document(document_ref, title, access_class)
      VALUES ('accountability-sample-' || item.ref, item.title, 'private')
      RETURNING document_id INTO document_id_new;
    INSERT INTO document_version(document_id, version_no, object_key, sha256, mime_type, uploaded_by, uploaded_at)
      VALUES (document_id_new, 1, 'accountability-sample/' || item.ref, encode(sha256(file_content), 'hex'),
              'text/plain', author_id, now()) RETURNING document_version_id INTO upload_id;
    INSERT INTO accountability_file(document_version_id, file_bytes) VALUES (upload_id, file_content);
    INSERT INTO accountability_material(kind, category, document_id)
      VALUES ('document', item.category, document_id_new) RETURNING material_id INTO material_id_new;
    INSERT INTO accountability_revision(material_id, version_no, title, created_by, document_version_id)
      VALUES (material_id_new, 1, item.title, author_id, upload_id) RETURNING revision_id INTO revision_id_new;
    INSERT INTO accountability_decision(material_id, revision_id, event_no, action, reviewer, reason)
      VALUES (material_id_new, revision_id_new, 1, 'publish', reviewer_id, 'Approved labeled course sample');
  END LOOP;
END;
$seed$;
COMMIT;
