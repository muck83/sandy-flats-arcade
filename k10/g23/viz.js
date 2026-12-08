/* G23Viz: the figure safety net from k10/VISUALS.md, for every page that shows figures (lessons, Practice to 100,
   whiteboards, warm-ups, the teacher's views). Load it last. It watches the page and, after every change to a figure
   and on resize:
     1. Text floor: an SVG label that would show below 12 px on screen (a figure drawn in its own units and squeezed to
        fit the card) is enlarged towards 12 px, by at most 2×. Each figure takes the largest step (2×, 1.7×, 1.4×, 1.25×,
        1.12×) that adds no overlap between labels and pushes no label out of the figure. When that still falls short of
        12 px, it tries showing every other axis number (the even steps, then the even steps without the far-end number,
        then the odd steps; 0 always stays, and so do the tick marks) and keeps whichever lets the labels grow most.
        Otherwise the figure stays as drawn. Overlap and spill are measured on the letters' bodies (a rotated label the right way round).
     2. Decluttering: an axis number (a plain number lined up with at least two others) that a data label covers is
        hidden. Lone numbers, such as side lengths, are never hidden.
     3. Text alternative: an SVG with no label of its own becomes role="img" (role="group" when it has controls inside,
        so they stay reachable), described by the nearest aria-live readout when there is one, or labelled with its own text.
   These are a safety net. A new figure should pass label-check.js without them and carry its own aria-label.
   G23Viz.pass(root) runs it now (tests); G23Viz.MIN is the floor. */
