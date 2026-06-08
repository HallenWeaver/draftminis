# site-branding Specification

## Purpose
TBD - created by archiving change draftminis-collection-site. Update Purpose after archive.
## Requirements
### Requirement: Site displays DraftMinis brand

The system SHALL display **DraftMinis** as the site name in the browser title, header, and admin UI.

#### Scenario: Public page title

- **WHEN** a visitor loads any public page
- **THEN** the browser tab title includes "DraftMinis"

### Requirement: Social links in header and footer

The system SHALL display links to the configured Instagram and YouTube URLs in both the site header and footer. Links MUST open in a new tab with `rel="noopener noreferrer"`.

#### Scenario: Visitor clicks Instagram link

- **WHEN** a visitor clicks the Instagram link in the header
- **THEN** the browser navigates to `https://www.instagram.com/draftminis/` in a new tab

#### Scenario: Visitor clicks YouTube link

- **WHEN** a visitor clicks the YouTube link in the footer
- **THEN** the browser navigates to `https://www.youtube.com/@DraftMinis` in a new tab

### Requirement: Social URLs are centrally configured

The system SHALL read Instagram and YouTube URLs from environment or site configuration so they can be updated in one place.

#### Scenario: Configuration change

- **WHEN** the `INSTAGRAM_URL` environment variable is updated
- **THEN** all header and footer Instagram links reflect the new URL without code changes in multiple files

### Requirement: Dark theme is the default visual identity

The system SHALL use a **dark theme by default** with black as the primary background/surface color, white for primary text and contrast, and purple `#4B006E` as the accent color (links, focus rings, primary buttons, active states, and key highlights). The aesthetic SHOULD complement the owner's black-and-white social presence while adding purple as personal flair. The site SHALL use distinctive web typography (loaded via `next/font`) for headings and body text rather than system-ui alone.

#### Scenario: First visit without theme preference

- **WHEN** a visitor loads the site for the first time without a stored theme preference
- **THEN** the UI renders in dark mode with black backgrounds, white text, purple accents, and branded typography

#### Scenario: Accent color applied to interactive elements

- **WHEN** a visitor focuses a filter control or hovers a primary action button
- **THEN** the accent styling uses purple `#4B006E` (or an accessible tint/shade derived from it for hover states)

### Requirement: Light mode is available as an alternative

The system SHALL provide a **light mode** alternative and a visible theme toggle (e.g. in the header). The light theme MUST preserve DraftMinis identity by using white/off-white backgrounds, dark text, and the same purple `#4B006E` accent.

#### Scenario: Visitor switches to light mode

- **WHEN** a visitor activates the theme toggle to light mode
- **THEN** the UI re-renders with light surfaces and dark text while retaining purple accents on interactive elements

#### Scenario: Theme preference persists

- **WHEN** a visitor selects light or dark mode
- **THEN** the system persists the preference (e.g. `localStorage` or class on `html`) so subsequent page loads use the same theme

### Requirement: Theme applies site-wide

Dark and light themes MUST apply consistently across public pages and admin UI, including forms, cards, modals, and navigation.

#### Scenario: Admin page respects theme

- **WHEN** an authenticated admin views the dashboard in light mode
- **THEN** admin tables, forms, and buttons use the same light theme tokens as the public site

### Requirement: Sticky header with backdrop blur

The public header MUST be sticky at the top of the viewport with a subtle backdrop blur and border, preserving DraftMinis title and social links without an admin entry point.

#### Scenario: Visitor scrolls homepage

- **WHEN** a visitor scrolls down the homepage
- **THEN** the header remains visible with a translucent blurred background

### Requirement: Footer presents brand and social links

The footer MUST display the DraftMinis name, tagline or copyright, collection statistics (car count and diecast brand count), and Instagram/YouTube links with clear visual separation from page content.

#### Scenario: Visitor reaches page bottom

- **WHEN** a visitor scrolls to the footer on any public page
- **THEN** social links, brand attribution, and collection stats are readable and consistent with header styling

### Requirement: Shareable Open Graph metadata on detail pages

Car detail and collection group detail pages MUST export Open Graph and Twitter Card metadata including page title, description, and an absolute URL to a representative image (primary/first photo when available).

#### Scenario: Car detail shared on social platforms

- **WHEN** a visitor shares a car detail URL on a platform that reads Open Graph tags
- **THEN** the preview shows the car title (make/model), a short description including diecast brand, and the car's primary photo when one exists

#### Scenario: Group detail shared on social platforms

- **WHEN** a visitor shares a collection group detail URL
- **THEN** the preview shows the group name, type context, and the group's primary photo when one exists

### Requirement: Default site social metadata and favicon

The root layout MUST define default Open Graph site metadata (site name, description, type) and a favicon consistent with DraftMinis branding (purple accent identity).

#### Scenario: Homepage shared without page-specific OG

- **WHEN** a visitor shares the homepage URL
- **THEN** the preview shows DraftMinis site name and tagline with default OG metadata

#### Scenario: Browser tab favicon

- **WHEN** a visitor loads any page
- **THEN** the browser displays the DraftMinis favicon in the tab

### Requirement: Public metadata reflects active locale

Public page titles, descriptions, and Open Graph locale-appropriate fields MUST use the active locale's language for system-generated strings (site tagline, default descriptions). User content in share descriptions (make, model) remains unchanged.

#### Scenario: Portuguese homepage metadata

- **WHEN** a visitor loads `/pt`
- **THEN** the default page description uses the Portuguese tagline or equivalent from locale configuration

#### Scenario: English car share metadata

- **WHEN** a crawler requests an `/en/cars/[id]` page
- **THEN** Open Graph metadata uses English system strings where applicable while retaining make/model in the description

### Requirement: Locale switcher is part of public chrome

The public header MUST include the locale switcher alongside existing branding (site name, social links, theme toggle). The switcher MUST be visible on all public pages including car and group detail pages.

#### Scenario: Locale switcher on homepage

- **WHEN** a visitor loads `/pt`
- **THEN** the header displays a control to switch to English

