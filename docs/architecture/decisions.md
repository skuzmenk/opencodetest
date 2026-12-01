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

- **Context:** `data/seed.json` holds the sample data, but it must not overwrite real data or create duplicates when loaded more than once.
- **Decision:** Load `data/seed.json` with an explicit `npm run db:seed` script that is safe to run repeatedly (insert-or-skip on stable identifiers). Run it by hand once per environment, not on every server start. The first account (admin) is NOT taken from `seed.json`; its email and password come from environment variables.
- **Alternatives:** Loading the file at every server start (duplicates, slow cold start, surprises in production); seeding only locally (the deployed app has no sample data).
- **Consequences:** Deploying a fresh environment needs one extra manual command. Seed data and the schema must agree with the requirements and the glossary. `data/seed.json` is currently empty and must be filled before this script is useful.

### 2026-11-30 — User and role shape: one `role` per user (provisional)

- **Context:** The planned admin mode needs to tell administrators from normal users. This shape is expensive to change once queries, tests and UI rely on it.
- **Decision:** A user has exactly one role, stored as a column with the values `admin` or `user` (default `user`). Authorization checks compare that value on the server.
- **Alternatives:** A set of roles per user (more flexible, more expensive everywhere, not needed for a single admin flag); a separate permissions table (overkill for the MVP).
- **Consequences:** Adding a second role later means a schema change and touching every authorization check. **Provisional:** the requirements do not exist yet; if the admin-mode feature needs several roles or per-resource permissions, change this entry before implementing.

### 2026-11-30 — User identity and authentication: UUID ids, httpOnly session cookie

- **Context:** Accounts must be identified in the API and the browser, and admin-only routes must be protected on the server.
- **Decision:** Every user gets an opaque `id` string from `crypto.randomUUID()`. Login creates a server-side session identified by an httpOnly cookie; the frontend never stores credentials or tokens. Planned endpoints: `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`. Protected routes return `401` when not logged in and `403` when the role is insufficient.
- **Alternatives:** JWT in `localStorage` (XSS-exposed, more frontend code); HTTP Basic auth (no logout, poor UX).
- **Consequences:** Needs a `SESSION_SECRET` environment variable and a session store (in the database, so sessions survive restarts). Same-origin setup means no CORS or cookie-domain problems. UUIDs work identically in memory and in Postgres.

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
