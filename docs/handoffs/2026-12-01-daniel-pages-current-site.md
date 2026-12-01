# Current website GitHub Pages deployment

Date: 2026-12-01T17:39:51Z
Owner: Daniel · Tool: Codex

Daniel reported that the public Pages URL still showed the old website after source publication. Deploy the reviewed current version, preserving branch history and the existing Pages configuration.

- Environment: public static GitHub Pages demo, https://danieltsao0103.github.io/SRC-intex-S1-6/.
- Reviewed source: main `f3699081b228e9f93cb59cd6f3d1f571f8d11ec2`.
- Previous Pages commit: `082c62937209ebf10b032ac6533ebe364a746eb3`.
- New Pages commit: `68313eb16f0225cc46dcd47e242edc22077bc449` (normal fast-forward push).
- Build: TypeScript and Vite passed; relative asset paths retained, local fonts/photos/attribution included, `.nojekyll` preserved. No app code, credentials, server, database or migration changes.
- Prior clean installation/build and all 17-suite checks are in the team reproduction work-log entry. This release rebuilt the exact current source; no full suite rerun needed for unchanged app code.
- Rollback: revert deployment commit `68313eb` on `gh-pages` and push normally, then verify the Pages build and public URL. Do not reset or force-push branch history.
- Live health verification follows below. Session-only editor/form behavior remains; no AWS deployment or production acceptance claim.

## Live verification — 2026-12-01T17:40:43Z

GitHub Pages reports `built` for `68313eb16f0225cc46dcd47e242edc22077bc449`, no build error. Public index, JavaScript, CSS and both choice photographs match the local build byte-for-byte. Live Chromium: home heading is “Care today. Possibility tomorrow.”; Get Involved at 1440×900 starts imagery at y=0, has the normal translucent navbar and no demo banner; at 390×844 the menu opens with no horizontal overflow. `#/admin/content` loads Website editor. No page errors or HTTP 400+ responses observed in those sampled route checks. These are targeted deployment smoke checks, not full production acceptance. Temporary browser closed; existing localhost servers retained.
