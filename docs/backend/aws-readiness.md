# AWS backend readiness and CRUD integration plan

Status: preparation only, December 1, 2026. Owner/requester: Daniel. AWS hosting/database direction is confirmed; service sizing, schema, identity provider and implementation sequence below are proposals for team coordination. No cloud account was accessed, no resources provisioned, and no database or backend was created.

## Confirmed scope and present state

Daniel requested conventional CRUD, then clarified: prepare the frontend and plan the AWS backend; do not build a database now. He also requested research without sign-in. AWS Core documentation calls returned authentication-required responses, so research switched to public official AWS documentation. No authenticated AWS result is used as evidence. No dedicated applicable PostgreSQL connector is connected; unrelated database plugins were not used.

The live GitHub Pages site remains a static frontend demo. `prototype/src/demo/state.ts` stores synthetic data in memory; reload resets it. `routes/admin/index.tsx` exposes a simulated role selector, not authentication. Editor operations have draft/publish/recovery rules, but these are browser rules, not a server security boundary. No SQL schema, migrations, server API or database connection exists in this repository. This preparation does not make it production CRUD.

The existing PRD requires PostgreSQL-compatible RDS/Aurora and Elastic Beanstalk, server-enforced roles/MFA, CRUD inventory, integrity and backups (ADM01/ADM02/CMS01; PRD §§7–8). Keep those requirements; a static GitHub Pages deployment does not satisfy them. The PRD remains authoritative; this is a dated implementation proposal, not a replacement.

## Proposed architecture

```mermaid
flowchart LR
  Browser[React public / staff / field UI] -->|HTTPS same origin| ALB[Application Load Balancer + ACM]
  ALB --> App[Elastic Beanstalk Node API + built React assets]
  App -->|TLS / least privilege| DB[(Private RDS PostgreSQL)]
  App --> Identity[Cognito or team-approved identity provider]
  App --> Secrets[Secrets Manager]
  App --> S3[Private S3 media]
  Browser -->|Short-lived authorized upload| S3
  App --> Logs[CloudWatch logs and alarms]
  App --> Outbox[Transactional email / sync outbox]
```

Use one deployment/origin for static React assets and `/api/v1`, simplifying cookies and cross-origin policy. Preserve hash routes initially; the API uses real URL paths, never `#/api`. An API server must return JSON 404 for unknown `/api/*`, not fall back to index.html. A future host migration must preserve media/font base paths. GitHub Pages stays a demonstration until the AWS environment and acceptance checks are ready.

RDS PostgreSQL is the proposed simple starting service; Aurora PostgreSQL is an allowed alternative. “AWS database” is not itself an engine choice. No DynamoDB substitution is proposed because the course requires relational PostgreSQL. Choose a supported engine and Beanstalk Node platform together with the infrastructure owner; local Node 26 verification is not proof that the same platform is available in a chosen AWS region.

## Pieces to prepare before provisioning

| Piece | Proposed setup and verification | Decision still needed |
|---|---|---|
| Account and ownership | Team-selected account, deployment identity, least-privilege roles, tags and budget alert | Account, region, owner, monthly ceiling; no account inventory performed |
| Network | Non-overlapping VPC, at least two AZs, public ALB subnets, private DB subnets; 5432 only from app security group | CIDR must exclude overlap with 10.10.0.0/16; verify actual networks |
| App hosting | Load-balanced Beanstalk Node app; serve built frontend and API; bind provided PORT; bounded capacity; health routes | Runtime/version, minimum/maximum capacity and rollout policy |
| HTTPS/DNS | ACM certificate, custom hostname, HTTPS listener and HTTP redirect | Domain ownership and region alignment |
| Database | Independently managed RDS PostgreSQL, private access, TLS certificate validation, encrypted storage, bounded connection pool | Engine/version, size/storage, availability/retention policy |
| Identity | Proposed Cognito authorization-code flow with PKCE, server-managed session and required MFA | Confirm identity provider and account-recovery owner |
| Authorization | Server lookup of staff permissions on every protected operation; default deny; object ownership/scope checks | Original Admin/Editor/Viewer baseline; field capability and Reviewer ambiguity remain unresolved |
| Secrets | Backend-only Secrets Manager references; narrowly scoped instance role | Secret names/ARNs later; no values in source, logs or frontend |
| Sessions | HttpOnly, Secure, SameSite cookie; shared session store; logout/revocation/expiry; CSRF + Origin checks | Session lifetime, shared-store implementation, recovery flow |
| Media | Private S3; authorized upload sessions, unique object keys, type/size/checksum checks, consent and approval before public access | Allowed file types, byte limits, retention and public-delivery policy |
| Email | Transactional outbox committed with inquiry, retry-safe worker, verified sender and SES or approved provider | Provider/domain verification, rate and sandbox limits |
| Observability | Structured request IDs, safe logs without private payloads, errors/latency/DB-connection alarms | Alert recipients and retention |
| Recovery | Automated backups, point-in-time restore to separate DB, S3 version/recovery plan, tested release rollback | RPO/RTO, restore owner, evidence schedule |
| Cost/egress | Deliberate NAT/endpoints or restricted public-instance choice; bound DB/app/log costs | Actual region/service pricing before creating resources |

