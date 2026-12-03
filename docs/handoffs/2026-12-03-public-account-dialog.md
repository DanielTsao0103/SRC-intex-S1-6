# Same-page account access

**Archived December 3.** Daniel chose [employee-only login](2026-12-03-logo-login.md). This earlier demonstration and its tests are retained as historical evidence. The current build has no public account service. The old preview address now opens the employee form.

**Confirmed direction from Daniel, December 3.** Public visitors should see email, password and Create an account. A manager invites employees. An invited employee can use Staff log in without first creating a public account. Sign-in, password changes and authenticator enrollment stay on the current page in the new flow. Only a successfully authenticated employee enters the staff workspace. The logo returns home.

**Team context.** Drew’s [overlapping profile decision](../decisions.md) allows a donor to represent an institution. A personal declaration never links a donation, verifies an affiliation, authorizes updates to an institution’s page or grants staff access. Guest inquiries and giving remain independent. Public authenticator setup reflects Daniel’s latest demo request. Coverage of specific staff groups remains a separate rollout decision.

## Try the local demo

Use the approved staging test subjects from the [in-app staff handoff](2026-12-03-in-app-staff-mfa.md). Build the prototype with the normal staff gate enabled, then run `node deploy/beanstalk/demo/staging.mjs --accounts --onboarding`. Use synthetic public details and a new demo password. The staff option communicates with staging Cognito. Public accounts stay in the local demo process.

1. Open the [homepage](http://accounts.localhost:4194/#/) or start a [donor inquiry](http://accounts.localhost:4194/#/inquiry?type=donor). Select Log in, then Create an account. Enter a test name, email and password. No email is sent.
2. Use the installation guide if needed. Scan the QR as a new demo entry, or use the time-based setup key on one phone. Enter the code. The account becomes active only after successful verification.
3. Choose any combination of donor, university and other organization. The names are private, unverified profile details. Edit the profile and close it to continue where you were. Reopen My profile, sign out and sign in again with a fresh code.
4. From the signed-out dialog, Staff log in opens the employee form. An invited employee uses the username from their invitation. A protected admin bookmark always uses the employee gate.

## Evidence and limits

**Verified locally.** [Chromium test](https://github.com/DanielTsao0103/SRC-intex-S1-6/blob/4c729305f6487d81c60adcc412940ae53df2a888/deploy/beanstalk/demo/verify-accounts.py) exercised 320, 390, 768 and 1280 px widths, decoded a synthetic QR, compared the manual key, recovered from an expired code, completed enrollment, saved overlapping affiliations, edited the profile and restored it after sign-in and reload. The inquiry URL, text and opener focus survived the dialog. The staff session stayed signed out. The Admin, Editor and Viewer fixture and the four-width navigation regression passed separately. Automated phone simulation does not establish physical-device accessibility.

**Verified staging.** Cognito accepted the new employee invitation and reached password replacement. A readback still showed the initial password-change state without an enrolled authenticator. The [AWS default invitation](https://docs.aws.amazon.com/cdk/api/v2/python/aws_cdk.aws_cognito/UserInvitationConfig.html) ends its sentence with a period after the password. The proposed [staff template](../../ops/cognito/staff-production.json) places each value on its own line. No invitation text or authenticator material belongs in test output.

**Before production.** The [local public provider](https://github.com/DanielTsao0103/SRC-intex-S1-6/blob/4c729305f6487d81c60adcc412940ae53df2a888/deploy/beanstalk/demo/public-accounts.mjs) is excluded from the deployment package. Accounts disappear on restart. The live API does not advertise public registration. The team needs a separate public identity provider configuration with verified email, durable private profile storage, recovery and verification of organization authority. Decide the review workflow before any shared profile editing. Keep the staff pool invite-only and follow the AWS and database owner steps in the [staff handoff](2026-12-03-in-app-staff-mfa.md). The current draft does not change live data, provision accounts in production or activate MFA on the hosted site.
