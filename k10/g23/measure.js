/* Measurement tools for Grade 2–3 (shared components: balance, measuring jug, scale and jug pictures).
   G23Tools.balance(cfg): an object on the left pan; kilogram weights (or a second object) on the right. The beam tips
     toward the heavier side, so "balanced" is something the student sees, not something they are told.
   G23Tools.jug(cfg): pour litres in and out; the water level and the marks are the evidence.
   G23Fig.scale(kg, max, tick, label) and G23Fig.jug(l, cap, tick, label): still pictures to read (no answer printed).
   Every tool has the same shape as the base-ten builder: { node, get(), set(state), lock(), onChange(fn) }, and logs actions. */
(function () {
  'use strict';
  function el(tag, a, kids) {
    var e = document.createElement(tag);
    if (a) for (var k in a) { var v = a[k]; if (v == null || v === false) continue; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  var T = window.G23Tools = window.G23Tools || {};

  /* ---------- balance ---------- */
  T.balance = function (cfg) {
    cfg = cfg || {};
    var left = cfg.left || { name: 'bag', icon: '🛍️', kg: 3 }, right = cfg.right || null, weights = (cfg.start || []).slice(), sizes = cfg.weights || [1];
    var locked = !!cfg.still, subs = [], log = [], t0 = Date.now();
    var root = el('div', { 'class': 'g23bal' + (cfg.still ? ' still' : '') });
    var beam = el('div', { 'class': 'bal-beam' }), lp = el('div', { 'class': 'bal-pan l' }), rp = el('div', { 'class': 'bal-pan r' });
    beam.appendChild(lp); beam.appendChild(rp);
    var stand = el('div', { 'class': 'bal-stand' }, [beam, el('div', { 'class': 'bal-post' }), el('div', { 'class': 'bal-base' })]);
    var read = el('div', { 'class': 'bal-read', 'aria-live': 'polite' }), ctrl = el('div', { 'class': 'bal-ctrl' });
    root.appendChild(stand); root.appendChild(read); if (!cfg.still && !right) root.appendChild(ctrl);
    function sum() { return weights.reduce(function (s, w) { return s + w; }, 0); }
    function rmass() { return right ? right.kg : sum(); }
    function item(o) { return el('div', { 'class': 'bal-item' }, [el('span', { 'class': 'bal-ico', text: o.icon }), el('small', { text: o.name })]); }
    function paint() {
      var d = Math.max(-16, Math.min(16, (rmass() - left.kg) * 6));
      beam.style.transform = 'rotate(' + d + 'deg)'; lp.style.transform = rp.style.transform = 'rotate(' + (-d) + 'deg)';
      lp.innerHTML = ''; rp.innerHTML = ''; lp.appendChild(item(left));
      if (right) rp.appendChild(item(right)); else weights.forEach(function (w) { rp.appendChild(el('div', { 'class': 'bal-w w' + w, text: w + ' kg' })); });
      var bal = rmass() === left.kg;
      read.textContent = right ? (bal ? 'The pans balance.' : (rmass() > left.kg ? 'The right side is heavier.' : 'The left side is heavier.')) : 'Weights: ' + sum() + ' kg · ' + (bal ? 'balanced!' : rmass() > left.kg ? 'too heavy' : 'not heavy enough');
      root.classList.toggle('balanced', bal);
      ctrl.innerHTML = ''; if (locked) return;
      sizes.forEach(function (w) { ctrl.appendChild(el('button', { type: 'button', 'class': 'bal-btn', text: '+ ' + w + ' kg', 'aria-label': 'Add a ' + w + ' kilogram weight', disabled: sum() + w > 20, onclick: function () { weights.push(w); log.push({ a: 'add', w: w, s: sum(), ms: Date.now() - t0 }); changed(); } })); });
      ctrl.appendChild(el('button', { type: 'button', 'class': 'bal-btn back', text: '− Take one off', disabled: !weights.length, onclick: function () { var w = weights.pop(); log.push({ a: 'remove', w: w, s: sum(), ms: Date.now() - t0 }); changed(); } }));
    }
    function changed() { paint(); subs.forEach(function (f) { f(get()); }); }
    function get() { return { right: rmass(), left: left.kg, weights: weights.slice(), balanced: rmass() === left.kg, total: sum(), log: log.slice() }; }
    paint();
    return { node: root, get: get, onChange: function (f) { subs.push(f); }, lock: function () { locked = true; paint(); },
      set: function (s) { weights = (s.weights || []).slice(); if (s.total != null && !s.weights) { weights = []; var n = s.total; while (n > 0) { var w = sizes.filter(function (x) { return x <= n; }).sort(function (a, b) { return b - a; })[0] || 1; weights.push(w); n -= w; } } changed(); } };
  };

  /* ---------- measuring jug ---------- */
  T.jug = function (cfg) {
    cfg = cfg || {};
    var cap = cfg.cap || 5, tick = cfg.tick || 1, label = cfg.label || 1, level = cfg.level || 0, step = cfg.step || 1, locked = !!cfg.still, subs = [], log = [], t0 = Date.now();
    var root = el('div', { 'class': 'g23jug' + (cfg.still ? ' still' : '') }), body = el('div', { 'class': 'jug-body' }), water = el('div', { 'class': 'jug-water' }), marks = el('div', { 'class': 'jug-marks' });
    for (var v = tick; v <= cap + 1e-9; v += tick) { var top = 100 - v / cap * 100, lab = Math.abs(v / label - Math.round(v / label)) < 1e-9; marks.appendChild(el('div', { 'class': 'jug-mark' + (lab ? ' lab' : ''), style: 'top:' + top + '%' }, lab && cfg.labels !== false ? [el('span', { text: (Math.round(v * 10) / 10) + (v === cap ? ' L' : '') })] : null)); }
    body.appendChild(water); body.appendChild(marks);
    var read = el('div', { 'class': 'jug-read', 'aria-live': 'polite' }), ctrl = el('div', { 'class': 'bal-ctrl' });
    root.appendChild(el('div', { 'class': 'jug-wrap' }, [el('div', { 'class': 'jug-handle' }), body])); root.appendChild(read); if (!cfg.still) root.appendChild(ctrl);
    function paint() {
      water.style.height = (level / cap * 100) + '%';
      read.textContent = cfg.readout === false ? '' : 'Water: ' + level + ' L';
      ctrl.innerHTML = ''; if (locked) return;
      ctrl.appendChild(el('button', { type: 'button', 'class': 'bal-btn', text: '💧 Pour in ' + step + ' L', disabled: level + step > cap + 1e-9, onclick: function () { level = Math.round((level + step) * 10) / 10; log.push({ a: 'pour', l: level, ms: Date.now() - t0 }); changed(); } }));
      ctrl.appendChild(el('button', { type: 'button', 'class': 'bal-btn back', text: 'Pour out ' + step + ' L', disabled: level - step < -1e-9, onclick: function () { level = Math.round((level - step) * 10) / 10; log.push({ a: 'out', l: level, ms: Date.now() - t0 }); changed(); } }));
    }
    function changed() { paint(); subs.forEach(function (f) { f(get()); }); }
    function get() { return { level: level, total: level, log: log.slice() }; }
    paint();
    return { node: root, get: get, onChange: function (f) { subs.push(f); }, lock: function () { locked = true; paint(); }, set: function (s) { level = s.level != null ? s.level : s.total; changed(); } };
  };

  /* ---------- still pictures to read ---------- */
  window.G23Fig = Object.assign(window.G23Fig || {}, {
    // a kitchen-style dial scale: marks every `tick`, numbers every `label`, needle at kg (the value is never printed)
    scale: function (kg, max, tick, label, item) {
      var cx = 150, cy = 150, r = 112, out = '<svg viewBox="0 0 300 190" class="fig-scale" role="img" aria-label="A dial scale' + (item ? ' with ' + item : '') + '">';
      out += '<path d="M28 150 A122 122 0 0 1 272 150" fill="#fff" stroke="#8C8270" stroke-width="3"/>';
      for (var v = 0; v <= max + 1e-9; v += tick) {
        var a = Math.PI * (1 - v / max), big = Math.abs(v / label - Math.round(v / label)) < 1e-9, r1 = big ? r - 16 : r - 9;
        out += '<line x1="' + (cx + r * Math.cos(a)).toFixed(1) + '" y1="' + (cy - r * Math.sin(a)).toFixed(1) + '" x2="' + (cx + r1 * Math.cos(a)).toFixed(1) + '" y2="' + (cy - r1 * Math.sin(a)).toFixed(1) + '" stroke="#1F2A37" stroke-width="' + (big ? 3 : 1.6) + '"/>';
        if (big) out += '<text x="' + (cx + (r - 30) * Math.cos(a)).toFixed(1) + '" y="' + (cy - (r - 30) * Math.sin(a) + 5).toFixed(1) + '" text-anchor="middle" font-size="15" font-weight="800" fill="#1F2A37">' + v + '</text>';
      }
      var na = Math.PI * (1 - kg / max);
      out += '<line x1="150" y1="150" x2="' + (cx + (r - 22) * Math.cos(na)).toFixed(1) + '" y2="' + (cy - (r - 22) * Math.sin(na)).toFixed(1) + '" stroke="#B3261E" stroke-width="4" stroke-linecap="round"/><circle cx="150" cy="150" r="8" fill="#B3261E"/>';
      out += '<text x="150" y="182" text-anchor="middle" font-size="15" font-weight="800" fill="#56606E">kilograms (kg)</text></svg>';
      return '<div class="fig-wrap">' + (item ? '<div class="fig-item">' + item + '</div>' : '') + out + '</div>';
    },
    jug: function (l, cap, tick, label) {
      var out = '<div class="g23jug still fig-jug" role="img" aria-label="A measuring jug with water"><div class="jug-wrap"><div class="jug-handle"></div><div class="jug-body"><div class="jug-water" style="height:' + (l / cap * 100) + '%"></div><div class="jug-marks">';
      for (var v = tick; v <= cap + 1e-9; v += tick) { var lab = Math.abs(v / label - Math.round(v / label)) < 1e-9; out += '<div class="jug-mark' + (lab ? ' lab' : '') + '" style="top:' + (100 - v / cap * 100) + '%">' + (lab ? '<span>' + (Math.round(v * 10) / 10) + (v === cap ? ' L' : '') + '</span>' : '') + '</div>'; }
      return out + '</div></div></div></div>';
    }
  });
})();
