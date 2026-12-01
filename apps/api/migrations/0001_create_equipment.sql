-- Equipment catalog: panels and inverters. Rows are archived (is_active = false),
-- never deleted, so saved quote snapshots stay meaningful.
create table if not exists equipment (
  id text primary key,
  type text not null check (type in ('panel', 'inverter')),
  brand text not null check (length(trim(brand)) > 0),
  model text not null check (length(trim(model)) > 0),
  price numeric(10, 2) not null check (price >= 0),
  wattage integer check (wattage > 0),
  width_mm integer check (width_mm > 0),
  height_mm integer check (height_mm > 0),
  max_ac_kw numeric(5, 2) check (max_ac_kw > 0),
  phases smallint check (phases in (1, 3)),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  check (
    (type = 'panel' and wattage is not null and width_mm is not null and height_mm is not null
      and max_ac_kw is null and phases is null)
    or
    (type = 'inverter' and wattage is null and width_mm is null and height_mm is null
      and max_ac_kw is not null and phases is not null)
  )
);

create index if not exists equipment_type_active_idx on equipment (type, is_active);
