# Fix round 2 and slice 3 evidence

Committed locally on daniel/prototype-lofi by the Claude orchestrator after each build round (see git log); not pushed, no PR, not deployed.

## Prior independent QA

Claude QA round 2 verified D1–D10; axe reported 0 violations on 31 routes at 375/1280; 12 mobile Lighthouse routes scored Accessibility 100 / Performance 100, with approximately 81 KB transfer. Headless Chromium and simulated throttling; prototype evidence only, not WCAG conformance or production evidence. Round 1 measured Home simulated slow-3G FCP/LCP/TTI 3.6 s (Performance 82).

Evidence outside git: sibling `qa-screens/round2/routes.log`, `admin.log`, `kb-admin.log`, `lh/*.json` and `qa-tools/r2-*.mjs`; retained by Claude orchestrator. Round-2 results predate A1–A9 and slice 3. New browser verification will be recorded separately.

## Part A gate (completed before field implementation)

PASS: offline locked npm ci, build/typecheck; original public DOM suite (19 routes, 28 destinations), static 402-ID/API/Unicode/palette/size checks, focused fix2 DOM regression and adapted slice-2 workflow regression. All A1–A9 implemented. Original slice-2 script initially failed because it expects each select change to create history; its adapted copy clicks Update and expects one combined event (7 total instead of 8). No other assertions were relaxed. Adapted runner: `/private/tmp/srca-fix2-admin-checks.mjs`; focused reproducible checks: `fix2-checks.mjs`.

All nine existing sibling r2 scripts and `fix1-browser-checks.py` were attempted: Chromium launch denied before opening a page (bootstrap_check_in Permission denied 1100 / SIGTRAP). Browser checks NOT RUN; [attempt list](fix2-browser-attempts.txt). No workaround or sandbox change. Part A assets: 270,859 raw / 81,768 gzip bytes. A8 disclosure and A5 nowrap verified in source/DOM only; rendered widths and native keyboard require Claude QA.

## Final combined verification — 2026-12-01T03:31:14Z

A1–A9 implemented, then slice 3: Records/New entry/Review & send, all 11 input slots, conditional metrics and currency/month, story per-person consent, unresolved GPS and disabled photos. In-memory UUID queue, Offline hold, one-second Syncing to Synced/Failed, manual Retry, Pending staff approval/rejection and reset-safe timers. No production data or services. Final build 291,740 raw / 87,059 gzip bytes; artifact sizes, not measured transfer.

PASS: offline locked npm ci, build/typecheck; public DOM regression (19 original route states, 31 internal destinations), adapted staff suite, focused A1/A3/A7/A8/A9 DOM checks and full field workflow tests; state deadline/dedup/pending/reset assertions; 402-ID/column/order/nonblank/README/API/Unicode/24-palette checks. Part A passed before Part B. Existing slice-2 script initially failed its automatic-select-history expectation; adapted regression clicks Update and counts one combined history event, preserving other assertions. Initial field typecheck caught StatusBadge string-child typing; corrected and final build/typecheck pass. All nine r2 browser scripts plus fix1-browser and field-browser were attempted; Chromium launch failed before any page (bootstrap_check_in Permission denied 1100 / SIGTRAP / TargetClosedError). Browser reflow, native keyboard, screen-reader, fresh axe/Lighthouse/transfer/slow-3G checks NOT RUN. No sandbox workaround. Physical Android behavior and WCAG conformance remain unverified.

[Command output](fix2-slice3-checks.txt), [browser attempt list](fix2-browser-attempts.txt), [asset sizes](asset-sizes.json). The new field browser attempt reproduced the same launch failure; full console log is `/private/tmp/srca-field-browser-attempt.txt`. Existing external state bundle was rebuilt with esbuild and Node assertions verified weekday/exact-deadline/responded boundaries, normalized email, clientId dedup, forced Pending, cleared prior approval and fixture reset.

