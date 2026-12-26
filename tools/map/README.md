# Map tools

Regenerate the map data embedded in `app/index.html`. You rarely need this; only if you change the projection, crop or country list.

```bash
cd tools/map
npm install
npm run world    # writes map.json: world map paths, pin positions, tropic lines (Origins tab)
npm run detail   # writes detail.json: country outlines for the carousel, Singapore position, centroids
```

Then paste the output into `app/index.html`:
- `map.json` → the `<g class="land">` paths and the `MAPPIN`, `TROP`, `MAPH` constants in the origins section
- `detail.json` → the `<script id="geo">` block in the head

Data: world-atlas 2.0.2 (Natural Earth, public domain), d3-geo, topojson-client.
