/* Decimal grid with a linked, zooming number line (Grade 5 decimals, 5.NBT.1, 5.NBT.3, 5.NBT.4; used by g5-decimals),
   plus modes 'add' and 'sub' (5.NBT.7, used by g5-dec-add): two amounts as pieces on a place-value mat, combined with
   trades or taken away with trades down, with the column record written live (see the block after state()).
   G23Fig.decgrid({ mode: 'add'|'sub', a, b, show: 'start'|'together'|'done', record, names, label }) draws it still.
   G23Tools.decgrid(cfg) -> { node, get(), set(example), lock(), onChange(fn), showNumbers() }
   One whole is a 10 × 10 square: a column is a tenth, a cell a hundredth, and a magnifier ("zoom") opens one hundredth
   cut into 10 strips for thousandths. The grid always fills in reading order (column by column, then the strips of the
   next cell), so a picture matches exactly one decimal. Under it a number line zooms to the interval of the finest place
   in use (0 to 1 in tenths; 0.4 to 0.5 in hundredths; 0.45 to 0.46 in thousandths), with the coarser line above and the
   zoomed piece joined to it. The decimal, its place names and its expanded form are written live.
   Two modes (cfg.mode):
     'build' (default) shade with the steppers (Ones, Tenths, Hundredths, Thousandths: − / +, 44 px), by tapping a tab
             above a column (fills up to that column) or a cell (fills up to that cell), or with the keyboard on the grid
             (← → a tenth, ↑ ↓ a hundredth, [ ] a thousandth). Crossing ten writes the regrouping: "10 hundredths make
             1 tenth" (0.09 + 0.01 = 0.10, never 0.010).
     'round' the number line only: cfg.value is rounded to cfg.to ('one' | 'tenth' | 'hundredth'). With cfg.zoom the
             line starts one place coarser (3 to 4 in tenths for 3.47 to the nearest tenth) without the point: the student
             picks the piece the number lives in (tap it, ◀ ▶ or the arrow keys) and presses Zoom in. Then the line shows
             the two benchmarks, the halfway mark and the point, and the student chooses "Round to 3.4" or "Round to 3.5".
             Exactly halfway rounds up, by convention.
   cfg (both): readout 'live' (default) | 'hidden' | 'toggle' (build: the written decimal; round: the distances to each
     benchmark; every look with 'toggle' counts in peeks).
   cfg (build): value (start, default 0), places 1 | 2 | 3 (finest place offered, default 2; 3 adds the magnifier),
     ones (most wholes, default 0: no Ones stepper), zoomOpen (start with the magnifier open), line (default true),
     words (default true: the word form under the decimal), lockPlaces: ['one', 'tenth', ...] (steppers hidden).
   get() -> build: { mode, milli, value, ones, tenths, hundredths, thousandths, cells, zoom, dec, word, expanded, places,
                     moves, regroups, peeks, log }   (milli is the value in thousandths, an integer: 0.45 -> 450)
            round: { mode, value, milli, to, unit, loM, hiM, halfM, nearerM, lo, hi, nearer, coarseLoM, stage ('zoom' |
                     'round' | 'done'), pick, zoomed, wrongZooms, roundedM, roundedTo, peeks, log }
   set(example): build { milli } | { value } | { ones, tenths, hundredths, thousandths } (+ zoom); round { roundedTo }
     (zooms in first) | { zoomed: true }. G23Tools.decgrid.state(cfg, example) gives the same state with no DOM.
   G23Fig.decgrid(cfg): a still picture (HTML). cfg.value, or cfg.values: [a, b] (two grids the same size, side by side,
     for comparing; cfg.names labels them), label (default true; false writes "?"), line (default true; one line holding
     every point), zoom (draw the magnifier when there are thousandths), caption; cfg.mode 'round' draws the rounding line
     (cfg.to, cfg.showHalf default true, cfg.showPoint default true, cfg.pointLabel e.g. '?', cfg.roundedTo marks a choice).
   Colours: ones navy, tenths blue, hundredths orange, thousandths green, in the grid, the readout and the place names,
   so the picture and the symbols read as one thing. */
