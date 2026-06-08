## 1. Site URL and branding assets

- [x] 1.1 Add `getSiteUrl()` helper to `src/lib/site-config.ts` (from `AUTH_URL`)
- [x] 1.2 Add `src/app/icon.svg` favicon matching purple accent identity
- [x] 1.3 Extend root `layout.tsx` metadata with default Open Graph and Twitter tags

## 2. Share metadata on detail pages

- [x] 2.1 Enrich `generateMetadata` on car detail with description, `openGraph`, and `twitter` (absolute image URL)
- [x] 2.2 Enrich `generateMetadata` on group detail with description, `openGraph`, and `twitter`

## 3. Photo lightbox

- [x] 3.1 Create `PhotoLightbox` client component (open, close, prev/next, Escape, scroll lock)
- [x] 3.2 Integrate lightbox into car detail gallery
- [x] 3.3 Integrate lightbox into group detail gallery

## 4. Collection stats

- [x] 4.1 Add server-side stats query (car count, distinct diecast brands)
- [x] 4.2 Display stats in footer via server component

## 5. Verification

- [x] 5.1 Manual test: lightbox on mobile and desktop for car with multiple photos
- [x] 5.2 Manual test: view page source / share debugger for OG tags on car detail
- [x] 5.3 Run `npm run build` and `openspec validate public-share-polish`
