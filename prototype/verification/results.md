# Slice 1 verification — 2026-12-01 UTC

> Historical builder run: slice 1 was later committed locally at `3d683a4`, design at `38954ed`. Claude QA round 1 subsequently ran browser checks and found D1–D10. See [current QA evidence and fix-round results](fix1-results.md); the old not-run rows below describe this earlier builder run only, not current QA coverage. Neither commit is pushed; the current fix patch is uncommitted.

Owner Daniel Tsao; builder OpenAI Codex (CLI), dispatched by Claude orchestrator. Base and current HEAD `7b929e41f81ff5eb4bf592a7f8cce1edae113e3f`; branch `daniel/prototype-lofi`. **The implementation is local and uncommitted**: `.git/index.lock` creation is denied by this environment. No push, PR, merge or deployment. Results apply to the working files in this handoff, not to the unchanged base commit.

## Environment and commands

- macOS 27.2.1 (26B131), Node v24.22.0, npm 11.19.1.
- `npm install --prefix prototype --ignore-scripts`: failed because default `~/.npm` cache was not writable. Repeated with `--cache /private/tmp/srca-npm-cache`: passed.
- Initial Vite 7.2.2 install audit reported a high-severity Vite advisory. Updated within Vite 7 to exact 7.3.8; final install audit reports **0 vulnerabilities**. No extra app dependencies.
- Final `npm ci --prefix prototype --cache /private/tmp/srca-npm-cache`: passed, 69 packages, 0 vulnerabilities. npm noted unapproved esbuild/fsevents install scripts; no policy change was made, and build passed with installed platform packages.
- Final `npm run build --prefix prototype`: passed; `tsc --noEmit && vite build`, Vite 7.3.8, 42 modules, 258ms bundling on this run. This is build duration, not page load timing.
- Final `npm run typecheck --prefix prototype`: passed (`tsc --noEmit`).
- `node prototype/verification/dom-checks.mjs`: passed; full output [dom-results.txt](dom-results.txt). jsdom installed outside app dependencies. It evaluates the built JS and exercises actual React handlers in a DOM simulation.
- `python3 prototype/verification/static-checks.py`: passed; [static-results.txt](static-results.txt). Exact inventory IDs, columns, nonblank cells, README IDs, forbidden runtime APIs, hidden Unicode, color contrast, byte budget.
- `rg -n 'fetch|XMLHttpRequest|localStorage|sessionStorage|indexedDB|<form[^>]*action' prototype/src prototype/index.html`: no matches (exit 1 = expected no matches).
- Built JS scan for fetch calls, XHR and storage APIs: no matches. Vite module-preload polyfill explicitly disabled because no split chunks require it.
- `npm run preview --prefix prototype -- --host 127.0.0.1`: started; `curl` returned HTTP 200 and 583 HTML bytes. No cloud server or external preview.
- Local Markdown link targets: passed; authoritative and readable PRD diff: unchanged.
- The initial ad-hoc inventory verifier used an overly broad multiline regex and failed; corrected line-bounded matching passes in the committed-intent static-checks.py. No inventory rows were missing.
- `git diff --check`: passed for tracked changes; static checks cover authored new files too.
- `git ls-remote origin refs/heads/main`: main remains `7b929e41f81ff5eb4bf592a7f8cce1edae113e3f`. Read-only check; no fetch/reset/rebase/push.
- `git add … && git commit …`: failed at staging: `Unable to create .../.git/index.lock: Operation not permitted`. No index or commit was created. Intended commit footer: `Co-Authored-By: OpenAI Codex <noreply@openai.com>`.

## Acceptance criteria

