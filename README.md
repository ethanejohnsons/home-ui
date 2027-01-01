# home-ui

The shared look of the home apps: plain CSS and one small script, no build step and nothing to install.

- `home-ui.css`: colours, type, and the parts (`.ui-card`, `.ui-btn`, …).
- `home-ui-theme.js`: the light and dark switch. Light is the default.
- `home-ui-icons.css`: line icons.
- `home-ui-sort.js`: puts a list in order by dragging. Optional.
- `index.html`: every part on one page. Open it in a browser.

Each app keeps its own copy of the files, so a change here reaches an app only when you update its copy.
[AGENTS.md](AGENTS.md) says how to add it to an app, update a copy, or change it.
