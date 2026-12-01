# U.S. donors supporting SR&C overseas: tax research

Reviewed December 1, 2026. Owner/requester: Daniel Tsao. Research: Codex. This is a sourced planning reference, not a determination of SR&C's eligibility or a donor's tax return. Have a U.S. exempt-organizations tax adviser approve the actual receiving structure and acknowledgment templates before real tax use; have a Solomon Islands adviser confirm local obligations.

## Confirmed scope and unresolved facts

- **Confirmed Daniel direction:** most expected donors are in the United States; research donations of money and time and preserve the database consequences in the shared brain.
- **Confirmed Daniel clarification:** SR&C may already have recognition or sponsorship, but the team cannot access the details. Continue with explicit placeholders and instructions for later handoff. This is not confirmation of recognition.
- **Existing team evidence:** Drew described SR&C as a U.S. nonprofit and confirmed actual donations and volunteer hours are in database scope. U.S. incorporation alone does not establish deductible-gift eligibility. Drew's later [client handoff](../handoffs/2026-12-01-drew-zeffy-client-handoff.md) reports a created Zeffy account/campaign; SR&C ownership, legal/bank verification, approval and fundraising readiness remain unverified. The prepared website link is not a payment-record integration. See [payment handoff](../payments/zeffy.md).
- **Assistant proposal:** implement evidence-backed records and acknowledgment readiness, not a system promising tax savings. The companion [database and handoff specification](../database/donation-tax-records.md) describes the proposed fields, workflows and checks; it is not an applied migration.
- **Scope limit:** this research prioritizes U.S. federal donors and U.S.-to-Solomon-Islands operations. Individual states, other donor countries, unusual property gifts and the organization's actual legal structure require further fact-specific review. No claim of understanding every possible international tax rule is made.