| # | Result | Evidence / boundary |
| --- | --- | --- |
| 1 | pass | Clean locked install, build and strict typecheck pass |
| 2 | pass | DOM: 19 route states and all 20 rendered internal link destinations, shell, 404, h1/title; real-browser rendering still pending |
| 3 | pass | DOM: donor/university/business/volunteer links, correct source, editable type and conditional fields |
| 4 | pass | DOM: empty form has focused summary with 8 initial linked inline errors; organization/range/university errors; consent blocks; newsletter optional |
| 5 | pass | DOM: valid inquiry reaches done; zero fetch/XHR calls; explicit NOT sent/saved. Real browser request trace pending |
| 6 | pass | All DOM routes show banner; reset clears prefill/values/errors/receipt and returns inquiry to pristine |
| 7 | not run | Real keyboard walkthrough cannot run; h1/error/skip focus passed in DOM only |
| 8 | not run | Labels/fieldset/legend/required text and CSS minimum targets checked; rendered size, keyboard touch behavior and visual distinction require browser review |
| 9 | pass | Entire raw build 218,593 bytes; gzip 68,194 bytes. No external resource refs or runtime network APIs. Actual browser cold-load transfer/timing not run |
| 10 | pass | No credential/payment/upload controls, real sample data, unsupported figures or amounts in runtime; giving-range numbers are placeholder labels only |
| 11 | pass | 402 exact inventory IDs, exact template columns, no blank status/cells |
| 12 | pass | README has prototype behavioral checklist and Complete/Not complete entry for every inventory ID; represented real features remain Not complete |

“Pass” for DOM behavior means the stated simulation check passed. It does not imply a browser screenshot, human usability check, production integration or course Definition of Done. The slice is **not fully accepted** until the blocked browser checks and QA review finish.

## Asset sizes

Raw file bytes and gzip level 9 bytes from Python; Vite's printed estimate uses a different compression setting. These are generated assets, not a captured browser network waterfall. Preview may serve uncompressed bytes; even that total is below 1 MB.

| Asset | Raw bytes | Gzip bytes |
| --- | ---: | ---: |
| `index.html` | 583 | 356 |
| `assets/index-gkqAqPzb.css` | 4,329 | 1,609 |
| `assets/index-CJfOJRUB.js` | 213,681 | 66,229 |
| Total | **218,593** | **68,194** |

[Machine-readable sizes](asset-sizes.json). No photos, sketches, fonts, video, maps, icons or third-party CDN assets are bundled. Static text color ratios range from 7.67:1 to 14.74:1 for tested combinations; white button text is 8.84:1. Contrast does not establish all WCAG criteria.

## Browser attempts and limitations

1. `playwright-cli -s=srca open http://127.0.0.1:4173` failed because the default daemon cache was unwritable.
2. Repeated with the CLI-supported `PWTEST_DAEMON_SESSION_DIR=/private/tmp/srca-playwright`; daemon launched Chrome, but Chrome exited with SIGABRT/TargetClosedError. Cleanup also reported `kill EPERM`. Root cause beyond the execution restrictions was not established; no browser test ran.
3. Computer Use browser fallback returned “The browser access host is unavailable.” No tab was obtained.

Therefore:

- Manual keyboard walkthrough: **not run**. No actual browser/device/throttle settings were applied. DOM event checks are separately documented.
- 375px/1280px Home, Work With Us, Volunteer, inquiry error, done screenshots: **not run / no screenshots produced**. Reserved ignored location `prototype/verification/screenshots/`; do not mistake the path for evidence.
- 320/360/375px horizontal overflow, 1280px layout, 200% zoom, long strings, reduced motion in-browser: **not run**. Responsive CSS is implementation, not measurement.
- Mobile Lighthouse Accessibility on `#/`, `#/work-with-us`, `#/inquiry?type=donor`: **not run**. Lighthouse CLI not installed; browser unavailable. No scores.
- Slow-3G “readable within 5s”: **not run**. DevTools unavailable; no throughput/latency/CPU/device claims.
- No real SR&C staff or human proxy usability session. WCAG 2.2 AA still requires manual review; even a future Lighthouse ≥90 is not conformance.

Next owner: Claude QA runs the README browser checklist with a permitted browser, records actual settings/results, and fixes any failures before recommending the orchestrator's PR. Production data/auth/email/sync/AWS tests remain deferred, not simulated successes.
