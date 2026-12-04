# Compact work queues

Daniel requested a more compact staff overview based on the attached screenshot. All five queues now share a divided desktop strip and compact rows on narrow screens. Visible labels are shorter; accessible link names, filter destinations, role visibility and independent count errors/refresh remain intact. Viewer uses four equal columns.

Daniel authorized pushing live on December 4. [PR #141](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/141) merged as `1bae5e6`. [Release run 47300188518](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47300188518) passed all five jobs and deployed `gh-1bae5e603ace4fc8aa2587788b0f90a4328d2289-47300188518-1` to the existing `intex-web` environment in `us-west-1`.

## Verification

- `npm run build --prefix prototype`: passed, including TypeScript and public/field builds. Existing large-bundle advisory remains.
- Synthetic API Chromium checks: passed at 1557, 1280, 1024, 768, 390 and 320 pixels, with no page overflow; all five share one row on desktop.
- Preserved URLs, keyboard refresh, failed field count/retry, unlinked field account, failed inquiry counts and Viewer visibility: passed.
- Screenshots and measured geometry: `/Users/danieltsao/Documents/ChatGPT/Intex/output/compact-work-queues/`.
- `npm run verify --prefix prototype`: all 31 existing frontend suites passed; the normal staff-login-enabled public/field builds were restored.
- Queue surface height: 119 CSS pixels at 1557/1280; 353 CSS pixels as aligned rows at 1024/768/390/320.
- `git diff --check` and hidden-marker checks: passed.

The responsive/error/role tests above use synthetic local responses. The separate live verification below establishes the deployed layout and refresh behavior. Physical-device and full screen-reader acceptance remain separate.

## Pending Trello update — unsynced

Board: https://trello.com/b/3bYfxeUZ/group-1-6-intex

Automatic approval review rejected binding the private board tab, saying the source was outside the dashboard redesign authorization. No card was read or changed. Before syncing, verify the matching card is Daniel-owned and preserve its existing details.

Exact update to append:

> Work queue layout is live through PR #141: all five queues share a compact desktop strip and aligned phone rows. All 31 frontend suites, six-width local checks and all five release jobs passed. Live staff overview shows the compact group and both refresh controls work. Database/staff readiness and two Green health checks passed. Physical-device acceptance remains separate.


## Verified live release — 2026-12-04T08:54:20Z

- Exact version: `gh-1bae5e603ace4fc8aa2587788b0f90a4328d2289-47300188518-1`. All five jobs in [the release run](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47300188518) passed.
- Exact-version environment/database/staff verification reached `Health=Green database=true staff=true` at 08:52:43 and 08:52:55 UTC. The normal temporary Red state during batch rotation cleared.
- Public HTML serves the compact inline styles and labels. Independent `/health/ready` and `/api/v1/setup-status` checks passed at 08:51:30 UTC.
- Reloaded the existing authenticated Chrome staff session at `#/admin/home`: the five equal sections visibly share one strip, and the independent inquiry and field refresh actions returned 4 / 2 / 0 / 0 / 7. No inquiry, account, consent, content or database record was changed.
- Read-only asset/readiness evidence: `/Users/danieltsao/Documents/ChatGPT/Intex/output/compact-work-queues/live-release-check.json`.
- No migration, grant, authentication or deployment configuration change. Trello remains unsynced under the earlier private-board access rejection; no retry was attempted without additional board authorization.
- Rollback candidate recorded before deployment: `gh-9ab608411a1e499e788539ffdf99ff21fef54bb1-47298389597-1`. No rollback was performed. Recheck subsequent releases before restoring; another team release may supersede this version.
