## Why

The homepage hides the catalog until visitors submit filters, and new cars only surface in Featured (with cookie logic). After adding cars on mobile, users expect to see them immediately — this mismatch caused the first production confusion. Improving discoverability costs little and makes the site feel like a real collection, not an empty shell.

## What Changes

- Allow **Search with no filters** to browse the full paginated catalog (cars or groups), keeping search as the single entry point.
- Keep the homepage clean on initial load: no results grid until the visitor clicks **Search**.
- Keep Featured strip behavior (random + cookie + shuffle); search stays directly below Featured without extra sections pushing it down.

## Capabilities

### New Capabilities

_None — extends existing public browse behavior._

### Modified Capabilities

- `public-browse`: Homepage browse interaction — empty-filter search returns paginated full catalog after explicit submit; no automatic results on load.

## Impact

- `src/components/home-page.tsx` — search submit works with empty filters; full-catalog badge and pagination
- `GET /api/cars` and `GET /api/groups` — return paginated results without requiring filter params
- `openspec/specs/public-browse/spec.md` — requirement updates after archive

## Non-Goals

- Recent additions section (would push search too far down the page)
- Separate Browse all button or `all=1` query flag
- Changing featured random/cookie algorithm beyond current top-up fix
- Search/filter AND logic changes
- Admin or API auth changes
