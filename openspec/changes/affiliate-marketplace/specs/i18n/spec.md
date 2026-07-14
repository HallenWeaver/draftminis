## ADDED Requirements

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
