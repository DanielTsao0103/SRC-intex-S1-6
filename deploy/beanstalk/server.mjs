import {compressedBuildFiles} from './staticFiles.mjs';
import { readFileSync } from 'node:fs';
import { checkServerIdentity } from 'node:tls';
import { fileURLToPath } from 'node:url';
import express from 'express';
import pg from 'pg';
import { createAuthRouter } from './auth.mjs';
import { mountCognitoStaffRoutes, readStaffAuthConfig } from './cognito-staff.mjs';
import { createStaffInvitation } from './staff-invitations.mjs';
import { createStaffChallenge } from './cognito-in-app.mjs';
import { createStaffAccountControls, createStaffIdentityDirectory } from './staff-accounts.mjs';

import { protectBundledPhotos } from './photo-reviews.mjs';
import { registerEditor } from './editor.mjs';
import { registerField } from './field.mjs';
import { initializeNumbers } from './site-numbers.mjs';
import { initializeImpactSamples } from './impact-samples.mjs';
import { checkStaffSetup, createDatabase } from './database.mjs';
import { configuredMail, readyMail } from './inquiry-mail.mjs';
import { registerInquiries } from './inquiries.mjs';
import { registerAi } from './ai.mjs';
import { initializeKpiSamples, registerMeasurementTickers } from './measurement-tickers.mjs';
import { registerStartups } from './startups.mjs';
import { registerFieldAssets, registerWebsiteEntry } from './website-entry.mjs';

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
let mailWorker;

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
// Public pages and inquiry intake remain available while staff MFA is being provisioned.
const pool = dbConfigured ? new pg.Pool({
  host: DB_HOST, port: dbPort, database: DB_NAME, user: DB_USER, password: DB_PASSWORD, max: 4,
  application_name: 'intex-beanstalk-app', connectionTimeoutMillis: 5000, query_timeout: 5000,
  options: '-c search_path=pg_catalog,staff_auth -c statement_timeout=4000',
  ssl: { ca, rejectUnauthorized: true, minVersion: 'TLSv1.2', checkServerIdentity: (_hostname, certificate) => checkServerIdentity(DB_HOST, certificate) },
}) : null;
pool?.on('error', () => console.error(JSON.stringify({ event: 'postgres_pool_error' })));
const database = pool ? createDatabase(pool) : null;
const cognito = readStaffAuthConfig(process.env);
const setup = !cognito ? { state: 'failed', code: 'staff_mfa_not_configured' } : { state: 'pending', code: null };
let setupTimer;
let automaticTriage;
async function refreshStaffSetup() {
  try {
    Object.assign(setup, await checkStaffSetup(database.query, cognito?.issuer, { controls: Boolean(cognito?.inApp) }));
  } catch (error) {
    Object.assign(setup, { state: 'failed', code: error.code ?? 'probe_failed' });
  }
  if (setup.state !== 'ready' && !stopping) setupTimer = setTimeout(refreshStaffSetup, 60_000).unref();
}
if (database && cognito) void refreshStaffSetup();
app.get('/api/v1/setup-status', (_req, res) => res.set('Cache-Control', 'no-store').json({ status: setup.state, code: setup.code }));
if (database) {
  await initializeNumbers(database);
  await initializeKpiSamples(database);
  await initializeImpactSamples(database);
  const mail = await readyMail(database.query, configuredMail());
  const staffAccounts = cognito?.inApp ? createStaffAccountControls({ database, config: cognito,
    directory: createStaffIdentityDirectory({ config: cognito }) }) : null;
  const auth = createAuthRouter({ query: database.query, cognito, staffAccounts,
    inviteStaff: cognito?.inApp ? createStaffInvitation({ config: cognito, query: database.query }) : null,
    challenge: cognito?.inApp ? createStaffChallenge({ config: cognito, query: database.query,
      resolveUsername: staffAccounts.resolveUsername }) : null,
    registerFeatures(router, guards) {
      registerEditor(router, guards, database);
      registerField(router, guards, database);
      registerMeasurementTickers(router, guards, database);
      registerStartups(router, guards, database);
      const ai = registerAi(router, guards, database);
      automaticTriage = ai.automatic;
      mailWorker = registerInquiries(router, guards, database, { mail, onAccepted: automaticTriage.enqueue, onCreated: automaticTriage.wake });
      automaticTriage.start();
    },
  });
  if (cognito && !cognito.inApp) {
    mountCognitoStaffRoutes(app, { config: cognito, query: database.query,
      issueSession: auth.issueCognitoSession, enableEnrollment: true });
  }
  app.use('/api/v1', auth);
} else {
  const unavailable = (_req, res) => res.set('Cache-Control', 'no-store').status(503).json({ status: 'error', code: 'unavailable' });
  app.get(['/auth/login', '/auth/enroll', '/auth/callback'], unavailable);
  app.use('/api/v1', unavailable);
}
app.use('/api', (_req, res) => res.status(404).json({ status: 'not_found' }));
registerWebsiteEntry(app, readFileSync(new URL('./dist/index.html', import.meta.url)));
registerFieldAssets(app, fileURLToPath(new URL('./dist/field/assets/', import.meta.url)));
protectBundledPhotos(app, database);
app.use(compressedBuildFiles(fileURLToPath(new URL('./dist/', import.meta.url))));
app.use(express.static(fileURLToPath(new URL('./dist/', import.meta.url))));

const server = app.listen(Number(process.env.PORT ?? 5000), '0.0.0.0', () => {
  if (dbConfigured) void checkPostgres();
  else report('configuration_missing_or_invalid');
});

async function shutdown() {
  if (stopping) return;
  stopping = true;
  clearTimeout(timer);
  const closed = new Promise(resolve => server.close(resolve));
  clearTimeout(setupTimer);
  await Promise.allSettled([automaticTriage?.stop(), mailWorker?.stop()]);
  await closed;
  await pool?.end().catch(() => {});
}
process.once('SIGTERM', () => void shutdown());
process.once('SIGINT', () => void shutdown());
