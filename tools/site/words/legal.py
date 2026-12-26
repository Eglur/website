"""The plain pages: the privacy notice, the accessibility statement, a page that isn't here, and Eglur Daily, which has closed."""
from parts import *
ST = STOP
def prose(title, intro, blocks):
    toc = "".join(f'<a href="#s{i}">{t}</a>' for i, (t, _) in enumerate(blocks))
    return room(title, intro) + f'<section class="sec"><div class="w prose"><nav aria-label="On this page">{toc}</nav><div>' + "".join(f'<section id="s{i}"><h2 class="h2">{t}{STOP}</h2>{b}</section>' for i, (t, b) in enumerate(blocks)) + '</div></div></section>\n'
def p(t): return f'<p class="p">{t}</p>'
def ul(*xs): return '<ul>' + "".join(f'<li>{x}</li>' for x in xs) + '</ul>'
PRIVACY = prose("What we hold about you, and why", "What we collect, and what you can ask us to do. A lawyer will check it before any office’s own material goes into Eglur.", [
  ("Who we are", p('Eglur Technologies Ltd, company number 17624540, 128 City Road, London EC1V 2NX. We are registered with the Information Commissioner’s Office, number ZC325203. Write to <a href="mailto:security@eglurtech.com">security@eglurtech.com</a> about anything here.')),
  ("If you visit this website", p("We use no cookies, no analytics and no trackers. Our Trust page shows our Cyber Essentials badge straight from BlockMark, the company that issues it, so BlockMark receives your internet address when you open that page. GitHub hosts the site, and logs visitors’ internet addresses to keep it secure.")),
  ("If you send us a message", p("We keep your name, email address, office if you give it, and what you write. We use them only to reply. They are stored in our database in London and in a private Google Sheet, and emailed to us. Our legal reason is legitimate interests: answering you.")),
  ("If you test Eglur", p("We keep your name, work email address, office and role, when you signed in, what you asked for, and drafts you keep. We also log when the language model was used and which sources it read. Our legal reason is legitimate interests: running a secure test that you asked to join.") + p("Please don’t put constituents’ personal information into Eglur. If it happens by mistake, tell us and we’ll remove it.")),
  ("If you’re named in the public record", p("Eglur reads what parliaments, governments and public bodies publish. It holds the names of Members, Ministers and committee witnesses, what they said, when, and a link to the official page. We add no private details and build no profiles of witnesses. Our legal reason is legitimate interests: helping representatives find and check the record.")),
  ("Who else handles it", p('The companies we use, what each does and where, are on our <a href="/trust">Trust page</a>. We never sell information or use it for advertising. Nothing we send is used to train a language model.')),
  ("How long we keep it", p("Messages: no longer than 12 months after we last wrote to each other. Test accounts and drafts: deleted within 30 days of the test ending. The security log: 12 months.")),
  ("Your rights", p("You can ask to see what we hold about you, correct it, delete it, limit how we use it, or take a copy elsewhere. We answer within a month, free of charge.") + p('<strong>You can object at any time</strong> where our reason is legitimate interests. We’ll stop, unless we have a strong reason that outweighs yours, and we’ll tell you what it is.')),
  ("If you’re unhappy", p('Tell us at <a href="mailto:security@eglurtech.com">security@eglurtech.com</a>. We’ll confirm we have your complaint within 30 days and tell you the result. You can also complain to the Information Commissioner’s Office at <a href="https://ico.org.uk/make-a-complaint/">ico.org.uk</a>.') + '<p class="sm">Last updated on 23 December 2026.</p>'),
])
ACCESS = prose("Everyone should be able to use this", "How this website is built to work for you, what isn’t perfect yet, and how to tell us.", [
  ("What you should be able to do", p("We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA. You should be able to:") + ul("use every page with a keyboard alone, and always see where you are", "zoom to 200%, or read on a screen 320 pixels wide, without scrolling sideways", "use a screen reader, with every round stop, every drawing and every form error described", "read every word at a contrast of at least 4.5 to 1") + p("The building at the top of some pages has small lights that move slowly. A button beside it stops them. If your device is set to reduce motion, everything stays still.")),
  ("What isn’t perfect yet", ul("The contact form needs JavaScript. If it’s off, the page gives you an email address instead.", "We haven’t had an independent accessibility check.")),
  ("How we test", p(f"Every page is checked with automated tests against WCAG 2.2 A and AA, at laptop and phone sizes and at 320 pixels wide. Last tested on 26 December 2026.")),
  ("Tell us about a problem", p('If something is hard to use, or you need information in another format, <a href="/contact">send us a message</a>. A person will reply.')),
])

WAYS = [("Product", "/product", "What Eglur does for an office."), ("Contact", "/contact", "Ask us anything."), ("Trust", "/trust", "How information is kept safe."), ("Company", "/about", "Who we are, and why we started.")]
LOST = room("This page isn’t here", "It may have moved, or the address may be mistyped.", '<p class="acts"><a class="btn" href="/">Go to the front page</a></p>') \
 + sec('<div class="four">' + "".join(f'<div><h2 class="h3"><a class="link" href="{u}">{t}</a></h2><p class="p">{d}</p></div>' for t, u, d in WAYS) + '</div>')
CLOSED = room("Eglur Daily has closed", "If you signed up, we have deleted your details.") \
 + sec('<p class="p">Thank you for reading it. If you have a question, write to <a href="mailto:contact@eglurtech.com">contact@eglurtech.com</a>. What we hold about people today is in our <a href="/privacy">privacy notice</a>.</p><p class="acts"><a class="btn" href="/">See what Eglur does now</a></p>')
