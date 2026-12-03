import assert from 'node:assert/strict';
import { once } from 'node:events';
import { randomBytes } from 'node:crypto';
import test from 'node:test';
import express from 'express';
import pg from 'pg';
import { createAccount } from './auth.mjs';
import { createAuthRouter } from './fixture-login.mjs';
import { createDatabase } from './database.mjs';
import { registerEditor } from './editor.mjs';
import { consentFixture } from './consent.fixture.mjs';
import { staticEditorPages } from '../../prototype/src/editor/registryData.ts';
import { initialEditor, initialSite, blankSection } from '../../prototype/src/editor/model.ts';

test('editor persists private drafts, explicitly publishes and preserves public aliases', async t => {
  const port = Number(process.env.INTEX_TEST_PGPORT);
  assert.ok(Number.isInteger(port) && port > 0, 'Use the disposable PostgreSQL fixture');
  const pool = new pg.Pool({ host: '127.0.0.1', port, database: 'intex', user: 'intex_app', password: 'intex_ci_only',
    options: '-c search_path=pg_catalog,staff_auth' });
  t.after(() => pool.end());
  const db = createDatabase(pool);
  // Observe SELECT results only during the visitor check. The transaction also
  // sets the isolation level and search path required by the publication view.
  let visitorReads;
  const transaction = db.transaction;
  db.transaction = work => transaction(async query => work(async (...args) => {
    const result = await query(...args);
    if (result.command === 'SELECT') visitorReads?.push(result.rows);
    return result;
  }));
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
  async function login(role, suffix = '') {
    const username = 'Publishing' + role + suffix;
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
  await t.test('saving the same document preserves the version another editor has open', async () => {
    const reordered = { sections: document.sections, ...document };
    const unchanged = await request(draft, editor, { version: 2, document: reordered });
    assert.equal(unchanged.status, 200);
    const row = await unchanged.json();
    assert.equal(row.version, 2);
    assert.equal(row.revisions.length, 1);
    assert.equal(row.publishedRevision, 1);
    assert.equal((await request(draft, editor, { version: 1, document })).status, 409);
  });
  const copy = structuredClone(document);
  copy.meta = { ...copy.meta, slug: '/community-copy', label: 'Community copy' };
  const saveCopy = version => request('/pages/page-community-copy/draft', editor,
    { version: 0, document: copy, copySource: { id: 'page-community', version } });
  assert.equal((await saveCopy(1)).status, 409, 'Require the current source version');
  assert.equal((await saveCopy(2)).status, 200);
  assert.equal((await read(copy.meta.slug)).page, null);
  assert.equal((await request('/pages/page-community-copy/publish', editor, { version: 1, revision: 1 })).status, 200);
  assert.equal((await read(copy.meta.slug)).page.document.sections[0].title, 'Community update');
  visitorReads = [];
  const visitor = await read('/community');
  assert.ok(visitor.destinations.includes('/community-copy'));
  assert.equal(visitorReads.length, 1, 'Read the current page and its navigation in one statement');
  assert.deepEqual(visitorReads[0].filter(row => row.body).map(row => row.id), ['page-community']);
  visitorReads = undefined;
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
  assert.equal((await (await saveSite(1)).json()).version, 1, 'Unchanged website settings keep the same version');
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
  const saveHome = (version = 1) => request('/pages/home/draft', editor, { version, document: home });
  await t.test('text changes on the original templates stay private until their photos are approved', async () => {
    for (const [id, page] of Object.entries(initialEditor())) {
      page.draft.sections[0].title = 'Private headline';
      const response = await request('/pages/' + id + '/draft', editor, { version: 0, document: page.draft });
      assert.equal(response.status, 200);
      const saved = await response.json();
      assert.deepEqual(saved.revisions.at(-1).document, JSON.parse(JSON.stringify(page.draft)));
      const blocked = await request('/pages/' + id + '/publish', admin, { version: 1, revision: 1 });
      assert.equal(blocked.status, 422);
      assert.equal((await blocked.json()).code, 'unavailable_image');
      assert.equal((await read(page.draft.meta.slug)).page, null);
    }
    home.sections[0].image = 'beach-gathering';
    assert.equal((await saveHome()).status, 422, 'A different unapproved photo cannot be introduced');
  });
  for (const section of home.sections) if (section.image) section.image = 'shoreline';
  home.sections[0].elements = { 'learn-more-action': { text: '  ' } };
  assert.equal((await saveHome()).status, 422, 'An action must retain its visible label');
  delete home.sections[0].elements;
  const framed = { desktop: { focalX: 28.5, focalY: 100 }, mobile: { focalX: 0, focalY: 73 } };
  home.sections[0].elements = { 'field-image': { layout: { mobile: { focalX: 12, focalY: 101 } } } };
  assert.equal((await saveHome()).status, 422, 'Photo percentages must fit the image');
  home.sections[0].elements = { 'field-title': { layout: framed } };
  assert.equal((await saveHome()).status, 422, 'Only a registered image accepts framing');
  home.sections[0].elements = { 'field-image': { layout: framed } };
  const protectedSection = home.sections.find(item => item.slot === 'accountability');
  protectedSection.elements = { figures: { text: 'Unapproved figures' } };
  assert.equal((await saveHome()).status, 422);
  delete protectedSection.elements;
  home.sections.push(...Array.from({ length: 4 }, (_, i) => ({ ...blankSection('text', 'item-' + i), body: 'a'.repeat(1100) })));
  assert.equal((await saveHome()).status, 200);
  assert.equal((await read('/')).page, null);
  assert.equal((await request('/pages/home/publish', admin, { version: 2, revision: 2 })).status, 200);
  const publishedHome = (await read('/')).page.document;
  assert.equal(publishedHome.sections.length, home.sections.length);
  assert.deepEqual(publishedHome.sections[0].elements['field-image'].layout, framed);

  await t.test('motion stays private until publication and survives revision recovery', async () => {
    const slug = '/motion-example';
    const pageId = 'page-motion-example';
    const save = (version, document) => request('/pages/' + pageId + '/draft', editor, { version, document });
    const release = (version, revision) => request('/pages/' + pageId + '/publish', admin, { version, revision });
    const history = async () => (await (await request('/pages', admin)).json()).pages.find(p => p.id === pageId);
    const visitor = async () => (await read(slug)).page?.document;
    // Match the JSON round trip, which omits unset optional section fields.
    const still = JSON.parse(JSON.stringify({
      schema: 1, template: 'generic', meta: { label: 'Motion example', slug, archived: false },
      sections: [{ ...blankSection('text', 'hero'), title: 'Motion test',
        elements: { 'field-title': { layout: { mobile: { x: 4 } } } } }],
    }));
    const moving = structuredClone(still);
    moving.sections[0].elements['field-title'].motion = {
      enter: { effect: 'up', duration: 100, delay: 0, distance: 4 },
      exit: { effect: 'right', duration: 1200, delay: 1000, distance: 120 },
    };
    moving.sections[0].elements['field-body'] = { motion: { exit: { effect: 'fade', duration: 250, delay: 0 } } };
    moving.sections[0].elements['field-title'].motion.path = {
      trigger: 'scroll', unit: '%', from: { x: 56, y: 12, opacity: 30 }, to: { x: 0, y: 0, opacity: 100 },
      start: 84, end: 48, duration: 800, delay: 0, easing: 'ease-in-out',
    };
    moving.sections[0].elements['copy-first'] = { copy: 'text', text: 'A separate caption', motion: { path: false } };
    moving.sections[0].elements['copy-second'] = { copy: 'link', text: 'Our work', href: '#/about' };
    moving.sections[0].groups = [['field-title', 'field-body'], ['copy-first', 'copy-second']];

    assert.equal((await save(0, still)).status, 200);
    assert.equal((await release(1, 1)).status, 200);
    assert.equal((await save(2, moving)).status, 200);
    const saved = await history();
    assert.deepEqual(saved.revisions.at(-1).document, moving);
    assert.deepEqual(await visitor(), still);
    assert.equal((await release(3, 2)).status, 200);
    assert.deepEqual(await visitor(), moving);

    // Restore an older revision to the draft, then undo that restoration.
    assert.equal((await save(4, saved.revisions[0].document)).status, 200);
    assert.deepEqual((await history()).revisions.at(-1).document, still);
    assert.deepEqual(await visitor(), moving);
    assert.equal((await save(5, saved.revisions[1].document)).status, 200);
    const restored = await history();
    assert.deepEqual(restored.revisions.map(row => row.document), [still, moving, still, moving]);
    assert.equal(restored.publishedRevision, 2);
  });

  await t.test('reject invalid animation settings before creating a draft', async () => {
    const slide = { effect: 'left', duration: 300, delay: 100 };
    const page = {
      schema: 1, template: 'generic', meta: { label: 'Timing test', slug: '/timing-test', archived: false },
      sections: [{ ...blankSection('text', 'hero'), title: 'Timing test' }],
    };
    const save = motion => {
      page.sections[0].elements = { 'field-title': { motion } };
      return request('/pages/page-timing-test/draft', editor, { version: 0, document: page });
    };
    const invalidSteps = [
      null, {}, [], { effect: 'up', duration: 300 }, { ...slide, effect: 'spin' }, { ...slide, repeat: 3 },
      ...[99, 1201, 100.5, '500'].map(duration => ({ ...slide, duration })),
      ...[-1, 1001, 20.5, null].map(delay => ({ ...slide, delay })),
      ...[3, 121, 10.5, '30'].map(distance => ({ ...slide, distance })),
      { ...slide, effect: 'fade', distance: 20 }, { ...slide, effect: 'zoom', distance: 30 },
    ];
    for (const motion of [null, [], {}, { enter: slide, other: slide },
      ...invalidSteps.map(exit => ({ enter: slide, exit }))]) {
      const response = await save(motion);
      assert.equal(response.status, 422, JSON.stringify(motion));
      assert.equal((await response.json()).code, 'invalid_page');
    }
    const path = {
      trigger: 'scroll', unit: '%', from: { x: 56, y: 0, opacity: 100 }, to: { x: 0, y: 0, opacity: 100 },
      start: 84, end: 48, duration: 800, delay: 0, easing: 'linear',
    };
    for (const patch of [
      { trigger: 'unknown' }, { unit: 'cm' }, { start: 48 }, { end: 120 }, { start: 32.5 },
      { from: { ...path.from, x: 301 } }, { to: { ...path.to, opacity: -1 } }, { easing: 'bounce' },
      { duration: 5001 }, { delay: 3001 }, { from: null }, { extra: true },
    ]) assert.equal((await save({ path: { ...path, ...patch } })).status, 422, JSON.stringify(patch));
    for (const groups of [[['field-title']], [['field-title', 'field-title']],
      [['a', 'b'], ['b', 'c']], [['a', 'field-image']], [['field-title', 'copy-absent']]]) {
      page.sections[0].groups = groups;
      assert.equal((await save({ path })).status, 422, JSON.stringify(groups));
    }
    delete page.sections[0].groups;
    for (const copy of [{ copy: 'link', text: 'Missing target' }, { copy: 'text', text: '  ' },
      { copy: 'text', text: 'Body', href: '#/about' }, { copy: 'photo', text: 'Image' }]) {
      page.sections[0].elements = { 'copy-first': copy };
      const r = await request('/pages/page-timing-test/draft', editor, { version: 0, document: page });
      assert.equal(r.status, 422);
    }
    assert.equal((await save({ enter: slide })).status, 200, 'The first valid draft still starts at version zero');
  });

  await t.test('story photos use approved library images without changing the registered fields', async () => {
    const story = staticEditorPages().about.draft;
    const save = version => request('/pages/about/draft', editor, { version, document: story });
    const release = (version, revision) => request('/pages/about/publish', admin, { version, revision });
    story.sections[0].image = 'education-kids';
    assert.equal((await save(0)).status, 422);
    story.sections[0].image = 'palm-island';
    assert.equal((await save(0)).status, 200);
    assert.equal((await read('/about')).page, null);
    assert.equal((await release(1, 1)).status, 200);
    assert.deepEqual((await read('/about')).page.document, story);
    delete story.sections[0].image;
    assert.equal((await save(2)).status, 200);
    assert.equal((await release(3, 2)).status, 200);
    assert.deepEqual((await read('/about')).page.document, story);
  });

  await t.test('media grant withdrawal is permanent, audited, restricted, and respected on restore', async () => {
    const otherAdmin = await login('Admin', 'Two');
    const seeded = await consentFixture(db, 'review');
    const path = '/consents/' + seeded.consent + '/withdraw';
    const confirmation = { reference: seeded.reference, confirmWithdrawal: true };
    const list = async user => (await (await request('/consents', user)).json()).items;
    assert.equal((await read(seeded.slug)).page.document.meta.label, 'Fictional exhibit');
    const workspace = async () => (await (await request('/pages', editor)).json()).pages;
    const source = (await workspace()).find(row => row.id === 'page-consent-review');
    assert.equal(source.linked, true);
    const linkedCopy = structuredClone(seeded.document);
    linkedCopy.meta.slug = '/copied-exhibit';
    const duplicate = () => request('/pages/page-copied-exhibit/draft', editor,
      { version: 0, document: linkedCopy, copySource: { id: source.id, version: source.version } });
    assert.equal((await (await duplicate()).json()).code, 'linked_page');
    assert.equal((await request('/consents')).status, 401);
    for (const user of [editor, viewer]) {
      assert.equal((await request('/consents', user)).status, 403);
      assert.equal((await request(path, user, confirmation)).status, 403);
    }
    const items = await list(admin);
    const grant = items.find(row => row.id === seeded.consent);
    assert.equal(grant.relationship, 'Parent');
    assert.equal(grant.images.length, 1);
    assert.equal(grant.withdrawnAt, null);
    assert.ok(!JSON.stringify(grant).includes('private-fixture/'));
    assert.ok(!items.some(row => row.id === seeded.fieldId));
    assert.equal((await request('/consents/' + seeded.fieldId + '/withdraw', admin, { ...confirmation, reference: seeded.fieldRef })).status, 404);
    assert.equal((await request(path, admin, { reference: seeded.reference })).status, 422);
    assert.equal((await request(path, admin, { ...confirmation, reference: seeded.fieldRef })).status, 404);
    assert.equal((await request(path, { cookie: admin.cookie }, confirmation)).status, 403);
    const result = await request(path, admin, confirmation);
    assert.equal(result.status, 200, await result.clone().text());
    const { item } = await result.json();
    assert.ok(Number.isFinite(Date.parse(item.withdrawnAt)));
    assert.equal(item.withdrawnBy, 'PublishingAdmin');
    assert.deepEqual((await list(otherAdmin)).find(row => row.id === seeded.consent), item);
    assert.deepEqual((await (await request(path, otherAdmin, confirmation)).json()).item, item);
    assert.equal((await read(seeded.slug)).page, null);
    assert.ok(!(await read(seeded.slug)).destinations.includes(seeded.slug));
    assert.equal((await (await duplicate()).json()).code, 'linked_page');
    assert.ok(!(await workspace()).some(row => row.id === 'page-copied-exhibit'));
    assert.equal((await read(linkedCopy.meta.slug)).page, null);
    const linked = '/pages/page-consent-review';
    assert.equal((await request(linked + '/draft', editor, { version: 1, document: seeded.document })).status, 409);
    assert.equal((await request(linked + '/publish', admin, { version: 1, revision: 1 })).status, 409);
    // Even a new publication event for the historical revision cannot override withdrawn permission.
    await db.query(`INSERT INTO src_course.publication(content_revision_id,event_no,action,actor_account_id,occurred_at)
      VALUES($1,2,'publish',$2,clock_timestamp())`, [seeded.content, seeded.reviewer]);
    assert.equal((await read(seeded.slug)).page, null);
    const { rows } = await db.transaction(async query => {
      await query('SET LOCAL search_path=pg_catalog,src_course');
      return query(`SELECT
      (SELECT count(*)::int FROM src_course.audit_event WHERE action='withdraw' AND object_type='consent' AND object_ref=$1) AS audits,
      (SELECT count(*)::int FROM src_course.safe_public_content WHERE content_revision_id=$2) AS visible,
      (SELECT count(*)::int FROM src_course.content_media WHERE content_revision_id=$2) AS retained,
      (SELECT count(*)::int FROM src_course.consent WHERE consent_id=$3 AND withdrawn_at IS NULL) AS field_active`,
      [seeded.reference, seeded.content, seeded.fieldId]);
    });
    assert.deepEqual(rows, [{ audits: 1, visible: 0, retained: 1, field_active: 1 }]);
  });
});
