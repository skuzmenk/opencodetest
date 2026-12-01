# Product Requirements

> **Status:** draft.

This file describes **what** your application must do. AI agents read it before planning or implementing anything (it is loaded automatically through `opencode.jsonc`), so clear requirements lead to better code. Write it in English.

Keep **how** it is built (technical decisions) in `docs/architecture.md`.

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

3. In Scope (MVP)
Equipment Catalog: Pre-seeded Supabase database of 6–8 real-world solar panels (wattage, dimensions, price) and 4–5 inverters (AC kW rating, phase, price), exposed via a read-only catalog API.

Roof & Installation Calculator: Interactive form taking roof dimensions, roof type, orientation toggle, panel choice, and inverter choice to compute grid rows/columns, usable area after safety setbacks, and DC-to-AC ratio status.

2D Roof Layout Visualizer: Live SVG or CSS Grid diagram displaying the roof boundary, setback margins, and fitted panel grid to scale.

Hardware BOM & Cost Summary: Automated calculation of required aluminum rails (in meters), mid/end clamps, roof hooks, and combined equipment + hardware pricing.

Quote Persistence: Basic CRUD flow to save a calculation snapshot to Supabase (POST /api/quotes), list saved quotes (GET /api/quotes), and delete outdated quotes (DELETE /api/quotes/:id).

4. Out of Scope (Explicitly Excluded from MVP)
User Authentication & Accounts: No login, sign-up, password reset, or multi-tenant user profiles (all saved quotes live in a shared public workspace).

Payments & E-Commerce Checkout: No shopping cart, Stripe integration, invoicing, or inventory stock tracking.

Satellite / Map Roof Tracing: No Google Solar API, drone imagery, or interactive polygon drawing on maps—users input rectangular dimensions manually.

Electrical String & Shading Simulation: No MPPT voltage string sizing, temperature derating curves, or 3D sun-path shading analysis.

Admin Catalog UI: No web dashboard for adding/editing panels or inverters; catalog updates are handled directly in Supabase.

Native Mobile App & PDF Generation: Desktop-first responsive web UI only; no downloadable branded PDF proposals.
the feature with a link to its file `docs/features/adminmode.md`.