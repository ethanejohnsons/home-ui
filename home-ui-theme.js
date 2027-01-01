/* home-ui 1.5.0 theme: light, or dark if this browser chose it with a button like
     <button type="button" class="ui-btn quiet ui-theme" aria-label="Switch between light and dark"><i class="ui-icon theme" aria-hidden="true"></i></button>
   Load it in <head> without defer or type="module", so a dark page never flashes light first. */
(() => {
  const root = document.documentElement, key = "home-ui-theme"
  let theme = null
  try { theme = localStorage.getItem(key) } catch { /* storage is blocked: the choice lasts until the page closes */ }

  function show() {
    if (theme === "dark") root.dataset.theme = "dark"
    else delete root.dataset.theme
    // the bar around the page on phones
    const bar = document.querySelector('meta[name="theme-color"]')
    if (bar && document.body) bar.content = getComputedStyle(root).getPropertyValue("--page").trim()
  }

  show()
  addEventListener("DOMContentLoaded", show)
  // on the document, so it works for buttons an app draws later
  document.addEventListener("click", (e) => {
    if (!e.target.closest?.(".ui-theme")) return
    theme = theme === "dark" ? "light" : "dark"
    try { localStorage.setItem(key, theme) } catch { /* as above */ }
    show()
  })
  // a page drawer or a menu (see .ui-nav and .ui-menu in home-ui.css) closes once a link in it is picked, and the drawer
  // also when the window gets wide enough for the bar
  document.addEventListener("click", (e) => { if (e.target.closest?.("a")) e.target.closest(":is(.ui-nav, .ui-menu):popover-open")?.hidePopover() })
  matchMedia("(min-width: 761px)").addEventListener("change", () => document.querySelector(".ui-nav:popover-open")?.hidePopover())
  // the same app open in another tab
  addEventListener("storage", (e) => { if (e.key === key) { theme = e.newValue; show() } })
})()
