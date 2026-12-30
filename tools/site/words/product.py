"""The Product page: the five levels of Eglur, from the official record outwards, and the building that shows them, a round for each, held beside the words (Toby,
27 December 2026: "do something more like Legora's seven levels"; 30 December, of the new structure: "update the product and home page of the
website based on this, but sharper, more precise"). Each level says the thing itself and shows it once. One made-up matter, rural buses, runs through the examples: a fact, a date or a sentence that one gives, the others give too.
The list on level 1 is not an example: it is what Eglur holds, and has to be kept true."""
import re
from parts import *
from rounds import N, NAMES, plan

# What was published, and what it said. All made up.
STATEMENT, ANSWER, PLENARY, REPORT, TABLES = READ = ["Statement, 16 December", "Written answer, 9 December", "Plenary, 25 November", "Committee report, 4 November", "Budget tables, 21 October"]
QUESTION = "Written question, 9 December"
GRANT, NAMED, SCHOOL = "“From April the grant for rural buses will be £3.5 million. This year it is £4.2 million.”", "“Councils are to say by 12 February which routes are at risk.”", "“No school route will close.”"
ONLY_BUS = "“For many people in these villages, this is the only bus to work.”"
WAS = "from £4.2 million to £3.5 million"

# 5. One model writes, and a second checks; and one request, as it is logged.
CHECKED = screen(None, "Two drafted sentences, and what the second model found for each", f'''<div class="checked"><p class="lab">Written by one model</p><p class="lab">Checked by another</p>
<p class="sf">The grant for rural buses falls {WAS} in April.</p><div class="found"><p class="nm">{dot()}Checked</p><p class="sm">{STATEMENT}</p><p class="sf">{GRANT}</p></div>
<p class="sf"><del>Evening services will be the first to go.</del></p><div class="found"><p class="nm">{dot("off")}No source found</p><p class="sm">Left out</p></div></div>''')

# 2. One issue, and the step it has reached.
STEPS = [("Raised", "25 November", "The Member asked whether any route would close.", ""), ("Reply", "25 November", f"The Minister said: {SCHOOL}", PLENARY), ("Published", "16 December", f"The grant falls {WAS} in April.", STATEMENT), ("Promised", "16 December", NAMED, STATEMENT), ("Result", "Awaited", "Which routes run after April.", None)]
FOLLOWED = screen("Memory", "One issue, and the step it has reached", f'''<div class="followed"><h3 class="tt">Rural buses{STOP}</h3>
<ol class="five">{"".join(f'<li{"" if src is not None else " class=" + chr(34) + "to-come" + chr(34)}><h4 class="nm">{n}</h4><p class="sm">{d}</p><p class="ui">{x}</p></li>' for n, d, x, src in STEPS)}</ol>
<div class="then"><p class="lab">Next step</p><p class="tt">Ask which evening services will run after April{STOP}</p><p class="sm">The statement of 16 December does not mention them.</p></div></div>''')

# 1. What is held. True on 27 December 2026.
HELD = [("Senedd", [("Debates and committees", "May 2021"), ("Written questions and answers", "May 2021")]), ("House of Commons", [("Debates", "July 2024"), ("Written questions and answers", "November 2026")]), ("House of Lords", [("Business about Wales", "October 2026")]),
        ("Welsh Government", [("Statements and announcements", "2011"), ("Ministers’ decisions", "January 2026")]), ("Audit Wales, Healthcare Inspectorate Wales and Natural Resources Wales", [("Reports and news", "Late 2026")])]
RECORD = screen(None, "What Eglur holds of the official record", '<div class="holds"><h3 class="tt">Held on 27 December 2026</h3><table><thead><tr><th scope="col">Where</th><th scope="col">What</th><th scope="col">Since</th></tr></thead>'
  + "".join("<tbody>" + "".join("<tr>" + (f'<th scope="rowgroup" rowspan="{len(rows)}">{where}</th>' if not i else "") + f"<td>{what}</td><td>{since}</td></tr>" for i, (what, since) in enumerate(rows)) + "</tbody>" for where, rows in HELD) + "</table></div>")

# 3. Nine marks on one line. A year that has gone is folded small, as in the app, and the one we are in is open.
YEARS = [("2022", [("m named", 46)]), ("2023", [("a", 34)]), ("2024", [("p", 58)]), ("2025", [("m", 28), ("a", 70)]), ("2026", [("a", 37), ("m", 52), ("m", 90), ("p named", 96)])]
FILE = screen("Memory", "What the office holds on one issue", f'''<div class="file"><h3 class="tt">Rural buses{STOP}</h3>
<div class="two-up"><div><p class="lab">Where the Member stands</p><p class="sf">{say(ONLY_BUS, "")}</p><p class="sm">{PLENARY}</p></div>
<div><p class="lab">Waiting for</p><p class="ui">{say("A reply to the question of 9 December, due 22 January")}</p></div></div>
<div class="time" role="img" aria-label="From June 2022 to 16 December 2026 the Member spoke four times, the Minister answered three times and two papers were published."><p class="kinds"><span>The Member</span><span>Published</span><span>The Minister</span></p>
<ol>{"".join(f'<li><b>{y}</b>' + "".join(f'<i class="{k}" {s(f"left:{x}%")}></i>' for k, x in on) + '</li>' for y, on in YEARS)}</ol><p class="from-then">First raised, June 2022</p><p class="till-now">{STATEMENT}</p></div>
<div class="own"><p class="lab">The office’s work</p><ul><li>Letter to the Minister, 2 December</li><li>Speech for Thursday<span class="waits">{dot("wait")}1 line to change</span></li><li>Newsletter, November</li></ul></div></div>''')

