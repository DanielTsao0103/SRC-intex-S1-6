// Staff sessions for the Beanstalk server, with required Cognito MFA.
// - Staff accounts are provisioned privately.
// - Sessions: random token in an HttpOnly cookie, SHA-256 stored.
// - Writes need a per-session CSRF token and a matching Origin header.
// The module only needs a `query(text, params) => { rows }` function, so it can be tested
// against any PostgreSQL engine and never touches AWS or secrets itself.
import crypto from 'node:crypto';
import { promisify } from 'node:util';
import express from 'express';

const scrypt = promisify(crypto.scrypt);
const SCRYPT = { N: 16384, r: 8, p: 1, keylen: 64, maxmem: 64 * 1024 * 1024 };
export const ROLES = ['Admin', 'Editor', 'Viewer'];
export const USERNAME_PATTERN = /^[A-Za-z0-9._-]{3,32}$/;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;

const b64 = (buffer) => buffer.toString('base64url');
export async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const key = await scrypt(password, salt, SCRYPT.keylen, SCRYPT);
  return `scrypt$${SCRYPT.N}$${SCRYPT.r}$${SCRYPT.p}$${b64(salt)}$${b64(key)}`;
}
export async function verifyPassword(password, stored) {
  const [scheme, n, r, p, salt, hash] = String(stored).split('$');
  if (scheme !== 'scrypt' || !salt || !hash) return false;
  const expected = Buffer.from(hash, 'base64url');
  const actual = await scrypt(password, Buffer.from(salt, 'base64url'), expected.length, { N: +n, r: +r, p: +p, maxmem: SCRYPT.maxmem });
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}
const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');

export function validateNewAccount({ username, password, role, displayName }) {
  const errors = {};
  if (typeof username !== 'string' || !USERNAME_PATTERN.test(username)) errors.username = '3 to 32 characters: letters, numbers, dot, dash or underscore.';
  if (typeof password !== 'string' || password.length < PASSWORD_MIN || password.length > PASSWORD_MAX) errors.password = `${PASSWORD_MIN} to ${PASSWORD_MAX} characters.`;
  if (!ROLES.includes(role)) errors.role = `Role must be one of ${ROLES.join(', ')}.`;
  if (displayName !== undefined && (typeof displayName !== 'string' || displayName.length > 80)) errors.displayName = 'Up to 80 characters.';
  return errors;
}

export async function createAccount(query, { username, password, role, displayName = '', createdBy = null }) {
  const errors = validateNewAccount({ username, password, role, displayName });
  if (Object.keys(errors).length) return { ok: false, status: 422, errors };
  const hash = await hashPassword(password);
  try {
    const { rows: [row] } = await query(
      `INSERT INTO staff_account (username, display_name, role, password_hash, created_by)
       VALUES ($1, $2, $3, $4, $5) RETURNING id, username, display_name, role, active, created_at`,
      [username, displayName, role, hash, createdBy]);
    return { ok: true, account: publicAccount(row) };
  } catch (error) {
    if (error?.code === '23505') return { ok: false, status: 409, errors: { username: 'That username is already taken.' } };
    throw error;
  }
}
const publicAccount = (row) => ({ id: String(row.id), username: row.username, displayName: row.display_name, role: row.role, active: row.active,
  createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
  lastLoginAt: row.last_login_at instanceof Date ? row.last_login_at.toISOString() : row.last_login_at ?? null });

