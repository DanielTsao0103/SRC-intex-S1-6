# Mobile static homepage logo — December 4, 2026

Daniel explicitly corrected the scope to MOBILE ONLY: retain the large hero wordmark and the small header logo, and remove only the transition between them. Desktop animation remains enabled.

The component now includes an in-flow static image in the existing editable logo slot. CSS shows that image at <=760px and hides the floating animation copy/path. The scroll/resize effect checks the current breakpoint before activating the desktop morph, clearing its header-hiding class on mobile. Existing edited logo geometry and desktop animation calculations remain intact. No CMS publication, hero photo crop, asset, database or hosting-configuration changes.

Verification: production TypeScript/public/Field build passed; local Chromium 320/390/600/760px passed static big image, loaded asset, normal small header logo, scroll position, hidden animation and no page overflow. 761/1440px retained desktop morph/scroll transforms. Phone-desktop-phone resize passed. Phone screenshots were visually reviewed. Evidence: `/Users/danieltsao/Documents/ChatGPT/Intex/output/mobile-static-hero-logo/`. These are viewport checks, not physical-device testing.

The first PR check exposed a DOM-test environment without `matchMedia`. Kept the existing optional API guard; all 31 frontend verification suites then passed locally, with the normal staff-login-enabled builds restored. Browser behavior remains as checked above. PR #146 contains the fix; required PR checks and deployment remain pending.

Status at preparation: checked locally; release through the existing PR/main-to-AWS workflow and fresh public-page checks are pending. No schema migration required. Recovery: redeploy a compatible prior application version after checking intervening releases; no rollback performed.

## Trello — unsynced

The prior automatic-approval rejection for the matching photo/style card remains in effect; no retry. Pending note:

> Dan clarified MOBILE ONLY: keep the big Home logo and the little header logo visible without blending them together. Static mobile logo restored and desktop animation preserved. Local build, phone scrolling, six screen widths and resizing passed. PR #146 frontend, ZIP and runtime checks passed; publishing is blocked by the separate photo-library/register failure on main. Not live yet.


## Release blocker

[PR #146](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/146), head `20fe547`, passed frontend workflows, ZIP assembly and packaged-runtime checks in [run 47382424774](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47382424774). New main commit `a5a183e` added 32 photos and reproduces its own failed main run `47382275245`: the exact shipped-photo/register comparison at `editor.integration.test.mjs:335` misses those records, and the old expected catalog count at `:410` is 20 while the library returns 52. The parent test also fails. This is independent of the logo changes. No bypass, photo-rights change, test weakening, production write or application deployment was performed. Asked Daniel whether to repair that separate issue; keep the mobile change ready for review until required checks pass.


## Authorized photo-register repair

Daniel selected "Repair the blocker and publish." Added read-only provenance for the 32 files already imported by commit `a5a183e175d6b301abd6c30512a6bc2d206a2bb6`, only while their existing pinned hashes match. It supplies the actual import commit, Ivy/source attribution and pending rights metadata; database source records and withdrawal status take priority. No founder or personal grant is created, and no existing photo visibility rule, schema or privilege changes. Complete the credits file list for these additions and update the two stale counts (43 pending source rows, 52 library entries). Preserve exact file/hash/credits comparisons and all role/withdrawal checks.

All 32 files match their existing pinned hashes. All 12 editor/photo-register integration checks passed against disposable local PostgreSQL 16; fixture stopped after testing. Evidence: `output/mobile-static-hero-logo/photo-register-verify-final.log` in the shared local workspace. The prior frontend run passed all 31 suites; final PR PostgreSQL 18/frontend/package checks and AWS/live verification remain pending. No production database or owner migration is needed. This supersedes the unresolved blocker above.


## Concurrent owner migration retained

While the compatible API repair was being verified, the teammate landed `9fca095`, adding migration 109 for the same 32 pending metadata rows and fixing the same catalog counts. Preserved that forward migration and generated installer unchanged. The API supplementation remains compatible with the existing live schema; database rows take priority once the owner applies 109. The local 12/12 test exercised the earlier schema without 109; final CI exercises the current installer with 109. No production migration is required to release the mobile fix, and none was applied in this task. Both credits inventories contained the same 46 WebP filenames; kept the sorted complete list and source-attribution paragraph.
