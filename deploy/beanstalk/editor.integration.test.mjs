import assert from 'node:assert/strict';
import { once } from 'node:events';
import { randomBytes } from 'node:crypto';
import test from 'node:test';
import express from 'express';
import pg from 'pg';
import { createAccount, createAuthRouter } from './auth.mjs';
import { createDatabase } from './database.mjs';
import { registerEditor } from './editor.mjs';
import { initialEditor, initialSite, blankSection } from '../../prototype/src/editor/model.ts';

test('editor persists private drafts, explicitly publishes and preserves public aliases', async t => {
  const port = Number(process.env.INTEX_TEST_PGPORT);
  assert.ok(Number.isInteger(port) && port > 0, 'Use the disposable PostgreSQL fixture');
  const pool = new pg.Pool({ host: '127.0.0.1', port, database: 'intex', user: 'intex_app', password: 'intex_ci_only',
    options: '-c search_path=pg_catalog,staff_auth' });
  t.after(() => pool.end());
  const db = createDatabase(pool);
  const app = express();
  app.use('/api/v1', createAuthRouter({ query: db.query, secureCookie: false,
    registerFeatures: (router, auth) => registerEditor(router, auth, db, { allowLocalHttp: true }) }));
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const request = (path, headers = {}, body) => fetch(origin + '/api/v1' + path, {
    method: body ? 'POST' : 'GET', headers: { origin, 'content-type': 'application/json', ...headers },
    body: body && JSON.stringify(body),
  });
  async function login(role) {
    const username = 'Publishing' + role;
    const password = randomBytes(24).toString('hex');
    assert.ok((await createAccount(db.query, { username, password, role })).ok);
    const response = await request('/session/login', {}, { username, password });
    assert.equal(response.status, 200);
    return { cookie: response.headers.get('set-cookie').split(';')[0], 'x-csrf-token': (await response.json()).csrfToken };
  }
  const editor = await login('Editor');
  const admin = await login('Admin');
  const viewer = await login('Viewer');
  const draft = '/pages/page-community/draft';
  const publish = '/pages/page-community/publish';
  const read = async (path = '/community') => (await request('/public/pages?slug=' + path)).json();
  const document = { schema: 1, template: 'generic', meta: { label: 'Community', slug: '/community', archived: false },
    sections: [{ ...blankSection('text', 'hero'), title: 'Community update' }] };
  const create = { version: 0, document };
  assert.equal((await request('/pages')).status, 401);
  assert.equal((await request('/pages', viewer)).status, 403);
  assert.equal((await request(draft, viewer, create)).status, 403);
  assert.equal((await request(draft, { cookie: editor.cookie }, create)).status, 403);
  assert.equal((await request(draft, editor, create)).status, 200);
  assert.equal((await request('/pages/page-other/draft', admin, create)).status, 409);
  assert.equal((await read()).page, null);
  const saved = await (await request('/pages', admin)).json();
  assert.equal(saved.pages.find(item => item.id === 'page-community').revisions[0].document.sections[0].title, 'Community update');
  assert.equal((await request(publish, admin, { version: 1, revision: 1 })).status, 200);
  assert.equal((await read()).page.document.sections[0].title, 'Community update');
  document.sections[0].title = 'Private newer version';
  document.meta.slug = '/new-address';
  const saves = await Promise.all([editor, admin].map(user => request(draft, user, { version: 2, document })));
  assert.deepEqual(saves.map(item => item.status).sort(), [200, 409]);
  assert.equal((await read()).page.document.sections[0].title, 'Community update');
  assert.equal((await read('/new-address')).page, null);
  assert.equal((await request(publish, admin, { version: 2, revision: 1 })).status, 409);
  assert.equal((await request(publish, editor, { version: 3, revision: 2 })).status, 200);
  assert.deepEqual(await read(), await read('/new-address'));
  const settings = initialSite().draft;
  const saveSite = version => request('/pages/_website/draft', editor, { version, document: settings });
  const publishSite = (version, revision) => request('/pages/_website/publish', admin, { version, revision });
  settings.brand = 'Local verification';
  settings.footerLinks.push({ label: 'Our story', href: '#/missing-page' });
  assert.equal((await saveSite(0)).status, 200);
  assert.equal((await publishSite(1, 1)).status, 422);
  assert.equal((await read()).site, null);
  assert.equal((await (await request('/pages', admin)).json()).site.revisions[0].document.brand, settings.brand);
  settings.footerLinks.at(-1).href = '#/community';
  assert.equal((await saveSite(1)).status, 200);
  assert.equal((await publishSite(1, 1)).status, 409);
  assert.equal((await publishSite(2, 2)).status, 200);
  assert.deepEqual((await read()).site, settings);
  settings.tagline = 'Private second tagline';
  assert.equal((await saveSite(3)).status, 200);
  assert.notEqual((await read()).site.tagline, settings.tagline);
  document.meta.archived = true;
  assert.equal((await request(draft, editor, { version: 4, document })).status, 200);
  assert.equal((await request(publish, editor, { version: 5, revision: 3 })).status, 200);
  assert.equal((await read()).page, null);
  assert.ok(!(await read()).destinations.includes('/community'));
  assert.equal((await publishSite(4, 3)).status, 422);
  const home = initialEditor().home.draft;
  const saveHome = () => request('/pages/home/draft', editor, { version: 0, document: home });
  assert.equal((await saveHome()).status, 422);
  for (const section of home.sections) if (section.image) section.image = 'shoreline';
  const protectedSection = home.sections.find(item => item.slot === 'accountability');
  protectedSection.elements = { figures: { text: 'Unapproved figures' } };
  assert.equal((await saveHome()).status, 422);
  delete protectedSection.elements;
  home.sections.push(...Array.from({ length: 4 }, (_, i) => ({ ...blankSection('text', 'item-' + i), body: 'a'.repeat(1100) })));
  assert.equal((await saveHome()).status, 200);
  assert.equal((await read('/')).page, null);
  assert.equal((await request('/pages/home/publish', admin, { version: 1, revision: 1 })).status, 200);
  assert.equal((await read('/')).page.document.sections.length, home.sections.length);
});
