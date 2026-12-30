"""The Product page: the seven layers of Eglur, from the public record all around to the person at the centre, and the building that shows them, a round for each and the dot for the last, held beside the words
(Toby, 30 December 2026: "Use the Eglur building with additional rounds"; "update the product page according to our new plans for the layers"; "these should be sort of in reverse, and the 7th layer is the dot - you, making every decision": so this one layer says "You", and nothing else on the site does). They are the structure
agreed that day: sources, taking in and evidence (here one layer), Memory, the researcher, the checks, and the office's three kinds of work. Each layer says the thing
itself and shows it once. One made-up matter, rural buses, runs through the examples: a fact, a date or a sentence that one gives, the others give too. What is still to come says so. No company that makes a language model is named (Toby, 30 December)."""
from parts import *
from rounds import N, NAMES, plan

# What was published, and what it said. All made up.
STATEMENT, ANSWER, PLENARY, REPORT, TABLES = READ = ["Statement, 16 December", "Written answer, 9 December", "Plenary, 25 November", "Committee report, 4 November", "Budget tables, 21 October"]
QUESTION = "Written question, 9 December"
GRANT, NAMED, SCHOOL = "“From April the grant for rural buses will be £3.5 million. This year it is £4.2 million.”", "“Councils are to say by 12 February which routes are at risk.”", "“No school route will close.”"
ONLY_BUS = "“For many people in these villages, this is the only bus to work.”"
WAS = "from £4.2 million to £3.5 million"

# 5. One LLM writes, and a second checks.
CHECKED = screen(None, "Two drafted sentences, and what the second LLM found for each", f'''<div class="checked"><p class="lab">Written by one LLM</p><p class="lab">Checked by another</p>
<p class="sf">The grant for rural buses falls {WAS} in April.</p><div class="found"><p class="nm">{dot()}Checked</p><p class="sm">{STATEMENT}</p><p class="sf">{GRANT}</p></div>
<p class="sf"><del>Evening services will be the first to go.</del></p><div class="found"><p class="nm">{dot("off")}No source found</p><p class="sm">Left out</p></div></div>''')

# 2. One thing as it is kept.
KEPT = screen(None, "One statement as it is kept, and that it was counted", f'''<div class="holds item"><p class="lab">Kept as published</p><p class="sf">{GRANT}</p>
<table><caption class="sr">What is kept with it</caption><tbody>{"".join(f'<tr><th scope="row">{k}</th><td>{v}</td></tr>' for k, v in [("From", "The Minister responsible for transport"), ("Published", "16 December, 9.30am"), ("Read by Eglur", "16 December, 10.05am"), ("Original", "A link to the official page")])}</tbody></table>
<p class="kept">{dot()}Counted against the publisher’s own list</p></div>''')

# 3. One issue, told in order, and beside it what is the office's own.
STEPS = [("Raised", "25 November", "The Member asked whether any route would close."), ("Reply", "25 November", f"The Minister said: {SCHOOL}"), ("Published", "16 December", f"The grant falls {WAS} in April."), ("Promised", "16 December", NAMED), ("Still open", "Awaited", "Which evening services will run after April.")]
STORY = screen("Memory", "One issue, told in order, and the office’s own work on it", f'''<div class="followed"><h3 class="tt">Rural buses{STOP}</h3>
<ol class="five">{"".join(f'<li{"" if d != "Awaited" else " class=" + chr(34) + "to-come" + chr(34)}><h4 class="nm">{n}</h4><p class="sm">{d}</p><p class="ui">{x}</p></li>' for n, d, x in STEPS)}</ol>
<div class="then own"><p class="lab">The office’s own work, which no other office can see</p><ul><li>Letter to the Minister, 2 December</li><li>Speech for Thursday<span class="waits">{dot("wait")}1 line to change</span></li><li>Newsletter, November</li></ul></div></div>''')

# 4. What was read for an answer, and what was looked for and isn't there.
ASKED = screen("Record", "A question asked in plain words, and its answer", f'''<div class="asked" data-paper data-reads><div class="answer"><h3 class="tt">Where do things stand on rural buses?</h3>
<p class="sf">{say(f"The grant for rural buses falls {WAS} in April.", STATEMENT, GRANT, on=True)} {say("The Minister has said that no school route will close.", PLENARY, SCHOOL)} {say("Councils must say which other routes are at risk by 12 February.", STATEMENT, NAMED)}</p>
<p class="sf">{say("Nothing published says what happens to evening services.")}</p></div>
<div class="read"><p class="lab">Read for this answer</p><ul>{"".join(f"<li data-is='{r}' data-on>{r}<p>{GRANT}</p></li>" if r == STATEMENT else f"<li data-is='{r}'>{r}</li>" for r in READ)}</ul><p class="lab">Looked for, not found</p><p class="none">{dot("off")}Evening services after April</p></div></div>''')

