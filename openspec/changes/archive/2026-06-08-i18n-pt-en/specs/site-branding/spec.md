## ADDED Requirements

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
