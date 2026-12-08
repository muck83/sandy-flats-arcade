/* Shared helper for the Algebra 1 extension skills (not a skill itself: it registers nothing in SFA_SKILLS).
   SFA_XPLOT.svg(cfg) draws a coordinate graph as an SVG string, so a skill can use it for a problem figure
   (fig: { html: ... }) and for its live manipulative alike, and it also runs in Node for testing.
   cfg: { x: [lo, hi], y: [lo, hi], step: [sx, sy] (tick labels; default 1), w (px, default 380),
          curves: [{ f: function (x) { ... }, c: 'c1' | 'c2' | 'c3' | 'c4', dash, from, to, lab, labX }],
          vlines: [{ x, c, dash, lab }], hp: [{ a, b, k, c, op: 'le' | 'ge' }] (shade a·x + b·y ≤ k or ≥ k),
          pts: [{ x, y, t, c, open }], segs: [{ p: [x, y], q: [x, y], c, dash, arrow }], txt: [{ x, y, t, c, anchor }],
          aria (a sentence read out instead of the picture) }
   Colours: c1 teal, c2 purple, c3 orange (rise / change in y), c4 blue (run / change in x). Plus number helpers. */
(function () {
  'use strict';
  var NS = typeof window !== 'undefined' ? window : this;
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  var N = function (n) { var r = Math.round(n * 1e6) / 1e6; return r < 0 ? '−' + Math.abs(r) : String(r); };
  var P = function (n) { return n < 0 ? '(' + N(n) + ')' : N(n); };
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function red(n, d) { if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); return [n / g, d / g]; }
  var fr = function (a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; };
  function val(n, d) { var r = red(n, d == null ? 1 : d); if (r[1] === 1) return N(r[0]); return (r[0] < 0 ? '−' : '') + fr(Math.abs(r[0]), r[1]); }
  // a decimal or whole number written as a stacked fraction when it is one (0.5 → 1/2)
  function num(x) { if (Math.abs(x - Math.round(x)) < 1e-9) return N(Math.round(x)); for (var d = 2; d <= 128; d++) { var k = x * d; if (Math.abs(k - Math.round(k)) < 1e-7) return val(Math.round(k), d); } return N(Math.round(x * 100) / 100); }
  function close(a, b) { return Math.abs(a - b) < 1e-9; }
  function shuffle(R, arr) {
    var idx = arr.map(function (_, i) { return i; });
    for (var i = idx.length - 1; i > 0; i--) { var j = Math.floor(R.f() * (i + 1)), t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
    return { choices: idx.map(function (k) { return arr[k]; }), ans: idx.indexOf(0), idx: idx, pos: function (k) { return idx.indexOf(k); } };
  }
  // an mc step from [text, trap say] pairs, the first one right; extra fields copied on
  function mc(R, opts, extra) {
    var sh = shuffle(R, opts.map(function (o) { return o[0]; })), o = { type: 'mc', choices: sh.choices, ans: sh.ans, trap: [] };
    sh.idx.forEach(function (k, i) { if (opts[k][1]) o.trap.push({ choice: i, say: opts[k][1] }); });
    for (var key in extra) o[key] = extra[key];
    return o;
  }
  // distinct values only, without the right answer: for num-step traps
  function others(right, list) { var out = []; list.forEach(function (x) { if (x != null && isFinite(x) && !close(x, right) && !out.some(function (y) { return close(x, y); })) out.push(x); }); return out; }

  var CSS = [
    '.xp-svg{width:100%;height:auto;display:block;max-width:420px}',
    '.xp-gl{stroke:#E6DFCB;stroke-width:.75}.xp-gM{stroke:#C9BEA2;stroke-width:1}.xp-ax{stroke:#1B1A22;stroke-width:1.8}',   // minor grid, major grid (at the numbered steps), axes
    '.xp-tl{font:600 13px ui-monospace,monospace;fill:#3A3550;paint-order:stroke;stroke:#FBF8EE;stroke-width:3px}',
    '.xp-axl{font:italic 700 15px "STIX Two Text","Times New Roman",serif;fill:#1B1A22}',
    '.xp-cv{fill:none;stroke-width:3;stroke-linejoin:round;stroke-linecap:round}',
    '.xp-c1{stroke:#0F766E}.xp-c2{stroke:#6D28D9}.xp-c3{stroke:#B5400B}.xp-c4{stroke:#1D4ED8}.xp-c5{stroke:#5A5468}',
    '.xp-f1{fill:rgba(15,118,110,.16)}.xp-f2{fill:rgba(109,40,217,.16)}.xp-f3{fill:rgba(181,64,11,.14)}.xp-f4{fill:rgba(29,78,216,.14)}',
    '.xp-d1{fill:#0F766E}.xp-d2{fill:#6D28D9}.xp-d3{fill:#B5400B}.xp-d4{fill:#1D4ED8}.xp-d5{fill:#1B1A22}',
    '.xp-dot{stroke:#FBF8EE;stroke-width:2}.xp-open{fill:#FBF8EE;stroke-width:2.5}',
    '.xp-t{font:700 13px system-ui,sans-serif;paint-order:stroke;stroke:#FBF8EE;stroke-width:4px}',
    '.xp-man{margin:10px 0;max-width:460px;background:var(--paper,#FBF8EE);color:var(--paperink,#1B1A22);border-radius:12px;padding:8px}',
    '.xp-fig{background:#FBF8EE;border-radius:10px;padding:6px;max-width:420px}',
    '.xp-ctl{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin:6px 4px;font-size:14px}',
    '.xp-ctl span{display:flex;align-items:center;gap:4px}.xp-ctl b{min-width:2.4em;text-align:center;font-family:var(--mono,monospace)}',
    '.xp-ctl .btn{background:#fff;color:#1B1A22;border-color:#B9B09A}.xp-ctl .btn[aria-pressed=true]{background:#1B1A22;color:#fff}',
    '.xp-read{font-size:15px;margin:6px 4px 2px;min-height:3em;line-height:1.8}',
    '.xp-rise{color:#B5400B;font-weight:700}.xp-run{color:#1D4ED8;font-weight:700}.xp-k1{color:#0F766E;font-weight:700}.xp-k2{color:#6D28D9;font-weight:700}',
    '.xp-tab{border-collapse:collapse;margin:6px 0;font-size:15px;background:#fff;color:#1B1A22}.xp-tab td,.xp-tab th{border:1px solid #B9B09A;padding:3px 10px;text-align:center}.xp-tab th{background:#EFE9D6}'
  ].join('\n');
  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-x-plot')) return;
    var s = document.createElement('style'); s.id = 'sk-x-plot'; s.textContent = CSS; document.head.appendChild(s);
  }

  // clip the plot rectangle to the half-plane a·x + b·y ≤ k (Sutherland–Hodgman on one edge)
  function clipHalf(poly, a, b, k) {
    var out = [];
    for (var i = 0; i < poly.length; i++) {
      var p = poly[i], q = poly[(i + 1) % poly.length], fp = a * p[0] + b * p[1] - k, fq = a * q[0] + b * q[1] - k;
      if (fp <= 1e-12) out.push(p);
      if ((fp < -1e-12 && fq > 1e-12) || (fp > 1e-12 && fq < -1e-12)) { var t = fp / (fp - fq); out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); }
    }
    return out;
  }

  function svg(cfg) {
    var xl = cfg.x || [-6, 6], yl = cfg.y || xl, st = cfg.step || [1, 1], W = cfg.w || 380, PAD = 26;
    var sx = (W - 2 * PAD) / (xl[1] - xl[0]), H = cfg.h || Math.round(Math.min(460, Math.max(220, (yl[1] - yl[0]) * sx + 2 * PAD))), sy = (H - 2 * PAD) / (yl[1] - yl[0]);
    var X = function (x) { return +(PAD + (x - xl[0]) * sx).toFixed(2); }, Y = function (y) { return +(PAD + (yl[1] - y) * sy).toFixed(2); };
    var uid = 'xp' + Math.floor(Math.random() * 1e9), o = [];
    o.push('<svg class="xp-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(cfg.aria || 'A graph') + '">');
    o.push('<defs><clipPath id="' + uid + '"><rect x="' + X(xl[0]) + '" y="' + Y(yl[1]) + '" width="' + (X(xl[1]) - X(xl[0])) + '" height="' + (Y(yl[0]) - Y(yl[1])) + '"/></clipPath>');
    ['1', '2', '3', '4', '5'].forEach(function (c) { o.push('<marker id="' + uid + 'm' + c + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="xp-d' + c + '"/></marker>'); });
    o.push('</defs>');
    // grid and ticks (gridlines at every tick step)
    var i, gx = st[0], gy = st[1];
    var lx = cfg.labStep ? cfg.labStep[0] : gx * (xl[1] - xl[0] > 16 * gx ? 2 : 1), ly = cfg.labStep ? cfg.labStep[1] : gy * (yl[1] - yl[0] > 16 * gy ? 2 : 1);
    var maj = function (v, step) { var q = v / step; return Math.abs(q - Math.round(q)) < 1e-6 ? ' xp-gM' : ''; };
    for (i = Math.ceil(xl[0] / gx) * gx; i <= xl[1] + 1e-9; i += gx) o.push('<line class="xp-gl' + maj(i, lx) + '" x1="' + X(i) + '" y1="' + Y(yl[0]) + '" x2="' + X(i) + '" y2="' + Y(yl[1]) + '"/>');
    for (i = Math.ceil(yl[0] / gy) * gy; i <= yl[1] + 1e-9; i += gy) o.push('<line class="xp-gl' + maj(i, ly) + '" x1="' + X(xl[0]) + '" y1="' + Y(i) + '" x2="' + X(xl[1]) + '" y2="' + Y(i) + '"/>');
    var ax0 = Math.min(Math.max(0, yl[0]), yl[1]), ay0 = Math.min(Math.max(0, xl[0]), xl[1]);
    o.push('<line class="xp-ax" x1="' + X(xl[0]) + '" y1="' + Y(ax0) + '" x2="' + X(xl[1]) + '" y2="' + Y(ax0) + '"/>');
    o.push('<line class="xp-ax" x1="' + X(ay0) + '" y1="' + Y(yl[0]) + '" x2="' + X(ay0) + '" y2="' + Y(yl[1]) + '"/>');
    for (i = Math.ceil(xl[0] / lx) * lx; i <= xl[1] + 1e-9; i += lx) if (Math.abs(i) > 1e-9) o.push('<text class="xp-tl" x="' + X(i) + '" y="' + (Y(ax0) + 14) + '" text-anchor="middle">' + N(i) + '</text>');
    for (i = Math.ceil(yl[0] / ly) * ly; i <= yl[1] + 1e-9; i += ly) if (Math.abs(i) > 1e-9) o.push('<text class="xp-tl" x="' + (X(ay0) - 5) + '" y="' + (Y(i) + 4) + '" text-anchor="end">' + N(i) + '</text>');
    o.push('<text class="xp-axl" x="' + (X(xl[1]) - 4) + '" y="' + (Y(ax0) - 6) + '" text-anchor="end">' + esc(cfg.xName || 'x') + '</text>');
    o.push('<text class="xp-axl" x="' + (X(ay0) + 6) + '" y="' + (Y(yl[1]) + 12) + '">' + esc(cfg.yName || 'y') + '</text>');
    // shaded half-planes
    (cfg.hp || []).forEach(function (h) {
      var a = h.op === 'ge' ? -h.a : h.a, b = h.op === 'ge' ? -h.b : h.b, k = h.op === 'ge' ? -h.k : h.k;
      var poly = clipHalf([[xl[0], yl[0]], [xl[1], yl[0]], [xl[1], yl[1]], [xl[0], yl[1]]], a, b, k);
      if (poly.length > 2) o.push('<polygon class="xp-f' + (h.c || '1').replace('c', '') + '" points="' + poly.map(function (p) { return X(p[0]) + ',' + Y(p[1]); }).join(' ') + '"/>');
    });
    // curves: sampled, broken where they leave the box far or jump
    (cfg.curves || []).forEach(function (cv) {
      var a = cv.from != null ? Math.max(cv.from, xl[0]) : xl[0], b = cv.to != null ? Math.min(cv.to, xl[1]) : xl[1], n = cv.n || 240, d = '', pen = false, yr = yl[1] - yl[0];
      for (var k = 0; k <= n; k++) {
        var x = a + (b - a) * k / n, y = cv.f(x);
        if (!isFinite(y) || y > yl[1] + yr || y < yl[0] - yr) { pen = false; continue; }
        d += (pen ? 'L' : 'M') + X(x) + ',' + Y(y) + ' '; pen = true;
      }
      o.push('<path class="xp-cv xp-' + (cv.c || 'c1') + '"' + (cv.dash ? ' stroke-dasharray="8 6"' : '') + ' clip-path="url(#' + uid + ')" d="' + d.trim() + '"/>');
      if (cv.lab) {
        var tx = cv.labX != null ? cv.labX : xl[1] - (xl[1] - xl[0]) * 0.12, ty = cv.f(tx);
        if (isFinite(ty)) { ty = Math.min(yl[1] - (yl[1] - yl[0]) * 0.05, Math.max(yl[0] + (yl[1] - yl[0]) * 0.05, ty)); o.push('<text class="xp-t xp-d' + (cv.c || 'c1').replace('c', '') + '" x="' + (X(tx) + 4) + '" y="' + (Y(ty) - 8) + '" text-anchor="end">' + esc(cv.lab) + '</text>'); }
      }
    });
    (cfg.vlines || []).forEach(function (v) {
      o.push('<line class="xp-cv xp-' + (v.c || 'c5') + '"' + (v.dash !== false ? ' stroke-dasharray="7 6"' : '') + ' stroke-width="2.5" x1="' + X(v.x) + '" y1="' + Y(yl[0]) + '" x2="' + X(v.x) + '" y2="' + Y(yl[1]) + '"/>');
      if (v.lab) o.push('<text class="xp-t xp-d' + (v.c || 'c5').replace('c', '') + '" x="' + (X(v.x) + 5) + '" y="' + (Y(yl[1]) + (Math.abs(X(v.x) - X(ay0)) < 40 ? 34 : 14)) + '">' + esc(v.lab) + '</text>');
    });
    (cfg.segs || []).forEach(function (s) {
      var c = (s.c || 'c5').replace('c', '');
      o.push('<line class="xp-cv xp-c' + c + '"' + (s.dash ? ' stroke-dasharray="6 5"' : '') + ' stroke-width="' + (s.wd || 3) + '" x1="' + X(s.p[0]) + '" y1="' + Y(s.p[1]) + '" x2="' + X(s.q[0]) + '" y2="' + Y(s.q[1]) + '"' + (s.arrow ? ' marker-end="url(#' + uid + 'm' + c + ')"' : '') + '/>');
    });
    (cfg.pts || []).forEach(function (p) {
      var c = (p.c || 'c5').replace('c', '');
      o.push(p.open ? '<circle class="xp-open xp-c' + c + '" cx="' + X(p.x) + '" cy="' + Y(p.y) + '" r="5"/>' : '<circle class="xp-dot xp-d' + c + '" cx="' + X(p.x) + '" cy="' + Y(p.y) + '" r="5.5"/>');
      if (p.t) { var right = X(p.x) < W - 90, below = p.below || Y(p.y) < 26; o.push('<text class="xp-t xp-d' + c + '" x="' + (X(p.x) + (right ? 8 : -8)) + '" y="' + (Y(p.y) + (below ? 18 : -8)) + '" text-anchor="' + (right ? 'start' : 'end') + '">' + esc(p.t) + '</text>'); }
    });
    (cfg.txt || []).forEach(function (t) { o.push('<text class="xp-t xp-d' + (t.c || 'c5').replace('c', '') + '" x="' + X(t.x) + '" y="' + Y(t.y) + '" text-anchor="' + (t.anchor || 'middle') + '">' + esc(t.t) + '</text>'); });
    o.push('</svg>');
    return o.join('');
  }
  // a figure for a problem: fig: XP.fig(cfg) (the engine shows fig.html as it is)
  function fig(cfg, extra) { return { html: '<div class="xp-fig">' + svg(cfg) + '</div>' + (extra || ''), wide: false }; }
  // a small table: rows [[head, v, v, ...], [head, v, v, ...]]
  function table(rows) { return '<table class="xp-tab">' + rows.map(function (r, i) { return '<tr>' + r.map(function (c, j) { return j === 0 ? '<th>' + c + '</th>' : '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>'; }

  /* a live manipulative frame: draw(st) returns { svg, read } (both HTML); specs: [{ key, label, lo, hi, step, fmt }]
     or [{ key, label, opts: [[value, text], ...] }] for a toggle group. Returns the engine's { node, get, set, lock }. */
  function live(cfg, st, specs, draw) {
    css();
    var node = document.createElement('div'); node.className = 'xp-man';
    if (cfg.still) { node.style.display = 'none'; return { node: node, get: function () { return {}; }, set: function () { }, lock: function () { } }; }
    var host = document.createElement('div'), ctl = document.createElement('div'), read = document.createElement('div'), locked = false;
    ctl.className = 'xp-ctl'; read.className = 'xp-read'; read.setAttribute('aria-live', 'polite');
    node.appendChild(host); node.appendChild(ctl); node.appendChild(read);
    function b(txt, lab, f, pressed) {
      var x = document.createElement('button'); x.type = 'button'; x.className = 'btn small'; x.textContent = txt; x.setAttribute('aria-label', lab);
      if (pressed != null) x.setAttribute('aria-pressed', pressed ? 'true' : 'false'); x.disabled = locked;
      x.onclick = function () { f(); render(lab); }; return x;
    }
    function render(focus) {
      var r = draw(st); host.innerHTML = r.svg; read.innerHTML = cfg.noRead ? '' : r.read || ''; ctl.innerHTML = '';
      specs.forEach(function (s) {
        var sp = document.createElement('span');
        if (s.opts) { if (s.label) sp.appendChild(document.createTextNode(s.label + ' ')); s.opts.forEach(function (op) { sp.appendChild(b(op[1], (s.label || s.key) + ': ' + op[1], function () { st[s.key] = op[0]; }, st[s.key] === op[0])); }); ctl.appendChild(sp); return; }
        var out = document.createElement('b'), stp = s.step || 1; out.innerHTML = s.fmt ? s.fmt(st[s.key]) : N(st[s.key]);
        sp.appendChild(document.createTextNode(s.label + ' '));
        sp.appendChild(b('−', s.label + ' down', function () { st[s.key] = Math.max(s.lo, Math.round((st[s.key] - stp) * 1e6) / 1e6); if (s.skip != null && close(st[s.key], s.skip)) st[s.key] = Math.max(s.lo, Math.round((st[s.key] - stp) * 1e6) / 1e6); }));
        sp.appendChild(out);
        sp.appendChild(b('+', s.label + ' up', function () { st[s.key] = Math.min(s.hi, Math.round((st[s.key] + stp) * 1e6) / 1e6); if (s.skip != null && close(st[s.key], s.skip)) st[s.key] = Math.min(s.hi, Math.round((st[s.key] + stp) * 1e6) / 1e6); }));
        ctl.appendChild(sp);
      });
      if (focus) { var f = ctl.querySelector('[aria-label="' + focus + '"]'); if (f) f.focus(); }
    }
    render();
    return { node: node, get: function () { var o = {}; for (var k in st) o[k] = st[k]; return o; },
      set: function (o) { if (locked) return; for (var k in o) st[k] = o[k]; render(); }, lock: function () { locked = true; render(); } };
  }

  if (typeof document !== 'undefined') { if (document.head) css(); else document.addEventListener('DOMContentLoaded', css); }
  NS.SFA_XPLOT = { svg: svg, fig: fig, table: table, live: live, css: css, N: N, P: P, gcd: gcd, red: red, fr: fr, val: val, num: num, close: close, shuffle: shuffle, mc: mc, others: others };
})();
