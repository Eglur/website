"""The front page: one building, and a few plain sentences (Toby, 26 December 2026: "I don’t like the direct address. It’s presumptuous"; 27 December, of the last
words: "It comes across as so inauthentic and vague"). What Eglur is, first; then why, what it does in a week, what it doesn't do, where it came from, and how to
see it. Each sentence says a thing with its day, its place or its number, as somebody would say it aloud to a colleague."""
from parts import *

def beat(n, inner, cls="", more=""): return f'<section class="beat{" " + cls if cls else ""}" data-beat="{n}"{more}><div class="w">{inner}</div></section>\n'
DOES = [("Each morning", "It shows what has been published on the Member’s issues, and what that changes."), ("Before a meeting", "It sets out what was said last time, and what could be asked."), ("When something has to be written", "It writes a first draft for staff to change."), ("When somebody leaves", "The history of each issue stays.")]
HOME = f'''<div class="walk" data-walk><div class="stage"><canvas data-hall="walk" role="img" aria-label="A small sphere stands in front of a great building of fine columns. The walls sink away and leave it alone, then rise again behind it."></canvas>{STILL}</div>
''' \
 + beat(0, f'''<div class="say"><h1 class="h1"><span class="nb">The AI platform</span> for political offices{STOP}</h1>
<p class="three">Eglur reads the official record, keeps what the office has said on each issue, and drafts the next question, speech, letter or briefing. Every fact links to where it was said.</p>
<p class="acts"><a class="btn" href="/contact">Book a demonstration</a></p></div>''', "first") \
 + beat(1, f'<h2 class="big two-say"><span>A Minister has a department{STOP}</span> <span>The Member asking the questions has a handful of staff{STOP}</span></h2>') \
 + beat(2, f'<h2 class="big two-say"><span>Most of what they need is already public{STOP}</span> <span>Finding it is the slow part{STOP}</span></h2>') \
 + beat(3, f'''<div class="hold"><h2 class="big">What it does{STOP}</h2>
<ul class="lines">''' + "".join(f'<li data-rises><h3>{n}{STOP}</h3><p>{t}</p></li>' for n, t in DOES) + '</ul><p class="p"><a href="/product">The seven levels</a></p></div>', "long") \
 + beat(4, f'''<div class="page"><div><h2 class="h2">What it doesn’t do{STOP}</h2><p class="lead">It can’t send or publish anything. It doesn’t read an office’s email, and won’t until our security has been independently tested.</p></div>
<div><h2 class="h2">Where it began{STOP}</h2><p class="lead">Eglur began as a small tool for press releases and questions, built during work experience in a Senedd office.</p><p class="p"><a href="/about">The company</a></p></div></div>''', "tale", " data-last") \
 + f'''<section class="beat end" data-beat="5"><div class="w"><h2 class="big">See it on an issue the office is working on{STOP}</h2><p class="lead">Thirty minutes, by video.</p><p class="acts"><a class="btn ink" href="/contact">Book a demonstration</a></p></div></section>
<div class="bloom" data-bloom hidden></div></div>
'''
