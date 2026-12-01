# Presentation pass verification

> Historical builder run: slice 1 was later committed locally at `3d683a4`, design at `38954ed`. Claude QA round 1 subsequently ran browser checks and found D1–D10. See [current QA evidence and fix-round results](fix1-results.md); the old not-run rows below describe this earlier builder run only, not current QA coverage. Neither commit is pushed; the current fix patch is uncommitted.

2026-12-01 UTC; OpenAI Codex (CLI), dispatched by Claude orchestrator for Daniel. Branch `daniel/prototype-lofi`, base and unchanged HEAD `3d683a4f01ae711805d0630a0324bba672588663`. Earlier slice-1 log describes its then-uncommitted state; this pass verified that the orchestrator committed slice 1 at this SHA. This pass remains uncommitted/local only. No remote refresh, push, PR or deployment.

## Commands actually run

- `git status --short --branch`: clean at start, correct branch; final diff is this pass only.
- `npm run build --prefix prototype`: PASS, `tsc --noEmit && vite build`, Vite 7.3.8, 42 modules, final bundling 238ms (not page-load time).
- `npm run typecheck --prefix prototype`: PASS.
- `node prototype/verification/dom-checks.mjs`: PASS; [output](design-dom-results.txt). Existing script unchanged, using the existing external jsdom installation. No packages installed.
- `python3 prototype/verification/static-checks.py`: PASS; [output](design-static-results.txt). First run used obsolete slice-1 colors; those were not design evidence. Updated the color section to read actual tokens and recomputed all 24 pairs. Other inventory/network/marker/size checks preserved.
- `rg -o 'https?://[^"<> )]+' prototype/dist/assets/*`: matches only React diagnostic documentation URL strings and W3C namespace URIs. They are not resource requests. Source/build API scan and DOM request traps pass; actual browser network capture not run.
- `npm run preview --prefix prototype -- --host 127.0.0.1`: local preview starts. No external preview published.
- `PWTEST_DAEMON_SESSION_DIR=/private/tmp/srca-playwright-design playwright-cli -s=srca-design open http://127.0.0.1:4173`: launch FAIL, Chrome process exits SIGABRT / TargetClosedError; cleanup reports kill EPERM. Browser checks not run. No installation/update or sandbox workaround attempted.
- `command -v lighthouse`: absent. Lighthouse **not run**, no score.
- `git diff --check`: PASS. `git check-ignore prototype/.build-report-design.md`: PASS. Source comparison: routing, App, Layout, inquiry, fixtures and form helpers unchanged; only page styling hooks/photo caption wrapper added to TSX. PRDs, package manifests/lockfile and TRACEABILITY unchanged.

## Design acceptance criteria

| # | Result | Evidence / limit |
| --- | --- | --- |
| 1 build + typecheck | PASS | Commands above |
| 2 every slice-1 criterion | NOT RUN in full | All executable checks pass; real-browser criteria 7/8 remain not run, details below |
| 3 shared tokens | PASS | One CSS file; all authored palette/spacing/type/radius values centralized; HTML theme-color documented mirror; native controls use platform internals |
| 4 contrast table | PASS for authored palette | 24 computed pairs; text min 4.99:1, UI border min 3.31:1; native checkbox internals and browser rendering not run |
| 5 375px and 1280px screens | NOT RUN | No screenshots or measured overflow evidence; explicit one-column mobile rules are code, not visual proof |
| 6 reduced-motion code | PASS | Only transform transition, 120ms; both no-preference gate and full reduce override; no autoplay or scroll motion |
| 7 Design notes | PASS | README direction, tokens, placeholders, skills and deviations |
| 8 web-design-guidelines audit | PASS (audit completed) | Each finding marked fixed/deferred in design-audit.md; not a clean full browser-conformance claim |

## Slice-1 acceptance re-run

| Original criterion | Result | Evidence / boundary |
| --- | --- | --- |
| 1 install/build/typecheck | PASS for build/typecheck | Existing locked dependencies reused; install not repeated because no dependency changes or installs allowed |
| 2 routes and links | PASS | 19 route states and 20 link destinations in actual built JS DOM simulation |
| 3 path prefills | PASS | Donor/university/business/volunteer, source, editable type/conditional fields |
| 4 validation | PASS | 8 initial linked errors, focused summary, conditional fields, invalid email, consent gate |
| 5 honest confirmation/no requests | PASS in DOM/static | No fetch/XHR observed; NOT sent/saved copy; real browser request recording not run |
| 6 banner/reset | PASS in DOM | All routes show banner; reset clears inputs/errors/prefill/receipt; sticky presentation unmeasured |
| 7 keyboard walkthrough | NOT RUN | Simulated skip/h1/error focus passes, not a real keyboard walkthrough |
| 8 targets/accessibility/reflow | NOT RUN in browser | Source has labels, legends, 24px checkbox/44px controls/48px inputs; no geometry/zoom proof |
| 9 under 1 MB/no external resources | PASS static | Entire raw build 227,801 bytes / gzip 69,908 bytes; runtime transfer/timing not run |
| 10 no credentials/payment/upload/unsupported facts | PASS source + preserved fixtures | No copy/data/field changes; zero new runtime assets |
| 11 all inventory IDs | PASS | 402 unique IDs, original columns, no blank cells; CSV unchanged |
| 12 README coverage | PASS | Every inventory ID and existing complete/not-complete register preserved |

## Assets and contrast

| Asset | Raw bytes | Gzip level 9 bytes |
| --- | ---: | ---: |
| index.html | 726 | 420 |
| assets/index-DtCEZANu.css | 13,262 | 3,200 |
| assets/index-yuUAnCa1.js | 213,813 | 66,288 |
| Total | **227,801** | **69,908** |

Entire build is 22.8% of the 1,000,000-byte budget uncompressed; growth over slice 1 is 9,208 raw bytes. No fonts/photos/video/icon assets; pattern costs CSS bytes only. Python gzip values differ slightly from Vite's defaults. These are artifact sizes, not measured transferred bytes. [Machine-readable sizes](asset-sizes.json), [contrast matrix and native-control caveat](design-contrast.md).

## Remaining QA

Claude QA: capture Home, Work With Us, Volunteer, inquiry error and done at 375px and 1280px; inspect 320px reflow, 200% zoom, long text, native checkbox contrast, header wrapping and sticky notice/focus clearance. Keyboard-only Home → Work With Us → donor inquiry → errors → each error link → sample + explicit consent → done → back → reset, plus skip link. Check reduced-motion and forced-colors rendering, target geometry, actual network requests and real phone behavior. Run mobile Lighthouse on Home/Work With Us/inquiry (required ≥90) and cold-cache slow-3G readable timing (≤5 seconds), with device/throttle settings recorded. No browser/device result or WCAG conformance claimed here.
