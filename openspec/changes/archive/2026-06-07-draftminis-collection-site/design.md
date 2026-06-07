## Context

Greenfield project for **DraftMinis**—a personal diecast collection (~300 cars, designed for ≤10,000). The owner maintains inventory via an authenticated admin UI; visitors browse read-only via search and filters. The app must run fully on localhost first (SQLite + local disk photos), with a documented path to Vercel + Turso + object storage without rewriting core logic.

Social presence: [Instagram](https://www.instagram.com/draftminis/), [YouTube](https://www.youtube.com/@DraftMinis).

## Goals / Non-Goals

**Goals:**

- Local-first Next.js app with public browse + admin CRUD
- Google OAuth with single-email allowlist for all mutations
- StorageAdapter for photos (local now, cloud later)
- Featured 10 random cars with 7-day cookie + shuffle
- Multi-filter AND search with pagination (no results until filters applied)
- Versioned manual backup export (JSON + images)
- DraftMinis branding and social links site-wide

**Non-Goals (this change):**

- Production deployment, Turso, R2/Vercel Blob wiring
- Scheduled/automated backups
- Public user accounts or comments
- Faceted/cascading filter API (can be Phase 2 polish)
- Custom domain purchase/DNS setup
- Instagram/YouTube content embedding (links only)

## Decisions

### 1. Framework: Next.js (App Router) + TypeScript

**Choice:** Next.js 15+ App Router with TypeScript.

**Rationale:** Single codebase for public pages, API routes, and admin; first-class Vercel deployment later; large ecosystem for Auth.js and SQLite.

**Alternatives:** Astro (weaker for authenticated admin), PocketBase (less UI control)—rejected for unified custom UX.

### 2. Database: SQLite + Drizzle ORM

**Choice:** SQLite file (`data/draftminis.db`) via Drizzle ORM.

**Rationale:** Zero infra locally; Turso is SQLite-compatible for Phase 2; Drizzle gives typed schema and migrations.

**Alternatives:** Postgres locally—unnecessary setup for solo dev.

### 3. Auth: Auth.js v5 + Google + email allowlist

**Choice:** Auth.js (NextAuth) with Google provider; `signIn` callback rejects emails not matching `ADMIN_EMAIL`.

**Rationale:** No password management; aligns with user preference; HttpOnly session cookies; well-documented Next.js integration.

**Alternatives:** Magic link (needs email provider); shared password—weaker UX.

### 4. Photo storage: StorageAdapter pattern

**Choice:** Interface with `save`, `getUrl`, `delete`, `read`; `LocalDiskStorageAdapter` writing to `storage/uploads/` with UUID filenames.

**Rationale:** Photo migration is a core concern; DB stores only `storage_key`; swapping to R2/Blob is adapter replacement + one migration script.

**Upload rules:** Validate MIME/magic bytes; max size (e.g. 10 MB); strip or ignore dangerous extensions; generate thumbnails (e.g. 400px wide) on upload for grid performance.

### 5. API shape

**Public (GET only):**

| Endpoint | Purpose |
|----------|---------|
| `GET /api/featured` | 10 random cars; Set-Cookie `featured_car_ids` (7-day Max-Age) |
| `GET /api/featured?refresh=1` | New random 10 + replace cookie |
| `GET /api/cars` | Filtered, paginated list (`page`, `limit`, filter query params incl. `product_series`) |
| `GET /api/cars/[id]` | Detail + photos + linked groups |
| `GET /api/groups` | Filtered, paginated groups (`group_type`, `diecast_brand`, `name`, `release_year`) |
| `GET /api/groups/[id]` | Group detail + photos + member cars |
| `GET /api/files/[key]` | Serve local files (Phase 1) |
| `GET /api/facets` | Optional distinct values for filter dropdowns |

**Protected (session required):**

| Endpoint | Purpose |
|----------|---------|
| `POST/PATCH/DELETE /api/cars` | Car CRUD |
| `POST/PATCH/DELETE /api/groups` | Collection group CRUD |
| `POST/DELETE /api/groups/[id]/cars` | Link/unlink member cars |
| `POST/DELETE /api/cars/[id]/photos` | Car photo upload/remove |
| `POST/DELETE /api/groups/[id]/photos` | Group photo upload/remove |
| `POST /api/admin/export` | Trigger backup ZIP |
| `GET /admin/*` | Admin UI routes |

### 6. Data model (core tables)

```
cars
  id, diecast_brand, make, model, body_type,
  product_series (nullable),  -- e.g. J-Imports, Nightspeed, EV
  release_year (nullable), acquired_year (nullable),
  scale (nullable), casting_name (nullable),
  notes (nullable), created_at, updated_at

collection_groups
  id, name, group_type (pack | bundle | theme_set),
  diecast_brand, release_year (nullable), notes (nullable),
  created_at, updated_at

collection_group_cars
  group_id, car_id  (composite PK)

photos
  id, car_id (nullable), group_id (nullable),
  storage_key, sort_order, created_at
  -- exactly one of car_id or group_id must be set

body_types (lookup, seeded)
diecast_brands (lookup, optional seed + allow custom on admin form)
```

**Terminology:**
- `product_series` on a **car** = diecast line for that casting (standalone or in a group).
- **collection_group** = pack, bundle, or theme set (searchable grouping of cars).

Indexes on: `diecast_brand`, `make`, `model`, `body_type`, `product_series`, `release_year`, `acquired_year`; on groups: `group_type`, `diecast_brand`, `name`.

### 7. Public UX

- **Home:** Header (DraftMinis + social) → featured carousel/grid (10 cards) → browse mode toggle (**Cars** | **Packs & Sets**) → filter bar → empty state until filters applied → paginated results (24/page).
- **Car detail:** Full metadata, `product_series`, linked groups, photo gallery.
- **Group detail:** Group metadata, packaging photos, grid of member cars.
- **Cookie:** `featured_car_ids=1,42,108,...`; server validates IDs exist; refill if deleted.

### 8. Admin UX

- `/admin` redirects to login if unauthenticated
- Dashboard: car list and group list; add/edit car and group forms; assign cars to groups; multi-photo upload with reorder (`sort_order`)
- Same card component as public for preview consistency

### 9. Site config

Environment-driven `site.config.ts`:

```
SITE_NAME=DraftMinis
SITE_TAGLINE=...
INSTAGRAM_URL=https://www.instagram.com/draftminis/
YOUTUBE_URL=https://www.youtube.com/@DraftMinis
ADMIN_EMAIL=...
```

### 10. Backup export format (v1)

ZIP containing:

- `export.json` (schema version, exported_at, cars[], collection_groups[], group_cars[], photos[] with storage_keys only)
- `images/{storage_key}` files

Manual download from admin; restore UI deferred but JSON schema documented for future import.

### 11. Styling and visual identity

**Choice:** Tailwind CSS + shadcn/ui components + `next-themes` for dark/light toggle.

**Rationale:** Fast iteration on photo-forward cards; shadcn supports CSS-variable theming; `next-themes` handles persistence and avoids flash of wrong theme.

**Default theme:** Dark (system preference NOT used as default—explicit dark default per brand).

**Color tokens** (CSS variables in `globals.css`, mapped to Tailwind/shadcn):

| Token | Dark mode | Light mode |
|-------|-----------|------------|
| Background | `#000000` (black) | `#FFFFFF` or `#FAFAFA` |
| Foreground / text | `#FFFFFF` | `#0A0A0A` |
| Accent (primary) | `#4B006E` | `#4B006E` |
| Accent foreground | `#FFFFFF` | `#FFFFFF` |
| Muted / borders | dark grays (`#1A1A1A`, `#2A2A2A`) | light grays (`#E5E5E5`) |

**Usage:** Purple accent for primary buttons, links, focus rings, active nav, group-type badges, and filter submit. Avoid overusing purple—black/white carry most surfaces; purple is flair (aligned with B&W social avatar + personal accent).

**Theme toggle:** Header icon/button (sun/moon); persist via `next-themes` (`attribute="class"`, `defaultTheme="dark"`, `enableSystem={false}`).

**Accessibility:** Ensure contrast ratios for white-on-black and purple-on-black meet WCAG AA; use lighter purple tints for text-on-purple if needed.

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| Random Google user discovers `/admin` | Email allowlist in Auth.js callback; no public registration |
| Malicious file upload | MIME validation, size cap, UUID keys, serve via controlled route |
| SQLite `ORDER BY RANDOM()` slow at 10k | Acceptable at this scale; switch to indexed random pool if needed |
| Cookie references deleted cars | API filters invalid IDs; optionally backfill to 10 |
| Local paths break on deploy | StorageAdapter + migration script documented in design |
| Scope creep (facets, cron) | Explicit non-goals; tasks ordered by phase |

## Migration Plan

**Phase 1 (this change):** Local dev only—`npm run dev`, SQLite file, `storage/` folder.

**Phase 2 (future change):**

1. Create Turso DB; run Drizzle migrations
2. Deploy Next.js to Vercel; set env vars
3. Add `S3StorageAdapter` (R2); run `scripts/migrate-photos.ts`
4. Register production Google OAuth redirect URI
5. Optional: custom domain

**Rollback:** Revert deployment; local SQLite + storage remain source of truth until export/import tested.

## Open Questions

- Exact tagline copy (can use placeholder in Phase 1)
- Default sort when filters applied (recommend: `release_year` desc, then `make` asc)
- Whether to seed `body_types` enum list upfront or freeform with normalization later—recommend seeded list + "Other"
