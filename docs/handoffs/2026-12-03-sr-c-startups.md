# Integrated SR&C Startups handoff

## December 4 UTC update for PR 112

**Verified live on December 4 UTC.** [Release 47260296129](https://github.com/DanielTsao0103/SRC-intex-S1-6/actions/runs/47260296129) passed. The first publication is complete. Admin and the public site both showed the six saved entries. Edit the current list in [Admin](https://solomonriseandcare.1-06.is404.net/#/admin/startups). See the [release log and rollback](../ai-work-log.md#2026-12-04t034543z-daniel-ivy-startups-release).

Daniel asked for a working startup manager and live release of Ivy’s page. This section supersedes the proposal below. See [PR 112](https://github.com/DanielTsao0103/SRC-intex-S1-6/pull/112) and the related [business profiles card](https://trello.com/c/0MRaGMvw). The new management card is still unsynced.

**Staff workflow.** At `#/admin/startups`, Admin and Editor can create a private record, select the public section, record operations, assign up to eight photos and change the cover. The Jobs and Employees counts are separate. Both use a date and staff-only source before publication. A blank count means unknown. The numbers describe this listing only and do not alter approved impact totals. Reordering operates within each section. Saving with visibility unchecked takes the listing off the site. Delete requires confirmation and retains immutable history. Viewer access is denied.

**Public workflow.** The main menu leads to `#/startups`. The hosted Businesses page points to the same directory to avoid publishing a second, stale list. Ivy’s initial six entries appear at version zero. The two planned pilots use In progress. Establishing a startup moves it to Established, independently of the running flag. Work updates and possible projects keep their own sections. Open tabs refresh every 20 seconds and on return. An outage or removal of every entry cannot restore the original list. The possible partnership remains unconfirmed.

**Storage.** The shared PostgreSQL pool writes two CMS revisions atomically. The staff copy at `@policy/startups-staff` has no publication event. Only the released subset is published at `@policy/startups`. Photo reads recheck availability. Original media stays in the shared library. No schema, permission or infrastructure change. The anonymous GET retains the version-zero response below. The protected GET supplies records, library and version. POST accepts a version and one operation, either initialize, profile with id (null to create), move with id and direction -1 or 1, or remove with id. A stale list returns 409. The original whole-list POST proposal below was superseded so staff can update one entry without publishing another private record.

**Checks and release.** Local PostgreSQL 16 passed 41 tests including both startup suites. Chrome with synthetic data and independent staff and visitor contexts verified private save, cover ordering, dated counts, the mobile layout, a stage change without reload, and removal. The server test covers uploaded bytes, stale edits, Editor reordering, blocked Viewer access, missing CSRF, bidirectional moves, first publication and an empty list. The release checks and first publication are recorded above. Never overwrite an existing list to test. Roll back by redeploying the previous healthy AWS version recorded by the workflow. Leave database history intact. No migration is required. The slide photo still needs documented permission. Ivy or Corey should review the work update wording.

---

## Original proposal from Ivy and Claude

Requested by Ivy on 2026-12-03 (Assistant proposal for the storage design, Confirmed decision for the page content, which came from her slide 7, "What's next: SR&C-owned businesses"). Prepared by Claude Sonnet 5.5 for review and release by the teammate who has database access. **Nothing in this change has been deployed or run against a database.**

## What this adds

- A public page at `#/startups`, shown in the main menu as **SR&C Startups**. It has three parts, in this order: the SR&C-owned business pilots (café and shave ice shop, farming and gardens), what SR&C is working on, and the possible HER Project with World Vision.
- An admin screen at `#/admin/startups` (Publishing group) where an Admin or Editor can add, edit, reorder and remove entries and publish them.
- Two API routes, in `deploy/beanstalk/startups.mjs`:
  - `GET /api/v1/public/startups` is anonymous. It returns `{ data: { version, startups } }`. Before the first save, `version` is 0 and `startups` is `null`, and the page shows its built-in copy.
  - `POST /api/v1/startups` is for Admin or Editor, same origin and CSRF. Body: `{ version, startups, source }`. A stale `version` returns 409. Invalid input returns 422.
- A pure validation test, `deploy/beanstalk/startups.test.mjs`.

## Database: no migration is needed

The entries are stored as a versioned **policy document** in the existing content tables, exactly like the website numbers in `site-numbers.mjs` (slug `@policy/startups`, `page_kind = 'policy'`). Each save is an immutable `content_revision` plus a `publication` row, and the public read uses `safe_public_content`.

- No DDL, no new table, no `runtime-grants.sql` change, no `create.sql` or `catalog.json` regeneration. The owner migration path is not involved.
- Runtime privileges used are the same ones `site-numbers.mjs` already uses: insert and select-for-update on `src_course.content_page`, insert on `src_course.content_revision` and `src_course.publication`, select on `src_course.safe_public_content`.
- The first staff save creates the `@policy/startups` page row. Nothing is created at server start.

If the team would rather have dedicated tables (one row per startup, archive and history per entry), that is a larger change that needs a reviewed owner migration, a grants update and a catalog refresh. This PR deliberately avoids that so it cannot block the deploy checks. Say so on the PR if you want the table version instead.

## What the receiving agent should do

1. Review the diff and confirm the PR checks pass. The workflow does not run `startups.test.mjs` yet, so add it to the Node test step or run `node --test deploy/beanstalk/startups.test.mjs` by hand.
2. Confirm the packaged server still starts: `startups.mjs` is added to the ZIP allowlist in `deploy/beanstalk/package-bundle.ps1`, and `server.mjs` registers it next to the measurement tickers.
3. After merge and deploy, verify against the live site:
   - `GET /api/v1/public/startups` returns `{ "data": { "version": 0, "startups": null } }` and `#/startups` shows the built-in copy.
   - Signed in as Admin or Editor, open `#/admin/startups`, publish the list unchanged with the source note "Initial publication of the SR&C Startups page". This is a reversible write: it creates revision 1 only.
   - Reload `#/startups` in a separate visitor session and confirm it matches. Open pages refresh within about a minute.
   - A second publish that reuses the old `version` returns 409. A Viewer cannot see or use the admin screen and gets 403 from the API.
4. The header menu comes from `initialSite()` in `prototype/src/editor/model.ts` until a published `_website` settings revision exists. If the live site already has published site settings, the new **SR&C Startups** link will not appear. Add it in the Website editor settings with the address `#/startups`.
5. Append the work-log and status entries below. They were not added in this PR because `docs/ai-work-log.md` and `docs/status.md` are too large to edit through the GitHub web editor.

## Content provenance

- Pilot 1 (café and shave ice shop), Pilot 2 (farming and gardens) and the HER Project text are taken from Ivy's slide 7, which cites SR&C program data, the SI trip report from November 2026, and a World Vision HER Project concept note. The same facts already appear on the Businesses page.
- The three "What we are working on" cards are Assistant proposals that restate slide facts (location search, rent quotes and a forecast, exploring the HER Project). Ivy or Corey should confirm the wording. Nothing was invented beyond the slide.
- The HER Project is shown as a possible pilot that is not confirmed. Do not present it as active.
- The slide's team photo is not included. Add it through the image library with its photographer, location and license if it should appear.
- The existing `#/businesses` page is unchanged and overlaps with this one. Decide later whether to merge or redirect it.

## Draft work-log entry

```
### 2026-12-03T00:00:00Z ivy-claude-sr-c-startups
Owner: Ivy. Tool: Claude Sonnet 5.5. Branch: claude/sr-c-startups.
Request: add an "SR&C Startups" menu page backed by the database, with the pilots, what SR&C is working on, and the HER Project.
Changes (Assistant proposal, not yet deployed): public page `#/startups`, admin screen `#/admin/startups`, `deploy/beanstalk/startups.mjs` (public read, Admin/Editor publish), default menu link, page registry entry, ZIP allowlist entry, validation test.
Decision: store entries as a versioned `@policy/startups` document in the existing content tables, like the website numbers, so no owner migration is needed.
Verification performed: none against a database or a browser. Checks are the PR workflow results.
Affected files: see the PR. Handoff: docs/handoffs/2026-12-03-sr-c-startups.md.
Open: confirm "What we are working on" wording; decide the fate of `#/businesses`; add the team photo with provenance.
Next: receiving agent merges, deploys and runs the verification list above.
```
