# INTEX course source audit — December 1, 2026

**Verified result.** Daniel requested a fresh crawl of the complete Fall 2026 project website and reconciliation into the shared GitHub brain. Reviewed the project brief, all five authenticated project subpages, presentation schedule, all 9 client slides, all 29 professor slides, the original FigJam template and Trello template/Definition of Done. Compared them with the authoritative [PRD](../INTEX_Team_1-06_PRD.html), its [reading copy](../prd-readable.md) and [402-item inventory](../prototype/requirements-inventory.md). This is source coverage, not application acceptance, a grade prediction or a submission-content review.

Inspection window: December 1, approximately 18:30–18:50 UTC (11:30–11:50 AM MST). Sources can change after this inspection. The main brief and templates were already substantially represented. Corrections below supersede older observations, without deleting original requirements or approving new implementation scope.

## Corrections and current state

1. **SQL and ERD are file uploads.** The live submission form requires an IS 402 SQL Script file and an IS 402 ERD file. The PRD and SUB-03 incorrectly called these URL slots. The finished website remains a URL slot.
2. **Monday is submitted.** The page reports **4 of 14 required items received**, including service project 1/1 and Monday 3/3. Earlier PRD observations that Monday items were missing are obsolete. Tuesday, Wednesday and Thursday remain missing at inspection.
3. **Kudos can appear in the current class feed.** The form's “Show in the class feed” option is checked by default; the feed already has entries. The old claim that recipients only see kudos when results publish is unreliable. Keep peer ratings confidential; do not confuse that with named kudos or optional feed visibility.
4. **Payment boundary provenance.** “No payment-card processing or real bank transfers in the student build” is a recommendation in PRD §3, classified **Assistant proposal** by BOUND-01. It is not an instructor/client prohibition in the original brief. Correct the later attribution in the normalization/payment discussion. This clarification does not authorize payments, provisioning or changing the prepared hosted-payment implementation. Drew's confirmed actual-donation and volunteer-hours data requirements remain intact.
5. **No new fixed app requirement found.** Detailed field lists, offline acceptance, AI safeguards, brand deliverables, infrastructure evidence, Scrum templates and deck context are retained in the PRD. Existing implementation gaps remain gaps; this review changes no completion status.

## Submission snapshot

