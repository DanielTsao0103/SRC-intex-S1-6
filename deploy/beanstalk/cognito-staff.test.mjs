import assert from 'node:assert/strict';
import { createHash, generateKeyPairSync, randomBytes, sign } from 'node:crypto';
import { readFileSync } from 'node:fs';
import http from 'node:http';
import test from 'node:test';
import { CognitoJwtVerifier } from 'aws-jwt-verify';
import express from 'express';
import { createAuthRouter } from './auth.mjs';
import { mountCognitoStaffRoutes, readStaffAuthConfig } from './cognito-staff.mjs';

const env = {
  STAFF_AUTH_MODE: 'cognito', APP_ORIGIN: 'https://staff.example.test',
  STAFF_COGNITO_DOMAIN: 'https://staff-test.auth.us-west-1.amazoncognito.com',
  STAFF_COGNITO_POOL_ID: 'us-west-1_pool', STAFF_COGNITO_CLIENT_ID: 'testclient',
  STAFF_COGNITO_CLIENT_SECRET: 'synthetic-secret',
};

test('Cognito mode requires HTTPS and complete dedicated pool configuration', () => {
  assert.equal(readStaffAuthConfig({}), null);
  assert.throws(() => readStaffAuthConfig({ ...env, APP_ORIGIN: 'http://staff.example.test' }));
  assert.throws(() => readStaffAuthConfig({ ...env, STAFF_COGNITO_CLIENT_SECRET: '' }));
  assert.equal(readStaffAuthConfig(env).issuer, 'https://cognito-idp.us-west-1.amazonaws.com/us-west-1_pool');
});

