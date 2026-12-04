# Admin professional workflow review

December 3 Mountain time / December 4 UTC. Daniel explicitly requested merging and deploying staff form PR118 and KPI sample PR125, live verification, and professional-role subagents to grade every admin page and improve confusing layouts, access and button hierarchy.

## Release work

PR118 merged as `c6fa1f6`; PR125 merged as `3737687`. The source was reconciled with newer employee roles, photo tools, Website numbers and brand changes. Editor assignment remains restricted to self-claim; only Admins choose owners. All combined validation jobs passed, including PostgreSQL, frontend, packaging and packaged startup. AWS rollout and live browser results are recorded below when completed. No database migration is needed for these changes.

## Page grades

These are subjective scores from three AI reviewers simulating a case manager, communications/publishing manager and operations administrator. They are not a human usability study or WCAG certification. The scores describe the actual desktop/phone workflows exercised, not inferred feature completeness.

| Page or surface | Before /10 | After /10 | Main result |
| --- | ---: | ---: | --- |
| Staff overview | 8 | 8 | Clear daily shortcuts; retained current task cards. |
| Inquiries list | 7.5 | 7.5 | Search/filter/return and phone layout passed; parent additionally made pagination secondary and clarified owner-name entry after the score. |
| Inquiry detail | 6.5 | 8.5 | One Save immediately after editable fields, about 760 pixels sooner in the measured case; drafts and combined persistence passed. |
| Inquiry AI/reply review | 7 | 8 | Copy and repeat Preview are secondary; independent approval/preview/send gates retained. |
| Email | 8.5 | 8.5 | Daily replies remain first; occasional donor tools collapsed and now hidden from Editors. |
| Field review | 6.5 | 8.5 | Warn before discarding review/release text; show full project/business name. |
| Website editor | 8 | 8 | Private save/reload, undo/restore, explicit Publish and desktop/phone fit passed; no broad toolbar rewrite. |
| SR&C Startups | 6 | 8.5 | Keep search/filter/status text after changes; protect dirty Cancel/navigation; clearer counts, empty recovery and quieter reorder controls. |
| Image consent/photo manager | 7.5 | 8.5 | Keep review shortlist after save; withdrawal confirmation is red, including its higher-specificity CSS. |
| Employees & roles | 6.5 | 8.5 | Directory first, invite on request, direct Add task retained, loading/retry/empty feedback and draft focus. |
| KPI dashboard | 9 | 9 | Saved sample charts, dollar burn, month runway, month inspection and data table passed. |
| Website numbers | 8.5 | 8.5 | Named edit dialog and Cancel are clear; no live number publication during review. |
| Settings | 8.5 | 8.5 | Current task destinations already clear; obsolete session-only experiments already hidden. |
| Website settings | Not separately graded | 8.5 | Saved settings loaded and fit all widths; after-only grade, no publication. |
| My account | 7 | 8.5 | Sign-out is secondary and at least 44 pixels high. |
| Brand and logo | 8.5 | 8.5 | Assets and guide links clear; no claim of a full rights/PDF review. |
| Shared staff navigation | 8.5 | 8.5 | Task groups, current location, phone collapse and Escape behavior passed. |

## Implemented refinements

- Preserve Startup edits on accidental navigation and Cancel; explicit discard is required. Keep status notes when changing section. Saving/reordering retains the active search/filter, with result count and Clear filters.
- Protect Field review text per revision using the existing navigation-warning hook, and show its full target name above facts. Successful review clears its warning.
- Lead Employees with the directory and make invitation optional. Keep existing role/security, invitation/recovery, direct Add and dirty-form safeguards; distinguish loading, errors/retry, genuine empty and no search results.
- Place inquiry Save at the bottom of the editable form, before optional AI/send/history. Pagination is secondary; owner search says Staff name.
- Keep approved Copy and repeat Preview secondary, with Send remaining explicit. Hide unavailable donor-update tools from Editors.
- Keep photo search/status/source filters after saves; make withdrawal confirmation red. Keep account sign-out secondary and44px. Fix white text on primary Invite/Add against shared heading styles.

## Verification and limits

All 31 frontend suites and TypeScript passed on the integrated patch. The added scoped regression passed at1440,390 and320px for directory loading/error/empty states, invitation open/focus/draft retention, direct Add, field target names, per-entry draft preservation, cancelled/accepted navigation and clearing after a saved synthetic review.

Actual disposable PostgreSQL workflows saved a combined inquiry status/note/contact, retained Startup filters/status, recovered dirty navigation and restored a private website draft after reload. Before/after checks covered all listed pages at desktop and phone widths. A root integrated check confirmed Admin-only donor tools, single inquiry Save inside its form, neutral pagination and account sign-out, and no phone page overflow. Photo withdrawal was inspected and cancelled, not submitted. No email was sent or queued by reviewers. No production accounts, permissions, consent or public numbers were changed for this audit.

The local Field endpoints returned `field_mfa_not_configured`; the Field review UI regression used actual frontend components with synthetic API responses. Production field security was not weakened to bypass this limitation. Existing CI independently tests backend role/consent/review rules. These are viewport simulations; physical device, screen-reader and full WCAG acceptance remain separate.

Detailed reviewer reports and screenshots are in Daniel's workspace `output/admin-professional-review-2026-12-03/` and `/tmp/admin-refinement-qa/`. Source regressions live under `prototype/verification/`. Existing refined public layouts were preserved.

## Pending board sync

The earlier approval review rejected private Trello access as outside the explicit request. No retry or board change occurred. Before updating, recheck Daniel's ownership of the staff inbox, employee accounts, dashboard and website QA cards. Pending wording:

> Dec 3: Staff form and KPI chart releases merged. Three AI staff-role reviewers walked through all admin pages at desktop and phone widths. We fixed lost Startup/Field review drafts, preserved searches after saves, made the employee directory easier to reach and clarified main versus secondary actions. Local workflow and regression checks passed. The page grades and evidence are in the professional review handoff. Record the final AWS version and live verification before calling the release complete; keep human/physical-device acceptance separate.
