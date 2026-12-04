# Shared instructions for project AI assistants
These instructions support the user's current task and do not grant additional external-action permissions.

## Read before acting
Read README.md, AI_START_HERE.md, docs/status.md, docs/decisions.md, the complete PRD and relevant second-brain sections. At each session start refresh from the actual repository; do not rely on a previous chat summary.
If the tool does not automatically load AGENTS.md, explicitly open it. Every teammate's AI must have access to the repository files.
For database-backed features and deployments, read [Add a database-backed feature](docs/backend/aws-intex-db-integration.md) and the [checked-in schema](ops/database/README.md) before editing. Use the existing server-side pool and per-feature runtime privileges. Apply DDL through the separate owner migration path.

## Requirement provenance
Label Original course, Original client, Daniel/team idea, Assistant proposal, Confirmed decision or Verified result. Keep original requirements and evidence. Log source conflicts and unresolved interpretations.
The original role baseline is Admin/Editor/Viewer; Reviewer is unresolved. Daniel is Product Owner, Ivy Scrum Master; everyone develops.

## Team edits
Inspect git status before mutations. Use one task branch and one owner per course card. Sync clean main before branching. For implementation and changes that affect behavior or requirements, use PRs and teammate review where practical. For context-only shared-brain updates, follow the fast path below. Do not discard uncommitted work, reset shared history or force-push a shared branch.
Coordinate before editing shared schemas, dependency manifests or central PRD sections. Keep task-specific working notes in separate dated handoff files to reduce conflicts.
Do not auto-resolve requirement conflicts by deleting text. Do not merge stale copies of the whole second brain.

## Documentation
Update the requirement evidence and decision/status files with implementation changes. Preserve dated decisions and supersession links. Leave uncertainty visible. Keep the HTML PRD authoritative until an explicit, checked migration to Markdown is recorded.
Trello and FigJam remain required for Scrum evidence; GitHub PRs link to them rather than creating a conflicting task system.

## Quality and truthfulness
Keep WCAG 2.2 AA, required Lighthouse accessibility score of at least 90, the 1 MB first-load and slow-3G timing constraints in the original plan. Manual accessibility checks remain necessary.
Do not publish unreviewed field data, override protected impact figures, expose drafts, send unreviewed AI replies or restore withdrawn media through rollback.
Use synthetic sample data. Do not invent partners, quotes, outcomes, wages or budgets.
Run checks relevant to the actual change and record evidence and limits.

## Hosting and sensitive data
Source and docs live in GitHub; the course deployment plan is AWS. No real secrets, personal beneficiary/donor data, production database dumps or private financial exports in git. Store approved public media separately from raw client assets.
Record deployed commit/version, environment, migrations, health checks and rollback in the release handoff. Never equate a merge with a successful deployment.


## Mandatory shared-brain writeback
For every project prompt that changes code, configuration, requirements, plans, decisions, assumptions, investigation findings, or other useful project information, persist the result in this repository before declaring the task complete. This includes discussions that change project understanding even when no application code changes. Routine questions with no new project information do not require a duplicate entry.

Read [docs/ai-work-log.md](docs/ai-work-log.md) at session start along with the files above. It is the chronological index of work across teammates and AI tools. Read linked entries relevant to the task; reconcile against the latest branch and merged main before acting.

Before finishing each qualifying task:
1. Append a dated entry to docs/ai-work-log.md; never overwrite another session or erase superseded decisions. Use UTC timestamps and a unique entry ID (timestamp + owner + short task slug). Concurrent work may arrive out of order; order entries by timestamp when reconciling and preserve all entries.
2. Record the requester/owner when known, AI tool, branch, a concise prompt/request summary, changes or new knowledge, decision rationale summary, sources/evidence, affected files, verification actually performed, unresolved questions, and next steps/owner. Label proposals, assumptions, confirmed decisions and verified results distinctly. Do not claim a proposed feature is implemented. Summarize conclusions and tradeoffs, not private internal reasoning or full chat transcripts. Never commit secrets or sensitive personal information.
3. Update the relevant current documents in the same change: docs/status.md for current progress, docs/decisions.md for decisions and supersession, and the authoritative requirement/source/open-question documents when applicable. Link them from the log so the history and current state agree. The preserved second-brain snapshot is a baseline, not a competing live plan.
4. Land context-only updates on main during the same task using the fast path below. Include documentation tied to implementation in the same reviewed PR as that implementation. Refresh before writing, preserve concurrent entries, and resolve conflicts by retaining both records and explicitly documenting contradictions.
5. In the final handoff, link the log entry and commit/PR, state checks and remaining blockers, and distinguish local, pushed, merged and deployed status. If repository access or publishing is unavailable, provide the exact pending writeback and report it as unsynced; do not claim the shared brain is current.

