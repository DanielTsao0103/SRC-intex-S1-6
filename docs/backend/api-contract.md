# Proposed API contract and frontend cutover map

The [staff MFA handoff](staff-cognito-mfa.md) covers the Cognito redirect, callback and sign-in method. The app serves staff session and account endpoints. The [Work With Us release handoff](../handoffs/2026-12-02-work-with-us-crud.md) records the first domain CRUD slice and its separate live-release status. The [hosted page editor handoff](../handoffs/2026-12-03-hosted-page-publishing.md) describes the versioned draft and publish requests under review. The remaining domain routes below are feature contracts. See [Add a database-backed feature](aws-intex-db-integration.md) for the shared implementation and verification path.

The [architecture review](architecture-review.md) describes the hosting and authentication plan. The [dedicated login demo](../handoffs/2026-12-03-logo-login.md) implements personal profile access locally. Only its loopback server advertises `publicAccounts: true` on the session summary and handles `GET/POST /api/v1/public-account`. The demo uses a separate cookie and supplies no staff permissions. Durable public identity, verified affiliation and the proposed production profile endpoints remain open.

## Shared conventions

- Base path `/api/v1`, same HTTPS origin as the frontend. Use POST for create/commands, GET for reads, PUT for complete editable-document replacement, PATCH for explicit allowed-field changes, DELETE for approved removal/archive behavior. Never mutate via GET.
- Single result `{ "data": ... }`; list `{ "data": { "items": [], "nextCursor": null } }`. Default page limit 50, maximum 100. Opaque cursor with deterministic sort + ID tie-breaker; filters/sort columns allowlisted by the server.
- Timestamps are ISO 8601 UTC. IDs are opaque stable strings; display labels are separate. Nullable data is explicit `null`, not a magic empty ID. A PATCH omission means unchanged; explicit null clears only nullable fields. Inquiry optional form text currently uses empty strings; map to normalized nullable storage at the API boundary.
- Writes accept only named DTO fields. Reject extra fields rather than spreading request objects into SQL updates. Server generates identity, actors, timestamps, row versions and review/publication state.
- Item GET/save responses include a strong `ETag`, for example `"page-1-v4"`. Send that exact value in `If-Match` for PUT/PATCH/DELETE and versioned publish/restore/review commands. Missing precondition is 428; stale version is 412. Never overwrite another editor’s work automatically. A DB compare-and-swap and transaction, not the header alone, enforces this.
- POST includes `Idempotency-Key`, 16–128 URL-safe characters. Reuse the same key for retries of the same payload. Server scopes keys to a stable authenticated principal or durable protected guest-intake identity, route and payload hash (not merely a rotating login session); different payload with reused key returns 409. Store result and business transaction atomically. Do not auto-retry writes or claim a timeout means nothing saved.
- Authenticated browser writes require a session CSRF token and server Origin checks. `/session` provides the session’s anti-CSRF token; keep it in memory. HttpOnly Secure SameSite cookies carry the session; app code never sees DB/AWS secrets or stores auth tokens in localStorage. Unauthenticated POST `/inquiries` needs server-side rate/spam/size/consent/Origin controls; it is not a shortcut into protected APIs.
- Status codes: 200 read/update/command, 201 create with Location, 204 delete; 400 malformed request, 401 expired/missing session, 403 denied, 404 unavailable, 409 conflict, 412 stale version, 413 too large, 422 invalid fields, 428 required precondition, 429 throttled, 503 unavailable. Do not return HTML login/error pages to API calls.
- Error envelope proposal: `{ "error": { "code": "VALIDATION_FAILED", "fields": { "email": "Enter a valid email." } }, "requestId": "opaque-id" }`. Header `X-Request-Id` matches the body. Avoid SQL/stack/private data. Current transport maps status to safe general messages; allowlisted per-field server-error rendering remains future UI work.
- `Retry-After` may accompany throttling/outage responses. UI respects it without automatic write replay. Abort navigation requests; preserve unsaved drafts after failures; loading, empty, error, forbidden and unavailable states must be distinct.

## Proposed routes

