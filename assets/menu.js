/* Eglur's pages. The words are all in the HTML; this file adds what moves and what you can press.
   A small stand-in for a framework: it re-reads the page's values when something changes, and touches only what is different. */
class Page {
  start() {
    this.marks = []; this.slots = []; this.values = this.renderVals(); this.hook(document.body, true); this.draw();
    if (this.componentDidMount) this.componentDidMount();
  }
  setState(next, done) { queueMicrotask(() => { this.state = Object.assign({}, this.state, next); this.values = this.renderVals(); this.draw(); if (done) done(); }); }
  fill(text) { return text.replace(/\{\{\s*([\w$]+)\s*\}\}/g, (all, name) => { const v = this.values[name]; return v === undefined || v === null ? '' : String(v); }); }
  hook(root, on) { // note what is live inside a part of the page
    root.querySelectorAll('[data-if]').forEach((at) => {
      if (at.eglur) return; at.eglur = true;
      const slot = { name: at.dataset.if, gap: document.createComment(''), box: at, on: true };
      if (at.tagName === 'TEMPLATE') { slot.box = document.createElement('e-if'); slot.box.append(at.content); at.replaceWith(slot.gap); slot.on = false; }
      this.slots.push(slot);
    });
    root.querySelectorAll('[data-b],[data-t],[data-on],[data-ref]').forEach((el) => {
      if (el.eglur) return; el.eglur = true;
      const mark = { el, set: el.dataset.b ? JSON.parse(el.dataset.b) : null, text: el.dataset.t, ref: el.dataset.ref, last: {} };
      if (el.dataset.on) el.dataset.on.split(' ').forEach((pair) => { const [type, name] = pair.split(':'); el.addEventListener(type, (e) => this.values[name](e)); });
      this.marks.push(mark);
    });
    this.refs(root, on);
  }
  refs(root, on) { this.marks.forEach((m) => { if (m.ref && root.contains(m.el)) this.values[m.ref](on ? m.el : null); }); }
  draw() {
    for (let i = 0; i < this.slots.length; i++) {
      const s = this.slots[i], want = !!this.values[s.name]; if (want === s.on) continue; s.on = want;
      if (want) { s.gap.replaceWith(s.box); this.hook(s.box, true); } else { this.refs(s.box, false); s.box.replaceWith(s.gap); }
    }
    for (const m of this.marks) {
      if (!m.el.isConnected) continue;
      if (m.text) { const t = this.fill('{{ ' + m.text + ' }}'); if (m.last.text !== t) { m.last.text = t; if (m.el.textContent !== t) m.el.textContent = t; } }
      for (const name in m.set) {
        const v = this.fill(m.set[name]); if (m.last[name] === v) continue; m.last[name] = v;
        if (name === 'style') m.el.style.cssText = v; else if (m.el.getAttribute(name) !== v) m.el.setAttribute(name, v);
      }
    }
  }
}

class Component extends Page {
  state = { menu: false };
  renderVals() {
    const { menu } = this.state;
    return { menu, menuWord: menu ? 'Close' : 'Menu', toggleMenu: () => this.setState({ menu: !menu }), closeMenu: () => this.setState({ menu: false }) };
  }
}

new Component().start();
