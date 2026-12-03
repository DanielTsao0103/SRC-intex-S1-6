# Staff two-factor authentication

## Local phone demo, December 2

**Verified result.** Both connected AWS profiles resolve to the project role `Intex-AppDeployer`. The role listed zero user pools in `us-west-1`. AWS denied `cognito-idp:CreateUserPool` for the requested staging pool. The project administrator still needs to provision an isolated pool and client using the staging steps below, or supply a project connection authorized for that work.

For a local trial, start the [demo server](../../deploy/beanstalk/demo/local.mjs) from the repository root. The demo uses the PR's login page, callback, signed-token verification, session guard and two staff migrations. A simulated provider and a disposable PostgreSQL database run on this Mac. The demo directory is outside the Beanstalk package allowlist.

```sh
npm --prefix deploy/beanstalk ci
npm --prefix deploy/beanstalk/demo ci
npm --prefix prototype ci
npm --prefix prototype run build
npm --prefix deploy/beanstalk/demo start
```

1. Open [local enrollment](http://localhost:4189/auth/login) in Chrome on the Mac. Scan the QR with an authenticator, choose a test-only password, enter the six digits and save the one-time recovery key. Continue to the staff dashboard.
2. Sign out. Choose **Continue to staff sign-in** and use your demo password and a fresh code. If the digits still match your last code, wait for them to change.
3. Sign out again, choose **Continue to staff sign-in**, then **Lost your phone?** Enter the password and recovery key, scan the replacement QR and confirm the new code. Save the new key. Completing replacement revokes prior local sessions. In staging, an authorized identity administrator handles recovery. The demo key simulates that approval.
4. Stopping the process clears the synthetic account, QR enrollment, recovery key and sessions. Remove the demo entries from the phone after testing. Restarting creates a fresh demo.

Run `python3 deploy/beanstalk/demo/verify.py` with Python Playwright, Chromium, NumPy and OpenCV to exercise a separate instance. It decodes each QR in memory and computes the digits independently. A physical phone and real Cognito enrollment still need confirmation.

## Recommendation

**Use an individual staff password and a six-digit authenticator-app code through Amazon Cognito Essentials.** Every Admin, Editor and Viewer must complete this check before receiving a staff session. Codes work on a phone without cellular service. The website needs a connection to sign in. [Cognito TOTP](https://docs.aws.amazon.com/cognito/latest/developerguide/user-pool-settings-mfa-totp.html) · [Google Authenticator](https://support.google.com/accounts/answer/1066447)

## Assignment and current state

The course brief calls for secure staff login with MFA, lists Admin, Editor and Viewer, and requires HTTPS, role-based access, an audit log and a short threat model. It encourages AI assistance and leaves the factor and vendor to the team. Public donors and volunteers have no staff-MFA requirement in the brief. PRD ADM01 calls for exercising MFA and enforcing roles on server requests. The GitHub repository is where the team builds and reviews this feature. Staff use the SR&C website to sign in. [Original assignment, Admin site and Technical, security, and handoff](https://intex.schuetzler.net/projects/intex-f26) · [Team PRD](../prd-readable.md)

Seth's PR introduced the Cognito callback and shared cookie sessions. This integration reconciles that work with the current Beanstalk app, staff database schema, employee directory, field routes and login page. The corresponding backlog entries are PBI-035 and PBI-036, both assigned to Seth. [Original MFA PR](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/18) · [Team backlog](../backlog/assignment-state.json)

On December 2, 2026, the project's AWS connection returned zero Cognito user pools in the deployment region, `us-west-1`. The deployed site's signed-out session endpoint returned only `{"authenticated":false}`, the password-mode response. The new integration has been tested locally with synthetic identities. A real phone enrollment and repeat sign-in remain staging work. [Production session endpoint](https://solomonriseandcare.1-06.is404.net/api/v1/session)

## Method and cost

| Option | Cost and fit for this release |
| --- | --- |
| Password + authenticator app, recommended | Uses Seth's existing implementation. Google Authenticator and similar TOTP apps work with Cognito. There is no SMS delivery charge or hardware purchase. Managed Login and the requested signed authentication level require Essentials or Plus. Essentials is the lowest tier that supports this flow. [AWS assurance levels and tiers](https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-step-up-authentication.html) |
| User-verified passkey | Stronger phishing protection. Cognito Essentials supports a passkey with device verification as MFA when configured for that purpose. It can have the same base identity cost. Supporting it here requires a different assurance policy, compatible devices, enrollment and recovery testing. The current callback specifically requires password and TOTP. [AWS passkey and MFA configuration](https://docs.aws.amazon.com/cognito/latest/developerguide/user-pool-settings-mfa.html) · [NIST authenticator comparison](https://pages.nist.gov/800-63-4-Implementation-Resources/authenticator/) |
| SMS code | Requires phone coverage and incurs delivery charges. This adds cost and a connectivity dependency for field staff. [AWS messaging charges](https://aws.amazon.com/cognito/pricing/) |
| App-managed TOTP | Can reuse the web server and database at no incremental per-code charge. The team would own seed encryption, replay prevention, enrollment, recovery and availability across instances. Managed Login already covers enrollment and verification for the shared app. |

**Monthly estimate.** At 115 staff signing in directly each month, Cognito user-pool charges are **$0** if the AWS account or organization has at least 115 of its shared 10,000 free monthly active users available. If that allowance is fully used, 115 additional Essentials users at $0.015 each cost about **$1.73/month**. This estimates the incremental identity service. Email delivery, optional secret storage and existing Beanstalk/RDS hosting have separate pricing. [Cognito pricing](https://aws.amazon.com/cognito/pricing/)

For the app client secret, an SSM Standard SecureString referenced by Beanstalk has no parameter storage fee at standard throughput. KMS usage can apply. A dedicated Secrets Manager secret is also suitable at roughly $0.40/month plus requests. Keep the assignment's database credentials in Secrets Manager. Restrict the instance role to the chosen secret or parameter and refresh the environment when it rotates. [Beanstalk secret references](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/AWSHowTo.secrets.env-vars.html) · [Parameter Store](https://aws.amazon.com/systems-manager/pricing/) · [KMS](https://aws.amazon.com/kms/pricing/) · [Secrets Manager](https://aws.amazon.com/secrets-manager/pricing/)

## Stage the first staff login

1. **Identity operator.** Create an invite-only staff user pool on Essentials with local Cognito accounts, password sign-in and required software-token MFA. Use TOTP as the sole additional factor, keep remembered devices off, and use Managed Login branding. Keep the default level 4 identifier. AWS documents a gradual rollout of signed assurance claims. Verify actual claims in this pool before cutover. [Managed Login assurance](https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-step-up-authentication.html)
2. **Identity operator.** Configure a confidential, native-Cognito-only app client. Allow the authorization-code grant with the `openid` scope. Use a Cognito-provided domain. Register exactly `https://<staging-host>/auth/callback` and sign-out URL `https://<staging-host>/`. Register the corresponding production URLs for its own client at release. The frontend and backend share one HTTPS origin. The trusted reverse proxy forwards the original host. Keep callback codes, tokens and setup keys out of application logs, screenshots and tickets.
3. **Database owner.** On a fresh database apply the baseline staff migration first. On an existing installation apply the additive MFA migration to the same `staff_auth` schema as its owner. For an existing employee, verify the Cognito identity and the employee's application account ID, then insert their pool issuer, immutable Cognito `sub`, and account ID in `staff_auth.staff_cognito_identity`. For a new managed-only employee, insert their approved account and role with an unusable local password hash such as `!`, and link it in the same transaction. The runtime can read mappings. Provision at least one linked, active Admin before switching modes. [Baseline migration](../../ops/database/001-install-staff-auth.sql) · [MFA migration](../../ops/database/002-install-staff-cognito.sql)
4. **Deployment owner.** Set the following server values on staging. Keep password mode available only where the team deliberately retains its existing rollout behavior. All serving instances for an MFA origin must enforce the same mode.

| Server variable | Value |
| --- | --- |
| `STAFF_AUTH_MODE` | `cognito` enables mandatory MFA for all staff. Explicit `password` or an installation with no Cognito configuration serves the legacy login. |
| `APP_ORIGIN` | Exact HTTPS application origin with no trailing slash |
| `STAFF_COGNITO_DOMAIN` | Exact Cognito Managed Login origin with no trailing slash |
| `STAFF_COGNITO_POOL_ID`, `STAFF_COGNITO_CLIENT_ID` | Dedicated staff pool and client identifiers |
| `STAFF_COGNITO_CLIENT_SECRET` | Server-side secret reference resolved by Beanstalk |

5. **Staff tester.** Open the staff login, choose **Continue to staff sign-in**, set the invited account's password and follow Cognito's authenticator setup. Scan the QR code, enter the six digits and finish sign-in. If initial onboarding issued a token without proof of both factors, the app asks for another sign-in. Sign out, open a fresh browser, and sign in again with the password and next code. Record only the role, outcome, build and date. [Cognito first sign-in behavior](https://docs.aws.amazon.com/cognito/latest/developerguide/user-pool-settings-mfa.html)
6. **Release owner.** Verify a correct code for each role, denial for an incorrect or abandoned challenge, a disabled or unlinked employee, and rejection of legacy password sessions. Verify the dashboard, a protected bookmark, logout, a Viewer restriction and administrator-assisted recovery. After approval, switch the production fleet together. An authentication outage should keep the staff workspace closed. Returning to password-only mode would remove the assignment's MFA protection.

**Lost phone.** A second authorized administrator verifies the employee through the organization's existing identity-verification process. Disable staff access and revoke app sessions before resetting the factor in Cognito. Re-enable the account after the identity check, have the employee enroll the replacement device, and require a fresh MFA sign-in. Rehearse recovery with a disposable employee and an independently enrolled administrator so loss of the first admin's phone can be handled. A Cognito-side reset alone does not revoke the app's own sessions.

## What the code verifies

The backend starts authorization at `/auth/login` and exchanges the code at `/auth/callback` using PKCE, a browser-bound, one-use state and a nonce. Before issuing a Secure, HttpOnly cookie it verifies the signed ID token's issuer, audience, use, expiry, nonce, fresh authentication time and password-plus-TOTP assurance. The app checks the linked, active database account and its current role on each request. Staff identity mappings are writable only by the operator. [OAuth routes](../../deploy/beanstalk/cognito-staff.mjs) · [Session guard](../../deploy/beanstalk/auth.mjs)

Fourteen backend tests passed locally across the existing password/session suite and the PostgreSQL CRUD, field and Cognito suites. The MFA tests used a synthetic signing key, real PostgreSQL and the restricted runtime role. Both frontend builds and the Chromium mobile-viewport test passed. That browser test uses synthetic session responses to exercise retry, provider navigation, callback messages, protected bookmarks and the managed staff directory. [Database and callback tests](../../deploy/beanstalk/cognito-staff.test.mjs) · [Browser test](../../prototype/verification/staff-mfa-browser.py)

Run the repository's PostgreSQL CI job for the backend. For the browser check, build the frontend and run `python3 prototype/verification/staff-mfa-browser.py` from the repository root with Python Playwright and Chromium installed.
