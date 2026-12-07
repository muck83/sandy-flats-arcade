/* G23Viz: the figure safety net from k10/VISUALS.md, for every page that shows figures (lessons, Practice to 100,
   whiteboards, warm-ups, the teacher's views). Load it last. It watches the page and, after every change to a figure
   and on resize:
     1. Text floor: an SVG label that would show below 12 px on screen (a figure drawn in its own units and squeezed to
        fit the card) is enlarged towards 12 px, by at most 40%. Each figure takes the largest step (40%, 25%, 12%) that
        adds no overlap between labels and pushes no label outside the figure, or stays as drawn.
     2. Decluttering: an axis number (a plain number lined up with at least two others) that a data label covers is
        hidden. Lone numbers, such as side lengths, are never hidden.
     3. Text alternative: an SVG with no label of its own becomes role="img" (role="group" when it has controls inside,
        so they stay reachable), described by the nearest aria-live readout when there is one, or labelled with its own text.
   These are a safety net. A new figure should pass label-check.js without them and carry its own aria-label.
   G23Viz.pass(root) runs it now (tests); G23Viz.MIN is the floor. */
(function () {
  'use strict';
  var MIN = 12, GROW = 1.4, NUM = /^[−-]?\d+([.,]\d+)?%?$/, nid = 0;
  // the text floor, per figure: try 40%, 25% and 12% more, and keep the largest that adds no overlap between labels and
  // pushes no label outside the figure; otherwise leave the figure as drawn
  // the drawing area on screen: the viewBox, which can be narrower than the svg box when the picture is letterboxed
  function area(svg) {
    var vb = svg.viewBox && svg.viewBox.baseVal, m = svg.getScreenCTM && svg.getScreenCTM();
    if (!vb || !vb.width || !m) return svg.getBoundingClientRect();
    var x1 = m.a * vb.x + m.c * vb.y + m.e, y1 = m.b * vb.x + m.d * vb.y + m.f, x2 = m.a * (vb.x + vb.width) + m.c * (vb.y + vb.height) + m.e, y2 = m.b * (vb.x + vb.width) + m.d * (vb.y + vb.height) + m.f;
    return { left: Math.min(x1, x2), right: Math.max(x1, x2), top: Math.min(y1, y2), bottom: Math.max(y1, y2) };
  }
  function sized(svg, sc) {
    var ts = [].slice.call(svg.querySelectorAll('text')), need = MIN / sc, small = [];
    ts.forEach(function (t) { if (t.__g23fs == null) { t.__o = t.style.fontSize; t.__g23fs = parseFloat(getComputedStyle(t).fontSize) || 0; } if (t.__g23fs && t.__g23fs < need) small.push(t); else if (t.__g23up) { t.style.fontSize = t.__o; t.__g23up = 0; } });
    if (!small.length) return;
    var apply = function (f) { small.forEach(function (t) { if (f > 1) { t.style.fontSize = Math.min(need, t.__g23fs * f).toFixed(2) + 'px'; t.__g23up = 1; } else { t.style.fontSize = t.__o; t.__g23up = 0; } }); };
    var bad = function () {
      var R = area(svg), bs = [], n = 0, o = 0;
      ts.forEach(function (t) { if (!(t.textContent || '').trim() || getComputedStyle(t).visibility === 'hidden') return; var r = t.getBoundingClientRect(); if (!r.width) return; var h = r.bottom - r.top, b = { left: r.left + 1, right: r.right - 1, top: r.top + h * 0.2, bottom: r.bottom - h * 0.18 }; bs.push(b); o += Math.max(0, R.left - b.left, b.right - R.right, R.top - b.top, b.bottom - R.bottom); });
      for (var i = 0; i < bs.length; i++) for (var j = i + 1; j < bs.length; j++) { var a = bs[i], c = bs[j], w = Math.min(a.right, c.right) - Math.max(a.left, c.left), h = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top); if (w > 0 && h > 0) n += w * h; }
      return [n, o];   // how much labels overlap (px²), and how far (px) they stick out of the drawing area
    };
    apply(1); var b0 = bad(), steps = [GROW, 1.25, 1.12];
    for (var k = 0; k < steps.length; k++) { apply(steps[k]); var bk = bad(); if (bk[0] <= b0[0] + 1 && bk[1] <= b0[1] + 0.1) return; }
    apply(1);
  }
  function declutter(svg) {
    var ts = [].filter.call(svg.querySelectorAll('text'), function (t) { if (t.__g23hid) { t.style.visibility = ''; t.__g23hid = 0; } return (t.textContent || '').trim(); });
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
      sized(svg, sc); declutter(svg); describe(svg);
    });
  }
  var q = 0;
  function soon() { if (q) return; q = requestAnimationFrame(function () { q = 0; pass(document.body); }); }
  function start() {
    if (window.MutationObserver) new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) if (ms[i].type === 'attributes' || ms[i].addedNodes.length) { soon(); return; } })
      .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['x', 'y', 'transform', 'cx', 'cy', 'viewBox'] });
    window.addEventListener('resize', soon); soon();
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  window.G23Viz = { pass: pass, MIN: MIN };
})();
