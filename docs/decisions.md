# Decision register
| ID | Date | Decision or question | Origin | Status | Owner / next step |
| --- | --- | --- | --- | --- | --- |
| D001 | 2026-11-30 | Daniel Tsao is Product Owner; also develops. | Explicit conversation | Confirmed | Daniel |
| D002 | 2026-11-30 | Ivy Sanford is Scrum Master; also develops. | Explicit conversation | Confirmed | Ivy |
| D003 | 2026-11-30 | Modern, warm, personable, real-people visual direction and editable public sections. | Daniel | Requested direction; scope not fully committed | Daniel and developers |
| D004 | 2026-11-30 | Use GitHub as shared source/docs and AWS as runtime. | Daniel authorized GitHub setup after recommendation | Confirmed repository setup; AWS remains course target | DanielTsao0103 owns srca-intex-f26 |
| D005 | 2026-11-30 | Third role Viewer versus spoken Reviewer. | Original source versus meeting transcription | Open; keep Admin/Editor/Viewer baseline | Clarify with Daniel/client as appropriate |
| D006 | 2026-11-30 | Work With Us label for fund page; Home/About Us distinction. | Meeting discussion | Proposed label; structure open | Daniel |
| D007 | 2026-11-30 | Mentorship, funding-to-impact and runway/jobs visualizations. | Daniel additions | Requested planning; implementation scope open | Team estimates and prioritizes |
| D008 | 2026-11-30 | Higgsfield-assisted mission video from supplied assets. | Meeting discussion | Planned; asset receipt/output not verified | Assign content owner |
| D009 | 2026-11-30 | Latest apparent profanity was a voice-to-text error. | Daniel correction | Confirmed wording correction | Do not reproduce as intentional speech |
| D010 | 2026-11-30 | Use repository docs as canonical team plan once adopted, with ChatGPT Page as capture/reference. | Daniel authorized the proposed shared-brain setup | Adopted for this repository; no claim of every teammate’s review | Merged repo docs are canonical; Page additions must be reconciled |

Add new entries with source links, rationale, consequences and superseded decision IDs. Never convert an assistant proposal into a confirmed decision without evidence.


## D011 — Mandatory AI shared-brain writeback

