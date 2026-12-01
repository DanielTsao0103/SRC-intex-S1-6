# Working together with four people and four AIs
Repository setup is authorized by Daniel; the detailed day-to-day workflow below is proposed for team adoption.

## Set up once
The private repository is https://github.com/DanielTsao0103/srca-intex-f26 under Daniel’s account. Its initial files are this package. Obtain verified GitHub usernames before adding the other teammates. If an application repository already exists, add these docs there instead of creating a second competing code repository; reconcile any existing AGENTS.md rather than overwriting it.
Record adoption in decisions.md. Tell each AI to read AI_START_HERE.md and verify actual file access.

## Each session
1. Identify your Trello card and scope; check teammates' active work.
2. Inspect local changes; preserve them. Fetch remote changes. Update clean main with a fast-forward, then create a task branch.
3. Read the latest shared docs; do not begin from an old ZIP or pasted chat alone.
4. Work and verify. Commit focused changes and update relevant docs in the same PR.
5. Push the task branch, open a PR linked to the card, ask one teammate to review.
6. Merge after resolving review/checks; teammates refresh before their next task.
7. Add a dated handoff when incomplete. Update status only with evidence.

Use branch names such as daniel/fund-page, ivy/crm-intake, drew/field-sync and seth/aws-config as EXAMPLES, not assigned responsibilities. On one computer, concurrent AIs need separate worktrees/clones; they must not switch a shared checkout's branch underneath each other.

## Keep one plan
Use the existing required Trello board for backlog, owners, estimates and course screenshots; FigJam for required design artifacts; GitHub for source, reviewed technical docs, PRs and implementation evidence. Link between them.
Daily Scrum: discuss progress toward the Sprint Goal, blockers and the next shared plan. Follow the course's Monday–Thursday sprint/evidence instructions and per-day card requirements in the PRD.
Product Owner orders product work; Scrum Master supports the process. Developers decide their plan and distribute work. One course card owner does not forbid pairing.

## Prevent AI drift
No AI reads another private conversation automatically. GitHub stores the shared memory; each AI must fetch/read it and commit relevant updates. Local working documents do not count as shared until pushed and merged. For context-only documentation, follow the [fast path](../AGENTS.md#fast-path-for-context-only-shared-brain-updates) to land changes on main in the same session; the implementation PR and review steps above still apply to implementation. Some tools do not automatically honor AGENTS.md, so explicitly load it.
Prefer short additive decision entries and task-specific handoffs over four agents rewriting the PRD at once. Coordinate central schema and API contracts. Use the PRD's source/proposal labels.

## First meeting checklist
Agree canonical repository, content ownership, first Sprint Goal, first integration slice, technical owners and code-review partner rotation. Confirm AWS setup ownership, open role/page questions and first-release additions. Preserve the original fixed deliverables.
