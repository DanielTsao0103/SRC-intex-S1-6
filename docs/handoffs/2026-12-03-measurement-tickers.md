# Donation and inquiry ticker preview

This first slice gives signed-in Admins a live preview on the KPI dashboard. The browser reads `GET /api/v1/metrics/tickers` and refreshes every 30 seconds while visible. The app reads both aggregates in one PostgreSQL statement under the existing restricted login. The response contains aggregate values and a read timestamp.

| Preview | Database and definition |
| --- | --- |
| Verified donations by currency | Ledger view `src_course.gift_available_balance`. Show gross receipts and the amount after fees, refunds, disputes and reversals, grouped by the original currency. Amounts remain decimal strings in the API. |
| Unarchived inquiries | Count persisted, unarchived inquiries with a revision. Retries of an idempotent submission still count as one inquiry. |

An empty verified ledger has its own message. A successful inbox count can be zero. An API failure displays an unavailable state and offers a retry. A donation inquiry only contributes to the inquiry count. The API and the dashboard preview require an Admin session.

## Public release decisions still open

- Confirm the public donation reporting period and the amount basis. Connect an approved receipt ingestion and reconciliation flow, preserve original currencies, and decide how to exclude test data.
- Define public inquiry eligibility and spam/test exclusions. Choose a publication cadence and a policy for small counts so public changes cannot reveal an individual inquiry arriving. The Admin count is the current inbox total and is available for internal comparison.
- Publish approved public aggregates from a dedicated endpoint after resolving those decisions. The current implementation reads existing relations and requires no new database grants or migration.

## Verification

The hosted-mode build and clean PostgreSQL 18.6 CRUD suite passed all nine tests. Synthetic fixtures verified Admin-only access, two currencies, exclusion of an unapproved receipt, refund math, idempotent intake and archive. A signed-in Chrome context matched the preview to the same-origin API using the restricted PostgreSQL login.
