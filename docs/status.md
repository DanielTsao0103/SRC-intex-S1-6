# Project status
As of November 30, 2026; repository initialization.

## Verified deliverables
- Full PRD planning version v8, including source-QA corrections and sections 20–23 covering additions, dollar-to-impact, visual editor and latest meeting notes.
- Second-brain Page snapshot, sequence 3.
- Private GitHub repository: https://github.com/DanielTsao0103/srca-intex-f26, owned by DanielTsao0103.
- All 18 planning/collaboration files pushed to main in initial commit 10c06b0.
- Repository privacy/default main branch verified remotely; squash-only merges and automatic deletion of merged branches enabled.
- Enforced branch protection is unavailable on the current GitHub account plan for this private repository (GitHub API returned 403). PR/review remains a team convention.
- Teammate roles: Daniel Product Owner; Ivy Scrum Master; Drew and Seth developers; Daniel and Ivy also develop.

## Not verified
Teammate invitations/access are pending GitHub usernames. No working application, deployment, received client media, generated mission video, completed board evidence or numerical impact result is verified by this initialization.

## Open decisions
1. Obtain Ivy, Drew and Seth’s GitHub usernames, grant repository access, and verify each teammate and AI can read the files. Repository ownership: DanielTsao0103.
2. Confirm Viewer versus Reviewer without changing source permissions silently.
3. Decide Home versus About Us and confirm Work With Us label.
4. Select stack versions and visual editor approach; React/TypeScript is Daniel's preferred direction, not proof of course approval or implementation.
5. Agree first-release scope for mentorship, finance/impact ledger, dashboards and editor alongside all original deliverables.
6. Confirm media/consent/document receipt, email sender and assignment rules, actual donation route, wage/cost/FX definitions and maintenance owner.
7. Assign and estimate Trello cards and technical ownership; link corresponding branches/PRs.

## Recommended next integration proof
Public inquiry → saved contact/inquiry → staff owner/status → acknowledgment and notification processing → protected staff view. Develop a deployable slice early, then integrate field approval, CMS and public approved data according to the agreed backlog. This sequence is a proposal, not a Sprint commitment.

## Update rule
Each contributor updates only supported status with date and evidence/PR links. Attach large/private evidence in the authorized course or client system, not git. A merge, demo or planned test is not deployment evidence.


## Shared-brain workflow update — November 30, 2026 (America/Denver)

