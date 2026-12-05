/* Shared kit for the as-models1000 Practice to 100 skills (g23/practice/as-models1000/*.js): adding and subtracting
   within 1,000 with base-ten models (2.NBT.7, 2.NBT.9). Exposed as window.G23AsModels. It holds the question makers of
   every family (ones, tens, both, breakten, breakhun, zero, place, explain, story) so each skill file and the mixed
   review make the same questions, plus the misconception tags of the as-models1000 lesson (wrong-place, forgot-regroup,
   mix-places, smaller-from-larger, across-zero, count-error; also break-kept, op-confusion and slip for practice slips),
   kind tips to the child, worked steps, pictures (still base-ten blocks, G23BT({ still: true }); a still bar model,
   G23Fig.bar, for story problems) and whiteboards (hundreds as squares, tens as sticks, ones as dots, the second number
   in orange, every trade or break circled and crossed, the new block in purple; bar models for stories).
   Levels (score 0-39, 40-69, 70-89, 90-100): 1 the model is shown; 2 the model sits behind a button; 3 symbols only;
   4 (gold) contexts and harder forms. After a miss, explain.fig always brings the model back.
   fam[x].make(lv, R) -> question; fam[x].board(q, R) -> worked example on different numbers of the same kind;
   fam[x].audit(q) -> '' or what is wrong (it re-derives the answer with whole numbers, not the kit's column steps).
   Our own wording: no IXL text. */
