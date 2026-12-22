/* The contact form: checks what was typed, sends it to our database, and says plainly whether it arrived. */
(() => {
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const form = $('form[data-contact]'); if (!form) return;
  const endpoint = form.dataset.endpoint, key = form.dataset.key, done = $('#cf-done'), status = $('[data-status]', form), btn = $('[type="submit"]', form), btnText = btn.textContent, fails = $$('[data-fail]', form);
  const inputs = { name: $('#cf-name'), email: $('#cf-email'), organisation: $('#cf-org'), message: $('#cf-message') };
  let sending = false, fromPage = '';
  form.hidden = false;
  try { // which of our own pages they came from, so the reply can pick up the thread
    const ref = document.referrer ? new URL(document.referrer) : null;
    if (ref && ref.origin === window.location.origin) fromPage = ref.pathname.replace(/\.html$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'home';
    if (fromPage === 'index') fromPage = 'home';
  } catch (err) { fromPage = ''; }
  const oneLine = (s) => String(s || '').replace(/[\u0000-\u001f\u007f\s]+/g, ' ').trim();
  const values = () => {
    const topic = $('input[name="topic"]:checked', form);
    return { name: oneLine(inputs.name.value), email: String(inputs.email.value || '').trim(), organisation: oneLine(inputs.organisation.value), topic: topic ? topic.value : '',
      message: String(inputs.message.value || '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim(), from_page: fromPage };
  };
  const problem = (field, v) => {
    if (field === 'name') return !v ? 'Enter your name' : v.length > 120 ? 'Name must be 120 characters or fewer' : '';
    if (field === 'email') return !v ? 'Enter your email address' : (v.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) ? 'Enter an email address in the correct format, like name@example.com' : '';
    if (field === 'organisation') return v.length > 160 ? 'Office or organisation must be 160 characters or fewer' : '';
    return !v ? 'Enter your question or message' : v.length > 5000 ? 'Message must be 5,000 characters or fewer' : '';
  };
  const setError = (input, msg) => {
    const box = document.getElementById(input.id + '-err'); $('[data-msg]', box).textContent = msg; box.hidden = !msg;
    if (msg) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', box.id); } else { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); }
  };
  Object.keys(inputs).forEach((field) => inputs[field].addEventListener('input', () => { if (inputs[field].getAttribute('aria-invalid') === 'true' && !problem(field, values()[field])) setError(inputs[field], ''); }));
  const busy = (on) => {
    sending = on; btn.textContent = on ? 'Sending…' : btnText; status.textContent = on ? 'Sending your message…' : '';
    if (on) { btn.setAttribute('aria-disabled', 'true'); form.setAttribute('aria-busy', 'true'); } else { btn.removeAttribute('aria-disabled'); form.removeAttribute('aria-busy'); }
  };
  $('[data-edit]', done).addEventListener('click', () => { done.hidden = true; form.hidden = false; inputs.email.focus(); inputs.email.select(); });
  form.addEventListener('submit', (e) => {
    e.preventDefault(); if (sending) return;
    fails.forEach((f) => { f.hidden = true; });
    const v = values(); let first = null;
    ['name', 'email', 'organisation', 'message'].forEach((field) => { const msg = problem(field, v[field]); setError(inputs[field], msg); if (msg && !first) first = inputs[field]; });
    if (first) { first.focus(); return; }
    busy(true);
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 20000);
    fetch(endpoint, { method: 'POST', credentials: 'omit', headers: { apikey: key, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(v), signal: ctl.signal })
      .then((r) => (r.ok ? 'sent' : r.json().then((b) => (b && b.code) || '', () => '').then((code) => (r.status === 429 || code === 'PT429' ? 'busy' : 'failed'))), () => 'failed')
      .then((result) => {
        clearTimeout(timer); busy(false);
        if (result !== 'sent') { fails.forEach((f) => { f.hidden = f.dataset.fail !== result; }); btn.focus(); return; }
        $('[data-name]', done).textContent = v.name; $('[data-email]', done).textContent = v.email; form.hidden = true; done.hidden = false;
        const top = done.getBoundingClientRect().top + window.scrollY - 110; if (window.scrollY > top) window.scrollTo(0, Math.max(0, top));
        $('h2', done).focus({ preventScroll: true });
      });
  });
})();
