"""The Eglur website design, fourth version: why, how, what. One dot, and the institution that stands behind it."""
import json, re, os
SRC = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(os.path.dirname(SRC), "_built"); os.makedirs(ROOT + "/project", exist_ok=True)
CSS = open(SRC + "/style.css", encoding="utf-8").read().rstrip()
ENGINE = open(SRC + "/engine.js", encoding="utf-8").read().rstrip(); ART = open(SRC + "/art.js", encoding="utf-8").read().rstrip(); STORY = open(SRC + "/story.js", encoding="utf-8").read().rstrip()
ST = '<span class="st"></span>'
NAV = [("Product", "Product.dc.html"), ("Trust", "Trust.dc.html"), ("About", "About.dc.html")]
def on(t, yes=True): return f'<p class="stat"><span class="{"on" if yes else "off"}"></span>{t}</p>'
def head(title, right=""): return f'<div class="hs"><h2 class="h2">{title}{ST}</h2>' + (f'<div>{right}</div>' if right else "") + '</div>'
def header(here, over=False):
    a = "".join(f'<a href="{u}"' + (' aria-current="page"' if n == here else "") + f'>{n}</a>' for n, u in NAV)
    m = "".join(f'<a href="{u}" onClick="{{{{ closeMenu }}}}">{n}</a>' for n, u in NAV)
    return f'''<header class="hdr{" od" if over else ""}"{' ref="{{ head }}"' if over else ""}><div class="w hd"><a class="logo" href="Main.dc.html" aria-label="Eglur, home">eglur<span>.</span></a><nav class="nv dt" aria-label="Main">{a}</nav><a class="btn dt" href="Contact.dc.html">Book a demo</a><button class="btn gh ph" aria-expanded="{{{{ menu }}}}" onClick="{{{{ toggleMenu }}}}">{{{{ menuWord }}}}</button></div></header>
<sc-if value="{{{{ menu }}}}" hint-placeholder-val="{{{{ false }}}}"><nav class="mn ph" aria-label="Main menu">{m}<a class="btn" href="Contact.dc.html" onClick="{{{{ closeMenu }}}}">Book a demo</a></nav></sc-if>
'''
def footer(ask=True, licence=False, over=False):
    links = NAV + [("Contact", "Contact.dc.html"), ("Privacy", "Privacy.dc.html"), ("Accessibility", "Accessibility.dc.html"), ("LinkedIn", "https://www.linkedin.com/company/eglur-technologies/")]
    ls = "".join(f'<a href="{u}">{n}</a>' for n, u in links)
    a = f'<div class="ask"><h2 class="h1" style="flex: 999 1 520px; max-width: 820px">Bring us one real question{ST}</h2><a class="btn li" href="Contact.dc.html">Book a demo</a></div>\n' if ask else ""
    lic = ' The holiday let example contains public sector information licensed under the <a href="https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/" style="color: #FFFFFF">Open Government Licence v3.0</a>.' if licence else ""
    return f'''<footer class="dk ft"><div class="w" style="padding-top: {"clamp(56px, 8.3cqw, 120px)" if ask else "0" if over == "end" else "clamp(56px, 5cqw, 72px)"}">
{a}<div class="fr"><a class="logo" href="Main.dc.html" aria-label="Eglur, home">eglur<span>.</span></a><nav class="fl" aria-label="Footer">{ls}</nav></div>
<p class="sm" style="max-width: 980px; padding: 14px 0 44px">Eglur is Welsh for clear. It is software for the offices of elected representatives, made by Eglur Technologies Ltd. Registered in England and Wales, company number 17624540. Registered office: 128 City Road, London EC1V 2NX.{lic}</p>
</div></footer>
'''
MENU = "menu, menuWord: menu ? 'Close' : 'Menu', toggleMenu: () => this.setState({ menu: !menu }), closeMenu: () => this.setState({ menu: false })"
PLAIN = "class Component extends DCLogic {\n  state = { menu: false };\n  renderVals() {\n    const { menu } = this.state;\n    return { " + MENU + " };\n  }\n}"
def page(title, here, main, h, logic=PLAIN, ask=True, licence=False, over=False, w=1440):
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<style>
{CSS}
</style>
</helmet>
<div class="pg">
{header(here, over)}<main id="top">
{main}</main>
{footer(ask, licence, over)}</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{w},"height":{h}}}}}'>
{logic}
</script>
</body>
</html>
'''

# a page with one drawing behind its opening
def drawn(name):
    return "class Component extends DCLogic {\n  state = { menu: false, paused: false, end: '', step: 0 };\n" + ART + "\n" + ENGINE + "\n  renderVals() {\n    const { menu, paused } = this.state;\n    return { art: this.seat('" + name + "'), head: this.keep('head'), say: this.keep('say'), " + PAUSE + ", " + MENU + " };\n  }\n}"
PAUSE = "playing: !paused, paused, pauseWord: paused ? 'Start the movement' : 'Stop the movement', togglePause: () => this.setState({ paused: !paused }, () => this.wake())"
PAUSER = '''<button class="pz" aria-label="{{ pauseWord }}" onClick="{{ togglePause }}"><sc-if value="{{ playing }}" hint-placeholder-val="{{ true }}"><svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true"><path d="M2 1h3.4v12H2zM8.6 1H12v12H8.6z"></path></svg></sc-if><sc-if value="{{ paused }}" hint-placeholder-val="{{ false }}"><svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true"><path d="M3 1l10 6-10 6z"></path></svg></sc-if></button>'''