This writeback is part of the definition of done. Follow it within the user-authorized task and existing review workflow; it grants no deployment, permission-change or unrelated external-action authority. If a tool does not discover AGENTS.md automatically, the teammate must explicitly provide README.md, AI_START_HERE.md and this file to that tool. Instructions guide participating AI tools; merely accessing GitHub does not automatically run them.

## Fast path for context-only shared-brain updates

For authorized informational updates, land the update on main in the same session without waiting for teammate review. This includes existing decisions recorded with their source, findings, status, handoffs, and team-supplied sketches. First refresh main and verify the exact diff, sources, links, and any applicable checks. Commit directly to main when permitted. If using a PR or one already exists, verify it contains only eligible changes, then merge it yourself when checks and repository rules allow. Do not leave a review-only PR for this work. If a required check, rule, conflict, or missing permission blocks completion, report the blocker and unsynced status. Never circumvent repository protections.

This fast path does not approve new requirements or implementation, or cover app code, dependencies, permissions, secrets, deployment settings or automation changes. Keep those on the normal review path; split the context record into its own change when practical. This instruction does not configure GitHub auto-merge or a workflow.

## Corrections & Lessons Learned

- 2026-12-03 - A body-portaled animated logo can paint above a dropdown even when that dropdown has a high local z-index. Test the open menu against the actual portal, cookie notice and short viewports; keep menu links from shrinking inside its scroll container.

- 2026-11-30 — Daniel confirmed the public name is **SR&C** (Solomon Rise and Care Association). Use this name in UI, project prose and future context. Keep existing repository URLs and technical path names stable.
- 2026-11-30 — All website photography must depict verified locations in the Solomon Islands; generic tropical scenery is not sufficient. Record photographer, location, source and license.
- 2026-11-30 — This local redesign should closely reproduce Cirro’s existing layout, typography, palette and motion first. Later color changes are deferred. Inspect its actual DOM/CSS and published source instead of loosely interpreting screenshots. Do not push this work yet.

- 2026-11-30 — Daniel now requests customization of the Cirro replica and real international Latter-day Saint volunteer photos. Keep Solomon Islands place imagery; label international service images with country, date, provenance and their separation from SR&C project evidence. HXP and former HEFY are one organization; do not invent partnerships or active mentorship enrollment. Local-only remains in effect.

- 2026-12-01 — Daniel prioritizes beginner-friendly comprehensive public-site customization and optional AI/MCP draft editing. Preserve community/family agency in copy. The latest request permits GitHub shared-brain information updates; app implementation remains local until separately authorized. Keep source/evidence protections and distinguish viewport previews from physical-device testing.
- 2026-12-01 — Decorative SVG bounds intercepted hero actions; decorative wordmarks must use pointer-events: none. Whole-page main focus outlines are inappropriate for mouse/programmatic focus; preserve keyboard focus cues on controls and form errors.

- 2026-12-01 — Daniel expects the website editor to fill the browser tab and support selecting, dragging and resizing individual headings and bubbles directly on the canvas, with responsive overrides and undo. Section-only inspectors do not satisfy this interaction.

- 2026-12-01 — Daniel clarified that no official SR&C social accounts exist; provide clearly labeled platform sample links until real profile URLs are supplied.
- 2026-12-01 — After the requested agent review loops, Daniel explicitly authorized pushing this accumulated website implementation and research/context to main. This supersedes the earlier local-only restrictions above for this task; preserve team history and record actual source/deployment status separately.

- 2026-12-01 — Daniel expects alignment/spacing assistance and reversible edits throughout the editor. Use CSS pixels for geometry; label CSS mm/cm conversions honestly. Keep page/shared-navigation history recoverable and deleted custom pages restorable before explicit permanent removal.

- 2026-12-01 — Daniel wants a clean continuous collaborator-logo ribbon: no visible pause/resume control or organization dropdown, and the standard BYU mark without a Provo caption. Retain truthful prospective status and official asset provenance.

