# Website database checklist baseline

Observed December 3, 2026 on the AWS-hosted site. Requester Seth Sherman, Codex. The final checklist supplied by Seth calls for API-backed PostgreSQL reads and writes, labeled demo records through the same path, empty states for missing approved data, and fresh-browser verification with redacted database evidence.

## Verified results

The hosted readiness endpoint returned `{"status":"ready"}`. A new in-app browser tab was opened for each route. These tabs share the browser profile. The observed app release SHA was not captured. Source references below were checked on GitHub main at `5bcfab12f744`.

All 13 routes advertised by the public page API rendered main content while their individual publication responses returned both `page: null` and `site: null`. This is evidence of the API response and UI behavior. Database rows were not inspected.

| Route | Main heading observed in a new tab |
| --- | --- |
| `/` | Rising Together, Caring Forever |
| `/work-with-us` | Help families in the Solomon Islands. |
| `/volunteer` | Your time. Someone’s next step. |
| `/about` | Uplifting families in the Solomon Islands. |
| `/pillars/education` | Keeping children in school. |
| `/pillars/basic-needs` | Clean water, safe homes and food support. |
| `/pillars/job-creation` | A job first, then a business. |
| `/businesses` | A job first, then a business. |
| `/university-project-board` | Real problems for student teams. |
| `/impact` | Where the money goes. |
| `/mission-video` | Our story, in their words. |
| `/privacy` | Your information deserves care. |
| `/contact` | Get in touch with SR&C. |

- Home and Impact displayed 977, 105 and 110 without a published CMS page in the API response. The public page hook falls back to bundled originals and the backend seeds the navigation destination list from built-ins. The Impact component also embeds the historical figures. These checks did not establish their storage or approval status. [Publication hook](../../prototype/src/editor/hosted.ts) · [Public projection](../../deploy/beanstalk/editor.mjs) · [Historical figures](../../prototype/src/routes/public/Pages.tsx)
- The proposed `/api/v1/public/impact` returned `not_found`. The separate `/api/v1/public/field/results` returned no released observations or monthly rows, and Education showed “No released observations in this view.” The historical figures and field observations have separate definitions. [API contract](../backend/api-contract.md) · [Field result UI](../../prototype/src/field/complete/PublicResults.tsx)
- Mentorship, Inquiry, Inquiry confirmation, Login, Admin entry and Field entry rendered in new tabs. Login and Admin entry led to employee sign-in. This check covered route entry only. No inquiry, CMS edit or field record was submitted.
- The merged server registers the CMS, inquiry, field and staff workflows through the shared database adapter. This review did not exercise authenticated staff reads or writes, demo loading, deployment changes or direct SQL. [App wiring](../../deploy/beanstalk/server.mjs) · [Database integration guide](../backend/aws-intex-db-integration.md)

Antigravity independently reviewed the earlier field release checkout at `ddd9479e2276` with no edits. The same fixture patterns were confirmed in merged source. Education puts fictional projects beside its released field results, University Project Board reads a bundled sample list, and the signed-in field review source includes a simulated queue. The operational review list has no dedicated empty state in source. The signed-in routes still require a hosted test. [Education](../../prototype/src/routes/public/Pages.tsx) · [University board](../../prototype/src/components/UniversityBoard.tsx) · [Review workspace](../../prototype/src/field/complete/ReviewWorkspace.tsx) · [Staff field review](../../prototype/src/routes/admin/FieldReview.tsx)

## Proposed implementation order

1. Inventory approved public page and site-settings material before changing the hosted fallback. Stage eligible content through the existing CMS save and publish API. Preserve approval and media consent checks. A known route with no approved content should show an empty state. Keep missing content, an unknown address and an API outage distinguishable.
2. Use Home and Impact headline figures as the first data slice. Verify provenance, reporting periods and the eligible source records. Add the approved API projection and render an empty state whenever eligible historical figures are absent. Keep historical figures separate from released field observations.
3. Load labeled synthetic records through feature APIs in a connected nonproduction environment. Cover create, reload, update and the relevant archive or withdrawal workflow. Verify that demo content is excluded from public production projections. Check remaining staff and field routes with authorized roles using the same evidence format.
4. For each vertical slice, record the deployed version, route, API response summary and visible result from a clean browser context. Use the approved private read-only `intex_app` path to compare the expected record and state. For CMS use the page key, revision number and publication state from the public-safe projection. For inquiries use an approved synthetic receipt with contact fields and message omitted. For a missing result, record the matching eligible-row count. Capture only the minimum non-sensitive fields and omit the private endpoint, credentials and unpublished details.

## Open acceptance checks

Authenticated workflows, restricted SQL row matching, labeled demo persistence, and fully API-backed hosted public content remain open. The existing Education empty state passes the observed browser check for released field observations. Protected client figures and photo approvals require source evidence before they can be included in a publication change.

## First implementation change on `codex/education-approved-results`

The hosted Education page uses the released field-results API and displays its empty state when no observations are eligible. The labeled, bundled project cards, story and placeholder photographs appear in the standalone prototype. The existing historical figures still need the separate approved-data cutover.

Verified with mocked empty publication and field-results responses in local Chrome at 320, 390 and 1280 px. A focused DOM check exercised both build modes and confirmed that the hosted Education route requests the public page and field-results APIs, while the standalone route still shows labeled sample content. The branch has no schema or runtime configuration changes. Hosted verification follows review and release.

## Education API-to-PostgreSQL acceptance

**Verified result.** Ran the hosted-mode Education build and the repository’s staff, CMS and field routers against a disposable PostgreSQL 18.6 database. Signed in as a synthetic Editor and a separate Admin, then enrolled each through the app’s field MFA API. Only synthetic staff accounts and a project were provisioned as fixture prerequisites. The observation itself was submitted and delivered with the normal field API, approved by the independent Admin, then explicitly released. An idempotent replay returned the same revision. The recorder could not approve their own submission. Approval alone yielded zero public entries.

