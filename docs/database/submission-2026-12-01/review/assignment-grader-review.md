# Assignment-focused grading review

**Presentation superseded:** Daniel subsequently rejected the multi-page ERD. The current deliverable is the one-page connected diagram reviewed in `erd-poster-review.md`; this earlier assessment does not establish acceptance of the old layout.

Reviewed December 1, 2026. This is an independent estimated grading review, not an instructor grade or a claim about an AI detector. The actual instructor weighting and the classroom example implied by “as we have done in class” were not supplied. The weights below are explicitly illustrative.

## Actual assignment standard

The live public brief was fetched to `assignment-live.html`; its IS 402 paragraph was independently extracted and matches the saved original brief. A direct web-tool open failed, so the successful fetched article, not that failed request, supports this comparison. Source: https://intex.schuetzler.net/projects/intex-f26.

IS 402 requires data determined from the description/client/questions; normalization through 3NF, one Excel tab per step; surrogate keys added afterward on a separate tab; an ERD with every field, type, relationship, cardinality and optionality; PostgreSQL create/populate SQL; and actual application reads/updates. It does not prescribe 67 tables, 36 ERD pages, a particular ERD notation, a production payroll engine, or certified international accounting compliance. The course separately requires truthful AI-use disclosure.

## Grader's current conclusion

The Excel and ERD are substantial, coherent artifacts with real worked examples and executable evidence. They are not merely empty templates or a schema labeled “3NF.” My **revised internal estimate is 94/100 for the Excel/PDF package**, with a reasonable uncertainty range around 90–95 depending on the instructor's classroom-format expectations. The earlier version scored 89/100 under the same illustrative rubric; the specific fixes and revised points are below. This is an estimate, not a promised grade.

That estimate is for these artifacts, **not the complete IS 402 or INTEX submission**. The real team app's database read/update integration is not demonstrated by this package; the small Python demonstration is partial evidence. There is no defensible exact overall course grade without the instructor's weights and the rest of the team's application/evidence.

## Criterion-by-criterion review

| Criterion | Evidence inspected | Grader assessment before targeted improvements | Illustrative points |
|---|---|---|---|
| Appropriate data and traceable scope | Workbook Read me B18 and B20:C25; Decisions; nine source families; original inquiry/field contracts | Strong core coverage and distinction between confirmed decisions and provisional policies. Source citations point into the package/repository; client assumptions are not passed off as verified facts. | 9/10 |
| 1NF and source records | Original and 1NF tabs; independent inquiry selections, repeated documents/allocations, F09 authenticated/guest rows | Concrete atomic-row transformations and keys, with synthetic provenance disclosed. No false claim of original client exports. Independent lists are not paired artificially. One explanation needs correction: Original B28's 3,200 sum applies to the later document-expanded 1NF rows; the visible original source amounts total 2,200. | 9/10 |
| 2NF | Composite inquiry-selection, business/month/document, participation and allocation examples; unchanged single-key F09 stage | Actual partial-dependency reasoning is shown. Supporting-table continuation is largely a register, however, and repeats the same stage claim 67 times. | 9/10 |
| 3NF and dependencies | Nine worked families; F09 account/person dependency; full source-key relation catalog; 3NF B299/B311/B320 and similar entries | The worked examples are strong. **35 of 67 table rationales** repeat “Atomic attributes describe this relation’s key … No asserted nonkey-to-nonkey dependency.” That asserts the result without demonstrating why each specific table has no remaining determinant. | 12/15 |
| Separate surrogate-key stage | Surrogate keys B5:F72 and full final dictionary | Correctly follows 3NF; distinguishes retained code/composite keys from added IDs and retains alternate uniqueness. Source-reference assumptions need careful explanation: an assigned capture reference is not automatically an inherent natural identifier. | 9/10 |
| Workbook readability and evidence | Nine tabs, full dictionary, successful typed saved-file read, six correct formulas, LibreOffice reopen; sample reconstruction | Professional and usable, but four stage tabs near 1,000 rows make repeated generic material costly to read. Detailed does not mean every repeated sentence adds evidence. Formula checks illustrate reconciliation; they are correctly not called a universal normalization proof. | 4/5 |
| ERD all fields/types/relationships | Actual 36-page PDF; 67 tables, 408 fields, 125 relationships; owning pages/key stubs and cardinality register | Meets the literal requirement. Composite keys, nullable targets, required child collections and conditional rules are explicit. Local key-stub diagrams are valid; a global connected diagram would aid comprehension but is not an explicit requirement. | 33/35 |
| AI disclosure and final presentation | Actual one-page disclosure PDF and editable text | Truthful about generated work, automated reviewers and Daniel's actual decisions. It remains explicitly a draft with “additional human review … not yet recorded.” Final team confirmation is needed; invented human review is not a remedy. | 4/5 |
| **Artifact estimate** | **Illustrative, not official weighting** | **Good work with specific explanation/presentation weaknesses** | **89/100** |

## Other IS 402 requirements: evidence versus missing work

