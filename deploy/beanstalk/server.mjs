import { readFileSync } from 'node:fs';
import { checkServerIdentity } from 'node:tls';
import { fileURLToPath } from 'node:url';
import express from 'express';
import pg from 'pg';
import { createAuthRouter } from './auth.mjs';
import { checkStaffSetup, createDatabase, logPostgres, postgresDiagnostic } from './database.mjs';

const app = express();
// One load balancer sits in front: trust its X-Forwarded-* headers (client IP for login throttling, HTTPS detection).
app.set('trust proxy', 1);
const ca = readFileSync(new URL('./certs/us-west-1-bundle.pem', import.meta.url), 'utf8');
const { DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD } = process.env;
const dbPort = Number(DB_PORT ?? 5432);
const invalidDbSettings = Object.entries({
  DB_HOST: DB_HOST && /^[a-z0-9.-]+\.us-west-1\.rds\.amazonaws\.com$/i.test(DB_HOST),
  DB_PORT: Number.isInteger(dbPort) && dbPort > 0 && dbPort <= 65535,
  DB_NAME,
  DB_USER: DB_USER === 'intex_app',
  DB_PASSWORD,
}).filter(([, valid]) => !valid).map(([name]) => name);
const dbConfigured = invalidDbSettings.length === 0;

const checkIntervalMs = 30_000;
const resultLifetimeMs = 45_000;
let readyAt = 0;
let previousResult;
let timer;
let stopping = false;

function report(result, fields = {}) {
  const signature = JSON.stringify({ result, ...fields });
  if (signature === previousResult) return;
  previousResult = signature;
  logPostgres('postgres_readiness', { result, ...fields });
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
  client.on('error', error => {
    readyAt = 0;
    report('connection_error', { phase: 'readiness_socket', ...postgresDiagnostic(error) });
  });
  let phase = 'readiness_connect';
  try {
    await client.connect();
    phase = 'readiness_query';
    const { rows: [row] } = await client.query(`
      SELECT 1 AS ok, current_setting('transaction_read_only') = 'on' AS read_only, ssl
      FROM pg_stat_ssl
      WHERE pid = pg_backend_pid()
    `);
    if (row?.ok !== 1 || row.read_only !== true || row.ssl !== true) {
      readyAt = 0;
      report('unexpected_result', { phase });
      return;
    }
    readyAt = Date.now();
    report('ok');
  } catch (error) {
    readyAt = 0;
    const diagnostic = postgresDiagnostic(error);
    report(diagnostic.code ?? 'probe_failed', { phase, ...diagnostic });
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
const pool = dbConfigured ? new pg.Pool({
  host: DB_HOST, port: dbPort, database: DB_NAME, user: DB_USER, password: DB_PASSWORD, max: 4,
  application_name: 'intex-beanstalk-app', connectionTimeoutMillis: 5000, query_timeout: 5000,
  options: '-c search_path=pg_catalog,staff_auth -c statement_timeout=4000',
  ssl: { ca, rejectUnauthorized: true, minVersion: 'TLSv1.2', checkServerIdentity: (_hostname, certificate) => checkServerIdentity(DB_HOST, certificate) },
}) : null;
pool?.on('error', error => logPostgres('postgres_pool_error', { phase: 'idle_client', ...postgresDiagnostic(error) }));
const database = pool ? createDatabase(pool) : null;
const setup = { state: 'pending', code: null };
let setupTimer;
async function refreshStaffSetup() {
  try {
    Object.assign(setup, await checkStaffSetup(database.query));
    if (setup.state === 'failed') logPostgres('postgres_staff_setup', { reason: setup.code });
  } catch (error) {
    Object.assign(setup, { state: 'failed', code: 'probe_failed' });
    logPostgres('postgres_staff_setup', { phase: 'setup_query', ...postgresDiagnostic(error) });
  }
  if (setup.state !== 'ready' && !stopping) setupTimer = setTimeout(refreshStaffSetup, 60_000).unref();
}
if (database) void refreshStaffSetup();
else Object.assign(setup, { state: 'failed', code: 'database_unavailable' });
app.get('/api/v1/setup-status', (_req, res) => res.set('Cache-Control', 'no-store').json({ status: setup.state, code: setup.code }));
app.use('/api/v1', database
  ? createAuthRouter({ query: database.query })
  : (_req, res) => res.set('Cache-Control', 'no-store').status(503).json({ status: 'error', code: 'database_unavailable' }));
app.use('/api', (_req, res) => res.status(404).json({ status: 'not_found' }));
app.use(express.static(fileURLToPath(new URL('./dist/', import.meta.url))));

const server = app.listen(Number(process.env.PORT ?? 5000), '0.0.0.0', () => {
  if (dbConfigured) void checkPostgres();
  else report('configuration_missing_or_invalid', { settings: invalidDbSettings });
});

function shutdown() {
  stopping = true;
  clearTimeout(timer);
  server.close();
  clearTimeout(setupTimer);
  void pool?.end().catch(() => {});
}
process.once('SIGTERM', shutdown);
process.once('SIGINT', shutdown);
