# Hosted donation handoff — December 1, 2026

## Decision and current state

- **Confirmed by Drew:** SR&C is a US nonprofit and has no payment-provider account yet. The database must eventually hold actual donation records.
- **Assistant recommendation:** use an SR&C-owned Zeffy donation campaign as the first payment route. Zeffy publishes $0 nonprofit platform and transaction fees; donors may optionally contribute to Zeffy. It supports card and US ACH bank payments. This is a provider choice for the team to approve, not a verified SR&C account or live campaign.
- **Verified implementation in this branch:** the public Work With Us page can link to a configured Zeffy campaign at the beginning and end of the page. The payment links are fixed by build configuration so the visual editor cannot redirect them. Without a valid campaign URL, it keeps the existing honest donor-inquiry path. This is frontend link preparation only; it does not process money or create donation records.
- **Assistant-proposed boundary (PRD §3 / BOUND-01), not an original course prohibition:** the PRD recommends no payment-card processing or real bank transfers **inside the student build**. A provider-hosted checkout keeps bank/card collection outside SR&C's app. Confirm with the course team if accepting real gifts before Thursday is intended.

## Activation checklist

1. An authorized SR&C representative creates an organization-owned Zeffy account. Zeffy requires the US nonprofit's legal name, EIN, organization bank account and representative identity for verification. Keep these details in Zeffy; do not send them to the student team or put them in GitHub.
2. The representative creates and reviews a donation campaign, including its public copy, receipt settings and offered payment methods. Check the final form and URL before any live site publication. For ACH, the donor must have a US bank account; it may take 5–10 business days to reach a final status.
3. Give the team only the public HTTPS campaign URL. Set `VITE_ZEFFY_DONATION_URL` in the site build environment, using `prototype/.env.example` as a template. Vite variables are public client configuration, never a place for API keys or bank data.
4. Rebuild, review the Work With Us CTA and Home FAQ, then publish the build through the separate GitHub Pages deployment process. Check the published URL and complete a provider-authorized test. A source merge alone does not publish the demo.

## Donation records for the ERD and later backend

The current static prototype has no payment integration or database. A future `Donation` record should carry the provider transaction ID (unique for deduplication), received amount and currency, status, campaign, donor/organization context where consent and matching permit, timestamps, and any restriction or refund details. Keep inquiry, pledge, processing ACH payment, completed donation, refund and payout separate. Zeffy exports and its API/webhook documentation can supply evidence; the backend must verify and reconcile completed transactions before treating them as received money. A link click, checkout redirect or donor-entered form is never proof of payment. Do not store card or bank details in SR&C's database. Site login and Zeffy donor identity are separate; do not automatically attach a Zeffy transaction to an app account by email alone.

## Sources

- [Zeffy pricing and optional donor contributions](https://www.zeffy.com/home/free-online-fundraising-platform)
- [US nonprofit eligibility](https://support.zeffy.com/is-my-organization-eligible-to-use-zeffy-8m24r) and [US verification](https://support.zeffy.com/verify-a-us-account-3zy36)
- [Zeffy donation links and website sharing](https://support.zeffy.com/sharing-your-zeffy-campaign-with-your-supporters-and-community-k5z1c)
- [Bank payment timing and verification](https://support.zeffy.com/paying-by-bank-transfer-ach-pad-how-it-works-tzl4w) and [supported countries/currencies](https://support.zeffy.com/supported-countries-and-currencies-on-zeffy-q0d8l)
- [Zeffy API](https://support.zeffy.com/get-started-with-the-zeffy-api-yourg) and [payment exports](https://support.zeffy.com/export-or-download-all-payments-or-tickets-associated-with-a-specific-form-u0tyj)
- [PRD §3 recommended student-build boundary](../prd-readable.md)


## Tax-record integration follow-up - December 1, 2026

Before activating receipts, use the [tax handoff](../database/donation-tax-records.md) to verify legal recipient, eligibility dates, benefit wording and which system is the authoritative issuer. Provider verification does not establish every donor's deductibility. Import the charity gift separately from a voluntary provider tip, fees, refunds and payout batches; confirm actual export fields before implementation. Missing IRS/sponsor information remains unverified per Daniel; no invented EIN or live campaign is supplied.
