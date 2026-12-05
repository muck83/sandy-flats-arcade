/* Shared kit for the md-groups Practice to 100 skills (g23/practice/md-groups/*.js), equal groups and arrays (3.OA.1).
   Exposed as window.G23MdGroups. It holds the question makers of every family (equal, groups, add, times, arrays, rows,
   skip, twoways, apply) so each skill file and the mixed review make the same questions, plus the contexts, the still
   pictures (G23Fig.groups and G23Fig.array from g23/arrays.js, unequal plates, arrays with row labels, a bar with
   pieces eaten), the reveal button for level 2, the misconception tags of the md-groups lesson (times-as-plus,
   counts-all, unequal-groups, count-error, slip; also rows-cols, joined-digits and turn-changes for practice slips),
   kind tips to the child, worked steps and the whiteboard sketches (plates of dots, arrays of dots, skip-count labels).
   Levels from the score: 1 (0-39) the picture is shown; 2 (40-69) the picture waits behind a button; 3 (70-89) words and
   symbols only; 4 (90-100, gold) contexts and harder forms. After a miss, explain.fig brings the picture back.
   fam[x].make(lv, R) -> question; fam[x].board(q, R) -> worked example on different numbers of the same kind;
   fam[x].audit(q) -> '' or what is wrong. Our own wording: no IXL text. */
