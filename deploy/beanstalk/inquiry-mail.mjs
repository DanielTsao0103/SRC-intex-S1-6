import { renderReviewed } from './reviewed-mail.mjs';
import { createHash, createHmac, randomUUID } from 'node:crypto';
import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';

const topics = {
  university: 'your university project', business: 'working together on a business partnership',
  donor: 'supporting our work', funder: 'a funding opportunity',
  volunteer_mentor: 'volunteering or mentoring', other: 'getting involved',
};
const address = value => typeof value === 'string' && /^[^\s,;<>@]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(value)
  && !/(@|\.)(invalid|localhost|test|example|example\.(com|net|org))$/i.test(value);
const secretToken = (secret, ref) => createHmac('sha256', secret).update('partnership:v1:' + ref).digest('base64url');
export const invitationKey = token => 'partner-v1:' + createHash('sha256').update(token).digest('hex');

export function confirmation(type, reference = '', name = '') {
  const greeting = /^[\p{L}\p{M}][\p{L}\p{M} ’'-]{0,59}$/u.test(name) ? 'Hello ' + name + ',' : '';
  return {
    subject: 'We received your inquiry | SR&C',
    greeting, reference,
    intro: `Thanks for reaching out to Solomon Rise and Care Association about ${topics[type] ?? topics.other}. Our team will review your message.`,
    invite: 'If you’d like to take the next step, tell us what you have in mind and when you’d like to start.',
    footer: 'This private link works for 7 days. You can also reply directly to this email.',
  };
}

// Only the validated greeting and generated reference vary within a topic. Never echo the inquiry text.
export function renderConfirmation(copy, origin, token) {
  const url = `${origin}/#/inquiry/partnership?key=${token}`;
  const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const text = [copy.greeting, copy.intro, copy.invite, 'Add partnership details\n' + url, copy.footer, 'The SR&C team',
    copy.reference && 'Reference ' + copy.reference].filter(Boolean).join('\n\n');
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;background:#f2f8ff;color:#0a1a33;font:16px/1.55 Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 14px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:white;border-radius:24px;border:1px solid #dae5f1">
<tr><td style="padding:32px 7% 18px;font-size:22px;font-weight:bold;letter-spacing:-1px">
<img width="31" height="26" alt="" src="${escape(origin)}/brand/shell-blue.png" style="vertical-align:middle;margin-right:7px">SR&amp;C</td></tr>
<tr><td style="padding:0 7% 32px">
<h1 style="font-size:34px;line-height:1.1;letter-spacing:-1.4px;margin:10px 0 22px">We received your inquiry.</h1>
${copy.greeting ? '<p style="margin:0 0 12px">' + escape(copy.greeting) + '</p>' : ''}
<p style="margin:0 0 16px">${escape(copy.intro)}</p><p style="margin:0 0 24px">${escape(copy.invite)}</p>
<a href="${escape(url)}" style="color:white;display:inline-block;background:#0a1a33;border-radius:28px;padding:14px 22px;text-decoration:none;font-weight:bold;font-size:15px">Add partnership details</a>
<p style="margin:22px 0 0;font-size:14px;color:#516078">${escape(copy.footer)}</p>
<p style="margin:26px 0 0;padding-top:20px;border-top:1px solid #dae5f1;font-size:14px;font-weight:bold">The SR&amp;C team</p>
${copy.reference ? '<p style="margin:6px 0 0;color:#516078;font:12px/1.5 Arial,sans-serif;overflow-wrap:anywhere">Reference ' + escape(copy.reference) + '</p>' : ''}
</td></tr></table></td></tr></table></body></html>`;
  return { subject: copy.subject, text, html };
}

export function sesTransport(client, { from, replyTo, configurationSet }) {
  return async (message, attempt) => {
    if (!address(message.to)) return { state: 'suppressed' };
    const part = Data => ({ Charset: 'UTF-8', Data });
    const command = new SendEmailCommand({
      FromEmailAddress: from, ReplyToAddresses: [replyTo], ConfigurationSetName: configurationSet,
      Destination: { ToAddresses: [message.to] }, EmailTags: [{ Name: 'src_attempt', Value: attempt }],
      Content: { Simple: { Subject: part(message.subject), Body: {
        Text: part(message.text), ...(message.html && { Html: part(message.html) }),
      } } },
    });
    try {
      const response = await client.send(command, { abortSignal: AbortSignal.timeout(1900) });
      return response.MessageId ? { state: 'accepted', messageId: response.MessageId } : { state: 'unknown' };
    } catch (error) {
      // A timeout can follow provider acceptance. Only retry an explicit throttling rejection.
      if (error.name === 'TooManyRequestsException') return { state: 'throttled' };
      const status = error.$metadata?.httpStatusCode;
      return { state: status >= 400 && status < 500 ? 'failed' : 'unknown' };
    }
  };
}

export function configuredMail(env = process.env) {
  if (env.MAIL_DELIVERY_ENABLED !== 'true') return null;
  const { APP_ORIGIN: origin, SES_FROM_ADDRESS: from, INQUIRY_REPLY_TO: replyTo,
    INQUIRY_STAFF_EMAIL: staffEmail, INQUIRY_LINK_SECRET: secret, SES_CONFIGURATION_SET: configurationSet } = env;
  if (!/^https:\/\/[a-z0-9.-]+$/i.test(origin) || ![from, replyTo, staffEmail].every(address)
      || !secret || Buffer.byteLength(secret) < 32 || !configurationSet || !env.AWS_REGION) {
    console.error(JSON.stringify({ event: 'inquiry_mail_configuration_incomplete' }));
    return null;
  }
  const client = new SESv2Client({ region: env.AWS_REGION, maxAttempts: 1, ignoreConfiguredEndpointUrls: true });
  return { mode: 'ses', origin, secret, staffEmail, send: sesTransport(client, { from, replyTo, configurationSet }) };
}

// Keep ordinary intake available during a staged release if migration 104 is still pending.
export async function readyMail(query, config) {
  if (!config) return null;
  try {
    const { rows: [row] } = await query(`SELECT
      has_table_privilege(to_regclass('src_course.inquiry_partnership'), 'SELECT')
      AND has_table_privilege(to_regclass('src_course.inquiry_partnership'), 'INSERT') AS ready`);
    if (row?.ready) return config;
  } catch { /* Report readiness without connection details. */ }
  console.error(JSON.stringify({ event: 'inquiry_mail_storage_unavailable' }));
  return null;
}

export async function queueInquiryMail(query, config, id) {
  const { rows: [row] } = await query(`
    SELECT i.inquiry_ref, r.inquiry_type_code, r.submitted_email, r.submitted_name, a.login_email, b.login_email AS backup
    FROM src_course.inquiry i JOIN src_course.inquiry_revision r USING (inquiry_id)
    LEFT JOIN src_course.account a ON a.account_id=i.owner_account_id AND a.disabled_at IS NULL
    LEFT JOIN src_course.inquiry_calendar c ON c.singleton
    LEFT JOIN src_course.account b ON b.account_id=c.backup_account_id AND b.disabled_at IS NULL
    WHERE i.inquiry_id=$1 AND r.version_no=1 AND r.contact_consent_at IS NOT NULL`, [id]);
  const copy = confirmation(row.inquiry_type_code, row.inquiry_ref, row.submitted_name);
  const recipient = [row.login_email, row.backup].find(address) ?? config.staffEmail;
  const key = invitationKey(secretToken(config.secret, row.inquiry_ref));
  const alert = `New ${row.inquiry_type_code.replace('_', '/')} inquiry ${row.inquiry_ref} is ready for review.\n\n${config.origin}/#/admin/inquiries/${row.inquiry_ref}`;
  await query(`INSERT INTO src_course.email_outbox
      (inquiry_id,idempotency_key,kind,recipient_email,subject,body_snapshot,status,attempt_count,created_at)
    VALUES ($1,$2,'acknowledgment',$3,$4,$5,'queued',0,now()),
           ($1,$6,'staff_notification',$7,'New inquiry for review',$8,'queued',0,now())`,
    [id, key, row.submitted_email, copy.subject, JSON.stringify(copy), 'staff-v1:' + row.inquiry_ref, recipient, alert]);
}

// Only process jobs created by the active application workflow. No historical backfill.
const pending = `(o.idempotency_key LIKE 'partner-v1:%' AND o.kind='acknowledgment'
  OR o.idempotency_key LIKE 'staff-v1:%' AND o.kind='staff_notification'
  OR o.idempotency_key LIKE 'review-v1:%' AND o.kind IN ('approved_reply','donor_update'))`;

async function claim(transaction) {
  return transaction(async query => {
    const { rows: [row] } = await query(`
      SELECT o.*,ai.reviewed_by FROM src_course.email_outbox o
      LEFT JOIN src_course.ai_run ai USING(ai_run_id)
      LEFT JOIN src_course.mail_attempt a ON a.attempt_ref=o.current_attempt
      WHERE o.status='queued' AND ${pending} AND (a.lease_until IS NULL OR a.lease_until <= now())
      ORDER BY (o.kind='acknowledgment') DESC,o.email_outbox_id LIMIT 1 FOR UPDATE OF o SKIP LOCKED`);
    if (!row) return null;
    const attempt = randomUUID();
    await query(`INSERT INTO src_course.mail_attempt(attempt_ref,email_outbox_id,number,approved_by,lease_until)
      VALUES ($1,$2,$3,$4,clock_timestamp()+interval '15 seconds' * $3::integer)`,
      [attempt, row.email_outbox_id, row.attempt_count + 1, row.reviewed_by]);
    await query(`UPDATE src_course.email_outbox SET status='dispatching',current_attempt=$1,
      attempt_count=attempt_count+1,dispatch_version=dispatch_version+1 WHERE email_outbox_id=$2`, [attempt,row.email_outbox_id]);
    await query(`INSERT INTO src_course.mail_dispatch_event(email_outbox_id,attempt_ref,state,reason)
      VALUES ($1,$2,'dispatching','claimed')`, [row.email_outbox_id,attempt]);
    return { ...row, attempt };
  });
}

// The last read runs after the claim commits. The provider never holds a pool connection.
async function eligibleContent(transaction, config, row) {
  return transaction(async query => {
    const { rows: [source] } = await query(`SELECT i.inquiry_ref, ai.output_text,ai.purpose,c.message_body,l.app_origin
      FROM src_course.mail_policy o LEFT JOIN src_course.inquiry i USING(inquiry_id)
      LEFT JOIN src_course.inquiry_revision r ON r.inquiry_id=i.inquiry_id AND r.version_no=1
      LEFT JOIN src_course.ai_run ai ON ai.ai_run_id=o.ai_run_id
      LEFT JOIN src_course.reviewed_mail_content c ON c.email_outbox_id=o.email_outbox_id
      LEFT JOIN src_course.reviewed_mail_link l ON l.email_outbox_id=o.email_outbox_id
      WHERE o.email_outbox_id=$1 AND o.current_attempt=$2 AND o.status='dispatching' AND i.archived_at IS NULL
      AND (o.kind='donor_update' OR r.contact_consent_at IS NOT NULL)
      AND (o.kind<>'acknowledgment' OR NOT EXISTS(SELECT 1 FROM src_course.current_communication_permission p
        WHERE p.recipient_email=o.recipient_email AND p.purpose='inquiry_followup' AND p.action='withdraw'))
      AND (o.ai_run_id IS NOT NULL OR o.created_at > now()-interval '7 days')`, [row.email_outbox_id,row.attempt]);
    if (!source) return null;
    if (row.ai_run_id) return source.app_origin === config.origin && renderReviewed({ ...row, ...source });
    if (row.kind === 'staff_notification') return { subject: row.subject, text: row.body_snapshot };
    const token = secretToken(config.secret, source.inquiry_ref);
    return invitationKey(token) === row.idempotency_key && renderConfirmation(JSON.parse(row.body_snapshot), config.origin, token);
  });
}

async function recordStaffReply(query, row) {
  await query('SELECT inquiry_id FROM src_course.inquiry WHERE inquiry_id=$1 FOR UPDATE', [row.inquiry_id]);
  await query(`INSERT INTO src_course.inquiry_status_event
    (inquiry_id,event_no,to_status,actor_account_id,changed_at,staff_response)
    SELECT inquiry_id,event_no+1,to_status,$2,clock_timestamp(),true FROM src_course.inquiry_status_event
    WHERE inquiry_id=$1 ORDER BY event_no DESC LIMIT 1`, [row.inquiry_id,row.reviewed_by]);
  await query('UPDATE src_course.inquiry SET row_version=row_version+1 WHERE inquiry_id=$1', [row.inquiry_id]);
}

async function dispatch(transaction, config) {
  const row = await claim(transaction);
  if (!row) return false;
  const content = await eligibleContent(transaction, config, row);
  let result = { state: 'suppressed' };
  if (content) {
    try {
      result = await config.send({ ...content, to: row.recipient_email }, row.attempt);
      if (result.state === 'accepted' && !result.messageId) result = { state: 'unknown' };
    } catch { result = { state: 'unknown' }; }
  }
  const state = result.state === 'throttled' ? (row.attempt_count < 2 ? 'queued' : 'failed') : result.state;
  await transaction(async query => {
    const { rowCount } = await query(`UPDATE src_course.email_outbox SET status=$1,dispatch_version=dispatch_version+1,
      sent_at=CASE WHEN $1='accepted' THEN clock_timestamp() END
      WHERE email_outbox_id=$2 AND current_attempt=$3 AND status IN ('dispatching','unknown')`, [state, row.email_outbox_id,row.attempt]);
    if (!rowCount) return;
    if (result.messageId) await query('UPDATE src_course.mail_attempt SET provider_message_id=$1 WHERE attempt_ref=$2',
      [result.messageId, row.attempt]);
    if (state === 'captured') await query('INSERT INTO src_course.local_mail_delivery(email_outbox_id) VALUES ($1)', [row.email_outbox_id]);
    if (state === 'accepted' && row.kind === 'approved_reply') await recordStaffReply(query, row);
    await query(`INSERT INTO src_course.mail_dispatch_event(email_outbox_id,attempt_ref,state,reason)
      VALUES ($1,$2,$3,$4)`, [row.email_outbox_id, row.attempt, state, result.state]);
  });
  if (row.kind === 'acknowledgment') console.info(JSON.stringify({
    event: 'inquiry_confirmation', state, elapsedMs: Date.now() - row.created_at.getTime(),
  }));
  return true;
}

export function startInquiryMail(transaction, config) {
  const active = new Set();
  let stopped = false, recovering = false, requested = false;
  const logError = () => console.error(JSON.stringify({ event: 'inquiry_mail_processing_failed' }));
  function track(task) {
    const work = task.catch(logError).finally(() => {
      active.delete(work);
      if (requested && !stopped) wake();
    });
    active.add(work);
  }
  function wake() {
    if (stopped) return;
    requested = active.size >= 2;
    while (active.size < 2) track((async () => {
      while (!stopped && await dispatch(transaction, config)) { /* drain queued jobs */ }
    })());
  }
  async function recover() {
    if (recovering || stopped) return;
    recovering = true;
    try {
      await transaction(query => query(`WITH expired AS (
        UPDATE src_course.email_outbox o SET status='unknown', dispatch_version=dispatch_version+1
        FROM src_course.mail_attempt a WHERE o.status='dispatching' AND ${pending}
        AND a.attempt_ref=o.current_attempt AND a.lease_until < now() RETURNING o.email_outbox_id,o.current_attempt)
        INSERT INTO src_course.mail_dispatch_event(email_outbox_id,attempt_ref,state,reason)
        SELECT email_outbox_id,current_attempt,'unknown','lease_expired' FROM expired`));
      wake();
    } catch { logError(); }
    finally { recovering = false; }
  }
  const timer = setInterval(recover, 5000);
  timer.unref();
  void recover();
  return { wake, async stop() {
    stopped = true;
    clearInterval(timer);
    await Promise.allSettled([...active]);
  } };
}
