# Database-backed impact map samples

Daniel Tsao / Codex / December 4, 2026 / `daniel/impact-map-samples`

## Request and decision

**Confirmed Daniel request.** Populate the empty impact map with dummy data stored in the database and show concentrations of activity. This authorizes the separate sample fixture omitted from the earlier report release. The samples illustrate the map and are not verified SR&C outcomes.

**Implementation.** On application startup, insert one published CMS policy at `@policy/impact-map-sample-v1`, with 15 fictional reports in 10 public province locations. Store deterministic counts: 1,085 service instances and 20 fictional employees. Honiara has 420 services, Western 260 and Malaita 150; the remaining areas range from 10 to 75. Each sample title and the map banner identify the demonstration. Use approximate province anchors, never private field GPS.

The unique policy slug makes import transactional and safe during overlapping startup processes. A disabled, roleless system identity attributes the import. Repeated startup preserves existing database revisions. The map reads the published stored revision on every request, including after the existing 30-second refresh. No new schema, migration, runtime grant, staff login, field capture, review, business, donor or financial record is created.

Only the map asks for `sample=impact-map&preview=1`. Home, pillar results, program figures and real staff metrics do not request this fixture. Existing optional owner-managed examples retain their behavior. Real public results take precedence across the whole map. Any historical field-v2 province release permanently suppresses this fixture, including after withdrawal or when a filter matches no real rows. Bubble sizes now scale relative to the largest concentration instead of hitting the same fixed cap.

## Verification

- TypeScript, all 31 frontend verification suites and connected public/Field builds passed.
- PostgreSQL 16 restricted-role workflow passed both with optional Impact tables and with those optional tables absent. Both tests exercised concurrent/repeated initialization, committed database readback, sample totals, province/program/type filters, normal-results isolation, real publication and complete withdrawal. Existing field review, photos, consent and paging checks also passed.
- Chromium at 1440, 390 and 320 CSS pixels used real local HTTP routes over disposable PostgreSQL, not mocked map replies. Verified all four totals, 10 bubbles with at least eight different radii, keyboard province selection/reset, business and empty filters, fictional detail text, no horizontal page overflow and no page errors.
- Browser evidence: local `output/impact-map-samples-2026-12-04/`. Physical phones and hosted release verification remain separate.
- Live read before this change returned zero public reports, no provinces and `sample=false`.

## Release and recovery

[PR #139](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/139), implementation commit `bd12fb1`, is merged and deployed; see the verified release receipt below. The module is included in the Beanstalk package allowlist. Deploying the reviewed app initializes the fixture through the existing database connection. No owner installation or AWS permission change is required.

After deployment, compare `/api/v1/public/field/results?preview=1&sample=impact-map` with the stored policy and verify a signed-out map. Ordinary `/api/v1/public/field/results?preview=1` and `/public/field/program-figures?preview=1` must remain without this fixture. Record the actual deployed version and readiness before calling it live.

To retire the fixture before real publication, archive only the exact CMS policy and preserve its revisions. Startup will not recreate an archived policy. A compatible application rollback leaves the additive CMS record intact; the older app does not request it. Never delete operational results to bring samples back.

## Trello

Related card: https://trello.com/c/HgSxLqlB . Daniel ownership was verified. The progress comment below, with PR #139 linked, was saved and verified after a full reload. Automatic approval review rejected moving the card from Sprint Backlog to In progress because it considered that shared workflow mutation not explicitly approved in this transcript. No workaround or move was attempted after rejection; that move needs Daniel’s approval. Saved comment:

> Dec 4: Added database-backed sample reports for the impact map. It shows 15 fictional reports in 10 locations with larger bubbles where more help is shown. Phone and desktop checks and database workflow tests passed locally. Samples stay separate from real totals and retire after the first real public report. Next: review, release and verify the live map.

## Verified live release - 2026-12-04T08:04:57Z

[PR #139](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/139) passed all four PR jobs and merged as `9327f60d16db711a51c5c8da8a66722085614fa7`. [AWS run 47292909918](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47292909918) passed all five jobs and deployed `gh-9327f60d16db711a51c5c8da8a66722085614fa7-47292909918-1` to Elastic Beanstalk `intex-web` in us-west-1. Exact-version Green health, database readiness and staff setup passed consecutively at 08:01:39 and 08:01:51 UTC. The previous version is `gh-aa68ac2a63d069f60a88acef7317c893d12bb43d-47287234410-1`; check for intervening releases before any rollback.

The live map API returned `sample=true`, 15 reports, 10 locations, 1,085 service instances and 20 example employees. Western education filtering returned one report and 110 services. Ordinary public results still returned zero reports, and normal program figures remained without sample totals. The database readiness endpoint returned ready. Live Chrome showed the sample banner, all 10 bubbles with differing radii and the matching totals. Keyboard selection of Honiara showed 3 reports, 420 services and 12 example employees; reset restored the full map. No production migration, new grant, field submission or finance record was created. The new policy and system attribution were inserted through the existing app connection; direct production SQL was not accessed.

Daniel explicitly approved the Trello move after the initial automatic-review rejection. The card was then moved to In progress and verified. A separate live-release comment was saved and verified after reload. The broader card retains real-data/client acceptance work; the requested map samples are complete. This supersedes the earlier pending release and blocked-move status. Browser phone widths were tested locally; no physical phone or human client acceptance is claimed.

Read-only live evidence is saved in local `output/impact-map-samples-2026-12-04/live-readback.json`. On a compatible rollback the sample policy remains stored, but the previous app does not request it. No release work remains for this sample-map request.
