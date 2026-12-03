/** Run a disposable staff site on this Mac. The Beanstalk bundle excludes this directory. */
import { createHash, generateKeyPairSync, randomBytes, sign } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { PGlite } from '@electric-sql/pglite';
import { CognitoJwtVerifier } from 'aws-jwt-verify';
import { createAuthRouter } from '../auth.mjs';
import { mountCognitoStaffRoutes } from '../cognito-staff.mjs';
import { checkStaffSetup } from '../database.mjs';
import { mountDemoProvider } from './provider.mjs';

const port = Number(process.env.DEMO_PORT || 4189);
const origin = `http://localhost:${port}`;
const root = new URL('../../../', import.meta.url);
const dist = new URL('prototype/dist/', root);
await readFile(new URL('index.html', dist));
const config = {
  origin, provider: origin, poolId: 'us-west-1_localfixture',
  issuer: 'https://cognito-idp.us-west-1.amazonaws.com/us-west-1_localfixture',
  clientId: 'localdemo', clientSecret: randomBytes(32).toString('hex'),
};

// Start with the same database name the real owner migration checks, entirely in RAM.
const bootstrap = new PGlite();
await bootstrap.exec('CREATE DATABASE intex');
const loadDataDir = await bootstrap.dumpDataDir('none');
await bootstrap.close();
const db = new PGlite({ database: 'intex', loadDataDir });
await db.exec('CREATE ROLE intex_app NOINHERIT');
for (const migration of ['001-install-staff-auth.sql', '002-install-staff-cognito.sql']) {
  await db.exec(await readFile(new URL('ops/database/' + migration, root), 'utf8'));
}
await db.query(`WITH employee AS (
  INSERT INTO staff_auth.staff_account (username, display_name, role, password_hash)
  VALUES ('DemoAdmin', 'Demo Administrator', 'Admin', '!') RETURNING id
) INSERT INTO staff_auth.staff_cognito_identity (issuer, subject, account_id)
  SELECT $1, 'local-demo-admin', id FROM employee`, [config.issuer]);
await db.exec('SET ROLE intex_app; SET search_path = pg_catalog, staff_auth');
const query = (sql, values) => db.query(sql, values);
if ((await checkStaffSetup(query, config.issuer)).state !== 'ready') throw new Error('Local staff setup failed.');

const app = express();
app.disable('x-powered-by');
app.use((req, res, next) => {
  if (req.get('host') !== `localhost:${port}`) return res.sendStatus(400);
  res.set({ 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY' });
  next();
});

// The verifier trusts a new test signing key for this process only. No provider data leaves localhost.
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const verifier = CognitoJwtVerifier.create({ userPoolId: config.poolId, tokenUse: 'id', clientId: config.clientId });
verifier.cacheJwks({ keys: [{ ...publicKey.export({ format: 'jwk' }), kid: 'local', alg: 'RS256', use: 'sig' }] });
const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
const grants = new Map();
const auth = createAuthRouter({ query, cognito: config });
mountDemoProvider(app, {
  origin,
  async revoke() {
    grants.clear();
    await query('DELETE FROM staff_session WHERE account_id = (SELECT id FROM staff_account WHERE username = $1)', ['DemoAdmin']);
  },
  finish(res, flow) {
    const code = randomBytes(32).toString('base64url');
    grants.set(code, { ...flow, expires: Date.now() + 60_000 });
    res.redirect(303, '/auth/callback?' + new URLSearchParams({ state: flow.state, code }));
  },
});
mountCognitoStaffRoutes(app, {
  config, query, verifier, issueSession: auth.issueCognitoSession,
  async fetchToken(_url, { body }) {
    const code = body.get('code');
    const grant = grants.get(code);
    grants.delete(code);
    const proof = createHash('sha256').update(body.get('code_verifier')).digest('base64url');
    if (!grant || grant.expires <= Date.now() || grant.challenge !== proof) return new Response(null, { status: 400 });
    const now = Math.floor(Date.now() / 1000);
    const claims = {
      iss: config.issuer, aud: config.clientId, sub: 'local-demo-admin', token_use: 'id',
      acr: 'urn:cognito:loa:4', amr: ['pwd', 'otp', 'mfa'], nonce: grant.nonce,
      auth_time: grant.authTime, iat: now, exp: now + 60,
    };
    const encoded = encode({ alg: 'RS256', kid: 'local' }) + '.' + encode(claims);
    const signature = sign('RSA-SHA256', Buffer.from(encoded), privateKey).toString('base64url');
    return Response.json({ id_token: encoded + '.' + signature });
  },
});
app.get('/logout', (_req, res) => res.redirect(303, '/#/login'));
app.use('/api/v1', auth);
app.use(express.static(fileURLToPath(dist)));
app.use((_error, _req, res, _next) => res.status(500).send('Local demo interrupted. Return to staff sign-in.'));
app.listen(port, '127.0.0.1', () => console.log(`Local staff demo ready at ${origin}/#/login`));