(function () {
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENW = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENW[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero'; }
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function D(n) { return { h: Math.floor(n / 100), t: Math.floor(n / 10) % 10, o: n % 10 }; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  var PN = { h: 'hundreds', t: 'tens', o: 'ones' }, PS = { h: 'hundred', t: 'ten', o: 'one' };
  function cnt(k, p) { return k + ' ' + (k === 1 ? PS[p] : PN[p]); }
  function cntW(k, p) { return (k < 20 ? NUM[k] : words(k)) + ' ' + (k === 1 ? PS[p] : PN[p]); }
  // "3 hundreds, 4 tens and 7 ones", leaving out empty places (all: keep them)
  function partsOf(h, t, o, w, all) {
    var f = w ? cntW : cnt, a = [];
    if (h || all) a.push(f(h, 'h')); if (t || all) a.push(f(t, 't')); if (o || all) a.push(f(o, 'o'));
    if (!a.length) return w ? 'zero' : '0';
    return a.length === 1 ? a[0] : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  }
  var NAMES = ['Lina', 'Omar', 'Reem', 'Yousef', 'Amara', 'Kenji', 'Zara', 'Mateo', 'Priya', 'Arjun', 'Noura', 'Tariq', 'Aisha', 'Haruto', 'Fatima', 'Kofi', 'Mei', 'Sofia', 'Daniel', 'Leila', 'Chen', 'Ivan'];
  function two(R) { var n = pick(NAMES, R), m; do { m = pick(NAMES, R); } while (m === n); return [n, m]; }

  /* ---------- the arithmetic, place by place (the worked steps) ---------- */
  function addSteps(a, b) {
    var A = D(a), B = D(b), O = A.o + B.o, c1 = O > 9 ? 1 : 0, Tn = A.t + B.t + c1, c2 = Tn > 9 ? 1 : 0, H = A.h + B.h + c2, s = [];
    s.push('Ones: ' + A.o + ' + ' + B.o + ' = ' + O + (c1 ? '. Trade for 1 ten and ' + cnt(O - 10, 'o') + '.' : '.'));
    s.push('Tens: ' + A.t + ' + ' + B.t + (c1 ? ' + 1' : '') + ' = ' + Tn + (c2 ? '. Trade for 1 hundred and ' + cnt(Tn - 10, 't') + '.' : '.'));
    s.push('Hundreds: ' + A.h + ' + ' + B.h + (c2 ? ' + 1' : '') + ' = ' + H + '.');
    s.push('So ' + a + ' + ' + b + ' = ' + (a + b) + '.');
    return s;
  }
  // the blocks of a after the breaks that a − b needs
  function afterBreaks(a, b) {
    var A = D(a), B = D(b), h = A.h, t = A.t, o = A.o, br = [];
    if (o < B.o) { if (t === 0) { h--; t += 10; br.push('h'); } t--; o += 10; br.push('t'); }
    if (t < B.t) { h--; t += 10; br.push('h'); }
    return { h: h, t: t, o: o, breaks: br };
  }
  function subSteps(a, b) {
    var A = D(a), B = D(b), h = A.h, t = A.t, o = A.o, s = [];
    if (o < B.o) {
      if (t === 0) { s.push('No tens in ' + a + ': break a hundred into 10 tens.'); h--; t = 10; }
      s.push('Ones: ' + o + ' is less than ' + B.o + ', so break a ten: ' + (o + 10) + ' − ' + B.o + ' = ' + (o + 10 - B.o) + '.'); t--; o += 10;
    } else s.push('Ones: ' + o + ' − ' + B.o + ' = ' + (o - B.o) + '.');
    if (t < B.t) { s.push('Tens: ' + t + ' is less than ' + B.t + ', so break a hundred: ' + (t + 10) + ' − ' + B.t + ' = ' + (t + 10 - B.t) + '.'); h--; t += 10; }
    else s.push('Tens: ' + t + ' − ' + B.t + ' = ' + (t - B.t) + '.');
    s.push('Hundreds: ' + h + ' − ' + B.h + ' = ' + (h - B.h) + '.');
    s.push('So ' + a + ' − ' + b + ' = ' + (a - b) + '.');
    return s;
  }
  function trades(a, b) { var A = D(a), B = D(b), O = A.o + B.o, Tn = A.t + B.t + (O > 9 ? 1 : 0); return { ones: O > 9, tens: Tn > 9, O: O, Tn: Tn }; }
  function smallerFromLarger(a, b) { var x = D(a), y = D(b); return Math.abs(x.h - y.h) * 100 + Math.abs(x.t - y.t) * 10 + Math.abs(x.o - y.o); }
  function needsBreak(a, b) { var A = D(a), B = D(b); return A.o < B.o || A.t < B.t; }
  function hasZero(a) { var A = D(a); return A.t === 0 || A.o === 0; }

  /* ---------- the misconception detective (the lesson's tags) ---------- */
  function detectAdd(a, b) {
    var s = a + b, tr = trades(a, b), B = D(b);
    return function (v) {
      if (v === s) return null;
      if (tr.ones && v === s + 90) return 'wrong-place';                 // the new ten went to the hundreds
      if (tr.tens && !tr.ones && v === s - 90) return 'wrong-place';      // the new hundred went to the tens
      if ((tr.ones && v === s - 10) || (tr.tens && v === s - 100) || (tr.ones && tr.tens && v === s - 110)) return 'forgot-regroup';
      if (B.h === 0 && b >= 10 && v === a + b * 10) return 'mix-places';  // 325 + 40 read as 325 + 400
      if (b % 10 === 0 && v === a + b / 10) return 'mix-places';          // 325 + 40 read as 325 + 4
      if (v === Math.abs(a - b)) return 'op-confusion';
      if ([1, 10, 100].indexOf(Math.abs(v - s)) >= 0) return 'slip';
      return 'count-error';
    };
  }
  function detectSub(a, b) {
    var d = a - b, A = D(a), B = D(b), nb = needsBreak(a, b), z = hasZero(a);
    return function (v) {
      if (v === d) return null;
      if (B.h === 0 && b >= 10 && v === a - b * 10) return 'mix-places';
      if (b % 10 === 0 && v === a - b / 10) return 'mix-places';
      if (nb && v === smallerFromLarger(a, b)) return z ? 'across-zero' : 'smaller-from-larger';
      if (z && nb && [100, 90, 10].indexOf(Math.abs(v - d)) >= 0) return 'across-zero';
      if ((A.o < B.o && v === d + 10) || (afterBreaks(a, b).breaks.indexOf('h') >= 0 && v === d + 100)) return 'break-kept';
      if (v === a + b) return 'op-confusion';
      if ([1, 10, 100].indexOf(Math.abs(v - d)) >= 0) return 'slip';
      return 'count-error';
    };
  }
  // short, kind tips to the child for one sum or difference
  function tipsFor(a, b, op, opTip) {
    var A = D(a), B = D(b), t = {};
    if (op === '+') {
      var tr = trades(a, b);
      t['forgot-regroup'] = tr.ones && tr.tens ? 'The ones make ' + tr.O + ' and the tens make ' + tr.Tn + '. A place can show only 9, so make two trades: 10 ones for a ten, then 10 tens for a hundred.'
        : tr.ones ? 'The ones make ' + tr.O + '. A place can show only 9, so trade 10 ones for 1 ten and add it to the tens.'
        : tr.tens ? 'The tens make ' + tr.Tn + '. A place can show only 9, so trade 10 tens for 1 hundred and add it to the hundreds.' : 'Check each place: does any place make 10 or more?';
      t['wrong-place'] = tr.ones ? '10 ones make 1 ten, not 1 hundred. The new ten joins the tens, and the hundreds stay the same.' : '10 tens make 1 hundred. The new hundred joins the hundreds, not the tens.';
      t['mix-places'] = B.h === 0 ? b + ' is ' + partsOf(0, B.t, B.o) + '. Add the tens to the tens. The hundreds stay ' + A.h + '.'
        : B.t === 0 && B.o === 0 ? b + ' is ' + cnt(B.h, 'h') + '. Add them to the hundreds. The tens and ones stay the same.' : 'Line up the places: hundreds with hundreds, tens with tens, ones with ones.';
      t['op-confusion'] = opTip || 'The sign is +, so put the two numbers together.';
      t['slip'] = 'So close! Check each place again.';
      t['count-error'] = 'Go place by place: ones, then tens, then hundreds. When a place makes 10 or more, trade 10 for 1 in the next place.';
    } else {
      var ab = afterBreaks(a, b);
      t['smaller-from-larger'] = A.o < B.o ? 'In the ones it is ' + A.o + ' take away ' + B.o + ', not ' + B.o + ' take away ' + A.o + '. ' + A.o + ' is too small, so break a ten first: then there are ' + (A.o + 10) + ' ones.'
        : 'In the tens it is ' + A.t + ' take away ' + B.t + ', not the other way round. ' + A.t + ' is too small, so break a hundred first: then there are ' + (A.t + 10) + ' tens.';
      t['across-zero'] = A.t === 0 && A.o < B.o ? 'There are no tens in ' + a + ' to break. Break a hundred into 10 tens first, then break a ten into 10 ones.'
        : A.o === 0 && B.o > 0 ? 'There are 0 ones in ' + a + ', so there is nothing to take ' + B.o + ' from. Break a ten into 10 ones first.'
        : A.t === 0 && B.t > 0 ? 'There are 0 tens in ' + a + '. Break a hundred into 10 tens first.' : 'A zero means that place is empty. Break the next place to fill it.';
      t['break-kept'] = ab.breaks.length > 1 ? 'Each break takes one from the next place: ' + a + ' becomes ' + partsOf(ab.h, ab.t, ab.o, false, true) + '.'
        : ab.breaks[0] === 'h' ? 'When you break a hundred, the hundreds go down by one. ' + a + ' becomes ' + partsOf(ab.h, ab.t, ab.o, false, true) + '.'
        : 'When you break a ten, the tens go down by one. ' + a + ' becomes ' + partsOf(ab.h, ab.t, ab.o, false, true) + '.';
      t['mix-places'] = B.h === 0 ? b + ' is ' + partsOf(0, B.t, B.o) + '. Take the tens from the tens. The hundreds stay ' + A.h + '.'
        : B.t === 0 && B.o === 0 ? b + ' is ' + cnt(B.h, 'h') + '. Take them from the hundreds. The tens and ones stay the same.' : 'Line up the places: hundreds with hundreds, tens with tens, ones with ones.';
      t['op-confusion'] = opTip || 'The sign is −, so take away. The answer is smaller than ' + a + '.';
      t['slip'] = 'So close! Check each place again.';
      t['count-error'] = 'Go place by place: ones, then tens, then hundreds. When a place does not have enough, break one from the next place.';
    }
    return t;
  }
  // give a question its check/detect/tip: the right answer is never tagged and every wrong answer gets a tag with a tip
  function finish(q, det, tips) {
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; var t = det(v); return t && tips[t] ? t : 'count-error'; };
    q.tip = function (tag) { return tips[tag] || tips['count-error'] || ''; };
    if (q.input !== 'choice') q.places = ['h', 't', 'o'];
    q.tools = []; return q;
  }

  /* ---------- pictures: still base-ten blocks and bar models (built only when shown) ---------- */
  function capP(txt) { var p = document.createElement('p'), ph = window.innerWidth < 520; p.className = 'asm-cap'; p.style.cssText = 'margin:0 0 ' + (ph ? 2 : 4) + 'px;font-weight:800;font-size:' + (ph ? 15 : 18) + 'px;color:#1D4E80;text-align:center'; p.textContent = txt; return p; }
  // compact (after a miss): on a phone the picture sits under the worked steps, so it is drawn smaller and without its caption
  function blocksNode(m, compact) {
    var ph = window.innerWidth < 520;
    var box = document.createElement('div'); box.className = 'asm-fig'; box.style.cssText = 'width:100%;display:flex;flex-direction:column;align-items:center';
    if (m.cap && !(compact && ph)) box.appendChild(capP(m.cap));
    var n = G23BT({ skin: 'blocks', still: true, readout: 'hidden', h: m.h, t: m.t, o: m.o }).node;
    // keep the card from scrolling: many flats stack, so the block size (--c) shrinks with the number of hundreds
    var w = window.innerWidth, hh = window.innerHeight, c = w < 520 ? (compact ? 3 : m.h > 4 || m.t > 9 ? 4 : 5) : (hh < 820 ? (m.h > 6 ? 5 : m.h > 3 ? 6 : 7) : (m.h > 6 ? 6 : 8));
    n.style.setProperty('--c', c + 'px');
    box.appendChild(n); return box;
  }
  function barNode(m, compact) {
    var box = document.createElement('div'); box.className = 'asm-fig asm-bar'; box.style.cssText = 'width:100%;max-width:520px;margin:0 auto';
    if (m.cap && !compact) box.appendChild(capP(m.cap));
    var d = document.createElement('div'); d.innerHTML = window.G23Fig && G23Fig.bar ? G23Fig.bar(m.bar, m.opts || {}) : '';
    box.appendChild(d); return box;
  }
  function shown(m, compact) { return { model: m.kind, m: m, node: function () { return m.kind === 'bar' ? barNode(m, compact) : blocksNode(m, compact); } }; }
  function after(m) { return shown(m, true); } // the model after a miss
  function hidden(m) {
    return { model: m.kind, m: m, reveal: true, node: function () {
      var box = document.createElement('div'), b = document.createElement('button');
      box.className = 'asm-reveal'; box.style.cssText = 'width:100%;text-align:center';
      b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = m.kind === 'bar' ? '👀 Show the bar model' : '👀 Show the blocks';
      b.onclick = function () { b.remove(); box.appendChild(m.kind === 'bar' ? barNode(m) : blocksNode(m)); };
      box.appendChild(b); return box;
    } };
  }
  function figFor(lv, m) { return lv === 1 ? shown(m) : lv === 2 ? hidden(m) : null; }
  function BM(h, t, o, cap) { return { kind: 'blocks', h: h, t: t, o: o, cap: cap }; }
  function addModel(a, b) { var A = D(a), B = D(b); return BM(A.h + B.h, A.t + B.t, A.o + B.o, a + ' and ' + b + ' together'); }
  function subModel(a, b) { var A = D(a); return BM(A.h, A.t, A.o, a + ': take away ' + b); }
  function subAfter(a, b) { var s = afterBreaks(a, b); return BM(s.h, s.t, s.o, s.breaks.length ? a + ' after breaking: take away ' + b : a + ': take away ' + b); }
  // the level rule every family shares: 1 shown, 2 behind a button, 3 and 4 none; the worked answer always has it
  function figAudit(q) {
    if (q.lv === 1 && !(q.fig && !q.fig.reveal)) return 'level 1 should show the model';
    if (q.lv === 2 && !(q.fig && q.fig.reveal)) return 'level 2 should hide the model behind a button';
    if (q.lv >= 3 && q.fig) return 'level ' + q.lv + ' should have no picture';
    if (!q.explain || !q.explain.fig) return 'no model after a miss';
    var m = q.explain.fig.m; if (m.kind === 'blocks' && (m.h > 9 || m.t > 19 || m.o > 19 || m.h < 0)) return 'too many blocks to show';
    return '';
  }

  /* ---------- whiteboard sketch: 600 x 340; hundreds left, tens middle, ones right ---------- */
  var CX = { h: 107, t: 313, o: 504 }, LY = 278, FY = 330, OR = 'stroke:#E08A1E', NEWC = 'stroke:#7B4FB0';
  function T(x, y, s, cls, anchor) { return { t: 'text', x: x, y: y, 'text-anchor': anchor || 'middle', cls: cls || 'lab', txt: String(s) }; }
  function hunXY(i) { return { x: 24 + (i % 3) * 58, y: 86 + Math.floor(i / 3) * 56 }; }
  function flat(i, col) {
    var p = hunXY(i), x = p.x, y = p.y, d = 'M' + x + ' ' + y + ' L' + (x + 50) + ' ' + y + ' L' + (x + 50) + ' ' + (y + 50) + ' L' + x + ' ' + (y + 50) + ' Z';
    for (var k = 10; k < 50; k += 10) d += ' M' + (x + k) + ' ' + y + ' L' + (x + k) + ' ' + (y + 50) + ' M' + x + ' ' + (y + k) + ' L' + (x + 50) + ' ' + (y + k);
    return { t: 'path', d: d, cls: 'flat', style: 'stroke-width:2.5' + (col ? ';' + col : '') };
  }
  function flatX(i) { var p = hunXY(i); return { t: 'line', x1: p.x - 4, y1: p.y + 54, x2: p.x + 54, y2: p.y - 4, cls: 'cross' }; }
  function tenXY(i) { return { x: 236 + (i % 10) * 17, y: 92 + Math.floor(i / 10) * 58 }; }
  function stick(i, col) { var p = tenXY(i), s = { t: 'line', x1: p.x, y1: p.y, x2: p.x, y2: p.y + 48, cls: 'ten' }; if (col) s.style = col; return s; }
  function stickX(i) { var p = tenXY(i); return { t: 'line', x1: p.x - 8, y1: p.y + 44, x2: p.x + 8, y2: p.y + 4, cls: 'cross' }; }
  function ringRow(r) { return { t: 'rect', x: 224, y: 86 + r * 58, width: 177, height: 60, rx: 10, cls: 'ring' }; }
  function oneXY(i) { return { x: 452 + (i % 5) * 26, y: 104 + Math.floor(i / 5) * 26 }; }
  function dot(i, kind) { var p = oneXY(i), c = { t: 'circle', cx: p.x, cy: p.y, r: 9, cls: 'one' + (kind === 'b' ? ' new' : '') }; if (kind === 'new') c.style = 'fill:#7B4FB0'; return c; }
  function dotX(i) { var p = oneXY(i); return { t: 'line', x1: p.x - 10, y1: p.y + 10, x2: p.x + 10, y2: p.y - 10, cls: 'cross' }; }
  function ringDots(r0) { return { t: 'rect', x: 438, y: 90 + r0 * 26, width: 132, height: 54, rx: 12, cls: 'ring' }; }
  function heads() { return [T(CX.h, 74, 'hundreds', 'tick'), T(CX.t, 74, 'tens', 'tick'), T(CX.o, 74, 'ones', 'tick')]; }
  function range(a, b, f) { var out = []; for (var i = a; i < b; i++) out.push(f(i)); return out; }
  function title(s) { return T(300, 44, s, s.length <= 14 ? 'big' : 'lab'); }
  function final(s) { return T(300, FY, s, s.length <= 18 ? 'big good' : 'lab good'); }
  function labels(h, t, o, good) { var c = good ? 'lab good' : 'lab'; return [T(CX.h, LY, cnt(h, 'h'), c), T(CX.t, LY, cnt(t, 't'), c), T(CX.o, LY, cnt(o, 'o'), c)]; }
  function blocksInk(h, t, o, col) { return range(0, h, function (i) { return flat(i, col); }).concat(range(0, t, function (i) { return stick(i, col); }), range(0, o, function (i) { return dot(i); })); }
  // a + b at the board: draw a, draw b in orange, trade the ones, trade the tens, read the answer (crit: a wrong answer to critique)
  function addSketch(a, b, crit) {
    var A = D(a), B = D(b), s = a + b, steps = [];
    steps.push({ say: 'Let’s work out ' + words(a) + ' plus ' + words(b) + ' with blocks.', ink: [title(a + ' + ' + b)] });
    steps.push({ say: 'Draw ' + words(a) + ': ' + partsOf(A.h, A.t, A.o, true) + '. Squares are hundreds, sticks are tens and dots are ones.', ink: heads().concat(blocksInk(A.h, A.t, A.o)) });
    steps.push({ say: 'Now draw ' + words(b) + ' in orange: ' + partsOf(B.h, B.t, B.o, true) + '.', ink: range(A.h, A.h + B.h, function (i) { return flat(i, OR); }).concat(range(A.t, A.t + B.t, function (i) { return stick(i, OR); }), range(A.o, A.o + B.o, function (i) { return dot(i, 'b'); })) });
    var h = A.h + B.h, t = A.t + B.t, o = A.o + B.o;
    if (o > 9) { steps.push({ say: 'There are ' + NUM[o] + ' ones. A place can show only 9. Circle 10 ones and trade them for 1 ten. The new ten joins the tens.', ink: [ringDots(0)].concat(range(0, 10, dotX), [stick(t, NEWC)]) }); o -= 10; t++; }
    if (t > 9) { steps.push({ say: 'Now there are ' + words(t) + ' tens. Circle 10 tens and trade them for 1 hundred. The new hundred joins the hundreds.', ink: [ringRow(0)].concat(range(0, 10, stickX), [flat(h, NEWC)]) }); t -= 10; h++; }
    var fin = { say: 'Every place shows 9 or less: ' + partsOf(h, t, o, true, true) + '. So ' + words(a) + ' plus ' + words(b) + ' is ' + words(s) + '.', ink: labels(h, t, o, true).concat([final(a + ' + ' + b + ' = ' + s)]) };
    if (crit) { fin.say += ' ' + crit.say; fin.ink = [T(300, 286, crit.txt, 'small red'), final(a + ' + ' + b + ' = ' + s)]; }
    steps.push(fin);
    return steps;
  }
  // a − b at the board: draw a, break what is needed (a crossed block, ten new ones in purple), take b away, read what is left
  function subSketch(a, b, crit) {
    var A = D(a), B = D(b), d = a - b, steps = [], H = range(0, A.h, function (i) { return i; }), Tt = range(0, A.t, function (i) { return i; }), Oo = range(0, A.o, function (i) { return i; }), nt = A.t, no = A.o;
    steps.push({ say: 'Let’s work out ' + words(a) + ' minus ' + words(b) + ' with blocks.', ink: [title(a + ' − ' + b)] });
    steps.push({ say: 'Draw ' + words(a) + ': ' + partsOf(A.h, A.t, A.o, true) + '. We will take away ' + partsOf(B.h, B.t, B.o, true) + '.', ink: heads().concat(blocksInk(A.h, A.t, A.o)) });
    function breakH(why) { var k = H.pop(), ink = [flatX(k)].concat(range(nt, nt + 10, function (i) { return stick(i, NEWC); })); for (var i = nt; i < nt + 10; i++) Tt.push(i); nt += 10; steps.push({ say: why + ' Break 1 hundred into 10 tens.', ink: ink }); }
    function breakT(why) { var k = Tt.pop(), ink = [stickX(k)].concat(range(no, no + 10, function (i) { return dot(i, 'new'); })); for (var i = no; i < no + 10; i++) Oo.push(i); no += 10; steps.push({ say: why + ' Break 1 ten into 10 ones.', ink: ink }); }
    if (Oo.length < B.o) {
      if (!Tt.length) breakH('We need ones, but there are no tens to break.');
      breakT('We need to take away ' + NUM[B.o] + ' ones, but there ' + (Oo.length === 1 ? 'is only one' : Oo.length ? 'are only ' + NUM[Oo.length] : 'are none') + '.');
    }
    if (Tt.length < B.t) breakH('We need to take away ' + NUM[B.t] + ' tens, but there ' + (Tt.length === 1 ? 'is only one' : Tt.length ? 'are only ' + NUM[Tt.length] : 'are none') + '.');
    var ink = [];
    Oo.slice(Oo.length - B.o).forEach(function (i) { ink.push(dotX(i)); });
    Tt.slice(Tt.length - B.t).forEach(function (i) { ink.push(stickX(i)); });
    H.slice(H.length - B.h).forEach(function (i) { ink.push(flatX(i)); });
    steps.push({ say: 'Now take away ' + partsOf(B.h, B.t, B.o, true) + ': cross them out.', ink: ink });
    var lh = H.length - B.h, lt = Tt.length - B.t, lo = Oo.length - B.o;
    var fin = { say: 'What is left? ' + partsOf(lh, lt, lo, true, true) + '. So ' + words(a) + ' minus ' + words(b) + ' is ' + words(d) + '.', ink: labels(lh, lt, lo, true).concat([final(a + ' − ' + b + ' = ' + d)]) };
    if (crit) { fin.say += ' ' + crit.say; fin.ink = [T(300, 286, crit.txt, 'small red'), final(a + ' − ' + b + ' = ' + d)]; }
    steps.push(fin);
    return steps;
  }
  // a bar model at the board: the story's numbers on a bar, the ? on what we look for, then the calculation
  function barRect(x, y, w, h, fill) { return { t: 'rect', x: x, y: y, width: w, height: h, rx: 6, cls: 'bar', style: 'fill:' + fill + ';stroke:#1D4E80;stroke-width:3' }; }
  function barSketch(e) {
    var steps = [], X0 = 60, W = 480, op = e.op, calc = e.calc, BY = 130;
    steps.push({ say: e.text, ink: [T(300, 48, e.short, e.short.length <= 20 ? 'lab' : 'small')] });
    if (e.model === 'compare') {
      var big = e.p1, sm = e.p2, ws = Math.round(W * sm / big);
      steps.push({ say: 'Draw two bars: ' + big + ' and ' + sm + '. The longer bar is ' + big + '.', ink: [barRect(X0, 92, W, 50, '#EAF3FF'), T(X0 + W / 2, 126, big, 'lab'), barRect(X0, 162, ws, 50, '#FFF1DC'), T(X0 + ws / 2, 196, sm, 'lab')] });
      steps.push({ say: 'The difference is the part of the long bar that sticks out. That is what we want: subtract.', ink: [{ t: 'rect', x: X0 + ws, y: 162, width: W - ws, height: 50, rx: 6, cls: 'ring' }, T(X0 + ws + (W - ws) / 2, 196, '?', 'lab red')] });
    } else {
      var w1 = Math.max(90, Math.min(W - 90, Math.round(W * e.p1 / (e.p1 + e.p2))));
      steps.push({ say: 'Draw a bar for the whole, split into two parts.', ink: [barRect(X0, BY, w1, 60, '#EAF3FF'), barRect(X0 + w1, BY, W - w1, 60, '#FFF1DC'), T(X0 + w1 / 2, BY + 40, e.u === 1 ? '?' : e.p1, e.u === 1 ? 'lab red' : 'lab'), T(X0 + w1 + (W - w1) / 2, BY + 40, e.u === 2 ? '?' : e.p2, e.u === 2 ? 'lab red' : 'lab')] });
      steps.push({ say: e.u === 0 ? 'We know both parts and want the whole. So we add.' : 'We know the whole and one part, and want the other part. So we subtract.', ink: [{ t: 'path', d: 'M' + X0 + ' ' + (BY - 12) + ' L' + X0 + ' ' + (BY - 26) + ' L' + (X0 + W) + ' ' + (BY - 26) + ' L' + (X0 + W) + ' ' + (BY - 12), cls: 'axis' }, T(300, BY - 36, e.u === 0 ? '?' : e.whole, e.u === 0 ? 'lab red' : 'lab')] });
    }
    steps.push({ say: (op === '+' ? 'Add with the blocks in your head: ' : 'Subtract place by place: ') + calc.say, ink: [T(300, 262, calc.txt, 'lab')] });
    steps.push({ say: 'So the answer is ' + words(e.ans) + '.', ink: [final('? = ' + e.ans)] });
    return steps;
  }
  function boardAudit(B) {
    if (!B || B.steps.length < 3 || B.steps.length > 6) return (B ? B.steps.length : 0) + ' steps';
    var size = { big: 46, lab: 28, small: 22, tick: 20 };
    for (var s = 0; s < B.steps.length; s++) {
      if (!B.steps[s].say) return 'a step says nothing';
      for (var k = 0; k < B.steps[s].ink.length; k++) {
        var sh = B.steps[s].ink[k], bad = false;
        if (sh.t === 'rect') bad = sh.x < 0 || sh.y < 0 || sh.x + sh.width > 600 || sh.y + sh.height > 340;
        else if (sh.t === 'line') bad = [sh.x1, sh.x2].some(function (x) { return x < 0 || x > 600; }) || [sh.y1, sh.y2].some(function (y) { return y < 0 || y > 340; });
        else if (sh.t === 'circle') bad = sh.cx - sh.r < 0 || sh.cx + sh.r > 600 || sh.cy - sh.r < 0 || sh.cy + sh.r > 340;
        else if (sh.t === 'path') { var nums = (sh.d.match(/-?\d+(\.\d+)?/g) || []).map(Number); for (var i = 0; i + 1 < nums.length; i += 2) if (nums[i] < 0 || nums[i] > 600 || nums[i + 1] < 0 || nums[i + 1] > 340) bad = true; }
        else if (sh.t === 'text') {
          var fs = size[(sh.cls || 'lab').split(' ')[0]] || 30, w = String(sh.txt).length * fs * 0.5, an = sh['text-anchor'] || 'middle';
          var x0 = an === 'start' ? sh.x : an === 'end' ? sh.x - w : sh.x - w / 2;
          bad = x0 < 0 || x0 + w > 600 || sh.y - fs * 0.75 < 0 || sh.y > 340;
        }
        if (bad) return 'shape outside the board: ' + JSON.stringify(sh);
      }
    }
    return '';
  }
  // capital letter at the start of each sentence a step says
  function tidy(B) { B.steps.forEach(function (st) { st.say = st.say.replace(/(^|[.!?] )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }); return B; }

  /* ---------- number pairs for each kind ---------- */
  // add: 'ones' (one trade in the ones), 'tens' (one trade in the tens), 'both' (two trades); sum <= 999
  function addPair(kind, lv, R) {
    for (var g = 0; g < 400; g++) {
      var twoDig = lv === 3 && kind !== 'tens' && R() < 0.25;
      var a = ri(lv === 1 ? 101 : 102, lv === 1 ? 499 : 897, R), b = twoDig ? ri(12, 98, R) : ri(101, lv === 1 ? 399 : 897, R), A = D(a), B = D(b), O = A.o + B.o, Tn = A.t + B.t + (O > 9 ? 1 : 0);
      if (a + b > 999 || A.h + B.h + (Tn > 9 ? 1 : 0) > 9) continue;
      if (lv === 1 && A.h + B.h + (Tn > 9 ? 1 : 0) > 6) continue;
      if (kind === 'ones' && !(O > 9 && Tn <= 9)) continue;
      if (kind === 'tens' && !(O <= 9 && Tn > 9)) continue;
      if (kind === 'both' && !(O > 9 && Tn > 9)) continue;
      if (lv === 1 && (A.t === 0 || B.t === 0 || A.o === 0 || B.o === 0)) continue;
      if (kind === 'both' && lv >= 3 && R() < 0.35 && Tn !== 10 && O !== 10) continue; // more answers with a zero inside (456 + 348 = 804)
      return { a: a, b: b };
    }
    return kind === 'ones' ? { a: 245, b: 137 } : kind === 'tens' ? { a: 362, b: 185 } : { a: 278, b: 145 };
  }
  // sub: 'ten' (break a ten), 'hun' (break a hundred), 'both' (break a ten and a hundred), 'zeroones' (340 − 126),
  // 'hundreds' (500 − 236), 'zerotens' (605 − 287)
  function subPair(kind, lv, R) {
    for (var g = 0; g < 400; g++) {
      var a, b, twoDig = lv === 3 && /ten|hun|both/.test(kind) && R() < 0.25;
      if (kind === 'zeroones') a = ri(1, 9, R) * 100 + ri(1, 9, R) * 10;
      else if (kind === 'hundreds') a = ri(2, 9, R) * 100;
      else if (kind === 'zerotens') a = ri(2, 9, R) * 100 + ri(1, 8, R);
      else a = ri(lv === 1 ? 211 : 211, lv === 1 ? 699 : 989, R);
      b = twoDig ? ri(12, 98, R) : ri(101, a - 10, R);
      if (b < 10 || b >= a) continue;
      var A = D(a), B = D(b), needO = A.o < B.o, needT = (A.t - (needO ? 1 : 0)) < B.t, d = a - b;
      if (B.o === 0 || (B.t === 0 && !twoDig && kind !== 'zerotens')) continue;
      if (kind === 'ten' && !(needO && !needT && A.t > 0 && A.o > 0)) continue;
      if (kind === 'hun' && !(!needO && needT && A.t > 0 && A.o > 0)) continue;
      if (kind === 'both' && !(needO && needT && A.t > 0 && A.o > 0)) continue;
      if (kind === 'zeroones' && !(B.t < A.t)) continue;
      if (kind === 'zerotens' && !(needO)) continue;
      if (lv === 1 && d < 100) continue;
      if (d < 10) continue;
      return { a: a, b: b };
    }
    return { ten: { a: 463, b: 128 }, hun: { a: 527, b: 184 }, both: { a: 642, b: 375 }, zeroones: { a: 340, b: 126 }, hundreds: { a: 500, b: 236 }, zerotens: { a: 605, b: 287 } }[kind];
  }
  function subKind(a, b) { var A = D(a), B = D(b); if (A.t === 0 && A.o === 0) return 'hundreds'; if (A.t === 0) return 'zerotens'; if (A.o === 0) return 'zeroones'; var s = afterBreaks(a, b).breaks; return s.length === 2 ? 'both' : s[0] === 'h' ? 'hun' : 'ten'; }

  /* ---------- gold contexts ---------- */
  var ADDCTX = [
    function (a, b) { return 'On Thursday evening ' + a + ' people visited the Boulevard in Riyadh. On Friday evening ' + b + ' came. How many visitors is that?'; },
    function (a, b) { return 'The AISR library has ' + a + ' picture books and ' + b + ' chapter books. How many books is that?'; },
    function (a, b, n, m) { return n + ' collected ' + a + ' bottles for recycling. ' + m + ' collected ' + b + '. How many bottles is that altogether?'; },
    function (a, b) { return 'A train in London carried ' + a + ' people in the morning and ' + b + ' at lunchtime. How many people is that?'; },
    function (a, b) { return 'A plane to Nairobi has ' + a + ' seats downstairs and ' + b + ' upstairs. How many seats is that?'; },
    function (a, b) { return 'What is ' + b + ' more than ' + a + '?'; }
  ];
  var SUBCTX = [
    function (a, b) { return 'The recycling club collected ' + a + ' bottles. ' + b + ' went to the factory. How many bottles are left?'; },
    function (a, b) { return 'A fast train in Tokyo has ' + a + ' seats. ' + b + ' are taken. How many seats are empty?'; },
    function (a, b) { return 'The AISR book fair had ' + a + ' books. Families bought ' + b + '. How many books are left?'; },
    function (a, b) { return 'A date farm packed ' + a + ' boxes of dates. It sold ' + b + ' at the souq. How many boxes are left?'; },
    function (a, b, n) { return n + ' wants to collect ' + a + ' stamps and has ' + b + '. How many more stamps does ' + n + ' need?'; },
    function (a, b) { return 'What is ' + b + ' less than ' + a + '?'; }
  ];

  /* ---------- a sum or difference question ---------- */
  function numQ(fam, lv, kind, a, op, b, R, ctx) {
    var plus = op === '+', ans = plus ? a + b : a - b;
    var q = { fam: fam, kind: kind, lv: lv, a: a, b: b, op: op, ans: ans, key: fam + '-' + a + op + b };
    q.eq = [String(a), plus ? '+' : '−', String(b), '=', '?'];
    if (ctx) { var nm = two(R); q.text = pick(plus ? ADDCTX : SUBCTX, R)(a, b, nm[0], nm[1]); q.say = q.text.replace(/−/g, ' minus '); q.showEq = false; q.ctx = true; }
    else { q.text = 'What is ' + a + ' ' + (plus ? '+' : '−') + ' ' + b + '?'; q.say = 'What is ' + a + (plus ? ' plus ' : ' minus ') + b + '?'; }
    q.fig = figFor(lv, plus ? addModel(a, b) : subModel(a, b));
    q.explain = { steps: plus ? addSteps(a, b) : subSteps(a, b), fig: after(plus ? addModel(a, b) : subAfter(a, b)) };
    return finish(q, plus ? detectAdd(a, b) : detectSub(a, b), tipsFor(a, b, op));
  }
  function auditNum(q) {
    var ans = q.op === '+' ? q.a + q.b : q.a - q.b;
    if (q.ans !== ans || ans < 0 || ans > 999) return 'answer';
    if (q.ctx && q.lv !== 4) return 'contexts only in gold';
    return figAudit(q);
  }
  // a different pair of the same kind and level (never the student's own numbers)
  function otherPair(gen, q) { for (var g = 0; g < 60; g++) { var p = gen(); if (p.a !== q.a || p.b !== q.b) return p; } return gen(); }

  var fam = {};
  /* ================= ONES / TENS / BOTH: adding with trades ================= */
  function addFam(kind, titleTxt) {
    return {
      make: function (lv, R) { var p = addPair(kind, lv, R); return numQ(kind, lv, 'add-' + kind, p.a, '+', p.b, R, lv === 4); },
      board: function (q, R) { var p = otherPair(function () { return addPair(kind, Math.min(q.lv, 2), R); }, q); return { title: titleTxt, steps: addSketch(p.a, p.b) }; },
      audit: function (q) {
        var A = D(q.a), B = D(q.b), O = A.o + B.o, Tn = A.t + B.t + (O > 9 ? 1 : 0);
        var ok = { ones: O > 9 && Tn <= 9, tens: O <= 9 && Tn > 9, both: O > 9 && Tn > 9 }[kind];
        if (!ok) return 'not a ' + kind + ' trade: ' + q.a + ' + ' + q.b;
        if (q.lv < 3 && q.b < 100) return 'two-digit only from level 3';
        return auditNum(q);
      }
    };
  }
  fam.ones = addFam('ones', 'Trading 10 ones for a ten');
  fam.tens = addFam('tens', 'Trading 10 tens for a hundred');
  fam.both = addFam('both', 'Two trades');

  /* ================= BREAKTEN / BREAKHUN / ZERO: subtracting with breaks ================= */
  function subFam(name, kinds, titleTxt) {
    return {
      make: function (lv, R) { var k = pick(kinds(lv), R), p = subPair(k, lv, R); return numQ(name, lv, 'sub-' + k, p.a, '-', p.b, R, lv === 4); },
      board: function (q, R) {
        var k = subKind(q.a, q.b), p = otherPair(function () { return subPair(k, Math.min(q.lv, 2), R); }, q), crit = null, A = D(p.a), B = D(p.b);
        if (name === 'breakten') crit = { txt: 'not ' + smallerFromLarger(p.a, p.b) + ': the ones were swapped', say: 'Not ' + words(smallerFromLarger(p.a, p.b)) + '. That answer takes ' + A.o + ' from ' + B.o + ' instead of breaking a ten.' };
        return { title: titleTxt, steps: subSketch(p.a, p.b, crit) };
      },
      audit: function (q) {
        var k = q.kind.slice(4);
        if (subKind(q.a, q.b) !== k) return 'kind ' + k + ' but the numbers are ' + subKind(q.a, q.b) + ': ' + q.a + ' − ' + q.b;
        if (kinds(q.lv).indexOf(k) < 0) return 'kind ' + k + ' not planned at level ' + q.lv;
        if (name === 'zero' && !hasZero(q.a)) return 'zero skill without a zero';
        if (q.lv < 3 && q.b < 100) return 'two-digit only from level 3';
        return auditNum(q);
      }
    };
  }
  fam.breakten = subFam('breakten', function () { return ['ten']; }, 'Breaking a ten');
  fam.breakhun = subFam('breakhun', function (lv) { return lv >= 3 ? ['hun', 'both'] : ['hun']; }, 'Breaking a hundred');
  fam.zero = subFam('zero', function (lv) { return lv === 1 ? ['zeroones'] : lv === 2 ? ['hundreds', 'hundreds', 'zeroones'] : ['hundreds', 'zerotens', 'zerotens']; }, 'Subtracting across zeros');

  /* ================= PLACE: add or take away tens or hundreds ================= */
  function placePair(form, R) {
    for (var g = 0; g < 400; g++) {
      var a = ri(101, 989, R), A = D(a), k, b;
      if (form === 'add-t') { k = ri(1, 8, R); if (A.t + k > 9) continue; b = k * 10; }
      else if (form === 'add-h') { k = ri(1, 7, R); if (A.h + k > 9) continue; b = k * 100; }
      else if (form === 'sub-t') { k = ri(1, 8, R); if (k > A.t) continue; b = k * 10; }
      else if (form === 'sub-h') { k = ri(1, 7, R); if (k >= A.h) continue; b = k * 100; }
      else if (form === 'add-tx') { k = ri(2, 9, R); if (A.t + k < 10 || A.h + 1 > 9) continue; b = k * 10; }
      else { k = ri(2, 9, R); if (k <= A.t || A.h < 2) continue; b = k * 10; } // sub-tx: break a hundred (412 − 30)
      if (A.o === 0 && R() < 0.7) continue;
      return { a: a, b: b, op: /^add/.test(form) ? '+' : '-' };
    }
    return { a: 325, b: 40, op: '+' };
  }
  fam.place = {
    make: function (lv, R) {
      var form = lv === 1 ? 'add-t' : lv === 2 ? pick(['add-h', 'sub-t', 'sub-h', 'add-t'], R) : pick(['add-tx', 'sub-tx', 'add-h', 'sub-h'], R);
      var p = placePair(form, R), q;
      if (lv === 4 && R() < 0.45) { // a missing number of tens or hundreds: 618 + ? = 648
        var s = p.op === '+' ? p.a + p.b : p.a - p.b, plus = p.op === '+';
        q = { fam: 'place', kind: 'place-missing', form: form, lv: lv, a: p.a, b: p.b, op: p.op, ans: p.b, key: 'place-m-' + p.a + p.op + p.b };
        q.eq = [String(p.a), plus ? '+' : '−', '?', '=', String(s)];
        q.text = 'What number is missing? ' + p.a + ' ' + (plus ? '+' : '−') + ' ? = ' + s; q.say = p.a + (plus ? ' plus' : ' minus') + ' what number equals ' + s + '?';
        q.fig = null;
        var Bm = D(p.b), unit = Bm.h ? 'h' : 't', k = Bm.h || Bm.t;
        q.explain = { steps: ['Start at ' + p.a + ' and count ' + (plus ? 'on' : 'back') + ' in ' + PN[unit] + ' to ' + s + '.', 'That is ' + k + (k === 1 ? ' jump of ' : ' jumps of ') + (unit === 'h' ? 100 : 10) + '.', cnt(k, unit) + ' is ' + p.b + '. So ' + p.a + ' ' + (plus ? '+' : '−') + ' ' + p.b + ' = ' + s + '.'], fig: after(plus ? addModel(p.a, p.b) : subAfter(p.a, p.b)) };
        var tips = { 'mix-places': 'The missing number is a number of ' + PN[unit] + ': ' + cnt(k, unit) + ' is ' + p.b + ', not ' + k + '.', 'op-confusion': 'The missing number is how much was ' + (plus ? 'added' : 'taken away') + ', not the total.', 'count-error': 'Count on (or back) from ' + p.a + ' to ' + s + ' in ' + PN[unit] + '. How many ' + PN[unit] + ' is that?' };
        return finish(q, function (v) { return v === k || v === p.b * 10 || (unit === 'h' && v === p.b / 10) ? 'mix-places' : v === p.a + s ? 'op-confusion' : 'count-error'; }, tips);
      }
      q = numQ('place', lv, 'place-' + form, p.a, p.op, p.b, R, false);
      q.form = form;
      if (lv === 4) { var w = p.op === '+' ? 'more' : 'less'; q.text = 'What is ' + p.b + ' ' + w + ' than ' + p.a + '?'; q.say = q.text; q.showEq = false; q.ctx = true; }
      return q;
    },
    board: function (q, R) {
      var form = q.form, p = otherPair(function () { return placePair(form, R); }, q), B = D(p.b), wrongV = B.h ? (p.op === '+' ? p.a + p.b / 10 : p.a - p.b / 10) : (p.op === '+' ? p.a + p.b * 10 : p.a - p.b * 10);
      var crit = wrongV >= 0 && wrongV <= 999 ? { txt: 'not ' + wrongV + ': ' + p.b + ' is ' + (B.h ? cnt(B.h, 'h') : cnt(B.t, 't')), say: 'Not ' + words(wrongV) + ': ' + words(p.b) + ' is ' + (B.h ? cntW(B.h, 'h') : cntW(B.t, 't')) + '.' } : null;
      return { title: B.h ? 'Hundreds in the hundreds place' : 'Tens in the tens place', steps: p.op === '+' ? addSketch(p.a, p.b, crit) : subSketch(p.a, p.b, crit) };
    },
    audit: function (q) {
      var B = D(q.b); if (q.b % 10 || (B.h && B.t) || q.b < 10) return 'not whole tens or hundreds: ' + q.b;
      var s = q.op === '+' ? q.a + q.b : q.a - q.b, cross = q.op === '+' ? D(q.a).t + B.t > 9 : D(q.a).t < B.t;
      if (/tx/.test(q.form) !== cross) return 'crossing rule ' + q.form;
      if (q.lv < 3 && cross) return 'crossing only from level 3';
      if (q.kind === 'place-missing') { if (q.ans !== q.b || q.lv !== 4 || q.eq[4] !== String(s)) return 'missing key'; return q.fig ? 'gold has no picture' : q.explain.fig ? '' : 'no model after a miss'; }
      if (q.ctx && q.lv !== 4) return 'more/less wording only in gold';
      return auditNum(q);
    }
  };

  /* ================= EXPLAIN: talk about trades and breaks (choices) ================= */
  function choiceQ(q, opts, R, keep) {
    opts = keep ? opts : shuffle(opts, R); q.input = 'choice'; q.opts = opts;
    q.choices = opts.map(function (o) { return String(o.t); }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
    return function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : 'count-error'; };
  }
  var NEED = ['No trade', 'Trade the ones only', 'Trade the tens only', 'Trade the ones and the tens'];
  fam.explain = {
    make: function (lv, R) {
      var form = pick(lv === 1 ? ['become', 'whatdo'] : lv === 2 ? ['whatdo', 'breakwhat', 'sameas'] : lv === 3 ? ['breakwhat', 'sameas', 'needtrade'] : ['who', 'who', 'needtrade'], R), q, det, tips;
      if (form === 'become' || form === 'whatdo') {
        var p = R() < 0.55 ? 'o' : 't', h = ri(1, 4, R), t = p === 't' ? ri(10, 15, R) : ri(1, 8, R), o = p === 'o' ? ri(10, 15, R) : ri(0, 9, R), n = p === 'o' ? o : t;
        q = { fam: 'explain', kind: 'explain-' + form, form: form, lv: lv, h: h, t: t, o: o, place: p, key: 'exp-' + form + '-' + h + '.' + t + '.' + o };
        var nh = h + (p === 't' ? 1 : 0), nt = p === 'o' ? t + 1 : t - 10, no = p === 'o' ? o - 10 : o;
        if (form === 'become') {
          q.text = 'We trade 10 ' + PN[p] + '. What do they become?'; q.say = q.text;
          det = choiceQ(q, p === 'o' ? [{ t: '1 ten', ok: true }, { t: '1 hundred', tag: 'wrong-place' }, { t: '10 tens', tag: 'count-error' }] : [{ t: '1 hundred', ok: true }, { t: '1 ten', tag: 'wrong-place' }, { t: '10 hundreds', tag: 'count-error' }], R);
        } else {
          q.text = 'There are ' + n + ' ' + PN[p] + '. What should we do?'; q.say = q.text;
          det = choiceQ(q, p === 'o' ? [{ t: 'Trade 10 ones for a ten', ok: true }, { t: 'Trade 10 ones for a hundred', tag: 'wrong-place' }, { t: 'Nothing: write ' + n + ' in the ones', tag: 'forgot-regroup' }]
            : [{ t: 'Trade 10 tens for a hundred', ok: true }, { t: 'Trade 10 tens for a one', tag: 'wrong-place' }, { t: 'Nothing: write ' + n + ' in the tens', tag: 'forgot-regroup' }], R);
        }
        tips = { 'wrong-place': p === 'o' ? '10 ones make 1 ten, so the new block joins the tens, not the hundreds.' : '10 tens make 1 hundred, so the new block joins the hundreds.',
          'forgot-regroup': 'A place can show only 9. With ' + n + ' ' + PN[p] + ', trade 10 of them for 1 ' + (p === 'o' ? 'ten' : 'hundred') + '.',
          'count-error': p === 'o' ? '10 ones are worth 10, the same as 1 ten. 10 tens would be 100.' : '10 tens are worth 100, the same as 1 hundred.' };
        q.fig = figFor(lv, BM(h, t, o, partsOf(h, t, o, false, true)));
        q.explain = { steps: ['10 ' + PN[p] + ' make 1 ' + (p === 'o' ? 'ten' : 'hundred') + '.', 'A place can show only 9, so we trade.', 'After the trade: ' + partsOf(nh, nt, no, false, true) + '. The total does not change.'], fig: after(BM(h, t, o, partsOf(h, t, o, false, true))) };
        return finish(q, det, tips);
      }
      if (form === 'breakwhat') {
        var zk = lv >= 3 && R() < 0.4, pr = subPair(zk ? 'zerotens' : pick(['ten', 'hun'], R), 2, R), a = pr.a, b = pr.b, A = D(a), B = D(b), onesNeed = A.o < B.o;
        q = { fam: 'explain', kind: 'explain-breakwhat', form: form, lv: lv, a: a, b: b, zero: zk, key: 'exp-bw-' + a + '-' + b };
        if (zk) {
          q.text = a + ' − ' + b + '. There are no tens to break. What do we break first?';
          det = choiceQ(q, [{ t: 'A hundred', ok: true }, { t: 'A ten', tag: 'across-zero' }, { t: 'Nothing: write 0', tag: 'across-zero' }], R);
        } else if (onesNeed) {
          q.text = a + ' − ' + b + '. To take ' + B.o + ' ones from ' + A.o + ' ones, what do we break?';
          det = choiceQ(q, [{ t: 'A ten', ok: true }, { t: 'A hundred', tag: 'wrong-place' }, { t: 'Nothing: ' + B.o + ' − ' + A.o + ' = ' + (B.o - A.o), tag: 'smaller-from-larger' }], R);
        } else {
          q.text = a + ' − ' + b + '. To take ' + B.t + ' tens from ' + A.t + ' tens, what do we break?';
          det = choiceQ(q, [{ t: 'A hundred', ok: true }, { t: 'A one', tag: 'wrong-place' }, { t: 'Nothing: ' + B.t + ' − ' + A.t + ' = ' + (B.t - A.t), tag: 'smaller-from-larger' }], R);
        }
        q.say = q.text.replace(/−/g, ' minus ');
        tips = { 'wrong-place': onesNeed ? 'We need more ones, so break the place next door: a ten makes 10 ones.' : 'We need more tens, so break a hundred: it makes 10 tens.',
          'smaller-from-larger': onesNeed ? 'It is ' + A.o + ' take away ' + B.o + ', and we cannot swap them. Break a ten to get ' + (A.o + 10) + ' ones.' : 'It is ' + A.t + ' tens take away ' + B.t + ' tens, and we cannot swap them. Break a hundred to get ' + (A.t + 10) + ' tens.',
          'across-zero': 'There are no tens in ' + a + ', so a ten cannot be broken yet. Break a hundred into 10 tens first, then a ten into 10 ones.',
          'count-error': 'Break the place next door: a hundred makes 10 tens, a ten makes 10 ones.' };
        q.fig = figFor(lv, subModel(a, b));
        q.explain = { steps: subSteps(a, b), fig: after(subAfter(a, b)) };
        return finish(q, det, tips);
      }
      if (form === 'sameas') {
        var useH = R() < 0.55, hh, tt, oo;
        hh = ri(useH ? 2 : 1, 8, R); tt = ri(useH ? 0 : 1, 9, R); oo = ri(0, 9, R);
        var nn = hh * 100 + tt * 10 + oo, right = useH ? [hh - 1, tt + 10, oo] : [hh, tt - 1, oo + 10];
        var wrongs = useH ? [[[hh - 1, tt, oo + 10], 'wrong-place'], [[hh, tt + 10, oo], 'break-kept'], [[hh - 1, tt + 1, oo], 'count-error']] : [[[hh, tt, oo + 10], 'break-kept'], [[hh, tt - 1, oo + 1], 'count-error'], [[hh - 1, tt - 1, oo + 10], 'wrong-place']];
        var fmt = function (x) { return x[0] + ' hundreds, ' + x[1] + ' tens, ' + x[2] + ' ones'; };
        q = { fam: 'explain', kind: 'explain-sameas', form: form, lv: lv, n: nn, useH: useH, right: right, key: 'exp-sa-' + nn + (useH ? 'h' : 't') };
        det = choiceQ(q, [{ t: fmt(right), ok: true }].concat(shuffle(wrongs, R).slice(0, 2).map(function (w) { return { t: fmt(w[0]), tag: w[1] }; })), R);
        q.text = 'Which is the same as ' + nn + '?'; q.say = 'Which is the same as ' + words(nn) + '?';
        tips = { 'wrong-place': useH ? 'A hundred breaks into 10 tens, so the tens grow by 10, not the ones.' : 'A ten breaks into 10 ones. The hundreds do not change.',
          'break-kept': useH ? 'When a hundred breaks into 10 tens, there is one hundred fewer. Check that the total is still ' + nn + '.' : 'When a ten breaks into 10 ones, there is one ten fewer. Check that the total is still ' + nn + '.',
          'count-error': useH ? 'A hundred is 10 tens, not 1 ten.' : 'A ten is 10 ones, not 1 one.' };
        q.fig = figFor(lv, BM(hh, tt, oo, String(nn)));
        q.explain = { steps: [nn + ' is ' + partsOf(hh, tt, oo, false, true) + '.', useH ? 'Break 1 hundred into 10 tens: ' + (hh - 1) + ' hundreds and ' + (tt + 10) + ' tens.' : 'Break 1 ten into 10 ones: ' + (tt - 1) + ' tens and ' + (oo + 10) + ' ones.', 'Breaking does not change the total: ' + fmt(right) + ' is still ' + nn + '.'], fig: after(BM(right[0], right[1], right[2], fmt(right))) };
        return finish(q, det, tips);
      }
      if (form === 'needtrade') {
        var kind = pick(['none', 'ones', 'tens', 'both'], R), pa;
        if (kind === 'none') { do { pa = { a: ri(101, 588, R), b: ri(101, 399, R) }; } while (trades(pa.a, pa.b).ones || trades(pa.a, pa.b).tens || pa.a + pa.b > 999); }
        else pa = addPair(kind, 2, R);
        var tr = trades(pa.a, pa.b), ai = tr.ones && tr.tens ? 3 : tr.ones ? 1 : tr.tens ? 2 : 0, have = [[0, 0], [1, 0], [0, 1], [1, 1]];
        q = { fam: 'explain', kind: 'explain-needtrade', form: form, lv: lv, a: pa.a, b: pa.b, key: 'exp-nt-' + pa.a + '+' + pa.b };
        q.text = 'Which trades does ' + pa.a + ' + ' + pa.b + ' need?'; q.say = 'Which trades does ' + pa.a + ' plus ' + pa.b + ' need?';
        det = choiceQ(q, NEED.map(function (t, i) { var hv = have[i], missed = (tr.ones && !hv[0]) || (tr.tens && !hv[1]); return { t: t, ok: i === ai, tag: missed ? 'forgot-regroup' : 'count-error' }; }), R, true);
        var A2 = D(pa.a), B2 = D(pa.b);
        tips = { 'forgot-regroup': 'The ones make ' + tr.O + ' and the tens make ' + tr.Tn + '. Any place that makes 10 or more needs a trade.', 'count-error': 'Trade only when a place makes 10 or more. Here the ones make ' + tr.O + ' and the tens make ' + tr.Tn + '.' };
        q.fig = null;
        q.explain = { steps: ['Ones: ' + A2.o + ' + ' + B2.o + ' = ' + tr.O + (tr.ones ? ': 10 or more, so trade.' : ': 9 or less, no trade.'), 'Tens: ' + A2.t + ' + ' + B2.t + (tr.ones ? ' + 1' : '') + ' = ' + tr.Tn + (tr.tens ? ': 10 or more, so trade.' : ': 9 or less, no trade.'), 'So: ' + NEED[ai].toLowerCase() + '. ' + pa.a + ' + ' + pa.b + ' = ' + (pa.a + pa.b) + '.'], fig: after(addModel(pa.a, pa.b)) };
        return finish(q, det, tips);
      }
      // who is right? one child traded or broke correctly, the other made a lesson mistake (or both slipped)
      var isAdd = R() < 0.5, nm = two(R), pp, x, y, rightV, wrongV, wtag;
      if (isAdd) { pp = addPair(pick(['ones', 'both', 'tens'], R), 2, R); x = pp.a; y = pp.b; rightV = x + y; var tr2 = trades(x, y); if (tr2.ones && R() < 0.5 && rightV + 90 <= 999) { wrongV = rightV + 90; wtag = 'wrong-place'; } else { wrongV = tr2.ones && tr2.tens ? rightV - 110 : tr2.ones ? rightV - 10 : rightV - 100; wtag = 'forgot-regroup'; } }
      else { pp = subPair(pick(['ten', 'hun', 'both', 'zerotens'], R), 2, R); x = pp.a; y = pp.b; rightV = x - y; wrongV = smallerFromLarger(x, y); wtag = hasZero(x) ? 'across-zero' : 'smaller-from-larger'; }
      var neither = R() < 0.2, firstRight = R() < 0.5, other = neither ? [rightV + 10, rightV - 10, rightV + 100, rightV - 100].filter(function (v) { return v !== wrongV && v >= 0 && v <= 999; })[0] : rightV;
      var says = firstRight ? [other, wrongV] : [wrongV, other], sym = isAdd ? ' + ' : ' − ';
      q = { fam: 'explain', kind: 'explain-who', form: 'who', lv: lv, a: x, b: y, op: isAdd ? '+' : '-', says: says, neither: neither, key: 'exp-who-' + x + sym.trim() + y };
      q.text = nm[0] + ' says ' + x + sym + y + ' = ' + says[0] + '. ' + nm[1] + ' says ' + says[1] + '. Who is right?'; q.say = q.text.replace(/−/g, ' minus ').replace(/\+/g, ' plus ');
      var opts = [{ t: nm[0], ok: !neither && firstRight, tag: firstRight ? 'slip' : wtag }, { t: nm[1], ok: !neither && !firstRight, tag: firstRight ? wtag : 'slip' }, { t: 'Neither', ok: neither, tag: 'count-error' }];
      det = choiceQ(q, opts, R, true);
      tips = tipsFor(x, y, isAdd ? '+' : '-');
      tips['slip'] = 'That answer is close, but check it place by place: ' + x + sym + y + ' = ' + rightV + '.';
      tips['count-error'] = neither ? 'Check both answers place by place. ' + x + sym + y + ' = ' + rightV + '.' : 'One of them is right: ' + x + sym + y + ' = ' + rightV + '.';
      q.fig = null;
      q.explain = { steps: (isAdd ? addSteps(x, y) : subSteps(x, y)).concat([neither ? 'Neither answer is ' + rightV + '.' : (firstRight ? nm[0] : nm[1]) + ' is right.']), fig: after(isAdd ? addModel(x, y) : subAfter(x, y)) };
      return finish(q, det, tips);
    },
    board: function (q, R) {
      if (q.form === 'sameas') {
        var hh, tt, oo, useH = q.useH;
        do { hh = ri(2, 6, R); tt = ri(1, 8, R); oo = ri(1, 9, R); } while (hh * 100 + tt * 10 + oo === q.n);
        var n = hh * 100 + tt * 10 + oo, steps = [{ say: 'Let’s show ' + words(n) + ' a new way.', ink: [title(String(n))] }, { say: words(n) + ' is ' + partsOf(hh, tt, oo, true, true) + '.', ink: heads().concat(blocksInk(hh, tt, oo)) }];
        if (useH) steps.push({ say: 'Break 1 hundred into 10 tens. Nothing is added or taken away.', ink: [flatX(hh - 1)].concat(range(tt, tt + 10, function (i) { return stick(i, NEWC); })) });
        else steps.push({ say: 'Break 1 ten into 10 ones. Nothing is added or taken away.', ink: [stickX(tt - 1)].concat(range(oo, oo + 10, function (i) { return dot(i, 'new'); })) });
        var r = useH ? [hh - 1, tt + 10, oo] : [hh, tt - 1, oo + 10];
        steps.push({ say: 'Now there are ' + partsOf(r[0], r[1], r[2], true, true) + '. Still ' + words(n) + '.', ink: labels(r[0], r[1], r[2], true).concat([final('still ' + n)]) });
        return { title: useH ? 'Breaking a hundred' : 'Breaking a ten', steps: steps };
      }
      if (q.form === 'breakwhat' || (q.form === 'who' && q.op === '-')) {
        var k = q.form === 'who' ? subKind(q.a, q.b) : q.zero ? 'zerotens' : subKind(q.a, q.b), p = otherPair(function () { return subPair(k, 2, R); }, q), w = smallerFromLarger(p.a, p.b);
        return { title: q.form === 'who' ? 'Who is right?' : 'What do we break?', steps: subSketch(p.a, p.b, { txt: 'not ' + w + ': the digits were swapped', say: 'Not ' + words(w) + '. That answer swaps the digits instead of breaking.' }) };
      }
      var kind = q.form === 'who' ? (trades(q.a, q.b).tens && trades(q.a, q.b).ones ? 'both' : trades(q.a, q.b).ones ? 'ones' : 'tens') : 'both', pa = otherPair(function () { return addPair(kind, 2, R); }, q), tr = trades(pa.a, pa.b);
      var crit = tr.ones && pa.a + pa.b + 90 <= 999 ? { txt: 'not ' + (pa.a + pa.b + 90) + ': the new ten joins the tens', say: 'Not ' + words(pa.a + pa.b + 90) + ': 10 ones make a ten, not a hundred.' } : null;
      return { title: q.form === 'who' ? 'Who is right?' : 'Making a trade', steps: addSketch(pa.a, pa.b, crit) };
    },
    audit: function (q) {
      var want = { become: [1], whatdo: [1, 2], breakwhat: [2, 3], sameas: [2, 3], needtrade: [3, 4], who: [4] }[q.form];
      if (!want || want.indexOf(q.lv) < 0) return 'form ' + q.form + ' at level ' + q.lv;
      var c = q.choices[q.ans];
      if (q.form === 'become') { if (c !== (q.place === 'o' ? '1 ten' : '1 hundred')) return 'become key'; }
      else if (q.form === 'whatdo') { if (c !== (q.place === 'o' ? 'Trade 10 ones for a ten' : 'Trade 10 tens for a hundred') || (q.place === 'o' ? q.o : q.t) < 10) return 'whatdo key'; }
      else if (q.form === 'breakwhat') { var A = D(q.a), B = D(q.b), need = A.o < B.o ? (A.t === 0 ? 'A hundred' : 'A ten') : A.t < B.t ? 'A hundred' : null; if (!need || c !== need) return 'breakwhat key'; }
      else if (q.form === 'sameas') { var m = c.match(/\d+/g).map(Number); if (m[0] * 100 + m[1] * 10 + m[2] !== q.n) return 'sameas key'; if (q.choices.filter(function (x) { var y = x.match(/\d+/g).map(Number); return y[0] * 100 + y[1] * 10 + y[2] === q.n; }).length !== 1) return 'two choices make ' + q.n; }
      else if (q.form === 'needtrade') { var s = q.a + q.b, po = (q.a % 10) + (q.b % 10) >= 10, pt = (Math.floor(q.a / 10) % 10) + (Math.floor(q.b / 10) % 10) + (po ? 1 : 0) >= 10; if (c !== NEED[(po ? 1 : 0) + (pt ? 2 : 0)] || s > 999) return 'needtrade key'; }
      else if (q.form === 'who') { var r = q.op === '+' ? q.a + q.b : q.a - q.b, hits = q.says.filter(function (v) { return v === r; }).length; if (q.says[0] === q.says[1]) return 'both say the same'; if (hits > 1 || (q.neither ? c !== 'Neither' || hits : hits !== 1 || c === 'Neither')) return 'who key'; }
      return figAudit(q);
    }
  };

  /* ================= STORY: choose the operation and solve ================= */
  var STORY = {
    join: [
      function (a, b) { return 'On Thursday evening ' + a + ' people visited the Boulevard. On Friday evening ' + b + ' people came. How many visitors came on the two evenings?'; },
      function (a, b) { return 'The AISR library has ' + a + ' picture books and ' + b + ' chapter books. How many books does it have in all?'; },
      function (a, b, n, m) { return n + ' collected ' + a + ' bottles for recycling and ' + m + ' collected ' + b + '. How many bottles did they collect together?'; },
      function (a, b) { return 'A farm near Al-Kharj has ' + a + ' sheep and ' + b + ' goats. How many animals is that?'; }
    ],
    addto: [
      function (a, b) { return 'A train in London had ' + a + ' people on it. At the next stop ' + b + ' more got on. How many people are on the train now?'; },
      function (a, b) { return 'The recycling club had ' + a + ' cans. Families brought ' + b + ' more. How many cans does the club have now?'; },
      function (a, b, n) { return n + ' had ' + a + ' stamps and got ' + b + ' more on a trip to Cairo. How many stamps does ' + n + ' have now?'; }
    ],
    take: [
      function (a, b) { return 'The recycling club collected ' + a + ' bottles. ' + b + ' bottles went to the factory. How many bottles are left?'; },
      function (a, b) { return 'A fast train in Tokyo has ' + a + ' seats. ' + b + ' seats are taken. How many seats are empty?'; },
      function (a, b) { return 'The AISR book fair had ' + a + ' books. Families bought ' + b + '. How many books are left?'; },
      function (a, b) { return 'A date farm packed ' + a + ' boxes of dates. It sold ' + b + ' boxes at the souq. How many boxes are left?'; }
    ],
    more: [
      function (a, b) { return 'The recycling club wants to collect ' + a + ' bottles. It has ' + b + ' so far. How many more bottles does it need?'; },
      function (a, b, n) { return 'A book has ' + a + ' pages. ' + n + ' has read ' + b + ' pages. How many pages are left to read?'; },
      function (a, b) { return 'A hall in Riyadh has ' + a + ' seats for the school show. ' + b + ' tickets are sold. How many more tickets can be sold?'; }
    ],
    compare: [
      function (a, b) { return 'This morning ' + a + ' people rode the red Metro line and ' + b + ' rode the blue line. How many more people rode the red line?'; },
      function (a, b, n, m) { return n + ' scored ' + a + ' points in a game. ' + m + ' scored ' + b + '. How many more points did ' + n + ' score?'; },
      function (a, b) { return 'A bakery in Paris sold ' + a + ' croissants and ' + b + ' baguettes. How many more croissants did it sell?'; },
      function (a, b, n, m) { return n + ' has ' + a + ' marbles. ' + m + ' has ' + b + '. How many fewer marbles does ' + m + ' have?'; }
    ],
    change: [
      function (a, b, n, m, c) { return 'The library had ' + a + ' books. Some were borrowed. Now it has ' + c + '. How many books were borrowed?'; },
      function (a, b, n, m, c) { return 'A train in Mumbai had ' + a + ' people on it. Some got off. Now ' + c + ' people are on it. How many got off?'; }
    ],
    start: [
      function (a, b, n, m, c) { return 'A stall at the souq sold ' + b + ' lanterns. It has ' + c + ' left. How many lanterns did it have at the start?'; },
      function (a, b, n, m, c) { return n + ' gave away ' + b + ' stickers and has ' + c + ' left. How many stickers did ' + n + ' have at first?'; }
    ]
  };
  var STORYSHORT = { join: 'put together', addto: 'some more join', take: 'some go away', more: 'how many more needed', compare: 'how many more', change: 'how many went', start: 'how many at the start' };
  fam.story = {
    make: function (lv, R) {
      var kind = pick(lv === 1 ? ['join', 'take'] : lv === 2 ? ['join', 'addto', 'take', 'more', 'compare'] : lv === 3 ? ['addto', 'take', 'more', 'compare', 'join'] : ['change', 'start', 'compare', 'more'], R);
      var plusK = kind === 'join' || kind === 'addto' || kind === 'start', nm = two(R), a, b, c, ans, op, p;
      if (plusK) { p = addPair(pick(lv === 1 ? ['ones', 'tens'] : ['ones', 'tens', 'both'], R), lv === 1 ? 1 : 2, R); }
      else p = subPair(pick(lv === 1 ? ['ten', 'hun'] : lv === 4 ? ['both', 'zerotens', 'hundreds', 'ten'] : ['ten', 'hun', 'both', 'zeroones'], R), lv === 1 ? 1 : 2, R);
      if (kind === 'start') { b = p.a; c = p.b; a = b + c; ans = a; op = '+'; }
      else if (kind === 'change') { a = p.a; c = p.b; b = a - c; ans = b; op = '-'; }
      else { a = p.a; b = p.b; ans = plusK ? a + b : a - b; op = plusK ? '+' : '-'; }
      var x = op === '+' ? (kind === 'start' ? b : a) : a, y = op === '+' ? (kind === 'start' ? c : b) : (kind === 'change' ? c : b);
      var q = { fam: 'story', kind: 'story-' + kind, sk: kind, lv: lv, a: a, b: b, c: c, x: x, y: y, op: op, ans: ans, key: 'story-' + kind + '-' + x + op + y };
      q.text = pick(STORY[kind], R)(a, b, nm[0], nm[1], c); q.say = q.text; q.names = nm;
      var bar, cap = '';
      if (kind === 'compare') bar = { type: 'compare', parts: [{ v: a }, { v: b }], unknown: 'difference' };
      else if (op === '+') bar = { type: 'part-whole', parts: [{ v: x }, { v: y }], unknown: 'whole' };
      else bar = { type: 'part-whole', parts: kind === 'change' ? [{ v: null }, { v: c }] : [{ v: b }, { v: null }], whole: a, unknown: kind === 'change' ? 0 : 1 };
      var model = { kind: 'bar', bar: bar, opts: {}, cap: cap };
      q.fig = figFor(lv, model);
      var opTip = op === '+' ? (kind === 'start' ? 'We want the amount at the start, before some went. Put back what went: add ' + b + ' + ' + c + '.' : 'The story puts two amounts together, so add.')
        : kind === 'compare' ? 'To find how many more (or fewer), find the difference: subtract the smaller number from the larger.' : kind === 'more' ? 'We know the goal and how many so far. The part still needed is the difference: subtract.' : 'Some go away, so the amount gets smaller: subtract.';
      var tips = tipsFor(x, y, op, opTip), arith = op === '+' ? addSteps(x, y) : subSteps(x, y);
      q.explain = { steps: [op === '+' ? (kind === 'start' ? 'Put back the ' + b + ' that went: add.' : 'Two amounts go together: add.') : kind === 'compare' ? 'Find the difference: subtract.' : kind === 'change' ? 'We know the start and what is left: subtract to find how many went.' : kind === 'more' ? 'We know the goal and how many so far: subtract to find the part still needed.' : 'We take some away from the whole: subtract.'].concat(arith.slice(0, -1), [x + (op === '+' ? ' + ' : ' − ') + y + ' = ' + ans + '.']), fig: after(model) };
      var det = op === '+' ? detectAdd(x, y) : detectSub(x, y);
      return finish(q, function (v) { if (v === (op === '+' ? Math.abs(x - y) : x + y)) return 'op-confusion'; var t = det(v); return t === 'op-confusion' ? 'count-error' : t; }, tips);
    },
    board: function (q, R) {
      var e; for (var g = 0; g < 60; g++) { e = fam.story.make(q.lv, R); if (e.sk === q.sk && e.ans !== q.ans) break; }
      var model = e.sk === 'compare' ? 'compare' : 'pw', u, p1, p2, whole;
      if (e.op === '+') { u = 0; p1 = e.x; p2 = e.y; whole = e.ans; }
      else if (e.sk === 'change') { u = 1; p1 = e.ans; p2 = e.c; whole = e.a; }
      else { u = 2; p1 = e.b; p2 = e.ans; whole = e.a; }
      var calc = { txt: e.x + (e.op === '+' ? ' + ' : ' − ') + e.y + ' = ' + e.ans, say: (e.op === '+' ? addSteps(e.x, e.y) : subSteps(e.x, e.y)).slice(0, -1).join(' ') };
      var short = e.sk === 'compare' ? e.a + ' and ' + e.b + ': how many more?' : e.op === '+' ? (e.sk === 'start' ? e.b + ' went, ' + e.c + ' left: start?' : e.x + ' and ' + e.y + ': in all?') : e.sk === 'change' ? e.a + ', now ' + e.c + ': how many went?' : e.a + ', take ' + e.b + ': left?';
      var B = { model: model, u: u, p1: model === 'compare' ? e.a : p1, p2: model === 'compare' ? e.b : p2, whole: whole, op: e.op, calc: calc, ans: e.ans, text: e.text, short: short, names: ['first', 'second'] };
      return { title: 'Story with a bar model', steps: barSketch(B) };
    },
    audit: function (q) {
      var want = { join: q.x + q.y, addto: q.x + q.y, start: q.b + q.c, take: q.a - q.b, more: q.a - q.b, compare: q.a - q.b, change: q.a - q.c }[q.sk];
      if (q.ans !== want || q.ans < 0 || q.ans > 999) return 'story key';
      if (q.sk === 'start' && q.a !== q.b + q.c) return 'start numbers';
      if (q.sk === 'change' && q.b !== q.a - q.c) return 'change numbers';
      if (q.op === '+' ? !(trades(q.x, q.y).ones || trades(q.x, q.y).tens) : !needsBreak(q.x, q.y)) return 'no trade or break';
      if (/change|start/.test(q.sk) && q.lv !== 4) return 'change/start only in gold';
      return figAudit(q);
    }
  };

  Object.keys(fam).forEach(function (k) { var b = fam[k].board; fam[k].board = function (q, R) { return tidy(b(q, R)); }; });
  // one skill = one family with the level read from the score
  function skill(id, f) {
    var F = fam[f];
    return {
      id: id,
      make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var q = F.make(lv, R); q.level = lv; return q; }, R, recent || []); },
      board: function (q, R) { return F.board(q, R); },
      audit: function (q) { return (q.fam !== f ? 'wrong family ' + q.fam : '') || (q.level !== q.lv ? 'level' : '') || F.audit(q); },
      boardAudit: boardAudit, lineMax: 1000, jumps: [100, 10, 1]
    };
  }
  window.G23AsModels = { words: words, ri: ri, pick: pick, D: D, lev: lev, fresh: fresh, fam: fam, skill: skill, boardAudit: boardAudit };
})();
