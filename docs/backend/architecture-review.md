# AWS architecture review: recommended setup for SR&C

Reviewed December 1, 2026. This is a refined recommendation, not a deployment or an approved final schema. Daniel requested a plan review before the shared-brain handoff, with no AWS sign-in or resource creation. Public AWS documentation and current repository requirements were used; account limits, resource availability, traffic, budgets and region pricing were not measured.

## Recommendation

Use a **single modular Node/TypeScript application on Elastic Beanstalk**, serving the React site and its API, with **one independently managed RDS PostgreSQL database**, private S3 media, managed identity, Secrets Manager and CloudWatch. Keep modules for identity, CRM, content, field review and reporting inside that application. This fits the existing React/TypeScript code, relational course requirement and small-team operation. Node/Express is a proposed familiar implementation; the team still owns framework selection.

There is no universally “best industry-standard” AWS diagram. This recommendation minimizes operating complexity while meeting this project's requirements. It assumes an initial small staff and modest traffic; those are sizing assumptions, not measured facts. Database-backed CRUD, access control and recovery matter more here than adding distributed services.

The previous plan was sound at the service level but insufficiently specific about network cost, sessions, email delivery, public identity and deployment gates. This review supersedes those open-ended recommendations where it provides a concrete default. It does not supersede the original course/client requirements or approve migrations.

## What to use, and what to defer

| Decision | Recommended baseline | Why / revisit trigger |
|---|---|---|
| Compute | Beanstalk Standard Node environment with ALB, one application artifact | Meets course hosting requirement; avoid separate frontend/API infrastructure initially |
| Data | RDS PostgreSQL, separate lifecycle from Beanstalk | Fits relational CRM, revisions, consent and normalized coursework; Aurora requires a measured availability/scale/cost reason, not its name |
| Sessions | Established server-session library with PostgreSQL-backed shared sessions | Multiple app instances share login/revocation without an extra cache service; never use process memory in deployed mode |
| Identity | Managed Cognito login; proposed separate staff and public pools when MFA policies differ | Staff invite-only + required TOTP; public roles never grant staff access. See identity decision below |
| Media | Private S3 with Block Public Access, disabled ACLs, version/lifecycle policy and reviewed delivery | No EC2 filesystem uploads or public beneficiary bucket |
| Secrets | Secrets Manager → Beanstalk environment references with narrow instance role | Satisfies course requirement; rotation needs a tested refresh procedure |
| Email | SES or existing approved provider, PostgreSQL outbox with a leased dispatcher in the app deployment | Avoid extra queue/worker infrastructure initially; duplicate-send window must be addressed explicitly |
| Operations | CloudWatch, budget alerts, backups/restore, health checks, rollback evidence | Necessary before real data; service provisioning alone does not implement these |
| DNS | Existing DNS provider or Route 53 + ACM for ALB | Route 53 migration is optional; valid custom hostname/HTTPS is required |
| CDN | Defer CloudFront initially; measure country-specific latency and asset budgets first | Add for verified performance benefit; handle private media, cache invalidation and withdrawal before enabling caching |
| Proxy/cache | No RDS Proxy or Redis initially | Bounded app connection pools and DB sessions fit the initial topology; add only for measured connection/cache bottlenecks |
| Distributed compute | No Kubernetes, microservices, Lambda/API Gateway or separate GraphQL service initially | Adds deployment/auth/observability boundaries without a demonstrated requirement |
| Queue services | No SQS/Step Functions initially | Add when dispatch throughput, independent scaling or workflow complexity justifies them; they do not remove idempotency requirements |
| Extra security services | Evaluate WAF/GuardDuty against actual exposure, policies and budget | Do not replace validation/auth/rate controls with a product; public abuse may justify WAF before real launch |

External RDS can survive app-environment replacement; configure its security-group dependencies intentionally. [AWS RDS integration](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/AWSHowTo.RDS.html). RDS Proxy is workload-dependent, not a prerequisite for CRUD. [AWS proxy planning](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-proxy-planning.html).

## Two deployment profiles, explicitly labeled

