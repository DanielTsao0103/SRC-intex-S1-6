# Slices 1–3 screen and state coverage

R = represented UI/content slot, S = simulated local behavior, D = deferred production behavior/content, C = needs clarification. R and S do not mean the original product requirement is Complete. Field capture and manual send are now simulated in slice 3; the slice-2/3 rows below supersede the earlier placeholders. [Full requirement trace](TRACEABILITY.csv) covers every inventory ID, including non-screen obligations.

Sketch references are human-readable panel positions in [01](../docs/prototype/sketches/01-core-screen-sketches.png) and [02](../docs/prototype/sketches/02-screen-layout-variants.png), not runtime assets.

| Screen / state | Sketch panel | Requirement IDs | R/S/D/C | Functional vs non-functional elements |
| --- | --- | --- | --- | --- |
| Shared banner, reset, logo, nav, footer, skip link | 01 lower row public headers; 02 middle-row headers | NAV-06, NAV-07, NAV-08, COMP-02, PROTO-02, PROTO-04, SOC-02, NFR-A11Y-01 | R/S | Functional links/reset and semantic controls; non-functional text logo, contact/social gaps |
| Home mission/photo/Learn more | 01 lower row second panel; 02 middle row first/second panels | PUB01, PUB01a, DES-01, NAV-02, VID-01 | R | Functional video-route link; non-functional photo and mission-copy slots |
| Home three pillars | Same landing panels | PUB01, PUB02, PUB02a | R | Functional pillar links; approved program details deferred |
| Home two paths + About preview | 02 middle row third split-entry panel and fourth tall home panel | USR-01, USR-03, FUND-PG-03, NAV-03, NAV-04 | R | Functional get-involved and About links; no duplication of alternative whole-page layouts |
| Home results empty | PRD extension to landing | PUB03, SM-02, MET-01, MET-02, MET-05 | R/D | Non-functional results slot; real aggregates deferred |
| About facts + chart gaps | 02 split-entry panel's About area; PRD expansion | PUB01b, NAV-04, DASH-01, PUB05 | R/D | Non-functional fact/chart slots; real content and figures absent |
| Work With Us hero, CTA, story, repeated CTA, need/response | 01 lower right Donation; 02 middle split-entry donor path | FUND-PG-01, FUND-PG-02, DES-04, PUB06 | R | Functional inquiry links; story/photo/need slots non-functional |
| Work With Us results and three support categories | 01 Donation “what each $ does”, interpreted via PRD §21 | PUB03, D2I-05, D2I-06, FUND-PG-01 | R/D | Explanatory labels only; no calculator, numbers, allocation or payment |
| Work With Us Donor/funder, University, Business/NGO paths | 01 Donation inquiry CTA + PRD PUB06 | PUB06, INQ-01, INQ-18, UNI01b | S/D | Functional type-prefilled links; donor default editable to funder; university scoring/milestones deferred |
| Volunteer activity/photo and join CTA | 01 lower row third panel; 02 middle-row fourth volunteer path | PROTO-06, PUB06, INQ-18 | R/S | Functional volunteer/mentor prefill; role content/photo non-functional |
| Three pillar pages (education/basic-needs/job-creation) | Landing pillar boxes | PUB02, PUB02a | R/D | Goals/projects/photos/stories/results stubs; no approved records |
| Businesses | PRD extension, no dedicated paper panel | PUB02, CONT-04 | R/D | Non-functional profile-fields description; no figures |
| Impact & Accountability | PRD extension | PUB04, PUB04a, PUB05, PUB05a | R/D | Map/list fallback note and report gaps; no working map, list, report or chart |
| Solomon Islands | Public sketch header “Solomon Is” | NAV-05 | R/C | Proposed introductory stub; locally informed facts pending |
| Mission video poster | Mission/Learn more interpretation | VID-01, VID-02 | R/D | Non-functional poster; no media or playback controls |
| Mentorship concept/off | 02 middle-right header, PRD §20 | MENT-02, MENT-03, MENT-04, MENT-09 | S/D | Slice 2 Admin illustration toggles public route; no real permissions/audit/intake |
| Inquiry pristine / editable prefill | Donation and Volunteer “fill out form”; exact fields from PRD | INQ-01–15, INQ-18, PUB06 | S | Functional local controls, hidden source from referring route; no transmission |
| Individual vs organization; type-dependent giving/university fields | PRD, not inferred from handwriting | INQ-05, INQ-09, INQ-10 | S/C | Functional conditional rendering/validation; individual heuristic and ranges proposed |
| Inquiry errors + focused summary + inline error links | PRD accessibility requirement | INQ-01–13, NFR-A11Y-01, T-INTAKE | S | Functional local validation/focus; real keyboard/screen-reader review pending |
| Fill fictional sample; consent still unchecked | Prototype boundary, no paper equivalent | PROTO-04, INQ-12, INQ-13, INQ-15 | S | Functional sample values; explicit separate optional newsletter and required contact consent |
| Done with receipt; direct-entry/no receipt; back; reset | PRD inquiry workflow extension | INQ-14, INQ-19, INQ-20, CRM03, PROTO-04 | S/D | Functional local receipt/reset/back; all saving/owner/email services deferred |
| Contact and Privacy stubs | PRD extension / shared footer | PUB05, NFR-PRIV-01, COMP-02 | R/D | Functional contact-to-inquiry link; named contact and actual policy absent |
| Staff area | 01 top row; 02 top row | ADM01, CRM01, CRM02, ROLE-01, PROTO-06 | R/S/D | Slice 2 now implemented as in-memory demo; detailed states below; auth/DB/server roles deferred |
| Field app | 01 lower left; 02 bottom row | ENT-01–04, FIN-01–11, FLD01–07, OFS-01–04, PROTO-06 | R/S/D/C | Records/new/queue and manual send/retry simulated; detailed states below; real offline/security/upload deferred |
| Unknown hash / 404 | Shell addition | PROTO-02, NAV-06 | S | Functional return-home link; one focused h1 |
| Mobile/desktop/zoom/reduced motion | All paper alternatives; PRD §6/§22 | NFR-A11Y-01–03, NFR-BW-01–03, PROTO-08 | R/C | Tokenized responsive CSS and reduced-motion-aware press feedback implemented; rendered geometry/screenshots/timing not verified |
| Unlabeled layout panel | 02 lower right | PROTO-07, PROTO-10 | S/C | Dispatch uses this as queue/review list; interpretation still Needs clarification from sketch author |

