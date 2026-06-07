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

## Backup

In the admin dashboard, use **Download backup** to export a ZIP with `export.json` and all images.

## Deploy to Fly.io

The app runs as a single Fly Machine with a persistent volume (SQLite + uploads). Use a **US region** (default `ewr`) for lower cost.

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

5. **Deploy**:

   ```bash
   fly deploy
   ```

6. **Seed body types** (once, after first deploy):

   ```bash
   fly ssh console -C "npm run db:seed"
   ```

### Custom domain

```bash
fly certs add yourdomain.com
```

Then point DNS at Fly and update `AUTH_URL` + Google OAuth redirect to match.

### Notes

- Keep **one machine** running (`min_machines_running = 1`) — SQLite does not support multiple writers.
- Backups: use **Download backup** in the admin dashboard, or snapshot the Fly volume.
- Estimated cost: ~$5–8 USD/month (1 shared CPU, 1 GB RAM, 10 GB volume; `ewr` region).
