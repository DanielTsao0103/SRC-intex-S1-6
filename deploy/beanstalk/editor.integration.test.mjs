import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createHash, randomBytes } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import express from 'express';
import pg from 'pg';
import { createAccount } from './auth.mjs';
import { createAuthRouter } from './fixture-login.mjs';
import { createDatabase } from './database.mjs';
import { newSubject, emptyReview } from '../../prototype/src/editor/photoConsent.ts';
import { protectBundledPhotos } from './photo-reviews.mjs';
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
  protectBundledPhotos(app, db);
  app.use(express.static(new URL('../../prototype/public', import.meta.url).pathname));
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
  await t.test('a mismatched draft readback cannot acknowledge a committed edit or repeat it', async t => {
    const proof = JSON.parse(JSON.stringify(document));
    proof.meta.slug = '/receipt-check';
    const query = db.query;
    const observed = [];
    // The router uses a separate pool query after its transaction has released the client.
    // Keep the database intact and change only the result returned to the receipt check.
    t.mock.method(db, 'query', async (sql, values) => {
      const result = await query(sql, values);
      observed.push({ values, rows: result.rows });
      return { ...result, rows: [{ body: JSON.stringify(document) }] };
    });
    const response = await request('/pages/page-receipt/draft', editor, { version: 0, document: proof });
    assert.equal(response.status, 503);
    assert.equal((await response.json()).code, 'unavailable');
    assert.equal(observed.length, 1);
    assert.deepEqual(observed[0].values, ['page-receipt', 1]);
    assert.deepEqual(observed[0].rows.map(row => JSON.parse(row.body)), [proof]);
    const workspace = await (await request('/pages', admin)).json();
    const page = workspace.pages.find(item => item.id === 'page-receipt');
    assert.equal(page.version, 1);
    assert.deepEqual(page.revisions.map(revision => revision.document), [proof]);
    assert.equal((await read(proof.meta.slug)).page, null);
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
  await t.test('a missing settings receipt keeps the committed draft private and recoverable', async t => {
    const receipt = t.mock.method(db, 'query', async () => ({ rows: [] }));
    assert.equal((await saveSite(3)).status, 503);
    assert.equal(receipt.mock.callCount(), 1);
    assert.deepEqual(receipt.mock.calls[0].arguments[1], ['_website', 3]);
    const { site } = await (await request('/pages', admin)).json();
    assert.equal(site.version, 4);
    assert.equal(site.publishedRevision, 2);
    assert.deepEqual(site.revisions.at(-1).document, settings);
  });
  assert.notEqual((await read()).site.tagline, settings.tagline);
  document.meta.archived = true;
  assert.equal((await request(draft, editor, { version: 4, document })).status, 200);
  assert.equal((await request(publish, editor, { version: 5, revision: 3 })).status, 200);
  assert.equal((await read()).page, null);
  assert.ok(!(await read()).destinations.includes('/community'));
  assert.equal((await publishSite(4, 3)).status, 422);
  const home = initialEditor().home.draft;
  const saveHome = (version = 1) => request('/pages/home/draft', editor, { version, document: home });
  await t.test('approved original photos need no replacement and text changes remain private until publish', async () => {
    for (const [id, page] of Object.entries(initialEditor())) {
      page.draft.sections[0].title = 'Private headline';
      const response = await request('/pages/' + id + '/draft', editor, { version: 0, document: page.draft });
      assert.equal(response.status, 200);
      const saved = await response.json();
      assert.deepEqual(saved.revisions.at(-1).document, JSON.parse(JSON.stringify(page.draft)));
      assert.equal((await read(page.draft.meta.slug)).page, null);
    }
    home.header = { layout: { desktop: 'absolute' } };
    assert.equal((await saveHome()).status, 422, 'Header positions are constrained');
    home.header = { login: { href: 'invalid' } };
    assert.equal((await saveHome()).status, 422, 'Header destinations must be valid');
    home.header = { layout: { desktop: 'row-reverse' }, login: { text: 'Staff', href: '#/login' } };
    home.sections.find(row => row.slot === 'pillars').elements = {
      'pillar-basic-needs': { layout: { desktop: { focalX: 20, focalY: 80, zoom: 130 } } },
    };
  });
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
  assert.deepEqual(publishedHome.header, home.header);
  assert.equal(publishedHome.sections[0].image, 'group-house');
  assert.equal(publishedHome.sections.find(row => row.slot === 'islands').image, 'education-kids');
  assert.equal(publishedHome.sections.find(row => row.slot === 'pillars').elements['pillar-basic-needs'].layout.desktop.zoom, 130);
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
    story.sections[0].image = 'unlisted';
    assert.equal((await save(0)).status, 422);
    story.sections[0].image = 'education-kids';
    assert.equal((await save(0)).status, 200);
    assert.equal((await read('/about')).page, null);
    assert.equal((await release(1, 1)).status, 200);
    assert.deepEqual((await read('/about')).page.document, story);
    delete story.sections[0].image;
    assert.equal((await save(2)).status, 200);
    assert.equal((await release(3, 2)).status, 200);
    assert.deepEqual((await read('/about')).page.document, story);
  });

  const photoList = async () => {
    const result = await request('/consents/photos', admin);
    assert.equal(result.status, 200);
    assert.equal(result.headers.get('cache-control'), 'no-store');
    return (await result.json()).photos;
  };
  await t.test('website permissions cover the exact shipped photos and stay separate from personal grants', async () => {
    assert.equal((await request('/consents/photos')).status, 401);
    for (const user of [viewer, editor]) assert.equal((await request('/consents/photos', user)).status, 403);
    const photos = (await photoList()).filter(row => row.gitCommit);
    const directory = new URL('../../prototype/public/images/', import.meta.url);
    const bundledPhotos = readdirSync(directory)
      .filter(name => name.endsWith('.webp') && name !== 'mission-poster.webp')
      .sort();
    assert.deepEqual(photos.map(row => row.filename).sort(), bundledPhotos);
    const credits = readFileSync(new URL('credits.txt', directory), 'utf8');
    const creditHeading = 'Photos supplied by Solomon Rise and Care Association (SR&C):';
    assert.ok(credits.includes(creditHeading));
    const teamCredits = credits.split(creditHeading)[1].trim().split(/\s+/).sort();
    assert.deepEqual(teamCredits, photos.filter(row => row.importedBy === 'Ivy').map(row => row.filename).sort());
    assert.doesNotMatch(credits, /do not publish beyond this prototype/i);
    for (const row of photos) {
      assert.equal(row.sha256, createHash('sha256').update(readFileSync(new URL(row.filename, directory))).digest('hex'));
      assert.equal(row.practiceRef, null);
      if (row.importedBy === 'Ivy') {
        // The public CI fixture deliberately has no private owner import.
        assert.equal(row.basis, 'pending');
        assert.equal(row.reportedBy, null);
        assert.equal(row.reportedOn, null);
      } else {
        assert.equal(row.basis, 'licensed');
        assert.match(row.license, /^CC BY/);
        assert.ok(row.sourceUrl.startsWith('https://commons.wikimedia.org/'));
      }
    }
    assert.equal(photos.filter(row => row.basis === 'pending').length, 11);
    const demo = await db.query(`SELECT p.practice_ref, s.rights_basis FROM src_course.website_photo_practice p
      JOIN src_course.website_photo_source s USING(image_key)
      WHERE NOT EXISTS (SELECT FROM src_course.consent c WHERE c.consent_ref=p.practice_ref)`);
    assert.equal(demo.rowCount, 3);
    assert.ok(demo.rows.every(row => row.rights_basis === 'licensed'));
  });

  await t.test('uploaded photos and logos follow published slots, visibility and archive state', async t => {
    const webp = readFileSync(new URL('../../prototype/public/images/shoreline.webp', import.meta.url));
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGPgENX7DwABvwFLzrhCKAAAAABJRU5ErkJggg==', 'base64');
    const input = { kind: 'photo', name: 'Shore', alt: 'Shoreline', place: 'Solomon Islands', credit: 'Library',
      noPeople: true, approved: true, data: 'data:image/webp;base64,' + webp.toString('base64') };
    const upload = (changes = {}, user = editor) => request('/pages/images', user, { ...input, ...changes });
    const visitorImage = id => request('/public/images/' + id);
    const staffImage = (id, user) => request('/pages/images/' + id, user);
    const workspace = async () => (await request('/pages', admin)).json();
    const checkImage = async (response, type, expected) => {
      assert.equal(response.status, 200);
      assert.equal(response.headers.get('content-type'), type);
      assert.match(response.headers.get('cache-control'), /\bno-store\b/);
      assert.deepEqual(Buffer.from(await response.arrayBuffer()), expected);
    };
    assert.equal((await upload({}, viewer)).status, 403);
    assert.equal((await upload({}, { cookie: editor.cookie })).status, 403);
    for (const patch of [{ permissionRef: 'a'.repeat(121) }, { permissionRef: 'bad\nref' }, { approved: false }, { noPeople: false }, { credit: '' }, { kind: 'other' },
      { data: input.data.slice(0, -8) }, { data: 'data:image/png;base64,' + webp.toString('base64') },
      { data: 'data:image/webp;base64,' + Buffer.alloc(300 * 1024 + 1).toString('base64') }]) {
      assert.equal((await upload(patch)).status, 422);
    }
    assert.equal((await upload({ data: 'a'.repeat(441 * 1024) })).status, 413);
    const uploaded = await upload({ permissionRef: ' RELEASE-TEST-7 ' });
    assert.equal(uploaded.status, 201);
    const photo = await uploaded.json();
    assert.match(photo.id, /^upload-[a-f0-9]{32}$/);
    assert.deepEqual(Object.keys(photo).sort(), ['alt', 'context', 'credit', 'id', 'kind', 'name', 'place']);
    const logoResponse = await upload({ kind: 'logo', name: 'Mark', alt: 'Blue square',
      place: 'Organization artwork', data: 'data:image/png;base64,' + png.toString('base64') }, admin);
    assert.equal(logoResponse.status, 201);
    const logo = await logoResponse.json();
    const photos = '/consents/photos';
    const path = photos + '/' + photo.id;
    const list = async () => (await (await request(photos, admin)).json()).photos;
    const review = { ...emptyReview(), roster: 'none', rights: 'Test license', checked: true, safe: true };
    const approve = { version: 0, decision: 'approved', review };
    assert.equal((await request(photos, viewer)).status, 403);
    assert.equal((await request(photos, editor)).status, 403);
    assert.equal((await request(path, editor, approve)).status, 403);
    assert.equal((await request(path, { cookie: admin.cookie }, approve)).status, 403);
    assert.equal((await request(path + '/preview', editor)).status, 403);
    await checkImage(await request(path + '/preview', admin), 'image/webp', webp);
    assert.ok(!(await workspace()).images.includes(photo.id));
    assert.equal((await staffImage(photo.id, editor)).status, 404);
    const queue = await list();
    assert.equal(queue.filter(p => p.source !== 'Upload').length, 20);
    assert.equal(queue.find(p => p.id === photo.id).decision, 'pending');
    assert.equal((await request(path, admin, approve)).status, 200);
    assert.equal((await request(path, admin, approve)).status, 409);
    const { approved: _, noPeople: __, ...intake } = input;
    assert.equal((await request(photos, editor, intake)).status, 403);
    const uploadedGroup = await request(photos, admin, intake);
    assert.equal(uploadedGroup.status, 201);
    const group = await uploadedGroup.json();
    const groupPath = photos + '/' + group.id;
    const adult = { ...newSubject(), label: 'A', age: 'adult', answer: 'yes', date: '2020-05-05',
      scope: 'Public website', evidence: 'private-reference-01' };
    const minor = { ...adult, label: 'B', age: 'minor', guardian: 'G1', relationship: 'Parent',
      permission: 'yes', guardianEvidence: 'private-reference-02', guardianDate: '2020-05-06' };
    const groupReview = { ...review, roster: 'people', subjects: [adult, minor, { ...minor, label: 'C' }] };
    const saveGroup = (decision, version, data) => request(groupPath, admin, {decision, version, review: data});
    for (const patch of [{ answer:'pending' }, { permission:'no' }, { guardian:'' }, { guardianDate:'' },
      { guardianEvidence:'' }, { date:'2020-02-30' }, { label:'A' }, { relationship:'' }, { age:'unknown' }]) {
      const copy = structuredClone(groupReview);
      Object.assign(copy.subjects[2], patch);
      assert.equal((await saveGroup('approved', 0, copy)).status, 422);
    }
    assert.equal((await saveGroup('approved',0,{...groupReview,expires:'2020-01-01'})).status,422);
    assert.equal((await saveGroup('approved',0,{...groupReview,example:true})).status,422);
    assert.equal((await saveGroup('pending',0,groupReview)).status,200);
    assert.deepEqual((await list()).find(p=>p.id===group.id).review,groupReview);
    assert.equal((await saveGroup('approved',1,groupReview)).status,200);
    assert.ok((await workspace()).images.includes(group.id));
    await checkImage(await request(groupPath+'/preview',admin), 'image/webp', webp);
    assert.equal((await request(photos+'/'+logo.id+'/preview',admin)).status,404);
    assert.equal((await fetch(origin+'/images/group-house.webp')).status,200);
    assert.ok(!JSON.stringify(await workspace()).includes('private-reference'));
    assert.equal((await saveGroup('withdrawn',2,{...groupReview, notes:'Requested removal'})).status,200);
    assert.equal((await saveGroup('approved',3,groupReview)).status,409);
    assert.equal((await request(groupPath+'/preview',admin)).status,404);
    assert.equal((await request(photos+'/social-demo-x',admin,{...approve,decision:'held',
      review:{...review,notes:'Check source'}})).status,200);
    assert.equal((await fetch(origin+'/images/social-demo-x.jpg')).status,404);
    assert.equal((await request(photos+'/social-demo-x/preview',admin)).status,200);
    const listed = await workspace();
    assert.deepEqual(listed.uploads, [logo, photo]);
    const register = await photoList();
    assert.ok(!register.some(item => item.id === logo.id));
    const recorded = register.find(item => item.id === photo.id);
    assert.equal(recorded.permissionRef, 'RELEASE-TEST-7');
    assert.equal(recorded.basis, 'staff_attested');
    assert.equal(recorded.sha256, createHash('sha256').update(webp).digest('hex'));
    assert.ok(recorded.importedBy && recorded.uploadedAt);
    assert.ok(!JSON.stringify(register).includes(webp.toString('base64')));
    assert.ok(!JSON.stringify(listed).includes('RELEASE-TEST-7'));
    assert.ok(listed.images.includes(photo.id) && !listed.images.includes(logo.id));
    assert.ok(!JSON.stringify(listed).includes(webp.toString('base64')));
    assert.equal((await staffImage(photo.id)).status, 401);
    assert.equal((await staffImage(photo.id, viewer)).status, 403);
    await checkImage(await staffImage(photo.id, admin), 'image/webp', webp);
    await checkImage(await staffImage(logo.id, editor), 'image/png', png);
    assert.equal((await visitorImage(photo.id)).status, 404);

    const page = structuredClone(publishedHome);
    page.meta = { label: 'Island', slug: '/island', archived: false };
    const pillars = page.sections.find(section => section.slot === 'pillars');
    const save = version => request('/pages/page-island/draft', editor, { version, document: page });
    const release = (version, revision) => request('/pages/page-island/publish', admin, { version, revision });
    for (const pictures of [{ 'gallery-school': photo.id }, { 'pillar-education': logo.id },
      { 'pillar-education': 'unlisted' }, { 'pillar-education': 'upload-' + '0'.repeat(32) }]) {
      pillars.pictures = pictures;
      assert.equal((await save(0)).status, 422);
    }
    pillars.pictures = { 'pillar-education': photo.id, 'pillar-basic-needs': 'palm-island' };
    assert.equal((await save(0)).status, 200);
    assert.deepEqual((await workspace()).pages.find(p => p.id === 'page-island').revisions[0].document, page);
    assert.equal((await visitorImage(photo.id)).status, 404);
    assert.equal((await release(1, 1)).status, 200);
    assert.ok(!JSON.stringify(await read('/island')).includes('RELEASE-TEST-7'));
    await checkImage(await visitorImage(photo.id), 'image/webp', webp);
    assert.deepEqual((await read('/island')).uploads, [photo]);
    assert.equal((await request(path,admin,{version:1,decision:'held',review:{...review,notes:'Check source'}})).status,200);
    assert.equal((await visitorImage(photo.id)).status,404);
    assert.equal((await read('/island')).page,null);
    assert.equal((await request(path,admin,{...approve,version:2})).status,200);
    assert.deepEqual((await read('/about')).uploads, []);
    pillars.hidden = true;
    assert.equal((await save(2)).status, 200);
    await checkImage(await visitorImage(photo.id), 'image/webp', webp);
    assert.equal((await release(3, 2)).status, 200);
    assert.deepEqual((await read('/island')).uploads, []);
    assert.equal((await visitorImage(photo.id)).status, 404);
    page.meta.slug = '/islands';
    page.sections[0].image = photo.id;
    assert.equal((await save(4)).status, 200);
    assert.equal((await release(5, 3)).status, 200);
    assert.deepEqual((await read('/island')).page.document, page);
    assert.deepEqual((await read('/islands')).uploads, [photo]);
    await checkImage(await visitorImage(photo.id), 'image/webp', webp);
    page.meta.archived = true;
    assert.equal((await save(6)).status, 200);
    assert.equal((await release(7, 4)).status, 200);
    assert.equal((await read('/island')).page, null);
    assert.equal((await visitorImage(photo.id)).status, 404);

    const site = initialSite().draft;
    const saveLayout = version => request('/pages/_website/draft', admin, { version, document: site });
    site.pictures = { 'header-logo': photo.id };
    assert.equal((await saveLayout(listed.site.version)).status, 422);
    site.pictures = { 'header-logo': logo.id, 'work-education': photo.id };
    const draftLayout = await (await saveLayout(listed.site.version)).json();
    assert.equal((await visitorImage(logo.id)).status, 404);
    assert.equal((await publishSite(draftLayout.version, draftLayout.revisions.at(-1).id)).status, 200);
    const published = await read('/');
    assert.deepEqual(published.site, site);
    assert.deepEqual(new Set(published.uploads), new Set([logo, photo]));
    await checkImage(await visitorImage(logo.id), 'image/png', png);
    await checkImage(await visitorImage(photo.id), 'image/webp', webp);
    site.pictures = { 'work-education': 'shoreline' };
    const replaced = await (await saveLayout(draftLayout.version + 1)).json();
    await checkImage(await visitorImage(logo.id), 'image/png', png);
    assert.equal((await publishSite(replaced.version, replaced.revisions.at(-1).id)).status, 200);
    assert.equal((await visitorImage(logo.id)).status, 404);
    assert.equal((await visitorImage(photo.id)).status, 404);
    await checkImage(await staffImage(logo.id, admin), 'image/png', png);

    await t.test('publish just one saved picture while unrelated website changes stay private', async t => {
      const endpoint = '/pages/_website/publish-picture';
      const saveSettings = async (row, document) => {
        const response = await request('/pages/_website/draft', editor, { version: row.version, document });
        assert.equal(response.status, 200);
        return response.json();
      };
      const command = (row, slot) => ({ version: row.version, revision: row.revisions.at(-1).id, slot });
      const releasePicture = async (row, slot, expected) => {
        const response = await request(endpoint, editor, command(row, slot));
        assert.equal(response.status, 200);
        const saved = await response.json();
        assert.equal(saved.version, row.version + 1);
        assert.deepEqual(saved.published, expected);
        assert.deepEqual(saved.revisions.at(-1).document, row.revisions.at(-1).document);
        assert.deepEqual((await workspace()).site, saved);
        assert.deepEqual((await read('/')).site, expected);
        return saved;
      };
      const defaults = initialSite().published;
      const privateDraft = {
        ...defaults, tagline: 'Only staff should see this',
        navigation: [...defaults.navigation, { label: 'Pending review', href: '#/unreleased-story' }],
        pictures: { 'header-logo': logo.id, 'work-job-creation': photo.id },
      };
      let row = await saveSettings((await workspace()).site, privateDraft);
      const clear = command(row, 'work-education');
      assert.equal((await request(endpoint, {}, clear)).status, 401);
      assert.equal((await request(endpoint, viewer, clear)).status, 403);
      assert.equal((await request(endpoint, { cookie: editor.cookie }, clear)).status, 403);
      for (const patch of [{ slot: 'brand' }, { slot: null }, { slot: undefined }, { revision: 0 },
        { version: '1' }, { version: 0 }, { image: logo.id }, { document: defaults }]) {
        assert.equal((await request(endpoint, editor, { ...clear, ...patch })).status, 422);
      }
      assert.equal((await request(endpoint, admin, { ...clear, revision: clear.revision - 1 })).status, 409);
      assert.equal((await request(endpoint, editor, { ...clear, version: clear.version - 1 })).status, 409);
      assert.equal((await publishSite(clear.version, clear.revision)).status, 422, 'Whole draft still contains an unavailable link');
      assert.deepEqual((await workspace()).site, row);
      // Removing the last public override must restore the absence of settings,
      // even though two other pictures have already been saved privately.
      row = await releasePicture(row, 'work-education', null);
      assert.equal(row.publishedRevision, null);
      assert.equal(row.revisions.at(-1).id, clear.revision);
      assert.equal((await request(endpoint, editor, command(row, 'work-education'))).status, 422);

      const logoCommand = command(row, 'header-logo');
      const logoOnly = { ...defaults, pictures: { 'header-logo': logo.id } };
      // Change availability only inside the transaction that must roll back on rejection.
      const original = db.transaction;
      const rejectUnavailable = async slot => {
        const missing = t.mock.method(db, 'transaction', work => original(async query => {
          const asset = await query('UPDATE src_course.content_page SET archived_at=clock_timestamp() WHERE slug=$1',
            ['@editor-image/' + logo.id]);
          assert.equal(asset.rowCount, 1);
          return work(query);
        }));
        const response = await request(endpoint, editor, command(row, slot));
        missing.mock.restore();
        assert.equal(response.status, 422);
        assert.equal((await response.json()).code, 'unavailable_image');
        assert.deepEqual((await workspace()).site, row);
        await checkImage(await staffImage(logo.id, editor), 'image/png', png);
      };
      await rejectUnavailable('header-logo');

      // Interrupt before COMMIT, after both revisions and the publication event exist.
      let interrupted;
      const fault = t.mock.method(db, 'transaction', work => original(async query => {
        interrupted = await work(query);
        throw new Error('Simulated transaction failure');
      }));
      assert.equal((await request(endpoint, admin, logoCommand)).status, 503);
      fault.mock.restore();
      assert.deepEqual(interrupted.published, logoOnly);
      assert.deepEqual((await workspace()).site, row);
      assert.equal((await read('/')).site, null);
      assert.equal((await visitorImage(logo.id)).status, 404);

      const race = await Promise.all([admin, editor].map(user => request(endpoint, user, logoCommand)));
      assert.deepEqual(race.map(response => response.status).sort(), [200, 409]);
      row = await race.find(response => response.ok).json();
      assert.equal(row.version, logoCommand.version + 1);
      assert.equal(row.publishedRevision, logoCommand.revision + 1);
      assert.equal(row.revisions.at(-1).id, logoCommand.revision + 2);
      assert.deepEqual(row.revisions.at(-1).document, privateDraft);
      assert.deepEqual((await workspace()).site, row);
      assert.deepEqual((await read('/')).site, logoOnly);
      assert.deepEqual((await read('/')).uploads, [logo]);
      await checkImage(await visitorImage(logo.id), 'image/png', png);
      assert.equal((await visitorImage(photo.id)).status, 404);

      // Adding a different picture must never revive a suppressed public document.
      await rejectUnavailable('work-job-creation');
      const menu = command(row, 'work-job-creation');
      let attempts = 0;
      const lost = t.mock.method(db, 'transaction', async work => {
        if (++attempts === 2) throw new Error('Simulated loss of the post-commit read');
        return original(work);
      });
      const uncertain = await request(endpoint, editor, menu);
      lost.mock.restore();
      assert.equal(uncertain.status, 503);
      assert.equal(attempts, 2, 'One committed transaction, then one independent read, no replay');
      row = (await workspace()).site;
      assert.equal(row.version, menu.version + 1);
      assert.deepEqual(row.revisions.at(-1).document, privateDraft);
      assert.deepEqual(row.published, { ...defaults, pictures: { 'header-logo': logo.id, 'work-job-creation': photo.id } });
      assert.deepEqual((await read('/')).site, row.published);
      assert.equal((await request(endpoint, editor, menu)).status, 409);
      await checkImage(await visitorImage(photo.id), 'image/webp', webp);
      row = await saveSettings(row, logoOnly);
      const existingRevision = row.revisions.at(-1).id;
      row = await releasePicture(row, 'work-job-creation', logoOnly);
      assert.equal(row.publishedRevision, existingRevision, 'Reuse the saved revision when it is exactly the candidate');
      assert.equal(row.revisions.at(-1).id, existingRevision);
      assert.equal((await visitorImage(photo.id)).status, 404);
      row = await saveSettings(row, { ...privateDraft, pictures: { 'work-job-creation': photo.id } });
      row = await releasePicture(row, 'header-logo', null);
      assert.equal(row.publishedRevision, null);
      assert.equal((await visitorImage(logo.id)).status, 404);
      assert.equal((await visitorImage(photo.id)).status, 404);
      assert.deepEqual((await read('/')).uploads, []);
    });

    const volunteer = initialEditor().volunteer.draft;
    for (const section of volunteer.sections) if (section.image) section.image = 'island-coast';
    volunteer.sections.find(section => section.slot === 'gallery').pictures = {
      'gallery-classroom': photo.id, 'gallery-business': 'palm-island',
      'gallery-office': photo.id, 'gallery-school': 'shoreline',
    };
    const saveVolunteer = version => request('/pages/volunteer/draft', editor, { version, document: volunteer });
    const publishVolunteer = (version, revision) => request('/pages/volunteer/publish', admin, { version, revision });
    assert.equal((await saveVolunteer(1)).status, 200);
    assert.equal((await publishVolunteer(2, 2)).status, 200);
    assert.deepEqual((await read('/volunteer')).uploads, [photo]);
    await checkImage(await visitorImage(photo.id), 'image/webp', webp);
    volunteer.meta.archived = true;
    assert.equal((await saveVolunteer(3)).status, 200);
    assert.equal((await publishVolunteer(4, 3)).status, 200);
    assert.ok((await read('/volunteer')).hidden.includes('volunteer'));
    assert.equal((await visitorImage(photo.id)).status, 404);

    const stored = await db.query(`SELECT c.editor_key, r.version_no, p.action, pg_column_size(r.body) AS bytes
      FROM src_course.content_page c JOIN src_course.content_revision r USING(content_page_id)
      LEFT JOIN src_course.publication p USING(content_revision_id) WHERE c.slug=$1`, ['@editor-image/' + photo.id]);
    assert.equal(stored.rowCount, 1);
    const { bytes, ...asset } = stored.rows[0];
    assert.deepEqual(asset, { editor_key: null, version_no: 1, action: null });
    t.diagnostic('Stored ' + webp.length + ' WebP bytes in ' + bytes + ' bytes of revision body.');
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
