# DraftMinis Collection

A local-first web catalog for your diecast collection. Public visitors can browse and search cars and collection groups (packs, bundles, theme sets). You manage everything through a Google-authenticated admin area.

## Prerequisites

- Node.js 20.19+
- npm

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Environment variables**

   Copy `.env.example` to `.env.local` and fill in:

   ```bash
   cp .env.example .env.local
   ```

   | Variable | Description |
   |----------|-------------|
   | `AUTH_SECRET` | Generate with `openssl rand -base64 32` |
   | `AUTH_URL` | `http://localhost:3000` |
   | `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | From [Google Cloud Console](https://console.cloud.google.com/) |
   | `ADMIN_EMAIL` | Your Google account email (only allowlisted admin) |

3. **Google OAuth redirect URI**

   In Google Cloud Console → APIs & Services → Credentials → your OAuth client, add:

   ```
   http://localhost:3000/api/auth/callback/google
   ```

4. **Database**

   ```bash
   npm run db:migrate
   npm run db:seed
   ```

5. **Run locally**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000). Admin: [http://localhost:3000/admin](http://localhost:3000/admin).

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run db:migrate` | Create/update SQLite schema |
| `npm run db:seed` | Seed body types |

## Data

- SQLite database: `data/draftminis.db`
- Uploaded images: `storage/uploads/`

## Deploy to Fly.io

The app runs as a single Fly Machine with a persistent volume (SQLite + uploads). Production app: **`draftminis`** at [https://draftminis.fly.dev](https://draftminis.fly.dev). Use a **US region** (default `ewr`) for lower cost.

### Prerequisites

- [Fly CLI](https://fly.io/docs/flyctl/install/): `brew install flyctl`
- Fly account: `fly auth login`

### First-time setup

1. **Create the app** (pick a unique name if `draftminis` is taken):

   ```bash
   fly apps create draftminis
   ```

2. **Create a volume** (10 GB is plenty to start):

   ```bash
   fly volumes create draftminis_data --region ewr --size 10
   ```

3. **Set secrets** (production values — generate a new `AUTH_SECRET`):

   ```bash
   fly secrets set \
     AUTH_SECRET="your-production-secret" \
     AUTH_URL="https://draftminis.fly.dev" \
     AUTH_GOOGLE_ID="..." \
     AUTH_GOOGLE_SECRET="..." \
     ADMIN_EMAIL="you@gmail.com"
   ```

   Optional site overrides:

   ```bash
   fly secrets set SITE_NAME="DraftMinis" SITE_TAGLINE="Diecast collection"
   ```

4. **Google OAuth** — add this redirect URI in Google Cloud Console:

   ```
   https://draftminis.fly.dev/api/auth/callback/google
   ```

   (Replace with your custom domain if you add one later.)

5. **Deploy** (manual, or use continuous deployment below):

   ```bash
   fly deploy
   ```

6. **Seed body types** (once, after first deploy):

   ```bash
   fly ssh console -C "npm run db:seed"
   ```

### Continuous deployment

Pushes to the `main` branch deploy automatically via GitHub Actions (`.github/workflows/deploy.yml`).

**One-time setup:**

1. Create a Fly deploy token scoped to the app:

   ```bash
   fly tokens create deploy -x 999999h
   ```

2. In GitHub → **Settings** → **Secrets and variables** → **Actions**, add repository secret:

   | Name | Value |
   |------|-------|
   | `FLY_API_TOKEN` | Token from step 1 |

3. Merge to `main` — the workflow runs `flyctl deploy --remote-only` using the app defined in `fly.toml`.

**Verify a deploy:** open the **Actions** tab on GitHub, or check the app after push:

```bash
fly status
curl -sI https://draftminis.fly.dev | head -1
```

**Manual deploy** (if CI is disabled or you need a hotfix without pushing):

```bash
fly deploy
```

**Token rotation:** create a new deploy token, update the GitHub secret, then revoke the old token in the [Fly dashboard](https://fly.io/dashboard).

### Custom domain

1. **Add the certificate** on Fly:

   ```bash
   fly certs add yourdomain.com
   fly certs add www.yourdomain.com   # optional
   ```

2. **Configure DNS** at your registrar. Fly prints the required records after `fly certs add`. Typical options:

   - **A/AAAA records** — point `@` (and `www` if used) to the IPs shown by `fly certs show yourdomain.com`
   - **CNAME** — some registrars allow `CNAME` on `@` to `<app>.fly.dev`; follow Fly’s output for your app

3. **Wait for issuance** (often a few minutes, up to an hour):

   ```bash
   fly certs show yourdomain.com
   ```

   Status should show **Ready** when DNS is correct.

4. **Update app secrets** so Auth.js uses the new URL:

   ```bash
   fly secrets set AUTH_URL="https://yourdomain.com"
   ```

5. **Update Google OAuth** — in Google Cloud Console → Credentials → your OAuth client, add the production redirect URI:

   ```
   https://yourdomain.com/api/auth/callback/google
   ```

   Remove or keep the old `*.fly.dev` URI if you still want fallback access.

6. **Redeploy** (or wait for the next push to `main`) so the machine picks up the new `AUTH_URL`.

7. **Verify** — sign in at `https://yourdomain.com/admin` and confirm public pages load over HTTPS.

### Backup & restore

The app does **not** run scheduled backups automatically. Use these operational practices:

**Recommended frequency**

- **Before major changes** — bulk imports, large photo uploads, or schema-affecting deploys
- **Monthly minimum** — even if the collection is stable
- **After adding many cars** — export so you have a restorable checkpoint

**Logical backup (recommended)**

1. Sign in to [admin](https://draftminis.fly.dev/admin)
2. On the dashboard, click **Download backup**
3. Store the ZIP somewhere safe (local disk, cloud drive)

The ZIP contains `export.json` (schema version 1) and an `images/` folder — the same format used for restore.

**Volume snapshot (optional, block-level)**

For a point-in-time copy of the entire `/data` volume (SQLite + uploads):

```bash
fly volumes list
fly volumes snapshots create <volume_id>
fly volumes snapshots list <volume_id>
```

Volume snapshots are useful for disaster recovery on Fly but are **not** a substitute for a ZIP export you can inspect and import elsewhere. Prefer **Download backup** for restorable, portable backups.

**Restore from ZIP (full replace)**

Import **replaces the entire collection** on the target environment.

1. **Export production first** if restoring to the live site — you cannot undo an import
2. Sign in to admin on the target environment
3. Click **Import backup**, choose the ZIP, and confirm the replace warning
4. Wait for the success message, then spot-check cars and photos

To clone production locally: import the production ZIP into a local dev instance (after `db:migrate`).

### Notes

- Keep **one machine** running (`min_machines_running = 1` in `fly.toml`) — SQLite does not support multiple writers.
- Estimated cost: ~$5–8 USD/month (1 shared CPU, 1 GB RAM, 10 GB volume; `ewr` region).