- Date: November 30, 2026 (America/Denver); December 1 in UTC.
- Origin / owner: Daniel Tsao, explicit instruction to keep all meaningful prompt-driven repository changes and new project information in a consecutive shared repository record.
- Status: Confirmed by Daniel; documented on main. Individual teammate adoption and cross-tool automatic loading are not verified.
- Decision: Every participating AI must read current repository instructions and the [AI work log](ai-work-log.md) at session start. Every qualifying task must append a dated log entry, update affected current documents, publish authorized work, and report synchronization status before completion. This includes planning and new understanding with no code diff.
- Rationale / consequences: Shared project knowledge must survive private chats and remain recoverable across teammates. Record concise conclusions, evidence and rationale, preserve prior history and concurrent entries, and distinguish proposals from confirmed decisions. Secrets, sensitive personal information and private internal reasoning are excluded.
- Implementation / evidence: [AGENTS.md](../AGENTS.md), [README.md](../README.md), [AI_START_HERE.md](../AI_START_HERE.md), [status.md](status.md), and log entry 2026-12-01T00:40:00Z — daniel — shared-brain-writeback. Policy commit [34f8524](https://github.com/DanielTsao0103/srca-intex-f26/commit/34f8524c68298230281b14e6522e6d44f9f8f6d6); subsequent commits are available in file history.
- Affected requirements: Team documentation and handoff workflow. No product, course, access-control or deployment requirement changes.
- Supersession: Extends D004 and D010; does not replace the original PRD or preserve a competing live specification in the baseline snapshot.

## D012 — Stage the paper prototype before implementation

- **Date / owner:** November 30, 2026 (Mountain Time); Daniel Tsao.
- **Confirmed direction:** Preserve the team sketches as design input. Claude plans the work and prepares assignments; Codex builds after Daniel authorizes it. The future prototype is low fidelity and frontend only with synthetic interactions. Final system requirements remain in the PRD.
- **Boundary:** Current task is capture and handoff only. No backend, database, live integrations, or deployment for the prototype stage. A GitHub Pages link is a possible later static preview and has not been authorized or configured here.
- **Evidence / next step:** [Paper sketches and scope](prototype/README.md), [Claude handoff](prototype/claude-orchestrator-prompt.md). Claude should reconcile mockup alternatives and PRD constraints before recommending the first build slice.

## D013 — Land informational writeback on main in the same session

- **Origin / owner:** Daniel Tsao, November 30, 2026 (Mountain Time).
- **Confirmed decision:** Repo context, evidence and status updates do not wait for team review. The agent lands eligible context-only changes on main; if it uses a PR, it merges it after verification when repository rules allow. Implementation and substantive specification changes retain the normal review path.
- **Claude handoff:** Provide the full repository rather than a PR diff alone, so the orchestrator can recover the authoritative context and sources. Prefer current main with the accompanying commit if delivered as a snapshot.
- **Follow-up:** Extends D011. See [AGENTS.md](../AGENTS.md#fast-path-for-context-only-shared-brain-updates).


## D014 — Prototype slice 1 defaults (provisional ID)

- **Date / owner:** November 30, 2026 Mountain Time (December 1 UTC); Daniel Tsao, PO.
- **Origin:** Assistant proposal using the Claude orchestrator defaults supplied in Daniel's authorized slice-1 dispatch. The assignment calls defaults (a)–(e) PROPOSED pending Daniel confirmation, but later calls the implementation defaults confirmed. Build authorization is explicit; product/team adoption is conservatively not promoted. See the [exact conflict and proposed grouping](../prototype/OPEN-QUESTIONS.md).
- **Status:** Proposed — pending team review; defaults (a)–(e) also pending Daniel's confirmation. Implemented for local prototype review only.
- **Proposal:** Vite + React + strict TypeScript under `/prototype`, minimal pinned dependencies and lockfile, in-repo hash routing and relative assets; Home mission/pillars/two paths/About preview plus separate About; Work With Us label; Education / Basic human needs / Job creation; SRCA text-logo placeholder; frontend-only in-memory demo with reset.
- **Rationale / consequences:** Review the public journey without claiming backend, data, auth, payments, email, sync or AWS. Reuse app/components/fixtures boundaries for later admin/field slices. Vite 7.3.8 selected after install audit; no extra app dependencies.
- **Source / affected requirements:** Authorized slice assignment dated November 30, 2026; PRD §5/§6/§22/§23; PUB01–06, NAV-01–08, INQ-01–21, PROTO-01–12. [Coverage](../prototype/COVERAGE.md), [trace](../prototype/TRACEABILITY.csv), [handoff](handoffs/2026-12-01-daniel-prototype-lofi.md).
- **Supersession:** Extends D006/D012 for this prototype only; preserves historical/source wording and final AWS requirements. Explicit automated dispatch and slice build permission supersede prior manual-dispatch/capture-only wording for this task. No PRD edits.
- **ID coordination:** Read-only remote main check returned 7b929e4; D014 is free there. No PR opened. Orchestrator must refresh main and allocate the next free ID at PR time. Existing PR #3's D012 collision remains Drew's follow-up, not repaired here.
- **Open:** Pillar variants, giving ranges, individual qualifier, unlabeled sketch panel, actual assets/contact, no Trello card; see OPEN-QUESTIONS.
- **Publication:** Committed locally on daniel/prototype-lofi by the Claude orchestrator after each build round (see git log); not pushed, no PR, not deployed.


## D003 / D014 implementation note — 2026-12-01T02:09:25Z

- **Confirmed authorization:** Daniel's November 30 Mountain Time dispatch through Claude authorized presentation and micro-interaction changes on the existing `daniel/prototype-lofi` slice only. It assigns local commits to the Claude orchestrator and prohibits push/PR/deployment; this task-specific boundary overrides the context-only main fast path for this implementation-linked documentation.
- **Assistant proposal:** Warm paper/deep green/sun tokens, system serif/sans typography, editorial rows and split bands, CSS-only labeled photo frames. These implement D003's direction for prototype review; they do not approve branding, replace original content requirements or change D014's unresolved defaults.
- **Rationale:** A shared CSS foundation adds visual coherence while preserving consent placeholders, frontend-only honesty and the bandwidth budget. Admin density and field target variants are comments for future slices, not new screens.
- **Verified result / limits:** [Design verification](../prototype/verification/design-results.md) records passing build/typecheck/DOM/static checks and browser checks not run after Chrome abort. Every behavior/trace status is preserved. [Work log](ai-work-log.md#2026-12-01t020925z--daniel--prototype-design). No new decision ID allocated or main reconciliation claimed.


## D003 / D014 QA correction note — 2026-12-01T02:24:00Z

- **Confirmed authorization:** Daniel authorized fix round 1 via Claude orchestrator, source Claude QA round 1. Fix only listed focus/scroll/name/target/favicon/notice defects, quiet sample action and stale evidence; retain routes, fields, validation, copy, dependencies and proposed visual direction. Leave implementation-linked documentation with code for the orchestrator; no push/PR/deployment. This task-specific boundary applies instead of the context-only main fast path.
- **Verified result / limits:** Prior Claude QA measured five mobile Lighthouse Accessibility/Performance 100 results and 3.6 s simulated slow-3G timing (separate slow-3G Performance 82), ~71.6 KB transfer and no external requests. Headless Chromium, simulated throttling; not a real device or WCAG conformance. Historical builder checks passed build/typecheck/DOM/static checks; Claude QA round 2 subsequently verified D1–D10. [Evidence](../prototype/verification/fix1-results.md), [work log](ai-work-log.md#2026-12-01t022400z--daniel--prototype-fix1).
- **Supersession / rationale:** Corrects publication status and stale browser-blocker claims in current docs while preserving historical builder logs. No new product/default approval or decision ID; production statuses remain incomplete. Initial entry must preserve natural Tab order; only later route/reset transitions move focus, and only submit attempts focus errors.


## Prototype fix round 2 QA update

Committed locally on daniel/prototype-lofi by the Claude orchestrator after each build round (see git log); not pushed, no PR, not deployed.

Claude QA round 2 verified D1–D10; axe reported 0 violations on 31 routes at 375/1280; 12 mobile Lighthouse routes scored Accessibility 100 / Performance 100, with approximately 81 KB transfer. Headless Chromium and simulated throttling; prototype evidence only, not WCAG conformance or production evidence. Round 1 measured Home simulated slow-3G FCP/LCP/TTI 3.6 s (Performance 82). Prior builder browser-launch restrictions remain historical evidence, not the current slice-1/2 QA state. [Fix and slice-3 evidence](../prototype/verification/fix2-slice3-results.md) will record new checks separately. Daniel authorized A1–A9 and slice 3 via Claude orchestrator on November 30 Mountain Time; this does not approve deployment or new production requirements.


## D014 implementation and correction follow-up — 2026-12-01T03:31:14Z

- **Confirmed authorization:** Daniel's combined fix2/slice3 dispatch authorizes A1–A9 and local frontend field simulation; orchestrator owns commits. Committed locally on daniel/prototype-lofi by the Claude orchestrator after each build round (see git log); not pushed, no PR, not deployed.
- **Implementation rationale / verified result:** Persistent focus destinations and live regions cover removed admin controls; explicit Update avoids accidental select-history changes. Home now receives published text by prop. Field uses the existing shared contract and in-memory store, with timers canceled on Reset and no storage/network APIs. Input contract versus working capture UI is distinguished in FIN/ENT trace rows. [Evidence](../prototype/verification/fix2-slice3-results.md).
- **Needs clarification / assistant interpretation:** Unlabeled Board 2 lower-right list means queue/review for this prototype per dispatch; sketch author/team confirmation remains outstanding. Optional minor/guardian inputs carry forward the existing review safeguard; full consent provenance remains deferred. No new product requirement, role/default approval or decision ID.
- **Supersession:** Field placeholder and slice-2 type-only FIN/ENT claims are superseded by explicit slice-3 simulation and production deferrals; original GPS/photo/durable/offline/security/automatic-background/resume requirements remain intact. [Work log](ai-work-log.md#2026-12-01t033114z--daniel--prototype-fix2-slice3), [current handoff](handoffs/2026-12-01-daniel-fix2-slice3.md). Both PRD files unchanged.