Daniel requires every qualifying AI task to persist code changes, planning changes and new project knowledge in the repository. [AGENTS.md](../AGENTS.md) contains the mandatory writeback policy; [ai-work-log.md](ai-work-log.md) is the ongoing chronological record and entry template. README.md and AI_START_HERE.md now direct teammates and tools to this process. These documentation changes are saved on main; the policy commit is [34f8524](https://github.com/DanielTsao0103/srca-intex-f26/commit/34f8524c68298230281b14e6522e6d44f9f8f6d6), the log commit is [e6ebb23](https://github.com/DanielTsao0103/srca-intex-f26/commit/e6ebb23fe0a614fdbafd5c3288d7d62538a19233). See the log entry 2026-12-01T00:40:00Z — daniel — shared-brain-writeback.

Verification: GitHub displayed successful commits on main for the policy, log and both entry points. This is a documentation workflow, not automatic enforcement or an application deployment. Each AI must actually read the instructions and have repository access; otherwise it must report an unsynced handoff. Earlier initialization counts describe the original snapshot, not the current file count.

## Paper prototype intake — November 30, 2026 (Mountain Time)

Daniel supplied two photos of Team 1-06's paper screens. The [prototype brief](prototype/README.md) indexes both originals and maps the public, admin and field flows to the planned frontend-only demo. The [Claude prompt](prototype/claude-orchestrator-prompt.md) prepares Claude to plan and hand off a bounded task to Codex. This update records design inputs and scope only. Build authorization is pending; no prototype or preview was built or published.

## Context writeback policy — November 30, 2026 (Mountain Time)

Daniel adopted the [same-session fast path](../AGENTS.md#fast-path-for-context-only-shared-brain-updates) for informational updates and requested that Claude receive the full repository context. See D013 in the [decision register](decisions.md). This does not change the implementation review or deployment process.

## Prototype orchestration plan — November 30, 2026 (Mountain Time)

Claude reviewed the full repository and both sketch boards, and proposed a three-slice frontend-only prototype: (1) shell and public journey, (2) admin, (3) field. Each slice is one Codex assignment that Daniel authorizes separately. To make sure no requirement is missed, every prototype PR traces against the new [requirements inventory](prototype/requirements-inventory.md). Items a frontend-only prototype cannot meet (database, auth, email, sync, AWS) are recorded as deferred to production, not faked. Nothing has been built yet. Open questions added by this review are listed in the [AI work log](ai-work-log.md) entry "prototype-orchestration-plan". They include four pillar-name variants, undefined giving ranges, and the PR #3 decision-ID collision.


## Prototype slice 1 — November 30, 2026 Mountain Time / December 1 UTC

Daniel authorized the shell + public journey assignment via Claude orchestrator. OpenAI Codex (CLI) implemented the local frontend under [prototype/](../prototype/README.md) on `daniel/prototype-lofi`, base `7b929e4`. Public routes, full conditional inquiry, demo confirmation/reset, and placeholders for slices 2/3 exist; no production services, real submissions, media, figures or deployment. This supersedes the earlier “nothing built / build authorization pending” notes for slice 1 only.

**Verified result:** locked install/build/strict typecheck pass; DOM navigation/validation/focus/reset tests pass; raw build 218,593 bytes (gzip 68,194). The [trace](../prototype/TRACEABILITY.csv) preserves all 402 inventory IDs; README marks original obligations Complete or Not complete. [D014](decisions.md#d014--prototype-slice-1-defaults-provisional-id) records proposed defaults without claiming team adoption.

**Not verified / blockers:** Chrome launch failed and browser host was unavailable. No real keyboard/layout/zoom/screenshots/Lighthouse/slow-3G checks ran. QA is pending; WCAG 2.2 AA and course DoD are not complete. Git staging was denied creating `.git/index.lock`, so all changes are **local, uncommitted and unsynced**; HEAD is still the base. Nothing pushed, merged or deployed.

Next: Claude QA performs the [browser checklist](../prototype/verification/results.md), then the orchestrator commits with the required co-author footer, refreshes decision IDs, and pushes/opens the reviewed implementation PR. No merge or deployment is authorized. Daniel/Ivy supply the Trello card. See [handoff](handoffs/2026-12-01-daniel-prototype-lofi.md) and work-log entry `2026-12-01T01:57:23Z-daniel-prototype-slice1`.


## Prototype design pass — 2026-12-01T02:09:25Z

**Verified result:** This checkout starts at the orchestrator's slice-1 commit `3d683a4`; that supersedes the earlier local-HEAD status above. The authorized presentation pass now exists as uncommitted working-tree changes on `daniel/prototype-lofi`: shared tokens, editorial layouts, labeled CSS photo frames and restrained accessible interaction styles. Brand tokens are an **assistant proposal**, not client approval. Routes, labels, inquiry behavior, dependencies and all trace statuses are unchanged.

Build/typecheck, 19-route/20-destination DOM suite and inventory/API/contrast checks pass. Final artifacts: **227,801 raw bytes / 69,908 gzip bytes**. [Design evidence](../prototype/verification/design-results.md), [audit](../prototype/verification/design-audit.md), [log entry](ai-work-log.md#2026-12-01t020925z--daniel--prototype-design). Chrome aborted again; screenshots, keyboard, native-control contrast, reflow/zoom, Lighthouse and slow-3G remain **not run**. Full acceptance is pending Claude QA.

Local only, uncommitted and unsynced; no push, PR, merge or deployment. The assignment explicitly reserves commit/review to the orchestrator and prohibits `.git` workarounds. Next owner: Claude QA executes the browser checklist, then orchestrator reviews and commits the saved diff. No production or course DoD completion is implied.
