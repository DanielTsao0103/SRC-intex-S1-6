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

Slice-2 follow-up (2026-12-01T03:03:43Z): staff placeholder replaced by the local demo described below; public source/style preserved, no publishing.

Daniel authorized the shell + public journey assignment via Claude orchestrator. OpenAI Codex (CLI) implemented the local frontend under [prototype/](../prototype/README.md) on `daniel/prototype-lofi`, base `7b929e4`. Public routes, full conditional inquiry, demo confirmation/reset, and placeholders for slices 2/3 exist; no production services, real submissions, media, figures or deployment. This supersedes the earlier “nothing built / build authorization pending” notes for slice 1 only.

**Verified result:** locked install/build/strict typecheck pass; DOM navigation/validation/focus/reset tests pass; raw build 218,593 bytes (gzip 68,194). The [trace](../prototype/TRACEABILITY.csv) preserves all 402 inventory IDs; README records narrow completion, production gaps, and N/A for the three superseded/not-applicable process items. [D014](decisions.md#d014--prototype-slice-1-defaults-provisional-id) records proposed defaults without claiming team adoption.

**Current publication correction (fix round 1):** The original builder could not stage, but the orchestrator subsequently committed slice 1 locally at `3d683a4` and the design pass at `38954ed` on `daniel/prototype-lofi`. Nothing pushed, merged or deployed. Claude QA round 1 later ran browser checks and found D1–D10; see the current QA/fix entry below. WCAG 2.2 AA and course DoD remain incomplete.

Next: Claude QA re-verifies the local fix round, then the orchestrator reviews and commits it. Publishing requires separate authorization. No merge or deployment is authorized. Daniel/Ivy supply the Trello card. See [handoff](handoffs/2026-12-01-daniel-prototype-lofi.md) and work-log entry `2026-12-01T01:57:23Z-daniel-prototype-slice1`.


## Prototype design pass — 2026-12-01T02:09:25Z

**Historical verified result:** The design build followed the orchestrator's slice-1 build. The authorized presentation pass added: shared tokens, editorial layouts, labeled CSS photo frames and restrained accessible interaction styles. Brand tokens are an **assistant proposal**, not client approval. Routes, labels, inquiry behavior, dependencies and all trace statuses are unchanged.

Build/typecheck, 19-route/20-destination DOM suite and inventory/API/contrast checks pass. Final artifacts: **227,801 raw bytes / 69,908 gzip bytes**. [Design evidence](../prototype/verification/design-results.md), [audit](../prototype/verification/design-audit.md), [log entry](ai-work-log.md#2026-12-01t020925z--daniel--prototype-design). The design builder could not launch Chrome. Claude QA round 1 subsequently ran screenshots, keyboard/reflow and Lighthouse checks; the current evidence and defects are recorded below. D1–D10 were subsequently verified by Claude QA round 2; remaining manual/device checks and production acceptance are incomplete.

Committed locally on daniel/prototype-lofi by the Claude orchestrator after each build round (see git log); not pushed, no PR, not deployed.


## Prototype fix round 1 — 2026-12-01T02:24:00Z

**Confirmed authorization:** Daniel authorized D1–D10 via Claude orchestrator. Committed locally on daniel/prototype-lofi by the Claude orchestrator after each build round (see git log); not pushed, no PR, not deployed.

**Verified result, prior Claude QA round 1:** Playwright + axe at 375/1280 on 20 routes; mobile Lighthouse Accessibility 100 and Performance 100 on `#/`, `#/work-with-us`, `#/inquiry?type=donor`, `#/about`, `#/inquiry/done`; separate simulated slow-3G Home FCP/LCP/TTI 3.6 s, ~71.6 KB transfer; 0 external requests reported. Verified by Claude QA round 1, headless Chromium, simulated throttling — not a real device and not WCAG conformance. The separate slow-3G JSON has Performance 82. Scores are prototype evidence only, and QA found the defects addressed here.

**Current patch:** Submit-only error-summary focus; no initial heading focus; later route/reset heading focus without ring; measured/capped banner clearance and non-sticky short viewports; visible-text logo name; route-cleared reset notice; empty data favicon; three >=44px CTA hooks; decorative arrows hidden; quiet sample button. Publication follows the orchestrator build-round rule above. Only PROC-10, PROC-12 and PROTO-01 README completion labels change to N/A; trace statuses remain unchanged, production/accessibility obligations not complete.

**Current verification / limits:** Build/typecheck, expanded DOM regression suite and existing static/inventory/contrast checks pass. Raw 228,837 bytes / gzip 70,203 bytes, no dependency changes. The historical builder could not launch Chromium; Claude QA round 2 subsequently verified D1–D10. See [fix evidence](../prototype/verification/fix1-results.md), [handoff](handoffs/2026-12-01-daniel-prototype-lofi.md#fix-round-1-addendum--2026-12-01t022400z), [work log](ai-work-log.md#2026-12-01t022400z--daniel--prototype-fix1).

Next: Claude QA re-runs browser/axe/form/zoom checks; orchestrator reviews and commits. Shared-brain writeback is saved locally and remains unsynced; no publishing or production/course completion claimed.


## Prototype slice 2 — 2026-12-01T03:03:43Z

**Verified local result:** Staff frontend implemented. Committed locally on daniel/prototype-lofi by the Claude orchestrator after each build round (see git log); not pushed, no PR, not deployed.

Offline locked install/build/typecheck, public and staff DOM workflows, state boundary checks, full 402-ID trace/API/Unicode/token/contrast checks pass; **269,716 raw / 81,379 gzip bytes**. Claude QA round 2 subsequently exercised 31 routes with axe at 375/1280 and 12 mobile Lighthouse routes; see the QA update below. [Slice-2 behavior/limits](../prototype/README.md#slice-2-staff-demo), [handoff](handoffs/2026-12-01-daniel-prototype-lofi.md#slice-2-staff-area-addendum), [work log](ai-work-log.md#2026-12-01t030343z--daniel--prototype-slice2). Next: Claude QA reviews fix round 2 and slice 3. Local only; not pushed, merged or deployed. Course/production completion remains unverified.


## Prototype fix round 2 QA update

Committed locally on daniel/prototype-lofi by the Claude orchestrator after each build round (see git log); not pushed, no PR, not deployed.

Claude QA round 2 verified D1–D10; axe reported 0 violations on 31 routes at 375/1280; 12 mobile Lighthouse routes scored Accessibility 100 / Performance 100, with approximately 81 KB transfer. Headless Chromium and simulated throttling; prototype evidence only, not WCAG conformance or production evidence. Round 1 measured Home simulated slow-3G FCP/LCP/TTI 3.6 s (Performance 82). Prior builder browser-launch restrictions remain historical evidence, not the current slice-1/2 QA state. [Fix and slice-3 evidence](../prototype/verification/fix2-slice3-results.md) will record new checks separately. Daniel authorized A1–A9 and slice 3 via Claude orchestrator on November 30 Mountain Time; this does not approve deployment or new production requirements.


## Prototype fix round 2 and slice 3 — 2026-12-01T03:31:14Z

Committed locally on daniel/prototype-lofi by the Claude orchestrator after each build round (see git log); not pushed, no PR, not deployed.

**Verified local result:** A1–A9 implemented, then slice 3: Records/New entry/Review & send, all 11 input slots, conditional metrics and currency/month, story per-person consent, unresolved GPS and disabled photos. In-memory UUID queue, Offline hold, one-second Syncing to Synced/Failed, manual Retry, Pending staff approval/rejection and reset-safe timers. No production data or services. Final build 291,740 raw / 87,059 gzip bytes; artifact sizes, not measured transfer.

Build/typecheck, public/admin/fix/field DOM tests, state and static checks pass. 402 trace rows, no blanks and zero Planned slice statuses. Browser checks for this build **not run** because Chromium launch is denied; prior Claude QA rounds 1–2 remain historical evidence, not certification of this build. Manual/device checks, WCAG 2.2 AA, Lighthouse ≥90, 1 MB/five-second slow-3G and production/course DoD remain required. No real offline or security behavior is implemented.

[Work log](ai-work-log.md#2026-12-01t033114z--daniel--prototype-fix2-slice3), [handoff](handoffs/2026-12-01-daniel-fix2-slice3.md), [checks](../prototype/verification/fix2-slice3-results.md). Claude QA re-verifies both parts; orchestrator owns commit. Shared-brain files are local and not synced to remote main. No push, PR or deployment authorized.
