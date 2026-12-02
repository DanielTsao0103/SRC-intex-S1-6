export function createDatabase(pool) {
  return {
    query: (text, params) => pool.query(text, params),
    async transaction(work) {
      const client = await pool.connect();
      let discard = false;
      try {
        await client.query('BEGIN');
        const result = await work((text, params) => client.query(text, params));
        const committed = await client.query('COMMIT');
        if (committed.command !== 'COMMIT') throw new Error('PostgreSQL aborted the transaction');
        return result;
      } catch (error) {
        try {
          await client.query('ROLLBACK');
        } catch {
          discard = true;
        }
        throw error;
      } finally {
        client.release(discard);
      }
    },
  };
}

export async function checkStaffSetup(query) {
  const { rows: [row] } = await query(`
    SELECT EXISTS (
      SELECT FROM staff_auth.staff_account WHERE active AND role = 'Admin'
    ) AS active_admin,
    has_schema_privilege('staff_auth', 'USAGE') AS schema_usage,
    has_table_privilege('staff_auth.staff_session', 'SELECT') AS session_access
  `);
  if (!row?.schema_usage || !row.session_access) {
    return { state: 'failed', code: 'staff_permissions_missing' };
  }
  return row.active_admin ? { state: 'ready', code: null } : { state: 'failed', code: 'staff_admin_missing' };
}
