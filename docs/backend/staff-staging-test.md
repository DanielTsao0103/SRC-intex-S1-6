# Test staff sign-in and lost-phone recovery on staging

Use the dedicated [SR&C staging staff login](https://sr-4856c2ea325748f9887b7ecc80cbcce2.ecs.us-west-1.on.aws/#/login). It uses Cognito pool `us-west-1_m4bP8nAqx` and synthetic staff records in a private staging database.

## Sign in with both demo accounts

1. Assume `Intex-AppDeployer` and select **US West (N. California)** in AWS. In Secrets Manager, open `intex/staging/staff-demo` and select **Retrieve secret value**. The keys are the usernames and the values are their one-time passwords.
2. Open the staging login in a regular browser window. Choose **Continue to staff sign-in** and sign in as `stage-admin`. Set a new password and scan the setup QR code with an authenticator app. Enter the six-digit code. If the site returns to Employee log in after enrollment, start sign-in again and enter a fresh code. Leave the Admin window open.
3. In a separate private browser window, repeat the process as `daniel-recovery`. Use a distinct name for this authenticator entry. Sign out, sign back in with a fresh code, and keep this session open for the recovery check.

## Simulate a lost phone

1. In the Admin browser window, open **Employees → Staff directory**. Find `daniel-recovery` and select **Disable**. Refresh the protected staff page in the recovery window and confirm the old app session is signed out.
2. Use an AWS CLI session authenticated as `Intex-AppDeployer`. Run these commands in order against the staging pool.

   ```sh
   aws cognito-idp admin-user-global-sign-out --user-pool-id us-west-1_m4bP8nAqx --username daniel-recovery --region us-west-1
   aws cognito-idp admin-disable-user --user-pool-id us-west-1_m4bP8nAqx --username daniel-recovery --region us-west-1
   aws cognito-idp admin-delete-software-token --user-pool-id us-west-1_m4bP8nAqx --username daniel-recovery --region us-west-1
   aws cognito-idp admin-enable-user --user-pool-id us-west-1_m4bP8nAqx --username daniel-recovery --region us-west-1
   ```

3. In the Admin browser window, select **Enable** for `daniel-recovery` in the staff directory.
4. Close every private window, then open a fresh one. Use `daniel-recovery` and the password set on first sign-in. Scan the new QR code with the replacement authenticator and enter a fresh code. After enrollment, sign out and sign in again. Verify a code from the old entry fails and a fresh code from the new entry opens the staff workspace.

The temporary IAM recovery grant expires on December 5, 2026 at 11:12 p.m. Arizona time (December 6 at 06:12:15 UTC). [AWS software-token removal](https://docs.aws.amazon.com/cognito-user-identity-pools/latest/APIReference/API_AdminDeleteSoftwareToken.html)

## Operator scope

The staging application uses ECS Express Mode, a confidential Cognito client with an exact staging callback, dedicated task execution roles, and a separate encrypted PostgreSQL instance in `us-west-1`. The migration task applies the existing schema before writing synthetic identity links. The application uses the limited `intex_app` login and the RDS TLS trust bundle. The task definition stores Secrets Manager references for the database password and OAuth client secret.

The infrastructure and demo data are dedicated to this test. Keep staging changes on `codex/staff-cognito-staging-app` for review with [the staff MFA PR](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/29).

The staging code joins main `6036a68` with Daniel's staff MFA integration at `efe277f`. The web image is `src-staff-staging:web-mfa-preview-02` and the database installer is `src-staff-staging:database-mfa-preview-03`. Cognito's required TOTP policy handles initial enrollment and replacement. The app checks signed, fresh password-plus-TOTP assurance before issuing a session.
