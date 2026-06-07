## Why

Admins can **export** a ZIP backup from the dashboard but cannot **restore** one. That blocks moving a local collection to production, disaster recovery, and merging data between environments — all practical needs now that the site runs on Fly.io.

## What Changes

- Admin UI to upload a backup ZIP (same format as export).
- Server-side validation of `schema_version` and `export.json` structure.
- Restore cars, groups, junctions, and photos into the database and storage adapter.
- Conflict strategy: **replace entire collection** on import (with confirmation) for v1 simplicity.
- Progress / error reporting for failed imports.

## Capabilities

### New Capabilities

- `backup-import`: Restore collection from versioned export ZIP (complements `data-export`).

### Modified Capabilities

- `data-export`: Cross-reference import format; ensure export remains the single source of truth for backup schema (no duplicate formats).

## Impact

- New API route e.g. `POST /api/admin/import`
- Admin dashboard or dedicated import page
- `src/lib/export.ts` — shared schema types; new import module
- Storage adapter — write imported images
- SQLite transactions for atomic restore where possible

## Non-Goals

- Merge/patch import (partial updates)
- Scheduled or automated imports
- Import from non-DraftMinis formats
