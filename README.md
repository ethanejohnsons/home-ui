# home-ui

The shared look of the home apps: plain CSS and one small script, no build step and nothing to install.

- `home-ui.css`: colours, type, and the parts (`.ui-card`, `.ui-btn`, …).
- `home-ui-theme.js`: the light and dark switch. Light is the default.
- `home-ui-icons.css`: line icons.
- `home-ui-sort.js`: puts a list in order by dragging. Optional.
- `index.html`: every part on one page. Open it in a browser.
- `vite.js`: a plugin for apps built with Vite (`vite.d.ts` types it).

Each app names the version it wants and gets the files when it's installed or built, so a change here reaches an app only when
you move it to a newer version. [AGENTS.md](AGENTS.md) says how to add it to an app, move one to a new version, or change the kit.
[CHANGELOG.md](CHANGELOG.md) says what each version changed.

`python3 check.py` checks the kit itself. `python3 apps.py` finds the apps in your repositories and says which version each is on.
