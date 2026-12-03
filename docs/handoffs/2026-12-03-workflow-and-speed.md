# Workflow and speed review, December 3, 2026

Daniel asked for a review of saved records, actions to finish a task, page responsiveness and unused code. This pass started from the [staff sign-in release](2026-12-03-staff-mfa-release.md). The project [requirements](../prd-readable.md) call for less than 1 MB on first load and readable main content within five seconds on slow 3G.

## What changed

| Workflow | Reproduced problem | New behavior and evidence |
| --- | --- | --- |
| Public submission to staff work | New inquiries outside volunteer and giving queues could go unnoticed. Dashboard charts used sample values. | Home opens all New inquiries in one action. The dashboard opens any of five status queues or overdue work in one action. A second signed-in browser saw the saved Partner/Donor count and the matching row. Funding and impact remain labeled previews. |
| [Inbox and intake](2026-12-03-inquiry-recovery.md) | A failed third page lost 100 loaded results. Reloading a stale inquiry lost unsaved choices. Donors had to select the sole valid preference. | One retry reached 101 unique rows. Pending edits remain available for explicit review. The one approved giving option is visible automatically. Contact consent is still required. Ten warm local opens had a median of 5.5 ms after removing a 200 ms delay, down from 207 ms. Typing still defers search. |
| [Field visits](2026-12-03-field-queue-filter.md) | A queue counted 101 pending visits but could only display 100. Opening it took a second action and two sequential data requests. | One dashboard action loads the first page in one field request. Older visits use a cursor. Offline reload, delivery, 101 unique records, interrupted paging and recovery after a lost review response passed locally. |
| [Website editor](2026-12-03-hosted-page-publishing.md#december-3-editor-follow-up) | A no-op save changed the version, blocking another editor. Public preview replaced the draft. | Unchanged saves retain the revision. Real conflicts still preserve the draft. Preview opens separately. Reloading a saved page needs zero repeat selections. Leave warnings cannot preserve unsaved work after a tab crash, session expiry or every history action. |
| Staff navigation | Unavailable tools led to dead ends. Delayed editor loads lost keyboard focus. Narrow controls clipped device sizes. | The tested Viewer, Editor and Admin menus have 5, 7 and 9 available destinations. The editor exposes its heading after loading. Device dimensions fit at 320 px. Server permissions are unchanged. |
| Visitor pages | A failed page request had no heading or recovery action. The database banner appeared inconsistently. Three default footer links led to the same impact page. | Keyboard retry works in place, including consecutive failures. Published pages and the archive stay distinct. Staff save guidance stays in the workspace. Custom saved menus remain untouched. |

## Review during deployment

A new review screen may reach an older server while Beanstalk replaces instances. A response containing only visits lacks the information needed to display a verified list. The screen withholds those rows and offers **Refresh visits**. A simulated older response followed by a retry passed for both an Editor and an Admin in the assembled HTTPS build.

The [field](https://trello.com/c/2QvOHKvw), [inbox](https://trello.com/c/ZZreFJ2y), [status](https://trello.com/c/coaJRFwD), [draft](https://trello.com/c/Wc1jjmpm) and [performance](https://trello.com/c/7wWd6kNf) cards track these checks.

## Delivery and maintenance

The public query uses one SELECT inside the existing scoped read transaction. It still evaluates publication, archive, media consent and library image eligibility for navigation. Only the requested document and eligible shared settings cross the database connection as full bodies. The consent exercise still has its separate evidence lookup. No response cache delays a withdrawal.

The server compresses hashed field CSS and JavaScript once per process. Only hashed assets get long-lived cache headers. The field worker, entry and API keep their freshness rules. Offscreen photographs wait until they approach the viewport. Keyboard navigation and image descriptions remain available. Removed unreachable public templates in the route switch, unused navigation fallbacks and the duplicate demo headline history. The rendered templates and their real page history remain. The deliberately archived island content remains dormant.

## How to repeat the checks

1. Use the disposable database and restricted runtime role from the project workflow. Run its CRUD, editor, field and response-encoding checks. Use synthetic data only.
2. In the prototype directory run `npm run verify`, then build with both `VITE_WEBSITE_API=true` and `VITE_WORK_WITH_US_API=true`. Assemble the public entry with the Beanstalk packaging step.
3. Use [public recovery](../../prototype/verification/public-recovery-browser.py) with the hosted build. For the [staff dashboard](../../prototype/verification/inquiry-dashboard-browser.py), [navigation](../../prototype/verification/hosted-navigation-browser.py), [inbox](../../prototype/verification/inquiry-queue-browser.py) and [editor](../../prototype/verification/hosted-editor-browser.py) use the disposable loopback fixtures described in each check. Keep the dashboard inbox empty at the start. The queue test has its own seeded data requirement.
4. Run `python3 prototype/verification/visitor-speed-browser.py ORIGIN` and repeat with `--slow`. Use the assembled build or live origin. Bundled Chromium measures fresh contexts with reduced motion. Slow mode uses 400 ms of emulated latency and 400 kbit/s each way. Read heading time, large paint and transferred bytes separately. These are lab samples. They cannot establish physical device performance or human readability.
5. Compare deployment version and artifact, wait for stable environment health, sample the shell, database readiness and published content, and check a synthetic receipt in staff after reload. Never report the merge alone as a deployment.

## Baseline and boundaries

Before this patch the 38 clean browser observations across 19 visitor addresses at 390 and 1280 px had a median heading time of 652 ms. Two addresses were intentionally unavailable. The desktop volunteer page transferred 1,362,412 bytes. On the slow profile the field screen showed its heading at 5,886 ms and transferred 279,138 bytes. In a local trial after compression it transferred 112,050 bytes and reloaded offline. The local volunteer trial transferred about 587 KB. A separate installed Chrome profile made additional requests, so keep those observations separate.

The hosted application still has no automatic email delivery or approved impact and finance aggregation. Device photos, captured consent evidence, stories, headcounts and business metrics do not sync through the text visit flow. The public university board and mentor interest links do not establish an enrollment or adjudication workflow. Do not report them as complete. No schema change, data migration, account reconfiguration or real payment is part of this patch.

For rollback, use the previous healthy Beanstalk version recorded in the sign-in handoff and check readiness, public pages and staff sign-in again. Leave the database and unsent offline drafts intact.