- 2026-12-01 — Daniel expects ten documented persona/designer QA loops for this refinement. Use the actual FigJam Jeff and Samantha personas; label AI simulations honestly. Verify responsive navigation with actual measurements, short landscape screens and long edited labels, and use people-centered Solomon Islands donor imagery with provenance.


- 2026-12-01 — Daniel wants Get Involved to begin directly with full-bleed photography: remove its prototype/reset strip and white navbar backing, keeping legible navigation floating over the images.


- 2026-12-01 — Correction: keep Get Involved’s normal translucent navbar pill and its original colors. Daniel meant remove the separate white page area behind the navbar, not the pill itself. This supersedes the transparent-navbar interpretation.


- 2026-12-01 — Daniel clarified that the shared GitHub Pages URL must show the current website, not just the source repository. Publish the reviewed build to the configured Pages branch and verify the live URL; a main push alone is insufficient.


- 2026-12-01 — Daniel clarified CRUD scope: prepare the frontend and plan AWS hosting/database infrastructure; do not build/provision a database now. Use public documentation without sign-in if AWS plugins require authentication. No AWS account/resource access is needed for this preparation.


- 2026-12-01 — Daniel asked to refine the AWS design for actual project needs before the team handoff. Favor justified minimal services, explicitly distinguish demo and real-service availability/cost, and reconcile fresh teammate requirements before freezing architecture. Recommendations are not approvals to provision.

- 2026-12-01 — Source audit correction: PRD recommendations are not instructor rules. The direct-payment exclusion is Assistant proposal BOUND-01; SQL and ERD are live file-upload slots. Use the dated course-source audit and retain source/date distinctions when updating the shared brain.

- 2026-12-01 - Daniel clarified most donors are U.S.-based. IRS recognition/sponsor details may exist but are unavailable; use explicit null placeholders and a later verification handoff. Build working donation/hour/expense demo screens plus research, while deferring the real database. Never infer tax eligibility from an EIN or value volunteer time as a tax deduction.

### 2026-12-01 - Recheck scope before expanding normalization

Daniel corrected the drift from required business-hour reporting into employee compensation/payroll design. Check the original brief and label course/client requirements separately from team additions before asking questions that create new subsystems. Business metrics for employees/hours do not themselves require personal timesheets, pay rates, salary histories or payroll. Successive answers to exploratory questions are not proof that every addition belongs in the launch scope; surface tradeoffs early and preserve the corrected scope in current documents.

- 2026-12-01 — Daniel cannot see the structured normalization-question interface. Put batches of numbered normalization questions directly in the final chat reply with concise recommendations; do not rely on a hidden question form. Preserve his preference for multiple questions per batch.

- 2026-12-01 - Daniel rejected a multi-page table/reference packet as the ERD deliverable. Provide one complete connected diagram with every table, field/type, relationship connector and cardinality/optionality visible on a single canvas. Use a clear subject-area layout and standard crow-foot notation, with vector PDF/SVG and a high-resolution image. A companion reference is optional and cannot replace the whole-database picture; do not call a structurally complete packet accepted without checking the requested visual format.

- 2026-12-02 - Daniel found the complete ERD's crossing curves confusing. Preserve one complete canvas, use organized right-angle routing, and distinguish visual simplification from deleting confirmed features. An incomplete reading overview cannot replace the all-field course ERD. Recheck original requirements before describing a particular table count or payroll handoff as mandatory.

- 2026-12-02 - Daniel clarified that the ERD concern is practical implementation scope, not only crossing lines. Assess original requirements and concrete form/action/report needs before preserving a large candidate. Do not assume unfinished pages require speculative tables or that cosmetic simplification answers a scope question. Proposed simplifications must preserve core safeguards and label changes to prior team additions.

- 2026-12-02 - Daniel requests persona/use-case scrutiny before cutting ERD features. Preserve hard-to-reconstruct facts and distinguish them from optional integrations/automation; do not optimize to an arbitrary table count or collect private data just in case. Use the sourced Jeff/Samantha planning personas and label hypothetical operational scenarios. The assistant withdrew its premature 52-table target after this review.

- 2026-12-02 - Daniel wants the staff login link to open the dashboard immediately for a valid session and to show the employee form for a signed-out visitor. Keep sign-out available in the staff workspace.

- 2026-12-03 - Daniel clarified that the admin experience comes first. Preserve Ivy’s public layouts, photography, copy and intended links during staff workflow and performance work. Keep public changes focused on the specific issue being fixed. This release excludes a wholesale public redesign.

