# Roadmap and known issues

Ideas the owner has raised or that came up while building. Not commitments; check with the owner before starting one.

## Ideas

- **Frozen-bag switch** that pauses a bag's freshness clock while it's in the freezer.
- **Roaster's own rest advice** per bean (some roasters print it), overriding the roast-level window.
- **Mark half-click cups** in the Journal, to see if half-click settings taste less consistent (the Ode's dial can slip).
- **App UI on Identity v1**: move the four tabs from the Bible v2 palette (cream, porcelain green, Cormorant) to Identity v1 (Kosong, Kopi O, Po̍h, Inter). See `BRAND.md`.
- **Real porcelain green**: the Bible v2 accent is still a stand-in; pick it from real kopitiam cups or tiles.
- **Edit a saved brew's recipe** (dose, water, etc.). Today only taste, grind and total time can be changed after saving.
- **Lab note export**: an Instagram card for a single cup ("Lab note #00X"), feeding the Monday lab-note slot in the launch plan.
- **Content tie-in**: the Content ideas bank's "coffee adventure across countries" series can use the Origins carousel directly.
- **Cafés as well as beans** on the Origins map (the ideas bank mentions cafés).

## Known issues

- Grind values outside 1–11 show as "old scale" (none left after the 10 Dec migration, but the code still handles them).
- Region markers on the carousel use a hand-entered list (`REG`); unknown regions fall back to the country's centre.
- The carousel doesn't draw a country outline for the United States (Hawaii would make it unreadable); it shows labels only.
- Beans with no origin country (for example blends) don't appear on the map or in the carousel.
- Very long bean names can push a carousel callout into the next; there's room for about four callouts per country page.
