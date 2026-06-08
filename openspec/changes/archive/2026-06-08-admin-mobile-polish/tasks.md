## 1. Storage helper

- [x] 1.1 Extract shared orient + thumbnail logic in `local-disk.ts`
- [x] 1.2 Add `reprocessPhoto(storageKey, thumbnailKey)` on storage adapter

## 2. Re-process API

- [x] 2.1 Add `POST /api/cars/[id]/photos/[photoId]/reprocess` (admin auth)
- [x] 2.2 Add `POST /api/groups/[id]/photos/[photoId]/reprocess` (admin auth)

## 3. Dashboard

- [x] 3.1 Query recently updated cars and cars missing photos
- [x] 3.2 Add dashboard sections with edit links

## 4. Mobile admin UX

- [x] 4.1 Improve admin nav for mobile (scroll strip, larger tap targets, trim redundant links on small screens)
- [x] 4.2 Add sticky save bar to car and group forms
- [x] 4.3 Improve photo upload control (full-width, mobile-friendly) + re-process button per photo

## 5. Admin car polish

- [x] 5.1 Add "View on site" link on car edit page and cars list
- [x] 5.2 Ensure cars list search remains usable on mobile

## 6. Verification

- [x] 6.1 Manual test: add/edit car on mobile viewport; sticky save works
- [x] 6.2 Manual test: re-process fixes a legacy rotated photo
- [x] 6.3 Manual test: dashboard missing-photos and recent sections
- [x] 6.4 Run `npm run build` and `openspec validate admin-mobile-polish`
