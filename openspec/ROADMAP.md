# DraftMinis roadmap

Post-launch improvement backlog, organized for OpenSpec. Each row is a **change** under `openspec/changes/<name>/`. Implement with `/opsx:apply <name>` once artifacts are complete.

**Status key:** `ready` = proposal + design + specs + tasks done · `proposal` = scoped, needs design/specs/tasks · `idea` = not yet scaffolded

## Phase 1 — Core catalog UX (do first)

| Priority | Change | Status | Summary |
|----------|--------|--------|---------|
| P0 | [`catalog-ux-improvements`](changes/catalog-ux-improvements/) | ready | Search with empty filters browses full paginated catalog; no results on initial load |
| P0 | [`backup-import`](changes/backup-import/) | proposal | Restore from admin backup ZIP (pairs with existing export) |

**Why first:** You hit both in production — new cars hard to discover on homepage; no way to move local data to Fly.

## Phase 2 — Public polish & admin workflow

| Priority | Change | Status | Summary |
|----------|--------|--------|---------|
| P1 | [`public-share-polish`](changes/public-share-polish/) | proposal | Photo lightbox, Open Graph previews, optional collection stats |
| P1 | [`admin-mobile-polish`](changes/admin-mobile-polish/) | proposal | Mobile admin UX, dashboard gaps (missing photos, recent edits), re-process photo orientation |

**Why second:** Makes the live site nicer to browse and share; improves the mobile admin flow you already use.

## Phase 3 — Operations

| Priority | Change | Status | Summary |
|----------|--------|--------|---------|
| P2 | [`ops-automation`](changes/ops-automation/) | proposal | GitHub Action → Fly deploy on push; custom domain docs; backup runbook |

**Why third:** Saves manual deploy steps; reduces “hope I remembered to backup” anxiety.

## Explicitly deferred

| Topic | Notes |
|-------|--------|
| **Multi-tenant / SaaS** | Product monetization — separate initiative when validated |
| **Turso + object storage** | Only if Fly + SQLite becomes limiting |
| **Affiliate / marketplace** | Commerce adjacency — optional later change |
| **Automated scheduled backups** | Mentioned in original data-export spec as out of scope; revisit in ops-automation or a dedicated change |

## Suggested implementation order

```
catalog-ux-improvements → backup-import → public-share-polish → admin-mobile-polish → ops-automation
```

## Commands

```bash
openspec list                              # active changes
openspec status --change <name>            # artifact progress
/opsx:apply <name>                         # implement tasks
openspec archive <name> -y                 # finish + sync specs
```

## Completed (archived)

See `openspec/changes/archive/` — initial site, car color, square photos, UI polish, Fly.io deploy (undocumented in OpenSpec; live at draftminis.fly.dev).
