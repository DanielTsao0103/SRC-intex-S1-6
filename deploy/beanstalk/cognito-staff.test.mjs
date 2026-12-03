import assert from 'node:assert/strict';
import { createHash, generateKeyPairSync, randomBytes, sign } from 'node:crypto';
import http from 'node:http';
import test from 'node:test';
import { CognitoJwtVerifier } from 'aws-jwt-verify';
import express from 'express';
import pg from 'pg';
import { checkStaffSetup, createDatabase } from './database.mjs';
import { registerField } from './field.mjs';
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
  assert.throws(() => readStaffAuthConfig({ STAFF_COGNITO_CLIENT_ID: 'partial' }));
  assert.throws(() => readStaffAuthConfig({ ...env, APP_ORIGIN: 'http://staff.example.test' }));
  assert.throws(() => readStaffAuthConfig({ ...env, STAFF_COGNITO_CLIENT_SECRET: '' }));
  assert.equal(readStaffAuthConfig(env).issuer, 'https://cognito-idp.us-west-1.amazonaws.com/us-west-1_pool');
});

test('staff OAuth callback enforces signed TOTP assurance and one-use state before issuing a cookie', async (t) => {
  const port = Number(process.env.INTEX_TEST_PGPORT);
  assert.ok(Number.isInteger(port) && port > 0, 'Use the disposable PostgreSQL fixture');
  const fixture = { host: '127.0.0.1', port, database: 'intex', options: '-c search_path=pg_catalog,staff_auth' };
  const owner = new pg.Pool({ ...fixture, user: 'postgres', password: 'intex_fixture_only' });
  const runtime = new pg.Pool({ ...fixture, user: 'intex_app', password: 'intex_ci_only' });
  const query = (sql, params) => runtime.query(sql, params);
  const config = readStaffAuthConfig(env);
  const { rows: [account] } = await owner.query(
    `INSERT INTO staff_account (username, role, password_hash) VALUES ('MFATestAdmin', 'Admin', '!') RETURNING id`);
  t.after(async () => {
    await owner.query('DELETE FROM staff_account WHERE id = $1', [account.id]);
    await Promise.all([owner.end(), runtime.end()]);
  });
  const link = 'INSERT INTO staff_cognito_identity (issuer, subject, account_id) VALUES ($1, $2, $3)';
  const identity = [config.issuer, 'staff-subject', account.id];
  assert.equal((await checkStaffSetup(query, config.issuer)).code, 'staff_mfa_admin_missing');
  await assert.rejects(query(link, identity), { code: '42501' });
  await owner.query(link, identity);
  assert.equal((await checkStaffSetup(query, config.issuer)).state, 'ready');
  const oldToken = randomBytes(32).toString('base64url');
  await query(`INSERT INTO staff_session (token_hash, account_id, csrf_token, expires_at)
    VALUES ($1, $2, 'legacy-csrf', now() + interval '1 hour')`,
  [createHash('sha256').update(oldToken).digest('hex'), account.id]);

  const {rows:[person]}=await query("INSERT INTO src_course.person(person_ref,full_name,created_at) VALUES(gen_random_uuid(),'Synthetic MFA field user',now()) RETURNING person_id");
  const {rows:[domain]}=await query("INSERT INTO src_course.account(person_id,auth_subject,login_email,created_at) VALUES($1,gen_random_uuid(),'mfa-field@example.invalid',now()) RETURNING account_id::text AS id",[person.person_id]);
  await query("INSERT INTO src_course.account_access_role(account_id,role_code,granted_at) VALUES($1,'admin',now())",[domain.id]);
  const app = express();
  app.set('trust proxy', 'loopback');
  const auth = createAuthRouter({ query, cognito: config, registerFeatures:(router,guards)=>registerField(router,guards,createDatabase(runtime),{enabled:true,accountMap:{[account.id]:domain.id},security:{sealKey:''}}) });
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const verifier = CognitoJwtVerifier.create({ userPoolId: config.poolId, tokenUse: 'id', clientId: config.clientId });
  verifier.cacheJwks({ keys: [{ ...publicKey.export({ format: 'jwk' }), kid: 'test-key', alg: 'RS256', use: 'sig' }] });
  let claims, challenge, exchanges = 0;
  mountCognitoStaffRoutes(app, { config, query, issueSession: auth.issueCognitoSession, enableEnrollment: true,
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
  const fetchApp = (path, { headers, method, body } = {}) => new Promise((resolve, reject) => {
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
    req.end(body);
  });
  const cookie = (response, name) => response.headers.getSetCookie().find(value => value.startsWith(`${name}=`));
  const hasSessionCookie = (response) => Boolean(cookie(response, '__Host-src_session'));
  async function begin(overrides = {}, start = '/auth/login') {
    const response = await fetchApp(start);
    assert.equal(response.status, 303);
    const authorize = new URL(response.headers.get('location'));
    assert.equal(authorize.searchParams.get('acr_values'), start === '/auth/enroll' ? null : 'urn:cognito:loa:4');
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

  for (const inadequate of [{ acr: undefined }, { amr: undefined }, { amr: ['pwd', 'sms', 'mfa'] },
    { identities: [{ providerName: 'External' }] }, { auth_time: 1 }]) {
    const response = await (await begin(inadequate)).complete();
    assert.equal(hasSessionCookie(response), false);
  }
  // First-time setup may finish with only password assurance. Require a new MFA login then.
  const setup = await begin({ acr: 'urn:cognito:loa:1', amr: ['pwd'] }, '/auth/enroll');
  const setupResult = await setup.complete();
  assert.equal(hasSessionCookie(setupResult), false);
  assert.equal(setupResult.headers.get('location'), '/#/login?staffAuth=mfa_required');
  assert.equal(hasSessionCookie(await (await begin({}, '/auth/enroll')).complete()), true);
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
  const fieldSecurity=await fetchApp('/api/v1/field/security',{headers:cookieHeader});assert.equal(fieldSecurity.status,200);assert.deepEqual(await fieldSecurity.json(),{staffId:String(account.id),actorId:domain.id,enrolled:true,verified:true,expiresAt:null,method:'staff-mfa'});
  assert.equal((await fetchApp('/api/v1/field/records/options',{headers:cookieHeader})).status,200,'Trusted Cognito MFA bootstraps the real field router without a local seal key');
  assert.equal((await fetchApp('/api/v1/field/security',{headers:{cookie:`__Host-src_session=${oldToken}`,'x-mfa-verified':'true'}})).status,401,'Headers cannot upgrade an unverified legacy session');

  await t.test('recovery suspends only the Viewer and re-enabling requires a fresh sign-in', async () => {
    const { rows: [viewer] } = await owner.query(
      "INSERT INTO staff_account (username, role, password_hash) VALUES ('RecoveryViewer', 'Viewer', '!') RETURNING id");
    try {
      const sub = 'recovery-viewer';
      await owner.query(link, [config.issuer, sub, viewer.id]);
      const loginViewer = async (start) => (await begin({ sub }, start)).complete();
      const viewerSessions = [];
      for (let i = 0; i < 2; i++) {
        const response = await loginViewer();
        viewerSessions.push({ cookie: cookie(response, '__Host-src_session').split(';')[0] });
      }
      const readSession = async (headers) => (await fetchApp('/api/v1/session', { headers })).json();
      const changeAccess = async (active) => {
        const response = await fetchApp('/api/v1/staff-accounts/' + viewer.id, {
          method: 'PATCH', body: JSON.stringify({ active }),
          headers: { ...cookieHeader, origin: config.origin, 'content-type': 'application/json', 'x-csrf-token': session.csrfToken },
        });
        assert.equal(response.status, 200);
        assert.equal((await response.json()).account.active, active);
      };
      for (const headers of viewerSessions) assert.equal((await readSession(headers)).user.role, 'Viewer');
      await changeAccess(false);
      for (const headers of viewerSessions) assert.equal((await readSession(headers)).authenticated, false);
      for (const path of ['/auth/login', '/auth/enroll']) assert.equal(hasSessionCookie(await loginViewer(path)), false);
      assert.equal((await readSession(cookieHeader)).user.role, 'Admin');
      await changeAccess(true);
      for (const headers of viewerSessions) assert.equal((await readSession(headers)).authenticated, false);
      const fresh = await loginViewer('/auth/enroll');
      const headers = { cookie: cookie(fresh, '__Host-src_session').split(';')[0] };
      assert.equal((await readSession(headers)).user.role, 'Viewer');
      assert.equal((await fetchApp('/api/v1/staff-accounts', { headers })).status, 403);
    } finally {
      await owner.query('DELETE FROM staff_account WHERE id = $1', [viewer.id]);
    }
  });
  for (const role of ['Editor', 'Viewer']) {
    await owner.query('UPDATE staff_account SET role = $1 WHERE id = $2', [role, account.id]);
    const approvedRole = await (await begin()).complete();
    const roleHeaders = { cookie: cookie(approvedRole, '__Host-src_session').split(';')[0] };
    const staff = await (await fetchApp('/api/v1/session', { headers: roleHeaders })).json();
    assert.equal(staff.user.role, role);
    assert.equal((await fetchApp('/api/v1/staff-accounts', { headers: roleHeaders })).status, 403);
  }
  await owner.query('UPDATE staff_account SET active = false WHERE id = $1', [account.id]);
  assert.equal(hasSessionCookie(await (await begin()).complete()), false);
  assert.equal((await (await fetchApp('/api/v1/session', { headers: cookieHeader })).json()).authenticated, false);
  await owner.query('UPDATE staff_account SET active = true WHERE id = $1', [account.id]);
  const signOut = (headers) => fetchApp('/api/v1/session/logout', { method: 'POST', headers: { ...cookieHeader, ...headers } });
  assert.equal((await signOut({ origin: config.origin })).status, 403);
  assert.equal((await signOut({ origin: 'https://other.example.test', 'x-csrf-token': session.csrfToken })).status, 403);
  const signedOut = await signOut({ origin: config.origin, 'x-csrf-token': session.csrfToken });
  assert.equal(signedOut.status, 200);
  assert.equal(new URL((await signedOut.json()).redirectTo).pathname, '/logout');
  assert.equal((await (await fetchApp('/api/v1/session', { headers: cookieHeader })).json()).authenticated, false);
});
