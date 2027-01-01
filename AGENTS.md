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

1. Copy the files in, at a version (below), next to the app's own stylesheet.
2. Load `home-ui.css`, then `home-ui-icons.css`, then the app's stylesheet.
   With a bundler, import them in that order. In a single-file page, paste them into a `<style>` of their own.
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
rest, listed at the end of `index.html`. 1.4.0 added `users shield spark question dumbbell calendar phone bell plug upload target
home pie savings label wallet screen music flow database globe`, and 1.5.0 added `grip`. For one person, use `person`.

A list that can be put in order is a `.ui-sort` with a `.ui-grip` in each row, and `home-ui-sort.js` does the dragging (the markup is at the top of that file).
Use it instead of up and down buttons.

An app that makes many plain `<button>`s and `<input>`s can put `class="ui-auto"` on `<body>` instead of giving each a class.

The icons and `Content-Security-Policy`: they're `data:` pictures, so a page with a policy needs `img-src 'self' data:`.
`home-ui.css` and `home-ui-theme.js` need nothing more. Without the icons, leave the `<i>` out of the switch: it shows its name instead.

Charts drawn from script should read the tokens (`getComputedStyle(document.documentElement).getPropertyValue("--series-1")`)
and draw again when `data-theme` changes.

## Update an app's copy

The first line of a copy says its version. In the app's folder, on a branch:

```sh
OWNER=$(gh repo view --json owner -q .owner.login) VERSION=v1.5.0 TO=public   # TO: where the app keeps them
for f in home-ui.css home-ui-icons.css home-ui-theme.js home-ui-sort.js; do   # leave out what the app doesn't use
  gh api -H "Accept: application/vnd.github.raw" "repos/$OWNER/home-ui/contents/$f?ref=$VERSION" > "$TO/$f.new" && mv "$TO/$f.new" "$TO/$f"
done
```

It uses your own GitHub sign-in, once, on your computer. The app's build and server never need this repo. Never edit a copy.

## Change home-ui

1. Change the CSS, and show anything new in `index.html`.
2. `python3 check.py`: text contrast in both themes, the demo's icon list, version numbers.
3. Look at `index.html` in light, in dark, and narrow.
4. Raise the version in the first line of all four files and in the command above, commit, and tag it (`git tag v1.5.0`). Renaming or removing a class or token
   is a new major version.
5. Update the apps that want it, each in its own pull request.

Keep out: anything private, addresses, and styles only one app uses.
