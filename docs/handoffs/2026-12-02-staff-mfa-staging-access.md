# SR&C staff MFA staging access

## December 3 returning sign-in after recovery

**Verified result.** After signing out of the recovered Viewer account, Daniel signed back in through the regular staff route. CloudTrail recorded the staging client's password step at 08:06:21 UTC and successful authenticator and token requests at 08:06:36 UTC, with no new enrollment in that sign-in. Chrome showed the expected Viewer dashboard before and after reload. This completes the pending check below.

The same person operated both test roles in separate browsers with disposable local staff data. A second person still needs to rehearse the organization's identity check before real employee recovery. No live account was used.

## December 3 replacement enrollment verified

**Verified result.** After removal of the staging Viewer’s previous factor at 07:51:41 UTC, CloudTrail recorded a new association at 07:53:12 and successful verification for the same subject at 07:53:42. The local client completed its token exchange one second later. Daniel reported successful login. Chrome showed the Recovery Tester dashboard with Viewer access after reload. These are separate from the original administrator’s enrollment and repeat sign-in.

**Remaining check.** A clean browser reached the regular password prompt for the recovered Viewer. Complete a separate returning sign-in with the replacement entry to confirm its continued use. No further factor reset is needed. The simulated provider passed this step independently. Production activation requires a dedicated production configuration, linked accounts and the owner migration. This staging client uses a disposable database and a loopback callback.

## December 3 recovery Viewer reset verified

**Verified result.** Daniel signed back into the local Admin directory. In the separate Chrome browser, the Viewer dashboard showed Recovery Tester. Disabling that row signed the Viewer out. A reload returned the staff login. The Admin retained the directory.

