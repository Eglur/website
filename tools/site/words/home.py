"""The front page: one building and a few sentences (Toby, 26 December 2026: "Better to have a simple explanation and have people
intrigued than an overload that leaves people confused"; "Some of the slogans are a bit vague and confusing"; "I don’t like the direct address. It’s presumptuous"). Why comes first, then what
Eglur is made of, then one made-up morning that shows it is a system: one announcement, and all that it touches (27 December 2026). Then us. Every sentence says a thing somebody could picture, and none tells the reader about
themselves."""
from parts import *

def beat(n, inner, cls="", more=""): return f'<section class="beat{" " + cls if cls else ""}" data-beat="{n}"{more}><div class="w">{inner}</div></section>\n'
THREE = [("The record", "Debates, answers, decisions and papers, read as they are published."), ("The memory", "What the office has asked, been told and finished, kept when people leave."), ("The work", "Briefs, questions, speeches, letters and statements, each sentence checked against its source.")]
TOUCHES = [("A question the Member asked in July", "has its answer"), ("What the Minister said in May", "has changed"), ("Thursday’s speech", "gives last year’s figure"), ("Tuesday’s committee", "has something new to ask")]
def hour(at, words, kind="", more="", mark=""): return f'<li{mark}><p class="at">{at}</p>{dot(kind)}<p class="tell">{words}{STOP}</p>{more}</li>'
FAN = '<svg class="web" aria-hidden="true">' + '<path pathLength="1"/>' * len(TOUCHES) + '</svg><ul class="held">' + "".join(f'<li>{dot()}<span>{a}</span> <b>{b}</b></li>' for a, b in TOUCHES) + '</ul>'
MORNING = hour("9.30", "A Minister changes the grant for rural buses") + hour("9.36", "Eglur has read the statement, and set it beside everything the office holds", more=FAN, mark=' class="fan" data-join="fall"') + hour("10.00", "A statement, a letter, the corrected speech and a new question are ready for the office to check", "wait")
HOME = f'''<div class="walk" data-walk><div class="stage"><canvas data-hall="walk" role="img" aria-label="A small sphere stands in front of a great building of fine columns. The walls sink away and leave it alone, then rise again behind it."></canvas>{STILL}</div>
''' \
 + beat(0, f'''<div class="say"><h1 class="h1">Clarity for public servants{STOP}</h1>
<p class="is">The AI platform for political offices.</p>
<p class="three">It connects the official record to an office’s own memory, and turns both into finished, sourced work.</p>
<p class="acts"><a class="btn" href="/contact">Book a demonstration</a></p></div>''', "first") \
 + beat(1, f'<h2 class="big">A Minister has a whole department behind them{STOP}</h2>') \
 + beat(2, f'<h2 class="big">The people who question them do not{STOP}</h2>') \
 + beat(3, f'''<div class="hold"><h2 class="big">Eglur gives every public servant the capacity of an institution{STOP}</h2>
<ul class="lines">''' + "".join(f'<li data-rises><h3>{n}{STOP}</h3><p>{t}</p></li>' for n, t in THREE) + '</ul></div>', "long") \
 + beat(4, f'''<div class="page"><h2 class="h2">One announcement, one morning{STOP}</h2><ol class="day">{MORNING}</ol><p class="sm">This example is made up.</p></div>''', "tale", " data-last") \
 + f'''<section class="beat end" data-beat="5"><div class="w"><h2 class="big">See it on a real issue{STOP}</h2><p class="lead">Thirty minutes, on any issue an office chooses, with every source shown.</p><p class="acts"><a class="btn ink" href="/contact">Book a demonstration</a></p></div></section>
<div class="bloom" data-bloom hidden></div></div>
'''