(function () {
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function fresh(gen, R, recent) { for (var g = 0; g < 200; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  function rep(n, k) { var a = []; for (var i = 0; i < k; i++) a.push(n); return a.join(' + '); }
  function seq(n, k) { var a = []; for (var i = 1; i <= k; i++) a.push(i * n); return a; }
  function pl(k, one, many) { return k + ' ' + (k === 1 ? one : many); }
  // the spoken form: signs read aloud, a lone ? read as "what number", ma'amoul said the right way
  function sp(s) { return String(s).replace(/ma'amoul/g, 'ma-MOOL').replace(/×/g, ' times ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ').replace(/(^|\s)\?(?=\s*[.,]?\s*$)/g, '$1what number?').replace(/(^|\s)\?/g, '$1what number').replace(/ {2,}/g, ' ').trim(); }
  // products worth asking: g × n with g + n far enough from g × n that a miscount is not read as adding
  function okPair(g, n) { return g * n - (g + n) >= 3; }

  var GROUPS = [['plates', 'dates'], ['trays', 'eggs'], ['bags', 'oranges'], ['boxes', 'pencils'], ['packs', 'markers'], ['vases', 'flowers'], ['bowls', 'apples'], ['plates', "ma'amoul"], ['jars', 'sweets'], ['benches', 'children']];
  var ROWS = [['palm trees', 'on a farm near Riyadh'], ['chairs', 'in the AISR hall'], ['tiles', 'in a courtyard'], ['cushions', 'in a majlis'], ['cars', 'in a car park'], ['desks', 'in a classroom'], ['lanterns', 'at a Ramadan market'], ['plants', 'in a school garden']];
  var NAMES = ['Faisal', 'Noura', 'Omar', 'Reem', 'Lina', 'Yousef', 'Ji-woo', 'Arjun', 'Sofia', 'Daniel', 'Aisha', 'Mateo', 'Priya', 'Kenji', 'Amara', 'Hana'];
  function two(R) { var a = pick(NAMES, R), b; do { b = pick(NAMES, R); } while (b === a); return [a, b]; }

  /* ---------- still pictures (built only in the browser, inside fig.node()) ---------- */
  function phone() { return window.innerWidth < 520; }
  function dom(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstChild; }
  function stack(nodes) { var d = document.createElement('div'); d.style.cssText = 'display:grid;gap:8px;justify-items:center;width:100%'; nodes.forEach(function (x) { if (x) d.appendChild(x); }); return d; }
  function cap(txt) { var p = document.createElement('p'); p.className = 'pv-words'; p.style.cssText = 'margin:0;font-weight:800;text-align:center'; p.textContent = txt; return p; }
  // tighten plates on a phone (and when there are many) so the card never scrolls
  function tighten(n, many) {
    if (!phone() && !many) return n;
    n.style.gap = '6px'; n.style.padding = '8px'; n.style.setProperty('--gd', phone() ? '13px' : '16px');
    Array.prototype.forEach.call(n.querySelectorAll('.gp-fig-g'), function (p) { p.style.minWidth = '0'; p.style.padding = phone() ? '7px' : '10px'; });
    return n;
  }
  function grpEl(g, n, rings) { return tighten(dom(G23Fig.groups(g, n, { plates: !rings })), g > 5); }
  function uneqEl(sizes) {
    var d = Math.max.apply(null, sizes) > 6 ? 16 : 20;
    var html = '<div class="gp-fig plates" role="img" aria-label="Plates with different numbers of counters" style="--gd:' + d + 'px">' + sizes.map(function (n) {
      return '<div class="gp-fig-g"><div class="gp-in" style="grid-template-columns:repeat(' + Math.ceil(Math.sqrt(n)) + ',var(--gd))">' + new Array(n + 1).join('<i class="gp-c"></i>') + '</div></div>';
    }).join('') + '</div>';
    return tighten(dom(html), sizes.length > 5);
  }
  function arrEl(r, c, o) { o = o || {}; var cell = phone() ? Math.min(28, Math.floor(250 / c), Math.floor(170 / r)) : null; if (cell) o = Object.assign({ cell: cell }, o); return dom(G23Fig.array(r, c, o)); }
  // an array with an optional label at the end of every row ("5 in a row") and rows / columns arrows
  function rowArr(r, c, o) {
    o = o || {};
    var cell = Math.max(16, Math.min(34, Math.floor((phone() ? 230 : 300) / c), Math.floor((phone() ? 160 : 210) / r)));
    var cells = '';
    for (var i = 0; i < r; i++) {
      for (var j = 0; j < c; j++) cells += '<i class="ar-c"></i>';
      cells += o.rowLab ? '<b style="padding-left:8px;font:900 15px/1 Nunito,system-ui,sans-serif;color:var(--nav);white-space:nowrap">' + c + ' in a row</b>' : '<b></b>';
    }
    var key = o.key ? '<div style="display:flex;gap:14px;justify-content:center;font-weight:800;font-size:15px;color:var(--nav);margin-top:8px"><span>row: across ➡️</span><span>column: down ⬇️</span></div>' : '';
    return dom('<div class="ar-fig ar-' + (o.grid ? 'grid' : 'counters') + '" role="img" aria-label="An array in rows and columns" style="--cell:' + cell + 'px;flex-direction:column;align-items:center"><div style="display:grid;grid-template-columns:repeat(' + c + ',var(--cell)) auto;grid-auto-rows:var(--cell);align-items:center">' + cells + '</div>' + key + '</div>');
  }
  // a small array as an HTML string, for picture choices
  function smallArr(r, c) {
    var cells = new Array(r * c + 1).join('<i style="display:block;width:13px;height:13px;border-radius:50%;background:#F2B544;border:1.5px solid #A87A2A"></i>');
    return '<span role="img" aria-label="' + r + ' rows of ' + c + '" style="display:inline-grid;grid-template-columns:repeat(' + c + ',13px);gap:3px;padding:6px;pointer-events:none">' + cells + '</span>';
  }
  // a chocolate bar with some pieces eaten: the top row and left column stay; ghost outlines show the eaten pieces when asked
  function barEl(r, c, ghost, whole) {
    var cs = Math.max(20, Math.min(34, Math.floor((phone() ? 250 : 320) / c), Math.floor(200 / r))), cells = '';
    for (var i = 0; i < r; i++) for (var j = 0; j < c; j++) cells += (whole || i === 0 || j === 0) ? '<i style="background:#7B4A22;border-radius:4px"></i>' : ghost ? '<i style="border:2px dashed #A07850;border-radius:4px"></i>' : '<i></i>';
    return dom('<div style="text-align:center;background:var(--paper);border:2px solid var(--line);border-radius:16px;padding:12px"><div role="img" aria-label="A chocolate bar with pieces in rows and columns" style="display:inline-grid;grid-template-columns:repeat(' + c + ',' + cs + 'px);grid-auto-rows:' + cs + 'px;gap:3px;padding:6px;border:3px dashed #A07850;border-radius:8px;background:#fff">' + cells + '</div></div>');
  }
  // level 1: the picture is shown; level 2: a button that shows it; 3 and 4: none (or a plain picture the question needs)
  function revealNode(model, label) {
    var box = document.createElement('div'), b = document.createElement('button');
    box.style.cssText = 'display:grid;gap:8px;justify-items:center;width:100%';
    b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = label || '👀 Show me a picture';
    b.onclick = function () { box.innerHTML = ''; box.appendChild(model()); };
    box.appendChild(b); return box;
  }
  function figModel(lv, model, label) {
    if (lv === 1) return { model: 'shown', node: model };
    if (lv === 2) return { model: 'reveal', reveal: true, node: function () { return revealNode(model, label); } };
    return null;
  }
  function figAudit(q) {
    var m = q.fig ? q.fig.model : null;
    if (q.lv === 1 && m !== 'shown') return 'level 1 should show the picture';
    if (q.lv === 2 && !(m === 'reveal' && q.fig.reveal)) return 'level 2 should hide the picture behind a button';
    if (q.lv >= 3 && (m === 'shown' || m === 'reveal')) return 'level ' + q.lv + ' should have no model';
    if (!q.explain || !q.explain.fig || !q.explain.fig.node) return 'no picture after a miss';
    return '';
  }
  // the picture after a miss: plates while small, an array (rows = groups) when there are many
  function groupsPic(g, n) { return g <= 6 && n <= 6 ? function () { return grpEl(g, n); } : function () { return stack([arrEl(g, n), cap(g + ' rows of ' + n + ': one row for each group')]); }; }

  /* ---------- tags and tips ---------- */
  function detectTotal(g, n, v) {
    var ans = g * n;
    if (v === ans) return null;
    if (v === g + n) return 'times-as-plus';
    if (Math.abs(v - ans) <= 2) return 'counts-all';
    if (v === ans + n || v === ans - n || v === ans + g || v === ans - g) return 'slip';
    return 'count-error';
  }
  function totalTips(g, n, unit) {
    var s = seq(n, Math.min(g, 3)).join(', ');
    unit = unit || 'groups';
    return {
      'times-as-plus': 'You added ' + g + ' and ' + n + '. But there are ' + g + ' ' + unit + ' with ' + n + ' in each, so add ' + n + ' again for every one: ' + rep(n, Math.min(g, 3)) + (g > 3 ? ' …' : '') + '.',
      'counts-all': 'So close! Counting one by one is easy to slip on. Count by ' + n + 's instead: ' + s + (g > 3 ? ', …' : '') + '.',
      'slip': 'Check how many ' + unit + ' there are. There are ' + g + ', so count by ' + n + 's exactly ' + g + ' times.',
      'count-error': 'Count by the size of each group: ' + s + (g > 3 ? ', …' : '') + ', one count for each of the ' + g + ' ' + unit + '.'
    };
  }
  // give a dial question its check/detect/tip: the right answer is never tagged, every wrong one is
  function finish(q, det, tips) {
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; var t = det(v); return t && tips[t] ? t : 'count-error'; };
    q.tip = function (tag) { return tips[tag] || tips['count-error'] || ''; };
    if (q.input !== 'choice') q.places = q.places || ['t', 'o'];
    q.tools = []; return q;
  }
  function choiceQ(q, opts, R, keep) { // opts: [{t, ok, tag, html}]
    if (!keep) opts = shuffle(opts, R);
    q.input = 'choice'; q.choices = opts.map(function (o) { return String(o.t); }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true); q.opts = opts;
    if (opts.some(function (o) { return o.html; })) q.choicesHtml = opts.map(function (o) { return o.html || o.t; });
    return function (i) { return opts[i] && !opts[i].ok ? opts[i].tag || 'count-error' : null; };
  }
  function finishChoice(q, det, tips) {
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { if (i === q.ans) return null; var t = det(i); return t && tips[t] ? t : 'count-error'; };
    q.tip = function (tag) { return tips[tag] || tips['count-error'] || ''; };
    q.tools = []; return q;
  }

  /* ---------- whiteboard (600 x 340) ---------- */
  function T(x, y, s, cls) { return { t: 'text', x: x, y: y, 'text-anchor': 'middle', cls: cls || 'lab', txt: String(s) }; }
  function title(s) { return T(300, 46, s, s.length <= 16 ? 'big' : 'lab'); }
  function final(s, y) { return T(300, y || 322, s, s.length <= 18 ? 'big good' : 'lab good'); }
  function range(a, b, f) { var out = []; for (var i = a; i < b; i++) out.push(f(i)); return out; }
  // plates in a row: centre, radius and the dots inside
  function plateGeo(g) { var sp = Math.min(118, 560 / g); return { sp: sp, R: Math.min(50, sp / 2 - 6), cx: function (i) { return 300 + (i - (g - 1) / 2) * sp; }, cy: 150 }; }
  function dotXY(G, i, k, n) { var cols = n <= 3 ? n : n === 4 ? 2 : 3, rows = Math.ceil(n / cols), x = G.cx(i) + ((k % cols) - (cols - 1) / 2) * 22, y = G.cy + (Math.floor(k / cols) - (rows - 1) / 2) * 22; return { x: x, y: y }; }
  function plates(g) { var G = plateGeo(g); return range(0, g, function (i) { return { t: 'circle', cx: G.cx(i), cy: G.cy, r: G.R, cls: 'ring' }; }); }
  function plateDots(g, sizes, cls) { var G = plateGeo(g), out = []; for (var i = 0; i < g; i++) for (var k = 0; k < sizes[i]; k++) { var p = dotXY(G, i, k, sizes[i]); out.push({ t: 'circle', cx: p.x, cy: p.y, r: 8, cls: cls || 'one' }); } return out; }
  function plateLabs(g, labs, cls) { var G = plateGeo(g); return range(0, g, function (i) { return T(G.cx(i), G.cy + G.R + 32, labs[i], cls || 'small'); }); }
  function same(g, n) { var a = []; for (var i = 0; i < g; i++) a.push(n); return a; }
  // an array of dots: r rows of c, with room on the right for row labels and below for column labels
  function arrGeo(r, c) { var s = Math.min(38, 300 / c, 160 / r), w = (c - 1) * s; return { s: s, x0: 270 - w / 2, y0: 96, x: function (j) { return 270 - w / 2 + j * s; }, y: function (i) { return 96 + i * s; } }; }
  function arrDots(r, c) { var A = arrGeo(r, c), out = []; for (var i = 0; i < r; i++) for (var j = 0; j < c; j++) out.push({ t: 'circle', cx: A.x(j), cy: A.y(i), r: Math.min(11, A.s * 0.32), cls: 'one' }); return out; }
  function rowRing(r, c, i) { var A = arrGeo(r, c); return { t: 'rect', x: A.x(0) - A.s / 2, y: A.y(i) - A.s / 2, width: (c - 1) * A.s + A.s, height: A.s, rx: 10, cls: 'ring' }; }
  function rowLabs(r, c) { var A = arrGeo(r, c); return range(0, r, function (i) { return T(A.x(c - 1) + A.s / 2 + 34, A.y(i) + 8, (i + 1) * c, 'small'); }); }
  function colLabs(r, c) { var A = arrGeo(r, c); return range(0, c, function (j) { return T(A.x(j), A.y(r - 1) + A.s / 2 + 24, (j + 1) * r, 'tick'); }); }
  // a board must stay inside 600 x 340 (text width estimated)
  function boardAudit(B) {
    if (B.steps.length < 3 || B.steps.length > 6) return B.steps.length + ' steps';
    var size = { big: 46, lab: 28, small: 22, tick: 20 };
    for (var s = 0; s < B.steps.length; s++) for (var k = 0; k < B.steps[s].ink.length; k++) {
      var sh = B.steps[s].ink[k], bad = false;
      if (sh.t === 'rect') bad = sh.x < 0 || sh.y < 0 || sh.x + sh.width > 600 || sh.y + sh.height > 340;
      else if (sh.t === 'line') bad = [sh.x1, sh.x2].some(function (x) { return x < 0 || x > 600; }) || [sh.y1, sh.y2].some(function (y) { return y < 0 || y > 340; });
      else if (sh.t === 'circle') bad = sh.cx - sh.r < 0 || sh.cx + sh.r > 600 || sh.cy - sh.r < 0 || sh.cy + sh.r > 340;
      else if (sh.t === 'text') { var fs = size[(sh.cls || 'lab').split(' ')[0]] || 30, w = String(sh.txt).length * fs * 0.48; bad = sh.x - w / 2 < 0 || sh.x + w / 2 > 600 || sh.y - fs * 0.75 < 0 || sh.y > 340; }
      if (bad) return 'shape outside the board: ' + JSON.stringify(sh);
    }
    return '';
  }
  // a board example on different numbers: pick (g, n) until it differs from the question's
  function otherPair(q, R, gl, gh, nl, nh) { for (var t = 0; t < 80; t++) { var g = ri(gl, gh, R), n = ri(nl, nh, R); if (g !== n && okPair(g, n) && !(g === q.g && n === q.n)) return [g, n]; } return q.g === 4 && q.n === 3 ? [3, 5] : [4, 3]; }
  // the "count the groups" board: plates, count by n under each plate, the multiplication, and the adding mistake
  function plateBoard(g, n, ttl, thing) {
    return { title: ttl, steps: [
      { say: g + ' plates, with ' + n + ' ' + thing + ' on each. How many ' + thing + ' in all?', ink: [title(g + ' groups of ' + n)].concat(plates(g)) },
      { say: 'Draw ' + n + ' on every plate. Every group has the same number.', ink: plateDots(g, same(g, n)) },
      { say: 'Count by ' + n + 's, one plate at a time: ' + seq(n, g).join(', ') + '.', ink: plateLabs(g, seq(n, g)) },
      { say: 'Not ' + g + ' + ' + n + ' = ' + (g + n) + '. That would be one group of ' + g + ' and one group of ' + n + '.', ink: [T(470, 300, g + ' + ' + n + ' = ' + (g + n), 'lab red'), { t: 'line', x1: 380, y1: 302, x2: 560, y2: 282, cls: 'cross' }] },
      { say: g + ' groups of ' + n + ' is ' + (g * n) + '. We write ' + g + ' × ' + n + ' = ' + (g * n) + '.', ink: [T(170, 312, g + ' × ' + n + ' = ' + g * n, 'big good')] }] };
  }

  var fam = {};

  /* ================= EQUAL: are these equal groups? ================= */
  fam.equal = {
    make: function (lv, R) {
      var q = { fam: 'equal', lv: lv }, g, n, sizes, eq, tips, det;
      if (lv <= 2) {
        g = ri(2, lv === 1 ? 4 : 5, R); n = ri(2, lv === 1 ? 5 : 6, R); eq = R() < 0.45;
        sizes = same(g, n); if (!eq) { var a = ri(0, g - 1, R), b; do { b = ri(0, g - 1, R); } while (b === a && g > 1); sizes[a] += 1; if (g === 2 || R() < 0.5) sizes[b] -= 1; }
        if (sizes.indexOf(0) >= 0) sizes = sizes.map(function (x) { return x + 1; });
        eq = sizes.every(function (x) { return x === sizes[0]; });
        q.kind = 'equal-judge'; q.g = g; q.sizes = sizes; q.equal = eq; q.key = 'eq-' + sizes.join('.');
        q.text = lv === 1 ? 'Do these plates show equal groups?' : 'The plates have ' + sizes.slice(0, -1).join(', ') + ' and ' + sizes[sizes.length - 1] + '. Are these equal groups?';
        q.say = q.text;
        var tot = sizes.reduce(function (s, x) { return s + x; }, 0);
        det = choiceQ(q, [
          { t: 'Yes: every plate has the same number', ok: eq, tag: 'unequal-groups' },
          { t: 'No: the plates are not all the same', ok: !eq, tag: 'count-error' }].concat(eq ? [] : [{ t: 'Yes: there are ' + g + ' plates', ok: false, tag: 'unequal-groups' }]), R);
        q.fig = lv === 1 ? { model: 'shown', node: function () { return uneqEl(sizes); } } : figModel(2, function () { return uneqEl(sizes); });
        q.explain = { steps: ['Count each plate: ' + sizes.join(', ') + '.', eq ? 'Every plate has ' + sizes[0] + ', so the groups are equal: ' + g + ' groups of ' + sizes[0] + '.' : 'They are not all the same, so these are not equal groups.', 'Multiplication needs equal groups: the same number in every group.'], fig: { node: function () { return uneqEl(sizes); } } };
        tips = {
          'unequal-groups': 'Counting the plates is not enough. Count what is on each plate: ' + sizes.join(', ') + '. Equal groups all have the same number.',
          'count-error': 'Count each plate again: ' + sizes.join(', ') + '. ' + (eq ? 'They are all ' + sizes[0] + ', so they are equal.' : 'They are not all the same.')
        };
        return finishChoice(q, det, tips);
      }
      if (lv === 3) { // which plates show g equal groups of n?
        g = ri(3, 5, R); n = ri(3, 7, R);
        var even = same(g, n), bumpy = same(g, n), wrongN = same(R() < 0.5 ? g - 1 : g + 1, n);
        bumpy[0] += 1; bumpy[g - 1] -= 1; if (R() < 0.5) bumpy = bumpy.reverse();
        q.kind = 'equal-pick'; q.g = g; q.n = n; q.key = 'eqp-' + g + 'x' + n;
        q.text = 'Which plates show ' + g + ' equal groups of ' + n + '?'; q.say = q.text;
        det = choiceQ(q, [{ t: even.join(', '), ok: true }, { t: bumpy.join(', '), tag: 'unequal-groups' }, { t: wrongN.join(', '), tag: 'slip' }], R);
        q.fig = null;
        q.explain = { steps: [g + ' equal groups of ' + n + ' means ' + g + ' plates with ' + n + ' on every plate.', bumpy.join(', ') + ' is not equal. ' + wrongN.join(', ') + ' has ' + wrongN.length + ' plates, not ' + g + '.', 'So the answer is ' + even.join(', ') + '.'], fig: { node: function () { return grpEl(g, n); } } };
        tips = {
          'unequal-groups': 'Those plates make the same total, but they are not equal: ' + bumpy.join(', ') + '. Every plate needs ' + n + '.',
          'slip': 'Count the plates too: that one has ' + wrongN.length + ' plates. We need ' + g + ' plates of ' + n + '.'
        };
        return finishChoice(q, det, tips);
      }
      // gold: fix the plates, or judge a claim
      var nm = pick(NAMES, R); n = ri(3, 7, R); g = ri(3, 4, R);
      sizes = same(g, n); var hi = ri(0, g - 1, R), lo; do { lo = ri(0, g - 1, R); } while (lo === hi); sizes[hi] += 1; sizes[lo] -= 1;
      q.g = g; q.n = n; q.sizes = sizes; q.name = nm;
      var list = sizes.slice(0, -1).join(', ') + ' and ' + sizes[sizes.length - 1];
      if (R() < 0.5) {
        q.kind = 'equal-fix'; q.key = 'eqf-' + sizes.join('.');
        q.text = nm + ' puts ' + list + ' dates on ' + g + ' plates and wants ' + g + ' equal groups. What should ' + nm + ' do?'; q.say = q.text;
        det = choiceQ(q, [{ t: 'Move 1 date from the ' + (n + 1) + ' to the ' + (n - 1), ok: true }, { t: 'Add another plate', tag: 'slip' }, { t: 'Nothing: there are ' + g + ' plates', tag: 'unequal-groups' }], R);
      } else {
        q.kind = 'equal-claim'; q.key = 'eqc-' + sizes.join('.');
        q.text = nm + ' says plates of ' + list + ' show ' + g + ' × ' + n + '. Is ' + nm + ' right?'; q.say = sp(q.text);
        det = choiceQ(q, [{ t: 'No: the groups are not equal', ok: true }, { t: 'Yes: there are ' + g + ' groups', tag: 'unequal-groups' }, { t: 'Yes: there are ' + (g * n) + ' in all', tag: 'unequal-groups' }], R);
      }
      q.fig = null;
      q.explain = { steps: ['The plates have ' + list + '. They are not equal.', 'Move 1 from the plate with ' + (n + 1) + ' to the plate with ' + (n - 1) + '.', 'Now every plate has ' + n + ': ' + g + ' equal groups, ' + g + ' × ' + n + ' = ' + g * n + '.'], fig: { node: function () { return uneqEl(sizes); } } };
      tips = {
        'unequal-groups': 'The number of plates is right, but ' + list + ' are not equal. ' + g + ' × ' + n + ' needs ' + n + ' on every plate.',
        'slip': 'Another plate does not fix it. Move 1 from the plate with ' + (n + 1) + ' to the plate with ' + (n - 1) + ', and every plate has ' + n + '.'
      };
      return finishChoice(q, det, tips);
    },
    audit: function (q) {
      var right = q.choices[q.ans];
      if (q.kind === 'equal-judge') { var eq = q.sizes.every(function (x) { return x === q.sizes[0]; }); if (eq !== /^Yes: every/.test(right)) return 'equal judge answer'; if (q.sizes.some(function (x) { return x < 1; })) return 'empty plate'; if (q.lv > 2) return 'judge only at levels 1-2'; }
      else if (q.kind === 'equal-pick') { var p = right.split(', ').map(Number); if (p.length !== q.g || p.some(function (x) { return x !== q.n; })) return 'pick answer'; if (q.lv !== 3) return 'pick at level 3'; }
      else { var s = q.sizes, srt = s.slice().sort(function (a, b) { return a - b; }); if (srt[0] !== q.n - 1 || srt[srt.length - 1] !== q.n + 1) return 'fix sizes'; if (q.kind === 'equal-fix' ? !/^Move 1/.test(right) : !/^No/.test(right)) return 'gold answer'; if (q.lv !== 4) return 'gold at level 4'; }
      return figAudit(q);
    },
    board: function (q, R) {
      var n; do { n = ri(3, 6, R); } while (n === q.n); var g = 3, sizes = [n + 1, n - 1, n];
      return { title: 'Equal groups', steps: [
        { say: 'Do these 3 plates show 3 equal groups of ' + n + '?', ink: [title('3 groups of ' + n + '?')].concat(plates(g), plateDots(g, sizes)) },
        { say: 'Count each plate: ' + sizes.join(', ') + '. They are not the same.', ink: plateLabs(g, sizes, 'small red') },
        { say: 'Not equal, so this is not 3 × ' + n + ' yet. Move one from the first plate to the second.', ink: (function () { var G = plateGeo(g), p = dotXY(G, 0, n, n + 1), np = dotXY(G, 1, n - 1, n); return [{ t: 'line', x1: p.x - 10, y1: p.y + 10, x2: p.x + 10, y2: p.y - 10, cls: 'cross' }, { t: 'circle', cx: np.x, cy: np.y, r: 8, cls: 'one new' }]; })() },
        { say: 'Now every plate has ' + n + '. Three equal groups of ' + n + ': 3 × ' + n + ' = ' + 3 * n + '.', ink: plateLabs(g, same(g, n), 'small good').map(function (t) { t.y += 26; return t; }).concat([final('3 × ' + n + ' = ' + 3 * n, 334)]) }] };
    }
  };

  /* ================= GROUPS: how many in all? ================= */
  fam.groups = {
    make: function (lv, R) {
      var g, n;
      do { g = ri(2, lv === 1 ? 5 : lv === 2 ? 6 : 9, R); n = ri(2, lv === 1 ? 6 : lv === 2 ? 6 : 9, R); if (lv === 4) { g = ri(3, 9, R); n = ri(6, 9, R); } } while (!okPair(g, n));
      var c = pick(GROUPS, R), box = c[0], thing = c[1], ans = g * n;
      var q = { fam: 'groups', kind: lv === 3 ? 'groups-sym' : lv === 4 ? 'groups-story' : 'groups-pic', lv: lv, g: g, n: n, ans: ans, key: 'gr-' + g + 'x' + n };
      if (lv <= 2) { q.text = g + ' ' + box + ', ' + n + ' ' + thing + ' on each. How many ' + thing + ' in all?'; }
      else if (lv === 3) { q.text = g + ' groups of ' + n + '. How many in all?'; q.eq = [g + ' groups of ' + n, '=', '?']; }
      else {
        q.text = pick([
          'The AISR library has ' + g + ' shelves of new books, with ' + n + ' books on each shelf. How many new books?',
          'A bus in Riyadh has ' + g + ' rows of seats, with ' + n + ' children in each row. How many children?',
          'A date farm packs ' + g + ' boxes, with ' + n + ' dates in each box. How many dates?',
          'For a class party, ' + g + ' tables each have ' + n + ' cups. How many cups?',
          'A market stall in Jeddah has ' + g + ' baskets, with ' + n + ' mangoes in each. How many mangoes?'], R);
      }
      q.say = sp(q.text);
      q.fig = lv <= 2 ? figModel(lv, function () { return grpEl(g, n); }) : null;
      q.explain = { steps: ['There are ' + g + ' groups with ' + n + ' in each.', 'Count by ' + n + 's: ' + seq(n, g).join(', ') + '.', 'So ' + g + ' groups of ' + n + ' is ' + ans + ': ' + g + ' × ' + n + ' = ' + ans + '.'], fig: { node: groupsPic(g, n) } };
      return finish(q, function (v) { return detectTotal(g, n, v); }, totalTips(g, n, lv <= 2 ? box : 'groups'));
    },
    audit: function (q) {
      if (q.ans !== q.g * q.n) return 'answer';
      var lim = [0, [5, 6], [6, 6], [9, 9], [9, 9]][q.lv];
      if (q.g > lim[0] || q.n > lim[1] || q.g < 2 || q.n < 2) return 'size for level ' + q.lv;
      return figAudit(q);
    },
    board: function (q, R) { var p = otherPair(q, R, 3, 5, 2, 6); return plateBoard(p[0], p[1], 'Counting equal groups', 'dates'); }
  };

  /* ================= ADD: equal groups and repeated addition ================= */
  fam.add = {
    make: function (lv, R) {
      var g, n;
      do { g = ri(lv === 4 ? 3 : 2, lv === 1 ? 5 : lv === 2 ? 6 : 7, R); n = ri(2, lv === 1 ? 7 : lv === 2 ? 6 : 9, R); } while (g === n || !okPair(g, n));
      var c = pick(GROUPS, R), q = { fam: 'add', lv: lv, g: g, n: n, key: 'add-' + lv + '-' + g + 'x' + n }, det, tips, wk = g === 2 ? 3 : g - 1;
      if (lv <= 3) {
        q.kind = lv === 3 ? 'add-sym' : 'add-pic';
        q.text = lv === 1 ? 'Which addition matches these ' + c[0] + '?' : lv === 2 ? g + ' ' + c[0] + ', ' + n + ' ' + c[1] + ' in each. Which addition shows how many ' + c[1] + '?' : 'Which is the same as ' + g + ' × ' + n + '?';
        q.say = sp(q.text);
        det = choiceQ(q, [{ t: rep(n, g), ok: true }, { t: g + ' + ' + n, tag: 'times-as-plus' }, lv === 3 ? { t: rep(g, g), tag: 'slip', why: 'size' } : { t: rep(n, wk), tag: 'slip', why: 'count' }], R);
        q.wrongCount = lv === 3 ? null : wk;
        tips = {
          'times-as-plus': g + ' + ' + n + ' is one group of ' + g + ' and one group of ' + n + '. ' + g + ' groups of ' + n + ' means adding ' + n + ', ' + g + ' times.',
          'slip': lv === 3 ? 'That adds ' + g + 's. ' + g + ' × ' + n + ' means ' + g + ' groups of ' + n + ', so add ' + n + ' each time.' : 'Count the ' + n + 's in that addition: there are ' + wk + '. We need one ' + n + ' for each of the ' + g + ' groups.'
        };
        q.fig = lv <= 2 ? figModel(lv, function () { return grpEl(g, n); }) : null;
      } else { // gold: an addition back to a multiplication and its total
        q.kind = 'add-back'; q.name = pick(NAMES, R);
        q.text = q.name + ' adds ' + rep(n, g) + '. Which multiplication is that, and what is the total?'; q.say = sp(q.text);
        det = choiceQ(q, [{ t: g + ' × ' + n + ' = ' + g * n, ok: true }, { t: g + ' + ' + n + ' = ' + (g + n), tag: 'times-as-plus' }, { t: n + ' × ' + n + ' = ' + n * n, tag: 'slip' }], R);
        tips = {
          'times-as-plus': 'Count the ' + n + 's in the addition: there are ' + g + '. That is ' + g + ' groups of ' + n + ', so ' + g + ' × ' + n + ', not ' + g + ' + ' + n + '.',
          'slip': 'The first number tells how many groups. Count the ' + n + 's: there are ' + g + ', not ' + n + '.'
        };
        q.fig = null;
      }
      q.explain = { steps: [g + ' groups of ' + n + ': one ' + n + ' for every group.', 'So the addition is ' + rep(n, g) + ' = ' + g * n + '.', 'That is the same as ' + g + ' × ' + n + ' = ' + g * n + '.'], fig: { node: groupsPic(g, n) } };
      return finishChoice(q, det, tips);
    },
    audit: function (q) {
      var right = q.choices[q.ans], g = q.g, n = q.n;
      if (q.kind === 'add-back') { if (right !== g + ' × ' + n + ' = ' + g * n) return 'back answer'; if (q.lv !== 4) return 'back at gold'; }
      else { var parts = right.split(' + ').map(Number); if (parts.length !== g || parts.some(function (x) { return x !== n; })) return 'addition answer'; if (q.kind === 'add-sym' ? q.lv !== 3 : q.lv > 2) return 'kind level'; }
      return figAudit(q);
    },
    board: function (q, R) {
      var p = otherPair(q, R, 3, 5, 2, 6), g = p[0], n = p[1];
      return { title: 'Groups and adding', steps: [
        { say: g + ' plates with ' + n + ' on each. Which addition matches?', ink: [title(g + ' groups of ' + n)].concat(plates(g), plateDots(g, same(g, n))) },
        { say: 'Write one ' + n + ' under every plate.', ink: plateLabs(g, same(g, n)) },
        { say: 'Join them with plus signs: ' + rep(n, g) + ' = ' + g * n + '.', ink: [T(300, 280, rep(n, g) + ' = ' + g * n, g > 4 ? 'lab' : 'big')] },
        { say: 'Not ' + g + ' + ' + n + ': that adds the number of plates to one plate.', ink: [T(120, 330, g + ' + ' + n, 'lab red'), { t: 'line', x1: 70, y1: 332, x2: 170, y2: 312, cls: 'cross' }] },
        { say: 'Adding ' + n + ', ' + g + ' times is the same as ' + g + ' × ' + n + '.', ink: [T(390, 330, g + ' × ' + n + ' = ' + g * n, 'lab good')] }] };
    }
  };

  /* ================= TIMES: what the × sign means ================= */
  fam.times = {
    make: function (lv, R) {
      var g, n;
      do { g = ri(2, lv <= 2 ? 6 : 9, R); n = ri(2, lv <= 2 ? 6 : 9, R); } while (g === n || !okPair(g, n));
      var q = { fam: 'times', lv: lv, g: g, n: n }, det, tips = {}, gn = g + ' × ' + n;
      tips['times-as-plus'] = gn + ' means ' + g + ' groups of ' + n + ', not ' + g + ' and ' + n + ' more. Adding ' + g + ' and ' + n + ' only makes ' + (g + n) + '.';
      if (lv === 1) {
        q.kind = 'times-pic'; q.key = 'tm1-' + g + 'x' + n;
        q.text = 'Which multiplication shows these groups?'; q.say = q.text;
        det = choiceQ(q, [{ t: gn, ok: true }, { t: g + ' + ' + n, tag: 'times-as-plus' }, { t: g + ' × ' + g, tag: 'slip' }], R);
        tips.slip = 'The first number is how many groups (' + g + '). The second is how many in each group (' + n + '). So it is ' + gn + '.';
        q.fig = figModel(1, function () { return grpEl(g, n); });
      } else if (lv === 2) {
        q.kind = 'times-words'; q.key = 'tm2-' + g + 'x' + n;
        q.text = 'Which means ' + g + ' groups of ' + n + '?'; q.say = q.text;
        det = choiceQ(q, [{ t: gn, ok: true }, { t: g + ' + ' + n, tag: 'times-as-plus' }, { t: '' + g + n, tag: 'joined-digits' }], R);
        tips['joined-digits'] = String(g) + n + ' just puts the digits side by side. ' + g + ' groups of ' + n + ' is written ' + gn + '.';
        q.fig = figModel(2, function () { return grpEl(g, n); });
      } else if (lv === 3) {
        q.kind = 'times-mean'; q.key = 'tm3-' + g + 'x' + n;
        q.text = 'What does ' + gn + ' mean?'; q.say = sp(q.text);
        det = choiceQ(q, [{ t: g + ' groups of ' + n, ok: true }, { t: g + ' and ' + n + ' more', tag: 'times-as-plus' }, { t: g + ' groups of ' + g, tag: 'slip' }], R);
        tips.slip = 'The second number tells how many in each group. ' + gn + ' means ' + g + ' groups of ' + n + '.';
        q.fig = null;
      } else {
        var nm = two(R), right = R() < 0.5;
        q.names = nm; q.kind = right ? 'times-who' : 'times-what'; q.key = 'tm4-' + q.kind + '-' + g + 'x' + n;
        if (right) {
          q.text = nm[0] + ' says ' + gn + ' = ' + (g + n) + '. ' + nm[1] + ' says ' + gn + ' = ' + g * n + '. Who is right?'; q.say = sp(q.text);
          det = choiceQ(q, [{ t: nm[1], ok: true }, { t: nm[0], tag: 'times-as-plus' }, { t: 'Both of them', tag: 'times-as-plus' }], R);
        } else {
          q.text = nm[0] + ' says ' + gn + ' = ' + (g + n) + '. What did ' + nm[0] + ' do?'; q.say = sp(q.text);
          det = choiceQ(q, [{ t: 'Added ' + g + ' and ' + n, ok: true }, { t: 'Made ' + g + ' groups of ' + n, tag: 'count-error' }, { t: 'Counted by ' + n + 's', tag: 'count-error' }], R);
          tips['count-error'] = g + ' groups of ' + n + ' makes ' + g * n + ', not ' + (g + n) + '. ' + nm[0] + ' got ' + (g + n) + ' by adding ' + g + ' and ' + n + '.';
        }
        q.fig = null;
      }
      tips['count-error'] = tips['count-error'] || gn + ' means ' + g + ' groups of ' + n + '. Count by ' + n + 's: ' + seq(n, Math.min(g, 3)).join(', ') + (g > 3 ? ', …' : '') + '.';
      q.explain = { steps: ['In ' + gn + ', the ' + g + ' tells how many groups.', 'The ' + n + ' tells how many in each group.', 'So ' + gn + ' means ' + g + ' groups of ' + n + ': ' + rep(n, g) + ' = ' + g * n + '.'], fig: { node: groupsPic(g, n) } };
      return finishChoice(q, det, tips);
    },
    audit: function (q) {
      var right = q.choices[q.ans], g = q.g, n = q.n, gn = g + ' × ' + n;
      var want = { 'times-pic': gn, 'times-words': gn, 'times-mean': g + ' groups of ' + n, 'times-who': q.names && q.names[1], 'times-what': 'Added ' + g + ' and ' + n }[q.kind];
      if (right !== want) return 'times answer ' + q.kind;
      if ({ 'times-pic': 1, 'times-words': 2, 'times-mean': 3, 'times-who': 4, 'times-what': 4 }[q.kind] !== q.lv) return 'kind level';
      return figAudit(q);
    },
    board: function (q, R) {
      var p = otherPair(q, R, 3, 5, 2, 6), g = p[0], n = p[1];
      return { title: 'What × means', steps: [
        { say: 'What does ' + g + ' times ' + n + ' mean?', ink: [title(g + ' × ' + n)] },
        { say: 'The first number, ' + g + ', is how many groups. Draw ' + g + ' plates.', ink: plates(g).concat([T(110, 46, g + ' groups', 'small')]) },
        { say: 'The second number, ' + n + ', is how many in each group.', ink: plateDots(g, same(g, n)).concat([T(490, 46, n + ' in each', 'small')]) },
        { say: 'Count by ' + n + 's: ' + seq(n, g).join(', ') + '.', ink: plateLabs(g, seq(n, g)) },
        { say: 'So ' + g + ' × ' + n + ' = ' + g * n + '. It is not ' + g + ' + ' + n + ' = ' + (g + n) + '.', ink: [final(g + ' × ' + n + ' = ' + g * n), T(510, 322, g + ' + ' + n, 'lab red'), { t: 'line', x1: 460, y1: 324, x2: 560, y2: 304, cls: 'cross' }] }] };
    }
  };

  /* ================= ARRAYS: how many in this array? ================= */
  fam.arrays = {
    make: function (lv, R) {
      var r, c;
      do { r = ri(2, [0, 5, 6, 7, 9][lv], R); c = ri(lv === 4 ? 4 : 2, [0, 7, 7, 9, 9][lv], R); } while (r === c || !okPair(r, c));
      var ctx = pick(ROWS, R), q = { fam: 'arrays', lv: lv, g: r, n: c, r: r, c: c, ans: r * c, key: 'ar-' + r + 'x' + c, thing: ctx[0] }, grid = lv === 4 && /tiles/.test(ctx[0]);
      if (lv === 1) { q.kind = 'array-help'; q.text = 'How many ' + ctx[0] + ' are in this array? Each row has ' + c + '.'; q.fig = { model: 'shown', node: function () { return rowArr(r, c, { rowLab: true }); } }; }
      else if (lv === 2) { q.kind = 'array-reveal'; q.text = 'How many ' + ctx[0] + ' are in this array?'; q.fig = { model: 'reveal', reveal: true, node: function () { var box = document.createElement('div'), b = document.createElement('button'), pic = rowArr(r, c); box.style.cssText = 'display:grid;gap:8px;justify-items:center;width:100%'; b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = '👀 Show me the rows'; b.onclick = function () { box.replaceChild(rowArr(r, c, { rowLab: true }), pic); b.remove(); }; box.appendChild(pic); box.appendChild(b); return box; } }; }
      else if (lv === 3) { q.kind = 'array-plain'; q.text = 'How many ' + ctx[0] + ' are in this array?'; q.fig = { model: 'plain', node: function () { return rowArr(r, c); } }; }
      else { q.kind = 'array-columns'; q.text = 'There are ' + ctx[0] + ' ' + ctx[1] + '. Count them by columns. How many ' + ctx[0] + '?'; q.fig = { model: 'plain', node: function () { return rowArr(r, c, { grid: grid }); } }; }
      q.say = sp(q.text);
      q.explain = { steps: lv === 4 ? ['Each column has ' + r + '. There are ' + c + ' columns.', 'Count by ' + r + 's: ' + seq(r, c).join(', ') + '.', 'So there are ' + q.ans + ': ' + c + ' × ' + r + ' = ' + q.ans + '.'] : ['Each row has ' + c + '. There are ' + r + ' rows.', 'Count by ' + c + 's: ' + seq(c, r).join(', ') + '.', 'So there are ' + q.ans + ': ' + r + ' × ' + c + ' = ' + q.ans + '.'], fig: { node: function () { return rowArr(r, c, { rowLab: true }); } } };
      return lv === 4 ? finish(q, function (v) { return detectTotal(c, r, v); }, totalTips(c, r, 'columns')) : finish(q, function (v) { return detectTotal(r, c, v); }, totalTips(r, c, 'rows'));
    },
    audit: function (q) {
      if (q.ans !== q.r * q.c) return 'answer';
      var m = q.fig && q.fig.model;
      if (q.lv === 1 && m !== 'shown') return 'level 1 row labels';
      if (q.lv === 2 && !(m === 'reveal' && q.fig.reveal)) return 'level 2 row labels behind a button';
      if (q.lv >= 3 && m !== 'plain') return 'levels 3-4 show the plain array';
      if (q.r > [0, 5, 6, 7, 9][q.lv] || q.c > [0, 7, 7, 9, 9][q.lv]) return 'size';
      return q.explain && q.explain.fig ? '' : 'no picture after a miss';
    },
    board: function (q, R) {
      var p = otherPair(q, R, 3, 5, 3, 7), r = p[0], c = p[1];
      return { title: 'Reading an array', steps: [
        { say: 'How many counters in this array?', ink: [title('How many?')].concat(arrDots(r, c)) },
        { say: 'Ring the first row. Each row has ' + c + '.', ink: [rowRing(r, c, 0)] },
        { say: 'There are ' + r + ' rows. Count by ' + c + 's, a row at a time: ' + seq(c, r).join(', ') + '.', ink: rowLabs(r, c) },
        { say: 'Counting one by one is slow and easy to slip on. Count by the rows.', ink: [T(120, 300, '1, 2, 3, 4…', 'small red'), { t: 'line', x1: 50, y1: 302, x2: 190, y2: 286, cls: 'cross' }] },
        { say: r + ' rows of ' + c + ' is ' + r * c + '. ' + r + ' × ' + c + ' = ' + r * c + '.', ink: [T(390, 316, r + ' × ' + c + ' = ' + r * c, 'big good')] }] };
    }
  };

  /* ================= ROWS: rows go across, columns go down ================= */
  fam.rows = {
    make: function (lv, R) {
      var r, c; do { r = ri(2, lv <= 2 ? 5 : 6, R); c = ri(2, lv <= 2 ? 6 : 8, R); } while (r === c || Math.abs(r - c) < 1);
      var q = { fam: 'rows', lv: lv, g: r, n: c, r: r, c: c }, det, tips;
      if (lv <= 2) {
        var askRows = R() < 0.5;
        q.kind = askRows ? 'rows-count' : 'rows-each'; q.key = 'rw-' + lv + '-' + q.kind + '-' + r + 'x' + c; q.ans = askRows ? r : c; q.places = ['o'];
        q.text = askRows ? 'How many rows does this array have?' : 'How many counters are in each row?'; q.say = q.text;
        q.fig = lv === 1 ? { model: 'shown', node: function () { return rowArr(r, c, { key: true }); } }
          : { model: 'reveal', reveal: true, node: function () { var box = document.createElement('div'), b = document.createElement('button'), pic = rowArr(r, c); box.style.cssText = 'display:grid;gap:8px;justify-items:center;width:100%'; b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = '👀 Which way is a row?'; b.onclick = function () { box.replaceChild(rowArr(r, c, { key: true }), pic); b.remove(); }; box.appendChild(pic); box.appendChild(b); return box; } };
        q.explain = { steps: ['Rows go across. Columns go down.', 'This array has ' + r + ' rows, and each row has ' + c + ' counters.', 'So the answer is ' + q.ans + '.'], fig: { node: function () { return rowArr(r, c, { key: true }); } } };
        tips = {
          'rows-cols': askRows ? 'That is how many are in each row. Rows go across ➡️: count them going down the side.' : 'That is how many rows there are. Count across one row ➡️.',
          'count-error': 'Rows go across ➡️ and columns go down ⬇️. ' + (askRows ? 'Count the rows down the side.' : 'Count the counters along one row.')
        };
        return finish(q, function (v) { return v === (askRows ? c : r) ? 'rows-cols' : 'count-error'; }, tips);
      }
      // level 3: which array shows r rows of c (pictures); gold: rows and columns given, as in a courtyard
      var gold = lv === 4;
      var other = c + 1 <= 9 && c + 1 !== r ? [r, c + 1] : [r, c - 1];
      q.kind = gold ? 'rows-cols-words' : 'rows-pick'; q.key = 'rw-' + lv + '-' + r + 'x' + c;
      q.text = gold ? 'A courtyard has tiles in ' + r + ' rows and ' + c + ' columns. Which array is it?' : 'Which array shows ' + r + ' rows of ' + c + '?'; q.say = q.text;
      // the choices are small arrays (choicesHtml); the words stay as the spoken text
      var mk = function (rr, cc, ok, tag) { return { t: rr + ' rows of ' + cc, ok: ok, tag: tag, rr: rr, cc: cc, html: smallArr(rr, cc) }; };
      det = choiceQ(q, [mk(r, c, true), mk(c, r, false, 'rows-cols'), mk(other[0], other[1], false, 'count-error')], R);
      q.fig = null;
      q.explain = { steps: ['Rows go across. Columns go down.', gold ? c + ' columns means ' + c + ' tiles in every row.' : r + ' rows of ' + c + ' means ' + r + ' rows going across, ' + c + ' in each.', 'So the array has ' + r + ' rows of ' + c + ': ' + r + ' × ' + c + ' = ' + r * c + '.'], fig: { node: function () { return rowArr(r, c, { key: true }); } } };
      tips = {
        'rows-cols': 'That array is turned: it has ' + c + ' rows of ' + r + '. Rows go across ➡️, so look for ' + r + ' rows' + (gold ? ' with ' + c + ' tiles in each.' : '.'),
        'count-error': 'Count the counters in one row of that array: it is not ' + c + '. We need ' + r + ' rows of ' + c + '.'
      };
      return finishChoice(q, det, tips);
    },
    audit: function (q) {
      if (q.lv <= 2) { if (q.ans !== (q.kind === 'rows-count' ? q.r : q.c)) return 'rows answer'; if (q.r === q.c) return 'square array'; var m = q.fig && q.fig.model; if (q.lv === 1 ? m !== 'shown' : m !== 'reveal') return 'rows model'; }
      else { var o = q.opts[q.ans]; if (o.rr !== q.r || o.cc !== q.c) return 'pick answer'; if (q.opts.some(function (x, i) { return i !== q.ans && x.rr * 100 + x.cc === q.r * 100 + q.c; })) return 'duplicate array'; }
      return q.explain && q.explain.fig ? '' : 'no picture after a miss';
    },
    board: function (q, R) {
      var p = otherPair(q, R, 2, 4, 3, 6), r = p[0], c = p[1], A = arrGeo(r, c), xl = A.x(0) - A.s / 2 - 16, yb = A.y(r - 1) + A.s / 2 + 16;
      return { title: 'Rows and columns', steps: [
        { say: 'Here is an array. Which way is a row?', ink: [title('Rows and columns')].concat(arrDots(r, c)) },
        { say: 'A row goes across. Ring the top row: it has ' + c + ' counters.', ink: [rowRing(r, c, 0), T(A.x(c - 1) + 70, A.y(0) + 8, c + ' in a row', 'small')] },
        { say: 'A column goes down. Count the rows down the side: there are ' + r + '.', ink: [{ t: 'line', x1: xl, y1: A.y(0) - 10, x2: xl, y2: A.y(r - 1) + 10, cls: 'hop' }, T(xl - 48, A.y(0) + (r - 1) * A.s / 2 + 8, r + ' rows', 'small')] },
        { say: 'It is not ' + c + ' rows of ' + r + ': that array would be turned on its side.', ink: [T(150, yb + 46, c + ' rows of ' + r, 'lab red'), { t: 'line', x1: 70, y1: yb + 48, x2: 230, y2: yb + 28, cls: 'cross' }] },
        { say: 'So it is ' + r + ' rows of ' + c + ': ' + r + ' × ' + c + ' = ' + r * c + '.', ink: [T(420, yb + 50, r + ' rows of ' + c, 'lab good')] }] };
    }
  };

  /* ================= SKIP: count by the group size ================= */
  fam.skip = {
    make: function (lv, R) {
      var k, n;
      do { n = lv === 1 ? pick([2, 3, 4, 5, 10], R) : ri(lv === 2 ? 2 : 3, lv === 2 ? 6 : 9, R); k = ri(lv === 1 ? 3 : 4, lv === 1 ? 6 : lv === 2 ? 6 : lv === 3 ? 7 : 9, R); if (lv === 4) n = ri(6, 9, R); } while (k * n > 99 || !okPair(k, n));
      var c = pick(GROUPS, R), q = { fam: 'skip', lv: lv, g: k, n: n, k: k }, s = seq(n, k), mid = lv === 4 && R() < 0.5;
      if (mid) { // gold: a gap in the middle
        var at = ri(2, k - 2, R); q.kind = 'skip-gap'; q.at = at; q.ans = s[at - 1]; q.key = 'sk-g' + n + '-' + k + '-' + at;
        var shown = s.slice(0, Math.min(k, at + 2)).map(function (x, i) { return i === at - 1 ? '?' : x; }).join(', ');
        q.text = 'Count by ' + n + 's. What number is missing? ' + shown; q.say = 'Count by ' + n + 's. What number is missing? ' + shown.replace('?', 'what number');
        q.fig = null;
        q.explain = { steps: ['Each jump adds ' + n + '.', s[at - 2] + ' + ' + n + ' = ' + s[at - 1] + '.', 'So the missing number is ' + s[at - 1] + '.'], fig: { node: groupsPic(at, n) } };
        return finish(q, function (v) { return v === s[at - 2] + 1 ? 'counts-all' : Math.abs(v - q.ans) === n ? 'slip' : 'count-error'; }, {
          'counts-all': 'Each step is a whole group of ' + n + ', not 1. Add ' + n + ' to ' + s[at - 2] + '.',
          'slip': 'Check where the gap is: it comes after ' + s[at - 2] + ' and before ' + s[at] + '.',
          'count-error': 'Each step adds ' + n + '. What is ' + s[at - 2] + ' + ' + n + '?'
        });
      }
      q.ans = k * n; q.key = 'sk-' + lv + '-' + n + '-' + k;
      if (lv === 4) { q.kind = 'skip-story'; q.text = k + ' ' + c[0] + ', with ' + n + ' ' + c[1] + ' in each. Count by ' + n + 's. How many ' + c[1] + '?'; }
      else { q.kind = 'skip-seq'; q.text = (lv === 3 ? 'Count by ' + n + 's. What comes next? ' : k + ' ' + c[0] + ', ' + n + ' ' + c[1] + ' in each. Count on. What comes next? ') + s.slice(0, -1).join(', ') + ', ?'; }
      q.say = sp(q.text);
      q.fig = lv <= 2 ? figModel(lv, function () { return grpEl(k, n); }) : null;
      q.explain = { steps: ['Each group has ' + n + '.', 'Count by ' + n + 's, one group at a time: ' + s.join(', ') + '.', 'So ' + k + ' groups of ' + n + ' is ' + q.ans + '.'], fig: { node: groupsPic(k, n) } };
      return finish(q, function (v) {
        if (v === (k - 1) * n + 1) return 'counts-all';
        if (v === k + n) return 'times-as-plus';
        if (Math.abs(v - q.ans) === n) return 'slip';
        return 'count-error';
      }, {
        'counts-all': 'You counted on by 1. Each step is a whole group: add ' + n + ' to ' + (k - 1) * n + '.',
        'times-as-plus': 'You added ' + k + ' and ' + n + '. Count by ' + n + 's, one count for each of the ' + k + ' groups.',
        'slip': 'Keep track of the groups: there are ' + k + ', so count by ' + n + 's ' + k + ' times.',
        'count-error': 'Each step adds ' + n + '. What is ' + (k - 1) * n + ' + ' + n + '?'
      });
    },
    audit: function (q) {
      if (q.kind === 'skip-gap') { if (q.ans !== q.at * q.n || q.lv !== 4) return 'gap answer'; }
      else if (q.ans !== q.k * q.n) return 'answer';
      if (q.lv === 1 && [2, 3, 4, 5, 10].indexOf(q.n) < 0) return 'level 1 counts by 2, 3, 4, 5 or 10';
      return figAudit(q);
    },
    board: function (q, R) {
      var p = otherPair(q, R, 3, 5, 3, 6), g = p[0], n = p[1], last = (g - 1) * n;
      return { title: 'Counting by groups', steps: [
        { say: g + ' bags with ' + n + ' in each. Count by ' + n + 's.', ink: [title('Count by ' + n + 's')].concat(plates(g), plateDots(g, same(g, n))) },
        { say: 'One group at a time: ' + seq(n, g - 1).join(', ') + '.', ink: plateLabs(g, seq(n, g - 1).concat([''])) },
        { say: 'Not ' + (last + 1) + '. That counts on by one, not by a group.', ink: [T(120, 312, String(last + 1), 'big red'), { t: 'line', x1: 80, y1: 316, x2: 160, y2: 280, cls: 'cross' }] },
        { say: 'Add one more group of ' + n + ': ' + last + ' + ' + n + ' = ' + g * n + '.', ink: plateLabs(g, seq(n, g).map(function (x, i) { return i === g - 1 ? x : ''; }), 'small good') },
        { say: g + ' groups of ' + n + ' is ' + g * n + ': ' + g + ' × ' + n + ' = ' + g * n + '.', ink: [T(380, 322, g + ' × ' + n + ' = ' + g * n, 'big good')] }] };
    }
  };

  /* ================= TWOWAYS: the same total by rows or by columns ================= */
  fam.twoways = {
    make: function (lv, R) {
      var r, c; do { r = ri(2, lv <= 2 ? 5 : 9, R); c = ri(2, lv <= 2 ? 7 : 9, R); } while (r === c || !okPair(r, c));
      var q = { fam: 'twoways', lv: lv, g: r, n: c, r: r, c: c }, det, tips, t = r * c;
      tips = { 'times-as-plus': r + ' + ' + c + ' adds the rows and the columns. Each column has ' + r + ', and there are ' + c + ' columns: ' + rep(r, Math.min(c, 3)) + (c > 3 ? ' …' : '') + '.' };
      if (lv <= 2) {
        q.kind = lv === 1 ? 'two-cols' : 'two-turn'; q.key = 'tw' + lv + '-' + r + 'x' + c;
        if (lv === 1) {
          q.text = 'Count this array by rows: ' + seq(c, r).join(', ') + '. Now count the same counters by columns. Which addition is that?'; q.say = q.text;
          det = choiceQ(q, [{ t: rep(r, c), ok: true }, { t: r + ' + ' + c, tag: 'times-as-plus' }, { t: rep(r, r), tag: 'slip' }], R);
          tips.slip = 'Count the columns: there are ' + c + ', so add ' + r + ' that many times.';
          q.fig = { model: 'shown', node: function () { return rowArr(r, c, { key: true }); } };
        } else {
          q.text = 'An array has ' + r + ' rows of ' + c + '. Turn it on its side. What does it show now?'; q.say = q.text;
          det = choiceQ(q, [{ t: c + ' rows of ' + r, ok: true }, { t: r + ' rows of ' + r, tag: 'slip' }, { t: (r + c) + ' rows of 1', tag: 'times-as-plus' }], R);
          tips.slip = 'Turning swaps rows and columns. The ' + c + ' columns become ' + c + ' rows, with ' + r + ' in each.';
          tips['times-as-plus'] = 'Turning does not add anything. The ' + c + ' columns become rows, each with ' + r + ': ' + c + ' rows of ' + r + '.';
          q.fig = figModel(2, function () { return rowArr(r, c, { key: true }); }, '👀 Show me the array');
        }
      } else if (lv === 3) {
        q.kind = 'two-swap'; q.key = 'tw3-' + r + 'x' + c;
        q.text = r + ' × ' + c + ' = ' + t + '. What is ' + c + ' × ' + r + '?'; q.say = sp(q.text);
        var off = t - Math.min(r, c);
        det = choiceQ(q, [{ t: String(t), ok: true }, { t: String(r + c), tag: 'times-as-plus' }, { t: String(off === r + c ? t + Math.min(r, c) : off), tag: 'turn-changes' }], R);
        tips['turn-changes'] = c + ' × ' + r + ' is the same array turned around. The counters do not change, so the total is still ' + t + '.';
        q.fig = null;
      } else {
        var nm = two(R), c0 = pick(GROUPS, R);
        if (R() < 0.5) {
          q.kind = 'two-who'; q.names = nm; q.key = 'tw4w-' + r + 'x' + c;
          q.text = nm[0] + ' says ' + r + ' × ' + c + ' and ' + c + ' × ' + r + ' make the same total. ' + nm[1] + ' says they are different. Who is right?'; q.say = sp(q.text);
          det = choiceQ(q, [{ t: nm[0], ok: true }, { t: nm[1], tag: 'turn-changes' }, { t: 'Neither of them', tag: 'turn-changes' }], R);
        } else {
          q.kind = 'two-plates'; q.key = 'tw4p-' + r + 'x' + c;
          q.text = r + ' ' + c0[0] + ' have ' + c + ' ' + c0[1] + ' each. The ' + c0[1] + ' go into an array instead. Which array shows them?'; q.say = sp(q.text);
          det = choiceQ(q, [{ t: r + ' rows of ' + c, ok: true }, { t: r + ' rows of ' + r, tag: 'slip' }, { t: (r + c) + ' rows of 1', tag: 'times-as-plus' }], R);
          tips.slip = 'One row for each of the ' + r + ' ' + c0[0] + ', and each row keeps ' + c + ': ' + r + ' rows of ' + c + '.';
          tips['times-as-plus'] = 'Nothing is added. One row for each of the ' + r + ' ' + c0[0] + ', with ' + c + ' in each row.';
        }
        tips['turn-changes'] = tips['turn-changes'] || r + ' × ' + c + ' and ' + c + ' × ' + r + ' are the same array turned around. Both are ' + t + '.';
        q.fig = null;
      }
      tips['count-error'] = tips['count-error'] || 'Rows or columns, it is the same counters: ' + r + ' rows of ' + c + ' or ' + c + ' columns of ' + r + ', ' + t + ' in all.';
      q.explain = { steps: ['By rows: ' + rep(c, Math.min(r, 4)) + (r > 4 ? ' + …' : '') + ' = ' + t + '.', 'By columns: ' + rep(r, Math.min(c, 4)) + (c > 4 ? ' + …' : '') + ' = ' + t + '.', 'Same counters, so ' + r + ' × ' + c + ' = ' + c + ' × ' + r + ' = ' + t + '.'], fig: { node: function () { return rowArr(r, c, { key: true }); } } };
      return finishChoice(q, det, tips);
    },
    audit: function (q) {
      var right = q.choices[q.ans], r = q.r, c = q.c;
      var want = { 'two-cols': rep(r, c), 'two-turn': c + ' rows of ' + r, 'two-swap': String(r * c), 'two-who': q.names && q.names[0], 'two-plates': r + ' rows of ' + c }[q.kind];
      if (right !== want) return 'twoways answer ' + q.kind;
      if (q.lv === 1 && !(q.fig && q.fig.model === 'shown')) return 'level 1 picture';
      if (q.lv === 2 && !(q.fig && q.fig.reveal)) return 'level 2 picture';
      if (q.lv >= 3 && q.fig) return 'level 3-4 no picture';
      return q.explain && q.explain.fig ? '' : 'no picture after a miss';
    },
    board: function (q, R) {
      var p = otherPair(q, R, 3, 4, 3, 6), r = p[0], c = p[1];
      return { title: 'Two ways to count', steps: [
        { say: 'One array, ' + r + ' rows of ' + c + '. Let’s count it two ways.', ink: [title(r + ' rows of ' + c)].concat(arrDots(r, c)) },
        { say: 'By rows: ' + seq(c, r).join(', ') + '.', ink: rowLabs(r, c) },
        { say: 'By columns: ' + seq(r, c).join(', ') + '.', ink: colLabs(r, c) },
        { say: 'Both ways make ' + r * c + '. So ' + r + ' × ' + c + ' and ' + c + ' × ' + r + ' are both ' + r * c + '.', ink: [final(r + ' × ' + c + ' = ' + c + ' × ' + r + ' = ' + r * c, 326)] }] };
    }
  };

  /* ================= APPLY: arrays in new places (a bar with pieces eaten, a photo line-up) ================= */
  fam.apply = {
    make: function (lv, R) {
      var q = { fam: 'apply', lv: lv }, r, c;
      if (lv <= 3) {
        do { r = ri(lv === 1 ? 2 : 3, lv === 1 ? 5 : 6, R); c = ri(lv === 1 ? 3 : 4, lv === 1 ? 6 : 8, R); } while (!okPair(r, c));
        q.r = r; q.c = c; q.g = r; q.n = c; q.ans = r * c; q.key = 'ap-' + lv + '-' + r + 'x' + c;
        var thing = pick([['chocolate bar', 'pieces', 'Someone ate some pieces!'], ['sheet of stamps', 'stamps', 'Some stamps are used.'], ['tray of ka’ak', 'ka’ak', 'Some ka’ak were eaten!']], R);
        q.kind = lv === 3 ? 'apply-words' : 'apply-bar'; q.thing = thing[1];
        if (lv === 3) { q.text = 'A ' + thing[0] + ' has ' + r + ' rows. The top row has ' + c + ' ' + thing[1] + '. ' + thing[2] + ' How many ' + thing[1] + ' were there at the start?'; q.fig = null; }
        else { q.text = 'A ' + thing[0] + '. ' + thing[2] + ' How many ' + thing[1] + ' were there at the start?'; q.fig = lv === 1 ? { model: 'shown', node: function () { return barEl(r, c, true); } } : { model: 'reveal', reveal: true, node: function () { var box = document.createElement('div'), b = document.createElement('button'), pic = barEl(r, c, false); box.style.cssText = 'display:grid;gap:8px;justify-items:center;width:100%'; b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = '👀 Show me the missing ' + thing[1]; b.onclick = function () { box.replaceChild(barEl(r, c, true), pic); b.remove(); }; box.appendChild(pic); box.appendChild(b); return box; } }; }
        q.say = sp(q.text.replace(/ka’ak/g, 'kaak'));
        q.explain = { steps: ['The top row shows ' + c + ' in each row. The side shows ' + r + ' rows.', 'Count by ' + c + 's: ' + seq(c, r).join(', ') + '.', 'So the whole had ' + q.ans + ': ' + r + ' × ' + c + ' = ' + q.ans + '.'], fig: { node: function () { return barEl(r, c, false, true); } } };
        var seen = r + c - 1;
        return finish(q, function (v) { if (v === seen) return 'counts-all'; if (v === r + c) return 'times-as-plus'; if (Math.abs(v - q.ans) <= 2) return 'counts-all'; if (Math.abs(v - q.ans) === c || Math.abs(v - q.ans) === r) return 'slip'; return 'count-error'; }, {
          'counts-all': lv === 3 ? 'The rows are all full at the start. Count by ' + c + 's, one count for each of the ' + r + ' rows.' : 'Count the whole ' + thing[0] + ', not just what is left: ' + r + ' full rows of ' + c + '. Count by ' + c + 's.',
          'times-as-plus': 'You added ' + r + ' and ' + c + '. There are ' + r + ' rows with ' + c + ' in each: count by ' + c + 's.',
          'slip': 'Check the rows: there are ' + r + ' rows of ' + c + '. Count by ' + c + 's exactly ' + r + ' times.',
          'count-error': 'Use the edges: ' + c + ' in each row, ' + r + ' rows. Count by ' + c + 's: ' + seq(c, Math.min(r, 3)).join(', ') + ', …'
        });
      }
      // gold: which line-up works for a class photo?
      var pairs = [[3, 6], [4, 6], [3, 8], [4, 5], [3, 7], [4, 7], [5, 6], [4, 8], [3, 9], [5, 7], [6, 7], [4, 9], [5, 8], [6, 8], [2, 8], [5, 9], [6, 9], [2, 7]], pr = pick(pairs, R), n = pr[0] * pr[1];
      r = pr[0]; c = pr[1]; q.r = r; q.c = c; q.g = r; q.n = c; q.total = n; q.kind = 'apply-photo'; q.key = 'ap4-' + n + '-' + r;
      var place = pick(['Seoul', 'Riyadh', 'Nairobi', 'Lima', 'Mumbai'], R);
      q.text = 'Sports day in ' + place + ': ' + n + ' children stand in equal rows for a photo. Which line-up uses every child?'; q.say = q.text;
      var near = [r, c + 1], uneven = [];
      for (var i = 0; i < r; i++) uneven.push(c + (i === 0 ? 1 : i === r - 1 ? -1 : 0));
      var det = choiceQ(q, [{ t: r + ' rows of ' + c, ok: true }, { t: near[0] + ' rows of ' + near[1], tag: 'count-error' }, { t: r + ' rows: ' + uneven.join(', '), tag: 'unequal-groups' }], R);
      q.fig = null;
      q.explain = { steps: [r + ' rows of ' + c + ' is ' + seq(c, r).join(', ') + ': ' + n + ' children.', near[0] + ' rows of ' + near[1] + ' needs ' + near[0] * near[1] + ' children, not ' + n + '.', 'Rows of ' + uneven.join(', ') + ' are not equal rows.'], fig: { node: function () { return rowArr(r, c); } } };
      return finishChoice(q, det, {
        'count-error': near[0] + ' rows of ' + near[1] + ' needs ' + near[0] * near[1] + ' children. Count by ' + near[1] + 's to check. We have ' + n + '.',
        'unequal-groups': 'That uses ' + n + ' children, but the rows are not equal: ' + uneven.join(', ') + '. Every row needs the same number.'
      });
    },
    audit: function (q) {
      if (q.kind === 'apply-photo') { var right = q.choices[q.ans], m = right.match(/^(\d+) rows of (\d+)$/); if (!m || +m[1] * +m[2] !== q.total || q.lv !== 4) return 'photo answer'; if (q.r < 2 || q.c < 2) return 'more than one row'; return q.explain.fig ? '' : 'no picture after a miss'; }
      if (q.ans !== q.r * q.c) return 'bar answer';
      var md = q.fig && q.fig.model;
      if (q.lv === 1 ? md !== 'shown' : q.lv === 2 ? md !== 'reveal' : q.fig) return 'bar model level';
      return q.explain && q.explain.fig ? '' : 'no picture after a miss';
    },
    board: function (q, R) {
      var p = otherPair(q, R, 3, 4, 4, 6), r = p[0], c = p[1], s = 40, x0 = 300 - c * s / 2, y0 = 80, ink = [], ghost = [];
      for (var i = 0; i < r; i++) for (var j = 0; j < c; j++) { var box = { t: 'rect', x: x0 + j * s + 3, y: y0 + i * s + 3, width: s - 6, height: s - 6, rx: 5, cls: (i === 0 || j === 0) ? 'ten' : 'axis' }; if (i === 0 || j === 0) ink.push(box); else ghost.push(box); }
      return { title: 'A bar with bites out', steps: [
        { say: 'Some pieces of this bar were eaten. How many pieces were in the whole bar?', ink: [title('The whole bar?')].concat(ink) },
        { say: 'Do not just count what is left: that is only ' + (r + c - 1) + '.', ink: [T(520, 120, String(r + c - 1), 'big red'), { t: 'line', x1: 490, y1: 124, x2: 550, y2: 86, cls: 'cross' }] },
        { say: 'The top row shows ' + c + ' in each row. The side shows ' + r + ' rows. Draw the missing pieces.', ink: ghost },
        { say: 'Count by ' + c + 's: ' + seq(c, r).join(', ') + '. ' + r + ' × ' + c + ' = ' + r * c + '.', ink: [final(r + ' × ' + c + ' = ' + r * c, 330)] }] };
    }
  };

  window.G23MdGroups = { fam: fam, lev: lev, fresh: fresh, ri: ri, pick: pick, shuffle: shuffle, rep: rep, seq: seq, sp: sp, boardAudit: boardAudit, figAudit: figAudit,
    // one skill = one family: make at the level from the score, a whiteboard on different numbers, the family's audit
    skill: function (id, f) {
      var F = fam[f];
      return { id: id,
        make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var q = F.make(lv, R); q.level = lv; return q; }, R, recent || []); },
        board: function (q, R) { return F.board(q, R); },
        audit: function (q) { return (q.fam !== f ? 'wrong family ' + q.fam : '') || F.audit(q); },
        boardAudit: function (B) { return boardAudit(B); } };
    } };
})();
