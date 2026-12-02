-- PROPOSAL (Assistant proposal, not yet reviewed): username/password staff accounts.
-- Kept separate from the draft ERD in docs/database so the team can reconcile it with the
-- canonical schema before it is applied anywhere. Idempotent; safe to re-run.
-- Accounts are created only by an Admin (no self sign-up). Passwords are never stored,
-- only salted scrypt hashes. Session tokens are stored only as SHA-256 hashes.

CREATE TABLE IF NOT EXISTS staff_account (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  username      text        NOT NULL CHECK (username ~ '^[A-Za-z0-9._-]{3,32}$'),
  display_name  text        NOT NULL DEFAULT '' CHECK (char_length(display_name) <= 80),
  role          text        NOT NULL CHECK (role IN ('Admin', 'Editor', 'Viewer')),
  password_hash text        NOT NULL,
  active        boolean     NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now(),
  created_by    bigint      REFERENCES staff_account(id),
  last_login_at timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS staff_account_username_lower ON staff_account (lower(username));

CREATE TABLE IF NOT EXISTS staff_session (
  token_hash   text        PRIMARY KEY,
  account_id   bigint      NOT NULL REFERENCES staff_account(id) ON DELETE CASCADE,
  csrf_token   text        NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  expires_at   timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS staff_session_account ON staff_session (account_id);
CREATE INDEX IF NOT EXISTS staff_session_expiry ON staff_session (expires_at);

-- Let the running app (intex_app) use these tables when it exists. Run this file as a role
-- that can create tables (for example the migrator), not as the app role.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'intex_app') THEN
    GRANT SELECT, INSERT, UPDATE, DELETE ON staff_account, staff_session TO intex_app;
    GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO intex_app;
  END IF;
END $$;