Two configured AZs with only one running app instance do not equal active multi-AZ redundancy. DB Multi-AZ is a separate availability/cost choice. Do not expose RDS publicly to make browser connectivity work; browsers never connect directly to SQL or receive AWS credentials.

Keep the database lifecycle separate from disposable application environments. Plan migration credentials separately from the runtime DB role. Secrets Manager values loaded as Beanstalk environment variables need an explicit refresh after rotation; test mixed old/new instance credentials during rollout. Published media withdrawal requires control of access/cache lifetime; an issued presigned URL is not automatically revoked by changing a row.

## Data model and CRUD inventory proposal

No DDL or migration is executed or supplied as an approved schema. The database lead must reconcile the candidate entities with the normalization workbook and ERD before implementation. “Delete” often means archive/revoke; audit and financial history must not gain generic delete buttons merely to satisfy a literal CRUD checklist.

| Entity group (PRD candidates) | Create / read / update / delete policy | Frontend owner/location |
|---|---|---|
| StaffUser, Role, UserRole, Session | Identity provisioned through approved provider; admin manages assignments; revoke/disable sessions/users; never client-selected authority | Admin Employees & roles, future session provider |
| Contact, Organization | Staff CRUD with normalized identity and links; archive or reviewed privacy workflow; no cascade loss of inquiries | Admin inquiries/details |
| Inquiry, InquiryPillar, InquirySupport, SupportType | Public create; authorized staff read/update; archive/delete per retention policy; child links updated atomically | Public Inquiry, admin Inquiries |
| ContactNote, StatusHistory | Append authorized notes/transitions; history read-only; corrections append rather than rewrite attribution | Admin inquiry history |
| Pillar, Project, Business, ProjectPillar | Authorized staff CRUD/archive with foreign-key restrictions and valid field-entry references | Public pillars/businesses, field selectors |
| FieldEntry, FieldEntryRevision, MetricObservation | Officer submits; staff reviews; revisions retain prior approved result; archive with reason; corrections do not fabricate impact | Field forms/queue, FieldReview |
| SyncOperation, Conflict | Server records retry identifiers/results; resolve explicitly with both versions retained; retention job only | Field reconnect/retry UI |
| ContentPage, ContentRevision, SiteSettings, NavigationItem | Draft create/read/update; explicit publish; archive/trash/restore; prior revisions immutable; references checked on delete | VisualEditor, SiteSettingsPanel, BuilderTools |
| Story, MediaAsset, Consent, MediaConsent | Authorized upload/registration; scoped consent; review before publishing; withdraw access; retention-controlled purge | Media library, consent and field review |
| Funding actuals, forecasts, allocation definitions | Proposed additional model: finance-authorized source entries and reviewed corrections; actuals separate from projections | KPI dashboard; no arbitrary editing of derived totals |
| AuditEvent, outbox delivery attempts | Server/system append; scoped reads; no ordinary update/delete; retention policy only | Admin history and operational tools |
| Opportunity/Application/scoring/milestones and mentorship | Deferred proposed scope, not silently added to first database | Currently concept/disabled paths |

Use stable surrogate IDs, foreign keys, unique constraints, required fields and checks in PostgreSQL as well as API validation. Use transactions for entity + relationships + history + outbox. Page document JSON is suitable for versioned flexible layout; contacts, roles, money, projects and relationships should not become one opaque “whole app state” blob. Money needs exact decimal/minor-unit semantics, currency and reporting dates; choose these with the team. Store object keys and metadata in SQL, not image bytes or durable presigned URLs.

