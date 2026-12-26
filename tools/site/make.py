"""Build the pages of www.eglurtech.com: plain HTML that reads in full without JavaScript, one stylesheet and two scripts.
usage: make.py <website folder>              the site itself
       make.py --preview <folder>            the same pages as one page with one script, to look at before anything is published"""
import json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from parts import *
from words import home, product, trust, company, legal
V = "20261226h"
PAGES = { # file: (address, title, description, words, how it closes)
 "index.html": ("/", "Eglur | The AI platform for political offices", "Eglur is the AI platform for political offices. It connects the official record to an office’s own memory, and turns both into finished, sourced work.", home.HOME, "sea"),
 "product.html": ("/product", "Product | Eglur", "What the Eglur platform does: tracks every issue an office follows, prepares its Member for each meeting, and completes the research and the writing, with a source for every fact.", product.PRODUCT, product.END),
 "trust.html": ("/trust", "Trust | Eglur", "How Eglur keeps information safe, who handles it, and what we can’t answer yet.", trust.TRUST, None),
 "about.html": ("/about", "Company | Eglur", "Eglur Technologies Ltd builds the AI platform for political offices. Who we are, what we hold ourselves to, and our details.", company.ABOUT, None),
 "contact.html": ("/contact", "Book a demonstration | Eglur", "Name one issue, and see what Eglur finds on it, with every source.", company.CONTACT, None),
 "privacy.html": ("/privacy", "Privacy notice | Eglur", "What Eglur collects, why, how long we keep it, and what you can ask us to do.", legal.PRIVACY, None),
 "accessibility.html": ("/accessibility", "Accessibility | Eglur", "How this website is built to work for you, what isn’t perfect yet, and how to tell us.", legal.ACCESS, None),
 "404.html": (None, "Page not found | Eglur", "This page isn’t here.", legal.LOST, None),
 "daily/index.html": (None, "Eglur Daily has closed | Eglur", "Eglur Daily has closed.", legal.CLOSED, None)}
LD = [{"@context": "https://schema.org", "@type": "WebSite", "@id": SITE + "/#site", "name": "Eglur", "alternateName": ["Eglur Technologies", "eglurtech.com"], "url": SITE + "/", "publisher": {"@id": SITE + "/#org"}, "inLanguage": "en-GB"},
      {"@context": "https://schema.org", "@type": "Organization", "@id": SITE + "/#org", "name": "Eglur", "legalName": "Eglur Technologies Ltd", "url": SITE + "/", "sameAs": ["https://www.linkedin.com/company/eglur-technologies"], "logo": SITE + "/img/logo.png", "email": "contact@eglurtech.com", "description": "Eglur is the AI platform for political offices. It connects what parliaments and governments publish to an office’s own memory, then does the work that rests on them: research, meeting preparation, questions, letters and speeches. Every fact carries its source, and a person decides what is used."}]
def read(p): return open(os.path.join(HERE, p), encoding="utf-8").read()
def bundle(entry):
    tool = os.environ.get("ESBUILD", "esbuild")
    return subprocess.run([tool, os.path.join(HERE, entry), "--bundle", "--format=iife", "--target=es2020", "--charset=utf8"], check=True, capture_output=True, text=True).stdout
def top(title, desc, addr, more="", connect="", frame=""):
    og = f'''<link rel="canonical" href="{SITE}{addr}">
<meta property="og:site_name" content="Eglur">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{SITE}{addr}">
<meta property="og:type" content="website">
<meta property="og:locale" content="en_GB">
<meta property="og:image" content="{SITE}/img/og-2027.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Eglur. Clarity for public servants.">
<meta name="twitter:card" content="summary_large_image">
''' if addr else '<meta name="robots" content="noindex">\n'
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
<meta name="theme-color" content="#FFFFFF">
<meta name="referrer" content="strict-origin-when-cross-origin">
<link rel="preload" href="/fonts/geist-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/eglur-display.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css?v={V}">
{more}</head>
'''
def body(name):
    addr, _, _, words, end = PAGES[name]; html = header(addr) + f'<main id="top">\n{words}</main>\n' + (footer(sea=True) if end == "sea" else footer(end))
    plain = re.sub(r"(?s)<svg.*?</svg>|<[^>]+>", " ", html)
    for bad in "—–·→": assert bad not in plain, (name, bad, plain[max(0, plain.index(bad) - 60):plain.index(bad) + 40])
    assert " style=" not in html, name; return html
def build(out):
    def write(p, t): os.makedirs(os.path.dirname(f"{out}/{p}") or out, exist_ok=True); open(f"{out}/{p}", "w", encoding="utf-8").write(t)
    for f in PAGES:
        addr, title, desc, *_ = PAGES[f]; html = body(f); more = '<script type="application/ld+json">' + json.dumps(LD, ensure_ascii=False) + "</script>\n" if f == "index.html" else ""
        more += f'<script src="/assets/site.js?v={V}" defer></script>\n' + (f'<script src="/assets/building.js?v={V}" defer></script>\n' if "data-hall" in html else "") + (f'<script src="/assets/contact.js?v={V}" defer></script>\n' if f == "contact.html" else "")
        write(f, top(title, desc, addr, more, " https://dqkhccwtwfyxgimafcad.supabase.co" if f == "contact.html" else "", " frame-src https://registry.blockmarktech.com;" if f == "trust.html" else "") + f"<body>\n{html}</body>\n</html>\n"); print(f"{f:20} {len(html):7} bytes")
    css = read("look/site.css").strip() + "\n" + styles() + "\n"; assert css.count("{") == css.count("}")
    write("assets/site.css", css); write("assets/site.js", read("look/site.js")); write("assets/contact.js", read("../site/contact.js") if os.path.exists(HERE + "/../site/contact.js") else read("contact.js")); write("assets/building.js", "/* Built from tools/site/building: the same drawing as in the app. */\n" + bundle("building/site.ts"))
if __name__ == "__main__":
    if sys.argv[1] == "--preview": import preview; preview.build(sys.argv[2], sys.modules[__name__])
    else: build(os.path.abspath(sys.argv[1]))
