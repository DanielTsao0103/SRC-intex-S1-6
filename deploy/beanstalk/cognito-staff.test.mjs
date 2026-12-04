import assert from 'node:assert/strict';
import { createHash, generateKeyPairSync, randomBytes, sign } from 'node:crypto';
import http from 'node:http';
import test from 'node:test';
import { CognitoJwtVerifier } from 'aws-jwt-verify';
import express from 'express';
import pg from 'pg';
import { createStaffInvitation } from './staff-invitations.mjs';
import { actorId, checkStaffSetup, createDatabase } from './database.mjs';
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
  const {rows:[domain]}=await query("INSERT INTO src_course.account(person_id,auth_subject,login_email,created_at) VALUES($1,gen_random_uuid(),'mfa-field-' || gen_random_uuid()::text || '@example.invalid',now()) RETURNING account_id::text AS id",[person.person_id]);
  await query("INSERT INTO src_course.account_access_role(account_id,role_code,granted_at) VALUES($1,'admin',now())",[domain.id]);
  const app = express();
  app.set('trust proxy', 'loopback');
  const accountMap={[account.id]:domain.id};
  const auth = createAuthRouter({ query, cognito: config, registerFeatures:(router,guards)=>registerField(router,guards,createDatabase(runtime),{enabled:true,accountMap,security:{sealKey:''}}) });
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

  await t.test('staff MFA opens field review without a manual map or second enrollment',async()=>{
    const placeholder=await createDatabase(runtime).transaction(q=>actorId(q,{id:String(account.id),username:'MFATestAdmin'}));
    accountMap[account.id]=String(placeholder);
    const responses=await Promise.all([fetchApp('/api/v1/field/records/options',{headers:cookieHeader}),fetchApp('/api/v1/field/records/options',{headers:cookieHeader})]);
    for(const response of responses)assert.equal(response.status,200,await response.clone().text());
    const [one,two]=await Promise.all(responses.map(response=>response.json()));
    assert.equal(one.actorId,two.actorId,'Concurrent first access must reuse one stable staff identity');
    const {rows:[linked]}=await query('SELECT account_id::text AS id,disabled_at FROM src_course.account WHERE auth_subject=$1',['staff_auth:'+account.id]);
    assert.equal(one.actorId,linked.id);assert.equal(linked.disabled_at,null);
    delete accountMap[account.id];
    assert.equal((await (await fetchApp('/api/v1/field/records/options',{headers:cookieHeader})).json()).actorId,linked.id,'An absent legacy map uses the same initialized audit identity');
    assert.equal((await query('SELECT count(*)::int AS n FROM src_course.field_mfa_enrollment WHERE account_id=$1',[linked.id])).rows[0].n,0,'No field authenticator is enrolled');
    assert.equal((await query("SELECT count(*)::int AS n FROM src_course.audit_event WHERE actor_account_id=$1 AND action='field.staff.connected'",[linked.id])).rows[0].n,1);
    await owner.query("UPDATE staff_account SET role='Editor' WHERE id=$1",[account.id]);
    assert.equal((await fetchApp('/api/v1/field/records/options',{headers:cookieHeader})).status,200);
    assert.deepEqual((await query('SELECT role_code FROM src_course.account_access_role WHERE account_id=$1 ORDER BY role_code',[linked.id])).rows.map(row=>row.role_code),['editor']);
    await owner.query("UPDATE staff_account SET role='Viewer' WHERE id=$1",[account.id]);
    assert.equal((await fetchApp('/api/v1/field/records/options',{headers:cookieHeader})).status,403);
    await owner.query("UPDATE staff_account SET role='Admin' WHERE id=$1",[account.id]);
    await query('UPDATE src_course.account SET disabled_at=clock_timestamp() WHERE account_id=$1',[linked.id]);
    assert.equal((await fetchApp('/api/v1/field/records/options',{headers:cookieHeader})).status,403,'Explicitly disabled operational identity remains disabled');
    await query('DELETE FROM src_course.account_access_role WHERE account_id=$1',[linked.id]);
    assert.equal((await fetchApp('/api/v1/field/records/options',{headers:cookieHeader})).status,403,'Removing domain roles must not reactivate a disabled identity');
    accountMap[account.id]=domain.id;
  });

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

