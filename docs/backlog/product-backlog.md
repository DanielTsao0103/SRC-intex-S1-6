# SR&C detailed product backlog

Source snapshot: `7b929e41f81ff5eb4bf592a7f8cce1edae113e3f`. 178 estimated items. This is the complete planning inventory, including conditional wishlist/additions and course work; it is not a commitment to finish every idea this week. Prototype development is already underway elsewhere and is outside this task.

Estimates: **1 = 15 minutes; 2 = 30 minutes; 3 = 60 minutes; 5 = 90 minutes.** No final task remains size 8. Estimates assume shared scaffolding/access and must be refined when prerequisites are known. The historical examples PDF was unavailable.

Daniel is Product Owner and records final acceptance. Ivy is Scrum Master and frontend lead; Seth focuses deployment; Drew and Daniel focus backend/database/offline architecture. Helpers/reviewers can support other lanes. Related categories stay together in Product Backlog; the team selects daily sprints manually.

## Workload

| Owner | Cards | Points | Estimated hours |
|---|---:|---:|---:|
| Ivy | 44 | 154 | 48.75 |
| Seth | 50 | 157 | 48.75 |
| Daniel | 43 | 157 | 48.50 |
| Drew | 41 | 160 | 49.25 |

Hours are summed from each card’s time mapping, not calculated from total points. Includes conditional work; meetings/PO acceptance and integration uncertainty require reserve.

## Shared Definition of Done

Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

All work starts in Product Backlog. Done means evidence is ready for review; Accepted by Product Owner requires Daniel’s actual review. Backlog creation does not mean product work is complete.

## 01 Planning & decisions

### PBI-001 — Resolve release scope and record explicit alternatives

As the Product Owner and team, I need to resolve release scope and record explicit alternatives so that the team can make sourced scope decisions before implementation.