- 2026-12-03 - Daniel clarified that public Log in opens on the current page. Donors and university or organization representatives can create a personal profile and set up an authenticator. Managers invite employees separately. Keep staff roles and verified organization permissions out of self-registration. This supersedes the employee-only public entry assumption from December 2 while preserving protected staff bookmarks.

- 2026-12-03 - Daniel corrected the account entry design. Clicking the public SR&C logo opens Ivy’s dedicated login page at `#/login`. Keep sign-in, registration and authenticator steps on that page using the original card. This supersedes the earlier overlay interpretation. Keep the public and manager-invited employee paths separate.

- 2026-12-03 — Daniel requested direct control in the Website editor and preservation of Ivy’s public design. Compare the default public routes before changing editor registration. Test real pointer, keyboard, touch scrolling, saved drafts and an independent visitor before judging the preview complete.

- 2026-12-03 — Daniel confirmed that every new staff sign-in requires an authenticator, including manually added Admin accounts. Require enrollment on first use or after recovery, then a fresh code on later sign-ins. Preserve the dedicated SR&C login page and keep guest access independent.

- 2026-12-03 — Daniel confirmed employee username sign-in only. The SR&C logo opens Ivy’s login page directly. Keep public registration and email login out of that flow. Work email delivers private invitations. Every new employee sign-in requires an authenticator.

- 2026-12-03 — Daniel found that logos and photos could not be changed. Check shared artwork and page images separately. Prove a private reload and a fresh visitor read after publication. Never publish an unrelated pending draft as a QA shortcut.

- 2026-12-03 — Daniel found the animation controls too dependent on trips to the inspector. Verify direct manipulation by checking the actual item and both inspector axes while the pointer is still down. On phones, keep the item selected on the canvas and verify that changing endpoints after a drag does not tap the underlying page.

- 2026-12-03 — Daniel wants one Google Authenticator installation choice at a time. On desktop, show the selected Apple or Android QR code. On phones and tablets, lead with the appropriate store link. Keep the public install code separate from private pairing.

- 2026-12-03 — Daniel clarified that the first QR on the enrollment screen must always be the private account code. Put app installation behind a separate option below it. Device detection determines how to download the app, never whether to show the pairing QR.

- 2026-12-03 — Daniel wants inquiries and their status breakdown first on the KPI dashboard. Keep actual funding, projected funding, estimated burn and runway visible directly below the inquiries. Distinguish verified receipts from estimates and unrestricted cash.

- 2026-12-03 - Daniel clarified that Ivy imported the 11 SR&C website photos through e3676cc. A code co-author is not proof of photo origin. Keep the private confirmation file outside public Git history. Organizational approval and individual or guardian releases are separate records. Retain public license attribution.

- 2026-12-03 — Daniel wants Work With Us to stay blue in the public navigation. Keep the original homepage Donate link pointing to Work With Us. Offer direct giving within that page only, with no extra Donate item in the menu or footer.

- 2026-12-03 — Daniel wants individual donors to have both the inquiry form and optional Zeffy giving. Preserve the inquiry and keep checkout on Work With Us. Sending an inquiry never initiates a donation.

- 2026-12-03 — Daniel clarified that the team already has course DNS access. For approved DNS work, consult the published staff login entry in [the work log](docs/ai-work-log.md) before asking for a manual sign-in. Keep login details out of project files.

- 2026-12-03 - Daniel found that starting a selection box on a background photo could grab the picture. Test the regular Select tool on exposed photo space as well as Box select. A click should still open photo controls.

- 2026-12-03 - Daniel wants a single action to save and publish the current page and refresh visitors. Verify with a visitor already on the page in an independent browser context. Keep photo approval explicit and unrelated drafts private.

- 2026-12-03 - Daniel wants university examples framed as problems students can think through. Label all five as examples and invite ideas. Never present them as recruiting, funded or accepting applications. Volunteer and mentor inquiries express interest with no guaranteed placement.

- 2026-12-03 - Daniel wants only Choose your path in the Work With Us hero. Put the optional Zeffy link before the individual donor form and keep the setup warning on checkout. Gifts over US$10,000 require a donor inquiry for major donor or partnership follow-up.

- 2026-12-03 — Daniel clarified that only the inquiry receipt is automatic. Additional details are optional and refresh the triage and reply draft. Approval and Send are separate staff actions, and the reply goes to the original submitter.

