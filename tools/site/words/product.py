"""The Product page: the seven levels of Eglur, from the language model up, and the building that shows them held beside the words (Toby,
27 December 2026: "do something more like Legora's seven levels - based on our levels which we did work on"). Each level says the thing itself
and shows it once. One made-up matter, rural buses, runs through the examples: a fact, a date or a sentence that one gives, the others give too.
The list on level 3 is not an example: it is what Eglur holds, and has to be kept true."""
import re
from parts import *
from floors import HIGH, NAMES, SMALL, TOWER, middle, stack

# What was published, and what it said. All made up.
STATEMENT, ANSWER, PLENARY, REPORT, TABLES = READ = ["Statement, 16 December", "Written answer, 9 December", "Plenary, 25 November", "Committee report, 4 November", "Budget tables, 21 October"]
QUESTION = "Written question, 9 December"
GRANT, NAMED, SCHOOL = "“From April the grant for rural buses will be £3.5 million. This year it is £4.2 million.”", "“Councils are to say by 12 February which routes are at risk.”", "“No school route will close.”"
ONLY_BUS = "“For many people in these villages, this is the only bus to work.”"
WAS = "from £4.2 million to £3.5 million"

# 1. One model writes, and a second checks.
CHECKED = screen("Today", "Two drafted sentences, and what the second model found for each", f'''<div class="checked"><p class="lab">Written by one model</p><p class="lab">Checked by another</p>
<p class="sf">The grant for rural buses falls {WAS} in April.</p><div class="found"><p class="nm">{dot()}Checked</p><p class="sm">{STATEMENT}</p><p class="sf">{GRANT}</p></div>
<p class="sf"><del>Evening services will be the first to go.</del></p><div class="found"><p class="nm">{dot("off")}No source found</p><p class="sm">Left out</p></div></div>''')

# 2. What was read for an answer, and what was looked for and isn't there.
ASKED = screen("Record", "A question asked in plain words, and its answer", f'''<div class="asked" data-paper data-reads><div class="answer"><h3 class="tt">Where do things stand on rural buses?</h3>
<p class="sf">{say(f"The grant for rural buses falls {WAS} in April.", STATEMENT, GRANT, on=True)} {say("The Minister has said that no school route will close.", PLENARY, SCHOOL)} {say("Councils must say which other routes are at risk by 12 February.", STATEMENT, NAMED)}</p>
<p class="sf">{say("Nothing published says what happens to evening services.")}</p></div>
<div class="read"><p class="lab">Read for this answer</p><ul>{"".join(f"<li data-is='{r}' data-on>{r}<p>{GRANT}</p></li>" if r == STATEMENT else f"<li data-is='{r}'>{r}</li>" for r in READ)}</ul><p class="lab">Looked for, not found</p><p class="none">{dot("off")}Evening services after April</p></div></div>''')

# 3. What is held. True on 27 December 2026.
HELD = [("Senedd", [("Debates and committees", "May 2021"), ("Written questions and answers", "May 2021")]), ("House of Commons", [("Debates", "July 2024"), ("Written questions and answers", "November 2026")]), ("House of Lords", [("Business about Wales", "October 2026")]),
        ("Welsh Government", [("Statements and announcements", "2011"), ("Ministers’ decisions", "January 2026")]), ("Audit Wales, Healthcare Inspectorate Wales and Natural Resources Wales", [("Reports and news", "Late 2026")])]
RECORD = screen("Record", "What Eglur holds of the official record", '<div class="holds"><h3 class="tt">Held on 27 December 2026</h3><table><thead><tr><th scope="col">Where</th><th scope="col">What</th><th scope="col">Since</th></tr></thead>'
  + "".join("<tbody>" + "".join("<tr>" + (f'<th scope="rowgroup" rowspan="{len(rows)}">{where}</th>' if not i else "") + f"<td>{what}</td><td>{since}</td></tr>" for i, (what, since) in enumerate(rows)) + "</tbody>" for where, rows in HELD) + "</table></div>")

