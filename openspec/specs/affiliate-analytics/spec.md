# affiliate-analytics Specification

## Purpose
TBD - created by archiving change affiliate-marketplace. Update Purpose after archive.
## Requirements
### Requirement: Click tracking aggregates

The system SHALL aggregate affiliate click counts per product and per platform for display on the admin dashboard.

#### Scenario: Dashboard shows click totals

- **WHEN** an admin opens `/admin/affiliates/dashboard`
- **THEN** the system displays total clicks and per-platform click breakdown from `affiliate_clicks`

### Requirement: Platform metric snapshots

The system SHALL store normalized daily metric snapshots per platform including clicks, orders, revenue, and commission where available. Snapshot `source` MUST indicate `api`, `import`, or `manual`.

#### Scenario: Adapter sync stores snapshot

- **WHEN** an admin triggers platform sync and the adapter returns metrics
- **THEN** the system upserts rows in `affiliate_metric_snapshots` for the date range

### Requirement: Platform adapter interface

The system SHALL implement per-platform adapters for metadata fetch and metric sync. Adapters MUST support credential validation. Unconfigured adapters MUST degrade gracefully without breaking the admin UI.

#### Scenario: Unconfigured platform shows badge

- **WHEN** an admin views settings and a platform has no credentials configured
- **THEN** the UI shows the platform as not configured and does not attempt API sync

### Requirement: Manual report import

The system SHALL allow an authenticated admin to upload CSV or XML report files for platforms without reporting APIs (Amazon BR, Magazine Luiza, Americanas) and import them into metric snapshots.

#### Scenario: Admin imports Amazon report

- **WHEN** an admin uploads an Associates earnings export file on settings
- **THEN** the system parses the file and stores metric snapshots with `source = import`

### Requirement: Dashboard freshness labels

The admin dashboard MUST display when platform metrics were last updated and the data source (API, import, or clicks-only).

#### Scenario: Stale import labeled

- **WHEN** platform metrics were last imported 30 days ago
- **THEN** the dashboard shows an import date label indicating staleness