- 2026-12-03 — Daniel wants Ivy’s December 2 Accountability design preserved when connecting the page to reports. Use her commit `4fd5ed2` for the layout, keep the dated cards above the four funding steps and compare the connected dashboard with her original.

- 2026-12-03 — Daniel authorized the report dashboard and live website numbers release against the current RDS schema. Keep figures shared across pages and verify that an already open visitor tab changes after publication. This deployment excludes an owner migration and sample import.

- 2026-12-03 - Daniel confirmed sitewide reuse of the existing SR&C website photos. Preserve the selected file and crop at publication. Keep withdrawal checks and permissions for new uploads. For direct editing, select the entire FAQ row or action without triggering its visitor behavior, constrain header drags and make cross-page moves explicit.

- 2026-12-03 — Daniel wants one blue Save changes button at the bottom of an inquiry form, saving every pending field together. Archive actions must be red and visually secondary. Apply this hierarchy to related staff forms.
- 2026-12-03 — Daniel rejected the Startups redesign in PR #116 and asked to refine the previous page. Start from Ivy’s PR #114, preserve its layout and copy, and compare the original and revised page at phone and desktop widths before release.
- 2026-12-03 - Daniel wants a visible number above each of the three homepage impact captions. Check the row even when no field reports have been released. Keep each number paired with its own measure and reporting date.

- 2026-12-03 — Daniel requested simple employee administration: a smaller secondary Disable action, red Delete after disabling with history retained, username editing, private temporary-password changes, work emails and actual authenticator enrollment status. He excluded MFA rollout/enrollment from this task. Preserve immutable staff/provider IDs, retained interactions, Admin-only controls and touch targets. Native dialog inputs need explicit focus after showModal; React autoFocus may run while the dialog is still hidden.


- 2026-12-03 — Daniel wants database-backed dummy KPI figures for demonstration: actual/projected funding as a line chart, net burn as dollars, runway in months, and no manually entered estimate fields. Clearly label samples and keep them separate from operational receipts, inquiries and public impact.
- 2026-12-03 - Daniel wants a visible number above each of the three homepage impact captions. Check the row even when no field reports have been released. Keep each number paired with its own measure and reporting date.

- 2026-12-03 — Daniel selected only the solid white sidebar from the older local admin workspace. Preserve the current live navigation options and permissions; do not transfer the older workspace tools or other improvements with this style change.

- 2026-12-03 — Daniel requested professional-role subagent reviews and per-page grades throughout admin refinement. Preserve draft text and active searches while simplifying the daily path; place the primary Save at the end of its editable form before optional tools. Keep navigation/Copy/Preview secondary and verify destructive styles against more-specific component CSS.
- 2026-12-03 - Daniel wants ERD connectors drawn as straight horizontal/vertical segments with sharp 90-degree bends. Preserve every real relationship and route around table interiors when cleaning up diagram lines.

- 2026-12-04 — Daniel wants no explanatory paragraphs below the employee search/filter row. Keep the controls aligned with consistent heights and label spacing; preserve the result announcement for assistive technology.

- 2026-12-04 — Daniel dislikes four large inquiry cards followed by a full-width field-review card. Keep work queues compact and consistently grouped, including field review; preserve responsive layout and labeled refresh controls.

- 2026-12-04 - Daniel confirmed Orchard Charities has no official logo. Show its plain written name beside the Church symbol; do not treat an Orchard logo upload as unfinished work.

- 2026-12-04 - Daniel selected the supplied Church wordmark instead of the Christus symbol for the Home partners ribbon. Use `church-wordmark.png`, preserving the supplied artwork and its proportions.

- 2026-12-04 - Daniel clarified the supplied Church wordmark must appear as white text on a transparent background directly in the animated navy ribbon, without a white card. Preserve its alpha channel and wordmark shape.

- 2026-12-04 - Daniel wants the two partner marks closer in size, with the Church wordmark larger than the text-only Orchard Charities mark.

- 2026-12-04 — Employee-controls permissions must be present in both the role policy and INTEX-RuntimeBoundary. Preserve existing statements and constrain the boundary addition to the exact runtime PrincipalArn. Intex-AppDeployer was denied CreatePolicyVersion; do not remove the boundary or grant broader administration as a workaround. A VPC CloudShell restart deletes its home directory; do not use it as a casual credential-refresh action.
