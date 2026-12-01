# Fix round 3 evidence — 2026-12-01

Owner/requester: Daniel Tsao; OpenAI Codex CLI via Claude orchestrator. Authorized November 30 Mountain Time, F1–F9 only. Starting and unchanged HEAD: `ee350a380864955970f3d978cb174a32498e1615`, `daniel/prototype-lofi`. This patch is uncommitted and unsynced; orchestrator owns commit. No git mutation, push, PR, deployment, Pages, workflow or dependency change.

Committed locally on daniel/prototype-lofi by the Claude orchestrator after each build round (see git log); not pushed, no PR, not deployed.

## Prior independent Claude QA round 3

Inspected sibling `qa-tools/r3-routes.out`, `r3-field.out`, scripts and seven `qa-screens/round3/lighthouse/*.json` reports. This is evidence for pre-fix `ee350a3`, not current-patch browser verification:

- 34 routes at 320, 360, 375, 640 and 1280 widths; no horizontal overflow or external requests reported. Axe 0 violations, including conditional/error/queue field states.
- Mobile Lighthouse Performance / Accessibility / Best Practices: 100 / 100 / 100 on Home, inquiry, admin inquiries, admin field review, field Records, New entry, Review & send. Each report records **88,760 transfer bytes (~88.8 KB)**.
- Full field journey at 360×740 (also 1280): validation, story consent, metrics, offline hold, failed send/retry, staff approval/rejection, reset including active send. These baseline reports identified F1–F9.
- Headless Chromium and simulated throttling only; not WCAG conformance, physical-device or production evidence. Round-1 simulated Home 3.6 s slow-3G timing remains historical, not a current measurement.

## Current patch and checks

| Finding | Correction | Verification actually performed |
| --- | --- | --- |
| F1 | Route-keyed menu renders collapsed before focus; focus without native scroll then instant scrollIntoView uses existing banner clearance. Same-destination link also collapses and focuses after render. | Built DOM ordering assertions inspect collapsed aria/data state at scroll; original focus suites pass. Browser matrix 320/375/767 with both reduced-motion settings prepared but NOT RUN. |
| F2 | Shared localFieldDate uses local year/month/day for new entry and queued fixture. | Frozen dates around UTC midnight in America/Denver and Pacific/Guadalcanal yield the correct different local dates. |
| F3 | Shared form-consistent metric labels in phone Records and staff EntryData; conflict histories/notices use phone/staff. | Built form submission and staff display assertions; both conflict choices checked. |
| F4 | .field-app .field-primary specificity overrides generic CTA padding. | Static selector/padding assertion; computed geometry NOT RUN. |
| F5 | Seven distinct existing-token treatments with text labels and decorative symbol cues; public generic chips unchanged. | Seven unique CSS signatures; text ≥4.5:1 and boundary ≥3:1 against light surfaces; live chip attributes/cues and all existing field state flows checked. Browser computed colors/axe NOT RUN. |
| F6 | Below 768px, native button with aria-expanded/controls discloses settings and shared-phone/policy notes. Compact network status stays visible; network/failure and send outcomes use persistent live regions. Desktop content remains expanded. | DOM collapse/expand, controlled-region state, network/failure live text and mobile CSS assertions; keyboard/geometry/screen reader NOT RUN. |
| F7 | Location, Recorded by and Review status labels say automatic. | All three rendered label assertions; readonly/disabled original field checks pass. |
| F8 | Shared createDemoId uses randomUUID if available, else timestamp + Math.random; queue and add-person use it. | Built app on HTTP LAN-shaped origin with randomUUID absent; queue/send/staff review and repeated consent additions pass; native UUID path also passes. No physical LAN-phone claim. |
| F9 | Current README/trace evidence reflects round 3; five statuses downgraded to Simulated (slice 3); field behaviors included in top checklist. Three historical decision and four status sections restored from first commits with dated supersession notes. | 402 IDs/order/metadata preserved; no blanks; trace/README parity; earliest branch-added decision/status text present verbatim. Work-log prefix unchanged. |

Commands actually run:

- `npm run build --prefix prototype` and `npm run typecheck --prefix prototype`: PASS, 54 Vite modules.
- `node prototype/verification/dom-checks.mjs`: PASS, public routes/destinations, input validation, consent, focus/reset and no requests.
- `node prototype/verification/admin-checks.mjs`: PASS, staff routes/roles/CRM/conflict/revision/content/consent/bridge/reset.
- `node prototype/verification/fix2-checks.mjs`: PASS, prior focus/notice/nav/update regressions.
- `node prototype/verification/field-checks.mjs`: PASS, all entry types, queue/failure/retry/review/reset/no duplicate records or network/storage calls.
- `node prototype/verification/fix3-checks.mjs`: PASS, focused cases above. Existing jsdom harnesses only gained a scrollIntoView stub because jsdom has no layout; assertions preserved.
- `python3 prototype/verification/static-checks.py`: PASS, inventory/README/API/Unicode, 24 palette checks plus seven status treatments and CTA/disclosure CSS. No new colors or dependencies.
- `npm run preview --prefix prototype -- --host 127.0.0.1`: started; `curl -I http://127.0.0.1:4173/`: HTTP 200.
- All **17** existing `../qa-tools/r3-*.mjs` and **9** `r2-*.mjs` attempted with Node; existing `fix1-browser-checks.py`, `field-browser-checks.py`, and new `fix3-browser-checks.py` attempted with Python. **Browser checks NOT RUN**: every Chromium launch failed before a page with bootstrap_check_in Permission denied (1100), TargetClosedError/SIGTRAP. No sandbox bypass. Logs: `/private/tmp/srca-fix3-browser-attempts/`. Fresh axe/Lighthouse/transfer/timing/visual checks therefore not run; supplied baseline evidence preserved.
- `git diff --check`, exact CSV metadata comparison, historical section preservation and hidden-marker scans: PASS.

Build artifact totals (Python gzip level 9, not measured network transfer):

| Artifact | Raw bytes | Gzip bytes |
| --- | ---: | ---: |
| HTML | 764 | 434 |
| CSS | 20,846 | 4,345 |
| JS | 272,718 | 82,891 |
| Total | **294,328** | **87,670** |

The entire raw build is below 1 MB. Current browser first-load transfer/timing is not measured; the baseline 88,760-byte result is attributed above.

## Handoff / limits

Claude QA must re-verify rendered F1 at 320/375/767, F4/F5/F6 padding/chips/disclosure, full workflows and axe/Lighthouse using the rebuilt app. Run `python3 prototype/verification/fix3-browser-checks.py` with preview running. The older field browser scripts click simulation controls directly; when rerunning on a narrow screen, open the new disclosure first. Their inability to launch here prevents exercising that intended interaction change.

No new production requirement, role, PRD change or approved brand direction. Actual offline/PWA/storage/GPS/photo/auth/security/consent/production sync remain deferred. No Trello card supplied. Shared-brain writeback is local and unsynced. [Work log](../../docs/ai-work-log.md#2026-12-01t035500z--daniel--prototype-fix3); orchestrator reviews and commits after Claude QA re-verification.
