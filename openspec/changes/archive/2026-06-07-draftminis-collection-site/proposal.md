## Why

DraftMinis needs a dedicated web home for a diecast collection (~300 cars today, designed for up to 10,000) that works locally first and can deploy later. Instagram and YouTube are great for content, but they are poor catalogs—visitors cannot search or filter the collection, and there is no secure way for the owner to maintain inventory without risking vandalism on a public-facing site.

## What Changes

- Introduce a **DraftMinis-branded** Next.js web application (local dev first, Vercel-ready later).
- **Public read-only** experience: 10 random featured cars (cookie-stable ~7 days + shuffle), multi-filter AND search for **cars** (diecast brand, make, model, body type, product series, release year, acquired year) and **collection groups** (packs, bundles, theme sets), paginated photo-forward results (empty until the visitor applies filters), car detail pages, and group detail pages with member cars.
- **Admin experience** (Google OAuth + email allowlist): full CRUD on cars, collection groups (packs/bundles/theme sets), group–car links, and photos; no public sign-up.
- **Data layer**: SQLite locally with schema designed for Turso migration; normalized vocabulary (`diecast_brand`, `make`, `model`, `body_type`, optional `product_series` per car, etc.).
- **Photo storage**: `StorageAdapter` abstraction (local disk in Phase 1; cloud blob in Phase 2) with DB holding opaque `storage_key` references only.
- **Backup**: versioned JSON/ZIP manual export in Phase 1; scheduled exports deferred to a later change.
- **Site config**: DraftMinis brand name, tagline placeholder, Instagram and YouTube links in header/footer.
- **Visual identity**: Dark-first theme (black primary, white text, purple `#4B006E` accents); optional light mode with theme toggle and persisted preference.

## Capabilities

### New Capabilities

- `admin-auth`: Google OAuth sign-in restricted to an admin email allowlist; session-based access to all mutating routes.
- `car-management`: Car and photo CRUD, data model (diecast_brand, make, model, body_type, optional product_series, release_year, acquired_year, scale, casting_name, notes), admin UI forms.
- `set-management`: Collection groups (pack, bundle, theme_set) with many-to-many car membership, optional group photos, admin CRUD.
- `photo-storage`: StorageAdapter interface, local disk implementation, upload validation, thumbnail generation, migration-ready metadata.
- `public-browse`: Featured random endpoint with cookie semantics, car and group filter/search APIs with AND composition, browse-mode toggle (cars vs packs/sets), pagination, public car and group detail pages.
- `site-branding`: DraftMinis wordmark/title, configurable social links (Instagram, YouTube), dark/light theming (default dark, purple accent), theme toggle, shared header/footer across public and admin layouts.
- `data-export`: Manual versioned export (JSON + images ZIP); documented restore format; scheduled backups explicitly out of scope for this change.

### Modified Capabilities

_(none — greenfield project)_

## Impact

- **New codebase**: Next.js (App Router), TypeScript, Tailwind (or project-default styling), Auth.js with Google provider, SQLite via better-sqlite3 or Drizzle + SQLite.
- **New directories**: `openspec/specs/*` capability specs; application source under `src/` or similar; `storage/` for local uploads; database file on disk.
- **External services (Phase 2, not implemented in this change)**: Vercel hosting, Turso database, R2/Vercel Blob—documented in design only.
- **Secrets**: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `AUTH_SECRET`, `ADMIN_EMAIL`, storage paths.
- **Social references**: [instagram.com/draftminis](https://www.instagram.com/draftminis/), [youtube.com/@DraftMinis](https://www.youtube.com/@DraftMinis).
