// Copy this fixture beside server.mjs AFTER the isolated check-package.mjs boot.
// The runtime job owns a fresh PostgreSQL service and discards it on exit.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import express from 'express';
import pg from 'pg';
import { createAuthRouter } from './auth.mjs';
import { createDatabase } from './database.mjs';
import { registerEditor } from './editor.mjs';
import { initializeNumbers, registerNumbers } from './site-numbers.mjs';
import { registerField } from './field.mjs';
import { registerInquiries } from './inquiries.mjs';
import { registerFieldAssets, registerWebsiteEntry } from './website-entry.mjs';

const port = Number(process.env.INTEX_TEST_PGPORT);
assert.ok(Number.isInteger(port) && port > 0 && port <= 65535, 'Pass the disposable PostgreSQL service port');
const config = {
  host: '127.0.0.1', port, database: 'intex', user: 'intex_app', password: 'intex_ci_only',
  options: '-c search_path=pg_catalog,staff_auth -c statement_timeout=4000',
  connectionTimeoutMillis: 5000, query_timeout: 5000,
};
const dist = join(import.meta.dirname, 'dist');
const entry = readFileSync(join(dist, 'index.html'));
const pool = new pg.Pool(config);
const db = createDatabase(pool);
await initializeNumbers(db);

// Use the packaged routers together, without changing the production RDS connection rules.
const app = express();
app.use('/api/v1', createAuthRouter({ query: db.query, registerFeatures(router, guards) {
  registerEditor(router, guards, db, { allowLocalHttp: true });
  registerNumbers(router, guards, db);
  registerField(router, guards, db);
  registerInquiries(router, guards, db, { allowLocalHttp: true });
} }));
registerWebsiteEntry(app, entry);
registerFieldAssets(app, join(dist, 'field/assets'));
app.use(express.static(dist));

async function exercise(origin) {
  async function request(path, status, options = {}) {
    const response = await fetch(origin + path, { ...options, signal: AbortSignal.timeout(8000), redirect: 'error' });
    assert.equal(response.status, status, path);
    return response;
  }
  // This smoke test has a real database and no identity provider. Staff must stay closed.
  const signedOut = await (await request('/api/v1/session', 200)).json();
  assert.deepEqual(signedOut, { authenticated: false, signInMethod: 'unavailable' });
  await request('/api/v1/session/login', 409, { method: 'POST', headers: { origin } });
  const html = await (await request('/', 200)).arrayBuffer();
  assert.ok(entry.equals(Buffer.from(html)), 'Expected the extracted website');
  const numbers = await (await request('/api/v1/public/site-numbers', 200)).json();
  assert.equal(numbers.data.version, 1);
  assert.equal(numbers.data.values.entrants, 9000);
  const publication = await (await request('/api/v1/public/pages?slug=%2F', 200)).json();
  assert.ok('page' in publication && Array.isArray(publication.destinations), 'Missing publication data');

  const email = `package-${randomUUID()}@example.invalid`;
  const message = 'Synthetic packaged application check';
  const options = {
    method: 'POST', headers: { origin, 'content-type': 'application/json', 'idempotency-key': randomUUID() },
    body: JSON.stringify({ type: 'university', name: 'Synthetic tester', email, phone: '',
      country: 'Solomon Islands', individual: false, organization: 'Test organization', pillars: ['Education'],
      support: ['student projects'], range: '', university: 'Synthetic university', message,
      source: '#/work-with-us', newsletter: false, consent: true }),
  };
  const submit = async () => (await (await request('/api/v1/inquiries', 201, options)).json()).data;
  const receipt = await submit();
  assert.match(receipt.id, /^INQ-[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/);
  assert.equal(receipt.status, 'New');
  assert.deepEqual(await submit(), receipt, 'An unchanged retry must return the original receipt');

  // A second connection sees only committed data. Look up the unique sender,
  // not just the returned ID, so an extra inquiry from the retry also fails.
  const reader = new pg.Client(config);
  try {
    await reader.connect();
    const { rows } = await reader.query(`
      SELECT q.inquiry_ref, r.message, e.to_status
      FROM src_course.inquiry q JOIN src_course.inquiry_revision r USING (inquiry_id)
      LEFT JOIN src_course.inquiry_status_event e USING (inquiry_id)
      WHERE r.submitted_email = $1`, [email]);
    assert.deepEqual(rows, [{ inquiry_ref: receipt.id, message, to_status: 'new' }]);
  } finally {
    await reader.end();
  }
}

const server = app.listen(0, '127.0.0.1');
try {
  await once(server, 'listening');
  await exercise('http://127.0.0.1:' + server.address().port);
  console.log('PASS packaged site, public page read, inquiry retry and independent committed readback');
} finally {
  await new Promise(resolve => server.close(resolve));
  await pool.end();
}
