# Logo entry and in-page two-factor authentication

**Confirmed by Daniel, December 3.** The SR&C logo opens Ivy’s dedicated employee login page. This supersedes the [public account demo](2026-12-03-public-account-dialog.md). No email sign-in, public registration or account chooser. Administrators invite employees privately using work email. Donors and organizations can use the public site as guests.

## Try it

**December 3 header update.** The later [header change](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/b4f3c1e) moved staff entry to **SR&C log in**. The centered logo now goes home. This supersedes the entry gesture above. The employee-only form and authenticator steps are unchanged.

Build with the staff gate enabled. For the existing preview address, start the staging demo with the two approved test subjects described in the [staff handoff](2026-12-03-in-app-staff-mfa.md#returning-sign-in-on-december-3) and run `node deploy/beanstalk/demo/staging.mjs --accounts --onboarding`. The accounts flag retains the old hostname and port only.

1. Open the [preview](http://accounts.localhost:4194/#/) and select **SR&C log in**. The [employee page](http://accounts.localhost:4194/#/login) should show Username, Password, Show and Log in. Work With Us stays in the navigation.
2. Enter an invited test employee’s username and password. New employees replace their temporary password, follow the installation guide, scan the QR or enter the manual setup key and verify a code on this page.
3. Sign out and sign in again. Enter a fresh code to open the workspace. Use Back to home to leave the login page.

## Verification

The [staff browser test](../../prototype/verification/staff-mfa-browser.py) exercises the home link, employee sign-in link, employee-only form, in-page enrollment, retry and returning challenge with synthetic data, including an older server advertising public accounts. [Real phone enrollment](2026-12-03-in-app-staff-mfa.md#first-time-phone-result) predates the employee-only revision. See the [production check](2026-12-03-in-app-staff-mfa.md#employee-only-release-check) for release blockers.

## Earlier combined demo, superseded

**Verified result.** The reference is Ivy’s [logo navigation](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/754c1dc) and [password toggle](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/520f160). Compared the built login page against a separate build at `520f160` in Chromium. At both 390 and 1280 px, the heading, form, first input, Show button and submit button matched in rounded position, dimensions, font size, corner radius and background color. The public heading, email label, registration and staff links differ from the original employee-only copy. Those additional actions change the card height.

The [public browser test](https://github.com/DanielTsao0103/SRC-intex-S1-6/blob/4c729305f6487d81c60adcc412940ae53df2a888/deploy/beanstalk/demo/verify-accounts.py) checks the logo on Home and About, the absence of a login dialog, the original navigation action, password visibility, registration, code retry, profile editing, sign-out, returning login and separate staff access. [Staff checks](../../prototype/verification/staff-mfa-browser.py) cover the in-app steps with simulated challenges. Independent local tests covered the three staff roles, QR pairing and recovery, and the existing Our work menu. The menu keeps its own dialog.
