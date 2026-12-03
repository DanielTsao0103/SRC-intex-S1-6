// Disposable PostgreSQL only. No real images, files, credentials or consent evidence are used.
import { randomUUID } from 'node:crypto';
import { blankSection } from '../../prototype/src/editor/model.ts';

export async function consentFixture(db, label) {
  return db.transaction(async query => {
    await query('SET LOCAL search_path=pg_catalog,src_course');
    const id = async (sql, params) => (await query(sql, params)).rows[0].id;
    const person = name => id('INSERT INTO person(person_ref,full_name,created_at) VALUES($1,$2,now()) RETURNING person_id AS id',
      [randomUUID(), 'Synthetic ' + name]);
    const account = async name => id(`INSERT INTO account(person_id,auth_subject,login_email,created_at)
      VALUES($1,$2,$3,now()) RETURNING account_id AS id`, [await person(name), randomUUID(), randomUUID() + '@example.invalid']);
    const creator = await account('recorder'), reviewer = await account('reviewer');
    await query("INSERT INTO account_access_role(account_id,role_code,granted_at) VALUES($1,'editor',now())", [reviewer]);
    const evidence = title => id(`WITH doc AS (
        INSERT INTO document(document_ref,title,access_class) VALUES($1,$2,'private') RETURNING document_id
      ) INSERT INTO document_version(document_id,version_no,object_key,sha256,mime_type,uploaded_by,uploaded_at)
      SELECT document_id,1,$1,repeat('0',64),'text/plain',$3,now() FROM doc RETURNING document_version_id AS id`,
    [randomUUID(), 'Synthetic ' + title, creator]);
    const subject = await person(label), giver = await person('guardian');
    const grant = ref => id(`INSERT INTO consent(consent_ref,subject_person_id,given_by_person_id,subject_was_minor,
        guardian_relationship,scope,granted_at) VALUES($1,$2,$3,true,'Parent','Synthetic website photo',now())
        RETURNING consent_id AS id`, [ref, subject, giver]);
    const reference = randomUUID(), consent = await grant(reference);
    await query(`INSERT INTO consent_evidence(consent_id,policy_version_id,evidence_version_id,allows_story,allows_media,
      recorded_by,verified_by,verified_at) VALUES($1,$2,$3,false,true,$4,$5,now())`,
    [consent, await evidence('policy'), await evidence('grant'), creator, reviewer]);
    const attach = async grantId => {
      const media = await id(`INSERT INTO media_asset(media_ref,object_key,sha256,mime_type,byte_size,alt_text,uploaded_by,uploaded_at)
        VALUES($1,$2,repeat('a',64),'image/png',1,'Fictional classroom illustration',$3,now()) RETURNING media_asset_id AS id`,
      [randomUUID(), 'private-fixture/' + randomUUID(), creator]);
      await query('INSERT INTO media_consent(media_asset_id,consent_id) VALUES($1,$2)', [media, grantId]);
      return media;
    };
    const media = await attach(consent);
    // A grant shared with field review must never appear in this website-only workflow.
    const fieldRef = randomUUID(), fieldId = await grant(fieldRef);
    await attach(fieldId);
    const project = await id(`INSERT INTO project(project_ref,name,description,status)
      VALUES($1,'Synthetic project','Consent fixture','active') RETURNING project_id AS id`, [randomUUID()]);
    await query("INSERT INTO project_pillar(project_id,pillar_code) VALUES($1,'EDU')", [project]);
    const revision = await id(`WITH entry AS (
      INSERT INTO field_entry(client_uuid,entry_ref,entry_type,project_id,pillar_code,recorded_by,captured_at,synced_at)
      VALUES($1,$2,'story',$3,'EDU',$4,now(),now()) RETURNING field_entry_id
    ) INSERT INTO field_revision(field_entry_id,version_no,client_operation_uuid,occurred_on,location_status,created_by,created_at)
      SELECT field_entry_id,1,$5,current_date,'unavailable',$4,now() FROM entry RETURNING field_revision_id AS id`,
    [randomUUID(), randomUUID(), project, creator, randomUUID()]);
    await query('INSERT INTO field_consent(field_revision_id,consent_id) VALUES($1,$2)', [revision, fieldId]);

    const slug = '/consent-' + label;
    const page = await id(`INSERT INTO content_page(slug,page_kind,editor_key,editor_custom,created_at)
      VALUES($1,'page',$2,true,now()) RETURNING content_page_id AS id`, [slug, 'page-consent-' + label]);
    const document = { schema: 1, template: 'generic', meta: { label: 'Fictional exhibit', slug, archived: false },
      sections: [{ ...blankSection('text', 'hero'), title: 'Fictional exhibit' }] };
    const content = await id(`INSERT INTO content_revision(content_page_id,version_no,title,body,author_account_id,created_at)
      VALUES($1,1,'Fictional exhibit',$2,$3,now()) RETURNING content_revision_id AS id`, [page, JSON.stringify(document), creator]);
    await query('INSERT INTO content_media(content_revision_id,media_asset_id) VALUES($1,$2)', [content, media]);
    await query(`INSERT INTO publication(content_revision_id,event_no,action,actor_account_id,occurred_at)
      VALUES($1,1,'publish',$2,clock_timestamp())`, [content, reviewer]);
    return { reference, consent, fieldRef, fieldId, slug, content, reviewer, document };
  });
}
