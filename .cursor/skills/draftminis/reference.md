# DraftMinis — detailed reference

Companion to [AGENTS.md](../../../AGENTS.md). Read when implementing features that touch architecture, data, or i18n.

## Architecture diagram

```
┌─────────────────────────────────────────────────────────┐
│  Public (pt/en)          │  Admin (/admin, English)     │
│  - Home + featured       │  - Car/group CRUD            │
│  - Search + filters      │  - Photo upload              │
│  - Detail + lightbox     │  - Export/import backup      │
└────────────┬─────────────┴──────────────┬───────────────┘
             │ GET only                    │ Session required
             ▼                             ▼
┌─────────────────────────────────────────────────────────┐
│  API routes (/api/cars, /groups, /featured, /facets)  │
└────────────┬────────────────────────────────────────────┘
             ▼
┌──────────────────────┐  ┌─────────────────────────────┐
│  SQLite (Drizzle)    │  │  LocalDiskStorageAdapter    │
│  data/draftminis.db  │  │  storage/uploads/           │
└──────────────────────┘  └─────────────────────────────┘
```

## Database tables (main)

| Table | Purpose |
|-------|---------|
| `cars` | Individual castings |
| `photos` | Car or group images; `sort_order` |
| `collection_groups` | Packs, bundles, theme sets |
| `collection_group_cars` | M2M membership |
| `diecast_brands` | Hot Wheels, Matchbox, etc. |
| `body_types` | Coupe, Truck, … |
| `car_colors` | 18 color keys for seed/validation |

## Color display (`formatComposedColor`)

- Solid: localized base label + optional finish phrase
- Two-tone: primary + secondary labels
- `multicolor` key: special composed phrase
- `color_name`: separate detail row, never in facets/search

Admin forms: `src/components/admin-car-form.tsx` — Color, Color 2, Finish, Paint name.

## i18n structure

```
src/i18n/routing.ts      locales, defaultLocale: pt
src/i18n/request.ts      message loading
src/i18n/navigation.ts   locale-aware Link, useRouter
messages/pt.json         Portuguese (default)
messages/en.json         English
src/app/[locale]/        Public route group
```

`body_type` and `group_type` keys translated at display time. Color base labels in `car-colors.ts`; finish filter labels in message catalogs.

## Admin UX notes

| Screen | Behavior |
|--------|----------|
| `/admin/cars` | Search debounced to URL `?q=`; `pushedQueryRef` prevents keystroke eating |
| Photo upload | Multi-select from library; sequential with “Uploading N of M…” |
| Dashboard | Recently updated + missing photos panels |

## Export / import

- `src/lib/export.ts` — schema v3 includes color keys, casting, diecast brands
- `src/lib/import.ts` — replace-mode restore; validates colors via `validateCarColorForSave`

## Docker / Fly

```
Dockerfile stages: deps → builder (migrate + build) → runner
scripts/docker-entrypoint.sh: db:migrate, db:seed, next start
fly.toml: volume mount for /data
```

Production DB path and upload dir configured via env (see `.env.example`, README).

## Shipped changes (archived OpenSpec)

| Archive folder | Summary |
|----------------|---------|
| `2026-06-07-draftminis-collection-site` | Initial site |
| `2026-06-07-add-car-color` | Free-text color (superseded) |
| `2026-06-07-square-car-photo-gallery` | 1:1 cards + gallery |
| `2026-06-07-upgrade-ui-polish` | UI primitives, hero, cards |
| `2026-06-07-catalog-ux-improvements` | Search-before-results |
| `2026-06-07-backup-import` | ZIP export/import |
| `2026-06-07-public-share-polish` | OG metadata, lightbox, footer stats |
| `2026-06-08-admin-mobile-polish` | Admin mobile UX, dashboard |
| `2026-06-08-ops-automation` | GitHub Actions deploy |
| `2026-06-08-i18n-pt-en` | Locales + structured colors |
| `2026-07-14-affiliate-marketplace` | `/pt/afiliados`, admin affiliates, landing + `/collection` |
| `2026-07-14-affiliate-issue-reports` | Public product reports + admin issues queue |

**Outside OpenSpec:** diecast brands v1 (`d612934`).

**Recent commits (Jul 2026):** affiliate marketplace (`8593e27` / PR #1), multi-photo upload (`a715095`), admin search fix (`039ea54`), casting card title (`9e82cb4`), `@swc/helpers` lockfile (`2c2716c`), i18n ship (`8a44e51`).

## Backlog highlights (not started)

See `openspec/ROADMAP.md` — platform API clients, tracking tags, diecast brand logos/admin, import preview, etc.

## Common pitfalls

1. **Parallel photo uploads** scramble `sort_order` — always sequential or explicit indices.
2. **Syncing search input from URL** on every debounce — use ref to skip self-initiated updates.
3. **`npm ci` in CI** fails if lockfile missing peer deps (next-intl / `@swc/helpers`).
4. **Filtering on secondary color** — explicitly out of scope; primary only.
5. **Translating DB keys** — never store translated strings for filterable fields.

## File index by task

| Task | Start here |
|------|------------|
| New public page | `src/app/[locale]/`, `messages/*.json` |
| New API route | `src/app/api/`, mirror patterns in `cars/route.ts` |
| Car list/filter logic | `src/lib/cars.ts` → `buildCarFilters` |
| Card display | `src/components/car-card.tsx`, `src/lib/car-display.ts` |
| Migrations | `src/lib/db/migrate.ts` |
| Deploy issues | `.github/workflows/deploy.yml`, `gh run view --log-failed` |
