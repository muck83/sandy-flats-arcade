/* Shared kit for the pv-bundle Practice to 100 skills (g23/practice/pv-bundle/*.js), place value to 1,000 (2.NBT.1).
   Exposed as window.G23PvBundle. It holds the question makers of every family (read, value, blocks, zero, tens, regroup,
   trade) so each skill file and the mixed review make the same questions, plus number words for the spoken text, the
   misconception tags of the pv-bundle lesson (digit-value, zero-place, regroup-tens, conservation, decompose; also
   wrong-place, concat-like and count-error for practice slips), kind tips to the child, worked steps, the whiteboard
   sketch (hundreds as squares, tens as sticks, ones as dots, trades circled and replaced) and fresh().
   fam[x].make(lv, R) -> question for level lv (1: score 0-39, 2: 40-79, 3: 80-100); fam[x].board(q, R) -> worked example
   on different numbers of the same kind; fam[x].audit(q) -> '' or what is wrong. Our own wording: no IXL text. */
(function () {
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENW = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { // 305 -> "three hundred five", 346 -> "three hundred forty-six"
    var h = Math.floor(n / 100), r = n % 100, out = [];
    if (h) out.push(NUM[h] + ' hundred');
    if (r) out.push(r < 20 ? NUM[r] : TENW[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : ''));
    return out.join(' ') || 'zero';
  }
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function dg(n) { return { h: Math.floor(n / 100), t: Math.floor(n / 10) % 10, o: n % 10 }; }
  function val(h, t, o) { return h * 100 + t * 10 + o; }
  var PN = { h: 'hundreds', t: 'tens', o: 'ones' }, PS = { h: 'hundred', t: 'ten', o: 'one' }, PV = { h: 100, t: 10, o: 1 };
  function cnt(k, p) { return k + ' ' + (k === 1 ? PS[p] : PN[p]); }
  function cntW(k, p) { return (k < 20 ? NUM[k] : words(k)) + ' ' + (k === 1 ? PS[p] : PN[p]); }
  // "2 hundreds, 14 tens and 3 ones" (no hundreds part when h is 0 and skipH)
  function parts(h, t, o, skipH, and) {
    var a = []; if (h || !skipH) a.push(cnt(h, 'h')); a.push(cnt(t, 't')); a.push(cnt(o, 'o'));
    return and === false ? a.join(', ') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  }
  function partsW(h, t, o, skipH) { var a = []; if (h || !skipH) a.push(cntW(h, 'h')); a.push(cntW(t, 't')); a.push(cntW(o, 'o')); return a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function lev(score) { return score < 40 ? 1 : score < 80 ? 2 : 3; }
  function distinct3(n) { var d = dg(n); return d.h && d.t && d.o && d.h !== d.t && d.h !== d.o && d.t !== d.o; }
  function isPerm(n, v) { var a = String(n).split('').sort().join(''), b = String(v).split('').sort().join(''); return v !== n && String(v).length === String(n).length && a === b; }
  // pick a question whose key is not among the recent ones
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  // give a question its check/detect/tip: detect(v) never tags the right answer, and every wrong answer gets a tag
  function finish(q, det, tips) {
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; var t = det(v); return t && tips[t] ? t : 'count-error'; };
    q.tip = function (tag) { return tips[tag] || tips['count-error'] || ''; };
    if (q.input !== 'choice') q.places = ['h', 't', 'o'];
    q.tools = []; return q;
  }
  function choiceQ(q, opts, R) { // opts: [{t, ok, tag}]
    opts = shuffle(opts, R); q.input = 'choice'; q.choices = opts.map(function (o) { return String(o.t); }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true); q.opts = opts;
    return function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
  }
  // a still picture of base-ten blocks (no numbers shown, nothing read aloud)
  // on a phone the flats would stack one per row, so the block size (--c) shrinks to keep the card from scrolling
  function blocksFig(h, t, o) {
    return { node: function () {
      var n = G23BT({ skin: 'blocks', still: true, readout: 'hidden', h: h, t: t, o: o }).node;
      if (window.innerWidth < 520) n.style.setProperty('--c', h > 2 ? '4px' : '5px');
      return n;
    } };
  }

  /* ---------- whiteboard sketch: 600 x 340; hundreds left, tens middle, ones right ---------- */
  var CX = { h: 107, t: 313, o: 504 }, LY = 278, FY = 330;
  function T(x, y, s, cls) { return { t: 'text', x: x, y: y, 'text-anchor': 'middle', cls: cls || 'lab', txt: String(s) }; }
  function hunXY(i) { return { x: 24 + (i % 3) * 58, y: 86 + Math.floor(i / 3) * 56 }; }
  function flat(i, isNew) { // a hundred: a square with a light 10 x 10 grid
    var p = hunXY(i), x = p.x, y = p.y, d = 'M' + x + ' ' + y + ' h50 v50 h-50 Z';
    for (var k = 10; k < 50; k += 10) d += ' M' + (x + k) + ' ' + y + ' v50 M' + x + ' ' + (y + k) + ' h50';
    return { t: 'path', d: d, cls: isNew ? 'ring' : 'flat', style: 'stroke-width:2.5' };
  }
  function flatX(i) { var p = hunXY(i); return { t: 'line', x1: p.x - 4, y1: p.y + 54, x2: p.x + 54, y2: p.y - 4, cls: 'cross' }; }
  function flatTxt(i, s) { var p = hunXY(i); return [{ t: 'rect', x: p.x + 7, y: p.y + 12, width: 36, height: 26, rx: 6, cls: 'badge', style: 'fill:#FDFDFB;stroke:#1D4E80;stroke-width:2' }, T(p.x + 25, p.y + 33, s, 'small')]; }
  function tenXY(i) { return { x: 236 + (i % 10) * 17, y: 92 + Math.floor(i / 10) * 58 }; }
  function stick(i) { var p = tenXY(i); return { t: 'line', x1: p.x, y1: p.y, x2: p.x, y2: p.y + 48, cls: 'ten' }; }
  function stickX(i) { var p = tenXY(i); return { t: 'line', x1: p.x - 8, y1: p.y + 44, x2: p.x + 8, y2: p.y + 4, cls: 'cross' }; }
  function ringRow(r) { return { t: 'rect', x: 224, y: 86 + r * 58, width: 177, height: 60, rx: 10, cls: 'ring' }; }
  function oneXY(i) { return { x: 452 + (i % 5) * 26, y: 104 + Math.floor(i / 5) * 26 }; }
  function dot(i, isNew) { var p = oneXY(i); return { t: 'circle', cx: p.x, cy: p.y, r: 9, cls: 'one' + (isNew ? ' new' : '') }; }
  function dotX(i) { var p = oneXY(i); return { t: 'line', x1: p.x - 10, y1: p.y + 10, x2: p.x + 10, y2: p.y - 10, cls: 'cross' }; }
  function ringDots(r0) { return { t: 'rect', x: 438, y: 90 + r0 * 26, width: 132, height: 54, rx: 12, cls: 'ring' }; }
  function heads() { return [T(CX.h, 74, 'hundreds', 'tick'), T(CX.t, 74, 'tens', 'tick'), T(CX.o, 74, 'ones', 'tick')]; }
  function range(a, b, f) { var out = []; for (var i = a; i < b; i++) out.push(f(i)); return out; }
  function title(s) { return T(300, 44, s, s.length <= 12 ? 'big' : 'lab'); }
  function final(s) { return T(300, FY, s, s.length <= 18 ? 'big good' : 'lab good'); }
  function labels(h, t, o, good) { var c = good ? 'lab good' : 'lab'; return [T(CX.h, LY, cnt(h, 'h'), c), T(CX.t, LY, cnt(t, 't'), c), T(CX.o, LY, cnt(o, 'o'), c)]; }
  // draw a number as blocks (t, o up to 19), one step per place
  function drawSteps(h, t, o) {
    return [
      { say: h ? 'Draw ' + cntW(h, 'h') + ' as squares.' : 'There are no hundreds.', ink: heads().concat(range(0, h, function (i) { return flat(i); })) },
      { say: t ? 'Draw ' + cntW(t, 't') + ' as sticks.' : 'There are no tens.', ink: range(0, t, stick) },
      { say: o ? 'Draw ' + cntW(o, 'o') + ' as dots.' : 'There are no ones.', ink: range(0, o, function (i) { return dot(i); }) }];
  }
  function drawAll(h, t, o, say) {
    var ink = heads().concat(range(0, h, function (i) { return flat(i); }), range(0, t, stick), range(0, o, function (i) { return dot(i); }));
    return { say: say, ink: ink };
  }
  // trade 10 ones for a ten, then 10 tens for a hundred (when there are that many); returns the steps and the new counts
  function tradeSteps(h, t, o) {
    var steps = [];
    if (o >= 10) {
      steps.push({ say: 'There are ' + NUM[o] + ' ones. Circle ten of them and trade them for one ten.', ink: [ringDots(0)].concat(range(0, 10, dotX), [stick(t)]) });
      o -= 10; t += 1;
    }
    if (t >= 10) {
      steps.push({ say: 'Now there are ' + words(t) + ' tens. Circle ten tens and trade them for one hundred.', ink: [ringRow(0)].concat(range(0, 10, stickX), [flat(h, true)]) });
      t -= 10; h += 1;
    }
    return { steps: steps, h: h, t: t, o: o };
  }
  // check a board stays inside the 600 x 340 board (text width estimated)
  function boardAudit(B) {
    if (B.steps.length < 3 || B.steps.length > 6) return B.steps.length + ' steps';
    var size = { big: 46, lab: 28, small: 22, tick: 20 };
    for (var s = 0; s < B.steps.length; s++) for (var k = 0; k < B.steps[s].ink.length; k++) {
      var sh = B.steps[s].ink[k], bad = false;
      if (sh.t === 'rect') bad = sh.x < 0 || sh.y < 0 || sh.x + sh.width > 600 || sh.y + sh.height > 340;
      else if (sh.t === 'line') bad = [sh.x1, sh.x2].some(function (x) { return x < 0 || x > 600; }) || [sh.y1, sh.y2].some(function (y) { return y < 0 || y > 340; });
      else if (sh.t === 'circle') bad = sh.cx - sh.r < 0 || sh.cx + sh.r > 600 || sh.cy - sh.r < 0 || sh.cy + sh.r > 340;
      else if (sh.t === 'path') { var p = hunXY(8); bad = !(sh.d && p.y + 50 <= 340); }
      else if (sh.t === 'text') { var fs = size[(sh.cls || 'lab').split(' ')[0]] || 30, w = String(sh.txt).length * fs * 0.48; bad = sh.x - w / 2 < 0 || sh.x + w / 2 > 600 || sh.y - fs * 0.75 < 0 || sh.y > 340; }
      if (bad) return 'shape outside the board: ' + JSON.stringify(sh);
    }
    return '';
  }
  // a different example of the same family and level
  function other(make, q, R, lv) { for (var g = 0; g < 60; g++) { var e = make(lv || q.lv, R, q.kind); if (q.n != null ? e.n !== q.n : e.ans !== q.ans) return e; } return make(lv || q.lv, R, q.kind); }

  /* ================= READ: digits in places, and building a number from its places ================= */
  function nRead(lv, R, two) {
    if (two) { var a; do { a = ri(12, 98, R); } while (a % 10 === 0 || Math.floor(a / 10) === a % 10); return a; }
    var n; do { n = ri(lv === 1 ? 123 : 101, 987, R); } while (lv === 1 ? !distinct3(n) : lv === 2 ? (n % 111 === 0) : false); return n;
  }
  function readMake(lv, R, want) {
    var form = want && /read-/.test(want) ? want.slice(5) : lv === 1 ? (R() < 0.6 ? 'digit' : 'build') : lv === 2 ? (R() < 0.55 ? 'digit' : 'build') : pick(['digit', 'digit', 'build', 'order'], R);
    if (form === 'digit') {
      var two = lv === 1 && R() < 0.3, n = nRead(lv, R, two), d = dg(n), places = two ? ['t', 'o'] : ['h', 't', 'o'], p = pick(places, R), ans = d[p];
      var how = lv > 1 && R() < 0.5, pos = two ? { t: 'first', o: 'last' }[p] : { h: 'first', t: 'middle', o: 'last' }[p];
      var q = { fam: 'read', kind: 'read-digit', lv: lv, n: n, place: p, two: two, ans: ans, key: 'read-d-' + p + '-' + n };
      q.text = how ? 'How many ' + PN[p] + ' does the ' + PS[p] + 's place of ' + n + ' show?' : 'What digit is in the ' + PS[p] + 's place of ' + n + '?';
      q.say = how ? 'How many ' + PN[p] + ' does the ' + PS[p] + 's place of ' + words(n) + ' show?' : 'What digit is in the ' + PS[p] + 's place of ' + words(n) + '?';
      q.eq = [String(n)];
      q.explain = { steps: [n + ' is ' + (two ? cnt(d.t, 't') + ' and ' + cnt(d.o, 'o') : parts(d.h, d.t, d.o)) + '.', 'The ' + PS[p] + 's place is the ' + pos + ' digit.', 'So the answer is ' + ans + (p !== 'o' && ans ? ' (' + cnt(ans, p) + ', worth ' + ans * PV[p] + ').' : '.')] };
      return finish(q, function (v) {
        if (p !== 'o' && ans && v === ans * PV[p]) return 'digit-value';
        if (v === n) return 'digit-value';
        for (var i = 0; i < places.length; i++) { var o = places[i]; if (o !== p && d[o] !== ans && (v === d[o] || (d[o] && v === d[o] * PV[o]))) return 'wrong-place'; }
        return 'count-error';
      }, {
        'digit-value': 'The question asks for the digit, not what it is worth. The ' + PS[p] + 's place of ' + n + ' shows ' + ans + '.',
        'wrong-place': 'Places go hundreds, tens, ones from the left. In ' + n + ' the ' + PS[p] + 's digit is the ' + pos + ' one: ' + ans + '.',
        'count-error': 'Say ' + n + ' in parts: ' + (two ? cnt(d.t, 't') + ', ' + cnt(d.o, 'o') : parts(d.h, d.t, d.o, false, false)) + '. Then pick the ' + PN[p] + '.'
      });
    }
    var h = ri(1, 9, R), t = ri(lv === 1 ? 1 : 0, 9, R), o = ri(lv === 1 ? 1 : 0, 9, R);
    if (lv === 2 && t && o && R() < 0.3) { if (R() < 0.5) t = 0; else o = 0; }
    var nb = val(h, t, o), list = [[h, 'h'], [t, 't'], [o, 'o']], order = [0, 1, 2];
    if (form === 'order') { do { order = shuffle([0, 1, 2], R); } while (order.join('') === '012'); }
    var said = order.map(function (i) { return cnt(list[i][0], list[i][1]); }), saidW = order.map(function (i) { return cntW(list[i][0], list[i][1]); });
    var qb = { fam: 'read', kind: form === 'order' ? 'read-order' : 'read-build', lv: lv, h: h, t: t, o: o, n: nb, order: order, ans: nb, key: 'read-b-' + order.join('') + '-' + nb };
    qb.text = 'What number has ' + said[0] + ', ' + said[1] + ' and ' + said[2] + '?';
    qb.say = 'What number has ' + saidW[0] + ', ' + saidW[1] + ' and ' + saidW[2] + '?';
    var inOrder = order.map(function (i) { return list[i][0]; }).join('');
    qb.explain = { steps: ['Hundreds first: ' + h + '.', 'Then tens: ' + t + (t ? '.' : ' (none, so a 0 holds the place).'), 'Then ones: ' + o + (o ? '.' : ' (none, so a 0 holds the place).'), 'So the number is ' + nb + '.'] };
    return finish(qb, function (v) {
      if (t === 0 && (v === h * 10 + o || v === h * 100 + o * 10)) return 'zero-place';
      if (o === 0 && (v === h * 10 + t || v === h * 100 + t)) return 'zero-place';
      if (form === 'order' && v === +inOrder) return 'digit-value';
      if (isPerm(nb, v) || v === h + t + o) return 'digit-value';
      return 'count-error';
    }, {
      'digit-value': 'Each part has its own place: hundreds on the left, then tens, then ones. ' + parts(h, t, o) + ' is ' + nb + '.',
      'zero-place': 'There are no ' + (t === 0 ? 'tens' : 'ones') + ', so write a 0 to hold that place: ' + nb + '.',
      'count-error': 'Write the hundreds digit, then the tens digit, then the ones digit: ' + h + ', ' + t + ', ' + o + '.'
    });
  }
  function readAudit(q) {
    if (q.kind === 'read-digit') {
      if (q.ans !== dg(q.n)[q.place]) return 'digit answer';
      if (q.two ? !(q.n >= 10 && q.n <= 99 && q.place !== 'h') : !(q.n >= 100 && q.n <= 999)) return 'number size';
      if (q.lv === 1 && !q.two && !distinct3(q.n)) return 'level 1 digits should be different and not 0';
      if (q.two && q.lv !== 1) return 'two-digit only at level 1';
    } else {
      if (q.ans !== val(q.h, q.t, q.o) || q.h < 1 || q.t > 9 || q.o > 9) return 'build answer';
      if (q.lv === 1 && (!q.t || !q.o)) return 'level 1 build has a zero';
      if (q.kind === 'read-order' && (q.lv !== 3 || q.order.join('') === '012')) return 'order rules';
    }
    return '';
  }
  function readBoard(q, R) {
    var e = other(readMake, q, R, q.lv), n = e.n, d = dg(n), two = e.two;
    if (e.kind === 'read-digit') {
      var p = e.place, steps = [{ say: 'Let’s read ' + words(n) + ' and find its ' + PN[p] + '.', ink: [title(String(n))] }];
      var ds = drawSteps(d.h, d.t, d.o);
      ds[0].ink.push(T(CX.h, LY, cnt(d.h, 'h'))); ds[1].ink.push(T(CX.t, LY, cnt(d.t, 't'))); ds[2].ink.push(T(CX.o, LY, cnt(d.o, 'o')));
      if (two) { ds[1].ink = ds[0].ink.slice(0, 3).concat(ds[1].ink); ds.shift(); }
      steps = steps.concat(ds);
      steps.push({ say: 'The ' + PS[p] + 's place shows ' + d[p] + '. So the answer is ' + d[p] + '.', ink: [{ t: 'rect', x: CX[p] - 92, y: 252, width: 184, height: 36, rx: 12, cls: 'ring' }, final(PS[p] + 's place: ' + d[p])] });
      return { title: 'Reading the places', steps: steps };
    }
    var said = e.order.map(function (i) { return [cnt(e.h, 'h'), cnt(e.t, 't'), cnt(e.o, 'o')][i]; }).join(', ');
    var st = [{ say: 'What number has ' + said + '?', ink: [title(said)] }].concat(drawSteps(e.h, e.t, e.o));
    st.push({ say: 'Write the hundreds, then the tens, then the ones' + (e.t && e.o ? '' : ', with a 0 where there are none') + '. The number is ' + words(n) + '.', ink: labels(e.h, e.t, e.o).concat([final('= ' + n)]) });
    return { title: 'Building a number', steps: st };
  }

  /* ================= VALUE: what a digit is worth ================= */
  function valueMake(lv, R, want) {
    var form = want ? (want === 'value-pick' ? 'pick' : 'dial') : lv === 3 && R() < 0.45 ? 'pick' : 'dial';
    if (form === 'pick') {
      var dd = ri(1, 9, R), tp = pick(['h', 't'], R), nums = [];
      for (var g = 0; g < 200 && nums.length < 3; g++) {
        var p0 = ['h', 't', 'o'][nums.length], a = {};
        ['h', 't', 'o'].forEach(function (pl) { if (pl === p0) a[pl] = dd; else { var x; do { x = ri(pl === 'h' ? 1 : 0, 9, R); } while (x === dd); a[pl] = x; } });
        var x0 = val(a.h, a.t, a.o); if (!nums.some(function (y) { return y.n === x0; })) nums.push({ n: x0, p: p0 });
      }
      var target = dd * PV[tp], q = { fam: 'value', kind: 'value-pick', lv: lv, digit: dd, place: tp, target: target, nums: nums, key: 'value-p-' + dd + tp + '-' + nums.map(function (x) { return x.n; }).join('.') };
      var det = choiceQ(q, nums.map(function (x) { return { t: x.n, ok: x.p === tp, tag: 'wrong-place' }; }), R);
      q.text = 'In which number is the ' + dd + ' worth ' + target + '?'; q.say = 'In which number is the ' + NUM[dd] + ' worth ' + words(target) + '?';
      var right = nums.filter(function (x) { return x.p === tp; })[0].n;
      q.explain = { steps: ['A digit is worth ' + target + ' when it means ' + cnt(dd, tp) + '.', 'So the ' + dd + ' must be in the ' + PS[tp] + 's place.', 'In ' + right + ' the ' + dd + ' is in the ' + PS[tp] + 's place: it is worth ' + target + '.'] };
      return finish(q, det, { 'wrong-place': 'Find the ' + dd + ' in each number. It is worth ' + target + ' only in the ' + PS[tp] + 's place, the ' + (tp === 'h' ? 'first' : 'middle') + ' digit.', 'count-error': 'Look at where the ' + dd + ' sits in each number.' });
    }
    var two = lv === 1 && R() < 0.25, p, n, d;
    for (var k = 0; k < 200; k++) {
      p = two ? 't' : pick(lv === 1 ? ['h', 't'] : ['h', 't', 'o'], R);
      n = two ? ri(12, 98, R) : lv === 1 ? ri(123, 987, R) : ri(101, 999, R); d = dg(n);
      var ds = two ? [d.t, d.o] : [d.h, d.t, d.o];
      if (!d[p] || ds.filter(function (x) { return x === d[p]; }).length > 1) continue;
      if (lv === 1 && !two && !distinct3(n)) continue;
      if (two && (d.t === d.o || !d.o)) continue;
      break;
    }
    var dig = d[p], ans = dig * PV[p], q2 = { fam: 'value', kind: 'value-dial', lv: lv, n: n, place: p, digit: dig, two: two, ans: ans, key: 'value-d-' + p + '-' + n };
    var phr = lv > 1 && R() < 0.4;
    q2.text = phr ? 'What is the value of the ' + dig + ' in ' + n + '?' : 'What is the ' + dig + ' in ' + n + ' worth?';
    q2.say = phr ? 'What is the value of the ' + NUM[dig] + ' in ' + words(n) + '?' : 'What is the ' + NUM[dig] + ' in ' + words(n) + ' worth?';
    q2.eq = [String(n)];
    q2.explain = { steps: ['Find the ' + dig + ' in ' + n + '.', 'It is in the ' + PS[p] + 's place.', cnt(dig, p) + (p === 'o' ? ' is just ' + ans : ' = ' + ans) + ', so the ' + dig + ' is worth ' + ans + '.'] };
    var places = two ? ['t', 'o'] : ['h', 't', 'o'];
    return finish(q2, function (v) {
      if (p !== 'o' && v === dig) return 'digit-value';
      if (v === n) return 'digit-value';
      for (var i = 0; i < places.length; i++) if (places[i] !== p && v === dig * PV[places[i]]) return 'wrong-place';
      return 'count-error';
    }, {
      'digit-value': p === 'o' ? 'Only the ' + dig + ' itself: it is in the ones place, so it is worth ' + dig + '.' : 'The ' + dig + ' is in the ' + PS[p] + 's place, so it means ' + cnt(dig, p) + '. ' + cnt(dig, p) + ' are worth ' + ans + ', not just ' + dig + '.',
      'wrong-place': 'Check the place of the ' + dig + '. In ' + n + ' it is in the ' + PS[p] + 's place, so it is worth ' + ans + '.',
      'count-error': p === 'o' ? 'A digit in the ones place is worth just itself: ' + dig + '.' : cnt(dig, p) + ': count ' + range(1, dig + 1, function (i) { return i * PV[p]; }).join(', ') + '. So it is worth ' + ans + '.'
    });
  }
  function valueAudit(q) {
    if (q.kind === 'value-pick') {
      var right = q.nums.filter(function (x) { return dg(x.n)[q.place] === q.digit && x.p === q.place; });
      if (right.length !== 1 || q.choices[q.ans] !== String(right[0].n)) return 'pick answer';
      if (q.nums.some(function (x) { var d = dg(x.n); return [d.h, d.t, d.o].filter(function (y) { return y === q.digit; }).length !== 1; })) return 'digit appears more than once';
      if (q.lv !== 3) return 'pick only in gold';
      return '';
    }
    var d = dg(q.n);
    if (d[q.place] !== q.digit || q.ans !== q.digit * PV[q.place]) return 'value answer';
    if ([q.two ? -1 : d.h, d.t, d.o].filter(function (x) { return x === q.digit; }).length !== 1) return 'the digit is not unique';
    if (q.lv === 1 && q.place === 'o') return 'level 1 asks tens or hundreds';
    return '';
  }
  function valueBoard(q, R) {
    var e = other(valueMake, { kind: 'value-dial', ans: q.ans, n: q.n, lv: q.lv }, R, q.lv === 3 ? 2 : q.lv), n = e.n, d = dg(n), p = e.place;
    if (q.kind === 'value-pick') p = q.place === 'h' ? 't' : 'h';
    if (!d[p]) p = e.place;
    var dig = d[p], v = dig * PV[p], steps = [{ say: 'What is the ' + NUM[dig] + ' in ' + words(n) + ' worth?', ink: [title(String(n))] }].concat(drawSteps(d.h, d.t, d.o));
    steps[1].ink.push(T(CX.h, LY, cnt(d.h, 'h'))); steps[2].ink.push(T(CX.t, LY, cnt(d.t, 't'))); steps[3].ink.push(T(CX.o, LY, cnt(d.o, 'o')));
    steps.push({ say: 'The ' + dig + ' is in the ' + PS[p] + 's place. ' + cntW(dig, p) + ' ' + (p === 'o' ? 'is just ' : 'are worth ') + words(v) + '.', ink: [{ t: 'rect', x: CX[p] - 92, y: 252, width: 184, height: 36, rx: 12, cls: 'ring' }, final('the ' + dig + ' is worth ' + v)] });
    return { title: 'What a digit is worth', steps: steps };
  }

  /* ================= BLOCKS: read a still picture of blocks ================= */
  function blocksMake(lv, R, want) {
    var kind = want || (lv === 1 ? 'blocks-neat' : lv === 2 ? (R() < 0.6 ? 'blocks-zero' : 'blocks-neat') : (R() < 0.7 ? 'blocks-trade' : pick(['blocks-zero', 'blocks-neat'], R)));
    var h, t, o;
    if (kind === 'blocks-neat') { h = ri(1, lv === 1 ? 4 : 7, R); t = ri(1, 9, R); o = ri(1, 9, R); }
    else if (kind === 'blocks-zero') { h = ri(1, 7, R); t = ri(1, 9, R); o = ri(1, 9, R); if (R() < 0.55) t = 0; else o = 0; }
    else { h = ri(1, 5, R); var w = R(); t = ri(1, 9, R); o = ri(1, 9, R); if (w < 0.45) t = ri(10, 15, R); else if (w < 0.85) o = ri(10, 15, R); else { t = ri(10, 14, R); o = ri(10, 14, R); } }
    var n = val(h, t, o), q = { fam: 'blocks', kind: kind, lv: lv, h: h, t: t, o: o, n: n, ans: n, key: 'blocks-' + h + '.' + t + '.' + o };
    q.text = 'What number do these blocks show?'; q.say = 'What number do these blocks show? Squares are hundreds, rods are tens and cubes are ones.';
    q.fig = blocksFig(h, t, o);
    var nt = t + Math.floor(o / 10), nh = h + Math.floor(nt / 10), ex = [h + (h === 1 ? ' flat, ' : ' flats, ') + t + (t === 1 ? ' rod, ' : ' rods, ') + o + (o === 1 ? ' cube.' : ' cubes.')];
    if (o > 9) ex.push(o + ' ones = 1 ten and ' + cnt(o - 10, 'o') + '.');
    if (nt > 9) ex.push(nt + ' tens = 1 hundred and ' + cnt(nt - 10, 't') + '.');
    ex.push('So ' + parts(nh, nt % 10, o % 10, false, false) + ' = ' + n + '.');
    q.explain = { steps: ex };
    var forgot = [];
    if (t > 9) forgot.push(h * 100 + (t - 10) * 10 + o);
    if (o > 9) forgot.push(h * 100 + t * 10 + (o - 10));
    if (t > 9 && o > 9) forgot.push(h * 100 + (t - 10) * 10 + (o - 10));
    return finish(q, function (v) {
      if (forgot.indexOf(v) >= 0) return 'regroup-tens';
      if (t === 0 && (v === h * 10 + o || v === h * 100 + o * 10)) return 'zero-place';
      if (o === 0 && (v === h * 10 + t || v === h * 100 + t)) return 'zero-place';
      if (t < 10 && o < 10 && (isPerm(n, v) || v === h + t + o)) return 'digit-value';
      return 'count-error';
    }, {
      'regroup-tens': (o > 9 ? o + ' ones is more than 9: trade 10 ones for 1 ten. ' : '') + (t > 9 || nt > 9 ? 'Ten tens make a hundred, so trade 10 rods for 1 more flat. ' : '') + 'Every place must show 9 or less.',
      'zero-place': 'There are no ' + (t === 0 ? 'rods, so write 0 in the tens place.' : 'cubes, so write 0 in the ones place.'),
      'digit-value': 'Write the flats first (hundreds), then the rods (tens), then the cubes (ones).',
      'count-error': 'Flats are hundreds, rods are tens, cubes are ones.' + (t > 9 || o > 9 ? ' Trade 10 for 1.' : ' Count each kind.')
    });
  }
  function blocksAudit(q) {
    if (q.ans !== val(q.h, q.t, q.o) || q.ans > 999) return 'blocks answer';
    if (q.lv === 1 && (q.kind !== 'blocks-neat' || !q.t || !q.o || q.t > 9 || q.o > 9)) return 'level 1 should be neat';
    if (q.kind === 'blocks-zero' && (q.t && q.o)) return 'zero kind has no zero';
    if (q.kind === 'blocks-trade' ? !(q.t > 9 || q.o > 9) || q.lv !== 3 : (q.t > 9 || q.o > 9)) return 'trade rules';
    if (q.t > 19 || q.o > 19 || q.h > 9) return 'too many blocks to draw';
    return '';
  }
  function blocksBoard(q, R) {
    var e = other(blocksMake, q, R, q.lv), h = e.h, t = e.t, o = e.o, n = e.n;
    var steps = [drawAll(h, t, o, 'What number do these blocks show? Squares are hundreds, sticks are tens and dots are ones.')];
    steps[0].ink.unshift(title('What number?'));
    steps.push({ say: 'Count each kind: ' + cntW(h, 'h') + ', ' + cntW(t, 't') + ' and ' + cntW(o, 'o') + '.', ink: [T(CX.h, 314, cnt(h, 'h'), 'small'), T(CX.t, 314, cnt(t, 't'), 'small'), T(CX.o, 314, cnt(o, 'o'), 'small')] });
    var tr = tradeSteps(h, t, o);
    if (tr.steps.length) {
      steps[1].ink.forEach(function (s) { s.y = 236; });
      steps = steps.concat(tr.steps);
      steps.push({ say: 'Now every place shows 9 or less: ' + cntW(tr.h, 'h') + ', ' + cntW(tr.t, 't') + ' and ' + cntW(tr.o, 'o') + '. The number is ' + words(n) + '.', ink: labels(tr.h, tr.t, tr.o, true).concat([final('= ' + n)]) });
    } else {
      steps[1].ink.forEach(function (s) { s.y = LY; s.cls = 'lab'; });
      steps.push({ say: (t && o ? '' : 'Where there are none, write 0. ') + 'The number is ' + words(n) + '.', ink: [final('= ' + n)] });
    }
    return { title: 'Reading blocks', steps: steps };
  }

  /* ================= ZERO: zero holds a place ================= */
  function zeroMake(lv, R, want) {
    var kind = want || (lv === 1 ? 'zero-dial' : lv === 2 ? (R() < 0.5 ? 'zero-pick' : 'zero-dial') : pick(['zero-words', 'zero-wpick', 'zero-order', 'zero-pick'], R));
    var h = ri(1, 9, R), d = ri(1, 9, R), m = R() < 0.6 ? 't' : 'o', n = m === 't' ? h * 100 + d : h * 100 + d * 10, other2 = m === 't' ? 'o' : 't';
    var q = { fam: 'zero', kind: kind, lv: lv, h: h, d: d, miss: m, n: n, key: 'zero-' + kind + '-' + n };
    var spoken = cnt(h, 'h') + ' and ' + cnt(d, other2), spokenW = cntW(h, 'h') + ' and ' + cntW(d, other2);
    var wrongs = { short: h * 10 + d, swap: m === 't' ? h * 100 + d * 10 : h * 100 + d };
    if (kind === 'zero-pick' || kind === 'zero-wpick') {
      var det = choiceQ(q, [{ t: n, ok: true }, { t: wrongs.short, tag: 'zero-place' }, { t: wrongs.swap, tag: 'zero-place' }], R);
      q.text = kind === 'zero-pick' ? 'Which number is ' + spoken + '?' : 'Which number is ' + words(n) + '?';
      q.say = kind === 'zero-pick' ? 'Which number is ' + spokenW + '?' : q.text;
    } else {
      q.ans = n;
      if (kind === 'zero-order') { q.text = 'What number is ' + cnt(d, other2) + ' and ' + cnt(h, 'h') + '?'; q.say = 'What number is ' + cntW(d, other2) + ' and ' + cntW(h, 'h') + '?'; }
      else if (kind === 'zero-words') { q.text = 'Write ' + words(n) + ' as a number.'; q.say = q.text; }
      else { q.text = 'What number is ' + spoken + '?'; q.say = 'What number is ' + spokenW + '?'; }
    }
    var wd = /words|wpick/.test(kind);
    q.explain = { steps: (wd ? [words(n).charAt(0).toUpperCase() + words(n).slice(1) + ' is ' + spoken + '.'] : []).concat([cnt(h, 'h') + ', ' + cnt(m === 't' ? 0 : d, 't') + ', ' + cnt(m === 'o' ? 0 : d, 'o') + '.', 'There are no ' + PN[m] + ', so a 0 holds the ' + PS[m] + 's place.', 'So the number is ' + n + '.']) };
    var tips = {
      'zero-place': 'There are no ' + PN[m] + ', so the ' + PS[m] + 's place needs a 0 to hold it: ' + cnt(h, 'h') + ', ' + cnt(m === 't' ? 0 : d, 't') + ', ' + cnt(m === 'o' ? 0 : d, 'o') + ' is ' + n + '.',
      'digit-value': 'The hundreds go first, on the left. ' + spoken + ' is ' + n + '.',
      'count-error': 'Write each place: hundreds, tens, ones. Put a 0 where there are none.'
    };
    if (q.input === 'choice') return finish(q, det, tips);
    return finish(q, function (v) {
      if (v === wrongs.short || v === wrongs.swap) return 'zero-place';
      if (v === d * 10 + h || v === d * 100 + h || v === d * 100 + h * 10) return 'digit-value';
      return 'count-error';
    }, tips);
  }
  function zeroAudit(q) {
    var n = q.miss === 't' ? q.h * 100 + q.d : q.h * 100 + q.d * 10, right = q.input === 'choice' ? +q.choices[q.ans] : q.ans;
    if (right !== n || dg(n)[q.miss] !== 0 || n < 100) return 'zero answer';
    if (q.lv === 1 && q.kind !== 'zero-dial') return 'level 1 is the plain dial';
    if (/words|order|wpick/.test(q.kind) && q.lv !== 3) return 'words only in gold';
    if (q.kind === 'zero-words' && q.text.indexOf(words(n)) < 0) return 'words';
    return '';
  }
  function zeroBoard(q, R) {
    var e = other(zeroMake, q, R, q.lv), d = dg(e.n), n = e.n, wd = /words|wpick/.test(q.kind);
    var top = wd ? words(n) : cnt(d.h, 'h') + ' and ' + (d.t ? cnt(d.t, 't') : cnt(d.o, 'o'));
    var steps = [{ say: 'Let’s write ' + (wd ? words(n) : top) + ' as a number.', ink: [title(top)] }].concat(drawSteps(d.h, d.t, d.o));
    var empty = d.t ? 'o' : 't';
    steps[empty === 't' ? 2 : 3].ink.push(T(CX[empty], 170, 'none', 'lab'));
    steps.push({ say: 'There are no ' + PN[empty] + ', so we write a 0 to hold that place. The number is ' + words(n) + '.', ink: labels(d.h, d.t, d.o).concat([{ t: 'rect', x: CX[empty] - 80, y: 252, width: 160, height: 36, rx: 12, cls: 'ring' }, final('= ' + n)]) });
    return { title: 'Zero holds a place', steps: steps };
  }

  /* ================= TENS: tens in hundreds ================= */
  var STORY = [
    function (n) { return 'The date farm packs 10 dates in each box. How many boxes does it need for ' + n + ' dates?'; },
    function (n) { return 'A baker puts 10 ma’amoul on each tray. How many trays does she need for ' + n + ' ma’amoul?'; },
    function (n) { return 'Water bottles come in packs of 10. How many packs make ' + n + ' bottles?'; }];
  function tensMake(lv, R, want) {
    var kind = want || (lv === 1 ? (R() < 0.5 ? 'tens-hun' : 'tens-back') : lv === 2 ? (R() < 0.25 ? 'tens-hun' : 'tens-in') : pick(['tens-in', 'tens-in', 'tens-num', 'tens-story'], R));
    var q;
    if (kind === 'tens-num' || kind === 'tens-back') {
      var k; if (kind === 'tens-back') k = ri(1, 9, R) * 10; else do { k = ri(11, 69, R); } while (k % 10 === 0 && R() < 0.7);
      q = { fam: 'tens', kind: kind, lv: lv, k: k, ans: k * 10, key: 'tens-num-' + k };
      if (kind === 'tens-back') { q.text = k + ' tens make what number?'; q.say = words(k) + ' tens make what number?'; }
      else { q.text = 'What number is ' + k + ' tens?'; q.say = 'What number is ' + words(k) + ' tens?'; }
      q.eq = [k + ' tens', '=', '?'];
      var kh = Math.floor(k / 10), kt = k % 10;
      q.explain = { steps: ['10 tens make 1 hundred.', k + ' tens = ' + cnt(kh, 'h') + ' and ' + cnt(kt, 't') + '.', 'So ' + k + ' tens = ' + k * 10 + '.'] };
      return finish(q, function (v) { return v === k ? 'digit-value' : 'count-error'; }, {
        'digit-value': k + ' tens means ' + k + ' groups of ten, not ' + k + ' ones. ' + (kt ? (kh * 10) + ' tens make ' + kh * 100 + ', and ' + kt + ' more tens make ' + kt * 10 + ': ' + k * 10 + '.' : '10 tens make 100, so ' + k + ' tens make ' + k * 10 + '.'),
        'count-error': 'Every 10 tens make 100. ' + k + ' tens = ' + cnt(kh, 'h') + ' and ' + cnt(kt, 't') + ' = ' + k * 10 + '.'
      });
    }
    var N = kind === 'tens-hun' ? ri(1, 9, R) * 100 : (function () { var x; do { x = ri(11, 99, R) * 10; } while (x % 100 === 0 && R() < 0.75); return x; })();
    var h = Math.floor(N / 100), t = (N / 10) % 10, ans = N / 10;
    q = { fam: 'tens', kind: kind, lv: lv, N: N, ans: ans, key: 'tens-' + N };
    if (kind === 'tens-hun') { q.text = 'How many tens make ' + N + '?'; q.say = 'How many tens make ' + words(N) + '?'; }
    else if (kind === 'tens-story') { q.text = pick(STORY, R)(N); q.say = q.text; q.key = 'tens-s-' + N; }
    else { q.text = 'How many tens are in ' + N + '?'; q.say = 'How many tens are in ' + words(N) + '?'; }
    q.eq = kind === 'tens-story' ? null : [String(N), '=', '?', 'tens'];
    q.explain = { steps: ['Each hundred is 10 tens.', cnt(h, 'h') + ' = ' + h * 10 + ' tens.'].concat(t ? [h * 10 + ' tens + ' + t + ' tens = ' + ans + ' tens.'] : []).concat(['So ' + N + ' is ' + ans + ' tens.']) };
    return finish(q, function (v) {
      if (v === h) return 'decompose';
      if (v === t || v === N) return 'digit-value';
      return 'count-error';
    }, {
      'decompose': 'Each hundred is 10 tens, not 1 ten. ' + cnt(h, 'h') + ' = ' + h * 10 + ' tens' + (t ? ', and ' + cnt(t, 't') + ' more makes ' + ans + ' tens' : '') + '.',
      'digit-value': 'Count the tens inside the hundreds too. ' + N + ' = ' + h * 10 + ' tens' + (t ? ' + ' + t + ' tens = ' + ans + ' tens.' : '.'),
      'count-error': 'Count in hundreds first: ' + cnt(h, 'h') + ' = ' + h * 10 + ' tens.' + (t ? ' Then add the ' + t + ' tens: ' + ans + '.' : '')
    });
  }
  function tensAudit(q) {
    if (q.kind === 'tens-num') return q.ans === q.k * 10 && q.k > 10 && q.lv === 3 ? '' : 'tens-num answer';
    if (q.kind === 'tens-back') return q.ans === q.k * 10 && q.k % 10 === 0 && q.lv === 1 ? '' : 'tens-back answer';
    if (q.N % 10 || q.ans * 10 !== q.N || q.N < 100 || q.N > 990) return 'tens answer';
    if (q.kind === 'tens-hun' && q.N % 100) return 'tens-hun should be hundreds';
    if (q.lv === 1 && q.kind !== 'tens-hun') return 'level 1 is whole hundreds only';
    if (q.kind === 'tens-story' && q.lv !== 3) return 'story only in gold';
    return '';
  }
  function tensBoard(q, R) {
    if (q.kind === 'tens-num' || q.kind === 'tens-back') {
      var k; do { k = q.kind === 'tens-back' ? ri(1, 3, R) * 10 : ri(12, 29, R); } while ((q.kind === 'tens-num' && k % 10 === 0) || k === q.k);
      var kh = Math.floor(k / 10), kt = k % 10, ink2 = heads().concat(range(0, k, stick));
      var ringI = [], newI = [];
      for (var r = 0; r < kh; r++) { ringI.push(ringRow(r)); newI.push(flat(r, true)); }
      return { title: 'Tens make hundreds', steps: [
        { say: 'What number is ' + words(k) + ' tens?', ink: [title(k + ' tens = ?')] },
        { say: 'Draw ' + words(k) + ' sticks of ten.', ink: ink2 },
        { say: 'Ten tens make one hundred. Circle each group of ten tens and draw a hundred for it.', ink: ringI.concat(newI) },
        { say: 'That is ' + cntW(kh, 'h') + (kt ? ' and ' + cntW(kt, 't') + ' more' : '') + '. So ' + words(k) + ' tens is ' + words(k * 10) + '.', ink: [T(CX.h, 290, cnt(kh, 'h'), 'lab good')].concat(kt ? [T(CX.t, 290, '+ ' + cnt(kt, 't'), 'lab good')] : [], [T(300, 336, k + ' tens = ' + k * 10, 'big good')]) }] };
    }
    var e = other(tensMake, q, R, q.lv === 3 ? 2 : q.lv), N = q.kind === 'tens-hun' ? e.N : e.N, h = Math.floor(N / 100), t = (N / 10) % 10, ans = N / 10;
    if (q.kind === 'tens-hun' && N % 100) { N = h * 100; t = 0; ans = h * 10; }
    var steps = [{ say: 'How many tens are in ' + words(N) + '?', ink: [title(N + ' = ? tens')] }, drawAll(h, t, 0, 'Draw ' + words(N) + ': ' + cntW(h, 'h') + (t ? ' and ' + cntW(t, 't') : '') + '.')];
    steps.push({ say: 'Each hundred is ten tens. Write 10 on each square.', ink: [].concat.apply([], range(0, h, function (i) { return flatTxt(i, '10'); })) });
    steps.push({ say: cntW(h, 'h') + ' make ' + words(h * 10) + ' tens' + (t ? ', and ' + words(t) + ' more tens makes ' + words(ans) + ' tens.' : '.'), ink: [T(CX.h, LY, h * 10 + ' tens', 'lab good')].concat(t ? [T(CX.t, LY, '+ ' + cnt(t, 't'), 'lab good')] : []).concat([final(N + ' = ' + ans + ' tens')]) });
    return { title: 'Tens in hundreds', steps: steps };
  }

  /* ================= REGROUP: unusual forms to the number ================= */
  function regroupMake(lv, R, want) {
    var kind = want || (lv === 1 ? 'regroup-ones' : lv === 2 ? 'regroup-tens' : (R() < 0.6 ? 'regroup-both' : pick(['regroup-ones', 'regroup-tens'], R)));
    var h, t, o;
    if (kind === 'regroup-ones') { h = R() < 0.3 ? 0 : ri(1, 6, R); t = ri(1, 8, R); o = ri(10, 19, R); }
    else if (kind === 'regroup-tens') { h = R() < 0.3 ? 0 : ri(1, 7, R); t = ri(10, 19, R); o = ri(1, 9, R); }
    else { h = ri(1, 7, R); t = ri(10, 18, R); o = ri(10, 19, R); }
    var n = val(h, t, o), q = { fam: 'regroup', kind: kind, lv: lv, h: h, t: t, o: o, n: n, ans: n, key: 'regroup-' + h + '.' + t + '.' + o };
    q.text = 'What number is ' + parts(h, t, o, true) + '?'; q.say = 'What number is ' + partsW(h, t, o, true) + '?';
    var nt = t + Math.floor(o / 10), no = o % 10, nh = h + Math.floor(nt / 10), nt2 = nt % 10, ex = [];
    if (o > 9) ex.push(o + ' ones = 1 ten and ' + cnt(no, 'o') + '. Now there are ' + cnt(nt, 't') + '.');
    if (nt > 9) ex.push(nt + ' tens = 1 hundred and ' + cnt(nt2, 't') + '. Now there ' + (nh === 1 ? 'is 1 hundred.' : 'are ' + nh + ' hundreds.'));
    ex.push('So it is ' + parts(nh, nt2, no) + ' = ' + n + '.');
    q.explain = { steps: ex };
    var forgot = [];
    if (t > 9) forgot.push(h * 100 + (t - 10) * 10 + o);
    if (o > 9) forgot.push(h * 100 + t * 10 + (o - 10));
    if (t > 9 && o > 9) forgot.push(h * 100 + (t - 10) * 10 + (o - 10));
    var cat = (h ? String(h) : '') + t + o;
    return finish(q, function (v) {
      if (forgot.indexOf(v) >= 0) return 'regroup-tens';
      if (cat.length <= 3 && v === +cat) return 'concat-like';
      return 'count-error';
    }, {
      'regroup-tens': ((o > 9 ? o + ' ones is 1 ten and ' + cnt(no, 'o') + ': add that ten to the tens. ' : '') + (nt > 9 ? nt + ' tens is 1 hundred and ' + cnt(nt2, 't') + ': add that hundred to the hundreds.' : '')).trim(),
      'concat-like': 'We can’t just write the parts side by side. ' + (t > 9 ? t + ' tens is ' + t * 10 + ', not ' + t + '.' : o + ' ones is 1 ten and ' + cnt(no, 'o') + '.') + ' Trade first, then write each place.',
      'count-error': 'Trade first: 10 ones make a ten and 10 tens make a hundred. Then write hundreds, tens, ones.'
    });
  }
  function regroupAudit(q) {
    if (q.ans !== val(q.h, q.t, q.o) || q.ans > 999) return 'regroup answer';
    var rules = { 'regroup-ones': q.o > 9 && q.t < 9, 'regroup-tens': q.t > 9 && q.o < 10, 'regroup-both': q.t > 9 && q.o > 9 && q.t < 19 };
    if (!rules[q.kind]) return 'kind rules';
    if (q.lv === 1 && q.kind !== 'regroup-ones') return 'level 1 is extra ones';
    if (q.lv === 2 && q.kind !== 'regroup-tens') return 'level 2 is extra tens';
    if (q.kind === 'regroup-both' && q.lv !== 3) return 'both only in gold';
    return '';
  }
  function regroupBoard(q, R) {
    var e = other(regroupMake, q, R, q.lv), h = e.h, t = e.t, o = e.o, n = e.n, top = parts(h, t, o, true, false);
    var steps = [{ say: 'What number is ' + partsW(h, t, o, true) + '?', ink: [title(top)] }, drawAll(h, t, o, 'Draw it: squares for hundreds, sticks for tens, dots for ones.')];
    var tr = tradeSteps(h, t, o);
    steps = steps.concat(tr.steps);
    steps.push({ say: 'Now every place shows 9 or less: ' + partsW(tr.h, tr.t, tr.o) + '. That is ' + words(n) + '.', ink: labels(tr.h, tr.t, tr.o, true).concat([final('= ' + n)]) });
    return { title: 'Trade to find the number', steps: steps };
  }

  /* ================= TRADE: the same number, a new way ================= */
  function tradeMake(lv, R, want) {
    var kind = want || (lv === 1 ? pick(['trade-h', 'trade-t'], R) : lv === 2 ? pick(['trade-h', 'trade-t', 'trade-hund'], R) : pick(['trade-h', 'trade-t', 'trade-hund', 'trade-all', 'trade-pick', 'trade-pick'], R));
    var h = ri(kind === 'trade-t' || kind === 'trade-all' ? 1 : 2, 9, R), t = ri(lv === 1 || kind === 'trade-t' ? 1 : 0, 9, R), o = ri(lv === 1 ? 1 : 0, 9, R), n = val(h, t, o);
    var q = { fam: 'trade', kind: kind, lv: lv, h: h, t: t, o: o, n: n, key: kind + '-' + n }, tips;
    if (kind === 'trade-pick') {
      var useH = R() < 0.5 || t === 0, right = useH ? [h - 1, t + 10, o] : [h, t - 1, o + 10];
      var wrong = useH ? [[h - 1, t, o], [h, t + 10, o], [h - 1, t + 1, o]] : [[h, t - 1, o], [h, t, o + 10], [h, t - 1, o + 1]];
      wrong = shuffle(wrong, R).slice(0, 2);
      var fmt = function (a) { return parts(a[0], a[1], a[2], false, false); };
      var det = choiceQ(q, [{ t: fmt(right), ok: true }].concat(wrong.map(function (a) { return { t: fmt(a), tag: [9, 90].indexOf(Math.abs(val(a[0], a[1], a[2]) - n)) >= 0 ? 'decompose' : 'conservation' }; })), R);
      q.text = 'Which is the same as ' + n + '?'; q.say = 'Which is the same as ' + words(n) + '?'; q.right = right;
      q.explain = { steps: [n + ' = ' + parts(h, t, o) + '.', useH ? 'Break 1 hundred into 10 tens: ' + cnt(h - 1, 'h') + ' and ' + (t + 10) + ' tens.' : 'Break 1 ten into 10 ones: ' + cnt(t - 1, 't') + ' and ' + (o + 10) + ' ones.', 'Breaking does not change the number: ' + fmt(right) + ' is still ' + n + '.'] };
      return finish(q, det, {
        'conservation': 'Trading must keep the number the same. Trade back to check: only one of them still makes ' + n + '.',
        'decompose': useH ? 'A hundred is 10 tens, not 1 ten. Breaking it adds 10 tens.' : 'A ten is 10 ones, not 1 one. Breaking it adds 10 ones.',
        'count-error': 'Trade back to check each one.'
      });
    }
    var shown, ans, ex;
    if (kind === 'trade-h') { shown = cnt(h - 1, 'h') + ', ? tens, ' + cnt(o, 'o'); ans = t + 10; ex = ['Break 1 hundred into 10 tens: ' + cnt(h - 1, 'h') + ' left.', t + ' tens + 10 tens = ' + ans + ' tens.'];
      tips = { 'conservation': 'The number must stay ' + n + '. One hundred was broken, so its 10 tens go into the tens: ' + t + ' + 10 = ' + ans + '.', 'decompose': 'A hundred is 10 tens, not 1 ten. Breaking it adds 10 tens: ' + t + ' + 10 = ' + ans + '.', 'count-error': 'One hundred became 10 tens. Add them to the ' + cnt(t, 't') + ' you had.' };
    } else if (kind === 'trade-t') { shown = cnt(h, 'h') + ', ' + cnt(t - 1, 't') + ', ? ones'; ans = o + 10; ex = ['Break 1 ten into 10 ones: ' + cnt(t - 1, 't') + ' left.', o + ' ones + 10 ones = ' + ans + ' ones.'];
      tips = { 'conservation': 'The number must stay ' + n + '. One ten was broken, so its 10 ones go into the ones: ' + o + ' + 10 = ' + ans + '.', 'decompose': 'A ten is 10 ones, not 1 one. Breaking it adds 10 ones: ' + o + ' + 10 = ' + ans + '.', 'count-error': 'One ten became 10 ones. Add them to the ' + cnt(o, 'o') + ' you had.' };
    } else if (kind === 'trade-hund') { shown = '? hundreds, ' + (t + 10) + ' tens, ' + cnt(o, 'o'); ans = h - 1; ex = [(t + 10) + ' tens = 1 hundred and ' + cnt(t, 't') + '.', 'So one of the ' + h + ' hundreds is hiding in the tens: ' + h + ' − 1 = ' + ans + '.'];
      tips = { 'conservation': (t + 10) + ' tens already holds 1 hundred (10 tens). If you keep all ' + h + ' hundreds too, the number grows. So there ' + (ans === 1 ? 'is 1 hundred.' : 'are ' + ans + ' hundreds.'), 'count-error': (t + 10) + ' tens is 1 hundred and ' + cnt(t, 't') + '. Take that hundred off: ' + h + ' − 1 = ' + ans + '.' };
    } else { shown = '? tens, ' + cnt(o, 'o'); ans = h * 10 + t; ex = ['Each hundred is 10 tens: ' + cnt(h, 'h') + ' = ' + h * 10 + ' tens.', h * 10 + ' tens + ' + t + ' tens = ' + ans + ' tens.'];
      tips = { 'decompose': 'Each hundred is 10 tens. ' + cnt(h, 'h') + ' = ' + h * 10 + ' tens, plus ' + cnt(t, 't') + ' = ' + ans + ' tens.', 'count-error': 'Turn every hundred into 10 tens, then add the ' + cnt(t, 't') + '.' };
    }
    q.ans = ans; q.shown = shown;
    q.text = 'Find the missing number: ' + n + ' = ' + shown + '.'; q.say = words(n) + ' is ' + shown.replace('?', 'how many') + '?';
    q.explain = { steps: [n + ' = ' + parts(h, t, o) + '.'].concat(ex, ['So ' + n + ' = ' + (kind === 'trade-hund' ? parts(ans, t + 10, o, false, false) : shown.replace('?', String(ans))) + '.']) };
    return finish(q, function (v) {
      if (kind === 'trade-h') return v === t ? 'conservation' : v === t + 1 || v === 10 ? 'decompose' : 'count-error';
      if (kind === 'trade-t') return v === o ? 'conservation' : v === o + 1 || v === 10 ? 'decompose' : 'count-error';
      if (kind === 'trade-hund') return v === h ? 'conservation' : 'count-error';
      return v === t || v === h + t || v === h ? 'decompose' : 'count-error';
    }, tips);
  }
  function tradeAudit(q) {
    var h = q.h, t = q.t, o = q.o, n = val(h, t, o);
    if (n !== q.n) return 'trade number';
    if (q.kind === 'trade-pick') {
      var r = q.right; if (val(r[0], r[1], r[2]) !== n || q.choices[q.ans] !== parts(r[0], r[1], r[2], false, false)) return 'pick answer';
      if (q.opts.filter(function (x) { var m = x.t.match(/\d+/g).map(Number); return val(m[0], m[1], m[2]) === n; }).length !== 1) return 'more than one choice makes ' + n;
      return q.lv === 3 ? '' : 'pick only in gold';
    }
    var want = { 'trade-h': t + 10, 'trade-t': o + 10, 'trade-hund': h - 1, 'trade-all': h * 10 + t }[q.kind];
    if (q.ans !== want) return 'trade answer';
    var m = q.shown.replace('?', String(q.ans)).match(/\d+/g).map(Number), back = m.length === 3 ? val(m[0], m[1], m[2]) : m[0] * 10 + m[1];
    if (back !== n) return 'filled-in form is not ' + n;
    if (q.lv === 1 && !/trade-[ht]$/.test(q.kind)) return 'level 1 kinds';
    if (q.kind === 'trade-all' && q.lv !== 3) return 'all-tens only in gold';
    return '';
  }
  function tradeBoard(q, R) {
    var kind = q.kind === 'trade-pick' ? 'trade-h' : q.kind, e = other(tradeMake, q, R, Math.min(q.lv, 2));
    var h = e.h, t = e.t, o = e.o, n = e.n;
    if (kind === 'trade-h' || kind === 'trade-hund') { if (h < 2) h = 2; }
    if (kind === 'trade-t' && t < 1) t = 1;
    n = val(h, t, o);
    var steps = [{ say: 'Let’s show ' + words(n) + ' a new way.', ink: [title(String(n))] }, drawAll(h, t, o, words(n) + ' is ' + partsW(h, t, o) + '.')];
    if (kind === 'trade-t') {
      steps.push({ say: 'Break one ten into ten ones. The number stays the same.', ink: [stickX(t - 1)].concat(range(10, 20, function (i) { return dot(i, true); }), [ringDots(2)]) });
      steps.push({ say: 'Now there are ' + cntW(h, 'h') + ', ' + cntW(t - 1, 't') + ' and ' + cntW(o + 10, 'o') + '. Still ' + words(n) + '.', ink: labels(h, t - 1, o + 10, true).concat([final('? = ' + (o + 10))]) });
      return { title: 'Breaking a ten', steps: steps };
    }
    if (kind === 'trade-all') {
      steps.push({ say: 'Each hundred is ten tens. Write 10 on each square.', ink: [].concat.apply([], range(0, h, function (i) { return flatTxt(i, '10'); })) });
      steps.push({ say: cntW(h, 'h') + ' are ' + words(h * 10) + ' tens. Add the ' + cntW(t, 't') + ': ' + words(h * 10 + t) + ' tens.', ink: [T(CX.h, LY, h * 10 + ' tens', 'lab good'), T(CX.t, LY, '+ ' + cnt(t, 't'), 'lab good'), final('? = ' + (h * 10 + t))] });
      return { title: 'All in tens', steps: steps };
    }
    steps.push({ say: 'Break one hundred into ten tens. The number stays the same.', ink: [flatX(h - 1)].concat(range(10, 20, stick), [ringRow(1)]) });
    var fin = kind === 'trade-hund' ? '? = ' + (h - 1) : q.kind === 'trade-pick' ? 'still ' + n : '? = ' + (t + 10);
    steps.push({ say: 'Now there are ' + cntW(h - 1, 'h') + ', ' + cntW(t + 10, 't') + ' and ' + cntW(o, 'o') + '. Still ' + words(n) + '.', ink: labels(h - 1, t + 10, o, true).concat([final(fin)]) });
    return { title: 'Breaking a hundred', steps: steps };
  }

  // capital letter at the start of each sentence a step says
  function tidy(B) { B.steps.forEach(function (st) { st.say = st.say.replace(/(^|[.!?] )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }); return B; }
  var fam = {
    read: { make: readMake, audit: readAudit, board: readBoard },
    value: { make: valueMake, audit: valueAudit, board: valueBoard },
    blocks: { make: blocksMake, audit: blocksAudit, board: blocksBoard },
    zero: { make: zeroMake, audit: zeroAudit, board: zeroBoard },
    tens: { make: tensMake, audit: tensAudit, board: tensBoard },
    regroup: { make: regroupMake, audit: regroupAudit, board: regroupBoard },
    trade: { make: tradeMake, audit: tradeAudit, board: tradeBoard }
  };
  Object.keys(fam).forEach(function (k) { var b = fam[k].board; fam[k].board = function (q, R) { return tidy(b(q, R)); }; });
  // one skill = one family with the level read from the score
  function skill(id, f) {
    var F = fam[f];
    return {
      id: id,
      make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var q = F.make(lv, R); q.level = lv; return q; }, R, recent || []); },
      board: function (q, R) { return F.board(q, R); },
      audit: function (q) { return (q.fam !== f ? 'wrong family ' + q.fam : '') || F.audit(q); },
      boardAudit: function (B) { return boardAudit(B); }
    };
  }
  window.G23PvBundle = { words: words, ri: ri, pick: pick, shuffle: shuffle, dg: dg, val: val, cnt: cnt, parts: parts, lev: lev, fresh: fresh, finish: finish, blocksFig: blocksFig, boardAudit: boardAudit, fam: fam, skill: skill };
})();
