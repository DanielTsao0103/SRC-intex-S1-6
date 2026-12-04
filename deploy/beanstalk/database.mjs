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

export async function checkStaffSetup(query, cognitoIssuer, { controls = false } = {}) {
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
  if (!row.active_admin) return { state: 'failed', code: 'staff_admin_missing' };
  if (controls) {
    const { rows: [access] } = await query(`SELECT
      has_table_privilege(to_regclass('staff_auth.staff_account_archive'),'SELECT')
      AND has_table_privilege(to_regclass('staff_auth.staff_account_archive'),'INSERT')
      AND has_table_privilege(to_regclass('staff_auth.staff_account_event'),'SELECT')
      AND has_table_privilege(to_regclass('staff_auth.staff_account_event'),'INSERT') AS ready`);
    if (!access.ready) return { state: 'failed', code: 'staff_controls_not_configured' };
  }
  if (cognitoIssuer) {
    // Check the commissioned Admin link and flow-table access using the runtime role.
    const { rows: [mfa] } = await query(`
      SELECT EXISTS (SELECT FROM staff_auth.staff_cognito_identity i
        JOIN staff_auth.staff_account a ON a.id = i.account_id
        WHERE i.issuer = $1 AND a.active AND a.role = 'Admin') AS linked_admin,
        has_table_privilege('staff_auth.staff_cognito_flow', 'SELECT')
        AND has_table_privilege('staff_auth.staff_cognito_flow', 'INSERT')
        AND has_table_privilege('staff_auth.staff_cognito_flow', 'DELETE') AS flow_access`, [cognitoIssuer]);
    if (!mfa.flow_access) return { state: 'failed', code: 'staff_permissions_missing' };
    if (!mfa.linked_admin) return { state: 'failed', code: 'staff_mfa_admin_missing' };
  }
  return { state: 'ready', code: null };
}

export async function actorId(query, user) {
  const subject = `staff_auth:${user.id}`;
  // Reuse the staff identity for audit rows whether or not field access has been activated.
  await query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [subject]);
  const existing = await query('SELECT account_id FROM src_course.account WHERE auth_subject=$1', [subject]);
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

export function inquiryEditorSubject(user) {
  return user?.role === 'Editor' ? `staff_auth:${user.id}` : null;
}

// Callers supply a fixed SQL alias and a bound parameter for the authenticated Editor.
export function inquiryEditorScope(alias, parameter) {
  return `(${parameter}::text IS NULL OR ${alias}.owner_account_id IS NULL OR
    EXISTS (SELECT 1 FROM src_course.account owner_scope
      WHERE owner_scope.account_id=${alias}.owner_account_id AND owner_scope.auth_subject=${parameter}))`;
}