A read-only `intex_app` query selected the release from `src_course.current_field_releases` and joined the observation revision and review. This is the redacted result. The public JSON matched the released label, summary, pillar, province, date, entry type and count. A fresh 390 px Chrome context displayed the label, summary, date, province and count.

| Field | Verified value |
| --- | --- |
| Public label | DEMO: Education service observation |
| Public summary | Fictional acceptance-test observation. It represents no SR&C services. |
| Pillar and province | EDU · SB-GU (Guadalcanal) |
| Observation date | 2026-12-03 |
| Entry and review | people_served · approved |
| Education service instances | 7 |
| Public rows after API withdrawal | 0 |

An open 1280 px browser context picked up release and withdrawal on the 30-second refresh using Chrome’s test clock. A different province showed the empty state. The Chrome fixture suite also passed at 320, 390 and 1280 px and verified display of a recorded zero. All eight field integration tests passed against PostgreSQL 18.6. The public API reads the approved count and the visible released records from one PostgreSQL snapshot. The former hardcoded Education enrollment figure has been removed. Service instances can include repeat service. Stage and production deployment remain pending.

### Site-wide measurement follow-up

**Teammate direction relayed by Seth.** The website’s operational and impact figures should come through the app API and PostgreSQL, including public donation and inquiry tickers.

- Replace bundled outcome figures on Home, About, Impact, the other pillar pages and the relevant project and business pages with approved sources. Education demonstrates the distinction between missing evidence and an observed zero.
- Build the donation total from verified receipts, with refund, dispute, currency and reporting-period rules. Reconcile the public total to an approved receipt ledger.
- Define which inquiries belong in the public aggregate and exclude spam and synthetic entries. Keep staff queue measurements and submitter details private. Define a release cadence suited to the privacy of small counts.
- Keep the new public aggregates independent of the staff dashboard. Refresh them within a bounded interval and preserve empty and error states. Ticker delivery remains open.

## AWS release and Education browser receipt

PR #75 merged at `32406e99dd9e` and the [Beanstalk workflow](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47205437712) passed on December 3. The `intex-web` environment reported Ready/Green for `gh-32406e99dd9ec18eaf3cfb8f8ddf9ccdea070e01-47205437712-1`. Public database readiness returned `ready` and staff setup returned `ready` with `code: null`. Enhanced health briefly lagged during instance rotation and returned to Green at the configured one-instance capacity. The prior Beanstalk version was `gh-758e53fb9d416700b0d0d36238ff9073cd88a3d7-47202458515-1`.

A fresh visitor tab showed the empty Education results and count messages. The deployed public API at `/api/v1/public/field/results?pillar=EDU` returned the following redacted aggregate.

| Field | Deployed API value |
| --- | --- |
| `asOf` | `null` |
| `hasServiceObservations` | `false` |
| `serviceInstances` | `0` |
| Released Education entries | `0` |

The browser showed the missing-count state. The zero is the API’s empty-set sum. The deployed approval projection returned no individual observation for a row match. Independent SQL remains open: the workstation timed out on the private database socket, and the existing VPC CloudShell could not reach its credential-service and TLS certificate prerequisites. Production data and access settings were untouched. The earlier PostgreSQL 18.6 receipt above covers the populated synthetic case in isolation.

## Home program figures

Home reads one aggregate response from `GET /api/v1/public/field/program-figures` and refreshes every minute while visible. The API uses the existing field release approval rules and reads PostgreSQL as `intex_app`. It returns only the three aggregate values. Missing approved counts return `null` and display an empty state for that figure. A recorded zero displays as zero.

The education and basic-needs figures count service instances, which can include repeat service. The jobs figure sums the latest eligible month-end paid headcount per reporting business. Enrollment, water-station totals and organization-wide employment each need their own approved source. Home uses new editor keys for the overview copy formerly containing static statistics, so legacy saved overrides of those paragraphs do not restore the old figures.

In disposable PostgreSQL 18.6, a recorder submitted labeled fictional observations through the app API and a separate Admin independently approved and released them. Fresh signed-out browser tabs matched the API to an independent read-only SQL read of the redacted release rows.

| Fixture measure | Redacted released rows | Home and public API |
| --- | --- | --- |
| Education service instances | 27 | 27 |
| Basic-needs service instances | 0 | 0 |
| Paid employees | October 2026: 4. November 2026: 8. | 8 |

Before explicit release, and again after withdrawal through the app API, the public API returned three nulls and fresh Home tabs showed all three empty states. The build and browser checks used no production data. AWS deployment and a live browser-to-production match remain pending review.

## Home program figures on AWS

[PR #86](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/86) merged as `1a4bd00`. The initial workflow skipped its older package after main advanced. Beanstalk deployed main revision `0d97ede`, which contains the Home change. The [AWS workflow](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47223320026) rolled out `gh-0d97ede075f1bbc62233517144a28b7cec32c472-47223320026-1`. Beanstalk reported Ready/Green. Application and staff setup readiness both returned `ready`.

Fresh signed-out browser tabs matched the live public API.

| Program figure | Production API | Home |
| --- | --- | --- |
| Education service instances | `educationServices: null` | No released education service counts yet. |
| Basic-needs service instances | `basicNeedsServices: null` | No released basic-needs service counts yet. |
| Paid employees at reporting businesses | `paidEmployees: null` | No released paid employee counts yet. |

Independent PostgreSQL verification remains pending. The previous authenticated SQL session expired. The private shell could not reach the credential service, and the credential-capable shell could not reach the private database. The account holder needs to reconnect PostgreSQL in the existing private environment. No records were seeded or published.
