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
| D011 | 2026-11-30 | Require AI shared-brain writeback for every qualifying task, including planning knowledge without code changes. | Daniel explicit instruction | Confirmed; documented on main | All participating AIs |
| D012 | 2026-11-30 | Treat Team 1-06 paper screens as design inputs for a frontend-only low-fidelity prototype; defer build until separately authorized. | Daniel, paper prototype intake | Confirmed scope; build authorization pending | Daniel / prototype team |
| D013 | 2026-11-30 | Land informational shared-brain updates on main in the same session and give Claude full repository context. | Daniel explicit instruction | Confirmed | Participating AIs |
| D014 | 2026-11-30 | Use SR&C consistently as Drew’s project shorthand; retain formal organization naming where required. | Drew explicit instruction: “It will alwasy be SR&C.” | Confirmed naming preference | All project summaries |

Add new entries with source links, rationale, consequences and superseded decision IDs. Never convert an assistant proposal into a confirmed decision without evidence.

## D011 — Mandatory AI shared-brain writeback
- Date: November 30, 2026 (America/Denver); December 1 in UTC.
- Origin / owner: Daniel Tsao, explicit instruction to keep all meaningful prompt-driven repository changes and new project information in a consecutive shared repository record.
- Status: Confirmed by Daniel; documented on main. Individual teammate adoption and cross-tool automatic loading are not verified.
- Decision: Every participating AI must read current repository instructions and the [AI work log](ai-work-log.md) at session start. Every qualifying task must append a dated log entry, update affected current documents, publish authorized work, and report synchronization status before completion. This includes planning and new understanding with no code diff.
- Rationale / consequences: Shared project knowledge must survive private chats and remain recoverable across teammates. Record concise conclusions, evidence and rationale, preserve prior history and concurrent entries, and distinguish proposals from confirmed decisions. Secrets, sensitive personal information and private internal reasoning are excluded.

## D012 — Stage the paper prototype before implementation
- Date: November 30, 2026 (America/Denver); December 1 in UTC.
- Origin / owner: Daniel Tsao, paper prototype intake and build authorization instruction.
- Status: Confirmed scope; build authorization pending.
- Decision: Save both Team 1-06 paper screen variants, document how public, admin, and field flows relate to the PRD, and have Claude prepare one bounded Codex assignment. Keep the next prototype low fidelity and frontend only. Do not build or publish until Daniel separately authorizes implementation.
- Rationale / consequences: The sketches are inputs for reconciling rubric coverage and identifying decisions. They do not replace the PRD or authorize backend work, integrations, or publication.
- Sources: [prototype brief](prototype/README.md); [Claude orchestrator prompt](prototype/claude-orchestrator-prompt.md).
- Supersession: Not applicable.

## D013 — Land informational writeback on main in the same session
- Date: November 30, 2026 (America/Denver); December 1 in UTC.
- Origin / owner: Daniel Tsao, explicit instruction.
- Status: Confirmed.
- Decision: Informational shared-brain updates should reach main in the same session rather than remain in an unmerged PR. Provide Claude the complete current repository context.
- Rationale / consequences: Shared knowledge stays available to all project AIs promptly. Implementation changes and deployment continue through the established review process.
- Sources: [AGENTS.md](../AGENTS.md); [AI work log](ai-work-log.md).
- Supersession: Not applicable.

## D014 — Use SR&C as Drew’s consistent shorthand
- Date: November 30, 2026 (America/Denver); December 1 in UTC.
- Origin / owner: Drew Ferguson, explicit instruction: “It will alwasy be SR&C.”
- Status: Confirmed naming preference for team-facing summaries and conversation.
- Decision: Use SR&C consistently as project shorthand. Keep “Solomon Rise & Care Association” or “SRCA” where the original assignment, formal source, or organization name requires it; this preference does not rename the organization.
- Rationale / consequences: Match Drew’s chosen project wording while preserving accurate source terminology. The product rundown records both forms and their use.
- Sources / evidence: Drew’s instruction in the Codex conversation; [product rundown](design-notes/drew-product-rundown.md).
- Supersession: Not applicable.
