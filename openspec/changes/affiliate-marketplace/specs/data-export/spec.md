## MODIFIED Requirements

### Requirement: Export JSON is versioned

The `export.json` file MUST include a `schema_version` field and `exported_at` timestamp. The file MUST contain all car records, collection group records, group–car junction records, and photo metadata (including `storage_key` and whether each photo belongs to a car or group) sufficient to restore the collection. Car records MUST include `color_key`, `color_key_secondary`, `color_finish`, and `color_name` when set. The file MUST also contain affiliate product records and affiliate metric snapshot records sufficient to restore the affiliate section. Platform credential secrets MUST NOT be included in export. Current `schema_version` is `4`. This format is the **single source of truth** for both export and import; import MUST accept ZIP files produced by export without format conversion and MUST validate color fields before restore (same rules as car create/update).

#### Scenario: Export contains required metadata

- **WHEN** an admin downloads a backup for a collection with 5 cars, 2 groups, 12 photos, and 3 affiliate products
- **THEN** the `export.json` lists all cars, groups, junction records, photos, and affiliate products

#### Scenario: Export ZIP is importable

- **WHEN** an admin imports a ZIP previously downloaded from the same application
- **THEN** the system restores the collection and affiliate data without requiring manual JSON edits

#### Scenario: Import accepts legacy color field

- **WHEN** an admin imports a backup whose car records contain legacy `color` text but no `color_key`
- **THEN** the system maps known color strings to `color_key` where possible and preserves unmapped values in `color_name` before restoring cars

#### Scenario: Export excludes affiliate credentials

- **WHEN** an admin downloads a backup with platform credentials configured
- **THEN** the `export.json` does not contain API keys or secrets
