## Why

Admin workflows are already used from mobile (add car + upload photo in production). Forms and dashboard were designed desktop-first; gaps like missing-photo indicators and re-processing rotated legacy uploads would reduce friction for day-to-day collection management.

## What Changes

- **Mobile admin pass**: larger tap targets, sticky save on long forms, improved photo upload control on small screens.
- **Dashboard enhancements**: recent edits list; cars missing photos; quick counts.
- **Re-process photo** admin action: re-run EXIF orientation on existing storage keys (fixes pre-fix uploads without manual delete/re-upload).
- Optional: link from admin car row to public detail page.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `car-management`: Admin dashboard and forms; photo re-process behavior.
- `photo-storage`: EXIF re-orientation as an explicit admin operation on existing files.

## Impact

- `src/app/admin/page.tsx`, admin car/group edit pages
- `src/components/admin-*` forms and photo upload
- New API e.g. `POST /api/cars/[id]/photos/[photoId]/reprocess`
- `src/lib/storage/local-disk.ts` — shared orient helper

## Non-Goals

- New CRUD fields or bulk edit
- Native app or PWA install flow
- Multi-admin roles
