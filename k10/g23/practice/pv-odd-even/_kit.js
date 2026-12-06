/* Shared kit for the pv-odd-even Practice to 100 skills (g23/practice/pv-odd-even/*.js), odd and even (2.OA.3, also
   G3 odd and even patterns). Exposed as window.G23OddEven. It holds the question makers of every family (pairs, ones,
   find, double, isdouble, oddmore, pattern, sums) so each skill file and the mixed review make the same questions, the
   lesson's misconception tags (tens-digit, big-round, pair-count, not-equal, count-error) plus practice slips of our own
   (counted-all: gave the whole amount, not the pairs or one row; count-ones: counted on by 1 instead of 2, so the
   pattern changed from odd to even; wrong-way: counted on when the pattern counts back; slip: a tens slip), kind tips to
   the child, worked steps, pictures and the whiteboard sketches (dots in two rows with each pair ringed and the one with
   no partner in orange; tens as sticks; number lines with hops of 2).
   Levels (from the score): 1 (0-39) the model is shown: things in two rows, base-ten blocks or the shaded number chart;
   2 (40-69) the model sits behind a "Show me" button; 3 (70-89) symbols only; 4 (90-100, gold) contexts and harder
   forms (three-digit numbers, critiques, rules, counting back). After a miss, explain.fig brings the model back.
   fam[x].make(lv, R) -> question; fam[x].board(q, R) -> worked example on different numbers of the same kind;
   fam[x].audit(q) -> '' or what is wrong (it re-derives the answer). Our own wording: no IXL text. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function isOdd(n) { return n % 2 === 1; }
  function oe(n) { return isOdd(n) ? 'odd' : 'even'; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function tensD(n) { return Math.floor(n / 10) % 10; }
  function hunD(n) { return Math.floor(n / 100); }
  var OE = ['Odd', 'Even'];
  var NAMES = ['Lina', 'Omar', 'Sara', 'Yusuf', 'Maya', 'Arjun', 'Noor', 'Leo', 'Aisha', 'Kenji', 'Zara', 'Mateo', 'Fatima', 'Ivan', 'Priya', 'Sami', 'Hana', 'Diego', 'Amira', 'Ben', 'Chloe', 'Tariq'];
  var THINGS = [{ i: '👟', w: 'shoes' }, { i: '🧒', w: 'children' }, { i: '✏️', w: 'pencils' }, { i: '⚽', w: 'balls' }, { i: '🧦', w: 'socks' }, { i: '🧤', w: 'gloves' }, { i: '🖍️', w: 'crayons' }, { i: '🍪', w: 'biscuits' }];
  function two(R) { var a = pick(NAMES, R), b; do { b = pick(NAMES, R); } while (b === a); return [a, b]; }
  // pick a question whose key is not among the recent ones
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  // check/detect/tip: detect never tags the right answer, and every wrong answer gets a tag with a tip
  function finish(q, det, tips) {
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; var t = det(v); return t && tips[t] ? t : 'count-error'; };
    q.tip = function (tag) { return tips[tag] || tips['count-error'] || ''; };
    if (q.input !== 'choice' && !q.places) q.places = ['t', 'o'];
    q.tools = []; q.say = q.say || q.text; return q;
  }
  // opts: [{ t, ok, tag }]; keep: keep the given order (Odd, Even and Yes, No stay put)
  function choiceQ(q, opts, R, keep) {
    if (!keep) opts = shuffle(opts, R);
    q.input = 'choice'; q.choices = opts.map(function (o) { return String(o.t); }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true); q.opts = opts;
    return function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
  }
  // the lesson's detective for "is n odd or even?" answered from the number
  function parityTag(n) {
    var bad = !isOdd(n); // the wrong answer says the opposite parity
    if (n >= 10 && (isOdd(tensD(n)) === bad || (n >= 100 && isOdd(hunD(n)) === bad))) return 'tens-digit';
    if (isOdd(n) && (n >= 10 || n % 5 === 0)) return 'big-round';
    return 'count-error';
  }
  function parityTips(n) {
    var o = n % 10, w = oe(n);
    return {
      'pair-count': isOdd(n) ? 'Make pairs one at a time. One is left with no partner, so ' + n + ' is odd.' : 'Make pairs one at a time. Every one has a partner, so ' + n + ' is even.',
      'tens-digit': 'Look at the ones digit, not the others. Every ten makes 5 pairs, so tens never leave one over. The ones digit is ' + o + ', so ' + n + ' is ' + w + '.',
      'big-round': 'Big numbers and numbers ending in 5 can be odd. The ones digit is ' + o + ', and ' + o + ' leaves one over. So ' + n + ' is odd.',
      'count-error': n >= 10 ? 'Look at the ones digit: ' + o + '. Even numbers end in 0, 2, 4, 6 or 8. So ' + n + ' is ' + w + '.' : 'Make pairs: ' + Math.floor(n / 2) + (Math.floor(n / 2) === 1 ? ' pair' : ' pairs') + (isOdd(n) ? ' and 1 left over. So ' + n + ' is odd.' : ' and none left over. So ' + n + ' is even.')
    };
  }
  function oeQ(q, n, R, tagFn) { var det = choiceQ(q, [{ t: 'Odd', ok: isOdd(n), tag: isOdd(n) ? null : tagFn() }, { t: 'Even', ok: !isOdd(n), tag: isOdd(n) ? tagFn() : null }], R, true); return det; }
  function pl(k, one, many) { return k + ' ' + (k === 1 ? one : many); }

  /* ---------- pictures (DOM nodes, built only when shown) ---------- */
  function avail() { var w = window.innerWidth || 1000; return w < 700 ? Math.max(240, w - 76) : 470; }
  function cell(cols, max, gap) { return Math.max(16, Math.min(max, Math.floor((avail() - 30 - (cols - 1) * gap) / cols))); }
  function div(css, html) { var d = document.createElement('div'); d.style.cssText = css; if (html != null) d.innerHTML = html; return d; }
  var FRAME = 'background:var(--paper);border:2px solid var(--line);border-radius:16px;padding:10px 12px;box-sizing:border-box;margin:0 auto;';
  function item(icon, s) { return '<span style="width:' + s + 'px;height:' + s + 'px;font-size:' + Math.round(s * 0.74) + 'px;line-height:1;display:grid;place-items:center">' + icon + '</span>'; }
  // things in two rows: each column is a pair (lightly shaded); an odd number leaves one on its own at the end of the top row
  function rowsHtml(n, icon, s) {
    var cols = Math.ceil(n / 2), out = '';
    for (var c = 0; c < cols; c++) {
      var pair = 2 * c + 1 < n;
      out += '<span style="display:grid;gap:2px;border-radius:10px;padding:2px;align-content:start;' + (pair ? 'background:#E3EEF8' : 'outline:2px dashed #E08A1E;outline-offset:-2px') + '">' + item(icon, s) + (pair ? item(icon, s) : '<span style="width:' + s + 'px;height:' + s + 'px"></span>') + '</span>';
    }
    return out;
  }
  function rowsNode(n, icon) { var s = cell(Math.ceil(n / 2), 40, 6); return div(FRAME + 'display:flex;gap:4px;justify-content:center;width:max-content;max-width:100%', rowsHtml(n, icon, s)); }
  rowsNode.label = 'Things in two rows';
  // two groups side by side, each in two rows
  function groupsNode(a, b, ia, ib) {
    var s = cell(Math.ceil(a / 2) + Math.ceil(b / 2) + 1, 36, 4);
    return div(FRAME + 'display:flex;gap:4px;align-items:center;justify-content:center;width:max-content;max-width:100%', '<span style="display:flex;gap:4px">' + rowsHtml(a, ia, s) + '</span><b style="font-size:26px;padding:0 6px">+</b><span style="display:flex;gap:4px">' + rowsHtml(b, ib, s) + '</span>');
  }
  // things scattered (seeded, so the same picture every time)
  function scatterNode(n, icon, seed) {
    var cells = [], i, a = seed >>> 0, out = '', small = (window.innerWidth || 1000) < 520;
    function r() { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
    for (i = 0; i < 28; i++) cells.push(i);
    for (i = cells.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = cells[i]; cells[i] = cells[j]; cells[j] = t; }
    cells.slice(0, n).forEach(function (c) { var x = (c % 7) * 14 + 1 + r() * 3, y = Math.floor(c / 7) * 24 + 2 + r() * 6; out += '<span style="position:absolute;left:' + x.toFixed(1) + '%;top:' + y.toFixed(1) + '%;font-size:' + (small ? 24 : 30) + 'px;line-height:1;transform:rotate(' + Math.round(r() * 30 - 15) + 'deg)">' + icon + '</span>'; });
    return div(FRAME + 'position:relative;width:' + (small ? 300 : 360) + 'px;max-width:100%;height:' + (small ? 170 : 210) + 'px', out);
  }
  // the numbers 1 to upto in rows of ten, even ones shaded blue
  function chartNode(upto) {
    var s = cell(10, 38, 4), h = '';
    for (var k = 1; k <= upto; k++) h += '<span style="height:' + s + 'px;display:grid;place-items:center;border-radius:7px;border:2px solid var(--line);background:' + (k % 2 ? '#fff' : '#CFE2F3') + '">' + k + '</span>';
    return div('display:grid;grid-template-columns:repeat(10,' + s + 'px);gap:4px;justify-content:center;font-weight:900;font-size:' + Math.max(13, Math.round(s * 0.45)) + 'px', h);
  }
  // base-ten blocks, a still picture with nothing read aloud
  function blocksNode(n) {
    var nd = G23BT({ skin: 'blocks', still: true, readout: 'hidden', h: hunD(n), t: tensD(n), o: n % 10 }).node;
    if (n < 100) { var hc = nd.querySelector('.bt-col-h'), mat = nd.querySelector('.bt-mat'); if (hc) hc.style.display = 'none'; if (mat) mat.style.gridTemplateColumns = '1.4fr 1fr'; }
    if ((window.innerWidth || 1000) < 520) nd.style.setProperty('--c', hunD(n) > 2 ? '4px' : '6px');
    return nd;
  }
  // a bar split into equal parts (and a 1 when odd): the double for numbers too big to draw as things
  function barNode(n, h, extra, ask) {
    var part = function (lab, grow, bg) { return '<span style="flex:' + grow + ';display:grid;place-items:center;height:48px;border:3px solid #1D4E80;border-radius:8px;background:' + bg + ';font-weight:900;font-size:22px">' + lab + '</span>'; };
    return div(FRAME + 'width:' + Math.min(avail(), 420) + 'px;max-width:100%', '<div style="text-align:center;font-weight:900;font-size:22px;margin-bottom:6px">' + n + '</div><div style="display:flex;gap:4px">' + part(ask ? '?' : h, h, '#E3EEF8') + part(ask ? '?' : h, h, '#E3EEF8') + (extra ? part('1', Math.max(1.5, h / 6), '#FCE3C4') : '') + '</div>');
  }
  // numbers with the ones digit boxed and named odd or even
  function onesNode(nums) {
    var h = nums.map(function (x) { var s = String(x); return '<span style="display:grid;gap:4px;justify-items:center;font-weight:900;font-size:26px"><span>' + s.slice(0, -1) + '<b style="border:3px solid ' + (isOdd(x) ? '#C0392B' : '#2E7D4F') + ';border-radius:8px;padding:0 4px">' + s.slice(-1) + '</b></span><small style="font-size:16px;color:' + (isOdd(x) ? '#C0392B' : '#2E7D4F') + '">' + oe(x) + '</small></span>'; }).join('');
    return div(FRAME + 'display:flex;gap:22px;justify-content:center;width:max-content;max-width:100%', h);
  }
  // a pattern written out with its hops of 2
  function hopsNode(list, step) {
    var h = list.map(function (x, i) { return (i ? '<small style="color:#1D4E80;font-weight:900">' + (step > 0 ? '+' : '−') + Math.abs(step) + '</small>' : '') + '<b style="font-size:22px;border:2px solid var(--line);border-radius:8px;padding:2px 6px;background:#fff">' + x + '</b>'; }).join('');
    return div(FRAME + 'display:flex;gap:6px;align-items:center;justify-content:center;flex-wrap:wrap;max-width:100%', h);
  }
  function fig(build) { return { node: build }; }
  // the model on request: the picture sits behind a button inside the figure
  function reveal(build, label) {
    return { node: function () {
      var box = div('width:100%;text-align:center'), b = document.createElement('button');
      b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = '👀 ' + label;
      b.onclick = function () { b.remove(); box.appendChild(build()); };
      box.appendChild(b); return box;
    } };
  }
  // build(ask): ask is true for the question's own picture, so a labelled model (the bar) hides the answer
  function setFig(q, lv, build, label) { var ask = function () { return build(true); }; if (lv === 1) { q.fig = fig(ask); q.figKind = 'shown'; } else if (lv === 2) { q.fig = reveal(ask, label); q.figKind = 'reveal'; } else q.figKind = 'none'; q.explain.fig = fig(function () { return build(false); }); }
  function figRule(q) { var want = q.lv === 1 ? 'shown' : q.lv === 2 ? 'reveal' : 'none'; if (q.figKind !== want) return 'level ' + q.lv + ' picture should be ' + want; if ((want === 'none') !== !q.fig) return 'picture rule'; if (!q.explain.fig) return 'no model after a miss'; return ''; }

  /* ---------- whiteboard: 600 x 340 ---------- */
  function T(x, y, s, cls) { return { t: 'text', x: x, y: y, 'text-anchor': 'middle', cls: cls || 'lab', txt: String(s) }; }
  function title(s) { return T(300, 50, s, s.length <= 18 ? 'big' : 'lab'); }
  function final(s, y) { return T(300, y || 326, s, s.length <= 18 ? 'big good' : 'lab good'); }
  function dot(x, y, cls) { return { t: 'circle', cx: x, cy: y, r: 13, cls: cls || 'one' }; }
  function ring(x, y, w, h, cls) { return { t: 'rect', x: x, y: y, width: w, height: h, rx: 12, cls: cls || 'ring' }; }
  // n dots in two rows (top row gets the extra one); returns the dots, the pair rings, the leftover and the layout
  function rowsInk(n, cx, y1, gap) {
    var cols = Math.ceil(n / 2), x0 = cx - (cols - 1) * gap / 2, y2 = y1 + 40, dots = [], rings = [], left = null;
    for (var c = 0; c < cols; c++) {
      var x = x0 + c * gap;
      dots.push(dot(x, y1));
      if (2 * c + 1 < n) { dots.push(dot(x, y2)); rings.push(ring(x - 19, y1 - 19, 38, 78)); } else left = { x: x, y: y1 };
    }
    return { dots: dots, rings: rings, left: left, x0: x0, x1: x0 + (cols - 1) * gap, y1: y1, y2: y2, cols: cols };
  }
  // check a board stays inside 600 x 340 (text width estimated) and has 3 to 6 steps
  function boardAudit(B) {
    if (!B || !B.steps || B.steps.length < 3 || B.steps.length > 6) return (B && B.steps ? B.steps.length : 0) + ' steps';
    var size = { big: 46, lab: 28, small: 22, tick: 20 };
    for (var s = 0; s < B.steps.length; s++) {
      if (!B.steps[s].say || /—/.test(B.steps[s].say)) return 'step text';
      for (var k = 0; k < B.steps[s].ink.length; k++) {
        var sh = B.steps[s].ink[k], bad = false;
        if (sh.t === 'rect') bad = sh.x < 0 || sh.y < 0 || sh.x + sh.width > 600 || sh.y + sh.height > 340;
        else if (sh.t === 'line') bad = [sh.x1, sh.x2].some(function (x) { return x < 0 || x > 600; }) || [sh.y1, sh.y2].some(function (y) { return y < 0 || y > 340; });
        else if (sh.t === 'circle') bad = sh.cx - sh.r < 0 || sh.cx + sh.r > 600 || sh.cy - sh.r < 0 || sh.cy + sh.r > 340;
        else if (sh.t === 'path') bad = (sh.d.match(/-?\d+(\.\d+)?/g) || []).map(Number).some(function (v, i) { return i % 2 ? v < 0 || v > 340 : v < 0 || v > 600; });
        else if (sh.t === 'text') { var fs = size[(sh.cls || 'lab').split(' ')[0]] || 30, w = String(sh.txt).length * fs * 0.5; bad = sh.x - w / 2 < 0 || sh.x + w / 2 > 600 || sh.y - fs * 0.75 < 0 || sh.y > 340; }
        if (bad) return 'shape outside the board: ' + JSON.stringify(sh);
      }
    }
    return '';
  }
  // a pairs board: draw n dots in two rows, ring the pairs, show the one with no partner, say odd or even
  function pairSteps(n, first) {
    var L = rowsInk(n, 300, 132, n > 16 ? 40 : 46), h = Math.floor(n / 2), steps = [first];
    steps.push({ say: 'Draw ' + n + ' dots in two rows, so each dot can have a partner under it.', ink: L.dots });
    steps.push({ say: 'Ring each pair. That makes ' + pl(h, 'pair', 'pairs') + '.', ink: L.rings.concat([T(300, 236, pl(h, 'pair', 'pairs'), 'small')]) });
    if (L.left) steps.push({ say: 'One dot is left with no partner.', ink: [dot(L.left.x, L.left.y, 'one new'), T(L.left.x + 76, L.y1 + 8, 'no partner', 'small red')] });
    else steps.push({ say: 'Every dot has a partner. None is left over.', ink: [T(300, 268, 'none left over', 'small')] });
    steps.push({ say: (L.left ? 'One left over, so ' : 'None left over, so ') + n + ' is ' + oe(n) + '.', ink: [final(n + ' is ' + oe(n))] });
    return steps;
  }
  // tens as sticks (every ten is 5 pairs), ones as dots in two rows with their pairs ringed
  function placeSteps(n, first, critic) {
    var hh = hunD(n), t = tensD(n), o = n % 10, ink = [], k, x0 = hh ? 34 + hh * 50 + 16 : 80;
    for (k = 0; k < hh; k++) ink.push({ t: 'rect', x: 34 + k * 50, y: 120, width: 42, height: 42, rx: 3, cls: 'ring', style: 'stroke:#1D4E80' });
    for (k = 0; k < t; k++) ink.push({ t: 'line', x1: x0 + k * 28, y1: 104, x2: x0 + k * 28, y2: 210, cls: 'ten' });
    var cols = Math.ceil(o / 2), ox = 420, oink = [], rings = [], left = null;
    for (k = 0; k < cols; k++) { var x = ox + k * 34; oink.push(dot(x, 136)); if (2 * k + 1 < o) { oink.push(dot(x, 178)); rings.push(ring(x - 16, 118, 32, 78)); } else left = x; }
    var parts = (hh ? pl(hh, 'hundred', 'hundreds') + ', ' : '') + pl(t, 'ten', 'tens') + ' and ' + pl(o, 'one', 'ones');
    var steps = [first, { say: 'Draw ' + n + ': ' + parts + '.', ink: ink.concat(oink) }];
    var leftX = hh ? 34 : x0 - 20, rightX = t ? x0 + (t - 1) * 28 + 20 : x0 + 40;
    steps.push({ say: (hh ? 'Every hundred is 50 pairs and every ten is 5 pairs.' : 'Every ten is 5 pairs.') + ' So they never leave one over.', ink: [ring(leftX - 8, 92, Math.max(60, rightX - leftX + 16), 132), T((leftX + rightX) / 2, 256, 'all in pairs', 'small')] });
    steps.push({ say: o ? 'Now pair the ' + pl(o, 'one', 'ones') + '. ' + (left ? 'One is left with no partner.' : 'Every one has a partner.') : 'There are no ones, so nothing is left over.', ink: rings.concat(left ? [dot(left, 136, 'one new'), T(Math.min(530, left + 6), 228, 'no partner', 'small red')] : [T(o ? 470 : 470, 256, o ? 'none left' : 'no ones', 'small')]) });
    steps.push({ say: (critic ? critic + ' ' : '') + 'The ones digit decides: ' + n + ' is ' + oe(n) + '.', ink: [final(n + ' is ' + oe(n))] });
    return steps;
  }

  /* ================= PAIRS: odd or even from a picture ================= */
  var PAIR_CTX = [
    function (n) { return 'There are ' + n + ' shoes by the classroom door. Does every shoe have a partner?'; },
    function (n) { return 'Class 2B has ' + n + ' children going on a trip to Diriyah. They walk in pairs. Does every child have a partner?'; },
    function (n, a) { return a + ' puts ' + n + ' dates on a plate in pairs. Does every date have a partner?'; },
    function (n) { return 'At AISR International Day, ' + n + ' children dance in pairs. Does every child have a partner?'; },
    function (n) { return n + ' socks come out of the wash. Does every sock have a partner?'; },
    function (n) { return 'The school bus has 2 seats in each row. ' + n + ' children get on. Does every child sit with a partner?'; }];
  var YN = ['Yes, every one has a partner', 'No, one has no partner'];
  function pairsMake(lv, R) {
    var th = ri(0, THINGS.length - 1, R), thing = THINGS[th], n, q, form;
    if (lv === 4) {
      n = ri(11, 39, R); var c = ri(0, PAIR_CTX.length - 1, R);
      q = { fam: 'pairs', kind: 'pairs-context', form: 'context', lv: lv, n: n, key: 'pairs-c-' + n, text: PAIR_CTX[c](n, pick(NAMES, R)), figKind: 'none' };
      var tg = parityTag(n), det = choiceQ(q, [{ t: YN[0], ok: !isOdd(n), tag: tg }, { t: YN[1], ok: isOdd(n), tag: tg }], R, true);
      var tip = parityTips(n);
      q.explain = { steps: [n + ' is ' + pl(tensD(n), 'ten', 'tens') + ' and ' + pl(n % 10, 'one', 'ones') + '. Every ten makes 5 pairs.', isOdd(n) ? 'The ' + pl(n % 10, 'one', 'ones') + ' leave 1 with no partner.' : 'The ' + pl(n % 10, 'one', 'ones') + ' all pair up.', 'So ' + n + ' is ' + oe(n) + ': ' + (isOdd(n) ? 'one has no partner.' : 'every one has a partner.')], fig: fig(function () { return blocksNode(n); }) };
      return finish(q, det, tip);
    }
    if (lv === 1) { n = ri(4, 14, R); form = 'rows'; }
    else if (lv === 2) { n = ri(7, 18, R); form = 'reveal'; }
    else { n = ri(9, 20, R); form = R() < 0.6 ? 'pile' : 'left'; }
    var seed = ri(1, 99999, R);
    q = { fam: 'pairs', kind: 'pairs-' + form, form: form, lv: lv, n: n, thing: th, seed: seed, key: 'pairs-' + form + '-' + n + '-' + th };
    q.text = form === 'left' ? 'Make pairs of these ' + thing.w + '. How many are left with no partner?' : form === 'rows' ? 'Here are some ' + thing.w + ' in two rows. Is the group odd or even?' : 'Is this group of ' + thing.w + ' odd or even?';
    var h = Math.floor(n / 2);
    q.explain = { steps: ['There are ' + n + ' ' + thing.w + '.', 'Make pairs: ' + pl(h, 'pair', 'pairs') + (isOdd(n) ? ' and 1 left with no partner.' : ' and none left over.'), 'So ' + n + ' is ' + oe(n) + '.'], fig: fig(function () { return rowsNode(n, thing.i); }) };
    if (form === 'rows') { q.fig = fig(function () { return rowsNode(n, thing.i); }); q.figKind = 'shown'; }
    else if (form === 'reveal') { q.fig = { node: function () { var box = div('display:grid;gap:8px;justify-items:center;width:100%'), b = document.createElement('button'); box.appendChild(scatterNode(n, thing.i, seed)); b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = '👀 Show me pairs'; b.onclick = function () { box.innerHTML = ''; box.appendChild(rowsNode(n, thing.i)); }; box.appendChild(b); return box; } }; q.figKind = 'reveal'; }
    else { q.fig = fig(function () { return scatterNode(n, thing.i, seed); }); q.figKind = 'pile'; }
    if (form === 'left') {
      var dl = choiceQ(q, [{ t: '0', ok: !isOdd(n), tag: 'pair-count' }, { t: '1', ok: isOdd(n), tag: 'pair-count' }, { t: '2', ok: false, tag: 'pair-count' }], R, true);
      return finish(q, dl, { 'pair-count': 'Make pairs until you can’t make any more. Two left over can still make a pair, so only 0 or 1 can be left. ' + n + ' makes ' + pl(h, 'pair', 'pairs') + (isOdd(n) ? ' and 1 left over.' : ' and none left over.'), 'count-error': 'Count them, then make pairs.' });
    }
    return finish(q, oeQ(q, n, R, function () { return 'pair-count'; }), { 'pair-count': parityTips(n)['pair-count'] + ' Try putting them in two rows.', 'count-error': 'Count them, then make pairs.' });
  }
  function pairsAudit(q) {
    var n = q.n, right = q.choices[q.ans];
    if (q.form === 'context') { if (right !== YN[isOdd(n) ? 1 : 0]) return 'context answer'; if (q.lv !== 4 || q.fig) return 'context only in gold, no picture'; return n >= 11 && n <= 39 ? '' : 'range'; }
    if (q.form === 'left' ? right !== String(n % 2) : right !== OE[isOdd(n) ? 0 : 1]) return 'pairs answer';
    var want = { 1: 'rows', 2: 'reveal', 3: 'pile' }[q.lv];
    if (q.lv === 3 ? !/pile|left/.test(q.form) : q.form !== want) return 'level ' + q.lv + ' form ' + q.form;
    if (!q.fig || !q.explain.fig || n > 20 || n < 4) return 'picture or range';
    return '';
  }
  function pairsBoard(q, R) {
    var m; do { m = ri(q.lv === 1 ? 5 : 9, 17, R); } while (m === q.n);
    return { title: 'Make pairs', steps: pairSteps(m, { say: q.form === 'context' ? m + ' children walk in pairs. Does every child have a partner?' : 'Is ' + m + ' odd or even? Let’s make pairs.', ink: [title(q.form === 'context' ? m + ' children in pairs?' : 'Is ' + m + ' odd or even?')] }) };
  }

  /* ================= ONES: the ones digit decides ================= */
  function mismatch(n) { return isOdd(tensD(n)) !== isOdd(n); }
  function onesMake(lv, R) {
    var n, form;
    if (lv === 4) form = pick(['three', 'critique', 'digit'], R); else form = lv === 1 ? 'blocks' : lv === 2 ? 'reveal' : 'number';
    if (form === 'three') { do { n = ri(101, 999, R); } while (!(mismatch(n) && isOdd(hunD(n)) !== isOdd(n))); }
    else if (form === 'digit') { do { n = ri(102, 987, R); } while (!(hunD(n) !== tensD(n) && hunD(n) !== n % 10 && tensD(n) !== n % 10 && tensD(n) && n % 10)); }
    else if (form === 'critique') { do { n = ri(12, 98, R); } while (!mismatch(n)); }
    else { do { n = ri(11, lv === 1 ? 59 : 99, R); } while (lv === 3 && !mismatch(n) && R() < 0.7); }
    var q = { fam: 'ones', kind: 'ones-' + form, form: form, lv: lv, n: n, key: 'ones-' + form + '-' + n }, tips = parityTips(n), det;
    var o = n % 10;
    q.explain = { steps: [(n >= 100 ? 'Hundreds and tens' : 'The tens') + ' always pair up: every ten is 5 pairs.', 'So look at the ones digit: ' + o + '.', o + (isOdd(o) ? ' leaves one with no partner, so ' + n + ' is odd.' : (o ? ' makes pairs with none left over' : ' ones leave nothing over') + ', so ' + n + ' is even.')], fig: fig(function () { return blocksNode(n); }) };
    if (form === 'critique') {
      var nm = pick(NAMES, R), td = tensD(n), claim = oe(td);
      q.text = nm + ' says ' + n + ' is ' + claim + ', because ' + td + ' is ' + claim + '. Is ' + nm + ' right?'; q.name = nm;
      det = choiceQ(q, [{ t: 'Yes, ' + n + ' is ' + claim, ok: false, tag: 'tens-digit' }, { t: 'No, ' + n + ' is ' + oe(n), ok: true }], R, true);
      tips['tens-digit'] = nm + ' looked at the tens digit. Every ten makes 5 pairs, so the tens never decide. The ones digit is ' + o + ', so ' + n + ' is ' + oe(n) + '.';
      q.figKind = 'none';
      return finish(q, det, tips);
    }
    if (form === 'digit') {
      var s = String(n);
      q.text = 'Which digit tells you if ' + n + ' is odd or even?';
      det = choiceQ(q, [{ t: 'The ' + s[0], tag: 'tens-digit' }, { t: 'The ' + s[1], tag: 'tens-digit' }, { t: 'The ' + s[2], ok: true }], R, true);
      tips['tens-digit'] = 'Hundreds and tens always pair up with none left over. Only the ones digit can leave one over, so look at the ' + s[2] + '.';
      q.figKind = 'none';
      return finish(q, det, tips);
    }
    q.text = 'Is ' + n + ' odd or even?';
    if (form === 'blocks') { q.fig = fig(function () { return blocksNode(n); }); q.figKind = 'shown'; q.text = 'Here is ' + n + ' in blocks. Is ' + n + ' odd or even?'; }
    else if (form === 'reveal') { q.fig = reveal(function () { return blocksNode(n); }, 'Show the blocks'); q.figKind = 'reveal'; }
    else q.figKind = 'none';
    return finish(q, oeQ(q, n, R, function () { return parityTag(n); }), tips);
  }
  function onesAudit(q) {
    var n = q.n, right = q.choices[q.ans];
    if (q.form === 'digit') return right === 'The ' + (n % 10) && q.lv === 4 ? '' : 'digit answer';
    if (q.form === 'critique') return right === 'No, ' + n + ' is ' + oe(n) && mismatch(n) && q.lv === 4 ? '' : 'critique answer';
    if (right !== OE[isOdd(n) ? 0 : 1]) return 'ones answer';
    if (q.form === 'three' ? q.lv !== 4 || n < 100 : n < 11 || n > 99) return 'range';
    if (q.lv === 1 && q.figKind !== 'shown') return 'level 1 shows blocks';
    if (q.lv === 2 && q.figKind !== 'reveal') return 'level 2 blocks on request';
    if (q.lv >= 3 && q.fig) return 'symbols only from level 3';
    if (!q.explain.fig) return 'no model after a miss';
    return '';
  }
  function onesBoard(q, R) {
    var m, big = q.form === 'three' || q.form === 'digit';
    do { m = big ? ri(1, 3, R) * 100 + ri(1, 6, R) * 10 + ri(1, 9, R) : ri(1, 9, R) * 10 + ri(1, 9, R); } while (m === q.n || (q.lv >= 3 && !mismatch(m)));
    if (q.lv >= 3 && !big) {
      var nm = pick(NAMES.filter(function (x) { return x !== q.name; }), R), claim = oe(tensD(m));
      return { title: 'Check the claim', steps: placeSteps(m, { say: nm + ' says ' + m + ' is ' + claim + ', because ' + tensD(m) + ' is ' + claim + '. Is ' + nm + ' right? Let’s check.', ink: [title(nm + ': “' + m + ' is ' + claim + '”')] }, nm + ' looked at the tens, so ' + nm + ' is not right.') };
    }
    return { title: 'The ones digit decides', steps: placeSteps(m, { say: 'Is ' + m + ' odd or even? Let’s draw it.', ink: [title('Is ' + m + ' odd or even?')] }) };
  }

  /* ================= FIND: which number is odd (or even)? ================= */
  function findMake(lv, R) {
    var want = R() < 0.5 ? 'even' : 'odd', wOdd = want === 'odd', k = lv === 4 ? 4 : 3, lo = lv === 1 ? 1 : lv === 2 ? 11 : lv === 3 ? 11 : 101, hi = lv === 1 ? 20 : lv === 2 ? 50 : lv === 3 ? 99 : 999, nums, right, g;
    for (g = 0; g < 200; g++) {
      right = ri(lo, hi, R); if (isOdd(right) !== wOdd) continue;
      nums = [right];
      var trap = lv >= 3; // one distractor whose tens digit has the wanted parity (the tens-digit trap)
      for (var h = 0; h < 200 && nums.length < k; h++) {
        var d = ri(lo, hi, R); if (isOdd(d) === wOdd || nums.indexOf(d) >= 0) continue;
        if (trap && nums.length === 1 && isOdd(tensD(d)) !== wOdd) continue;
        nums.push(d);
      }
      if (nums.length === k) break;
    }
    var q = { fam: 'find', kind: 'find-' + want, lv: lv, want: want, nums: nums, right: right, key: 'find-' + want + '-' + nums.slice().sort().join('.') };
    q.text = 'Which number is ' + want + '?';
    function tagFor(d) { if (d >= 10 && isOdd(tensD(d)) === wOdd) return 'tens-digit'; if (!wOdd && (d % 5 === 0 || d >= 50)) return 'big-round'; return 'count-error'; }
    var det = choiceQ(q, nums.map(function (x) { return { t: x, ok: x === right, tag: x === right ? null : tagFor(x) }; }), R);
    var ro = right % 10;
    q.explain = { steps: ['Look at the ones digit of each number.'].concat(q.choices.map(function (c) { return c + ' ends in ' + (+c % 10) + ': ' + oe(+c) + '.'; })).concat(['So ' + right + ' is the ' + want + ' number.']) };
    if (lv <= 2) setFig(q, lv, function () { return chartNode(lv === 1 ? 20 : 50); }, 'Show the number chart'); else { q.figKind = 'none'; q.explain.fig = fig(function () { return onesNode(q.choices.map(Number)); }); }
    return finish(q, det, {
      'tens-digit': 'Only the ones digit decides, because tens always pair up. ' + right + ' ends in ' + ro + ', so it is ' + want + '.',
      'big-round': 'Big numbers and numbers ending in 5 can be odd. Even numbers end in 0, 2, 4, 6 or 8, like ' + right + '.',
      'count-error': wOdd ? 'Odd numbers end in 1, 3, 5, 7 or 9. ' + right + ' ends in ' + ro + '.' : 'Even numbers end in 0, 2, 4, 6 or 8. ' + right + ' ends in ' + ro + '.'
    });
  }
  function findAudit(q) {
    var wOdd = q.want === 'odd', ok = q.choices.filter(function (c) { return isOdd(+c) === wOdd; });
    if (ok.length !== 1 || +q.choices[q.ans] !== ok[0] * 1) return 'find answer';
    var lo = q.lv === 4 ? 101 : q.lv === 1 ? 1 : 11, hi = [0, 20, 50, 99, 999][q.lv];
    if (q.choices.some(function (c) { return +c < lo || +c > hi; })) return 'range';
    if (q.choices.length !== (q.lv === 4 ? 4 : 3)) return 'choice count';
    if (q.lv >= 3 && !q.choices.some(function (c) { return +c !== +q.choices[q.ans] && isOdd(tensD(+c)) === wOdd; })) return 'no tens-digit trap';
    return q.lv <= 2 ? figRule(q) : (q.fig ? 'symbols only' : '');
  }
  function findBoard(q, R) {
    var e; do { e = findMake(q.lv, R); } while (e.right === q.right);
    var nums = shuffle(e.nums.slice(0, 3), R), xs = nums.length === 3 ? [120, 300, 480] : [190, 410], ink = [], rings = [], labs = [], fin = [];
    nums.forEach(function (x, i) {
      // the ones digit is written a little apart from the rest, so the ring round it stays clear of the tens
      var s = String(x), cx = s.length > 1 ? xs[i] + 16 : xs[i];
      if (s.length > 1) { var tt = T(xs[i] - 2, 150, s.slice(0, -1), 'big'); tt['text-anchor'] = 'end'; ink.push(tt, T(cx, 150, s.slice(-1), 'big')); }
      else ink.push(T(xs[i], 150, s, 'big'));
      rings.push(ring(cx - 15, 108, 30, 56, 'ring'));
      labs.push(T(xs[i], 214, oe(x), 'lab ' + (isOdd(x) === (e.want === 'odd') ? 'good' : 'red')));
      if (x === e.right) fin.push(ring(xs[i] - 24 - s.length * 10, 96, 48 + s.length * 20, 136));
    });
    return { title: 'Find the ' + e.want + ' number', steps: [
      { say: 'Which number is ' + e.want + '? Here are ' + nums.join(', ') + '.', ink: [title('Which is ' + e.want + '?')].concat(ink) },
      { say: 'Tens always pair up, so look only at the ones digits.', ink: rings },
      { say: nums.map(function (x) { return x + ' ends in ' + (x % 10) + ': ' + oe(x) + '.'; }).join(' '), ink: labs },
      { say: 'So ' + e.right + ' is the ' + e.want + ' number.', ink: fin.concat([final(e.right + ' is ' + e.want)]) }] };
  }

  /* ================= DOUBLE: an even number is a double ================= */
  var DBL_CTX = [
    function (n) { return 'There are ' + n + ' shoes by the classroom door. How many pairs of shoes is that?'; },
    function (n, a, b) { return a + ' and ' + b + ' share ' + n + ' dates equally. How many dates does each get?'; },
    function (n) { return n + ' children sit on the bus, 2 in each row. How many rows are full?'; },
    function (n) { return n + ' players split into two equal teams for football at AISR. How many are on each team?'; },
    function (n, a) { return a + ' shares ' + n + ' stickers equally between 2 friends. How many does each friend get?'; }];
  function doubleMake(lv, R) {
    var h = lv === 1 ? ri(2, 10, R) : lv === 2 ? ri(4, 18, R) : lv === 3 ? ri(6, 22, R) : ri(10, 30, R), n = 2 * h, th = ri(0, THINGS.length - 1, R), thing = THINGS[th];
    var q = { fam: 'double', kind: lv === 4 ? 'double-context' : 'double', lv: lv, n: n, h: h, ans: h, key: 'double-' + lv + '-' + n + (lv === 1 ? '-' + th : '') };
    if (lv === 4) { var nm = two(R), c = ri(0, DBL_CTX.length - 1, R); q.text = DBL_CTX[c](n, nm[0], nm[1]); q.key += '-' + c; }
    else { q.eq = [String(n), '=', '?', '+', '?']; q.text = lv === 1 ? 'These ' + n + ' ' + thing.w + ' are in two equal rows. How many are in each row?' : n + ' is a double. What number is used twice?'; }
    q.explain = { steps: ['Split ' + n + ' into two equal groups.', 'Each group has ' + h + '.', h + ' + ' + h + ' = ' + n + ', so the answer is ' + h + '.'] };
    setFig(q, lv === 4 ? 3 : lv, function (ask) { return n <= 24 ? rowsNode(n, thing.i) : barNode(n, h, false, ask); }, 'Show two equal rows');
    return finish(q, function (v) {
      if (v === n || v === 2 * n) return 'counted-all';
      if (Math.abs(v - h) <= 2) return 'not-equal';
      return 'count-error';
    }, {
      'counted-all': 'That is all ' + n + '. Split them into two equal groups and count one group.',
      'not-equal': 'Check by adding your number to itself. A double is the same number twice: ' + h + ' + ' + h + ' = ' + n + '.',
      'count-error': 'Think: what number added to itself makes ' + n + '? ' + h + ' + ' + h + ' = ' + n + '.'
    });
  }
  function doubleAudit(q) {
    if (q.ans * 2 !== q.n || q.ans !== q.h) return 'double answer';
    if (q.lv === 4 && (q.eq || q.fig)) return 'gold is a story with no picture';
    return figRule(Object.assign({}, q, { lv: q.lv === 4 ? 3 : q.lv }));
  }
  function doubleBoard(q, R) {
    var k; do { k = ri(q.lv === 1 ? 3 : 5, 9, R); } while (2 * k === q.n);
    var m = 2 * k, L = rowsInk(m, 270, 140, 46);
    return { title: 'Even numbers are doubles', steps: [
      { say: 'Let’s find the double that makes ' + m + '.', ink: [title(m + ' = ? + ?')] },
      { say: 'Draw ' + m + ' dots in two equal rows.', ink: L.dots },
      { say: 'Count one row: ' + k + '. The other row is the same: ' + k + '.', ink: [T(L.x1 + 52, L.y1 + 10, String(k), 'lab good'), T(L.x1 + 52, L.y2 + 10, String(k), 'lab good')] },
      { say: 'So ' + m + ' is ' + k + ' and ' + k + ', the same number twice.', ink: [final(m + ' = ' + k + ' + ' + k)] }] };
  }

  /* ================= ISDOUBLE: is it a double? ================= */
  function sum(s) { return s.split('+').reduce(function (t, x) { return t + (+x); }, 0); }
  function isDbl(s) { var p = s.split('+').map(Number); return p.length === 2 && p[0] === p[1]; }
  function isdoubleMake(lv, R) {
    var form = lv <= 2 ? 'which' : lv === 3 ? pick(['which', 'yesno'], R) : pick(['can', 'who'], R), q, det, h, n, th = ri(0, THINGS.length - 1, R), thing = THINGS[th];
    if (form === 'which') {
      h = lv === 1 ? ri(4, 10, R) : lv === 2 ? ri(4, 18, R) : ri(6, 24, R); n = 2 * h;
      var third = n > 10 && h !== 10 && h !== 11 ? '10 + ' + (n - 10) : (h - 2) + ' + ' + (h + 2);
      q = { fam: 'isdouble', kind: 'isdouble-which', form: form, lv: lv, n: n, h: h, key: 'isd-w-' + n + (lv === 1 ? '-' + th : '') };
      q.text = 'Which shows ' + n + ' as a double?';
      det = choiceQ(q, [{ t: h + ' + ' + h, ok: true }, { t: (h - 1) + ' + ' + (h + 1), tag: 'not-equal' }, { t: third, tag: 'not-equal' }], R);
      q.explain = { steps: ['A double is the same number twice.', n + ' in two equal rows is ' + h + ' and ' + h + '.', 'So ' + h + ' + ' + h + ' shows ' + n + ' as a double.'] };
      setFig(q, Math.min(lv, 3), function (ask) { return n <= 24 ? rowsNode(n, thing.i) : barNode(n, h, false, ask); }, 'Show two equal rows');
      return finish(q, det, { 'not-equal': 'All of them make ' + n + ', but a double uses the same number twice. ' + h + ' + ' + h + ' is the double.', 'count-error': 'Look for the same number twice.' });
    }
    if (form === 'yesno') {
      var a = ri(4, 15, R), b = R() < 0.4 ? a : a + pick([-2, -1, 1, 2], R);
      q = { fam: 'isdouble', kind: 'isdouble-yesno', form: form, lv: lv, a: a, b: b, n: a + b, key: 'isd-y-' + a + '-' + b, figKind: 'none' };
      q.text = 'Is ' + a + ' + ' + b + ' a double?';
      det = choiceQ(q, [{ t: 'Yes', ok: a === b, tag: 'not-equal' }, { t: 'No', ok: a !== b, tag: 'count-error' }], R, true);
      q.explain = { steps: [a === b ? a + ' and ' + b + ' are the same number.' : a + ' and ' + b + ' are not the same number.', a === b ? 'So ' + a + ' + ' + b + ' is a double: ' + (a + b) + '.' : 'So ' + a + ' + ' + b + ' is not a double, even though it makes ' + (a + b) + '.'] };
      q.explain.fig = fig(function () { var d = div(FRAME + 'display:grid;gap:4px;width:max-content;max-width:100%'), s = cell(Math.max(a, b), 34, 2), r = function (k) { var t = ''; for (var i = 0; i < k; i++) t += item('🔵', s); return '<span style="display:flex;gap:2px">' + t + '</span>'; }; d.innerHTML = r(a) + r(b); return d; });
      return finish(q, det, { 'not-equal': a + ' and ' + b + ' are different numbers. ' + a + ' + ' + b + ' makes ' + (a + b) + ', but a double uses the same number twice.', 'count-error': a + ' + ' + a + ' uses the same number twice, so it is a double.' });
    }
    if (form === 'can') {
      var ev; do { ev = ri(12, 48, R); } while (isOdd(ev));
      var odds = []; while (odds.length < 2) { var o = ri(11, 49, R); if (isOdd(o) && odds.indexOf(o) < 0) odds.push(o); }
      q = { fam: 'isdouble', kind: 'isdouble-can', form: form, lv: lv, n: ev, h: ev / 2, key: 'isd-c-' + ev + '-' + odds.join('.'), figKind: 'none' };
      q.text = 'Which number can be shown as a double?';
      det = choiceQ(q, [{ t: ev, ok: true }, { t: odds[0], tag: 'pair-count' }, { t: odds[1], tag: 'pair-count' }], R);
      q.explain = { steps: ['A double makes two equal rows with none left over.', 'Odd numbers leave one with no partner, so they are not doubles.', ev + ' is even: ' + ev + ' = ' + ev / 2 + ' + ' + ev / 2 + '.'], fig: fig(function () { return ev <= 24 ? rowsNode(ev, '🔵') : barNode(ev, ev / 2); }) };
      return finish(q, det, { 'pair-count': 'An odd number leaves one with no partner, so it can’t make two equal rows. Only even numbers are doubles: ' + ev + ' = ' + ev / 2 + ' + ' + ev / 2 + '.', 'count-error': 'Look for the even number.' });
    }
    h = ri(6, 15, R); n = 2 * h;
    var nm = two(R), good = pick([0, 1], R), claims = [h + ' + ' + h, (h - 1) + ' + ' + (h + 1)];
    if (good) claims.reverse();
    q = { fam: 'isdouble', kind: 'isdouble-who', form: form, lv: lv, n: n, h: h, names: nm, claims: claims, key: 'isd-who-' + n, figKind: 'none' };
    q.text = nm[0] + ' says ' + n + ' = ' + claims[0] + ' is a double. ' + nm[1] + ' says ' + n + ' = ' + claims[1] + ' is a double. Who is right?';
    det = choiceQ(q, [{ t: nm[0], ok: !good, tag: 'not-equal' }, { t: nm[1], ok: !!good, tag: 'not-equal' }, { t: 'Both', tag: 'not-equal' }], R, true);
    q.explain = { steps: ['Both sums make ' + n + '.', 'A double is the same number twice.', h + ' + ' + h + ' is the double, so ' + nm[good] + ' is right.'], fig: fig(function () { return n <= 24 ? rowsNode(n, '🔵') : barNode(n, h); }) };
    return finish(q, det, { 'not-equal': 'Both make ' + n + ', but ' + (h - 1) + ' + ' + (h + 1) + ' uses two different numbers. Only ' + h + ' + ' + h + ' is a double, so ' + nm[good] + ' is right.', 'count-error': 'Look for the same number twice.' });
  }
  function isdoubleAudit(q) {
    var right = q.choices[q.ans];
    if (q.form === 'which') { if (!isDbl(right) || q.choices.filter(isDbl).length !== 1 || q.choices.some(function (c) { return sum(c) !== q.n; })) return 'which answer'; return figRule(Object.assign({}, q, { lv: Math.min(q.lv, 3) })); }
    if (q.form === 'yesno') return (right === 'Yes') === (q.a === q.b) && q.lv === 3 ? '' : 'yes/no answer';
    if (q.form === 'can') return !isOdd(+right) && q.choices.filter(function (c) { return !isOdd(+c); }).length === 1 && q.lv === 4 ? '' : 'can answer';
    var gi = q.claims.map(isDbl).indexOf(true);
    return gi >= 0 && right === q.names[gi] && q.claims.filter(isDbl).length === 1 && q.lv === 4 ? '' : 'who answer';
  }
  function isdoubleBoard(q, R) {
    var k; do { k = ri(6, 9, R); } while (2 * k === q.n);
    var m = 2 * k, a = k - 1, b = k + 1, X = function (i) { return 110 + i * 42; }, top = [], bot = [];
    for (var i = 0; i < a; i++) top.push(dot(X(i), 128));
    for (i = 0; i < b; i++) bot.push(dot(X(i), 178));
    return { title: 'Is it a double?', steps: [
      { say: 'Someone says ' + m + ' = ' + a + ' + ' + b + ' is a double. Let’s check.', ink: [title('Is ' + a + ' + ' + b + ' a double?')] },
      { say: 'Draw ' + a + ' dots on top and ' + b + ' dots below.', ink: top.concat(bot) },
      { say: 'The rows are not equal. Two dots stick out at the end, so this is not a double.', ink: [ring(X(a) - 20, 156, 2 * 42 - 2, 44, 'ring'), T(300, 240, 'not equal', 'lab red')] },
      { say: 'Move one dot up. Now there are ' + k + ' and ' + k + '.', ink: [{ t: 'line', x1: X(b - 1) - 14, y1: 192, x2: X(b - 1) + 14, y2: 164, cls: 'cross' }, dot(X(a), 128, 'one new')] },
      { say: m + ' = ' + k + ' + ' + k + '. That is the double: the same number twice.', ink: [final(m + ' = ' + k + ' + ' + k)] }] };
  }

  /* ================= ODDMORE: an odd number is a double and one more ================= */
  var ODD_CTX = [
    function (n) { return n + ' children pair up for the trip to the National Museum. How many pairs can they make?'; },
    function (n) { return 'There are ' + n + ' shoes in the lost-property box. How many full pairs could there be?'; },
    function (n, a) { return a + ' has ' + n + ' socks. How many full pairs can ' + a + ' make?'; },
    function (n) { return n + ' children dance in pairs at the school concert. How many pairs dance?'; }];
  function oddmoreMake(lv, R) {
    var h = lv === 1 ? ri(2, 9, R) : lv === 2 ? ri(4, 17, R) : lv === 3 ? ri(5, 19, R) : ri(10, 24, R), n = 2 * h + 1, th = ri(0, THINGS.length - 1, R), thing = THINGS[th];
    var form = lv === 4 ? pick(['choice', 'context'], R) : 'dial';
    var q = { fam: 'oddmore', kind: 'oddmore-' + form, form: form, lv: lv, n: n, h: h, key: 'oddm-' + form + '-' + n + (lv === 1 ? '-' + th : '') };
    q.explain = { steps: [n + ' is odd: one is left with no partner.', 'Take that one away: ' + (n - 1) + ' = ' + h + ' + ' + h + '.', 'So ' + n + ' = ' + h + ' + ' + h + ' + 1.'] };
    var build = function (ask) { return n <= 25 ? rowsNode(n, thing.i) : barNode(n - 1, h, true, ask); };
    var tips = { 'pair-count': 'The one left over has no partner, so it does not make a pair. ' + h + ' + ' + h + ' + 1 = ' + n + '.', 'counted-all': 'That is all of them. Make pairs and count the pairs: ' + h + '.', 'count-error': 'Take away the one left over: ' + n + ' − 1 = ' + (n - 1) + '. Then split ' + (n - 1) + ' into two equal rows: ' + h + ' + ' + h + '.' };
    if (form === 'choice') {
      q.text = 'Which shows ' + n + ' as a double and one more?'; q.figKind = 'none'; q.explain.fig = fig(build);
      var det = choiceQ(q, [{ t: h + ' + ' + h + ' + 1', ok: true }, { t: (h + 1) + ' + ' + (h + 1) + ' + 1', tag: 'count-error' }, { t: h + ' + ' + h, tag: 'pair-count' }], R);
      tips['count-error'] = 'Add each one to check. Only ' + h + ' + ' + h + ' + 1 makes ' + n + '.'; tips['pair-count'] = h + ' + ' + h + ' makes ' + (n - 1) + '. Don’t forget the one left over: ' + h + ' + ' + h + ' + 1 = ' + n + '.';
      return finish(q, det, tips);
    }
    if (form === 'context') { var c = ri(0, ODD_CTX.length - 1, R); q.text = ODD_CTX[c](n, pick(NAMES, R)); q.key += '-' + c; q.figKind = 'none'; q.explain.fig = fig(build); }
    else { q.eq = [String(n), '=', '?', '+', '?', '+', '1']; q.text = lv === 1 ? 'These ' + n + ' ' + thing.w + ' make pairs with one left over. What is the missing number?' : n + ' is odd. It is a double and one more. What is the missing number?'; setFig(q, lv, build, 'Show me pairs'); }
    q.ans = h;
    return finish(q, function (v) {
      if (v === h + 1) return 'pair-count';
      if (v === n || v === n - 1) return 'counted-all';
      return 'count-error';
    }, tips);
  }
  function oddmoreAudit(q) {
    if (2 * q.h + 1 !== q.n) return 'numbers';
    if (q.form === 'choice') { var r = q.choices[q.ans]; return sum(r) === q.n && /^(\d+) \+ \1 \+ 1$/.test(r) && q.choices.filter(function (c) { return sum(c) === q.n; }).length === 1 && q.lv === 4 ? '' : 'choice answer'; }
    if (q.ans !== (q.n - 1) / 2) return 'oddmore answer';
    if (q.form === 'context') return q.lv === 4 && !q.fig ? '' : 'context rules';
    return figRule(q);
  }
  function oddmoreBoard(q, R) {
    var k; do { k = ri(q.lv === 1 ? 3 : 5, 8, R); } while (2 * k + 1 === q.n);
    var m = 2 * k + 1, L = rowsInk(m, 280, 140, 46);
    return { title: 'A double and one more', steps: [
      { say: 'Let’s show ' + m + ' as a double and one more.', ink: [title(m + ' = ? + ? + 1')] },
      { say: 'Draw ' + m + ' dots in two rows.', ink: L.dots },
      { say: 'One dot has no partner. That is the plus one.', ink: [dot(L.left.x, L.left.y, 'one new'), T(L.left.x, L.y2 + 4, '+ 1', 'small red')] },
      { say: 'The rest make two equal rows of ' + k + '.', ink: L.rings.concat([T(300, 250, k + ' + ' + k, 'lab good')]) },
      { say: 'So ' + m + ' = ' + k + ' + ' + k + ' + 1.', ink: [final(m + ' = ' + k + ' + ' + k + ' + 1')] }] };
  }

  /* ================= PATTERN: counting in twos ================= */
  function patternMake(lv, R) {
    var form = lv <= 2 ? 'next' : lv === 3 ? pick(['next', 'middle'], R) : pick(['back', 'big'], R), s, list, ans, step = 2;
    if (form === 'next') { s = lv === 1 ? ri(1, 22, R) : lv === 2 ? ri(10, 38, R) : ri(11, 89, R); list = [s, s + 2, s + 4]; ans = s + 6; }
    else if (form === 'middle') { s = ri(11, 91, R); list = [s, s + 2, '?', s + 6]; ans = s + 4; }
    else if (form === 'back') { s = ri(26, 99, R); step = -2; list = [s, s - 2, s - 4]; ans = s - 6; }
    else { var hund = ri(1, 9, R) * 100; s = hund - pick([3, 4, 5, 6], R); list = [s, s + 2, s + 4]; ans = s + 6; }
    var shown = list.concat(form === 'middle' ? [] : ['?']), last = form === 'middle' ? s + 2 : list[2], par = isOdd(s) ? 'odd' : 'even';
    var q = { fam: 'pattern', kind: 'pattern-' + form, form: form, lv: lv, list: list, step: step, ans: ans, key: 'pat-' + form + '-' + s };
    q.text = (form === 'back' ? 'Counting back in twos: ' : (par === 'odd' ? 'Odd' : 'Even') + ' numbers: ') + shown.join(', ') + '. ' + (form === 'middle' ? 'What number is missing?' : 'What comes next?');
    q.places = ans > 99 || s > 99 ? ['h', 't', 'o'] : ['t', 'o'];
    var full = form === 'middle' ? [s, s + 2, s + 4, s + 6] : list.concat([ans]);
    q.explain = { steps: ['The numbers ' + (step > 0 ? 'go up' : 'go down') + ' in twos: they are all ' + par + '.', last + (step > 0 ? ' + 2 = ' : ' − 2 = ') + ans + '.', 'So the missing number is ' + ans + '.'] };
    if (lv <= 2) setFig(q, lv, function () { return chartNode(lv === 1 ? 30 : 50); }, 'Show the number chart'); else { q.figKind = 'none'; q.explain.fig = fig(function () { return hopsNode(full, step); }); }
    return finish(q, function (v) {
      if (Math.abs(v - ans) === 1) return 'count-ones';
      if (form === 'back' && v === last + 2) return 'wrong-way';
      if (Math.abs(v - ans) === 10 || Math.abs(v - ans) === 100) return 'slip';
      return 'count-error';
    }, {
      'count-ones': 'These numbers ' + (step > 0 ? 'go up' : 'go down') + ' in twos, so they stay ' + par + '. ' + (step > 0 ? 'Add 2: ' + last + ' + 2 = ' : 'Take away 2: ' + last + ' − 2 = ') + ans + '.',
      'wrong-way': 'The numbers get smaller, so count back: ' + last + ' − 2 = ' + ans + '.',
      'slip': 'So close! Check the ' + (Math.abs(q.ans) > 99 ? 'hundreds and tens' : 'tens') + ': ' + last + (step > 0 ? ' + 2 = ' : ' − 2 = ') + ans + '.',
      'count-error': 'Each number is 2 ' + (step > 0 ? 'more' : 'less') + ' than the one before. ' + last + (step > 0 ? ' + 2 = ' : ' − 2 = ') + ans + '.'
    });
  }
  function patternAudit(q) {
    var L = q.list.filter(function (x) { return x !== '?'; }), s = L[0], d = q.step;
    var want = q.form === 'middle' ? s + 2 * d : s + 3 * d;
    if (q.ans !== want || L[1] - L[0] !== d || Math.abs(d) !== 2) return 'pattern answer';
    if (q.form === 'middle' && L[2] !== s + 3 * d) return 'middle pattern';
    if (q.form === 'big' && Math.floor(s / 100) === Math.floor(q.ans / 100)) return 'big pattern should cross a hundred';
    if ((q.form === 'back' || q.form === 'big') !== (q.lv === 4)) return 'gold forms';
    if (q.ans < 1 || String(q.ans).length > q.places.length) return 'dial';
    return q.lv <= 2 ? figRule(q) : (q.fig ? 'symbols only' : '');
  }
  function patternBoard(q, R) {
    var back = q.step < 0, s, k;
    do { s = q.form === 'big' ? ri(1, 4, R) * 100 - pick([4, 5, 6], R) : back ? ri(20, 60, R) : ri(q.lv === 1 ? 2 : 11, 60, R); } while (s === q.list[0]);
    var d = back ? -2 : 2, seq = [s, s + d, s + 2 * d, s + 3 * d], lo = Math.min(s, s + 3 * d) - 1, X = function (v) { return 64 + (v - lo) * 59; }, Y = 200, ink = [{ t: 'line', x1: 40, y1: Y, x2: 560, y2: Y, cls: 'axis' }];
    for (k = lo; k <= lo + 8; k++) { ink.push({ t: 'line', x1: X(k), y1: Y - 8, x2: X(k), y2: Y + 8, cls: 'axis' }); ink.push(T(X(k), Y + 32, k, 'tick')); }
    var hop = function (a, b) { var x1 = X(a), x2 = X(b); return [{ t: 'path', d: 'M' + x1 + ' ' + Y + ' Q' + (x1 + x2) / 2 + ' ' + (Y - 70) + ' ' + x2 + ' ' + Y, cls: back ? 'hop back' : 'hop' }, T((x1 + x2) / 2, Y - 44, (back ? '−' : '+') + '2', back ? 'small red' : 'small')]; };
    var marks = []; for (k = 0; k < 3; k++) marks.push({ t: 'circle', cx: X(seq[k]), cy: Y, r: 8, cls: 'dotmark' });
    var par = isOdd(s) ? 'odd' : 'even';
    return { title: back ? 'Counting back in twos' : 'Counting in twos', steps: [
      { say: 'What comes next: ' + seq.slice(0, 3).join(', ') + '?', ink: [title(seq.slice(0, 3).join(', ') + ', ?')] },
      { say: 'Draw a number line and mark ' + seq.slice(0, 3).join(', ') + '.', ink: ink.concat(marks) },
      { say: 'Each hop is ' + (back ? 'back 2' : '2') + '. We skip the ' + (par === 'odd' ? 'even' : 'odd') + ' numbers, so they stay ' + par + '.', ink: hop(seq[0], seq[1]).concat(hop(seq[1], seq[2])) },
      { say: 'One more hop lands on ' + seq[3] + '.', ink: hop(seq[2], seq[3]).concat([{ t: 'circle', cx: X(seq[3]), cy: Y, r: 9, cls: 'dotmark good' }]) },
      { say: 'So the next number is ' + seq[3] + '.', ink: [final('? = ' + seq[3], 316)] }] };
  }

  /* ================= SUMS: putting two groups together ================= */
  var RULE = { oo: 'odd + odd', ee: 'even + even', oe: 'odd + even' }, RULES = ['Always even', 'Always odd', 'Sometimes odd, sometimes even'];
  var SUM_CTX = [
    function (a, b, x, y) { return x + ' has ' + a + ' marbles. ' + y + ' has ' + b + ' marbles. They put them together. Can every marble have a partner?'; },
    function (a, b, x, y) { return x + ' picks ' + a + ' dates and ' + y + ' picks ' + b + '. They put them on one plate. Can every date have a partner?'; },
    function (a, b) { return 'Class 2A has ' + a + ' children and Class 2B has ' + b + '. They walk to the AISR library together in pairs. Can every child have a partner?'; }];
  var JOIN = ['Yes, none left over', 'No, one is left over'];
  function sumsMake(lv, R) {
    var form = lv <= 2 ? 'groups' : lv === 3 ? 'number' : pick(['rule', 'context'], R), a, b, q, det, nm = two(R);
    if (form === 'rule') {
      var kd = pick(['oo', 'ee', 'oe'], R);
      q = { fam: 'sums', kind: 'sums-rule', form: form, lv: lv, rule: kd, key: 'sums-r-' + kd, text: 'Is ' + RULE[kd] + ' always even, always odd, or sometimes each?' };
      var rightR = kd === 'oe' ? 1 : 0;
      det = choiceQ(q, RULES.map(function (t, i) { return { t: t, ok: i === rightR, tag: kd === 'ee' ? 'count-error' : 'pair-count' }; }), R, true);
      var ex = { oo: [7, 9], ee: [6, 8], oe: [7, 4] }[kd];
      q.explain = { steps: [{ oo: 'Each odd number has one left over.', ee: 'Even numbers have no leftovers.', oe: 'Only the odd number has one left over.' }[kd], { oo: 'The two leftovers make a pair.', ee: 'Together there are still none left over.', oe: 'It has no partner, so one is still left over.' }[kd], 'So ' + RULE[kd] + ' is always ' + (kd === 'oe' ? 'odd' : 'even') + ', like ' + ex[0] + ' + ' + ex[1] + ' = ' + (ex[0] + ex[1]) + '.'], fig: fig(function () { return groupsNode(ex[0], ex[1], '🔵', '🟠'); }) };
      return finish(q, det, { 'pair-count': kd === 'oo' ? 'Each odd number has one left over, and the two leftovers make a pair. So odd + odd is always even: 7 + 9 = 16.' : 'Only the odd number has one left over, and nothing can partner it. So odd + even is always odd: 7 + 4 = 11.', 'count-error': 'Even numbers have no leftovers, so together there are none left over. Even + even is always even: 6 + 8 = 14.' });
    }
    if (form === 'context') { a = ri(11, 29, R); b = ri(11, 29, R); }
    else if (lv === 1) { a = ri(2, 9, R); b = ri(2, 9, R); }
    else if (lv === 2) { a = ri(3, 12, R); b = ri(3, 12, R); }
    else { a = ri(5, 19, R); b = ri(5, 19, R); }
    var s = a + b, both = isOdd(a) && isOdd(b), one = isOdd(a) !== isOdd(b), ths = shuffle([0, 1, 2, 3, 4, 5, 6, 7], R), A = THINGS[ths[0]];
    q = { fam: 'sums', kind: 'sums-' + form, form: form, lv: lv, a: a, b: b, key: 'sums-' + form + '-' + a + '-' + b };
    var tg = both || one ? 'pair-count' : 'count-error';
    if (form === 'number') { q.text = 'Is ' + a + ' + ' + b + ' odd or even?'; det = oeQ(q, s, R, function () { return tg; }); }
    else {
      var c = ri(0, SUM_CTX.length - 1, R);
      q.text = form === 'context' ? SUM_CTX[c](a, b, nm[0], nm[1]) : nm[0] + ' has ' + a + ' ' + A.w + '. ' + nm[1] + ' has ' + b + '. They put them together. Can every one have a partner?';
      if (form === 'context') q.key += '-' + c;
      det = choiceQ(q, [{ t: JOIN[0], ok: !isOdd(s), tag: tg }, { t: JOIN[1], ok: isOdd(s), tag: tg }], R, true);
    }
    q.explain = { steps: [a + ' is ' + oe(a) + ' and ' + b + ' is ' + oe(b) + '.', both ? 'Each has one left over. The two leftovers make a pair.' : one ? 'Only one of them has one left over. It has no partner.' : 'Neither has one left over.', a + ' + ' + b + ' = ' + s + ', which is ' + oe(s) + '.'] };
    var build = function () { return a + b <= 22 ? groupsNode(a, b, A.i, A.i) : blocksNode(s); };
    if (form === 'groups') setFig(q, lv, build, 'Show me pairs'); else { q.figKind = 'none'; q.explain.fig = fig(build); }
    return finish(q, det, {
      'pair-count': both ? a + ' and ' + b + ' are both odd, so each has one left over. The two leftovers make a pair, so ' + a + ' + ' + b + ' = ' + s + ' is even.' : 'Only one of the numbers is odd. Its leftover has no partner, so ' + a + ' + ' + b + ' = ' + s + ' is odd.',
      'count-error': a + ' and ' + b + ' are both even, so every one has a partner. Together, ' + s + ' is even too.'
    });
  }
  function sumsAudit(q) {
    var right = q.choices[q.ans];
    if (q.form === 'rule') return right === RULES[q.rule === 'oe' ? 1 : 0] && q.lv === 4 ? '' : 'rule answer';
    var s = q.a + q.b;
    if (q.form === 'number') { if (right !== OE[isOdd(s) ? 0 : 1]) return 'sum answer'; return q.lv === 3 && !q.fig ? '' : 'level rules'; }
    if (right !== JOIN[isOdd(s) ? 1 : 0]) return 'join answer';
    if (q.form === 'context') return q.lv === 4 && !q.fig ? '' : 'context rules';
    return figRule(q);
  }
  function sumsBoard(q, R) {
    var a, b; do { a = ri(3, 9, R); b = ri(3, 9, R); } while ((a === q.a && b === q.b) || (q.form === 'rule' ? !(isOdd(a) && isOdd(b)) : false));
    if (q.rule === 'oe' && isOdd(b)) b += b < 9 ? 1 : -1;
    if (q.rule === 'ee') { if (isOdd(a)) a += 1; if (isOdd(b)) b += 1; }
    var s = a + b, A = rowsInk(a, 160, 140, 40), B = rowsInk(b, 440, 140, 40);
    B.dots.forEach(function (d) { d.cls = 'one new'; });
    var both = A.left && B.left, link = [];
    if (both) link = [{ t: 'path', d: 'M' + A.left.x + ' ' + (A.left.y - 22) + ' Q300 ' + 60 + ' ' + B.left.x + ' ' + (B.left.y - 22), cls: 'hop' }, T(300, 128, 'a new pair!', 'small')];
    else if (A.left || B.left) { var L = A.left || B.left; link = [ring(L.x - 19, L.y - 19, 38, 38, 'ring'), T(L.x, L.y + 96, 'no partner', 'small red')]; }
    else link = [T(300, 262, 'no leftovers', 'small')];
    return { title: 'Putting groups together', steps: [
      { say: 'Is ' + a + ' + ' + b + ' odd or even? Let’s draw both groups.', ink: [title(a + ' + ' + b + ': odd or even?')] },
      { say: 'Draw ' + a + ' in two rows, then ' + b + ' in two rows.', ink: A.dots.concat(B.dots, [T(300, 172, '+', 'big')]) },
      { say: a + ' is ' + oe(a) + ' and ' + b + ' is ' + oe(b) + '. Ring the pairs in each group.', ink: A.rings.concat(B.rings) },
      { say: both ? 'Each group has one left over. Put the two leftovers together: they make a pair!' : A.left || B.left ? 'Only one group has one left over. It has no partner.' : 'Neither group has one left over.', ink: link },
      { say: 'So ' + a + ' + ' + b + ' = ' + s + ' is ' + oe(s) + '.', ink: [final(a + ' + ' + b + ' = ' + s + ' is ' + oe(s), 318)] }] };
  }

  var fam = {
    pairs: { make: pairsMake, audit: pairsAudit, board: pairsBoard },
    ones: { make: onesMake, audit: onesAudit, board: onesBoard },
    find: { make: findMake, audit: findAudit, board: findBoard },
    double: { make: doubleMake, audit: doubleAudit, board: doubleBoard },
    isdouble: { make: isdoubleMake, audit: isdoubleAudit, board: isdoubleBoard },
    oddmore: { make: oddmoreMake, audit: oddmoreAudit, board: oddmoreBoard },
    pattern: { make: patternMake, audit: patternAudit, board: patternBoard },
    sums: { make: sumsMake, audit: sumsAudit, board: sumsBoard }
  };
  // every tip: kind, to the child, and never an em dash
  function tipAudit(q) {
    var tags = ['tens-digit', 'big-round', 'pair-count', 'not-equal', 'count-error', 'counted-all', 'count-ones', 'wrong-way', 'slip'];
    for (var i = 0; i < tags.length; i++) { var t = q.tip(tags[i]); if (/—/.test(t)) return 'em dash in tip ' + tags[i]; }
    if (/—/.test(q.text + ' ' + q.explain.steps.join(' '))) return 'em dash in text';
    return '';
  }
  // one skill = one family with the level read from the score
  function skill(id, f) {
    var F = fam[f];
    return {
      id: id,
      make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var q = F.make(lv, R); q.level = lv; return q; }, R, recent || []); },
      board: function (q, R) { return F.board(q, R); },
      audit: function (q) { return (q.fam !== f ? 'wrong family ' + q.fam : '') || (q.level !== q.lv ? 'level' : '') || F.audit(q) || tipAudit(q); },
      boardAudit: boardAudit
    };
  }
  window.G23OddEven = { ri: ri, pick: pick, shuffle: shuffle, isOdd: isOdd, lev: lev, fresh: fresh, fam: fam, skill: skill, boardAudit: boardAudit, tipAudit: tipAudit };
})();
