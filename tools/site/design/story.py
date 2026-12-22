"""One email from Station Road: drawn in code, so it plays, jumps and waits for a person."""
from base import *
# job by hand, minutes by hand, minutes with Eglur, what Eglur brings back, in a line
ROWS = [("Log the email", 5, 3, "Linked to Station Road flooding", "Your agreed line, and three earlier emails."),
        ("Search old emails and Hansard", 40, 2, "12 March, Senedd", "You asked the Minister to pay for flood defences."),
        ("Check it hasn’t been asked already", 15, 2, "19 March, written answer", "“A drainage survey is planned.” Not asked since."),
        ("See what the MP and the council said", None, 0, "February and January", "The MP and a councillor have both raised it."),
        ("Write the reply", 20, 10, "The reply, drafted", "From four sources and your agreed line."),
        ("Draft a question, and diary a chase", 20, 10, "A question, ready to send", "“When will work start?”")]
KEPT = {4: ("Your promise", "To write back when the Minister answers."), 5: ("A reminder, set", "For the day the answer is due.")}
# paragraphs of (sentence, source row, note), row None for a plain sentence, "you" for the promise
LETTER = [[("I’m sorry this has happened again.", None, "")],
          [("On 12 March I asked the Minister to pay for flood defences", 1, ("12 March, Senedd", "You asked the Minister to pay for flood defences on Station Road.")), ("The answer was that a drainage survey is planned", 2, ("19 March, written answer", "“A drainage survey is planned.”")),
           ("Your MP raised it in the Commons in February", 3, ("4 February, House of Commons", "The MP raised it in a debate on flooding.")), ("Your councillor raised it in January", 3, ("10 January, county council", "Raised at a meeting of the full council."))],
          [("Families on Station Road need a start date, not another survey", 0, ("Your office, 2 October", "Your agreed line, used word for word.")), ("I’ll ask for one, and write to you when I have an answer", "you", "")]]
CAPS = ["An email comes in.", "By hand, it takes most of the morning. No one has time to see what the MP and the council said.", "Eglur finds what’s been said, at every level, in minutes.",
        "Then it drafts the reply. Everything it found becomes a full stop.", "The last sentence is a promise, so it waits for you.", "The office keeps the issue and the promise, not the person."]
NOTES = [n for para in LETTER for _, _, n in para if n]
def sentence(t, src, k):
    ws = t.split(); out = []
    for i, w in enumerate(ws):
        s = f'<span class="wo" style="--i: {i}">{w}</span>'
        if i == len(ws) - 1 and src is not None:
            stop = '<span class="stp no"></span>' if src == "you" else f'<button class="stp" data-row="{src}" aria-label="Where this comes from" aria-pressed="{{{{ s{k} }}}}" onClick="{{{{ from{k} }}}}"></button>'
            s = f'<span style="white-space: nowrap">{s}{stop}</span>'
        out.append(s)
    return f'<span class="sent{" prm" if src == "you" else ""}" style="--n: {len(ws)}">' + " ".join(out) + '</span>'
def swap(xs, on): return '<span class="sw">' + "".join(f'<span{" data-on" if i == on else ""}>{x}</span>' for i, x in enumerate(xs)) + '</span>'
def row(i, r):
    ch, h, e, t, d = r
    both = lambda a, b: swap([a, b], 0) if i in KEPT else a
    k = KEPT.get(i, ("", ""))
    return f'''<li class="rw{" skip" if h is None else ""}" style="--w: {(h or 0) / 40:.3f}; --e: {e / 40:.3f}"><i class="dot" aria-hidden="true"></i><span class="tx"><span class="ch"><span class="st2">{ch}</span></span><span class="fd"><b>{both(t, k[0])}</b><span>{both(d, k[1])}</span></span></span><span class="mn2"><span class="ch">{"no time" if h is None else f"{h} min"}</span><span class="fd">{f"{e} min" if e else "found"}</span></span><i class="br" aria-hidden="true"></i></li>'''
