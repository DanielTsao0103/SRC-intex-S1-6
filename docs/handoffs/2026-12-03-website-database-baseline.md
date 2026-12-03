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
