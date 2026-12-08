/* Skill: Absolute value and ordering rational numbers (ns-absval).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a number-line manipulative (drag a point;
   an arrow from 0 shows its distance, which is the absolute value, and points can be plotted to order them), guided
   practice in decide / do steps, then On your own. Problems are generated fresh each time; every answer is computed and
   then checked a second, independent way (orders are checked pair by pair, distances by subtracting positions). */
(function () {
  'use strict';
  var ID = 'ns-absval', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  function eq(h) { return E() && E().eq ? E().eq(h) : '<div class="eqln">' + h + '</div>'; }
  function fr(a, b) { return '<span class="frac"><span>' + a + '</span><span>' + b + '</span></span>'; }
  function r6(x) { return Math.round(x * 1e6) / 1e6; }
  function nf(x) { x = r6(x); return (x < 0 ? '−' : '') + String(Math.abs(x)); }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function shuffle(a, R) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mc(R, opts, extra) {
    var idx = shuffle(opts.map(function (_, i) { return i; }), R), o = { type: 'mc', choices: idx.map(function (k) { return opts[k][0]; }), ans: idx.indexOf(0), trap: [] };
    idx.forEach(function (k, i) { if (opts[k][1]) o.trap.push({ choice: i, say: opts[k][1] }); });
    for (var key in extra) o[key] = extra[key];
    return o;
  }
  function money(x) { return x < 0 ? '−$' + (-x) : '$' + x; }

  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return;
    var s = document.createElement('style'); s.id = 'sk-' + ID;
    s.textContent = [
      '.av-manip{margin:10px 0;max-width:660px}',
      '.av-svg{width:100%;height:auto;display:block;background:var(--paper,#F7F3E3);border-radius:12px;touch-action:none}',
      '.av-ax{stroke:#1B1A22;stroke-width:2.5}.av-arr{fill:#1B1A22}',
      '.av-tk{stroke:#1B1A22;stroke-width:1.3}.av-tk.big{stroke-width:2.4}.av-tk.half{stroke:#7A7364;stroke-width:1}',
      '.av-tl{font:600 13px var(--mono,monospace);fill:#2A2638}',
      '.av-zero{font-weight:800}',
      '.av-dist{stroke:#2A62B8;stroke-width:3}.av-dh{fill:#2A62B8}',
      '.av-dl{font:800 15px var(--ui,sans-serif);fill:#1F4E96;paint-order:stroke;stroke:#F7F3E3;stroke-width:4px}',
      '.av-twin{fill:none;stroke:#6B47C7;stroke-width:2.5;stroke-dasharray:4 3}.av-twd{stroke:#6B47C7;stroke-width:2.5;stroke-dasharray:6 4}',
      '.av-pt{fill:#1B1A22}.av-pl{font:700 15px var(--ui,sans-serif);fill:#1B1A22;paint-order:stroke;stroke:#F7F3E3;stroke-width:4px}',
      '.av-lead{stroke:#8B8470;stroke-width:1}',
      '.av-t{font:700 15px "STIX Two Text",serif;fill:#1B1A22}.av-fb{stroke:#1B1A22;stroke-width:1.4}',
      '.av-h{fill:#FFC94A;stroke:#1B1A22;stroke-width:2;cursor:grab}.av-h:focus{outline:none;stroke:#B3261E;stroke-width:4}',
      '.av-read{font-size:15px;margin-top:6px;min-height:1.6em;line-height:1.7}',
      '.av-tip{font-size:13px;color:var(--muted);margin-top:4px}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------------- the manipulative: a number line where |x| is the distance to 0 ----------------
     cfg: { lo, hi (the range, default −10 to 10), x (the yellow point), drag (move it), step (0.5 or 1), arrow (draw the
            distance from 0), twin (draw the opposite, the same distance away), pts: [[value, label] or [value, {s, n, d}]]
            (plotted dots; labels stack in rows so they never overlap), still / noRead }
     On your own the plotted points would give an order away, so a still figure with points is not drawn. */
  function manip(cfg) {
    cfg = cfg || {}; css();
    if (cfg.still && cfg.pts) { var none = document.createElement('div'); return { node: none, get: function () { return {}; }, set: function () { }, lock: function () { } }; }
    var NS = 'http://www.w3.org/2000/svg', still = !!cfg.still, noRead = !!cfg.noRead || still, drag = !!cfg.drag && !still, locked = false;
    var lo = cfg.lo != null ? cfg.lo : -10, hi = cfg.hi != null ? cfg.hi : 10, step = cfg.step || 0.5, st = { x: cfg.x != null ? cfg.x : null };
    var VW = 660, L = 40, RR = 620, U = (RR - L) / (hi - lo), yAx = cfg.pts ? 116 : 46, VH = yAx + (cfg.arrow ? 96 : 44), tk = cfg.tick || (hi - lo > 40 ? 10 : 1), every = (hi - lo) / tk > 20 || (tk >= 10 && (hi - lo) / tk >= 20) ? 2 * tk : tk;   // −100 to 100: a number every 20, so four-character labels fit
    function sv(tag, at, t) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (t != null) e.textContent = t; return e; }
    function X(v) { return L + (v - lo) * U; }
    var svg = sv('svg', { 'class': 'av-svg', viewBox: '0 0 ' + VW + ' ' + VH, role: 'img' });
    var read = document.createElement('div'); read.className = 'av-read'; read.setAttribute('aria-live', 'polite');
    function label(x, y, lab) {   // plain text, or a signed stacked fraction {s: '−', n, d}
      if (typeof lab === 'string') { svg.appendChild(sv('text', { 'class': 'av-pl', x: x, y: y + 5, style: 'text-anchor:middle' }, lab)); return; }
      var w = Math.max(String(lab.n).length, String(lab.d).length) * 9 + 6, sw = lab.s ? 10 : 0, x0 = x - (w + sw) / 2;
      svg.appendChild(sv('rect', { x: x0 - 3, y: y - 16, width: w + sw + 6, height: 34, rx: 4, fill: '#F7F3E3' }));
      if (lab.s) svg.appendChild(sv('text', { 'class': 'av-t', x: x0 + 4, y: y + 6, style: 'text-anchor:middle;font-size:17px' }, lab.s));
      svg.appendChild(sv('text', { 'class': 'av-t', x: x0 + sw + w / 2, y: y - 3, style: 'text-anchor:middle' }, String(lab.n)));
      svg.appendChild(sv('line', { 'class': 'av-fb', x1: x0 + sw + 1, x2: x0 + sw + w - 1, y1: y + 1, y2: y + 1 }));
      svg.appendChild(sv('text', { 'class': 'av-t', x: x0 + sw + w / 2, y: y + 15, style: 'text-anchor:middle' }, String(lab.d)));
    }
    function dist(x, y, cls, hcls) {   // a distance arrow from 0 to x at height y
      if (!x) return;
      var x0 = X(0), x1 = X(x), d = x1 > x0 ? 1 : -1;
      svg.appendChild(sv('line', { 'class': cls, x1: x0, y1: y, x2: x1 - d * 6, y2: y }));
      svg.appendChild(sv('line', { 'class': cls, x1: x0, y1: y - 7, x2: x0, y2: y + 7 }));
      if (hcls) svg.appendChild(sv('path', { 'class': hcls, d: 'M' + x1 + ' ' + y + ' l' + (-d * 10) + ' -6 v12 z' }));
    }
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var i;
      svg.appendChild(sv('line', { 'class': 'av-ax', x1: L - 14, y1: yAx, x2: RR + 14, y2: yAx }));
      svg.appendChild(sv('path', { 'class': 'av-arr', d: 'M' + (RR + 22) + ' ' + yAx + ' l-10 -6 v12 z' })); svg.appendChild(sv('path', { 'class': 'av-arr', d: 'M' + (L - 22) + ' ' + yAx + ' l10 -6 v12 z' }));
      for (i = lo; i <= hi; i += tk) {
        svg.appendChild(sv('line', { 'class': 'av-tk' + (i === 0 ? ' big' : ''), x1: X(i), y1: yAx - (i === 0 ? 9 : 6), x2: X(i), y2: yAx + (i === 0 ? 9 : 6) }));
        if (i < hi && tk === 1 && U >= 24) svg.appendChild(sv('line', { 'class': 'av-tk half', x1: X(i + 0.5), y1: yAx - 3, x2: X(i + 0.5), y2: yAx + 3 }));
        if (i % every === 0) svg.appendChild(sv('text', { 'class': 'av-tl' + (i === 0 ? ' av-zero' : ''), x: X(i), y: yAx + 24, style: 'text-anchor:middle' }, nf(i)));
      }
      // plotted points: labels above, in rows, so close points never overlap
      if (cfg.pts) {
        var ps = cfg.pts.slice().sort(function (p, q) { return p[0] - q[0]; }), lastX = [-1e9, -1e9, -1e9];
        ps.forEach(function (p) {
          var px = X(p[0]), row = 0; while (row < 2 && px - lastX[row] < 52) row++; lastX[row] = px;
          var ly = yAx - 32 - row * 38;
          svg.appendChild(sv('line', { 'class': 'av-lead', x1: px, y1: yAx - 6, x2: px, y2: ly + 12 }));
          svg.appendChild(sv('circle', { 'class': 'av-pt', cx: px, cy: yAx, r: 6 }));
          label(px, ly, p[1]);
        });
      }
      var x = st.x;
      if (x != null) {
        if (cfg.twin && x) { svg.appendChild(sv('circle', { 'class': 'av-twin', cx: X(-x), cy: yAx, r: 8 })); dist(-x, yAx + 56, 'av-twd', null); }
        if (cfg.arrow && x) {
          dist(x, yAx + 42, 'av-dist', 'av-dh');
          svg.appendChild(sv('text', { 'class': 'av-dl', x: (X(0) + X(x)) / 2, y: yAx + 72 + (cfg.twin ? 6 : 0), style: 'text-anchor:middle' }, '|' + nf(x) + '| = ' + nf(Math.abs(x))));
        }
        if (drag && !locked) {
          var h = sv('circle', { 'class': 'av-h', cx: X(x), cy: yAx, r: 11, tabindex: '0', role: 'slider', 'aria-valuemin': String(lo), 'aria-valuemax': String(hi), 'aria-valuenow': String(x), 'aria-label': 'Point at ' + nf(x) + '. Left and right arrow keys move it.' });
          h.addEventListener('keydown', function (e) {
            var d = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step }[e.key]; if (!d) return;
            e.preventDefault(); set({ x: st.x + d }); setTimeout(function () { var hh = svg.querySelector('.av-h'); if (hh) hh.focus(); }, 0);
          });
          svg.appendChild(h);
        } else svg.appendChild(sv('circle', { 'class': 'av-h', cx: X(x), cy: yAx, r: 9 }));
      }
      svg.setAttribute('aria-label', 'Number line from ' + nf(lo) + ' to ' + nf(hi) + '.' + (cfg.pts ? ' Points at ' + cfg.pts.map(function (p) { return nf(p[0]); }).join(', ') + '.' : '') + (x != null ? ' The yellow point is at ' + nf(x) + (cfg.arrow ? ', ' + nf(Math.abs(x)) + ' units from 0.' : '.') : ''));
      if (noRead) { read.style.display = 'none'; return; }
      if (x == null) { read.innerHTML = cfg.pts ? 'Left is less, right is greater. Read the points from left to right.' : ''; return; }
      var t = 'Point at <b>' + nf(x) + '</b>';
      if (cfg.arrow) t += ' · it is <b>' + nf(Math.abs(x)) + '</b> unit' + (Math.abs(x) === 1 ? '' : 's') + ' from 0, so |' + nf(x) + '| = <b>' + nf(Math.abs(x)) + '</b>' + (cfg.twin && x ? ' · its opposite, ' + nf(-x) + ', is the same distance away' : '');
      if (cfg.pts) cfg.pts.forEach(function (p) { if (p[0] !== x) t += ' · ' + nf(x) + (x < p[0] ? ' < ' : ' > ') + nf(p[0]) + ' (' + (x < p[0] ? 'further left' : 'further right') + ')'; });
      read.innerHTML = t;
    }
    function set(o) { if (locked) return; if (o.x != null) st.x = Math.max(lo, Math.min(hi, Math.round(o.x / step) * step)); draw(); }
    var dragging = false;
    function at(e) { var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * VW / r.width; return lo + (x - L) / U; }
    svg.addEventListener('pointerdown', function (e) { if (!drag || locked) return; dragging = true; svg.setPointerCapture(e.pointerId); set({ x: at(e) }); e.preventDefault(); });
    svg.addEventListener('pointermove', function (e) { if (dragging) set({ x: at(e) }); });
    svg.addEventListener('pointerup', function () { dragging = false; });
    var node = document.createElement('div'); node.className = 'av-manip'; node.appendChild(svg); node.appendChild(read);
    if (drag) { var tip = document.createElement('div'); tip.className = 'av-tip'; tip.textContent = 'Drag the yellow point (or tab to it and use the arrow keys).'; node.appendChild(tip); }
    draw();
    return { node: node, get: function () { return { x: st.x }; }, set: set, lock: function () { locked = true; draw(); } };
  }

  /* ---------------- the problems ---------------- */
  // a compare statement between two negatives: "−a > −b", true or false
  function tfSteps(R, a, b, gt, tag) {
    var A = -a, B = -b, truth = gt ? A > B : A < B, sym = gt ? ' > ' : ' < ', left = Math.min(A, B);
    return [
      mc(R, [[nf(left) + ', the one with the bigger distance from 0', null], [nf(left === A ? B : A) + ', because its digits are smaller', 'Negatives work backwards: the bigger the distance from 0, the further left.']],
        { kind: 'decide', key: 'av-left', q: tag + 'Which is further left on the number line, ' + nf(A) + ' or ' + nf(B) + '?', hint: 'Picture both on the line: which is further from 0, on the negative side?', why: nf(left) + ' is further left, so it is the lesser number.' }),
      { kind: 'do', type: 'mc', final: 1, raw: true, q: tag + 'True or false: ' + nf(A) + sym + nf(B), ownq: tag + 'True or false: ' + nf(A) + sym + nf(B), choices: ['True', 'False'], ans: truth ? 0 : 1,
        hint: 'Further left means less.', why: nf(Math.min(A, B)) + ' < ' + nf(Math.max(A, B)) + ', so the statement is ' + (truth ? 'true.' : 'false.'),
        trap: { choice: truth ? 1 : 0, say: 'Don’t compare ' + a + ' and ' + b + ': compare positions. ' + nf(Math.min(A, B)) + ' is further left, so it is less.' } }
    ];
  }
  function pair(R) { var a = R.i(2, 15), b = R.i(2, 15); if (a === b) b = a + R.i(1, 4); return [a, b]; }

  function gen(level, R) {
    if (level === 1) {
      var n = R.f() < 0.5 ? -R.i(2, 12) : -(R.i(1, 9) + R.pick([0.5, 0.25, 0.75, 0.2])), ab = pair(R), gt = R.f() < 0.6;
      return {
        q: '<b>(a)</b> |' + nf(n) + '| = ?<br><b>(b)</b> True or false: ' + nf(-ab[0]) + (gt ? ' > ' : ' < ') + nf(-ab[1]),
        fig: { manip: { lo: -15, hi: 15, pts: [[n, nf(n)]] } },
        steps: [
          mc(R, [['Its distance from 0', null], ['Its opposite, with the sign flipped', 'Absolute value is a distance, so it is never negative, and a positive number keeps its value.'], ['The number with the minus sign left on', 'A distance can’t be negative.']],
            { kind: 'decide', key: 'av-what', q: '(a) What does |' + nf(n) + '| measure?', hint: 'Think of the number line: how far is ' + nf(n) + ' from 0?', why: '|' + v1(n) + '| is the distance from ' + nf(n) + ' to 0.' }),
          { kind: 'do', type: 'num', final: 1, lab: '(a) |' + nf(n) + '| =', q: 'How far is ' + nf(n) + ' from 0?', ans: [Math.abs(n)], hint: 'Count the units from 0 to ' + nf(n) + '.', why: eq('|' + nf(n) + '| = ' + nf(Math.abs(n))) + 'A distance is never negative.',
            trap: { v: [n], say: 'A distance can’t be negative. ' + nf(n) + ' is ' + nf(-n) + ' units from 0.' } }
        ].concat(tfSteps(R, ab[0], ab[1], gt, '(b) ')),
        verify: function () { return Math.abs(Math.abs(n) - (0 - n)) < 1e-9 && ((-ab[0] > -ab[1]) === (ab[0] < ab[1])); }
      };
    }
    if (level === 2) {
      var it, t = 0, k, dd, p, q, ps, items, byAbs, byVal;
      do {
        k = R.i(2, 9); dd = -(R.i(1, 6) + R.pick([0.2, 0.4, 0.5, 0.6, 0.8])); q = R.pick([2, 3, 4, 5, 8]); p = R.i(1, q - 1); while (gcd(p, q) !== 1) p = R.i(1, q - 1);
        ps = R.f() < 0.5 ? r6(R.i(1, 8) + 0.5) : R.i(1, 9);
        items = [{ v: k, h: '|−' + k + '|', abs: true, lab: '|−' + k + '|' }, { v: r6(dd), h: nf(dd), lab: nf(dd) }, { v: -p / q, h: '−' + fr(p, q), lab: { s: '−', n: p, d: q } }, { v: ps, h: nf(ps), lab: nf(ps) }];
        byVal = items.slice().sort(function (x, y) { return x.v - y.v; });
        byAbs = items.slice().sort(function (x, y) { return Math.abs(x.v) - Math.abs(y.v); });
        t++;
      } while (t < 200 && (new Set(items.map(function (x) { return x.v; })).size < 4 || new Set(items.map(function (x) { return Math.abs(x.v); })).size < 4 || ps === k || Math.abs(dd) < p / q + 0.3 || byAbs.map(function (x) { return x.h; }).join() === byVal.map(function (x) { return x.h; }).join()));
      var asNeg = items.slice().sort(function (x, y) { return (x.abs ? -x.v : x.v) - (y.abs ? -y.v : y.v); });
      var list = function (arr) { return arr.map(function (x) { return x.h; }).join(', '); };
      var right = list(byVal), cand = [[right, null], [list(byAbs), 'That orders by distance from 0. For negatives, the further from 0, the less the number.'],
        [list(asNeg), '|−' + k + '| is a distance, ' + k + ', so it is positive.'], [list(byVal.slice().reverse()), 'That is greatest to least. Least comes first.']];
      var seen = {}, opts = cand.filter(function (c) { if (seen[c[0]]) return false; seen[c[0]] = 1; return true; });
      var negs = items.filter(function (x) { return x.v < 0; }).sort(function (x, y) { return x.v - y.v; }), ab2 = pair(R), gt2 = R.f() < 0.6;
      var shuffled = shuffle(items, R);
      return {
        q: '<b>(a)</b> Order from least to greatest: ' + list(shuffled) + '<br><b>(b)</b> True or false: ' + nf(-ab2[0]) + (gt2 ? ' > ' : ' < ') + nf(-ab2[1]),
        fig: { manip: { lo: -Math.max(5, Math.ceil(Math.max(k, ps, -dd)) + 1), hi: Math.max(5, Math.ceil(Math.max(k, ps, -dd)) + 1), pts: items.map(function (x) { return [x.v, x.lab]; }) } },
        steps: [
          mc(R, [['Find its value: |−' + k + '| = ' + k, null], ['Treat it as −' + k, 'Absolute value is a distance: |−' + k + '| = ' + k + ', a positive number.'], ['Leave it until last because it has bars', 'It is just a number once you find its value.']],
            { kind: 'decide', key: 'av-abs1', q: '(a) What do you do with |−' + k + '| first?', hint: 'How far is −' + k + ' from 0?', why: '|−' + k + '| = ' + k + ', so it is a positive number.' }),
          { kind: 'do', type: 'num', lab: '|−' + k + '| =', q: '|−' + k + '| = ?', ans: [k], hint: 'A distance is never negative.', why: eq('|−' + k + '| = ' + k), trap: { v: [-k], say: 'Absolute value is a distance, so it is positive.' } },
          mc(R, [[negs[0].h, null], [negs[1].h, 'It is closer to 0, so it is further right: greater. Further from 0 on the negative side means less.']],
            { kind: 'do', q: 'Which negative number is the <b>least</b>?', hint: 'Which one is further left, further from 0?', why: negs[0].h + ' is further from 0 on the negative side, so it is further left: ' + negs[0].h + ' < ' + negs[1].h + '.' }),
          mc(R, opts, { kind: 'do', final: 1, q: '(a) Which list is in order from least to greatest?', ownq: '(a) Which list goes from least to greatest?', hint: 'Left to right on the number line: the negatives first, the most negative leading.',
            why: 'Least to greatest: ' + right + '.' }),
        ].concat(tfSteps(R, ab2[0], ab2[1], gt2, '(b) ')),
        verify: function () { for (var i = 1; i < byVal.length; i++) if (!(byVal[i - 1].v < byVal[i].v)) return false; return opts.length >= 3 && opts[0][0] === right; }
      };
    }
    // level 3 (stretch): |a| and a in context: debts, then elevations on both sides of sea level
    var names = shuffle(['Ana', 'Ben', 'Cy', 'Dee', 'Eli', 'Fay'], R), A3 = R.i(3, 40) * 5, B3 = R.i(3, 40) * 5; if (A3 === B3) B3 += 15;
    var more = A3 > B3 ? names[0] : names[1], d3 = R.i(5, 60), h3 = R.i(5, 90), below = R.pick(['a diver', 'a submarine', 'a reef fish']), above = R.pick(['a gull', 'a cliff top', 'a lighthouse lamp']);
    var gtS = R.f() < 0.5, truth3 = gtS ? -A3 > -B3 : -A3 < -B3;
    return {
      q: '<b>(a)</b> ' + names[0] + '’s account balance is <b>' + money(-A3) + '</b>. ' + names[1] + '’s is <b>' + money(-B3) + '</b>. Who owes more? Is ' + money(-A3) + (gtS ? ' > ' : ' < ') + money(-B3) + ' true?<br><b>(b)</b> ' + below.charAt(0).toUpperCase() + below.slice(1) + ' is at <b>−' + d3 + ' m</b> and ' + above + ' is at <b>' + h3 + ' m</b>. How far apart are they?',
      fig: { manip: { lo: -100, hi: 100, pts: [[-d3, '−' + d3], [h3, String(h3)]] } },
      steps: [
        mc(R, [['The one whose balance has the greater absolute value', null], ['The one whose balance is greater', 'A greater balance (closer to 0) means a smaller debt.'], ['The one whose balance is less', 'Less balance does mean more debt here, but the size of a debt is its absolute value: compare |' + money(-A3) + '| and |' + money(-B3) + '|.']],
          { kind: 'decide', key: 'av-debt', q: '(a) A negative balance is a debt. How do you tell who owes more?', hint: 'The amount owed is how far the balance is below $0.', why: 'The debt is the absolute value: |' + money(-A3) + '| = $' + A3 + ', |' + money(-B3) + '| = $' + B3 + '.' }),
        { kind: 'do', type: 'mc', final: 1, raw: true, q: '(a) Who owes more?', choices: [names[0], names[1]], ans: more === names[0] ? 0 : 1, hint: 'Compare $' + A3 + ' and $' + B3 + '.', why: more + ' owes $' + Math.max(A3, B3) + ', more than $' + Math.min(A3, B3) + '.',
          trap: { choice: more === names[0] ? 1 : 0, say: 'That is the balance closer to $0, so it is the smaller debt.' } },
        { kind: 'do', type: 'mc', final: 1, raw: true, q: '(a) True or false: ' + money(-A3) + (gtS ? ' > ' : ' < ') + money(-B3), choices: ['True', 'False'], ans: truth3 ? 0 : 1, hint: 'Compare positions on the number line, not the size of the debts.',
          why: money(-Math.max(A3, B3)) + ' < ' + money(-Math.min(A3, B3)) + ': the bigger debt is the <b>lesser</b> balance, even though its absolute value is greater.',
          trap: { choice: truth3 ? 1 : 0, say: 'Bigger debt means a bigger absolute value, but a lesser number: ' + money(-Math.max(A3, B3)) + ' is further left.' } },
        mc(R, [['Add the two distances from sea level: ' + d3 + ' + ' + h3, null], ['Subtract: ' + h3 + ' − ' + d3, 'They are on opposite sides of 0, so the distances add up.'], ['Add the numbers: ' + h3 + ' + (−' + d3 + ')', 'That is ' + (h3 - d3) + ', which is not a distance between them.']],
          { kind: 'decide', key: 'av-apart', q: '(b) One is below sea level and one is above. How do you find the distance between them?', hint: 'Sea level is 0. How far is each one from 0?', why: 'Opposite sides of 0: distance = |−' + d3 + '| + |' + h3 + '|.' }),
        { kind: 'do', type: 'num', final: 1, lab: '(b) Distance apart =', unit: 'm', q: '|−' + d3 + '| + |' + h3 + '| = ? m', ans: [d3 + h3], hint: d3 + ' down to sea level, then ' + h3 + ' up.', why: eq(d3 + ' + ' + h3 + ' = ' + (d3 + h3)) + 'Check: ' + h3 + ' − (−' + d3 + ') = ' + (d3 + h3) + ' ✓',
          trap: { v: [Math.abs(h3 - d3)], say: 'They are on opposite sides of sea level, so add the two distances.' } }
      ],
      verify: function () { return (h3 - (-d3)) === d3 + h3 && ((A3 > B3) === (-A3 < -B3)) && (truth3 === (gtS ? A3 < B3 : A3 > B3)); }
    };
  }
  function v1(n) { return nf(n); }

  SK[ID] = {
    id: ID, area: 'NS', name: 'Absolute value and ordering', full: 'Absolute value and ordering rational numbers',
    manip: manip, gen: gen,
    hook: {
      q: 'It is <b>−7 °C</b> in Oslo and <b>−3 °C</b> in Paris. Which city is colder?',
      fig: { manip: { lo: -10, hi: 10, pts: [[-7, '−7'], [-3, '−3']] } },
      choices: ['Oslo', 'Paris', 'They are the same'], ans: 0,
      after: 'Oslo: −7 is further below 0, so −7 < −3, even though 7 > 3. Position on the number line decides order, and the <b>distance from 0</b> is the absolute value. Let’s use both.'
    },
    notes: [
      { text: 'The <b>absolute value</b> of a number is its distance from 0. Drag the point to <b>−4</b> and watch the arrow.',
        manip: { x: 2, drag: true, arrow: true, step: 0.5 },
        blank: { type: 'manip', check: function (s) { return s.x === -4; }, ans: '−4', fill: function (m) { m.set({ x: -4 }); }, no: 'Drag the yellow point (or use the arrow keys) to −4.' },
        keep: '<b>Absolute value</b> = distance from 0: |−4| = 4.' },
      { text: 'Opposites are the same distance from 0, on opposite sides.',
        manip: { x: -4, arrow: true, twin: true },
        blank: { type: 'type', text: '|−4| = {{0}} and |4| = {{1}}', ans: [4, 4], no: 'Both are 4 units from 0.' },
        keep: 'Opposites have the same absolute value: |−4| = {{0}}, |4| = {{1}}.' },
      { text: 'Lu says absolute value flips the sign, so |3| = −3. True or false?',
        blank: { type: 'choose', choices: ['True', 'False: |3| = 3. A distance is never negative'], ans: 1, no: '3 is 3 units from 0, and a distance can’t be negative.' },
        keep: 'Trap: absolute value is never negative. |3| = 3, |−3| = 3, |0| = 0.' },
      { text: 'Numbers get greater to the right. Drag the point to <b>−7</b> and compare it with −3.',
        manip: { x: 0, drag: true, step: 1, pts: [[-3, '−3']] },
        blank: { type: 'manip', check: function (s) { return s.x === -7; }, ans: '−7', fill: function (m) { m.set({ x: -7 }); }, no: 'Drag the yellow point to −7, left of −3.' },
        keep: '−7 is to the left of −3 on the number line.' },
      { text: 'Kim says −7 > −3, because 7 > 3. Is she right?',
        blank: { type: 'choose', choices: ['Yes', 'No: −7 is further left, so −7 < −3'], ans: 1, no: 'Left is less. −7 is further left than −3.' },
        keep: 'Trap: −7 < −3. Further left means less, even though 7 > 3.' },
      { text: 'So the lesser number can have the greater absolute value.',
        blank: { type: 'type', text: '−7 < −3, but |−7| = {{0}} and |−3| = {{1}}', ans: [7, 3], no: '−7 is 7 units from 0; −3 is 3 units from 0.' },
        keep: '“Less than” is not “closer to 0”: −7 < −3, but |−7| = {{0}} > |−3| = {{1}}.' },
      { text: 'To order numbers, find any absolute values first, then read left to right. Here are −3.2, −' + fr(3, 4) + ', 1.5 and |−4|.',
        manip: { lo: -5, hi: 5, pts: [[-3.2, '−3.2'], [-0.75, { s: '−', n: 3, d: 4 }], [1.5, '1.5'], [4, '|−4|']] },
        blank: { type: 'choose', choices: ['−3.2, −' + fr(3, 4) + ', 1.5, |−4|', '−' + fr(3, 4) + ', −3.2, 1.5, |−4|', '|−4|, −3.2, −' + fr(3, 4) + ', 1.5'], ans: 0, no: '|−4| = 4. Then read the dots from left to right.' },
        keep: 'Least to greatest = left to right: −3.2, −' + fr(3, 4) + ', 1.5, |−4| (= 4).' },
      { text: 'Absolute value measures distance from 0 in real life too. A diver is at −18 m (below sea level) and a gull is at 12 m.',
        blank: { type: 'type', text: 'The diver is {{0}} m from sea level and the gull is {{1}} m', ans: [18, 12], no: '|−18| = 18 and |12| = 12.' },
        keep: 'Elevation: |−18| = {{0}} m below sea level. Sea level is 0.' },
      { text: 'Account balances: Ana has −$45, Ben has −$30. Who owes more money?',
        blank: { type: 'choose', choices: ['Ana: |−45| = 45 is the bigger debt', 'Ben: −30 is greater than −45'], ans: 0, no: 'The debt is the absolute value: Ana owes $45, Ben owes $30.' },
        keep: 'Debt: −$45 < −$30, but |−45| = 45 is the bigger debt.' }
    ],
    example: {
      q: 'Order from least to greatest: <b>2.5, −' + fr(1, 2) + ', |−3|, −2</b>',
      fig: { manip: { lo: -5, hi: 5, pts: [[2.5, '2.5'], [-0.5, { s: '−', n: 1, d: 2 }], [3, '|−3|'], [-2, '−2']] } },
      steps: [
        { type: 'num', q: 'First, |−3| = ?', ans: [3] },
        { type: 'mc', q: 'Which two numbers are negative?', choices: ['−' + fr(1, 2) + ' and −2', '−2 and |−3|', 'Only −2'], ans: 0 },
        { type: 'mc', q: 'Which negative is less?', choices: ['−2: it is further left', '−' + fr(1, 2) + ': its digit is smaller'], ans: 0 },
        { type: 'mc', q: 'Which is the greatest?', choices: ['|−3|', '2.5'], ans: 0 },
        { type: 'mc', q: 'So the order is:', choices: ['−2, −' + fr(1, 2) + ', 2.5, |−3|', '−' + fr(1, 2) + ', −2, 2.5, |−3|', '|−3|, −2, −' + fr(1, 2) + ', 2.5'], ans: 0 }
      ],
      whys: ['|−3| = 3: −3 is 3 units from 0.', '−' + fr(1, 2) + ' and −2 are negative. |−3| is 3, which is positive.', '−2 is further from 0 on the negative side, so −2 < −' + fr(1, 2) + '.', '|−3| = 3, and 3 > 2.5.', 'Left to right: −2, −' + fr(1, 2) + ', 2.5, |−3|.']
    },
    summaryTitle: 'Absolute value and ordering'
  };
})();
