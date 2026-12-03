"""Round-trip synthetic SR&C data through a PostgreSQL archive on two private Unix sockets."""
import argparse
import json
import os
import subprocess
import sys
from base64 import b64decode
from contextlib import contextmanager
from datetime import datetime, timezone
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory
from time import monotonic
from typing import Iterator

ROOT = Path(__file__).resolve().parent
PNG = b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=")
PSQL = ("psql", "-XqAtw", "-v", "ON_ERROR_STOP=1")


def run(env: dict, *args: str) -> str:
    """Run a checked command with a clean environment and no interactive password prompts."""
    return subprocess.check_output(args, cwd=ROOT, env=env, text=True, stdin=subprocess.DEVNULL).strip()


@contextmanager
def cluster(folder: Path) -> Iterator[dict]:
    """Create and stop a private PostgreSQL instance. Never use an existing server."""
    folder.mkdir(mode=0o700)
    data = str(folder / "data")
    # Keep even libpq service files, host addresses, passwords and startup options out.
    env = {"PATH": os.environ["PATH"], "HOME": str(folder), "LANG": "C", "PGTZ": "UTC",
           "PGHOST": str(folder), "PGPORT": "56493", "PGDATABASE": "postgres", "PGUSER": "postgres"}
    run(env, "initdb", "-D", data, "-U", "postgres", "--no-locale", "-E", "UTF8",
        "--auth-local=trust", "--auth-host=reject")
    options = f"-k {folder} -p {env['PGPORT']} -c listen_addresses='' -c src.restore_drill=synthetic"
    run(env, "pg_ctl", "-D", data, "-l", str(folder / "postgres.log"), "-o", options, "-w", "start")
    try:
        if Path(run(env, *PSQL, "-c", "SHOW data_directory")).resolve() != Path(data).resolve():
            raise RuntimeError("Unexpected PostgreSQL cluster")
        version = run(env, *PSQL, "-c", "SHOW server_version")
        log(f"{folder.name.capitalize()} server runs PostgreSQL {version}")
        run(env, *PSQL, "-c", "CREATE ROLE intex_app LOGIN NOINHERIT")
        yield env
    finally:
        run(env, "pg_ctl", "-D", data, "-m", "fast", "-w", "stop")


def manifest(db: dict) -> dict:
    """Record row digests, including the migration ledger, and sequence state."""
    rows = run(db, *PSQL, "-f", "recovery/manifest.psql").splitlines()
    entries = {}
    for row in rows:
        name, kind, count, digest = row.split("|")
        entries[name] = (kind, int(count), digest)
    if not entries or "public.src_migration" not in entries:
        raise RuntimeError("Incomplete recovery manifest")
    return entries


def compare(source: dict, restored: dict) -> None:
    """Reject changed, missing or extra data without printing the rows."""
    changes = sorted(name for name in source.keys() | restored.keys() if source.get(name) != restored.get(name))
    if changes:
        raise RuntimeError("Recovery mismatch in " + ", ".join(changes))
    counts = [count for kind, count, _ in source.values() if kind != "S"]
    log(f"Matched {len(counts)} tables with {sum(counts)} rows and {len(source) - len(counts)} sequences")


def verify(runtime: dict) -> dict:
    """Read both databases through the same restricted role as the website."""
    print(run(runtime, sys.executable, "verify_catalog.py"))
    run(runtime, *PSQL, "-f", "verify.sql")
    actual = json.loads(run(runtime, *PSQL, "-f", "recovery/readback.sql"))
    check_values(actual)
    return actual


def check_values(actual: dict) -> None:
    """A successful restore must contain the correct fixture on both sides."""
    expected = {"inquiries": 1, "history": ["new", "contacted"], "visits": 1, "review": "approved",
                "public_releases": 0, "chunks": 2, "png_sha256": sha256(PNG).hexdigest(), "staff_tables": 4}
    if actual != expected:
        raise RuntimeError(f"Synthetic recovery mismatch. Expected {expected}, read {actual}")


def log(message: str) -> None:
    """Print UTC evidence for a human running the exercise."""
    print(datetime.now(timezone.utc).isoformat(timespec="milliseconds"), message, flush=True)


def main() -> None:
    """Dump only a new synthetic database and restore into a separately initialized cluster."""
    with TemporaryDirectory(prefix="src-recovery-", dir="/tmp") as tmp:
        root = Path(tmp)
        archive = str(root / "synthetic.dump")
        log("Starting local recovery drill")
        with cluster(root / "source") as source:
            print(run(source, "pg_dump", "--version"))
            run(source, sys.executable, "build_create.py", "--check")
            run(source, "createdb", "intex")
            db = dict(source, PGDATABASE="intex")
            run(db, *PSQL, "-f", "prepare-owner.psql", "-c", "SET ROLE intex_migration_owner",
                "-f", "create.sql", "-f", "runtime-grants.sql", "-f", "001-install-staff-auth.sql",
                "-f", "002-install-staff-cognito.sql")
            runtime = dict(db, PGUSER="intex_app")
            run(runtime, *PSQL, "-v", f"png={PNG.hex()}", "-f", "recovery/fixture.psql")
            log(f"Source {verify(runtime)}")
            original = manifest(db)
            run(db, "pg_dump", "-w", "-Fc", "-f", archive)
        log("Source stopped. Creating a fresh target")
        start = monotonic()
        with cluster(root / "target") as target:
            # A database archive contains grants, but the referenced roles are cluster-wide.
            run(target, *PSQL, "-c", "CREATE ROLE intex_migration_owner NOLOGIN")
            run(target, "pg_restore", "-w", "--exit-on-error", "--create", "-d", "postgres", archive)
            restored = dict(target, PGDATABASE="intex")
            # Check sequence state before the runtime write probe, even though the probe rolls back.
            compare(original, manifest(restored))
            runtime = dict(restored, PGUSER="intex_app")
            log(f"Restored {verify(runtime)}")
            log(f"Target initialization, restore and readback took {monotonic() - start:.2f}s")
    log("PASS local synthetic recovery. Removed both temporary clusters and the archive.")


if __name__ == "__main__":
    argparse.ArgumentParser(description=__doc__).parse_args()
    main()