test('in-app Cognito uses one-time challenges and the existing mapped staff session', async t => {
  const { createStaffChallenge } = await import('./cognito-in-app.mjs');
  const port = Number(process.env.INTEX_TEST_PGPORT);
  assert.ok(Number.isInteger(port) && port > 0);
  const config = readStaffAuthConfig({ ...env, STAFF_AUTH_MODE: 'cognito-app', STAFF_COGNITO_DOMAIN: undefined });
  assert.equal(config.inApp, true);
  assert.throws(() => readStaffAuthConfig({ ...env, STAFF_AUTH_MODE: 'cognito-app', STAFF_COGNITO_CLIENT_SECRET: '' }));
  const fixture = { host: '127.0.0.1', port, database: 'intex', options: '-c search_path=pg_catalog,staff_auth' };
  const owner = new pg.Pool({ ...fixture, user: 'postgres', password: 'intex_fixture_only' });
  const runtime = new pg.Pool({ ...fixture, user: 'intex_app', password: 'intex_ci_only' });
  const query = (sql, params) => runtime.query(sql, params);
  const { rows: [account] } = await owner.query(
    "INSERT INTO staff_account (username, role, password_hash) VALUES ('DirectViewer', 'Viewer', '!') RETURNING id");
  t.after(async () => {
    await owner.query('DELETE FROM staff_account WHERE created_by=$1', [account.id]);
    await owner.query('DELETE FROM staff_account WHERE id=$1', [account.id]);
    await Promise.all([owner.end(), runtime.end()]);
  });
  await owner.query("INSERT INTO staff_cognito_identity (issuer,subject,account_id) VALUES ($1,'test-viewer',$2)", [config.issuer, account.id]);
  let time = Date.now();
  const answers = [];
  const client = { async send(command) {
    const { input } = command;
    const fields = input.AuthParameters ?? input.ChallengeResponses;
    if (fields) {
      assert.equal(fields.USERNAME, login.username);
      assert.ok(fields.SECRET_HASH);
      assert.equal(input.ClientId, config.clientId);
    }
    const [expected, reply, session] = answers.shift();
    assert.equal(input.AuthFlow ?? input.ChallengeName ?? command.constructor.name, expected);
    assert.equal(input.Session, session);
    if (reply instanceof Error) throw reply;
    return reply;
  } };
  const verifier = { async verify(idToken) {
    assert.equal(idToken, 'synthetic-token');
    return { sub: 'test-viewer', acr: 'urn:cognito:loa:4', amr: ['pwd','otp','mfa'], auth_time: Math.floor(time / 1000), ...overrides };
  } };
  let overrides = {};
  const app = express();
  app.set('trust proxy', 'loopback');
  const server = await new Promise(resolve => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = 'http://127.0.0.1:' + server.address().port;
  config.origin = base;
  const challenge = createStaffChallenge({ config, query, client, verifier, now: () => time });
  const invitations = [];
  const newSubject = '00000000-0000-4000-8000-000000000010';
  const inviteStaff = createStaffInvitation({ config, query, client: { async send(command) {
    invitations.push(command.input);
    return { User: { Username: command.input.Username, Enabled: true, UserStatus: 'FORCE_CHANGE_PASSWORD',
      Attributes: [{ Name: 'sub', Value: newSubject }] } };
  } } });
  const fieldDb=createDatabase(runtime);
  app.use('/api/v1', createAuthRouter({ query, cognito: config, challenge, inviteStaff,
    registerFeatures:(router,auth)=>registerField(router,auth,fieldDb,{enabled:true,accountMap:{}}) }));
  const fieldOptions=cookie=>fetch(base+'/api/v1/field/records/options',{headers:{cookie}});
  app.use('/unconfigured', createAuthRouter({ query }));
  const url = base + '/api/v1/session';
  const headers = { 'Content-Type': 'application/json', origin: base };
  const send = async (body, cookie = '') => {
    const res = await fetch(url + '/challenge', { method: 'POST', headers: { ...headers, cookie }, body: JSON.stringify(body) });
    const data = await res.json();
    assert.ok(!JSON.stringify(data).includes('synthetic-token'));
    const cookies = res.headers.getSetCookie();
    return { data, status: res.status, cookie: cookies.at(-1)?.split(';')[0] ?? '', cookies };
  };
  const answer = (prior, fields) => send({ step: prior.data.step, flow: prior.data.flow, ...fields }, prior.cookie);
  const login = { step: 'password', username: 'DirectViewer', password: 'fixture-password' };
  const complete = { AuthenticationResult: { IdToken: 'synthetic-token' } };
  const start = (name = 'SOFTWARE_TOKEN_MFA') => {
    answers.push(['USER_PASSWORD_AUTH', { ChallengeName: name, Session: 'session-A' }]);
    return send(login);
  };
  const code = { code: '012345' };
  const read = async cookie => (await fetch(url, { headers: { cookie } })).json();
  await t.test('invitation, private pairing and Viewer sign-in, then local sign-out', async () => {
    const first = await start('NEW_PASSWORD_REQUIRED');
    assert.equal(first.data.step, 'new-password');
    assert.match(first.cookies[0], /HttpOnly; Secure; SameSite=Strict/);
    answers.push(['NEW_PASSWORD_REQUIRED', { ChallengeName: 'MFA_SETUP', Session: 'session-B' }, 'session-A'],
      ['AssociateSoftwareTokenCommand', { SecretCode: 'ABCDEFGHIJKLMNOP', Session: 'session-C' }, 'session-B']);
    const pair = await answer(first, { newPassword: 'New-fixture-password1' });
    assert.equal(pair.data.step, 'setup');
    assert.match(pair.data.qr, /^data:image\/png;base64,/);
    assert.equal(pair.data.key, 'ABCDEFGHIJKLMNOP');
    assert.equal((await read(pair.cookie)).authenticated, false);
    answers.push(['VerifySoftwareTokenCommand', { Status: 'SUCCESS', Session: 'session-D' }, 'session-C'],
      ['MFA_SETUP', complete, 'session-D']);
    const signed = await answer(pair, code);
    assert.equal(signed.data.step, 'complete');
    const session = await read(signed.cookie);
    assert.equal(session.user.role, 'Viewer');
    assert.equal(session.signInMethod, 'cognito-app');
    assert.equal((await fieldOptions(signed.cookie)).status,403,'A Viewer cannot record field entries');
    const logout = await fetch(url + '/logout', { method: 'POST', headers: { ...headers, cookie: signed.cookie, 'x-csrf-token': session.csrfToken }, body: '{}' });
    assert.deepEqual(await logout.json(), { authenticated: false, signInMethod: 'cognito-app' });
    assert.equal((await read(signed.cookie)).authenticated, false);
  });
  await t.test('returning users can retry a mistyped code without repeating setup', async () => {
    const first = await start();
    assert.equal(first.data.step, 'code');
    answers.push(['SOFTWARE_TOKEN_MFA', Object.assign(new Error(), { name: 'CodeMismatchException' }), 'session-A']);
    const retry = await answer(first, code);
    assert.equal(retry.data.retry, true);
    assert.equal(retry.data.code, 'mfa_code_mismatch');
    assert.notEqual(retry.data.flow, first.data.flow);
    answers.push(['SOFTWARE_TOKEN_MFA', complete, 'session-A']);
    assert.equal((await answer(retry, code)).data.step, 'complete');
  });
  await t.test('an Admin invites another Admin who must enroll and then verify each new login', async () => {
    await owner.query("UPDATE staff_account SET role='Admin' WHERE id=$1", [account.id]);
    const prompt = await start();
    answers.push(['SOFTWARE_TOKEN_MFA', complete, 'session-A']);
    const manager = await answer(prompt, code);
    const actor = await read(manager.cookie);
    assert.equal(actor.canInviteStaff, true);
    const input = { username: 'InvitedAdmin', displayName: 'Fixture Admin', role: 'Admin', email: 'admin@example.invalid' };
    const invite = body => fetch(base + '/api/v1/staff-accounts', { method: 'POST', body: JSON.stringify(body),
      headers: { ...headers, cookie: manager.cookie, 'x-csrf-token': actor.csrfToken } });
    const created = await invite(input);
    assert.equal(created.status, 201);
    const { account: invited } = await created.json();
    assert.equal(invited.role, 'Admin');
    assert.equal(invited.lastLoginAt, null);
    const directory = await (await fetch(base + '/api/v1/staff-accounts', { headers: { cookie: manager.cookie } })).json();
    assert.equal(directory.accounts.find(row => row.id === invited.id).identityLinked, true);
    assert.equal((await invite({ ...input, username: 'Invalid', email: '' })).status, 422);
    assert.equal((await invite(input)).status, 409);
    assert.deepEqual(invitations, [{ UserPoolId: config.poolId, Username: input.username,
      DesiredDeliveryMediums: ['EMAIL'], UserAttributes: [{ Name: 'email', Value: input.email }] }]);

    // If the provider response cannot be linked, creation rolls back and requires reconciliation.
    const unresolved = await invite({ ...input, username: 'DuplicateSubject' });
    assert.equal((await unresolved.json()).code, 'invitation_unconfirmed');
    assert.equal((await query("SELECT FROM staff_account WHERE username='DuplicateSubject'")).rowCount, 0);
    login.username = input.username;
    overrides = { sub: newSubject };
    const first = await start('NEW_PASSWORD_REQUIRED');
    assert.equal(first.data.step, 'new-password');
    answers.push(['NEW_PASSWORD_REQUIRED', { ChallengeName: 'MFA_SETUP', Session: 'session-B' }, 'session-A'],
      ['AssociateSoftwareTokenCommand', { SecretCode: 'ABCDEFGHIJKLMNOP', Session: 'session-C' }, 'session-B']);
    const pair = await answer(first, { newPassword: 'New-fixture-password1' });
    assert.equal(pair.data.step, 'setup');
    assert.equal((await read(pair.cookie)).authenticated, false);
    assert.equal((await query('SELECT last_login_at FROM staff_account WHERE id=$1', [invited.id])).rows[0].last_login_at, null);
    answers.push(['VerifySoftwareTokenCommand', { Status: 'SUCCESS', Session: 'session-D' }, 'session-C'],
      ['MFA_SETUP', complete, 'session-D']);
    const enrolled = await answer(pair, code);
    const session = await read(enrolled.cookie);
    assert.equal(session.user.id, invited.id);
    assert.equal(session.user.role, 'Admin');
    await fetch(url + '/logout', { method: 'POST', headers: { ...headers, cookie: enrolled.cookie,
      'x-csrf-token': session.csrfToken }, body: '{}' });
    assert.equal((await read(enrolled.cookie)).authenticated, false);
    const again = await start();
    assert.equal(again.data.step, 'code');
    assert.equal((await read(again.cookie)).authenticated, false);
    answers.push(['SOFTWARE_TOKEN_MFA', complete, 'session-A']);
    const returned = await answer(again, code);
    assert.equal((await read(returned.cookie)).user.id, invited.id);
    const options=await fieldOptions(returned.cookie);
    assert.equal(options.status,200,'Returning employee MFA opens Field using the same admin session');
    assert.equal((await options.json()).staffId,invited.id);
    login.username = 'DirectViewer';
    overrides = {};
  });
  await t.test('without a configured MFA provider the staff service is unavailable', async () => {
    assert.equal(readStaffAuthConfig({ STAFF_AUTH_MODE: 'password' }), null);
    const unconfigured = base + '/unconfigured/session';
    const response = await fetch(unconfigured);
    assert.deepEqual(await response.json(), { authenticated: false, signInMethod: 'unavailable' });
    const result = await fetch(unconfigured + '/login', { method: 'POST', headers, body: JSON.stringify(login) });
    assert.equal(result.status, 409);
    assert.equal(result.headers.get('set-cookie'), null);
  });
  await t.test('cancel, expiry, missing signed proof and unlinked accounts do not open a session', async () => {
    const cancel = await start();
    assert.equal((await answer(cancel, { step: 'cancel' })).data.step, 'password');
    const expired = await start();
    time += 601000;
    assert.equal((await answer(expired, code)).data.code, 'restart');
    answers.push(['USER_PASSWORD_AUTH', complete]);
    assert.equal((await send(login)).data.code, 'restart');
    for (const [claims, reason] of [[{ amr: ['pwd'] }, 'mfa_required'], [{ sub: 'other' }, 'staff_access']]) {
      overrides = claims;
      const pending = await start();
      answers.push(['SOFTWARE_TOKEN_MFA', complete, 'session-A']);
      const result = await answer(pending, code);
      assert.equal(result.data.code, reason);
      assert.equal((await read(result.cookie)).authenticated, false);
    }
    assert.equal(answers.length, 0);
  });
});
