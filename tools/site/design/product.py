"""The Product page: one question answered, the same facts in six shapes, what an office keeps, and who decides."""
import random, json as _json
from base import *
from home import icon, GOV_S, GOV_R
GOV_C = "https://www.gov.wales/classification-self-catering-properties-local-tax-purposes"
DEMOS = "https://www.politicshome.com/opinion/article/hidden-crisis-inside-mps-offices-matters-democracy"
# every fact on this page, once: where it is, and the words that say so (checked against the pages, 22 December 2026)
S1, R1, R2 = "Welsh Government, written statement, 16 December 2026", "Welsh Government, summary of responses, page 1", "Welsh Government, summary of responses, page 2"
FACTS = {"a": (S1, "“let for at least 147 days per year”, from 1 April 2027.", GOV_S), "b": (R2, "“the threshold of 70 days which applied prior to 1 April 2023”.", GOV_R), "c": (R1, "“the consultation received 2,598 responses”.", GOV_R),
         "d": (S1, "The 252-day rule stays as it is.", GOV_S), "e": (S1, "It lists all five.", GOV_S), "g": (S1, "Guidance for councils will have more examples.", GOV_S)}
used = set()
def stop(box, f):
    used.add(box + f); return f'<button class="stp" data-f="{f}" aria-label="Where this comes from" aria-pressed="{{{{ {box}{f} }}}}" onClick="{{{{ cite_{box}{f} }}}}"></button>'
HOLLOW, MISSING = '<span class="stp no"></span>', '<span class="stp nf"></span>'
def s(box, text, f=None, cls=""):
    """a sentence, with its full stop kept beside its last word"""
    a, _, z = text.rpartition(" "); dot = {None: "", "you": HOLLOW, "none": MISSING}.get(f) if f in (None, "you", "none") else stop(box, f)
    return f'<span class="p-t{" prm" if f == "you" else ""}">{a}</span> <span style="white-space: nowrap"><span class="p-t{" prm" if f == "you" else ""}">{z}</span>{dot}</span>'
def notes(box): return "".join(f'<sc-if value="{{{{ {box}{f} }}}}" hint-placeholder-val="{{{{ false }}}}"><div class="srcn dk" role="status"><b>{a}</b><span>{b}</span><a href="{u}">Open the page</a></div></sc-if>' for f, (a, b, u) in FACTS.items() if box + f in used)
def named(k, t): return f'<p class="named">{icon(k)}{t}</p>'
ARROW = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 16V4M5 9l5-5 5 5"></path></svg>'

MAP = '<nav class="p-map" aria-label="On this page">' + "".join(f'<a href="#{i}" onMouseEnter="{{{{ lit{r} }}}}" onFocus="{{{{ lit{r} }}}}" onMouseLeave="{{{{ lit }}}}" onBlur="{{{{ lit }}}}">{icon(k)}<span><b>{t}</b><span>{d}</span></span></a>' for i, k, r, t, d in (
    ("record", 3, 2, "The record", "What’s been said."), ("work", 1, 0, "The work", "What to write next."), ("memory", 2, 1, "The memory", "What your office knows."), ("you", 0, 3, "You", "What happens with it."))) + '</nav>'
HERO = f'''<section class="hero in mapd dk"><div class="w"><h1 class="h1">Built around the person who decides{ST}</h1>
<div class="stage"><canvas ref="{{{{ art }}}}" role="img" aria-label="Three rings of tall columns, seen from above and turning. Every line meets at one small sphere."></canvas>{PAUSER}</div>
<p class="lead">The public record, your office’s memory and the work ahead, in one place. What happens next is your call.</p>
<div class="acts"><a class="btn li" href="Contact.dc.html">Book a demo</a></div></div>
{MAP}</section>
'''
STEPS = [("1 April 2023", "182 days comes in.", GOV_R), ("31 July 2026", "The Government asks for views.", GOV_C), ("30 October 2026", "It has 2,598 responses.", GOV_R), ("16 December 2026", "147 days is announced.", GOV_S), ("Still to come", "The law itself. Not found yet.", None)]
READS = [("House of Commons", "Hansard, written questions and members’ posts", "All 650 MPs and 349 former members"), ("House of Lords", "Hansard and written questions", "Business about Wales so far"),
         ("Senedd", "Plenary, committee transcripts and written questions", "1,302 committee meetings since May 2021"), ("Welsh Government", "Written statements and announcements", "More than 15,300, back to January 2011"),
         ("Councils", "Papers and minutes, with each council’s agreement", '<span class="stat" style="font-size: 18px; color: #3D4A49"><span class="off"></span>Next</span>')]
