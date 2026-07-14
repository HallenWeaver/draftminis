# i18n Specification

## Purpose
TBD - created by archiving change i18n-pt-en. Update Purpose after archive.
## Requirements
### Requirement: Public site supports Portuguese and English locales

The system SHALL support two public locales: `pt` (default) and `en`. Public pages MUST be served under locale URL prefixes `/pt` and `/en`. The site root `/` MUST redirect to `/pt`.

#### Scenario: Visitor opens site root

- **WHEN** a visitor navigates to `/`
- **THEN** the system redirects to `/pt`

#### Scenario: Visitor opens Portuguese homepage

- **WHEN** a visitor navigates to `/pt`
- **THEN** the system renders the homepage with Portuguese UI strings

#### Scenario: Visitor opens English homepage

- **WHEN** a visitor navigates to `/en`
- **THEN** the system renders the homepage with English UI strings

### Requirement: Locale switcher on public pages

The public header MUST include a locale switcher allowing visitors to toggle between Portuguese and English. Switching locales MUST navigate to the equivalent path under the other locale prefix while preserving the current page (e.g. `/pt/cars/5` → `/en/cars/5`).

#### Scenario: Visitor switches locale on car detail

- **WHEN** a visitor on `/pt/cars/5` selects English in the locale switcher
- **THEN** the browser navigates to `/en/cars/5` with English UI strings

### Requirement: HTML lang attribute reflects active locale

The system MUST set the document `lang` attribute to `pt-BR` for locale `pt` and `en` for locale `en` on all public pages, **server-side** in the root layout (via middleware request header), not only after client hydration.

#### Scenario: Portuguese page lang

- **WHEN** a visitor loads any `/pt` page
- **THEN** the root `html` element has `lang="pt-BR"`

#### Scenario: English page lang

- **WHEN** a visitor loads any `/en` page
- **THEN** the root `html` element has `lang="en"`

### Requirement: Admin routes are not locale-prefixed

Routes under `/admin` MUST remain outside locale routing and MUST NOT require a locale prefix. Admin UI copy MAY remain English-only.

#### Scenario: Admin dashboard without locale

- **WHEN** an authenticated admin navigates to `/admin`
- **THEN** the system serves the dashboard without requiring a locale prefix

#### Scenario: Locale-prefixed admin URL redirects

- **WHEN** a user navigates to `/pt/admin` or `/en/admin`
- **THEN** the system redirects to `/admin`

### Requirement: Legacy public URLs redirect to Portuguese

Unprefixed public paths for cars, groups, and the homepage MUST redirect to the equivalent `/pt` path so existing bookmarks continue to work.

#### Scenario: Legacy car detail URL

- **WHEN** a visitor navigates to `/cars/12`
- **THEN** the system redirects to `/pt/cars/12`

### Requirement: Controlled vocabulary labels are translated on public pages

The system SHALL translate display labels for `body_type` and `group_type` keys via locale message catalogs. `color_key` base labels and composed color phrases use `car-colors.ts`; `color_finish` filter labels use message catalogs. Database keys MUST remain unchanged.

#### Scenario: Body type label in Portuguese

- **WHEN** a visitor views a car with `body_type` `Coupe` on a `/pt` page
- **THEN** the UI displays the Portuguese label for Coupe (e.g. "Cupê"), not the raw key alone

#### Scenario: Group type label in English

- **WHEN** a visitor views a group with `group_type` `theme_set` on an `/en` page
- **THEN** the UI displays "Theme set"

### Requirement: pt-only affiliate section messages

The system SHALL provide Portuguese message catalog entries for the affiliate section under an `affiliates` namespace in `messages/pt.json`. Affiliate UI strings MUST NOT require English translations for v1.

#### Scenario: Affiliate page uses Portuguese strings

- **WHEN** a visitor loads `/pt/afiliados`
- **THEN** all affiliate section UI chrome is rendered from `messages/pt.json` affiliates namespace

### Requirement: Affiliate nav link on Portuguese pages only

The public header MUST include a link to `/afiliados` when the active locale is `pt`. The link MUST NOT appear when the active locale is `en`.

#### Scenario: Portuguese header shows affiliate link

- **WHEN** a visitor views any `/pt` page
- **THEN** the header includes a navigation link to the affiliate section

#### Scenario: English header hides affiliate link

- **WHEN** a visitor views any `/en` page
- **THEN** the header does not include an affiliate section link

