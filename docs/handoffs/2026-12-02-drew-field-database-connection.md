# Initial field-to-database connection — December 2, 2026 (America/Denver)

**Current publication:** merged in [PR #26](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/26) and deployed; see the publication verification below. The initial local-only statements are historical.

Requester/owner: Drew. Tool: Codex. Branch: `codex/field-db-connection`, based on fetched main `32f0a4b`. Implementation and this handoff are local; no push, merge, deployment, live database access or migration was performed. The original dirty checkout was preserved. The separate managed worktree carries the existing local offline capture shell as a prerequisite; it does not carry the unrelated AI work or synthetic photo-delivery lab.

## Authorized work and implemented boundary

Drew asked to set up the field connection rather than wait for production launch, and confirmed no known teammate is implementing the field submission/photo API. This is the first integration slice, not completion of the seven-category field acceptance checklist. Text-only queued **visits** with GPS can be sent through the existing staff session/router and restricted PostgreSQL pool. A different linked staff member can approve/reject the saved visit. No photo, story, people-count or business-metric submission is enabled by this slice. No approval creates a public release or changes public totals.

The browser never receives database credentials. No migration bytes, database privileges, staff credentials or dependency versions changed. The field worker remains a static-shell-only cache: private API responses, sessions and submissions are not precached.

## API and persistence

- `GET /api/v1/field/bootstrap`: authenticated Admin/Editor, explicit domain-account binding and matching domain role; returns actual active project/business/pillar memberships, recorder ID and supported types. Up to 1,000 membership choices; no reference-data offline cache yet.
- `POST /api/v1/field-entries/sync`: currently the strict text-visit DTO only. Client UUID, operation UUID, base revision, explicit real target and pillar, observation date, actual device capture timestamp, GPS, optional whole visit minutes (0–1440), and note. Extra fields, client actor/status/media and unsupported metrics are rejected. First capture timestamp is stored on the entry; GPS accuracy and later per-revision acquisition timestamps are still only local and need schema-owner agreement before full acceptance.
- `GET /api/v1/field-entries`: linked Admin/Editor staff read latest revisions of the connection's `field-web:` visits, newest 100. Does not imply a complete historical review interface or public projection.
- `POST /api/v1/field-entries/:id/review`: linked Admin/Editor with matching CSRF, Origin and expected staff ID; nonblank reason, exact latest revision, independent reviewer and no unsupported attachments. Review and audit commit together. Repeated identical decisions replay safely; changed/stale decisions conflict.

Writes use the shared transaction helper with transaction-local `src_course,pg_catalog` search path, bound values and unchanged runtime grants. Per-client advisory locks, immutable revision rows and `request_receipt` persist idempotent results. Duplicate/lost-response retries return the original receipt. Stale revisions return a conflict while the phone retains its work. Corrections append revisions and retain earlier approvals/rejections. Current conflict behavior blocks submission; it does not implement full dual-server-version comparison/resolution.

The client commits a separate IndexedDB delivery snapshot before sending (`src-field-connection/jobs`). This contains no password, cookie or CSRF token. A lost response retains the same operation ID; a pending old snapshot is retried before a newer edit is submitted. Acknowledged edits use a new operation and exact base revision. Local records/photos are never deleted after delivery. Account switches are checked both against the retained job and by expected staff ID at the server. This sender binding does not provide complete account-isolated offline storage: practice drafts remain readable to anyone using the browser, so synthetic information is still required.

## Enablement and owner handoff

The feature is **disabled by default**. Existing deployed behavior remains unchanged until a reviewed build is deployed and the authorized owner enables it.

1. Reconcile the natural-person identity and permitted role in `staff_auth.staff_account` against `src_course.account` / `account_access_role`. These tables use unrelated IDs. Never assume equal numeric IDs, match by display name, silently create a second identity, or rewrite immutable `auth_subject` values.
2. Supply operator-reviewed `FIELD_STAFF_ACCOUNT_MAP` as JSON from staff IDs to existing domain-account IDs, with string IDs and one-to-one values. For illustration only, `{"12":"57","13":"58"}`. Both accounts must be active; the domain account must not be field-only and must carry the corresponding lowercase admin/editor role. Invalid/missing mapping fails closed. The mapping is server configuration, never a browser form field.
3. Set `FIELD_CONNECTION_ENABLED=true` only in the intended test environment. No owner configuration or AWS settings were changed here. This module initially supports linked staff, not field-only enrollment/pairing/MFA completion.
4. Deploy through the existing reviewed release workflow. The ZIP allowlist includes `field.mjs`, and the build produces the isolated `/field/` entry. Feature tests are added to the disposable PostgreSQL CI job, sequentially with the existing CRUD suite. Do not merge merely to publish context: main pushes can auto-deploy.
5. On the same HTTPS origin, sign in through the main website; open `/field/`, create/save/queue a synthetic text-only visit; choose Review & send → Check database connection → explicitly choose its real database target/pillar → Send test visit. An original practice label is never automatically mapped to a real project.
6. A different linked staff member opens admin Field review, waits for [the saved visits to load](2026-12-03-field-queue-filter.md) and records a reason plus approval/rejection. Real database review is separate from the collapsed demo. The demo verification build (`VITE_REQUIRE_STAFF_LOGIN=false`) omits real admin controls; deployment must use the normal build.

The current first connection does not remap a previously bound target or resolve server conflicts. Preserve the record and coordinate correction with staff rather than editing database history. Do not infer current review status from the immutable delivery receipt; reload staff review.

## Local verification and limits

Verified against disposable PostgreSQL 18 in a localhost-only Docker container with the complete 35-migration schema and unchanged restricted `intex_app` grants. Backend requests exercised session authentication, CSRF/Origin rejection, Viewer denial, explicit identity mapping/unlinked denial, domain-role revocation, disabled configuration, expected-account mismatch, real references, duplicate/concurrent requests, changed payload/key rejection, cross-user ownership, independent review, stale revision/decision rejection, correction history, private approval, persisted audit and receipt replay through a fresh server/router.

Client transport/IndexedDB doubles exercised failed-storage-before-send, lost acknowledgment, durable retry identity, pending old snapshot vs new edit, new base revision, duplicate prevention, account switch, unsupported photos and static-host recovery. Existing capture/storage/validation/worker checks are retained. These client doubles do not prove native browser storage, camera/GPS hardware, actual airplane mode or target Android behavior. Production and demo frontend builds/typechecking and demo admin/field regression results are recorded in the work log.

No live AWS/DB request, real record, live staff sign-in, deployed feature check, photo transfer, background upload, public-result projection, manual Android/browser UI acceptance, WCAG review or slow-3G measurement was performed. No complete acceptance category is closed. Continue with consent/media policy and DTO agreement, actual photo upload/resume, remaining observation types and review/public projections, account-isolated drafts/MFA, Android and complete acceptance evidence.

## Reproduce checks

`npm ci --prefix prototype` and `npm ci --prefix deploy/beanstalk` install only the pinned packages. `npm run build --prefix prototype` performs strict checking and builds both entries. Run the six `prototype/verification/field-{shell,storage,validation,capture,capture-ui,connection}-checks.mjs` scripts with Node after building. The existing demo admin/field suites require a separate build with `VITE_REQUIRE_STAFF_LOGIN=false`; rebuild normally afterward.

For PostgreSQL integration, create a disposable PostgreSQL 18 database named `intex`, a NOINHERIT test login `intex_app` with the CI-only fixture password, and install the files in the same order as `.github/workflows/intex-beanstalk.yml`. With its localhost port in `INTEX_TEST_PGPORT`, run `node --test --test-concurrency=1 deploy/beanstalk/crud.integration.test.mjs deploy/beanstalk/field.integration.test.mjs` on a fresh fixture. Never point the test suite at RDS or a database with real records.

Final verification: all 24 frontend verification suites passed via the corrected dual-build wrapper; normal staff-login-required public/admin and field builds were restored. The PostgreSQL feature suite and existing restricted-CRUD suite also passed; schema installer regeneration check and whitespace checks passed. Final blocked-IDB cleanup was checked by the focused connection suite. No deployed/Android/slow-3G claim.

## Publication verified — 2026-12-03T02:49:34Z

Drew explicitly authorized publication to main, superseding the earlier local-only pause for this task. [PR #26](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/26) passed both PostgreSQL/restricted-CRUD and Beanstalk-package checks and was squash-merged at `73561fb743ac4da991ad81262e6f3fa5b6199cf6`. Latest main `754c1dc` website changes and both shared-brain histories were preserved. The combined local 24 frontend suites passed in aggregate; the loopback editor test was rerun with socket permission after sandbox EPERM and the six field suites passed against the normal restored build.

[Automatic main deployment](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47022415357) completed successfully. Its AWS verification observed environment `intex-web`, release `gh-73561fb743ac4da991ad81262e6f3fa5b6199cf6-47022415357-1`, database readiness and staff setup ready. Independent read-only HTTP checks found all **eight** deployed `/field/` files byte-for-byte identical to the release ZIP. The ZIP's `field.mjs` matches task source after line-ending normalization. ZIP SHA-256: `43788d3dfa808e7b960a68f0c825304c1be9b78e08cacb0392774b686e577bd2`. Public `/health/ready` returned 200 with `ready`; `/api/v1/setup-status` returned 200 with `ready` and null code.

Source is pushed and merged, and this code release is deployed. **Field acceptance remains incomplete:** configuration is default-off and no staff/account mapping or feature enablement was changed. No authenticated live field submission, review, production write, phone installation, real photo upload or Android/slow-3G test was performed. HTTPS acceptance remains a separately recorded infrastructure task; HTTP asset delivery is not installable-PWA acceptance.

Rollback reference observed in the deployment log: `gh-754c1dc0d113623165d1d4e0b0d0a8719e982714-47021018665-1`. The authorized AWS operator can redeploy that prior version if needed; no rollback was executed. No schema migration or data rollback accompanies this release. Preserve existing device records and consent/audit history. These source/deployment facts supersede the initial local-only status below, while retaining its dated implementation evidence.

## Staff shortcut follow-up

A staff member can open the offline field app from the workspace header or follow the link on an older practice bookmark. The field app stores a practice draft on the device. Its Review & send screen checks whether this server accepts text visits from the signed-in employee. A Chromium check followed the staff link and reopened the field shell offline under both the root and repository-prefixed paths. Live delivery still requires operator setup and an independent staff review.

### Consecutive drafts

The deployed capture form retained the previous record ID after a successful save. Choosing + New could then overwrite the last saved visit. The review branch ends the edit after the local write succeeds and resets the capture fields, location, photos and consent. Choosing Edit saved record still updates the selected row, and unsaved work reopens through Resume unsaved entry. The regression test saves a photo-bearing result and a second visit through + New, opens the record list again, and verifies both distinct rows and the original photo.

An independent Chromium run against the hosted recorder bundle kept only the last story after four offline saves. The same sequence against the patched build kept all four records after offline reload, including visit, headcount, business metrics and story with a compressed test photo. Until release, use Start another record if + New brings back the previously saved draft.
