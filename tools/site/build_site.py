"""Turn the design into the pages of www.eglurtech.com: plain HTML that reads in full without JavaScript, one stylesheet, and one script a page.
usage: build_site.py <website folder> [<folder of built design pages>]"""
import json, os, re, sys
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.abspath(sys.argv[1]); DESIGN = sys.argv[2] if len(sys.argv) > 2 else HERE + "/_built/project"
V = "20261222b"; SITE = "https://www.eglurtech.com"
WHAT = "Eglur is the institution we’re building behind every elected office: one place that knows the public record, remembers the work and has the next thing ready."
PAGES = { # design page: (file, address, title, description)
 "Main": ("index.html", "/", "Eglur | Clarity for public servants", WHAT),
 "Product": ("product.html", "/product", "Product | Eglur", "Ask the official record, turn the same facts into the shape you need, and keep what your office knows. You decide what happens next."),
 "Trust": ("trust.html", "/trust", "Trust | Eglur", "Straight answers for any office thinking about Eglur: where a request goes, who handles information, and what we can’t answer yet."),
 "About": ("about.html", "/about", "About | Eglur", "Eglur is Welsh for clear. We help the people who hold power to account do it with better evidence."),
 "Contact": ("contact.html", "/contact", "Book a demo | Eglur", "Bring us one real question. We’ll search the official record for it while you watch, and show you every source."),
 "Privacy": ("privacy.html", "/privacy", "Privacy notice | Eglur", "What Eglur collects, why, how long we keep it, and what you can ask us to do."),
 "Accessibility": ("accessibility.html", "/accessibility", "Accessibility | Eglur", "How this website is built to work for you, what isn’t perfect yet, and how to tell us."),
 "NotFound": ("404.html", None, "Page not found | Eglur", "This page isn’t here.")}
LINKS = {k + ".dc.html": v[1] for k, v in PAGES.items() if v[1]}
BLOBS = {"b48ab5b99c74f4868b0e5136a7b12e9b": "/fonts/eglur-display.woff2", "45699aee496cbbe25011d03063cb7bb2": "/fonts/geist-latin.woff2", "076fa4e409f994ef3233123b8459d3f9": "/fonts/eglur-serif.woff2",
         "5e3e4d034c3958b6452a671661e61aa2": "/fonts/eglur-serif-italic.woff2", "86bf6799fe2fdb62049d2c14a279b2ce": "/img/toby-middlemist-800.webp"}
