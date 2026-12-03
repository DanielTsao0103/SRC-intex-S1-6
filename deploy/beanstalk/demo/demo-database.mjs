/** Seed only explicitly approved identities in a disposable PostgreSQL database. */
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { checkStaffSetup } from '../database.mjs';

const root = new URL('../../../', import.meta.url);

export async function createDemoDatabase(issuer, subject, recoverySubject, { onboarding = false } = {}) {
  if (!issuer || !subject) throw new Error('A demo issuer and subject are required.');
  if (recoverySubject !== undefined && (!recoverySubject || recoverySubject === subject)) {
    throw new Error('Recovery requires a different test identity.');
  }
  // Start with the same database name the real owner migration checks, entirely in RAM.
  const bootstrap = new PGlite();
  await bootstrap.exec('CREATE DATABASE intex');
  const loadDataDir = await bootstrap.dumpDataDir('none');
  await bootstrap.close();
  const db = new PGlite({ database: 'intex', loadDataDir });
  await db.exec('CREATE ROLE intex_app NOINHERIT');
  for (const migration of ['001-install-staff-auth.sql', '002-install-staff-cognito.sql']) {
    await db.exec(await readFile(new URL('ops/database/' + migration, root), 'utf8'));
  }
  async function link(testSubject, username, name, role) {
    await db.query(`WITH employee AS (
      INSERT INTO staff_auth.staff_account (username, display_name, role, password_hash)
      VALUES ($3, $4, $5, '!') RETURNING id
    ) INSERT INTO staff_auth.staff_cognito_identity (issuer, subject, account_id)
      SELECT $1, $2, id FROM employee`, [issuer, testSubject, username, name, role]);
  }
  await link(subject, 'DemoAdmin', 'Demo Administrator', 'Admin');
  // Keep the operator signed in while a separate, low-privilege account is suspended.
  if (recoverySubject) {
    if (onboarding) await link(recoverySubject, 'NewViewer', 'New Staff Tester', 'Viewer');
    else await link(recoverySubject, 'RecoveryViewer', 'Recovery Tester', 'Viewer');
  }
  await db.exec('SET ROLE intex_app; SET search_path = pg_catalog, staff_auth');
  const query = (sql, values) => db.query(sql, values);
  if ((await checkStaffSetup(query, issuer)).state !== 'ready') throw new Error('Local staff setup failed.');
  return query;
}
