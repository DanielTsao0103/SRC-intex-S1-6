# Independent site polish review

Date: 2026-12-01. Reviewer: Codex QA subagent. Scope: local SR&C public, staff, field and editor routes. Root owns browser inspection, broader visual refinements and shared-brain integration. No deployment, commit or push was performed by this reviewer.

## Result and evidence

The integrated TypeScript/Vite build passes (87 modules). All 11 verification suites pass against that build: `dom`, `admin`, `field`, `fix2`, `fix3`, `polish`, `journey`, `editor`, `builder`, `direct-manipulation` and the new `site-polish` suite. Run each with `node prototype/verification/<name>-checks.mjs` from the repository root. The direct-manipulation suite separately bundles its actual source harness; the other suites inspect built behavior and/or current source contracts as documented in each script.

The new `prototype/verification/site-polish-checks.mjs` checks 42 route states including conditional inquiry types, staff inquiry details, field pages, unknown paths and the editor. It checks one main landmark and page heading, named form/button controls, image alt attributes, unique IDs and resolvable ARIA references. It also exercises each regression below using actual React handlers. The existing public DOM suite resolves all 34 internal destinations observed in its route sweep. Existing editor/builder suites continue to cover drafts versus publication, route aliases, page lifecycle, imports, history, role guards and breakpoint data isolation.

Source review covered every route module under public/admin/field, existing editor contracts and the new IslandStory/Pages/SocialPresence content. Country context is visibly separated from proposed SR&C work; no delivered projects, achieved self-sufficiency, verified impact, official social accounts or active partnerships are fabricated. Source links and external links have descriptive text and safe new-tab relationships. This reviewer checked the presentation/source structure; root's research is the verification authority for current country facts.

## Findings fixed, in priority order

1. **P2 — Duplicating Ways to support produced duplicate ARIA target IDs and coupled both pickers.** `Home.tsx` now renders a dedicated `SupportSection` with per-instance `useId` and local selected state. Registered editable element IDs remain inside the original section context. The regression publishes a duplicated section, checks unique IDs and control-panel associations, switches one picker and verifies the other remains unchanged.
2. **P2 — Changing a story participant from minor to adult left an error-summary link to a removed guardian field.** `NewEntry.tsx` now clears that conditional validation error when the minor checkbox changes. The regression starts from an invalid submitted story and confirms every remaining error link resolves after the change.
3. **P2 — A retained field-review card announced the same action through two live regions.** `FieldReview.tsx` keeps the parent live status as the single authoritative announcement; the per-card notice remains ordinary visible text. A queued fixture is sent, then approved, and the regression verifies exactly one approval live region. Spoken output itself was not measured.
4. **P3 — The inquiry phone field requested the ordinary text keyboard.** `Inquiry.tsx` now uses `type="tel"` and `inputMode="tel"`. The emitted attributes are verified; native iPhone/Android keyboard behavior is not directly measured.

Source edits were explicitly assigned by root and limited to those four files. New social/story content in Home was preserved.

## Test maintenance

The original `fix2` assertion required the privacy disclosure to be the H1's immediate sibling. The redesigned privacy page places it in its own content section. The assertion now requires the full fictional-input/no-send/no-durable-save disclosure to exist inside main and follow the page heading.

The original DOM suite's initial fixed 25 ms wait failed once under 11 simultaneous Node processes before the first React title effect. An unchanged isolated rerun passed; observed title and H1 matched exactly. The suite now waits up to one second for the first title effect, then preserves the original H1/title assertion. Both updated suites pass. No application title contract was weakened.

## Limits and remaining work

These are source/DOM and deterministic simulated-event checks. They do not establish CSS proportions, contrast, responsive overflow, actual touch capture, iframe zoom geometry, screen-reader speech, Lighthouse scores or WCAG conformance. Root owns actual browser evidence and responsive visual review. No real iOS/Android devices were used by this reviewer.

Editor session persistence, authenticated production roles, server publication, payments and real submissions remain outside the local prototype. Passing illustrative role guards does not prove server authorization. No new unresolved high-impact defect remained from this review after the fixes above; that is scoped to the exercised routes/contracts, not a claim of comprehensive production readiness.
