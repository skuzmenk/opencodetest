# Backend

The backend lives in `apps/api`: Node.js with Express 5 and TypeScript, run directly from the `.ts` files.

## Current structure

- `src/server.ts` builds the Express `app`, declares the routes and the JSON error middleware, and exports `app` so tests can use it without a network port. It starts listening only when the file is run directly (`import.meta.main`).
- `src/db.ts` is the only module that contains SQL: the connection pool, the row mappers and plain functions (`listActiveEquipment`, `listAllEquipment`, `createEquipment`, `updateEquipment`, `setEquipmentActive`, `equipmentTypeById`, `insertEquipmentIfMissing`).
- `src/admin-auth.ts` exports `requireAdminPasscode`, the middleware that guards every `/api/admin` route.
- `src/equipment-validation.ts` holds the hand-written request validation as pure functions that take an untrusted body and return `{ ok: true, value }` or `{ ok: false, errors }`.
- `src/contact-validation.ts` validates the consultation form (`name`, `email`, `phone`, `message`, optional `topic`) with the same result shape.
- `src/email.ts` reads the SMTP settings, builds the consultation email and sends it with `nodemailer`; a missing configuration throws `EmailNotConfiguredError`.
- `src/migrate.ts` applies the numbered `.sql` files in `migrations/` and records them in `schema_migrations`; `src/seed.ts` with `src/seed-data.ts` loads `data/seed.json`.
- In development Node.js runs the TypeScript files directly (`node --watch`); `npm run build` compiles them to `dist/`.
- In production (`npm start` runs `dist/server.js`) Express also serves the built frontend from `apps/web/dist` (`serveFrontend`). Every non-`/api` GET request gets `index.html`.
- The port comes from `PORT`, then `API_PORT`, then 3001.
- Tests live next to the code (`src/*.test.ts`).

## Growth and data access

- Keep the API in `server.ts` while it stays small; split it into a router per resource when a section becomes hard to read, and record the decision in `decisions.md`. Do not add layers "for later".
- All database access stays in `db.ts` and is reached through plain functions; routes never contain SQL and there is no repository abstraction.
- Schema, tables and relations are described in `data-model.md`. Migrations are numbered `.sql` files applied by `npm run db:migrate`; sample data is seeded by `npm run db:seed` from `data/seed.json`.
- Routes map database errors to user-safe responses; a `null` from a data function means "not found" and answers `404`.

## API endpoints

