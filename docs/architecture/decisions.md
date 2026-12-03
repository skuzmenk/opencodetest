# Decision log

Every significant decision — new endpoints, data model, storage, dependencies, folder structure — gets an entry here, newest first. Do not rewrite history: if a decision changes, mark the old entry **Superseded** and link the new one.

```markdown
### YYYY-MM-DD — Short title

- **Context:** What problem or requirement led to this decision?
- **Decision:** What did you choose?
- **Alternatives:** What else did you consider, and why not?
- **Consequences:** What becomes easier or harder?
```

## Decisions

### 2026-12-03 — Answer the contact form before SMTP delivery finishes

- **Context:** The endpoint awaited the whole SMTP exchange before answering, so the form stayed in "Sending…" for the duration of the mail server handshake and transfer. With the send timeouts removed, a slow server made that wait unbounded.
- **Decision:** `sendContactMessage` now reads and checks the configuration synchronously, starts `transport.sendMail` and returns without awaiting it; a delivery failure is logged with `console.error`. `POST /api/contact` answers `200` as soon as the input and configuration are valid. The `503` for missing configuration stays; a synchronous failure while creating the transport still answers `500`.
- **Alternatives:** Keeping the await (the delay being fixed); a connection pool (shortens later sends but keeps the first wait); an email API such as Resend (faster and more reliable, but a new dependency and account); a queue or worker (durable, far more infrastructure than the MVP).
- **Consequences:** The visitor sees success even if SMTP authentication or delivery later fails; the only record is the server log. A process restart immediately after the response can lose the message. The endpoint no longer reports provider failures, so monitoring depends on the logs. If delivery guarantees matter later, move to a queue or an email API and record a new decision.

### 2026-12-03 — Remove the SMTP transport timeouts

> **Superseded in part** (2026-12-03): the endpoint no longer waits for SMTP delivery; see *Answer the contact form before SMTP delivery finishes*.

- **Context:** The previous decision removed the 30-second client timeout but kept the nodemailer transport timeouts (`connectionTimeout` and `greetingTimeout` of 10 s, `socketTimeout` of 15 s) to bound a dead SMTP exchange. The product owner then asked for every send timeout to be removed, including these.
- **Decision:** Create the nodemailer transport with only `host`, `port`, `secure` and `auth`; remove `connectionTimeout`, `greetingTimeout` and `socketTimeout`. Rewrite the `sendContactMessage` test to assert the transport settings and drop the timeout assertion. Update `backend.md`, the contact feature file and the earlier decision entry.
- **Alternatives:** Keeping the timeouts (rejected by the request); using longer values such as 60 s (still arbitrary and still fails a slow server); a client-side timeout (already removed and would report valid slow sends as failures).
- **Consequences:** A slow or dead SMTP exchange holds `POST /api/contact` open until the operating system or the network closes the connection; the browser waits with the form in "Sending…" and cannot retry. This is accepted to avoid cutting off valid sends. If a timeout is wanted again, add it with a value that exceeds hosting cold starts and record a new decision.

### 2026-12-03 — Remove the consultation send timeout

> **Superseded in part** (2026-12-03): the SMTP transport timeouts kept here were removed as well; see *Remove the SMTP transport timeouts*.

- **Context:** A 30-second client-side abort was added to the consultation form the same day, assuming a slow send meant the mail setup was wrong. It does not: wrong SMTP credentials answer in about a second, while a hang points to a network or SMTP problem. On Render's free tier the first request after sleep can take longer than 30 seconds, so a valid submission would be reported as failed.
- **Decision:** Remove the client timeout completely: `sendContactMessage` has no `AbortSignal` again, the form waits for the server answer, and the timeout copy is gone from `i18n.ts`. Keep the nodemailer transport timeouts (`connectionTimeout` and `greetingTimeout` 10 s, `socketTimeout` 15 s) because they are invisible to the user and only stop a dead SMTP exchange from holding a server request open. Keep the Ukrainian phone input unchanged.
- **Alternatives:** Keeping 30 s (false failures after idle periods); raising it to 60 s (still arbitrary and still fails a slow send); a visible countdown (more UI for no benefit).
- **Consequences:** A request that never gets an answer stays in "Sending…" until the browser or the network gives up; the server-side SMTP timeouts make that unlikely. If a client-side limit is wanted later, it should exceed the hosting cold start and be recorded here again.