TABLE = '<table class="tb"><thead><tr>' + "".join(f'<th scope="col" style="width: {w}">{h}</th>' for h, w in (("Institution", "28%"), ("What Eglur reads", "40%"), ("Held on 3 December 2026", "32%"))) + '</tr></thead><tbody>' + "".join(f'<tr><th scope="row">{a}</th><td>{b}</td><td>{c}</td></tr>' for a, b, c in READS) + '</tbody></table>'
ANSWER = " ".join((s("r", "It rose from 70 days a year to 182 in April 2023", "b"), s("r", "It falls to 147 in April 2027", "a"), s("r", "The law to do it isn’t published yet", "none")))
RECORD = f'''<section id="record"><div class="w sec">
{named(3, "The record")}{head("Ask what was said, and what happened next", '<p class="p">Ask in plain words. Eglur answers from the official record, and every full stop opens the page it came from.</p>' + on("In testing now"))}
<div class="p-ask p-cite {{{{ line }}}}" ref="{{{{ lineRef }}}}"><p class="p-pill"><span>What has happened to the <span style="white-space: nowrap">182-day</span> rule for holiday lets?</span><i aria-hidden="true">{ARROW}</i></p>
<p class="doc p-ans">{ANSWER}</p>
<ol class="tl p-tl">''' + "".join(f'<li{" class=" + chr(34) + "no" + chr(34) if not u else ""} style="--n: {i}"><i></i><h3 class="h3">{f"<a href={chr(34)}{u}{chr(34)}>{t}</a>" if u else t}</h3><p class="p">{d}</p></li>' for i, (t, d, u) in enumerate(STEPS)) + '</ol>' + notes("r") + '''</div>
<div class="p-reads"><p class="say">More than 200,000 official records from the Senedd, the UK Parliament and the Welsh Government, updated every morning. Nothing from social media or the open web.</p><button class="btn gh" aria-expanded="{{ reads }}" onClick="{{ toggleReads }}">{{ readsWord }}</button></div>
<sc-if value="{{ reads }}" hint-placeholder-val="{{ false }}"><div class="p-tab">''' + TABLE + '''</div></sc-if>
</div></section>
'''
P = lambda *xs: '<p class="l">' + " ".join(xs) + '</p>'
T = lambda t: f'<p class="p-h"><span class="p-t">{t}</span></p>'
D = lambda *xs: '<dl class="p-b">' + "".join(f'<div><dt><span class="p-t">{a}</span></dt><dd>{b}</dd></div>' for a, b in xs) + '</dl>'
KINDS = [
 ("Written question", P(s("w", "When will the Cabinet Minister bring forward the legislation to lower the letting threshold for self-catering properties to 147 days a year from 1 April 2027?", "a")), ["{n} of 50 words", "One question", "No person named", "Every fact has a source"]),
 ("Letter", P(s("w", "Dear Cabinet Minister,")) + P(s("w", "Please could you tell me when the legislation on holiday lets will be published, and the guidance for councils with it?")) + P(s("w", "Your statement of 16 December lowers the test from 182 days a year to 147 on 1 April 2027", "a"), s("w", "It also promises stronger guidance", "g"))
   + P(s("w", "Why it matters here, in your Member’s own words", "you")) + P(s("w", "Yours sincerely,")), ["The ask comes first", "Every fact has a source", "One gap, left for you"]),
 ("Briefing", D(("In short", s("w", "The test for holiday lets in Wales falls from 182 days a year to 147 on 1 April 2027", "a")), ("Before that", s("w", "It was 70 days, until April 2023", "b")), ("Also new", s("w", "Five kinds of property will be exempt", "e")), ("No change", s("w", "A property must still be available for 252 days", "d")), ("Not found", s("w", "The law that makes the change", "none"))),
   ["The summary on top", "What’s missing is marked", "Every fact has a source"]),
 ("Speech", P(s("w", "Llywydd, the rule for holiday lets is about to change for the second time in four years.")) + P(s("w", "In April 2023 the test went from 70 days a year to 182", "b"), s("w", "In April 2027 it comes down to 147", "a")) + P(s("w", "What your Member makes of that, in their own words", "you")) + P(s("w", "So I have one question for the Cabinet Minister. When will we see the legislation?")),
   ["Speaks to the chair first", "About {t} seconds of 90, before your own words", "Every fact has a source"]),
 ("Press release", T("Holiday let rule to fall to 147 days in April") + P(s("w", "From 1 April 2027, holiday lets in Wales will need to be let for 147 days a year to pay business rates, down from 182", "a")) + P(s("w", "A quote from your Member goes here. Eglur won’t write one for them", "you")) + P(s("w", "The change follows a consultation that drew 2,598 responses", "c")),
   ["The news comes first", "Quotes only in their own words", "Every fact has a source"]),
 ("Newsletter", T("Do you let out a holiday home?") + P(s("w", "The rules change on 1 April 2027. To pay business rates rather than council tax, it will need to be let for 147 days a year, not 182", "a"), s("w", "It must still be available for 252", "d")) + P(s("w", "What your Member is doing about it goes here", "you")),
   ["Plain English", "{n} words of 150, before your own", "Every fact has a source"])]
