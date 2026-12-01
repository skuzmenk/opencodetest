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

The starter contains infrastructure only, with no product features.

| Part | Location | Technology |
| --- | --- | --- |
| Frontend | `apps/web` | React 19, TypeScript, Vite, Tailwind CSS 4 |
| Backend | `apps/api` | Node.js, Express 5, TypeScript |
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

- A failed request answers with JSON and the correct HTTP status code: `400` for invalid input, `404` for a missing resource, `401` when a protected route is called without a valid session, `403` when the role is insufficient.
- Never send stack traces or internal error text to the client.
- The exact JSON body shape for errors (and for successful responses) is **not decided yet**. Decide it before the first product endpoint is added and record it in `decisions.md`; then every endpoint uses it.

### Validation

- The backend validates request input (body, params, query) before using it and answers `400` when it is invalid.
- The frontend shows the validation problem next to the field and never relies on browser defaults alone.
- Whether validation is hand-written or uses a library is **not decided yet**. Record the choice in `decisions.md` before the first validated form or endpoint.

### Configuration and environment

- Secrets and environment-specific values come from environment variables. Never hard-code them, never commit `.env`, and keep `.env.example` up to date with variable names and fake values.
- Known variables:

  | Variable | Used by | Meaning |
  | --- | --- | --- |
  | `PORT` | backend | Port to listen on in production; the hosting platform sets it. |
  | `API_PORT` | backend | Port used when `PORT` is not set (development, Playwright). |
  | `WEB_PORT` | frontend | Vite dev server port. |
  | `DATABASE_URL` | backend | Postgres connection string (decided storage, not used in code yet). |
  | `SESSION_SECRET` | backend | Signs the session cookie (decided authentication, not used in code yet). |

- Development, tests and production use the same code paths; only the variables differ.

### Data

All data is stored in Postgres (see `data-model.md` and `decisions.md`) and reached through the backend only. The browser never talks to the database.

## Open decisions

Choose the simplest option that works, decide it with the architect, and record it in `decisions.md`.

- **API design** — resources, URLs, request/response shapes, error format.
- **Backend structure** — when and how to split `server.ts` (routers, modules, validation).
- **Frontend structure** — pages, component folders, routing (whether you need a router at all).
- **State management** — React state and props first; add more only if needed.
- **Validation** — hand-written checks or a validation library.
- **Authentication** — only if your requirements really need it; the session mechanism is already decided in `decisions.md`.
- **Deployment** — the host is decided (Render), but nothing has been deployed yet.

## How to record a decision

Add an entry to the top of `decisions.md` for every significant decision: new endpoints, data model, storage, dependencies, folder structure. Mark an older entry **Superseded** instead of rewriting it.
