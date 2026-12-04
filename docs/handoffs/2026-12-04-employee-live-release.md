# Employee controls: validated release and AWS permission blocker

## Authorization and current state

Daniel explicitly requested validation of the vertical slices/database communication and deployment to the live site, then named Intex-AppDeployer. He separately approved the exact three Cognito actions on the runtime role and boundary for the existing staff pool. This supersedes the earlier deployment hold within that scope. Trello remains unchanged at his earlier explicit request.

Source is in draft PR #129; checked application commit `4909953`. No merge or live application deployment occurred. No real employee, password, MFA enrollment, database row or IAM permission changed. Do not merge while these deployment prerequisites remain unresolved, because normal main pushes auto-deploy.

## Vertical-slice validation

All 32 current frontend suites and the normal website/Field builds passed. The current main changes were reconciled, including the independent queue CSS. Native Chromium used a separate local HTTPS server and isolated PostgreSQL instance, not the user's open preview. It passed combined status/role/login filters, delayed-role-save search preservation, editing username/name/role and reading them after reload, disable then delete, confirmation/cancellation, deleted read-only history, Viewer restrictions and phone layout. Password-provider behavior used the synthetic directory adapter; this does not establish live Cognito write acceptance.

## Database communication

All 61 current backend checks passed against disposable UTF-8 PostgreSQL 18 with the restricted runtime login. These exercise actual HTTP routes and transactions, role/Origin/CSRF denial, retained staff/domain IDs, inquiry ownership and audit references, username mapping, session revocation and last-Admin concurrency. The additive owner installer 004 reapplies safely in disposable checks. Production installation and runtime privilege readback are still unverified in this task.

## CI and packaged runtime

All four [CI checks in run 47306610847](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47306610847) passed at `4909953`: database/restricted CRUD, frontend workflows, ZIP build and starting/testing the packaged application. Deployment was skipped because this is a PR, not a live release. Local logs are `/tmp/employee-release-frontend.log`, `/tmp/employee-directory-backend.log` and `/tmp/employee-release-ui.log`; browser screenshots are `/tmp/employee-release-evidence`.

## Verified AWS access and blocker

The AWS Core connections returned source identity `arn:aws:iam::455394301525:user/student-admin`. The Chrome console was already using account 754947719325; an IAM response independently identified `arn:aws:sts::754947719325:assumed-role/Intex-AppDeployer/student-admin`.

The runtime role `intex-beanstalk-ec2-role` currently has seven inline policies. Its Cognito policy grants AdminCreateUser on the exact existing pool. The attached customer-managed INTEX-RuntimeBoundary also permits AdminCreateUser but none of the three account-controls actions. Adding only an inline policy would therefore be insufficient. The boundary is described as managed by Seth; preserve its existing 11 statements and all other role permissions.

Daniel approved adding `cognito-idp:AdminGetUser`, `cognito-idp:AdminSetUserPassword` and `cognito-idp:AdminUserGlobalSignOut` only on `arn:aws:cognito-idp:us-west-1:754947719325:userpool/us-west-1_L92INwxUv`. The boundary addition also requires PrincipalArn to equal only `arn:aws:iam::754947719325:role/intex-beanstalk-ec2-role`.

**Actual AWS denial:** the console accepted the prepared JSON and review but saving failed because Intex-AppDeployer lacks `iam:CreatePolicyVersion` on `arn:aws:iam::754947719325:policy/INTEX-RuntimeBoundary`. No version/default boundary was changed. Do not remove or replace the boundary, change another principal, or broaden this deployer's permissions to work around the denial. The inline policy was not attached either, avoiding a partially applied change. The prepared review page was left available.

CloudShell's existing VPC environment returned HTTP 500 from its container credentials metadata service before AWS calls could run. A fresh normal regional environment could not be created. Restarting the VPC environment warned that it would delete the home directory; that action was cancelled and no files were removed.

## Exact administrator handoff

An already authorized INTEX AWS administrator can apply the approved change; this task does not authorize granting broad IAM administration to the deployer.

1. In account 754947719325, read the current default INTEX-RuntimeBoundary version and preserve all existing statements. Append only [the scoped boundary statement](../../ops/cognito/staff-account-controls-boundary-statement.json), create a new policy version and set it as default. The failed attempt read version v3 with 11 statements; re-read before editing because other team changes may occur. Do not discard prior versions to make space without separately reviewing them.
2. Add [the scoped runtime policy](../../ops/cognito/staff-account-controls-policy.json) as `IntexStaffAccountControls` on `intex-beanstalk-ec2-role`, preserving its other policies. Read back both policy documents and verify only the approved role/pool/actions gained access. Do not reset or invite any real employee as a test.
3. The database owner verifies the exact private RDS target, database `intex` and TLS, takes/verifies a recovery snapshot, then applies only [004-install-staff-controls.sql](../../ops/database/004-install-staff-controls.sql) with `psql -X -v ON_ERROR_STOP=1 -f`. This creates only staff-auth archive/event tables and grants runtime SELECT/INSERT; it does not apply optional domain migrations, import samples, alter existing staff IDs or delete records. Verify both tables and runtime SELECT/INSERT privileges and record the snapshot/install receipt. Existing 001–003 bytes remain unchanged.
4. Resume Codex after these prerequisites are verified. Refresh main, resolve any concurrent edits, pass current CI, merge PR #129, monitor the normal Beanstalk workflow and verify the exact application version plus `/health/ready` and `/api/v1/setup-status`. Use an authenticated read-only Admin check of employee filters, editing dialog, verified provider details and Delete gating. Test live writes only with specifically approved disposable accounts.

The baseline policy was regenerated from the unchanged staff SDK module using IAM Policy Autopilot. It reported exactly the three approved actions with a dynamic user-pool wildcard; the checked-in policy narrows that resource to the independently verified existing pool. Reproduction:

```sh
DISABLE_IAM_POLICY_AUTOPILOT_TELEMETRY=true uvx iam-policy-autopilot@latest generate-policies \
  /absolute/checkout/deploy/beanstalk/staff-accounts.mjs \
  --language javascript --region us-west-1 --account 754947719325 \
  --service-hints cognito-idp --pretty
```

## Recovery and limits

Production is unchanged, so no release rollback is necessary. For a future deployment, retain the pre-release version and additive tables. Never use an older release to enable an archived employee. Prefer a reviewed forward fix if reverting the whole app would undo other team releases. Human/client, screen-reader, physical-device and live Cognito write acceptance are separate from these synthetic checks.
