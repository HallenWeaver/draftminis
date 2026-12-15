---
name: unslop
description: >-
  Turns vibecoded, AI-looking DraftMinis UI into a designed interface with its
  own character. Audits slop, sets a direction from the diecast catalog, then
  fixes spacing, color, icons, copy, type, layout, details, and motion. Use
  when the user asks to unslop, polish, clean up, or redesign a screen so it
  stops looking AI-generated, or when a page shows purple glows, gradient
  washes, gradient text, emoji labels, shouty copy, uppercase tracked labels,
  pulsing chrome, or uneven spacing. Public pages are pt and en.
license: CC-BY-4.0
metadata:
  author: Damir Sokolovsky
  adaptation: DraftMinis / Cursor
  x: https://x.com/heydamir
  site: https://heydamir.design/unslop
---

# Unslop

Adapted for DraftMinis in Cursor from unslop by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), CC BY 4.0. Keep this credit in any copy.

Unslopping fixes the craft and keeps the product. Features, content, and section order stay. Sizes, colors, words, and images become deliberate.

Slop spreads color and effects over the chrome. Craft keeps the chrome quiet and puts the richness in one or two moments of content. For this catalog, that moment is a real miniature photograph, not a generated car.

Work one layer at a time, across the screen you were asked to change.

## What good looks like here

- **Two moments.** The logo lockup (the purple coupe and the chrome wordmark) carries the brand. On the landing it is the supplied `public/brand/draftminis-logo.png`, already transparent around the artwork. Do not re-key that file: the tires and bumper are black on purpose. Real miniature photos carry the catalog. Chrome around them stays black and quiet.
- **The lacquer is the brand.** `#6d28d9` is the car's paint, used on the header stripe, the primary button, and the current selection. It does not wash the page, and it is not a glow.
- **A clear idea.** You can say in one sentence what the visual shows and why it belongs to this speed-shop mark.
- **Text on calm space.** Short, specific, left-aligned when the line is long. One primary action and at most one secondary.
- **Real cars.** Previews use photos already in the collection. Do not generate diecast images, and do not invent makes, counts, or claims.

The sign list is in [signs.md](signs.md).

## DraftMinis constraints

- Public copy lives in `messages/pt.json` and `messages/en.json`. Change both. Admin UI stays English.
- Keep the diecast brand visible on cards and detail pages. Quiet text is fine. A purple pill is not required.
- Color filters match primary `color_key` only. Do not start filtering on the secondary hue.
- DM Sans is the UI face. Space Grotesk is for catalog headings. Saira italic uppercase is only the wordmark (`Draft Minis`). The drawn logo is the landing title. Do not replace that lockup with a quiet text title.
- `#6d28d9` is the button and the header stripe. On dark surfaces, ink is `--primary-ink` (`#c084fc`). Glows and radial washes are not part of the mark. A card may take a lacquer border on hover.
- Do not commit unless the user asks.
- After a public UI change, verify the affected flow in the browser, in pt and en, and in both themes when color or chrome changed.

## Run it

1. **Look at the screen.** Find the components that render it. Open the page in the browser and judge what people see. Screenshot the live page before editing when the change is visual.
2. **Audit.** Walk [signs.md](signs.md). One line per sign, with where it lives.
3. **Decide how much to change.**
   - **Heavy slop.** Many signs across color, type, icons, and copy. Run every pass below.
   - **Light slop.** Mostly designed, a few signs left. Polish only what the audit found. Keep the palette, type, and layout. A missing moment goes in the report as a suggestion unless the user asked you to apply the pass.
   - **No slop.** Say so. Suggest two or three small refinements with exact values. Apply them only if the user agrees.
4. **Set the direction and stop** unless the user already said to apply it. Five lines, from this product, never from a trend:
   - **Product.** What it does and for whom, in one plain sentence.
   - **Character.** Two or three concrete words. Do not use clean, modern, sleek, minimal, or premium.
   - **World.** A black speed shop. The mark is a purple coupe with white streaks and a chrome italic wordmark. Derive from that, not from a quiet cabinet.
   - **Moments.** One or two places that get the color and detail. Name them.
   - **Signature.** One small detail only this product would have.
5. **Fix in passes, in this order.** Finish a pass across the screen before the next. Spacing, color, icons, copy, type, layout, details, motion. When nearly every line changes, plan the passes and then write the screen once, with every pass applied.
6. **Check** against the list at the end of this file and against the audit. Fix anything still on the list. Render again.
7. **Report** the direction and a few lines per pass.

Skip story videos and paid image generation unless the user asks. This project has no image-generation service. An empty slot is not allowed to ship: use a real photo or leave the visual out.