Source: [Team submission](https://intex.schuetzler.net/projects/intex-f26/submission), authenticated read-only inspection around 18:33 UTC. All times below are MST. Counts are submission slots, not numbers of files.

| Deadline | Required item | State observed |
| --- | --- | --- |
| Mon Nov 30, 2 PM | Anyone Anywhere service project | Closed; AnyoneAnywhere_Group1-6.pdf, 59.8 KB present; 1/1 |
| Mon Nov 30, 11:59 PM | Team FigJam URL | Closed; saved Monday 11:13 PM |
| Mon Nov 30, 11:59 PM | Team Trello URL | Closed; saved Monday 11:12 PM |
| Mon Nov 30, 11:59 PM | IS 401 Monday deliverables | Closed; Monday-figma.png (15 MB) and ProblemSpace-figma.png (735 KB); Monday total 3/3 |
| Tue Dec 1, 11:59 PM | IS 401 Tuesday deliverables | Missing; 0/1 |
| Wed Dec 2, 11:59 PM | IS 401 Wednesday deliverables | Missing; 0/1 |
| Thu Dec 3, 11:59 PM | IS 401 Thursday deliverables | Missing file |
| Thu Dec 3, 11:59 PM | URL to finished website | Missing URL |
| Thu Dec 3, 11:59 PM | IS 402 Normalization Excel File | Missing file |
| Thu Dec 3, 11:59 PM | IS 402 SQL Script | Missing file |
| Thu Dec 3, 11:59 PM | IS 402 ERD | Missing file |
| Thu Dec 3, 11:59 PM | IS 403 Zipped project code | Missing file |
| Thu Dec 3, 11:59 PM | IS 404 Infrastructure handoff document | Missing file |
| Thu Dec 3, 11:59 PM | AI disclosure statement | Missing file; Thursday total 0/8 |

The team shares one submission; links autosave, and earlier item deadlines still apply. Replace an uploaded file by uploading the replacement with the same filename. Last overall save displayed Monday 11:21 PM. Uploaded files were not opened or graded in this audit.

Team references: [submitted FigJam board](https://www.figma.com/board/9TN4cvL1VD2zbcMZGEgjY7/2026F-INTEX-Figma-template-1-06), [canonical Trello board](https://trello.com/b/3bYfxeUZ/group-1-6-intex). The saved Trello submission is an invitation URL; its access token is intentionally excluded from this public repository. This audit does not establish instructor access to either board or verify all team-board evidence.

## Website coverage

| Source / section | What was checked | Shared-brain location |
| --- | --- | --- |
| [Full brief](https://intex.schuetzler.net/projects/intex-f26): client and job | Three pillars, job-first model, ~115 employees, latitude to change client solutions with reasons | PRD §§1–4, 18; full source snapshot below |
| Users | Five audiences, US/field environments and low-cost Android constraints | PRD §§4–6 |
| Logo and branding | Full/compact, color/black/white, SVG/PNG/PDF and editable files, print/favicon, cultural fit, accessible palette/free fonts, client rights | PRD §6 |
| Public site | Home/About/pillars/map/businesses/accountability/intake/university board/contact; source-fed results | PRD §5 |
| Admin site | MFA and Admin/Editor/Viewer, CRM statuses/filters/admin CSV, email/dedup/spam/5-business-day flag, CRUD, draft/publish/history/consent withdrawal | PRD §§5–7 |
| Country design and offline app | <1 MB first load, readable within 5 seconds slow 3G, no large-download dependency, automatic sync/resumable photos, conflict choice, review, as-of metrics, 10 airplane-mode photo entries | PRD §§5–6, 14 |
| AI features | Triage/overrides, staff-sent draft replies, source-linked donor drafts, human approval, data/consent limits, service/cost/failure documentation, ≥30-inquiry accuracy sample | PRD §§5–6, 14 |
| Technical/security/handoff | Build/configure/buy, budget/client accounts, HTTPS/MFA/roles/audit/threat model, daily backup/test restore, privacy, WCAG 2.2 AA, SPF/DKIM/DMARC, unaided staff handoff test | PRD §§6, 8–9, 14–15 |
| Draft fields | All 14 inquiry fields and 11 field-entry fields, types/options and conditional required rules | PRD §5 |
| IS 401 | Daily sprints/roles, copied boards, correctly timed screenshots, matrix Monday/Thursday, nightly PNG, all-class weekly burndown, one active time-tracked card | PRD §§10–13 |
| IS 402 | 3NF steps in Excel, later surrogate-key tab, ERD fields/types/cardinality/optionality, create/populate PostgreSQL, app reads/updates | PRD §§1, 7, 15 |
| IS 403 | Landing page/staff login, meaningful logged-in metric, cookies, external API, explanatory comments | PRD §§1, 5, 15 |
| IS 404 | Nonoverlap with 10.10.0.0/16, Beanstalk multi-AZ configuration/minimum 1 permitted, custom DNS/HTTPS redirect, merged PR, PostgreSQL RDS/Aurora, Secrets Manager values | PRD §§1, 8, 15 |
| IS 404 PDF | Saved Configuration, exact two CloudShell commands, database screenshot, merged PR, trust/security/reliability/scalability, architecture/traffic, health/troubleshooting, roles/grants, monthly range/assumptions | PRD §§8, 15; exact commands in brief snapshot |
| Optional infrastructure credit | Working foundational VPC CloudFormation, 1 point; no DB/Beanstalk-created components required for that credit | PRD §§1, 8, 15 |
| Presentation | Client pitch plus explainable handoff; 20-minute demo, 5 Q&A, 5 deliberation, 5–10 feedback, 5 judge break; every member explains all parts | PRD §15 |
| AI/collaboration | Allowed technical advice/feedback, no outsiders doing the work, encouraged AI with understanding/testing/edge cases and disclosure | PRD §15 |
| Schedule / separate challenge / resources | Deadlines, lunch, service contest criteria/prizes, both decks and Slack route | PRD §§1, 17–18 |
| [Rubrics](https://intex.schuetzler.net/projects/intex-f26/criteria) | No rubrics shared at inspection; private rubrics may remain private | PRD §§1, 16; no invented grading weights |
| [Results](https://intex.schuetzler.net/projects/intex-f26/results) | Results not yet published | PRD §§1, 16 |
| [Peer evaluation](https://intex.schuetzler.net/projects/intex-f26/peer-evaluation) | All five dimension screens, 1/3/5 anchors and final step; includes self, optional written comments, confidential ratings, explicit Mark complete | PRD §§1, 16; notes below |
| [Kudos](https://intex.schuetzler.net/projects/intex-f26/kudos) | Named optional kudos, 500-character limit, multiple recipients/team, feed visibility, edit/delete deadline | PRD §16 corrected; notes below |
| [Standalone schedule](https://intex.schuetzler.net/p/intex-f26/schedule) | Team 1-06 Friday Dec 4, 1:15–2 PM, TNRB 2325; same as embedded schedule | PRD §1; full table snapshot below |

Peer evaluation opens Friday December 4 at 12 AM and is due 11:59 PM MST. Dimensions: contribution, interactions, keeping the team on track, setting high standards, and relevant knowledge/skills. Complete every person including yourself; self-ratings do not count toward grades. All dimension anchors were read, including the differences between inadequate contribution, adequate work and initiative/helping others. Optional final text covers strengths, improvement, self-reflection and a confidential instructor note; instructors may paraphrase improvement feedback. Autosaving answers is not completion: use **Mark complete**.

Kudos showed a 12-entry class feed with Everyone / For you / From you filters at inspection. Individual, whole-team and multiple-recipient messages are supported. “Show in the class feed” is optional and checked by default. Press **Give kudos** to save; edit/delete closes December 4 at 11:59 PM MST. No classmates' messages, personal feedback or ratings are copied here.

## Linked resource coverage

| Resource | Review and retained detail |
| --- | --- |
| [Client deck, 9/9 pages](https://byu.box.com/s/n9xjvrza2im4r5qqrwi7fewdt08c74vi) | All rendered pages read. PRD §18 retains country/history/source dates; 977 education recipients, 105 WASH/450+ people, 65 widows/single mothers, 110 employees and 600+ microloans; P-13, school levels/supplies/mentoring; local Church/Honiara/Orchard operating model; failed-loan/job-first rationale; 9,000 entrants/~2,100 jobs; café and farming six-month pilots, prospective HER project; Hamilton/Gong context; challenge fields/judging/prize possibilities. These are dated deck claims, not freshly verified impact metrics or proof of active pilots/partnerships. |
| [Professor deck, 29/29 slides](https://byu.box.com/s/do3ii3bzbyhe2tppjig83ltachx274um) | All slides read, including slide 29. Course rules/deliverables and biographies are retained in PRD §§1, 11–18. Slide 8 mentions BYU Pathway; retain attribution and confirm current relationship before public use. Slide 26 says best one proposal wins; current brief/client deck say top three. Use the current website, preserve the discrepancy. Slide 25's summary is not the complete live 14-slot submission inventory. AIS social Thursday December 10 at 7 PM is separate from INTEX deadlines. |
| [Original FigJam template](https://www.figma.com/board/fo97q2szO85yE9ZJ4fC0yj/2026F-INTEX-Figma-template) | Complete root returned by FigJam tool; textual instructions retained with node IDs below. PRD §12 covers all four days and matrix. Monday: two personas/justification, current journey ≥10 steps with task/emotion/pain, pain analysis, MoSCoW all requirements + ≥5 ideas + justified Won't Have, estimated cards and one assigned owner in pre-work screenshot. Tue/Wed/Thu: ≥8 cards sized 1–8 with one owner; preserve before/after screenshots, design/feedback/testing and weekly burn/time evidence. Thursday retains honest reflection, scope additions/cuts and future plans; reflection does not affect the rest-of-project score. |
| [Trello template](https://trello.com/b/SNRJ3PzG/2026f-intex-template) and [Definition of Done](https://trello.com/c/wxVoOiYn/13-definition-of-done-see-description) | Board and actual DoD card read. PRD §11 retains its six checks including Lighthouse accessibility ≥90, README behavioral requirements Complete/Not complete, main merge and live cloud URL. A 13-point sample card does not override FigJam's 1–8 sprint screenshot instruction. The board is a teaching template, not evidence that our features are complete. |

## Preserved source evidence

- [Complete brief article text and outgoing links](../sources/2026-12-01/brief.txt): extracted from the public HTML article; includes all draft field tables and exact CloudShell commands. Source wording retains SRCA where the original uses it; project prose uses Daniel's confirmed SR&C.
- [Complete presentation schedule table](../sources/2026-12-01/schedule.txt): first table from standalone page; duplicate responsive view omitted.
- [FigJam textual content](../sources/2026-12-01/figjam-template.txt): complete text nodes, named sections and nonempty shape/sticky/table-cell text, with IDs. It is not a visual board export or evidence of completed team work.
- [Evidence manifest](../sources/2026-12-01/manifest.json): capture methods, source URLs, timestamps and snapshot SHA-256 checksums. Original root manifest remains a historical November 30 handoff record.

## Limits and follow-up

The anonymous crawl found the project brief and schedule; protected subpages redirected to sign-in and were subsequently read through Daniel's existing authenticated browser. The home page adds login navigation; sitemap.xml returned 404. No hidden routes or another year's project are claimed. No accounts, submissions, evaluations or kudos were changed.

Deck text was read in Box's rendered viewer; source PDF/slide bytes were not downloaded. The linked inspiration video, Slack message history, historical sources cited inside the decks, and arbitrary external linked websites were not re-audited. The existing PRD explicitly retains these limits. No new Slack clarifications or unpublished rubrics can be certified absent from this brain. Client asset delivery, source licensing/consent and all production acceptance remain separate work.

Next: team submits Tuesday's evidence tonight, prepares the remaining 10 slots, checks instructor Slack clarifications and instructor board access, and rechecks Friday's presentation schedule. Daniel/team retain responsibility for the actual deliverables; this audit does not submit them.
