# DraftMinis roadmap

Post-launch improvement backlog, organized for OpenSpec. Each row is a **change** under `openspec/changes/<name>/`. Implement with `/opsx:apply <name>` once artifacts are complete.

**Status key:** `ready` = proposal + design + specs + tasks done · `proposal` = scoped, needs design/specs/tasks · `idea` = not yet scaffolded

## Active changes

| Change | Status | Summary |
|--------|--------|---------|
| — | — | No active OpenSpec changes |

## Lower ROI backlog (ideas)

Polish and refactors worth capturing, but not urgent for a personal collection at current scale. Scaffold with `/opsx-propose <name>` when one becomes worth doing.

| Change (suggested) | Status | Summary |
|--------------------|--------|---------|
| `diecast-brand-logos` | idea | v2 of brand vocabulary: logo upload, admin thumbnails, badge on detail pages, optional chips in browse filters |
| `diecast-brand-admin` | idea | Edit/rename brands, delete when unused, include `diecast_brands` table in backup export/import payload |
| `body-type-validation` | idea | Mirror diecast brands: strict API validation against `body_types` lookup (forms already use a dropdown) |
| `import-preview` | idea | Pre-restore summary before replace import — counts of cars/groups/photos to add and existing rows that will be removed |
| `import-merge` | idea | Non-destructive upsert restore (match by ID or natural key); much harder than replace — only if incremental sync becomes a real need |
| `admin-groups-list-ux` | idea | Search and pagination on `/admin/groups` (cars list already has both) |
| `home-page-split` | idea | Extract featured, filters, and results from `home-page.tsx` into focused components/hooks |
| `shared-zod-schemas` | idea | Single source of truth for car/group/export/import shapes shared by API routes and backup code |
| `featured-scale` | idea | Avoid full car ID scan for Featured shuffle; optimize when the collection is much larger |
| `admin-auth-layout` | idea | Centralize admin session check in a shared layout instead of per-page redirects (middleware already guards mutations) |
| `dynamic-og-images` | idea | Branded Open Graph cards via `opengraph-image` routes; v1 reuses uploaded car photos instead |
| `custom-domain` | idea | Point a personal domain at Fly (`draftminis.com` etc.); runbook lives in README, no app code required |
| `affiliate-platform-apis` | idea | Live Amazon PAAPI / ML / AliExpress / TikTok reporting clients (env-gated stubs already ship) |
| `affiliate-tracking-tags` | idea | Apply per-product `trackingTag` on outbound affiliate redirects |

## Explicitly deferred

| Topic | Notes |
|-------|--------|
| **Multi-tenant / SaaS** | Product monetization — separate initiative when validated |
| **Turso + object storage** | Only if Fly + SQLite becomes limiting |
| **Automated scheduled backups** | In-app cron export remains out of scope; ops runbook documents manual export + volume snapshots |
| **Observability** | Sentry, uptime checks — optional future change |
| **Fly region (São Paulo)** | Move from `ewr` only if Brazil latency becomes painful; US region keeps cost lower today |

## Commands

```bash
openspec list                              # active changes
openspec status --change <name>            # artifact progress
/opsx:apply <name>                         # implement tasks
openspec archive <name> -y                 # finish + sync specs
```

## Completed (archived)

See `openspec/changes/archive/` — initial site, car color, square photos, UI polish, catalog UX (`2026-06-07-catalog-ux-improvements`), backup import (`2026-06-07-backup-import`), public share polish (`2026-06-07-public-share-polish`), admin mobile polish (`2026-06-08-admin-mobile-polish`), ops automation (`2026-06-08-ops-automation`), public i18n pt/en + color vocabulary (`2026-06-08-i18n-pt-en`), Brazil affiliate marketplace + landing/collection IA (`2026-07-14-affiliate-marketplace`), affiliate issue reports (`2026-07-14-affiliate-issue-reports`).

**Shipped outside OpenSpec:** diecast brands v1 (lookup table, admin registration, form dropdowns, API validation, facet/import sync) — commit `d612934`. Logos and brand edit/delete deferred to the backlog above.

Live at [draftminis.fly.dev](https://draftminis.fly.dev).
