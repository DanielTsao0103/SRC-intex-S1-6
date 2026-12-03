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

## Hosted verification on 7c2d464

**Verified result, December 3 UTC.** [PR #51](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/51) passed [both GitHub checks](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47067398730). The [production job](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47067774373/job/144119799095) deployed the reviewed tree. All 68 files in the production ZIP matched the PR ZIP byte for byte. The scripts and styles matched the local hosted build exactly. The remaining platform differences were line endings. The decoded live HTML matched the 655,758-byte packaged document. The live field script matched its packaged file.

**Staff and visitor checks.** After reading the privacy notice, a visitor returned to the same fictional donor inquiry and submitted it. The endpoint returned HTTP 201. This sample took 375 ms to reach confirmation. The receipt survived reload and appeared in the staff New queue. Staff saved Closed, reloaded and saw a Closed count of one. Opening that queue returned the same receipt. The unlinked staff account showed its expected field state. Offline checks passed after the rollout settled. Earlier samples saw both versions during rotation.

**Signed-in timings.** In five warm Admin trials, median times including browser automation were 173 ms to an inbox showing the saved row, 168 ms to dashboard counts, 164 ms to the filtered Closed row, 165 ms to detail controls and 269 ms to the overview. These samples measure one session and do not establish cold-load or device performance. Staff readback also confirmed that both practice accounts remained disabled and the synthetic consent withdrawal recorded at 05:49 UTC persisted.

**Monitoring.** All 1,086 HTTP samples returned 200. All 113 mobile donor journeys and 62 landscape keyboard checks passed. The rolling batches finished at 08:40:06 and 08:42:49. Beanstalk reported completion at 08:43:57. The verifier observed four Red readings, followed by Green at 08:44:51 and 08:45:03. The database and staff readiness checks passed all six rounds.

**Local evidence.** The final code passed all 24 frontend suites and both builds. With the assembled HTTPS build and disposable PostgreSQL, all six inquiry types returned HTTP 201. Six unique receipts survived reload, and the database contained six inquiry rows. The 113–127 ms confirmation times are local measurements. The local browser checks also exercised an earlier visit endpoint response during rotation. The new interface offered Refresh visits until a compatible response arrived.

**Public design.** At 320, 390 and 1280 CSS pixels the comparison with the earlier site retained Ivy’s homepage sections, photos, copy and intended links. The visible public cleanup removed the internal database notice and duplicate default footer links. The [admin follow-up](2026-12-03-admin-mobile.md) covers the mobile workspace separately.

**Recovery.** The application version on `intex-web` was `gh-7c2d464d0392fc5bbf26ae38f25469189946adbf-47067774373-1`. The previous healthy version was `gh-1b43df75b3c240871af22a50474fff483e7dd3a8-47064315476-1`. No production migration or account reconfiguration was part of this release. Follow the [rollback procedure](../backend/rolling-releases.md#recover-safely) and leave saved data in place.
