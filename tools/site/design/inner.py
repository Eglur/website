from base import *
from answers import QA, NOW, JAN, OFF, LATER
from home import tr, icon
from product import PRODUCT, LOGIC as PRODUCT_LOGIC

def hero(name, alt, title, text, acts, moves=True):
    return f'''<section class="hero in dk"><div class="w"><h1 class="h1">{title}</h1>
<div class="stage"><canvas ref="{{{{ art }}}}" role="img" aria-label="{alt}"></canvas>{PAUSER if moves else ""}</div>
<p class="lead">{text}</p>
<div class="acts">{acts}</div></div></section>
'''
def named(k, t):
    """which of the four parts a section is about, with the mark lit to match"""
    return f'<p class="named">{icon(k)}{t}</p>'
def top(title, text): return f'<section class="w top"><h1 class="h1">{title}{ST}</h1><p class="lead">{text}</p></section>\n'
def sec(inner, cls="", sid=""):
    return f'<section{f" id={chr(34)}{sid}{chr(34)}" if sid else ""}{f" class={chr(34)}{cls}{chr(34)}" if cls else ""}><div class="w sec">\n{inner}\n</div></section>\n'
def steps(xs, cls="tl", hollow=True, h="h3"):
    return f'<ol class="{cls}">' + "".join(f'<li{" class=" + chr(34) + "no" + chr(34) if hollow and i == len(xs) - 1 else ""}><i></i><{h} class="h3">{t}</{h}><p class="p">{d}</p></li>' for i, (t, d) in enumerate(xs)) + '</ol>'
def table(heads, rows, widths):
    return '<table class="tb"><thead><tr>' + "".join(f'<th scope="col" style="width: {w}">{h}</th>' for h, w in zip(heads, widths)) + '</tr></thead><tbody>' \
      + "".join(f'<tr><th scope="row">{r[0]}</th>' + "".join(f'<td>{c}</td>' for c in r[1:]) + '</tr>' for r in rows) + '</tbody></table>'
def ls(xs):
    """a ruled list: (title, line, filled?)"""
    return '<ul class="ls">' + "".join(f'<li><span class="{"on" if y else "off"}"></span><div>' + (f'<h3 class="h3">{t}</h3><p class="p">{d}</p>' if d else f'<p class="p" style="color: #101A1A">{t}</p>') + '</div></li>' for t, d, y in xs) + '</ul>'

# ---------------------------------------------------------------- trust
PLUS = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#101A1A" stroke-width="1.75" aria-hidden="true"><path d="M12 4v16M4 12h16"></path></svg>'
qa = ""
for g, (name, group) in enumerate(QA, 1):
    qa += f'<div class="grp" id="q{g}"><h2 class="h2" style="font-size: clamp(28px, 2.5cqw, 36px)">{name}{ST}</h2><div>' + "".join(
        f'<div class="qa{" qg" if i == 0 else ""}"><h3 class="h3"><button class="qb" aria-expanded="{{{{ e{n} }}}}" onClick="{{{{ t{n} }}}}"><span class="{"on" if w == NOW else "off"}" style="width: 14px; height: 14px"></span>{q}<span class="w2">{w}</span>{PLUS}</button></h3><sc-if value="{{{{ e{n} }}}}" hint-placeholder-val="{{{{ {"true" if n == 1 else "false"} }}}}"><div class="ans"><p class="p">{a.replace("on our Trust page", "further down this page")}</p>{"" if w == NOW else f"<p class={chr(34)}stat{chr(34)} style={chr(34)}margin-top: 8px{chr(34)}>{w}</p>"}</div></sc-if></div>\n' for i, (n, q, a, w) in enumerate(group)) + '</div></div>\n'
