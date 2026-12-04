# Website tracker sample data

Confirmed Daniel request, 2026-12-04T17:16:52Z: populate Website editor trackers so adding one displays data instead of a dash. Owner Daniel; tool Codex; branch `daniel/tracker-sample-data`; refreshed main `9fca095`.

## Prepared behavior and database content

The 21 choices comprise four live program counters, six historical program counters and eleven published website facts. Trackers now read existing published field and historical data as well as staff highlights and website facts. Staff highlights take precedence, including zero, then field counts, historical figures and facts. Labeled samples fill missing data only.

A separate published CMS policy `@policy/website-tracker-samples-v1` stores ten fictional fallback figures: education 415, basic needs 595, employees 20, total services 1085, school fees 120, WASH stations 12, safe water 240, food support 35, local employees 20 and microloans 18. The four program figures agree with the existing map sample. Total services includes 75 job-creation service instances. Existing released historical figures take precedence over the six corresponding samples. Every fictional value says “Sample data - fictional demonstration.”

`GET /api/v1/public/tracker-data` exposes only allowlisted samples and the existing public history. The existing restricted pool and CMS revision/publication tables persist the separate fixture. A disabled roleless system identity attributes the import and cannot sign in. Concurrent/repeated startup imports only once and never restores a withdrawn or archived policy. The current request authorizes this narrow labeled fixture as an exception to the general prohibition on runtime operational sample seeding. No field submissions, business metrics, finance ledger, donor records, schema, permissions or AWS configuration are changed.

Only sections containing trackers request this data, refreshing every 30 seconds. Failed reads show an error; published zero is preserved. Unmodified public figures are unaffected.

## Verification actually performed

- TypeScript and production public/Field builds passed.
- All 32 frontend verification suites passed. Focused checks exercised every choice, four sample labels, six historical reports, eleven facts, released zero, refreshed field figures, staff report precedence and failed requests.
- All 14 restricted PostgreSQL CRUD tests passed on a new disposable PostgreSQL 16 instance using the checked-in schema and runtime grants. Added checks verified public feed, single import under concurrent startup, repeated-start persistence and withdrawal remaining withdrawn after restart.
- Chromium exercised actual AddToSection and CopiedElements components over real local PostgreSQL APIs. All 21 choices were added through the real picker; every block showed a number, with four labeled samples. Screenshots at 1440/390 pixels are in local `output/tracker-samples-2026-12-04/`. This component harness is not hosted staff-editor or physical-device acceptance.

## Publication blocker and recovery

All changes remain local and uncommitted. Automatic approval review rejected committing/pushing code and internal documentation to GitHub, stating that the user authorized sample-data implementation but had not explicitly authorized this external publication. No remote write, live sample insert, merge or deployment was performed. User approval is required to push the verified implementation and release through the existing pipeline. No workaround was attempted.

After approval: review exact diff, refresh main preserving concurrent work, publish PR, require green checks, merge/release and verify live tracker feed, unchanged ordinary program totals, readiness and hosted editor behavior. Existing packaging already includes site-numbers.mjs and siteNumbers.ts; no owner migration is needed. Withdraw/archive only the exact sample CMS policy to retire it; startup does not recreate an existing policy. A compatible older app ignores this additive fixture.

## Pending Trello writeback

Related Website editor card: https://trello.com/c/Wc1jjmpm . Current ownership/access has not been reverified; no board write was made. Earlier project handoffs record private-board access/automatic-approval blocks. Verify Daniel ownership before an authorized update.

Exact pending note: “Dan requested values for every Website editor tracker. All 21 choices now show published facts, historical figures, live reports or clearly labeled samples. The samples are separate from real field and finance totals. All 32 frontend suites, 14 database tests and local browser checks passed. Publication is blocked pending Dan's explicit approval to push and release.”


## Explicit release authorization - 2026-12-04T17:20:18Z

Daniel confirmed: “Yes, push and deploy it so all the trackers show data on the live website.” This supersedes the earlier publication blocker for this exact tested tracker change and its project documentation. Proceed through the normal PR, required checks and AWS release; no unrelated draft, schema or permission change is authorized. Live results will be recorded after verification.
