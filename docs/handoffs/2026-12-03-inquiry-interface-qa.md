# Inquiry form and staff inbox QA

**December 3 UTC.** Dan requested a functional review of the public inquiry form, staff inbox and recent release failures. This record separates GitHub run status, deployment events and browser behavior. The [hosted results](2026-12-03-inquiry-interface-qa.md#hosted-verification-on-ae09467) follow the original review.

[Staff inbox](https://trello.com/c/ZZreFJ2y) · [Employee journeys](https://trello.com/c/IbJnspxb) · [Release card](https://trello.com/c/oM0tFcQr)

## Public form

Leaving the form to read the privacy notice could discard an unfinished inquiry. Both the form and footer privacy links now announce a new tab and leave the original tab open. This does not add draft storage. Refreshing or closing the form can still discard unsent changes.

After the first submission attempt, the error summary and inline messages update as the visitor edits. A corrected field drops out of the count without moving focus. Submitting an invalid form moves focus to the summary, and its links take the visitor to the relevant controls. A submission failure appears beside the submit button.

**Repeat the check.** Enter fictional text, open each privacy link in turn and return to the form. Verify the text is unchanged. Submit the incomplete form, follow an error link with the keyboard, correct the field and confirm focus stays there. Clear the value again and check that the error count increases. [DOM checks](../../prototype/verification/dom-checks.mjs)

## Staff inbox

The donor and funder shortcut set two filters but hid their values inside a collapsed disclosure. Staff could see a zero count above an empty table and no way to clear all criteria at once. The updated inbox opens the active advanced filters and shows their count when collapsed. An empty queue and a filtered search with no matches now have distinct messages. The table only appears when rows exist.

**Repeat the check.** Open **New donor / funder inquiries** from the staff overview. Verify the type and New status, then collapse **More filters** and check for a count of two. Clear filters and reload. Search should regain focus on reset. Select the archive, clear a second search and reload to verify that the archive stays selected. With a matching synthetic inquiry, open its detail and return using both **Back to inquiries** and browser Back. Check that search and status survive both paths. [Local browser test](../../prototype/verification/inquiry-queue-browser.py)

## Verification scope

- **Public form.** The local production-style build passed keyboard, privacy-link, correction and horizontal overflow checks in Chrome at 320, 390 and 1280 CSS pixels. The combined build passed all 24 frontend suites. All eight error summary links focused the correct controls. Their measured contrast rose from 2.42:1 on the existing site to 8.19:1 locally, and their minimum height rose from 34.39 to 44 CSS pixels. A simulated HTTP 503 kept the message visible and left retry enabled.
- **Staff inbox.** A separate local HTTPS fixture used disposable PostgreSQL and two fictional submissions. Chrome verified both detail return paths, keyboard reset, archived queue persistence, distinct empty states and no overflow at 360 CSS pixels. Type checking and 24 frontend suites passed on that branch.
- **Limits.** Browser viewport checks do not establish physical-device, assistive technology, WCAG, Lighthouse or slow-network acceptance. No penetration testing was performed. These functional checks provide no security guarantee. The patch adds no draft storage and leaves the API, schema, hosting and permissions unchanged.

## Deployment history at the start of review

The [Beanstalk workflow](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/workflows/intex-beanstalk.yml) had 48 main-branch run records at the review snapshot on `8daab45`. Of those, 45 reported success, two reported failure and one showed a cancelled second attempt. A workflow result alone does not identify which application was serving.

| Run | Evidence |
| --- | --- |
| [Cancelled rerun](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/46935951265/attempts/2) | [Attempt 1](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/46935951265/attempts/1) succeeded. Attempt 2 stopped while setting up the build, before another application deployment. |
| [December 2 manual run](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/46945088066/job/143691362251) | AWS reported `f228ddd` deployed at 18:55:26. The action failed ten seconds later on a Red health reading. The [next release](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/46946558379) recorded that exact version as its previous version. A [later run of the same commit](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/46949249725) succeeded. |
| [PR #45 deployment](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47052926029/job/144069413846) | AWS reported `5be3090` deployed at 06:54:13. The health wait failed at 06:54:21 on Red. The public HTML matched the reviewed ZIP and the next deployment recorded this version as its predecessor. |
| [PR #46 deployment](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47054470047/job/144074621385) | The verifier observed five Red readings with the database and staff endpoints ready, then two consecutive Green results at 07:09:22 and 07:09:34. This was the latest successful application release at the review snapshot. No run followed it before these UI changes. |

Both historical failures came from the recovery step after AWS reported application delivery. They do not establish continuous availability. For observed browser interruptions, final release checks and rollback labels, see the [rolling release evidence](2026-12-03-rolling-release-qa.md).

## Hosted verification on ae09467

**Verified result, December 3 UTC.** [PR #47](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/47) passed [database and package checks](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47058112294). The [production job](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47058328427/job/144087621307) deployed the reviewed tree to `intex-web`. All 67 production ZIP entries matched the PR build byte for byte. Only the main HTML, script and stylesheet changed from #46. There were no database migrations or infrastructure changes.

| Check | Observed result |
| --- | --- |
| AWS rollout | The two rolling batches completed at 07:34:05 and 07:36:48. AWS removed the extra instance at 07:37:54 and reported the update complete at 07:37:57. Three Red observations preceded Green at 07:38:41 and 07:38:52. The database and staff checks passed in all five rounds. |
| Availability | All 1,188 HTTP samples from 07:26:19 through 07:39:29 passed, with zero sampled 502 responses. All 74 browser rounds that accepted either version and 134 fresh donor-route rounds passed. These counts include completed rounds only. |
| Version transition | A separate check requiring the new behavior still received the old HTML and privacy behavior around 07:37:20 while the old version drained. After deployment, all six response encoding checks matched the 642,760-byte HTML in the ZIP. |
| Public UI | All 40 route and width checks matched expectations, including intentional missing pages. All 22 prefills matched. All six inquiry types passed at 320 and 1280 CSS pixels. Both privacy links kept the original form open at 320, 390 and 1280 pixels. The error summary links measured 8.19:1 contrast and 44 pixels in height. |
| Inquiry and inbox | One fictional donor inquiry returned HTTP 201. Its receipt survived reload and matched the staff record, original message and source. Both return paths preserved search, type and status. Staff archived the inquiry once, verified the change on reload and confirmed the active queue was empty. |

The application label was `gh-ae094670c1eace4a3da7e54ab7a81262c16a5691-47058328427-1`. The previous application was `gh-fa7488fec3c1eb3eb1d6449786c07bf7e1cd806d-47054470047-1`. Use the [release runbook](../backend/rolling-releases.md) if an application rollback is needed. A rollback would restore the previous privacy and filter behavior. It does not reverse saved inquiries.
