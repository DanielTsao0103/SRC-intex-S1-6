# SR&C inquiry emails and partnership details

December 3, 2026 · Daniel Tsao · Product proposal for CRM03 and CRM04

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