WORDS = ["none", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"]
def tally(g, name, group):
    yes = sum(1 for q in group if q[3] == NOW); no = len(group) - yes
    said = ", ".join(x for x in (f"{yes} answered" if yes else "", f"{no} open" if no else "") if x).capitalize()
    return f'<a href="#q{g}"><span class="t-ds" aria-hidden="true">' + "".join(f'<i{" class=" + chr(34) + "no" + chr(34) if q[3] != NOW else ""}></i>' for q in group) + f'</span><b>{name.split(",")[0].replace(" to check", "")}</b><span>{said}</span></a>'
FLOW = [("You ask", "In plain words, inside Eglur.", ""), ("Eglur searches", "The official record, held in London.", "dn"), ("Models draft and check", "One writes. A second compares each sentence with its source. Both are Anthropic’s Claude.", "us"), ("Eglur marks the gaps", "Anything without a source is shown, never hidden.", ""), ("You decide", "Nothing is final until a person says so.", "you")]
TRUST = f'''<section class="hero t-hero dk"><div class="w"><div class="t-top"><h1 class="h1">Straight answers{ST}</h1><p class="lead">What an office should ask before it trusts a tool like this. Where we can’t answer yet, we say so, and what it’s waiting for.</p></div></div>
<nav class="p-map t-map" aria-label="The questions, in five parts">''' + "".join(tally(g, n, q) for g, (n, q) in enumerate(QA, 1)) + '</nav></section>\n' \
  + sec(head("Where a request goes", '<p class="p">One step leaves the UK, and only public information goes with it.</p>') + '<div class="t-flow {{ flow }}" ref="{{ flowRef }}"><p class="sm t-uk">In the United Kingdom</p><ol>' + "".join(f'<li class="{c}" style="--n: {i}"><i></i><h3 class="h3">{t}</h3><p class="p">{d}</p></li>' for i, (t, d, c) in enumerate(FLOW)) + '</ol><p class="sm t-usa">In the United States</p><p class="p t-note">Before any office material goes in, a lawyer will check the terms. We’re also looking at running the models in London.</p></div>', sid="request") \
  + f'<section class="soft"><div class="w sec t-qs">\n{qa}</div></section>\n' \
  + sec(head("Who handles information for us", '<p class="p">Six companies. We’ll update this list before one is added.</p>') + table(["Company", "What it does for us", "Where"], [
      ("Supabase", "Holds the database, and messages sent from this website", "London"), ("Vercel", "Runs the Eglur app", "London"),
      ("Anthropic", "Runs the language models, on public information only", "United States"), ("GitHub", "Hosts this website, and runs the daily updates of the public record", "United States"),
      ("Google", "Keeps a private sheet of messages sent from this website", "United States"), ("Microsoft", "Runs our email", "United Kingdom")], ["28%", "50%", "22%"]), sid="suppliers") \
  + sec(f'''<div class="two">
<div class="bx" style="display: flex; flex-direction: column; align-items: flex-start; gap: 16px"><h2 class="h2" style="font-size: clamp(30px, 2.78cqw, 40px)">Check our certificate{ST}</h2><div style="display: flex; flex-wrap: wrap; align-items: center; gap: 20px 28px"><p class="p" style="flex: 1 1 240px">Cyber Essentials is the government-backed scheme for protecting an organisation against common attacks. Ours covers the whole company and runs to 22 December 2027.</p><iframe title="Cyber Essentials Certified badge, shown live by BlockMark" src="https://registry.blockmarktech.com/certificates/030915ef-db2f-4b48-be8f-9b79902d9b1a/widget/?tooltip_position=bottom&amp;theme=transparent" width="132" height="132" loading="lazy" referrerpolicy="no-referrer" sandbox="allow-popups allow-popups-to-escape-sandbox" style="flex: none; border: 0"></iframe></div><a class="btn" style="margin-top: auto" href="https://registry.blockmarktech.com/certificates/030915ef-db2f-4b48-be8f-9b79902d9b1a/" rel="noopener">See the certificate</a></div>
<div class="bx" style="display: flex; flex-direction: column; align-items: flex-start; gap: 16px"><h2 class="h2" style="font-size: clamp(30px, 2.78cqw, 40px)">Found a problem? Tell us{ST}</h2><p class="p">If you’ve found a security flaw, a wrong answer or anything that worries you, write to us. A person reads it. We won’t take action against anyone who reports a flaw in good faith.</p><a class="btn gh" style="margin-top: auto" href="mailto:security@eglurtech.com">security@eglurtech.com</a></div>
</div>''', cls="soft", sid="report")
TRUST_LOGIC = '''class Component extends DCLogic {
  state = { open: [1], menu: false, paused: false, flow: '' };
''' + ART + '''
  renderVals() {
    const { open, menu, flow } = this.state;
    const v = { flow, flowRef: this.seat('flow'), head: this.keep('head'), ''' + MENU + ''' };
    for (let n = 1; n <= 19; n++) {
      const is = open.includes(n);
      v['e' + n] = is;
      v['t' + n] = () => this.setState({ open: is ? open.filter((k) => k !== n) : [...open, n] });
    }
    return v;
  }
}'''

# ---------------------------------------------------------------- about
DEMOS = "https://www.politicshome.com/opinion/article/hidden-crisis-inside-mps-offices-matters-democracy"
ABOUT = hero("about", "The building turns until you are looking straight down on it, and becomes the Eglur mark: four growing circles", f"Eglur is Welsh for clear{ST}", "We’re a small company with one job: helping the people who hold power to account do it with better evidence.", '<a class="btn li" href="Contact.dc.html">Talk to us</a>') \
  + f'''<section class="w sec"><div class="fnd"><img src="/_blob/86bf6799fe2fdb62049d2c14a279b2ce" alt="Toby Middlemist, founder of Eglur" style="aspect-ratio: 4 / 5">
<div style="display: flex; flex-direction: column; gap: 20px; max-width: 720px"><h2 class="h2">It began in a Member’s office{ST}</h2>
<p class="lead">While working in a Senedd office, I built a small tool for press briefings and draft questions. It showed me how much of a good team’s week goes on finding and checking things, and how much is lost when someone moves on.</p>
<p class="lead">Eglur is the tool I wish that office had: impartial, careful with data, and built to give time back to the people doing the work.</p>
<p class="p"><strong style="font-weight: 500; color: #101A1A">Toby Middlemist</strong>, founder</p></div></div></section>
''' + sec(f'''<h2 class="h1" style="max-width: 900px; font-size: clamp(42px, 5.6cqw, 84px)">Better questions make better government{ST}</h2>
<p class="say fill" ref="{{{{ say }}}}" style="max-width: 900px; margin-top: clamp(24px, 2.8cqw, 40px)">''' + " ".join(f'<span style="--i: {i}">{w}</span>' for i, w in enumerate("A Minister arrives with a department behind them. The person asking should arrive prepared.".split())) + '</p>', cls="soft") \
  + sec(head("What we hold ourselves to", '<p class="p">Four rules. They apply to the product, the company and this website.</p>') + '<div class="two" style="gap: 0 clamp(24px, 4.4cqw, 64px)">' + "".join(f'<div style="border-top: 1px solid #101A1A; padding: 20px 0 32px"><h3 class="h3" style="margin-bottom: 6px">{t}</h3><p class="p" style="max-width: 520px">{d}</p></div>' for t, d in (
      ("The same for every party", "No paid content, no party data, and no views of its own."), ("People decide", "Eglur suggests. Nothing is used until someone in the office agrees."),
      ("Show the source", "If we can’t show where a fact comes from, we don’t call it a fact."), ("Say what isn’t ready", "We publish the answers we don’t have yet beside the ones we do."))) + '</div>', sid="rules") \
  + f'''<section class="dk" id="offices"><div class="w sec p-you"><h2 class="h1" style="max-width: 760px">Be one of our first offices{ST}</h2><p class="lead" style="max-width: 640px; margin-top: clamp(20px, 2.2cqw, 32px)">It’s free while we test, and it uses public information only. You can stop at any time, and we’ll never use your name without written permission.</p><div class="acts" style="margin-top: clamp(24px, 2.6cqw, 38px)"><a class="btn li" href="Contact.dc.html">Talk to us</a></div></div></section>
'''

# ---------------------------------------------------------------- forms and contact
def field(i, label, hint="", typ="text", auto="", area=False):
    h = f'<span class="sm" style="font-weight: 400">{hint}</span>' if hint else ""
    el = f'<textarea class="inp" id="{i}" rows="5" style="resize: vertical"></textarea>' if area else f'<input class="inp" id="{i}" type="{typ}"' + (f' autocomplete="{auto}"' if auto else "") + '>'
    return f'<label class="l" for="{i}">{label}{h}{el}</label>'
def pick(name, legend, opts, typ="radio"):
    return f'<fieldset><legend>{legend}</legend><div class="op">' + "".join(f'<label><input type="{typ}" name="{name}"{" checked" if typ == "radio" and i == 0 else ""}>{o}</label>' for i, o in enumerate(opts)) + '</div></fieldset>'
CONTACT = f'''<section class="w sec" style="padding-top: clamp(44px, 6cqw, 88px)"><div class="two" style="align-items: start">
<div style="display: flex; flex-direction: column; gap: 26px; max-width: 580px"><h1 class="h1" style="font-size: clamp(44px, 5.6cqw, 80px)">Bring us one real question{ST}</h1>
<p class="lead" style="max-width: 480px">We’ll search the official record for it while you watch, and show you every source. If Eglur can’t answer it, we’ll say so.</p>
{steps([("Send a message", "A few lines is plenty."), ("We reply ourselves", "By email, to find a time that suits you."), ("You decide", "Thirty minutes, then it’s up to you.")], "up", h="h2")}
<p class="p">Rather write yourself? <a href="mailto:contact@eglurtech.com">contact@eglurtech.com</a></p></div>
<form class="fm bx" aria-label="Send us a message">
{field("n", "Your name", auto="name")}
{field("e", "Email address", typ="email", auto="email")}
{field("o", "Office or organisation, if you have one", auto="organization")}
{pick("t", "What would you like?", ["A demo", "To be a partner office", "Something else"])}
{field("m", "Your question, or your message", area=True)}
<div class="acts"><button type="button" class="btn">Send message</button><p class="sm" style="flex: 1 1 220px">We use your details only to reply. <a href="Privacy.dc.html">Privacy notice</a></p></div>
</form></div></section>
'''
# ---------------------------------------------------------------- privacy and accessibility
def prose(title, intro, blocks):
    toc = "".join(f'<a href="#s{i}">{t}</a>' for i, (t, _) in enumerate(blocks))
    return top(title, intro) + f'<section class="w" style="padding-bottom: clamp(60px, 7.4cqw, 106px)"><div class="grp" style="padding-top: 0"><nav class="toc" aria-label="On this page">{toc}</nav><div class="pr">' + "".join(f'<section id="s{i}"><h2 class="h2">{t}{ST}</h2>{b}</section>' for i, (t, b) in enumerate(blocks)) + '</div></div></section>\n'
def p(t): return f'<p class="p">{t}</p>'
def ul(*xs): return '<ul>' + "".join(f'<li><span class="on"></span><span>{x}</span></li>' for x in xs) + '</ul>'
BR = lambda t: f'<span style="background: #FDF7EE; color: #8A5000; padding: 1px 6px">[{t}]</span>'
PRIVACY = prose("What we hold about you, and why", "What we collect, and what you can ask us to do. A lawyer will check it before any office’s own material goes into Eglur.", [
  ("Who we are", p('Eglur Technologies Ltd, company number 17624540, 128 City Road, London EC1V 2NX. We are registered with the Information Commissioner’s Office, number ZC325203. Write to <a href="mailto:security@eglurtech.com">security@eglurtech.com</a> about anything here.')),
  ("If you visit this website", p("We use no cookies, no analytics and no trackers. Our Trust page shows our Cyber Essentials badge straight from BlockMark, the company that issues it, so BlockMark receives your internet address when you open that page. GitHub hosts the site, and logs visitors’ internet addresses to keep it secure.")),
  ("If you send us a message", p("We keep your name, email address, office if you give it, and what you write. We use them only to reply. They are stored in our database in London and in a private Google Sheet, and emailed to us. Our legal reason is legitimate interests: answering you.")),
  ("If you signed up to Eglur Daily", p('Eglur Daily has closed. We still hold your email address, your postcode or area, your topics and anyone you chose to follow, because you agreed to it. We no longer use them, and will delete them. To have yours deleted straight away, write to <a href="mailto:security@eglurtech.com">security@eglurtech.com</a>.')),
  ("If you test Eglur", p("We keep your name, work email address, office and role, when you signed in, what you asked for, and drafts you keep. We also log when the language model was used and which sources it read. Our legal reason is legitimate interests: running a secure test that you asked to join.") + p("Please don’t put constituents’ personal information into Eglur. If it happens by mistake, tell us and we’ll remove it.")),
  ("If you’re named in the public record", p("Eglur reads what parliaments, governments and public bodies publish. It holds the names of Members, Ministers and committee witnesses, what they said, when, and a link to the official page. We add no private details and build no profiles of witnesses. Our legal reason is legitimate interests: helping representatives find and check the record.")),
  ("Who else handles it", p('The companies we use, what each does and where, are on our <a href="Trust.dc.html">Trust page</a>. We never sell information or use it for advertising. Nothing we send is used to train a language model.')),
  ("How long we keep it", p("Messages: no longer than 12 months after we last wrote to each other. Test accounts and drafts: deleted within 30 days of the test ending. The security log: 12 months.")),
  ("Your rights", p("You can ask to see what we hold about you, correct it, delete it, limit how we use it, or take a copy elsewhere. We answer within a month, free of charge.") + p('<strong style="font-weight: 600">You can object at any time</strong> where our reason is legitimate interests. We’ll stop, unless we have a strong reason that outweighs yours, and we’ll tell you what it is.')),
  ("If you’re unhappy", p('Tell us at <a href="mailto:security@eglurtech.com">security@eglurtech.com</a>. We’ll confirm we have your complaint within 30 days and tell you the result. You can also complain to the Information Commissioner’s Office at <a href="https://ico.org.uk/make-a-complaint/">ico.org.uk</a>.') + '<p class="sm" style="margin-top: 22px">Last updated on 22 December 2026.</p>'),
])
ACCESS = prose("Everyone should be able to use this", "How this website is built to work for you, what isn’t perfect yet, and how to tell us.", [
  ("What you should be able to do", p("We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA. You should be able to:") + ul("use every page with a keyboard alone, and always see where you are", "zoom to 200%, or read on a screen 320 pixels wide, without scrolling sideways", "use a screen reader, with every full stop you can press, every drawing and every form error described", "read every word at a contrast of at least 4.5 to 1") + p("Some drawings move slowly, and one story on the home page plays when you reach it. Each has a button that stops it. If your device is set to reduce motion, everything stays still.")),
  ("What isn’t perfect yet", ul("The contact form needs JavaScript. If it’s off, the page gives you an email address instead.", "We haven’t had an independent accessibility check.")),
  ("How we test", p(f"Every page is checked with automated tests against WCAG 2.2 A and AA, at laptop and phone sizes and at 320 pixels wide. Last tested on 22 December 2026.")),
  ("Tell us about a problem", p('If something is hard to use, or you need information in another format, <a href="Contact.dc.html">send us a message</a>. A person will reply.')),
])
LOST = hero("lost", "The halls, only half built", f"This page isn’t here{ST}", "It may have moved, or the address may be mistyped.", '<a class="btn li" href="Main.dc.html">Go to the home page</a>', False) \
  + '<section class="w" style="padding-block: clamp(44px, 5cqw, 72px)"><div class="four ways">' + "".join(f'<div><h2 class="h3"><a href="{u}">{t}</a></h2><p class="p">{d}</p></div>' for t, u, d in (("Product", "Product.dc.html", "What Eglur does for an office."), ("Trust", "Trust.dc.html", "Nineteen straight answers."), ("About", "About.dc.html", "Who we are, and why we started."), ("Contact", "Contact.dc.html", "Ask us anything."))) + '</div></section>\n'

PAGES = {
  "Product": ("Eglur: the product", "Product", PRODUCT, dict(licence=True, logic=PRODUCT_LOGIC, over=True, ask=False), "Product"),
  "Trust": ("Eglur: straight answers", "Trust", TRUST, dict(logic=TRUST_LOGIC, over=True), "Trust (replaces Data)"),
  "About": ("Eglur: about us", "About", ABOUT, dict(ask=False, logic=drawn("about"), over=True), "About (new)"),
  "Contact": ("Eglur: book a demo", "", CONTACT, dict(ask=False), "Contact"),
  "Privacy": ("Eglur: privacy notice", "", PRIVACY, dict(ask=False), "Privacy notice (new)"),
  "Accessibility": ("Eglur: accessibility", "", ACCESS, dict(ask=False), "Accessibility"),
  "NotFound": ("Eglur: page not found", "", LOST, dict(ask=False, logic=drawn("lost"), over=True), "Page not found"),
}
