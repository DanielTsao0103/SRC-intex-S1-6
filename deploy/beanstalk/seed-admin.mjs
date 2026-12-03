// Commission the first Admin after ops/database/001-install-staff-auth.sql has run.
// Supply ADMIN_USERNAME and ADMIN_PASSWORD privately in the environment.
import { readFileSync } from 'node:fs';
import pg from 'pg';
import { createAccount } from './auth.mjs';
import { checkStaffSetup, createDatabase } from './database.mjs';

const { ADMIN_USERNAME, ADMIN_PASSWORD, LOCAL_DATABASE_URL, DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD } = process.env;
if (!ADMIN_USERNAME || !ADMIN_PASSWORD) { console.error('Set ADMIN_USERNAME and ADMIN_PASSWORD.'); process.exit(2); }

let config;
if (LOCAL_DATABASE_URL) {
  let url;
  try { url = new URL(LOCAL_DATABASE_URL); } catch { /* Use the same safe error for malformed URLs. */ }
  if (!url || !['postgres:', 'postgresql:'].includes(url.protocol) ||
      !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) || url.searchParams.has('host')) {
    console.error('LOCAL_DATABASE_URL must point at localhost.');
    process.exit(2);
  }
  config = { connectionString: LOCAL_DATABASE_URL };
} else {
  const ca = readFileSync(new URL('./certs/us-west-1-bundle.pem', import.meta.url), 'utf8');
  config = { host: DB_HOST, port: Number(DB_PORT ?? 5432), database: DB_NAME, user: DB_USER, password: DB_PASSWORD, ssl: { ca, rejectUnauthorized: true, minVersion: 'TLSv1.2' } };
}

const pool = new pg.Pool({ ...config, max: 1 });
try {
  const message = await createDatabase(pool).transaction(async query => {
    await query('SET LOCAL search_path = pg_catalog, staff_auth, pg_temp');
    // Serialize the empty-table check with other seeders and ordinary account writes.
    await query('LOCK TABLE staff_auth.staff_account IN SHARE ROW EXCLUSIVE MODE');
    const setup = await checkStaffSetup(query);
    if (setup.state === 'ready') return 'Staff setup already has an active Admin.';

    if (setup.code !== 'staff_admin_missing') throw new Error('Check the staff schema permissions.');
    const existing = await query('SELECT 1 FROM staff_auth.staff_account LIMIT 1');
    if (existing.rowCount) throw new Error('Existing staff accounts need administrator recovery.');

    const result = await createAccount(query, {
      username: ADMIN_USERNAME, password: ADMIN_PASSWORD, role: 'Admin', displayName: 'Administrator',
    });
    if (!result.ok) throw new Error('Initial account rejected: ' + Object.values(result.errors).join(' '));
    return `Created Admin account "${result.account.username}".`;
  });
  console.log(message);
} catch (error) {
  console.error(error.code === '42P01' ? 'Apply the staff-auth migration before commissioning an Admin.' : error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
