# data-export Specification

## Purpose
TBD - created by archiving change draftminis-collection-site. Update Purpose after archive.
## Requirements
### Requirement: Manual backup export

The system SHALL allow an authenticated admin to trigger a manual backup that downloads a ZIP archive containing `export.json` and an `images/` directory with all photo files referenced in the export.

#### Scenario: Admin downloads backup

- **WHEN** an authenticated admin clicks "Download backup" in the admin UI
- **THEN** the system generates a ZIP with schema-versioned `export.json` and all image files, and initiates a browser download

### Requirement: Export JSON is versioned

The `export.json` file MUST include a `schema_version` field and `exported_at` timestamp. The file MUST contain all car records, collection group records, group–car junction records, and photo metadata (including `storage_key` and whether each photo belongs to a car or group) sufficient to restore the collection. This format is the **single source of truth** for both export and import; import MUST accept ZIP files produced by export without format conversion.

#### Scenario: Export contains required metadata

- **WHEN** an admin downloads a backup for a collection with 5 cars, 2 groups, and 12 photos
- **THEN** the `export.json` lists all 5 cars, 2 collection groups, junction records, and 12 photo records with their storage keys

#### Scenario: Export ZIP is importable

- **WHEN** an admin imports a ZIP previously downloaded from the same application
- **THEN** the system restores the collection without requiring manual JSON edits

### Requirement: Scheduled backups are out of scope

The application MUST NOT implement automated or scheduled in-app backup generation (no cron, background jobs, or scheduled API calls that produce ZIP exports). Operational backup practices (manual export cadence, volume snapshots, restore procedures) MUST be documented in the project README as part of deployment operations.

#### Scenario: No cron export

- **WHEN** the application runs without admin interaction
- **THEN** the system does not automatically generate or upload backup files

#### Scenario: Ops runbook references manual export

- **WHEN** a maintainer reads the README backup runbook
- **THEN** the runbook describes using the admin **Download backup** action as the primary logical backup mechanism

