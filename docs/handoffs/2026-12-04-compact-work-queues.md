# Compact work queues

Daniel requested a more compact staff overview based on the attached screenshot. All five queues now share a divided desktop strip and compact rows on narrow screens. Visible labels are shorter; accessible link names, filter destinations, role visibility and independent count errors/refresh remain intact. Viewer uses four equal columns.

Branch: `daniel/compact-work-queues`. Daniel explicitly authorized pushing live on December 4. Release is in progress through the existing reviewed-main GitHub Actions workflow; deployment is not yet verified.

## Verification

- `npm run build --prefix prototype`: passed, including TypeScript and public/field builds. Existing large-bundle advisory remains.
- Synthetic API Chromium checks: passed at 1557, 1280, 1024, 768, 390 and 320 pixels, with no page overflow; all five share one row on desktop.
- Preserved URLs, keyboard refresh, failed field count/retry, unlinked field account, failed inquiry counts and Viewer visibility: passed.
- Screenshots and measured geometry: `/Users/danieltsao/Documents/ChatGPT/Intex/output/compact-work-queues/`.
- `npm run verify --prefix prototype`: all 31 existing frontend suites passed; the normal staff-login-enabled public/field builds were restored.
- Queue surface height: 119 CSS pixels at 1557/1280; 353 CSS pixels as aligned rows at 1024/768/390/320.
- `git diff --check` and hidden-marker checks: passed.

These are local layout/workflow checks with synthetic responses; they do not verify production services or physical devices.

## Pending Trello update — unsynced

Board: https://trello.com/b/3bYfxeUZ/group-1-6-intex

Automatic approval review rejected binding the private board tab, saying the source was outside the dashboard redesign authorization. No card was read or changed. Before syncing, verify the matching card is Daniel-owned and preserve its existing details.

Exact update to append:

> Work queue layout improved locally: all five queues now share a compact desktop strip and aligned phone rows. Short labels, queue filters, independent refresh and clear error states are preserved. Production build and responsive checks at six widths passed. Still needed: visual review, source review/release, and live verification. This is not deployed yet.