## Interpretations preserved for FigJam

- Chose the mission-first landing hierarchy, retained split donor/volunteer entry as a band, and added a separate About page with a Home preview. Alternatives remain in both source PNGs.
- “Donate” becomes Work With Us and links to inquiry. “What each $ does” becomes three explicitly separate support categories without amounts or calculations.
- “Sanitize” becomes Basic human needs per dispatch, retaining original naming conflicts in OPEN-QUESTIONS.md.
- Sketch counts, employee figures, money, charts and drawn people are not copied into runtime.
- Wednesday evidence can circle working links/buttons/local form controls and cross out actual submission, maps, reports, metrics, media, auth, admin and field services. DOM checks are not desktop/mobile screenshots or evidence of persistence. Claude QA must add real browser captures; the team must still produce original course board evidence and a deployed database-backed feature.

## Presentation pass (2026-12-01 UTC)

Assistant proposal, authorized for local review: shared palette/type/spacing tokens, asymmetric hero, editorial pillar/support rows, split involvement links, quiet About strip, CSS-only consent-placeholder frames and persistent demo notice. Content, route order, labels, form fields/validation and all R/S/D/C treatments above are unchanged. No TRACEABILITY.csv status changed. [Design evidence and limits](verification/design-results.md); [audit](verification/design-audit.md). Claude QA round 2 subsequently checked slices 1–2; fix2/slice3 browser and physical-device checks remain separate.

## Slice 2 staff states (local only)

All S behaviors are in-memory simulations; all R placeholders are nonfunctional descriptions. No production requirement is Complete. Original client scope is CRM, consent and review; Daniel/team ideas add mentorship/editor/KPI concepts; permission mapping, metric definitions and narrowed field capability remain assistant proposals/open decisions.

