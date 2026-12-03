const connectionReasons = new Map([
  ['ENOTFOUND', 'dns_lookup_failed'],
  ['EAI_AGAIN', 'dns_lookup_failed'],
  ['ECONNREFUSED', 'connection_refused'],
  ['ECONNRESET', 'connection_reset'],
  ['EPIPE', 'connection_reset'],
  ['ETIMEDOUT', 'connection_timed_out'],
  ['EHOSTUNREACH', 'network_unreachable'],
  ['ENETUNREACH', 'network_unreachable'],
  ['28P01', 'authentication_failed'],
  ['28000', 'authentication_failed'],
  ['3D000', 'database_missing'],
  ['53300', 'connection_limit_reached'],
  ['57P01', 'server_shutting_down'],
  ['57P02', 'server_shutting_down'],
  ['57P03', 'server_not_accepting_connections'],
]);

// Only emit protocol codes and fixed descriptions. Driver messages and stack
// traces may contain hostnames, connection strings, or SQL and parameter data.
export function postgresDiagnostic(error) {
  const code = typeof error?.code === 'string' && /^[A-Z0-9_]{2,48}$/.test(error.code) ? error.code : null;
  const message = error?.message;
  let reason = connectionReasons.get(code);
  if (!reason && code?.startsWith('08') && code.length === 5) reason = 'connection_exception';
  if (!reason && code && /^(?:ERR_TLS_|ERR_SSL_|CERT_|UNABLE_TO_|DEPTH_ZERO_SELF_SIGNED_CERT$|SELF_SIGNED_CERT_IN_CHAIN$)/.test(code)) reason = 'tls_failed';
  if (!reason && message === 'timeout exceeded when trying to connect') reason = 'pool_acquire_timed_out';
  if (!reason && (message === 'Connection terminated due to connection timeout' || message === 'timeout expired')) reason = 'connection_timed_out';
  if (!reason && (message === 'Connection terminated unexpectedly' || message === 'Connection terminated')) reason = 'connection_closed';
  if (!reason && (message === 'The server does not support SSL connections' || message === 'There was an error establishing an SSL connection')) reason = 'tls_failed';
  if (reason) return { code, reason, connectionFailure: true };

  if (message === 'Query read timeout' || code === '57014') reason = 'query_timed_out_or_cancelled';
  else if (code === '42501') reason = 'insufficient_privilege';
  else if (code === '42P01' || code === '3F000') reason = 'schema_or_table_missing';
  else reason = 'unexpected_error';
  return { code, reason, connectionFailure: false };
}

export function logPostgres(event, fields) {
  console.log(JSON.stringify({ timestamp: new Date().toISOString(), event, ...fields }));
}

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
