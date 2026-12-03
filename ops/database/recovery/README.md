# Rehearse a database restore locally

Run this before changes to the installer, runtime grants or backup procedures. It checks that the current schema and a small synthetic dataset survive a logical backup and restore. The [launch checklist](../../../docs/prd-readable.md#14-testing-and-release-gates) still requires separate evidence from the hosted environment.

## Run the drill

Use a non-root account on macOS or Linux with Python 3.9+ and one matching PostgreSQL 16+ client and server installation on `PATH`. Include the `btree_gist` extension. Run from the repository root.

```sh
python3 ops/database/restore_drill.py
RUN_RESTORE_DRILL=1 python3 -B -m unittest discover -s ops/database -p 'test_restore_drill.py'
```

The first command initializes a private database, runs the shipped installer and staff migrations, and writes only synthetic data. It makes a custom-format archive with `pg_dump`, stops the source, creates another cluster and restores with `pg_restore --create --exit-on-error`. It recreates both application roles separately because a single database archive omits cluster roles. Each server accepts connections on its own private Unix socket only. The drill ignores inherited PostgreSQL settings and accepts no target, credentials or archive path. It removes its own temporary directory on normal completion or a handled error.

The second command includes a deliberate one-cell change in the temporary restored database. A passing test means the comparison caught that change and both temporary clusters were removed. Omit `RUN_RESTORE_DRILL=1` for just the three unit tests.

## Read the result

Keep the UTC output and the Git commit with the release evidence. Require a zero exit code and the final `PASS` from the first command. On a mismatch, use the named relation or failing query to investigate locally. Leave existing hosted data and backups untouched.

- The local owner compares counts and hashes of sorted JSON rows in all application and staff tables plus the migration ledger. It also compares sequence values and whether they were used.
- The website role runs the catalog and migration digest checks, the existing transactional write probe and the linked business queries. The expected values prevent two empty databases from passing.
- The synthetic visit links to one 68-byte PNG in two ordered chunks. Its reassembled bytes must match both the stored checksum and the original fixture.

## Local evidence on December 3, 2026

PostgreSQL 16.15 passed from 09:17:35.664 to 09:17:38.437 UTC. Starting the second cluster, restoring and checking it took 1.14 seconds on this machine. All 123 tables matched, including 118 domain tables, four staff tables and the ledger. The comparison covered 93 rows and 58 sequences. Both databases passed 35 migration digests, 728 domain columns, 223 foreign keys and 27 views. The inquiry history was new then contacted. A different editor approved the 45-minute visit and it had no public release. The image SHA-256 was `431ced6916a2a21a156e38701afe55bbd7f88969fbbfc56d7fe099d47f265460`. All four tests passed, including the altered target.

PostgreSQL 18.7 passed from 09:28:02.714 to 09:28:05.816 UTC with the same data, schema and attachment checks. The target took 1.28 seconds to initialize, restore and verify. Both servers reported 18.7 and all four tests passed. To choose this major version on a Mac with Postgres.app installed, put `/Applications/Postgres.app/Contents/Versions/18/bin` first on `PATH` for the two commands above. The hosted database uses 18.3, so the local drill establishes only the same major version.

## Remaining launch evidence

This exercise cannot establish hosted recovery time, data loss, point-in-time restore, availability after failover, or recovery of media stored outside PostgreSQL. An authorized operator still needs to record the hosted backup and restore timestamps, compare expected records on an isolated restored copy, verify a sample of separately stored attachments, and confirm cleanup. Keep the original environment unchanged and exclude private data from reports.
