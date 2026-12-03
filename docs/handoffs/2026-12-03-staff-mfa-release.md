# Staff sign-in release, December 3, 2026

## Scope and staging evidence

**Confirmed decision.** Daniel authorized merging after tests. [PR #29](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/29) added an optional Cognito sign-in path and a [first-time installation guide](../backend/staff-cognito-mfa.md#first-time-installation). The existing production password login remains active. The merge did not activate MFA for employees.

**Verified result.** A real Cognito staging pool and a disposable local staff database were used. Administrator enrollment and repeat sign-in passed. Disabling the separate Viewer ended its application session. Restoring access did not revive it. After the operator removed that test user's old authenticator, the Viewer enrolled a replacement, signed out and [signed back in normally](2026-12-02-staff-mfa-staging-access.md#december-3-returning-sign-in-after-recovery). Chrome retained Viewer access after reload. The same tester operated both roles.

Local checks covered 37 backend and release tests, 24 frontend suites, three password roles, simulated recovery and keyboard and layout checks at widths from 320 to 1280 pixels. [Final pull request checks](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47064121413) passed for `ae70b04`. All 68 packaged files matched the prior tested package. The merge commit had the same file tree as the tested branch. GitHub recorded no teammate review before merge.

## Production rollout

- [Merge commit](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/1b43df75b3c240871af22a50474fff483e7dd3a8) `1b43df75b3c240871af22a50474fff483e7dd3a8` landed at 08:11:27 UTC.
- [Deployment run](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47064315476) targets Elastic Beanstalk `intex-web` in `us-west-1` using rolling deployment with an additional batch.
- The deployment ZIP had SHA-256 `6aaed7bd83a75d0c628263814371a550609a9c4ef12a8c1abe9415c737b72576`. All 68 files matched the tested pull request. The package included the setup guide and excluded demo servers, test fixtures and SQL.
- The workflow tested migrations in disposable PostgreSQL. No production migration, staff identity mapping, provider configuration or authentication mode change was part of this release.
- **Rollback procedure.** If needed, the release owner can redeploy the previous healthy Beanstalk version `gh-76659a7e66f08d8d2257f2469dce922d6dacf1b5-47061719336-1`, then verify environment health, readiness, staff setup and the existing login. No database rollback is required for this release.

## Hosted verification

**Verified result.** All three GitHub jobs passed. Beanstalk reported version `gh-1b43df75b3c240871af22a50474fff483e7dd3a8-47064315476-1`. At 08:17:40 UTC health temporarily degraded while one instance stopped reporting. After AWS removed an instance at 08:18:40, the environment read Ready and Green with one healthy instance on the expected version. No operator rollback was needed.

The [public monitor](../../deploy/beanstalk/monitor-release.mjs) made 543 requests during a six-minute sample across the home page, readiness endpoint and public pages API. All passed. Both old and new pages appeared during rotation. After stabilization, three fresh home page responses matched the packaged HTML SHA-256 `5313ecb6742965b8c568b2643cf0187091c7f81d1aa40b7f3b17f0ee0ffcad92`.

Readiness, staff setup and signed-out session checks returned HTTP 200. Both readiness checks reported ready. The session response contained only `authenticated: false`. The [hosted employee page](https://solomonriseandcare.1-06.is404.net/#/login) and the staff link showed the username and password form. No production credentials were submitted. The environment had no staff Cognito settings.

## Before enabling employee MFA

Daniel and the project team need to reconcile the requested US-only rollout with the [course requirement for staff MFA](../backend/staff-cognito-mfa.md#assignment-and-current-state). The current switch applies to every staff account in that environment. Traveling does not change the employee's eligibility. Public visitors do not enroll.

The database owner must apply the [separate migration](../../ops/database/002-install-staff-cognito.sql) and link approved staff identities. The deployment owner needs a dedicated production pool, HTTPS client and server configuration. Rehearse the [cutover checks](../backend/staff-cognito-mfa.md#stage-the-first-staff-login) with each role and two independent people for recovery before activation. Physical first-time app installation and screen-reader usability remain unverified.
