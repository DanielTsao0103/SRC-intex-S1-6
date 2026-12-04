import assert from 'node:assert/strict';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import http from 'node:http';
import test from 'node:test';
import express from 'express';
import pg from 'pg';
import { createAuthRouter } from './auth.mjs';
import { createDatabase, actorId } from './database.mjs';
import { createStaffAccountControls, createStaffIdentityDirectory } from './staff-accounts.mjs';
import { createStaffChallenge } from './cognito-in-app.mjs';

test('identity lookup checks the immutable subject and resets only a temporary password', async () => {
  const calls = [], subject = randomUUID();
  const directory = createStaffIdentityDirectory({ config: { poolId: 'us-west-1_test' }, client: {
    async send(command) {
      calls.push({ name: command.constructor.name, input: command.input });
      if (command.constructor.name === 'AdminGetUserCommand') return { Username: 'original.login', Enabled: true,
        UserAttributes: [{ Name: 'sub', Value: subject }, { Name: 'email', Value: 'employee@example.invalid' }],
        UserMFASettingList: ['SOFTWARE_TOKEN_MFA'] };
      return {};
    },
  } });
  assert.deepEqual(await directory.get(subject), { username: 'original.login', email: 'employee@example.invalid', enabled: true, mfaStatus: 'active' });
  await directory.setPassword(subject, 'Synthetic1234!');
  assert.deepEqual(calls.slice(-2).map(call => call.name), ['AdminUserGlobalSignOutCommand','AdminSetUserPasswordCommand']);
  assert.equal(calls.at(-1).input.Permanent, false);
  assert.equal(calls.at(-1).input.Username, 'original.login');
  await assert.rejects(directory.get(randomUUID()), /identity_mismatch/);
});