| Layer | Course/demo baseline, fictional data | Recommended real-service baseline |
|---|---|---|
| Availability | ALB spans two AZs; Beanstalk min 1, bounded max | At least two app instances spread across AZs; test failover and rollout headroom |
| App subnets | Public subnets/public IPs acceptable with ingress allowed **only from ALB SG**; no public SSH/app-port rules | Private app subnets; deliberate outbound egress; preferably AZ-local NAT paths for AZ-failure resilience |
| DB | Private single-AZ RDS, DB subnet group spans at least two AZs | Private RDS Multi-AZ DB instance recommended if downtime/data availability matters; business signs off RPO/RTO and cost |
| Egress | Internet gateway from public app instances; avoid NAT hourly cost | NAT and/or supported endpoints sized/priced for the actual dependency set; endpoints alone do not supply arbitrary internet access |
| Backups | Automated backups enabled; proposed 7-day retention; prove a separate restore | Retention/RPO/RTO explicitly approved; restore drill and deletion protection required |
| Release behavior | Downtime may be accepted for synthetic demo only, with explicit notice | Healthy replacement/immutable or suitable rolling deployment; allow temporary extra capacity; backward-compatible DB migrations |
| Operations | Short bounded log retention and budget alerts with owner | On-call ownership, actionable alarms, documented incident/recovery procedures |

The public-app profile is a documented AWS-supported budget tradeoff, not a recommendation to expose the database or Node port. The private-app profile is the recommended real-service target; do not silently call a single NAT gateway a resilient two-AZ egress design. AWS documents public-subnet security-group isolation and private-subnet egress options. [AWS VPC guidance](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/vpc.html), [VPC endpoints](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/vpc-vpce.html). RDS Multi-AZ adds a synchronous standby and failover; it is not the same as merely selecting a two-AZ subnet group. [AWS RDS Multi-AZ](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html).

Start with the course/demo profile only while data remains fictional. Before a real launch, record which real-service defaults are adopted or which availability/cost tradeoffs the organization accepts. Exact region, instance class, storage capacity and engine/platform version must wait for account availability, load evidence and a budget. Do not provision from illustrative sizes.

## Public accounts and staff permissions: corrected scope

Current main now includes Drew's confirmed team inputs: public users need login; donor/funder/institutional roles overlap; a person may represent multiple institutions; projects/businesses may span pillars. These were missing from the first AWS plan. The draft ERD in PR #13 is **unmerged**, and normalization is unfinished. Preserve [Drew's source decisions](../database/normalization-discussion.md); coordinate exact keys/relationships with that work rather than creating a competing schema.

Recommended domain boundary: a person/account has one or more external authentication identities keyed by issuer plus subject; public profile roles and organization affiliations are separate many-to-many facts. Staff permissions are a separate, admin-controlled capability assignment. An inquiry's category is not an account role. A partner profile, verified email, institution title or `role` field in a request never grants staff privileges. Representing an organization requires an active, verified affiliation checked by the server; switching organizations cannot expose another institution's records.

Proposed identity default: **staff pool with invite-only enrollment and required TOTP MFA; separate public pool with its own registration/recovery/MFA policy**. This avoids imposing the staff policy on all supporters or assuming app clients provide independent pool-level MFA settings. It adds configuration, so one pool is a simpler alternative only if the team deliberately accepts the same enforced MFA policy for both audiences. Staff login stays explicit, even when one person also holds public roles. Link identities only through a verified administrative or dual-reauthentication flow, never by matching email alone. This is a recommendation awaiting identity-owner agreement, not a new approved schema.

