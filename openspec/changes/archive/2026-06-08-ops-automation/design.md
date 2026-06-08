## Context

DraftMinis runs on Fly.io as a single Machine with a persistent volume (`draftminis_data` → `/data` for SQLite + uploads). Deploys today are manual (`fly deploy` from a developer machine). Backups use the admin **Download backup** ZIP export or ad-hoc Fly volume snapshots. The app is live at `https://draftminis.fly.dev`; custom domain is documented briefly but not as a full runbook.

Constraints: SQLite single-writer (keep `min_machines_running = 1`), no secrets in repo, GitHub repo `HallenWeaver/draftminis`.

## Goals / Non-Goals

**Goals:**

- Automated deploy to Fly on push to `main` via GitHub Actions
- Document `FLY_API_TOKEN` setup and deploy workflow for maintainers
- Expand README with custom domain runbook (Fly certs, DNS, `AUTH_URL`, Google OAuth)
- Expand README with backup/restore runbook (frequency, volume snapshots, import restore)
- Clarify in specs that in-app export remains manual; ops docs describe external practices

**Non-Goals:**

- Scheduled in-app ZIP export or upload to S3/Drive
- Fly Machines cron / scheduled export job (document manual process instead)
- Observability (Sentry, uptime checks) — future change
- Migrating off Fly/SQLite or multi-region HA
- Branch preview deploys

## Decisions

### 1. GitHub Actions deploy trigger

**Choice:** Workflow on `push` to `main` only, using `superfly/flyctl-actions/setup-flyctl` and `flyctl deploy --remote-only`.

**Rationale:** Matches solo-maintainer flow; remote build avoids local Docker requirement in CI. `main` is production.

**Alternative:** Deploy on tags — rejected; overkill for personal site.

### 2. Secrets and auth

**Choice:** Store `FLY_API_TOKEN` as a GitHub repository secret. Document token creation (`fly tokens create deploy -x 999999h`) in README. No other secrets in the workflow file.

**Rationale:** Fly deploy token is scoped to the app; avoids committing credentials.

### 3. Custom domain runbook location

**Choice:** Expand existing **Custom domain** subsection in README with step-by-step: `fly certs add`, DNS A/AAAA or CNAME records, `fly secrets set AUTH_URL`, update Google OAuth redirect URI, verify with `fly certs show`.

**Rationale:** Single ops doc surface; no separate docs site.

### 4. Backup runbook content

**Choice:** New **Backup & restore** section in README covering:

- Recommended cadence (before major edits, monthly minimum)
- Admin **Download backup** ZIP as primary logical backup
- Optional Fly volume snapshots (`fly volumes snapshots create`) for block-level recovery
- Restore via admin **Import backup** (full replace) with pointer to export format
- Pre-import: export current production first

**Rationale:** Aligns with existing `backup-import` capability; no new app code for scheduled backups.

**Alternative:** Fly scheduled Machine calling export API — rejected for v1 (auth, storage destination, complexity).

### 5. Workflow file location

**Choice:** `.github/workflows/deploy.yml` — single workflow, name `Deploy to Fly.io`.

**Rationale:** Standard convention; one app, one target.

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| Broken build auto-deployed to production | `npm run build` already required locally; CI uses Fly remote builder; consider requiring green checks before merge (document, don't enforce in repo) |
| `FLY_API_TOKEN` expiry or leak | Document rotation; use deploy-scoped token; revoke in Fly dashboard if leaked |
| Deploy during active admin import | Rare; SQLite single writer; deploy is rolling replace of one machine |
| Volume snapshot ≠ logical backup | Runbook explains both; ZIP export is restorable via import |

## Migration Plan

1. Add GitHub secret `FLY_API_TOKEN` before enabling workflow (or first push will fail).
2. Merge workflow + README changes to `main` — triggers first automated deploy.
3. Verify app health at production URL after first CI deploy.
4. No app code or schema changes required.

**Rollback:** Revert workflow commit; deploy manually with `fly deploy` if needed.

## Open Questions

_None._
