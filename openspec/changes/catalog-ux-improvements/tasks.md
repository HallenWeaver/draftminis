## 1. API — empty-filter pagination

- [x] 1.1 Remove empty-filter gate on `GET /api/cars`; return paginated full catalog when no filter params
- [x] 1.2 Remove empty-filter gate on `GET /api/groups`; same behavior
- [x] 1.3 Ensure existing filter + pagination behavior unchanged when filters are supplied

## 2. Homepage UI

- [x] 2.1 Search submit works with empty filters (no `all=1` or separate browse mode)
- [x] 2.2 Show "Full catalog" badge when results are from empty-filter search; filter chips when filters set
- [x] 2.3 Keep Featured only above search; remove Recent additions and Browse all if present
- [x] 2.4 Update BrowsePrompt to describe Search for full catalog or filtered browse

## 3. Verification

- [x] 3.1 Manual test: Search with no filters shows paginated full catalog
- [x] 3.2 Manual test: Search with filters still narrows results
- [x] 3.3 Manual test: Initial load shows no results grid
- [x] 3.4 Run `npm run build` and `openspec validate catalog-ux-improvements`
