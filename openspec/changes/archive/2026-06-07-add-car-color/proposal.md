## Why

Visitors and the owner often identify diecast cars by paint color (e.g. red, blue, ZAMAC, spectraflame). The catalog already supports brand, make, model, and series filters, but not color—making it harder to find cars in the collection when color is the primary cue.

## What Changes

- Add optional **`color`** field on each car (primary paint/finish color of the diecast).
- Expose **color** in admin create/edit forms and public car detail pages.
- Add **color** as a public search filter on `GET /api/cars` (AND composition with existing filters).
- Add **color** to the homepage car filter bar and facets API for dropdown options.
- Include **color** in backup export (via existing car records in `export.json`).
- Database migration: new nullable `color` column on `cars` with index for filter performance.

## Capabilities

### New Capabilities

_(none — extends existing car browse and management)_

### Modified Capabilities

- `car-management`: Optional `color` field on car records; admin UI and API support.
- `public-browse`: Color filter on public car search; color shown on detail page; facets include distinct colors.

### Modified Capabilities (implementation note)

Specs for `car-management` and `public-browse` are delta updates against requirements introduced in `draftminis-collection-site` (not yet archived to `openspec/specs/`).

## Impact

- `src/lib/db/schema.ts`, `src/lib/db/migrate.ts` — new column + index
- `src/lib/cars.ts`, `src/app/api/cars/route.ts`, `src/app/api/cars/[id]/route.ts` — filter + CRUD
- `src/app/api/facets/route.ts` — distinct colors
- `src/components/admin-car-form.tsx`, `src/components/home-page.tsx`, `src/components/car-card.tsx`, `src/app/cars/[id]/page.tsx`
- `src/app/admin/cars/page.tsx` — optional list column
- Export: no schema version bump required (field included in car objects automatically)
