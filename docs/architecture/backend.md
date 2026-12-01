# Backend

The backend lives in `apps/api`: Node.js with Express 5 and TypeScript, run directly from the `.ts` files.

## Current structure

- The whole API is in `src/server.ts`. It exports the Express `app` (so tests can use it without a network port) and starts listening only when the file is run directly (`import.meta.main`).
- In development Node.js runs the TypeScript file directly (`node --watch`); `npm run build` compiles it to `dist/`.
- In production (`npm start` runs `dist/server.js`) Express also serves the built frontend from `apps/web/dist` (`serveFrontend`). Every non-`/api` GET request gets `index.html`.
- The port comes from `PORT`, then `API_PORT`, then 3001.
- Tests live next to the code (`src/server.test.ts` and similar).

## Growth and data access

- The starter is intentionally a single file. When the application grows, split it step by step (for example a router per resource, or a module for business logic) and record the decision in `decisions.md`. Do not add layers "for later".
- All database access stays in one small module exposing plain functions (for example `getUserByEmail`, `listUsers`). Routes call those functions directly; there is no repository abstraction layer.
- Schema, tables and relations are described in `data-model.md`. Migrations are numbered `.sql` files applied by `npm run db:migrate`; sample data is seeded by `npm run db:seed` from `data/seed.json`.

## API endpoints

| Method | Path | Description | Response |
| --- | --- | --- | --- |
| GET | `/api/version` | API name and version | `200 { name, version }` |
| GET | `/api/equipment` | Active panel and inverter catalog for the calculator | `200 { equipment: [...] }`, `500 { error: { code, message } }` |

`GET /api/equipment` returns panels as `{ id, type: 'panel', brand, model, price, wattage, widthMm, heightMm }` and inverters as `{ id, type: 'inverter', brand, model, price, maxAcKw, phases }`, ordered by `type`, `brand`, `model`. It reads the `equipment` table (active rows only); the migration and seed scripts are the next step and are not implemented yet.

Planned but not implemented (see `decisions.md`): `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`.

## Rules

- Every route starts with `/api/...` so the Vite proxy forwards it and production uses one origin.
- Validate request input (body, params, query) before using it. Answer `400` with a clear JSON error for invalid input, `404` for missing resources, `401` for a protected route without a valid session and `403` for an insufficient role. Never leak stack traces to clients.
- Use one consistent JSON response and error shape across endpoints. The shape is decided once and recorded in `decisions.md`, then applied everywhere.
- Import relative files with the `.ts` extension (for example `import { app } from './server.ts'`). Use only erasable TypeScript syntax: no `enum`, no `namespace`, no constructor parameter properties.
- Keep `export const app`, `serveFrontend` and the `import.meta.main` check in `apps/api/src/server.ts`, so tests import the app without opening a port and production can serve the frontend.
- Express 5 forwards errors thrown in `async` handlers to error middleware; add a single error-handling middleware once arrays of routes need it.
- Do not add a database, ORM, authentication or other dependency unless the requirements need it and a decision in `decisions.md` explains why.
- Secrets and connection strings come from environment variables (`DATABASE_URL`, `SESSION_SECRET`, see `README.md`).

## Tests

- Vitest and Supertest, next to the code (`*.test.ts`).
- Every endpoint: success path, invalid input and not-found cases.
- Tests that touch data use a separate Neon branch (see `decisions.md`).
