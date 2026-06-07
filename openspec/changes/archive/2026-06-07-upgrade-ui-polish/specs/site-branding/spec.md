## MODIFIED Requirements

### Requirement: Dark theme is the default visual identity

The system SHALL use a **dark theme by default** with black as the primary background/surface color, white for primary text and contrast, and purple `#4B006E` as the accent color (links, focus rings, primary buttons, active states, and key highlights). The aesthetic SHOULD complement the owner's black-and-white social presence while adding purple as personal flair. The site SHALL use distinctive web typography (loaded via `next/font`) for headings and body text rather than system-ui alone.

#### Scenario: First visit without theme preference

- **WHEN** a visitor loads the site for the first time without a stored theme preference
- **THEN** the UI renders in dark mode with black backgrounds, white text, purple accents, and branded typography

#### Scenario: Accent color applied to interactive elements

- **WHEN** a visitor focuses a filter control or hovers a primary action button
- **THEN** the accent styling uses purple `#4B006E` (or an accessible tint/shade derived from it for hover states)

## ADDED Requirements

### Requirement: Sticky header with backdrop blur

The public header MUST be sticky at the top of the viewport with a subtle backdrop blur and border, preserving DraftMinis title and social links without an admin entry point.

#### Scenario: Visitor scrolls homepage

- **WHEN** a visitor scrolls down the homepage
- **THEN** the header remains visible with a translucent blurred background

### Requirement: Footer presents brand and social links

The footer MUST display the DraftMinis name, tagline or copyright, and Instagram/YouTube links with clear visual separation from page content.

#### Scenario: Visitor reaches page bottom

- **WHEN** a visitor scrolls to the footer on any public page
- **THEN** social links and brand attribution are readable and consistent with header styling
