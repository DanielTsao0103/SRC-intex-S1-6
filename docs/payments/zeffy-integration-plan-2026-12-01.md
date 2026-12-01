# Zeffy donation integration plan

Date: December 1, 2026. Requester and task owner: Daniel Tsao. Status: **Upcoming / assistant proposal; research completed, integration not implemented.**
[Trello task](https://trello.com/c/kBMZim3z) is assigned to Daniel in Product Backlog, incomplete; estimate of 5 points is a suggestion awaiting team sizing.

## Recommendation

Keep the current Work With Us page and add Zeffy's official Campaign embed in a dedicated donation section directly below its photo-led hero. Use the existing visual language around checkout: pale blue, white surfaces, dark navy type, Figtree headings, rounded corners and pill buttons. Let Zeffy own payment inputs. Keep a direct campaign link visible as a fallback and keep donor/funder inquiries separate.

This is the best fit for the requested design: the page supplies the story and visual identity, and Zeffy's simplified embed supplies checkout without repeating a second logo, banner and campaign story. This is a design judgment, not a measured conversion claim. [Official embed guide](https://support.zeffy.com/how-to-embed-your-zeffy-campaign-on-your-website-km0gv)

| Approach | Fit and tradeoff | Proposed use |
| --- | --- | --- |
| Inline Campaign embed | Stays within the page; gives forms room on phones; introduces a third-party load and limited internal styling | Primary donation section |
| Official Button popup | Keeps the page visually spare; requires additional focus, dismissal, keyboard and small-screen checks | Optional later shortcut, not needed for first release |
| Hosted campaign link | Simplest and already prepared in main; leaves the site but works if embed fails | Permanent fallback and first delivery if embed QA blocks launch |
| Custom checkout backed by Zeffy | Zeffy does not support acting as the processor for an external custom form | Do not plan this route |

The account's Share dialog exposed all three supported presentation options. Zeffy's [external-form limitation](https://support.zeffy.com/integrating-zeffy-as-a-payment-processor-into-an-external-form-6qu1y) means its API is not a replacement checkout SDK.

## What was actually checked

- Daniel reports having a Zeffy account. In his open, signed-in campaign dashboard, Codex observed the Solomon Rise & Care campaign, its public link and **“It's time to link your bank to accept payments!”**. No identity, bank, tax or account-ownership verification was performed.
- The menu offered **Unpublish**. Do not assume the campaign is already unpublished because an earlier handoff proposed that step. The actual ability to collect a payment was not tested, and no publication/account setting was changed.
- Share > More ways to share > Embed on your website > Campaign generated a v2 embed for the same public campaign. No secret/API key is needed for this browser integration.
- Inspected the live [Work With Us page](https://danieltsao0103.github.io/SRC-intex-S1-6/#/work-with-us), including its screenshot: blue-white surface, navy pill action, generous type, rounded Solomon Islands education photo, and inquiry-only demo copy.
- Read latest GitHub main at `e847e924`, including Drew's client handoff and guest-donation decision. Main already contains `zeffyDonationUrl()` and URL-gated links in `WorkWithUs`; the inspected live Pages site still showed the inquiry action. Local checkout is behind/diverged and contains unrelated work; do not implement from its stale donation route.
- Actual public campaign URL: `https://www.zeffy.com/en-US/donation-form/solomon-rise-and-care`. Verified as the Share dialog destination, **not verified as client-approved or ready for payments**.

## Design specification

Use the actual overrides in [cirro.css](../../prototype/src/styles/cirro.css), not the older green palette in tokens.css:

| Element | Proposed treatment |
| --- | --- |
| Page and header | Preserve current pale blue `#f2f8ff`, translucent navigation pill and hero photograph |
| Text and accents | Navy `#0a1a33`, muted `#516078`, blue accent `#3b9bff`; existing Figtree family |
| Giving section | White surface, approximately 32px outer radius, subtle existing border treatment, generous whitespace |
| Desktop | Two columns: short mission/trust copy on left, approximately 520–600px checkout area on right |
| Phone | Single column; short introduction then full-width checkout; no sticky payment bar or clipped inner scrolling |
| Calls to action | Main “Donate” action reveals/focuses the giving section; secondary “Talk with us” retains the inquiry route |
| Motion | Existing restrained entrance treatment on the surrounding section; payment fields remain still; honor reduced motion |
| Fallback | “Open donation form on Zeffy” remains available even during loading/failure; disclose if it opens a new tab |

Proposed heading: **Help make the next step possible.**
Proposed supporting copy: **Support education, essential care and opportunities for local work in the Solomon Islands.**
Small explanatory line: **Donations are processed by Zeffy. You can adjust its optional contribution at checkout.**

Keep the three mission pillars, accountability link, institutional/funder inquiry and archived-photo attribution. Do not add invented dollar-to-impact claims, donor totals, a fundraising goal or tax-deduction badges. Checkout must not require the long inquiry form or an SR&C account first; guest giving follows Drew's confirmed December 1 scope. Daniel's newly published normalization direction also keeps giving simple: do not require donors to split allocations; staff may allocate later while honoring any donor restrictions.

Use Zeffy's own campaign editor for supported appearance settings, suggested amounts, one-time/monthly options and thank-you email. Choose light/simple styling closest to the website; exact internal fonts and controls cannot be promised. Zeffy's donation guide says its checkout Donate button cannot currently be customized. Do not overlay, crop away, or replace its payment controls. [Campaign setup and customization](https://support.zeffy.com/setting-up-a-donation-campaign-93r4w)

Keep the optional platform contribution understandable and visible; it is separate from the charity gift. Zeffy describes its nonprofit fees as zero and its funding as voluntary donor contributions. Avoid the stronger unsupported claim that every gift dollar becomes direct program spending. [Contribution explanation](https://support.zeffy.com/voluntary-contribution-how-to-talk-to-your-donors-about-it-04gaw)

## Integration steps

1. **Confirm launch inputs.** Daniel/Drew confirm the intended campaign and SR&C admin handoff. An authorized SR&C representative completes legal/identity/organization-bank verification and approves receipt/campaign wording. The [existing client handoff](../handoffs/2026-12-01-drew-zeffy-client-handoff.md) and [tax-record placeholders](../database/donation-tax-records.md) remain applicable. US eligibility requires an EIN and an organization bank account; signup alone proves neither. [Eligibility](https://support.zeffy.com/is-my-organization-eligible-to-use-zeffy-8m24r)

2. **Prepare explicit states.** Separate `unconfigured`, `preview` and `live` presentation from URL presence. A public URL alone must not switch the site into fundraising mode. Keep preview non-collecting and visibly labeled; the client must check Zeffy's actual publication state. A website flag is only a UI safeguard, not a guarantee that a directly visited campaign cannot accept money. No settings were changed in this research.

3. **Add one typed checkout component.** Proposed files: `prototype/src/components/ZeffyDonation.tsx` and a matching scoped CSS file. Extend the existing `prototype/src/config/donations.ts`; wire into `prototype/src/routes/public/Journeys.tsx`. Reuse `VITE_ZEFFY_DONATION_URL` as public configuration. Validate the exact approved HTTPS campaign path, not merely any zeffy.com URL; retain a developer-controlled destination outside arbitrary editor content.

4. **Use the actual generated v2 embed.** The observed public values were:
   - Mount attribute: `data-zeffy-embed`
   - Campaign attribute: `data-form-url="/embed/donation-form/solomon-rise-and-care"`
   - Script: `https://www.zeffy.com/embed/v2/zeffy-embed.js`
   - Provider fallback iframe: `https://www.zeffy.com/embed/donation-form/solomon-rise-and-care`
   
   Start from the dashboard-generated snippet at implementation time. Preserve its payment permissions and fallback behavior; give the iframe a descriptive title. Zeffy documents dynamic sizing in its current embed release. Do not pin the primary embed to the fallback snippet's 450px height. [Embed update](https://www.zeffy.com/en-gb/home/releases)

5. **Integrate with React deliberately.** Mount the container before loading the script; load the official script once when the donor requests checkout. Verify how it handles mount/unmount and route revisits before choosing a reinitialization strategy. Do not assume injecting HTML into React runs script tags or invent an undocumented initialization API. Reserve space, show a loading message, provide retry and retain the hosted-link fallback. Existing hash routing needs a tested in-page scroll/focus helper; do not replace `#/work-with-us` with a conflicting fragment.

6. **Protect the editor and page speed.** Let staff edit surrounding heading/body/photo using existing registered editor components. Render an inert labeled checkout preview in the editor instead of live payment inputs; keep destination, script and activation controls protected. Load no Zeffy assets on unrelated routes. Record actual transfer sizes for the page shell and checkout separately; deferred loading does not excuse slow/unusable checkout.

7. **Keep confirmations simple initially.** Use Zeffy's own completion page and email for the first release. Later, a small branded thank-you page can be added. The dedicated redirect guide documents self-service settings; some general articles still say to contact support, so check the account UI. Embedded redirects remain inside the iframe and carry no dynamic payment ID/amount; ACH redirects can happen before funds clear. Never mark a donation received from a click or return URL. [Redirect behavior](https://support.zeffy.com/how-to-redirect-donors-to-a-custom-thank-you-page-9mjy3)

8. **Review and release separately.** Update the Home donation FAQ, donor copy and demo notice consistently when the site becomes live. Build, review, publish to the chosen host and verify the actual deployed page. A main documentation/source commit does not change Pages or deploy AWS. Roll back to the approved hosted link if embedding fails; if collection must stop, the authorized owner must also pause it in Zeffy.

## Later database integration

A public link/embed needs no backend. Receipt synchronization is a separate task after the backend and approved schema exist. Zeffy's current guide documents read access to payments, contacts and campaigns, paginated results, and webhook notifications; API access requires an active verified organization and admin-generated credentials. Keep credentials server-side in the project's managed secret system. [API guide](https://support.zeffy.com/get-started-with-the-zeffy-api-yourg)

Preserve the [normalization decisions](../database/normalization-discussion.md): guests allowed, verified account linking, distinct receipts/refunds/pledges/payouts, and separate volunteer records. Implement authenticated webhook verification using the current full specification, event/payment deduplication and API reconciliation for missed events and status changes. Verify refund/ACH mappings and actual field availability; never guess a gift amount from a donor's total charge including a tip. Do not issue duplicate tax receipts from two systems.

The [API reference](https://api.zeffy.com/api/docs) was reachable but not text-readable through the research tool in this task; exact signature algorithms, payloads, retry schedules and React lifecycle behavior must be checked during implementation. No API key, webhook endpoint, database or receipt importer was created.

## Acceptance checks for the future implementation

- Correct campaign in all actions; blank/invalid configuration preserves inquiries; preview cannot misleadingly claim live donations.
- 320/390px phone, tablet, desktop, short landscape and 200% zoom: no horizontal overflow, clipped fields, inaccessible controls or nested scrolling that prevents completion.
- Keyboard and screen reader: reachable checkout/fallback, meaningful iframe title, visible focus, understandable loading/error states, correct focus after navigation. WCAG 2.2 AA target and Lighthouse accessibility at least 90; third-party frame review remains manual too.
- Slow-3G cold load: original under-1MB/readable-within-five-seconds constraints remain visible for relevant in-country screens; measure the external checkout separately and record limitations.
- Script blocked, offline, provider unavailable, unpublish state, route away/back and repeated open: usable fallback/retry and no duplicate frames.
- Verify offered one-time/recurring options, supported payment methods on actual browsers, optional Zeffy contribution, confirmation email and failed/pending outcomes using provider-approved testing. No real donation or refund without separate transaction authorization.
- No secrets in bundle/repo/logs; no donor/payment details in analytics; no financial success inferred from redirects.
- Client owner confirms bank/identity/receipt readiness and authorization to collect; published-host check and rollback instructions recorded.

## Ownership, dependencies and completion status

Daniel owns the upcoming Trello task and design coordination. Coordinate public-page edits with Ivy's existing inquiry card; do not reassign it. Drew coordinates future receipt/schema work and Seth the deployment handoff, subject to team assignment. SR&C controls legal/bank details and launch approval.

Research, live-page inspection, campaign-sharing inspection and creation of the Daniel-owned upcoming Trello task are complete. Actual embedding, configuration changes, campaign activation, payment testing, database sync and deployment are **not done**. The local-only contribution demo and unrelated unpublished Trello/normalization work were not changed or published by this task.
