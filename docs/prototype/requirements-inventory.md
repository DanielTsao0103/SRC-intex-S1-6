# Requirements inventory for prototype traceability

**What this is:** an assistant-extracted checklist of every requirement, constraint, acceptance criterion, rule and open question in this repository. It has 402 items. Claude Code delegated the extraction to a read-only subagent on November 30, 2026 (Mountain Time), reading main at `0ad0508`. Claude then cross-checked the result against its own full reading.

**Authority:** this is a checklist, not a specification. The [authoritative PRD](../INTEX_Team_1-06_PRD.html) and the original course and client sources govern. Items here are paraphrased from the generated [readable PRD](../prd-readable.md) and may lose nuance. Check the source section before implementing or claiming any item. Origin labels follow each source; an "AP" (assistant proposal) item is not a requirement until the team adopts it.

**How to use it:**
- Every prototype or implementation PR that claims requirement coverage traces against these IDs. Use the columns in [templates/requirement-traceability.csv](../../templates/requirement-traceability.csv).
- A frontend-only prototype (D012) marks backend, database, auth, email, sync and AWS items **Deferred to production**. They are recorded, never faked or dropped.
- If a source changes, regenerate or amend this file with a dated note. Do not edit history silently.

**Limits:**
- The extraction agent did not open the sketch PNGs. Sketch content is mapped in [README.md](README.md).
- The HTML PRD was not diffed against the readable rendition.
- Section L folds in second-brain items not already in PRD §20–23, marked SB.

---

Files read in full: AGENTS.md, README.md, AI_START_HERE.md, docs/prd-readable.md (lines 1–2459), docs/status.md, docs/decisions.md, docs/ai-work-log.md, docs/prototype/README.md, docs/prototype/claude-orchestrator-prompt.md, docs/working-agreements.md, docs/team-onboarding.md, docs/deployment.md, docs/source-index.md, docs/handoffs/README.md, templates/handoff.md, templates/requirement-traceability.csv, .github/pull_request_template.md, .gitignore, manifest.json and docs/second-brain.md.
Not done: the extractor did not open the sketch PNGs and did not diff the HTML PRD against prd-readable.md; it treated the readable copy as faithful.

**Conflict note (3 lines):**
1. Pillar names differ. PRD §1 says "education, basic human needs, job creation". PRD §22 says "education, basic needs, job creation". The prototype sketches say "education, sanitation, job creation". The client deck programs are Education / Water & sanitation / Shelter & food / Jobs.
2. Several things are unresolved. Viewer vs Reviewer. Home vs About Us. Fund/Give vs Donate (sketches) vs Work With Us. Employee count is 110 (deck) vs about 115 (brief). The Editor role "approves and publishes" in the role table, but SB says "Admin approves unit costs". The proxy staff tester is acceptable in §2 but not acceptable for sign-off in §14.
3. The Trello DoD requires "README lists behavioral requirements, each marked Complete/Not complete", and the current README has no such list. The brief's automatic/background sync expectation conflicts with the PWA browser caveat. IS 403 "cookies" is not defined (the only interpretation in the docs is session cookies; there is no consent-banner requirement).

**Origin legend:** C = Course; W = Client wishlist; DI = Daniel idea; TD = Team decision; AP = Assistant proposal; PR = Process rule; BG = Background/source fact.

