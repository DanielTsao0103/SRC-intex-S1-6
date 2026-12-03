# ERD and field-contract review: second QA loop

Scope: semantic relationships, conditional participation, complete original inputs, final cross-artifact agreement and layout. This review does not treat matching column counts as proof of a correct schema.

## Review against the original field contract

Inspected the saved PRD inquiry contract and exact field list (lines 466-496), field-entry contract and exact inputs (lines 578-675), current canonical schema, and SQL constraints/triggers. Original source provenance remains in the requirements audit; the PRD contains both original requirements and later decisions.

| Contract | Model representation | Review result |
|---|---|---|
| Multiple independent pillar and support selections | Separate inquiry_pillar and inquiry_support children of the submitted revision | Correct decomposition, but parent minimum was incorrectly shown as zero. A submitted revision requires at least one of each. Finding L2-ERD-01 below. |
| Required name/email/country/state/message/contact consent/source; optional phone/newsletter | Inquiry revision snapshots, with distinct contact and newsletter consent timestamps | All stored inputs represented. Required fields being NOT NULL does not itself reject blank text; application input validation remains necessary. |
| Non-individual organization/role; donor/funder giving range; university/program | Conditional snapshot fields and checks/trigger | Institutional consistency uses the acting organization and must remain tied to the submitted revision's history. Identity/history redesign is under the decision-maker's second-loop review. |
| Project OR business, explicit pillar and type | Two nullable FKs plus exactly-one check, required pillar/type | Individual FK optionality is correct only alongside the XOR condition. Add a plain-language conditional-participation note, not just raw CHECK syntax. |
| Date, GPS, type-specific metrics/story, optional photos/note, recorder/reviewer | Field entry/revision and child review/media/consent; business report revision links | All storage concepts present. Approval originally checked GPS but not required type-specific payload. Finding L2-ERD-02 below. |
| One business-month, multiple project associations and repeated episodes | Unique business/month, unique business/project pair, unique pair/start episode plus overlap rule | Correct separate grains. Neither participation association nor episode carries copied revenue/headcount. Optional parents do not imply nullable FKs inside actual link rows. |
| Donations can be unallocated; work splits cannot double count | Donation and work revision/allocation tables | Correct differing lifecycle minima: zero donation allocations allowed even after verification; approved work requires at least one positive allocation whose sum equals duration. A draft work revision may still have zero. |
| Shared, versioned supporting documents | Logical document, immutable document_version, report_evidence pinned to revision/version | Correct many-to-many evidence links; a document-version row requires one document, but a document need not already be linked to a report. |

## Findings and dispositions

**L2-ERD-01: required child minimum and mutation gap.** The first ERD used a blanket zero minimum for parent-to-child participation. The inquiry insertion trigger and original form instead require at least one pillar and support selection per submitted inquiry revision. The SQL trigger was initially only on parent insertion, so later deletion of the last choice could break the rule. Raised to the decision-maker and scrutinizer. Decision-maker accepted explicit `parent_child_min=1` FK metadata and protecting historical selections after their creation transaction. Generator support for explicit minima is prepared; final regeneration awaits the round-three schema.

**L2-ERD-02: incomplete type-specific approved field data.** Initial field approval checks only captured GPS. A people-served entry could lack its count, a story could lack its story text, or a business-metrics observation could lack the corresponding monthly-report metrics. Raised to the decision-maker for type-specific approval validation while preserving incomplete drafts. Do not mislabel nullable draft fields as unrestricted approved-data optionality.

**L2-ERD-03: clarity of conditional optionality.** Field targets, gift donor identity and donation/work allocation targets use XOR checks. A separate 0..1 edge at each possible target is structurally correct but incomplete without explaining exactly one overall. Generator now renders a plain-language XOR note and lifecycle notes for inquiry, work, donation, report and field revisions. These notes complement the exact SQL checks; they do not invent a new relationship.

## Round four: cross-artifact agreement

