## Context

Export exists (`POST /api/admin/export`) producing a ZIP with `export.json` (schema version 1) and `images/` files. Admins need the inverse to move local data to Fly.io or recover from backup. v1 uses **full replace** on import with explicit admin confirmation.

## Goals / Non-Goals

**Goals:**

- Upload backup ZIP from admin dashboard
- Validate `schema_version` and required JSON structure before destructive work
- Replace entire collection (cars, groups, junctions, photos + image files)
- Return clear success/error summary

**Non-Goals:**

- Merge or partial import
- Scheduled imports
- Non-DraftMinis formats

## Decisions

### 1. Import API

**Choice:** `POST /api/admin/import` accepts `multipart/form-data` with field `file` (ZIP). Requires admin session and header `X-Import-Confirm: replace`.

**Rationale:** Matches export route pattern; confirmation header prevents accidental CSRF-style uploads.

### 2. ZIP parsing

**Choice:** Use `fflate` to read ZIP into memory (typical backup size is manageable for personal collection).

**Alternative:** Streaming to disk — deferred unless size becomes an issue.

### 3. Restore order

**Choice:** Validate JSON + image presence → SQLite transaction (delete all collection data, insert from export preserving IDs) → write image files → reset `sqlite_sequence`.

**Rationale:** Validation before delete; transaction keeps DB consistent; images written after DB rows exist.

### 4. Storage keys

**Choice:** Add `writeRaw(key, buffer)` on storage adapter; import writes bytes as-is (no Sharp reprocessing).

**Rationale:** Export already stores processed images; preserve keys from `export.json`.

### 5. Export JSON field casing

**Choice:** Import accepts current export shape: camelCase car/group rows, snake_case photo and junction records.

**Rationale:** No export format change required; import normalizes internally.

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| Failed import after delete | Validate ZIP fully before any delete |
| Large ZIP memory | Personal-scale collections; document limit |
| Wrong file uploaded | Confirmation dialog + replace header |

## Migration Plan

Deploy API + UI together. No DB schema migration. Recommend exporting production before first import test.