Underlying problem: The team can make sourced scope decisions before implementation.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one limited service/calculation/documentation change and its stated validation cases, using already-agreed contracts and shared adapters. New uncertainty is recorded and split before sprint selection.
Category: 01 Planning & decisions
Origin: AP; DI; PR; TD; W/AP; W/TD (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PRD §§3,16; D005-D008
Inventory IDs: SCOPE-01, SCOPE-02, SCOPE-03, SCOPE-04, SCOPE-05, NAV-03, NAV-04, ROLE-01, ROLE-02, ROLE-03, ROLE-04, OWN-02, Q-§16, RISK-01, DECTPL-01, NEXT-23, ST-OPEN, DEC-LIST, PROTO-01, PROTO-02, PROTO-03, PROTO-04, PROTO-05, PROTO-06, PROTO-07, PROTO-08, PROTO-09, PROTO-10, PROTO-11, PROTO-12
Planning status: Planned (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] Record implement/simplify/defer for every wishlist and Daniel addition with reason and affected flow
- [ ] Keep all fixed course constraints; capture final labels Home/About/Work With Us and pillar names without erasing variants
- [ ] Resolve Viewer/Reviewer capability matrix, field-recorder rights, financial approval and milestone tracking vs real payments
- [ ] List unanswered client questions with owner and revisit trigger

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-002 — Confirm content, metric and cost input requests

As the Product Owner and team, I need to confirm content, metric and cost input requests so that the team can make sourced scope decisions before implementation.

Underlying problem: The team can make sourced scope decisions before implementation.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 2 points — 30 minutes
Reason: 30 minutes is a timebox for one documented decision/contract and evidence review. Missing external answers become owned open questions; this estimate does not promise client response or implementation.
Category: 01 Planning & decisions
Origin: AP; BG; DI; PR; W/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PRD §§16,18,21,23
Inventory IDs: BOUND-05, BOUND-06, CONT-01, CONT-02, CONT-03, CONT-04, CONT-05, CONTENT-01, Q-§16, D2I-01, D2I-SB, NEXT-23, ST-OPEN
Planning status: Planned (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] Create checklist for legal facts, board, partners, named contact, photos/quotes, consent and reports
- [ ] Track 110 versus about 115 employees as unresolved until dated definitions agree
- [ ] Request actual school gaps, wages/hours, budgets, fees, restrictions, FX and delivery evidence
- [ ] Record received/not received and allowed use; use labeled fixtures until approved

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-003 — Agree runtime and core inquiry API contract

As the Product Owner and team, I need to agree runtime and core inquiry API contract so that the team can make sourced scope decisions before implementation.

Underlying problem: The team can make sourced scope decisions before implementation.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes is a timebox for one documented decision/contract and evidence review. Missing external answers become owned open questions; this estimate does not promise client response or implementation.
Category: 01 Planning & decisions
Origin: AP; BG; C/AP; C/PR; PR; PR/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PRD §§7,22; IS403
Inventory IDs: IS402-07, DB-01, API-CON, CARD-01, CARD-02, CARD-03, PROC-01, PROC-02, PROC-03, PROC-04, PROC-05, PROC-06, PROC-07, PROC-08, PROC-09, PROC-10, PROC-11, PROC-12, PROC-13, PROC-14, PROC-15, PROC-16, PROC-17, PROC-18, PROC-19, PROC-20, PROC-21, PROC-22, PROC-23, PROC-24
Planning status: Planned (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] Record runtime/package versions and build/start commands with lockfiles
- [ ] Specify inquiry payload and response with every field/type/conditional rule, source validation, idempotency and error/null behavior
- [ ] Record schema version, endpoint owner and sample valid/invalid request/response
- [ ] Assign shared schema coordination and preserve existing prototype work

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-004 — Confirm deployment access and operating constraints

As the Product Owner and team, I need to confirm deployment access and operating constraints so that the team can make sourced scope decisions before implementation.

Underlying problem: The team can make sourced scope decisions before implementation.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 2 points — 30 minutes
Reason: 30 minutes is a timebox for one documented decision/contract and evidence review. Missing external answers become owned open questions; this estimate does not promise client response or implementation.
Category: 01 Planning & decisions
Origin: PR; W; W/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PRD §§8,9,16
Inventory IDs: COST-05, Q-§16, NEXT-23, ST-OPEN
Planning status: Planned (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] Record account/domain/email owners, region, deploy owner and DNS access
- [ ] Record SR&C budget or unresolved budget and approved spending bounds; no invented amount
- [ ] Record GitHub temporary preview separately from required AWS production evidence
- [ ] Record SR&C ownership/transfer and post-course retention decision

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-005 — Confirm target devices and low-bandwidth test profile

As the Product Owner and team, I need to confirm target devices and low-bandwidth test profile so that the team can make sourced scope decisions before implementation.

Underlying problem: The team can make sourced scope decisions before implementation.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 2 points — 30 minutes
Reason: 30 minutes is a timebox for one documented decision/contract and evidence review. Missing external answers become owned open questions; this estimate does not promise client response or implementation.
Category: 01 Planning & decisions
Origin: AP; BG/AP; C/W; PR; W; W/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PRD §§5,6; FLD01
Inventory IDs: USR-06, LOC-01, NFR-BW-01, NFR-BW-02, NFR-BW-03, Q-§16, RISK-01, NEXT-23, ST-OPEN
Planning status: Planned (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] Record Android model/browser, languages, carriers, field locations and charging assumptions
- [ ] Define cold cache slow-3G profile and how bytes/readable-content timing are measured
- [ ] Record initial-install/authentication online limitation and shared-phone draft policy
- [ ] Separate verified conditions from assumptions with sources

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

## 02 Brand & landing page

### PBI-006 — Create responsive public navigation and page shell

As a public donor or partner, I need to create responsive public navigation and page shell so that visitors understand SR&C and can find a useful next action.

Underlying problem: Visitors understand sr&c and can find a useful next action.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers one page, reusable template or asset increment using the shared shell/content components, with mobile, accessibility and empty/error checks. Approved content and linked API contracts are prerequisites.
Category: 02 Brand & landing page
Origin: AP; C; DI/AP; PR (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PUB01; IS403-01; PRD §22
Inventory IDs: IS403-01, NAV-01, NAV-06, NAV-07, NAV-08, COMP-02
Planning status: Planned (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] At 360px and desktop show SR&C logo, clear navigation, working learn/get-involved links and discreet staff sign-in
- [ ] Keyboard reaches all links with visible focus; mobile menu opens/closes and restores focus
- [ ] Contact/privacy remain reachable; no horizontal page overflow at 200% zoom
- [ ] Route not found and failed content load show useful recovery
- [ ] Foundation UI may start against fixture contracts, but Done requires real applicable data connections and deployed URL under shared DoD

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-007 — Build Home mission, pillars and human story sections

As a public donor or partner, I need to build Home mission, pillars and human story sections so that visitors understand SR&C and can find a useful next action.

Underlying problem: Visitors understand sr&c and can find a useful next action.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers one page, reusable template or asset increment using the shared shell/content components, with mobile, accessibility and empty/error checks. Approved content and linked API contracts are prerequisites.
Category: 02 Brand & landing page
Origin: AP; C; DI; DI/AP; DI/TD; W; W/AP; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PUB01; PRD §§6,22,23
Inventory IDs: IS403-01, USR-01, PUB01, PUB01a, DES-01, DES-02, DES-03, DES-04, DES-05, NAV-02
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-006

Acceptance criteria:
- [ ] Mission and education/basic-human-needs/job-creation pillars are clear; names follow recorded decision
- [ ] Hero uses approved photo or clearly labeled placeholder with reserved dimensions and alt text
- [ ] Learn More and Work With Us lead to valid destinations on mobile and desktop
- [ ] No invented quote, outcome or required autoplay; reduced motion respected

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-008 — Connect Home headline results to approved data

As a public donor or partner, I need to connect Home headline results to approved data so that visitors understand SR&C and can find a useful next action.

Underlying problem: Visitors understand sr&c and can find a useful next action.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one page, reusable template or asset increment using the shared shell/content components, with mobile, accessibility and empty/error checks. Approved content and linked API contracts are prerequisites.
Category: 02 Brand & landing page
Origin: DI; W; W/AP; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PUB03; PRD §7
Inventory IDs: USR-01, PUB01a, PUB03, NAV-04
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-043

Acceptance criteria:
- [ ] Home consumes approved aggregate endpoint and shows units, definition, period and as-of date
- [ ] Pending/rejected changes do not affect figures; approval changes the displayed result
- [ ] Empty/loading/error states do not display zero as a measured result
- [ ] Long values and keyboard-readable text remain usable

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-009 — Create full and compact logo variants

As a public donor or partner, I need to create full and compact logo variants so that visitors understand SR&C and can find a useful next action.

Underlying problem: Visitors understand sr&c and can find a useful next action.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes for an original bounded logo concept and six full/icon color variants plus standard vector/raster/PDF exports, assuming one approved direction. Iterative brand exploration needs separate cards.
Category: 02 Brand & landing page
Origin: AP/W; W (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: BR01; PRD §6
Inventory IDs: SUB-07, BR01a, BR01b, BR01c, BR01d
Planning status: Planned (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] Create original full logo and compact icon in color, one-color black and one-color white
- [ ] Check legibility at favicon/app-icon size and on low-cost monochrome print
- [ ] Review respectful Solomon Islands cultural fit and record asset/font rights
- [ ] Export editable sources and SVG/PNG/PDF with consistent filenames

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-010 — Publish brand tokens and photo guidance

As a public donor or partner, I need to publish brand tokens and photo guidance so that visitors understand SR&C and can find a useful next action.

Underlying problem: Visitors understand sr&c and can find a useful next action.

Owner: Daniel | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 2 points — 30 minutes
Reason: 30 minutes covers one page, reusable template or asset increment using the shared shell/content components, with mobile, accessibility and empty/error checks. Approved content and linked API contracts are prerequisites.
Category: 02 Brand & landing page
Origin: AP; AP/W; DI; DI/AP; W (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: BR01; PRD §§6,22
Inventory IDs: SUB-07, BR01a, BR01b, BR01c, BR01d, DES-01, DES-02, DES-03, DES-04, DES-05
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-009

Acceptance criteria:
- [ ] Document accessible palette and contrast pairs, free licensed font choices and type scale
- [ ] Define photo dignity, captions, source/consent and permitted cropping guidance
- [ ] Apply tokens to site and field app; document SR&C ownership and transfer
- [ ] Measure font/image budget against in-country first-load target

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

## 03 Public content & involvement

### PBI-011 — Build About with verified people and organization facts

As a public donor, funder or partner, I need to build About with verified people and organization facts so that visitors find trustworthy information and can offer help.

Underlying problem: Visitors find trustworthy information and can offer help.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one page, reusable template or asset increment using the shared shell/content components, with mobile, accessibility and empty/error checks. Approved content and linked API contracts are prerequisites.
Category: 03 Public content & involvement
Origin: BG; W; W/AP; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PUB01; PRD §§18,23
Inventory IDs: USR-02, PUB01, PUB01b, CONT-02, CONT-03, CONT-04, CONT-05
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-006

Acceptance criteria:
- [ ] Show history, board/leadership, local team, legal status and current partners from approved content
- [ ] Unverified facts remain unpublished with staff-visible gaps
- [ ] Named contact is findable and About structure follows recorded decision
- [ ] Partner prospects never render as confirmed relationships
- [ ] Partner coverage includes NGOs; source claims such as BYU Pathway and client pilot status require confirmation before publication

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-012 — Render pillar detail pages from approved collections

As a public donor, funder or partner, I need to render pillar detail pages from approved collections so that visitors find trustworthy information and can offer help.

Underlying problem: Visitors find trustworthy information and can offer help.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers one page, reusable template or asset increment using the shared shell/content components, with mobile, accessibility and empty/error checks. Approved content and linked API contracts are prerequisites.
Category: 03 Public content & involvement
Origin: W; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PUB02
Inventory IDs: PUB02, PUB02a
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-043, PBI-158, PBI-161

Acceptance criteria:
- [ ] One reusable template serves all three pillars with goals, projects, photos, stories and results
- [ ] Only approved records and consented assets appear; each result has unit/date
- [ ] Empty collection and missing image have intentional fallback
- [ ] Each page is mobile/keyboard usable and links to relevant inquiry path

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-013 — Render business profiles with dated metrics

As a public donor, funder or partner, I need to render business profiles with dated metrics so that visitors find trustworthy information and can offer help.

Underlying problem: Visitors find trustworthy information and can offer help.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one page, reusable template or asset increment using the shared shell/content components, with mobile, accessibility and empty/error checks. Approved content and linked API contracts are prerequisites.
Category: 03 Public content & involvement
Origin: W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PUB02
Inventory IDs: PUB02
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-043, PBI-158, PBI-161

Acceptance criteria:
- [ ] Each profile shows activity, start date, approved employee snapshot and self-sustaining progress definition
- [ ] Use latest approved employee count per business rather than sum of snapshots
- [ ] Unknown figures are marked unavailable and demo businesses labeled
- [ ] No private revenue notes or unapproved records leak

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-014 — Build accountability and approved document access

As a public donor, funder or partner, I need to build accountability and approved document access so that visitors find trustworthy information and can offer help.

Underlying problem: Visitors find trustworthy information and can offer help.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one page, reusable template or asset increment using the shared shell/content components, with mobile, accessibility and empty/error checks. Approved content and linked API contracts are prerequisites.
Category: 03 Public content & involvement
Origin: W; W/AP; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PUB05; PRD §6
Inventory IDs: USR-02, PUB05, PUB05a
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-154

Acceptance criteria:
- [ ] Show approved money-allocation explanation, annual reports and governance document links
- [ ] Every available link opens correct approved document; missing items recorded honestly
- [ ] Privacy policy/contact are reachable and reports have readable labels
- [ ] Public view omits private donor/payroll/invoice information

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-015 — Build Work With Us and audience-specific inquiry paths

As a public donor, funder or partner, I need to build Work With Us and audience-specific inquiry paths so that visitors find trustworthy information and can offer help.

Underlying problem: Visitors find trustworthy information and can offer help.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one page, reusable template or asset increment using the shared shell/content components, with mobile, accessibility and empty/error checks. Approved content and linked API contracts are prerequisites.
Category: 03 Public content & involvement
Origin: AP; DI; TD/AP; W/AP; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PUB06; PRD §§22,23
Inventory IDs: USR-01, USR-03, PUB06, FUND-PG-01, FUND-PG-02, FUND-PG-03, NAV-03, INQ-18
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-006

Acceptance criteria:
- [ ] Donor/funder/university/business/volunteer-other paths preserve all inquiry types
- [ ] Donor, university and business entry links prefill the appropriate type and source
- [ ] CTA repeats after story/results/accountability sections and reaches real inquiry route
- [ ] Donation destination must be authorized; no simulated payment success

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-016 — Build lightweight approved impact list and map view

As a public donor, funder or partner, I need to build lightweight approved impact list and map view so that visitors find trustworthy information and can offer help.

Underlying problem: Visitors find trustworthy information and can offer help.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one page, reusable template or asset increment using the shared shell/content components, with mobile, accessibility and empty/error checks. Approved content and linked API contracts are prerequisites.
Category: 03 Public content & involvement
Origin: W; W·P1 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PUB04
Inventory IDs: PUB04, PUB04a
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-043

Acceptance criteria:
- [ ] List Solomon Islands projects/businesses using approved public projection, photos and details
- [ ] Map loads on demand; map failure retains navigable list
- [ ] Private precise GPS and unapproved media are absent from responses
- [ ] Filter/empty state and keyboard detail access work

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-017 — Prepare mission-video asset and accessibility plan

As a public donor, funder or partner, I need to prepare mission-video asset and accessibility plan so that visitors find trustworthy information and can offer help.

Underlying problem: Visitors find trustworthy information and can offer help.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 2 points — 30 minutes
Reason: 30 minutes covers one page, reusable template or asset increment using the shared shell/content components, with mobile, accessibility and empty/error checks. Approved content and linked API contracts are prerequisites.
Category: 03 Public content & involvement
Origin: AP; DI/TD (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PRD §23; D008
Inventory IDs: VID-01, VID-02
Planning status: Decision needed (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] Inventory consented original assets and approved script; identify actual video owner
- [ ] Document Higgsfield use and label output as edited media rather than beneficiary evidence
- [ ] Specify captions, transcript and description of meaningful visuals
- [ ] No in-country dependency on video; defer if approved assets unavailable

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-018 — Add optional click-to-play mission video

As a public donor, funder or partner, I need to add optional click-to-play mission video so that visitors find trustworthy information and can offer help.

Underlying problem: Visitors find trustworthy information and can offer help.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one page, reusable template or asset increment using the shared shell/content components, with mobile, accessibility and empty/error checks. Approved content and linked API contracts are prerequisites.
Category: 03 Public content & involvement
Origin: AP; DI/TD (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PRD §23
Inventory IDs: BOUND-03, VID-01, VID-02
Planning status: Conditional addition (not implemented or accepted).
Dependencies: PBI-017 , PBI-172

Acceptance criteria:
- [ ] Use approved video/poster with keyboard controls, captions and transcript
- [ ] No video bytes or third-party player load before explicit play where technically feasible
- [ ] Missing/unavailable video preserves main content and next action
- [ ] Cold-load evidence remains below 1 MB and readable within 5 seconds

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-154 — Draft and publish data-minimization privacy policy

As a public donor, funder or partner, I need to draft and publish data-minimization privacy policy so that visitors find trustworthy information and can offer help.

Underlying problem: Visitors find trustworthy information and can offer help.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one page, reusable template or asset increment using the shared shell/content components, with mobile, accessibility and empty/error checks. Approved content and linked API contracts are prerequisites.
Category: 03 Public content & involvement
Origin: W; W/AP; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: NFR-PRIV-01; PUB05
Inventory IDs: PUB05, PUB05a, NFR-PRIV-01
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-002, PBI-067

Acceptance criteria:
- [ ] Inventory fields/processors/retention/contact-consent/newsletter purpose using actual selected system
- [ ] Write plain-language privacy page with organization contact and approved change date
- [ ] Required forms link to policy and record necessary consent separately from newsletter opt-in
- [ ] Daniel/client reviews content; unavailable decisions stay explicit rather than unsupported legal assurances

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-155 — Build Solomon Islands context page

As a public donor, funder or partner, I need to build Solomon Islands context page so that visitors find trustworthy information and can offer help.

Underlying problem: Visitors find trustworthy information and can offer help.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one page, reusable template or asset increment using the shared shell/content components, with mobile, accessibility and empty/error checks. Approved content and linked API contracts are prerequisites.
Category: 03 Public content & involvement
Origin: DI (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: NAV-05; PRD §23
Inventory IDs: NAV-05
Planning status: Conditional addition (not implemented or accepted).
Dependencies: PBI-002, PBI-006

Acceptance criteria:
- [ ] Present locally informed geographic/people context with sources/dates and Honiara on Guadalcanal
- [ ] Use verified consented stories/photos or clearly labeled placeholders
- [ ] Retain historic deck figures as dated source claims, never live app results
- [ ] Mobile/keyboard links to pillars and Work With Us work

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-156 — Publish verified SR&C social links

As a public donor, funder or partner, I need to publish verified SR&C social links so that visitors find trustworthy information and can offer help.

Underlying problem: Visitors find trustworthy information and can offer help.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 2 points — 30 minutes
Reason: 30 minutes covers one page, reusable template or asset increment using the shared shell/content components, with mobile, accessibility and empty/error checks. Approved content and linked API contracts are prerequisites.
Category: 03 Public content & involvement
Origin: AP; DI (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: SOC-01/02
Inventory IDs: SOC-01, SOC-02
Planning status: Conditional addition (not implemented or accepted).
Dependencies: PBI-002, PBI-062

Acceptance criteria:
- [ ] Record organization ownership and actual Instagram/Facebook/Twitter-X URL before displaying
- [ ] Staff can edit approved links through existing settings workflow
- [ ] Unavailable accounts omitted honestly; no accounts or posts created by this card
- [ ] Links work accessibly and story/media approval remains required

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-172 — Assemble and review approved mission-video edit

As a public donor, funder or partner, I need to add optional click-to-play mission video so that visitors find trustworthy information and can offer help.

Underlying problem: Visitors find trustworthy information and can offer help.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers this bounded increment using the linked shared schema, adapter and UI controls, including the listed validation and failure checks. Custom adapters or additional formats require separate estimates.
Category: 03 Public content & involvement
Origin: AP; DI/TD (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PRD §23
Inventory IDs: VID-01
Planning status: Conditional addition (not implemented or accepted).
Dependencies: PBI-017

Acceptance criteria:
- [ ] Use only inventoried, consented SR&C assets and approved script in the selected editing tool; preserve originals and editable project
- [ ] Produce one bounded short cut with captions/transcript and meaningful-visual description where needed; no fabricated beneficiary scene or testimonial
- [ ] Human owner checks every claim, pronunciation, caption and participant permission before export
- [ ] Export web-ready compressed file/poster and record measured size, rights and source list; if footage/tool access unavailable leave blocked rather than fabricate result

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

## 04 Inquiry to CRM

### PBI-019 — Build validated inquiry form and conditional fields

As a submitter or authorized staff member, I need to build validated inquiry form and conditional fields so that supporter inquiries remain actionable and traceable.

Underlying problem: Supporter inquiries remain actionable and traceable.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers a bounded form/control or registered-component increment using shared styling, validation and service adapters. Save/reload, keyboard and permission/failure checks are included; new underlying APIs are linked separately.
Category: 04 Inquiry to CRM
Origin: TD/AP; W; W/AP; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PUB06; PRD §5 inquiry contract
Inventory IDs: PUB06, INQ-01, INQ-02, INQ-03, INQ-04, INQ-05, INQ-06, INQ-07, INQ-08, INQ-09, INQ-10, INQ-11, INQ-12, INQ-13, INQ-14, INQ-15, INQ-18, NFR-PRIV-01
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-003

Acceptance criteria:
- [ ] Inquiry type dropdown has donor, funder, university, business, volunteer/mentor and other; name text/email required; phone optional text
- [ ] Country/state is required dropdown; pillars required multi-select; support required multi-select has funding/student projects/mentoring/expertise/in-kind
- [ ] Organization and role text required for non-individual; giving-range dropdown only donors/funders and exact ranges confirmed by PO; university/program text only universities
- [ ] Message is required long text; contact-consent required checkbox separate from optional newsletter checkbox; source page hidden/automatic and server validated
- [ ] Labels/errors/focus-to-first-error work; invalid submit retains input; every conditional branch has a recorded check

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-020 — Persist inquiry and deduplicate contact safely

As a submitter or authorized staff member, I need to persist inquiry and deduplicate contact safely so that supporter inquiries remain actionable and traceable.

Underlying problem: Supporter inquiries remain actionable and traceable.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 04 Inquiry to CRM
Origin: AP; C; W; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: CRM01; PRD §7
Inventory IDs: IS402-05, PUB06, INQ-01, INQ-02, INQ-03, INQ-04, INQ-05, INQ-06, INQ-07, INQ-08, INQ-09, INQ-10, INQ-11, INQ-12, INQ-13, INQ-14, INQ-15, INQ-16, INQ-17
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-031, PBI-157

Acceptance criteria:
- [ ] Server validates all required/conditional fields and contact consent independently of UI
- [ ] Normalized email maps repeat submissions to one contact while each distinct inquiry/history remains separate
- [ ] Transaction creates inquiry/contact linkage with stable response ID and no private lookup disclosure
- [ ] Parameterized SQL and replay/idempotency checks prevent injection and duplicate submit

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-021 — Connect inquiry submit and durable confirmation

As a submitter or authorized staff member, I need to connect inquiry submit and durable confirmation so that supporter inquiries remain actionable and traceable.

Underlying problem: Supporter inquiries remain actionable and traceable.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes is a timebox for one documented decision/contract and evidence review. Missing external answers become owned open questions; this estimate does not promise client response or implementation.
Category: 04 Inquiry to CRM
Origin: AP; W/AP; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PUB06; CRM01
Inventory IDs: USR-01, WF-A, PUB06, INQ-21
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-019, PBI-020

Acceptance criteria:
- [ ] Valid form submits to real endpoint and shows receipt with stable inquiry reference
- [ ] Refresh/double-click/retry does not create duplicate inquiry
- [ ] Network failure preserves fields with explicit retry; confirmation never appears before save
- [ ] Contact and inquiry visible in protected staff list after reload

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-022 — Protect inquiry intake from spam and excessive requests

As a submitter or authorized staff member, I need to protect inquiry intake from spam and excessive requests so that supporter inquiries remain actionable and traceable.

Underlying problem: Supporter inquiries remain actionable and traceable.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one limited service/calculation/documentation change and its stated validation cases, using already-agreed contracts and shared adapters. New uncertainty is recorded and split before sprint selection.
Category: 04 Inquiry to CRM
Origin: W (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: CRM04
Inventory IDs: CRM04
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-020

Acceptance criteria:
- [ ] Server rate-limits by documented safe identifiers/window and returns helpful retry response
- [ ] Spam classification quarantines/flags rather than silently deleting legitimate inquiry
- [ ] Bound input sizes and validate source page against allowed origins/routes
- [ ] Verify normal, spam, rate-limited and repeated submissions with audit-safe logs

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-023 — Assign inquiry owner with visible fallback queue

As a submitter or authorized staff member, I need to assign inquiry owner with visible fallback queue so that supporter inquiries remain actionable and traceable.

Underlying problem: Supporter inquiries remain actionable and traceable.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one limited service/calculation/documentation change and its stated validation cases, using already-agreed contracts and shared adapters. New uncertainty is recorded and split before sprint selection.
Category: 04 Inquiry to CRM
Origin: AP; W; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: CRM01; PRD §23
Inventory IDs: INQ-19, CRM01, CRM01a, CRM01b, CRM01c
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-020

Acceptance criteria:
- [ ] New inquiry has status New and configured owner or visible Unassigned state
- [ ] Assignment rule and fallback intake recipient are documented and persisted
- [ ] Staff can reassign with actor/time history under permitted role
- [ ] Missing/inactive owner cannot make inquiry disappear

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-024 — Edit CRM notes, additional contacts and status history

As a submitter or authorized staff member, I need to edit CRM notes, additional contacts and status history so that supporter inquiries remain actionable and traceable.

Underlying problem: Supporter inquiries remain actionable and traceable.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 04 Inquiry to CRM
Origin: AP; W; W/AP; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: CRM01
Inventory IDs: WF-A, CRM01, CRM01a, CRM01b, CRM01c
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-023, PBI-038

Acceptance criteria:
- [ ] Record detail contains original inquiry, organization/contact linkage, dated notes, additional contacts, owner and history
- [ ] Persist transitions New/Contacted/In conversation/Partner-Donor/Closed using exact UI label Partner/Donor
- [ ] Reload preserves changes; invalid status/contact reference is rejected
- [ ] Viewer direct write fails; changes record actor/time

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-025 — Build CRM inbox, detail and compound filters

As a submitter or authorized staff member, I need to build CRM inbox, detail and compound filters so that supporter inquiries remain actionable and traceable.

Underlying problem: Supporter inquiries remain actionable and traceable.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 04 Inquiry to CRM
Origin: AP; W; W/AP; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: CRM01; CRM02
Inventory IDs: USR-04, CRM01, CRM01a, CRM01b, CRM01c, CRM02
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-024

Acceptance criteria:
- [ ] Inbox/detail consume real records and support type/status/pillar/owner filters together
- [ ] Empty/loading/error states and clear filters preserve user orientation
- [ ] Detail shows notes, extra contacts and history with edit affordances by role
- [ ] Filter query cannot expose records outside permitted staff scope

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-026 — Flag five-business-day inquiries without staff response

As a submitter or authorized staff member, I need to flag five-business-day inquiries without staff response so that supporter inquiries remain actionable and traceable.

Underlying problem: Supporter inquiries remain actionable and traceable.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one limited service/calculation/documentation change and its stated validation cases, using already-agreed contracts and shared adapters. New uncertainty is recorded and split before sprint selection.
Category: 04 Inquiry to CRM
Origin: AP; W; W/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: CRM04
Inventory IDs: WF-A, INQ-20, CRM04
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-024

Acceptance criteria:
- [ ] Record timezone/holiday/calendar decision and test weekend plus holiday boundary
- [ ] Only human staff response clears aging; auto acknowledgment does not
- [ ] Overdue queue/flag is queryable and visible; closed/reopened behavior documented
- [ ] Test exactly before/at/after five-business-day threshold

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-027 — Export safe CRM CSV for admins

As a submitter or authorized staff member, I need to export safe CRM CSV for admins so that supporter inquiries remain actionable and traceable.

Underlying problem: Supporter inquiries remain actionable and traceable.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one limited service/calculation/documentation change and its stated validation cases, using already-agreed contracts and shared adapters. New uncertainty is recorded and split before sprint selection.
Category: 04 Inquiry to CRM
Origin: AP; W (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: CRM02
Inventory IDs: CRM02, API-EXP
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-025, PBI-038

Acceptance criteria:
- [ ] Admin exports current authorized filter selection with stable headers and proper quoting
- [ ] Viewer/editor direct endpoint attempts fail and are audited
- [ ] Neutralize spreadsheet formula prefixes; test comma, quote, newline and Unicode
- [ ] Record exporter/time/filter without dumping sensitive rows into logs

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-163 — Archive CRM records with reference-safe retention

As a submitter or authorized staff member, I need to archive CRM records with reference-safe retention so that supporter inquiries remain actionable and traceable.

Underlying problem: Supporter inquiries remain actionable and traceable.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one limited service/calculation/documentation change and its stated validation cases, using already-agreed contracts and shared adapters. New uncertainty is recorded and split before sprint selection.
Category: 04 Inquiry to CRM
Origin: AP; W; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: ADM02; CRM01
Inventory IDs: CRM01, CRM01a, CRM01b, CRM01c, ADM02
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-024, PBI-034, PBI-039

Acceptance criteria:
- [ ] Authorized staff creates/updates records and archives eligible contacts/inquiries with documented policy
- [ ] Linked inquiry/history/notes are retained or deleted only under explicit privacy/retention rule
- [ ] Archive/remove actions audited and cannot orphan additional contacts or organization relations
- [ ] Viewer/direct unauthorized delete fails; accidental archive can be recovered per policy

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

## 05 Database & contracts

### PBI-028 — Document original data and normalize through 1NF

As a developer and data maintainer, I need to document original data and normalize through 1NF so that stored data and application contracts stay consistent.

Underlying problem: Stored data and application contracts stay consistent.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers one bounded data-design/migration artifact, synthetic examples and constraint/source reconciliation. Existing domain decisions and linked prior normalization steps are prerequisites.
Category: 05 Database & contracts
Origin: AP; C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: IS402-01; PRD §7
Inventory IDs: IS402-01, IS402-06, DB-02, DB-03, DB-04
Planning status: Planned (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] Workbook original-data tab lists entities/fields and assumptions using synthetic examples
- [ ] Identify repeating groups and functional dependencies explicitly
- [ ] 1NF tab removes repeating groups with keys and atomic values
- [ ] Reviewer can trace every original field to resulting relation

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-029 — Normalize from 1NF to 2NF with evidence

As a developer and data maintainer, I need to normalize from 1NF to 2NF with evidence so that stored data and application contracts stay consistent.

Underlying problem: Stored data and application contracts stay consistent.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one bounded data-design/migration artifact, synthetic examples and constraint/source reconciliation. Existing domain decisions and linked prior normalization steps are prerequisites.
Category: 05 Database & contracts
Origin: AP; C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: IS402-01
Inventory IDs: IS402-01, IS402-06, DB-02, DB-03, DB-04
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-028

Acceptance criteria:
- [ ] Separate 2NF workbook tab identifies composite keys and partial dependencies
- [ ] Remove each partial dependency with before/after relation mapping
- [ ] Preserve all attributes and meaningful relationships
- [ ] Explain why relations already satisfying 2NF remain unchanged

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-030 — Document 3NF dependency transformations

As a developer and data maintainer, I need to document 3NF dependency transformations so that stored data and application contracts stay consistent.

Underlying problem: Stored data and application contracts stay consistent.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one bounded data-design/migration artifact, synthetic examples and constraint/source reconciliation. Existing domain decisions and linked prior normalization steps are prerequisites.
Category: 05 Database & contracts
Origin: AP; C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: IS402-01/02/03; PRD §7
Inventory IDs: IS402-01, IS402-06, DB-02, DB-03, DB-04
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-029

Acceptance criteria:
- [ ] Create separate 3NF workbook tab identifying each transitive dependency and its removal
- [ ] Preserve original/1NF/2NF tabs and field-to-relation mapping
- [ ] Explain candidate keys and lossless relationship reconstruction using synthetic rows
- [ ] Reviewer checks that every business entity and original field remains represented

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-031 — Create core PostgreSQL migration and seed contract

As a developer and data maintainer, I need to create core PostgreSQL migration and seed contract so that stored data and application contracts stay consistent.

Underlying problem: Stored data and application contracts stay consistent.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 05 Database & contracts
Origin: AP; C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: IS402-04/05; PRD §7
Inventory IDs: IS402-04, DB-02, DB-03, DB-04
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-141

Acceptance criteria:
- [ ] Create/populate SQL runs against empty PostgreSQL without manual table creation
- [ ] Core identity/CRM/program tables have PK/FK/unique/check constraints and indexes
- [ ] Use repeatable migration versioning and labeled synthetic seed; never reseed destructively on startup
- [ ] ERD/schema/SQL agree; invalid FK and normalized-email duplicate attempts fail

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-032 — Migrate field, metric, media and consent relations

As a developer and data maintainer, I need to migrate field, metric, media and consent relations so that stored data and application contracts stay consistent.

Underlying problem: Stored data and application contracts stay consistent.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers one bounded data-design/migration artifact, synthetic examples and constraint/source reconciliation. Existing domain decisions and linked prior normalization steps are prerequisites.
Category: 05 Database & contracts
Origin: AP; C; W; W/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: IS402; FLD/CONS
Inventory IDs: IS402-04, ENT-01, ENT-02, ENT-03, ENT-04, DB-05, DB-06
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-031

Acceptance criteria:
- [ ] Store entry/revision/metric/sync operation/conflict with UUID uniqueness and base versions
- [ ] Media stores private object keys; consent supports multiple depicted people and guardians
- [ ] Metrics include units/date/reporting period/currency and valid project-or-business reference
- [ ] Migrations and synthetic fixtures cover pending/approved/rejected/withdrawn states

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-033 — Migrate content revisions and operational relations

As a developer and data maintainer, I need to migrate content revisions and operational relations so that stored data and application contracts stay consistent.

Underlying problem: Stored data and application contracts stay consistent.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers one bounded data-design/migration artifact, synthetic examples and constraint/source reconciliation. Existing domain decisions and linked prior normalization steps are prerequisites.
Category: 05 Database & contracts
Origin: AP; C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: IS402; CMS01; PRD §7
Inventory IDs: IS402-04, AIA-07, DB-07
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-031

Acceptance criteria:
- [ ] Persist page/revision/settings, publication audit, email outbox and AI provenance/overrides
- [ ] Immutable history cannot be edited through ordinary CRUD
- [ ] Schema documents valid lifecycle, reference constraints and transactional boundaries
- [ ] SQL/seed/ERD are updated and empty-database install succeeds

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-034 — Inventory all-table CRUD and protected-history exceptions

As a developer and data maintainer, I need to inventory all-table CRUD and protected-history exceptions so that stored data and application contracts stay consistent.

Underlying problem: Stored data and application contracts stay consistent.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 2 points — 30 minutes
Reason: 30 minutes covers one limited service/calculation/documentation change and its stated validation cases, using already-agreed contracts and shared adapters. New uncertainty is recorded and split before sprint selection.
Category: 05 Database & contracts
Origin: W (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: ADM02
Inventory IDs: ADM02
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-032, PBI-033

Acceptance criteria:
- [ ] Matrix enumerates every business table with create/read/update/delete route/UI and owner
- [ ] Link each implemented action to card/evidence; missing actions remain Not complete
- [ ] Record PO-approved append-only audit/version and referenced-record archival exceptions
- [ ] Inspect PK/FK/check protection against orphaning; do not count an inventory as implemented CRUD

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-140 — Add surrogate-key tab after 3NF

As a developer and data maintainer, I need to add surrogate-key tab after 3NF so that stored data and application contracts stay consistent.

Underlying problem: Stored data and application contracts stay consistent.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one bounded data-design/migration artifact, synthetic examples and constraint/source reconciliation. Existing domain decisions and linked prior normalization steps are prerequisites.
Category: 05 Database & contracts
Origin: C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: IS402-02; PRD §7
Inventory IDs: IS402-02
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-030

Acceptance criteria:
- [ ] Separate post-3NF tab introduces appropriate surrogate IDs without deleting candidate-key uniqueness
- [ ] Map old keys to new PK/FK and many-to-many joins
- [ ] Preserve natural uniqueness, cardinality and optionality
- [ ] Explain where no surrogate is appropriate with rationale

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-141 — Produce complete schema ERD

As a developer and data maintainer, I need to produce complete schema ERD so that stored data and application contracts stay consistent.

Underlying problem: Stored data and application contracts stay consistent.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one bounded data-design/migration artifact, synthetic examples and constraint/source reconciliation. Existing domain decisions and linked prior normalization steps are prerequisites.
Category: 05 Database & contracts
Origin: AP; C; C/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: IS402-03; PRD §7
Inventory IDs: IS402-03, IS402-07, DB-02, DB-03, DB-04, DB-05, DB-06, DB-07
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-140

Acceptance criteria:
- [ ] ERD shows every table/field/type plus PK/FK/unique and relation cardinality/optionality
- [ ] Match surrogate tab and final create/populate SQL
- [ ] Include inquiry joins, project-or-business check, consent links, versions and operational tables
- [ ] Describe normalized business data vs layout-document boundary and reference integrity

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-157 — Create production app and database connection scaffold

As a developer and data maintainer, I need to create production app and database connection scaffold so that stored data and application contracts stay consistent.

Underlying problem: Stored data and application contracts stay consistent.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 05 Database & contracts
Origin: AP; C; PR/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: DB-01; IS402-05; IS403
Inventory IDs: IS402-05, DB-01, API-CON
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-003, PBI-031

Acceptance criteria:
- [ ] Selected runtime starts with documented PORT and environment names and parameterized DB adapter
- [ ] Public/staff/field route boundaries and health route are implemented separately from frontend prototype fixtures
- [ ] Migration/version command and synthetic-seed command run deliberately, never destructive startup seed
- [ ] Clean install/build starts and simple DB read/write roundtrip is reproducible

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-161 — Manage pillar, project and business records through APIs

As a developer and data maintainer, I need to manage pillar, project and business records through APIs so that stored data and application contracts stay consistent.

Underlying problem: Stored data and application contracts stay consistent.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 05 Database & contracts
Origin: W; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: ADM02; DB-04; PUB02
Inventory IDs: PUB02, ADM02
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-031, PBI-038, PBI-039

Acceptance criteria:
- [ ] Permissioned create/read/update/archive validates required program/business fields and project-or-business references
- [ ] Protected references prevent orphaning field entries; archive hides future selection without erasing history
- [ ] Pillar/project relationships and business start/activity/sustainability definition persist
- [ ] Parameterized SQL, invalid-reference and forbidden-role checks recorded

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

## 06 Staff security & audit

### PBI-035 — Select authentication/MFA and session design

As an authorized staff member, I need to select authentication/MFA and session design so that staff work is protected by actual permissions.

Underlying problem: Staff work is protected by actual permissions.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes is a timebox for one documented decision/contract and evidence review. Missing external answers become owned open questions; this estimate does not promise client response or implementation.
Category: 06 Staff security & audit
Origin: AP; W/AP; W/TD (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: ADM01; PRD §6
Inventory IDs: ROLE-01, ROLE-02, ROLE-03, ROLE-04
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-001, PBI-004

Acceptance criteria:
- [ ] Document provider/build choice, staff enrollment/recovery and supported MFA method
- [ ] Define Admin/Editor/Viewer permissions plus narrowed field capability and public deny default
- [ ] Choose shared session store, expiration/revocation and CSRF approach
- [ ] Record setup cost, SR&C ownership and failure/recovery limitations

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-036 — Implement staff login with enforced MFA

As an authorized staff member, I need to implement staff login with enforced MFA so that staff work is protected by actual permissions.

Underlying problem: Staff work is protected by actual permissions.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 06 Staff security & audit
Origin: AP; C; C/AP; W+C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: ADM01; IS403-02
Inventory IDs: IS403-02, ADM01, AIA-06, NFR-SES-01, NFR-SES-02
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-035, PBI-157

Acceptance criteria:
- [ ] Protected staff access requires valid primary login and completed second factor
- [ ] Exercise enrollment/challenge plus bad/expired factor and recovery procedure
- [ ] Anonymous access redirects/denies without disclosing staff data
- [ ] MFA outcome survives only authorized session and audit avoids credentials
- [ ] Use the selected maintained authentication/MFA provider or library adapter; custom factor protocol is outside this estimate

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-037 — Use secure cookies and shared session lifecycle

As an authorized staff member, I need to use secure cookies and shared session lifecycle so that staff work is protected by actual permissions.

Underlying problem: Staff work is protected by actual permissions.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 06 Staff security & audit
Origin: AP; C; C/AP; W+C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: IS403-04; PRD §6
Inventory IDs: IS403-04, AWS-07, ADM01, NFR-SES-01, NFR-SES-02
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-036

Acceptance criteria:
- [ ] Set Secure/HttpOnly/SameSite session cookies through deployed HTTPS/proxy setup
- [ ] Sessions work across app instances and invalidate on expiry/logout/revocation
- [ ] CSRF protection rejects unauthorized mutation requests; login/session rate limits apply
- [ ] No session IDs/secrets in URLs, source, client storage or evidence

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-038 — Enforce role checks across staff and public APIs

As an authorized staff member, I need to enforce role checks across staff and public APIs so that staff work is protected by actual permissions.

Underlying problem: Staff work is protected by actual permissions.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 06 Staff security & audit
Origin: AP; C; C/AP; W+C; W/AP; W/TD (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: ADM01; CRM02; PRD §6
Inventory IDs: IS403-02, ADM01, ROLE-01, ROLE-02, ROLE-03, ROLE-04, NFR-SES-01, NFR-SES-02
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-035, PBI-037

Acceptance criteria:
- [ ] Central server checks cover edit/review/publish/export/users/settings and record scope
- [ ] Admin manages users/roles; Editor cannot CSV export; Viewer cannot write
- [ ] Field recorder cannot gain publication or donor-wide access implicitly
- [ ] Negative direct API tests cover anonymous/viewer/editor and revoked staff

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-039 — Record protected audit events for privileged actions

As an authorized staff member, I need to record protected audit events for privileged actions so that staff work is protected by actual permissions.

Underlying problem: Staff work is protected by actual permissions.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one limited service/calculation/documentation change and its stated validation cases, using already-agreed contracts and shared adapters. New uncertainty is recorded and split before sprint selection.
Category: 06 Staff security & audit
Origin: AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PRD §6 audit
Inventory IDs: NFR-AUD-01
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-033, PBI-038

Acceptance criteria:
- [ ] Create immutable actor/time/object/action events for change/review/publish/withdraw/export/AI override
- [ ] Write business action and audit event atomically where applicable
- [ ] Audit reader is permissioned; ordinary users cannot edit/delete history
- [ ] Sensitive form contents, credentials and private financial values excluded

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-040 — Show meaningful database-backed staff dashboard

As an authorized staff member, I need to show meaningful database-backed staff dashboard so that staff work is protected by actual permissions.

Underlying problem: Staff work is protected by actual permissions.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one limited service/calculation/documentation change and its stated validation cases, using already-agreed contracts and shared adapters. New uncertainty is recorded and split before sprint selection.
Category: 06 Staff security & audit
Origin: C; W+C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: ADM01; IS403-03
Inventory IDs: IS403-03, ADM01
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-038, PBI-026, PBI-044

Acceptance criteria:
- [ ] Signed-in dashboard displays pending reviews or overdue inquiries with definition/date
- [ ] Metric comes from database and changes after relevant record update
- [ ] Viewer sees only permitted fields and no privileged actions
- [ ] Loading/empty/error and mobile/table text states work

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-041 — Document and verify short threat model

As an authorized staff member, I need to document and verify short threat model so that staff work is protected by actual permissions.

Underlying problem: Staff work is protected by actual permissions.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one limited service/calculation/documentation change and its stated validation cases, using already-agreed contracts and shared adapters. New uncertainty is recorded and split before sprint selection.
Category: 06 Staff security & audit
Origin: AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PRD §6
Inventory IDs: THREAT-01, THREAT-02, RISK-01
Planning status: Planned (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] Cover forms/login/uploads/sync/cloud and donor/consent/draft/credential/impact assets
- [ ] For spam, injection/XSS, uploads, shared phones, leaked media and duplicate sync list mitigation/owner
- [ ] Run representative negative checks with actual pass/fail and defect links
- [ ] No unsupported legal-certification or security guarantee

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-159 — Manage staff identity and role lifecycle

As an authorized staff member, I need to manage staff identity and role lifecycle so that staff work is protected by actual permissions.

Underlying problem: Staff work is protected by actual permissions.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 06 Staff security & audit
Origin: AP; W; W/AP; W/TD (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: ADM02; ROLE-01/02/03
Inventory IDs: ADM02, ROLE-01, ROLE-02, ROLE-03, ROLE-04
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-038, PBI-039

Acceptance criteria:
- [ ] Admin-only server workflow creates/updates/deactivates staff and explicitly assigns agreed roles/capabilities
- [ ] Duplicate identity and invalid role rejected; role changes/revocation take effect on next protected action
- [ ] Last-admin/deactivation policy prevents accidental unmanaged system; audit records actor/time
- [ ] Editor/viewer direct API mutations fail and no credential values are logged

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-160 — Build staff-role management screen

As an authorized staff member, I need to build staff-role management screen so that staff work is protected by actual permissions.

Underlying problem: Staff work is protected by actual permissions.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers a bounded form/control or registered-component increment using shared styling, validation and service adapters. Save/reload, keyboard and permission/failure checks are included; new underlying APIs are linked separately.
Category: 06 Staff security & audit
Origin: AP; W; W/AP; W/TD (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: ADM02; ROLE-01
Inventory IDs: ADM02, ROLE-01, ROLE-02, ROLE-03, ROLE-04
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-159

Acceptance criteria:
- [ ] Admin sees permitted staff list and create/update/deactivate role actions
- [ ] Non-admin direct route denies edits; fields and errors identify invalid/duplicate identities
- [ ] Confirm role-change/deactivation and show persisted state after reload
- [ ] Role labels remain Admin/Editor/Viewer unless sourced decision changes them

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

## 07 Review to public impact

### PBI-042 — Define approved impact calculation contracts

As a reviewer and public reader, I need to define approved impact calculation contracts so that public results reflect reviewed evidence.

Underlying problem: Public results reflect reviewed evidence.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes is a timebox for one documented decision/contract and evidence review. Missing external answers become owned open questions; this estimate does not promise client response or implementation.
Category: 07 Review to public impact
Origin: AP; PR; W/AP; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PUB03; PRD §7
Inventory IDs: PUB03, MET-01, MET-02, MET-03, MET-04, MET-05, Q-§16, NEXT-23, ST-OPEN
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-001

Acceptance criteria:
- [ ] Record service events vs unique people, employee latest snapshot, non-overlapping hours and revenue business-month uniqueness
- [ ] Define currency conversion/source/date and as-of semantics before implementation
- [ ] Synthetic examples show duplicate, missing, revised and overlapping periods
- [ ] Daniel records approval or unresolved questions; no public job/year claims from examples

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-043 — Calculate approved public result projections

As a reviewer and public reader, I need to calculate approved public result projections so that public results reflect reviewed evidence.

Underlying problem: Public results reflect reviewed evidence.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 07 Review to public impact
Origin: AP; C; W/AP; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PUB03; PUB04
Inventory IDs: IS402-05, SM-02, WF-B, PUB03, MET-01, MET-02, MET-03, MET-04, MET-05, API-PUB, T-PUB
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-032, PBI-042, PBI-044

Acceptance criteria:
- [ ] Endpoint returns approved current revisions only with unit/definition/date and safe location
- [ ] Latest employee snapshot counted once per business; repeated revenue month rejected/deduped
- [ ] Pending/rejected/private notes and raw precise GPS never returned
- [ ] Known synthetic totals reconcile to SQL including revision/rejection cases

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-044 — Approve or reject a synced entry atomically

As a reviewer and public reader, I need to approve or reject a synced entry atomically so that public results reflect reviewed evidence.

Underlying problem: Public results reflect reviewed evidence.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 07 Review to public impact
Origin: AP; W/AP; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: FLD06
Inventory IDs: WF-B, FLD06, FAPI-03
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-032, PBI-038, PBI-039

Acceptance criteria:
- [ ] Synced entries start pending; authorized reviewer chooses approve/reject with note and expected version
- [ ] Persist actor/time/decision plus audit in transaction; stale review returns conflict
- [ ] Public aggregates change only after approval; rejected records stay staff-only
- [ ] Editing approved item creates pending revision while current approved revision remains live

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-045 — Build review queue and entry decision detail

As a reviewer and public reader, I need to build review queue and entry decision detail so that public results reflect reviewed evidence.

Underlying problem: Public results reflect reviewed evidence.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 07 Review to public impact
Origin: W/AP; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: FLD06
Inventory IDs: USR-04, FLD06
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-044

Acceptance criteria:
- [ ] Filter pending/approved/rejected and inspect project/date/metrics/location/photos/note
- [ ] Consent gaps and conflicts visibly block approval with actionable explanation
- [ ] Review action calls real endpoint and refreshes status without duplicate decision
- [ ] Viewer cannot act; failed save stays pending and exposes retry

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

## 08 Offline field capture

### PBI-046 — Install and open field PWA offline

As a field staff member, I need to install and open field PWA offline so that updates remain available without reliable signal.

Underlying problem: Updates remain available without reliable signal.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 08 Offline field capture
Origin: AP; W/AP; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: FLD01
Inventory IDs: BOUND-02, USR-05, FLD01, OFS-01, OFS-02, OFS-03, OFS-04
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-003, PBI-005

Acceptance criteria:
- [ ] Manifest/icons/service worker allow installation on target Android and cached shell reopens without network
- [ ] Versioned cache upgrade keeps unsynced drafts and no private shared cross-user cache
- [ ] Explain initial installation/authentication require connectivity
- [ ] Record supported background/reconnect behavior instead of assuming all browsers

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-047 — Build field-entry form with exact type-specific inputs

As a field staff member, I need to build field-entry form with exact type-specific inputs so that updates remain available without reliable signal.

Underlying problem: Updates remain available without reliable signal.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers a bounded form/control or registered-component increment using shared styling, validation and service adapters. Save/reload, keyboard and permission/failure checks are included; new underlying APIs are linked separately.
Category: 08 Offline field capture
Origin: AP; W; W/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: FLD01/02; PRD §5
Inventory IDs: ENT-01, ENT-02, ENT-03, ENT-04, FIN-01, FIN-02, FIN-03, FIN-04, FIN-05, FIN-06, FIN-07, FIN-08, FIN-09, FIN-10, FIN-11
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-003

Acceptance criteria:
- [ ] Project/business, pillar, visit/people-served/business-metrics/story type, date, GPS and optional note/photos are present
- [ ] Relevant numeric fields cover people/employees/hours/monthly revenue with units/period/currency
- [ ] Recorded-by and pending review status derive from authenticated identity/server
- [ ] Negative/invalid numbers, missing reference/date and denied GPS show useful errors; no invented coordinates
- [ ] Input types follow brief: project/business and pillar dropdowns, entry-type dropdown, date input, numeric type-specific metrics, optional image upload and long note; consent has checkbox/name per depicted person
- [ ] No unconsented story or photograph can advance to publication; denied GPS stays visibly unresolved until corrected under documented workflow

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-048 — Save local entries durably before confirming

As a field staff member, I need to save local entries durably before confirming so that updates remain available without reliable signal.

Underlying problem: Updates remain available without reliable signal.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes is a timebox for one documented decision/contract and evidence review. Missing external answers become owned open questions; this estimate does not promise client response or implementation.
Category: 08 Offline field capture
Origin: AP; W/AP; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: FLD02
Inventory IDs: USR-05, WF-B, FLD02, OFS-01, OFS-02, OFS-03, OFS-04
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-046, PBI-047

Acceptance criteria:
- [ ] IndexedDB transaction persists client UUID, payload/version and photo references before Saved on this phone
- [ ] Airplane-mode save survives close/reopen and displays queue count
- [ ] Quota/write failure shows failed save and retains editable input; no false success
- [ ] User isolation and deliberate logout handling protect unsynced drafts

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-049 — Compress and persist field photos with consent metadata

As a field staff member, I need to compress and persist field photos with consent metadata so that updates remain available without reliable signal.

Underlying problem: Updates remain available without reliable signal.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 08 Offline field capture
Origin: AP; C/W; W; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: FLD02/04; CONS01
Inventory IDs: CONS01, FIN-01, FIN-02, FIN-03, FIN-04, FIN-05, FIN-06, FIN-07, FIN-08, FIN-09, FIN-10, FIN-11, FLD02, FLD04, NFR-BW-01, NFR-BW-02, NFR-BW-03
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-048

Acceptance criteria:
- [ ] Resize/compress and persist photo blobs before queueing upload; record actual dimensions/bytes
- [ ] Capture per-person consent giver/date/scope and guardian status; optional no-photo path works
- [ ] Remove public-location EXIF from derivatives and enforce permitted MIME/size server-side later
- [ ] Closing app retains blobs; decode/compression/storage errors are visible

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-050 — Display local queue, storage errors and sync actions

As a field staff member, I need to display local queue, storage errors and sync actions so that updates remain available without reliable signal.

Underlying problem: Updates remain available without reliable signal.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one limited service/calculation/documentation change and its stated validation cases, using already-agreed contracts and shared adapters. New uncertainty is recorded and split before sprint selection.
Category: 08 Offline field capture
Origin: AP; W; W/AP; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: FLD03
Inventory IDs: USR-05, FLD03, FLD03a, OFS-01, OFS-02, OFS-03, OFS-04
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-048, PBI-049

Acceptance criteria:
- [ ] Show queued/syncing/synced/failed for each entry and each photo independently
- [ ] Only server acknowledgment clears local pending state; failed item offers manual retry
- [ ] Network status and pending photo count are understandable by text and screen reader
- [ ] Changing users cannot reveal previous user drafts; sign-out warns before any deliberate draft deletion

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

## 09 Sync & conflicts

### PBI-051 — Accept retry-safe authenticated entry synchronization

As a field staff member and reviewer, I need to accept retry-safe authenticated entry synchronization so that reconnect and competing edits do not lose work.

Underlying problem: Reconnect and competing edits do not lose work.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 09 Sync & conflicts
Origin: AP; C; W; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: FLD03; PRD §7 API
Inventory IDs: IS402-05, FIN-01, FIN-02, FIN-03, FIN-04, FIN-05, FIN-06, FIN-07, FIN-08, FIN-09, FIN-10, FIN-11, FLD03, FLD03a, OFS-01, OFS-02, OFS-03, OFS-04, FAPI-01
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-032, PBI-038, PBI-048

Acceptance criteria:
- [ ] Server uniqueness on client UUID/operation key returns same accepted identity after replay
- [ ] Validate current authorization and type-specific fields; expired/revoked session cannot sync
- [ ] Transaction persists pending entry and references without duplication
- [ ] Timeout-after-commit retry and parallel replay result in exactly one entry

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-052 — Reconnect and retry metadata queue without loss

As a field staff member and reviewer, I need to reconnect and retry metadata queue without loss so that reconnect and competing edits do not lose work.

Underlying problem: Reconnect and competing edits do not lose work.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 09 Sync & conflicts
Origin: W; W/AP; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: FLD03
Inventory IDs: USR-05, FLD03, FLD03a
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-050, PBI-051

Acceptance criteria:
- [ ] When connectivity returns and app can execute, queue syncs automatically; manual retry also works
- [ ] Retain payload until acknowledgment and persist progress through restart
- [ ] Backoff handles unavailable server; re-auth required after expiry without deleting drafts
- [ ] Demonstrate retry produces one server row per UUID and status is truthful

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-053 — Create private resumable media upload sessions

As a field staff member and reviewer, I need to create private resumable media upload sessions so that reconnect and competing edits do not lose work.

Underlying problem: Reconnect and competing edits do not lose work.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 09 Sync & conflicts
Origin: AP; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: FLD04; PRD §8 media
Inventory IDs: FLD04, FAPI-02
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-049, PBI-051, PBI-088

Acceptance criteria:
- [ ] Authorized staff obtains bounded upload session tied to owner/entry/photo UUID
- [ ] Validate type/size/checksum and persist completed-chunk/offset state beyond one app instance
- [ ] Raw upload objects remain private and incomplete objects cannot publish
- [ ] Replay/completion and unauthorized object access fail safely
- [ ] Use selected maintained resumable-upload protocol/provider adapter; custom protocol design is separately estimated

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-054 — Resume background photo transfers on target Android

As a field staff member and reviewer, I need to resume background photo transfers on target Android so that reconnect and competing edits do not lose work.

Underlying problem: Reconnect and competing edits do not lose work.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 09 Sync & conflicts
Origin: W; W/AP; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: FLD04
Inventory IDs: USR-05, WF-B, FLD03, FLD03a, FLD04
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-052, PBI-053

Acceptance criteria:
- [ ] Client persists upload session/offset and continues interrupted transfer rather than restarting whole file
- [ ] Metadata and photos complete independently; reconnect/restart resumes acknowledged progress
- [ ] Exercise available background behavior on target browser and document suspension limitations
- [ ] Interrupted transfer ends with one complete photo per UUID and visible failure/retry state

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-055 — Preserve concurrent field revisions on server

As a field staff member and reviewer, I need to preserve concurrent field revisions on server so that reconnect and competing edits do not lose work.

Underlying problem: Reconnect and competing edits do not lose work.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 09 Sync & conflicts
Origin: AP; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: FLD05
Inventory IDs: FLD05, FAPI-01, T-CONFLICT
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-051

Acceptance criteria:
- [ ] Edit supplies base version; stale base returns conflict with recoverable versions
- [ ] Keep both edits and actor/time; no silent last-write-wins
- [ ] Choosing resolution records new version/history without destroying source copies
- [ ] Simultaneous edits and replay tested across two users

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-056 — Build staff conflict comparison and resolution

As a field staff member and reviewer, I need to build staff conflict comparison and resolution so that reconnect and competing edits do not lose work.

Underlying problem: Reconnect and competing edits do not lose work.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 09 Sync & conflicts
Origin: AP; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: FLD05
Inventory IDs: FLD05, T-CONFLICT
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-055

Acceptance criteria:
- [ ] Staff can compare both versions including metric/photo/consent changes and choose/correct final values
- [ ] Resolution calls versioned endpoint and remains pending review
- [ ] New conflict during resolution preserves work and prompts refresh/compare
- [ ] Keyboard flow and empty/missing-field differences are understandable

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-057 — Execute ten-entry airplane-mode acceptance test

As a field staff member and reviewer, I need to execute ten-entry airplane-mode acceptance test so that reconnect and competing edits do not lose work.

Underlying problem: Reconnect and competing edits do not lose work.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes for one prepared target-device offline/reconnect acceptance run, row/UUID/photo comparison and evidence capture. Fixes and repeated failed runs require separately estimated follow-up cards.
Category: 09 Sync & conflicts
Origin: AP; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: FLD07; SM-01
Inventory IDs: SM-01, FLD07, T-OFFLINE, T-CONFLICT
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-054, PBI-056, PBI-045

Acceptance criteria:
- [ ] On target device record 10 entries with photos in airplane mode then close/reopen
- [ ] Reconnect, interrupt/resume a photo and retry metadata including timeout-after-commit
- [ ] Compare 10 UUIDs on phone/API/DB/admin with zero lost or duplicate entries and complete photos
- [ ] Record device/network/commit/steps/actual evidence; log and retest any defect

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

## 10 Consent & content publishing

### PBI-058 — Persist consent and enforce media/story publication rules

As a nontechnical content editor, I need to persist consent and enforce media/story publication rules so that staff can change approved public content without a developer.

Underlying problem: Staff can change approved public content without a developer.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 10 Consent & content publishing
Origin: W/AP; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: CONS01
Inventory IDs: CONS01, NFR-PRIV-01
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-032, PBI-038

Acceptance criteria:
- [ ] Consent joins every depicted person to giver/date/scope and asset/story; child requires guardian
- [ ] Missing/withdrawn/inadequate consent blocks review/public projection
- [ ] Raw files remain private; signed URLs cannot grant broader access than intended
- [ ] Test multiple people, missing guardian and story without photo

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-059 — Withdraw media and stories from every public surface

As a nontechnical content editor, I need to withdraw media and stories from every public surface so that staff can change approved public content without a developer.

Underlying problem: Staff can change approved public content without a developer.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 10 Consent & content publishing
Origin: AP; W/AP; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: CONS01
Inventory IDs: WF-B, CONS01, NFR-PRIV-02, T-CONSENT
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-058, PBI-088

Acceptance criteria:
- [ ] Authorized withdrawal records actor/time/reason and unpublishes affected content
- [ ] Pages, map, gallery, direct URLs/CDN cache/object access stop serving withdrawn item
- [ ] Older revisions and rollback revalidate live consent; withdrawal cannot be undone by restore
- [ ] Record cache-expiry/invalidation behavior and prove direct-link denial

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-060 — Save and reload versioned CMS drafts

As a nontechnical content editor, I need to save and reload versioned CMS drafts so that staff can change approved public content without a developer.

Underlying problem: Staff can change approved public content without a developer.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 10 Consent & content publishing
Origin: AP; W/AP; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: CMS01; PRD §22
Inventory IDs: WF-C, CMS01, ED-03, ED-PUB
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-033, PBI-038

Acceptance criteria:
- [ ] Staff edits page/story/business content through validated schema with stable IDs and base revision
- [ ] Save shows unsaved/saving/saved/failed accurately and network error preserves work
- [ ] Concurrent save returns conflict preserving both drafts; unknown schema fails safely
- [ ] Public routes never expose draft data or draft asset references

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-061 — Build page/content editor with preview and validation

As a nontechnical content editor, I need to build page/content editor with preview and validation so that staff can change approved public content without a developer.

Underlying problem: Staff can change approved public content without a developer.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 10 Consent & content publishing
Origin: AP; W/AP; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: CMS01
Inventory IDs: WF-C, CMS01, ED-02, ED-PUB
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-060

Acceptance criteria:
- [ ] Staff can open page/story/business, edit text/image/link fields, save and reload without code
- [ ] Authenticated non-indexed preview renders exact draft at desktop/tablet/mobile sizes
- [ ] Required field/link/alt/consent errors are actionable; public impact values cannot be typed over
- [ ] Viewer cannot edit and failed save preserves input

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-062 — Publish exact content revision and retain history

As a nontechnical content editor, I need to publish exact content revision and retain history so that staff can change approved public content without a developer.

Underlying problem: Staff can change approved public content without a developer.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 10 Consent & content publishing
Origin: AP; W/AP; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: CMS01; PRD §22
Inventory IDs: WF-C, CMS01, ED-03, ED-PUB
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-060, PBI-058

Acceptance criteria:
- [ ] Editor/admin publishes validated saved revision with atomic pointer/audit event
- [ ] Public cache refresh yields coherent page; publish failure keeps last good revision
- [ ] History exposes actor/time and reversible earlier versions
- [ ] Revert publishes validated prior revision as new event; consent/protected-data checks still apply

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-063 — Build consent-aware media library controls

As a nontechnical content editor, I need to build consent-aware media library controls so that staff can change approved public content without a developer.

Underlying problem: Staff can change approved public content without a developer.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one limited service/calculation/documentation change and its stated validation cases, using already-agreed contracts and shared adapters. New uncertainty is recorded and split before sprint selection.
Category: 10 Consent & content publishing
Origin: AP; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: CONS01; PRD §22
Inventory IDs: CONS01, ED-02
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-058, PBI-053

Acceptance criteria:
- [ ] Search/select approved images with caption/alt/crop/focal-point and consent status
- [ ] Upload uses compression/resumable pipeline and missing image has fallback
- [ ] Withdrawn/unconsented assets cannot be selected for live content
- [ ] Keyboard selection and decorative/meaningful-image alternative text work

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-158 — Serve published content and approved collections

As a nontechnical content editor, I need to serve published content and approved collections so that staff can change approved public content without a developer.

Underlying problem: Staff can change approved public content without a developer.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 10 Consent & content publishing
Origin: AP; W/AP; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: CMS01; PUB01/02; ARCH-PRE
Inventory IDs: WF-C, CMS01, ARCH-PRE, ED-PUB
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-043, PBI-062

Acceptance criteria:
- [ ] Public content endpoint selects only exact published revision and approved collection projections
- [ ] Renderer returns meaningful server/prerendered content before editor code, with editor bundle absent
- [ ] Safe missing/unknown component error keeps last good page; no draft routes or private references leaked
- [ ] Corrected reviewed source data updates derived results; content editor cannot overwrite protected figures

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-162 — Edit project and business catalog without developer help

As a nontechnical content editor, I need to edit project and business catalog without developer help so that staff can change approved public content without a developer.

Underlying problem: Staff can change approved public content without a developer.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one limited service/calculation/documentation change and its stated validation cases, using already-agreed contracts and shared adapters. New uncertainty is recorded and split before sprint selection.
Category: 10 Consent & content publishing
Origin: W; W·P0 (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: ADM02; PUB02; CMS01
Inventory IDs: PUB02, ADM02, CMS01
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-161

Acceptance criteria:
- [ ] Staff list/create/update/archive project/business and assign valid pillar through labeled form
- [ ] Business fields include activity/start date and defined self-sustaining progress; derived employee metrics protected
- [ ] Save/reload and invalid/missing/reference/error states work
- [ ] Archived records retain historical review/result evidence

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

## 11 Email & AI assistance

### PBI-064 — Compare build, configure and buy for CRM/CMS/email

As a staff member handling supporter communication, I need to compare build, configure and buy for CRM/CMS/email so that staff save time while controlling outward communication.

Underlying problem: Staff save time while controlling outward communication.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes is a timebox for one documented decision/contract and evidence review. Missing external answers become owned open questions; this estimate does not promise client response or implementation.
Category: 11 Email & AI assistance
Origin: AP; C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PRD §9; COST-01
Inventory IDs: COST-01, COST-02
Planning status: Planned (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] For each capability compare named candidates with dated official pricing links
- [ ] Include implementation time, maintenance owner, fit, export/exit path and SR&C ownership
- [ ] Record final recommendation and rationale with budget unknowns
- [ ] Do not treat free credits as ongoing operating cost

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-065 — Configure domain email authentication and delivery proof

As a staff member handling supporter communication, I need to configure domain email authentication and delivery proof so that staff save time while controlling outward communication.

Underlying problem: Staff save time while controlling outward communication.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one limited service/calculation/documentation change and its stated validation cases, using already-agreed contracts and shared adapters. New uncertainty is recorded and split before sprint selection.
Category: 11 Email & AI assistance
Origin: W (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: CRM03; PRD §6
Inventory IDs: CRM03
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-004, PBI-064

Acceptance criteria:
- [ ] Approved sender domain has SPF/DKIM/DMARC and documented provider/sandbox status
- [ ] Send controlled test only with authorized recipient; inspect authentication/delivery results
- [ ] Record domain-owner access and failure recovery without exposing keys
- [ ] Provider cost/quotas and ownership are documented

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-066 — Queue acknowledgment and assigned-staff notification

As a staff member handling supporter communication, I need to queue acknowledgment and assigned-staff notification so that staff save time while controlling outward communication.

Underlying problem: Staff save time while controlling outward communication.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 11 Email & AI assistance
Origin: AP; W; W/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: CRM03
Inventory IDs: WF-A, INQ-19, INQ-20, CRM03
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-020, PBI-023, PBI-033, PBI-065

Acceptance criteria:
- [ ] Durable outbox creates one fixed acknowledgment and one staff notification per inquiry
- [ ] Send/retry idempotently; mail outage preserves inquiry and exposes failure to staff
- [ ] Fallback handles no assigned owner; acknowledgment is distinct from human response
- [ ] AI reply text is never automatically substituted into acknowledgment

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-067 — Approve AI provider, data allowlist and failure behavior

As a staff member handling supporter communication, I need to approve AI provider, data allowlist and failure behavior so that staff save time while controlling outward communication.

Underlying problem: Staff save time while controlling outward communication.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one limited service/calculation/documentation change and its stated validation cases, using already-agreed contracts and shared adapters. New uncertainty is recorded and split before sprint selection.
Category: 11 Email & AI assistance
Origin: AP; W/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: AI01-03; PRD §5
Inventory IDs: BOUND-04, AIA-01, AIA-02, AIA-03, AIA-04, AIA-07
Planning status: Planned (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] Record provider/model, exact allowed fields, monthly request/token cost and retention considerations
- [ ] Exclude beneficiary personal information and unconsented photos; prefer no image input
- [ ] Document human approval states and manual fallback during provider failure
- [ ] Record prompt/version/source IDs and no external send before approval

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-068 — Suggest inquiry triage and record staff overrides

As a staff member handling supporter communication, I need to suggest inquiry triage and record staff overrides so that staff save time while controlling outward communication.

Underlying problem: Staff save time while controlling outward communication.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 11 Email & AI assistance
Origin: AP; W; W/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: AI01
Inventory IDs: AI01, AIA-01, AIA-02, AIA-03, AIA-04, AIA-07
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-067, PBI-020

Acceptance criteria:
- [ ] Suggest type/pillar/value/spam/owner plus rationale using approved inputs
- [ ] Store recommendation/provider/prompt provenance and staff correction with actor/time
- [ ] Manual categorization works on provider timeout; output cannot silently replace staff values
- [ ] Treat inquiry text as untrusted data; unauthorized instructions cannot trigger actions
- [ ] Staff can inspect original inquiry beside suggestions, apply or override each suggested field explicitly, and view saved correction; existing CRM controls are reused rather than silently applying model output

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-069 — Build editable AI reply review and explicit send UI

As a staff member handling supporter communication, I need to build editable AI reply review and explicit send UI so that staff save time while controlling outward communication.

Underlying problem: Staff save time while controlling outward communication.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one limited service/calculation/documentation change and its stated validation cases, using already-agreed contracts and shared adapters. New uncertainty is recorded and split before sprint selection.
Category: 11 Email & AI assistance
Origin: W (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: AI02
Inventory IDs: AI02
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-067, PBI-066

Acceptance criteria:
- [ ] Staff can request/edit draft, inspect original inquiry and approve exact version
- [ ] UI distinguishes draft/approved/sent and requires explicit action before outward send
- [ ] Provider outage leaves manual composer usable and unsaved edits intact
- [ ] Keyboard flow and error messages work

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-070 — Enforce exact approved reply sending

As a staff member handling supporter communication, I need to enforce exact approved reply sending so that staff save time while controlling outward communication.

Underlying problem: Staff save time while controlling outward communication.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 11 Email & AI assistance
Origin: AP; W; W/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: AI02/03
Inventory IDs: BOUND-04, WF-A, AI02, AIA-01, AIA-02, AIA-03, AIA-04, AIA-07
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-067, PBI-069, PBI-043

Acceptance criteria:
- [ ] Staff-only send endpoint requires human approval of exact saved draft version and authorized recipient
- [ ] Editing after approval invalidates approval; repeated send request uses outbox idempotency
- [ ] Store sender/approver/time/provider-message reference and delivery state without sensitive logs
- [ ] Provider error retains approved editable draft/manual reply path; no auto-send from generation

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-071 — Freeze and label at least 30 realistic evaluation inquiries

As a staff member handling supporter communication, I need to freeze and label at least 30 realistic evaluation inquiries so that staff save time while controlling outward communication.

Underlying problem: Staff save time while controlling outward communication.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one limited service/calculation/documentation change and its stated validation cases, using already-agreed contracts and shared adapters. New uncertainty is recorded and split before sprint selection.
Category: 11 Email & AI assistance
Origin: W/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: AI evaluation
Inventory IDs: SM-05, AIA-05
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-067

Acceptance criteria:
- [ ] Prepare >=30 synthetic/realistic examples spanning all types/pillars and ambiguous/spam cases
- [ ] Fix expected labels before model execution and preserve dataset/version
- [ ] Exclude real private contacts and beneficiary information
- [ ] Define accuracy/override metrics and failure taxonomy; 80% is hypothesis not course threshold

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-072 — Execute and report AI accuracy plus outage checks

As a staff member handling supporter communication, I need to execute and report AI accuracy plus outage checks so that staff save time while controlling outward communication.

Underlying problem: Staff save time while controlling outward communication.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one limited service/calculation/documentation change and its stated validation cases, using already-agreed contracts and shared adapters. New uncertainty is recorded and split before sprint selection.
Category: 11 Email & AI assistance
Origin: AP; W/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: AI evaluation
Inventory IDs: SM-05, AIA-05, T-AI
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-068, PBI-070, PBI-071, PBI-142

Acceptance criteria:
- [ ] Run frozen >=30-case set and report actual per-field/class accuracy and override rates
- [ ] Include failures, sample count, provider/prompt version and limits without fabricated results
- [ ] Exercise provider outage and malicious inquiry content; verify manual operations survive
- [ ] Record approval/privacy negative tests and create defect cards

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-142 — Generate source-backed donor update draft

As a staff member handling supporter communication, I need to generate source-backed donor update draft so that staff save time while controlling outward communication.

Underlying problem: Staff save time while controlling outward communication.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 11 Email & AI assistance
Origin: AP; W; W/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: AI03; AIA-01..04
Inventory IDs: BOUND-04, AI03, AIA-01, AIA-02, AIA-03, AIA-04, AIA-07
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-043, PBI-067

Acceptance criteria:
- [ ] Select reporting period and use only currently approved entries/stories and permitted consented text
- [ ] Every generated numerical figure links to supporting entry IDs and calculation/period
- [ ] Missing source or withdrawn content blocks verified claim; provider failure preserves manual draft
- [ ] Save provider/model/prompt/source provenance and exact human approval state; generation never sends externally

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-176 — Review donor-update draft with period and source links

As a staff member handling supporter communication, I need to generate source-backed donor update draft so that staff save time while controlling outward communication.

Underlying problem: Staff save time while controlling outward communication.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers this bounded increment using the linked shared schema, adapter and UI controls, including the listed validation and failure checks. Custom adapters or additional formats require separate estimates.
Category: 11 Email & AI assistance
Origin: AP; W; W/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: AI03; AIA-01..04
Inventory IDs: AIP-03, AI03, AIA-01
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-142, PBI-061

Acceptance criteria:
- [ ] Staff chooses reporting period and generates or manually edits one saved donor-update draft using existing editor controls
- [ ] Each numerical figure exposes approved source entry/calculation/period link; missing or withdrawn source blocks verified-claim approval
- [ ] Generation/provider failure preserves manual content and useful error; editing approved content invalidates that approval
- [ ] Explicit human approval applies to exact saved version; nothing automatically sends outside SR&C and export/send remains separate from generation

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

## 12 University workflow

### PBI-073 — Define university rubric, access and milestone rules

As a university applicant or reviewer, I need to define university rubric, access and milestone rules so that project selection and milestone accountability remain auditable.

Underlying problem: Project selection and milestone accountability remain auditable.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes is a timebox for one documented decision/contract and evidence review. Missing external answers become owned open questions; this estimate does not promise client response or implementation.
Category: 12 University workflow
Origin: AP; PR; W; W/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: UNI01; PRD §5
Inventory IDs: BOUND-01, UNI01, UNI01a, UNI01b, UNI-Q, Q-§16, NEXT-23, ST-OPEN
Planning status: Decision needed (not implemented or accepted).
Dependencies: PBI-001

Acceptance criteria:
- [ ] Record implement/simplify/defer and reasons without treating inquiry-only flow as full university workflow
- [ ] If retained define applicant/reviewer access, rubric criteria/scales, ties, currency and approval authority
- [ ] Define rejection/missed-milestone/report/funding-release states
- [ ] Record no actual payment integration unless separately authorized

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-074 — List university opportunities and application form

As a university applicant or reviewer, I need to list university opportunities and application form so that project selection and milestone accountability remain auditable.

Underlying problem: Project selection and milestone accountability remain auditable.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers a bounded form/control or registered-component increment using shared styling, validation and service adapters. Save/reload, keyboard and permission/failure checks are included; new underlying APIs are linked separately.
Category: 12 University workflow
Origin: W; W/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: UNI01
Inventory IDs: USR-03, WF-D, UNI01
Planning status: Conditional wishlist (not implemented or accepted).
Dependencies: PBI-073, PBI-020, PBI-173

Acceptance criteria:
- [ ] Approved open problems show purpose, status and requirements
- [ ] Applicant submits required proposal/contact/consent linked to opportunity and receives durable receipt
- [ ] Closed opportunity rejects new application clearly; invalid form preserves input
- [ ] Applicant cannot read other applicants private proposals

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-075 — Persist application rubric scores and review decision

As a university applicant or reviewer, I need to persist application rubric scores and review decision so that project selection and milestone accountability remain auditable.

Underlying problem: Project selection and milestone accountability remain auditable.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 12 University workflow
Origin: AP; W (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: UNI01
Inventory IDs: WF-D, UNI01, UNI01c
Planning status: Conditional wishlist (not implemented or accepted).
Dependencies: PBI-170, PBI-038, PBI-039

Acceptance criteria:
- [ ] Store criteria/version/score/reviewer/comments linked to application
- [ ] Server enforces reviewer scope and valid score ranges; unauthorized edits denied
- [ ] Approval/rejection has actor/time/history and applicant-safe status
- [ ] Two concurrent reviews do not silently overwrite each other

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-076 — Track milestone reports and approved funding releases

As a university applicant or reviewer, I need to track milestone reports and approved funding releases so that project selection and milestone accountability remain auditable.

Underlying problem: Project selection and milestone accountability remain auditable.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 12 University workflow
Origin: AP; W (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: UNI01
Inventory IDs: BOUND-01, WF-D, UNI01, UNI01c
Planning status: Conditional wishlist (not implemented or accepted).
Dependencies: PBI-075, PBI-171, PBI-039

Acceptance criteria:
- [ ] Approved team has milestones/due conditions and persisted progress reports
- [ ] Staff authorizes release only after required report/approval and within currency/balance rules
- [ ] Release is tracked with reference/actor/time, never presented as executed bank transfer
- [ ] Missed/rejected/replayed release cases preserve history and prevent duplicates

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-077 — Build university scoring and milestone staff screens

As a university applicant or reviewer, I need to build university scoring and milestone staff screens so that project selection and milestone accountability remain auditable.

Underlying problem: Project selection and milestone accountability remain auditable.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers a bounded form/control or registered-component increment using shared styling, validation and service adapters. Save/reload, keyboard and permission/failure checks are included; new underlying APIs are linked separately.
Category: 12 University workflow
Origin: W (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: UNI01
Inventory IDs: WF-D, UNI01
Planning status: Conditional wishlist (not implemented or accepted).
Dependencies: PBI-074, PBI-075, PBI-076

Acceptance criteria:
- [ ] Authorized reviewer can score against stored rubric and see decision history
- [ ] Milestone reports and release state are visible with valid controls only
- [ ] Loading/empty/error/rejected/missed-milestone states are clear
- [ ] Recorded demo links to actual rows; inquiry-only alternative is labeled honestly

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-170 — Migrate university opportunities, applications and rubric schema

As a university applicant or reviewer, I need to persist application rubric scores and review decision so that project selection and milestone accountability remain auditable.

Underlying problem: Project selection and milestone accountability remain auditable.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one bounded data-design/migration artifact, synthetic examples and constraint/source reconciliation. Existing domain decisions and linked prior normalization steps are prerequisites.
Category: 12 University workflow
Origin: AP; W (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: UNI01
Inventory IDs: UNI01, UNI01c
Planning status: Conditional wishlist (not implemented or accepted).
Dependencies: PBI-073, PBI-031

Acceptance criteria:
- [ ] Create Opportunity/Application/RubricCriterion/ApplicationScore with keys, required fields, rubric version, score ranges, reviewer and concurrency version
- [ ] Synthetic fixtures include open/closed opportunity and pending/rejected application; no private applicant data
- [ ] ERD, normalization tab and create/populate SQL reflect fields/cardinality/optionality
- [ ] Foreign-key, duplicate-score policy and invalid-range constraint attempts fail predictably

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-171 — Migrate milestone, progress-report and funding-release schema

As a university applicant or reviewer, I need to track milestone reports and approved funding releases so that project selection and milestone accountability remain auditable.

Underlying problem: Project selection and milestone accountability remain auditable.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one bounded data-design/migration artifact, synthetic examples and constraint/source reconciliation. Existing domain decisions and linked prior normalization steps are prerequisites.
Category: 12 University workflow
Origin: AP; W (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: UNI01
Inventory IDs: UNI01, UNI01c
Planning status: Conditional wishlist (not implemented or accepted).
Dependencies: PBI-170

Acceptance criteria:
- [ ] Create Milestone/ProgressReport/FundingRelease linked to approved application and stored currency/amount/state/reference/actor/time
- [ ] Unique release/idempotency constraints prevent repeat authorized release; reject invalid milestone/application relationships
- [ ] ERD/normalization/create-populate SQL remain consistent with synthetic missed/rejected/completed milestone fixtures
- [ ] Store release approval/tracking only; no integration executes bank transfers

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-173 — Accept private university applications and serve open opportunities

As a university applicant or reviewer, I need to persist application rubric scores and review decision so that project selection and milestone accountability remain auditable.

Underlying problem: Project selection and milestone accountability remain auditable.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers this bounded increment using the linked shared schema, adapter and UI controls, including the listed validation and failure checks. Custom adapters or additional formats require separate estimates.
Category: 12 University workflow
Origin: AP; W (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: UNI01
Inventory IDs: UNI01, UNI01a, UNI01b, UNI01c, UNI-Q
Planning status: Conditional wishlist (not implemented or accepted).
Dependencies: PBI-073, PBI-170, PBI-020, PBI-038, PBI-039

Acceptance criteria:
- [ ] Public projection returns approved open opportunity fields only; staff can maintain opportunity status through existing catalog controls
- [ ] Submit endpoint validates agreed application/proposal/contact/consent fields and links application to opportunity plus CRM contact without changing original inquiry enum
- [ ] Closed or missing opportunity rejects submission; idempotent retry returns original application receipt and does not duplicate rows
- [ ] Apply agreed applicant access/status mechanism from scope decision; applicant cannot enumerate or read another team proposal; private attachments remain protected

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

## 13 AWS & runtime

### PBI-078 — Design actual VPC, subnet and egress plan

As an operator maintaining the deployed system, I need to design actual VPC, subnet and egress plan so that the application is deployable, recoverable and maintainable.

Underlying problem: The application is deployable, recoverable and maintainable.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers the stated AWS configuration/evidence step using agreed account, network plan and maintained service tooling. Access and linked foundation work are prerequisites; provisioning wait and unfamiliar-platform investigation may require re-estimation.
Category: 13 AWS & runtime
Origin: AP; C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: IS404; PRD §8
Inventory IDs: IS404-02, IS404-10, AWS-01, AWS-02, AWS-08, AWS-12, RISK-01
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-004

Acceptance criteria:
- [ ] Choose non-overlapping CIDR excluding all 10.10.0.0/16 addresses and two AZs
- [ ] Document public/app/DB subnets, route/SG boundaries and NAT/endpoints tradeoff
- [ ] Price egress choice and define bounded scale; avoid claiming one instance provides live multi-AZ redundancy
- [ ] Record intended traffic path and approvals for paid resources

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-079 — Provision VPC, subnets, routes and security groups

As an operator maintaining the deployed system, I need to provision VPC, subnets, routes and security groups so that the application is deployable, recoverable and maintainable.

Underlying problem: The application is deployable, recoverable and maintainable.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the stated AWS configuration/evidence step using agreed account, network plan and maintained service tooling. Access and linked foundation work are prerequisites; provisioning wait and unfamiliar-platform investigation may require re-estimation.
Category: 13 AWS & runtime
Origin: AP; C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: IS404-02/03
Inventory IDs: IS404-02, IS404-03, AWS-01, AWS-02, AWS-08, AWS-12
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-078

Acceptance criteria:
- [ ] Actual subnet IDs/AZs/CIDRs match approved non-overlap plan
- [ ] ALB spans two AZs; app ingress allowed from ALB only; DB 5432 from app SG only
- [ ] Egress supports required external/AWS services with documented route path
- [ ] Capture actual configuration without private credentials

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-080 — Provision private PostgreSQL and runtime database role

As an operator maintaining the deployed system, I need to provision private PostgreSQL and runtime database role so that the application is deployable, recoverable and maintainable.

Underlying problem: The application is deployable, recoverable and maintainable.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the stated AWS configuration/evidence step using agreed account, network plan and maintained service tooling. Access and linked foundation work are prerequisites; provisioning wait and unfamiliar-platform investigation may require re-estimation.
Category: 13 AWS & runtime
Origin: AP; C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: IS404-06; IS402
Inventory IDs: IS404-06, PDF-11, AWS-05, AWS-12
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-079, PBI-031

Acceptance criteria:
- [ ] RDS/Aurora PostgreSQL is private within chosen DB subnet group
- [ ] Separate runtime role grants least privileges; list all roles/grants
- [ ] App connection succeeds via SG; public network cannot connect
- [ ] Apply migration/seed once and verify core read/write without destructive boot seed

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-081 — Resolve database credentials through Secrets Manager

As an operator maintaining the deployed system, I need to resolve database credentials through Secrets Manager so that the application is deployable, recoverable and maintainable.

Underlying problem: The application is deployable, recoverable and maintainable.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers the stated AWS configuration/evidence step using agreed account, network plan and maintained service tooling. Access and linked foundation work are prerequisites; provisioning wait and unfamiliar-platform investigation may require re-estimation.
Category: 13 AWS & runtime
Origin: AP; C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: IS404-07
Inventory IDs: IS404-07, AWS-06, AWS-12
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-080

Acceptance criteria:
- [ ] Store actual DB username/password in Secrets Manager and reference via EB environment properties
- [ ] Use supported platform and narrow instance-role secret permission
- [ ] App receives resolved values; rotation refresh procedure documented
- [ ] Source, build, Saved Configuration and screenshots expose references only

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-082 — Deploy app to load-balanced multi-AZ-capable Beanstalk

As an operator maintaining the deployed system, I need to deploy app to load-balanced multi-AZ-capable Beanstalk so that the application is deployable, recoverable and maintainable.

Underlying problem: The application is deployable, recoverable and maintainable.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the stated AWS configuration/evidence step using agreed account, network plan and maintained service tooling. Access and linked foundation work are prerequisites; provisioning wait and unfamiliar-platform investigation may require re-estimation.
Category: 13 AWS & runtime
Origin: AP; C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: IS404-01/03; IS403
Inventory IDs: IS404-01, IS404-03, IS404-10, AWS-04, AWS-12, AWS-13, T-INFRA
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-079, PBI-080, PBI-081, PBI-157

Acceptance criteria:
- [ ] Build/start/PORT/health commands run for identified merged commit
- [ ] Environment is load balanced and supports >1 AZ when scaled; min 1 allowed with bounded max
- [ ] Real protected/public route can read and update PostgreSQL on live URL
- [ ] Record app/release/migration versions and health evidence

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-083 — Configure custom DNS, valid HTTPS and redirect

As an operator maintaining the deployed system, I need to configure custom DNS, valid HTTPS and redirect so that the application is deployable, recoverable and maintainable.

Underlying problem: The application is deployable, recoverable and maintainable.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers the stated AWS configuration/evidence step using agreed account, network plan and maintained service tooling. Access and linked foundation work are prerequisites; provisioning wait and unfamiliar-platform investigation may require re-estimation.
Category: 13 AWS & runtime
Origin: AP; C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: IS404-04/05
Inventory IDs: IS404-04, IS404-05, AWS-03, AWS-12, T-INFRA
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-082

Acceptance criteria:
- [ ] Team/SR&C hostname resolves to ALB with valid ACM certificate
- [ ] HTTP redirects to HTTPS without loop; HTTPS works on phone/desktop
- [ ] Proxy trust/cookie handling correct; default AWS hostname not submitted as custom DNS
- [ ] Record DNS ownership, renewal and transfer procedure

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-084 — Verify deployed external API and service connectivity

As an operator maintaining the deployed system, I need to verify deployed external API and service connectivity so that the application is deployable, recoverable and maintainable.

Underlying problem: The application is deployable, recoverable and maintainable.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers the stated AWS configuration/evidence step using agreed account, network plan and maintained service tooling. Access and linked foundation work are prerequisites; provisioning wait and unfamiliar-platform investigation may require re-estimation.
Category: 13 AWS & runtime
Origin: AP; C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: IS403-05; PRD §8
Inventory IDs: IS403-05, AWS-12
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-082

Acceptance criteria:
- [ ] App calls at least one external API through actual deployed path and records success/failure
- [ ] Egress allows chosen email/AI/map dependency without broad incoming exposure
- [ ] Timeout/invalid response handled visibly with no private data/log leak
- [ ] Document provider, purpose, inputs, credentials location and quotas

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-085 — Configure operational health checks, logs and alerts

As an operator maintaining the deployed system, I need to configure operational health checks, logs and alerts so that the application is deployable, recoverable and maintainable.

Underlying problem: The application is deployable, recoverable and maintainable.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers the stated AWS configuration/evidence step using agreed account, network plan and maintained service tooling. Access and linked foundation work are prerequisites; provisioning wait and unfamiliar-platform investigation may require re-estimation.
Category: 13 AWS & runtime
Origin: AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PRD §8
Inventory IDs: AWS-09, AWS-12
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-082

Acceptance criteria:
- [ ] Health/readiness reflects dependency status without leaking secrets
- [ ] CloudWatch logs/retention and actionable health alert configured
- [ ] Run failure scenario and follow troubleshooting steps to recover
- [ ] Document budget-alert limits and scale bounds; alert is not hard cost cap

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-086 — Configure daily backups and media recovery policy

As an operator maintaining the deployed system, I need to configure daily backups and media recovery policy so that the application is deployable, recoverable and maintainable.

Underlying problem: The application is deployable, recoverable and maintainable.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers the stated AWS configuration/evidence step using agreed account, network plan and maintained service tooling. Access and linked foundation work are prerequisites; provisioning wait and unfamiliar-platform investigation may require re-estimation.
Category: 13 AWS & runtime
Origin: AP; W/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PRD §§6,8
Inventory IDs: AWS-09, AWS-12, SM-06, NFR-BAK-01, T-RECOV
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-080, PBI-088

Acceptance criteria:
- [ ] Automated daily DB backups with retention/window verified
- [ ] Private media recovery/versioning plan and deletion/consent implications documented
- [ ] Record recovery target assumptions, owner and limits
- [ ] No claim of restore success until separate restore card passes

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-087 — Restore separate database and verify application data

As an operator maintaining the deployed system, I need to restore separate database and verify application data so that the application is deployable, recoverable and maintainable.

Underlying problem: The application is deployable, recoverable and maintainable.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the stated AWS configuration/evidence step using agreed account, network plan and maintained service tooling. Access and linked foundation work are prerequisites; provisioning wait and unfamiliar-platform investigation may require re-estimation.
Category: 13 AWS & runtime
Origin: AP; W/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: SM-06; PRD §14
Inventory IDs: AWS-09, AWS-12, SM-06, NFR-BAK-01, T-RECOV
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-086

Acceptance criteria:
- [ ] Restore chosen backup into separate safe DB and record backup/restore IDs and duration
- [ ] Compare representative row counts/FKs/CRM/approved metrics with source snapshot
- [ ] Connect test app and verify representative media references and read/write
- [ ] Document actual recovery limits and cost; never overwrite live DB for proof

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-088 — Configure private durable media storage and access

As an operator maintaining the deployed system, I need to configure private durable media storage and access so that the application is deployable, recoverable and maintainable.

Underlying problem: The application is deployable, recoverable and maintainable.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers the stated AWS configuration/evidence step using agreed account, network plan and maintained service tooling. Access and linked foundation work are prerequisites; provisioning wait and unfamiliar-platform investigation may require re-estimation.
Category: 13 AWS & runtime
Origin: AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PRD §§6,8; CONS01
Inventory IDs: AWS-07, AWS-12
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-079

Acceptance criteria:
- [ ] S3/object storage denies anonymous raw objects and separates approved derivatives
- [ ] App instances share durable media beyond restarts/deploys
- [ ] Owner/role/consent checks gate upload/read; cached public access is revocable
- [ ] Verify direct unauthorized read and public withdrawal path

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-089 — Demonstrate release rollback with schema compatibility

As an operator maintaining the deployed system, I need to demonstrate release rollback with schema compatibility so that the application is deployable, recoverable and maintainable.

Underlying problem: The application is deployable, recoverable and maintainable.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers the stated AWS configuration/evidence step using agreed account, network plan and maintained service tooling. Access and linked foundation work are prerequisites; provisioning wait and unfamiliar-platform investigation may require re-estimation.
Category: 13 AWS & runtime
Origin: AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PRD §§8,14
Inventory IDs: AWS-09, AWS-12, T-RECOV
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-082, PBI-087

Acceptance criteria:
- [ ] Record last-good commit/build/config/migration and reversible deployment steps
- [ ] Deploy prior compatible app release in safe environment and verify health/core flow
- [ ] Document nonreversible migrations and backup prerequisites
- [ ] Rollback preserves user uploads and current consent withdrawals

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-090 — Estimate monthly total service costs and ownership

As an operator maintaining the deployed system, I need to estimate monthly total service costs and ownership so that the application is deployable, recoverable and maintainable.

Underlying problem: The application is deployable, recoverable and maintainable.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers the stated AWS configuration/evidence step using agreed account, network plan and maintained service tooling. Access and linked foundation work are prerequisites; provisioning wait and unfamiliar-platform investigation may require re-estimation.
Category: 13 AWS & runtime
Origin: AP; C; C/AP; W (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PRD §9; PDF-12
Inventory IDs: PDF-12, COST-03, COST-04, COST-05, RISK-01
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-078, PBI-064, PBI-067

Acceptance criteria:
- [ ] Official dated pricing/calc covers EC2/EBS, ALB/IPv4, DB, NAT/endpoints, S3/transfer, secrets/logs, DNS/domain, email/auth/maps, AI
- [ ] Low/high USD range uses stated region, traffic/storage, capacity and retention assumptions
- [ ] Free-tier/credits separate; compare total to client budget or explicit unknown
- [ ] Assign renewals/maintenance and SR&C account/domain transfer

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-091 — Capture exact AWS configuration and command evidence

As an operator maintaining the deployed system, I need to capture exact AWS configuration and command evidence so that the application is deployable, recoverable and maintainable.

Underlying problem: The application is deployable, recoverable and maintainable.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers the stated AWS configuration/evidence step using agreed account, network plan and maintained service tooling. Access and linked foundation work are prerequisites; provisioning wait and unfamiliar-platform investigation may require re-estimation.
Category: 13 AWS & runtime
Origin: AP; C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: IS404-12/13; PDF-01..05,08,09
Inventory IDs: IS404-02, IS404-08, IS404-12, IS404-13, PDF-01, PDF-02, PDF-03, PDF-04, PDF-05, AWS-12, T-INFRA
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-083, PBI-088

Acceptance criteria:
- [ ] Run both exact PRD §8 CloudShell queries using actual VPC_ID; retain complete describe-subnets table and describe-vpcs JSON
- [ ] Export full Beanstalk Saved Configuration with secret references, never resolved values
- [ ] Capture DB list with identifier/status/role/engine/Region-AZ and verified merged feature-branch PR URL
- [ ] Label capture environment/date/commit and check each artifact opens

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-092 — Compile infrastructure handoff PDF

As an operator maintaining the deployed system, I need to compile infrastructure handoff PDF so that the application is deployable, recoverable and maintainable.

Underlying problem: The application is deployable, recoverable and maintainable.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers the stated AWS configuration/evidence step using agreed account, network plan and maintained service tooling. Access and linked foundation work are prerequisites; provisioning wait and unfamiliar-platform investigation may require re-estimation.
Category: 13 AWS & runtime
Origin: C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PDF-01..12; HG-03
Inventory IDs: IS404-09, PDF-01, PDF-02, PDF-03, PDF-04, PDF-05, PDF-06, PDF-07, PDF-08, PDF-09, PDF-10, PDF-11, PDF-12, SUB-05
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-085, PBI-087, PBI-089, PBI-090, PBI-091, PBI-143

Acceptance criteria:
- [ ] PDF contains custom HTTPS URL/full saved config/two full command outputs/DB screenshot/merged feature PR
- [ ] Add 2-4 trust sentences and separate security/reliability/scalability lists using actual features
- [ ] Include actual diagram/traffic explanation, health troubleshooting and every DB role/grant
- [ ] Include total monthly low/high cost assumptions; reviewer checks every required item opens/readable

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-093 — Author optional foundational VPC CloudFormation

As an operator maintaining the deployed system, I need to optional foundational VPC CloudFormation so that the application is deployable, recoverable and maintainable.

Underlying problem: The application is deployable, recoverable and maintainable.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes to encode the already-designed foundational network and perform static validation/review using maintained AWS tooling. Applied recreation is separately estimated.
Category: 13 AWS & runtime
Origin: C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: IS404-11
Inventory IDs: IS404-11
Planning status: Optional extra credit (not implemented or accepted).
Dependencies: PBI-079

Acceptance criteria:
- [ ] Template declares implemented VPC/subnets/SG/routes/NAT/IGW with documented parameters and least-privilege boundaries
- [ ] Template preserves non-overlap and two-AZ plan and excludes DB/EB-generated components only as allowed by source
- [ ] Static validation and review record actual findings; recreation proof belongs to PBI-177
- [ ] Do only after required work; record cost/teardown assumptions and no claim of deployed recreation from file alone

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-143 — Diagram actual deployment and public-to-database traffic

As an operator maintaining the deployed system, I need to diagram actual deployment and public-to-database traffic so that the application is deployable, recoverable and maintainable.

Underlying problem: The application is deployable, recoverable and maintainable.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers the stated AWS configuration/evidence step using agreed account, network plan and maintained service tooling. Access and linked foundation work are prerequisites; provisioning wait and unfamiliar-platform investigation may require re-estimation.
Category: 13 AWS & runtime
Origin: AP; C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PDF-08/09; AWS-10/11
Inventory IDs: DL-03, PDF-08, PDF-09, AWS-10, AWS-11, FJ-TUE
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-082, PBI-083, PBI-088

Acceptance criteria:
- [ ] Diagram actual internet/DNS/VPC boundary/two AZs/subnets/ALB/EB EC2 capacity and private PostgreSQL
- [ ] Show S3/secrets/logging/egress and directions where used; actual IDs/config drive diagram
- [ ] Explain HTTPS request/session-role/DB/media flow with no browser DB credentials
- [ ] Clearly distinguish min-one multi-AZ-capable scaling from simultaneous redundant instances

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-177 — Validate and recreate optional VPC template foundation

As an operator maintaining the deployed system, I need to optional foundational VPC CloudFormation so that the application is deployable, recoverable and maintainable.

Underlying problem: The application is deployable, recoverable and maintainable.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers this bounded increment using the linked shared schema, adapter and UI controls, including the listed validation and failure checks. Custom adapters or additional formats require separate estimates.
Category: 13 AWS & runtime
Origin: C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: IS404-11
Inventory IDs: IS404-11
Planning status: Optional extra credit (not implemented or accepted).
Dependencies: PBI-093

Acceptance criteria:
- [ ] Validate completed foundational VPC template and deploy only into approved safe environment/account with recorded parameters
- [ ] Compare recreated subnets/AZs/CIDRs/routes/IGW/NAT/SGs with intended foundation and capture stack outputs/events
- [ ] Document permission/cost/prerequisite and teardown instructions without deleting unrelated resources
- [ ] If deployment not executed mark validation-only and do not claim extra-credit proof; DB and EB-created resources may be excluded per source

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

## 14 Added editor capabilities

### PBI-094 — Choose bounded section editor approach

As a nontechnical site editor, I need to choose bounded section editor approach so that staff can assemble approved layouts while protected data stays accurate.

Underlying problem: Staff can assemble approved layouts while protected data stays accurate.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes is a timebox for one documented decision/contract and evidence review. Missing external answers become owned open questions; this estimate does not promise client response or implementation.
Category: 14 Added editor capabilities
Origin: AP; DI; PR; W/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PRD §22; ED-SPIKE
Inventory IDs: Q-§16, ED-01, ED-SPIKE, ED-OPEN, NEXT-23, ST-OPEN
Planning status: Decision needed (not implemented or accepted).
Dependencies: PBI-064

Acceptance criteria:
- [ ] Compare custom editor vs embedded candidate using Hero/Story spike scope
- [ ] Record keyboard, public/editor bundle, validation, save/publish and migration findings
- [ ] Select first-release components and explicitly defer freeform CSS/JS/multiplayer/plugins
- [ ] Do not add dependency or claim full builder through planning alone

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-095 — Register typed sections and validate page layouts

As a nontechnical site editor, I need to register typed sections and validate page layouts so that staff can assemble approved layouts while protected data stays accurate.

Underlying problem: Staff can assemble approved layouts while protected data stays accurate.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers a bounded form/control or registered-component increment using shared styling, validation and service adapters. Save/reload, keyboard and permission/failure checks are included; new underlying APIs are linked separately.
Category: 14 Added editor capabilities
Origin: AP; C/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: ED-ARCH; COMP-01
Inventory IDs: IS402-07, ED-03, ED-ARCH
Planning status: Conditional addition (not implemented or accepted).
Dependencies: PBI-060, PBI-094

Acceptance criteria:
- [ ] Registry defines stable IDs/type/schema/defaults/fields/variants and reference validation
- [ ] Reject unknown/unsafe executable content; store layout separately from normalized business records
- [ ] Public renders published data with same renderer as private preview
- [ ] Impact/financial/consent records are referenced and cannot be overridden

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-096 — Add accessible section add/reorder/duplicate/hide/remove

As a nontechnical site editor, I need to add accessible section add/reorder/duplicate/hide/remove so that staff can assemble approved layouts while protected data stays accurate.

Underlying problem: Staff can assemble approved layouts while protected data stays accurate.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers a bounded form/control or registered-component increment using shared styling, validation and service adapters. Save/reload, keyboard and permission/failure checks are included; new underlying APIs are linked separately.
Category: 14 Added editor capabilities
Origin: AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: ED-02/03
Inventory IDs: ED-02, ED-03, COMP-02, ED-A11Y
Planning status: Conditional addition (not implemented or accepted).
Dependencies: PBI-095, PBI-061

Acceptance criteria:
- [ ] Staff assembles registered sections and creates template page without programming
- [ ] Move up/down works by keyboard with announcement/focus and same result as drag
- [ ] Protected header/footer/privacy/contact cannot be removed
- [ ] Save/reload/publish preserves order and hidden state; invalid schema is actionable

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-097 — Edit approved design variants and global settings

As a nontechnical site editor, I need to edit approved design variants and global settings so that staff can assemble approved layouts while protected data stays accurate.

Underlying problem: Staff can assemble approved layouts while protected data stays accurate.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers a bounded form/control or registered-component increment using shared styling, validation and service adapters. Save/reload, keyboard and permission/failure checks are included; new underlying APIs are linked separately.
Category: 14 Added editor capabilities
Origin: AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: ED-03; ED-A11Y
Inventory IDs: ED-03, ED-A11Y
Planning status: Conditional addition (not implemented or accepted).
Dependencies: PBI-096

Acceptance criteria:
- [ ] Controls expose approved theme/spacing/alignment/image ratios and crop/focal point
- [ ] Global nav/footer/contact/social preview site-wide effect before publication
- [ ] Unsafe contrast and missing alt/invalid link block or clearly flag publish
- [ ] Mobile/desktop/reduced-motion/long-text/missing-image variants are checked

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-098 — Select next component-catalog scope

As a nontechnical site editor, I need to select next component-catalog scope so that staff can assemble approved layouts while protected data stays accurate.

Underlying problem: Staff can assemble approved layouts while protected data stays accurate.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 2 points — 30 minutes
Reason: 30 minutes is a timebox for one documented decision/contract and evidence review. Missing external answers become owned open questions; this estimate does not promise client response or implementation.
Category: 14 Added editor capabilities
Origin: AP; DI; PR (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: COMP-01
Inventory IDs: ED-01, COMP-01, ED-OPEN
Planning status: Decision needed (not implemented or accepted).
Dependencies: PBI-095

Acceptance criteria:
- [ ] Enumerate Hero/Story/Gallery/Impact/Funding/Programs/Quote/Partner/Accountability/FAQ/CTA/Rich text and mark selected/deferred with reason
- [ ] Retain each component protected-data, consent and accessibility rule
- [ ] Selected component gets bounded implementation card, owner and estimate before selection
- [ ] Record freeform/nested canvas/CSS-JS/plugins/multiplayer as separately deferred projects

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-145 — Render gallery and story/quote sections

As a nontechnical site editor, I need to render gallery and story/quote sections so that staff can assemble approved layouts while protected data stays accurate.

Underlying problem: Staff can assemble approved layouts while protected data stays accurate.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers a bounded form/control or registered-component increment using shared styling, validation and service adapters. Save/reload, keyboard and permission/failure checks are included; new underlying APIs are linked separately.
Category: 14 Added editor capabilities
Origin: AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: COMP-01; ED-02/03
Inventory IDs: COMP-01
Planning status: Conditional addition (not implemented or accepted).
Dependencies: PBI-095, PBI-098

Acceptance criteria:
- [ ] Gallery order/caption/alt is staff-editable over approved assets
- [ ] Story/quote uses verified text/attribution and per-person consent; no invented testimonial
- [ ] Keyboard image navigation and missing-image fallback work
- [ ] Withdrawn asset/source disappears despite old revision

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-146 — Render program and partner sections

As a nontechnical site editor, I need to render program and partner sections so that staff can assemble approved layouts while protected data stays accurate.

Underlying problem: Staff can assemble approved layouts while protected data stays accurate.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers a bounded form/control or registered-component increment using shared styling, validation and service adapters. Save/reload, keyboard and permission/failure checks are included; new underlying APIs are linked separately.
Category: 14 Added editor capabilities
Origin: AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: COMP-01; ED-02/03
Inventory IDs: COMP-01
Planning status: Conditional addition (not implemented or accepted).
Dependencies: PBI-095, PBI-098

Acceptance criteria:
- [ ] Programs select approved pillar/business/mentorship records with honest concept/pilot/active state
- [ ] Partners select verified relationships/logo permissions, never prospects
- [ ] Keyboard links and empty/missing-logo states work
- [ ] Public projection excludes private program or partner contact fields

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-147 — Render FAQ and sanitized rich-text sections

As a nontechnical site editor, I need to render FAQ and sanitized rich-text sections so that staff can assemble approved layouts while protected data stays accurate.

Underlying problem: Staff can assemble approved layouts while protected data stays accurate.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers a bounded form/control or registered-component increment using shared styling, validation and service adapters. Save/reload, keyboard and permission/failure checks are included; new underlying APIs are linked separately.
Category: 14 Added editor capabilities
Origin: AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: COMP-01; ED-02/03
Inventory IDs: COMP-01
Planning status: Conditional addition (not implemented or accepted).
Dependencies: PBI-095, PBI-098

Acceptance criteria:
- [ ] FAQ disclosure works by keyboard with announced expanded state
- [ ] Rich text permits semantic headings/lists/links and strips scripts/event handlers/unsafe URLs
- [ ] Long text and zoom/reflow preserve reading order
- [ ] Save/public renderer use same sanitized schema

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-148 — Render protected impact, accountability and inquiry sections

As a nontechnical site editor, I need to render protected impact, accountability and inquiry sections so that staff can assemble approved layouts while protected data stays accurate.

Underlying problem: Staff can assemble approved layouts while protected data stays accurate.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers a bounded form/control or registered-component increment using shared styling, validation and service adapters. Save/reload, keyboard and permission/failure checks are included; new underlying APIs are linked separately.
Category: 14 Added editor capabilities
Origin: AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: COMP-01; ED-02/03
Inventory IDs: COMP-01
Planning status: Conditional addition (not implemented or accepted).
Dependencies: PBI-095, PBI-098

Acceptance criteria:
- [ ] Impact blocks select approved metric rather than type over figure/definition/date
- [ ] Funding block references approved cost model and labels projected/funded/delivered
- [ ] Accountability selects approved report links; CTA selects valid audience/inquiry route
- [ ] Expired cost/withdrawn media/private source cannot render verified claim

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

## 15 Mentorship addition

### PBI-099 — Define mentorship pilot, consent and release boundaries

As a program participant or authorized coordinator, I need to define mentorship pilot, consent and release boundaries so that interest and candidate sharing remain consented and honest.

Underlying problem: Interest and candidate sharing remain consented and honest.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes is a timebox for one documented decision/contract and evidence review. Missing external answers become owned open questions; this estimate does not promise client response or implementation.
Category: 15 Mentorship addition
Origin: AP; DI; DI/AP; PR; W/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: MENT-01/09/10/SB; FUNDM-02
Inventory IDs: Q-§16, MENT-01, MENT-09, MENT-10, MENT-SB, FUNDM-02, NEXT-23, ST-OPEN
Planning status: Decision needed (not implemented or accepted).
Dependencies: PBI-001

Acceptance criteria:
- [ ] Record pilot geography, before/after travel, skills, eligibility/age/language, employer verification and local delivery owner
- [ ] Keep 10 learners/2 mentors/6 jobs/9-vs-50 as suggested scenarios not commitments
- [ ] Record funding-route research questions and pause/stop criteria, no assumed partnerships
- [ ] Select demo scope or defer with rationale; LMS/payroll/auto-hiring need separate authorization

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-100 — Gate mentorship page and intake with admin setting

As a program participant or authorized coordinator, I need to gate mentorship page and intake with admin setting so that interest and candidate sharing remain consented and honest.

Underlying problem: Interest and candidate sharing remain consented and honest.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one limited service/calculation/documentation change and its stated validation cases, using already-agreed contracts and shared adapters. New uncertainty is recorded and split before sprint selection.
Category: 15 Mentorship addition
Origin: AP; DI (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: MENT-02/03/04
Inventory IDs: MENT-02, MENT-03, MENT-04
Planning status: Conditional addition (not implemented or accepted).
Dependencies: PBI-099, PBI-038

Acceptance criteria:
- [ ] Admin-only audited toggle persists setting
- [ ] Off blocks public page and intake endpoint as well as nav; staff retain existing records
- [ ] Editor/viewer direct toggle fails
- [ ] Concept/pilot/active label and no guaranteed jobs on public page

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-101 — Capture learner, mentor and employer interest in CRM

As a program participant or authorized coordinator, I need to capture learner, mentor and employer interest in CRM so that interest and candidate sharing remain consented and honest.

Underlying problem: Interest and candidate sharing remain consented and honest.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one limited service/calculation/documentation change and its stated validation cases, using already-agreed contracts and shared adapters. New uncertainty is recorded and split before sprint selection.
Category: 15 Mentorship addition
Origin: AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: MENT-05/08/09
Inventory IDs: MENT-05, MENT-08
Planning status: Conditional addition (not implemented or accepted).
Dependencies: PBI-100, PBI-021, PBI-178

Acceptance criteria:
- [ ] Distinct consented forms preserve source/type/status and required training/skill need
- [ ] Use existing CRM persistence and staff workflow; no public candidate directory
- [ ] Honest opportunity status, low-bandwidth design and local/offline enrollment option documented
- [ ] Toggle off prevents submission and existing private records remain
- [ ] Use explicit mentorship subtype/extension under the agreed intake contract; do not silently replace the six original inquiry types or lose donor/university conditional fields

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-102 — Review candidate sharing and paid-work measurement

As a program participant or authorized coordinator, I need to review candidate sharing and paid-work measurement so that interest and candidate sharing remain consented and honest.

Underlying problem: Interest and candidate sharing remain consented and honest.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one limited service/calculation/documentation change and its stated validation cases, using already-agreed contracts and shared adapters. New uncertainty is recorded and split before sprint selection.
Category: 15 Mentorship addition
Origin: AP; DI/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: MENT-06/07/11/12
Inventory IDs: MENT-06, MENT-07, MENT-11, MENT-12
Planning status: Conditional addition (not implemented or accepted).
Dependencies: PBI-099

Acceptance criteria:
- [ ] Staff sharing needs participant consent plus verified employer and records actor/time
- [ ] Profiles/contact/precise home locations never public by default; no automated hiring
- [ ] Define paid local headcount/hours/FTE/wages/retention separate from placements/new positions/volunteers
- [ ] Deduplicate person/roles; 9-vs-50 remains labeled illustration with common timeframe/funding

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-178 — Persist consented mentorship-interest subtypes through CRM intake

As a program participant or authorized coordinator, I need to capture learner, mentor and employer interest in CRM so that interest and candidate sharing remain consented and honest.

Underlying problem: Interest and candidate sharing remain consented and honest.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers this bounded increment using the linked shared schema, adapter and UI controls, including the listed validation and failure checks. Custom adapters or additional formats require separate estimates.
Category: 15 Mentorship addition
Origin: AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: MENT-05/08/09
Inventory IDs: MENT-05, MENT-08
Planning status: Conditional addition (not implemented or accepted).
Dependencies: PBI-100, PBI-020, PBI-038

Acceptance criteria:
- [ ] Extend agreed intake contract with learner/mentor/employer interest subtype while preserving six original inquiry types and their conditional fields
- [ ] Server validates consent/source/skill-or-training need and stores subtype linked to CRM contact/inquiry; retries deduplicate operation not separate genuine inquiries
- [ ] Admin toggle off rejects intake through direct endpoint; unauthorized reads never expose candidate contact/home location
- [ ] Record synthetic success/invalid/retry/toggle-off cases and actor/time where staff changes the interest record

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

## 16 Funding & dashboards addition

### PBI-103 — Approve financial data model and unit-cost scope

As an authorized finance staff member, I need to approve financial data model and unit-cost scope so that approved finances and scenarios remain traceable and private.

Underlying problem: Money and impact are explained without unsupported promises.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes is a timebox for one documented decision/contract and evidence review. Missing external answers become owned open questions; this estimate does not promise client response or implementation.
Category: 16 Funding & dashboards addition
Origin: AP; BG; DI; PR; W/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: D2I-01..08; DASH-01/02
Inventory IDs: Q-§16, D2I-01, D2I-02, D2I-03, D2I-SB, NEXT-23, ST-OPEN
Planning status: Decision needed (not implemented or accepted).
Dependencies: PBI-001, PBI-002

Acceptance criteria:
- [ ] Define receipts/transfers/allocations/expenses/delivery/outcomes and private/public boundaries
- [ ] Define actual transaction FX direction/date/fees; allocation is not expense and transfer not new donation
- [ ] Require cost source/date/location/currency/quantity/validity/scope/co-funding and admin approval
- [ ] Select one education and one mentor unit for validation before promises; no real ledger supplied

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-104 — Migrate receipt, transfer and allocation relations

As an authorized finance staff member, I need to migrate receipt, transfer and allocation relations so that approved finances and scenarios remain traceable and private.

Underlying problem: Money and impact are explained without unsupported promises.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers one bounded data-design/migration artifact, synthetic examples and constraint/source reconciliation. Existing domain decisions and linked prior normalization steps are prerequisites.
Category: 16 Funding & dashboards addition
Origin: AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: D2I-04/08
Inventory IDs: D2I-04, D2I-08
Planning status: Conditional addition (not implemented or accepted).
Dependencies: PBI-103, PBI-031

Acceptance criteria:
- [ ] Schema stores source/date/gross-currency/restrictions/campaign/external reference and anonymity preference
- [ ] Transfers store actual sent/received amounts/FX/fees/net and account references
- [ ] Allocation tracks purpose/program/approved restricted/unrestricted availability
- [ ] Foreign keys/check/unique constraints preserve currency, external-reference uniqueness and traceable adjustment links; SQL/ERD/normalization agree. Mutation/import UI and APIs are separate PBIs.

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-105 — Migrate expense, approved delivery and outcome relations

As an authorized finance staff member, I need to migrate expense, approved delivery and outcome relations so that approved finances and scenarios remain traceable and private.

Underlying problem: Money and impact are explained without unsupported promises.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers one bounded data-design/migration artifact, synthetic examples and constraint/source reconciliation. Existing domain decisions and linked prior normalization steps are prerequisites.
Category: 16 Funding & dashboards addition
Origin: AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: D2I-04/08
Inventory IDs: D2I-04, D2I-08
Planning status: Conditional addition (not implemented or accepted).
Dependencies: PBI-104, PBI-044

Acceptance criteria:
- [ ] Expense includes payee/date/amount/currency/category/program/evidence/reviewer/status
- [ ] Link allocated funding to approved delivery and dated outcome evidence using documented pooled rules
- [ ] Missing receipts/evidence flagged; payments never count as proven outcome
- [ ] Schema/fixtures represent refund, co-funding and partial expense without treating payment as outcome; SQL/ERD/normalization agree. Mutation/import UI and APIs are separate PBIs.

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-106 — Approve dated unit costs and reject stale public claims

As an authorized finance staff member, I need to approve dated unit costs and reject stale public claims so that approved finances and scenarios remain traceable and private.

Underlying problem: Money and impact are explained without unsupported promises.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one limited service/calculation/documentation change and its stated validation cases, using already-agreed contracts and shared adapters. New uncertainty is recorded and split before sprint selection.
Category: 16 Funding & dashboards addition
Origin: AP; BG (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: D2I-06/08
Inventory IDs: D2I-02, D2I-03, D2I-06, D2I-08
Planning status: Conditional addition (not implemented or accepted).
Dependencies: PBI-103, PBI-039

Acceptance criteria:
- [ ] Admin approves cost definition with evidence/validity/quantity/co-funding/scope and audit
- [ ] Missing/expired/unapproved costs cannot render as verified conversions
- [ ] School ceiling/977 students/US$10 examples are not treated as real bills or annual support prices
- [ ] Protect invoices/student identities; versioned correction keeps history
- [ ] Versioned create/edit/approve/reject unit-cost API validates every field and admin authority; approval conflict leaves the last approved definition unchanged

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-107 — Calculate separated projected, funded and delivered totals

As an authorized finance staff member, I need to calculate separated projected, funded and delivered totals so that approved finances and scenarios remain traceable and private.

Underlying problem: Money and impact are explained without unsupported promises.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 16 Funding & dashboards addition
Origin: AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: D2I-05/07/08
Inventory IDs: D2I-05, D2I-07, D2I-08, DASH-02, DASH-03, DASH-04
Planning status: Conditional addition (not implemented or accepted).
Dependencies: PBI-104, PBI-105, PBI-106, PBI-165

Acceptance criteria:
- [ ] Return each measure independently with currency/date/definition and no summed projection-plus-delivery
- [ ] Net usable funds deduct fees once and enforce demand/staff/timing/capacity/fixed-cost limits
- [ ] Student gap floors at zero; cost-per-unit uses same-period approved expense/output
- [ ] Mixed-currency/refund/co-funded/expired-cost fixtures reconcile; historical FX never rerated

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-108 — Show donor cost-to-impact explanation and calculator

As an authorized finance staff member or donor, I need to show donor cost-to-impact explanation and calculator so that money and impact are explained without unsupported promises.

Underlying problem: Money and impact are explained without unsupported promises.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one limited service/calculation/documentation change and its stated validation cases, using already-agreed contracts and shared adapters. New uncertainty is recorded and split before sprint selection.
Category: 16 Funding & dashboards addition
Origin: AP; DI (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: D2I-07; PRD §22
Inventory IDs: FUND-PG-01, FUND-PG-02, FUND-PG-03, D2I-01, D2I-05, D2I-07, D2I-SB
Planning status: Conditional addition (not implemented or accepted).
Dependencies: PBI-107

Acceptance criteria:
- [ ] US$10 input displays labeled projected support with approved unit/source/date/scope/fees/capacity
- [ ] Separate cash pledges/funded/delivered with explanatory text and no guaranteed result
- [ ] Missing/stale input disables verified equivalent and explains why
- [ ] Keyboard input, table/text output and privacy-safe links work

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-109 — Calculate monthly actual funding and forecast series

As an authorized finance staff member, I need to calculate monthly actual funding and forecast series so that approved finances and scenarios remain traceable and private.

Underlying problem: Money and impact are explained without unsupported promises.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 16 Funding & dashboards addition
Origin: AP; DI (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: DASH-01/02/04; FUNDM-01
Inventory IDs: DASH-01, DASH-02, DASH-03, DASH-04
Planning status: Conditional addition (not implemented or accepted).
Dependencies: PBI-107, PBI-169

Acceptance criteria:
- [ ] Actual series separates gross/fees/net/restricted and states receipt vs accounting month
- [ ] Forecast uses dated recurring commitments and low/base/high assumptions without converting pledges to cash
- [ ] Selected period/currency and partial-month behavior explicit; actuals do not change when forecast changes
- [ ] Fixtures verify source reconciliation and no double-counted grant drawdowns

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-110 — Build financial and local-jobs dashboards with drill-down

As an authorized finance staff member, I need to build financial and local-jobs dashboards with drill-down so that approved finances and scenarios remain traceable and private.

Underlying problem: Money and impact are explained without unsupported promises.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one limited service/calculation/documentation change and its stated validation cases, using already-agreed contracts and shared adapters. New uncertainty is recorded and split before sprint selection.
Category: 16 Funding & dashboards addition
Origin: AP; DI (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: DASH-01..04
Inventory IDs: NAV-04, DASH-01, DASH-02, DASH-03, DASH-04
Planning status: Conditional addition (not implemented or accepted).
Dependencies: PBI-109, PBI-149, PBI-150, PBI-102, PBI-168

Acceptance criteria:
- [ ] Date/program/pillar filters query approved totals with as-of/currency/rate labels
- [ ] Actual/projected series visually and textually distinct, text/table alternative available
- [ ] Authorized staff drills into sources; public charts expose only approved aggregate
- [ ] Partial month/missing/stale/zero-burn states and duplicate jobs/recipient rules checked

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-149 — Calculate runway and funding gap safely

As an authorized finance staff member, I need to calculate runway and funding gap safely so that approved finances and scenarios remain traceable and private.

Underlying problem: Money and impact are explained without unsupported promises.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one limited service/calculation/documentation change and its stated validation cases, using already-agreed contracts and shared adapters. New uncertainty is recorded and split before sprint selection.
Category: 16 Funding & dashboards addition
Origin: AP; DI (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: FUNDM-01; DASH-02/04
Inventory IDs: FUNDM-01, DASH-01, DASH-02, DASH-03, DASH-04
Planning status: Conditional addition (not implemented or accepted).
Dependencies: PBI-107, PBI-169

Acceptance criteria:
- [ ] Funding gap uses operating cost minus dependable unrestricted funding
- [ ] Runway uses available unrestricted cash over positive net burn including payroll/delivery/access/admin/tech/fundraising/reserve assumptions
- [ ] Burn <=0 states no finite runway; missing inputs and lumpy cash-flow limits explicit
- [ ] Fixture changes restricted balance without increasing payroll runway; avoid double fees/grant drawdowns

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-150 — Calculate affordable roles and retained-placement measures

As an authorized finance staff member, I need to calculate affordable roles and retained-placement measures so that approved finances and scenarios remain traceable and private.

Underlying problem: Money and impact are explained without unsupported promises.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one limited service/calculation/documentation change and its stated validation cases, using already-agreed contracts and shared adapters. New uncertainty is recorded and split before sprint selection.
Category: 16 Funding & dashboards addition
Origin: AP; DI; DI/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: MENT-11; FUNDM-01; DASH-02
Inventory IDs: MENT-06, MENT-07, MENT-11, MENT-12, FUNDM-01, DASH-01, DASH-02, DASH-03, DASH-04
Planning status: Conditional addition (not implemented or accepted).
Dependencies: PBI-102, PBI-107, PBI-169

Acceptance criteria:
- [ ] Affordable roles uses stated horizon/local wage/hours-FTE/employment costs and nonpayroll commitments
- [ ] Report current local paid jobs, existing-vacancy placements, genuinely added positions and projections separately
- [ ] Deduplicate people/roles; exclude volunteer counts and distinguish wage totals from revenue
- [ ] Cost per retained placement uses consistently scoped cohort expense and unique paid workers at defined retention date

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-165 — Maintain financial transactions through protected APIs

As an authorized finance staff member, I need to record and import financial transactions through protected apis so that approved finances and scenarios remain traceable and private.

Underlying problem: Money and impact are explained without unsupported promises.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 16 Funding & dashboards addition
Origin: AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: D2I-04/08
Inventory IDs: D2I-04, D2I-08
Planning status: Conditional addition (not implemented or accepted).
Dependencies: PBI-104, PBI-105, PBI-038, PBI-039

Acceptance criteria:
- [ ] Using migrated relations, authorized finance staff can create/read/update via traceable adjustments for receipts/transfers/allocations/expenses; archived or referenced records are not destructively erased
- [ ] Validate exact amount/currency/date/purpose/restriction/evidence fields; reject invalid references, negative amounts where prohibited and allocation beyond approved available funds
- [ ] Create/read/update through traceable adjustments for the four migrated transaction types; persist source/actor/time/audit and reject concurrent over-allocation. Bulk import is handled by PBI-174
- [ ] Anonymous/viewer/unapproved staff direct calls fail; concurrent balance changes cannot overallocate; no bank or card-payment execution is implied

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-166 — Enter receipts and transfers in staff finance forms

As an authorized finance staff member, I need to enter receipts and transfers in staff finance forms so that approved finances and scenarios remain traceable and private.

Underlying problem: Money and impact are explained without unsupported promises.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers a bounded form/control or registered-component increment using shared styling, validation and service adapters. Save/reload, keyboard and permission/failure checks are included; new underlying APIs are linked separately.
Category: 16 Funding & dashboards addition
Origin: AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: D2I-04/08
Inventory IDs: D2I-04, D2I-08
Planning status: Conditional addition (not implemented or accepted).
Dependencies: PBI-165

Acceptance criteria:
- [ ] Authorized staff opens receipt or transfer form using shared labeled form components; fields match approved API including source/campaign, actual currencies/FX direction/date/fees/net and external reference
- [ ] Save persists through real API and reload; invalid amount/FX/reference errors preserve input and focus error summary
- [ ] Small agreed import file offers preview and row-error feedback; confirmation shows actual committed rows and replay does not duplicate records
- [ ] Private donor/account/evidence details remain staff-only; forms never represent internal transfer as new donation or a completed bank transfer

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-167 — Enter allocations and expenses with delivery evidence

As an authorized finance staff member, I need to enter allocations and expenses with delivery evidence so that approved finances and scenarios remain traceable and private.

Underlying problem: Money and impact are explained without unsupported promises.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 16 Funding & dashboards addition
Origin: AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: D2I-04/08
Inventory IDs: D2I-04, D2I-08
Planning status: Conditional addition (not implemented or accepted).
Dependencies: PBI-165, PBI-044

Acceptance criteria:
- [ ] Staff selects funding/program/purpose and approved available balance to record allocation; allocation is visibly distinct from spending
- [ ] Expense form captures payee reference/date/amount/currency/category/program/evidence/review status and links approved delivery/outcome references
- [ ] Reload shows persisted source/actor/history; insufficient balance/missing receipt/invalid delivery produces explicit error or unresolved-evidence flag, not fake verification
- [ ] Traceable correction/refund is visible without rewriting original evidence; all private details stay out of public view

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-168 — Review unit costs through an admin approval screen

As an authorized finance staff member, I need to review unit costs through an admin approval screen so that approved finances and scenarios remain traceable and private.

Underlying problem: Money and impact are explained without unsupported promises.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers a bounded form/control or registered-component increment using shared styling, validation and service adapters. Save/reload, keyboard and permission/failure checks are included; new underlying APIs are linked separately.
Category: 16 Funding & dashboards addition
Origin: AP; BG (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: D2I-06/08
Inventory IDs: D2I-06, D2I-08
Planning status: Conditional addition (not implemented or accepted).
Dependencies: PBI-106, PBI-038

Acceptance criteria:
- [ ] Admin sees unit cost source/date/location/currency/quantity/validity/scope/co-funding plus supporting private evidence and exact pending version
- [ ] Approve/reject uses expected version, actor/time and server permission check; editor/viewer cannot approve through direct API
- [ ] Expired or missing data is visibly unusable for verified public conversion; state survives reload
- [ ] Clearly labeled synthetic example does not turn school ceilings or US$10 illustration into actual annual support cost

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-169 — Persist dated forecast and workforce assumption versions

As an authorized finance staff member, I need to maintain dated forecast and workforce assumptions so that approved finances and scenarios remain traceable and private.

Underlying problem: Money and impact are explained without unsupported promises.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers the listed bounded persistence/service increment using agreed schema, shared validation/authentication and maintained provider/protocol adapters. The estimate includes its replay/conflict/permission/error checks, not building the adapters or prerequisites from scratch.
Category: 16 Funding & dashboards addition
Origin: AP; DI (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: DASH-01/02/04; FUNDM-01
Inventory IDs: DASH-01, DASH-02, DASH-04, FUNDM-01
Planning status: Conditional addition (not implemented or accepted).
Dependencies: PBI-103, PBI-038, PBI-039

Acceptance criteria:
- [ ] Persist authorized scenario inputs for recurring support/commitments, low-base-high assumptions, time horizon, wages/hours/FTE, non-payroll obligations and reporting currency with source and effective date
- [ ] Protected create/edit/read API persists scenario version and audit with optimistic concurrency; actual ledger is not changed. Staff controls are delivered in PBI-175
- [ ] Missing/negative/zero/expired inputs return meaningful validation or unavailable result; changed assumptions recalculate forecast/runway/affordable roles without changing cash received
- [ ] Keep restricted funds unavailable to unrelated salaries and label scenario output as projected; no payroll or hiring execution is implied

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-174 — Preview and commit one financial import format without duplicates

As an authorized finance staff member, I need to record and import financial transactions through protected apis so that approved finances and scenarios remain traceable and private.

Underlying problem: Money and impact are explained without unsupported promises.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers this bounded increment using the linked shared schema, adapter and UI controls, including the listed validation and failure checks. Custom adapters or additional formats require separate estimates.
Category: 16 Funding & dashboards addition
Origin: AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: D2I-04/08
Inventory IDs: D2I-08
Planning status: Conditional addition (not implemented or accepted).
Dependencies: PBI-165

Acceptance criteria:
- [ ] For one documented input format parse records into a preview with row errors and immutable external/source reference before any database write
- [ ] Reject invalid amount/currency/date/evidence/reference rows and conflicting duplicate references; no partial import unless explicitly documented
- [ ] Authorized commit calls protected transaction service; repeat identical import yields same records without duplication and balance race cannot overallocate
- [ ] Record source/actor/time/import result and traceable correction path without real private ledger fixtures or bank execution

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-175 — Edit dated forecast and workforce assumptions in staff forms

As an authorized finance staff member, I need to maintain dated forecast and workforce assumptions so that approved finances and scenarios remain traceable and private.

Underlying problem: Money and impact are explained without unsupported promises.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers this bounded increment using the linked shared schema, adapter and UI controls, including the listed validation and failure checks. Custom adapters or additional formats require separate estimates.
Category: 16 Funding & dashboards addition
Origin: AP; DI (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: DASH-01/02/04; FUNDM-01
Inventory IDs: DASH-02, DASH-03, DASH-04
Planning status: Conditional addition (not implemented or accepted).
Dependencies: PBI-169, PBI-061

Acceptance criteria:
- [ ] Use existing staff form controls to edit approved recurring support/commitment, low-base-high, horizon, wages/hours/FTE, non-payroll and currency fields with source/effective date
- [ ] Save/reload exact scenario version through protected API; validation errors preserve input and stale edit conflict preserves both versions
- [ ] Show projected labels and explain missing/expired/zero inputs; changed scenario refreshes forecast/runway/roles while actual receipt display stays fixed
- [ ] Viewer cannot edit; keyboard labels/error focus and table/text output remain usable

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

## 17 QA & performance

### PBI-111 — Verify role, consent, publication and input boundaries

As a tester and Product Owner, I need to verify role, consent, publication and input boundaries so that completion is supported by observable behavior and evidence.

Underlying problem: Completion is supported by observable behavior and evidence.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one defined evidence, test or handoff session with reproducible results. Defect implementation, missing historical evidence and repeated sessions require separately estimated follow-up work.
Category: 17 QA & performance
Origin: AP; C/AP; PR (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PRD §14
Inventory IDs: NFR-SES-01, NFR-SES-02, NFR-PRIV-02, THREAT-01, THREAT-02, T-AUTH, T-CONSENT, TLOG-01
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-059, PBI-062, PBI-038

Acceptance criteria:
- [ ] Exercise anonymous/viewer/editor/admin direct API attempts for write/review/publish/export
- [ ] Verify pending/rejected/draft/withdrawn private content absent from public responses including rollback
- [ ] Exercise SQL injection/XSS/file validation and record real results
- [ ] Every failure has reproducible defect/owner; no unresolved access/privacy release blocker
- [ ] Record ID/environment/commit/date/device/network/prerequisites/steps/expected/actual/evidence/pass-fail/defect/retest for each result

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-112 — Audit five key pages on desktop/mobile and keyboard

As a tester and Product Owner, I need to audit five key pages on desktop/mobile and keyboard so that completion is supported by observable behavior and evidence.

Underlying problem: Completion is supported by observable behavior and evidence.

Owner: Seth | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one defined evidence, test or handoff session with reproducible results. Defect implementation, missing historical evidence and repeated sessions require separately estimated follow-up work.
Category: 17 QA & performance
Origin: AP; C; W (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PRD §§6,12,14
Inventory IDs: DL-04, USR-06, NFR-A11Y-01, NFR-A11Y-02, NFR-A11Y-03, T-PERF, FJ-WED, ED-A11Y
Planning status: Planned (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] Choose five key pages covering public/intake/staff/field; screenshot desktop and mobile
- [ ] Circle working and cross nonworking functions honestly for course evidence
- [ ] Check keyboard/focus/labels/errors/contrast/alt/touch targets/zoom-reflow and reduced motion
- [ ] Run Lighthouse Accessibility >=90 and record commit/device/results plus defect links

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-113 — Measure every in-country screen on cold slow 3G

As a tester and Product Owner, I need to measure every in-country screen on cold slow 3G so that completion is supported by observable behavior and evidence.

Underlying problem: Completion is supported by observable behavior and evidence.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes for one scripted cold-cache measurement pass over the agreed in-country screen inventory, recording bytes/readable-content timing and defects. Remediation and expanded device coverage are separate.
Category: 17 QA & performance
Origin: AP; C/AP; C/W; W (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: SM-04; PRD §6
Inventory IDs: SM-04, BOUND-03, USR-06, NFR-BW-01, NFR-BW-02, NFR-BW-03, T-PERF, ED-A11Y
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-005

Acceptance criteria:
- [ ] Inventory all in-country public/field/admin/light-editor screens and record requests/transferred bytes
- [ ] Each cold first load under 1 MB with main content readable within 5 seconds on documented profile
- [ ] No required video/large download; image resize/compression and failed map fallback verified
- [ ] Record actual evidence and create blocking defects for missed limits

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-114 — Run inquiry-to-CRM and approved-impact integration suite

As a tester and Product Owner, I need to run inquiry-to-CRM and approved-impact integration suite so that completion is supported by observable behavior and evidence.

Underlying problem: Completion is supported by observable behavior and evidence.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one defined evidence, test or handoff session with reproducible results. Defect implementation, missing historical evidence and repeated sessions require separately estimated follow-up work.
Category: 17 QA & performance
Origin: AP; W/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PRD §14
Inventory IDs: SM-02, WF-A, INQ-21, T-INTAKE, T-PUB
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-057, PBI-066, PBI-043

Acceptance criteria:
- [ ] Each donor/university/business route persists inquiry, dedupes email and enqueues exact notifications
- [ ] Staff notes/status/owner/overdue/export update with correct roles and failure behavior
- [ ] Field approval changes public aggregate with date while rejected/pending do not
- [ ] Test current deployed origin and DB, not local fixtures; evidence includes commit/version

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-115 — Conduct staff usability test and record five improvements

As a tester and Product Owner, I need to conduct staff usability test and record five improvements so that completion is supported by observable behavior and evidence.

Underlying problem: Completion is supported by observable behavior and evidence.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one defined evidence, test or handoff session with reproducible results. Defect implementation, missing historical evidence and repeated sessions require separately estimated follow-up work.
Category: 17 QA & performance
Origin: AP; C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: SM-03; PRD §§12,14,22
Inventory IDs: DL-04, SM-03, FJ-WED, ED-ACC
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-061, PBI-062, PBI-027

Acceptance criteria:
- [ ] Arrange tester and record identity/why representative; proxy is labeled and cannot replace required SR&C sign-off
- [ ] Observe publish/update, approve field entry and CRM export without developer help
- [ ] Record errors/help/time and five planned feedback changes with owner/acceptance
- [ ] If section editor retained, include edit/add/reorder/mobile preview/publish/restore task

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-116 — Review product completion evidence as Product Owner

As a tester and Product Owner, I need to review product completion evidence as Product Owner so that completion is supported by observable behavior and evidence.

Underlying problem: Completion is supported by observable behavior and evidence.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 2 points — 30 minutes
Reason: 30 minutes covers one defined evidence, test or handoff session with reproducible results. Defect implementation, missing historical evidence and repeated sessions require separately estimated follow-up work.
Category: 17 QA & performance
Origin: AP; BG; C; C (Trello); C/PR; PR (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PRD §11/14; user ownership instruction
Inventory IDs: GATE-01, DOD-T1, DOD-T2, DOD-T3, DOD-T4, DOD-T5, DOD-T6, DOD-M1, DOD-M2, DOD-M3, DOD-M4, DOD-M5, DOD-M6, SCRUM-01, PROC-01, PROC-02, PROC-03, PROC-04, PROC-05, PROC-06, PROC-07, PROC-08, PROC-09, PROC-10, PROC-11, PROC-12, PROC-13, PROC-14, PROC-15, PROC-16, PROC-17, PROC-18, PROC-19, PROC-20, PROC-21, PROC-22, PROC-23, PROC-24
Planning status: Planned (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] Daniel checks each completed PBI acceptance plus shared DoD against actual evidence
- [ ] Move only passed work from Done to Accepted by Product Owner; incomplete work returns with defect detail
- [ ] Inspect privacy/data-loss/false-impact release blockers and record decision
- [ ] This is a review procedure, not permission to pre-accept unbuilt cards
- [ ] Per occurrence; clone a dated small occurrence card with own estimate when selecting additional repetitions. Recurrence is not prepaid by this card.

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-117 — Validate purpose and warm trustworthy story with testers

As a tester and Product Owner, I need to validate purpose and warm trustworthy story with testers so that completion is supported by observable behavior and evidence.

Underlying problem: Completion is supported by observable behavior and evidence.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 2 points — 30 minutes
Reason: 30 minutes covers one defined evidence, test or handoff session with reproducible results. Defect implementation, missing historical evidence and repeated sessions require separately estimated follow-up work.
Category: 17 QA & performance
Origin: AP; DI; DI/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: ED-ACC; PRD §22
Inventory IDs: DES-01, DES-02, DES-03, DES-04, DES-05, ED-ACC
Planning status: Conditional addition (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] Ask five representative testers purpose/who-helped/how-to-help without leading prompts
- [ ] Record actual responses and whether >=4 answer all three and describe experience warm/trustworthy; target remains proposed
- [ ] No invented quotes; log confusion and small fixes with owner
- [ ] Distinguish visual feedback from functional/security acceptance

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-164 — Observe actual SR&C staff sign-off tasks

As a tester and Product Owner, I need to observe actual SR&C staff sign-off tasks so that completion is supported by observable behavior and evidence.

Underlying problem: Completion is supported by observable behavior and evidence.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one defined evidence, test or handoff session with reproducible results. Defect implementation, missing historical evidence and repeated sessions require separately estimated follow-up work.
Category: 17 QA & performance
Origin: AP; W (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: T-HANDOFF; SM-03
Inventory IDs: SM-03, T-HANDOFF
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-115, PBI-128

Acceptance criteria:
- [ ] Actual SR&C staff member signs in and publishes update, approves field entry and exports CRM unaided
- [ ] Record tester/date/environment/steps/actual outcomes and help given; proxy rehearsal cannot pass this gate
- [ ] Failures create owned defect cards and affected task is repeated after correction
- [ ] Daniel records acceptance only after evidence; if client unavailable mark blocked not completed

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

## 18 Scrum & course evidence

### PBI-118 — Complete Monday problem/solution matrix and OKR

As a Scrum Team member, I need to complete Monday problem/solution matrix and OKR so that the team has valid weekly planning and course evidence.

Underlying problem: The team has valid weekly planning and course evidence.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one defined evidence, test or handoff session with reproducible results. Defect implementation, missing historical evidence and repeated sessions require separately estimated follow-up work.
Category: 18 Scrum & course evidence
Origin: AP; C; C/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PRD §12 Monday
Inventory IDs: DL-02, GOAL-01, OKR-01, MAT-01, FJ-MON
Planning status: Planned (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] Every client-requested feature has source-linked underlying-problem hypothesis in first two matrix columns
- [ ] One objective and two measurable KRs have rationale and data/evidence definition
- [ ] Keep assumptions separate from client findings; record unvalidated hypothesis
- [ ] Retain full wishlist and course constraints including documented alternative choices

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-119 — Complete ten-step current-state journey and cause analysis

As a Scrum Team member, I need to complete ten-step current-state journey and cause analysis so that the team has valid weekly planning and course evidence.

Underlying problem: The team has valid weekly planning and course evidence.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one defined evidence, test or handoff session with reproducible results. Defect implementation, missing historical evidence and repeated sessions require separately estimated follow-up work.
Category: 18 Scrum & course evidence
Origin: C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PRD §12 Monday
Inventory IDs: DL-02, FJ-MON
Planning status: Planned (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] Journey for one persona has >=10 current steps each with task/emotion/pain and biggest pain identified
- [ ] Complete sourced/hypothesis-labeled 5 Whys or MECE linked to problem
- [ ] Do not imply proposed future app existed in current-state journey
- [ ] Keep missing historical evidence explicit; no reconstructed screenshots

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-120 — Capture Monday board/burndown and submit required links/PNG

As a Scrum Team member, I need to capture Monday board/burndown and submit required links/PNG so that the team has valid weekly planning and course evidence.

Underlying problem: The team has valid weekly planning and course evidence.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 2 points — 30 minutes
Reason: 30 minutes covers one defined evidence, test or handoff session with reproducible results. Defect implementation, missing historical evidence and repeated sessions require separately estimated follow-up work.
Category: 18 Scrum & course evidence
Origin: C; C/PR (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PRD §12; DL-02
Inventory IDs: DL-02, IS401-03, IS401-04, IS401-05, SUB-01, SUB-09, FJ-MON, FJ-GEN
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-118, PBI-119, PBI-151, PBI-152, PBI-153

Acceptance criteria:
- [ ] Verify actual copied FigJam/Trello links and Product Goal
- [ ] Capture valid post-planning pre-work evidence only if still available; otherwise record omission and instructor question
- [ ] Points on all work cards, one owner on selected sprint cards, weekly burndown includes all work
- [ ] Export complete Monday section plus matrix as PNG and verify team links/upload state

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-121 — Compare three design alternatives across three screens

As a Scrum Team member, I need to compare three design alternatives across three screens so that the team has valid weekly planning and course evidence.

Underlying problem: The team has valid weekly planning and course evidence.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 5 points — 90 minutes
Reason: 90 minutes covers a bounded form/control or registered-component increment using shared styling, validation and service adapters. Save/reload, keyboard and permission/failure checks are included; new underlying APIs are linked separately.
Category: 18 Scrum & course evidence
Origin: C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PRD §12 Tuesday
Inventory IDs: DL-03, FJ-TUE
Planning status: Planned (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] Create three AI design alternatives each across three relevant screens
- [ ] Evaluate all options against users/accessibility/bandwidth/flows
- [ ] Identify design 1/2/3 chosen with paragraph rationale
- [ ] Retain original alternative evidence and AI disclosure, not just final screen

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-122 — Produce system data-flow diagram and reconcile ERD

As a Scrum Team member, I need to produce system data-flow diagram and reconcile ERD so that the team has valid weekly planning and course evidence.

Underlying problem: The team has valid weekly planning and course evidence.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one bounded data-design/migration artifact, synthetic examples and constraint/source reconciliation. Existing domain decisions and linked prior normalization steps are prerequisites.
Category: 18 Scrum & course evidence
Origin: C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PRD §12 Tuesday; IS402
Inventory IDs: DL-03, FJ-TUE
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-141, PBI-003

Acceptance criteria:
- [ ] Diagram public inquiry through CRM and field offline-sync-review-public flow with trust/data boundaries
- [ ] Include external APIs/storage/consent and staff roles without credentials
- [ ] ERD shows all fields/types/cardinality/optionality matching SQL
- [ ] Technical reviewer can trace example request to stored data and approved output

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-123 — Capture Tuesday sprint evidence and full PNG

As a Scrum Team member, I need to capture Tuesday sprint evidence and full PNG so that the team has valid weekly planning and course evidence.

Underlying problem: The team has valid weekly planning and course evidence.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 2 points — 30 minutes
Reason: 30 minutes covers one defined evidence, test or handoff session with reproducible results. Defect implementation, missing historical evidence and repeated sessions require separately estimated follow-up work.
Category: 18 Scrum & course evidence
Origin: C; C/PR (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PRD §12 Tuesday; DL-03
Inventory IDs: DL-03, IS401-04, IS401-05, SUB-01, SUB-09, FJ-TUE, FJ-GEN
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-121, PBI-122

Acceptance criteria:
- [ ] Team manually selects Sprint Goal/backlog; capture screenshot before work
- [ ] Selected backlog has >=8 cards, each one owner and valid 1/2/3/5 estimate
- [ ] Include three-by-three alternatives/evaluation/final choice plus ERD/architecture/data-flow
- [ ] Export whole Tuesday section PNG and verify submitted file before own deadline

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-124 — Capture Wednesday sprint and evaluation PNG

As a Scrum Team member, I need to capture Wednesday sprint and evaluation PNG so that the team has valid weekly planning and course evidence.

Underlying problem: The team has valid weekly planning and course evidence.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 2 points — 30 minutes
Reason: 30 minutes covers one defined evidence, test or handoff session with reproducible results. Defect implementation, missing historical evidence and repeated sessions require separately estimated follow-up work.
Category: 18 Scrum & course evidence
Origin: C; C/PR (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PRD §12 Wednesday; DL-04
Inventory IDs: DL-04, IS401-04, IS401-05, SUB-01, SUB-09, FJ-WED, FJ-GEN
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-112, PBI-115

Acceptance criteria:
- [ ] Capture weekly burndown and >=8-card one-owner sized Sprint Backlog before Wednesday work
- [ ] Include five key-page desktop/mobile evidence, working/nonworking annotations and Lighthouse
- [ ] Show actual deployed URL, page and DB persistence screenshots
- [ ] Include tester justification/error/heuristic findings and five planned changes; export full PNG

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-125 — Complete Thursday reflection, matrix and PNG

As a Scrum Team member, I need to complete Thursday reflection, matrix and PNG so that the team has valid weekly planning and course evidence.

Underlying problem: The team has valid weekly planning and course evidence.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one defined evidence, test or handoff session with reproducible results. Defect implementation, missing historical evidence and repeated sessions require separately estimated follow-up work.
Category: 18 Scrum & course evidence
Origin: C; C/AP; C/PR (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PRD §12 Thursday; DL-05
Inventory IDs: DL-05, IS401-04, IS401-05, SUB-01, SUB-09, MAT-01, FJ-THU, FJ-GEN
Planning status: Planned (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] Pre-work >=8-card sized one-owner Sprint Backlog screenshot with actual Sprint Goal
- [ ] Compare wireframes/final, scope additions/removals/reasons, honest problem-fit, presentation/future plans
- [ ] Two shoutouts/two improvements per person, each hours/top-3 contributions/resolved blocker
- [ ] Finish matrix actual solution/fit; export complete daily section plus matrix without fabricated history

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-126 — Maintain weekly burndown, scope log and time rules

As a Scrum Team member, I need to maintain weekly burndown, scope log and time rules so that the team has valid weekly planning and course evidence.

Underlying problem: The team has valid weekly planning and course evidence.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 2 points — 30 minutes
Reason: 30 minutes covers one defined evidence, test or handoff session with reproducible results. Defect implementation, missing historical evidence and repeated sessions require separately estimated follow-up work.
Category: 18 Scrum & course evidence
Origin: AP; C; PR (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: IS401-06/07; PRD §12
Inventory IDs: IS401-06, IS401-07, TRELLO-01, CARD-01, CARD-02, CARD-03
Planning status: Planned (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] Use one Nov30-Dec3 weekly series across all five workflow lists and all classes
- [ ] Agree burn at Accepted by Product Owner; show original baseline plus additions/removals/re-estimates
- [ ] Record actual snapshots only; future actual values blank, never fabricated history
- [ ] Each person clocks time on only current card; points are nonlinear estimates not tracked time
- [ ] Per occurrence; clone a dated small occurrence card with own estimate when selecting additional repetitions. Recurrence is not prepaid by this card.

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-127 — Facilitate daily Scrum goals, review and retrospective

As a Scrum Team member, I need to facilitate daily Scrum goals, review and retrospective so that the team has valid weekly planning and course evidence.

Underlying problem: The team has valid weekly planning and course evidence.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 2 points — 30 minutes
Reason: 30 minutes covers one defined evidence, test or handoff session with reproducible results. Defect implementation, missing historical evidence and repeated sessions require separately estimated follow-up work.
Category: 18 Scrum & course evidence
Origin: AP; C; PR; TD (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: IS401-01/02; PRD §11
Inventory IDs: IS401-01, IS401-02, SCRUM-01, SCRUM-02, SPRINT-MON, SPRINT-TUE, SPRINT-WED, SPRINT-THU, SPRINT-FRI, CARD-01, CARD-02, CARD-03, OWN-01, RISK-01
Planning status: Planned (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] Daily plan selects outcome and real capacity without preassigning days in this backlog
- [ ] During-day Scrum surfaces blockers; review demonstrates outcome and retro names one improvement owner
- [ ] Daniel PO and Ivy SM remain developers; one active card/person with pairing allowed
- [ ] Keep evidence timing and unfinished work visible rather than marking partial work Done
- [ ] Per occurrence; clone a dated small occurrence card with own estimate when selecting additional repetitions. Recurrence is not prepaid by this card.

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-151 — Complete two evidence-labeled personas

As a Scrum Team member, I need to complete two evidence-labeled personas so that the team has valid weekly planning and course evidence.

Underlying problem: The team has valid weekly planning and course evidence.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one defined evidence, test or handoff session with reproducible results. Defect implementation, missing historical evidence and repeated sessions require separately estimated follow-up work.
Category: 18 Scrum & course evidence
Origin: C; C/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PERS-01; FJ-MON
Inventory IDs: DL-02, PERS-01, FJ-MON
Planning status: Planned (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] Institutional-donor and field-staff personas each include required demographics/behaviors/goals/frustrations/pains
- [ ] Two AI portraits are clearly fictional persona illustrations, not beneficiary evidence
- [ ] Quotes are sourced or visibly missing rather than invented
- [ ] Explain why the pair exposes trust/connectivity needs; retain other audiences

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-152 — Complete full MoSCoW and five nice-to-have ideas

As a Scrum Team member, I need to complete full MoSCoW and five nice-to-have ideas so that the team has valid weekly planning and course evidence.

Underlying problem: The team has valid weekly planning and course evidence.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one defined evidence, test or handoff session with reproducible results. Defect implementation, missing historical evidence and repeated sessions require separately estimated follow-up work.
Category: 18 Scrum & course evidence
Origin: AP; C; PR; W; W/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: FJ-MON; SCOPE-01..05; MAT-02
Inventory IDs: DL-02, SCOPE-01, SCOPE-02, SCOPE-03, SCOPE-04, SCOPE-05, MAT-02, FJ-MON
Planning status: Planned (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] Classify all INTEX requirements without dropping fixed course constraints
- [ ] Include >=5 distinct nice-to-have ideas including assessed CRM conveniences
- [ ] Justify at least one Wont Have using user problem/value/risk
- [ ] Record original-client vs Daniel additions and PO priority decisions; no wishlist silently erased

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-153 — Collect every teammate paper wireframe

As a Scrum Team member, I need to collect every teammate paper wireframe so that the team has valid weekly planning and course evidence.

Underlying problem: The team has valid weekly planning and course evidence.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 2 points — 30 minutes
Reason: 30 minutes covers one defined evidence, test or handoff session with reproducible results. Defect implementation, missing historical evidence and repeated sessions require separately estimated follow-up work.
Category: 18 Scrum & course evidence
Origin: C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: FJ-MON; PROTO-06
Inventory IDs: DL-02, FJ-MON
Planning status: Planned (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] Collect original pen-and-paper wireframe from Ivy/Seth/Daniel/Drew with author/date
- [ ] Index variants and links without replacing originals with generated screens
- [ ] Record missing author/input explicitly and request before evidence deadline
- [ ] Keep sketch counts/handwriting as illustrative not authoritative metrics

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

## 19 Handoff & submission

### PBI-128 — Write nontechnical admin guide and client sign-off plan

As a client operator or course reviewer, I need to write nontechnical admin guide and client sign-off plan so that the system can be understood, taken over and submitted correctly.

Underlying problem: The system can be understood, taken over and submitted correctly.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one defined evidence, test or handoff session with reproducible results. Defect implementation, missing historical evidence and repeated sessions require separately estimated follow-up work.
Category: 19 Handoff & submission
Origin: AP; AP/W (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: HG-01; PRD §14
Inventory IDs: SUB-07, HG-01
Planning status: Planned (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] Guide covers MFA/recovery, CRM owner/status/notes, publishing/history, field review, withdrawal, export
- [ ] Use real screen labels and safe demo steps; list support owner and known limits
- [ ] Schedule SR&C staff unaided publish/approve/export sign-off; proxy preparation labeled
- [ ] Capture actual outcome/failures and do not claim sign-off without client evidence
- [ ] Arrange sign-off through PBI PBI-164; this guide card itself does not certify client acceptance

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-129 — Write technical README and behavioral completion list

As a client operator or course reviewer, I need to write technical README and behavioral completion list so that the system can be understood, taken over and submitted correctly.

Underlying problem: The system can be understood, taken over and submitted correctly.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one defined evidence, test or handoff session with reproducible results. Defect implementation, missing historical evidence and repeated sessions require separately estimated follow-up work.
Category: 19 Handoff & submission
Origin: AP; AP/W; BG; C; C (Trello); C/PR; PR; TD (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: HG-02; IS403-06; DoD
Inventory IDs: IS403-06, SUB-07, HG-02, AIP-01, AIP-02, AIP-03, BOUND-05, BOUND-06, TLOG-01, DOD-T1, DOD-T2, DOD-T3, DOD-T4, DOD-T5, DOD-T6, DOD-M1, DOD-M2, DOD-M3, DOD-M4, DOD-M5, DOD-M6, PROC-01, PROC-02, PROC-03, PROC-04, PROC-05, PROC-06, PROC-07, PROC-08, PROC-09, PROC-10, PROC-11, PROC-12, PROC-13, PROC-14, PROC-15, PROC-16, PROC-17, PROC-18, PROC-19, PROC-20, PROC-21, PROC-22, PROC-23, PROC-24, DEC-LIST, PROTO-01, PROTO-02, PROTO-03, PROTO-04, PROTO-05, PROTO-06, PROTO-07, PROTO-08, PROTO-09, PROTO-10, PROTO-11, PROTO-12
Planning status: Planned (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] README covers setup/versions/env names/migrations/seeds/API/tests/deployment/architecture/known issues
- [ ] Behavioral requirements each marked Complete or Not complete with evidence and limits
- [ ] Comment code decisions rather than merely narrating syntax
- [ ] Clean install instructions reproduce app without real secrets or private data

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-130 — Package normalization, ERD and SQL submission artifacts

As a client operator or course reviewer, I need to package normalization, ERD and SQL submission artifacts so that the system can be understood, taken over and submitted correctly.

Underlying problem: The system can be understood, taken over and submitted correctly.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 2 points — 30 minutes
Reason: 30 minutes covers one bounded data-design/migration artifact, synthetic examples and constraint/source reconciliation. Existing domain decisions and linked prior normalization steps are prerequisites.
Category: 19 Handoff & submission
Origin: C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: SUB-03; IS402
Inventory IDs: DL-05, IS402-04, SUB-03
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-141, PBI-031, PBI-032, PBI-033

Acceptance criteria:
- [ ] Workbook retains original/1NF/2NF/3NF/surrogate tabs and explicit dependency explanations
- [ ] SQL creates/populates PG and ERD agrees with deployed schema
- [ ] Publish accessible grader links with clear labels and verify open correctly
- [ ] Record artifact versions/checksums and no sensitive data

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-131 — Package code ZIP, brand assets and AI disclosure

As a client operator or course reviewer, I need to package code ZIP, brand assets and AI disclosure so that the system can be understood, taken over and submitted correctly.

Underlying problem: The system can be understood, taken over and submitted correctly.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 2 points — 30 minutes
Reason: 30 minutes covers one defined evidence, test or handoff session with reproducible results. Defect implementation, missing historical evidence and repeated sessions require separately estimated follow-up work.
Category: 19 Handoff & submission
Origin: C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: SUB-04/06/07
Inventory IDs: DL-05, SUB-04, SUB-06, AIP-01, AIP-02, AIP-03
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-009, PBI-129

Acceptance criteria:
- [ ] ZIP includes code, lockfiles/setup, explanatory comments and env names only; no .env/secrets/raw media/data dumps
- [ ] Brand editable sources plus SVG/PNG/PDF and rights/ownership guidance included
- [ ] Disclosure names actual AI tools/uses, human work, review/tests and limitations from all four teammates
- [ ] Reviewer opens archive and checks instructions/artifacts rather than trusting filename

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-132 — Audit final website URL and every submission slot

As a client operator or course reviewer, I need to audit final website URL and every submission slot so that the system can be understood, taken over and submitted correctly.

Underlying problem: The system can be understood, taken over and submitted correctly.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 2 points — 30 minutes
Reason: 30 minutes covers one defined evidence, test or handoff session with reproducible results. Defect implementation, missing historical evidence and repeated sessions require separately estimated follow-up work.
Category: 19 Handoff & submission
Origin: C; PR (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: SM-07; SUB-01..09
Inventory IDs: DL-05, SUB-02, SUB-08, SM-07, T-SUBMIT, GATE-01
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-092, PBI-130, PBI-131, PBI-144, PBI-164

Acceptance criteria:
- [ ] Non-author checks FigJam/Trello URLs, Mon-Thu PNGs/matrices, website, workbook/SQL/ERD, code ZIP, infra PDF and disclosure
- [ ] Verify submitted artifact version and URL permissions; item-specific deadlines respected
- [ ] Record upload/save evidence, missing items/owner; link updates autosave but verify final state
- [ ] No mock feature or merge claimed as deployed; freeze actual release version

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-133 — Prepare 20-minute problem-to-handoff presentation

As a client operator or course reviewer, I need to prepare 20-minute problem-to-handoff presentation so that the system can be understood, taken over and submitted correctly.

Underlying problem: The system can be understood, taken over and submitted correctly.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one defined evidence, test or handoff session with reproducible results. Defect implementation, missing historical evidence and repeated sessions require separately estimated follow-up work.
Category: 19 Handoff & submission
Origin: AP; C/AP; TD (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: PRES-01/02; PRD §15
Inventory IDs: PRES-01, PRES-02, OWN-01
Planning status: Planned (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] Cover client problems/changed wishlist rationale and donor/staff/field working journeys
- [ ] Explain architecture/data flow/costs/accounts/ownership/maintenance and honest gaps
- [ ] Plan 20-minute demo with labeled backup evidence and no hidden broken behavior
- [ ] Each teammate can explain any system area; rehearse role swap and questions

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-134 — Run release rehearsal and Friday live health/schedule check

As a client operator or course reviewer, I need to run release rehearsal and Friday live health/schedule check so that the system can be understood, taken over and submitted correctly.

Underlying problem: The system can be understood, taken over and submitted correctly.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 2 points — 30 minutes
Reason: 30 minutes covers one defined evidence, test or handoff session with reproducible results. Defect implementation, missing historical evidence and repeated sessions require separately estimated follow-up work.
Category: 19 Handoff & submission
Origin: C; C/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: DL-06; PRES-02
Inventory IDs: DL-06, PRES-02
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-133, PBI-132

Acceptance criteria:
- [ ] Rehearse demo against deployed commit with safe sample records
- [ ] Verify current schedule/room on Friday and live DNS/HTTPS/app health before slot
- [ ] Prepare clearly labeled backup recording/screenshots and explain limits
- [ ] Record known issues/final environment without making unauthorized post-deadline changes
- [ ] Verify current team presentation slot and room on Friday; snapshot says 1:15–2:00 PM TNRB2325, subject to faculty change

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-135 — Complete Ivy individual peer evaluation

As a client operator or course reviewer, I need to complete Ivy individual peer evaluation so that the system can be understood, taken over and submitted correctly.

Underlying problem: The system can be understood, taken over and submitted correctly.

Owner: Ivy | Reviewer: Drew | Product Owner acceptance: Daniel
Estimate: 1 points — 15 minutes
Reason: A single personal completion or submission-state check with a short confirmation record; no implementation or fabricated evaluation is included.
Category: 19 Handoff & submission
Origin: C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: DL-07; PEER-01
Inventory IDs: DL-07, PEER-01, KUDO-01
Planning status: Planned (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] Personally rate all teammates and self on contribution/interactions/on-track/standard/knowledge
- [ ] Use confidential evaluation independently; written comments optional
- [ ] Save and mark complete by Fri Dec4 11:59 PM MST
- [ ] Do not let AI invent ratings or submit for another teammate

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-136 — Complete Seth individual peer evaluation

As a client operator or course reviewer, I need to complete Seth individual peer evaluation so that the system can be understood, taken over and submitted correctly.

Underlying problem: The system can be understood, taken over and submitted correctly.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 1 points — 15 minutes
Reason: A single personal completion or submission-state check with a short confirmation record; no implementation or fabricated evaluation is included.
Category: 19 Handoff & submission
Origin: C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: DL-07; PEER-01
Inventory IDs: DL-07, PEER-01, KUDO-01
Planning status: Planned (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] Personally rate all teammates and self on contribution/interactions/on-track/standard/knowledge
- [ ] Use confidential evaluation independently; written comments optional
- [ ] Save and mark complete by Fri Dec4 11:59 PM MST
- [ ] Do not let AI invent ratings or submit for another teammate

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-137 — Complete Daniel individual peer evaluation

As a client operator or course reviewer, I need to complete Daniel individual peer evaluation so that the system can be understood, taken over and submitted correctly.

Underlying problem: The system can be understood, taken over and submitted correctly.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 1 points — 15 minutes
Reason: A single personal completion or submission-state check with a short confirmation record; no implementation or fabricated evaluation is included.
Category: 19 Handoff & submission
Origin: C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: DL-07; PEER-01
Inventory IDs: DL-07, PEER-01, KUDO-01
Planning status: Planned (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] Personally rate all teammates and self on contribution/interactions/on-track/standard/knowledge
- [ ] Use confidential evaluation independently; written comments optional
- [ ] Save and mark complete by Fri Dec4 11:59 PM MST
- [ ] Do not let AI invent ratings or submit for another teammate

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-138 — Complete Drew individual peer evaluation

As a client operator or course reviewer, I need to complete Drew individual peer evaluation so that the system can be understood, taken over and submitted correctly.

Underlying problem: The system can be understood, taken over and submitted correctly.

Owner: Drew | Reviewer: Daniel | Product Owner acceptance: Daniel
Estimate: 1 points — 15 minutes
Reason: A single personal completion or submission-state check with a short confirmation record; no implementation or fabricated evaluation is included.
Category: 19 Handoff & submission
Origin: C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: DL-07; PEER-01
Inventory IDs: DL-07, PEER-01, KUDO-01
Planning status: Planned (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] Personally rate all teammates and self on contribution/interactions/on-track/standard/knowledge
- [ ] Use confidential evaluation independently; written comments optional
- [ ] Save and mark complete by Fri Dec4 11:59 PM MST
- [ ] Do not let AI invent ratings or submit for another teammate

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-139 — Verify separate Anyone Anywhere submission state

As a client operator or course reviewer, I need to verify separate Anyone Anywhere submission state so that the system can be understood, taken over and submitted correctly.

Underlying problem: The system can be understood, taken over and submitted correctly.

Owner: Daniel | Reviewer: Seth | Product Owner acceptance: Daniel
Estimate: 1 points — 15 minutes
Reason: A single personal completion or submission-state check with a short confirmation record; no implementation or fabricated evaluation is included.
Category: 19 Handoff & submission
Origin: C (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: AA-01; DL-01
Inventory IDs: DL-01, AA-01
Planning status: Planned (not implemented or accepted).
Dependencies: None

Acceptance criteria:
- [ ] Check existing uploaded one-page pitch is intended final version and opens
- [ ] Verify audience/problem/solution/local-fit/break-even/jobs/SR&C launch support coverage
- [ ] Record already-submitted status only if visible; original Monday 2PM deadline has passed
- [ ] Do not silently resubmit or claim unverified judging result

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.

### PBI-144 — Write tested operational runbook

As a client operator or course reviewer, I need to write tested operational runbook so that the system can be understood, taken over and submitted correctly.

Underlying problem: The system can be understood, taken over and submitted correctly.

Owner: Seth | Reviewer: Ivy | Product Owner acceptance: Daniel
Estimate: 3 points — 60 minutes
Reason: 60 minutes covers one defined evidence, test or handoff session with reproducible results. Defect implementation, missing historical evidence and repeated sessions require separately estimated follow-up work.
Category: 19 Handoff & submission
Origin: AP; AP/W; C; W/AP (see inventory for per-requirement provenance; this card breakdown is an assistant proposal authorized for backlog planning)
Source: HG-03; PDF-10
Inventory IDs: PDF-10, SUB-07, HG-03, NFR-BAK-01
Planning status: Planned (not implemented or accepted).
Dependencies: PBI-085, PBI-087, PBI-089

Acceptance criteria:
- [ ] Document health/error triage, retry email/sync, rotate/refresh secrets, restore DB/media, compatible rollback
- [ ] Include service owners, domain/certificate renewal and cost review/retention steps
- [ ] Use actual commands/config names and safe example values with no secrets
- [ ] Second teammate follows at least health and recovery navigation steps; record gaps

Definition of Done:
Acceptance criteria demonstrated with actual evidence at identified commit/environment; relevant invalid input, authorization, offline/failure paths checked. Second-person review and merged main for code. Responsive desktop/mobile, Lighthouse Accessibility >=90 plus relevant manual WCAG 2.2 AA checks. Functionality works user→frontend→backend→database on real cloud URL where applicable. In-country screens <1 MB cold load and readable <=5 s slow 3G. README behavioral status and shared-brain log/current docs updated; no secrets/private data. Documentation-only cards deliver reviewed accessible artifacts with links instead of pretending a DB/UI test applies. Daniel records Product Owner acceptance after inspecting evidence; never pre-mark accepted.

Evidence to attach: PR/commit, deployed URL or artifact, reproducible steps/expected/actual, screenshots/queries, failure cases and reviewer result.

Assumptions: Planning estimate, not a guarantee or sprint commitment. Access and linked prerequisites must exist; reusable chosen provider/protocol adapters are assumed, not a custom cryptography/upload protocol. Historical sizing PDF unavailable: requester 1/2/3/5 → 15/30/60/90-minute mapping governs. If a task cannot fit 90 minutes, split remaining work before selection; record new scope rather than hiding it.

Fixed source snapshot: main 7b929e4. Full source/traceability: https://github.com/DanielTsao0103/srca-intex-f26/tree/drew/detailed-product-backlog/docs/backlog
Time tracking: clock only on this active card. Points are nonlinear effort estimates; do not convert their sum to hours.
