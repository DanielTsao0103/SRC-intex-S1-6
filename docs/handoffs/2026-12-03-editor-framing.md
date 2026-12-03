# Website editor coverage review

[Staff instructions](../../prototype/EDITOR-GUIDE.md) · [Compatibility release](2026-12-03-page-delivery-and-photo-compatibility.md) · [Draft tracking](https://trello.com/c/Wc1jjmpm)

## What staff can change

The three affected routes gain 24 individually selectable text targets. Each supports the existing text, style, position, preview and undo controls. The new keys identify their meaning and stay stable if a developer reorders those cards. The controls write into the existing section element map. There is no database migration.

| Screen | Targets before → after | Staff controls | Remaining boundaries |
|---|---:|---|---|
| Home | 50 → 50 | Masthead, actions, purpose, pillar introductions, partner copy, FAQ, social descriptions and eligible photos | The partner ribbon, names and actual logo assets stay fixed. The hidden support section and carousel need their own editing flow. Impact totals, official platform destinations, gallery evidence and attributed photos stay with their sources. |
| Work With Us | 34 → 40 | All six donor and business talking points now have direct controls. Existing paths, actions and introductory text remain editable. | The three incomplete university prompts retain their markers. The payment link and disclosure, transaction behavior, statistical claims and accountability definitions stay fixed. The funding list and short volunteer prompt need separate copy controls. |
| Volunteer | 31 → 31 | Intro, cards, service-section text, links and final invitation | Program identities, external references on containing cards, placement conditions, photograph captions and consent details stay fixed. |
| About | 24 → 35 | Core values heading and five pairs of titles and descriptions are newly selectable. Other fields include history, mission, pillars and call to action. | Founder records, named partners, pending client facts and registration details stay fixed. |
| Businesses | 6 → 6 | Page heading, introductory text, featured headings and partnership call to action | Pilot names, plans, statuses and numerical or historical claims stay with their sources. |
| Three pillar pages | 36 → 36 | Each has 12 controls for heading, intro, picture, three program descriptions and two actions. | Figures, dated results, sample projects, illustrative stories, photo credits and requests for missing consent stay fixed. |
| University project board | 11 → 18 | Newly editable expectations heading and three pairs of headings and descriptions, alongside introduction, steps and inquiry links | Sample board entries, status and filters, eligibility gaps and missing rubric details stay fixed. No application processing was added. |
| Mission video | 6 → 6 | Header, introduction, photograph, feature title and About action | Production status, absent-film notice and credits stay fixed. |
| Contact | 10 → 10 | Opening copy, two card titles, descriptions and action labels, social heading | Addresses and telephone links, inquiry types, platform identities and placeholder notices stay fixed. |
| Privacy | 1 → 1 | Current heading | The inquiry retention, consent, contact and payment statements stay in the product. |
| Impact | 1 → 1 | Heading layout in the hosted editor | Impact wording, amounts, results, dates, chart, samples and sources remain outside manual text controls. |

A target here means a distinct page, section and data-edit-id combination in the initial render. The total rises from 210 to 234, including photo selectors, screen-reader fields and the layout-only impact heading. It is not a count of editable strings or evidence of freeform editing.

## How the pieces fit

- The public components in `prototype/src/routes/public/Pages.tsx` opt narrative card groups into editing. Groups without an edit ID still render source-owned facts. In `Journeys.tsx`, only points with explicit keys opt in. These registrations have no routing, styling, permission or billing effects.
- `prototype/src/editor/registry.tsx`, `registryData.ts` and `PageComposer.tsx` govern how a page maps to sections. Static story pages currently wrap the original layout in one built-in section. Editing a card does not make it independently reorderable. Staff can add sections around registered content. Nested composition, arbitrary typefaces, editing the underlying photo file and changing all background art remain separate work.
- Shared menu and footer fields live in website settings. Layout structure, mobile menu behavior, organization marks and sample social destinations remain component-owned. `prototype/src/app/App.tsx` dispatches login, intake, receipts, mentorship and field tasks outside the standard page registry. The Solomon Islands template is archived by default. These flows are outside the 13-screen comparison.
- `deploy/beanstalk/editor.mjs` checks availability against reviewed library records, reads eligible publications through safe_public_content and handles field-linked records separately. The exercise in `consent-practice.mjs` is a synthetic workflow. Neither the exercise nor new copy controls establish permission to publish original photography. Existing sample or pending content still needs human review before a real launch.

## Focal points

The canvas measures the visible crop only for a loaded, registered, covered image. The inspector uses the library original and its aspect ratio. A drag previews a transient point. Releasing commits one history entry. A tap, keyboard nudge or pair of exact percentages uses the same document properties. Replacing a picture clears all size overrides for its former focus in one edit. The underlying file, credit, alternative text, permissions and publication review remain intact.

Deploy this control only after every instance accepts the paired coordinates. Save work and reopen old tabs to pick up new controls. If the picker must be withdrawn, return to the compatibility release. Keep the existing stored versions.

## Local verification

- The integrated hosted build passed 25 frontend suites, 16 delivery checks, a package boot and 19 PostgreSQL checks. Staff scans included 58 automated accessibility checks and 72 enlarged text layouts with no horizontal document overflow. The 60 visitor comparisons matched content, links and geometry.
- In a fresh, isolated HTTPS app with PostgreSQL, run `prototype/verification/hosted-editor-framing.py` and `hosted-editor-canvas.py` on separate fixtures. Drag, touch, keyboard, exact placement, narrower overrides, Undo, replacement, private reload and independent visitor readback passed. The published synthetic photo kept its source credit and alternate text. A different fixture confirmed review holds, section reselection and revision recovery.

- Compared production-mode demo bundles with and without these controls in Chromium, using loopback assets only. At 390, 768 and 1420 CSS pixels all 39 comparisons matched for text, links, image paths, labels, alternate text and element bounds rounded to whole pixels. All nine before/after full-page PNG pairs on changed routes were byte-identical with motion disabled.
- At 390 and 1440 CSS pixels selected and edited all 24 new targets, checked each preview and the resulting session-only public view, and ran Undo and Redo once per page. The test used synthetic values in disposable browser state. Neither a live publication nor an AWS persistence check occurred in this review.
- TypeScript passed. The complete existing verification runner passed all 25 suites and rebuilt the normal staff-gated artifacts. The default JavaScript bundle grew by 204 bytes in a local gzip comparison.

## Inspector and recovery

- Text size now sits beside weight. Letter spacing and line height appear together. Alignment takes one click. Native number controls start from the rendered or inherited size. Focusing and leaving the field does not create an override. Clear a number to inherit.
- The earlier keyboard and mouse steppers changed a 100 px title to 8 px. After the correction Chromium incremented the title to 101 px with both controls. WebKit keyboard checks stepped from 100 to 101 and from 40 to 41 in a narrow preview. Measurements remain transient until committed.
- Selecting a text element in the canvas supports arrow keys to move, Shift for a larger step, Enter to edit and Escape to return to the section. Cancelling a drag also cancels the pending pointer release. Text inputs retain native keyboard behavior.
- See [first draft recovery](2026-12-03-first-draft-recovery.md) for the missing template recovery flow and corrected published and archived labels. The hosted save and publish actions remain distinct.

## Prior release and open reliability issue

[Inquiry release #59](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47087124398) completed its update at 10:42 UTC. All 17 database and staff checks passed. Green readings at 10:44:59 and 10:45:10 followed interim Red and Yellow readings. All 69 production files matched the reviewed artifact. During the monitored rollout, 2,253 HTTP samples and 534 browser rounds succeeded. The hosted Admin search isolated one archived synthetic row. The live download could not be confirmed when browser control expired. The local CSV test passed, including cancellation and retry.

**Reliability remains open.** Between 12:06 and 15:27 UTC, well after that release, three clients recorded a combined 16 HTTP 502 responses on Home, readiness or published page reads. These are sampled responses and may include concurrent observations. Separate connection failures without an HTTP status are counted separately. Investigate load balancer and target metrics and proxy logs for those minutes before calling this resolved. Alert destinations are unchanged.
