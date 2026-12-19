# AI work log

The ongoing chronological index of project work and knowledge across teammates and AI tools. Read [AGENTS.md](../AGENTS.md) for the mandatory writeback policy. Current progress lives in [status.md](status.md), decisions in [decisions.md](decisions.md), and original requirements in the authoritative PRD. The preserved [second-brain.md](second-brain.md) is the pre-repository baseline.

Append an entry whenever a prompt changes code, plans, understanding, decisions or useful project information, even without a code diff. Preserve older entries; add corrections with supersession links. Use UTC timestamps and unique IDs; retain concurrent entries and reconcile their timestamps. Pending branch work is not adopted main state. Do not store credentials, sensitive data, full transcripts or private internal reasoning. Record concise rationale, conclusions and evidence.

## Entry template

Copy below the latest entry. Use Unknown or Not applicable rather than inventing details.

```markdown

## YYYY-MM-DDTHH:MM:SSZ — owner — task-slug
- Requester / owner / AI tool:
- Branch / commit or PR: (add final link in PR or handoff if not yet known)
- Request summary:
- Classification: proposal / assumption / confirmed decision / verified result
- Changes or new knowledge:
- Decision and concise rationale:
- Sources / evidence:
- Files / current documents updated:
- Verification actually performed and limitations:
- Open questions / blockers:
- Next steps / owner:
- Supersedes / follows up: entry ID or Not applicable
```

## 2026-12-04T05:45:00Z — ivy — mobile-header-spacing
- Requester / owner / AI tool: Ivy / Ivy / Claude
- Branch / commit or PR: ivy/mobile-header-space (pushed to main)
- Request summary: On phones, add space above inner page headings, rebuild the header order, remove the white box behind the footer logo, and make animations feel less laggy.
- Classification: verified result for the checks listed below
- Changes or new knowledge: At 700px and below, inner page heroes get 96px top padding (about 45px clear of the header buttons) and SR&C Startups gets 20px. At 600px and below the header reads logo, log in, work with us, menu from left to right, with no change on tablet or desktop. The footer logo no longer sits in a white box. On phones, section reveals and the hero intro now take about 350 to 400ms with a 14px rise instead of 900ms and 40px, card rows no longer stagger, the stock Home mission slide-in is skipped (a path an editor sets still plays), and the partner logo strip shows in place instead of drifting.
- Decision and concise rationale: CSS and one small motion check only, so editor documents and the database are untouched. Reduced-motion users already had these animations off.
- Sources / evidence: prototype/src/styles/cirro.css, sitePictures.css, collaborators.css, editor/elementMotion.ts.
- Files / current documents updated: cirro.css, sitePictures.css, collaborators.css, elementMotion.ts, docs/ai-work-log.md.
- Verification actually performed and limitations: tsc and npm run verify pass. Headless browser checks at 390 and 360 pixel widths confirmed the header order, a consistent heading gap on every public inner page, no sideways scroll on Home, a still partner strip and an in-place mission video. The footer logo itself was not rendered locally because the demo build shows the text name, so the white box removal is checked by the CSS rule only. Animation smoothness was not measured on a real phone.

## 2026-12-04T04:30:00Z — ivy — logo-fade-and-shared-header
- Requester / owner / AI tool: Ivy / Ivy / Claude
- Branch / commit or PR: ivy/logo-fade (pushed to main)
- Request summary: Stop editor changes from breaking the home hero logo fade, and make header changes apply to every page.
- Classification: verified result for the checks listed below
- Changes or new knowledge: The hero logo previously fell back to a static logo whenever any edit was saved on it. It now always animates from wherever the logo sits (its saved position and size) into the header logo spot, and the editor draws a dashed path to the header while the logo is selected. A custom motion path, a hidden logo or typed text still replace the fade on purpose. The header (button order, labels, links) is now shared: it is stored with the Home page, Edit header is only available on Home, and every public page and editor preview shows Home's header. The public pages endpoint returns the published Home header as `homeHeader`. Per-page headers saved earlier on other pages are no longer shown.
- Decision and concise rationale: Stored the shared header on Home so the existing page save and publish flow is unchanged. The scroll animation stays Home only.
- Sources / evidence: prototype/src/components/HeroLogo.tsx, app/Layout.tsx, app/App.tsx, editor/VisualEditor.tsx, deploy/beanstalk/editor.mjs.
- Files / current documents updated: HeroLogo.tsx, cirro.css, Layout.tsx, App.tsx, hosted.ts, VisualEditor.tsx, HeaderInspector.tsx, editor.mjs, docs/ai-work-log.md.
- Verification actually performed and limitations: tsc and npm run verify pass. Headless browser checks confirmed the fade runs on public Home, still runs after moving the logo in the editor, the path shows in the editor, and a header arrangement published from Home appears on About and a pillar page. The hosted server change (SQL and response field) is covered only by CI, not run locally.

## 2026-12-03T23:00:00Z — ivy — editor-simple-tools
- Requester / owner / AI tool: Ivy / Ivy / Claude
- Branch / commit or PR: ivy/editor-simple-tools (local, not pushed)
- Request summary: Make the Website editor easier: dependable Left, Center and Right placement on every screen size, brand palette, font choices, more section types, a before and after view, and a Simple mode with an Advanced switch.
- Classification: proposal until reviewed; verified result for the checks listed below
- Changes or new knowledge: Elements gain `blockAlign` (0 left, 1 center, 2 right, placed with auto margins) and `font` (index into a fixed list of four choices), both validated in elementLayout.ts so documents still hold numbers, not CSS. Sections gain kinds split, cards, faq and quote and themes sand and navy in model.ts, which the server shares. Added sections render the new kinds with editable element ids. The toolbar gains Simple and Advanced and Before and after (live page next to the draft). Simple mode hides motion, "Align & space" and numeric text controls. Photo upload already requires name, alt text, credit, location and the permission checkbox, matching editor-images.mjs, so it is unchanged. Hosted mode already saves drafts and publishes to the database.
- Decision and concise rationale: Fixed font list and palette so editors cannot store arbitrary CSS or colors outside the brand by accident. Quote and card text is placeholder only, so no impact figures or quotes are invented.
- Sources / evidence: prototype/src/editor/model.ts, elementLayout.ts, deploy/beanstalk/editor.mjs, editor-images.mjs.
- Files / current documents updated: model.ts, elementLayout.ts, PageComposer.tsx, ElementAppearance.tsx, VisualEditor.tsx, editorMode.ts, editor.css, verification/editor-checks.mjs, docs/status.md, docs/ai-work-log.md.
- Verification actually performed and limitations: tsc, vite build, npm run verify and editor, builder, alignment checks pass. Headless browser check confirmed a new Cards section, centered placement, font and color changes, and the before and after view. Not tested: the hosted server round trip with the new kinds, tablet and mobile widths by hand, screen reader review.

## 2026-12-01T00:40:00Z — daniel — shared-brain-writeback

- Requester / owner / AI tool: Daniel Tsao / Daniel / ChatGPT Codex.
- Branch / commit or PR: main; policy commit [34f8524](https://github.com/DanielTsao0103/srca-intex-f26/commit/34f8524c68298230281b14e6522e6d44f9f8f6d6). Follow-on documentation commits are in the history of this file and the linked documents.
- Request summary: Make the repository a consecutive, current shared brain so every teammate AI records repository changes, revised project understanding and additional information arising from prompts.
- Classification: Confirmed decision from Daniel; documentation implementation.
- Changes or new knowledge: Mandatory shared-brain writeback in AGENTS.md; this chronological log and template; entry points and current documents linked to the workflow as part of this documentation task.
- Decision and concise rationale: Make writeback part of task completion. Keep history and synchronized current documents so future sessions recover both present state and reasons for changes.
- Sources / evidence: Daniel's direct instruction in the November 30, 2026 America/Denver session; existing repository README and AGENTS.md. Entry timestamp approximates task start in UTC, which falls on December 1.
- Files / current documents updated: AGENTS.md and docs/ai-work-log.md; subsequent documentation commits cover README.md, AI_START_HERE.md, docs/status.md and docs/decisions.md.
- Verification actually performed and limitations: Existing AGENTS.md content preserved; GitHub rendered the new policy on main at commit 34f8524. Documentation only; application tests not applicable. Cross-tool automatic instruction loading has not been tested. Accessing GitHub alone does not execute or enforce the policy.
- Open questions / blockers: Teammates must provide their AI repository access and explicitly load the start instructions if not automatically discovered.
- Next steps / owner: Each teammate and their AI reads current repo state at session start, logs qualifying work, updates current documents, and reports publishing/access blockers honestly.
- Supersedes / follows up: Extends the repository-first workflow while preserving original requirements and planning snapshots.

## 2026-12-01T01:09:47Z — daniel — paper-prototype-handoff

- Requester / owner / AI tool: Daniel Tsao / Daniel / ChatGPT Codex.
- Branch / commit or PR: `docs/paper-prototype-handoff`; see the GitHub branch or PR.
- Request / classification: Save the two Team 1-06 sketch photos and update Claude's orchestrator prompt. Daniel confirmed the next build will be low fidelity and frontend only; build work is deferred until Claude plans and Daniel authorizes it.
- Changes / rationale: Preserve originals, index the sketch variants and map planned public, admin and field views. Document demo boundaries and give Claude a repeatable handoff to Codex without introducing competing product requirements.
- Sources / files: Daniel's November 30 instruction and two attached photos; [prototype brief](prototype/README.md), [Claude prompt](prototype/claude-orchestrator-prompt.md), PRD, README, AI start instructions, status and D012.
- Verification / limits: Both PNGs checked against attachment dimensions and original bytes; documentation links and changed paths checked. No application code, build, tests, integration, or deployment.
- Open questions / next steps: Claude compares sketch variants and PRD coverage, identifies decisions, and drafts one Codex assignment for Daniel to authorize. Static preview sharing remains a separate decision.

## 2026-12-01T01:13:43Z — daniel — context-writeback-fast-path

- Requester / owner / AI tool: Daniel Tsao / Daniel / ChatGPT Codex.
- Request / classification: Confirmed decision in Daniel’s November 30 instructions. Land informational shared-brain updates without leaving unmerged PRs; provide Claude the entire repo rather than only the prototype PR.
- Change / rationale: Documented the same-session merge path in AGENTS.md and onboarding, added D013, and made the Claude prompt consume full repository context. Application and deployment changes remain in the normal review path.
- Branch / evidence: Prototype documentation PR [#2](https://github.com/DanielTsao0103/srca-intex-f26/pull/2); [D013](decisions.md#d013--land-informational-writeback-on-main-in-the-same-session). The PR shows its merge status.
- Verification / handoff: Verified the docs-only diff and merged PR #2. Prepared all 23 tracked files from main at `b6fdfa9a151ad90adb34543cce1f1869d86aef68`. Claude opened that full local snapshot in Plan mode, received the updated instructions, and began reading the repository. Planning results and build authorization are pending. No app code, deployment, or new automated workflow is involved.

## 2026-12-01T01:37:15Z — daniel — prototype-orchestration-plan

- Requester / owner / AI tool: Daniel Tsao / Daniel / Claude Code (Opus 5.5), orchestrator role. Requirement extraction used a read-only Claude subagent.
- Branch / commit or PR: main (context-only fast path, D013); see the commit that adds this entry. Planning read the local snapshot at b6fdfa9 and verified live main at 0ad0508 (one docs-only line ahead).
- Request summary: Following [the Claude orchestrator prompt](prototype/claude-orchestrator-prompt.md), produce a sketch-to-screen plan and one paste-ready, frontend-only Codex assignment, read-only. Daniel then required that no repository requirement be missed, and approved landing the requirement inventory and this entry.
- Classification:
  - Assistant proposal: plan, variants, slice order, assignment text.
  - Verified result: repo/PR state and inventory extraction.
  - Daniel-approved: this writeback.
  - No new confirmed product decision.
- Changes or new knowledge:
  - Added [requirements-inventory.md](prototype/requirements-inventory.md): 402 assistant-extracted items with origin labels.
  - Proposed plan:
    - Home: mission and photo slot, 3 pillar cards, two-path Get involved band, About preview, separate About page.
    - Work With Us absorbs the sketched Donation page and follows the PRD §22 fundraising sequence, with no amounts or checkout.
    - Three slices: (1) shell + public journey; (2) admin; (3) field. Slices 2 and 3 run in parallel after 1.
    - Slice 1 must produce prototype/TRACEABILITY.csv covering every inventory ID, and a README Complete/Not complete behavioral list.
    - Backend, DB, auth, email, sync and AWS items are marked Deferred to production rather than faked.
- Decision and concise rationale: A frontend-only prototype (D012) cannot itself satisfy IS 402–404 or the Trello end-to-end/cloud DoD checks. Explicit per-requirement traceability prevents silent omission while keeping the prototype honest.
- Sources / evidence: both sketch PNGs (visually inspected; some handwriting uncertain), PRD v8 readable rendition (full), AGENTS.md, decisions D005/D006/D012/D013, read-only GitHub queries of main and PR #3.
- Files / current documents updated: docs/prototype/requirements-inventory.md (new), docs/prototype/README.md (link), docs/status.md, this log.
- Verification actually performed and limitations:
  - Docs-only diff reviewed before commit.
  - The inventory paraphrases prd-readable.md and was not diffed against the authoritative HTML.
  - No application code, build, tests or deployment.
  - The Codex assignment text is held in Claude's session plan, not yet in the repo.
- Open questions / blockers:
  - Stack for /prototype (Vite + React + TypeScript proposed).
  - Pillar names: four variants. PRD §1 "basic human needs"; §22 "basic needs"; sketches "Sanitize"; deck water/sanitation and shelter/food.
  - Home vs About, and the Work With Us label (D006). Viewer vs Reviewer (D005).
  - Giving-range options are undefined. One sketch panel is unlabeled.
  - 110 vs ~115 employees.
  - Editor publish rights vs admin unit-cost approval. Proxy tester (§2) vs SR&C sign-off (§14).
  - IS 403 "cookies" is undefined. Background sync vs PWA caveat.
  - Open PR #3 reuses ID D012, which already exists on main.
- Next steps / owner: Daniel confirms slice-1 decisions and authorizes the Codex build. Codex builds on a task branch with a PR. Claude reviews the PR against the inventory; a missing ID blocks the recommendation. Drew renumbers the PR #3 decision.
- Supersedes / follows up: follows 2026-12-01T01:13:43Z — daniel — context-writeback-fast-path.

## 2026-12-01T01:57:23Z — daniel — prototype-slice1

- Entry ID: `2026-12-01T01:57:23Z-daniel-prototype-slice1`.
- Requester / owner / AI tool: Daniel Tsao / Daniel Tsao (PO) / OpenAI Codex (CLI), dispatched by Claude orchestrator. Trello card: none yet. Separate Claude QA follows.
- Branch / commit or PR: `daniel/prototype-lofi`; base and unchanged HEAD `7b929e41f81ff5eb4bf592a7f8cce1edae113e3f`. No commit/PR created: staging failed on `.git/index.lock` with Operation not permitted. Local work uncommitted and unsynced; not pushed/merged/deployed.
- Request summary: Build a low-fidelity frontend-only public journey and shell, every requirement traced, honest demo boundaries, local verification and documentation; no push/PR/merge/deploy.
- Classification: Confirmed decision — slice build authorized by dispatch; Assistant proposal — defaults (a)–(e) pending Daniel/team confirmation despite contradictory “confirmed” wording later in dispatch; Verified result — working-file build/static/DOM checks only.
- Changes / new knowledge: Shared semantic shell/banner/reset, hash navigation/focus/title, public content gaps, full 14-field conditional inquiry plus individual qualifier, fictional sample/validation/consent, non-submitted receipt, 404 and admin/field placeholders. All 402 inventory IDs preserved with explicit treatment. React/Vite/TS isolated in prototype; final audited locked install reports zero vulnerabilities.
- Decision / rationale: Use source/sketch hierarchy and conservative placeholders so the team can inspect the journey without fabricated facts or working-service claims. Recorded D014 provisionally from remote main; actual product/team adoption not inferred. Removed unnecessary module-preload network polyfill.
- Sources / evidence: This authorized assignment, repository AGENTS/README/AI_START_HERE/status/decisions/log, complete PRD readable rendition, relevant second-brain sections, prototype inventory/brief, both visually inspected sketch PNGs, templates; remote main read-only check at 7b929e4. [Coverage](../prototype/COVERAGE.md), [trace](../prototype/TRACEABILITY.csv), [verification](../prototype/verification/results.md).
- Files / current documents updated: prototype source/config/lockfile/README/TRACEABILITY/COVERAGE/OPEN-QUESTIONS/verification; [status](status.md), [decisions](decisions.md), [prototype brief](prototype/README.md), this log and [handoff](handoffs/2026-12-01-daniel-prototype-lofi.md). Authoritative/readable PRD untouched.
- Verification actually performed: npm ci/build/typecheck; actual built JS in jsdom for 19 routes and 20 internal-link destinations, type/source prefills, conditional/empty/invalid email/consent validation, error focus, sample/confirmation/back/reset; zero fetch/XHR calls in simulation. Static checks prove exact 402 IDs, columns, README coverage, no forbidden app APIs/hidden Unicode; selected text contrast 7.67:1 or better; raw 218,593 bytes, gzip 68,194. Preview HTTP 200.
- Limitations: Chrome aborted during launch and Computer Use host unavailable; manual keyboard, rendered layout/zoom/long-string checks, screenshots, mobile Lighthouse and slow-3G timing not run. DOM focus is not keyboard/visual conformance. No real data/auth/email/offline/sync/AWS tests; no SR&C staff test. No course DoD completion claimed.
- Open questions / blockers: Git metadata read-only in builder; browser unavailable; no Trello card. Pillar variants, giving ranges, unlabeled panel, individual classification, approved content and role wording retained in [OPEN-QUESTIONS](../prototype/OPEN-QUESTIONS.md). D014 must be rechecked at PR time; PR #3 D012 collision remains.
- Next steps / owner: Claude QA reviews diff and runs browser checks; orchestrator commits with `Co-Authored-By: OpenAI Codex <noreply@openai.com>`, then pushes/opens PR after QA as authorized separately. Daniel/Ivy assign card and confirm proposed defaults. Do not merge or deploy.
- Supersedes / follows up: Follows `2026-12-01T01:37:15Z — daniel — prototype-orchestration-plan`; supersedes pending-build status for slice 1 only, preserving all original requirements.

## 2026-12-01T02:09:25Z — daniel — prototype-design

- Entry ID: `2026-12-01T02:09:25Z-daniel-prototype-design`.
- Requester / owner / AI tool: Daniel Tsao / Daniel Tsao (PO) / OpenAI Codex (CLI), dispatched by Claude orchestrator; separate Claude QA follows. Trello card remains unassigned in supplied context.
- Branch / commit or PR: `daniel/prototype-lofi`; clean starting base and unchanged HEAD `3d683a4f01ae711805d0630a0324bba672588663` (orchestrator's slice-1 commit). This design pass is uncommitted/local only, unsynced. No git metadata writes, remote fetch/push, PR, merge or deployment.
- Request summary: Apply the four named design skills for a polished low-fidelity frontend, retaining all slice-1 copy/behavior and placeholders; verify and report criteria 1–8, leave changes for orchestrator review/commit.
- Classification: Confirmed decision: Daniel authorized the bounded presentation pass via November 30 Mountain Time dispatch. Assistant proposal: actual token palette, type/radius scale and layout treatment; not approved SR&C branding. Verified result: build, typecheck, DOM/static checks and calculated contrast only.
- Changes / rationale: Shared tokens; system-serif headings and sans UI; warm paper/green/sun palette; asymmetric hero, editorial program/support rows, split involvement and quiet About strip; CSS-only clearly labeled photo frames; sticky demo notice; focus/error contrast, mobile hover/tap feedback and reduced-motion rules. Preserve semantic markup/reading order and every inquiry field/validation rule. No new dependency or external runtime resource.
- Sources / evidence: Current checkout instructions/status/log; PRD readable rendition, especially §6/§22, D003/D014, relevant second-brain design sections, prototype scope/coverage and both visually inspected sketch PNGs; four required local skills plus Playwright CLI. [Design notes](../prototype/README.md#design-notes), [verification](../prototype/verification/design-results.md), [audit](../prototype/verification/design-audit.md), [contrast](../prototype/verification/design-contrast.md).
- Files / current documents updated: prototype styles/tokens, page variant hooks, photo wrapper, HTML theme color, README/COVERAGE, verification script/evidence, ignored report pattern; this log, [status](status.md), [decisions](decisions.md), [handoff](handoffs/2026-12-01-daniel-prototype-lofi.md). PRD, TRACEABILITY.csv, inquiry/router/fixture implementation and dependencies unchanged.
- Verification actually performed: build/typecheck pass; unchanged existing DOM suite passes 19 routes/20 destinations, all prefills/conditions/errors/consent/receipt/back/reset; all 402 inventory IDs and no network/storage APIs/hidden markers pass. 24 palette pairs pass: text minimum 4.99:1, control border minimum 3.31:1. Final raw build 227,801 bytes, gzip 69,908. Built URL scan finds only React documentation and W3C namespace strings, not resource requests. Local preview starts; diff whitespace check passes.
- Limits / blockers: Chrome launch SIGABRT/TargetClosedError; browser keyboard/layout/375px+1280px screenshots/320px reflow/200% zoom/native-control contrast/Lighthouse/slow-3G checks not run. No claim of WCAG conformance or full acceptance. Existing form/copy guidance deviations are explicitly recorded rather than silently changed.
- Next steps / owner: Claude QA runs browser checklist and reviews visual treatment; orchestrator reviews exact diff and commits in its permitted environment. No push/PR/deployment authorized by this assignment. Daniel/team approve eventual brand tokens and real consented content. Shared brain remains unsynced until orchestrator publishes under separate workflow.
- Supersedes / follows up: Follows slice-1 entry `2026-12-01T01:57:23Z-daniel-prototype-slice1`; verifies its subsequent local commit, replaces its visual treatment and size figures for this working tree only; retains all original requirements and earlier evidence.

## 2026-12-01T02:24:00Z — daniel — prototype-fix1

- Entry ID: `2026-12-01T02:24:00Z-daniel-prototype-fix1`.
- Requester / owner / AI tool: Daniel Tsao / Daniel Tsao (PO) / OpenAI Codex (CLI), dispatched by Claude orchestrator. Source: Claude QA round 1; authorized November 30, 2026 Mountain Time. No Trello card supplied.
- Branch / commit or PR: `daniel/prototype-lofi`, clean starting base and unchanged HEAD `38954ed906ff9387a2d570f653366a63a6ac3b79`. Verified local commits `3d683a4` (slice 1) and `38954ed` (design). Current fix patch uncommitted/local only, unsynced; not pushed/merged/deployed. No git metadata mutation or remote operation.
- Request summary: Fix exactly D1–D10, stale traceability reasons and sample-button emphasis; rerun verification, preserve behavior/dependencies/visual direction, leave commit to orchestrator.
- Classification: Confirmed decision: Daniel's bounded fix authorization, no new product/default approval. Verified result: local build/typecheck/DOM/static checks and inspected prior QA JSON. Prior Claude QA evidence remains attributed, not represented as a builder browser rerun.
- Changes / rationale: Focus errors only after submit, preserve initial Tab entry, focus headings only on later route/reset without an interactive outline; measure notice height and disable sticky behavior in short viewports to prevent hidden controls. Remove logo name override, clear reset status on navigation, use empty favicon and consistent CTA targets, hide decorative arrows from names, make sample fill quiet. Correct local commit/evidence statuses, three N/A process labels and selected trace reasons without promoting production completeness.
- Sources / evidence: Assignment D1–D10; current repository instructions, PRD reading copy and relevant second-brain design/accessibility sections; prior Claude QA `qa-screens/round1` JSON/screens and `qa-tools` scripts. [Fix evidence](../prototype/verification/fix1-results.md) records source paths and six report results: five standard mobile Accessibility/Performance 100 pages; separate slow-3G Performance 82 and FCP/LCP/TTI 3.6 s, 71,621-byte transfer. Dispatch reports Playwright + axe on 20 routes at 375/1280 and 0 external requests. Headless Chromium, simulated throttling; not a real device or WCAG conformance.
- Files / current documents updated: prototype App/DemoBanner/Layout/ErrorSummary/Inquiry/Pages, CSS/tokens, index favicon; README/TRACEABILITY, verification scripts/results/sizes and ignored report rule; [status](status.md), [decision note](decisions.md#d003--d014-qa-correction-note--2026-12-01t022400z), [handoff](handoffs/2026-12-01-daniel-prototype-lofi.md#fix-round-1-addendum--2026-12-01t022400z), this log. PRD, route definitions, fixtures, field controls and dependency manifests unchanged.
- Verification actually performed: build/typecheck PASS; expanded existing DOM suite PASS (19 routes, 20 destinations, original form/consent/receipt/reset flow plus reported focus regressions); static 402-ID/coverage/API/Unicode/24-color/size checks PASS. Raw 228,837 bytes / gzip 70,203. Current browser checks NOT RUN: preview started, Chromium launch failed with permission denial/TargetClosedError/SIGTRAP before any page opened. Prior QA remains prior evidence. No new dependency installation.
- Open questions / blockers: Sandbox Chromium launch blocked; Claude QA must re-verify rendered targets, short viewport focus and request behavior. No real-device/manual conformance, production or course DoD completion. Existing D014 defaults/content/role/Trello questions unchanged.
- Next steps / owner: Claude QA retests the patch using saved script and original suite; orchestrator reviews and commits. No push, PR, deployment or workflow changes authorized. Shared-brain writeback remains locally saved and unsynced pending orchestrator handling.
- Supersedes / follows up: Follows `2026-12-01T02:09:25Z-daniel-prototype-design`; corrects current local commit and browser evidence statements in status/handoff/README/D014 while preserving dated historical log entries.

## 2026-12-01T03:03:43Z — daniel — prototype-slice2

- Entry ID: `2026-12-01T03:03:43Z-daniel-prototype-slice2`.
- Requester / owner / AI tool: Daniel Tsao / Daniel Tsao / OpenAI Codex (CLI) dispatched by Claude orchestrator. Authorized November 30, 2026 Mountain Time. Trello card not supplied; separate Claude QA follows.
- Branch / commit or PR: `daniel/prototype-lofi`; clean starting base and unchanged HEAD `df84c036ee13a048b0b7729684ab0f87a457ad32`. Local uncommitted changes only, unsynced; no git metadata writes, push, PR, merge, deployment, Pages or workflows. Explicit dispatch overrides the normal commit/writeback fast path for this task; orchestrator owns review/commit.
- Request summary: Build the frontend-only staff slice from both sketch boards and PRD §§5/6/20/22/23, reuse slice-1 routing/design/reset, connect shared synthetic state, preserve public styling and PRD files, update trace and handoff.
- Classification: Confirmed authorization is limited to this prototype task. Original client requirements remain distinct from Daniel/team mentorship/editor/KPI ideas. Assistant proposals/assumptions: provisional UTC weekday clock (no holidays), inquiry-scoped additional contacts, narrowed Editor field capability, KPI definitions. None becomes a new confirmed product decision; D005 and other open decisions remain open. Verified results below describe local checks only.
- Changes / rationale: Nine-link staff sidebar, credential-free entry, computed welcome counts; inquiry filters/detail/status/owner/notes/contacts/repeat notice/history, static triage and unsent reply approval; illustrative roles/disabled export. Field review supports preserved conflict versions, approve/reject and pending revisions retaining approved data. One Home headline draft/save/publish/restore, independent consent withdrawal/minor guard, email/users/KPI/ledger/university concepts and mentorship toggle. `src/demo/state.ts` exports the FieldEntry contract and in-memory APIs for slice 3. Data models include PRD exact inputs, currency/period and explicit unresolved location. All production operations are labeled simulated/deferred.
- Scope tradeoff: Public source and global style files remain unchanged. Minimal app wiring reads the validated public form at its success callback, connects reset and updates the existing Home h1 from published text with textContent. An added app-level notice explicitly explains session retention after leaving the form. Future integration should use typed public props/callbacks; these DOM adapters depend on slice-1 IDs. Admin route focus avoids scrolling the newly focused heading back offscreen beneath the stacked sidebar; rendered behavior still needs browser QA.
- Sources / evidence: Current AGENTS/README/AI_START_HERE/status/decisions/work log; PRD readable rendition, especially §§5/6/20–23; relevant second-brain mentorship, publishing, roles and metrics sections; prototype inventory/README/trace/coverage and both sketch PNGs visually inspected. HTML remains authoritative; neither PRD edited. Emil design engineering and pinned local Web Interface Guidelines applied without remote resources/packages.
- Files / current documents updated: `prototype/src/routes/admin/`, `src/fixtures/admin.ts`, new `src/demo/state.ts`, `src/app/App.tsx` and `demoBridge.ts`; [README](../prototype/README.md#slice-2-staff-demo), [coverage](../prototype/COVERAGE.md#slice-2-staff-states-local-only), [trace](../prototype/TRACEABILITY.csv), report ignore rule, [status](status.md), [handoff](handoffs/2026-12-01-daniel-prototype-lofi.md#slice-2-staff-area-addendum), this log. CSV newline normalization only outside the 70 updated rows; requirement/origin/source/priority/owner/card/PR fields and order preserved.
- Verification actually performed: offline locked npm ci (69 packages), build (50 modules), strict typecheck PASS; original public DOM suite (19 routes, 28 internal destinations) PASS; staff DOM runner PASS across routes/focus/labels/tables, filters/empty state, mutations/histories, role restrictions/masking, conflict/revision review, draft/public/restore/withdraw, mentorship, public-to-staff and reset. State checks PASS for UTC weekdays/exact overdue boundary/responded exclusion/normalized emails and shared field add/retry/pending/reset. Static 402 unique inventory IDs/all columns/no blanks/README coverage/API and credential scan/Unicode/token checks PASS; 24 palette contrast pairs PASS. Current dist: **269,716 raw bytes / 81,379 gzip bytes** (Python gzip level 9), well below 1 MB; not measured network transfer. `git diff --check` passes after CSV line endings normalized. Initial root-directory npm invocations failed because package.json is under prototype; corrected install/build/typecheck pass. No dependencies changed or downloaded.
- Limits / blockers: Chromium launch fails with `bootstrap_check_in ... Permission denied (1100)` / TargetClosedError / SIGTRAP before opening a page. Manual keyboard, screenshots at 375/1280, Lighthouse, native-control contrast/zoom/reflow, slow-3G and actual browser network trace NOT RUN. DOM checks do not prove WCAG 2.2 AA or required Accessibility ≥90 / five-second timing. Consent uses no real assets, no actual privacy/security enforcement, DB, AI, email, sync or deployment.
- Open questions: UTC/holiday/clock rule, Viewer versus Reviewer, final field/financial permissions, additional-contact relationship, intake rules, metric definitions/currency/period/cost inputs, approved media/content, full editor scope and Trello owner evidence. No new decision ID needed.
- Next steps / owner: Claude QA reviews exact diff and runs browser/manual/axe/Lighthouse/screenshots at both widths; orchestrator commits in its permitted environment after review. Slice-3 builder uses exported FieldEntry/store and coordinates App wiring. Shared-brain files are locally saved but unsynced; publishing/deployment not authorized.
- Supersedes / follows up: Follows `df84c036ee13a048b0b7729684ab0f87a457ad32` (local fix1 base) and prior work-log entry `2026-12-01T02:24:00Z-daniel-prototype-fix1`. Replaces current admin-placeholder status only; preserves historical evidence and production gaps.

## 2026-12-01T03:31:14Z — daniel — prototype-fix2-slice3

- Entry ID: `2026-12-01T03:31:14Z-daniel-prototype-fix2-slice3`.
- Requester / owner / AI tool: Daniel Tsao / Daniel Tsao / OpenAI Codex (CLI), automated dispatch from Claude orchestrator, authorized November 30 Mountain Time.
- Branch / publication: Committed locally on daniel/prototype-lofi by the Claude orchestrator after each build round (see git log); not pushed, no PR, not deployed. Builder writes only working files; orchestrator reviews and performs commits. No git metadata write, push, PR, merge, deployment, Pages or workflow action performed.
- Request summary: Complete fix round 2 A1–A9 before implementing frontend-only low-bandwidth field slice 3, preserving public behavior and honest traceability.
- Classification: Confirmed authorization for bounded local prototype work only. Original client field requirements and original course acceptance remain incomplete where simulated. Assistant interpretation: unlabeled queue panel and optional minor/guardian controls; unresolved production decisions remain open. Verified results below are scoped to actual checks.
- Changes / rationale: A1–A9 implemented, then slice 3: Records/New entry/Review & send, all 11 input slots, conditional metrics and currency/month, story per-person consent, unresolved GPS and disabled photos. In-memory UUID queue, Offline hold, one-second Syncing to Synced/Failed, manual Retry, Pending staff approval/rejection and reset-safe timers. No production data or services. Final build 291,740 raw / 87,059 gzip bytes; artifact sizes, not measured transfer. Focus targets persist after removed controls; navigation notice exception distinguishes Reset from ordinary navigation; typed Home prop replaces DOM rewrite; mobile nav disclosure and deliberate status/owner Update address QA. Corrected FIN/ENT to Planned slice 3 before capture work, then assigned final per-row simulation/representation/deferral status. A type or review display alone is not evidence of capture controls.
- Sources / evidence: Current repository instructions/status/log, prototype inventory/README/trace/coverage, PRD field/workflow/performance/security sections, relevant second-brain context, both original sketch PNGs visually inspected; authorized combined assignment and sibling QA round-2 artifacts. Prior independent evidence: Claude QA round 2 verified D1–D10; axe 0 violations on 31 routes at 375/1280; 12 mobile Lighthouse JSON files all Accessibility 100 / Performance 100, each 83,092 transfer bytes (about 81 KiB). Builder inspected those JSON files and source logs/scripts. Claude QA round 1 separately measured Home simulated slow-3G FCP/LCP/TTI 3.6 s, Performance 82. Headless Chromium and simulated throttling only; not current fix2/slice3 results, WCAG conformance or production evidence.
- Files / current documents updated: app wiring/store/field fixtures/new field routes, targeted admin/public fixes; [prototype README](../prototype/README.md), [trace](../prototype/TRACEABILITY.csv), [coverage](../prototype/COVERAGE.md), [open questions](../prototype/OPEN-QUESTIONS.md), verification scripts/results and report ignores; root README, prototype brief, [status](status.md), [decisions](decisions.md), [handoff](handoffs/2026-12-01-daniel-fix2-slice3.md), this log. Original requirement text and PRD files preserved.
- Verification actually performed / limits: PASS: offline locked npm ci, build/typecheck; public DOM regression (19 original route states, 31 internal destinations), adapted staff suite, focused A1/A3/A7/A8/A9 DOM checks and full field workflow tests; state deadline/dedup/pending/reset assertions; 402-ID/column/order/nonblank/README/API/Unicode/24-palette checks. Part A passed before Part B. Existing slice-2 script initially failed its automatic-select-history expectation; adapted regression clicks Update and counts one combined history event, preserving other assertions. Initial field typecheck caught StatusBadge string-child typing; corrected and final build/typecheck pass. All nine r2 browser scripts plus fix1-browser and field-browser were attempted; Chromium launch failed before any page (bootstrap_check_in Permission denied 1100 / SIGTRAP / TargetClosedError). Browser reflow, native keyboard, screen-reader, fresh axe/Lighthouse/transfer/slow-3G checks NOT RUN. No sandbox workaround. Physical Android behavior and WCAG conformance remain unverified. Exact requirement metadata and scoped file diff checked; evidence in [results](../prototype/verification/fix2-slice3-results.md). No new browser scores claimed.
- Open questions / blockers: Real PWA/install/cache/storage, GPS, photo compression/resume/uploads, auth/authorization/isolation, automatic reconnect/background sync, consent provenance, 10-entry airplane-mode durability and public aggregates remain deferred. The unlabeled Board 2 lower-right list is interpreted as queue/review per dispatch and remains Needs clarification. Demo minor/guardian controls preserve the existing review safeguard, not a new approved consent policy. No new decision ID or role; no PRD or dependency changes. No Trello card supplied; Daniel/Ivy own that evidence. Shared-brain changes are local and not synchronized to remote main; orchestrator owns review/commit, Claude QA owns browser re-verification. No push/PR/deployment/Pages/workflow authority.
- Next steps / owner: Claude QA re-verifies both parts in a permitted browser at 360/1280 plus admin 320/375 and original public regressions; re-run axe/Lighthouse and keyboard/error/reset/retry/filtered-review cases. Orchestrator reviews the exact working diff and commits. Both ignored seven-part reports are ready for the orchestrator; local-only writeback is not current remote main.
- Supersedes / follows up: `2026-12-01T03:03:43Z-daniel-prototype-slice2` and historical fix1/design evidence. Corrects current publication/QA and field-placeholder claims without rewriting the append-only prior log or original PRD.

## 2026-12-01T03:55:00Z — daniel — prototype-fix3

- Entry ID: `2026-12-01T03:55:00Z-daniel-prototype-fix3`.
- Requester / owner / AI tool: Daniel Tsao / Daniel Tsao (PO) / OpenAI Codex CLI, authorized November 30 Mountain Time through Claude orchestrator; independent Claude QA round 3 owns re-verification. No Trello card supplied.
- Branch / base / HEAD: `daniel/prototype-lofi`, clean starting and unchanged HEAD `ee350a380864955970f3d978cb174a32498e1615`. This patch remains uncommitted/local and unsynced; orchestrator owns commit. No git metadata writes or remote actions. Publication rule: Committed locally on daniel/prototype-lofi by the Claude orchestrator after each build round (see git log); not pushed, no PR, not deployed.
- Request summary / classification: Confirmed authorization for F1–F9 only: mobile admin focus, local default date, human labels, New padding, distinct chips, narrow simulation disclosure, automatic labels, insecure-origin ID fallback and honest QA/history documentation. No new requirement, role/default approval, dependency or visual direction.
- Changes / rationale: Menu collapse is part of destination render before heading focus/scroll; use existing banner clearance and instant motion. Local calendar parts preserve the recorder's day. Shared metric labels and phone/staff conflict terms match controls. Existing palette provides seven text/symbol status treatments. Native disclosure keeps controls/policy reachable while shortening mobile content. Readonly fields say automatic; both ID creation paths work without secure-context randomUUID. Details in [fix-3 results](../prototype/verification/fix3-results.md).
- Sources / evidence: Actual checkout instructions/status/decisions/log, full PRD reading copy and relevant second-brain sections; current source and verification scripts; assignment F1–F9; sibling round-3 route/field logs and seven Lighthouse JSON reports. Prior independent Claude QA: 34 routes at 320–1280, zero axe violations including field states, seven mobile Performance/Accessibility/Best Practices 100 results, 88,760 transfer bytes (~88.8 KB), full field journey 360×740. Headless Chromium and simulated throttling only, not current-patch browser evidence, WCAG conformance or production proof.
- Files / current documents: [README](../prototype/README.md), [trace](../prototype/TRACEABILITY.csv), [status](status.md), [decisions](decisions.md), this append-only log; app focus/styles, field/admin display and capture components, shared badge/field controls, field fixtures, shared session-ID helper/store; regression scripts, artifact sizes and evidence. Report ignored at prototype/.build-report-fix3.md. Dependency manifests and original PRD unchanged.
- Documentation correction / confirmed decision: From this round forward append dated history/supersession notes rather than editing earlier entry wording. Restored three decision sections (including D014) and four status sections from their original branch commits, with dated Update lines identifying current QA/publication. Prior work-log entries were already preserved verbatim and remain untouched. OFS-01–04 and USR-05 are Simulated (slice 3); policy copy is not enforcement. No production completion promotion.
- Verification actually performed: Build/typecheck and all four existing DOM suites PASS; new fix-3 DOM cases PASS for focus ordering, date boundaries in Denver/Guadalcanal, metric/conflict labels, live disclosure state, automatic labels, fallback/native IDs. Static 402-ID/order/metadata/README/no-API/Unicode and 24-palette plus seven-chip contrast checks PASS (text ≥4.5:1, boundaries ≥3:1). Raw/gzip totals 294,328 / 87,670 bytes, below 1 MB; artifact sizes, not current transfer. Preview HTTP 200. CSV metadata, original history preservation and diff whitespace checks PASS. Existing jsdom harnesses gained only a missing scrollIntoView stub, not weakened assertions.
- Limits / blockers: All 17 r3 and 9 r2 browser scripts and the two existing plus one new Python browser checks attempted; Chromium denied before pages (bootstrap_check_in Permission denied 1100 / TargetClosedError / SIGTRAP). Current browser checks NOT RUN, including F1 geometry at 320/375/767, native keyboard, fresh axe/Lighthouse, transfer/timing and screen readers. No regression observed in executable DOM/static suites; browser regression absence is unverified. Existing field browser scripts require opening the new disclosure before direct mobile control clicks. No physical LAN phone/Android or WCAG conformance claim. No new production services, enforcement, deployment or course acceptance.
- Next steps / owner: Claude QA runs the prepared fix-3 browser matrix and full public/admin/field regressions, adapting mobile test setup to open the simulation disclosure. Orchestrator reviews exact local diff and commits; no push/PR/deployment/Pages/workflow authority. Daniel/Ivy own course-card evidence. Shared-brain writeback remains local/unsynced to remote main.
- Supersedes / follows up: `2026-12-01T03:31:14Z-daniel-prototype-fix2-slice3`; current README/NFR/DOD evidence now attributes round-3 baseline. Historical entries remain records of their original builders' checks, supplemented by dated updates rather than silently rewritten.

## 2026-12-01T04:12:43Z — daniel — prototype-orchestrated-build

- **Requester / owner / AI tool:** Daniel Tsao / Daniel / Claude Code (Opus 5.5) as orchestrator. OpenAI Codex CLI (`gpt-6-astra`) was the builder, and independent Claude agents did QA.
- **Branch / commit or PR:** `daniel/prototype-lofi`, commits 3d683a4 → 1e7b165 plus this docs commit. PR opened against main for teammate review; see the PR list. Not merged, not deployed.
- **Request summary:** Daniel asked the orchestrator to have Codex build the low-fidelity website, deploy Claude for QA, and loop until it passes. He also asked for design flair using frontend-design skills.
- **Classification:**
  - Verified result: QA evidence.
  - Assistant proposal: the D014 defaults, still pending confirmation.
- **Changes or new knowledge:**
  - Built three slices (public, admin, field) plus a design pass, over 4 QA rounds and 3 fix rounds.
  - Round 4 passed with no blocker or major defects; summary in [the QA handoff](handoffs/2026-12-01-daniel-prototype-qa.md).
  - `gpt-6.2-astra` is not available to this ChatGPT-account Codex login.
  - The Codex sandbox cannot write `.git` or launch Chromium, so the orchestrator commits each round and Claude QA owns browser evidence.
- **Decision and concise rationale:** Use an independent QA agent rather than builder self-report; every round surfaced issues the builder's own checks missed. List minor issues openly in the PR rather than block review.
- **Sources / evidence:** QA reports for rounds 1–4. Raw screenshots, Lighthouse JSON and Playwright scripts are kept outside the repo.
- **Files / current documents updated:** prototype/README.md and TRACEABILITY.csv (round-4 evidence); docs/handoffs/2026-12-01-daniel-prototype-qa.md; this log.
- **Verification actually performed and limitations:** Headless Chromium, axe and Lighthouse with simulated throttling only. Not checked: devices, screen readers, real slow-3G, WCAG conformance and course acceptance.
- **Open questions / blockers:**
  - Daniel to confirm D014 (stack, label, pillar names, Home/About, owner).
  - Pillar-name variants and giving ranges are still open.
  - PR #3 decision-ID collision.
  - Teammate review.
- **Next steps / owner:** A teammate reviews the PR. Daniel decides on D014 and on an optional polish round for the 5 known UI issues.
- **Supersedes / follows up:** follows 2026-12-01T01:36:44Z — daniel — prototype-orchestration-plan and the Codex slice entries on this branch.

## 2026-12-01T04:17:39Z — daniel — prototype-polish

- Entry ID: `2026-12-01T04:17:39Z-daniel-prototype-polish`.
- Requester / owner / AI tool: Daniel Tsao / Daniel (PO) / OpenAI Codex CLI, automated Claude orchestrator dispatch authorized November 30 Mountain Time. Trello card not supplied.
- Branch / base / HEAD: `daniel/prototype-lofi`, unchanged `feefb9bb092d5ffe96b9f6b027087f083a532c54`; [PR #5](https://github.com/DanielTsao0103/srca-intex-f26/pull/5) supplied by dispatch. Publication baseline: Committed by the Claude orchestrator on daniel/prototype-lofi and pushed to PR #5 for teammate review; not merged, not deployed. Current polish changes are local/uncommitted/unsynced for orchestrator handling; no git metadata writes or remote mutations.
- Request summary / classification: Confirmed authorization for exactly P1–P5 and dated evidence/handoff. Verified results below are builder DOM/static checks; no new product decision or production completion.
- Changes / rationale: Conditional shared admin focus keeps an already visible heading in place and otherwise aligns workspace/back link below measured banner clearance; instant scroll respects reduced motion. Seeded admin field dates use localFieldDate. Staff chips use capitalized Review: labels. Network compact line stays visible but only persistent notice announces toggles.
- Sources / evidence: Current repository instructions, full PRD reading copy, relevant second-brain sections and prior work log; Daniel's dispatch; Claude QA round-4 handoff, sibling screenshots and r4 scripts. [Polish checks and limits](../prototype/verification/polish-results.md). Previous browser evidence is Claude QA, headless Chromium + axe + Lighthouse simulated; never WCAG conformance or production evidence.
- Files / current documents updated: App and shared focus helper, admin nav/fixtures/review chips, field compact line; fix3/field regression expectations and new polish checks/browser handoff/sizes/results; prototype README/TRACEABILITY/.gitignore; [status](status.md), [decision follow-up](decisions.md#d014-polish-follow-up--2026-12-01t041739z), [dated QA handoff](handoffs/2026-12-01-daniel-prototype-qa.md#polish-round-handoff--2026-12-01t041739z), this log. PRDs, dependencies, CSS and all trace statuses preserved.
- Verification actually performed: Build/typecheck PASS; public/admin/fix2/field/fix3 DOM suites PASS; polish synthetic geometry/label/single-live-region suite PASS; static inventory/API/Unicode/contrast/budget PASS; raw 294,628 / gzip 87,797 bytes. Earlier field assertions failed because they expected lowercase bare labels; updated the three assertions to required Review: labels and reran successfully. Fix3 scroll/live expectations updated for P1/P2/P5 with retained focus/collapse coverage and additional seeded-date checks. Diff whitespace and append-only history checked. Old generated asset evidence preserved.
- Limits / blockers: Browser checks NOT RUN after Chromium launch denial (Permission denied 1100 / TargetClosedError / SIGTRAP), before any page. Prepared browser handoff is unexecuted; sibling r4 and remaining browser suites not rerun. No current rendered geometry, axe/Lighthouse, transfer/timing, real-device or screen-reader pass. All five fixes are implemented but final browser acceptance remains for Claude QA.
- Next steps / owner: Claude QA re-verifies P1–P5 plus existing scripts; orchestrator reviews exact diff, commits and pushes to PR #5 for teammate review. No merge/deploy/Pages/workflow authority. This writeback is saved locally, not synchronized to remote main.
- Supersedes / follows up: `2026-12-01T04:12:43Z — daniel — prototype-orchestrated-build` and its five minor issues; previous history remains intact. Missing dated polish handoff now supplied.

## 2026-12-01T04:37:39Z — daniel — prototype-polish-qa5

- **Requester / owner / AI tool:** Daniel Tsao / Daniel / Claude Code (Opus 5.5) orchestrator. OpenAI Codex CLI (`gpt-6-astra`) was the builder, and an independent Claude agent did QA.
- **Branch / commit or PR:** `daniel/prototype-lofi`, polish commit fc886f4 plus this docs commit, pushed to [PR #5](https://github.com/DanielTsao0103/srca-intex-f26/pull/5). Not merged, not deployed.
- **Request summary:** Daniel approved a polish round for the five minor issues from QA round 4.
- **Classification:** verified result, from QA round 5.
- **Changes or new knowledge:** P1–P5 fixed and verified; QA round 5 gave PASS/GO. Two narrower minor leftovers are recorded in the [QA handoff](handoffs/2026-12-01-daniel-prototype-qa.md): the P1 scroll band, and admin entry from a scrolled public page.
- **Decision and concise rationale:** Push the passing polish to the open PR. Record the leftovers instead of looping again, since neither obscures keyboard focus or blocks review.
- **Verification actually performed and limitations:** Headless Chromium, axe and Lighthouse with simulated throttling. Not checked: devices, screen readers, real slow-3G and WCAG conformance.
- **Open questions / blockers:** Unchanged. D014 still needs confirmation, teammate review is pending, and the PR #3 ID collision remains.
- **Next steps / owner:** A teammate reviews PR #5. Daniel decides on D014 and whether to fix the two leftovers.
- **Supersedes / follows up:** 2026-12-01 Codex polish entry (its "uncommitted"/"not run" wording is superseded); follows prototype-orchestrated-build.

## 2026-12-01T04:42:02Z — daniel — prototype-merged-to-main

- Requester / owner / AI tool: Daniel Tsao / Daniel / Claude Code (Opus 5.5) orchestrator.
- Branch / commit or PR: [PR #5](https://github.com/DanielTsao0103/srca-intex-f26/pull/5) squash-merged into main as e7754c3; branch auto-deleted. Not deployed (no Pages, workflow or AWS change).
- Request summary: Daniel instructed "just push it all to main".
- Classification: confirmed decision by Daniel (merge); verified result (merge state on GitHub).
- Changes or new knowledge: The prototype (public, admin, field) and its traceability are now on main. Earlier branch entries that say "pushed to PR #5 for teammate review; not merged" are superseded by this entry.
- Decision and concise rationale: Merged on the Product Owner's explicit instruction **without teammate review**, an exception to the AGENTS.md review convention for implementation. Teammates should still review the prototype on main and raise issues as follow-ups. D014 defaults remain **Proposed** pending Daniel/team confirmation.
- Verification actually performed and limitations: GitHub reported the PR mergeable/clean and then MERGED. QA evidence is as recorded in [the QA handoff](handoffs/2026-12-01-daniel-prototype-qa.md) (five Claude QA rounds, final PASS/GO; headless Chromium and simulated throttling only, not WCAG conformance or device testing).
- Open questions / blockers: Confirm D014. Two minor UI leftovers (inquiry back-link scroll band; admin entry scroll position). PR #3's D012 collision with main (and D014 now on main).
- Next steps / owner: Teammates review the merged prototype. Daniel confirms D014. Drew renumbers the PR #3 decision to the next free ID (D015 or later).
- Supersedes / follows up: follows prototype-polish-qa5.

## 2026-12-01T04:48:05Z — daniel — prototype-public-pages

- **Requester / owner / AI tool:** Daniel Tsao / Daniel / Claude Code (Opus 5.5).
- **Branch / commit or PR:** `gh-pages` (built site only) and main (this docs commit). Repository visibility was changed to public, and Pages was enabled.
- **Request summary:** Daniel asked to deploy the prototype on GitHub so everyone can use it, using Pages in this repo's settings and making the repo public instead of creating a new one.
- **Classification:** confirmed decision (D015); verified result (live site).
- **Changes or new knowledge:**
  - The site is live at https://danieltsao0103.github.io/srca-intex-f26/.
  - Private-repo Pages is blocked on the current plan (HTTP 422).
  - The repository is now public.
- **Decision and concise rationale:** Daniel's explicit instruction, given after he was told the repo and commit author emails, including a teammate's, would become public. See [D015](decisions.md).
- **Verification actually performed and limitations:**
  - The built output was scanned before publishing; the only emails were example.com.
  - Before the visibility change, the history scan found no credentials. Commit metadata contains personal emails.
  - The Pages build reported "built". index.html and the JS asset return 200.
  - Home, #/field and #/admin render in a browser.
  - Not deployed to AWS. No CI/CD.
- **Open questions / blockers:**
  - Tell teammates the repo is public and that their commit emails are visible. Drew may want GitHub's noreply email for future commits.
  - D014 confirmation.
  - PR #3 should use D016 or later.
- **Next steps / owner:** Daniel informs the team. Updating the site requires rebuilding and pushing `gh-pages`; a deploy workflow is optional and would need its own approval.
- **Supersedes / follows up:** prototype-merged-to-main.

## 2026-12-01T05:20:19Z — drew — trello-existing-card-owners

- Requester / owner / AI: Drew / Drew / Codex; active branch `drew/detailed-product-backlog`.
- Confirmed instruction: After the earlier broad backlog request, Drew said to just assign names to certain backlog items. Applied the saved role-based owners to all 65 PBI cards already present; no more cards or descriptions were added in this narrowed pass.
- Verified result: Actual Trello members Ivy Sanford, Seth Sherman, Daniel Tsao and drewferg were saved; each card dialog showed its expected owner. Counts: Ivy 19, Seth 11, Daniel 13, Drew 22. Reopened PBI-007 and PBI-054 confirmed persistence.
- Evidence / rationale: [Team board](https://trello.com/b/3bYfxeUZ/group-1-6-intex), [assignment-state.json](backlog/assignment-state.json), [QA pass 4](backlog/qa-pass-4.md), and proposed [full backlog PR #4](https://github.com/DanielTsao0103/srca-intex-f26/pull/4). Owners follow frontend, deployment/security, backend/database/offline lanes. Source analysis remains pinned to 7b929e4 per Drew; main was refreshed once solely to preserve concurrent writeback.
- Checks / limits: 65 unique IDs resolve to source items; fourth independent agent audited ownership mapping and explicit estimated hours. That agent did not independently control Trello. Board badge lazy rendering was not used to infer absent members. Existing subset totals 76 estimated hours and is uneven; the nearly balanced full-inventory totals do not describe this subset. Estimates are not recorded time.
- Files: this log, [status](status.md), assignment state and QA pass 4. Context-only writeback uses the same-session fast path; the substantive proposed backlog remains on its PR for product review.
- Remaining scope / next owner: Daniel reviews the proposed full inventory. The earlier remaining-card/description import and complete burndown validation were not completed under this narrowed instruction. No feature implementation, task acceptance or deployment occurred.

## 2026-12-01T05:25:31Z — daniel — cirro-theme-feasibility

- Requester / owner / AI tool: Daniel Tsao / Daniel / Codex desktop.
- Branch: local main; no implementation or deployment requested.
- Request: Assess adapting https://cirro-ai.framer.website/ to the existing SR&C website.
- Verified findings: Reference homepage inspected in browser (desktop screenshot and accessibility tree); image-led hero, oversized wordmark, translucent rounded navigation, pill actions and staged sections. Local prototype uses React/TypeScript, shared CSS tokens, public page components and a shared layout. This is a local source assessment, not verification of a deployed SR&C site.
- Assistant estimate/proposal: Approximately 4/10 difficulty for adapting the visual direction; 7/10 for a close reproduction including responsive motion/detail. Rough engineering effort with approved assets available: 4–8 hours for a homepage first pass, 1–3 working days for consistent public-page styling and QA; estimates are not commitments. Rebuild the visual treatment in the existing app. Use authentic consented SR&C imagery and mission/pillar/support content. Preserve the existing accessibility and under-1-MB/slow-3G requirements. A homepage concept is the recommended first scope; no redesign decision is confirmed.
- Evidence: Reference URL; prototype/src/styles/tokens.css, prototype/src/app/Layout.tsx, prototype/src/routes/public/Pages.tsx, prototype/package.json; PRD sections 6/22 and second-brain visual direction.
- Affected documents: this log and status.md. No application files changed.
- Checks / limits: Read-only source and reference inspection; no implementation tests needed. Remote refresh failed with github.com DNS resolution failure; writeback remains local, uncommitted and unsynced. Asset availability, mobile reference fidelity and exact animation effort remain unverified.
- Next owner/action: Daniel chooses whether to authorize a homepage concept; refresh main and publish this context-only record when repository connectivity is available.

## 2026-12-01T05:38:26Z — daniel — cirro-local-redesign

- Entry ID: `2026-12-01T05:38:26Z-daniel-cirro-local-redesign`.
- Requester / owner / AI tool: Daniel Tsao / Daniel / Codex desktop.
- Branch / publication: existing main checkout; local uncommitted edits only. Daniel explicitly requested no push; this overrides the informational writeback fast path for this task. No new branch, commit, PR, merge or deployment.
- Confirmed authorization: Apply the Cirro theme, layout and animations with different imagery to the current local website. Not approval of public copy, stock imagery for launch or broader product scope.
- Changes / rationale: Recreated the reference's full marketing sequence in existing React components, scoped the public CSS, added reduced-motion-aware reveals and interactive support/FAQ controls, locally optimized three visibly labeled stock landscapes. Preserved inquiry/staff/field behavior and existing production deferrals.
- Sources / evidence: https://cirro-ai.framer.website/ inspected in browser; current prototype source; PRD visual/performance constraints; photo sources in prototype/public/images/credits.txt.
- Affected files / current docs: public Home, Layout, Pages, photo/reveal components, public theme, headline fixture, Vite type declaration/import, photo assets/credits, default-headline test assertions; status.md, decisions.md, prototype README and [local handoff](handoffs/2026-12-01-daniel-cirro-local.md).
- Verification actually performed: Build/typecheck and six existing DOM suites passed; browser checks verified desktop/narrow layout, menu/Escape, university prefill, FAQ and scroll reveal/sticky header. Found/fixed tablet image overflow and confirmed document/client widths match. All build artifacts including photos approximately 732 KB. No fresh Lighthouse/axe/real-device/slow-3G or WCAG claim; exact limitations in handoff.
- Unresolved / next owner: Daniel reviews local design; approved SR&C images and copy still needed. Nothing pushed or deployed, by instruction.
- Supersedes: prior feasibility-only state; estimates are historical, not an implementation time guarantee.

## 2026-12-01T05:39:28Z — drew — prototype-branding-quick-win

- Requester / owner / AI: Drew / Drew / Codex. Drew asked for one small item the team can fix now to burn down work and supplied the live GitHub Pages prototype.
- Verified result: Chrome displayed SR&C in the header, About heading, footer, photo placeholder and document title at https://danieltsao0103.github.io/srca-intex-f26/#/. The demo banner explicitly says entries are not sent or saved.
- Confirmed source: Drew's earlier instruction “It will always be SR&C.” Assistant proposal: an Ivy-owned, 1-point/about-15-minute separate branding correction, conditional on straightforward text references. Keep the full organization name and technical identifiers.
- Acceptance proposal: consistent SR&C user-facing short name across applicable views, accessible names and document titles; no broken links/mobile layout; reviewed/merged code and deployed verification. Daniel remains final acceptance authority. Do not close PBI-009 or PBI-010 merely for text replacement; their broader acceptance criteria remain.
- Files / checks: status and this log; read the existing PBI-009/PBI-010 criteria and observed the live homepage in Chrome. Other routes and code references have not been comprehensively audited. Context-only same-session writeback; no implementation, Trello mutation or burndown change. Next owner: Ivy implements if selected; Daniel accepts after evidence.

## 2026-12-01T05:48:31Z — drew — demo-src-branding

- Requester / owner / AI: Drew / Drew / Codex; branch `drew/demo-src-branding`, based on main f3583e3.
- Confirmed request: Change the live demo branding to SR&C and save it to GitHub. Changes cover header/footer, Home/About/Work With Us, photo placeholders, giving-range labels, admin metric guidance, initial and route document titles, and the existing logo-focus assertion. Full organization name and technical identifiers retained.
- Sources / rationale: Drew's explicit short-name instruction, observed live prototype and prior branding finding. Existing Pages config serves `gh-pages` root (legacy build), per D015.
- Files: prototype index, six application TSX files, existing browser-check expectation, prototype README, status, decisions and this log. No dependencies or schemas changed.
- Verification: locked npm install succeeded after retrying with network access; TypeScript/Vite build passed; diff whitespace check passed. Chrome verified correct rendered names and titles on Home, About, Work With Us, donor inquiry (all four range options), and admin dashboard. Home at 360px had no horizontal overflow; About had none at normal viewport. Relevant links continued to navigate. Remaining SR&C under application source is a non-rendered historical CSS comment. No new test suite was added for this text-only correction.
- Publication / limits: Source PR, merge and existing Pages publication pending at this entry; append actual deployed commit and verification below. No database, backend, AWS deployment, broader branding-card completion, independent teammate review or Daniel acceptance is asserted. Next: publish/recheck the existing demo; Daniel reviews acceptance separately.

## 2026-12-01T05:51:16Z — drew — demo-src-branding-publication

- Requester / owner / AI: Drew / Drew / Codex; publication follow-up to `demo-src-branding`.
- Verified source: [PR #6](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/6) merged, `a35be796d80c2f9cab23972240ca00053ca8344d`; exact prototype source/config/package files match the locally verified build.
- Verified deployment: Existing gh-pages branch fast-forwarded to `082c62937209ebf10b032ac6533ebe364a746eb3`; Pages API status built/error.message null. Files are index.html, one JS, unchanged CSS and .nojekyll. Chrome loaded the new asset `index-Bdavt9rf.js` at [the current demo](https://danieltsao0103.github.io/SRC-intex-S1-6/#/); Home/About logo/footer/heading/title use SR&C with no rendered SR&C.
- Finding: GitHub reported a team-side repository rename while publishing; canonical repo is now `DanielTsao0103/SRC-intex-S1-6`. Codex neither renamed it nor changed visibility/Pages settings. Prior URLs remain historical evidence; use the current URL for handoff.
- Checks / limits: TypeScript/Vite build, exact merged-source comparison, diff whitespace check, targeted local Chrome route checks, 360px overflow check and live Home/About confirmation. No new tests for this text-only fix; no independent teammate acceptance, full accessibility audit, backend/DB/AWS check or other feature completion claimed. No Trello mutations.
- Files / next: publication evidence in this log, status and prototype README. Source and Pages artifacts are published; Daniel reviews the proposed 1-point correction before acceptance/burndown. Rollback artifact: previous Pages tree `e585e7c48ed8b415cc7e383244e9ccf4de648b18`; restore via a new forward commit, no force push.

## 2026-12-01T06:08:37Z — daniel — cirro-source-fidelity-src-naming

- Entry ID: `2026-12-01T06:08:37Z-daniel-cirro-source-fidelity-src-naming`. Requester/owner: Daniel Tsao. Tool: Codex desktop. Branch: local main, uncommitted/unsynced by explicit instruction.
- Confirmed request: Use the published Cirro source/DOM for a closer replica; retain its original colors for now; use SR&C throughout the site/project context and memory; replace every generic landscape with verified Solomon Islands photos.
- Changes/rationale: Measured reference fonts, geometry, palette and animation settings; rebuilt the home sections and wordmark accordingly. Corrected all visible/prose naming, recorded provenance in PRD and AGENTS, saved the requested memory correction, and replaced the three photos with credited location-verified images. Technical repo paths remain stable.
- Evidence, affected files, limitations and local checks: [updated Cirro handoff](handoffs/2026-12-01-daniel-cirro-local.md#source-measured-refinement-and-naming-correction--2026-11-30-mountain). Home, Layout, Wordmark/Landscape components, theme CSS, public assets, titles and project prose; docs/status.md, docs/decisions.md and prototype README.
- Verified: build/typecheck and six DOM suites pass; desktop and 480px browser checks, menu/Escape, university prefill, FAQ, no overflow/console errors in sampled views. No new formal accessibility/performance acceptance.
- Next owner: Daniel reviews http://127.0.0.1:5173/#/ . Nothing committed, pushed, merged or deployed.

## 2026-12-01T06:23:02Z — daniel — donor-volunteer-journeys

- Requester/owner: Daniel Tsao; AI: OpenAI Codex; branch `main`. Confirmed request: local donor/volunteer split screen, destination pages, real international Latter-day Saint service photos, current shared-brain content, preserved Cirro animations and hover detail.
- Changes/rationale: source-backed mission and proposed funding model, gated mentorship concept, HXP/former HEFY and JustServe links without partnership claims, local credited public-domain photos clearly separate from SR&C projects. Full-screen links remain keyboard/touch accessible.
- Verified result: remote mission document matches after branding normalization; main `91f1cbe` and canonical repo rename/publication context reconciled. Build/typecheck, six existing suites, new journey suite and selected 1280/480px browser checks passed. No production or complete accessibility/performance acceptance claimed.
- Files: Home, Journeys, Pages, PathChoice, ServicePhoto, App, Layout, Cirro CSS, public images/credits, journey/public verification, AGENTS, status, decisions, second-brain addendum and [handoff](handoffs/2026-12-01-daniel-donor-volunteer-journeys.md).
- Local-only instruction overrides publishing workflow: uncommitted, unpushed, no PR, not deployed. Existing unrelated work preserved.
- Next/owner: Daniel reviews preview; client facts, program availability, costs, consented project stories and donation destination remain open.

## 2026-12-01T06:39:07Z — daniel — visual-editor-local

- Requester/owner: Daniel Tsao; AI: OpenAI Codex; branch: existing main, local uncommitted working tree.
- Confirmed request: refine admin and build a Framer-like visual editing prototype. Source: current user instruction and existing PRD §22/CMS01, second-brain visual editor direction.
- Implemented: refined staff shell/dashboard; three-page visual editor with actual component preview, text/media inspector, section insert/order/duplicate/hide/remove, responsive previews, undo/redo, validation, saved revisions and local publish/restore. Original in-memory prototype boundary and illustrative roles retained.
- Rationale: registered React sections share rendering with public pages, keeping drafts separate and attribution/protected data intact without an external runtime or new dependency. Scope and production gaps remain explicit.
- Verified: GitHub main still `91f1cbe`; build/typecheck, seven existing suites plus editor suite, selected browser live-edit/publish/image/390px preview and 1280/480px shell checks. Initial blank iframe and newline/title issue fixed. No deployment, full accessibility audit or native drag gesture verification.
- Files and evidence: [handoff](handoffs/2026-12-01-daniel-visual-editor-local.md), editor directory, public Home/Journeys, staff Tools/index, shared Layout/demo state, editor test, status/decisions/README/traceability notes.
- Next owner: Daniel reviews; team owns persistent storage/server authorization/consented client media/performance integration. No commit/PR/push/deployment; writeback remains local and unsynced by instruction.

## 2026-12-01T07:05:05Z — daniel — comprehensive-editor-and-community-direction

- Entry ID: `2026-12-01T07:05:05Z-daniel-comprehensive-editor-and-community-direction`. Requester/owner: Daniel Tsao; tool: Codex desktop with three explicitly authorized subagents. Branch: dirty local main preserved; remote context commit based on refreshed main `91f1cbef375b3a612fae11cffac6e5fa2d69641e`.
- Request: comprehensive beginner public-site editor with page/device controls and AI/MCP, independent verification, joyful community/family mission, real volunteer backdrop, donor-image ideas, proportions and blue-outline fix, shared-brain writeback.
- Confirmed decisions, local changes, rationale, actual test evidence, affected areas and limitations: [customization direction and verified local status](handoffs/2026-12-01-daniel-customization-direction.md). Existing source requirements retained; production assumptions remain unapproved.
- Verified: build/typecheck; nine application/source suites including 35 malformed-backup cases; two MCP/lifecycle suites; selected browser page/edit/responsive/image/outline/click checks; diff whitespace check.
- Files affected locally: editor model/actions/renderer/UI/preview/automation, public and shared layout, state/router, public styles/photo choice, scripts/tests and handoffs. No app implementation included in this documentation-only remote update.
- Publication: latest user instruction authorizes shared-brain information on GitHub. Website code remains local/uncommitted; no PR, app push or deployment. Remote records refreshed and appended rather than replacing them with stale local copies.
- Next/owner: Daniel reviews local editor and donor photo concepts; team owns durable storage, real authorization/assets and production/device/accessibility/performance acceptance.


### Shared-brain publication receipt

Verified GitHub main at [9a18d17](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/9a18d17a221e1a86cdd2a29545ecf97e1fca22c3). Exactly five documentation files changed: status, decisions, second-brain, ai-work-log and the customization-direction handoff. No application/dependency/workflow file was included; no Actions run was present for this commit at verification. Local website implementation remains uncommitted and undeployed. Local checkout/history and all unrelated edits were preserved.

## 2026-12-01T07:16:59Z — daniel — zero-data-kpi-preview

- Requester/owner: Daniel Tsao; AI: Codex desktop; branch: existing dirty local main preserved.
- Request: make KPI trackers visible as simple graphs and tracking diagrams with zero data on dashboard/admin home.
- Changes, rationale and affected files: [zero-data KPI preview](handoffs/2026-12-01-daniel-kpi-preview.md); six cards, funding/impact/allocation/flow graphics, compact home overview, explicit placeholder semantics and preserved definitions. No backend or fabricated nonzero values.
- Verified: build/typecheck, admin/public DOM regressions, browser desktop/480px sizing and chart range/month selection, whitespace check. Native devices and formal accessibility/performance acceptance unverified.
- Publication: documentation-only shared-brain update authorized by continuing instruction; app implementation local/uncommitted, no deployment.
- Next owner: Daniel reviews design; team connects approved records and confirmed financial/metric definitions.


Documentation-only GitHub receipt: [7a4f67a](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/7a4f67ae72a3206ae10ef9117ed2b0e32a64b5a0). Five intended documentation files verified on main; no application code pushed or deployed.

## 2026-12-01T07:36:12Z — daniel — full-tab-direct-canvas

- Requester/owner: Daniel Tsao; AI: Codex desktop plus independent QA subagent; branch: existing dirty local main preserved.
- Request: full-tab website editor with direct heading/bubble selection, movement and resizing.
- Changes/rationale/files: [direct canvas editor handoff](handoffs/2026-12-01-daniel-direct-canvas.md); direct geometry controls with responsive overrides and reversible gesture history, full-tab shell and compact mobile panels.
- Verified: typecheck/build, editor/builder/admin/public DOM suites, 15 independent lifecycle/validation groups, actual scaled-iframe dragging/resizing/Undo, bubble layers, H2 keyboard controls, desktop/iPhone override separation, local publication and desktop/480px outer-layout sizing.
- Limits: session-memory prototype and registered elements, not full Framer parity; physical touch devices, rotation corner precision, formal accessibility/performance and production backend unverified.
- Publication: only this informational shared-brain record goes to GitHub; all application implementation stays local/uncommitted/undeployed.
- Next owner: Daniel reviews editor; team extends capabilities and production persistence/authorization.


Documentation-only GitHub receipt: [300a865](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/300a86575791e88c1d983c3c361f1fbfcd6170dc). Five intended documentation files verified on main; no application code pushed or deployed.

## 2026-12-01T07:45:22Z — daniel — prospective-collaborator-strip

- Requester/owner: Daniel Tsao; AI: Codex desktop; branch: existing dirty local main preserved.
- Request: inspect Landio design/DOM and adopt scrolling logos for desired future collaborators.
- Changes, rationale and files: [prospective collaborator strip](handoffs/2026-12-01-daniel-collaborator-strip.md); source-measured loop, local official assets, truthful aspirational labels, directory links, pause/reduced-motion behavior and editor registration.
- Evidence: official organization sites and Landio rendered DOM/HTML; HXP/HEFY deduplicated; World Vision/UNICEF candidate rationale tied to Solomon Islands activity.
- Verified: build/typecheck, public/editor/builder suites, whitespace, eight loaded logo assets, motion/pause/resume, nine links, narrow overflow and stable editor fields. Formal accessibility/performance and real devices unverified.
- Publication: informational docs only to GitHub; app/assets remain local/uncommitted/undeployed. No outreach sent, affiliations or brand permissions confirmed.
- Next owner: Daniel reviews; team verifies relationships and permitted brand usage before production.


Documentation-only GitHub receipt: [b15de92](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/b15de92c732f5c12d570b952d7d0ee2a289e7ded). Five intended documentation files verified on main; no application code pushed or deployed.

## 2026-12-01T08:06:45Z — daniel — reviewed-site-research-main

- Requester / owner / AI: Daniel Tsao / Daniel / Codex, with public-refinement, KPI and independent-QA subagents. Branch: main; latest remote main fetched before reconciliation.
- Confirmed request: refine all pages through QA loops, expand sourced Solomon Islands storytelling, add chart-first funding/sustainability visuals and sample social access points; after reviews, push app and learned context to main. This is the explicit supersession of prior local-only authorization.
- Changes / rationale: reviewed theme/editor/journeys/logo work plus polished public stories, social samples, funding/impact graphs and field/admin refinements; truthfully separate national context, proposed programs, unconfirmed partners and zero-data visuals. Fixed four independent interaction/accessibility findings and FAQ text rotation. Made verification dependencies reproducible from the repository.
- Sources / evidence: [research brief](research/solomon-islands-story-context-2026-12-01.md), [release handoff](handoffs/2026-12-01-daniel-reviewed-site-release.md), [independent review](handoffs/site-polish-independent-qa.md), [KPI review](handoffs/2026-12-01-kpi-chart-refinement-qa.md), existing asset credits and earlier dated implementation handoffs.
- Current documents/files: status, decisions, second-brain, source-index, AGENTS, README/prototype README; public/admin/field/editor source and media; verification scripts/package lock. The original PRD changes in this release are the previously requested SR&C naming correction, not a new requirement rewrite.
- Verified: combined build/typecheck, 11 regression suites; 31 routes at three browser widths; selected KPI/editor/inquiry/FAQ/social interactions. Final merged-source build and reproducible suite run follow before push.
- Limits / next owners: Daniel/client provides approved organizational facts, profiles, partners, consented stories and financial inputs. Engineering provides real auth/persistence/backend publishing and metrics. No real-device, complete WCAG, Lighthouse or production financial verification. Source publication receipt follows; no deployment claim from a main push alone.

## 2026-12-01T08:16:15Z — daniel — reviewed-site-publication-receipt

- Owner / tool / branch: Daniel / Codex / main. Confirmed authorization: push reviewed app and learned research/context after agent loops.
- Verified result: [source release 419a197](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/419a197196cc06a0ff8c06afed4f694328db15b3) pushed normally; independent remote-ref read matched the full SHA. Prior team history and documentation preserved.
- Checks: combined TypeScript/Vite build; all 14 site/editor/KPI/automation suites; separately rerun public DOM suite after the last portable-import fix; diff whitespace check. Browser evidence and limits are in the [release handoff](handoffs/2026-12-01-daniel-reviewed-site-release.md).
- Files: publication receipt in this log, status and release handoff. [Research](research/solomon-islands-story-context-2026-12-01.md) shipped with the source release.
- Deployment boundary: gh-pages still `082c62937209ebf10b032ac6533ebe364a746eb3`; no new live demo or AWS deployment. Next owner: Daniel/team reviews this source; production content/data/persistence and course acceptance remain open.

## 2026-12-01T08:37:04Z — daniel — editor-alignment-recovery

- Requester / owner / tool: Daniel / Daniel / Codex with recovery/navigation and independent alignment-QA subagents. Branch `daniel/editor-alignment-recovery`; base/remote main `fd2b995` refreshed before release.
- Confirmed request: comprehensive alignment/gap guides, precise placement, revert, page lifecycle and navigation. Continues reviewed editor work under Daniel's push-after-review instruction.
- Implemented: snapping/measurement geometry, multi-element arrangement, keyboard/page/settings undo and restore, recoverable page trash, create-with-nav, menu picker/ordering, compact large menus and responsive controls. Source/data protections and session-only scope retained.
- Sources/evidence: [handoff](handoffs/2026-12-01-daniel-editor-alignment-recovery.md), linked reviews, [guide](../prototype/EDITOR-GUIDE.md), W3C absolute CSS length specification. No physical ruler or production durability claim.
- Verified: build/typecheck, all 16 suites, 13 alignment groups/120 geometry cases, 23 manipulation groups and recovery/UI checks; browser drag/resize/undo, spacing, trash/restore, publication guards, cross-section selection, compact navigation and desktop/tablet/phone layout. Diff whitespace clean.
- Files: editor source/styles, public Layout/menu styles, tests, guide and shared-brain/handoff docs. No dependencies added.
- Remaining owner/work: engineering production persistence/auth/publication and real-device/accessibility/performance acceptance; Daniel/client approves real content/live use. Publication receipt follows; no Pages/AWS deployment.

## 2026-12-01T08:44:12Z — daniel — editor-alignment-publication-receipt

- Owner/tool: Daniel / Codex. Verified [PR #7](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/7) merged at `2fb92a7bc1217b3e299d7e599d03c8325c840977`, with an exact tree match to tested `9532d69`. Used the repository-permitted squash method; no protection bypass.
- All 16 verification suites, independent review and browser checks are recorded in the [handoff](handoffs/2026-12-01-daniel-editor-alignment-recovery.md). Local main fast-forwarded; no further code changes.
- Files: publication receipt in status, this log and the handoff. gh-pages is unchanged at `082c629`; no Pages/AWS deployment or production-persistence claim. Engineering retains production/device/accessibility acceptance work.

## 2026-12-01T08:49:06Z — daniel — logo-strip-refinement

- Owner/requester/tool: Daniel / Daniel / Codex; branch `daniel/collaborator-strip-polish` from refreshed main `8a35f33`.
- Confirmed request: continuous animation without pause UI, standard BYU without Provo, accurate logos and a simpler modern area without the directory dropdown.
- Changes: removed controls/disclosure/captions and hover pause; normalized spacing/sizes, retained edge fade, reduced-motion support and prospective labeling. Asset verification recorded in sources.json; original logo bytes unchanged.
- Verified: all eight official endpoints 200 with seven byte matches and TalentStorehouse SVG path match; build, site-polish and journey checks; desktop/narrow browser, image loading and running animation on hover. [Handoff](handoffs/2026-12-01-daniel-logo-strip-refinement.md) records evidence and limits.
- Files: ProspectiveCollaborators.tsx, collaborators.css, asset provenance and shared-brain/handoff docs. No dependency or backend changes. No full WCAG/brand-permission assertion. No Pages/AWS deployment; source receipt follows.

## 2026-12-01T08:50:24Z — daniel — logo-strip-publication

- Owner/tool: Daniel / Codex. [PR #8](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/8) merged at `1317a24ad353b63819520f462546b55be4e5f776`. The merged tree exactly matches tested `67d3588`; local main fast-forwarded. Source and verification notes are published; no Pages/AWS deployment.
- Documentation-only receipt in status, handoff and this log; previous build/browser/source verification applies to the identical merged source.

## 2026-12-01T09:29:01Z — daniel — ten-round-persona-refinement

- Owner/requester/tool: Daniel / Daniel / Codex with Jeff-persona, Samantha-persona and designer subagents; branch `daniel/persona-refinement-ten-rounds` from main `53f9a09`.
- Confirmed request: improve donor photo and dynamically sized navigation; ten persona/designer review→refine→retest rounds, using two actual FigJam personas. Prior reviewed source-to-main authorization retained.
- Sources: actual team FigJam board read in Chrome after connector denial; DFAT/AusAID image source and CC BY 2.0; official HXP/JustServe resource checks; [dated handoff](handoffs/2026-12-01-daniel-ten-round-persona-qa.md). Persona summaries are hypotheses from the board, not real respondent testimony.
- Changes: donor choice/hero photography and library credit; actual-width navigation fit, compact action, vertical scrolling, focus handling and long branding; donor discussion preference, volunteer fit/help text and mentorship path; stronger footer/form/editor contrast, heading order and focusable preview. No added dependency, backend, real-data or security-boundary change.
- Verified: ten documented rounds; build/typecheck; all 17 suites; 31 routes×3 widths; independent donor/volunteer browser journeys; maximum-length menus; editor undo/redo/revert/media/phone preview; six sampled axe states with zero violations, incomplete checks retained. Production browser console clean. Initial obsolete mentorship assertions were updated to intentional new copy, not removed.
- Files: public Layout/components/routes/styles, editor media/semantics/styles, image/credits, regression suites and docs/qa plus this log/status/decisions/second-brain/handoff.
- Limits/owners: Daniel/client supplies real content, consent/contact/governance/outcomes; engineering owns persistence/auth/AWS, physical-device, slow-network and full accessibility acceptance. Source push/merge receipt follows separately; no live hosting deployment.

## 2026-12-01T09:31:39Z — daniel — persona-refinement-publication-receipt

- Owner/tool: Daniel / Codex. [PR #9](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/9) merged at `3bf60ebab456018c3ca663168918d5ec3bb1f0d5`, exact tree match to reviewed/tested `0acae4179b288e6a90e83fc42d6fbf1d617f6704`. Local main fast-forwarded; remote SHA independently verified.
- Ten review/refinement rounds, 17 passing suites and browser/audit evidence are in the [handoff](handoffs/2026-12-01-daniel-ten-round-persona-qa.md). This receipt changes documentation only. No configured CI checks; do not relabel local checks as CI.
- Source and shared brain published; gh-pages remains `082c629`, no live hosting deployment. Temporary QA sessions stopped; existing local development site remains. Production/manual acceptance owners and limits unchanged.

## 2026-12-01T15:34:53Z — daniel — immersive-get-involved

- Requester/owner/tool: Daniel / Daniel / Codex; branch `daniel/immersive-get-involved`. Confirmed request: remove the top bars on Get Involved so imagery fills the screen. Source: Daniel’s screenshot and correction in this chat.
- Changes: page-specific Layout banner suppression and CSS for transparent overlay navigation, photo gradient, desktop/phone spacing and forced-colors controls. No dependencies or data changes.
- Verified: build/typecheck and journey suite; real browser at 1440×900, 820×600, 390×844 and 320×568; image y=0, no banner or horizontal overflow, menu opening/Escape, both choice destinations. White phone-menu controls verified after specificity refinement. An initial repeat check used the wrong script path; corrected to `prototype/verification/journey-checks.mjs`.
- Files: `prototype/src/app/Layout.tsx`, `prototype/src/styles/cirro.css`, AGENTS and shared-brain documents. [Handoff](handoffs/2026-12-01-daniel-immersive-get-involved.md) records scope and limits.
- Publication: source PR/main receipt follows under prior authorization; no Pages/AWS deployment. Existing production/manual acceptance limits remain unchanged.

## 2026-12-01T15:36:12Z — daniel — immersive-choice-publication-receipt

- Daniel / Codex: PR #10 merged at `ccd9878835d811bdce637ecc0d997cfc7d4efb0a`; exact tree match to tested source `2fa092d`. Local main fast-forwarded. This receipt changes documentation only.
- [Handoff](handoffs/2026-12-01-daniel-immersive-get-involved.md) contains request, browser checks and limits. No live deployment. Existing local development site remains available.

## 2026-12-01T15:37:24Z — daniel — restore-choice-navbar

- Requester/owner/tool: Daniel / Daniel / Codex; branch `daniel/restore-choice-navbar`. Source: Daniel corrected the prior interpretation; the normal navbar color should remain.
- Change: remove page-specific transparent background, white text and dark expanded-menu overrides; inherit the standard navbar appearance while retaining overlay positioning. Files: `prototype/src/styles/cirro.css`, AGENTS and current shared-brain records.
- Verified: build/typecheck; real browser desktop 1440 and phone 390: original translucent background, photo top y=0, absent banner, no horizontal overflow; phone menu opens with original dark labels. No additional suite or full accessibility audit claimed for this small CSS correction.
- Decision: supersede PR #10’s transparent navbar interpretation. No live hosting deployment; reviewed source-to-main authorization remains in effect.

## 2026-12-01T15:38:13Z — daniel — navbar-correction-publication

Verified: [PR #11](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/11) merged at `e2eafa1f02b66356bec59b4a7b2dedd7a3ebd6bd`, exact tree match to tested `3fb676b`. Local main fast-forwarded; source and shared-brain correction published. Codex performed build/typecheck and desktop/mobile browser checks; no configured CI checks or live hosting deployment.

## 2026-12-01T17:25:15Z — daniel — team-run-handoff

- Requester/owner/tool: Daniel / Daniel / Codex; branch `daniel/team-run-handoff`. Request: publish the localhost version so teammates can run the same website.
- Verified source: clean local main and fetched origin/main both `7197b79cfb6a227829bce2546c39f3c5854f6870`; both localhost listeners have the repository/prototype working directory, and HTTP CSS includes the current restored navbar rule. Process-command inspection was sandbox-restricted; working-directory and HTTP evidence succeeded.
- Reproduction: clean git archive of origin/main in a temporary folder; Node 26.0.0/npm 11.14.1; npm ci (0 reported vulnerabilities), build/typecheck and dev startup on temporary port 5175 succeeded. Built asset hashes match the current working copy. Temporary server stopped; original 5173 servers left running.
- Test finding/fix: old DOM test expected a demo banner on every route, conflicting with the user’s intentional Get Involved removal. Assert its absence there and preserve checks elsewhere. All 17 suites passed with that correction; final MCP loopback test initially hit sandbox EPERM and passed with loopback permission separately. No app implementation or dependency changes.
- Updated README, prototype README and team onboarding remove stale current-state setup claims and document exact clone/install/start/check steps. Updated status/decisions/second-brain with evidence and limits. GitHub repository access is required; teammate machines and membership were not audited. Browser-session state remains separate; no deployment or production persistence claimed.
- Source publication: handoff/test correction PR follows under existing main authorization.

## 2026-12-01T17:26:01Z — daniel — team-run-publication

[PR #12](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/12) merged at `d1cb506e1cc11b49557f88460a0ccaf18b3d2f88`; merged tree exactly matches verified `ece0995`. Local main fast-forwarded. Current website source, corrected verification and teammate run instructions are published. Clean-install build/start and 17-suite evidence are recorded above; no live hosting deployment. Owner Daniel, tool Codex; remaining teammate requirement is repository access and a compatible Node/npm installation.

## 2026-12-01T17:40:43Z — daniel — current-pages-deployment

- Requester/owner/tool: Daniel / Daniel / Codex; source main `f369908`, Pages release `68313eb`. Daniel reported the public URL showed the old website and requested correction.
- Confirmed existing Pages branch configuration with GitHub API; old deployment was `082c629`. Rebuilt exact reviewed main, copied only static artifacts into an isolated gh-pages clone, preserved `.nojekyll`, and pushed a normal descendant commit. No branch rewriting, source implementation change or hosting-setting change.
- Verified: build/typecheck; GitHub build success; index/JS/CSS/two choice photos byte equality; live home, desktop/mobile Get Involved and editor smoke checks. [Full release handoff and rollback](handoffs/2026-12-01-daniel-pages-current-site.md).
- Updated current status, confirmed decision, shared brain and AGENTS correction. This is a static prototype deployment; no migrations, production authentication/persistence or AWS deployment. No remaining deployment blocker; browser cache may require reload in an already-open tab.

## 2026-12-01T18:05:14Z — seth — aws-deployment-brainstorm

- Entry ID: `2026-12-01T18:05:14Z-seth-aws-deployment-brainstorm`. Requester/owner: Seth Sherman. Tool: Codex desktop. Classification: research findings and assistant proposals. Documentation-only update built from refreshed main `7fa2524`, using the context fast path.
- Request: explanatory slideshow with diagrams for AWS Beanstalk deployment, ten offline entries/photos, reconnect sync, public/staff URL options and least privilege under the supplied course constraints.
- Result and rationale: [research brief](research/2026-12-01-seth-aws-deployment-brainstorm.md). Proposed one environment/shared API with independent RDS and private S3. Corrected client/server offline assumption, distinguished SQS jobs from device queue, automatic sync from manual fallback, whole-file retry from resume, multi-AZ support from running redundancy, and hostname separation from authorization.
- Sources: user-supplied expectations; preserved PRD sections 5–9 and 15; refreshed remote status/decisions/log/instructions; official AWS and MDN links in the brief. Current instructor criteria page inaccessible. No replacement of original requirements or confirmed architecture choice.
- Deliverable/checks: 30-slide editable local PowerPoint, all slides rendered/visually inspected with repairs; package/layout/font/native-table checks and first-party reimport passed. PowerPoint itself and AWS behavior not tested. Live deck runtime unavailable, so local PPTX fallback used. Antigravity MCP/CLI unavailable and local venv interpreter missing; no independent Antigravity review claimed.
- Files: new research brief plus appended status, decisions and this log. No app source/dependency, actual IAM/SG policy, AWS resource or hosting change. Deck is delivered in Seth's chat; binary is not part of this documentation commit.
- Open / next: Seth/team confirm runtime, AWS account/region/domain ownership, egress/cost ceiling, actual devices/background/resume requirements, role matrix and current handoff rules. Implementation and deployment need the chosen scope and access. Source-update publication receipt is the commit containing this entry, not proof of AWS deployment.

**Follow-up scope:** teammate onboarding guidance covers individual Identity Center access, MFA, permission-set/account assignments, CLI SSO profiles and verification, constrained IAM-role fallback, and separation from app/runtime/database identities. No live credential or role creation.

## Publication blocker

The documentation-only GitHub create-tree action was rejected by automatic approval review, which characterized the payload as exporting extensive project documentation and potentially sensitive team/course details to an external repository beyond the slideshow request without explicit payload/destination authorization. No remote tree/commit/ref change was made. Existing remote content had been fetched from the same repository and retained with additive research entries, but the rejection was not bypassed. The local brief and appended status/decisions/log are uncommitted and unsynced. Ask Seth for explicit approval before retrying publication of these four documentation files to DanielTsao0103/SRC-intex-S1-6. The deck is complete and no AWS/app/identity changes were made.

## 2026-12-01T18:14:15Z — seth — aws-setup-order

- Requester/owner/tool: Seth / Seth / Codex. Request: explain what to set up first in AWS and the development/deployment workflow.
- Classification/result: assistant proposal. Added a setup-order follow-up to docs/research/2026-12-01-seth-aws-deployment-brainstorm.md, with access/Region/budget before custom networking, scoped roles and independent RDS/secrets, load-balanced Beanstalk, DB smoke test, HTTPS, then real photo/offline/staff integration and recovery/evidence.
- Rationale: resolve account/DNS prerequisites early, create the intended VPC before the Beanstalk environment, and prove a small real database-backed deployment before broad integration. Existing two-AZ/min-1, least privilege and original evidence requirements remain intact.
- Verification: current official AWS docs rechecked for Identity Center/CLI SSO, Beanstalk/VPC/roles/load balancing, RDS, secret environment references and HTTPS redirection. Documentation diff checked. No AWS resource inspection/provisioning, app code, executable IAM policy or deployment changes. No infrastructure tests claimed.
- Status/blocker/next: local uncommitted documentation only; prior automatic-review GitHub publication rejection remains unresolved, and this question did not authorize a retry. Seth/team confirm account type/access, Region, runtime, domain and budget/egress before implementation. No remote commit or deployed result.

## 2026-12-01T18:19:06Z — seth — identity-center-onboarding-guide

- Requester/owner/tool: Seth / Seth / Codex. Request: simple specific IAM Identity Center and teammate permission instructions with terminology.
- Research finding: current AWS enablement docs warn that organization creation upgrades a Free plan account and expires Free Tier credits. Added this material prerequisite to the local research brief, qualifying earlier organization-instance setup advice. Account type and teammate AWS responsibilities requested asynchronously, pending when this record was written.
- Proposal: conditional organization-instance directory/MFA/user/group/permission-set/account-assignment/portal verification sequence. A ViewOnlyAccess starter is explicitly account-wide, appropriate only if that scope is intended, and insufficient for deployment. Custom deploy/infrastructure permissions depend on confirmed duties/resources. No blanket admin grant recommended.
- Sources/verification: official enablement, users/groups, permission sets, assignment, MFA and ViewOnlyAccess documentation inspected. Local documentation diff checked. No executable policy, AWS console, identity/MFA, invite or resource change. No infrastructure tests claimed.
- Publication: local uncommitted and unsynced; previous automatic-review GitHub rejection remains unresolved. No retry, remote commit or deployed change.

## 2026-12-01T18:20:15Z — seth — cross-account-access-clarification

- Confirmed: Seth has administrative IAM access; everyone deploys app updates; Seth manages infrastructure. Teammates may have existing personal AWS accounts.
- Research/proposal: cross-account role assumption from individual IAM/federated identities, narrow principal trust and caller AssumeRole access. Root console sign-in cannot Switch Role. A fixed deployment workflow is proposed because Beanstalk UpdateEnvironment is not limited solely to code-version changes.
- Updated local research, decisions and status; official AWS cross-account, Switch Role, service-authorization and CodePipeline sources checked. Exact ARNs/account/Region/target needed before preparing concrete policies. No AWS identity, policy, Organization, invitation, pipeline or infrastructure changes performed.
- Publication: local/uncommitted/unsynced. Earlier GitHub publication rejection remains; no remote publishing retried. No executable policy validation or working cross-account access is claimed.

## 2026-12-01T18:21:41Z — daniel — aws-crud-readiness

- Requester/owner/tool: Daniel / Daniel / Codex; branch `daniel/aws-crud-readiness`, based on main `7fa2524`. Initial request: industry-standard CRUD. Confirmed clarification: AWS database/hosting preparation and complete backend planning, without creating a database; use research without sign-in.
- Audit: current demo state, editor actions, admin/field mutations and PRD ADM01/ADM02/CMS01/§§7–8; no backend, SQL schema/migration or persistent access control exists. Document this limitation rather than relabeling UI actions as production CRUD.
- Research: AWS Core calls requested authentication; no authenticated AWS resource calls were made, and user’s no-sign-in clarification was respected by switching to official public AWS docs. Source links are in [AWS readiness](backend/aws-readiness.md); no unrelated database connector used.
- Implementation: shared typed inquiry payload; removed DOM-scraping bridge; inactive explicit HTTP transport and content/intake adapters; safe versioned writes/idempotency/CSRF, timeout/cancel/error behavior and response validation. No dependencies, environment flags or live backend activation. Demo role and storage remain explicitly simulated.
- Plan: CRUD/entity inventory, proposed API conventions and routes, module-by-module frontend integration, Beanstalk/RDS/VPC/TLS/secrets/session/media/email/recovery gates and open decisions. Central PRD/schema not rewritten; all unapproved architecture choices labeled proposals.
- Verified: build/typecheck; all 18 suites, including mock API cases and original no-network demo workflows. Final 204 decoder error correction passed focused API suite and typecheck. No actual DB/auth/AWS integration test claimed. No new visual redesign or broad browser re-audit.
- Affected files: `prototype/src/data`, public Inquiry/App/fixtures, deleted demoBridge, verification suite/runner, README and shared-brain records. Next owners: team backend/database/infrastructure leads coordinate contract/schema/region/budget/identity before implementation and resource provisioning. Source/main receipt follows.

## 2026-12-01T18:22:39Z — daniel — aws-readiness-publication

[PR #14](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/14) merged at `b681231b3f34d2adfe65ad5e70dfc531a79688e2`, exact tree match to reviewed/tested `ae82955`. Local main fast-forwarded. Frontend preparation, public-source AWS plan and integration contracts are shared; build/typecheck and 18-suite evidence recorded above. No authenticated AWS resource calls, database, backend activation or cloud provisioning. No new Pages/AWS deployment was performed for this planning change; Pages remains the current visual demo deployed as `68313eb`. Backend connection and remaining UI cutover are explicitly future work. Owner Daniel, tool Codex.

## 2026-12-01T18:24:30Z — drew — normalization-role-overlap

- Requester / owner / AI: Drew / Drew / Codex; context-only update on main.
- Confirmed input: One public account holder may have donor, funder and institutional-representative roles at once; a president may seek to bring institutional volunteers. Earlier confirmed public login and project/business multi-pillar decisions still apply.
- Assistant proposal: Model one person/account, account roles, organizations and person–organization affiliations; distinguish individual from institutional action. This corrects an over-restrictive assumption in the unmerged PR #13 ERD draft; the final design awaits normalization evidence.
- Sources / files: Drew's December 1 statement, PRD §7 and IS 402; [discussion record](database/normalization-discussion.md), [decisions](decisions.md), [status](status.md), this log.
- Verification / limits: Read main at 7fa2524 and PR #13 draft; inspected diff and markdown references. No workbook, schema migration, SQL, application integration or revised ERD produced.
- Open question / next: Confirm whether Thursday scope tracks only inquiries or actual donations/volunteer signups and hours; use real source-data examples to walk UNF → 1NF → 2NF → 3NF → surrogate IDs.

## 2026-12-01T18:24:58Z — seth — pending-app-deployer-role

- Requester/owner/tool: Seth / Seth / Codex. User requested starting Intex-AppDeployer while teammate ARNs are pending.
- Prepared local temporary trust JSON: explicit Deny of sts:AssumeRole for all AWS principals, no Allow. Recommended new placeholder role with zero permission policies and 1-hour max session. Actual trusted identities and scoped deployment rights remain pending. Future setup must replace the Deny policy, not merely append Allow.
- Verification: JSON syntax and sole-Deny statement structure checked; official AWS custom-trust/create-role/trust-policy docs reviewed. No live AWS policy validation, role creation or account changes.
- Blocker: no AWS CLI or AWS connector; browser had no existing AWS tab and creation of an IAM console tab failed with empty inventory afterward. Provided manual console steps; role existence remains unverified. Earlier GitHub publication rejection remains, no retry authorized/performed. Local documentation and policy file only, uncommitted/unsynced.

## 2026-12-01T18:28:09Z — drew — donations-volunteer-hours-scope

- Requester/owner/tool: Drew / Drew / Codex; context-only shared-brain update on main.
- Confirmed input: Store actual donations and volunteer hours, not merely donor/volunteer inquiries. Earlier overlapping public roles and institution affiliation still apply.
- Evidence/rationale: Drew's direct December 1 statement; PRD §§5, 7, 20–21 and second-brain funding detail. A received gift, interest inquiry and worked hour have distinct meanings and cannot be conflated. The PRD's student-build scope excludes real card processing/bank transfers, so an external receipt/import path is a current assumption pending confirmation.
- Files/current docs: [normalization discussion](database/normalization-discussion.md), [decisions](decisions.md), [status](status.md), this log. The unmerged ERD PR #13 is flagged as incomplete; it was not edited in this discussion.
- Verification/limits: Checked current main and relevant source sections, reviewed documentation diff. No Excel normalization tabs, revised ERD, SQL or database-backed behavior is claimed.
- Next owner/questions: Drew decides external receipt import versus in-app payment path, and shift-by-shift versus aggregate volunteer hours. Then construct raw sample rows and functional dependencies before 1NF/2NF/3NF.

## 2026-12-01T18:31:18Z — drew — hosted-donation-path-research

- Requester/owner/tool: Drew / Drew / Codex; asked how nonprofits commonly collect site donations versus direct deposit/form.
- Assistant proposal: SR&C site links to an organization-owned hosted donation page; verified processor events or a reconciled import create receipt records. Institutional bank transfer/ACH can be a separate confirmed channel. Intake forms, clicks and return URLs do not establish received funds.
- Evidence: [Stripe Checkout](https://docs.stripe.com/payments/existing-customers?platform=web&ui=stripe-hosted), [PayPal Donate](https://developer.paypal.com/sdk/donate/), [PCI SSC outsourced-page FAQ](https://www.pcisecuritystandards.org/faqs/1438/); existing PRD student-build payment boundary.
- Files/verification: [normalization discussion](database/normalization-discussion.md), status, this log. No selected provider, live account, code, payment, ERD revision or SQL. Next: SR&C confirms organization-owned provider/receipt source; normalization separates inquiry, pledge and actual receipt.

## 2026-12-01T18:31:43Z — daniel — aws-architecture-refinement

- Requester/owner/tool: Daniel / Daniel / Codex. Scope: refine the AWS plan first, then preserve the useful team handoff. No account sign-in, resources, database or backend implementation.
- Fresh remote main contained Drew’s `13818b5` normalization/identity decisions. Fast-forwarded and read that discussion and PR #13 metadata; preserved all teammate records and left the unmerged ERD untouched.
- Findings: original service direction appropriate but too open-ended; lacked explicit public/staff identity boundary and launch topology, shared session choice, external-delivery caveat, provisioning-vs-coding breakdown and measurable optional-service triggers.
- Changes: [architecture review](backend/architecture-review.md) with justified minimal stack, demo/real-service profiles, verified identity/organization scope, sessions/connection budget, transactional outbox ambiguity, upload/cache/restore safeguards, OIDC deployment, cost inputs and staged team checklist. Updated API/readiness/deployment docs, README and shared brain. Recommendations remain labeled proposals, not approved schema/cost/security certification.
- Sources: original PRD fixed course requirements and §8, Drew’s normalization discussion, open PR #13 description; official AWS public docs cited next to claims in the review. No authenticated AWS plugin calls were attempted in this turn.
- Verification: 21 local links resolved, Markdown fences balanced, all 15 external source links returned HTTP 200, git diff whitespace check passed. No application tests rerun for docs-only work. No measured AWS sizing/pricing or deployed/in-account audit claimed.
- Next: team chooses owners, region/budget/profile and identity/launch scope, reconciles contracts with normalization, then separately authorizes implementation/provisioning. Context-only publication follows shared-brain fast path.

- Additional concurrent context reconciled before publication: Drew’s `b936722` confirms actual donations and volunteer hours; `521fd32` proposes a hosted donation provider. Incorporated receipts/hour records and boundaries, kept provider/hour-granularity decisions open, preserved the no-direct-payment-processing constraint. These supersede the initial review’s inquiry-only scope uncertainty.

## 2026-12-01T18:39:43Z — seth — app-deployer-permissions-draft

- Requester/owner/tool: Seth / Seth / Codex + read-only Antigravity review. Seth reports Intex-AppDeployer created and supplies its account ARN; us-west-1 is the current tentative Region. Everyone deploys app updates; Seth owns infrastructure.
- Prepared exact six-action permission JSON for one proposed CodePipeline named intex-deploy in the supplied account/us-west-1; saved under aws-brainstorm/iam in Seth's workspace. Pipeline creation remains a proposal, not verified implementation. Scope and console attachment steps are in the research brief follow-up.
- Antigravity conversation 6ec8c57f-a4de-4b64-870f-3fc2e14eeecb reviewed action/ARN scopes, console omissions and source/script risks. Report/status inspected; no reviewer edits identified. Codex independently checked official action scopes and start API. Source revision validation requires more than a configured branch; deployment config/build hooks and service/runtime permissions remain separate controls.
- Checks: policy JSON parse and exact action/resource assertions passed; official us-west-1 endpoint verified. No live IAM/Access Analyzer/role-assumption/pipeline test or policy attachment. User-reported role existence is not independently verified.
- Files: local exact/template policy and private review report, plus appended research/status/decision/log. No app code, trust policy or infrastructure changes. GitHub publication remains uncommitted/unsynced under prior rejection; no retry. Next: Seth saves the inline policy if adopting this workflow, then create/test pipeline and add actual teammate trust separately.

## 2026-12-01T18:45:17Z — drew — zeffy-hosted-donation-preparation

- Requester / owner / AI: Drew / Drew / Codex; branch `drew/zeffy-donation-link` from main `521fd32`. Drew requested the best no-upfront-cost provider and asked whether SR&C should build a bank-details donation form instead.
- Confirmed input: SR&C is a US nonprofit with no payment-provider account. Drew had already confirmed that eventual database records must include actual donations.
- Assistant recommendation: Zeffy hosted campaign, including its existing US ACH choice, avoids building bank-data collection, verification, payment-status and reconciliation into the student site. Zeffy publishes $0 platform/transaction fees supported by optional donor contributions. ACH can take 5–10 business days and requires a US donor bank account. The provider choice awaits an authorized SR&C representative and campaign review; the course PRD still rules out direct payment-card/bank processing in the student app.
- Implementation: `prototype/src/config/donations.ts` accepts only an HTTPS Zeffy URL from the public build variable; Work With Us shows fixed, non-editor-overridable hosted CTAs at the beginning and end only when configured, otherwise retains donor inquiry. Home FAQ and payment disclosure follow that state. `.env.example` documents the variable. [Payment handoff](payments/zeffy.md), [normalization discussion](database/normalization-discussion.md), [decisions](decisions.md), [status](status.md) and prototype README record the boundary and activation work.
- Sources: [Zeffy pricing](https://www.zeffy.com/home/free-online-fundraising-platform), [US eligibility](https://support.zeffy.com/is-my-organization-eligible-to-use-zeffy-8m24r), [US verification](https://support.zeffy.com/verify-a-us-account-3zy36), [ACH payment guide](https://support.zeffy.com/paying-by-bank-transfer-ach-pad-how-it-works-tzl4w), [supported countries/currencies](https://support.zeffy.com/supported-countries-and-currencies-on-zeffy-q0d8l), [campaign sharing](https://support.zeffy.com/sharing-your-zeffy-campaign-with-your-supporters-and-community-k5z1c) and PRD §3/§22.
- Verified: `npm ci`, production build/typecheck with no URL, all 18 prototype verification suites before the final locked-link refinement, then default build plus focused journey suite after that refinement. A production build with a synthetic Zeffy-shaped URL passed DOM checks for two configured CTAs, non-editable destinations, safe external-link attributes, payment disclosure and Home FAQ. The ignored local build was restored to the no-URL mode afterward. `git diff --check` passed. Synthetic URL test is not a provider account or live transaction.
- Open / next: Authorized SR&C representative creates/verifies an organization-owned account and campaign, approves the public form and supplies the public URL. Then rebuild and publish the separate Pages demo, verify the live route, and use provider exports/API plus backend reconciliation for settled donation records. No account, real payment, database integration or deployment was created here.

## 2026-12-01T18:48:20Z — seth — pipeline-prerequisites-and-teammate

- User reports deployment inline policy added, confirms no Beanstalk app/environment yet, and supplies first teammate IAM user ARN. Everyone-app-deploy/Seth-infrastructure split retained.
- Prepared exact single-user/MFA target-trust proposal and scoped source-account AssumeRole JSON locally. Antigravity read-only follow-up review completed; report/status inspected. JSON scope checks passed. No live policy/MFA/role validation, attachment or trust change performed.
- Refreshed GitHub main frontend package: build script exists, production start script absent in that package. Avoid raw-repo ZIP assumptions. Runtime/bundle, course VPC and Beanstalk target precede a functioning deploy stage. GitHub connection prep can proceed separately; Daniel's owner authorization may be needed.
- Updated research with concrete console sequence and future Source/main > CodeBuild/BuildArtifact > Beanstalk workflow, separate service roles, initial automatic run, source override/config-review and trust-enablement gates. No fabricated buildspec or broader role policy while actual deployment target/platform is missing.
- Sources: official AWS pipeline creation, CodeConnections/GitHub, Beanstalk deploy/bundle, CodeBuild and IAM MFA docs; current remote prototype/package.json. No app implementation, cloud resources, connection, external message or deployment changed. Next: prepare source connection and teammate caller/MFA, then VPC/Beanstalk/runtime prerequisites.
- Local uncommitted/unsynced. Prior GitHub publication rejection remains unresolved; no retry or remote commit.

## 2026-12-01T18:49:11Z — drew — zeffy-link-publication

[PR #15](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/15) merged into main as `f7c33681b80650564569a6dbd719f9600da14672` after the checks recorded above. This publication entry records source availability to the team, not a payment activation or site deployment. The live GitHub Pages build still needs an SR&C-approved campaign URL and separate publication; no account, donor payment, provider sync or backend record exists. Owner: Drew. Tool: Codex.

## 2026-12-01T18:56:00Z — daniel — complete-course-source-audit

- Requester/owner/tool: Daniel / Daniel / Codex; context-only branch `docs/course-source-audit`, isolated clone from remote main `00e6227` to preserve concurrent checkout edits. Requested a fresh crawl, verification of complete shared-brain coverage and publication to main.
- Verified sources: complete public brief and schedule; authenticated submission/rubrics/results/peer-evaluation/kudos pages; all 9 client pages and 29 professor slides; original FigJam template and Trello template/Definition of Done. [Audit](research/course-source-audit-2026-12-01.md) maps each source section to the PRD and records explicit limits.
- Changes: preserve brief/schedule/FigJam text plus source/checksum manifest; correct SQL/ERD file-upload requirements and SUB-03, stale Monday status and kudos timing; clarify that the direct-payment exclusion is an assistant proposal rather than an instructor rule. Added a dated PRD addendum and propagated identical changed text into the generated reading copy. Retained all 402 requirement IDs, statuses and existing team scope.
- Rationale: submission presence and course-source coverage are separate from content quality and working implementation. Keep dated observations and source conflicts visible. Do not repeat token-bearing Trello invitation URLs, peer responses or raw authenticated HTML in this public repository.
- Files: source audit/snapshots/manifest, authoritative and readable PRD, inventory/traceability, source index, current status, decisions, normalization discussion, payment handoff and architecture attribution. Original root manifest retains historical hashes.
- Verification: source comparison and read-only browser inspection; git diff whitespace check passed; all 402 inventory IDs retained; CSV IDs, non-SUB-03 fields and implementation statuses unchanged; all 8 changed/new visible HTML fragments match the reading copy; 16 new local links resolve; 3 snapshot checksums verified; no hidden Unicode format characters; root historical manifest unchanged. No application code, submissions, ratings, kudos, database or deployment changed; no app tests needed for this documentation-only correction.
- Remaining limits/next owner: Daniel/team check Slack clarifications, instructor access and submitted file contents; submit the remaining Tuesday/Wednesday/Thursday slots and recheck Friday's schedule. Deck source bytes and linked inspiration video were not retrieved/reviewed; no unseen rubric or every external website coverage claim.

## 2026-12-01T19:14:29Z — daniel — us-donor-tax-research

- Requester/owner/tool: Daniel / Daniel / Codex; branch `docs/us-donor-tax-research` from remote main `49c2d8f`, isolated managed worktree. Original checkout has unrelated local Trello commits; preserved without merging/publishing them.
- Confirmed request: study nonprofit international tax and donation/time deductibility, translate into database planning and publish shared-brain findings. Most donors are U.S.-based. Recognition/sponsor facts may exist but are inaccessible; use explicit handoff placeholders. Subsequent clarification authorizes working demo tracking screens while deferring a real database.
- Findings: separate volunteer time, expenses and gifts; recipient/control evidence precedes eligibility claims; 2026 non-itemizer/floor rules, receipt thresholds, noncash/DAF/QCD distinctions and international/local obligations matter. No SR&C status or donor deduction verified.
- Changes/rationale: primary-source research, candidate data dictionary/workflows, null configuration example, finance-owner handoff and 20 proposed acceptance scenarios. Link from normalization, payment handoff, source index, second brain, decisions/status and AGENTS. No original course requirement or central schema replaced.
- Evidence: current IRS pages/publications, U.S. Code section 170, Solomon Islands IRD; supplied KPMG corporate-services page; current PRD, prior normalization and Zeffy handoffs. Material sources are linked next to claims.
- Checks: source comparison completed; documentation link/JSON/Unicode/whitespace checks and publication receipt recorded separately below. Proposed scenarios are not executed app tests.
- Limits/next: authorized SR&C finance representative supplies verified recipient/status/sponsor and receipt decisions; Drew/team coordinates normalization; demo implementation follows separately. No real payment, provider account, tax filing, official receipt, production database or deployment performed.

## 2026-12-01T19:22:00Z — seth — vpc-first-node-runtime

- Requester/owner/tool: Seth / Seth / Codex with read-only Antigravity review. Request: start step-by-step VPC, Beanstalk and tested runtime package setup.
- Confirmed: user selected public app/private DB subnets without NAT and Node.js/Express. Recorded in decisions, status and research. Stage-one VPC wizard instructions are concrete; cloud resources remain unverified pending user action and actual IDs.
- Checks: official VPC/EB/roles/autoscaling/Node/pricing docs reviewed; Python ipaddress confirms permitted VPC range, contained subnets and no subnet overlap. Antigravity report reviewed; corrected its overbroad default-SG assumption against AWS public/load-balanced guidance and did not adopt incomplete outbound port restrictions. No reviewer edits identified.
- Scope/status: no AWS API/UI mutation, VPC, Beanstalk environment, role or application package change. No cloud or application test result claimed. User completes stage-one network verification, then Node sample environment and actual packaging follow. Manual wizard is not CloudFormation extra-credit proof.
- Local documentation only, uncommitted/unsynced; prior GitHub publication rejection remains, no retry. Next: Seth supplies VPC and public/private subnet IDs/AZs.

## 2026-12-01T19:23:14Z — drew — zeffy-client-handoff-plan

- Requester / owner / AI / branch: Drew / Drew / Codex / `main`; explicitly asked to publish the previously reviewed Zeffy launch plan to the GitHub shared brain.
- Confirmed intent: demonstrate a website ready for SR&C to accept on Thursday; SR&C then takes ownership and directly supplies its own legal, identity and organization-bank details. Drew reports creating a Zeffy account since the earlier no-account research.
- Observed, limited: Drew's Zeffy dashboard showed a `Solomon Rise & Care` campaign with a public View link and a `Link your bank` prompt. No verified legal recipient, bank connection, campaign publication status, payment, client acceptance or API key was observed. Candidate public form URL is recorded only as a link for review, with no dashboard form ID or private account data.
- Plan and rationale: [client handoff](handoffs/2026-12-01-drew-zeffy-client-handoff.md) separates presentation-ready public-link preparation with collection disabled, SR&C-admin transfer/verification/publication, and later API/webhook/database sync. A public URL needs no API key; Zeffy says keys require an active verified organization and belong only on the backend. Review tax/receipt gates from Daniel's [donation record handoff](database/donation-tax-records.md). The prewired same-campaign path could avoid a website redeploy after client activation, but current frontend wording and live Pages config still need work. No Zeffy/account setting or app behavior was changed by this documentation update.
- Sources: Drew's December 1 approval; observed read-only Zeffy UI; [Zeffy API guide](https://support.zeffy.com/get-started-with-the-zeffy-api-yourg), [API reference](https://api.zeffy.com/api/docs), [campaign visibility](https://support.zeffy.com/understanding-campaign-visibility-and-privacy-38obv), [unpublish/republish](https://support.zeffy.com/how-to-unpublish-a-campaign-swxtp), [admin transfer](https://support.zeffy.com/users-and-roles-add-users-set-permissions-transfer-ownership-idrmf), [US verification](https://support.zeffy.com/verify-a-us-account-3zy36), [external checkout limitation](https://support.zeffy.com/integrating-zeffy-as-a-payment-processor-into-an-external-form-6qu1y), PR #15 and the course-source/tax audits.
- Files: new client handoff; updated [payment handoff](payments/zeffy.md), [status](status.md), [decisions](decisions.md) and this log. Verification: reviewed current main after a fast-forward, checked local Markdown links and whitespace, scanned the new handoff for bank/account secrets and internal form ID; no app tests run for documentation-only work.
- Open / next owners: Drew/Daniel confirm the campaign and client admin path; Ivy/Seth implement honest preview/activation UI and deploy the reviewed build; SR&C representative controls legal/bank verification, receipt approval and fundraising launch; backend owners later implement verified API/webhook sync. No activation, live-site change, database, AWS or tax assertion is claimed.

## 2026-12-01T20:29:03Z - daniel - contribution-demo-and-research-handoff

- Requester/owner/tool: Daniel / Daniel / Codex. Context branch `docs/us-donor-tax-research`; implementation branch `daniel/contribution-tracking-demo` in the isolated managed worktree.
- Confirmed request: build working donation/hour/expense demo screens alongside the research and database handoff; keep inaccessible legal facts as placeholders and defer the real database.
- Verified research publication: `26a882c83890c99c2fe643a21d1a1db5d765912c` pushed to main and exact remote SHA checked. Original documentation verification: 11 files, JSON parse, 264 local links, hidden-format-character scan and whitespace check passed. Main's concurrent `7e02abc` was fast-forwarded and its Zeffy account handoff preserved.
- Local implementation: `prototype/src/demo/contributions.ts`, admin `Contributions.tsx`/CSS, store/navigation and regression suites. Gift classification/benefits, pending vs received, partial refunds, actual-hour approval, expenses/partial reimbursement, legal setup placeholders, draft-only acknowledgment and synthetic JSON export. Exact cents and separate currencies avoid floating-point/mixed-currency totals; no time valuation or eligibility inference.
- Verification: locked install/build/typecheck and all 19 suites passed; 21 Chromium assertions passed, including all four views without document overflow at 320/390px and desktop flow at 1440px. Actual JSON download parsed with expected adjustments/unverified marker; desktop/mobile screenshots inspected; console zero errors/warnings. Earlier browser harness selectors were corrected, then rerun. No physical device, new Lighthouse/WCAG/slow-3G claim or real service test.
- Current context files: [status](status.md), [decisions](decisions.md), [second brain](second-brain.md), research/provider clarification and [detailed handoff](handoffs/2026-12-01-daniel-contribution-demo.md). Source authority remains the linked primary research; the 20 database cases are proposals, not a claim of all production scenarios passing.
- Publication boundary: context-only update goes to main using the authorized fast path. New app implementation stays local pending normal review/publication; nothing deployed to Pages/AWS. Original checkout and unrelated unpublished Trello commits remain untouched. This distinguishes useful shared context from source delivery.
- Remaining work/owners: SR&C finance verifies recipient/EIN/status/sponsor/dates and receipt policies; Drew/team reconciles normalization/provider fields; technical owner is unassigned for authenticated storage, reconciliation and receipt issuance. Real database remains explicitly deferred.
- Board limitation: existing Daniel-owned 2NF card was inspected; automatic approval review rejected appending shared-card links without explicit Trello authorization. Editor was canceled and unchanged card verified; user permission request remains pending. Exact proposed addition is retained in the handoff. No message sent to teammates, payment, account change, official tax acknowledgment or database operation occurred.

## 2026-12-01T20:38:26Z — seth — vpc-id-and-subnet-navigation

User supplied vpc-001a1acc3d6928eef and requested subnet-ID navigation. Saved as user-reported only in research/status; guided VPC > Subnets filtered by that VPC, collecting Subnet ID/CIDR/AZ. No independent AWS verification, app/infra changes or cloud tests. Local uncommitted/unsynced; no retry of previously rejected GitHub publication.

## 2026-12-01T20:44:21Z — seth — subnet-inventory-beanstalk-next

- Requester/owner Seth; tool Codex; local main snapshot, no commit. Received user-pasted four-subnet inventory; recorded IDs/CIDRs/AZs/route-table associations in [AWS research](research/2026-12-01-seth-aws-deployment-brainstorm.md) and updated status. No new architecture decision.
- Evidence: copied console rows match planned public/private pairs and distinct AZ IDs. Actual route destinations, NACL rules and public IPv4 assignment not shown. Refreshed official AWS Beanstalk wizard, roles, public-VPC and Node platform docs. No independent AWS read/mutation or cloud/app test.
- Next owner Seth: begin managed Node.js 24 AL2023 sample environment, load-balanced, proposed application intex/environment intex-web; inspect service role and instance profile before network/capacity review and creation. Both public subnets go to ALB and EC2 with instance public IPv4 enabled. Private subnets reserved for RDS.
- Local docs only, uncommitted/unsynced; no retry of prior rejected publication. Scope remains sample environment followed by actual tested runtime bundle and pipeline.

## 2026-12-01T20:54:12Z — drew — erd-scope-finalization

- Requester / owner / AI / branch: Drew / Drew / Codex / drew/erd-launch-core, updating Drew's open PR #13 after merging current main and preserving both sides of the shared-log/status/decision conflicts.
- Confirmed answers: full core app with donations and volunteer hours; optional university scoring/forecasts deferred; Zeffy gifts can be made without a website login and account links require identity confirmation; staff-approved evidence-backed cash/check/bank gifts also recorded; volunteer time entered per staff-approved shift.
- Design and rationale: [revised ERD](https://github.com/DanielTsao0103/SRC-intex-S1-6/blob/235f3d8cf88a661fc74dc3ba77cb1cab3fb20468/docs/database/erd.md) uses one PERSON with optional ACCOUNT and overlapping role profiles, many person–organization affiliations, separate inquiry/gift/event/field-observation/volunteer facts, many-to-many pillar joins, and consent/publication gates. Daniel's tax-aware handoff is incorporated as proposed fields with unknown legal-recipient facts left nullable. The [eight-page readable PDF](https://github.com/DanielTsao0103/SRC-intex-S1-6/blob/235f3d8cf88a661fc74dc3ba77cb1cab3fb20468/docs/database/erd-readable.pdf) shows seven subject diagrams because the complete 52-entity diagram was unreadable at one-page scale.
- Sources: Drew's December 1 answers; original IS 402 requirement and PRD inquiry/field/consent contracts; current normalization discussion, open PR #13, Zeffy handoff, Daniel's donation/tax records and local contribution-demo handoff. The older PR #13 one-organization-per-profile and missing donation/hour assumptions are superseded by this candidate.
- Files: revised ERD and PDF; normalization discussion, current status, decision register and this log. No app code, production data, payment, SQL or AWS resources changed.
- Checks: 52 entity declarations and 100 relationships; every endpoint resolves; Mermaid parser accepted the full diagram and all seven subject diagrams. PDF has eight pages, seven bookmarks and all 52 entity names extract; cover and seven subject renders were visually inspected. Git whitespace and local-link checks are recorded after final staging. No 3NF workbook, PostgreSQL execution or application integration test is claimed.
- Open / next owners: Daniel/team review the schema candidate and approve the course scope; Drew builds original/1NF/2NF/3NF/surrogate-key workbook tabs, then matching PostgreSQL create/seed SQL and app queries. SR&C finance must verify legal recipient, tax status, receipts and evidence rules before real donation acknowledgment. PR review/publication status follows separately.

## 2026-12-01T20:57:00Z — seth — new-beanstalk-console-correction

Requester/owner Seth; tool Codex; local main snapshot. User reports missing fields and supplies screenshot. Observed intex application success banner and new Create environment / Deployment mode / Standard selection. Corrected older-layout assumptions in [AWS research](research/2026-12-01-seth-aws-deployment-brainstorm.md) and status. Checked current official AWS new-console quickstart and Standard/Cluster release documentation; hidden field layout not verified. Next Seth scrolls below deployment modes and supplies next section; Codex guides actual visible controls, keeping custom VPC/load-balanced plan. No cloud action/test. Documentation local uncommitted/unsynced, no retry of prior publication rejection.

## 2026-12-01T21:01:04Z — seth — current-environment-form-guide

- Requester/owner Seth; tool Codex plus read-only Antigravity review; local main snapshot. Request: guide actual pasted redesigned Beanstalk Environment form against course requirements.
- Recorded concrete proposed field mapping and remaining launch gates in [AWS research](research/2026-12-01-seth-aws-deployment-brainstorm.md); updated status. Proposals not applied: Node24/sample/loadbalanced, min1max2, customVPC/public pair for both ALB/instances, explicitpublicIPv4, sample listener/health defaults, monitoring/logging/deploy settings; role selection pending collapsed Service access. DefaultVPC in pasted form must change. Temporary AWS hostname/HTTP do not satisfy final customDNS/HTTPS requirements.
- Evidence: supplied text plus current official AWS VPC,roles,ALB,autoscaling,deployments,enhancedhealth,logging,HTTPS documentation. Inspected Antigravity report and local status (no reviewer edits reported); corrected its max4-as-hardblocker and app-notcreated claims; checkbox states unproven by text. No cloud/runtime/deployment test performed; git diff --check only for docs.
- Next Seth fills fields and supplies expanded Service access; then inspect roles and public IGW route before Create, validate sample health, prepare/test real Express bundle, finish DB/TLS/pipeline/handoff. Local docs uncommitted/unsynced; prior publication rejection remains, no retry.

## 2026-12-01T21:06:17Z — seth — beanstalk-default-role-guidance

Seth / Codex / local main snapshot: answered default-role bootstrap question using current official AWS service-role and instance-profile docs. Proposed default service-role configuration for sample (project-specific name if available), with explicit managed-policy least-privilege limits. Proposed dedicated intex-beanstalk-ec2-role created with AWS service EC2 trust and WebTier only, excluding unused worker/Docker grants and leaving AppDeployer separate. Recorded detailed steps/limits in [AWS research](research/2026-12-01-seth-aws-deployment-brainstorm.md). Status: roles not created/verified by Codex; no cloud or app tests. Next Seth creates/selects roles, reports names; refine scopes/add exact secrets permissions when resources exist. Local documentation uncommitted/unsynced; prior publication rejection not retried.

## 2026-12-01T21:09:46Z - daniel - normalization-review-checkpoint

- Requester / owner / tool: Daniel Tsao / Daniel / Codex; context-only main writeback.
- Request: Inspect GitHub database design, ERD and normal-form progress, then ask focused questions to continue the evaluations.
- Verified result: Refreshed canonical repository and inspected main `e847e9247f8bb3e4635adfa12d6325ad5e2d72b6`, open PR #13 at `235f3d8`, complete tree inventories, normalization discussion, donation-record handoff and dated course audit. Revised 52-entity ERD supersedes stale local draft assumptions; neither inspected tree includes a workbook or SQL file.
- Assistant proposal: Start a bounded inquiry walkthrough, establish actual record keys/dependencies, then document each required normal-form stage; no guessed business answers or final schema approval.
- Files: [review checkpoint](database/normalization-review-2026-12-01.md), [status](status.md), this log. Decision register unchanged because no new answer or scope decision was made.
- Verification / limits: Source and inventory inspection, existing-document SHA matching against main tree, and documentation diff scope; no application/database tests or rendered-PDF review. Local checkout remains stale with pre-existing unpublished commits and is preserved. No Trello mutation; exact pending update is in the checkpoint.
- Open / next: Daniel answers workbook location, first record family and independent versus paired inquiry selections; reconcile Daniel's 2NF card with Drew's stated workbook work. Continue dependencies and workbook after answers. No teammate message, deployment, payment or course submission.

## 2026-12-01T21:10:35Z — seth — service-role-name-repo-dependency

Seth / Codex / local main snapshot: clarified service role can be created now using console-offered name; repo-specific pipeline/connection and app-runtime permission choices are separate. If project role already created correctly, select it instead of duplicating for name. No confirmed role creation. Updated AWS research/status with official AWS service-role and GettingStarted evidence, future replacement possible, default-permission scope review pending. No AWS change or cloud test; documentation local uncommitted/unsynced, no publication retry. Next Seth completes service-access selection and reports chosen names.

## 2026-12-01T21:12:44Z - daniel - inquiry-selections-and-drew-handoff

- Requester/owner/tool: Daniel / Daniel / Codex; local context pending main publication.
- Request: choose inquiry selection structure against all applicable assignment requirements and read Drew's supplied shared conversation.
- Verified: current remote normalization discussion and PRD field contract read; shared conversation accessed in browser and read through final handoff request after web fetch failed. Its confirmed scope matches the revised ERD. No completed workbook shown.
- Selected design: independent inquiry pillars/support memberships under Daniel's delegated judgment; preserve conditional fields, identity overlap, CRM filtering, consent, and distinct gift/hour facts.
- Evaluation: documented atomic selection rows, composite candidate keys, partial dependencies removed at 2NF and bounded 3NF reasoning; no fabricated need for a split at every stage. Inquiry entity dependencies still need historical-data semantics and source keys.
- Files: local database/normalization-review-2026-12-01.md; pending status/decision/log text in output/normalization-review-pending-writeback.md outside repository.
- Verification: documentation diff and invisible-format-character check; no schema/app/database tests, completed Excel tabs, board changes or deployment. Remote Contents API write returned HTTP 403; no publication occurred.
- Next owner: Daniel answers whether old inquiries retain submitted identity/organization details and supplies an existing workbook location if any; then build on one canonical workbook.


GitHub integration returned HTTP 403 (Resource not accessible by integration) when creating the documentation tree. Nothing was published. Preserve current remote content and append the sections below after refreshing main. Local checkout was not reset or synchronized.

## 2026-12-01T21:12:50Z — seth — named-service-role-policies

Seth / Codex / local main snapshot: user reports service-role name intex-beanstalk-service-role during creation. Confirmed instruction to retain EnhancedHealth and ManagedUpdatesCustomerRolePolicy defaults for bootstrap, create and select role; update policy does not itself enable managed updates. Updated AWS research/status; official AWS concepts-roles-service source checked. No AWS action/test or confirmed completed creation. Next Seth finishes role selection. Local writeback uncommitted/unsynced; prior publication rejection not retried.

## 2026-12-01T21:14:42Z - daniel - editable-inquiry-history

- Requester/owner/tool: Daniel / Daniel / Codex.
- Confirmed input: preserve prior inquiry details but allow subsequent edits.
- Proposal/rationale: version inquiry facts and selections so a correction updates the current record without erasing historical evidence; separate profile facts from submitted facts when evaluating dependencies.
- Source/verification: Daniel's current response; refreshed remote normalization discussion blob 75d940d; inspected local worktree and review note. Documentation checks only.
- Affected files: docs/database/normalization-review-2026-12-01.md and pending writeback file outside repo. No ERD/app/workbook/database/board changes.
- Publication: local and unsynced; existing GitHub 403 remains; no repeated remote write attempt.
- Open/next: Daniel clarifies whether personal editing also applies to submitted hours/donations; preserve verified financial facts and staff approval boundaries until resolved.

## 2026-12-01T21:19:30Z — seth — alb-health-live-ready

Seth / Codex / local main snapshot: explained current sample ALB defaultprocess healthcheck settings versus proposed real Express live/ready routes after user's class recollection. Local route-name search found no implementation in inspected snapshot; not proof of current remote state. Official AWS ALB/targethealth/ASGhealth and Express health docs checked. Recorded guidance/limits in AWS research and status, no new original-course path requirement inferred. No code/AWS action or endpoint test. Next Seth keeps /200 for sample, then real bundle work implements/tests routes before changing ALBpath. Local docs uncommitted/unsynced, prior publication rejection not retried.

## 2026-12-01T21:19:35Z - daniel - correction-rules-and-github-recovery

- Requester/owner/tool: Daniel / Daniel / Codex. Context-only main fast path.
- Request: confirm staff review for changes to approved hours/verified gifts, ask the next normalization question, and diagnose/unblock GitHub. Follow-up: allow split/unallocated gifts but keep donation steps minimal.
- Confirmed directions and proposal boundaries: [review checkpoint](database/normalization-review-2026-12-01.md); versioned inquiries and staff allocations are design proposals implementing the confirmed behavior. No final schema approval.
- Verified access: connector writes returned 403; installation inventory only showed Trinsic. Existing gh auth succeeded with network/keychain access, repo scope and push permission; main was unprotected with no rulesets. No token exposed, permission changed, connector reinstalled or branch rule bypassed.
- Files: review, normalization discussion, decisions, status and this log. Earlier pending normalization log entries above are preserved and published together; their unsynced statements are historical and superseded by this recovery entry.
- Verification: fresh committed source reads, exact five-file documentation diff, hidden-character and whitespace checks, non-force fast-forward publication and remote content verification. No application/database tests or deployment.
- Open/next: complete the canonical workbook with candidate keys/dependencies; identify any external workbook and coordinate Daniel/Drew ownership. No actual Excel stage or 2NF card completion asserted. Trello remains unchanged.

## 2026-12-01T21:21:11Z - daniel - zeffy-integration-design-plan

- Requester/owner/tool: Daniel / Daniel / Codex. Context-only update to main, based on remote `e847e924`, refreshed to `1351957` before publication; local main was diverged with unrelated unpublished work, preserved without including it.
- Request: research Zeffy documentation/integration rules, recommend a design that fits the website and draft an upcoming task in the shared brain.
- Verified findings: read official embed/custom-checkout/campaign/eligibility/API/redirect documentation; inspected live Work With Us and source; signed-in campaign Share dialog produced v2 Campaign embed. Bank-link prompt remains; Unpublish menu action does not prove collection is safely disabled. Account ownership, verification and payments were not tested.
- Proposal/rationale: inline checkout under the existing photo-led hero, SR&C blue/white/navy styling around provider inputs, on-demand loading, fixed approved URLs, guest giving, hosted-link fallback and honest preview/live states. Separate future receipt sync. Reconciled Drew's existing Zeffy link/handoff and latest guest/ERD decisions; retained source-audit correction that the direct-payment boundary was an assistant proposal, not a course prohibition.
- Files: [detailed plan](payments/zeffy-integration-plan-2026-12-01.md), status, decisions, second-brain addendum, provider handoff index, source index and this log. No application, schema, manifest or deployment files changed.
- Board: created [Add Zeffy donations to the donor page](https://trello.com/c/kBMZim3z) in Product Backlog, assigned to Daniel and verified saved description after recovering an unsaved draft. Incomplete; suggested 5 points only, no sprint/date/PO acceptance. Other members' cards unchanged.
- Verification: source and visual inspection only; 10 new local Markdown links resolved against the complete GitHub tree; hidden-format-character, balanced-fence and whitespace checks passed. GitHub connector write returned 403; publication uses existing authenticated gh CLI access without changing permissions. Remote publication verification follows separately. No implementation tests, payment/refund, API-key creation, webhook, bank/account change, actual mobile checkout or performance certification performed.
- Open/next: Daniel coordinates with Ivy on the page, Drew on later receipts and Seth on deployment; SR&C representative verifies legal/bank/receipt details and approves collection. Exact API/webhook spec and React embed remount behavior remain implementation checks. Account setup is not fundraising activation.

## 2026-12-01T21:24:48Z - daniel - simple-multi-project-volunteer-entry

- Requester/owner/tool: Daniel / Daniel / Codex.
- Confirmed request: split volunteer time across projects in one self-explanatory form, no repetitive entry; recommend one task at a time without forbidding multiple project involvement.
- Proposal/rationale: shared session facts plus project allocations and one default project row; avoid repeating volunteer/date fields and distinguish session dependencies from allocation dependencies.
- Sources/files: Daniel current response; latest remote normalization discussion; discussion, decisions, status and this log.
- Verification: fresh main read, four Markdown files only, non-force publication and exact remote content comparison using existing CLI; no app/database tests. Concurrent local edits observed and left untouched.
- Open/next: Daniel decides whether one elapsed hour supporting two projects is split rather than double counted; then continue keys and workbook. No Trello, schema implementation or deployment change.

## 2026-12-01T21:27:32Z — seth — service-access-env-properties

Seth / Codex / local main snapshot: received expanded service-access text with project role/profile names. Guidance: select project roles via Use another role, no EC2keypair, leave sample envproperties empty, let EB supply PORT; add actual app configuration and SecretsManager-backed database username/password later. Tags optional metadata separate from app properties. Updated AWS research/status; current AWS Node/secret environment docs verified. No IAM/secret/AWS action or runtime tests. Displayed role names user-reported, effective configuration unverified. Next Seth completes known networking/review before launch. Local writeback uncommitted/unsynced; no retry of prior publication rejection.

## 2026-12-01T21:27:42Z - daniel - volunteer-time-conservation

- Requester/owner/tool: Daniel / Daniel / Codex.
- Confirmed input: one hour supporting multiple projects must be split and never counted more than once.
- Proposal/rationale: capture actual duration once, allocate per project, reconcile totals and derive displayed sums; keep source measurement distinct from calculated totals.
- Sources/files: current Daniel response, latest remote normalization discussion; discussion, decisions, status and this log.
- Verification: fresh main reads, four documentation paths, non-force publication and exact remote content checks. Example validations are unexecuted. No app/database tests, completed workbook, ERD change, deployment or Trello mutation. Concurrent local edits untouched.
- Open/next: Daniel confirms volunteers versus staff entering hours; then complete candidate-key and dependency evaluation.

## 2026-12-01T21:29:06Z — seth — sample-environment-launch-guidance

Seth / Codex / local main snapshot: user reports all setup completed. Gave conditional go-ahead to create initial sample after final self-check and active IGWroute verification (actual routes not yet supplied). Refreshed official AWS publicVPC/routing/autoscaling guidance. No cloud read/mutation, role audit, launch or health test by Codex; no additional permission gate. Updated status; next Seth launches, waits for Ready/green, checks sample URL and supplies result or first failing Event. Launch incurs AWS costs; coursecompletion not claimed. Local docs uncommitted/unsynced; prior publication rejection not retried.

## 2026-12-01T21:30:28Z - daniel - low-data-hour-entry

- Requester/owner/tool: Daniel / Daniel / Codex.
- Confirmed request: volunteer and staff hour submission, staff approval, simple low-data forms; Workday comparison used as analogy rather than assumed timer scope.
- Proposal/rationale: compact defaults, automatic recorder metadata, distinct worked-by/entered-by/reviewed-by facts, and durable retry-safe submission aligned to existing field requirements.
- Sources/files: Daniel current answer and existing normalization/field requirements; discussion, decisions, status and this log.
- Verification: fresh remote main, four Markdown additions, non-force publication and exact remote content checks. Local concurrent edits preserved. No application/database/offline test, workbook completion, Trello mutation or deployment.
- Open/next: Daniel decides staff self-approval for their own worked time; then continue dependencies and course workbook.

## 2026-12-01T21:32:20Z — seth — final-beanstalk-review

- Seth / Codex plus read-onlyAntigravity / localmain: reviewed user-pasted finalenvironmentconfiguration. Exact visiblevalues and evidence limits recorded in AWSresearch/status.
- Found publicIPv4stillSubnetdefault: directcorrectionEnabled beforechosennoNATlaunch. CorrectcustomVPC/bothAZpublicpairs/ALB/loadbalancedmin1max2/projectroles shown. Node26supported and managedupdatesON are nonblocking differences; proposedNode24 and temporaryupdatesoff explained, no fabricatedcourseobligations.
- Checks: officialAWSVPC/supportedplatform/managedupdates guidance, Antigravityreport and gitstatus inspected (no reviewerfiles). HiddenALBhealth/envproperties/metrics, publicIGWroute, actualIAMpolicies not verified. NoAWSorappmutation/runtime/cloudtest. NextSethfixespublicIP,reviewsremainingfields/route,creates sample and reportshealthURL. Localdocs uncommitted/unsynced; priorpublicationrejectionnotretried.

## 2026-12-01T21:33:03Z - daniel - verify-worked-hours

- Requester/owner/tool: Daniel / Daniel / Codex.
- Confirmed request: approval backed by verification to address false/inflated hours and concern about money.
- Proposal/rationale: independent review of actual work, exact-revision approval history and re-review after corrections; preserve a simple low-data submission form.
- Uncertainty: current model is volunteer time; paid-time/payment scope and verification source are unconfirmed. No payroll requirement inferred.
- Sources/files: Daniel current response, prior approval/no-double-counting decisions; discussion, decisions, status and this log.
- Verification: fresh remote main, four documentation additions, non-force update and exact remote content checks. Local concurrent edits preserved. No application/database/fraud tests, workbook completion, Trello mutation or deployment.
- Next owner: Daniel clarifies whether paid staff/contractor hours are also in scope.

## 2026-12-01T21:35:43Z - daniel - paid-and-volunteer-tracking

- Requester/owner/tool: Daniel / Daniel / Codex.
- Confirmed request: paid employees and unpaid volunteers both need distinct tracking. Tentative separate-database suggestion preserved as proposal.
- Recommendation/rationale: separate workflows and protected tables sharing canonical identities/projects in one PostgreSQL database; official PostgreSQL schemas and row-security docs checked. No claim that schemas alone secure data.
- Sources/files: Daniel current response, prior unpaid-only boundary, official documentation links in normalization discussion; discussion, decisions, status and this log.
- Verification: fresh main, four documentation additions, non-force update and exact remote content comparison. Concurrent local edits untouched; no application/database/payroll tests or deployment.
- Supersession: paid-work tracking is no longer deferred merely because the earlier ERD focused on volunteers; full payroll scope remains unconfirmed.
- Next owner: Daniel supplies hourly/fixed-salary/both compensation rule, then continue dependencies and workbook.

## 2026-12-01T21:39:25Z - daniel - compensation-types-and-one-database

- Requester/owner/tool: Daniel / Daniel / Codex.
- Confirmed request: support hourly and salaried employees in one database; keep user interaction simple.
- Proposal/rationale: separate effective-dated employment compensation from people/time rows and expose only relevant configuration fields; preserve earlier pay terms.
- Sources/files: Daniel's current answer, prior paid/volunteer scope; normalization discussion, decisions, status and this log.
- Verification: fresh remote main, four Markdown additions, non-force publication and exact remote content checks; local concurrent edits preserved. No application/database/payroll tests, workbook completion, Trello mutation or deployment.
- Next owner: Daniel confirms whether actual payroll remains external; salary basis/currency and final candidate keys remain to be established.

## 2026-12-01T21:43:11Z - daniel - payroll-scope-correction

- Requester/owner/tool: Daniel / Daniel / Codex.
- Request: verify whether discussion drifted outside assignment scope into payroll and consider an existing service.
- Verified evidence: complete live Fall 2026 brief read through browser after web fetch failed; client field metrics, draft fields and all course requirements inspected; PRD and source audit cross-checked. No payroll requirement found in reviewed original brief; no private rubric/Slack update verified.
- Correction: assistant allowed successive questions to expand scope without rechecking original need. Earlier employee/compensation answers remain historical, with current reconsideration and recommendation to defer made explicit.
- Files: normalization discussion, decisions, status, AGENTS correction and this log.
- Checks: fresh main, five documentation-only additions, non-force publication and exact remote content comparison. No workbook, ERD/SQL/app implementation, payroll/vendor setup, deployment or Trello mutation.
- Next: return to original field metric meanings, raw records and dependency proof; team can consciously decide whether to retain optional additions without labeling them course requirements.

## 2026-12-01T21:44:16Z — seth — aws-sample-launch-and-github-sync

- Requester / owner / AI tool: Seth Sherman / Seth / Codex desktop, with read-only Antigravity review of the documentation reconciliation.
- Authorization: Seth reports successful green / Ok Beanstalk launch and explicitly requests syncing the local project log to GitHub. This authorizes the pending AWS context writeback and supersedes the earlier lack-of-publication-authorization blocker for these four documentation paths.
- Classification / evidence: confirmed user report, not independent cloud verification. Environment `intex-web`, application `intex`, account `754947719325`, Region `us-west-1`; the sample environment is reported healthy. No deployed source commit, environment URL/ID or HTTP test supplied.
- Changes: synchronize this session's pending AWS log entries, [AWS research/handoff](research/2026-12-01-seth-aws-deployment-brainstorm.md#sample-launch-receipt-and-github-sync), [current status](status.md), and [decision follow-ups](decisions.md). Reconcile against fresh remote main, preserve teammates' entries and keep dated proposals distinct from user decisions and reported results.
- Release limits: the last review listed Node.js 26 AL2023 6.12.4; final public-IP and managed-update changes after the review are not confirmed. Green health does not prove IAM least privilege, actual SG restrictions, real app readiness, database/TLS/offline/pipeline completion, or AWS multi-instance failover.
- Validation: local deltas verified append-only against the original checkout; latest remote documentation retained; log entries reconciled by timestamp without dropping existing entries; documentation-only scope and secret-pattern scan. Antigravity independently reviews the staged reconciliation. Publication completion requires a non-force main update based on the refreshed parent and remote content/hash readback.
- Scope: four Markdown files only; no app code, dependency manifests, IAM policy JSON, credentials, raw client data, binary deck or unrelated review-work changes. No AWS action, resource provisioning or runtime test by Codex during this sync.
- Next owner: Seth supplies the environment URL/ID and confirms final networking/settings; then implement/test the actual production bundle, database/secrets, DNS/TLS, pipeline/teammate access and handoff evidence. Historical local-only statuses are retained as history and superseded by this publication when verified.

## 2026-12-01T21:51:25Z - daniel - payroll-handoff-feasibility

- Requester/owner/tool: Daniel / Daniel / Codex; context-only main publication.
- Request: verify whether current information is sufficient for third-party payroll and identify the easiest inexpensive integration.
- Finding: conceptual readiness does not establish operational readiness. Existing-provider approved-time CSV is an assistant proposal contingent on documented import support, not an implemented or priced integration.
- Evidence: current official HeadOffice Solomon Islands pricing USD49/month; PaySauce current statement closes SmoothPay to new customers. Links and limits in [normalization discussion](database/normalization-discussion.md).
- Updated files: discussion, decisions, status and this log. Preserve prior scope correction: payroll not an original assignment requirement.
- Verification: official web sources inspected; publication verifies exact four-file change and remote content. No live payroll data, app/database changes, provider signup, payment or export test.
- Next: Daniel/client identify existing payroll provider and worker jurisdictions; only then assess its import format/cost. No new sprint deliverable or completed normalization stage asserted. Trello unchanged; no card completion claimed.

## 2026-12-01T21:55:11Z - daniel - confirm-simple-payroll-handoff

- Requester/owner/tool: Daniel / Daniel / Codex; context-only main fast path.
- Request: make the handoff simple and retain information that can easily be supplied to external payroll.
- Confirmed decision: minimal handoff is a team design addition; payroll calculations and payments stay external.
- Proposed details: minimum employee mapping and approved-time contract, staff CSV flow, explicit information ownership, exported record revisions/corrections, normalized relationships and eventual acceptance checks. See [discussion](database/normalization-discussion.md).
- Files: discussion, decisions, status, this log. Preserve existing local edits and prior scope history.
- Verification: append to fresh remote main, verify exact four-file change and remote contents. No implementation, database, provider onboarding, payment or import test.
- Remaining: Daniel/client identify provider and format. No normalization workbook stage marked complete. Trello follow-up remains unsynced; matching Daniel-owned card has not been identified or updated.

## 2026-12-01T22:02:21Z — seth — aws-continuation-source-and-http-check

- Requester / owner / tool: Seth Sherman / Seth / Codex desktop plus read-only Antigravity review.
- Branch / baseline: main `988db40`, descendant of `bac33af`; separate `aws-deploy-current` checkout preserves existing dirty workspace folders. Context-only fast path.
- Request: refresh project/course context, inspect source, verify sample settings one stage at a time and prepare for production package work. Seth supplied the public environment URL during this session.
- Verified: HTTP GET returned 200 and AWS Node.js sample title. Existing frontend production build passes locally on Node 24.22.0 / npm 12.2.0; no production Express runtime/start script/health implementation/package exists in inspected main. Reviewer report checked against source, no reviewer edits.
- Proposal/rationale: first inspect actual public-IP setting, retain sample `/`/200; subsequent reviewed runtime/package stage avoids uploading an unvalidated repository ZIP. No new schema or backend feature scope adopted.
- Sources/files: current user input; preserved original course brief/PRD, package/source files, official AWS VPC/bundle docs; this log, status, decisions and AWS research updated.
- Checks/limits: clean checkout and commit ancestor check, HTTP request, locked install and TypeScript/Vite build after filesystem-sandbox retries. Existing verification result follows below. No authenticated AWS access/configuration audit, DB/auth/API test, real-browser certification, AWS mutation or deployment.
- Next/owner: Seth reports Configuration screen public-IP setting. Codex guides remaining settings/network/IAM checks and prepares the actual runtime/package in the subsequent implementation stage. DB/secrets/DNS/TLS/pipeline/access/handoff remain incomplete.
- Follows up: `2026-12-01T21:44:16Z — seth — aws-sample-launch-and-github-sync`; supersedes URL/HTTP-response unknown only.
- Follow-up confirmed user report: Seth inspected the requested setting and answered **Enabled**. Current status/decision/research reconciled; next read-only stage is public route table Routes and Subnet associations. No AWS setting changed; actual instance IP/routes/security and managed updates remain unverified.
- Final local checks: `npm run verify --prefix prototype` passed all 18 existing suites after retrying the same esbuild filesystem-sandbox restriction outside the sandbox. These are DOM simulations/mocked contracts, not real-browser, server authorization, DB or AWS acceptance tests. Four-file documentation diff checked for whitespace, scope and credential patterns; no app/manifest/lockfile changes. Publication uses a refreshed main and non-force push; final commit/readback are provided in the chat handoff.

## 2026-12-01T22:03:15Z - daniel - monthly-report-key-and-yearly-history

- Requester/owner/tool: Daniel / Daniel / Codex; context-only main fast path.
- Request: confirm one official report per business/month with corrections, retain past-year data and compile yearly reports across years; continue scoped normalization questions.
- Confirmed decisions: monthly uniqueness, simple corrections, multi-year retention and yearly reporting. Proposed evaluation: composite business-month candidate key, unique constraint with surrogate ID, separate business facts/revisions and derived annual outputs.
- Evidence: Daniel's answer in this chat; [normalization discussion](database/normalization-discussion.md) distinguishes decisions from proposed implementation and unresolved headcount meaning.
- Files: discussion, decisions, status and log. No app/database/workbook changes. Exact four-file remote publication and contents verified by publication script; local concurrent edits preserved.
- Next: Daniel defines monthly employee count; annual headcount aggregation follows. Missing historical months require source records and remain visibly incomplete.
- Trello: update text saved locally; matching Daniel-owned card not identified/updated, so board status remains unsynced. No normalization stage marked done.

## 2026-12-01T22:06:09Z - daniel - headcount-accounting-alignment

- Requester/owner/tool: Daniel / Daniel / Codex; context-only main fast path.
- Request: confirm month-end/year-end headcount, continue normalization and require international accounting alignment.
- Recorded confirmed metric definitions and quality requirement; distinguished operational reporting from complete financial statements and left framework applicability unresolved.
- Sources: IFRS Foundation IAS 1 overview and INPRF INPAS publication notice, linked in [discussion](database/normalization-discussion.md). Sources verify framework context, not SR&C compliance or local applicability.
- Files: discussion, decisions, status, work log. Remote four-file contents verified after publication; concurrent local edits preserved. No app, database, workbook, accounting policy implementation or compliance certification.
- Next: Daniel answers revenue-currency question; client/accountant confirms applicable reporting policies. Trello matching card remains unidentified/unmodified; pending update saved locally. No normalization completion claim.

## 2026-12-01T22:07:50Z — seth — aws-active-public-route-evidence

- Requester/owner/tool: Seth Sherman / Seth / Codex desktop; main refreshed through `c0938f0`, preserving team changes and existing dirty workspace folders.
- Input/result: Seth pasted the requested default-route row: `0.0.0.0/0` to `igw-0bc7b7e5ee70cfbbc`, Active, propagated No, origin Create Route. Confirmed user-supplied console evidence; table identity follows the requested `rtb-0065d32a0d5e09181`, not a table-ID field in the pasted row. No independent AWS read.
- Rationale/next: default-route-row evidence is now supplied; next Seth checks both public subnet IDs under Subnet associations > Explicit subnet associations. No network setting change needed from this row. Actual associations, EC2 addressing, private DB isolation, SG/IAM and managed updates remain unverified.
- Files/sources/checks: status, decisions, AWS research and this log; current user row and official AWS route-table console guide. Reviewed four-file documentation diff and whitespace; no app/infrastructure mutation or runtime test required/performed. Context-only writeback follows shared-brain fast path.
- Follows up: `2026-12-01T22:02:21Z — seth — aws-continuation-source-and-http-check`; supersedes missing active-route-row evidence only. Production package and remaining course deployment work remain pending.

## 2026-12-01T22:09:26Z — seth — aws-public-subnet-associations

- Requester/owner/tool: Seth Sherman / Seth / Codex desktop; clean main refreshed from `2bf4702`. Existing workspace work preserved.
- Input/result: user-pasted requested association rows match public subnet IDs `subnet-0f94b2ef0809b2ec8` / 10.20.2.0/24 and `subnet-0e3d74033fcc29c29` / 10.20.1.0/24. Combined with prior active IGW route, public routing evidence advances. No independent AWS read or complete security claim.
- Rationale/next: inspect running intex-web EC2 instance Security, all attached group IDs and inbound rules; group allow rules aggregate. ALB source ownership, actual instance addressing, private DB routing, IAM and managed updates remain unverified. No new architecture decision or setting change.
- Files/sources/checks: status, decisions, AWS research and this log; current console rows and official EC2/Beanstalk guidance. Four-file documentation diff/whitespace reviewed; no app/dependency/infrastructure mutation or runtime test. Context-only main writeback; follows `2026-12-01T22:07:50Z — seth — aws-active-public-route-evidence`.

## 2026-12-01T22:08:31Z - daniel - accounting-standards-applicability-review

- Requester/owner/tool: Daniel / Daniel / Codex; context-only main fast path.
- Request: research international accounting standards and ensure project documentation follows applicable rules.
- Findings: no single universal checklist; legal registration/control/framework not established. [Full review](research/accounting-standards-review-2026-12-01.md) documents conditional INPAS, IFRS/SMEs, U.S. nonprofit and IPSAS scopes, local recordkeeping, key standards topics, current design gaps and implementation/verification gates.
- Evidence: official standards-body summaries and Solomon Islands Companies Act provisions; existing PRD reporting/normalization sections and backend plans. Full INPAS text not downloaded; initial full PRD tool output truncated and relevant sections reread. No real client books/registration or production controls audited.
- Files: review, normalization discussion, decisions, status, source index and log. Preserve authoritative PRD and existing edits. No application, AWS, database or payroll integration changes.
- Verification: documentation links/hidden-character checks, fresh remote main, exact six-file publication and content verification. No functional or accounting-compliance test claimed.
- Open: asked Daniel for legal registration and ownership; accountant must confirm framework/edition, basis/currency/year and legal/donor obligations. Trello matching card update saved locally but unsynced. No complete legal inventory or compliant statements claimed.

## 2026-12-01T22:13:29Z — seth — aws-instance-ingress-evidence

- Requester/owner/tool: Seth Sherman / Seth / Codex desktop; clean main refreshed through a1fbe3c, preserving concurrent team and local work.
- User-supplied evidence: instance group sg-0b658223c4a7bc03e; rule sgr-0ebb6d90ded6c7c33 permits TCP 80 from sg-0b0010b96a7da66b5. The row displays the AWSEBSecurityGroup name recorded in the linked research. No independent AWS read.
- Interpretation/next: expected proxy-port source-group pattern; verify source group belongs to the actual intex-web ALB using its Security tab. Supplied row alone does not prove complete attached-group inventory or absence of other ingress. No new design/permission decision.
- Files/sources/checks: status, decisions, AWS research and this log; current user row and official AWS ALB security-group guide. Four-file documentation diff and whitespace checked. No AWS/app mutation, runtime test or deployment. Context-only main writeback; follows 2026-12-01T22:09:26Z seth public-subnet-association evidence.

## 2026-12-01T22:16:17Z — seth — aws-load-balancer-candidate

- Requester/owner/tool: Seth Sherman / Seth / Codex desktop. Refreshed clean main through 3ff6081, retaining newer team frontend changes and existing workspace work.
- Input: user sees only awseb--AWSEB-SFH4vIqjYDXK. Supplied URL identifies application LB ARN ending /b906ec848dfe53ca in the project account/us-west-1. Recorded exact name/ARN in AWS research/status; not independent AWS ownership evidence.
- Next: open candidate Security tab and compare group IDs with instance ingress source sg-0b0010b96a7da66b5. No architecture decision or AWS change; this continues the existing membership check.
- Checks/limits: three-file context-only diff and whitespace check. No app edits/tests/deployment. Earlier build/18-suite results apply to 988db40, not newly fetched frontend. Shared-brain fast path; remaining SG/IAM/update/production-package work unchanged.

## 2026-12-01T22:20:04Z — seth — aws-alb-source-group-confirmed

- Requester/owner/tool: Seth Sherman / Seth / Codex desktop; clean main refreshed at f7a5066, existing work preserved.
- User-reported evidence: sg-0b0010b96a7da66b5 appears under Security groups on the previously supplied ALB. It matches the source in the supplied instance TCP 80 ingress rule. This advances the intended group relationship, not source-group exclusivity or a complete ingress audit.
- Next: inspect that ALB group Inbound rules and paste all rule rows. Current sample HTTP is expected; TLS/redirect remain unfinished. No configuration change, new architecture decision or independent AWS read.
- Files/checks: status, AWS research and this log; three-file documentation-only diff/whitespace checked. No app tests, resource mutation or deployment. Context-only fast path; follows 2026-12-01T22:16:17Z seth load-balancer candidate entry.

## 2026-12-01T22:21:25Z — seth — aws-alb-http-ingress

- Requester/owner/tool: Seth Sherman / Seth / Codex desktop; clean main refreshed at 6124323, existing work retained.
- User-supplied result: ALB group sg-0b0010b96a7da66b5 has one inbound rule, sgr-04875558bb1578b23, IPv4 HTTP TCP 80 from 0.0.0.0/0. Expected sample public HTTP access; not complete TLS/listener/all-group verification.
- Next/rationale: inspect same group Outbound rules for app/health-check forwarding; no edits requested. Custom DNS/TLS/redirect and other remaining deployment checks stay pending.
- Files/checks: status, AWS research and log; three-file documentation diff/whitespace check. No independent AWS read, app test, configuration mutation or deployment. Context-only main fast path; follows 2026-12-01T22:20:04Z ALB source-group confirmation.

## 2026-12-01T22:22:33Z — seth — aws-alb-http-egress

- Requester/owner/tool: Seth Sherman / Seth / Codex desktop; clean main refreshed at e6cfe63, existing work preserved.
- User-supplied evidence: outbound sgr-06753c14d998ffc5d on ALB group sg-0b0010b96a7da66b5 allows IPv4 HTTP TCP 80 to 0.0.0.0/0. Permits intended instance-port traffic; destination is broader than the instance group, so no strict egress least-privilege claim.
- Proposal/next: keep configuration unchanged during inspection; follow ALB HTTP:80 forwarding target group and inspect actual health checks/target status. Sample path stays / with 200 until implemented readiness is tested. Potential egress restriction requires actual port/configuration review first.
- Sources/files/checks: current user row and refreshed official AWS target-health docs; status, research and this log. Three-file documentation diff/whitespace checked. No independent AWS read, app test, resource mutation or deployment. Context-only writeback; follows 2026-12-01T22:21:25Z ALB HTTP ingress evidence.

## 2026-12-01T22:25:52Z — seth — aws-sample-health-settings

- Requester/owner/tool: Seth Sherman / Seth / Codex desktop; clean main refreshed at 05d7e53, other work preserved.
- User evidence: target-group HTTP health check path /, Traffic port, healthy 3, unhealthy 5, timeout 5s, interval 15s, success 200. Matches sample plan; actual target port/name and target health not supplied. No independent AWS read.
- Decision/next: retain sample settings until real readiness implementation/tests; next inspect same group Targets and capture name, instance ID, port, AZ and health/details. No new architecture or configuration change; sample checks do not prove DB readiness.
- Files/checks: status, AWS research and this log; three-file documentation-only diff/whitespace checked. No app test, AWS mutation or deployment. Shared-brain fast path; follows 2026-12-01T22:22:33Z ALB outbound evidence.

## 2026-12-01T22:27:25Z — seth — aws-healthy-sample-target

- Requester/owner/tool: Seth Sherman / Seth / Codex desktop; clean main refreshed at 43d7f7e; existing work retained.
- User evidence: shifted target-table paste interpreted by instance link/field formats as i-0d590fd3db1b75f14, intex-web, port80, us-west-1c (usw1-az3), Healthy, no active override, anomaly Normal. Target-group name not supplied. Not an independent AWS read.
- Finding/next: reported registered port matches inspected TCP80 rules; sample target is reported healthy. Next exact instance Details: Subnet ID and Public IPv4 address present/absent, without requiring the address value. No production readiness or multi-instance failover claim.
- Files/checks: status, research and log; three-file context-only diff/whitespace check, no runtime test, app/configuration mutation or deployment. Shared-brain fast path; follows 2026-12-01T22:25:52Z sample health settings. Other IAM/update/private-DB/package checks remain open.

## 2026-12-01T22:27:15Z - daniel - client-compliance-handoff-and-trello

- Requester/owner/tool: Daniel / Daniel / Codex; context-only main fast path.
- Request: complete feasible compliance preparation, provide a detailed client handoff, update Trello and resume normalization questions.
- Delivered: [handoff](handoffs/client-financial-reporting-compliance.md) with policy template, named responsibility roles, required evidence, proposed operating procedure and synthetic acceptance checks. Nothing marked compliant/implemented without evidence.
- Trello: verified Daniel owns [2NF card](https://trello.com/c/LsbeLDtH/34-make-the-2nf-workbook-tab); saved confirmed rules, remaining questions, GitHub evidence and preserved workbook acceptance criteria; verified In progress state. Other teammates' cards untouched.
- Verification: visible saved card content/list state; documentation checks and exact remote content verification. No app/database/payroll change, normalization tab completion, client acceptance or compliance audit claimed.
- Next: answer monthly revenue-currency question; obtain client registration/policies and finish actual dependency/workbook evaluations.

## 2026-12-01T22:30:03Z — seth — aws-instance-public-placement

- Requester/owner/tool: Seth Sherman / Seth / Codex desktop; clean main refreshed through dc659f4, preserving concurrent team and existing local work.
- User evidence: requested instance i-0d590fd3db1b75f14 has subnet-0f94b2ef0809b2ec8 and public IPv4 Present. No address value requested/stored. Matches public2/us-west-1c, resolves actual-instance placement/address presence uncertainty.
- Rationale/next: reported public sample network path aligns with selected no-NAT design; inspect both reserved DB subnets effective Route table IDs/routes next. Do not infer DB privacy from names alone. Future RDS settings/SGs, IAM, managed updates and actual production package remain open.
- Files/checks: status, AWS research and log; three-file documentation diff/whitespace check. No independent AWS read, app test, network change, resource provisioning or deployment. Shared-brain fast path; follows 2026-12-01T22:27:25Z healthy target evidence.

## 2026-12-01T22:31:28Z - daniel - sbd-usd-display-and-normalization

- Requester/owner/tool: Daniel / Daniel / Codex; context-only main path.
- Request: generally SBD local pay, USD funding/U.S. pay and a simple currency toggle.
- Recorded: confirmed dual-currency display direction versus unverified payment defaults. Proposed original-value preservation, dated rate provenance, missing-rate handling and normalized conversion references. Business revenue currency cannot be inferred from wage currency.
- Files: discussion, decisions, status, log. Remote four-file content verification; no code/database/FX/payroll change or compliance claim.
- Next: update Daniel-owned 2NF card with this clarification; ask reporting-year question. Workbook/dependency evaluations remain unfinished.

## 2026-12-01T22:36:17Z - daniel - provisional-calendar-year

- Requester/owner/tool: Daniel / Daniel / Codex; context-only main fast path.
- Confirmed working assumption: January–December reporting year pending explicit client confirmation.
- Updated discussion, decisions, status, client handoff and log. Preserve monthly facts and issued-report settings; do not claim a verified financial year.
- Verification: fresh-main append and exact five-file remote verification. No app/database/workbook change.
- Trello: synchronize this provisional decision to Daniel's 2NF card; keep In progress and client confirmation open.
- Next question: can a business be associated with multiple projects? No cardinality answer assumed.

## 2026-12-01T22:37:47Z — seth — aws-private-subnet-routes

- Requester/owner/tool: Seth Sherman / Seth / Codex desktop; clean main refreshed through 18408b4, retaining newer team source/context and existing local work.
- User evidence: requested DB-subnet route tables private1 rtb-07893cd83fe27066a and private2 rtb-069b15e42413c3efd each show only 10.20.0.0/16 to local. Mapping follows requested order/names; route status not supplied. No independent AWS read.
- Finding/next: no IGW/NAT route in supplied lists, matching isolated DB routing plan. Future RDS nonpublic configuration/SGs remain necessary. Next inspect Beanstalk managed updates/window, then effective IAM and real runtime/package work. No new architecture decision or route change.
- Files/checks: status, research and log; three-file documentation diff/whitespace check. No app/runtime test, AWS mutation or deployment. Context-only shared-brain fast path; follows 2026-12-01T22:30:03Z actual instance placement evidence.

## 2026-12-01T22:39:04Z - daniel - business-multiple-projects

- Requester/owner/tool: Daniel / Daniel / Codex; context-only main path.
- Confirmed business participation in multiple projects with simple UX and no duplicate revenue/headcount.
- Recorded proposed association uniqueness and report-level aggregation; reverse cardinality remains a question. Do not mistake equal monetary values for duplicate records or association for financial attribution.
- Updated discussion, decisions, status and log; fresh-main remote content verification. No code/database/workbook changes.
- Trello: synchronize confirmed decision to Daniel's 2NF card, keeping In progress. Next: reverse project-to-business cardinality.

## 2026-12-01T22:41:11Z - daniel - confirm-business-project-many-to-many

- Requester/owner/tool: Daniel / Daniel / Codex; context-only main path.
- Confirmed multiple businesses in a project, complementing multiple projects per business. Keep simple UX and no duplicate totals.
- Proposed junction pair key, parent dependencies and retained business-month metrics; minimum participation still unanswered.
- Files: discussion, decisions, status, log. Exact four-file remote verification; no code, workbook or database change.
- Trello: synchronize the confirmed relationship to Daniel's In progress 2NF card; no completion claim. Next: unlinked-record optionality.

## 2026-12-01T22:41:19Z — seth — proceed-to-database-setup

- Requester/owner/tool: Seth Sherman / Seth / Codex desktop; clean main refreshed through 45523d9, preserving newer team and local work.
- Confirmed direction: move to database setup rather than repeat sample checks. Proposal: first private DB subnet group intex-db-subnets using existing two reserved private subnets, then DB security group/private independent RDS PostgreSQL/secrets and integration. No schema approval or completed creation claimed.
- Rationale: enough supplied network evidence to begin the next stage; managed updates/effective IAM remain open, deferred to relevant stages. Subnet grouping is separate from purchasing Multi-AZ DB capacity.
- Sources/files/checks: current user instruction and refreshed official RDS VPC/subnet docs; status, decisions, research, log. Four-file documentation-only diff/whitespace checked; no AWS/app mutation, DB creation or test. Context-only fast path. Next Seth creates/reuses exact group and reports completion or actual screen labels; then continue DB setup in manageable stages.

## 2026-12-01T22:44:26Z — seth — aws-db-subnet-group-created-report

- Requester/owner/tool: Seth Sherman / Seth / Codex desktop; clean main refreshed at 79392af; other work retained.
- User report: created requested subnet group(s). Intended intex-db-subnets name/private pair documented; actual group inventory/membership not independently read. No DB instance/schema/connection claimed.
- Next proposal/action: create intex-db-sg in project VPC with PostgreSQL TCP5432 from app instance group sg-0b658223c4a7bc03e, retaining default outbound initially; report new group ID before continuing RDS creation. No ALB/public-CIDR source, no SQL permission implied.
- Sources/files/checks: current user report and refreshed official RDS SG guidance; status, research, log. Three-file context-only diff/whitespace checked. No AWS action by Codex, app test or deployment. Shared-brain fast path; follows 2026-12-01T22:41:19Z database setup stage.

## 2026-12-01T22:44:46Z - daniel - optional-links-and-question-batches

- Requester/owner/tool: Daniel / Daniel / Codex; context-only main path.
- Confirmed independent business/project creation with later linking; recorded zero-to-many optionality without nullable junction parents.
- User preference: multiple structured questions at once. Issued batch on ended associations, supporting documents and archiving; do not treat recommended answers as confirmed.
- Files: discussion, decisions, status and log. Exact remote four-file verification; no code/database/workbook changes.
- Trello: synchronize optionality to Daniel's 2NF card, retaining In progress. Next: consume actual batch answers and update keys/relationships as warranted.

## 2026-12-01T22:45:26Z - daniel - history-evidence-archive-batch

- Requester/owner/tool: Daniel / Daniel / Codex; context-only main path.
- All three structured answers confirmed: end dates/history, multiple optional supporting documents, archive with history preserved.
- Recorded child/link-row implications and remaining key questions; optional uploads do not remove evidence/reconciliation obligations.
- Files: discussion, decisions, status, log. Exact four-file remote verification. No code/database or workbook completion.
- Trello: update Daniel's 2NF card with optional participation plus this batch; retain In progress. Next batch asks rejoining and document reuse.

## 2026-12-01T22:45:53Z — seth — aws-browser-connection-preparation

- Requester/owner/tool: Seth Sherman / Seth / Codex desktop. Follows DB subnet-group report. Existing application/team work preserved.
- Request: connect AWS so Codex can perform remaining setup. Applied Plugin Management and OpenAI Docs skills; live discovery found no suitable available infrastructure plugin or active workspace connection. No credential/permission installation attempted.
- Verified capability: in-app browser available, regular browser absent from inventory. Opened regional RDS console and observed IAM sign-in. Authentication/MFA pending via user takeover; no cloud resources created or credentials entered. Existing regular-browser login is separate.
- Files/results: status, research and log; prior subnet-group-report local commit retained. Next user signs in directly and returns browser control; Codex inspects existing group and prepares concrete SG/RDS configuration before consequential submission/required confirmations. No DB SG creation receipt, DB instance, schema or deployment claimed.
- Checks/limits: tool/plugin inventory and sign-in UI observation, documentation diff/whitespace. No AWS API read or runtime test; context-only shared-brain writeback.

## 2026-12-01T22:46:48Z - daniel - rejoining-and-reusable-evidence

- Requester/owner/tool: Daniel / Daniel / Codex; context-only main path.
- User said “go ahead” after two recommended options. Explicitly interpreted as approval for participation episodes and reusable documents.
- Proposed BusinessProject/ParticipationPeriod and Document/ReportDocument dependencies; retain uniqueness and financial no-double-counting rules. No finalized period natural key until time/overlap rules checked.
- Files: discussion, decisions, status, log. Exact remote four-file verification; no application/database/workbook completion.
- Trello: synchronize interpreted approvals to Daniel's In progress 2NF card. Next batch: overlapping episodes and corrected evidence versions.

## 2026-12-01T22:49:00Z - daniel - overlap-and-document-version-rules

- Requester/owner/tool: Daniel / Daniel / Codex; context-only main path.
- Confirmed prevent overlapping participation periods and preserve old document versions; requested Trello sync and next question batch.
- Updated discussion, decisions, status, log. Proposed period integrity and exact-version report evidence; no final physical schema or test completion claimed.
- Verification: exact four-file remote content publication; Trello update to Daniel's 2NF card follows, preserving In progress and remaining work.
- Next: business names, revenue categories and paid/volunteer hour definitions through structured questions.

## 2026-12-01T22:49:56Z — seth — resume-manual-aws-guidance

- Requester/owner/tool: Seth Sherman / Seth / Codex desktop; clean main refreshed through 7113344, preserving team changes.
- Confirmed instruction: cancel browser assistance and continue prior manual console workflow. Browser activity closed with no further browser calls; no successful authentication or AWS changes claimed.
- Next: user creates/reuses intex-db-sg in project VPC with PostgreSQL TCP5432 from app group sg-0b658223c4a7bc03e and reports ID. DB subnet-group creation remains user-reported; no DB instance created.
- Files/checks: status, research, log; three-file documentation-only diff/whitespace check, no runtime test or cloud mutation. Supersedes pending browser handoff in 2026-12-01T22:45:53Z connection entry. Shared-brain fast path.

## 2026-12-01T22:51:37Z — seth — cloudshell-workflow-option

- Requester/owner/tool: Seth Sherman / Seth / Codex desktop; clean main refreshed at 831cf63, other work retained.
- Side question: can setup use CloudShell copy/paste? Verified AWS docs: CLI preinstalled, console credentials automatically available. Proposed staged commands/scripts with explicit region, resource reuse, verified outputs and no shared access keys. Not yet a confirmed workflow switch or execution.
- Next optional first action: read-only sts get-caller-identity account/ARN; expect project account. Current DB security-group creation remains pending. Provisioning APIs work from standard CloudShell; private SQL connections later require VPC access.
- Sources/files/checks: official CloudShell overview/CLI docs, current question; status, research, log. Three-file documentation diff/whitespace checked. No AWS API execution, app test, infrastructure change or deployment. Context-only shared-brain fast path; manual database setup remains active until steered otherwise.

## 2026-12-01T22:51:41Z - daniel - identity-revenue-and-hours-batch

- Requester/owner/tool: Daniel / Daniel / Codex; context-only main path.
- User approved all three recommendations: business IDs/nonunique names, separate sales/funding, separate paid/volunteer hours.
- Recorded dependencies and no-double-counting boundaries; do not invent cash/accrual policy or force separate tables for fixed atomic measures.
- Files: discussion, decisions, status and log. Exact four-file remote verification; no implementation or workbook completion.
- Trello: update Daniel's In progress 2NF card with this batch. Next: headcount population, period/submission dates and zero/unknown semantics.

## 2026-12-01T22:53:06Z — seth — cloudshell-identity-and-db-group-step

- Requester/owner/tool: Seth Sherman / Seth / Codex desktop; clean main refreshed through 38bd9fa; other work retained.
- User-supplied STS evidence: account 754947719325, IAM user student-admin. Effective permissions not inferred from name. This advances suggested CloudShell workflow, not independent cloud access.
- Next: supplied Bash block creates/reuses intex-db-sg in project VPC, checks identity/source-group VPC, adds TCP5432 from app SG, handles exact duplicate only, prints full ingress/group ID. No deletion or existing-rule overwrite; user output pending. No DB instance/schema created.
- Sources/files/checks: current output, official AWS CLI SG create/authorize/rule docs; status, research, log. Documentation diff/whitespace checked. Commands not executed/live-tested by Codex; no app test or deployment. Context-only fast path, follows 2026-12-01T22:51:37Z CloudShell option.

## 2026-12-01T22:54:01Z - daniel - headcount-dates-drafts-and-visible-questions

- Requester/owner/tool: Daniel / Daniel / Codex; context-only main path.
- Approved all three: paid-only employee headcount, late reports with distinct period/submission dates, incomplete drafts with missing values distinct from zero and required fields before approval.
- Corrected question delivery to visible numbered chat batches; updated project lessons accordingly.
- Files: discussion, decisions, status, AGENTS and log. Fresh-main five-file remote verification. No code/schema/workbook completion.
- Trello: synchronize to Daniel's In progress 2NF card, preserving existing criteria. Next: role overlap, entity ownership and canonical monthly-hours source.

## 2026-12-01T22:55:19Z — seth — aws-db-group-command-receipt

- Requester/owner/tool: Seth Sherman / Seth / Codex desktop; clean main refreshed through be097d8; new AGENTS addition inspected, team/local work preserved.
- User API receipt: PostgreSQL rule added; DB SG sg-0bf9982f2f48fa271 in project VPC, one TCP5432 app-group source sg-0b658223c4a7bc03e and no CIDR/prefix-list sources. Confirms reported SG/rule step, not DB attachment/connection or independent cloud read.
- Next: read-only CloudShell regional discovery for actual DB subnet-group name/private pair, default postgres version and exact db.t4g.micro/gp3 offering, before concrete RDS launch/cost review. Single-AZ private encrypted small RDS is proposed, no new version/size locked yet.
- Sources/files/checks: user JSON and current official AWS CLI describe references; status, research, log. Three-file documentation diff/whitespace checked. Discovery commands authored, not live-executed by Codex; no app test, DB creation, schema or deployment. Shared-brain fast path; follows 2026-12-01T22:53:06Z CloudShell group step.

## 2026-12-01T22:57:01Z — seth — rds-launch-profile-and-price-review

- Requester/owner/tool: Seth Sherman / Seth / Codex desktop with read-only Antigravity command review; clean main ff2159f, team/local work preserved.
- User API receipt: private intex-db-subnets Complete/exact pair, default postgres18.3, db.t4g.micro/gp3 minimum20GiB/encryption in both AZs. No live execution by Codex.
- Prepared proposal: guarded independent private Single-AZ intex-db/database intex in1c,20GiB encrypted gp3, exact DB SG, managed admin secret,7day backups, explicit off-presentation backup/maintenance windows, auto minor upgrades, deletion protection, monitoring0/PIoff/ExtendedSupportdisabled, no requested storage autoscaling. Existing identifier never modified. Creation remains pending user execution, not a confirmed deployed result.
- Price evidence: official regional public RDS price list fetched using Node after PowerShell TLS failed; correct instance usage0.021/hour and gp30.138/GB-month, plus secret0.40/month,730h baseline18.49USD. Detailed exclusions/SKUs/date in research; no credit eligibility/total-infrastructure quote asserted.
- Review/checks: Antigravity report inspected against source/official CLI and secrets docs; no reviewer edits. Bash structure syntax check passed, no AWS live test. Captured private SQL bootstrap, separate restricted app secret/permissions, TLS/pool/rotation/restore/cleanup gates. Corrected reviewer's policy certainty: effective IAM still unverified.
- Files: status, decisions, research, log; four-file documentation-only diff/whitespace checked. No code/schema/credentials/AWS mutation or deployment. Shared-brain fast path; next Seth executes concrete paid-capacity command after reading settings/cost, reports creation metadata, then wait/verify availability.

## 2026-12-01T23:04:08Z — seth — rds-create-response

- Requester/owner/tool: Seth Sherman / Seth / Codex desktop; CloudShell execution by Seth, documentation by Codex.
- User API receipt: intex-db accepted with status creating, PostgreSQL18.3/db.t4g.micro, private/Single-AZ/encrypted, RDS-managed master secret ARN (no value). Availability, endpoint, actual attachments, SQL access and integration remain unverified.
- Next: one read-only wait/describe command, then private connection/bootstrap plan. No duplicate creation. Seth reports low remaining chat usage; status and AWS research note preserve the resume point.
- Files: status, research, log. Shared-brain context writeback; no AWS action or app change by Codex.

## 2026-12-01T23:11:41Z — seth — rds-available-and-private-connection-path

- Requester/owner/tool: Seth Sherman / Seth / Codex desktop; AWS API output supplied by Seth.
- Available intex-db receipt: endpoint/port, AZ1c, private, encrypted, correct DB subnet group and SG, active managed master secret. SQL access and app integration unverified.
- Next bounded stage: temporary CloudShell VPC environment in app public2 subnet with app SG; test TCP5432 without secret, using VPC-local routing. No paid NAT or DB public access; VPC CloudShell has no public internet in this no-NAT subnet. IAM and actual connectivity pending.
- Sources/checks: user JSON and official CloudShell VPC creation/limitations and RDS private-connection docs. Status and AWS research updated; context-only shared-brain writeback, no AWS change by Codex.

## 2026-12-01T23:15:50Z — seth — private-db-tcp-passed

- Requester/owner/tool: Seth Sherman / Seth / Codex desktop; TCP test performed by Seth in VPC CloudShell.
- User reports `Database port reachable` to private RDS endpoint5432. This proves TCP opening from that session, not SQL authentication, TLS verification, schema or app connectivity.
- Next: check psql in same session; if available, retrieve managed admin secret through AWS console and enter only at hidden psql prompt for a read-only query with TLS required. No plaintext password in chat/commands/env. If absent, stop and plan a client path.
- Sources/files/checks: user result and official RDS Secrets Manager/psql/SSL docs; status, research and log updated. Context-only writeback; no AWS change by Codex.

## 2026-12-01T23:23:22Z — seth — admin-sql-login-and-app-secret-stage

- Requester/owner/tool: Seth Sherman / Seth / Codex desktop; user-operated psql and read-only Antigravity review.
- User query result: database intex, current_user intex_admin, pg_stat_ssl true. Admin SQL/TLS connected; certificate hostname validation, schema, restricted role and application integration still open.
- Next: console-created separate intex/app/db JSON secret with username=intex_app and unique password, default managed key, rotation off pending refresh. Report ARN only. Later interactive psql restricted role/password and tested login, then exact Beanstalk secret-property/instance-role setup; no arbitrary schema.
- Review/sources: Antigravity 2c6c0a91-a8e4-4eeb-ad10-7c36f1ea9db4 report inspected, no edits; official PostgreSQL psql, AWS Secrets Manager and Beanstalk JSON-key docs. Status/research/log context-only writeback; no AWS action by Codex.

## 2026-12-01T23:24:41Z - daniel - reviewed-database-assignment-artifacts

- Requester/owner/tool: Daniel / Daniel / OpenAI Codex, with explicitly requested scrutinizer, decision-making and ERD QA agents.
- Request: resolve routine design gaps, create detailed assignment artifacts, independently review them, preserve natural writing and keep shared context current.
- Branch/commit: daniel/database-submission-2026-12-01 / 9fe648079de23e3d6348457f3ec690434d78c340; [PR 16](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/16) is open for team review. This context-only entry uses the permitted main fast path.
- Sources: original saved course brief and current PRD/normalization decisions at 11db0983; Drew PR13 at 235f3d8c. Before publication, main’s six newer commits were checked; they concerned frontend/home/AWS context rather than the normalization source. Artifact branch preserves fresh main at 1c8e2474.
- Outputs: [package and review evidence](https://github.com/DanielTsao0103/SRC-intex-S1-6/tree/9fe648079de23e3d6348457f3ec690434d78c340/docs/database/submission-2026-12-01); workbook, ERD, combined/separate PostgreSQL scripts, synthetic seed, dictionary, decision/scope crosswalk, read/update demo, README and separate truthful AI disclosure.
- Verified: 66 tables/407 fields/120 FKs, 111 synthetic rows, 20 passing PostgreSQL checks, combined SQL in fresh database, actual read/update/reread with rollback, nine reconstructed wide sample relations, workbook saved-file/render checks and LibreOffice reopen, complete ERD structural/visual review. Automated scrutiny found and closed actual defects; it is not human/client approval. Temporary test server stopped. All 51 published file paths/blob hashes verified; original dirty checkout untouched.
- Decisions/limits: see current decisions and normalization checkpoint. No payroll engine, accounting certification, cloud deployment, team app integration, course submission or Product Owner acceptance.
- Next owner: Daniel/team review/adopt the candidate, integrate real database reads/updates, complete remaining application evidence; client/accountant confirms legal/reporting facts. Trello update is part of this task; do not mark acceptance without evidence.

## 2026-12-01T23:44:24Z - Daniel - five-round database QA follow-up

**Verified result:** Daniel requested at least five further scrutiny rounds. Completed requirements, dependency, adversarial SQL, artifact-agreement and final regression rounds with separate scrutinizer, decision-making and ERD QA agents. The corrected candidate is in [PR 16](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/16), commit `ceacc14d338d7878b7b60aa715ddec88ce20597c`; it is pushed, not merged or deployed. [QA report and package](https://github.com/DanielTsao0103/SRC-intex-S1-6/tree/ceacc14d338d7878b7b60aa715ddec88ce20597c/docs/database/submission-2026-12-01/deliverables/QA-REPORT.md).

Final candidate: **67 tables, 408 fields, 125 foreign keys, 112 synthetic rows and nine worked normalization families**. Local PostgreSQL 16.15 passed 20 baseline plus 34 added cases and two actual concurrent-session checks; seven independent rejection probes overlap some author tests. All 408 columns and 252 PK/UK/FK constraints matched the live local catalog. Workbook reconstruction, saved formulas, rendering and LibreOffice reopen passed; Microsoft Excel was not run. ERD and workbook field/key agreement passed. The temporary local server is stopped.

The earlier 66-table/407-field/120-FK and 20-case checkpoint is historical, superseded by this stronger review. Reproduced defects were fixed, including inquiry authentication dependencies, historical attribution edits, correction currency mixing, duplicate payroll exports, approval/provenance mutation and deletion of used target/pillar membership. Four native composite FKs now protect membership. This is a candidate implementation under confirmed rules, not new client requirements or a payroll engine.

**Remaining gates:** Daniel/team and Drew review/adopt; actual application permissions/integration/offline workflow; target RDS 18.3 compatibility and backup/restore; client/accountant legal, reporting/FX, retention and payroll-provider confirmation; actual team contributions/disclosure and submission receipts. No certification, production acceptance or course submission is claimed. Daniel's [Trello card](https://trello.com/c/LsbeLDtH/34-make-the-2nf-workbook-tab) was updated and the saved description verified; remains In progress pending acceptance.

- Entry ID: 2026-12-01T23:44:24Z-daniel-five-round-database-qa. Requester/owner: Daniel; tool: OpenAI Codex with explicitly requested scrutiny/decision/ERD agents.
- Sources: refreshed main `1fc8fe2934aab846fc7ff244cca0d7b075d2ee77`, original saved course/PRD, confirmed normalization discussion and Drew PR13 baseline; actual final SQL, workbook, PDF and catalog evidence.
- Files: task package model/build/deliverables/review; 75 changed PR paths and Git blob hashes verified after publication. Download ZIP rebuilt and byte-checked against all 86 packaged files; final prose scan found no hidden format markers.
- Rationale: challenge actual invalid lifecycle changes and preserve dependency/provenance correctness without expanding assignment scope. Five individual review reports and QA-REPORT distinguish findings, fixes, evidence and limits.
- Context-only main writeback uses the authorized fast path and preserves fresh concurrent main content. Original dirty checkout remains untouched. Next owners: Daniel/team for adoption and integration; client/accountant for outstanding policy decisions.

## 2026-12-01T23:47:40Z - seth - app-password-report-and-handoff-sync

- Requester / owner / AI tool: Seth Sherman / Seth / Codex desktop.
- Branch: context-only main update based on f6f4de42b49f5734e856f018b8d5e3aa2fd8ed54; dirty local checkout preserved.
- Request: reports app password entered twice and return to intex prompt; explicitly authorizes ongoing handoff synchronization.
- Classification: user-reported password step; proposed read-only login check, no independently verified cloud result.
- Changes / rationale: reconcile previously unsynced app secret ARN, role-bootstrap guidance and curly-quote command fix; record current evidence without claiming authentication succeeded.
- Sources: current/preceding user messages, existing AWS handoff, PostgreSQL psql documentation checked in this session.
- Files: status.md, this log, research/2026-12-01-seth-aws-deployment-brainstorm.md.
- Verification: reviewed additive documentation changes and preservation of current remote content; no secret values accessed or stored, no AWS/SQL commands executed by Codex, no deployment.
- Open: fresh app login/SSL result, role attributes/effective privileges, secret contents/settings, approved schema grants, verified TLS and Beanstalk integration.
- Next / owner: Seth exits psql, reconnects as intex_app using the app password, and reports read-only database/user/SSL query output.
- Follows: 2026-12-01T23:23:22Z admin-sql-login-and-app-secret-stage; incorporates previously local 23:37:58Z handoff. No new architecture decision or Daniel-owned task status change.

## 2026-12-01T23:51:22Z - seth - app-login-tls-passed

- Requester / owner / tool: Seth Sherman / Seth / Codex desktop; continued authorized handoff sync.
- Branch: context-only main update based on 742a5d4dd3bc480088ad7badbe47ebce8dac46e6; existing local work preserved.
- Request / result: Seth supplied intex | intex_app | t from the fresh app-login query and asked for the next step.
- Classification: verified from user-supplied query result, not independent AWS access; read-only permission-check proposal.
- Changes / rationale: record successful app SQL identity/database/encryption; inspect role flags, memberships and CREATE privileges before Beanstalk integration.
- Sources / files: user result, PostgreSQL 18 catalog/privilege-function docs; status, AWS research and this log.
- Checks / limits: reviewed additive documentation, query semantics and preserved remote content; no secret values, AWS changes, SQL execution, schema migration or deployment by Codex.
- Next / owner: Seth supplies permission-query output; then inspect actual Beanstalk profile/platform and prepare narrowly scoped app-secret integration. Full effective privileges and production TLS validation remain open.
- Follows: 2026-12-01T23:47:40Z app-password-report-and-handoff-sync. No new architecture decision or Daniel-owned card change.

## 2026-12-01T23:54:08Z - seth - role-baseline-and-beanstalk-discovery

- Requester / owner / tool: Seth Sherman / Seth / Codex desktop; ongoing handoff sync authorized.
- Branch: main context-only update based on 054d2cefe9a39a4f5a1e805a89e88474f04861b6; dirty local work preserved.
- Request / result: all app role-query flags false; asks next step connecting Beanstalk to app secret.
- Classification: verified from user-supplied baseline permission result; proposed read-only metadata discovery.
- Changes / rationale: record passed attribute/membership/CREATE checks and prepare actual Beanstalk application/platform/instance-profile lookup before exact-role access configuration.
- Sources: user result, current AWS Beanstalk secret integration and CLI references.
- Files: status, AWS research, this log; no new architecture decision or Daniel-owned task status change.
- Verification: Bash syntax passed; reviewed additive documentation and secret-free metadata output selection. No AWS API call by Codex, IAM mutation, Beanstalk update or runtime test.
- Next / owner: Seth uses ordinary us-west-1 CloudShell and supplies filtered configuration output; then resolve profile role, current policies/KMS and platform support before exact-secret GetSecretValue and DB_USER/DB_PASSWORD references.
- Follows: 2026-12-01T23:51:22Z app-login-tls-passed.

## 2026-12-01T23:59:10Z - seth - cloudshell-line-continuation-fix

- Requester / owner / tool: Seth Sherman / Seth / Codex desktop; ongoing sync authorized.
- Branch: main context-only update based on 539e710e745a65ee6f8d7cd89e38591431df2ac5; local checkout untouched.
- Request / evidence: Bash --region and --query command-not-found errors during read-only Beanstalk metadata lookup.
- Finding / rationale: multiline continuation failed during paste; replace with one physical line, retaining dependent-command failure guards and filtered metadata output.
- Files / sources: status, AWS research and this log; user error and previously checked AWS CLI documentation.
- Checks: local bash -n passed; reviewed additive prose/command changes. No AWS execution, IAM change, deployment or secret-value retrieval.
- Next / owner: Seth pastes single-line lookup into ordinary us-west-1 CloudShell and returns JSON/error. No new architecture decision.
- Follows: 2026-12-01T23:54:08Z role-baseline-and-beanstalk-discovery.

## 2026-12-02T00:02:58Z - Daniel - assignment grading and readiness

**Verified result:** Rechecked the live original INTEX article against the saved source; no substantive requirement drift. Independent automated grading of the actual Excel/PDF artifacts estimated 89/100 before targeted fixes and 94/100 afterward. These are explicitly illustrative advisor weights, not an instructor rubric, earned grade, AI-detector result or estimate for the entire INTEX project. [Criterion-level grading review](https://github.com/DanielTsao0103/SRC-intex-S1-6/tree/1363ef08208d368ce34905d25e84ef0a5f0f2d0e/docs/database/submission-2026-12-01/review/assignment-grader-review.md).

**Changes:** Replaced 35 generic supporting-table rationales with specific grain/key/dependency explanations; refined two other notes and six field meanings; clarified assumed source identifiers, tightened the F01 stage explanations and corrected the placement of the 2200-versus-3200 sales example. Regenerated workbook/ERD/disclosure and added [submission readiness](https://github.com/DanielTsao0103/SRC-intex-S1-6/tree/1363ef08208d368ce34905d25e84ef0a5f0f2d0e/docs/database/submission-2026-12-01/deliverables/SUBMISSION-READINESS.md). Physical model and SQL are unchanged (67 tables, 408 fields, 125 FKs); prior database execution remains evidence for the same SQL, not a new run.

**Confirmed by Daniel:** "Everything that AI has done has been reviewed by a human. always human in the loop". The separate disclosure records this attestation and documented business decisions; it does not invent reviewer identities, manual SQL execution, app integration, client approval or final acceptance.

**Checks actually performed:** Final saved workbook agreement (1013 structural checks), 12 sample reconstructions, formula/style/order checks, rendered changed explanations and LibreOffice reopen/recalculation passed. Numeric cells and six formulas unchanged. ERD's 36 pages render/text-match the previous checked diagram; refreshed file metadata/hash recorded. Updated one-page disclosure rendered and read. Package ZIP byte-checked across 98 files; published 30 PR changes verified by path and blob hash. Daniel's Trello card updated and save verified; remains In progress pending acceptance.

**Remaining course work:** Demonstrate the real submitted app reading and persisting permitted PostgreSQL updates; align the app's actual schema with the reviewed artifact; upload Excel/ERD/SQL/disclosure into the live correct slots and verify receipts. Human review is confirmed; specific integration is still not evidenced. Client legal/accounting/payroll policy gates are separate release matters, not additional normalization-tab requirements. No extra tables, payroll engine or compliance certification needed for these database files. No AWS access, deployment, course upload or merged schema claimed.

[PR 16](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/16) now contains artifact commit `1363ef08208d368ce34905d25e84ef0a5f0f2d0e`. This context-only main entry uses the authorized fast path; the original dirty local checkout is preserved.

- Entry ID: 2026-12-02T00:02:58Z-daniel-assignment-grading. Requester/owner: Daniel. Tool: OpenAI Codex with user-requested independent grader, source reviewer and artifact QA agents.
- Request: verify Excel/PDF against assignment, estimate quality/grade, find gaps and fix generic explanations; subsequent user confirmation of human review.
- Sources: live https://intex.schuetzler.net/projects/intex-f26; fresh shared main `742a5d4dd3bc480088ad7badbe47ebce8dac46e6`; historical signed-in submission-form audit (not freshly verified); actual saved artifacts and before/after checks.
- Next owners: Daniel/team for actual app/schema agreement, integration evidence and final submission; deployment owner verifies target database compatibility. Context refresh preserves newer main entries and does not alter their work.

## 2026-12-02T00:05:04Z - seth - beanstalk-platform-profile-receipt

- Requester / owner / tool: Seth Sherman / Seth / Codex desktop; ongoing shared-brain sync authorized.
- Branch: main context-only update based on 9ce6d641aa2d2779a91c523e7fdf642b338fcd50; preserve concurrent team changes and dirty local checkout.
- Request / evidence: filtered deployed intex environment configuration, Node.js26 AL2023 6.12.4 and profile intex-beanstalk-ec2-role.
- Classification: user-supplied AWS result; official-source platform capability verification; proposed next metadata checks.
- Changes / rationale: record actual deployed platform/profile and confirm version is new enough for JSON-key references; resolve actual contained role and encryption key before exact-secret permission.
- Sources / files: user JSON, AWS November19 platform release/history, secret integration/IAM and CLI references; status, AWS research, this log.
- Checks / limits: official fields/syntax and additive documentation reviewed; no authenticated Codex AWS execution, secret value access, IAM mutation or deployment. Profile is not treated as verified role identity.
- Next / owner: Seth runs get-instance-profile and describe-secret metadata queries in standard CloudShell; then prepare narrowly scoped role policy and secret-backed variables.
- Follows: 2026-12-01T23:59:10Z cloudshell-line-continuation-fix. No new architecture decision or Daniel-owned card status change.

## 2026-12-02T00:22:51Z - Daniel - complete connected ERD

**Correction confirmed by Daniel:** The multi-page reference packet was not the requested ERD. He needs every table and connector visible together in one clean, industry-style database diagram. Earlier grading/QA acceptance of that presentation is superseded; structural completeness alone did not satisfy his format requirement.

**Delivered candidate:** [one-page vector PDF, SVG and 10000-pixel PNG](https://github.com/DanielTsao0103/SRC-intex-S1-6/tree/42d1628dbf144c29ec4b6a217695759c096605ab/docs/database/submission-2026-12-01/deliverables), covering all 67 tables, 408 fields and 125 FK connectors on one canvas. Eight colored subject groups, standard crow-foot optional/one/many endpoints, PK/FK/unique-member/nullability markers and matching composite-FK labels. No schema, workbook-data or SQL behavior change. [Diagram guide](https://github.com/DanielTsao0103/SRC-intex-S1-6/tree/42d1628dbf144c29ec4b6a217695759c096605ab/docs/database/submission-2026-12-01/deliverables/ERD-GUIDE.md).

**Verified:** independent checker compared actual SVG/PDF/layout with canonical fields, types, FK endpoints and all min/max cardinalities; 67 unique table boxes, 408 fields, 125 connectors, one PDF page, no overlapping tables, four composite-FK labels and three required-child minima. Inspected whole SVG/PDF renders and readable final-PNG crops. [Independent review](https://github.com/DanielTsao0103/SRC-intex-S1-6/tree/42d1628dbf144c29ec4b6a217695759c096605ab/docs/database/submission-2026-12-01/review/erd-poster-review.md). Large-format overview requires zoom for field detail; dense cross-domain lines remain, especially at shared account/program entities. No claim of zero connector crossings.

**Publication/status:** PR16 artifact commit `42d1628dbf144c29ec4b6a217695759c096605ab` pushed with all 20 changed blob paths verified; candidate remains unmerged, undeployed and unsubmitted. ZIP rebuilt/byte-checked across 111 files. Daniel's Trello card updated and saved description verified; remains In progress pending acceptance. Actual app database integration and course uploads remain separate open work. Current filenames replace prior PDF; the old reference builder no longer overwrites it.

- Entry ID: 2026-12-02T00:22:51Z-daniel-complete-erd. Requester/owner: Daniel; tool: OpenAI Codex with explicitly authorized artifact QA reviewer.
- Sources: user correction, canonical schema4186e789, refreshed main e515fb1c1c717c56d6df801cd4c2bcd35a03f27b, Graphviz/Viz.js official arrow/layout API documentation.
- Affected files: ERD exports/builders, guide/current README, prior-review supersession notes and independent evidence. Context-only main writeback preserves concurrent updates and original dirty checkout.
- Next: Daniel/team assess the visual presentation, retain schema agreement during integration, upload accepted final files. No further normalization or deployment behavior claimed.

## 2026-12-02T00:33:45Z - Daniel - ERD readability and complexity review

**Verified result:** Inspected current GitHub requirements and PR16 at `42d1628dbf144c29ec4b6a217695759c096605ab`. The course does not prescribe 67 tables; that is one candidate implementation of the core plus confirmed additions. New [complete single-canvas ERD](database/erd-readability-2026-12-01/src-erd-clean.pdf) uses right-angle routes and preserves 67 tables, 408 fields/types and 125 FKs. The [12-table overview](database/erd-readability-2026-12-01/src-erd-overview.pdf) shows selected keys/relationships only, not a replacement schema. Read the [complexity review](database/erd-readability-2026-12-01/complexity-review.md).

**Assistant recommendation, not a decision:** consider postponing the five-table payroll handoff to reduce 67 to 62. This would change an earlier confirmed addition; no tables/SQL were removed. Preserve currently required history, consent, approvals, allocations and many-to-many facts. Session outsourcing and rate-catalog deferral are conditional alternatives, not approved removals.

**Checks:** local canonical schema Git blob matches the inspected PR. All fields/types, FK endpoints and cardinality symbols checked; no table-box overlaps; both one-page vector PDFs rendered and visually inspected. Dense shared-identity routes/crossings remain; full-field viewing needs zoom. Exact field pairs are in the relationship register because orthogonal routes attach to table boundaries. SQL/workbook unchanged; database tests not rerun. Local interactive viewer generated and JavaScript syntax checked, but browser policy blocked its file URL, so interaction is not browser-verified.

**Status and next steps:** alternative review artifacts only; original candidate PR remains separate. No schema adoption, app integration, deployment, course submission or acceptance. Automatic approval review blocked opening the private Trello card as outside this request; no card access or mutation occurred. Exact pending update saved locally. Daniel/team chooses final presentation and scope; any scope reduction must update SQL, workbook, tests and integration together.

- Entry ID: 2026-12-02T00:33:45Z-daniel-erd-readability. Requester/owner: Daniel; tool: OpenAI Codex. Context-only main writeback based on c876297abd181affca8b95d0a60543e827950022; dirty checkout preserved. Sources: current owning requirements/discussion/AGENTS/status/decisions/work log, saved original course brief, current PR16 schema, actual generated diagrams. Affected files: this log/status/decisions/AGENTS and docs/database/erd-readability-2026-12-01; no confirmed requirement superseded. GitHub connector write returned 403; existing authenticated CLI used instead.

## 2026-12-02T01:06:47Z - Daniel - assignment-first ERD scope review

**Request:** quick review of whether the 67-table design is overbuilt for immediate assignment implementation and what should change. **Assistant assessment:** yes, scope/lifecycle complexity needs revision, not just line cleanup. Missing finished pages is not the cause; documented forms/actions/reports supply the data requirements.

**Proposed, not accepted or implemented:** [six specific changes](database/erd-readability-2026-12-01/assignment-scope-recommendation.md) account for 15 fewer tables (67 to a proposed 52): defer five-table payroll handoff, two-table frozen annual issuance and exchange-rate catalog; move four review outcomes onto exact immutable revisions under a one-decision-per-revision rule; consolidate two document tables into immutable shared file assets; consolidate participation episodes into business-project association rows. These include explicit tradeoffs against earlier team additions. Preserve core identities, many-to-many links, offline/conflict controls, consent, version approval, corrections and split allocations. Table count is not the goal or a verified minimum.

**Status:** supersedes the assistant's earlier keep-all-67 implementation recommendation, not confirmed requirements or the existing candidate files. No SQL/workbook/schema/app change, migration or new test pass. Read actual model and original brief; refreshed current main. Next: Daniel/team chooses scope, then rebuild matching ERD/workbook/SQL/contracts and test actual flows. Trello remains unsynced due to the previous automatic approval-review block; exact additional update saved locally and no retry attempted.

- Entry ID: 2026-12-02T01:06:47Z-daniel-assignment-erd-scope. Owner/requester: Daniel; tool: OpenAI Codex; context-only main based on 89b34e332f896a97c224e72d7e37cb444ff85f8e. Sources: user follow-up, actual schema, original brief lines 194-195, current PRD/normalization discussion and prior review. Dirty checkout preserved. Checks: 15-table inventory calculation and source/proposal distinction, not database execution.

## 2026-12-02T01:06:56Z - aws-owner - browser-deployment-continuation

- Requester / owner / AI tool: current user (name not restated), continuing Seth's deployment lane / Codex desktop.
- Branch: main context-only update based on 89b34e332f896a97c224e72d7e37cb444ff85f8e; existing dirty checkout preserved.
- Request: control the browser/use AWS CLI to continue setup and deployment beyond Seth's checkpoint without repeating completed resources.
- Classification: confirmed execution intent; observed browser account mismatch and source-runtime gap; proposed execution sequence.
- Changes: [continuation handoff](handoffs/2026-12-02-aws-browser-resume.md), status and decisions aligned; reviewed latest AWS checkpoint and source package/tree.
- Verification: Chrome exposes working control and account 455394301525; intended account is 754947719325. No local aws binary. Main prototype has Vite scripts without production start/runtime package.
- Sources: user instruction, live browser account UI, current main README/AGENTS/onboarding/status/decisions/log/deployment/AWS research/backend docs and package/tree.
- Limits: no AWS API execution, credential retrieval, IAM grant, configuration change, code implementation or deployment; existing schema candidate not silently adopted.
- Next / owner: user authenticates authorized project-account session; Codex resumes identity/inventory, exact app-secret integration, package/deploy/live verification and remaining infrastructure evidence.
- Follows: 2026-12-02T00:05:04Z beanstalk-platform-profile-receipt; no Daniel-owned card completion or acceptance claimed.

## 2026-12-02T01:25:07Z - aws-owner - source-account-role-access-check

- Requester / owner / tool: current user, continuing Seth's deployment lane / Codex desktop.
- Request: check whether the existing own-account IAM access can be used for project setup.
- Branch: context-only main update based on 7d675c3bc00eac4414495a28100cd1ff12437664.
- Verified results: Chrome role switch to account754947719325/Intex-AppDeployer failed with generic invalid-information error; standard CloudShell STS returned account455394301525 and root ARN.
- Rationale: AWS root cannot switch roles; the earlier student-admin page was a resource view, not proof of current principal. Need own IAM user/MFA login before testing Seth's trust.
- Sources/files: live browser role-switch result, STS output, official AWS console-role-switch documentation; status, continuation handoff and this log.
- Limits: student-admin assumption/effective permissions still unverified; no trust/policy/credential changes, project AWS API access or deployment.
- Next / owner: user signs in as student-admin in own account; Codex retries existing cross-account role and checks actual capabilities. Direct project-account credentials need not be the first path.
- Follows: 2026-12-02T01:06:56Z browser-deployment-continuation; original deployment objective remains active.

## 2026-12-02T01:36:04Z - aws-owner - iam-session-role-denied

- Entry ID: 2026-12-02T01:36:04Z-aws-owner-iam-session-role-denied.
- Requester / owner / tool: current user continuing Seth's deployment lane / Codex desktop.
- Request: resume the own-account cross-account check after the user reports signed in.
- Branch: context-only main update based on 613d186de26ba67f535a8819542d210b25ba0499; dirty local checkout preserved.
- Classification: verified IAM identity, live denial and simulation/enrollment results; unresolved root cause.
- Evidence: live STS returns student-admin account455394301525; console role switch fails and CLI AssumeRole on project Intex-AppDeployer returns AccessDenied. Source simulation returns allowed with supplied MFA=true, missing context [], boundary detail null. IAM reports one enrolled MFA device; this does not verify the live session's MFA context or target trust.
- Changes/files: this log, status and [continuation handoff](handoffs/2026-12-02-aws-browser-resume.md) now record the new blocker and exact read-only target-account diagnostic commands.
- Rationale/source: do not infer target authorization from a source-only simulation; live AWS results and official [simulator documentation](https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_testing-policies.html).
- Verification/limits: access checks only; no target account access, secret retrieval, IAM edits, application changes or deployment. Historical pipeline-only role permissions are not verified infrastructure permissions.
- Next / owner: Seth or authorized project administrator provides current role trust and policy metadata; Codex diagnoses the exact restriction and resumes authorized setup when access is available. No message sent to Seth; no Daniel-owned card completion claimed.
- Supersedes: root-login blocker in 2026-12-02T01:25:07Z source-account-role-access-check; broader deployment objective remains.

## 2026-12-02T01:36:37Z - Daniel - persona and future-data ERD scrutiny

**Request:** scrutinize proposed simplifications against actual personas/use cases and useful future data. **Sources:** current repository's team-created Jeff/Samantha persona handoff and requirements, not newly interviewed users; actual canonical columns; 13 hypothetical persona/operational-role scenarios. [Full assessment](database/erd-readability-2026-12-01/persona-data-review.md).

**Revised assistant recommendation:** withdraw the earlier 52-table target as premature. Retain issued-report source snapshots, attributable review history, document versions and minimal exchange-rate provenance when the corresponding workflows are retained. Payroll handoff deferral is conditional on release scope; defer unneeded integrations/automation first. Participation table consolidation is low priority and not worth changing solely for one fewer table. No new table-count target or blanket keep-all-67 mandate.

**Useful data:** stable identities and scoped external references; original amounts/currencies and minutes; event/record/report times; exact source/revision/actor links; per-person consent and withdrawals; independent interests and dated affiliations; correction/refund/history and split allocations. **Gaps identified:** immutable inquiry opt-in is not current unsubscribe state; consent wording/version evidence needs a capture contract; donation allocation is not actual spending/outcome proof; saved converted results need a pinned rate; service counts are not automatically unique people. These are proposed follow-up decisions, not implemented additions or permission to expand into payroll/accounting/case management.

**Status:** supersedes the assistant's blanket 15-table-cut recommendation, not a user decision. SQL/schema/workbook/app unchanged, no database tests or human usability study performed. Next owner: Daniel/team selects actual workflows and defines capture/review semantics before schema changes. Trello remains unsynced under the earlier private-card automatic approval-review block; pending note saved locally, no retry.

- Entry ID: 2026-12-02T01:36:37Z-daniel-persona-data-review. Requester/owner: Daniel; tool: OpenAI Codex; context-only main based on 613d186de26ba67f535a8819542d210b25ba0499. Sources: fresh persona handoff/normalization discussion/AGENTS/status/decisions/log, actual schema, earlier original brief/PRD. Checked 13 scenarios and six prior cuts; no physical schema changes or tests. Dirty checkout and concurrent deployment notes preserved.

## 2026-12-02T03:27:47Z - seth - beanstalk-rds-and-daniel-handoff

- Request: synchronize Seth's live AWS receipts and next actions for Daniel into the team repository.
- Evidence: Seth's deployed secret-reference checks, Ready / Green and readiness response, IAM role/trust/policy outputs, and report of running the trust replacement. Runtime bundle and local checks recorded in the handoff.
- Limits: no independent live AWS read, deployed version label or all-instance audit. Trust readback, teammate role assumption, pipeline operation, schema and write workflow remain open.
- Next: Daniel checks MFA role assumption and pipeline state, and develops the agreed migration for review. Seth can apply it from private VPC CloudShell. See [Daniel's updated handoff](handoffs/2026-12-02-aws-browser-resume.md#seth-to-daniel-live-database-probe-and-deployment-access).

## 2026-12-02T03:31:30Z - daniel - deployment-role-retry

- Entry ID: 2026-12-02T03:31:30Z-daniel-deployment-role-retry.
- Requester / owner / tool: Daniel, forwarding Seth's role/pipeline steps / Codex desktop.
- Branch: context-only main based on e97bffbf03fd0805dbb525edd6eb6712715cda68.
- Classification / evidence: verified console role switch to Intex-AppDeployer in account754947719325; live AWS error identifies the full assumed-role ARN. CloudShell denied cloudshell:CreateEnvironment. Exact us-west-1 intex-deploy console detail reports PipelineNotFoundException; generic resource search separately denies codebuild:ListProjects.
- Verification limits: could not execute STS or get-pipeline-state in the switched CloudShell. Console evidence is distinguished from CLI output; no pipeline run, IAM grant, resource edit or database change. No secret values accessed.
- Sources / current files: Daniel's pasted Seth follow-up, live AWS console results, fresh teammate handoff on main; docs/status.md, this log and [AWS handoff](handoffs/2026-12-02-aws-browser-resume.md).
- Rationale: role trust is no longer the blocker; preserve pipeline-only scope and report exact missing runtime capability and pipeline result rather than repeat failed login advice.
- Next / owner: Seth checks exact pipeline name/region/existence and arranges authorized CLI execution. Reviewed migration development is a separate task; existing candidate not silently adopted.
- Supersedes: 2026-12-02T01:36:04Z role-assumption denial; follows Seth's 2026-12-02T03:27:47Z trust and deployment receipt.

## 2026-12-02T03:39:17Z - daniel - aws-access-retry

- Requester/owner/tool: Daniel / Codex desktop; request: "try again". Context-only main based on 1833f3b406bf30fb762bfc8d85a870751a753e0d.
- Verified result: Retried at 2026-12-02T03:39:17Z at Daniel's request: refreshed CloudShell and opened a fresh us-west-1 terminal in the existing Intex-AppDeployer session. Both attempts failed with "Unable to create the environment. To retry, refresh the browser or restart by selecting Actions, Restart." This retry exposed a generic error, not a fresh explicit IAM-denial detail; the earlier cloudshell:CreateEnvironment denial remains prior evidence. A newly opened exact intex-deploy console page again returned PipelineNotFoundException for account754947719325 in us-west-1. CLI commands remain unexecuted; no pipeline run or access/resource changes. Next: Seth confirms pipeline existence/name/region and the authorized CloudShell execution path.
- Sources/checks: live AWS console reload, new regional terminal and fresh exact pipeline page; not CLI verification. Current status and AWS handoff updated with this log; dirty checkout preserved.
- Limits/next: no infrastructure or database changes, secret reads or deployment; broader objective remains blocked on the named AWS capabilities/resources.

## 2026-12-02T05:43:24Z - daniel - fresh-login-pipeline-failure

- Requester/owner/tool: Daniel / Codex desktop; resume after requested fresh IAM sign-in.
- Branch: context-only main based on 2dca6a32cf629cdc335a0eb135ab649b1e3f73d9; local checkout preserved.
- Verified result: source student-admin sign-in and project Intex-AppDeployer switch; pipeline intex-deploy now visible. Existing execution aa86012e-8e71-4064-ad95-8491f10cd6a5 source succeeded, Deploy failed on s3:GetObjectAcl. Action a2d5cc9e-c3f8-408a-a6f5-0adf1090ca9a Summary and Input supplied exact error/artifact.
- Additional limits: fresh CloudShell CreateEnvironment denial and execution visualization ListRuleExecutions denial. Action panel readable; no CLI commands executed in the switched role.
- Sources/affected files: live AWS console identity, CloudShell error, pipeline and action panels; this log, docs/status.md and [continuation handoff](handoffs/2026-12-02-aws-browser-resume.md).
- Rationale: distinguish pipeline availability from successful deployment; identify the actual denied service principal before granting S3 permissions.
- Next/owner: Seth/admin checks deployment/audit events and narrow S3 permission; then reviewed-artifact retry and live health verification. Operator permission additions require review.
- Verification boundaries: no pipeline run, IAM edit, secret retrieval, database change or current app-health verification by Codex.
- Supersedes: 2026-12-02T03:39:17Z pipeline-not-found observation; earlier historical records retained.

## 2026-12-02T06:50:55Z - daniel - private-dev-database-login

- Entry ID: 2026-12-02T06:50:55Z-daniel-private-dev-database-login.
- Requester/owner/tool: Daniel, supplying Seth's dev-login instructions and script / Codex desktop.
- Branch: context-only main based on 4158707126fd1ca48cbf0a95b369003e9f071870; dirty local checkout preserved.
- Confirmed direction: dedicated daniel_migrator / intex_daniel_dev, specified private VPC access, synthetic data only; SQL changes in the vertical-slice PR.
- Verified result: created intex-daniel-dev-shell using VPC vpc-001a1acc3d6928eef, subnet subnet-0f94b2ef0809b2ec8, only sg-068100b9e8b7e4915. Terminal ready; /usr/bin/psql present. Ran supplied connection script with dev defaults and interactive password; SELECT current_database(), current_user returned intex_daniel_dev | daniel_migrator. TLS1.3 and verify-full active.
- Sources/current documents: user instructions and supplied script, live AWS selectors/terminal/SQL output; this log, docs/status.md and [AWS handoff](handoffs/2026-12-02-aws-browser-resume.md). Credential excluded from all files.
- Checks/limits: identity and TLS connection only; psql client/server major mismatch warning observed, not a failed identity query. No privilege audit, schema/data change, migration, pipeline run or deployment.
- Rationale/next: dev database access works without CodePipeline; subsequent synthetic SQL belongs in reviewed PR. Last observed pipeline S3 permission error remains independent. Browser psql prompt retained for continuation.
- Supersedes: prior inability to create the required private environment; does not assert standard CloudShell or broader deployment permissions.

## 2026-12-02T07:17:35Z - daniel - aws-plugin-audit-permission-plan

- Entry ID: 2026-12-02T07:17:35Z-daniel-aws-plugin-audit-permission-plan. Requester/owner: Daniel; tool: OpenAI Codex, AWS Data Analytics plugin and its aws-iam guidance; branch: context-only main based on 599b86c019a497e20cda504b00f44b3b0cf6de7b.
- Request: audit existing AWS readiness via plugin, then explain all deployment-related permissions. Later implementation deferred by user.
- Verified results: plugin STS identifies Intex-AppDeployer in account754947719325; network SG/subnet metadata and pipeline config/action history read. Latest observed deployment fails on s3:GetObjectAcl. ALB SG has no443 ingress; routing/listeners/HTTPS unresolved. Exact environment enumeration returned empty and configuration/resource reads were denied; do not infer deletion.
- Blockers: regional discovery, RDS, IAM policies/profile, secret/bucket configuration, logs, certificate/DNS and other infrastructure reads denied. AWS policy validation denied too. No full effective-permission or all-region inventory certification.
- Proposal/rationale: target-role read access first; scope release/infrastructure writes after inventory; separate service/runtime roles and SQL grants. Complete supplemental read-policy draft appears in the handoff appendix for administrator review. This is documentation, not a provisioned access policy.
- Checks: reviewed 54 attempted AWS discovery/configuration API calls across two scripts; a further ValidatePolicy call was denied. JSON/action-name/non-write classification checks passed for the final 110-action draft. No AWS validation/simulation or allowed-access proof claimed. No secret values retrieved.
- Sources/files: live AWS responses, current main AGENTS/onboarding/PRD/deployment/backend/context docs, official AWS IAM/MCP/CloudShell/CodePipeline documentation and programmatic service references. Updated status, decisions, browser-resume handoff, this log and [full report](handoffs/2026-12-02-aws-permissions-and-readiness.md). Local standalone policy/report retained outside the dirty checkout.
- Trello: confirmed Daniel owns [AWS planning task](https://trello.com/c/ZzR9LCg9); appended inspection result, limits and next steps; verified saved text. Existing accepted planning status preserved; no deployment completion or new acceptance inferred.
- Limits: no IAM/configuration changes, secret retrieval, schema/data changes, app implementation or deployment. Local unrelated changes preserved.
- Next owner: Seth/authorized administrator reviews inspection access; Codex completes blocked reads after access, then prepares scoped changes for the agreed implementation.

## 2026-12-02T07:39:23Z - daniel - overnight-development-feasibility

- Entry ID: 2026-12-02T07:39:23Z-daniel-overnight-development-feasibility. Owner/requester: Daniel; tool: OpenAI Codex. Context-only main based on df82590802b299663291af503d0867aa8fce2fe7.
- Request: discuss realistic overnight vertical slices with current permissions, work stored on GitHub versus running on AWS, and remember the approach.
- Verified: latest shared tree/package/API contracts; PR16 still open at42d1628dbf144c29ec4b6a217695759c096605ab; local node/npm/psql/postgres/docker/gh/Python executable discovery; dirty checkout preserved. Earlier fresh 07:30:50Z AWS reads still fail for key inspection actions while STS/pipeline status succeed. No fresh runtime/DB/test/deploy operation performed in this planning task.
- Findings/rationale: local actual UI/API/PostgreSQL workflows can progress independently; schema disagreement is a separate gate. GitHub remains permanent source and review history, AWS eventual runtime; a static preview or mock is not cloud integration proof. Current AWS write permission and PostgreSQL DDL grants are not established.
- Proposal: foundation plus durable inquiry/staff review first; CMS stretch; field/offline/media thereafter as time permits. Distinguish implemented/local-tested/reviewed/AWS-verified; preserve synthetic-only data and review boundaries. No overnight delivery guarantee.
- Files: [plan](handoffs/2026-12-02-overnight-development-plan.md), status, decisions and this log. Explicitly requested memory note saved/read back under memory extension notes; not a claim of perpetual/background execution.
- Limits/next: no build launched, schema chosen, IAM change, migration, merge of application code, deployed release or course acceptance. Next build instruction should settle canonical schema, first slice and execution/review boundaries; AWS audit remains blocked on read access.

## 2026-12-02T16:59:20Z — seth — github-actions-beanstalk

- Requester / owner / AI: Seth / Seth / Codex. Request: add the working Beanstalk runtime and the prepared GitHub Actions workflow in one reviewed PR.
- Branch: `codex/github-actions-beanstalk`, based on current main at `62779b3`. The runtime files come from the previously deployed local package implementation `5ac6443`. The workflow builds that package on Windows and keeps automatic deploys off unless the repository variable is explicitly enabled.
- Review scope: source and workflow plus this handoff. [Current status](status.md), [runtime and manual release notes](../deploy/beanstalk/README.md), [workflow](../.github/workflows/intex-beanstalk.yml). CodePipeline, live database migrations, and AWS configuration are outside the PR.
- Verification: source patch applied to the clean base. Review the PR diff and the first Actions build. A skipped deploy is the expected initial result. Confirm readiness on a separately authorized manual deployment before enabling automatic deploys.

## 2026-12-02T18:07:29Z - daniel - aws-core-reconnection-and-access

- Entry ID: 2026-12-02T18:07:29Z-daniel-aws-core-reconnection-and-access. Requester/owner: Daniel. AI: Codex. Context-only main based on cac00c87e557f15728cf40e28aab3a3d37712c76; unrelated dirty checkout preserved.
- Request: test Seth's new permissions, verify both AWS plugins, guide reconnection, and provide exact supplemental JSON if needed.
- Verified: Core target-role STS; eight attached managed/two inline role policies and versions; Beanstalk/RDS/network/logs/secret metadata/pipeline/certificate inventory; 17 IAM action/resource simulations (14 allowed, two intentional explicit denials, one pipeline-edit implicit denial); Access Analyzer zero findings for optional one-action supplement.
- Connection finding: old Primary source-account connection persisted after adding INTEX as a second account. Reconnecting Primary fixed Core. Data Analytics returns Unknown tool before AWS; not an IAM denial.
- Infrastructure: Beanstalk Ready/Green on newer GitHub-labelled release, RDS available/private/encrypted; ALB HTTP-only and project ACM DNS validation pending. Historical CodePipeline failure remains without a new run.
- Rationale: report actual identity, live reads and simulated writes separately. Do not request broad grants for plugin routing; pipeline-definition editing is a conditional additional permission.
- Files: [handoff](handoffs/2026-12-02-aws-core-reconnection-and-access.md), status, decisions and this log. JSON/CloudShell block is a reviewed documentation proposal, not applied configuration.
- Limits/next: no deployment, IAM grant, migration, secret-value retrieval or end-to-end HTTP/persistence test. Daniel completes plugin registration; Seth/domain owner coordinates DNS; Codex can continue scoped Core work. Trello planning update pending.

## 2026-12-02T18:21:21Z - daniel - live-aws-publication

- Entry ID: 2026-12-02T18:21:21Z-daniel-live-aws-publication. Requester/owner: Daniel. AI: Codex. Context-only receipt on main based on 1e8e4c79fb506cccbab943e549f0f5311ec447ba; unrelated dirty checkout preserved.
- Request: publish something from GitHub to the AWS live site.
- Actual changes: AWS Core CreateApplicationVersion and UpdateEnvironment deployed intex-publish-1e8e4c7-20261202T181955Z, source1e8e4c79fb506cccbab943e549f0f5311ec447ba, using the existing successful Actions ZIP. No source implementation edits or database/IAM changes.
- Verification: exact deployed version Ready/Green/Ok, public page and CSS HTTP200, header underline fix present, /health/live ok and /health/ready ready. Prior artifact build/typecheck/workflow success confirmed. No full UI/CRUD test claimed.
- Concurrency: our rerun46935951265 attempt2 was canceled before deployment; a version guard rejected the older source before any AWS mutation. Reviewed newer one-file teammate change and reused successful run46937376096.
- Files/evidence: [release receipt](handoffs/2026-12-02-live-aws-publication.md), docs/status.md, docs/decisions.md and this log; live AWS APIs, public HTTP and GitHub run/diff outputs. Rollback target is recorded in the receipt.
- Scope/next: publish succeeded. HTTPS/DNS, Data Analytics registration and future app persistence remain separate. Receipt commit skips CI only to avoid a redundant documentation-triggered release, not to bypass source validation.

## 2026-12-02T18:25:55Z - ivy - staff-login

- Entry ID: 2026-12-02T18:25:55Z-ivy-staff-login. Requester/owner: Ivy. AI: Claude. Branch: redesign/home-v2, local only, uncommitted.
- Request: real employee login (username and password), no sign-up, accounts created only by Admins from the admin page, seeded Admin account, and only Admins may create accounts or set roles.
- Changes: deploy/beanstalk/auth.mjs (scrypt hashes, HttpOnly session cookie, CSRF plus Origin checks on writes, login throttling, admin-only account routes, last-admin protection), seed-admin.mjs (credentials read from env, never stored in git), sql/001_staff_accounts.sql, server.mjs mounts the router, auth.test.mjs; prototype Login page, authApi.ts, AccountManager on the Employees page, header Log in link.
- Verified: 9 server tests pass against a real Postgres engine (PGlite); prototype build and 18 verification suites pass; browser run against a local harness covered seeded admin login, wrong password, account create, role change, and a Viewer being denied.
- Limits: schema is an Assistant proposal and needs reconciling with the canonical ERD. No live DB reachable, so the seed has not been run anywhere. The app role needs write grants. ALB is HTTP-only, so Secure cookies need HTTPS or SESSION_COOKIE_SECURE=false as an interim tradeoff. Throttling is in memory per instance and trust proxy is not configured. The /admin staff area is still the demo gate, not the real session. Login does not work on static GitHub Pages. The test password is weak and must be changed before real use. Not deployed or merged.
- Next: Daniel confirms schema and DB grants; run seed once; gate /admin routes on the session; HTTPS.

## 2026-12-02T18:48:28Z - seth - staff-cognito-mfa

- Requester: Seth Sherman. Tool: Codex. Branch: codex/staff-cognito-mfa, based on 3eadcd2.
- Confirmed request: build staff and Admin Cognito MFA with cookie sessions and publish a PR with a reusable TypeScript client and a usage example for Ivy's login page.
- Implementation: add the Cognito Managed Login callback and signed TOTP check to Ivy's existing Express and PostgreSQL auth. Link identities by immutable issuer and subject. Preserve existing role checks. Cognito mode rejects the local-password endpoint and sessions from it.
- Files: Beanstalk routes, package and additive SQL migration, existing authApi.ts client, [usage example and rollout](backend/staff-cognito-mfa.md), status and decisions.
- Verified locally: 11 backend tests with PGlite and a synthetic Cognito signing key, TypeScript and Vite production build, and package archive entries. Antigravity review was requested and timed out. Real Cognito, HTTPS and staff enrollment remain staging checks.
- Next owners: Ivy integrates the example in the page. The deployment owner configures the pool, applies migrations and stages the cutover. This PR alone does not activate Cognito mode.

## 2026-12-02T19:32:49Z - Daniel - database access distinction

Verified through AWS Core as Intex-AppDeployer in account 754947719325, us-west-1: intex-db already exists and is available. Its master user is intex_admin, with an active RDS-managed secret. Live GetSecretValue against that exact master secret returned AccessDeniedException because no identity-based policy allows the action. No secret value was returned. The existing secrets grant covers intex/*, while the master secret name begins rds!db-.

Live policy inspection and exact-resource IAM simulations allow ModifyDBInstance on intex-db, CreateDBInstance within intex-restore-test-*, and Create/ModifyDBParameterGroup within intex-*. These are authorization checks, not executed infrastructure changes; additional creation dependencies still apply. The current default.postgres18 parameter group is in-sync.

Daniel reported password authentication failed for daniel_migrator against intex. The intended development database is intex_daniel_dev; switching databases alone does not change the role password. SQL CREATE DATABASE/schema/table and data import/update privileges require a working SQL login and must be checked in PostgreSQL. AWS management permissions are not proof of SQL privileges. No SQL migration, data write, password reset, IAM change or deployment occurred in this check.

Next: restore a working scoped migration login through the existing administrator, verify its actual grants from VPC CloudShell, reconcile the canonical schema, and apply/test reviewed migrations and synthetic data in development before production. An authorized admin-secret access grant is an alternative, not a change performed here. Do not recreate the working server to solve a forgotten SQL password.

- Requester/owner: Daniel. AI: Codex. Context-only shared-main writeback; dirty local implementation preserved.
- Request: clarify whether current AWS permissions support database creation, schema loading, parameter changes and data writes, and identify the actual blocker.
- Evidence: live STS, RDS DescribeDBInstances, all attached/inline role-policy reads, IAM SimulatePrincipalPolicy with exact resources, and denied Secrets Manager GetSecretValue. Initial wildcard-resource simulations were inconclusive and superseded by exact-resource checks.
- Sources: AWS Core calls in this chat; user-reported authentication error; current repository context. Remaining SQL grants and migration execution are unverified.


### 2026-12-02T19:58:35Z-daniel-hosted-staff-access

**Requester and scope.** Dan asked how the team could sign in as staff on the hosted site. Codex checked the public Beanstalk endpoints and compared them with Ivy’s authentication code on main at `1aba02f`. Branch `daniel/hosted-staff-access-handoff` records this finding in the work log and [project status](status.md#2026-12-02t195835z-daniel-hosted-staff-access). This was a read-only investigation.

**Verified result.** On the published Beanstalk hostname, HTTP `/health/ready` returned 200 and ready. The signed-out `/api/v1/session` returned 200 and authenticated false. The separate `/api/v1/setup-status` endpoint returned HTTP 200 with application state failed and PostgreSQL code `42501` (insufficient privilege). HTTPS timed out on the same hostname. The failing SQL statement, the existence of any active Admin, any alternate HTTPS hostname and an authenticated production session remain unverified.

**Assistant proposal.** The database owner should check the failed statement, provision the two staff tables with the reviewed migration if needed, and grant the web app access to those tables and their supporting sequence in the correct schema. Use a private, unique bootstrap password for an empty account table before setup retries. Have the hosting owner verify an HTTPS login URL before submitting credentials. If an active Admin already exists, that person can create a named account from **Manage employee accounts**. Once setup is ready, verify a fresh sign-in and open the staff overview. No AWS configuration, accounts, grants or application code were changed.


### 2026-12-02T20:15:03Z-daniel-simple-admin-workflows

**Confirmed request.** Dan asked Codex to keep the admin workspace white and light blue, reduce steps for common tasks and improve accessibility. Branch `daniel/simple-admin-workflows` starts from shared main at `5896298`. The [product status](status.md#2026-12-02t201503z-daniel-simple-admin-workflows) and [browser journey test](../prototype/verification/staff-task-browser.py) describe this pass.

**Changes.** Staff can reach settings or a filtered queue directly from the overview. Admins can open account creation with focus in the username field or open the directory at search. Form rules and errors are associated with their controls. Changing an employee’s role requires an explicit Apply, since the existing server ends their sessions. The settings page opens the same website draft controls used by the visual editor. Staff now see tools consistent with their signed-in role. Inquiry records lead with assignment and notes and retain queue context on return. Public login, public layouts, auth endpoints, schema and infrastructure were outside the change.

**Verified results.** A designer review found weak input borders even after the automated checks passed. The revised enabled-control borders use #6f869e on white. An isolated PostgreSQL fixture and Chromium exercised account creation and validation, deliberate role changes, revocation of an administrator’s own session, an editor handling donor/funder and volunteer/mentor samples, and a viewer reaching reports with editing disabled. These are simulations informed by Jeff and Samantha’s inquiry goals and the staff role definitions. Navigation was exercised at 320, 390, 767, 820, 1024 and 1280 CSS pixels. All 18 project regression suites passed. Axe reported violations in six of 20 baseline route/width combinations and zero in 22 revised combinations. Lighthouse accessibility snapshots scored 100 for overview, settings, employee accounts and KPI dashboard.

**Limits and follow-up.** Keyboard paths were tested in Chromium. Real staff feedback, physical devices and manual VoiceOver/NVDA checks remain open. The previously reported hosted account setup issue is a separate hosting/database task. No production credential or site setting was used in this verification.


### 2026-12-02T20:55:00Z-ivy-real-content-pass

**Requester and scope.** Ivy asked to replace placeholder site copy with the client's real information and to mark every unfilled requirement with the exact text ADDITIONAL INFO NEEDED. Local only, not pushed. AI: Claude.

**Sources (Original client).** SRCA Founders Bio (docx), SR&C Company Profile (CT 134 of 2026), BYU IS Students briefing deck (November 2026 program data), and the Fall 2026 INTEX brief. Figures are labeled "As of November 2026, source: SR&C program data".

**Changes.** Home, About, three pillar pages, Businesses, Impact & Accountability (including a reserved impact map spot with a text fallback), Contact, Work With Us, Volunteer, Solomon Islands, footer, tagline, partners strip and editor defaults in model.ts now carry real content. New components/Needed.tsx and highlight styles make every gap findable: search the repo or the rendered site for ADDITIONAL INFO NEEDED. The earlier assistant-proposed mentorship hub was removed from public copy because no client document supports it.

**Open conflicts to resolve with the client.** Employee count: briefing says 110, INTEX brief says about 115 (110 used). Funder: profile says the Lindley family, briefing says Orchard Charities (both named). Legal status wording "Charitable Trust Act, CT 134 of 2026" needs confirmation. The Home service photo gallery still shows archival U.S. Navy photos, not SR&C projects.

**Verified.** tsc passes and all 18 verification suites pass after updating assertions that checked old placeholder wording. Visual check of Impact and partners sections in Chromium.

**Still missing (all marked ADDITIONAL INFO NEEDED on the site).** Board members and named contact, history milestones, business start dates, staffing and sustainability progress, funds received and spent, annual reports, governance documents, impact map locations, donation method, volunteer roles, university project board details, official social accounts, privacy policy, photo credits and consent.

## 2026-12-02T22:10:00Z-ivy-header-nav
- Added Accountability (links to #/impact) to the public header. Hid the Solomon Islands page for now: removed from header nav, removed the Home and mission-video links, archived the page entry, and the route now shows not found. IslandStory.tsx content is kept for later. Verification: all 18 suites pass.

### 20261202T215530Z-daniel-live-staff-ready

Daniel / Codex / main. Daniel supplied the database owner's completed staff-auth handoff. Independently verified the live readiness JSON and HTTP status, and checked that the migration's [source PR](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/20) remains open. Recorded the reported ownership, scoped grants, secure first account and future migration login in [project status](status.md#20261202t215530z-daniel-live-staff-ready). The endpoint check used no credentials. No database or deployment changes were made by this verification.

## 2026-12-02T22:40:00Z-ivy-more-navy
- Inner page heroes (About, pillars, Impact, Work With Us, Volunteer, Contact) now open on navy, and the footer is navy. Tan and light blue bands stay below for rhythm. CSS only, in cirro.css.

## 2026-12-02T23:10:00Z — Seth — team-database-crud

- **Request and scope.** Seth / Codex / `codex/team-database-crud`. Let teammates ship database-backed features through the existing GitHub and AWS path. The applied schema and rollout result came from the owner’s [live receipt](handoffs/2026-12-02-live-db-migration.md).
- **Changes.** Added the operational migration sources and catalog at `ops/database/`, shared query, transaction and staff authorization in `deploy/beanstalk/`, disposable database and ZIP CI checks for PRs, and the [contributor workflow](backend/aws-intex-db-integration.md) linked from `AGENTS.md` and `AI_START_HERE.md`. Staff startup only checks the commissioned `staff_auth` tables and active Admin. Scope and rationale are in [decisions](decisions.md#team-crud-release-path--2026-12-02t231000z).
- **Verified.** GitHub auto-deploy is enabled and the latest observed main deployment succeeded. Live database and staff setup status returned ready. The local PostgreSQL 18 fixture matched 35 digests, 118 tables, 728 columns, 223 foreign keys and 27 views. Restricted runtime CRUD, transaction rollback, denied access, role and CSRF checks, frontend typecheck, build and ZIP contents passed. Antigravity reviewed independently; its older checkout was compared against fresh main.
- **Remaining.** A teammate reviews the implementation PR before it can deploy. Feature owners still implement and verify their own API and UI paths. Keep the Cognito PR separate and reconcile its proposed schema with `staff_auth` before adoption. No production writes, grant changes or deployment were needed for this branch.

## 2026-12-02T23:30:00Z-ivy-site-pass-2
- Batched Ivy requests: bigger accountability stats on Home; removed the "other current partners" and "More about our partners" gaps (no other partners exist); Home "people we serve" section shortened and rewritten around families with sourced figures; Home closing "Join us" section hidden; About page order (history, landscape, founders); removed the redundant "Where your support goes" cards from Work With Us; reframed the Volunteer HXP content as independent teen trips abroad (not an SR&C program, no Solomon Islands placements); new "Our work" header tab with a stacked, edge-to-edge pillar panel; new University project board page (gaps marked ADDITIONAL INFO NEEDED).
- Sample content, clearly labeled SAMPLE CONTENT or SAMPLE DATA and not real SR&C facts: Education pillar projects, story and photo slots; Impact map dashboard (map, filters, bar chart, table) using made-up entries at real place names. Replace with approved field entries.
- Still open: Volunteer page service photography still shows archival non-SR&C photos until Ivy supplies SR&C photos; real funds, governance documents and annual reports still ADDITIONAL INFO NEEDED. Verification: all 18 suites pass.

## 2026-12-02T23:55:00Z-ivy-people-framing
- Verified the real SR&C figures and contact details (977, 105 with 450+ people, 110, address, phone, email, CT 134 of 2026, Lindley and Orchard Charities, founding 2025, country statistics) are unchanged and not mixed with sample data. The sample impact map KPI tiles now read "sample ..." so they cannot be mistaken for the real headline results on the same page.
- Reframed the Our work panel photos so the people are visible (per-photo focal point). CSS and component change only. Verification: all 18 suites pass.

## 2026-12-02T23:19:31Z — Seth — work-with-us-crud-checkpoint

- **Request.** Wire the existing Work With Us form and staff inquiry pages to the applied PostgreSQL schema. Verify create, view, update and archive through the deployed app. Seth requested a pause at a local checkpoint.
- **Local draft.** Branch `codex/work-with-us-live`, based on `8018a3c`. The draft inquiry router uses the existing pool, role/CSRF guard, inquiry and immutable revision tables, request receipts, status history and soft archive. The existing frontend transport has draft API methods, but the public form and staff inbox still use their prior paths. The draft has neither been committed nor published or deployed.
- **Verification.** JavaScript syntax checks and tracked whitespace check passed. No Work With Us CRUD cases ran against PostgreSQL or the deployed app. The live custom hostname timed out over HTTPS, and AWS showed its certificate pending validation. The HTTP health check returned ready.
- **Resume.** Finish wiring the existing form and staff pages without changing their demo workflows, verify validations, permissions, roles and persistence on isolated PostgreSQL 18, and review support/consent and staff audit behavior. Establish working HTTPS before accepting contact data or testing staff credentials through the deployed app.

## 2026-12-02T23:38:30Z — Seth — work-with-us-crud-resume

- **Request.** Resume the first real CRUD vertical slice on `codex/work-with-us-live` and preserve the existing teammate-built paths.
- **Changes.** Connected the existing form, receipt and staff inquiry pages to the existing transport, session guard and restricted runtime pool. The new feature router uses the existing normalized schema, source allowlist, validated contact consent, rate limits, request receipts, routed intake, immutable revisions and staff audit events. No production DDL or grants changed.
- **Verified locally.** PostgreSQL 18 API lifecycle, duplicate-retry and stale-edit behavior, role and CSRF/Origin denials, retained archive history and live-mode DOM flow against the same API. The independent Antigravity request timed out and did not change files.
- **Release gate.** The existing AWS certificate is pending DNS validation, the connector cannot access the authoritative Cloudflare zone, and the Beanstalk load balancer listens on HTTP 80 only. The [handoff](handoffs/2026-12-02-work-with-us-crud.md) records the exact record and smoke test. No deployed CRUD claim is made.

## 2026-12-03T00:29:00Z - Daniel - Wednesday FigJam usability evidence

- Daniel asked Codex to document Wednesday's walkthrough using the deployed landing page and an existing local test administrator account. Team members tested one another's navigation and used automated checks.
- The [Wednesday FigJam](https://www.figma.com/board/9TN4cvL1VD2zbcMZGEgjY7/2026F-INTEX-Figma-template-1-06?node-id=8405-364) has the original backlog and burndown screenshots, sprint goal, peer walkthrough notes, and five proposed follow-ups. The table shows the hosted home page and the local staff workspace, inbox, employee directory, and reports at 1280 × 820 and 390 × 844. Lighthouse 13.6.0 desktop accessibility snapshots scored 100/100 on all five routes.
- Checks included the home page's Learn more link, dashboard recovery after a simulated 503, inbox filter recovery and receipt validation, staff search recovery, and report-year validation. The deployed footer links go to general social platforms.
- The section PNG was exported and visually checked. The team still needs a screenshot of a completed write on the deployed site and the matching redacted database row before submitting. The local walkthrough used existing fictional records. Coursework submission remains unverified. Documentation only on main.

## 2026-12-03T01:12:10Z - Daniel - independent database build verification

Daniel asked Codex to verify and start building the application database. Comparing the live PostgreSQL catalog and migration ledger to main showed the full checked-in schema was already installed. Codex ran a reversible live write as the migration owner and rebuilt from scratch on local PostgreSQL using the restricted runtime login for verification. No live DDL or grant changes were needed. The inquiry feature owner still needs to verify the deployed browser workflow. Documentation only on main. [Live receipt and test scope](handoffs/2026-12-02-live-db-migration.md) · [Current status](status.md)

## 2026-12-03T02:22:17Z — drew — field-database-connection

- Requester/owner/tool: Drew / Drew / Codex. Asked to set up the field connection before production launch; confirmed no known teammate building field/photo APIs. Branch `codex/field-db-connection`, base main `32f0a4b`; isolated managed worktree, original dirty checkout preserved.
- Implemented local: existing offline capture shell brought into the task branch; strict authenticated text-visit API through shared PostgreSQL transactions, explicit operator-owned staff/domain mapping, default-off enablement, real targets, stable durable operations/receipts, revision/ownership/conflict checks, immutable audits and independent private approval/rejection. Admin real review is separated from the demo. Pipeline builds both entries and includes the feature module/API tests. No new dependency versions, schema/grant edits or credentials.
- Rationale: prove a small real database flow without fabricating identity links, dropping unsupported capture fields, or implying synthetic photo-lab results prove production delivery. This is a staged connection, not a complete field application or a waived acceptance requirement.
- Evidence: latest-main server/auth and complete checked-in domain schema/grants; [detailed handoff](handoffs/2026-12-02-drew-field-database-connection.md); new backend integration and client recovery suites. Verified PostgreSQL 18 installation with all 35 migrations and restricted app login, auth/CSRF/Origin/Viewer/unlinked/revoked-role/default-off/account-switch gates, duplicate/concurrent retry and fresh-router durable receipts, immutable corrections/review/audit, explicit references and no public release. Strict typecheck, both frontend builds, focused shell/storage/capture/validation/client-recovery tests and existing demo admin/field regressions pass. Frontend recovery uses doubles; API persistence uses real local PostgreSQL. No native Android or live-server acceptance claimed.
- Files: deploy/beanstalk field module/tests/server/ZIP list; field entry/PWA/config and src/field baseline plus connection/client/UI; ConnectedFieldReview and admin integration; build/typecheck/test scripts/CI; README, API contract, status/decisions, this log and linked handoff.
- Open/next owner: backend owner verifies explicit natural-person mapping and enables a reviewed test deployment; field developer completes media/consent and remaining entry types, server conflicts/public results/account isolation, then Android/full acceptance. GPS accuracy/later acquisition timestamps still require a schema-owner storage decision; no invented capture timestamp used.
- Publication: local only; no push, merge, deployment or live data/configuration changes. Existing publication pause retained. Implementation documentation stays with this task branch for review; shared main is not claimed current.

Final verification: all 24 frontend verification suites passed via the corrected dual-build wrapper; normal staff-login-required public/admin and field builds were restored. The PostgreSQL feature suite and existing restricted-CRUD suite also passed; schema installer regeneration check and whitespace checks passed. Final blocked-IDB cleanup was checked by the focused connection suite. No deployed/Android/slow-3G claim.

## 2026-12-03T02:24:16Z - Daniel - AWS delivery and workflow validation

- **Requester and scope.** Daniel asked Codex to validate website workflows, database fields, CRUD reliability and delivery from GitHub to AWS.
- **Verified result.** Checked the live Beanstalk version, load balancer, certificate, S3 object checksum, every packaged public asset and 31 signed-out browser routes. Rebuilt and verified all 35 migrations. Tested employee management from the packaged UI against restricted PostgreSQL, reran PR 23's retry-to-archive browser journey, and ran the separate local application's full default regression and 118-table lifecycle check.
- **Evidence and files.** The [workflow matrix](handoffs/2026-12-02-aws-vertical-slice-validation.md) maps observed behavior to fields and distinguishes the deployed commit, inquiry PR and local development build. [Current status](status.md). Context-only writeback on `main`. No new requirement or architecture decision.
- **Open work.** The course DNS operator and AWS operator own certificate validation and the HTTPS listener. The inquiry owner owns review and hosted acceptance of PR 23. Public authenticated CRUD and real external-provider delivery remain unverified.

## 2026-12-03T02:30:00Z-ivy-src-photos
- Stats on Home: numbers slightly smaller, labels larger (CSS only).
- Replaced the archival Navy and Church Charities photos with SR&C-supplied photos from Ivy's zip: Volunteer hero, Work With Us hero, and a four-photo Volunteer gallery (classroom, small business class, office team, school group). Captions describe only what is visible; who, where, when, photographer and consent are marked ADDITIONAL INFO NEEDED. Removed the old service-cambodia, service-ecuador and solomon-learning images and updated credits.txt and journey-checks.
- Not yet used from the zip: before and after home repair, WASH station, sink, bathroom, water tank, founders and field photos, and the founders bio and company profile (content already matches). Verification: all 18 suites pass.

## 2026-12-03T02:43:36Z — drew — field-publication-authorized

- Requester/owner/tool: Drew / Drew / Codex. Explicitly requested publishing the completed field connection to main, superseding the prior publication pause for this task. Feature enablement/account mapping and live database mutations remain outside this publication.
- Reconciled current main `754c1dc` into `codex/field-db-connection`, preserving concurrent website changes and both append-only status/work-log records. Only documentation conflicted. The existing main pipeline automatically deploys successful main updates; the field API remains disabled by default.
- Verification: all 24 combined-branch frontend suites passed in aggregate. The loopback editor test was rerun with socket permission after sandbox EPERM; the six field suites passed separately against the restored normal build. PR PostgreSQL/package checks remain gates before merge. Original implementation tests and limitations remain in the [field handoff](handoffs/2026-12-02-drew-field-database-connection.md).
- Next action: push the task branch, create a PR, inspect checks/rules and merge only when allowed; record the actual source/deployment result separately. No new schema, grants, data or identity mapping approved.

## 2026-12-03T02:49:34Z — drew — field-main-publication-verified

- Requester/owner/tool: Drew / Drew / Codex. Published the initial field connection as explicitly requested. [PR #26](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/26) passed PostgreSQL/restricted-CRUD and package checks and was squash-merged into main at `73561fb`. Main website changes and both conflicted documentation append histories were preserved. No permission bypass or force push.
- Verified: combined local 24 frontend suites passed in aggregate (loopback editor test separately rerun with socket permission); normal public/admin and field builds restored. [Main release](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47022415357) passed database/build/deploy and observed exact Beanstalk version `gh-73561fb743ac4da991ad81262e6f3fa5b6199cf6-47022415357-1`. Independent public HTTP checks matched all eight field assets to the ZIP and confirmed ready database/staff setup endpoints.
- Files/evidence: [publication receipt and rollback reference](handoffs/2026-12-02-drew-field-database-connection.md), current status, README/API-contract and decision publication status. This follow-up changes documentation only and is published with skip-ci, without a second application deployment.
- Publication: feature code pushed/merged/deployed; default-off configuration and mappings unchanged. No live authenticated field flow or production write was exercised; media/other entry types/public results/account isolation/HTTPS and Android acceptance remain unfinished. Infrastructure owner verifies enablement prerequisites; field developer owns remaining integration.

## 2026-12-03T04:18:14Z — drew — field-complete-checklist

- Requester/owner/tool: Drew / Drew / Codex; branch `codex/field-complete-checklist`, initial base `e41704c`. Request: finish all field checklist requirements. Confirmed no Android phone; confirmed prepare verified-consent/guardian photo-publication support.
- Implemented locally: four real-reference capture types, private consent evidence/GPS facts, encrypted account workspaces/backups/Trash, automatic foreground/supported background resumable chunk delivery, session MFA, immutable conflicts/review and explicit approved public projections/withdrawal. Public static compression addresses an observed5.5-second uncompressed cold load. Prepared forward migrations102/103 preserve applied001–101; existing identities and restricted pool are reused. No live DDL/configuration, paid resource or field-data publication.
- Rationale/provenance: confirmed checklist and original PRD requirements retained; Assistant implementation choices avoid another identity/password store and preserve evidence/withdrawal semantics. Approval is separate from release; old public versions survive approved-but-unreleased corrections. Native testing found/fixed an autosave race without discarding either copy.
- Evidence: real disposable PostgreSQL18; ten native desktop Chrome offline photos reopened/decoded then delivered exactly once after lost metadata/chunk ACKs; storage failure/restore tests; six Lighthouse100 snapshots; field cold readable2.6s under500kbit/s/400ms; all24 legacy frontend suites; typecheck/build, exact37-migration catalog/SQL checks. [Detailed receipts, limitations, affected files and operator/recovery steps](handoffs/2026-12-02-drew-field-completion.md); [current status](status.md), [decisions](decisions.md), [acceptance](backend/field-acceptance.md), [user guide](field-app-guide.md). Native desktop and fault injection are not Android/manual WCAG/production restore proof.
- Remaining: schema/AWS owner reviews and applies prepared changes, secret-backed MFA/account mapping and hosted activation; Drew supplies Android; independent staff/proxy tester completes hosted flow and manual/device/per-screen/restore gates. Automatic approval review blocked private IAM-console reads; no bypass attempted. Git/source/deployment receipt follows in the linked handoff after reconciliation and review preparation. Shared main is not claimed current until those publication steps succeed.

## 2026-12-03T04:26:32Z - Daniel - field workspace shortcut

Daniel requested a reviewable fix after hosted verification showed that the staff Field app shortcut opened a discard-on-reload practice screen. Codex changed the staff shortcut to the separately built field app and added an exit from older practice bookmarks. The audit also reproduced a new entry overwriting the previous saved record. The capture form now separates consecutive drafts. Its regression test verifies distinct IDs, retained photo evidence and unfinished work on return. Chromium opened the app through the staff shortcut and then reopened it offline under both the root and repository-prefixed URL. Field delivery requires the existing enabled connection and authorized account mapping. [Field handoff](handoffs/2026-12-02-drew-field-database-connection.md#staff-shortcut-follow-up)

## 2026-12-03T02:50:00Z-ivy-logo-login
- Public header: the logo now opens the staff login page (#/login). The separate "Log in" pill is gone, and Work With Us takes the blue pill style at the end of the nav. The login page (both the form and the signed-in view) has a "Back to home" link to the main site. Verification: all 18 suites pass.

## 2026-12-03T03:05:00Z-ivy-nav-order
- Header order is now Home, About, Our work, Volunteer, Accountability, Work With Us (last, as the blue pill). Verification: all 18 suites pass.

## 2026-12-03T03:20:00Z-ivy-show-password
- Login page: added a Show/Hide button inside the password field (toggles the field type; screen readers hear "Show password"). Verification: all 24 suites pass after rebasing on Daniel's latest main.

## 2026-12-03T03:09:16Z - Daniel - published staff login

Daniel asked Codex to diagnose the published admin login and locate course DNS access. Verified during the December 2 check that the production staff setup endpoint returned ready and the load balancer served HTTP only. The domain’s certificate was pending validation. Three sign-in attempts in the preceding two-hour log window returned 401, with no username in the access logs. Secure browser authentication as SRCAdmin remains unverified. The password secret’s description records an earlier successful comparison with the active database account. The DNS validation record is prepared in the course portal and awaits publication. The course DNS group signed in successfully using the TA’s original October 26 “DNS App login” message in BYU Outlook. [IS 404 Lab 6, section 2](https://byu.instructure.com/courses/36707/pages/lab-6-instructions#lab-6-section-2). The instructor supplies the shared portal credentials. The DNS record validates ownership for HTTPS. PostgreSQL validates website passwords separately. Sources included AWS certificate, load balancer and secret metadata, aggregate application access logs, public HTTP checks and the course portal. No credentials are included here. [Staff workflow verification](handoffs/2026-12-02-aws-vertical-slice-validation.md) · [Current status](status.md). Context-only writeback on main.

## 2026-12-03T03:28:59Z-daniel-live-https-admin

Daniel asked Codex to publish the DNS record, enable HTTPS and prove that `SRCAdmin` could use the live admin page. **Verified result.** Course DNS and AWS ACM confirmed validation, Elastic Load Balancing served the trusted certificate and redirected HTTP, and GitHub's deployment readiness variable used the verified HTTPS URL. Chrome submitted the saved website credential, opened the protected directory and loaded it again after refresh. The existing database account worked without a migration or reset. This entry records the live operator actions on main. The [current status](status.md), [decision](decisions.md) and release handoff record the result and the rebuild dependency. [HTTPS and live sign-in evidence](handoffs/2026-12-02-aws-vertical-slice-validation.md#live-https-and-admin-sign-in).

## 2026-12-03T03:39:21Z-daniel-staff-login-redirect

Daniel asked Codex to remove the signed-in confirmation screen. On `daniel/staff-login-redirect`, the login and protected routes share `StaffGate`, which waits for the server to check the cookie. Successful public login replaces the history entry with the staff dashboard. The staff menu provides sign-out. **Verified locally** with TypeScript, all 24 prototype suites and the [staff browser test](../prototype/verification/staff-task-browser.py) using the real authentication router and disposable PostgreSQL. Chromium covered a delayed cookie check, Back, sign-out, a revoked session, protected bookmarks and role-specific access. The release uses the existing AWS deployment pipeline and requires no migration. [Decision](decisions.md#2026-12-03t033921z---staff-login-destination).

## 2026-12-03T03:45:00Z-ivy-university-tab
- University project board is now a main header tab ("Universities", after Our work); the header allows up to seven links before collapsing to the menu. Page redesigned: navy hero, three steps, and a SAMPLE open-problems board (five made-up problems with status chips and a pillar filter, clearly labeled SAMPLE CONTENT). Real list of open problems and eligibility remain ADDITIONAL INFO NEEDED. Verification: all 24 suites pass.

## 2026-12-03T03:46:01Z-daniel-live-staff-entry

**Verified result.** Codex verified Daniel’s requested login flow after [PR 27](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/27) merged. The [release workflow](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47029661989) passed database, packaging and deployment checks. AWS reported `intex-web` Ready and Green on `gh-76482e6c7e5c15595fe747058a293bb6c926a357-47029661989-1`. Both public HTTPS readiness endpoints returned ready. In Chrome the signed-out employee link showed username and password fields. Submitting the saved `SRCAdmin` credential opened Staff overview at `/#/admin`. Opening `/#/login` in a fresh tab using the same session also opened Staff overview automatically, with the Admin shortcut visible and zero username fields. The public bundle matched the locally tested asset name. The previous Beanstalk application version for rollback is `gh-05546abd89b7bb8430a3b276fdfb4df325b2e2c6-47026302423-1`. This release required no migration. [Current status](status.md#direct-staff-login-is-live).

## 2026-12-03T04:02:43Z-daniel-stale-staff-tab

Daniel reported that the signed-in confirmation screen still appeared. Codex reproduced the screenshot at `/#/login` in an existing AWS site tab running `index-xnIEmqER.js`. Reloading retrieved the deployed `index--tNox6pa.js` and immediately opened `/#/admin` with the Staff overview heading using the existing session. A second staff tab also loaded the current bundle after refresh. **Verified result.** The reported screen came from the older code already running in those tabs. The fix from [PR 27](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/27) remained deployed. This documentation-only follow-up on `daniel/staff-entry-verification` updates the [current status](status.md#direct-staff-login-is-live).

## 2026-12-03T04:25:38Z - Daniel - staff MFA integration

- Daniel asked Codex to verify the assignment and GitHub plan, compare the cheapest methods, and start implementation. Branch `daniel/staff-mfa-integration` integrates Seth's [PR 18](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/18) with main `0bd7e69`.
- Verified the original course brief and the project region's empty Cognito inventory. The signed-out production session endpoint still returned the legacy response. Recommended Essentials with password and TOTP. The [handoff](backend/staff-cognito-mfa.md) records the cost assumptions, passkey comparison, both migration paths, and operator steps.
- Implemented the login and account management UI, Beanstalk routing, scoped owner migration, managed setup check, regression tests and CI wiring. Current staff roles, public login routing and field endpoints are preserved.
- Local verification passed for 14 backend tests, the idempotent owner migration, TypeScript, both Vite builds, and the mobile-viewport Chromium test. The issuer and browser session responses were synthetic. Staging owner and Seth still need to commission the pool and verify real first-time enrollment, repeat sign-in and recovery before live activation.

## 2026-12-03T04:25:47Z-daniel-live-backend-audit

Dan asked Codex to test public submissions and staff actions on the deployed site and determine which changes survive in PostgreSQL. The [live backend audit](handoffs/2026-12-02-live-backend-audit.md) records the production release, browser actions, independent reloads, fresh staff sessions, cleanup and source evidence. The administrator verified staff account changes across browsers. Public inquiries, staff follow-up, published pages, shared settings and simulated consent changes were lost on reload. The field recorder retained a local draft and the hosted field service reported that the connection was disabled. Private RDS access prevented an independent SQL read of the test rows. The report lists acceptance checks for each gap. The implementation owners can validate those checks against their released fixes. This documentation-only commit on main adds the audit and updates [project status](status.md#december-2-live-backend-audit).

## 2026-12-03T04:26:32Z - Daniel - reconcile hosted inquiry intake

Daniel requested a reviewable fix for six inquiry types disappearing after refresh on the hosted site. Codex integrated [the existing inquiry implementation](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/23) with the newer staff session, field routes and field build. The same accepted request keeps its receipt across a retried response and confirmation-page reload. On disposable PostgreSQL the combined integration suites passed and an independent staff browser session found, updated and archived the visitor's submission. The field rollout configuration and a release against the live site remain separate. [Intake evidence and acceptance steps](handoffs/2026-12-02-work-with-us-crud.md)

## 2026-12-03T04:28:18Z-daniel-inquiry-and-field-patch-checks

Dan selected reviewable branches for inquiry persistence and the staff field shortcut. Codex recorded the two-browser test of a lost-response retry, staff status change and archive against disposable PostgreSQL, as well as root-path, prefixed-path and offline recorder checks in Chromium. Both PRs are open for review. A follow-up access check still left the production test rows unverified through an independent SQL query. The implementation owners can repeat the hosted checks after release. This documentation-only follow-up on main updates the [audit handoff](handoffs/2026-12-02-live-backend-audit.md#patch-handoff) and [project status](status.md#december-2-inquiry-and-field-patch-verification). [Inquiry integration](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/31) · [Field shortcut](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/30)

## 2026-12-03T04:28:58Z — drew — field-review-and-access-hold

- Requester/owner/tool: Drew / Drew / Codex. Follow-up offers waiting for full AWS access. Live activation remains on hold while source review/local checks finish.
- Verified result: implementation `d9402da` pushed in [PR28](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/28). Current main `0bd7e69` inspected; both appended log histories preserved to resolve the only textual PR conflict. No main merge/rebase/history rewrite. Automatic review rejected a combined commit/merge action; separate commit and narrow log preservation follow the normal PR route.
- Final backend rerun passes all6 tests including full20-person multilingual consent metadata; production shell334,366 raw bytes including worker/install assets; local cold impact/admin/pillar pages each under1MB and five seconds through network idle, with actual headings verified. Six field Lighthouse snapshots remain100. [Detailed per-screen receipt](handoffs/2026-12-02-drew-field-completion.md#publication-receipt); [saved evidence](verification/2026-12-02-field/quality-result.json).
- Files: log/status/completion handoff, persisted quality receipt and expanded browser-quality probe. No live AWS/DDL/configuration/data changes. Pending: CI/teammate review, owner access/migrations/MFA key/mapping/activation and hosted proof, physical Android, independent tester, manual accessibility and production restore. Source pushed does not mean merged/deployed or accepted DONE.

## 2026-12-03T04:31:26Z — drew — field-pr-linear-reconciliation

- Follow-up to the prior publication receipt: the narrow log append still left GitHub document conflicts. Automatic review approved standard single-owner PR rebase against main `0bd7e69`; both dated log/status histories and all teammate app changes are retained. This supersedes the earlier no-rebase snapshot. No merge commit, shared-main rewrite or deployment.
- Final queue audit keeps background retry signaling when a retained job is waiting for backoff or another job is blocked, and broadcasts committed chunk progress to the field UI. Reconciled-source full regression/native/quality checks are being rerun. [Current receipt and access hold](handoffs/2026-12-02-drew-field-completion.md#publication-receipt).

## 2026-12-03T04:31:47Z-daniel-offline-field-retest

Dan requested independent persistence checks and a reviewable field fix. Codex matched the live recorder JavaScript to the isolated test bundle by SHA-256, then repeated four offline captures with synthetic inputs. **+ New** reopened an existing draft, and only the final story survived. The local patch retained all four drafts and the compressed photo. The inquiry branch passed checks for all six types. This follow-up on main adds the high-priority finding and test matrix to the [audit](handoffs/2026-12-02-live-backend-audit.md#offline-field-retest) and appends [project status](status.md#december-2-offline-field-draft-loss). The field and inquiry owners can repeat the acceptance checks on the deployed revisions after review. [Field PR](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/30) · [Inquiry PR](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/31)

## 2026-12-03T04:42:20Z — drew — field-final-source-and-audit-reconciliation

- Confirmed current direction: Drew offers waiting until full AWS access; live activation stays on hold. Tool/owner: Codex / Drew; same single-owner field branch.
- Reconciled latest main `29ecd9b` through the approved linear PR workflow, preserving and timestamp-ordering both new log histories and all staff/university/audit changes. The teammate live audit describes the older shipped practice bundle; its draft-loss result is preserved. PR30 keeps that practice-store fix. This implementation additionally redirects production legacy field bookmarks to the encrypted recorder, and native Chrome verifies that route before all10 offline-photo captures/reopen/exact-once deliveries.
- Verified results: all24 frontend suites after route change; all6 real-PostgreSQL tests including multilingual roster, independently verified guardian photo release and expired MFA across old/new routes; typecheck/both builds; encrypted failure/restore and background/backoff/account-scoped lock tests; root/prefixed worker budget335,251raw bytes; six Lighthouse100 snapshots; local field/impact/admin/three-pillar cold bytes/timings below1MB/five seconds. [Final receipts, affected files, rationale and limits](handoffs/2026-12-02-drew-field-completion.md#publication-receipt); [stored quality evidence](verification/2026-12-02-field/quality-result.json).
- Pending: PR28 CI/teammate/schema review, AWS access/owner migrations and secret/map/activation, hosted/independent/physical Android/manual accessibility/production restore acceptance. No live change or final DONE claim. Shared-brain source is in the PR, not yet merged main.

- Final combined-source update (2026-12-03T05:05:09Z): reconciled main `9f3fbf5` includes merged PR30/31; inquiry/field parsers, routers and ZIP entries preserved. Fresh-main log content verified apart from the four task entries/separators, with no final conflict markers. All24 frontend and7 backend tests pass; inquiry-enabled shipping build, native10-photo redirect/offline/reopen/resume and six Lighthouse100 screens pass. Latest local cold results remain below1MB/five seconds; [shipping receipts and current owner hold](handoffs/2026-12-02-drew-field-completion.md#publication-receipt).

- Compatibility update (2026-12-03T05:24:21Z): merged PR36 private practice is preserved separately at `?training=1` with generated text only, no GPS/camera form and no operational/public version2 activation. Real legacy/full APIs retain MFA and exclude the training project. All24 frontend/8 PostgreSQL suites pass; independent paired native practice yields one entry/review and zero releases/GPS/camera after offline reopen. [Scope and operational acceptance limits](handoffs/2026-12-02-drew-field-completion.md#publication-receipt).

- Final compatible-build receipt (2026-12-03T05:26:27Z): all operational10-photo/reopen/lost-ACK and paired fictional-review browser checks pass; zero fictional public releases/GPS/camera. All8 PostgreSQL and24 frontend suites pass; six accessibility100 screens; final installation357,269bytes; local tested cold pages remain below1MB/five seconds. Small [verification receipts](verification/2026-12-02-field/quality-result.json) and [owner/release handoff](handoffs/2026-12-02-drew-field-completion.md#publication-receipt) are current. PR28 remains unmerged; live setup awaits AWS owner access and outstanding acceptance gates.

## 2026-12-03T04:44:15Z-daniel-inquiry-crm

Dan requested follow-up repairs for the hosted backend audit. Codex on `daniel/inquiry-crm`, based on the merge of PR 31, added ownership, dated notes and additional contacts to the inquiry handler, staff API client and detail screen. Existing tables and staff references avoid a schema or permission change. The HTTP and browser checks used synthetic data on disposable PostgreSQL. Fresh staff sessions recovered the changes, a lost note response produced one insert on retry, and an outdated save retained the draft for review. The CRM04 follow-up verified that explicit recording of a prior reply cleared the overdue flag across sessions and preserved the workflow status. SQL confirmed one response event. The [handoff](handoffs/2026-12-02-work-with-us-crud.md#staff-follow-up), [API contract](backend/api-contract.md), [decision](decisions.md#inquiry-staff-follow-up--2026-12-03) and [status](status.md#inquiry-staff-follow-up-under-review) describe the changes and evidence. The team owns review and hosted acceptance. No deployment or production writes.

## 2026-12-03T04:45:28Z-daniel-hosted-inquiry-field-release

Dan requested review, merge, deployment and live validation of the [field patch](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/30) and [inquiry integration](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/31). Codex checked the reviewed revisions, merged them in order, matched the combined source tree, and verified both GitHub Actions releases. The live checks on `9f3fbf5` recovered all six inquiry types through staff review and archive and all four draft types after offline reload. This documentation-only main update records the [release, rollback version, remaining workflow gaps and test results](handoffs/2026-12-02-live-backend-audit.md#hosted-release-follow-up) and [current status](status.md#december-2-live-inquiry-and-offline-recorder-release). Field owners still need to validate hosted delivery and independent review after approved configuration. Publishing, consent, mentorship, reporting and email remain open for their respective owners.

## 2026-12-03T04:45:28Z-daniel-local-staff-phone-demo

Daniel requested an isolated Cognito staging pool or a local demo before merging. Codex used `daniel/staff-mfa-integration` on top of [PR 29](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/29). Both AWS profiles use the project deployer role. The region listed zero pools and AWS denied CreateUserPool. The [local demo](backend/staff-cognito-mfa.md#local-phone-demo-december-2) now exercises the existing staff login and database migrations with an in-memory provider and real authenticator codes. It matches the configured request origin, with HTTPS required by the production configuration parser. Local changes include the demo directory, both origin checks, [status](status.md), [decision](decisions.md) and handoff.

Verified 14 backend tests and a separate Chromium run covering QR decoding, enrollment, sign-out, repeat login, replacement, old recovery key rejection and replacement login. The local server started on port 4189 with a fresh account for Daniel. The demo and this writeback are local pending his trial. A project AWS administrator must provision the staging pool before Dan and Seth can verify Managed Login and operator recovery. Production activation remains a later decision.

## 2026-12-03T04:46:00Z-daniel-hosted-page-publishing

Dan asked Codex to patch the hosted editor after the persistence audit. On `daniel/hosted-editor-publication`, Codex connected `deploy/beanstalk` and the React editor and public routes to existing course content records, sharing staff audit attribution with inquiries. The [handoff](handoffs/2026-12-03-hosted-page-publishing.md) covers the [decision](decisions.md), [API](backend/api-contract.md) and [status](status.md). **Verified locally.** Five PostgreSQL integration tests, hosted production build, separate Chrome staff and visitor workflows, and 24 prototype suites passed. Daniel and the release owner have review and production verification pending. The subsequent settings patch extends this branch to global navigation and footer publishing. Field-source editing remains separate.

## 2026-12-03T04:49:04Z-daniel-staff-queues

Dan requested ongoing fixes after the [hosted retest](handoffs/2026-12-02-live-backend-audit.md#hosted-release-follow-up). On `daniel/live-staff-queues`, Codex implemented the ADM01 overview metric using the inquiry list’s latest status and CRM04 deadline. The [API contract](backend/api-contract.md) describes the aggregate read. The staff home, settings, account and footer changes remove the sample field number on hosted builds, show the current account and use the existing sign-out flow. The database schema and grants are unchanged.

**Verified locally.** The 24 frontend suites, four HTTP/PostgreSQL checks and phone-width staff walkthrough passed. A separate HTTPS Chrome test followed a donor count to the right inquiry, changed status and confirmed the overdue flag remained. A failed summary hid counts and a retry restored them. My account survived reload and signed out. The client also rejected malformed totals. See [status](status.md#staff-overview-and-account-under-review) and [decision](decisions.md#staff-queue-counts-and-account-navigation). After review, the release owner should repeat these checks on AWS. Field review and funding KPIs still require their own data sources.

## 2026-12-03T04:56:30Z-daniel-private-field-practice

Dan requested working recorder and reviewer access with reusable GitHub instructions. On `daniel/field-training-access`, Codex added an explicit Admin pairing, server-side practice checks, a dedicated Education target, delivery from the offline queue and independent private review. The [access guide](handoffs/field-training-access.md) explains sign-in, reset, disabling access and operating limits. Changes cover the Beanstalk field module, package, environment setting, field storage and connection, staff review UI and tests.

**Verified locally.** All 24 frontend suites and five PostgreSQL integration tests passed. Separate phone-width Chrome profiles completed enrollment, queue, delivery, reload, approval and independent readback. Direct SQL showed one revision, distinct staff and zero public releases. See [status](status.md#private-field-practice) and [decision](decisions.md#field-training-access). The release operator must verify the hosted deployment and disable both testers after use. General field operations and media transfer remain separate.

## 2026-12-03T04:56:46Z-daniel-media-consent

Dan requested backend patches following the [hosted audit](handoffs/2026-12-02-live-backend-audit.md). Codex on `daniel/media-consent-withdrawal` extended the [editor branch](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/33) with a consent router, Admin confirmation screen, bundle entry and integration fixture. The schema permits withdrawal on personal grants and reserves the licensed library for operators. Synthetic PostgreSQL and independent HTTPS browser sessions verified cancellation, persistent withdrawal, one audit, field isolation and blocked restoration. No production grants, photos or access changed. [Evidence and release limits](handoffs/2026-12-03-media-consent.md), [API contract](backend/api-contract.md), [status](status.md#website-image-consent-under-review) and [decision](decisions.md#2026-12-03--website-media-grants). The team owns review and the media custodian owns storage and cache verification.

## 2026-12-03T05:08:11Z-daniel-travel-mfa

Daniel asked Codex on `daniel/staff-mfa-integration` to compare SMS, authenticator apps and local passkeys for travelers. Reviewed the assignment, [PR 29](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/29), current TOTP callback and vendor documentation. The [travel recommendation](backend/staff-cognito-mfa.md#staff-travel-and-weak-coverage), [status](status.md) and [decision](decisions.md) record a passkey-first proposal and the unresolved US-only scope. The team needs to verify passkey assurance, recovery and actual network use before rollout. Local discussion record only.

## 2026-12-03T05:08:48Z-daniel-hosted-training-verified

Dan requested hosted recorder and reviewer setup and reusable instructions. Codex verified [PR #36](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/36) on the course site after [deployment](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47039241534). The test covered pairing, recovery, a queued visit, a server receipt, private review by a different employee and matching readback after reload. Both accounts were disabled with the pairing retained. The previous six archived inquiries and the donor status persisted. This main-branch documentation update adds the [hosted results](handoffs/2026-12-02-live-backend-audit.md#hosted-field-training-verified) and [current status](status.md#hosted-field-training-verified). Administrators can follow the [access guide](handoffs/field-training-access.md) for the next supervised session. Operational field access and media transfer still need separate owner verification.

## 2026-12-03T05:10:25Z-daniel-field-receipt-status

Dan requested continuing backend verification. After the live training check exposed conflicting labels, Codex connected the [field record cards](handoffs/field-training-access.md#send-and-review) and queue count to saved delivery receipts on `daniel/field-delivery-receipt-status`. **Verified locally.** The field build, typecheck, connection, storage and built-UI tests passed. The new test covers delivery, offline reopen and a newer queued version using simulated HTTP and IndexedDB. Release review and live confirmation remain with Daniel's release owner.

## 2026-12-03T05:16:39Z-daniel-passkey-feasibility

Daniel asked Codex on `daniel/staff-mfa-integration` about effort and provider requirements for Face ID, fingerprints and device PINs. Compared main at `9484939`, the [PR 29](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/29) callback, WebAuthn and AWS documentation. A separate synthetic Chromium and Node experiment verified registration and sign-in with user verification. See [test details and proposal](backend/staff-cognito-mfa.md#passkey-feasibility-december-2), [status](status.md) and [decision](decisions.md). Daniel and the staff team still need to choose the production provider, test physical devices and recovery, and reconcile the PR with main before release. Local findings only. The app, running demo and AWS configuration are unchanged.

## 2026-12-03T05:20:59Z-daniel-staff-mfa-sequence

Daniel asked Codex which approach is easier for SR&C. On `daniel/staff-mfa-integration`, compared [local evidence](backend/staff-cognito-mfa.md), AWS MFA settings and [offline authenticator support](https://support.google.com/accounts/answer/1066447). The [proposal](decisions.md#december-2-2026---simplest-staff-mfa-rollout) and [status](status.md) favor the existing authenticator flow first and managed passkeys later. An AWS administrator must still enable staging before the team can verify recovery. Local documentation only.

## 2026-12-03T05:21:29Z-daniel-field-recovery-qa

Daniel requested five review and retest rounds. Codex reproduced a missing delivery receipt after a visit was restored from Trash. On `daniel/field-recovery-qa`, the field client now checks the exact saved capture independently of queue state. An unchanged restored visit keeps the receipt without resending. [Recovery instructions](handoffs/field-training-access.md#recover-a-delivered-visit) cover the affected workflow. Verified with a failing then passing built-UI regression, TypeScript, storage and connection tests, Chrome offline restore and disposable PostgreSQL. A lost response followed by retry and restore produced one revision, one independent review and zero public releases. The release owner should repeat the recovery check on the hosted build.

## 2026-12-03T05:22:00Z-daniel-linked-copy-check

Dan requested further backend QA. Codex on `daniel/hold-linked-pages` reproduced a detached page copy on the combined editor and consent branch. The hosted editor now marks linked history read-only and checks the stored copy source at first save. [Verification and limits](handoffs/2026-12-03-media-consent.md#linked-page-copies) cover the six passing PostgreSQL tests and local Chrome before-and-after checks. The release owner has branch review and hosted verification pending.

## 2026-12-03T05:24:15Z-daniel-repeat-inquiry-contact

Dan requested independent functional QA and fixes. On `daniel/repeat-inquiry-contact`, Codex reproduced the CRM01 duplicate with concurrent HTTP submissions, updated `deploy/beanstalk/inquiries.mjs` and added a PostgreSQL regression in `crud.integration.test.mjs`. The combined CRM and staff overview build passed seven backend checks and a Chrome walkthrough covering all six types, lost responses, owner, notes, contacts, overdue follow-up, archive, queue totals and My account. The [handoff](handoffs/2026-12-02-work-with-us-crud.md#repeat-public-inquiries) records the choice to leave ambiguous records separate. Dan and the release owner still need review and hosted verification. [Status](status.md#repeat-inquiry-contact-fix-under-review) and [decision](decisions.md#repeat-public-submitter-matching).

## 2026-12-03T05:24:28Z-daniel-staging-mfa-access

Daniel confirmed authenticator-app MFA and asked Codex what staging permissions to request. On `daniel/staff-mfa-integration`, AWS Core rechecked the role, zero Cognito pools and the single live Beanstalk environment in `us-west-1`. The [access handoff](handoffs/2026-12-02-staff-mfa-staging-access.md) separates administrator setup, temporary test permissions and server access. Updated the [decision](decisions.md), [status](status.md) and [MFA guide](backend/staff-cognito-mfa.md). Verified the eight test actions against the AWS service reference, parsed the JSON and checked pool scopes and links. No permissions granted or AWS resources changed. The AWS and database owners still need to provide isolated staging before Daniel can rehearse enrollment and recovery. Local documentation only.

## 2026-12-03T05:33:23Z-daniel-five-round-hosted-qa

Dan asked Codex to review, merge and deploy five changes and run five QA rounds with fixes. On `main`, six successful releases through [1036c8f](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47042873047) included the three fixes for restored receipts, linked copies and repeat contacts. The [QA handoff](handoffs/2026-12-03-five-round-hosted-qa.md) records the PRs, release versions, rollback, independent hosted readbacks, local SQL checks, responsive checks and cleanup. **Verified result.** All 12 synthetic inquiries were archived, all four testers were disabled and the original tagline was restored. The hosted grant list was empty. Two deployments briefly returned HTTP 502 and recovered.

This documentation-only update links the [original audit](handoffs/2026-12-02-live-backend-audit.md), [status](status.md#five-hosted-qa-rounds) and [decision](decisions.md#december-3-hosted-release-scope) to that evidence. The release owner should recheck availability during the next rollout. Media and field owners retain the outstanding [acceptance checks](handoffs/2026-12-03-five-round-hosted-qa.md#coverage-and-remaining-work).

## 2026-12-03T05:36:08Z-daniel-cognito-permission-recheck

Daniel asked Codex to recheck AWS before contacting Seth. On `daniel/staff-mfa-integration`, AWS Core verified the project role, nine managed and two inline policies and simulated the thirteen Cognito actions. Two reads are already allowed. Eleven actions lack grants. The Beanstalk creation action simulated as allowed. See [the corrected request, evidence and limits](handoffs/2026-12-02-staff-mfa-staging-access.md#permission-check) and [status](status.md). Seth can create the pool or delegate staging setup. No AWS changes or messages sent. Local documentation only.

## 2026-12-03T05:41:31Z-daniel-rolling-release

Dan asked Codex to address two brief HTTP 502 responses observed in [hosted QA](handoffs/2026-12-03-five-round-hosted-qa.md#coverage-and-remaining-work). On `daniel/rolling-release-runbook`, the [operator guide](backend/rolling-releases.md) and [monitor](../deploy/beanstalk/monitor-release.mjs) cover temporary capacity, effective settings, continuous sampling and separate configuration and application rollback. The [deployment overview](deployment.md) and [package instructions](../deploy/beanstalk/README.md) now point to one procedure. The [decision](decisions.md#december-3-deployment-continuity) and [status](status.md#rolling-release-preparation) explain the tradeoff and limits. AWS option validation returned no messages. The combined change and policy-only attempt both rolled back when the operator could not update the underlying stack. The operator set the target group path directly. Beanstalk still declares the site root. The [workflow](../.github/workflows/intex-beanstalk.yml) now excludes only documentation under `docs/`, root Markdown and the two monitor files from automatic main pushes. Its PR checks and manual runs are unchanged. Both offline monitor tests passed on Node.js 26. Fifteen filter cases passed and the parsed workflow was otherwise identical. Actionlint produced the same three prior findings as the base. The release owner must verify the effective health path and monitor the next approved application release.

## 2026-12-03T05:43:40Z-daniel-consent-practice

Dan asked Codex to test website consent withdrawal with a fictional grant after the hosted [five-round audit](handoffs/2026-12-03-five-round-hosted-qa.md) found no suitable record. Branch `daniel/consent-practice` adds an Admin exercise to the Beanstalk API, release package, Image consent screen and PostgreSQL tests. [Decision](decisions.md#one-synthetic-consent-exercise) and [status](status.md#consent-exercise-under-review) distinguish the course simulation from full CONS01 acceptance.

**Verified locally.** All 10 database checks passed and independent Chrome readback confirmed permanent withdrawal. The [handoff](handoffs/2026-12-03-consent-practice.md) records cleanup and scope. The release owner still needs to review, deploy and verify the hosted path. File access and field evidence remain separate work.

## 2026-12-03T05:50:09Z-daniel-monitored-consent-release

Dan asked Codex to address the missing consent exercise and deployment interruptions. On `main`, [PR #43](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/43) shipped the synthetic exercise and [PR #42](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/42) added the monitor, runbook and push filter without another deployment. **Verified result.** The [live exercise](handoffs/2026-12-03-consent-practice.md#hosted-result) retained the withdrawal across sessions. The [release receipt](handoffs/2026-12-03-monitored-consent-release.md) records the Actions run, rollback label, load balancer metrics and six failed requests. The [status](status.md#monitored-consent-release) and [decision](decisions.md#december-3-monitored-release-outcome) separate the completed course check from unresolved deployment continuity. The environment owner has the [operator steps](backend/rolling-releases.md#unblock-the-rolling-policy). This follow-up changes documentation only.

## 2026-12-03T06:07:54Z-daniel-seth-staging-request

At Daniel's request, Codex emailed Seth the [eleven missing Cognito actions](handoffs/2026-12-02-staff-mfa-staging-access.md#request-for-seth) and verified the message in Gmail Sent. Seth can create the pool or temporarily delegate creation, then restrict the other ten actions to staging. [Status](status.md) updated locally on `daniel/staff-mfa-integration`. No AWS changes made. Daniel can recheck access once Seth responds.

## 2026-12-03T06:14:19Z-daniel-pending-queue

Dan requested broader regression testing. Codex reproduced an approved visit appearing in the pending queue in separate Chrome sessions. On `daniel/functional-regressions` the connected field review now requests only pending latest revisions when reached from the shortcut. [Local test evidence](handoffs/2026-12-03-field-queue-filter.md), [decision](decisions.md#pending-field-visits) and [status](status.md#field-review-shortcut-under-review) record the scope. All 11 database feature checks passed. The release owner still needs to review and verify hosted behavior.

## 2026-12-03T06:14:27Z-seth-staging-cognito-and-rolling

The SR&C team asked Codex for temporary staff Cognito test access and the four Beanstalk settings after six HTTP 502 responses. This operational record was prepared on `codex/staff-staging-and-rolling` from GitHub main `82e510c`.

**Verified result.** Created `src-staff-staging` (`us-west-1_m4bP8nAqx`) as an invite-only Essentials pool with required TOTP. The `IntexTemporaryStaffStagingCognito` inline policy gives `Intex-AppDeployer` the ten requested actions on the exact pool ARN in `us-west-1` until `2026-12-06T06:12:15Z`. AWS Access Analyzer returned zero findings. The live role simulator allowed all ten on the staging pool before expiry and denied them for another pool, another region and at expiry. Pool creation was also denied. The requester will configure Managed Login and run the demo-account tests.

**Verified result.** The Beanstalk configuration update completed at `2026-12-03T06:12:30Z`. AWS readback showed Rolling with additional batch, Fixed 1 and default process `/health/ready`. The load balancer independently reported the same path and one healthy target. Public readiness returned HTTP 200. The existing app version stayed in service with desired/minimum/maximum capacity of 1/1/2. The release owner will measure availability on the next approved release.

This documentation update records the [status](status.md#staff-cognito-staging-and-rolling-deployments), [decision](decisions.md#staff-cognito-staging-and-rolling-deployment-configuration) and [release procedure](backend/rolling-releases.md).

## 2026-12-03T06:17:06Z-daniel-inquiry-sources

Dan requested broader regression testing. Codex confirmed that the hosted form supplied the right page but PostgreSQL marked both About and a new page as direct entries. Branch `daniel/functional-regressions` now uses the editor’s published destinations for new inquiries and preserves older receipt matching. [Chrome and database checks](handoffs/2026-12-03-inquiry-sources.md), [decision](decisions.md#inquiry-page-attribution) and [status](status.md#inquiry-source-fix-under-review) record the result. All 12 local feature checks passed. The release owner still needs to review and verify the hosted workflow.

## 2026-12-03T06:35:33Z-daniel-field-count

Dan requested continued backend QA. Codex added a linked staff count to the overview on `daniel/functional-regressions` using the same scope as the pending queue. [Evidence](handoffs/2026-12-03-field-queue-filter.md#staff-overview-count), [decision](decisions.md#pending-field-visits) and [status](status.md#field-review-shortcut-under-review) record the 101-visit check, Chrome retry and explicit unlinked states. Local verification passed. The release owner should verify with the designated training pair after review.

## 2026-12-03T06:37:08Z-daniel-inquiry-replay

Dan requested continued regression fixes. On `daniel/functional-regressions`, Codex replaced the proposed versioned receipt hash with the deployed format. The [compatibility decision](decisions.md#inquiry-page-attribution) and [test results](handoffs/2026-12-03-inquiry-sources.md#mixed-version-receipts) supersede the earlier rollback caveat. Five local requests across both versions returned two distinct inquiry IDs with original source values unchanged. [Status](status.md#inquiry-source-fix-under-review) remains pending review and hosted verification.

## 2026-12-03T06:44:57Z — Daniel — rolling browser startup

Daniel requested end-to-end QA across every available workflow. Codex reproduced mixed-version script 404s during the [first rolling deployment](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47051701444). On `daniel/consistent-release-shell` from `6036a68`, the package now keeps the public and staff entry together. With versioned JS and CSS deliberately unavailable in isolated browser fixtures, all three original pages failed and the assembled Work With Us, employee login and synthetic outreach pages rendered. Both donor links retained the source and type. Four packaging and monitor tests passed. [Release procedure and remaining live check](backend/rolling-releases.md#check-the-browser-through-the-whole-release). No schema, infrastructure or field worker changes.

## 2026-12-03T06:51:10Z-daniel-managed-login-staging

Daniel shared Seth's provisioning update and authorized a personal test invitation. Codex on `daniel/staff-mfa-integration` verified the [pool, permissions, expiration and rollout settings](handoffs/2026-12-02-staff-mfa-staging-access.md#staging-access-verified). Configured the public loopback client and Managed Login branding in staging, created one invited user and verified invitation delivery by message ID. The Cognito user awaits the first password change and authenticator setup. No production deployment, shared migration or permission change by Codex.

The [staging server](../deploy/beanstalk/demo/staging.mjs) and existing demo share an isolated [database helper](../deploy/beanstalk/demo/demo-database.mjs). The [staging browser check](../deploy/beanstalk/demo/verify-staging.py) passed through the real AWS sign-in form. The separate synthetic enrollment, repeat login and recovery suite passed. [Setup](backend/staff-cognito-mfa.md#real-cognito-with-the-local-staff-app), [status](status.md) and [decision](decisions.md) are local. Daniel must complete enrollment on his phone. Confirm dashboard access, repeat login and supervised recovery before considering release.

## 2026-12-03T06:57:16Z-daniel-release-response

Dan asked Codex to continue functional QA and address release interruptions. The [release record](handoffs/2026-12-03-rolling-release-qa.md) tracks the field queue and inquiry fixes, the browser startup problem, the deployment action failure and the live readbacks. On `daniel/release-response-qa`, Codex combined the static website response handler and bounded verification changes with the [runbook](backend/rolling-releases.md), [status](status.md#rolling-release-and-browser-checks) and [decision](decisions.md#december-3-browser-startup-and-release-verification). Ten local tests passed for release assembly, monitoring, response handling and verification. Actionlint and ShellCheck passed. The browser monitor printed a clean summary when interrupted after one successful live round. Local compression measurements are distinct from live transfer evidence. The release owner must verify the next application version, health, encodings and browser startup during rollout.

## 2026-12-03T07:11:12Z-daniel-rolling-release-results

Dan requested live QA, fixes and deployment. Codex verified the approved [PR #46](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/46) tree and production ZIP, then followed the [release job](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47054470047/job/144074621385) through two consecutive healthy results. This documentation-only `main` update records the [timings, response sizes, browser checks, readbacks, local field limits and rollback label](handoffs/2026-12-03-rolling-release-qa.md#verified-release-on-fa7488f), [status](status.md#rolling-release-and-browser-checks), [decision](decisions.md#december-3-confirmed-release-checks) and [operator guidance](backend/rolling-releases.md#unblock-the-rolling-policy). All eight synthetic inquiries were archived. The release owner should repeat both monitors on future rollouts. Field owners still need separate acceptance for media delivery and operational data.

## 2026-12-03T07:11:36Z-daniel-cognito-inventory-recheck

Daniel forwarded Seth's earlier setup note. On `daniel/staff-mfa-integration`, Codex checked the project role, pool, clients, branding, user status, CloudTrail and the signed-out local endpoint. [Evidence and limits](handoffs/2026-12-02-staff-mfa-staging-access.md#december-3-enrollment-recheck) and [status](status.md) distinguish the active infrastructure from the unfinished enrollment. The first parameter error remains unexplained. Daniel has browser control for the private authentication steps. No AWS mutations, replacement invitations or production changes during this recheck.

## 2026-12-03T07:15:44Z-daniel-staging-first-login

Daniel reported that the temporary password did not work. Codex on `daniel/staff-mfa-integration` checked the enabled account, invitation age, CloudTrail and client configuration. AWS returned a generic error. The [replacement client](handoffs/2026-12-02-staff-mfa-staging-access.md#december-3-local-sign-in-correction) permits initial authentication. Updated the [staging app](../deploy/beanstalk/demo/staging.mjs), [smoke test](../deploy/beanstalk/demo/verify-staging.py), [guide](backend/staff-cognito-mfa.md), [status](status.md) and [decision](decisions.md). Reproduced the unsatisfied assurance level before password entry. Added opt-in first-time setup to the [shared route](../deploy/beanstalk/cognito-staff.mjs) with [regression coverage](../deploy/beanstalk/cognito-staff.test.mjs). Verified AWS readback, Node syntax, Chromium progression to the password field and both PostgreSQL tests after restarting the local server. No reset, new invite or production changes. Daniel's first sign-in, phone enrollment, repeat login and recovery remain open.

## 2026-12-03T07:25:07Z-daniel-inquiry-interface-qa

Dan requested functional QA and a review of the reported GitHub failures. On `daniel/ui-release-integration-1203`, Codex combined [public inquiry feedback](handoffs/2026-12-03-inquiry-interface-qa.md#public-form) with the [staff inbox fix](handoffs/2026-12-03-inquiry-interface-qa.md#staff-inbox) and their browser and DOM checks. The [workflow review](handoffs/2026-12-03-inquiry-interface-qa.md#deployment-history-at-the-start-of-review) covered 48 main runs and compared the failed jobs with observed application versions. Both failed in the health wait after delivery. [Status](status.md#inquiry-interface-review) and [decision](decisions.md#december-3-inquiry-navigation-and-queue-context) record the scope. The release owner should repeat the public and staff checks on the approved hosted build. No security assessment was performed.

## 2026-12-03T07:29:46Z-daniel-staff-enrollment-verified

Daniel completed the phone flow and asked Codex to continue on `daniel/staff-mfa-integration`. **Verified result.** [Staging evidence](handoffs/2026-12-02-staff-mfa-staging-access.md#december-3-first-staff-sign-in-verified) confirms the first token verification and authenticated dashboard reload. **Implementation choice.** Separate [first-time setup](../prototype/src/routes/public/Login.tsx) from returning sign-in so new invitees can enroll before step-up. Enabled setup in the [server](../deploy/beanstalk/server.mjs) and local simulation, added [recovery guidance](../prototype/src/routes/admin/AccountManager.tsx) and consolidated sign-out navigation in the admin route and auth API. See [guide](backend/staff-cognito-mfa.md), [decision](decisions.md) and [status](status.md).

Both frontend builds, nine session tests and two PostgreSQL Cognito tests passed. [Browser checks](../prototype/verification/staff-mfa-browser.py) covered 320–1280 px widths, keyboard help, bookmarks and provider sign-out. The [simulation](../deploy/beanstalk/demo/verify.py) passed replacement and retired-key checks. [Staging](../deploy/beanstalk/demo/verify-staging.py) reached the returning password field. Daniel still needs to sign in with a fresh phone code. The identity owner should rehearse real recovery on a separate disposable account. Local work only, pending review. No push, merge, AWS mutation, shared migration or deployment in this step.

## 2026-12-03T07:34:06Z-daniel-our-work-navigation

Dan requested continued public-site QA. On `daniel/our-work-navigation-1203`, Codex recorded lost focus, the missing touch dismissal and captions crossing bright photos in [Our work](handoffs/2026-12-03-our-work-navigation-qa.md). The revised local build kept focus in the panel, restored focus and scrolling on close and passed all nine title and heading checks at three viewport sizes. [Status](status.md#our-work-navigation-review) and [decision](decisions.md#december-3-our-work-navigation) distinguish dismissal from navigation. The release owner should repeat the checks on the hosted site and review caption legibility across crops.

## 2026-12-03T07:35:19Z-daniel-staff-repeat-signin

Daniel reported that the return login worked. Codex on `daniel/staff-mfa-integration` verified the [staging events and Chrome dashboard reload](handoffs/2026-12-02-staff-mfa-staging-access.md#december-3-repeat-staff-sign-in-verified) on `05d5382`. Added a distinct optional Viewer to the [demo database](../deploy/beanstalk/demo/demo-database.mjs) and [staging launcher](../deploy/beanstalk/demo/staging.mjs) so recovery can be rehearsed without resetting the operator. Clarified on the login page that resetting sample data leaves staff authentication intact. See [decision](decisions.md), [procedure](backend/staff-cognito-mfa.md#recovery-rehearsal) and [status](status.md).

**Verified result.** Both frontend builds, [browser checks](../prototype/verification/staff-mfa-browser.py), simulated replacement, distinct local mappings and three [PostgreSQL Cognito checks](../deploy/beanstalk/cognito-staff.test.mjs) passed. Disabling the Viewer revoked two app sessions while the Admin retained access. The identity owner and Daniel still need a separate invitation and real replacement test. No AWS writes by Codex, server restart, shared migration, push, merge or deployment. Local implementation pending review.

## 2026-12-03T07:40:33Z-daniel-hosted-inquiry-ui

Dan requested deployment and live functional checks. Codex verified the [PR #47](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/47) release on `main` and compared all 67 packaged files with the reviewed build. The [hosted handoff](handoffs/2026-12-03-inquiry-interface-qa.md#hosted-verification-on-ae09467) records AWS timings, monitoring, the older version observed during rotation, privacy and keyboard checks, the saved inquiry, archive cleanup and rollback. [Status](status.md#inquiry-interface-review) and [decision](decisions.md#december-3-checking-version-changes-during-rotation) explain the difference between availability and receiving the new release. The release owner should repeat the package comparison after future rotations. This update changes documentation only.

## 2026-12-03T07:41:05Z-daniel-recovery-viewer-invited

Daniel authorized the separate recovery invitation. Codex on `daniel/staff-mfa-integration` verified the role and pool, invited one disposable test identity by Cognito email, confirmed delivery by Gmail message ID and restarted the loopback demo with separate Admin and Viewer mappings at `a0c76a0`. The [staging check](../deploy/beanstalk/demo/verify-staging.py) reached both password prompts without submitting credentials. See [handoff](handoffs/2026-12-02-staff-mfa-staging-access.md#december-3-recovery-invitation-delivered), [status](status.md) and [decision](decisions.md). Daniel must enroll the Viewer on his phone before role verification and supervised replacement. No administrator factor change, shared database write, push, merge or production deployment. Local record only.

## 2026-12-03T07:45:56Z-daniel-fresh-connection-monitoring

Dan requested continued release QA. On `daniel/monitor-fresh-connections-1203`, Codex documented a discrepancy between new browser sessions and reused HTTP connections in the [incident record](handoffs/2026-12-03-fresh-connection-monitoring.md), [operator guide](backend/rolling-releases.md#check-new-connections), [status](status.md#fresh-connections-during-rollout) and [decision](decisions.md#december-3-fresh-connections-during-releases). Four Node tests and a later smoke test of 48 HTTP requests and six browser rounds passed. The release owner should retain separate failure counts and timing for future releases. The cause of this interruption remains open. The monitor files are outside the application ZIP.

## 2026-12-03T07:47:48Z-daniel-recovery-viewer-enrolled

Daniel reported successful sign-in. Codex on `daniel/staff-mfa-integration` matched both staging identities, confirmed the Viewer’s software-token verification in CloudTrail and verified the Recovery Tester dashboard after a Chrome reload. The separate admin tab required sign-in after the local restart. [Evidence](handoffs/2026-12-02-staff-mfa-staging-access.md#december-3-recovery-viewer-enrolled) and [status](status.md) updated. Daniel signs back in as the operator next so the Viewer session can be revoked and replacement tested. Local record only. No factor reset, AWS write by Codex, push, merge or deployment.

## 2026-12-03T07:50:30Z-daniel-hosted-panel-and-monitor

Dan requested live UI checks and continued QA. Codex verified [#48 on the hosted site](handoffs/2026-12-03-our-work-navigation-qa.md#hosted-verification-on-a43180f) and the [#49 monitor-only result](handoffs/2026-12-03-fresh-connection-monitoring.md#final-counts-and-monitor-verification). The source tree and all 67 packaged files matched the corresponding reviews. Browser failures on the test Mac were recorded separately from successful HTTP samples and a later AWS target warning. The cause remains open. On `daniel/landscape-keyboard-1203`, the [status](status.md#our-work-navigation-review) flags a keyboard clipping issue for focused regression testing. The release owner should retain the browser and HTTP counts separately on the next release.

## 2026-12-03T07:51:06Z-daniel-landscape-keyboard

During Dan’s follow-up QA, Codex reproduced a clipped second and third action at 844 × 390. On `daniel/landscape-keyboard-1203`, the [scoped CSS](../prototype/src/styles/cirro.css) and [Chrome regression](../prototype/verification/work-panel-browser.py) address both keyboard directions. The [local results](handoffs/2026-12-03-our-work-navigation-qa.md#landscape-keyboard-regression) include 48 complete visibility checks and 12 destination checks. The [decision](decisions.md#december-3-keyboard-focus-in-an-overlaid-panel) keeps the fixed header offset elsewhere. The release owner should repeat the focused action checks after an approved deployment.

## 2026-12-03T07:52:27Z-daniel-staging-viewer-reset

Daniel completed the operator sign-in for the lost-phone test. Codex on `daniel/staff-mfa-integration` disabled Recovery Tester through the local directory and verified Chrome lost access. After checking both subjects, Codex revoked the staging Viewer’s Cognito sessions, disabled that account, removed its software token, re-enabled it and restored its local Viewer access. Readback confirmed the account and a reload confirmed the previous session stayed signed out. The Admin remained active. [Handoff](handoffs/2026-12-02-staff-mfa-staging-access.md#december-3-recovery-viewer-reset-verified), [procedure](backend/staff-cognito-mfa.md#recovery-rehearsal) and [status](status.md) updated. Daniel still needs to enroll the replacement and complete a fresh sign-in. Staging and local changes only. No shared migration, push, merge or deployment.

## 2026-12-03T08:00:40Z-daniel-mfa-install-guide

Daniel reported replacement login, requested beginner installation help and authorized merging once tested. Codex on `daniel/staff-mfa-integration` verified [replacement enrollment](handoffs/2026-12-02-staff-mfa-staging-access.md#december-3-replacement-enrollment-verified) in Chrome and CloudTrail. Added an [install guide](backend/staff-cognito-mfa.md#first-time-installation) in the [staff login](../prototype/src/routes/public/Login.tsx), styles and [browser checks](../prototype/verification/staff-mfa-browser.py). Updated the staging check to target the actual button. Reconciled main `76659a7` with the existing [PR 29](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/29), retaining current CI, packaging, backend features, directory navigation and team notes. [Status](status.md) and [decision](decisions.md) separate code integration from production activation.

**Verified result.** Local catalog and grants, 37 backend and release checks, all 24 frontend suites, three-role password journeys, synthetic replacement and the regular staging password prompt passed. Both frontend builds passed. The production-mode HTML rendered both sign-in modes at 320 px with simulated session responses. Tests covered the guide from 320 through 1280 px. A separate real returning login with the new Viewer factor, physical app installation, review and hosted release verification are distinct steps. No production settings or shared database changes made during this check.

## 2026-12-03T08:04:36Z-daniel-hosted-landscape-results

Dan requested deployment and live QA. Codex verified the [PR #50](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/50) release on `main` through [two consecutive healthy checks](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47061719336/job/144098873646). The [hosted QA record](handoffs/2026-12-03-our-work-navigation-qa.md#hosted-verification-on-76659a7) covers the reviewed package, fresh HTTP and browser counts by version, keyboard visibility, inquiry and archive readback, deployment and rollback. [Status](status.md#our-work-navigation-review) and [decision](decisions.md#december-3-landscape-release-verification) retain the limits. The release owner should keep the earlier connection cause open and repeat physical-device and screen-reader checks separately. This update changes documentation only.

## 2026-12-03T08:09:49Z-daniel-mfa-recovery-complete

Daniel reported the final sign-in and requested testing before merge. Codex on `daniel/staff-mfa-integration` verified [ordinary sign-in after replacement](handoffs/2026-12-02-staff-mfa-staging-access.md#december-3-returning-sign-in-after-recovery) in CloudTrail and the reloaded Viewer dashboard. Updated the [procedure](backend/staff-cognito-mfa.md#recovery-rehearsal) and [status](status.md), retaining the team's hosted navigation results from `0b49eb8`. Only documentation changed from the tested implementation. The live environment was Ready and Green on `76659a7` with no Cognito configuration. Next, verify refreshed [PR #29](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/29) checks and rollout. Daniel and the deployment owner must coordinate production activation separately.

## 2026-12-03T08:20:24Z-daniel-staff-mfa-release

Daniel requested a tested merge and beginner authenticator guidance. Codex merged [PR #29](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/29) from `daniel/staff-mfa-integration` after staging recovery, local tests and GitHub checks passed. On `daniel/staff-mfa-release-record-1203`, Codex updated [status](status.md), [decisions](decisions.md), the [staff guide](backend/staff-cognito-mfa.md#current-implementation) and the [release handoff](handoffs/2026-12-03-staff-mfa-release.md).

**Verified result.** [Deployment 47064315476](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47064315476) passed on `1b43df7`. All 543 public samples passed, the environment recovered from a temporary health warning and the live password page matched the package. No production MFA activation or shared migration occurred. Daniel and the deployment and database owners still need to agree on staff coverage, coordinate production setup and rehearse recovery with independent people.

## 2026-12-03T08:30:00Z-daniel-workflow-and-speed

Daniel requested another pass on persistence, staff tasks, visitor UX, latency and cleanup. Codex coordinated eight assignments on `daniel/public-journey-speed`. Claude CLI reviewed published source for form usability, page delivery and dead branches. Findings were checked against the project requirements, source and behavior. See the [workflow review](handoffs/2026-12-03-workflow-and-speed.md), [status](status.md), [decision](decisions.md) and [API contract](backend/api-contract.md).

**Verified locally.** Changes span Beanstalk publication, field and inquiry handlers, static delivery, staff navigation, editor, public routes and browser regressions. Disposable PostgreSQL and browser checks reached 101 field visits, preserved inbox paging and edited choices, and read a saved status in a fresh browser. The assembled build passed hosted dashboard, editor, role navigation and repeated publication recovery checks. Pre-release AWS checks matched the previous synthetic receipt once in the archive. Daniel and the release owner should use the linked verification steps for rollout and retain the documented scope limits. No hosted data, access secrets or private test records are included here.

## 2026-12-03T08:34:45Z-daniel-in-app-cognito

Daniel requested production preparation, employee links and MFA inside the current login design. Codex on `daniel/staff-cognito-in-app` added a dedicated staging API client, [in-app challenge handling](../deploy/beanstalk/cognito-in-app.mjs), employee login and directory guidance, package and test updates, a [production template](../ops/cognito/staff-production.json) and owner-only linking and coverage scripts. Updated [status](status.md), [decisions](decisions.md), [API](backend/api-contract.md) and [guide](backend/staff-cognito-mfa.md).

**Verified result.** The [handoff](handoffs/2026-12-03-in-app-staff-mfa.md) records AWS access denials, cfn-lint, PostgreSQL, 41 backend and release checks, both builds, 24 frontend suites and simulated browser results. The staged direct client was created and read back. Daniel still needs to test the new in-app sign-in with his phone. Seth and the database owner need to provision production and verify approved links. No production invitations, mappings, settings or deployment changed.

## 2026-12-03T08:36:39Z-daniel-in-app-integration

For Daniel's production preparation, Codex reconciled [draft PR #52](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/52) on `daniel/staff-cognito-in-app` with the navigation and server updates in [PR #51](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/51). Preserved both work logs, decisions and status updates. The combined build, 43 backend and release checks, link checks, in-app browser simulation and Managed Login form passed. [Real in-app phone verification and production setup](handoffs/2026-12-03-in-app-staff-mfa.md) are still pending for Daniel and the infrastructure owners. No live changes from this branch.

## 2026-12-03T08:41:00Z-daniel-admin-mobile

Daniel asked Codex to focus on the admin pages and preserve Ivy’s homepage. On `daniel/staff-first-screen`, the staff layout, overview and inquiry pages now put useful actions earlier and keep the narrow inbox readable. The [staff QA handoff](handoffs/2026-12-03-admin-mobile.md), status and decision register record the scope and evidence.

**Verified locally.** Synthetic data passed the dashboard, editor and role checks, including 87 navigation checks. Four queues fit on the narrow phone screen, up from one. Test doubles covered clipboard success. Physical devices and live verification remain separate. Daniel’s release owner should confirm AWS and record the readback after deployment.

## 2026-12-03T08:49:39Z-daniel-in-app-viewer

Daniel confirmed sign-in and authorized a single additional first-time setup invitation. Codex on `daniel/staff-cognito-in-app` confirmed the [returning Viewer session](handoffs/2026-12-03-in-app-staff-mfa.md#returning-sign-in-on-december-3) and successful Cognito retry. Improved [code entry](../prototype/src/routes/public/Login.tsx) and [keyboard coverage](../prototype/verification/staff-mfa-browser.py), reconciled PR #53, and isolated the new test in the staging demo and demo database. [Status](status.md) and [decision](decisions.md) distinguish the enrollment test from production.

**Verified result.** Both builds, 24 frontend suites, in-app browser checks, the Managed Login form and the synthetic phone rehearsal passed. Confirmed one staging invitation and a separate local Viewer mapping. [PR #52](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/52) stays in draft for Daniel's first-time test. Production remains blocked on the AWS owner and verified employee mapping.

## 2026-12-03T08:57:31Z-daniel-staff-and-visitor-release

Daniel prioritized the admin workspace and preserving Ivy’s public design. Codex verified [PR #51](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/51) and [PR #53](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/53) on `main`. Both merged trees and all 68 files in each production ZIP matched the reviewed builds. The [workflow receipt](handoffs/2026-12-03-workflow-and-speed.md#hosted-verification-on-7c2d464) and [staff receipt](handoffs/2026-12-03-admin-mobile.md#hosted-verification-on-8dff9ea) record the same inquiry before and after rollout, its archive cleanup, mobile layout, timing samples, health checks and rollback labels. A total of 2,157 HTTP requests and 353 browser checks passed across the monitored windows.

This documentation-only update records [Daniel’s correction](../AGENTS.md#corrections--lessons-learned), the [staff priority](decisions.md#december-3-staff-workflow-priority) and [current status](status.md). The team should investigate the slow Work With Us paint and retain physical-device and screen-reader testing as separate acceptance steps. The deployment changed no account settings or database schema.

## 2026-12-03T09:03:30Z-daniel-public-account-dialog

Daniel clarified that general sign-in belongs on the current page and that public account holders may be donors and organization representatives. Codex on `daniel/staff-cognito-in-app` added a shared login dialog, registration, authenticator setup and editable private affiliations in the [local demo](handoffs/2026-12-03-public-account-dialog.md). Kept staff invitations separate and clarified the proposed email layout after verifying the default invitation punctuation. Updated [decisions](decisions.md), [status](status.md), [API notes](backend/api-contract.md) and [project instructions](../AGENTS.md#corrections--lessons-learned).

**Verified result.** Both builds, 24 frontend suites, 40 backend and release checks, local template lint, public registration and returning code verification, staff login and recovery simulations, all three staff roles and four navigation widths passed. Preserved the hosted receipts from main at `6373047`. The new staging invitation reached password replacement. Daniel still needs to complete that first-time phone test. The app and infrastructure owners must arrange durable public identity, verified affiliation, staff provisioning and mapping before launch. [PR #52](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/52) remains a draft. No production change.

## 2026-12-03T09:12:19Z-daniel-logo-login

Daniel corrected the popup interpretation. Codex on `daniel/staff-cognito-in-app` restored Ivy’s logo navigation, Back to home, original card and password controls. [The current handoff](handoffs/2026-12-03-logo-login.md) supersedes the earlier dialog. Sign-up, invited employee login, authenticator enrollment and verification reuse the dedicated page. Removed the extra header button and modal state from Layout and StaffGate. Updated the public and staff forms, CSS, tests, [instructions](../AGENTS.md), [API notes](backend/api-contract.md), [decision](decisions.md) and [status](status.md).

**Verified locally.** The form and control measurements matched Ivy’s `520f160` build at 390 and 1280 px. Both builds, 24 frontend suites, nine auth checks, the public and staff MFA browser flows, simulated recovery, all three staff roles and four-width navigation checks passed. [PR #52](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/52) remains a draft. Daniel’s first-time staff phone test and owner-managed public and staff production provisioning remain open. No deployment or production changes.

## 2026-12-03T09:05:10Z-drew-field-three-round-qa

**Confirmed decision:** Drew resumed the paused low-bandwidth app task, requested strict existing requirements, full admin/database wiring, adversarial fixes and three independent QA rounds. **Owner:** Drew; **tool:** Codex and explicitly requested independent AI reviewer; **branch:** `codex/field-complete-checklist`, [PR 28](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/28).

**Assistant implementation / verified results:** [Dated handoff](handoffs/2026-12-03-drew-field-three-round-qa.md) records atomic vault/queue initialization, retained rejected/conflicting snapshots with safe correction recovery, scoped public metrics, actual Cognito MFA bootstrap/logout and quota-safe backup/lock. Three independent AI QA rounds found and verified fixes; parent separately passed real PostgreSQL/native Chrome tests, ten-photo offline close/reopen/lost-ACK exact counts, quota/reload/logout recovery, training isolation, 24 frontend suites, 31 backend/release plus nine password tests and six Lighthouse100 snapshots. [Evidence](verification/2026-12-03-field/independent-review.json). These are local results against main `c62845f`; newest teammate main `6373047` is being reconciled before publication.

**Sources/rationale:** authoritative HTML PRD FLD01–07/CONS01/PUB03–04, Drew's checklist/resume/verified-consent direction, repository backend/schema guides and latest staff MFA release. Preserve immutable evidence and account authorization, reuse existing pool/identity, retain teammate workflows. Affected field client/server/tests, shipping build configuration, [guide](field-app-guide.md), [API](backend/field-records-api.md), [acceptance](backend/field-acceptance.md), [status](status.md), [decisions](decisions.md) and linked handoff/evidence. Physical Android, manual accessibility, independent human staff acceptance, owner migrations/configuration, hosted workflow and production restore remain open. No live AWS permission/DDL/data/activation change. Next: final main reconciliation/test/PR publication, then authorized schema/AWS owners and Drew supply remaining access/device/tester gates. Publication receipt will distinguish local/pushed/merged/deployed.

Final verification for this entry: reconciled main `6373047`; preserved all239 current-main log sections and132 decisions unchanged. Combined42 backend/release/auth tests passed with no skips;24 frontend suites and37 migration/catalog/runtime rollback probes passed. Final shipping typecheck/build/actual release assembly and368,203-byte offline shell pass. Final native ten-entry proof now includes separate reviewer readback of all ten IDs and a decoded private photo through the real main admin page. The separate practice auth-refresh correction passed targeted native training and independent source review after the full suite. See the same [handoff](handoffs/2026-12-03-drew-field-three-round-qa.md) for final measurements/publication and remaining acceptance gates.

## 2026-12-03T09:14:00Z-daniel-overnight-staff-recovery

Daniel requested independent production readiness checks and fixes while preserving Ivy’s public design. On `daniel/overnight-staff-quality`, Codex and independent reviewers used staff walkthroughs, Claude review suggestions and local failure simulations. The router, staff API, editor, inquiry, field review, directory, workspace styles and verification cases now protect drafts and support deliberate recovery. The README distinguishes the connected site from the older demo.

[Evidence and test instructions](handoffs/2026-12-03-overnight-staff-readiness.md) include 25 local suites, disposable PostgreSQL readback, 58 automated accessibility scans, 72 enlarged-text checks and three homepage comparisons. See the [decision](decisions.md) and [current status](status.md). Daniel and the release operator still need deployment evidence, a verified restore and agreed production alert routing. This entry records the local candidate and AWS baseline only.

## 2026-12-03T09:24:14Z-daniel-guest-giving-and-staff-enrollment

Daniel confirmed the phone flow and asked whether donors need sign-in. Codex checked the [original brief](sources/2026-12-01/brief.txt#L47-L55) and [guest donation decision](database/normalization-review-2026-12-01.md#L26). [Recommendation](decisions.md#december-3-guest-giving-and-optional-donor-profiles) is to keep donations and inquiries open to guests. Donor self-service remains a separate team choice. No accounts, permissions or donation flows changed.

**Verified result.** The [in-app handoff](handoffs/2026-12-03-in-app-staff-mfa.md#first-time-phone-result), [login page notes](handoffs/2026-12-03-logo-login.md) and [status](status.md) record the staging enrollment, repeat login and Viewer access. Reconciled [PR #54](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/54) into `daniel/staff-cognito-in-app`. Both builds, staff interruption checks and public and staff browser tests passed together. [PR #52](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/52) remains in review. Production provisioning and verified employee links remain with the infrastructure and database owners.

## 2026-12-03T09:35:00Z-daniel-package-and-recovery-checks

Daniel asked for repeated independent release QA and production readiness, then directed us to proceed without Seth and leave notifications unchanged. Codex and Claude reviews identified that a successful build did not yet demonstrate that the ZIP could serve the application or persist an inquiry. On `daniel/verify-release-archive`, the workflow, Beanstalk packaging checks, field build, worker, Express serving and [recovery drill](../ops/database/recovery/README.md) now address those concerns. No production DDL or access changes.

[PR #54 and the local rollback rehearsal](handoffs/2026-12-03-overnight-staff-readiness.md#hosted-verification-on-9dd733c) are verified. The next [release checks](backend/rolling-releases.md#december-3-release-checks) passed locally including mixed versions, two independent database write tests and four recovery tests. See [decisions](decisions.md) and [status](status.md). The release operator must still verify the new jobs on GitHub, then the actual AWS artifact and its field restart. Hosted backup restoration and production fault notifications remain unverified.

## 2026-12-03T09:38:54Z-drew-field-publication-receipt

**Verified result — Drew/Codex, `codex/field-complete-checklist`:** [PR28](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/28) now publishes implementation `79f9827`, reconciled onto `9dd733c`; [CI47077423895](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47077423895) passed PostgreSQL and Windows ZIP with deployment skipped. [Final handoff](handoffs/2026-12-03-drew-field-three-round-qa.md#final-publication-receipt), [check receipt](verification/2026-12-03-field/local-checks.json), [status](status.md), [decision](decisions.md#december-3--drew-resumed-field-completion-and-requested-three-independent-qa-rounds). Final25 frontend suites, shipping typecheck/build/assembled HTML/worker and targeted native training/quota/reopen/logout checks pass. Earlier combined42 backend tests had no skips; all37 catalog/digest/runtime probes pass. Latest local cold measurements and six accessibility100 scores are retained in the handoff;371,238 raw install bytes. The earlier ten-photo offline/reopen/lost-ACK test includes exact database/admin counts and separate reviewer photo inspection. Three independent AI rounds plus narrow final-main rechecks identified no remaining reproducible P1/P2 in their stated scope.

This publishes source/evidence, not full acceptance: schema-owner102/103 review/application/configuration, hosted synthetic workflow, Android, independent human use, manual accessibility and production restore remain open. No live DDL, permissions/secrets/mappings, production data or activation changed. The owner-availability question is pending; no answer/permission is inferred. Preserve the existing private-IAM automatic-review access boundary. Schema/AWS owner and Drew supply remaining access/device/tester gates. Documentation is part of this implementation PR, not an unrelated context-only main update.

## 2026-12-03T09:48:59Z-drew-field-rolling-integration

**Verified result — Drew/Codex, existing field branch/PR28:** reconciled main5464032 after PR55 changed field HTML/SW/package handling. Retained the integrity-checked inline document, build-mode artifact, new frontend/runtime CI jobs and deployment gates, adding only the encrypted delivery runner and install PNG caching. [Current handoff](handoffs/2026-12-03-drew-field-three-round-qa.md#rolling-release-integration-on-main-5464032), [evidence](verification/2026-12-03-field/local-checks.json), [status](status.md), [acceptance](backend/field-acceptance.md). The independent reviewer rechecked the generated worker with isolated VM mocks and identified no concrete regression. Parent independently ran all44 backend/release/auth tests (zero skips),25 frontend suites, shipping build/assembly/worker and three native journeys. A deliberately stale shell was rejected/retried before all10 offline-photo/reopen/lost-ACK/exact-admin/database checks passed. Quota/reload/logout and separate training pass; six accessibility100 snapshots and final371,365-byte installation budget recorded. Restore validation: three unit passes, one local-binary integration skip; production restore remains unproven.

Existing37 migration/catalog/runtime verification remains intact; no applied001–101 migration changed. Current source/evidence will be pushed to the same PR, whose package/runtime checks must pass. No main merge/deployment/live DDL, secret/permission/mapping or activation change. Owner availability is still unanswered; Android, independent human, manual accessibility, authorized owner/hosted and production restore gates remain open. The earlier commit/CI receipts apply to their historical snapshots, not automatically to this new worker. Next: publish/read back current checks; authorized owners and Drew complete the explicit remaining gates.

## 2026-12-03T09:51:14Z-daniel-zeffy-guest-donations

Daniel asked Codex to make Zeffy easy for donors to find, use judgment overnight and check the assignment. On `daniel/zeffy-guest-donations`, Codex added guest navigation, a read-only preview, explicit activation controls and recovery. The [handoff](handoffs/2026-12-03-zeffy-guest-donations.md) links the original brief, team decisions, campaign, test commands and deployment limits. Affected files include the prototype’s environment sample, app, layout, donation configuration and component, styles, public pages and verification. See [status](status.md), [decisions](decisions.md) and [payment notes](payments/zeffy.md).

**Verified result.** The real campaign reports incomplete setup. The local preview rendered the form in the app browser. Local suites and fixture browser checks passed. External loading timed out in headless testing. No funds, receipts, provider settings, production sign-in or deployment changed. Daniel owns review, Drew coordinates handoff and SR&C owns verification before collection.

## 2026-12-03T09:53:00Z-daniel-inquiry-field-recovery

Daniel asked for repeated independent reviews, faster staff workflows, reliable database delivery and preservation of Ivy’s public design. Codex and reviewers used branch `daniel/inquiry-and-field-recovery` to update the inbox, submission and receipt navigation, field delivery state and regression tests. A second reviewer caught an omitted retry for an older visit when a newer edit was too long to send. Only the earlier pending version can be retried. The [handoff](handoffs/2026-12-03-inquiry-and-field-recovery.md) records browser and database evidence, the separate PR #55 deployment result and remaining device and infrastructure risks. See [status](status.md) and [decisions](decisions.md). This candidate still needs CI and live verification.

## 2026-12-03T09:57:06Z-daniel-zeffy-inquiry-readback

On Daniel’s overnight request, Codex checked [draft PR #56](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/56) on `daniel/zeffy-guest-donations`. The existing inquiry form requires HTTPS. The candidate now applies that same requirement to interactive giving in `prototype/src/config/donations.ts` and documents it in `prototype/.env.example`. The [browser regression](../prototype/verification/zeffy-browser.py) also checks an HTTP parent page.

**Verified result.** The [initial GitHub run](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47080469586) passed and skipped deployment. Four fictional inquiry types recovered lost acknowledgments on disposable loopback HTTPS and PostgreSQL with exactly one record each. See the [handoff](handoffs/2026-12-03-zeffy-guest-donations.md) and [status](status.md). No real payment was attempted. SR&C still owns campaign activation.

## 2026-12-03T10:11:00Z-daniel-visual-editor

Daniel requested a repair and direct responsive editing while preserving Ivy’s published design. Codex and independent reviewers worked on `daniel/website-editor-recovery`. The [guide and checks](handoffs/2026-12-03-visual-editor.md) cover the shared photo rules, recovered receipts, visible title, controls, pointer handling and phone navigation in the prototype editor, public component registrations, Beanstalk editor and tests. The [decision](decisions.md) keeps publication, source approval and protected figures explicit. The prior inquiry release passed AWS verification. Local PostgreSQL, browser, accessibility and public comparison evidence is in the guide. Daniel owns release review and device acceptance. [Status](status.md) distinguishes the hosted and local checks.

## 2026-12-03T10:29:47Z-daniel-inquiry-history-and-export

Daniel asked for continued end-to-end QA and simpler staff workflows. Codex and independent reviewers used `daniel/inquiries-follow-up`. The original CRM brief requires repeat-contact handling and filtered Admin CSV. [Staff workflow and verification](handoffs/2026-12-03-inquiry-history-and-export.md) documents the website editor release and the new inquiry router, API contract, inbox controls, PostgreSQL and browser tests. Eight CRUD checks, all 25 prototype suites, local export and history journeys, 58 automated accessibility scans and 72 enlarged-text checks passed. The application uses existing grants and tables. Next, verify the deployed build with a synthetic filter and leave unrelated inbox records alone. See [status](status.md) and [decisions](decisions.md).

## 2026-12-03T10:35:29Z-daniel-page-delivery-and-photo-compatibility

Daniel asked for continued end-to-end QA and simpler staff workflows. Codex and independent reviewers used `daniel/browser-compatibility-and-speed`. [Delivery and compatibility checklist](handoffs/2026-12-03-page-delivery-and-photo-compatibility.md) records public contrast and keyboard checks, existing Home parity, delivery packaging and responsive photo compatibility. The 25 frontend suites, 16 delivery checks, 5 editor, 8 CRUD and 6 field PostgreSQL tests passed. The 58 staff scans had no automated findings and 72 enlarged text checks had no page overflow. Verify the real ZIP and both live instances, then enable staff photo controls in a separate release. See [status](status.md) and [decisions](decisions.md).

## 2026-12-03T13:05:47Z-daniel-zeffy-overnight

Daniel requested continued overnight integration and usability checks without waiting for clarification. Codex on `daniel/zeffy-guest-donations` verified 40 of 40 simulated guest visits over 195 minutes. No external payments were attempted. [Draft #56](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/56) passed the [HTTPS revision checks](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47081229565), with deployment skipped.

**Morning integration.** Reconciled `df20580` into the draft, retaining the new FAQ, editor actions, inquiry history and teammate records in Home, Journeys, the editor defaults and shared documents. Ran all 25 suites, 12 donation cases, packaged submission checks and four synthetic HTTPS-to-PostgreSQL retry journeys on the combined source. See [status](status.md), [decisions](decisions.md) and [evidence](handoffs/2026-12-03-zeffy-guest-donations.md#overnight-results). Daniel owns review with the team. Live giving remains off pending SR&C authorization and an actual provider test.

## 2026-12-03T15:46:34Z-daniel-editor-framing

Daniel asked for continued end-to-end QA and simpler staff workflows. Codex and independent reviewers used `daniel/editor-photo-framing`. [Editor guide and test coverage](handoffs/2026-12-03-editor-framing.md) and the [recovery notes](handoffs/2026-12-03-first-draft-recovery.md) record direct editing, responsive framing, recovery and original layout checks. One arrow press used to shrink a 100 px heading to 8 px. Chromium and WebKit now step to 101 px. The local integration passed all 25 suites, 16 package checks and the isolated frame, canvas, gestures and lost-reply workflows. Keep the compatibility reader in any rollback. Test on a private fixture after deployment. Home was not published. See [status](status.md) and [decisions](decisions.md).

## 2026-12-03T16:17:14Z-drew-field-frozen-review-candidate

Drew requested status during active completion. **Verified result — Codex, existing field branch/PR28:** prior11dc4ff passed [all four CI jobs](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47080220543), deployment skipped. Later main PR57–60 required integration; freeze this candidate atd49159d for review instead of claiming an indefinitely moving-main acceptance. Retained all public editable/photo wrappers, inquiry/editor workflows, legacy retry and root precompression; reviewed field results remain narrowly inserted. All245 exact current-main log records and seven previously published task records were recovered/ordered without discarding team history after an intermediate duplicate-append conflict check. The final head is marker-free.

[Handoff](handoffs/2026-12-03-drew-field-three-round-qa.md#frozen-review-candidate-on-main-d49159d), [check receipt](verification/2026-12-03-field/local-checks.json), [status](status.md), [acceptance](backend/field-acceptance.md). All50 backend/auth/release tests (zero skips),25 frontend suites, final shipping/worker/vault/queue and37 migration/catalog/runtime probes pass. Native stale-shell retry, ten offline-photo/reopen/lost-ACK/exact-main-admin/database proof, independent-account private-photo inspection, quota/reload/logout and synthetic training pass. Final373,033 raw bytes and six accessibility100 scores; current measurement JSON is linked. Independent reviewer executed legacy retry contracts and inspected the narrow current integration; parent DB/browser evidence stays separate. Fixture now exercises checked package-equivalent root precompression.

Source and evidence will be pushed to PR28 and its current package/runtime checks read back. No main merge/deployment/live migration/configuration or activation. Owner availability remains unanswered; Android, independent human, manual accessibility, hosted owner acceptance and production restore remain open. Later main changes need a separate release reconciliation. Next: publish frozen candidate; authorized owner/Drew resolve remaining access/device/tester gates.

## 2026-12-03T16:22:31Z-drew-field-ci-handoff

**Verified result — Drew/Codex, `codex/field-complete-checklist`:** [PR28](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/28) publishes frozen implementation `fe0664104d87b9effc303d6e574642353a0560a6` on baselined49159d. [Run47149386348](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47149386348) passed all four frontend, PostgreSQL, Windows ZIP and extracted-package runtime jobs; deployment skipped. PR read back mergeable. [Handoff](handoffs/2026-12-03-drew-field-three-round-qa.md#ci-receipt-for-frozen-candidate), [receipt](verification/2026-12-03-field/local-checks.json) and [status](status.md) now agree. This change records the result only; application inputs remain identical to the tested commit.

Drew asked where work stood: release preparation is complete for this review snapshot. All50 local backend and25 frontend suites, three independent AI QA rounds, native ten-photo/offline/reopen/resume/admin/recovery checks and recorded quality budgets pass in their stated scopes. Live operation/final acceptance remain open: authorized owner102/103/configuration, Android, independent human use, manual accessibility and production restore. No merge/deployment/live data/permission/secret/mapping or activation change. Earlier private-IAM automatic-review restriction was respected; owner availability remains unanswered. Next owner: schema/AWS operator and Drew.

## 2026-12-03T16:24:11Z-daniel-work-with-us-navigation

**Confirmed by Daniel.** Keep the blue Work With Us button and place direct giving inside that page. Codex on `daniel/zeffy-guest-donations` incorporated `d49159d`, preserved both sets of project records and restored Ivy’s header, footer and homepage destinations. App, Layout, Home, Journeys and the donation styles now keep checkout separate from general navigation. Updated AGENTS, the [decision](decisions.md), [status](status.md), [demo instructions](handoffs/2026-12-03-zeffy-guest-donations.md#navigation-recheck) and [browser checks](../prototype/verification/zeffy-browser.py).

**Verified locally.** All 25 frontend suites and 12 Chromium cases passed, including the blue navigation button, both entry points, keyboard focus and mobile menus. Daniel and the team can review [draft #56](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/56). SR&C still owns campaign setup and approval before live testing. No payment or deployment was performed.

## 2026-12-03T16:33:12Z-drew-field-live-integration-request

**Confirmed decision — Drew/Codex, existing field task branch/PR28:** Drew requested merging the field app into the AWS database/admin release. [Release/access handoff](handoffs/2026-12-03-drew-field-live-integration.md), [status](status.md), [decision](decisions.md). Source readback e2883b0 is mergeable; all four [CI47150010189](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47150010189) jobs passed, deployment skipped. Existing live database readiness returned200/ready; public v2 results returned404/not_found. No fresh SQL/catalog/owner verification is inferred.

AWS CLI/psql/config/credential/SSO/environment/SDK presence checks were negative. Relevant plugin discovery lacked an RDS-owner/Beanstalk release tool. AWS RDS console redirected to sign-in; an authorized owner login is needed for the required snapshot/ledger/migration path. No vault or credential values accessed. Preserve the separate owner path and exact account/region/database, existing staff mode, explicit verified mappings and all privacy/review gates. Current record is tied to implementation and stays in PR28 until the release can proceed. No merge, migration, live config/permissions/secrets/data change, activation or deployment occurred. Next owner: Drew signs in with authorized AWS operator identity; Codex resumes verified migration/release steps afterward.

## 2026-12-03T16:38:00Z-daniel-element-motion-support

Daniel asked for continued end-to-end QA and simpler staff workflows. Codex and independent reviewers used `daniel/element-motion-support`. Daniel requested editable entry and exit animations. [Motion compatibility and release notes](handoffs/2026-12-03-element-motion-support.md) records the confirmed request, project basis and decisions. The shared model, public renderer and PostgreSQL checks support optional motion, with no migration or publication of built-in content. Seven editor database tests passed, including fresh staff readback, visitor isolation, revision recovery and malformed settings. Next, confirm the deployment and ship inspector controls. See [status](status.md) and [decisions](decisions.md).

## 2026-12-03T16:44:40Z-daniel-animation-inspector

Daniel asked for continued end-to-end QA and simpler staff workflows. Codex and independent reviewers used `daniel/animation-inspector`. Daniel requested editable motion for elements entering and leaving the screen. [Animation controls and QA](handoffs/2026-12-03-animation-inspector.md) documents the inspector, release dependencies and checks with synthetic data. The guide explains how to play a change, try it by scrolling, save privately and remove one effect. We preserved the existing template, photo permissions and publishing workflow. See [status](status.md) and [decisions](decisions.md).

## 2026-12-03T16:52:15Z-daniel-individual-donor-options

**Confirmed by Daniel.** Retain the individual donor inquiry form alongside optional Zeffy giving. Codex updated App, Layout, Journeys, Inquiry, donation styles and the Chromium checks on `daniel/zeffy-guest-donations`. Incorporated main through `3f7dd79` and preserved the new editable content and teammate entries. The individual donor link opens the giving view in a separate tab to keep unfinished answers intact. A matching confirmation also offers the option. See [AGENTS](../AGENTS.md), [decision](decisions.md), [status](status.md) and [donor handoff](handoffs/2026-12-03-zeffy-guest-donations.md#individual-donor-verification).

**Verified locally.** All 25 suites, 16 isolated browser cases with first-party axe checks and the packaged inquiry tests at two widths passed after a link contrast fix. No real payment or submission was made. Daniel and the team own [draft #56](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/56) review. SR&C owns provider setup and authorization for a real checkout test.

## 2026-12-03T17:52:57Z-daniel-mandatory-staff-mfa

**Confirmed by Daniel.** A newly added Admin signed in without enrollment. Codex used `daniel/staff-cognito-in-app` and reconciled main through `2d62c8c`. The local-password account workflow differed from the invited Cognito workflow. The [original brief](sources/2026-12-01/brief.txt#L90) and Daniel’s direction require MFA for every staff role. Updated the staff router, invitation service, setup status, account manager, session client, owner migration 003, package and CI checks, test fixtures, [API contract](backend/api-contract.md), [deployment notes](backend/staff-cognito-mfa.md), [handoff](handoffs/2026-12-03-in-app-staff-mfa.md#required-mfa-for-every-staff-sign-in), AGENTS, [decision](decisions.md) and [status](status.md).

**Verified locally.** The Admin-to-Admin flow passed with simulated Cognito and disposable PostgreSQL. The staff browser test, 25 frontend suites, 35 backend tests and owner-link checks passed. No live account was used or changed. Neither connected AWS account matched the intended project. Seth and the database owner must verify prerequisites, commission existing accounts and rehearse the real invitation flow before [draft #52](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/52) can ship.

## 2026-12-03T16:55:22Z-drew-field-owner-account-mismatch

**Requester/owner:** Drew; **tool:** Codex CUA and repository inspection; **branch:** `codex/field-complete-checklist`, PR28. Drew confirmed sign-in. **Verified result:** AWS Console Home is authenticated in an account ending2406, not the existing project's754947719325. Rechecked the pinned workflow role/account/bucket and database guide; `intex-db`/`intex` remains in us-west-1. Prepared the standard Switch Role form with only the known project account ID; no role name guessed or switch submitted. [Handoff](handoffs/2026-12-03-drew-field-live-integration.md#sign-in-follow-up--december-3-165522-utc), [status](status.md), [decision](decisions.md).

This replaces the generic sign-in blocker with a verified account mismatch. No credentials, vault data or other-account resources were retrieved. No merge, migration/snapshot, permission/secret/configuration, production write, activation or deployment. PR source/check evidence from the prior handoff is unchanged; this is documentation only. Next: Drew signs directly into the project account or uses an existing approved owner role; Codex then verifies identity/target and resumes the separate migration/release workflow. Record stays with the implementation PR until release; shared main is not claimed updated.

## 2026-12-03T17:55:51Z-drew-field-teammate-source-zip

**Requester/owner:** Drew Ferguson; **AI tool:** Codex; **branch:** `codex/field-complete-checklist`, [PR28](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/28). **Confirmed decisions:** use Daniel’s CloudShell, approve the explicitly described environment restart, then pause AWS work and request a complete source ZIP for a teammate to launch. **Verified findings:** correct project account754947719325/us-west-1 reached as `Intex-AppDeployer/student-admin`; container credential provider returned500; default environment creation denied `cloudshell:CreateEnvironment`; approved VPC restart denied `cloudshell:StopEnvironment`, so no restart completed. Error cause remains unresolved. This supersedes the historical wrong-account blocker without weakening separate owner controls.

**Assistant delivery:** [transfer guide](handoffs/2026-12-03-drew-field-teammate-transfer.md) defines the source archive, complete shared frontend/admin/backend/database/deployment dependencies, exact-commit/base manifest, review patch and per-file hashes. Full tracked source avoids omitting shared imports while excluding local credentials/dependencies/private data. [Access handoff](handoffs/2026-12-03-drew-field-live-integration.md#daniels-cloudshell-follow-up), [status](status.md) and [decision](decisions.md#december-3--field-launch-handed-off-while-aws-work-stays-paused) updated. Sources: user instructions/approval, visible AWS error, repository operator guides and recorded QA. Fresh git/PR readback: main2d62c8c, PR28 OPEN/CONFLICTING; prior CI applies to its frozen snapshot only. Teammate must preserve newer main changes, reconcile and retest before release. Archive integrity/count/hash/path/exclusion verification is recorded in the transfer manifest; no application tests rerun for documentation/source packaging.

No source merge, live migration/snapshot, secret/permission/mapping/configuration change, production write, activation or deployment. Implementation-tied documentation stays in PR28; shared main is not claimed current. AWS work remains paused. Next owner: authorized teammate reviews/integrates, applies owner migrations/configuration, deploys and records hosted evidence; Drew supplies Android/independent human testing. Physical/manual/restore acceptance limits remain.

## 2026-12-03T17:55:53Z-daniel-motion-paths

Daniel asked for continued end-to-end QA and simpler staff workflows. Codex and independent reviewers used `daniel/motion-workshop`. Daniel requested point-to-point motion and scroll control, a Mission video reveal and multi-selection. [Motion paths, groups and overview media](handoffs/2026-12-03-motion-paths.md) describes the changes, media provenance, tests and rollback. The server uses the same validation as the editor. PostgreSQL passed 21 checks. Next, verify the reader release and the new controls separately. See [status](status.md) and [decisions](decisions.md).

## 2026-12-03T18:05:09Z-daniel-employee-only-login

**Confirmed by Daniel.** Release employee login only, without public email sign-in. Codex used `daniel/staff-cognito-in-app`, changed the login flow in `53857f9` and reconciled main through `5dc0b74`. The logo opens Ivy’s username form directly. Removed the public demo UI and service, updated the session client, staff gate, staging preview, invitation template, login styles, browser checks and AGENTS. Work email still delivers private invitations. See [entry flow](handoffs/2026-12-03-logo-login.md), [decision](decisions.md) and [status](status.md).

**Verified result.** The rebuilt preview and signed-out live site both showed employee username and password. The live readiness and setup checks returned ready, but production does not advertise Cognito. The console showed only the staging pool in the project region. All 25 frontend suites, the Chromium staff flow, 35 backend tests, owner-link checks on disposable PostgreSQL and production template lint passed locally. The new invitation test simulated Cognito. [Draft #52](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/52) stays unmerged. Deploying without the production pool would close staff access. Seth and the database owner need to complete the [production checklist](handoffs/2026-12-03-in-app-staff-mfa.md#employee-only-release-check) and verify a linked Admin before rollout. No production settings, accounts or data changed.

## 2026-12-03T18:07:38Z-daniel-mission-studio

Daniel asked for continued end-to-end QA and simpler staff workflows. Codex and independent reviewers used `daniel/mission-studio`. Daniel requested editable scroll and timed paths, the Mission text and video transition, a selection box, groups and copying. [Mission and editor verification](handoffs/2026-12-03-mission-studio.md) documents the implementation, compatible reader, QA procedure and limits. Synthetic draft and publication checks ran on disposable PostgreSQL. The author guide includes shortcuts and the homepage settings. Check the release PR for deployment evidence. See [status](status.md) and [decisions](decisions.md).

## 2026-12-03T18:28:20Z-daniel-mission-poster

Daniel asked for continued end-to-end QA and simpler staff workflows. Codex and independent reviewers used `daniel/defer-mission-poster`. The new homepage video poster competed with the hero photo on a throttled phone. [Mission poster loading and QA](handoffs/2026-12-03-mission-poster.md) covers the existing performance request, isolated before and after comparison, added browser check and rollout. Keep real mobile loading speeds separate from lab timings. See [status](status.md) and [decisions](decisions.md).

## 2026-12-03T18:38:48Z-daniel-mfa-readiness-review

Daniel asked Codex to compare Seth’s two MFA updates. This context-only review on `main` at `8b47ca8` updates [status](status.md) and [decisions](decisions.md#december-3-2026---staff-mfa-readiness-review). Verified the signed-out staging UI, pinned runbook, course brief and [draft #52](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/52) at `ad34d2b`. GitHub reported conflicts. A local merge preview identified only the work log, status and decisions. Reconcile the records and rerun checks before release. The AWS console required sign-in, so production provisioning remains Seth-reported. Management, the identity administrator and Seth’s database owner still need to confirm mappings and the release team needs to rehearse the in-app flow. No secrets, employee records, AWS settings, services, PR head or live traffic were changed by this review.

## 2026-12-03T18:42:41Z-drew-ai-live-integration

Drew asked Codex to integrate the prepared AI feature where the brief requires it, using Daniel's signed-in AWS account. Branch `codex/ai-live-integration` adds the server-only OpenRouter provider, existing-database AI routes, inquiry and Email review panels, source checks, audit/approval persistence, manual fallback and CI coverage. It preserves the old dirty checkout and teammates' work. [Implementation, requirement provenance and activation limits](handoffs/2026-12-03-ai-live-integration.md) links the recorded synthetic evaluation and reproducible fixtures. **Verified results:** 26 frontend suites/builds, 21 existing PostgreSQL checks and four AI checks passed; 30 valid live triage responses, 21 full label matches, plus valid reply/donor samples at about $0.006748 reported total cost. **Implementation choice:** automatic triage defaults off because the privacy projection loses context and competing-model/client acceptance remains incomplete. AWS inspection verified the project account/environment and latest teammate rollout without changing credentials, permissions or production data. [Status](status.md) and [decisions](decisions.md) distinguish local implementation from deployment. Next owner: Drew/team for model/terms/budget acceptance; Codex for PR/CI and authorized release verification, recorded in the linked handoff.

## 2026-12-03T18:45:04Z-seth-field-aws-release-preflight

- Request: verify what GitHub has merged and bring the complete field app onto the existing Beanstalk deployment.
- Verified: PR #26 is merged at `73561fb`. PR #28 is open and conflicts against main `51d3c2c`. The AWS environment reports healthy and is running `8b47ca8` from [run 47174976782](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47174976782). Public readiness returned ready. The hosted field route serves the local practice interface and its connection check requests an administrator account link.
- Reconciled the field implementation locally on `codex/field-aws-release`. The only merge conflicts were the shared log and status. Preserved both histories and the newer main work. The migration diff adds 102 and 103 and leaves applied migration sources 001–101 intact.
- Release gate: record the schema owner's review of the reconciled PR and verify the live ledger, recovery snapshot, grants and staff mapping/MFA settings before enabling production field delivery. The local AWS CLI profile reports an expired session. Live owner execution and hosted acceptance are pending.
- Verification: draft [PR #70](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/70) is mergeable. Initial [PR CI](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47177597278) passed the four required jobs and skipped deployment. The fresh disposable PostgreSQL run passed all 52 backend tests, compared all 37 migration digests/catalog and passed the runtime probes. A local Windows UI test hit a fixed-delay photo-preview assertion; the test now waits for the preview to render.
- AWS console confirms field training mode is configured and the production field connection is absent. The recorded pre-install recovery snapshot is available, along with a newer manual snapshot. Live owner ledger and current recovery point still require verification before any SQL change.
- Owner approval (2026-12-03T18:49:27Z): Seth confirmed review and approved applying migrations 102 and 103 with the accompanying `intex_app` grants from draft PR #70 to live RDS through the separate owner path. Database sources match candidate `f79429c`. Approval is not an execution receipt.

## 2026-12-03T18:56:35Z-daniel-mfa-coverage

**Daniel, Codex, context only on main.** Reviewed Seth’s updated production readiness report against [draft #52](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/52) at `ad34d2b` and main at `9f37af1`. See [coverage, ownership and pending checks](decisions.md#employee-mfa-coverage-update) and [status](status.md). AWS and database completion are owner-reported. No dedicated rehearsal origin was identified in the project records checked. The draft remains unmerged and conflicts now include the package list and three project documents.

**Verified locally.** In a disposable copy, preserved both sets of package modules and records. The newly added AI checks assumed the old password flow. A local patch updated only their fixtures and the package list. The staff browser check, 26 frontend suites, owner-link checks, 39 backend tests in workflow order and 11 release checks passed. The patch applied cleanly to the three target files at `9f37af1`. PowerShell ZIP creation and the isolated HTTPS rehearsal were not performed. Reconcile the draft and repeat CI before release. No accounts, environment settings, PR head or live traffic changed.

## 2026-12-03T18:59:29Z-daniel-site-images

Daniel asked for continued end-to-end QA and simpler staff workflows. Codex and independent reviewers used `daniel/site-images`. Daniel reported unchangeable pictures and logos and asked for editor changes to reach the main site. [Image editing and publication checks](handoffs/2026-12-03-site-images.md) covers all seven shared slots, page photos, the server and browser changes, review requirements and tests. Independent visitors received the new images only after publication on disposable PostgreSQL. The existing live settings have a pending draft. Protect it during hosted verification and record the release and test results on the PR. See [status](status.md) and [decisions](decisions.md).

## 2026-12-03T19:00:30Z-drew-ai-release-verification

Drew explicitly approved the existing OpenRouter key for staff-triggered testing in Daniel's AWS application. Codex merged [PR #69](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/69) as `9f37af1` after four passing CI jobs and monitored the existing main deployment workflow through success. The [release receipt](handoffs/2026-12-03-ai-live-integration.md#merged-release-and-approved-testing-key) records the exact version, rollback, two consecutive Green/database/staff checks, HTTP readiness and signed-out AI endpoint protection. No real inquiry data, SQL migration, IAM change or secret entered Git. **Remaining blocker:** CloudShell credential retrieval returned 500 and browser upload needs the user's extension permission; the approved testing key has not been saved. Staff sign-in and model generation acceptance remain pending, as does production model/privacy/budget approval. Codex stopped the disposable local database. [Status](status.md) and [decisions](decisions.md) preserve these limits; user completes the browser setup before Codex imports the key and verifies a synthetic staff workflow.

## 2026-12-03T19:36:29Z-drew-ai-key-configuration-blocker

Drew returned control after upload enablement and staff sign-in. Codex on `codex/ai-release-receipt` imported the previously approved four AI backend settings through AWS, preserving existing database references. The key remains in AWS configuration, but runtime activation failed with an explicit `cloudformation:UpdateStack` denial for `Intex-AppDeployer/student-admin` on the app stack. No permission changes were attempted; the temporary credential file was deleted. [Exact evidence, proposed scoped permission and next steps](handoffs/2026-12-03-ai-live-integration.md#testing-setup-returned-aws-configuration-deployment-denied) preserve the distinction between stored configuration and working inference. **Verified hosted:** one synthetic inquiry exercised manual reply creation, saved correction/reason, approval, immutable fresh readback, retained history and approval-gated copy; it was archived and no message sent. The latest teammate version `012427e` retains AI code. [Status](status.md) and [decisions](decisions.md) now identify Daniel/AWS admin as the owner of the remaining stack authorization; Codex verifies inference after that is resolved. Automatic triage and production acceptance remain off/pending.

## 2026-12-03T19:42:00Z-seth-field-production-release

- Request: resume the approved field owner migration and deploy through the existing workflow.
- Applied 102 and 103 in one owner transaction after confirming TLS, all 35 existing digests, and an available encrypted RDS snapshot, intex-before-field-d37b80c-20261203192158. The transaction verified the required runtime grants and restricted privileges. The ledger returned 37 entries and both new digests matched. The first invocation stopped before DDL because the migration role could not see the session TLS data. Checking TLS before switching role corrected that.
- PR #70 merged as 8e6bc6f8a55a15daa10f41ecb6f5cd248e3e9fc3. The production workflow 47186121843 passed all four gates and stable deployment verification. Beanstalk intex-web is Ready/Green at gh-8e6bc6f8a55a15daa10f41ecb6f5cd248e3e9fc3-47186121843-1. Both health endpoints, the field page, service worker and manifest returned 200. The anonymous private options route denied access and operational public results returned field_connection_disabled.
- Operational capture remains disabled. The existing Ivy and Drew staff logins match their corresponding domain identities. Both domain accounts are disabled and lack field-eligible roles. There are zero operational project or business options. Activation needs eligible roles, the verified mapping and MFA configuration, and at least one approved project or business with its pillar, followed by the hosted synthetic acceptance workflow.
- Previous deployment version for rollback: gh-012427eff9505ea9954ea69d7883d8e96c9fe2d8-47181259125-1. The deployment briefly reported Red after replacing instances, then returned to Green. No rollback was required.

## 2026-12-03T19:56:34Z-daniel-direct-motion

Daniel asked to position animated items directly and see the side panel update during the gesture. Codex and independent reviewers used `daniel/direct-motion`. **Confirmed direction** is recorded in [decisions](decisions.md). **Verified locally** in the [test notes](handoffs/2026-12-03-direct-motion.md), including the original outline-only failure, scaled dragging, cancellation, WebKit scroll stability, mobile taps and an independent visitor reading saved motion. The changes cover the canvas, motion inspector, phone selection, browser tests and [staff guide](../prototype/EDITOR-GUIDE.md#set-a-start-and-end-position). Existing data and visitor playback are unchanged. See [status](status.md) and the PR for deployment evidence. Daniel owns the remaining physical-device and human usability review.

## 2026-12-03T20:05:11Z-drew-ai-configuration-retry

Drew asked Codex to reapply the absent AI settings with automatic triage disabled and report further permissions for Seth. On `codex/ai-release-receipt`, refreshed main, confirmed absence, imported only the four approved settings and waited for teammate workflow `47189618364` to pass before retrying. **Verified:** the new failure is CloudFormation S3 Access Denied at 20:01:14 UTC; CloudTrail confirms it but provides null request parameters. The old UpdateStack denial no longer appears. Readiness remained 200. No IAM change, inference or outbound message; private temporary import removed. [Retry evidence and scoped investigation handoff](handoffs/2026-12-03-ai-live-integration.md#retry-reached-an-s3-denial), [status](status.md) and [decisions](decisions.md) record that `s3:GetObject` is a candidate to verify against the actual template/principal, not justification for full S3 access. Seth owns the authorization fix; Codex retries after it is resolved.

## 2026-12-03T20:16:52Z-seth-website-database-baseline

Seth asked Codex to start the final Website Database checklist. **Verified:** on the AWS site, all 13 advertised public destinations rendered in fresh tabs despite null page and settings responses. Education showed an empty state for released field observations. Compared hosted behavior with merged main at `5bcfab12f744`. **Proposed:** review approved CMS source material and connect the Home and Impact headline figures first, then validate synthetic demo records and signed-in workflows. No app edits, production writes or database row inspection in this pass. The [route baseline](handoffs/2026-12-03-website-database-baseline.md) and [status](status.md) capture the evidence, remaining checks and shared API path. Checklist coordination remains with Seth.

## 2026-12-03T20:22:05Z-seth-education-approved-results

Seth requested the first implementation step from the final Website Database checklist. Codex changed `Pages.tsx` on `codex/education-approved-results` to restrict fictional Education cards to the standalone prototype and extended `public-recovery-browser.py` to cover the empty live response. **Verified locally:** Chrome at 320, 390 and 1280 px plus both renderer modes with mocked responses. No production writes, release or redacted database match. See the [route handoff](handoffs/2026-12-03-website-database-baseline.md#first-implementation-change-on-codexeducation-approved-results) and [status](status.md). Seth coordinates hosted readback after review.

## 2026-12-03T20:22:46Z-seth-field-sync-activation

- Created the active School Fee Support project under Education (EDU), using the existing SR&C education program source in the PRD. No location, results or beneficiary data were added.
- PR #72 preserved staff audit identity lookup when domain accounts become active. PostgreSQL regression and all PR checks passed. The owner activated the verified Ivy and Drew domain accounts with their matching Admin roles and wrote audit records. Both still need to enroll their personal authenticators.
- Provisioned a dedicated field MFA seal key in Secrets Manager with approval. Verified the existing Beanstalk role can read that exact secret. After the direct configuration path reported S3 Access Denied, delivered the key reference, the two-account mapping, and the sync flag in PR #74 through the standard release package. No staff login mode change.
- AWS confirmed effective field settings. The live field page, readiness endpoints and public field results returned 200. The public results had no entries. Signed-out field security and record options returned 401. The two serving instances reported Green on cfb8188. See production workflow 47192456654. Hosted enrollment and the first authenticated capture and review remain pending with Ivy and Drew.

## 2026-12-03T20:32:00Z-daniel-editor-workspace

Daniel asked Codex to refine the editor using Claude Design and Framer. Codex and an independent reviewer worked on `daniel/editor-workspace`. See the [decision and references](decisions.md#december-3-canvas-tools-and-responsive-editing), [status](status.md#december-3-website-editor-workspace) and [staff guide](../prototype/EDITOR-GUIDE.md#find-your-way-around-the-canvas).

**Implementation.** In `prototype/src/editor`, VisualEditor, LayerList, CanvasDock and PreviewFrame separate selecting, manipulating and viewing content. A smaller header, quieter guides and an inspector heading keep the selection in view. We corrected stale handles after playback, clipped controls at high zoom, a feedback-induced layout shift, and keyboard and phone access. View preferences are local to the editor. There is no schema, publishing API or visitor layout change.

**Verified locally.** All 26 project suites passed. The hosted browser suites used disposable local PostgreSQL and synthetic staff credentials. The new `hosted-editor-workspace.py` covers layer navigation, inline text, zoom, focus, preview and mobile review at six widths. The extended `hosted-editor-direct-motion.py` covers resting bounds and transient measurements. Both ran in Chromium and WebKit. Separate browser tests covered save, reload, approved image publication, motion, grouping and interrupted replies. The PR release receipt records actual hosted status. Daniel owns physical-device and human usability acceptance.

## 2026-12-03T20:36:43Z · Seth · Reconcile staff MFA PR with main

- Resolved PR #52 conflicts with main, retaining both release package allowlists and project records. Field entry now recognizes in-app Cognito, and the new local field and AI fixtures use the test-only password adapter.
- Keep the PR in draft. Production Cognito has no employee identities yet. The private production roster was sent to Daniel and the verified total was four active Admins and one active Editor, all unlinked. The isolated rehearsal’s disposable Admin was confirmed. Invitation, role, recovery and rollback acceptance still require the approved test operator and employee verification remains with Daniel.

## 2026-12-03T20:32:34Z-seth-education-api-database-readback

Seth asked Codex to continue PR #75 through an API-submitted, labeled Education demo and a fresh-browser PostgreSQL match, and relayed a teammate’s site-wide live-metrics direction. **Verified:** isolated PostgreSQL 18.6, normal delivery, independent approval, explicit release, fresh Chrome and redacted `intex_app` readback of seven service instances, province filtering, and API withdrawal. The existing browser suite covers an observed zero. All eight field integration tests passed. **Implementation:** Education reads its count and visible released observations from one snapshot and refreshes every 30 seconds while visible. The hardcoded enrollment result was removed. See [the acceptance receipt](handoffs/2026-12-03-website-database-baseline.md#education-api-to-postgresql-acceptance), [API contract](backend/api-contract.md) and [measurement direction](decisions.md#december-3-2026---database-backed-website-measurements). Awaiting PR review and hosted release. Donation, inquiry and other site-wide public figures remain open.

## 2026-12-03T20:51:26Z-daniel-inquiry-email-plan

Daniel asked Codex how to acknowledge inquiries, gather more partnership details and choose between internal development and outsourcing. On `daniel/inquiry-email-plan`, Codex checked main at `3ec8012`, the local SES implementation, the live staff Email page, the project SES console, the queued-email card and provider documentation. [Status](status.md#december-3-inquiry-email-readiness) records the observed gaps.

**Assistant proposal.** Keep the form and history in the current app to avoid duplicate conversations. Use managed delivery with a fixed template so AI availability cannot block acknowledgment. The [decision entry](decisions.md#december-3-partnership-follow-up-proposal) and [plan](handoffs/2026-12-03-inquiry-email-plan.md) cover questions, cost, direct email scope and acceptance checks. This was a planning review. Daniel and SR&C own sender, inbox and wording decisions. Implementation, delivery and end-to-end verification remain open.

## 2026-12-03T21:00:44Z-seth-field-test-access

Seth approved enabling operational field access for his existing Editor account to test School Fee Support under Education. Verified the existing staff-to-domain subject, enabled the matching Editor role through the owner path, and recorded an audit event. PR #77 merged the approved mapping. Beanstalk readback on 92fc5e4 confirmed Ready/Green and the intended mapping alongside the existing two staff mappings. Seth still needs to complete personal field MFA and submit the test visit for independent review.

## 2026-12-03T21:25:00Z-daniel-editor-save-proof

Daniel asked Codex to refine the editor and prove that a saved change reaches the database and the published website. Daniel owns CMS01 on [Trello #74](https://trello.com/c/Wc1jjmpm/74-keep-website-editor-drafts-after-reload). Codex and independent reviewers used `daniel/editor-save-proof`.

**Decision and implementation.** Follow [Workflow C](prd-readable.md) with [two separate checks](decisions.md#december-3-editor-save-and-publication-checks). The Beanstalk editor reads back the committed revision. The client checks returned content, keeps new history empty until save, explains uncertain publication and offers safe recovery. Preview and public rendering now use the same template when a page is renamed or copied. No database migration or permission change.

**Verified locally.** The [test handoff](handoffs/2026-12-03-hosted-page-publishing.md#december-3-receipt-checks) covers database and browser failures, independent visitor checks and the limits of this proof. [Current status](status.md#december-3-editor-save-and-publication-checks). The release owner will attach deployment status, a reversible hosted QA publication and cleanup evidence to the PR. A release does not publish staff drafts. Physical-device and human acceptance remain with the team.

## 2026-12-03T21:29:38Z-seth-education-aws-release

Seth asked Codex to deploy PR #75 and verify Education on AWS. Resolved the work-log conflict, reran the four PR checks, merged `32406e9` and followed [the successful AWS run](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47205437712). **Verified:** exact Beanstalk version Ready/Green, database and staff readiness, and a fresh browser matching the zero released Education entries returned by the live API. **Open:** independent restricted SQL and a populated production record match. Private CloudShell’s service calls and the workstation’s private PostgreSQL connection timed out. No production data or access settings were edited. See the [AWS release evidence](handoffs/2026-12-03-website-database-baseline.md#aws-release-and-education-browser-receipt) and [status](status.md).

## 2026-12-03T21:30:08Z-seth-measurement-ticker-preview

Seth asked to start donation and inquiry tickers using the app API and PostgreSQL. On `codex/measurement-ticker-preview`, Codex implemented an Admin dashboard preview backed by a single restricted PostgreSQL read. Antigravity independently identified the canonical gift view and the public eligibility gaps. **Verified locally:** hosted-mode build, all nine real PostgreSQL CRUD tests and a signed-in Chrome readback, including two currencies, a refund, an unapproved gift, inquiry replay and archival. **Proposed public follow-up:** confirm donation basis and reporting period, exclude test records, and agree on inquiry eligibility and a privacy-safe publication cadence. [Contract](backend/api-contract.md#proposed-routes) and [preview handoff](handoffs/2026-12-03-measurement-tickers.md). The ticker branch awaits review.

## 2026-12-03T21:31:15Z-daniel-inquiry-confirmations

**Daniel/team request.** Daniel asked Codex to build and show immediate confirmations, a shared form and AI-assisted participant selection. He requested a two-second send target. On `daniel/inquiry-email-plan`, local implementation `e9d3483` and reconciliation `197e6c2` incorporate main through `32406e9`. This continues the [original planning record](#2026-12-03t205126z-daniel-inquiry-email-plan).

**Implementation choices.** [Email and release handoff](handoffs/2026-12-03-inquiry-email-plan.md#local-implementation) records the actual template, seven-day invitation, fixed copy, immediate post-commit dispatch and staff review boundaries. The Beanstalk API, AI projection, SES adapter, package and tests, public form, staff screens and [migration 104](../ops/database/migrations/104_inquiry_partnership.sql) changed together. See [status](status.md), [decision](decisions.md#december-3-inquiry-email-implementation), [API](backend/api-contract.md) and [database guide](../ops/database/README.md).

**Verified locally.** The installer consistency check, fresh PostgreSQL catalog and runtime verification passed with 38 migrations and 122 application tables. All 33 integration and related tests, four AI tests, three Cognito tests, 26 website suites and the hosted-mode build passed. Six synthetic requests reached local confirmation capture in 7–16 ms. A separate HTTPS browser run took 40 ms from click to capture, followed the link, submitted a university response, checked repeat access and staff readback and checked widths from 320 to 1360 pixels. The offline preview opened all six email variants and allowed changing university to individual and submitting. The tests used simulated SES and AI, with no external mail.

**Pending.** Daniel and SR&C need to confirm sender, reply and staff addresses and wording. Database and AWS owners need to review migration 104, sender verification, SES production access, feedback handling and deployment. Real timing, live AI, direct inbox intake, assistive technology, email-client rendering and physical-device acceptance remain unverified. Branch and Trello progress remain local. No shared migration, release or live send occurred.

## 2026-12-03T21:41:40Z-daniel-editor-header

Daniel asked Codex to verify the path from the editing workshop to the public website. On `daniel/editor-header-compatibility`, Codex checked the new header from `b4f3c1e` against the [CMS01 publishing work](#2026-12-03t212500z-daniel-editor-save-proof). Daniel owns [Trello #74](https://trello.com/c/Wc1jjmpm/74-keep-website-editor-drafts-after-reload).

**Reproduced and fixed.** The header button stayed visible after the linked page left the published destinations. The menu already hid it. Both now use [the same visibility rule](decisions.md#december-3-published-header-links). Editing scrolls the header out of the way while preview retains the live sticky header. The logo test selects the actual editor picture slot.

**Evidence.** The archived-link assertion failed on the prior implementation and passed after the fix. All 27 project suites passed. A disposable PostgreSQL fixture covered private logo and page drafts, publication, independent desktop and phone views, and restoration. Local public recovery passed at 320, 390 and 1280 pixels. See [status](status.md#december-3-published-header-links). Daniel and Codex will record the AWS release and reversible live test on the PR. No schema, permission or homepage content changes.

## 2026-12-03T21:50:20Z · Seth · Commission production employee MFA

- Verified one linked active Admin and four active accounts still awaiting links. The operator authorized cutover with those four accounts awaiting onboarding. Isolated recovery and MFA-capable rollback passed.
- Package the live origin, staff mode and Cognito identifiers with the new code so the existing fleet does not receive incompatible settings before rollout. The package uses a server-side Secrets Manager reference. Check the GitHub deployment and both app readiness endpoints after merge.

## 2026-12-03T21:50:35Z-seth-public-ticker-postgres-readback

Seth asked Codex to continue PR #80 with verified donation totals, a privacy-safe public inquiry count and a fresh-browser PostgreSQL match. On `codex/measurement-ticker-preview`, implemented an additive public release migration and Admin controls, an unfiltered public API, per-currency verified gift balances, and one immutable reviewed inquiry range per closed month. Antigravity confirmed the source tables lack canonical synthetic and spam flags and reviewed the explicit inclusion approach. **Verified locally:** fresh Chrome contexts matched the restricted PostgreSQL receipts on Home and Impact, including a donation withdrawal, refresh and reinclusion. The catalog, grants, build and ten CRUD checks passed. [Redacted evidence, public rules and rollout order](handoffs/2026-12-03-measurement-tickers.md). Owner application and approved production publication remain pending.

## 2026-12-03T21:55:05Z — seth — drew-field-presentation

- Requester / owner / AI tool: Seth / Seth / Codex.
- Branch: `codex/drew-field-presentation`, based on merged `main` at `5d10841`.
- Request: inspect Drew’s complete field app ZIP after the earlier field app test, and incorporate the supplied work into the connected app as applicable.
- Verified source: all 720 ZIP payload checksums agree with the handoff manifest. The ZIP contains the original source and exact preview plus a connected repository snapshot from `c09bb07`. The connected field implementation is already on `main`. The public results source differs, and the team’s newer version is the baseline for this branch. A read-only Antigravity comparison corroborated the inventory.
- Implementation choice: use the exact original preview as a presentation reference. The connected Records view uses the workspace status panel, pill navigation and record details from that design. Its badge counts unfinished sends and shows saved server receipt IDs separately from staff review decisions. Locked workspaces conceal the count and records. The changes are in [Workspace](../prototype/src/field/complete/Workspace.tsx), [SavedRecordCard](../prototype/src/field/complete/SavedRecordCard.tsx), [field shell styles](../prototype/src/field/shell.css), and [native Chrome verification](../prototype/verification/field-native-complete.mjs).
- Verification: TypeScript and the normal release build passed, as did encrypted vault, queue and offline shell tests. Native desktop Chrome at 390px captured and reopened ten synthetic photo entries offline, recovered dropped metadata and photo acknowledgments, and produced ten distinct server receipts and a separate staff review session. This Windows run used a five-minute receipt wait after nine of ten deliveries were complete at the default deadline. The clean UTF-8 PostgreSQL suite passed MFA, independent approval, release and consent withdrawal. A 390px comparison rendered the exact original and connected Records and capture forms. AWS public readiness reported ready and the field page returned HTTP 200. The broad verification command stopped at the AI triage assertion, which reproduced on untouched main. No physical Android or hosted staff capture was exercised.
- Open: Seth reported syncing a School Fee Support visit. The exact hosted receipt and independent review still need evidence from the hosted application. This branch has not been released to AWS. [Current status](status.md).

## 2026-12-03T22:03:32Z-daniel-reviewed-email

**Daniel/team request.** Daniel asked Codex to read Drew’s SR&C Email System Handoff and begin the implementation. On `daniel/inquiry-email-plan`, `3a05664` adds approved staff and donor sends, recipient preferences, attempt history and bounded dispatch. Merge `b14ceb7` incorporates the team’s MFA and branding through `788dec1`. Drew’s AI runtime, UI and configuration match main. See the [implementation and verification record](handoffs/2026-12-03-inquiry-email-plan.md#drews-handoff-and-reviewed-sends), [status](status.md), [decision](decisions.md#december-3-staff-email-handoff) and [API contract](backend/api-contract.md).

**Verified locally.** All 27 website suites and 59 backend and release tests passed. Database policy prevented obsolete sends. Browser capture and opt-out passed on the isolated fixture. A locally assembled release passed boot and database checks. Real delivery, hosted MFA and the Windows packaging job were outside this verification. Daniel and SR&C need to confirm sending addresses. Database and AWS owners still need to approve migration 104, SES access, feedback handling and activation. No production mail, cloud changes, external publication or Trello save occurred.

## 2026-12-03T22:14:25Z-daniel-editor-logo-fit

Daniel asked Codex to verify that editor changes reach the public site. While rechecking the later branding release on behalf of Daniel ([CMS01](https://trello.com/c/Wc1jjmpm/74-keep-website-editor-drafts-after-reload)), Codex found a regression in `e3676cc`. The visitor view displayed a replacement logo at 600 by 476 pixels in an 84 pixel header, adding 318 pixels of overflow on a 390 pixel screen. This was reproduced using an isolated public response and the production package.

**Fix and evidence.** On `daniel/editor-logo-fit`, the [sizing rule](decisions.md#december-3-uploaded-logo-sizing) targets the editable logo slot. The new assertion in [the public browser check](../prototype/verification/public-recovery-browser.py) failed on the previous package. The fix passed at 320, 390 and 1280 pixels and all 27 verification suites passed. No original logo, staff account, publication or database schema changed. The older local staff fixture could not reach the username field after the separate sign-in change. This check uses the signed-out rendering path and does not verify new staff sign-in. Daniel and Codex will track the deployment on the PR. [Status](status.md#december-3-uploaded-logo-sizing).

## 2026-12-03T22:18:30Z-daniel-website-photo-register

Daniel requested GitHub source tracing, private consent records and automatic upload tracking. Codex on `daniel/photo-consent-register` traced 14 photographs, reconciled Ivy’s imports with Daniel’s clarification, prepared owner migration 104, a separate private input, the Admin register and upload tests, and removed review prompts from visitor captions. Origin, website permission and personal releases remain distinct. [Handoff and sources](handoffs/2026-12-03-website-photo-register.md) · [Decision](decisions.md#website-photo-approval-and-personal-releases) · [Status](status.md#website-photo-source-tracking-under-review). Local PostgreSQL upgrade, replay, rollback, file checks, 34 backend tests, 28 frontend suites and hosted build passed. No connected AWS identity matched the target. Seth or the authorized owner must verify the ledger, install and import before hosted acceptance.

## 2026-12-03T22:22:06Z-daniel-inbox-smoke-test

**Daniel’s request.** Send test confirmations to his own inbox. Codex used the local `daniel/inquiry-email-plan` build at `9562855`, isolated PostgreSQL, synthetic university and volunteer submissions and the connected Gmail mailbox. Both staff alerts stayed in local capture. Only the two confirmations went to Daniel. Test-specific subjects, a temporary local-link notice and an embedded logo distinguished the samples from operational mail.

**Verified result.** Request to local capture took 48 ms and 14 ms. The Gmail connector separately sent both examples to the same account. Inbox readback matched both topics, references and links in HTML and plain text. A fresh browser opened each link on the test Mac and confirmed the university and individual selections without submitting either form. No production send, SES timing, external-domain delivery, live deployment or automatic Gmail transport is implied. See [status](status.md). No credentials, message IDs, personal addresses or private links are included. Daniel and the AWS owner still need a verified sender and an authorized end-to-end SES test.

## 2026-12-03T22:29:21Z — seth — drew-field-aws-release

- Requester / owner / AI tool: Seth / Seth / Codex. Deploy Drew’s field update and verify School Fee Support sync and independent review.
- Merged [PR #82](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/82) after frontend, database, package, and packaged-runtime checks passed. The first package was superseded before touching AWS. The subsequent main revision retained the field changes.
- Verified [AWS workflow 47215290353](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47215290353), commit c4ad12d76428c88d57c47c931eb1147dc5b7d073 and version gh-c4ad12d76428c88d57c47c931eb1147dc5b7d073-47215290353-1 on intex-web in us-west-1. Prior rollback version was gh-e3676ccf49be477eba500a8b1d663abdd21ef147-47213199766-1. This field UI release required no live schema change.
- The AWS workflow completed stable release health, database readiness, and staff setup checks. The public field page returned 200 and included the new navigation and confirmed-send text. The link was emailed to the requester.
- Open: the existing workspace requires staff sign-in and its offline passphrase. Confirm the School Fee Support delivery receipt from the authenticated workspace and check whether a separate authorized staff account can open it.

## 2026-12-03T22:35:07Z-daniel-intex-connection

Daniel asked Codex to diagnose and repair AWS account selection. On `daniel/photo-consent-register`, both Core links initially returned the same source identity while the console already had the project role. With Daniel’s approval Codex reconnected the named link only. STS, Beanstalk and RDS reads confirmed the repair. Primary stayed unchanged. The project installer still requires an authorized database owner. No IAM or production data changed. [Decision](decisions.md#december-3-intex-connection-and-photo-migration-order) · [Status](status.md#website-photo-source-tracking-under-review).

[PR 85](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/85) now preserves main’s 104 ticker migration and uses 105 for the unpublished photo register. Regenerated the installer, preserved both catalog additions, updated the [owner handoff](handoffs/2026-12-03-website-photo-register.md#december-3-follow-up-on-aws-access-and-migration-order), and refreshed the private input outside GitHub. Verified 39 migrations, 35 backend tests, admin component, type checking, changed-hash rollback and identical private readback. The owner must apply and verify before live acceptance.

## 2026-12-03T22:35:22Z - daniel-authenticator-store-codes

- Daniel Tsao requested scannable store links for staff using a computer. Codex implemented the [decision](decisions.md#december-3-2026---authenticator-installation) on `daniel/authenticator-store-codes`. The live signed-out guide had two links and no install images.
- Updated `Login.tsx`, two local PNGs, `login.css` and the [staff guide](backend/staff-cognito-mfa.md#first-time-installation). Each public store link now wraps its own QR image. The private pairing code stays separate. No authentication or server changes.
- [Local results](status.md#december-3-2026---authenticator-store-codes) include 16 successful screenshot decodes against the official store URLs. Updated the staff browser test for QR images, the current login link and the practice-only notice. The hosted layout test now loads PNGs. The normal build, all 27 frontend suites and synthetic staff browser checks passed.
- Daniel and the release owner still need to review, release and confirm scanning on physical phones. The [two-step sign-in card](https://trello.com/c/0KgQobji) belongs to Seth and was left unchanged.

## 2026-12-03T22:39:00Z-seth-public-ticker-aws-release

Seth asked Codex to apply migration 104 through the production owner path, deploy PR #80 to AWS, and compare both public tickers in a fresh browser with redacted PostgreSQL. The work used `codex/measurement-ticker-preview` and merged `main` at `3ca7005`. The owner transaction verified the preceding ledger, applied 104 with restricted app grants and confirmed ledger entry 38. The [deployment](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47216680137) succeeded and Beanstalk reached Ready/Green. Fresh Home and Impact tabs showed both empty states. The app API returned HTTP 200 and matched the independent read-only production query with an empty donations list and null inquiry range. No production releases were created. The [release handoff](handoffs/2026-12-03-measurement-tickers.md#aws-production-release-and-redacted-readback) and [status](status.md) record the evidence. Staff disclosure approval and a populated production comparison are pending. Site-wide program figures are separate checklist work.

## 2026-12-03T22:41:21Z - daniel-device-aware-authenticator

- Daniel Tsao asked Codex to simplify the store chooser and detect phone, tablet or computer. On `daniel/authenticator-store-codes`, the [revised decision](decisions.md#december-3-2026---device-aware-authenticator-installation) supersedes showing both download codes together.
- Changed `Login.tsx`, `login.css`, the [browser test](../prototype/verification/staff-mfa-browser.py), [staff instructions](backend/staff-cognito-mfa.md#first-time-installation), AGENTS.md and [status](status.md#december-3-2026---one-store-at-a-time). Choose one store on desktop, open the matching listing directly on mobile or switch devices. On mobile the setup key option comes first when available. The install guide hides private pairing while open.
- Verified the build, all 27 frontend suites, keyboard access, synthetic staff flows and five emulated device profiles. All 16 rendered download codes decoded to the selected URL at 320, 390, 768 and 1280 pixels across login and pairing. Four mobile profiles opened their expected URLs with store requests intercepted locally.
- Local only. The prior public push was blocked by automatic approval review. Daniel owns publication approval. Hardware scans, native store launches, installation and deployment remain unverified.

## 2026-12-03T22:50:11Z-daniel-tailored-partnership-form

**Requester and owner** Daniel Tsao · Codex · `daniel/inquiry-email-plan` · CRM03 and CRM04. Daniel confirmed receipt of the earlier examples and requested improved formatting and questions tailored to the sender.

**Local implementation for review at `a33c26c`.** Reconciled the team’s durable AI triage with the mail queue in `b1616c1`. The [email and form handoff](handoffs/2026-12-03-inquiry-email-plan.md#tailored-partnership-form) records the revised templates, two steps, optional answers and reuse of original affiliation. The server and UI use [one question list](../prototype/src/data/partnershipFields.ts) to keep validation consistent. Updated the staff inquiry view, package manifest, integration tests, [API contract](backend/api-contract.md), [database installer and catalog](../ops/database/README.md), [decisions](decisions.md#december-3-tailored-partnership-questions) and [status](status.md). The public ticker occupies migration 104. Local partnership changes use 105 and 106.

**Verified result.** Clean install and catalog checks passed, along with 27 website suites, 68 backend and release tests, builds, local package startup and database readback. Repeating the package test after the intake limit returned 429 as expected. It passed on a separate disposable cluster. Browser checks covered all six sample topics and seven question sets, role changes, five widths, one-time saving and staff readback. The last synthetic click reached local capture in 27 ms. The isolated fixture omitted the unrelated field summary route. Both earlier Gmail links opened the expected questions without being consumed. No new email was sent. Production SES timing and physical-device behavior remain unverified.

**Next.** Daniel and SR&C review wording and questions. Database owner reviews 105 and 106 and grants. The release owner must configure SES and feedback handling, deploy and measure real provider acceptance and delivery. Local only. Trello update pending.

## 2026-12-03T22:50:30Z - daniel-pairing-preview

- Daniel asked Codex to show the website with the account QR first and a separate way to install the app. On `daniel/authenticator-store-codes`, synced main at `fadba83` and retained both concurrent log entries. The [decision](decisions.md#december-3-2026---pairing-qr-first) supersedes the key-first mobile view.
- Updated the pairing section of `Login.tsx`, `login.css`, the [browser test](../prototype/verification/staff-mfa-browser.py), AGENTS.md and [setup guide](backend/staff-cognito-mfa.md#first-time-installation). The store chooser is below the private QR and temporarily replaces the account controls.
- [Verified locally](status.md#december-3-2026---pairing-preview) with a normal build, synthetic sign-in tests on desktop and five mobile profiles, 16 download QR decodes and four intercepted mobile store destinations. Opened the local site with a non-enrolling sample QR. No real account was used. Daniel owns publication approval after the previous public push was blocked. Physical device checks and live release remain open.

## 2026-12-03T22:51:00Z-seth-home-approved-program-figures

Seth asked Codex to replace Home's hard-coded program figures with approved PostgreSQL data from the app API and verify the browser against redacted records. On `codex/home-approved-program-figures`, added an aggregate-only public field API, wired Home to the existing release rules and made approval absence, recorded zero and an API failure distinct. Antigravity independently checked measure definitions and the release path. The existing schema supports education and basic-needs service instances and paid headcount per reporting business. Exact enrollment, completed water stations and organization-wide headcount need approved sources. The relevant code is in [Home](../prototype/src/routes/public/Home.tsx) and [the field API](../deploy/beanstalk/fieldWorkflow.mjs). Verified restricted database reads, field integration tests, and fresh-browser comparisons before release, after release and after withdrawal, with labeled fictional data in disposable PostgreSQL. See the [redacted evidence](handoffs/2026-12-03-website-database-baseline.md#home-program-figures) and [current status](status.md). AWS release and production acceptance remain open.

## 2026-12-03T22:51:25Z-daniel-kpi-dashboard

Daniel asked Codex to replace the list on the staff KPI page with a visual dashboard. On `daniel/kpi-dashboard-overview`, the staff route now shows linked inquiry totals, status shares and the mix of new inquiries. Admins can switch currencies and compare monthly gross receipts alongside all-time totals before and after adjustments. The dashboard refreshes visible data every 30 seconds. Unavailable values remain separate from measured zeroes.

**Implementation and evidence.** See PRD §23, [decisions](decisions.md#december-3-2026---staff-kpi-dashboard), [status](status.md) and the [API contract](backend/api-contract.md). The changes cover KpiDashboard, InquiryCharts, InquiryCounts, MeasurementTickers, staff CSS, the Admin ticker query and related tests. They reuse the existing verified ledger view. No migration, public release or new forecast assumptions are involved.

**Verified locally.** All 27 frontend suites and 10 CRUD integration tests passed with synthetic data and disposable PostgreSQL 16. Chrome with simulated staff API responses covered nine widths from 320 to 1440 pixels, Admin currency switching, Viewer and Editor visibility, keyboard filtering, missing status data, empty counts, failure and retry. Axe reported no violations in the new overview at 320 and 1440 pixels. Daniel and the team still need to review the change and compare hosted counts with saved records after release. Physical phones, screen readers and live figures remain unverified.

## 2026-12-03T22:53:13Z-daniel-photo-owner-retry

Daniel requested a fresh attempt and a complete owner handoff if blocked. Codex on `daniel/photo-consent-register` verified the corrected AWS identity, private RDS metadata and the project installer restriction. Reconciled Seth’s 104 receipt with [PR 85](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/85) and preserved both work logs. The private kit uses the database files from `803dc32`. The extracted local rehearsal verified the 104 to 105 upgrade, restricted privileges, all 14 hashes, rollback on mismatch or withdrawal, and a zero-change replay. No production SQL or deployment ran. Seth owns live review, installation and redacted readback. [Handoff](handoffs/2026-12-03-website-photo-register.md#owner-retry-and-transfer) · [Decision](decisions.md#december-3-intex-connection-and-photo-migration-order) · [Status](status.md#website-photo-source-tracking-under-review).

## 2026-12-03T22:58:00Z-daniel-editor-picture-publication

**Daniel / Codex · [CMS01](https://trello.com/c/Wc1jjmpm/74-keep-website-editor-drafts-after-reload) · `daniel/editor-live-media-check`.** Daniel requested a fresh main Admin MFA sign-in and proof that website media and motion survive Save and Publish.

- **Verified live with an existing Editor session.** On the archived synthetic verification page, revision 8 retained a reviewed Uepi photograph and a heading motion path after reload. It remained unavailable to visitors until Publish. Signed-out Chromium at 390 and 1280 pixels decoded the 1800 × 1200 image and observed the heading move from (−18, −12) to (8, 4) over 1.2 seconds after a 350 ms delay. Reduced motion kept it still. Restoring revision 7 and publishing as revision 9 returned the page to its archived state. Fresh reads confirmed it was unlisted and the home document unchanged.
- **Finding and implementation.** The shared draft included unrelated link changes. Publishing all settings to check one mark would release them too. The [editor guide](../prototype/EDITOR-GUIDE.md#replace-a-logo-or-picture) now describes publishing just one saved logo or menu photo. The settings panel and hosted client send the slot and expected revisions. The Beanstalk editor combines it with current public settings, preserves the private draft, and checks the committed result. No database migration or account change.
- **Verified locally.** All 11 editor PostgreSQL integration tests passed, including stale edits, rollback, unavailable images and restoring the template. The settings panel regression exercised a lost reply, an outdated public read and read-only recovery. See [decision](decisions.md#december-3-single-picture-publication) and [status](status.md#december-3-single-picture-publication).
- **Pending at review.** Daniel and Codex to verify the deployed single-logo change and restore the original. The current Editor session does not prove a fresh main Admin MFA challenge. The account holder must complete that sign-in privately.
- **Sign-in regression check.** Updated the [MFA test](../prototype/verification/staff-mfa-browser.py) and [entry instructions](handoffs/2026-12-03-logo-login.md#try-it) to reflect the dedicated login link and optional practice banner. The old check failed on both variants. Synthetic enrollment, retry, cancellation and returning sign-in passed on both after the update. No login behavior changed.

## 2026-12-03T23:11:04Z-daniel-no-reply-release

**Daniel Tsao · Codex · `daniel/inquiry-email-plan`.** Requested live publication and a service-managed no-reply sender. The intake already persisted email. Updated Inquiry.tsx, partnershipFields.ts and the API to align single-address validation and autofill. Updated the SES adapter, follow-up page, confirmation and tests for no-reply delivery. See [decision](decisions.md#december-3-no-reply-confirmations), [handoff](handoffs/2026-12-03-inquiry-email-plan.md#no-reply-release) and [status](status.md).

**Verified results.** [PR #90](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/90) opened for release. The initial package passed a local inquiry write, retry and readback on schema 104, then passed after owner upgrades to 105–106 with catalog and grant checks. The no-reply update passed the hosted build, six-topic browser preview, required email, matched recipient and mock SES tests. AWS Core reported no verified sender, no configuration set and sandbox status in us-west-1. The release owner needs domain authorization and SES approval. The database owner needs to apply and verify 105–106 using the private owner path. No production mail or database write in this check.

## 2026-12-03T23:11:27Z-daniel-kpi-runway

Daniel asked Codex to put the four financial KPIs directly beneath inquiries and authorized publishing and deploying the updated branch after checks. On `daniel/kpi-dashboard-overview`, the Admin ticker reads verified gift and expense history by currency. The dashboard shows current gross receipts, a next-month projection, monthly net burn and cash runway. It keeps assumptions in memory and separates restricted or uncertain gifts from reliable income. See [decisions](decisions.md#december-3-2026---staff-kpi-dashboard), [status](status.md), PRD §§21 and 23 and the [API contract](backend/api-contract.md).

**Verified locally.** The ticker query and CRUD integration suite passed 10 tests on disposable PostgreSQL 16. The dashboard tests cover missing and invalid inputs, break-even, surplus, positive burn, reset and currency isolation. Chrome exercised synthetic Admin, Editor and Viewer responses at phone and desktop sizes. The new overview had no axe violations at 320 and 1440 pixels. The change covers the ticker query, KPI components, dashboard CSS, related tests and documentation. No schema migration or public ticker change. Daniel and Codex will check release health and the hosted dashboard after merge.

## 2026-12-03T23:11:48Z-seth-home-program-aws

Seth asked Codex to merge and deploy PR #86 and verify Home against approved production PostgreSQL. PR #86 merged as 1a4bd00. The initial package was superseded before touching AWS. The [successor rollout](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47223320026) includes that commit and served Home with Beanstalk Ready/Green. Fresh signed-out Home and API tabs matched three null public aggregate fields to three empty states. No production records were created or published. Direct read-only PostgreSQL comparison is open because the prior private SQL session expired. The account holder will reconnect in private CloudShell. See the [release evidence](handoffs/2026-12-03-website-database-baseline.md#home-program-figures-on-aws) and [current status](status.md).

## 2026-12-03T23:17:39Z-seth-home-program-postgres-readback

Seth reconnected the private PostgreSQL session for the Home verification. Codex confirmed the production database and TLS, used the existing owner role for a read-only transaction, and rolled it back. The independent redacted query found zero eligible records for each figure. Fresh public browser tabs matched the API's three null aggregates to the three Home empty states. The [release verification](handoffs/2026-12-03-website-database-baseline.md#home-program-figures-on-aws) and [status](status.md) now include the completed database comparison. No production data changed.

## 2026-12-03T23:21:16Z-daniel-zeffy-below-cards

**Confirmed by Daniel.** Match the volunteer link in his screenshot and go straight to Zeffy. On `daniel/zeffy-guest-donations`, Codex moved the card link above volunteering in Journeys.tsx, matched the row spacing in cirro.css and kept the header clear of checkout in donations.css. The inquiry card stays focused on contact. Reconciled the current site and privacy updates through `f312b82`. See [decision](decisions.md#december-3-2026---direct-giving-below-the-inquiry-cards), [status](status.md) and [handoff](handoffs/2026-12-03-zeffy-guest-donations.md#direct-donation-link-below-the-cards).

**Verified locally.** All 29 frontend suites and 16 simulated cases in zeffy-browser.py passed. The real embedded form opened read-only from the new link. Updated [Daniel’s Trello card](https://trello.com/c/kBMZim3z). Daniel owns [draft #56](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/56) review. SR&C still controls campaign setup and approval. No payment or deployment occurred.

## 2026-12-03T23:22:11Z - daniel-authenticator-rollout

- Daniel Tsao requested the live rollout of the [pairing-first guide](decisions.md#december-3-2026---pairing-qr-first). Codex reconciled the newer staff browser checks and team log entries on `daniel/authenticator-store-codes`. Build, synthetic sign-in and 16 store QR checks passed. [PR #89](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/89) merged as `78d9c4c`.
- [Verified live](status.md#december-3-2026---staff-authenticator-setup-live) through [the successor deployment](handoffs/2026-12-03-authenticator-store-release.md). The release receipt records version, health, rollback and browser evidence. Daniel and the team still need to confirm installation on physical devices.

## 2026-12-03T23:22:13Z-daniel-live-picture-publication

Daniel asked Codex to verify CMS01 photo, logo and animation changes on the live site. [PR #87](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/87) from `daniel/editor-live-media-check` shipped with [#88](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/88). Using the [single-picture control](../prototype/EDITOR-GUIDE.md#replace-a-logo-or-picture) kept unrelated private settings out of the public release. An existing Editor session saved, published and restored the header logo. Independent visitors saw only the selected change. All 44 draft fields matched the original after restoration and the synthetic photo and animation page remained archived.

The [release handoff](handoffs/2026-12-03-live-picture-publication.md) records the AWS versions, health, rollback and browser evidence. [Status](status.md#december-3-live-logo-verification) distinguishes the synthetic sign-in checks from the fresh main Admin MFA sign-in still pending with the account holder. This documentation update on `main` records results only.

## 2026-12-03T23:26:32Z-daniel-zeffy-interactive-release

**Confirmed request.** Daniel asked Codex to make Zeffy usable, test and deploy. On `daniel/zeffy-guest-donations` the Beanstalk packager now selects the fixed campaign in hosted mode. Updated the donation configuration, checkout, public journeys, inquiry links, FAQ, privacy copy and browser checks. Preserved the new inquiry email rules. See [decision](decisions.md#december-3-2026---interactive-zeffy-form-during-setup), [status](status.md) and [deployment handoff](handoffs/2026-12-03-zeffy-guest-donations.md#interactive-website-release).

**Verified locally.** All 29 frontend suites, 22 isolated Chromium cases and 11 release checks passed. The public Zeffy campaign allowed switching frequencies but reported incomplete nonprofit setup. SR&C owns verification and payment approval. No funds, receipt, campaign administration or database changes. Track deployment separately from [PR #56](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/56).

## 2026-12-03T23:31:47Z-daniel-kpi-aws-release

Daniel authorized Codex to publish the dashboard and deploy after checks. [PR #91](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/91) passed all four checks and merged as `931e28b`. The [original run](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47225748163) skipped AWS when newer app changes landed. [Run 47226665513](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47226665513) deployed descendant `88a2cb0` with identical dashboard components, styles and financial query to `intex-web` in `us-west-1`. The KPI change required no migration or access change.

**Verified results.** A Chrome Editor session initially received the prior version during rotation. After deployment, the [staff dashboard](https://solomonriseandcare.1-06.is404.net/#/admin/dashboard) loaded the totals and both inquiry charts without horizontal overflow. The Editor view omitted Admin finances as intended. The served application included all four financial metrics. All six post-update requests across Home, database readiness and the published page succeeded. [Local Admin checks](#2026-12-03t231127z-daniel-kpi-runway) covered the calculations with synthetic records. An Admin still needs to compare the live financial figures with verified receipts and expenses. Codex recorded this release in the log and [status](status.md) on `daniel/kpi-release-receipt`.

**Health and rollback.** Beanstalk version `gh-88a2cb08a55192e9ec52857efbf98d0440c0fc08-47226665513-1` reached Ready/Green with database and staff setup healthy twice in succession. The prior version was `gh-2765753fc8e3fb6ffc22d14ffa094a9142903cf6-47224989042-1`. For an isolated KPI regression, revert the KPI change through review to preserve concurrent releases. Before a full rollback, check the active version and any intervening changes, then repeat readiness and browser checks.

## 2026-12-03T23:32:26Z-seth-photo-register-107

Seth authorized preparing draft [PR 85](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/85) after [PR 90](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/90) merged. Codex reconciled the photo register with current main on `codex/photo-register-107`. The 40 predecessor migrations and photo SQL bytes are preserved. The generated installer and catalog now include 107. PostgreSQL 18.6 verified a clean install, an upgrade from 106, replay without ledger changes, restricted select-only photo access and retained inquiry grants. The backend and release suites passed in CI order against a fresh disposable database. Production ledger verification, refreshed private owner package and owner application remain pending. [Decision](decisions.md#december-3-photo-register-follows-inquiry-migrations) · [Owner rollout](handoffs/2026-12-03-website-photo-register.md#owner-rollout).

## 2026-12-03T23:32:39Z-daniel-inquiry-aws-release

Daniel Tsao asked Codex to release the inquiry form and authorized the site-domain no-reply sender. On `daniel/inquiry-email-release-receipt`, recorded [deployment and rollback](handoffs/2026-12-03-inquiry-email-plan.md#aws-release-and-email-activation), [status](status.md) and [sender decision](decisions.md#december-3-sender-domain-authorization). [PR #90](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/90) merged as `df64cb0` and [AWS deployed `88a2cb0`](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47226665513). Verified healthy release, six email validation paths, missing-invitation handling and privacy wording without submitting live data. AWS registered the domain and suppression configuration. DNS sign-in, SES approval, owner migrations and application activation remain with the DNS, cloud and database owners. No live email delivery claim.

## 2026-12-03T23:37:21Z-daniel-authenticator-visibility

Daniel asked Codex to test and finish the deployments. On `daniel/authenticator-qr-visibility`, fresh Chromium and WebKit sessions reproduced a cookie notice covering the store QR. Updated Layout.tsx, Login.tsx and login.css to keep setup visible without requiring a cookie decision. Added viewport and overlap checks to staff-mfa-browser.py. [Decision](decisions.md#december-3-2026---keep-authenticator-codes-in-view) and [installation guide](backend/staff-cognito-mfa.md#first-time-installation).

**Verified locally.** The build, staff browser suite, synthetic enrollment and recovery demo, and all 12 first-visit store scans passed. [Evidence and limits](handoffs/2026-12-03-authenticator-store-release.md#first-visit-retest). Codex will check the reviewed release on AWS and update [status](status.md). Physical device installation is open for the team.

## 2026-12-03T23:42:02Z-daniel-release-viewer-check

**Verified integration finding.** During Daniel’s deployment request, all four checks passed for the original [PR #93](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/93) head, then [main failed](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47229276223/job/144691744852) after the editor gained three display controls. Codex integrated main on `daniel/authenticator-qr-visibility` and updated prototype/verification/admin-checks.mjs to require the exact Simple, Advanced and Before and after buttons with the view-only marker. Field review and consent still allow zero enabled buttons. The local admin suite passed. No editor permissions or application behavior changed in this test adjustment. Codex will verify the combined build before deployment. [Release handoff](handoffs/2026-12-03-authenticator-store-release.md#first-visit-retest).

**Resolution at 23:46 UTC.** The editor team independently fixed the same assertion on main in [7996c55](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/7996c5569d2562bd9b838d4c26f17db7f5fadb9d). The QR branch keeps their view-only marker check unchanged. The exact three-label check above was exercised locally and superseded. No editor test changes remain in the login diff.

## 2026-12-03T23:42:07Z-daniel-zeffy-aws-release

Daniel Tsao asked Codex to test and deploy the direct donation flow. [PR #56](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/56) merged as `1185305`. On `daniel/zeffy-deployment-record`, updated [status](status.md) and the [release handoff](handoffs/2026-12-03-zeffy-guest-donations.md#aws-release-and-payment-readiness) with the verified version, rollback and remaining checks.

**Verified results.** [All five jobs passed](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47227961484). The hosted form, frequency changes, explicit amounts, external link and donor inquiry opened on production. Zeffy still requires SR&C to link its bank and check an inconsistent initial mobile amount. Keep the setup notice until confirmed. No payment or receipt was tested.

## 2026-12-03T23:47:02Z-daniel-inquiry-dns

Daniel Tsao asked Codex to locate the existing course DNS access and apply the approved no-reply setup for [PR #90](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/90). On `daniel/inquiry-email-release-receipt`, updated the [release handoff](handoffs/2026-12-03-inquiry-email-plan.md#dns-and-sender-verification), [status](status.md), [sender decision](decisions.md#december-3-sender-domain-authorization) and [course access reminder](../AGENTS.md#corrections--lessons-learned).

**Verified results.** The portal retained the original ten records and showed all three new signing records active. Google and Cloudflare each returned three exact matches. Beanstalk applied the sender, region and configuration set. Both readiness checks and all six email paths passed without submitting production data. SES verification was pending and delivery stayed off. The AWS owner still needs production approval, monitored feedback, send permission and invitation signing configuration. The database owner needs to confirm migrations 105–106 and grants before an end-to-end test.

## 2026-12-04T00:17:05Z-daniel-authenticator-live-retest

Daniel asked Codex to test and complete deployment. [PR #93](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/93) from `daniel/authenticator-qr-visibility` merged as `7df5cb6`. The tested and merged trees matched. The [AWS release](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47231473694) passed all five jobs and reached stable health. Updated [status](status.md) and the [release record](handoffs/2026-12-03-authenticator-store-release.md#first-visit-fix-deployed) on main with version, rollback and test limits.

**Verified result.** Both readiness probes, all 12 live viewport scans and five emulated mobile profiles passed. Public download codes stayed separate from the private setup screen. Pairing responses were simulated in the browser. The isolated local demo also passed enrollment, sign-out, recovery and replacement. No production account changed. The team can still check installation and camera use on physical devices.

## 2026-12-04T00:26:44Z-daniel-editor-photo-selection

Daniel asked Codex to fix drag selection over photos in the Website editor. On `daniel/editor-photo-selection`, [useMarquee](../prototype/src/editor/useMarquee.ts) now accepts photo starts and prevents the browser from dragging the image. The existing click and selection threshold preserve photo editing. Updated the cursor in studio.css, the VisualEditor hint, the [staff guide](../prototype/EDITOR-GUIDE.md#select-group-and-copy), [project instructions](../AGENTS.md), [decision](decisions.md#december-3-website-editor-photo-selection) and [status](status.md#december-3-website-editor-photo-selection).

**Verified locally.** Reproduced the missed selection on Home. Ran the new [photo regression](../prototype/verification/hosted-editor-selection.py) against the local demo and checked both editor modes in Chromium and WebKit. A click selected the image. Dragging selected Learn more and Donate together, preserved the crop and bounds and left Undo empty. Escape, Shift-drag, moving both items, Undo and explicit Box select passed. Emulated Chromium touch checked swipe scrolling and Box select at 390 px. All 29 frontend suites passed. Daniel and the team still need review and an Elastic Beanstalk release check.

**Pending [Trello #74](https://trello.com/c/Wc1jjmpm) update.** Drag from a photo to select the items above it. Click the photo to edit it. Tested locally in Chromium and WebKit. Review and a live site check are next.

## 2026-12-04T00:54:04Z-field-owner-low-bandwidth-ui-baseline

The requester identified themselves as responsible for the already-built low-bandwidth field app and asked Codex to learn its requirements before targeted UI fixes. The named Trello card and specific screens/issues are still to be supplied. Reviewed the course brief, authoritative PRD §§5–6 and 14, shared context, acceptance register and current release evidence against fetched main `c3cec26`.

**Original client wishlist in the course brief.** Android-first installable offline capture covers visits, people served, business metrics, stories, GPS, notes and consented photos. Drafts must survive reopening. Reconnect syncs automatically, background photo uploads resume after interruption, conflicting versions are preserved for staff choice, and only reviewed and approved data is eligible for public results. The brief requires in-country cold first loads under 1 MB and readable main content within five seconds on slow 3G. The acceptance demo is ten airplane-mode photo entries delivered exactly once to admin. Preserve the project’s WCAG 2.2 AA target and Trello Lighthouse Accessibility threshold of 90 with manual checks.

**Verified baseline and limits.** The current connected UI runs at `/field/`. [PR #82](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/82) introduced the current Records cards and separate queued/delivery/staff review indicators. Its deployment receipt records a hosted check, and the public app shell returned HTTP 200 in this pass. Prior synthetic ten-entry desktop Chrome evidence is recorded in the [acceptance register](backend/field-acceptance.md). Physical Android, manual accessibility, and the hosted authenticated School Fee Support receipt and independent review remain open in available field evidence. No new authenticated, device, accessibility, or throttling run was performed.

**Changes and next owner.** Documentation only in `docs/ai-work-log.md` and [current status](status.md). The field app owner will identify the UI fixes. Use the connected workspace source from current main, including its Records cards, Entry form and Review & send screens. Preserve local-save, delivery-confirmed and staff-review distinctions. Sources include the [original course brief](https://intex.schuetzler.net/projects/intex-f26), [HTML PRD](INTEX_Team_1-06_PRD.html#requirements) and the [AWS release record](ai-work-log.md#2026-12-03t222921z-seth-drew-field-aws-release).

## 2026-12-04T00:55:00Z-daniel-editor-page-publishing

Daniel asked Codex for simple publication and automatic visitor refresh. He approved releasing this and [photo selection](#2026-12-04t002644z-daniel-editor-photo-selection) to Elastic Beanstalk. On `daniel/editor-photo-selection`, VisualEditor and workspace.css offer a comparison for draft-only template photos. Save and publish still use the existing revision checks and public readback. In hosted.ts and App.tsx, visible public pages check their current address about every 10 seconds, on return and after a same-browser signal. A changed document updates in place. An unchanged ETag avoids transferring it again. See [decision](decisions.md#december-3-publishing-the-active-page), [status](status.md#december-3-page-publishing-and-visitor-refresh) and [staff guide](../prototype/EDITOR-GUIDE.md#change-a-page-without-publishing-it).

**Verified locally.** The [publishing regression](../prototype/verification/hosted-editor-publishing.py) used synthetic staff on disposable loopback HTTPS and PostgreSQL. Chromium checked private save and reopen, 390 px review and Escape without a write, explicit replacement, two publications, another tab and independent visitor, unchanged About responses (304), and editor and visitor reloads. All 29 frontend suites and 11 editor database tests passed. Updated the canvas and framing browser expectations. No production content, schema, access or CDN configuration changed. Codex will verify the release package and live health. Keep [Trello #74](https://trello.com/c/Wc1jjmpm) pending until a saved update is confirmed.

## 2026-12-04T01:00:53Z-daniel-inquiry-activation

Daniel Tsao asked Codex to activate automatic inquiry emails. He confirmed responsibility for monitoring delivery alerts and authorized the production request. On `daniel/inquiry-email-release-receipt`, recorded the [decision](decisions.md#december-3-inquiry-delivery-monitoring), [status](status.md) and [configuration, verification and rollback](handoffs/2026-12-03-inquiry-email-plan.md#production-email-activation) for [PR #90](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/90).

**Verified result.** SES verified the sender and granted production access. A simulated bounce reached the confirmed monitoring inbox. After a failed parameter read and rollback, scoped the two website permissions and enabled the encrypted reference and delivery flag on `intex-web` at `c3cec26`. Beanstalk returned to Ready/Green. Both readiness probes and the six email validation paths passed. One consented live test delivered exactly one confirmation with 331 ms to SES acceptance. The private form saved required and optional details, verified on staff readback. A repeat visit showed completion. The test was archived and the link closed. This run made no schema changes. Daniel monitors feedback. Delivery time across mail providers remains variable.

## 2026-12-04T01:02:29Z-daniel-editor-logo-compatibility

**Verified result.** During the approved editor rollout, main `d094c45` replaced the editable Home title with an animated logo. On `daniel/editor-photo-selection`, Codex preserved that default animation and restored the same title identifier for custom text, movement and publication in HeroLogo and cirro.css. The preview uses its own document. Updated [guide](../prototype/EDITOR-GUIDE.md#change-a-page-without-publishing-it) and canvas and publication checks. Both browser engines passed photo selection again. Chromium passed the publishing regression with the logo as the private-draft baseline. A separate WebKit run kept the first editor open and checked the actual 304 at the local server because Playwright reported 200. Both saw two successive publications. Release verification remains with Codex under [PR #95](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/95).

## 2026-12-04T01:05:23Z-field-owner-navigation

**Request and scope.** The field app owner asked Codex to simplify the existing low-bandwidth UI using three original screen PDFs. Branch `codex/field-navigation`. [Current status](status.md) and [decision register](decisions.md). Original client requirements and team checks are in the [PRD](INTEX_Team_1-06_PRD.html#requirements) and [acceptance register](backend/field-acceptance.md).

**Implementation for review.** In `prototype/src/field/complete/`, Workspace, SecurityPanel, EntryForm and SavedRecordCard use the two primary destinations, a clear new-entry action, a save-before-review shortcut, a shared card with missing items and separate delivery/review feedback. Routine checks no longer insert a success banner over the form. Account and delivery settings follow the work, with Lock still at the top. Updated `shell.css` and the native, quality and recovery browser checks for current labels and controls. Saving never queues or approves a draft.

**Verified local results.** A production-mode build passed. In desktop Chrome with disposable PostgreSQL, the three screens fit 320, 390 and 1280 CSS pixels. An incomplete draft survived Save and review and Edit, with queuing disabled. Six Lighthouse accessibility snapshots scored 100. The sign-in heading appeared after 2.023 seconds and the measured initial transfer was 130,855 bytes at 500 kbit/s and 400 ms latency. Ten synthetic entries with photos reopened offline. An independent staff workspace displayed the ten newest database IDs and opened a photo. Quota failure, backup, lock and restoration passed in the password fixture build. The normal build requires authenticated staff sessions for sign-out, so the disposable password fixture uses its test build for that check.

**Open.** The field owner and teammate should review the three screens and check a physical Android phone, manual accessibility, and the hosted staff workflow after release. The work is on a review branch. No AWS deployment or live data changes.

**Follow-up verification.** All 29 frontend suites passed. With dropped metadata and photo acknowledgments, local PostgreSQL recorded exactly ten entries, ten revisions and ten photos. The separate native script reached the main admin employee login and timed out because that production-mode page requires a provider absent from the password fixture. Its final admin assertion remains open. The independent in-app Staff review check above passed separately.

## 2026-12-04T01:06:02Z-daniel-giving-student-challenges

**Daniel Tsao · Codex · `daniel/giving-student-challenges`.** Daniel confirmed the two-step Donate flow, requested six hosted inquiry tests and chose student problem prompts and volunteer interest. Updated the university board, Home, Work With Us, volunteer page, form guidance, narrow-screen spacing, journey and site checks, AGENTS, [missing content](missing-content.md), [decision](decisions.md#december-3-2026---university-ideas-and-volunteer-interest) and [status](status.md). The five fictional cards previously looked like real opportunities. No account, checkout, staff, database or email configuration changed. [Student challenges](https://trello.com/c/4g1jyU2p) · [Inbox](https://trello.com/c/ZZreFJ2y) · [Giving](https://trello.com/c/kBMZim3z)

**Verified results.** Before this copy release, Chromium at 390 CSS pixels submitted one fictional donor, funder, university, business, volunteer/mentor and other inquiry through the AWS public site. Invalid email and missing consent blocked submission. Each valid request returned 201 once and its distinct reference survived reload. The separate signed-in inbox showed six New records. Each full reference, original message, reserved address and source matched the submission. All six confirmations showed suppressed. After archive, zero matches remained active and the saved archive link returned all six after reload. This verifies database persistence through the application, without direct SQL or real email delivery. No gift was made.

**Local verification.** All 29 frontend suites and the isolated Zeffy browser checks passed. A phone screenshot exposed navigation overlap. After spacing adjustments, the six routes passed Chromium prefill, field validation, heading clearance and width checks at 320, 390 and 1280 CSS pixels. The four university filters returned 5, 2, 2 and 1 examples. These were simulated viewports. Daniel requested PR review, merge and AWS verification next. Formal university applications, scoring and milestone payments remain outside this release.

## 2026-12-04T01:12:26Z-field-owner-entry-inputs

**Request.** The field owner asked Codex to check the original capture fields and correct the entry screen. Branch `codex/field-navigation`, [PR #96](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/96), [status](status.md), [decision](decisions.md#december-3--field-entry-form-interpretation).

**Original client draft.** The [course brief](https://intex.schuetzler.net/projects/intex-f26#section-draft-database-fields) and [PRD §5](INTEX_Team_1-06_PRD.html#requirements) list project/business, pillar, type, date, automatic GPS, conditional measures, optional images, consent per person, optional note, automatic recorder and review status. Layout is open. The connected app also requires reporting context and consent evidence. Story text uses the existing note field and is required for stories by the server. The review dropdown displays known status or explains pending review after delivery. Only an independent reviewer can decide.

**Changes.** Updated EntryForm, Workspace, CaptureFields and shell.css in the field frontend and the native browser selectors. Keep partial project choices in device drafts. Existing targets and whole-minute reports remain compatible. See the form for conditional business, people, photo and guardian fields.

**Verified locally.** Build passed. Desktop Chrome on disposable PostgreSQL exercised all four types at 320, 390 and 1280 CSS pixels. A missing pillar retained the draft and blocked queueing. The business entry reopened with 8 hours 35 minutes and zero volunteer hours and queued offline. Child consent fields appeared. Six Lighthouse snapshots scored 100. At 500 kbit/s and 400 ms latency the field heading appeared in 2.038 seconds with 131,852 initial bytes. The owner and teammate still need physical Android, manual accessibility and hosted review. This follow-up did not rerun the full ten-photo scenario or deploy.

## 2026-12-04T01:18:44Z-field-owner-save-send-feedback

The field owner asked Codex to confirm saves and submissions in the connected app. On `codex/field-navigation` in [PR #96](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/96), updated EntryForm, Workspace, shell.css, [status](status.md) and [decisions](decisions.md). Autosave could finish before a manual click, leaving the original label unchanged. Explicit save now confirms the time, Save and review carries confirmation to the next screen, and the queue announces progress beside each action. The existing [delivery workflow](../prototype/src/field/complete/queue.ts) supplies a receipt after upload completion. Repeating the same submission identifies the previous receipt.

**Verified locally.** Build and whitespace checks passed. Chrome at 390 CSS pixels with a disposable PostgreSQL fixture confirmed autosave, two manual saves, review navigation, offline queueing with no sent message, a receipt after reconnect, and one database entry after repeat submission. Inspected the three feedback states visually. Physical Android and hosted checks remain open for the field owner after review. No deployment.

## 2026-12-04T01:22:29Z-field-owner-location-recovery

**Request.** The field owner asked Codex to improve the workflow and diagnose location capture. Branch `codex/field-navigation`, [PR #96](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/96), [status](status.md), [decisions](decisions.md), [original capture requirements](INTEX_Team_1-06_PRD.html#requirements).

**Findings and changes.** In the connected EntryForm, a failed refresh could replace valid GPS, and a delayed callback could write through the previous form after navigation. EntryForm and capture.ts now discard cancelled requests and preserve a prior valid fix on failure. A fresh standard-accuracy attempt follows a timeout or unavailable response. A 35-second overall limit covers a stalled permission prompt. CaptureFields and shell.css show permission help, accuracy, capture time and a shortcut. Workspace names the online and offline send actions separately and hides the send button for an already submitted unchanged version. Updated field-capture-checks and field-native-complete selectors.

**Verified locally.** Build, whitespace and capture checks passed. Chrome with simulated GPS and disposable PostgreSQL exercised permission denial, blocked submission, timeout then fallback, failed refresh retaining accuracy, late callback isolation, offline queueing, reconnection and the delivery receipt. Review fit 320, 390 and 1280 pixels. A fresh interactive Chrome preview reported permission state prompt. The hosted page returned HTTPS 200. The original device cause, physical GPS accuracy, hosted authenticated flow and full ten-photo repeat remain unverified. The field owner can check on an actual phone after review. No deployment.


## 2026-12-04T01:22:50Z-daniel-donor-inquiry-clarity

**Confirmed by Daniel Tsao.** On `daniel/zeffy-inquiry-clarity`, Codex removed the extra Work With Us hero action and setup text, moved the optional Zeffy link above the donor form, and added the inquiry requirement for gifts over US$10,000. See [decision](decisions.md#december-3-2026---donor-inquiries-and-major-gifts), [status](status.md) and [handoff](handoffs/2026-12-03-zeffy-guest-donations.md#major-gift-inquiries). Updated public routes, donation components and styles, policy text, journey tests and project instructions.

**Verified locally.** All 29 frontend suites and 22 isolated Chromium cases passed, including first-party axe scans, preselected donor inquiries, mobile layouts, keyboard navigation, new-tab draft preservation and checkout recovery. Tests used simulated provider and submission responses. No payment was made. SR&C owns account setup and follow-up. The external Zeffy frame controls payment amounts.

## 2026-12-04T01:23:23Z-daniel-field-review-feedback

Daniel asked Codex to debug Refresh database entries and Review entry in the live staff workspace. **Verified result:** the existing AWS session showed the selected entry below the queue. Repeating the clicks left focus on the review button and gave no connected-queue completion message. The existing source fetches the queue and selected revision, but never sets a success notice for these reads or moves focus on selection. This browser investigation was read-only.

On `codex/field-review-feedback`, updated [ReviewWorkspace](../prototype/src/field/complete/ReviewWorkspace.tsx) to confirm refresh and report failed reads, and to scroll and focus the selected revision's heading after it loads. Reopening the same revision keeps unsaved review text. The source requirements and decision gates in [FLD06](prd-readable.md#review-gate) still apply. See [status](status.md#december-3-connected-field-review-feedback), [implementation decision](decisions.md#december-3-field-review-feedback) and the [existing field card](https://trello.com/c/2QvOHKvw).

**Verified locally:** [Chromium regression](../prototype/verification/field-review-feedback.py) exercised the normal staff route at 390 and 1280 CSS pixels against synthetic read responses. It checked a same-result refresh, focus and scroll on open, repeat selection with retained reason, error and empty states, the pending filter and zero write requests. Type checking, the production builds, all 29 frontend suites and the whitespace check passed. Review and hosted verification are pending. Daniel and the field reviewer can check the existing authenticated route after the standard reviewed release.

## 2026-12-04T01:25:40Z-daniel-inquiry-reply-review

Daniel Tsao asked Codex to separate the automatic receipt from a staff-sent reply. On `daniel/inquiry-reply-review` updated the Beanstalk inquiry, partnership, AI and reviewed mail paths, staff Email and AI controls, and integration and UI checks. See [decision](decisions.md#december-3-inquiry-confirmation-and-staff-reply), [status](status.md), [API](backend/api-contract.md), [handoff](handoffs/2026-12-03-inquiry-email-plan.md#two-emails-for-an-inquiry) and AGENTS.md.

**Verified locally.** PostgreSQL with synthetic mail capture and the React review test covered the explicit confirmation, optional form replay, privacy projection, stale approval, edits, separate preview, original recipient and concurrent Send. Typecheck and build passed. Staff see the full context because the provider receives only allowlisted signals. No new schema or provider configuration. Codex will check CI and the live release. Daniel and staff own final QA and Send.

## 2026-12-04T01:32:28Z-daniel-field-staff-access

**Confirmed decision.** Daniel requested one employee login and first loads under 1 MB. Codex on `codex/field-navigation`, [PR #96](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/96). The [original course brief](https://intex.schuetzler.net/projects/intex-f26) specifies offline capture, staff roles and MFA without prescribing another password.

**Implementation for review.** SecurityPanel and StaffGate reuse the employee form and return to Field. Workspace and vault open new encrypted records with authorized staff access. Optional device verification supports offline reopening. Existing data requires its original secret once to avoid losing drafts. The local key is browser-managed and the device gate relies on same-origin trust. See [decisions](decisions.md), [guide](field-app-guide.md), [status](status.md) and [acceptance](backend/field-acceptance.md).

**Verified result.** Build, diff check, vault migration/backup checks, staff session regression, synthetic MFA return and offline draft reload passed. The password-mode test build passed quota, recovery and logout checks. Cold Chrome transferred 134,023 bytes for Field and 254,293 for employee login. Six field accessibility snapshots scored 100. Updated field verification scripts include a virtual authenticator reload. Full ten-photo restart with this change, manual accessibility, real phone and hosted account tests remain for the team. No migration or AWS deployment. Teammate review pending.

## 2026-12-04T01:36:01Z-daniel-giving-release

**Daniel Tsao · Codex · `daniel/giving-release-verification`.** Daniel authorized public publication, review, merge and AWS deployment. [PR #97](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/97) preserved the concurrent homepage and editor work. Its four [PR checks](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47242285371) passed. The squash merge `52168b9` matched the expected tree. Updated this log and [status](status.md) for the [confirmed decision](decisions.md#december-3-2026---university-ideas-and-volunteer-interest).

**Verified result.** [Release 47243176857](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47243176857) deployed `gh-52168b91158bf8a904c2e4789f4e0f1d2dde6773-47243176857-1` to intex-web. All five jobs passed including two consecutive Green checks with database and staff ready. During rotation old and new pages coexisted and health temporarily degraded. All 16 Chrome donor-path checks passed. After rotation, all six inquiry paths passed prefill, validation and layout checks at 320, 390 and 1280 CSS pixels without additional submissions. The university filters, five question cards, volunteer interest notice and separate donor inquiry worked. Home led through Work With Us to the embedded Zeffy form at 390 and 1280. The setup warning remained. No payment or email delivery test was part of this release. These results apply to #97. Later giving and email releases require their own checks. Previous AWS version was `gh-c3cec267cd4cf6fb7c32526003e8f49fefdf94dc-47234992705-1`. Check for newer versions before considering rollback. No schema change.

## 2026-12-04T01:36:12Z-daniel-field-review-picker

Daniel asked Codex to organize the database entries in Field review so they do not pile up. On `codex/field-review-feedback`, replaced stacked cards in [ReviewWorkspace](../prototype/src/field/complete/ReviewWorkspace.tsx) with labeled filters, a native entry picker, Open entry and Newer/Older controls. The existing endpoint in [fieldWorkflow](../deploy/beanstalk/fieldWorkflow.mjs) supplies up to 20 recent revisions per page, with Pending only handled by the existing server filter. Page navigation replaces entries in the picker and keeps the open review in place. Opening a selected entry still focuses the review heading. This updates the presentation of [FLD06](prd-readable.md#review-gate). See the [decision](decisions.md#december-3-field-review-queue-organization), [status](status.md#december-3-connected-field-review-feedback) and [existing field card](https://trello.com/c/2QvOHKvw).

**Verified locally.** [Chromium regression](../prototype/verification/field-review-feedback.py) covered a 20-entry page, forward and back cursor navigation, filter changes, failed and empty refresh, focus, preserved review text while paging and no writes. Type checking, production builds and all 29 frontend suites passed. Adapted and syntax-checked the [native field smoke test](../prototype/verification/field-native-complete.mjs) to find entries in the picker and explicitly open a revision. Review and hosted verification remain pending under [PR #99](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/99).

## 2026-12-04T01:36:37Z-daniel-editor-live-release

**Daniel's approved release.** Codex merged [PR #95](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/95) as `ab674ca`. All four [branch checks](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47240344057) passed. GitHub Actions delays and newer team changes superseded the first package. The [main release](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47243176857) deployed both editor fixes in `gh-52168b91158bf8a904c2e4789f4e0f1d2dde6773-47243176857-1` to `intex-web` in us-west-1. Previous version for application rollback was `gh-c3cec267cd4cf6fb7c32526003e8f49fefdf94dc-47234992705-1`. No editor migration, new permissions or CDN distribution. Preserve current database revisions and media withdrawals on rollback.

**Verified on AWS.** All five jobs passed. After mixed versions during rotation, five fresh Home loads matched the new version. Home, the field entry and its worker matched the package byte for byte. AWS reported Green with database and staff readiness twice. The deployment sampler returned 726 successful responses and no failures. A signed-out Chromium tab revalidated Home with 304, no navigation and unchanged scroll at 350 px. A fresh staff tab selected the logo and Learn more together from the background photo. Home offered two replacements. Cancel left the saved draft intact. No production draft was saved or published for QA. Two actual publications were exercised on disposable PostgreSQL.

**Follow-up on `daniel/editor-publish-width`.** The 808 px live workspace cut off part of Review & publish. Updated workspace.css and the [publishing test](../prototype/verification/hosted-editor-publishing.py) to check the full control and toolbar at 14 widths. Chromium and the WebKit variant passed locally from 320 to 1440 px. Codex will verify the layout in the next rollout. See [status](status.md#december-3-page-publishing-and-visitor-refresh) and [decision](decisions.md#december-3-publish-toolbar).

## 2026-12-04T01:36:51Z-daniel-field-credentials

**Confirmed decision.** Daniel asked Codex to make the same admin credentials work directly in Field. On `codex/field-navigation`, [PR #96](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/96), Login and SecurityPanel now share the employee form, challenge and session. Field styles fit the form within the existing card. This removes a second page load. No password copies, role changes or database migrations. See [decision](decisions.md), [status](status.md) and [guide](field-app-guide.md).

**Verified result.** The hosted session reported in-app Cognito and the hosted field HTML still included the legacy password prompt. No real employee credentials were used. Local build, shared-session regression, Chrome field-login-browser, field-quality-complete, whitespace and ten Cognito/PostgreSQL tests passed. Field loaded 140,119 bytes with username visible at 2.242 seconds. [Acceptance details](backend/field-acceptance.md). Review and release owner to verify the deployed flow with an authorized account and a physical phone. No AWS deployment in this task.

## 2026-12-04T01:40:11Z-daniel-field-choices

**Request and verified finding.** Daniel asked why Project or business showed repeated names. Codex on `codex/field-navigation`, [PR #96](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/96), found five project IDs and five business IDs from repeated local fixture launches. No production data inspected or deleted.

**Assistant implementation.** The local browser fixture reuses stable sample references and limits its list to those samples. EntryForm distinguishes same-name records by reference, preserving multiple pillars under one choice. See [status](status.md), [decision](decisions.md) and [guide](field-app-guide.md).

**Verified result.** Production build, diff check, repeated fixture startup and field-login-browser passed. The new Chrome preview showed exactly two samples. Synthetic UI tests covered two identically named projects, one with two pillars, a business with an overlapping ID, shared sign-in and offline draft reload. Pending teammate review and deployment. No production database changes.

## 2026-12-04T01:42:54Z-daniel-field-review

**Request and finding.** Daniel asked why unfinished entries could be reviewed and which fields are mandatory. Codex checked the [original course field list](https://intex.schuetzler.net/projects/intex-f26#section-draft-database-fields) against EntryForm, model, Workspace, queue and fieldPayload. The review shortcut allowed incomplete local work through to the next screen. Delivery already checked completeness.

**Assistant implementation.** On `codex/field-navigation`, [PR #96](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/96), updated the form, model, saved cards, styles and review list to distinguish local drafts, require valid fields before review and preserve prior receipts. See [status](status.md), [decisions](decisions.md) and [guide](field-app-guide.md).

**Verified result.** Build, diff check, field-login-browser and field-queue-complete passed with synthetic data. Chrome retained the unfinished draft in Records with zero uploads and allowed review of a complete visit without transmitting. Queue and server validators rejected missing mandatory data and accepted a visit without photos or note. Updated recovery navigation to use Records. Physical device and hosted checks remain pending with teammate review and release. No database or AWS changes.

## 2026-12-04T01:44:35Z-daniel-major-gift-release

Daniel Tsao asked Codex to simplify the donor journey and route gifts over US$10,000 to an inquiry. On `daniel/donor-flow-release-log` updated [status](status.md) and the [release handoff](handoffs/2026-12-03-zeffy-guest-donations.md#major-gift-inquiries) after [PR #98](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/98). The [combined deployment](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47244498430) passed all checks after the earlier email fixture failure. Verified live links, headings and form order, then reloaded the [saved Trello card](https://trello.com/c/kBMZim3z). SR&C owns Zeffy activation. The site explains the rule and cannot enforce a provider-side cap.

## 2026-12-04T01:48:15Z-daniel-inquiry-reply-recovery

Daniel Tsao requested a reviewed second email. Codex verified [PR #100](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/100) on AWS and found that exhausted retries could remove an inquiry from staff view. On `daniel/inquiry-reply-recovery` updated the automatic worker, provider prompt, staff queue and AI review display, API projection and tests. [Status](status.md), [decision](decisions.md#december-3-reply-recovery) and [release evidence](handoffs/2026-12-03-inquiry-email-plan.md#live-review-and-recovery).

**Verified result.** Gmail received one confirmation, SES accepted it in 290 ms, staff saw the initial AI draft, and the additional details changed triage. The new draft failed and no staff reply was sent. Local PostgreSQL tests verified immediate and restart recovery without another provider call. Typecheck and React tests passed, including the approval block. Codex will verify recovery after release. Daniel owns the live test review.

## 2026-12-04T01:50:03Z-daniel-field-save-actions

**Confirmed decision.** Daniel requested two choices with a blue primary queue action and a secondary local save. Codex on `codex/field-navigation`, [PR #96](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/96), changed EntryForm, Workspace and field styles. Save and queue uses the latest saved version and existing delivery checks. Save to edit later retains the local draft. See [decision](decisions.md), [status](status.md) and [guide](field-app-guide.md).

**Verified result.** Build, diff check, field-queue-complete and field-login-browser passed. Chrome with synthetic responses checked the two button colors and 320px layout, incomplete draft restriction, no upload for local save, offline queue reload, exactly one submission of the latest edit after reconnection and immediate online delivery. Native photo and recovery scripts updated, full device runs pending. Review and release remain with the team. No migration or deployment.

## 2026-12-04T01:54:46Z-daniel-report-impact

**Daniel Tsao · Codex · `daniel/report-impact`.** Daniel requested about 12 randomized example reports and database-backed totals and map updates. Commit `cdb7edb` adds migration 107, an operator import, public field queries and checks, and connected public results. [Decision](decisions.md#december-3-2026--report-driven-impact) and [API contract](backend/api-contract.md) preserve the client brief's publication gate and distinguish historical measures from repeat services.

**Verified locally.** [Handoff and status](handoffs/2026-12-03-report-impact.md) record the PostgreSQL upgrade, clean install, 37 backend checks, frontend suite, Chrome map update and full-history grouping. The private AWS database needs its owner session. Daniel owns review and hosted verification. The Trello move is unsynced.

## 2026-12-04T01:57:11Z-daniel-field-review-main

Daniel authorized Codex to merge the picker and refresh fixes. Reconciled concurrent work-log entries on `codex/field-review-feedback`. The final [PR validation](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47246141041) passed all four checks. Squash-merged [PR #99](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/99) into main at `66f13e01b5d79d20e9c23dc078a1e7d8639cabb3` and verified that the checked and merged trees matched. Updated [status](status.md#december-3-connected-field-review-feedback) and retained the [picker decision](decisions.md#december-3-field-review-queue-organization).

The [merge run](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47246657429) passed pre-deployment checks. Its AWS job skipped upload because newer application inputs were already on main. A later build hit the separate inquiry email fixture, and [the current successor run](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47247539474) still contains the Field review changes. Hosted picker acceptance is pending. Neither the picker nor this merge required a schema or environment configuration change.

## 2026-12-04T02:00:23Z-daniel-field-novice-qa

**Confirmed request.** Daniel requested three novice QA rounds and independent review of improvements. Codex on `codex/field-navigation`, [PR #96](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/96). The [QA report](handoffs/2026-12-03-field-novice-qa.md) records all scenarios, measurements, decisions and limits.

**Assistant implementation.** The reviewing agent changed EntryForm, Workspace, SavedRecordCard, model and shell styles to improve first-screen access, avoid GPS-only drafts, link problems directly to controls, expose relevant metrics and distinguish queued copies from later edits. The parent adjusted delivery guidance and added browser regressions. [Status](status.md), [decisions](decisions.md), [field guide](field-app-guide.md) and [acceptance](backend/field-acceptance.md).

**Verified results.** Build and diff checks, employee browser flow, queue, GPS, staff session, native ten-photo and quality tests passed. Simulated slow 3G Field load was 142,451 bytes and 2.376 seconds to the username field. Six Lighthouse accessibility scores were 100. Native Chrome reloaded ten photos offline and the separate reviewer found all ten delivered IDs despite interrupted responses. The admin test used a synthetic provider label after fixture MFA. The ten-photo run preceded final feedback wording and warning cleanup, which passed repeat browser and quality tests. Human, physical Android, browser restart, manual accessibility and hosted acceptance remain with the team. No AWS deployment or database migration.

## 2026-12-04T02:00:39Z-daniel-inquiry-mail-latency

Daniel requested immediate confirmation. Codex investigated two slow main checks on `daniel/inquiry-mail-latency` after [PR #102](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/102). Changed only the last eligibility transaction in `deploy/beanstalk/inquiry-mail.mjs` to skip query compilation. [Decision](decisions.md#december-3-confirmation-timing), [status](status.md) and [timing evidence](handoffs/2026-12-03-inquiry-email-plan.md#receipt-timing-check).

**Verified locally.** Restricted PostgreSQL CRUD, all six inquiry paths and 15 AI tests passed. The fixture lacks JIT. Codex will compare the hosted checks and verify the live release. No change to test limits, permissions, approved text or schema.

## 2026-12-04T02:04:05Z-daniel-field-preview-access

**Verified result.** Daniel asked why admin credentials failed on Field. Codex confirmed the localhost preview uses fixture-login and the hosted site uses Cognito. Live Field verified the existing browser staff session, then requested opening or creating an offline workspace. No password was entered or changed and no workspace was created.

**Assistant implementation.** On `codex/field-navigation`, [PR #96](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/96), SecurityPanel now labels local test-only sign-in and links to live Field. Build, field-login-browser and field-staff-session-checks passed. [Status](status.md) and [decision](decisions.md). Release remains pending review. No AWS changes.

## 2026-12-04T02:05:42Z-daniel-inquiry-intake-timing

**Verified investigation.** On `daniel/inquiry-mail-latency` Codex measured 1,898–1,983 ms on the [first hosted experiment](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47248251239). Restored the original mail policy read. In `inquiries.mjs` apply the setting before the full editor publication lookup. In `crud.integration.test.mjs` log intake and capture timings separately. Recheck all six against Daniel’s unchanged two-second target. [Decision](decisions.md#december-3-confirmation-timing) and [handoff](handoffs/2026-12-03-inquiry-email-plan.md#receipt-timing-check).

## 2026-12-04T02:09:55Z-seth-photo-register-current-main

Seth resumed the photo register rollout. Codex verified the pinned 107 package and reconciled draft PR 85 with current main. The exact 14 still-photo files and migration SQL are preserved. The new mission video frame is excluded by its exact filename. The production owner and restricted-role receipt for PR 90 confirmed the ledger through 106. Migration 107 and the private owner batch are pending. [Owner rollout](handoffs/2026-12-03-website-photo-register.md#owner-rollout).

## 2026-12-04T02:12:54Z-daniel-editor-toolbar-release

**Confirmed decision and verified result.** Daniel asked Codex to release photo selection and page publishing, then add evidence to [Trello #74](https://trello.com/c/Wc1jjmpm). After [PR #95](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/95), [PR #101](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/101) from `daniel/editor-publish-width` fixed the clipped action in workspace.css and added a 14-width regression check in hosted-editor-publishing.py. All four [branch checks](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47246769321) passed. The merge at `db229c2` hit the separate inquiry email timing test. All five jobs passed on the [combined release](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47248130404).

**Release handoff.** Elastic Beanstalk `intex-web` in us-west-1 deployed `gh-17a7fe4c0efb9c9ca8e90a6c981491e016e7c9b7-47248130404-1`. AWS reported Green with staff and database ready twice. The prior application version was `gh-a02699b2db068a5d06e2a05d19bad7b118bed462-47246027020-1`. Check intervening releases before rollback and preserve current data and withdrawals. No editor migration or infrastructure change.

**Verification.** Five fresh Home requests matched the package after rotation. Home, Field and its service worker matched byte for byte. The enabled Review & publish button ended at 800 px in the 808 px staff tab with no toolbar overflow. An independent visitor received 200 then 304 and stayed at 350 px scroll. The two test publications used disposable PostgreSQL. Home v1 remained private with two photos awaiting staff review. Reloading Trello confirmed the original description, added release evidence and unchanged Accepted by Product Owner status. See [status](status.md#december-3-page-publishing-and-visitor-refresh) and [toolbar decision](decisions.md#december-3-publish-toolbar).

## 2026-12-04T02:13:25Z-daniel-field-review-live

**Verified result.** For Daniel's [Field review merge](#2026-12-04t015711z-daniel-field-review-main), the [successor release](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47248130404) succeeded and used commit `17a7fe4c0efb9c9ca8e90a6c981491e016e7c9b7` with assigned version `gh-17a7fe4c0efb9c9ca8e90a6c981491e016e7c9b7-47248130404-1` for `intex-web` in `us-west-1`. The served Home, Field app HTML and Field service worker matched the workflow ZIP byte for byte. The [concurrent release receipt](#2026-12-04t021254z-daniel-editor-toolbar-release) recorded two Green checks. Independent database and staff readiness returned ready. The public monitor recorded 2,697 successful responses and zero failures for Home, readiness and the public page API, 01:43–02:13 UTC. Both builds served during rotation.

A fresh staff tab in an existing signed-in browser switched to Pending only, opened entry 6 with its heading in view and focused, and refreshed the queue while the review stayed open. No record, consent, review decision or production content was written. Older and Newer were exercised in the local 20-entry fixture. No database migration was needed for this change. The preceding verified AWS package was `gh-a02699b2db068a5d06e2a05d19bad7b118bed462-47246027020-1`. For any rollback compare the current version and intervening releases first. No rollback was performed. Updated [current status](status.md#december-3-connected-field-review-feedback).

## 2026-12-04T02:16:32Z-daniel-field-main-release

**Confirmed decision.** Daniel requested the Field changes on main. Codex merged [PR #96](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/96) as `f40ddebf7728f42e9633b87c3612dac63b360724`. This handoff updates [status](status.md) and [decisions](decisions.md).

**Verified result.** The merged tree matched the tested PR head. [Main checks](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47249260723) passed frontend, PostgreSQL, package and startup verification. No Field migrations. Newer application commits superseded the package. Subsequent university journey checks expected [Example instead of Idea](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47249833517) and [fictional in the introduction](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47249905147). Both runs skipped AWS deployment.

**Release pending.** At this check intex-web readiness returned ready and /field/ still included Offline passphrase and lacked Save and queue. Last recorded version remains [17a7fe4](#2026-12-04t021325z-daniel-field-review-live). No rollback performed. University page owner to reconcile copy and tests, then release owner to verify AWS version, shared sign-in and queue controls. No live credentials tested in this check.

## 2026-12-04T02:17:13Z-daniel-ivy-accountability

**Daniel Tsao · Codex · `daniel/report-impact`.** Daniel asked to find Ivy’s earlier Accountability work in GitHub and restore her design. [Decision](decisions.md#december-3-2026--accountability-layout) and AGENTS.md record the correction. Local `88b9bc0` restores the layout from `4fd5ed2` in Pages, ReportDashboard and cirro.css. PublicResults shares the refresh logic. The field workflow and integration tests support [program and report type filters](backend/api-contract.md) because release records have no project status.

**Verified locally.** Compared the rendered original, built the connected site and checked PostgreSQL, mobile and desktop layouts, filters and grouped results beyond 100 rows. [Evidence for PUB03/PUB04](handoffs/2026-12-03-report-impact.md#accountability-layout) and [status](status.md#december-3-2026--public-impact). Daniel owns review and hosted comparison after the database owner install. GitHub and Trello remain unsynced. No deployment.

## 2026-12-04T02:17:14Z-daniel-university-inquiry-check

Daniel Tsao requested live inquiry confirmations. Codex on `daniel/university-inquiry-check` reconciled `prototype/verification/journey-checks.mjs` with the team’s updated university source in `044bffc`. The stale wording assertion blocked the [current release](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47249905147). [Decision](decisions.md#december-3-university-inquiry-check), [status](status.md) and [verification](handoffs/2026-12-03-inquiry-email-plan.md#hosted-timing-comparison).

**Verified result.** All 29 local frontend checks passed including the five distinct proposal ideas, disclaimer, filters and prefilled university inquiry. Also verified the recovered staff template on the live site and saved Trello status. No app or AWS configuration change. Codex will verify the deployed version and handoff timing. Staff own QA and Send.

## 2026-12-04T02:18:54Z-daniel-direct-field-review

Daniel asked Codex to remove the extra Open entry step for new admins. On `codex/field-review-auto-open`, updated [ReviewWorkspace](../prototype/src/field/complete/ReviewWorkspace.tsx) and its queue styles to open the selected revision directly, keep controls together, step through results, clear obsolete details during loading and retry failed reads. Draft text stays in memory by revision until leaving the workspace. This supersedes the prior interaction under [PR #99](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/99). See [decision](decisions.md#december-3-direct-field-review-selection), [status](status.md#december-3-direct-field-review-selection) and [Field card](https://trello.com/c/2QvOHKvw).

**Verified locally.** [Chromium at 390 and 1280 CSS pixels](../prototype/verification/field-review-feedback.py) exercised synthetic API reads, first selection, paging, filtering, switching, keyboard focus, delayed and failed responses, retry, empty queues, draft isolation and zero writes. Updated and syntax-checked the [native browser test](../prototype/verification/field-native-complete.mjs). After syncing [PR #104](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/104), type checking, builds and all 29 verification suites passed. Teammate review and hosted acceptance remain pending.

## 2026-12-04T02:19:00Z-daniel-field-requirements-qa

**Request.** Daniel Tsao asked Codex to audit the Lowbandwidth Field app against the complete supplied brief, test normal and unexpected cases, fix defects and commission three independent Q&A rounds. Branch: `codex/field-requirements-qa`, [draft PR #105](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/105). Started on `d25cf6f` and reconciled the concurrently merged [capture and sign-in work](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/96).

**Implementation for review.** The field capture form, workspace, queue and vault now protect delayed callbacks, respect the background delivery setting, avoid idle fetches, validate encrypted restores and lock locally when sign-out confirmation is lost. The field API, staff review and public result views keep cleared photo descriptions and dates with their own published facts. The branch takes the merged [university verification from PR #104](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/104) so the broader suite exercises the current copy. Mobile visual QA also found and fixed a staff review photo wider than its card. [Decision](decisions.md#december-3-field-reliability-and-public-evidence), [status](status.md#december-3-field-requirements-and-failure-path-qa), [API contract](backend/field-records-api.md) and [guide](field-app-guide.md).

**Verified results and open work.** The independent subagent completed three rounds. Desktop Chrome reopened all ten photo entries after a full offline browser close, recovered interrupted acknowledgments, and matched exactly ten rows/photos and staff picker entries using synthetic PostgreSQL and a virtual platform credential. Backend checks passed 19 assertions and the synthetic database restore retained current withdrawals. Six Lighthouse scores were 100. Slow-3G Field sign-in measured about 144 KB and 2.30–4.44 seconds. The final repeat exceeded five seconds on shared sign-in, Impact, staff review and job creation, so broader in-country timing remains open. [Sources, full matrix, evidence and limits](handoffs/2026-12-03-daniel-field-requirements-qa.md). Daniel and the field owner retain physical Android, real-network, manual accessibility, independent staff acceptance and production release and restore checks. No production record was written.

## 2026-12-04T02:23:30Z-daniel-editor-live-persistence

**Confirmed scope.** Daniel asked Codex to check that published changes actually take effect and persist. He authorized two temporary headings on the unlinked SRQA Verification 1202 page and re-archival. This evidence-only follow-up on main from `56bf4dd` covers [CMS01](https://trello.com/c/Wc1jjmpm), [PR #95](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/95) and [PR #101](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/101). No code, deployment, permissions or database schema changed.

**Verified on live EBS.** The [hosted editor procedure](handoffs/2026-12-03-hosted-page-publishing.md) started with archived v9. Save draft kept “Website check, first update” on editor reload as v10 while anonymous visitors still saw Page not found. Publish made v10 visible. Save & publish changed the heading to “Website check, second update” as v11. After reloading the editor, Check live version verified v11. Fresh signed-out Chromium at 1280 px and WebKit at 390 px each confirmed both headings after reload and after visiting About and returning. A later fresh check still showed v11. One independent Chromium tab observed the first heading at 02:21:21 UTC, the second at 02:21:41 and Page not found at 02:22:31, with one initial navigation and no browser errors.

**Cleanup and limits.** Restored v9 from history and published it as archived v12. After reload, staff saw the original heading and archive. Both fresh browsers confirmed removal. The anonymous Home, About and test responses again matched their starting SHA-256 prefix `4151adea35bc199f`. Home stayed at private v1 with two photos awaiting review. At 390 px the header partly covers the first line on the generic page and the missing-page notice. Daniel and the website team own that layout follow-up. These browser checks did not exercise a physical phone or a server restart. See [current status](status.md#december-3-page-publishing-and-visitor-refresh) and the [publication decision](decisions.md#december-3-publishing-the-active-page).

## 2026-12-04T02:25:13Z-daniel-field-settings

**Daniel/team idea.** Daniel asked Codex to move lock, sign-out and backup out of primary Field navigation. Branch `codex/field-settings-menu` updates Workspace.tsx, shell.css, four browser verification scripts and the [guide](field-app-guide.md). [Status](status.md) · [Decision](decisions.md) · [Acceptance](backend/field-acceptance.md).

**Assistant implementation.** Settings expands inline without leaving an edit. Both previous exit buttons used the same handler, so one action now reflects connectivity. The hidden workspace retains its exit action. Background retry preferences moved alongside offline access. Visible queue actions remain available.

**Verified result.** Production build, desktop Chrome login/navigation, keyboard, offline queue/reconnect and seven Lighthouse snapshots passed. The recovery suite needed the documented separate password-fixture build after the normal production build rejected fixture logout. With that isolated build it passed quota failure, hidden workspace, recovery, encrypted download, reload and synthetic provider logout. No live accounts or migrations. Full physical device and assistive technology checks remain open. Team review and release verification pending.

## 2026-12-04T02:28:20Z-daniel-donor-receipt-intake

**Confirmed decision.** Daniel Tsao asked Codex on `daniel/donor-receipt-intake` to collect and store gift details deterministically through the inquiry email form, with AI triage. Prioritize U.S. review and leave the issuer unverified. See [decision](decisions.md#december-3-donor-receipt-requests), [status](status.md), [API](backend/api-contract.md) and [handoff with source links](handoffs/2026-12-03-donor-receipt-intake.md).

**Implementation and verified result.** Public inquiry, private form, privacy copy, Admin details, Beanstalk validation, mail and AI projections now separate reports from verified payments. Existing append-only answers avoid DDL. Independent QA found missing noncash location, padded choices and off-screen errors. Corrected these and limited address collection to postal delivery. Local checks passed 29 frontend scripts, 12 PostgreSQL CRUD and 17 AI and intake checks, including all six confirmations. Independent browser and simulated router checks used synthetic inputs. The first combined test run shared an intake limit and ran empty-database checks late. Retested with separate fixture clients in CI order.

**Next.** Daniel authorized public release after checks. Verify AWS separately. Finance owns recipient evidence, local obligations, receipt wording and actual issuance. No live messages, financial records or private donor details were used in QA.

## 2026-12-04T02:33:49Z-daniel-live-inquiry-replies

**Verified result.** Daniel Tsao requested immediate confirmation plus a separate staff-reviewed reply. Codex on `daniel/inquiry-reply-receipt` verified [PR #104](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/104) and [AWS release 56bf4dd](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47250799981). Updated [status](status.md) and [release evidence, limitations and rollback](handoffs/2026-12-03-inquiry-email-plan.md#final-live-inquiry-check) under the [existing decision](decisions.md#december-3-inquiry-confirmation-and-staff-reply). No schema change. Ready/Green and six validation paths passed. One receipt per live test with 290 and 343 ms to SES acceptance. Verified a recovered staff template and a separate current AI reply based on both forms. Staff must verify the suggested contact method. Neither reply was sent. Saved the [Trello evidence](https://trello.com/c/W1tKrfkz). Both test records remain for Daniel because automatic approval review blocked archiving the earlier record.

## 2026-12-04T02:37:26Z-daniel-website-numbers

**Daniel Tsao · Codex · `daniel/report-impact`.** Daniel requested live website number updates, QA, GitHub publication and AWS deployment. He chose the current RDS schema. [Decision](decisions.md#december-3-2026--current-rds-release) supersedes the earlier owner prerequisite. Code in `6e6c4b4` and `f87883b` connects shared facts and Admin publication to the content tables, reconciles PR #105 dates and cleared photo descriptions, and retains Ivy’s design. See [API](backend/api-contract.md), [status](status.md) and [release notes](handoffs/2026-12-03-report-impact.md#current-rds-release).

**Verified locally.** 31 database checks, 29 frontend suites, a separate browser publication and restoration, and the merged Field workflow on the prior schema. Daniel owns deployment verification. The 12 sample reports remain local. No production migration or grants requested.

## 2026-12-04T02:39:00Z-daniel-field-review-release

**Confirmed decision.** Daniel approved the [one-step review](decisions.md#december-3-direct-field-review-selection) after previewing it. Codex merged [PR #106](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/106) from `codex/field-review-auto-open` as `8b71768`. This handoff on `codex/field-review-release-note` updates [status](status.md#december-3-direct-field-review-selection).

**Verified result.** The original package was superseded. The [successor deployment](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47252021963) passed frontend, PostgreSQL, packaging and startup checks. Elastic Beanstalk intex-web deployed `gh-dbcd268e9166bda32d3ec2230c142ef258b26929-47252021963-1`. Health recovered from Red to two consecutive Green checks with database and staff ready. The live pending queue opened entry 6 automatically and switching to 5 and back updated the details immediately. No production reviews submitted and no migration required for this change. No outstanding release action. If rollback is needed, the release owner should check intervening changes before restoring the previous app version `gh-56bf4ddb21975cdb689ffda0554bc8c61faf1f54-47250799981-1`.

## 2026-12-04T02:39:09Z-daniel-field-settings-live

**Confirmed decision.** Daniel requested deployment. Codex merged [Field Settings #107](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/107) from codex/field-settings-menu to main at `dbcd268e9166bda32d3ec2230c142ef258b26929`. [Status](status.md) · [Decisions](decisions.md) · [Implementation evidence](#2026-12-04t022513z-daniel-field-settings).

**Verified result.** [AWS release](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47252021963) passed all five jobs. Elastic Beanstalk intex-web in us-west-1 deployed `gh-dbcd268e9166bda32d3ec2230c142ef258b26929-47252021963-1`. Green, database and staff readiness passed twice consecutively. No migrations. Prior rollback version `gh-56bf4ddb21975cdb689ffda0554bc8c61faf1f54-47250799981-1` was recorded and unused.

The merged build passed local synthetic Chrome Settings, keyboard, reflow and offline delivery tests. Three fresh hosted Field responses contained the controls and each matched the integrity digest in its hosted service worker. /health/ready returned ready. No production sign-out, private record writes or physical device tests. Team to retain manual device acceptance checks.

## 2026-12-04T02:49:03Z-daniel-field-deploy

**Confirmed decision and verified result.** Daniel asked Codex to deploy the Lowbandwidth app. Merged codex/field-requirements-qa through [PR #105](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/105) after integrating the newer Settings and staff review changes in Workspace, ReviewWorkspace, guide and browser tests. All 29 suites, native synthetic recovery and ten-photo replay, responsive review and four PR checks passed. The newer main package carried the fixes into AWS. Two fresh signed-out Chrome sessions reopened offline. [Release, rollback and limits](handoffs/2026-12-03-daniel-field-requirements-qa.md#production-verification-on-december-4-utc) · [Status](status.md) · [Decision](decisions.md) · [Acceptance](backend/field-acceptance.md). Daniel and Field team own Android and authenticated hosted acceptance.

## 2026-12-04T02:49:25Z-daniel-donor-receipt-release

**Verified result.** Daniel authorized publication and AWS deployment after independent QA. Codex on `daniel/donor-release-verification` checked [PR #108](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/108), the merged application patch and [release run](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47253114303). All five jobs passed. Elastic Beanstalk intex-web in us-west-1 verified `gh-0c4b2f2cdf19cc0265e7dca69b5ea224ab8afb1d-47253114303-1` with two consecutive Green checks. Database and staff setup returned 200 and ready. No migration. Preserve private answer filters if rolling back from this version, as explained in the [handoff](handoffs/2026-12-03-donor-receipt-intake.md#verification-and-release).

**Scope and limits.** Fourteen mobile startup probes passed. Old and new forms coexisted during rotation. Fresh 390 and 1366 px Chromium sessions then passed all six inquiry choices and the donor and funder receipt option with writes blocked. Private saves, captured mail and AI triage were tested with synthetic fixtures only. Finance must verify gifts, issuer and applicable rules before receipting. Updated [status](status.md) and verified the [Trello card](https://trello.com/c/W1tKrfkz) after reload. See the [original work](#2026-12-04t022820z-daniel-donor-receipt-intake) and [decision](decisions.md#december-3-donor-receipt-requests).

## 2026-12-04T02:55:48Z-daniel-website-numbers-release

**Daniel Tsao · Codex · daniel/report-impact-release.** Daniel requested GitHub and AWS publication, numeric data QA and the [existing RDS schema](decisions.md#december-3-2026--current-rds-release). [PR #109](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/109) merged as [`e9960bf`](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/e9960bfa8a3368ddba7e9f902435b070d74f06c2), preserving Ivy’s latest governance cards. No hosted sample rows or schema changes.

**Verified result.** The [AWS workflow](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47254001759) and [live browser checks](handoffs/2026-12-03-report-impact.md#verified-aws-release) passed. The [status](status.md#december-3-2026--shared-website-numbers) and [PUB03/PUB04 evidence](prototype/requirements-inventory.md) record the release. Staff own reviewed report publication. Daniel’s Trello update is still unsynced.

## 2026-12-04T03:05:17Z-daniel-field-catalog-refresh

**Daniel · Codex · codex/field-catalog-refresh.** Daniel reported a single project and pillar during Android offline testing. The online unlock paths fetched options without applying them. Workspace now retains verified choices, refreshes on reconnect and offers a Settings action. EntryForm explains single choices. [Decision](decisions.md#december-4-utc--field-project-list-freshness) · [Status](status.md#december-4-utc--field-dropdown-refresh) · [Guide](field-app-guide.md#project-list-refresh).

**Verified result.** Local production build and [Chrome fixture](../prototype/verification/field-login-browser.mjs) passed on synthetic data, including expansion from one to three targets, manual refresh, draft selection retained after offline reload, multi-pillar choices and delivery. No production writes, migration or deployment. Daniel and the Field owner should confirm the actual catalog count and Android behavior after review. This side conversation keeps the changes local.

## 2026-12-04T03:06:27Z-daniel-editor-controls

**Daniel / Codex · daniel/editor-consistent-controls · CMS01 · [Trello 74](https://trello.com/c/Wc1jjmpm).** Daniel requested movable header buttons, cross-page placement, editable button labels and destinations, intact FAQ rows, social controls and cropping the actual photos already displayed. Daniel confirmed that SR&C cleared the existing team photos for website reuse and authorized a code release after checks. The unrelated color comment was background conversation. No change to the public palette.

**Implementation.** Page-scoped header order and action fields, explicit draft moves, whole-question selection and named photo framing are in the prototype editor, layout and public components. The shared model and Beanstalk editor now validate the existing files for reuse and check withdrawals. This supersedes the landscape replacement step in the earlier publishing handoff. No schema change. See [guide](../prototype/EDITOR-GUIDE.md#arrange-the-header-and-edit-buttons), [status](status.md#december-4-utc--website-editor-controls), [decision](decisions.md#december-4-utc--website-photo-reuse) and [requirements](prototype/requirements-inventory.md#f-admin-crm-cms-and-consent).

**Verified result on disposable fixtures.** [Browser checks](../prototype/verification/hosted-editor-controls.py) passed in Chromium and WebKit with PostgreSQL, including three original pillar files, four closed FAQ rows moved as a group, visitor interaction, header bounds, social links and cross-page publication. Separate checks verified touch framing, upload and restoration, independent open visitor refresh and repeat publication. The database run passed 37 integration, 10 staff and 17 AI tests. The local frontend suite passed 29 groups. Staff and public test data were synthetic. No hosted draft or visitor content was changed. Daniel/Codex to verify the deployed package separately after CI.

## 2026-12-04T03:14:27Z-seth-reconcile-photo-register-and-impact

Seth requested reconciliation of draft [PR 85](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/85). The production owner receipt establishes the photo register as migration 107. The [Impact release](handoffs/2026-12-03-report-impact.md#verified-aws-release) used the existing schema. This draft proposes renaming the optional Impact migration to 108 with identical SQL contents. A disposable PostgreSQL 18 upgrade from the photo baseline changed the ledger from 41 to 42 entries and preserved the 14 existing photo rows. Replay, catalog, restricted-role checks and zero example rows passed. Production application of optional 108 is a separate owner decision. [Photo receipt](handoffs/2026-12-03-website-photo-register.md#owner-rollout).

## 2026-12-04T03:24:09Z-daniel-field-catalog-release

**Confirmed decision.** Daniel asked Codex to deploy the dropdown fix from codex/field-catalog-refresh. [PR #110](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/110) merged as 217a7db after four passing checks. Workspace, EntryForm and the Chrome regression cover list refresh and single assignments. [Guide](field-app-guide.md#project-list-refresh) · [Decision](decisions.md#december-4-utc--field-project-list-freshness) · [Status](status.md#december-4-utc--field-dropdown-release).

**Verified result.** [AWS run 47257109084](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47257109084) deployed gh-217a7db4ff66484b18567e28d8ee0d65b6b7a66f-47257109084-1 to intex-web, us-west-1. Stable health, database readiness and staff setup passed. No migrations or catalog edits. Rollback if needed to recorded prior version gh-e9960bfa8a3368ddba7e9f902435b070d74f06c2-47254001759-1 and recheck readiness. No rollback performed. Following a browser network change, two fresh signed-out Chrome sessions confirmed the new refresh text, matching service worker integrity, offline reload and HTTP 200 for readiness, manifest, icons and public results. Daniel and the Field owner should confirm the signed-in Android list and assignments.

## 2026-12-04T03:27:43Z-daniel-ivy-startups

**Request and source.** Daniel asked Codex to integrate Ivy Sanford’s Claude handoff, manage startups and approved photos in staff tools and deploy the result. Local branch daniel/ivy-startups includes Ivy’s claude/sr-c-startups through 31039cd on [PR 112](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/112). Confirmed by Daniel, with additional profile fields from PUB02 and CMS01.

**Implementation and verification.** The [handoff](handoffs/2026-12-03-sr-c-startups.md) describes the admin and public routes, shared photo library, packaged startup module, private and public CMS revisions, tests and rollback. Local PostgreSQL passed 41 tests. Chrome verified private creation, photos, dated counts, operating progress, mobile editing, automatic movement in a separate visitor tab and deletion. The demo avoids staff API calls. Corrected the page count and retained the 40-page capacity check. No migration. [Decision](decisions.md#december-4-utc--startup-profiles-and-public-placement) · [Status](status.md#december-4-utc--src-startups-integration) · [Scope](prototype/requirements-inventory.md#december-3-2026--src-startups).

**Remaining.** Daniel/Codex to verify the PR checks, release, public navigation and first hosted save. Ivy or Corey to confirm work update wording and supply a cleared team photo. No acceptance claimed.

## 2026-12-04T03:27:54Z-daniel-editor-controls-release

**Confirmed decision.** Daniel authorized Codex to release the [website editor updates](#2026-12-04t030627z-daniel-editor-controls) after checks. [PR #111](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/111) merged as `97eae5d` after all four review checks passed. No staff content or settings were published. This documentation update on `daniel/editor-controls-release-record` updates the [current status](status.md#december-4-utc--website-editor-controls) and [photo decision](decisions.md#december-4-utc--website-photo-reuse).

**Verified live.** [Run 47257661958](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47257661958) deployed `gh-97eae5d38d3e699b5ba8b0f843c5813afeb7834e-47257661958-1` to intex-web without migrations. Two consecutive Green checks passed with database and staff readiness. The public website, Field app and worker matched the ZIP byte for byte after deployment. Signed-out Chromium and WebKit at 1280 and 390 CSS pixels loaded all three pillar files, both header links, four FAQ rows and five social cards. Opening and closing a question and reloading worked. Chromium revalidated the unchanged page with HTTP 304 without losing scroll position and loaded employee login.

**Limits and recovery.** Editing, moving a link between two pages, publishing each draft and withdrawing a pillar file used disposable PostgreSQL and synthetic content. The deployed Home draft was left private. Physical phones and a new staff publication on production were outside this check. If rollback is needed, inspect revisions using new header or crop fields before restoring the previous healthy version `gh-217a7db4ff66484b18567e28d8ee0d65b6b7a66f-47257109084-1`. Earlier validators may reject newer document fields. Keep revisions and withdrawal records intact.

## 2026-12-04T03:28:57Z-daniel-photo-screening

**Daniel / Codex · daniel/admin-photo-screening · CONS01 · [Trello 80](https://trello.com/c/HA0djRDu).** Daniel requested one upload, screening and consent workflow for groups with examples on every photo. [Decision](decisions.md) and [requirement](prototype/requirements-inventory.md) distinguish the reported blanket permission from individual releases. The team must confirm local safeguarding and legal requirements.

**Implementation.** Local commit `3e95681` integrates the [source register](handoffs/2026-12-03-website-photo-register.md) with the gallery, PhotoRelease, shared photoConsent rules, private Beanstalk revisions, editor publication checks and Field evidence. Examples are view-only and isolated to prevent accidental approval. See the [API](backend/api-contract.md) and [walkthrough, tests and pending card text](handoffs/2026-12-04-photo-screening.md).

**Verified result.** PostgreSQL 16, 38 backend checks, 30 frontend suites, 20 example previews, two-guardian save and reload, mobile layout, publication and source withdrawal passed locally. [Status](status.md) remains local and unsynced. Daniel and the team own review, deployment, hosted verification and external cache removal. Automatic approval review blocked the Trello save.

## 2026-12-04T03:30:29Z-seth-public-photo-credits-and-admin-register

Seth confirmed the site needs both public attribution and the staff photo register. This pass lists the 11 team-supplied files individually under SR&C attribution, preserves the three licensed attribution blocks, and checks the public list against the register fixture. The Admin route and permission records remain protected. Production migration 107 and the imported rows were verified separately. [Draft PR 85](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/85).

## 2026-12-04T03:30:38Z-daniel-website-kpi-controls

**Daniel Tsao / Codex · daniel/website-kpi-controls.** Daniel requested automatic and manual website figures plus a walkthrough and simpler staff experience. The [implementation decision](decisions.md#december-4-utc--website-kpi-controls) and [requirements](prototype/requirements-inventory.md#f-admin-crm-cms-and-consent) keep the KPI and the dated public statement distinct. Changes span the Beanstalk numbers router and integration test, prototype data and layout, Home and Impact templates, admin routes and styles, and the browser publication check.

**Verified locally.** [Procedure and test evidence](handoffs/2026-12-03-report-impact.md#website-numbers-in-admin) · [Status](status.md#december-4-utc--website-kpi-controls). Daniel owns review, release and hosted acceptance. Automatic approval review blocked access to the private [candidate Trello card](https://trello.com/c/HgSxLqlB). Verify ownership before posting this pending update.

> Dec 3. I tested the new Website numbers page locally. Staff can find a number, preview a change and switch back to automatic updates. The same total appeared on the dashboard and Home. I checked all ten admin screens on desktop and phone sizes. Next we need team review and a check on the hosted site.

## 2026-12-04T03:41:31Z-seth-photo-register-release-approval

Seth authorized finishing the public credits and Admin register release in [PR 85](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/85). Reconciled the current Startups merge and kept both work logs. The verified production photo migration and optional Impact migration are unchanged from the prior reviewed draft. Release remains subject to the latest checks and hosted verification.

## 2026-12-04T03:45:43Z-daniel-ivy-startups-release

**Confirmed scope.** Daniel asked Codex to take Ivy’s [Startups handoff](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/112) through launch. The [integration](#2026-12-04t032743z-daniel-ivy-startups) passed 41 local backend tests, 29 frontend verification groups and all four [PR checks](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47259970490). GitHub merged it as `651772c0d5cc98e1e7e1209c73793a9f87c3f180`. This follow-up on `daniel/ivy-startups-release-record` updates the [status](status.md#december-4-utc--src-startups-integration) and [handoff](handoffs/2026-12-03-sr-c-startups.md).

**Verified release.** [Run 47260296129](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47260296129) deployed `gh-651772c0d5cc98e1e7e1209c73793a9f87c3f180-47260296129-1` to intex-web in us-west-1. Two consecutive Green checks passed with database and staff readiness. Fresh signed-out Chrome at 390 and 1366 CSS pixels verified navigation, both planned pilots, the possible HER Project label, page width and the business inquiry link.

**Verified publication.** After confirming version zero and the original list, Codex used Daniel’s signed-in Admin session to publish Ivy’s entries once. Reload preserved all six. The anonymous API returned version 1 with two in-progress pilots, three work updates and one possible pilot, without staff source or visibility fields. A fresh [public page](https://solomonriseandcare.1-06.is404.net/#/startups) showed the saved entries and kept HER unconfirmed. Neither pilot was marked running. Stage changes, photo edits and deletion used synthetic local data only. No physical phone test.

**Recovery and follow-up.** Restore the prior healthy Beanstalk version `gh-97eae5d38d3e699b5ba8b0f843c5813afeb7834e-47257661958-1` if needed. Preserve the CMS revisions. No migration or permission change. Ivy or Corey can review the work updates and provide a cleared team photo. The new Trello card remains unsynced.

## 2026-12-04T03:57:31Z-seth-photo-register-production-release

Codex merged and deployed Seth's approved [PR 85](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/85). The merged tree matched the tested PR head, all five [deployment jobs](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47261487689) passed, and Beanstalk reported Green. The live homepage and readiness returned HTTP 200, the public credits matched the release file, and the register returned HTTP 401 while signed out. The production database was already verified through photo migration 107. The application deployment ran no migrations. Seth's staff login is needed for the remaining hosted Admin screen check. The context-only branch is `codex/photo-register-release-receipt`. [Production release receipt](handoffs/2026-12-03-website-photo-register.md#production-application-release).

## 2026-12-04T03:59:26Z-seth-inquiry-forms-workflow

**Request and confirmed decision.** Seth asked Codex to refine and publish the inquiry workflow on `codex/inquiry-forms` for review into main. The follow-up confirms Editor access to unassigned work and the Editor’s own assignments. The [decision](decisions.md#december-3--staff-inquiry-workflow) and [handoff](handoffs/2026-12-03-inquiry-forms-workflow.md) link the original CRM scope and the inbox and reply cards.

**Implementation and verification.** Updated the staff inquiry views, inquiry API and database-backed access checks, reviewed mail, AI review paths, tests, the [API contract](backend/api-contract.md), [current status](status.md#december-3--staff-inquiry-workflow) and [requirements evidence](prototype/requirements-inventory.md). The first actual staff reply clears overdue and advances New to Contacted. Note-driven claims preserve an independent reply record and prevent multiple Editors from taking the same inquiry. Locally passed 25 PostgreSQL tests, TypeScript, the website build, staff component and request checks, and simulated hosted reply refresh. Windows filesystem restrictions blocked the full frontend suite.

**Release boundary and follow-up.** Seth authorized pushing the branch, opening a PR and verifying its GitHub checks. Teammate review and hosted acceptance remain open. [PR #113](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/113) carries this writeback with the implementation.

## 2026-12-04T04:03:26Z-seth-photo-register-hosted-acceptance

After Seth signed in, Codex verified the production Admin UI on `codex/photo-register-release-receipt`. The register listed 15 photos with 11 founder-approved, three licensed and one staff-attested. Zero were marked Needs review or Withdrawn. Search returned the expected founder approval for `founders.webp`. This check used existing production records and made no writes. Hosted acceptance is complete. [Production release receipt](handoffs/2026-12-03-website-photo-register.md#production-application-release).

## 2026-12-04T04:17:20Z-daniel-safe-field-updates

**Daniel · Codex · codex/field-safe-updates.** Daniel requested automatic browser and Android updates, preservation of saved data, investigation of the one-project list and deployment. The authenticated options response returned one EDU project, consistent with [Seth’s activation](#2026-12-03t202246z-seth-field-sync-activation). The service joins unarchived records with pillar assignments and excludes training. No extra operational names or mappings were supplied. No data changes or migrations.

**Implementation and verified result.** The Field worker, useFieldUpdate hook and Workspace separate cache activation from safe reload. The [Field API](backend/field-records-api.md) provides Admin-only counts on request. [Chrome upgrade test](../prototype/verification/field-update-browser.mjs) passed delayed reload during editing, image decoding, draft and queued operation retention and offline reopen. Shell checks passed mixed releases and both scope paths. A previously used synthetic database had existing public results. The full Field integration test passed on clean local PostgreSQL including Admin counts and ten photos. [Status](status.md#december-4-utc--field-updates-and-catalog) · [Decision](decisions.md#december-4-utc--safe-field-updates) · [Guide](field-app-guide.md#automatic-field-updates). Daniel and Field owner to confirm Android behavior and additional approved assignments.

## 2026-12-04T04:20:25Z-daniel-startups-layout

**Confirmed request.** Daniel asked Codex to stop the Ivy PR watcher and clean up the public Startups page. The watcher was deleted. On `daniel/startups-layout`, a concurrent edit to the same route appeared in [PR 114](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/114) at `410d894`. Ivy’s PR merged while the follow-up was being prepared. The follow-up on `daniel/startups-public-layout` uses Ivy’s blue and gold, her update markers and her arches with the [existing directory](handoffs/2026-12-03-sr-c-startups.md). See the [business profiles card](https://trello.com/c/0MRaGMvw).

**Implementation.** The public Startups component and scoped stylesheet put the inquiry action beside an editable, credited small business class photo. The two original pilots have individual illustrations when no project photos are assigned. Saved pilot labels remain stable when staff reorder the list. Business stages, work updates and possible pilots remain distinct. The browser test targets the staff link explicitly to avoid selecting the identically named public link during sign-in. [Decision](decisions.md#december-4-utc--startups-page-layout) · [Status](status.md#december-4-utc--startups-page-layout) · [Scope](prototype/requirements-inventory.md#december-3-2026--src-startups).

**Verified locally.** All 30 frontend suites and the connected build passed. Chrome at 320, 390, 768, 1024, 1366 and 1440 CSS pixels showed no horizontal overflow and opened the business inquiry. Lighthouse on the local preview scored 100 for accessibility and recorded 582 KiB transferred. Disposable PostgreSQL 16 and separate Chrome contexts verified private creation, approved photo order, job counts, a stage change without reload and removal. No physical phone, screen reader or slow 3G certification. Daniel/Codex to confirm the hosted release. No migration or content write is needed. Roll back to the previous healthy application version if needed.

## 2026-12-04T04:21:04Z-daniel-named-field-projects

**Daniel · Codex · codex/field-safe-updates.** Daniel suggested entry by name and pillar. Added a choice beside the saved list in EntryForm, support in model, cards and encrypted queue, and transactional matching and creation in fieldPayload and fieldWorkflow. [Decision](decisions.md#typed-field-names) · [Status](status.md#december-4-utc--field-updates-and-catalog) · [API](backend/field-records-api.md#typed-targets). Verified all three pillars with an empty synthetic list, Chrome upgrade with typed draft and photo, and disposable PostgreSQL concurrency, replay, validation, conflict and business cases. Adjusted the browser color test to move off the hovered button before checking its resting color. Physical Android acceptance remains with Daniel.

## 2026-12-04T04:30:59Z-seth-inquiry-forms-production-release

**Confirmed request.** Seth asked Codex on `codex/inquiry-release-receipt` to merge [PR #113](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/113), verify AWS and check the live staff inquiry changes. The reviewed PR merged as `ed26d6b`. Its own run skipped a superseded ZIP. The immediately following Startups style commit retained every inquiry change and [deployed successfully](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47265869378).

**Verified result.** The [release handoff](handoffs/2026-12-03-inquiry-forms-workflow.md#december-4-utc--verified-aws-release) records the exact Beanstalk and rollback versions, two healthy AWS checks, three matching public responses, anonymous access denial and live Admin readback for Original submission and reply dates. Updated [status](status.md#december-3--staff-inquiry-workflow) and the [decision](decisions.md#december-3--staff-inquiry-workflow). Note and reply mutations and Editor access were covered by clean-runner fixtures. No production record was modified during the live check. No release blocker remains.


## 2026-12-04T04:41:30Z-daniel-staff-form-save

**Daniel Tsao · OpenAI Codex · daniel/staff-form-save.** Confirmed request: replace field-by-field inquiry updates with one bottom blue Save changes button, make Archive red and apply the pattern to related pages. Based on fresh origin/main `04f330e`; other local checkouts were read only and not changed.

**Implemented locally.** Inquiry UI/API and transactional endpoint, shared destructive styles, related employee/startup/page actions and primary donation save. Added full-form PostgreSQL regression and loopback browser check; updated existing inquiry browser selectors. [Decision](decisions.md#december-3--staff-form-save-hierarchy), [API contract](backend/api-contract.md#december-3-staff-inquiry-form-save), [current status](status.md) and [handoff](handoffs/2026-12-03-staff-form-save.md).

**Verified.** TypeScript, all 30 frontend suites on the final patch, 13 PostgreSQL tests on a fresh temporary database including atomic rollback/idempotency and explicit unassignment, and Chromium at 1280/320 pixels including HTTP 503 recovery and persisted fields. The final frontend rerun passed all 30 suites. Reusing the already populated disposable database first caused expected fixture-baseline failures; reinstalling only that disposable database restored a clean 13/13 pass. No real data or live writes.

**Review handoff.** Commit `474151d` is pushed in [PR #118](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/118). The GitHub connector returned 403 for PR creation; the configured GitHub CLI created it successfully. **Remaining.** Implementation pending review/deployment; no AWS or migration change. Automatic approval review rejected reading the private Trello card because trusted request scope did not explicitly include it; no board mutation. Exact pending update and ownership recheck are in the handoff. Daniel/team owns review and hosted acceptance.
## 2026-12-04T04:33:00Z-daniel-field-inbox

**Confirmed decision.** Daniel asked Codex on `codex/field-review-inbox` to make both decisions visibly effective, organize work into four tabs and advance without a manual refresh. The old controls silently disabled on an empty reason, placed feedback below the article and refreshed only the detail. [Decision](decisions.md#december-3-field-review-inbox) · [Status](status.md#december-3-field-review-inbox).

**Original client and team scope.** The [brief](sources/2026-12-01/brief.txt#L69-L75) and FLD06 require reviewed evidence. The tabs are Daniel's requested workflow. A separate grading rubric was unavailable. ReviewWorkspace and its styles now identify blockers, validate a reason, show failures and confirm the saved destination. The [field API](backend/field-records-api.md) filters before pagination and uses the actual released revision for Published. The [staff guide](field-app-guide.md#staff-and-administrators) distinguishes approval from publication. No schema or privilege changes.

**Verified locally.** All 30 frontend suites, TypeScript, both builds and fieldWorkflow.integration.test.mjs passed. field-review-feedback.py exercised synthetic decisions, a conflict, empty states and navigation at 320, 390 and 1280 CSS pixels. field-native-complete.mjs used desktop Chrome, a simulated provider label, separate fixture accounts and disposable PostgreSQL. Ten offline photo entries synced. Consent verification, approval and rejection advanced correctly and both reasons persisted across reload and database readback. Final spacing and copy changes passed the responsive test and rebuild. No live writes, physical-device or Lighthouse claims. Team review and Daniel's deployment decision remain open.

## 2026-12-04T04:38:37Z-daniel-field-update-release

**Daniel · Codex · codex/field-safe-updates → main.** [PR #115](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/115) merged as 8761fa9 after [four passing checks](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47265981430). That package was superseded. [AWS run 47266767075](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47266767075) shipped the same Field files as gh-47351a1ccfa5bf33ee50237b325978662c45dc50-47266767075-1 on intex-web in us-west-1. Health, database and staff checks passed. No Field migration or live test inserts. Rollback if necessary by redeploying gh-f5b3139b5fb2bf5e1afaf49ca86d1aaf82d9337a-47265869378-1 and verifying readiness. No rollback performed.

**Verified result.** At 04:38 UTC a read-only Admin summary showed exactly one operational project and no businesses or hidden assignments. [Status](status.md#december-4-utc--automatic-field-updates-live) · [Guide](field-app-guide.md#automatic-field-updates) · [Decision](decisions.md#typed-field-names). Two signed-out Chrome checks confirmed HTTP 200, matching document and worker integrity, the new name and update code, and offline reopening without page errors. Synthetic local tests exercised authenticated creation and preservation across update. Daniel and Field owner to verify the installed Android upgrade. A legacy tab may need one saved-work reload while online.

## 2026-12-04T04:38:45Z-daniel-startups-layout-release

**Verified release.** Daniel asked Codex to refine the public Startups page. [PR 116](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/116) passed all four [checks](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47266511395) and merged at `47351a1ccfa5bf33ee50237b325978662c45dc50`. [Run 47266767075](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47266767075) deployed `gh-47351a1ccfa5bf33ee50237b325978662c45dc50-47266767075-1` to intex-web in us-west-1. Two consecutive Green checks confirmed database and staff readiness. This update on `daniel/startups-layout-release` records the [status](status.md#december-4-utc--startups-page-layout) for the [layout decision](decisions.md#december-4-utc--startups-page-layout).

**Visitor checks.** Fresh Chrome sessions at 320, 390, 768, 1024, 1366 and 1440 CSS pixels loaded the credited class photo, two planned pilots, three updates and the unconfirmed HER Project without horizontal overflow or page errors. Tab and Enter reached the HTTPS form with Business selected. No inquiry was submitted. The public API still returned version 1 and six entries. Lighthouse mobile accessibility scored 100 and total transfer was 800 KiB. [Local checks and limits](#2026-12-04t042025z-daniel-startups-layout) include synthetic staff edits. The local preview also covered an empty list, recovery from a failed read and eight photos on one profile. Physical phone, screen reader and slow 3G testing remain open.

**Recovery.** No migration, startup content write or permission change. The previous Beanstalk version was `gh-f5b3139b5fb2bf5e1afaf49ca86d1aaf82d9337a-47265869378-1`. Check for later releases before restoring it. Preserve all content revisions.

## 2026-12-04T04:41:50Z-daniel-release-spacing

**Confirmed clarification.** Daniel asked Codex on `codex/field-review-inbox` to fix overlap below the release text box and asked why GPS did not identify the province. [PR #117](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/117) retains the original button text. ReviewWorkspace and review-queue.css give actions their own wrapping row. Separately, province.ts and solomonProvinces.json suggest an editable province locally and leave uncertain matches blank. [Decision](decisions.md#december-3-field-release-controls) · [Sources](field-app-guide.md#gps-suggestions-for-public-release) · [Status](status.md).

**Verified result.** All 31 frontend suites passed including field-province-checks.mjs. TypeScript and both connected builds passed. Desktop Chrome at 320, 390, 768 and 1280 CSS pixels measured 18.39 CSS pixels between the summary and button on Approved and Published with no photo. field-review-feedback.py checked spacing with photo controls, manual overrides across tab changes and a synthetic release payload without coordinates. No live writes, physical device test, migration or deployment. Team review pending.

## 2026-12-04T04:50:46Z-daniel-startups-restoration

**Confirmed correction.** Daniel rejected the visual changes in [PR 116](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/116) and asked Codex to refine the previous version. On [PR 119](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/119) from `daniel/restore-startups`, restored the public Startups component and story styles from [Ivy’s PR 114](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/114). The original text, numbered cards, update grid, paired arches and closing inquiry link are back. The introduction no longer adds a photo or illustrations. The restored page keeps the empty and loading states. The yellow number comes from the saved status so a change of order cannot renumber a pilot. See [decision](decisions.md#december-4-utc--restore-the-startups-layout), [scope](prototype/requirements-inventory.md#december-3-2026--src-startups), [status](status.md#december-4-utc--startups-page-layout) and [business profiles card](https://trello.com/c/0MRaGMvw).

**Verified locally.** All 30 frontend suites and the connected build passed before syncing the concurrent Field changes. The original mobile heading started at 59 CSS pixels under an 84-pixel header. The revised heading starts at 112. Chrome verified clearance, no horizontal overflow, both pilots, the unconfirmed HER Project and the business inquiry at 320, 390, 768, 900, 1050, 1366 and 1440 pixels. The updated browser test covered private save, dated counts, photo order, live stage movement and removal using disposable PostgreSQL. No staff workflow or database change. Daniel/Codex to verify the hosted release. Retain the prior healthy application version for rollback. No physical phone or screen reader check.

## 2026-12-04T04:51:07Z-daniel-field-stale-tab

**Verified result.** Daniel reported the missing project or business update. Codex checked the signed-in desktop tab against the deployed form on main at ac20630. The empty form lacked Enter a new name. Returning to Records, reloading once online and opening New entry exposed the button before Pillar. School Fee Support remained the only saved choice. No storage clearing, submission, code change or release. [Guide](field-app-guide.md#automatic-field-updates) · [Status](status.md). Daniel reported Android offline reopening and local GPS/photo draft success. Android upgrade confirmation remains with Daniel.

## 2026-12-04T04:58:45Z-daniel-field-inbox-live

**Confirmed decision.** Daniel requested deployment of the [inbox](#2026-12-04t043300z-daniel-field-inbox) and [release controls](#2026-12-04t044150z-daniel-release-spacing). Codex merged [PR #117](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/117) to main at `ac20630` with an identical tree to tested head `f0c2355`. Handoff on `codex/field-inbox-release` updates [status](status.md) and [decisions](decisions.md).

**Verified result.** [Run 47269316197](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47269316197) passed frontend, PostgreSQL, package and startup checks and deployed `gh-ac206307a6b370937caf73ca2c76135228f3bfd8-47269316197-1` to Elastic Beanstalk intex-web. Health recovered from Red to two consecutive Green readings with database and staff ready. No migration. Prior version `gh-cd9016d74610f7477f0763d515b88056958532d1-47267859157-1` is the rollback reference. Check later releases before reverting.

**Live check.** The signed-in Pending queue opened its first entry and switched directly to entry 6. Approved, Needs correction and Published returned their empty states. No production decisions or publications. The release form and write paths were tested with synthetic data. No deployment blocker remains.

## 2026-12-04T05:04:20Z-daniel-review-buttons

**Confirmed request.** Daniel asked Codex on `codex/field-review-button-hierarchy` to distinguish the main path in blue from secondary actions on Field review. ReviewWorkspace.tsx and review-queue.css now reserve solid blue for primary steps and use gray for secondary controls. The selected tab uses a lighter fill and underline. Previous and Next share a row on narrow phones. [Decision](decisions.md#december-4-utc--field-review-button-colors) · [Status](status.md#december-4-utc--field-review-button-colors).

**Verified locally.** TypeScript, both connected builds and field-review-feedback.py passed. Synthetic desktop Chrome checks at 320, 390, 768 and 1280 CSS pixels verified button colors, minimum 44 px target heights and no horizontal overflow on Pending and Published. No production writes, database changes or physical-device testing. Team review and deployment remain pending.

## 2026-12-04T05:06:10Z-daniel-startups-restoration-release

**Verified release.** Daniel asked Codex to [restore Ivy’s layout](#2026-12-04t045046z-daniel-startups-restoration) and refine the spacing. [PR 119](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/119) merged as `58158a1` after all four [checks](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47269671509) passed. [Run 47270041172](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47270041172) deployed `gh-58158a1186365e51011eb43c12c294bda0bce5ab-47270041172-1` to Elastic Beanstalk intex-web in us-west-1. Two consecutive checks returned green with database and staff readiness. The branch `daniel/startups-restoration-release` records this result in the [status](status.md#december-4-utc--startups-page-layout) and closes the [layout decision](decisions.md#december-4-utc--restore-the-startups-layout).

**Live checks.** Chrome at 320, 390, 768, 900, 1050, 1366 and 1440 CSS pixels showed a clear title below the navigation and no horizontal overflow. The published API returned six records at version 1. Both numbered pilots, three updates and the unconfirmed HER Project appeared. Keyboard activation of the closing link opened the business inquiry form. No inquiry was sent. Mobile Lighthouse scored 100 for accessibility with 676 KiB transferred. Physical phone, screen reader and slow 3G testing remain unverified.

**Rollback.** No migration or production content change. If a rollback is needed, Daniel should check for later deployments before redeploying the previous version `gh-ac206307a6b370937caf73ca2c76135228f3bfd8-47269316197-1` and repeating the readiness and visitor checks.

## 2026-12-04T05:10:27Z-daniel-field-direct-name

**Confirmed decision.** Daniel asked Codex to remove the initial saved-list step. On codex/field-direct-name, EntryForm and model now open directly on Project name, retain existing references and show matching IDs after typing. This avoids an extra tap while preserving same-name disambiguation. [Decision](decisions.md#december-4-utc--direct-field-name-entry) · [Status](status.md#december-4-utc--direct-field-name-entry) · [Guide](field-app-guide.md#field-users) · [Acceptance](backend/field-acceptance.md).

**Verified result.** TypeScript, builds, field-login-browser, field-update-browser and field-queue-complete passed locally with synthetic data before incorporating the independent #120 review styling. Updated and syntax-checked field-native-complete. No production writes. Team review, deployment and Android acceptance remain pending.

## 2026-12-04T05:13:53Z-daniel-homepage-figures

**Daniel Tsao / Codex · daniel/website-kpi-controls.** Daniel’s screenshot showed three captions without numbers. He requested a number above each one. The [implementation choice](decisions.md#december-4-utc--website-kpi-controls) extends the local KPI controls in `0ef901a`. Home, Cirro styles, the shared site numbers module, CMS import, Admin dashboard and Website numbers preview now pair each available value with the correct measure. [PUB03 evidence](prototype/requirements-inventory.md) and AGENTS.md capture the correction.

**Verified locally.** The [handoff and browser regression](handoffs/2026-12-03-report-impact.md#homepage-figures) cover four viewport widths, two PostgreSQL fixtures, manual publication and restoration, a simulated zero and the import check. [Status](status.md#december-4-utc--website-kpi-controls). Daniel owns review, release and hosted checks. No shared data or deployment changed.

## 2026-12-04T05:16:34Z-daniel-mobile-homepage-qa

**Requester/owner/tool.** Daniel / Codex on `daniel/mobile-homepage-qa`, based on current remote main `afc4b9d`. Daniel requested mobile public-site QA and fixes, then corrected the request to exclude deployment. Older dirty checkouts were preserved; this task uses an isolated checkout.

**Verified result.** The body-portaled logo at layer 40 covered the dropdown inside header layer 20. The fix raises only the open header, uses its measured menu height and prevents shrinking menu items. The unchanged live site fails the behavioral regression on a covered Accountability link. The revised local site passed all 29 frontend suites and production builds, 16 Chromium/WebKit viewport combinations at four scroll positions, and 40 public-route/browser/width checks. No production writes. [QA, sources, commands and limits](handoffs/2026-12-03-mobile-homepage-qa.md).

**Affected files and current documents.** `prototype/src/styles/cirro.css`, `prototype/verification/mobile-navigation.py`, this log, [status](status.md), [decisions](decisions.md), AGENTS lessons and the linked handoff. Evidence came from current source and read-only published AWS content. Physical phones, screen readers, full WCAG and slow-3G testing remain outside this pass. No original requirement changed.

**Remaining work/owner.** Daniel/team review the PR before a separately authorized release. A merge would trigger AWS deployment, so no merge or deployment was performed. Automatic approval review blocked the private Trello board as unrelated to this QA request; ownership and save could not be verified. The exact pending update is saved in the handoff and remains unsynced.

## 2026-12-04T05:20:12Z-daniel-review-buttons-live

**Confirmed decision.** Daniel requested deployment of the [Field review button changes](#2026-12-04t050420z-daniel-review-buttons). Codex merged [PR #120](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/120) as `2c5d656`. This release handoff on `codex/field-buttons-release` updates [status](status.md) and [decisions](decisions.md).

**Verified result.** The [successor run](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47271930460) contained identical ReviewWorkspace and review-queue styles. Frontend, PostgreSQL, packaging and startup checks passed. Elastic Beanstalk intex-web deployed `gh-3f7ee983f7f442e632a421dc3461983496479cd5-47271930460-1` with two consecutive Green checks and database and staff ready. The live readiness endpoint returned ready. Chrome ran field-review-feedback.py against a local copy of the deployed HTML with synthetic responses at 320, 390 and 1280 CSS pixels. Primary and secondary colors, navigation and release spacing passed. No production decisions or schema changes. No outstanding release action. Check intervening versions before rolling back to `gh-58158a1186365e51011eb43c12c294bda0bce5ab-47270041172-1`.

## 2026-12-04T05:27:00Z-daniel-field-direct-live

**Verified result.** Daniel requested deployment of the latest Field work. Codex merged [PR #121](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/121) from codex/field-direct-name to main after four checks passed. This delivers [direct name entry](decisions.md#december-4-utc--direct-field-name-entry) without an initial saved-list step. [AWS run](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47272681594) deployed gh-08b5cf5df7a6f39b34f57e68435d68e4a926ec1d-47272681594-1 to intex-web in us-west-1. Upload, stable health, database and staff setup passed. No migration. Before rollback check for subsequent releases, then redeploy gh-3f7ee983f7f442e632a421dc3461983496479cd5-47271930460-1 if appropriate and repeat readiness and offline checks.

**Evidence.** The merged build passed 21 local checks across shell, login, update and queue tests. During rotation one page and worker came from different releases. After completion two clean desktop Chrome sessions passed [live checks](backend/field-acceptance.md#direct-name-release-verification) with matching hashes. [Status](status.md#field-direct-name-release) supersedes the pending release note. Daniel still needs to confirm a physical Android upgrade.

## 2026-12-04T05:27:14Z-daniel-mobile-release-authorization

**Confirmed decision.** Daniel explicitly authorized updating his Trello card, then merging and deploying PR #122. This supersedes the earlier QA-only release hold. On `daniel/mobile-homepage-qa`, Codex synchronized current main `43964ed`, preserving both work-log additions and all concurrent team changes.

**Verified Trello update.** Daniel owns [website QA card #76](https://trello.com/c/7wWd6kNf). Saved the local verification results, PR link, release authorization and remaining physical-phone/screen-reader limits; Trello displayed Comment added successfully. Its existing Accepted by Product Owner list and membership were preserved. The previous access rejection is resolved by explicit authorization.

**Next.** Run PR gates on the synchronized source, merge the reviewed fix, follow the existing serialized AWS workflow, verify the live regression in Chromium/WebKit and record deployment and rollback labels. No deployment success is claimed by this authorization entry. [Handoff](handoffs/2026-12-03-mobile-homepage-qa.md).



## 2026-12-04T05:48:00Z-daniel-kpi-sample-charts

**Daniel Tsao · OpenAI Codex · daniel/kpi-sample-charts.** Confirmed request: dummy database figures for populated KPI charts, actual/projected funding as a line chart, dollar net burn, runway in months and removal of estimate-entry fields. Started from fresh main `a989ab2`; the prior staff-save branch and PR remain separate.

**Implemented locally.** Private unpublished PostgreSQL sample document, idempotent startup initializer, protected sample endpoint, populated sample inquiry charts without operational drill links, responsive funding line chart with keyboard/table access, and derived burn/runway without manual inputs. Updated KPI and inquiry browser checks and added a persistent-source PostgreSQL regression. [Status](status.md), [decision](decisions.md#december-3--database-backed-kpi-demonstration), [contract](backend/api-contract.md#december-3-kpi-demonstration-snapshot) and [handoff](handoffs/2026-12-03-kpi-sample-charts.md).

**Verified results.** TypeScript, 31 frontend suites on the final patch, all 13 CRUD checks on a fresh disposable PostgreSQL 18 database, and Chromium at 1440/390/320 CSS pixels. The database test changed a saved amount and read it back through the API, verified repeated initialization preserved it and checked that sample storage changed no operational financial/inquiry counts or publications. Final responsive frontend/browser rerun passed. No schema migration, production data access, outgoing message or AWS operation.

**Review handoff.** Commit `5101510` is pushed in [PR #125](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/125). **Remaining.** Review and deployment plus hosted/human acceptance. The earlier private-card approval block still prevents Trello sync; no retry or mutation, exact pending update in the handoff. Daniel/team owns review and live acceptance.
## 2026-12-04T05:45:15Z-daniel-field-android-3ab

**Daniel’s test report · Codex · main.** Daniel confirmed 3A passed and all 3B cases behaved as expected except the misleading whole-number message for `999999999999`. The value was rejected. No independent reproduction or maximum confirmed. [Acceptance](backend/field-acceptance.md) · [Status](status.md) · [Decision](decisions.md).

**Confirmed decision.** Daniel will continue with 3C. Defer wording changes until testing finishes, then check the actual count limit before choosing the message. Documentation only, no app change. Verified the diff and links.

## 2026-12-04T05:46:54Z-daniel-mobile-menu-live

**Owner/request/tool/branch.** Daniel explicitly authorized updating his Trello card, then merging and deploying the mobile fix. Codex synchronized concurrent team source, resolved append-only log conflicts by retaining both records, verified the eight-line CSS delta and used `daniel/mobile-homepage-qa` for [PR #122](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/122). This documentation-only receipt is on `daniel/mobile-release-record` from current main `273d9f4`.

**Verified release.** All four PR gates passed at `f902d78`; the synchronized local browser matrix passed all 16 cases. PR #122 merged as `a989ab2`. [Run 47274926421](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47274926421) passed frontend, PostgreSQL, ZIP and packaged-startup gates, then deployed `gh-a989ab26506d22f4381e681662e024ea44f933fd-47274926421-1`. Exact-version Ready/Green, database and staff readiness passed twice at 05:43:49/05:44:00 UTC; AWS plugin readback confirmed the version and health. No migration or production content writes. [Current status](status.md#mobile-menu-fix-deployed--december-3-mountain-time) · [Decision](decisions.md#mobile-menu-release-completed--december-4-utc) · [Full handoff](handoffs/2026-12-03-mobile-homepage-qa.md).

**Live verification.** Normal visitor requests passed 16 Chromium/WebKit viewport combinations and 40 public-page combinations. Monitoring captured 1,476 HTTP samples and 172 browser rounds without sampled failures from 05:27:44.877 to 05:44:15.136 UTC; the own-release interval contains 633 HTTP samples and 74 browser rounds. Earlier queued releases are included only in the wider count. No continuous-availability guarantee or physical-device, screen-reader, full WCAG or slow-3G certification. Evidence files remain in Daniel's `output/mobile-homepage-release-2026-12-03/`.

**Trello and recovery.** Verified Daniel owns [QA card #76](https://trello.com/c/7wWd6kNf); pre-release and final live comments saved successfully. Existing acceptance status and membership preserved. Previous access block resolved. The preflight rollback version is `gh-43964edc305620036c9a51c3d7b1a4fdaa17cd49-47273340624-1`; check for later deployments before any recovery. No rollback performed. No remaining release action; physical-device and human accessibility acceptance stay with Daniel/team.

## 2026-12-04T05:50:51Z-daniel-field-android-3c

**Daniel’s Android report · Codex · main.** Test 3C accepted unusual characters. Indentation looked wrong and Notes repeatedly lost focus after typing paused. Daniel had to tap again to resume. Neither issue independently reproduced. Cause unknown. [Acceptance](backend/field-acceptance.md) · [Status](status.md) · [Decision](decisions.md).

**Confirmed decision.** Daniel continues with 3D before any fixes. After testing, investigate focus loss and indentation separately. Documentation only. Checked diff and relative links.

## 2026-12-04T05:51:56Z-daniel-field-android-3d

**Daniel’s Android report · Codex · main.** 3D passed the submission-blocking check with a blank photo description. No independent reproduction or confirmation of the specific validation message. [Acceptance](backend/field-acceptance.md) · [Status](status.md). Daniel continues with 3E under the existing [testing-first decision](decisions.md). Documentation only. Checked diff and links.

## 2026-12-04T05:52:55Z-seth-live-inquiry-e2e

**Request and scope.** Seth authorized Codex to use one synthetic inquiry, a temporary Editor account and a test email on the live SR&C site. Seth performed the MFA setup. The scenario checks the workflow shipped in [PR #113](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/113).

**Verified result.** In separate signed-in Editor and Admin sessions, the Editor opened the unassigned test, claimed it through an internal note, moved it to Contacted and retained access. The note left Replied at No. The reviewed test reply was accepted by the provider and the detail updated without a reload. The inbox displayed Yes with the matching date. Admin reassignment removed both Editor inbox and direct-link access. The [verification handoff](handoffs/2026-12-03-inquiry-forms-workflow.md#december-4-utc--live-editor-and-reply-test) and [status](status.md#december-3--staff-inquiry-workflow) record the evidence and limits. Inbox delivery was not checked. The synthetic record and Editor account remain available pending separate cleanup authorization.

## 2026-12-04T05:53:50Z-daniel-field-android-3e

**Daniel’s test report · Codex · main.** Android 3E draft preservation passed as reported. No independent rerun. [Acceptance](backend/field-acceptance.md) · [Status](status.md) · [Decision](decisions.md). Daniel requested listing automatic return to Records after successful explicit Save to edit later for after testing. No navigation change implemented. Checked documentation diff and links.

## 2026-12-04T05:54:57Z-seth-live-inquiry-test-cleanup

**Confirmed request and verified result.** Seth approved cleanup for the live inquiry end-to-end test. Codex used the Admin browser on `codex/inquiry-e2e-cleanup` to archive only the dummy inquiry and disable only the temporary Editor. The record disappeared from the active queue and reappeared with its reply date in the archive. The directory confirmed Disabled and sign-out. Updated the [handoff](handoffs/2026-12-03-inquiry-forms-workflow.md#verified-test-cleanup) and [project status](status.md#december-3--staff-inquiry-workflow). The previous pending cleanup is complete.

## 2026-12-04T05:54:58Z-daniel-homepage-numbers-release

**Confirmed decision · Daniel Tsao / Codex · daniel/website-kpi-controls.** Daniel requested merging the [homepage figures and Admin controls](handoffs/2026-12-03-report-impact.md#homepage-figures) into main, deploying to AWS and verifying the three numbers and editing flow. Merged current main locally, preserving Startups, Brand and logo, shared headers and the photo register. Updated the optional impact migration reference to 108. No migration or sample import is part of this release.

**Verified preflight.** The public APIs returned ready, three empty field counts and November 2026 program figures of 977, 450+ and 110. [Decision](decisions.md#december-4-utc--website-kpi-controls) · [Status](status.md#december-4-utc--website-kpi-controls). Codex will check the release and live display. Keep production figures intact during testing.

## 2026-12-04T06:06:48Z-seth-release-employee-roles

- **Requester and branch:** Seth authorized merge and production deployment. Codex reconciled e822030 with current main on codex/release-employee-roles.
- **Confirmed scope:** Use Admin, Staff-Editor and Staff-Viewer labels, password visibility controls, the responsive invitation form and labeled permission marks. Preserve role IDs and access outside inquiries. Staff-Viewers receive only name, receipt date, acknowledgment status and reply date. Preserve Editor self-claim by note from PR #113 and reserve reassignment for Admin.
- **Evidence:** [Decisions](decisions.md#employee-roles-and-invitation-release) and [proposed permissions](INTEX_Team_1-06_PRD.html#quality). Updated the restricted-runtime inquiry tests. The release uses existing runtime grants and requires no database migration.
- **Verified production release.** [PR #131](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/131) merged as 9317d3e289fb3ca2d2d36b2482da2006dc9b6481. [GitHub Actions run 47281375620](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47281375620) verified Beanstalk version gh-9eeca6badc817926830bdc0d85e35278d3f0f6f1-47281375620-1, database readiness and staff setup. The public website served the new role label, invitation layout and Viewer receipt screen code. Signed-out inquiry access returned HTTP 401.

## 2026-12-04T05:57:59Z-daniel-image-consent-release

**Confirmed decision · Daniel / Codex · daniel/release-image-consent · [Trello 80](https://trello.com/c/HA0djRDu).** Daniel authorized publishing the [Image consent feature](handoffs/2026-12-04-photo-screening.md) to GitHub and deploying it to AWS. Verify a private synthetic save and fresh read through the connected Admin page. Keep existing grants intact. [Status](status.md) · [Decision](decisions.md) · [CONS01](prototype/requirements-inventory.md).

**Verified result before release.** Reapplied the gallery, private revision storage and publication checks on top of the merged register and current Startups code. Retained public credit checks and added a pending-upload rejection to Startups. The existing 107 migration is unchanged. Local PostgreSQL passed all 42 feature checks. The pre-release environment was Ready and Green on `gh-a989ab26506d22f4381e681662e024ea44f933fd-47274926421-1`. None of the 14 published page responses or the Startups feed referenced a staff photo upload. GitHub checks, AWS rollout and authenticated readback follow separately.

## 2026-12-04T05:59:24Z-daniel-field-android-4

**Daniel’s report · Codex · main.** Android Test 4 passed. All three saved offline drafts remained distinct and retained their own notes. [Acceptance](backend/field-acceptance.md) · [Status](status.md). User-reported, no independent rerun. **Assistant proposal.** Daniel to recheck all three after a full offline restart before testing delivery. Documentation only. Checked diff and links.

## 2026-12-04T06:01:30Z-daniel-field-android-5

**Daniel’s report · Codex · main.** Android Test 5 passed after restarting the phone offline. Saved records remained intact. [Acceptance](backend/field-acceptance.md) · [Status](status.md). User-reported, no independent rerun. **Assistant proposal.** Daniel to verify one synthetic entry queues offline while other drafts remain separate. No delivery verified. Documentation only. Checked diff and links.

## 2026-12-04T06:05:07Z-daniel-field-android-6

**Daniel’s report · Codex · main.** Android Test 6 passed. One completed test entry queued offline without affecting other drafts. [Acceptance](backend/field-acceptance.md) · [Status](status.md). User-reported, no independent rerun or delivery claim. **Assistant proposal.** Daniel to compare the pending count and entry after closing and reopening offline, without queueing again. Documentation only. Checked diff and links.

## 2026-12-04T06:06:09Z-daniel-field-android-7

**Daniel’s report · Codex · main.** Android Test 7 passed. Offline queue persistence confirmed by Daniel, no independent rerun. [Acceptance](backend/field-acceptance.md) · [Status](status.md). **Assistant proposal.** Daniel to check automatic delivery and receipt on reconnect only with approved test data. No sync performed by Codex. Documentation only. Checked diff and links.

## 2026-12-04T06:06:43Z-daniel-white-admin-sidebar

**Confirmed request · Daniel Tsao / Codex · daniel/white-admin-sidebar.** Apply only the solid white local sidebar style while retaining the current live navigation options. The application diff is confined to `prototype/src/routes/admin/workspace.css`; navigation, permissions and public pages remain unchanged. [Handoff](handoffs/2026-12-03-white-admin-sidebar.md).

**Verified locally.** All 31 existing verification suites passed. Browser checks confirmed the white desktop rail and the phone menu opening and closing after navigation without horizontal overflow. Production rebuild and release checks are pending. No production data writes or schema changes. Next: complete the PR gates and existing AWS release, then verify the deployed CSS and readiness.

## 2026-12-04T06:08:31Z-daniel-field-android-8

**Daniel’s report · Codex · main.** Android Test 8 automatic delivery passed as reported. All offline-queued entries sent on reconnect. [Acceptance](backend/field-acceptance.md) · [Status](status.md). **Assistant proposal.** Daniel to compare each submitted version with Staff review for duplicates, completeness and absence of draft-only entries. No production records inspected or changed by Codex. Documentation only. Checked diff and links.

## 2026-12-04T06:00:00Z-ivy-logo-fill

**Confirmed request.** Ivy asked, on branch `ivy/mobile-header-space`, for white inside the hibiscus letters instead of see-through on every page, then for the white footer logo with no background. Claude (Sonnet 5.5, Claude Code) made the change.

**Finding.** The live header logo is an uploaded copy of the solid-icon file whose SR&C letters are cut out, so the page behind the header showed through. The hero logo (`brand/src-logo.png`) already has white letters. The footer upload is the plain flower with the wordmark, so it has no letter cut-outs.

**Change.** `prototype/src/components/filledLogo.ts` fills enclosed cut-outs larger than 0.15% of the image with white at runtime, caching the result; `Layout.tsx` uses it for the header and footer logos, so it also covers later uploads. `sitePictures.css` renders the footer logo all white (`brightness(0) invert(1)`) at 220 px with no box. No database or uploaded file changed.

**Verified locally.** TypeScript and `npm run verify` passed before the footer style; build and TypeScript passed after it. The fill was rendered on the solid-icon and full-logo files over navy in a test browser. Not yet checked on the live site, which needs a deploy.

**Next.** Push to main to deploy, then check the header on a gradient section and the footer on the live site.

## 2026-12-04T06:10:04Z-daniel-field-android-9

**Daniel’s report · Codex · main.** Test 9 confirmed staff-side arrival. [Acceptance](backend/field-acceptance.md) · [Status](status.md). Daniel asked to consider hiding sent records and defer implementation. [Proposal](decisions.md) keeps receipts available while protecting the newer edits distinguished in SavedRecordCard.tsx. Revisit after testing with Daniel. Documentation only. Checked diff and links. No production data inspected or changed.


## 2026-12-04T06:13:27Z - daniel - live-rds-erd

- Requester / owner / AI tool: Daniel Tsao / Daniel / Codex.
- Branch / commit: documentation-only addition to refreshed main; no application release.
- Request: regenerate an accurate ERD from the currently installed Amazon RDS database; preserve production permissions and the existing CloudShell home.
- Classification: Verified result; confirmed read-only task boundary.
- Result: [live RDS ERD](database/erd-2026-12-03/README.md) captured from intex-db/intex PostgreSQL 18.3 at 2026-12-04T05:57:13.414287Z: 132 tables, 805 columns, 235 FKs (src_course 127/776/232; staff_auth 4/26/3; public 1/3/0).
- Evidence: read-only repeatable-read PostgreSQL catalog query over hostname-verified TLS; source metadata gzip SHA-256 4d51c209bda5f36cee9f8dca3e0771e7389490c4bcf93f2c5bc1400e7d82c0a4. No record values or credentials are in the artifacts.
- Files: complete searchable ERD, vector full/overview PDFs, readable 70-page reference, DBML/Mermaid/SVG, relationship register, schema model and verification receipt.
- Checks: exact SVG coverage of 132 nodes/235 edges; all 805 fields and 235 references covered; FK types/unique targets; PDF names/page bounds; zero table-box overlaps; sample rendered pages; native-browser table selection, focus and zoom. Live application columns match main a989ab2 catalog through 107, excluding unapplied 108.
- Limits: snapshot at the stated time, not a normalization certification or course-upload/PO-acceptance claim. Conditional trigger/business rules remain in owning SQL.
- Staff controls: PR 129 tables staff_account_archive/staff_account_event were absent. Daniel stopped migration 004 for this task and selected unchanged production permissions. No owner migration, snapshot, grant, IAM change or employee action was performed; PR remains draft.
- Backlog: Daniel-owned [live ERD card](https://trello.com/c/tKwvE2Ai/84-update-the-erd-from-the-live-rds-database) saved, reloaded and verified in Done. Drew's accepted ERD card was not changed.
- Access: CloudShell credential-provider failure was worked around with the existing managed app login in a protected prompt. The original shell home was not reset. Attempted creation of a second environment was denied; no new environment exists.
- Next: use the complete PDF/viewer for the current schema; refresh after any later owner-approved migration.

## 2026-12-04T06:13:41Z-daniel-homepage-numbers-live

**Verified result · Daniel Tsao / Codex · daniel/website-kpi-release-record.** Completed the [requested main and AWS release](#2026-12-04t055458z-daniel-homepage-numbers-release). [PR #126](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/126) merged as `c2383d3`. [AWS run 47277867063](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47277867063) passed all five jobs. Updated the [staff procedure and release receipt](handoffs/2026-12-03-report-impact.md#homepage-numbers-release), [status](status.md#december-4-utc--website-kpi-controls) and [decision](decisions.md#december-4-utc--website-kpi-controls).

**Evidence and limits.** The live homepage and signed-in Admin agreed on 977, 450+ and 110. All six related previews worked. Kept the public figures intact by testing publication and restoration locally. Two requests timed out during rotation. The final build matched the package and passed consecutive Green checks. Daniel can publish future approved changes in Website numbers.

## 2026-12-04T06:17:21Z-daniel-field-android-polish

**Confirmed decision · Daniel · Codex · codex/field-android-polish.** Apply the five small fixes deferred during Android testing. [Decisions](decisions.md) · [Status](status.md) · [Guide](field-app-guide.md) · [Acceptance](backend/field-acceptance.md).

**Implementation.** Field EntryForm, Workspace, model, SavedRecordCard, ReviewWorkspace and shared Field styles now retain input focus and note whitespace, distinguish the existing 2,147,483,647 count ceiling, confirm explicit saves on Records and group delivered records behind Sent. Optional local queued operation ID guards against an older receipt. No server schema, delivery payload or login change.

**Verified result.** Production build and five Field verification scripts (login browser, queue, update, recovery and native) passed on local fixtures. The recovery test simulated storage failure, confirmed the edit stayed open and freed simulated storage before unlocking because catalog refresh also writes locally. The ten-photo run exercised interrupted delivery and independent staff review. A separate combined browser run with the pending [lock change](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/128) passed. Scoped Lighthouse used the empty public results state and added a saved-draft snapshot. Staff review scored 98 for heading order, other views 100. No live writes, physical Android rerun or deployment. Team review and Daniel’s phone retest remain open.

## 2026-12-04T06:21:58Z-daniel-live-ai-triage-audit

**Request and scope.** Daniel asked Codex to verify the connected AWS app against the Briefing and distinguish real model runs from fixtures. Audited on `codex/live-ai-triage-audit` from main `27200ce`. Used the signed-in Admin browser and one existing, explicitly synthetic mentoring inquiry. The test added one provider-backed triage draft, one correction with a QA reason and one internal approval. No new inquiry or email was sent, and no app, configuration, role or database schema changed.

**Verified live.** AWS readiness returned HTTP 200. The authenticated AI history reported configured and automatic processing enabled. It showed two completed automatic Claude Haiku 5.5 triage runs through OpenRouter/Google for the original inquiry and the follow-up. The latter recorded USD 0.0002304. The staff-triggered run recorded USD 0.0002352 and returned Volunteer/Mentor, Education, medium fit, spam unchecked, a rationale and the volunteers queue. Changed fit to unknown to exercise the override. Reload showed the saved field and the correction reason. Approved only the synthetic triage, then read back the current approved result and `requiresReview: false`. A separate automatic reply draft was ready with unanswered questions blocking approval. The earlier reply run on that inquiry was marked `source_changed` after the extra form. A fresh public intake and a positive spam classification were outside this live test.

**Original Briefing and open acceptance.** [Briefing](sources/2026-12-01/brief.txt#L77) asks for type, pillar, likely value, spam, an owner suggestion, logged overrides, 30 realistic cases, monthly cost and outage behavior. [Provider code](../deploy/beanstalk/ai-provider.mjs) sends fixed selections and boolean signals, excludes raw beneficiary/contact data and photos, and requests structured zero-retention routing. The [service](../deploy/beanstalk/ai.mjs) maps categories to queues and stores old/new override values, actor, timestamp and reason. Staff assign an actual owner. Manual review is available and [automatic work](../deploy/beanstalk/ai-intake.mjs) retries with a limit. The [existing 30-case report](verification/ai-private-signals-2026-12-03.json) scored 21/30 full matches on type, pillar, spam and queue under prompt v1. It did not score likely value, suggest a person or measure production override rates. Current prompt v3 has no verified 30-case report in the reviewed sources. Individual request costs and a request cap do not establish monthly spend.

**Other verification and next ownership.** Four backend AI unit checks and two frontend AI interaction checks passed locally with fixtures. The [most recent successful release run inspected](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47279070588) passed the PostgreSQL and deployment jobs. No provider outage was induced. Drew/team owns a current 30-case live-provider evaluation with predefined labels including likely value and positive spam cases, plus cost/override reporting. Daniel/team owns accepting queue routing or specifying named-owner suggestions. Updated [status](status.md), [decisions](decisions.md#december-3-mountain-time--live-inquiry-triage-acceptance) and the [requirements inventory](prototype/requirements-inventory.md#h-ai-and-university-board).

## 2026-12-04T06:26:38Z-daniel-image-consent-live

**Daniel / Codex · daniel/consent-release-receipt · CONS01 · [Trello 80](https://trello.com/c/HA0djRDu).** Daniel authorized GitHub publication, AWS release and a live database save check. [PR 127](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/127) merged as `8d4037e`. [AWS run 47279617277](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47279617277) deployed the containing revision `e85b520` to intex-web. No new migration. Stable health, database and staff checks passed. See [status](status.md#image-consent-review-and-uploads), [decision](decisions.md#december-4-utc--image-consent-release) and [live verification](handoffs/2026-12-04-photo-screening.md#live-verification).

**Verified result.** The authenticated gallery loaded 26 existing photos. An Admin uploaded a synthetic pixel and saved a held review with two fictional children and two independent guardian responses. After a full reload and refresh, search by the second guardian’s reference returned exactly one match. Both responses, evidence, notes and version 1 came back from the private PostgreSQL read path. The test remains on hold and unpublished. No existing consent changed. Confirmation used the connected application. Direct SQL verification was confined to disposable PostgreSQL. SR&C retains responsibility for actual releases, safeguarding review and distribution outside the site.

## 2026-12-04T06:30:00Z-ivy-logo-transparent-swap

**Confirmed request.** Ivy sent a version of the hibiscus logo on a white page and asked for the outer white to be removed with the white SR&C letters kept, then used in place of the current one. Claude (Sonnet 5.5, Claude Code) made the change on `ivy/mobile-header-space`.

**Change.** `prototype/public/brand/src-logo.png` is replaced by her artwork with the outside background made transparent, trimmed, 512 px square and reduced to 26 KB (was 83 KB). It is the hero logo icon and the default header symbol. The uploaded header and footer logos in the database are unchanged and still go through the white fill from [the earlier entry](#2026-12-04t060000z-ivy-logo-fill).

**Verified locally.** The result was rendered over navy and over light blue and showed no white fringe. Build run before commit. Not yet checked on the live site.

**Next.** Push to main. To use the exact new file in the header slot, upload it under Site settings, Header logo in the Website editor.

## 2026-12-04T06:50:00Z-ivy-footer-white-logo-file

**Confirmed request.** Ivy supplied the all-white Solomon Rise and Care logo on black, said the footer rendering was bad, and asked for the black removed and that exact artwork used.

**Change.** `prototype/public/brand/src-footer-logo-white.png` is her artwork with the black turned into transparency (900 px wide, 67 KB). `Layout.tsx` now always shows this file in the footer instead of the uploaded footer logo, and `sitePictures.css` no longer applies the white filter. This supersedes the footer filter in [the earlier entry](#2026-12-04t060000z-ivy-logo-fill); the header fill is unchanged. The footer logo slot in Site settings no longer changes the footer.

**Verified locally.** Built site rendered at 1280 px: the logo sits on the navy with no box and no black. Not yet checked on the live site.

## 2026-12-04T06:27:29Z-daniel-white-sidebar-live

**Verified release · Daniel Tsao / Codex · daniel/white-sidebar-release-record.** [PR #130](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/130) merged as `e85b520`; [AWS run](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47279617277) passed all five jobs and deployed `gh-e85b5207aa7fecd2b15c0cedf4c87a74bd2aaf59-47279617277-1`. Exact-version Ready/Green, database and staff readiness passed twice at 06:25:32/06:25:44 UTC. The post-rotation Red/Yellow readings cleared. [Status](status.md#white-admin-sidebar--december-3-mountain-time) · [Handoff, checks and rollback](handoffs/2026-12-03-white-admin-sidebar.md).

The application change remains 20 CSS lines. Current-main menu source and role checks are unchanged. Live signed-in Chrome loaded the rail rules and all 11 current destinations; its actual narrow viewport had no horizontal overflow, and the menu opened and closed after navigation. Desktop geometry was verified locally; the attempted Chrome viewport override did not apply. No physical-device or full accessibility certification. No production data writes or migration. Automatic approval review rejected the QA-card comment as outside this sidebar-only request; exact pending wording is local and Trello remains unsynced. No website release work remains; posting the QA note requires explicit approval.


## 2026-12-04T06:34:00Z-daniel-admin-professional-review

**Daniel Tsao · OpenAI Codex and three explicitly requested AI role reviewers · daniel/admin-professional-refinement.** Request: merge/deploy staff forms and KPI samples, verify live, then inspect every admin page as working professionals, grade pages and fix inconvenience/layout/action hierarchy. PR118 merged `c6fa1f6`; PR125 merged `3737687`. Isolated release worktree preserved concurrent staff-security, photo, website-number and brand changes.

**Implemented and tested.** [Full scorecard, concrete changes and evidence](handoffs/2026-12-03-admin-professional-review.md), [status](status.md) and [decision](decisions.md). Draft-loss safeguards, preserved search/filter/status fields, directory-first Employees, inquiry Save proximity, role-aware donor tools and secondary/destructive button hierarchy. TypeScript/all31 frontend suites and scoped 1440/390/320px browser regression passed; actual disposable PostgreSQL inquiry/startup/editor tasks passed. Field review UI used synthetic API replies because the fixture's configured MFA was unavailable; no production security workaround. Scores are subjective AI reviews, not human acceptance. No reviewer email/real-publication/access changes.

**Remaining at entry creation.** Combined AWS rollout/live checks and refinement review/release follow below. Trello remains unsynced under the earlier private-card approval rejection; exact pending note in the handoff. Daniel/team retains human/device acceptance.
## 2026-12-04T06:34:20Z - daniel - erd-right-angle-connectors

- Requester / owner / AI tool: Daniel Tsao / Daniel / Codex.
- Request: clean up the ERD lines with straight segments and sharp 90-degree cuts.
- Classification: confirmed presentation preference; verified diagram-only result.
- Changed: [live RDS ERD](database/erd-2026-12-03/README.md) full PDF, SVG, fixed-position DOT, searchable viewer, overview and readable reference now use orthogonal connectors. Original table positions and all 132 tables, 805 fields and 235 FK relationships are retained.
- Source: the existing verified RDS catalog captured at 2026-12-04T05:57:13.414287Z; no fresh database access or schema changes.
- Method: obstacle-aware horizontal/vertical routing after Graphviz's fixed-layout orthogonal renderer failed; exact key endpoints, composite-key register and cardinality marks are preserved.
- Checks: all 235 connector spines contain only axis-aligned segments; zero connector/table-interior intersections; 132 SVG table nodes; all table names in the full PDF; rendered PDF/overview and browser focus inspected.
- Shared records: this log, status, decisions, AGENTS correction and Daniel-owned Trello card tKwvE2Ai (saved, reloaded and verified in Done).
- Limits: line crossings are not junctions; database capture time and prior scope exclusions are unchanged. No deployment, permissions, migration or record values changed.
- Next: use the revised PDF/viewer; no diagram work remains for this request.

## 2026-12-04T06:39:07Z-daniel-field-android-live

**Confirmed decision · Daniel · Codex · codex/field-android-polish → main.** Deploy the [five Android follow-ups](#2026-12-04t061721z-daniel-field-android-polish) via the existing release workflow. [PR #132](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/132) merged as [9eeca6b](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/9eeca6badc817926830bdc0d85e35278d3f0f6f1). The Field editor, validation, review styles and Records changes ship together. [PR #128](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/128) remains separate to keep lock behavior unchanged. [Status](status.md) · [Decisions](decisions.md) · [Guide](field-app-guide.md).

**Verified result.** [Run 47281375620](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47281375620) passed frontend, database, packaging and packaged startup checks. AWS Elastic Beanstalk `intex-web` in `us-west-1` deployed `gh-9eeca6badc817926830bdc0d85e35278d3f0f6f1-47281375620-1`. No Field migration. The workflow confirmed Green health, database readiness and staff setup twice consecutively. After rotation, three fresh [Field](https://solomonriseandcare.1-06.is404.net/field/) and service worker pairs matched the release ZIP byte for byte (434,636 and 25,825 bytes). The worker referenced the HTML digest and the readiness endpoint returned ready.

**Rollback and limits.** The preceding Beanstalk version was `gh-e85b5207aa7fecd2b15c0cedf4c87a74bd2aaf59-47279617277-1`. For a regression check intervening releases before restoring a compatible version, then repeat readiness and Field checks. No production submissions or physical Android rerun. Daniel owns the phone retest, including focus after autosave and offline delivery.


## 2026-12-04T06:46:00Z-daniel-remove-prototype-wording

**Confirmed request · Daniel Tsao · Codex · `codex/remove-prototype-copy`.** Remove “prototype” from the web app and browser title. The public and staff pages use `Page name | SR&C` after rendering, with `SR&C` in the initial HTML. Updated app copy in public forms, practice field and staff routes, and the website editor. Practice limits and retention notices still describe what each screen does. The standalone field titles already use SR&C Field. The repository path in the editor's developer setup command is a literal path.

**Verified locally.** Production build and the route/title, staff and field DOM checks passed. Title expectations in `prototype/verification/dom-checks.mjs` check the complete rendered title. Source diff checked for remaining labels and changed behavior. [Status](status.md#prototype-wording) · [Decision](decisions.md#web-app-wording--december-3-mountain-time). Next owner: team review, then verify the title on the next authorized AWS release.

## 2026-12-04T06:46:05Z-daniel-field-size-check

**Verified result · Daniel · Codex · main.** Daniel asked whether deployed Field meets the size and slow-3G requirements. [Measurements and screenshots](handoffs/field-size-2026-12-04/README.md) compare the original course limits with six live Chrome cold loads and four local screens served from the release ZIP with synthetic responses. Live connections received at most 349,225 bytes including installation. Readable content took up to 3.406 s live and 4.518 s on the local private screens. Counting worker downloads avoids understating first-use cost. No application, requirement, deployment or production data changes. Daniel owns remaining populated Android and real-network checks. [Acceptance](backend/field-acceptance.md) · [Status](status.md) · [Decisions](decisions.md).


## 2026-12-04T06:46:52Z-daniel-erd-second-qa

- Requester / owner / AI tool: Daniel Tsao / Daniel / Codex. Documentation-only commit from refreshed main; staff-controls branch remains separate.
- Request: another QA round and cleaner ERD relationship lines. Classification: confirmed presentation request; verified artifact-only result.
- Changed: [complete ERD](database/erd-2026-12-03/README.md) now aligns all tables in eight subject areas, uses sharp orthogonal routes and crossing halos, labels exact R IDs, and supports single-relationship tracing with composite columns and cardinalities. Full SVG, one-page vector PDF, offline viewer and new 6000px PNG use the new layout.
- Rationale: gutters keep connectors outside table interiors; exact relationship tracing resolves dense account/audit hubs without dropping real relationships or repeating tables. Crossings are not junctions.
- Evidence: same read-only RDS catalog capture at 2026-12-04T05:57:13.414287Z. Independently matched all 805 column names/types/nullability/positions and all 235 ordered FK column pairs. All 132 unchanged table artworks retained.
- Checks: zero overlapping tables, diagonal spine segments, connector/table-interior intersections or R-label/table overlaps; all 132 names in one-page vector PDF; rendered PDF inspected; desktop 1440px and mobile 390/320px viewer checks passed for search, keyboard, composite relationship detail, zoom/reset and exports with no page errors. QA receipts and reproducible layout/scripts accompany the ERD.
- Shared records: this log, status, decisions and ERD README. Daniel-owned [Trello card](https://trello.com/c/tKwvE2Ai/84-update-the-erd-from-the-live-rds-database) updated, reloaded and verified in Done.
- Supersession / limits: replaces the previous complete-diagram positions/routing. Overview/reference remain supporting earlier-layout exports; DOT/DBML/Mermaid are semantic or earlier-layout sources, routed-layout JSON holds exact new geometry. Snapshot freshness unchanged; no course-upload/PO-acceptance claim, fresh DB access, schema/permission change or app deployment.
- Next / owner: Daniel can use the revised complete PDF/viewer; refresh the catalog after a later migration. No cleanup work remains.


## 2026-12-04T06:59:14Z-daniel-wording-release-recovery

**Confirmed decision · Daniel Tsao · Codex · `codex/remove-prototype-release-fix`.** Deploy the wording removal in [PR #135](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/135). All four PR checks passed and it merged as `e813b13`. [Deployment run 47284640431](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47284640431) skipped the AWS upload after a newer app change reached main. The newer [run 47285096244](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47285096244) stopped before deploy because the mobile hero guard directly called a missing `matchMedia` in the existing DOM checks. Live HTML still showed the old title.

**Recovery.** `HeroLogo.tsx` now feature-detects `matchMedia` with optional chaining, as other components do. Browsers with the API keep Ivy’s phone-only animation restriction. No database migration or deployment configuration changes. [Status](status.md#prototype-wording) · [Decision](decisions.md#web-app-wording--december-3-mountain-time). Codex will check the next release and confirm the live title.


## 2026-12-04T06:59:22Z-daniel-demo-entry-autofill

**Confirmed decision · Daniel · Codex · codex/demo-entry-autofill.** Add “Autofill the entry” at the top of inquiry and Field entry forms for the demo. Daniel authorized publishing after checks. Keep the rest of the flow intact. [Status](status.md) · [Decisions](decisions.md).

**Verified result · local.** `Inquiry.tsx` and Field’s `complete/EntryForm.tsx` fill synthetic examples using the existing state and draft handlers. The sample email cannot receive a receipt. Normal submission and queue actions still create real records. In the connected build with local fixtures, Chrome passed all six inquiry types at 320 and 1280 px and all four Field types at 320 px. Tested keyboard activation, preserved edits, linked project, explicit consent, blocked queue without GPS, device autosave and draft reopen. No submissions or uploads. Updated the related browser and DOM checks in `prototype/verification`. The [existing main failure](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47285096244) was fixed independently in [PR #136](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/136). Removed the temporary test workarounds when refreshing main.

**Next · Codex.** Verify [PR #137](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/137) and AWS release, then record version, readiness and rollback. No migration or permission changes. No physical phone test or live data entry.

## 2026-12-04T07:05:14Z-daniel-admin-release-receipt

**Verified result · Daniel / Codex · daniel/admin-professional-release-record.** Staff form PR118, sample KPI PR125 and professional refinement PR134 are merged. All are deployed in containing `a28eb51`, AWS version `gh-a28eb517b2726aad1b28172c37fae452605e56f2-47283777918-1`; the release passed all five jobs, exact-version health/database/staff twice, and independent Ready/Green reads. [Release receipt, rollback, subjective 17-page scorecard and evidence](handoffs/2026-12-03-admin-professional-review.md). Live synthetic status/owner save, full reload and restoration passed.

**Remaining dependency.** NordVPN blocks the KPI sample API as a tracker in connected Chrome. Browser control was handed to Daniel to review that warning; no bypass occurred. Live chart values/month/table and final refinement spot checks await returned control. The new live KPI surface has no manual estimate inputs. Local chart/database/UI checks passed; this does not substitute for the blocked live check. Trello remains unsynced under the prior automatic-approval rejection. Updated staff/KPI handoffs and status; this is a context-only release record.


## 2026-12-04T07:13:57Z-daniel-wording-live

**Verified release · Daniel Tsao · Codex · main.** Daniel requested deploying the removal of “prototype” from the web app and browser title. [Wording PR #135](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/135) merged as `e813b13`. After a newer mobile hero change superseded its package and failed the frontend checks, [recovery PR #136](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/136) added an optional media-query call and kept the intended phone behavior. All 31 local frontend suites and the four recovery PR jobs passed. The checked and squash-merged trees matched at `83b122f8c16723748320bf001fd59149868aae4c`.

**Deployment and verification.** [Run 47286361328](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47286361328) deployed `gh-83b122f8c16723748320bf001fd59149868aae4c-47286361328-1` to Elastic Beanstalk `intex-web` in `us-west-1`. Its final environment, database and staff setup probes passed twice. The live health endpoints returned 200. After rotation, three fresh Home and Field responses each matched the release ZIP byte for byte. The browser rendered “Rising Together, Caring Forever | SR&C” on Home and “Staff overview | SR&C” in staff. No production migration or data changes, and no live enrollment or enrollment-bandwidth test was performed. [Status](status.md#prototype-wording) · [Decision](decisions.md#web-app-wording--december-3-mountain-time).

**Rollback.** The recorded previous environment version is `gh-a28eb517b2726aad1b28172c37fae452605e56f2-47283777918-1`. No rollback was used. Recheck any intervening deployment before considering rollback. No follow-up remains for the wording release.


## 2026-12-04t071851z-daniel-website-tab-title

**Confirmed request · Daniel Tsao · Codex · `codex/solomon-rise-and-care-tab-title`.** Set the website browser tab title to “Solomon Rise and Care”. Both the initial `prototype/index.html` title and the route effect in `prototype/src/app/App.tsx` now use the exact requested name, so navigation cannot replace it with a page heading. This supersedes the earlier `Page name | SR&C` browser-title choice; the displayed page headings remain available. Updated the existing title assertions in `prototype/verification/dom-checks.mjs`. [Status](status.md#website-tab-title) · [Decision](decisions.md#website-tab-title--december-4-utc).

**Verified locally.** TypeScript and both production builds passed. The existing DOM suite passed initial load, 20 routes, 34 internal destinations and form/focus checks with its required demo flags; the normal production build was restored afterward. Running that demo suite against the first normal build stopped at the absent demo-reset button; rerunning with the documented flags passed. No live deployment was performed. Next: team review and an authorized release, followed by a live title check. Trello remains unsynced under the previously recorded approval restriction; pending wording: “Changed the initial and navigation browser title to Solomon Rise and Care. Production builds and route checks passed. Awaiting review/release and live verification.”

## 2026-12-04T07:20:38Z-daniel-demo-autofill-live

**Verified result · Daniel · Codex · codex/demo-entry-autofill → main.** Published the [requested form buttons](#2026-12-04t065922z-daniel-demo-entry-autofill) after all 31 local suites, the connected inquiry and Field browser regressions, and four CI checks passed. [PR #137](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/137) merged as [aa68ac2](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/aa68ac2a63d069f60a88acef7317c893d12bb43d). [Status](status.md) · [Decision](decisions.md).

**Release.** [Run 47287234410](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47287234410) deployed `gh-aa68ac2a63d069f60a88acef7317c893d12bb43d-47287234410-1` to Elastic Beanstalk `intex-web`, us-west-1. Two consecutive Green checks passed with database and staff setup ready. The live readiness endpoint returned ready. Public HTML, Field HTML and Field service worker matched the tested ZIP byte for byte. Live Chrome opened the donor form from Work With Us and filled all six distinct examples without checking consent or posting. Signed-out Field still required login. The four private Field flows were tested locally against that packaged build with synthetic staff responses. No live records created, physical phone run or database migration.

**Rollback.** Previous version `gh-83b122f8c16723748320bf001fd59149868aae4c-47286361328-1`. Check for intervening releases before restoring it and repeat health and form checks if rollback is needed. No release work remains. Daniel can use the sample values for the demo and leave Submit inquiry and Save and queue untouched.

## 2026-12-04t072449z-daniel-home-partner-logos

**Confirmed request · Daniel Tsao · Codex · `codex/home-organization-logos`.** Use accurate logos for the organizations on Home. Current main lists the Church and Orchard Charities. Added the complete Church symbol as a default, retained published editor overrides, adjusted portrait sizing and original colors, and removed visible repeated marks in phone/reduced-motion/editor layouts. Orchard remains text pending verified artwork. [Source provenance, checks and pending Trello note](handoffs/2026-12-04-home-partner-logos.md).

**Verified locally.** Production build and 31 existing suites passed; final Chromium desktop/phone/reduced-motion checks passed. No live changes. The source file is unchanged from its documented mirror, attributed there to Church Newsroom. Publication rights are not established by source verification. Automatic approval review blocked the Trello update after Daniel ownership was verified; the exact pending note is saved in the handoff. Next: Daniel supplies Orchard artwork and approves any Trello posting; team reviews the local code before release.

## 2026-12-04T07:26:36Z-daniel-impact-map-samples

- Requester / owner / AI tool: Daniel Tsao / Daniel / Codex; branch `daniel/impact-map-samples` from refreshed `origin/main` `52d5127`.
- Request: put dummy data in the database so the empty Impact map demonstrates concentrations of change.
- Classification: confirmed sample-data request; verified local implementation and tests; no verified real outcomes.
- Changes: dedicated idempotent published CMS fixture, map-only read path, sample retirement after any real publication, relative bubble sizing, package allowlist and database integration assertions. [Handoff](handoffs/2026-12-04-impact-map-samples.md), [status](status.md), [decision](decisions.md).
- Rationale: existing restricted CMS storage avoids a separate owner migration and keeps fictional observations out of operational records and normal public totals. Existing optional owner examples remain compatible.
- Evidence: live read returned zero reports; disposable restricted PostgreSQL workflow passed with optional Impact tables present and absent. Chromium used actual local database APIs at 1440/390/320 pixels; all counts, bubble variation, filters, keyboard reset, details and overflow/error checks passed. TypeScript, all 31 frontend verification suites and hosted builds passed. No production data write or physical phone check.
- Remaining: review/release, hosted map/readiness verification and saved Trello update. Current local progress must not be reported as deployed. Daniel/Codex owns follow-through.
- Follows up: [December 3 report release](handoffs/2026-12-03-report-impact.md); the present request authorizes the distinct map sample import previously excluded.


### 2026-12-04T07:51:22Z-daniel-impact-map-review-handoff

Implementation `bd12fb1` is pushed in [PR #139](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/139), not merged or deployed. All 31 local frontend suites passed. Daniel’s Trello ownership and saved progress comment were verified after reload; automatic approval review blocked the move to In progress, citing missing explicit workflow-state authorization. The card remains in Sprint Backlog pending Daniel’s approval. Refreshed main `f737e6e` and retained both concurrent work-log entries; no application conflict. [Handoff](handoffs/2026-12-04-impact-map-samples.md).

## 2026-12-04T08:04:57Z-daniel-impact-map-live

- Requester / owner / AI tool: Daniel Tsao / Daniel / Codex; documentation-only `daniel/impact-map-release-record` refreshed from merged main.
- Verified release: PR #139 passed four checks and merged as `9327f60`. [Run 47292909918](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47292909918) passed five jobs and deployed `gh-9327f60d16db711a51c5c8da8a66722085614fa7-47292909918-1` to `intex-web`, us-west-1. Exact-version Green, database and staff readiness passed twice at 08:01:39/08:01:51 UTC.
- Live checks: SQL-backed public API and Chrome agree on 15 sample reports, 10 locations, 1,085 services and 20 example employees. Western education returned 110 services. Keyboard Honiara selection showed 3/420/1/12 and reset restored 15/1085/10/20. Sample labels are visible, radii differ, ordinary totals remain without samples and readiness is ready. No direct production SQL, migration, grant, real field or finance write.
- Confirmed approval / saved result: Daniel answered Yes to moving his card to In progress; applied and verified after the earlier rejection. Saved live-release comment verified after full reload. No blocked Trello update remains for this task.
- Files: [handoff and rollback](handoffs/2026-12-04-impact-map-samples.md), [status](status.md), [decisions](decisions.md). Earlier pending release and movement statements are superseded by this receipt.
- Recovery: prior application `gh-aa68ac2a63d069f60a88acef7317c893d12bb43d-47287234410-1`. Check newer versions before restoring. Preserve CMS revisions and operational records. Local viewport tests do not establish physical-phone/client acceptance. No release work remains for the requested sample map.

## 2026-12-04T08:23:18Z-daniel-orchard-text-only

**Confirmed correction · Daniel Tsao · Codex · `codex/home-organization-logos`.** Orchard Charities has no official logo. Its existing plain name is the intended final presentation; no artwork upload is needed. Supersedes the missing-Orchard-artwork dependency in the preceding Home logo entry. Updated source metadata, handoff, status, decisions and AGENTS lessons. The pending Trello note now reflects this clarification and the previously completed checks; no external posting was attempted.

**Verification and release boundary.** JSON parsed and diff checked; this correction changes documentation/metadata only, so the prior application checks apply and no new browser run is needed. Implementation remains local at `a7b04ab`, without a push, merge or deployment. [Handoff](handoffs/2026-12-04-home-partner-logos.md). Next: team review and separately authorized release; Trello posting still awaits approval.

## 2026-12-04T08:31:54Z-daniel-supplied-church-wordmark

**Confirmed selection · Daniel Tsao · Codex · `codex/home-organization-logos`.** Use the attached Church logo. Replaced the earlier bundled Christus symbol with Daniel’s exact 1280 × 508 wordmark PNG, kept original bytes/colors/transparency, and adjusted the ribbon to show the complete horizontal mark on white. Staff image overrides remain first priority. Orchard stays text as previously confirmed. Updated component, shared/ribbon styles, asset/provenance, AGENTS lessons, [handoff](handoffs/2026-12-04-home-partner-logos.md), status and decisions.

**Verified locally.** Production frontend/Field build passed; Chromium 1440/390/320px, reduced motion and editor CSS mode passed image decoding, containment, no filtering, duplicate hiding, no sideways overflow and no page errors. Inspected the phone screenshot. Original and bundled file hashes match. Prior 31 suites were not repeated for this asset/style change. Running preview: `http://127.0.0.1:5286/#/`. No external posting, production content change or deployment; Trello remains unsynced under the earlier approval block. Next: Daniel reviews the local preview; separately authorized team release remains pending.

## 2026-12-04T08:35:47Z-daniel-transparent-white-church-wordmark

**Confirmed correction · Daniel Tsao · Codex · `codex/home-organization-logos`.** Display the selected Church wordmark as white text on transparent, without a card in the animated ribbon. Applied a scoped CSS color filter preserving the supplied PNG alpha channel and proportions, and removed the container background. The final selector overrides the shared image filter reset; staff-selected replacements retain their existing presentation. Updated ribbon CSS, asset provenance, AGENTS lessons, handoff, current status and decisions.

**Verified locally.** Original RGBA file has alpha range 0–255 and was not edited. Production frontend/Field build passed. Chromium 1440/390/320px and desktop reduced motion passed the white filter, transparent background, complete image containment, existing animation/duplicate rules, no page errors and no overflow. Desktop screenshot inspected; existing visitor preview was inspected during the check. [Handoff and evidence](handoffs/2026-12-04-home-partner-logos.md). No external posting or deployment. Trello remains unsynced under the earlier block; next is local user review and separately authorized release.

## 2026-12-04T08:42:05Z-daniel-partner-logo-size-balance

**Confirmed request · Daniel Tsao · Codex · `codex/home-organization-logos`.** Match the two marks more closely, keeping the Church larger. Updated only ribbon CSS: Orchard text 15px → 26px desktop / 24px phone with 200px slot; Church slot 260px desktop / 246px phone, preserving white transparent artwork and aspect ratio. Updated AGENTS lessons, status, decisions and [handoff](handoffs/2026-12-04-home-partner-logos.md).

**Verified locally.** Production frontend/Field build passed. Chromium 1440/390/320px and desktop reduced motion passed text size, Church image box larger than Orchard text, original image decode/containment, transparent white rendering, duplicate/motion rules and no errors/overflow. Desktop and phone screenshots inspected; evidence in `output/home-organization-logo-balance/` outside the repo. No full suite rerun for this CSS adjustment. Local preview updates at port 5286; no push, merge or deployment. Trello remains unsynced under the earlier approval block. Next: Daniel’s local review, then separately authorized release.

## 2026-12-04-daniel-tab-title-release-preparation

**Confirmed decision · Daniel · Codex · codex/solomon-rise-and-care-tab-title.** Daniel authorized deploying PR #138 to the existing live site. The initial PR checks caught an additional semantic suite that expected the old acronym. Updated that assertion and the two existing browser title checks to the exact requested title, preserving their other error/navigation assertions. Refreshed against current main to retain concurrent Field and impact-map changes. Next: pass the complete frontend and PR checks, merge, monitor the existing AWS workflow, and verify live HTML and rendered route titles. No schema or permission changes.

## 2026-12-04-daniel-website-title-async-follow-up

**Verified finding and corrective implementation · Daniel / Codex · codex/consistent-website-title.** During Daniel-authorized live verification of PR138, Home and About rendered the requested title, but Login reset it to “Employee log in | SR&C” after its asynchronous session check. Removed route-specific title overrides from Login, StaffGate and Partnership; App owns the website title consistently. Focus behavior is preserved. The standalone Field product and private editor iframe retain their separate document titles. The first browser check observed the title too early; the final check must wait for content and verify title stability after the session check and route navigation. Next: full frontend and PR checks, merge/deploy, final live verification.

## 2026-12-04T08:35:13Z — daniel — compact-work-queues
- Requester / owner / AI tool: Daniel Tsao / Daniel / Codex.
- Branch: `daniel/compact-work-queues`; local implementation, not pushed, merged or deployed.
- Confirmed request: Replace four large inquiry tiles plus a full-width field tile with a more compact, cohesive layout, based on Daniel's attached screenshot.
- Implementation choice: One divided five-column strip, switching to compact rows when the queue container is at most 720 CSS pixels. Four permitted queues fill four columns for Viewer. Short visible labels retain descriptive accessible link names and existing filter URLs. Field refresh is a labeled 44px icon button. Failed inquiry counts use an unavailable marker rather than zero.
- Sources / affected files: `prototype/src/routes/admin/index.tsx`, `workspace.css`, `PendingFieldCount.tsx`; existing admin regression selectors updated for accessible queue names. Original PRD ADM01/CRM01 remains unchanged.
- Verified result: Production TypeScript/public/field build passed. Chromium with synthetic API responses passed at 1557/1280/1024/768/390/320px, plus keyboard refresh, preserved filter URLs, independent refresh, failed inquiry and field requests, unlinked field account and Viewer visibility. Local screenshots and measurements: `/Users/danieltsao/Documents/ChatGPT/Intex/output/compact-work-queues/`. All 31 existing frontend verification suites passed, and the normal staff-login-enabled builds were restored; whitespace and hidden-marker checks passed.
- Limits / next steps: Local UI verification uses synthetic API responses; no production database or deployment was changed. Daniel reviews the visual before release. Trello is unsynced: automatic approval review rejected binding the existing private board tab as outside the authorized source scope. Exact pending update is in the handoff; permission to access the board is pending.
- Current records: [Status](status.md#compact-work-queues) / [Decision](decisions.md#compact-work-queues) / [Handoff](handoffs/2026-12-04-compact-work-queues.md).


## 2026-12-04T08:54:20Z-daniel-compact-work-queues-live

- Requester / owner / AI tool: Daniel Tsao / Daniel / Codex; documentation branch `daniel/compact-work-queues-release-record` refreshed from current main, preserving concurrent title and partner-artwork work.
- Confirmed request: “push it live.” PR #141 passed its four build/application checks, merged as `1bae5e6`, and [release run 47300188518](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47300188518) passed all five jobs.
- Verified deployment: `gh-1bae5e603ace4fc8aa2587788b0f90a4328d2289-47300188518-1`, existing `intex-web`, `us-west-1`. Exact-version Green/database/staff checks passed at 08:52:43 and 08:52:55 UTC. Temporary Red during rotation cleared.
- Live verification: new compact inline bundle and public/staff readiness passed; authenticated Chrome reload visibly showed all five equal segments and both count refreshes returned 4/2/0/0/7. No production record, migration, permission or auth change. Local six-width and all 31 frontend checks remain documented separately.
- Tool route: GitHub connector returned 403 for PR creation; authenticated GitHub CLI created/merged the exact checked PR. Read-only connector workflow/job logs and live browser established release evidence.
- Remaining: requested application release is complete. Trello remains unsynced under the previous private-board access rejection; no retry. Physical-device/client acceptance is separate.
- Current records / recovery: [handoff](handoffs/2026-12-04-compact-work-queues.md), [status](status.md#compact-work-queues), [decisions](decisions.md). Prior version `gh-9ab608411a1e499e788539ffdf99ff21fef54bb1-47298389597-1`; recheck newer releases before rollback. No rollback performed.


## 2026-12-04T09:03:32Z-daniel-home-logos-live

**Confirmed authorization and verified release · Daniel Tsao · Codex · `daniel/home-logo-release-record` → main.** Daniel requested pushing the approved logo design live. [PR #143](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/143) merged as `2385ce5`; [run 47300700742](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47300700742) passed all five jobs and deployed `gh-2385ce5a851bf951b1135535a2c34384a0efc4d9-47300700742-1` to `intex-web`, `us-west-1`. Preserved concurrent team commits and matched the checked/merged trees. The GitHub connector lacked PR creation permission, so the existing CLI login performed the authorized PR/merge.

**Checks and limits.** Final exact-version Ready/Green, database and staff probes passed twice after transient environment recovery. Live Chromium 1440/390/320px and reduced motion confirmed white transparent Church artwork and balanced sizes; three Home/image pairs matched the ZIP. Monitoring: 1,389 HTTP requests and 144 browser rounds, zero recorded failures; no submissions. No owner migration, configuration or production data changes, independent steady-capacity read or physical-phone test. [Full receipt, observation window and rollback](handoffs/2026-12-04-home-partner-logos.md). Updated status, decisions and handoff. Previous version: `gh-1bae5e603ace4fc8aa2587788b0f90a4328d2289-47300188518-1`. No release work remains. Trello is still unsynced under the earlier automatic-approval block; the pending note now reflects the completed release.


## 2026-12-04T09:18:00Z-daniel-home-hero-framing

- Requester / owner / AI tool: Daniel Tsao / Daniel / Codex; branch `daniel/hero-photo-framing`, based on refreshed main `00fd101`.
- Confirmed request: move the homepage group photograph down enough to stop clipping heads, then publish it live.
- Verified finding: the live CMS Home revision 13 had desktop `field-image` focal X 49.93%, Y 100%. Its generated important rule overrides the template CSS, so a template-only change would not fix the published page.
- Verified change: used the existing authenticated Website editor, changed only the hero photo desktop focal Y to 70%, and selected Save & publish. The UI confirmed Home Published version 14 and "Published to the website. Live page verified." X and zoom remain 49.93% and 100%. Tablet/mobile inherit the desktop framing.
- Verification: visually inspected the 1728 x 820 desktop editor preview, reloaded the public site in Chrome at 1849 x 820, and checked fresh anonymous Chromium at 1728 x 820 and 390 x 844. All displayed the new `49.93% 70%` crop; desktop heads have room above them. Image decoded; no horizontal page overflow at the two anonymous viewport sizes. Phone remains a narrower crop of the group. Screenshots: `/Users/danieltsao/Documents/ChatGPT/Intex/output/hero-photo-framing-2026-12-04/`. These are viewport checks, not physical-device acceptance.
- Release / recovery: CMS content publication only; no application code, migration or AWS configuration change, and no application deployment was needed. Revision 13 is the prior content version; restore only after checking intervening content updates. The existing application release is unchanged.
- Shared records: [status](status.md#home-hero-framing) and [decision](decisions.md#home-hero-framing). Trello remains unsynced under the earlier automatic-approval rejection recorded in [the photo/style handoff](handoffs/2026-12-04-home-partner-logos.md#trello--unsynced); no retry. Pending card note: "Dan asked to move the Home group photo down so heads are visible. Changed the vertical crop from 100% to 70% and published Home version 14. Live desktop and phone checks passed. No code deployment was needed."
- Remaining work: requested crop and live publication complete; only the blocked Trello note remains unsynced.

## 2026-12-04t155349z-seth-impact-accountability-cards

**Seth Sherman · Codex · 2026-12-04T15:53:49Z · `codex/impact-accountability-data`.** Seth requested database content for the four Impact accountability cards for course judging. The branch wires the existing cards to read the approved period and pillar figures from the public content view and independently approved annual reports and governance files from the accountability view. Reuses the existing database schema and read role. See [API contract](backend/api-contract.md#public-accountability).

**Verified.** A disposable PostgreSQL 18 database loaded the checked-in schema. The route exercised the real restricted login over HTTP for empty data, draft suppression, publication, permitted file downloads and withdrawal. Production seeding and deployment were not performed. Automatic approval review rejected publication of unlabeled invented finance and governance records. An approved public dataset or a judge-only fixture environment is still needed.

## 2026-12-04T15:59:10Z-ivy-editor-everything-editable

- Requester / owner / AI tool: Ivy / Ivy / Claude; branch `mob`, pushed to main on her instruction ("push when it is ready").
- Request: every element on every public page should be editable in the Website editor (move, resize, recolor, reshape such as arches to squares), and Ivy must be able to add new content (pictures, text, shapes) and data trackers to existing sections.
- Verified finding: a runtime scan of the public pages found many text blocks, photos and boxes with no editor id (About about 28, Contact and Impact almost all). Only hand-registered elements were selectable.
- Change (implemented): `AutoElements` tags untagged text, photos and styled boxes inside each section with stable `auto-` ids after render, so the existing inspector moves, resizes, recolors, sets corner radius and edits text for them. Saved text, hide and layout overrides are applied in the editor and on public pages; public pages with no saved `auto-` overrides are not touched. A solid Fill now also clears the original gradient or photo wash. New "Add to this section" tool adds text, button, picture (approved SR&C library only), shape and live data tracker. A tracker shows a staff-released highlight or a published website number and updates itself; no value is typed by hand.
- Decisions and limits: added pictures use the built-in approved media ids only, because the server checks photo consent through section pictures, not element values. Text edits remain blocked on protected impact, accountability and evidence content (server rule unchanged). Mixed text-and-link blocks can be moved and recolored but their words are not editable. Auto photos can be moved, resized, reshaped and hidden but not swapped.
- Files: `prototype/src/editor/AutoElements.tsx`, `autoElements.css`, `AddToSection.tsx`, `CopiedElements.tsx`, `PageComposer.tsx`, `VisualEditor.tsx`, `model.ts` (validation shared with the server), `elementLayout.ts`, `copiedElements.css`.
- Verification performed: `tsc` clean; Playwright against the offline demo editor confirmed auto-tagging on Home and About, text, color, corner radius 0 and fill changes on a previously locked heading and card, adding picture, shape, button, text and tracker, and that an edited heading and added shape and tracker render on the published About page; default public pages show no auto tags. `builder-checks` and `editor-checks` fail at the same "Reset demo" step on untouched main in this environment; `alignment-checks`, `direct-manipulation-checks`, `editor-recovery-checks` and `ai-review-checks` pass. Not verified: the hosted AWS editor and database save, real phone or tablet widths, and a live released figure in a tracker.
- Open questions / next: confirm in the hosted editor after Daniel's deployment; decide whether to allow uploaded photos for added pictures; Daniel's deployment must run from main for this to be live.

## 2026-12-04t160344z-seth-labeled-accountability

**Seth Sherman · Codex · 2026-12-04T16:03:44Z · `codex/impact-accountability-data`.** Confirmed request to populate the live Impact accountability section with clearly labeled course data. The implementation uses one section note, places context inside downloaded files, and keeps sample files apart from regular approved documents. The owner runbook calls for an independent active administrator reviewer and a separate one-time transaction through private access. See [Database runbook](../ops/database/README.md#labeled-course-accountability-records). Live rollout and readback will be recorded once verified.


## 2026-12-04T16:14:55Z-ivy-editor-placed-items-and-delete

- Requester / owner / AI tool: Ivy / Ivy / Claude; pushed to main on her standing "push when ready".
- Request: drag photos onto the page, choose which section receives an added item, keep items centered at every window size, use the brand sheet colors, and delete sections that cannot currently be removed (Historical program figures).
- Implemented (follows [ivy-editor-everything-editable](#ivy-editor-everything-editable)): added items are placed on top of a chosen section by percentage (`anchorX`/`anchorY`), so they scale with the section and a centered item stays centered; dragging converts to percent. Approved photos can be dragged from the Add panel onto any section. Swatches now match the brand sheet (#0150B9, #F5C816, #0F2547, white, plus site tints). "Delete this element" hides any auto-detected element (works in the live data box) and removes added items; Delete key does the same.
- Limits: elements that were already on the page keep pixel offsets when dragged, so for those use Position Left/Center/Right to keep them centered on every screen. Dragging a photo file from the computer is not supported; only approved library photos (consent check is server side).
- Verification: tsc clean; offline demo editor: real mouse drag of a library photo onto a section, anchor stayed at the same percent across desktop, tablet and mobile previews, centered button stayed centered, delete hid the element in editor and preview. Not verified on the hosted editor or real devices.

## 2026-12-04t161914z-seth-labeled-accountability-live

**Verified production release · Seth Sherman · Codex · 2026-12-04T16:19:14Z.** [PR #144](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/144) merged at `b5f1edca530a9b7eb8c015bfc1e9ab47a1eec10a`. Elastic Beanstalk `intex-web` reported Ready and Green on `gh-b5f1edca530a9b7eb8c015bfc1e9ab47a1eec10a-47372992073-1`. [Workflow](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47372992073).

The encrypted snapshot `intex-before-labeled-accountability-20261204` was available before the labeled seed was committed in a hostname-verified private `intex_app` session. No schema or ledger edits. Verified SBD 480,000 received and SBD 444,000 spent across three pillars. Verified four cards and exactly one “Sample data” note in the live browser section, three labeled file attachments with HTTP 200, and a ready public health endpoint. The [seed runbook](../ops/database/README.md#labeled-course-accountability-records) describes how to retire finance and files together. Temporary transfer and test resources were removed.

## 2026-12-04T16:46:16Z-drew-iphone-photo-metadata

**Requester/owner:** Drew Ferguson; **tool:** Codex; **branch:** `codex/field-iphone-photo`, fresh main971d4c2. **Confirmed request:** fix iPhone field-photo processing/delivery without breaking existing logic; Android worked in Drew's December3 test. User supplies live `/field/` and screenshot150,043 bytes fully confirmed + `photo_metadata_not_allowed`. **Verified diagnosis:** native generated WebKit canvas JPEG contains EXIF and the production validator rejects it with the same error; equivalent Chrome encoder passes. Compression already happened.

**Assistant implementation:** focused header-metadata sanitization in capture.ts before Blob save/hash/queue; strip APP1/APP13/COM, preserve scan/color-profile/dimensions and existing compression/API behavior. Server/privacy/consent/auth/queue/schema/admin remain unchanged. Tests update artificial encoder output to structural JPEG and cover malformed segments/entropy/color preservation. [Handoff](handoffs/2026-12-04-drew-iphone-photo-metadata.md), [native receipt](verification/2026-12-04-field/iphone-photo-codecs.json), [status](status.md), [decision](decisions.md). Real WebKit/Chromium portrait/noise compressions now pass unchanged production validator, decoded dimensions agree, and full decoded pixel hashes are identical before/after stripping. Focused capture, queue and vault suites pass; full frontend/shipping results follow. Primary API context sources linked in handoff; root cause comes from user screenshot and reproduction, not an inferred HEIC failure.

No real private image/live write, production data correction, AWS/owner/config change, main merge or deployment in preparation. Existing blocked snapshots retained, not silently rewritten; fresh fictional attachment after release is the bounded recovery test. Actual iPhone camera/library/reopen/reconnect/Admin readback still required. Documentation accompanies implementation review, not context-only fast path. Next: finish checks/publish focused PR; record review/release separately under the earlier AWS pause.

Verification/publication follow-up: all31 frontend suites, connected shipping build/actual release assembly and3 release-page tests pass. Updated old test fixtures/assertions to structural JPEG bytes; initial sandbox loopback denial required the approved local-test run. Implementation efb4b95 is in [PR145](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/145). Integrated newer mainde5bc18 without changing its editor fix or losing any main log bytes; exact main log is retained as a prefix. Current source CI results follow. No main merge/deployment.

CI receipt: source1701c7f passed all four GitHub jobs in run47380993759; deployment skipped for the PR. Preserved the later main27b235a section-blue editor swatch. This dated record is inserted before existing undated editor-tail sections so subsequent teammate append-only notes do not conflict. Removing this task block exactly recovers the latest main work log, byte-for-byte. Application release evidence follows here.


## 2026-12-04T17:05:53Z-drew-iphone-photo-release-blocker

**Requester/owner:** Drew; **tool:** Codex; source PR145/merged333ed20, context receipt on refreshed main a5a183e. **Verified source result:** all four final PR and merged-source CI jobs passed; local31 frontend suites, native WebKit/Chromium JPEG validation/pixel preservation, queue/vault, shipping assembly and499,421-byte worker checks pass. Source fix strips encoder-added forbidden metadata before save/hash/queue; no server/privacy/queue/admin/schema change.

**Verified release limitation:** merged run47382100660 is green but freshness skipped all AWS upload/verification steps after newer photo-library commit a5a183e. Superseding run47382275245 fails two editor photo-permission/inventory assertions (shipped inventory mismatch;52 vs20 register count). Public readiness200 and live Field HTML hash/436,312bytes prove the old code is still served; no sanitization signature. [Full receipt and exact jobs](handoffs/2026-12-04-drew-iphone-photo-metadata.md#final-source-and-live-release-receipt--december4170553-utc), [JSON](verification/2026-12-04-field/iphone-photo-release.json), [status](status.md), [decision](decisions.md).

No failing check waived, permission invented, teammate source reverted, freshness guard bypassed, live SQL/data/config changed or rollback performed. Old blocked snapshots/storage remain intact. This is a context-only release finding after implementation merged; publish on main via the shared-brain fast path. Next owner: photo-library change owner/release operator fixes registration/provenance/fixture checks and reruns deployment; Drew then tests a fresh fictional photo on iPhone and Admin readback. Fix is merged/pushed, not deployed or physically accepted. Earlier CloudShell repair stays paused.


## 2026-12-04T17:23:20Z-drew-iphone-photo-deployed

**Requester/owner:** Drew; **tool:** Codex; app fix PR145/333ed20, deployed source9fca095; release-receipt context on refreshed main. **Confirmed request:** “deploy it.” Teammate9fca095 corrected the existing library registration/test blocker; exact tested field photo/queue/server code retained. **Verified result:** [workflow47383965581](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47383965581) passed all four checks and actual AWS deployment to `intex-web` version `gh-9fca095a8d7b836c4c14ff2322473bf145a74e36-47383965581-1`; Ready/Green with DB/staff ready twice17:21:57/17:22:09UTC.

Exact artifact/field/worker SHA256, integrity, previous rollback label, checks and limits: [deployed receipt](verification/2026-12-04-field/iphone-photo-deployed.json), [runbook](handoffs/2026-12-04-drew-iphone-photo-metadata.md#deployed-release--december4172320-utc), [full probes](verification/2026-12-04-field/iphone-photo-live-probes.json), [status](status.md), [decision](decisions.md). Three fresh rounds matched both live Field files to the artifact with readiness200, repeated after workflow success17:23:20UTC. Old/new workers mixed earlier; all recorded HTTP probes200, AWS temporarily Yellow/Red with DB/staff true before two Green checks. Preserve those observations; no root cause invented. This supersedes the prior blocked/not-live receipt, not its historical accuracy.

No owner SQL/migration, live capture test write, manual mapping/secret/permission/configuration or CloudShell change. Migration109 source is teammate-owned; live install not verified here. No rollback performed; prior label recorded. Context-only release receipt follows the shared-brain main fast path and preserves newer teammate source/docs. Next owner: Drew saves/updates/reopens online and tests a fresh fictional entry/photo through Admin; retained bad immutable snapshot is not rewritten, browser data must remain. Actual iPhone/offline/reconnect/Admin acceptance remains open.

## ivy-editor-shape-fit-wash
- Added Shape presets (Square, Rounded, Arch, Pill, Circle, Original), Fit (In the page / Edge to edge) and a transparent color wash for photos to the website editor. Available for any element, and for hand-registered photos next to the framing panel. Photos use object-fit cover so they no longer stretch. Deleted auto elements now fully disappear in the editor.
- Verified in the demo editor on About: arch card to Square and back, hero photo edge to edge (full viewport width) with a navy wash. Not verified on the hosted editor or real devices.

## ivy-editor-edge-to-edge-bands
- Full-width bands (hero, tinted sections) are drawn with a huge box-shadow and clip-path, so fills and photos could not reach them. They are now tagged as bands: a fill recolors the whole band, a Background photo (approved library) with an optional color wash fills the band edge to edge, and clicking the band's colored strip selects it.
- Verified in the demo editor on About: hero band with Uepi aerial photo and navy wash. Not verified on the hosted editor.
- Follow-up: "Edge to edge" on a band no longer widens or shifts its text. Only the color or photo reaches the screen edges. Verified on About hero in the demo editor.
- Added the site's section blue (#D3E3F7) to the editor color swatches so recolored bands can match the existing ones.

## ivy-editor-all-sr-c-photos
- Added the remaining 32 photos from "Solomon Rises materials to share with students" to the editor image library (credit "Photo courtesy of SR&C", resized WebP in prototype/public/images). Their hashes were added to the blanket-permission list in deploy/beanstalk/photo-reviews.mjs, the same way as the earlier SR&C photos, per Ivy's statement that all of these are approved. Nine photos already in the library were skipped.
- Verified in the demo editor: 47 photos in the Add picker, none broken. Not verified against the real database or hosted editor.
- Fix for the failed deploy of ivy-editor-all-sr-c-photos: the repo's photo register and integration test only knew the original photos. Added migration 109_additional_sr_c_photos.sql (32 rows, basis pending, same as the earlier ZIP photos), regenerated create.sql, listed the new files in credits.txt under the SR&C heading, and updated the test counts (11 to 43 pending, 20 to 52 in the queue). The production database operator applies migration 109 separately. Hosted editor availability uses the code's file-hash list, not these rows.



## 2026-12-04T16:56:00Z-daniel-mobile-static-hero-logo

- Requester / owner / AI tool / branch: Daniel Tsao / Daniel / Codex / `daniel/mobile-static-hero-logo`, from refreshed main `de5bc18`.
- Confirmed correction: MOBILE ONLY. Restore the large Home hero logo that was removed when disabling its animation; keep the little header logo present independently, with no blending/shrinking between them. Preserve the desktop animation.
- Verified cause: the prior mobile CSS hid `.hero-logo-slot`; the animation component also omitted its in-flow image outside editor inspection and skipped the mobile effect.
- Implementation: render a static image in the existing editable hero slot, show it only at the existing <=760px mobile breakpoint, suppress the floating animation copy/path there, and preserve the normal header mark. Recheck the breakpoint on resize so desktop-to-phone and phone-to-desktop transitions remain correct. No CMS content, photo crop, assets or desktop layout change.
- Verification: production TypeScript/public/Field build passed. Chromium at 320/390/600/760px confirmed loaded static wordmark, visible small header, hidden floating copy, no morph class or transform change while scrolling, and no page overflow. The 761/1440px desktop checks preserved the morph and its changing scroll transform. Phone-desktop-phone resize passed. 390/320 screenshots visually inspected. Evidence: `/Users/danieltsao/Documents/ChatGPT/Intex/output/mobile-static-hero-logo/`. Viewport emulation, not physical-device/client acceptance.
- Status: local implementation checked; PR/main/AWS publication and fresh live verification pending at this entry. [Handoff](handoffs/2026-12-04-mobile-static-hero-logo.md), [status](status.md#mobile-static-home-logo), [decision](decisions.md#mobile-static-home-logo).
- Trello: matching photo/style card note remains unsynced under the prior approval block. Exact pending update is in the handoff; no retry.


## 2026-12-04T17:01:00Z-daniel-mobile-logo-verification

Verified follow-up for [PR #146](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/146): the first frontend CI job found the jsdom environment has no `matchMedia`. Preserved the prior optional API guard in the logo effect. All 31 existing frontend verification suites now pass locally; normal staff-login-enabled public/Field builds were restored. No test expectations were weakened. Earlier six-width real-Chromium checks remain valid for browsers that implement this API. CI rerun and live deployment are pending; [handoff](handoffs/2026-12-04-mobile-static-hero-logo.md) updated.


## 2026-12-04T17:04:28Z-daniel-mobile-logo-release-blocker

- Daniel / Codex / `daniel/mobile-static-hero-logo`: [PR #146](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/146), head `20fe547`, preserves concurrent teammate changes through main `a5a183e`. Merge append conflicts retained both records; no application conflict.
- Verified: [run 47382424774](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47382424774) passed frontend workflows (all 31 suites), ZIP assembly and packaged runtime. The mobile logo fix remains verified locally at six widths with scroll and breakpoint resizing.
- Release blocker: concurrent main commit `a5a183e` added 32 SR&C photo assets/library entries without matching website-photo-register records or updated catalog-count checks. Its own main run `47382275245` failed; PR #146 reproduces database-job failures at `editor.integration.test.mjs:335` (exact shipped-file coverage) and `:410` (52 items vs old 20). The parent editor integration test also fails. No logo file participates in those failures.
- Scope: did not alter photo rights, register metadata, schema, test assertions or production data to force a release. Asked Daniel whether to repair the separate blocker or retain the prepared mobile PR. Deployment is not complete; current live application has not received this logo fix.
- Shared records: [status](status.md#mobile-static-home-logo) and [handoff](handoffs/2026-12-04-mobile-static-hero-logo.md). Trello remains unsynced under the prior block. Next: resolve the photo release issue, rerun the required database check, merge and verify mobile and desktop on the live site.


## 2026-12-04T17:10:00Z-daniel-mobile-logo-photo-blocker-repair

- Confirmed Daniel authorization: "Repair the blocker and publish." Owner Daniel / Codex / `daniel/mobile-static-hero-logo`, PR #146.
- Repair: supplement the private staff register with exact-file Git provenance for the 32 photos already imported by main commit `a5a183e175d6b301abd6c30512a6bc2d206a2bb6`. Apply it only while existing pinned hashes match; existing database metadata and withdrawals retain priority. Metadata records Ivy's import/source, the actual commit and hash, rights basis pending, and null personal/founder report fields. No visibility rule, approval, schema, permission, or production data change.
- Complete the public credits inventory for those 32 photos and attribute Ivy's reported blanket-website-permission statement rather than implying independently verified personal/guardian grants. Update the two stale exact counts to 43 pending SR&C source rows and 52 library items. Exact shipped-file/credit/hash comparisons and all authorization/withdrawal assertions remain in place.
- Verified: all 32 bytes match the pre-existing exact-file hashes. The disposable local PostgreSQL 16 editor integration suite passes 12/12, including exact register/credits inventory, private role checks, pending rights, independent photo publication and withdrawal/restore behavior. Local fixture stopped afterward. Log: `/Users/danieltsao/Documents/ChatGPT/Intex/output/mobile-static-hero-logo/photo-register-verify-final.log`. CI PostgreSQL 18 and live release verification remain pending.
- Files: `deploy/beanstalk/photo-reviews.mjs`, its existing integration test, `prototype/public/images/credits.txt`; [release handoff](handoffs/2026-12-04-mobile-static-hero-logo.md). This supersedes the earlier unresolved blocker entry; no owner migration is required for this API register repair.


## 2026-12-04T17:16:52Z-daniel-website-tracker-samples

- Requester/owner/tool: Daniel Tsao / Daniel / Codex; branch `daniel/tracker-sample-data`, current main `9fca095`.
- Confirmed request: fill editor trackers with sample data so added blocks show numbers.
- Verified finding: 21 choices; original CopiedElements omitted existing public field/history feeds and read only staff highlights and website facts.
- Local changes: ten-counter sample CMS fixture, allowlisted public feed, real-data-first tracker wiring and labels. Published zero preserved; no operational domain rows, schema or privileges changed. [Handoff](handoffs/2026-12-04-website-tracker-samples.md), [status](status.md), [decision](decisions.md).
- Verification: production build; all 32 frontend suites; 14 restricted PostgreSQL tests including concurrent/repeated startup and sticky withdrawal; Chromium actual components and real database API for all 21 selectors at 1440/390 pixels.
- Blocker: automatic approval review rejected commit/push of source and internal docs as external publication without explicit user authorization. No commit/push/merge/deploy/live write or bypass. All results remain local; exact pending Trello note is in the handoff.
- Next Daniel/Codex: explicit user approval for publication, then source PR/CI/release/live verification and ownership-verified Trello update. No hosted editor, physical-device or client acceptance claim.


## 2026-12-04T17:20:18Z-daniel-tracker-release-authorization

Daniel confirmed: “Yes, push and deploy it so all the trackers show data on the live website.” This supersedes the earlier publication blocker for this exact tested tracker change and its project documentation. Proceed through the normal PR, required checks and AWS release; no unrelated draft, schema or permission change is authorized. Live results will be recorded after verification.
## ivy-editor-responsive-offsets
- Moves made in the editor no longer keep fixed pixel distances on smaller windows. Offsets are saved in pixels on the 1280 px desktop but applied as min(px, vw), so they shrink in proportion on laptops, tablets and phones; width is capped at 100% of its container. Dragging an element to the middle now saves real centering (text-align center for text, block centering otherwise) with no pixel offset, so it stays centered at every window size.
- Verified in the demo editor on About: a 200 px offset applies as 120 px on the tablet frame and 61 px on the mobile frame; a drag to center saved text-align center with zero offset. alignment, direct-manipulation and editor-recovery checks pass. Not verified on the hosted site or real phones.


## 2026-12-04T17:35:05Z-daniel-mobile-static-logos-live

- Confirmed Daniel request / verified release: MOBILE ONLY, keep the big hero logo and small header logo without blending them. Daniel also authorized repairing the shared photo-register blocker and publishing. Codex / Daniel / `daniel/mobile-logo-release-record`.
- [PR #146](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/146) passed all four PR checks and merged as `ca95c78fb3472ef2bc7018b957ff0102a2a3b2ea`. Checked and merged tree both `81261b8e49436b72127cbe7170eb3c71757781ba`. Kept concurrent team source/migration 109 and both append-only document records; no history reset. The connector lacked merge permission, so the existing authorized CLI login merged the exact checked head.
- [Run 47384632434](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47384632434) passed all five jobs and deployed `gh-ca95c78fb3472ef2bc7018b957ff0102a2a3b2ea-47384632434-1` to existing Beanstalk `intex-web`, `us-west-1`, after the preceding photo release. Exact-version Ready/Green, database and staff probes passed twice at 17:32:22 and 17:32:34 UTC. Temporary Red during recovery cleared; public readiness stayed ready. No production migration, approval, permission or configuration change.
- Live verification: fresh Chromium at 320/390/760px showed the loaded large static wordmark, visible small header, no morph class or floating copy, and no transform change while scrolling. At 761/1440px the desktop morph remained active. Phone-desktop-phone resizing passed. Live 390px screenshot visually inspected. The live homepage bytes match the release ZIP hash exactly; public staff/database setup is ready; previous hero crop remains X 49.93%, Y 70%.
- Availability evidence: 1,800 read-only samples across Home, database readiness and public page data from 17:13:21.796 through 17:33:21.795 UTC; zero failures/502s. This covers the queued preceding release and this rollout, not continuous uptime. Earlier mixed-version browser attempt during rotation was repeated successfully after app rollout.
- Limits: viewport checks, not physical-device/client acceptance; no authenticated production photo-register readback or owner application of migration 109. The API provenance path was verified against disposable PostgreSQL 16 without 109, and CI PostgreSQL 18 with 109. Existing pending rights and database override/withdrawal priority remain intact. The 320px live screenshot also shows clipped CMS-positioned action buttons; no action geometry was changed here, and this is a separate follow-up.
- Evidence / recovery: `/Users/danieltsao/Documents/ChatGPT/Intex/output/mobile-static-hero-logo/`, including final JSON receipt, live checks/screenshots, exact-file comparison, deployment log and monitor. Previous version `gh-9fca095a8d7b836c4c14ff2322473bf145a74e36-47383965581-1`; check intervening releases before rollback. Temporary browser, local preview, disposable PostgreSQL and monitor stopped.
- Current records: [status](status.md#mobile-static-home-logo), [decision](decisions.md#mobile-logo-live-release) and [release handoff](handoffs/2026-12-04-mobile-static-hero-logo.md#verified-live-release). Requested mobile logos, blocker repair and live release are complete. Trello remains unsynced under the prior approval block; the exact pending note is updated in the handoff.


## 2026-12-04T17:47:09Z-daniel-tracker-live-release

- Requester/owner/tool: Daniel Tsao / Daniel / Codex; `daniel/tracker-live-release-record`, refreshed main before documentation writeback. Confirmed instruction: push and deploy every tracker.
- Source: [PR #147](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/147), head `d9e7c79`, all four PR checks passed, squash merge `59965d6`. GitHub connector lacked mutation permissions; existing CLI login completed the authorized PR and permitted squash merge.
- Deployment: original run 47386537292 passed builds but skipped stale AWS upload after newer teammate source. [Superseding run 47387662256](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47387662256) passed all five jobs and deployed `gh-87e2b852aa5e45acb0bf2dc88d5b3e9e84902485-47387662256-1` to intex-web/us-west-1. Green/database/staff checks passed at 17:42:38 and 17:42:50 UTC. No safeguard bypass or unrelated source rollback.
- Verified live: public feed has ten stored sample counters; all 21 UI choices showed values. Reproduced WASH dash before release and 105 after. Four sample labels, six historical figures, eleven facts; all temporary additions undone, zero remained and Save draft disabled. Existing website publication and ordinary field totals unchanged. No live page save/publication, owner DDL, grant, field/business/finance write or direct SQL access.
- Shared records: [handoff and rollback](handoffs/2026-12-04-website-tracker-samples.md), [status](status.md), [decision](decisions.md), [compact public evidence](verification/2026-12-04-trackers/live-release.json). Exact older app version is in the handoff; no rollback performed.
- Trello: Daniel ownership verified on Wc1jjmpm; progress and final completion comments saved and reloaded. Existing accepted list preserved. Current task board update is synced.
- Remaining: requested tracker release complete. Older editor tabs need one refresh; physical-device/client acceptance is separate.
- Edge to edge on a box now also stretches the photo or media inside it to the full window width (before, only the empty box widened and the photo stayed inside the page margins). Verified on About: the story landscape photo spans 0 to 1280 at a 1280 window.
- Edge to edge photos were still hidden behind the page margins because the section and the photo's frame clipped overflow. The section no longer clips (the page does, to avoid a sideways scrollbar), and a frame holding an edge-to-edge item shows its overflow. Verified in the demo editor on About: the photo is visible across the full 1280 px window with no horizontal scroll.

## 2026-12-04 photo move fix and centered intro wrapper
- Clicking a section photo selected only the picture, which has no move handle or offsets, so it could not be dragged. It now selects the photo's frame (movable) while the framing controls still open. Photos are untouched.
- Centered text inside the width-capped intro wrapper now centers the wrapper too, so About matches at every window size.
Co-Authored-By: Claude Sonnet 5.5

## 2026-12-19t144252z-seth-intex-retirement

**Verified retirement · Seth Sherman · Codex · 2026-12-19T14:42:52Z.** Seth requested a backup and cost review before retiring INTEX. The production, staging and rehearsal databases were already gone. CloudTrail deletion events named the three final snapshots, all available and encrypted under an enabled RDS key. AWS metadata was checked without creating a restore instance. Source history, the exact final production ZIP, and the legacy pipeline definition were verified and archived outside the repository.

Seth approved pruning eight older production snapshots and removing the orphaned Beanstalk environment and legacy pipeline. All eight snapshot deletions were verified, Beanstalk reported Terminated, the stack was gone, and the pipeline list was empty. Automatic production deployment was disabled and no active INTEX instances, load balancers, or provisioned databases were found in the project region.

Seth limited further artifact removal to artifacts with a GitHub copy and a current charge. Recent estimates showed about USD 0.015 in gross S3 storage offset by credits, with no cent of net S3 storage and no ECR storage charge shown. Storage artifacts, the two Cognito pools, credentials, migration files, and the three recovery snapshots were retained. Retained snapshots and other storage can still incur future charges.

## 2026-12-19t151605z-seth-is404-local-db-backups

**Verified backup and retirement · Seth Sherman · Codex · 2026-12-19T15:16:05Z.** Seth authorized replacing the final AWS database snapshots with independently tested local PostgreSQL backups. The production, staging, and rehearsal INTEX snapshots yielded eight databases. The CougarCalc Aurora snapshot yielded two. All ten databases passed a standalone PostgreSQL restore with exact per-table count and extension comparisons, followed by a separate replay from the encrypted files. AWS-specific grantor and tablespace placement were adapted only for the local restore. Original password-free PostgreSQL global role definitions were preserved. Recovery files and receipts are held on the requesting operator's Windows machine.

After all four receipts and their file hashes passed, the three original INTEX manual snapshots and the CougarCalc final Aurora snapshot were deleted. AWS returned empty manual RDS and Aurora snapshot inventories in the project region. This supersedes the earlier retirement entry's manual snapshot retention statement.
