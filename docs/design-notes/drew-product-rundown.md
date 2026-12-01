# SR&C product rundown — conversation draft

**Purpose:** Capture what Drew and the assistant discussed so it is available to the team. This is a discussion summary, not a team-approved scope or replacement PRD. The authoritative course/client requirements remain in the [full PRD](../INTEX_Team_1-06_PRD.html); use its acceptance criteria and source labels for the actual backlog. The [readable PRD](../prd-readable.md) is a convenience rendition.

## Product goal

Build a website for **SR&C** that helps people learn about its work and get involved. Staff can manage inquiries, record project results in the field, and approve updates before they appear on the website.

## What the admin page needs

- Secure staff sign-in with MFA and role-based access (Admin, Editor and Viewer are the source baseline; Viewer versus Reviewer is still open in D005).
- An inquiry inbox to assign an owner, update status, add notes, filter records and track follow-up.
- A review queue for field updates, photos and impact figures, with approve/reject actions before public display.
- Draft and publish controls for approved public pages and impact content.
- Consent records and a way to honor withdrawal requests.
- Notifications for new inquiries, assignments and overdue follow-up, plus an audit trail.

## Crazy 8s — eight-screen flow

1. **Home:** Show SR&C’s mission, main work areas, and a few approved results.
2. **Explore work:** Open a program or project and see its goal, short description and approved photo.
3. **See impact:** Browse approved results in a simple list, card or map, with dates and context.
4. **Get involved:** Send a short inquiry form with the selected interest and consent choice.
5. **Staff inbox:** A staff member assigns the inquiry, sets its status and records the next follow-up.
6. **Field entry:** A field worker records a project update, metrics and optional media; the app saves it offline if needed.
7. **Sync and review:** The entry syncs when connected and waits for review; staff resolve any sync issue, then approve or reject it.
8. **Publish approved result:** Approved information updates the public site with its date/context; withdrawn media stays suppressed.

This storyboard is an assistant-assisted design draft from Drew’s conversation. The exact screens and implementation order remain for the team to decide.

## Simple MoSCoW draft

This is a **conversation draft**, not a confirmed team priority decision. “Must” preserves all original course/client requirements in the PRD; the examples below describe the core connected product flow.

### Must have

- Meet every fixed course and client requirement and acceptance criterion in the authoritative PRD.
- Show SR&C’s work and approved impact information publicly.
- Let people submit inquiries and let staff assign, track and follow them up.
- Let authorized staff create field updates offline and sync them later.
- Keep field updates and impact figures private until review and approval.
- Protect staff tools with sign-in, MFA and roles; record consent and honor withdrawal.
- Let staff edit essential public content and publish approved changes.
- Complete the course-required AWS deployment and handoff evidence.

### Should have

- The broader university scoring and milestone workflow described in the PRD.
- A richer impact map, fuller CMS revision history and additional CRM conveniences.
- The fuller AI-assisted newsletter workflow, with human review before any send or publish.

### Could have

- Extra-credit infrastructure automation such as CloudFormation.
- Optional animation and visual polish after required flows work.
- Expanded mentorship, donor-dollar-to-impact and dashboard views if the team confirms scope and data definitions.

### Won’t have in the first release / defer

- A native mobile app if the required offline web app/PWA meets the field workflow.
- Automatic AI sending or publishing without human review.
- Public figures, quotes, jobs, wages or costs that have not been verified and approved.
- Payment processing or fund transfers unless the team confirms a real requirement and safe approved route.

These “won’t/defer” items are proposals to discuss. They do not remove or override any item already marked required in the PRD.

## Backlog areas to turn into Trello cards

Use the PRD’s full requirement list as the source of truth; keep Trello/FigJam as the course planning and evidence boards and link cards to GitHub PRs.

- Build the public SR&C home, work/program pages and approved impact views.
- Build a clear get-involved inquiry form with consent.
- Save inquiries and contacts; support assignment, status, notes, follow-up and notifications.
- Add secure staff sign-in, MFA, roles and access checks.
- Build field update capture that works offline and syncs safely.
- Add a staff review queue with approve/reject actions before publication.
- Add consent tracking, withdrawal handling and protected media behavior.
- Add essential content editing, draft preview and controlled publishing.
- Add audit history, filtering and required exports/reports.
- Define and build PRD-required dashboards, milestones, maps and scoring at the agreed priority.
- Complete AWS hosting, database, DNS/HTTPS, security, testing and handoff requirements from the PRD.
- Record acceptance evidence and connect each Trello card to its code/documentation PR.

## Naming

Drew asked that the project be called **SR&C** consistently in team-facing summaries and conversation. This is a shorthand preference; retain the formal organization name, Solomon Rise & Care Association, where the original assignment or source requires it. See decision D012.

## Sources and limits

- Drew’s conversation in this Codex thread through November 30, 2026: product goal, admin needs, Crazy 8s expansion, simplified MoSCoW/backlog, naming preference, and request to keep GitHub as the shared brain.
- Repository instructions, current status and decision register; the full PRD remains authoritative.
- No implementation, client media, verified impact values, or team priority decision is represented by this note.