Prior independent evidence: Claude QA round 2 verified D1–D10; axe 0 violations on 31 routes at 375/1280; 12 mobile Lighthouse JSON files all Accessibility 100 / Performance 100, each 83,092 transfer bytes (about 81 KiB). Builder inspected those JSON files and source logs/scripts. Claude QA round 1 separately measured Home simulated slow-3G FCP/LCP/TTI 3.6 s, Performance 82. Headless Chromium and simulated throttling only; not current fix2/slice3 results, WCAG conformance or production evidence.

| Acceptance | Result | Evidence / limit |
| --- | --- | --- |
| 1. Locked install/build/typecheck | PASS | Offline cache, 69 pinned packages; final 53-module build and strict types |
| 2. Routes and 360/1280 no overflow | NOT RUN in browser | DOM routes/links/h1 pass; rendered widths blocked |
| 3. All inputs and validation | PASS (DOM/source) | All 11 slots; conditional metrics, SBD/USD/month, every story person/consent, no location API |
| 4. Queue/offline/sync/fail/retry | PASS (DOM) | One-second timer, retained queue, retry and disconnect transitions; no real operation |
| 5. Pending admin approve/reject | PASS (DOM) | Newly created business/story records reviewed in existing admin |
| 6. Reset/no storage/network/size | PASS (source/DOM/artifacts) | Timers canceled, fixtures restored; API traps and scan, under 1 MB. Actual browser requests not captured |
| 7. Keyboard/screen-reader basics and targets | NOT RUN as full acceptance | DOM labels/legends/error/h1/Retry focus and live state pass; CSS 48px targets/24px checks; native geometry and assistive tech require QA |
| 8. Trace/coverage/behavior list | PASS | 402 preserved IDs, no blank cells, zero Planned slice statuses, explicit production deferrals |

## Design audit (requested local skills)

| Before | After | Why |
| --- | --- | --- |
| Field placeholder | Token-only form/records/queue with 48px control/link/summary/label targets, 24px native checkbox, 16px inputs | Cheap-phone readability, existing palette and no new asset budget |
| Removed admin button left focus on body | Focusable card heading or named persistent status | Keyboard continuation after conflict/review/consent/revision actions |
| Mobile sidebar before content | Keyboard disclosure below 768px | Shorter path to page content |
| Automatic select history | Explicit Update with outcome focus | Deliberate edit, Windows arrow-key safety |
| Empty live region removed from accessibility tree | Only nonempty notice receives decoration | Assistive technology can observe updates |
| DOM headline rewrite | Typed Home prop; retention notice below h1 | React owns rendering and page reading order remains clear |

Pinned local Web Interface Guidelines / mobile-native / emil-design-eng source audit:

- `src/routes/field/NewEntry.tsx:36`: labels, names, native controls, fieldsets/legends, submit-focused summary and inline targets; input state survives navigation in memory. No paste/zoom restriction.
- `src/routes/field/index.tsx:19`: links for routes, buttons for sends, persistent atomic live status, explicitly simulated policy/status; pending records never publish figures.
- `src/routes/field/field.css:1`: token-only colors/fonts/spacing, breakable UUIDs, shrinkable form controls, capability-gated hover; existing reduced-motion/focus/contrast rules inherited. No entrance animation, images, remote font or package.
- Remaining verification: actual phone/software keyboard, safe-area behavior, long-string native control overflow, screen-reader announcements and touch geometry. No physical-device claim. No full-bleed/notch layout or application scroll lock was introduced. Literal policy/API requirement labels and existing copy conventions take precedence over stylistic title-case suggestions.

Real PWA/install/cache/storage, GPS, photo compression/resume/uploads, auth/authorization/isolation, automatic reconnect/background sync, consent provenance, 10-entry airplane-mode durability and public aggregates remain deferred. The unlabeled Board 2 lower-right list is interpreted as queue/review per dispatch and remains Needs clarification. Demo minor/guardian controls preserve the existing review safeguard, not a new approved consent policy. No new decision ID or role; no PRD or dependency changes. No Trello card supplied; Daniel/Ivy own that evidence. Shared-brain changes are local and not synchronized to remote main; orchestrator owns review/commit, Claude QA owns browser re-verification. No push/PR/deployment/Pages/workflow authority.
