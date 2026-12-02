"""Install and verify the SR&C schema from Seth's authorized AWS session."""
import argparse
import base64
import hashlib
import json
import os
import re
import secrets
import shutil
import subprocess
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path

from verify_catalog import ROOT, verify


def aws(region: str, *args: str) -> dict:
    """Read JSON through the caller's AWS CLI session; never echo retrieved credentials."""
    value = subprocess.check_output(['aws', '--region', region, '--no-cli-pager', '--output', 'json', *args])
    return json.loads(value) if value.strip() else {}


def password_verifier(password: str) -> str:
    """Generate the PostgreSQL SCRAM verifier for a fresh ASCII Secrets Manager password."""
    if not password.isascii() or not password.isprintable():
        raise SystemExit('Use a generated printable ASCII runtime password for first installation.')
    salt = secrets.token_bytes(16)
    salted = hashlib.pbkdf2_hmac('sha256', password.encode(), salt, 4096)
    import hmac
    stored = hashlib.sha256(hmac.digest(salted, b'Client Key', 'sha256')).digest()
    server = hmac.digest(salted, b'Server Key', 'sha256')
    encode = lambda data: base64.b64encode(data).decode('ascii')
    return f'SCRAM-SHA-256$4096:{encode(salt)}${encode(stored)}:{encode(server)}'


def login_env(secret: dict, name: str, connection: dict, folder: Path) -> dict:
    """Scope the libpq password file to one host/database/user and one subprocess family."""
    if secret.get('username') != name or not isinstance(secret.get('password'), str) or not secret['password']:
        raise SystemExit(f'The selected secret must contain username={name} and a password.')
    path = folder / name
    fields = [connection['PGHOST'], connection['PGPORT'], 'intex', name, secret['password']]
    if any('\n' in f or '\r' in f for f in fields):
        raise SystemExit('Connection fields must be single-line values.')
    path.touch(mode=0o600)
    path.write_text(':'.join(f.replace('\\', '\\\\').replace(':', '\\:') for f in fields) + '\n')
    env = {k: v for k, v in os.environ.items() if not k.startswith('PG')}
    return {**env, **connection, 'PGUSER': name, 'PGPASSFILE': str(path)}


