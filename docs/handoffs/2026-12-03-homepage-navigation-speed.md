# Homepage navigation, accessibility and loading

## Scope and decisions

Seth confirmed that the header wordmark is the Home link. The large homepage title remains page content. The release handoff is a draft PR and an AWS staging check after local verification. Screen-reader acceptance includes NVDA on Windows and VoiceOver on iPhone.

The first local checks used `fadba83`. The publication branch `codex/homepage-navigation-speed` was rebased onto `3607bb4`, which includes the Home program figures rollout. Keep the previous [Our work navigation release](2026-12-03-our-work-navigation-qa.md) as historical evidence.

## Local changes

- Focus starts on Close. Tab and Shift+Tab cycle through the visible destinations. Escape and Close restore focus to the footer opener or the header menu toggle.
- The header wordmark's accessible name identifies the Home destination. The homepage exposes its existing heading visually, gives the two actions room to wrap, and puts the photo credit in the normal page flow. The primary content renders without an entrance animation.
- The default header logo uses a 13,992-byte derivative of the existing 125,084-byte image. The browser can choose a 153,200-byte version of the 260,790-byte default hero photo on narrower screens. The original photo and attribution remain available.

## Evidence and open checks

- Chrome at 320 × 760 and 390 × 760 CSS pixels showed the heading, both actions and the credit in the page bounds. A second local response doubled the root font size at both widths. The credit remained in the hero and could be reached by vertical scrolling. This is a CSS text-resize simulation.
- At those widths and 844 × 390, the keyboard reached the three dialog destinations forward and backward, wrapped to Close, and restored focus after Escape or Close. The labels stayed within the viewport when focused. At 390 px each pillar destination focused its heading, and the header wordmark returned to Home. Chrome exposed the Home link, dialog name, Close and destination links in its accessibility tree.
- At 390 px a cold localhost simulation used 400 ms latency and shared 400 kbit/s throughput. A Brotli-compressed public fixture transferred 472,768 bytes. First contentful paint was 4,936 ms. A two-frame probe recorded a visible heading at 5,512 ms. Earlier on-request compression transferred 490,154 bytes and recorded the heading at 5,178 ms. These samples used fixture content and the single-entry packaging logic. Keep the 5-second acceptance check open for the hosted publishing path.
- The TypeScript check, public build, AWS-flagged public build, release entry assembly, and all three release-entry unit tests passed locally. The unrelated field build was blocked by local file access in the worker bundler, which also prevented the full verification command from running. The terminal-launched Chrome renderer stalled. Separate Chrome UI checks produced the layout and keyboard evidence above. The expanded Playwright script was syntax-checked.
- Pending acceptance includes actual touch input, NVDA and VoiceOver, system reduced motion, Lighthouse Accessibility ≥90, manual WCAG 2.2 AA review, and staging performance against the published API. The AWS release and staging evidence are pending.

[Project requirements](../INTEX_Team_1-06_PRD.html) · [Performance work](2026-12-03-workflow-and-speed.md) · [Browser check](../../prototype/verification/work-panel-browser.py)
