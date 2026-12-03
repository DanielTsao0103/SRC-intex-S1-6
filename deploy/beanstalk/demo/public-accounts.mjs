/** Loopback-only rehearsal. No production mail, gift records, organization grants or staff writes. */
import { randomBytes } from 'node:crypto';
import { Secret, TOTP } from 'otpauth';
import QRCode from 'qrcode';
import { hashPassword, verifyPassword } from '../auth.mjs';

const token = () => randomBytes(32).toString('base64url');
const cookieName = '__Host-src_demo_public';
const flags = { httpOnly: true, secure: true, sameSite: 'strict', path: '/' };
const types = new Set(['donor', 'university', 'organization']);
const validName = value => typeof value === 'string' && value.trim().length > 0 && value.length <= 100;

export function registerPublicDemo(router, { originOk, fail, wrap }) {
  // This store lives only for this demo process. A profile assertion never creates an employee.
  const accounts = new Map(), sessions = new Map();
  const dummyHash = hashPassword(token());
  let attempts = [];
  router.use('/public-account', (req, res, next) => {
    if (req.method !== 'GET' && (!originOk(req) || !req.is('application/json'))) return fail(res, 403, 'forbidden');
    const now = Date.now();
    for (const [id, entry] of sessions) if (entry.expires <= now) sessions.delete(id);
    const id = req.get('cookie')?.split(';').map(item => item.trim())
      .find(item => item.startsWith(cookieName + '='))?.slice(cookieName.length + 1);
    req.publicSession = sessions.get(id);
    req.clearPublic = () => {
      sessions.delete(id);
      res.clearCookie(cookieName, flags);
    };
    req.setPublic = (entry, maxAge) => {
      sessions.delete(id);
      const fresh = token();
      sessions.set(fresh, { ...entry, expires: now + maxAge });
      res.cookie(cookieName, fresh, { ...flags, maxAge });
    };
    next();
  });

  router.get('/public-account', (req, res) => {
    const entry = req.publicSession;
    res.json({ profile: entry?.step === 'active' ? entry.account.profile : null });
  });
  router.post('/public-account', wrap(async (req, res) => {
    const { step, name, email, password, code } = req.body ?? {};
    const entry = req.publicSession;
    if (step === 'logout') {
      req.clearPublic();
      return res.json({ profile: null });
    }
    if (step === 'profile') {
      if (entry?.step !== 'active') return fail(res, 401, 'restart');
      const { interests, university, organization } = req.body;
      if (!validName(name) || !Array.isArray(interests) || interests.length > types.size ||
          !interests.every(type => types.has(type)) || (interests.includes('university') && !validName(university)) ||
          (interests.includes('organization') && !validName(organization))) return fail(res, 422, 'validation');
      // Only the owner can edit this private description. It is never used for authorization.
      entry.account.profile = { email: entry.account.profile.email, name: name.trim(),
        interests: [...new Set(interests)], university: interests.includes('university') ? university.trim() : '',
        organization: interests.includes('organization') ? organization.trim() : '' };
      return res.json({ profile: entry.account.profile });
    }
    if (step === 'verify') {
      if (!entry || !['setup', 'code'].includes(entry.step) || entry.flow !== req.body.flow) return fail(res, 409, 'restart');
      const { account } = entry;
      const delta = typeof code === 'string' && /^\d{6}$/.test(code) ? account.totp.validate({ token: code, window: 1 }) : null;
      const counter = account.totp.counter() + (delta ?? 0);
      if (delta === null || counter <= account.lastCounter) {
        if (++entry.failures < 5) return fail(res, 401, 'invalid_code');
        req.clearPublic();
        return fail(res, 409, 'restart');
      }
      if (entry.step === 'setup') {
        if (accounts.has(account.profile.email)) return fail(res, 409, 'registered');
        accounts.set(account.profile.email, account);
      }
      account.lastCounter = counter;
      req.setPublic({ step: 'active', account }, 60 * 60_000);
      return res.json({ profile: account.profile });
    }
    if (!['register', 'login'].includes(step) || typeof email !== 'string' || email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || typeof password !== 'string' ||
        password.length > 128 || !password || (step === 'register' && (!validName(name) || password.length < 12))) {
      return fail(res, 422, 'validation');
    }
    attempts = attempts.filter(time => time > Date.now() - 60_000);
    if (attempts.length >= 20) return fail(res, 429, 'rate_limited');
    attempts.push(Date.now());
    const address = email.trim().toLowerCase();
    const existing = accounts.get(address);
    const flow = token();
    if (step === 'login') {
      const valid = await verifyPassword(password, existing?.hash ?? await dummyHash);
      if (!valid || !existing) return fail(res, 401, 'invalid_credentials');
      req.setPublic({ step: 'code', account: existing, flow, failures: 0 }, 600_000);
      return res.json({ step: 'code', flow });
    }
    if (existing) return fail(res, 409, 'registered');
    const totp = new TOTP({ issuer: 'SR&C Demo', label: address, secret: new Secret({ size: 20 }) });
    const account = { profile: { email: address, name: name.trim(), interests: null, university: '', organization: '' },
      hash: await hashPassword(password), totp, lastCounter: -1 };
    const qr = await QRCode.toDataURL(totp.toString(), { margin: 4, width: 256 });
    req.setPublic({ step: 'setup', account, flow, failures: 0 }, 600_000);
    return res.json({ step: 'setup', qr, key: totp.secret.base32, flow });
  }));
}
