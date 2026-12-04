// Check rolling time boundaries and combined filters with synthetic account records.
import assert from 'node:assert/strict';
import { build } from 'esbuild';
const { outputFiles } = await build({ entryPoints: ['prototype/src/routes/admin/employeeFilters.ts'], bundle: true, write: false, format: 'esm', platform: 'node' });
const { filterStaffAccounts } = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].text).toString('base64'));
const now = Date.parse('2026-12-04T12:00:00Z'), day = 86_400_000;
const employee = (id, overrides = {}) => ({ id, username: id, displayName: id, role: 'Viewer', active: true, archivedAt: null, email: null, lastLoginAt: null, ...overrides });
const rows = [
  employee('recent-admin', { role: 'Admin', lastLoginAt: new Date(now - day).toISOString() }),
  employee('old-admin', { role: 'Admin', lastLoginAt: new Date(now - day - 1).toISOString() }),
  employee('former', { active: false }),
  employee('deleted', { active: false, archivedAt: new Date(now).toISOString() }),
  employee('never'), employee('invalid', { lastLoginAt: 'invalid' }),
  employee('future', { lastLoginAt: new Date(now + 1).toISOString() }),
];
const base = { search: '', status: 'current', role: '', login: 'any' };
const ids = filters => filterStaffAccounts(rows, { ...base, ...filters }, now).map(row => row.id);
assert.equal(ids({}).length, 6);
assert.deepEqual(ids({ status: 'disabled' }), ['former']);
assert.deepEqual(ids({ status: 'deleted' }), ['deleted']);
assert.equal(ids({ status: 'all' }).length, 7);
assert.deepEqual(ids({ status: 'active', role: 'Admin', login: '24h' }), ['recent-admin']);
assert.deepEqual(ids({ role: 'Admin', login: '7d' }), ['recent-admin', 'old-admin']);
assert.deepEqual(ids({ login: 'never' }), ['former', 'never']);
assert.deepEqual(ids({ search: ' ADMIN ', login: '24h' }), ['recent-admin']);
assert.equal(filterStaffAccounts([employee('email', { email: 'staff@example.invalid' })], { ...base, search: 'EXAMPLE' }, now).length, 1);
assert.deepEqual(ids({ login: '30d' }), ['recent-admin', 'old-admin']);
assert.equal(rows[3].active, false);
console.log('PASS employee filter combinations, retained deactivated/deleted separation, exact 24-hour boundary, never/invalid/future timestamps and case-insensitive search');
