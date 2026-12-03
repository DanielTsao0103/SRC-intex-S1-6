# INTEX Beanstalk deployment

This bundle serves the Vite app and Express API. The API uses the existing `intex_app` login and the Beanstalk environment secret references `DB_USER` and `DB_PASSWORD`. Follow [Add a database-backed feature](../../docs/backend/aws-intex-db-integration.md) for schema, authorization and CRUD checks. The regional CA bundle comes from the [AWS RDS trust store](https://truststore.pki.rds.amazonaws.com/us-west-1/us-west-1-bundle.pem).

## Build and deploy

1. Run `pwsh -File deploy/beanstalk/package-bundle.ps1` from the repository root on Windows with Node.js and npm installed. The ZIP and its SHA-256 appear under `deploy/beanstalk/out/`.
2. In AWS Elastic Beanstalk in `us-west-1`, open application `intex` and environment `intex-web`. Use **Upload and deploy** to upload the ZIP with a unique version label. Leave the load balancer health path at `/` for this deployment. Wait for the new version label and **Ready / Green / Ok**.
3. Use the environment URL shown in the console. Check `/health/live` for HTTP 200 and `/health/ready` for HTTP 200 with `{"status":"ready"}`. Check `/` for the prototype. Readiness may take one probe interval to recover after a transient failure.
4. If readiness stays at HTTP 503, inspect Beanstalk events and the application log for `postgres_readiness`. The log records a status or driver error code. Keep the RDS instance private and verify the existing app security group and secret references before making changes.

The process opens one verified TLS connection per probe, sets its default transaction mode to read only, and checks the current backend's TLS flag and read-only transaction mode. The public health route reads a cached result and never issues SQL itself. This check covers runtime connectivity and login. Application CRUD and schema permissions require separate validation.

## Staff login: one-time database setup

The login pool uses `staff_auth` for staff data. `/api/v1/setup-status` checks for the commissioned tables and an active administrator. For a fresh database, the database operator applies [the staff migration](../../ops/database/001-install-staff-auth.sql) and provisions an initial administrator privately before opening the app. Preserve existing staff accounts when releasing to `intex-web`. Use HTTPS for credential entry.

For a freshly migrated, empty staff directory, supply `ADMIN_USERNAME` and `ADMIN_PASSWORD` through the operator environment and run `node deploy/beanstalk/seed-admin.mjs`. Concurrent runs create one first administrator. Once an active Admin exists, use the signed-in account manager for additional staff. An existing directory with no active Admin requires operator recovery.
