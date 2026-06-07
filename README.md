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

## Deployment (later)

Designed for Vercel + Turso + object storage. See `openspec/changes/draftminis-collection-site/design.md` for the migration plan.
