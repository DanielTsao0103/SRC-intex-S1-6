# White admin sidebar

Daniel requested only the solid white sidebar treatment from the older local database-backed workspace. The current live menu labels, destinations, grouping and role checks remain authoritative.

The only application change is in `prototype/src/routes/admin/workspace.css`: a white background, square rail edge and divider, and desktop spacing that brings the rail to the header and left window edge. The editor keeps its existing canvas layout. Phone navigation keeps its existing toggle, scroll and close behavior. No navigation component, API, database, public page or content changed.

Local browser verification confirmed the white rail at the left edge, no horizontal overflow, and existing menu labels and destinations. At 390 × 844, the menu opened with a white background, scrolled within its existing limit and collapsed after selecting Inquiries (Forms). This is desktop browser viewport verification, not physical-phone acceptance.

The existing `npm --prefix prototype run verify` reported all 31 verification suites passing. The final production rebuild and GitHub release gates must complete before release is recorded as deployed.

Release: pending PR checks and deployment. Recovery: revert this CSS-only change through the normal workflow; no data migration or content restoration is required.
