/* Shared kit for the as-algorithm Practice to 100 skills (g23/practice/as-algorithm/*.js): the column method for adding
   and subtracting within 1,000 (3.NBT.2), with four-digit numbers and two-step stories in the gold zone.
   Exposed as window.G23Alg. Like the lesson (g23/modules/as-algorithm.js), every written step is a block action: the
   little 1 above the tens is the ten traded from 10 ones, and crossing out a digit is breaking a ten or a hundred.
   It holds the question makers of every family (little1, add, align, sub, zero, est, missing, mistake, steps, apply) so
   each skill file and the mixed review make the same questions, plus the lesson's misconception tags: carry-not-added,
   carry-wrong-place, left-align, smaller-from-larger, across-zero, no-estimate, count-error (and slip, as the lesson's
   detectors use it), kind tips to the child, worked steps, pictures and whiteboards.
   Levels (score 0-39, 40-69, 70-89, 90-100): 1 the model is shown (base-ten blocks; for subtraction the breaks too);
   2 the model sits behind a button inside the figure; 3 symbols only (the column); 4 (gold) contexts and harder forms.
   After a miss, explain.fig brings the worked column and the blocks back.
   fam[x].make(lv, R) -> question; fam[x].board(q, R) -> worked example on different numbers of the same kind;
   fam[x].audit(q) -> '' or what is wrong (it re-derives the answer digit by digit, not with the kit's shortcuts).
   Our own wording: no IXL text. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function len(n) { return String(n).length; }
  function pw(p) { return Math.pow(10, p); }
  function dig(n, p) { return Math.floor(n / pw(p)) % 10; }
  function fmt(n) { return n >= 1000 ? String(n).replace(/(\d)(\d{3})$/, '$1,$2') : String(n); }
  function r100(n) { return Math.round(n / 100) * 100; }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function dialFor(n) { return n >= 1000 ? ['th', 'h', 't', 'o'] : ['h', 't', 'o']; }
  var PN = ['ones', 'tens', 'hundreds', 'thousands'], PS = ['one', 'ten', 'hundred', 'thousand'], PK = ['o', 't', 'h', 'th'];
  function pl(n, p) { return n + ' ' + (n === 1 ? PS[p] : PN[p]); }
  function Cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function opS(op) { return op === '-' ? '−' : '+'; }
  var NAMES = ['Layla', 'Omar', 'Mei', 'Yusuf', 'Amara', 'Arjun', 'Noor', 'Leo', 'Aisha', 'Kenji', 'Zara', 'Mateo', 'Fatima', 'Ivan', 'Priya', 'Sami', 'Hana', 'Diego', 'Kofi', 'Elena', 'Tariq', 'Ji-woo', 'Sofia', 'Daniel'];

  /* ---------- the column method, place by place (p = 0 ones, 1 tens, 2 hundreds, 3 thousands) ---------- */
  function addWork(a, b) {
    var n = Math.max(len(a), len(b)), c = 0, rows = [];
    for (var p = 0; p < n; p++) { var x = dig(a, p), y = dig(b, p), s = x + y + c; rows.push({ p: p, x: x, y: y, hasB: p < len(b), cin: c, s: s, w: s % 10, cout: s >= 10 ? 1 : 0 }); c = s >= 10 ? 1 : 0; }
    return { n: n, rows: rows, carries: rows.filter(function (r) { return r.cout && r.p < n - 1; }).map(function (r) { return r.p; }), topCarry: rows[n - 1].cout };
  }
  // the breaks: hist[p] = the values the top digit takes (5 → 4; 0 → 10 → 9; 6 → 16); ev = each break, pass = zeros crossed
  function subWork(a, b) {
    var n = len(a), cur = [], y = [], hist = [], ev = [], res = [], p, j, k;
    for (p = 0; p < n; p++) { cur[p] = dig(a, p); y[p] = dig(b, p); hist[p] = [cur[p]]; }
    for (p = 0; p < n; p++) {
      if (cur[p] < y[p]) {
        j = p + 1; while (cur[j] === 0) j++;
        cur[j]--; hist[j].push(cur[j]);
        for (k = j - 1; k > p; k--) { cur[k] = 9; hist[k].push(10, 9); }
        cur[p] += 10; hist[p].push(cur[p]); ev.push({ p: p, j: j, pass: j - p - 1 });
      }
      res[p] = cur[p] - y[p];
    }
    return { n: n, hist: hist, ev: ev, res: res, top: cur, y: y, pass: ev.some(function (e) { return e.pass > 0; }) };
  }
  function addKind(a, b) { var c = addWork(a, b), k = c.carries.length + (c.topCarry ? 1 : 0); return k === 0 ? 'none' : k === 1 ? 'one' : k === 2 ? 'two' : 'three'; }
  function subKind(a, b) { var w = subWork(a, b); if (!w.ev.length) return 'none'; if (w.pass) return 'zero'; var ps = w.ev.map(function (e) { return e.p; }).join(); return ps === '0' ? 'ten' : ps === '1' ? 'hundred' : ps === '0,1' ? 'both' : 'other'; }
  // the written marks for a figure: final top values above the crossed-out digits
  function subMarks(a, b) { var w = subWork(a, b), carry = {}, cross = []; w.hist.forEach(function (h, p) { if (h.length > 1) { carry[PK[p]] = String(h[h.length - 1]); cross.push(PK[p]); } }); return { carry: carry, cross: cross }; }
  function addMarks(a, b) { var c = addWork(a, b), carry = {}; c.carries.forEach(function (p) { carry[PK[p + 1]] = '1'; }); return { carry: carry }; }

  /* ---------- what a wrong answer might mean (the lesson's detective, for any number of places) ---------- */
  // o.drop: places whose carry is lost; o.jump: a place whose carry is written two places up
  function addSim(a, b, o) {
    var n = Math.max(len(a), len(b)), carry = {}, v = 0, p;
    for (p = 0; p < n; p++) {
      var s = dig(a, p) + dig(b, p) + (carry[p] || 0);
      if (p === n - 1) { v += s * pw(p); break; }
      v += (s % 10) * pw(p);
      if (s >= 10) { if (o.drop && o.drop.indexOf(p) >= 0) continue; var to = o.jump === p ? p + 2 : p + 1; carry[to] = (carry[to] || 0) + 1; }
    }
    Object.keys(carry).forEach(function (k) { if (+k >= n) v += carry[k] * pw(+k); });
    return v;
  }
  function subsets(list) { var out = []; for (var m = 1; m < 1 << list.length; m++) out.push(list.filter(function (x, i) { return m & (1 << i); })); return out; }
  function detectAdd(a, b) {
    var s = a + b, W = addWork(a, b), noC = subsets(W.carries).map(function (d) { return addSim(a, b, { drop: d }); }), wrong = W.carries.map(function (p) { return addSim(a, b, { jump: p }); });
    var lo = Math.max(a, b), sh = Math.min(a, b), la = [];
    for (var i = 1; i <= len(lo) - len(sh); i++) la.push(lo + sh * pw(i));
    return function (v) {
      if (v === s) return null;
      if (noC.indexOf(v) >= 0) return 'carry-not-added';
      if (wrong.indexOf(v) >= 0) return 'carry-wrong-place';
      if (la.indexOf(v) >= 0) return 'left-align';
      var d = Math.abs(v - s);
      if ([1, 10, 100, 1000].indexOf(d) >= 0) return 'slip';
      return d > 150 ? 'no-estimate' : 'count-error';
    };
  }
  // o.turn: a place (or 'all') done smaller-from-larger; o.keep: places broken without taking one from the next place
  function subSim(a, b, o) {
    var n = len(a), cur = [], v = 0, p, j, k;
    for (p = 0; p < n; p++) cur[p] = dig(a, p);
    for (p = 0; p < n; p++) {
      var x = cur[p], y = dig(b, p);
      if (x < y) {
        if (o.turn === 'all' || o.turn === p) { v += (y - x) * pw(p); continue; }
        if (o.keep && o.keep.indexOf(p) >= 0) { v += (x + 10 - y) * pw(p); continue; }
        j = p + 1; while (j < n && cur[j] === 0) j++;
        if (j >= n) return -1;
        cur[j]--; for (k = j - 1; k > p; k--) cur[k] = 9;
        v += (x + 10 - y) * pw(p);
      } else v += (x - y) * pw(p);
    }
    return v;
  }
  function sfl(a, b) { return subSim(a, b, { turn: 'all' }); }
  function detectSub(a, b) {
    var d = a - b, W = subWork(a, b), z = W.pass, ps = W.ev.map(function (e) { return e.p; });
    var turned = [sfl(a, b)].concat(ps.map(function (p) { return subSim(a, b, { turn: p }); })), kept = subsets(ps).map(function (k) { return subSim(a, b, { keep: k }); });
    return function (v) {
      if (v === d) return null;
      if (W.ev.length && turned.indexOf(v) >= 0) return z ? 'across-zero' : 'smaller-from-larger';
      var e = Math.abs(v - d);
      if (z && (e === 10 || e === 90 || e === 100)) return 'across-zero';
      if (kept.indexOf(v) >= 0) return 'carry-not-added';
      if ([1, 10, 100, 1000].indexOf(e) >= 0) return 'slip';
      return e > 150 ? 'no-estimate' : 'count-error';
    };
  }
  function detectOp(a, op, b) { return op === '-' ? detectSub(a, b) : detectAdd(a, b); }

  /* ---------- tips: short and kind, to the child ---------- */
  function tip(tag, a, op, b) {
    var est = op === '-' ? r100(a) - r100(b) : r100(a) + r100(b), estT = 'about ' + fmt(r100(a)) + ' ' + opS(op) + ' ' + fmt(r100(b)) + ' = ' + fmt(est);
    if (op === '-') {
      var W = subWork(a, b), e0 = W.ev[0], pl = e0 ? e0.p : 0, x = dig(a, pl), y = dig(b, pl);
      return {
        'smaller-from-larger': e0 ? 'In the ' + PN[pl] + ', ' + x + ' − ' + y + ' can’t be turned round to ' + y + ' − ' + x + '. Break one from the next place: ' + x + ' becomes ' + (x + 10) + '.' : 'Take the bottom digit from the top digit in each place.',
        'across-zero': 'There is a zero in the way. Break one from the next place that has some, then break again: the 0 becomes 10, then 9.',
        'carry-not-added': 'When you break a ' + (e0 ? PS[pl + 1] : 'ten') + ', that place has one less. Cross out its digit and write one less before you take away.',
        'no-estimate': 'Estimate first: ' + estT + '. Your answer should be close to that.',
        'slip': 'So close! Check each column again, starting with the ones.',
        'count-error': 'Work one column at a time, starting with the ones. If the top digit is too small, break one from the next place.'
      }[tag] || '';
    }
    var A = addWork(a, b), c0 = A.carries[0], sh = Math.min(a, b), lo = Math.max(a, b);
    return {
      'carry-not-added': 'The little 1 is a real ' + (c0 != null ? PS[c0 + 1] : 'ten') + '. Add it in with the other digits of that column.',
      'carry-wrong-place': '10 ones make 1 ten, so that little 1 goes above the tens. A little 1 always goes above the next place to the left.',
      'left-align': 'Line up the ones under the ones. The last digit of ' + sh + ' goes under the last digit of ' + lo + '.',
      'no-estimate': 'Estimate first: ' + estT + '. Your answer should be close to that.',
      'slip': 'So close! Check each column again, starting with the ones.',
      'count-error': 'Work one column at a time, starting with the ones. If a column makes 10 or more, write the little 1 above the next place.'
    }[tag] || '';
  }

  /* ---------- worked steps (text) ---------- */
  function addSteps(a, b) {
    var W = addWork(a, b), out = [];
    W.rows.forEach(function (r) {
      if (!r.hasB && !r.cin && r.p > 0) return; // a digit copied down: the last line shows it
      var parts = (r.cin ? ['1'] : []).concat([String(r.x)], r.hasB ? [String(r.y)] : []), top = r.p === W.n - 1;
      var sum = parts.length > 1 ? parts.join(' + ') + ' = ' + r.s : String(r.s);
      if (r.cout && !top) out.push(Cap(PN[r.p]) + ': ' + sum + '. Write ' + r.w + ' and a little 1 above the ' + PN[r.p + 1] + '.');
      else if (r.cout) out.push(Cap(PN[r.p]) + ': ' + sum + '. Write ' + r.s + ' (1 ' + PS[r.p + 1] + ' and ' + r.w + ' ' + PN[r.p] + ').');
      else out.push(Cap(PN[r.p]) + ': ' + sum + '. Write ' + r.s + '.');
    });
    out.push('So ' + fmt(a) + ' + ' + fmt(b) + ' = ' + fmt(a + b) + '.');
    return out;
  }
  function subSteps(a, b) {
    var W = subWork(a, b), out = [];
    for (var p = 0; p < W.n; p++) {
      var e = W.ev.filter(function (x) { return x.p === p; })[0], h = W.hist[p], before = e ? h[h.length - 2] : h[h.length - 1], y = W.y[p];
      if (p >= len(b) && !e && W.res[p] === dig(a, p)) { if (p < W.n - 1 || W.res[p]) out.push(Cap(PN[p]) + ': ' + W.res[p] + '. Write ' + W.res[p] + '.'); continue; }
      var now = h.length > 1 && !e ? 'now ' + h[h.length - 1] + '. ' : '';
      if (e) {
        var how = e.pass ? 'There ' + (e.pass === 1 ? 'are no ' + PN[p + 1] : 'are no ' + PN[p + 1] + ' or ' + PN[p + 2]) + ', so break a ' + PS[e.j] + ' first, then break again' : 'Break a ' + PS[p + 1];
        out.push(Cap(PN[p]) + ': ' + (h.length > 2 ? 'now ' + before + '. ' : '') + before + ' is less than ' + y + '. ' + how + ': ' + W.top[p] + ' − ' + y + ' = ' + W.res[p] + '.');
      } else if (p === W.n - 1 && !W.res[p]) out.push(Cap(PN[p]) + ': ' + now + h[h.length - 1] + ' − ' + y + ' = 0, so write nothing there.');
      else out.push(Cap(PN[p]) + ': ' + now + h[h.length - 1] + ' − ' + y + ' = ' + W.res[p] + '.');
    }
    out.push('So ' + fmt(a) + ' − ' + fmt(b) + ' = ' + fmt(a - b) + '.');
    return out;
  }
  function opSteps(a, op, b) { return op === '-' ? subSteps(a, b) : addSteps(a, b); }

  /* ---------- pictures: the column (HTML) and still base-ten blocks ---------- */
  function narrow() { return typeof window !== 'undefined' && (window.innerWidth < 520 || window.innerHeight < 700); }
  // o: { ans, ansBad, carry: { t: '1' }, cross: ['t'], boxA / boxB / boxAns: place, shift: k (bottom number moved k places left), hi, small }
  function colHtml(a, b, op, o) {
    o = o || {};
    var sh = o.shift || 0, ansS = o.ans != null ? String(o.ans) : '', n = Math.max(len(a), len(b) + sh, ansS.length), P = ['th', 'h', 't', 'o'].slice(4 - n);
    var cell = o.small ? 25 : narrow() ? 30 : 44, fs = o.small ? 21 : narrow() ? 24 : 36, NAMESH = { th: 'Th', h: 'H', t: 'T', o: 'O' };
    function digs(x, s) { var str = String(x), out = {}; P.forEach(function (p, i) { var k = i - (n - s - str.length); out[p] = k >= 0 && k < str.length ? str[k] : ''; }); return out; }
    var A = digs(a, 0), B = digs(b, sh), Rr = ansS ? digs(ansS, 0) : {};
    function c(txt, p, extra) { return '<span style="text-align:center;' + (o.hi === p ? 'background:#FCEFD3;border-radius:6px;' : '') + (extra || '') + '">' + txt + '</span>'; }
    var head = c('', null) + P.map(function (p) { return c(NAMESH[p], p, 'font-size:' + Math.round(fs * 0.42) + 'px;color:var(--muted)'); }).join('');
    var carry = c('', null) + P.map(function (p) { return c((o.carry && o.carry[p]) || '&nbsp;', p, 'font-size:' + Math.round(fs * 0.55) + 'px;color:var(--red);line-height:1.1'); }).join('');
    var top = c('', null) + P.map(function (p) { return c(o.boxA === p ? '▢' : A[p], p, o.cross && o.cross.indexOf(p) >= 0 ? 'text-decoration:line-through;text-decoration-color:var(--red);color:var(--muted)' : ''); }).join('');
    var bot = c(opS(op), null) + P.map(function (p) { return c(o.boxB === p ? '▢' : B[p], p); }).join('');
    var line = '<span style="grid-column:1/-1;border-top:' + (o.small ? 3 : 4) + 'px solid var(--ink);height:0"></span>';
    var res = c('', null) + P.map(function (p) { return c(o.boxAns === p ? '▢' : (Rr[p] || '&nbsp;'), p, 'color:' + (o.ansBad ? 'var(--red)' : 'var(--green)')); }).join('');
    return '<div role="img" aria-label="' + a + ' ' + (op === '-' ? 'minus' : 'plus') + ' ' + b + ' written in columns" style="display:flex;justify-content:center"><div style="display:inline-grid;grid-template-columns:' + Math.round(cell * 0.7) + 'px repeat(' + n + ',' + cell + 'px);font-size:' + fs + 'px;font-weight:900;line-height:1.12;' + (o.small ? '' : 'background:var(--paper);border:2px solid var(--line);border-radius:14px;padding:4px 14px 6px') + '">' + (o.small ? '' : head) + carry + top + bot + line + res + '</div></div>';
  }
  function el(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; }
  function blocksNode(h, t, o, cap) {
    var box = document.createElement('div'); box.style.cssText = 'display:grid;gap:4px;justify-items:center;width:100%';
    if (cap) { var p = document.createElement('p'); p.style.cssText = 'margin:0;font-weight:800;color:var(--muted);font-size:' + (narrow() ? 13 : 15) + 'px;text-align:center'; p.textContent = cap; box.appendChild(p); }
    if (narrow()) { box.style.width = 'auto'; box.style.maxWidth = '190px'; box.appendChild(miniBlocks(h, t, o)); return box; }
    if (typeof G23BT === 'function') {
      var n = G23BT({ skin: 'blocks', still: true, readout: 'hidden', h: h, t: t, o: o }).node, small = narrow() || window.innerHeight < 800;
      n.style.setProperty('--c', narrow() ? '3.4px' : small ? '4px' : '5px'); n.style.width = '100%'; n.style.maxWidth = '440px'; n.style.padding = '6px';
      box.appendChild(n);
    }
    return box;
  }
  // on a phone: the same blocks drawn small in one strip (hundreds 3 to a row, tens as sticks, ones 5 to a row)
  function miniBlocks(h, t, o) {
    var NS = 'http://www.w3.org/2000/svg', parts = [], x = 0, i, H = Math.ceil(h / 3), lab = [];
    function r(x, y, w, hh, fill, st) { parts.push('<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + hh + '" fill="' + fill + '" stroke="' + st + '" stroke-width="1"/>'); }
    var top = 18, hw = Math.max(1, Math.min(h, 3)) * 17;
    for (i = 0; i < h; i++) r(x + (i % 3) * 17, top + Math.floor(i / 3) * 17, 15, 15, '#E8A33D', '#9A5B00');
    if (h) { lab.push([x + hw / 2, 'H']); x += hw + 16; } // no hundreds: no empty H column with its letter floating over nothing
    var tw = Math.max(1, t) * 7;
    for (i = 0; i < t; i++) r(x + i * 7, top, 5, 49, '#2E9E5B', '#1D6B3E');
    lab.push([x + tw / 2, 'T']); x += tw + 16;
    var ow = Math.max(1, Math.min(o, 5)) * 9;
    for (i = 0; i < o; i++) r(x + (i % 5) * 9, top + Math.floor(i / 5) * 9, 7, 7, '#3B82C4', '#1D4E80');
    lab.push([x + ow / 2, 'O']); x += ow;
    var ht = Math.max(top + 49, top + H * 17, top + Math.ceil(o / 5) * 9) + 2;
    lab.forEach(function (l) { parts.push('<text x="' + l[0] + '" y="12" text-anchor="middle" font-size="12" font-weight="800" fill="#56606E">' + l[1] + '</text>'); });
    var d = document.createElement('div'); d.innerHTML = '<svg xmlns="' + NS + '" role="img" aria-label="base-ten blocks: ' + h + ' hundreds, ' + t + ' tens and ' + o + ' ones" viewBox="-2 0 ' + (x + 4) + ' ' + ht + '" width="' + (x + 4) + '" height="' + ht + '" style="max-width:180px;height:auto;background:var(--paper);border:2px solid var(--line);border-radius:10px;padding:4px">' + parts.join('') + '</svg>';
    return d.firstElementChild;
  }
  // on a phone the column and the blocks sit side by side so the card does not scroll
  function stack(nodes) { var d = document.createElement('div'); d.style.cssText = narrow() ? 'display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;width:100%' : 'display:grid;gap:8px;justify-items:center;width:100%'; nodes.forEach(function (x) { if (x) d.appendChild(x); }); return d; }
  // the model for a sum or difference: addition shows both numbers as one pile of blocks; subtraction shows the breaks
  // written in the column and the top number's blocks after breaking
  function modelNodes(a, op, b, cap) {
    if (a >= 1000 || op !== '-' && a + b >= 1000) return [el(colHtml(a, b, op, op === '-' ? subMarks(a, b) : {}))];
    if (op === '-') { var W = subWork(a, b), t = W.top; return [el(colHtml(a, b, op, subMarks(a, b))), blocksNode(t[2] || 0, t[1] || 0, t[0], cap || (W.ev.length ? 'The breaks are done: ' + pl(t[2] || 0, 2) + ', ' + pl(t[1] || 0, 1) + ' and ' + pl(t[0], 0) : a + ' in blocks'))]; }
    return [el(colHtml(a, b, op)), blocksNode(dig(a, 2) + dig(b, 2), dig(a, 1) + dig(b, 1), dig(a, 0) + dig(b, 0), cap || 'Both numbers in blocks: trade 10 for 1')];
  }
  // level 1: shown; level 2: the plain figure and a button that swaps in the model; 3 and 4: plain or nothing
  function revealNode(plain, model, label) {
    var box = document.createElement('div'), b = document.createElement('button');
    box.className = 'alg-reveal'; box.style.cssText = 'display:grid;gap:8px;justify-items:center;width:100%';
    b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = label;
    if (plain) box.appendChild(plain());
    b.onclick = function () { box.innerHTML = ''; box.appendChild(stack(model())); };
    box.appendChild(b); return box;
  }
  function figModel(lv, plain, model, label) {
    if (lv === 1) return { model: 'shown', node: function () { return stack(model()); } };
    if (lv === 2) return { model: 'reveal', reveal: true, node: function () { return revealNode(plain, model, label); } };
    return plain ? { model: null, node: function () { return plain(); } } : null;
  }
  function opFig(lv, a, op, b) {
    return figModel(lv, function () { return el(colHtml(a, b, op)); }, function () { return modelNodes(a, op, b); }, op === '-' ? '🧱 Show me the breaks' : '🧱 Show me with blocks');
  }
  // after a miss: the worked column and, for numbers within 1,000, the blocks
  function explainFig(a, op, b) {
    return { node: function () {
      var marks = op === '-' ? subMarks(a, b) : addMarks(a, b), r = op === '-' ? a - b : a + b, nodes = [el(colHtml(a, b, op, Object.assign({ ans: r }, marks)))];
      if (a < 1000 && (op === '-' || a + b < 1000)) { var m = modelNodes(a, op, b); nodes.push(m[1]); }
      return stack(nodes);
    } };
  }
  function figAudit(q) {
    var m = q.fig ? q.fig.model : null;
    if (q.lv === 1 && m !== 'shown') return 'level 1 should show the model';
    if (q.lv === 2 && !(m === 'reveal' && q.fig.reveal)) return 'level 2 should hide the model behind a button';
    if (q.lv >= 3 && m) return 'level ' + q.lv + ' should have no model';
    if (!q.explain || !q.explain.fig) return 'no model after a miss';
    return '';
  }

  /* ---------- question plumbing ---------- */
  function dialQ(q, a, op, b, o) {
    o = o || {};
    q.a = a; q.b = b; q.op = op; q.ans = op === '-' ? a - b : a + b;
    q.places = dialFor(q.ans); q.tools = [];
    var det = detectOp(a, op, b);
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { return det(v); };
    q.tip = function (tag) { return tip(tag, a, op, b) || tip('count-error', a, op, b); };
    q.explain = { steps: opSteps(a, op, b), fig: explainFig(a, op, b) };
    if (!o.noEq) q.eq = [fmt(a), opS(op), fmt(b), '=', '?'];
    return q;
  }
  function choiceQ(q, opts, R, keep) {
    opts = keep ? opts : shuffle(opts, R); q.input = 'choice'; q.choices = opts.map(function (o) { return String(o.t); }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true); q.opts = opts; q.tools = [];
    if (opts.some(function (o) { return o.html; })) q.choicesHtml = opts.map(function (o) { return o.html || o.t; });
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag || 'count-error' : null; };
    return q;
  }

  /* ---------- numbers ---------- */
  // a + b with a given number of trades (places 0 ones, 1 tens; 'big' = also a trade in the hundreds, total 1,000 or more)
  function addPair(kind, R) {
    for (var g = 0; g < 400; g++) {
      var a = ri(112, 899, R), b = ri(112, 899, R);
      if (kind !== 'big' && a + b > 999) continue;
      var W = addWork(a, b), cs = W.carries.join() + (W.topCarry ? '|top' : '');
      if (kind === 'one' && (cs === '0' || cs === '1')) return { a: a, b: b };
      if (kind === 'ones' && cs === '0') return { a: a, b: b };
      if (kind === 'two' && cs === '0,1') return { a: a, b: b };
      if (kind === 'big' && W.topCarry && W.carries.length >= 1) return { a: a, b: b };
    }
    return { one: { a: 356, b: 237 }, ones: { a: 356, b: 237 }, two: { a: 457, b: 268 }, big: { a: 586, b: 479 } }[kind];
  }
  // a − b by the breaks it needs: 'ten', 'hundred', 'one' (either), 'both', 'zero' (across a zero), 'small' (answer under 100)
  function subPair(kind, R, form) {
    for (var g = 0; g < 600; g++) {
      var a, b;
      if (kind === 'zero') {
        var f = form || pick(['h0o', 'h00'], R), h = ri(2, 9, R);
        if (f === 'h00') { a = h * 100; b = ri(101, a - 11, R); }
        else if (f === 'h0o') { a = h * 100 + ri(1, 8, R); b = ri(1, h - 1, R) * 100 + ri(1, 9, R) * 10 + ri(a % 10 + 1, 9, R); }
        else if (f === 'small') { a = h * 100 + (R() < 0.5 ? ri(1, 8, R) : 0); b = ri(12, 98, R); }
        else { a = ri(2, 9, R) * 1000 + (R() < 0.5 ? ri(1, 8, R) : 0); b = ri(112, 989, R) + (R() < 0.4 ? ri(1, 2, R) * 1000 : 0); if (b >= a) continue; }
        if (b < 10 || b >= a || subKind(a, b) !== 'zero') continue;
        if (f !== 'small' && f !== 'th' && b < 100) continue;
        return { a: a, b: b };
      }
      a = ri(211, 989, R); b = ri(102, a - 1, R);
      if (dig(a, 1) === 0 || dig(a, 0) === 0 && kind !== 'hundred') continue;
      var k = subKind(a, b), d = a - b;
      if (kind === 'small' ? k === 'both' && d < 100 && d >= 10 : d >= 100 && (kind === 'one' ? k === 'ten' || k === 'hundred' : k === kind)) return { a: a, b: b };
    }
    return { ten: { a: 563, b: 128 }, hundred: { a: 527, b: 184 }, one: { a: 563, b: 128 }, both: { a: 523, b: 178 }, zero: { a: 506, b: 229 }, small: { a: 523, b: 478 } }[kind];
  }

  /* ---------- stories (Riyadh, AISR and the wider world) ---------- */
  var ADD_ST = [
    function (a, b) { return 'On the Riyadh Metro, ' + a + ' people got on at one station and ' + b + ' at the next. How many people got on in all?'; },
    function (a, b) { return 'A family drove ' + a + ' km on the first day of a trip to Jeddah and ' + b + ' km on the second day. How far did they drive?'; },
    function (a, b) { return 'The AISR library has ' + a + ' English books and ' + b + ' Arabic books for Grade 3. How many books is that?'; },
    function (a, b) { return 'A date farm in Al-Qassim packed ' + a + ' boxes in the morning and ' + b + ' boxes in the afternoon. How many boxes did it pack?'; },
    function (a, b, n) { return n + ' scored ' + a + ' points in a maths game, then ' + b + ' more. What is ' + n + '’s total?'; }
  ];
  var SUB_ST = [
    function (a, b) { return 'A Riyadh Metro train had ' + a + ' people on it. At the next station ' + b + ' got off. How many people are still on the train?'; },
    function (a, b) { return 'A bakery in Mexico City baked ' + a + ' rolls and sold ' + b + '. How many rolls are left?'; },
    function (a, b) { return 'A plane from Riyadh to Nairobi has ' + a + ' seats. ' + b + ' seats are full. How many seats are empty?'; },
    function (a, b) { return 'It is ' + a + ' km from Riyadh to the coast. A family has driven ' + b + ' km. How far is left to drive?'; },
    function (a, b) { return 'The AISR library has ' + a + ' books and a class library has ' + b + '. How many more books does the AISR library have?'; }
  ];

  /* ---------- whiteboard: the column (left) and the blocks (right), 600 x 340 ---------- */
  var ROWS = { head: 34, l2: 64, l1: 98, top: 140, bot: 190, line: 206, ans: 252 };
  var RED = 'fill:#C0392B;font-size:30px', RED2 = 'fill:#C0392B;font-size:26px';
  function Tx(x, y, txt, cls, anchor, style) { var s = { t: 'text', x: x, y: y, 'text-anchor': anchor || 'middle', cls: cls == null ? 'big' : cls, txt: String(txt) }; if (style) s.style = style; return s; }
  function rect(x, y, w, h, cls, style) { var s = { t: 'rect', x: x, y: y, width: w, height: h, rx: 8, cls: cls || '' }; if (style) s.style = style; return s; }
  // a column at the board: XS = x of each place from the left; cfg.shift moves the bottom number left (the lining-up mistake)
  function painter(a, b, op, cfg) {
    var n = cfg.n, R = cfg.rows || ROWS, sh = cfg.shift || 0, lvl = {}, LV = [R.top, R.l1, R.l2];
    function X(p) { return cfg.XS[n - 1 - p]; }
    var P = {
      X: X, n: n,
      base: function () {
        var ink = [];
        if (!cfg.noHead) for (var p = 0; p < n; p++) ink.push(Tx(X(p), R.head, ['O', 'T', 'H', 'Th'][p], 'lab'));
        for (p = 0; p < len(a); p++) ink.push(Tx(X(p), R.top, dig(a, p)));
        for (p = 0; p < len(b); p++) ink.push(Tx(X(p + sh), R.bot, dig(b, p)));
        ink.push(Tx(cfg.sx, R.bot, opS(op)), { t: 'line', x1: cfg.sx - 22, y1: R.line, x2: X(0) + 30, y2: R.line });
        return ink;
      },
      rewrite: function (p, v) {
        var l = lvl[p] || 0, w = l ? 16 : 18, h = l ? 24 : 34;
        lvl[p] = l + 1;
        return [{ t: 'line', x1: X(p) - w, y1: LV[l] + 4, x2: X(p) + w, y2: LV[l] - h, cls: 'cross' }, Tx(X(p), LV[l + 1], v, '', 'middle', l ? RED2 : RED)];
      },
      carry: function (p) { return Tx(X(p), R.l1, '1', '', 'middle', RED); },
      ans: function (p, d, cls) { return Tx(X(p), R.ans, d, cls || 'big good'); },
      ansAll: function (s, cls) { var out = []; for (var p = 0; p < len(s); p++) out.push(P.ans(p, dig(s, p), cls)); return out; },
      ring: function (k) { var m = Math.max(k || n, 1); return rect(X(m - 1) - 32, R.ans - 42, X(0) - X(m - 1) + 64, 54, 'ring'); }
    };
    return P;
  }
  function xsFor(n, right, gap) { gap = gap || 60; var xs = []; for (var i = 0; i < n; i++) xs.push(right - (n - 1 - i) * gap); return xs; }

  // base-ten blocks at the board: hundreds as squares (top row), tens as sticks, ones as dots (two rows of 10)
  function blockPad(x0) {
    x0 = x0 || 306;
    var B = { sq: [], st: [], dt: [] };
    function sqP(k) { return { x: x0 + k * 30, y: 44 }; }
    function stP(k) { return { x: x0 + 4 + k * 14, y: 84 }; }
    function dtP(k) { return { x: x0 + 6 + (k % 10) * 27, y: 156 + Math.floor(k / 10) * 25 }; }
    B.add = function (kind, nw) {
      var arr = B[kind], k = arr.length; arr.push(true);
      if (kind === 'sq') { var p = sqP(k); return { t: 'rect', x: p.x, y: p.y, width: 24, height: 24, rx: 2, cls: '', style: 'stroke:' + (nw ? '#E08A1E' : '#2F6FB5') + ';stroke-width:3' }; }
      if (kind === 'st') { p = stP(k); var s = { t: 'line', x1: p.x, y1: p.y, x2: p.x, y2: p.y + 46, cls: 'ten', style: 'stroke-width:7' + (nw ? ';stroke:#E08A1E' : '') }; return s; }
      p = dtP(k); return { t: 'circle', cx: p.x, cy: p.y, r: 8, cls: 'one' + (nw ? ' new' : '') };
    };
    B.cross = function (kind) {
      var arr = B[kind], k; for (k = arr.length - 1; k >= 0 && !arr[k]; k--);
      if (k < 0) return null; arr[k] = false;
      if (kind === 'sq') { var p = sqP(k); return { t: 'line', x1: p.x - 3, y1: p.y + 27, x2: p.x + 27, y2: p.y - 3, cls: 'cross' }; }
      if (kind === 'st') { p = stP(k); return { t: 'line', x1: p.x - 7, y1: p.y + 40, x2: p.x + 7, y2: p.y + 6, cls: 'cross' }; }
      p = dtP(k); return { t: 'line', x1: p.x - 10, y1: p.y + 10, x2: p.x + 10, y2: p.y - 10, cls: 'cross' };
    };
    B.alive = function (kind) { return B[kind].filter(Boolean).length; };
    return B;
  }
  var KIND = ['dt', 'st', 'sq'];
  function note(i, t) { return Tx(306, 236 + 28 * i, t, 'small', 'start'); }

  // a worked sum or difference in columns, with the blocks beside it for numbers within 1,000
  function colBoard(a, op, b, o) {
    o = o || {};
    var r = op === '-' ? a - b : a + b, big = a >= 1000 || r >= 1000, n = Math.max(len(a), len(b), len(r));
    var C = painter(a, b, op, big ? { n: n, XS: xsFor(n, 420, 66), sx: 420 - n * 66 } : { n: Math.max(n, 3), XS: xsFor(Math.max(n, 3), 220), sx: 46 });
    var B = big ? null : blockPad(), steps = [], notes = 0, ink, p;
    ink = C.base();
    if (B) {
      if (op === '-') { for (p = 0; p < 3; p++) for (var k = 0; k < dig(a, p); k++) ink.push(B.add(KIND[p])); }
      else for (p = 0; p < 3; p++) for (k = 0; k < dig(a, p) + dig(b, p); k++) ink.push(B.add(KIND[p]));
    }
    var est = op === '-' ? r100(a) - r100(b) : r100(a) + r100(b);
    steps.push({ say: o.intro || 'Let’s work out ' + fmt(a) + ' ' + opS(op) + ' ' + fmt(b) + ' in columns: ones under ones, tens under tens.' + (B ? (op === '-' ? ' The blocks show ' + a + '.' : ' The blocks show both numbers.') : ''), ink: ink });
    if (op !== '-') {
      var W = addWork(a, b);
      W.rows.forEach(function (rw) {
        var ink2 = [], top = rw.p === W.n - 1, parts = (rw.cin ? ['1'] : []).concat([String(rw.x)], rw.hasB ? [String(rw.y)] : []), sum = parts.length > 1 ? parts.join(' + ') + ' = ' + rw.s : String(rw.s), say;
        if (rw.cout && !top) {
          if (B && rw.p < 2) { for (var j = 0; j < 10; j++) ink2.push(B.cross(KIND[rw.p])); ink2.push(B.add(KIND[rw.p + 1], true)); if (notes < 2) ink2.push(note(notes++, '10 ' + PN[rw.p] + ' → 1 ' + PS[rw.p + 1])); }
          ink2.push(C.carry(rw.p + 1), C.ans(rw.p, rw.w));
          say = Cap(PN[rw.p]) + ': ' + sum + '. ' + (B ? 'Trade 10 ' + PN[rw.p] + ' for a ' + PS[rw.p + 1] + '. ' : '') + 'Write ' + rw.w + ' and a little 1 above the ' + PN[rw.p + 1] + '.';
        } else if (top && rw.cout) { ink2.push(C.ans(rw.p, rw.w), C.ans(rw.p + 1, 1)); say = Cap(PN[rw.p]) + ': ' + sum + '. That is 1 ' + PS[rw.p + 1] + ' and ' + rw.w + ' ' + PN[rw.p] + ': write ' + rw.s + '.'; }
        else { ink2.push(C.ans(rw.p, rw.w)); say = Cap(PN[rw.p]) + ': ' + sum + '. Write ' + rw.s + '.'; }
        steps.push({ say: say, ink: ink2 });
      });
    } else {
      var S = subWork(a, b), lv = {};
      for (p = 0; p < S.n; p++) {
        var e = S.ev.filter(function (x) { return x.p === p; })[0], ink3 = [], say3 = '', y = S.y[p];
        if (e) {
          var cur = S.hist[p][S.hist[p].length - 2];
          if (e.pass) { // break across the zeros first, in its own step
            var zi = [], zs = 'Not enough ' + PN[p] + ', and there ' + (e.pass === 1 ? 'are no ' + PN[p + 1] : 'are no ' + PN[p + 1] + ' or ' + PN[p + 2]) + '. Break a ' + PS[e.j] + ': ';
            zi = zi.concat(C.rewrite(e.j, S.hist[e.j][1]));
            if (B && e.j === 2) { zi.push(B.cross('sq')); for (k = 0; k < 10; k++) zi.push(B.add('st', true)); zi.push(note(notes++, '1 hundred → 10 tens')); }
            for (var q = e.j - 1; q > p; q--) { zi = zi.concat(C.rewrite(q, 10)); }
            zs += 'the ' + dig(a, e.j) + ' becomes ' + S.hist[e.j][1] + ', and the 0 ' + PN[e.j - 1] + ' become 10.';
            if (e.pass > 1) { for (q = e.j - 1; q > p + 1; q--) zi = zi.concat(C.rewrite(q, 9)); zs += ' Then break a ' + PS[e.j - 1] + ': 10 ' + PN[e.j - 1] + ' become 9, and the 0 ' + PN[e.j - 2] + ' become 10.'; }
            steps.push({ say: zs, ink: zi });
            ink3 = ink3.concat(C.rewrite(p + 1, 9), C.rewrite(p, cur + 10));
            if (B && p === 0) { ink3.push(B.cross('st')); for (k = 0; k < 10; k++) ink3.push(B.add('dt', true)); if (notes < 2) ink3.push(note(notes++, '1 ten → 10 ones')); }
            say3 = 'Now break a ' + PS[p + 1] + ': 10 ' + PN[p + 1] + ' become 9, and ' + pl(cur, p) + ' become ' + (cur + 10) + '. ';
          } else {
            var from = S.hist[p + 1][(lv[p + 1] || 0)];
            ink3 = ink3.concat(C.rewrite(p + 1, from - 1), C.rewrite(p, cur + 10));
            lv[p + 1] = (lv[p + 1] || 0) + 1;
            if (B && p < 2) { ink3.push(B.cross(KIND[p + 1])); for (k = 0; k < 10; k++) ink3.push(B.add(KIND[p], true)); if (notes < 2) ink3.push(note(notes++, '1 ' + PS[p + 1] + ' → 10 ' + PN[p])); }
            say3 = Cap(PN[p]) + ': ' + cur + ' − ' + y + '? Not enough. Break a ' + PS[p + 1] + ': ' + from + ' becomes ' + (from - 1) + ', and ' + cur + ' becomes ' + (cur + 10) + '. ';
          }
          say3 += (cur + 10) + ' − ' + y + ' = ' + S.res[p] + '.';
        } else if (p >= len(b) && S.res[p] === S.top[p]) {
          say3 = Cap(PN[p]) + ': nothing to take away. Write ' + S.res[p] + '.';
        } else say3 = Cap(PN[p]) + ': ' + S.top[p] + ' − ' + y + ' = ' + S.res[p] + '.';
        if (B && p < 3) for (k = 0; k < y; k++) ink3.push(B.cross(KIND[p]));
        var last = p === S.n - 1;
        if (!(last && S.res[p] === 0)) ink3.push(C.ans(p, S.res[p])); else say3 = Cap(PN[p]) + ': ' + S.top[p] + ' − ' + y + ' = 0, so write nothing there.';
        steps.push({ say: say3, ink: ink3.filter(Boolean) });
      }
    }
    var fin = [C.ring(len(r)), Tx(300, 324, fmt(a) + ' ' + opS(op) + ' ' + fmt(b) + ' = ' + fmt(r), 'big good')];
    var check = o.outro || (op === '-' ? 'Check: ' + fmt(r) + ' + ' + fmt(b) + ' = ' + fmt(a) + '.' : 'Check: about ' + fmt(r100(a)) + ' + ' + fmt(r100(b)) + ' = ' + fmt(est) + ', and ' + fmt(r) + ' is close.');
    steps.push({ say: 'So ' + fmt(a) + ' ' + opS(op) + ' ' + fmt(b) + ' = ' + fmt(r) + '. ' + check, ink: fin });
    // keep it to six steps: fold the step before the last into the last one
    while (steps.length > 6) { var hs = steps.splice(steps.length - 2, 1)[0]; steps[steps.length - 1] = { say: hs.say + ' ' + steps[steps.length - 1].say, ink: hs.ink.concat(steps[steps.length - 1].ink) }; }
    return { title: o.title || (op === '-' ? 'Subtracting in columns' : 'Adding in columns'), steps: steps };
  }

  // every shape on the board: points inside 600 x 340, text roughly inside its width
  function boardAudit(B) {
    var bad = '';
    if (!B || !B.steps) return 'no board';
    B.steps.forEach(function (s, si) {
      if (!s.ink || !s.say) bad = 'step ' + si + ' empty';
      if (/—/.test(s.say)) bad = 'em dash in step ' + (si + 1);
      s.ink.forEach(function (sh) {
        if (!sh) { bad = 'empty shape in step ' + (si + 1); return; }
        var xs = [sh.x, sh.x1, sh.x2, sh.cx].filter(function (v) { return v != null; }), ys = [sh.y, sh.y1, sh.y2, sh.cy].filter(function (v) { return v != null; });
        if (sh.t === 'rect') { xs.push(sh.x + sh.width); ys.push(sh.y + sh.height); }
        if (sh.t === 'circle') { xs.push(sh.cx - sh.r, sh.cx + sh.r); ys.push(sh.cy - sh.r, sh.cy + sh.r); }
        if (xs.some(function (v) { return !(v >= 0 && v <= 600); }) || ys.some(function (v) { return !(v >= 0 && v <= 340); })) bad = 'shape off the board in step ' + (si + 1);
        if (sh.t === 'path') { var nums = sh.d.match(/-?[\d.]+/g).map(Number); for (var i = 0; i + 1 < nums.length; i += 2) if (nums[i] < 0 || nums[i] > 600 || nums[i + 1] < 0 || nums[i + 1] > 340) bad = 'path off the board in step ' + (si + 1); }
        if (sh.t === 'text') {
          var st = sh.style && /font-size:(\d+)/.exec(sh.style), fs = st ? +st[1] : /big/.test(sh.cls) ? 46 : /lab/.test(sh.cls) ? 28 : /small/.test(sh.cls) ? 22 : /tick/.test(sh.cls) ? 20 : 30;
          var wd = String(sh.txt).length * fs * 0.47, l = sh['text-anchor'] === 'start' ? sh.x : sh['text-anchor'] === 'end' ? sh.x - wd : sh.x - wd / 2;
          if (l < 2 || l + wd > 598 || sh.y - fs * 0.75 < 0 || sh.y > 338) bad = 'text "' + sh.txt + '" runs off the board';
        }
      });
    });
    if (B.steps.length < 3 || B.steps.length > 6) bad = bad || 'board has ' + B.steps.length + ' steps';
    return bad;
  }

  /* ======================= the families ======================= */
  var fam = {};
  function other(gen, q, R) { for (var g = 0; g < 60; g++) { var p = gen(R); if (p.a !== q.a || p.b !== q.b) return p; } return gen(R); }

  /* --- little1: what the little 1 is and where it goes --- */
  fam.little1 = {
    make: function (lv, R) {
      var q = { fam: 'little1', lv: lv, claim: 'add' }, p, a, b, W, opts;
      if (lv === 1) {
        p = addPair('ones', R); a = p.a; b = p.b; W = addWork(a, b);
        var s0 = W.rows[0].s;
        q.kind = 'where-ones'; q.key = 'l1:' + a + '+' + b;
        q.text = a + ' + ' + b + ': the ones make ' + dig(a, 0) + ' + ' + dig(b, 0) + ' = ' + s0 + '. We write ' + (s0 % 10) + '. Where does the little 1 go?';
        opts = [{ t: 'Above the tens', ok: true }, { t: 'Above the hundreds', tag: 'carry-wrong-place' }, { t: 'In the ones, next to the ' + (s0 % 10), tag: 'carry-wrong-place' }];
        q.fig = figModel(1, null, function () { return [el(colHtml(a, b, '+', { hi: 'o', ans: String(s0 % 10) })), blocksNode(dig(a, 2) + dig(b, 2), dig(a, 1) + dig(b, 1), s0, s0 + ' ones: 10 of them make a new ten')]; });
      } else if (lv === 2) {
        p = addPair('two', R); a = p.a; b = p.b; W = addWork(a, b);
        var t = W.rows[1];
        q.kind = 'write-tens'; q.key = 'l2:' + a + '+' + b;
        q.text = 'Now the tens: 1 + ' + t.x + ' + ' + t.y + ' = ' + t.s + ' tens. What do we write?';
        opts = [{ t: t.w + ' in the tens, and a little 1 above the hundreds', ok: true }, { t: t.s + ' in the tens', tag: 'carry-wrong-place' }, { t: t.w + ' in the tens, and forget the 1', tag: 'carry-not-added' }];
        if (t.w !== (t.s - 1) % 10) opts.push({ t: ((t.s - 1) % 10) + ' in the tens: the little 1 does not count', tag: 'carry-not-added' });
        var mk = { carry: { t: '1' }, ans: String(W.rows[0].w), hi: 't' };
        q.fig = figModel(2, function () { return el(colHtml(a, b, '+', mk)); }, function () { return [el(colHtml(a, b, '+', mk)), blocksNode(dig(a, 2) + dig(b, 2), t.s, W.rows[0].w, t.s + ' tens: 10 of them make a new hundred')]; }, '🧱 Show me with blocks');
      } else if (lv === 3) {
        p = addPair('two', R); a = p.a; b = p.b; W = addWork(a, b);
        if (R() < 0.5) {
          var place = R() < 0.5 ? 1 : 2;
          q.kind = 'worth'; q.key = 'l3w' + place + ':' + a + '+' + b;
          q.text = 'In ' + a + ' + ' + b + ', what is the little 1 above the ' + PN[place] + ' worth?';
          opts = [{ t: String(pw(place)), ok: true }, { t: '1', tag: 'carry-not-added' }, { t: String(pw(place === 1 ? 2 : 1)), tag: 'carry-wrong-place' }];
        } else {
          p = addPair(R() < 0.5 ? 'one' : 'two', R); a = p.a; b = p.b; W = addWork(a, b);
          var nc = W.carries.length;
          q.kind = 'how-many'; q.key = 'l3h:' + a + '+' + b;
          q.text = 'How many little 1s does ' + a + ' + ' + b + ' need?';
          opts = [0, 1, 2, 3].map(function (k) { return { t: String(k), ok: k === nc, tag: k < nc ? 'carry-not-added' : 'count-error' }; });
        }
        var mk3 = q.kind === 'worth' ? addMarks(a, b) : {};
        q.fig = { model: null, node: function () { return el(colHtml(a, b, '+', mk3)); } };
      } else {
        for (var g = 0; g < 50; g++) { p = addPair('ones', R); if (p.a + p.b + 90 <= 999) break; }
        a = p.a; b = p.b;
        var s = a + b, nc2 = addSim(a, b, { drop: [0] }), wp = addSim(a, b, { jump: 0 });
        q.kind = 'which-right'; q.key = 'l4:' + a + '+' + b;
        q.text = 'Which one is worked out correctly?';
        opts = [{ t: a + ' + ' + b + ' = ' + s, ok: true, html: colHtml(a, b, '+', Object.assign({ small: true, ans: s }, addMarks(a, b))) },
          { t: a + ' + ' + b + ' = ' + nc2, tag: 'carry-not-added', html: colHtml(a, b, '+', Object.assign({ small: true, ans: nc2 }, addMarks(a, b))) },
          { t: a + ' + ' + b + ' = ' + wp, tag: 'carry-wrong-place', html: colHtml(a, b, '+', { small: true, ans: wp, carry: { h: '1' } }) }];
        q.fig = null;
      }
      q.a = a; q.b = b; q.op = '+'; q.say = q.text.replace(/\+/g, 'plus');
      choiceQ(q, opts, R);
      q.tip = function (tag) {
        return { 'carry-wrong-place': '10 ones make 1 ten, so its little 1 goes above the tens. 10 tens make 1 hundred, so that little 1 goes above the hundreds.',
          'carry-not-added': 'The little 1 is a real ten or hundred that we traded. It must be added in with that column.',
          'count-error': 'Count the trades: one little 1 for each column that makes 10 or more.' }[tag] || '';
      };
      q.explain = { steps: addSteps(a, b), fig: explainFig(a, '+', b) };
      return q;
    },
    board: function (q, R) { var p = other(function (R) { return addPair('two', R); }, q, R); return colBoard(p.a, '+', p.b, { title: 'Each little 1 is a trade' }); },
    audit: function (q) {
      var s = colSum(q.a, q.b), right = q.choices[q.ans];
      if (q.lv === 1 && right !== 'Above the tens') return 'ones carry goes above the tens';
      if (q.lv === 2 && right.indexOf((Math.floor(s / 10) % 10) + ' in the tens') !== 0) return 'tens digit';
      if (q.kind === 'worth' && !/^(10|100)$/.test(right)) return 'worth';
      if (q.kind === 'how-many' && +right !== carriesByHand(q.a, q.b)) return 'how many carries';
      if (q.kind === 'which-right' && right !== q.a + ' + ' + q.b + ' = ' + s) return 'right working';
      if (q.lv === 1 && !(q.fig && q.fig.model === 'shown')) return 'level 1 model';
      if (q.lv === 2 && !(q.fig && q.fig.reveal)) return 'level 2 model';
      if (q.lv >= 3 && q.fig && q.fig.model) return 'level 3 model';
      return '';
    }
  };
  // independent re-derivations for the audits: digit by digit, written out separately from the kit's helpers
  function colSum(a, b) { var s = 0, c = 0, m = 1; while (a > 0 || b > 0 || c > 0) { var d = a % 10 + b % 10 + c; s += (d % 10) * m; c = d >= 10 ? 1 : 0; a = Math.floor(a / 10); b = Math.floor(b / 10); m *= 10; } return s; }
  function colDiff(a, b) { var s = 0, br = 0, m = 1; while (a > 0 || b > 0) { var d = a % 10 - br - b % 10; br = d < 0 ? 1 : 0; s += (d + 10 * br) * m; a = Math.floor(a / 10); b = Math.floor(b / 10); m *= 10; } return br ? -1 : s; }
  function carriesByHand(a, b) { var c = 0, k = 0, n = Math.max(len(a), len(b)); for (var i = 0; i < n - 1; i++) { c = a % 10 + b % 10 + c >= 10 ? 1 : 0; k += c; a = Math.floor(a / 10); b = Math.floor(b / 10); } return k; }
  function bordersByHand(a, b) { var br = 0, k = []; for (var i = 0; a > 0; i++) { var d = a % 10 - br - b % 10; if (d < 0) k.push(i); br = d < 0 ? 1 : 0; a = Math.floor(a / 10); b = Math.floor(b / 10); } return k; }

  /* --- add: adding in columns --- */
  fam.add = {
    make: function (lv, R) {
      var q = { fam: 'add', lv: lv, claim: 'add' }, form = lv === 1 ? 'one' : lv === 2 ? (R() < 0.5 ? 'one' : 'two') : lv === 3 ? 'two' : (R() < 0.5 ? 'big' : 'story'), p = addPair(form === 'story' ? 'two' : form, R);
      q.form = form; q.kind = form === 'story' ? 'add-story' : 'add-' + form; q.key = 'add:' + p.a + '+' + p.b + (form === 'story' ? ':s' : '');
      dialQ(q, p.a, '+', p.b);
      if (form === 'story') { var n = pick(NAMES, R); q.text = pick(ADD_ST, R)(p.a, p.b, n); q.fig = null; }
      else { q.text = 'Use the column method. What is ' + fmt(p.a) + ' + ' + fmt(p.b) + '?'; q.fig = opFig(lv, p.a, '+', p.b); }
      q.say = q.text.replace(/\+/g, 'plus');
      return q;
    },
    board: function (q, R) { var p = other(function (R) { return addPair(q.form === 'story' ? 'two' : q.form, R); }, q, R); return colBoard(p.a, '+', p.b, { title: q.form === 'big' ? 'Adding past 1,000' : 'Adding in columns' }); },
    audit: function (q) {
      if (q.ans !== colSum(q.a, q.b)) return 'answer';
      var k = carriesByHand(q.a, q.b) + (q.a + q.b >= 1000 ? 1 : 0);
      if (q.lv === 1 && k !== 1) return 'level 1 has one trade';
      if (q.lv === 3 && k !== 2) return 'level 3 has two trades';
      if (q.lv < 4 && q.ans > 999) return 'totals over 999 only in gold';
      if (q.form === 'story' && (q.text.match(/\d+/g) || []).map(Number).slice(0, 2).join() !== q.a + ',' + q.b) return 'story numbers';
      return q.form === 'story' ? (q.fig ? 'story has no figure' : '') : figAudit(q);
    }
  };

  /* --- align: ones under ones --- */
  function alignPair(lv, R) {
    for (var g = 0; g < 200; g++) {
      var a = lv === 4 ? ri(1012, 8980, R) : ri(112, 989, R), b = lv === 4 ? ri(12, R() < 0.5 ? 98 : 989, R) : R() < 0.3 ? ri(2, 9, R) : ri(12, 98, R);
      if (lv < 4 && a + b > 999) continue;
      if (lv === 4 && a + b > 9999) continue;
      if (lv >= 3 && !addWork(a, b).carries.length) continue;
      return { a: a, b: b };
    }
    return { a: 345, b: 52 };
  }
  fam.align = {
    make: function (lv, R) {
      var p = alignPair(lv, R), a = p.a, b = p.b, q = { fam: 'align', lv: lv, claim: 'align', a: a, b: b, op: '+' };
      var bh = function () { return blocksNode(dig(b, 2), dig(b, 1), dig(b, 0), b + ' is ' + (b >= 10 ? (dig(b, 1) === 1 ? '1 ten and ' : dig(b, 1) + ' tens and ') : '') + (dig(b, 0) === 1 ? '1 one' : dig(b, 0) + ' ones')); };
      if (lv === 1) {
        q.kind = 'layout'; q.key = 'al1:' + a + '+' + b;
        q.text = 'Which one lines up ' + a + ' + ' + b + ' the right way?'; q.say = q.text.replace('+', 'plus');
        var k = len(a) - len(b), opts = [];
        for (var s = 0; s <= k; s++) opts.push({ t: 'the ' + dig(b, 0) + ' under the ' + PN[s], ok: s === 0, tag: 'left-align', html: colHtml(a, b, '+', { small: true, shift: s }) });
        choiceQ(q, opts, R);
        q.fig = figModel(1, null, function () { return [bh()]; });
        q.tip = function () { return 'Line up the ones under the ones. ' + b + ' has ' + dig(b, 0) + ' ones, so the ' + dig(b, 0) + ' goes under the ' + dig(a, 0) + ' of ' + a + '.'; };
        q.explain = { steps: ['The ones of ' + b + ' go under the ones of ' + a + '.', b >= 10 ? 'The tens of ' + b + ' go under the tens.' : b + ' has no tens, so nothing goes under the tens.', 'So the ' + dig(b, 0) + ' goes under the ' + dig(a, 0) + '.'], fig: { node: function () { return stack([el(colHtml(a, b, '+')), bh()]); } } };
        return q;
      }
      q.kind = lv === 4 ? 'align-big' : 'align'; q.key = 'al' + lv + ':' + a + '+' + b;
      dialQ(q, a, '+', b);
      q.text = 'Write ' + fmt(a) + ' + ' + fmt(b) + ' in columns in your head. What is the total?'; q.say = q.text.replace('+', 'plus');
      q.fig = lv === 2 ? { model: 'reveal', reveal: true, node: function () { return revealNode(null, function () { return [bh()]; }, '🧱 Show me ' + b + ' in blocks'); } } : null;
      var st = addSteps(a, b); st[0] = 'Line up the ones (the ' + dig(b, 0) + ' under the ' + dig(a, 0) + '). ' + st[0];
      q.explain.steps = st;
      if (a >= 1000) q.explain.fig = { node: function () { return el(colHtml(a, b, '+', Object.assign({ ans: a + b }, addMarks(a, b)))); } };
      else q.explain.fig = { node: function () { return stack([el(colHtml(a, b, '+', Object.assign({ ans: a + b }, addMarks(a, b)))), bh()]); } };
      return q;
    },
    board: function (q, R) {
      var p = other(function (R) { return alignPair(Math.min(q.lv, 3) === 1 ? 2 : Math.min(q.lv, 3), R); }, q, R), a = p.a, b = p.b < 10 ? p.b + 40 : p.b, s = a + b, wrong = a + b * 10 * (len(a) - len(b) >= 1 ? 1 : 0);
      if (a + b > 999) { a = 345; b = 52; s = 397; wrong = 865; }
      wrong = a + b * 10;
      var nL = Math.max(3, len(wrong)), L = painter(a, b, '+', { n: nL, XS: xsFor(nL, 230, 50), sx: 230 - (nL - 1) * 50 - 44, shift: 1, noHead: true }), Rt = painter(a, b, '+', { n: 3, XS: [420, 470, 520], sx: 370, noHead: true });
      return { title: 'Ones under ones', steps: [
        { say: 'Let’s add ' + a + ' + ' + b + '. ' + b + ' has no hundreds. Where does it go?', ink: [Tx(300, 50, a + ' + ' + b)] },
        { say: 'Here it is lined up from the left. That gives ' + wrong + '. But ' + a + ' + ' + b + ' is about ' + r100(a) + ' + ' + Math.round(b / 10) * 10 + ', so ' + wrong + ' is far too big.', ink: L.base().concat(L.ansAll(wrong, 'big red'), [Tx(130, 316, '✗ from the left', 'lab red')]) },
        { say: 'Line up the ones under the ones, and the tens under the tens. The ' + dig(b, 0) + ' goes under the ' + dig(a, 0) + '.', ink: Rt.base().concat([Tx(450, 316, '✓ ones under ones', 'lab good')]) },
        { say: 'Now add one column at a time. ' + addSteps(a, b).slice(0, -1).join(' '), ink: Object.keys(addMarks(a, b).carry).map(function (k) { return Rt.carry(PK.indexOf(k)); }).concat(Rt.ansAll(s)) },
        { say: 'So ' + a + ' + ' + b + ' = ' + s + '. It is close to the estimate.', ink: [Rt.ring(len(s))] }] };
    },
    audit: function (q) {
      if (q.kind === 'layout') { if (q.choices[q.ans] !== 'the ' + q.b % 10 + ' under the ones') return 'right layout'; if (!(q.fig && q.fig.model === 'shown')) return 'level 1 model'; return ''; }
      if (q.ans !== colSum(q.a, q.b)) return 'answer';
      if (q.lv < 4 && (q.b > 99 || q.a > 999)) return 'level ' + q.lv + ' numbers';
      if (q.lv === 2 && !(q.fig && q.fig.reveal)) return 'level 2 model behind a button';
      if (q.lv >= 3 && q.fig) return 'level 3 symbols only';
      return '';
    }
  };

  /* --- sub: subtracting in columns, breaking a ten or a hundred --- */
  fam.sub = {
    make: function (lv, R) {
      var form = lv === 1 ? 'ten' : lv === 2 ? 'one' : lv === 3 ? 'both' : pick(['story', 'story', 'small'], R), p = subPair(form === 'story' ? pick(['one', 'both'], R) : form, R);
      var q = { fam: 'sub', lv: lv, claim: 'sub', form: form, kind: form === 'story' ? 'sub-story' : 'sub-' + form, key: 'sub:' + p.a + '-' + p.b + (form === 'story' ? ':s' : '') };
      dialQ(q, p.a, '-', p.b);
      if (form === 'story') { q.text = pick(SUB_ST, R)(p.a, p.b); q.fig = null; }
      else { q.text = 'Use the column method. What is ' + p.a + ' − ' + p.b + '?'; q.fig = opFig(lv, p.a, '-', p.b); }
      q.say = q.text.replace(/−/g, 'minus');
      return q;
    },
    board: function (q, R) { var k = q.form === 'story' ? 'both' : q.form === 'one' ? pick(['ten', 'hundred'], R) : q.form, p = other(function (R) { return subPair(k, R); }, q, R); return colBoard(p.a, '-', p.b, { title: k === 'ten' ? 'Breaking a ten' : k === 'hundred' ? 'Breaking a hundred' : 'Breaking a ten and a hundred' }); },
    audit: function (q) {
      if (q.ans !== colDiff(q.a, q.b)) return 'answer';
      var br = bordersByHand(q.a, q.b).join();
      if (q.lv === 1 && br !== '0') return 'level 1 breaks a ten only';
      if (q.lv === 2 && br !== '0' && br !== '1') return 'level 2 breaks one place';
      if (q.lv === 3 && br !== '0,1') return 'level 3 breaks both';
      if (String(q.a).indexOf('0') >= 0 && subWork(q.a, q.b).pass) return 'zeros belong to the zero skill';
      if (q.form === 'story' && (q.text.match(/\d+/g) || []).map(Number).join() !== q.a + ',' + q.b) return 'story numbers';
      return q.form === 'story' ? '' : figAudit(q);
    }
  };

  /* --- zero: subtracting across a zero --- */
  fam.zero = {
    make: function (lv, R) {
      var form = lv === 1 ? 'h0o' : lv === 2 ? pick(['h0o', 'h00'], R) : lv === 3 ? pick(['h0o', 'h00', 'small'], R) : pick(['story', 'th'], R);
      var p = subPair('zero', R, form === 'story' ? pick(['h0o', 'h00'], R) : form);
      var q = { fam: 'zero', lv: lv, claim: 'zero', form: form, kind: form === 'story' ? 'zero-story' : 'zero-' + form, key: 'z:' + p.a + '-' + p.b + (form === 'story' ? ':s' : '') };
      dialQ(q, p.a, '-', p.b);
      if (form === 'story') { q.text = pick(SUB_ST, R)(p.a, p.b); q.fig = null; }
      else { q.text = 'Use the column method. What is ' + fmt(p.a) + ' − ' + fmt(p.b) + '?'; q.fig = opFig(lv, p.a, '-', p.b); }
      q.say = q.text.replace(/−/g, 'minus');
      return q;
    },
    board: function (q, R) { var f = q.form === 'th' ? 'h00' : q.form === 'story' ? 'h0o' : q.form, p = other(function (R) { return subPair('zero', R, f); }, q, R); return colBoard(p.a, '-', p.b, { title: 'Breaking across a zero' }); },
    audit: function (q) {
      if (q.ans !== colDiff(q.a, q.b)) return 'answer';
      if (!subWork(q.a, q.b).pass) return 'not across a zero';
      if (q.lv < 4 && q.a > 999) return 'four digits only in gold';
      if (q.lv === 1 && !(q.a % 10 && dig(q.a, 1) === 0)) return 'level 1 is like 506 − 229';
      if (q.form === 'story' && (q.text.match(/\d+/g) || []).map(Number).join() !== q.a + ',' + q.b) return 'story numbers';
      return q.form === 'story' ? '' : figAudit(q);
    }
  };

  /* --- est: is the answer sensible? (round to the nearest hundred) --- */
  // a number line from one hundred to the next, with the halfway mark and the number (the model)
  function roundStrip(n) {
    var L = Math.floor(n / 100) * 100, H = L + 100, f = (n - L) / 100, near = r100(n);
    return '<div style="width:100%;max-width:360px;margin:0 auto 4px;font-weight:800">' +
      '<div style="position:relative;height:' + (narrow() ? 40 : 46) + 'px;margin:0 22px"><div style="position:absolute;left:0;right:0;top:22px;border-top:4px solid var(--ink)"></div>' +
      '<div style="position:absolute;left:0;top:14px;height:20px;border-left:4px solid var(--ink)"></div><div style="position:absolute;right:0;top:14px;height:20px;border-left:4px solid var(--ink)"></div>' +
      '<div style="position:absolute;left:50%;top:16px;height:16px;border-left:3px dashed var(--red)"></div>' +
      '<div style="position:absolute;left:calc(' + (f * 100) + '% - 9px);top:15px;width:18px;height:18px;border-radius:50%;background:#1D4E80"></div>' +
      '<div style="position:absolute;left:calc(' + (f * 100) + '% - 30px);width:60px;top:-6px;text-align:center;font-size:17px;color:#1D4E80">' + n + '</div></div>' +
      '<div style="display:flex;justify-content:space-between;font-size:17px"><span' + (near === L ? ' style="color:var(--green);text-decoration:underline"' : '') + '>' + L + '</span><span style="color:var(--red);font-size:14px">halfway ' + (L + 50) + '</span><span' + (near === H ? ' style="color:var(--green);text-decoration:underline"' : '') + '>' + H + '</span></div></div>';
  }
  function estPair(R, op) {
    for (var g = 0; g < 200; g++) {
      var p = op === '-' ? subPair(pick(['one', 'both'], R), R) : addPair(pick(['one', 'two'], R), R);
      var e = op === '-' ? r100(p.a) - r100(p.b) : r100(p.a) + r100(p.b);
      if (e >= 200 && e <= 900 && p.a % 100 !== 50 && p.b % 100 !== 50) return p;
    }
    return op === '-' ? { a: 831, b: 465 } : { a: 389, b: 246 };
  }
  // a wrong answer far from the estimate (a real slip where there is one: 2 − 7 turned round, lined up wrongly, 100s added twice)
  function farWrong(a, op, b, R) {
    var r = op === '-' ? a - b : a + b, est = op === '-' ? r100(a) - r100(b) : r100(a) + r100(b), c = [];
    if (op === '-') c.push(sfl(a, b), a + b); else c.push(r + 200, r - 200, r + 300);
    c.push(r + 300, r - 300, r + 400);
    c = c.filter(function (v) { return v > 0 && v < 1000 && Math.abs(v - est) >= 200 && v !== r; });
    return c.length ? pick(c, R) : r + 400;
  }
  fam.est = {
    make: function (lv, R) {
      var op = R() < 0.6 ? '+' : '-', p = estPair(R, op), a = p.a, b = p.b, r = op === '-' ? a - b : a + b, est = op === '-' ? r100(a) - r100(b) : r100(a) + r100(b), name = pick(NAMES, R);
      var q = { fam: 'est', lv: lv, claim: 'estimate', a: a, b: b, op: op, est: est }, opts;
      var model = function () { return [el('<div style="width:100%">' + roundStrip(a) + roundStrip(b) + '</div>')]; };
      var eqT = fmt(a) + ' ' + opS(op) + ' ' + fmt(b);
      if (lv === 1) {
        q.kind = 'best'; q.key = 'e1:' + a + op + b;
        q.text = 'Round each number to the nearest hundred. Which is the best estimate for ' + eqT + '?';
        var alt = [est + 100, est - 100 > 0 ? est - 100 : est + 200];
        opts = [{ t: 'about ' + fmt(est), ok: true }].concat(alt.map(function (v) { return { t: 'about ' + fmt(v), tag: 'no-estimate' }; }));
        q.fig = figModel(1, null, model);
      } else if (lv === 2 || lv === 4) {
        var right = R() < 0.5, given = right ? r : farWrong(a, op, b, R);
        q.given = given; q.kind = lv === 4 ? 'sensible-story' : 'sensible'; q.key = 'e' + lv + ':' + a + op + b + '=' + given;
        if (lv === 4) {
          var st = op === '-' ? pick(SUB_ST, R)(a, b) : pick(ADD_ST, R)(a, b, name);
          q.text = st + ' ' + name + '’s answer is ' + given + '. Is that sensible?';
        } else q.text = name + ' worked out ' + eqT + ' = ' + given + '. Estimate. Is that answer sensible?';
        opts = [{ t: 'Yes, it is close to the estimate', ok: right, tag: right ? null : 'no-estimate' }, { t: 'No, it is far from the estimate', ok: !right, tag: right ? 'no-estimate' : null }];
        q.fig = lv === 2 ? figModel(2, null, model, '👀 Show me the rounding') : null;
        q.keepOrder = true;
      } else {
        var w1 = farWrong(a, op, b, R), w2; for (var g = 0; g < 20; g++) { w2 = farWrong(a, op, b, R); if (w2 !== w1) break; }
        if (w2 === w1) w2 = w1 + 100 < 1000 && Math.abs(w1 + 100 - est) >= 200 ? w1 + 100 : r + 500;
        q.kind = 'which-sensible'; q.key = 'e3:' + a + op + b;
        q.text = 'Only one answer to ' + eqT + ' is sensible. Estimate to find it.';
        opts = [{ t: fmt(r), ok: true }, { t: fmt(w1), tag: 'no-estimate' }, { t: fmt(w2), tag: 'no-estimate' }];
        q.fig = null;
      }
      q.say = q.text.replace(/−/g, 'minus').replace(/\+/g, 'plus');
      choiceQ(q, opts, R, q.keepOrder);
      q.tip = function () {
        var base = 'Round to the nearest hundred: ' + fmt(r100(a)) + ' ' + opS(op) + ' ' + fmt(r100(b)) + ' = ' + fmt(est) + '.';
        if (q.given != null) return base + ' ' + q.given + (Math.abs(q.given - est) <= 100 ? ' is close to that, so it is sensible.' : ' is far from that, so something went wrong.');
        return base + ' The answer should be close to ' + fmt(est) + '.';
      };
      q.explain = { steps: [a + ' rounds to ' + r100(a) + ' and ' + b + ' rounds to ' + r100(b) + '.', 'So the answer is about ' + r100(a) + ' ' + opS(op) + ' ' + r100(b) + ' = ' + est + '.'].concat(q.given != null ? [q.given + (Math.abs(q.given - est) <= 100 ? ' is close to ' + est + ': sensible.' : ' is far from ' + est + ': not sensible.') + ' The exact answer is ' + r + '.'] : ['The exact answer, ' + r + ', is close to ' + est + '.']),
        fig: { node: function () { return stack(model()); } } };
      return q;
    },
    board: function (q, R) {
      var op = q.op, p = other(function (R) { return estPair(R, op); }, q, R), a = p.a, b = p.b, r = op === '-' ? a - b : a + b, ra = r100(a), rb = r100(b), est = op === '-' ? ra - rb : ra + rb;
      var given = R() < 0.5 ? r : farWrong(a, op, b, R), ok = Math.abs(given - est) <= 100;
      function strip(n, y) {
        var L = Math.floor(n / 100) * 100, X = function (v) { return 60 + (v - L) * 2.6; }, near = r100(n), ink = [{ t: 'line', x1: 60, y1: y, x2: 320, y2: y, cls: 'axis' }];
        ink.push({ t: 'line', x1: 60, y1: y - 12, x2: 60, y2: y + 12, cls: 'axis' }, { t: 'line', x1: 320, y1: y - 12, x2: 320, y2: y + 12, cls: 'axis' }, { t: 'line', x1: 190, y1: y - 8, x2: 190, y2: y + 8, cls: 'hop back' });
        ink.push(Tx(60, y + 36, L, 'tick'), Tx(320, y + 36, L + 100, 'tick'), Tx(190, y + 30, L + 50, 'tick', 'middle', 'fill:#C0392B'));
        ink.push({ t: 'circle', cx: X(n), cy: y, r: 8, cls: 'dotmark' }, Tx(X(n), y - 16, n, 'small'));
        ink.push({ t: 'circle', cx: X(near), cy: y, r: 13, cls: 'ring' }, Tx(350, y + 10, n + ' → ' + near, 'lab', 'start'));
        return ink;
      }
      var eqT = a + ' ' + opS(op) + ' ' + b + ' = ' + given;
      return { title: 'Is it sensible?', steps: [
        { say: 'Someone worked out ' + eqT + '. Is that sensible? Let’s estimate.', ink: [Tx(300, 46, eqT, 'lab')] },
        { say: a + ' is ' + (a % 100 < 50 ? 'before' : 'past') + ' the halfway mark, so it rounds to ' + ra + '.', ink: strip(a, 120) },
        { say: b + ' rounds to ' + rb + '.', ink: strip(b, 218) },
        { say: 'So the answer is about ' + ra + ' ' + opS(op) + ' ' + rb + ' = ' + est + '. ' + given + ' is ' + (ok ? 'close to ' : 'far from ') + est + '.', ink: [Tx(300, 318, 'about ' + est + (ok ? ': ✓ sensible' : ': ✗ not sensible'), ok ? 'lab good' : 'lab red')] },
        { say: ok ? 'So ' + given + ' is sensible. The estimate does not prove it is exact, but it is close.' : 'So ' + given + ' is not sensible. The exact answer is ' + r + ', close to ' + est + '.', ink: [rect(150, 288, 300, 44, 'ring')] }] };
    },
    audit: function (q) {
      var e = Math.round(q.a / 100) * 100 + (q.op === '-' ? -1 : 1) * Math.round(q.b / 100) * 100, r = q.op === '-' ? colDiff(q.a, q.b) : colSum(q.a, q.b), right = q.choices[q.ans];
      if (q.kind === 'best' && right !== 'about ' + fmt(e)) return 'best estimate';
      if (q.given != null && (Math.abs(q.given - e) <= 100) !== (q.ans === 0)) return 'sensible yes/no';
      if (q.given != null && q.given !== r && Math.abs(q.given - e) < 200) return 'wrong answer too close to tell';
      if (q.kind === 'which-sensible' && right !== fmt(r)) return 'which sensible';
      if (q.lv === 1 && !(q.fig && q.fig.model === 'shown')) return 'level 1 model';
      if (q.lv === 2 && !(q.fig && q.fig.reveal)) return 'level 2 model';
      if (q.lv >= 3 && q.fig) return 'level 3 symbols only';
      return '';
    }
  };

  /* --- missing: a missing digit, found column by column --- */
  fam.missing = {
    make: function (lv, R) {
      var q = { fam: 'missing', lv: lv, claim: 'missing', places: ['o'], dialLabels: { o: 'Digit' }, tools: [] }, a, b, s, d, o = {}, where, steps;
      if (lv === 4 && R() < 0.6) { // a subtraction: a digit of the top number is missing
        var p = subPair(pick(['ten', 'both', 'hundred'], R), R); a = p.a; b = p.b; s = a - b; where = pick(['aT', 'aO'], R);
        d = where === 'aT' ? dig(a, 1) : dig(a, 0); o = { ans: s, boxA: where === 'aT' ? 't' : 'o' };
        q.op = '-'; q.kind = 'miss-sub'; q.form = where;
        steps = ['Undo it: the top number is the answer plus the bottom number.', s + ' + ' + b + ' = ' + a + '.', 'So the missing digit is ' + d + '.'];
      } else {
        p = addPair('two', R); a = p.a; b = p.b; s = a + b; where = pick(['aT', 'bO', 'sH'], R);
        d = where === 'aT' ? dig(a, 1) : where === 'bO' ? dig(b, 0) : dig(s, 2);
        o = { ans: s }; if (where === 'aT') o.boxA = 't'; else if (where === 'bO') o.boxB = 'o'; else o.boxAns = 'h';
        q.op = '+'; q.kind = 'miss-' + where; q.form = where;
        var W = addWork(a, b);
        steps = where === 'bO' ? ['Ones: ' + dig(a, 0) + ' + the missing digit ends in ' + dig(s, 0) + '.', dig(a, 0) + ' + ' + d + ' = ' + W.rows[0].s + ', so the missing digit is ' + d + '.']
          : where === 'aT' ? ['Ones: ' + dig(a, 0) + ' + ' + dig(b, 0) + ' = ' + W.rows[0].s + ', so a little 1 goes above the tens.', 'Tens: 1 + the missing digit + ' + dig(b, 1) + ' must end in ' + dig(s, 1) + '.', '1 + ' + d + ' + ' + dig(b, 1) + ' = ' + W.rows[1].s + ', so the missing digit is ' + d + '.']
          : addSteps(a, b).slice(0, -1).concat(['So the missing hundreds digit is ' + d + '.']);
      }
      q.a = a; q.b = b; q.ans = d; q.key = 'm:' + a + q.op + b + ':' + where;
      q.text = 'One digit is missing. What is the missing digit?'; q.say = q.text;
      var marks = q.op === '-' ? subMarks(a, b) : addMarks(a, b), carryIn = q.op === '+' && (where === 'aT' || where === 'sH');
      q.fig = figModel(lv, function () { return el(colHtml(a, b, q.op, o)); }, function () { return [el(colHtml(a, b, q.op, Object.assign({}, o, marks)))]; }, q.op === '-' ? '👀 Show the breaks' : '👀 Show the little 1s');
      if (lv === 1) q.fig.model = 'shown';
      q.check = function (v) { return v === d; };
      q.detect = function (v) { return v === d ? null : Math.abs(v - d) === 1 ? (carryIn ? 'carry-not-added' : 'slip') : 'count-error'; };
      q.tip = function (tag) {
        return { 'carry-not-added': 'Don’t forget the little 1 in that column. It is part of the sum.', 'slip': 'So close! Check that column again: the digits must make the digit below the line.', 'count-error': 'Work one column at a time, starting with the ones. Ask: what digit makes this column work?' }[tag] || '';
      };
      q.explain = { steps: steps, fig: { node: function () { var o2 = Object.assign({}, o, marks); delete o2.boxA; delete o2.boxB; delete o2.boxAns; return stack([el(colHtml(a, b, q.op, o2))]); } } };
      return q;
    },
    board: function (q, R) {
      var p = other(function (R) { return addPair('two', R); }, q, R), a = p.a, b = p.b, s = a + b, W = addWork(a, b), C = painter(a, b, '+', { n: 3, XS: [210, 280, 350], sx: 150 });
      var base = C.base().filter(function (sh) { return !(sh.t === 'text' && sh.y === ROWS.top && sh.x === C.X(1)); });
      return { title: 'Finding a missing digit', steps: [
        { say: 'One digit is missing from this sum. Let’s work one column at a time.', ink: base.concat([rect(C.X(1) - 20, ROWS.top - 38, 40, 46, '', 'stroke:#1D4E80;stroke-width:3')], C.ansAll(s, 'big')) },
        { say: 'Ones: ' + dig(a, 0) + ' + ' + dig(b, 0) + ' = ' + W.rows[0].s + '. We write ' + W.rows[0].w + ', and a little 1 goes above the tens.', ink: [C.carry(1)] },
        { say: 'Tens: 1 + the missing digit + ' + dig(b, 1) + ' must end in ' + dig(s, 1) + '. 1 + ' + dig(a, 1) + ' + ' + dig(b, 1) + ' = ' + W.rows[1].s + '.', ink: [Tx(C.X(1), ROWS.top, dig(a, 1), 'big good')] },
        { say: 'Hundreds check: 1 + ' + dig(a, 2) + ' + ' + dig(b, 2) + ' = ' + dig(s, 2) + '. It works! The missing digit is ' + dig(a, 1) + '.', ink: [C.carry(2), Tx(470, 150, '? = ' + dig(a, 1), 'big good'), rect(400, 104, 140, 62, 'ring')] }] };
    },
    audit: function (q) {
      var full = q.op === '-' ? colSum(q.a - q.b, q.b) : null, s = q.op === '+' ? colSum(q.a, q.b) : q.a - q.b, d;
      if (q.op === '-') { if (full !== q.a) return 'subtraction'; d = q.form === 'aT' ? Math.floor(full / 10) % 10 : full % 10; }
      else d = q.form === 'aT' ? Math.floor((s - q.b) / 10) % 10 : q.form === 'bO' ? (s - q.a) % 10 : Math.floor(s / 100) % 10;
      if (q.ans !== d) return 'missing digit ' + d + ' not ' + q.ans;
      if (q.lv < 4 && q.op === '-') return 'subtraction only in gold';
      if (q.lv === 1 && !(q.fig && q.fig.model === 'shown')) return 'level 1 shows the little 1s';
      if (q.lv === 2 && !(q.fig && q.fig.reveal)) return 'level 2 hides the little 1s';
      if (q.lv >= 3 && q.fig.model) return 'level 3 symbols only';
      return '';
    }
  };

  /* --- mistake: who is right, and what went wrong? (incorrect examples to critique) --- */
  var WHY = {
    'carry-not-added+': 'The little 1s were not added',
    'carry-wrong-place': 'A little 1 went above the wrong place',
    'left-align': 'The numbers were lined up from the left',
    'smaller-from-larger': 'The smaller digit was taken from the larger',
    'across-zero': 'The break across the zero went wrong',
    'carry-not-added-': 'A ten was broken but not taken from the tens',
    'none': 'Nothing: it is right'
  };
  function mistakeCase(type, R) {
    var p, a, b, w, o = {};
    if (type === 'carry-not-added+') { p = addPair('two', R); a = p.a; b = p.b; w = addSim(a, b, { drop: [0, 1] }); o = addMarks(a, b); return { op: '+', a: a, b: b, w: w, tag: 'carry-not-added', marks: o }; }
    if (type === 'carry-wrong-place') { p = addPair('ones', R); a = p.a; b = p.b; w = addSim(a, b, { jump: 0 }); return { op: '+', a: a, b: b, w: w, tag: type, marks: { carry: { h: '1' } } }; }
    if (type === 'left-align') { p = alignPair(2, R); a = p.a; b = p.b < 10 ? p.b + 30 : p.b; if (a + b > 999 || a + b * 10 > 9999) { a = 345; b = 52; } w = a + b * 10; return { op: '+', a: a, b: b, w: w, tag: type, marks: { shift: 1 } }; }
    if (type === 'smaller-from-larger') { p = subPair(pick(['ten', 'both', 'hundred'], R), R); return { op: '-', a: p.a, b: p.b, w: sfl(p.a, p.b), tag: type, marks: {} }; }
    if (type === 'across-zero') { for (var g = 0; g < 60; g++) { p = subPair('zero', R, 'h0o'); if (p.a - p.b >= 190) break; } a = p.a; b = p.b; w = a - b - 90; // broke the hundred twice: once for the ones, again for the tens
      var m = { carry: { h: String(dig(a, 2) - 2), t: '10', o: String(dig(a, 0) + 10) }, cross: ['h', 't', 'o'] }; return { op: '-', a: a, b: b, w: w, tag: type, marks: m }; }
    if (type === 'carry-not-added-') { p = subPair('ten', R); a = p.a; b = p.b; w = subSim(a, b, { keep: [0] }); return { op: '-', a: a, b: b, w: w, tag: 'carry-not-added', marks: { carry: { o: String(dig(a, 0) + 10) }, cross: ['o'] } }; }
    var op = R() < 0.5 ? '+' : '-'; p = op === '+' ? addPair('two', R) : subPair(pick(['both', 'ten', 'hundred'], R), R);
    return { op: op, a: p.a, b: p.b, w: op === '-' ? p.a - p.b : p.a + p.b, tag: null, marks: op === '-' ? subMarks(p.a, p.b) : addMarks(p.a, p.b) };
  }
  fam.mistake = {
    make: function (lv, R) {
      var types = lv === 1 ? ['carry-not-added+', 'smaller-from-larger'] : lv === 2 ? ['carry-not-added+', 'carry-wrong-place', 'smaller-from-larger', 'carry-not-added-'] : lv === 3 ? ['carry-not-added+', 'carry-wrong-place', 'left-align', 'smaller-from-larger', 'across-zero', 'carry-not-added-'] : ['carry-not-added+', 'carry-wrong-place', 'left-align', 'smaller-from-larger', 'across-zero', 'carry-not-added-', 'none', 'none'];
      var type = pick(types, R), c = mistakeCase(type, R), a = c.a, b = c.b, op = c.op, r = op === '-' ? a - b : a + b, names = shuffle(NAMES, R).slice(0, 2), q = { fam: 'mistake', lv: lv, claim: op === '-' ? 'sub' : 'add', a: a, b: b, op: op, wrong: c.w, type: type }, opts;
      var eqT = a + ' ' + opS(op) + ' ' + b;
      if (lv <= 2) {
        q.kind = 'who'; q.key = 'w:' + type + ':' + a + op + b;
        q.text = names[0] + ' says ' + eqT + ' = ' + c.w + '. ' + names[1] + ' says ' + r + '. Who is right?';
        opts = [{ t: names[0], tag: c.tag }, { t: names[1], ok: true }];
        q.fig = figModel(lv, function () { return el(colHtml(a, b, op)); }, function () { return modelNodes(a, op, b); }, op === '-' ? '🧱 Show me the breaks' : '🧱 Show me with blocks');
        q.keepOrder = true;
      } else {
        q.kind = 'why'; q.key = 'y:' + type + ':' + a + op + b;
        q.text = pick(NAMES, R) + ' worked out ' + eqT + ' = ' + c.w + '. What went wrong?';
        var keys = op === '-' ? ['smaller-from-larger', 'across-zero', 'carry-not-added-'] : ['carry-not-added+', 'carry-wrong-place', 'left-align'];
        var right = type === 'none' ? 'none' : type, others = shuffle(keys.filter(function (k) { return k !== right; }), R).slice(0, 2);
        opts = [{ t: WHY[right], ok: true }].concat(others.map(function (k) { return { t: WHY[k], tag: c.tag || 'count-error' }; }));
        if (lv === 4 && right !== 'none') opts.push({ t: WHY.none, tag: c.tag });
        var fm = Object.assign({ ans: c.w, ansBad: !!c.tag }, c.marks);
        q.fig = { model: null, node: function () { return el(colHtml(a, b, op, fm)); } };
      }
      q.say = q.text.replace(/−/g, 'minus').replace(/\+/g, 'plus');
      choiceQ(q, opts, R, q.keepOrder);
      q.tip = function (tag) {
        if (tag === 'count-error' && !c.tag) return 'Check it: ' + (op === '-' ? r + ' + ' + b + ' = ' + a : 'estimate, about ' + (r100(a) + r100(b))) + '. The work is right, so nothing went wrong.';
        return tip(tag, a, op, b) || 'Check it: estimate, or add back to see if it lands on the start.';
      };
      q.explain = { steps: (c.tag ? [eqT + ' = ' + r + ', not ' + c.w + '. ' + WHY[type] + '.'] : ['The work is right: ' + eqT + ' = ' + r + '.']).concat(opSteps(a, op, b).slice(0, -1)), fig: narrow() ? { node: function () { return el(colHtml(a, b, op, Object.assign({ ans: r }, op === '-' ? subMarks(a, b) : addMarks(a, b)))); } } : explainFig(a, op, b) };
      return q;
    },
    board: function (q, R) {
      var type = q.type === 'none' || !WHY[q.type] ? 'carry-not-added+' : q.type, c; for (var g = 0; g < 40; g++) { c = mistakeCase(type, R); if (c.a !== q.a || c.b !== q.b) break; }
      var a = c.a, b = c.b, op = c.op, r = op === '-' ? a - b : a + b, w = c.w, n = Math.max(3, len(w), len(r)), name = pick(NAMES, R);
      var L = painter(a, b, op, { n: n, XS: xsFor(n, 250, 50), sx: 250 - n * 50, shift: c.marks.shift || 0, noHead: true }), Rt = painter(a, b, op, { n: n, XS: xsFor(n, 560, 50), sx: 560 - n * 50, noHead: true });
      var wInk = L.base().concat(L.ansAll(w, 'big red'));
      Object.keys(c.marks.carry || {}).forEach(function (k) { var p = PK.indexOf(k), v = c.marks.carry[k]; if (c.marks.cross && c.marks.cross.indexOf(k) >= 0) wInk = wInk.concat(L.rewrite(p, v)); else wInk.push(Tx(L.X(p), ROWS.l1, v, '', 'middle', RED)); });
      var est = op === '-' ? r100(a) - r100(b) : r100(a) + r100(b), spot = {
        'carry-not-added+': 'Look at the tens: the little 1 was written but never added.', 'carry-wrong-place': 'Look at the little 1: 10 ones make a ten, so it belongs above the tens, not the hundreds.',
        'left-align': 'Look at the lining up: ' + b + ' was written from the left, so its ones are not under the ones.', 'smaller-from-larger': 'Look at the ones: the top digit was too small, so the digits were turned round instead of breaking a ten.',
        'across-zero': 'Look at the hundreds: a hundred was broken twice. One break is enough: 1 hundred makes 10 tens, then 1 ten makes 10 ones, so the 0 becomes 9.', 'carry-not-added-': 'Look at the tens: a ten was broken into ones, but the tens digit was not made one less.' }[type];
      var rInk = Rt.base().concat(Rt.ansAll(r));
      if (op === '+') Object.keys(addMarks(a, b).carry).forEach(function (k) { rInk.push(Rt.carry(PK.indexOf(k))); });
      else Object.keys(subMarks(a, b).carry).forEach(function (k) { var p = PK.indexOf(k); rInk = rInk.concat(Rt.rewrite(p, subMarks(a, b).carry[k])); });
      return { title: 'Spot the mistake', steps: [
        { say: name + ' worked out ' + a + ' ' + opS(op) + ' ' + b + ' = ' + w + '. Is that right?', ink: [Tx(L.X(n - 1) - 30, 30, name + '’s work', 'small', 'start')].concat(wInk) },
        { say: 'Estimate: about ' + r100(a) + ' ' + opS(op) + ' ' + r100(b) + ' = ' + est + '. ' + w + (Math.abs(w - est) > 100 ? ' is far from that. Something went wrong.' : ' is close, but let’s check each column.'), ink: [Tx(40, 300, 'about ' + fmt(est), 'lab', 'start')] },
        { say: spot, ink: [rect(L.X(Math.min(1, n - 1)) - 26, 72, 52, 200, 'ring', 'stroke:#C0392B'), Tx(40, 330, '✗', 'lab red', 'start')] },
        { say: 'Here it is done the right way, one column at a time.', ink: [Tx(Rt.X(n - 1) - 30, 30, 'the right way', 'small', 'start')].concat(rInk) },
        { say: 'So ' + a + ' ' + opS(op) + ' ' + b + ' = ' + r + ', not ' + w + '.', ink: [Rt.ring(len(r)), Tx(Rt.X(1), 316, '✓ ' + r, 'lab good')] }] };
    },
    audit: function (q) {
      var r = q.op === '-' ? colDiff(q.a, q.b) : colSum(q.a, q.b), right = q.choices[q.ans];
      if (q.type !== 'none' && q.wrong === r) return 'the wrong work is right';
      if (q.type === 'none' && q.wrong !== r) return 'the right work is wrong';
      if (q.kind === 'who' && q.text.indexOf(right + ' says ' + r + '.') < 0) return 'who is right';
      if (q.kind === 'why' && right !== WHY[q.type]) return 'why';
      if (q.lv === 1 && !(q.fig && q.fig.model === 'shown')) return 'level 1 model';
      if (q.lv === 2 && !(q.fig && q.fig.reveal)) return 'level 2 model';
      if (q.lv >= 3 && q.fig && q.fig.model) return 'level 3 symbols only';
      return '';
    }
  };

  /* --- steps: each written step is a block action --- */
  fam.steps = {
    make: function (lv, R) {
      var q = { fam: 'steps', lv: lv, claim: 'twoways' }, op, p, a, b, mk, opts, place, after, model;
      var choice = { trade1: 'Traded 10 ones for 1 ten', trade10: 'Traded 10 tens for 1 hundred', trade100: 'Traded 10 hundreds for 1 thousand', break1: 'Broke a ten into 10 ones', break10: 'Broke a hundred into 10 tens', note: 'Nothing: it is just a note to remember', zero: 'Broke a hundred into 10 tens, then a ten into 10 ones', took: 'Took 1 away from the 0' };
      var kind = lv === 4 ? pick(['add-th', 'zero'], R) : lv === 3 ? pick(['add-t', 'add-h', 'sub-t', 'sub-h'], R) : pick(['add-t', 'sub-t'], R);
      op = kind.indexOf('add') === 0 ? '+' : '-';
      if (kind === 'add-t') { p = addPair('ones', R); place = 1; }
      else if (kind === 'add-h') { p = addPair('two', R); place = 2; }
      else if (kind === 'add-th') { p = addPair('big', R); place = 3; }
      else if (kind === 'sub-t') { p = subPair('ten', R); place = 1; }
      else if (kind === 'sub-h') { p = subPair('hundred', R); place = 2; }
      else { p = subPair('zero', R, 'h0o'); place = 1; }
      a = p.a; b = p.b;
      if (op === '+') {
        var W = addWork(a, b), keyC = place === 1 ? 'trade1' : place === 2 ? 'trade10' : 'trade100';
        mk = { carry: {}, hi: PK[place] }; mk.carry[PK[place]] = '1'; var ansD = ''; for (var i = 0; i < place; i++) ansD = W.rows[i].w + ansD; mk.ans = ansD;
        for (i = 1; i < place; i++) if (W.rows[i - 1].cout) mk.carry[PK[i]] = '1';
        q.text = 'Look at the little 1 above the ' + PN[place] + '. What did the blocks do?';
        if (place === 3) { mk = Object.assign({ ans: a + b, hi: 'th' }, addMarks(a, b)); q.text = 'Look at the 1 in the thousands place of the answer. What did the blocks do?'; }
        opts = [{ t: choice[keyC], ok: true }, { t: choice.note, tag: 'carry-not-added' }, { t: place === 1 ? choice.trade10 : choice.trade1, tag: 'carry-wrong-place' }, { t: place === 1 ? choice.break1 : choice.break10, tag: 'count-error' }];
        if (place < 3) { var h = dig(a, 2) + dig(b, 2), t = dig(a, 1) + dig(b, 1), o = dig(a, 0) + dig(b, 0); if (place === 1) { t += 1; o -= 10; } else { t += W.rows[0].cout - 10; h += 1; o = W.rows[0].w; } after = [h, t, o]; }
      } else {
        mk = subMarks(a, b); mk.hi = PK[place];
        if (kind === 'zero') {
          q.text = 'In ' + a + ' − ' + b + ', the 0 tens became 9 and the ' + dig(a, 0) + ' ones became ' + (dig(a, 0) + 10) + '. What did the blocks do?';
          opts = [{ t: choice.zero, ok: true }, { t: choice.took, tag: 'across-zero' }, { t: choice.break1 + ' only', tag: 'across-zero' }, { t: choice.trade1, tag: 'count-error' }];
        } else {
          var low = place - 1, S = subWork(a, b);
          mk = { carry: {}, cross: [PK[place], PK[low]], hi: PK[place] }; mk.carry[PK[place]] = String(dig(a, place) - 1); mk.carry[PK[low]] = String(dig(a, low) + 10);
          q.text = 'The ' + dig(a, place) + ' ' + PN[place] + ' became ' + (dig(a, place) - 1) + ', and the ' + dig(a, low) + ' ' + PN[low] + ' became ' + (dig(a, low) + 10) + '. What did the blocks do?';
          opts = [{ t: place === 1 ? choice.break1 : choice.break10, ok: true }, { t: 'Took 1 away: it is just a note', tag: 'carry-not-added' }, { t: place === 1 ? choice.trade1 : choice.trade10, tag: 'count-error' }, { t: place === 1 ? choice.break10 : choice.break1, tag: 'count-error' }];
          after = place === 1 ? [dig(a, 2), dig(a, 1) - 1, dig(a, 0) + 10] : [dig(a, 2) - 1, dig(a, 1) + 10, dig(a, 0)];
        }
        if (kind === 'zero') after = [dig(a, 2) - 1, 9, dig(a, 0) + 10];
      }
      q.a = a; q.b = b; q.op = op; q.kind = 'steps-' + kind; q.key = 's:' + kind + ':' + a + op + b; q.form = kind;
      model = after ? function () { return [el(colHtml(a, b, op, mk)), blocksNode(after[0], after[1], after[2], 'The blocks after that step')]; } : null;
      q.fig = lv <= 2 ? figModel(lv, function () { return el(colHtml(a, b, op, mk)); }, model, '🧱 Show me the blocks') : { model: null, node: function () { return el(colHtml(a, b, op, mk)); } };
      q.say = q.text.replace(/−/g, 'minus');
      choiceQ(q, opts, R);
      q.tip = function (tag) {
        return { 'carry-not-added': op === '+' ? 'The little 1 is not just a note. It is a real ' + PS[place] + ' made by a trade, and it gets added.' : 'Crossing out is not just a note. A ' + PS[place] + ' really was broken into 10 ' + PN[place - 1] + '.',
          'carry-wrong-place': 'Look at where the little 1 sits. Above the tens means a new ten, made from 10 ones.',
          'across-zero': 'There were no tens to break. So a hundred was broken into 10 tens first, then one of those tens into 10 ones.',
          'count-error': op === '+' ? 'Adding puts blocks together, so we trade 10 small ones for 1 bigger one. A little 1 is a trade.' : 'Taking away needs more small blocks, so we break 1 bigger one into 10 small ones. Crossing out is a break.' }[tag] || '';
      };
      q.explain = { steps: op === '+' ? [(place === 3 ? 'The 1 in the thousands place' : 'A little 1 above the ' + PN[place]) + ' is a new ' + PS[place] + '.', 'It came from trading 10 ' + PN[place - 1] + ' for 1 ' + PS[place] + '.'] : kind === 'zero' ? ['There were no tens to break.', 'So a hundred was broken into 10 tens, then a ten into 10 ones.', 'In the column: ' + dig(a, 2) + ' became ' + (dig(a, 2) - 1) + ', 0 became 9, and ' + dig(a, 0) + ' became ' + (dig(a, 0) + 10) + '.'] : ['Crossing out ' + dig(a, place) + ' and writing ' + (dig(a, place) - 1) + ' is breaking 1 ' + PS[place] + '.', 'The 10 new ' + PN[place - 1] + ' join the ' + dig(a, place - 1) + ': now there are ' + (dig(a, place - 1) + 10) + '.'],
        fig: { node: function () { return model ? stack(model()) : el(colHtml(a, b, op, mk)); } } };
      return q;
    },
    board: function (q, R) {
      if (q.op === '+') { var p = other(function (R) { return addPair(q.form === 'add-th' ? 'two' : 'two', R); }, q, R); return colBoard(p.a, '+', p.b, { title: 'Each little 1 is a trade' }); }
      p = other(function (R) { return q.form === 'zero' ? subPair('zero', R, 'h0o') : subPair('both', R); }, q, R); return colBoard(p.a, '-', p.b, { title: 'Each crossing out is a break' });
    },
    audit: function (q) {
      var right = q.choices[q.ans];
      if (q.op === '+' && !/^Traded 10 /.test(right)) return 'a little 1 is a trade';
      if (q.op === '+' && carriesByHand(q.a, q.b) + (q.a + q.b >= 1000 ? 1 : 0) < (q.form === 'add-t' ? 1 : 2)) return 'no trade to ask about';
      if (q.op === '-' && !/^Broke /.test(right)) return 'crossing out is a break';
      if (q.op === '-' && q.form !== 'zero' && bordersByHand(q.a, q.b).indexOf(q.form === 'sub-t' ? 0 : 1) < 0) return 'no break to ask about';
      if (q.lv === 1 && !(q.fig && q.fig.model === 'shown')) return 'level 1 model';
      if (q.lv === 2 && !(q.fig && q.fig.reveal)) return 'level 2 model';
      if (q.lv >= 3 && q.fig && q.fig.model) return 'level 3 symbols only';
      return '';
    }
  };

  /* --- apply: four-digit numbers and two-step stories --- */
  function bigPair(op, R) {
    for (var g = 0; g < 300; g++) {
      var a = ri(1012, 8989, R), b = ri(1012, 8989, R);
      if (op === '+') { if (a + b <= 9999 && carriesByHand(a, b) >= 2) return { a: a, b: b }; }
      else { if (b < a) { var t = a; a = b; b = t; } var hi = Math.max(a, b), lo = Math.min(a, b); if (hi - lo >= 100 && bordersByHand(hi, lo).length >= 2) return { a: hi, b: lo }; }
    }
    return op === '+' ? { a: 1434, b: 1286 } : { a: 5213, b: 2748 };
  }
  function twoStep(R) {
    for (var g = 0; g < 300; g++) {
      var form = pick(['-+', '+-', '--'], R), a = ri(214, 899, R), b = ri(102, 489, R), c = ri(102, 489, R), m = form[0] === '-' ? a - b : a + b, f = form[1] === '-' ? m - c : m + c;
      if (m < 100 || m > 999 || f < 10 || f > 999) continue;
      if (form[0] === '-' ? !bordersByHand(a, b).length : !carriesByHand(a, b)) continue;
      return { form: form, a: a, b: b, c: c, m: m, f: f };
    }
    return { form: '-+', a: 245, b: 128, c: 176, m: 117, f: 293 };
  }
  var TWO_ST = {
    '-+': function (t) { return 'A Riyadh Metro train has ' + t.a + ' people. At the next station ' + t.b + ' get off and ' + t.c + ' get on. How many are on the train now?'; },
    '+-': function (t) { return 'The AISR book fair had ' + t.a + ' books. ' + t.b + ' more arrived, then ' + t.c + ' were sold. How many books are left?'; },
    '--': function (t) { return 'A bakery in Mexico City baked ' + t.a + ' rolls. It sold ' + t.b + ' in the morning and ' + t.c + ' in the afternoon. How many rolls are left?'; }
  };
  fam.apply = {
    make: function (lv, R) {
      var q = { fam: 'apply', lv: lv, claim: 'apply' };
      if (lv === 4) {
        var t = twoStep(R); q.t = t; q.kind = 'twostep-story'; q.form = t.form; q.key = 'ap4:' + t.a + t.form + t.b + ',' + t.c;
        q.a = t.a; q.b = t.b; q.ans = t.f; q.places = dialFor(t.f); q.tools = [];
        q.text = TWO_ST[t.form](t); q.say = q.text;
        var op1 = t.form[0], op2 = t.form[1], s1 = op1 === '-' ? sfl(t.a, t.b) : addSim(t.a, t.b, { drop: addWork(t.a, t.b).carries }), wrongFirst = op2 === '-' ? s1 - t.c : s1 + t.c;
        q.check = function (v) { return v === t.f; };
        q.detect = function (v) {
          if (v === t.f) return null;
          if (v === wrongFirst) return op1 === '-' ? 'smaller-from-larger' : 'carry-not-added';
          if (v === t.m) return 'count-error';
          var e = Math.abs(v - t.f); return [1, 10, 100].indexOf(e) >= 0 ? 'slip' : e > 150 ? 'no-estimate' : 'count-error';
        };
        q.tip = function (tag) {
          if (tag === 'count-error') return 'There are two steps. First ' + (op1 === '-' ? 'take away ' + t.b : 'add ' + t.b) + ', then ' + (op2 === '-' ? 'take away ' + t.c : 'add ' + t.c) + '.';
          if (tag === 'no-estimate') return 'Estimate: about ' + r100(t.a) + ' ' + opS(op1) + ' ' + r100(t.b) + ' ' + opS(op2) + ' ' + r100(t.c) + ' = ' + (r100(t.a) + (op1 === '-' ? -1 : 1) * r100(t.b) + (op2 === '-' ? -1 : 1) * r100(t.c)) + '. Your answer should be close.';
          return tip(tag, t.a, op1, t.b) || tip('slip', t.a, op1, t.b);
        };
        q.explain = { steps: ['First: ' + t.a + ' ' + opS(op1) + ' ' + t.b + ' = ' + t.m + '.', 'Then: ' + t.m + ' ' + opS(op2) + ' ' + t.c + ' = ' + t.f + '.', 'So the answer is ' + t.f + '.'],
          fig: { node: function () { return stack([el(colHtml(t.a, t.b, op1, Object.assign({ ans: t.m, small: false }, op1 === '-' ? subMarks(t.a, t.b) : addMarks(t.a, t.b)))), el(colHtml(t.m, t.c, op2, Object.assign({ ans: t.f }, op2 === '-' ? subMarks(t.m, t.c) : addMarks(t.m, t.c))))]); } } };
        return q;
      }
      var op = lv === 1 ? '+' : R() < 0.5 ? '+' : '-', p = bigPair(op, R);
      q.kind = 'big-' + (op === '-' ? 'sub' : 'add'); q.form = op; q.key = 'ap' + lv + ':' + p.a + op + p.b;
      dialQ(q, p.a, op, p.b);
      q.text = 'Use the column method. What is ' + fmt(p.a) + ' ' + opS(op) + ' ' + fmt(p.b) + '?'; q.say = q.text.replace(/−/g, 'minus').replace(/\+/g, 'plus');
      var plain = null, model = function () { return [el(colHtml(p.a, p.b, op))]; };
      q.fig = lv === 1 ? { model: 'shown', node: function () { return stack(model()); } } : lv === 2 ? { model: 'reveal', reveal: true, node: function () { return revealNode(plain, model, '👀 Show me in columns'); } } : null;
      return q;
    },
    board: function (q, R) {
      if (q.lv === 4) {
        var t; for (var g = 0; g < 40; g++) { t = twoStep(R); if (t.form === q.form && t.a !== q.a) break; }
        var op1 = t.form[0], op2 = t.form[1], L = painter(t.a, t.b, op1, { n: 3, XS: [110, 160, 210], sx: 66, noHead: true }), Rt = painter(t.m, t.c, op2, { n: 3, XS: [430, 480, 530], sx: 386, noHead: true });
        function marks(P, a, op, b) { var ink = []; if (op === '+') Object.keys(addMarks(a, b).carry).forEach(function (k) { ink.push(P.carry(PK.indexOf(k))); }); else { var m = subMarks(a, b); Object.keys(m.carry).forEach(function (k) { ink = ink.concat(P.rewrite(PK.indexOf(k), m.carry[k])); }); } return ink; }
        var words = { '-+': ['people get off', 'people get on'], '+-': ['books arrive', 'books are sold'], '--': ['sold in the morning', 'sold in the afternoon'] }[t.form];
        return { title: 'Two steps', steps: [
          { say: 'A story with two steps: start with ' + t.a + ', then ' + t.b + ' ' + words[0] + ', then ' + t.c + ' ' + words[1] + '. Do one step at a time.', ink: [Tx(300, 40, t.a + ' ' + opS(op1) + ' ' + t.b + ' ' + opS(op2) + ' ' + t.c, 'lab')] },
          { say: 'First step: ' + t.a + ' ' + opS(op1) + ' ' + t.b + ' in columns. ' + opSteps(t.a, op1, t.b).slice(-1)[0], ink: L.base().concat(marks(L, t.a, op1, t.b), L.ansAll(t.m)) },
          { say: 'Second step: start from ' + t.m + '. ' + opSteps(t.m, op2, t.c).slice(-1)[0], ink: Rt.base().concat(marks(Rt, t.m, op2, t.c), Rt.ansAll(t.f)) },
          { say: 'So the answer is ' + t.f + '. Check: about ' + r100(t.a) + ' ' + opS(op1) + ' ' + r100(t.b) + ' ' + opS(op2) + ' ' + r100(t.c) + ', which is close.', ink: [Rt.ring(len(t.f)), Tx(300, 324, 'answer: ' + t.f, 'lab good')] }] };
      }
      var p = other(function (R) { return bigPair(q.form, R); }, q, R);
      return colBoard(p.a, q.form, p.b, { title: 'Four-digit numbers in columns' });
    },
    audit: function (q) {
      if (q.lv === 4) { var t = q.t, m = t.form[0] === '-' ? colDiff(t.a, t.b) : colSum(t.a, t.b), f = t.form[1] === '-' ? colDiff(m, t.c) : colSum(m, t.c); if (q.ans !== f) return 'two-step answer'; if ((q.text.match(/\d+/g) || []).map(Number).join() !== [t.a, t.b, t.c].join()) return 'story numbers'; return ''; }
      if (q.ans !== (q.op === '-' ? colDiff(q.a, q.b) : colSum(q.a, q.b))) return 'answer';
      if (q.a < 1000 || q.b < 1000) return 'four-digit numbers';
      if (q.lv === 1 && !(q.fig && q.fig.model === 'shown')) return 'level 1 shows the columns';
      if (q.lv === 2 && !(q.fig && q.fig.reveal)) return 'level 2 hides the columns';
      if (q.lv === 3 && q.fig) return 'level 3 symbols only';
      return '';
    }
  };

  // a skill made of one family: the score picks the level
  function skill(id, famName, title) {
    var F = fam[famName];
    G23Practice.register({ id: id, title: title,
      make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var q = F.make(lv, R); q.level = lv; return q; }, R, recent || []); },
      board: function (q, R) { return F.board(q, R); },
      audit: function (q) { if (q.level !== q.lv) return 'level'; if (/—/.test(q.text + (q.explain.steps || []).join(' '))) return 'em dash'; return F.audit(q); },
      boardAudit: boardAudit });
  }

  window.G23Alg = {
    ri: ri, pick: pick, shuffle: shuffle, fmt: fmt, lev: lev, fresh: fresh, dig: dig, len: len,
    addWork: addWork, subWork: subWork, addKind: addKind, subKind: subKind, detectAdd: detectAdd, detectSub: detectSub, sfl: sfl,
    colHtml: colHtml, colBoard: colBoard, boardAudit: boardAudit, fam: fam, skill: skill, colSum: colSum, colDiff: colDiff
  };
})();
