## Context

Car photos are square (1:1). Current UI uses `aspect-[4/3]` on `CarCard` and the car detail gallery. Admin photo upload preview already uses `aspect-square`. Thumbnails are generated at max 400×400 with `fit: "inside"`, which preserves aspect ratio but may not fill square UI frames optimally.

## Goals / Non-Goals

**Goals:**

- Car detail gallery: square cells, responsive grid, `object-cover`
- Car cards (featured + search): `aspect-square` image area
- New car photo thumbnails: 400×400 with `fit: "cover"` centered crop

**Non-Goals:**

- Group/pack photo layouts
- Forcing upload validation to reject non-square images (owner may still upload; display handles square frame)
- Batch re-thumbnail of existing photos

## Decisions

### 1. CSS: `aspect-square` + `object-cover`

**Choice:** Replace `aspect-[4/3]` with `aspect-square` on car detail gallery items and `CarCard` image wrapper. Keep `object-cover` so images fill the square frame.

**Rationale:** Matches 1:1 source photos; no letterboxing on square assets.

### 2. Car detail gallery grid

**Choice:** Responsive grid unchanged (`sm:grid-cols-2 lg:grid-cols-3`) but each cell is square.

Optional: on large screens, 3 columns of square images reads well for 1:1 photography.

### 3. Thumbnail generation

**Choice:** Update sharp pipeline to:

```ts
.resize(400, 400, { fit: "cover", position: "centre" })
```

Apply to **all** uploads via `LocalDiskStorageAdapter` for consistency (car and group thumbs become square; group display can still use non-square containers if needed).

**Alternatives:** Car-only thumb path—more complex; single pipeline is simpler.

### 4. Full-size images

**Choice:** Store originals unchanged. Only display containers and thumbnails change.

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| Existing thumbs are non-square until re-upload | Document in README; optional future migration script |
| Group thumbs become square but group UI uses 16:9 | Acceptable; group pages use `object-cover` in their frames |

## Migration Plan

Deploy UI + thumbnail code. New uploads get square thumbs. Existing cars look correct in gallery if sources are 1:1; old thumbs may letterbox in square frames until photos re-uploaded.

## Open Questions

- None