export function createAuthRouter({ query, registerFeatures, appOrigin = process.env.APP_ORIGIN, secureCookie = process.env.SESSION_COOKIE_SECURE === 'true' ? true : process.env.SESSION_COOKIE_SECURE === 'false' ? false : undefined,
  cognito = null, challenge = null, inviteStaff = null, staffAccounts = null, fixtureLogin = null, idleMs = 2 * 60 * 60 * 1000, absoluteMs = 12 * 60 * 60 * 1000, now = () => Date.now() } = {}) {
  const router = express.Router();
  // Only the isolated integration-test harness supplies this adapter. It is absent from the ZIP.
  const fixture = !cognito && typeof fixtureLogin === 'function';
  // Unless forced, the Secure flag follows the request: HTTPS (directly or via the load balancer's
  // X-Forwarded-Proto) gets a __Host- Secure cookie, plain HTTP gets a plain one so login still works.
  const isSecure = (req) => cognito ? true : secureCookie ?? (req.secure || req.get('x-forwarded-proto')?.split(',')[0].trim() === 'https');
  const nameFor = (secure) => secure ? '__Host-src_session' : 'src_session';
  const failures = new Map();
  const WINDOW = 15 * 60 * 1000, MAX_PER_NAME = 5, MAX_PER_IP = 30;

  const throttled = (keys) => keys.some(([key, max]) => (failures.get(key) ?? []).filter(t => now() - t < WINDOW).length >= max);
  const noteFailure = (keys) => keys.forEach(([key]) => failures.set(key, [...(failures.get(key) ?? []).filter(t => now() - t < WINDOW), now()]));
  const clearFailures = (key) => failures.delete(key);

  router.use((_req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
  if (cognito) router.use((req, res, next) => {
    if (`${req.protocol}://${req.get('host')}` !== cognito.origin) return fail(res, 400, 'https_required');
    next();
  });
  router.post('/pages/:id/draft', express.json({ limit: '84kb' }));
  router.post('/startups', express.json({ limit: '16kb' }));
  router.post(['/pages/images', '/consents/photos'], express.json({ limit: '440kb' }));
  router.post('/consents/photos/:id', express.json({ limit: '640kb' }));
  router.post('/metrics/tickers/public/inquiries', express.json({ limit: '256kb' }));
  const parseStaffBody = express.json({ limit: '4kb' });
  const parseInquiryBody = express.json({ limit: '24kb' });
  const parseFieldBody = express.json({ limit: '1mb' });
  router.use((req, res, next) => {
    const field = req.path === '/field/records' || req.path.startsWith('/field/records/');
    const parser = field ? parseFieldBody : req.method === 'POST' && ['/inquiries', '/inquiry-partnership'].includes(req.path) ? parseInquiryBody : parseStaffBody;
    return parser(req, res, next);
  });
  router.use((error, _req, res, next) => error ? res.status(error.status === 413 ? 413 : 400).json({ status: 'error', code: 'bad_request' }) : next());

  const fail = (res, status, code, extra = {}) => res.status(status).json({ status: 'error', code, ...extra });
  function originOk(req) {
    const origin = req.get('origin');
    if (!origin) return false;
    try { return cognito ? origin === cognito.origin : appOrigin ? origin === appOrigin : new URL(origin).host === req.get('host'); } catch { return false; }
  }
  const readCookie = (req) => { const name = nameFor(isSecure(req)); return (req.get('cookie') ?? '').split(';').map(s => s.trim()).find(s => s.startsWith(`${name}=`))?.slice(name.length + 1); };
  function setCookie(res, token, maxAgeMs) {
    const secure = isSecure(res.req);
    res.append('Set-Cookie', `${nameFor(secure)}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${Math.floor(maxAgeMs / 1000)}${secure ? '; Secure' : ''}`);
  }

  async function currentSession(req) {
    if (!cognito && !fixture) return null;
    const token = readCookie(req);
    if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
    const { rows: [row] } = await query(
      `SELECT s.token_hash, s.csrf_token, s.created_at, s.last_seen_at, a.id, a.username, a.display_name, a.role, a.active
       FROM staff_session s JOIN staff_account a ON a.id = s.account_id WHERE s.token_hash = $1
       ${cognito ? `AND s.cognito_issuer = $2 AND EXISTS (SELECT 1 FROM staff_cognito_identity i
          WHERE i.account_id = a.id AND i.issuer = s.cognito_issuer AND i.subject = s.cognito_subject)` : ''}`,
      cognito ? [sha256(token), cognito.issuer] : [sha256(token)]);
    if (!row || !row.active) return null;
    const t = now();
    if (t - new Date(row.created_at).getTime() > absoluteMs || t - new Date(row.last_seen_at).getTime() > idleMs) {
      await query('DELETE FROM staff_session WHERE token_hash = $1', [row.token_hash]);
      return null;
    }
    if (t - new Date(row.last_seen_at).getTime() > 60_000) await query('UPDATE staff_session SET last_seen_at = $2 WHERE token_hash = $1', [row.token_hash, new Date(t)]);
    return { tokenHash: row.token_hash, csrf: row.csrf_token, mfaVerified:Boolean(cognito), user: { id: String(row.id), username: row.username, displayName: row.display_name, role: row.role } };
  }
  const signedOut = () => ({ authenticated: false, ...(!fixture && { signInMethod: !cognito ? 'unavailable' : cognito.inApp ? 'cognito-app' : 'cognito' }) });
  const summary = (session) => ({ ...signedOut(), authenticated: true, user: session.user, csrfToken: session.csrf,
    ...(staffAccounts && session.user.role === 'Admin' && { canManageStaff: true }),
    ...(inviteStaff && session.user.role === 'Admin' && { canInviteStaff: true }) });
  const wrap = (handler) => (req, res) => Promise.resolve(handler(req, res)).catch(() => { if (!res.headersSent) fail(res, 503, 'unavailable'); });

  // Requires a session, a matching Origin and the per-session CSRF header for writes.
  const guardMw = ({ roles, write = false } = {}) => async (req, res, next) => {
    try {
      const session = await currentSession(req);
      if (!session) return fail(res, 401, 'unauthenticated');
      if (write && (!originOk(req) || req.get('x-csrf-token') !== session.csrf)) return fail(res, 403, 'forbidden');
      if (roles && !roles.includes(session.user.role)) return fail(res, 403, 'forbidden');
      req.session = session;
      next();
    } catch { fail(res, 503, 'unavailable'); }
  };

  router.get('/session', wrap(async (req, res) => {
    const session = await currentSession(req);
    res.json(session ? summary(session) : signedOut());
  }));

  if (cognito?.inApp) router.post('/session/challenge', wrap(async (req, res) => {
    if (!originOk(req)) return fail(res, 403, 'forbidden');
    if (!req.is('application/json')) return fail(res, 400, 'bad_request');
    const keys = [[`i:${req.ip}`, MAX_PER_IP]];
    if (typeof req.body?.username === 'string') keys.push([`n:${req.body.username.toLowerCase()}`, MAX_PER_NAME]);
    if (throttled(keys)) return fail(res, 429, 'rate_limited');
    await challenge(req, res, router.issueCognitoSession);
    if (res.statusCode >= 400 && res.statusCode < 500) noteFailure(keys);
    else if (res.statusCode === 200 && keys.length > 1) clearFailures(keys[1][0]);
  }));

  if (fixture) fixtureLogin({ router, query, now, wrap, fail, originOk, MAX_PER_NAME, MAX_PER_IP,
    throttled, noteFailure, clearFailures, WINDOW, absoluteMs, sha256, setCookie });
  else router.post('/session/login', (_req, res) => fail(res, 409, 'cognito_required'));

  router.post('/session/logout', guardMw({ write: true }), wrap(async (req, res) => {
    await query('DELETE FROM staff_session WHERE token_hash = $1', [req.session.tokenHash]);
    setCookie(res, '', 0);
    if (!cognito || cognito.inApp) return res.json(signedOut());
    const revokeProviderSession = new URL('/logout', cognito.provider);
    revokeProviderSession.search = new URLSearchParams({
      client_id: cognito.clientId, logout_uri: `${cognito.origin}/`,
    }).toString();
    res.json({ ...signedOut(), redirectTo: revokeProviderSession.toString() });
  }));

  staffAccounts?.register(router, { requireStaff: guardMw, wrap, fail });
  router.get('/staff-accounts', guardMw({ roles: ['Admin'] }), wrap(async (_req, res) => {
    const { rows } = await query(`SELECT a.id, a.username, a.display_name, a.role, a.active, a.created_at, a.last_login_at
      ${cognito ? ', EXISTS (SELECT FROM staff_cognito_identity i WHERE i.account_id = a.id AND i.issuer = $1) AS linked' : ''}
      FROM staff_account a ORDER BY lower(a.username)`, cognito ? [cognito.issuer] : []);
    res.json({ accounts: rows.map(row => ({ ...publicAccount(row), ...(cognito && { identityLinked: row.linked }) })) });
  }));

  router.post('/staff-accounts', guardMw({ roles: ['Admin'], write: true }), wrap(async (req, res) => {
    const body = req.body ?? {};
    if (!fixture) {
      if (!cognito?.inApp || !inviteStaff) return fail(res, 409, 'cognito_provisioning_required');
      const result = await inviteStaff(body, req.session.tokenHash);
      if (!result.account) return fail(res, result.status, result.code, { fields: result.fields });
      return res.status(201).set('Location', `/api/v1/staff-accounts/${result.account.id}`).json({ account: publicAccount(result.account) });
    }
    const result = await createAccount(query, { username: body.username, password: body.password, role: body.role, displayName: body.displayName ?? '', createdBy: Number(req.session.user.id) });
    if (!result.ok) return fail(res, result.status, result.status === 409 ? 'conflict' : 'validation', { fields: result.errors });
    res.status(201).set('Location', `/api/v1/staff-accounts/${result.account.id}`).json({ account: result.account });
  }));

  router.patch('/staff-accounts/:id', guardMw({ roles: ['Admin'], write: true }), wrap(async (req, res) => {
    if (!/^\d{1,12}$/.test(req.params.id)) return fail(res, 404, 'not_found');
    const { active, role, password } = req.body ?? {};
    if (!fixture && password !== undefined) return fail(res, 409, 'cognito_provisioning_required');
    const { rows: [target] } = await query('SELECT id, role, active FROM staff_account WHERE id = $1', [req.params.id]);
    if (!target) return fail(res, 404, 'not_found');
    const fields = {};
    if (active !== undefined && typeof active !== 'boolean') fields.active = 'Must be true or false.';
    if (role !== undefined && !ROLES.includes(role)) fields.role = `Role must be one of ${ROLES.join(', ')}.`;
    if (password !== undefined && (typeof password !== 'string' || password.length < PASSWORD_MIN || password.length > PASSWORD_MAX)) fields.password = `${PASSWORD_MIN} to ${PASSWORD_MAX} characters.`;
    if (Object.keys(fields).length) return fail(res, 422, 'validation', { fields });
    const losesAdmin = target.role === 'Admin' && target.active && ((active === false) || (role !== undefined && role !== 'Admin'));
    if (losesAdmin) {
      const { rows: [{ count }] } = await query(`SELECT count(*) AS count FROM staff_account a
        WHERE role = 'Admin' AND active AND id <> $1
        ${cognito ? 'AND EXISTS (SELECT FROM staff_cognito_identity i WHERE i.account_id = a.id AND i.issuer = $2)' : ''}`,
      cognito ? [target.id, cognito.issuer] : [target.id]);
      if (Number(count) === 0) return fail(res, 409, 'last_admin', { fields: { role: 'Keep at least one active Admin.' } });
    }
    if (active !== undefined) await query('UPDATE staff_account SET active = $2 WHERE id = $1', [target.id, active]);
    if (role !== undefined) await query('UPDATE staff_account SET role = $2 WHERE id = $1', [target.id, role]);
    if (password !== undefined) await query('UPDATE staff_account SET password_hash = $2 WHERE id = $1', [target.id, await hashPassword(password)]);
    // Any security-relevant change signs that account out everywhere.
    if (active === false || role !== undefined || password !== undefined) await query('DELETE FROM staff_session WHERE account_id = $1', [target.id]);
    const { rows: [row] } = await query('SELECT id, username, display_name, role, active, created_at, last_login_at FROM staff_account WHERE id = $1', [target.id]);
    res.json({ account: publicAccount(row) });
  }));

  registerFeatures?.(router, { requireStaff: guardMw, originOk, fail, wrap });
  router.use((_req, res) => fail(res, 404, 'not_found'));
  if (cognito) router.issueCognitoSession = async (req, res, subject) => {
    const token = crypto.randomBytes(32).toString('base64url');
    const csrf = crypto.randomBytes(24).toString('base64url');
    const issued = new Date(now());
    const previousToken = readCookie(req);
    const previousHash = /^[A-Za-z0-9_-]{43}$/.test(previousToken ?? '') ? sha256(previousToken) : null;
    const { rows } = await query(`WITH linked_staff AS (
        UPDATE staff_account a SET last_login_at = $5 FROM staff_cognito_identity i
        WHERE i.issuer = $1 AND i.subject = $2 AND i.account_id = a.id AND a.active RETURNING a.id
      ), revoked AS (
        DELETE FROM staff_session WHERE (token_hash = $7 OR expires_at <= $5)
        AND EXISTS (SELECT 1 FROM linked_staff)
      )
      INSERT INTO staff_session (token_hash, account_id, csrf_token, created_at, last_seen_at, expires_at, cognito_issuer, cognito_subject)
      SELECT $3, id, $4, $5, $5, $6, $1, $2 FROM linked_staff RETURNING token_hash`,
    [cognito.issuer, subject, sha256(token), csrf, issued, new Date(issued.getTime() + absoluteMs), previousHash]);
    if (!rows.length) return false;
    setCookie(res, token, absoluteMs);
    return true;
  };
  return router;
}
