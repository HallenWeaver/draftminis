## Why

The catalog is live and shareable, but car detail pages lack polish for **sharing** (no rich link previews) and **browsing photos** (no lightbox on mobile). Small public-site improvements increase the “showcase” feel without changing catalog logic.

## What Changes

- **Photo lightbox** on car detail (and optionally group detail): tap to enlarge, swipe/close on mobile.
- **Open Graph / Twitter meta** per car and group detail pages (title, description, primary photo).
- **Collection stats** (optional): public-facing counts — total cars, brands, newest addition — in footer or a compact homepage block.
- Favicon and basic `metadata` polish for the root layout.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `public-browse`: Detail page gallery interaction; optional stats surfacing.
- `site-branding`: Social/SEO metadata for shareable pages.

## Impact

- `src/app/cars/[id]/page.tsx`, `src/app/groups/[id]/page.tsx` — metadata + lightbox client component
- `src/app/layout.tsx` — default OG, favicon
- Possibly new `src/components/photo-lightbox.tsx`

## Non-Goals

- Public user accounts or comments
- External share buttons with tracking
- PDF/print catalog export (separate idea)
