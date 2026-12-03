"""Local application-to-PostgreSQL read/update demonstration; no frontend or AWS claim.

Set PGHOST/PGPORT/PGDATABASE for a disposable seeded database. This script uses
psql's safe process argument list, fails on SQL errors, and rolls its edit back.
"""
from pathlib import Path
import os
import shutil
import subprocess


def main() -> None:
    """Read, edit and reread a business profile through the PostgreSQL client."""
    client = shutil.which('psql') or '/opt/homebrew/bin/psql'
    sql = """BEGIN;
SET search_path=src_course,public;
SELECT 'before' AS step,business_ref,name FROM business WHERE business_id=1;
UPDATE business SET name='Example Farm - corrected' WHERE business_id=1;
SELECT 'after' AS step,business_ref,name FROM business WHERE business_id=1;
DO $$ BEGIN IF (SELECT name FROM business WHERE business_id=1)<>'Example Farm - corrected' THEN RAISE EXCEPTION 'Application update did not persist in transaction'; END IF; END $$;
ROLLBACK;
SELECT 'restored' AS step,business_ref,name FROM src_course.business WHERE business_id=1;
"""
    result = subprocess.run([client, '-X', '-v', 'ON_ERROR_STOP=1'], input=sql,
                            text=True, capture_output=True, check=True, env=os.environ.copy())
    print(result.stdout)
    print('PASS: actual PostgreSQL read/update/reread; test edit rolled back.')


if __name__ == '__main__':
    main()
