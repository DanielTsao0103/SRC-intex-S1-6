# INTEX Beanstalk deployment

This bundle serves the Vite app and Express API. The API uses the existing `intex_app` login and the Beanstalk environment secret references `DB_USER` and `DB_PASSWORD`. Follow [Add a database-backed feature](../../docs/backend/aws-intex-db-integration.md) for schema, authorization and CRUD checks. The regional CA bundle comes from the [AWS RDS trust store](https://truststore.pki.rds.amazonaws.com/us-west-1/us-west-1-bundle.pem).

## Build and deploy

Use the [rolling release guide](../../docs/backend/rolling-releases.md) before deploying to `intex-web`. The normal [GitHub Actions workflow](../../.github/workflows/intex-beanstalk.yml) builds and deploys the reviewed version. The default load balancer process should check `/health/ready`. A successful request to `/` alone can precede database readiness.

For a local package check on Windows, run `pwsh -File deploy/beanstalk/package-bundle.ps1` from the repository root. The ZIP and its SHA-256 appear under `deploy/beanstalk/out/`. Building a ZIP does not change the running application.

Check `/`, `/health/live` and `/health/ready` after deployment. If readiness stays at HTTP 503, inspect Beanstalk events and the application log for `postgres_readiness`. Keep RDS private and check the existing application configuration before making changes.

The process opens one verified TLS connection per probe, sets its default transaction mode to read only, and checks the current backend's TLS flag and read-only transaction mode. The public health route reads a cached result and never issues SQL itself. This check covers runtime connectivity and login. Application CRUD and schema permissions require separate validation.

## Staff login: one-time database setup

The login pool uses `staff_auth` for staff data. `/api/v1/setup-status` checks for the commissioned tables and an active administrator. For a fresh database, the database operator applies [the staff migration](../../ops/database/001-install-staff-auth.sql) and provisions an initial administrator privately before opening the app. Preserve existing staff accounts when releasing to `intex-web`. Use HTTPS for credential entry.

The [mandatory sign-in handoff](../../docs/handoffs/2026-12-03-in-app-staff-mfa.md#required-mfa-for-every-staff-sign-in) covers the additional 002 and 003 migrations, owner-managed links for existing employees and the pool-scoped invitation permission. Commission a linked Admin before cutover. Password-only sign-in is unavailable. For required staff MFA, see [Cognito setup, pricing and staging checks](../../docs/backend/staff-cognito-mfa.md).
