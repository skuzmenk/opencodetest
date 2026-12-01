# Data model

> **Status:** the `equipment` table is implemented (migration `0001_create_equipment.sql`). Tables for user accounts, sessions and install quotes are **not** implemented; they are marked below.

## Storage

- PostgreSQL, reached from the backend only (see `decisions.md`, 2026-11-30).
- Schema changes are numbered `.sql` migrations applied with `npm run db:migrate`, which records applied files in `schema_migrations`. No ORM.
- Sample data lives in `data/seed.json` and is loaded with the idempotent `npm run db:seed`.
- All access goes through `apps/api/src/db.ts`; routes call its plain functions and contain no SQL.

## Tables

### `equipment`

Panels and inverters share one table; `type` decides which columns apply. Archived rows stay in the table and are hidden from the public catalog.

| Column | Type | Key / notes |
| --- | --- | --- |
| `id` | `text` | Primary key. Stable slug for seeded rows, `crypto.randomUUID()` for admin-created rows. Never reused. |
| `type` | `text` | `'panel'` or `'inverter'` (check constraint); cannot change after creation. |
| `brand` | `text` | `not null`, non-empty after trimming. |
| `model` | `text` | `not null`, non-empty after trimming. Duplicate brand + model pairs are currently allowed. |
| `price` | `numeric(10,2)` | `not null`, `>= 0`. Currency is not stored. |
| `wattage` | `integer` | Panels only, `> 0`. |
| `width_mm` | `integer` | Panels only, `> 0`. |
| `height_mm` | `integer` | Panels only, `> 0`. |
| `max_ac_kw` | `numeric(5,2)` | Inverters only, `> 0`. |
| `phases` | `smallint` | Inverters only, `1` or `3`. |
| `is_active` | `boolean` | `not null`, default `true`. `false` = Archived Equipment. |
| `created_at` | `timestamptz` | `not null`, default `now()`. |

Constraints: `type` in `('panel','inverter')`; `phases` in `(1,3)`; and a table-level check requiring exactly the type-specific columns (a panel must set `wattage`, `width_mm`, `height_mm` and must leave `max_ac_kw`, `phases` empty; an inverter the reverse). Index `equipment_type_active_idx` on `(type, is_active)` serves both the ordered public list and the admin list.

There is no hard delete: archiving sets `is_active = false`.

**Mapping.** `pg` returns `numeric` columns as strings, so `db.ts` converts them with `Number(...)`; a row whose type-specific columns are null violates the table check and makes the mapper throw instead of inventing `0` values.

**Provisional, pending the open questions in `docs/requirements.md` §5:** duplicates of brand + model are allowed, no currency is stored with `price`, and the last Active Equipment item of a type may be archived.

### `users`, `sessions` — not implemented

*Deferred.* No table exists and none is planned for the MVP: Admin Mode is a shared Admin Passcode, not a user account (see `decisions.md`, 2026-12-01). The earlier provisional shape (opaque `id`, `email`, scrypt `password_hash`, one `role`, plus server-side sessions referenced by an httpOnly cookie) returns only if the product needs real accounts.

### Install Quote — not defined yet

A saved calculation snapshot (`install_quotes`), holding the project name, roof dimensions, the chosen equipment and the frozen `calculation_snapshot` JSON. Its columns are **not decided**; the `installQuotes` entries in `data/seed.json` are kept for that later feature and are not seeded.

## Seed data

`data/seed.json` is `{ "equipment": [...], "installQuotes": [...] }`. Each equipment entry carries a stable `id`, `type`, `brand`, `model`, `price`, `isActive`, plus `wattage` and `dimensionsMm: { width, height }` for panels or `maxAcKw` and `phases` for inverters. The seed file therefore uses a nested millimetre shape, while the API and the table use `widthMm`/`heightMm` and `width_mm`/`height_mm`; `src/seed-data.ts` validates the file and converts it.

`db:seed` inserts rows that are missing and skips existing ids (`ON CONFLICT (id) DO NOTHING`), so it can run repeatedly. It currently holds 5 panels (1 archived) and 4 inverters; `installQuotes` is ignored.

## Relations

```
equipment   (standalone; no foreign keys yet)
```

There are no foreign keys between catalog equipment and install quotes: a saved quote stores the equipment values it used, so a later archive or edit cannot alter it. There is no hard-delete path that could orphan a quote.

## Keys and naming

- Primary keys are `text` strings, never auto-increment numbers, so the browser and the database agree on ids.
- Column and table names use `snake_case` in SQL, the glossary terms in prose, and the glossary mappings in code (`equipment` → `Equipment`, `is_active` → `isActive`).
