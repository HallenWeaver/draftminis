# Signs of slop

Note each sign you find and where it lives. Each line pairs the sign with its fix.

## Surfaces and color

- Purple washes, `.hero-gradient`, `--glow`, or a violet glow on cards → flat neutral surface. Accent only on the primary action or the selection
- Gradient text, or a gradient wordmark → solid foreground
- Colored glow, colored shadow, or `hover:border-primary` → hairline, then a neutral border on hover
- Radial blobs behind a hero → remove
- `#4b006e` used as text or an icon on a dark surface → `--primary-ink`
- Every card, link, and badge in the accent → one accent moment per screen

## Type

- `font-bold` or weight 700 to 900 on a public heading → `font-medium`
- Uppercase labels with wide tracking → sentence case
- `letter-spacing: -0.02em` on every heading, including small ones → none, except a display title at `text-4xl` and up
- Italic used for emphasis → color or weight

## Icons and decoration

- Emoji as icons, status, or label decoration → a Lucide icon or nothing
- Icons in several sizes and colors → one size, the text color
- A sparkle or star on a badge → remove

## Spacing

- Arbitrary values such as `mt-[13px]` or `py-[11px]` → a 4px step
- Sibling cards with different padding → one padding
- A section with a large empty band and a cramped block under it → even rhythm

## Copy

- A headline that would fit any product if you swapped the name → name the catalog, the miniatures, or the photos
- Exclamation marks, hype words, or a greeting headline → a plain statement
- A count that is not loaded from the database → remove it
- A trailing period on a button or label → none

## Components

- A pill on every card (brand, group type, platform) → quiet text in the meta line
- `New`, `Beta`, or `PRO` badges → remove
- A purple discount chip when the price already shows the comparison → quiet text, or the price alone
- Equal glowing cards in a row → one photo size, a hairline, no glow
- Glass header (`backdrop-blur`, translucent bar) → solid `bg-background`

## Heroes

- Centered name, tagline, and buttons on a glow, with no cars → split layout, real photos from the collection
- More than two actions in the hero → one primary, one secondary
- A generated or stock car standing in for the collection → a photo already stored for that car, or no image

## Motion

- `group-hover:scale-105` on a photo → static crop
- `animate-pulse` or `animate-ping` on chrome that is not loading → static
- `transition-all`, bouncy springs, or cards that lift on hover → color or border only

## Template look

A screen can be free of the signs above and still belong to any product. After the passes, check:

- The headline uses this catalog's nouns
- The bright element is a miniature from this collection
- The signature detail would not make sense on a different product

---

Part of unslop by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), CC BY 4.0. Adapted for DraftMinis. Keep this credit in copies and adaptations.
