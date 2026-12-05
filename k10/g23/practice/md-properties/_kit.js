/* Shared kit for the md-properties Practice to 100 skills (g23/practice/md-properties/*.js): shortcuts that always work
   (3.OA.5). Exposed as window.G23MdProps. It holds the question makers of every family (turn, cut, part, split, zero,
   one, mistake, twoways, apply) so each skill file and the mixed review make the same questions, plus the contexts, the
   still pictures (G23Fig.array from g23/arrays.js with a cut line and part labels, two arrays side by side for a turn,
   two half arrays for a double, and plates drawn here), the reveal button for level 2, the lesson's misconception tags
   (no-commute, break-apart, adds, zero-one, skip-count, count-error; plus slip for an off-by-one), kind tips to the
   child, worked steps and the whiteboard sketches (arrays of dots with a red cut line, turned arrays, plates).
   Levels from the score: 1 (0-39) the picture is shown; 2 (40-69) the picture waits behind a button (where the picture
   is the question, it is shown plain and its labels wait behind the button); 3 (70-89) words and symbols only;
   4 (90-100, gold) contexts and harder forms (a factor from 11 to 15, big numbers times 0 and 1, always / sometimes /
   never). After a miss, explain.fig brings the picture back.
   fam[x].make(lv, R) -> question; fam[x].board(q, R) -> worked example on different numbers of the same kind;
   fam[x].audit(q) -> '' or what is wrong. Our own wording: no IXL text. */
