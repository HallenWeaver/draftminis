## Why

Car photos in the DraftMinis collection are captured at **1:1 (square)** aspect ratio. The site currently displays car images in **4:3** containers on detail galleries and browse cards, which crops or letterboxes square photos incorrectly and does not match how the collection is photographed.

## What Changes

- Display **car** photos in **1:1 (square)** aspect ratio on the public car detail gallery.
- Display **car** thumbnails in **1:1** on browse cards (featured strip, search results) for visual consistency.
- Generate **square thumbnails** (400×400, cover fit) for newly uploaded car photos so grid performance matches display intent.
- Use `object-cover` within square frames so square source images fill the frame without distortion.

## Capabilities

### New Capabilities

_(none)_

### Modified Capabilities

- `photo-storage`: Square thumbnail generation for car photo uploads.
- `public-browse`: Square aspect ratio for car detail gallery and car card image containers.

### Out of scope

- Collection **group** detail photos and group cards (may remain 4:3 / video until specified otherwise).
- Re-processing existing thumbnails in storage (new uploads only; full-size originals unchanged).

## Impact

- `src/app/cars/[id]/page.tsx` — gallery grid aspect ratio
- `src/components/car-card.tsx` — card image container
- `src/lib/storage/local-disk.ts` — thumbnail resize for car uploads (or all uploads if simpler)
- No database schema changes
