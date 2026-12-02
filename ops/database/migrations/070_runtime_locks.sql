-- SELECT ... FOR UPDATE/SHARE requires an UPDATE privilege. Give the web user
-- a harmless, constant column on these rows instead of permission to edit identity,
-- credentials, reviewed history or signed-off financial facts.
DO $$
DECLARE relation text;
BEGIN
  FOREACH relation IN ARRAY ARRAY['provider_identity','local_credential','field_entry','field_revision',
    'report_revision','donation','donation_revision','work_log','work_revision','project_pillar','business_pillar']
  LOOP
    EXECUTE format('ALTER TABLE %I ADD COLUMN lock_anchor boolean NOT NULL DEFAULT true CHECK(lock_anchor)',relation);
  END LOOP;
END $$;
