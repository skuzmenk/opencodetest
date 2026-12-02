# Architecture

This folder records **how** the application is built and **why**. Keep it short and up to date: `docs/architecture/README.md` and `docs/architecture/decisions.md` are loaded into every AI session through `opencode.jsonc`, and anyone who reviews your project will read them too.

## Files in this folder

| File | What it holds |
| --- | --- |
| `README.md` | This overview: parts of the system, how they talk, cross-cutting rules. |
| `data-model.md` | Tables, relations and keys. |
| `backend.md` | Backend structure, API endpoints and backend rules. |
| `frontend.md` | Frontend structure and frontend rules. |
| `decisions.md` | The decision log: every significant decision and why it was made. |

## Parts of the system

The equipment catalog (`GET /api/equipment` for Active Equipment and `/api/admin/equipment` for Admin Mode), the consultation form (`POST /api/contact` over SMTP), plus the frontend Home page (`/`), public user catalog (`/catalog`), Roof & Installation Calculator (`/calculator`), bilingual `UA`/`EN` dark-gray shell with a configurable company header/footer, and passcode-protected Admin Mode (`/admin`, reached by direct URL) are implemented. Install quotes persistence (`POST/GET/DELETE /api/quotes`) is not built yet.

| Part | Location | Technology |
| --- | --- | --- |
| Frontend | `apps/web` | React 19, TypeScript, Vite, Tailwind CSS 4 |
| Backend | `apps/api` | Node.js, Express 5, TypeScript |
| Database | Neon Postgres | `pg` driver, numbered SQL migrations (see `data-model.md`) |
| Email delivery | `apps/api/src/email.ts` | `nodemailer` over SMTP, configured by environment variables |
| Unit tests | `apps/*/src/**/*.test.ts(x)` | Vitest, React Testing Library, Supertest |
| End-to-end tests | `e2e/` | Playwright |
| Workspace | root `package.json` | npm workspaces |

The current structure of each app is described in `frontend.md` and `backend.md`.

## How the applications communicate

```
Browser ──► Vite dev server (localhost:5173) ──/api/*──► Express (localhost:3001)
```

- The frontend uses relative URLs such as `fetch('/api/version')`.
- In development, the Vite proxy (`apps/web/vite.config.ts`) forwards every `/api/*` request to Express. The browser sees a single origin, so no CORS setup is needed.
- Ports can be changed with the `API_PORT` and `WEB_PORT` environment variables.
- In production there is no Vite: Express serves the frontend and the API from the same origin, so relative `/api` URLs keep working and still no CORS is needed. The whole application deploys as one Node.js web service (build: `npm run build`, start: `npm start`). See `decisions.md`.

The API surface is listed in `backend.md`.

## Cross-cutting rules

These rules apply to every part of the application, not just one app.

### Errors

- A failed request answers with JSON and the correct HTTP status code: `400` for invalid input, `401` when a protected route is called without a valid Admin Passcode, `404` for a missing resource, `500` for an internal failure, `503` when a required service (currently email delivery) is not configured.
- Never send stack traces or internal error text to the client.
- The body shape is `{ "error": { "code": "…", "message": "…" } }` with stable `snake_case` codes (`validation_error`, `unauthorized`, `not_found`, `internal_error`, `email_not_configured`). Validation errors add `fields: [{ field, message }]`. Successful responses wrap the resource, for example `{ "equipment": [...] }`. See `backend.md` and `decisions.md`.

### Validation

- The backend validates request input (body, params, query) before using it and answers `400` with per-field details when it is invalid.
- The frontend shows the validation problem next to the field and never relies on browser defaults alone.
- Validation is hand-written in `apps/api/src/equipment-validation.ts` and `apps/api/src/contact-validation.ts` and mirrored in the forms, with no validation library. Keep the two in step when a rule changes.

### Configuration and environment

- Secrets and environment-specific values come from environment variables. Never hard-code them, never commit `.env`, and keep `.env.example` up to date with variable names and fake values.
- Known variables:

  | Variable | Used by | Meaning |
  | --- | --- | --- |
  | `PORT` | backend | Port to listen on in production; the hosting platform sets it. |
  | `API_PORT` | backend | Port used when `PORT` is not set (development, Playwright). |
  | `WEB_PORT` | frontend | Vite dev server port. |
  | `DATABASE_URL` | backend | Postgres connection string, read by `apps/api/src/db.ts` and by `db:migrate` / `db:seed`. |
  | `ADMIN_PASSCODE` | backend | The shared Admin Passcode sent in `X-Admin-Passcode`. Unset means every admin request answers `401`. |
  | `VITE_COMPANY_NAME` | frontend, backend | Public company name in the header, footer, Home page and page title, and in the consultation email subject. The API reads the same variable. Defaults to `SolarFit`. |
  | `VITE_CONTACT_PHONE` | frontend | Public phone number shown in the footer, the floating call button and the consultation form. Embedded in the frontend build, so not a secret. Defaults to `+380971234567`. |
  | `VITE_CONTACT_EMAIL` | frontend | Public email address shown in the footer and the consultation form. Embedded in the frontend build, so not a secret. Defaults to `example@gmail.com`. |
  | `SMTP_HOST` | backend | SMTP server for the consultation form, for example `smtp.gmail.com`. Unset means `POST /api/contact` answers `503`. |
  | `SMTP_PORT` | backend | SMTP port; defaults to `587`. Port `465` enables implicit TLS. |
  | `SMTP_USER` | backend | SMTP login (usually the sending mailbox). |
  | `SMTP_PASS` | backend | SMTP password or app password. Never committed. |
  | `CONTACT_TO_EMAIL` | backend | Inbox that receives consultation messages, for example `example@gmail.com`. |
  | `CONTACT_FROM_EMAIL` | backend | Optional `From` address; defaults to `SMTP_USER`. |
  | `SESSION_SECRET` | — | Deferred with the user accounts it belongs to; not used by the code. |

- Development, tests and production use the same code paths; only the variables differ.

### Data

All data is stored in Postgres (see `data-model.md` and `decisions.md`) and reached through the backend only. The browser never talks to the database.

## Open decisions

Choose the simplest option that works, decide it with the architect, and record it in `decisions.md`.

- **Install quotes** — the `install_quotes` table shape and the format of the stored calculation snapshot.
- **Calculator rules** — how panels are fitted (setbacks, clamp gaps, rows and columns), how the hardware BOM and its prices are derived, and where those constants live.
- **Deployment** — the host is decided (Render), but nothing has been deployed yet; the database host in `.env.example` still needs to be reconciled with the Neon decision.

## How to record a decision

Add an entry to the top of `decisions.md` for every significant decision: new endpoints, data model, storage, dependencies, folder structure. Mark an older entry **Superseded** instead of rewriting it.