| Route / state | Sketch panel | Requirement IDs | R/S/D/C | Observable behavior and limit |
| --- | --- | --- | --- | --- |
| Staff entry + sidebar + role switch + unknown route | Board 1 top row; Board 2 top-left variants | ADM01, IS403-02, ROLE-01–04, PROTO-02/04/06 | R/S/D/C | Entry button, nine links, illustrative Admin/Editor/Viewer, no credentials; login/MFA/server authorization deferred; Reviewer unresolved |
| Welcome computed counts + filtered links | Board 1 just logged in | ADM01, IS403-03 | S/D | New volunteer/mentor, donor/funder, overdue, synced pending counts computed from store; no sketch figures or database |
| Inquiry list, empty filters, role export variants | Board 1 Forms; Board 2 Forms/Overview | CRM02, API-EXP | S/D | Four filters plus overdue; Admin export shown disabled; production deny/log/formula neutralization explained |
| Original/detail/status/owner/notes/contacts/history | Board 1 Admin in a form | CRM01/a/b/c, INQ-16, WF-A, NFR-AUD-01 | S/C/D | All original inputs; trim/lowercase repeat notice; separate inquiries; five statuses; actor/time updates; Viewer masks contacts; relationship remains provisional |
| Public inquiry to staff queue + acknowledgment | Board 1 form journey, PRD extension | INQ-19/20, CRM03, WF-A | S/R/D | Valid demo form enters New/unassigned queue; fixed acknowledgment and staff notification conceptual, nothing sent; real durable/retry handling deferred |
| Aging and possible-spam flags | PRD extension | CRM04 | S/C/D | Five UTC weekdays from received timestamp, no holidays; static spam fixture; rule needs approval, rate limiting absent |
| Static triage Accept/Override + reply approval | PRD extension | AI01, AI02, AIA-01 | S/D | Static suggested fields and rationale, override history, editable reply; demo approval clears overdue, no provider or email |
| Synced pending/approved/rejected review | Board 1 field Review+send; staff extension | ENT-01–04, FIN-01–11, FLD06, WF-B | R/S/D | Shared exported contract and synthetic queue; approve/reject with history; unresolved GPS visible; no real capture/sync or public result numbers |
| Field conflict and approved pending revision | PRD extension | FLD05, FLD06 | S/D | Both versions side by side, explicit choice retained in archive; approved version stays live until pending revision reviewed; no real concurrency |
| Headline draft/save/publish/revisions/restore | Both boards Front-end edit; Board 2 Customization tool | CMS01, WF-C, ED-PUB, ED-01/02/03/SPIKE | S/D | Only Home headline; draft never public; save/publish and restore-to-draft; full visual editor separate spike |
| Consent active/minor-missing-guardian/withdrawn | Both boards Image consent | CONS01, NFR-PRIV-02 | S/D | Giver/date/scope/person/minor/guardian fields, blocked-minor label, confirmed withdrawal; old text restores never reset consent; no real assets/cache revocation |
| Email concept | Both boards Email | CRM03, INQ-20 | R/D | No email sent, delivery-failure/retry services deferred |
| Employees + proposed permission matrix | Board 1 Employee Admin | ROLE-01–04 | R/D/C | Four fictional staff labels; only three roles; field officer capability unresolved; disabled Admin-only management |
| KPI definitions, ledger and university gaps | Board 2 upper-right admin portal and Stats | DASH-01–04, D2I-04, UNI01/b | R/D | Seven No approved data tiles, definitions/safeguards, no charts/numbers; ledger/scoring/milestones explicitly unimplemented |
| Mentorship settings and public concept/off | PRD §20 extension | MENT-02/03/04/09 | S/D/C | Admin-only illustrative toggle; unchanged public nav; no enforcement/audit/intake; concept status |
| Reset across staff/public state | Shared demo shell | PROTO-02 | S | Restores fixtures, roles, content, consent, toggle and receipt; reload also discards memory |
| Accessibility and bandwidth | All admin panels | NFR-A11Y-01–03, NFR-BW-01–03, ED-A11Y, PROTO-08 | R/D | Claude QA round 2: 31 routes at 375/1280, axe 0, 12 mobile Lighthouse A/P 100; ~81 KiB. Headless/simulated only. Fix2/slice3 need fresh browser QA |

