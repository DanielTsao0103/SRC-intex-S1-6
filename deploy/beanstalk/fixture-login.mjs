// Synthetic first-factor fixture for unrelated CRUD tests. Never packaged or imported by the server.
import crypto from 'node:crypto';
import { createAuthRouter as routerWithMfa, hashPassword, verifyPassword, PASSWORD_MAX } from './auth.mjs';

export function createAuthRouter(options) {
  return routerWithMfa({ ...options, fixtureLogin });
}

function fixtureLogin({ router, query, now, wrap, fail, originOk, MAX_PER_NAME, MAX_PER_IP,
  throttled, noteFailure, clearFailures, WINDOW, absoluteMs, sha256, setCookie }) {
  let dummyHash;
  router.post('/session/login', wrap(async (req, res) => {
    if (!originOk(req)) return fail(res, 403, 'forbidden');
    const { username, password } = req.body ?? {};
    if (typeof username !== 'string' || typeof password !== 'string' || !username || !password || username.length > 64 || password.length > PASSWORD_MAX) return fail(res, 422, 'validation');
    const nameKey = `n:${username.toLowerCase()}`, ipKey = `i:${req.ip}`;
    const keys = [[nameKey, MAX_PER_NAME], [ipKey, MAX_PER_IP]];
    if (throttled(keys)) return fail(res, 429, 'rate_limited', { retryAfterSeconds: Math.ceil(WINDOW / 1000) }) ;
    const { rows: [account] } = await query('SELECT id, username, display_name, role, active, password_hash FROM staff_account WHERE lower(username) = lower($1)', [username]);
    dummyHash ??= await hashPassword(crypto.randomBytes(12).toString('hex'));
    const valid = await verifyPassword(password, account?.password_hash ?? dummyHash);
    if (!account || !account.active || !valid) { noteFailure(keys); return fail(res, 401, 'invalid_credentials'); }
    clearFailures(nameKey);
    const token = crypto.randomBytes(32).toString('base64url'), csrf = crypto.randomBytes(24).toString('base64url');
    await query('DELETE FROM staff_session WHERE expires_at < $1', [new Date(now())]);
    const issued = new Date(now());
    await query('INSERT INTO staff_session (token_hash, account_id, csrf_token, created_at, last_seen_at, expires_at) VALUES ($1, $2, $3, $4, $4, $5)', [sha256(token), account.id, csrf, issued, new Date(now() + absoluteMs)]);
    await query('UPDATE staff_account SET last_login_at = $2 WHERE id = $1', [account.id, new Date(now())]);
    setCookie(res, token, absoluteMs);
    res.json({ authenticated: true, user: { id: String(account.id), username: account.username, displayName: account.display_name, role: account.role }, csrfToken: csrf });
  }));
}