ICON = lambda d: f'<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{d}</svg>'
def when(flag, inner, ph="false"): return f'<sc-if value="{{{{ {flag} }}}}" hint-placeholder-val="{{{{ {ph} }}}}">{inner}</sc-if>'
def letter():
    k, out = 0, ""
    for para in LETTER:
        ss = []
        for t, src, n in para: ss.append(sentence(t, src, k)); k += 1 if n else 0
        out += '<p class="l">' + " ".join(ss) + '</p>'
    return out
TALE = f'''<section class="tale {{{{ okc }}}}" id="station-road" ref="{{{{ tale }}}}"><div class="w sec">
<div class="hs"><h2 class="h2">One email from Station Road{ST}</h2><div><p class="p">A resident asks if anyone has raised the flooding. The same morning, by hand and then with Eglur.</p></div></div>
<div class="tabs">''' + "".join(f'<button class="tb4" style="--p: {p}" aria-pressed="{{{{ ch{i} }}}}" onClick="{{{{ jump{i} }}}}">{t}</button>' for i, (t, p) in enumerate((("By hand", 1), ("With Eglur", 1), ("You decide", .6), ("What’s kept", 0)))) + f'''</div>
<div class="capr"><p class="cap">{swap(CAPS, 4)}</p><dl class="clk"><div><dt>By hand, about</dt><dd class="k1">1h 40m</dd></div><div><dt>With Eglur, about</dt><dd class="k2">25 min</dd></div></dl><button class="pz2" aria-label="{{{{ taleWord }}}}" onClick="{{{{ talePress }}}}">''' \
  + when("tRun", ICON('<path d="M5.2 3v10M10.8 3v10"></path>')) + when("tHeld", ICON('<path d="M5 3l8 5-8 5z" fill="currentColor"></path>')) + when("tOver", ICON('<path d="M3 8a5 5 0 1 0 1.6-3.7M3 2.4v2.8h2.8"></path>'), "true") + f'''</button></div>
<div class="stg">
<div><div class="em"><p class="sm em-t">{swap(["Your inbox, 09:12", "Stays in your inbox"], 0)}</p><h3 class="h3">Flooding again</h3>
<p class="sm">From <span class="bar" style="--p: 0">Mrs A. Example, 14 Station Road</span></p>
<div class="fold"><p class="p">Our street has flooded three times this year. <span class="qh">Has anyone raised this with the Government?</span></p></div></div>
<p class="ttl">{swap(["What it takes to answer", "What Eglur brings", "What the office keeps"], 1)}</p>
<ul class="rows">''' + "".join(row(i, r) for i, r in enumerate(ROWS)) + f'''</ul></div>
<div class="rep"><div class="tp"><p class="sm hd2"><span>Reply, first draft</span>''' + when("tDone", '<span class="stat"><span class="on"></span>Approved by you</span>') + '</p>' + letter() \
  + '<p class="sm hint"><span class="on"></span>Press a full stop to see its source.</p>' + "".join(when(f"s{i}", f'<div class="srcn dk" role="status"><b>{a}</b><span>{b}</span></div>') for i, (a, b) in enumerate(NOTES)) + '''</div>
<div class="ft2 dk">''' + when("tWait", '<p>Is that a promise you can keep?</p><button class="btn li" onClick="{{ approve }}">Approve the reply</button>', "true") \
  + when("tDone", '<p>Now send it yourself. Eglur never does.</p>') + when("tPlay", '<p>You have the last word.</p>') + '''</div></div>
''' + '<i class="fly" aria-hidden="true"></i>' * 5 + '''</div>
<p class="sm note">Everyone and everything here is made up, and the times are our own estimates until partner offices measure them. Searching the public record is in testing now. Replies to residents, council papers and an office’s own memory come next.</p>
</div></section>
'''
