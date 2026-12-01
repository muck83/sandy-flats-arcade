/* Skill: Compare functions in different representations (oa-compare-fn).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a side-by-side highlighter: two function
   cards in different forms (a table, an equation, a graph, a story). The student picks a pen, orange for the rate of
   change or blue for the initial value, and taps the parts of each card that show it (two table rows or graph points
   for a rate, the x = 0 row, the constant term, the y-intercept). A live readout says what each highlight shows.
   Guided practice in decide / do steps, then On your own. Problems are generated fresh; every answer is computed and
   then checked a second, independent way (other pairs of rows, and the formula itself). */
(function () {
  'use strict';
  var ID = 'oa-compare-fn', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; }, X = v('x'), Y = v('y');
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  function frac(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function close(a, b) { return Math.abs(a - b) < 1e-9; }
  function num(n) {
    var r = Math.round(n * 1e9) / 1e9, s = r < 0 ? '−' : '', a = Math.abs(r);
    if (close(a, Math.round(a))) return s + Math.round(a);
    for (var d = 2; d <= 24; d++) { var k = a * d; if (Math.abs(k - Math.round(k)) < 1e-6) { var g = gcd(Math.round(k), d); return s + frac(Math.round(k) / g, d / g); } }
    return s + String(Math.round(a * 100) / 100);
  }
  function txt(n) { var r = Math.round(n * 1e6) / 1e6; if (close(r, Math.round(r))) return (r < 0 ? '−' : '') + Math.abs(Math.round(r)); for (var d = 2; d <= 24; d++) { var k = Math.abs(r) * d; if (Math.abs(k - Math.round(k)) < 1e-6) { var g = gcd(Math.round(k), d); return (r < 0 ? '−' : '') + Math.round(k) / g + '/' + d / g; } } return String(r); }
  function par(n) { return n < 0 ? '(' + num(n) + ')' : num(n); }
  function mTerm(m) { return close(m, 1) ? X : close(m, -1) ? '−' + X : num(m) + X; }
  function bTerm(b) { return (b < 0 ? ' − ' : ' + ') + num(Math.abs(b)); }
  function lineH(m, b) { return Y + ' = ' + mTerm(m) + (close(b, 0) ? '' : bTerm(b)); }
  function RT(h) { return '<span class="cf-rt">' + h + '</span>'; } function ST(h) { return '<span class="cf-sv">' + h + '</span>'; }
  function shuffle(arr, R) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mc(right, wrongs, R) {
    var items = [{ t: right, say: null }].concat(wrongs), sh = shuffle(items, R), traps = [];
    sh.forEach(function (it, i) { if (it.say) traps.push({ choice: i, say: it.say }); });
    return { choices: sh.map(function (it) { return it.t; }), ans: sh.indexOf(items[0]), trap: traps };
  }
  var WHO = ['Function A', 'Function B', 'They are the same'];
  function who(a, b, R, sayA, sayB, saySame) {   // which of two numbers is greater, as an mc step
    var right = close(a, b) ? 2 : a > b ? 0 : 1, items = [0, 1, 2], say = [sayA, sayB, saySame];
    var traps = []; items.forEach(function (i) { if (i !== right && say[i]) traps.push({ choice: i, say: say[i] }); });
    return { choices: WHO.slice(), ans: right, trap: traps };
  }

  /* ---------------- styles (once) ---------------- */
  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return;
    var s = document.createElement('style'); s.id = 'sk-' + ID;
    s.textContent = [
      '.cf-rt{color:#C2410C;font-weight:700}.cf-sv{color:#1D4ED8;font-weight:700}',
      '.cf-manip{margin:10px 0;max-width:520px}',
      '.cf-pad{background:var(--paper,#FBF8EE);color:var(--paperink,#1B1A22);border-radius:12px;padding:10px}',
      '.cf-pens{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;align-items:center;font:600 13px var(--ui,sans-serif)}',
      '.cf-pen{font:700 13px var(--ui,sans-serif);padding:5px 10px;border-radius:999px;border:2px solid #B9B09A;background:#fff;color:#1B1A22;cursor:pointer}',
      '.cf-pen[aria-pressed=true]{background:#FFF4D6;border-color:#1B1A22}',
      '.cf-pen .sw{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:5px;vertical-align:-1px}',
      '.cf-cards{display:flex;flex-wrap:wrap;gap:10px}',
      '.cf-card{flex:1 1 200px;min-width:0;background:#fff;border:1.5px solid #CFC8B4;border-radius:10px;padding:8px;min-height:236px}',
      '.cf-card h4{margin:0 0 6px;font:700 14px var(--ui,sans-serif)}',
      '.cf-tab{border-collapse:collapse;font:16px "STIX Two Text",serif;margin:0 auto}',
      '.cf-tab th{font:italic 700 16px "STIX Two Text",serif;padding:2px 14px;border-bottom:2px solid #1B1A22}',
      '.cf-tab td{padding:2px 14px;text-align:center;height:24px}',
      '.cf-tab tr.cf-it{cursor:pointer}.cf-tab tr.cf-it:focus{outline:2px solid #6B47C7;outline-offset:-2px}',
      '.cf-hr{background:#FED7AA}.cf-hs{background:#BFDBFE}.cf-hr.cf-hs{background:linear-gradient(90deg,#FED7AA 50%,#BFDBFE 50%)}',
      '.cf-eq{font:22px "STIX Two Text",serif;text-align:center;padding:30px 0 10px}',
      '.cf-tok{font:inherit;color:inherit;background:none;border:0;border-bottom:2px dashed #B9B09A;padding:0 3px;cursor:pointer;border-radius:4px}',
      '.cf-tok[disabled]{border-bottom:0;cursor:default}',
      '.cf-story{font-size:16px;line-height:1.7;padding:6px 2px}',
      '.cf-svg{display:block;width:100%;max-width:230px;height:auto;margin:0 auto;touch-action:manipulation}',
      '.cf-svg:focus{outline:2px solid #6B47C7;outline-offset:2px;border-radius:6px}',
      '.cf-gl{stroke:#E2DCCB;stroke-width:1}.cf-ax{stroke:#1B1A22;stroke-width:1.6}.cf-ln{stroke:#6B47C7;stroke-width:2.5}',
      '.cf-tl{font:600 10px var(--mono,monospace);fill:#3A3550;paint-order:stroke;stroke:#fff;stroke-width:3px}',
      '.cf-axl{font:italic 700 13px "STIX Two Text",serif;fill:#1B1A22}',
      '.cf-pt{fill:#6B47C7}.cf-pt.r{fill:#C2410C;stroke:#1B1A22;stroke-width:1.5}.cf-pt.s{fill:#1D4ED8;stroke:#1B1A22;stroke-width:1.5}',
      '.cf-cur{fill:none;stroke:#1B1A22;stroke-width:1.5;stroke-dasharray:3 2}',
      '.cf-read{font-size:15px;margin-top:6px;min-height:4.8em;color:var(--ink,#1B1A22);line-height:1.6}',
      '.cf-tip{font-size:13px;color:var(--muted,#5A5468);margin-top:2px}',
      '.cf-ftab{border-collapse:collapse;margin:6px 0;font:17px "STIX Two Text",serif;color:var(--ink,#1B1A22)}',
      '.cf-ftab th,.cf-ftab td{border:1.5px solid var(--line,#CFC8B4);padding:3px 12px;text-align:center;background:#fff}',
      '.cf-ftab th{font-style:italic;background:var(--paper,#FBF8EE)}'
    ].join('\n');
    document.head.appendChild(s);
  }
  css();

  /* ---------------- the manipulative: two function cards and a two-colour highlighter ----------------
     cfg: { A: card, B: card, quiet (readout says only what is highlighted, no reasoning), still / noRead }
     card: { form: 'table', xs, ys } | { form: 'eq', m, b } | { form: 'graph', m, b } | { form: 'story', parts: [[text, role]] }
     (role 'rate' / 'start' marks the phrase that gives it). Highlights: get() → { A: { rate: [...], start: [...] }, B } */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', live = !cfg.still, locked = false, pen = 'rate';
    var H = { A: { rate: [], start: [] }, B: { rate: [], start: [] } }, cur = { A: 0, B: 0 };
    function sv(tag, at, t) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (t != null) e.textContent = t; return e; }
    var node = document.createElement('div'); node.className = 'cf-manip';
    var pad = document.createElement('div'); pad.className = 'cf-pad'; node.appendChild(pad);
    var read = document.createElement('div'); read.className = 'cf-read'; read.setAttribute('aria-live', 'polite');
    var penBtns = [];
    if (live) {
      var pens = document.createElement('div'); pens.className = 'cf-pens'; pens.appendChild(document.createTextNode('Pen: '));
      [['rate', '#FED7AA', 'Rate of change'], ['start', '#BFDBFE', 'Initial value'], ['erase', '#fff', 'Clear all']].forEach(function (p) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'cf-pen'; b.innerHTML = '<span class="sw" style="background:' + p[1] + ';border:1px solid #1B1A22"></span>' + p[2];
        if (p[0] !== 'erase') { b.setAttribute('aria-pressed', p[0] === pen ? 'true' : 'false'); penBtns.push([b, p[0]]); }
        b.onclick = function () { if (locked) return; if (p[0] === 'erase') { H = { A: { rate: [], start: [] }, B: { rate: [], start: [] } }; draw(); return; } pen = p[0]; penBtns.forEach(function (q) { q[0].setAttribute('aria-pressed', q[1] === pen ? 'true' : 'false'); }); };
        pens.appendChild(b);
      });
      pad.appendChild(pens);
    }
    var cards = document.createElement('div'); cards.className = 'cf-cards'; pad.appendChild(cards);
    function toggle(k, id) {
      if (!live || locked) return;
      var list = H[k][pen], at = list.indexOf(id), form = cfg[k].form;
      if (at >= 0) list.splice(at, 1);
      else { list.push(id); var cap = pen === 'rate' && (form === 'table' || form === 'graph') ? 2 : 1; while (list.length > cap) list.shift(); }
      draw();
    }
    function cls(k, id) { return (H[k].rate.indexOf(id) >= 0 ? ' cf-hr' : '') + (H[k].start.indexOf(id) >= 0 ? ' cf-hs' : ''); }
    function lattice(c) { var out = []; for (var x = -6; x <= 6; x++) { var y = c.m * x + c.b; if (close(y, Math.round(y)) && Math.abs(y) <= 6) out.push(x); } return out; }
    function card(k) {
      var c = cfg[k], box = document.createElement('div'); box.className = 'cf-card';
      box.innerHTML = '<h4>' + (c.title || 'Function ' + k) + '</h4>';
      if (c.form === 'table') {
        var t = document.createElement('table'); t.className = 'cf-tab'; t.innerHTML = '<thead><tr><th>x</th><th>y</th></tr></thead>';
        var tb = document.createElement('tbody');
        c.xs.forEach(function (x, i) {
          var tr = document.createElement('tr'); tr.className = 'cf-it' + cls(k, i); tr.innerHTML = '<td>' + num(x) + '</td><td>' + num(c.ys[i]) + '</td>';
          if (live && !locked) { tr.tabIndex = 0; tr.setAttribute('role', 'button'); tr.setAttribute('aria-label', 'Row x = ' + txt(x) + ', y = ' + txt(c.ys[i]));
            tr.onclick = function () { toggle(k, i); refocus('tr', k, i); }; tr.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(k, i); refocus('tr', k, i); } }; }
          tb.appendChild(tr);
        });
        t.appendChild(tb); box.appendChild(t);
      } else if (c.form === 'eq') {
        var d = document.createElement('div'); d.className = 'cf-eq'; d.innerHTML = Y + ' = ';
        [['m', mTerm(c.m)], ['b', close(c.b, 0) ? '' : bTerm(c.b)]].forEach(function (p) {
          if (!p[1]) return; var b = document.createElement('button'); b.type = 'button'; b.className = 'cf-tok' + cls(k, p[0]); b.innerHTML = p[1].trim();
          if (!live || locked) b.disabled = true; else { b.setAttribute('aria-label', p[0] === 'm' ? 'the x-term' : 'the constant term'); b.onclick = function () { toggle(k, p[0]); refocus('tok', k, p[0]); }; }
          b.dataset.id = p[0]; d.appendChild(b); d.appendChild(document.createTextNode(' '));
        });
        box.appendChild(d);
      } else if (c.form === 'story') {
        var st = document.createElement('div'); st.className = 'cf-story';
        c.parts.forEach(function (p, i) {
          if (!p[1]) { st.appendChild(document.createTextNode(p[0])); return; }
          var b = document.createElement('button'); b.type = 'button'; b.className = 'cf-tok' + cls(k, i); b.textContent = p[0]; b.dataset.id = String(i);
          if (!live || locked) b.disabled = true; else b.onclick = function () { toggle(k, i); refocus('tok', k, String(i)); };
          st.appendChild(b);
        });
        box.appendChild(st);
      } else {   // graph
        var lo = -6, hi = 6, C = 16, P = 16, S = (hi - lo) * C + 2 * P, g = sv('svg', { 'class': 'cf-svg', viewBox: '0 0 ' + S + ' ' + S, role: live ? 'application' : 'img' });
        var gx = function (x) { return P + (x - lo) * C; }, gy = function (y) { return P + (hi - y) * C; }, i, pts = lattice(c);
        for (i = lo; i <= hi; i++) { g.appendChild(sv('line', { 'class': 'cf-gl', x1: gx(i), y1: gy(lo), x2: gx(i), y2: gy(hi) })); g.appendChild(sv('line', { 'class': 'cf-gl', x1: gx(lo), y1: gy(i), x2: gx(hi), y2: gy(i) })); }
        g.appendChild(sv('line', { 'class': 'cf-ax', x1: gx(lo), y1: gy(0), x2: gx(hi), y2: gy(0) })); g.appendChild(sv('line', { 'class': 'cf-ax', x1: gx(0), y1: gy(lo), x2: gx(0), y2: gy(hi) }));
        for (i = lo + 2; i < hi; i += 2) if (i) { g.appendChild(sv('text', { 'class': 'cf-tl', x: gx(i), y: gy(0) + 12, style: 'text-anchor:middle' }, txt(i))); g.appendChild(sv('text', { 'class': 'cf-tl', x: gx(0) - 4, y: gy(i) + 3, style: 'text-anchor:end' }, txt(i))); }
        g.appendChild(sv('text', { 'class': 'cf-axl', x: gx(hi) - 2, y: gy(0) - 5, style: 'text-anchor:end' }, 'x')); g.appendChild(sv('text', { 'class': 'cf-axl', x: gx(0) + 6, y: gy(hi) + 11 }, 'y'));
        var cp = 'cfc' + Math.floor(Math.random() * 1e9), clip = sv('clipPath', { id: cp }); clip.appendChild(sv('rect', { x: gx(lo), y: gy(hi), width: (hi - lo) * C, height: (hi - lo) * C })); g.appendChild(clip);
        g.appendChild(sv('line', { 'class': 'cf-ln', x1: gx(lo), y1: gy(c.m * lo + c.b), x2: gx(hi), y2: gy(c.m * hi + c.b), 'clip-path': 'url(#' + cp + ')' }));
        pts.forEach(function (x) { var on = cls(k, x); g.appendChild(sv('circle', { 'class': 'cf-pt' + (on.indexOf('hr') >= 0 ? ' r' : on.indexOf('hs') >= 0 ? ' s' : ''), cx: gx(x), cy: gy(c.m * x + c.b), r: on ? 5.5 : 3.5 })); });
        g.setAttribute('aria-label', 'Graph of a straight line through ' + pts.slice(0, 4).map(function (x) { return '(' + txt(x) + ', ' + txt(c.m * x + c.b) + ')'; }).join(', ') + (live ? '. Left and right arrows pick a point; Enter highlights it.' : ''));
        if (live && !locked) {
          if (cur[k] >= pts.length) cur[k] = 0;
          var cx = pts[cur[k]]; if (cx != null) g.appendChild(sv('circle', { 'class': 'cf-cur', cx: gx(cx), cy: gy(c.m * cx + c.b), r: 9 }));
          g.setAttribute('tabindex', '0');
          g.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); cur[k] = (cur[k] + (e.key === 'ArrowRight' ? 1 : pts.length - 1)) % pts.length; draw(); refocus('svg', k); }
            else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(k, pts[cur[k]]); refocus('svg', k); }
          });
          g.addEventListener('pointerdown', function (e) {
            var r = g.getBoundingClientRect(), mx = (e.clientX - r.left) * S / r.width, my = (e.clientY - r.top) * S / r.height, best = -1, bd = 1e9;
            pts.forEach(function (x, j) { var dd = Math.pow(gx(x) - mx, 2) + Math.pow(gy(c.m * x + c.b) - my, 2); if (dd < bd) { bd = dd; best = j; } });
            if (best >= 0 && bd < 20 * 20) { cur[k] = best; toggle(k, pts[best]); }
          });
        }
        box.appendChild(g);
      }
      return box;
    }
    function refocus(kind, k, id) {
      setTimeout(function () {
        var box = cards.children[k === 'A' ? 0 : 1]; if (!box) return; var t;
        if (kind === 'tr') t = box.querySelectorAll('tr.cf-it')[id]; else if (kind === 'svg') t = box.querySelector('svg'); else t = box.querySelector('.cf-tok[data-id="' + id + '"]');
        if (t) t.focus();
      }, 0);
    }
    function says(k) {
      var c = cfg[k], h = H[k], out = [];
      if (c.form === 'table') {
        if (h.rate.length === 2) { var i = Math.min(h.rate[0], h.rate[1]), j = Math.max(h.rate[0], h.rate[1]); out.push(RT('rate rows') + ': change in ' + Y + ' = ' + num(c.ys[j]) + ' − ' + par(c.ys[i]) + ' = ' + num(c.ys[j] - c.ys[i]) + ', change in ' + X + ' = ' + num(c.xs[j]) + ' − ' + par(c.xs[i]) + ' = ' + num(c.xs[j] - c.xs[i])); }
        else if (h.rate.length === 1) out.push(RT('rate') + ': pick a second row');
        if (h.start.length) { var s0 = h.start[0]; out.push(ST('initial value') + ': ' + (close(c.xs[s0], 0) ? 'row ' + X + ' = 0, ' + Y + ' = ' + num(c.ys[s0]) : 'this row has ' + X + ' = ' + num(c.xs[s0]) + ', not ' + X + ' = 0')); }
      } else if (c.form === 'eq') {
        if (h.rate.length) out.push(RT('rate') + ': ' + (h.rate[0] === 'm' ? 'the coefficient of ' + X + ', ' + num(c.m) : 'that is the constant, not the coefficient of ' + X));
        if (h.start.length) out.push(ST('initial value') + ': ' + (h.start[0] === 'b' ? 'the constant term, ' + num(c.b) + ' (the value when ' + X + ' = 0)' : 'that term changes with ' + X + ', so it is not the start'));
      } else if (c.form === 'graph') {
        if (h.rate.length === 2) { var a = Math.min(h.rate[0], h.rate[1]), b = Math.max(h.rate[0], h.rate[1]); out.push(RT('rate points') + ' (' + num(a) + ', ' + num(c.m * a + c.b) + ') and (' + num(b) + ', ' + num(c.m * b + c.b) + '): rise ' + num(c.m * (b - a)) + ', run ' + num(b - a)); }
        else if (h.rate.length === 1) out.push(RT('rate') + ': pick a second point');
        if (h.start.length) out.push(ST('initial value') + ': ' + (h.start[0] === 0 ? 'the y-intercept (0, ' + num(c.b) + ')' : 'this point has ' + X + ' = ' + num(h.start[0]) + ', not 0'));
      } else {
        if (h.rate.length) out.push(RT('rate') + ': "' + c.parts[h.rate[0]][0] + '"' + (c.parts[h.rate[0]][1] === 'rate' ? '' : ': is that a change per unit?'));
        if (h.start.length) out.push(ST('initial value') + ': "' + c.parts[h.start[0]][0] + '"' + (c.parts[h.start[0]][1] === 'start' ? '' : ': is that the amount at the start?'));
      }
      return out;
    }
    function draw() {
      cards.innerHTML = ''; cards.appendChild(card('A')); cards.appendChild(card('B'));
      if (!live || cfg.noRead) { read.innerHTML = ''; return; }
      if (cfg.quiet) { read.innerHTML = 'Use the pens to mark what you use: ' + RT('orange') + ' for the rate, ' + ST('blue') + ' for the initial value.'; return; }
      var a = says('A'), b = says('B');
      read.innerHTML = (a.length ? '<b>A</b> · ' + a.join(' · ') : '<b>A</b> · nothing highlighted') + '<br>' + (b.length ? '<b>B</b> · ' + b.join(' · ') : '<b>B</b> · nothing highlighted');
    }
    draw();
    if (live) { node.appendChild(read); var tip = document.createElement('div'); tip.className = 'cf-tip'; tip.textContent = 'Pick a pen, then tap table rows, terms, words or graph points (keyboard: Tab to them, Enter to mark; arrow keys pick graph points).'; node.appendChild(tip); }
    return { node: node, get: function () { return JSON.parse(JSON.stringify(H)); },
      set: function (o) { if (locked) return; if (o.A) H.A = o.A; if (o.B) H.B = o.B; draw(); }, lock: function () { locked = true; draw(); [].forEach.call(node.querySelectorAll('.cf-pen'), function (b) { b.disabled = true; }); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): a table starting at x = 0 vs an equation: which has the greater rate, the greater initial value?
     level 2 (Developed): a table that doesn't start at x = 0 (rate and initial value worked out), vs an equation or a
     graph. level 3 (Deep, stretch): a nonlinear table vs a line: average rates of change on an interval. */
  function pickM(R, half) { var m = R.i(1, 5) * (R.f() < 0.3 ? -1 : 1); if (half && R.f() < 0.35) m = (R.pick([1, 3, 5])) / 2 * (R.f() < 0.3 ? -1 : 1); return m; }
  function gen(level, R) {
    if (level === 1 || level === 2) {
      var mA, bA, mB, bB, xs, t = 0, formB = level === 1 ? 'eq' : R.pick(['eq', 'graph']);
      do {
        mA = pickM(R, level === 2); bA = R.i(-6, 9); mB = pickM(R, false); bB = formB === 'graph' ? R.i(-4, 4) : R.i(-6, 9); t++;
        if (level === 1) xs = R.f() < 0.5 ? [0, 1, 2, 3] : [0, 2, 4, 6];
        else { var stp = R.pick([2, 3]), x1 = R.pick([1, 2, 3]); if (!close(mA, Math.round(mA))) { stp = 2; x1 = 2; } xs = [x1, x1 + stp, x1 + 2 * stp, x1 + 3 * stp]; }
      } while ((close(mA, mB) || bA === bB || bA === 0 || bB === 0 || (formB === 'graph' && Math.abs(mB) > 3) || (level === 2 && close(bA, mA * xs[0] + bA)) || (level === 2 && (close(mA * xs[0] + bA, bB) || close(mA * xs[0] + bA, bA)))) && t < 300);
      var ys = xs.map(function (x) { return mA * x + bA; }), dx = xs[1] - xs[0], dy = ys[1] - ys[0], back = xs[0] / dx;
      var Acard = { form: 'table', xs: xs, ys: ys }, Bcard = { form: formB, m: mB, b: bB };
      var Bdesc = formB === 'eq' ? lineH(mB, bB) : 'the graph';
      var RATE = frac('change in ' + Y, 'change in ' + X);
      var r1 = mc(RATE + ' between two rows', [
        { t: 'The biggest ' + Y + '-value in the table', say: 'Trap: one value says how big ' + Y + ' is, not how fast it changes. Compare rates.' },
        { t: 'The change in ' + Y + ' from one row to the next', say: 'Divide by the change in ' + X + ': the rows go up by ' + dx + ', not 1.' }], R);
      if (dx === 1) r1 = mc(RATE + ' between two rows', [{ t: 'The biggest ' + Y + '-value in the table', say: 'Trap: one value says how big ' + Y + ' is, not how fast it changes. Compare rates.' }, { t: 'The first ' + Y + '-value in the table', say: 'That is a value, not a rate of change.' }], R);
      var s1 = mc(level === 1 ? 'The ' + Y + '-value in the row where ' + X + ' = 0' : 'Work back to ' + X + ' = 0: the initial value is ' + Y + ' when ' + X + ' = 0', [
        { t: 'The ' + Y + '-value in the first row: ' + num(ys[0]), say: level === 1 ? 'Here the first row is ' + X + ' = 0, but always check: the initial value is the ' + Y + '-value at ' + X + ' = 0.' : 'Trap: the first row is ' + X + ' = ' + xs[0] + ', not ' + X + ' = 0.' },
        { t: 'The rate of change', say: 'The rate is how fast it changes. The initial value is where it starts, at ' + X + ' = 0.' }], R);
      if (level === 1) s1 = mc('The ' + Y + '-value in the row where ' + X + ' = 0', [{ t: 'The biggest ' + Y + '-value in the table', say: 'The initial value is where it starts, at ' + X + ' = 0.' }, { t: 'The rate of change', say: 'The rate is how fast it changes. The initial value is where it starts, at ' + X + ' = 0.' }], R);
      var bRateWhy = formB === 'eq' ? 'In ' + lineH(mB, bB) + ' the rate is the coefficient of ' + X + ': ' + num(mB) + '.' : 'On the graph, the line goes ' + (mB < 0 ? 'down ' : 'up ') + num(Math.abs(mB)) + ' for every 1 across: rate ' + num(mB) + '.';
      var bStartWhy = formB === 'eq' ? 'In ' + lineH(mB, bB) + ' the initial value is the constant, ' + num(bB) + ' (put ' + X + ' = 0).' : 'The line crosses the y-axis at (0, ' + num(bB) + '): initial value ' + num(bB) + '.';
      var cR = who(mA, mB, R, 'Compare the rates: A\'s is ' + num(mA) + ', B\'s is ' + num(mB) + '.', 'Compare the rates: A\'s is ' + num(mA) + ', B\'s is ' + num(mB) + '.', 'The rates are ' + num(mA) + ' and ' + num(mB) + ': different.');
      var cS = who(bA, bB, R, 'Compare the values at ' + X + ' = 0: ' + num(bA) + ' and ' + num(bB) + '.', 'Compare the values at ' + X + ' = 0: ' + num(bA) + ' and ' + num(bB) + '.', 'They are ' + num(bA) + ' and ' + num(bB) + ': different.');
      var steps = [
        { kind: 'decide', key: 'cf-rate', type: 'mc', q: 'How do you find the rate of change of Function A from its table?', choices: r1.choices, ans: r1.ans, trap: r1.trap,
          hint: 'Use two rows. How much does ' + Y + ' change for each 1 that ' + X + ' changes?', why: 'Rate of change = ' + RATE + ' between any two rows.' },
        { kind: 'do', type: 'num', final: level === 2 ? 1 : 0, frac: true, raw: true, lab: 'Rate of A =', q: 'From (' + num(xs[0]) + ', ' + num(ys[0]) + ') to (' + num(xs[1]) + ', ' + num(ys[1]) + '): rate of A = ?', ans: [mA],
          hint: 'Change in ' + Y + ': ' + num(ys[1]) + ' − ' + par(ys[0]) + '. Change in ' + X + ': ' + num(xs[1]) + ' − ' + num(xs[0]) + '.', why: eq('rate = ' + frac(num(ys[1]) + ' − ' + par(ys[0]), num(xs[1]) + ' − ' + num(xs[0]))) + eq('rate = ' + frac(num(dy), dx)) + (dx === 1 ? '' : eq('rate = ' + num(mA))),
          trap: { v: [dy, ys[0], dx / (dy || 1)].filter(function (w) { return !close(w, mA); }), say: 'Rate = change in ' + Y + ' ÷ change in ' + X + '.' } },
        { kind: 'do', type: 'num', raw: true, lab: 'Rate of B =', q: 'Now Function B (' + (formB === 'eq' ? lineH(mB, bB) : 'the graph') + '). Rate of B = ?', ans: [mB],
          hint: formB === 'eq' ? 'In ' + Y + ' = ' + v('m') + X + ' + ' + v('b') + ', the rate is ' + v('m') + '.' : 'Pick two points on the line: rise over run.', why: bRateWhy,
          trap: { v: [bB], say: formB === 'eq' ? 'That is the constant term (the initial value). The rate multiplies ' + X + '.' : 'That is where the line crosses the y-axis. The rate is rise over run.' } },
        { kind: 'do', type: 'mc', final: 1, raw: true, q: 'Which function has the greater rate of change?', choices: cR.choices, ans: cR.ans, trap: cR.trap,
          hint: 'Compare ' + num(mA) + ' and ' + num(mB) + '.', why: (close(mA, mB) ? 'Same rate.' : (mA > mB ? 'A' : 'B') + ' has the greater rate: ' + num(Math.max(mA, mB)) + ' &gt; ' + num(Math.min(mA, mB)) + '.') },
        { kind: 'decide', key: 'cf-start', type: 'mc', q: 'How do you find the initial value of Function A?', choices: s1.choices, ans: s1.ans, trap: s1.trap,
          hint: 'The initial value is the output when the input is 0.', why: 'Initial value = ' + Y + ' when ' + X + ' = 0.' },
        { kind: 'do', type: 'num', final: level === 2 ? 1 : 0, raw: true, lab: 'Initial value of A =', q: level === 1 ? 'Read the row ' + X + ' = 0. Initial value of A = ?' : 'Going back from ' + X + ' = ' + xs[0] + ' to ' + X + ' = 0, ' + X + ' drops by ' + xs[0] + ', so ' + Y + ' changes by ' + xs[0] + ' × ' + par(mA) + '. Initial value = ?', ans: [bA],
          hint: level === 1 ? 'Find 0 in the ' + X + ' column.' : 'Start at ' + num(ys[0]) + ' and go back: subtract ' + num(mA) + ' for each 1 in ' + X + '.',
          why: level === 1 ? 'At ' + X + ' = 0, ' + Y + ' = ' + num(bA) + '.' : eq(Y + ' = ' + num(ys[0]) + ' − ' + par(mA) + ' × ' + xs[0]) + eq(Y + ' = ' + num(bA)) + 'Check with another row: ' + num(mA) + '(' + xs[1] + ')' + bTerm(bA) + ' = ' + num(ys[1]) + ' ✓',
          trap: { v: [ys[0]].filter(function (w) { return !close(w, bA); }), say: 'That is ' + Y + ' when ' + X + ' = ' + xs[0] + '. Work back to ' + X + ' = 0.' } },
        { kind: 'do', type: 'mc', final: 1, raw: true, q: 'B\'s initial value is ' + num(bB) + '. Which function has the greater initial value?', ownq: 'Which function has the greater initial value?', choices: cS.choices, ans: cS.ans, trap: cS.trap,
          hint: 'Compare A\'s value at ' + X + ' = 0 with B\'s.', why: bStartWhy + ' ' + (bA > bB ? 'A' : 'B') + ' has the greater initial value: ' + num(Math.max(bA, bB)) + ' &gt; ' + num(Math.min(bA, bB)) + '.' }
      ];
      return {
        q: 'Function A is shown in the table. Function B is ' + (formB === 'eq' ? 'given by ' + lineH(mB, bB) : 'shown in the graph') + '. Which function has the greater rate of change? Which has the greater initial value?' + (level === 2 ? ' Give A\'s rate of change and initial value too.' : ''),
        fig: { manip: { A: Acard, B: Bcard, quiet: true } },
        steps: steps,
        verify: function () {
          var ok = true; for (var i = 1; i < xs.length; i++) for (var j = 0; j < i; j++) if (!close((ys[i] - ys[j]) / (xs[i] - xs[j]), mA)) ok = false;
          return ok && close(ys[0] - mA * xs[0], bA) && close(ys[3] - mA * xs[3], bA) && (formB !== 'graph' || Math.abs(bB) <= 6);
        }
      };
    }
    // level 3: a nonlinear table vs a line, average rates over an interval
    var kind = R.pick(['sq', 'exp']), c0 = R.i(-3, 5), xs3 = [0, 1, 2, 3, 4], f = kind === 'sq' ? function (x) { return x * x + c0; } : function (x) { return Math.pow(2, x) + c0; };
    var ys3 = xs3.map(f), p, q, rA, mL, bL, t3 = 0;
    do { p = R.i(0, 2); q = R.i(p + 2, 4); rA = (f(q) - f(p)) / (q - p); mL = R.i(1, 6) * (R.f() < 0.2 ? -1 : 1); bL = R.i(-4, 4); t3++; }
    while ((close(rA, mL) || bL === 0 || Math.abs(mL) > 3 || close(rA, f(q) - f(p))) && t3 < 300);
    var formL = R.pick(['eq', 'graph']);
    var bigA = mc('Find each average rate of change, ' + frac('change in ' + Y, 'change in ' + X) + ', over the interval, then compare', [
      { t: 'Compare the two ' + Y + '-values at ' + X + ' = ' + q, say: 'Trap: bigger values are not a bigger rate. A rate is how much ' + Y + ' changes per 1 in ' + X + '.' },
      { t: 'Compare the initial values', say: 'The question asks about how fast each changes on the interval, not where they start.' }], R);
    var cmp = who(rA, mL, R, 'Compare ' + num(rA) + ' (A) with ' + num(mL) + ' (B).', 'Compare ' + num(rA) + ' (A) with ' + num(mL) + ' (B).', 'They are ' + num(rA) + ' and ' + num(mL) + '.');
    return {
      q: 'Function A is shown in the table. Function B is ' + (formL === 'eq' ? 'given by ' + lineH(mL, bL) : 'the line in the graph') + '. Over the interval from ' + X + ' = ' + p + ' to ' + X + ' = ' + q + ', which function has the greater average rate of change?',
      fig: { manip: { A: { form: 'table', xs: xs3, ys: ys3 }, B: { form: formL, m: mL, b: bL }, quiet: true } },
      steps: [
        { kind: 'decide', key: 'cf-interval', type: 'mc', q: 'How do you compare the functions over the interval?', choices: bigA.choices, ans: bigA.ans, trap: bigA.trap,
          hint: 'A is not a line, so its rate depends on the interval.', why: 'Average rate of change on an interval = ' + frac('change in ' + Y, 'change in ' + X) + ' from its start to its end.' },
        { kind: 'do', type: 'num', q: 'A at the ends: from ' + X + ' = ' + p + ' to ' + X + ' = ' + q + ', how much does ' + Y + ' change?', ans: [f(q) - f(p)],
          hint: 'Read the table: ' + num(f(q)) + ' − ' + par(f(p)) + '.', why: eq(num(f(q)) + ' − ' + par(f(p)) + ' = ' + num(f(q) - f(p))) },
        { kind: 'do', type: 'num', final: 1, frac: true, raw: true, lab: 'Average rate of A =', q: 'Divide by the change in ' + X + ', ' + (q - p) + '. Average rate of A = ?', ans: [rA],
          hint: num(f(q) - f(p)) + ' ÷ ' + (q - p), why: eq('rate = ' + frac(num(f(q) - f(p)), q - p)) + eq('rate = ' + num(rA)) + 'A curves, so a different interval would give a different rate.',
          trap: { v: [f(q) - f(p)], say: 'Divide by the change in ' + X + ', ' + (q - p) + '.' } },
        { kind: 'do', type: 'num', final: 1, raw: true, lab: 'Average rate of B =', q: 'B is a line, so its rate is the same on every interval. Rate of B = ?', ans: [mL],
          hint: formL === 'eq' ? 'The coefficient of ' + X + '.' : 'Rise over run between two points on the line.', why: formL === 'eq' ? 'In ' + lineH(mL, bL) + ' the rate is ' + num(mL) + ' everywhere.' : 'The line goes ' + (mL < 0 ? 'down ' : 'up ') + Math.abs(mL) + ' for each 1 across: rate ' + num(mL) + ' everywhere.',
          trap: { v: [bL, mL * q + bL].filter(function (w) { return !close(w, mL); }), say: 'That is a value of B, not its rate of change.' } },
        { kind: 'do', type: 'mc', final: 1, raw: true, q: 'Which function has the greater average rate of change from ' + X + ' = ' + p + ' to ' + X + ' = ' + q + '?', choices: cmp.choices, ans: cmp.ans, trap: cmp.trap,
          hint: 'Compare ' + num(rA) + ' and ' + num(mL) + '.', why: (rA > mL ? 'A' : 'B') + ' has the greater average rate on this interval: ' + num(Math.max(rA, mL)) + ' &gt; ' + num(Math.min(rA, mL)) + '.' }
      ],
      verify: function () { var s = 0; for (var x = p; x < q; x++) s += f(x + 1) - f(x); return close(s / (q - p), rA) && close((mL * q + bL - (mL * p + bL)) / (q - p), mL); }
    };
  }

  var NA = { form: 'table', xs: [1, 3, 5, 7], ys: [5, 9, 13, 17] }, NB = { form: 'eq', m: 3, b: -2 };
  function wrapWhys(g) { return function (level, R) { var p = g(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; }; }
  SK[ID] = {
    id: ID, area: 'OA', name: 'Compare functions in different representations', full: 'Compare functions in different representations',
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: 'Two bike rentals. <b>Plan A:</b> 1 hour costs $16, 2 hours $20, 3 hours $24. <b>Plan B:</b> $10 to start plus $5 per hour. Which plan charges more for each extra hour?',
      fig: { manip: { A: { form: 'table', xs: [1, 2, 3], ys: [16, 20, 24], title: 'Plan A (hours, $)' }, B: { form: 'story', title: 'Plan B', parts: [['$10 to start', 'start'], [' plus ', null], ['$5 per hour', 'rate'], ['.', null]] }, quiet: true } },
      choices: ['Plan A: it costs more for 1 hour', 'Plan B', 'The same'], ans: 1,
      after: 'Plan B: each extra hour adds $5, but Plan A adds only $4 (16 → 20 → 24). Plan A costs more for 1 hour ($16 vs $15), but that is one <i>value</i>, not the <b>rate of change</b>. To compare functions shown in different ways, find the same two things for each: the rate of change and the initial value.'
    },
    notes: [
      { text: 'The <b>rate of change</b> is ' + frac('change in ' + Y, 'change in ' + X) + '. Pick the ' + RT('Rate of change') + ' pen and tap two rows of A\'s table.',
        manip: { A: NA, B: NB },
        blank: { type: 'manip', check: function (s) { return s.A.rate.length === 2; }, ans: 'two rows', fill: function (m) { m.set({ A: { rate: [0, 1], start: [] } }); }, no: 'With the orange pen on, tap one row of the table, then another.' },
        keep: RT('Rate of change') + ' = ' + frac('change in ' + Y, 'change in ' + X) + ', from any two rows.' },
      { text: 'From (1, 5) to (3, 9), ' + Y + ' goes up 4 while ' + X + ' goes up 2.',
        blank: { type: 'type', text: 'Rate of A = 4 ÷ 2 = {{0}}', ans: [2], no: 'Change in y over change in x: 4 over 2 is 2.' },
        keep: 'Table A: ' + frac(4, 2) + ' = {{0}} for each 1 in ' + X + '.' },
      { text: 'Function B is ' + lineH(3, -2) + '. In ' + Y + ' = ' + v('m') + X + ' + ' + v('b') + ', the rate is ' + v('m') + '. What is B\'s rate?',
        blank: { type: 'choose', choices: ['3', '−2', '1'], ans: 0, no: 'The rate is the coefficient of x: 3. The −2 is the constant.' },
        keep: 'Equation: the rate is the coefficient of ' + X + '. B\'s rate is 3.' },
      { text: 'The <b>initial value</b> is ' + Y + ' when ' + X + ' = 0. Jo says A\'s initial value is 5, from the first row of the table. True or false?',
        blank: { type: 'choose', choices: ['True', 'False: the first row is x = 1, not x = 0'], fmt: true, ans: 1, no: 'Look at the first row: x = 1. The initial value needs x = 0.' },
        keep: 'Trap: the first row of a table is not always ' + X + ' = 0.' },
      { text: 'Work back from (1, 5) to ' + X + ' = 0: that is 1 less in ' + X + ', so take off one rate of 2.',
        blank: { type: 'type', text: 'Initial value of A = 5 − 2 = {{0}}', ans: [3], no: '5 − 2 = 3. Check: y = 2x + 3 gives 5 at x = 1 ✓' },
        keep: ST('Initial value') + ' of A: work back to ' + X + ' = 0 → {{0}}.' },
      { text: 'Pick the ' + ST('Initial value') + ' pen and tap the initial value in B\'s equation.',
        manip: { A: NA, B: NB },
        blank: { type: 'manip', check: function (s) { return s.B.start.indexOf('b') >= 0; }, ans: 'the constant −2', fill: function (m) { m.set({ B: { rate: [], start: ['b'] } }); }, no: 'Switch to the blue pen and tap "− 2", the constant term.' },
        keep: 'Equation: the initial value is the constant term. B starts at −2.' },
      { text: 'Side by side: A has rate 2 and starts at 3. B has rate 3 and starts at −2. Which is true?',
        blank: { type: 'choose', choices: ['B has the greater rate; A has the greater initial value', 'A has the greater rate and the greater initial value', 'B has the greater rate and the greater initial value'], ans: 0, no: 'Rates: 3 > 2, so B. Initial values: 3 > −2, so A.' },
        keep: 'Compare like with like: rates 2 vs 3 (B is greater); initial values 3 vs −2 (A is greater).' },
      { text: 'Stories hide the same two things. "A pool holds 40 L and drains 3 L per minute." Which is the rate of change, with its units?',
        blank: { type: 'choose', choices: ['−3 L per minute', '3 L per minute', '40 L per minute'], ans: 0, no: 'Draining takes water away, so the rate is negative: −3 L per minute. 40 L is the initial value.' },
        keep: 'Story: the "per" amount is the rate (with its sign and units: −3 L per minute); the amount at the start is the initial value (40 L).' }
    ],
    example: {
      q: 'Function A: the table. Function B: the graph. Which has the greater rate of change? The greater initial value?',
      fig: { manip: { A: { form: 'table', xs: [2, 4, 6, 8], ys: [1, 4, 7, 10] }, B: { form: 'graph', m: 2, b: -3 }, quiet: true } },
      steps: [
        { type: 'mc', q: 'How do you find A\'s rate?', choices: ['Change in y over change in x between two rows', 'The change in y from row to row', 'The biggest y-value'], ans: 0 },
        { type: 'num', q: 'Rate of A?', frac: true, ans: [1.5] },
        { type: 'num', q: 'Rate of B (rise over run on the graph)?', ans: [2] },
        { type: 'num', q: 'Initial value of A (work back to x = 0)?', ans: [-2] },
        { type: 'mc', q: 'Which is true?', choices: ['B has the greater rate; A has the greater initial value', 'A has the greater rate; B has the greater initial value', 'B has both'], ans: 0 }
      ],
      whys: ['The rows go up by 2 in ' + X + ', so dividing matters.', eq('rate = ' + frac('4 − 1', '4 − 2')) + eq('rate = ' + frac(3, 2)), 'The line rises 2 for every 1 across.',
        'From ' + X + ' = 2 back to 0 is 2 less in ' + X + ', so take off 2 × ' + frac(3, 2) + ' = 3: 1 − 3 = −2.', 'Rates: 2 &gt; ' + frac(3, 2) + ', so B. Initial values: B crosses the y-axis at −3, and −2 &gt; −3, so A.']
    },
    summaryTitle: 'Compare functions in different representations'
  };
})();
