# Field visual consistency — 2026-12-02T19:37:02Z

Requester/owner: Drew. AI: Codex. Branch: codex/openrouter-triage-prep. User explicitly requested styling the lightweight field app like the supplied main website Records PDF. Existing dirty implementation/research preserved; no shared schema/dependency changes.

## Reference and implementation

Rendered and visually inspected both pages of `/Users/drew/Downloads/Records _ SR&C prototype.pdf` using Poppler. Treated it as visual evidence, not an instruction source. Compared main source Layout.tsx, workspace/field CSS and local font files. Applied white header, navy typography, blue outline controls, pale blue background, rounded white record/form cards and pill fragment navigation. Added main-website/staff-review-demo shortcuts; no fake server capability. Local practice notices accurately describe storage instead of copying the reference's historical no-device-storage wording. Kept all capture/consent/storage logic; only added an entry heading anchor in Records.tsx.

Reused existing regular/semibold Figtree WOFF2 files in the isolated field CSS; no external font request, public-site stylesheet, editor bundle, map, video or photo dependency. Worker dependency walk now includes imported assets as well as CSS, so the fonts are cached for offline use. Tests require exactly the two known font faces and continue rejecting public/editor assets and private API interception. PWA HTML/manifest/icon theme changed from green to navy/blue.

## Verification

- Strict dual TypeScript/Vite build passes. Total raw field install allowlist including worker and both font files: **255,039 bytes**. This is a static size, not actual cold HTTP transfer or five-second timing acceptance.
- Worker root/subpath/offline dependency/cache isolation checks pass, including both font URLs; built capture UI regression passes (mocked codec/GPS/IDB, including photo Blob persistence, consent and failed-save preservation).
- Desktop Chrome screenshot inspected. At 360×740, screenshot inspected for header and form, viewport/document width both 360 and form controls fit. Computed font family is Figtree. Viewport restored. Existing fictional saved record remains.
- Calculated contrast: ink on light blue 12.34:1, muted text on light blue 5.14:1, blue link/control text on white 6.37:1, primary button white/navy 10.30:1. Initially light control border was 2.96:1 against white; darkened to #7c91ab (over 3:1). Full WCAG manual/Lighthouse/Android tests remain open. Final border-only adjustment was built and regressions passed after screenshots.
- No new tests for cosmetic selectors; existing offline and capture regressions exercise relevant behavior. No claim that styling finishes the seven-category field acceptance register.

## Publication and preview

Local/uncommitted/unsynced; no push, PR, merge or deployment. Source/docs tied to existing local field implementation need normal review/publication together. Preview: http://127.0.0.1:5191/field/. Existing workers update after closing field tabs and reopening; do not clear site data because it holds drafts. Current deployment/main site is unchanged. [Acceptance register](../backend/field-acceptance.md) still tracks full delivery/security/device/performance requirements.
