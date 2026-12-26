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
    print("looked at", len(PAGES) * len(sizes), "and found something in", bad); b.close()
