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

export async function actorId(query, user) {
  const subject = `staff_auth:${user.id}`;
  // A disabled identity binds audit rows to the existing staff login without creating a second usable account.
  await query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [subject]);
  const existing = await query('SELECT account_id FROM src_course.account WHERE auth_subject=$1 AND disabled_at IS NOT NULL', [subject]);
  if (existing.rowCount) return existing.rows[0].account_id;
  const { rows: [row] } = await query(`
    WITH person AS (
      INSERT INTO src_course.person (person_ref,full_name,created_at) VALUES ($1,$2,now()) RETURNING person_id
    )
    INSERT INTO src_course.account (person_id,auth_subject,login_email,created_at,disabled_at)
    SELECT person_id,$1,$3,now(),now() FROM person RETURNING account_id`,
  [subject, user.displayName || user.username, `staff-auth-${user.id}@system.invalid`]);
  return row.account_id;
}
