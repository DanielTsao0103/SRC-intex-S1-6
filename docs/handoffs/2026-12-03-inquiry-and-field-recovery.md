# Recovering inquiry and field work

## Hosted release 5464032

[PR #55](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/55) passed its [production workflow](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47078161841/job/144155448914). All 69 payloads in the deployment archive matched the reviewed ZIP. The rollback version was 9dd733c. The deployment finished at 09:45 UTC. The environment still reported Red 16 times before two Green results at 09:48. All 18 database readiness and staff setup checks passed.

During replacement, an early byte comparison of /field/ still saw a prior entry. The home document, both field entry URLs and worker matched the actual ZIP after the update. The worker contained the new field document digest. 32 old and 30 new field launches also opened offline. Sampling covered 975 HTTP reads, 106 standard browser checks and 58 landscape checks with no failures or 502s in that window. This does not prove continuous availability. A separate minute sampler recorded intermittent connection errors, including times when independent clients received 200. Keep investigating without suppressing those errors.

38 cold visits at two widths during rollout had no recorded errors or page overflow. Median time to the heading was 904 ms. The slowest of five throttled largest paints was 11.77 seconds on Home. These measurements include different conditions and do not represent a production percentile. No visual homepage redesign is proposed.

## Candidate behavior and local verification

1. In Inquiries, select a queue, load more results and open a record. Returning reloads the selected pages, restores filters and focuses the matching row. Retry an interrupted read. A moved or archived record must not reappear in a stale queue.
2. A visitor who leaves while sending sees a warning. A late response cannot redirect a different screen. Unchanged retries reuse the submission identifier. New answers after an uncertain response require an explicit decision. Browser history keeps the receipt tied to the correct entry.
3. Field records with photos or notes longer than the 1,500-character delivery limit stay local. An older pending text visit retains its identity and destination even after longer edits. **Retry original text visit only** sends the prior version. After confirmation the device still retains the later edits. A definitive invalid-visit rejection can be corrected and sent as a new operation. Do not clear local storage to troubleshoot.
4. An independent reviewer should reopen the queue to verify each receipt. This is a private field workflow. Training accounts are distinct from operating staff.

Run the existing prototype verification command and build the hosted website and field bundles. Use a disposable HTTPS and PostgreSQL fixture, never live identities, for the Python checks in [verification](../../prototype/verification). Each script describes its fixture.

- All 25 project suites and production builds passed. The inbox test traversed 101 rows and the submission test covered 320 and 1280 px. Public form geometry was unchanged at 320, 390 and 1280 px.
- The field delivery retry test dropped ten responses after commit. The independent reviewer saw exactly ten records after ten identical retries. The pending retry test used real IndexedDB and intercepted responses to prove a longer, newer note was never sent. Ten offline photos and visits matched after a browser restart. Mixed old and new field builds reopened offline in both directions.
- Five staff journeys, keyboard navigation for three roles, 58 automated accessibility scans and 72 enlarged-text checks passed locally. Physical Android, human accessibility acceptance, real field staff mappings, automatic email routing and the cloud restore remain open. Notifications stay unchanged. [Recovery procedures](../backend/rolling-releases.md) distinguish local recovery tests from an AWS restore.
