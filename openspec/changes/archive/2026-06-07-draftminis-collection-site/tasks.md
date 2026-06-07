## 1. Project setup

- [x] 1.1 Initialize Next.js (App Router) with TypeScript, Tailwind, and ESLint
- [x] 1.2 Add dependencies: Drizzle ORM, better-sqlite3, Auth.js, shadcn/ui, next-themes, sharp (thumbnails), archiver (ZIP export)
- [x] 1.3 Create `site.config.ts` and `.env.example` with DraftMinis, social URLs, `ADMIN_EMAIL`, and auth secrets
- [x] 1.4 Add npm scripts: `dev`, `build`, `db:migrate`, `db:seed`

## 2. Database and schema

- [x] 2.1 Define Drizzle schema for `cars`, `collection_groups`, `collection_group_cars`, `photos`, `body_types` (and optional `diecast_brands` lookup)
- [x] 2.2 Create migrations and SQLite database file path (`data/draftminis.db`)
- [x] 2.3 Seed `body_types` enum (Coupe, Sedan, SUV, Truck, Van, Convertible, Other)
- [x] 2.4 Add indexes on car filters (diecast_brand, make, model, body_type, product_series, release_year, acquired_year) and group filters (group_type, diecast_brand, name)

## 3. Photo storage

- [x] 3.1 Implement `StorageAdapter` interface (`save`, `read`, `getUrl`, `delete`)
- [x] 3.2 Implement `LocalDiskStorageAdapter` writing to `storage/uploads/` with UUID keys
- [x] 3.3 Implement upload validation (MIME, magic bytes, max size)
- [x] 3.4 Implement thumbnail generation on upload (sharp)
- [x] 3.5 Add `GET /api/files/[key]` route to serve local files safely

## 4. Authentication

- [x] 4.1 Configure Auth.js with Google provider
- [x] 4.2 Implement email allowlist check in `signIn` callback (`ADMIN_EMAIL`)
- [x] 4.3 Protect mutating API routes and `/admin` pages with session middleware
- [x] 4.4 Build admin login page and sign-out control

## 5. Car management API and admin UI

- [x] 5.1 Implement `POST/PATCH/DELETE /api/cars` and `GET /api/cars/[id]`
- [x] 5.2 Implement `POST/DELETE /api/cars/[id]/photos` with StorageAdapter integration
- [x] 5.3 Build admin dashboard: car list, add car form, edit car form (all metadata fields)
- [x] 5.4 Build admin photo upload UI with sort_order reordering
- [x] 5.5 Ensure car delete cascades photo records and storage files
- [x] 5.6 Add optional `product_series` field to car admin form and API

## 5b. Collection group management

- [x] 5b.1 Implement `POST/PATCH/DELETE /api/groups` and `GET /api/groups/[id]`
- [x] 5b.2 Implement `POST/DELETE /api/groups/[id]/cars` to link/unlink member cars
- [x] 5b.3 Implement group photo upload via `POST/DELETE /api/groups/[id]/photos`
- [x] 5b.4 Build admin UI: group list, add/edit group form (name, type, diecast_brand), car membership picker
- [x] 5b.5 Ensure group delete removes junction rows and group photos but not member cars

## 6. Public browse API and UI

- [x] 6.1 Implement `GET /api/featured` with random selection, cookie set/read, and `refresh=1`
- [x] 6.2 Implement `GET /api/cars` with AND filters (incl. product_series), pagination (limit 24), and sort param
- [x] 6.3 Implement `GET /api/groups` with filters (group_type, diecast_brand, name, release_year) and pagination
- [x] 6.4 Build shared `CarCard` and `GroupCard` components (photo-forward; group card shows type badge: pack/bundle/theme)
- [x] 6.5 Build homepage: featured strip, browse mode toggle (Cars | Packs & Sets), filter bars, empty state
- [x] 6.6 Build paginated results grid per browse mode (shown only after filters submitted)
- [x] 6.7 Build public car detail page (product_series, linked groups, photo gallery)
- [x] 6.8 Build public collection group detail page (metadata, photos, member car grid)

## 7. Site branding and theming

- [x] 7.1 Define CSS theme tokens in `globals.css` (dark default: black/white/`#4B006E`; light variant) and wire to shadcn/Tailwind
- [x] 7.2 Configure `next-themes` (defaultTheme `dark`, persistence, no flash on load)
- [x] 7.3 Build `Header` and `Footer` with DraftMinis title, theme toggle, and Instagram/YouTube links (new tab, noopener)
- [x] 7.4 Apply shared layout to public and admin pages; verify cards, forms, and filters in both themes
- [x] 7.5 Set page titles to include "DraftMinis"

## 8. Data export

- [x] 8.1 Define `export.json` schema v1 (schema_version, exported_at, cars, collection_groups, group_cars, photos)
- [x] 8.2 Implement `POST /api/admin/export` generating ZIP with JSON + images
- [x] 8.3 Add "Download backup" button to admin UI

## 9. Polish and verification

- [x] 9.1 Add README with local setup (Google OAuth redirect for localhost, env vars, first run)
- [x] 9.2 Manually verify: car and group browse, featured cookie/shuffle, filters (incl. product_series, group_type), pagination, admin CRUD, export
- [x] 9.3 Run `openspec validate --change draftminis-collection-site` and fix any issues
