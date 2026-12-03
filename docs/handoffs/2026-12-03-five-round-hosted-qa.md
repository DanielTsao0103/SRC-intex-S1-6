# SR&C hosted release and five QA rounds

**Verified result, December 3 UTC (December 2 Mountain time).** Dan requested review, deployment and five functional QA rounds. Codex verified the [course site](https://solomonriseandcare.1-06.is404.net/) through the release on `main` at [1036c8f](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/1036c8feb9b5785a860f5e9ecd5288c17cd3fbb3). Elastic Beanstalk reported **Ready / Green** for `intex-web` and RDS was available. The website and field JavaScript matched the local release build byte for byte. No infrastructure or schema changes were made.

[Release card](https://trello.com/c/oM0tFcQr) · [Inquiry work](https://trello.com/c/ZZreFJ2y) · [Staff journeys](https://trello.com/c/IbJnspxb) · [Field work](https://trello.com/c/2QvOHKvw) · [Original audit](2026-12-02-live-backend-audit.md) · [Work log](../ai-work-log.md#2026-12-03t053323z-daniel-five-round-hosted-qa)

## Run the five checks again

Use fictional data and separate browser profiles for each role and the visitor. Before changing shared settings, record their original values privately. Use a disposable page and keep test receipts out of shared evidence. Compare saved results after reload in a second profile. The outcomes below describe this run.

### 1. Intake and staff follow-up

Submit all six [inquiry forms](2026-12-02-work-with-us-crud.md#staff-follow-up) and compare the submitted details with the Admin inbox in another browser. Consent validation worked. All six returned HTTP 201 with distinct receipts, and the original details, program and referral source matched. The Editor assigned an owner, changed status, added a dated note and added a contact. The Admin archived and restored that contact. The Editor saw each change after reload. The original status, note and contact survived the final deployment.

### 2. Offline capture and private review

Close and reopen the [field app](https://solomonriseandcare.1-06.is404.net/field/) while online before testing offline. An older cached client needed this step. Preserve browser data so pending drafts survive. Save a visit, people served, business metrics and a story. A generated photo, zero values, a correction and all four drafts survived offline reload.

Follow the [private training guide](field-training-access.md) and [recovery steps](field-training-access.md#recover-a-delivered-visit). An unchanged, previously delivered practice visit retained its receipt after Trash, restore and reload without requeueing. A fresh generated visit moved the queue from one to zero. A separate reviewer rejected it privately. The recorder reopened the decision and reason, and the earlier approval remained intact. This confirms training delivery and review. Photos, stories, people counts and business metrics remained on the device.

### 3. Dashboard and account

Use the first batch to compare the dashboard with the filtered inbox before and after follow-up. The new donor/funder count fell from two to one after marking an inquiry **Contacted**, then to zero after archiving the batch. A Viewer saw status only. **My account** reopened after reload. At the end of testing, the Admin verified that all four testers were disabled.

### 4. Website changes and consent

Save a private draft and publish two [page revisions](2026-12-03-hosted-page-publishing.md) and compare staff and visitor views independently. Private edits persisted without appearing to the visitor. Archiving persisted and the visitor route returned **Page not found**. The independent visitor saw each published version. The private tagline never appeared publicly and the original value was restored.

The hosted [image consent](2026-12-03-media-consent.md) list was empty. No real grant was withdrawn. In disposable PostgreSQL and independent local Chrome sessions, synthetic withdrawal kept the affected page unavailable. The [linked-copy check](2026-12-03-media-consent.md#linked-page-copies) blocked a detached copy before and after withdrawal. An ordinary unlinked copy could still be saved and published. Repeat these destructive fixtures only in a disposable environment.

### 5. Repeat submissions and cleanup

Submit all six types again with one new synthetic email. Verify each receipt and message, then add a note to one conversation and change the status of another. Reopen both and compare the histories. The live site returned six distinct receipts and kept the histories independent. [Contact matching](2026-12-02-work-with-us-crud.md#repeat-public-inquiries) produced one submitter and six inquiries by direct SQL in the disposable database only. The hosted checks used application readback. Both batches were archived, with 12 test inquiries in the archive and none left active.

## Release history and rollback

All six [workflow](../../.github/workflows/intex-beanstalk.yml) runs completed successfully in this order. The consent and linked-copy changes entered the editor branch before its deployment. They did not trigger separate live releases.

| Reviewed changes | Main commit | GitHub Actions run |
| --- | --- | --- |
| [#32 Staff follow-up](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/32) | [4e88658](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/4e886588c92b8211f09b265878b55da305592a45) | [47041731129](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47041731129) |
| [#34 Staff overview](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/34) | [e86a892](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/e86a892cbdda2fe727566920261587f08ca2876b) | [47041908469](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47041908469) |
| [#38 Offline delivery state](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/38) | [0bbe899](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/0bbe8992001b166a89e723bbcb4a432522ff5da9) | [47042022467](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47042022467) |
| [#39 Trash recovery](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/39) | [a5fb1df](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/a5fb1dfcca72b0982172755d0303b2665aaea5ab) | [47042317243](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47042317243) |
| [#33 Website publishing](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/33), [#35 consent](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/35) and [#40 linked copies](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/40) | [8624897](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/862489759bc8ef6fb27817f3591237c9f266a8ba) | [47042606848](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47042606848) |
| [#41 Repeat inquiries](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/41) | [1036c8f](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/1036c8feb9b5785a860f5e9ecd5288c17cd3fbb3) | [47042873047](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47042873047) |

- Active Beanstalk version was `gh-1036c8feb9b5785a860f5e9ecd5288c17cd3fbb3-47042873047-1`.
- Previous version recorded by the final run was `gh-862489759bc8ef6fb27817f3591237c9f266a8ba-47042606848-1`.

If rollback is authorized, the release owner can redeploy the previous application version on the same environment. It retains the editor and consent changes but loses the repeat-contact fix. Leave database records and consent history intact. Verify the version, health, database readiness, visitor view and staff readback again. No rollback was performed.

## Coverage and remaining work

The release comparison matched 217 tracked files across server, frontend, tests, database and workflow sources. The combined local build passed nine PostgreSQL integration checks, 24 frontend suites and independent Chrome checks. On the hosted build, 16 visitor paths at 390 and 1280 CSS pixels, including the archived target, showed no horizontal overflow or uncaught JavaScript errors across 32 checks. These viewport checks do not establish physical-device, accessibility or performance acceptance.

Two deployments briefly returned HTTP 502. Reloads recovered under the existing single-instance **All at Once** deployment policy. The release owner should account for short interruptions and recheck readiness before testing. Media owners still need to review any earlier detached copies, storage and cache handling separately. The field owner still needs separate acceptance for operational data and media delivery. This run did not reassess email delivery or mentorship.
