# Prototype assumptions and unresolved decisions

Source: Daniel's authorized slice-1 dispatch on November 30, 2026 Mountain Time, PRD §5/§20–23, both sketch photos, and the requirements inventory. Owner: Daniel Tsao. These are not silently resolved product requirements.

## Proposed defaults pending Daniel confirmation

The dispatch says decisions (a)–(e) use the orchestrator's defaults and must remain **PROPOSED pending Daniel confirmation**; later it calls the slice decisions confirmed. We follow the explicit implementation defaults without reopening code and conservatively retain proposed product/team adoption status. The letter-to-decision mapping was not supplied. The following grouping is an **Assistant proposal**, not a recovered orchestrator mapping:

- (a) Vite + React + strict TypeScript, own `/prototype` package and lockfile, minimal dependencies; hash routing and relative assets.
- (b) Home mission/photo → pillars → two get-involved paths → About preview, with a separate About page.
- (c) Work With Us label and Education / Basic human needs / Job creation labels.
- (d) Solomon Rise and Care Association (SR&C), text-logo placeholder; unverified facts/assets remain gaps.
- (e) Public-first slice, discreet staff demo link, planned admin/field routes; no deployment or production services.

D014 records this proposal. The build itself is explicitly authorized. Older capture-only/manual-dispatch language in the prototype brief is superseded for this assignment by the current authorized automated dispatch. The authoritative PRD and historical documents are not edited.

## Questions for Daniel / team / client

| Question | Treatment now | Next owner / needed evidence |
| --- | --- | --- |
| Four pillar variants: basic human needs, basic needs, Sanitize, water/sanitation plus shelter/food | Slice labels use Basic human needs; no source wording removed | Daniel/client confirm public taxonomy |
| Undefined giving ranges | Range 1, 2, 3, 4, each “to be defined by SR&C”; no amounts | SR&C supplies approved options |
| What is an individual? | Explicit “I am inquiring as an individual” checkbox; university/business/funder default to organization, others to individual; user can change | Assistant proposal; client confirms classification and whether institutions can ever be individuals |
| Country/state production list | US, US–Utah demo state, Solomon Islands, Other | Client supplies required granularity/localization |
| Organization and role; university and program | Each is one combined text field, matching the PRD's 14-field contract | Client confirms whether production splits them |
| Unlabeled lower-right panel in sketch 02 | Slice-3 dispatch interprets it as queue/review list; Needs clarification remains | Sketch author/team confirms the interpretation |
| Donor or funder card | Prefills donor; visible instruction explains Funder remains editable | Daniel validates combined-card interpretation |
| Primary fundraising CTA | Generic unprefilled inquiry; path cards prefill exact type | Proposed UX choice |
| Direct-entry source | “Direct entry”; routed entry captures observed prior path, ignores source query parameters | Production captures/validates server-side |
| D014 free on current main; PR #3 D012 collision | D014 reserved provisionally from read-only main 7b929e4 | Orchestrator refreshes main at PR time; Drew renumbers PR #3 |
| No Trello card | “None yet” in trace/handoff; no fabricated card or time log | Daniel/Ivy assign card before course evidence |
| Facts, named contact, legal status, partners, stories, reports, social accounts, photos | Explicit gaps; no fabricated names/links/metrics | Client + content owner approve facts/consent |
| Public metrics and cost definitions | Empty results/charts; projected/funded/delivered never summed | Client/data owner supplies units, dates, dedup, source approvals |
| Viewer versus Reviewer | Slice-2 role illustration only; baseline Admin/Editor/Viewer retained | Daniel/client clarify permissions before auth implementation |
| Cookies, email owner/holidays, background sync limits, staff sign-off | Retained in full trace; not implemented | Production owners / instructor / client |
| Browser checks unavailable in builder sandbox | Claude QA rounds 1–2 verified prior builds; current fix2/slice3 browser checks not run | Claude QA verifies new build; physical device and screen reader still needed |

## Explicit production deferrals

Backend, database, APIs, auth/MFA/permissions, cookies, external API calls, payments, email, uploads, offline/PWA/sync, analytics, AI, deployment/Pages/AWS, mentorship hub content, visual editor, dashboards, admin and field screens, original brand package, video production, PRD edits, and fabricated figures/quotes/partners/stories/deck numbers are excluded from slice 1. Admin/field synthetic screens are planned slices 2/3; their real services remain deferred. Invented content is prohibited, not a planned future deliverable. Course evidence, real data integrity, performance on target devices, staff acceptance, and final handoff remain required and incomplete.


## Slice 3 clarification and limits

Confirmed authorization: Daniel requested frontend-only field capture and manual simulated send, not real offline storage. Slice-2 data types are not capture UI evidence. All 11 input slots now exist; GPS remains unresolved and photos disabled, so those original requirements remain deferred. Story giver/date/scope provenance, real device isolation/reauthorization, automatic reconnect/background sync, resume, 10-entry airplane-mode acceptance and public aggregates remain production work. Optional minor/guardian controls preserve the existing staff-review safeguard. Draft inputs survive route navigation in memory, but Reset/reload clears them deliberately. Admin/field prototype screens now exist; earlier slice-1 deferrals above are historical, not current placeholder status.


## Local visual editor follow-up

Home/Work With Us/Volunteer now support registered-section editing with an actual preview and in-memory saved-revision publication. The old one-headline limitation is superseded for this local prototype. Persistent saves, concurrent edits, server roles, approved uploads, consent withdrawal enforcement, global settings, new pages, editor bundle splitting and real performance/accessibility acceptance remain unresolved production work. See `docs/handoffs/2026-12-01-daniel-visual-editor-local.md`.
