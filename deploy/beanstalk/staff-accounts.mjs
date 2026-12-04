// Employee administration keeps immutable staff IDs and all past interactions.
import { AdminGetUserCommand, AdminSetUserPasswordCommand, AdminUserGlobalSignOutCommand,
  CognitoIdentityProviderClient } from '@aws-sdk/client-cognito-identity-provider';
import { ROLES, USERNAME_PATTERN } from './auth.mjs';

export function createStaffIdentityDirectory({ config,
  client = new CognitoIdentityProviderClient({ region: config.poolId.split('_')[0], maxAttempts: 1 }),
}) {
  const send = command => client.send(command, { abortSignal: AbortSignal.timeout(9000) });
  return {
    async get(subject) {
      const user = await send(new AdminGetUserCommand({ UserPoolId: config.poolId, Username: subject }));
      const attributes = Object.fromEntries((user.UserAttributes ?? []).map(field => [field.Name, field.Value]));
      // Never adopt another identity on a name/email match or expose the provider response.
      if (attributes.sub !== subject || !user.Username || attributes.identities) throw new Error('identity_mismatch');
      return { username: user.Username, email: attributes.email || null, enabled: user.Enabled === true,
        mfaStatus: user.UserMFASettingList?.includes('SOFTWARE_TOKEN_MFA') ? 'active' : 'not_set_up' };
    },
    async setPassword(subject, password) {
      const user = await this.get(subject);
      await send(new AdminUserGlobalSignOutCommand({ UserPoolId: config.poolId, Username: user.username }));
      await send(new AdminSetUserPasswordCommand({ UserPoolId: config.poolId, Username: user.username,
        Password: password, Permanent: false }));
    },
  };
}

const account = row => ({ id: String(row.id), username: row.username, displayName: row.display_name,
  role: row.role, active: row.active, createdAt: row.created_at, lastLoginAt: row.last_login_at ?? null,
  archivedAt: row.archived_at ?? null, identityLinked: Boolean(row.subject), email: null,
  mfaStatus: row.subject ? 'unknown' : 'not_linked' });

