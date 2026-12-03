## Shared brain: required for every teammate and AI

Before working, read [AGENTS.md](AGENTS.md), [AI_START_HERE.md](AI_START_HERE.md), the [AI work log](docs/ai-work-log.md), and current status/decision documents. After any prompt that changes code, plans, decisions or project understanding, append a dated log entry and update the affected current documents before declaring completion. Include request summary, changes, concise rationale, sources, verification, open questions and next steps. Preserve earlier entries and publish documentation with the work so teammates can see it.

This applies even to useful discoveries or decisions with no code change. Record durable conclusions and rationale; exclude secrets and private internal reasoning. If an AI does not automatically load repository instructions, explicitly give it these files. Repository access alone does not automatically execute this policy. Full workflow and completion requirements are in AGENTS.md.

---

# SR&C — INTEX Team 1-06
The team works in [SRC-intex-S1-6](https://github.com/DanielTsao0103/SRC-intex-S1-6), owned by DanielTsao0103. The application and shared-brain documents are maintained on `main`.

## Live website

[Open the connected SR&C website](https://solomonriseandcare.1-06.is404.net/) or [sign in to the staff workspace](https://solomonriseandcare.1-06.is404.net/#/login). Use this AWS site for database-backed work.

The [older GitHub Pages demo](https://danieltsao0103.github.io/SRC-intex-S1-6/) is a separate prototype. Its changes do not reach the AWS database. See the [original Pages handoff](docs/handoffs/2026-12-01-daniel-pages-current-site.md).

## AWS and database-backed features

GitHub merges to `main` run the Elastic Beanstalk deployment workflow. The AWS runtime connects to private PostgreSQL `intex-db` as `intex_app`. Follow [Add a database-backed feature](docs/backend/aws-intex-db-integration.md) for the app connection, schema source, authorization, and feature verification.

## Run the current website

The website running on Daniel’s local machine is committed on `main`. Start with Node 24.15+ (24.x), Node 22.22.2+ (22.x), or Node 26+; this handoff was checked with Node 26.0.0 / npm 11.14.1. No `.env`, API keys or database setup are needed for the prototype.

```sh
git clone https://github.com/DanielTsao0103/SRC-intex-S1-6.git
cd SRC-intex-S1-6
npm ci --prefix prototype
npm run dev --prefix prototype -- --host 127.0.0.1 --port 5173 --strictPort
```

Open **http://127.0.0.1:5173/#/**. Existing clones should preserve local edits, then switch to `main`, run `git pull --ff-only origin main`, and repeat the install/start commands. If port 5173 is already occupied, stop your own previous server or choose another port.

The same source, images, fonts and initial demo content are included. Forms and editor changes are session-only; another person’s browser edits are not synced by GitHub. Export a draft backup before reloading if you need to retain editor work. Repository access is required; this does not update the separate hosted demo. See [team onboarding](docs/team-onboarding.md) for checks and collaboration.

## Start here
1. Read AI_START_HERE.md and give it to your AI with access to this entire folder.
2. Read AGENTS.md, docs/status.md, docs/decisions.md, the full docs/INTEX_Team_1-06_PRD.html and docs/second-brain.md.
3. Clone this private repository and follow docs/team-onboarding.md. Teammate GitHub usernames are still needed to grant access.
4. Keep Trello/FigJam as the required course planning/evidence boards; link cards to GitHub pull requests.
5. Agree on implementation cards and build the first integrated flow before broadening scope.

## People
- Daniel Tsao: confirmed Product Owner; also develops.
- Ivy Sanford: confirmed Scrum Master; also develops.
- Drew Ferguson and Seth Sherman: developers.
Technical ownership is proposed until the team assigns actual cards.

## What is included
The current complete PRD (planning version v8), a full second-brain snapshot (Page sequence 3), an AI-readable PRD rendition, instructions, decision/status registers, collaboration/deployment guidance, traceability and handoff templates, source links and file checksums.
Earlier PRD versions are superseded; the latest PRD retains their content and QA corrections. Local editing scripts and transfer helpers are not team deliverables and are excluded.

## Repository versus hosting
GitHub stores source, documentation and change history; AWS runs the application. Keep GitHub when deploying to AWS. GitHub Pages is not required. The current INTEX course plan calls for AWS Elastic Beanstalk, PostgreSQL-compatible RDS/Aurora, DNS and HTTPS plus its detailed networking/security/handoff evidence; do not replace these with another host without checking instructor requirements.

## Current authority and duplication
Daniel authorized this repository setup on November 30, 2026. Merged repository documents are the shared working plan going forward. The included PRD and second-brain export preserve the pre-repository planning snapshot. Treat the native ChatGPT Page as a reference/capture inbox and reconcile later additions in GitHub. Land context-only changes on main using the [shared-brain fast path](AGENTS.md#fast-path-for-context-only-shared-brain-updates); keep implementation and changes to requirements in the review workflow.
docs/INTEX_Team_1-06_PRD.html is the preserved full PRD. docs/prd-readable.md is a generated convenience rendition: edit the authoritative HTML or deliberately migrate it once with a preservation review, then regenerate this rendition. Do not maintain two independent PRDs.
Original assignment sources remain authoritative for original requirements. New clarifications need their actual source/date.

## Not included
No production app, database, deployment, received client photos/documents, completed mission video or course-board export is included. Links to source material are in docs/source-index.md. The separate employment-research report is referenced there; its bytes could not be retrieved for this bundle. Review it separately before treating any finding as current.

## Paper prototype handoff

Review the [original paper sketches and frontend prototype brief](docs/prototype/README.md). Use the [Claude orchestration prompt](docs/prototype/claude-orchestrator-prompt.md) to plan the work before Codex builds. Daniel subsequently authorized all three local frontend slices; see the [current prototype handoff](docs/handoffs/2026-12-01-daniel-fix2-slice3.md).


## Reviewed website and current context — December 1, 2026

The current prototype includes the reviewed public redesign, full-tab visual editor, responsive manipulation, donor/volunteer journeys, prospective collaborator strip, chart-first KPI previews and sample social platform access points. Daniel authorized pushing this source and research to main after review; earlier local-only statements are historical. See the [release handoff](docs/handoffs/2026-12-01-daniel-reviewed-site-release.md), [research brief](docs/research/solomon-islands-story-context-2026-12-01.md) and [work log](docs/ai-work-log.md). A main source push does not update the separate gh-pages demo or deploy AWS. Production data/authentication/persistence and original course acceptance remain open.


## Initial field database connection

The isolated offline `/field/` app and initial text-visit submission/private staff-review connection were merged in [PR #26](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/26) at `73561fb` and deployed through the existing AWS pipeline. The connection is disabled by default; account mapping and feature enablement remain separate owner tasks. `npm run build --prefix prototype` builds both public/admin and field entries. See [owner enablement and test scope](docs/handoffs/2026-12-02-drew-field-database-connection.md). The full four-type/photo/consent/review/public-result continuation is now implemented locally with prepared owner migrations 102/103. It is not yet an activated production service or accepted Android application. See the [current completion evidence and remaining gates](docs/handoffs/2026-12-03-drew-field-three-round-qa.md) and [user/recovery guide](docs/field-app-guide.md).
