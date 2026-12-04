# Employee account controls

## Confirmed scope

Daniel requested simpler employee administration: work emails, authenticator enrollment status, editable usernames/passwords, a smaller Disable action and a red Delete action. He subsequently excluded MFA rollout and employee enrollment from this task. Existing MFA requirements and recovery operations remain unchanged.

## Behavior

Only an authenticated Admin sees or uses these controls. The directory shows work email and current Cognito software-token enrollment. A missing link is labeled Needs sign-in setup; failed provider lookups say Unable to check. Refresh performs a new read. Existing unlinked employees have no recorded provider email; no inbox is invented or inferred.

Edit opens a keyboard-focused dialog. Updating the website username preserves the staff ID, Cognito subject, authenticator and historical interactions. New sign-ins resolve the current website username through the verified immutable link to Cognito's canonical username. The previous website username stops working. Name changes never replace or adopt a provider account. A changed username or role, or disabling an employee, revokes that employee's application sessions.

The existing production pool was read back with a 14-character minimum, uppercase, lowercase, number and symbol requirements, and seven-day temporary-password validity. The new UI and API match those rules; no pool setting changed. Current passwords are never displayed. An Admin can set a temporary password. The server verifies the linked identity, globally signs it out of Cognito and sets `Permanent: false`; the employee must choose a new password at next sign-in and still complete MFA. Application sessions are revoked before the external request. An uncertain result is not retried or reported as success. Passwords, authenticator seeds and codes are absent from audit rows and saved UI state.

Delete is red and unavailable until the employee is disabled. A confirmation names the employee and explains that history is kept. The server inserts an archive marker and a deletion event, never deletes staff/domain identities, and hides the employee by default. Show deleted employees gives a read-only record. Archived accounts cannot be enabled or edited through these routes. Staff IDs and audit/inquiry references remain intact. The smaller Disable action retains a 44px touch target. Security changes serialize and recheck the approving Admin so competing changes cannot remove the last linked active Admin.

## Additive owner migration and runtime permission

Before deploying this package, the staff schema owner applies [004-install-staff-controls.sql](../../ops/database/004-install-staff-controls.sql) after 003 in the existing `intex` database. Take and verify the required recovery snapshot first. The script creates only `staff_auth.staff_account_archive` and `staff_auth.staff_account_event`; it grants runtime SELECT/INSERT, with no audit update/delete or identity-mapping writes. Applied 001–003 and domain migrations are unchanged. Reapplying 004 is safe. The domain catalog/ledger does not include the separate staff-auth installer. Readiness checks require the new table privileges.

The existing Beanstalk role needs the three actions in [the scoped policy](../../ops/cognito/staff-account-controls-policy.json) on the existing production staff pool only. Preserve its invitation and secret-read policies. No new pool, MFA preference change, employee invitation or enrollment is part of this release.

Policy actions were generated with AWS IAM Policy Autopilot 0.4.0 using JavaScript mode, region us-west-1 and account 754947719325. Its dynamic pool wildcard was narrowed to the exact existing pool ARN independently read from the deployed role's invitation policy. The reproducible baseline command is:

```sh
DISABLE_IAM_POLICY_AUTOPILOT_TELEMETRY=true uvx iam-policy-autopilot@latest generate-policies \
  /absolute/checkout/deploy/beanstalk/staff-accounts.mjs \
  --language javascript --region us-west-1 --account 754947719325 \
  --service-hints cognito-idp --pretty
```

References: [AdminGetUser](https://docs.aws.amazon.com/cognito-user-identity-pools/latest/APIReference/API_AdminGetUser.html), [AdminSetUserPassword](https://docs.aws.amazon.com/cognito-user-identity-pools/latest/APIReference/API_AdminSetUserPassword.html), [immutable Cognito usernames](https://docs.aws.amazon.com/cognito/latest/developerguide/user-pool-settings-attributes.html).

## Verification and release state

Verified locally with synthetic data: 31 existing frontend suites and normal production builds; 42 existing PostgreSQL integration checks including publication and withdrawal restoration; 17 Cognito/account checks including permissions, rename resolution and continued MFA, password uncertainty, archive retention of inquiry ownership/audit rows, and competing Admin disable attempts. Existing AI/inquiry checks also passed. Native Chromium verified actual username persistence after reload, password action, deletion cancel/confirm, hidden deleted rows and read-only recovery view, Viewer restrictions and phone layout.

The first broad database rerun incorrectly shared staff accounts with browser tests; its empty-directory startup assertion failed. A new disposable PostgreSQL instance passed all 42 checks. A real keyboard check found that React autoFocus ran before the native dialog opened; explicit focus after showModal fixed it. A row lock on the owner-managed identity mapping exceeded the existing SELECT-only grant; the final code reads that link and locks the mutable account/session rows without expanding mapping permissions.

Production installation, exact scoped IAM permission, PR review/CI, application deployment and authenticated read-only hosted verification are pending. No production employee has been renamed, disabled, deleted or password-reset during these checks. Human screen-reader/physical-device acceptance is separate. MFA rollout is excluded at Daniel's request.

## Release and rollback

After the owner readback and scoped runtime permission, merge the reviewed PR, monitor the normal Beanstalk workflow and record the actual deployed version and prior version. Check database/staff readiness and the Admin directory's emails, 2FA labels, Edit dialog and red Delete controls without changing a real employee. Exercise writes only with specifically approved disposable accounts. Never reset a real employee's password to test this release.

An application rollback retains the additive tables and immutable history. Keep deleted employees disabled. Older application versions do not understand archive markers and must not be used to enable a deleted account. Prefer a reviewed forward fix when a whole-version rollback would affect other releases.

## Production permission approval

Automatic approval review rejected `iam:PutRolePolicy` for `intex-beanstalk-ec2-role` because trusted user approval did not explicitly identify the recipient role, three actions and exact production pool. No policy was applied. The proposed `IntexStaffAccountControls` policy is checked in for review: AdminGetUser, AdminSetUserPassword and AdminUserGlobalSignOut, only on `arn:aws:cognito-idp:us-west-1:754947719325:userpool/us-west-1_L92INwxUv`. User approval for that exact change is required before retrying; do not work around the rejection. This does not authorize any employee enrollment or real password reset.

## Daniel's final direction: current database ERD only

Daniel chose to keep production permissions unchanged and clarified that he only needs an ERD accurate to the existing database. Staff controls remain a draft in PR #129; do not merge or deploy this code under the current direction. No Cognito policy, migration 004 or employee action was applied. All four PR checks passed at b10c66a in run 47278355108; the native browser flow passed on the integrated build. The ERD chat confirmed a read-only live catalog capture with 132 installed tables, 805 columns and 235 foreign keys, excluding the proposed staff archive/event tables. The source, tested migration and policy are retained for a future separately authorized feature task.

**Trello scope sync.** Daniel's employee-controls card was returned to Sprint Backlog with the deferred/no-deployment decision and PR link; the saved description, ownership and list were verified after reload.


## December 4 UTC — Employee filters implementation resumed

Daniel's renewed request resumes source implementation and adds status, role and recent-login filters plus combined username/name/role editing. See the [current handoff](2026-12-04-employee-directory-filters.md) for verification and limits. The prior production permission hold remains: this is not authorization to apply 004, change IAM or deploy. Daniel explicitly requested leaving Trello unchanged.
