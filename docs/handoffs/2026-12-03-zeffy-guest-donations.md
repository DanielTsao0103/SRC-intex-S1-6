# Guest donations through Zeffy

**December 3, 2026 · Daniel Tsao · [Donations card](https://trello.com/c/kBMZim3z) · [Team FigJam](https://www.figma.com/board/9TN4cvL1VD2zbcMZGEgjY7/2026F-INTEX-Figma-template-1-06)**

## What visitors see

**Confirmed decision, December 3.** Daniel kept **Work With Us** as the blue navigation button. The original homepage **Donate** link also opens Work With Us. The single **Choose your path** button scrolls to the three paths. The **Donors and funders** card keeps **Start a donor inquiry** and the institutional funder link. Below the cards, **Would you rather donate directly?** appears immediately above the volunteer option. The link reads **Open the Zeffy form** during account setup, **Preview the Zeffy form** in read-only demos and **Donate with Zeffy** after activation. The link opens the embedded form in the same tab. This supersedes the earlier draft’s checkout shortcuts in the menu, footer and homepage. The header has a separate SR&C log in link. **Ask about giving** opens a donor inquiry. Institutional funders, universities and businesses retain their separate inquiry choices.

**Original client.** The [brief](../sources/2026-12-01/brief.txt#L17-L26) calls for evidence, governance and a way to make contact. [Get involved](../sources/2026-12-01/brief.txt#L47-L52) calls for prefilled inquiries and assigns MFA to staff. **Team direction.** Drew [allowed guest gifts](../database/normalization-review-2026-12-01.md#L26) and requested [client-controlled activation](2026-12-01-drew-zeffy-client-handoff.md). Daniel asked for an intuitive Zeffy entry point and independent overnight checks. Donations are an additional option. No new account or link to a donor record is created.

## Individual donor inquiries

**Confirmed by Daniel.** Donors can send a question, give through Zeffy, or do both. Keep the inquiry form and the Work With Us giving view independent. The prior navigation decision still applies to the header, footer and homepage.

**Implementation choice.** Open the [individual donor form](http://127.0.0.1:4195/#/inquiry?type=donor) and type a fictional message. **Preview a Zeffy donation** opens Work With Us in a new tab so the message stays in place. Return to the original tab to finish the form. Sending it never opens Zeffy or passes inquiry answers to the provider. The confirmation offers a separate link and explains that the inquiry did not make a donation. Only the latest matching individual donor confirmation has that link. On reload, a hosted receipt keeps the reference and the ordinary Work With Us link. Donor details stay out of browser history.

The option disappears for organizations, other inquiry types, unavailable campaigns and withdrawn Work With Us pages. The direct donation view still offers **Ask about giving**. The existing consent and giving preference rules remain in effect.

## Run the read-only demo

From the repository root with the locked frontend dependencies installed, run this one command in a POSIX shell.

```sh
VITE_ZEFFY_MODE=preview VITE_ZEFFY_DONATION_URL=https://www.zeffy.com/en-US/donation-form/solomon-rise-and-care npm --prefix prototype run dev -- --host 127.0.0.1 --port 4195 --strictPort
```

Open [the homepage](http://127.0.0.1:4195/#/), choose [Work With Us](http://127.0.0.1:4195/#/work-with-us) and select **Preview the Zeffy form** below the three paths. The [direct preview](http://127.0.0.1:4195/#/work-with-us?donate=1) displays the real external form in a read-only frame. The form is excluded from keyboard interaction and browser payment permission is disabled. Use **Ask about giving** to try the independent practice inquiry. Keep test inputs fictional.

## Configuration and boundaries

| [Build configuration](../../prototype/.env.example) | Behavior |
| --- | --- |
| Missing or different URL, unknown mode or unset mode | Inquiry paths only, including when someone pastes the giving URL |
| Exact campaign URL and `preview` | Read-only form, explicit availability notice and inquiry action |
| Exact campaign URL and `hosted` | Interactive form with an account setup notice and a direct Zeffy fallback. Same HTTPS and API requirements as live mode. |
| Exact campaign URL and `live` | Interactive only over HTTPS with both hosted APIs enabled. The standalone practice build keeps inquiries only. |

**Implementation choice.** The [December 1 proposal](../payments/zeffy-integration-plan-2026-12-01.md) suggested a section below the hero. A focused view of the published donor route avoids a second scroll through the photo and inquiry paths. It respects page withdrawal, browser Back and the existing heading focus behavior. The [checkout component](../../prototype/src/components/ZeffyDonation.tsx) uses the campaign’s [provider-hosted frame](https://www.zeffy.com/embed/donation-form/solomon-rise-and-care). This keeps provider scripts outside SR&C’s app and staff workspace. It uses responsive frame height instead of a parent-page resize script. The [official embedding guide](https://support.zeffy.com/how-to-embed-your-zeffy-campaign-on-your-website-km0gv) describes the integration options.

The [campaign destination](../../prototype/src/config/donations.ts) is fixed at build time. The editor, URL query and inquiry inputs cannot choose another recipient. The editor never mounts payment fields. The form sends no referring URL and is requested only on the giving view. Its payment controls and [optional contribution](https://support.zeffy.com/voluntary-contribution-how-to-talk-to-your-donors-about-it-04gaw) belong to Zeffy. A frame load, click, email address or return URL cannot confirm a gift. There is no card input, donor matching, webhook, receipt generation or payment ledger write in this change.

**Recovery.** Interactive modes offer the exact campaign in a new tab. All modes keep an inquiry link, manual reload and slow/offline guidance. Reconnecting never automatically reloads or submits a partially entered gift. Browser frame errors can look like successful loads. If the frame is missing, rely on the alternate path. Confirm a prior submission before trying again.

## Verification

- **Provider observation.** On December 3 the [SR&C campaign](https://www.zeffy.com/en-US/donation-form/solomon-rise-and-care) and standalone embed reported incomplete nonprofit setup. The in-app browser displayed the real form from the local preview. One rendering showed different suggested and custom amounts. Check the amount selected, final total and one-time versus monthly choice with the provider before launch. No payment, refund, receipt or account setting was changed.
- **Local regression.** On top of `5464032`, TypeScript, `npm --prefix prototype run verify` (25 suites), seven Node release/monitor tests and local assembly of the hosted preview passed. No AWS release was performed.
- **Browser regression.** Run `python3 prototype/verification/zeffy-browser.py` with Python Playwright and Chromium. Add `--axe /path/to/axe.min.js` to scan first-party checkout markup. Four disabled configurations at 390×844 and three configured builds at 320×680, 390×844, 844×390 and 1280×850 passed. The [test](../../prototype/verification/zeffy-browser.py) intercepts all requests, including blocked and recovered checkout, and covers keyboard activation, focus, Back, offline and online events, published visibility and the four inquiry types. The provider is simulated for these checks.
- **Local database.** The release entry and packaged routers ran on a private HTTPS loopback fixture with disposable PostgreSQL 16. In the earlier draft, a synthetic donor went from the homepage to Donate and then Ask about giving. A funder, business and university used their respective cards. In all four cases missing consent blocked submission. After the first committed response was dropped, each unchanged retry returned the original inquiry reference. Reload preserved it. A second database connection verified one row per sender, the correct type, Work With Us attribution, recorded consent and New status. This test exercised the inquiry path only.
- **Accessibility.** The final local Lighthouse accessibility runs scored 100 on Home, Work With Us and the preview after a contrast fix. The preview run hit the load timeout, so coverage is incomplete. axe reported no violations for the tested first-party checkout markup. Screen reader, actual devices and the interactive provider steps still need human review.
- **Slow connection.** A 390px development QA run against a compressed, local preview build at 400 kbps and 400 ms latency measured title render at 4.89 s on Home, 4.88 s on Work With Us and 4.88 s on Donate. First-party transfers were about 532, 543 and 271 kB respectively. The first two pages made no third-party checkout requests. The separate headless runner did not render Zeffy even at normal speed, so external transfer size and completion time remain unverified. This is not a pass for full hosted page speed, payment or connectivity in the field.

## Launch and rollback

1. Drew and an authorized SR&C representative confirm control of the organization and campaign. SR&C finishes identity and banking setup privately inside Zeffy and approves currency, amounts, frequency, privacy, contribution wording and receipt settings. No tax eligibility claim is implied.
2. Review the actual hosted form on desktop and a phone. Complete a provider-authorized test, including confirmation, amount and reporting checks, under separate approval. Use the [client handoff](2026-12-01-drew-zeffy-client-handoff.md) for ownership and reconciliation.
3. The [Beanstalk packager](../../deploy/beanstalk/package-bundle.ps1) now supplies the public campaign and defaults to `hosted`. This supersedes the initial inquiry-only deployment plan. The website lets the visitor use the form. Zeffy decides whether it can accept money. After confirmed setup and approval, change the packaging default to `live`, rebuild and verify the campaign to remove the setup notice. This switch changes the wording and does not activate a Zeffy account.
4. Set the packaging default to `off` and rebuild to restore inquiry-only behavior. If fundraising must stop, the organization also pauses the campaign inside Zeffy. Removing website links cannot disable an external URL.

## Overnight results

From 09:48:18 to 13:03:19 UTC on December 3, a single guest browser session passed 40 checks five minutes apart. Ten viewport sizes covered 320px phones through a 1440px desktop. Each check returned from a donor inquiry to a simulated provider outage, reloaded once, removed the published donor route, checked the contact fallback and restored the route. The 121 expected fixture requests all stayed local. This test used a pre-reconciliation checkout build. It measures the site's behavior during interruptions, not Zeffy uptime.

After the overnight run, the draft incorporated the team's updates through `df20580`. Editable FAQ answers, discovery buttons and inquiry links remain registered. The default path description no longer implies that Donate opens an inquiry. The morning build passed all 25 project suites, 12 donation cases, packaged inquiry submission checks at 320px and 1280px, and the four disposable HTTPS database journeys. The in-app browser reopened the read-only preview. [Draft #56](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/56) has no production activation.

## Navigation recheck

**Verified locally after incorporating `d49159d`.** All 25 frontend suites and 12 isolated Chromium cases passed. The browser checks confirm the blue Work With Us action, a closed mobile menu after navigation, the original homepage destination, no header or footer checkout links and no Zeffy request before choosing Donate. The two Work With Us entry points open the same view. The local app browser also showed the restored navigation and read-only preview notice. Tests used a simulated payment form and viewport sizes. No live gift or physical phone test was performed.

## Individual donor verification

**Verified locally on the draft with main through `3f7dd79`.** All 25 frontend suites and 16 isolated browser cases passed. Checks included preserving an unsent message in the original tab, switching inquiry types, turning off individual status, requiring consent, recording one simulated inquiry, showing the matching confirmation and loading the provider only on request. The test covers the local demo and simulated hosted preview and live configurations. The packaged inquiry test also passed at 320 and 1280 pixels, including uncertain retries and receipt history. An automated contrast check caught the old confirmation link color. After darkening it, the tested first-party form, confirmation and giving view passed the automated axe checks. Physical devices and a real transaction remain untested.

## Direct donation link below the cards

**Confirmed by Daniel, December 3.** Move the second giving link out of the card and match the volunteer row shown in his screenshot. The initial hero action was later removed in the [major gift update](#major-gift-inquiries). With giving disabled only the volunteer row appears. The donation view leaves room for the shared header so the logo clears the form controls.

**Verified locally.** All 29 frontend suites and 16 isolated Chromium cases passed. The tests cover the link label, keyboard activation, header clearance, disabled configurations and the separate inquiry paths. Browser cases use a simulated provider. In a separate local preview, clicking the new link displayed the actual Zeffy one-time and monthly options in read-only mode. No payment was attempted. Release and client approval are still pending.

## Interactive website release

Daniel requested a functional form, testing and deployment. The connected HTTPS build now loads the real campaign on demand, lets a visitor choose a frequency and amount, and opens the same campaign in a new tab if the frame fails. A separate donor inquiry remains available. No account setup, banking changes, payment confirmation logic or database migration is part of this release.

**Provider check, December 3.** The [public campaign](https://www.zeffy.com/en-US/donation-form/solomon-rise-and-care) identified SR&C and allowed switching between one-time and monthly amounts. Zeffy explicitly said the nonprofit must complete account setup before it can accept payments. No personal or payment details were entered. The setup notice is informational. If SR&C activates its account and publishes the same campaign, Zeffy can start taking payments independently of a website release.

**Local checks.** The 22 Chromium cases cover hosted, live, read-only and disabled configurations with simulated network responses. The release checks cover packaging, monitoring and AWS readiness. A successful link or successful release can never stand in for a completed donation or receipt.

## AWS release and payment readiness

[PR #56](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/56) merged as `11853054c1e3a54dc3788a960c8c6a3d7e1e3b0e`. On December 3 [run 47227961484](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47227961484) deployed `gh-11853054c1e3a54dc3788a960c8c6a3d7e1e3b0e-47227961484-1` to Elastic Beanstalk `intex-web`. All five jobs passed. Two consecutive Green checks confirmed database readiness and staff setup. The independent release monitor saw 138 successful requests out of 138. No migration was needed. This supersedes the draft and pending release notes above.

**Production checks.** From Work With Us, the link above volunteering opened the [donation view](https://solomonriseandcare.1-06.is404.net/#/work-with-us?donate=1). Chrome loaded the campaign at desktop and simulated phone widths. Switching between one-time and monthly and explicitly selecting amounts worked. The external link opened the same campaign and the inquiry path preselected Donor. The in-app browser initially could not reach Zeffy, then loaded both frequency options on retry.

**Before accepting gifts.** Zeffy says SR&C must link its bank. On one 390-pixel load the provider highlighted $400 while its field showed $300. Explicit selection synchronized the field. SR&C should verify the suggested amounts in Zeffy and confirm the setup warning is gone before the web team changes the site to live mode. No donor details, payment or receipt were submitted or verified.

**Rollback.** The previous version was `gh-88a2cb08a55192e9ec52857efbf98d0440c0fc08-47226665513-1`. Check for later releases before restoring it. For an isolated donation issue, package current main with `./deploy/beanstalk/package-bundle.ps1 -ZeffyMode off` and redeploy the resulting bundle to preserve inquiries, then verify the page and readiness checks.

## Major gift inquiries

**December 3 update from Daniel.** The Work With Us hero offers only Choose your path. The direct donation link remains next to the volunteer option. The individual donor page explains the choice immediately below its heading. A new tab protects unsent answers. Only the donation view carries the Zeffy setup warning.

For gifts over US$10,000, the FAQ, Work With Us and donation page point to the [donor inquiry](https://solomonriseandcare.1-06.is404.net/#/inquiry?type=donor) for a conversation about becoming a major donor or partner. Exactly US$10,000 is outside this rule. The website provides instructions and a preselected form. It cannot inspect or limit a payment in the external frame. No automatic account, role or gift record is created.

**AWS verification.** [PR #98](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/98) merged as `9eb0f91` after four successful PR checks. Its [first main workflow](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47243881000) and retry stopped before deployment when the inquiry test captured zero of two expected emails within two seconds. The cause remains unconfirmed. The subsequent [release](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47244498430) included the unchanged donor UI and the team's email updates. All five jobs succeeded. Elastic Beanstalk `intex-web` deployed `gh-046badbb1a6887270352eab6f8d76c54fa051a43-47244498430-1` with two consecutive Green checks for database and staff readiness. The public monitor recorded 300 successful requests in two windows. This UI change required no database migration. The preceding version was `gh-52168b91158bf8a904c2e4789f4e0f1d2dde6773-47243176857-1`. Check intervening releases before rolling back because a full rollback would also undo the email changes.

**Live checks.** At 390 and 1280 CSS pixels the heading cleared the header and the donor choice appeared above the form without horizontal overflow. The hero showed only Choose your path. The FAQ, Work With Us and donation page all opened Donor. On the phone layout, tapping the visible words of the wrapped checkout link worked after a center click missed it. Zeffy showed one-time and monthly controls and the setup warning remained on checkout. No live inquiry, payment or campaign change was made during this check.
