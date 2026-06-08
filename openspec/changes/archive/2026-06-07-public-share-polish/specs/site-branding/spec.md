## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Footer presents brand and social links

The footer MUST display the DraftMinis name, tagline or copyright, collection statistics (car count and diecast brand count), and Instagram/YouTube links with clear visual separation from page content.

#### Scenario: Visitor reaches page bottom

- **WHEN** a visitor scrolls to the footer on any public page
- **THEN** social links, brand attribution, and collection stats are readable and consistent with header styling