### 2026-12-03 — Ukrainian phone input and a 30-second send timeout

> **Superseded in part** (2026-12-03): the 30-second client timeout was removed; the Ukrainian phone input stays. See *Remove the consultation send timeout*.

- **Context:** The consultation form accepted any 7–15 digits as a phone number, so `123` or a number without a country code could be submitted and the business could not call back. Separately, a request that hung (SMTP or network problem) left the form in the "Sending…" state forever with no way to retry.
- **Decision:** The phone field shows a static `+38` prefix outside the input and holds exactly 10 national digits starting with `0`. Non-digits are stripped on input, a pasted `+380971234567` / `380971234567` is reduced to `0971234567`, and the request sends `+380971234567`. The server rule stays permissive (7–15 digits) so other API clients are unaffected. `sendContactMessage` accepts an `AbortSignal`; `ContactForm` aborts after `SEND_TIMEOUT_MS = 30_000`, keeps the typed values, shows a timeout message with the public email and re-enables the button. The nodemailer transport gets `connectionTimeout` and `greetingTimeout` of 10 s and a `socketTimeout` of 15 s so the server does not keep a dead exchange open.
- **Alternatives:** Accepting `+380…` inside the field (two formats to validate and display); a phone formatting library (a dependency for one field); a server-only timeout (the user still waits with no feedback); 45–60 s (rejected in favour of the requested 30 s).
- **Consequences:** Only the form enforces the Ukrainian format; `POST /api/contact` still accepts any 7–15 digit phone. Aborting the browser request does not cancel the server-side send — the nodemailer timeouts bound it instead. On Render's free tier the first request after sleep can exceed 30 s, so that submission may be reported as timed out even though the message arrives; this is accepted because the values stay in the form and the user can resend. The timeout value lives in one constant and in the message text, which must change together.

### 2026-12-02 — Remove the public Admin Mode link

- **Context:** The header showed an `Admin Mode` button and the footer a matching link on every public page. Visitors do not need it, and it drew attention away from the catalog and calculator. Admin Mode is already protected by the Admin Passcode, so hiding the entry point changes no security property.
- **Decision:** Remove the Admin Mode button from the header and the admin link from the footer navigation. Keep the `/admin` route and every admin API endpoint unchanged; the Solar Business Owner opens `/admin` by its direct URL and can bookmark it. The header still treats `/admin` as its own page so `Home` is not highlighted there.
- **Alternatives:** Keeping the button (the problem being fixed); leaving only the footer link (still public, just less visible); removing the admin page entirely (not requested and it is part of the MVP); protecting the route with a second secret URL (security by obscurity, no real benefit).
- **Consequences:** The only way to reach Admin Mode is to know or bookmark `/admin`; losing the URL is recoverable from this documentation. The public header is shorter on mobile. Requirements, frontend docs and tests now state that no public admin link exists.

### 2026-12-02 — Company name from `VITE_COMPANY_NAME`

- **Context:** The brand name was hard-coded in the header, footer, Home page subtitle, copyright line, browser tab title and the consultation email subject. Renaming the business meant editing many files and could easily leave one behind.
- **Decision:** Read one public variable, `VITE_COMPANY_NAME` (fallback `SolarFit`), in `apps/web/src/company.ts`. Derive a two-letter `COMPANY_INITIALS` for the header logo mark, pass the name into the translations that mention it (`homeSubtitle`, `footerCopyright`), and set `document.title` from it in `src/main.tsx`. The API reads the same `VITE_COMPANY_NAME` from `process.env` in `buildContactEmail`, so the email subject and footer follow. Add the variable to `.env.example`.
- **Alternatives:** Separate frontend and backend variables (two values to keep in sync); a branding table in Postgres (more moving parts for one string); keeping the name in code (the problem being fixed); using `%VITE_COMPANY_NAME%` in `index.html` (Vite leaves the literal placeholder in the built HTML and warns when the variable is unset).
- **Consequences:** One `.env` change renames the UI and the emails, but the frontend needs a rebuild and the API a restart because both read the value at build/start time. The `VITE_` prefix on the server is deliberate: the name is public branding and one variable brands both sides. The initials are derived (split on spaces, hyphens and camel case), so a one-word name falls back to its first two letters.

