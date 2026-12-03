# SR&C rolling release QA

**December 3, 2026 UTC.** The [previous release](2026-12-03-monitored-consent-release.md#availability-evidence) returned six HTTP 502 responses during an in-place restart. At 06:12 the environment owner verified the [new rolling configuration](../backend/rolling-releases.md). The next two releases exposed different problems. A browser could miss the script required to start the site, and a single AWS health reading could mark a deployed version as failed.

[Release](https://trello.com/c/oM0tFcQr) · [Inbox](https://trello.com/c/ZZreFJ2y) · [Field review](https://trello.com/c/2QvOHKvw) · [Staff journeys](https://trello.com/c/IbJnspxb)

## Verified release on fa7488f

[PR #46](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/46) passed [validation](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47054270842) and [deployed successfully](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47054470047) on December 3. The production ZIP included the new compression handler. Its 49 public files, including all eight field files, matched #45 byte for byte.

### Release availability

From 06:59:19 through 07:10:16 UTC, all 987 HTTP checks passed. None returned HTTP 502. Fresh browser profiles completed 107 successful Work With Us rounds and 107 successful custom-page rounds. Only completed checks were counted. The custom-page script was stopped manually. These samples cover the observed interval, with gaps between requests.

The [Beanstalk job](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47054470047/job/144074621385) started the environment update at 07:01:51. It launched one additional instance and completed two batches at 07:05:09 and 07:07:52. AWS removed excess capacity at 07:08:13 and reported the version deployed at 07:08:16.

| UTC time | Verification result |
| --- | --- |
| 07:08:24, 07:08:36, 07:08:47, 07:08:59 and 07:09:11 | The expected version was Ready, with Red health. Database and staff setup checks passed on every round. |
| 07:09:22 and 07:09:34 | Two consecutive Ready / Green results with both endpoints healthy completed the workflow. |
| 07:09:42 | A separate AWS check reported Ok on two serving instances. |

### Browser and staff checks

Both `/` and `/index.html` delivered 179,329 bytes with gzip and 166,853 with Brotli. Both decoded to the same 641,088 bytes as the identity response. All 40 route and viewport checks and 26 call-to-action checks passed.

An eighth synthetic inquiry submitted during the rollout from the earlier page address retained its exact receipt and staff note on the new release. All eight inquiries were archived. The active count returned to zero.

The editor showed **Archived** after reload. In a clean browser, both addresses for the QA page and the earlier consent exercise displayed **Page not found**. The public API returned a null page and omitted each address from navigation. All four QA accounts were disabled. The final database readiness and staff setup checks returned HTTP 200 and reported ready.

### Offline field checks

Chrome used a disposable profile and simulated coordinates. Screenshot hashes matched for all ten distinct story previews after reopening the tab offline. After moving one to Trash, completing its restoration and reloading, all ten matched again.

Incomplete fictional guardian data prevented queueing. Supplying the missing details enabled it. Withdrawing guardian consent took the queued story back to an unqueued draft through reload and reconnection. No API write was observed. Two simultaneous offline corrections to one draft survived separately with a comparison view. Neither could be queued after reconnecting.

These checks cover local device behavior. Only private training visits were tested against the hosted field database. Photo and story delivery, operational enrollment and publication remain separate acceptance work.

## Pending visits and inquiry sources

[PR #44](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/44) fixed the [connected pending queue and count](2026-12-03-field-queue-filter.md) and [inquiry source attribution](2026-12-03-inquiry-sources.md). The previous receipt format remained in place. In a disposable database, five attempts across the old and new handlers produced two inquiries with the original source on each. The author verified 13 PostgreSQL integration tests, 24 frontend suites and desktop and 360-pixel Chrome checks. [Final PR checks](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47051545665)

The [deployment log](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47051701444/job/144065311234) recorded an additional instance launched at 06:41:19, a completed batch at 06:43:41, and removal of the excess instance at 06:44:49. AWS reported Ready / Green and the workflow verified database and staff readiness. All 648 sampled HTTP checks passed. During the overlap, 13 of 30 fresh browser sessions saw HTTP 404 for the startup JavaScript. Both old and new file names were affected. A user could receive working HTML from one version and request its script from the other.

## Browser startup and AWS health

[PR #45](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/45) packaged the public and staff entry script and stylesheet in the HTML while retaining the original assets for the transition. Comparing the two GitHub-built archives, the only change among 49 public files was `dist/index.html`. All eight field files remained identical. The [PR build](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47052617345) and [production build](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47052926029) matched across all 49 public files.

The [deployment log](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47052926029/job/144069413846) showed one new instance at 06:51:03, a completed batch at 06:53:33 and excess capacity removed by 06:54:11. Beanstalk reported the new application deployed at 06:54:13. The workflow failed at 06:54:21 when the recovery step saw Red. At 06:54:52–54, independent requests returned HTTP 200 for liveness, readiness, staff setup, the home page and the field app. Both live HTML hashes matched the production ZIP. These requests alone could not establish an AWS health color.

The [AWS action used in this run](https://github.com/aws-actions/aws-elasticbeanstalk-deploy/blob/26fdabf779d6a7607a4996513ed8d342a0734baa/src/monitoring.ts#L245-L270) fails immediately on Ready / Red and accepts Yellow or Green. Its [deployment completion check](https://github.com/aws-actions/aws-elasticbeanstalk-deploy/blob/26fdabf779d6a7607a4996513ed8d342a0734baa/src/monitoring.ts#L164-L205) separately verifies the version and deployment events. Increasing the recovery timeout alone would leave that immediate failure in place.

## Availability samples

During the #45 rollout, from 06:48:15 through 06:57:47 UTC, all 861 external checks passed with zero HTTP 502 responses. All 89 completed QA page checks passed in fresh browser profiles. Of those, 42 loaded the previous page with its external script and 47 loaded the new embedded script. All 88 completed Work With Us checks passed. The counts came from completed round records because interrupting the browser monitor closed its driver before it printed an aggregate. At 06:57:43 UTC, an independent AWS check reported Ok on one instance. The red GitHub run remains part of the record.

## Hosted functional readback

The hosted build passed 38 route and viewport checks and 24 keyboard checks for the inquiry type and source, including the QA page. Staff inspected seven synthetic inquiries with the expected post-fix sources and consent. A separate Editor read the records, an Admin verified them and a Viewer saw the restricted archive without editing controls. All seven were archived and none remained active. The earlier inquiry marked **Direct entry** stayed unchanged.

The training queue showed one pending visit. After a separate reviewer approved it, the count fell to zero and the recorder independently read the same decision and reason. All four test sign-ins were disabled afterward.

## Local compression and recovery checks

The hosted entry response measured 641,088 bytes even when the client accepted compression. The [website entry handler](../../deploy/beanstalk/website-entry.mjs) prepares Brotli and gzip once at startup and keeps the original bytes for clients that opt out. It handles only the website root and `/index.html`. Field assets, staff data and API responses stay separate. In a local macOS build, 641,071 bytes became 179,318 with gzip and 166,841 with Brotli. Those figures describe local transfer variants. See the [hosted sizes](#browser-and-staff-checks) for the actual transfer measurements.

The [release procedure](../backend/rolling-releases.md) covers independent health and browser checks. The [verifier](../../deploy/beanstalk/verify-deployment.mjs) requires two consecutive Ready / Green checks with the exact application version and both HTTP probes passing. A serious event, wrong version, failed AWS read or expired deadline stops verification. The AWS deployment action still checks deployment completion. A simulated Red, Green, Green sequence passed against a local HTTP fixture and a substitute AWS command. All ten offline and local-server tests passed, and the browser checker printed a summary after an operator interrupted one successful live round.

Before accepting the next release, compare the deployed version, environment health, public readiness and staff setup. Repeat the fresh-browser path throughout the rollout and check that all three encodings decode to identical HTML. Keep the previous version available until verification finishes.

## Release versions and recovery

The environment was `intex-web` in `us-west-1`. These changes required no schema migration. Record and verify the current label before any [authorized recovery](../backend/rolling-releases.md#recover-safely).

| Change | Beanstalk version |
| --- | --- |
| Before #44 | `gh-59481e89fb78993e15194a562ac3e877ec2c1bc9-47045038688-1` |
| #44 queue and source fixes | `gh-6036a68089858c7b2d616148bc857bbd92564c0e-47051701444-1` |
| #45 assembled website | `gh-5be30906722edc25c30e8ec10112eb4063853113-47052926029-1` |
| #46 compressed website and health verification | `gh-fa7488fec3c1eb3eb1d6449786c07bf7e1cd806d-47054470047-1` |

The immediate rollback target is #45. It retains the assembled website but removes compression. A version rollback leaves the workflow and existing data in place. Rolling back to #44 restores the risk of a missing startup asset during a later mixed-version release. Rolling back further removes the pending count, connected filter and improved attribution. Preserve existing inquiry and consent records. Use the [browser and HTTP checks together](../backend/rolling-releases.md#check-the-browser-through-the-whole-release).
