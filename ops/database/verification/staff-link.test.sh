#!/usr/bin/env bash
# This exercise belongs only to the disposable PostgreSQL job in CI.
set -euo pipefail
[[ "${PGHOST:-}" == 127.0.0.1 && "${PGDATABASE:-}" == intex &&
   "${PGPORT:-}" =~ ^[0-9]+$ && "${PGUSER:-}" == postgres && "${PGPASSWORD:-}" == intex_fixture_only ]] || exit 2
id=$(psql -X -qAt -v ON_ERROR_STOP=1 -c "INSERT INTO staff_auth.staff_account(username,role,password_hash) VALUES ('SyntheticStaff','Editor','!') RETURNING id")
[[ "$id" =~ ^[0-9]+$ ]]
link() {
 psql -X -q -v ON_ERROR_STOP=1 -v pool_id=us-west-1_Fixture -v subject=00000000-0000-4000-8000-000000000001 -v staff_id="$id" -v staff_username=SyntheticStaff -v provider_username=SyntheticStaff -v expected_role=Editor "$@" -f ops/database/link-staff-cognito.psql
}
link
link
if link -v expected_role=Admin >/dev/null 2>&1; then exit 11; fi
if link -v provider_username=WrongUser >/dev/null 2>&1; then exit 12; fi
if link -v subject=00000000-0000-4000-8000-000000000002 >/dev/null 2>&1; then exit 13; fi
if link -v pool_id=us-west-1_m4bP8nAqx >/dev/null 2>&1; then exit 14; fi
report=$(psql -X -qAt -v pool_id=us-west-1_Fixture -f ops/database/check-staff-cognito.psql)
[[ "$report" == 'Editor|1|1|0' ]]
psql -X -q -c "UPDATE staff_auth.staff_account SET active=false WHERE id=$id"
if link >/dev/null 2>&1; then exit 15; fi
psql -X -q -c "DELETE FROM staff_auth.staff_account WHERE id=$id"
echo 'PASS employee linking checks'
