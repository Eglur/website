from base import *
import os
from story import TALE
GOV_S = "https://www.gov.wales/written-statement-consultation-classification-self-catering-properties-local-tax-purposes-summary"
GOV_R = "https://www.gov.wales/sites/default/files/consultations/2026-12/classification-self-catering-properties-local-tax-purposes-summary-responses.pdf"
HERO = f'''<section class="hero dk"><div class="w"><h1 class="h1">No one who serves the public should have to do it alone{ST}</h1>
<div class="stage"><canvas ref="{{{{ hero }}}}" role="img" aria-label="A single dot. Three great halls of columns rise up behind it."></canvas>{PAUSER}</div>
<p class="lead">Eglur is the institution we’re building behind every elected office: one place that knows the public record, remembers the work and has the next thing ready.</p>
<div class="acts"><a class="btn li" href="Contact.dc.html">Book a demo</a><a class="lnk" href="#how">See how it works</a></div></div></section>
'''
def gap(n, t, d, alt): return f'<li><canvas ref="{{{{ why{n} }}}}" role="img" aria-label="{alt}"></canvas><div><h3 class="h3">{t}</h3><p class="p">{d}</p></div></li>'
WHY = '<section class="w sec">\n<h2 class="h2" style="max-width: 900px">The people who hold power to account have a fraction of its support' + ST + '</h2>\n<ul class="gap">' \
  + gap(1, "Ministers", "A whole department behind them.", "One dot with three tall halls behind it") + gap(2, "Members", "A small team, and long evenings.", "One dot with a single low wall behind it") + gap(3, "Councillors", "Usually on their own.", "One dot, alone") \
  + '</ul>\n<p class="say fill" ref="{{ say }}" style="max-width: 900px">' + " ".join(f'<span style="--i: {i}">{w}</span>' for i, w in enumerate("And when someone leaves, what they knew goes with them. Eglur exists to close that gap.".split())) + '</p>\n</section>\n'
def icon(k):
    """the Eglur mark with one part lit: 3 the record, 2 the memory, 1 the work, 0 you"""
    ring = lambda i, cy, r: f'<circle class="c{" me" if k == i else ""}" cx="302" cy="{cy}" r="{r}" stroke-width="38"></circle>'
    return '<svg width="32" height="32" viewBox="-20 -20 644 644" aria-hidden="true">' + ring(3, 302, 300) + ring(2, 377, 225) + ring(1, 452, 150) + f'<circle class="d{" me" if k == 0 else ""}" cx="302" cy="527" r="75"></circle></svg>'
def part(n, k, t, d, s=None, yes=True):
    st = f'<span class="stat"><span class="{"on" if yes else "off"}"></span>{s}</span>' if s else ""
    return f'<li><button class="pt" aria-pressed="{{{{ on{n} }}}}" onClick="{{{{ go{n} }}}}">{icon(k)}<span><span class="t">{t}{st}</span><span class="x"><span>{d}</span></span></span></button></li>'
HOW = f'''<section class="dk {{{{ pinned }}}}" id="how"><div ref="{{{{ run }}}}" style="min-height: {{{{ runH }}}}"><div class="w sec how" style="height: {{{{ howH }}}}"><div class="tell"><h2 class="h2">Every public servant, with the capacity of an institution{ST}</h2>
<ol class="pts" ref="{{{{ list }}}}">''' + part(0, 3, "The record", "More than 200,000 official records from the Senedd, the UK Parliament and the Welsh Government. Ask in plain words, and see the page it came from.", "In testing now") \
  + part(1, 2, "The memory", "What your office has said, promised and agreed, and why. When someone leaves, it stays.", "Next, after security testing", False) \
  + part(2, 1, "The work", "Questions, letters, speeches and briefings, drafted and checked against their sources, so nobody starts from a blank page.", "In testing now") \
  + part(3, 0, "You", "Every decision is yours. Eglur never sends, publishes or takes a side.") + '''</ol></div>
<div class="art" style="height: {{ artH }}"><canvas ref="{{ how }}" role="img" aria-label="The Eglur mark. You are the dot. The work, the memory and the record are three rings around you."></canvas></div></div></div></section>
'''
def sent(n, t, last, no=False):
    s = "color: #5E43A8; font-style: italic; " if no else ""
    return f'<span class="s" style="{s}background: {{{{ b{n} }}}}">{t} <span style="white-space: nowrap">{last}<button class="fs{" no" if no else ""}" aria-label="Where sentence {["", "one", "two", "three", "four"][n]} comes from" aria-pressed="{{{{ p{n} }}}}" onClick="{{{{ pick{n} }}}}"></button></span></span>'
