## 1. Design tokens and typography

- [x] 1.1 Add `--radius` and hover/glow tokens to `globals.css`; apply font via `next/font` in root layout
- [x] 1.2 Extend `cn()` utility usage pattern for variant class merging

## 2. UI primitives

- [x] 2.1 Create `Button` (primary, secondary, ghost, link + sizes)
- [x] 2.2 Create `Input`, `Select`, `Textarea` with focus rings and theme support
- [x] 2.3 Create `Badge`, `Card`, `Skeleton` components

## 3. Chrome (header/footer)

- [x] 3.1 Upgrade `Header`: sticky, backdrop-blur, lucide social icons, responsive labels
- [x] 3.2 Upgrade `Footer`: tagline, divider, improved spacing

## 4. Public homepage

- [x] 4.1 Add hero section (site name + tagline) on homepage
- [x] 4.2 Refine featured strip (horizontal scroll mobile, grid desktop, styled shuffle)
- [x] 4.3 Refactor filter form into `Card` with primitives; segmented browse toggle
- [x] 4.4 Add active filter chips + Clear all; skeleton loading for featured/results
- [x] 4.5 Improve empty states (before search vs no results)

## 5. Cards and detail pages

- [x] 5.1 Polish `CarCard` and `GroupCard` (badge, hover, photo placeholder)
- [x] 5.2 Redesign car detail page (gallery + metadata card layout)
- [x] 5.3 Redesign group detail page to match car detail patterns

## 6. Admin polish

- [x] 6.1 Restyle login page with centered `Card`
- [x] 6.2 Update admin dashboard stat cards and nav
- [x] 6.3 Refactor admin forms (`AdminCarForm`, `AdminGroupForm`) to use UI primitives
- [x] 6.4 Restyle admin car/group list tables

## 7. Verification

- [x] 7.1 Verify dark and light themes across public + admin key pages
- [x] 7.2 Run `npm run build` and `openspec validate upgrade-ui-polish`