- PostgreSQL create/populate requirement: supplied as a single upload-friendly file and separate numbered scripts; the reviewed evidence records actual successful PostgreSQL execution, synthetic rows, 20 baseline and 34 additional cases, plus two bounded contention checks. This is strong evidence for that requirement, separate from the Excel/PDF score above.
- App reads/updates: `read_update_demo.py` really reads, updates and rereads a database record, then rolls back. It is not the public/admin/field application. The project's actual integration remains a completion gap, not an Excel formatting defect.
- Submission readiness: the files exist, but this review does not establish team/Drew acceptance or successful upload receipts. Daniel has now confirmed human review of AI-produced work, and that attestation is recorded accurately in the disclosure. It does not independently prove manual execution of the tests or app integration.
- Production release gates are not automatic assignment deductions: real provider payroll acceptance, legal/accounting policies, live deployment credentials, external cache withdrawal and broad production security testing should not be counted as missing Excel cells. Other mandatory app/course features must be graded in their own deliverables.

## Highest-value targeted changes

Complexity assessment: 67 tables and 36 ERD pages earn no points by themselves. The independent selection links, revision/evidence records, consent links and approval records have identifiable reasons; the minimal payroll mapping/export tables reflect a confirmed team addition rather than an invented payroll engine. I did not identify a specific table whose removal is necessary for correctness. Nevertheless, this is a large implementation burden for a student sprint. Keep the core required app working before extending the model further, and help the grader navigate the main workflows. Deferred university scoring and broad tax/accounting extensions should stay deferred. More tables or tests would not address the remaining explanation and integration gaps.

1. Replace the 35 generic table rationales with the actual row grain, chosen candidate key, important non-key dependencies and why no further split is justified. For bridge tables, explicitly say when there are no non-key attributes. For history tables, explain exactly what the snapshot preserves.
2. State the source-key assumption plainly: the examples posit stable source/document/account references; newly added SQL IDs appear only in the final stage. Do not claim a made-up reference is inherently natural, or that an ID proves normalization.
3. Tighten any source/stage explanation that relies on implied changes rather than naming the determinant moved and the relation receiving it. Keep meaningful examples; avoid padding supporting registers with the same sentence.
4. Record only actual team review/work in the AI disclosure, and separately gather real application read/update evidence. Daniel's human-review attestation now resolves the earlier missing-review statement; it does not substitute for the app evidence.

The root authorized the model/ERD authors to make the first three targeted improvements. This review does not edit their artifacts. A revised score will be recorded after inspecting the resulting files, rather than awarding projected points in advance.

Specific source-example repair coordinated with the ERD/workbook reviewer: distinguish the original 2,200 total from the falsely summed 3,200 after receipt/document row expansion. This is a real clarity/correctness issue, not a stylistic preference or a demand for more records.

## Reinspection after the targeted improvements

Inspected the actual rebuilt workbook, SHA-256 `aaad78f2b06951ee2cb87b6f20040543808448e26adebdf21bb63a73e1cc10b6`, and regenerated disclosure PDF. All 35 boilerplate table rationales were replaced with table-specific row grain, determinants, non-key facts and reasons to retain or separate data. For example, 3NF B299 now explains the account's alternate candidate keys and why its one-to-one person reference is a key rather than an unexplained transitive chain. Bridge tables explicitly identify the absence of non-key attributes; historical snapshots explain what event-time fact they preserve.

Original B28 now correctly locates the 3,200 double-counting total in the later expanded 1NF rows while retaining the correct original 2,200 total. The F01 explanation is direct and distinguishes independent lists without needless repetition. Read me B16 now explicitly says source references are assumed stable identifiers, not proof that the client supplies them or that names/email are unique. The generic stage-navigation sentences remain, but they now sit beside specific evidence rather than substitute for it.

Two additional accuracy improvements avoid overclaiming implementation: donation allocations are checked at approval, and the outbox note distinguishes captured delivery snapshots from the remaining application duty to protect sent text and approve the final outgoing content. These are explanation-only changes, not evidence of a new app feature.

The current disclosure PDF records Daniel's confirmation that AI-produced work was human-reviewed, credits his documented decisions and preserves the limits on named reviewers, manual test execution, integration and client approval. It no longer has the earlier blank human-review placeholder. This is appropriate reliance on the user's attestation, not fabricated independent verification.

| Revised criterion | Before | After | Reason |
|---|---:|---:|---|
| 1NF/source explanation | 9/10 | 10/10 | Correct phase-specific sales example and clearer independent-list explanation. |
| 3NF/dependency explanation | 12/15 | 14/15 | Specific supporting-table reasoning replaces unsupported repeated assertions; full formal proofs for every possible dependency are still not shown. |
| Surrogate/source-key explanation | 9/10 | 10/10 | Explicit source-identifier assumptions and retained alternate keys avoid implying IDs prove normalization. |
| Disclosure | 4/5 | 5/5 | Actual human-review attestation recorded with accurate limits. |
| All other assessed criteria | 55/60 | 55/60 | No extra credit awarded for table/test counts or unchanged material. |
| **Revised artifact estimate** | **89/100** | **94/100** | **Illustrative internal grading only.** |

## What still matters before turn-in

1. Demonstrate the **real team application's** PostgreSQL reads and permitted updates, including persistence after reload; this remains the main unmet IS 402 evidence item in this package.
2. Ensure the final model matches the schema the team actually uses and that the team can explain the key decompositions. Human review is confirmed; specific app integration/acceptance is a separate fact.
3. Upload the Excel, ERD, SQL and disclosure to the required slots and verify the uploaded versions and receipts. No submission is claimed by this review.

No additional database tables, payroll features or accounting certification are needed to improve these Excel/PDF artifacts. The current submission-readiness checklist accurately distinguishes those future client matters from course deliverables. No remaining concrete Excel/PDF requirement omission was found in this grading pass; remaining artifact deductions concern density, navigation and depth of supporting proof rather than a missing required tab or relationship.