| Route | Operation and authorization | Important rules |
|---|---|---|
| `GET /api/v1/session` | Anonymous-safe session summary; authenticated result contains role/capabilities and CSRF token | Server owns identity and staff capabilities; public-profile roles/affiliations are separate; never accept the demo selector as authority |
| `POST /api/v1/session/login` | Retired password-only route | Returns 409 in the release bundle. A missing MFA provider leaves staff access unavailable. |
| `POST /api/v1/staff-accounts` | Verified Admin, same origin and CSRF, in-app Cognito | Accept username, display name, work email and role. Cognito invites the employee. Create only a new linked account. Existing account links require the identity and database owners. |
| `POST /api/v1/session/challenge` | Same-origin JSON in `cognito-app` mode only | Password, invitation password change, setup, code entry or cancel. The server chooses the next step. Only verified MFA and an active identity mapping can issue the staff cookie. No provider tokens in the response. [Handoff](../handoffs/2026-12-03-in-app-staff-mfa.md) |
| `/auth/login`, `/auth/callback`, `POST /api/v1/session/logout` | Identity-provider handshake and session revocation | Server validates state/nonce/PKCE/issuer/audience; exact callback URLs; logout CSRF protected. The redirect routes apply only to Managed Login |
| `GET/PATCH /api/v1/me` | Authenticated public or staff account edits own allowlisted profile fields | Cannot edit staff roles, issuer/subject, account verification or another account |
| `GET /api/v1/me/inquiries` | Authenticated submitter reads own records | Public projection only; never return internal notes/triage; guest inquiry linking requires a verified flow |
| `/api/v1/me/affiliations` | Proposed affiliation request/read workflow | Organization affiliation is verified separately; requested titles do not grant authority; staff approval/invitation contract pending normalization |
| `POST /api/v1/inquiries` | Anonymous create | Validated submission and consent; guest policy remains open. For authenticated institutional submissions validate acting account and affiliation server-side; return ID/time/New only. The existing form DTO does not yet carry an approved organization-context contract |
| `GET /api/v1/inquiry-summary` | Signed-in staff, including Viewer | Returns counts across the full unarchived inbox. `byStatus` includes New, Contacted, In conversation, Partner/Donor and Closed, even when empty. `volunteers` and `giving` are subsets of New. `overdue` can overlap any status and follows the inbox reply deadline. Clients keep links usable if an older instance omits `byStatus`. |
| `GET /api/v1/inquiries`, `GET /api/v1/inquiries/:id` | Staff read, scoped/masked per role | Paginate and filter. Admin and Editor detail can include optional related.total and related.items based only on a persisted submitter. See [repeat inquiries](../handoffs/2026-12-03-inquiry-history-and-export.md). |
| `PATCH /api/v1/inquiries/:id` | Admin or Editor | Send exactly one of `status`, `ownerStaffId` or `staffResponse: true`. Use an active Admin or Editor ID or null for the intake queue. The response flag records a reply already made outside the site and keeps the current status. The original submission stays immutable. Type and spam edits remain proposed. |
| `POST /api/v1/inquiries/:id/notes` | Admin or Editor | Send `text` of 1–1,500 characters. The server records the author and timestamp. Append a new note for corrections. |
| `POST /api/v1/inquiries/:id/contacts` | Admin or Editor | Send a required `name` and optional `email` and `phone`. Create a separate contact linked to this inquiry. |
| `PATCH /api/v1/inquiries/:id/contacts/:contactId` | Admin | Set `archived` to true or false to archive or restore a contact link. The person and the original submission remain intact. |
| `DELETE /api/v1/inquiries/:id` | Admin archive under retention policy | Do not cascade-delete audit/contact history; reviewed hard erasure is a separate operation |
| `/api/v1/contacts`, `/api/v1/organizations` | Staff CRUD according to capability matrix | Stable related IDs, uniqueness and FK checks; no generic “update any table” endpoint |
| `GET/POST /api/v1/pages` | Staff draft list/create | Creation starts unpublished; known templates and schema version only |
| `GET/PUT/DELETE /api/v1/pages/:id` | Staff read/update/trash | Body for create/update: `{document: PageDocument}`; PUT updates draft only; protected original/home policies retained; DELETE moves eligible page to recoverable trash and returns the tombstone ETag in its 204 response for recovery |
| `POST /api/v1/pages/:id/publish` | Editor/Admin publish current saved revision | Recheck slug uniqueness, navigation targets, approved media/consent and latest version atomically |
| `POST /api/v1/pages/:id/restore` | Editor/Admin restore trash to private draft | Require tombstone’s current ETag; address conflicts do not overwrite another page; never silently republish |
| `GET /api/v1/pages/:id/revisions` | Authorized history read | Immutable revisions; restoring a revision creates a new draft/version, not a history rewrite |
| `GET /api/v1/pages?deleted=true` | Authorized trash list (planned extension) | Return tombstones; authorized `GET /pages/:id?includeDeleted=true` supplies a fresh item ETag for restore. Prepared adapter does not yet expose these query options; no normal permanent-delete endpoint yet |
| `GET/PATCH /api/v1/site-settings`, `POST /api/v1/site-settings/publish` | Staff draft/global settings workflow | Versioned save and publish; validate every navigation destination; undo stays local until saved |
| `GET /api/v1/public/pages?slug=...`, `GET /api/v1/public/site-settings` | Anonymous published projections | Return only published document/navigation; no drafts, versions containing private data, staff records or edit history |
| `GET /api/v1/public/field/results?pillar=EDU` | Anonymous released field results | Optional province filter. Education uses `hasServiceObservations` to distinguish missing approved service counts from a recorded zero. `serviceInstances` can count repeat services. Enrollment uses a separate measure. The count and visible released records are read from one PostgreSQL snapshot. |
| `GET /api/v1/public/impact` | Anonymous approved aggregate | Definitions, currency, periods and as-of dates; approved source rows only |
| `/api/v1/projects`, `/api/v1/businesses` | Staff CRUD/archive; public read via projection | Field rows reference valid entity IDs; prevent orphaned references |
| `POST /api/v1/field-entries/sync` | Authorized field capability | Client operation ID, base version and payload; idempotency, ownership and conflict payload preserve both versions |
| `GET /api/v1/field-entries`, `POST /api/v1/field-entries/:id/review` | Staff queue and permitted review | Role ambiguity resolved before access policy; approval+audit atomic; prior approved version stays live until replacement approved |
| `POST /api/v1/media/upload-sessions`, `POST /api/v1/media/:id/complete` | Authorized upload workflow | Validate declared type/size, unique private S3 key, checksum and actual object metadata; completion is not publication |
| `GET /api/v1/consents/photos` | Admin | Read the website permission register including bundled provenance and staff upload confirmations. Practice references appear only in training mode. No image bytes. |
| `POST /api/v1/pages/images` | Editor/Admin | Confirm rights and no identifiable people. Photo uploads may supply a private `permissionRef` of up to 120 characters. It stays out of public metadata. |
| `GET /api/v1/consents` | Admin | Return up to 25 non-field image grants with the subject, consent giver, scope, date, media references and recorded withdrawal. Use the returned `next` value as `before` for older rows. No storage keys or private image URLs. |
| `POST /api/v1/consents/:id/withdraw` | Admin | Require the matching `reference` and `confirmWithdrawal: true`. Permanently withdraw the grant and record the actor in one transaction. Repeats return the existing result. See [scope and cache limits](../handoffs/2026-12-03-media-consent.md). |
| `/api/v1/donation-receipts` | Proposed staff-verified create/read/correction/archive or import | Team-confirmed actual donation scope; unique source reference and currency/amount validation; never count an inquiry or browser return as received money; no direct payment processing |
| `/api/v1/volunteer-work`, `/api/v1/volunteer-work/:id/review` | Proposed capture/read/update/archive and authorized approval | Team-confirmed hours; ownership/project/organization scope; reject duplicate import; granularity awaiting normalization; do not mix with paid hours |
| `GET /api/v1/public/tickers` | Anonymous published aggregates | No filters. Returns verified, explicitly included donation balances by original currency and the latest reviewed monthly inquiry lower bound. Missing values are an empty donation list or a null inquiry range. |
| `POST /api/v1/metrics/tickers/public/donations` | Admin with CSRF | Accepts `giftReference` and `included`. Inclusion requires a verified receipt. Removal prevents its contribution to the next uncached public read. |
| `POST /api/v1/metrics/tickers/public/inquiries` | Admin with CSRF | Accepts `month` and reviewed `inquiryReferences`. The Solomon Islands reporting month must have closed at least seven days earlier. Requires at least 10 distinct, unarchived inquiries from at least 10 different submitters in that month, rounds down to a multiple of five and permits one release per month. |
| `GET /api/v1/metrics/tickers` | Admin-only live preview | One snapshot returns unarchived inquiry count, gross and adjustment-aware verified donation totals by original currency, and the read timestamp. A missing verified ledger returns an empty list. Amounts are exact decimal strings. |
| `GET /api/v1/metrics/funding` | Authorized dashboard read | Separate projected/actual series, currency/date/definition metadata; unavailable is not zero |
| `GET /api/v1/exports/inquiries` | Admin only | Use inbox filters without a cursor. Return an audited operational CSV through 5,000 matches or 413 above that. Keep spreadsheet values literal. See [CSV details](../handoffs/2026-12-03-inquiry-history-and-export.md#admin-csv). |
| `/api/v1/ai/drafts` | Optional staff draft generation | Approved provider, bounded inputs, explicit human send/publish; no unrestricted SQL or client-trusted actor |
| `GET /health/live`, `GET /health/ready` | Minimal operational health | Liveness process-only; readiness has bounded DB/schema check; do not expose credentials or dependency internals |

`ContentRecord` in the prepared adapter contains `id`, `version`, `document` (staff draft), nullable `publishedRevisionId` and nullable `deletedAt`. Its HTTP ETag is returned separately from the data. Page sections continue to use the existing versioned `PageDocument` and registered component system, not executable HTML/JS. The production backend must validate it independently; sharing a TypeScript interface does not validate incoming JSON.

## Frontend integration work remaining

| Existing module | Prepared boundary / future action | Required UX and evidence |
|---|---|---|
| `routes/public/Inquiry.tsx`, `app/App.tsx` | Typed payload now replaces DOM scraping. Select `createInquiryApi` only after server exists; make submit async and retain one operation key | Pending/duplicate-submit lock, abort policy, field errors, retry preserving entries, success only after server acknowledgment |
| `demo/state.ts` | Keep as explicit demo adapter; introduce authenticated server-backed query/mutation state separately | No whole-state upload, no fallback to fixtures after API errors, cache cleared on logout |
| `routes/admin/index.tsx` and future public account routes | Add public account/profile/affiliation screens; replace demo staff selector with a session/capability provider and staff identity boundary | Logged-out/expired/forbidden screens; UI permission hints do not replace API enforcement |
| `editor/actions.ts`, `VisualEditor.tsx` | The hosted page editor uses the staff API and explicit page versions. The standalone demo uses session memory. | Await save, hold current ETag, preserve undo/unsaved draft, present reload/compare conflict; public cache invalidates only after publication |
| `SiteSettingsPanel.tsx`, `BuilderTools.tsx` | The hosted editor uses a private `_website` revision for global settings | Atomic global publish, recoverable archive/trash, unavailable link handling |
| `routes/admin/Inquiries.tsx` | Replace direct `updateDemo` with scoped list/detail/mutation service | Pagination/filter query state, errors, pending controls, versioned changes and append-only notes |
| `routes/admin/FieldReview.tsx` | Server review command rather than editing local array | Review conflicts, latest approved version, declined request recovery |
| `routes/field/*` | Replace timer queue with separately tested durable offline queue and sync API | Device persistence policy, operation IDs, auth expiry, retry/conflict recovery, no “synced” claim before response |
| `routes/admin/Tools.tsx` / media library | Real permissions, consent service and upload completion | Preview/validation/progress/failure; never publicize before review |
| `KpiDashboard.tsx` | Approved-data queries | Loading/unknown/zero/error distinctions; forecast/actual separation; accessible table equivalents |
| `editor/automation/*` and MCP bridge | Keep existing local opt-in pairing; future remote AI must use scoped authenticated API | Draft-only authority, version checks, audit, no direct DB access or permission bypass |

## Future configuration boundary

Browser configuration may contain a public same-origin API path and display environment label. It must not contain DB host/password, AWS access keys, Cognito client secret, signing keys or private bucket credentials. No `VITE_` secret variables should be created.

Server-only configuration names to resolve later: `PORT`, `NODE_ENV`, `APP_ORIGIN`, `AWS_REGION`, `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` (resolved through Secrets Manager), trusted RDS CA configuration, identity issuer/client/callback settings, session-signing secret, media bucket, email sender and logging level. Real values do not belong in this document or Git history.

Local development should proxy `/api` from Vite to the future local API for same-origin cookie behavior, rather than turning off CORS/CSRF. That proxy is not enabled now because there is no server. Plan the release bundle’s root start command/Procfile only after backend runtime selection; do not create an apparently deployable but nonfunctional Beanstalk package.

## Contract completion checklist before switching modes

- Reconcile public identity, overlapping roles, institutional context and many-to-many pillars with Drew’s normalization and open PR #13; include confirmed actual donation receipts and volunteer hours while provider/import and hour granularity are resolved; do not infer staff permissions or received payments from inquiry types.
- Agree response/error schema and DTO field enums with database/backend owner; generate OpenAPI from those approved server schemas. Current Markdown/types are proposals, not a generated server specification.
- Add true server tests: unauthenticated/Viewer writes, object ownership, invalid JSON/unknown fields/SQL injection inputs, stale If-Match, duplicate idempotency key, transaction rollback, referential integrity and archived/withdrawn media.
- Add integration tests with PostgreSQL: refresh/restart durability, multi-client edit conflict, draft privacy, read-after-write and restoration. Browser mock tests cannot satisfy this gate.
- Exercise expired cookies/MFA recovery, CSRF/origin rejection, rate limits, offline recovery, safe field validation feedback and keyboard focus after errors.
- Test deployed custom HTTPS origin, secrets retrieval/rotation, DB TLS and network isolation, budget/health alarms and backup restore.


## Initial field implementation — 2026-12-03T02:22:17Z

Merged through PR #26 at main `73561fb` and code-deployed on December 2, 2026 (America/Denver), the field routes now implement **text-only visits** behind disabled-by-default configuration. Bootstrap returns real target memberships and the explicitly linked recorder; sync accepts a strict visit DTO and returns durable revision/idempotency receipts. Admin queue/review use persisted records and require an independent linked staff actor, CSRF/Origin and expected staff ID. Photos, other observation types, public projections and full server-conflict resolution remain unimplemented. No schema/grant change or production activation is included. [Exact routes, DTO scope, configuration and tests](../handoffs/2026-12-02-drew-field-database-connection.md). This does not supersede or waive the broader proposed API contract.