## Passes

Exact values are starting points. Keep a value that is already on the 4px scale and already consistent.

### 1. Spacing

- Margins, padding, gaps, and heights are multiples of 4. A 2px nudge inside a small control is fine.
- Same kind of thing, same size. Space inside a group is smaller than space between groups.
- Icons, labels, and numbers each sit on one line. No stray translate.
- Compact rows about 16 of padding. Cards 16 to 24. Page edges 16 to 32. Section gaps 32 to 64. Landing sections can go to 80.

### 2. Color

- One neutral ramp for background, cards, borders, and text. Three text roles: foreground, muted, and a quieter meta if needed.
- One accent, used rarely: the primary button, or the selected segment.
- `--primary-ink` for accent-colored text and icons. It must clear 4.5:1 on the surface behind it. `#4b006e` fails as text on black.
- No hue gradients, gradient text, colored glows, colored shadows, or radial washes. `.hero-gradient` and `--glow` are slop.
- Borders are hairlines. Hover is a surface step or a stronger neutral border, not a purple edge.
- Dark depth comes from surface steps (`#000` page, `#0a0a0a` card), not from shadows.
- A discount, a count, or a status may use color only when the color means that state. Prefer quiet text when the number already sits next to a price.

### 3. Icons

- Lucide, one size, stroke inherited. Icons take the text color. They do not get their own hue.
- Drop an icon that repeats on every card and adds nothing. A single empty-state icon is fine.
- No emoji in the interface.

### 4. Copy

- Say what this catalog does, with the nouns it already has: miniatures, diecast brand, color, photos, packs, sets.
- No exclamation marks. No hype (supercharge, seamless, unlock, magic). No unverified counts. Footer stats come from `getCollectionStats` and may stay.
- Buttons, labels, and subheads have no trailing period. A paragraph of more than one sentence keeps its periods.
- Short labels. `Search`, not `Search anything...`.
- Write the Portuguese and the English. Do not title-case Portuguese.

### 5. Type

- Keep DM Sans for UI and Space Grotesk for headings.
- Weights 400 and 500. 600 only for a rare figure. No `font-bold` on public headings.
- Hierarchy from size and color.
- Sentence case. No wide-tracked uppercase labels.
- Negative letter-spacing only on a large display title (`text-4xl` and up). Never on small text.
- Figures that sit in a column use `tabular-nums`.

### 6. Layout

- Keep the sections and their order.
- The landing is a full-viewport scene: the drawn logo and the actions, centered over three blurred film rows of real collection thumbnails. The top and bottom rows move left to right. The middle row moves right to left. Pause the rows when the user prefers reduced motion. No tagline, no supporting line, no showcase grid, and no page header. Language and theme sit in the corner. The scene does not scroll. The reels use a small random sample, so the page does not grow with the catalog. Do not print a collection size in the hero. The footer is absent on the landing. Its count on other pages is loaded from the database.
- One primary action and at most one secondary. Affiliates stay the secondary action, and only in `pt`.
- Every public page except the landing has a menu button, the Draft Minis wordmark, the locale switch, and the theme toggle. Page links and social links live in the left overlay.
- Collection search is a modal overlay opened from the top of the page. The filter form is not a section under the featured cars.
- The catalog and admin are tools. Give them a short left-aligned header, not a fake hero.

### 7. Details

- Controls 8 to 10, cards 12 to 16. Not everything is a pill.
- The diecast brand and the group type are quiet text, not a badge on the photograph.
- Hover and focus stay in the palette. Keep a visible focus ring.
- The signature detail appears in the one place the direction named.

### 8. Motion

- No `hover:scale` on cards or photos. No `transition-all`. No looping pulse except a skeleton that is actually loading. The landing film rows are the one continuous motion, and they pause for reduced motion.
- Transition color, background, border, or opacity. One ease, short duration.
- A press may scale down by a hair. A card may not grow.

## Checklist

- [ ] Direction is written and the passes follow it
- [ ] Spacing is on the 4px scale and equal things match
- [ ] One neutral ramp, three text roles, one accent, ink contrast at least 4.5:1
- [ ] No hue gradients, gradient text, glows, or color blobs
- [ ] No emoji. One icon set
- [ ] Public headings are weight 400 to 500. No uppercase tracked labels
- [ ] Both locales updated when copy changed
- [ ] No exclamation marks, no invented claims, brand still visible
- [ ] Hero visual is a real photo or there is no visual. No generated miniature
- [ ] No card zoom, no glow, no glass header. A lacquer border on hover is the brand.
- [ ] Swapping the product name for another catalog would not leave the screen unchanged
