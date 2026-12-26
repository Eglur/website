"""The company, and how to reach it."""
import os
from parts import *
RULES = [("We treat every party the same", "No paid content, no party data, and no views of its own."), ("A person always decides", "Eglur suggests. Nothing is used until someone in the office agrees."),
         ("Every fact shows its source", "If we can’t show where a fact comes from, we don’t call it a fact."), ("We say what isn’t ready yet", "We publish the answers we don’t have yet beside the ones we do.")]
FACTS = [("Registered name", "Eglur Technologies Ltd"), ("Company number", "17624540, England and Wales"), ("Registered office", "128 City Road, London EC1V 2NX"), ("Data protection", "Registered with the Information Commissioner’s Office, ZC325203"),
         ("Security", '<a class="link" href="/trust#report">Cyber Essentials certified</a>, to 22 December 2027'), ("Write to us", '<a class="link" href="mailto:contact@eglurtech.com">contact@eglurtech.com</a>')]
ABOUT = room("We make software for the offices of elected representatives", "So that the people asking the questions are as well prepared as the people answering them.") \
 + sec(f'''<div class="story"><img src="/img/toby-middlemist-800.webp" width="800" height="1000" alt="Toby Middlemist, founder of Eglur" decoding="async"><div><h2 class="h2">It began in a Member’s office{STOP}</h2>
<p class="lead">Working in a Senedd office, I saw how much of a good team’s week goes on finding and checking things, and how much is lost when someone moves on.</p>
<p class="lead">Eglur is the tool I wish that office had.</p><p class="p"><strong {s("color:var(--ink);font-weight:600")}>Toby Middlemist</strong>, founder</p></div></div>''', cls="near") \
 + sec('<h2 class="sr">What we hold ourselves to</h2><ul class="never rules">' + "".join(f"<li>{t}.</li>" for t, _ in RULES) + '</ul>', cls="desk", sid="rules") \
 + sec(f'<div class="split"><div><h2 class="h2">The company{STOP}</h2><p class="lead">Based in the UK, and independent of every party. Eglur is Welsh for clear.</p></div><div>{ledger("", [], FACTS)}</div></div>', sid="company") \
 + sec(f'<div class="now" id="offices"><h2 class="h2">We’re looking for our first offices{STOP}</h2><p class="lead">A small number, from more than one party. They can stop at any time, and we never use an office’s name without its written permission.</p><p class="acts"><a class="btn line" href="/contact">Ask to be one of them</a></p></div>', cls="flush")
FORM = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "form.html"), encoding="utf-8").read().strip()
CONTACT = f'''<section class="room-top"><canvas data-hall="within" aria-hidden="true"></canvas><div class="w" {s("padding-bottom:clamp(40px,6vw,96px)")}><div class="contact"><div><h1 class="h1">Book a demonstration{STOP}</h1><p class="lead">Name one issue, and see what Eglur finds on it, with every source. It takes thirty minutes.</p>
<p class="p" {s("margin-top:26px")}>Or write to <a href="mailto:contact@eglurtech.com">contact@eglurtech.com</a></p></div>{FORM}</div></div></section>
'''
