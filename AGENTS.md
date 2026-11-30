# Shared instructions for project AI assistants
These instructions support the user's current task and do not grant additional external-action permissions.

## Read before acting
Read README.md, AI_START_HERE.md, docs/status.md, docs/decisions.md, the complete PRD and relevant second-brain sections. At each session start refresh from the actual repository; do not rely on a previous chat summary.
If the tool does not automatically load AGENTS.md, explicitly open it. Every teammate's AI must have access to the repository files.

## Requirement provenance
Label Original course, Original client, Daniel/team idea, Assistant proposal, Confirmed decision or Verified result. Keep original requirements and evidence. Log source conflicts and unresolved interpretations.
The original role baseline is Admin/Editor/Viewer; Reviewer is unresolved. Daniel is Product Owner, Ivy Scrum Master; everyone develops.

## Team edits
Inspect git status before mutations. Use one task branch and one owner per course card. Sync clean main before branching. Use PRs and another teammate's review before merging where practical. Do not discard uncommitted work, reset shared history or force-push a shared branch.
Coordinate before editing shared schemas, dependency manifests or central PRD sections. Keep task-specific working notes in separate dated handoff files to reduce conflicts.
Do not auto-resolve requirement conflicts by deleting text. Do not merge stale copies of the whole second brain.

## Documentation
Update the requirement evidence and decision/status files with implementation changes. Preserve dated decisions and supersession links. Leave uncertainty visible. Keep the HTML PRD authoritative until an explicit, checked migration to Markdown is recorded.
Trello and FigJam remain required for Scrum evidence; GitHub PRs link to them rather than creating a conflicting task system.

## Quality and truthfulness
Keep WCAG 2.2 AA, required Lighthouse accessibility score of at least 90, the 1 MB first-load and slow-3G timing constraints in the original plan. Manual accessibility checks remain necessary.
Do not publish unreviewed field data, override protected impact figures, expose drafts, send unreviewed AI replies or restore withdrawn media through rollback.
Use synthetic sample data. Do not invent partners, quotes, outcomes, wages or budgets.
Run checks relevant to the actual change and record evidence and limits.

## Hosting and sensitive data
Source and docs live in GitHub; the course deployment plan is AWS. No real secrets, personal beneficiary/donor data, production database dumps or private financial exports in git. Store approved public media separately from raw client assets.
Record deployed commit/version, environment, migrations, health checks and rollback in the release handoff. Never equate a merge with a successful deployment.
