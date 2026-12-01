# Landio-inspired prospective collaborator strip

Requester/owner: Daniel Tsao. Tool: Codex desktop. Date: 2026-12-01. Existing dirty local main checkout preserved; app code remains uncommitted, unpushed and undeployed.

## Confirmed direction

Daniel requested Landio’s animated scrolling brand section with organizations SR&C hopes to partner with: HXP/HEFY, BYU-Pathway Worldwide, TalentStorehouse, BYU in Provo, BYU–Hawaii, BYU–Idaho, The Church of Jesus Christ of Latter-day Saints, and other relevant humanitarian organizations. These are aspirational connections, not verified relationships. Copy explicitly says “Prospective collaborators. No partnership or endorsement is confirmed.” No outreach was sent.

## Reference inspection and local implementation

Inspected https://landio.framer.website/ rendered DOM/computed CSS and fetched its published HTML. Its logo strip uses repeated list items, a horizontal flex track with 100px gaps, approximately 27–30px logo heights, 0.65 logo opacity, overflow clipping and a linear mask fading through 12.5%/87.5%. The observed strip viewport was 1100x81px. This is published DOM/HTML evidence, not access to the template’s original React/TypeScript project.

The local adaptation uses a navy section after the homepage introduction, a 64-second linear CSS transform loop, two equal 2405px groups at desktop, 80px gaps (48px on small screens), muted white logo treatment and edge fades. Animation pauses on logo-strip hover or the Pause button. Resume works without requiring focus to leave the button. Reduced-motion CSS replaces the loop with a static wrapped list. Repeated graphics are hidden from assistive technology. A disclosure offers nine readable official organization links and topic descriptions. No third-party runtime, embed or new dependency.

The section is registered in the website editor with editable heading/body, reorder/hide and responsive section controls. Editing mode shows a stable logo arrangement; the prospective-status statement remains outside editable text fields. Eight official-source logo assets are local; the Church uses a plain-text name treatment because its official symbol/wordmark usage is specifically restricted. Artwork ownership and publication permissions are not inferred from public download access.

## Sources and candidate rationale

- HXP: https://hxp.org/ and https://hxp.org/about/ — official history confirms HEFY/HXP are the same organization. Show once, with “Formerly HEFY.”
- BYU-Pathway Worldwide: https://www.byupathway.edu/ — source of its official header and BYU–Hawaii/Idaho footer logo SVG assets.
- BYU Provo: https://www.byu.edu/ — official header logo SVG.
- BYU–Hawaii: https://www.byuh.edu/ and BYU–Idaho: https://www.byui.edu/ — official identities verified.
- TalentStorehouse: https://www.talentstorehouse.com/ — SVG wordmark paths extracted from the public official Logo component; no executable third-party code included. This is an employment connection candidate, not asserted to be a charity.
- Church: https://www.churchofjesuschrist.org/serve/caring?lang=eng ; identity usage reference: https://guide.churchofjesuschrist.org/copyrights-permissions-and-publishing-information?lang=eng . Plain text used, not an official symbol replica.
- World Vision: https://www.wvi.org/solomon-islands/our-work — assistant-suggested candidate based on education, wellbeing and livelihoods work in the Solomon Islands. Official logo asset referenced by https://www.worldvision.org/.
- UNICEF: https://www.unicef.org/pacificislands/ — official regional header logo. Candidate relevance: https://www.unicef.org/pacificislands/stories/restoring-dignity-teachers-solomon-islands-are-advocating-safe-sanitation-and-clean-water .

Exact asset URLs and retrieval date: prototype/public/images/organizations/sources.json. Public availability is not a blanket reuse license. Before a real affiliation display or release, the team must confirm the actual relationships and appropriate brand permissions. No outreach or partnership confirmation is implied.

## Files and verification

Added components/ProspectiveCollaborators.tsx, styles/collaborators.css and eight logo files with sources.json. Updated Home.tsx, editor/model.ts and PageComposer.tsx to register the new homepage section. Editor regression section-count assertions now account for the added section.

TypeScript/Vite build and public DOM, editor and builder regression suites passed. git diff --check passed. Browser verified all eight images loaded, nine official directory links, continuous transform movement, equal loop-group widths, Pause/Resume, narrow 480px viewport without horizontal document overflow, and the editor’s stable preview with heading/body fields. Reduced-motion behavior inspected in CSS; no physical device, full accessibility/performance audit or affiliation/licensing approval claimed. Total logo directory is approximately 84KB on disk.

Next owner: Daniel reviews visual direction; team owns verified relationships, brand permissions and eventual production release. Documentation-only shared-brain publication does not publish this app implementation.
