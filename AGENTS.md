# DraftMinis — Agent context

Read this file at the start of a new chat when working on this repo. For deeper detail, see [.cursor/skills/draftminis/reference.md](.cursor/skills/draftminis/reference.md). For backlog and OpenSpec workflow, see [openspec/ROADMAP.md](openspec/ROADMAP.md).

## What this is

**DraftMinis** is a personal diecast collection catalog (~300 cars, designed for ≤10k). Public visitors browse and search; the owner manages inventory via Google-authenticated admin.

- **Live:** [https://draftminis.fly.dev](https://draftminis.fly.dev)
- **Repo package name:** `draftminis`
- **Owner intent:** local-first, low-cost ops, polish over platform features — not SaaS

## Stack

| Layer | Choice |
|-------|--------|
| App | Next.js 16 (App Router), React 19, TypeScript |
| DB | SQLite + Drizzle ORM (`data/draftminis.db`) |
| Photos | Local disk adapter (`storage/uploads/`) via `StorageAdapter` |
| Auth | NextAuth v5, Google OAuth, single `ADMIN_EMAIL` allowlist |
| i18n | `next-intl` — public routes only |
| Deploy | Fly.io (`ewr`), GitHub Actions → `fly deploy`, Docker |
| Specs | OpenSpec under `openspec/`; skills in `.cursor/skills/openspec-*` |

## Route layout

| Area | Paths | Locale |
|------|-------|--------|
| Landing | `/pt`, `/en` | pt (default), en |
| Collection browse | `/pt/collection`, `/en/collection`, `/pt/cars/[id]`, `/pt/groups/[id]` | pt, en |
| Affiliates | `/pt/afiliados`, `/pt/afiliados/[id]` | pt only (`/en/afiliados` → `/pt/afiliados`) |
| Legacy redirects | `/` → `/pt`; `/cars/*`, `/groups/*` → `/pt/...` | — |
| Admin | `/admin`, `/admin/cars`, `/admin/affiliates`, `/api/cars`, etc. | English UI |
| Locale admin guard | `/pt/admin`, `/en/admin` → `/admin` | — |

Middleware: `src/middleware.ts` (auth + intl + `x-url-locale` header for SSR `lang`).

## Core domain model

### Car

Required: `diecast_brand`, `make`, `model`. Optional: `body_type`, `product_series`, `release_year`, `acquired_year`, `scale`, `casting_name`, `notes`, structured color fields.

**Display conventions:**
- **Card title:** `casting_name` when set, else `make + model` (`src/lib/car-display.ts`)
- **Detail title:** still `make + model`; casting shown in metadata row
- **Card badge:** diecast brand

### Structured colors (shipped 2026-06)

| Field | Role |
|-------|------|
| `color_key` | Primary hue (18 keys incl. `multicolor`); drives **filters/facets** |
| `color_key_secondary` | Optional second hue (two-tone / livery); display only |
| `color_finish` | metallic, matte, metalflake, chrome, spectraflame, clear |
| `color_name` | Free-text paint name; detail page only, not in search |

Legacy `cars.color` column was migrated and dropped. Helpers: `src/lib/car-colors.ts`, `src/lib/car-colors.server.ts`, `src/lib/car-colors-legacy.ts`. Export schema **v3**.

**Filter rule:** match primary `color_key` only (not secondary).

### Collection groups

`pack`, `bundle`, `theme_set` — many-to-many with cars. Searchable separately on homepage.

### Lookups

- `diecast_brands` — managed table; admin dropdown + API validation (v1 shipped `d612934`)
- `body_types`, `car_colors` — seeded lookup tables

### Photos

Square 1:1 display; thumbnails 400×400 center crop. Admin: multi-select library upload, **sequential** upload to preserve `sort_order`. Entrypoint auto-runs `db:migrate` + `db:seed` on Fly container start (`scripts/docker-entrypoint.sh`).

## Public vs admin

- **Public:** read-only API (`GET /api/cars`, `/api/groups`, `/api/featured`, `/api/facets`)
- **Admin:** all mutations behind session; middleware blocks unauthenticated POST/PATCH/DELETE on `/api/*` (except auth)
- **Homepage:** featured strip on load; full catalog grid only after visitor clicks Search

## Key files

```
src/app/[locale]/          Public pages (landing, collection, car/group, afiliados)
src/app/admin/             Admin UI (incl. affiliates)
src/components/car-card.tsx
src/components/home-page.tsx
src/lib/affiliate/         Affiliate marketplace domain
src/lib/cars.ts            Filters, pagination, carToJson
src/lib/photos.ts          Upload, reorder, thumbnails
src/lib/db/schema.ts       Drizzle schema
src/lib/db/migrate.ts      Idempotent migrations
messages/pt.json, en.json
openspec/specs/            Canonical requirements
openspec/ROADMAP.md        Backlog + completed changes
```

## OpenSpec workflow

New features: `/opsx-propose <name>` → design/specs/tasks → `/opsx:apply <name>` → `openspec archive <name> -y`.

Skills: `.cursor/skills/openspec-{propose,apply-change,archive-change,explore}/`.

## Deploy & ops

- Push to `main` triggers `.github/workflows/deploy.yml`
- `npm ci` in Docker must stay in sync with `package.json` (next-intl needs `@swc/helpers@^0.5.23`)
- Manual backup: admin export ZIP; volume snapshots documented in README

## Coding norms (owner preferences)

- **Minimal scope** — smallest correct diff; don't refactor unrelated code
- **Match existing patterns** — naming, imports, component style
- **Commits** — only when explicitly asked; never force-push main
- **Tests** — add only when requested or for meaningful behavior
- **No unsolicited markdown docs** — except OpenSpec artifacts when doing a change

## Recent session history (Jul 2026)

| Change | Notes |
|--------|-------|
| Affiliate marketplace | pt `/afiliados`, admin moderation/analytics, issue reports, export v4 |
| Landing + collection | Home is brand landing; catalog at `/collection` |
| i18n pt/en | `next-intl`, locale routes, color vocabulary, export v3 |
| Diecast brands v1 | Lookup table + admin registration |
| Multi-photo upload | `multiple` file input, sequential upload + progress |
| Admin search fix | Don't reset input from URL on self-initiated debounce (`pushedQueryRef`) |
| Card casting title | `formatCarCardTitle()` prefers `casting_name` |
| Lockfile fix | `@swc/helpers` for CI `npm ci` |

## Quick commands

```bash
npm run dev
npm run db:migrate && npm run db:seed
npm run build
openspec list
gh run list --limit 3          # deploy status
fly releases -a draftminis       # prod version
```

## When stuck

1. Read relevant `openspec/specs/<area>/spec.md`
2. Grep for an existing pattern before adding abstractions
3. Check `src/lib/db/migrate.ts` for schema evolution history
4. Confirm prod behavior at `draftminis.fly.dev` after deploy