# 4. Nine marks on one line. A year that has gone is folded small, as in the app, and the one we are in is open.
YEARS = [("2022", [("m named", 46)]), ("2023", [("a", 34)]), ("2024", [("p", 58)]), ("2025", [("m", 28), ("a", 70)]), ("2026", [("a", 37), ("m", 52), ("m", 90), ("p named", 96)])]
FILE = screen("Memory", "What the office holds on one issue", f'''<div class="file"><h3 class="tt">Rural buses{STOP}</h3>
<div class="two-up"><div><p class="lab">Where the Member stands</p><p class="sf">{say(ONLY_BUS, "")}</p><p class="sm">{PLENARY}</p></div>
<div><p class="lab">Waiting for</p><p class="ui">{say("A reply to the question of 9 December, due 22 January")}</p></div></div>
<div class="time" role="img" aria-label="From June 2022 to 16 December 2026 the Member spoke four times, the Minister answered three times and two papers were published."><p class="kinds"><span>The Member</span><span>Published</span><span>The Minister</span></p>
<ol>{"".join(f'<li><b>{y}</b>' + "".join(f'<i class="{k}" {s(f"left:{x}%")}></i>' for k, x in on) + '</li>' for y, on in YEARS)}</ol><p class="from-then">First raised, June 2022</p><p class="till-now">{STATEMENT}</p></div>
<div class="own"><p class="lab">The office’s work</p><ul><li>Letter to the Minister, 2 December</li><li>Speech for Thursday<span class="waits">{dot("wait")}1 line to change</span></li><li>Newsletter, November</li></ul></div></div>''')

# 5. The same facts, in five forms. What is stated has its round stop: the rest asks, or is the Member's own to say. Each says how long it is.
SCHOOLS = "no school route will close."
def words(text): return len(re.sub(r"<[^>]+>", " ", text.replace(HEARD, "")).replace("&nbsp;", " ").split())
def head(left, right): return f'<p class="head-of"><b>{left}</b><span>{right}</span></p>'
def lines(*some): return "".join(f'<p class="sf">{x}</p>' for x in some)
SPEECH = [say("Most rural bus routes would not run without the grant.", REPORT), say("The grant is worth £3.5 million a year.", STATEMENT), say(f"In November the Minister told us that {SCHOOLS}", PLENARY) + " I welcome that.", "But many of the people I hear from use these buses to get to work, and to get home in the evening. Which evening services will run after April?"]
ASK = say(f"To ask the Minister which evening bus services will run in rural areas after April, when the grant falls {WAS}.", STATEMENT)
LETTER = [say(f"Today’s statement lowers the grant {WAS}.", STATEMENT) + " " + say(f"In November you said that {SCHOOLS}", PLENARY), say("The statement does not mention evening services.", STATEMENT) + " In my constituency people use them to get home from work.", "Could you tell me which evening services will run after April, and when each council will know its share?"]
PRESS = [say(f"The grant for rural buses will fall {WAS} in April, the Minister said today.", STATEMENT), "The Member said: " + say(ONLY_BUS, PLENARY), say("Councils have until 12 February to say which routes are at risk.", STATEMENT)]
NEWS = [say(f"The grant that helps to pay for rural buses falls {WAS} in April.", STATEMENT), say(f"The Minister has said that {SCHOOLS}", PLENARY) + " " + say("I have asked which evening services will run.", QUESTION)]
def told(text): return f"{words(text)} words"
FORMS = [
 ("Question", "ask", head("Written question", "16 December") + '<p class="who">For the Minister responsible for transport</p>' + lines(ASK), told(ASK)),
 ("Speech", "speech", head("Speech for Thursday", "17 December") + lines(*SPEECH), told(" ".join(SPEECH)) + f", about {round(words(' '.join(SPEECH)) / 130 * 12) * 5} seconds"),
 ("Letter", "letter", head("The Member", "16 December") + '<p class="who">The Minister responsible for transport</p>' + lines("Dear Minister,") + '<p class="about">The grant for rural buses</p>' + lines(*LETTER, "Yours sincerely,") + '<p class="sign">The Member</p>', told(" ".join(LETTER)) + ", one page"),
 ("Press statement", "press", head("For release", "16 December") + '<h4 class="tt">Rural bus grant to fall by £700,000</h4>' + lines(*PRESS) + '<p class="ends">Ends</p>', told(" ".join(PRESS))),
 ("Newsletter", "news", head("Newsletter", "January") + '<h4 class="tt">Rural buses after April</h4><div class="cols"><div>' + lines(*NEWS) + '</div>'
  + f'<dl><dt>22 January</dt><dd>{say("The answer is due.", QUESTION)}</dd><dt>12 February</dt><dd>{say("Councils say which routes are at risk.", STATEMENT)}</dd><dt>April</dt><dd>{say("The new grant begins.", STATEMENT)}</dd></dl></div>', told(" ".join(NEWS)))]
MADE = screen("Today", "One issue, written in five forms", f'''<div class="forms" data-forms data-first="2"><div class="tabs" data-tabs hidden aria-label="Forms">{"".join(f'<button type="button" id="tab-{c}" aria-controls="form-{c}">{n}</button>' for n, c, *_ in FORMS)}</div>
<div class="pieces">{"".join(f'<section class="piece {c}" id="form-{c}" aria-labelledby="name-{c}" data-form><h3 class="name" id="name-{c}">{n}</h3><div class="sheet" data-paper>{x}<p class="measure">{l}</p></div></section>' for n, c, x, l in FORMS)}</div></div>''')

