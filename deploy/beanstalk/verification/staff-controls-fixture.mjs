// Disposable loopback-only fixture. No production identities or provider requests.
import express from 'express';
import https from 'node:https';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import pg from 'pg';
import { createAuthRouter } from '../auth.mjs';
import { createDatabase } from '../database.mjs';
import { createStaffAccountControls } from '../staff-accounts.mjs';

if (process.env.INTEX_STAFF_CONTROLS_FIXTURE !== 'yes') throw new Error('Disposable fixture opt-in required');
const port = Number(process.env.INTEX_TEST_PGPORT);
if (!Number.isInteger(port) || port < 1025) throw new Error('Disposable database port required');
const pool = new pg.Pool({ host: '127.0.0.1', port, database: 'intex', user: 'postgres',
  password: 'intex_fixture_only', options: '-c search_path=pg_catalog,staff_auth' });
const runtime = new pg.Pool({ host: '127.0.0.1', port, database: 'intex', user: 'intex_app',
  password: 'intex_ci_only', options: '-c search_path=pg_catalog,staff_auth' });
const config = { origin: 'https://localhost:4196', host: 'localhost:4196', inApp: true,
  issuer: 'https://fixture.example.invalid/' + randomUUID() };
const identities = new Map(), tokens = {};
for (const [name, role, mfaStatus] of [['Admin','Admin','active'],['Backup','Admin','active'],['Employee','Editor','not_set_up'],['Viewer','Viewer','active'],['Former','Viewer','active']]) {
  const username = 'Fixture' + name + randomBytes(3).toString('hex'), subject = randomUUID();
  const { rows: [row] } = await pool.query(`INSERT INTO staff_account(username,display_name,role,password_hash)
    VALUES($1,$2,$3,'!') RETURNING id`, [username, 'Fixture ' + name, role]);
  await pool.query('INSERT INTO staff_cognito_identity(issuer,subject,account_id) VALUES($1,$2,$3)', [config.issuer, subject, row.id]);
  identities.set(subject, { username, email: name.toLowerCase() + '@example.invalid', enabled: true, mfaStatus });
  const token = randomBytes(32).toString('base64url');
  await pool.query(`INSERT INTO staff_session(token_hash,account_id,csrf_token,expires_at,cognito_issuer,cognito_subject)
    VALUES($1,$2,$3,now()+interval '1 hour',$4,$5)`, [createHash('sha256').update(token).digest('hex'), row.id, randomUUID(), config.issuer, subject]);
  tokens[name.toLowerCase()] = token;
  await pool.query(`UPDATE staff_account SET active=$2, last_login_at=CASE
    WHEN $3='Admin' THEN now() WHEN $3='Employee' THEN now()-interval '2 hours'
    WHEN $3='Backup' THEN now()-interval '2 days' ELSE NULL END WHERE id=$1`, [row.id, name !== 'Former', name]);
}
const directory = { async get(subject) { return identities.get(subject); }, async setPassword() {} };
const app = express();
app.get('/fixture/:role', (req, res) => {
  if (!tokens[req.params.role]) return res.sendStatus(404);
  res.cookie('__Host-src_session', tokens[req.params.role], { secure: true, httpOnly: true, sameSite: 'strict', path: '/' });
  res.redirect('/#/admin/employees');
});
app.use('/api/v1', createAuthRouter({ query: (sql, values) => runtime.query(sql, values), cognito: config,
  staffAccounts: createStaffAccountControls({ database: createDatabase(runtime), config, directory }) }));
app.use(express.static(fileURLToPath(new URL('../../../prototype/dist', import.meta.url))));
const server = https.createServer({ key: readFileSync(process.env.FIXTURE_TLS_KEY), cert: readFileSync(process.env.FIXTURE_TLS_CERT) }, app);
server.listen(4196, '127.0.0.1', () => console.log('Employee fixture ready on https://localhost:4196'));
async function close() { server.close(); await Promise.all([pool.end(), runtime.end()]); }
process.on('SIGTERM', close);
