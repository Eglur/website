  // ---- the product page
  lit = -1; glow = [1, 1, 1, 1];
  light(n) { this.lit = n; if (this.still || this.state.paused) this.paint(); } // pointing at a part lights it in the drawing
  cite(id, e) { // where a full stop comes from: a note beside it, with the way to the page
    const stop = e.currentTarget, same = this.state.src === id;
    this.setState({ src: same ? '' : id }, () => {
      const box = stop.closest('.p-cite'), n = box && box.querySelector('.srcn'); if (same || !n) return;
      const b = box.getBoundingClientRect(), r = stop.getBoundingClientRect();
      n.style.top = (r.bottom - b.top + 12) + 'px'; n.style.left = Math.max(12, Math.min(b.width - n.offsetWidth - 12, r.left - b.left - n.offsetWidth / 2)) + 'px';
    });
  }
  shape(n) { // the same facts, moved into another shape: each full stop glides from its old place to its new one
    const box = this.el.sheet; if (!box || n === this.state.kind) return;
    const spots = () => { const b = box.getBoundingClientRect(), m = {}; box.querySelectorAll('.stp[data-f]').forEach((s) => { const r = s.getBoundingClientRect(); m[s.dataset.f] = { s, x: r.left - b.left + r.width / 2, y: r.top - b.top + r.height / 2, w: r.width }; }); return m; };
    const was = spots();
    this.setState({ kind: n, src: '' }, () => {
      if (this.still || !box.animate) return;
      const now = spots();
      for (const f in now) {
        const to = now[f], from = was[f];
        if (from) to.s.animate([{ transform: 'translate(' + (from.x - to.x).toFixed(1) + 'px,' + (from.y - to.y).toFixed(1) + 'px) scale(' + (from.w / to.w).toFixed(3) + ')' }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.3,0,.15,1)' });
        else to.s.animate([{ transform: 'scale(0)' }, { transform: 'none' }], { duration: 420, delay: 380, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.2,1)' });
      }
    });
  }
