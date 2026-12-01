# Web Interface Guidelines audit

Reviewed local pinned `web-design-guidelines/references/web-interface-guidelines.md` against all slice-1 source, 2026-12-01 UTC. No remote rules fetched. Locations below refer to the final design source. Source audit completed; browser acceptance remains pending.

| Finding / location | Fixed? | Result |
| --- | --- | --- |
| `src/app/styles.css:93` - hover previously applied to touch devices | Yes | All hover rules gated by hover + fine-pointer capability. |
| `src/app/styles.css:9` - no intentional tap highlight or press state | Yes | Transparent tap highlights only on links/buttons; visible active feedback. |
| `src/app/styles.css:17` - headings lacked balanced wrapping | Yes | Balanced system-serif headings, overflow wrapping, token type scale. |
| `src/app/styles.css:16` - focused targets need clearance from sticky demo notice | Yes in code; browser not run | Scroll margin/padding, high-layer skip link, 3px offset outline; QA must check 320px and 200% zoom. |
| `src/app/styles.css:86` - invalid outline could compete with keyboard focus | Yes | Explicit higher-specificity focus rule preserves full green outline outside error boundary. Inline error copy remains. |
| `index.html:8` - browser chrome had no matching theme color | Yes | Theme color matches mist banner; explicit single light theme. |
| `src/app/styles.css:62` - last About item left an unpaired half row | Yes in code; browser not run | Odd final factual section spans both desktop columns; mobile is one column. |
| `src/routes/public/Inquiry.tsx:57` - phone uses text instead of tel/inputmode; email has no explicit spellCheck=false | No, deferred | Existing PRD field types and inquiry implementation intentionally unchanged by presentation-only assignment. |
| `src/routes/public/Inquiry.tsx:68` and `:71`–`:75`; `src/components/FormControls.tsx:15` - some controls lack name attributes | No, deferred | Existing labels/IDs and state handlers work; form-level autocomplete=off retained. No native submission exists. Record for later form-specific work. |
| `src/routes/public/Inquiry.tsx:61`; `src/app/App.tsx:19` - no unsaved-navigation warning or reset confirmation | No, deliberate deviation | Preserve authorized immediate reset, in-memory lifetime and back behavior; adding dialogs changes slice-1 behavior. |
| `src/routes/public/Pages.tsx:17` - two existing decorative arrow characters are not individually aria-hidden | No, deferred | Preserve exact labels; separately hidden arrows elsewhere retained. Review accessible-name pronunciation in QA. |
| `src/app/Layout.tsx:12` - wordmark lacks translate=no | No, deferred | Text wordmark preserved; localization outside this presentation pass. |
| `src/routes/public/Pages.tsx:15` and `Inquiry.tsx:84` - existing sentence case, straight apostrophes and em dashes differ from skill copy prescriptions | No, deliberate deviation | User explicitly required unchanged copy and labels. No copy rewrite. |

Source passes: semantic links/buttons, labeled controls, hierarchical headings/landmarks, skip link, route heading focus, focused error summary and links, polite status announcements, all controls still have change handlers, no paste blocking, safe bounded input lengths, no autoplay/gestures/remote assets, explicit native select colors, 16px input token, scalable viewport, no 100vh, no outline removal, no transition:all, no JS scroll animation or layout measurement. No modals, large lists, loaded images, async submissions or SSR hydration to audit. The public document keeps normal scrolling; default viewport-fit keeps content inside browser safe areas.

Reduced motion: `src/app/styles.css:99`–`:122` gates 120ms transform press feedback under no-preference; reduce disables every animation/transition and press transform. Keyboard focus/press has no transform; hover color changes are immediate. Forced-colors removes texture and restores link decoration; native control rendering still needs browser review.

## Emil polish review

| Before | After | Why |
| --- | --- | --- |
| Static successful-state buttons | 120ms press transform, immediate hover/active colors | Acknowledge pointer press without delaying navigation or keyboard actions. |
| Generic bordered grids | Open program/support rows, asymmetric hero, split involvement, quiet About strip | Give content types different visual roles while keeping reading order. |
| One-off CSS values | Shared semantic tokens and three purposeful radii | Later admin/field slices can reuse a coherent foundation. |
| Dashed grey photo box | CSS texture and solid, readable consent-placeholder label | Express the intended photo space without inventing imagery. |

Browser-only audit items are **not run**: actual target geometry, contrast of native control internals, banner/focus occlusion, 375px/1280px composition, 320px reflow, 200% zoom, real-device touch/keyboard behavior, screen-reader announcements, Lighthouse and slow-3G timing. These remain acceptance gates, not inferred passes.
