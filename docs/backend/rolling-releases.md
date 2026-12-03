# Deploy SR&C while the site stays available

Use this guide for the existing **intex-web** environment in **us-west-1**. The operator checks the environment settings. The release owner verifies the build, watches the public site and records the result. [GitHub Actions](../../.github/workflows/intex-beanstalk.yml) deploys an application version. The rollout policy and load balancer health path live in Beanstalk.

**Operator record, December 3 at 05:45 UTC.** The combined change and a separate policy-only attempt both rolled back when the underlying stack update was denied. Beanstalk retained `AllAtOnce`, `Percentage`, `100` and the declared path `/`. The operator saved `/health/ready` directly on the load balancer target group. Changing a health path cannot keep a second instance available during restart.

**Operator record, December 3 at 06:12 UTC.** AWS confirmed the requested settings were saved and the environment returned to Ready / Green. The Beanstalk default process and active target group both use `/health/ready`. The target is healthy, public readiness returned HTTP 200, and desired/minimum/maximum capacity is 1/1/2. The running version stayed at `gh-59481e89fb78993e15194a562ac3e877ec2c1bc9-47045038688-1`.

## Unblock the rolling policy

The earlier [monitored release](../handoffs/2026-12-03-monitored-consent-release.md#availability-evidence) used `AllAtOnce` on one instance and recorded six HTTP 502 responses. The [December 3 release](../handoffs/2026-12-03-rolling-release-qa.md#release-availability) confirmed the additional batch and two consecutive Green checks. For future releases, verify an additional healthy target serves before the old target rotates. Run the monitor through recovery and compare external samples with load balancer metrics.

If a future configuration update rolls back with a stack authorization error, have the environment owner review the denied `cloudformation:UpdateStack` action on `awseb-e-n9hkzu7pfg-stack`. Apply settings through Beanstalk and read back the declared process and effective target group after the environment returns to Ready / Green.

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

## When a push runs the release workflow

The [push filter](../../.github/workflows/intex-beanstalk.yml) skips automatic runs when every changed path is under `docs/`, is a Markdown file at the repository root, or is one of the three standalone monitoring files. None of these files are inputs to the [application bundle](../../deploy/beanstalk/package-bundle.ps1). The filter is intentionally narrow. A mixed application and documentation push, a change to this workflow or a nested README outside `docs/` still triggers the workflow. Pull requests to `main` retain their checks. Manual runs retain the existing deploy switch.

Review the [GitHub path filter limits](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#git-diff-comparisons) for large pushes. Check the resulting run explicitly when a diff spans more than 300 files. Revisit the exclusions if the build starts consuming files from those paths.

## Monitor a release

From the repository root, run the [Node monitor](../../deploy/beanstalk/monitor-release.mjs) in a separate terminal. Allow enough time for the full rollout and the return to steady capacity.

```sh
node deploy/beanstalk/monitor-release.mjs 1800
```

The monitor uses Node.js 26 and accepts 1 to 7200 seconds, with a default of 900. It checks the home page, readiness and public page API every two seconds. Slow responses delay the next round. It records UTC times, status, elapsed time and errors without response bodies or retries. Press Ctrl+C after the rollout to print the summary early. Any failed sample produces exit code 1. Run the offline tests with `node --test deploy/beanstalk/monitor-release.test.mjs`.

The deploy job has 35 minutes. The [AWS action](https://github.com/aws-actions/aws-elasticbeanstalk-deploy/blob/26fdabf779d6a7607a4996513ed8d342a0734baa/src/monitoring.ts) still waits for the deployment, checks events and detects rollback. Its optional recovery wait can stop at the first Ready / Red reading while the previous instance leaves. The [release verifier](../../deploy/beanstalk/verify-deployment.mjs) replaces only that wait.

For up to five minutes the verifier checks database and staff readiness, then reads [ERROR and FATAL events](https://docs.aws.amazon.com/cli/latest/reference/elasticbeanstalk/describe-events.html) since the upload step began and confirms the exact environment and version. Success needs two consecutive Ready / Green rounds with both endpoints healthy, ten seconds apart. The step has a six-minute hard limit. An AWS read failure, serious event, change of version or departure from Ready stops verification immediately. On failure, check events, live version and target health before taking further action. The version may already be serving. Do not repeat the upload just to repeat the checks.

1. Record the previous version, reviewed source commit and Actions link. Start checking the public website and readiness endpoint **before** the deployment begins. Use ordinary read-only requests from outside the environment. Keep timestamps and individual failures, including HTTP 502, HTTP 503 and timeouts. A successful retry does not erase an interruption.
2. Follow the approved `main` release in [Actions](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/workflows/intex-beanstalk.yml). PostgreSQL checks and packaging must pass. Allow only one release at a time. Watch Beanstalk events for the additional batch, health checks, rotation of the previous target and removal of temporary capacity.
3. Continue sampling through the return to steady capacity. Recheck **Ready / Green**, healthy targets, the saved settings and the exact deployed label `gh-<commit>-<run ID>-<attempt>`. Verify the workflow's database and staff readiness checks. Open the site and field app in a fresh browser and test the changed workflow using synthetic data.
4. Record the UTC observation window, sample counts and failures by route, release and rollback labels, steady capacity and any outstanding checks. A zero-failure sample describes the observed window only. The workflow's preflight and final readiness checks alone cannot show what happened during deployment.

## Check new connections

The standalone Node monitor requests a fresh socket for each sample. The browser monitor finishes the active round before printing its summary on Ctrl+C. Compare the HTTP samples with the browser rounds over the same UTC window. A reused connection can keep returning 200 while a new browser cannot connect. Record DNS, connection and timeout failures separately from HTTP status codes. Count a 502 only when a response carries that status. A new connection can still use cached name resolution.

If the checks disagree, preserve the failure window. Compare fresh browser results with the local resolver, independent DNS observations and the load balancer request and new-connection counts in the same minutes. Record where and when each check ran. Later success cannot establish the cause of an earlier interruption. See the [December 3 incident timeline](../handoffs/2026-12-03-fresh-connection-monitoring.md).

## Recover safely

- **New batch fails health checks.** Pause further releases. Read Beanstalk events and target health before taking action. Check the database probe and version on the serving targets. Keep healthy capacity available. Do not force unhealthy instances into service.
- **Application regression.** After the environment stabilizes, the authorized operator can select the recorded last working version in **Application versions** and deploy it to `intex-web`. Monitor the rollback like a new release. Confirm the version and saved data afterward. An application rollback leaves the database and environment policy in place.
- **Configuration regression.** Reverse a direct target-group change on the same target group using its recorded previous path. For a Beanstalk change, restore only the recorded previous options through Beanstalk. Then verify the effective options, target group path, health and instance count. The original values were `AllAtOnce`, `Percentage`, `100` and `/` for the policy, batch type, batch size and health path respectively. Returning to them reintroduces the interruption risk. Never restore unrelated configuration or change scaling limits as part of this rollback.

## Check the browser through the whole release

During the first additional-batch release, a new browser could receive HTML from one version and request its hashed JavaScript from the other. Both versions served the home page and passed database readiness. The missing script returned 404 and the visitor could not use the page. This affected old and new HTML. A successful HTTP request to the home page alone misses this failure.

The [package step](../../deploy/beanstalk/release-page.mjs) puts the website and staff entry module and stylesheet in the HTML response. The original Vite files stay in the ZIP for the transition from the prior release, which uses identical application sources. This trades separate cache reuse for consistent startup. The initial document is larger, about 641 KB uncompressed on the first build. No visitor or staff data is embedded. CMS pages and API requests remain independent. If the web build adds lazy imports, multiple entry files or inline content restrictions, revisit the package checks before release.

The field app has a separate entry, offline worker and storage. Its files were unchanged during this fix. Keep the field browser test separate, especially when a future release changes field assets. No local drafts should be cleared during QA.

From a machine with Chrome and Python Playwright installed, start the following in a separate terminal before the first target changes. Run the Node monitor alongside it.

```sh
python3 deploy/beanstalk/check-browser-release.py 1200
```

Each round uses a fresh browser profile, opens Work With Us, follows a donor link and verifies the type and source. It submits nothing. A missing file, page error, wrong prefill or timeout fails the run. Record the affected paths and UTC window. Continue until the release is stable. A manual interruption can end the sample early, so match the last timestamp against deployment completion.

## December 3 release checks

A green ZIP build used to mean that packaging finished. The updated workflow also runs the full frontend suite and exercises the uploaded ZIP on a different operating system. The Windows build sets both API modes and staff login explicitly. Vite records those three booleans only. Packaging an existing demo build fails. Manual operators should run the full package script whenever source or configuration changes.

On Linux, the runtime job downloads the same artifact used by deployment. It extracts outside the checkout, installs production dependencies from the lockfile and starts the packaged server without AWS settings. Liveness must report OK and database readiness must return 503 in this deliberately disconnected process. The test compares the served website and field app with the files in the ZIP. It also checks compression, offline resources and the field HTML digest in the service worker.

A second process loads the packaged feature modules against an isolated PostgreSQL 18 service. It reads the public page, submits the same synthetic inquiry twice and checks for a single committed record and initial status through a separate database connection. The local HTTP option applies only to this disposable fixture. The production server retains its RDS configuration and the release verifier still checks readiness and staff setup after the AWS update.

### When builds finish out of order

The deployment lock now uses [GitHub’s pending queue](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency). Once a job acquires that lock, it compares the built revision with the current main branch. Changes limited to the documented push exclusions can proceed. Application changes cause the old job to skip AWS and write a summary. A history or comparison error stops the job. For an intentional rollback use the previously verified Beanstalk version. A skipped job has no deployment receipt.

### Field app during instance rotation

First deploy the combined field document with the previous JavaScript and CSS unchanged. Older HTML can still load those files from the new instance. Later releases can change the field UI without relying on a second request for the matching script and stylesheet. The worker checks the digest of the complete HTML before caching it. It attempts up to three reads for matching bytes while servers rotate. If all fail, the installed worker stays in place. A first-time visitor should reload online after the rollout before relying on offline access.

Test the two field builds with `python3 prototype/verification/field-rotation-browser.py PREVIOUS_DIST/field CANDIDATE_DIST/field` from the repository root. Use two distinct builds. Check both directions, a real saved draft and an offline Chromium restart. A compatible transition from an already installed field app does not prove future migrations of local data are safe.

### Evidence for the candidate

On December 3 the local candidate passed all 25 frontend suites, 15 server, packaging and monitoring tests and four mixed-build Chromium restarts. A separate three-mismatch test kept the prior offline cache and saved visit. The locally assembled package fixture passed twice against PostgreSQL 18.7. Four submissions produced two records using two request keys. Removing a required server import, removing the worker or switching off connected inquiries stopped the package check. Six synthetic Git cases covered current source, documentation-only changes, mixed pushes and unexpected ancestry. Installed actionlint 1.7.12 predates the queue property and raised one schema warning. All other lint checks passed. Verify GitHub’s interpretation on the PR before merging.

See the [database recovery drill](../../ops/database/recovery/README.md) and [release and rollback evidence](../handoffs/2026-12-03-overnight-staff-readiness.md). A synthetic restore on PostgreSQL 18.7 does not establish the recoverability of the hosted 18.3 database.
