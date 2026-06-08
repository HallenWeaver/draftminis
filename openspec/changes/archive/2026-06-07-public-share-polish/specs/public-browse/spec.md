## ADDED Requirements

### Requirement: Detail page photo lightbox

The public car detail page and collection group detail page MUST allow visitors to open gallery photos in a full-screen lightbox overlay. The lightbox MUST support closing (dismiss control and Escape key), navigating between photos when multiple exist, and usable interaction on mobile (tap targets, no horizontal page scroll while open).

#### Scenario: Visitor opens photo lightbox on car detail

- **WHEN** a visitor taps or clicks a photo in the car detail gallery
- **THEN** the system displays the photo enlarged in an overlay with a visible close control

#### Scenario: Visitor navigates multiple photos

- **WHEN** a car has multiple photos and the lightbox is open
- **THEN** the visitor can move to the previous or next photo without leaving the detail page

#### Scenario: Visitor closes lightbox

- **WHEN** a visitor activates close or presses Escape while the lightbox is open
- **THEN** the overlay closes and the detail page remains at the same scroll position

### Requirement: Public collection stats in footer

The public site MUST display lightweight collection statistics in the footer: total car count and count of distinct diecast brands in the collection.

#### Scenario: Visitor views footer on any public page

- **WHEN** a visitor scrolls to the site footer
- **THEN** the footer displays the current total number of cars and diecast brands in the collection

## MODIFIED Requirements

### Requirement: Car detail page

The system SHALL provide a public detail page for each car showing all metadata and a photo gallery ordered by `sort_order`. Each photo in the gallery MUST be displayed in a **1:1 (square)** aspect ratio container with `object-cover` so square source images fill the frame without distortion. Gallery photos MUST be openable in a full-screen lightbox.

#### Scenario: Visitor views car detail

- **WHEN** a visitor navigates to a car's detail page
- **THEN** the system displays diecast_brand, make, model, product_series, body_type, color, release_year, acquired_year, linked collection groups, and all associated photos in a square-aspect gallery

#### Scenario: Gallery reflects square photography

- **WHEN** a car has one or more square photos
- **THEN** each gallery cell uses equal width and height (1:1) and the image fills the cell without stretched distortion

#### Scenario: Visitor enlarges a gallery photo

- **WHEN** a visitor activates a photo in the car detail gallery
- **THEN** the system opens the photo in a lightbox overlay
