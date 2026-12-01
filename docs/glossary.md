# Glossary

> **Status:** draft.

The words of your domain and what exactly they mean in **this** app. AI agents read this file before every task (it is loaded through `opencode.jsonc`). Free models are weak at telling similar words apart — a clear glossary stops them from mixing up your concepts in code, UI and tests.

## How to write it

- One row per term: the word, what it means here, what it must **not** be confused with, and its name in code.
- Add every pair of words that sound alike but mean different things (for example *product* vs *order item*, *user role* vs *job title*).
- Use these exact words everywhere: requirements, UI texts, code, tests. If you rename a term, change it here first.

## Terms

| Term | Meaning in this app | Not to be confused with | In code |
| --- | --- | --- | --- |
| Equipment | A catalog item representing either a solar panel or an inverter available for system sizing. | Hardware / BOM: the mounting rails, clamps, and hooks calculated per roof layout. | `equipment` table, `EquipmentItem` type |
| Active Equipment | An Equipment row with `is_active = true`; it is listed in the calculator catalog and can be selected for new designs. | Archived Equipment: `is_active = false`, hidden from the calculator but kept in the catalog and on saved quotes. | `is_active = true`, `isActive` field in the API |
| Archived Equipment | An Equipment row with `is_active = false`; it cannot be selected for new designs but is never deleted and stays intact on saved quotes. | Active Equipment: selectable in the calculator. | `is_active = false`, `isActive` field in the API |
| Catalog | The full set of panels and inverters, including Archived Equipment, managed in Admin Mode. | Calculator catalog: only Active Equipment returned by the public catalog API for selection. | `equipment` table, `GET /api/equipment` (active only) |
| Solar Panel | A photovoltaic module in the catalog defined by its wattage, price, and physical millimeter dimensions. | Array: the full grid of multiple panels fitted onto a roof plane. | `equipment` table (`type = 'panel'`), `SolarPanel` type |
| Inverter | A catalog device defined by its AC kilowatt capacity and phase count that converts panel DC power for home use. | DC-to-AC Ratio: the calculated sizing metric comparing total panel output to the inverter's limit. | `equipment` table (`type = 'inverter'`), `Inverter` type |
| Install Quote | A saved project record storing a customer name, roof dimensions, selected gear, and a frozen calculation snapshot. | Calculation Snapshot: the nested JSON output inside a quote rather than the full database row. | `install_quotes` table, `InstallQuote` type |
| Homeowner / Installer (User) | Anyone using the public MVP workspace to configure a roof layout and save or delete installation quotes. | Solar Business Owner (Admin): the passcode-protected catalog manager. | Public role (no auth table in MVP) |
| Solar Business Owner (Admin) | The MVP privileged role allowed to add, edit, archive and restore catalog equipment through the passcode-protected catalog page. | Homeowner / Installer: a public user who can only read Active Equipment and manage quotes. | `admin` middleware (passcode check) |
| Admin Passcode | The single shared secret, read from an environment variable, that grants access to the catalog page and admin endpoints. | User password or session: the MVP has no accounts, sessions or roles per user. | `ADMIN_PASSCODE` environment variable, `admin` middleware |
| Admin Mode | The passcode-protected part of the app at `/admin` for managing the Catalog: add, edit, archive and restore Equipment. | Calculator catalog: the public, read-only list of Active Equipment at `/catalog`. | `/admin` route, admin API endpoints |
| Equipment Type | The fixed classification of an Equipment row as either `panel` (Solar Panel) or `inverter` (Inverter); it cannot change after creation. | Equipment: the whole record, not just its type. | `equipment.type`, `type` in the API |
| Roof Dimensions | The raw outer width and height in meters of the available rectangular roof plane entered by the user. | Usable Area: the smaller inner rectangle left after subtracting safety setbacks from all roof edges. | `roof_width_m`, `roof_height_m` columns |
| Setback | The mandatory 0.3-meter safety margin subtracted from every roof edge where panels cannot be placed. | Clamp Gap: the 20-millimeter spacing left between adjacent panels for mounting clamps. | `SETBACK_M` constant |
| Clamp Gap | The 20-millimeter physical spacing reserved between neighboring panels to fit mid-clamps. | Setback: the 0.3-meter perimeter buffer around the outer edges of the roof. | `CLAMP_GAP_M` constant |
| Mid Clamp | A fastener placed between two adjacent panels in the same row to secure both frames to the mounting rail. | End Clamp: a fastener placed only at the outer ends of a panel row. | `midClamps` field (in `calculation_snapshot.bom`) |
| End Clamp | A fastener placed at the left and right ends of every horizontal rail to cap the outer panel edges. | Mid Clamp: a fastener that sits between two neighboring panels inside a row. | `endClamps` field (in `calculation_snapshot.bom`) |
| Roof Hook | A structural bracket anchored into the roof structure every 1.0 meter to support the aluminum mounting rails. | Mounting Rail: the long aluminum bar that runs horizontally across the hooks to hold the panels. | `roofHooks` field (in `calculation_snapshot.bom`) |
| Portrait | Panel orientation where the shorter side runs horizontally and the longer side runs vertically. | Landscape: panel orientation where the longer side runs horizontally and the shorter side runs vertically. | `orientation = 'portrait'`, `Orientation` type |
| Landscape | Panel orientation where the longer side runs horizontally and the shorter side runs vertically. | Portrait: panel orientation where the shorter side runs horizontally and the longer side runs vertically. | `orientation = 'landscape'`, `Orientation` type |
| Total DC kW | The combined maximum power output of all fitted panels measured in direct-current kilowatts. | Max AC kW: the inverter's maximum alternating-current output rating. | `totalDcKw` field vs. `max_ac_kw` column |