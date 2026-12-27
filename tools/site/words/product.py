"""The Product page: the whole of it in one drawing, then its five parts, each with a screen of the app (Toby, 27 December 2026: "It shows
the product as tracking issues and drafting questions which is remarkably easy. Eglur is much more than that"). One made-up matter, rural
buses, runs through all of it: what one screen says, the others say too."""
import math
from parts import *

# ---- 1. How it fits together: the building from above ----
# Three rings that touch where the dot stands, as in building/orbits.ts, and seen from a height, so each is LOW as deep as it is wide. Every
# fine line is part of a circle that stands upright on the dot, so it crosses each ring at a right angle. Half the lines end at the second
# ring and half of the rest at the third, so they lie as close together far out as near: much is published, and less of it goes on inward.
WIDE, HIGH, X, Y, R, LOW = 1280, 690, 640, 604, 520, .56
def crossing(a, k):
    """Where the line that crosses the outer ring at `a` degrees, seen from the dot, crosses the ring `k` as wide."""
    b = math.atan2(math.sin(math.radians(a)), k * math.cos(math.radians(a))); far = 2 * k * R * math.sin(b)
    return X + far * math.cos(b), Y - far * math.sin(b) * LOW
def thread(a, k, to):
    """That line, from one ring to another, or to the dot (0)."""
    (x, y), (u, v), r = crossing(a, k), crossing(a, to) if to else (X, Y), abs(R * math.tan(math.radians(a)))
    return f"M{x:.1f} {y:.1f}A{r:.1f} {r * LOW:.1f} 0 0 {int(a > 90)} {u:.1f} {v:.1f}"
# Between which rings, how many degrees apart, and how wide a way is left down the middle, where the names stand.
THREADS = "".join(thread(a, k, to) for k, to, each, aisle in ((1, .75, 1.5, 5), (.75, .5, 3, 10), (.5, 0, 6, 14)) for a in (each * n for n in range(1, int(180 / each))) if abs(a - 90) > aisle)
def light(a, takes, begun):
    """A small light on its way in, along one line: it goes round the middle of that line's own circle, so it never leaves it."""
    left = a > 90; a = 180 - a if left else a; r = R * math.tan(math.radians(a)); on = lambda px: f"{r * math.cos(px / r):.1f} {r * math.sin(px / r):.1f}"
    trace = "".join(f'<path class="trace t{n}" d="M{on(14 * n)}A{r:.1f} {r:.1f} 0 0 1 {on(14 * n + 14)}"/>' for n in range(3))
    return f'''<g transform="translate({X - r if left else X + r:.1f} {Y}) scale({"-1" if left else "1"} {LOW})"><g class="light" {s(f"--from:{-2 * a:.2f}deg;animation-duration:{takes}s;animation-delay:-{begun}s")}>{trace}<path class="bead rim" d="M{r:.1f} 0h.01"/><path class="bead" d="M{r:.1f} 0h.01"/></g></g>'''
RINGS = [ # a ring: its name, how wide, how far down its name stands, and what stands on it, by the line each is on and how far up its name is moved to clear the ring
 ("The record", 1, 54, [("Parliaments", 121.5, 3), ("Governments", 58.5, 3), ("Public bodies", 31.5, 0), ("Councils, planned", 148.5, 0)]),
 ("The memory", .75, 199, [("Positions", 126, 4), ("Questions and answers", 60, 5), ("Finished work", 45, 0)]),
 ("The work", .5, 344, [("Briefs", 114, 9), ("Questions", 132, 4), ("Speeches", 144, 1), ("Letters", 66, 9), ("Statements", 48, 4), ("Newsletters", 36, 1)])]
LIGHTS = [(120, 30, 4), (60, 32, 19), (30, 27, 9), (132, 29, 21), (48, 31, 27), (108, 34, 13), (72, 35, 30), (144, 28, 1), (36, 28, 17)]
def at(x, y): return s(f"left:{x / WIDE * 100:.2f}%;top:{y / HIGH * 100:.2f}%")
def ring(name, k, down, on):
    names = "".join(f'<li {at(*crossing(a, k))}{" class=l" if a > 90 else ""}>{dot("off" if "planned" in n else "")}<span{" " + s(f"--up:{up}px") if up else ""}>{n}</span></li>' for n, a, up in on)
    return f'<div class="ring"><h3 {at(X, down)}>{name}</h3><ul>{names}</ul></div>'
