# Product Requirements

> **Status:** draft.

This file describes **what** your application must do. AI agents read it before planning or implementing anything (it is loaded automatically through `opencode.jsonc`), so clear requirements lead to better code. Write it in English.

Keep **how** it is built (technical decisions) in `docs/architecture/`.

## How to write good requirements

- **Define a small but complete MVP** (minimum viable product): the smallest version of your idea that a real user could use from start to finish. Example size: 3–6 user stories.
- **Be specific and observable.** "The user sees an error message when the title is empty" is testable; "the form is user-friendly" is not.
- **Write down what is out of scope.** It stops you (and the AI) from building extra features.
- **Update this file when you change your mind**, before asking an agent to implement the change.
- Ask an AI agent to help you write and critique this file, but make the final decisions yourself.

---

1. Product Overview
SolarFit & Quote is a web application that solves the guesswork of sizing and mounting residential solar arrays by combining equipment selection with a physical roof-fit and hardware calculator. Target users are homeowners planning a solar purchase and local solar installers generating rapid site estimates without complex CAD software.

2. User Stories
As a homeowner or installer, I want to enter my roof dimensions and roof type (tiled, metal, flat) and select a panel and inverter from a catalog, so that I can see how many panels physically fit on my roof and verify inverter compatibility.

As a user, I want to toggle the panel layout between portrait and landscape orientations and see a scaled visual diagram of the roof, so that I can maximize total wattage and confirm safety setbacks.

As an installer, I want a generated mounting hardware Bill of Materials (rails, clamps, roof hooks) and total cost estimate based on my layout, so that I know the exact parts needed for the job.

As a user, I want to save my calculated roof design under a project name and view or delete saved quotes later, so that I can compare different panel and inverter options.

As a solar business owner (admin), I want to add, edit and archive solar panels and inverters through a passcode-protected catalog page, so that I can keep equipment dimensions and prices current without touching the database.

As a homeowner or installer, I want archived equipment to stay intact on saved quotes while disappearing from the calculator catalog, so that historical quotes never break and new designs only use current equipment.

3. In Scope (MVP)
Equipment Catalog: Pre-seeded database of 6–8 real-world solar panels (wattage, dimensions, price) and 4–5 inverters (AC kW rating, phase, price), exposed via a read-only catalog API that returns Active Equipment only.

Roof & Installation Calculator: Interactive form taking roof dimensions, roof type, orientation toggle, panel choice, and inverter choice to compute grid rows/columns, usable area after safety setbacks, and DC-to-AC ratio status.

2D Roof Layout Visualizer: Live SVG or CSS Grid diagram displaying the roof boundary, setback margins, and fitted panel grid to scale.

Hardware BOM & Cost Summary: Automated calculation of required aluminum rails (in meters), mid/end clamps, roof hooks, and combined equipment + hardware pricing.

Quote Persistence: Basic CRUD flow to save a calculation snapshot to the database (POST /api/quotes), list saved quotes (GET /api/quotes), and delete outdated quotes (DELETE /api/quotes/:id).

Admin Mode (Equipment Catalog Manager): A passcode-protected catalog page where the Solar Business Owner can add, edit, archive and restore panels and inverters. The calculator lists only Active Equipment; archived items and their values stay intact on saved quotes. There is no hard delete.

4. Out of Scope (Explicitly Excluded from MVP)
User Authentication & Accounts: No login, sign-up, password reset, or multi-tenant user profiles (all saved quotes live in a shared public workspace). Admin Mode is protected by a shared Admin Passcode, not by user accounts.

Payments & E-Commerce Checkout: No shopping cart, Stripe integration, invoicing, or inventory stock tracking.

Satellite / Map Roof Tracing: No Google Solar API, drone imagery, or interactive polygon drawing on maps—users input rectangular dimensions manually.

Electrical String & Shading Simulation: No MPPT voltage string sizing, temperature derating curves, or 3D sun-path shading analysis.

