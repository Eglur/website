/* Eglur film. Everything on screen is worked out from one clock, t (seconds),
   so the film can play, pause, jump to a chapter, or be recorded frame by frame.
   Sample data only: Aberwen is a fictional place. */
(function () {
  var fig = document.getElementById('film');
  if (!fig) return;
  var view = fig.querySelector('.film-view');

  // When each part starts, in seconds
  var S = { search: 3.4, ask: 11.0, res: 19.8, draft: 29.0, end: 37.8 }, T = 42.0;
  var CH = [
    { at: S.search, to: S.ask, cap: 'Search the whole public record at once: Westminster, the Senedd and the council, in Welsh and English.' },
    { at: S.ask, to: S.res, cap: 'Ask in plain words. Every answer cites the record, and says what it couldn’t find.' },
    { at: S.res, to: S.draft, cap: 'See where an issue stands, and who has raised it at every level. A person checks it.' },
    { at: S.draft, to: S.end, cap: 'Drafts in the Member’s voice. Anything without a source is stopped, and a person approves every word.' }
  ];
  var CAP0 = 'Each morning at 05:30, the office starts with what changed overnight.';

  var ICON_S = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';
  var QUERY = 'local jobs at the port';
  var QUESTION = 'What has the Member said about local hiring?';
  var ANSWER = 'The Member has raised it twice: in plenary on 24 September, calling for “jobs that stay in the community” [1], and in a written question on 3 October. [2]';
  var WHERE = 'The expansion is now in formal planning. Businesses back the jobs case; residents worry about traffic and access to the coast.';
  var HEAD = 'Member responds to Aberwen Port plans';
  var LINE = '“I support the port’s growth because it can bring skilled jobs that let young people build their lives here.”';
  var FACT = 'A planning application for the new storage site was lodged on 17 November. [1]';
  var BAD = 'The expansion will create 400 new jobs.';
  // Who has raised it: lane 0 Westminster, 1 Senedd, 2 council; day 0 = 1 September 2026
  var EV = [
    { lane: 1, d: 23, side: 'a', html: '<b>Plenary</b> · the Member' },
    { lane: 1, d: 32, side: 'r', html: '<b>Written question</b>' },
    { lane: 0, d: 72, side: 'r', html: '<b>Debate</b> · coastal ports' },
    { lane: 2, d: 77, side: 'al', html: '<b>Planning application</b> · new today', isNew: true }
  ];

  function words(text) {
    return text.split(' ').map(function (w) {
      var m = /^\[(\d)\]([.,]?)$/.exec(w);
      if (m) return '<sup class="w">' + m[1] + '</sup>' + '<span class="w">' + (m[2] || '') + ' </span>';
      return '<span class="w">' + w + ' </span>';
    }).join('');
  }

  var X0 = 150, X1 = 882, PERDAY = (X1 - X0) / 90;
  var lanes = ['Westminster', 'Senedd', 'County council'].map(function (n, i) {
    return '<div class="fm-lane l' + i + '"><span>' + n + '</span></div>';
  }).join('');
  var evs = EV.map(function (e) {
    return '<div class="fm-ev' + (e.isNew ? ' new' : '') + '">' + (e.isNew ? '<span class="ring"></span>' : '') +
      '<i></i><em class="s-' + e.side + '">' + e.html + '</em></div>';
  }).join('');
  var months = ['Sep', 'Oct', 'Nov'].map(function (m) { return '<span class="fm-mo">' + m + ' 2026</span>'; }).join('');

  var stageHTML =
    '<div class="fm" aria-hidden="true">' +
    '<div class="fm-side"><div class="fm-wm">eglur<span>.</span><small>clarity for public servants</small></div>' +
    '<div class="fm-office"><small>Senedd office</small><b>Demo Member MS</b></div>' +
    '<div class="fm-nav"><i class="fm-navhl" id="fm-navhl"></i><span>Today<em>03</em></span><span>Issues<em>12</em></span><span>Outputs<em>07</em></span><span>Library</span></div>' +
    '<div class="fm-me"><i>EH</i><div><b>Elin Hughes</b><span>Research and policy</span></div></div></div>' +
    '<div class="fm-top"><div class="fm-sbox">' + ICON_S + '<span>Search issues, people, documents, the record</span><span class="fm-kbd" id="fm-k">⌘K</span></div>' +
    '<div class="fm-lang"><span>EN</span><span>CY</span></div><div class="fm-askbtn"><i>e<b>.</b></i>Ask Eglur</div><span class="fm-sample">Sample data</span></div>' +
    '<div class="fm-main">' +
      // Today
      '<div class="fm-l" id="fm-today"><p class="fm-lab">Wed 18 Nov 2026 · Morning edition 05:30</p>' +
      '<h3 class="fm-h">Good morning, Elin<span class="fm-dot">.</span></h3><p class="fm-sub">Two decisions and one new development.</p>' +
      '<div class="fm-rule"></div><p class="fm-lab">For decision</p><ul class="fm-rows">' +
      '<li><span class="k">Statement</span><b>Holding statement on the Aberwen Port expansion</b><em>With the Member</em></li>' +
      '<li><span class="k">Written question</span><b>Question to the Minister on coastal bus routes</b><em>Draft ready</em></li></ul>' +
      '<p class="fm-lab fm-dev">New this morning</p><ul class="fm-rows">' +
      '<li><span class="k">05:30 · Council</span><b>Planning application lodged: storage site at Aberwen Port</b><em>Linked to an issue</em></li></ul></div>' +
      // Search
      '<div class="fm-l" id="fm-search"><div class="fm-scrim"></div><div class="fm-pal" id="fm-pal">' +
      '<div class="fm-q">' + ICON_S + '<span id="fm-qt"></span><i class="fm-caret" id="fm-caret"></i></div>' +
      '<p class="fm-lab fm-count" id="fm-count">3 of 37 results · Senedd, Westminster, county council</p><ul class="fm-res" id="fm-res">' +
      '<li><span class="fm-src">Senedd · Plenary · 24 Sep 2026 <span class="fm-tag">Spoken in Welsh</span></span><b>Demo Member MS on coastal jobs</b><span class="d">“…<mark>jobs</mark> that stay in the community, not just at the <mark>port</mark> gate.”</span></li>' +
      '<li><span class="fm-src">UK Parliament · Commons · 12 Nov 2026</span><b>Westminster Hall debate: coastal <mark>ports</mark></b><span class="d">The local MP asked about <mark>local</mark> hiring</span></li>' +
      '<li><span class="fm-src">County council · Planning · 17 Nov 2026 <span class="fm-tag new">New today</span></span><b>Storage site at Aberwen <mark>Port</mark>: application lodged</b><span class="d">Public comments close 15 Jan 2027</span></li>' +
      '</ul></div></div>' +
      // Issue and research
      '<div class="fm-l" id="fm-issue"><p class="fm-lab">Issues / Local champion</p><h3 class="fm-h fm-h2">Aberwen Port expansion</h3>' +
      '<div class="fm-wherebox" id="fm-wb"><p class="fm-ailab" id="fm-ailab">Eglur’s reading · unchecked</p><p class="fm-where" id="fm-where">' + words(WHERE) + '</p>' +
      '<span class="fm-btn" id="fm-check">Mark as checked</span></div>' +
      '<div class="fm-lanes" id="fm-lanes"><p class="fm-lab" id="fm-lanelab">Who has raised it, at every level</p><div class="fm-grid">' + lanes + evs + months + '</div></div></div>' +
      // Ask panel
      '<div class="fm-ask" id="fm-ask"><div class="fm-askh"><span class="fm-e">e<b>.</b></span>Ask Eglur</div>' +
      '<p class="fm-ctx">Working within <b>Aberwen Port expansion</b> · the Member’s record</p>' +
      '<div class="fm-qbub" id="fm-qbub">' + words(QUESTION) + '</div><div class="fm-ansbox">' +
      '<p class="fm-ailab" id="fm-anslab">Eglur’s reading · check before use</p><p class="fm-ans" id="fm-ans">' + words(ANSWER) + '</p>' +
      '<p class="fm-partly" id="fm-partly"><b>Only partly answered.</b> The Minister’s reply didn’t address local hiring.</p>' +
      '<ol class="fm-cites" id="fm-cites"><li>1 · Plenary, 24 Sep 2026</li><li>2 · Written question, 3 Oct 2026</li></ol></div></div>' +
      // Draft
      '<div class="fm-l" id="fm-draft"><p class="fm-lab">Outputs / Aberwen Port expansion / Holding statement</p>' +
      '<div class="fm-dcols"><div class="fm-doc"><p class="fm-lab">Statement · for immediate release</p>' +
      '<h4 class="fm-dh" id="fm-p0">' + words(HEAD) + '</h4>' +
      '<p class="fm-p line" id="fm-p1">' + words(LINE) + '<span class="fm-chip" id="fm-c1">Agreed line</span></p>' +
      '<p class="fm-p" id="fm-p2">' + words(FACT) + '</p>' +
      '<p class="fm-p bad" id="fm-bad"><span class="tx">' + words(BAD) + '</span></p><p class="fm-flagn" id="fm-flag">No source for this figure. Removed.</p></div>' +
      '<div class="fm-checks"><p class="fm-lab" id="fm-cklab">Checks</p>' +
      '<div class="fm-ck" id="fm-ck1"><span>Every fact has a source</span><b id="fm-k1">1 / 2</b></div>' +
      '<div class="fm-ck" id="fm-ck2"><span>Quotes match agreed lines</span><b id="fm-k2" class="ok">1 / 1</b></div>' +
      '<span class="fm-send" id="fm-send">Send to the Member</span><p class="fm-status" id="fm-status"><i></i>With the Member for approval</p></div></div></div>' +
    '</div>' +
    '<div class="fm-ptr" id="fm-ptr"><span class="rip"></span><svg viewBox="0 0 24 24"><path d="M4 2l15 10-7 1.5L8.5 21z" fill="#101A1A" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg></div>' +
    '<div class="fm-end" id="fm-end"><div class="big">eglur<span>.</span></div><p>Search, ask, research and draft, from the official record.</p><small>eglurtech.com</small></div>' +
    '</div>';

  view.insertAdjacentHTML('beforeend', stageHTML);
  fig.classList.add('on');
  var st = view.querySelector('.fm');
  function $(id) { return document.getElementById(id); }
  function wordsIn(el) { return el.querySelectorAll('.w'); }
  var L = { today: $('fm-today'), search: $('fm-search'), issue: $('fm-issue'), ask: $('fm-ask'), draft: $('fm-draft'), end: $('fm-end') };
  var navItems = st.querySelectorAll('.fm-nav span'), navhl = $('fm-navhl');
  var res = $('fm-res').children, evEls = st.querySelectorAll('.fm-ev'), ring = st.querySelector('.fm-ev .ring');
  var qW = wordsIn($('fm-qbub')), ansW = wordsIn($('fm-ans')), whereW = wordsIn($('fm-where'));
  var p0W = wordsIn($('fm-p0')), p1W = wordsIn($('fm-p1')), p2W = wordsIn($('fm-p2')), badW = wordsIn($('fm-bad'));
  var ptr = $('fm-ptr'), rip = ptr.querySelector('.rip');
  var capEl = fig.querySelector('.film-cap'), chBtns = fig.querySelectorAll('.film-ch button');
  for (var e = 0; e < evEls.length; e++) { evEls[e].style.left = (X0 + EV[e].d * PERDAY) + 'px'; evEls[e].style.top = (EV[e].lane * 56 + 28) + 'px'; }
  var mos = st.querySelectorAll('.fm-mo');
  for (e = 0; e < mos.length; e++) mos[e].style.left = (X0 + [0, 30, 61][e] * PERDAY) + 'px';

  // ---- gentle motion helpers ----
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function seg(t, a, b) { return clamp((t - a) / (b - a)); }
  function soft(x) { return -(Math.cos(Math.PI * x) - 1) / 2; }           // ease in and out
  function out(x) { return 1 - Math.pow(1 - x, 4); }                     // settle in
  function fade(t, a, b, c, d) { return Math.min(soft(seg(t, a, b)), 1 - soft(seg(t, c, d))); }
  function show(el, p, dy) {
    var q = out(p); el.style.opacity = q.toFixed(3);
    el.style.transform = q < 1 ? 'translateY(' + ((1 - q) * (dy == null ? 8 : dy)).toFixed(2) + 'px)' : '';
  }
  // words fade in one after another, each over a short soft ramp
  function reveal(list, p) {
    var n = list.length * clamp(p) * 1.15;
    for (var i = 0; i < list.length; i++) list[i].style.opacity = soft(clamp((n - i) / 2.2)).toFixed(3);
  }
  function type(el, text, p) { var n = Math.round(text.length * clamp(p)); if (el._n !== n) { el.textContent = text.slice(0, n); el._n = n; } }
  function cls(el, c, on) { if (el.classList.contains(c) !== !!on) el.classList.toggle(c, !!on); }
  function setText(el, s) { if (el.textContent !== s) el.textContent = s; }
  function posOf(el) { var x = 0, y = 0; while (el && el !== st) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; } return [x, y]; }

  // ---- phone camera: follow the action so text stays readable ----
  var CAM = [
    { t: 0, m: [236, 64, 620, 470] },
    { t: S.search + .4, m: [300, 70, 560, 430] },
    { t: S.ask + .4, m: [728, 64, 472, 560] },
    { t: S.res + .2, m: [236, 64, 630, 360] },
    { t: S.res + 3.4, m: [236, 360, 620, 300] },
    { t: S.res + 4.9, m: [580, 360, 620, 300] },
    { t: S.res + 6.2, m: [236, 120, 630, 360] },
    { t: S.draft + .2, m: [236, 96, 620, 520] },
    { t: S.draft + 5.4, m: [840, 120, 360, 420] },
    { t: S.end, m: [190, 170, 820, 380] }
  ];
  var W = 0, H = 0, phone = false;
  function measure() { W = view.clientWidth; H = view.clientHeight; phone = W < 640; }
  function camera(t) {
    var s0 = W / 1200, s = s0, cx = 600, cy = 360;
    if (phone) {
      var r = CAM[0].m;
      for (var i = 1; i < CAM.length; i++) {
        if (t < CAM[i].t) break;
        var a = CAM[i - 1].m, b = CAM[i].m, p = soft(seg(t, CAM[i].t, CAM[i].t + 1.2));
        r = [0, 1, 2, 3].map(function (k) { return a[k] + (b[k] - a[k]) * p; });
      }
      s = Math.max(s0, Math.min(W / r[2], 1)); cx = r[0] + r[2] / 2; cy = r[1] + r[3] / 2;
    }
    var sw = 1200 * s, sh = 720 * s, tx = W / 2 - cx * s, ty = H / 2 - cy * s;
    tx = sw <= W ? (W - sw) / 2 : Math.min(0, Math.max(W - sw, tx));
    ty = sh <= H ? (H - sh) / 2 : Math.min(0, Math.max(H - sh, ty));
    st.style.transform = 'translate(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px) scale(' + s.toFixed(4) + ')';
  }

  // ---- the menu highlight glides between items ----
  var NAV = [[0, 0], [S.ask - .1, 1], [S.draft - .3, 2], [S.end + .9, 0]];
  function navAt(t) {
    var y = 0, on = 0;
    for (var i = 1; i < NAV.length; i++) {
      if (t < NAV[i][0]) break;
      var p = soft(seg(t, NAV[i][0], NAV[i][0] + .6));
      y = NAV[i - 1][1] + (NAV[i][1] - NAV[i - 1][1]) * p; on = p > .5 ? NAV[i][1] : NAV[i - 1][1];
    }
    navhl.style.transform = 'translateY(' + (y * 42).toFixed(2) + 'px)';
    for (i = 0; i < navItems.length; i++) cls(navItems[i], 'on', i === on);
  }

  // ---- pointer: a gentle curve to a button, then a click ----
  function pointer(t, a, el, gone) {
    var g = posOf(el), tx = g[0] + el.offsetWidth * .55, ty = g[1] + el.offsetHeight * .6;
    var sx = tx + 190, sy = ty + 130, mx = tx + 150, my = ty + 10, p = soft(seg(t, a, a + 1.1)), q = 1 - p;
    var x = q * q * sx + 2 * q * p * mx + p * p * tx, y = q * q * sy + 2 * q * p * my + p * p * ty;
    ptr.style.opacity = Math.min(soft(seg(t, a - .3, a)), 1 - soft(seg(t, gone, gone + .4))).toFixed(3);
    ptr.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
    var c = seg(t, a + 1.15, a + 1.6);
    rip.style.opacity = c > 0 && c < 1 ? ((1 - c) * .9).toFixed(3) : 0;
    rip.style.transform = 'scale(' + (.4 + out(c) * 1.3).toFixed(3) + ')';
  }

  // ---- the whole film, worked out for time t ----
  var lastCap = -2;
  function render(t) {
    camera(t); navAt(t);

    // Today: under Search, and where the loop returns
    L.today.style.opacity = (t < S.ask + 1 ? 1 - soft(seg(t, S.ask - .3, S.ask + .4)) : (t > T - .6 ? 1 : 0)).toFixed(3);

    // Search
    var a = S.search, i;
    cls($('fm-k'), 'press', t > a && t < a + .35);
    var so = fade(t, a + .1, a + .7, S.ask - .7, S.ask);
    L.search.style.opacity = so.toFixed(3); L.search.style.visibility = so > 0 ? 'visible' : 'hidden';
    var po = out(seg(t, a + .1, a + .8));
    $('fm-pal').style.transform = 'translateY(' + ((1 - po) * 10).toFixed(2) + 'px) scale(' + (.985 + .015 * po).toFixed(4) + ')';
    type($('fm-qt'), QUERY, seg(t, a + .8, a + 2.1));
    $('fm-caret').style.opacity = t < a + 2.7 ? .35 + .65 * (.5 + .5 * Math.cos(t * 7)) : 0;
    show($('fm-count'), seg(t, a + 2.4, a + 2.9), 4);
    for (i = 0; i < res.length; i++) show(res[i], seg(t, a + 2.6 + i * .45, a + 3.3 + i * .45));
    cls(res[2], 'sel', t > a + 4.9);

    // Issue page: faint behind Ask, then full for Research
    var b = S.ask, r0 = S.res;
    var io = .3 * soft(seg(t, b, b + .7));
    if (t >= r0 - .8) io = .3 + .7 * soft(seg(t, r0 - .8, r0));
    if (t >= S.draft - .7) io = 1 - soft(seg(t, S.draft - .7, S.draft));
    L.issue.style.opacity = io.toFixed(3);
    var rOn = t >= r0 - .8 && t < S.draft ? 1 : 0;
    $('fm-wb').style.opacity = rOn; $('fm-lanes').style.opacity = rOn;

    // Ask
    var ao = fade(t, b + .4, b + 1.1, r0 - 1.0, r0 - .3), ap = out(seg(t, b + .4, b + 1.3));
    L.ask.style.opacity = ao.toFixed(3); L.ask.style.transform = 'translateX(' + ((1 - ap) * 36).toFixed(2) + 'px)';
    reveal(qW, seg(t, b + 1.2, b + 2.3));
    show($('fm-anslab'), seg(t, b + 2.8, b + 3.3), 4);
    reveal(ansW, seg(t, b + 3.1, b + 5.8));
    show($('fm-partly'), seg(t, b + 6.0, b + 6.6));
    show($('fm-cites'), seg(t, b + 6.6, b + 7.2));

    // Research
    reveal(whereW, seg(t, r0 + .3, r0 + 2.2));
    show($('fm-check'), seg(t, r0 + 2.2, r0 + 2.7), 4);
    show($('fm-lanelab'), seg(t, r0 + 2.8, r0 + 3.3), 4);
    for (i = 0; i < evEls.length; i++) {
      var ep = out(seg(t, r0 + 3.4 + i * .55, r0 + 4.1 + i * .55));
      evEls[i].style.opacity = ep.toFixed(3); evEls[i].style.transform = 'scale(' + (.7 + .3 * ep).toFixed(3) + ')';
    }
    var rp = (((t - (r0 + 5.8)) % 1.6) + 1.6) % 1.6 / 1.6;
    ring.style.opacity = t > r0 + 5.8 && t < S.draft ? ((1 - rp) * .7).toFixed(3) : 0;
    ring.style.transform = 'scale(' + (.6 + out(rp) * .9).toFixed(3) + ')';
    var chk = $('fm-check'), where = $('fm-where');
    var inR = t > r0 + 5.9 && t < S.draft - .4;
    if (inR) pointer(t, r0 + 6.2, chk, r0 + 7.9);
    var done = t >= r0 + 7.4 && t < S.draft;
    // the reading dims, turns from italic to plain, and comes back: checked by a person
    var f = seg(t, r0 + 7.35, r0 + 7.95);
    where.style.opacity = f > 0 && f < 1 ? (f < .5 ? 1 - soft(f * 2) * .85 : .15 + .85 * soft((f - .5) * 2)).toFixed(3) : '';
    cls(where, 'checked', t >= r0 + 7.65 && t < S.draft);
    cls(chk, 'done', done); cls($('fm-ailab'), 'ok', done);
    setText(chk, done ? 'Checked' : 'Mark as checked');
    setText($('fm-ailab'), done ? 'Checked by Elin · 09:18' : 'Eglur’s reading · unchecked');

    // Draft
    var d0 = S.draft;
    L.draft.style.opacity = (t >= d0 - .3 && t < S.end + .9 ? fade(t, d0 - .3, d0 + .5, S.end, S.end + .9) : 0).toFixed(3);
    reveal(p0W, seg(t, d0 + .5, d0 + 1.3));
    reveal(p1W, seg(t, d0 + 1.4, d0 + 3.0)); show($('fm-c1'), seg(t, d0 + 3.0, d0 + 3.5), 0);
    reveal(p2W, seg(t, d0 + 3.3, d0 + 4.3));
    reveal(badW, seg(t, d0 + 4.4, d0 + 5.0));
    show($('fm-cklab'), seg(t, d0 + 5.2, d0 + 5.6), 4);
    show($('fm-ck1'), seg(t, d0 + 5.3, d0 + 5.8), 4); show($('fm-ck2'), seg(t, d0 + 5.6, d0 + 6.1), 4);
    var bad = $('fm-bad'), k1 = $('fm-k1');
    cls(bad, 'flag', t > d0 + 5.6 && t < d0 + 6.6); cls(bad, 'cut', t >= d0 + 6.6);
    var col = soft(seg(t, d0 + 6.9, d0 + 7.6));
    bad.style.opacity = (1 - col).toFixed(3); bad.style.maxHeight = (32 * (1 - col)).toFixed(1) + 'px'; bad.style.marginBottom = (12 * (1 - col)).toFixed(1) + 'px';
    $('fm-flag').style.opacity = Math.min(soft(seg(t, d0 + 5.9, d0 + 6.3)), 1 - col).toFixed(3);
    var fixed = t >= d0 + 7.3;
    setText(k1, fixed ? '1 / 1' : '1 / 2'); cls(k1, 'no', !fixed); cls(k1, 'ok', fixed);
    var send = $('fm-send');
    show(send, seg(t, d0 + 6.2, d0 + 6.7), 4);
    var inD = t > d0 + 6.9 && t < S.end;
    if (inD) pointer(t, d0 + 7.2, send, d0 + 8.6);
    cls(send, 'press', t > d0 + 8.35 && t < d0 + 8.55);
    show($('fm-status'), seg(t, d0 + 8.5, d0 + 9.0), 4);
    if (!inR && !inD) ptr.style.opacity = 0;

    // End card
    var eo = t >= S.end ? fade(t, S.end, S.end + .8, T - .6, T) : 0;
    L.end.style.opacity = eo.toFixed(3); L.end.style.visibility = eo > 0 ? 'visible' : 'hidden';
    L.end.querySelector('.big').style.transform = 'translateY(' + ((1 - out(seg(t, S.end + .2, S.end + 1.3))) * 14).toFixed(2) + 'px)';

    // Chapters, progress and caption (outside the window)
    var c = -1;
    for (i = 0; i < CH.length; i++) {
      var to = i === 3 ? T : CH[i].to, on = t >= CH[i].at && t < to;
      if (on) c = i;
      chBtns[i].querySelector('b').style.width = (100 * seg(t, CH[i].at, to)).toFixed(2) + '%';
      if ((chBtns[i].getAttribute('aria-current') === 'step') !== on) {
        if (on) chBtns[i].setAttribute('aria-current', 'step'); else chBtns[i].removeAttribute('aria-current');
      }
    }
    if (c !== lastCap) { setText(capEl, c < 0 ? CAP0 : CH[c].cap); lastCap = c; }
    var since = c < 0 ? 9 : t - CH[c].at, until = (c < 0 ? S.search : (c === 3 ? T : CH[c].to)) - t;
    capEl.style.opacity = soft(clamp(Math.min(since, until) / .35)).toFixed(3);
  }

  // ---- playback ----
  var t = 0, playing = false, wantPlay = true, last = 0, visible = false, raf = 0;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pp = fig.querySelector('.film-pp');
  function tick(now) {
    raf = 0;
    if (!playing) return;
    var dt = Math.min(.05, (now - last) / 1000); last = now;
    t = (t + dt) % T; render(t);
    raf = requestAnimationFrame(tick);
  }
  function setPlaying(on) {
    playing = on && visible && !document.hidden;
    pp.setAttribute('aria-pressed', on ? 'false' : 'true');
    pp.innerHTML = on ? '<svg viewBox="0 0 12 12"><path d="M2 1h3v10H2zM7 1h3v10H7z"/></svg><span>Pause</span>'
                      : '<svg viewBox="0 0 12 12"><path d="M2 1l9 5-9 5z"/></svg><span>Play</span>';
    if (playing && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }
  pp.addEventListener('click', function () { wantPlay = !wantPlay; setPlaying(wantPlay); });
  for (var n = 0; n < chBtns.length; n++) (function (k) {
    chBtns[k].addEventListener('click', function () {
      // with motion reduced, show each part complete and still
      t = reduce && !wantPlay ? CH[k].to - .9 : CH[k].at;
      render(t);
      if (!reduce) { wantPlay = true; setPlaying(true); }
    });
  })(n);
  window.addEventListener('resize', function () { measure(); render(t); });
  document.addEventListener('visibilitychange', function () { setPlaying(wantPlay); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; setPlaying(wantPlay); }, { threshold: .25 }).observe(view);
  } else visible = true;

  measure();
  if (reduce) { wantPlay = false; t = CH[0].to - .9; }
  render(t); setPlaying(wantPlay);

  // for recording the film frame by frame
  window.eglurFilm = { T: T, seek: function (x) { wantPlay = false; setPlaying(false); t = x; measure(); render(x); } };
})();
