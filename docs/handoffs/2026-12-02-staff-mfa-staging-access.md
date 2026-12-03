# SR&C staff MFA staging access

## Request to send to the AWS administrator

Please set up a dedicated Cognito Essentials user pool for SR&C staff staging in `us-west-1` in the INTEX account. Our `Intex-AppDeployer` role was denied `cognito-idp:CreateUserPool`. We need invite-only accounts, passwords and required authenticator-app codes (TOTP), a Cognito domain, Managed Login v2 and a confidential app client. Please keep the client secret in staging secret storage and share only the pool ID, client ID, login domain and secret reference.

Please provide a separate HTTPS staging URL and isolated test database or coordinate those with the deployment owner. Keep the live `intex-web` environment unchanged. Please give the designated tester the [pool-scoped policy below](#staging-test-operator-policy) through a temporary staging role for enrollment and lost-phone recovery tests. If you run those steps with us, the tester needs no AWS administrative access.

## What the administrator sets up

**Verified state, December 2.** AWS Core confirmed the current role, zero Cognito pools and only the live Beanstalk environment in `us-west-1`. Pool creation was denied in the earlier attempt. The other actions below are required for the proposed workflow. They have not individually failed. The administrator can use existing privileges to perform setup without adding pool creation or production access to the deployment role.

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