test('staff OAuth callback enforces signed TOTP assurance and one-use state before issuing a cookie', async (t) => {
  const { PGlite } = await import(process.env.PGLITE_MODULE || '@electric-sql/pglite');
  const db = new PGlite();
  t.after(() => db.close());
  for (const migration of ['001_staff_accounts.sql', '002_staff_cognito.sql']) {
    await db.exec(readFileSync(new URL(`./sql/${migration}`, import.meta.url), 'utf8'));
  }
  const query = (sql, params) => db.query(sql, params);
  const config = readStaffAuthConfig(env);
  await query(`INSERT INTO staff_account (username, role, password_hash) VALUES ('TestAdmin', 'Admin', '!')`);
  await query('INSERT INTO staff_cognito_identity VALUES ($1, $2, 1)', [config.issuer, 'staff-subject']);
  const oldToken = randomBytes(32).toString('base64url');
  await query(`INSERT INTO staff_session (token_hash, account_id, csrf_token, expires_at)
    VALUES ($1, 1, 'legacy-csrf', now() + interval '1 hour')`,
  [createHash('sha256').update(oldToken).digest('hex')]);

  const app = express();
  app.set('trust proxy', 'loopback');
  const auth = createAuthRouter({ query, cognito: config });
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const verifier = CognitoJwtVerifier.create({ userPoolId: config.poolId, tokenUse: 'id', clientId: config.clientId });
  verifier.cacheJwks({ keys: [{ ...publicKey.export({ format: 'jwk' }), kid: 'test-key', alg: 'RS256', use: 'sig' }] });
  let claims, challenge, exchanges = 0;
  mountCognitoStaffRoutes(app, { config, query, issueSession: auth.issueCognitoSession,
    verifier,
    fetchToken: async (url, options) => {
      exchanges++;
      assert.equal(url.origin, config.provider);
      assert.equal(options.body.get('redirect_uri'), `${config.origin}/auth/callback`);
      assert.equal(createHash('sha256').update(options.body.get('code_verifier')).digest('base64url'), challenge);
      const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
      const payload = `${encode({ alg: 'RS256', kid: 'test-key' })}.${encode(claims)}`;
      const signature = sign('RSA-SHA256', Buffer.from(payload), privateKey).toString('base64url');
      return Response.json({ id_token: `${payload}.${signature}` });
    },
  });
  app.use('/api/v1', auth);
  const server = await new Promise(resolve => { const listener = app.listen(0, '127.0.0.1', () => resolve(listener)); });
  t.after(() => new Promise(resolve => server.close(resolve)));
  const fetchApp = (path, { headers, method } = {}) => new Promise((resolve, reject) => {
    const req = http.request({ hostname: '127.0.0.1', port: server.address().port, path, method,
      headers: { host: config.host, 'x-forwarded-proto': 'https', ...headers } }, (res) => {
      const chunks = [];
      const responseHeaders = new Headers();
      for (let i = 0; i < res.rawHeaders.length; i += 2) responseHeaders.append(res.rawHeaders[i], res.rawHeaders[i + 1]);
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => resolve(new Response(Buffer.concat(chunks), { status: res.statusCode, headers: responseHeaders })));
      res.on('error', reject);
    });
    req.on('error', reject);
    req.end();
  });
  const cookie = (response, name) => response.headers.getSetCookie().find(value => value.startsWith(`${name}=`));
  const hasSessionCookie = (response) => Boolean(cookie(response, '__Host-src_session'));
  async function begin(overrides = {}) {
    const response = await fetchApp('/auth/login');
    assert.equal(response.status, 303);
    const authorize = new URL(response.headers.get('location'));
    assert.equal(authorize.searchParams.get('acr_values'), 'urn:cognito:loa:4');
    challenge = authorize.searchParams.get('code_challenge');
    claims = { nonce: authorize.searchParams.get('nonce'), sub: 'staff-subject',
      iss: config.issuer, aud: config.clientId, token_use: 'id', exp: Math.floor(Date.now() / 1000) + 60,
      acr: 'urn:cognito:loa:4', amr: ['pwd', 'otp', 'mfa'], auth_time: Math.floor(Date.now() / 1000), ...overrides };
    const browserCookie = cookie(response, '__Host-src_staff_flow').split(';')[0];
    const path = `/auth/callback?code=one-use&state=${authorize.searchParams.get('state')}`;
    return { complete: (value = browserCookie) => fetchApp(path, { headers: { cookie: value } }) };
  }
  assert.equal((await fetchApp('/auth/login', { headers: { 'x-forwarded-proto': 'http' } })).status, 400);
  assert.equal((await fetchApp('/api/v1/session/login', { method: 'POST', headers: { origin: config.origin } })).status, 409);
  const legacy = await fetchApp('/api/v1/session', { headers: { cookie: `__Host-src_session=${oldToken}` } });
  assert.deepEqual(await legacy.json(), { authenticated: false, signInMethod: 'cognito' });

  const partial = await begin({ amr: ['pwd'], acr: 'urn:cognito:loa:1' });
  const denied = await partial.complete();
  assert.match(denied.headers.get('location'), /staffAuth=mfa_required$/);
  assert.equal(hasSessionCookie(denied), false);
  assert.equal(hasSessionCookie(await (await begin({ aud: 'other-client' })).complete()), false);
  assert.equal(hasSessionCookie(await (await begin({ nonce: 'wrong' })).complete()), false);
  assert.equal(hasSessionCookie(await (await begin({ sub: 'unlinked' })).complete()), false);

  const approved = await begin();
  const before = exchanges;
  assert.equal(hasSessionCookie(await approved.complete('')), false);
  assert.equal(exchanges, before);
  const [first, second] = await Promise.all([approved.complete(), approved.complete()]);
  assert.equal([first, second].filter(hasSessionCookie).length, 1);
  assert.equal(exchanges, before + 1);
  const sessionCookie = cookie(hasSessionCookie(first) ? first : second, '__Host-src_session');
  for (const flag of [/Secure/, /HttpOnly/, /SameSite=Lax/, /Path=\//]) assert.match(sessionCookie, flag);
  const cookieHeader = { cookie: sessionCookie.split(';')[0] };
  const session = await (await fetchApp('/api/v1/session', { headers: cookieHeader })).json();
  assert.equal(session.user.role, 'Admin');
  const signOut = (headers) => fetchApp('/api/v1/session/logout', { method: 'POST', headers: { ...cookieHeader, ...headers } });
  assert.equal((await signOut({ origin: config.origin })).status, 403);
  assert.equal((await signOut({ origin: 'https://other.example.test', 'x-csrf-token': session.csrfToken })).status, 403);
  const signedOut = await signOut({ origin: config.origin, 'x-csrf-token': session.csrfToken });
  assert.equal(signedOut.status, 200);
  assert.equal(new URL((await signedOut.json()).redirectTo).pathname, '/logout');
  assert.equal((await (await fetchApp('/api/v1/session', { headers: cookieHeader })).json()).authenticated, false);
});
