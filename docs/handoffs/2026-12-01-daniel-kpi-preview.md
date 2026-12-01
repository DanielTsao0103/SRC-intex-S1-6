# Zero-data KPI dashboard preview

Requester/owner: Daniel Tsao. Tool: Codex desktop. Date: December 1, 2026.

## Confirmed request

Render the planned admin KPIs as simple cards, graphs and tracking diagrams even before data is connected. Use zero values so the team can see the future layout. This authorizes a local visual preview, not fabricated results or forecasts.

## Implemented locally

- Six zero-value cards: funding received, next-month projection, people helped, local jobs supported, employees sustainable and funding runway.
- Funding line-chart frame with a flat zero baseline, received/projected legend, 6/12-month preview and keyboard-accessible month inspection.
- Empty allocation ring and three pillar totals; zero-height impact bars for people and jobs; six-stage received-to-evidenced record-count diagram.
- Four-card overview and a dashboard link on staff home. Existing synthetic inquiry/review queues keep their separate live demo counts.
- Responsive layouts, textual chart descriptions and collapsible metric definitions. All displayed KPI zeroes explicitly mean design placeholders, not verified zero results. No reporting currency, year, actual reporting period or forecast assumptions are invented; runway remains uncalculated without valid inputs.

Files: prototype/src/routes/admin/KpiDashboard.tsx, kpi.css, Tools.tsx and index.tsx. No chart dependency, data connection, persistence, financial calculation or public impact change.

## Verification

TypeScript/Vite build passed; existing admin and public DOM suites passed; git diff whitespace check passed. Actual browser review verified six cards, admin overview, 6/12-month switching, Jan inspection showing zero/no records, desktop layout and 480px layout without horizontal overflow. Mobile chart labels were refined for legibility. No real device, complete accessibility/performance audit or live financial data validation claimed.

## Publication and next step

App code remains local, uncommitted and undeployed. This informational record is authorized for GitHub's shared brain under Daniel's continuing writeback instruction. Existing PRD §21/§23 definitions and safeguards remain; later work must connect approved data and confirm currency, period, deduplication, employment costs and forecast rules before presenting real values. Daniel reviews the visual layout; team owns data integration.
