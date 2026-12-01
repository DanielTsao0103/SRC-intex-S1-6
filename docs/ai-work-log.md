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

## 2026-12-01T00:40:00Z — daniel — shared-brain-writeback
- Requester / owner / AI tool: Daniel Tsao / Daniel / ChatGPT Codex.
- Branch / commit or PR: main; policy commit [34f8524](https://github.com/DanielTsao0103/srca-intex-f26/commit/34f8524c68298230281b14e6522e6d44f9f8f6d6). Follow-on documentation commits are in the history of this file and the linked documents.
- Request summary: Make the repository a consecutive, current shared brain so every teammate AI records repository changes, revised project understanding and additional information arising from prompts.
- Classification: Confirmed decision from Daniel; documentation implementation.
- Changes or new knowledge: Mandatory shared-brain writeback in AGENTS.md; this chronological log and template; entry points and current documents linked to this workflow as part of this documentation task.
- Decision and concise rationale: Make writeback part of task completion. Keep history and synchronized current documents so future sessions recover both present state and reasons for changes.
- Sources / evidence: Daniel's direct instruction in the November 30, 2026 America/Denver session; existing repository README and AGENTS.md. Entry timestamp approximates task start in UTC, which falls on December 1.
- Files / current documents updated: AGENTS.md and docs/ai-work-log.md; subsequent documentation commits cover README.md, AI_START_HERE.md, docs/status.md and docs/decisions.md.

## 2026-12-01T01:09:47Z — daniel — paper-prototype-handoff
- Requester / owner / AI tool: Daniel Tsao / Daniel / ChatGPT Codex.
- Branch / commit or PR: main after merge of PR #2.
- Request summary: Save the two Team 1-06 sketch photos and update Claude's orchestrator prompt. Daniel confirmed the next build will be low fidelity and frontend only; build work is deferred until Claude plans and Daniel authorizes it.
- Classification: Confirmed scope; build authorization pending.
- Changes or new knowledge: Preserve originals, index the sketch variants and map planned public, admin and field views. Document demo boundaries and give Claude a repeatable handoff to Codex without introducing competing product requirements.
- Decision and concise rationale: Use the sketches to inform planning and reconcile rubric coverage; do not build or publish before authorization.
- Sources / evidence: Daniel's November 30 instruction and two attached photos; [prototype brief](prototype/README.md), [Claude prompt](prototype/claude-orchestrator-prompt.md), PRD, README, AI start instructions, status and D012.
- Verification actually performed and limitations: Both PNGs checked against attachment dimensions and original bytes; documentation links and changed paths checked. No application code, build, tests, integration, or deployment.
- Open questions / blockers: Claude compares sketch variants and PRD coverage, identifies decisions, and drafts one Codex assignment for Daniel to authorize. Static preview sharing remains a separate decision.
- Next steps / owner: Claude prepares the bounded assignment; Daniel authorizes any build.

## 2026-12-01T01:13:43Z — daniel — context-writeback-fast-path
- Requester / owner / AI tool: Daniel Tsao / Daniel / ChatGPT Codex.
- Branch / commit or PR: main after merge of PR #2.
- Request summary: Confirmed decision in Daniel’s November 30 instructions. Land informational shared-brain updates without leaving unmerged PRs; provide Claude the entire repo rather than only the prototype PR.
- Classification: Confirmed decision.
- Changes or new knowledge: Documented the same-session merge path in AGENTS.md and onboarding, added D013, and made the Claude prompt consume full repository context. Application and deployment changes remain in the normal review path.
- Decision and concise rationale: Keep shared informational knowledge available on main promptly, while implementation changes and deployment continue through established review.
- Sources / evidence: [D013](decisions.md#d013--land-informational-writeback-on-main-in-the-same-session); [AGENTS.md](../AGENTS.md).
- Verification actually performed and limitations: Documentation changes landed on main in PR #2; this records shared-brain policy only, not app code or deployment.
- Next steps / owner: Claude consumes the merged repository snapshot.

## 2026-12-01T01:23:00Z — drew — product-rundown
- Requester / owner / AI tool: Drew Ferguson / Drew / ChatGPT Codex.
- Branch / commit or PR: [PR #3](https://github.com/DanielTsao0103/srca-intex-f26/pull/3), branch drew/product-rundown.
- Request summary: Add the discussion covering SR&C's product goal, admin needs, Crazy 8s, MoSCoW and concise backlog based on the assignment rubric and shared repository.
- Classification: Conversation summary and planning proposal, not team-approved scope.
- Changes or new knowledge: Added a draft product rundown with a consistent SR&C shorthand, formal naming guidance, core workflows and distinction between requirements and optional proposals.
- Decision and concise rationale: Keep the authoritative PRD as source of fixed requirements; label MoSCoW and prioritization as discussion until the team agrees.
- Sources / evidence: Drew's conversation and repository PRD, status, decisions, prototype brief and team workflow; [product rundown](design-notes/drew-product-rundown.md).
- Files / current documents updated: Product rundown, status and decision register; this log.
- Verification actually performed and limitations: Confirmed the files are committed on the branch. GitHub reports conflicts with concurrent main-branch updates in status, decisions and this log; PR remains open for review and the branch has not been merged.
- Open questions / blockers: Resolve PR #3 merge conflicts and team review; agree backlog priority and assignment in the team's planning system.
- Next steps / owner: Drew/team review the proposal; maintainer resolves conflict and merges if approved.
- Supersedes / follows up: D014 records Drew’s consistent shorthand preference; this proposal does not supersede the PRD.
