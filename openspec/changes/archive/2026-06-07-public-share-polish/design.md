## Context

DraftMinis public pages are functional after UI polish and catalog UX work. Car and group detail pages show square photo grids but images are not tappable for full-screen view. Share previews (iMessage, Discord, social) show generic site title/description because `generateMetadata` only sets `title`. Footer shows brand/social links but not collection scale.

Constraints: Next.js App Router, server components for detail pages, photos served via `/api/files/[key]`, deployed at `AUTH_URL` on Fly.io.

## Goals / Non-Goals

**Goals:**

- Photo lightbox on car and group detail galleries (tap/click to enlarge, navigate, dismiss)
- Open Graph and Twitter Card metadata on car/group detail pages using primary photo
- Default site OG metadata and favicon in root layout
- Public collection stats in footer (car count, diecast brand count)

**Non-Goals:**

- Share buttons with analytics
- Public accounts or comments
- Dynamic OG image generation (use existing photo URLs)
- Homepage stats block (footer only for v1)

## Decisions

### 1. Lightbox component

**Choice:** Client component `PhotoLightbox` — grid of clickable thumbnails opens a fixed overlay with current image, prev/next, close (button + Escape), body scroll lock. No new dependency.

**Rationale:** Small scope; avoids bundle weight of photoswipe/lightgallery. Touch-friendly targets on mobile.

**Alternative:** Third-party lightbox — rejected for dependency and styling integration cost.

### 2. Open Graph images

**Choice:** `generateMetadata` on car/group pages sets `openGraph` and `twitter` with absolute image URL built from `AUTH_URL` + photo path (primary/first photo by `sort_order`).

**Rationale:** Crawlers require absolute URLs; existing file API already serves images.

**Alternative:** `next/og` dynamic OG images — rejected; real car photo is better for sharing.

### 3. Site URL helper

**Choice:** `getSiteUrl()` in `src/lib/site-config.ts` reads `AUTH_URL` (fallback `http://localhost:3000` in dev).

**Rationale:** Single source for metadata and OG URLs; already used for Auth.js.

### 4. Collection stats

**Choice:** Server-side query in `Footer` (or small `CollectionStats` server component): `COUNT(cars)`, `COUNT(DISTINCT diecast_brand)`. Cached with `revalidate = 3600` on footer or dedicated route.

**Rationale:** Footer is on every page; stats reinforce “showcase” without homepage clutter.

**Alternative:** `GET /api/stats` — rejected; server component is simpler for static-ish counts.

### 5. Favicon

**Choice:** Add `src/app/icon.svg` (purple “D” or diecast-inspired mark matching `#4B006E` accent).

**Rationale:** Next.js App Router convention; no binary asset management needed.

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| OG crawlers can't reach `/api/files` | Ensure files route is public; use absolute AUTH_URL |
| Large images in OG | Use primary photo as-is; acceptable for personal site |
| Stats query on every page | Simple counts; optional revalidate cache |
| Lightbox a11y | Focus trap, Escape, aria labels on controls |

## Migration Plan

Frontend-only deploy. Set `AUTH_URL` correctly on Fly for production OG URLs. No DB migration.

## Open Questions

_None._