The original sketch layouts remain alternatives, not added route systems. Front-end edit maps to Content, Forms to Inquiries, Overview to Home, Stats/KPI to Dashboard. Numbers and financial examples are omitted. Slice 3 now uses that contract for field capture and manual simulated queue/send actions. The slice-2 contract alone was not field-input UI evidence; A2 corrected FIN/ENT to planned before their final slice-3 classifications.


## Slice 3 field states and fix round 2

Committed locally on daniel/prototype-lofi by the Claude orchestrator after each build round (see git log); not pushed, no PR, not deployed.

| Route / state | Sketch panel | Requirement IDs | R/S/D/C | Observable behavior and limit |
| --- | --- | --- | --- | --- |
| Every field route: officer/network/failure and shared-phone policy | Boards 1/2 low-bandwidth panels; PRD extension | USR-05, OFS-01–04, FLD01 | R/S/D | Simulated officer and toggles; minimum cache, private drafts, shared-phone risk, reauthorization/revocation and deliberate sign-out notices. No auth, device cache or sign-out implementation |
| Records + New | 01 lower-left; 02 lower-left/second panel | WF-B, ENT-01, PROTO-06 | S | Each fictional record shows project, type, date, ID, sync and review state; + New routes to form; details disclose metrics/note/consent |
| New details + metrics | 02 bottom third panel text/toggle/textarea | FIN-01–06, ENT-01–04 | S/R/D | Required project/pillar/type/date; active metrics; required business currency SBD/USD and month; optional visit hours; always unresolved location, never GPS |
| Photos, per-person consent, note, recorder, review | Same new-entry panel | FIN-07–11, CONS01 | S/R/D | Photo upload disabled; stories require every name/checkbox; optional minor/guardian guard; note; read-only simulated recorder/Pending. No actual consent provenance |
| Invalid/new form focus | PRD extension | NFR-A11Y-01, FIN-01–11 | S | Focused summary/inline links; repeated submit focus, type conditionals; no hidden metric values queued |
| Push to Queue + qualified save notice | 02 Push to Queue; 01 Records | FLD02, FLD03, ENT-01 | S/D | UUID, Queued/Pending, session-only data; explicitly nothing stored. Reload loss intentional; no storage failure simulation |
| Review/send offline + online + failure + retry | Boards 1/2 Review+send; 02 unlabeled lower-right interpretation | FLD03, FLD03a, FLD04 | S/D/C | Offline stays Queued; Online one-second Syncing to Synced or Failed; manual per-record Retry; disconnect returns Queued; no automatic reconnect send, background or resumable uploads |
| Synced record to staff | PRD Workflow B extension | WF-B, FLD05, FLD06 | S/D | Pending records in existing staff review; approve/reject; existing conflicts and pending revisions retained; no public counts or server permissions |
| Reset during send/draft | Shared shell | PROTO-02, FLD02 | S | Cancels timers; clears draft/toggles/notices and restores one queued plus three staff fixtures |
| Focus, live status and mobile styling | All panels | NFR-A11Y-01–03, NFR-BW-01–03 | R/S/D | DOM focus/live state, token contrast and artifact size checked; physical Android, screen readers, rendered 360/1280 reflow, current Lighthouse/axe and slow-3G NOT RUN |

A1–A9 corrections: retained focus for all removed admin review/consent/revision buttons, filtered-card outcome focus, stable empty status region, inquiry row IDs nowrap, below-h1 public notice/typed Home prop, reset-triggered notice exception, mobile staff disclosure and deliberate status/owner Update. New browser verification remains Claude QA's next step. Scores from Claude QA rounds 1–2 are historical prototype checks, never WCAG conformance or production proof.


## Local visual editor update — November 30, 2026 (Mountain)

The earlier one-headline CMS limitation is superseded by a three-page registered-section editor: live preview, text/media controls, insert/reorder/duplicate/hide/remove, constrained theme/spacing, undo/redo, saved drafts, revision history and local publish/restore. Public rendering uses published documents only. Full CMS01/PRD §22 production acceptance remains deferred: in-memory data is erased on reload/reset, roles are illustrative, no server/private preview/upload/concurrency/caching enforcement exists. See the visual-editor handoff and `verification/editor-checks.mjs`; traceability rows record the bounded implementation without marking production requirements complete.
