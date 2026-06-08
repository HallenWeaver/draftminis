## MODIFIED Requirements

### Requirement: Export JSON is versioned

The `export.json` file MUST include a `schema_version` field and `exported_at` timestamp. The file MUST contain all car records, collection group records, group–car junction records, and photo metadata (including `storage_key` and whether each photo belongs to a car or group) sufficient to restore the collection. This format is the **single source of truth** for both export and import; import MUST accept ZIP files produced by export without format conversion.

#### Scenario: Export contains required metadata

- **WHEN** an admin downloads a backup for a collection with 5 cars, 2 groups, and 12 photos
- **THEN** the `export.json` lists all 5 cars, 2 collection groups, junction records, and 12 photo records with their storage keys

#### Scenario: Export ZIP is importable

- **WHEN** an admin imports a ZIP previously downloaded from the same application
- **THEN** the system restores the collection without requiring manual JSON edits
