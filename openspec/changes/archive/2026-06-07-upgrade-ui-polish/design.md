## Context

Current stack: Next.js App Router, Tailwind v4, CSS variables for theming, no component library. UI is hand-rolled with native `<select>`/`<input>` and minimal styling. Brand tokens exist (`#4B006E` primary, dark default) but are underused visually.

## Goals / Non-Goals

**Goals:**

- Cohesive **catalog/showcase** feel while keeping DraftMinis dark + purple identity
- Shared primitives to avoid one-off class strings
- Better **visual hierarchy** on homepage (hero → featured → search)
- **Polished cards** and detail pages that put photos first
- **Admin** that feels part of the same product
- Skeleton loaders and friendly empty states

**Non-Goals:**

- Feature changes (search logic, auth, data model)
- shadcn/ui full CLI install if a lighter custom layer suffices
- Image lightbox modal (optional stretch—can use larger gallery grid instead for v1)

## Decisions

### 1. Typography

**Choice:** Load **DM Sans** (body) + **DM Mono** or **Space Grotesk** (headings) via `next/font/google`.

**Rationale:** Distinctive but readable; fits a modern collection catalog. Avoid generic Inter/system-ui-only look.

**Fallback:** system-ui stack unchanged if font load fails.

### 2. UI primitives (lightweight, not full shadcn)

**Choice:** Add `src/components/ui/` with small wrappers:

| Component | Purpose |
|-----------|---------|
| `Button` | primary, secondary, ghost, link variants |
| `Input`, `Select`, `Textarea` | consistent borders, focus ring, dark/light |
| `Badge` | group type, diecast brand, metadata chips |
| `Card` | elevated surface with optional header |
| `Skeleton` | loading placeholders |

**Rationale:** Matches existing token approach; avoids heavy dependency tree.

### 3. Refined tokens (globals.css)

Add without breaking brand:

- `--radius` (e.g. `0.5rem`) for consistent rounding
- Subtle `--card-hover` border/glow using primary at low opacity
- Optional very subtle gradient on hero background (`radial purple at 5% opacity`)

Keep `#4B006E` primary; dark bg `#000` / card `#0a0a0a`.

### 4. Homepage layout

```
┌─────────────────────────────────────────┐
│ Header (sticky, backdrop-blur)        │
├─────────────────────────────────────────┤
│ Hero: DraftMinis + tagline + social cue │
├─────────────────────────────────────────┤
│ Featured: horizontal scroll OR 2-row    │
│ grid with larger first card (optional)  │
├─────────────────────────────────────────┤
│ Browse: segmented control (Cars | Sets) │
│ Filter card (grouped fields)            │
│ Active filter chips + Clear all         │
├─────────────────────────────────────────┤
│ Results grid / empty / skeleton         │
└─────────────────────────────────────────┘
```

- **Featured:** horizontal scroll on mobile (`snap-x`), grid on desktop; shuffle as ghost button with icon
- **Filters:** wrap in `Card`; use `Select`/`Input` primitives
- **Active filters:** removable chips above results when search submitted
- **Empty state:** icon + short copy when no filters applied vs no results

### 5. Car & group cards

- Slightly larger radius, shadow on hover, primary border glow
- `Badge` for diecast brand (card footer) and group type on group cards
- Image placeholder: muted pattern or icon instead of plain "No photo"
- Subtitle metadata as smaller chips or dot-separated line (keep current info)

### 6. Detail pages

**Car detail:**

- Two-column on `lg+`: gallery left (square grid), metadata `Card` right sticky
- Metadata as labeled rows inside card; group links as badges
- Back link as ghost button with chevron

**Group detail:** same pattern—hero metadata card + member car grid

### 7. Header & footer

- Header: `sticky top-0 z-50`, `backdrop-blur`, subtle border
- Social links: icon + label on desktop, icons only on mobile (lucide)
- Footer: slightly richer—tagline repeat, divider, social row

### 8. Admin polish

- Reuse `Button`, `Input`, `Select`, `Card` in admin forms
- Tables: zebra optional, hover row, rounded container
- Dashboard stat cards with subtle primary accent border
- Login page: centered card layout

### 9. Loading states

- Featured + search results: `Skeleton` card grid while fetching
- Disable double-submit on search button during load

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| Scope creep into new features | Strict visual-only diff; no API edits |
| Font FOUT | `next/font` with display swap |
| Over-styling hurts photo focus | Photos remain largest visual element; chrome stays dark/minimal |

## Migration Plan

Pure frontend deploy. No DB migration. Ship incrementally via tasks (tokens → primitives → public → admin).

## Open Questions

- None blocking—hero can use existing `SITE_TAGLINE` from config
