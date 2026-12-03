-- A second factor for the existing staff session, without duplicating passwords or identities.
-- Its authenticated encryption key is configured outside PostgreSQL by the operator.
CREATE TABLE field_mfa_enrollment (
 account_id bigint PRIMARY KEY REFERENCES account,
 sealed_secret text NOT NULL,
 enrolled_at timestamptz,
 last_counter bigint,
 pending_session text,
 pending_until timestamptz,
 CHECK((enrolled_at IS NULL AND pending_session IS NOT NULL AND pending_until IS NOT NULL AND last_counter IS NULL)
   OR (enrolled_at IS NOT NULL AND pending_session IS NULL AND pending_until IS NULL AND last_counter IS NOT NULL))
);
CREATE TABLE field_mfa_proof (
 session_hash text NOT NULL CHECK(length(session_hash)=64),
 account_id bigint NOT NULL REFERENCES field_mfa_enrollment,
 verified_at timestamptz NOT NULL,
 expires_at timestamptz NOT NULL CHECK(expires_at>verified_at),
 PRIMARY KEY(session_hash,account_id)
);
CREATE TABLE field_mfa_recovery (
 account_id bigint NOT NULL REFERENCES field_mfa_enrollment,
 code_hash text NOT NULL CHECK(length(code_hash)=64),
 PRIMARY KEY(account_id,code_hash)
);
GRANT SELECT,INSERT,UPDATE ON field_mfa_enrollment,field_mfa_proof TO intex_app;
GRANT SELECT,INSERT,DELETE ON field_mfa_recovery TO intex_app;
