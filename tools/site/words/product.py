"""The Product page: the three things it does, a sentence each. Every example is made up."""
from parts import *

def src(text, where):
    """A made-up sentence whose round stop opens where it came from."""
    a, _, z = text.rpartition(" ")
    return f'{a} <span class="nb">{z}<button type="button" class="cite" data-from="{html.escape(where)}" aria-expanded="false" aria-label="Where this comes from"></button></span>'
def moment(title, words, paper): return f'<li class="moment"><div class="said"><h2 class="big">{title}{STOP}</h2><p class="lead">{words}</p></div><div class="paper" data-paper>{paper}</div></li>\n'
MOMENTS = [
 ("It spots what has changed", "And shows what the Member has said about it before.",
  f'''<p class="sm">New today</p><p class="tt">The grant for rural buses will fall{STOP}</p><hr><p class="sm">The Member, on 25 November</p><p class="sf">“Will the grant for rural buses stay at this year’s level?”</p>'''),
 ("It prepares Members for meetings", "What was promised last time, and what to ask next.",
  f'''<p class="sm">The Minister, in May</p><p class="sf">“No pupil will lose their place in the middle of a course.”</p><hr><p class="sm">{dot("wait")}Worth asking on Tuesday</p><p class="tt">Does that still stand?</p>'''),
 ("It writes the first draft", "Questions, letters, speeches and press releases. Press the round stop to see where a fact comes from.",
  f'''<p class="sf">Dear Minister,</p><p class="sf">{src("Your statement lowers our grant from £4.2 million to £3.5 million", "The Minister’s statement, 16 December")}</p><p class="sf">Will you say which routes are at risk?</p>''')]
PRODUCT = room("What Eglur does for an office", "Three jobs, each ready for a person to check.") \
 + '<section class="moments"><div class="w"><ol>\n' + "".join(moment(*m) for m in MOMENTS) + '</ol><p class="sm under">These examples are made up.</p></div></section>\n' \
 + sec('<h2 class="sr">What Eglur never does</h2><ul class="never"><li>It never sends anything.</li><li>It never publishes anything.</li><li>It never takes a party’s side.</li><li>A person always decides' + STOP + '</li></ul>', cls="desk", sid="you") \
 + sec(f'<div class="now" id="stage"><h2 class="h2">What is ready now{STOP}</h2><p class="lead">Eglur is being tested now, on the public record of Westminster and the Senedd. Scotland, Northern Ireland and councils are planned.</p></div>')
END = ("See it on a real issue", "Thirty minutes, on any issue an office chooses, with every source shown.")
