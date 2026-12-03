/** Isolated loopback staff apps for Managed Login and the in-app Cognito API. */
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createAuthRouter } from '../auth.mjs';
import { mountCognitoStaffRoutes } from '../cognito-staff.mjs';
import { createStaffChallenge } from '../cognito-in-app.mjs';
import { createDemoDatabase } from './demo-database.mjs';
import { registerPublicDemo } from './public-accounts.mjs';

// Keep this separate from both production configuration and the synthetic localhost provider.
const host = '127.0.0.1';
const accounts = process.argv.includes('--accounts');
const onboarding = process.argv.includes('--onboarding');
const inApp = accounts || onboarding || process.argv.includes('--in-app');
const port = accounts ? 4194 : onboarding ? 4193 : inApp ? 4192 : 4191;
// Cookies are host-specific, not port-specific. Isolate each disposable database.
const browserHost = accounts ? 'accounts.localhost' : onboarding ? 'onboarding.localhost' : inApp ? 'localhost' : host;
const origin = `http://${browserHost}:${port}`;
const poolId = 'us-west-1_m4bP8nAqx';
const config = {
  origin, poolId, inApp,
  issuer: `https://cognito-idp.us-west-1.amazonaws.com/${poolId}`,
  provider: 'https://src-staff-staging-m4bp8naqx.auth.us-west-1.amazoncognito.com',
  // The dedicated in-app client has no OAuth redirect or managed login configuration.
  clientId: inApp ? '5luendgc7oul51f2vejj0p00vf' : '3iqq4u9co6hqsnlqoom271gq5q',
};
const subject = process.env.STAGING_DEMO_SUB;
const recoverySubject = onboarding ? process.env.STAGING_ONBOARDING_SUB : process.env.STAGING_RECOVERY_SUB;
if (onboarding && !recoverySubject) throw new Error('The onboarding demo requires a separate invited Viewer.');
const subjectPattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
if (!subjectPattern.test(subject ?? '')) {
  throw new Error('Set STAGING_DEMO_SUB to the invited staging user’s immutable Cognito subject.');
}
if (recoverySubject !== undefined && (!subjectPattern.test(recoverySubject)
    || recoverySubject.toLowerCase() === subject.toLowerCase())) {
  throw new Error('The Viewer must identify a separate staging test user.');
}
const dist = new URL('../../../prototype/dist/', import.meta.url);
await readFile(new URL('index.html', dist));
const query = await createDemoDatabase(config.issuer, subject, recoverySubject, { onboarding });
const auth = createAuthRouter({ query, cognito: config,
  publicAccounts: accounts, registerFeatures: accounts ? registerPublicDemo : undefined,
  challenge: inApp ? createStaffChallenge({ config, query }) : null });
const app = express();
app.disable('x-powered-by');
app.use((req, res, next) => {
  if (req.get('host') !== new URL(origin).host) return res.sendStatus(400);
  res.set({ 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY' });
  next();
});

if (!inApp) mountCognitoStaffRoutes(app, {
  config, query, issueSession: auth.issueCognitoSession, enableEnrollment: true,
  // This client has no secret. Send the OAuth client ID and the original one-use PKCE proof.
  // Keep the production callback's signature, nonce, freshness, MFA and staff mapping checks.
  fetchToken(url, { body, signal }) {
    if (url.href !== config.provider + '/oauth2/token' || !body.get('code_verifier')) {
      throw new Error('Invalid staging token exchange.');
    }
    body.set('client_id', config.clientId);
    return fetch(url, { method: 'POST', redirect: 'error', signal, body });
  },
});
app.use('/api/v1', auth);
app.use(express.static(fileURLToPath(dist)));
app.use((_error, _req, res, _next) => res.status(500).send('Staging demo unavailable. Return to staff sign-in.'));
app.listen(port, host, () => console.log(inApp ? `Employee log in: ${origin}/#/login` : `First-time setup: ${origin}/auth/enroll   Sign in: ${origin}/auth/login`));
