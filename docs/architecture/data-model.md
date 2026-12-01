# Data model

> **Status:** partially decided. The starter has no database code and no tables yet. This file records the model the decisions already fix; everything marked *provisional* must be confirmed before the first migration.

## Storage

- PostgreSQL on Neon, reached from the backend only (see `decisions.md`, 2026-11-30).
- Schema changes are numbered `.sql` migrations applied with `npm run db:migrate`. No ORM.
- Sample data lives in `data/seed.json` and is loaded with the idempotent `npm run db:seed`.
- All access goes through one small data module in `apps/api/src` (for example `db.ts`); routes call its plain functions and contain no SQL.

## Tables

### `users`

*Provisional columns — the decisions fix the id and the role, not the rest.*

| Column | Type | Key / notes |
| --- | --- | --- |
| `id` | `text` | Primary key. Opaque string from `crypto.randomUUID()`. |
| `email` | `text` | Unique. Login identifier. |
| `password_hash` | `text` | scrypt hash in `salt:hash` format. Never the plain password. |
| `role` | `text` | `'admin'` or `'user'`, default `'user'`. One role per user. |
| `created_at` | `timestamptz` | Default `now()`. |

### `sessions`

*Provisional columns.* A session is stored server-side and referenced by an httpOnly cookie, so sessions survive restarts.

| Column | Type | Key / notes |
| --- | --- | --- |
| `id` | `text` | Primary key. Random, unguessable value sent in the cookie. |
| `user_id` | `text` | `REFERENCES users(id) ON DELETE CASCADE`. |
| `expires_at` | `timestamptz` | Expired sessions are rejected and may be deleted. |

### Application tables (not defined yet)

The requirements need these, but their columns are **not decided**:

- **Equipment** — catalog items of type `panel` (Solar Panel) and `inverter` (Inverter), with the fields from the glossary and `docs/requirements.md`. Admin mode later needs an archived/active flag.
- **Install Quote** — a saved calculation snapshot (`install_quotes`), holding the customer name, roof dimensions, the chosen equipment and the frozen `calculation_snapshot` JSON.

## Relations

```
users 1 ─── n sessions
```

`users` and `sessions` are standalone otherwise. There are no foreign keys between catalog equipment and install quotes yet; the planned snapshot inside an install quote stores the chosen equipment values, so a later catalog change cannot alter a saved quote.

## Keys and naming

- Primary keys are `text` UUIDs for users and sessions; catalog and quote ids follow the same style unless a decision says otherwise.
- Column and table names use `snake_case` in SQL, the glossary terms in prose, and the mappings from the glossary in code (`install_quotes` → `InstallQuote`).
