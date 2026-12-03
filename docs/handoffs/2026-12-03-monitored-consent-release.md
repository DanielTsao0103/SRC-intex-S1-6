# Hosted consent exercise and deployment interruption

**December 3, 2026 UTC.** The [synthetic consent exercise](2026-12-03-consent-practice.md#hosted-result) passed. The site still returned HTTP 502 during the release. The load balancer used the new readiness path, but Beanstalk still updated the only serving instance in place.

[Release card](https://trello.com/c/oM0tFcQr) · [Photo and consent rules](https://trello.com/c/KLFPO4Nd) · [Website publication](https://trello.com/c/LvknVM1o) · [Previous five rounds](2026-12-03-five-round-hosted-qa.md)

## What shipped

[PR #43](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/43) deployed [59481e8](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/59481e89fb78993e15194a562ac3e877ec2c1bc9) to `intex-web` in `us-west-1`. The [GitHub Actions run](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47045038688) passed database checks, packaging, version verification and readiness. Beanstalk reported Ready / Green and RDS was available. The release used the existing schema. Local verification covered 10 PostgreSQL checks, 24 frontend suites and separate Admin and visitor Chrome sessions.

| Beanstalk record | Application version |
| --- | --- |
| Deployed | `gh-59481e89fb78993e15194a562ac3e877ec2c1bc9-47045038688-1` |
| Previous version for rollback | `gh-1036c8feb9b5785a860f5e9ecd5288c17cd3fbb3-47042873047-1` |

[PR #42](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/42) then merged as [105588f](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/105588f30cb086aa276afbc3149a622a59f4dd71) after [validation](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47045134673). The application bundle inputs were unchanged. GitHub recorded no push run for that merge, which used `[skip ci]`. The separate main push filter was checked with 15 representative cases. Pull request checks and manual runs are unchanged.

## Availability evidence

The [external monitor](../../deploy/beanstalk/monitor-release.mjs) sampled the home page, database readiness and the public page API with no retries. Times below are UTC. Each sample represents one request.

| Observation window | Requests | Passed | HTTP 502 |
| --- | ---: | ---: | ---: |
| 05:42:03 to 05:48:34 | 588 | 582 | 6 |
| Beanstalk deployment events from 05:47:26 to 05:47:52 | 39 | 33 | 6 |

All three routes returned 502 at 05:47:41 and 05:47:43. All recovered by the next sample at 05:47:45. At 05:47, CloudWatch recorded six `HTTPCode_ELB_502_Count` responses and a minimum healthy target count of one. There were no `HTTPCode_Target_5XX_Count` datapoints in the window. The minute-level health count did not capture the interruption seen by visitors. The samples establish when requests failed and recovered, without measuring exact downtime.

## Operator handoff

The direct target group change to `/health/ready` remained healthy before and after deployment. Beanstalk still declares `/`. Both the combined configuration update and the policy-only update rolled back. The [operator procedure](../backend/rolling-releases.md#unblock-the-rolling-policy) identifies the blocked stack action, exact settings and readback steps. No IAM changes were made.

If an application rollback is authorized, use the previous version above and [monitor recovery](../backend/rolling-releases.md#recover-safely). That version predates the practice feature. Keep the recorded withdrawal intact and independently verify that the page remains unavailable. No application rollback was performed.
