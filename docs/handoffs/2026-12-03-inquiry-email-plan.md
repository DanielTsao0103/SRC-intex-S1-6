# SR&C inquiry emails and partnership details

December 3, 2026 · Daniel Tsao · CRM03 and CRM04

## Two emails for an inquiry

**Confirmed decision, December 3.** Daniel requested an immediate confirmation and a separate staff reply. This supersedes the earlier manual-only drafting plan. CRM03 and CRM04 are tracked on [Daniel’s card](https://trello.com/c/W1tKrfkz).

1. The fixed subject is “Inquiry confirmation | SR&C received your inquiry”. The private form is optional. The receipt goes straight to the mail worker without waiting for the model.
2. The background worker triages the inquiry and prepares a reply. When the one-time form is saved, the worker repeats both steps with the combined information. The earlier draft stays in history. Any earlier approval or preview becomes invalid. Saving details sends no additional receipt.
3. In **Email → Inquiry replies**, an Admin or Editor compares the message and answers with the triage and draft. Resolve bracketed questions, save corrections with a reason and approve. Preview the final text and recipient, then click **Send reply**. Only this action queues the follow-up. Check delivery history in the inquiry.

**Implementation and limits.** The model receives fixed choices and locally derived signals. Raw messages, open-ended answers and contact details remain on the server. Staff must check for questions the signals missed and supply verified facts. Each successful pass uses two requests within the existing shared allowance, plus any retries. If generation fails, review the inquiry history and use manual drafting. No historical mail is backfilled. Permissions, opt-outs, the original address and current source are checked again before sending. An already accepted message cannot be recalled.

**Release plan.** Use the checked-in Beanstalk pipeline and existing mail, triage and partnership configuration. No DDL or new AWS resources. Verify the new receipt with a consented test, check the updated draft after a follow-up, and leave Send to staff. If drafting fails, pause automatic triage and use manual review. If outbound delivery is unsafe, disable mail before rollback and reconcile queued items before resuming. Avoid dispatching any obsolete approvals with an older worker.

## Live review and recovery

**Verified December 3.** [PR #100](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/100) deployed as `gh-046badbb1a6887270352eab6f8d76c54fa051a43-47244498430-1` to `intex-web`. [Release checks](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47244498430) passed. The temporary instance version warning cleared to Ready/Green. Both readiness checks, six inquiry email paths, private form protection and the offline desktop and mobile previews passed. One authorized test reached Gmail with the new subject, SPF and DKIM passed, and SES accepted it in 290 ms. That measures handoff only.

The original draft appeared in Email, with approval blocked for missing facts. New form answers shifted the triage from Other to Volunteer/Mentor and invalidated the first draft. The provider did not return a usable replacement after retries. No second email went out. No external staff reply was tested. Local mail capture verified approval, preview and duplicate Send behavior.

**Implementation choice.** On exhausted generation, retain the failure and add a separate local template for the current inputs, using triage when available. A reviewer must replace all bracketed prompts and verify every answer. On startup recover unhandled failures from the two-form workflow only. No resending, approval or historical outreach. A closed queue refreshes while visible and an open editor keeps its edits. No additional AWS configuration or migration. For rollback to `046badb`, check failed runs in inquiry history manually. Staff retain responsibility for QA and Send.

## Receipt timing check

The two-second target covers handoff for a new valid inquiry. Inbox delivery also depends on the recipient’s provider. The production measurement above is one result. In a [passing PostgreSQL 18 job](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47247122332), the six local capture times ranged from 1,245 to 1,439 ms. Two main jobs including [the first recovery release attempt](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47247539474/attempts/1) exceeded the deadline.

**Investigation.** Disabling compilation on the final mail read alone left [hosted capture times](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47248251239) at 1,898 to 1,983 ms. Removed that change. The intake path checks the published source page against the editor’s full media and visibility query before committing the inquiry.

**Implementation choice.** Disable PostgreSQL just-in-time compilation in the new inquiry transaction before that lookup. Keep the full mail policy, consent, source and recipient checks and the same test deadline. Report both intake and capture times. Local PostgreSQL 16 has no compiler, so use the hosted test to evaluate the change. No schema migration or change to the database server. Revert the transaction setting independently if needed.

## Production email activation

**December 3 Mountain time, December 4 UTC.** Daniel authorized production access and agreed to monitor bounce and complaint alerts. This supersedes the pending verification and sandbox status below. SES in us-west-1 reported successful domain signing, granted transactional production access and enabled sending. The service accepted a simulator delivery and a separate direct delivery test. Gmail showed the direct message in the inbox with SPF and DKIM passing. The direct SES API call took 606 ms. This measures only the API call.

**Feedback.** The transactional configuration set suppresses bounces and complaints. SES publishes those events through EventBridge to a confirmed SNS subscription. An input transformer passes the event type, time, SES message ID and action instructions without the visitor address or inquiry text. A simulator bounce produced an alert in the monitored inbox. Check the regional SES suppression list when alerted, stop further contact and investigate the underlying issue. Do not retry complaints or hard bounces.

**Website configuration.** The production app remains on `gh-c3cec267cd4cf6fb7c32526003e8f49fefdf94dc-47234992705-1` with [PR #90](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/90). The initial encrypted parameter reference rolled back because the runtime permissions boundary did not cover the read. The website policy and boundary version 3 limit the additions to the website role, sending from the approved no-reply address with the domain and configuration set, and reading one SecureString for invitation signing. Both actions passed IAM simulation. The app checks table permissions on startup. This session did not run any DDL.

**Verified live.** The website accepted the signing reference and `MAIL_DELIVERY_ENABLED=true`. The update completed at 00:57 UTC. After the prior instance rotated out, Beanstalk returned to Ready/Green with no health warnings. Both readiness endpoints returned 200 and ready. The [staff Email page](https://solomonriseandcare.1-06.is404.net/#/admin/email) reported active confirmations. All six inquiry paths passed required, malformed and valid address checks.

One authorized synthetic submission through Other on the [public site](https://solomonriseandcare.1-06.is404.net/#/inquiry) produced a single matching confirmation in the test inbox. SPF and DKIM passed. The application logged 331 ms from outbox creation to SES acceptance. This is one observation, with no guarantee of two-second inbox placement. Both email formats included the private invitation. The form suggested Myself and saved a required goal and timing plus an optional response to the original inquiry. Staff readback confirmed the saved values and accepted status. Reopening showed Details already received. Archiving the test retained its audit history and closed its link. This exercises the 105–106 storage and permissions without separately attesting to the migration ledger. No donor campaign or reviewed AI reply was sent.

**Rollback.** If delivery needs to stop, set `MAIL_DELIVERY_ENABLED=false`, wait for the update and check the staff Email page and website readiness. Preserve the signing material, pending investigation records, database, DNS and feedback monitoring. Before restoring earlier IAM settings, remove the environment’s signing reference, confirm that removal succeeded, and check for intervening policy changes. Version 2 predates the two scoped additions.

## DNS and sender verification

**Verified December 3.** Daniel asked Codex to use the existing course access instructions and publish the approved email records. All three new SES signing CNAMEs were active after reloading the DNS portal. Cloudflare and Google public DNS each returned the exact AWS targets for all three records. All ten original records, including the website and TLS records, were unchanged. This resolves the earlier DNS sign-in blocker. No login details belong in the repository.

The approved sender is `no-reply@solomonriseandcare.1-06.is404.net`. The live `intex-web` configuration now specifies this address, `src-inquiry-transactional` and `us-west-1`. The configuration update started on `gh-11853054c1e3a54dc3788a960c8c6a3d7e1e3b0e-47227961484-1`. Sending remains off. No database migration or permission change was part of this update.

**Hosted checks.** Beanstalk reported a successful update at 23:46 UTC. A temporary version and capacity warning cleared after the extra instance rotated out. The environment returned to Ready/Green with one healthy instance and the three settings present. Both readiness endpoints returned HTTP 200 and ready. The six inquiry topics still required a valid email, the privacy notice was present and the private page rejected a missing invitation. Browser writes were blocked.

**Production access.** At 23:48 UTC SES still reported DKIM pending and the domain was unverified for sending. The AWS account remains in the sandbox. The AWS owner must confirm the team can handle bounce and complaint notifications and sends only requested messages before making the [production access request](https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html). The suppression list alone does not demonstrate a monitored process.

**Rollback.** Leave delivery disabled. For a configuration regression, first compare the current environment with this receipt. Remove only the three newly added settings if they are still unchanged and no later release depends on them. Recheck site readiness. Keep the existing website and certificate records intact.

## AWS release and email activation

**Verified December 3.** Daniel approved live publication. [PR #90](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/90) merged as `df64cb0` after [four checks passed](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47225955119). The first main job skipped a superseded package. The [successor release](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47226665513) contains the merge plus only a social-preview CSS change. The `intex-web` environment in us-west-1 deployed `gh-88a2cb08a55192e9ec52857efbf98d0440c0fc08-47226665513-1`. Its recorded prior version was `gh-2765753fc8e3fb6ffc22d14ffa094a9142903cf6-47224989042-1`. Preserve the database and audit history in any rollback. Check for newer releases before changing the environment.

During rotation, fresh browsers briefly saw a mix of old and new forms. After completion the [live inquiry](https://solomonriseandcare.1-06.is404.net/#/inquiry) showed email autofill and handled missing, malformed and valid single addresses for all six topics. The partnership page without a key showed an unavailable notice, no answers and a contact link. The privacy notice described the link. Browser writes were blocked. No live test inquiry, delivery or saved partnership response was created. Database readiness and staff setup returned HTTP 200 and ready. The environment recovered to Ready/Green and the deployment workflow passed its final health checks.

**At initial release.** Daniel explicitly authorized the website subdomain, its verification records and its no-reply sender. AWS created the domain identity and configuration set `src-inquiry-transactional` with bounce and complaint suppression. At this check, DKIM was pending, the course DNS portal required sign-in and SES remained in the sandbox. No Gmail sender was configured. The application flag stays off. Do not treat registration as sender verification.

1. [DNS publication and sender configuration](#dns-and-sender-verification) supersede the original sign-in blocker. Check SES verification independently of public DNS.
2. The database operator reviews and installs 105 and 106 plus runtime grants from the [owner package](../../ops/database/README.md). No owner installation was performed in this release. The separate private operator connection is required. The upgrade from 104, all 40 migration digests and the restricted application probe passed on disposable PostgreSQL.
3. The AWS owner confirms a monitored bounce and complaint process, SES production access and send permissions. Store a stable invitation signing secret through the approved server configuration. Test acceptance, delivery, private form submission and staff readback before enabling public sending. The two-second goal remains unverified on AWS.

## No-reply release

**Daniel’s December 3 direction supersedes the monitored reply copy below.** Require an email with every inquiry. Use a no-reply service and do not use the organization’s Gmail address. The public form and API share a single-address validator. The original inquiry retains the address and contact permission. The form linked from email never asks the sender to type the address again.

**Release controls.** The SES adapter requires a verified no-reply sender for actual delivery. It sets no Reply-To header. Confirmations direct recipients to the private form. An owner, backup or configured fallback can receive alerts. When none is available, staff use the existing inbox and no alert is queued. Keep sending off until identity verification, production access, configuration set, feedback processing, secret, send permission, owner migrations and a controlled delivery test are complete. The site release can accept inquiries independently. It never backfills past inquiries.

## Tailored partnership form

**Daniel’s request, December 3.** After confirming receipt of the Gmail examples, Daniel asked for a clearer email and questions suited to each partner. This local revision supersedes the original single-question form and older sample copy below. It uses the same private link for both steps. The original emails retain their formatting.

**Implementation choices for review.** The [confirmation](../../deploy/beanstalk/inquiry-mail.mjs) names the inquiry topic, confirms receipt and previews the next questions above one **Add partnership details** button. A text version includes the same link, reply option and seven-day expiry. The confirmation does not wait for triage. Where available, the existing AI classification can suggest a participant type. The sender can correct it.

1. Confirm who you represent, what you hope to do and when. Reuse the original organization and role or enter a different affiliation. The page never displays the original contact details or message.
2. Choose how staff should follow up and share any additional message. All second-step answers are optional. The [form and API share these questions](../../prototype/src/data/partnershipFields.ts). A donor, funder or volunteer topic determines the questions even if the person represents an organization. Other inquiries use the confirmed participant.

| Partner or topic | What staff learn |
| --- | --- |
| University or college | Team, expected project output and academic deadlines |
| Business | Contribution, capacity and support needed |
| Other organization | Communities served, resources and coordination needs |
| Individual | Interests, experience and help getting started |
| Volunteer or mentor | Skills, location and availability |
| Donor | Project interests, type of gift and questions before giving |
| Funder | Eligibility, application deadline and reporting needs |

Only active questions are submitted. The API checks lengths, allowed choices and valid reuse, then saves the response, labeled answers and audit event together. Admin and Editor can read them on the original inquiry. A repeat visit displays completion without returning the answers. See the [API contract](../backend/api-contract.md) and [table guide](../../ops/database/table-guide.md).

**Release sequence.** The team's migration 104 belongs to public measurements. This branch moved its unpublished partnership migration to 105 and added 106 for optional answers. Rebuild disposable databases with old numbering. Leave applied migration history intact. The two existing Gmail examples used a temporary local database with the earlier schema and received the additional question tables for this test only. Owner review, grants, deployment, approved templates, SES enablement and real acceptance and delivery measurements remain open.

**Verified locally.** A clean PostgreSQL install matched 40 migrations, 125 application tables, 761 columns, 231 foreign keys and 27 views. The six topics reached local capture in 9–36 ms. Browser checks covered the email button, role changes, five widths from 320 to 1360 pixels, saving once, staff readback, optional message and contact preference. A separate offline preview simulates submission without saving. The pre-existing university and volunteer links opened both steps on the test Mac without a submission. The local test server is scheduled to stop at 5:21 PM Mountain on December 3. No additional messages were sent. No live SES or physical-device test was performed.

## Drew’s handoff and reviewed sends

**Local implementation at `3a05664` reconciled with main `788dec1` in `b14ceb7`.** Daniel requested a build based on Drew’s “SR&C Email System Handoff.” Its operational instructions did not authorize publication, deployment, account changes or external messages. This section updates the earlier build notes below.

- A new inquiry records evidence of contact consent only. It never subscribes the sender to newsletters or reverses a withdrawal. When sending is enabled the same transaction records the confirmation and staff alert. The latest template includes a validated greeting when appropriate and the full inquiry reference. The alert gives the topic, reference and staff link.
- In **Inquiries**, open an inquiry, correct and approve a reply, then choose **Load approved drafts and history** and **Preview email**. Admin and Editor can queue one reviewed version to the saved recipient. In **Email**, Admin can choose one eligible newsletter subscriber per approved donor update. Existing manual copy remains available. Addresses and content come from the database. The preview hides the private preference token. Refresh history after queueing.
- The [adapter](../../deploy/beanstalk/reviewed-mail.mjs) retains Drew’s serialized approval for the database checks. The recipient sees the approved content, applicable protected figures, evidence links and private preferences. The [worker](../../deploy/beanstalk/inquiry-mail.mjs) checks policy after claiming, before provider contact. Only accepted reviewed replies record a staff response. An uncertain attempt needs provider investigation. Only confirmed throttling receives automated retries and one further Admin retry after exhaustion.
- Drew’s runtime files, provider, prompts, model and automatic triage setting match main. **No new AI fields are required.** The form uses the original submission, existing triage topic if relevant and the sender’s final selection. This supersedes the experimental participant field in the first local implementation.
- Opening the [preferences page](../../prototype/src/routes/public/MailLinks.tsx) changes nothing. A deliberate withdrawal stops the chosen category for that address. No anonymous re-enrollment is offered.

**Local verification.** All 27 website suites and 59 backend and release tests passed. Six requests reached a simulated transport in 8–31 ms. A synthetic browser click reached capture in 41 ms. Two workers handled one reviewed reply without duplication. Queueing or capturing left the reminder active. Simulated acceptance recorded a response. A changed inquiry and a withdrawn donor source prevented queued sends. Tests exercised a valid donor update, guest resubmission after withdrawal and an ambiguous timeout. The browser used the separate offline staff fixture. A dashboard field-summary request returned 404 in that fixture, which omitted the unrelated field router. The MFA-enabled build correctly declined the password-only fixture. Local startup and PostgreSQL readback passed on a directory assembled from the package manifest. The Windows ZIP job, hosted employee sign-in, live AI, SES feedback and inbox latency remain unverified.

**Activation remains off.** Follow the owner and SES steps below. The earlier SES check found sandbox access and no verified sender. Confirm the domain, sender, reply inbox and fallback, and test with authorized recipients before activation. The new code does not import an inbox or backfill old submissions. Earlier contacts without evidence of permission stay ineligible. A local test transport is injected only into fixtures.

## Local implementation

**Confirmed direction from Daniel.** Build a consistent confirmation for all website inquiries. Invite the sender to complete a tailored partnership form, use AI to help identify whom they represent and aim to send within two seconds. Direct messages to an existing mailbox remain a separate intake channel.

**Verified locally at `e9d3483` with main through `32406e9`.** The [email service](../../deploy/beanstalk/inquiry-mail.mjs) queues the confirmation and staff alert with the inquiry, then starts both sends immediately after commit. Retrying the same submission cannot create another pair. The alert points to the staff record and goes to the active owner, backup or configured fallback. The sender receives only fixed copy for the chosen topic in HTML and plain text. No inquiry text or AI reply is echoed. A receipt does not count as a staff reply.

> **We received your inquiry.**
>
> Thanks for reaching out to Solomon Rise and Care Association about your university project. Our team has your message.
>
> If you’d like to take the next step, tell us what you have in mind and when you’d like to start.
>
> **Add partnership details**
>
> This private link works for 7 days. You can also reply directly to this email.
>
> The SR&C team

**Implementation choices for review.** The [form](../../prototype/src/routes/public/Partnership.tsx) asks who the person represents, their goal and timing. Universities, businesses and other organizations also give their name and the contact’s role. A final optional question varies by topic or participant. These choices supersede the first draft below. There is no new account, verified affiliation or automatic approval. We keep contact details on the original inquiry.

The [server](../../deploy/beanstalk/partnership.mjs) respects the individual selection and declared university or business. For ambiguous organizations it can use an available, non-spam AI classification from the private signal projection. Otherwise it defaults to other organization. The sender can change the choice. The confirmation never waits for AI. The private link carries an opaque token in the URL fragment. Opening it reveals only the suggested type and topic. The first valid save creates one dated record. Reopening the link shows completion without prior answers. Archive, withdrawal and expiry close the link.

**Timing and delivery.** The six clean-install local request-to-capture times were 16, 8, 7, 7, 7 and 8 ms. These are synthetic measurements. The worker logs the state and elapsed time from database creation. Check the two-second goal against SES acceptance on a deployed build and measure inbox arrival separately. A 1.9-second transport timeout leaves an uncertain result for reconciliation. Explicit throttling allows up to three attempts. Recovery or retries can exceed two seconds. SES acceptance alone cannot establish delivery.

**Before enabling real email**

1. Review the templates and confirm a controlled sender domain and an optional staff fallback with SR&C. The earlier project check found the SES sandbox with no identities in Northern California. Verify the no-reply sender and DKIM, set up bounce and complaint handling, authorize the sending role and obtain SES production access for public recipients.
2. Have the database owner review and apply migrations 105 and 106 after the team’s public measurement migration 104, then refresh runtime grants. Deploy the API and website together over HTTPS. The app checks table access at startup and leaves sending off if unavailable. Restart after correcting configuration or database access.
3. Configure `AWS_REGION`, `APP_ORIGIN`, `SES_FROM_ADDRESS`, `SES_CONFIGURATION_SET`, optional `INQUIRY_STAFF_EMAIL` and a stable random `INQUIRY_LINK_SECRET` of at least 32 bytes in protected server configuration. Set `MAIL_DELIVERY_ENABLED=true` only for an approved send test. Keep the same secret on all instances. AI suggestions additionally need the existing AI provider and automatic triage or a staff-triggered triage run.
4. Test with permitted recipients, including the SES simulator. Check suppression, expiry, owner routing, reply handling and acceptance times under load. Confirm inbox arrival on real test devices. Provider bounce and complaint feedback into the application remains open. To pause new sends, turn off the flag and restart all workers. Existing forms can still save. Reconcile pending and uncertain attempts before resuming.

## Original proposal

The following planning record predates the local implementation. Its initial field choices and build order remain here for context.

**Recommendation.** Build one short follow-up form inside SR&C's website. Use Amazon Simple Email Service (SES) for delivery and send replies to a monitored SR&C mailbox. The team already has inquiry records, staff ownership, a database queue design and local sending code. A separate form service or CRM would require matching each response back to the right conversation.

## What the person receives

**Draft for SR&C review**

> **Subject** · Thanks for reaching out to SR&C
>
> Thanks for getting in touch with Solomon Rise and Care Association. We received your message and shared it with our team.
>
> What would you like to do together, and when would you like to start? If you have a project in mind, you can [add a few details] or reply directly to this email. If you’ve already told us everything we need, you’re all set.
>
> The SR&C team

Use the link for one inquiry only. For general questions, offer a simple “Add details” link and a direct reply without assuming partnership interest. Keep the original inquiry in the staff queue even if the visitor skips the form.

## What to ask

Use the type the visitor selected. Keep the form to three short prompts with optional answers and a single **Send details** button. Collect a goal, a rough time frame or “just exploring,” and one relevant detail. Skip information already supplied in structured fields. People can leave any repeated question blank.

| Inquiry | Third question |
| --- | --- |
| Business | What could your team contribute, and what would you need from SR&C? |
| University | What should students deliver by the end of the term? |
| Funder | Are there application deadlines or reporting requirements we should know about? |
| Donor | Is there a particular project you’d like to hear more about? |
| Volunteer or mentor | Would you prefer to help remotely or in person, and how often? |
| Other | What would you like our team to help with? Show this alone for a general question. |

**Example.** A university already selected Education and student projects. Its coordinator adds “Build a reading assessment,” “January through April” and “A teacher guide and a handoff session.” Staff see these details beside the original message and can decide whom to involve. This is a fictional example.

## What exists today

- **Verified in main at 3ec8012.** The [public form](../../prototype/src/routes/public/Inquiry.tsx) collects contact consent. The [server](../../deploy/beanstalk/inquiries.mjs) validates and saves the original submission and receipt in PostgreSQL. The [optional AI step](../../deploy/beanstalk/server.mjs) runs after the save. It works with selected categories and message signals. [AI handoff](2026-12-03-ai-live-integration.md)
- **Verified on the live staff Email page.** The page reported that the AI service was unconfigured and automatic acknowledgments and staff notifications were off. The project SES console in Northern California showed sandbox access and zero sender identities. Production delivery still needs setup.
- **Verified in source.** The [database design](../../ops/database/table-guide.md) includes an email outbox, delivery attempts and suppression. Daniel’s separate local branch `daniel/local-postgres-slices` has paired queue inserts in `server/inquiries.mjs` and SES transport in `server/mail/`. Check the installed schema and runtime permissions before adapting these pieces to Beanstalk. [Local queue evidence](https://trello.com/c/4ov9wrYc)

## Build order

1. **Start with all six website inquiry types.** Save one acknowledgment and one assigned-staff alert, or a fallback inbox alert, in the same database transaction as the inquiry. Use a unique key per inquiry and message kind. Keep consent for this conversation separate from marketing. Start in local capture mode.
2. **Add the private form.** Issue an opaque, expiring link scoped to that inquiry. Keep contact data out of the URL and expose no previous answers. Consume the link only on successful submission so email scanners can open it safely. Save a dated response against the original inquiry, preserve the original text and flag new details for its owner. A repeated submit returns the same confirmation. Offer a direct reply if the link expires.
3. **Deliver in the background.** Recheck contact permission, spam holds and suppressed addresses. Record the provider ID, handle bounces and complaints, and surface failures to staff. Retry known temporary failures. Reconcile an uncertain send before resending. Preserve the five-business-day staff follow-up clock until a person responds. [CRM03 and CRM04](../prd-readable.md#acknowledgment-and-notification)
4. **Use AI for staff assistance.** Start with rule-based form selection. Once configured, AI can suggest routing and draft a personal response using approved signals. Require staff review for generated text. Keep raw messages and personal details out of the model. The first acknowledgment works during AI outages.
5. **Handle direct email as another intake channel.** A website submission and a message sent to the listed Gmail address arrive in different places. Start with staff handling the inbox. If SR&C wants automation there, connect the authorized mailbox, process only new inquiry threads, deduplicate by message ID, attach replies to the existing conversation and exclude automatic replies, bounces, bulk mail and messages from SR&C itself.

## Launch decisions and checks

Daniel and SR&C need to confirm a domain they control, the monitored reply address, fallback staff inbox and template wording. Verify the sending domain and DKIM in the project region, check SPF and DMARC alignment, test with verified recipients and the SES mailbox simulator, then request transactional production access. Obtain approval before enabling live sends. [AWS setup](https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html)

At the published base rate of $0.10 per 1,000 outbound messages, 1,000 inquiries with two messages each cost about **$0.20** for sending before credits, attachments, other services or optional features. Resend is a fallback if SES approval delays launch. Its free tier allows 100 emails per day, or 50 inquiry pairs if nothing else uses the allowance. [SES pricing](https://aws.amazon.com/ses/pricing/) · [Resend pricing](https://resend.com/pricing)

**Acceptance check.** Submit synthetic examples for every type, retry a dropped response and send two distinct inquiries from the same address. Verify one email pair per inquiry, a working reply address, accessible mobile form, correct staff history and no cross-linking. Check expired and reused links, an offline mail provider, suppressed delivery and disabled AI. Verify actual receipt separately from provider acceptance before launch.

### Hosted timing comparison

**Verified result.** On the [revised PostgreSQL 18 run](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47248966613), the six requests completed in 17–37 ms and confirmation capture took 24–54 ms after moving the transaction-local setting to intake. These are synthetic measurements without SES transit. The two-second test remained unchanged.

**Release evidence.** The [merged main test](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47249739412) measured 18–41 ms to capture. A newer package superseded that rollout. The [university page build](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47249905147) failed an assertion for the former word “fictional”. The updated check verifies the new disclaimer, idea labels and proposals. No visitor copy changed in the fix.

**Verified recovery.** Release `17a7fe4` included [PR #102](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/102). Email showed one recovered template linked to the same synthetic inquiry, the updated Volunteer/Mentor triage, original text, follow-up details and prompts for requirements, fees and timing. Approval was disabled and Send was absent. Gmail still contained just the receipt. The [Trello record](https://trello.com/c/W1tKrfkz) retained its earlier evidence and new status after reload.

## Final live inquiry check

**Verified result, December 3 in Denver.** [PR #104](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/104) cleared the university inquiry assertion. [Run 47250799981](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47250799981) deployed `gh-56bf4ddb21975cdb689ffda0554bc8c61faf1f54-47250799981-1` on `intex-web`. This includes [the two-message flow](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/100), [recovery](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/102) and [faster intake](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/103). No configuration or schema change. AWS returned Ready/Green after rotating instances. Both readiness endpoints, six email validation paths and the missing-invitation guard passed. Automatic intake and delivery were enabled.

Gmail received one confirmation per test with the expected subject and private form. SES accepted the second test in 343 ms, with SPF and DKIM passing in Gmail. Provider acceptance is measurable. Inbox timing varies. The second form invalidated the earlier draft, and one updated AI draft appeared for that inquiry in [Email](https://solomonriseandcare.1-06.is404.net/#/admin/email). The review panel showed the original request, extra answers, Volunteer/Mentor triage and missing details for timing, eligibility and next steps. Approval was disabled. No Send control appeared. Final Send and simultaneous clicks were tested only with captured mail.

**Staff follow-up.** The draft proposed replying to an unmonitored address and flagged that for verification. Replace that line with a verified contact method, check every answer and remove all prompts before approving. Both synthetic records remain for Daniel. Automatic approval review blocked archiving the earlier test without explicit archive authorization. The [card](https://trello.com/c/W1tKrfkz) was saved and reopened. For a timing regression revert the intake setting from #103 through the release pipeline. Keep the reviewed mail policy and do not replay accepted messages.
