## Context

Admin is used on mobile in production (add car, upload photos). Navigation wraps awkwardly, long forms require scrolling to save, photo upload control is small, and legacy photos uploaded before EXIF fix may still appear rotated. Dashboard shows counts only — no actionable gaps (missing photos, recent edits).

Stack: Next.js admin under `/admin`, Auth.js, existing `AdminPhotoUpload`, `LocalDiskStorageAdapter` with `sharp().rotate()` on new uploads.

## Goals / Non-Goals

**Goals:**

- Mobile-friendly admin nav, forms, and photo upload
- Dashboard surfaces **recent edits** and **cars missing photos** with links to fix
- Admin action to **re-process** existing photo orientation (EXIF) in place
- Optional **View public** link from admin car edit/list

**Non-Goals:**

- New CRUD fields, bulk edit, PWA, multi-admin roles
- Re-process all photos batch job (single-photo action only in v1)

## Decisions

### 1. Mobile admin navigation

**Choice:** On viewports below `md`, collapse admin nav into a horizontal scroll strip with larger tap targets (`min-h-11`, `px-4`). Hide redundant "Add car" / "Add group" from nav on mobile (reachable from list pages + dashboard cards).

**Rationale:** Minimal JS; works with existing link-based nav. Full hamburger menu deferred.

**Alternative:** Bottom tab bar — rejected; more layout churn.

### 2. Sticky save on long forms

**Choice:** `AdminFormActions` wrapper — sticky footer bar on car/group edit and new pages with primary Save button visible while scrolling.

**Rationale:** Primary mobile pain on edit car page (metadata + photos).

### 3. Photo upload mobile UX

**Choice:** Full-width upload button (`min-h-11`), `accept="image/*"`, optional `capture="environment"` on file input for camera on mobile. Re-process button per photo in grid.

**Rationale:** Matches how users add cars from phone.

### 4. Dashboard sections

**Choice:** Two new dashboard cards/sections:

- **Recently updated** — 8 cars by `updated_at` desc with Edit links
- **Missing photos** — cars with zero photo records (limit 12), with Edit links

**Rationale:** Actionable without new API routes; server component queries on dashboard.

### 5. Photo re-process

**Choice:** `POST /api/cars/[id]/photos/[photoId]/reprocess` (and mirror for groups). Reads main file via adapter, runs `sharp(buffer).rotate()`, overwrites main + regenerates thumbnail, same keys.

**Rationale:** Fixes pre-fix uploads without delete/re-upload. Shared helper in `local-disk.ts`.

**Alternative:** Bulk reprocess script — out of scope for v1 UI.

### 6. View public link

**Choice:** "View on site" link on admin car edit page header and cars list row (opens `/cars/[id]` in new tab).

**Rationale:** Quick verify after edit; low cost.

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| Re-process corrupts intentionally rotated image | Single-photo action with confirm; only applies EXIF auto-orient |
| Dashboard queries slow at scale | Limits (8/12); collection ≤10k design target |
| Sticky bar overlaps content | Padding-bottom on form container |

## Migration Plan

Deploy API + UI together. No schema migration. Re-process is opt-in per photo.

## Open Questions

_None._
