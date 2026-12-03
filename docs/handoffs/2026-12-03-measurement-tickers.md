# Donation and inquiry ticker preview

This first slice gives signed-in Admins a live preview on the KPI dashboard. The browser reads `GET /api/v1/metrics/tickers` and refreshes every 30 seconds while visible. The app reads both aggregates in one PostgreSQL statement under the existing restricted login. The response contains aggregate values and a read timestamp.

| Preview | Database and definition |
| --- | --- |
| Verified donations by currency | Ledger view `src_course.gift_available_balance`. Show gross receipts and the amount after fees, refunds, disputes and reversals, grouped by the original currency. Amounts remain decimal strings in the API. |
| Unarchived inquiries | Count persisted, unarchived inquiries with a revision. Retries of an idempotent submission still count as one inquiry. |

An empty verified ledger has its own message. A successful inbox count can be zero. An API failure displays an unavailable state and offers a retry. A donation inquiry only contributes to the inquiry count. The API and the dashboard preview require an Admin session.

## Public ticker policy

PR #80 places both tickers on hosted Home and Impact. Each view refreshes every minute while visible. The visitor API accepts a single unfiltered request and returns only released aggregates. Empty states appear before approved data is available.

- **Donations.** An Admin explicitly includes each receipt approved for public disclosure. The ticker reads verified balances from `gift_available_balance`, after recorded fees, refunds and dispute adjustments. It sums the included receipts to date separately in their original currencies. The amount can fall after an adjustment or removal. Inclusion can reveal a change in a public total, so staff must review disclosure before including a receipt. Receipts without explicit approval for public reporting stay outside the ticker.
- **Inquiries.** An Admin selects reviewed, genuine inquiries for a closed month in Solomon Islands time. Publication waits seven days after the month closes. The API requires at least 10 distinct unarchived inquiries from at least 10 different submitters in that month and rounds down to a multiple of five, displayed as “At least.” Each month can be published once. The public request returns only the latest published month and its lower bound. It provides no filters, identities, categories, exact count or arrival times. Staff exclude spam and synthetic forms when selecting the cohort because the source tables have no canonical flags for those records.
- **Operator workflow.** Open **Manage public totals** on the Admin KPI dashboard. Supply a verified ledger gift reference to include or remove it. Supply a closed month and reviewed inquiry references, one per line, to publish a monthly range. Both writes use the existing Admin session and CSRF requirement.

## Rollout

Migration `104_public_measurement_tickers.sql` and its runtime grants must be applied by the authorized migration owner before the new app bundle is deployed. The migration is additive and creates no public entries. Publish real amounts and inquiry ranges only after review of the source records and their public release. The deployed intake forms continue to record inquiries. Donation receipt ingestion and reconciliation use the ledger workflow and remain separate from the public ticker.

## Verification

The hosted-mode build and clean PostgreSQL 18.6 CRUD suite passed all nine tests. Synthetic fixtures verified Admin-only access, two currencies, exclusion of an unapproved receipt, refund math, idempotent intake and archive. A signed-in Chrome context matched the preview to the same-origin API using the restricted PostgreSQL login.

## Redacted public verification

Verified with the hosted-mode website and real app API on disposable PostgreSQL 18.6. The first browser context opened Home at 1280 px. A separate, fresh context opened Impact at 390 px. Both displayed the same release values as the public API and independent read-only queries as `intex_app`.

| Synthetic fixture field | PostgreSQL and browser readback |
| --- | --- |
| Verified gift balance, SBD | 87.10 |
| Verified gift balance, USD | 99.15 |
| Published month | September 2026 |
| Published inquiry range | At least 10 |

The SBD fixture includes a recorded refund. An unverified gift and verified receipts without a public inclusion decision remained outside the public sum. The fixture contributed 13 reviewed inquiries, and the visitor response contained only the month and lower bound. Ten references belonging to fewer than ten submitters, archived references, a too-small cohort, and a second publication for the same month were rejected. The browser observed an Admin removing the SBD gift, a minute refresh dropping it from the visitor totals, and a fresh visitor seeing it again after reinclusion.

The hosted build, ten CRUD tests, restricted grant checks and the 38-migration catalog and ledger checks passed locally. The release evidence uses only synthetic fixture values. The AWS production verification follows.

## AWS production release and redacted readback

The TLS-verified production session used `intex_migration_owner` to apply `104_public_measurement_tickers.sql` in one transaction. The migration ledger advanced from 37 to 38 entries with SHA-256 `df500cebc11dd0f8a621d6243a25c114f4b11e0b9c5158f9484b2a74efbd77e0`. The transaction checked the restricted app grants. An encrypted recovery snapshot was available.

[PR #80](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/80) merged as `3ca7005`. The [AWS release](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47216680137) succeeded for `gh-3ca7005095a7793d95a2df91be85c62ad6e55eac-47216680137-1`. Beanstalk reported Ready/Green. Application database readiness and staff setup returned `ready`. The workflow recorded the previous version as `gh-c4ad12d76428c88d57c47c931eb1147dc5b7d073-47215290353-1`.

| Public ticker | Redacted PostgreSQL and API field | Fresh Home and Impact browser text |
| --- | --- | --- |
| Verified donations | `donations: []` | No verified donation totals published yet. |
| Reviewed inquiries | `inquiries: null` | No inquiry totals published yet. |

An independent read-only query selected only the public aggregate fields from production PostgreSQL. The anonymous app API returned HTTP 200 with the same projection. The browser checks used existing approved publication data, with no gift inclusion, inquiry publication, or demo records added. A populated production match requires an approved disclosure. Separate hard-coded program figures on Home remain open under the site-wide database checklist.
