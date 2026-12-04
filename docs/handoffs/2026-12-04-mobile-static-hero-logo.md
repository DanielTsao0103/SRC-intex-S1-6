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
