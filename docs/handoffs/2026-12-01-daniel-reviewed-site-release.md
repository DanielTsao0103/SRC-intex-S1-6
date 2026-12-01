# Reviewed website and shared-brain handoff

Date: December 1, 2026. Requester/owner: Daniel Tsao. Tool: Codex with three scoped subagents (public refinement, KPI refinement, independent QA). Branch: main.

## Authorization and release scope

**Confirmed decision:** Daniel explicitly authorized pushing the reviewed website and learned/researched context to repository main after the agent review loops. This supersedes earlier local-only restrictions for this work. It does not establish a blanket future direct-to-main policy. Preserve existing team commits; do not force-push. GitHub Pages currently uses the separate gh-pages branch; a source push to main is not itself a deployment. No AWS release is part of this change.

The source release includes the accumulated Cirro-inspired theme, verified Solomon Islands landscape assets, labeled international service imagery, donor/volunteer journeys, prospective collaborator logo loop, full-tab visual editor and optional draft-only MCP bridge, responsive element manipulation, chart-first KPI dashboard and this final content/QA pass. All are frontend prototypes; no real authentication, database, durable editor storage, payments, submissions or production financial calculation is added. Browser reload/reset clears session edits; export drafts to preserve them.

## Final refinement

- Stronger home, About, Solomon Islands, pillar, business, impact, contact and mission-video layouts; community agency and family opportunity stay central. Missing organization facts remain visibly pending.
- Clearly labeled social platform samples on home, footer and contact. No official profiles exist yet.
- Actual/projected funding graph with matching 6/12-month tables and month selection; uncalculated operating-cost coverage and a labeled reference goal; impact and funding-mix graphics. See [KPI definitions and QA](2026-12-01-kpi-chart-refinement-qa.md).
- Fixed FAQ question rotation, duplicate support-section IDs/state, conditional guardian-error links, duplicate field-review announcements and phone input attributes. Refined narrow layouts, focus, field navigation and inquiry proportions.
- Test tooling now pins the jsdom version used during review and resolves it from the repository, replacing machine-specific temporary-folder imports. Run `npm ci --prefix prototype`, `npm run build --prefix prototype`, then `npm run verify --prefix prototype` from the repository root. Requires the Node version supported by the pinned toolchain; jsdom requires Node ^22.22.2, ^24.15.0 or >=26.0.0; this review used Node 26.0.0.

## Verification evidence

- Combined strict TypeScript/Vite build passed after the final public, KPI and field-shell changes: 87 modules, JS about 409 KB raw / 122 KB gzip, CSS about 112 KB raw / 24 KB gzip. These sizes are not a complete first-load network or performance result.
- All 11 DOM/source regression suites passed in the independent review; final field-shell changes were followed by reruns of public DOM, field, privacy and the 42-state site-polish suite. See [independent QA](site-polish-independent-qa.md).
- Actual in-app browser checked 31 public/admin/field/editor route destinations at desktop, tablet and narrow widths (93 route-width observations). One page H1 and no horizontal document overflow at the checked widths. Desktop check found no completed-but-broken images.
- Selected rendered interactions: FAQ open state, KPI 12-month selector/month/table, inquiry validation and linked errors, narrow staff-table scrolling, responsive field shell, editor full-tab layout and section list, social sample destinations, and Solomon Islands source disclosure.
- No real iPhone/Android device, current Lighthouse score, slow-3G acceptance, full WCAG conformance, screen-reader speech or production integration is certified. Course completion and original acceptance gates remain open.

## Research and remaining owners

[Research context and sources](../research/solomon-islands-story-context-2026-12-01.md) records source boundaries and conflicting population/language statistics. Daniel/client supplies approved history, legal/team/contact facts, real social accounts, locally consented stories, partnership confirmations, media-use approvals and financial definitions. Engineering owns authenticated persistence, backend publishing, real metrics and production accessibility/performance checks. This release does not close those requirements.

## Publication record

Before source reconciliation, the new repository-resolved verification runner passed all 11 site/editor suites and the automation-panel suite; the added KPI suite also passed. The MCP transport suite initially could not bind localhost under the sandbox, then passed unchanged with localhost execution permitted. These 14 suites cover both earlier regression checks and the new funding chart. Source commit and remote-main verification will be recorded after reconciliation and push. Existing dated local-only handoffs remain historical records and are superseded by this explicit source-release authorization.

Final reconciliation: merged remote main `b15de92c732f5c12d570b952d7d0ee2a289e7ded` into the reviewed local source commit `51c3302`. Preserved all remote shared-brain lines and team backlog records, with the authorized SR&C name replacement in the prototype README. No application behavior changed during conflict resolution. The final merged TypeScript/Vite build and all 14 repository verification suites passed. The last machine-specific import in the public DOM suite was corrected and that suite separately rerun successfully. Whitespace checks pass.


## Source publication verified — 2026-12-01T08:16:15Z

[Reviewed source release 419a197](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/419a197196cc06a0ff8c06afed4f694328db15b3) is pushed to main. `git ls-remote` independently confirmed the exact remote SHA `419a197196cc06a0ff8c06afed4f694328db15b3`. The history-preserving merge includes the existing team main tip `b15de92`; no force push or dropped team records. Combined build and all 14 verification suites passed, with a separate passing public DOM rerun after its final portable dependency-path correction.

The separate gh-pages branch remains `082c62937209ebf10b032ac6533ebe364a746eb3`; this source release was **not deployed** to GitHub Pages or AWS. The prototype remains session-only with synthetic data. Production rollout and original acceptance gates are still open. Research, source boundaries, source-release authorization and QA evidence are now shared with the repository.
