"""The whole website as one private page, to look at before anything is published: every page in it, nothing sent, nothing live."""
import os, re, shutil
NAMES = {"index.html": "home", "product.html": "product", "trust.html": "trust", "about.html": "about", "contact.html": "contact", "privacy.html": "privacy", "accessibility.html": "accessibility", "404.html": "lost"}
ROUTER = """/* Shows one page at a time, by the name after the # in the address. */
(() => {
  const app = document.getElementById('app');
  const run = (src) => { const s = document.createElement('script'); s.src = src; app.append(s); };
  const go = () => {
    const [page, ...rest] = (location.hash.slice(1) || 'home').split('-'), t = document.getElementById('t-' + page) || document.getElementById('t-lost'), at = rest.join('-');
    if (app.dataset.page !== t.id) {
      app.dataset.page = t.id; app.replaceChildren(t.content.cloneNode(true)); document.title = t.dataset.title; run('site.js'); run('building.js');
      const form = app.querySelector('form'); if (form) { form.hidden = false; form.addEventListener('submit', (e) => { e.preventDefault(); form.querySelector('[data-note]').hidden = false; }); }
      if (!at) window.scrollTo({ top: 0, behavior: 'instant' });
    }
    if (at) { const el = document.getElementById(at); if (el) el.scrollIntoView({ behavior: 'instant' }); }
  };
  const gently = () => (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches && app.dataset.page !== 't-' + (location.hash.slice(1) || 'home').split('-')[0] ? document.startViewTransition(go) : go());
  window.addEventListener('hashchange', gently); go(); setTimeout(() => { document.documentElement.dataset.next = ''; }, 500);
})();
"""
def build(out, m):
    os.makedirs(out, exist_ok=True); root = os.path.join(m.HERE, "..", "..")
    def route(page):
        def one(x):
            u = x[1]
            if u == "#top": return x[0]
            if u.startswith("#"): return f'href="#{page}-{u[1:]}"'
            if not u.startswith("/"): return x[0]
            path, _, at = u.partition("#"); name = next((n for f, n in NAMES.items() if m.PAGES[f][0] == path), "home"); return f'href="#{name}{"-" + at if at else ""}"'
        return one
    pages = ""
    for f, name in NAMES.items():
        html = re.sub(r'href="([^"]*)"', route(name), m.body(f)).replace('src="/img/', 'src="img/')
        html = re.sub(r"(?s)<iframe.*?</iframe>", '<span class="here">The live badge shows here on the real site</span>', html)
        if name == "contact":
            html = re.sub(r' data-endpoint="[^"]*" data-key="[^"]*"', "", html); html = html.replace('<p class="sr" aria-live="polite" data-status></p>', '<p class="err box" data-note hidden>This is only a preview, so nothing was sent.</p>')
        pages += f'<template id="t-{name}" data-title="{m.PAGES[f][1]}">\n{html}</template>\n'
    css = (m.read("look/site.css").strip() + "\n" + m.styles()).replace("url(/fonts/", "url(fonts/") + "\n.here{display:grid;flex:none;width:132px;height:132px;padding:14px;place-items:center;border:1px dashed var(--field);border-radius:50%;color:var(--small);font-size:13px;line-height:17px;text-align:center}\n.seen{position:fixed;z-index:30;left:16px;bottom:16px;padding:8px 14px;border-radius:999px;background:#fff;box-shadow:var(--paper);color:var(--small);font-size:14px;line-height:20px}\n"
    index = f'''<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Eglur website, new look (preview)</title>
<meta name="claude:search" content="A private preview of the Eglur website in its new look: white and mint, with a woven building drawn in fine lines. It holds every page: home, product, trust, company, contact, privacy and accessibility. Move between them with the menu at the top. Nothing in it is live and its form sends nothing.">
<link rel="stylesheet" href="site.css">
</head>
<body>
<div id="app"></div>
<p class="seen">Preview. Nothing here is live.</p>
{pages}<script src="router.js"></script>
</body>
</html>
'''
    for name, text in {"index.html": index, "site.css": css, "site.js": m.read("look/site.js"), "building.js": m.bundle("building/site.ts"), "router.js": ROUTER}.items(): open(os.path.join(out, name), "w", encoding="utf-8").write(text)
    for d, fs in {"fonts": ["eglur-display.woff2", "geist-latin.woff2", "eglur-serif.woff2"], "img": ["toby-middlemist-800.webp"]}.items():
        os.makedirs(os.path.join(out, d), exist_ok=True)
        for f in fs: shutil.copy(os.path.join(root, d, f), os.path.join(out, d, f))
    print("preview in", out)
