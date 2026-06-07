## Why

The DraftMinis site works but reads as a functional prototype: system fonts, unstyled native form controls, flat layouts, and minimal visual hierarchy. A polish pass will make the collection feel like a intentional **showcase**—aligned with the DraftMinis brand (dark-first, purple accent)—without changing catalog behavior or APIs.

## What Changes

- **Design system layer**: shared UI primitives (Button, Input, Select, Badge, Card, Skeleton) wired to existing CSS tokens; distinctive typography.
- **Public homepage**: hero/tagline area, refined featured strip, cleaner browse-mode toggle, filter panel with active-filter chips, improved empty/loading states.
- **Cards & detail pages**: richer car/group cards (badges, hover polish), car detail layout with prominent gallery + structured metadata panel.
- **Chrome**: refined header/footer (subtle backdrop, spacing, social affordances).
- **Admin UI**: consistent form controls and table styling matching the public design system (no new admin features).
- **Responsive & a11y pass**: touch-friendly targets, focus rings, readable contrast preserved.

## Capabilities

### New Capabilities

- `ui-primitives`: Reusable styled components and typography tokens used across public and admin UI.

### Modified Capabilities

- `site-branding`: Typography, refined visual tokens, header/footer presentation (brand identity preserved).
- `public-browse`: Homepage layout, cards, detail pages, loading/empty states (behavior unchanged).
- `car-management`: Admin UI visual polish (forms, tables, login, dashboard)—no new CRUD behavior.

### Non-Goals

- New search fields, API changes, or auth changes
- Heavy animation libraries or page transitions
- Custom domain / deployment
- Replacing photo storage or gallery aspect ratios (1:1 stays)

## Impact

- `src/app/globals.css` — tokens, fonts, base styles
- `src/components/ui/*` — new primitives
- Refactors: `header`, `footer`, `home-page`, `car-card`, `group-card`, detail pages, admin forms/tables
- Optional: `next/font` for webfont loading
- No database or API route changes