ovals = "".join(f'<ellipse cx="{X}" cy="{Y - k * R * LOW:.1f}" rx="{k * R:.0f}" ry="{k * R * LOW:.1f}"/>' for _, k, _, _ in RINGS)
PLAN = f'''<section class="plan"><div class="w"><h2 class="sr">How it fits together</h2>
<div class="floor"><svg viewBox="0 0 {WIDE} {HIGH}" role="img" aria-label="The building seen from above. Three rings lie one inside another, and all three touch at the front, where a dot stands. The outer ring is the record, the middle ring is the memory, the inner ring is the work, and the dot is the office. Fine lines run in from the outer ring, across the other two, and meet at the dot.">
<defs><radialGradient id="ball" cx=".31" cy=".27" r=".78"><stop offset="0" stop-color="#d6f4ee"/><stop offset=".24" stop-color="#b0e4da"/><stop offset=".56" stop-color="#8fd1c6"/><stop offset=".82" stop-color="#68b2a6"/><stop offset="1" stop-color="#428e82"/></radialGradient>
<radialGradient id="under"><stop offset="0" stop-color="#10463e" stop-opacity=".42"/><stop offset="1" stop-color="#10463e" stop-opacity="0"/></radialGradient>
<radialGradient id="near" gradientUnits="userSpaceOnUse" cx="{X}" cy="{Y}" r="200"><stop offset=".08" stop-color="#555"/><stop offset="1" stop-color="#fff"/></radialGradient><mask id="far" maskUnits="userSpaceOnUse" x="0" y="0" width="{WIDE}" height="{HIGH}"><path fill="url(#near)" d="M0 0h{WIDE}v{HIGH}H0z"/></mask></defs>
<g class="ground">{ovals}</g><path class="threads" mask="url(#far)" d="{THREADS}"/><g class="walls">{ovals}</g>
<ellipse cx="{X + 9}" cy="{Y + 17}" rx="30" ry="7.5" fill="url(#under)"/><circle cx="{X}" cy="{Y}" r="17" fill="url(#ball)"/>{"".join(f'<text x="{X}" y="{down + 14}">{n}</text>' for n, _, down, _ in RINGS)}<text x="{X}" y="{Y + 74}">The office</text></svg><svg class="lights" viewBox="0 0 {WIDE} {HIGH}" aria-hidden="true">{"".join(light(*l) for l in LIGHTS)}</svg>
{"".join(ring(*r) for r in RINGS)}<p class="stands" {at(X, Y + 46)}>The office</p>{STILL}</div>
<p class="lead">What is published meets what the office already knows, and what comes out is ready to check.</p></div></section>
'''

# ---- 2. The five parts ----
READ = ["Statement, 16 December", "Written answer, 9 December", "Plenary, 25 November", "Committee report, 4 November", "Budget tables, 21 October"]; STATEMENT, PLENARY = READ[0], READ[2]
GRANT, NAMED, SCHOOL = "“The grant for rural buses will be £3.5 million from April.”", "“Councils are to say by 12 February which routes are at risk.”", "“No school route will close.”"  # their own words
def part(title, words, shot, cls=""): return f'<section class="part{" " + cls if cls else ""}"><div class="w"><div class="said"><h2 class="h2">{title}{STOP}</h2><p class="lead">{words}</p></div>{shot}</div></section>\n'

ASKED = screen("Record", "A question asked in plain words, and its answer", f'''<div class="asked" data-paper data-reads><div class="answer"><h3 class="tt">Where do things stand on rural buses?</h3>
<p class="sf">{say("The grant for rural buses falls from £4.2 million to £3.5 million in April.", STATEMENT, GRANT, on=True)} {say("The Minister has said that no school route will close.", PLENARY, SCHOOL)} {say("Councils must say which other routes are at risk by 12 February.", STATEMENT, NAMED)}</p>
<p class="sf">{say("Nothing published says what happens to evening services.")}</p></div>
<div class="read"><p class="lab">Read for this answer</p><ul>{"".join(f"<li data-is='{r}' data-on>{r}<p>{GRANT}</p></li>" if r == STATEMENT else f"<li data-is='{r}'>{r}</li>" for r in READ)}</ul></div></div>''')