The supplied [KPMG international tax page](https://kpmg.com/us/en/capabilities-services/tax-services/international-tax-trade-and-transfer-pricing/international-tax.html) describes multinational corporate tax services. It is useful context, but it does not establish nonprofit donor eligibility. The rules below use IRS, U.S. Code and Solomon Islands IRD sources instead.

## 1. Choose and verify the legal recipient

| Receiving arrangement | U.S. donor consequence | Evidence needed before claiming eligibility |
| --- | --- | --- |
| U.S.-organized charity eligible under section 170(c), carrying out its own overseas work | Overseas use does not by itself prevent a deduction | Exact legal recipient, eligibility, effective dates and actual control over programs/funds |
| U.S. charity supporting a Solomon Islands organization | Can qualify when the U.S. charity retains genuine control and discretion; a pass-through arrangement is insufficient | Board approval, written purpose/budget, agreement, reporting and power to redirect or recover misused funds |
| U.S. fiscal sponsor receiving gifts for a charitable project | A possible route to evaluate, not an established SR&C arrangement | Sponsor's eligibility, signed agreement, legal ownership/control, fees and receipt responsibility |
| Donation directly to a foreign organization | Generally not deductible for U.S. federal income tax; limited treaty exceptions exist for certain Canadian, Mexican and Israeli organizations | Do not assume a Solomon Islands exception; obtain specialist review for a claimed exception |
| Payment directly to a named family or person | Charitable intent alone does not make the payment deductible | Charity must select/control charitable assistance rather than simply pass through donor-directed personal gifts |

Sources: [IRS international relief and control](https://www.irs.gov/charities-non-profits/charitable-organizations/disaster-relief-contributions-to-us-organizations-for-international-relief), [IRS eligible recipients and treaty limits](https://www.irs.gov/charities-non-profits/charitable-organizations/charitable-contribution-deductions), and [IRS Publication 526](https://www.irs.gov/publications/p526). The fiscal-sponsor route above is a planning inference from the control requirement, not an approved sponsor model.

Verify legal name/EIN against the [IRS Tax Exempt Organization Search](https://www.irs.gov/charities-non-profits/tax-exempt-organization-search), determination evidence, deductibility classification and revocation information. Preserve the evidence and review date. Some qualifying organizations are not listed, so absence is a review issue rather than automatic proof of ineligibility. An EIN is an identifier, not an exemption approval. Recognition under 501(c)(3), eligibility under section 170, and public-charity/private-foundation classification are related but distinct facts. [IRS tax-exempt status guidance](https://www.irs.gov/publications/p557).

**Product decision proposed:** allow ordinary record capture while status is `unverified`; show “Tax eligibility awaiting verification.” Do not invent an EIN, label a pending application approved, backdate an acknowledgment or automatically declare old gifts deductible when someone fills in a field. Effective-date evidence must cover each gift.

## 2. Money, property, services and expenses are different

| Contribution | Treatment to plan for | Required distinction in our records |
| --- | --- | --- |
| Cash, check, card or electronic payment | Potential charitable contribution to an eligible recipient, subject to donor rules | Gross charitable gift, payment evidence, legal donor and recipient, contribution date, later settlement and refunds |
| Pledge or recurring authorization | A promise is not itself a received monetary gift | Commitment separate from each actual payment |
| Donated volunteer time or professional expertise | Value of services and forgone earnings are not charitable deductions | Hours and work description; never hours × market wage on a tax acknowledgment |
| Unreimbursed volunteer spending | May qualify when incurred directly for service to an eligible charity and properly substantiated | Expense line, purpose, payer, reimbursement, evidence and review |
| Donated goods, stock or other property | Noncash rules depend on property, basis, holding period, use and recipient | Item description/quantity and transfer evidence; separate donor valuation from charity accounting value |
| Dinner, merchandise, travel or another donor benefit | Only the excess over benefit value may constitute a gift, subject to rules | Payment, benefit description and fair-market-value evidence |
| Business sale, loan or investment | Not automatically a charitable gift | Separate revenue/loan/investment records and agreements |

Sources: [IRS volunteers](https://www.irs.gov/charities-non-profits/charitable-organizations/providing-disaster-relief-through-charitable-organizations-working-with-volunteers), [IRS noncash substantiation](https://www.irs.gov/instructions/i8283), and [IRS quid pro quo payments](https://www.irs.gov/charities-non-profits/charitable-organizations/charitable-contributions-quid-pro-quo-contributions). Proposed separation of transaction types is our database design, not an IRS-prescribed schema.

**Volunteer travel:** document the authorized assignment, dates, itinerary and actual services. A trip with substantial vacation or personal benefit is not made deductible by a few volunteer hours. Personal/family expenses and childcare are not converted into charitable expenses. For eligible car use, the charitable mileage method is 14 cents per mile, or qualifying actual gas/oil costs; do not use the business mileage rate or claim both methods for the same driving. Eligible parking/tolls are separate. Keep receipts and mileage logs. [Publication 526, volunteer expenses](https://www.irs.gov/publications/p526).

For unreimbursed expenses of $250 or more, obtain the applicable contemporaneous acknowledgment describing the services and whether benefits were provided; the volunteer keeps evidence of the spending. Do not certify an expense solely because a supervisor approved hours. [Publication 1771](https://www.irs.gov/pub/irs-pdf/p1771.pdf).

## 3. Rules for 2026 gifts: do not reuse a 2025 calculator

| Donor situation | Current federal rule relevant to planning |
| --- | --- |
| Individual who does not itemize | Starting in tax year 2026, eligible qualifying cash gifts may be deducted up to $1,000, or $2,000 for married filing jointly; noncash gifts, DAF contributions and contributions to supporting organizations do not qualify for this provision |
| Individual who itemizes | A new 0.5% contribution-base floor applies in 2026, in addition to other limitations; IRS guidance describes it using AGI. High-income taxpayers also face an overall itemized-deduction limitation |
| Cash gifts to eligible public charities | Generally a 60% contribution-base ceiling, with interactions for other gifts and carryovers |
| Long-term capital-gain property | Often a 30% ceiling for public-charity gifts; other property/recipient combinations have different limits |
| C corporation | For tax years beginning after December 31, 2025, a 1% taxable-income floor and general 10% ceiling apply; do not apply individual rules to corporate donors |
| Partnership, S corporation or other pass-through | Entity and owner reporting differ; “organization donor” is not enough to choose a tax calculation |

Sources: [IRS November 10, 2026 non-itemizer guidance](https://www.irs.gov/newsroom/irs-reminder-permanent-charitable-contribution-deduction-begins-for-returns-filed-next-year-for-taxpayers-who-do-not-itemize), [2026 Publication 505](https://www.irs.gov/publications/p505), [current section 170](https://uscode.house.gov/us/usc/t26/s170/), and [Form 8283 business entity instructions](https://www.irs.gov/instructions/i8283).

A deduction reduces taxable income; it is not a dollar-for-dollar tax credit or a promised refund. These limits apply across the donor's relevant contributions, not just gifts to SR&C. Carryovers and floor interactions require donor-level tax work. **Do not subtract 0.5% from each donation, cap the acknowledgment at $1,000, or store a universal `deductible_amount` as the donor's final allowed deduction.** State conformity and non-U.S. tax treatment are separate.

A neutral acknowledgment of $500 can remain $500 even when the donor ultimately deducts less or nothing. Our records should document facts the charity knows, without collecting AGI, tax brackets, a donor's full return or all other charitable gifts.

## 4. Acknowledgments and disclosures

| Trigger | Rule | Proposed operating practice |
| --- | --- | --- |
| Monetary contribution of any amount | Donor needs a bank record or qualifying written communication | Offer a dated factual acknowledgment for every verified gift |
| Single contribution of $250 or more | Donor needs contemporaneous written acknowledgment; separate gifts are generally considered separately | Retain each payment, even within an annual statement; do not combine twelve $25 payments into one $300 gift |
| Quid pro quo payment over $75 | Charity must provide written disclosure of the limitation and good-faith benefit value, subject to exceptions | Trigger on total payment, not just the charitable excess; flag benefits even below threshold |
| Noncash donation | Describe the property without assigning its tax value in the ordinary acknowledgment | Keep valuation/appraisal separately with its source |

Sources: [IRS substantiation overview](https://www.irs.gov/charities-non-profits/charitable-organizations/charitable-organizations-substantiation-and-disclosure-requirements), [Publication 1771](https://www.irs.gov/pub/irs-pdf/p1771.pdf), [quid pro quo guidance](https://www.irs.gov/charities-non-profits/charitable-organizations/charitable-contributions-quid-pro-quo-contributions).

The acknowledgment must identify the organization, the cash amount or noncash description, and whether goods/services were provided; if provided, describe them and give the required good-faith estimate. The intangible-religious-benefit exception is narrow; a faith connection does not turn travel or tuition into such a benefit. Include donor identity, gift date, issuer address/EIN and unique reference as operational best practice, while distinguishing these from the IRS list of required statement elements. [IRS acknowledgment contents](https://www.irs.gov/charities-non-profits/charitable-organizations/charitable-contributions-written-acknowledgments).

For the $250 rule, the donor must obtain the acknowledgment by the earlier of filing the original return or its due date including extensions. January 31 is a useful proposed service target, not the universal statutory deadline for these acknowledgments. Preserve actual issue/delivery time. Corrections should reference the earlier document and retain both versions. An inquiry auto-reply is not a donation acknowledgment. [IRS substantiation timing](https://www.irs.gov/charities-non-profits/charitable-organizations/charitable-organizations-substantiation-and-disclosure-requirements).

Contribution date can differ from bank settlement: mailed checks and credit-card charges have specific timing rules. Save original event dates, evidence and the reviewed tax-date basis; never derive the tax year from the later import date. [IRS Publication 526, when to deduct](https://www.irs.gov/publications/p526).

## 5. Special gifts and double-counting traps

- **Noncash:** individuals generally file Form 8283 when total noncash deductions exceed $500. Gifts over $5,000 per item or similar-item group generally need Section B and a qualified appraisal, with exceptions including publicly traded securities. Similar items can aggregate across charities; SR&C cannot determine this from its own ledger. A charity signature does not approve the donor's valuation. Cryptocurrency does not automatically receive the publicly traded securities exception. [Form 8283 instructions](https://www.irs.gov/instructions/i8283).
- **Disposition:** certain donated property disposed of within three years triggers Form 8282, generally within 125 days of disposition, with exceptions such as qualifying consumption/distribution for charitable purposes. Track receipt, use, transfer, disposition and review deadlines. [Form 8282 and instructions](https://www.irs.gov/pub/irs-pdf/f8282.pdf).
- **Vehicles and other unusual gifts:** vehicles, real estate, restricted/partial interests, inventory, intellectual property and conservation gifts need specialized review; do not auto-issue a generic value certificate. Vehicle gifts can require Form 1098-C and special deadlines. [IRS substantiation overview](https://www.irs.gov/charities-non-profits/charitable-organizations/charitable-organizations-substantiation-and-disclosure-requirements).
- **DAF grant:** the sponsoring charity controls DAF assets. Record it as the grantor and the recommending person separately for relationship recognition; SR&C should not issue that person a second deductible-gift acknowledgment for the sponsor's grant. Thank-you correspondence can identify the recommendation without claiming another deduction. [IRS donor-advised funds](https://www.irs.gov/charities-non-profits/charitable-organizations/donor-advised-funds).
- **Qualified charitable distribution:** an eligible IRA owner age 70½ or older may arrange a direct qualifying transfer, subject to limits and exclusions. The 2026 annual ceiling is $111,000; deductible IRA contributions after age 70½ can affect the excluded amount. A qualifying QCD is excluded from income rather than deducted again. Store the custodian transfer and donor attribution, but label QCD status donor-reported until reviewed. [IRS Publication 590-B](https://www.irs.gov/publications/p590b).
- **Employer matching/volunteer grants:** record the employer's actual gift separately from the employee's gift or volunteer hours. Credit for inspiring a grant is not another personal donation.
- **Sponsor and platform fees:** distinguish legal charitable gift, platform tip, processor charges, sponsor fees and net program funding. A tip to a platform is not automatically a gift to SR&C. Verify actual contracts and exports before mapping amounts. Never count the donor-to-sponsor gift and subsequent sponsor-to-project transfer as two gifts by the same donor.
- **Refunds and returned payments:** retain the original gift and append reversal events; issue linked corrections where necessary. A later-year refund may affect the donor's return. Escalate rather than silently backdating or erasing history.

The last three bullets are proposed reconciliation controls, not findings about SR&C's currently nonexistent payment integration.

## 6. Overseas operations and organization-level obligations

Donor deductibility and the organization's own tax/reporting duties are different questions.

**Foreign program control.** Keep grantee identity, country, legal status, approved purpose, selection criteria, budget, agreement, approval, transfers, periodic expenditure reports and follow-up. Restrictions for an approved program differ from a binding direction to pay a particular person. Do not label a foreign organization a branch of the U.S. entity without legal evidence. [IRS international-activities review questions](https://www.irs.gov/charities-non-profits/charitable-organizations/exempt-organization-sample-questions-international-activities).

**Foreign reporting.** For Form 990 filers, Schedule F Part I generally applies with more than $10,000 of relevant foreign revenue/expense or at least $100,000 of covered foreign investments. Part II covers more than $5,000 to a particular foreign organization; Part III uses more than $5,000 aggregate assistance to foreign individuals. Preserve country/region, activity, recipient type, cash/noncash, currency/valuation method and monitoring evidence. Filing eligibility depends on the actual return type and facts; do not impose Form 990 Schedule F on every small charity or substitute it for private-foundation reporting. [Schedule F instructions](https://www.irs.gov/instructions/i990sf).

**Foundation/DAF grants.** Private foundations and DAF sponsors can face additional foreign-grant rules. Equivalency determination and expenditure responsibility are specialized routes, not blanket requirements for every public charity and not a way to make an individual's direct foreign gift deductible. Store grant conditions and adviser review rather than automatically selecting a legal route. [IRS foreign-grant regulations](https://www.irs.gov/irb/2015-42_IRB).

**State fundraising.** Federal recognition does not settle state solicitation registration, exemptions, renewals or disclosures. Identify where SR&C is established and solicits, then obtain a state-specific determination; there is no universal “online donations are exempt” rule. [IRS state requirements](https://www.irs.gov/charities-non-profits/charitable-organizations/charitable-solicitation-state-requirements).

**Solomon Islands.** IRD says nonprofits/charitable trusts may still need registration and have tax obligations; employing NGOs must register. Some goods-tax exemptions require approval. Preserve local registrations, approvals, payroll/withholding and import evidence separately. U.S. recognition does not prove a Solomon Islands exemption. Current local income-tax, employment, customs and business-activity treatment remains an explicit local-adviser handoff. [Solomon Islands IRD](https://www.ird.gov.sb/tax-information/).

**Earned income and businesses.** Café/farm sales are not donations. A regularly conducted trade or business unrelated to exempt purposes can create U.S. unrelated business income; using its profits for charity alone does not resolve the analysis. Keep business revenues/costs and entity relationships separate for professional review. [IRS unrelated business income](https://www.irs.gov/charities-non-profits/unrelated-business-income-defined).

**Cross-border due diligence.** Use a proportionate grantee/payee and sanctions review before transfers; record review evidence and resolution of possible matches rather than an unsupported global “compliant” checkbox. This is an operating recommendation informed by [Treasury's humanitarian/charitable-sector resources](https://ofac.treasury.gov/additional-ofac-resources/ofac-information-for-industry-groups), not a claim that a specific recipient is restricted. Foreign accounts, controlled entities, employees or U.S.-source payments may create additional reporting/withholding duties; those fact patterns remain adviser checkpoints, not enabled features.

**Retention and privacy.** Keep records supporting receipts, expenses and returns; an accountant-approved retention schedule must account for grant terms, property dispositions, audits, employment and local law. Do not implement automatic deletion at three years as a universal rule. Preserve foundational status documents and legal holds appropriately. [IRS recordkeeping](https://www.irs.gov/charities-non-profits/eo-operational-requirements-recordkeeping-requirements-for-exempt-organizations) and [Form 990 instructions](https://www.irs.gov/instructions/i990). Private donor data, banking details, receipts and beneficiary documents belong in protected systems, never the public GitHub repository.

## 7. Practical next decisions

1. SR&C finance/board representative supplies the exact U.S. recipient, EIN, recognition/classification/effective dates and, if relevant, fiscal-sponsor agreement. Daniel coordinates; assignment to a particular staff member is pending.
2. Identify who owns acknowledgments: SR&C, sponsor or configured provider. Choose one authoritative issuer per gift and test correction/duplicate handling.
3. Approve accepted gift types, restrictions, donor benefits, volunteer expense/reimbursement rules and overseas agreements with the finance owner/adviser.
4. Drew/team reconcile the [candidate data model](../database/donation-tax-records.md) with normalization, current ERD and actual provider export fields before SQL/backend work.
5. Recheck tax rules before the 2026 year-end statements and whenever gift types, countries, status or law change. Store source/version/effective dates with the applicable policy.

**Known limitations:** no IRS determination letter, exact EIN, sponsor agreement, tax return, bank evidence or real donor record was supplied or inspected; no professional opinion, registration, tax filing or actual deduction was completed. Older IRS publications above support durable recordkeeping rules, while 2026 changes use current guidance/statutory text. A later publication or fact change must be reconciled rather than silently treated as already covered.