| Method | Path | Request body | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/api/version` | — | `200 { name, version }` | — |
| GET | `/api/equipment` | — | `200 { equipment: [...] }` (Active Equipment only) | `500` |
| POST | `/api/contact` | `{ name, email, phone, message, topic? }` | `200 { contactMessage: { sent: true } }` | `400`, `500`, `503` |
| GET | `/api/admin/equipment` | — | `200 { equipment: [...] }` (active and archived) | `401`, `500` |
| POST | `/api/admin/equipment` | panel or inverter fields (below) | `201 { equipment }` | `400`, `401`, `500` |
| PUT | `/api/admin/equipment/:id` | same fields, `type` may only repeat the stored type | `200 { equipment }` | `400`, `401`, `404`, `500` |
| PATCH | `/api/admin/equipment/:id` | `{ isActive: boolean }` — `false` archives, `true` restores | `200 { equipment }` | `400`, `401`, `404`, `500` |

**Request bodies.** A panel is `{ type: 'panel', brand, model, price, wattage, widthMm, heightMm }`; an inverter is `{ type: 'inverter', brand, model, price, maxAcKw, phases }`. `brand` and `model` must be non-empty text (trimmed), `price` a number `>= 0` with at most 2 decimals, `wattage`/`widthMm`/`heightMm` positive whole numbers, `maxAcKw` a number `> 0` with at most 2 decimals, `phases` `1` or `3`. Fields that do not apply to the given `type` are rejected rather than ignored. `isActive` is ignored on create and update; a new item starts active and is archived through `PATCH`.

**Responses.** Panels are `{ id, type: 'panel', brand, model, price, wattage, widthMm, heightMm }` and inverters are `{ id, type: 'inverter', brand, model, price, maxAcKw, phases }`, listed ordered by `type`, `brand`, `model`. Admin responses add `isActive`; the public `/api/equipment` response deliberately does not, so the calculator contract stays narrow. `id` is a stable string: a slug for seeded rows, `crypto.randomUUID()` for admin-created rows.

**Admin authentication.** Every `/api/admin` route requires the shared passcode from `ADMIN_PASSCODE`, sent in the `X-Admin-Passcode` header and compared in constant time. A missing or wrong passcode, or an unset `ADMIN_PASSCODE` (which also logs a configuration error), answers `401 { error: { code: 'unauthorized', message } }` and changes nothing. There are no user accounts or sessions.

**Consultation messages.** `POST /api/contact` requires non-empty `name` (max 120), `email` (valid address, max 254), `phone` (7–15 digits, only `+ ( ) . -` and spaces, max 40) and `message` (max 4000); `topic` is optional (max 200) and records which page sent the request. The message is handed to SMTP in the background: the endpoint answers as soon as the input is valid and the SMTP configuration exists, without waiting for the mail server. Delivery failures are logged and do not change the response; the message is not stored. The transport sets no connection, greeting or socket timeout. A missing SMTP configuration answers `503 { error: { code: 'email_not_configured', message } }` and logs the missing variable names. An unexpected error while starting delivery answers `500 internal_error` without exposing SMTP details.

**Error shape.** `{ "error": { "code": "…", "message": "…" } }`, with stable `snake_case` codes: `validation_error` (`400`), `unauthorized` (`401`), `not_found` (`404`), `internal_error` (`500`), `email_not_configured` (`503`). Messages are safe for users; internal details are logged, never sent. Validation errors add `fields`, a list of `{ field, message }` naming each invalid input; `message` repeats the first one.

**Planned but not implemented** (see `decisions.md`): `POST /api/quotes`, `GET /api/quotes`, `DELETE /api/quotes/:id`.

## Rules

- Every route starts with `/api/...` so the Vite proxy forwards it and production uses one origin.
- Validate request input (body, params, query) before using it. Answer `400` with a field-level JSON error for invalid input, `404` for a missing resource, `401` for a route called without a valid Admin Passcode. Never leak stack traces to clients.
- Use the JSON response and error shape above for every endpoint.
- Register the passcode middleware only on `/api/admin`, so public routes stay open.
- Keep one JSON error middleware as the last `app.use`, so body-parser failures (malformed JSON, oversized bodies) answer with the JSON error shape instead of an HTML page. Express 5 forwards errors thrown in `async` handlers to it.
- Import relative files with the `.ts` extension (for example `import { app } from './server.ts'`). Use only erasable TypeScript syntax: no `enum`, no `namespace`, no constructor parameter properties.
- Keep `export const app`, `serveFrontend` and the `import.meta.main` check in `apps/api/src/server.ts`, so tests import the app without opening a port and production can serve the frontend.
- Do not add a database, ORM, authentication or other dependency unless the requirements need it and a decision in `decisions.md` explains why.
- Secrets and connection strings come from environment variables (`DATABASE_URL`, `ADMIN_PASSCODE`, `SMTP_*`, `CONTACT_TO_EMAIL`, see `README.md`).

### Known gaps

- A request to an unknown `/api/...` path falls through to Express's default `404` response, which is HTML, not the JSON error shape.
- Values inside the database column limits but outside the validation rules (for example a `price` with more than 8 integer digits, or `maxAcKw` above `999.99`) reach Postgres and answer `500 internal_error` instead of `400 validation_error`.
- `POST /api/contact` is public and has no rate limiting or CAPTCHA, so a determined client could use it to send many messages.

## Tests

- Vitest and Supertest, next to the code (`*.test.ts`).
- Every endpoint: success path, invalid input, unauthorized and not-found cases.
- Route tests mock `src/db.ts`, so they run without a database; SQL and the schema are only exercised by the migration/seed scripts and the Playwright flow against a real database.
- `POST /api/contact` tests mock `src/email.ts`, so no SMTP server is needed; `src/email.test.ts` covers configuration parsing and email content without sending.
- `e2e/catalog.spec.ts` needs `DATABASE_URL`, `ADMIN_PASSCODE` and a migrated, seeded database, and skips itself otherwise.
