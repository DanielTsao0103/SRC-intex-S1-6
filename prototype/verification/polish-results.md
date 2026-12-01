# Prototype polish verification — 2026-12-01T04:17:39Z

Base/unchanged HEAD: `feefb9bb092d5ffe96b9f6b027087f083a532c54`, branch `daniel/prototype-lofi`. Daniel authorized P1–P5 on November 30 Mountain Time through Claude orchestrator. Current patch is local, uncommitted and unsynced; the builder performs no git metadata or remote mutations.

## Fixes and evidence

| Issue | Change | Verification actually performed |
| --- | --- | --- |
| P1 | Shared admin focus helper aligns the workspace, including simulation notice and back link, below measured sticky-banner clearance when the heading is outside the viewport. | Production bundle in jsdom with synthetic bounds: below-screen and banner-obscured headings; workspace offset and current scroll position; menu collapse precedes focus/scroll. Actual rendered back-link geometry not run. |
| P2 | Visible headings cause no scrolling, including same-destination navigation; instant movement respects reduced motion when scrolling is needed. | Synthetic cases at viewport widths 320/375/767/1280 assert zero scroll for visible h1, scroll for off-screen h1, same-route behavior, static-banner fallback. Initial focus remains untouched. Native geometry/motion preference browser checks not run. |
| P3 | `freshFieldEntries()` uses existing `localFieldDate()`; approved/conflict copies share that date. | Fix-3 suite freezes time at UTC/local-day boundaries in America/Denver and Pacific/Guadalcanal; all seeded field records and new-entry default match the local day. |
| P4 | Staff chips use Review: Pending/Approved/Rejected and Review: Pending revision, retaining existing state symbols/styles. | Polish suite checks all four labels; field suite exercises Pending → Approved/Rejected. |
| P5 | Compact network line remains visible markup without live semantics; persistent field-notice is the sole polite live region. | Polish suite toggles Offline and Online, asserts compact text, one field live region and one updated notice each time. Spoken screen-reader output not run. |

## Commands and results

Run from repository root unless stated otherwise.

- `npm --prefix prototype run build`: PASS (TypeScript + Vite, 55 modules).
- `npm --prefix prototype run typecheck`: PASS.
- `node prototype/verification/dom-checks.mjs`: PASS, original public flows and 31 internal destinations.
- `node prototype/verification/admin-checks.mjs`: PASS, staff/review/conflict/role/content/reset flows.
- `node prototype/verification/fix2-checks.mjs`: PASS.
- `node prototype/verification/field-checks.mjs`: PASS after updating three obsolete lowercase chip expectations to the required Review: labels; every workflow assertion retained.
- `node prototype/verification/fix3-checks.mjs`: PASS in both timezone/UUID cases. Replaced the obsolete unconditional h1-scroll expectation with synthetic off-screen workspace alignment and removed the obsolete compact-line live-region selector; added seeded-date assertions.
- `node prototype/verification/polish-checks.mjs`: PASS (all four synthetic viewport widths, labels, single live region).
- `python3 prototype/verification/static-checks.py`: PASS (402 IDs, columns/order/README, no network/storage APIs or hidden Unicode, 24 palette and seven badge contrast checks, asset budget). Its generated size output was copied to `polish-asset-sizes.json`; the previous size and contrast evidence files were preserved byte-for-byte.
- `python3 prototype/verification/fix3-browser-checks.py`: attempted; NOT RUN, Chromium failed before any page with `bootstrap_check_in ... Permission denied (1100)`, `TargetClosedError` / SIGTRAP. Existing remaining Python and sibling r4 browser suites share this unavailable browser and are NOT RUN; no claim that they passed this patch.
- `git diff --check`: PASS. Append-only history, unchanged PRD/dependencies and trace metadata/status preservation checked separately.

| Asset | Raw bytes | gzip bytes (Python level 9) |
| --- | ---: | ---: |
| HTML | 764 | 434 |
| CSS | 20,846 | 4,345 |
| JS | 273,018 | 83,018 |
| Total | 294,628 | 87,797 |

All built assets combined remain well below 1 MB; this is artifact size, not a newly measured first-load transfer. Prior Claude QA round 4 measured 89,355-byte first-load transfer on the pre-polish build. Browser evidence remains Claude QA (headless Chromium + axe + Lighthouse simulated), never WCAG conformance or production evidence. No new Lighthouse/axe/timing result is claimed.

## Browser handoff

Use the existing server helper (see webapp-testing skill) to serve `npm --prefix prototype run preview -- --host 127.0.0.1` on port 4173, then run `python3 prototype/verification/polish-browser-checks.py`. It covers P1/P2 at 320/375/767/1280 with both motion preferences, mobile keyboard menu/same-route navigation, desktop scroll preservation and INQ-B back-link clearance. Also rerun the existing Python and sibling `qa-tools/r4-*.mjs` checks, axe and Lighthouse; keep new screenshots separate from round 4. Verify P3 at local midnight boundaries, all P4 review states and P5 with a screen reader. No browser check is implied by preparing the script.

The actual five fixes are implemented; rendered geometry, fresh transfer/timing and screen-reader acceptance remain for Claude QA. No new dependency, product requirement, production capability or deployment is introduced.