def psql(env: dict, *args: str, stdin: str = None) -> str:
    """Use noninteractive, fail-fast SQL from the pinned release."""
    return subprocess.check_output(['psql', '-XqAtw', '-v', 'ON_ERROR_STOP=1', *args],
                                   env=env, cwd=ROOT, input=stdin, text=True)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--account', required=True, help='Independently confirmed 12-digit account ID')
    parser.add_argument('--region', required=True)
    parser.add_argument('--instance', required=True, help='Existing private PostgreSQL RDS instance identifier')
    parser.add_argument('--ca', required=True, type=Path, help='Official RDS CA bundle')
    parser.add_argument('--runtime-secret', default='intex/app/db')
    parser.add_argument('--initialize-runtime', action='store_true', help='Create a missing login on a newly provisioned instance')
    parser.add_argument('--forward-port', type=int, help='Local SSM tunnel port forwarding to this exact RDS instance')
    parser.add_argument('--apply', action='store_true', help='Snapshot, migrate, grant and verify. Default only checks target metadata.')
    args = parser.parse_args()
    if not (args.ca.is_file() and re.fullmatch(r'\d{12}', args.account) and shutil.which('psql') and shutil.which('aws')):
        parser.error('Provide an account ID, RDS CA file, AWS CLI v2 and psql on PATH.')
    subprocess.run([sys.executable, str(ROOT / 'build_create.py'), '--check'], check=True)
    identity = aws(args.region, 'sts', 'get-caller-identity')
    if identity['Account'] != args.account or 'daniel' in identity['Arn'].lower() or ':assumed-role/Intex-AppDeployer/' in identity['Arn']:
        raise SystemExit('Target account or caller mismatch. Start from Seth’s authorized owner session.')
    instance = aws(args.region, 'rds', 'describe-db-instances', '--db-instance-identifier', args.instance)['DBInstances'][0]
    if (instance['DBInstanceArn'].split(':')[4] != args.account or instance['Engine'] != 'postgres'
            or int(instance['EngineVersion'].split('.')[0]) not in (16, 18) or instance['PubliclyAccessible']
            or instance['DBInstanceStatus'] != 'available'):
        raise SystemExit('Expected an available private PostgreSQL 16 or 18 instance in the selected account.')
    print(f"Target {identity['Arn']} | {instance['DBInstanceIdentifier']} | PostgreSQL {instance['EngineVersion']} | intex", flush=True)
    if not args.apply:
        return
    master = instance.get('MasterUserSecret', {})
    if not master.get('SecretArn') or master.get('SecretStatus') != 'active':
        raise SystemExit('An active RDS-managed master secret is required for this entry point.')
    def read_secret(ref: str) -> dict:
        result = aws(args.region, 'secretsmanager', 'get-secret-value', '--secret-id', ref)
        if result['ARN'].split(':')[4] != args.account:
            raise SystemExit('Secret belongs to a different account.')
        return json.loads(result['SecretString'])
    runtime = read_secret(args.runtime_secret)
    endpoint = instance['Endpoint']
    for field, expected in [('host', endpoint['Address']), ('port', endpoint['Port']), ('dbname', 'intex')]:
        if runtime.get(field) is not None and str(runtime[field]) != str(expected):
            raise SystemExit(f'Runtime secret has a different {field}.')
    connection = dict(PGHOST=endpoint['Address'], PGPORT=str(args.forward_port or endpoint['Port']), PGDATABASE='intex',
                      PGSSLMODE='verify-full', PGSSLROOTCERT=str(args.ca.resolve()), PGCONNECT_TIMEOUT='10',
                      PGGSSENCMODE='disable', PGCLIENTENCODING='UTF8')
    if args.forward_port:
        connection['PGHOSTADDR'] = '127.0.0.1'
    with tempfile.TemporaryDirectory(prefix='src-db-') as temp:
        folder = Path(temp)
        owner = login_env(read_secret(master['SecretArn']), instance['MasterUsername'], connection, folder)
        app = login_env(runtime, 'intex_app', connection, folder)
        target = psql(owner, '-c', "SELECT current_database(),session_user,ssl FROM pg_stat_ssl WHERE pid=pg_backend_pid()").strip()
        if target != f"intex|{instance['MasterUsername']}|t":
            raise SystemExit('SQL target, TLS or owner identity mismatch.')
        login_exists = psql(owner, '-c', "SELECT EXISTS(SELECT FROM pg_roles WHERE rolname='intex_app')").strip() == 't'
        if login_exists:
            psql(app, '-c', 'SELECT 1')
        elif not args.initialize_runtime:
            raise SystemExit('Runtime login is absent. Use the fresh-instance path in README.md.')
        # Each write attempt retains its own named recovery point, including retries after failure.
        snapshot = 'src-before-install-' + datetime.now(timezone.utc).strftime('%Y%m%d-%H%M%S') + '-' + secrets.token_hex(3)
        aws(args.region, 'rds', 'create-db-snapshot', '--db-instance-identifier', args.instance, '--db-snapshot-identifier', snapshot)
        print('Waiting for recovery snapshot', snapshot, flush=True)
        aws(args.region, 'rds', 'wait', 'db-snapshot-available', '--db-snapshot-identifier', snapshot)
        if not login_exists:
            # No plaintext password in SQL or command arguments. Never rotate an existing login here.
            verifier = password_verifier(runtime['password'])
            psql(owner, '-f', '-', stdin=f"CREATE ROLE intex_app LOGIN PASSWORD '{verifier}';\n")
            psql(app, '-c', 'SELECT 1')
        psql(owner, '-f', 'prepare-owner.psql', '-c', 'SET ROLE intex_migration_owner', '-f', 'create.sql', '-f', 'runtime-grants.sql')
        verify(app)
        psql(app, '-f', 'verify.sql')
        print('Restricted login write/read/rollback passed. Recovery snapshot:', snapshot)


if __name__ == '__main__':
    main()