# 6. A new statement, and three things of the office's own that it bears on.
CHANGED = screen("Today", "A new statement, and three things of the office’s own that it bears on", f'''<div class="touch" data-join data-paper><svg class="web" aria-hidden="true"><path pathLength="1"/><path pathLength="1"/><path pathLength="1"/></svg>
<div class="sheet new"><p class="lab">New today</p><h3 class="tt">Rural bus grant, 2027 to 2028</h3><p class="sm">{STATEMENT}</p><p class="sf source">{GRANT[1:-1]}<i class="dot" data-root aria-hidden="true"></i></p></div>
<ul class="held"><li class="sheet">{dot()}<p class="nm">Question of July</p><p class="st">answered</p></li>
<li class="sheet open"><p class="nm">Speech for Thursday</p><p class="sf">{SPEECH[0]}</p><p class="sf marked">{dot("wait")}The grant is worth <del><span class="sr">no longer </span>£4.2 million</del> <span class="nb"><ins><span class="sr">now </span>£3.5 million</ins>{cite(STATEMENT)}</span> a year.</p><p class="sf">{SPEECH[2]}</p></li>
<li class="sheet">{dot()}<p class="nm">Letter to the Minister</p><p class="st">still right</p></li></ul></div>''')

# 7. One request, as it is logged.
LOG = [("10.02", "A member of staff asked for a letter to the Minister", None), ("10.02", "Public information only", None), ("10.02", "Sent to Claude", None), ("10.03", "Each sentence of the answer checked", None), ("10.03", "Two sentences marked, no source found", "off")]
LOGGED = screen("Today", "The log of one request", f'''<div class="log"><h3 class="tt">One request, 16 December</h3><table><caption class="sr">What was logged, and when</caption><tbody>{"".join(f'<tr><th scope="row">{t}</th><td>{dot(k) if k else ""}{x}</td></tr>' for t, x, k in LOG)}</tbody></table><p class="kept">{dot()}Kept in London</p></div>''')

LEVELS = [
 ("Claude, made by Anthropic. One model writes, and a second checks each sentence against its source.", CHECKED),
 ("Eglur looks things up before it writes: by issue, person, date or question number. If it finds nothing, it says so.", ASKED),
 ("Senedd debates and committees since May 2021. House of Commons debates since July 2024. Written questions, Ministers’ statements and decisions. New items are added through the day.", RECORD),
 ("One file for each issue: what the Member has said and asked, what they were told, and what the office has already written on it.", FILE),
 ("Which Minister is responsible. What a written question may ask. How a letter, a speech or a newsletter item is set out, and how long it should be.", MADE),
 ("Today shows what needs attention. Memory holds the issues. Record searches everything that has been said. Drafts are changed there, then copied into Word or an email.", CHANGED),
 ("The database is in London and encrypted. Each office sees only its own work. Every request to a model is logged. Anything without a source is marked.", LOGGED)]
def name(k): return f'<li {s(f"--up:{HIGH - middle(k)}")}><a href="#level-{k + 1}"><b>{k + 1}</b>{NAMES[k]}</a></li>'
def level(k, words, shown): return f'<section class="level" id="level-{k + 1}" data-level>{stack(k)}<h2 class="h2"><span class="nr">{k + 1}</span>{NAMES[k]}{STOP}</h2><p class="lead">{words}</p>{shown}</section>\n'
NOW = [("Eglur is being tested, with public information only.", ""), ("Next come an office’s own documents, email and diary, once the security test is passed.", "off"), ("After that, councils, Scotland and Northern Ireland.", "off")]
PRODUCT = f'''<div class="levels" data-levels><div class="w"><header class="told"><h1 class="h1">Seven levels{STOP}</h1><p class="lead">The first is a language model, which anyone can use. The other six are what a political office needs around it.</p><p class="sm">The examples are made up. The list on level 3 is what Eglur holds.</p></header>
<nav class="tower" aria-label="The seven levels">{TOWER}<ol class="names">{"".join(name(k) for k in range(7))}</ol></nav>{SMALL}
<div class="each">''' + keep("".join(level(k, *x) for k, x in enumerate(LEVELS))) + '</div></div></div>\n' \
 + sec(f'<div class="stage-now" id="stage"><h2 class="h2">Where it is now{STOP}</h2><ul class="when">' + "".join(f'<li>{dot(k)}<p class="lead">{t}</p></li>' for t, k in NOW) + '</ul></div>')
END = ("See it on an issue the office is working on", "Thirty minutes, by video.")
