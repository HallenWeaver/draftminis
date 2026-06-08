## 1. GitHub Actions deploy

- [x] 1.1 Add `.github/workflows/deploy.yml` — deploy on push to `main` via `flyctl deploy --remote-only`
- [x] 1.2 Document `FLY_API_TOKEN` creation and GitHub secret setup in README

## 2. Custom domain runbook

- [x] 2.1 Expand README custom domain section: certs, DNS records, `AUTH_URL`, Google OAuth redirect, verification

## 3. Backup & restore runbook

- [x] 3.1 Add README backup runbook: recommended frequency, Download backup ZIP, volume snapshots
- [x] 3.2 Document restore via admin Import backup (full replace) and pre-import export warning

## 4. Verification

- [x] 4.1 Validate workflow YAML syntax (action references, env vars)
- [x] 4.2 Run `openspec validate ops-automation`
- [x] 4.3 Manual: confirm README steps are complete and consistent with live Fly app (`draftminis`)
