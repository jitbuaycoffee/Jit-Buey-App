# Notes for AI coding assistants

Read `README.md`, then `CONTRIBUTING.md` and `docs/ARCHITECTURE.md` before editing. The short version:

- The whole app is `app/index.html`: one file, no build, hosted as a Claude artifact (slug `61c0d51d-ba10-4fc3-b54e-23bf296456e6`).
- **The live artifact holds the newest data.** Before publishing, read the live page and run `python3 tools/merge_live_state.py live.html app/index.html`. Never publish the repo file without doing this. Never rewrite the `<script id="state">` block except for an agreed migration.
- Publish only to that artifact, in patch mode, with `base_version` from a fresh read. On a conflict, read again and redo the merge.
- `buildDoc()` re-creates the saved page from: elements marked `data-own`, the `#app` markup captured before first render, the state, and the main script's own text. So: keep head elements `data-own`; keep static markup static; never write the literal `</script>` inside the main script; escape every saved or typed value with `h()`.
- Saves happen only on a user action.
- Capabilities in use: `artifact`, `sample`, `downloads`. Each may resolve to `null`; keep every feature working without it.
- Brand and voice: `docs/BRAND.md`. Advice rules and units: `docs/BREWING_LOGIC.md`, `docs/DATA_MODEL.md`.
- Grind is the Fellow Ode Gen 2 dial in sixths; the owner's reference is 9⅓.
- Record notable choices in `docs/DECISIONS.md` and user-visible changes in `CHANGELOG.md`.
- Check changes at phone width (about 390 px) and desktop, light and dark, with no console errors.
