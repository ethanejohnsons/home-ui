/* home-ui 1.6.0 sort: put a list in order by dragging. Optional, and it needs home-ui.css and the grip icon.
     <div class="ui-sort">
       <div>First <button type="button" class="ui-btn quiet icon ui-grip" aria-label="Move First"><i class="ui-icon grip" aria-hidden="true"></i></button></div>
       …
     </div>
   Each child with a .ui-grip can be moved, by mouse, by touch or with the arrow keys on its grip; Escape puts it back.
   When one is let go, the list gets a "ui-sort" event with { from, to } in its detail, counted among the children with a grip.
   The script then moves the element itself. An app that draws its own list calls preventDefault() and draws the new order right there, before it returns.
   Load it once, with a <script> or an import. */
(() => {
  const EDGE = 64, SPEED = 14, SETTLE = 160
  const still = matchMedia("(prefers-reduced-motion: reduce)")
  let drag = null

  const rowsOf = (list) => [...list.children].filter((c) => c.querySelector(".ui-grip"))
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms))
  /** What scrolls around the list: the nearest box that does, or the page. */
  function scrollerOf(el) {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement)
      if (p.scrollHeight > p.clientHeight && /auto|scroll/.test(getComputedStyle(p).overflowY)) return p
    return document.scrollingElement
  }
  function tell(list, from, to) {
    const rows = rowsOf(list), row = rows[from], next = rows[to]
    if (from === to || !row || !next) return
    if (list.dispatchEvent(new CustomEvent("ui-sort", { bubbles: true, cancelable: true, detail: { from, to } })))
      next[to > from ? "after" : "before"](row)
  }

  /** Puts the one in hand under the pointer, and makes room for it where it would land. */
  function place() {
    const { rows, boxes, from, row, scroller, y, top } = drag
    const first = boxes[0], last = boxes.at(-1), me = boxes[from]
    const by = Math.max(first.top - me.top, Math.min(last.bottom - me.bottom, y - drag.start + scroller.scrollTop - top))
    let to = from
    boxes.forEach((b, i) => {
      const middle = (b.top + b.bottom) / 2
      if (i > from && me.bottom + by > middle) to = i
      if (i < from && me.top + by < middle) to = Math.min(to, i)
    })
    const room = from < boxes.length - 1 ? boxes[from + 1].top - me.top : me.bottom - boxes[from - 1].bottom
    rows.forEach((r, i) => {
      if (r !== row) r.style.transform = i > from && i <= to ? `translateY(${-room}px)` : i < from && i >= to ? `translateY(${room}px)` : ""
    })
    row.style.transform = `translateY(${by}px)`
    drag.to = to
  }
  /** Scrolls while the pointer is near an end of what scrolls. */
  function roll() {
    if (!drag || drag.done) return
    const { scroller, y } = drag, page = scroller === document.scrollingElement
    const box = page ? { top: 0, bottom: innerHeight } : scroller.getBoundingClientRect()
    const near = y < box.top + EDGE ? y - box.top - EDGE : y > box.bottom - EDGE ? y - box.bottom + EDGE : 0
    if (near) {
      const before = scroller.scrollTop
      scroller.scrollTop += Math.max(-1, Math.min(1, near / EDGE)) * SPEED
      if (scroller.scrollTop !== before) place()
    }
    drag.frame = requestAnimationFrame(roll)
  }
  async function drop(keep) {
    if (!drag || drag.done) return
    const d = drag, { list, rows, boxes, from, row, grip } = d, to = keep ? d.to : from
    d.done = true
    cancelAnimationFrame(d.frame)
    if (!keep) rows.forEach((r) => (r.style.transform = ""))
    row.classList.add("settling")
    row.style.transform = `translateY(${to > from ? boxes[to].bottom - boxes[from].bottom : boxes[to].top - boxes[from].top}px)`
    if (!still.matches) await wait(SETTLE)
    list.classList.remove("sorting")
    row.classList.remove("lifted", "settling")
    drag = null
    tell(list, from, to)
    rows.forEach((r) => (r.style.transform = ""))
    grip.focus({ preventScroll: true, focusVisible: false })
  }

  document.addEventListener("pointerdown", (e) => {
    const grip = e.target.closest?.(".ui-grip"), list = grip?.closest(".ui-sort")
    if (!list || drag || e.button || !e.isPrimary) return
    const rows = rowsOf(list), row = rows.find((r) => r.contains(grip)), from = rows.indexOf(row), scroller = scrollerOf(list)
    if (rows.length < 2 || from < 0) return
    e.preventDefault()
    grip.setPointerCapture(e.pointerId)
    drag = { list, rows, row, grip, from, to: from, scroller, id: e.pointerId, start: e.clientY, y: e.clientY, top: scroller.scrollTop, boxes: rows.map((r) => r.getBoundingClientRect()) }
    list.classList.add("sorting")
    row.classList.add("lifted")
    drag.frame = requestAnimationFrame(roll)
  })
  document.addEventListener("pointermove", (e) => {
    if (!drag || drag.done || e.pointerId !== drag.id) return
    drag.y = e.clientY
    place()
  })
  document.addEventListener("pointerup", (e) => { if (e.pointerId === drag?.id) drop(true) })
  document.addEventListener("pointercancel", (e) => { if (e.pointerId === drag?.id) drop(false) })
  document.addEventListener("keydown", (e) => {
    if (drag && e.key === "Escape") {
      e.preventDefault() // only the drag ends, not a dialog around it
      e.stopPropagation()
      drop(false)
      return
    }
    const grip = e.target.closest?.(".ui-grip"), list = grip?.closest(".ui-sort"), by = { ArrowUp: -1, ArrowDown: 1 }[e.key]
    if (!list || !by || drag) return
    e.preventDefault()
    const from = rowsOf(list).findIndex((r) => r.contains(grip))
    tell(list, from, from + by)
    grip.focus()
  }, true)
})()
