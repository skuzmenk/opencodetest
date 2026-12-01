# Frontend

The frontend lives in `apps/web`: React 19 with TypeScript, built by Vite, styled with Tailwind CSS 4.

## Current structure

- `src/main.tsx` renders `src/App.tsx`, the application shell.
- `src/App.tsx` renders the shared `SolarFit` dark-gray (`zinc-950`/`zinc-900` + `amber-500` accents) header (brand link, `Home` `/`, `Catalog` `/catalog`, `Calculator` `/calculator`, `UA`/`EN` language toggle defaulting to `uk`, and separate `Admin Mode` button `/admin`), picks the active page from `window.location.pathname`, and renders the footer with contact links (`+380971234567`, `example@gmail.com`). No router dependency; plain `<a>` links, and Express/Vite serve `index.html` for other GET paths.
- `src/HomePage.tsx` is the landing page at `/`: presents what SolarFit does and a "Top Sellers" showcase loaded from `GET /api/equipment` with direct links to `/catalog` and `/calculator`.
- `src/CalculatorPage.tsx` is the public Roof & Installation Calculator at `/calculator`: loads Active Equipment from `GET /api/equipment`, accepts Roof Dimensions, Roof Type, Orientation (`Portrait`/`Landscape`), Solar Panel and Inverter (with optional `?panel=` / `?inverter=` query preselection), renders the scaled 2D SVG Roof Layout Visualizer with `0.3 m` Setback and `20 mm` Clamp Gap, and displays DC-to-AC Ratio and Hardware / BOM cost estimates.
- `src/PublicCatalogPage.tsx` is the public user-facing equipment catalog at `/catalog`: loads Active Equipment from `GET /api/equipment` and lets users filter by type, search by brand/model, inspect specs/prices, and jump directly to `/calculator` with a chosen panel or inverter preselected.
- `src/useEquipmentCatalog.ts` provides the shared `useEquipmentCatalog()` hook for loading `GET /api/equipment` with abort cleanup and retry support.
- `src/CatalogPage.tsx` is the passcode-protected Admin Mode page at `/admin`: passcode form, equipment table (active and archived), add/edit/archive/restore actions, loading/error/empty states. Accepts an optional `locale` prop (defaults to `'en'` when rendered standalone in unit tests).
- `src/EquipmentForm.tsx` is the add/edit form with panel/inverter-specific fields and inline validation.
- `src/calculator.ts` holds the pure layout, Setback (`0.3 m`), Clamp Gap (`0.02 m`), Roof Hook spacing (`1.0 m`), and Hardware / BOM calculation functions.
- `src/i18n.ts` holds the `uk` and `en` message dictionaries; `uk` is the default in `App.tsx`, and the selected locale is stored in `localStorage` under `solarfit_locale`.
- `src/api.ts` contains the functions that call the backend (`fetchEquipment`, `fetchVersion`, and admin calls that send `X-Admin-Passcode`). Failures are thrown as `ApiError` (HTTP status, `code`, `message`, `fields`). The Admin Passcode is kept in component state only, never in `localStorage` or a cookie.
- `src/index.css` imports Tailwind; styling uses Tailwind utility classes.
- Tests live next to the code (`*.test.ts(x)`); `src/test/setup.ts` sets up the test environment.
- There is no state management library.

## Rules

- Function components and hooks only. Keep components small and readable.
- Create new files in `apps/web/src` only when a component or helper is reused or the file is getting hard to read.
- Call the backend only through relative `/api/...` URLs; Vite proxies them in development and the same URLs work in production. Keep fetch functions in `src/api.ts` (or a small module next to it) and give responses explicit TypeScript types.
- Admin Mode never stores the Admin Passcode in `localStorage`, a cookie or the URL; it lives in React state for the page session only.
- Every screen that loads data handles three states: loading, error (with a helpful message) and empty (no data yet).
- Accessibility: semantic HTML (`header`, `main`, `footer`, `button`, `label`, headings in order), every form field labelled, usable with the keyboard, and async status changes announced with `role="status"` or `aria-live`.
- Responsive by default: design for small screens first, then add `sm:`/`md:` breakpoints.
- Do not add UI component libraries, state management libraries or other dependencies unless a decision in `decisions.md` says so and explains why.
- Errors from the API are shown as a readable message; `ApiError` carries the status, so `401` sends the user back to the passcode form. The error and validation shapes are described in `backend.md`.
- Environment values the browser may need are passed in at build time; secrets never reach the frontend.

### Known gaps

- `ApiError.fields` (the server's per-field validation details) is not yet mapped onto the form inputs; the form validates the same rules on its own before submitting and shows one banner for server errors.
- Install quotes persistence (`POST /api/quotes`, `GET /api/quotes`, `DELETE /api/quotes/:id`) is not implemented yet.

## Tests

- Vitest with React Testing Library, next to the component (`*.test.tsx` / `*.test.ts`).
- Query by role, label or text — the way a user finds things.
- Mock `fetch` with `vi.stubGlobal` and test loading, success and error paths.
- Important user flows across frontend and backend get a Playwright test in `e2e/*.spec.ts`.