def card(n, show, inner): return f'<sc-if value="{{{{ c{n} }}}}" hint-placeholder-val="{{{{ {show} }}}}">\n{inner}\n</sc-if>\n'
def checks(*xs): return '<ul class="ck">' + "".join(f'<li><span class="on"></span>{x}</li>' for x in xs) + '</ul>'
GOV_E = "https://www.gov.uk/guidance/apply-for-business-rates-for-a-self-catering-property-in-england"
EX = f'''<div class="ex"><div class="a"><p class="doc">{sent(1, "In England, a holiday let must be let for at least 70 nights a year to pay business rates rather than council", "tax")} {sent(2, "In Wales it is", "182")} {sent(3, "The Welsh Government plans to lower that to 147 from 1 April", "2027")} <sc-if value="{{{{ kept }}}}" hint-placeholder-val="{{{{ true }}}}">{sent(4, "Most owners are happy with the", "change", True)}</sc-if></p>
<p class="p" style="border-top: 1px solid #C9D3D0; padding-top: 18px; font-size: 17px" aria-live="polite">{{{{ count }}}}</p></div>
<aside class="b dk" aria-live="polite">
''' + card(1, "true", f'''<h3 class="h3">GOV.UK, guidance on business rates in England</h3>
<p class="q">“actually let commercially for at least <mark>70 nights</mark>”</p>
{checks("70 nights is in the source", "The page adds a second test: available for 140 nights")}
<a class="btn li" href="{GOV_E}">Open the page</a>''') + card(2, "false", f'''<h3 class="h3">Welsh Government, summary of responses, page 1</h3>
<p class="q">“actually let for <mark>182 days</mark> within any 12-month” period</p>
{checks("182 days is in the source", "In force since 1 April 2023")}
<a class="btn li" href="{GOV_R}">Open the page</a>''') + card(3, "false", f'''<h3 class="h3">Welsh Government, written statement, 16 December 2026</h3>
<p class="q">“let for at least <mark>147 days</mark> per year”</p>
{checks("147 days is in the source", "1 April 2027 is in the source")}
<a class="btn li" href="{GOV_S}">Open the page</a>''') + card(4, "false", '''<h3 class="h3">No source found</h3>
<p class="p">Nothing Eglur has read says this. It is marked, and never shown as fact. What happens next is up to you.</p>
<button class="btn li" onClick="{{ takeOut }}">Take it out</button>''') + card(5, "false", '''<h3 class="h3">Taken out</h3>
<p class="p">Every sentence left has a source your office can point to.</p>
<button class="btn li" onClick="{{ putBack }}">Put it back</button>''') + '</aside></div>\n'
EXAMPLE = '<section class="soft"><div class="w sec">\n' + head("Every full stop is a source", '<p class="p">Now press one yourself. These sources are real.</p>') + EX + '</div></section>\n'
def tr(t, d): return f'<div><h3 class="h3">{t}</h3><p class="p">{d}</p></div>'
TRUSTED = f'<section><div class="w sec">\n<h2 class="h2" style="max-width: 760px; margin-bottom: clamp(36px, 5cqw, 72px)">Built so every side can trust it{ST}</h2>\n<div class="four">' \
  + tr("Stored in London", "Encrypted, and backed up every day.") + tr("Never used to train models", "Not by us, and not by the company that runs the model.") \
  + tr("The same for every party", "No party data, no paid content and no views of its own.") + tr("A person always decides", "Eglur never sends or publishes anything.") \
  + '</div>\n<div class="acts" style="margin-top: clamp(36px, 4.4cqw, 64px)"><a class="btn" href="Trust.dc.html">Read our straight answers</a><p class="stat"><span class="on"></span><a href="/trust#report">Cyber Essentials certified, December 2026</a></p></div>\n</div></section>\n'