/** Share the in-page login alias and directory's verified immutable provider link. */
export function createStaffAccountControls({ database, config, directory }) {
  const issuer = config.issuer;
  async function resolveUsername(username) {
    const { rows: [row] } = await database.query(`SELECT i.subject FROM staff_account a
      JOIN staff_cognito_identity i ON i.account_id=a.id AND i.issuer=$2
      WHERE lower(a.username)=lower($1) AND a.active`, [username, issuer]);
    if (!row) return null;
    const user = await directory.get(row.subject);
    return user.enabled ? user.username : null;
  }

  const select = `SELECT a.*, x.archived_at, i.subject FROM staff_account a
    LEFT JOIN staff_auth.staff_account_archive x ON x.account_id=a.id
    LEFT JOIN staff_cognito_identity i ON i.account_id=a.id AND i.issuer=$1`;
  const error = (status, code, fields) => Object.assign(new Error(code), { status, fields });
  async function event(query, actor, id, action, details = {}) {
    await query(`INSERT INTO staff_auth.staff_account_event(actor_id,account_id,action,details)
      VALUES($1,$2,$3,$4)`, [actor, id, action, JSON.stringify(details)]);
  }

  // Serialize security changes, including competing attempts to disable the last Admin.
  async function change(req, work) {
    return database.transaction(async query => {
      await query("SELECT pg_advisory_xact_lock(hashtext('staff-account-controls'))");
      const { rows: [admin] } = await query(`SELECT a.id FROM staff_account a
        JOIN staff_session s ON s.account_id=a.id
        JOIN staff_cognito_identity i ON i.account_id=a.id AND i.issuer=s.cognito_issuer AND i.subject=s.cognito_subject
        WHERE s.token_hash=$1 AND s.expires_at>now() AND a.active AND a.role='Admin' AND i.issuer=$2 FOR SHARE OF a,s`,
      [req.session.tokenHash, issuer]);
      if (!admin) throw error(401, 'unauthenticated');
      const { rows: [target] } = await query(select + ' WHERE a.id=$2 FOR UPDATE OF a', [issuer, req.params.id]);
      if (!target || target.archived_at) throw error(404, 'not_found');
      return work(query, target, String(admin.id));
    });
  }

  return { resolveUsername,
    register(router, { requireStaff, wrap, fail }) {
      const admin = requireStaff({ roles: ['Admin'] });
      const write = requireStaff({ roles: ['Admin'], write: true });
      const handle = work => wrap(async (req, res) => {
        if (req.params.id && !/^\d{1,12}$/.test(req.params.id)) return fail(res, 404, 'not_found');
        try { await work(req, res); }
        catch (problem) {
          if (problem.code === '23505') return fail(res, 409, 'conflict', { fields: { username: 'That username is already taken.' } });
          if (problem.status) return fail(res, problem.status, problem.message, { fields: problem.fields ?? {} });
          throw problem;
        }
      });

      router.get('/staff-accounts', admin, handle(async (req, res) => {
        const { rows } = await database.query(select + (req.query.includeDeleted === 'true' ? '' : ' WHERE x.account_id IS NULL')
          + ' ORDER BY lower(a.username)', [issuer]);
        const accounts = [];
        // Bound provider concurrency; one unavailable identity does not hide the directory.
        for (let index = 0; index < rows.length; index += 4) {
          accounts.push(...await Promise.all(rows.slice(index, index + 4).map(async row => {
            const item = account(row);
            if (row.subject) {
              try {
                const info = await directory.get(row.subject);
                item.email = info.email;
                item.mfaStatus = info.mfaStatus;
              } catch { /* Unknown is honest when provider access or a lookup fails. */ }
            }
            return item;
          })));
        }
        res.json({ accounts });
      }));

      router.patch('/staff-accounts/:id', write, handle(async (req, res) => {
        const body = req.body ?? {}, fields = {};
        if (!Object.keys(body).length || Object.keys(body).some(key => !['username','displayName','role','active'].includes(key)))
          throw error(422, 'validation');
        if (body.username !== undefined && (typeof body.username !== 'string' || !USERNAME_PATTERN.test(body.username))) fields.username = 'Use 3–32 letters, numbers, dots, dashes or underscores.';
        if (body.displayName !== undefined && (typeof body.displayName !== 'string' || body.displayName.length > 80)) fields.displayName = 'Use up to 80 characters.';
        if (body.role !== undefined && !ROLES.includes(body.role)) fields.role = 'Choose a staff role.';
        if (body.active !== undefined && typeof body.active !== 'boolean') fields.active = 'Choose active or disabled.';
        if (Object.keys(fields).length) throw error(422, 'validation', fields);
        const saved = await change(req, async (query, target, actor) => {
          const active = body.active ?? target.active, role = body.role ?? target.role;
          if (target.active && target.role === 'Admin' && (!active || role !== 'Admin')) {
            const { rows: [other] } = await query(`SELECT a.id FROM staff_account a
              JOIN staff_cognito_identity i ON i.account_id=a.id AND i.issuer=$1
              WHERE a.id<>$2 AND a.active AND a.role='Admin' LIMIT 1`, [issuer, target.id]);
            if (!other) throw error(409, 'last_admin');
          }
          await query(`UPDATE staff_account SET username=$2,display_name=$3,role=$4,active=$5 WHERE id=$1`,
          [target.id, body.username ?? target.username, body.displayName ?? target.display_name, role, active]);
          const details = {};
          for (const [key, old] of Object.entries({ username: target.username, displayName: target.display_name, role: target.role, active: target.active }))
            if (body[key] !== undefined && body[key] !== old) details[key] = { before: old, after: body[key] };
          if (Object.keys(details).length) {
            await event(query, actor, target.id, 'updated', details);
            if (details.username || details.role || details.active?.after === false)
              await query('DELETE FROM staff_session WHERE account_id=$1', [target.id]);
          }
          return account({ ...target, username: body.username ?? target.username, display_name: body.displayName ?? target.display_name, role, active });
        });
        res.json({ account: saved });
      }));

      router.delete('/staff-accounts/:id', write, handle(async (req, res) => {
        if (req.body?.confirmDelete !== true) throw error(422, 'confirm_delete');
        await change(req, async (query, target, actor) => {
          if (target.active) throw error(409, 'disable_first');
          await query('INSERT INTO staff_auth.staff_account_archive(account_id,archived_by) VALUES($1,$2)', [target.id, actor]);
          await query('DELETE FROM staff_session WHERE account_id=$1', [target.id]);
          await event(query, actor, target.id, 'deleted');
        });
        res.json({ deleted: true });
      }));

      router.post('/staff-accounts/:id/password', write, handle(async (req, res) => {
        const password = req.body?.password;
        if (typeof password !== 'string' || password.length < 14 || password.length > 128
            || /\s/.test(password) || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password) || !/[^A-Za-z0-9]/.test(password)
            || Object.keys(req.body).some(key => key !== 'password'))
          throw error(422, 'validation', { password: 'Use 14–128 characters with uppercase, lowercase, numbers and a symbol.' });
        // Revoke app sessions before the external operation, even if its outcome is uncertain.
        const target = await change(req, async (query, target, actor) => {
          if (!target.subject) throw error(409, 'identity_required');
          await query('DELETE FROM staff_session WHERE account_id=$1', [target.id]);
          await event(query, actor, target.id, 'password_requested');
          return { ...target, actor };
        });
        try { await directory.setPassword(target.subject, password); }
        catch (problem) {
          await event(database.query, target.actor, target.id, 'password_unconfirmed');
          if (['InvalidPasswordException','PasswordHistoryPolicyViolationException'].includes(problem.name))
            throw error(422, 'validation', { password: 'Choose a new 14–128 character password with uppercase, lowercase, numbers and a symbol.' });
          throw error(503, 'password_unconfirmed');
        }
        await event(database.query, target.actor, target.id, 'password_changed');
        res.json({ changed: true });
      }));
    },
  };
}