(function () {
  'use strict';
  var MIN = 12, GROW = 1.4, NUM = /^[−-]?\d+([.,]\d+)?%?$/, nid = 0;
  // the drawing area on screen: the viewBox, which can be narrower than the svg box when the picture is letterboxed
  function area(svg) {
    var vb = svg.viewBox && svg.viewBox.baseVal, m = svg.getScreenCTM && svg.getScreenCTM();
    if (!vb || !vb.width || !m) return svg.getBoundingClientRect();
    var x1 = m.a * vb.x + m.c * vb.y + m.e, y1 = m.b * vb.x + m.d * vb.y + m.f, x2 = m.a * (vb.x + vb.width) + m.c * (vb.y + vb.height) + m.e, y2 = m.b * (vb.x + vb.width) + m.d * (vb.y + vb.height) + m.f;
    return { left: Math.min(x1, x2), right: Math.max(x1, x2), top: Math.min(y1, y2), bottom: Math.max(y1, y2) };
  }
  // rows (and columns) of axis numbers among these labels: plain numbers lined up, at least 4, evenly spaced in value
  function tickRows(ts) {
    var it = [], g = {};
    ts.forEach(function (t) { var s = (t.textContent || '').trim(); if (!NUM.test(s) || s.indexOf('%') >= 0) return; var b = t.getBoundingClientRect(); if (!b.width) return; it.push({ t: t, b: b, v: parseFloat(s.replace('−', '-').replace(',', '.')) }); });
    var key = function (v) { return Math.round(v / 3); };
    it.forEach(function (o) { ['r' + key(o.b.top + o.b.height / 2), 'R' + key(o.b.right), 'C' + key(o.b.left + o.b.width / 2)].forEach(function (k) { (g[k] = g[k] || []).push(o); }); });
    var out = [];
    Object.keys(g).forEach(function (k) {
      var row = g[k]; if (row.length < 4) return;
      row.sort(function (a, b) { return a.v - b.v; });
      var step = row[1].v - row[0].v; if (!(step > 0)) return;
      for (var i = 2; i < row.length; i++) if (Math.abs(row[i].v - row[i - 1].v - step) > 1e-6 && Math.abs(row[i].v - row[i - 1].v - 2 * step) > 1e-6) return;   // the 0 at the origin may be missing
      out.push({ row: row, step: step });
    });
    return out;
  }
  // the text floor, per figure: the largest growth step that adds no overlap and pushes no label out of the figure; when
  // that falls short of 12 px, every other axis number may be hidden if that lets the labels grow more
  function sized(svg, sc) {
    var ts = [].slice.call(svg.querySelectorAll('text')), need = MIN / sc, small = [];
    ts.forEach(function (t) { if (t.__g23thin) { t.style.visibility = ''; t.__g23thin = 0; } if (t.__g23hid) { t.style.visibility = ''; t.__g23hid = 0; } });
    ts.forEach(function (t) { if (t.__g23fs == null) { t.__o = t.style.fontSize; t.__g23fs = parseFloat(getComputedStyle(t).fontSize) || 0; } if (t.__g23fs && t.__g23fs < need) small.push(t); else if (t.__g23up) { t.style.fontSize = t.__o; t.__g23up = 0; } });
    if (!small.length) return;
    var apply = function (f) { small.forEach(function (t) { if (f > 1) { t.style.fontSize = Math.min(need, t.__g23fs * f).toFixed(2) + 'px'; t.__g23up = 1; } else { t.style.fontSize = t.__o; t.__g23up = 0; } }); };
    var bad = function () {
      var R = area(svg), bs = [], n = 0, o = 0;
      ts.forEach(function (t) { if (!(t.textContent || '').trim() || t.style.visibility === 'hidden' || getComputedStyle(t).visibility === 'hidden') return; var r = t.getBoundingClientRect(); if (!r.width) return; var h = r.bottom - r.top, w = r.right - r.left, m = t.getScreenCTM(), up = m && Math.abs(m.b) > Math.abs(m.a), body = function (k) { return up ? { left: r.left + w * k, right: r.right - w * k, top: r.top + 1, bottom: r.bottom - 1 } : { left: r.left + 1, right: r.right - 1, top: r.top + h * k, bottom: r.bottom - h * k }; }, b = body(0.19), e = up ? body(0.08) : b; bs.push(b); o += Math.max(0, R.left - e.left, e.right - R.right, R.top - e.top, e.bottom - R.bottom); });
      for (var i = 0; i < bs.length; i++) for (var j = i + 1; j < bs.length; j++) { var a = bs[i], c = bs[j], w = Math.min(a.right, c.right) - Math.max(a.left, c.left), h = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top); if (w > 0 && h > 0) n += w * h; }
      return [n, o];   // how much labels overlap (px²), and how far (px) they stick out of the drawing area
    };
    var steps = [2, 1.7, GROW, 1.25, 1.12];
    var best = function (b0) { for (var k = 0; k < steps.length; k++) { apply(steps[k]); var bk = bad(); if (bk[0] <= b0[0] + 1 && bk[1] <= b0[1] + 1) return steps[k]; } return 1; };
    var full = function (f) { return small.every(function (t) { return t.__g23fs * f >= need - 0.01; }); };
    apply(1); var b0 = bad(), A = best(b0);
    if (A > 1 && full(A)) { apply(A); return; }
    apply(1);
    var rows = tickRows(small), win = null, W = A;
    // keep the even steps from 0 (0 may be drawn once at the origin); then the same without the number at the far end,
    // which may stick out; then the odd ones. Keep whichever grows most, preferring them in that order. 0 always stays.
    [[0, 0], [0, 1], [1, 0]].forEach(function (c) {
      var par = c[0], thin = [];
      rows.forEach(function (r) {
        var v0 = r.row[0].v - r.step <= 0 && r.row[r.row.length - 1].v >= 0 ? 0 : r.row[0].v, end = r.row[r.row.length - 1];
        r.row.forEach(function (o) { if (o.v !== 0 && (Math.abs(Math.round((o.v - v0) / r.step)) % 2 !== par || c[1] && o === end)) thin.push(o.t); });
      });
      if (!thin.length) return;
      thin.forEach(function (t) { t.style.visibility = 'hidden'; t.__g23thin = 1; });
      apply(1); var B = best(bad());
      if (B > W) { W = B; win = thin; }
      thin.forEach(function (t) { t.style.visibility = ''; t.__g23thin = 0; });
    });
    if (win) win.forEach(function (t) { t.style.visibility = 'hidden'; t.__g23thin = 1; });
    apply(W);
  }
  function declutter(svg) {
    var ts = [].filter.call(svg.querySelectorAll('text'), function (t) { if (t.__g23hid) { t.style.visibility = ''; t.__g23hid = 0; } return (t.textContent || '').trim() && !t.__g23thin; });
    if (ts.length < 4) return;
    var it = [], rows = {};
    ts.forEach(function (t) { var b = t.getBoundingClientRect(); if (b.width) it.push({ t: t, b: b, num: NUM.test(t.textContent.trim()) }); });
    var key = function (v) { return Math.round(v / 2); };
    var ks = function (o) { return ['r' + key(o.b.top + o.b.height / 2), 'R' + key(o.b.right), 'L' + key(o.b.left), 'C' + key(o.b.left + o.b.width / 2)]; };
    it.forEach(function (o) { if (o.num) ks(o).forEach(function (k) { rows[k] = (rows[k] || 0) + 1; }); });
    it.forEach(function (o) { o.tick = o.num && ks(o).some(function (k) { return rows[k] >= 3; }); });
    it.forEach(function (a) {
      if (!a.tick) return;
      for (var i = 0; i < it.length; i++) {
        var c = it[i]; if (c.tick || c === a) continue;
        var w = Math.min(a.b.right, c.b.right) - Math.max(a.b.left, c.b.left), h = Math.min(a.b.bottom, c.b.bottom) - Math.max(a.b.top, c.b.top);
        if (w > 1 && h > 1) { a.t.style.visibility = 'hidden'; a.t.__g23hid = 1; return; }
      }
    });
  }
  function describe(svg) {
    if (svg.getAttribute('aria-hidden') === 'true' || svg.closest('[aria-hidden="true"]')) return;
    if (svg.getAttribute('aria-label') || svg.getAttribute('aria-labelledby') || svg.querySelector('title')) return;
    if (svg.parentNode && svg.parentNode.closest && svg.parentNode.closest('[role="img"][aria-label]')) return;
    var box = svg.parentNode, read = null;
    for (var k = 0; k < 3 && box && !read; k++, box = box.parentNode) read = box.querySelector && box.querySelector('[aria-live]');
    // a picture with controls inside (handles, pieces to tap) must stay a group, or a screen reader could not reach them
    if (!svg.getAttribute('role')) svg.setAttribute('role', svg.querySelector('[tabindex], [role="button"], [role="slider"], button, a, input') ? 'group' : 'img');   // a role the figure set itself (application, group) is kept
    if (read && read.textContent.trim()) { if (!read.id) read.id = 'g23viz' + (++nid); svg.setAttribute('aria-label', 'Picture, described below'); svg.setAttribute('aria-describedby', read.id); return; }
    var ls = [].map.call(svg.querySelectorAll('text'), function (t) { return t.textContent.trim(); }).filter(Boolean);
    svg.setAttribute('aria-label', ls.length ? 'Picture labelled ' + ls.join(', ').slice(0, 140) : 'Picture');
  }
  function pass(root) {
    [].forEach.call((root || document).querySelectorAll('svg'), function (svg) {
      if (svg.parentNode && svg.parentNode.closest && svg.parentNode.closest('svg')) return;   // nested svg: its outer one handles it
      var r = svg.getBoundingClientRect(); if (r.width < 30) return;                          // icons
      var m = svg.getScreenCTM && svg.getScreenCTM(); if (!m) return; var sc = Math.hypot(m.a, m.b); if (!sc) return;
      if (ro && !svg.__g23ro) { svg.__g23ro = 1; ro.observe(svg); }   // a figure laid out or resized later is measured again
      sized(svg, sc); declutter(svg); describe(svg);
    });
  }
  var q = 0, ro = window.ResizeObserver ? new ResizeObserver(function () { soon(); }) : null;
  function soon() { if (q) return; q = requestAnimationFrame(function () { q = 0; pass(document.body); }); }
  function start() {
    if (window.MutationObserver) new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) if (ms[i].type === 'attributes' || ms[i].addedNodes.length) { soon(); return; } })
      .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['x', 'y', 'transform', 'cx', 'cy', 'viewBox'] });
    window.addEventListener('resize', soon); soon();
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  window.G23Viz = { pass: pass, MIN: MIN };
})();
