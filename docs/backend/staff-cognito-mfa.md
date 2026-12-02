# Staff sign-in with Cognito

Use the existing employee login page and [TypeScript auth client](../../prototype/src/data/authApi.ts). In Cognito mode the browser visits the same-origin `/auth/login` route, Cognito Managed Login collects the password and authenticator code, and the backend returns the browser to `/#/login`. The page calls `refreshSession()` to load the user. The browser sends an opaque Secure, HttpOnly cookie, and the existing client keeps the CSRF token in memory.

## Usage example for the login page

Reuse the current signed-in view and password form. In `Login.tsx`, add these imports from `../../data/authApi` and use the following branch before rendering the password form. The existing signed-in view can keep using `logout()`, which also clears the Cognito browser session in Cognito mode.

```tsx
import { useEffect, useSyncExternalStore } from 'react';
import {
  refreshSession, staffSignInError, staffSignInMethod,
  startStaffSignIn, subscribeAuth,
} from '../../data/authApi';

// Inside Login(), before any conditional return. Keep the existing session
// refresh effect if it already runs on mount.
const method = useSyncExternalStore(subscribeAuth, staffSignInMethod);
useEffect(() => { void refreshSession().catch(() => {}); }, []);

// After the existing signed-in view, before the password form.
// If the session request failed, show a retry state instead of a password form.
if (method === 'cognito') {
  const error = staffSignInError();
  return (
    <div className="login-page">
      <h1 tabIndex={-1}>Employee log in</h1>
      <div className="login-card">
        {error && <p role="alert">{error}</p>}
        <button className="login-submit" type="button" onClick={startStaffSignIn}>
          Continue to staff sign-in
        </button>
      </div>
    </div>
  );
}
```

Use `sessionChecked()` to distinguish the initial loading state. A successful session response with no `signInMethod` is the existing password mode. In Cognito mode the callback returns a small error code in the hash on failure. The client converts recognized codes to display text. `startStaffSignIn()` uses full browser navigation so the session cookie and OAuth redirects work on the app’s HTTPS origin.

## Beanstalk configuration and rollout

1. Use a dedicated invite-only Cognito staff pool with local Cognito users, username/password sign-in, self-registration disabled, and required software-token TOTP as the sole MFA method. Use Managed Login with an Essentials or Plus plan and confirm that the pool supports signed ACR/AMR claims. Keep the default level 4 identifier. The backend rejects callbacks without signed level 4 and password plus TOTP methods, including first-time setup tokens. AWS is rolling out these claims, so verify them in your pool before switching the app. [AWS assurance documentation](https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-step-up-authentication.html)
2. Configure a confidential app client with the authorization-code grant, the `openid` scope, and exact URLs `https://<app-host>/auth/callback` for callbacks and `https://<app-host>/` for sign-out. Use a Cognito-provided domain. Keep the frontend and API on the same HTTPS origin, forward the original Host through the proxy, and restrict direct access to the application listener so only the trusted proxy can supply forwarded headers. Callback query strings contain short-lived authorization codes. Keep them out of request and proxy logs where supported and restrict access to any infrastructure logs.
3. Apply [001](../../deploy/beanstalk/sql/001_staff_accounts.sql) and [002](../../deploy/beanstalk/sql/002_staff_cognito.sql) in that order as the database migration owner. Using a trusted operator account, link each verified Cognito user's immutable `sub` and pool issuer to their existing `staff_account.id` in `staff_cognito_identity`. Confirm at least one active linked Admin before cutover. Use the issuer `https://cognito-idp.<region>.amazonaws.com/<pool-id>`. The runtime role can read identity mappings. Account onboarding and password reset move to the Cognito operator, while the application continues to enforce its database roles and active status. Have the Employees page hide password creation/reset controls in Cognito mode.
4. Configure the server values below in a staging environment. Deliver the client secret through a server-side secret reference. Ship the login-page wiring before switching modes. Verify first enrollment and repeat sign-in with a real test staff user, plus rejection of password-only access, an unlinked user, and logout. Existing local-password sessions are rejected in Cognito mode. Switch all serving instances together or use a separate environment and cut over traffic after testing. Confirm the old password endpoint rejects sign-in across the entire fleet.

| Server variable | Value |
| --- | --- |
| `STAFF_AUTH_MODE` | `cognito` to require staff MFA. Unset or `password` retains the existing app flow during rollout. |
| `APP_ORIGIN` | Exact HTTPS application origin with no trailing slash |
| `STAFF_COGNITO_DOMAIN` | Exact Cognito Managed Login origin with no trailing slash |
| `STAFF_COGNITO_POOL_ID` | Dedicated staff user pool ID |
| `STAFF_COGNITO_CLIENT_ID` | Confidential app client ID |
| `STAFF_COGNITO_CLIENT_SECRET` | Server-side app client secret |

If a staff user loses their authenticator or is suspended, disable the app account or revoke its app sessions as part of the operator procedure. Account access is checked from PostgreSQL on each authenticated request. Cognito-side account changes alone do not revoke an existing application cookie.

Rolling back to password mode restores the old authentication policy. Treat that as a deliberate security decision and revoke existing staff sessions before switching. The additive migration can stay in place for either mode.

## API summary

| Action | Endpoint | Result |
| --- | --- | --- |
| Start staff sign-in | `GET /auth/login` | Redirect to Cognito with state, nonce and PKCE |
| Finish staff sign-in | `GET /auth/callback` | Require a valid callback, verified MFA and an active linked staff account, set the session cookie, then redirect to the login page |
| Load staff session | `GET /api/v1/session` | Returns authenticated user and CSRF token, or `authenticated: false`. Cognito mode includes `signInMethod: "cognito"`. |
| Sign out | `POST /api/v1/session/logout` | Require same Origin and CSRF, revoke the database session, expire the cookie and return the Cognito sign-out URL to the client |