def words(h):
    h = re.sub(r'<span class="p-t prm">.*?</span>', "", h); return len(re.sub(r"<[^>]+>", " ", h).split())
SHEETS = ""
for i, (name, body, cks) in enumerate(KINDS):
    n = words(body); cks = [c.format(n=n, t=round(n / 130 * 60 / 5) * 5) for c in cks]; print("  ", name, n, "words", cks[:2])
    SHEETS += f'<sc-if value="{{{{ k{i} }}}}" hint-placeholder-val="{{{{ {"true" if i == 0 else "false"} }}}}"><div class="p-doc"><p class="sm hd2"><span>{name}, first version</span></p><div class="p-tx{" p-lg" if i == 0 else ""}">{body}</div><ul class="p-ck">' + "".join(f'<li class="stat"><span class="{"off" if "gap" in c else "on"}"></span>{c}</li>' for c in cks) + '</ul></div></sc-if>'
WORK = f'''<section class="soft" id="work"><div class="w sec">
{named(1, "The work")}{head("The same facts, in the shape you need", '<p class="p">Where there’s an official rule, Eglur keeps to it. Where there isn’t, it starts from a good shape you can change.</p>' + on("In testing now"))}
<div class="p-work"><div><div class="p-ks" role="group" aria-label="What do you need to write?">''' + "".join(f'<button class="p-k" aria-pressed="{{{{ k{i} }}}}" onClick="{{{{ pick{i} }}}}">{k[0]}</button>' for i, k in enumerate(KINDS)) + '''</div>
<ul class="p-nx"><li class="stat"><span class="off"></span>Next: replies to residents</li><li class="stat"><span class="off"></span>Later: council work, with each council’s agreement</li></ul></div>
<div class="p-sheet p-cite" ref="{{ sheet }}">''' + SHEETS + notes("w") + '''</div></div>
<p class="sm note">The facts and their sources are real, so press any full stop. We wrote these drafts for this page, to show the shapes Eglur keeps to.</p>
</div></section>
'''
random.seed(7); stay = set(random.sample(range(100), 36)); order = [i for i in range(100) if i not in stay]; random.shuffle(order)
DOTS = "".join(f'<i class="lv" style="--d: {order.index(i)}"></i>' if i not in stay else "<i></i>" for i in range(100))
ISSUE = [("What do we say?", '<p class="p-ln">“Families on Station Road need a start date, not another survey.”</p>', "Agreed by the Member on 2 October", True), ("What have we done?", '<p>Asked the Minister on 12 March. Answer on 19 March: a survey is planned.</p>', "Both open on the official record", True),
         ("What did we promise?", '<p>To write back to residents when we have a date.</p>', "Still open", False), ("What are we waiting for?", '<p>The Minister’s answer, due on 9 April.</p>', "A reminder is set", False)]
