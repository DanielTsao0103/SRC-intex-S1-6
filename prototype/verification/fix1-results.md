# Fix round 1 verification — 2026-12-01T02:24:00Z

Owner: Daniel Tsao. AI tool: OpenAI Codex (CLI), dispatched by Claude orchestrator. Source: Claude QA round 1, authorized November 30 Mountain Time. Branch `daniel/prototype-lofi`; fix base and unchanged HEAD `38954ed906ff9387a2d570f653366a63a6ac3b79`. Slice 1 is committed locally at `3d683a4`, design pass at `38954ed`; neither pushed. These fixes and their writeback remain uncommitted for orchestrator review. No PR, merge, deployment, Pages or workflow change.

## Prior Claude QA evidence, before this patch

Verified by Claude QA round 1, headless Chromium, simulated throttling — not a real device and not WCAG conformance. The dispatch reports Playwright + axe at 375/1280 on 20 routes, screenshots, keyboard/reflow checks and 0 external requests. Those checks found D1–D10; running axe is not a claim of zero violations. The builder inspected the supplied scripts and six Lighthouse JSON files, but did not independently repeat those browser runs.

Original evidence directory (outside git): `/private/tmp/claude-501/-Users-danieltsao-Documents-ChatGPT-Intex-srca-intex-f26/b7b50b46-1e7e-49b9-b8ce-e1586883a199/scratchpad/qa-screens/round1/`; scripts in sibling `qa-tools/` (`routes.mjs`, `form.mjs`, `kb.mjs`, `zoom.mjs`, `zoom2.mjs`, `vis.mjs`). Orchestrator retains these files.

| JSON evidence | Route / profile | Accessibility | Performance | FCP / LCP / TTI | Transfer |
| --- | --- | ---: | ---: | --- | ---: |
| `lh-home.json` | `#/`, standard mobile | 100 | 100 | 1.2 / 1.2 / 1.2 s | 71,621 B |
| `lh-work-with-us.json` | `#/work-with-us`, standard mobile | 100 | 100 | 1.2 / 1.2 / 1.2 s | 71,621 B |
| `lh-inquiry_type_donor.json` | `#/inquiry?type=donor`, standard mobile | 100 | 100 | 1.2 / 1.2 / 1.2 s | 71,621 B |
| `lh-about.json` | `#/about`, standard mobile | 100 | 100 | 1.2 / 1.2 / 1.2 s | 71,621 B |
| `lh-inquiry_done.json` | `#/inquiry/done`, standard mobile | 100 | 100 | 1.2 / 1.2 / 1.2 s | 71,621 B |
| `lh-home-slow3g.json` | `#/`, separate simulated slow 3G | Not measured | 82 | 3.6 / 3.6 / 3.6 s | 71,621 B |

The five standard mobile runs have Performance 100. The separate slow-3G report has Performance 82, not 100; it still records the requested 3.6-second timing. This qualification preserves the actual evidence. Prototype scores do not complete production/course obligations, real-device readable-content testing, manual accessibility review or WCAG conformance.

## Current fix checks

- PASS: `npm run build --prefix prototype` and `npm run typecheck --prefix prototype` (42 Vite modules; dependencies reused, unchanged).
- PASS: `node prototype/verification/dom-checks.mjs`; [output](fix1-dom-results.txt). Existing 19-route / 20-destination suite, prefills, conditionals, errors, consent, sample, receipt, back/reset and zero fetch/XHR retained. Added initial-load focus, reset/route focus, reset notice lifetime, individual-toggle focus retention after failure, repeat-submit focus, logo/arrow markup, secondary-button and done CTA hooks.
- PASS: `python3 prototype/verification/static-checks.py`; [output](fix1-static-results.txt). Exact 402 inventory IDs/columns, no blank cells, README coverage, forbidden APIs/hidden markers, 24 palette checks and artifact budget.
- Browser checks **not run** for this patch. The local preview helper started successfully, but Python Playwright Chromium launch failed with `TargetClosedError`, `bootstrap_check_in ... Permission denied (1100)`, SIGTRAP and cleanup `kill EPERM`. No test page opened. [Attempt log](fix1-browser-results.txt); [retest script](fix1-browser-checks.py). No sandbox workaround attempted.
- D2: source inspection verifies measured banner height via ResizeObserver, root padding capped at 25vh, small nonduplicated focus margins and static banner at heights <=400px. D4: only heading focus outline suppressed; interactive `:focus-visible` rings retained. D7: built HTML contains `href="data:,"`. D8: all three named links use the existing >=44px CTA treatment. Browser geometry/request/visual confirmation remains Claude QA's next step.
- PASS: read-only comparison against HEAD confirms exactly the 12 requested trace rows changed with all trace statuses preserved; only README PROC-10/PROC-12/PROTO-01 completion labels changed. Dependency manifests, router, fixtures, form controls, inquiry logic and both PRDs are unchanged. Changed-file local Markdown targets and Unicode marker scan pass. `git -c core.whitespace=cr-at-eol diff --check` passes; plain `git diff --check` flags the CSV's existing CRLF convention on changed rows. No line-ending normalization or repository configuration change.
- No new dependencies, routes, field definitions, validation rules, demo copy or production functionality. The visual palette and direction remain as approved for prototype review.

## Current artifact sizes

[Machine-readable sizes](asset-sizes.json): **228,837 raw bytes / 70,203 gzip bytes** (Python gzip level 9), 22.9% of the 1,000,000-byte budget. Growth from design HEAD: 1,036 raw bytes / 295 gzip bytes. No fonts, image assets, video or remote-resource additions. Current browser transfer/timing is unmeasured; 71,621-byte transfer belongs to the prior Claude QA build.

## Retest handoff

From the repository root, using the existing external Python Playwright installation and webapp-testing helper:

```sh
python3 /Users/danieltsao/.agents/skills/skills-main/skills/webapp-testing/scripts/with_server.py --server 'npm run preview --prefix prototype -- --host 127.0.0.1' --port 4173 -- python3 prototype/verification/fix1-browser-checks.py
```

Claude QA should run this script and its original route/axe/form checks against a fresh build, including first Tab to skip link, interactive focus rings, failed-submit individual toggle, navigation/reset heading focus, short viewport Phone-to-country tab sequence (320x256), three CTA heights, logo name, hidden arrows, cleared reset notice, quiet sample action and no favicon request. Capture updated screenshots and repeat Lighthouse/transfer as needed. Orchestrator reviews and commits only after QA; no push/PR/deployment authorized here.
