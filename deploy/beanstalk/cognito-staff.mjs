import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { CognitoJwtVerifier } from 'aws-jwt-verify';

const ACR = 'urn:cognito:loa:4';
const LOGIN_PAGE = '/#/login';
const COOKIE = '__Host-src_staff_flow';
const TTL = 600;
const OPAQUE_TOKEN = /^[A-Za-z0-9_-]{43}$/;
const random = () => randomBytes(32).toString('base64url');
const digest = (value) => createHash('sha256').update(value).digest('hex');

export function readStaffAuthConfig(env) {
  const mode = env.STAFF_AUTH_MODE;
  // Missing or obsolete settings leave staff access unavailable. Public intake can still run.
  if (mode === undefined || mode === 'password') {
    if (mode === undefined && Object.keys(env).some(key => key.startsWith('STAFF_COGNITO_'))) {
      throw new Error('Set STAFF_AUTH_MODE explicitly when Cognito is configured');
    }
    return null;
  }
  const inApp = mode === 'cognito-app';
  if (!inApp && mode !== 'cognito') throw new Error('Invalid STAFF_AUTH_MODE');
  const { APP_ORIGIN, STAFF_COGNITO_DOMAIN, STAFF_COGNITO_POOL_ID, STAFF_COGNITO_CLIENT_ID,
    STAFF_COGNITO_CLIENT_SECRET } = env;
  const pool = /^([a-z]+-[a-z]+-\d)_\w+$/.exec(STAFF_COGNITO_POOL_ID ?? '');
  const origin = new URL(APP_ORIGIN);
  const provider = inApp ? null : new URL(STAFF_COGNITO_DOMAIN);
  if (origin.protocol !== 'https:' || origin.origin !== APP_ORIGIN || !pool
      || (provider && (provider.protocol !== 'https:' || provider.origin !== STAFF_COGNITO_DOMAIN
        || !provider.hostname.endsWith(`.auth.${pool[1]}.amazoncognito.com`) || provider.port))
      || !/^[a-z0-9]+$/.test(STAFF_COGNITO_CLIENT_ID ?? '') || !STAFF_COGNITO_CLIENT_SECRET) {
    throw new Error('Invalid staff Cognito configuration');
  }
  return {
    origin: origin.origin, host: origin.host, provider: provider?.origin, inApp, poolId: STAFF_COGNITO_POOL_ID,
    issuer: `https://cognito-idp.${pool[1]}.amazonaws.com/${STAFF_COGNITO_POOL_ID}`,
    clientId: STAFF_COGNITO_CLIENT_ID, clientSecret: STAFF_COGNITO_CLIENT_SECRET,
  };
}

// Both sign-in methods require the same signed, fresh evidence of password and OTP.
export function hasStaffMfa(claims, started, now) {
  const { acr, amr, auth_time: authTime, sub } = claims;
  return acr === ACR && Array.isArray(amr) && ['pwd', 'otp', 'mfa'].every(method => amr.includes(method))
    && claims.identities === undefined && !amr.includes('fed') && typeof sub === 'string' && Boolean(sub)
    && Number.isInteger(authTime) && authTime * 1000 >= new Date(started).getTime() - 60_000
    && authTime * 1000 <= now + 60_000;
}

export function mountCognitoStaffRoutes(app, { config, query, issueSession, now = Date.now, enableEnrollment = false,
  fetchToken = fetch, verifier = CognitoJwtVerifier.create({
    userPoolId: config.poolId, tokenUse: 'id', clientId: config.clientId,
  }) }) {
  const redirectUri = `${config.origin}/auth/callback`;
  const flowFlags = { secure: true, httpOnly: true, sameSite: 'lax', path: '/' };
  const route = (handler) => async (req, res) => {
    res.set({ 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
    if (`${req.protocol}://${req.get('host')}` !== config.origin) return res.sendStatus(400);
    try { await handler(req, res); }
    catch {
      if (!res.headersSent) res.redirect(303, `${LOGIN_PAGE}?staffAuth=unavailable`);
    }
  };

  const begin = (enrolling) => route(async (_req, res) => {
    const state = random(), browserToken = random(), nonce = random(), verifierSecret = random();
    const created = new Date(now());
    await query(`WITH cleanup AS (DELETE FROM staff_cognito_flow WHERE expires_at <= $5)
      INSERT INTO staff_cognito_flow (state_hash, browser_hash, nonce, verifier, created_at, expires_at)
      VALUES ($1, $2, $3, $4, $5, $6)`,
    [digest(state), digest(browserToken), nonce, verifierSecret, created, new Date(created.getTime() + TTL * 1000)]);
    const url = new URL('/oauth2/authorize', config.provider);
    url.search = new URLSearchParams({
      response_type: 'code', client_id: config.clientId, redirect_uri: redirectUri, scope: 'openid',
      state, nonce, code_challenge_method: 'S256',
      code_challenge: createHash('sha256').update(verifierSecret).digest('base64url'),
      // A new invitee cannot satisfy a step-up request until Cognito has registered
      // the first authenticator. Both paths still require signed MFA proof below.
      ...(enrolling ? {} : { acr_values: ACR }), prompt: 'login', max_age: String(TTL),
    }).toString();
    res.cookie(COOKIE, browserToken, { ...flowFlags, maxAge: TTL * 1000 });
    res.redirect(303, url.toString());
  });
  app.get('/auth/login', begin(false));
  if (enableEnrollment) app.get('/auth/enroll', begin(true));

  app.get('/auth/callback', route(async (req, res) => {
    const fail = (reason) => res.redirect(303, `${LOGIN_PAGE}?staffAuth=${reason}`);
    const { state, code } = req.query;
    const browserToken = (req.get('cookie') ?? '').split(';').map(value => value.trim())
      .find(value => value.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
    if (typeof state !== 'string' || !OPAQUE_TOKEN.test(state) || !OPAQUE_TOKEN.test(browserToken ?? '')) {
      return fail('restart');
    }
    const { rows: [flow] } = await query(`DELETE FROM staff_cognito_flow
      WHERE state_hash = $1 AND browser_hash = $2 AND expires_at > $3
      RETURNING nonce, verifier, created_at`, [digest(state), digest(browserToken), new Date(now())]);
    if (!flow) return fail('restart');
    res.clearCookie(COOKIE, flowFlags);
    if (req.query.error !== undefined || typeof code !== 'string' || !code || code.length > 4096) return fail('restart');
    const response = await fetchToken(new URL('/oauth2/token', config.provider), {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(7000),
      headers: {
        Authorization: `Basic ${Buffer.from(`${config.clientId}:${config.clientSecret}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: redirectUri,
        code_verifier: flow.verifier }),
    });
    if (!response.ok) return fail('restart');
    const { id_token: idToken } = await response.json();
    if (typeof idToken !== 'string') return fail('restart');
    let claims;
    try { claims = await verifier.verify(idToken); }
    catch { return fail('restart'); }
    if (typeof claims.nonce !== 'string' || claims.nonce.length !== flow.nonce.length
        || !timingSafeEqual(Buffer.from(digest(claims.nonce)), Buffer.from(digest(flow.nonce)))) return fail('restart');
    if (!hasStaffMfa(claims, flow.created_at, now())) return fail('mfa_required');
    if (!await issueSession(req, res, claims.sub)) return fail('staff_access');
    res.redirect(303, LOGIN_PAGE);
  }));
}
