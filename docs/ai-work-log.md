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
