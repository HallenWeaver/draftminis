# backup-import Specification

## Purpose
TBD - created by archiving change backup-import. Update Purpose after archive.
## Requirements
### Requirement: Admin can restore from backup ZIP

The system SHALL allow an authenticated admin to upload a backup ZIP (same format as export) and restore the full collection. Restore MUST replace all existing cars, collection groups, group–car links, photos, and stored image files.

#### Scenario: Admin imports valid backup

- **WHEN** an authenticated admin uploads a valid DraftMinis backup ZIP and confirms replace
- **THEN** the system restores all records and images from the backup and returns a success summary with counts

#### Scenario: Unauthenticated import rejected

- **WHEN** a request to import is made without admin authentication
- **THEN** the system responds with 401 Unauthorized

### Requirement: Import validates backup before replace

The system MUST validate `schema_version`, `export.json` structure, and presence of all referenced image files in the ZIP before deleting existing collection data.

#### Scenario: Invalid schema version

- **WHEN** an admin uploads a ZIP whose `export.json` has an unsupported `schema_version`
- **THEN** the system rejects the import with an error and does not modify the collection

#### Scenario: Missing image file

- **WHEN** `export.json` references a `storage_key` whose file is absent from the ZIP
- **THEN** the system rejects the import with an error and does not modify the collection

### Requirement: Import requires explicit replace confirmation

The admin UI MUST require explicit confirmation that import will replace the entire collection. The API MUST require a confirmation header (e.g. `X-Import-Confirm: replace`).

#### Scenario: Import without confirmation

- **WHEN** an admin uploads a backup without the confirmation header
- **THEN** the system responds with 400 and does not modify the collection

### Requirement: Import reports result summary

On success, the system MUST return counts of restored cars, groups, and photos. On failure after validation, the system MUST return a clear error message.

#### Scenario: Successful restore summary

- **WHEN** import completes successfully
- **THEN** the response includes counts of restored entities

