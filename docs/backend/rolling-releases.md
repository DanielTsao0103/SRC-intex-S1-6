# Deploy SR&C while the site stays available

Use this guide for the existing **intex-web** environment in **us-west-1**. The operator checks the environment settings. The release owner verifies the build, watches the public site and records the result. [GitHub Actions](../../.github/workflows/intex-beanstalk.yml) deploys an application version. The rollout policy and load balancer health path live in Beanstalk.

**Proposed configuration.** The initial combined update rolled back. Check the active policy and health path independently before assuming either change is in effect.

## Why the policy matters

Two requests returned HTTP 502 during the [previous releases](../handoffs/2026-12-03-five-round-hosted-qa.md#coverage-and-remaining-work). With one healthy instance, updating it in place can leave the load balancer without a working target. This environment is **load balanced** with enhanced health and a minimum of one instance. A Beanstalk environment of type `SingleInstance` cannot use this procedure.

[Rolling with an additional batch](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/using-features.rolling-version-deploy.html) starts temporary capacity before removing the existing target from service. A fixed batch of one limits the extra compute to one instance during a normal rollout. Temporary EC2 capacity can incur charges. The configured minimum of 1 and maximum of 2 stay unchanged. Both versions can receive traffic during the transition, so keep application changes compatible with existing records, active clients and the previous API.

## Check before deployment

1. Open Elastic Beanstalk → **intex** → **intex-web**. Wait for **Ready / Green** with healthy targets and no update in progress. Record the current application version and the settings below privately. Check that an extra instance can launch. Pause if capacity, quota or target health is uncertain.
2. Verify the current application's [readiness endpoint](https://solomonriseandcare.1-06.is404.net/health/ready) returns HTTP 200 with `{"status":"ready"}`. The [server](../../deploy/beanstalk/server.mjs) caches a successful read-only PostgreSQL/TLS probe for up to 45 seconds and normally repeats it every 30 seconds. The home page can load before this probe succeeds. A failed or stale probe returns HTTP 503. A shared database outage can affect every target.
3. In **Configuration**, check the deployment policy and the load balancer's default process. Apply missing settings only during an approved configuration change, separately from an application release. Keep other options unchanged.

| Beanstalk setting | Required value for this procedure |
| --- | --- |
| Environment type and health reporting | `LoadBalanced`, enhanced health |
| `aws:elasticbeanstalk:command` → `DeploymentPolicy` | `RollingWithAdditionalBatch` |
| `aws:elasticbeanstalk:command` → `BatchSizeType` and `BatchSize` | `Fixed`, `1` |
| `aws:elasticbeanstalk:environment:process:default` → `HealthCheckPath` | `/health/ready` |
| Auto Scaling minimum and maximum | `1` and `2` |

Keep the 15-second health interval, healthy threshold of 3, unhealthy threshold of 5, 20-second drain and `IgnoreHealthCheck=false` unchanged.

After a settings change, wait for Ready and Green again. Reopen Configuration and compare the saved [Beanstalk options](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/command-options-general.html) to the table. In the load balancer target group, independently verify the active health path and healthy targets. Confirm the application version did not change. Avoid capturing environment variable values in evidence.

## Monitor a release

From the repository root, run the [Node monitor](../../deploy/beanstalk/monitor-release.mjs) in a separate terminal. Allow enough time for the full rollout and the return to steady capacity.

```sh
node deploy/beanstalk/monitor-release.mjs 1800
```

The monitor uses Node.js 26 and accepts 1 to 7200 seconds, with a default of 900. It checks the home page, readiness and public page API every two seconds. Slow responses delay the next round. It records UTC times, status, elapsed time and errors without response bodies or retries. Press Ctrl+C after the rollout to print the summary early. Any failed sample produces exit code 1. Run the offline tests with `node --test deploy/beanstalk/monitor-release.test.mjs`.

The deploy job has 35 minutes. The [AWS deployment action](https://github.com/aws-actions/aws-elasticbeanstalk-deploy/blob/v1/action.yml) defaults to 15 minutes per wait phase for this ZIP. If a wait times out, check Beanstalk events and the actual version before starting another deployment. The environment may still be updating.

1. Record the previous version, reviewed source commit and Actions link. Start checking the public website and readiness endpoint **before** the deployment begins. Use ordinary read-only requests from outside the environment. Keep timestamps and individual failures, including HTTP 502, HTTP 503 and timeouts. A successful retry does not erase an interruption.
2. Follow the approved `main` release in [Actions](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/workflows/intex-beanstalk.yml). PostgreSQL checks and packaging must pass. Allow only one release at a time. Watch Beanstalk events for the additional batch, health checks, rotation of the previous target and removal of temporary capacity.
3. Continue sampling through the return to steady capacity. Recheck **Ready / Green**, healthy targets, the saved settings and the exact deployed label `gh-<commit>-<run ID>-<attempt>`. Verify the workflow's database and staff readiness checks. Open the site and field app in a fresh browser and test the changed workflow using synthetic data.
4. Record the UTC observation window, sample counts and failures by route, release and rollback labels, steady capacity and any outstanding checks. A zero-failure sample describes the observed window only. The workflow's preflight and final readiness checks alone cannot show what happened during deployment.

## Recover safely

- **New batch fails health checks.** Pause further releases. Read Beanstalk events and target health before taking action. Check the database probe and version on the serving targets. Keep healthy capacity available. Do not force unhealthy instances into service.
- **Application regression.** After the environment stabilizes, the authorized operator can select the recorded last working version in **Application versions** and deploy it to `intex-web`. Monitor the rollback like a new release. Confirm the version and saved data afterward. An application rollback leaves the database and environment policy in place.
- **Configuration regression.** Restore only the recorded previous settings through Beanstalk, then verify the effective options, target group path, health and instance count. The original values were `AllAtOnce`, `Percentage`, `100` and `/` for the policy, batch type, batch size and health path respectively. Returning to them reintroduces the interruption risk. Never restore unrelated configuration or change scaling limits as part of this rollback.
