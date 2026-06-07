## Context

The homepage currently shows Featured + filter UI. Paginated catalog results appear only after filter submit (`submitted` state in `home-page.tsx`). Production feedback: new cars are hard to find; visitors expect a browsable catalog without configuring filters first.

Featured strip remains random/cookie-based (recently fixed to top-up new cars). Rather than adding Recent additions or a separate Browse all control — which would push search down the page — we extend **Search** to work with empty filters.

## Goals / Non-Goals

**Goals:**

- Let visitors browse the full catalog (cars or groups) by clicking **Search** with no filters set.
- Preserve filter search as the precision path; keep pagination limits (24/page).
- Keep Featured directly above search; no extra homepage sections.

**Non-Goals:**

- Recent additions section on homepage load
- Separate Browse all button or API flag
- Replacing Featured or changing shuffle semantics
- New filter dimensions or API auth changes
- Infinite scroll (stay paginated)

## Decisions

### 1. Empty-filter search via existing endpoints

**Choice:** `GET /api/cars` and `GET /api/groups` always return paginated results. When no filter query params are supplied, return the full catalog (default sort). No `all=1` flag or separate recent endpoint.

**Rationale:** Single code path; the UI gate (submit before fetch) prevents polluting the homepage on load at scale.

**Alternative:** `all=1` flag — rejected; redundant when pagination already bounds response size and submit is the intent signal.

### 2. Homepage UX layout

```
Hero
Featured (unchanged)
Browse section:
  - Segmented toggle Cars | Packs & Sets (unchanged)
  - Filter card (unchanged)
  - Search button → loads page 1 (filters optional; empty = full catalog)
  - Filter chips when filters set; "Full catalog" badge when none
  - Results grid + pagination
```

**Choice:** No Recent additions block. Search remains the only way to open the catalog grid.

### 3. Modify "results require interaction" spec

**Choice:** Initial load shows Featured + filter UI only. Full catalog grid appears only after **Search** submit (with or without filters).

**Rationale:** Avoids loading the grid on every visit while still allowing one-click full browse.

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| Accidental full-catalog fetch | Only on explicit Search click; not on load |
| Full catalog on large collections | Existing pagination (24/page) |
| New cars not in Featured | Shuffle + cookie top-up unchanged; user can Search for full list |

## Migration Plan

Frontend + API deploy together. No DB migration. Ship to Fly via normal deploy.

## Open Questions

_None._
