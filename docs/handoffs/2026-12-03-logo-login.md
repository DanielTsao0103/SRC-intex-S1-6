# Logo entry and in-page two-factor authentication

**Confirmed correction from Daniel, December 3.** Clicking the public SR&C logo opens Ivy’s dedicated login page. Subsequent sign-in steps stay on that page. This supersedes the [account dialog](2026-12-03-public-account-dialog.md). Public registration and manager-issued staff invitations remain separate. The login redesign changes neither public permissions nor the live authentication mode.

## Try it

Use the [combined local demo](http://accounts.localhost:4194/#/) with synthetic details. Start it with the [existing local account instructions](2026-12-03-public-account-dialog.md#try-the-local-demo) for the server and follow the steps here for the current UI.

1. Select the SR&C logo. The [login page](http://accounts.localhost:4194/#/login) has Back to home, email, password, Show and Log in. Work With Us stays in its original navigation position.
2. Choose Create an account and enter a test name, email and new demo password. The same card presents the authenticator guide, QR code, manual setup option and six-digit verification. After verification, save any relevant personal interests or affiliations. Back to home returns to the site. Click the logo again to reopen the profile.
3. Choose Staff log in for a manager-issued username and password. First-time employees replace the temporary password and enroll their own authenticator. Returning employees enter a fresh code. The workspace opens after successful sign-in. Staff bookmarks still enforce the employee gate.

## Verification

**Verified result.** The reference is Ivy’s [logo navigation](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/754c1dc) and [password toggle](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/520f160). Compared the built login page against a separate build at `520f160` in Chromium. At both 390 and 1280 px, the heading, form, first input, Show button and submit button matched in rounded position, dimensions, font size, corner radius and background color. The public heading, email label, registration and staff links differ from the original employee-only copy. Those additional actions change the card height.

The [public browser test](../../deploy/beanstalk/demo/verify-accounts.py) checks the logo on Home and About, the absence of a login dialog, the original navigation action, password visibility, registration, code retry, profile editing, sign-out, returning login and separate staff access. [Staff checks](../../prototype/verification/staff-mfa-browser.py) cover the in-app steps with simulated challenges. Independent local tests covered the three staff roles, QR pairing and recovery, and the existing Our work menu. The menu keeps its own dialog.

**Limits.** Public demo accounts disappear on server restart. Durable public identity, email verification, recovery and organizational approval are still pending. The real returning staff sign-in passed earlier. First-time staff phone enrollment on the new in-app flow, production provisioning and verified employee links remain open in the [staff handoff](2026-12-03-in-app-staff-mfa.md). No rollout or production setting changed.
