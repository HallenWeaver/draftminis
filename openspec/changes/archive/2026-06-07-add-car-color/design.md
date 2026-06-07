## Context

DraftMinis is implemented with SQLite/Drizzle, public car filters on the homepage, and admin CRUD. This change adds `color` as an optional car attribute and search dimension, consistent with existing fields like `body_type` and `product_series`.

## Goals / Non-Goals

**Goals:**

- Store optional `color` per car (free-text, normalized on input for consistency)
- Filter cars by exact color match via `?color=Red`
- Show color in admin forms, public cards (when set), and detail page
- Expose distinct colors in `/api/facets` for filter dropdown

**Non-Goals:**

- Multi-color cars (single primary color only)
- Color picker UI or predefined color palette table (free text is sufficient for v1)
- Filtering collection groups by member car color
- Image-based color detection from photos

## Decisions

### 1. Field type: optional free-text `color`

**Choice:** Nullable `text` column `color` on `cars`.

**Rationale:** Diecast colors vary widely (factory names, spectraflame, tampos). A fixed enum would be incomplete; free text matches how collectors describe cars.

**Normalization:** Trim whitespace on save; store as entered (facets API returns distinct values for dropdown).

**Alternatives:** Lookup table like `body_types`—rejected for v1 to avoid admin overhead defining colors upfront.

### 2. Filter semantics: exact match

**Choice:** `GET /api/cars?color=Red` uses equality on normalized `color` column.

**Rationale:** Consistent with `product_series` and `body_type` filters; predictable AND composition.

### 3. Migration

**Choice:** Add column via `migrate.ts` with `ALTER TABLE cars ADD COLUMN color TEXT` (idempotent check) + `CREATE INDEX IF NOT EXISTS cars_color_idx ON cars(color)`.

Existing cars have `color = NULL`; no backfill required.

### 4. UI placement

- **Admin:** Text input on car form, optional; show in cars list table when set
- **Public filters:** Dropdown populated from facets (distinct non-null colors), label **Color**
- **Car card:** Show in subtitle line with year/body type when present
- **Detail page:** Metadata row labeled **Color**

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| Inconsistent spelling ("Red" vs "red") | Trim on save; facets show actual stored values; owner can standardize over time |
| Empty filter options until cars have color | Dropdown shows only colors in use (same as product_series) |

## Migration Plan

1. Run `npm run db:migrate` to add column and index
2. Deploy code changes
3. Optionally backfill colors for existing cars via admin edit

No export schema version change—`color` is included in car JSON objects automatically.

## Open Questions

- None blocking implementation