CONVERT = r"""([links]) => {
  const vals = page.renderVals(), HOLE = /\{\{\s*([\w$]+)\s*\}\}/g, WHOLE = /^\s*\{\{\s*([\w$]+)\s*\}\}\s*$/, missing = [];
  const val = (n) => { if (n === 'true') return true; if (n === 'false') return false; if (!(n in vals)) missing.push(n); return vals[n]; };
  const fill = (t) => t.replace(HOLE, (m, n) => { const v = val(n); return v === undefined || v === null ? '' : String(v); });
  const walk = (node, out) => {
    if (node.nodeType === 3) {
      let at = 0; const t = node.nodeValue; HOLE.lastIndex = 0;
      for (const m of t.matchAll(HOLE)) { if (m.index > at) out.append(t.slice(at, m.index)); const s = document.createElement('span'); s.dataset.t = m[1]; s.textContent = fill(m[0]); out.append(s); at = m.index + m[0].length; }
      if (at < t.length) out.append(t.slice(at)); return;
    }
    if (node.nodeType !== 1) return;
    if (node.localName === 'sc-if') { const n = WHOLE.exec(node.getAttribute('value'))[1], on = !!val(n), box = document.createElement(on ? 'e-if' : 'template'); box.dataset.if = n; node.childNodes.forEach((c) => walk(c, on ? box : box.content)); out.append(box); return; }
    const el = document.createElementNS(node.namespaceURI, node.localName), bound = {}, on = [];
    for (const a of node.attributes) {
      const w = WHOLE.exec(a.value);
      if (a.name === 'ref') { val(w[1]); el.dataset.ref = w[1]; continue; }
      if (a.name.startsWith('on') && w) { val(w[1]); on.push(a.name.slice(2).replace('focus', 'focus') + ':' + w[1]); continue; }
      let v = a.value; if (a.name === 'href' && links[v]) v = links[v];
      if (HOLE.test(v)) { HOLE.lastIndex = 0; bound[a.name] = v; v = fill(v); }
      HOLE.lastIndex = 0; el.setAttribute(a.name, v);
    }
    if (Object.keys(bound).length) el.dataset.b = JSON.stringify(bound); if (on.length) el.dataset.on = on.join(' ');
    node.childNodes.forEach((c) => walk(c, el)); out.append(el);
  };
  const host = document.createElement('div'); document.getElementById('tpl').content.childNodes.forEach((n) => walk(n, host));
  const styles = {}; // inline styles become classes, so the page needs no inline code at all
  const each = (root) => { root.querySelectorAll('[style]').forEach((e) => { const t = e.getAttribute('style').trim(); e.removeAttribute('style'); if (!t || (e.dataset.b && JSON.parse(e.dataset.b).style)) return; styles[t] = styles[t] || 0; styles[t]++; e.classList.add('S::' + Object.keys(styles).indexOf(t)); }); root.querySelectorAll('template').forEach((t) => each(t.content)); };
  each(host); return { html: host.innerHTML, styles: Object.keys(styles), missing };
}"""
os.makedirs(OUT + "/assets", exist_ok=True); shared, sheets, css = {}, {}, None
def read(p): return open(p, encoding="utf-8").read()
def write(p, t): os.makedirs(os.path.dirname(f"{OUT}/{p}") or OUT, exist_ok=True); open(f"{OUT}/{p}", "w", encoding="utf-8").write(t)
def head(title, desc, addr, script, extra="", connect="", index=True, frame=""):
    og = f'''<link rel="canonical" href="{SITE}{addr}">
<meta property="og:site_name" content="Eglur">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{SITE}{addr}">
<meta property="og:type" content="website">
<meta property="og:locale" content="en_GB">
<meta property="og:image" content="{SITE}/img/og-2026.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Eglur: clarity for public servants. A small sphere, with three halls of columns behind it.">
<meta name="twitter:card" content="summary_large_image">
''' if index else '<meta name="robots" content="noindex">\n'
    return f'''<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'{connect};{frame} object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests">
<title>{title}</title>
<meta name="description" content="{desc}">
{og}<link rel="icon" href="/favicon-96.png" type="image/png" sizes="96x96">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="shortcut icon" href="/favicon.ico" type="image/x-icon">
<link rel="icon" href="/favicon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="theme-color" content="#0F2E30">
<meta name="referrer" content="strict-origin-when-cross-origin">
<link rel="preload" href="/fonts/geist-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/eglur-display.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css?v={V}">
{extra}{script}</head>
'''
LD = [{"@context": "https://schema.org", "@type": "WebSite", "@id": SITE + "/#site", "name": "Eglur", "alternateName": ["Eglur Technologies", "eglurtech.com"], "url": SITE + "/", "publisher": {"@id": SITE + "/#org"}, "inLanguage": "en-GB"},
      {"@context": "https://schema.org", "@type": "Organization", "@id": SITE + "/#org", "name": "Eglur", "legalName": "Eglur Technologies Ltd", "url": SITE + "/", "sameAs": ["https://www.linkedin.com/company/eglur-technologies"], "logo": SITE + "/img/logo.png", "email": "contact@eglurtech.com", "description": "Eglur is software for the offices of elected representatives: research on the official record, checked drafting, and a memory for the office."}]
allstyles, bodies = [], {}
with sync_playwright() as p:
    b = p.chromium.launch()
    for name in PAGES:
        s = read(f"{DESIGN}/{name}.dc.html"); css = css or re.search(r"(?s)<style>\n(.*?)\n</style>", s)[1]
        body = re.search(r"(?s)</helmet>(.*?)</x-dc>", s)[1]; code = re.search(r"(?s)<script type=\"text/x-dc\"[^>]*>(.*?)</script>", s)[1].strip()
        pg = b.new_page(); pg.set_content("<!doctype html><meta charset=utf-8><template id=tpl>" + body + "</template>")
        pg.add_script_tag(content="class DCLogic { setState() {} }\n" + code + "\nwindow.page = new Component();")
        r = pg.evaluate(CONVERT, [LINKS]); pg.close(); assert not r["missing"], (name, r["missing"])
        for i, t in enumerate(r["styles"]):
            if t not in allstyles: allstyles.append(t)
        r["html"] = re.sub(r"S::(\d+)", lambda m: "s" + str(allstyles.index(r["styles"][int(m[1])])), r["html"]); bodies[name] = (r["html"], code)
    b.close()
