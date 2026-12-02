# Overnight development while AWS access is limited
Date: 2026-12-02. Owner/requester: Daniel. Status: planning discussion and assistant recommendation; no overnight run started.

## Direct answer

A useful overnight run can build real application functionality and verify it against local PostgreSQL without AWS administrative access. A realistic target is the application/database foundation plus a complete inquiry-to-staff-review workflow, with CMS persistence as stretch work. The amount depends on schema agreement, dependency setup and failures encountered; this is not a delivery guarantee or a promise to finish the whole application overnight.

GitHub remains the permanent source/review/history system. AWS is the final application runtime. We deploy a tested release from GitHub to AWS later; we do not move the project out of GitHub. Keeping code on GitHub is normal deployment preparation, not an alternative database or backend host.

## Evidence at this checkpoint

- Shared main: df82590802b299663291af503d0867aa8fce2fe7. Frontend package uses React/TypeScript/Vite; it has build/typecheck/verification scripts but no production API start command.
- Existing API contracts and typed adapters are preparation; the published contract says the endpoints do not yet exist and the demo does not instantiate the HTTP adapters.
- Node, npm, psql, postgres, Docker CLI, gh and Python executable paths are available locally. This check did not start PostgreSQL, verify Docker daemon availability or run the application.
- Remote schema PR16 is still open/unmerged, head42d1628dbf144c29ec4b6a217695759c096605ab. Newer local normalization work exists in the dirty checkout. Preserve it and establish the agreed canonical schema rather than silently building against the old proposal.
- Fresh AWS plugin checks at 2026-12-02T07:30:50Z authenticated as Intex-AppDeployer in account754947719325. Pipeline reads succeed; database, environment-resource, route, secret metadata, IAM policy, certificate, DNS and log reads remain denied.
- Latest observed pipeline Deploy action still fails on s3:GetObjectAcl. Current write capabilities have not been established; a read denial does not prove every write is denied. Do not use speculative mutations to test access.
- Prior dev-database login worked as daniel_migrator in intex_daniel_dev over verified TLS. It does not prove CREATE/ALTER grants or persistent unattended access.

## What can be done now

| Area | Work that can proceed | What the evidence proves |
| --- | --- | --- |
| Backend foundation | Production Node serving structure, validated API routes, DB connection pool, configuration checks, health routes, migrations and synthetic seed workflow | Local startup/build and application-to-PostgreSQL behavior, when actually tested |
| Inquiry and staff workflow | Real saved inquiry, protected staff list/detail, status/owner changes, audit history and database-backed count | Durable end-to-end behavior under the tested local identity/session setup |
| Staff editor | Saved drafts, immutable revisions, optimistic concurrency, publish/restore and public published projections | Local persistence and draft/privacy rules; not live AWS publication |
| Field workflow | Durable browser queue, UUID/idempotency, reconnect retries and conflict handling | Browser/local integration evidence; actual Android/background/photo behavior requires its own tests |
| External integrations | Implement adapters and contracts for S3, identity, email and other agreed services; test failure paths using controlled substitutes | Code and contract behavior only; a mock does not prove AWS integration |
| Delivery package | Lockfiles, start/build commands, release manifest, deployment configuration, migration order, rollback instructions and evidence | Reproducible candidate release; not a successful AWS deployment |
| GitHub | Task branches, PRs, reviewed commits, source, migrations, tests and handoffs | Shared recoverable implementation history; an open PR is not reviewed/merged work |

Local verification should use PostgreSQL, ideally the target major version. SQLite is not an equivalent proof for the PostgreSQL schema. If versions differ, record the difference and leave the RDS compatibility test open.

The dedicated development RDS database may be usable after checking current connectivity, schema ownership and necessary grants. Work must stay within the approved development database, use synthetic data, and preserve review of shared SQL changes. Local PostgreSQL is the independent fallback.

## What cannot yet be claimed or reliably completed

- Successful AWS release, current Beanstalk health, exact deployed code or application-to-RDS persistence.
- Correct live secret resolution, instance/service-role permissions, routing, DNS/certificate/HTTPS redirect, backup configuration, restore recovery or alarms.
- Real Cognito login/MFA, real SES delivery or S3 publication/revocation without actual service configuration and live tests.
- Production authorization from a demo role picker or controlled test identity. Any test-only identity mechanism must be explicitly isolated and must fail closed in a production configuration.
- Course completion from a GitHub Pages frontend preview; the required AWS backend and deployment evidence remain necessary.
- Applying the complete shared schema merely because a connection succeeded or a candidate SQL file exists.