## Frontend preparation implemented in this change

- `src/data/inquiries.ts` provides a typed submission/receipt boundary. The form now passes state directly to its parent; the fragile `querySelector`-based demo bridge is removed. Conditional hidden fields are stripped. The demo still receives only fictional session data.
- `src/data/http.ts` is an explicitly constructed, inactive-by-default HTTP transport: fixed versioned paths; same-origin cookie policy; CSRF on protected writes; strong If-Match for updates/deletes; idempotency keys for create/commands; abort/timeout; no implicit retries; typed safe errors and response decoders. It does not log payloads or store credentials.
- `src/data/contentApi.ts` supplies a proposed async page CRUD/publish/restore repository interface and HTTP adapter with document/response validation. `src/data/inquiryApi.ts` supplies an explicit public intake adapter returning only a minimal receipt.
- Neither HTTP adapter is selected by the running app. No API-mode environment flag, AWS SDK, login popup, hidden network call, database, cloud deployment or persistence is introduced. The displayed demo remains truthful.
- Mocked contract tests cover the adapters; these cannot prove server permissions, transaction behavior or persistence. Existing end-to-end demo simulations verify the typed form still reaches its staff queue.

These are integration building blocks, not a claim that the entire site can be switched to live mode with one URL. Remaining view wiring is mapped in [API and frontend integration](api-contract.md).

## Implementation order and acceptance gates

1. Team agrees on account/region/domain/budget, identity and capability matrix, normalized schema ownership and exact first endpoint contract. Preserve existing Trello/FigJam evidence rather than inventing assignments.
2. Backend owner implements health/session/auth and the inquiry transaction. One real create/read/update/archive workflow must survive browser reload and server restart, with direct unauthorized requests denied. Keep demo mode separate; never silently fall back to fixtures on API failure.
3. Integrate public intake and staff list/detail loading/error states. Test duplicate submission with one idempotency key produces one inquiry and one outbox message, including timeout/retry. Do not display “sent” before server confirmation; email delivery is separate.
4. Integrate page list/get/save/publish/trash/restore and site navigation. Two staff editing the same revision must receive a version conflict; keep local changes and offer comparison. Anonymous reads must never return draft/history/private contact fields.
5. Integrate consent/media and field capture. Real offline storage, reconnect retry and auth renewal are a separate implementation; the current timer simulation must not be renamed “sync.” Reject revoked consent and stale revisions server-side, even from direct API calls.
6. Connect KPI queries only to approved source records. Zero, unknown and unavailable must be distinct; actual received funding and projected funding remain separate series with currency/date definitions.
7. Provision only after a separate go-ahead. Configure AWS network/identity/secrets, run reviewed migrations once through controlled release jobs, deploy, verify custom HTTPS hostname and original course evidence. No destructive automatic seed on startup.
8. Verify backup restore, release rollback and secret rotation; capture deployment SHA, schema version, health evidence and known limits. Then retire or label the separate static demo deliberately.

## Public sources checked without account access

- [GitHub Pages is static hosting](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages).
- [Elastic Beanstalk Node startup, proxy and configuration](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/create_deploy_nodejs.container.html).
- [Beanstalk ALB listeners and health configuration](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/environments-cfg-alb.html).
- [Connecting external RDS to Beanstalk](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/AWSHowTo.RDS.html).
- [Beanstalk secrets environment integration and rotation refresh](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/AWSHowTo.secrets.env-vars.html).
- [RDS PostgreSQL TLS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/PostgreSQL.Concepts.General.SSL.html).
- [RDS backup and restore](https://docs.aws.amazon.com/AmazonRDS/latest/gettingstartedguide/managing-backup-restore.html).
- [Cognito authorization code with PKCE](https://docs.aws.amazon.com/cognito/latest/developerguide/using-pkce-in-authorization-code.html).
- [S3 presigned URL permissions, expiry and overwrite behavior](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html).
- [OWASP REST validation and workflow enforcement](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html) and [authorization on every request](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html).
- [PostgreSQL constraints](https://www.postgresql.org/docs/current/ddl-constraints.html) and [transactions](https://www.postgresql.org/docs/current/tutorial-transactions.html).

Service descriptions support this proposal, not proof of account access, regional availability, provisioned resources, pricing or completed production acceptance.
