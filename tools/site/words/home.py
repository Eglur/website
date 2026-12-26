"""The front page: one building and a few sentences (Toby, 26 December 2026: "Better to have a simple explanation and have people
intrigued than an overload that leaves people confused"; "Some of the slogans are a bit vague and confusing"; "I don’t like the direct address. It’s presumptuous"). Why comes first, then what
Eglur does, then one made-up example, then us. Every sentence says a thing somebody could picture, and none tells the reader about
themselves."""
from parts import *

def beat(n, inner, cls="", more=""): return f'<section class="beat{" " + cls if cls else ""}" data-beat="{n}"{more}><div class="w">{inner}</div></section>\n'
LINES = ["It reads what governments and parliaments publish.", "It remembers what a representative has said on each issue.", "It drafts questions, letters and speeches, with a source for every fact."]
STORY = [("1 July", "A Member asks the Minister to protect the last bus home", ""), ("16 December", "Its funding is cut", ""), ("The same day", "Eglur drafts the next question, quoting July’s answer", "wait")]
HOME = f'''<div class="walk" data-walk><div class="stage"><canvas data-hall="walk" role="img" aria-label="A small sphere stands in front of a great building of fine columns. The walls sink away and leave it alone, then rise again behind it."></canvas>{STILL}</div>
''' \
 + beat(0, f'''<div class="say"><h1 class="h1">Clarity for public servants{STOP}</h1>
<p class="is">Software for the offices of elected representatives.</p>
<p class="three"><span>Better information.</span> <span>Less administration.</span> <span>More public service.</span></p>
<p class="acts"><a class="btn" href="/contact">Book a demonstration</a></p></div>''', "first") \
 + beat(1, f'<h2 class="big">A Minister has a whole department behind them{STOP}</h2>') \
 + beat(2, f'<h2 class="big">The people who question them do not{STOP}</h2>') \
 + beat(3, f'''<div class="hold"><h2 class="big">Eglur gives every public servant the capacity of an institution{STOP}</h2>
<ul class="lines">''' + "".join(f'<li data-rises>{t}</li>' for t in LINES) + '</ul></div>', "long") \
 + beat(4, '''<div class="page"><h2 class="sm">For example</h2><ol>''' + "".join(f'<li>{dot(k)}<p class="sm">{d}</p><p class="big">{t}{STOP}</p></li>' for d, t, k in STORY) + '''</ol></div>''', "tale", " data-last") \
 + f'''<section class="beat end" data-beat="5"><div class="w"><h2 class="big">See it on a real issue{STOP}</h2><p class="lead">Thirty minutes, on any issue an office chooses, with every source shown.</p><p class="acts"><a class="btn ink" href="/contact">Book a demonstration</a></p></div></section>
<div class="bloom" data-bloom hidden></div></div>
'''
