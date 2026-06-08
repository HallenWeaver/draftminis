# DraftMinis roadmap

Post-launch improvement backlog, organized for OpenSpec. Each row is a **change** under `openspec/changes/<name>/`. Implement with `/opsx:apply <name>` once artifacts are complete.

**Status key:** `ready` = proposal + design + specs + tasks done · `proposal` = scoped, needs design/specs/tasks · `idea` = not yet scaffolded

## Active changes

_No active changes._ Scaffold a new change with `/opsx-propose <name>` when the next initiative is ready.

## Explicitly deferred

| Topic | Notes |
|-------|--------|
| **Multi-tenant / SaaS** | Product monetization — separate initiative when validated |
| **Turso + object storage** | Only if Fly + SQLite becomes limiting |
| **Affiliate / marketplace** | Commerce adjacency — optional later change |
| **Automated scheduled backups** | In-app cron export remains out of scope; ops runbook documents manual export + volume snapshots |
| **Observability** | Sentry, uptime checks — optional future change |

## Commands

```bash
openspec list                              # active changes
openspec status --change <name>            # artifact progress
/opsx:apply <name>                         # implement tasks
openspec archive <name> -y                 # finish + sync specs
```

## Completed (archived)

See `openspec/changes/archive/` — initial site, car color, square photos, UI polish, catalog UX (`2026-06-07-catalog-ux-improvements`), backup import (`2026-06-07-backup-import`), public share polish (`2026-06-07-public-share-polish`), admin mobile polish (`2026-06-08-admin-mobile-polish`), ops automation (`2026-06-08-ops-automation`). Live at [draftminis.fly.dev](https://draftminis.fly.dev).
