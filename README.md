# Jit Buay Brew Log

A pour-over coffee journal for **Jit Buay 一杯**, a home-based filter coffee studio in Kovan, Singapore. It logs beans and brews, reads the taste of each cup, and suggests what to change next. It also tracks how much is left in each bag, flags which bag is at its peak, maps every origin tasted, and exports an Instagram carousel in the brand's style.

- **Live app:** https://claude.ai/artifact/D57ofgWESmTA7r9FjEKNjF (private to the owner until shared from that page)
- **Owner:** @jitbuaycoffee
- **Snapshot in this repo:** 26 Dec 2026, 8 beans and 21 cups

## What it does

| Tab | What it's for |
|---|---|
| **Log a cup** | Step 1: measure and brew. Recipe, pour plan with live timer, beans left. Step 2: taste later. Taste compass, mouthfeel, flavour words, rating, notes. Then a grind check and next-cup suggestions. |
| **Journal** | Every cup, newest first, filterable by bean. Cups waiting to be tasted are marked. |
| **Beans** | Freshness tracker ("Brew next"), open bags with grams left, bean details, and an archive of finished bags. |
| **Origins** | World map of tasted origins, a story card per country, varieties and processes, and the Instagram carousel export. |

## Quick start for a collaborator

1. Read, in this order:
   - [`CONTRIBUTING.md`](CONTRIBUTING.md): how to work on it without losing the owner's data
   - [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md): how the single-file app works
   - [`docs/DATA_MODEL.md`](docs/DATA_MODEL.md): every saved field and its units
   - [`docs/BREWING_LOGIC.md`](docs/BREWING_LOGIC.md): the advice rules, pour plan, grind scale and freshness windows
   - [`docs/BRAND.md`](docs/BRAND.md): colours, type and voice
   - [`docs/DECISIONS.md`](docs/DECISIONS.md) and [`CHANGELOG.md`](CHANGELOG.md): why things are the way they are
   - [`docs/ROADMAP.md`](docs/ROADMAP.md): open ideas and known issues
2. Open `app/index.html` in a browser. It runs locally with no build step. Outside Claude it saves to your browser's local storage instead of publishing.
3. Make changes on a branch and open a pull request. The owner publishes to the live app (see "Publishing" in `CONTRIBUTING.md`).

## Repo map

```
app/index.html              The whole app: markup, styles, script, map data and the log data
tools/merge_live_state.py   Copies the live log data into app/index.html before publishing
tools/map/                  Scripts that regenerate the embedded world map and country outlines
tools/brand/                The Jit Buay wordmark and logo lockup artwork (SVG)
docs/                       Architecture, data model, brewing logic, brand, decisions, roadmap
CLAUDE.md                   Working notes for AI coding assistants (Claude Code)
```

## Important

- **The live app is the source of truth for data. This repo is the source of truth for code.** The owner logs cups every day, so the data in `app/index.html` goes stale fast. Always merge the live data in before publishing (see `CONTRIBUTING.md`).
- **Personal data:** `app/index.html` contains the owner's real coffee log (beans, roasters, ratings, notes). There is nothing secret in it, but keep the repo private if you'd rather not share it.
