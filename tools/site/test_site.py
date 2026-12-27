"""Open every built page as a visitor would, at several sizes, and say what is wrong. usage: test_site.py [address]"""
import json, sys
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8123"
PAGES = ["/", "/product", "/trust", "/about", "/contact", "/privacy", "/accessibility", "/not-a-page", "/daily/"]
JS = """w => { const all = [...document.querySelectorAll('main *, header *, footer *')], seen = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
const inClip = (e) => { for (let p = e.parentElement; p; p = p.parentElement) { const c = getComputedStyle(p); if (c.overflow !== 'visible' && c.overflowX !== 'visible') return true; } return false; };
const over = all.filter((e) => { const r = e.getBoundingClientRect(); return seen(e) && (r.right > w + 1 || r.left < -1) && !e.closest('svg, canvas, .sr, .foot::before') && !e.matches('canvas, [data-leave]') && !inClip(e); }).map((e) => e.tagName + '.' + e.className + ' ' + (e.textContent || '').trim().slice(0, 30)).slice(0, 5);
const cut = all.filter((e) => seen(e) && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX === 'hidden' && !e.matches('.row, .nm, .nm *, .win, .foot, .sr')).map((e) => e.className + ' ' + (e.textContent || '').trim().slice(0, 30)).slice(0, 4);
const small = all.filter((e) => e.matches('button, a') && seen(e) && !e.closest('p, .led, .sf, .sm, dd, .to-main') && !e.matches('.src, .cite, [data-mark]')).map((e) => [e.getBoundingClientRect(), e]).filter(([r]) => r.height < 38 || r.width < 24).map(([r, e]) => Math.round(r.width) + 'x' + Math.round(r.height) + ' ' + (e.textContent || e.ariaLabel || '').trim().slice(0, 24)).slice(0, 5);
const hs = [...document.querySelectorAll('h1, h2, h3')].filter(seen).map((h) => +h.tagName[1]); const jump = hs.findIndex((h, i) => i && h > hs[i - 1] + 1);
const ones = document.querySelectorAll('h1').length;
return { over, cut, small, heads: jump > 0 ? 'jump at ' + jump : '', ones: ones === 1 ? '' : ones, wide: document.documentElement.scrollWidth > w + 1, fonts: [...document.fonts].filter((f) => f.status === 'error').map((f) => f.family) }; }"""
bad = 0; sizes = ((320, 640), (390, 844), (760, 1000), (820, 1100), (980, 900), (1100, 700), (1280, 800), (1440, 900), (1920, 1080), (2560, 1300))
with sync_playwright() as p:
    b = p.chromium.launch()
    for path in PAGES:
        for w, h in sizes:
            pg = b.new_page(viewport={"width": w, "height": h}); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
            pg.on("console", lambda m: m.type in ("error", "warning") and "404 (Not Found)" not in m.text and "blockmark" not in m.text and "ERR_TUNNEL" not in m.text and errs.append(m.text[:240]))
            pg.goto(BASE + path); pg.wait_for_timeout(500); r = {k: v for k, v in pg.evaluate(JS, w).items() if v}
            if errs or r: bad += 1; print(path, w, json.dumps(r, ensure_ascii=False), errs[:3])
            pg.close()
    # What can be pressed on the Product page, and what there is of it without movement and without a script.
    def check(ok, what):
        global bad
        if not ok: bad += 1; print("/product", what)
    shown = "() => [...document.querySelectorAll('[data-form]')].filter((e) => e.checkVisibility({visibilityProperty: true})).map((e) => e.id).join()"
    pg = b.new_page(viewport={"width": 1280, "height": 800}); pg.goto(BASE + "/product"); pg.wait_for_timeout(500)
    pg.locator("[role=tab][aria-selected=true]").focus(); check(pg.evaluate(shown) == "form-letter", "the letter isn't the form that shows first")
    check(pg.evaluate("(() => { const c = getComputedStyle(document.activeElement); return c.clipPath === 'none' || parseFloat(c.outlineOffset) < 0 })()"), "the ring round the form the keyboard is on is cut off")
    for key, form in (("ArrowRight", "press"), ("End", "news"), ("ArrowRight", "ask"), ("ArrowRight", "speech"), ("Home", "ask")):
        pg.keyboard.press(key); check(pg.evaluate(shown) == "form-" + form and pg.evaluate("document.activeElement.id") == "tab-" + form, f"{key} doesn't show {form}")
    for stop in pg.locator(".cite").all():
        if not stop.is_visible(): continue
        if stop.get_attribute("aria-expanded") == "false": stop.press("Enter")
        check(stop.evaluate("(e) => e.getAttribute('aria-expanded') === 'true' && (e.closest('[data-reads]')?.querySelector('[data-on]')?.dataset.is || e.closest('[data-paper]').querySelector('[role=status]').textContent).startsWith(e.dataset.from)"), "a round stop doesn't say where its sentence comes from")
    pg.close()
    # The seven levels: each floor is pressed, by the keyboard or on the drawing itself, and goes to its own, which is lit. For somebody who asked for less movement nothing is moved but the dot.
    lit = "() => [...document.querySelectorAll('.floor')].flatMap((e, n) => e.hasAttribute('data-on') ? [n + 1] : []).join()"
    for calm in (False, True):
        c = b.new_context(viewport={"width": 1280, "height": 800}, reduced_motion="reduce" if calm else "no-preference"); pg = c.new_page(); pg.goto(BASE + "/product"); pg.wait_for_timeout(500)
        check(pg.evaluate(lit) == "" and pg.locator(".names a").count() == 7 and pg.locator("[data-level] h2").count() == 7, "there aren't seven levels, or one is lit before it is read")
        for n in (1, 4, 7, 2, 5, 6, 3):
            name = pg.locator(f".names a[href='#level-{n}']")
            if n % 2: name.press("Enter")
            else: at = name.bounding_box(); pg.mouse.click(at["x"] - 150, at["y"] + at["height"] / 2)
            pg.wait_for_timeout(300 if calm else 1500)
            check(pg.evaluate(lit) == str(n) and name.get_attribute("aria-current") == "true" and 0 <= pg.locator(f"#level-{n}").bounding_box()["y"] < 160, f"level {n} pressed{' with less movement' if calm else ''}: {pg.evaluate(lit) or 'nothing'} is lit")
            if calm: check(pg.evaluate("[...document.querySelectorAll('.floor')].every((e) => getComputedStyle(e).transform === 'none')"), "a floor has moved for somebody who asked for less movement")
        c.close()
    for path in ("/", "/product"):
        c = b.new_context(reduced_motion="reduce"); pg = c.new_page(); pg.goto(BASE + path); pg.wait_for_timeout(400)
        if pg.evaluate("document.querySelectorAll('[data-waits]').length"): bad += 1; print(path, "something waits or moves for somebody who asked for less motion")
        c.close()
    c = b.new_context(java_script_enabled=False); pg = c.new_page(); pg.goto(BASE + "/product"); check(all(e.is_visible() for e in pg.locator("[data-form]").all()) and pg.locator("[data-form]").count() == 5, "without a script not all five forms can be read"); c.close()
    print("looked at", len(PAGES) * len(sizes), "and found something in", bad); b.close()
