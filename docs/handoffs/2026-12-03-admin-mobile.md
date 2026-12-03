# Using the staff workspace on a phone

Daniel asked us to prioritize staff tasks and preserve Ivy’s public design. This change is limited to the admin branch of the layout, staff components, and verification. It changes no public page content, database tables, API contract or account permissions.

## What changed

The connected staff workspace keeps one Settings entry and removes the generic environment notice. Demo warnings still appear in demo mode. The header and dashboard shortcuts have touch targets at least 44 CSS pixels tall. Counts stay beside their refresh action. A staff member can open a filtered queue in one action and a record in two from the overview.

Admin and Editor can identify inquiries by name, type and a short reference. Viewer retains the restricted summary. Narrow tables keep receipt time and owner with their related cells. The detail view keeps the full selectable ID, a Copy ID action and a manual fallback. Long names wrap to two lines and the original submission retains the complete name for permitted roles. Updating status and assigning an owner remain separate writes. An explicit update helps prevent changes while staff browse options.

## Local verification

| Admin overview | Before | After |
| --- | ---: | ---: |
| First queue top at 320 × 700 | 587 px | 407 px |
| Fully visible queues at 320 × 700 | 1 | 4 |
| Fully visible queues at 390 × 844 | 2 | 5 |
| Settings links on overview | 2 | 1 |
| Narrow inbox table in 268 px of space | 878 px | 268 px |

A disposable PostgreSQL database and a hosted-mode HTTPS build supplied synthetic Admin, Editor and Viewer accounts. Chromium checked the overview at 320, 390, 568 landscape, 768, 1024 and 1280 pixels. In 87 route visits at 320, 390 and 1280 pixels, the heading received focus, the next Tab stop was visible and the page fit its viewport. At 568 × 320 a scroll is still required to reach the work queues.

**Extended local checks.** The final hosted-mode build passed all 24 verification suites. The team checked 203 Chromium staff routes at 320, 390, 568 landscape, 768, 1024, 1280 and 1440 CSS pixels. WebKit added 87 at 320, 390 and 1280 using Option+Tab. In all 290 checks, the heading received focus, the next keyboard target was visible and the page fit its viewport. Separate dashboard, editor, inquiry queue and role checks passed with disposable records. These are browser simulations on a computer. Physical-device and screen-reader acceptance remain open.

## Recheck after a change

1. Use a disposable local installation with both hosted API options on. Run the hosted navigation browser check for each role and the inquiry queue, dashboard and hosted editor browser checks in prototype/verification. Do not point fixture setup at shared data.
2. Open the overview at 320 × 700. Check that three or more work queues fit without scrolling, Settings is reachable once, and the menu closes on Escape. Choose a filtered queue, open an inquiry by keyboard and go back. Confirm the filter remains applied.
3. In a synthetic record, change status and owner, reload and check a separate signed-in browser. Archive the record and locate it with Archived selected. Test a long name, an unavailable clipboard, failed reads and retry. Confirm a Viewer sees no submitted name.
4. Verify the hosted ZIP, deployment health, synthetic receipt, and staff readback before reporting a live result. To roll back, redeploy the prior healthy application version. There is no data migration to reverse.

The successful clipboard path used a test double. Actual browser refusal was checked separately. Emulated viewports cannot establish physical phone or screen reader acceptance. See the [earlier workflow report](2026-12-03-workflow-and-speed.md) for the remaining field and reporting limits.

## Hosted verification on 8dff9ea

**Scope.** [PR #53](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/53) changed only staff layout and inquiry components, browser checks and documentation. The only change in the shared layout was in the admin branch. At 320, 390 and 1280 CSS pixels the homepage comparison against #51 found matching section positions and sizes, links, copy and photographs.

**Package.** [Both PR checks](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47068958263) passed. The [production build](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47069512628/job/144125390526) matched the reviewed source tree and all 68 files in the PR ZIP. Only the main HTML document, stylesheet and script changed from #51. All server and field files remained byte-identical. The packaged HTML measured 662,116 bytes with SHA-256 `73d206bb463fad790da4d8d11007165839cd77aba4b9b120ad70e5fc9bfc7ea7`.

**Hosted staff readback.** A fresh response matched the packaged HTML, inline stylesheet, inline script and field JavaScript. The fictional donor receipt saved in [the previous release](2026-12-03-workflow-and-speed.md#hosted-verification-on-7c2d464) persisted as Closed. After staff archived it and reloaded, an active search found zero matches and an archived search found one. The archive retained the status and history. The dashboard Closed count fell from one to zero because it counts unarchived work.

**Phone layout.** In Chrome at 320 CSS pixels, the inquiry table occupied the available 253 pixels after allowing for the scrollbar. There was no horizontal overflow. Both the status and assignment update controls were visible.

**Signed-in Admin timings.** These medians include browser automation and five warm reads of each view on each release. The samples describe the observed sessions. They are too small to establish a speed difference between builds.

| Time until the staff view was ready | #51 | #53 |
| --- | ---: | ---: |
| Inbox with saved row | 173 ms | 165 ms |
| Dashboard counts | 168 ms | 169 ms |
| Filtered Closed queue | 164 ms | 163 ms |
| Record with controls | 165 ms | 169 ms |
| Overview | 269 ms | 264 ms |

**Visitor checks after rotation.** Across 38 clean Chromium route and width observations, the response size of the app shell was consistent. No browser errors or viewport overflow were observed. The largest measured transfer was 630,772 bytes. Median heading time was 526 ms, compared with 652 ms in the baseline and 979 ms in the intermediate #51 sample. Network variability limits comparisons. All 22 prefilled links, 12 WebKit validation flows and the offline retest passed.

**Slow network sample.** On the emulated profile in the [measurement procedure](2026-12-03-workflow-and-speed.md#how-to-repeat-the-checks), the login heading took 4,884 ms. The field heading went from 5,886 to 2,492 ms and its transfer from 279,138 to 112,067 bytes. Work With Us still took 11,560 ms to reach its largest contentful paint. The time to a heading alone cannot establish full-page readability or acceptance of the five-second target.

**Rollout, December 3 UTC.** The two batches finished at 08:50:42 and 08:53:25. Beanstalk reported degraded health on one of three instances from 08:51:40 to 08:52:40 during rotation. AWS reported the excess instance terminated at 08:54:16 and the update complete at 08:54:18. The console observation recorded the old instance gone at 08:56:39 and both remaining instances at Ok. The verifier received six Red readings, seven Yellow and then two consecutive Green results at 08:56:55 and 08:57:07. Database readiness and staff setup passed all 15 checks. GitHub recorded success at 08:57:11.

**External samples.** Between 08:45:27 and 08:57:20 UTC, all 1,071 HTTP requests returned 200. All 115 mobile donor journeys and 63 landscape keyboard checks passed. Across the two monitored releases, 2,157 HTTP requests and 353 browser checks passed. No sampled request failed or returned 502. These counts cover the observed intervals only.

**Recovery.** The `intex-web` version was `gh-8dff9ea8ef7825c46cd2c66ba4552ee2c580e7d5-47069512628-1`. Its previous healthy version was `gh-7c2d464d0392fc5bbf26ae38f25469189946adbf-47067774373-1`. Use the [release runbook](../backend/rolling-releases.md#recover-safely) if rollback is needed. Returning to #51 restores the earlier staff layout. No database migration, account change or infrastructure update needs reversal.