for k, u in BLOBS.items(): css = css.replace("/_blob/" + k, u)
css = css.replace('font-family:"Source Serif 4";', 'font-family:"Eglur Serif";').replace('"Source Serif 4"', '"Eglur Serif"').replace('format("woff2");font-weight:200 900;', 'format("woff2");')
css += "\n" + read(HERE + "/extra.css").strip() + "\n" + "".join(f".s{i}.s{i}.s{i}.s{i}{{{t.rstrip(';')}}}" for i, t in enumerate(allstyles)) + "\n"
assert css.count("{") == css.count("}") and "_blob" not in css; write("assets/site.css", css)
RUN = read(HERE + "/page.js").rstrip()
for name, (html, code) in bodies.items():
    file, addr, title, desc = PAGES[name]; js = file.replace(".html", ".js").replace("index", "home").replace("404", "lost")
    for k, u in BLOBS.items(): html = html.replace("/_blob/" + k, u)
    plain = "seat" not in code
    if plain: js = "menu.js"
    code = code.replace("class Component extends DCLogic", "class Component extends Page"); write("assets/" + js, RUN + "\n\n" + code + "\n\nnew Component().start();\n")
    scripts = f'<script src="/assets/{js}?v={V}" defer></script>\n'; connect = ""
    if name == "Contact":
        i = html.index("<form"); j = html.index("</form>") + 7; html = html[:i] + read(HERE + "/form.html").strip() + html[j:]; connect = " https://dqkhccwtwfyxgimafcad.supabase.co"
        write("assets/contact.js", read(HERE + "/contact.js")); scripts += f'<script src="/assets/contact.js?v={V}" defer></script>\n'
    html = html.replace("<img ", '<img width="800" height="1000" decoding="async" ' + ('loading="lazy" ' if name == "Main" else ""), 1) if "<img " in html else html
    extra = '<script type="application/ld+json">' + json.dumps(LD, ensure_ascii=False) + "</script>\n" if name == "Main" else ""
    html = html.replace('<div class="pg">', '<a class="to-main" href="#top">Skip to content</a>\n<div class="pg">', 1); assert "{{" not in re.sub(r'data-b="[^"]*"', "", html), name; assert "dc.html" not in html and "_blob" not in html and " style=" not in html, name
    write(file, head(title, desc, addr or "", scripts, extra, connect, addr is not None, " frame-src https://registry.blockmarktech.com;" if name == "Trust" else "") + "<body>\n" + html.strip() + "\n</body>\n</html>\n")
    print(f"{file:20} {len(html):7} bytes, {js}")
# old addresses: Data is now Trust, and Eglur Daily has closed
write("data.html", f'''<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="refresh" content="0; url=/trust">
<title>Moved to Trust | Eglur</title>
<link rel="canonical" href="{SITE}/trust">
<meta name="robots" content="noindex">
</head>
<body><main><h1>This page has moved</h1><p>How Eglur handles information is now on our <a href="/trust">Trust page</a>.</p></main></body>
</html>
''')
lost = bodies["NotFound"][0]
for k, u in BLOBS.items(): lost = lost.replace("/_blob/" + k, u)
i, j = lost.index("<main"), lost.index("</main>")
closed = '''<main id="top"><section class="w top"><h1 class="h1">Eglur Daily has closed<span class="st"></span></h1><p class="lead">If you signed up, we no longer use your details, and we will delete them.</p></section>
<section class="w sec top0"><p class="p">To have yours deleted straight away, write to <a href="mailto:contact@eglurtech.com">contact@eglurtech.com</a>. What we still hold, and why, is in our <a href="/privacy">privacy notice</a>.</p><p class="acts after"><a class="btn" href="/">See what Eglur does now</a></p></section>
'''
hdr = bodies["Privacy"][0]; hdr = hdr[:hdr.index("<main")]; ftr = lost[j:]
write("daily/index.html", head("Eglur Daily has closed | Eglur", "Eglur Daily has closed.", "", f'<script src="/assets/menu.js?v={V}" defer></script>\n', index=False) + "<body>\n" + (hdr + closed + ftr).replace('<div class="pg">', '<a class="to-main" href="#top">Skip to content</a>\n<div class="pg">', 1).strip() + "\n</body>\n</html>\n")
print(len(allstyles), "styles moved into the stylesheet")
