# Second QA loop — round 3: adversarial lifecycle tests

Date: December 1, 2026. Reviewer: independent scrutinizer agent.

Executed `loop2-independent-attacks.sql` against isolated synthetic PostgreSQL database `hardened`, local socket port 55440. Every test ran inside an explicit transaction ending in ROLLBACK. These were actual counterexamples, not inferred failures.

| Probe | Observed before fix | Required bounded correction |
|---|---|---|
| Replace `ai_run.output_text` after approval | UPDATE succeeded; status remained `approved` and text became `UNREVIEWED REPLACEMENT` | Freeze approved output/input/source evidence, or invalidate approval when changed. |
| Replace published `media_asset.object_key` | UPDATE succeeded; `safe_public_content` still returned one visible page pointing to unreviewed media identity | Preserve immutable content identity/hash/object reference; replacement is a new asset with review. |
| Replace granted `consent.subject_person_id` | Corrected differing-value probe changed subject from person 2 to person 1 while one public page remained visible | Freeze grant identity/scope/guardian evidence; allow withdrawal as a separate controlled operation. |

The decision-maker independently found and tested mutable parent identity, corrected-gift/event inconsistencies and payroll handoff mutation; those separate counterexamples are recorded under `model/qa-five-rounds/`. Coordinated fixes avoid competing edits to the builder.

Additional scope check: monthly report revisions already reference exact field revisions. No missing-link claim is made. Public/AI use still needs approval of both linked facts; manually sourced internal reports must not silently become field-sourced public impact figures. The root explicitly chose this bounded restriction over adding a new AI reporting subsystem.

Checkpoint: concrete provenance failures returned to the author; independent rejection retests are required before round 3 closes. Authentication/role enforcement in the deployed application, cache removal and identifying every depicted person remain separate release gates, not something these SQL probes prove.

Retest correction: the initial fixed value `subject_person_id=2` was already the seed value, so that first successful UPDATE was a no-op and did not prove mutation. The reviewer caught this during retest, inspected the seed identity, and reran the untouched before-fix database with person 1. The genuine before/after delta (2 to 1, still one public page) is retained in `loop2-consent-before-fix.txt`. No no-op is counted as a vulnerability demonstration.

After-fix checkpoint: **PASS** for six independently executed rejection probes against fresh `qa_after`: approved AI output edit, published media replacement, actual consent subject reassignment, deleting all submitted inquiry pillars, deleting an approved AI source, and deleting a published content-media link. Every operation rejected with the intended guard message. Full results are in `loop2-independent-retest.txt`; the encompassing transaction rolled back. Round 3 closes for these concrete controls, with the application-level release gates above retained.

Final regression: a seventh independent probe caught and then verified the repair of used target-pillar membership deletion. All **seven** probes reran successfully against `qa_release`, with intended rejection messages and transaction rollback; see `loop2-final-independent-retest.txt`. Separate author evidence records two actual concurrent-session tests of allocation/review serialization; those are not a general throughput or deadlock test.