MEMORY = f'''<section id="memory"><div class="w sec">
{named(2, "The memory")}{head("What your office knows, it keeps", '<p class="p">When someone leaves, what they knew leaves too. Eglur will hold it, so a new colleague can pick up any issue on day one.</p>' + on("Next, after security testing", False))}
<figure class="p-ppl {{{{ people }}}}" ref="{{{{ peopleRef }}}}"><div class="p-dots" aria-hidden="true">{DOTS}</div><figcaption class="p">Of every 100 people working for MPs in February 2020, 36 were still there four years later. <a href="{DEMOS}">Demos, in PoliticsHome</a></figcaption></figure>
<div class="p-mem {{{{ mem }}}}" ref="{{{{ memRef }}}}"><div class="p-mh"><h3 class="h3">Station Road flooding</h3><p class="sm">What a new colleague sees on their first morning</p></div><dl>''' + "".join(f'<div style="--n: {i}"><dt>{q}</dt><dd>{a}<p class="sm stat"><span class="{"on" if y else "off"}"></span>{m}</p></dd></div>' for i, (q, a, m, y) in enumerate(ISSUE)) + '''</dl></div>
<p class="sm note">This office and its issue are made up. Eglur won’t hold constituents’ cases or personal details, party campaign data, or anything from another office.</p>
</div></section>
'''
YOU = f'<section class="dk" id="you"><div class="w sec p-you">{named(0, "You")}<p class="p-nev" ref="{{{{ say }}}}">' + "".join(f'<span style="--i: {i}"{" class=" + chr(34) + "p-me" + chr(34) if i == 4 else ""}>{t.rpartition(" ")[0]} <span style="white-space: nowrap">{t.rpartition(" ")[2]}{ST}</span></span>' for i, t in enumerate(("It never sends", "It never publishes", "It never guesses a view", "It never takes a side", "You decide"))) + '</p>\n<div class="acts p-end"><a class="btn li" href="Contact.dc.html">Book a demo</a><p class="lead">Bring us one real question, and watch Eglur answer it.</p></div></div></section>\n'
PRODUCT = HERO + RECORD + WORK + MEMORY + YOU
LOGIC = "class Component extends DCLogic {\n  state = { menu: false, paused: false, kind: 0, src: '', reads: false, line: '', people: '', mem: '' };\n" + ART + "\n" + open(SRC + "/product.js", encoding="utf-8").read().rstrip() + "\n" + ENGINE + '''
  renderVals() {
    const { menu, paused, kind, src, reads, line, people, mem } = this.state, out = {};
    for (const id of ''' + _json.dumps(sorted(used)) + ''') { out[id] = src === id; out['cite_' + id] = (e) => this.cite(id, e); }
    for (let i = 0; i < ''' + str(len(KINDS)) + '''; i++) { out['k' + i] = kind === i; out['pick' + i] = () => this.shape(i); }
    for (let i = 0; i < 4; i++) out['lit' + i] = () => this.light(i);
    return { ...out, lit: () => this.light(-1), art: this.seat('side'), head: this.keep('head'), say: this.keep('say'), sheet: this.keep('sheet'),
      line, people, mem, lineRef: this.seat('line'), peopleRef: this.seat('people'), memRef: this.seat('mem'),
      reads, readsWord: reads ? 'Close the list' : 'See the full list', toggleReads: () => this.setState({ reads: !reads }),
      ''' + PAUSE + ", " + MENU + ''' };
  }
}'''