Native Mobile App & PDF Generation: Desktop-first responsive web UI only; no downloadable branded PDF proposals.

5. Admin Mode (Equipment Catalog Manager)

The Admin Mode is described in `docs/features/adminmode.md`. It is part of the MVP. Access is protected by a single shared Admin Passcode that comes from an environment variable and is never committed to the repository; it is not a user account and creates no session or user record.

Data fields (Equipment):

| Field | Applies to | Required | Validation |
| --- | --- | --- | --- |
| `id` | panel, inverter | yes (generated) | Stable identifier; never changes and never reused |
| `type` | panel, inverter | yes | `panel` or `inverter`; cannot be changed after creation |
| `brand` | panel, inverter | yes | Non-empty text, trimmed |
| `model` | panel, inverter | yes | Non-empty text, trimmed |
| `price` | panel, inverter | yes | Number ≥ 0, at most 2 decimals |
| `wattage` | panel | yes | Positive whole number of watts |
| `widthMm` | panel | yes | Positive whole number of millimetres |
| `heightMm` | panel | yes | Positive whole number of millimetres |
| `maxAcKw` | inverter | yes | Number > 0, at most 2 decimals |
| `phases` | inverter | yes | `1` or `3` |
| `isActive` | panel, inverter | yes (default true) | Boolean; false means Archived Equipment |

Acceptance criteria:

1. Given the admin opens `/catalog` and enters the correct Admin Passcode, when the catalog loads, then every panel and inverter is listed with brand, model, type, price and Active/Archived status, including archived items.
2. Given the admin opens `/catalog` without entering the passcode, or enters a wrong passcode, then the page shows a passcode form and an error message, no equipment data is shown, and no change can be made. Requests to admin endpoints without a valid passcode are rejected with `401` and change nothing.
3. Given the admin submits "Add Equipment" with valid panel data (brand, model, price, wattage, width and height in mm), then the item appears in the catalog list and in the calculator catalog, and the success is announced on the page.
4. Given the admin submits "Add Equipment" with valid inverter data (brand, model, price, maximum AC kW and phases), then the item appears in the catalog list and in the calculator catalog.
5. Given the form has a missing brand or model, a negative price, zero or negative wattage or dimensions, a non-positive maximum AC kW, phases other than 1 or 3, or more than 2 decimal places in a price or kW value, then the field shows an inline error, nothing is saved, and the list is unchanged.
6. Given the admin chooses Edit on an existing item, changes values and saves, then the catalog list shows the new values, the calculator offers the new values, and already saved quotes keep the values they stored when they were saved.
7. Given the admin archives an active item, then its status becomes Archived, it disappears from the calculator's panel and inverter selects, and it remains visible in the catalog list with its values.
8. Given the admin restores an archived item, then its status becomes Active and it is selectable in the calculator again.
9. Given the admin tries to edit or archive an item that does not exist, then a readable "not found" message is shown and nothing is changed.
10. Given an invalid or unknown equipment id, or a request body that fails validation, when it reaches the server, then the server answers `400` or `404` with a readable JSON error and performs no write.
11. Given no equipment exists, when the admin opens the catalog, then an empty state with an "Add Equipment" action is shown; when the public calculator loads, it shows its normal empty-catalog state.
12. Given the Admin Passcode environment variable is not set, then admin endpoints reject every request with `401` and log a configuration error; the public calculator is unaffected.
13. Given a saved quote uses an item that is later archived or edited, then opening that quote still shows the stored snapshot values and does not fail.

Out of scope for Admin Mode: deleting equipment permanently, user accounts, roles, permissions per item, bulk import/export, and audit history.

Open questions: currency for `price` (the sample data has no currency), whether duplicate brand+model combinations are allowed, and whether an item can be archived while it is the only item of its type (the calculator would then have an empty select).

6. Feature Files

- `docs/features/adminmode.md` — Equipment Catalog Manager (Admin Mode). Status: in progress; promoted from a planned post-MVP feature into the MVP.