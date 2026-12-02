BEGIN;

-- Map the immutable Cognito user identity to an existing staff account.
CREATE TABLE IF NOT EXISTS staff_cognito_identity (
  issuer text NOT NULL,
  subject text NOT NULL,
  account_id bigint NOT NULL REFERENCES staff_account(id) ON DELETE CASCADE,
  PRIMARY KEY (issuer, subject),
  UNIQUE (issuer, account_id)
);

CREATE TABLE IF NOT EXISTS staff_cognito_flow (
  state_hash text PRIMARY KEY,
  browser_hash text NOT NULL,
  nonce text NOT NULL,
  verifier text NOT NULL,
  created_at timestamptz NOT NULL,
  expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS staff_cognito_flow_expiry ON staff_cognito_flow (expires_at);

ALTER TABLE staff_session ADD COLUMN IF NOT EXISTS cognito_subject text;
ALTER TABLE staff_session ADD COLUMN IF NOT EXISTS cognito_issuer text;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'intex_app') THEN
    GRANT SELECT ON staff_cognito_identity TO intex_app;
    GRANT SELECT, INSERT, DELETE ON staff_cognito_flow TO intex_app;
  END IF;
END $$;
COMMIT;
