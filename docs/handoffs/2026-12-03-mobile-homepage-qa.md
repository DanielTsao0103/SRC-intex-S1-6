# Mobile homepage and navigation QA

## Release authorized after QA

Daniel explicitly authorized Trello, merge and deployment in the follow-up request. This supersedes the pending-review/release hold below. Daniel-owned [QA card #76](https://trello.com/c/7wWd6kNf) was updated and Trello confirmed the save. PR #122 is ready for review; the branch includes current main `43964ed`. Deployment remains pending the PR gates and serialized release workflow.

Daniel requested mobile QA and fixes on December 3 Mountain time, then corrected the request to exclude deployment. Owner: Daniel; tool: Codex; branch: `daniel/mobile-homepage-qa`; base: `afc4b9d`.

## Verified defect and fix

The public homepage's animated logo is portaled to the body at layer 40, above the sticky navigation at layer 20. At 390 × 844 it visibly painted over the open menu's lower links. The browser regression also failed on the unchanged AWS site at 320 × 568: Accountability was covered.

The open navigation now raises its header above the animated logo and cookie notice. Closing it restores the original animation layering. Menu items retain their full height and scroll within the available viewport instead of shrinking on short screens. The existing measured menu-height variable is now used by the current site bar.

Changed application file: `prototype/src/styles/cirro.css`. Added behavioral regression: `prototype/verification/mobile-navigation.py`. No database, API, saved design, photograph or donation changes.

## Verification

| Check | Result |
| --- | --- |
| TypeScript and production website/Field build | Passed |
| Existing frontend verification | All 29 suites passed |
| Chromium and WebKit browser matrix | All 16 browser/viewport combinations passed |
| Matrix sizes | 320 × 568, 360 × 640, 375 × 667, 390 × 844, 430 × 932, 768 × 1024, 844 × 390, 1280 × 800 |
| Scroll positions | 0, 80, 200 and 800 CSS pixels in each combination |
| Navigation | Visible menu items have at least 44 px height; hit tests at three points per item; header actions remain reachable; Escape closes and restores focus; Our work dialog opens/closes; About navigation closes the menu |
| Public page sweep | All 40 combinations passed: 10 routes at 320/390 px in both engines, checking horizontal overflow and menu hit targets |
| Public routes | Home, About, Universities, Startups, Volunteer, Accountability, Work With Us, and the three pillar pages |
| Errors | No page JavaScript errors in the passing runs |
| Regression sensitivity | Same check fails against the unchanged live website on a covered Accountability item |

The browser tests used local application code with GET-only visitor requests routed to cached public AWS responses. They did not sign in, submit forms or change production content. Chromium and WebKit are browser-engine emulations, not physical iPhone/Android tests. Screen-reader, complete WCAG, Lighthouse and slow-3G certification were outside this focused pass. The build retains the existing large-chunk warning.

Local screenshots, logs and JSON results are under Daniel's workspace `output/mobile-homepage-qa-2026-12-03/`. Initial harness failures were a request-cleanup race, missing WebKit installation, and clicking before React completed hash-navigation effects; those were corrected before the passing runs. The original live defect remains until an approved release.

To repeat with a local Vite server started with `VITE_WEBSITE_API=true VITE_WORK_WITH_US_API=true`:

```sh
QA_ORIGIN=http://127.0.0.1:5186 \
QA_PUBLIC_ORIGIN=https://solomonriseandcare.1-06.is404.net \
QA_OUTPUT=/tmp/src-mobile-navigation \
python3 prototype/verification/mobile-navigation.py
```

## Pending review and Trello writeback

Keep the implementation on its review branch. Do not merge: an application merge to main triggers AWS deployment, which Daniel excluded from this task. Team review and a separately authorized release remain pending.

Trello is **unsynced**. Automatic approval review rejected binding the private board, describing its content as unrelated to mobile QA. No board changes were made, and ownership could not be checked. Once access is approved, locate Daniel's matching public-site/mobile QA card and append:

> Fixed the animated Home logo covering the phone menu in a review branch. The menu stays above the logo, keeps full-size links and scrolls on short screens. Chromium and WebKit passed eight screen sizes and four scroll positions; ten public pages also passed at 320 and 390 px. All 29 frontend suites passed. Not deployed. Remaining: teammate review, approved release and physical-phone check. Evidence: docs/handoffs/2026-12-03-mobile-homepage-qa.md on daniel/mobile-homepage-qa.

Preserve its existing owner and acceptance status; do not mark it Done or accepted before its remaining checks are met.