Cognito policy isolation can require separate pools. [AWS pool isolation](https://docs.aws.amazon.com/cognito/latest/developerguide/bp_user-pool-based-multi-tenancy.html). Use managed login with authorization code/PKCE and validate issuer, client/audience, token use, signature, expiry and applicable revocation. [AWS token verification](https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-user-pools-using-tokens-verifying-a-jwt.html). Staff onboarding must test enrollment, first-login behavior and actual MFA completion before enabling sensitive capabilities; “MFA required” alone is not the test. [AWS MFA](https://docs.aws.amazon.com/cognito/latest/developerguide/user-pool-settings-mfa.html).

Public site browsing remains anonymous. Account-based history/profile/organization actions are distinct from the existing guest inquiry form. Drew subsequently confirmed actual donation receipts and volunteer hours are in database scope (`b936722`); guest intake policy, payment/ledger source and shift-versus-aggregate hour capture remain unresolved. A hosted donation-provider route is a newer assistant proposal (`521fd32`), not a selected provider or payment authorization. Store verified receipts and approved work records separately from inquiries. Do not build direct card processing, a card-data store or volunteer scheduling from an inquiry-category dropdown; excluding direct card processing/bank transfers is the assistant recommendation in PRD §3 / BOUND-01, not an original instructor prohibition. The [December 1 source audit](../research/course-source-audit-2026-12-01.md) corrects that attribution; no payment activation is authorized by it.

## Concrete security and data boundaries

| Boundary | Required rule |
|---|---|
| Internet → ALB | HTTPS 443; HTTP 80 redirects; ACM certificate; no direct admin ports |
| ALB → app | App SG permits only the ALB SG on configured proxy/listener port; Node binds the platform PORT behind the proxy |
| App → RDS | DB SG permits 5432 only from app SG; private DB endpoint; TLS with CA/hostname verification, not disabled certificate checks |
| Operational access | No public SSH/RDS rule; use an approved tightly scoped administrative path; record support ownership |
| DB privilege | Separate migration identity and restricted runtime role; no app superuser or startup DDL/reseed |
| IAM | Separate deployment/runtime identities; scoped secret and bucket/object actions; no account-wide wildcard convenience policies |
| Session | Secure/HttpOnly host cookie; SameSite policy compatible with OIDC callback; rotate session after login; validate CSRF + Origin; server logout and permission revocation |
| Public/private reads | Anonymous endpoints return approved published projections only; organization and staff queries enforce object-level scope on every request |
| Delete/restore | Retention-aware archive; immutable audit; restores do not republish or restore consent; server denies broken FK/nav references |
| Upload | Short-lived upload capability, unique object key, size/type/checksum validation and quarantine/review; S3 key is not permission |
| Logs | Request IDs and safe operational fields; no credentials, session cookies, contact payloads or private media URLs |

Use PostgreSQL for transactions, foreign keys, uniqueness, row versions and normalized relationships; JSONB is reserved for versioned flexible page layout, not the entire application state. Use an established query layer with parameters and explicit field allowlists. Set a connection budget across **maximum app instances × worker processes × per-process pool size**, plus migration/operations reserve. Load-test before enabling additional capacity; low CPU does not mean the database can accept unlimited connections.

Keep both auth session rows and login transactions in shared durable storage where appropriate; restart/scale-out must not lose authorization state. Store minimal session material, expire it, and protect any retained provider tokens. No Redis is required just to satisfy “shared sessions.”

## Email and media corrections

Commit inquiry + relationships + audit + outbox event in one SQL transaction. A dispatcher claims work with a database lease/lock, bounded attempts/backoff and a failed-delivery review state; multiple app instances must not claim the same active job. A stable event key prevents duplicate scheduling. **There is still a crash window after the provider accepts a message but before the DB marks it sent.** Record provider IDs/status where available, reconcile ambiguous outcomes and avoid blind resend; do not promise exactly-once delivery across services. Preserve the original single-acknowledgment product requirement as an acceptance objective and document provider limitations. [AWS outbox guidance](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html).

Before real mail, verify sender/domain, DKIM and the chosen sender-authentication policy, bounce/complaint handling and suppression; confirm SES production access in the selected region or use the approved existing provider. A database save is not evidence of email delivery. SES sandbox status/quotas cannot be inferred without account access. [AWS SES sandbox](https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html).

Keep S3 Block Public Access enabled and ACLs disabled. Start with approved image delivery through a server authorization/consent check or short-lived signed read; document that already issued URLs can remain usable until expiry and downloaded files cannot be recalled. Do not cache authenticated/private responses publicly. Add CloudFront only with explicit private-origin, cache and withdrawal behavior. [AWS S3 defaults](https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-overview.html), [signed-URL behavior](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html).

## Receipt and volunteer-hour boundary

For the first integrated slice, use a staff-verified receipt/import workflow with synthetic examples until a real payment source is approved. Model provider/reference uniqueness, exact amounts/currency, received date, giver/organization, status and evidence; keep pledges, settled/received gifts, fees/refunds and forecasts distinct. Do not trust a Donate click, browser redirect or client-supplied success status. If later adding provider webhooks, verify signatures and replay/event IDs server-side, preserve raw-body verification requirements, reconcile settlement and make handling idempotent; an external webhook is not authenticated using a browser CSRF token.

Record volunteer work separately from paid employment hours, linked to person and project/business plus optional verified organization. Agree shift detail versus monthly aggregates before normalization; capture source/approval/corrections and prevent duplicate imports. These require domain/API work but no separate AWS database or new microservice. The earlier inquiry-only contract is a first slice, not complete scope.

## Release, recovery and costs

Define repeatable infrastructure-as-code modules for network, database, identity/media and app/operations once region/budget/schema decisions are settled; separate persistent-resource lifecycle and deletion protection from disposable app deployments. CloudFormation is a suitable proposal given course evidence, not yet authored or executed. Migrations run as a controlled one-time release step with a schema lock and failure handling, not on every autoscaled instance. Use additive/expand-contract changes; preserve compatibility with the last good app release. App rollback does not undo destructive SQL.

CI should install locked dependencies, typecheck/build, run tests and scan for leaked secrets/dependency issues. Package one immutable artifact identified by commit. For later GitHub Actions deployment, prefer short-lived AWS OIDC roles restricted to this repository and deployment branch/environment; do not commit long-lived AWS keys. [AWS GitHub OIDC](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_create_for-idp_oidc.html). Match chosen rollout policy to capacity and migration compatibility; immutable updates temporarily need extra instances. [AWS deployment policies](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/using-features.deploy-existing-version.html).

Track app availability/latency/errors, DB free space/connections, stale outbox jobs, failed uploads and backup health. A backup exists only after configured service evidence; recovery is proved by restoring separately and verifying representative app data. A DB restored to an earlier point can disagree with S3 consent/version state: restore reconciliation must default unpublished and preserve a separately retained withdrawal record before enabling public media. Record RPO/RTO and retention with the organization, not as an invented “industry-standard” number.

The cost worksheet must include ALB hours/LCUs, app hours and deployment surge, RDS/storage/backups, NAT hours/data, public IPv4, S3 versions/requests/transfer, identity users/features, mail, log retention, secrets, DNS and any optional security/CDN services. Compare demo and real-service profiles in AWS Pricing Calculator for the chosen region; do not claim free-tier or monthly-dollar estimates without those inputs. Budget alerts can be delayed and are not a hard spending cap; bound autoscaling/storage growth/log retention and appoint a cleanup owner. [AWS budget limitations](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html).

## Team checklist: prepared versus still needed

No owner below is assigned to a named teammate without team agreement. All cloud configuration and backend implementation items remain **not built**.

| Stage | Current state | Next deliverable / suggested discipline |
|---|---|---|
| Frontend visuals and in-memory workflow | Implemented demo | Preserve UX during integration / frontend |
| Typed intake and HTTP/content adapters | Implemented, mocked tests only | Runtime session provider, async pending/error/conflict UI, real API wiring / frontend |
| Backend contracts and this architecture | Proposed and documented | Agree schemas, identities, allowed operations and first release slice / all developers + product owner |
| Public accounts/affiliations/pillars | Team requirements recorded; ERD is an open draft | Reconcile PR #13 and normalization workbook before SQL / database lead |
| AWS account/region/domain/budget | Not verified | Confirm access/quotas/availability, choose profile and cost worksheet / infrastructure |
| Infrastructure definitions | Not built | Versioned network/SG/RDS/identity/S3/Beanstalk/operations templates, reviewed change plan / infrastructure |
| Server and DB | Not built | Routes, validation, auth/session, migrations/seeds, query layer, audit and rollback / backend + database |
| First working slice | Not built | Inquiry create → staff read/update/archive with durable database metric, reload/restart and denial tests / frontend + backend |
| Public identity slice | Not built | Own profile/history and verified organization context; public-to-staff escalation tests / identity + backend |
| Content and navigation | Local-only demo | Save/publish/trash/restore with server version checks, private drafts and approved-media checks / content + backend |
| Field/media/consent | Simulated | Durable offline queue, upload/scan/review/withdrawal, stale-retry and auth-expiry tests / field + backend |
| Donation receipts, volunteer hours, email and KPI data | Required source records confirmed; not implemented | Normalize verified receipts/refunds and approved hour entries; choose import/provider and hour granularity; outbox and approved actual/projected queries / database + backend + product owner |
| Production readiness | Not established | Deployed HTTPS tests, failover/recovery, rotation, incident ownership and course evidence / infrastructure + QA |

Do not switch the frontend to live mode until the first slice survives refresh and server restart, rejects unauthorized/direct requests, handles duplicate submissions and stale edits, and returns safe errors without exposing drafts. Do not mark optional or deferred work as implemented. Use existing Trello/FigJam for assignments; this table is the shared technical handoff, not another task system.
