# INTEX Beanstalk deployment

This bundle serves the Vite prototype and runs a read-only database probe from the Node process. It uses the existing `intex_app` login and the Beanstalk environment secret references `DB_USER` and `DB_PASSWORD`. The bundle supplies the database host, port, and database name as environment defaults. The regional CA bundle comes from the [AWS RDS trust store](https://truststore.pki.rds.amazonaws.com/us-west-1/us-west-1-bundle.pem). Update that file from AWS when the regional trust bundle changes.

## Build and deploy

1. Run `pwsh -File deploy/beanstalk/package-bundle.ps1` from the repository root on Windows with Node.js and npm installed. The ZIP and its SHA-256 appear under `deploy/beanstalk/out/`.
2. In AWS Elastic Beanstalk in `us-west-1`, open application `intex` and environment `intex-web`. Use **Upload and deploy** to upload the ZIP with a unique version label. Leave the load balancer health path at `/` for this deployment. Wait for the new version label and **Ready / Green / Ok**.
3. Use the environment URL shown in the console. Check `/health/live` for HTTP 200 and `/health/ready` for HTTP 200 with `{"status":"ready"}`. Check `/` for the prototype. Readiness may take one probe interval to recover after a transient failure.
4. If readiness stays at HTTP 503, inspect Beanstalk events and the application log for `postgres_readiness`. The log records a status or driver error code. Keep the RDS instance private and verify the existing app security group and secret references before making changes.

The process opens one verified TLS connection per probe, sets its default transaction mode to read only, and checks the current backend's TLS flag and read-only transaction mode. The public health route reads a cached result and never issues SQL itself. This check covers runtime connectivity and login. Application CRUD and schema permissions require separate validation.

## Staff login: one-time database setup

The login routes are live under `/api/v1`, but they return 503 until the account tables exist and the first Admin is seeded. From a shell inside the VPC (for example the dev shell), as a role that can create tables (not `intex_app`), with `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` and `DB_PASSWORD` set for that role:

```
cd deploy/beanstalk && npm ci
ADMIN_USERNAME=SRCAdmin ADMIN_PASSWORD='<password>' node seed-admin.mjs
```

The script applies `sql/001_staff_accounts.sql` (idempotent, grants the tables to `intex_app`) and creates the Admin once. The app needs no restart. The session cookie gets the Secure flag automatically when the request arrives over HTTPS (via `X-Forwarded-Proto`), so no setting is needed before or after HTTPS is added.
# Staff Cognito mode

For the migration, Cognito configuration, TypeScript client and login page example, see [Staff sign-in with Cognito](../../docs/backend/staff-cognito-mfa.md).