Some existing resources may already work, based on Seth's earlier receipts. Current restrictions prevent independent verification; denied reads mean unknown, not absent. The agent should build around documented contracts and record the remaining cloud gates instead of repeatedly retrying unchanged IAM denials.

## Proposed execution order

1. **Reconcile the baseline.** Refresh shared main; preserve unrelated local work; identify the authorized schema and runtime handoff; choose one task/card owner and branch. If schema agreement is unavailable, continue independent scaffolding/contracts and record exactly which migrations are blocked.
2. **Make a deployable local foundation.** Serve the frontend and API together; configure PostgreSQL with versioned migrations; keep secret values outside source; separate liveness/readiness; prove clean install, migration and startup.
3. **Complete inquiry to staff review.** Submit the actual form, save the row, show it to an authorized staff user, change status and update a genuine metric. Include reload/restart durability, invalid input, duplicate retry, unauthenticated/unauthorized requests and transaction integrity.
4. **Add editor persistence if the first workflow is solid.** Save/reload a draft, publish an exact revision, show only published content publicly, reject stale edits and restore without resurrecting withdrawn media.
5. **Expand only with remaining time.** Field metadata sync, consent/media contracts and one useful approved-data metric are candidates. Resumable photos, offline conflict handling and managed identity can each consume substantial time; do not promise all of them in one night.

Use the approved schema and shared contracts; do not invent a competing schema for speed, add a generic write-any-table endpoint, or silently change roles and course requirements.

## Definition of a verified vertical slice

A slice is a user action through the real UI, actual API and real database, followed by a visible correct result and the relevant failure/authorization checks. Tests of mocked responses alone are not that proof.

For each slice, retain:
- Exact branch/commit, migration version and tested runtime/database version.
- What user flow was exercised and whether it was browser, API or database-only evidence.
- Positive result plus relevant authorization, validation, retry/conflict and durability outcomes.
- Explicit state for implementation, local integration, review/merge and AWS verification.
- Known gaps, next command/step, migration order and rollback constraints.

Prefer a few complete flows over many disconnected screens. Never fall back silently to fixture data when a real API fails. Checkpoint progress after each coherent slice so a stopped session leaves usable code and a precise handoff.

## What belongs on GitHub

Commit application source, migrations, synthetic fixtures/seeds, tests, dependency lockfiles, example configuration names, diagrams, release instructions and test evidence without private data. Large release ZIPs can be reproducible CI/release artifacts rather than repeatedly committed build output.

Do not commit passwords, AWS keys, real database dumps, donor/beneficiary/payroll records, raw private media or machine-specific runtime databases. GitHub is not the production database. The existing Pages demo can demonstrate static presentation but cannot run the intended PostgreSQL backend.

## Transition to AWS

After access is available: finish the read audit and service-role diagnosis; reconcile live resources with the candidate configuration; build an identified reviewed commit; review backup and schema compatibility; apply approved migrations through the authorized path; deploy the exact artifact; verify HTTPS, login/roles, secrets and RDS-backed writes on the real URL; exercise media/email flows that are in scope; record deployed version, migration version, rollback target and limitations.

Use the same application and migrations, with environment-specific configuration. An emulator or local substitute may still expose integration defects when replaced with the real AWS service. Deployment is a final verification stage, not a guarantee implied by local tests.

## Overnight operating boundary

This discussion does not launch or schedule an agent, authorize a new schema, grant IAM permissions, or approve a deployment. A later build instruction should identify the canonical schema, first user outcome, allowed development database, review/merge boundary and stopping conditions. The active agent/session and machine must remain available; logins or approval gates can interrupt unattended work.

Daniel explicitly requested this approach be remembered. A concise note was saved and read back in his memory extension notes. Current permissions must be rechecked when work resumes.

Sources: [AWS permission audit](2026-12-02-aws-permissions-and-readiness.md), [deployment model](../deployment.md), [API contracts](../backend/api-contract.md), live GitHub main/PR16 inspection and local executable discovery. No implementation, migration, deployment or new test pass occurred in this planning task.
