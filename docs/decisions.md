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