**File codes:** PRD = docs/prd-readable.md (mirrors authoritative docs/INTEX_Team_1-06_PRD.html). SB = docs/second-brain.md. AG = AGENTS.md. RM = README.md. ASH = AI_START_HERE.md. ST = docs/status.md. DEC = docs/decisions.md. LOG = docs/ai-work-log.md. PROTO = docs/prototype/README.md. ORCH = docs/prototype/claude-orchestrator-prompt.md. WA = docs/working-agreements.md. ONB = docs/team-onboarding.md. DEP = docs/deployment.md. SRC = docs/source-index.md. HO = docs/handoffs/README.md. TPL = templates/*. PRT = .github/pull_request_template.md. GI = .gitignore.

---

## A. Course deadlines and fixed course items

- DL-01 | C | PRD §1 | Anyone Anywhere service pitch is due Mon Nov 30, 2:00 PM MST. It is one page; AnyoneAnywhere_Group1-6.pdf is already uploaded (contents not graded).
- DL-02 | C | PRD §1 | Due Mon Nov 30, 11:59 PM: team FigJam URL, Trello URL, Monday PNGs, and the problem/solution matrix.
- DL-03 | C | PRD §1 | Due Tue Dec 1, 11:59 PM: Tuesday FigJam PNGs (design evidence plus technical diagrams).
- DL-04 | C | PRD §1 | Due Wed Dec 2, 11:59 PM: Wednesday PNGs (working deployed feature, usability evidence, feedback).
- DL-05 | C | PRD §1 | Due Thu Dec 3, 11:59 PM: website URL, Thursday evidence, DB artifacts, code ZIP, infrastructure PDF, AI disclosure.
- DL-06 | C | PRD §1 | Fri Dec 4: KPMG lunch 11:30 AM (W408/410). Presentation 1:15–2:00 PM in TNRB 2325; recheck the slot Friday morning.
- DL-07 | C | PRD §1, §16 | Peer evaluations open Fri 12:00 AM and are due Fri Dec 4, 11:59 PM. Rate all teammates and yourself on five dimensions, then mark complete.
- DL-08 | BG | PRD §1 | No rubrics are published. The plan maps to the brief and visible slots only.
- IS401-01 | C | PRD §1 | Daily sprints.
- IS401-02 | C | PRD §1 | One PO and one SM for the whole week; both also develop.
- IS401-03 | C | PRD §1 | Use copied FigJam and Trello boards.
- IS401-04 | C | PRD §1 | Submit daily PNGs.
- IS401-05 | C | PRD §1 | Problem/solution matrix on Monday and Thursday.
- IS401-06 | C | PRD §1 | One weekly burndown covering all work across all classes.
- IS401-07 | C | PRD §1 | Track time only on the card currently being worked.
- IS402-01 | C | PRD §1 | Normalize to 3NF with each step on a separate Excel tab.
- IS402-02 | C | PRD §1 | Add surrogate keys on a separate tab after 3NF.
- IS402-03 | C | PRD §1 | ERD shows all fields, types, relationships, cardinality and optionality.
- IS402-04 | C | PRD §1 | Create and populate PostgreSQL through a SQL script.
- IS402-05 | C | PRD §1 | The app reads and updates the database.
- IS402-06 | AP | PRD §7 | Suggested workbook tabs: original data & assumptions, 1NF, 2NF, 3NF, 3NF+surrogate IDs. Document functional, partial and transitive dependencies and repeating groups. ERD and SQL must agree with the running app.
- IS402-07 | C/AP | PRD §22 | If a JSONB page layout is used, IS 402 normalization still applies. Document the layout-document boundary and enforce reference integrity server-side.
- IS403-01 | C | PRD §1 | Professional landing page.
- IS403-02 | C | PRD §1 | Staff login that controls access.
- IS403-03 | C | PRD §1 | At least one meaningful metric after login.
- IS403-04 | C | PRD §1 | Cookies (undefined; see conflict note).
- IS403-05 | C | PRD §1 | At least one external API call.
- IS403-06 | C | PRD §1 | Code comments explaining decisions.
- IS404-01 | C | PRD §1, §8 | Deploy on Elastic Beanstalk. Another host does not satisfy IS 404.
- IS404-02 | C | PRD §1, §8 | The VPC must not overlap 10.10.0.0/16. Capture CloudShell output.
- IS404-03 | C | PRD §1, §8 | Load balancing with multiple-AZ support; the ALB uses at least two AZ subnets.
- IS404-04 | C | PRD §1 | Custom DNS.
- IS404-05 | C | PRD §1, §8 | HTTPS with redirect (port 80 to 443).
- IS404-06 | C | PRD §1 | PostgreSQL-compatible RDS or Aurora.
- IS404-07 | C | PRD §1, §8 | DB credentials come from Secrets Manager into Beanstalk environment properties. Requires a platform released on or after Mar 26, 2025; refresh after rotation.
- IS404-08 | C | PRD §1 | A merged feature-branch PR into main.
- IS404-09 | C | PRD §1, §15 | Infrastructure handoff PDF.
- IS404-10 | C | PRD §1, §8 | Minimum capacity of one instance is allowed. With one instance, do not claim simultaneous multi-AZ app redundancy.
- IS404-11 | C | PRD §1, §15 | Optional extra credit (1 point): VPC CloudFormation with the foundational network only (DB and Beanstalk components not required).
- IS404-12 | C | PRD §8 | Run the two exact CloudShell commands (describe-subnets table; describe-vpcs JSON) with the real VPC ID. Put the complete output in the PDF.
- IS404-13 | C | PRD §8, §15 | Include the full Beanstalk Saved Configuration text. No credential values in source or deliverables.
- PDF-01 | C | PRD §15 | Infra PDF contains the custom DNS URL.
- PDF-02 | C | PRD §15 | Infra PDF contains the full saved config.
- PDF-03 | C | PRD §15 | Infra PDF contains both CloudShell outputs.
- PDF-04 | C | PRD §15 | Infra PDF contains an Aurora & RDS list screenshot showing identifier, status, role, engine, and Region & AZ.
- PDF-05 | C | PRD §15 | Infra PDF contains the GitHub URL of the merged feature PR.
- PDF-06 | C | PRD §15 | Infra PDF contains a 2–4 sentence trust narrative.
- PDF-07 | C | PRD §15 | Infra PDF contains separate security, reliability and scalability feature lists.
- PDF-08 | C | PRD §15 | Infra PDF contains a labeled diagram showing AZs, subnets, EC2, ALB and DB.
- PDF-09 | C | PRD §15 | Infra PDF contains the public-to-database traffic explanation.
- PDF-10 | C | PRD §15 | Infra PDF contains health/troubleshooting instructions.
- PDF-11 | C | PRD §15 | Infra PDF contains all DB roles and their grants.
- PDF-12 | C | PRD §15 | Infra PDF contains a monthly total cost range with assumptions.
- AWS-01 | AP | PRD §8 | Choose one region, checking latency and cost. Candidate VPC 10.20.0.0/16, verified non-overlapping, across at least two AZs.
- AWS-02 | AP | PRD §8 | Example subnets: public 10.20.1.0/24 and .2; app 10.20.11.0/24 and .12; DB 10.20.21.0/24 and .22. Document the actual subnet IDs, AZs and routes.
- AWS-03 | AP | PRD §8 | Custom DNS points to an internet-facing ALB with an ACM certificate.
- AWS-04 | AP | PRD §8 | Load-balanced Beanstalk across app subnets with a bounded maximum and a chosen deployment policy.
- AWS-05 | AP | PRD §8 | RDS PostgreSQL is suggested (Aurora also OK). Private DB subnet group; port 5432 reachable only from the app security group. No public DB. The create/seed script succeeds. Multi-AZ DB standby is optional.
- AWS-06 | AP | PRD §8 | Secrets referenced through narrow instance-role permissions. Neither source nor evidence contains secret values.
- AWS-07 | AP | PRD §8 | Uploads are private S3 objects. Sessions live in a shared store. Redeploy or restart does not lose photos or logins. Never rely on one EC2 disk.
- AWS-08 | AP | PRD §8 | Deliberate egress (compare NAT vs endpoints and price both). A public-instance alternative must still restrict ingress to the ALB.
- AWS-09 | AP | PRD §8 | CloudWatch logs/alarms, health checks, daily RDS backup, restore procedure, last-known-good release.
- AWS-10 | AP | PRD §8 | The architecture diagram uses actual resources: internet, DNS, VPC, two AZs, public/private subnets, ALB, Beanstalk capacity, DB and subnet group, traffic directions, plus S3, Secrets Manager, logging and egress where used.
- AWS-11 | AP | PRD §8 | Traffic: DNS resolves to the ALB, the ALB terminates HTTPS and forwards to healthy instances, the app checks session/role and queries private PG, approved public projections only. The browser never receives DB credentials.
- AWS-12 | AP | PRD §8 | Deployment sequence:
  - Choose owner, region, domain, runtime, spending limits, naming and who can deploy; request DNS/email access early.
  - Build VPC, subnets, security groups, routes and egress.
  - Create the DB role, secrets and least-privilege access.
  - Run migrations and seed with labeled demo data; no destructive reseed on startup.
  - Create a load-balanced environment across at least two AZs and prove DB read/write.
  - Configure DNS, certificate, redirect, cookies/proxy handling and health checks.
  - Integrate media, email, AI and sync, tested on the deployed hostname.
  - Set backups, restore separately, and test rollback with schema compatibility.
  - Export the saved config, compile the PDF, check links and freeze.
- AWS-13 | AP | PRD §8 | Start infrastructure Monday and get a real DB-backed route reachable early.
- COST-01 | C | PRD §9 | Build / configure / buy comparison required for CRM, site management and email. Each needs candidate names, dated official pricing links, integration hours, operational owner, exit path and rationale.
- COST-02 | AP | PRD §9 | Proposed direction:
  - CRM: build a narrow workflow and document the maintenance burden.
  - Site management: compare existing CMS vs a narrow editor on revision support and integration time.
  - Email: approved existing or transactional service; verify sandbox and domain access early.
- COST-03 | C/AP | PRD §9 | Cost lines, each with low/high monthly USD and an owner: EC2/EBS, ALB/IPv4, RDS/Aurora, NAT/endpoints, S3/transfer, secrets/monitoring, domain/DNS, email auth/map, AI, total vs SR&C budget.
- COST-04 | AP | PRD §9 | Use official prices and the AWS Pricing Calculator. State free-tier/credit assumptions separately. Budget alerts are not caps. The team is collectively responsible for AWS charges.
- COST-05 | W | PRD §9 | SR&C must own accounts and domains. Define how the student environment transfers to SR&C.
- SUB-01 | C | PRD §15 | IS401: FigJam URL, Trello URL, Mon–Thu PNGs, matrix on Mon and Thu.
- SUB-02 | C | PRD §15 | Website: working custom HTTPS hostname in the URL slot.
- SUB-03 | C | PRD §15 | IS402: Excel workbook file; create/populate SQL script file; ERD file. Live upload slots verified December 1, 2026.
- SUB-04 | C | PRD §15 | IS403: zipped code with comments, dependency/setup instructions, example environment variable names and no secret values.
- SUB-05 | C | PRD §15 | IS404: infrastructure PDF.
- SUB-06 | C | PRD §15 | AI disclosure: actual tools and uses, human work, review, testing and responsibility.
- SUB-07 | AP/W | PRD §15 | Client handoff package: admin guide, technical README, runbook, brand sources/exports, ownership/account transfer plan, service costs, known gaps.
- SUB-08 | C | PRD §15 | One shared set of links; links autosave. Each item locks at its own deadline. Replace a file by uploading the same filename. Label links clearly.
- SUB-09 | C | PRD §15 | FigJam export: select the daily section, then Export Selection, PNG. Include the matrix Mon and Thu.
- HG-01 | AP | PRD §15 | Admin guide covers: login/MFA recovery, inquiry ownership/status, editing/publishing, field review, consent withdrawal, export.
- HG-02 | AP | PRD §15 | README covers: architecture, setup, versions, environment variable names, migrations/seeds, external APIs, local tests, deployment, known issues.
- HG-03 | AP | PRD §15 | Runbook covers: health, errors, retrying email/sync, rotating secrets, restoring DB/media, rollback, costs, domain/certificate renewal.
- AIP-01 | C | PRD §15 | No one outside the team may do any part of the work. Technical questions and feedback from others are allowed.
- AIP-02 | C | PRD §15 | AI tools are encouraged. The team must understand, explain and test the code and handle edge cases and bad input.
- AIP-03 | C | PRD §15 | The AI disclosure is separate from the in-app human-approval rule. Complete the disclosure starter truthfully, including that the PRD was made with ChatGPT.
- PRES-01 | AP | PRD §15 | 20-minute plan:
  - 0–2 problem and scope (A).
  - 2–5 journeys and inquiry to CRM (A+B).
  - 5–10 offline, sync, review, public impact; prior test evidence OK (C+B).
  - 10–13 operations, roles, AI, consent, metric (B).
  - 13–16 AWS (D).
  - 16–18 handoff and costs (D+A).
  - 18–20 scope and gaps (all).
- PRES-02 | C/AP | PRD §15 | Expect about 5 min of questions, deliberation, 5–10 min of feedback, and a 5-min judge break. Rehearse with someone explaining a teammate's area. A labeled backup recording is allowed but must be distinguished from live. Never conceal nonfunctional behavior.
- PEER-01 | C | PRD §16 | Rate 1–5 per dimension: contribution, interactions, keeping on track, high standard, knowledge/skills. Ratings are confidential; self-ratings don't count. Comments are optional. You must mark complete.
- KUDO-01 | C | PRD §16 | Kudos are optional, named and up to 500 characters. Press "Give kudos". Editable until Dec 4, 11:59 PM.
- AA-01 | C | PRD §18 | Anyone Anywhere pitch covers:
  - Person/problem.
  - Startup.
  - Local fit (connectivity, cost, electricity, language).
  - Break-even sustainability and jobs.
  - How SR&C helps launch it.
  - Any technology works on cheap phones with unreliable data and power.
  - Submit via the INTEX site; the client deck says "via professor" — conflict, so follow the site.

## B. Problem, success measures (§2) and scope rules (§3)

- GOAL-01 | AP | PRD §2 | Product Goal: a donor finds credible dated evidence and inquires; staff act on it; field staff capture offline and publish approved info through the same system.
- SM-01 | AP | PRD §2 | Offline reliability: 10 entries with photos survive airplane mode and sync with zero lost or duplicate. Prove by comparing the device queue, API IDs, DB rows and admin view after reconnect and retry.
- SM-02 | AP | PRD §2 | Public evidence integrity: every displayed number has a calculation, approved sources and an as-of date. Changing an approved entry updates public output. Rejected and pending entries never count.
- SM-03 | AP | PRD §2 | Staff independence: a staff tester publishes an update, approves an entry and exports CRM without dev help. Label proxy testers.
- SM-04 | C/AP | PRD §2 | In-country performance: under 1 MB first load; main content readable in 5 s on slow 3G. Use cold-cache recordings and record device and throttle.
- SM-05 | W/AP | PRD §2 | AI evaluation: at least 30 realistic inquiries, actual accuracy and overrides reported. Use a frozen labeled set, per-field results and failure examples. The 80% type/pillar target is a team hypothesis.
- SM-06 | AP | PRD §2 | Recovery: daily backup and one restore before launch, into a separate DB, verifying data and app connection.
- SM-07 | C | PRD §2 | Course completion: all fixed requirements and slots evidenced. Final traceability review by a non-author.
- OKR-01 | AP | PRD §2 | Objective: make SR&C's impact credible and manageable. KR1: 10-entry offline test with no loss. KR2: staff tester completes 3 handoff tasks unaided.
- SCOPE-01 | PR | PRD §3 | Labels: C = fixed; W = wishlist; P0 = core; P1 = next. A W item in P1 is still a client request; defer only with a recorded reason and an honest gap.
- SCOPE-02 | PR | PRD §3 | C+P0 (all course requirements, deployable integrated app): never silently cut for polish.
- SCOPE-03 | W/AP | PRD §3 | W+P0 must be real and connected: public mission/impact, inquiry to CRM, staff MFA and roles, field capture and sync, approval gate, consent withdrawal, essential staff editing.
- SCOPE-04 | W/AP | PRD §3 | W+P1, decided Monday (implement, simplify or explicitly defer; no mock screens as working): full university scoring/milestones, richer map, broad CMS revisions, complete AI newsletter workflow, more CRM conveniences.
- SCOPE-05 | AP | PRD §3 | Optional, only after risks are controlled: VPC CloudFormation; nonessential animations.
- BOUND-01 | AP | PRD §3 | No card processing or real bank transfers. Milestone funding is tracked as approvals and releases.
- BOUND-02 | AP | PRD §3 | No native iOS/Android app; the field app is an installable PWA.
- BOUND-03 | AP | PRD §3 | No in-country video dependence.
- BOUND-04 | AP | PRD §3 | No automated AI messages sent outside SR&C.
- BOUND-05 | AP | PRD §3 | Do not invent governance docs, leadership facts, beneficiary stories or financial results.
- BOUND-06 | AP | PRD §3 | Clearly label demo data.
- MAT-01 | C/AP | PRD §3 | Matrix Monday: requested feature plus underlying problem for every wishlist item. Thursday: what was built, whether it matches, and why. Starter rows:
  - Impact map: approved list, optional light map, generalized locations.
  - CRM/AI triage: owner/status, overdue queue, reviewed AI.
  - Offline app: durable queue, conflicts, sync status.
  - University board: start with opportunities/applications; state omitted steps.
  - Editable pages/versions: draft/publish/recoverable revisions.
  - The rows are hypotheses, not interview findings.
- MAT-02 | W | PRD §6 | Client asks for useful additional CRM ideas. Put them in the nice-to-have backlog and assess value first.

## C. Users and workflows (§4)

- USR-01 | W/AP | PRD §4 | Individual donor: understand the mission, see credible results, contact a named person. Needs clear CTAs, dated outcomes and a short inquiry path.
- USR-02 | W/AP | PRD §4 | Institutional funder: findable legal, governance and reporting documents, with honest gaps.
- USR-03 | W/AP | PRD §4 | University/business partner: separate paths that prefill inquiry type; visible partner info.
- USR-04 | W/AP | PRD §4 | US staff/board: desktop review queues, clear roles, traceable changes.
- USR-05 | W/AP | PRD §4 | Field staff: low-cost Android first, durable offline saves, small payloads, clear retry state.
- USR-06 | W | PRD §6 | Device context:
  - Individual donors are mostly in the US, on desktop and phone.
  - Funders use desktop.
  - University, NGO and business partners use desktop and phone.
  - Board/staff have reliable desktop.
  - Field staff use low-cost Android with slow, expensive or no data outside Honiara.
- WF-A | W/AP | PRD §4 | Get involved, consented inquiry, contact dedup plus separate inquiry, owner/status, staff-reviewed draft reply, response recorded, overdue flag cleared.
- WF-B | W/AP | PRD §4 | Field capture, local save, queued metadata/photo upload, authenticated sync, admin review, approved data feeds results/pillar pages/map. Withdrawal removes the public story or photo.
- WF-C | W/AP | PRD §4 | Staff edit, draft revision, editor/admin publish, public update. The previous revision stays recoverable; an audit event records actor and time.
- WF-D | W | PRD §4 | (If retained) opportunity, application, rubric scores, approval, milestone progress report, staff authorize and record funding release. Disbursement integration is unresolved.
- PERS-01 | C/AP | PRD §4, §12 | Two personas: prospective institutional donor and SR&C field staff member. Each has an AI-generated picture, demographics only where supported, and evidence-based behaviors, goals, frustrations and pain points. No invented quotes; record missing evidence. Justify the choice.

## D. Public site, brand and content (PUB, BR01, §6, §22, §23)

- PUB01 | W·P0 | PRD §5 | Home and About:
  - Mission and three pillars are clear.
  - About has verified history, leadership, legal status and partners.
  - Missing facts are tracked for client confirmation.
  - A named contact is visible.
- PUB01a | W | PRD §6 | Home needs leading photos, mission, pillars and headline results. Video is a later idea.
- PUB01b | W | PRD §6 | About includes the board as well as leadership, history, legal status and current partners. Partners include other NGOs, not only universities and businesses.
- PUB02 | W·P0 | PRD §5 | One page per pillar with goals, projects, approved stories and results. Business profiles include activity, employees, start date and self-sustaining progress with a defined meaning.
- PUB02a | W | PRD §6 | Pillar pages also include photos and success stories.
- PUB03 | W·P0 | PRD §5 | Results are calculated from approved field data only. Pending and rejected entries do not change results. Each figure has an as-of date. Headcount snapshots are not summed as new jobs.
  - Daniel request, December 3 Mountain time · [Show a number above each homepage caption](../handoffs/2026-12-03-report-impact.md#homepage-figures). The local implementation uses distinct dated Impact measures until a released field count exists. The displayed units change with the source. Derived field results remain independent.
- PUB04 | W·P1 | PRD §5 | Impact map:
  - Only approved, safe data; permitted photos and details.
  - List fallback works when map resources fail.
  - Precise GPS withheld unless specifically approved.
- PUB04a | W | PRD §6 | The map specifically shows the Solomon Islands with projects and businesses, using photos and details from approved field entries.
  - Verified local evidence, December 3, 2026 · [Accountability dashboard](../handoffs/2026-12-03-report-impact.md#accountability-layout) covers PUB03/PUB04. The connected page uses published report types and general province locations. [Shared facts](../handoffs/2026-12-03-report-impact.md#current-rds-release) are Daniel’s addition and keep impact measures protected. [Hosted verification](../handoffs/2026-12-03-report-impact.md#verified-aws-release) passed on the current RDS schema.
- PUB05 | W·P0 | PRD §5 | Governance/report links open actual approved documents. Privacy policy and named contact are reachable. No fabricated annual report or allocation chart.
- PUB05a | W | PRD §6 | Accountability explains where money goes and provides annual reports and governance docs. Unavailable documents are recorded as gaps.
- PUB06 | W·P0 | PRD §5 | Donor, university and business paths prefill the inquiry type. Conditional fields enforced. Source page captured server-side or validated. Consent required.
- BR01a | W | PRD §5 | Full logo and compact icon, each in color, black and white. Readable small and on a one-color printer.
- BR01b | W | PRD §5 | Editable sources plus SVG, PNG and PDF. Accessible palette, free fonts, photo guidance. Ownership handed to SR&C.
- BR01c | W | PRD §6 | SR&C has no visual identity yet. The brand works across site, field app and print, and reflects the Solomon Islands respectfully.
- BR01d | W | PRD §6 | Logo is legible as app icon and favicon and prints on low-cost local printers. SR&C owns all rights, not just the files.
- CONT-01 | BG | PRD §1, §16, §18 | Don't publish 110 or about 115 employees until the date and definition are resolved.
- CONT-02 | BG | PRD §18 | Deck baseline figures are deck-reported, not app results: 977 students, 105 WASH stations, more than 450 people, 65 widows, 110 employees, more than 600 microloans, 9,000 vs 2,100 jobs. Keep dates and labels.
- CONT-03 | BG | PRD §18 | BYU Pathway partnership: confirm before publishing.
- CONT-04 | BG | PRD §18 | Café and farm pilots and the HER project are proposals, not operating businesses.
- CONT-05 | BG | PRD §18 | SR&C founded 2025; Honiara team; Orchard Charities main funder; serves LDS members and others when Church leaders direct.
- DES-01 | DI | PRD §22, DEC D003 | Modern, warm, personal, people-first (Solomon Islanders, not corporate). Genuine SR&C photos, some fun and personality, an encouraging fundraising page.
- DES-02 | AP | PRD §22 | Suggested visual direction, not approved tokens: warm off-white, deep green/ocean, restrained sun-warm accent, generous spacing, rounded images/buttons, editorial layouts, subtle motion. One free font family or a budgeted pair.
- DES-03 | AP | PRD §22 | Avoid repetitive card grids, stock imagery, invented testimonials, excessive gradients, giant unexplained numbers, and animation that delays the story.
- DES-04 | DI/AP | PRD §22 | Images show agency and dignity, with consent, captions and context. No synthetic people as evidence. Donors are not offered investment returns.
- DES-05 | AP | PRD §22 | First impression: who lives here, what they're building, what's in the way, how to help.
- FUND-PG-01 | AP | PRD §22 | Fundraising page sequence: real photo and headline; consented own-voice story; need and local response; approved dated results; contribution options with funding-to-impact and assumptions; where money goes, including maintenance and staff costs; next action (approved donation route, sponsor inquiry or partnership).
- FUND-PG-02 | AP | PRD §22 | Primary CTA appears early and again after the story. It leads to a real authorized payment service or an honest inquiry. Never simulate a completed donation. Works for learn-first visitors.
- FUND-PG-03 | AP | PRD §22 | The fundraiser page does not replace the original sitemap. Admin and field remain app features.
- NAV-01 | AP | PRD §22 | Route map: Home; Fund/Give (final name TBD); About; Pillar pages; Businesses; Impact & Accountability (map/list, as-of dates, allocation, reports); Get involved & Contact (named contacts); Mentorship (admin-toggled); Story/campaign templates driven by staff content.
- NAV-02 | DI/TD | PRD §23 | Home is visually rich, inspired by the University of Utah opening view. Don't copy branding or assets.
- NAV-03 | DI | PRD §23, DEC D006 | "Work With Us" is the proposed label for Fund/Give. It combines opportunities and partnership inquiry, with clear donor and business/partner paths. Final label unconfirmed.
- NAV-04 | DI | PRD §23 | About Us shows charts of money raised, people helped and jobs created, using approved dated measures with units and definitions. Separate page vs Home section is open.
- NAV-05 | DI | PRD §23 | New Solomon Islands page about the islands and people, with accurate, locally informed context. Clarify that Honiara is on Guadalcanal.
- NAV-06 | DI/AP | PRD §23 | Logo in the corner, top navigation links, in-section buttons (What We Do, Work With Us, Learn More). Use links for navigation and buttons for actions, distinguished visually and accessibly.
- NAV-07 | AP | PRD §23 | Admin is reached by a discreet sign-in route, not a primary tab. This "won't be a tab" reading is provisional.
- NAV-08 | PR | PRD §23 | Program/pillar, accountability, contact and mentorship pages remain; nothing silently deleted.
- SOC-01 | DI | PRD §20, §23 | Instagram, Facebook and Twitter/X presence. URLs and ownership still to be supplied.
- SOC-02 | AP | PRD §20, SB | Social links appear only for verified SR&C-owned accounts and are editable. Stories follow consent and human approval.
- VID-01 | DI/TD | PRD §23, DEC D008 | Mission video made with Higgsfield AI ("Hicksfield" in the transcript) from supplied assets. Learn More leads to or reveals it. Not to be generated now.
- VID-02 | AP | PRD §23 | Video acceptance:
  - Poster image and click-to-play; no auto-download or autoplay.
  - Captions, transcript and visual descriptions as needed.
  - Keyboard controls.
  - Consented assets and accurate claims.
  - Tested on the low-bandwidth profile.
  - No fabricated evidence or testimonials.
- CONTENT-01 | PR | PRD §23 | Record actual receipt of materials (logo, photos, captions, authorized names/quotes, descriptions, financial/impact docs, social links). Assign a content owner. Verify permissions before publishing. The "sad puppy" remark is not a requirement.

## E. Inquiry form (brief draft fields; refinable with a documented reason)

- INQ-01 | W | PRD §5 | Inquiry type: dropdown of donor, funder, university, business, volunteer/mentor, other. Always required.
- INQ-02 | W | PRD §5 | Name: text. Always required.
- INQ-03 | W | PRD §5 | Email: email. Always required.
- INQ-04 | W | PRD §5 | Phone: text. Optional.
- INQ-05 | W | PRD §5 | Organization and role: text. Required when not an individual.
- INQ-06 | W | PRD §5 | Country/state: dropdown. Always required.
- INQ-07 | W | PRD §5 | Pillars of interest: multi-select. Always required.
- INQ-08 | W | PRD §5 | Type of support: multi-select of funding, student projects, mentoring, expertise, in-kind. Always required.
- INQ-09 | W | PRD §5 | Giving range: dropdown. Donors and funders only. Range values are not specified.
- INQ-10 | W | PRD §5 | University and program: text. Universities only.
- INQ-11 | W | PRD §5 | Message: long text. Always required.
- INQ-12 | W | PRD §5 | Newsletter opt-in: checkbox. Optional.
- INQ-13 | W | PRD §5 | Consent to be contacted: checkbox. Always required.
- INQ-14 | W | PRD §5 | Source page: hidden, captured automatically. Always.
- INQ-15 | W | PRD §5, §6 | Contact consent is separate from newsletter subscription.
- INQ-16 | W | PRD §5 | Normalize email for matching without merging every inquiry into one conversation.
- INQ-17 | AP | PRD §7 | POST /api/inquiries with validated conditional fields, consent, source and an idempotency key. Returns a stable ID without revealing private contact data.
- INQ-18 | TD/AP | PRD §23 | Business/org submitter journey through Work With Us. Donor, funder, university, volunteer/mentor and other types are retained.
- INQ-19 | AP | PRD §23 | Intake flow:
  - Validate and check consent; save inquiry and contact link; status New.
  - Assign by configurable rule or intake owner.
  - Fixed acknowledgment to the submitter and email to the assigned staff member.
  - Unassigned queue plus fallback notification so nothing disappears.
- INQ-20 | AP | PRD §23 | The acknowledgment is not a staff response. It promises no partnership or reply date. Email jobs are durable and idempotent; delivery failures are shown to staff. Test: one submission produces one inquiry and one of each email; a mail outage keeps the record recoverable.
- INQ-21 | AP | ST | Recommended first integration slice: public inquiry, saved contact/inquiry, owner/status, acknowledgment/notification, protected staff view. This is a proposal.

## F. Admin, CRM, CMS and consent

- ADM01 | W+C | PRD §5 | Authentication gates staff routes. MFA is actually exercised. Admin/editor/viewer rules are enforced on server requests. The dashboard shows a DB-backed metric (e.g. pending reviews or overdue inquiries).
- CRM01 | W·P0 | PRD §5 | Notes and additional contacts; assign owners. Statuses: New, Contacted, In conversation, Partner/Donor, Closed. A repeat email matches one contact but keeps distinct inquiries and history.
- CRM01a | W | PRD §23 | "Partner and donor enclosed" in the transcript means the canonical Partner/Donor status: not a new combined stage and not split stages.
- CRM01b | AP | PRD §23 | Record detail in one place: organization, primary contact, additional contacts, original submission, dated notes, owner, status history.
- CRM01c | AP | PRD §7 | "Define where additional contacts attach."
- CRM02 | W | PRD §5 | Filter by type, status, pillar and owner. Only admins export. Viewer/editor direct URL or API attempts are denied and logged. CSV neutralizes formula injection.
- CRM03 | W | PRD §5 | Exactly one fixed acknowledgment and one staff notification per inquiry, retry-safe. Failures don't lose the inquiry. AI drafts are never auto-sent.
- CRM04 | W | PRD §5 | Rate limiting and spam checks. No staff response after 5 business days shows a visible flag; the auto-acknowledgment doesn't count. Confirm timezone and holidays (and when the clock starts, per §16).
- **Confirmed team refinement of CRM01 and CRM04, December 3.** Original submission opens first. The inbox shows Replied and the first reply date. An actual first reply advances New to Contacted. A note on unassigned open work claims it for the author and advances New to Contacted. Editors see unassigned work and their own assignments. [Decision and implementation evidence](../handoffs/2026-12-03-inquiry-forms-workflow.md).
- ADM02 | W | PRD §5 | CRUD inventory for all business tables. Audit/version records are protected from edit/delete; document this exception to the literal "all tables" request. Foreign keys prevent broken references.
- CMS01 | W·P0 | PRD §5 | Pages, stories and business profiles editable without code. Drafts stay private until editor/admin publishes. Prior revisions available. Derived results are corrected via reviewed source data, not headline text.
  - Daniel request, December 3 Mountain time · [Website numbers in Admin](../handoffs/2026-12-03-report-impact.md#website-numbers-in-admin). Choose automatic KPI updates or a dated, sourced public figure for each headline. Preserve the calculated KPI, field evidence and private financial data. Local implementation verified with synthetic data.
  - Daniel/team refinement, December 3. Edit whole FAQ and social controls, constrain header placement, move links explicitly between drafts and preserve the selected photo when cropping or publishing. [Decision and local checks](../ai-work-log.md#2026-12-04t030627z-daniel-editor-controls).
- CONS01 | W·P0 | PRD §5 | Each media/story record links each depicted person's consent: giver, date, scope. Children need guardian consent. Withdrawal unpublishes and removes access, including cached and object-storage copies.
  - Daniel/team clarification, Dec 3. [Website photo review](../handoffs/2026-12-04-photo-screening.md) records each adult’s consent and each child’s assent plus guardian permission. Fictional examples cannot authorize use. External cache and distributed copy removal remain operational checks.
- ROLE-01 | W/AP | PRD §6 | Proposed matrix (Admin / Editor / Viewer):
  - View dashboard: Y / Y / read-only, restricted fields.
  - Create assigned field entries: Y / Y / N.
  - Edit assigned CRM and drafts: Y / Y / N.
  - Approve entries and publish: Y / Y / N.
  - Export CRM: Y / N / N.
  - Manage users and roles: Y / N / N.
- ROLE-02 | AP | PRD §6 | Decide whether field staff are narrowed Editors or a separate capability. Don't let every recorder publish or read donor data.
- ROLE-03 | W/TD | PRD §23, DEC D005, AG | Baseline is Admin/Editor/Viewer; "Reviewer" is unresolved. No fourth role. No silent approval grants. Approvals are explicit permissions; naming someone "reviewer" grants nothing.
- ROLE-04 | AP | PRD §23 | Open questions: Admin's financial approvals and publishing; which financial/scenario inputs Editors maintain; Viewer has no write and no CSV.

## G. Field app (FLD01–07, entry contract, inputs, offline security)

- ENT-01 | W | PRD §5 | Entry contract: project/business, pillar, entry type, date, automatic GPS, type-specific metrics, optional photos and note, per-person consent, signed-in recorder identity, review status.
- ENT-02 | W | PRD §5 | Business metrics are employees, hours and monthly revenue.
- ENT-03 | W/AP | PRD §5 | Store currency and reporting period explicitly.
- ENT-04 | AP | PRD §5 | If GPS is denied or absent, show a visible unresolved-location workflow. Never invent coordinates or silently claim it was met.
- FIN-01 | W | PRD §5 | Project or business: dropdown. Always required.
- FIN-02 | W | PRD §5 | Pillar: dropdown. Always required.
- FIN-03 | W | PRD §5 | Entry type: dropdown of visit, people served, business metrics, story. Always required.
- FIN-04 | W | PRD §5 | Date: date. Always required.
- FIN-05 | W | PRD §5 | Location: GPS captured automatically. Always required.
- FIN-06 | W | PRD §5 | Metrics: numbers for people served, employees, hours, monthly revenue. Required depending on entry type.
- FIN-07 | W | PRD §5 | Photos: image upload. Optional.
- FIN-08 | W | PRD §5 | Consent per person shown: checkbox plus name. Required when photos or a story are used.
- FIN-09 | W | PRD §5 | Note: long text. Optional.
- FIN-10 | W | PRD §5 | Recorded by: staff user, captured automatically. Always.
- FIN-11 | W | PRD §5 | Review status: dropdown of pending, approved, rejected. Always.
- FLD01 | W·P0 | PRD §5 | Manifest, icon, service worker and cached shell let a previously loaded app open without signal. State that first install and authentication need a connection.
- FLD02 | W·P0 | PRD §5 | Save the entry and compressed photo blobs to IndexedDB before showing "Saved on this phone". Close/reopen preserves the queue. Quota failures are visible and never report false success.
- FLD03 | W·P0 | PRD §5 | Client UUID plus server uniqueness. States: queued, syncing, synced, failed. Keep local data until server acknowledgment. Sync on reconnect while the app is open. Manual retry. Test background behavior on the target Android browser.
- FLD03a | W | PRD §5 | Original wishlist: automatic sync on reconnect, background photo upload, resume interrupted uploads. Caveats and manual retry don't replace these; record device limits plus the alternative.
- FLD04 | W·P0 | PRD §5 | Compress/resize before transfer. Resume via persistent state or a justified resumable protocol. Metadata and each photo have independent completion state. Restart-only upload does not count as resume.
- FLD05 | W·P0 | PRD §5 | Send the base version on edit. If changed by another user, keep both versions and show a comparison for staff choice. Silent last-write-wins fails.
- FLD06 | W·P0 | PRD §5 | Synced entries are pending. Authorized staff approve or reject with actor and time. Editing an approved entry creates a new pending revision; the approved version stays live until the new one is reviewed.
- FLD07 | W·P0 | PRD §5 | Airplane test: 10 entries with photos offline, close/reopen, reconnect, interrupt and retry an upload, verify all 10 in admin with no loss or duplicates.
- OFS-01 | AP | PRD §5 | Cache only minimum operational data.
- OFS-02 | AP | PRD §5 | Drafts are visible only to the signed-in user. Warn about device-storage risk on shared phones.
- OFS-03 | AP | PRD §5 | Require renewed server authorization before sync after session expiry. A queued record doesn't bypass revoked access.
- OFS-04 | AP | PRD §5 | Deliberate sign-out policy: unsynced drafts are neither silently destroyed nor exposed to the next user.
- FAPI-01 | AP | PRD §7 | POST /api/field-entries/sync takes client UUID, base version and payload; returns the accepted version or a conflict with recoverable versions.
- FAPI-02 | AP | PRD §7 | Resumable upload session with persisted progress. Verify owner, type, size, consent and completion before review or publication.
- FAPI-03 | AP | PRD §7 | POST /api/field-entries/:id/review takes reviewer, decision and expected version; audit written atomically.
- LOC-01 | BG/AP | PRD §6 | 161 towers (Jul 2026) are not a guarantee of service. Honiara vs provinces power gap. Design for interrupted connectivity and power. Confirm with the client: devices, carriers, locations, data budgets, languages, charging.

## H. AI and university board

- AI01 | W | PRD §5 | Triage suggests type, pillar, likely value, spam flag, owner and rationale. Staff can override; overrides are logged.
  - December 3 Mountain time verification: real automatic and staff-triggered AWS runs, saved correction history and internal approval. Suggestions name a queue only. AIA-05 has a historical 30-case run on prompt v1. Current v3 and likely-value accuracy remain unverified. [Audit](../ai-work-log.md#2026-12-04t062158z-daniel-live-ai-triage-audit).
- AI02 | W | PRD §5 | Editable first-reply draft with an explicit approve/send action.
- AI03 | W | PRD §5 | Donor-update draft from approved entries for a selected period, linking every figure to its source. Deferrals must be recorded. §3 calls this the "AI newsletter workflow".
- AIA-01 | W/AP | PRD §5 | Human approval before any AI output leaves SR&C.
- AIA-02 | AP | PRD §5 | Send only fields on an approved list. No beneficiary PII and no unconsented photos. Prefer no photo input at all.
- AIA-03 | AP | PRD §5 | Record provider/model, input fields, cost assumptions, output provenance and downtime behavior.
- AIA-04 | AP | PRD §5 | If the provider fails, manual intake and staff editing still work.
- AIA-05 | W/AP | PRD §5 | Evaluate at least 30 realistic inquiries with labels fixed beforehand. Report actual results, class-specific errors and override rates. Fabricated or unexecuted evaluations never count.
- AIA-06 | C | PRD §5 | The source encourages AI help with MFA. The team remains responsible.
- AIA-07 | AP | PRD §7 | AI draft endpoints are staff-only with approval state and traceable source IDs. Tables: AIRecommendation, AIOverride, AIOutputSource.
- UNI01 | W | PRD §5 | If included: open problems, applications, scoring against a stored rubric, approvals, milestone progress reports, authorized funding releases.
- UNI01a | W | PRD §5 | Define applicant access, reviewer access, currency, approval authority, and what happens after rejection or a missed milestone.
- UNI01b | W | PRD §5, §13 | If simplified to an inquiry path, the presentation must say scoring and milestone funding are not implemented. Never silently omit. Decide Monday.
- UNI01c | AP | PRD §7 | Tables: Opportunity, Application, RubricCriterion, ApplicationScore, Milestone, ProgressReport, FundingRelease. Track releases without payment execution.
- UNI-Q | W | PRD §16 | Open question: does milestone funding mean tracking or executing payments?

## I. Non-functional (§6) and data/API (§7)

- NFR-BW-01 | C/W | PRD §6 | Every in-country screen is under 1 MB cold first load and readable in 5 s on slow 3G.
- NFR-BW-02 | AP | PRD §6 | Avoid mandatory video, heavy maps, many font families and large bundles. Auto-compress uploads.
- NFR-BW-03 | AP | PRD §6 | Evidence: all requests and transferred bytes, readable-content timing screenshot, offline vs reconnect comparison.
- NFR-A11Y-01 | C | PRD §6 | WCAG 2.2 AA: labels, keyboard, visible focus, alt text, contrast, error identification, touch targets.
- NFR-A11Y-02 | C | PRD §6 | Manual testing plus Lighthouse. Lighthouse Accessibility of at least 90 is required (Trello). The score alone is not conformance.
- NFR-A11Y-03 | AP | PRD §6 | Evidence: keyboard walkthrough, contrast checks, labeled forms, mobile screenshots, issue/fix list.
- NFR-SES-01 | C/AP | PRD §6 | Secure, HttpOnly, SameSite cookies. Shared session store. Server-side authorization. CSRF protection. MFA, rate limits, validation, parameterized SQL.
- NFR-SES-02 | AP | PRD §6 | Evidence: negative role tests, cookie inspection, login and expiry checks. Don't rely on hidden buttons.
- NFR-PRIV-01 | W/AP | PRD §6 | Minimal data, published privacy policy, consent on forms, separate newsletter opt-in, private media until approval, minimized public coordinates.
- NFR-PRIV-02 | AP | PRD §6 | Evidence: withdraw media and confirm access ends; test missing guardian consent and unapproved API queries.
- NFR-AUD-01 | AP | PRD §6 | Audit who changed, approved, published, withdrew, exported or overrode AI, with timestamps and object IDs. No secrets or sensitive values in logs. Protected write path.
- NFR-BAK-01 | W/AP | PRD §6 | Daily DB backups plus a media recovery plan, restore instructions and retention policy. Evidence: restore record, counts, timestamps, sample attachments, limits.
- THREAT-01 | AP | PRD §6 | Protect donor contacts, consent records, unpublished stories, field drafts, credentials and result integrity. Entry points: forms, login, upload, sync, cloud admin.
- THREAT-02 | AP | PRD §6 | Test spam, unauthorized export, injection/XSS, malicious uploads, stolen/shared phones, leaked photos, duplicate sync, accidental publication. Each risk has an owner, mitigation and result. Not a legal certification.
- DB-01 | AP | PRD §7 | One repo, one deployable app, one PostgreSQL, object storage for media. Public, admin and field as routes. Node/Express optional.
- DB-02 | AP | PRD §7 | Identity: StaffUser, Role, UserRole, Session. Unique auth identity; no secrets in rows.
- DB-03 | AP | PRD §7 | CRM: Organization, Contact, Inquiry, InquiryPillar, SupportType, InquirySupport, ContactNote, StatusHistory. One contact has many inquiries; join tables for many-to-many.
- DB-04 | AP | PRD §7 | Programs: Pillar, Project, Business, ProjectPillar. Decide whether projects span pillars. Field entry FK to a valid project or business.
- DB-05 | AP | PRD §7 | Field: FieldEntry, FieldEntryRevision, MetricObservation, SyncOperation, Conflict. Unique operation IDs; version; entry/captured/synced/review times; units, period, currency.
- DB-06 | AP | PRD §7 | Media: MediaAsset, Consent, MediaConsent, Story, ContentPage, ContentRevision. Multiple consents per item; draft/published/withdrawn lifecycle; object keys, not image bytes.
- DB-07 | AP | PRD §7 | Operations: AuditEvent, EmailOutbox (delivery status, idempotency key).
- MET-01 | W/AP | PRD §7 | People served: define unique vs instances vs households vs visits. Without stable IDs, don't claim deduplicated individuals.
- MET-02 | AP | PRD §7 | Employees: latest approved snapshot per business at a specified date. Never sum monthly snapshots.
- MET-03 | AP | PRD §7 | Hours: sum only non-overlapping periods, with unit and scope.
- MET-04 | AP | PRD §7 | Revenue: business, currency and month required. Block duplicate business-month submissions. No currency mixing without a defined conversion source and date.
- MET-05 | AP | PRD §7 | As-of date definition (latest observation, approval cutoff, or period end), applied consistently.
- API-PUB | AP | PRD §7 | GET /api/public/impact returns approved aggregates, definitions and as-of dates, with no notes or contacts.
- API-EXP | AP | PRD §7 | Export endpoint is admin-only.
- API-CON | PR/AP | PRD §7 | Each contract records schema version, samples, validation errors, roles, null behavior and owner. Coordinate migrations; no independent renaming of shared fields.
- ARCH-PRE | AP | PRD §22 | Server- or pre-render public content. Editor code stays out of public bundles. Hydrate only where needed.

## J. Testing gates (§14) and release

- T-INTAKE | AP | PRD §14 | Each path prefills type. Invalid/conditional input rejected. Consent enforced. Dedup with separate inquiries. (Lead A)
- T-AUTH | AP | PRD §14 | Anonymous, viewer and editor direct API attempts are blocked. MFA and expiry behave as documented. (D+B)
- T-OFFLINE | AP | PRD §14 | 10 entries/photos survive close/reopen. Retries yield exactly 10. Interrupted upload resumes. (C)
- T-CONFLICT | AP | PRD §14 | Two offline editors cannot silently overwrite; staff resolve both versions. (C+B)
- T-PUB | AP | PRD §14 | Pending and rejected stay private. Aggregates use correct units, periods and latest-snapshot rules. (B)
- T-CONSENT | AP | PRD §14 | Withdrawn item disappears from pages and direct asset URLs. Guardian consent required. (C+A)
- T-AI | AP | PRD §14 | 30-case report. Provider failure keeps manual flows. Sensitive inputs excluded. No automatic outward output. (B or A)
- T-PERF | AP | PRD §14 | Payload and timing goals met. Five key pages evaluated. Critical keyboard/form issues fixed. (A+C)
- T-INFRA | C | PRD §14 | DNS/HTTPS redirect, multi-AZ configuration, private DB, Secrets Manager, saved config, merged PR. (D)
- T-RECOV | AP | PRD §14 | Backup verified. Separate restore and rollback tested with limits recorded. (D+B)
- T-HANDOFF | W | PRD §14 | An actual SR&C staff member publishes, approves and exports unaided before sign-off. A proxy does not replace this. (A)
- T-SUBMIT | C | PRD §14 | All files and links open. Code ZIP has setup instructions and no secrets. Checked by a non-author.
- TLOG-01 | PR | PRD §14 | Test log fields: ID, environment/commit, date/device/network, prerequisites, steps, expected, actual, evidence, pass/fail, defect card, retest. Demo is not test proof; record actual results.
- GATE-01 | PR | PRD §14 | Release gate:
  - No open data-loss, unauthorized-access, private-media or false-impact defects.
  - Course evidence present.
  - Wishlist gaps documented with alternative and rationale.
  - Feature freeze is internal; the deadline is Thu 11:59 PM.

## K. Definition of Done and Scrum/board process

- DOD-T1 | C (Trello) | PRD §11 | Pages look good and are responsive on desktop and mobile.
- DOD-T2 | C | PRD §11 | Works end to end: UI, frontend, backend, DB.
- DOD-T3 | C | PRD §11 | Lighthouse Accessibility of at least 90.
- DOD-T4 | C | PRD §11 | The README lists behavioral requirements, each marked Complete or Not complete.
- DOD-T5 | C | PRD §11 | Code merged to main.
- DOD-T6 | C | PRD §11 | Live in the cloud at a real public URL; staff features still require login.
- DOD-M1 | AP | PRD §11 | Acceptance passes, including bad input and failure states.
- DOD-M2 | AP | PRD §11 | Reviewed, merged, and works with current migrations and contracts.
- DOD-M3 | AP | PRD §11 | Works on the deployed environment; nothing that only runs on a developer machine.
- DOD-M4 | AP | PRD §11 | Authorization, consent, privacy, accessibility and performance checked.
- DOD-M5 | AP | PRD §11 | Audit/provenance present; no secrets committed or in evidence.
- DOD-M6 | AP | PRD §11 | Docs, test evidence and limits current; PO can inspect.
- SCRUM-01 | PR | PRD §11 | PO acceptance ("Accepted by PO" column) does not replace the DoD. Never mark partial work Done or count screenshots as functional. Return unfinished work to the backlog transparently.
- SCRUM-02 | AP | PRD §11 | Daily rhythm (recommendations): planning 20–30 min with pre-work screenshots; Daily Scrum up to 15 min mid-day; about 10 min integration checkpoint; review 15–20 min; retro 10 min with one owned improvement.
- SPRINT-MON | AP | PRD §11 | Mon goal: a donor inquiry persists across restart and is visible on a protected staff page. Exit: board links/PNG, burndown, one DB slice.
- SPRINT-TUE | AP | PRD §11 | Tue goal: field entry moves from offline capture to review on the deployed system. Pair on photo/consent; refine ERD.
- SPRINT-WED | AP | PRD §11 | Wed goal: approved data changes public impact. Roles, CRM, consent, email/AI. User/offline/30-inquiry/performance tests. Five page evaluations; persistence proof; five feedback changes; pass/fail log.
- SPRINT-THU | AP | PRD §11 | Thu goal: recoverable, documented, handoff-ready. Freeze 5 PM, release checks 7 PM, upload by 9 PM.
- SPRINT-FRI | AP | PRD §11 | Fri: present; post-deadline changes only if instructors permit.
- FJ-MON | C | PRD §12 | Monday FigJam/Trello:
  - Roles and two personas.
  - MoSCoW covering all INTEX requirements, at least 5 nice-to-haves, and one justified Won't Have.
  - OKR with justification.
  - Current-state journey of at least 10 steps (task, emotion, pain), plus biggest pains.
  - 5 Whys or MECE tree.
  - Each person's paper wireframe.
  - Trello URL, Product Goal, board screenshot, burndown, first two matrix columns.
  - Timing: screenshot after planning and before work; every card has Scrum Poker points; each Sprint Backlog card has one assignee.
- FJ-TUE | C | PRD §12 | Tuesday FigJam/Trello:
  - Sprint Goal and backlog (screenshot before work).
  - Three AI-generated designs × three screens, each evaluated; pick design 1/2/3 with a paragraph.
  - ERD, architecture and data-flow diagrams.
  - At least 8 cards sized 1–8 with exactly one owner each; keep the instruction visible.
- FJ-WED | C | PRD §12 | Wednesday FigJam/Trello:
  - Burndown and backlog before work (at least 8 cards, sized 1–8, one owner).
  - Five key pages on desktop and mobile, functional items circled and nonfunctional crossed out.
  - Lighthouse score; errors caught/missed; heuristic issues/impact/fixes.
  - Deployed URL plus page and DB screenshots; the working page saves real data.
  - Tester identity/justification and five planned changes.
- FJ-THU | C | PRD §12 | Thursday FigJam/Trello:
  - Backlog before work (same card rules).
  - Wireframes vs final screens; scope added/removed and why.
  - Presentation plan; future plans and handoff gaps.
  - 2 shoutouts and 2 improvements per person.
  - Honest problem-fit paragraph (does not affect score).
  - Hours, top 3 contributions and a resolved blocker per person.
  - Completed matrix; export the full section.
- FJ-GEN | C/PR | PRD §12 | Inspect the template at readable zoom. Never reconstruct missed screenshots; record the omission and ask the instructor.
- TRELLO-01 | C | PRD §12 | Columns: Product Backlog, Sprint Backlog, In progress, Done, Accepted by PO. All classes' work goes on the board. One whole-week burndown, never reset. Record scope changes. Agree whether it burns at Done or Accepted. Everyone tracks time on the active card.
- CARD-01 | PR | PRD §10, §13 | One active card per person. Exactly one accountable owner per card. Flag blocks promptly. Small branches, second-person review, frequent merges. Agree route ownership. Pair on auth, schema, sync and first deploy. Daily system walkthrough.
- CARD-02 | AP | PRD §13 | Story card template: title, story, problem, requirement IDs and source, owner/reviewer/helpers, estimate 1–8, dependencies, Given/When/Then plus invalid and authorization/offline/failure cases, evidence, DoD, time log, limitations. Don't put epics into a one-day sprint.
- CARD-03 | AP | PRD §13 | Starter backlog: 20 cards (product goal through submission audit) with owner, day and proof. Includes the university card "decide Mon" and the AI 30-case work as a separate card.
- OWN-01 | TD | PRD §10 | Daniel is PO and Ivy is SM all week; both develop. Everyone can explain the whole system.
- OWN-02 | AP | PRD §10 | Proposed lanes: A Daniel (public, inquiry, brand, narrative); B Drew (DB, API, CRM, AI/email); C Ivy (PWA, sync, consent capture); D Seth (AWS, auth with B, PDF). Commit 65–70% of capacity.
- Q-§16 | W/AP | PRD §16 | Open questions:
  - SR&C monthly budget.
  - Priority wishlist problems.
  - Owner of domain, DNS, email and cloud account.
  - Phones, browsers, carriers and languages.
  - Metric definitions and dedup.
  - Actual permissions.
  - Approved legal facts and consent records (110 vs 115).
  - Milestone funding: tracking or execution.
  - Definition of 5 business days.
  - Whether an SR&C staff member can do sign-off.
- RISK-01 | AP | PRD §16 | Risks: offline loss; DNS delay (team hostname with a transfer path); backend bottleneck; email restrictions; late evidence (D checks the template); scope overload (record alternatives); AWS spend (alerts, bounded scaling, post-course ownership/retention decision).
- DECTPL-01 | PR | PRD §16 | Decision record fields: date/owner, problem/source, options, decision/reason, effect, requirement changed, clarification, evidence/revisit trigger.

## L. Daniel additions (§20–23; SB extras marked SB)

- MENT-01 | DI | PRD §20 | Job-readiness hub connecting outlying-island people with mentors before travel (Honiara/Guadalcanal assumed). Reverse recruiting for employers. Paid local mentors, wages kept local. HXP (formerly HEFY, one organization) as a prospect only. Labour Division referral is to explore.
- MENT-02 | DI | PRD §20 | Admin toggle enables or disables the mentorship section.
- MENT-03 | AP | PRD §20 | Toggle is admin-only, audited and server-enforced. SB adds that editors/viewers cannot change it via the API.
- MENT-04 | AP | PRD §20 | Off disables public pages and intake routes, not just navigation. Staff keep their records.
- MENT-05 | AP | PRD §20 | Learner, mentor and employer intake is identified, consented, validated, and stored with source and status in CRM.
- MENT-06 | AP | PRD §20 | Candidate sharing needs consent and staff review. Profiles and locations are not public.
- MENT-07 | AP | PRD §20 | Matching is staff-mediated. No automated hiring and no guarantees.
- MENT-08 | AP | PRD §20 | In-country bandwidth and accessibility goals apply. Plan offline/local enrollment.
- MENT-09 | AP | PRD §20 | Show a training opportunity with honest status: concept/pilot/active (SB: "concept, pilot intake or active"). Labeled demo data. Later scope: LMS, auto-matching, payroll, marketplace.
- MENT-10 | AP | PRD §20 | Pilot goals for after INTEX, not promises:
  - Interview 10 employers and 10 learners; 3 employer expressions of interest.
  - 10 learners and 2 paid mentors.
  - 8 of 10 pass a practical assessment.
  - 6 of 10 in paid work within 90 days, with 90-day retention.
  - 100% local paid roles.
  - 6 months of costs plus a 3-month reserve before hiring.
  - Repeatable campaign measured on net funds.
- MENT-11 | AP | PRD §20, SB | Report direct program jobs, placements into existing vacancies, additional employer jobs, and local income separately. Track unique people, hours/FTE, duration, wages/currency, retention. Exclude volunteers; dedup. SB: never add wages to revenue as one impact total.
- MENT-12 | DI/AP | PRD §20 | 9 vs 50 jobs is illustrative only; 41 more is about 5.6×. Label it "Illustrative scenario to validate" and disclose extra funding.
- MENT-SB | DI/AP | SB | Open questions:
  - Pilot islands; travel-before vs after arrival; jobs on home islands.
  - Which occupations and credentials employers recognize.
  - Eligibility, ages, language, accessibility, participant protection.
  - Who pays mentors and employs graduates.
  - Definitions behind 9 and 50.
  - What can be demoed this week.
  - Post-INTEX owners.
  - SR&C accounts and payment route; who approves fundraising content.
  - Pause/stop criteria.
  - Employer verification.
- FUNDM-01 | AP | PRD §20, SB | Formulas:
  - Monthly funding gap = operating cost − dependable unrestricted funding.
  - Runway = unrestricted cash ÷ monthly net burn (when burn is positive).
  - Cost per retained placement.
  - SB adds: monthly operating cost = payroll + training + participant support + admin + tech + fundraising + reserve.
  - SB adds: required recurring donors = uncovered cost ÷ net average gift.
  - SB: don't use restricted grants for unrelated salaries or double-count grant drawdowns.
- FUNDM-02 | AP | SB | Ten funding routes to validate: recurring donors, cohort/mentor sponsors, employer training, grants, universities, HXP-type groups, public employment services, SR&C business surplus (surplus, not revenue), pooled industry fund, social campaign. Social media is a channel, not a source.
- D2I-01 | DI | PRD §21 | Track where the Lindleys' funding goes and translate it into local benefits. "US$10 = one student-year" is a question, not a claim.
- D2I-02 | BG | PRD §21 | CBSI Nov 30, 2026: 0.1224 USD per SBD (about SBD 8.1699 per US$1). Use the actual transaction FX; never re-rate old receipts. FX is not purchasing power.
- D2I-03 | BG | PRD §21 | Fee ceilings (MEHRD, Jan 21, 2026): non-urban primary SBD 250; urban primary SBD 1,200; non-urban junior secondary SBD 800. These are ceilings, not SR&C bills. SB: schools may get approval for higher fees.
- D2I-04 | AP | PRD §21 | Chain: Receipt, Transfer, Allocation, Expense, Delivery, Outcome, each with listed fields. SB adds anonymous/public preference and account references. A transfer is not a donation; an allocation is not spending; a payment does not prove an outcome. Use pooled allocation rules and reconcile across currencies.
- D2I-05 | AP | PRD §21 | Three public measures, never summed: Projected, Funded (cash vs pledges, restrictions), Delivered (actual records, as-of date).
- D2I-06 | AP | PRD §21 | Cost catalog (student, mentor, cohort, water/shelter) with source, date, location, currency, quantity, validity, scope, co-funding and approver. SB: an admin approves unit costs.
- D2I-07 | AP | PRD §21 | Calculator: net usable funds; potential units limited by capacity; incremental capacity; student gap floored at 0; cost per delivered unit. Website-attributed is not website-caused; capture channel/campaign. The US$1,000 example (32 gaps) is illustration only.
- D2I-08 | AP | PRD §21 | Acceptance:
  - Every receipt/expense has source, category and evidence, or an unresolved flag.
  - Claims use approved dated costs; expired or unapproved never shown as verified.
  - Permissioned, audited import with traceable corrections.
  - Test mixed currency, partial, co-funded, fees, refunds, missing receipts, expired costs, repeat imports.
  - Honest category split.
  - One education unit and one mentor unit validated before promises.
  - INTEX demo: one cost unit and a receipt-to-delivery path with demo data.
- D2I-SB | AP | SB | Support a US$10 input without year claims. Don't divide all spending by 977. Financial evidence stays private. Collect the data request list from the Lindleys.
- ED-01 | DI | PRD §22 | Framer/Wix-style no-code admin editor (Airo and Replit also mentioned) for fundraising, About and other pages. Not an original requirement.
- ED-02 | AP | PRD §22 | Editor areas: pages, sections catalog/outline, live preview (desktop/tablet/mobile), section controls, media library (upload, compress, crop/focal, caption, alt, consent), publishing bar. No JSX, SQL or deploy edits by staff. Keyboard alternative to drag-and-drop.
- ED-03 | AP | PRD §22 | First release: text/photos/links; add/reorder/duplicate/hide/remove sections; approved variants/themes; global nav/footer/social with preview; draft/autosave/preview/history/publish/unpublish/rollback; compose only registered components. Freeform canvas, arbitrary CSS/JS, multiplayer and plugins are separate projects.
- COMP-01 | AP | PRD §22 | Components (each with protected behavior): Hero; Story with photo; Photo gallery; Impact numbers (figures from approved data only); Funding to impact; Program cards; People quote (no invented testimonial); Partner strip (prospects not shown as partners); Accountability summary; FAQ (keyboard disclosure); Inquiry CTA; Rich text (sanitized).
- COMP-02 | AP | PRD §22 | Header/footer are protected from removal. Privacy and contact links always available. Map and heavy modules are optional loads with their own performance test.
- ED-ARCH | AP | PRD §22 | Registered components with typed props, validation and schema version. PG stores section IDs, types, props and references. Public reads only the published revision. Never compile or execute staff code. Layout cannot overwrite impact, fees, consent or financial data. Tables: Page, PageRevision, Section, SiteSettingsRevision (including mentorship visibility), PublicationAudit.
- ED-PUB | AP | PRD §22 | Save, preview, publish:
  - Show Unsaved/Saving/Saved/Failed accurately; keep work on network errors.
  - Optimistic version conflict, no silent overwrite.
  - Authenticated, non-indexed previews.
  - Validate schema, links, consent, themes, accessibility.
  - Atomic publish pointer plus audit; cache refresh.
  - Revert is a new publish and never restores withdrawn consent.
  - Live consent filters apply even when cached; errors keep the last good page; unknown schema produces a safe error.
- ED-A11Y | AP | PRD §22 | Keyboard move-up/down with announced changes. Semantic landmarks, visible focus, descriptive links. Contrast-checked themes that block unsafe combinations. Alt text vs decorative images. Reduced-motion respected; no scroll hijack or autoplay. Dialog focus management. Zoom/reflow, long text and missing-image tests. Responsive compressed images with reserved dimensions and lazy-loading; strip location metadata. Measure the editor if used in-country, otherwise provide a lighter path; admin pages are not silently exempt.
- ED-SPIKE | AP | PRD §22 | Time-boxed Puck (MIT) vs custom spike: Hero and Story, save/reload, mobile preview, real publish. Measure bundle, keyboard, validation and migration. Framer/Wix are not hosts.
- ED-ACC | AP | PRD §22 | Non-technical tester edits, adds/reorders, previews, publishes live and restores within about 10 min unaided. Drafts private; viewers can't write; impact can't be typed over; concurrent edits preserved; withdrawn photo stays hidden after rollback. 4 of 5 testers can state purpose, who it helps and how to help, and call it warm/trustworthy.
- ED-OPEN | PR | PRD §22 | Decide: photos/stories; donation destination; section types; editor approach; publish roles; DB representation; maintenance owner; in-country editor use.
- DASH-01 | DI | PRD §23, DEC D007 | Public: money raised, people helped, jobs created. Admin: this month's money, next month's projection, runway, employees sustainable, local jobs.
- DASH-02 | AP | PRD §23 | Definitions and safeguards:
  - Monthly funding: gross/fees/net/restricted; state receipt vs accounting month.
  - Projection: never counted as cash; method, date, low/base/high.
  - Runway: unrestricted ÷ net burn; show "no finite runway" when burn ≤ 0.
  - Employees sustainable: stated horizon and FTE basis; no permanent jobs from one-off donations.
  - Local jobs: separate payroll, placements and projections.
  - People helped: person vs visit.
  - Public money raised: currency, reconciled, no donor identities.
- DASH-03 | AP | PRD §23 | Behavior:
  - Date/program/pillar filters.
  - Actual vs projected styled distinctly.
  - Drill-down to records.
  - Currency/rate date and as-of labels.
  - Empty and stale states.
  - Text summaries and data tables (not color-only).
  - Public charts use approved aggregates only.
- DASH-04 | AP | PRD §23 | Checks: totals reconcile; no silent USD/SBD or partial-month mixing; forecasts move while actuals stay fixed; restricted funds excluded; zero burn and missing wages show clear states; duplicates excluded; no unapproved data public; keyboard plus table alternative.
- NEXT-23 | PR | PRD §23 | Next decisions: About vs Home and the Work With Us label; Viewer vs Reviewer; content owner and consent; video owner; intake rules and email; metric/period/currency/cost approval; split into 4 work packages.

## M. Process and repo rules

- PROC-01 | PR | AG | At session start read README, AI_START_HERE, status, decisions, ai-work-log, the full PRD and the second brain. Refresh from the repo; don't rely on chat summaries.
- PROC-02 | PR | AG, ASH | Label provenance: Original course / Original client / Daniel/team idea / Assistant proposal / Confirmed decision / Verified result. Log conflicts. Never silently remove requirements.
- PROC-03 | PR | AG | Check git status before changes. One branch and one owner per card. Sync clean main first. PRs and review for implementation. No discarding work, reset, or force-push of shared branches. ONB: no reset --hard.
- PROC-04 | PR | AG | Coordinate before touching shared schemas, dependency manifests or central PRD sections. Use dated handoff files (HO: YYYY-MM-DD-author-card.md, no secrets).
- PROC-05 | PR | AG, RM | The HTML PRD stays authoritative until a checked migration. prd-readable.md is generated; don't keep two PRDs. Original sources are authoritative for original requirements.
- PROC-06 | C/PR | AG, WA | Trello and FigJam remain required. PRs link to cards; don't create a competing task system.
- PROC-07 | PR | AG | Don't publish unreviewed field data, override protected impact figures, expose drafts, send unreviewed AI replies, or restore withdrawn media via rollback.
- PROC-08 | PR | AG | Use synthetic data. Don't invent partners, quotes, outcomes, wages or budgets.
- PROC-09 | PR | AG, ASH, ONB, GI | No secrets, AWS credentials, .env, donor exports, beneficiary data, DB dumps, payroll or unapproved photos in git. Keep approved media separate from raw assets. GI excludes .env*, .aws/, *.pem/*.key, uploads/, raw-client-assets/, private-data/, *.sqlite and *.dump.
- PROC-10 | PR | AG, DEP | Release handoff records commit/version, environment, migrations, health checks and rollback. A merge is not a deployment.
- PROC-11 | PR | AG, DEC D011 | Every qualifying task appends a work-log entry: UTC timestamp, unique ID (timestamp-owner-slug), requester/tool, branch, summary, classification, changes, rationale, sources, files, verification, open questions, next steps, supersession. Never overwrite entries. Update status, decisions and requirements in the same change.
- PROC-12 | PR | AG, DEC D013 | Fast path: context-only updates land on main the same session; self-merge an eligible PR. It doesn't cover code, dependencies, permissions, secrets, deploy or automation. Report blockers and unsynced status; never circumvent protections.
- PROC-13 | PR | AG, ASH | Final handoff links the log entry and commit/PR, lists checks and blockers, and states local / pushed / merged / deployed.
- PROC-14 | PR | ASH | AI first response: files read, purpose, roles, original vs added scope, open decisions, branch/commit, next step. Ask the user's identity and card. Don't deploy, email, invite or create paid resources from onboarding.
- PROC-15 | PR | DEC | Decision entries carry ID, date, origin, status, owner, source links, rationale, consequences and supersession. Never promote a proposal without evidence.
- PROC-16 | PR | ST | Status updates only with dated evidence. Private or large evidence stays outside git.
- PROC-17 | PR | WA | Per-session loop: card, then preserve/fetch/fast-forward, branch, PR, one reviewer, merge, handoff. Separate worktrees for concurrent AIs. Branch-name examples are not assignments.
- PROC-18 | PR | WA | First meeting agrees: canonical repo, content ownership, first Sprint Goal and slice, owners, review rotation, AWS owner, open role/page questions, additions.
- PROC-19 | BG | ST, ONB | Branch protection is unavailable (403, needs Pro), so review is by convention only. Squash-only merges and auto-delete are on. Teammate GitHub usernames are still pending.
- PROC-20 | PR | DEP | Release flow: reviewed PR, main, build identified commit, deploy, verify health, record rollback. Pin versions, commit lockfiles, keep example environment variable NAMES only, keep the bundle minimal. Use AWS unless an instructor approves otherwise. GitHub Pages is not required.
- PROC-21 | PR | PRT | PR template sections: problem/behavior, requirement and card (original vs added), verification and limits, docs/decision IDs, deployment/data/migrations/recovery.
- PROC-22 | PR | TPL | Traceability CSV columns: ID, Origin, Source section, Requirement, Priority, Owner, Trello card, PR, Verification evidence, Status. Handoff template fields as listed in TPL.
- PROC-23 | PR | RM | Build the first integrated flow before broadening scope.
- PROC-24 | BG | SRC | The employment research report is unreadable; don't claim to have read it.
- ST-OPEN | PR | ST | Open decisions:
  1. Usernames and access.
  2. Viewer vs Reviewer.
  3. Home vs About and the Work With Us label.
  4. Stack versions and editor approach (React/TS is a preference).
  5. First-release scope for mentorship, ledger, dashboards and editor.
  6. Media/consent receipt, email sender, assignment rules, donation route, wage/cost/FX definitions, maintenance owner.
  7. Trello cards and owners.
- DEC-LIST | TD | DEC | D001 Daniel PO; D002 Ivy SM; D003 design direction requested; D004 GitHub plus AWS; D005 Viewer/Reviewer open; D006 Work With Us proposed; D007 additions planning; D008 video planned; D009 transcription profanity was a voice-to-text error, don't reproduce; D010 repo is canonical and the ChatGPT Page is an inbox; D011 writeback; D012 prototype staged; D013 fast path.

## N. Prototype stage rules

- PROTO-01 | TD | PROTO, DEC D012 | Current step is capture and plan only. No code, scaffold, deploy config or publishing until Daniel authorizes. Claude orchestrates; Codex builds.
- PROTO-02 | TD | PROTO | Clickable, low-fidelity, frontend-only. Local fixtures and in-memory state; reset is OK.
- PROTO-03 | TD | PROTO | No backend, DB, API, remote forms, auth, payments, email, queues/sync, uploads, analytics or cloud.
- PROTO-04 | TD | PROTO | Never ask for real credentials, contacts or field records. Label demo actions. Never claim a real submit, donation, send or sync. A role switch is illustrative only, not security.
- PROTO-05 | TD | PROTO, ORCH | GitHub Pages may be a later preview: don't enable it, add workflows, change visibility or use AWS now. A preview doesn't satisfy AWS. Sketch photos are references, not runtime assets.
- PROTO-06 | TD | PROTO | Screen map:
  - Home: compare variants, keep learn and get-involved paths, labeled photo placeholders.
  - Volunteer: path to inquiry.
  - Donor/partner: impact placeholders; no invented amounts, checkout, or implied donation; reconcile Donate vs Work With Us.
  - Admin: welcome, list, detail with visible local status change; paper counts are illustrative.
  - Employees: Admin/Editor/Viewer as demo only.
  - Admin related tools (editor, consent, email, KPI tiles): labeled placeholders with no real figures.
  - Field: record, queue, review, with simulated offline/pending states and no direct publication.
- PROTO-07 | TD | PROTO | Mark each screen as represented / simulated / deferred / needs clarification against the PRD. Take fields from the PRD, not the scribbles. Include alternate layouts without building all of them.
- PROTO-08 | TD | PROTO, ORCH | Prototype checks: under 1 MB, 5 s on slow 3G, WCAG 2.2 AA, Lighthouse ≥90. Check mobile/desktop, keyboard order, focus, labels, errors, contrast. Record checks actually run; a score alone is not compliance. Keep typography plain, components small and placeholders light.
- PROTO-09 | AP | PROTO, ORCH | Suggested order: public, inquiry, confirmation; admin welcome, inbox, detail; field record, queue, review.
- PROTO-10 | PR | ORCH | Claude reads the whole repo and both images, records the commit, and says if images couldn't be read. Flag Home/About, Donate/Work With Us, Reviewer, and finance/editor depth. Invent no figures.
- PROTO-11 | PR | ORCH | Codex assignment contains: base SHA/branch, owner, goal, layout, PRD sections, route/state inventory, out of scope, dependencies, observable acceptance, verification, PR/handoff. One owner per task; sequence shared-component work. Codex returns branch/PR, files, checks, deferred items, blockers. Claude reviews the diff first. Manual dispatch only.
- PROTO-12 | PR | ORCH | Claude's first response: what was verified, sketch-to-screen plan, first Codex assignment marked "ready for Daniel to authorize", and the handoff/blockers.


## Source correction — December 1, 2026

SUB-03 now reflects the live SQL/ERD file upload fields. All 402 IDs and implementation statuses are retained. KUDO-01 remains optional: the current form can show named kudos in a class feed before results publish. BOUND-01 remains an Assistant proposal, not an original course prohibition. See the [source audit](../research/course-source-audit-2026-12-01.md).

## December 3, 2026 — SR&C Startups

Daniel/team addition to PUB02 and CMS01. [Ivy’s page and Daniel’s admin workflow](../handoffs/2026-12-03-sr-c-startups.md) cover editable business profiles, running status, reversible public stages, dated jobs and people employed, progress, photo assignment, visibility, ordering and removal. Keep private references and unpublished entries off the public site. Do not count the proposed HER pilot as an active partnership.

**December 4 UTC layout follow-up.** Daniel requested a cleaner Startups page. The [public layout](../decisions.md#december-4-utc--startups-page-layout) separates planned and established businesses, operational updates and possible pilots. Keep assigned covers, photo credits, dated counts and the direct business inquiry accessible on narrow screens. [Verification](../ai-work-log.md#2026-12-04t042025z-daniel-startups-layout).

**December 4 UTC correction from Daniel.** Restore the pre-116 public layout. Keep the heading clear of the site navigation on phones, and keep the original closing business inquiry and staff-assigned photos. [Decision](../decisions.md#december-4-utc--restore-the-startups-layout).


## December 4 UTC — Employee administration follow-up

**Daniel/team request, ADM01/ADM02.** Admins can edit employee username, display name and role; deactivated employees remain recorded, and confirmed deletion hides access while preserving identity and past interactions. Combine status, saved role and recent completed-sign-in filters above the table, including the last 24 hours. [Acceptance evidence and production limits](../handoffs/2026-12-04-employee-directory-filters.md). Implemented and tested locally in draft PR #129; not deployed.
