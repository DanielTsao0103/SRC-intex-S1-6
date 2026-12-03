import { projectRef, readPair } from './field-training.mjs';

export const practicePath = '/course-consent-exercise';
export const practiceRef = 'course-consent:v1';

// The training receipt is the only source of simulated actors. These are domain
// identities, never new sign-ins or the staff user authorizing this exercise.
async function trainingActors(query) {
  const pair = await readPair(query);
  if (!pair || pair.recorder === pair.reviewer || pair.recorderId === pair.reviewerId) return null;
  const { rowCount } = await query(`SELECT a.account_id FROM account a
    JOIN person p USING(person_id) JOIN account_access_role ar USING(account_id)
    WHERE a.disabled_at IS NULL AND NOT a.field_only AND ar.role_code='editor'
      AND p.person_ref=a.auth_subject
      AND ((a.account_id=$1 AND a.auth_subject=$2) OR (a.account_id=$3 AND a.auth_subject=$4))
    FOR SHARE OF a`, [pair.recorder, projectRef + ':' + pair.recorderId,
    pair.reviewer, projectRef + ':' + pair.reviewerId]);
  return rowCount === 2 ? pair : null;
}

// Run inside the publication lock. A fixed reference and a creation audit marker
// distinguish a retry from a collision, including after permanent withdrawal.
export async function preparePractice(query, adminId, blankSection) {
  const { rows: [previous] } = await query(`SELECT c.consent_id FROM consent c
    JOIN audit_event e ON e.object_ref=c.consent_ref AND e.event_ref=$1 AND e.action='consent.practice'
    WHERE c.consent_ref=$1`, [practiceRef]);
  if (previous) return previous.consent_id;
  const pair = await trainingActors(query);
  if (!pair) return null;
  const { recorder, reviewer } = pair;
  const id = async (sql, params) => (await query(sql, params)).rows[0].id;
  const consent = await id(`WITH subject AS (
    INSERT INTO person(person_ref,full_name,created_at) VALUES($1,'Course exercise · fictional adult',now()) RETURNING person_id)
    INSERT INTO consent(consent_ref,subject_person_id,given_by_person_id,subject_was_minor,scope,granted_at)
    SELECT $1,person_id,person_id,false,'Synthetic website exercise only. No person or photo.',now()
    FROM subject RETURNING consent_id AS id`, [practiceRef]);

  // These are private fictional evidence labels. No files, signatures or photo bytes exist.
  const evidence = kind => id(`WITH doc AS (
      INSERT INTO document(document_ref,title,access_class) VALUES($1,$2,'private') RETURNING document_id)
    INSERT INTO document_version(document_id,version_no,object_key,sha256,mime_type,uploaded_by,uploaded_at)
    SELECT document_id,1,$1,encode(sha256(convert_to($2,'UTF8')),'hex'),'text/plain',$3,now()
    FROM doc RETURNING document_version_id AS id`,
  [practiceRef + '/' + kind, 'Course exercise only · simulated ' + kind, recorder]);
  await query(`INSERT INTO consent_evidence(consent_id,policy_version_id,evidence_version_id,allows_story,
    allows_media,recorded_by,verified_by,verified_at) VALUES($1,$2,$3,false,true,$4,$5,now())`,
  [consent, await evidence('policy'), await evidence('grant'), recorder, reviewer]);
  const media = await id(`INSERT INTO media_asset(media_ref,object_key,sha256,mime_type,byte_size,alt_text,uploaded_by,uploaded_at)
    VALUES($1,$1,encode(sha256(convert_to($2,'UTF8')),'hex'),'text/plain',octet_length($2::text),$2,$3,now())
    RETURNING media_asset_id AS id`, [practiceRef, 'Training metadata only. No image file.', recorder]);
  await query('INSERT INTO media_consent(media_asset_id,consent_id) VALUES($1,$2)', [media, consent]);

  // A null editor_key keeps the exercise out of the canvas, custom page quota and menus.
  const page = await id(`INSERT INTO content_page(slug,page_kind,created_at) VALUES($1,'page',now())
    RETURNING content_page_id AS id`, [practicePath]);
  await query('INSERT INTO editor_address(address,content_page_id,was_published) VALUES($1,$2,true)', [practicePath, page]);
  const title = 'Course exercise · fictional consent';
  const document = { schema: 1, template: 'generic', meta: { label: title, slug: practicePath, archived: false },
    sections: [{ ...blankSection('text', 'hero'), title, body: 'This training page uses fictional records. No photo or personal information is shown.' }] };
  const revision = await id(`INSERT INTO content_revision(content_page_id,version_no,title,body,author_account_id,created_at)
    VALUES($1,1,$2,$3,$4,now()) RETURNING content_revision_id AS id`, [page, title, JSON.stringify(document), recorder]);
  await query('INSERT INTO content_media(content_revision_id,media_asset_id) VALUES($1,$2)', [revision, media]);
  await query(`INSERT INTO publication(content_revision_id,event_no,action,actor_account_id,occurred_at)
    VALUES($1,1,'publish',$2,clock_timestamp())`, [revision, reviewer]);
  await query(`INSERT INTO audit_event(event_ref,action,object_type,object_ref,occurred_at,summary)
    VALUES($1,'consent.practice','consent',$1,clock_timestamp(),$2)`,
  [practiceRef, 'Staff administrator ' + adminId + ' created the synthetic course exercise with simulated training roles.']);
  if (!await readPracticePage(query)) throw Error('Practice page was not eligible for publication');
  return consent;
}

export async function readPracticePage(query) {
  const { rows: [page] } = await query(`SELECT r.body FROM content_page p
    JOIN safe_public_content r USING(content_page_id) JOIN content_media cm USING(content_revision_id)
    JOIN media_consent mc USING(media_asset_id) JOIN consent c USING(consent_id)
    JOIN audit_event e ON e.event_ref=c.consent_ref AND e.action='consent.practice'
    WHERE p.slug=$1 AND p.editor_key IS NULL AND p.archived_at IS NULL AND c.consent_ref=$2`,
  [practicePath, practiceRef]);
  return page ? { id: 'page-course-consent', document: JSON.parse(page.body) } : null;
}