### 2026-12-02 — Email contact uses copy-to-clipboard instead of `mailto:`

- **Context:** Clicking the published email address did nothing for visitors whose operating system has no default mail application, which is common on Windows. A `mailto:` link silently fails in that case and there is no way for the site to detect it.
- **Decision:** Replace the `mailto:` links in the footer and the consultation form with buttons that copy `CONTACT_EMAIL` to the clipboard. A shared `useCopyToClipboard` hook uses `navigator.clipboard.writeText` and falls back to a hidden `textarea` with `document.execCommand('copy')` when the API is missing or blocked (for example on a plain-HTTP origin). Each button shows a `role="status"` confirmation ("Адресу скопійовано" / "Address copied") for 2.5 seconds, or a readable failure message. The phone number keeps its `tel:` link.
- **Alternatives:** Keeping `mailto:` only (unreliable on machines without a mail client); showing the address as selectable plain text (works everywhere but requires manual selection); a server endpoint that emails the visitor (the form already covers that flow); a browser notification or tooltip (worse support and not announced to screen readers).
- **Consequences:** Visitors no longer get a pre-filled email composer; they copy the address and paste it into their own mail service. The clipboard API needs a secure context, so the legacy fallback matters for LAN testing. The confirmation resets after 2.5 seconds, and the hook is the one place to change if a different duration or a global toast is wanted later.

### 2026-12-02 — Public contact details come from `VITE_*` variables; floating consultation shortcut

> **Superseded in part** (2026-12-02): the consultation email button now copies the address to the clipboard instead of opening `mailto:`; see *Email contact uses copy-to-clipboard instead of `mailto:`*.

- **Context:** The business wanted to change the published phone number and email without editing code, and visitors on `/catalog` and `/calculator` had to scroll a long way to reach the consultation form. The only call-to-action was the floating phone button.
- **Decision:** Read the public contact details in `src/contact.ts` from `VITE_CONTACT_PHONE` and `VITE_CONTACT_EMAIL`, falling back to the current values when a variable is unset or blank. List both in `.env.example`; they are public configuration embedded in the frontend build, not secrets. Add a phone (`tel:`) and an email (`mailto:`) button to the top of the consultation form so the section shows the number, and extend the fixed bottom-right stack with a message button below the phone button that scrolls to `#consultation`. The message button is hidden on `/admin`, which has no consultation form.
- **Alternatives:** Keeping the constants in code (requires a deploy for every number change); reading the values at runtime from an API endpoint (an endpoint and a loading state for two strings); putting them in server-only environment variables (the browser would never see them); a separate "contact" settings table in Postgres (overkill for the MVP).
- **Consequences:** `VITE_*` values are baked in at build time, so changing them needs a rebuild/redeploy, and they are visible in the bundle by design. The deployment must set them next to the `SMTP_*` variables or the built app keeps the defaults. The message button only works on pages that render `ContactForm`; that is currently every public page.

### 2026-12-02 — Consultation form sends through SMTP from the API