(function () {
  'use strict';
  var COL = { one: '#254761', tenth: '#2F6DB5', hund: '#D9822B', thou: '#2E8B57', grid: '#C9D2DC', edge: '#5A6573', line: '#1F2A37', pt: '#B3261E', half: '#8A5A10' };
  var UNIT = { one: 1000, tenth: 100, hundredth: 10, thousandth: 1 };
  var PNAME = { one: 'ones', tenth: 'tenths', hundredth: 'hundredths', thousandth: 'thousandths' };
  var ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

  /* ---------- numbers (all in thousandths, as integers) ---------- */
  function toM(v) { return Math.round(+v * 1000); }
  function dpOf(m) { return m % 10 ? 3 : m % 100 ? 2 : m % 1000 ? 1 : 0; }
  // "0.45", "3.405", "2"; dp forces a number of places ("0.50")
  function fmt(m, dp) {
    if (dp == null) dp = dpOf(m);
    var neg = m < 0; m = Math.abs(m);
    var w = Math.floor(m / 1000), f = m % 1000, s = String(w);
    if (dp > 0) { var fs = ('00' + f).slice(-3).slice(0, dp); s += '.' + fs; }
    return (neg ? '−' : '') + s;
  }
  function w99(n) { return n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : ''); }
  function w999(n) { var h = Math.floor(n / 100), r = n % 100; if (!n) return 'zero'; return (h ? ONES[h] + ' hundred' + (r ? ' ' : '') : '') + (r ? w99(r) : ''); }
  // the word form: "forty-five hundredths", "three and four hundred five thousandths"
  function words(m, dp) {
    if (dp == null) dp = dpOf(m);
    var w = Math.floor(m / 1000), f = m % 1000;
    if (!dp) return w999(w);
    var num = Math.round(f / Math.pow(10, 3 - dp)), name = ['', 'tenth', 'hundredth', 'thousandth'][dp] + (num === 1 ? '' : 's');
    var fw = w999(num) + ' ' + name;
    return w ? w999(w) + ' and ' + fw : fw;
  }
  function digits(m) { return { o: Math.floor(m / 1000), t: Math.floor(m / 100) % 10, h: Math.floor(m / 10) % 10, k: m % 10 }; }
  // "3 + 0.4 + 0.005"
  function expanded(m) {
    var d = digits(m), p = [];
    if (d.o) p.push(String(d.o));
    if (d.t) p.push('0.' + d.t); if (d.h) p.push('0.0' + d.h); if (d.k) p.push('0.00' + d.k);
    return p.length ? p.join(' + ') : '0';
  }
  // "4 tenths 5 hundredths"
  function placeText(m, dp) {
    if (dp == null) dp = dpOf(m);
    var d = digits(m), out = [];
    if (d.o) out.push(d.o + (d.o === 1 ? ' one' : ' ones'));
    var L = [['t', 'tenth'], ['h', 'hundredth'], ['k', 'thousandth']];
    for (var i = 0; i < dp; i++) { var v = d[L[i][0]]; if (v || i < dp - 1 && out.length) out.push(v + ' ' + L[i][1] + (v === 1 ? '' : 's')); }
    return out.length ? out.join(' ') : '0';
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  /* ---------- the pure model ---------- */
  function placesOf(cfg) { var p = +cfg.places; return p === 1 || p === 3 ? p : 2; }
  function maxOf(cfg) { return (+cfg.ones || 0) * 1000 + (placesOf(cfg) === 3 ? 999 : placesOf(cfg) === 2 ? 990 : 900); }
  function roundInfo(cfg) {
    var to = UNIT[cfg.to] ? cfg.to : 'tenth', u = UNIT[to], m = toM(cfg.value), lo = Math.floor(m / u) * u, hi = lo + u, half = lo + u / 2, U = u * 10;
    return { to: to, u: u, m: m, lo: lo, hi: hi, half: half, nearer: m >= half ? hi : lo, U: U, cLo: Math.floor(m / U) * U, idx: Math.round((lo - Math.floor(m / U) * U) / u) };
  }
  function fresh(cfg) {
    if (cfg.mode === 'round') return { mode: 'round', zoomed: !cfg.zoom, pick: null, wrongZooms: 0, rounded: null, moves: 0 };
    var m = Math.max(0, Math.min(maxOf(cfg), toM(cfg.value || 0)));
    return { mode: 'build', m: m, zoom: !!cfg.zoomOpen || (placesOf(cfg) === 3 && m % 10 > 0), moves: 0, regroups: 0 };
  }
  var STEP = { 'one': 1000, 'tenth': 100, 'hund': 10, 'thou': 1 };
  // one action; returns '' or a note (why not, or the regrouping that just happened)
  function apply(M, cfg, a, arg) {
    if (M.mode === 'round') {
      var R = roundInfo(cfg);
      if (a === 'seg') { if (M.zoomed) return ''; M.pick = Math.max(0, Math.min(9, arg)); M.moves++; return ''; }
      if (a === 'left' || a === 'right') { if (M.zoomed) return ''; M.pick = M.pick == null ? (a === 'right' ? 0 : 9) : Math.max(0, Math.min(9, M.pick + (a === 'right' ? 1 : -1))); M.moves++; return ''; }
      if (a === 'zoom') {
        if (M.zoomed) return '';
        if (M.pick == null) return 'First choose the piece of the line where ' + fmt(R.m) + ' lives.';
        if (M.pick !== R.idx) { M.wrongZooms++; var pl = R.cLo + M.pick * R.u; return fmt(R.m) + ' is not between ' + fmt(pl, dpU(R.u)) + ' and ' + fmt(pl + R.u, dpU(R.u)) + '. Look at the ' + placeWord(R.u) + ' digit.'; }
        M.zoomed = true; M.moves++; return '';
      }
      if (a === 'out') { if (!cfg.zoom) return ''; M.zoomed = false; M.rounded = null; return ''; }
      if (a === 'lo' || a === 'hi') { if (!M.zoomed) return 'Zoom in first.'; M.rounded = a === 'lo' ? R.lo : R.hi; M.moves++; return ''; }
      return '';
    }
    var max = maxOf(cfg), P = placesOf(cfg), before = M.m, nm = null;
    if (a === 'clear') { M.m = 0; M.moves++; return ''; }
    if (a === 'zoom') { if (P === 3) M.zoom = !M.zoom; if (!M.zoom) M.m -= M.m % 10; return ''; }
    if (a === 'col') { var whole = M.m - M.m % 1000, c = Math.max(0, Math.min(9, arg)); nm = whole + (M.m % 1000 === (c + 1) * 100 ? c * 100 : (c + 1) * 100); }
    else if (a === 'cell') { var w0 = M.m - M.m % 1000, i = Math.max(0, Math.min(99, arg)), cur = Math.floor((M.m % 1000) / 10); nm = w0 + (cur === i + 1 ? i * 10 : (i + 1) * 10) + (cur === i + 1 ? 0 : M.m % 10); if (P < 2) return 'Use whole columns: these are tenths.'; }
    else if (a === 'strip') { if (P < 3) return ''; var k = Math.max(0, Math.min(9, arg)); nm = M.m - M.m % 10 + (M.m % 10 === k + 1 ? k : k + 1); }
    else {
      var mt = /^(one|tenth|hund|thou)([+-])$/.exec(a); if (!mt) return '';
      if ((mt[1] === 'hund' && P < 2) || (mt[1] === 'thou' && (P < 3 || !M.zoom)) || (mt[1] === 'one' && !(+cfg.ones))) return '';
      nm = M.m + (mt[2] === '+' ? 1 : -1) * STEP[mt[1]];
    }
    if (nm < 0) return 'There is nothing left to take away.';
    if (nm > max) return +cfg.ones ? 'That is as many wholes as this grid holds.' : 'That would be more than 1 whole.';
    M.m = nm; M.moves++;
    if (M.m % 10) M.zoom = true;
    // the regrouping, when a step crosses a ten
    var up = nm > before, note = '';
    if (Math.abs(nm - before) <= 100) {
      if (Math.floor(nm / 1000) !== Math.floor(before / 1000)) note = up ? '10 tenths make 1 whole.' : '1 whole is 10 tenths.';
      else if (Math.abs(nm - before) <= 10 && Math.floor(nm / 100) !== Math.floor(before / 100)) note = up ? '10 hundredths make 1 tenth.' : '1 tenth is 10 hundredths.';
      else if (Math.abs(nm - before) === 1 && Math.floor(nm / 10) !== Math.floor(before / 10)) note = up ? '10 thousandths make 1 hundredth.' : '1 hundredth is 10 thousandths.';
    }
    if (note) M.regroups++;
    return note;
  }
  function dpU(u) { return u >= 1000 ? 0 : u >= 100 ? 1 : u >= 10 ? 2 : 3; }
  function placeWord(u) { return u >= 1000 ? 'ones' : u >= 100 ? 'tenths' : u >= 10 ? 'hundredths' : 'thousandths'; }
  function snapshot(M, cfg, peeks, log) {
    var base = { mode: M.mode, peeks: peeks || 0, log: (log || []).slice() };
    if (M.mode === 'round') {
      var R = roundInfo(cfg), dp = dpU(R.u);
      return Object.assign(base, { value: R.m / 1000, milli: R.m, to: R.to, unit: R.u / 1000, loM: R.lo, hiM: R.hi, halfM: R.half, nearerM: R.nearer, lo: R.lo / 1000, hi: R.hi / 1000, nearer: R.nearer / 1000,
        loText: fmt(R.lo, dp), hiText: fmt(R.hi, dp), coarseLoM: R.cLo, stage: !M.zoomed ? 'zoom' : M.rounded == null ? 'round' : 'done', pick: M.pick, zoomed: M.zoomed, wrongZooms: M.wrongZooms,
        roundedM: M.rounded, roundedTo: M.rounded == null ? null : M.rounded / 1000, moves: M.moves });
    }
    var d = digits(M.m), P = placesOf(cfg);
    return Object.assign(base, { milli: M.m, value: M.m / 1000, ones: d.o, tenths: d.t, hundredths: d.h, thousandths: d.k, cells: d.t * 10 + d.h, zoom: M.zoom, places: P,
      dec: fmt(M.m), word: words(M.m), expanded: expanded(M.m), placeText: placeText(M.m), moves: M.moves, regroups: M.regroups });
  }
  function replay(cfg, ex) {
    var M = fresh(cfg); ex = ex || {};
    (ex.acts || []).forEach(function (x) { var a = Array.isArray(x) ? x[0] : x, n = Array.isArray(x) && typeof x[1] === 'number' && !/^(col|cell|strip|seg)$/.test(a) ? x[1] : 1, arg = Array.isArray(x) ? x[1] : null; for (var i = 0; i < n; i++) apply(M, cfg, a, arg); });
    if (M.mode === 'round') {
      if (ex.zoomed || ex.roundedTo != null || ex.roundedM != null) { M.zoomed = true; if (cfg.zoom) M.pick = roundInfo(cfg).idx; }
      if (ex.pick != null && !M.zoomed) M.pick = ex.pick;
      if (ex.roundedM != null) M.rounded = +ex.roundedM; else if (ex.roundedTo != null) M.rounded = toM(ex.roundedTo);
      return M;
    }
    var m = null;
    if (ex.milli != null) m = +ex.milli; else if (ex.value != null) m = toM(ex.value);
    else if (ex.tenths != null || ex.hundredths != null || ex.thousandths != null || ex.ones != null) m = (ex.ones || 0) * 1000 + (ex.tenths || 0) * 100 + (ex.hundredths || 0) * 10 + (ex.thousandths || 0);
    if (m != null) { M.m = Math.max(0, Math.min(maxOf(cfg), m)); if (M.m % 10) M.zoom = true; }
    if (ex.zoom != null && placesOf(cfg) === 3) M.zoom = !!ex.zoom || M.m % 10 > 0;
    if (ex.moves != null) M.moves = ex.moves;
    return M;
  }
  function state(cfg, ex) { cfg = cfg || {}; if (isAS(cfg)) return asSnap(asReplay(cfg, ex), cfg, 0, []); return snapshot(replay(cfg, ex), cfg, 0, []); }

  /* ---------- 'add' and 'sub': two amounts as pieces on a place-value mat (g5-dec-add, 5.NBT.7) ----------
     Pieces: a whole (a small grid of 10 columns), a tenth (a column of 10 cells), a hundredth (a cell), drawn to scale
     for tenths and hundredths, so 10 cells stacked are exactly one column. Counts are kept per place (o, t, h).
     add: 'combine' puts b's pieces with a's; 'trade-h' turns 10 hundredths into 1 tenth and 'trade-t' 10 tenths into 1
          whole, each allowed only when there are 10 or more. Done when combined and every place holds fewer than 10.
     sub: a's pieces only; 'take-h' / 'take-t' / 'take-o' take away b's digit in that place, allowed only when there are
          enough; 'unpack-t' (1 tenth → 10 hundredths) and 'unpack-o' (1 whole → 10 tenths) only when the place to the
          right is short of what still has to be taken. Done when every place is taken. */
  function isAS(cfg) { return cfg && (cfg.mode === 'add' || cfg.mode === 'sub'); }
  function toH(v) { return Math.round(+v * 100); }
  function dpStr(v) { var p = String(v).split('.'); return p[1] ? Math.min(2, p[1].length) : 0; }
  function hd(H) { return { T: Math.floor(H / 1000), o: Math.floor(H / 100), O: Math.floor(H / 100) % 10, t: Math.floor(H / 10) % 10, h: H % 10 }; }
  function fmtH(H, dp) { return fmt(H * 10, dp == null ? (H % 10 ? 2 : H % 100 ? 1 : 0) : dp); }
  function asInfo(cfg) {
    var A = toH(cfg.a || 0), B = toH(cfg.b || 0), sub = cfg.mode === 'sub';
    if (sub && B > A) { var t0 = A; A = B; B = t0; }
    return { sub: sub, A: A, B: B, a: hd(A), b: hd(B), dpA: dpStr(cfg.a || 0), dpB: dpStr(cfg.b || 0), W: sub ? A - B : A + B };
  }
  function asFresh(cfg) {
    var I = asInfo(cfg);
    if (!I.sub) return { mode: 'add', combined: false, o: 0, t: 0, h: 0, tradesH: 0, tradesT: 0, moves: 0 };
    return { mode: 'sub', o: I.a.o, t: I.a.t, h: I.a.h, taken: { o: I.b.o === 0, t: I.b.t === 0, h: I.b.h === 0 }, unT: 0, unO: 0, moves: 0 };
  }
  var PN = { o: ['whole', 'wholes'], t: ['tenth', 'tenths'], h: ['hundredth', 'hundredths'] };
  function pn(n, p) { return n + ' ' + PN[p][n === 1 ? 0 : 1]; }
  // what still has to be taken from each place (sub)
  function needs(M, I) { return { h: M.taken.h ? 0 : I.b.h, t: M.taken.t ? 0 : I.b.t, o: M.taken.o ? 0 : I.b.o }; }
  function asNext(M, I) { // the hint after a move: what to do next
    if (!I.sub) { if (!M.combined) return ''; if (M.h >= 10) return 'There are ' + M.h + ' hundredths: trade 10 of them for 1 tenth.'; if (M.t >= 10) return 'There are ' + M.t + ' tenths: trade 10 of them for 1 whole.'; return ''; }
    return '';
  }
  function asApply(M, cfg, a) {
    var I = asInfo(cfg), n;
    if (!I.sub) {
      if (a === 'combine') { if (M.combined) return ''; M.combined = true; M.o = I.a.o + I.b.o; M.t = I.a.t + I.b.t; M.h = I.a.h + I.b.h; M.moves++; return asNext(M, I) || 'Together: ' + fmtH(M.o * 100 + M.t * 10 + M.h) + '. No trades needed.'; }
      if (!M.combined) return 'First put them together.';
      if (a === 'trade-h') { if (M.h < 10) return 'You need 10 hundredths to make a tenth.'; M.h -= 10; M.t++; M.tradesH++; M.moves++; return '10 hundredths make 1 tenth. ' + asNext(M, I); }
      if (a === 'trade-t') { if (M.t < 10) return 'You need 10 tenths to make a whole.'; M.t -= 10; M.o++; M.tradesT++; M.moves++; return '10 tenths make 1 whole. ' + asNext(M, I); }
      return '';
    }
    var nd = needs(M, I), m = /^take-([oth])$/.exec(a);
    if (m) {
      var p = m[1]; if (M.taken[p]) return '';
      if (M[p] < nd[p]) return 'Only ' + pn(M[p], p) + ' here: you cannot take ' + nd[p] + '. Trade first.';
      M[p] -= nd[p]; M.taken[p] = true; M.moves++; return 'Took away ' + pn(nd[p], p) + '.';
    }
    if (a === 'unpack-t') {
      if (M.taken.h || M.h >= nd.h) return 'There are enough hundredths: no trade needed.';
      if (!M.t) return 'No tenths to trade. Trade a whole for 10 tenths first.';
      M.t--; M.h += 10; M.unT++; M.moves++; return '1 tenth is 10 hundredths. Now there are ' + M.h + ' hundredths.';
    }
    if (a === 'unpack-o') {
      n = nd.t + (!M.taken.h && M.h < nd.h ? 1 : 0);
      if (M.t >= n) return 'There are enough tenths: no trade needed.';
      if (!M.o) return 'No wholes to trade.';
      M.o--; M.t += 10; M.unO++; M.moves++; return '1 whole is 10 tenths. Now there are ' + M.t + ' tenths.';
    }
    return '';
  }
  function asSolve(M, cfg) { // the moves a student would make, from the right
    var I = asInfo(cfg), g = 0;
    if (!I.sub) { asApply(M, cfg, 'combine'); while (M.h >= 10 && g++ < 5) asApply(M, cfg, 'trade-h'); while (M.t >= 10 && g++ < 10) asApply(M, cfg, 'trade-t'); return; }
    if (!M.taken.h) { if (M.h < I.b.h) { if (!M.t) asApply(M, cfg, 'unpack-o'); asApply(M, cfg, 'unpack-t'); } asApply(M, cfg, 'take-h'); }
    if (!M.taken.t) { if (M.t < I.b.t) asApply(M, cfg, 'unpack-o'); asApply(M, cfg, 'take-t'); }
    if (!M.taken.o) asApply(M, cfg, 'take-o');
  }
  function asDone(M) { return M.mode === 'add' ? M.combined && M.h < 10 && M.t < 10 : M.taken.o && M.taken.t && M.taken.h; }
  function asReplay(cfg, ex) {
    var M = asFresh(cfg); ex = ex || {};
    (ex.acts || []).forEach(function (x) { asApply(M, cfg, Array.isArray(x) ? x[0] : x); });
    if (ex.together || ex.stage === 'together') asApply(M, cfg, 'combine');
    if (ex.done || ex.stage === 'done' || ex.resultM != null || ex.result != null) asSolve(M, cfg);
    if (ex.moves != null) M.moves = ex.moves;
    return M;
  }
  function asSnap(M, cfg, peeks, log) {
    var I = asInfo(cfg), done = asDone(M), H = M.o * 100 + M.t * 10 + M.h;
    var s = { mode: M.mode, op: I.sub ? '−' : '+', a: I.A / 100, b: I.B / 100, aM: I.A * 10, bM: I.B * 10, want: I.W / 100, wantM: I.W * 10,
      o: M.o, t: M.t, h: M.h, value: H / 100, milli: H * 10, stage: done ? 'done' : I.sub ? 'take' : M.combined ? 'trade' : 'start', done: done,
      result: done ? H / 100 : null, resultM: done ? H * 10 : null, moves: M.moves, peeks: peeks || 0, log: (log || []).slice(),
      eq: fmtH(I.A, I.dpA) + ' ' + (I.sub ? '−' : '+') + ' ' + fmtH(I.B, I.dpB) + ' = ' + (done ? fmtH(H, 2).replace(/\.?0+$/, '') || '0' : '?') };
    if (I.sub) Object.assign(s, { taken: Object.assign({}, M.taken), unT: M.unT, unO: M.unO, trades: M.unT + M.unO });
    else Object.assign(s, { combined: M.combined, tradesH: M.tradesH, tradesT: M.tradesT, trades: M.tradesH + M.tradesT });
    return s;
  }
  // pieces
  function wholeP(x, y, faded) { var s = R(x, y, 30, 30, faded ? '#fff' : COL.one, { stroke: faded ? '#9AA5B1' : COL.one, sw: 1.5 }); for (var i = 1; i < 10; i++) s += L(x + i * 3, y + 1, x + i * 3, y + 29, faded ? '#D5DBE2' : 'rgba(255,255,255,.45)', 0.6); return faded ? '<g opacity=".55">' + s + '</g>' : s; }
  function stripP(x, y, faded) { var s = R(x, y, 7, 70, faded ? '#fff' : COL.tenth, { stroke: faded ? '#9AA5B1' : COL.tenth, sw: 1 }); for (var i = 1; i < 10; i++) s += L(x, y + i * 7, x + 7, y + i * 7, faded ? '#D5DBE2' : 'rgba(255,255,255,.6)', 0.7); return faded ? '<g opacity=".55">' + s + '</g>' : s; }
  function cellP(x, y, faded) { var s = R(x, y, 7, 7, faded ? '#fff' : COL.hund, { stroke: faded ? '#9AA5B1' : '#fff', sw: 0.8 }); return faded ? '<g opacity=".55">' + s + '</g>' : s; }
  // rows: [{ o, t, h, gone: { o, t, h } (taken away: drawn faded), label, hlH, hlT (outline 10 to trade) }]
  function matSVG(rows) {
    var W = 344, OX = 46, TX = 162, HX = 274, s = '', y = 22, k;
    s += T(OX + 52, 13, 'ones', { s: 12, c: COL.one }) + T(TX + 50, 13, 'tenths', { s: 12, c: COL.tenth }) + T(HX + 34, 13, 'hundredths', { s: 12, c: '#C46F17' });
    rows.forEach(function (r, i) {
      var g = r.gone || { o: 0, t: 0, h: 0 }, no = r.o + g.o, nt = r.t + g.t, nh = r.h + g.h;
      var shownO = no > 6 ? 6 : no, rh = Math.max(Math.ceil(shownO / 3) * 34 - 4, Math.max(1, Math.ceil(nt / 10)) * 76 - 6, Math.max(1, Math.ceil(Math.ceil(nh / 10) / 6)) * 76 - 6, 70);
      if (i) s += L(4, y - 6, W - 4, y - 6, '#D5DBE2', 1.5, { dash: '5 4' });
      // the row's name: at the left edge, or beside the tenths when the row has no wholes (not adrift in an empty column)
      if (r.label) s += T(no ? 22 : TX - 38, y + rh / 2 + 5, r.label, { s: 13, w: 900, c: r.labelCol || COL.line });
      for (k = 0; k < shownO; k++) s += wholeP(OX + 2 + (k % 3) * 34, y + Math.floor(k / 3) * 34, no > 6 ? k >= Math.round(6 * r.o / no) : k >= r.o);
      if (no > 6) s += T(OX + 52, y + 64 + 14, (r.o === no ? '' : r.o + ' of ') + no + ' wholes', { s: 12, c: COL.one, paint: true });
      for (k = 0; k < nt; k++) s += stripP(TX + 2 + (k % 10) * 10, y + Math.floor(k / 10) * 76, k >= r.t);
      for (k = 0; k < nh; k++) { var st = Math.floor(k / 10); s += cellP(HX + 4 + (st % 6) * 11, y + Math.floor(st / 6) * 76 + (k % 10) * 7, k >= r.h); }
      if (r.hlH) s += '<rect x="' + (HX + 1.5) + '" y="' + (y - 3) + '" width="12" height="76" rx="3" fill="none" stroke="' + COL.pt + '" stroke-width="2.5" stroke-dasharray="5 3"/>';
      if (r.hlT) s += '<rect x="' + (TX - 1) + '" y="' + (y - 3) + '" width="103" height="76" rx="3" fill="none" stroke="' + COL.pt + '" stroke-width="2.5" stroke-dasharray="5 3"/>';
      y += rh + 12;
    });
    s += L(TX - 7, 18, TX - 7, y - 8, '#C9D2DC', 1.5) + L(HX - 6, 18, HX - 6, y - 8, '#C9D2DC', 1.5) + '<circle cx="' + (TX - 7) + '" cy="12" r="3.5" fill="' + COL.line + '"/>';
    return { svg: s, W: W, H: y - 4 };
  }
  function asRows(M, cfg, o) {
    var I = asInfo(cfg), names = (o && o.names) || cfg.names || [];
    if (!I.sub) {
      if (!M.combined) return [{ o: I.a.o, t: I.a.t, h: I.a.h, label: names[0] || fmtH(I.A, I.dpA), labelCol: COL.one }, { o: I.b.o, t: I.b.t, h: I.b.h, label: names[1] || fmtH(I.B, I.dpB), labelCol: '#6A3FA0' }];
      return [{ o: M.o, t: M.t, h: M.h, label: 'total', hlH: M.h >= 10, hlT: M.h < 10 && M.t >= 10 }];
    }
    var nd = needs(M, I), g = { o: M.taken.o ? I.b.o : 0, t: M.taken.t ? I.b.t : 0, h: M.taken.h ? I.b.h : 0 };
    return [{ o: M.o, t: M.t, h: M.h, gone: g, label: names[0] || fmtH(I.A, I.dpA) }];
  }
  // the column record: places lined up, the points in one column, empty places as zeros, the trades written
  function recordHTML(M, cfg, hidden) {
    var I = asInfo(cfg), big = Math.max(I.A, I.B, I.W, I.sub ? 0 : M.o * 100 + M.t * 10 + M.h) >= 1000, P = (big ? ['T'] : []).concat(['O', 't', 'h']);
    var CL = { T: 'dg-co', O: 'dg-co', t: 'dg-ct', h: 'dg-ch' };
    function cell(txt, cls) { return '<td class="' + (cls || '') + '">' + (txt == null ? '' : txt) + '</td>'; }
    function numRow(d, dp, H, sign, extra) {
      var r = '<tr' + (extra || '') + '>' + cell(sign || '', 'dg-op');
      P.forEach(function (p, i) {
        if (p === 't') r += cell('.', 'dg-pt' + (dp ? '' : ' dg-ghost'));
        var ghost = (p === 't' && dp < 1) || (p === 'h' && dp < 2), v = p === 'T' ? (d.T || '') : d[p];
        if (p === 'T' && !d.T) { r += cell(''); return; }
        r += cell(String(v), CL[p] + (ghost ? ' dg-ghost' : '') + (d.x && d.x[p] ? ' dg-x' : ''));
      });
      return r + '</tr>';
    }
    var h = '<table class="dg-rec" aria-label="Column method"><tr class="dg-rhead">' + cell('');
    P.forEach(function (p) { if (p === 't') h += cell(''); h += cell({ T: 'T', O: 'O', t: 't', h: 'h' }[p], CL[p]); });
    h += '</tr>';
    // the trades row
    var tr = {}, any = false;
    if (!I.sub) { if (M.tradesH) { tr.t = '1'; any = true; } if (M.tradesT) { tr.O = '1'; any = true; } }
    else {
      var topO = I.a.o - M.unO, topT = I.a.t + 10 * M.unO - M.unT, topH = I.a.h + 10 * M.unT;
      if (M.unO) { tr.O = String(topO % 10); if (big && Math.floor(topO / 10) !== I.a.T) tr.T = String(Math.floor(topO / 10) || ''); any = true; }
      if (M.unO || M.unT) { tr.t = String(topT); any = true; }
      if (M.unT) { tr.h = String(topH); any = true; }
    }
    h += '<tr class="dg-rtrade">' + cell('');
    P.forEach(function (p) { if (p === 't') h += cell(''); h += cell(tr[p] || (any ? '' : '&nbsp;'), CL[p]); });
    h += '</tr>';
    var da = hd(I.A); if (I.sub) { da.x = { O: !!M.unO, T: !!tr.T, t: !!(M.unO || M.unT), h: !!M.unT }; }
    h += numRow(da, I.dpA, I.A, '');
    h += numRow(hd(I.B), I.dpB, I.B, I.sub ? '−' : '+', ' class="dg-rb"');
    // the answer row
    var ans = '<tr class="dg-rans">' + cell('');
    var show = function (p) { if (I.sub) return !!M.taken[p === 'O' || p === 'T' ? 'o' : p]; return M.combined; };
    P.forEach(function (p) {
      if (p === 't') ans += cell(show('t') && show('O') || (I.sub ? M.taken.t || M.taken.h : M.combined) ? '.' : '', 'dg-pt');
      var v = '', cls = CL[p];
      if (show(p)) {
        if (p === 'h') { v = M.h; if (M.h >= 10) cls += ' dg-bad'; }
        else if (p === 't') { v = M.t; if (M.t >= 10) cls += ' dg-bad'; }
        else if (p === 'O') v = big ? M.o % 10 : M.o;
        else v = Math.floor(M.o / 10) || '';
        if (hidden && !asDone(M)) v = '?';
      }
      ans += cell(String(v), cls);
    });
    return h + ans + '</tr></table>';
  }
  function asStill(cfg) {
    var M = asReplay(cfg, { together: cfg.show === 'together', done: cfg.show === 'done' }), m = matSVG(asRows(M, cfg)), st = asSnap(M, cfg);
    var alt = cfg.alt || 'Pieces for ' + st.eq.replace('?', 'what number');
    return '<div class="dg dg-still dg-as"><svg class="dg-svg dg-mat" viewBox="0 0 ' + m.W + ' ' + m.H + '" role="img" aria-label="' + esc(alt) + '" style="max-width:' + Math.round(m.W * 1.2) + 'px">' + m.svg + '</svg>' +
      (cfg.record === false ? '' : recordHTML(M, cfg, cfg.label === false)) + (cfg.caption ? '<div class="dg-cap">' + cfg.caption + '</div>' : '') + '</div>';
  }
  function asTool(cfg, el) {
    var M = asFresh(cfg), I = asInfo(cfg), locked = false, subs = [], log = [], t0 = Date.now(), note = '', hidden = cfg.readout === 'hidden';
    var root = el('div', { 'class': 'dg dg-as dg-' + cfg.mode, role: 'group', 'aria-label': I.sub ? 'Take away on the place-value mat' : 'Add on the place-value mat' });
    var pic = el('div', { 'class': 'dg-pic dg-matbox' }), side = el('div', { 'class': 'dg-side' }), read = el('div', { 'class': 'dg-read', 'aria-live': 'polite' }), recBox = el('div', { 'class': 'dg-recbox' }), ctr = el('div', { 'class': 'dg-ctrls' }), noteEl = el('div', { 'class': 'dg-note', 'aria-live': 'polite' });
    root.appendChild(pic); side.appendChild(read); side.appendChild(recBox); side.appendChild(ctr); side.appendChild(noteEl); root.appendChild(side);
    var B = {};
    function btn(k, txt, aria) { B[k] = el('button', { type: 'button', 'class': 'dg-btn dg-asb', 'aria-label': aria || txt, text: txt, onclick: function () { act(k); } }); ctr.appendChild(B[k]); }
    if (!I.sub) { btn('combine', 'Put them together'); btn('trade-h', '10 hundredths → 1 tenth', 'Trade 10 hundredths for 1 tenth'); btn('trade-t', '10 tenths → 1 whole', 'Trade 10 tenths for 1 whole'); }
    else { btn('take-h', ''); btn('take-t', ''); btn('take-o', ''); btn('unpack-t', '1 tenth → 10 hundredths', 'Trade 1 tenth for 10 hundredths'); btn('unpack-o', '1 whole → 10 tenths', 'Trade 1 whole for 10 tenths'); }
    function logAct(a) { log.push({ a: a, ms: Date.now() - t0 }); if (log.length > 300) log.shift(); }
    function act(a) { if (locked) return; note = asApply(M, cfg, a); logAct(a); changed(); }
    function get() { return asSnap(M, cfg, 0, log); }
    function changed() { paint(); var st = get(); subs.forEach(function (f) { f(st); }); }
    function paint() {
      var st = asSnap(M, cfg), m = matSVG(asRows(M, cfg));
      pic.innerHTML = '<svg class="dg-svg dg-mat" viewBox="0 0 ' + m.W + ' ' + m.H + '" role="img" aria-label="' + esc(pn(M.o, 'o') + ', ' + pn(M.t, 't') + ', ' + pn(M.h, 'h')) + '">' + m.svg + '</svg>';
      read.innerHTML = '<b class="dg-dec dg-eqn">' + esc(hidden && !st.done ? st.eq.replace(/=.*$/, '= ?') : st.eq) + '</b>';
      recBox.innerHTML = recordHTML(M, cfg, hidden);
      if (!I.sub) {
        B.combine.hidden = M.combined; B['trade-h'].hidden = B['trade-t'].hidden = !M.combined || st.done;
        B['trade-h'].disabled = M.h < 10; B['trade-t'].disabled = M.t < 10;
      } else {
        var nd = needs(M, I);
        ['h', 't', 'o'].forEach(function (p) { var b = B['take-' + p]; b.hidden = M.taken[p]; b.textContent = 'Take away ' + pn(nd[p], p); b.setAttribute('aria-label', b.textContent); });
        B['unpack-t'].hidden = st.done || M.taken.h; B['unpack-o'].hidden = st.done || (M.taken.t && M.taken.h) || !M.o;
      }
      if (locked) [].forEach.call(ctr.querySelectorAll('button'), function (b) { b.disabled = true; });
      noteEl.textContent = note; noteEl.hidden = !note;
      ctr.hidden = locked || st.done; root.classList.toggle('dg-locked', locked);
    }
    paint();
    return {
      node: root, get: get, onChange: function (f) { subs.push(f); },
      set: function (ex) { M = asReplay(cfg, ex || {}); note = ''; logAct('set'); changed(); },
      lock: function () { locked = true; hidden = false; paint(); },
      showNumbers: function () { hidden = false; paint(); }
    };
  }

  /* ---------- pictures (SVG strings) ---------- */
  function T(x, y, txt, o) { o = o || {}; return '<text x="' + (+x).toFixed(1) + '" y="' + (+y).toFixed(1) + '" text-anchor="' + (o.a || 'middle') + '" font-size="' + (o.s || 14) + '" font-weight="' + (o.w || 800) + '" fill="' + (o.c || COL.line) + '"' + (o.paint ? ' paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round"' : '') + '>' + esc(txt) + '</text>'; }
  function R(x, y, w, h, fill, o) { o = o || {}; return '<rect x="' + (+x).toFixed(1) + '" y="' + (+y).toFixed(1) + '" width="' + (+w).toFixed(1) + '" height="' + (+h).toFixed(1) + '" fill="' + fill + '"' + (o.cls ? ' class="' + o.cls + '"' : '') + (o.data ? ' ' + o.data : '') + (o.stroke ? ' stroke="' + o.stroke + '" stroke-width="' + (o.sw || 1) + '"' : '') + '/>'; }
  function L(x1, y1, x2, y2, c, w, o) { o = o || {}; return '<line x1="' + (+x1).toFixed(1) + '" y1="' + (+y1).toFixed(1) + '" x2="' + (+x2).toFixed(1) + '" y2="' + (+y2).toFixed(1) + '" stroke="' + c + '" stroke-width="' + (w || 1) + '"' + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') + ' stroke-linecap="round"/>'; }
  // one whole grid holding the fraction part of m (f = m % 1000, or 1000 for a full whole). o: { x, y, c (cell px), tabs, live, target (outline the cell that holds thousandths) }
  function gridSVG(f, o) {
    var c = o.c, x0 = o.x, y0 = o.y, s = '', n = Math.floor(f / 10), k = f % 10, i, col, row;
    s += R(x0, y0, 10 * c, 10 * c, '#fff');
    for (i = 0; i < 100; i++) {
      col = Math.floor(i / 10); row = i % 10;
      var full = i < n && (col < Math.floor(n / 10)), fill = i < n ? (full ? COL.tenth : COL.hund) : null;
      if (fill) s += R(x0 + col * c, y0 + row * c, c, c, fill, { cls: 'dg-on' });
      if (o.live) s += R(x0 + col * c, y0 + row * c, c, c, 'transparent', { cls: 'dg-cell', data: 'data-cell="' + i + '"' });
    }
    if (k || o.target) { // thousandths: the next cell, filled k/10 from the top (strips)
      col = Math.floor(n / 10); row = n % 10;
      if (n < 100) { if (k) s += R(x0 + col * c, y0 + row * c, c, c * k / 10, COL.thou); s += R(x0 + col * c - 1, y0 + row * c - 1, c + 2, c + 2, 'none', { stroke: COL.thou, sw: 2.5 }); }
    }
    for (i = 1; i < 10; i++) { s += L(x0 + i * c, y0, x0 + i * c, y0 + 10 * c, COL.grid, 1); s += L(x0, y0 + i * c, x0 + 10 * c, y0 + i * c, COL.grid, 1); }
    // tenth boundaries are stronger once a column is full
    for (i = 1; i <= Math.floor(n / 10) && i < 10; i++) s += L(x0 + i * c, y0, x0 + i * c, y0 + 10 * c, '#fff', 2);
    s += R(x0, y0, 10 * c, 10 * c, 'none', { stroke: COL.edge, sw: 2 });
    return s;
  }
  // the magnifier: one hundredth cut into 10 strips, k shaded
  function zoomSVG(k, x0, y0, w, h, o) {
    o = o || {}; var s = R(x0, y0, w, h, '#fff', { stroke: COL.thou, sw: 2.5 }), sh = h / 10;
    for (var i = 0; i < 10; i++) { if (i < k) s += R(x0, y0 + i * sh, w, sh, COL.thou, { cls: 'dg-on' }); if (i) s += L(x0, y0 + i * sh, x0 + w, y0 + i * sh, COL.grid, 1); if (o.live) s += R(x0, y0 + i * sh, w, sh, 'transparent', { cls: 'dg-strip', data: 'data-strip="' + i + '"' }); }
    s += R(x0, y0, w, h, 'none', { stroke: COL.thou, sw: 2.5 });
    return s;
  }
  // a horizontal line from lo to hi (thousandths) with ticks every u; points [{ m, label, col, up }]; o: { x, y, w, labels: 'ends'|'all'|'none', hl: [a, b] highlight, half }
  function lineSVG(lo, hi, u, pts, o) {
    var X = function (m) { return o.x + (m - lo) / (hi - lo) * o.w; }, s = '', dp = dpU(u), n = Math.round((hi - lo) / u), i;
    if (o.hl) s += R(X(o.hl[0]), o.y - 9, X(o.hl[1]) - X(o.hl[0]), 18, o.hlCol || 'rgba(47,109,181,.18)', { stroke: o.hlStroke || 'none', sw: 2 });
    s += L(o.x - 6, o.y, o.x + o.w + 6, o.y, COL.line, 2.5);
    var thin = n * (Math.max(dp, o.dpMin || 0) + 2.2) * 7.5 > o.w;
    for (i = 0; i <= n; i++) {
      var m = lo + i * u, end = i === 0 || i === n, mid = n === 10 && i === 5;
      s += L(X(m), o.y - (end ? 11 : mid ? 9 : 6), X(m), o.y + (end ? 11 : mid ? 9 : 6), COL.line, end ? 2.5 : 1.5);
      var lab = (o.labels === 'all' && (!thin || i % 2 === 0)) || (o.labels !== 'none' && end) || (o.labels === 'ends-mid' && (end || mid));
      if (lab && (n <= 10 || end)) s += T(X(m), o.y + 27, m % 1000 === 0 ? String(m / 1000) : fmt(m, Math.max(dp, o.dpMin || 0)), { s: end ? 14 : 12, w: end ? 800 : 700, c: '#3B4654' });
    }
    if (o.half) { var hx = X((lo + hi) / 2); s += L(hx, o.y - 14, hx, o.y + 12, COL.half, 2.5, { dash: '4 3' }); s += T(hx, o.y + 29, o.halfLabel || 'halfway', { s: 12, c: COL.half, paint: true }); }
    (pts || []).forEach(function (p, j) {
      var px = X(p.m), up = p.up !== false;
      s += '<circle cx="' + px.toFixed(1) + '" cy="' + o.y + '" r="7" fill="' + (p.col || COL.pt) + '" stroke="#fff" stroke-width="2"/>';
      if (p.label) s += T(px, up ? o.y - 16 - (p.lift || 0) : o.y + 46 + (p.lift || 0), p.label, { s: 15, w: 900, c: p.col || COL.pt, paint: true });
    });
    return s;
  }
  // the level of the finest place in use: 1 tenths, 2 hundredths, 3 thousandths
  function levelOf(m, zoom) { return zoom || m % 10 ? 3 : m % 100 ? 2 : 1; }
  // two linked lines: the coarse one with the zoomed piece highlighted, and the zoomed piece below
  function zoomLines(m, level, W, top, opts) {
    opts = opts || {};
    var u = level === 3 ? 10 : level === 2 ? 100 : 1000, sub = u / 10, lo = Math.floor(m / u) * u, hi = lo + u, s = '', h;
    if (lo === m && m > 0 && level > 1 && !opts.keepLeft) { /* the point at the left end is fine */ }
    var pad = 26, w = W - 2 * pad, pt = [{ m: m, label: opts.label === false ? '?' : fmt(m), col: COL.pt }];
    if (level === 1) { s += lineSVG(lo, hi, sub, pt, { x: pad, y: top + 30, w: w, labels: 'all' }); h = top + 72; return { svg: s, h: h }; }
    var U = u * 10, cLo = Math.floor(m / U) * U, cHi = cLo + U, X = function (v) { return pad + (v - cLo) / U * w; };
    s += lineSVG(cLo, cHi, u, null, { x: pad, y: top + 16, w: w, labels: 'ends-mid', hl: [lo, hi], hlCol: 'rgba(179,38,30,.16)', hlStroke: COL.pt });
    var y2 = top + 84;
    // the dashed zoom lines start below the coarse line's numbers (along the same slant), so they never cross them
    var z0 = top + 26, z1 = top + 48, at = function (x0, x1) { return (x0 + (x1 - x0) * (z1 - z0) / (y2 - 12 - z0)).toFixed(1); };
    s += '<path d="M' + at(X(lo), pad) + ' ' + z1 + ' L' + pad + ' ' + (y2 - 12) + ' M' + at(X(hi), pad + w) + ' ' + z1 + ' L' + (pad + w) + ' ' + (y2 - 12) + '" stroke="' + COL.pt + '" stroke-width="1.5" stroke-dasharray="4 4" fill="none" opacity=".7"/>';
    s += lineSVG(lo, hi, sub, pt, { x: pad, y: y2, w: w, labels: 'ends' });
    return { svg: s, h: y2 + 34 };
  }
  // the interval used to show two or more numbers on one line
  function commonLine(ms) {
    var a = Math.min.apply(null, ms), b = Math.max.apply(null, ms), u;
    if (a === b) { u = Math.pow(10, 4 - Math.max(1, dpOf(a))); var lo0 = Math.floor(a / u) * u; return { lo: lo0, hi: lo0 + u, tick: u / 10 }; }
    if (Math.floor(a / 1000) !== Math.floor(b / 1000)) { var l1 = Math.floor(a / 1000) * 1000, h1 = Math.ceil(b / 1000) * 1000; if (h1 === l1) h1 += 1000; return { lo: l1, hi: h1, tick: h1 - l1 <= 2000 ? 100 : 1000 }; }
    var units = [1000, 100, 10];
    for (var i = 0; i < units.length; i++) { u = units[i]; if (u === 10 || Math.floor(a / (u / 10)) !== Math.floor(b / (u / 10))) break; }
    var lo = Math.floor(a / u) * u; return { lo: lo, hi: lo + u, tick: u / 10 };
  }
  function bigText(m, labeled, dp) { return labeled === false ? '?' : fmt(m, dp); }
  // the still picture of one or two numbers (build) or of a rounding line
  function stillHTML(cfg) {
    if (cfg.mode === 'round') return roundStill(cfg);
    if (isAS(cfg)) return asStill(cfg);
    var vals = (cfg.values || [cfg.value || 0]).map(toM), two = vals.length > 1, c = two ? 13 : 17, gw = 10 * c, gap = 24, s = '', W, H, i;
    var lab = cfg.label !== false, names = cfg.names || [], dps = cfg.dps || [];
    // each number: its wholes (small full squares) then its grid
    var blocks = vals.map(function (m) { var o = Math.floor(m / 1000), f = m % 1000; if (!f && o) { o--; f = 1000; } return { m: m, o: o, f: f, w: (o ? Math.min(o, 3) * (c * 3 + 6) + (o > 3 ? 26 : 0) : 0) + gw }; });
    var zoomW = !two && cfg.zoom !== false && vals[0] % 10 ? 70 : 0;
    W = blocks.reduce(function (t, b) { return t + b.w; }, 0) + (two ? gap : 0) + zoomW + 16; W = Math.max(W, 300);
    var x = (W - (blocks.reduce(function (t, b) { return t + b.w; }, 0) + (two ? gap : 0) + zoomW)) / 2, y = names.length ? 24 : 8;
    blocks.forEach(function (b, j) {
      if (names[j]) s += T(x + b.w / 2, 16, names[j], { s: 14, c: COL.one });
      for (i = 0; i < Math.min(b.o, 3); i++) { s += gridSVG(1000, { x: x, y: y + gw - c * 3, c: c * 0.3 }); x += c * 3 + 6; }
      if (b.o > 3) { s += T(x + 8, y + gw - 10, '×' + b.o, { s: 14, c: COL.one, a: 'start' }); x += 26; }
      s += gridSVG(b.f, { x: x, y: y, c: c });
      if (!two && b.f % 10 && zoomW) { var zx = x + gw + 26, cellCol = Math.floor(Math.floor(b.f / 10) / 10), cellRow = Math.floor(b.f / 10) % 10; s += L(x + (cellCol + 1) * c, y + cellRow * c, zx, y + 30, COL.thou, 1.5, { dash: '3 3' }); s += zoomSVG(b.f % 10, zx, y + 30, 40, 100); s += T(zx + 20, y + 146, 'zoom', { s: 12, c: COL.thou }); }
      s += T(x + gw / 2, y + gw + 24, bigText(b.m, lab, dps[j]), { s: 20, w: 900, c: COL.one });
      x += gw + gap;
    });
    H = y + gw + 34;
    if (cfg.line !== false) {
      if (two) {
        var cl = commonLine(vals), pts = vals.map(function (m, j) { return { m: m, label: lab ? (names[j] ? names[j] : fmt(m, dps[j])) : '?', col: j ? '#6A3FA0' : COL.pt, up: j === 0, lift: 0 }; });
        if (vals[0] === vals[1]) pts = [{ m: vals[0], label: lab ? fmt(vals[0], dps[0]) + ' = ' + fmt(vals[1], dps[1]) : '?', col: COL.pt }];
        s += lineSVG(cl.lo, cl.hi, cl.tick, pts, { x: 26, y: H + 30, w: W - 52, labels: (cl.hi - cl.lo) / cl.tick <= 10 ? 'all' : 'ends' });
        H += 84;
      } else { var z = zoomLines(vals[0], levelOf(vals[0], false), W, H, { label: lab }); s += z.svg; H = z.h; }
    }
    var alt = cfg.alt || (two ? 'Two decimal grids' : 'A decimal grid') + (lab ? ' showing ' + vals.map(function (m) { return fmt(m); }).join(' and ') : '');
    return '<div class="dg dg-still"><svg class="dg-svg" viewBox="0 0 ' + W.toFixed(0) + ' ' + H.toFixed(0) + '" role="img" aria-label="' + esc(alt) + '" style="max-width:' + Math.round(W * 1.15) + 'px">' + s + '</svg>' + (cfg.caption ? '<div class="dg-cap">' + cfg.caption + '</div>' : '') + '</div>';
  }
  function roundSVG(cfg, st, o) {
    o = o || {}; var Ri = roundInfo(cfg), W = 340, s = '', dp = dpU(Ri.u);
    if (!st.zoomed) {
      var hl = st.pick != null ? [Ri.cLo + st.pick * Ri.u, Ri.cLo + (st.pick + 1) * Ri.u] : null;
      s += lineSVG(Ri.cLo, Ri.cLo + Ri.U, Ri.u, o.showPoint ? [{ m: Ri.m, label: fmt(Ri.m) }] : null, { x: 22, y: 40, w: W - 44, labels: 'all', hl: hl, hlCol: 'rgba(179,38,30,.16)', hlStroke: COL.pt, dpMin: dp });
      if (o.live) for (var i = 0; i < 10; i++) { var x = 22 + i * (W - 44) / 10; s += R(x, 10, (W - 44) / 10, 64, 'transparent', { cls: 'dg-seg', data: 'data-seg="' + i + '"' }); }
      return { svg: s, W: W, H: 84 };
    }
    var pts = o.showPoint === false ? null : [{ m: Ri.m, label: o.pointLabel != null ? o.pointLabel : fmt(Ri.m) }];
    s += lineSVG(Ri.lo, Ri.hi, Ri.u / 10, pts, { x: 30, y: 74, w: W - 60, labels: 'none', half: o.showHalf !== false, halfLabel: 'halfway ' + fmt(Ri.half) });
    [[Ri.lo, 30], [Ri.hi, W - 30]].forEach(function (b) {
      var chosen = st.roundedM === b[0];
      s += '<rect x="' + (b[1] - 30) + '" y="90" width="60" height="28" rx="8" fill="' + (chosen ? '#EAF3FF' : '#fff') + '" stroke="' + (chosen ? COL.tenth : COL.edge) + '" stroke-width="' + (chosen ? 3 : 1.5) + '"/>' + T(b[1], 110, fmt(b[0], dp), { s: 17, w: 900, c: COL.one });
    });
    if (o.dist) { s += T(30, 140, fmt(Ri.m - Ri.lo) + ' away', { s: 13, w: 800, c: '#3B4654', a: 'start' }); s += T(W - 30, 140, fmt(Ri.hi - Ri.m) + ' away', { s: 13, w: 800, c: '#3B4654', a: 'end' }); }
    return { svg: s, W: W, H: o.dist ? 150 : 126 };
  }
  function roundStill(cfg) {
    var st = state(Object.assign({}, cfg, { zoom: false }), cfg.roundedTo != null ? { roundedTo: cfg.roundedTo } : {}), r = roundSVG(cfg, st, { showPoint: cfg.showPoint !== false, showHalf: cfg.showHalf !== false, dist: !!cfg.dist, pointLabel: cfg.pointLabel });
    return '<div class="dg dg-still"><svg class="dg-svg dg-rline" viewBox="0 0 ' + r.W + ' ' + r.H + '" role="img" aria-label="' + esc(cfg.alt || 'A number line from ' + st.loText + ' to ' + st.hiText) + '" style="max-width:' + Math.round(r.W * 1.4) + 'px">' + r.svg + '</svg>' + (cfg.caption ? '<div class="dg-cap">' + cfg.caption + '</div>' : '') + '</div>';
  }

  var TOOLS = window.G23Tools = window.G23Tools || {};
  var F = window.G23Fig = window.G23Fig || {};
  F.decgrid = function (cfg) { return stillHTML(cfg || {}); };

  function el(tag, a, kids) {
    var e = document.createElement(tag);
    if (a) for (var k in a) { var v = a[k]; if (v == null || v === false) continue; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }

  TOOLS.decgrid = function (cfg) {
    cfg = cfg || {};
    if (cfg.still) { var sn = el('div', { html: stillHTML(cfg) }).firstChild; return { node: sn, get: function () { return state(cfg, {}); }, set: function () { }, lock: function () { }, onChange: function () { } }; }
    if (isAS(cfg)) return asTool(cfg, el);
    var mode = cfg.mode === 'round' ? 'round' : 'build', M = fresh(cfg), locked = false, subs = [], log = [], t0 = Date.now(), peeks = 0, note = '';
    var readout = cfg.readout === 'hidden' || cfg.readout === 'toggle' ? cfg.readout : 'live', shown = readout === 'live';
    var P = placesOf(cfg), hide = cfg.lockPlaces || [];
    var root = el('div', { 'class': 'dg dg-' + mode + (P === 3 ? ' dg-p3' : ''), role: 'group', 'aria-label': mode === 'round' ? 'Number line for rounding' : 'Decimal grid: one whole is the big square' });
    var pic = el('div', { 'class': 'dg-pic', tabindex: '0', 'aria-label': mode === 'round' ? 'Number line. Left and right arrows choose a piece; Enter zooms in.' : 'Grid. Left and right arrows change tenths, up and down hundredths, square brackets thousandths.' });
    var side = el('div', { 'class': 'dg-side' }), read = el('div', { 'class': 'dg-read', 'aria-live': 'polite' }), ctr = el('div', { 'class': 'dg-ctrls' }), noteEl = el('div', { 'class': 'dg-note', 'aria-live': 'polite' });
    var lineBox = el('div', { 'class': 'dg-linebox' });
    root.appendChild(pic); side.appendChild(read); if (mode === 'build' && cfg.line !== false) side.appendChild(lineBox); side.appendChild(ctr); side.appendChild(noteEl); root.appendChild(side);
    var B = {};
    function btn(cls, txt, a, aria) { return el('button', { type: 'button', 'class': 'dg-btn ' + cls, 'aria-label': aria || txt, text: txt, onclick: function () { act(a); } }); }
    if (mode === 'build') {
      var rows = [['one', 'Ones', 'one'], ['tenth', 'Tenths', 'tenth'], ['hund', 'Hundredths', 'hund'], ['thou', 'Thousandths', 'thou']];
      rows.forEach(function (r) {
        if (r[0] === 'one' && !(+cfg.ones)) return; if (r[0] === 'hund' && P < 2) return; if (r[0] === 'thou' && P < 3) return;
        if (hide.indexOf(r[0] === 'hund' ? 'hundredth' : r[0] === 'thou' ? 'thousandth' : r[0]) >= 0) return;
        var row = el('div', { 'class': 'dg-step dg-s' + r[0] }, [btn('dg-pm', '−', r[0] + '-', r[1] + ': take one away'), el('span', { 'class': 'dg-slab', text: r[1] }), btn('dg-pm plus', '+', r[0] + '+', r[1] + ': add one')]);
        B[r[0]] = row; ctr.appendChild(row);
      });
      if (P === 3) { B.zoom = el('button', { type: 'button', 'class': 'dg-btn dg-zoom', text: '🔍 Zoom into a hundredth', onclick: function () { act('zoom'); } }); ctr.appendChild(B.zoom); }
    } else {
      if (cfg.zoom) { B.left = btn('dg-mv', '◀', 'left', 'Choose the piece to the left'); B.zin = btn('dg-zin', '🔍 Zoom in', 'zoom', 'Zoom into the chosen piece'); B.right = btn('dg-mv', '▶', 'right', 'Choose the piece to the right'); B.out = btn('dg-out', 'Zoom out', 'out', 'Zoom back out'); }
      B.lo = el('button', { type: 'button', 'class': 'dg-btn dg-rnd', onclick: function () { act('lo'); } }); B.hi = el('button', { type: 'button', 'class': 'dg-btn dg-rnd', onclick: function () { act('hi'); } });
      Object.keys(B).forEach(function (k) { ctr.appendChild(B[k]); });
    }
    if (readout === 'toggle') { B.peek = el('button', { type: 'button', 'class': 'dg-btn dg-peek', text: '👀 Show the numbers', onclick: function () { if (locked) return; shown = !shown; if (shown) { peeks++; logAct('peek'); } paint(); } }); ctr.appendChild(B.peek); }

    function logAct(a) { log.push({ a: a, ms: Date.now() - t0 }); if (log.length > 300) log.shift(); }
    function act(a, arg) { if (locked) return; note = apply(M, cfg, a, arg); logAct(a + (arg != null ? ':' + arg : '')); changed(); }
    function get() { return snapshot(M, cfg, peeks, log); }
    function changed() { paint(); var st = get(); subs.forEach(function (f) { f(st); }); }
    function paint() {
      var st = snapshot(M, cfg), html;
      if (mode === 'build') {
        var f = st.milli % 1000, c = 24, gw = 240, wholes = st.ones, zoomOn = P === 3 && st.zoom, wx = wholes ? Math.min(wholes, 3) * 30 + (wholes > 3 ? 28 : 0) + 6 : 0, W = wx + gw + (zoomOn ? 84 : 0) + 4, top = 34, s = '';
        // column tabs (tap: fill up to that column)
        for (var i = 0; i < 10; i++) s += '<g class="dg-tab" data-col="' + i + '"><rect x="' + (wx + i * c + 1) + '" y="2" width="' + (c - 2) + '" height="' + (top - 6) + '" rx="5" fill="' + (i < st.tenths ? COL.tenth : '#EEF3F8') + '"/>' + T(wx + i * c + c / 2, top - 11, String(i + 1), { s: 11, c: i < st.tenths ? '#fff' : '#56606E' }) + '</g>';
        for (var j = 0; j < Math.min(wholes, 3); j++) s += gridSVG(1000, { x: j * 30, y: top + gw - 26, c: 2.6 });
        if (wholes > 3) s += T(3 * 30 + 2, top + gw - 8, '×' + wholes, { s: 14, c: COL.one, a: 'start' });
        if (wholes) s += T(Math.min(wholes, 3) * 15, top + gw - 34, wholes === 1 ? '1 whole' : wholes + ' wholes', { s: 11, c: COL.one });
        s += gridSVG(f, { x: wx, y: top, c: c, live: !locked, target: zoomOn });
        if (zoomOn) { var n = Math.floor(f / 10), cc = Math.floor(n / 10), cr = n % 10, zx = wx + gw + 30; if (n < 100) s += L(wx + (cc + 1) * c, top + cr * c, zx, top + 40, COL.thou, 1.5, { dash: '3 3' }) + L(wx + (cc + 1) * c, top + (cr + 1) * c, zx, top + 200, COL.thou, 1.5, { dash: '3 3' }); s += zoomSVG(st.thousandths, zx, top + 40, 48, 160, { live: !locked }); s += T(zx + 24, top + 30, 'zoom ×10', { s: 11, c: COL.thou }); }
        html = '<svg class="dg-svg" viewBox="0 0 ' + W + ' ' + (top + gw + 4) + '" role="img" aria-label="Grid showing ' + esc(st.dec) + '">' + s + '</svg>';
        pic.innerHTML = html;
        if (cfg.line !== false) { var z = zoomLines(st.milli, levelOf(st.milli, zoomOn), 340, 0, { label: shown }); lineBox.innerHTML = '<svg class="dg-svg dg-line" viewBox="0 0 340 ' + z.h + '" role="img" aria-label="Number line">' + z.svg + '</svg>'; }
        read.innerHTML = shown ? '<b class="dg-dec">' + colourDec(st.milli) + '</b><span class="dg-words">' + esc(cfg.words === false ? st.placeText : st.word) + '</span><span class="dg-exp">' + esc(st.placeText) + (st.milli ? ' = ' + esc(st.expanded) : '') + '</span>' : '<b class="dg-dec">?</b><span class="dg-words">&nbsp;</span>';
        if (B.zoom) { B.zoom.textContent = st.zoom ? 'Close the zoom' : '🔍 Zoom into a hundredth'; B.zoom.setAttribute('aria-pressed', st.zoom ? 'true' : 'false'); }
        if (B.thou) B.thou.hidden = !st.zoom;
      } else {
        var Ri = roundInfo(cfg), r = roundSVG(cfg, st, { live: !locked, showPoint: st.zoomed || cfg.showPoint, dist: shown && st.zoomed && cfg.readout !== 'hidden' });
        pic.innerHTML = '<svg class="dg-svg dg-rline" viewBox="0 0 ' + r.W + ' ' + r.H + '" role="img" aria-label="' + esc(st.zoomed ? 'Number line from ' + st.loText + ' to ' + st.hiText + ' with ' + fmt(Ri.m) : 'Number line from ' + fmt(Ri.cLo, dpU(Ri.U)) + ' to ' + fmt(Ri.cLo + Ri.U, dpU(Ri.U))) + '">' + r.svg + '</svg>';
        read.innerHTML = !st.zoomed ? '<span class="dg-ask">Where is <b>' + fmt(Ri.m) + '</b>? Choose a piece, then zoom in.</span>' : st.roundedTo == null ? '<span class="dg-ask"><b>' + fmt(Ri.m) + '</b> to the nearest ' + (Ri.to === 'one' ? 'whole number' : Ri.to) + ': which end is nearer?</span>' : '<span class="dg-ask"><b>' + fmt(Ri.m) + '</b> rounds to <b class="dg-ans">' + fmt(st.roundedM, dpU(Ri.u)) + '</b></span>';
        B.lo.textContent = 'Round to ' + st.loText; B.hi.textContent = 'Round to ' + st.hiText;
        B.lo.hidden = B.hi.hidden = !st.zoomed;
        B.lo.classList.toggle('on', st.roundedM === st.loM); B.hi.classList.toggle('on', st.roundedM === st.hiM);
        ['left', 'zin', 'right'].forEach(function (k) { if (B[k]) B[k].hidden = st.zoomed; }); if (B.out) B.out.hidden = !st.zoomed;
        if (B.peek) B.peek.hidden = !st.zoomed;
      }
      [].forEach.call(ctr.querySelectorAll('button'), function (b) { b.disabled = locked; });
      if (B.peek) B.peek.textContent = shown ? '🙈 Hide the numbers' : '👀 Show the numbers';
      noteEl.textContent = note; noteEl.hidden = !note;
      ctr.hidden = locked; root.classList.toggle('dg-locked', locked);
    }
    function colourDec(m) {
      var s = fmt(m), parts = s.split('.'), cls = ['dg-ct', 'dg-ch', 'dg-ck'];
      return '<span class="dg-co">' + parts[0] + '</span>' + (parts[1] ? '.' + parts[1].split('').map(function (d, i) { return '<span class="' + cls[i] + '">' + d + '</span>'; }).join('') : '');
    }
    // pointer: tap a tab, a cell, a strip or (round) a piece of the line
    pic.addEventListener('click', function (e) {
      if (locked) return; var t = e.target, g = t.closest ? t.closest('[data-col],[data-cell],[data-strip],[data-seg]') : null; if (!g) return;
      if (g.hasAttribute('data-col')) act('col', +g.getAttribute('data-col'));
      else if (g.hasAttribute('data-cell')) act('cell', +g.getAttribute('data-cell'));
      else if (g.hasAttribute('data-strip')) act('strip', +g.getAttribute('data-strip'));
      else if (g.hasAttribute('data-seg')) act('seg', +g.getAttribute('data-seg'));
    });
    pic.addEventListener('keydown', function (e) {
      if (locked) return; var k = e.key, a = null;
      if (mode === 'build') a = { ArrowRight: 'tenth+', ArrowLeft: 'tenth-', ArrowUp: 'hund+', ArrowDown: 'hund-', ']': 'thou+', '[': 'thou-' }[k];
      else a = { ArrowRight: 'right', ArrowLeft: 'left', Enter: 'zoom', Home: 'lo', End: 'hi' }[k];
      if (a) { e.preventDefault(); act(a); }
    });
    paint();
    return {
      node: root, get: get, onChange: function (f) { subs.push(f); },
      set: function (ex) { M = replay(cfg, ex || {}); note = ''; logAct('set'); changed(); },
      lock: function () { locked = true; shown = true; paint(); },
      showNumbers: function () { shown = true; paint(); }
    };
  };
  TOOLS.decgrid.state = state;
  TOOLS.decgrid.fmt = fmt; TOOLS.decgrid.words = words; TOOLS.decgrid.expanded = expanded; TOOLS.decgrid.placeText = placeText;
})();
