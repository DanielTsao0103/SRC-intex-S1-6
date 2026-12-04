# Staff two-factor authentication

**December 3 update.** Use the [in-app production handoff](../handoffs/2026-12-03-in-app-staff-mfa.md) for the planned employee experience and owner linking steps. The Managed Login domain, redirect and PKCE steps below apply to the earlier hosted flow only. The new API mode is under test. The production site still uses passwords.

**Confirmed decision, December 2.** Daniel selected authenticator-app MFA for staging. Seth provisioned the pool and [temporary access](../handoffs/2026-12-02-staff-mfa-staging-access.md). Passkeys are deferred.

## Real Cognito with the local staff app

**Rechecked December 3.** The invite-only `src-staff-staging` Essentials pool in `us-west-1` requires passwords and authenticator codes. Its Cognito prefix domain is active with Managed Login v2 and default branding. The replacement `src-staff-local-signin-pkce` public client uses an authorization code with PKCE and only the `openid` scope. The test app binds to `127.0.0.1:4191`. The [loopback testing exception](https://docs.aws.amazon.com/cognito/latest/developerguide/authorization-endpoint.html) keeps the callback local. The local server uses the real Cognito verifier and a disposable database. The production HTTPS and confidential-client requirements are unchanged.

**Verified December 3.** The first [phone enrollment and authenticated dashboard reload](../handoffs/2026-12-02-staff-mfa-staging-access.md#december-3-first-staff-sign-in-verified) passed. A [second sign-in in Chrome](../handoffs/2026-12-02-staff-mfa-staging-access.md#december-3-repeat-staff-sign-in-verified) also passed with a fresh code. The separate recovery Viewer [enrolled a replacement](../handoffs/2026-12-02-staff-mfa-staging-access.md#december-3-replacement-enrollment-verified) and opened the dashboard. A [separate returning sign-in](../handoffs/2026-12-02-staff-mfa-staging-access.md#december-3-returning-sign-in-after-recovery) with the replacement also passed.

1. Close any stale Cognito form. On the same Mac, open [staff sign-in](http://127.0.0.1:4191/#/login) and choose **Set up authenticator**. Enter the invited username, choose **Next**, then enter the temporary password from the individual AWS invitation. Set a unique test password and follow the authenticator setup on the AWS page. Scan once and enter a fresh code directly there.
2. For future visits choose **Continue to staff sign-in**. Use [regular sign-in](http://127.0.0.1:4191/auth/login) with the new password and a fresh code if setup asks you to sign in again. The regular route requests an already enrolled authenticator. Verify the staff dashboard, sign out, then check a second login. Keep passwords, QR codes and OTPs private. Report only the result or error label. [AWS authentication levels](https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-step-up-authentication.html) are rolling out gradually. Do not relax the checks if the required claims are unavailable.
3. To restart, install and build as for the local demo below. Set `STAGING_DEMO_SUB` in the process environment to the approved test user's immutable Cognito subject. Run `node deploy/beanstalk/demo/staging.mjs` from the repository root. Only that exact subject is mapped to the disposable demo administrator. The optional recovery identity below maps to a Viewer. Stopping this process clears local sessions and data. Cognito enrollment persists. Never use a production account or commit user attributes.
4. Run `python3 deploy/beanstalk/demo/verify-staging.py` in another terminal to check both routes and the empty AWS form. Use `STAGING_DEMO_USERNAME` for an invited test user or `STAGING_RETURNING_USERNAME` for an enrolled test user to check the corresponding password prompt. The check never submits a password. The synthetic demo on port 4189 remains independent. Have a separate operator and test identity available before rehearsing lost-phone recovery. After testing, have the owner retire unneeded clients and test users. Expiring temporary permissions does not remove them.

**Proposed ongoing onboarding.** An authorized administrator confirms the employee's role and sends a personal [Cognito invitation](https://docs.aws.amazon.com/cognito-user-identity-pools/latest/APIReference/API_AdminCreateUser.html) to their organization-managed inbox. This pool's temporary password lasts seven days and must be changed at first login. Link the immutable subject to a single approved account using the database owner path. Each employee enrolls their own authenticator, completes a second login and tests offline code generation before travel. Maintain separate staging and production identities. Use supervised recovery after an independent identity check. Never distribute shared setup keys.

## First-time installation

**Implementation choice.** In Cognito mode, first-time setup shows the private account QR first on every device. Scan it from your authenticator, or use the setup key if the app is on this device. If you need an app, expand **Don’t have an authenticator app?** under the code. The login page also offers **I need an authenticator app** before sign-in. An existing compatible time-based code app works. The guide offers Google Authenticator from the [iPhone App Store](https://apps.apple.com/us/app/google-authenticator/id388497605) and [Android Google Play](https://play.google.com/store/apps/details?id=com.google.android.apps.authenticator2). Install while connected. A Google account is optional and codes work offline after setup. The device signing in to the site needs internet. [Google Authenticator help](https://support.google.com/accounts/answer/1066447?hl=en)

- **On a computer**, choose **Apple** or **Android**. Use your phone’s camera to scan the single download code, or follow the matching store link.
- **On a phone or tablet**, tap **Open App Store** or **Open Google Play**. The guide uses browser hints to suggest the store. Choose **Install on another device** to switch platforms or get a QR code. An unrecognized device gets the computer choices.
- **After installing**, close the guide or choose **Continue to account setup**. On the same device, reveal the setup key when available and enter it in the authenticator. With two devices, use the app to scan the private account QR code. The store links and download codes contain only public store URLs.

Keep the account QR code, setup key and sign-in codes private. For a new invitation use the temporary password. After an approved authenticator reset use the existing password.

The [browser check](../../prototype/verification/staff-mfa-browser.py) covers official destinations, keyboard navigation, phone-width layout and the distinction between password and Cognito mode. It checks that the QR and store actions are fully on screen and unobstructed before any cookie choice or screenshot scrolling. Installation on a new physical phone and independent screen-reader validation remain manual checks.

## Recovery rehearsal

**Verified December 3.** [Staging session revocation and authenticator removal](../handoffs/2026-12-02-staff-mfa-staging-access.md#december-3-recovery-viewer-reset-verified) passed. Replacement enrollment and the regular sign-in in step 4 both passed. The previous Viewer session stayed signed out after access was restored.

**Local implementation.** Use a separate disposable staging employee for this test. The administrator keeps their working factor. The existing loopback server must be restarted to add the optional mapping, which clears local sessions. Arrange a time with the tester first.

1. Have the authorized operator invite the test employee. Set `STAGING_RECOVERY_SUB` to that account’s immutable subject alongside the existing `STAGING_DEMO_SUB` and start the local server. An absent recovery subject leaves the original single-account setup intact. Duplicate subjects are rejected.
2. In separate browser profiles, sign in as the original administrator and enroll the new employee. Confirm the second account has Viewer access only. Check the staff directory for **Recovery Tester** before making changes.
3. After verifying the test employee’s identity, disable **Recovery Tester** in the directory. Verify the Viewer loses access and the administrator stays signed in. Have the identity operator revoke the same staging user’s Cognito sessions, suspend that user, remove the old authenticator and re-enable that user under supervision.
4. Restore Viewer access, choose **Set up authenticator** with the existing password, and enroll the replacement. Confirm a fresh code works on regular sign-in and earlier app sessions stay signed out. Record outcomes only. Have the operator retire the test account after the rehearsal.

The [PostgreSQL test](../../deploy/beanstalk/cognito-staff.test.mjs) exercises the application side with synthetic claims. The [local phone simulation](#local-phone-demo-december-2) separately exercises replacement. Neither result verifies real Cognito recovery.

## Local phone demo, December 2

**Earlier result, superseded above.** AWS originally denied pool creation. The following provider simulation remains available independently of the real staging pool.

For a local trial, start the [demo server](../../deploy/beanstalk/demo/local.mjs) from the repository root. The demo uses the PR's login page, callback, signed-token verification, session guard and two staff migrations. A simulated provider and a disposable PostgreSQL database run on this Mac. The demo directory is outside the Beanstalk package allowlist.

```sh
npm --prefix deploy/beanstalk ci
npm --prefix deploy/beanstalk/demo ci
npm --prefix prototype ci
npm --prefix prototype run build
npm --prefix deploy/beanstalk/demo start
```

1. Open [local staff sign-in](http://localhost:4189/#/login) in Chrome on the Mac and choose **Set up authenticator**. Scan the QR with an authenticator, choose a test-only password, enter the six digits and save the one-time recovery key. Continue to the staff dashboard.
2. Sign out. Choose **Continue to staff sign-in** and use your demo password and a fresh code. If the digits still match your last code, wait for them to change.
3. Sign out again, choose **Continue to staff sign-in**, then **Lost your phone?** Enter the password and recovery key, scan the replacement QR and confirm the new code. Save the new key. Completing replacement revokes prior local sessions. In staging, an authorized identity administrator handles recovery. The demo key simulates that approval.
4. Stopping the process clears the synthetic account, QR enrollment, recovery key and sessions. Remove the demo entries from the phone after testing. Restarting creates a fresh demo.

Run `python3 deploy/beanstalk/demo/verify.py` with Python Playwright, Chromium, NumPy and OpenCV to exercise a separate instance. It decodes each QR in memory and computes the digits independently. This simulation runs independently of the physical phone check above.

## Staff travel and weak coverage

**Daniel's priority, December 2.** Make sign-in easy for US employees traveling to the Solomon Islands. Daniel proposed US-only MFA. The course brief says MFA for staff, which covers anyone with staff access. Confirm which field workers need that access before narrowing the policy. Employee location can change during travel. [Course brief](https://intex.schuetzler.net/projects/intex-f26)

**Proposed experience.** Enroll a user-verified passkey on each employee's everyday device before travel. A fingerprint, face scan or device PIN can complete sign-in without typing a code. Keep password plus an authenticator app available for a replacement or shared device. Codes work in airplane mode once enrolled. SMS relies on delivery to the employee's number, which can be unreliable while roaming. [Passkeys](https://developers.google.com/identity/passkeys) · [Offline code generation](https://support.google.com/accounts/answer/1066447)

Both methods need connectivity for a new website session. For a complete outage, plan for an enrolled device to unlock authorized local field work, queue entries and reauthenticate for sync when needed. This is a design proposal. Verify total sign-in bytes and time on a slow connection before claiming a bandwidth winner. [WebAuthn challenges](https://www.w3.org/TR/webauthn-3/) · [Offline acceptance](../prd-readable.md)

Cognito supports user-verified passkeys as MFA with the appropriate pool settings. The current callback specifically requires password plus TOTP. A passkey rollout needs its own verified assurance policy, device tests and recovery rehearsal. [AWS MFA settings](https://docs.aws.amazon.com/cognito/latest/developerguide/user-pool-settings-mfa.html) · [Signed authentication levels](https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-step-up-authentication.html)

## Passkey feasibility, December 2

**Assistant proposal.** Add one **Sign in with a passkey** button. Staff can enroll on the device they travel with and use its usual Face ID, fingerprint or PIN prompt. Same-device use needs no QR code, SMS delivery or separate code. A different device may offer a QR handoff. The device chooses the verification method and keeps the biometric or PIN private. A passkey may sync through the employee's platform. A new website session still requires a connection. [Google passkeys](https://developers.google.com/identity/passkeys) · [Apple passkeys](https://developer.apple.com/passkeys/) · [WebAuthn](https://www.w3.org/TR/webauthn-3/)

**Verified result.** In an isolated local test, Chromium 147's virtual platform authenticator registered a discoverable passkey and signed in without a username. The browser used native WebAuthn. Node 26 used the MIT-licensed [SimpleWebAuthn server library](https://simplewebauthn.dev/docs/packages/server) 14.1.0 and verified the registration and sign-in, including user verification at both steps. The two sign-in JSON payloads measured 146 and 636 bytes before HTTP, TLS, page assets and session setup. This fixture used synthetic data and a mocked local page. It leaves real-device prompts, recovery, full-page traffic and staff integration untested.

**Implementation estimate.** Allow roughly a day for a local app prototype and several days for integration and recovery testing, subject to review and device access. No paid identity provider is required. Start locally with the existing Node server and PostgreSQL staff accounts. Keep a single authority for production enrollment, recovery and revocation.

1. Require a verified staff invitation or recently completed MFA to register a device. Offer a second passkey or password plus authenticator as backup before travel. Verify identity before replacing lost factors, revoke old sessions and record the change.
2. Use short-lived, single-use challenges tied to the browser and enrollment account. Store each credential's public key, ID, counter and staff association. Require user verification and validate the challenge, origin, relying party ID and signature on the server. Recheck account status and roles before issuing the existing session. Keep password-only sign-in disabled when MFA is required. [Server verification](https://developers.google.com/identity/passkeys/developer-guides/server-authentication)
3. Test on iPhone, Android and laptops over HTTPS. Plan enrollment on the final domain because localhost credentials are scoped to localhost. Exercise loss and replacement, recovery, sign-out, role changes and weak coverage.

**Managed option.** If the team keeps Cognito, prefer its built-in verified passkeys for that deployment to avoid maintaining two enrollment systems. AWS supports this through `MULTI_FACTOR_WITH_USER_VERIFICATION`. The [current callback](../../deploy/beanstalk/cognito-staff.mjs) requests level 4 and checks for password, OTP and MFA. A passkey alone returns level 3, which also covers other methods. Require explicit evidence of the permitted method and verified pool settings before accepting that path. Simply lowering the level would admit other flows. [AWS assurance levels](https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-step-up-authentication.html) · [AWS MFA settings](https://docs.aws.amazon.com/cognito/latest/developerguide/user-pool-settings-mfa.html)

## Current implementation

**In Cognito mode**, every Admin, Editor and Viewer must enter an individual staff password and a six-digit authenticator code before receiving a staff session. The [December 3 release](../handoffs/2026-12-03-staff-mfa-release.md) kept production in password mode. Codes work on a phone without cellular service. The website needs a connection to sign in. [Cognito TOTP](https://docs.aws.amazon.com/cognito/latest/developerguide/user-pool-settings-mfa-totp.html) · [Google Authenticator](https://support.google.com/accounts/answer/1066447)

## Assignment and current state

The course brief calls for secure staff login with MFA, lists Admin, Editor and Viewer, and requires HTTPS, role-based access, an audit log and a short threat model. It encourages AI assistance and leaves the factor and vendor to the team. Public donors and volunteers have no staff-MFA requirement in the brief. PRD ADM01 calls for exercising MFA and enforcing roles on server requests. The GitHub repository is where the team builds and reviews this feature. Staff use the SR&C website to sign in. [Original assignment, Admin site and Technical, security, and handoff](https://intex.schuetzler.net/projects/intex-f26) · [Team PRD](../prd-readable.md)

Seth's PR introduced the Cognito callback and shared cookie sessions. This integration reconciles that work with the current Beanstalk app, staff database schema, employee directory, field routes and login page. The corresponding backlog entries are PBI-035 and PBI-036, both assigned to Seth. [Original MFA PR](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/18) · [Team backlog](../backlog/assignment-state.json)

Before Seth provisioned staging on December 2, 2026, the project's AWS connection returned zero Cognito user pools in the deployment region, `us-west-1`. The deployed site's signed-out session endpoint returned only `{"authenticated":false}`, the password-mode response. The local app has since passed first and repeat sign-in with a real staging identity. The recovery Viewer also completed replacement setup. The Viewer then signed out and returned with a new code from the replacement. [Production session endpoint](https://solomonriseandcare.1-06.is404.net/api/v1/session)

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
4. **Deployment owner.** Set the following server values on staging. The [mandatory MFA revision](../handoffs/2026-12-03-in-app-staff-mfa.md#required-mfa-for-every-staff-sign-in) supersedes the earlier optional rollout. All serving instances for an MFA origin must enforce the same mode.

| Server variable | Value |
| --- | --- |
| `STAFF_AUTH_MODE` | Use `cognito-app` for in-page MFA and Admin invitations. The earlier `cognito` mode uses Managed Login. Missing settings or `password` leave staff access closed. |
| `APP_ORIGIN` | Exact HTTPS application origin with no trailing slash |
| `STAFF_COGNITO_DOMAIN` | Exact Cognito Managed Login origin with no trailing slash |
| `STAFF_COGNITO_POOL_ID`, `STAFF_COGNITO_CLIENT_ID` | Dedicated staff pool and client identifiers |
| `STAFF_COGNITO_CLIENT_SECRET` | Server-side secret reference resolved by Beanstalk |

5. **Staff tester.** Open the staff login, choose **Set up authenticator**, set the invited account's password and follow Cognito's authenticator setup. Scan the QR code, enter the six digits and finish sign-in. If initial onboarding issued a token without proof of both factors, the app asks for another sign-in. Sign out, open a fresh browser, and sign in again with the password and next code. Record only the role, outcome, build and date. [Cognito first sign-in behavior](https://docs.aws.amazon.com/cognito/latest/developerguide/user-pool-settings-mfa.html)
6. **Release owner.** Verify a correct code for each role, denial for an incorrect or abandoned challenge, a disabled or unlinked employee, and rejection of legacy password sessions. Verify the dashboard, a protected bookmark, logout, a Viewer restriction and administrator-assisted recovery. After approval, switch the production fleet together. An authentication outage should keep the staff workspace closed. Returning to password-only mode would remove the assignment's MFA protection.

**Lost phone.** A second authorized administrator verifies the employee through the organization's existing identity-verification process. Disable staff access and revoke app sessions before resetting the factor in Cognito. Re-enable the account after the identity check, have the employee enroll the replacement device, and require a fresh MFA sign-in. Rehearse recovery with a disposable employee and an independently enrolled administrator so loss of the first admin's phone can be handled. A Cognito-side reset alone does not revoke the app's own sessions.

## What the code verifies

The backend starts returning sign-in at `/auth/login` with an explicit level 4 request. First-time setup at `/auth/enroll` lets the required-MFA pool register a factor first. Both routes exchange the code at `/auth/callback` using PKCE, a browser-bound, one-use state and a nonce. Before issuing a Secure, HttpOnly cookie it verifies the signed ID token's issuer, audience, use, expiry, nonce, fresh authentication time and password-plus-TOTP assurance. The app checks the linked, active database account and its current role on each request. Staff identity mappings are writable only by the operator. [OAuth routes](../../deploy/beanstalk/cognito-staff.mjs) · [Session guard](../../deploy/beanstalk/auth.mjs)

Fourteen backend tests passed locally across the existing password/session suite and the PostgreSQL CRUD, field and Cognito suites. The MFA tests used a synthetic signing key, real PostgreSQL and the restricted runtime role. Both frontend builds and the Chromium mobile-viewport test passed. That browser test uses synthetic session responses to exercise retry, provider navigation, callback messages, protected bookmarks and the managed staff directory. [Database and callback tests](../../deploy/beanstalk/cognito-staff.test.mjs) · [Browser test](../../prototype/verification/staff-mfa-browser.py)

Run the repository's PostgreSQL CI job for the backend. For the browser check, build the frontend and run `python3 prototype/verification/staff-mfa-browser.py` from the repository root with Python Playwright and Chromium installed.
