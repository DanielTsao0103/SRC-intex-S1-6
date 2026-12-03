#!/usr/bin/env bash
set -euo pipefail

case "${PGHOST:?}" in
  src-staff-staging.*.us-west-1.rds.amazonaws.com) ;;
  *) echo 'Expected the dedicated staff staging database.' >&2; exit 1 ;;
esac
[[ "${PGUSER:?}" == 'staging_owner' ]]
[[ "${STAFF_ISSUER:?}" == 'https://cognito-idp.us-west-1.amazonaws.com/us-west-1_m4bP8nAqx' ]]
export PGSSLROOTCERT=/staging/us-west-1-bundle.pem PGSSLMODE=verify-full

psql -X -v ON_ERROR_STOP=1 -d intex_staging <<'SQL'
SELECT 'CREATE DATABASE intex' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname='intex') \gexec
SELECT 'CREATE ROLE intex_app LOGIN' WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname='intex_app') \gexec
SQL

export PGDATABASE=intex
pg=(psql -X -v ON_ERROR_STOP=1)
revoke='REVOKE CONNECT, TEMPORARY ON DATABASE intex FROM PUBLIC'
"${pg[@]}" -v runtime_password="${APP_DB_PASSWORD:?}" -c "$revoke" -f - <<'SQL'
ALTER ROLE intex_app NOINHERIT PASSWORD :'runtime_password';
SQL

schema=(
  -f prepare-owner.psql
  -c 'GRANT TEMPORARY ON DATABASE intex TO intex_migration_owner'
  -c 'SET ROLE intex_migration_owner'
  -f create.sql -f runtime-grants.sql
  -f 001-install-staff-auth.sql -f 002-install-staff-cognito.sql
)
"${pg[@]}" "${schema[@]}"

subjects=(
  -v "issuer=$STAFF_ISSUER"
  -v "admin_subject=${ADMIN_SUBJECT:?}"
  -v "demo_subject=${DEMO_SUBJECT:?}"
  -v "smoke_subject=${SMOKE_SUBJECT:?}"
)
"${pg[@]}" "${subjects[@]}" -c 'SET ROLE intex_migration_owner' -f - <<'SQL'
BEGIN;
INSERT INTO staff_auth.staff_account (username, display_name, role, password_hash)
SELECT name, label, role, 'cognito-only'
FROM (VALUES ('stage-admin', 'Staging Admin', 'Admin'),
             ('daniel-recovery', 'Daniel Recovery Demo', 'Editor'),
             ('stage-smoke', 'Staging Smoke Test', 'Viewer')) AS seed(name, label, role)
WHERE NOT EXISTS (SELECT FROM staff_auth.staff_account WHERE username = seed.name);

INSERT INTO staff_auth.staff_cognito_identity (issuer, subject, account_id)
SELECT :'issuer', seed.subject, account.id
FROM (VALUES ('stage-admin', :'admin_subject'),
             ('daniel-recovery', :'demo_subject'),
             ('stage-smoke', :'smoke_subject')) AS seed(username, subject)
JOIN staff_auth.staff_account AS account ON account.username = seed.username
ON CONFLICT (issuer, subject) DO NOTHING;
COMMIT;
SQL

PGUSER=intex_app PGPASSWORD="$APP_DB_PASSWORD" "${pg[@]}" -At -c 'SELECT count(*) FROM staff_auth.staff_cognito_identity'
