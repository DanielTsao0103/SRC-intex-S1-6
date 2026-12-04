# Website photo register

Daniel asked to move consent tracking from visitor captions into PostgreSQL. [Sprint card](https://trello.com/c/HA0djRDu) · [CONS01](../prd-readable.md#story-and-photo-consent) · [Migration 107](../../ops/database/migrations/107_website_photo_register.sql)

## Photo history

The register covers the 14 current top-level WebP photographs under `prototype/public/images`. Logos, icons, video, deleted photos and private field records follow their own workflows. The mission video frame used for `mission-poster.webp` is outside the 14-photo register. The Git author identifies the importer. A code co-author does not establish who supplied or photographed a scene.

| GitHub change | Photos | Source evidence |
| --- | --- | --- |
| [3032a62](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/3032a6293ce3faeeb9b65be260d81d83b32dc991) | group-house, education-kids, field-officers, water-tank-workers | Ivy imported the files. Daniel confirmed SR&C supplied them. |
| [a27cc49](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/a27cc49752687838055aad2ba97178f69b683ba5) | volunteer-hero, beach-gathering, classroom-visit, business-class, office-team, school-group | Ivy imported the SR&C materials ZIP. |
| [e3676cc](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/e3676ccf49be477eba500a8b1d663abdd21ef147) | founders | Ivy imported the file. Daniel confirmed the source. |
| [51c3302](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/51c33020288d076077786d287e8b812a62f4a01f) | island-coast, palm-island, shoreline | Daniel imported Wikimedia Commons photographs. [Credits and terms](../../prototype/public/images/credits.txt) stay public. |

## What the team can verify

The Admin **Image consent** page lists source, importer, commit, permission basis and dates. A private reference is optional on new staff photos. The uploaded revision records the staff member, timestamp, permission and no-identifiable-people declaration together with the re-encoded image and its SHA-256. The database view reads existing uploads too. Older uploads can lack a hash or reference. Reload the screen to see changes made elsewhere.

The public migration starts SR&C rows pending. Daniel holds a separate owner-only import tied to the exact hashes. Keep this file and its readback out of GitHub. The report date identifies when confirmation was received. An organization’s approval for website use is separate from the subject, giver, guardian, date, scope and evidence for each person. No personal releases were created. The [existing editorial publication checks](2026-12-03-site-images.md) and [withdrawal workflow](2026-12-03-media-consent.md) remain in force. The register alone cannot publish or remove a static file. A withdrawal involving a bundled photo also requires the operator to remove the file and check caches.

Only the three licensed images have simulated approvals. The separate practice table cannot grant publication or substitute for a personal release. Only course mode displays these examples. New photos with identifiable people still need the protected consent workflow.

## Owner rollout

[PR 90](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/90) merged inquiry migrations 105 and 106. [PR 85](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/85) now appends the photo register as 107. The photo migration SQL is byte-identical to the earlier draft. The archived photo-only installer and catalog cover 41 migrations through 107. The current repository installer also includes optional Impact migration 108. Use the archived photo-only package for its receipt and exact readback. The original package’s 38/39-entry ledger check describes the earlier draft.

1. Review the branch with the database owner before deployment. Confirm that the production ledger matches all 40 migrations through `106_partner_questions.sql`, or all 41 including the exact `107_website_photo_register.sql` if it is already installed. If the ledger ends at 104 or differs in any other way, reconcile the prerequisite inquiry migrations with the owner before proceeding. Follow the [owner procedure](../../ops/database/README.md) for the correct private target, verified recovery snapshot, installer, runtime grants and catalog checks. Never skip an outstanding migration or edit a previously installed one.
2. After 107, run Daniel’s private batch in the authorized owner session with psql error stopping enabled. It rejects changed hashes, withdrawals and conflicting entries. Reconcile any failure with Daniel. Do not force an update.
3. Read back the results below. Expect 14 bundled rows grouped by basis, with three licenses. Compare the remaining rows against the private receipt. Check the three practice records separately. After the application release, check the Admin register and an authorized upload through a second login. Confirm the published metadata omits the private reference.

```sql
SELECT rights_basis, count(*) FROM src_course.website_photo_register
WHERE git_commit IS NOT NULL GROUP BY rights_basis;
SELECT count(*) FROM src_course.website_photo_practice;
```

A code rollback can leave the additive relations in place. Preserve all withdrawals and the migration ledger. For a bad attribution, pause reuse and correct the exact record through owner review.

**Production database receipt, December 4 at 02:56 UTC.** The owner applied the exact migration 107 after verifying an available encrypted recovery snapshot. An independent `intex_app` session confirmed the 41-entry ledger, catalog, SELECT-only photo grants and the rollback probe. The private batch committed 11 rows. Final restricted readback matched all 14 bundled records, with 11 founder-approved, three licensed, and zero pending or withdrawn. Three practice records remained isolated. Application deployment and hosted acceptance are separate release steps.

## Production application release

**Verified December 4 at 03:57 UTC.** Seth authorized finishing [PR 85](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/85). Codex merged the tested tree as [24d595a](https://github.com/DanielTsao0103/SRC-intex-S1-6/commit/24d595ad4308c5e0c37867752418627a021cfc12). All five jobs passed in [run 47261487689](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47261487689). Beanstalk reported Ready, Green and Ok for `gh-24d595ad4308c5e0c37867752418627a021cfc12-47261487689-1` on `intex-web`. The deployed homepage and readiness returned HTTP 200. The [public credits](https://solomonriseandcare.1-06.is404.net/images/credits.txt) matched the release file. The production register rejected an anonymous request with HTTP 401.

The application release ran no production migrations or import. Photo migration 107 and the 14 records were verified in the owner receipt above. Optional Impact migration 108 remains unapplied. CI exercised Admin access and upload behavior against disposable data. If an application rollback is needed, the previous healthy version is `gh-651772c0d5cc98e1e7e1209c73793a9f87c3f180-47260296129-1`. Preserve the migration ledger, photo records and withdrawals during rollback.

**Signed-in Admin check, December 4 at 04:03 UTC.** After Seth signed in, reloading the tab picked up the deployed UI. The register showed 15 photos, including 11 founder-approved, three licensed and one staff-attested. There were zero rows marked Needs review or Withdrawn. Searching for `founders.webp` returned one record with founder approval. This was a read-only production check.

## Local evidence

PostgreSQL 16 upgraded from the previous checked-in schema, replayed the generated installer, verified the 38 migration digests and catalog and passed restricted-role probes. A deliberately mismatched test batch rolled back. The correct private batch was applied twice and the second pass changed zero rows. All 34 backend checks and 28 frontend suites passed, including file hashes, private upload reference isolation, Admin search and the existing withdrawal flow. The hosted-mode build passed. At that check both AWS Core connections used the student account. See the follow-up below for the corrected identity.


## December 3 follow-up on AWS access and migration order

The numbering in this section records the earlier draft. Follow the current owner rollout above.

The project AWS console session was already using the right role while both saved AWS Core connections returned the student identity. The project connection was reauthorized with the active INTEX role. The underlying reason the previous authorization changed is unknown. The latest AWS identity read confirmed the project account and Intex-AppDeployer on the named connection. Primary retained the student identity. An environment read and a private RDS instance read both succeeded. This supersedes the account mismatch above. Confirm the account and role with STS before using the named connection on future tasks.

The [owner installer](../../ops/database/install_rds.py) explicitly excludes Intex-AppDeployer. No IAM policy, production database or application was changed by this repair. The live owner import is outstanding.

[PR 80](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/80) landed the public ticker migration at 104. At that stage, the unpublished photo migration used **105**. The current rollout above uses **107** following PR 90. Keep 104 intact. If any environment installed the old photo draft under 104, stop and reconcile its ledger with the owner before upgrading. Never rename an applied ledger entry.

Local PostgreSQL upgraded from main through 104 to 105 and replayed the installer. The catalog matched all 39 migrations. All 35 backend checks, the photo register component test and TypeScript passed. A changed hash rolled back the whole batch. Replaying the valid batch changed zero rows, and the readback matched the original private CSV exactly.

## Owner retry and transfer

This receipt records the original private package and its 105 rehearsal. Follow the current owner rollout above.

**Verified on December 3.** With the corrected connection, STS returned the project deployment role and RDS reported available, private PostgreSQL 18.3. The [installer](../../ops/database/install_rds.py#L73-L74) rejects this role before SQL. An IAM simulation suggested some AWS actions may be allowed. It did not establish a production PostgreSQL owner session. No secret was retrieved, snapshot created or live SQL executed. The local installer also lacked the AWS CLI.

Seth’s [production receipt for 104](2026-12-03-measurement-tickers.md#aws-production-release-and-redacted-readback) supersedes the earlier uncertainty about 102 through 104. The original kit expected 38 entries through the ticker or 39 through its proposed photo migration. The current 107 rollout supersedes that sequence. Never upload that kit to the public repo or Beanstalk.

**Local rehearsal.** The extracted kit upgraded PostgreSQL 16.15 from the checked-in 104 baseline. All 39 migration hashes, catalog, restricted role probes and 14 photo hashes passed. The ledger check rejected the old conflicting name. Separate changed-hash and withdrawal cases each left all 11 rows pending. The valid batch changed 11 rows, the replay changed zero and the final comparison matched all 14 records. That rehearsal used the earlier 105 draft. For the current revision, the owner still needs to verify a recovery snapshot, apply any approved pending 107 and the private input, and return a redacted readback. Application release and hosted upload checks remain separate.