Passed on the revised 67-table, 408-column, 121-FK model. Matched each SQL table/column/type/nullability to canonical metadata, every FK target and both participation bounds to CSV, and the three required-child collections to Mermaid crow's-foot notation. The PDF and DBML include all five conditional unique allocation indexes as explicit conditional notes, rather than falsely asserting unconditional uniqueness. New `inquiry_authentication` preserves optional authentication per inquiry and avoids repeating account/person dependency in the inquiry.

Two new semantic corrections were accepted during this round:

- **L2-ERD-04:** SQL's five partial unique allocation indexes were missing from schema metadata and diagrams. They are now included in canonical `partial_unique_indexes` and rendered in the PDF and editable-source comments.
- **L2-ERD-05:** `annual_issue` represents an issued snapshot, not a draft, so zero monthly inputs was inconsistent with its row meaning. It now requires at least one approved input through a deferred validator and a 1..many edge. This does not require twelve months or conceal missing months.

The two required inquiry-choice edges also use 1..many and historical selections are protected. XOR and approval-dependent minima remain explicitly distinguished. SQL has added people-served and story required-payload checks and a business-report link check; completeness of the linked business metrics was returned to the SQL owner for a final stricter check. External diagram-editor parsing remains untested. SQL execution and adversarial outcomes belong to the separate round-three evidence, not to this PDF inspection.

## Round five: final layout

Passed layout inspection for the regenerated 36-page PDF. All pages were rendered; all six contact sheets were inspected. Full-width inspection covered changed/dense pages 1, 10, 16, 17, 18, 20, 25 and 28, including revised minimum cardinalities, the new authentication relation, partial uniqueness and XOR/lifecycle text. After the annual-input change, the packet was rerendered and pages 1 and 10 were inspected again. No clipping, text overlap or unreadable glyphs were observed. Use A3 actual-size printing or PDF zoom.

Final schema fingerprint: `cf15c53ba1bb76ab1be4592086409c576e13fd3811c5c44d2dbf76fc6d2c5d8d`. Counts and artifact fingerprints are recorded in `erd-coverage.json`. This pass covers the ERD and its cross-artifact structural agreement; it does not certify application integration, security enforcement, accounting compliance or course acceptance.

The independent scrutinizer also checked all 121 CSV participation bounds, including the three nonzero minima, against the final schema and confirmed the live PostgreSQL catalog counts. Full-page inspection of pages 10 and 18 found no layout defect.

After the workbook rebuild, an independent saved-XLSX XML comparison matched every one of the 408 physical field-dictionary rows (table, column, PostgreSQL type and required/optional value) to the exact schema used by the ERD. Evidence and workbook/PDF fingerprints: `erd-workbook-consistency.json`. Rerun `build/check_erd_workbook.py` after any final workbook text-only rebuild to refresh its fingerprint; this check reads the actual exported file.

## Final round-five membership correction

The final regression review found that referenced pillar memberships needed native referential protection. Four composite foreign keys now connect `field_entry` and `work_allocation` to the selected `project_pillar` or `business_pillar` pair. This replaces custom membership guards and prevents removing a referenced membership. Final counts are **67 tables, 408 fields and 125 foreign keys**, superseding the 121-FK intermediate checkpoint above.

Each composite edge is individually 0..1 from child to membership because the project/business component may be NULL under PostgreSQL MATCH SIMPLE. When all components are present, the whole pair must match one membership row. The existing XOR check requires exactly one project/business target overall. The ERD explicitly states both facts; it does not incorrectly require both possible memberships or allow both targets to be absent.

All 125 relationship-register bounds and SQL reference tuples were rechecked. The four new composite tuples match the intended parent composite primary keys and types. The final PostgreSQL catalog evidence reports 67/408/125. The entire PDF was rerendered; pages 20 and 28 were inspected at full width and are readable with no clipping or overlap. All 125 internal PDF links were counted. Current fingerprints: `erd-coverage.json`; final schema `d2e6b29b2f853ceb9ddd14b6d9f4a35281683c219bd07325e0417171c0f2ece4`.
