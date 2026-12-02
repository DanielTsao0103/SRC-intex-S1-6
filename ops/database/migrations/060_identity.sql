ALTER TABLE session ADD COLUMN authentication_method text NOT NULL DEFAULT 'local_password'
  CHECK (authentication_method IN ('local_password','local_mfa','oidc_staff_mfa','oidc_public'));

-- Only precommissioned subject pairs may acquire an existing application's identity.
CREATE TABLE provider_identity (
  issuer text NOT NULL, subject text NOT NULL, account_id bigint NOT NULL REFERENCES account,
  native_mfa_verified_at timestamptz, PRIMARY KEY (issuer,subject), UNIQUE (issuer,account_id)
);
CREATE TABLE oidc_attempt (
  state_hash text PRIMARY KEY, browser_hash text NOT NULL, audience text NOT NULL CHECK (audience IN ('staff','public')),
  pkce_verifier text NOT NULL, nonce text NOT NULL, previous_session_hash text, return_path text NOT NULL,
  expires_at timestamptz NOT NULL
);
CREATE INDEX oidc_attempt_expiry ON oidc_attempt(expires_at);

-- Secrets are authenticated ciphertext. The local-only key lives outside PostgreSQL.
CREATE TABLE local_mfa (
  account_id bigint PRIMARY KEY REFERENCES local_credential,
  sealed_secret text NOT NULL, enrolled_at timestamptz, last_counter bigint,
  pending_session text, pending_until timestamptz,
  CHECK ((enrolled_at IS NULL AND pending_until IS NOT NULL AND pending_session IS NOT NULL AND last_counter IS NULL)
    OR (enrolled_at IS NOT NULL AND pending_until IS NULL AND pending_session IS NULL AND last_counter IS NOT NULL))
);
CREATE TABLE local_mfa_recovery (
  account_id bigint NOT NULL REFERENCES local_mfa ON DELETE CASCADE,
  code_hash text NOT NULL, PRIMARY KEY(account_id,code_hash)
);
