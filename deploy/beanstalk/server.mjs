import { readFileSync } from 'node:fs';
import { checkServerIdentity } from 'node:tls';
import { fileURLToPath } from 'node:url';
import express from 'express';
import pg from 'pg';
import { createAccount, createAuthRouter } from './auth.mjs';

const app = express();
// One load balancer sits in front: trust its X-Forwarded-* headers (client IP for login throttling, HTTPS detection).
app.set('trust proxy', 1);
const ca = readFileSync(new URL('./certs/us-west-1-bundle.pem', import.meta.url), 'utf8');
const { DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD } = process.env;
const dbPort = Number(DB_PORT ?? 5432);
const dbConfigured = DB_HOST && /^[a-z0-9.-]+\.us-west-1\.rds\.amazonaws\.com$/i.test(DB_HOST)
  && DB_NAME && DB_USER === 'intex_app' && DB_PASSWORD
  && Number.isInteger(dbPort) && dbPort > 0 && dbPort <= 65535;

const checkIntervalMs = 30_000;
const resultLifetimeMs = 45_000;
let readyAt = 0;
let previousResult;
let timer;
let stopping = false;

function report(result) {
  if (result === previousResult) return;
  previousResult = result;
  console.log(JSON.stringify({ event: 'postgres_readiness', result }));
}

async function checkPostgres() {
  const client = new pg.Client({
    host: DB_HOST,
    port: dbPort,
    database: DB_NAME,
    user: DB_USER,
    password: DB_PASSWORD,
    application_name: 'intex-beanstalk-readiness',
    ssl: {
      ca,
      rejectUnauthorized: true,
      minVersion: 'TLSv1.2',
      checkServerIdentity: (_hostname, certificate) => checkServerIdentity(DB_HOST, certificate),
    },
    options: '-c default_transaction_read_only=on -c statement_timeout=3000',
    connectionTimeoutMillis: 5000,
    query_timeout: 4000,
  });

  // An asynchronous socket failure between queries must invalidate readiness too.
  client.on('error', () => {
    readyAt = 0;
    report('connection_error');
  });
  try {
    await client.connect();
    const { rows: [row] } = await client.query(`
      SELECT 1 AS ok, current_setting('transaction_read_only') = 'on' AS read_only, ssl
      FROM pg_stat_ssl
      WHERE pid = pg_backend_pid()
    `);
    if (row?.ok !== 1 || row.read_only !== true || row.ssl !== true) {
      readyAt = 0;
      report('unexpected_result');
      return;
    }
    readyAt = Date.now();
    report('ok');
  } catch (error) {
    readyAt = 0;
    // Log the driver/system error code only. Error messages can carry connection details.
    const code = error instanceof Error && error.code;
    report(typeof code === 'string' && /^[A-Z0-9_]{2,48}$/.test(code) ? code : 'probe_failed');
  } finally {
    await client.end().catch(() => {});
    if (!stopping) timer = setTimeout(checkPostgres, checkIntervalMs);
  }
}

app.disable('x-powered-by');
app.get('/health/live', (_req, res) => res.set('Cache-Control', 'no-store').json({ status: 'ok' }));
app.get('/health/ready', (_req, res) => {
  const ready = readyAt !== 0 && Date.now() - readyAt < resultLifetimeMs;
  res.set('Cache-Control', 'no-store').status(ready ? 200 : 503)
    .json({ status: ready ? 'ready' : 'unavailable' });
});
// Staff username/password login. Needs a database account that can write; without the
// DB settings the routes answer 503 so the site can show "login not available yet".
const authPool = dbConfigured ? new pg.Pool({
  host: DB_HOST, port: dbPort, database: DB_NAME, user: DB_USER, password: DB_PASSWORD, max: 4,
  application_name: 'intex-beanstalk-auth', connectionTimeoutMillis: 5000, query_timeout: 5000,
  ssl: { ca, rejectUnauthorized: true, minVersion: 'TLSv1.2', checkServerIdentity: (_hostname, certificate) => checkServerIdentity(DB_HOST, certificate) },
}) : null;
authPool?.on('error', () => {});
// Staff tables live in public if the login may create there, otherwise in its own staff_auth schema.
authPool?.on('connect', client => { client.query('SET search_path TO staff_auth, public').catch(() => {}); });
// First-run setup, using the app's own database login (no admin access needed): create the
// staff tables if the login has permission, and if there are no accounts yet, create the
// first Admin. ADMIN_USERNAME / ADMIN_PASSWORD override the defaults. The default password is
// a TEST value that must be changed from the Employees page after the first sign in.
const setup = { state: 'pending', code: null };
async function bootstrapAuth() {
  try {
    // Only try to create the tables when they are missing; creating needs more permission than using.
    const exists = await authPool.query("SELECT to_regclass('staff_account') IS NOT NULL AND to_regclass('staff_session') IS NOT NULL AS ok");
    if (!exists.rows[0].ok) {
      const sql = readFileSync(new URL('./sql/001_staff_accounts.sql', import.meta.url), 'utf8');
      const client = await authPool.connect();
      try {
        try { await client.query('SET search_path TO public'); await client.query(sql); }
        catch (error) {
          if (error?.code !== '42501') throw error;
          await client.query('CREATE SCHEMA IF NOT EXISTS staff_auth');
          await client.query('SET search_path TO staff_auth, public'); await client.query(sql);
        }
      } finally { await client.query('SET search_path TO staff_auth, public').catch(() => {}); client.release(); }
    }
    const { rows } = await authPool.query('SELECT count(*)::int AS n FROM staff_account');
    if (rows[0].n === 0) {
      const result = await createAccount((text, params) => authPool.query(text, params), {
        username: process.env.ADMIN_USERNAME || 'SRCAdmin', password: process.env.ADMIN_PASSWORD || 'AdminTest', role: 'Admin', displayName: 'Administrator',
      });
      if (!result.ok && result.status !== 409) throw Object.assign(new Error('seed rejected'), { code: 'seed_rejected' });
    }
    setup.state = 'ready'; setup.code = null;
  } catch (error) {
    setup.state = 'failed'; setup.code = String(error?.code ?? 'error');
    setTimeout(() => void bootstrapAuth(), 60_000).unref();
  }
}
if (authPool) void bootstrapAuth();
app.get('/api/v1/setup-status', (_req, res) => res.set('Cache-Control', 'no-store').json({ status: setup.state, code: setup.code }));
app.use('/api/v1', authPool
  ? createAuthRouter({ query: (text, params) => authPool.query(text, params) })
  : (_req, res) => res.set('Cache-Control', 'no-store').status(503).json({ status: 'error', code: 'unavailable' }));
app.use('/api', (_req, res) => res.status(404).json({ status: 'not_found' }));
app.use(express.static(fileURLToPath(new URL('./dist/', import.meta.url))));

const server = app.listen(Number(process.env.PORT ?? 5000), '0.0.0.0', () => {
  if (dbConfigured) void checkPostgres();
  else report('configuration_missing_or_invalid');
});

function shutdown() {
  stopping = true;
  clearTimeout(timer);
  server.close();
  void authPool?.end().catch(() => {});
}
process.once('SIGTERM', shutdown);
process.once('SIGINT', shutdown);
