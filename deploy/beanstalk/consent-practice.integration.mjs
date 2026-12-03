import assert from 'node:assert/strict';
import { practicePath, practiceRef } from './consent-practice.mjs';

// Exercise the actual course enrollment from the field suite without creating a second pair.
export async function verifyConsentPractice({ db, request, admin, recorder, reviewer, login }) {
  const setup = '/consents/practice';
  const confirm = { confirmPractice: true };
  const run = () => request(setup, admin.headers, confirm);
  const visitor = async () => (await request('/public/pages?slug=' + practicePath, {})).json();
  const grants = async () => (await (await request('/consents', admin.headers)).json()).items;
  const viewer = await login('ConsentViewer', 'Viewer');
  assert.equal((await request(setup, {}, confirm)).status, 401);
  assert.equal((await request(setup, recorder.headers, confirm)).status, 403);
  assert.equal((await request(setup, viewer.headers, confirm)).status, 403);
  assert.equal((await request(setup, { cookie: admin.headers.cookie }, confirm)).status, 403);
  assert.equal((await request(setup, admin.headers, confirm, 'off')).status, 503);
  for (const invalid of [{}, { confirmPractice: false }, { ...confirm, name: 'Other' }])
    assert.equal((await request(setup, admin.headers, invalid)).status, 422);
  assert.equal((await visitor()).page, null);
  assert.ok(!(await grants()).some(row => row.practicePath));

  // An unrelated reservation at the same address must roll back all setup writes.
  const { rows: [reservation] } = await db.query(`INSERT INTO src_course.content_page(slug,page_kind,created_at)
    VALUES('@draft/course-collision','page',now()) RETURNING content_page_id AS id`);
  await db.query('INSERT INTO src_course.editor_address(address,content_page_id) VALUES($1,$2)', [practicePath, reservation.id]);
  assert.equal((await (await run()).json()).code, 'practice_conflict');
  assert.equal((await db.query('SELECT FROM src_course.person WHERE person_ref=$1', [practiceRef])).rowCount, 0);
  assert.equal((await db.query('DELETE FROM src_course.editor_address WHERE address=$1 AND content_page_id=$2',
    [practicePath, reservation.id])).rowCount, 1);

  // The synthetic staff logins can stay disabled. Their existing domain actors are evidence metadata only.
  await db.query('UPDATE staff_auth.staff_account SET active=false WHERE id=ANY($1::bigint[])', [[recorder.id, reviewer.id]]);
  const attempts = await Promise.all([run(), run()]);
  for (const response of attempts) assert.equal(response.status, 200, await response.clone().text());
  const { item } = await attempts[0].json();
  assert.deepEqual((await attempts[1].json()).item, item);
  assert.equal(item.reference, practiceRef);
  assert.equal(item.practicePath, practicePath);
  assert.equal(item.images.length, 1);
  assert.equal(item.withdrawnAt, null);
  assert.deepEqual((await grants()).find(row => row.id === item.id), item);
  const before = await visitor();
  assert.equal(before.page.document.sections[0].title, 'Course exercise · fictional consent');
  assert.ok(!before.destinations.includes(practicePath));
  assert.ok(!JSON.stringify(before).includes(practiceRef));
  const editor = await (await request('/pages', admin.headers)).json();
  assert.ok(!editor.destinations.includes(practicePath));
  assert.ok(!editor.pages.some(page => page.revisions.some(r => r.document.meta.slug === practicePath)));
  const withdraw = () => request('/consents/' + item.id + '/withdraw', admin.headers,
    { reference: item.reference, confirmWithdrawal: true });
  const result = (await (await withdraw()).json()).item;
  assert.ok(result.withdrawnAt);
  assert.deepEqual((await (await run()).json()).item, result);
  assert.deepEqual((await (await withdraw()).json()).item, result);
  assert.deepEqual((await grants()).find(row => row.id === item.id), result);
  assert.equal((await visitor()).page, null);
  const { rows: [counts] } = await db.query(`SELECT
    (SELECT count(*)::int FROM src_course.consent WHERE consent_ref=$1) AS grants,
    (SELECT count(*)::int FROM src_course.field_consent WHERE consent_id=$2) AS field,
    (SELECT count(*)::int FROM src_course.field_media JOIN src_course.media_consent USING(media_asset_id) WHERE consent_id=$2) AS photos,
    (SELECT count(*)::int FROM src_course.audit_event WHERE object_ref=$1 AND action='consent.practice') AS setups,
    (SELECT count(*)::int FROM src_course.audit_event WHERE object_ref=$1 AND action='withdraw') AS withdrawals,
    (SELECT count(*)::int FROM src_course.publication JOIN src_course.content_revision USING(content_revision_id)
     JOIN src_course.content_page USING(content_page_id) WHERE slug=$3) AS publications`, [practiceRef, item.id, practicePath]);
  assert.deepEqual(counts, { grants: 1, field: 0, photos: 0, setups: 1, withdrawals: 1, publications: 1 });
}
