/* Skill: Compound events and sample spaces (sp-compound).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a sample-space builder (a tree diagram
   that grows branch by branch, and an outcome grid for two dice or spinners; the student highlights the outcomes in an
   event and counts them), guided practice in decide / do steps, then On your own. Problems are generated fresh each
   time; every answer is computed with the counting principle or the multiplication rule and then checked a second
   way, by listing the whole sample space and counting the outcomes in the event. */
(function () {
  'use strict';
  var ID = 'sp-compound';
  var SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  var eq = function (h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; };
  var fr = function (a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; };
  var Pr = function (x) { return v('P') + '(' + x + ')'; };
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function low(n, d) { var g = gcd(n, d); return [n / g, d / g]; }
  function frl(n, d) { var r = low(n, d); return r[1] === 1 ? String(r[0]) : fr(r[0], r[1]); }
  function frs(n, d) { var r = low(n, d); return fr(n, d) + (r[1] !== d ? ' = ' + frl(n, d) : ''); }
  function askFmt(n, d) { var q = low(n, d)[1]; while (q % 2 === 0) q /= 2; while (q % 5 === 0) q /= 5; return q === 1 ? '(a fraction or a decimal)' : '(type a fraction, like 3/8)'; }
  function mix(R, list) {   // shuffle options whose first entry is right; each wrong one keeps the mistake it names
    var idx = list.map(function (_, i) { return i; });
    for (var i = idx.length - 1; i > 0; i--) { var j = Math.floor(R.f() * (i + 1)), t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
    var trap = []; idx.forEach(function (o, k) { if (o > 0 && list[o][1]) trap.push({ choice: k, say: list[o][1] }); });
    return { choices: idx.map(function (o) { return list[o][0]; }), ans: idx.indexOf(0), trap: trap };
  }
  function mc(R, base, list) { var m = mix(R, list); base.type = 'mc'; base.choices = m.choices; base.ans = m.ans; if (m.trap.length) base.trap = m.trap; return base; }
  var uid = 0;

  var CSS = [
    '.spc-manip{margin:10px 0;max-width:600px}',
    '.spc-svg{width:100%;height:auto;display:block;background:var(--paper,#FBF8EE);border-radius:12px;-webkit-user-select:none;user-select:none}',
    '.spc-br{stroke:#4A4560;stroke-width:2.2}',
    '.spc-br.on{stroke:#C2410C;stroke-width:4}',
    '.spc-nd{fill:#FFFFFF;stroke:#2A2638;stroke-width:2}',
    '.spc-root{fill:#2A2638}',
    '.spc-nt{font:800 14px var(--ui,system-ui,sans-serif);fill:#1B1A22;text-anchor:middle;dominant-baseline:central}',
    '.spc-sh{font:700 13px var(--ui,system-ui,sans-serif);fill:#4A4560;text-anchor:middle}',
    '.spc-lf{fill:#FFFFFF;stroke:#8C84A8;stroke-width:1.5;cursor:pointer}',
    '.spc-lf.on{fill:#FFE08A;stroke:#B86A00;stroke-width:2.5}',
    '.spc-lf:focus{outline:none;stroke:#6B33B8;stroke-width:3}',
    '.spc-lt{font:700 14px var(--ui,system-ui,sans-serif);fill:#1B1A22;text-anchor:middle;dominant-baseline:central;pointer-events:none}',
    '.spc-pf{font:700 13px "STIX Two Text","Times New Roman",serif;fill:#5B2DA0;text-anchor:middle}',
    '.spc-pb{fill:var(--paper,#FBF8EE)}',
    '.spc-pl{stroke:#5B2DA0;stroke-width:1.2}',
    '.spc-paper{background:var(--paper,#FBF8EE);color:#1B1A22;border-radius:12px;padding:10px;overflow-x:auto}',
    '.spc-t{border-collapse:separate;border-spacing:4px;margin:0 auto;font:700 14px var(--ui,system-ui,sans-serif);color:#1B1A22}',
    '.spc-t th{padding:2px 6px;color:#2A2638;font-weight:800}',
    '.spc-t th.spc-corner{font:700 11.5px var(--ui,system-ui,sans-serif);color:#4A4560;line-height:1.2}',
    '.spc-cell{width:52px;height:38px;border:1.5px solid #B9B19A;border-radius:8px;background:#FFFFFF;color:#1B1A22;font:700 14px var(--ui,system-ui,sans-serif);cursor:pointer;padding:0}',
    '.spc-cell:hover:not(:disabled),.spc-cell:focus-visible{border-color:#6B33B8;outline:2px solid #6B33B8;outline-offset:0}',
    '.spc-cell[aria-pressed=true]{background:#FFE08A;border:2.5px solid #B86A00}',
    '.spc-cell:disabled{cursor:default}',
    '.spc-btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
    '.spc-read{font-size:15px;margin-top:6px;min-height:3.3em;line-height:1.6;color:var(--ink,#1B1A22)}',
    '.spc-tip{font-size:13px;color:var(--muted,#5A5468);margin-top:2px}'
  ].join('\n');
  function css() { if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return; var s = document.createElement('style'); s.id = 'sk-' + ID; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------------- the sample space: a tree of outcomes ----------------
     stages: [{ name, items: [labels] }] (each stage independent and equally likely), or
     bag: [[label, count]…] with draws and norep (draws without putting back: the branches carry probabilities). */
  function buildTree(cfg) {
    var root = { path: [], kids: [], depth: 0 };
    function grow(node, left) {
      var d = node.depth; if (cfg.bag ? d >= cfg.draws : d >= cfg.stages.length) return;
      var opts = cfg.bag ? cfg.bag.map(function (b, i) { return [b[0], left[i]]; }).filter(function (b) { return b[1] > 0; }) : cfg.stages[d].items.map(function (x) { return [x, 1]; });
      var tot = opts.reduce(function (a, o) { return a + o[1]; }, 0);
      opts.forEach(function (o) {
        var k = { path: node.path.concat([o[0]]), kids: [], depth: d + 1, p: [o[1], tot] };
        node.kids.push(k);
        var nl = left ? left.slice() : null; if (cfg.bag && cfg.norep) nl[cfg.bag.map(function (b) { return b[0]; }).indexOf(o[0])]--;
        grow(k, nl);
      });
    }
    grow(root, cfg.bag ? cfg.bag.map(function (b) { return b[1]; }) : null);
    return root;
  }
  function key(path) { return path.join(','); }

  /* ---------------- the manipulative: a sample-space builder ----------------
     cfg.mode 'tree': { stages | bag, draws, norep, grown (nodes expanded so far, in order; default all), grow (buttons
                        to grow it branch by branch), probs (show branch probabilities), names (stage names for a bag) }
     cfg.mode 'grid': { rows: [labels], cols: [labels], rname, cname, cell: 'pair' | 'sum' }
     Both: pick (click outcomes to highlight them), hl: [keys] (highlighted from the start), still, noRead. */
  function manip(cfg) {
    cfg = cfg || {}; css();
    var NS = 'http://www.w3.org/2000/svg', still = !!cfg.still, noRead = !!cfg.noRead || still, locked = false, mode = cfg.mode || 'tree';
    var pick = !!cfg.pick && !still, st = { hl: (still ? [] : (cfg.hl || [])).slice(), grown: 0 };
    function sv(tag, at, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
    function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
    var node = h('div', 'spc-manip'), read = h('div', 'spc-read'), btns = h('div', 'spc-btns'); read.setAttribute('aria-live', 'polite');
    function toggle(k) { if (locked || !pick) return; var i = st.hl.indexOf(k); if (i >= 0) st.hl.splice(i, 1); else st.hl.push(k); draw(); }

    /* ----- tree ----- */
    var root, order = [], leaves = [], D = 0, LW = 64, svg, TW = 600, TH, X0 = 34, colW, GAP, T0 = 40;
    if (mode === 'tree') {
      root = buildTree(cfg); D = cfg.bag ? cfg.draws : cfg.stages.length; LW = Math.max(64, D * 26 + 14);
      (function walk(n) { if (!n.kids.length) leaves.push(n); n.kids.forEach(walk); })(root);
      var q = [root]; while (q.length) { var n0 = q.shift(); if (n0.kids.length) { order.push(n0); q = q.concat(n0.kids); } }   // the order branches grow in
      GAP = leaves.length > 12 ? 24 : leaves.length > 8 ? 28 : 34; TH = T0 + leaves.length * GAP + 10;
      colW = Math.min(170, (TW - X0 - 60 - LW) / D);
      leaves.forEach(function (l, i) { l.y = T0 + (i + 0.5) * GAP; });
      (function place(n) { n.x = X0 + n.depth * colW; if (n.kids.length) { n.kids.forEach(place); n.y = n.kids.reduce(function (a, k) { return a + k.y; }, 0) / n.kids.length; } })(root);
      st.grown = cfg.grown != null ? Math.min(cfg.grown, order.length) : order.length;
      if (still && st.grown <= 1) {   // On your own shows only the first stage: draw it compactly
        TH = T0 + root.kids.length * 56 + 16; root.kids.forEach(function (k, i) { k.y = T0 + (i + 0.5) * 56; }); root.y = (root.kids[0].y + root.kids[root.kids.length - 1].y) / 2;
      }
      svg = sv('svg', { 'class': 'spc-svg', viewBox: '0 0 ' + TW + ' ' + TH, role: pick ? 'group' : 'img' }); node.appendChild(svg);
    }
    function lbl(path) { return '(' + path.join(', ') + ')'; }
    function drawTree() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var names = cfg.bag ? (cfg.names || ['1st draw', '2nd draw', '3rd draw']) : cfg.stages.map(function (s) { return s.name; });
      for (var d = 0; d < D; d++) svg.appendChild(sv('text', { 'class': 'spc-sh', x: X0 + (d + 1) * colW, y: 20 }, names[d]));
      if (String(names[D - 1]).length <= 9) svg.appendChild(sv('text', { 'class': 'spc-sh', x: X0 + D * colW + 40 + LW / 2, y: 20 }, 'Outcome'));
      var open = order.slice(0, st.grown), shown = 0;
      function isOpen(n) { return open.indexOf(n) >= 0; }
      function on(n) { return st.hl.some(function (k) { return k.indexOf(key(n.path)) === 0 && (k.length === key(n.path).length || k.charAt(key(n.path).length) === ','); }); }
      (function lines(n) {
        if (!isOpen(n)) return;
        n.kids.forEach(function (k) {
          svg.appendChild(sv('line', { 'class': 'spc-br' + (n.depth >= 0 && on(k) ? ' on' : ''), x1: n.x + (n.depth ? 14 : 4), y1: n.y, x2: k.x - 14, y2: k.y }));
          if (cfg.probs && !still) {
            var mx = (n.x + k.x) / 2, my = (n.y + k.y) / 2 - (k.y < n.y ? 8 : k.y > n.y ? -8 : 10);
            svg.appendChild(sv('rect', { 'class': 'spc-pb', x: mx - 11, y: my - 15, width: 22, height: 30, rx: 4 }));
            svg.appendChild(sv('text', { 'class': 'spc-pf', x: mx, y: my - 3 }, String(k.p[0])));
            svg.appendChild(sv('line', { 'class': 'spc-pl', x1: mx - 7, y1: my + 1, x2: mx + 7, y2: my + 1 }));
            svg.appendChild(sv('text', { 'class': 'spc-pf', x: mx, y: my + 13 }, String(k.p[1])));
          }
          lines(k);
        });
      })(root);
      svg.appendChild(sv('circle', { 'class': 'spc-root', cx: root.x, cy: root.y, r: 5 }));
      (function nodes(n) {
        if (!isOpen(n)) return;
        n.kids.forEach(function (k) {
          svg.appendChild(sv('circle', { 'class': 'spc-nd', cx: k.x, cy: k.y, r: 13 }));
          svg.appendChild(sv('text', { 'class': 'spc-nt', x: k.x, y: k.y }, k.path[k.path.length - 1]));
          if (!k.kids.length) {   // a finished outcome
            shown++;
            var kk = key(k.path), hit = st.hl.indexOf(kk) >= 0, wd = LW;
            var r = sv('rect', { 'class': 'spc-lf' + (hit ? ' on' : ''), x: X0 + D * colW + 40, y: k.y - GAP / 2 + 3, width: wd, height: GAP - 6, rx: 7 });
            if (pick && !locked) {
              r.setAttribute('tabindex', '0'); r.setAttribute('role', 'button'); r.setAttribute('aria-pressed', hit ? 'true' : 'false'); r.setAttribute('aria-label', 'Outcome ' + lbl(k.path) + (hit ? ', highlighted' : ''));
              r.addEventListener('click', function () { toggle(kk); refocus(kk); });
              r.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(kk); refocus(kk); } });
            }
            r.dataset.k = kk; svg.appendChild(r);
            svg.appendChild(sv('text', { 'class': 'spc-lt', x: X0 + D * colW + 40 + LW / 2, y: k.y }, lbl(k.path)));
          }
          nodes(k);
        });
      })(root);
      svg.setAttribute('aria-label', 'Tree diagram: ' + names.slice(0, D).join(', then ') + '. ' + shown + ' of ' + leaves.length + ' outcomes drawn.');
      gbs.forEach(function (b) { b.disabled = locked || st.grown >= order.length; });
      if (noRead) { read.innerHTML = ''; return; }
      var done = st.grown >= order.length;
      read.innerHTML = (done ? 'Sample space: <b>' + leaves.length + '</b> outcomes.' : 'Outcomes listed so far: <b>' + shown + '</b>. Keep growing.') + (pick && done ? ' Highlighted: <b>' + st.hl.length + '</b> of ' + leaves.length + '. Click an outcome to highlight it.' : '');
    }
    function refocus(k) { setTimeout(function () { var el = node.querySelector('[data-k="' + k + '"]'); if (el && el.focus) el.focus(); }, 0); }

    /* ----- grid ----- */
    var rows = cfg.rows || [], cols = cfg.cols || [], cells = [];
    if (mode === 'grid') {
      var paper = h('div', 'spc-paper'), tb = h('table', 'spc-t'), hr = h('tr');
      var corner = h('th', 'spc-corner'); corner.innerHTML = (cfg.rname || '1st') + ' ↓<br>' + (cfg.cname || '2nd') + ' →'; hr.appendChild(corner);
      cols.forEach(function (c) { hr.appendChild(h('th', '', String(c))); }); tb.appendChild(hr);
      rows.forEach(function (r) {
        var tr = h('tr'); var th = h('th', '', String(r)); th.setAttribute('scope', 'row'); tr.appendChild(th);
        cols.forEach(function (c) {
          var kk = r + ',' + c, b = h('button', 'spc-cell'); b.type = 'button'; b.dataset.k = kk;
          b.textContent = still ? '' : cfg.cell === 'sum' ? String(+r + +c) : r + ', ' + c;
          b.setAttribute('aria-label', 'Outcome ' + r + ' then ' + c);
          b.onclick = function () { toggle(kk); };
          cells.push(b); var td = h('td'); td.appendChild(b); tr.appendChild(td);
        });
        tb.appendChild(tr);
      });
      paper.appendChild(tb); node.appendChild(paper);
    }
    function drawGrid() {
      cells.forEach(function (b) { var hit = st.hl.indexOf(b.dataset.k) >= 0; b.setAttribute('aria-pressed', hit ? 'true' : 'false'); b.disabled = locked || !pick; });
      if (noRead) { read.innerHTML = ''; return; }
      var N = rows.length * cols.length;
      read.innerHTML = rows.length + ' × ' + cols.length + ' = <b>' + N + '</b> outcomes, one per cell.' + (pick ? ' Highlighted: <b>' + st.hl.length + '</b> of ' + N + '. Click a cell to highlight it.' : '');
    }

    var gbs = [];
    if (mode === 'tree' && cfg.grow && !still) {
      [['🌱 Grow the next branch', function () { if (locked) return; st.grown = Math.min(order.length, st.grown + 1); draw(); }], ['Grow it all', function () { if (locked) return; st.grown = order.length; draw(); }]].forEach(function (x) { var b = h('button', 'btn small', x[0]); b.type = 'button'; b.onclick = x[1]; btns.appendChild(b); gbs.push(b); });
    }
    if (pick) { var cb = h('button', 'btn small', 'Clear highlights'); cb.type = 'button'; cb.onclick = function () { if (locked) return; st.hl = []; draw(); }; btns.appendChild(cb); gbs.push(cb); cb.dataset.clear = 1; }
    if (btns.childNodes.length) node.appendChild(btns);
    node.appendChild(read);
    if (pick && mode === 'tree') node.appendChild(h('div', 'spc-tip', 'Click an outcome, or tab to it and press Enter.'));
    function draw() { if (mode === 'tree') drawTree(); else drawGrid(); gbs.forEach(function (b) { if (b.dataset.clear) b.disabled = locked; }); }
    function set(o) { if (locked) return; if (o.growAll) st.grown = order.length; if (o.hl) st.hl = o.hl.slice(); draw(); }
    draw();
    return {
      node: node,
      get: function () { return { grown: st.grown, complete: mode === 'grid' || st.grown >= order.length, total: mode === 'tree' ? leaves.length : rows.length * cols.length, hl: st.hl.slice().sort() }; },
      set: set,
      lock: function () { locked = true; gbs.forEach(function (b) { b.disabled = true; }); draw(); }
    };
  }
  function sameSet(a, b) { a = a.slice().sort(); b = b.slice().sort(); return a.length === b.length && a.every(function (x, i) { return x === b[i]; }); }

  /* ---------------- the problems ----------------
     level 1 (Emerging): two equally likely stages (coin and spinner, or a spinner twice): count the sample space and
       find a probability by counting outcomes.
     level 2 (Developed): coin and number cube (multiply the probabilities for "and"), or two number cubes (count
       ordered outcomes in the 6 × 6 grid).
     level 3 (Deep, stretch): drawing two counters without replacement, or a three-stage tree. */
  var COL = { R: 'red', B: 'blue', G: 'green', Y: 'yellow' };
  var DIE = [1, 2, 3, 4, 5, 6];
  function space(stages) { var out = [[]]; stages.forEach(function (items) { var nx = []; out.forEach(function (o) { items.forEach(function (x) { nx.push(o.concat([x])); }); }); out = nx; }); return out; }
  function oc(p) { return '(' + p.join(', ') + ')'; }
  function listText(arr) { return arr.length ? arr.map(oc).join(', ') : 'none'; }
  function gen(level, R) {
    var tries = 0;
    if (level === 1) {
      var coin = R.f() < 0.5, k = R.pick([3, 4]), cols = ['R', 'B', 'G', 'Y'].slice(0, k), st1, ev;
      if (coin) {
        st1 = [['H', 'T'], cols];
        ev = R.pick([
          { t: 'heads and red', f: function (o) { return o[0] === 'H' && o[1] === 'R'; } },
          { t: 'tails and blue', f: function (o) { return o[0] === 'T' && o[1] === 'B'; } },
          { t: 'tails and not red', f: function (o) { return o[0] === 'T' && o[1] !== 'R'; } },
          { t: 'heads and not green', f: function (o) { return o[0] === 'H' && o[1] !== 'G'; } }
        ]);
      } else {
        st1 = [cols, cols];
        ev = R.pick([
          { t: 'the same colour both times', f: function (o) { return o[0] === o[1]; } },
          { t: 'red at least once', f: function (o) { return o[0] === 'R' || o[1] === 'R'; } },
          k === 3 ? { t: 'no red at all', f: function (o) { return o[0] !== 'R' && o[1] !== 'R'; } } : { t: 'yellow at least once', f: function (o) { return o[0] === 'Y' || o[1] === 'Y'; } },
          { t: 'blue first, then any other colour', f: function (o) { return o[0] === 'B' && o[1] !== 'B'; } }
        ]);
      }
      var S1 = space(st1), N1 = st1[0].length * st1[1].length, fav = S1.filter(ev.f), F1 = fav.length, non = S1.filter(function (o) { return !ev.f(o); });
      // wrong lists: one that misses an outcome, and one that adds a wrong one
      var miss = fav.length > 1 ? fav.slice(0, -1) : fav.concat([non[1]]), extra = fav.concat([non[0]]);
      var spinTxt = 'a spinner with ' + k + ' equal sections (' + cols.map(function (c) { return COL[c]; }).join(', ') + ')';
      var dev = coin ? 'You flip a coin (H or T) and spin ' + spinTxt + '.' : 'You spin ' + spinTxt + ' twice.';
      var stages1 = coin ? [{ name: 'Coin', items: ['H', 'T'] }, { name: 'Spinner', items: cols }] : [{ name: '1st spin', items: cols }, { name: '2nd spin', items: cols }];
      return {
        q: dev + ' Letters stand for the results (' + cols.map(function (c) { return c + ' = ' + COL[c]; }).join(', ') + '). How many outcomes are in the sample space, and what is ' + Pr(ev.t) + '?',
        fig: { manip: { mode: 'tree', stages: stages1, grown: 1, grow: true, noRead: true } },
        steps: [
          mc(R, { kind: 'decide', key: 'count-how', q: 'How do you count all the outcomes?', hint: 'Grow the tree: every first result gets a full set of second results.', why: 'Counting principle: multiply the number of results at each stage.' },
            [['Multiply: ' + st1[0].length + ' × ' + st1[1].length, null], ['Add: ' + st1[0].length + ' + ' + st1[1].length, 'Adding counts the branches of one stage at a time. Each first result pairs with every second result, so multiply.'], ['Just ' + k + ': one per colour', 'Each colour can come with each result of the other stage.']]),
          { kind: 'do', type: 'num', final: 1, lab: 'Outcomes in the sample space:', raw: true, q: 'Number of outcomes = ' + st1[0].length + ' × ' + st1[1].length + ' = ?', ans: [N1], hint: 'Multiply the two numbers.',
            trap: { v: [st1[0].length + st1[1].length], say: 'That adds them. Each of the ' + st1[0].length + ' first results has ' + st1[1].length + ' branches.' }, why: eq(st1[0].length + ' × ' + st1[1].length + ' = ' + N1) + 'There are ' + N1 + ' equally likely outcomes.' },
          mc(R, { kind: 'decide', key: 'event-list', q: 'Which outcomes are in the event "' + ev.t + '"?', hint: 'Go through the outcomes one by one. Check both parts of each.', why: 'In the event: ' + listText(fav) + '. That is ' + F1 + ' outcome' + (F1 === 1 ? '' : 's') + '.' },
            [[listText(fav), null], [listText(miss), fav.length > 1 ? 'That list misses an outcome. Check every branch of the tree.' : 'One of those is not in the event. Check both parts.'], [listText(extra), 'One of those is not in the event. Check both parts of each outcome.']]),
          { kind: 'do', type: 'num', final: 1, lab: Pr(ev.t) + ' =', raw: true, q: Pr(ev.t) + ' = ' + fr('outcomes in the event', 'all outcomes') + ' = ' + fr(F1, N1) + ' = ? ' + askFmt(F1, N1), ans: [F1 / N1], show: frl(F1, N1), hint: 'Outcomes in the event over all ' + N1 + ' outcomes.',
            trap: [{ v: [F1], say: 'That is a count. Divide by all ' + N1 + ' outcomes.' }, { v: [F1 / (st1[0].length + st1[1].length)].filter(function (x) { return x !== F1 / N1; }), say: 'The bottom is the number of outcomes, ' + N1 + ', not ' + st1[0].length + ' + ' + st1[1].length + '.' }],
            why: eq(Pr(ev.t) + ' = ' + frs(F1, N1)) }
        ],
        verify: function () {   // count again by a nested loop over both stages
          var c = 0, t = 0; st1[0].forEach(function (a) { st1[1].forEach(function (b) { t++; if (ev.f([a, b])) c++; }); });
          return t === N1 && c === F1 && F1 > 0 && F1 < N1 && listText(fav) !== listText(miss) && listText(fav) !== listText(extra) && listText(miss) !== listText(extra);
        }
      };
    }
    if (level === 2) {
      if (R.f() < 0.5) {   // coin and number cube: multiply for "and"
        var e2 = R.pick([
          { t: 'heads and an even number', c: 'H', g: [2, 4, 6], gt: 'an even number' }, { t: 'tails and a number greater than 4', c: 'T', g: [5, 6], gt: 'a number greater than 4' },
          { t: 'heads and a 6', c: 'H', g: [6], gt: 'a 6' }, { t: 'tails and a number less than 3', c: 'T', g: [1, 2], gt: 'a number less than 3' },
          { t: 'heads and an odd number', c: 'H', g: [1, 3, 5], gt: 'an odd number' }, { t: 'tails and a multiple of 3', c: 'T', g: [3, 6], gt: 'a multiple of 3' },
          { t: 'heads and a number greater than 1', c: 'H', g: [2, 3, 4, 5, 6], gt: 'a number greater than 1' }
        ]);
        var cName = e2.c === 'H' ? 'heads' : 'tails', g = e2.g.length, F2 = g, N2 = 12, pc = 1 / 2, pd = g / 6;
        return {
          q: 'Flip a coin (H or T) and roll a number cube (1 to 6). How many outcomes are in the sample space, and what is ' + Pr(e2.t) + '?',
          fig: { manip: { mode: 'tree', stages: [{ name: 'Coin', items: ['H', 'T'] }, { name: 'Number cube', items: DIE }], grown: 1, grow: true, noRead: true } },
          steps: [
            mc(R, { kind: 'decide', key: 'count-how', q: 'How do you count all the outcomes?', hint: 'Each side of the coin goes with each of the 6 numbers.', why: 'Counting principle: 2 × 6.' },
              [['Multiply: 2 × 6', null], ['Add: 2 + 6', 'Each coin result pairs with all 6 numbers, so multiply.'], ['Just 6: one per number', 'Each number can come with heads or with tails.']]),
            { kind: 'do', type: 'num', final: 1, lab: 'Outcomes in the sample space:', raw: true, q: '2 × 6 = ?', ans: [N2], hint: 'Two coin results, six numbers each.', trap: { v: [8], say: 'That adds them. Multiply: each coin result has 6 branches.' }, why: eq('2 × 6 = 12') + 'Twelve equally likely outcomes: (H, 1) to (T, 6).' },
            mc(R, { kind: 'decide', key: 'and-rule', q: 'The coin does not affect the number cube. How can you find ' + Pr(e2.t) + ' without listing?', hint: '"And" for independent stages: what do you do with the two probabilities?', why: '<div class="eqbox">' + Pr(v('A') + ' and ' + v('B')) + ' = ' + Pr(v('A')) + ' × ' + Pr(v('B')) + '</div>' },
              [['Multiply ' + Pr(cName) + ' × ' + Pr(e2.gt), null], ['Add ' + Pr(cName) + ' + ' + Pr(e2.gt), 'Adding is the trap: "and" must be less likely than each part alone. Multiply.'], ['Use the smaller of the two probabilities', 'Both parts must happen, which is less likely than either one: multiply.']]),
            { kind: 'do', type: 'num', q: Pr(e2.gt) + ' = ? ' + askFmt(g, 6), ans: [pd], show: frl(g, 6), hint: 'How many of the 6 numbers work?', trap: { v: [g], say: 'That is a count. Put it over 6.' }, why: eq(Pr(e2.gt) + ' = ' + frs(g, 6)) + 'And ' + Pr(cName) + ' = ' + fr(1, 2) + '.' },
            { kind: 'do', type: 'num', final: 1, lab: Pr(e2.t) + ' =', raw: true, q: Pr(e2.t) + ' = ' + fr(1, 2) + ' × ' + frl(g, 6) + ' = ? ' + askFmt(F2, N2), ans: [F2 / N2], show: frl(F2, N2), hint: 'Multiply the tops and multiply the bottoms. Check: count the outcomes in the tree.',
              trap: [{ v: [pc + pd], say: 'That adds the probabilities. For "and", multiply them.' }, { v: [F2], say: 'That is a count. Divide by all 12 outcomes.' }],
              why: eq(Pr(e2.t) + ' = ' + fr(1, 2) + ' × ' + frl(g, 6)) + eq(Pr(e2.t) + ' = ' + frs(F2, N2)) + 'Check by counting: ' + listText(e2.g.map(function (x) { return [e2.c, x]; })) + ', ' + F2 + ' of 12 ✓' }
          ],
          verify: function () { var S = space([['H', 'T'], DIE]), c = S.filter(function (o) { return o[0] === e2.c && e2.g.indexOf(o[1]) >= 0; }).length; return S.length === N2 && c === F2 && Math.abs(pc * pd - F2 / N2) < 1e-12; }
        };
      }
      // two number cubes: the 6 × 6 grid, in order
      var sum = R.i(4, 10), ev2 = R.pick([
        { t: 'the sum is ' + sum, f: function (a, b) { return a + b === sum; } },
        { t: 'the sum is ' + (14 - sum), f: function (a, b) { return a + b === 14 - sum; } },
        { t: 'doubles (both the same)', f: function (a, b) { return a === b; } },
        { t: 'the sum is greater than 9', f: function (a, b) { return a + b > 9; } },
        { t: 'both numbers are even', f: function (a, b) { return a % 2 === 0 && b % 2 === 0; } },
        { t: 'the sum is less than 5', f: function (a, b) { return a + b < 5; } },
        { t: 'the product is 12', f: function (a, b) { return a * b === 12; } },
        { t: 'the red number is greater than the blue number', f: function (a, b) { return a > b; } }
      ]);
      var S2 = space([DIE, DIE]), fav2 = S2.filter(function (o) { return ev2.f(o[0], o[1]); }), F3 = fav2.length;
      var unord = fav2.filter(function (o) { return o[0] <= o[1]; }).length;   // the count if order is ignored
      return {
        q: 'Roll two number cubes, a red one and a blue one. How many outcomes are in the sample space, and what is ' + Pr(ev2.t) + '?',
        fig: { manip: { mode: 'grid', rows: DIE, cols: DIE, rname: 'Red', cname: 'Blue', cell: 'pair', pick: true, noRead: true } },
        steps: [
          mc(R, { kind: 'decide', key: 'count-how', q: 'How do you count all the outcomes?', hint: 'Each red number goes with each blue number: one cell of the grid each.', why: 'Counting principle: 6 × 6, one cell per outcome.' },
            [['Multiply: 6 × 6', null], ['Add: 6 + 6', 'Each red number pairs with all 6 blue numbers, so multiply.'], ['Count the possible sums, 2 to 12', 'The sums are not equally likely. The outcomes are the 36 ordered pairs.']]),
          { kind: 'do', type: 'num', final: 1, lab: 'Outcomes in the sample space:', raw: true, q: '6 × 6 = ?', ans: [36], hint: 'Six rows of six cells.', trap: [{ v: [12], say: 'That adds them. The grid has 6 rows of 6.' }, { v: [11], say: 'There are 11 possible sums, but they are not equally likely. Count the 36 ordered pairs.' }], why: eq('6 × 6 = 36') },
          mc(R, { kind: 'decide', key: 'order-counts', q: 'How do you find every outcome where ' + ev2.t + '?', hint: 'Highlight cells in the grid. Is (2, 5) the same cell as (5, 2)?', why: 'Check every cell. Order matters: (red, blue) = (2, 5) and (5, 2) are different outcomes.' },
            [['Check every cell of the grid, counting (2, 5) and (5, 2) separately', null], ['List each pair of numbers once, ignoring order', 'That misses outcomes: red 2 with blue 5 is a different cell from red 5 with blue 2.'], ['Add ' + fr(1, 6) + ' + ' + fr(1, 6), 'That adds probabilities. Count the cells instead.']]),
          { kind: 'do', type: 'num', lab: 'Outcomes in the event:', raw: true, q: 'How many cells are in the event?', ans: [F3], hint: 'Highlight them in the grid and count. Remember both orders.',
            trap: unord !== F3 ? { v: [unord], say: 'That counts each pair once. Reversed pairs like (2, 5) and (5, 2) are different cells.' } : undefined, why: 'In the event: ' + listText(fav2) + '. That is ' + F3 + '.' },
          { kind: 'do', type: 'num', final: 1, lab: Pr(ev2.t) + ' =', raw: true, q: Pr(ev2.t) + ' = ' + fr(F3, 36) + ' = ? ' + askFmt(F3, 36), ans: [F3 / 36], show: frl(F3, 36), hint: 'Cells in the event over all 36 cells.',
            trap: [{ v: [unord / 36].filter(function (x) { return x !== F3 / 36; }), say: 'You missed the reversed pairs. Count both orders.' }, { v: [F3 / 11], say: 'Divide by the 36 equally likely outcomes, not the 11 sums.' }, { v: [F3], say: 'That is a count. Put it over 36.' }],
            why: eq(Pr(ev2.t) + ' = ' + frs(F3, 36)) }
        ],
        verify: function () { var c = 0; for (var a = 1; a <= 6; a++) for (var b = 1; b <= 6; b++) if (ev2.f(a, b)) c++; return c === F3 && F3 > 0 && F3 < 36; }
      };
    }
    // level 3
    if (R.f() < 0.55) {   // two draws without replacement
      var r, b3, n3; do { r = R.i(2, 6); b3 = R.i(2, 5); n3 = r + b3; tries++; } while ((n3 > 9 || r === b3) && tries < 100);
      var kind = R.pick(['RR', 'BB', 'RB']), c1 = kind === 'BB' ? b3 : r, nm = kind === 'BB' ? 'blue' : 'red';
      var bag = [['R', r], ['B', b3]], fig3 = { manip: { mode: 'tree', bag: bag, draws: 2, norep: true, names: ['1st draw', '2nd draw'], grown: 1, grow: true, noRead: true } };
      var qbag = 'A bag holds <b>' + r + ' red</b> (R) and <b>' + b3 + ' blue</b> (B) counters. You draw one counter, do <b>not</b> put it back, then draw a second. ';
      var withRep = kind === 'RB' ? 2 * r * b3 / (n3 * n3) : c1 * c1 / (n3 * n3);
      if (kind !== 'RB') {
        var ans3 = c1 * (c1 - 1) / (n3 * (n3 - 1)), tag = nm + ', ' + nm;
        return {
          q: qbag + 'Find ' + Pr('both ' + nm) + '.',
          fig: fig3,
          steps: [
            mc(R, { kind: 'decide', key: 'norep', q: 'The first counter is not put back. What changes for the second draw?', hint: 'After you take out a ' + nm + ' counter, how many counters are left? How many ' + nm + '?', why: 'One fewer counter in the bag, and one fewer ' + nm + ': ' + (n3 - 1) + ' counters, ' + (c1 - 1) + ' ' + nm + '.' },
              [['There is one fewer counter, and one fewer ' + nm, null], ['Nothing: the chances stay the same', 'That would be true only if you put the counter back. Here it stays out.'], ['There is one fewer counter, but the same number of ' + nm, 'The counter you took out was ' + nm + ', so there is one fewer ' + nm + ' too.']]),
            { kind: 'do', type: 'num', q: Pr('1st is ' + nm) + ' = ? ' + askFmt(c1, n3), ans: [c1 / n3], show: frl(c1, n3), hint: nm.charAt(0).toUpperCase() + nm.slice(1) + ' counters over all ' + n3 + ' counters.', trap: { v: [c1 / (n3 - c1)], say: 'Divide by all ' + n3 + ' counters, not by the other colour.' }, why: eq(Pr('1st ' + nm) + ' = ' + frs(c1, n3)) },
            { kind: 'do', type: 'num', q: 'If the 1st was ' + nm + ', ' + Pr('2nd is ' + nm) + ' = ? ' + askFmt(c1 - 1, n3 - 1), ans: [(c1 - 1) / (n3 - 1)], show: frl(c1 - 1, n3 - 1), hint: 'Now there are ' + (n3 - 1) + ' counters left. How many are ' + nm + '?',
              trap: { v: [c1 / n3], say: 'That treats it as if the counter went back. Only ' + (c1 - 1) + ' ' + nm + ' of ' + (n3 - 1) + ' are left.' }, why: eq(Pr('2nd ' + nm) + ' = ' + frs(c1 - 1, n3 - 1)) + 'One ' + nm + ' counter is already out.' },
            mc(R, { kind: 'decide', key: 'and-mult', q: 'How do you combine the two draws?', hint: 'Both draws must be ' + nm + ': "and".', why: 'Multiply along the branches of the tree: ' + Pr('1st') + ' × ' + Pr('2nd, given the 1st') + '.' },
              [['Multiply the two probabilities', null], ['Add the two probabilities', 'Adding gives a chance bigger than either draw. "And" multiplies.'], ['Use only the first probability', 'Both draws must be ' + nm + '.']]),
            { kind: 'do', type: 'num', final: 1, lab: Pr('both ' + nm) + ' =', raw: true, q: Pr('both ' + nm) + ' = ' + fr(c1, n3) + ' × ' + fr(c1 - 1, n3 - 1) + ' = ? ' + askFmt(c1 * (c1 - 1), n3 * (n3 - 1)), ans: [ans3], show: frl(c1 * (c1 - 1), n3 * (n3 - 1)), hint: 'Multiply the tops, multiply the bottoms, then simplify.',
              trap: [{ v: [withRep], say: 'That is with replacement (' + fr(c1, n3) + ' × ' + fr(c1, n3) + '). Without replacement the second draw is ' + fr(c1 - 1, n3 - 1) + '.' }, { v: [c1 / n3 + (c1 - 1) / (n3 - 1)], say: 'For "and", multiply, don\'t add.' }],
              why: eq(Pr(tag) + ' = ' + fr(c1, n3) + ' × ' + fr(c1 - 1, n3 - 1)) + eq(Pr(tag) + ' = ' + frs(c1 * (c1 - 1), n3 * (n3 - 1))) }
          ],
          verify: function () {   // list every ordered pair of different counters and count
            var bagL = [], i, j, t = 0, c = 0; for (i = 0; i < r; i++) bagL.push('R'); for (i = 0; i < b3; i++) bagL.push('B');
            for (i = 0; i < n3; i++) for (j = 0; j < n3; j++) if (i !== j) { t++; if (bagL[i] === nm.charAt(0).toUpperCase() && bagL[j] === bagL[i]) c++; }
            return Math.abs(c / t - ans3) < 1e-12 && Math.abs(ans3 - withRep) > 1e-9;
          }
        };
      }
      var pRB = r * b3 / (n3 * (n3 - 1)), ansM = 2 * pRB;
      return {
        q: qbag + 'Find ' + Pr('one red and one blue') + ', in either order.',
        fig: fig3,
        steps: [
          mc(R, { kind: 'decide', key: 'mixed-ways', q: 'In what ways can you get one red and one blue?', hint: 'Look at the tree: which paths have one of each colour?', why: 'Two paths: (R, B) and (B, R). Each is a different outcome.' },
            [['Two ways: red then blue, or blue then red', null], ['Only one way: red then blue', 'Blue first, then red, also gives one of each. Don\'t miss that path.'], ['Three ways: (R, B), (B, R) and (R, R)', '(R, R) has no blue.']]),
          { kind: 'do', type: 'num', q: Pr('R, B') + ' = ' + fr(r, n3) + ' × ' + fr(b3, n3 - 1) + ' = ? ' + askFmt(r * b3, n3 * (n3 - 1)), ans: [pRB], show: frl(r * b3, n3 * (n3 - 1)), hint: 'After a red is taken, ' + (n3 - 1) + ' counters are left and all ' + b3 + ' blue are still there.',
            trap: { v: [r * b3 / (n3 * n3)], say: 'Without replacement the second draw is out of ' + (n3 - 1) + ', not ' + n3 + '.' }, why: eq(Pr('R, B') + ' = ' + fr(r, n3) + ' × ' + fr(b3, n3 - 1) + ' = ' + frs(r * b3, n3 * (n3 - 1))) },
          { kind: 'do', type: 'num', q: Pr('B, R') + ' = ' + fr(b3, n3) + ' × ' + fr(r, n3 - 1) + ' = ? ' + askFmt(r * b3, n3 * (n3 - 1)), ans: [pRB], show: frl(r * b3, n3 * (n3 - 1)), hint: 'Multiply along the blue-then-red path.', why: eq(Pr('B, R') + ' = ' + fr(b3, n3) + ' × ' + fr(r, n3 - 1) + ' = ' + frs(r * b3, n3 * (n3 - 1))) + 'The same as ' + Pr('R, B') + '.' },
          mc(R, { kind: 'decide', key: 'or-paths', q: 'How do you combine the two paths?', hint: 'Either path gives one of each: "or" for paths that can\'t both happen.', why: 'Add the probabilities of the separate paths.' },
            [['Add the two path probabilities', null], ['Multiply the two path probabilities', 'Multiply along a path ("and"). Different paths ("or") add.'], ['Use just one of them', 'That misses the other order.']]),
          { kind: 'do', type: 'num', final: 1, lab: Pr('one of each') + ' =', raw: true, q: Pr('one of each') + ' = ' + frl(r * b3, n3 * (n3 - 1)) + ' + ' + frl(r * b3, n3 * (n3 - 1)) + ' = ? ' + askFmt(2 * r * b3, n3 * (n3 - 1)), ans: [ansM], show: frl(2 * r * b3, n3 * (n3 - 1)), hint: 'Double one path.',
            trap: [{ v: [pRB], say: 'That is only red-then-blue. Add the blue-then-red path too.' }, { v: [withRep], say: 'That is with replacement. The second draw is out of ' + (n3 - 1) + '.' }],
            why: eq(Pr('one of each') + ' = ' + frl(r * b3, n3 * (n3 - 1)) + ' + ' + frl(r * b3, n3 * (n3 - 1))) + eq(Pr('one of each') + ' = ' + frs(2 * r * b3, n3 * (n3 - 1))) }
        ],
        verify: function () {
          var bagL = [], i, j, t = 0, c = 0; for (i = 0; i < r; i++) bagL.push('R'); for (i = 0; i < b3; i++) bagL.push('B');
          for (i = 0; i < n3; i++) for (j = 0; j < n3; j++) if (i !== j) { t++; if (bagL[i] !== bagL[j]) c++; }
          return Math.abs(c / t - ansM) < 1e-12 && Math.abs(ansM - pRB) > 1e-9 && Math.abs(ansM - withRep) > 1e-9;
        }
      };
    }
    // a three-stage tree
    var ctx = R.pick([
      { d: 'You flip a coin three times.', it: ['H', 'T'], a: 'H', an: 'heads', bn: 'tails', names: ['1st flip', '2nd flip', '3rd flip'], leg: 'H = heads, T = tails', one: 'heads', bone: 'tails' },
      { d: 'A family has three children. Each child is equally likely to be a girl or a boy.', it: ['G', 'B'], a: 'G', an: 'girls', bn: 'boys', names: ['1st child', '2nd child', '3rd child'], leg: 'G = girl, B = boy', one: 'girl', bone: 'boy' },
      { d: 'You guess the answers to three true-or-false questions.', it: ['T', 'F'], a: 'T', an: '"true" guesses', bn: '"false" guesses', names: ['Question 1', 'Question 2', 'Question 3'], leg: 'T = true, F = false', one: '"true" guess', bone: '"false" guess' }
    ]);
    var cnt = function (o) { return o.filter(function (x) { return x === ctx.a; }).length; };
    var e3 = R.pick([
      { t: 'exactly two ' + ctx.an, f: function (o) { return cnt(o) === 2; } },
      { t: 'exactly one ' + ctx.one, f: function (o) { return cnt(o) === 1; } },
      { t: 'at least two ' + ctx.an, f: function (o) { return cnt(o) >= 2; } },
      { t: 'at least one ' + ctx.bone, f: function (o) { return cnt(o) < 3; } },
      { t: 'all three the same', f: function (o) { return cnt(o) === 0 || cnt(o) === 3; } }
    ]);
    var S3 = space([ctx.it, ctx.it, ctx.it]), fav3 = S3.filter(e3.f), F4 = fav3.length;
    return {
      q: ctx.d + ' (' + ctx.leg + '.) How many outcomes are in the sample space, and what is ' + Pr(e3.t) + '?',
      fig: { manip: { mode: 'tree', stages: ctx.names.map(function (nm3) { return { name: nm3, items: ctx.it }; }), grown: 1, grow: true, pick: true, noRead: true } },
      steps: [
        mc(R, { kind: 'decide', key: 'count-how', q: 'How do you count all the outcomes for three stages?', hint: 'Each stage doubles the number of branches.', why: 'Counting principle: 2 × 2 × 2.' },
          [['Multiply: 2 × 2 × 2', null], ['Add: 2 + 2 + 2', 'Each branch splits in two at every stage, so multiply.'], ['Count the possible numbers of ' + ctx.an + ': 0, 1, 2 or 3', 'Those four results are not equally likely. The outcomes are the ordered strings, like (' + ctx.it.join(', ') + ', ' + ctx.it[0] + ').']]),
        { kind: 'do', type: 'num', final: 1, lab: 'Outcomes in the sample space:', raw: true, q: '2 × 2 × 2 = ?', ans: [8], hint: 'Grow the whole tree and count the ends.', trap: [{ v: [6], say: 'That adds. Multiply: 2 × 2 × 2.' }, { v: [4], say: '0, 1, 2 or 3 is not the sample space: list the 8 ordered outcomes.' }], why: eq('2 × 2 × 2 = 8') },
        mc(R, { kind: 'decide', key: 'three-list', q: 'How do you find the outcomes in the event "' + e3.t + '"?', hint: 'Grow the tree, then highlight the matching ends.', why: 'Go through all 8 ends of the tree and check each one.' },
          [['Check every one of the 8 outcomes in the tree', null], ['Write one example and count it once', 'Order makes different outcomes: (' + ctx.it[0] + ', ' + ctx.it[0] + ', ' + ctx.it[1] + ') and (' + ctx.it[1] + ', ' + ctx.it[0] + ', ' + ctx.it[0] + ') are both outcomes.'], ['Add the probabilities of the three stages', 'Count the outcomes instead.']]),
        { kind: 'do', type: 'num', lab: 'Outcomes in the event:', raw: true, q: 'How many of the 8 outcomes are in the event?', ans: [F4], hint: 'Highlight them in the tree. Look for every order.',
          trap: F4 > 1 ? { v: [1, F4 - 1].filter(function (x) { return x !== F4 && x > 0; }), say: 'Some orders are missing. Check all 8 ends of the tree.' } : undefined, why: 'In the event: ' + listText(fav3) + '. That is ' + F4 + '.' },
        { kind: 'do', type: 'num', final: 1, lab: Pr(e3.t) + ' =', raw: true, q: Pr(e3.t) + ' = ' + fr(F4, 8) + ' = ? ' + askFmt(F4, 8), ans: [F4 / 8], show: frl(F4, 8), hint: 'Outcomes in the event over all 8.',
          trap: [{ v: [F4 / 4], say: 'Divide by the 8 equally likely outcomes, not by 4.' }, { v: [F4], say: 'That is a count. Put it over 8.' }], why: eq(Pr(e3.t) + ' = ' + frs(F4, 8)) }
      ],
      verify: function () { var c = 0, t = 0; ctx.it.forEach(function (a) { ctx.it.forEach(function (b) { ctx.it.forEach(function (d) { t++; if (e3.f([a, b, d])) c++; }); }); }); return t === 8 && c === F4 && F4 > 0 && F4 < 8; }
    };
  }

  var SUM7 = ['1,6', '2,5', '3,4', '4,3', '5,2', '6,1'];
  SK[ID] = {
    id: ID, area: 'SP', name: 'Compound events', full: 'Compound events and sample spaces',
    manip: manip, gen: gen,
    hook: {
      q: 'You flip a coin and spin a spinner with three equal sections: red, blue and green. Which is more likely: <b>heads and red</b>, or just <b>red</b>?',
      fig: { manip: { mode: 'tree', stages: [{ name: 'Coin', items: ['H', 'T'] }, { name: 'Spinner', items: ['R', 'B', 'G'] }], noRead: true } },
      choices: ['Heads and red', 'Just red', 'They are equally likely'], ans: 1,
      after: 'Just red: 2 of the 6 outcomes, (H, R) and (T, R). Heads and red is only 1 of the 6. Needing <b>two</b> things to happen makes an event less likely. A list of every outcome, the <b>sample space</b>, shows you exactly how likely.'
    },
    notes: [
      { text: 'A <b>compound event</b> combines two or more stages, like flipping a coin and then spinning a spinner. Press <b>🌱 Grow the next branch</b> until the tree lists every outcome.',
        manip: { mode: 'tree', stages: [{ name: 'Coin', items: ['H', 'T'] }, { name: 'Spinner', items: ['R', 'B', 'G'] }], grown: 0, grow: true },
        blank: { type: 'manip', check: function (s) { return s.complete; }, ans: 'the whole tree', fill: function (m) { m.set({ growAll: true }); }, no: 'Keep growing: every coin result needs a branch for red, blue and green.' },
        keep: 'A <b>tree diagram</b> lists the <b>sample space</b>: every outcome, one path each.' },
      { text: 'Count the outcomes at the end of your tree. Each of the 2 coin results has 3 spinner branches.',
        blank: { type: 'type', text: '2 × 3 = {{0}} outcomes', ans: [6], no: 'Two coin results, three colours each: 2 × 3 = 6.' },
        keep: '<b>Counting principle</b>: multiply the results at each stage. 2 × 3 = {{0}} outcomes.' },
      { text: 'All 6 outcomes are equally likely, and only one of them is (H, R).',
        blank: { type: 'type', text: Pr('heads and red') + ' = {{0}} out of 6', ans: [1], no: 'Only the path H then R.' },
        keep: Pr('heads and red') + ' = ' + fr(1, 6) + ': outcomes in the event over all outcomes.' },
      { text: 'There is a shortcut for stages that don\'t affect each other: multiply their probabilities.',
        blank: { type: 'type', text: Pr('heads') + ' × ' + Pr('red') + ' = ' + fr(1, 2) + ' × ' + fr(1, 3) + ' = 1 out of {{0}}', ans: [6], no: '2 × 3 = 6 on the bottom, matching the 6 outcomes.' },
        keep: '<div class="eqbox">' + Pr(v('A') + ' and ' + v('B')) + ' = ' + Pr(v('A')) + ' × ' + Pr(v('B')) + '</div>' },
      { text: 'Kai says ' + Pr('heads and red') + ' = ' + fr(1, 2) + ' + ' + fr(1, 3) + ' = ' + fr(5, 6) + '. Spot the mistake.',
        blank: { type: 'choose', choices: ['No mistake: "and" means add', 'For "and", multiply: ' + fr(1, 2) + ' × ' + fr(1, 3) + ' = ' + fr(1, 6) + '. Only 1 of the 6 outcomes is (H, R).', 'He should subtract'], ans: 1, no: fr(5, 6) + ' would make heads-and-red very likely, but it is just one path in the tree.' },
        keep: 'Trap: don\'t <b>add</b> for "and". Multiply, or count the outcomes.' },
      { text: 'For two number cubes, a grid shows all 6 × 6 = 36 outcomes, one per cell (red, blue). Click every cell where the sum is 7.',
        manip: { mode: 'grid', rows: DIE, cols: DIE, rname: 'Red', cname: 'Blue', cell: 'pair', pick: true },
        blank: { type: 'manip', check: function (s) { return sameSet(s.hl, SUM7); }, ans: 'the 6 cells with sum 7', fill: function (m) { m.set({ hl: SUM7 }); }, no: 'Highlight exactly the cells that add to 7: (1, 6), (2, 5), (3, 4), (4, 3), (5, 2) and (6, 1).' },
        keep: 'A grid lists two-stage outcomes. Sum of 7: 6 cells of 36, so ' + Pr('sum 7') + ' = ' + fr(6, 36) + ' = ' + fr(1, 6) + '.' },
      { text: 'True or false: (3, 4) and (4, 3) are the same outcome, so there are only 3 ways to roll a sum of 7.',
        blank: { type: 'choose', choices: ['True', 'False: red 3 with blue 4 is a different cell from red 4 with blue 3, so there are 6 ways'], ans: 1, no: 'Look at the grid: (3, 4) and (4, 3) are two different cells.' },
        keep: 'Trap: don\'t miss outcomes. Order matters: (3, 4) ≠ (4, 3).' },
      { text: 'A bag has 3 red and 2 blue counters. You draw one and do <b>not</b> put it back: the tree shows the chances on each branch, and the second draw has one counter fewer.',
        manip: { mode: 'tree', bag: [['R', 3], ['B', 2]], draws: 2, norep: true, probs: true },
        blank: { type: 'type', text: Pr('red, red') + ' = ' + fr(3, 5) + ' × ' + fr(2, 4) + ' = {{0}} out of 20', ans: [6], no: 'Multiply the tops (3 × 2 = 6) and the bottoms (5 × 4 = 20). After one red is out, only 2 of the 4 counters left are red.' },
        keep: '<b>Without replacement</b>: ' + Pr('red, red') + ' = ' + fr(3, 5) + ' × ' + fr(2, 4) + ' = ' + fr(6, 20) + '. The second draw changes.' }
    ],
    example: {
      q: 'Spin a spinner with four equal sections (1, 2, 3 and 4) twice. How many outcomes are there, and what is ' + Pr('the sum is 5') + '?',
      fig: { manip: { mode: 'grid', rows: [1, 2, 3, 4], cols: [1, 2, 3, 4], rname: '1st', cname: '2nd', cell: 'pair', noRead: true } },
      steps: [
        { type: 'mc', q: 'How do you count the outcomes?', choices: ['4 × 4', '4 + 4', 'Count the sums 2 to 8'], ans: 0 },
        { type: 'num', q: '4 × 4 = ? outcomes', ans: [16] },
        { type: 'num', q: 'How many cells add to 5?', ans: [4] },
        { type: 'num', q: Pr('sum is 5') + ' = ' + fr(4, 16) + ' = ?', ans: [0.25] },
        { type: 'mc', q: 'Liam listed only (1, 4) and (2, 3). What did he miss?', choices: ['The reversed orders, (4, 1) and (3, 2)', 'Nothing: that is all of them', 'The outcome (5, 0)'], ans: 0 }
      ],
      whys: ['Counting principle: each first spin goes with each second spin.', '', '(1, 4), (2, 3), (3, 2) and (4, 1).', '', 'Order matters: (1, 4) and (4, 1) are different cells. Missing them would give ' + fr(2, 16) + ' instead of ' + fr(4, 16) + '.']
    },
    summaryTitle: 'Compound events'
  };
  (function () { var w = SK[ID].example.whys; w[1] = eq('4 × 4 = 16'); w[3] = eq(Pr('sum 5') + ' = ' + fr(4, 16) + ' = ' + fr(1, 4)) + 'That is 0.25.'; })();
})();
