Status: implemented — promoted to the MVP; requirements and acceptance criteria are in `docs/requirements.md` (section 5), the API contract in `docs/architecture/backend.md`.
Post-MVP "Next Feature": Equipment Catalog Manager (Admin Mode)
User Stories
As a solar business owner, I want to add, edit, and archive solar panels and inverters through a web form, so that I can keep equipment dimensions and prices current without touching the database.

As a user, I want discontinued panels or inverters to remain intact on old saved quotes while being hidden from new quote calculations, so that historical quotes never break.

Rough Acceptance Criteria
Navigating to /catalog displays a table of all active panels and inverters with "Add Equipment", "Edit", and "Archive" actions.

Submitting the "Add/Edit" form validates required specs (wattage and mm dimensions for panels; max AC kW and phases for inverters) before saving.

Archiving an item sets is_active = false rather than deleting the database row, keeping saved quote snapshots intact; there is no hard delete.

The main calculator dropdowns only list items where is_active = true.

App Surface Area Touched
Data (Postgres, per `docs/architecture/decisions.md`): Use the existing is_active BOOLEAN DEFAULT true column on the equipment table.

API (Express): Add GET/POST /api/admin/equipment and PUT/PATCH /api/admin/equipment/:id endpoints (PATCH takes `{ isActive }` for archive and restore); the public GET /api/equipment keeps returning active items only.

UI (React): Add a /catalog route with a modal or drawer form conditionally rendering panel vs. inverter fields, plus a navigation link in the header.

Roles: Introduce a lightweight admin gate (e.g., a simple shared admin passcode header checked by Express middleware) before adding full user authentication later.