# Data model

All saved data is one JSON object, `S`, embedded in `app/index.html` as `<script id="state" type="application/json">`. Nothing else is saved, apart from two small view preferences in the browser's `localStorage` (`pot-view`, `pot-tasting`) and, outside Claude, the whole state under `pot-state`.

```json
{
  "sample": false,
  "beans":   [ Bean, ... ],
  "brews":   [ Brew, ... ],
  "grinder": { "name": "...", "ref": 9.333, "refNote": "..." }
}
```

## Bean

| Field | Type | Meaning |
|---|---|---|
| `id` | string | `b` + base-36 time + random, e.g. `bmx4p2n9qlps`. Never reuse. |
| `name` | string | Required. e.g. "El Diviso" |
| `roaster` | string | Free text. CMCR and Common Man Coffee Roasters are counted as one roaster on the Origins tab. |
| `origin` | string | Country, free text. Matched to the map by name or alias (e.g. "Columbia" → Colombia, "Hawaii" → United States). Blank or unknown = not on the map. |
| `region` | string | Free text. Matched against known growing regions for map markers (e.g. Huila, Guji, La Asunta). |
| `variety` | string | Free text; split on `,` `/` `&` `+` `and` for the varieties list. |
| `process` | string | One of Washed, Natural, Honey, Anaerobic, Wet-hulled, Other |
| `roast` | string | One of Light, Medium-light, Medium, Medium-dark, Dark. Drives temperature advice and freshness windows. |
| `roastDate` | `YYYY-MM-DD` | Drives freshness. Optional. |
| `notes` | string | The roaster's tasting notes from the bag |
| `bag` | number, grams | Bag weight. 0 or missing = beans-left tracking off. |
| `bagSince` | number, ms epoch | Set when the user ticks "Fresh bag". Only cups after this count against the bag. Missing = count all cups of this bean. |
| `archived` | boolean | Finished or set aside. Hidden from the beans picker; listed in the Archive. Set automatically when a saved brew takes the bag to 0 g. |
| `archivedOn` | `YYYY-MM-DD` | When it was archived |

## Brew (a cup)

| Field | Type | Meaning |
|---|---|---|
| `id` | string | `w` + base-36 time + random |
| `ts` | number, ms epoch | When the brew was saved. Older cups may not have it. |
| `date` | `YYYY-MM-DD` | Brew date (editable) |
| `beanId` | string | → `Bean.id` |
| `brewer` | string | V60, Kalita Wave, Origami, Chemex, Kono, April, Other |
| `dose` | number, g | Coffee weight |
| `water` | number, g | Total water. Ratio is `water / dose` (not stored). |
| `grind` | number | **Fellow Ode Gen 2 dial, 1 (fine) to 11 (coarse), in sixths**, stored to 3 decimals: 9 = 9, 9.167 = 9⅙, 9.333 = 9⅓, 9.5 = 9½, 9.667 = 9⅔, 9.833 = 9⅚. Thirds are the dial's dots (clicks); sixths are half-clicks between dots. Values outside 1–11 are shown as "old scale". |
| `temp` | number, °C | Water temperature |
| `pours` | number | Pours including the bloom |
| `bloom` | number, s | Bloom time |
| `flow` | number, g/s | Pour speed as the scale shows it. 0 = not recorded. |
| `time` | number, s | Total brew time. 0 = not recorded. Typed as `330` → 3:30. |
| `tasted` | boolean | `false` = brewed, waiting to be tasted. Missing or `true` = tasted. |
| `x` | number, −1…1 | Taste compass: −1 sour (under-extracted) … +1 bitter (over-extracted) |
| `y` | number, −1…1 | Taste compass: −1 weak (po̍h) … +1 strong (kāu) |
| `body` | −1, 0, 1 or null | Mouthfeel: thin, just right, thick. Null = not set. |
| `tags` | string[] | Any of: Sour, Bitter, Astringent, Flat, Hollow, Watery, Heavy, Muddy, Sweet, Juicy, Clean, Balanced |
| `rating` | number, 0–5 in 0.5 steps | 0 = not rated |
| `notes` | string | Tasting notes |

## Grinder

| Field | Meaning |
|---|---|
| `name` | Display name, currently "Fellow Ode Gen 2 · upgraded burrs" |
| `ref` | The owner's reference setting (currently 9.333 = 9⅓), used as the start point for new beans and old-scale cups |
| `refNote` | Which cup the reference came from |

## Derived, never stored

Ratio, beans left, cups left, freshness phase, grind check, suggestions, the next-cup recipe, distances to Singapore, and everything on the Origins tab are recalculated from `S` on every render.

## Changing the schema

- Add fields; don't rename or remove them. Old cups must keep working (the code already treats missing `tasted`, `ts`, `flow`, `body` and `bagSince` safely).
- If a migration is unavoidable, write it as a one-off transform on the JSON, run it on the **live** data (see `CONTRIBUTING.md`), and note it in `CHANGELOG.md` and `DECISIONS.md`.

## History of data fixes

- 10 Dec 2026: cups logged with grind 23–25 (the app's old default numbers) were set to 9⅔, as the owner confirmed they were all brewed at 9⅔. The 9 Dec El Diviso cup logged as "9.2" was set to 9⅓.
