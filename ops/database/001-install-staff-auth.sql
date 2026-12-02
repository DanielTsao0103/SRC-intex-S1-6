-- Run once as the schema owner in the live intex database, with psql -X -v ON_ERROR_STOP=1 -f.
-- This transaction prepares the two relations expected by the deployed staff login.
-- The application seeds its first account on its next retry. This file contains no credentials.
BEGIN;
SET LOCAL lock_timeout = '10s';
SET LOCAL search_path = pg_catalog;
SELECT pg_advisory_xact_lock(hashtext('intex'), hashtext('001-install-staff-auth'));

DO $preflight$
BEGIN
    IF current_database() <> 'intex' OR current_user = 'intex_app' THEN
        RAISE EXCEPTION 'Connect to intex as a database migration owner.';
    END IF;
    IF to_regclass('public.staff_account') IS NOT NULL OR to_regclass('public.staff_session') IS NOT NULL THEN
        RAISE EXCEPTION 'Staff objects already exist in public. Reconcile those objects before installing staff_auth.';
    END IF;
END
$preflight$;

CREATE SCHEMA IF NOT EXISTS staff_auth;
DO $ownership$
BEGIN
    IF has_schema_privilege('intex_app', 'staff_auth', 'CREATE') THEN
        RAISE EXCEPTION 'The runtime role already has CREATE in staff_auth. Review the existing schema ownership and grants.';
    END IF;
END
$ownership$;
SET LOCAL search_path = staff_auth, pg_catalog;

-- Table definitions match the deployed migration at eb93d0fb.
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

-- The account API disables accounts and deletes expired or revoked sessions.
GRANT USAGE ON SCHEMA staff_auth TO intex_app;
GRANT SELECT, INSERT, UPDATE ON staff_auth.staff_account TO intex_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON staff_auth.staff_session TO intex_app;
COMMIT;
