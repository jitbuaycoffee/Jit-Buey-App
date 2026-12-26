# Working on the Brew Log

## The one rule: never lose the owner's log

The app saves by **republishing its whole page** with the data embedded in it. That means:

- The live artifact always has the newest beans and cups.
- `app/index.html` in this repo is a snapshot. It is out of date the moment the owner logs a cup.
- If anyone publishes the repo's file as-is, every cup logged since the snapshot is gone from the live app (old versions can still be recovered from the artifact's history, but avoid needing to).

So **before every publish, merge the live data into your file** with `tools/merge_live_state.py`. Never hand-edit the `<script id="state">` block unless you're migrating data on purpose, and say so in the pull request.

## Workflow

1. Branch from `main`: `feature/<short-name>` or `fix/<short-name>`.
2. Edit `app/index.html`. It's one file on purpose (see `docs/ARCHITECTURE.md`).
3. Test locally: open `app/index.html` in Chrome or Safari, desktop and a phone-width window (about 390 px). Check:
   - no errors in the browser console
   - all four tabs render; light and dark mode both read well
   - logging a brew, tasting it, adding and archiving a bean all still work
   - the Origins carousel still builds (5 slides with the current data)
4. Note what changed in `CHANGELOG.md` under "Unreleased". If you made a design or product choice, add it to `docs/DECISIONS.md`.
5. Open a pull request. Describe what a user will notice, and anything that touches saved data.

## Publishing (owner, through Claude)

Only the owner's Claude account can publish to the live artifact. In a Claude chat with the artifact tools:

1. Ask Claude to read the live artifact's `index.html` (slug `61c0d51d-ba10-4fc3-b54e-23bf296456e6`) and save it as `live.html`.
2. Run `python3 tools/merge_live_state.py live.html app/index.html` on the `main` branch's file.
3. Ask Claude to publish `app/index.html` to the same artifact, in patch mode.
4. Commit the merged file back to `main` so the repo snapshot is fresh: `chore: sync live data <date>`.

If the publish reports that the page changed since it was read, the owner saved something in between: read it again and repeat from step 1.

## Rules for code in `app/index.html`

These come from the platform the app runs on (Claude artifacts) and from how it saves:

- **Single file, no build.** Markup, CSS and the main script stay inline. Only Google Fonts load from outside. Scripts may come from cdnjs, jsdelivr or unpkg if ever needed, pinned to an exact version.
- **No network calls** to other sites (blocked by the page's security policy). No `alert`, `confirm` or `prompt`; build dialogs into the page.
- **Never put saved or user-typed text into HTML unescaped.** Use the `h()` helper or `textContent`.
- **The main script must not contain the literal text `</script>`.** Write `<\/script>` instead. `buildDoc()` copies the script's own text into the saved page.
- **Head elements that must survive a save need `data-own`.** `buildDoc()` only copies elements marked `data-own` into the saved page's `<head>`.
- **`#app` is captured before first render** (`SHELL`). Put static markup inside `#app` in the HTML; render dynamic parts into containers with JavaScript. Don't change static markup at runtime, or the change gets saved into every future version.
- **Save only on a user action** (a button press), never on page load or while typing.
- Keep the brand: see `docs/BRAND.md`. The in-app UI and the Instagram slides use different palettes on purpose (for now).

## Commit messages

Short and plain: `feat: add frozen-bag toggle`, `fix: callout overlaps key facts box`, `docs: explain grind sixths`, `chore: sync live data 26 Dec`.