(function () {
  var NAMES = ['Faisal', 'Noura', 'Omar', 'Reem', 'Lina', 'Yousef', 'Ji-woo', 'Arjun', 'Sofia', 'Daniel', 'Aisha', 'Mateo', 'Priya', 'Kenji', 'Amara', 'Hana', 'Tariq', 'Mei'];
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function fresh(gen, R, recent) { for (var g = 0; g < 200; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  function two(R) { var a = pick(NAMES, R), b; do { b = pick(NAMES, R); } while (b === a); return [a, b]; }
  function X(a, b) { return a + ' × ' + b; }
  function seq(n, k) { var a = []; for (var i = 1; i <= k; i++) a.push(i * n); return a; }
  function upTo(n, k) { return seq(n, Math.min(k, 4)).join(', ') + (k > 4 ? ', …' : ''); }
  function art(n) { return n === 8 || n === 11 || n === 18 ? 'An ' : 'A '; }
  // multiplying by repeated addition, for the audits (independent of the * in the makers)
  function mul(a, b) { var t = 0; for (var i = 0; i < a; i++) t += b; return t; }
  // the value of "7 × 5 + 7 × 3" or "7 × 5 + 3", for the audits
  function evalExpr(s) { return String(s).split(' + ').reduce(function (t, term) { return t + term.split(' × ').map(Number).reduce(function (x, y) { return mul(x, y); }, 1); }, 0); }
  // the spoken form: signs read aloud, a lone ? read as "what number"
  function sp(s) { return String(s).replace(/×/g, ' times ').replace(/\+/g, ' plus ').replace(/−/g, ' minus ').replace(/=/g, ' equals ').replace(/(^|\s)\?(?=\s*[.,]?\s*$)/g, '$1what number?').replace(/(^|\s)\?/g, '$1what number').replace(/ {2,}/g, ' ').trim(); }
  // facts worth asking: different factors, and a product far enough from the sum that a slip is not read as adding
  function okPair(a, b) { return a !== b && a * b - (a + b) >= 3; }
  function factPair(R, al, ah, bl, bh) { var a, b; do { a = ri(al, ah, R); b = ri(bl, bh, R); } while (!okPair(a, b)); return [a, b]; }

  /* ---------- still pictures (built only in the browser, inside fig.node()) ---------- */
  function phone() { return window.innerWidth < 520; }
  function dom(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstChild; }
  function stack(nodes, gap) { var d = document.createElement('div'); d.style.cssText = 'display:grid;gap:' + (gap == null ? 8 : gap) + 'px;justify-items:center;width:100%'; nodes.forEach(function (x) { if (x) d.appendChild(x); }); return d; }
  function side(nodes) { var d = document.createElement('div'); d.style.cssText = 'display:flex;gap:12px;justify-content:center;align-items:flex-end;flex-wrap:wrap;width:100%'; nodes.forEach(function (x) { if (x) d.appendChild(x); }); return d; }
  function cap(txt) { var p = document.createElement('p'); p.style.cssText = 'margin:0;font:800 ' + (phone() ? 15 : 17) + 'px/1.2 Nunito,system-ui,sans-serif;color:var(--nav);text-align:center'; p.textContent = txt; return p; }
  // cell size: a whole array fits the card (smaller when two pictures share it, and on a phone)
  function cellFor(r, c, small) {
    var ph = phone();
    var top = small ? (ph ? 16 : 22) : (ph ? 26 : 30), w = small ? (ph ? 110 : 180) : (ph ? 220 : 280), h = small ? (ph ? 70 : 110) : (ph ? 140 : 170);
    return Math.max(small ? 6 : 9, Math.min(top, Math.floor(w / c), Math.floor(h / r)));
  }
  function arrEl(r, c, o) {
    o = o || {}; var opts = { cell: o.cell || cellFor(r, c, o.small) };
    if (o.cut != null) opts.cut = o.cut;
    if (o.labels) { opts.topLabels = [o.cut, c - o.cut]; opts.leftLabel = String(r); }
    if (o.inside) opts.inside = o.inside;
    var n = dom(G23Fig.array(r, c, opts)); if (o.small || phone()) n.style.padding = o.small && phone() ? '6px' : '10px';
    return n;
  }
  function cutPic(a, b, p, labels, inside) { return function () { return arrEl(a, b, { cut: p, labels: labels, inside: inside ? [a * p, a * (b - p)] : null }); }; }
  // a turn: the array and the turned array side by side, each with a caption
  function pairPic(a, b, capA, capB) { return function () { var L = stack([arrEl(a, b, { small: true }), cap(capA)], 4), Rt = stack([arrEl(b, a, { small: true }), cap(capB)], 4); L.style.width = Rt.style.width = 'auto'; return side([L, Rt]); }; }
  // a double: the array as two equal halves, one above the other
  function halvesPic(h, b) { return function () { return stack([arrEl(h, b, { small: true }), arrEl(h, b, { small: true }), cap(X(h, b) + ' and ' + X(h, b) + ' again')], 6); }; }
  // a cut across the rows: the two parts one above the other
  function rowsPic(t, s, c) { return function () { return stack([arrEl(t, c, { small: true }), arrEl(s, c, { small: true }), cap(t + ' rows of ' + c + ' and ' + s + ' rows of ' + c)], 6); }; }
  // plates with n counters on each (n is 0 or 1 here), small enough that eight fit a phone
  function platesEl(g, n, note) {
    var ph = phone(), w = ph ? (g > 5 ? 52 : 60) : (g > 6 ? 62 : 74), d = ph ? 14 : 16, plates = '';
    for (var i = 0; i < g; i++) plates += '<div style="width:' + w + 'px;height:' + w + 'px;border:3px solid #CFC6B3;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;box-sizing:border-box">' + new Array(n + 1).join('<i style="display:block;width:' + d + 'px;height:' + d + 'px;border-radius:50%;background:#F2B544;border:1.5px solid #A87A2A"></i>') + '</div>';
    var fig = dom('<div class="gp-fig plates" role="img" aria-label="' + g + ' plates with ' + n + ' on each" style="gap:8px;padding:10px">' + plates + '</div>');
    return note ? stack([fig, cap(note)], 4) : fig;
  }
  function platesPic(g, n, note) { return function () { return platesEl(g, n, note); }; }
  function revealNode(model, label) {
    var box = document.createElement('div'), b = document.createElement('button');
    box.style.cssText = 'display:grid;gap:8px;justify-items:center;width:100%';
    b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = label || '👀 Show me a picture';
    b.onclick = function () { box.innerHTML = ''; box.appendChild(model()); };
    box.appendChild(b); return box;
  }
  // level 1: the picture is shown; level 2: a button that shows it; 3 and 4: none
  function figModel(lv, model, label) {
    if (lv === 1) return { model: 'shown', node: model };
    if (lv === 2) return { model: 'reveal', reveal: true, node: function () { return revealNode(model, label); } };
    return null;
  }
  // the picture is the question: level 1 shows it with its labels; level 2 shows it plain, the labels behind a button
  function figSwap(lv, plain, full, label) {
    if (lv === 1) return { model: 'shown', node: full };
    if (lv === 2) return { model: 'reveal', reveal: true, node: function () {
      var box = document.createElement('div'), b = document.createElement('button'), pic = plain();
      box.style.cssText = 'display:grid;gap:8px;justify-items:center;width:100%';
      b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = label || '👀 Show me the labels';
      b.onclick = function () { box.replaceChild(full(), pic); b.remove(); };
      box.appendChild(pic); box.appendChild(b); return box; } };
    return null;
  }
  function figAudit(q) {
    var m = q.fig ? q.fig.model : null;
    if (q.lv === 1 && m !== 'shown') return 'level 1 should show the picture';
    if (q.lv === 2 && !(m === 'reveal' && q.fig.reveal)) return 'level 2 should hide the picture behind a button';
    if (q.lv >= 3 && q.fig) return 'level ' + q.lv + ' should be words and symbols only';
    if (!q.explain || !q.explain.fig || typeof q.explain.fig.node !== 'function') return 'no picture after a miss';
    return '';
  }
  // which levels each kind belongs to
  function kindAudit(q, levels) { var l = levels[q.kind]; if (!l) return 'unknown kind ' + q.kind; return l.indexOf(q.lv) < 0 ? q.kind + ' at level ' + q.lv : ''; }

  /* ---------- answers, tags and tips ---------- */
  // give a dial question its check/detect/tip: the right answer is never tagged, every wrong one is
  function finish(q, det, tips) {
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; var t = det(v); return t && tips[t] ? t : 'count-error'; };
    q.tip = function (tag) { return tips[tag] || tips['count-error'] || ''; };
    q.places = q.places || (q.ans >= 100 ? ['h', 't', 'o'] : ['t', 'o']);
    q.tools = []; return q;
  }
  function choiceQ(q, opts, R, keep) { // opts: [{t, ok, tag}]
    if (!keep) opts = shuffle(opts, R);
    q.input = 'choice'; q.choices = opts.map(function (o) { return String(o.t); }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true); q.opts = opts;
    return function (i) { return opts[i] && !opts[i].ok ? opts[i].tag || 'count-error' : null; };
  }
  function finishChoice(q, det, tips) {
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { if (i === q.ans) return null; var t = det(i); return t && tips[t] ? t : 'count-error'; };
    q.tip = function (tag) { return tips[tag] || tips['count-error'] || ''; };
    q.tools = []; return q;
  }
  // a product found from a split: the lesson's detector (one part multiplied only, adding, a group too many, a slip)
  function detectSplit(a, b, p) {
    var k = b - p, ab = a * b;
    return function (v) {
      if (v === a * p + k || v === a * k + p || v === a * p || v === a * k) return 'break-apart';
      if (v === a + b) return 'adds';
      if (Math.abs(v - ab) === a || Math.abs(v - ab) === b) return 'skip-count';
      if (Math.abs(v - ab) === 1) return 'slip';
      return 'count-error';
    };
  }

  /* ---------- whiteboard (600 x 340) ---------- */
  function T(x, y, s, cls) { return { t: 'text', x: Math.round(x), y: Math.round(y), 'text-anchor': 'middle', cls: cls || 'lab', txt: String(s) }; }
  function title(s) { return T(300, 46, s, s.length <= 16 ? 'big' : 'lab'); }
  function final(s, y) { return T(300, y || 326, s, s.length <= 18 ? 'big good' : 'lab good'); }
  function range(a, b, f) { var out = []; for (var i = a; i < b; i++) out.push(f(i)); return out; }
  // a crossed-out wrong answer in red
  function wrong(x, y, s) { var w = String(s).length * 28 * 0.48; return [T(x, y, s, 'lab red'), { t: 'line', x1: Math.round(x - w / 2 - 4), y1: y + 2, x2: Math.round(x + w / 2 + 4), y2: y - 20, cls: 'cross' }]; }
  // one array of dots in the middle of the board, with room for labels on both sides and below
  function GA(r, c, cx, cy, W, H, smax) {
    cx = cx || 300; cy = cy || 158; W = W || 300; H = H || 130;
    var s = Math.min(smax || 34, W / Math.max(c - 1, 1), H / Math.max(r - 1, 1)), x0 = cx - (c - 1) * s / 2, y0 = cy - (r - 1) * s / 2;
    return { r: r, c: c, s: s, rad: Math.min(11, s * 0.32), x: function (j) { return x0 + j * s; }, y: function (i) { return y0 + i * s; }, left: x0 - s / 2, right: x0 + (c - 1) * s + s / 2, top: y0 - s / 2, bottom: y0 + (r - 1) * s + s / 2 };
  }
  function dotsIn(g, c0, c1, cls, r0, r1) { var out = []; r0 = r0 || 0; r1 = r1 == null ? g.r : r1; for (var i = r0; i < r1; i++) for (var j = c0; j < c1; j++) out.push({ t: 'circle', cx: Math.round(g.x(j)), cy: Math.round(g.y(i)), r: Math.round(g.rad * 10) / 10, cls: cls || 'one' }); return out; }
  function vCut(g, p) { var x = Math.round(g.x(p) - g.s / 2); return { t: 'line', x1: x, y1: Math.round(g.top - 6), x2: x, y2: Math.round(g.bottom + 6), cls: 'cross' }; }
  function hCut(g, h) { var y = Math.round(g.y(h) - g.s / 2); return { t: 'line', x1: Math.round(g.left - 6), y1: y, x2: Math.round(g.right + 6), y2: y, cls: 'cross' }; }
  function ringCols(g, c0, c1) { return { t: 'rect', x: Math.round(g.x(c0) - g.s / 2 + 2), y: Math.round(g.top + 2), width: Math.round((c1 - c0) * g.s - 4), height: Math.round(g.r * g.s - 4), rx: 10, cls: 'ring' }; }
  function leftLab(g, s1, s2) { var x = Math.max(62, g.left / 2); return [T(x, 150, s1, 'lab')].concat(s2 != null ? [T(x, 184, s2, 'small')] : []); }
  function rightLab(g, s1, s2, y) { var x = Math.min(538, (600 + g.right) / 2); y = y || 150; return [T(x, y, s1, 'lab')].concat(s2 != null ? [T(x, y + 34, s2, 'small')] : []); }
  // plates in a row (zero and one)
  function plateGeo(g) { var spc = Math.min(118, 560 / g); return { R: Math.min(50, spc / 2 - 6), cx: function (i) { return 300 + (i - (g - 1) / 2) * spc; }, cy: 150 }; }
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
  // a board example on different numbers: pick (r, c) until it differs from the question's
  function otherPair(q, R, rl, rh, cl, ch) {
    for (var t = 0; t < 100; t++) { var r = ri(rl, rh, R), c = ri(cl, ch, R); if (okPair(r, c) && !((r === q.a && c === q.b) || (r === q.b && c === q.a))) return [r, c]; }
    return q.a === 3 && q.b === 7 ? [4, 6] : [3, 7];
  }
  function otherN(q, R, lo, hi) { for (var t = 0; t < 50; t++) { var n = ri(lo, hi, R); if (n !== q.n) return n; } return q.n === lo ? hi : lo; }

  /* ---------- the boards (shared by the families) ---------- */
  // turn: an array, the turned array beside it, both the same counters
  function turnBoard(r, c) {
    var P = r * c;
    function G2(rr, cc, cx) { return GA(rr, cc, cx, 160, 170, 130, 30); }
    var L = G2(r, c, 160), Rt = G2(c, r, 440);
    return { title: 'Turn the array', steps: [
      { say: 'We know ' + X(r, c) + ' = ' + P + '. What is ' + X(c, r) + '?', ink: [title(X(r, c) + ' = ' + P)].concat(dotsIn(L, 0, c, 'one'), [T(160, L.bottom + 32, r + ' rows of ' + c, 'small')]) },
      { say: 'Turn the array. Now it has ' + c + ' rows of ' + r + '. No counters are added or taken away.', ink: [{ t: 'path', d: 'M 268 160 L 332 160 M 318 148 L 332 160 L 318 172', cls: 'hop' }].concat(dotsIn(Rt, 0, r, 'new'), [T(440, Rt.bottom + 32, c + ' rows of ' + r, 'small')]) },
      { say: 'It is not ' + r + ' + ' + c + ' = ' + (r + c) + '. Times means groups of, not adding.', ink: wrong(512, 46, r + ' + ' + c + ' = ' + (r + c)) },
      { say: 'Same counters, so ' + X(c, r) + ' = ' + P + ' too. No need to count again.', ink: [final(X(c, r) + ' = ' + X(r, c) + ' = ' + P)] }] };
  }
  // cut: an array, a red cut line, the two parts named, and the mistake of dropping the rows of the small part
  function cutBoard(r, c, p) {
    var k = c - p, g = GA(r, c);
    return { title: 'Cut the array', steps: [
      { say: 'Here is ' + X(r, c) + ': ' + r + ' rows of ' + c + '. Let’s cut it after ' + p + ' columns.', ink: [title(X(r, c))].concat(dotsIn(g, 0, c, 'one')) },
      { say: 'Draw the cut. The right part has the other ' + k + ' columns.', ink: [vCut(g, p)].concat(dotsIn(g, p, c, 'new')) },
      { say: 'The left part is ' + r + ' rows of ' + p + '. The right part is ' + r + ' rows of ' + k + '. Both parts keep all ' + r + ' rows.', ink: leftLab(g, X(r, p)).concat(rightLab(g, X(r, k))) },
      { say: 'Not ' + X(r, p) + ' + ' + k + '. The right part is not just ' + k + ': it has ' + r + ' rows of ' + k + '.', ink: wrong(300, 284, X(r, p) + ' + ' + k) },
      { say: 'So ' + X(r, c) + ' = ' + X(r, p) + ' + ' + X(r, k) + '.', ink: [final(X(r, c) + ' = ' + X(r, p) + ' + ' + X(r, k))] }] };
  }
  // one part: ring the right part, count it by its rows, and cross out "just k"
  function partBoard(r, c, p) {
    var k = c - p, g = GA(r, c);
    return { title: 'How many in one part?', steps: [
      { say: 'This ' + X(r, c) + ' array is cut after ' + p + ' columns. How many counters are in the right part?', ink: [title(X(r, c) + ', cut after ' + p)].concat(dotsIn(g, 0, c, 'one'), [vCut(g, p)]) },
      { say: 'Ring the right part. It has ' + k + (k === 1 ? ' column.' : ' columns.'), ink: [ringCols(g, p, c)].concat(dotsIn(g, p, c, 'new')) },
      { say: 'It still has all ' + r + ' rows, with ' + k + ' in each row: ' + X(r, k) + '.', ink: rightLab(g, X(r, k)) },
      { say: 'Not just ' + k + '. Count by ' + k + 's, one count for each row: ' + seq(k, r).join(', ') + '.', ink: wrong(300, 284, 'just ' + k) },
      { say: 'The right part has ' + r * k + ' counters.', ink: [final(X(r, k) + ' = ' + r * k)] }] };
  }
  // split: cut off an easy part, find both parts, add them
  function splitBoard(r, c, p) {
    var k = c - p, g = GA(r, c), A = r * p, B = r * k;
    return { title: 'Use two easy parts', steps: [
      { say: X(r, c) + ' is a hard fact. Let’s cut it into two easy parts.', ink: [title(X(r, c) + ' = ?')].concat(dotsIn(g, 0, c, 'one')) },
      { say: 'Cut after ' + p + ' columns: ' + X(r, p) + ' and ' + X(r, k) + '.', ink: [vCut(g, p)].concat(dotsIn(g, p, c, 'new')) },
      { say: X(r, p) + ' is ' + A + '. ' + X(r, k) + ' is ' + B + '. Both parts keep all ' + r + ' rows.', ink: leftLab(g, X(r, p), A).concat(rightLab(g, X(r, k), B)) },
      { say: 'Add the two parts: ' + A + ' + ' + B + ' = ' + (A + B) + '.', ink: [T(300, 284, A + ' + ' + B + ' = ' + (A + B), 'lab')] },
      { say: 'So ' + X(r, c) + ' = ' + (A + B) + '.', ink: [final(X(r, c) + ' = ' + (A + B))] }] };
  }
  // zero: empty plates, a 0 under each, and the mistake n × 0 = n
  function zeroBoard(g) {
    var G = plateGeo(g);
    return { title: 'Times 0', steps: [
      { say: g + ' plates, with 0 dates on each plate. What is ' + X(g, 0) + '?', ink: [title(X(g, 0) + ' = ?')].concat(range(0, g, function (i) { return { t: 'circle', cx: Math.round(G.cx(i)), cy: G.cy, r: Math.round(G.R), cls: 'ring' }; })) },
      { say: 'Count the dates on each plate: ' + range(0, g, function () { return '0'; }).join(', ') + '.', ink: range(0, g, function (i) { return T(G.cx(i), G.cy + G.R + 32, '0', 'small'); }) },
      { say: 'Not ' + g + '. That would need 1 date on every plate.', ink: wrong(300, 286, X(g, 0) + ' = ' + g) },
      { say: g + ' groups of nothing is nothing. ' + X(g, 0) + ' = 0.', ink: [final(X(g, 0) + ' = 0')] }] };
  }
  // one: one date on each plate, counted 1, 2, 3, and the mistake n × 1 = n + 1
  function oneBoard(g) {
    var G = plateGeo(g);
    return { title: 'Times 1', steps: [
      { say: g + ' plates, with 1 date on each plate. What is ' + X(g, 1) + '?', ink: [title(X(g, 1) + ' = ?')].concat(range(0, g, function (i) { return { t: 'circle', cx: Math.round(G.cx(i)), cy: G.cy, r: Math.round(G.R), cls: 'ring' }; })) },
      { say: 'Put 1 date on every plate.', ink: range(0, g, function (i) { return { t: 'circle', cx: Math.round(G.cx(i)), cy: G.cy, r: 10, cls: 'one' }; }) },
      { say: 'Count them: ' + seq(1, g).join(', ') + '.', ink: range(0, g, function (i) { return T(G.cx(i), G.cy + G.R + 32, i + 1, 'small'); }) },
      { say: 'Not ' + (g + 1) + '. Times 1 does not add 1.', ink: wrong(300, 286, X(g, 1) + ' = ' + (g + 1)) },
      { say: g + ' groups of 1 is ' + g + '. ' + X(g, 1) + ' = ' + g + '.', ink: [final(X(g, 1) + ' = ' + g)] }] };
  }
  // times means groups of: rows counted by c, and the sum crossed out
  function addsBoard(r, c) {
    var g = GA(r, c);
    return { title: 'Groups of, not adding', steps: [
      { say: X(r, c) + ' means ' + r + ' rows of ' + c + '.', ink: [title(X(r, c) + ' = ?')].concat(dotsIn(g, 0, c, 'one')) },
      { say: 'Count by ' + c + 's, one row at a time: ' + seq(c, r).join(', ') + '.', ink: range(0, r, function (i) { return T(g.right + 34, g.y(i) + 8, (i + 1) * c, 'small'); }) },
      { say: 'Not ' + r + ' + ' + c + ' = ' + (r + c) + '. That is far fewer counters than we can see.', ink: wrong(300, 286, r + ' + ' + c + ' = ' + (r + c)) },
      { say: r + ' groups of ' + c + ' is ' + r * c + '.', ink: [final(X(r, c) + ' = ' + r * c)] }] };
  }
  // a double: cut across the middle into two equal halves
  function twoBoard(a, b) {
    var h = a / 2, H = h * b, g = GA(a, b), yTop = (g.y(0) + g.y(h - 1)) / 2, yBot = (g.y(h) + g.y(a - 1)) / 2;
    return { title: 'Find it by doubling', steps: [
      { say: X(a, b) + ' is ' + a + ' rows of ' + b + '. Let’s find it a second way.', ink: [title(X(a, b) + ' = ?')].concat(dotsIn(g, 0, b, 'one')) },
      { say: 'Cut it across the middle: two equal halves of ' + h + ' rows.', ink: [hCut(g, h)].concat(dotsIn(g, 0, b, 'new', h, a)) },
      { say: 'Each half is ' + X(h, b) + ' = ' + H + '.', ink: [T(Math.min(538, (600 + g.right) / 2), yTop + 8, X(h, b) + ' = ' + H, 'small'), T(Math.min(538, (600 + g.right) / 2), yBot + 8, X(h, b) + ' = ' + H, 'small')] },
      { say: 'Double it: ' + H + ' + ' + H + ' = ' + 2 * H + '. Not just ' + H + ': that is only half.', ink: [T(300, 284, H + ' + ' + H + ' = ' + 2 * H, 'lab')] },
      { say: 'So ' + X(a, b) + ' = ' + 2 * H + '. A cut by columns gives the same answer.', ink: [final(X(a, b) + ' = ' + 2 * H)] }] };
  }

  var fam = {};

  /* ================= TURN: a turned fact has the same total ================= */
  var TURN_PLACES = [['Courtyard', 'tiles', 'in Riyadh'], ['Box', 'dates', 'from Al-Ahsa'], ['Block', 'seats', 'at a stadium in Madrid'], ['Tray', 'cupcakes', 'at the AISR bake sale'], ['Garden', 'plants', 'in Nairobi']];
  fam.turn = {
    levels: { 'turn-know': [1, 2], 'turn-dial': [3], 'turn-gap': [3], 'turn-big': [4], 'turn-compare': [4], 'turn-same': [4] },
    make: function (lv, R) {
      var q = { fam: 'turn', lv: lv }, pr, a, b, P, det, tips = {}, f;
      if (lv <= 2) {
        pr = factPair(R, 2, lv === 1 ? 6 : 9, 3, lv === 1 ? 7 : 9); a = pr[0]; b = pr[1]; P = a * b;
        q.a = a; q.b = b; q.kind = 'turn-know'; q.key = 'tk' + lv + '-' + a + 'x' + b;
        q.text = 'You know ' + X(a, b) + ' = ' + P + '. What is ' + X(b, a) + '?'; q.say = sp(q.text);
        var near = R() < 0.5 ? P + b : P - a; if (near === a + b || near === P) near = P + b;
        det = choiceQ(q, [{ t: String(P), ok: true }, { t: String(a + b), tag: 'adds' }, { t: String(near), tag: 'skip-count' }, { t: 'Count again to find out', tag: 'no-commute' }], R);
        q.fig = figModel(lv, pairPic(a, b, X(a, b) + ' = ' + P, X(b, a) + ' = ?'));
        tips = {
          'adds': 'Times means groups of, not adding. ' + X(b, a) + ' is ' + b + ' rows of ' + a + ': the same counters as ' + X(a, b) + ', so it is ' + P + '.',
          'skip-count': 'Turning an array keeps every counter. No row is added or taken away, so ' + X(b, a) + ' is still ' + P + '.',
          'no-commute': 'No need to count again! ' + X(b, a) + ' is the ' + X(a, b) + ' array turned around, so it is ' + P + ' too.'
        };
      } else if (lv === 3) {
        pr = factPair(R, 2, 9, 3, 9); a = pr[0]; b = pr[1]; P = a * b; q.a = a; q.b = b;
        if (R() < 0.5) {
          q.kind = 'turn-dial'; q.key = 'td-' + a + 'x' + b; q.ans = P;
          q.text = X(a, b) + ' = ' + P + '. Use it to find ' + X(b, a) + '.'; q.say = sp(q.text); q.eq = [X(b, a), '=', '?'];
          det = function (v) { if (v === a + b) return 'adds'; if (Math.abs(v - P) === a || Math.abs(v - P) === b) return 'skip-count'; if (Math.abs(v - P) === 1) return 'slip'; return 'count-error'; };
          tips = {
            'adds': 'Times means groups of, not adding. ' + X(b, a) + ' is the same as ' + X(a, b) + ', so it is ' + P + '.',
            'skip-count': 'Turning keeps every counter, so ' + X(b, a) + ' is exactly ' + P + '. No group is added or lost.',
            'slip': 'So close! ' + X(b, a) + ' has the same total as ' + X(a, b) + ': ' + P + '.'
          };
        } else {
          q.kind = 'turn-gap'; q.key = 'tg-' + a + 'x' + b; q.ans = a;
          q.text = 'Find the missing number: ' + X(a, b) + ' = ' + b + ' × ?'; q.say = sp(q.text); q.eq = [X(a, b), '=', b + ' × ?'];
          det = function (v) { if (v === b) return 'no-commute'; if (v === a + b) return 'adds'; return 'count-error'; };
          tips = {
            'no-commute': 'Turning swaps the two numbers. ' + X(a, b) + ' turned around is ' + X(b, a) + ', so the missing number is ' + a + '.',
            'adds': 'The missing number is a factor. ' + X(a, b) + ' and ' + X(b, a) + ' use the same two numbers, so it is ' + a + '.',
            'count-error': 'The missing number is a factor, not the total. ' + X(a, b) + ' = ' + X(b, a) + ', so it is ' + a + '.'
          };
        }
        q.fig = null;
      } else {
        f = R();
        if (f < 0.4) {
          a = ri(3, 9, R); b = ri(11, 15, R); P = a * b; q.a = a; q.b = b;
          q.kind = 'turn-big'; q.key = 'tb-' + a + 'x' + b; q.ans = P;
          var first = R() < 0.5; q.first = first;
          q.text = 'You know ' + (first ? X(a, b) : X(b, a)) + ' = ' + P + '. What is ' + (first ? X(b, a) : X(a, b)) + '?'; q.say = sp(q.text);
          det = function (v) { if (v === a + b) return 'adds'; if (Math.abs(v - P) === a || Math.abs(v - P) === b) return 'skip-count'; if (Math.abs(v - P) === 1) return 'slip'; return 'count-error'; };
          tips = {
            'adds': 'Times means groups of, not adding. The turned fact uses the same numbers, so it is ' + P + ' too.',
            'skip-count': 'Big numbers turn the same way. Turning keeps every counter, so the answer is still ' + P + '.',
            'slip': 'So close! Turning keeps the total: ' + P + '.'
          };
        } else if (f < 0.7) {
          pr = factPair(R, 3, 9, 3, 9); a = pr[0]; b = pr[1]; P = a * b; q.a = a; q.b = b;
          var pl = pick(TURN_PLACES, R); q.kind = 'turn-compare'; q.key = 'tc-' + pl[0] + a + 'x' + b;
          q.text = pl[0] + ' A ' + pl[2] + ' has ' + a + ' rows of ' + b + ' ' + pl[1] + '. ' + pl[0] + ' B has ' + b + ' rows of ' + a + '. Which has more ' + pl[1] + '?'; q.say = sp(q.text);
          det = choiceQ(q, [{ t: pl[0] + ' A', tag: 'no-commute' }, { t: pl[0] + ' B', tag: 'no-commute' }, { t: 'They have the same', ok: true }], R, true);
          tips = { 'no-commute': a + ' rows of ' + b + ' turned around is ' + b + ' rows of ' + a + '. Same ' + pl[1] + ', just turned: both have ' + P + '.' };
        } else {
          pr = factPair(R, 3, 9, 3, 9); a = pr[0]; b = pr[1]; P = a * b; q.a = a; q.b = b;
          q.kind = 'turn-same'; q.key = 'ts-' + a + 'x' + b;
          q.text = 'Which has the same answer as ' + X(a, b) + '?'; q.say = sp(q.text);
          det = choiceQ(q, [{ t: X(b, a), ok: true }, { t: a + ' + ' + b, tag: 'adds' }, { t: X(b, b), tag: 'count-error' }, { t: X(a, a), tag: 'count-error' }], R);
          tips = {
            'adds': 'Times is not adding: ' + a + ' + ' + b + ' is only ' + (a + b) + '. Turn ' + X(a, b) + ' around to get ' + X(b, a) + '.',
            'count-error': 'Turn ' + X(a, b) + ' around: swap the two numbers to get ' + X(b, a) + '. Both are ' + P + '.'
          };
        }
        q.fig = null;
      }
      tips['count-error'] = tips['count-error'] || X(b, a) + ' has the same counters as ' + X(a, b) + '. Both are ' + P + '.';
      q.explain = { steps: [X(a, b) + ' is ' + a + ' rows of ' + b + '. ' + X(b, a) + ' is ' + b + ' rows of ' + a + '.', 'Turn one array and you get the other. No counters are added or taken away.', 'So ' + X(b, a) + ' = ' + X(a, b) + ' = ' + P + '.'],
        fig: { node: pairPic(a, b, a + ' rows of ' + b, b + ' rows of ' + a) } };
      return q.input === 'choice' ? finishChoice(q, det, tips) : finish(q, det, tips);
    },
    audit: function (q) {
      var a = q.a, b = q.b, P = mul(a, b), r = q.input === 'choice' ? q.choices[q.ans] : q.ans, want;
      if (mul(b, a) !== P) return 'turn product';
      want = { 'turn-know': String(P), 'turn-dial': P, 'turn-gap': a, 'turn-big': P, 'turn-compare': 'They have the same', 'turn-same': X(b, a) }[q.kind];
      if (r !== want) return 'turn answer ' + q.kind;
      return kindAudit(q, fam.turn.levels) || figAudit(q);
    },
    board: function (q, R) { var p = otherPair(q, R, 2, 4, 3, 6); return turnBoard(p[0], p[1]); }
  };

  /* ================= CUT: name the two parts of a cut array ================= */
  fam.cut = {
    levels: { 'cut-pic': [1, 2], 'cut-words': [3], 'cut-not': [4], 'cut-rows': [4] },
    make: function (lv, R) {
      var q = { fam: 'cut', lv: lv }, a, b, p, k, det, tips;
      if (lv <= 3) {
        a = ri(3, lv === 1 ? 6 : 9, R); b = ri(6, 9, R); p = lv === 3 && R() < 0.4 ? 2 : 5; k = b - p;
        q.a = a; q.b = b; q.p = p; q.k = k; q.kind = lv === 3 ? 'cut-words' : 'cut-pic'; q.key = 'c' + lv + '-' + a + 'x' + b + '-' + p;
        q.text = lv === 3 ? art(a) + X(a, b) + ' array is cut after ' + p + ' columns. Which shows the two parts?' : 'This ' + X(a, b) + ' array is cut into two parts. Which shows the two parts?';
        q.say = sp(q.text);
        var wrongCut = k >= 2 ? X(a, p + 1) + ' + ' + X(a, k - 1) : X(a, p - 1) + ' + ' + X(a, k + 1);
        var opts = [{ t: X(a, p) + ' + ' + X(a, k), ok: true }, { t: X(a, p) + ' + ' + k, tag: 'break-apart' }, { t: wrongCut, tag: 'count-error' }];
        if (p !== a) opts.push({ t: X(a, p) + ' + ' + X(p, k), tag: 'break-apart' });
        det = choiceQ(q, opts, R);
        q.fig = figSwap(lv, cutPic(a, b, p, false), cutPic(a, b, p, true));
        tips = {
          'break-apart': 'The right part keeps all ' + a + ' rows. It is ' + a + ' rows of ' + k + ', so it is ' + X(a, k) + '.',
          'count-error': 'Count the columns on each side of the cut: ' + p + ' on the left and ' + k + ' on the right. Each part has all ' + a + ' rows.'
        };
        q.explain = { steps: ['The cut is after ' + p + ' columns, so the left part is ' + a + ' rows of ' + p + ': ' + X(a, p) + '.', 'The right part has the other ' + k + (k === 1 ? ' column' : ' columns') + ', and all ' + a + ' rows: ' + X(a, k) + '.', 'So ' + X(a, b) + ' = ' + X(a, p) + ' + ' + X(a, k) + '.'], fig: { node: cutPic(a, b, p, true) } };
        return finishChoice(q, det, tips);
      }
      q.fig = null;
      if (R() < 0.5) { // which is NOT a way to break it apart?
        a = ri(4, 9, R); b = ri(7, 9, R); var p2 = pick([2, 3, 4].filter(function (x) { return x !== b - 5; }), R), ab = a * b;
        q.a = a; q.b = b; q.p = 5; q.p2 = p2; q.kind = 'cut-not'; q.key = 'cn-' + a + 'x' + b + '-' + p2;
        q.text = 'Which is NOT a way to break apart ' + X(a, b) + '?'; q.say = sp(q.text);
        var bad = X(a, 5) + ' + ' + (b - 5);
        det = choiceQ(q, [{ t: X(a, 5) + ' + ' + X(a, b - 5), tag: 'count-error' }, { t: X(a, p2) + ' + ' + X(a, b - p2), tag: 'count-error' }, { t: bad, ok: true }], R);
        tips = { 'count-error': 'That one works: both parts keep all ' + a + ' rows, and they add up to ' + ab + '. The one that does not work is ' + bad + ': its small part lost its rows.' };
        q.explain = { steps: [X(a, 5) + ' + ' + X(a, b - 5) + ' = ' + a * 5 + ' + ' + a * (b - 5) + ' = ' + ab + '.', X(a, p2) + ' + ' + X(a, b - p2) + ' = ' + a * p2 + ' + ' + a * (b - p2) + ' = ' + ab + '.', bad + ' = ' + (a * 5 + b - 5) + ', not ' + ab + '. The small part needs all ' + a + ' rows.'], fig: { node: cutPic(a, b, 5, true) } };
        return finishChoice(q, det, tips);
      }
      // a cut across the rows
      var r, c, t, s;
      do { r = ri(5, 9, R); c = ri(3, 8, R); t = ri(2, r - 2, R); s = r - t; } while (r === c || t === s);
      q.a = r; q.b = c; q.t = t; q.s = s; q.kind = 'cut-rows'; q.key = 'cr-' + r + 'x' + c + '-' + t;
      q.text = art(r) + X(r, c) + ' array has ' + r + ' rows of ' + c + '. It is cut across, after ' + t + ' rows. Which shows the two parts?'; q.say = sp(q.text);
      det = choiceQ(q, [{ t: X(t, c) + ' + ' + X(s, c), ok: true }, { t: X(t, c) + ' + ' + s, tag: 'break-apart' }, { t: X(t, c) + ' + ' + X(r, c), tag: 'count-error' }], R);
      tips = {
        'break-apart': 'The bottom part has ' + s + ' rows, and each row still has ' + c + '. So it is ' + X(s, c) + ', not just ' + s + '.',
        'count-error': 'After the cut, the bottom part has only the rows that are left: ' + r + ' − ' + t + ' = ' + s + ' rows of ' + c + '.'
      };
      q.explain = { steps: ['The top part is ' + t + ' rows of ' + c + ': ' + X(t, c) + '.', 'The bottom part has the other ' + s + ' rows, each with ' + c + ': ' + X(s, c) + '.', 'So ' + X(r, c) + ' = ' + X(t, c) + ' + ' + X(s, c) + '.'], fig: { node: rowsPic(t, s, c) } };
      return finishChoice(q, det, tips);
    },
    audit: function (q) {
      var right = q.choices[q.ans], whole = mul(q.a, q.b);
      if (q.kind === 'cut-pic' || q.kind === 'cut-words') { if (right !== X(q.a, q.p) + ' + ' + X(q.a, q.b - q.p) || evalExpr(right) !== whole) return 'cut answer'; if (q.kind === 'cut-words' && q.text.indexOf('after ' + q.p + ' columns') < 0) return 'cut words'; }
      else if (q.kind === 'cut-not') { var odd = q.choices.filter(function (c) { return evalExpr(c) !== whole; }); if (odd.length !== 1 || odd[0] !== right) return 'not-a-way answer'; }
      else if (q.kind === 'cut-rows') { var good = q.choices.filter(function (c) { return evalExpr(c) === whole; }); if (good.length !== 1 || good[0] !== right || right.indexOf(X(q.t, q.b)) !== 0) return 'row cut answer'; }
      return kindAudit(q, fam.cut.levels) || figAudit(q);
    },
    board: function (q, R) { var p = otherPair(q, R, 3, 5, 6, 8); return cutBoard(p[0], p[1], 5); }
  };

  /* ================= PART: how many counters in one part after the cut ================= */
  var REST = [
    { place: 'A school garden in Nairobi', thing: 'plants', done: 'waters the first P plants in every row', left: 'still need water' },
    { place: 'A big window in Seoul', thing: 'panes', done: 'cleans the first P panes in every row', left: 'are still to clean' },
    { place: 'A majlis in Riyadh', thing: 'cushions', done: 'puts covers on the first P cushions in every row', left: 'still need a cover' },
    { place: 'A block of seats at a stadium in Madrid', thing: 'seats', done: 'Fans fill the first P seats in every row', left: 'are still empty' },
    { place: 'The AISR hall', thing: 'chairs', done: 'puts a programme on the first P chairs in every row', left: 'still need a programme' },
    { place: 'A box of dates from Al-Ahsa', thing: 'dates', done: 'eats the first P dates in every row', left: 'are left' }];
  function restText(ctx, nm, a, b, p) { var done = ctx.done.replace('P', p); return ctx.place + ' has ' + a + ' rows of ' + b + ' ' + ctx.thing + '. ' + (/^[A-Z]/.test(done) ? done : nm + ' ' + done) + '. How many ' + ctx.thing + ' ' + ctx.left + '?'; }
  fam.part = {
    levels: { 'part-pic': [1, 2], 'part-right': [3], 'part-left': [3], 'part-story': [4] },
    make: function (lv, R) {
      var q = { fam: 'part', lv: lv }, a, b, p, k, m, other, sideW;
      if (lv <= 2) {
        a = ri(3, lv === 1 ? 6 : 9, R); b = ri(6, 9, R); p = 5; k = b - 5;
        q.kind = 'part-pic'; q.key = 'p' + lv + '-' + a + 'x' + b;
        q.text = 'This ' + X(a, b) + ' array is cut after ' + p + ' columns. How many counters are in the right part?';
        q.fig = figSwap(lv, cutPic(a, b, p, false), cutPic(a, b, p, true)); m = k; other = p; sideW = 'right';
      } else if (lv === 3) {
        a = ri(3, 9, R); b = ri(6, 9, R); p = R() < 0.3 ? 2 : 5; k = b - p;
        var right = R() < 0.6; m = right ? k : p; other = right ? p : k; sideW = right ? 'right' : 'left';
        q.kind = right ? 'part-right' : 'part-left'; q.key = 'p3-' + sideW + a + 'x' + b + '-' + p;
        q.text = art(a) + X(a, b) + ' array is cut after ' + p + ' columns. How many counters are in the ' + sideW + ' part?'; q.fig = null;
      } else {
        a = ri(3, 9, R); b = ri(7, 12, R); p = b > 10 && R() < 0.6 ? 10 : 5; k = b - p; m = k; other = p; sideW = 'right';
        var ctx = pick(REST, R), nm = pick(NAMES, R); q.ctx = ctx.thing;
        q.kind = 'part-story'; q.key = 'p4-' + ctx.thing + a + 'x' + b + '-' + p;
        q.text = restText(ctx, nm, a, b, p); q.fig = null;
      }
      q.a = a; q.b = b; q.p = p; q.k = k; q.m = m; q.ans = a * m; q.say = sp(q.text);
      var tips = {
        'break-apart': 'The part keeps all ' + a + ' rows. It is ' + a + ' rows of ' + m + ', not just ' + m + '. Count by ' + m + 's: ' + upTo(m, a) + '.',
        'adds': 'Times means groups of. The part is ' + a + ' rows of ' + m + ': ' + X(a, m) + '. Count by ' + m + 's.',
        'skip-count': 'Check the rows: there are ' + a + ', so count by ' + m + 's exactly ' + a + ' times.',
        'count-error': 'Look only at the ' + (q.kind === 'part-story' ? 'part that is not done yet' : sideW + ' part') + ': ' + a + ' rows of ' + m + '. Count by ' + m + 's: ' + upTo(m, a) + '.'
      };
      q.explain = { steps: ['The cut is after ' + p + ' columns. The ' + (sideW === 'right' ? 'right part has the other ' + k : 'left part has ' + p) + (m === 1 ? ' column.' : ' columns.'), 'It keeps all ' + a + ' rows, so it is ' + X(a, m) + '.', 'Count by ' + m + 's: ' + seq(m, a).join(', ') + '. The part has ' + a * m + '.'], fig: { node: cutPic(a, b, p, true) } };
      return finish(q, function (v) {
        if (v === m) return 'break-apart';
        if (v === a * other || v === a * b) return 'count-error';
        if (v === a + m) return 'adds';
        if (Math.abs(v - a * m) === a) return 'skip-count';
        return 'count-error';
      }, tips);
    },
    audit: function (q) {
      var cols = q.kind === 'part-left' ? q.p : q.b - q.p;
      if (q.ans !== mul(q.a, cols)) return 'part answer';
      if (q.kind === 'part-story' && q.text.indexOf(q.a + ' rows of ' + q.b) < 0) return 'story numbers';
      return kindAudit(q, fam.part.levels) || figAudit(q);
    },
    board: function (q, R) { var p = otherPair(q, R, 3, 5, 6, 8); return partBoard(p[0], p[1], 5); }
  };

  /* ================= SPLIT: find a hard fact from two easy parts ================= */
  var SPLIT_STORY = [['A courtyard in Riyadh', 'tiles'], ['A majlis', 'cushions'], ['A car park at the mall', 'cars'], ['A school garden in Nairobi', 'plants'], ['A block at a stadium in Madrid', 'seats']];
  fam.split = {
    levels: { 'split-pic': [1], 'split-eq': [2, 3], 'split-big': [4], 'split-story': [4] },
    make: function (lv, R) {
      var q = { fam: 'split', lv: lv }, a, b, p, k;
      if (lv === 4 && R() < 0.6) {
        a = ri(3, 9, R); b = ri(11, 14, R); p = 10; k = b - 10;
        q.kind = 'split-big'; q.key = 'sb-' + a + 'x' + b;
        q.text = 'Break ' + b + ' into 10 and ' + k + '. What is ' + X(a, b) + '?'; q.eq = [X(a, b), '=', X(a, 10) + ' + ' + X(a, k), '=', '?'];
      } else if (lv === 4) {
        a = ri(6, 9, R); b = ri(6, 9, R); if (a === b) b = a === 9 ? 8 : a + 1; p = 5; k = b - 5;
        var st = pick(SPLIT_STORY, R); q.kind = 'split-story'; q.key = 'ss-' + st[1] + a + 'x' + b;
        q.text = st[0] + ' has ' + a + ' rows of ' + b + ' ' + st[1] + '. Use ' + X(a, 5) + ' + ' + X(a, k) + ' to find how many ' + st[1] + ' there are.';
      } else {
        a = ri(3, lv === 1 ? 6 : 9, R); b = ri(6, 9, R); if (a === b) b = b === 9 ? 8 : b + 1;
        p = lv === 3 && R() < 0.35 ? 2 : 5; k = b - p;
        if (lv === 1) { q.kind = 'split-pic'; q.text = X(a, p) + ' is ' + a * p + '. ' + X(a, k) + ' is ' + a * k + '. What is ' + X(a, b) + '?'; q.eq = [X(a, b), '=', '?']; }
        else { q.kind = 'split-eq'; q.text = 'Use the two parts. What is ' + X(a, b) + '?'; q.eq = [X(a, b), '=', X(a, p) + ' + ' + X(a, k), '=', '?']; }
        q.key = 's' + lv + '-' + a + 'x' + b + '-' + p;
      }
      q.a = a; q.b = b; q.p = p; q.k = k; q.ans = a * b; q.say = sp(q.text);
      var A = a * p, B = a * k;
      q.fig = lv <= 2 ? figModel(lv, cutPic(a, b, p, true, true)) : null;
      var tips = {
        'break-apart': 'Both parts need all ' + a + ' rows: ' + X(a, p) + ' = ' + A + ' and ' + X(a, k) + ' = ' + B + '. Then add both parts.',
        'adds': 'Times means groups of, not adding. Work out each part, then add the two parts.',
        'skip-count': 'Check each part: ' + X(a, p) + ' = ' + A + ' and ' + X(a, k) + ' = ' + B + '. Then add them.',
        'slip': 'So close! Add the two parts again: ' + A + ' + ' + B + '.',
        'count-error': 'Work out each part first: ' + X(a, p) + ' = ' + A + ' and ' + X(a, k) + ' = ' + B + '. Then add them.'
      };
      q.explain = { steps: [X(a, p) + ' = ' + A + '.', X(a, k) + ' = ' + B + '.', 'Add the parts: ' + A + ' + ' + B + ' = ' + (A + B) + '. So ' + X(a, b) + ' = ' + (A + B) + '.'], fig: { node: cutPic(a, b, p, true, true) } };
      return finish(q, detectSplit(a, b, p), tips);
    },
    audit: function (q) {
      if (q.ans !== mul(q.a, q.p) + mul(q.a, q.b - q.p) || q.ans !== mul(q.a, q.b)) return 'split answer';
      if (q.eq && q.eq.length === 5 && evalExpr(q.eq[2]) !== q.ans) return 'split equation';
      return kindAudit(q, fam.split.levels) || figAudit(q);
    },
    board: function (q, R) {
      if (q.kind === 'split-big') { var a = otherN({ n: q.a }, R, 3, 5), b = ri(11, 13, R); if (b === q.b && a === q.a) b = 12; return splitBoard(a, b, 10); }
      var p = otherPair(q, R, 3, 6, 6, 9); return splitBoard(p[0], p[1], 5);
    }
  };

  /* ================= ZERO and ONE ================= */
  var PLATES = [['plates', 'dates', 'on'], ['bowls', 'apples', 'in'], ['baskets', 'oranges', 'in'], ['trays', "ma'amoul", 'on'], ['boxes', 'pencils', 'in']];
  function spk(s) { return sp(s).replace(/ma'amoul/g, 'ma-MOOL'); }
  fam.zero = {
    levels: { 'zero-pic': [1, 2], 'zero-sym': [3], 'zero-big': [4] },
    make: function (lv, R) {
      var q = { fam: 'zero', lv: lv }, n, expr;
      if (lv <= 2) {
        n = ri(2, lv === 1 ? 6 : 8, R); var pl = pick(PLATES, R); expr = X(n, 0); q.zeroFirst = false;
        q.kind = 'zero-pic'; q.key = 'z' + lv + '-' + pl[0] + n;
        q.text = lv === 1 ? n + ' ' + pl[0] + ', with 0 ' + pl[1] + ' ' + pl[2] + ' each. What is ' + expr + '?' : 'What is ' + expr + '? Think of ' + n + ' empty ' + pl[0] + '.';
        q.fig = figModel(lv, platesPic(n, 0));
      } else {
        n = lv === 3 ? ri(2, 12, R) : ri(13, 999, R); q.zeroFirst = R() < 0.5; expr = q.zeroFirst ? X(0, n) : X(n, 0);
        q.kind = lv === 3 ? 'zero-sym' : 'zero-big'; q.key = 'z' + lv + '-' + expr;
        q.text = 'What is ' + expr + '?'; q.fig = null;
        if (lv === 4) q.places = ['h', 't', 'o'];
      }
      q.n = n; q.expr = expr; q.ans = 0; q.eq = [expr, '=', '?']; q.say = spk(q.text);
      var why = q.zeroFirst ? expr + ' means 0 groups of ' + n + '. With no groups, there is nothing: 0.' : expr + ' means ' + n + ' groups of 0. Every group is empty, so there are 0 in all.';
      var tips = {
        'zero-one': 'Times 0 is not like adding 0. ' + why,
        'count-error': 'Any number times 0 is 0. ' + why
      };
      q.explain = { steps: [q.zeroFirst ? expr + ' is 0 groups of ' + n + '.' : expr + ' is ' + n + ' groups of 0.', q.zeroFirst ? 'There are no groups at all, so there is nothing to count.' : 'Each group has nothing in it.', 'So ' + expr + ' = 0.'], fig: { node: platesPic(Math.min(n, 6), 0, 'Every plate is empty: 0 in all') } };
      return finish(q, function (v) { if (v === n || v === 1) return 'zero-one'; return 'count-error'; }, tips);
    },
    audit: function (q) {
      if (q.ans !== mul(q.n, 0) || q.ans !== 0) return 'zero answer';
      if (q.places.length < String(q.n).length && q.lv === 4) return 'the dial must fit the wrong answer ' + q.n;
      return kindAudit(q, fam.zero.levels) || figAudit(q);
    },
    board: function (q, R) { return zeroBoard(otherN(q, R, 3, 5)); }
  };
  fam.one = {
    levels: { 'one-pic': [1, 2], 'one-sym': [3], 'one-big': [4] },
    make: function (lv, R) {
      var q = { fam: 'one', lv: lv }, n, expr;
      if (lv <= 2) {
        n = ri(2, lv === 1 ? 7 : 9, R); var pl = pick(PLATES, R); expr = X(n, 1); q.oneFirst = false;
        q.kind = 'one-pic'; q.key = 'o' + lv + '-' + pl[0] + n;
        q.text = lv === 1 ? n + ' ' + pl[0] + ', with 1 ' + pl[1].replace(/s$/, '') + ' ' + pl[2] + ' each. What is ' + expr + '?' : 'What is ' + expr + '? Think of ' + n + ' ' + pl[0] + ' with 1 ' + pl[2] + ' each.';
        q.fig = figModel(lv, platesPic(n, 1));
      } else {
        n = lv === 3 ? ri(2, 12, R) : ri(13, 999, R); q.oneFirst = R() < 0.5; expr = q.oneFirst ? X(1, n) : X(n, 1);
        q.kind = lv === 3 ? 'one-sym' : 'one-big'; q.key = 'o' + lv + '-' + expr;
        q.text = 'What is ' + expr + '?'; q.fig = null;
      }
      q.n = n; q.expr = expr; q.ans = n; q.eq = [expr, '=', '?']; q.say = spk(q.text);
      if (lv === 4) q.places = ['h', 't', 'o'];
      var why = q.oneFirst ? expr + ' means 1 group of ' + n + ', and that is ' + n + '.' : expr + ' means ' + n + ' groups of 1, and that is ' + n + '.';
      var tips = {
        'adds': 'Times 1 does not add 1. ' + why,
        'zero-one': 'Times 1 keeps the number the same. ' + why,
        'slip': 'So close! ' + why,
        'count-error': 'Any number times 1 is that same number. ' + why
      };
      q.explain = { steps: [q.oneFirst ? expr + ' is 1 group of ' + n + '.' : expr + ' is ' + n + ' groups of 1.', q.oneFirst ? 'One group of ' + n + ' is just ' + n + '.' : 'Count 1 for each group: ' + upTo(1, n) + '.', 'So ' + expr + ' = ' + n + '.'], fig: { node: platesPic(Math.min(n, 8), 1, n > 8 ? 'One on every plate: count the plates' : '1 on every plate: ' + n + ' in all') } };
      return finish(q, function (v) { if (v === n + 1) return 'adds'; if (v === 1 || v === 0) return 'zero-one'; if (v === n - 1) return 'slip'; return 'count-error'; }, tips);
    },
    audit: function (q) {
      if (q.ans !== mul(q.n, 1) || q.ans !== mul(1, q.n)) return 'one answer';
      return kindAudit(q, fam.one.levels) || figAudit(q);
    },
    board: function (q, R) { return oneBoard(otherN(q, R, 3, 5)); }
  };

  /* ================= MISTAKE: who is right? and always, sometimes or never ================= */
  // a claim: { txt, val (the value it states, null for "count again"), tag (when it is wrong) }
  function claims(t, lv, R) {
    var a, b, p, k, n, P, c = { t: t };
    if (t === 'split') {
      a = ri(3, lv === 4 ? 9 : 7, R); b = lv === 4 ? ri(11, 14, R) : ri(6, 9, R); if (a === b) b = b === 9 ? 8 : b + 1; p = lv === 4 ? 10 : 5; k = b - p; P = a * b;
      Object.assign(c, { a: a, b: b, p: p, k: k, truth: P, tag: 'break-apart' });
      c.right = { txt: X(a, b) + ' = ' + X(a, p) + ' + ' + X(a, k) + ' = ' + P, val: P };
      c.wrong = { txt: X(a, b) + ' = ' + X(a, p) + ' + ' + k + ' = ' + (a * p + k), val: a * p + k, tag: 'break-apart' };
      c.wrong2 = { txt: X(a, b) + ' = ' + a + ' + ' + b + ' = ' + (a + b), val: a + b, tag: 'adds' };
    } else if (t === 'zero' || t === 'one') {
      n = lv === 4 ? ri(13, 99, R) : ri(3, 9, R); var first = R() < 0.4, e = t === 'zero' ? (first ? X(0, n) : X(n, 0)) : (first ? X(1, n) : X(n, 1));
      Object.assign(c, { n: n, e: e, truth: t === 'zero' ? 0 : n, tag: 'zero-one' });
      if (t === 'zero') { c.right = { txt: e + ' = 0', val: 0 }; c.wrong = { txt: e + ' = ' + n, val: n, tag: 'zero-one' }; c.wrong2 = { txt: e + ' = 1', val: 1, tag: 'zero-one' }; }
      else { c.right = { txt: e + ' = ' + n, val: n }; c.wrong = { txt: e + ' = ' + (n + 1), val: n + 1, tag: 'adds' }; c.wrong2 = { txt: e + ' = 1', val: 1, tag: 'zero-one' }; }
    } else if (t === 'turn') {
      if (lv === 4) { a = ri(3, 9, R); b = ri(11, 15, R); } else { var pr = factPair(R, 2, 9, 3, 9); a = pr[0]; b = pr[1]; }
      P = a * b; Object.assign(c, { a: a, b: b, truth: P, tag: 'no-commute' });
      c.right = { txt: X(b, a) + ' = ' + P + ', because ' + X(a, b) + ' = ' + P, val: P };
      c.wrong = { txt: X(b, a) + ' has to be counted again, because the numbers swapped', val: null, tag: 'no-commute' };
      c.wrong2 = { txt: X(b, a) + ' = ' + (a + b), val: a + b, tag: 'adds' };
    } else {
      var pr2 = factPair(R, 3, 9, 3, 9); a = pr2[0]; b = pr2[1]; P = a * b; Object.assign(c, { a: a, b: b, truth: P, tag: 'adds' });
      c.right = { txt: X(a, b) + ' = ' + P, val: P };
      c.wrong = { txt: X(a, b) + ' = ' + (a + b), val: a + b, tag: 'adds' };
      c.wrong2 = { txt: X(a, b) + ' = ' + (P + b), val: P + b, tag: 'skip-count' };
    }
    return c;
  }
  function claimTips(c) {
    var t = c.t, a = c.a, b = c.b, P = c.truth;
    if (t === 'split') return {
      'break-apart': 'Both parts keep all ' + a + ' rows: ' + X(a, c.p) + ' + ' + X(a, c.k) + ' = ' + a * c.p + ' + ' + a * c.k + ' = ' + P + '. The small part is ' + X(a, c.k) + ', not ' + c.k + '.',
      'adds': 'Times is not adding. Cut the array: ' + X(a, c.p) + ' + ' + X(a, c.k) + ' = ' + a * c.p + ' + ' + a * c.k + ' = ' + P + '.',
      'count-error': 'Check each part: ' + X(a, c.p) + ' = ' + a * c.p + ' and ' + X(a, c.k) + ' = ' + a * c.k + '. Together they make ' + P + '.' };
    if (t === 'zero') return {
      'zero-one': 'Times 0 always gives 0: ' + c.e + ' = 0. Groups of nothing, or no groups at all, make nothing.',
      'count-error': 'Times 0 always gives 0: ' + c.e + ' = 0.' };
    if (t === 'one') return {
      'adds': 'Times 1 does not add 1. ' + c.n + ' groups of 1, or 1 group of ' + c.n + ', is ' + c.n + '.',
      'zero-one': 'Times 1 keeps the number the same: ' + c.e + ' = ' + c.n + '.',
      'count-error': 'Times 1 keeps the number the same: ' + c.e + ' = ' + c.n + '.' };
    if (t === 'turn') return {
      'no-commute': 'Turning keeps the total. ' + X(b, a) + ' is the ' + X(a, b) + ' array turned around, so it is ' + P + '. No need to count again.',
      'adds': 'Times is not adding. ' + X(b, a) + ' = ' + X(a, b) + ' = ' + P + '.',
      'count-error': X(b, a) + ' = ' + X(a, b) + ' = ' + P + '. Turning keeps the total.' };
    return {
      'adds': X(a, b) + ' means ' + a + ' groups of ' + b + ', not ' + a + ' + ' + b + '. Count by ' + b + 's: ' + upTo(b, a) + '.',
      'skip-count': 'Count the groups: ' + a + ' groups of ' + b + '. Count by ' + b + 's exactly ' + a + ' times: ' + upTo(b, a) + '.',
      'count-error': X(a, b) + ' is ' + a + ' groups of ' + b + ': ' + P + '.' };
  }
  function claimPic(c) {
    if (c.t === 'split') return cutPic(c.a, c.b, c.p, true);
    if (c.t === 'zero') return platesPic(Math.min(c.n, 9), 0, c.n > 9 ? 'Every plate is empty, however many plates' : X(c.n, 0) + ': ' + c.n + ' empty plates');
    if (c.t === 'one') return platesPic(Math.min(c.n, 9), 1, c.n > 9 ? '1 on every plate, however many plates' : X(c.n, 1) + ': ' + c.n + ' plates of 1');
    if (c.t === 'turn') return pairPic(c.a, c.b, c.a + ' rows of ' + c.b, c.b + ' rows of ' + c.a);
    return function () { return stack([arrEl(c.a, c.b), cap(c.a + ' rows of ' + c.b)], 4); };
  }
  // always, sometimes or never (gold)
  var ASN = [
    function (R) { var pr = factPair(R, 2, 12, 3, 12), a = pr[0], b = pr[1], P = a * b; return { id: 1, t: 'turn', a: a, b: b, key: a + 'x' + b, txt: 'If you know ' + X(a, b) + ' = ' + P + ', you have to count again to find ' + X(b, a) + '.', ans: 'Never', tag: 'no-commute', tip: 'Turning an array keeps the total, so ' + X(b, a) + ' is ' + P + ' too. You never need to count again.' }; },
    function (R) { var a = ri(3, 9, R), b = ri(6, 12, R); return { id: 2, t: 'split', a: a, b: b, key: a + 'x' + b, txt: 'Cutting ' + art(a).toLowerCase() + X(a, b) + ' array into two parts changes the total.', ans: 'Never', tag: 'break-apart', tip: 'A cut moves no counters. The two parts always add back up to ' + a * b + '.' }; },
    function (R) { var n = ri(2, 99, R); return { id: 3, t: 'zero', n: n, key: String(n), txt: 'A number times 0 is 0. For example, ' + X(n, 0) + ' = 0.', ans: 'Always', tag: 'zero-one', tip: 'Always! Groups of nothing make nothing, so any number times 0 is 0.' }; },
    function (R) { var n = ri(2, 99, R); return { id: 4, t: 'one', n: n, key: String(n), txt: 'A number times 1 is one more than the number. For example, ' + X(n, 1) + ' = ' + (n + 1) + '.', ans: 'Never', tag: 'adds', tip: 'Never! Times 1 keeps the number the same: ' + X(n, 1) + ' = ' + n + '.' }; },
    function (R) { var n = ri(2, 20, R); return { id: 5, t: 'one', n: n, key: String(n), txt: 'When you multiply ' + n + ' by a number, the answer is bigger than ' + n + '.', ans: 'Sometimes', tag: 'zero-one', tip: 'Sometimes! ' + X(n, 2) + ' = ' + 2 * n + ' is bigger, but ' + X(n, 1) + ' = ' + n + ' and ' + X(n, 0) + ' = 0 are not.' }; },
    function (R) { var pr = factPair(R, 2, 12, 3, 12), a = pr[0], b = pr[1]; return { id: 6, t: 'turn', a: a, b: b, key: a + 'x' + b, txt: X(a, b) + ' and ' + X(b, a) + ' give the same answer.', ans: 'Always', tag: 'no-commute', tip: 'Always! ' + X(b, a) + ' is the ' + X(a, b) + ' array turned around: the same ' + a * b + ' counters.' }; }];
  fam.mistake = {
    levels: { 'mistake-who': [1, 2, 3, 4], 'mistake-asn': [4] },
    make: function (lv, R) {
      var q = { fam: 'mistake', lv: lv }, det, tips;
      if (lv === 4 && R() < 0.5) {
        var s = pick(ASN, R)(R); q.kind = 'mistake-asn'; q.stmt = s; q.topic = s.t; q.key = 'ma-' + s.id + '-' + s.key;
        q.text = 'Always, sometimes or never? ' + s.txt; q.say = sp(q.text);
        det = choiceQ(q, ['Always', 'Sometimes', 'Never'].map(function (w) { return { t: w, ok: w === s.ans, tag: s.tag }; }), R, true);
        tips = {}; tips[s.tag] = s.tip; tips['count-error'] = s.tip;
        q.fig = null;
        var pic = s.t === 'turn' ? pairPic(s.a, s.b, s.a + ' rows of ' + s.b, s.b + ' rows of ' + s.a) : s.t === 'split' ? cutPic(s.a, s.b, 5, true) : s.t === 'zero' ? platesPic(5, 0, 'Every plate is empty: 0') : platesPic(5, 1, '1 on every plate: 5');
        q.explain = { steps: ['Test the claim with numbers, or with a picture.', 'It is ' + s.ans.toLowerCase() + ' true.'], fig: { node: pic } };
        return finishChoice(q, det, tips);
      }
      var t = pick(['split', 'zero', 'one', 'turn', 'adds'], R), c = claims(t, lv, R), nm = two(R), neither = lv >= 3 && R() < 0.3;
      var A = neither ? c.wrong : c.right, B = neither ? c.wrong2 : c.wrong; if (R() < 0.5) { var tmp = A; A = B; B = tmp; }
      q.kind = 'mistake-who'; q.topic = t; q.c = c; q.claims = [A, B]; q.names = nm;
      q.key = 'mw' + lv + '-' + t + '-' + (c.a || c.n) + 'x' + (c.b || '') + '-' + (neither ? 'n' : '') + nm[0];
      q.text = nm[0] + ' says ' + A.txt + '. ' + nm[1] + ' says ' + B.txt + '. Who is right?'; q.say = sp(q.text);
      det = choiceQ(q, [{ t: nm[0], ok: !A.tag, tag: A.tag }, { t: nm[1], ok: !B.tag, tag: B.tag }, { t: 'Neither of them', ok: neither, tag: c.tag }], R, true);
      tips = claimTips(c);
      q.fig = figModel(lv, claimPic(c));
      var rightTxt = neither ? 'Neither of them is right: the answer is ' + (t === 'turn' ? X(c.b, c.a) + ' = ' + c.truth : t === 'zero' || t === 'one' ? c.e + ' = ' + c.truth : X(c.a, c.b) + ' = ' + c.truth) + '.' : (A.tag ? nm[1] : nm[0]) + ' is right: ' + c.right.txt + '.';
      q.explain = { steps: ['Check each claim against the picture.', rightTxt], fig: { node: claimPic(c) } };
      return finishChoice(q, det, tips);
    },
    audit: function (q) {
      var right = q.choices[q.ans];
      if (q.kind === 'mistake-asn') {
        var s = q.stmt, want = { 1: 'Never', 2: 'Never', 3: mul(s.n, 0) === 0 ? 'Always' : '?', 4: mul(s.n, 1) !== s.n + 1 ? 'Never' : '?', 5: mul(s.n, 2) > s.n && mul(s.n, 1) === s.n ? 'Sometimes' : '?', 6: mul(s.a, s.b) === mul(s.b, s.a) ? 'Always' : '?' }[s.id];
        if (right !== want) return 'always/sometimes/never answer';
      } else {
        var c = q.c, truth = c.t === 'zero' ? mul(c.n, 0) : c.t === 'one' ? mul(c.n, 1) : mul(c.a, c.b);
        var ok = q.claims.map(function (x) { return x.val === truth; });
        var w = ok[0] ? q.names[0] : ok[1] ? q.names[1] : 'Neither of them';
        if (ok[0] && ok[1]) return 'two true claims';
        if (right !== w) return 'who is right answer';
      }
      return kindAudit(q, fam.mistake.levels) || figAudit(q);
    },
    board: function (q, R) {
      var t = q.topic, c = q.c || q.stmt || {}, n = c.n || 4;
      if (t === 'split') { var p = otherPair(q.c ? { a: c.a, b: c.b } : c, R, 3, 5, 6, 8); return cutBoard(p[0], p[1], 5); }
      if (t === 'zero') return zeroBoard(otherN({ n: n }, R, 3, 5));
      if (t === 'one') return oneBoard(otherN({ n: n }, R, 3, 5));
      if (t === 'turn') { var p2 = otherPair({ a: c.a, b: c.b }, R, 2, 4, 3, 6); return turnBoard(p2[0], p2[1]); }
      var p3 = otherPair({ a: c.a, b: c.b }, R, 3, 4, 3, 6); return addsBoard(p3[0], p3[1]);
    }
  };

  /* ================= TWO WAYS: the same product by a double, a cut or a turn ================= */
  fam.twoways = {
    levels: { 'two-double': [1, 2], 'two-which': [3], 'two-who': [4], 'two-not': [4] },
    make: function (lv, R) {
      var q = { fam: 'twoways', lv: lv }, a, b, h, H, ab, det, tips, nm = pick(NAMES, R);
      do { a = pick(lv === 1 ? [4, 6] : [4, 6, 8], R); b = ri(3, 9, R); } while (!okPair(a, b));
      h = a / 2; H = h * b; ab = a * b; q.a = a; q.b = b; q.h = h;
      var p = b > 5 ? 5 : 2, k = b - p; q.p = p;
      if (lv <= 2) {
        q.kind = 'two-double'; q.key = 'tw' + lv + '-' + a + 'x' + b + nm; q.ans = ab;
        q.text = lv === 1 ? nm + ' finds ' + X(a, b) + ' by doubling ' + X(h, b) + '. ' + X(h, b) + ' is ' + H + '. What is ' + X(a, b) + '?' : nm + ' doubles ' + X(h, b) + ' to find ' + X(a, b) + '. What is ' + X(a, b) + '?';
        q.eq = [X(a, b), '=', X(h, b) + ' + ' + X(h, b), '=', '?']; q.say = sp(q.text);
        q.fig = figModel(lv, halvesPic(h, b));
        tips = {
          'count-error': X(a, b) + ' is two lots of ' + X(h, b) + ' = ' + H + '. Double it: ' + H + ' + ' + H + '.',
          'adds': 'Times means groups of, not adding. ' + X(a, b) + ' is two lots of ' + X(h, b) + ': ' + H + ' + ' + H + '.',
          'skip-count': 'Check each half: ' + X(h, b) + ' = ' + H + '. Then double it: ' + H + ' + ' + H + '.',
          'slip': 'So close! Add the two halves again: ' + H + ' + ' + H + '.'
        };
        q.explain = { steps: [X(a, b) + ' is ' + a + ' rows of ' + b + '. Half of the rows is ' + X(h, b) + '.', X(h, b) + ' = ' + H + '.', 'Double it: ' + H + ' + ' + H + ' = ' + ab + '.'], fig: { node: halvesPic(h, b) } };
        return finish(q, function (v) { if (v === a + b) return 'adds'; if (Math.abs(v - ab) === 1) return 'slip'; if (Math.abs(v - ab) === b && v !== H) return 'skip-count'; return 'count-error'; }, tips);
      }
      var dbl = X(h, b) + ' + ' + X(h, b), cut = X(a, p) + ' + ' + X(a, k), half = X(h, b);
      q.fig = null;
      if (lv === 3) {
        var useDbl = R() < 0.5; q.kind = 'two-which'; q.key = 'tw3-' + a + 'x' + b + (useDbl ? 'd' : 'c');
        q.text = 'Which is another way to find ' + X(a, b) + '?'; q.say = sp(q.text);
        det = choiceQ(q, [{ t: useDbl ? dbl : cut, ok: true }, { t: useDbl ? X(a, p) + ' + ' + k : X(h, b) + ' + ' + h, tag: 'break-apart' }, { t: a + ' + ' + b, tag: 'adds' }, { t: half, tag: 'count-error' }], R);
        tips = {
          'break-apart': 'Each part needs all its rows and columns. ' + (useDbl ? X(a, p) + ' + ' + k + ' forgets that the small part is ' + X(a, k) + '.' : X(h, b) + ' + ' + h + ' forgets that the second half is ' + X(h, b) + ' too.'),
          'adds': 'Times is not adding: ' + a + ' + ' + b + ' is only ' + (a + b) + ', but ' + X(a, b) + ' is ' + ab + '.',
          'count-error': X(h, b) + ' is only half of ' + X(a, b) + '. You need both halves: ' + dbl + '.'
        };
      } else if (R() < 0.5) {
        var nn = two(R); q.kind = 'two-who'; q.names = nn; q.key = 'tw4w-' + a + 'x' + b + nn[0];
        q.text = nn[0] + ' finds ' + X(a, b) + ' as ' + cut + '. ' + nn[1] + ' finds it as ' + dbl + '. Who is right?'; q.say = sp(q.text);
        det = choiceQ(q, [{ t: 'Both of them', ok: true }, { t: 'Only ' + nn[0], tag: 'count-error' }, { t: 'Only ' + nn[1], tag: 'count-error' }], R, true);
        tips = { 'count-error': 'Both ways work! ' + a * p + ' + ' + a * k + ' = ' + ab + ', and ' + H + ' + ' + H + ' = ' + ab + '.' };
      } else {
        var bad = X(a, p) + ' + ' + k; q.kind = 'two-not'; q.key = 'tw4n-' + a + 'x' + b;
        q.text = 'Which way does NOT give ' + X(a, b) + '?'; q.say = sp(q.text);
        det = choiceQ(q, [{ t: dbl, tag: 'count-error' }, { t: cut, tag: 'count-error' }, { t: X(b, a), tag: 'count-error' }, { t: bad, ok: true }], R);
        tips = { 'count-error': 'That way works: it makes ' + ab + '. The one that does not is ' + bad + ', because its small part should be ' + X(a, k) + '.' };
      }
      q.explain = { steps: ['Double: ' + dbl + ' = ' + H + ' + ' + H + ' = ' + ab + '.', 'Cut: ' + cut + ' = ' + a * p + ' + ' + a * k + ' = ' + ab + '.', 'Both ways give ' + ab + '. Adding the two numbers, or using only half, does not.'], fig: { node: halvesPic(h, b) } };
      return finishChoice(q, det, tips);
    },
    audit: function (q) {
      var ab = mul(q.a, q.b), right = q.input === 'choice' ? q.choices[q.ans] : q.ans;
      if (q.a % 2) return 'a double needs an even number of rows';
      if (q.kind === 'two-double') { if (right !== ab || mul(q.h, q.b) + mul(q.h, q.b) !== ab) return 'double answer'; }
      else if (q.kind === 'two-which') { var good = q.choices.filter(function (c) { return evalExpr(c) === ab; }); if (good.length !== 1 || good[0] !== right) return 'which-way answer'; }
      else if (q.kind === 'two-not') { var odd = q.choices.filter(function (c) { return evalExpr(c) !== ab; }); if (odd.length !== 1 || odd[0] !== right) return 'not-a-way answer'; }
      else if (q.kind === 'two-who') { if (right !== 'Both of them') return 'both answer'; var m = q.text.match(/as ([\d ×+]+)\. .* as ([\d ×+]+)\./); if (!m || evalExpr(m[1].trim()) !== ab || evalExpr(m[2].trim()) !== ab) return 'both ways must work'; }
      return kindAudit(q, fam.twoways.levels) || figAudit(q);
    },
    board: function (q, R) { var a, b, t = 0; do { a = pick([4, 6], R); b = ri(3, 7, R); t++; } while ((!okPair(a, b) || (a === q.a && b === q.b)) && t < 50); return twoBoard(a, b); }
  };

  /* ================= APPLY: the shortcuts in stories ================= */
  var BOXES = [['Box', 'dates'], ['Tray', 'cupcakes'], ['Shelf', 'books'], ['Block', 'seats'], ['Courtyard', 'tiles']];
  fam.apply = {
    levels: { 'apply-rest': [1, 2, 3, 4], 'apply-turn': [3], 'apply-compare': [4], 'apply-zero': [4], 'apply-one': [4] },
    make: function (lv, R) {
      var q = { fam: 'apply', lv: lv }, a, b, p, k, nm = pick(NAMES, R), det, tips, f = R(), bx, P;
      if (lv <= 2 || (lv === 3 && f < 0.6) || (lv === 4 && f < 0.3)) {
        a = ri(3, lv === 1 ? 6 : 9, R); b = lv === 4 ? ri(11, 13, R) : ri(6, 9, R); p = lv === 4 ? 10 : 5; k = b - p;
        var ctx = pick(REST, R); q.a = a; q.b = b; q.p = p; q.k = k; q.kind = 'apply-rest'; q.key = 'ar' + lv + '-' + ctx.thing + a + 'x' + b;
        q.text = restText(ctx, nm, a, b, p); q.say = sp(q.text); q.ans = a * k;
        q.fig = figModel(lv, function () { return stack([arrEl(a, b, { cut: p, labels: true }), cap('Left of the cut: done. Right of the cut: still to do.')], 4); });
        tips = {
          'break-apart': 'Every row still has ' + k + ' to do, and there are ' + a + ' rows. That is ' + a + ' rows of ' + k + ': ' + X(a, k) + '.',
          'adds': 'Times means groups of. ' + a + ' rows with ' + k + ' left in each is ' + X(a, k) + '.',
          'skip-count': 'Check the rows: there are ' + a + '. Count by ' + k + 's exactly ' + a + ' times.',
          'count-error': 'Find only the part still to do: ' + k + ' in each of the ' + a + ' rows, so ' + X(a, k) + '. Count by ' + k + 's: ' + upTo(k, a) + '.'
        };
        q.explain = { steps: ['Each row has ' + b + '. The first ' + p + ' in every row are done, so ' + k + ' are left in each row.', 'There are ' + a + ' rows, so the part left is ' + X(a, k) + '.', 'Count by ' + k + 's: ' + seq(k, a).join(', ') + '. So ' + a * k + ' are left.'], fig: { node: cutPic(a, b, p, true) } };
        return finish(q, function (v) { if (v === k) return 'break-apart'; if (v === a * p || v === a * b) return 'count-error'; if (v === a + k) return 'adds'; if (Math.abs(v - a * k) === a) return 'skip-count'; return 'count-error'; }, tips);
      }
      q.fig = null;
      if (lv === 3) { // turn a known box
        var pr = factPair(R, 3, 9, 3, 9); a = pr[0]; b = pr[1]; P = a * b; bx = pick(BOXES, R);
        q.a = a; q.b = b; q.kind = 'apply-turn'; q.key = 'at-' + bx[0] + a + 'x' + b; q.ans = P;
        q.text = bx[0] + ' A has ' + a + ' rows of ' + b + ' ' + bx[1] + ': ' + P + ' ' + bx[1] + '. ' + bx[0] + ' B has ' + b + ' rows of ' + a + '. How many ' + bx[1] + ' does ' + bx[0] + ' B have?'; q.say = sp(q.text);
        tips = {
          'no-commute': bx[0] + ' B is ' + bx[0] + ' A turned around. Same ' + bx[1] + ', so ' + P + '. No need to count again.',
          'adds': 'Times means groups of, not adding. ' + X(b, a) + ' = ' + X(a, b) + ' = ' + P + '.',
          'count-error': bx[0] + ' B is ' + bx[0] + ' A turned around: ' + X(b, a) + ' = ' + X(a, b) + ' = ' + P + '.'
        };
        q.explain = { steps: [bx[0] + ' A is ' + X(a, b) + ' = ' + P + '.', bx[0] + ' B is ' + X(b, a) + ': the same array, turned.', 'So ' + bx[0] + ' B has ' + P + ' ' + bx[1] + ' too.'], fig: { node: pairPic(a, b, 'A: ' + a + ' rows of ' + b, 'B: ' + b + ' rows of ' + a) } };
        return finish(q, function (v) { if (v === a + b) return 'adds'; if (Math.abs(v - P) === a || Math.abs(v - P) === b) return 'no-commute'; return 'count-error'; }, tips);
      }
      if (f < 0.6) { // which has more?
        var pr2 = factPair(R, 3, 8, 3, 8); a = pr2[0]; b = pr2[1]; bx = pick(BOXES, R); var same = R() < 0.5, c2 = same ? a : a + 1;
        q.a = a; q.b = b; q.c2 = c2; q.same = same; q.kind = 'apply-compare'; q.key = 'ac-' + bx[0] + a + 'x' + b + (same ? 's' : 'd');
        q.text = bx[0] + ' A has ' + a + ' rows of ' + b + ' ' + bx[1] + '. ' + bx[0] + ' B has ' + b + ' rows of ' + c2 + '. Which has more ' + bx[1] + '?'; q.say = sp(q.text);
        var A = a * b, B = b * c2;
        det = choiceQ(q, [{ t: bx[0] + ' A', ok: A > B, tag: same ? 'no-commute' : 'count-error' }, { t: bx[0] + ' B', ok: B > A, tag: same ? 'no-commute' : 'count-error' }, { t: 'They have the same', ok: A === B, tag: 'count-error' }], R, true);
        tips = same ? { 'no-commute': bx[0] + ' B is ' + bx[0] + ' A turned around: ' + X(b, a) + ' = ' + X(a, b) + ' = ' + A + '. Same ' + bx[1] + '.', 'count-error': 'Turning keeps the total: both have ' + A + '.' }
          : { 'count-error': 'Look closely: ' + bx[0] + ' B is ' + X(b, c2) + ', not ' + X(b, a) + '. ' + X(a, b) + ' = ' + A + ' and ' + X(b, c2) + ' = ' + B + ', so ' + bx[0] + ' B has more.' };
        q.explain = { steps: [bx[0] + ' A: ' + X(a, b) + ' = ' + A + '.', bx[0] + ' B: ' + X(b, c2) + ' = ' + B + '.', same ? 'The same array turned, so they have the same.' : bx[0] + ' B has ' + (B - A) + ' more: one more column of ' + b + '.'], fig: { node: pairPic(a, b, 'A: ' + a + ' rows of ' + b, b + ' rows of ' + a) } };
        return finishChoice(q, det, tips);
      }
      var n, zero = f < 0.8; q.zero = zero;
      if (zero) {
        n = ri(5, 40, R); q.n = n; q.kind = 'apply-zero'; q.key = 'az-' + n; q.ans = 0; q.places = ['t', 'o'];
        q.text = 'At a Ramadan market in Riyadh, ' + n + ' stalls each have 0 lanterns left. How many lanterns are left at the stalls?'; q.say = sp(q.text);
        tips = { 'zero-one': n + ' stalls with 0 lanterns each is ' + X(n, 0) + ' = 0. Groups of nothing make nothing.', 'count-error': X(n, 0) + ' = 0: every stall has nothing left.' };
        q.explain = { steps: ['Each stall has 0 lanterns.', n + ' groups of 0 is ' + X(n, 0) + '.', X(n, 0) + ' = 0.'], fig: { node: platesPic(6, 0, 'Every stall is empty: 0') } };
        return finish(q, function (v) { if (v === n || v === 1) return 'zero-one'; return 'count-error'; }, tips);
      }
      n = ri(13, 60, R); q.n = n; q.kind = 'apply-one'; q.key = 'ao-' + n; q.ans = n;
      q.text = 'At sports day at AISR, ' + n + ' runners each get 1 medal. How many medals is that?'; q.say = sp(q.text);
      tips = { 'adds': X(n, 1) + ' does not add 1: ' + n + ' runners with 1 medal each is ' + n + ' medals.', 'zero-one': 'Times 1 keeps the number the same: ' + X(n, 1) + ' = ' + n + '.', 'slip': 'So close! One medal for each of the ' + n + ' runners is ' + n + '.', 'count-error': 'One medal for each runner: ' + X(n, 1) + ' = ' + n + '.' };
      q.explain = { steps: ['Each runner gets 1 medal.', n + ' groups of 1 is ' + X(n, 1) + '.', X(n, 1) + ' = ' + n + '.'], fig: { node: platesPic(6, 1, '1 for each runner') } };
      return finish(q, function (v) { if (v === n + 1) return 'adds'; if (v === 1 || v === 0) return 'zero-one'; if (v === n - 1) return 'slip'; return 'count-error'; }, tips);
    },
    audit: function (q) {
      var right = q.input === 'choice' ? q.choices[q.ans] : q.ans;
      if (q.kind === 'apply-rest') { if (right !== mul(q.a, q.b - q.p) || q.text.indexOf('first ' + q.p + ' ') < 0) return 'rest answer'; }
      else if (q.kind === 'apply-turn') { if (right !== mul(q.b, q.a)) return 'turned box answer'; }
      else if (q.kind === 'apply-compare') { var A = mul(q.a, q.b), B = mul(q.b, q.c2), w = A === B ? 'They have the same' : (A > B ? ' A' : ' B'); if (A === B ? right !== w : right.slice(-2) !== w) return 'compare answer'; }
      else if (q.kind === 'apply-zero') { if (right !== mul(q.n, 0)) return 'zero story'; }
      else if (q.kind === 'apply-one') { if (right !== mul(q.n, 1)) return 'one story'; }
      return kindAudit(q, fam.apply.levels) || figAudit(q);
    },
    board: function (q, R) {
      if (q.kind === 'apply-turn' || q.kind === 'apply-compare') { var p = otherPair(q, R, 2, 4, 3, 6); return turnBoard(p[0], p[1]); }
      if (q.kind === 'apply-zero') return zeroBoard(ri(3, 5, R));
      if (q.kind === 'apply-one') return oneBoard(ri(3, 5, R));
      var p2 = otherPair(q, R, 3, 5, 6, 8); return partBoard(p2[0], p2[1], 5);
    }
  };

  window.G23MdProps = { fam: fam, lev: lev, fresh: fresh, boardAudit: boardAudit,
    // one skill = one family: make at the level from the score, a whiteboard on different numbers, the family's audit
    skill: function (id, f) {
      var F = fam[f];
      return { id: id,
        make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var q = F.make(lv, R); q.level = lv; return q; }, R, recent || []); },
        board: function (q, R) { return F.board(q, R); },
        audit: function (q) { return (q.fam !== f ? 'wrong family ' + q.fam : '') || (q.lv !== q.level ? 'level' : '') || F.audit(q); },
        boardAudit: function (B) { return boardAudit(B); } };
    } };
})();
