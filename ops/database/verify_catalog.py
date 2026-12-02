"""Compare a running database with the shipped physical model and every migration hash."""
import json
import os
import subprocess
from hashlib import sha256
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def signature(catalog: dict) -> tuple:
    """Use stable catalog properties shared by supported PostgreSQL major versions."""
    fields = [(f['table_name'], f['column_name'], f['position'], f['data_type'], f['nullable'], f['identity_kind']) for f in catalog['fields']]
    keys = [(k['table_name'], k['constraint_name'], k['kind'], k['columns'], k['target_table'], k['target_columns']) for k in catalog['constraints']]
    fields.sort(key=lambda field: (field[0], field[2]))
    keys.sort(key=lambda key: (key[0], key[1]))
    return fields, keys, sorted(catalog['views'])


def verify(env: dict) -> None:
    """Fail on schema drift or a missing, extra, or changed migration entry."""
    cmd = ['psql', '-XqAtw', '-v', 'ON_ERROR_STOP=1', '-c', 'SET search_path=src_course,public']
    catalog = json.loads(subprocess.check_output(cmd + ['-f', str(ROOT / 'catalog.sql')], env=env, text=True))
    expected = json.loads((ROOT / 'verification/catalog.json').read_text())
    if signature(expected) != signature(catalog):
        raise SystemExit('Physical schema mismatch. Compare catalog.sql output with verification/catalog.json.')
    ledger = subprocess.check_output(cmd + ['-c', 'SELECT name,checksum FROM public.src_migration ORDER BY name COLLATE "C"'], env=env, text=True).splitlines()
    files = sorted((ROOT / 'migrations').glob('*.sql'))
    if ledger != [f'{f.name}|{sha256(f.read_bytes()).hexdigest()}' for f in files]:
        raise SystemExit('Installed migration history differs from this checkout.')
    print(f"Verified {len(ledger)} migrations, {len(set(f['table_name'] for f in catalog['fields']))} application tables, {len(catalog['fields'])} columns, {sum(k['kind']=='f' for k in catalog['constraints'])} foreign keys and {len(catalog['views'])} views.")


if __name__ == '__main__':
    verify(dict(os.environ))