# Nine marks on one line. A year that has gone is folded small, as in the app, and the one we are in is open.
YEARS = [("2022", [("m named", 46)]), ("2023", [("a", 34)]), ("2024", [("p", 58)]), ("2025", [("m", 28), ("a", 70)]), ("2026", [("a", 37), ("m", 52), ("m", 90), ("p named", 96)])]
FILE = screen("Memory", "What the office holds on one matter", f'''<div class="file"><h3 class="tt">Rural buses{STOP}</h3>
<div class="two-up"><div><p class="lab">Where the Member stands</p><p class="sf">{say("“The last bus home should not be the first to go.”", "")}</p><p class="sm">Plenary, 25 November</p></div>
<div><p class="lab">Waiting for</p><p class="ui">{say("A reply to the question of 9 December, due 22 January")}</p></div></div>
<div class="time" role="img" aria-label="From June 2022 to 16 December 2026 the Member spoke four times, the Minister answered three times and two papers were published."><p class="kinds"><span>The Member</span><span>Published</span><span>The Minister</span></p>
<ol>{"".join(f'<li><b>{y}</b>' + "".join(f'<i class="{k}" {s(f"left:{x}%")}></i>' for k, x in on) + '</li>' for y, on in YEARS)}</ol><p class="from-then">First raised, June 2022</p><p class="till-now">Statement, 16 December</p></div>
<div class="own"><p class="lab">The office’s work</p><ul><li>Letter to the Minister, 2 December</li><li>Speech for Thursday<span class="waits">{dot("wait")}2 lines to update</span></li><li>Newsletter, November</li></ul></div></div>''')

# The speech stands here with its second line corrected, and again below, finished.
SPEECH = "The last bus home should not be the first to go.", say("The grant is worth £3.5 million a year.", STATEMENT), say("In May the Minister told this Chamber that no pupil would lose their place in the middle of a course.", "Plenary, May")
TOUCHED = screen("Today", "A new paper, and the three things of the office’s own that it touches", f'''<div class="touch" data-join data-paper><svg class="web" aria-hidden="true"><path pathLength="1"/><path pathLength="1"/><path pathLength="1"/></svg>
<div class="sheet new"><p class="lab">New today</p><h3 class="tt">Rural bus grant, 2027 to 2028</h3><p class="sm">Statement, 16 December</p><p class="sf source">{GRANT[1:-1]}<i class="dot" data-root aria-hidden="true"></i></p><p class="sf">{NAMED[1:-1]}</p></div>
<ul class="held"><li class="sheet">{dot()}<p class="nm">Question of July</p><p class="st">answered</p></li>
<li class="sheet open"><p class="nm">Speech for Thursday</p><p class="sf">{SPEECH[0]}</p><p class="sf marked">{dot("wait")}The grant is worth <del><span class="sr">no longer </span>£4.2 million</del> <span class="nb"><ins><span class="sr">now </span>£3.5 million</ins>{cite(STATEMENT)}</span> a year.</p><p class="sf">{SPEECH[2]}</p></li>
<li class="sheet">{dot()}<p class="nm">Letter to the Minister</p><p class="st">still right</p></li></ul></div>''')

MEETING = screen("Today", "A page prepared for a meeting", f'''<div class="meet" data-paper><div class="top"><h3 class="tt">Transport committee, Tuesday 10.00</h3><ol class="ready" aria-label="How ready it is"><li>Head start</li><li aria-current="step">Papers in</li><li>Ready</li></ol></div>
<dl><div><dt>What matters</dt><dd class="ui"><p>{say("The grant falls to £3.5 million in April.", STATEMENT)}</p><p>{say("Councils must name the routes at risk by 12 February.", STATEMENT)}</p></dd></div>
<div><dt>Said last time</dt><dd><p class="sf">{say("“No pupil will lose their place in the middle of a course.”", "")}</p><p class="sm">The Minister, May</p></dd></div>
<div><dt>Worth asking</dt><dd><p class="tt">Does that still stand when the evening routes <span class="nb">close?{dot("wait")}</span></p></dd></div></dl></div>''')

