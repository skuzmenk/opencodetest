# SolarFit — solar equipment catalog, roof-fit calculator and hardware estimate

A full-stack web app for homeowners and installers: pick real solar panels and inverters, check how many modules physically fit on a roof, see the mounting hardware that layout needs, and get a cost estimate — without CAD software.

**Live demo:** (https://opencodetest-th4z.onrender.com/)

> The demo runs on Render's free tier, so the first request after 15 minutes of inactivity can take up to a minute.

## What the app does

- **Equipment catalog** (`/catalog`) — solar panels and inverters with brand, model, price and technical data. Filter by type, search by brand or model, and expand a card for derived specs (module area, W/m², price per Watt, recommended DC range for inverters).
- **Roof & Installation Calculator** (`/calculator`) — enter roof width and height in metres, pick the roof type (tiled, metal, flat), the panel orientation (portrait/landscape), a panel and an inverter. The calculator applies the 0.3 m safety setback and 20 mm clamp gap, then shows rows and columns, total panels, usable area and the DC-to-AC ratio with a status.
- **2D roof layout** — a scaled SVG diagram of the roof boundary, the setback margin and the fitted panel grid.
- **Hardware BOM and cost summary** — aluminium rails in metres, mid clamps, end clamps, roof hooks, plus equipment cost, hardware cost and a total estimate. Hardware unit prices are transparent constants in `apps/web/src/calculator.ts`, not catalog data.
- **Consultation form** — name, email, phone and message, validated in the browser and on the server, delivered to the business inbox over SMTP. The phone number is a `tel:` link; the email address is copied to the clipboard.
- **Admin Mode** (`/admin`) — a passcode-protected catalog manager: add, edit, archive and restore panels and inverters. Archived Equipment disappears from the calculator but stays visible in Admin Mode. There is no hard delete.
- **Bilingual UI** — Ukrainian (default) and English, dark theme, responsive down to 320 px, keyboard-accessible navigation and forms.
- **Configurable branding** — company name, public phone and public email come from environment variables.

## Tech stack

React 19 · Vite · Tailwind CSS 4 · TypeScript · Node.js 22.18+ · Express 5 · PostgreSQL (Neon) via `pg` · Nodemailer over SMTP · Vitest · React Testing Library · Supertest · Playwright · ESLint

## Quick start

Requires Git, Node.js 22.18+ and a PostgreSQL database (Neon's free tier works).

```bash
npm install
```

Create your local environment file and fill in at least `DATABASE_URL` and `ADMIN_PASSCODE`:

```bash
cp .env.example .env          # macOS / Linux
Copy-Item .env.example .env   # Windows PowerShell
```

Create the schema and load the sample catalog:

```bash
npm run db:migrate
npm run db:seed
```

Start both apps:

```bash
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:3001 (try http://localhost:3001/api/version)

`db:migrate` and `db:seed` are safe to run repeatedly; the seed skips rows that already exist.

## Environment variables

`.env` lives in the repository root and is never committed. `.env.example` lists every variable with placeholder values.

| Variable | Used by | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | backend | PostgreSQL connection string (Neon). |
| `ADMIN_PASSCODE` | backend | Shared passcode for `/admin`. Unset means every admin request answers `401`. |
| `VITE_COMPANY_NAME` | frontend, email | Company name in the header, footer, page title and consultation email. Default `SolarFit`. |
| `VITE_CONTACT_PHONE` | frontend | Public phone number in the footer, the floating call button and the consultation form. Default `+380971234567`. |
| `VITE_CONTACT_EMAIL` | frontend | Public email address, shown as a copy-to-clipboard button. Default `example@gmail.com`. |
| `SMTP_HOST` | backend | SMTP server, for example `smtp.gmail.com`. Unset makes `POST /api/contact` answer `503`. |
| `SMTP_PORT` | backend | SMTP port; defaults to `587`. Port `465` enables implicit TLS. |
| `SMTP_USER` | backend | SMTP login, usually the sending mailbox. |
| `SMTP_PASS` | backend | SMTP password or app password. Never committed. |
| `CONTACT_TO_EMAIL` | backend | Inbox that receives consultation messages. |
| `CONTACT_FROM_EMAIL` | backend | Optional `From` address; defaults to `SMTP_USER`. |
| `PORT` | backend | Port to listen on in production; the hosting platform sets it. |
| `API_PORT` / `WEB_PORT` | development | Local ports for the API and the Vite dev server. |

`VITE_*` values are embedded into the frontend at **build time**: restart the dev server after changing them and rebuild before deploying.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the API and the Vite dev server together. |
| `npm run build` | Build the frontend and compile the API. |
| `npm start` | Run the production build; Express serves the API and the built frontend on one port. |
| `npm run lint` | ESLint for both apps. |
| `npm run typecheck` | TypeScript for both apps and the e2e tests. |
| `npm run test` | Vitest unit tests (frontend and API). |
| `npm run test:e2e` | Playwright end-to-end tests; starts both servers automatically. |
| `npm run test:e2e:install` | Install the Playwright Chromium browser. |
| `npm run verify` | lint + typecheck + test + build. |
| `npm run db:migrate` | Apply pending SQL migrations. |
| `npm run db:seed` | Load `data/seed.json` (idempotent). |

## Pages

| Path | Page |
| --- | --- |
| `/` | Home: what the service does, Top Sellers and the consultation form. |
| `/catalog` | Public catalog of Active Equipment with filters, search and calculator links. |
| `/calculator` | Roof & Installation Calculator with the SVG layout, DC-to-AC check and hardware BOM. |
| `/admin` | Passcode-protected Admin Mode. It has no public link — open the URL directly and enter `ADMIN_PASSCODE`. |

## API

All routes live under `/api`. Successful responses wrap the resource (`{ "equipment": [...] }`); errors use `{ "error": { "code", "message", "fields?" } }` with stable `snake_case` codes.

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/version` | Service name and version. |
| `GET` | `/api/equipment` | Active Equipment for the catalog and calculator. |
| `POST` | `/api/contact` | Validate and send a consultation message over SMTP. |
| `GET` | `/api/admin/equipment` | All equipment, including archived (requires `X-Admin-Passcode`). |
| `POST` | `/api/admin/equipment` | Create a panel or inverter. |
| `PUT` | `/api/admin/equipment/:id` | Update an existing item. |
| `PATCH` | `/api/admin/equipment/:id` | Archive or restore an item (`{ "isActive": boolean }`). |

## Data

Everything is stored in PostgreSQL and reached only through the backend; the browser never talks to the database.

- One `equipment` table holds panels and inverters. Shared columns plus type-specific columns guarded by a table-level check constraint, so a panel row cannot carry inverter fields. `is_active` defaults to `true`; there is no delete path.
- `data/seed.json` holds the sample catalog — five panels (one archived) and five inverters — plus example install quotes that describe the intended saved-quote format. The quotes are not loaded yet: there is no quotes table.
- Migrations are numbered `.sql` files in `apps/api/migrations/`, applied by `npm run db:migrate`.

## Project structure

```
apps/web/          React 19 + Vite + Tailwind CSS 4 frontend
apps/api/          Express 5 API, SQL migrations, seed runner, SMTP delivery
e2e/               Playwright end-to-end tests
data/seed.json     Sample panels, inverters and example install quotes
docs/              requirements.md, architecture/, glossary.md, development.md, features/
.opencode/         AI agents (analyst, architect, frontend, backend, reviewer) and commands
AGENTS.md          Rules for AI coding agents
```

The browser calls relative `/api/...` URLs: Vite proxies them in development, and Express serves the built frontend in production, so there is no CORS setup.

## Testing

- Unit and component tests sit next to the code (`*.test.ts(x)`): Vitest, React Testing Library and Supertest.
- End-to-end tests live in `e2e/` and cover the public pages, responsive layouts, the contact form and the catalog UI.
- The admin end-to-end test is skipped unless `ADMIN_PASSCODE` and `DATABASE_URL` are set.
- `npm run verify` runs lint, typecheck, all unit tests and both production builds.

## Deployment on Render

The app deploys as **one Node web service**: Express serves both the API and the built frontend.

1. Create a **Web Service** on [Render](https://render.com) from this GitHub repository.
2. **Root Directory:** leave empty (repository root).
3. **Build command:** `npm ci --include=dev && npm run build`
4. **Start command:** `npm start`
5. Add the environment variables from the table above in **Environment** — at minimum `DATABASE_URL` and `ADMIN_PASSCODE`; add the `SMTP_*` variables to receive consultation emails.
6. Apply the schema and seed once against the production database from your machine: `npm run db:migrate && npm run db:seed`.
7. Deploy. `PORT` is provided by Render; the free tier sleeps after 15 minutes of inactivity.

Because `VITE_*` variables are baked into the frontend, change them before a deploy and use **Clear build cache & deploy** after editing them. Migrations are not run automatically on deploy.

## Current limitations

- Saved install quotes (`POST/GET/DELETE /api/quotes`) are not implemented yet.
- No user accounts: all quotes live in one shared workspace, and Admin Mode is a single shared passcode, not a login.
- `POST /api/contact` has no rate limiting or CAPTCHA.
- Hardware prices are frontend estimate constants; they are not stored in the database.
- No payments, no PDF proposals, no satellite roof tracing, no string sizing or shading simulation.

## Documentation

- [Requirements](docs/requirements.md) — what the app must do and what is out of scope.
- [Architecture](docs/architecture/README.md) — system parts, [data model](docs/architecture/data-model.md), [backend](docs/architecture/backend.md), [frontend](docs/architecture/frontend.md) and the [decision log](docs/architecture/decisions.md).
- [Glossary](docs/glossary.md) — the domain terms used in code, UI and tests.
- [Development](docs/development.md) — local setup, database and testing details.
- [Admin Mode feature](docs/features/adminmode.md) — the catalog manager specification.
