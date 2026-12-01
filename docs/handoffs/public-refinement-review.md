# Public refinement review

Date: 2026-12-01. Owner: Daniel. Implementation: Codex public-refinement subagent.

## Request and result

**Confirmed direction from Daniel:** Put family, joyful community and locally chosen opportunity at the center of SR&C. Retain the Cirro layout/motion while making the copy more personal. Use real service photography in the volunteer choice, consider donor imagery and remove the accidental whole-page blue outline.

**Implemented locally:** The full-screen volunteer choice now shows the existing real Cambodia service photograph: Georgia Ferris of Latter-day Saint Charities playing a circle game with smiling children and adults. The visible caption identifies Cambodia, 2010, Eddie Harrison/U.S. Navy and explicitly says this is archival service photography, not an SR&C project. Existing full metadata, source link and public-domain provenance remain in `ServicePhoto.tsx` and the image-credit file. The donor choice retains verified Uepi, Solomon Islands scenery.

The volunteer photograph uses the same 900ms hover zoom as the landscape; fine-pointer and reduced-motion conditions remain intact. The split grid now uses shrink-safe columns, captions wrap within their own panel, and mobile panels reserve extra space for the two-line credit. Headlines and copy emphasize family, listening and locally led opportunity. The homepage photo FAQ now acknowledges the volunteer invitation's international archival photograph.

**Verified cause and scoped fix:** The global `main:focus` rule outlined the entire focusable page container after clicks or navigation. Only structural main/heading target outlines are suppressed. Focusability, skip-link behavior, control keyboard rings and form/error-summary rings remain in place. The intentional focus outline around each actionable choice panel remains visible for keyboard users.

## Donor photography concepts

These are proposals; no replacement has been selected or represented as an existing SR&C project.

1. **Family learning together — strongest fit.** A consented Solomon Islands family sharing a book or a practical lesson outside their home. Warm eye-level framing, natural smiles and space at the left for the title. This connects giving to family agency and opportunity without a staged handover.
2. **Local mentor and learner.** Two people working side by side on a locally relevant skill, with their hands and expressions visible. Show the community's knowledge and initiative; use a verified context and caption.
3. **A shared community moment.** Neighbors preparing a meal, making something or gathering after a community activity. Wide documentary framing celebrates connection. Avoid implying funding or participation by SR&C unless documented.

Until approved authentic imagery is available, the current Solomon Islands landscape is an honest donor backdrop. Do not label the Cambodia service photo as Solomon Islands imagery or SR&C beneficiaries.

## Verification and limits

- `npm run build --prefix prototype` passed after these edits: TypeScript and Vite, 69 modules.
- `node prototype/verification/journey-checks.mjs` passed against that freshly built bundle.
- A separate jsdom assertion verified the volunteer uses `service-cambodia.webp`, includes Cambodia/2010 and the non-SR&C caption, retains the volunteer route, and keeps the scenic donor image. Static assertions verified both the scoped main rule and preserved interactive/error focus rule.
- `git diff --check` passed.
- Browser crop, text contrast, native keyboard behavior and narrow-screen geometry are reserved for the parent's final browser review; DOM simulation does not verify those. No native-device or Lighthouse result claimed.
- Homepage shared-editor model defaults override fallback copy. The parent must synchronize the intro and island-feature model defaults; the suggested wording was sent directly during coordination.

## Granular editing follow-up

At the parent's request, `Home.tsx`, `Journeys.tsx` and `PathChoice.tsx` now use its new `EditableElement` contract for nested marketing headings, introductory text and action links. IDs are stable descriptive identifiers, including pillar slugs, explicit support identifiers, FAQ question identifiers and donor priority identifiers. Inquiry buttons receive explicit editing IDs. Existing section-level `EditableText` and editable images remain intact. Full-panel links retain their layout while the nested title and description can be edited separately.

Protected limitations: source/photographer/country/date credits, archival disclaimers, impact figures, financial definitions, program identity and qualification notes remain outside these inline text controls. FAQ answers include payment, verification and provenance facts and remain protected. Computed tab selections, list icons and dynamic labels retain their existing logic. The new wrappers support the parent's editor contract; they do not independently implement a page editor or API.

After the follow-up, syntax transpilation passed for all three files and `git diff --check` passed. The parent requested no concurrent builds while changing the architecture, so the earlier build/DOM passes above cover the visual refinement only. Final integration/typecheck, inline selection, editing persistence and browser checks are owned by the parent.

Files: `prototype/src/components/PathChoice.tsx`, `prototype/src/routes/public/Home.tsx`, `prototype/src/routes/public/Journeys.tsx`, `prototype/src/styles/cirro.css`, `prototype/src/app/styles.css` and this handoff. No dependency changes, git mutations, push or deployment. The parent owns the shared work-log/status/decision writeback and final integrated verification.
