// Creates the first Admin account. Run once, with the credentials supplied in the
// environment (never put a real password in this file or in Git):
//   ADMIN_USERNAME=SRCAdmin ADMIN_PASSWORD='...' node seed-admin.mjs
// Uses the same DB_* environment variables as the server. For a local PostgreSQL only,
// LOCAL_DATABASE_URL=postgres://localhost/... is accepted instead.
import { readFileSync } from 'node:fs';
import pg from 'pg';
import { createAccount } from './auth.mjs';

const { ADMIN_USERNAME, ADMIN_PASSWORD, LOCAL_DATABASE_URL, DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD } = process.env;
if (!ADMIN_USERNAME || !ADMIN_PASSWORD) { console.error('Set ADMIN_USERNAME and ADMIN_PASSWORD.'); process.exit(2); }

let config;
if (LOCAL_DATABASE_URL) {
  if (!/^postgres(ql)?:\/\/[^/]*(localhost|127\.0\.0\.1)/.test(LOCAL_DATABASE_URL)) { console.error('LOCAL_DATABASE_URL must point at localhost.'); process.exit(2); }
  config = { connectionString: LOCAL_DATABASE_URL };
} else {
  const ca = readFileSync(new URL('./certs/us-west-1-bundle.pem', import.meta.url), 'utf8');
  config = { host: DB_HOST, port: Number(DB_PORT ?? 5432), database: DB_NAME, user: DB_USER, password: DB_PASSWORD, ssl: { ca, rejectUnauthorized: true, minVersion: 'TLSv1.2' } };
}
const client = new pg.Client(config);
await client.connect();
try {
  await client.query(readFileSync(new URL('./sql/001_staff_accounts.sql', import.meta.url), 'utf8'));
  const result = await createAccount((text, params) => client.query(text, params), { username: ADMIN_USERNAME, password: ADMIN_PASSWORD, role: 'Admin', displayName: 'Administrator' });
  if (result.ok) console.log(`Created Admin account "${result.account.username}".`);
  else if (result.status === 409) console.log(`Account "${ADMIN_USERNAME}" already exists; nothing changed.`);
  else { console.error('Rejected:', result.errors); process.exitCode = 1; }
} finally { await client.end(); }