# 1. What the public record is. No count and no date of what Eglur holds (Toby, 30 December 2026: "just explain its the public record and what that is").
IS = [("Debates", "What is said in the chamber and in committee"), ("Questions", "What representatives ask Ministers, and what they are told"), ("Statements and decisions", "What a government announces, and what it decides"), ("Reports", "What auditors, inspectors and other public bodies find")]
RECORD = screen(None, "What the public record is", '<div class="holds what"><h3 class="tt">The public record</h3><table><caption class="sr">What it is made of</caption><tbody>'
  + "".join(f'<tr><th scope="row">{k}</th><td>{v}</td></tr>' for k, v in IS)
  + '</tbody><tbody class="next"><tr><th scope="rowgroup" rowspan="2">Planned</th><td>Reliable pages elsewhere on the web, with a link and the day</td></tr><tr><td>An office’s own documents, once the security test is passed</td></tr></tbody></table></div>')

# 6. The same facts, in five forms. What is stated has its round stop: the rest asks, or is the Member's own to say. Each says how long it is.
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

# 7. What a person did with what was drafted.
DONE = [("Letter to the Minister", "One line changed, then sent by the office", ""), ("Speech for Thursday", "Shortened, then given in the Chamber", ""), ("Newsletter", "Used as drafted", ""), ("Press statement", "Not used", "off")]
DECIDED = screen(None, "What a person decided on each draft", '<div class="holds item"><h3 class="tt">Decided by the office</h3><table><caption class="sr">Each draft, and what was done with it</caption><tbody>' + "".join(f'<tr><th scope="row">{k}</th><td class="did">{dot(c)}<span>{v}</span></td></tr>' for k, v, c in DONE) + '</tbody></table></div>')

LAYERS = [
 ("It starts with the public record: what is said, asked, answered and decided on the public’s behalf. Parliaments, governments and public bodies publish it for anyone to read. Eglur takes it from each publisher itself.", RECORD),
 ("New items are read through the day and counted against the publisher’s own list. Each is kept as it was published, with its day and a link to the original.", KEPT),
 ("Each issue is one story, told in order: what was raised, what was said in reply, what was promised and what is still open. The office’s own work is kept beside it, and no other office can see it.", STORY),
 ("Before anything is written, Eglur looks. LLMs, the language models behind AI tools, read what was asked and what the record and Memory hold on it. The answer says what was read, and what could not be found.", ASKED),
 ("One LLM writes. A second compares each sentence with its source. Quotations, dates and figures are checked by code. What has no source is left out or marked.", CHECKED),
 ("The work comes out in three kinds. Contributions, such as questions and speeches. News and replies for constituents. Communications, such as press statements. Each is a first draft.", MADE),
 ("Every layer leads to you, and you make every decision. Each draft is there to read, change, use or leave out. Eglur has no way to send or publish anything.", DECIDED)]
def name(k): return f'<li data-name><a href="#layer-{k + 1}"><b>{k + 1}</b>{NAMES[k]}</a></li>'
def layer(k, words, shown): return f'<section class="level" id="layer-{k + 1}" data-level>{plan(k)}<h2 class="h2"><span class="nr">{k + 1}</span><span>{NAMES[k]}{STOP}</span></h2><p class="lead">{words}</p>{shown}</section>\n'
ROUND = [("Kept in London", "The database is encrypted and backed up every day."), ("Each office apart", "The public record is worked out once, for everyone. An office’s own work stays in that office."), ("Everything logged", "Every request to an LLM is written down before it is sent."), ("Never used to train AI", "Nothing Eglur sends is used to train an LLM.")]
NOW = [("Eglur is being tested, with public information only.", ""), ("Next come an office’s own documents, email and diary, once the security test is passed.", "off"), ("After that, councils, Scotland and Northern Ireland. Each brings its own names, rules and law. The seven layers stay the same.", "off")]
PRODUCT = f'''<div class="levels" data-levels><div class="w"><header class="told"><h1 class="h1">How Eglur works{STOP}</h1><p class="lead">Seven layers. The public record is all around. Each layer inside it brings the work closer, and at the centre is the person who decides.</p><p class="sm">The examples are made up.</p></header>
<nav class="rounds" aria-label="The seven layers"><canvas data-hall="rounds" aria-hidden="true"></canvas><ol class="names">{"".join(name(k) for k in range(N))}</ol></nav>
<div class="each">''' + keep("".join(layer(k, *x) for k, x in enumerate(LAYERS))) + '</div></div></div>\n' \
 + sec(f'<div class="stage-now"><h2 class="h2">Round every layer{STOP}</h2><div class="four">' + "".join(f'<div><h3 class="h3">{t}</h3><p class="p">{d}</p></div>' for t, d in ROUND) + '</div><p class="p"><a href="/trust">How information is kept safe</a></p></div>') \
 + sec(f'<div class="stage-now" id="stage"><h2 class="h2">Where it is now{STOP}</h2><ul class="when">' + "".join(f'<li>{dot(k)}<p class="lead">{t}</p></li>' for t, k in NOW) + '</ul></div>', cls="flush")
END = ("See it on an issue the office is working on", "Thirty minutes, by video.")