Codex matched the staging pool, role and both distinct immutable identities to the approved test setup. Cognito reported success for global sign-out, suspension, [software-token removal](https://docs.aws.amazon.com/cognito-user-identity-pools/latest/APIReference/API_AdminDeleteSoftwareToken.html) and re-enabling the Viewer. Readback showed the same Viewer enabled and confirmed with pool MFA still required. Restoring Viewer access in the directory left the earlier Chrome session signed out after reload. The Admin remained active and unchanged.

**Next step.** Continue the Viewer's [replacement setup](../backend/staff-cognito-mfa.md#recovery-rehearsal) with its current password. Do not repeat the reset. Verify a replacement code, the Viewer role and a separate regular sign-in before reporting end-to-end recovery. The same tester used separate browsers. Independent identity verification by a second person remains a rollout procedure.

## December 3 recovery Viewer enrolled

**Verified result.** Daniel completed the second account’s setup. Chrome showed Recovery Tester with the Viewer role and retained the dashboard on reload. Both staging identities were enabled and confirmed with distinct subjects matching their expected local mappings. CloudTrail recorded software-token verification for the Viewer at 07:42:46 UTC and a local client token exchange a second later. The user lookup omitted the MFA settings list.

The earlier server restart cleared the operator session. Refreshing the separate admin tab showed the sign-in form. Leave the Viewer signed in while the operator signs back into the staff directory. Next, [suspend only the recovery Viewer](../backend/staff-cognito-mfa.md#recovery-rehearsal) and verify the existing Viewer session ends before testing factor replacement. No accounts or factors changed during this check.

## December 3 recovery invitation delivered

**Verified result.** With Daniel’s approval, Codex checked the project role, invite-only staging pool, mandatory MFA and username settings, then created one new staging identity. Cognito sent the temporary password directly by email. Gmail returned one matching message ID. The new identity is enabled and awaiting its first password change. No alias, password or factor was changed on the existing administrator.

The loopback server was restarted on port 4191 at `a0c76a0` with distinct Admin and Viewer subjects. This cleared the disposable app sessions. The [staging browser check](../../deploy/beanstalk/demo/verify-staging.py) reached the returning password prompt and the new user’s setup password prompt. Next, Daniel enrolls the Viewer separately and confirms the staff role. Then follow the [supervised recovery steps](../backend/staff-cognito-mfa.md#recovery-rehearsal) for that Viewer only. No recovery action or live deployment has occurred.

## December 3 repeat staff sign-in verified

**Verified result.** Daniel confirmed a second sign-in in a separate Chrome browser using the regular staff button. CloudTrail for the local staging client recorded the password step at 07:31:25 UTC, the TOTP step at 07:31:41 and the token exchange at 07:31:42. The local app at commit `05d5382` showed the demo administrator dashboard and retained that session after reload. This resolves the repeat-login question below. The account read still omitted the MFA preference fields. The successful second challenge and signed callback provide the evidence for this test.

**Local recovery rehearsal.** The [optional recovery Viewer](../backend/staff-cognito-mfa.md#recovery-rehearsal) keeps the operator and test employee separate. The PostgreSQL test used synthetic signed claims. Disabling the Viewer through the staff directory API ended both Viewer sessions and blocked sign-in and setup while the Admin stayed signed in. Re-enabling restored no old session. A fresh MFA callback restored Viewer access only. No separate AWS user was created and the running demo was left intact. Cognito factor replacement still needs a separate invitation and hands-on test.

## December 3 first staff sign-in verified

**Verified result.** Daniel completed first-time setup on his phone. The staging user became enabled and confirmed. At 07:21:58 UTC CloudTrail recorded successful software-token verification for the test identity and a successful MFA submission for the loopback client. The token exchange succeeded a second later. The local app opened the linked demo administrator dashboard and retained the session through reload. This supersedes the first-login blockers below.

**Remaining checks.** The user lookup did not list MFA settings. A separate clean browser reached the password field via the regular level 4 request, which had previously stopped at the username. Daniel must still complete [regular sign-in](http://127.0.0.1:4191/auth/login) with his new password and a fresh code. If asked to enroll again, stop and coordinate with the pool owner. The simulated recovery check passed. For real recovery use a separate disposable identity with an independent operator, leaving this working authenticator intact. No shared database or production change.

## December 3 local sign-in correction

The original client permitted only refresh-token authentication in its explicit flow list. The invited account remained enabled and within its seven-day window. AWS reported a generic HTTP 400 on first sign-in, which did not establish whether the password was incorrect. The IAM simulator allowed creating a staging client and denied updating an existing one. The local server now uses `src-staff-local-signin-pkce` with `ALLOW_USER_AUTH`, `ALLOW_USER_SRP_AUTH`, refresh support and a ten-minute authentication session. This supersedes the earlier local client choice below. [AWS managed login methods](https://docs.aws.amazon.com/cognito/latest/developerguide/authentication-flows-selection-managedlogin.html)

AWS readback verified the new settings, default branding and loopback callback. The server redirects to the new client with S256 PKCE and level 4 assurance. Use the [first-time setup page](http://127.0.0.1:4191/auth/enroll) to register the initial factor. Confirm the password change, authenticator enrollment and repeat login before treating the error as resolved. The old client remains in the pool for the owner to retire after validation. No invitations were reissued.

**Confirmed blocker and fix.** Even with initial sign-in enabled, the level 4 request returned “Requested authentication level cannot be satisfied” immediately after the username, before any password was entered. The local demo now enables a separate first-time route. It leaves initial factor registration to the pool's mandatory MFA policy. The regular route continues to request level 4. Both callbacks require signed password and TOTP evidence before issuing staff sessions. Only the local demo opts into this route. The hosted client and production settings are unchanged.

The Chromium test reached the password field for the invited account through first-time setup. Both PostgreSQL callback tests passed, including rejection of a password-only setup result. A real password change, QR enrollment, repeat sign-in and recovery still require confirmation.

## December 3 enrollment recheck

Seth's forwarded note described the pool before client setup. A fresh read under the INTEX deployment role confirmed the active Managed Login v2 domain, mandatory software-token MFA and two branded clients. At this earlier check the Mac demo used `src-staff-local-pkce`, since superseded above. The separate `src-staff-staging-web` uses an HTTPS callback. No additional domain, user or invitation is needed.

The first local sign-in returned an invalid-parameter message. CloudTrail recorded HTTP 400 with a generic exception. Subsequent hosted-client activity does not verify the local flow. Cognito still reported the invited account awaiting a first password change with no TOTP enrolled. The app's one-time login state expires in ten minutes. Start a [fresh local sign-in](http://127.0.0.1:4191/auth/login) after a delay. Confirm phone enrollment, a second login and supervised recovery separately. Never remove an enrolled factor from the tester's account without arranging the replacement.

## Staging access verified

Seth created `src-staff-staging` and delegated all ten remaining actions on that pool only in `us-west-1`. On December 2, the project role's inline policy and IAM simulation confirmed the grant. It expires December 5 at 11:12 PM Arizona time (December 6 at 06:12 UTC). The earlier permission request below is historical. AWS Core's two connections pointed to the student account during this check. The AWS Data Analytics connection verified the INTEX account and `Intex-AppDeployer` role before each setup operation. Always check the active identity first.

The [local staging guide](../backend/staff-cognito-mfa.md#real-cognito-with-the-local-staff-app) covers the active Managed Login client, individual invitation and remaining phone checks. No production setup is included.

**Separate Beanstalk check.** Verified rolling with an additional batch, fixed size one and default health path `/health/ready`. The live environment briefly reported Red / Degraded during a recent update with two instances. The follow-up returned Ready / Green, one healthy target and HTTPS readiness 200. No release or environment change was made here. This snapshot does not establish uninterrupted traffic throughout the rollout.

## Request for Seth

Hey Seth, I checked our `Intex-AppDeployer` role in `us-west-1`. We can already read Cognito settings. Could you create a dedicated Cognito Essentials pool for SR&C staff staging and give us temporary access to configure it and test authenticator enrollment and lost-phone recovery? If you want us to create the pool, we also need the first action below for setup. Please scope the remaining actions to that staging pool.

| Task | Missing actions |
| --- | --- |
| Create the pool once | `cognito-idp:CreateUserPool` |
| Configure the client, domain, login screen and MFA | `cognito-idp:CreateUserPoolClient`, `cognito-idp:CreateUserPoolDomain`, `cognito-idp:CreateManagedLoginBranding`, `cognito-idp:SetUserPoolMfaConfig` |
| Invite and identify test users | `cognito-idp:AdminCreateUser`, `cognito-idp:AdminGetUser` |
| Rehearse lost-phone recovery | `cognito-idp:AdminDisableUser`, `cognito-idp:AdminEnableUser`, `cognito-idp:AdminDeleteSoftwareToken`, `cognito-idp:AdminUserGlobalSignOut` |

## Permission check

**Verified December 2, 2026 at 10:36 PM Mountain time.** AWS Core confirmed `Intex-AppDeployer` and read all nine managed policy versions and two inline policies. The IAM simulator returned implicit deny for the eleven actions above. Only `INTEX-Inspection` granted any of the requested Cognito actions. It already allows `cognito-idp:DescribeUserPool` and `cognito-idp:GetUserPoolMfaConfig`, as well as listing pools. No other matching grant was conditional on tags. The earlier live pool creation attempt was denied. No write operations were retried.

There were zero pools in the region, so the [IAM simulator](https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_testing-policies.html) used a representative pool ARN for pool-specific checks. The simulator also allowed `elasticbeanstalk:CreateEnvironment` for `intex/intex-staging` under `INTEX-Deployment`. Only `intex-web` exists. HTTPS, dependent deployment permissions and database isolation still need verification. No blanket Beanstalk grant is requested.

## What the administrator sets up

If Seth handles all setup, the [test operator policy](#staging-test-operator-policy) below is for a separate role starting without the existing inspection permissions. It includes two reads that the deployment role already has. Keep the live environment unchanged and share only the pool ID, client ID, domain and staging secret reference.

| Owner | Work |
| --- | --- |
| AWS administrator | Create the invite-only Essentials pool with Cognito accounts and no remembered devices. Use `cognito-idp:CreateUserPool`, then `cognito-idp:SetUserPoolMfaConfig` with MFA required and software tokens as the sole additional factor. No SMS service is needed. |
| AWS administrator | Use `cognito-idp:CreateUserPoolDomain` for a Cognito prefix domain and `cognito-idp:CreateUserPoolClient` for the confidential client. Enable authorization code, `openid` and the Cognito provider only. For API-created clients, use `cognito-idp:CreateManagedLoginBranding` with defaults. Register exactly `https://<staging-host>/auth/callback` and logout `https://<staging-host>/`. |
| Deployment owner | Deploy the reviewed MFA build only to the isolated HTTPS origin. Configure [the server variables](../backend/staff-cognito-mfa.md#stage-the-first-staff-login). Put the client secret in a dedicated staging Secrets Manager secret. Give the staging instance role `secretsmanager:GetSecretValue` on that secret alone and `kms:Decrypt` on its key if using a customer-managed KMS key. The tester needs neither the secret nor access to production. |
| Database owner | Apply the [staff baseline](../../ops/database/001-install-staff-auth.sql) if needed and the [MFA migration](../../ops/database/002-install-staff-cognito.sql) to the test database. Link the pool issuer and immutable user ID to approved synthetic staff accounts, including an independent administrator. These are database privileges. |

## Staging test operator policy

**Proposed IAM identity policy for API-based tests.** Replace `<STAGING_POOL_ID>` with the full ID of the newly created staging pool before attaching it. Use a dedicated temporary role with no production access. Remove the test grant after verification. The first statement verifies settings, invites test users and reads their IDs for account mapping. The second permits the designated recovery operator to suspend and restore demo accounts, revoke Cognito sessions and remove a lost authenticator registration. It applies to every user in that test pool, so keep real staff out of it.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "VerifySettingsAndInviteTestStaff",
      "Effect": "Allow",
      "Action": [
        "cognito-idp:DescribeUserPool",
        "cognito-idp:GetUserPoolMfaConfig",
        "cognito-idp:AdminCreateUser",
        "cognito-idp:AdminGetUser"
      ],
      "Resource": "arn:aws:cognito-idp:us-west-1:754947719325:userpool/<STAGING_POOL_ID>"
    },
    {
      "Sid": "RehearseLostPhoneRecovery",
      "Effect": "Allow",
      "Action": [
        "cognito-idp:AdminDisableUser",
        "cognito-idp:AdminUserGlobalSignOut",
        "cognito-idp:AdminDeleteSoftwareToken",
        "cognito-idp:AdminEnableUser"
      ],
      "Resource": "arn:aws:cognito-idp:us-west-1:754947719325:userpool/<STAGING_POOL_ID>"
    }
  ]
}
```

## Acceptance check

Use a disposable test user. Confirm initial enrollment, a second login and a protected page. For a lost phone, have a second operator verify identity, suspend access and revoke both application and Cognito sessions. Remove the old software token under supervision. Restore access for verified re-enrollment and confirm a fresh MFA login. Changing an MFA preference alone does not remove an existing token. Never share setup QR codes, passwords, codes or client secrets in tickets or chat.

AWS references cover [IAM actions and resource scope](https://docs.aws.amazon.com/service-authorization/latest/reference/list_amazoncognitouserpools.html), [Managed Login setup](https://docs.aws.amazon.com/cognito-user-identity-pools/latest/APIReference/API_CreateUserPoolDomain.html), [TOTP configuration](https://docs.aws.amazon.com/cognito/latest/developerguide/user-pool-settings-mfa-totp.html), [lost-token removal](https://docs.aws.amazon.com/cognito-user-identity-pools/latest/APIReference/API_AdminDeleteSoftwareToken.html) and [Beanstalk secret references](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/AWSHowTo.secrets.env-vars.html).
