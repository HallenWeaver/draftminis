## 1. Thumbnail pipeline

- [x] 1.1 Update `LocalDiskStorageAdapter` thumbnail generation to 400×400 `fit: "cover"` (square crop)

## 2. Public car UI

- [x] 2.1 Change car detail gallery cells from `aspect-[4/3]` to `aspect-square` with `object-cover`
- [x] 2.2 Change `CarCard` image container from `aspect-[4/3]` to `aspect-square` with `object-cover`

## 3. Verification

- [x] 3.1 Run `npm run build`
- [x] 3.2 Run `openspec validate square-car-photo-gallery`
- [x] 3.3 Visually confirm car detail gallery and cards show square frames (re-upload one photo to test new thumbnail if needed)