# The same facts, in five forms. Each is set as that form is, and what is stated in it has its round stop: the rest asks, or says what the Member thinks.
WAS = "from £4.2 million to £3.5 million"
def top(left, right="16 December"): return f'<p class="head-of"><b>{left}</b><span>{right}</span></p>'
def lines(*some): return "".join(f'<p class="sf">{x}</p>' for x in some)
FORMS = [
 ("Question", "ask", top("For written answer") + '<p class="who">The Member</p>' + lines(say(f"To ask the Minister which evening services will run after April, when the grant for rural buses falls {WAS}.", STATEMENT))),
 ("Speech", "speech", top("Speech for Thursday", "17 December") + lines(*SPEECH, say("In November we were told that no school route will close.", PLENARY), "What will happen to the evening buses?", "Does what the Minister said in May still stand?")),
 ("Letter", "letter", top("The Member") + '<p class="who">The Minister</p>' + lines("Dear Minister,") + '<p class="about">The grant for rural buses</p>' + lines(say(f"Today’s statement lowers the grant {WAS}.", STATEMENT), say("In November you said that no school route will close.", PLENARY), say("Councils have until 12 February to say which other routes are at risk.", STATEMENT), say("The statement does not mention evening services.", STATEMENT) + " Which of them will run after April?", "Yours sincerely,") + '<p class="sign">The Member</p>'),
 ("Press statement", "press", top("For release") + '<h4 class="tt">Rural bus grant to fall in April</h4>' + lines(say(f"The grant for rural buses will fall {WAS} in April, the Minister said today.", STATEMENT), "The Member said: " + say("“The last bus home should not be the first to go.”", PLENARY), say("Councils have until 12 February to say which other routes are at risk.", STATEMENT)) + '<div class="notes"><p>Ends</p><p>Notes. The Minister’s statement was published on 16 December. The Member was speaking in Plenary on 25 November.</p></div>'),
 ("Newsletter", "news", top("Newsletter", "January") + '<h4 class="tt">What is changing on rural buses</h4><div class="cols"><div>' + lines(say(f"The grant that helps to pay for them falls {WAS} in April.", STATEMENT), say("The Minister has said that no school route will close.", PLENARY)) + '<blockquote>“The last bus home should not be the first to go.”</blockquote><p class="sm">The Member, 25 November</p></div>'
  + f'<dl><dt>22 January</dt><dd>{say("An answer to the Member’s question is due.", "Written question, 9 December")}</dd><dt>12 February</dt><dd>{say("Councils say which other routes are at risk.", STATEMENT)}</dd><dt>April</dt><dd>{say("The new grant begins.", STATEMENT)}</dd></dl></div>')]
FOOT = f'<p class="basis"><span>{dot()}Every fact has its source.</span> <span>{dot("wait")}A person decides whether it is used.</span></p>'
MADE = screen("Today", "One matter, finished in five forms", f'''<div class="forms" data-forms data-first="2"><div class="tabs" data-tabs hidden aria-label="Forms">{"".join(f'<button type="button" id="tab-{c}" aria-controls="form-{c}">{n}</button>' for n, c, _ in FORMS)}</div>
<div class="pieces">{"".join(f'<section class="piece {c}" id="form-{c}" aria-labelledby="name-{c}" data-form><h3 class="name" id="name-{c}">{n}</h3><div class="sheet" data-paper>{x}{FOOT}</div></section>' for n, c, x in FORMS)}</div></div>''')

PARTS = part("The official record, in one place", "Debates, answers, decisions, reports and announcements, read as they are published. A question in plain words gets an answer with its sources.", ASKED) \
 + part("A memory that stays when people leave", "Where the Member stands on each issue, what they have asked and been told, and every piece of work the office has finished.", FILE, "flip") \
 + part("It shows what each change touches", "When something is published, it is set beside all that the office has said, asked and written. Each line that needs to change is marked, with the new fact beside it.", TOUCHED, "whole") \
 + part("Every meeting, prepared", "What matters, what was said last time, and what to ask. Each page says how complete it is.", MEETING) \
 + part("Finished work, in the form it is needed", "Briefs, questions, speeches, letters, replies, press statements and newsletters, all resting on the same checked facts.", MADE, "flip")

NOW = [("Being tested now", "The public record of Westminster and the Senedd, and everything on this page that rests on it.", ""), ("Planned for 2027", "An office’s own documents, inbox and diary, once the security checks are passed. Scotland, Northern Ireland and councils.", "off")]
PRODUCT = room("One system behind the whole office", "It holds the official record and the office’s own memory side by side, and does the work that rests on both.") \
 + PLAN + keep(PARTS) + '<div class="w"><p class="sm under">These examples are made up.</p></div>\n' \
 + sec('<h2 class="sr">What Eglur never does</h2><ul class="never"><li>It never sends anything.</li><li>It never publishes anything.</li><li>It never takes a party’s side.</li><li>A person always decides' + STOP + '</li></ul>', cls="desk", sid="you") \
 + sec(f'<div class="stage-now" id="stage"><h2 class="h2">What is ready now{STOP}</h2><div class="when">' + "".join(f'<div><h3 class="h3">{dot(k)}{t}</h3><p class="p">{d}</p></div>' for t, d, k in NOW) + '</div></div>')
END = ("See it on a real issue", "Thirty minutes, on any issue an office chooses, with every source shown.")
