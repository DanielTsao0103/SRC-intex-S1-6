-- Apply as the staff schema owner after 003. Never delete the staff identity.
BEGIN;
SET LOCAL lock_timeout = '10s';
SET LOCAL search_path = pg_catalog;
DO $preflight$
BEGIN
  IF current_database() <> 'intex' OR current_user = 'intex_app' THEN
    RAISE EXCEPTION 'Connect to intex as the staff schema owner.';
  END IF;
END
$preflight$;
CREATE TABLE IF NOT EXISTS staff_auth.staff_account_archive (
  account_id bigint PRIMARY KEY REFERENCES staff_auth.staff_account(id),
  archived_by bigint NOT NULL REFERENCES staff_auth.staff_account(id),
  archived_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS staff_auth.staff_account_event (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor_id bigint NOT NULL REFERENCES staff_auth.staff_account(id),
  account_id bigint NOT NULL REFERENCES staff_auth.staff_account(id),
  action text NOT NULL CHECK (action IN ('updated','deleted','password_requested','password_changed','password_unconfirmed')),
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  occurred_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON staff_auth.staff_account_archive, staff_auth.staff_account_event TO intex_app;
COMMIT;