- **Context:** Visitors must enter an email and a phone number separately, and the request should reach the business inbox immediately instead of opening the visitor's own email client. The earlier `mailto:` form depended on a configured mail client and could not confirm that anything was sent.
- **Decision:** Add `POST /api/contact` with hand-written validation in `src/contact-validation.ts` and delivery in `src/email.ts` using `nodemailer` over SMTP. `ContactForm` posts `{ name, email, phone, message, topic }`, shows a sending state, a success panel and a readable error, and maps server `fields` back onto the inputs. SMTP settings come from `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `CONTACT_TO_EMAIL` and optional `CONTACT_FROM_EMAIL`; the message is not stored. Missing configuration answers `503 email_not_configured`; provider failures answer `500 internal_error` without leaking SMTP details.
- **Alternatives:** Keeping the `mailto:` flow (no credentials, but unreliable and not direct); a transactional email API such as Resend or SendGrid (another dependency and account, no benefit for one mailbox); storing messages in Postgres (needs an inbox UI, which is outside the MVP); accepting one combined "email or phone" field (the requirement asks for both).
- **Consequences:** Every environment that should send mail needs SMTP credentials; without them the form shows an error while the rest of the app works. `nodemailer` and its types are new dependencies. The app cannot confirm delivery or keep a copy, so the business inbox is the only record. The public email address stays in code; the SMTP password never does.

### 2026-12-02 — Consultation form builds a `mailto:` message instead of sending from the server

> **Superseded** (2026-12-02): the form now sends through `POST /api/contact` and SMTP; see *Consultation form sends through SMTP from the API*.

- **Context:** Visitors should be able to send a message to the published contact email from the Home page, the catalog and the calculator. The project has no email provider, SMTP credentials or message storage, and adding one would require new secrets, a dependency and a decision about where messages are stored.
- **Decision:** Add one reusable `ContactForm` component with name, email-or-phone and message fields, inline validation and a localized email subject per page (Home, catalog, calculator). On submit it builds a `mailto:example@gmail.com` URL with the subject and body pre-filled and shows a confirmation panel with an "Open email client" link and an "Edit message" action. The form is rendered on `/`, `/catalog` and `/calculator`; the direct `mailto:` address is always visible. The email address comes from `src/contact.ts`.
- **Alternatives:** A backend `POST /api/contact` that sends through SMTP or a provider such as Resend (needs credentials, a new dependency, delivery-error handling and tests); storing messages in Postgres for later reading (needs an inbox UI, which is outside the MVP); a plain `mailto:` link only (no structured fields or topic).
- **Consequences:** Sending depends on the visitor having a configured email client; the app cannot confirm delivery and does not keep a copy. If server-side sending is wanted later, add a provider, environment variables and a `POST /api/contact` endpoint, and keep the form UI as the client. The `example@gmail.com` address and phone number are public contact data, not secrets, so they live in code rather than environment variables.

### 2026-12-02 — Expandable equipment cards, floating call button, mobile navigation

- **Context:** Users should be able to read short extra characteristics without leaving the catalog, call the business from any screen with one tap, and use the pages on phones and tablets. The phone number already existed in the footer; the header navigation did not fit narrow screens.
- **Decision:** Add one shared `EquipmentCard` component used by the Home page and `/catalog`. The card keeps the main specs visible and expands an extra details panel below the product when clicked. The click target is an absolutely positioned, transparent `<button>` that covers the card and carries an `aria-expanded`/`aria-controls` pair; card content is `pointer-events-none` and the calculator link is raised above it, so the card stays valid HTML and keyboard accessible. Details are derived only from existing Equipment fields (no new API fields): panel area, W/m², price per Watt; inverter AC output, recommended DC range (0.85–1.25 × `maxAcKw`) and price per kW. Add a fixed bottom-right `tel:` button (label from `i18n`, number from one `PHONE_NUMBER` constant shared with the footer) and collapse the header navigation behind a menu button below `md`.
- **Alternatives:** Using `<details>`/`<summary>` (native but the visual layout and marker styling are harder to control, and jsdom does not toggle it in tests); a button wrapping the whole card (invalid HTML nesting for `dl`/`div` and one very long accessible name); storing the phone number in another env var (it is public contact data, not a secret); adding a component library or router (unnecessary dependencies).
- **Consequences:** The extra characteristics are estimates derived on the client, not catalog data; if the catalog gains real datasheet fields they should replace the derived values. The overlay button means text inside a card is not selectable. The mobile menu is plain React state and resets on navigation because pages do full reloads.

### 2026-12-01 — Public user catalog at `/catalog`, Admin Mode at `/admin`, Home & Calculator pages, dark-gray theme & `UA`/`EN` i18n

- **Context:** The application needed to become user-facing: homeowners/installers should land on a home page explaining what `SolarFit` does and showing Top Sellers (`/`), browse purchasable and installable panels and inverters at `/catalog`, calculate roof layout and mounting BOM at `/calculator`, see a dark-gray (`zinc`) branded `SolarFit` header and footer with contact details (`+380971234567`, `example@gmail.com`), switch between Ukrainian (default) and English, and access Admin Mode via a dedicated header button.
- **Decision:** Keep the routerless `window.location.pathname` dispatch in `apps/web/src/App.tsx` with `/` rendering `HomePage`, `/catalog` rendering `PublicCatalogPage`, `/calculator` rendering `CalculatorPage` (all reading Active Equipment from `GET /api/equipment` via shared `useEquipmentCatalog`), and `/admin` rendering `CatalogPage` behind the Admin Passcode gate. Keep a lightweight `uk`/`en` dictionary in `apps/web/src/i18n.ts` (default `'uk'` in `App.tsx`, `'en'` fallback for standalone component tests) without adding an i18n library. Keep layout/BOM math pure in `apps/web/src/calculator.ts` using glossary constants (`SETBACK_M = 0.3`, `CLAMP_GAP_M = 0.02`, `ROOF_HOOK_SPACING_M = 1.0`) and transparent unit cost estimates (`RAIL_PRICE_PER_M = 18`, `CLAMP_UNIT_PRICE = 3`, `HOOK_PRICE_BY_ROOF = { tiled: 12, metal: 9, flat: 15 }`).
- **Alternatives:** Adding `react-router` and `i18next` dependencies (unnecessary overhead for 3 routes and 2 languages); keeping Admin Mode at `/catalog` (conflicts with user expectation that `/catalog` is the public storefront/catalog).
- **Consequences:** Links and tests pointing to Admin Mode now use `/admin` instead of `/catalog`. Hardware BOM unit prices are frontend estimates until a server-side hardware pricing table or quote snapshot endpoint is added.

### 2026-12-01 — Equipment schema: one table with a type-specific check constraint

- **Context:** Panels and inverters are two kinds of Equipment with different fields, but they are listed, ordered and selected together. The catalog needs archive/restore rather than deletion, and the fields must be enforced below the API so a bad write cannot create a half-filled row.
- **Decision:** One `equipment` table with the shared columns (`id`, `type`, `brand`, `model`, `price`, `is_active`, `created_at`) and the type-specific columns left nullable (`wattage`, `width_mm`, `height_mm` vs `max_ac_kw`, `phases`). A table-level check requires exactly the columns of the row's `type`, plus checks for `type`, `phases` and positive values. `is_active` defaults to `true`; there is no delete path. Index `equipment_type_active_idx` on `(type, is_active)` supports both list queries, which order by `type, brand, model`.
- **Alternatives:** Two tables (`panels`, `inverters`) with a union in the API (duplicated queries, ordering and archive logic for two nearly identical shapes); a JSON `attributes` column (no constraints, weaker typing in `pg`); separate columns without the table-level check (rows could mix panel and inverter fields).
- **Consequences:** Adding a third Equipment Type means a nullable column set plus a new branch in the check, mapper and validator. The check constraint makes the mapper's assumption explicit: a row with a missing type-specific column is corrupt, so mapping throws instead of returning `0`. `numeric` columns come back as strings and are converted at the data boundary.

### 2026-12-01 — Validation errors carry `fields`; one JSON error middleware

- **Context:** The decided error shape was `{ error: { code, message } }`, which cannot tell a form which field failed. The Admin Mode forms need that, and a malformed JSON body would otherwise produce an HTML response from body-parser.
- **Decision:** Keep the shape and extend it only for `validation_error`: `{ "error": { "code": "validation_error", "message": "…", "fields": [{ "field": "price", "message": "…" }] } }`, where `message` repeats the first field message. Add one four-argument error middleware as the last `app.use`: body-parser client errors (`4xx`) become `400 validation_error` with a generic message, anything else becomes `500 internal_error` and is logged. Validation stays hand-written in `equipment-validation.ts` as pure functions that return `{ ok: true, value }` or `{ ok: false, errors }`, and the forms mirror the same rules.
- **Alternatives:** A separate error body per endpoint (inconsistent clients); a validation library such as Zod (a dependency, and the rules are still mirrored by hand in the form); letting body-parser's HTML error page through (breaks the JSON contract and leaks stack traces in development).
- **Consequences:** `fields` is optional, so the earlier decision stays valid for every other error. The middleware returns `400` even for `413`/`415` body-parser statuses. The client currently shows a single message for server errors and does not map `fields` onto inputs (see `frontend.md`). Validation rules exist twice (server and form) and must be changed together.

### 2026-12-01 — Data access: TLS resolution and fail-loud row mapping

- **Context:** The same code connects to a managed Postgres in production and to a local one in development, and `pg` returns `numeric` columns as strings. Mapping a panel row with a silent `?? 0` would hide corrupt data behind a wrong wattage.
- **Decision:** `createPool()` reads `DATABASE_URL` once and caches the pool. TLS is resolved by `resolveSsl`: `sslmode=disable` means no TLS, `sslmode=require|verify-ca|verify-full` means TLS, a `localhost`/`127.0.0.1`/`[::1]` host means no TLS (local servers usually reject SSL negotiation), and every other host gets TLS with `rejectUnauthorized: false` because managed providers use certificates Node does not trust by default. Row mapping is a pure function per shape (`mapEquipmentRow`, `mapAdminEquipmentRow`) that converts `numeric` strings with `Number()` and throws when a type-specific column is null.
- **Alternatives:** Always enabling TLS (breaks a local Postgres); only enabling it when the URL says `sslmode=require` (silently unencrypted against a managed host whose URL omits it); `rejectUnauthorized: true` with a bundled CA (extra configuration for every environment); mapping nulls to `0`/`1` (masks corrupt rows).
- **Consequences:** Managed databases work without editing the connection string. `rejectUnauthorized: false` encrypts but does not verify the server certificate, which is acceptable for the MVP and must be revisited if stricter guarantees are needed. Row-mapping failures surface as `500 internal_error`.

### 2026-12-01 — Migrations and seed runner: tracked SQL, validated idempotent seed

- **Context:** The `equipment` table needs a reproducible migration and sample data without duplicates, and the seeded panels/inverters must not drift from the schema.
- **Decision:** `npm run db:migrate` (`apps/api/src/migrate.ts`) creates `schema_migrations (name, applied_at)` if missing, applies each not-yet-recorded `.sql` file from `apps/api/migrations/` in filename order inside its own transaction, and records it. `npm run db:seed` (`src/seed.ts` with the pure `src/seed-data.ts`) parses `data/seed.json`, validates every field, and inserts rows with `ON CONFLICT (id) DO NOTHING` inside one transaction, so repeated runs are safe. Seed ids are stable slugs; the file uses `dimensionsMm: { width, height }` for panels and the loader converts it to `widthMm`/`heightMm`. The `installQuotes` array in the file is ignored until the quotes table exists. Both scripts are run by hand per environment, never on server start.
- **Alternatives:** Running seed data on every boot (duplicates, slow cold starts); a reset-and-reload seed (destroys data); seeding from SQL literals (no validation, drifts from the API contract); applying all migrations in one transaction (one failure hides which file failed).
- **Consequences:** A fresh environment needs two manual commands. Adding a migration means adding a numbered `.sql` file; never edit one that has been applied. The seed validates its own shape, so a typo fails the command instead of writing a bad row.

### 2026-12-01 — Admin Mode: shared passcode, admin API namespace, no router

- **Context:** Admin Mode was promoted to the MVP. It needs a way to protect catalog writes without building the user accounts, roles and sessions recorded earlier, and it must not change the public calculator catalog contract.
- **Decision:** Use one shared passcode from `ADMIN_PASSCODE`, sent in the `X-Admin-Passcode` header and compared in constant time. The passcode is held in React state only, never in a cookie, `localStorage` or URL. Admin routes live under `/api/admin/equipment` (`GET`, `POST`, `PUT /:id`, `PATCH /:id` with `{ isActive }`) so the public active-only `GET /api/equipment` is untouched. Admin-created equipment gets `crypto.randomUUID()` ids; seeded rows keep stable slugs. The frontend selects `/catalog` with a `window.location.pathname` check instead of adding a router dependency. Request validation is hand-written and shared with the client; malformed JSON is answered with the same JSON error shape. There is no hard delete.
- **Alternatives:** Implementing the decided users/sessions/role login now (more work, contradicts the auth exclusion in the requirements); passing the passcode in a cookie or query string (easier to leak); adding `includeArchived=true` to the public endpoint (risks weakening the public contract); adding React Router (a dependency for one extra page).
- **Consequences:** The earlier 2026-11-30 entries about user accounts, roles and sessions are deferred until an admin-mode requirement needs them. Every admin request carries the passcode; rotating it requires a redeploy/environment change. The passcode is only as strong as its secrecy, which is acceptable for a single shared MVP workspace. Adding more pages later may justify a router. The `equipment` table and `data/seed.json` now exist; install quotes remain unseeded until their table is decided.

### 2026-12-01 — JSON response shape, error shape and read-only catalog API

- **Context:** The README left the success/error JSON shape undecided, and the first product endpoint (`GET /api/equipment`) needed one. The requirements ask for a read-only catalog of panels and inverters for the calculator.
- **Decision:** Successful responses return the named resource, for example `{ "equipment": [...] }`. Errors always return `{ "error": { "code": "internal_error", "message": "Could not load equipment" } }` with the matching HTTP status; codes are stable snake_case strings and messages are safe for users (no stack traces or internal details). The catalog endpoint returns active equipment only, ordered by `type`, `brand`, `model`, and is the only catalog endpoint for the MVP (no write routes).
- **Alternatives:** Bare arrays or bare error strings (harder to extend and to distinguish from success); leaking driver errors (violates the error rules); adding query filters for type (the frontend can split one small list).
- **Consequences:** Every later endpoint must reuse this shape. Hiding inactive items before the admin mode exists means the seed's archived panel is stored but never selectable. The endpoint depends on the `equipment` table from the seeding work; until that migration exists, the route returns `500` at runtime (tests mock the data module).

### 2026-11-30 — Data storage: Neon Postgres from the start

- **Context:** The planned admin-mode feature implies user accounts that must survive restarts and be usable on the deployed app. With in-memory or file storage on free hosting, accounts disappear on every restart/redeploy/sleep.
- **Decision:** Store all application data in a managed PostgreSQL database on Neon (free plan), accessed from the backend only. Local development and the deployed app use the same database technology.
- **Alternatives:** In memory (fast to start, but data is lost on restart and on Render's 15-minute sleep); a JSON file on the server (lost on Render's temporary disk, unsafe for concurrent writes); MongoDB Atlas (viable, but the data is relational: users and roles).
- **Consequences:** Needs a `DATABASE_URL` secret (`.env` locally, environment variable on hosting), the `pg` driver, a schema/migration script and a seed script. Tests that touch data need a database — use a separate Neon branch. Removes the later rewrite of the data layer.

### 2026-11-30 — Hosting: Render free web service

- **Context:** Production runs as one Node.js service (`npm run build && npm start`) that serves both the API and the built frontend.
- **Decision:** Deploy to Render's free web service, built from GitHub, with `npm ci --include=dev && npm run build` as build command and `npm start` as start command. Do not use Render's free PostgreSQL (expires after 30 days).
- **Alternatives:** Any other Node.js host with a free tier; not deploying at all.
- **Consequences:** The service sleeps after 15 minutes without traffic, so the first request takes about a minute; the disk is temporary, which is why data lives in Neon. `PORT` is provided by Render and already supported. Secrets are set in the Render dashboard, never in the repo.

### 2026-11-30 — Seeding from `data/seed.json` via an idempotent script

> **Superseded in part** (2026-12-01): the clause about a first admin account created from environment variables no longer applies — the MVP has no accounts, Admin Mode uses the shared Admin Passcode (see *Admin Mode: shared passcode…* and *Migrations and seed runner…*). `data/seed.json` is no longer empty: it holds the sample equipment, and the quotes in it are still unseeded.

- **Context:** `data/seed.json` holds the sample data, but it must not overwrite real data or create duplicates when loaded more than once.
- **Decision:** Load `data/seed.json` with an explicit `npm run db:seed` script that is safe to run repeatedly (insert-or-skip on stable identifiers). Run it by hand once per environment, not on every server start. The first account (admin) is NOT taken from `seed.json`; its email and password come from environment variables.
- **Alternatives:** Loading the file at every server start (duplicates, slow cold start, surprises in production); seeding only locally (the deployed app has no sample data).
- **Consequences:** Deploying a fresh environment needs one extra manual command. Seed data and the schema must agree with the requirements and the glossary. `data/seed.json` is currently empty and must be filled before this script is useful.

### 2026-11-30 — User and role shape: one `role` per user (provisional)

> **Deferred** (2026-12-01): no user table exists and none is planned for the MVP; Admin Mode is a shared passcode (see *Admin Mode: shared passcode…*). This entry returns only if the product needs real accounts.

- **Context:** The planned admin mode needs to tell administrators from normal users. This shape is expensive to change once queries, tests and UI rely on it.
- **Decision:** A user has exactly one role, stored as a column with the values `admin` or `user` (default `user`). Authorization checks compare that value on the server.
- **Alternatives:** A set of roles per user (more flexible, more expensive everywhere, not needed for a single admin flag); a separate permissions table (overkill for the MVP).
- **Consequences:** Adding a second role later means a schema change and touching every authorization check. **Provisional:** the requirements do not exist yet; if the admin-mode feature needs several roles or per-resource permissions, change this entry before implementing.

### 2026-11-30 — User identity and authentication: UUID ids, httpOnly session cookie

- **Context:** Accounts must be identified in the API and the browser, and admin-only routes must be protected on the server.
- **Decision:** Every user gets an opaque `id` string from `crypto.randomUUID()`. Login creates a server-side session identified by an httpOnly cookie; the frontend never stores credentials or tokens. Planned endpoints: `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`. Protected routes return `401` when not logged in and `403` when the role is insufficient.
- **Alternatives:** JWT in `localStorage` (XSS-exposed, more frontend code); HTTP Basic auth (no logout, poor UX).
- **Consequences:** Needs a `SESSION_SECRET` environment variable and a session store (in the database, so sessions survive restarts). Same-origin setup means no CORS or cookie-domain problems. UUIDs work identically in memory and in Postgres. **Deferred:** Admin Mode uses a shared passcode instead (see 2026-12-01); this entry returns only if the product needs real accounts.

### 2026-11-30 — Data access: one small module, no repository abstraction

- **Context:** Routes must not contain SQL, but the project avoids layers built "for later".
- **Decision:** Keep all database access in one module (for example `apps/api/src/db.ts`) exposing plain functions such as `getUserByEmail` and `listUsers`. Routes call those functions directly.
- **Alternatives:** A generic repository/interface layer per entity (more indirection than the MVP needs); SQL inline in routes (untestable, duplicated).
- **Consequences:** One obvious place to change queries and one place tests can target. Adding a storage backend later would still require touching this module, but not the routes.

### 2026-11-30 — Schema changes: plain SQL migrations, no ORM

- **Context:** The schema must be reproducible locally and on Neon, and kept in version control.
- **Decision:** Keep numbered `.sql` migration files in the repository and apply them with an `npm run db:migrate` script using the `pg` driver. No ORM or query builder for the MVP.
- **Alternatives:** An ORM such as Prisma or Drizzle (more tooling, code generation, extra dependency); changing the schema by hand in the Neon console (not reproducible, drifts from the repo).
- **Consequences:** Migrations are explicit and reviewable, and there is no build step or generated client. Hand-written SQL and parameterized queries are required. Applied migrations must be tracked in a table so the script is idempotent.

### 2026-11-30 — Password hashing with `node:crypto` scrypt

- **Context:** Passwords must never be stored in plain text, and the hosting must build the app without native compilation surprises.
- **Decision:** Hash passwords with `scrypt` from Node's built-in `crypto` module, with a per-password salt.
- **Alternatives:** `bcrypt` or `argon2` (well known, but native builds and an extra dependency); plain text (unacceptable).
- **Consequences:** No new dependency and no native build. Hashing parameters and the stored format (`salt:hash`) must be documented in the code; changing them later requires a rehash-on-login strategy.
