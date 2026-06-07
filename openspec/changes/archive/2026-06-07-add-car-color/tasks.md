## 1. Database

- [x] 1.1 Add nullable `color` column to `cars` in Drizzle schema and `migrate.ts`
- [x] 1.2 Add index `cars_color_idx` on `cars(color)`

## 2. API and data layer

- [x] 2.1 Include `color` in car CRUD schemas (`POST`/`PATCH`), `carToJson`, and PATCH handler
- [x] 2.2 Add `color` filter to `buildCarFilters` and `GET /api/cars` hasFilter check
- [x] 2.3 Add distinct `colors` to `GET /api/facets` (cars mode)
- [x] 2.4 Trim/normalize `color` on save (empty → null)

## 3. Admin UI

- [x] 3.1 Add optional Color field to `AdminCarForm`
- [x] 3.2 Show color column in admin cars list (when set)

## 4. Public UI

- [x] 4.1 Add Color filter dropdown to homepage car filters (`home-page.tsx`)
- [x] 4.2 Show color on `CarCard` subtitle when present
- [x] 4.3 Show color on public car detail page

## 5. Verification

- [x] 5.1 Run `npm run db:migrate` and confirm existing DB upgraded
- [x] 5.2 Run `npm run build` and `openspec validate add-car-color`
