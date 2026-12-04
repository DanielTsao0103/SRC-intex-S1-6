// Only Cognito verifies the password and authenticator. The browser receives no AWS tokens.
import { createHash, createHmac, randomBytes } from 'node:crypto';
import { AssociateSoftwareTokenCommand, CognitoIdentityProviderClient, InitiateAuthCommand,
  RespondToAuthChallengeCommand, VerifySoftwareTokenCommand } from '@aws-sdk/client-cognito-identity-provider';
import { CognitoJwtVerifier } from 'aws-jwt-verify';
import QRCode from 'qrcode';
import { hasStaffMfa } from './cognito-staff.mjs';

const cookie = '__Host-src_staff_challenge';
const flags = { httpOnly: true, secure: true, sameSite: 'strict', path: '/' };
const random = () => randomBytes(32).toString('base64url');
const hash = value => createHash('sha256').update(value).digest('hex');
const opaque = value => typeof value === 'string' && /^[a-zA-Z0-9_-]{43}$/.test(value);
const password = value => typeof value === 'string' && value.length > 0 && value.length <= 256;
const lifetime = 10 * 60_000;

export function createStaffChallenge({ config, query, now = Date.now, resolveUsername = null,
  client = new CognitoIdentityProviderClient({ region: config.poolId.split('_')[0], maxAttempts: 1 }),
  verifier = CognitoJwtVerifier.create({ userPoolId: config.poolId, clientId: config.clientId, tokenUse: 'id' }),
}) {
  const send = command => client.send(command, { abortSignal: AbortSignal.timeout(9000) });
  const clientId = config.clientId;
  const identity = username => ({
    USERNAME: username,
    ...(config.clientSecret && { SECRET_HASH: createHmac('sha256', config.clientSecret)
      .update(username + clientId).digest('base64') }),
  });

  return async (req, res, issueSession) => {
    res.set({ 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
    const fail = (status, code) => res.status(status).json({ code });
    const restart = () => fail(409, 'restart');
    const body = req.body ?? {};
    let started = new Date(now()), username, step, session, attempts = 0;
    const respond = (name, fields, current = session) => send(new RespondToAuthChallengeCommand({
      ClientId: clientId, ChallengeName: name, Session: current,
      ChallengeResponses: { ...identity(username), ...fields },
    }));

    // Consume each flow once across the fleet. Keep the provider session in PostgreSQL,
    // separate from the browser's opaque form reference and HttpOnly cookie.
    async function waitFor(next, providerSession, extra = {}) {
      const ttl = started.getTime() + lifetime - now();
      if (!providerSession || ttl <= 0 || attempts >= 5) return restart();
      const flow = random(), binding = random();
      const metadata = JSON.stringify({ step: next, username, attempts, clientId, issuer: config.issuer });
      await query(`WITH cleanup AS (DELETE FROM staff_cognito_flow WHERE expires_at <= $7)
        INSERT INTO staff_cognito_flow (state_hash,browser_hash,nonce,verifier,created_at,expires_at)
        VALUES ($1,$2,$3,$4,$5,$6)`, [hash(flow), hash(binding), metadata, providerSession,
        started, new Date(started.getTime() + lifetime), new Date(now())]);
      res.cookie(cookie, binding, { ...flags, maxAge: ttl });
      return res.json({ step: next, flow, expiresIn: Math.floor(ttl / 1000), ...extra });
    }

    try {
      let response;
      if (body.step === 'password') {
        username = body.username;
        if (typeof username !== 'string' || !/^[a-zA-Z0-9._-]{3,32}$/.test(username) || !password(body.password)) {
          return fail(401, 'invalid_credentials');
        }
        // Staff may rename their website login without replacing their Cognito identity.
        if (resolveUsername) {
          username = await resolveUsername(username);
          if (!username) return fail(401, 'invalid_credentials');
        }
        response = await send(new InitiateAuthCommand({
          AuthFlow: 'USER_PASSWORD_AUTH', ClientId: clientId,
          AuthParameters: { ...identity(username), PASSWORD: body.password },
        }));
      } else {
        const binding = (req.get('cookie') ?? '').split(';').map(s => s.trim())
          .find(s => s.startsWith(cookie + '='))?.slice(cookie.length + 1);
        if (!opaque(binding) || !opaque(body.flow)) return restart();
        const { rows: [flow] } = await query(`DELETE FROM staff_cognito_flow
          WHERE state_hash=$1 AND browser_hash=$2 AND expires_at>$3 RETURNING nonce,verifier,created_at`,
        [hash(body.flow), hash(binding), new Date(now())]);
        if (!flow) return restart();
        res.clearCookie(cookie, flags);
        if (body.step === 'cancel') return res.json({ step: 'password' });
        const saved = JSON.parse(flow.nonce);
        if (saved.clientId !== clientId || saved.issuer !== config.issuer || body.step !== saved.step) return restart();
        ({ username, step, attempts } = saved);
        started = new Date(flow.created_at);
        session = flow.verifier;
        if (step === 'new-password') {
          if (!password(body.newPassword)) return restart();
          response = await respond('NEW_PASSWORD_REQUIRED', { NEW_PASSWORD: body.newPassword });
        } else {
          if (typeof body.code !== 'string' || !/^\d{6}$/.test(body.code)) return restart();
          if (step === 'setup') {
            const verified = await send(new VerifySoftwareTokenCommand({ Session: session, UserCode: body.code }));
            if (verified.Status !== 'SUCCESS' || !verified.Session) return restart();
            response = await respond('MFA_SETUP', {}, verified.Session);
          } else if (step === 'code') {
            response = await respond('SOFTWARE_TOKEN_MFA', { SOFTWARE_TOKEN_MFA_CODE: body.code });
          } else return restart();
        }
      }

      if (response.ChallengeName) {
        if (step === 'code' || step === 'setup') return restart();
        username = response.ChallengeParameters?.USERNAME || username;
        if (response.ChallengeName === 'NEW_PASSWORD_REQUIRED' && !step) return waitFor('new-password', response.Session);
        if (response.ChallengeName === 'SOFTWARE_TOKEN_MFA') return waitFor('code', response.Session);
        if (response.ChallengeName !== 'MFA_SETUP' || !response.Session) return restart();
        const setup = await send(new AssociateSoftwareTokenCommand({ Session: response.Session }));
        if (!/^[A-Z2-7]{16,128}$/.test(setup.SecretCode ?? '') || !setup.Session) return restart();
        const issuer = encodeURIComponent('SR&C');
        const uri = `otpauth://totp/${issuer}:${encodeURIComponent(username)}?secret=${setup.SecretCode}&issuer=${issuer}`;
        const qr = await QRCode.toDataURL(uri, { margin: 4, width: 256 });
        return waitFor('setup', setup.Session, { qr, key: setup.SecretCode });
      }

      // A password result alone never opens the workspace, even if pool settings drift.
      if (!['code', 'setup'].includes(step) || !response.AuthenticationResult?.IdToken) return restart();
      const claims = await verifier.verify(response.AuthenticationResult.IdToken);
      if (!hasStaffMfa(claims, started, now())) return fail(403, 'mfa_required');
      if (!await issueSession(req, res, claims.sub)) return fail(403, 'staff_access');
      return res.json({ step: 'complete' });
    } catch (error) {
      if (['TooManyRequestsException', 'LimitExceededException'].includes(error.name)) return fail(429, 'rate_limited');
      if (session && ((['code', 'setup'].includes(step) && error.name === 'CodeMismatchException')
          || (step === 'new-password' && error.name === 'InvalidPasswordException'))) {
        attempts++;
        return waitFor(step, session, { retry: true, ...(step !== 'new-password' && { code: 'mfa_code_mismatch' }) });
      }
      if (['UserNotFoundException', 'NotAuthorizedException', 'PasswordResetRequiredException',
        'UserNotConfirmedException'].includes(error.name)) return step ? restart() : fail(401, 'invalid_credentials');
      return fail(503, 'unavailable');
    }
  };
}
