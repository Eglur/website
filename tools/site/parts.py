"""What every page is made of: the top, the foot, a round stop with its source, and a place for the few styles a drawing needs."""
import html, json, re
SITE = "https://www.eglurtech.com"
_styles = {}
def s(css):
    """A style for one thing. The site allows no inline styles, so each becomes a rule in the stylesheet."""
    return f'data-s="{_styles.setdefault(css, len(_styles))}"'
def styles(): return "".join(f'[data-s="{n}"][data-s]{{{css}}}' for css, n in _styles.items())

STOP = '<span class="stop">.</span>'
def made(text):
    """A sentence of a made-up example, with the round stop that would open its source."""
    a, _, z = text.rpartition(" "); return f'{a} <span class="nb">{z}<i class="proof" aria-hidden="true"></i></span>'
def dot(kind=""): return f'<i class="dot{" " + kind if kind else ""}" aria-hidden="true"></i>'

NAV = [("Product", "/product"), ("Trust", "/trust"), ("Company", "/about")]
def header(here):
    links = "".join(f'<a href="{u}"{" aria-current=" + chr(34) + "page" + chr(34) if u == here else ""}>{n}</a>' for n, u in NAV)
    return f'''<a class="to-main" href="#top">Skip to content</a>
<header class="hdr"><div class="w"><a class="logo" href="/" aria-label="Eglur, home">eglur<i>.</i></a>
<nav id="menu" aria-label="Main">{links}<a class="ph" href="/contact">Book a demonstration</a></nav>
<a class="btn" href="/contact">Book a demonstration</a><button class="btn line menu" type="button" aria-expanded="false" aria-controls="menu">Menu</button></div></header>
'''
FOOT = [("Product", "/product"), ("Trust", "/trust"), ("Company", "/about"), ("Contact", "/contact"), ("LinkedIn", "https://www.linkedin.com/company/eglur-technologies/"), ("Privacy", "/privacy"), ("Accessibility", "/accessibility")]
def footer(end=None, sea=False):
    """`end`: what the page closes on, inside the dot as it rises. `sea`: the page above is the dot already, so the foot is only its floor."""
    top = f'<div class="end"><h2 class="big">{end[0]}{STOP}</h2><p class="lead">{end[1]}</p><p class="acts"><a class="btn ink" href="/contact">Book a demonstration</a></p></div>' if end else ""
    return f'''<footer class="foot{" sea" if sea else "" if end else " low"}"><div class="w">{top}
<div class="cols"><a class="logo" href="/" aria-label="Eglur, home">eglur<i>.</i></a><ul>''' + "".join(f'<li><a href="{u}">{n}</a></li>' for n, u in FOOT) + '''</ul></div>
<div class="legal"><p>Eglur Technologies Ltd. Registered in England and Wales, company number 17624540, and with the Information Commissioner’s Office, ZC325203. Registered office: 128 City Road, London EC1V 2NX. Cyber Essentials certified.</p>
<p>Every example on this website is made up.</p></div></div></footer>
'''
STILL = '''<button class="still" type="button" data-still aria-pressed="false" aria-label="Stop the movement" hidden><svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true"><path d="M2 1h3.4v12H2zM8.6 1H12v12H8.6z"/></svg><svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true"><path d="M3 1l10 6-10 6z"/></svg></button>'''
def room(title, lead, more="", tall=False):
    """The top of a page, from inside the building."""
    return f'''<section class="room-top{" tall" if tall else ""}"><canvas data-hall="within" aria-hidden="true"></canvas><div class="w"><h1 class="h1">{title}{STOP}</h1><p class="lead">{lead}</p>{more}{STILL}</div></section>
'''
def head(title, lead="", tag="h2"): return f'<div class="head"><{tag} class="h2">{title}{STOP}</{tag}>' + (f'<p class="lead">{lead}</p>' if lead else "") + '</div>'
def sec(inner, cls="", sid=""): return f'<section class="sec{" " + cls if cls else ""}"{f" id={chr(34)}{sid}{chr(34)}" if sid else ""}><div class="w">{inner}</div></section>\n'
def ledger(caption, heads, rows):
    """`rows`: a name, then its cells; a cell given as ("n", text) is a number."""
    th = "".join(f'<th scope="col"{" class=n" if h.startswith("#") else ""}>{h.lstrip("#")}</th>' for h in heads)
    td = lambda c: f'<td class="n">{c[1]}</td>' if isinstance(c, tuple) else f'<td>{c}</td>'
    return f'<table class="led">' + (f'<caption>{caption}</caption>' if caption else "") + (f'<thead><tr>{th}</tr></thead>' if heads else "") + '<tbody>' + "".join(f'<tr><th scope="row">{r[0]}</th>' + "".join(td(c) for c in r[1:]) + '</tr>' for r in rows) + '</tbody></table>'
