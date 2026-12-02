ALTER TABLE inquiry ADD COLUMN row_version integer NOT NULL DEFAULT 1;
CREATE TABLE request_receipt (
  scope text NOT NULL, request_key text NOT NULL, fingerprint text NOT NULL, result jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(scope,request_key)
);
CREATE TABLE local_credential (
  account_id bigint PRIMARY KEY REFERENCES account, salt text NOT NULL, password_hash text NOT NULL
);
CREATE TABLE intake_window (
  bucket text NOT NULL, period_start timestamptz NOT NULL, hits integer NOT NULL, PRIMARY KEY(bucket,period_start)
);
CREATE INDEX person_email_lookup ON person(email) WHERE email IS NOT NULL;
CREATE INDEX inquiry_queue ON inquiry(created_at DESC,inquiry_id DESC) WHERE archived_at IS NULL;
CREATE INDEX inquiry_owner ON inquiry(owner_account_id) WHERE archived_at IS NULL;
CREATE INDEX field_review_queue ON field_revision(created_at DESC,field_revision_id DESC);
CREATE INDEX audit_object ON audit_event(object_type,object_ref,occurred_at);
SELECT setval(pg_get_serial_sequence('metric_definition','metric_definition_id'),(SELECT max(metric_definition_id) FROM metric_definition));
