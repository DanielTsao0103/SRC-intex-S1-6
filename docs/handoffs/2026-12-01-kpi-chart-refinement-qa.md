# KPI chart refinement — local QA handoff

Date: December 1, 2026. Requester/owner: Daniel Tsao. Implementation: Codex dashboard subagent, coordinated with the root site-refinement task.

## Confirmed direction

Daniel requested broader site refinement, more emphasis on charts, actual versus projected funding received, and the long-term self-sufficiency goal. The earlier request to show zero-value previews before real data exists remains in effect. Repository context: PRD §21/§23, the second-brain financial sustainability distinction and KPI definitions, and the prior [zero-data KPI handoff](2026-12-01-daniel-kpi-preview.md).

## Implemented locally

Owned application files: `prototype/src/routes/admin/KpiDashboard.tsx` and `prototype/src/routes/admin/kpi.css`.

- Replaced the leading six-number card grid with a full-width actual-versus-projected funding chart. Both series use the same selectable six- or twelve-month window. Placeholder lines correctly overlap at zero; no invented trend, revenue, year, currency or calculated projection.
- Added a keyboard-operable month inspector and a funding table containing the same months and values as the visual. SVG title/description explicitly explains the overlap and missing data.
- Added an operating-cost coverage graphic and funding-source tracks: earned resources, reliable recurring support, and one-time gifts/grants. No percentage is plotted when input data or a positive denominator is missing. The empty ring means “not calculated,” not zero percent.
- Labeled 100% operating-cost coverage as a reference goal, never an achieved result, dated forecast or approved financial target schedule. Long-term locally generated income coverage is distinguished from broader resilience supported by recurring gifts.
- Added an accessible impact chart/table and retained a giving-to-impact record flow. The flow does not conflate internal transfers, donations, spending or outcomes.
- Moved sustainable employment, runway and pillar allocation into a compact planning-input section with truthful uncalculated/unconnected states.
- Changed the staff-home overview to a compact funding chart and self-sufficiency goal graphic. Existing synthetic operational inquiry/review counts are untouched.
- Responsive CSS handles narrow screens; no chart dependency, external request, storage, ledger integration or public impact metric change.

## Definitions and assumptions

**Assistant implementation definition, not a client-approved accounting policy:** operating-cost coverage is earned resources available to operations plus reliable unrestricted recurring support (without double-counting), divided by operating costs for the same period, times 100. Missing or non-positive cost inputs leave the ratio uncalculated. A reliable funding mix can support resilience while full earned-income self-sufficiency remains a distinct long-term aim. Source classifications, restrictions, accrual/cash basis, currency, year and forecast rules still need confirmation before real records are used.

Earlier placeholder “next-month projection” now becomes a same-period actual-versus-projected comparison in this chart. The concept of future forecasting remains, but no actual model has been connected. All zeroes remain explicitly design placeholders.

## Verification performed

- `npm run build --prefix prototype` passed (strict TypeScript and Vite). This build ran before the parent’s subsequent public-site file edits; parent owns the final combined build.
- Focused jsdom check `/private/tmp/srca-kpi-refinement-check.mjs` passed: chart-first DOM, matching 6/12-month actual/projected table rows, keyboard month selection, selection reset after period change, coverage remains uncalculated, reference goal labeled, all SVG title/description references resolve, staff-home chart/link, no storage/network.
- Existing `node prototype/verification/admin-checks.mjs` passed against the same bundle, including staff routes, role behavior, public draft separation and Reset.
- A test-only initial assertion confused the substring `0%` inside `100%`; corrected it to inspect the coverage label directly. No application defect was hidden by this change.

No new actual-browser viewport check, real device, formal accessibility/performance audit or live financial-data verification is claimed by this subagent. Parent owns visual review and combined regression checks.

## Publication boundary

Application implementation is local and uncommitted; no push or deployment by this subagent. Parent owns authorized informational GitHub writeback, status/decision/second-brain reconciliation and the final handoff. Do not treat this visual preview as production KPI calculation or confirmed SR&C results.
