## Why

Deploys are manual (`fly deploy` locally), and backups rely on remembering to click **Download backup**. Lightweight automation and documented ops reduce risk as the collection grows on Fly.io.

## What Changes

- **GitHub Action**: deploy to Fly on push to `main` (using `FLY_API_TOKEN` secret).
- **Custom domain runbook** in README: Fly certs, DNS, `AUTH_URL`, Google OAuth redirect updates.
- **Backup runbook**: recommended frequency, volume snapshots, restore pointer to `backup-import` change.
- Optional: Fly **scheduled machine** or documented cron for export — only if simple; otherwise document manual process.

## Capabilities

### New Capabilities

- `deployment`: CI/CD and production operations documentation (Fly.io).

### Modified Capabilities

- `data-export`: Clarify relationship to operational backup practices (docs only unless scheduled export added).

## Impact

- `.github/workflows/deploy.yml` (new)
- `README.md` — ops sections
- Fly app secrets documentation (no code secrets)

## Non-Goals

- Migrating off Fly/SQLite
- Full observability stack (Sentry, etc.) — can be a future change
- Automated scheduled ZIP export to external storage (stretch; document manual first)
