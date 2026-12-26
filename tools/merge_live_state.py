#!/usr/bin/env python3
"""Put the live log data into the repo's app before publishing.

The Brew Log saves by republishing its whole page, so the live artifact holds
the newest beans and cups. The copy in this repo goes stale as soon as the
owner logs a cup. Before publishing app/index.html, run:

    python3 tools/merge_live_state.py live.html app/index.html

live.html   the page as it is live now (download it from the artifact,
            or ask Claude to read the artifact's index.html)
app/index.html  the repo's app with your code changes

It replaces only the <script id="state"> block in app/index.html with the one
from live.html, checks both parse as JSON, and prints a short summary. Code,
styles and map data in app/index.html are left as they are.
"""
import json
import re
import sys

PAT = re.compile(r'(<script id="state" type="application/json">)(.*?)(</script>)', re.S)


def state_of(html, name):
    m = PAT.search(html)
    if not m:
        sys.exit(f"No state block found in {name}")
    raw = m.group(2)
    try:
        data = json.loads(raw.replace('\\u003c', '<'))
    except ValueError as e:
        sys.exit(f"State in {name} is not valid JSON: {e}")
    return m, raw, data


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    live_path, app_path = sys.argv[1], sys.argv[2]
    live = open(live_path, encoding='utf-8').read()
    app = open(app_path, encoding='utf-8').read()
    _, live_raw, live_data = state_of(live, live_path)
    m, _, app_data = state_of(app, app_path)
    out = app[:m.start(2)] + live_raw + app[m.end(2):]
    open(app_path, 'w', encoding='utf-8').write(out)
    print(f"Merged live data into {app_path}")
    for key in ('beans', 'brews'):
        print(f"  {key}: repo had {len(app_data.get(key, []))}, now {len(live_data.get(key, []))}")
    print(f"  grinder: {live_data.get('grinder')}")


if __name__ == '__main__':
    main()
