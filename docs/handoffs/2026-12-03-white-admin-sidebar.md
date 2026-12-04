# White admin sidebar

Daniel requested only the solid white sidebar treatment from the older local database-backed workspace. The current live menu labels, destinations, grouping and role checks remain authoritative.

The only application change is in `prototype/src/routes/admin/workspace.css`: a white background, square rail edge and divider, and desktop spacing that brings the rail to the header and left window edge. The editor keeps its existing canvas layout. Phone navigation keeps its existing toggle, scroll and close behavior. No navigation component, API, database, public page or content changed.

Local browser verification confirmed the white rail at the left edge, no horizontal overflow, and existing menu labels and destinations. At 390 × 844, the menu opened with a white background, scrolled within its existing limit and collapsed after selecting Inquiries (Forms). This is desktop browser viewport verification, not physical-phone acceptance.

The existing `npm --prefix prototype run verify` passed all 31 verification suites and final production builds. All four PR gates passed on the synchronized branch.

## Verified live release

[PR #130](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/130) merged as `e85b520`. [Run 47279617277](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47279617277) passed all five jobs and deployed `gh-e85b5207aa7fecd2b15c0cedf4c87a74bd2aaf59-47279617277-1` to the existing `intex-web` environment. Exact-version Ready/Green, database readiness and staff setup passed consecutively at 06:25:32 and 06:25:44 UTC on December 4 (December 3 Mountain time). Red and Yellow readings after rotation cleared before the final gate passed.

A signed-in Chrome visit loaded the released desktop rail CSS and all 11 current main navigation destinations. At the actual 808 × 947 browser viewport, the menu opened, retained its scroll area and closed after selecting Home, without horizontal overflow. The desktop rail geometry was checked locally. Chrome did not apply the requested desktop viewport override, so no separate live desktop-rendering claim is made. The sidebar navigation component is unchanged from the release base. The Website numbers option and updated grouping came from the preceding main release, not this CSS change. No production records or content were edited.

Recovery: revert this CSS-only change through the normal workflow; no data migration or content restoration is required. The preceding environment version was `gh-c2383d3dfc84b7215c8bdf4a97ea563189b0cb3b-47277867063-1`. Check intervening releases before a whole-application rollback.

## Trello

Daniel owns QA card [#76](https://trello.com/c/7wWd6kNf). Automatic approval review rejected saving the QA comment because it considered an external-board post outside this sidebar-only request. No successful save was observed. The exact pending update is saved locally in `output/white-admin-sidebar-2026-12-03/trello-pending.md`; this remains **unsynced**. Existing card acceptance and membership were preserved.
