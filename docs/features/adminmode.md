Status: planned — do not implement as part of the MVP
Post-MVP "Next Feature": Equipment Catalog Manager (Admin Mode)
User Stories
As a solar business owner, I want to add, edit, and archive solar panels and inverters through a web form, so that I can keep equipment dimensions and prices current without touching the database.

As a user, I want discontinued panels or inverters to remain intact on old saved quotes while being hidden from new quote calculations, so that historical quotes never break.

Rough Acceptance Criteria
Navigating to /catalog displays a table of all active panels and inverters with "Add Equipment", "Edit", and "Archive" actions.

Submitting the "Add/Edit" form validates required specs (wattage and mm dimensions for panels; max AC kW and phases for inverters) before saving.

Archiving an item sets is_active = false rather than deleting the database row, preventing foreign-key errors on existing quotes.

The main calculator dropdowns only list items where is_active = true.

App Surface Area Touched
Data (Supabase): Add an is_active BOOLEAN DEFAULT true column to the equipment table.

API (Express): Add POST /api/equipment, PUT /api/equipment/:id, and PATCH /api/equipment/:id/archive endpoints; update GET /api/equipment to filter by is_active = true by default.

UI (React): Add a /catalog route with a modal or drawer form conditionally rendering panel vs. inverter fields, plus a navigation link in the header.

Roles: Introduce a lightweight admin gate (e.g., a simple shared admin passcode header checked by Express middleware) before adding full user authentication later.