test('employee controls enforce roles, keep history, resolve renamed logins and retain MFA', async t => {
  const port = Number(process.env.INTEX_TEST_PGPORT);
  assert.ok(Number.isInteger(port) && port > 0, 'Use a disposable PostgreSQL port');
  const connection = { host: '127.0.0.1', port, database: 'intex', options: '-c search_path=pg_catalog,staff_auth' };
  const owner = new pg.Pool({ ...connection, user: 'postgres', password: 'intex_fixture_only' });
  const runtime = new pg.Pool({ ...connection, user: 'intex_app', password: 'intex_ci_only' });
  const database = createDatabase(runtime), suffix = randomBytes(4).toString('hex');
  const config = { origin: 'https://staff.example.test', host: 'staff.example.test', inApp: true,
    poolId: 'us-west-1_test', clientId: 'testclient', issuer: 'https://cognito-idp.us-west-1.amazonaws.com/us-west-1_' + suffix };
  const users = {}, info = new Map(), changedPasswords = [];
  let resetError = false, unavailable = false;
  for (const [name, role] of [['Admin','Admin'],['Backup','Admin'],['Editor','Editor'],['Viewer','Viewer'],['Employee','Editor'],['Unlinked','Viewer']]) {
    const { rows: [row] } = await owner.query(`INSERT INTO staff_account(username,display_name,role,password_hash)
      VALUES($1,$2,$3,'!') RETURNING *`, [name + suffix, name + ' sample', role]);
    const subject = randomUUID();
    if (name !== 'Unlinked') await owner.query('INSERT INTO staff_cognito_identity(issuer,subject,account_id) VALUES($1,$2,$3)', [config.issuer, subject, row.id]);
    info.set(subject, { username: row.username, email: name.toLowerCase() + '@example.invalid', enabled: true,
      mfaStatus: name === 'Employee' ? 'not_set_up' : 'active' });
    const token = randomBytes(32).toString('base64url'), csrf = randomBytes(24).toString('base64url');
    await owner.query(`INSERT INTO staff_session(token_hash,account_id,csrf_token,expires_at,cognito_issuer,cognito_subject)
      VALUES($1,$2,$3,now()+interval '1 hour',$4,$5)`, [createHash('sha256').update(token).digest('hex'), row.id, csrf, config.issuer, subject]);
    users[name] = { ...row, subject, token, csrf };
  }
  t.after(async () => { await Promise.all([owner.end(), runtime.end()]); });
  const directory = {
    async get(subject) { if (unavailable) throw new Error('provider_unavailable'); return info.get(subject); },
    async setPassword(subject, password) { if (resetError) throw new Error('unconfirmed'); changedPasswords.push({ subject, password }); },
  };
  const controls = createStaffAccountControls({ database, config, directory });
  const app = express(); app.set('trust proxy', 'loopback');
  app.use('/api/v1', createAuthRouter({ query: database.query, cognito: config, staffAccounts: controls }));
  const server = await new Promise(resolve => { const server = app.listen(0, '127.0.0.1', () => resolve(server)); });
  t.after(() => new Promise(resolve => server.close(resolve)));
  async function request(method, path, user = users.Admin, body, csrf = true) {
    return new Promise((resolve, reject) => {
      const req = http.request({ hostname: '127.0.0.1', port: server.address().port, path: '/api/v1' + path, method,
        headers: { host: config.host, 'x-forwarded-proto': 'https', origin: config.origin,
          'content-type': 'application/json', ...(user && { cookie: '__Host-src_session=' + user.token }),
          ...(body !== undefined && { 'content-length': Buffer.byteLength(JSON.stringify(body)) }),
          ...(user && csrf && { 'x-csrf-token': user.csrf }) } }, res => {
        const chunks = []; res.on('data', chunk => chunks.push(chunk));
        res.on('end', () => resolve({ status: res.statusCode, json: JSON.parse(Buffer.concat(chunks).toString()) }));
      });
      req.on('error', reject); req.end(body === undefined ? undefined : JSON.stringify(body));
    });
  }
  const path = '/staff-accounts/' + users.Employee.id;
  await t.test('directory shows provider email and actual enrollment, and remains usable on provider failure', async () => {
    assert.equal((await request('GET', '/staff-accounts', null)).status, 401);
    for (const name of ['Editor','Viewer']) assert.equal((await request('GET', '/staff-accounts', users[name])).status, 403);
    const list = (await request('GET', '/staff-accounts')).json.accounts;
    assert.equal(list.find(row => row.id === String(users.Admin.id)).mfaStatus, 'active');
    assert.equal(list.find(row => row.id === String(users.Employee.id)).mfaStatus, 'not_set_up');
    assert.equal(list.find(row => row.id === String(users.Employee.id)).email, 'employee@example.invalid');
    assert.equal(list.find(row => row.id === String(users.Unlinked.id)).mfaStatus, 'not_linked');
    unavailable = true;
    assert.equal((await request('GET', '/staff-accounts')).json.accounts.find(row => row.id === String(users.Admin.id)).mfaStatus, 'unknown');
    unavailable = false;
    assert.ok(!JSON.stringify(list).includes('password_hash'));
  });
  let domainId, inquiryId;
  await t.test('renaming retains the account, provider identity and interaction records', async () => {
    domainId = await database.transaction(query => actorId(query, { id: String(users.Employee.id), username: users.Employee.username, displayName: 'Historical actor' }));
    const { rows: [person] } = await runtime.query("INSERT INTO src_course.person(person_ref,full_name,created_at) VALUES($1,'Synthetic submitter',now()) RETURNING person_id", [randomUUID()]);
    const { rows: [inquiry] } = await runtime.query(`INSERT INTO src_course.inquiry(inquiry_ref,submitter_person_id,owner_account_id,created_at)
      VALUES($1,$2,$3,now()) RETURNING inquiry_id`, ['staff-history-' + suffix, person.person_id, domainId]);
    inquiryId = inquiry.inquiry_id;
    await runtime.query(`INSERT INTO src_course.audit_event(event_ref,actor_account_id,action,object_type,object_ref,occurred_at,summary)
      VALUES($1,$2,'review','inquiry',$3,now(),'Synthetic prior interaction')`, ['staff-history-' + suffix, domainId, String(inquiryId)]);
    assert.equal((await request('PATCH', path, users.Editor, { username: 'new' + suffix })).status, 403);
    assert.equal((await request('PATCH', path, users.Admin, { username: 'new' + suffix }, false)).status, 403);
    assert.equal((await request('PATCH', path, users.Admin, { username: users.Admin.username })).status, 409);
    assert.equal((await request('PATCH', path, users.Admin, { username: 'bad username' })).status, 422);
    const updated = await request('PATCH', path, users.Admin, { username: 'new' + suffix, displayName: 'Updated sample' });
    assert.equal(updated.status, 200);
    assert.equal(updated.json.account.id, String(users.Employee.id));
    assert.equal((await request('GET', '/session', users.Employee)).json.authenticated, false);
    assert.equal(await controls.resolveUsername(users.Employee.username), null);
    assert.equal(await controls.resolveUsername('NEW' + suffix), users.Employee.username);
    const writes = [];
    const challenge = createStaffChallenge({ config, query: database.query, resolveUsername: controls.resolveUsername,
      client: { async send(command) { writes.push(command.input); return { ChallengeName: 'SOFTWARE_TOKEN_MFA', Session: 'provider-session' }; } }, verifier: {} });
    const response = { set() {}, status() { return this; }, json(value) { this.body = value; return this; }, cookie() {} };
    await challenge({ body: { step: 'password', username: 'new' + suffix, password: 'Synthetic1234!' } }, response, () => {});
    assert.equal(writes[0].AuthParameters.USERNAME, users.Employee.username);
    assert.equal(response.body.step, 'code', 'A renamed account still requires the authenticator challenge');
  });
  await t.test('password resets sign out staff, never persist plaintext and report uncertain outcomes', async () => {
    assert.equal((await request('POST', path + '/password', users.Admin, { password: 'short' })).status, 422);
    assert.equal((await request('POST', path + '/password', users.Editor, { password: 'Synthetic1234!' })).status, 403);
    assert.equal((await request('POST', '/staff-accounts/' + users.Unlinked.id + '/password', users.Admin, { password: 'Synthetic1234!' })).status, 409);
    assert.equal((await request('POST', path + '/password', users.Admin, { password: 'Synthetic1234!' })).status, 200);
    assert.equal(changedPasswords.at(-1).subject, users.Employee.subject);
    resetError = true;
    assert.equal((await request('POST', path + '/password', users.Admin, { password: 'Synthetic1234!' })).json.code, 'password_unconfirmed');
    resetError = false;
    const events = await runtime.query('SELECT action,details FROM staff_auth.staff_account_event WHERE account_id=$1 ORDER BY id', [users.Employee.id]);
    assert.ok(events.rows.some(row => row.action === 'password_changed'));
    assert.ok(!JSON.stringify(events.rows).includes('Synthetic1234!'));
    await assert.rejects(runtime.query('DELETE FROM staff_auth.staff_account_event WHERE account_id=$1', [users.Employee.id]), { code: '42501' });
  });
  await t.test('delete requires disable and confirmation, and never deletes historical references', async () => {
    assert.equal((await request('DELETE', path, users.Admin, { confirmDelete: true })).json.code, 'disable_first');
    assert.equal((await request('PATCH', path, users.Admin, { active: false })).status, 200);
    assert.equal((await request('DELETE', path, users.Admin, {})).status, 422);
    assert.equal((await request('DELETE', path, users.Viewer, { confirmDelete: true })).status, 403);
    assert.equal((await request('DELETE', path, users.Admin, { confirmDelete: true })).status, 200);
    assert.ok(!(await request('GET', '/staff-accounts')).json.accounts.some(row => row.id === String(users.Employee.id)));
    const deleted = (await request('GET', '/staff-accounts?includeDeleted=true')).json.accounts.find(row => row.id === String(users.Employee.id));
    assert.ok(deleted.archivedAt);
    assert.equal(deleted.active, false);
    assert.equal((await request('PATCH', path, users.Admin, { active: true })).status, 404);
    assert.equal((await request('POST', path + '/password', users.Admin, { password: 'Synthetic1234!' })).status, 404);
    assert.equal(await controls.resolveUsername('new' + suffix), null);
    assert.equal((await runtime.query('SELECT account_id FROM src_course.account WHERE auth_subject=$1', ['staff_auth:' + users.Employee.id])).rows[0].account_id, domainId);
    assert.equal((await runtime.query('SELECT owner_account_id FROM src_course.inquiry WHERE inquiry_id=$1', [inquiryId])).rows[0].owner_account_id, domainId);
    assert.equal((await runtime.query('SELECT count(*)::int AS n FROM src_course.audit_event WHERE actor_account_id=$1', [domainId])).rows[0].n, 1);
    assert.equal((await runtime.query('SELECT count(*)::int AS n FROM staff_account WHERE id=$1', [users.Employee.id])).rows[0].n, 1);
  });
  await t.test('concurrent Admin disable operations preserve one active linked Admin', async () => {
    const result = await Promise.all([
      request('PATCH', '/staff-accounts/' + users.Backup.id, users.Admin, { active: false }),
      request('PATCH', '/staff-accounts/' + users.Admin.id, users.Backup, { active: false }),
    ]);
    assert.equal(result.filter(row => row.status === 200).length, 1);
    const remaining = await owner.query(`SELECT count(*)::int AS n FROM staff_account a JOIN staff_cognito_identity i ON i.account_id=a.id
      WHERE i.issuer=$1 AND a.active AND a.role='Admin'`, [config.issuer]);
    assert.equal(remaining.rows[0].n, 1);
  });
});
