# Architecture

## In one paragraph

The Brew Log is a single HTML file (`app/index.html`, about 220 KB) hosted as a **Claude artifact**. There is no server, database or build step. The log data is embedded in the page as JSON. When the user saves, the page rebuilds its own HTML with the new data and asks the platform to publish it as the next version, and every open copy reloads. Outside Claude (opening the file locally, or any other host) the same code falls back to the browser's `localStorage`.

## What's in the file

| Part | Where | Size | Notes |
|---|---|---|---|
| Head elements | `<head>`, each marked `data-own` | small | Meta, title, Google Fonts links, `#geo` data, `<style>` |
| Country outlines | `<script id="geo" type="application/json" data-own>` | ~57 KB | Detailed outlines of ~45 coffee countries for the Instagram slides, plus Singapore's map position and lon/lat centroids for all countries. Built by `tools/map/build-detail.mjs`. |
| Styles | `<style data-own>` | ~25 KB | Starts with a short design-plan comment. Light and dark themes via `light-dark()` and `data-theme`. |
| App markup | `<div id="app">` | ~60 KB | Header, nav, four `<section class="view">` panels. Includes the static world map SVG (~46 KB, built by `tools/map/build-world.mjs`). |
| Log data | `<script id="state" type="application/json">` | ~8 KB | See `DATA_MODEL.md`. `<` is written as `\u003c`. |
| Main script | `<script id="main">` | ~88 KB | Everything else, wrapped in one `{ }` block. |

## Main script, top to bottom

Section comments look like `/* ---------- name ---------- */`.

| Section | What it does |
|---|---|
| (top) | Helpers: `$`, `$$`, `h()` (escape), date and time formatting, `parseT` (accepts `330`, `3:30`, `3.30`), grind formatting in sixths (`fmtG`), `G()` grinder settings |
| beans left | `stock(bean)`: grams used and left in the current bag, cups left |
| freshness | `fresh(bean)`: resting / opening up / peak / fading / past, by roast level and roast date; `bagCups` |
| pour plan | `plan(dose, water)`: bloom, pour one to 60%, pour two to 100%, pour-speed target; `targetAt` for the timer |
| grind check | `grindCheck(brew)`: reads mouthfeel and flavour into "too fine / too coarse / probably not the grind" |
| advice | `advise(brew)`: ordered suggestions, the next-cup recipe, and the best earlier cup of the same bean |
| recipe form | Read and fill the brew form; ratio and water stay in sync |
| taste | The cup being tasted (`tasting` id), its taste state `cur`, pending-taste chips |
| compass | Draggable SVG taste compass (sour-bitter × weak-strong), redrawn with a `ResizeObserver` |
| timer | Pour timer that highlights the current phase and shows what the scale should read |
| render | All tab rendering: recipe readouts, grind check panel, advice, journal, beans, archive, freshness |
| origins | Country matching (`countryOf`, with aliases like "Columbia"), country stories, varieties, processes, map pins |
| Instagram carousel | Canvas-drawn 1080×1350 slides: cover, one atlas page per country, closing page; caption; a tiny zip writer |
| saving | `buildDoc()` rebuilds the page; `save()` publishes it or writes `localStorage` |
| events | One delegated click handler for the whole page, plus input/change handlers |
| boot | First render, picks the cup to taste, connects platform capabilities |

## How saving works

```
user presses Save ──> save(nextState)
                        ├─ S = nextState; renderAll()            (instant feedback)
                        ├─ no platform? ──> localStorage 'pot-state'
                        └─ art.publish(buildDoc(S))              (new artifact version; all open views reload)

buildDoc(S) = <!DOCTYPE html> + <head>{every [data-own] element}</head>
            + SHELL (the #app markup captured before first render)
            + <script id="state">JSON.stringify(S)</script>
            + <script id="main">{this script's own text}</script>
```

Consequences:
- Anything rendered at runtime is never saved; only `S` is. Static markup must live in `#app` in the source.
- A small view preference survives the reload through `localStorage` keys `pot-view` (tab) and `pot-tasting` (cup being tasted).
- A `conflict` from `publish` means another save won; the page reloads to it and this edit is dropped (rare, single user).

## Platform capabilities

Declared on the artifact: `artifact`, `sample`, `downloads`. Each is requested with `window.claude.use(name)` and may resolve to `null`, so every feature degrades:

| Capability | Used for | When missing |
|---|---|---|
| `artifact` | Publishing a new version on save | Saves go to `localStorage` |
| `sample` | "Ask Claude for a deeper read" button under Next cup | Button hidden |
| `downloads` | Saving carousel PNGs and the .zip | Save buttons hidden; long-press the slide images |

If you add a capability, it must be declared on the artifact first (the owner does this through Claude).

## Fonts

Loaded from Google Fonts: Cormorant Garamond (app headings), Inter (text, slides), IBM Plex Mono (numbers), Noto Serif SC subset for 一杯厚薄. The carousel waits for fonts before drawing; if they fail, it falls back to system fonts.

## Map data

- **World map** (Origins tab and carousel cover): Natural Earth projection of `world-atlas` 110m, cropped to latitudes 62°N to 48°S, 1000 units wide, whole-number relative paths. Country names are on `data-n`; pin positions are in `MAPPIN`.
- **Country outlines** (carousel country pages): `world-atlas` 50m (110m for the largest countries to save space), Mercator fitted to 560×600. Region markers are placed with the stored Mercator scale and translate (`k`, `tx`, `ty`).
- **Region coordinates** (`REG` in the carousel section) are approximate, hand-entered lat/lon for common growing regions. Unknown regions fall back to the country's centre.

To regenerate, see `tools/map/` (`npm install`, then `npm run world` / `npm run detail`), then paste the output into the file. You rarely need to.
