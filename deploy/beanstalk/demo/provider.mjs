/** Local UI for phone enrollment. The AWS pool will supply its own managed screens. */
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import express from 'express';
import { Secret, TOTP } from 'otpauth';
import QRCode from 'qrcode';
import { hashPassword, verifyPassword } from '../auth.mjs';

const random = () => randomBytes(24).toString('base64url');
const digest = value => createHash('sha256').update(value).digest();
const passwordField = (first = false) => `<label>${first ? 'Choose a demo password' : 'Demo password'}
  <input name="password" type="password" minlength="8" maxlength="128"
    autocomplete="${first ? 'new-password' : 'current-password'}" required></label>`;
const codeField = `<label>Six-digit code
  <input name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code" required></label>`;

function render(res, title, content, error = '') {
  // A same-origin form POST needs its Origin header for validation on the demo server.
  res.set('Referrer-Policy', 'same-origin');
  res.set('Content-Security-Policy', "default-src 'none'; style-src 'self'; font-src 'self'; img-src 'self' data:; form-action 'self'; base-uri 'none'");
  res.type('html').send(`<!doctype html><html lang="en"><head>
    <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${title} | SR&amp;C local demo</title><link rel="stylesheet" href="/demo.css"></head>
    <body><main><header>SR&amp;C <span>Local demo · DemoAdmin</span></header>
    <h1>${title}</h1>${error ? `<p role="alert">${error}</p>` : ''}
    <form method="post" action="/demo/verify">${content}</form>
    <a href="/#/login">Back to staff login</a></main></body></html>`);
}

/** A single synthetic staff identity lives only for the lifetime of this server. */
export function mountDemoProvider(app, { origin, finish, revoke }) {
  let account;
  let generation = 0;
  const flows = new Map();
  const cookie = 'src_demo_flow';
  const cookieFlags = { httpOnly: true, sameSite: 'strict', path: '/demo' };
  app.get('/demo.css', (_req, res) => res.sendFile('demo.css', { root: import.meta.dirname }));
  app.get('/oauth2/authorize', async (req, res) => {
    const { state, nonce, code_challenge: challenge } = req.query;
    if (![state, nonce, challenge].every(value => typeof value === 'string' && /^[A-Za-z0-9_-]{43}$/.test(value))) {
      return res.redirect(303, '/#/login');
    }
    for (const [key, flow] of flows) if (flow.expires <= Date.now()) flows.delete(key);
    const key = random();
    const flow = { state, nonce, challenge, generation, expires: Date.now() + 600_000, attempts: 0 };
    flows.set(key, flow);
    res.cookie(cookie, key, { ...cookieFlags, maxAge: 600_000 });
    if (!account) return enroll(res, flow);
    login(res);
  });

  function login(res, error) {
    render(res, 'Staff sign-in', `<p>Enter your demo password and a fresh code from your authenticator.</p>
      ${passwordField()}${codeField}<button>Sign in</button>
      <button class="link" name="action" value="recover" formnovalidate>Lost your phone?</button>`, error);
  }

  function recover(res, error) {
    render(res, 'Replace your authenticator', `<p>In this local demo, your recovery key stands in for administrator approval.
      Confirm the new phone to sign out existing sessions and retire your old authenticator.</p>
      ${passwordField()}<label>Recovery key<input name="recovery" autocomplete="off" required></label>
      <button name="action" value="replace">Set up replacement</button>`, error);
  }

  async function enroll(res, flow, error) {
    const first = !account;
    flow.pending ??= new TOTP({
      issuer: 'SR&C local demo', label: 'DemoAdmin ' + (generation + 1),
      secret: new Secret({ size: 20 }), digits: 6, period: 30, algorithm: 'SHA1',
    });
    const image = await QRCode.toDataURL(flow.pending.toString(), { width: 320, margin: 4 });
    render(res, first ? 'Set up your authenticator' : 'Scan the replacement code',
      `<p>On your phone, open Google Authenticator or Microsoft Authenticator, add an account and scan this QR code.</p>
      <img width="230" height="230" src="${image}" alt="Authenticator enrollment QR code">
      <details><summary>Enter a setup key instead</summary><code>${flow.pending.secret.base32}</code></details>
      ${first ? '<p>Use a new test password of at least 8 characters.</p>' + passwordField(true) : ''}
      ${codeField}<button>Confirm authenticator</button>`, error);
  }

  function complete(res, key, flow) {
    flows.delete(key);
    res.clearCookie(cookie, cookieFlags);
    finish(res, { nonce: flow.nonce, challenge: flow.challenge, state: flow.state, authTime: flow.authTime });
  }

  // A challenge and a recovery key are each valid for one account generation.
  app.post('/demo/verify', express.urlencoded({ extended: false, limit: '2kb' }), async (req, res) => {
    if (req.get('origin') !== origin) return res.sendStatus(403);
    const key = (req.get('cookie') || '').split(';').map(part => part.trim())
      .find(part => part.startsWith(cookie + '='))?.slice(cookie.length + 1);
    const flow = flows.get(key);
    const restart = () => res.redirect(303, '/#/login?staffAuth=restart');
    if (!flow || flow.expires <= Date.now() || flow.generation !== generation || ++flow.attempts > 12) return restart();
    if (flow.busy) return res.sendStatus(409);
    flow.busy = true;
    try {
      if (flow.ready) return complete(res, key, flow);
      const { action, password, code, recovery } = req.body;
      if (account && !flow.pending && action === 'recover') return recover(res);
      const validPassword = typeof password === 'string' && password.length >= 8 && password.length <= 128;
      if (account && !flow.pending) {
        const valid = validPassword && await verifyPassword(password, account.passwordHash);
        if (generation !== flow.generation) return restart();
        if (action === 'replace') {
          if (!valid || typeof recovery !== 'string' || !timingSafeEqual(account.recoveryHash, digest(recovery.trim()))) {
            return recover(res, 'Check the demo password and recovery key.');
          }
          return enroll(res, flow);
        }
        if (!valid) return login(res, 'Check the demo password and enter a fresh code.');
      }
      if (!account && !validPassword) return enroll(res, flow, 'Use a demo password of 8 to 128 characters.');
      const generator = flow.pending ?? account.totp;
      const timestamp = Date.now();
      const delta = typeof code === 'string' && /^\d{6}$/.test(code)
        ? generator.validate({ token: code, timestamp, window: 1 }) : null;
      const counter = generator.counter({ timestamp }) + (delta ?? 0);
      if (delta === null || (!flow.pending && counter <= account.lastCounter)) {
        const message = 'Wait for a fresh six-digit code and try again.';
        return flow.pending ? enroll(res, flow, message) : login(res, message);
      }
      flow.authTime = Math.floor(timestamp / 1000);
      if (!flow.pending) {
        account.lastCounter = counter;
        return complete(res, key, flow);
      }
      const passwordHash = account?.passwordHash ?? await hashPassword(password);
      if (generation !== flow.generation) return restart();
      const recoveryKey = randomBytes(12).toString('hex');
      generation++;
      await revoke();
      account = { passwordHash, totp: generator, lastCounter: counter, recoveryHash: digest(recoveryKey) };
      flow.generation = generation;
      flow.ready = true;
      delete flow.pending;
      render(res, 'Save your recovery key', `<p>Keep this single-use demo key somewhere private.
        To try recovery, sign out and choose <strong>Lost your phone?</strong> at the next sign-in.</p>
        <code>${recoveryKey}</code><button>Continue to staff dashboard</button>`);
    } finally {
      flow.busy = false;
    }
  });
}