# 4. The same facts, in five forms. What is stated has its round stop: the rest asks, or is the Member's own to say. Each says how long it is.
SCHOOLS = "no school route will close."
def words(text): return len(re.sub(r"<[^>]+>", " ", text.replace(HEARD, "")).replace("&nbsp;", " ").split())
def head(left, right): return f'<p class="head-of"><b>{left}</b><span>{right}</span></p>'
def lines(*some): return "".join(f'<p class="sf">{x}</p>' for x in some)
SPEECH = [say("Most rural bus routes would not run without the grant.", REPORT), say("The grant is £3.5 million a year.", STATEMENT), say(f"In November the Minister told us that {SCHOOLS}", PLENARY) + " I welcome that.", "But many of the people I hear from use these buses to get to work, and to get home in the evening. Which evening services will run after April?"]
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
MADE = screen(None, "One issue, written in five forms", f'''<div class="forms" data-forms data-first="2"><div class="tabs" data-tabs hidden aria-label="Forms">{"".join(f'<button type="button" id="tab-{c}" aria-controls="form-{c}">{n}</button>' for n, c, *_ in FORMS)}</div>
<div class="pieces">{"".join(f'<section class="piece {c}" id="form-{c}" aria-labelledby="name-{c}" data-form><h3 class="name" id="name-{c}">{n}</h3><div class="sheet" data-paper>{x}<p class="measure">{l}</p></div></section>' for n, c, x, l in FORMS)}</div></div>''')

LOG = [("10.02", "A member of staff asked for a letter to the Minister", None), ("10.02", "Public information only", None), ("10.02", "Sent to Claude", None), ("10.03", "Each sentence of the answer checked", None), ("10.03", "Two sentences marked, no source found", "off")]
LOGGED = screen(None, "The log of one request", f'''<div class="log"><h3 class="tt">One request, 16 December</h3><table><caption class="sr">What was logged, and when</caption><tbody>{"".join(f'<tr><th scope="row">{t}</th><td>{dot(k) if k else ""}{x}</td></tr>' for t, x, k in LOG)}</tbody></table><p class="kept">{dot()}Kept in London</p></div>''')

LEVELS = [
 ("Senedd debates and committees since May 2021. House of Commons debates since July 2024. Written questions, Ministers’ statements and decisions. New items are added through the day, and the total is checked against each publisher’s own list.", RECORD),
 ("Something is published. The Member raises it. A Minister replies. Something is promised. Something changes. Eglur keeps each issue at the step it has reached, with the day and the words behind it, and says what could come next.", FOLLOWED),
 ("What the Member has said and asked, what they were told, and what the office has already written. The public record is the same for every office. An office’s own work is kept apart, and no other office can see it.", FILE),
 ("Each step calls for something to be written. Eglur starts the question, speech, letter, press statement or newsletter item from the same facts. Staff change it, and decide what is used.", MADE),
 ("Claude, made by Anthropic, writes. A second model checks each sentence against its source, and what has no source is left out or marked. The database is in London and encrypted. Every request to a model is logged.", CHECKED + LOGGED)]
def name(k): return f'<li data-name><a href="#level-{k + 1}"><b>{k + 1}</b>{NAMES[k]}</a></li>'
def level(k, words, shown): return f'<section class="level" id="level-{k + 1}" data-level>{plan(k)}<h2 class="h2"><span class="nr">{k + 1}</span><span>{NAMES[k]}{STOP}</span></h2><p class="lead">{words}</p>{shown}</section>\n'
NOW = [("Eglur is being tested, with public information only.", ""), ("Next come an office’s own documents, email and diary, once the security test is passed.", "off"), ("After that, councils, Scotland and Northern Ireland.", "off")]
PRODUCT = f'''<div class="levels" data-levels><div class="w"><header class="told"><h1 class="h1">How Eglur works{STOP}</h1><p class="lead">At the centre is the official record. Each round built about it adds what a political office needs: where an issue has got to, what the office has done on it, what to write next, and a check on every sentence.</p><p class="sm">The examples are made up. The list on level&nbsp;1 is what Eglur holds.</p></header>
<nav class="rounds" aria-label="The five levels"><canvas data-hall="rounds" aria-hidden="true"></canvas><ol class="names">{"".join(name(k) for k in range(N))}</ol></nav>
<div class="each">''' + keep("".join(level(k, *x) for k, x in enumerate(LEVELS))) + '</div></div></div>\n' \
 + sec(f'<div class="stage-now" id="stage"><h2 class="h2">Where it is now{STOP}</h2><ul class="when">' + "".join(f'<li>{dot(k)}<p class="lead">{t}</p></li>' for t, k in NOW) + '</ul></div>')
END = ("See it on an issue the office is working on", "Thirty minutes, by video.")
