"""The front page: why Eglur, and few words (Toby, 30 December 2026: "We need to be more focused on the why, and less specific in just a minister and a question.
We can be specific on the product page. The opener is the hook. Keep it like a good flow, but bigger"). The first line is Eglur's mission in his own words. Then what an
institution has, what an elected office has, what Eglur gives it, and what that is for. Nothing here is still to come: how it works is on the Product page."""
from parts import *

def beat(n, inner, cls="", more=""): return f'<section class="beat{" " + cls if cls else ""}" data-beat="{n}"{more}><div class="w">{inner}</div></section>\n'
GIVES = [("The public record, followed", "What was said, decided and promised on each issue, as it is published."), ("A memory that stays", "What the office has said and done is still there when staff change."), ("A start on the work", "The next speech, letter, question or briefing begins from the facts, with a link to each source."), ("People who decide", "Staff change it and choose what is used. Eglur can’t send or publish anything.")]
HOME = f'''<div class="walk" data-walk><div class="stage"><canvas data-hall="walk" role="img" aria-label="A small sphere stands in front of a great building of fine columns. The walls sink away and leave it alone, then rise again behind it."></canvas>{STILL}</div>
''' \
 + beat(0, f'''<div class="say"><h1 class="h1">The capacity of an institution for every public servant{STOP}</h1>
<p class="three">Eglur is the AI platform for political offices. It follows the public record, keeps the office’s memory and starts the work.</p>
<p class="acts"><a class="btn" href="/contact">Book a demonstration</a></p></div>''', "first") \
 + beat(1, f'<h2 class="big">A government has departments, experts and records going back decades{STOP}</h2>') \
 + beat(2, f'<h2 class="big two-say"><span>The people elected to represent the public have a handful of staff{STOP}</span> <span>A councillor often has none{STOP}</span></h2>') \
 + beat(3, f'''<div class="hold"><h2 class="big">What Eglur gives them{STOP}</h2>
<ul class="lines">''' + "".join(f'<li data-rises><h3>{n}{STOP}</h3><p>{t}</p></li>' for n, t in GIVES) + '</ul><p class="p"><a href="/product">How Eglur works</a></p></div>', "long") \
 + beat(4, f'''<div class="for"><h2 class="big">That leaves more time for the people they were elected to serve{STOP}</h2>
<p class="lead">Eglur began during work experience in a Senedd office, as a small tool for press releases and questions. <a class="link" href="/about">The company</a></p></div>''', "tale", " data-last") \
 + f'''<section class="beat end" data-beat="5"><div class="w"><h2 class="big">See Eglur at work{STOP}</h2><p class="lead">Thirty minutes, by video, on an issue the office chooses.</p><p class="acts"><a class="btn ink" href="/contact">Book a demonstration</a></p></div></section>
<div class="bloom" data-bloom hidden></div></div>
'''
