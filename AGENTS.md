# Working with home-ui

## The rules of the look

- Warm paper page, off-white cards with a hairline and small corners; in dark, neutral charcoal. No gradients, glows or big shadows.
- Serif for titles, names and big numbers. The system sans for everything else. No web fonts, nothing from the internet.
- Cards have 4px corners (`--radius`); buttons, fields and choices are rounder (`--radius-btn`), but not pills.
- Colour means something: status, a chart series, or the one accent. Buttons and chosen things are ink, not a colour.
- Status always comes with an icon or a dot, and words.
- Line icons, not emoji, in the interface. Emoji that are part of the content are fine.
- Every app has the light and dark switch, last in its bar. Light is the default, and dark only shows once someone chooses it: it
  never follows the system by itself. Screens with a look of their own, like wall displays, keep it and get no switch.

## Add it to an app

1. Make the app depend on a version (below). The files then arrive when the app is installed or built: none of them is kept in the app's repo.
2. Load `home-ui.css`, then `home-ui-icons.css`, then the app's stylesheet.
   With a bundler, import them in that order (`import 'home-ui/home-ui.css'`). In a single-file page, link them before its `<style>`.
3. Load `home-ui-theme.js` in `<head>` with a plain `<script src>` (not `defer`, not bundled: a dark page would flash light first), and
   put its button, from the top of that file, last in `.ui-tools`. It does the rest. Remove any theme code the app had.
4. Delete from the app's stylesheet what the kit now does: its colours, fonts, buttons, fields, bar. Everything in the kit is
   in `@layer home-ui`, so **any rule left in the app wins**, even a bare `button { … }`. If a part looks wrong, look
   there first.
5. Use the tokens (`var(--panel)`, `var(--text-2)`, …) for whatever stays. No colours of the app's own, except in charts.
6. Set the app's square in its stylesheet: `:root { --mark: var(--series-3); }`. Also `--page-width` if 1160px isn't right.
7. Look at every page in light and in dark, at phone width too.

With more than three or four pages, give the nav `id="nav" popover` and put a `.ui-nav-open` button before the name (the markup is by `.ui-nav[popover]` in
`home-ui.css`): on phones the pages move into a drawer on the left. `home-ui-theme.js` closes it when a page is picked. Without `popover`, a nav stays a row that scrolls.
Start each link with an icon (`<i class="ui-icon chart" aria-hidden="true"></i>`): it shows in the drawer and in the bar. All of them or none.

Things that aren't pages, such as settings, can go in a `.ui-menu` with `popover`, opened by a button in `.ui-tools` (the markup is by `.ui-menu[popover]`
in `home-ui.css`). It holds links or buttons with an icon and a label, a `.ui-kicker` to name a group, and `<hr>` between groups.

An icon's name is a class, so an app shouldn't style classes of its own with these names: `lock`, `refresh`, `menu`, `calendar`, `phone`, `target` and the
rest, listed at the end of `index.html`. A rule like `.label { … }` in an app also lands on `<i class="ui-icon label">`. [CHANGELOG.md](CHANGELOG.md) says
which version added which. For one person, use `person`.

A list that can be put in order is a `.ui-sort` with a `.ui-grip` in each row, and `home-ui-sort.js` does the dragging (the markup is at the top of that file).
Use it instead of up and down buttons.

An app that makes many plain `<button>`s and `<input>`s can put `class="ui-auto"` on `<body>` instead of giving each a class.

The icons and `Content-Security-Policy`: they're `data:` pictures, so a page with a policy needs `img-src 'self' data:`.
`home-ui.css` and `home-ui-theme.js` need nothing more. Without the icons, leave the `<i>` out of the switch: it shows its name instead.

On phones, the browser's own bar follows the theme if the page has `<meta name="theme-color" content="#eee7d9">` (light's `--page`):
`home-ui-theme.js` keeps it in step. Without the tag the bar stays as the browser draws it.

Charts drawn from script should read the tokens (`getComputedStyle(document.documentElement).getPropertyValue("--series-1")`)
and draw again when `data-theme` changes.

## Depend on a version

An app names a version, and gets the files when it's installed or built. How depends on what the app has.

**npm.** npm 12 refuses dependencies from GitHub unless the project allows them, so the app's `.npmrc` says `allow-git=root`:
only the ones named in the app's own `package.json`. Then, in the app's folder:

```sh
npm install "github:ethanejohnsons/home-ui#v1.6.0"
```

`package-lock.json` keeps the exact commit. A Dockerfile that runs `npm ci` copies `.npmrc` in beside `package.json`; it doesn't need git.

- Built with Vite: import the two stylesheets before the app's own, and add the plugin in `vite.js` (its first lines say how). It hands out
  `home-ui-theme.js` as the plain file the page loads. `home-ui-sort.js` is imported like any module.
- With a server of its own and no build: serve the files the page uses out of `node_modules/home-ui/`.

**Docker, without npm.** The Dockerfile fetches them when the image is built:

```dockerfile
ARG HOME_UI=v1.6.0
ADD --chmod=644 https://raw.githubusercontent.com/ethanejohnsons/home-ui/${HOME_UI}/home-ui.css \
    https://raw.githubusercontent.com/ethanejohnsons/home-ui/${HOME_UI}/home-ui-icons.css \
    https://raw.githubusercontent.com/ethanejohnsons/home-ui/${HOME_UI}/home-ui-theme.js ./
```

Add `home-ui-sort.js` to the list if the app uses it.

**Neither**, like an app that updates itself with git: a script in the app's top folder fetches them from the same addresses when the app is
installed or updated. It names the version as `HOME_UI=v1.6.0`, so `apps.py` finds it, and the checksums of the files it fetches, and puts
nothing in place unless they match.

To move an app to a newer version, change the version where the app names it, on a branch: the `npm install` above, the `ARG`, or the script.
`python3 apps.py` lists every app in your repositories, the version it names, and any copy still lying around.

## Change home-ui

1. Change the CSS, and show anything new in `index.html`.
2. `python3 check.py`: text contrast in both themes, that the demo shows every part and icon, version numbers. It also runs on every push.
3. Look at `index.html` in light, in dark, and narrow.
4. Raise the version in the first line of all four files, in `package.json` and in the commands above, say what changed at the top of
   `CHANGELOG.md`, commit, and tag it (`git tag v1.6.0`). Renaming or removing a class or token is a new major version.
5. Move the apps that want it to the new version, each in its own pull request. `python3 apps.py` says where each one is.

Keep out: anything private, addresses, and styles only one app uses.
