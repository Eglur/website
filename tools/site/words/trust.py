"""Trust: straight answers. The nineteen questions and their answers are the ones published on 22 December 2026 (answers.py)."""
from parts import *
from words.answers import QA, NOW
FLOW = [("Someone asks", "In plain words, inside Eglur.", ""), ("Eglur searches", "The official record, held in London.", ""), ("LLMs draft and check", "One writes. A second compares each sentence with its source.", "us"), ("Eglur marks the gaps", "Anything without a source is marked.", ""), ("A person decides", "Nothing is final until somebody in the office says so.", "")]
WHO = [("Supabase", "Holds the database, and messages sent from this website", "London"), ("Vercel", "Runs the Eglur app", "London"), ("The LLM company", "Runs the LLMs, and searches a fixed list of public websites for them. We tell any office which company it is", "United States"),
       ("Resend", "Sends the emails that people sign in with", "United States"),
       ("GitHub", "Hosts this website, and runs the daily updates of the public record", "United States"), ("Google", "Keeps a private sheet of messages sent from this website", "United States"), ("Microsoft", "Runs our email", "United Kingdom")]
PLUS = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M10 3v14M3 10h14"/></svg>'
FACTS = [("Kept in London", "Encrypted, and backed up every day."), ("Never used to train AI", "Not by us, and not by the company that runs the LLM."),
         ("The same for every party", "No party data, no paid content, and no views of its own."), ("It can’t send anything", "Eglur has no way to send, publish or post. A person does that.")]
def fold(q, a, w="", kind="", sid=""): return f'<details{f" id={chr(34)}{sid}{chr(34)}" if sid else ""}><summary>{dot(kind)}<span>{q}</span><span class="st">{w}</span>{PLUS}</summary>{a}</details>'
def group(g, name, qs, more=""):
    """One part of the questions, closed until somebody opens it."""
    return f'<div id="q{g}"><h2 class="h2">{name}{STOP}</h2><div class="qa">' + "".join(fold(q, f'<p class="p">{a.replace("on our Trust page", "on this page")}</p>', w, "" if w == NOW else "off") for _, q, a, w in qs) + more + '</div></div>'
BADGE = "https://registry.blockmarktech.com/certificates/030915ef-db2f-4b48-be8f-9b79902d9b1a/"
STEPS = '<ol class="flow">' + "".join(f'<li{" class=us" if c else ""}><h3 class="h3">{t}</h3><p class="p">{d}</p><p class="sm">{"In the United States" if c else "In the United Kingdom"}</p></li>' for t, d, c in FLOW) + '</ol>'
MORE = {2: fold("Where does a request go?", '<div class="in"><p class="p">One step leaves the UK. The request goes with it, and the public text needed to answer it.</p>' + STEPS + '</div>', NOW, "", "request")
           + fold("Which companies handle information?", '<div class="in"><p class="p">Seven. We’ll update this list before one is added. The database and the app run in London. The terms of the companies that run them also let staff and suppliers in other countries handle information, for support for example.</p>' + ledger("", ["Company", "What it does for us", "Where"], WHO) + '</div>', NOW, "", "suppliers")}
TRUST = room("How information is kept safe", "What an office should ask about any AI tool, and our answers. Where we can’t answer yet, it says when we will.") \
 + sec('<div class="four">' + "".join(f'<div><h2 class="h3">{t}</h2><p class="p">{d}</p></div>' for t, d in FACTS) + '</div>', cls="near") \
 + sec('<div class="qas">' + "".join(group(g, n, q, MORE.get(g, "")) for g, (n, q) in enumerate(QA, 1)) + '</div>', cls="flush") \
 + sec(f'''<div class="two"><div class="leaf"><h2 class="h2">Check our certificate{STOP}</h2><div class="badge"><p class="p">Cyber Essentials is the government-backed scheme for protecting an organisation against common attacks. Ours covers the whole company.</p><iframe title="Cyber Essentials Certified badge, shown live by BlockMark" src="{BADGE}widget/?tooltip_position=bottom&amp;theme=transparent" width="132" height="132" loading="lazy" referrerpolicy="no-referrer" sandbox="allow-popups allow-popups-to-escape-sandbox"></iframe></div><a class="btn" href="{BADGE}" rel="noopener">See the certificate</a></div>
<div class="leaf"><h2 class="h2">Found a problem? Tell us{STOP}</h2><p class="p">A security flaw, a wrong answer, or anything else out of place. A person reads it, and we won’t take action against anyone who reports a flaw in good faith.</p><a class="btn line" href="mailto:security@eglurtech.com">security@eglurtech.com</a></div></div>''', cls="desk", sid="report")