FOUNDER = '''<section class="w sec top0"><div class="fnd"><img src="/_blob/86bf6799fe2fdb62049d2c14a279b2ce" alt="Toby Middlemist, founder of Eglur">
<div style="display: flex; flex-direction: column; gap: 24px"><p class="say">“A small tool I built showed me how much of a good team’s week goes on finding and checking things, and how much is lost when someone moves on.”</p>
<p class="p"><strong style="font-weight: 500; color: #101A1A">Toby Middlemist</strong>, founder. <a href="About.dc.html" style="font-weight: 500">Our story</a></p></div></div></section>
'''
END = f'''<section class="dk"><div class="w end {{{{ end }}}}" ref="{{{{ endRef }}}}">
<svg class="mk" viewBox="0 0 604 604" role="img" aria-label="The Eglur mark, four growing circles"><circle class="rp" cx="302" cy="527" r="75" fill="none" stroke="#8FD1C6" stroke-width="3"></circle><g stroke="#8FD1C6" stroke-width="10" fill="none"><g class="c c4"><circle cx="302" cy="302" r="300" stroke-opacity=".3"></circle></g><g class="c c3"><circle cx="302" cy="377" r="225" stroke-opacity=".5"></circle></g><g class="c c2"><circle cx="302" cy="452" r="150" stroke-opacity=".75"></circle></g></g><circle class="c c1" cx="302" cy="527" r="75" fill="#8FD1C6"></circle></svg>
<p class="wd">eglur<span>.</span></p>
<h2 class="tag f" style="font-weight: 400">clarity for public servants</h2>
<p class="m"><span class="f f2">Better information.</span> <span class="f f3">Less administration.</span><br><span class="f f4 m3">More public service.</span></p>
<a class="btn li f f5" href="Contact.dc.html">Book a demo</a></div></section>
'''
HOME = HERO + WHY + HOW + (TALE if not os.environ.get('NO_TALE') else '') + TRUSTED + FOUNDER + END
HOME_LOGIC = '''class Component extends DCLogic {
  state = { sel: 1, out: false, menu: false, step: 0, held: false, paused: false, pin: 0, end: \'\', tale: \'wait\', ch: 2, src: -1 };
''' + ART.replace("  ready() {}\n", "") + "\n" + STORY + "\n" + ENGINE + '''
  renderVals() {
    const { sel, out, menu, step, paused, end, pin, tale, ch, src } = this.state;
    const pick = (n) => () => this.setState({ sel: n });
    const go = (n) => () => (pin ? window.scrollTo({ top: window.scrollY + this.el.run.getBoundingClientRect().top + 330 + n * 400 + 160, behavior: 'smooth' }) : this.setState({ step: n, held: true }, () => this.paint()));
    const tint = (n, c) => (sel === n ? c : \'transparent\');
    return {
      hero: this.seat(\'hero\'), why1: this.seat(\'why1\'), why2: this.seat(\'why2\'), why3: this.seat(\'why3\'), how: this.seat(\'how\'), list: this.keep('list'), run: this.keep('run'), say: this.keep('say'), head: this.keep('head'),
      pinned: pin ? 'pin' : '', runH: pin ? pin + 1960 + 'px' : 'auto', howH: pin ? pin + 'px' : 'auto', artH: pin ? Math.min(720, pin - 130) + 'px' : '', endRef: this.seat(\'end\'), end,
      tale: this.seat(\'tale\'), okc: tale === \'done\' ? \'ok\' : tale === \'play\' ? \'pl\' : \'\', tWait: tale === \'wait\', tDone: tale === \'done\', tPlay: tale === \'play\', tRun: tale === \'play\' && !paused, tHeld: tale === \'play\' && paused, tOver: tale !== \'play\',
      ...Object.fromEntries([0, 1, 2, 3, 4].flatMap((i) => [[\'s\' + i, src === i], [\'from\' + i, (e) => this.trace(src === i ? -1 : i, e)]])),
      ch0: ch === 0, ch1: ch === 1, ch2: ch === 2, ch3: ch === 3, jump0: () => this.jump(0), jump1: () => this.jump(1), jump2: () => this.jump(2), jump3: () => this.jump(3), approve: () => this.jump(3),
      taleWord: tale !== \'play\' ? \'Play it again\' : paused ? \'Start the movement\' : \'Stop the movement\', talePress: () => (tale !== \'play\' ? this.jump(0) : this.setState({ paused: !paused }, () => this.wake())),
      on0: step === 0, on1: step === 1, on2: step === 2, on3: step === 3, go0: go(0), go1: go(1), go2: go(2), go3: go(3),
      ''' + PAUSE + ''',
      p1: sel === 1, p2: sel === 2, p3: sel === 3, p4: sel === 4,
      b1: tint(1, '#D9EFEB'), b2: tint(2, '#D9EFEB'), b3: tint(3, '#D9EFEB'), b4: tint(4, '#ECE6FA'),
      c1: sel === 1, c2: sel === 2, c3: sel === 3, c4: sel === 4 && !out, c5: sel === 5,
      pick1: pick(1), pick2: pick(2), pick3: pick(3), pick4: pick(4),
      kept: !out,
      takeOut: () => this.setState({ out: true, sel: 5 }),
      putBack: () => this.setState({ out: false, sel: 4 }),
      count: out ? 'All three sentences have a source.' : 'Three of four sentences have a source. The hollow stop is waiting for a person.',
      ''' + MENU + '''
    };
  }
}'''
