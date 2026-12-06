/* Shared kit for the pv-round Practice to 100 skills (g23/practice/pv-round/*.js): rounding to the nearest ten and
   hundred, and estimating with rounded numbers (3.NBT.1). Exposed as window.G23PvRound. It holds the question makers
   of every family (between, half, ten, up, hundred, which, est, check) so each skill file and the mixed review make the
   same questions, plus the misconception tags of the pv-round lesson (ones-digit, truncates, halfway, wrong-place,
   not-benchmark, estimate-unrounded, estimate-off; also half-point and slip for practice slips), kind tips to the
   child, worked steps, pictures (the C3 vertical number line, G23Fig.vline: the bigger ten or hundred at the top) and
   whiteboards (the same vertical line drawn at the board, with the halfway flag and the roll to the nearer end).
   Levels (score 0-39, 40-69, 70-89, 90-100): 1 the line is shown; 2 the line sits behind "Show the number line";
   3 symbols only; 4 (gold) contexts and harder forms. After a miss, explain.fig always brings the line back.
   fam[x].make(lv, R) -> question; fam[x].board(q, R) -> worked example on different numbers of the same kind;
   fam[x].audit(q) -> '' or what is wrong (it re-derives the answer by distance, not by the kit's formula).
   Our own wording: no IXL text. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function low(n, u) { return Math.floor(n / u) * u; }
  function rnd(n, u) { return Math.floor((n + u / 2) / u) * u; } // a tie goes up
  function near(n, u) { var L = n - n % u, H = L + u; return n - L < H - n ? L : H; } // by distance (for audits)
  function onesRule(n) { var L = low(n, 100); return n % 10 >= 5 ? L + 100 : L; } // "look at the ones digit"
  function UN(u) { return u === 100 ? 'hundred' : 'ten'; }
  function UNS(u) { return u === 100 ? 'hundreds' : 'tens'; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function sp(t) { return t.replace(/°C/g, ' degrees').replace(/→/g, ' rounds to ').replace(/≈/g, ' is about ').replace(/−/g, ' minus ').replace(/ {2,}/g, ' ').trim(); }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  function dial(maxv) { return maxv >= 90 ? ['h', 't', 'o'] : ['t', 'o']; }
  var NAMES = ['Amara', 'Kenji', 'Zara', 'Mateo', 'Priya', 'Yusuf', 'Lina', 'Omar', 'Sofia', 'Arjun', 'Chen', 'Noura', 'Tariq', 'Aisha', 'Daniel', 'Haruto', 'Fatima', 'Leila', 'Kofi', 'Mei'];

  /* ---------- tips: short and kind, to the child (c = { n, u, L, H, M, A, ... }) ---------- */
  function tip(tag, c) {
    c = c || {};
    var n = c.n, u = c.u, A = c.A, L = c.L, H = c.H, M = c.M;
    var sideW = n == null || M == null ? '' : n === M ? 'exactly at' : n > M ? 'above' : 'below';
    return {
      'ones-digit': n != null ? 'For the nearest hundred the ones digit does not decide. Compare ' + n + ' with the halfway number ' + M + ': it is ' + sideW + ' it, so it rounds to ' + A + '.' : 'For the nearest hundred, compare with the halfway number (like 350), not the ones digit.',
      'truncates': n != null ? 'Rounding is not dropping digits. It can go up. ' + n + ' is nearer ' + A + ', so it rounds to ' + A + '.' : 'Rounding finds the nearer ten or hundred. Sometimes that is up.',
      'halfway': n != null && n === M ? n + ' is exactly halfway between ' + L + ' and ' + H + '. The rule is: halfway rounds up, so ' + n + ' → ' + H + '.' : 'A number exactly halfway rounds up. So 350 rounds to 400 and 45 rounds to 50.',
      'wrong-place': u === 100 ? 'The nearest hundred ends in 00, like 300 or 400. Check the question asks for hundreds.' : u === 10 ? 'The nearest ten ends in 0, like 340 or 350. Check the question asks for tens.' : 'Check whether the question asks for the nearest ten or the nearest hundred.',
      'not-benchmark': L != null ? 'Rounding gives a ' + UN(u) + ' next to the number: ' + L + ' or ' + H + '. Count by ' + UNS(u) + ' to find the one just below and the one just above.' : 'Rounding gives a ten or a hundred next to the number.',
      'half-point': L != null ? 'Halfway is the same distance from both ends. ' + M + ' is ' + u / 2 + ' up from ' + L + ' and ' + u / 2 + ' down from ' + H + '.' : 'Halfway is the same distance from both ends.',
      'estimate-unrounded': c.ra != null ? 'An estimate uses round numbers. Round first: ' + c.ra + ' ' + c.op + ' ' + c.rb + ' is easy to work out in your head.' : 'Round each number first, then add or subtract the round numbers.',
      'estimate-off': c.est != null ? 'Round both numbers: ' + c.ra + ' ' + c.op + ' ' + c.rb + ' = ' + c.est + '. ' + (c.close ? c.given + ' is close to ' + c.est + ', so it is reasonable.' : c.given + ' is far from ' + c.est + ', so something went wrong.') : 'Work out a quick estimate and compare the answer with it.',
      'slip': c.ra != null ? 'Check each step: ' + c.ra + ' ' + c.op + ' ' + c.rb + ' = ' + A + '.' : n != null && M != null ? 'Check with the halfway number: ' + n + ' is ' + sideW + ' ' + M + ', so ' + n + ' → ' + A + '.' : A != null ? 'So close! Check again: the answer is ' + A + '.' : 'So close! Check each step again.'
    }[tag] || '';
  }
  function ctxOf(n, u) { var L = low(n, u); return { n: n, u: u, L: L, H: L + u, M: L + u / 2, A: rnd(n, u) }; }
  // give a question its check/detect/tip: the right answer is never tagged and every wrong answer gets a tag with a tip
  function finish(q, det, ctx) {
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; var t = det(v); return t && tip(t, ctx) ? t : 'slip'; };
    q.tip = function (tag) { return tip(tag, ctx) || tip('slip', ctx); };
    q.ctx = ctx; q.tools = []; return q;
  }
  // what a wrong rounding might mean (the lesson's detective)
  function detectRound(n, u) {
    var A = rnd(n, u), L = low(n, u), H = L + u, M = L + u / 2;
    return function (v) {
      if (v === L && A === H && n === M) return 'halfway';
      if (u === 100 && v === onesRule(n)) return 'ones-digit';
      if (u === 100 && v === low(n, 10) && v !== n) return 'ones-digit';
      if ((u === 100 && v % 10 === 0 && v % 100 !== 0) || (u === 10 && v === rnd(n, 100) && v !== L && v !== H)) return 'wrong-place';
      if (v === L && A === H) return 'truncates';
      if (v % u !== 0) return 'not-benchmark';
      return 'slip';
    };
  }

  /* ---------- pictures: the vertical number line, still (built only when shown) ---------- */
  function lineNode(cfgs, tall) {
    var d = document.createElement('div'), two = cfgs.length > 1, phone = window.innerWidth < 520, h = window.innerHeight;
    d.className = 'rnd-fig'; d.style.cssText = 'display:flex;justify-content:center;align-items:flex-start;gap:12px;width:100%';
    cfgs.forEach(function (c) {
      var w = document.createElement('div'); w.innerHTML = window.G23Fig && G23Fig.vline ? G23Fig.vline(c) : '';
      var v = w.firstElementChild; if (!v) return;
      var col = v.querySelector('.vl-col'); if (col) col.style.height = (two ? (phone ? 150 : 200) : tall ? (phone ? 270 : h < 800 ? 250 : 290) : phone ? 170 : h < 800 ? 230 : 270) + 'px';
      if (two) v.style.width = phone ? '150px' : '180px';
      d.appendChild(v);
    });
    return d;
  }
  function lineFig(cfgs, tall) { return { model: 'line', cfgs: cfgs, node: function () { return lineNode(cfgs, tall); } }; }
  // the model on request: the line sits behind a button (level 2)
  function revealFig(cfgs, tall) {
    return { model: 'line', cfgs: cfgs, reveal: true, node: function () {
      var box = document.createElement('div'), b = document.createElement('button');
      box.className = 'rnd-reveal'; box.style.cssText = 'width:100%;text-align:center';
      b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = '👀 Show the number line';
      b.onclick = function () { b.remove(); box.appendChild(lineNode(cfgs, tall)); };
      box.appendChild(b); return box;
    } };
  }
  function figFor(lv, cfgs, tall) { return lv === 1 ? lineFig(cfgs, tall) : lv === 2 ? revealFig(cfgs, tall) : null; }
  function roundCfg(n, u) { var L = low(n, u); return { lo: L, hi: L + u, value: n, showHalf: true }; }
  function betweenCfg(n, u) { var L = low(n, u), lo = Math.max(0, L - u); return { lo: lo, hi: L + 2 * u, step: u, labelEvery: 1, value: n }; }
  function halfCfg(L, u) { return { lo: L, hi: L + u, value: L, mark: false }; }
  // the numbers that round to T: from one halfway mark to the other (the worked answer)
  function zoneCfg(T, u) { return { lo: T - u / 2, hi: T + u / 2, step: u / 10, labelEvery: 5, value: T, mark: false }; }
  function whichCfg(T, u) { return { lo: T - u, hi: T + u, step: u / 10, labelEvery: 5, value: T, mark: false }; }
  // the level rule every family shares: 1 shown, 2 behind a button, 3 and 4 none; the worked answer always has it
  function figAudit(q) {
    if (q.lv === 1 && !(q.fig && !q.fig.reveal)) return 'level 1 should show the line';
    if (q.lv === 2 && !(q.fig && q.fig.reveal)) return 'level 2 should hide the line behind a button';
    if (q.lv >= 3 && q.fig) return 'level ' + q.lv + ' should have no picture';
    if (!q.explain || !q.explain.fig) return 'no model after a miss';
    return '';
  }

  /* ---------- whiteboard: a vertical line drawn at the board (left), the symbols on the right ---------- */
  var VX = 150, YT = 52, YB = 300, RX = 430;
  function T(x, y, s, cls, anchor) { return { t: 'text', x: x, y: y, 'text-anchor': anchor || 'middle', cls: cls || 'lab', txt: String(s) }; }
  function vY(v, lo, hi) { return Math.round(YB - (v - lo) / (hi - lo) * (YB - YT)); }
  function vAxis(lo, hi, step, labs) {
    var ink = [{ t: 'line', x1: VX, y1: YT - 14, x2: VX, y2: YB + 14, cls: 'axis' }];
    for (var v = lo; v <= hi + 1e-9; v += step) { var y = vY(v, lo, hi), big = labs.indexOf(v) >= 0; ink.push({ t: 'line', x1: VX - (big ? 16 : 8), y1: y, x2: VX + (big ? 16 : 8), y2: y, cls: 'axis' }); }
    labs.forEach(function (v) { ink.push(T(VX - 26, vY(v, lo, hi) + 9, v, 'lab', 'end')); });
    return ink;
  }
  function vFlag(M, lo, hi) { var y = vY(M, lo, hi); return [{ t: 'line', x1: VX - 44, y1: y, x2: VX + 10, y2: y, cls: 'hop back' }, { t: 'path', d: 'M' + (VX - 44) + ' ' + y + ' L' + (VX - 62) + ' ' + (y - 9) + ' L' + (VX - 62) + ' ' + (y + 9) + ' L' + (VX - 44) + ' ' + y, cls: 'hop back' }, T(VX - 70, y + 8, M, 'small red', 'end')]; }
  function vCard(n, lo, hi) { var y = vY(n, lo, hi); return [{ t: 'circle', cx: VX, cy: y, r: 9, cls: 'dotmark' }, T(VX + 24, y + 9, n, 'lab', 'start')]; }
  function vRoll(n, A, lo, hi) {
    var y1 = vY(n, lo, hi), y2 = vY(A, lo, hi), x = VX + 100, d = y2 < y1 ? 1 : -1, ye = y2 + d * 12;
    return [{ t: 'line', x1: x, y1: y1, x2: x, y2: ye, cls: 'hop' }, { t: 'path', d: 'M' + (x - 10) + ' ' + (ye + d * 12) + ' L' + x + ' ' + ye + ' L' + (x + 10) + ' ' + (ye + d * 12), cls: 'hop' }, { t: 'circle', cx: VX, cy: y2, r: 10, cls: 'dotmark good' }];
  }
  function ringBox(x, y, w, h) { return { t: 'rect', x: x, y: y, width: w, height: h, rx: 12, cls: 'ring' }; }
  // a small line for one number of an estimate (two side by side on the left)
  function miniLine(n, u, x0, top, bot) {
    var L = low(n, u), H = L + u, M = L + u / 2, A = rnd(n, u), Y = function (v) { return Math.round(bot - (v - L) / u * (bot - top)); };
    var ink = [{ t: 'line', x1: x0, y1: top - 10, x2: x0, y2: bot + 10, cls: 'axis' }];
    [L, H].forEach(function (v) { ink.push({ t: 'line', x1: x0 - 12, y1: Y(v), x2: x0 + 12, y2: Y(v), cls: 'axis' }, T(x0 - 18, Y(v) + 8, v, 'small', 'end')); });
    ink.push({ t: 'line', x1: x0 - 14, y1: Y(M), x2: x0 + 14, y2: Y(M), cls: 'hop back' });
    ink.push({ t: 'circle', cx: x0, cy: Y(n), r: 8, cls: 'dotmark' }, T(x0 + 16, Y(n) + 8, n, 'small', 'start'));
    ink.push({ t: 'circle', cx: x0, cy: Y(A), r: 11, cls: 'ring' });
    return ink;
  }
  function boardAudit(B) {
    if (!B || B.steps.length < 3 || B.steps.length > 6) return (B ? B.steps.length : 0) + ' steps';
    var size = { big: 46, lab: 28, small: 22, tick: 20 };
    for (var s = 0; s < B.steps.length; s++) for (var k = 0; k < B.steps[s].ink.length; k++) {
      var sh = B.steps[s].ink[k], bad = false;
      if (sh.t === 'rect') bad = sh.x < 0 || sh.y < 0 || sh.x + sh.width > 600 || sh.y + sh.height > 340;
      else if (sh.t === 'line') bad = [sh.x1, sh.x2].some(function (x) { return x < 0 || x > 600; }) || [sh.y1, sh.y2].some(function (y) { return y < 0 || y > 340; });
      else if (sh.t === 'circle') bad = sh.cx - sh.r < 0 || sh.cx + sh.r > 600 || sh.cy - sh.r < 0 || sh.cy + sh.r > 340;
      else if (sh.t === 'path') { var nums = (sh.d.match(/-?\d+(\.\d+)?/g) || []).map(Number); for (var i = 0; i + 1 < nums.length; i += 2) if (nums[i] < 0 || nums[i] > 600 || nums[i + 1] < 0 || nums[i + 1] > 340) bad = true; }
      else if (sh.t === 'text') {
        var fs = size[(sh.cls || 'lab').split(' ')[0]] || 30, w = String(sh.txt).length * fs * 0.5, a = sh['text-anchor'] || 'middle';
        var x0 = a === 'start' ? sh.x : a === 'end' ? sh.x - w : sh.x - w / 2;
        bad = x0 < 0 || x0 + w > 600 || sh.y - fs * 0.75 < 0 || sh.y > 340;
      }
      if (bad) return 'shape outside the board: ' + JSON.stringify(sh);
    }
    return '';
  }
  // a different example of the same family and level (never the student's own numbers)
  function other(make, q, R) { for (var g = 0; g < 60; g++) { var e = make(q.lv, R, q.form); if (e.key !== q.key && e.n !== q.n) return e; } return make(q.lv, R, q.form); }

  // the rounding worked steps (text) and the board for one number
  function roundSteps(n, u) {
    var L = low(n, u), H = L + u, M = L + u / 2, A = rnd(n, u);
    return [n + ' is between ' + L + ' and ' + H + '.', 'Halfway between them is ' + M + '.',
      n === M ? n + ' is exactly halfway, and halfway rounds up.' : n + ' is ' + (n > M ? 'above' : 'below') + ' ' + M + ', so it is nearer ' + A + '.',
      'So ' + n + ' → ' + A + '.'];
  }
  function roundBoard(n, u, critique) {
    var L = low(n, u), H = L + u, M = L + u / 2, A = rnd(n, u), steps = [];
    steps.push({ say: 'Let’s round ' + n + ' to the nearest ' + UN(u) + '.', ink: [T(RX, 74, n + ' → nearest ' + UN(u), 'lab')] });
    steps.push({ say: n + ' is between ' + L + ' and ' + H + '. Draw a line with ' + H + ' at the top and ' + L + ' at the bottom.', ink: vAxis(L, H, u / 10, [L, H]).concat([T(RX, 130, 'between ' + L + ' and ' + H, 'small')]) });
    steps.push({ say: 'Halfway between ' + L + ' and ' + H + ' is ' + M + '. Put a flag there.', ink: vFlag(M, L, H).concat([T(RX, 168, 'halfway: ' + M, 'small red')]) });
    steps.push({ say: 'Now put ' + n + ' on the line. It is ' + (n === M ? 'right on the flag.' : (n > M ? 'above' : 'below') + ' the flag.'), ink: vCard(n, L, H) });
    steps.push({ say: n === M ? 'Exactly halfway rounds up. So ' + n + ' rolls up to ' + H + '.' : n + ' is nearer ' + A + ', so it rolls ' + (A === H ? 'up' : 'down') + ' to ' + A + '.', ink: vRoll(n, A, L, H).concat([T(RX, 236, n + ' → ' + A, 'big good'), ringBox(RX - 130, 192, 260, 60)]) });
    if (critique) steps.push({ say: critique.say, ink: [T(RX, 300, critique.txt, 'lab red')] });
    return steps;
  }

  var fam = {};

  /* ================= BETWEEN: the two tens or hundreds a number sits between ================= */
  function nBetween(lv, R, u) {
    for (var g = 0; g < 100; g++) {
      var n = u === 10 ? (lv === 1 && R() < 0.4 ? ri(12, 89, R) : ri(101, 989, R)) : ri(101, 899, R);
      if (n % u === 0 || (u === 10 && n % 10 === 5 && lv < 3)) continue;
      if (lv === 4 && R() < 0.6) { // harder: a zero in the tens, or next to a hundred
        n = u === 100 ? ri(1, 8, R) * 100 + ri(1, 9, R) : ri(1, 9, R) * 100 + (R() < 0.5 ? ri(1, 9, R) : 90 + ri(1, 9, R)); if (n % u === 0 || n > 989) continue;
      }
      return n;
    }
    return u === 10 ? 347 : 468;
  }
  fam.between = {
    make: function (lv, R) {
      var u = lv <= 2 ? 10 : R() < 0.5 ? 10 : 100, n = nBetween(lv, R, u), L = low(n, u), H = L + u, c = ctxOf(n, u);
      var q = { fam: 'between', kind: 'between', lv: lv, n: n, u: u, key: 'btw-' + u + '-' + n, input: 'choice' };
      var opts = [{ t: L + ' and ' + H, ok: true }];
      if (u === 10) opts.push({ t: low(n, 100) + ' and ' + (low(n, 100) + 100), tag: 'wrong-place' });
      else opts.push({ t: low(n, 10) + ' and ' + (low(n, 10) + 10), tag: 'wrong-place' });
      opts.push(R() < 0.5 && n + u <= 999 ? { t: n + ' and ' + (n + u), tag: 'not-benchmark' } : L - u >= 0 && R() < 0.5 ? { t: (L - u) + ' and ' + L, tag: 'not-benchmark' } : { t: H + ' and ' + (H + u), tag: 'not-benchmark' });
      var seen = {}; opts = opts.filter(function (o) { if (seen[o.t]) return false; seen[o.t] = 1; return true; });
      if (opts.length < 3) opts.push({ t: (L + u) + ' and ' + (H + u), tag: 'not-benchmark' });
      opts = shuffle(opts, R); q.opts = opts;
      q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
      var ctxT = lv === 4 ? pick([function () { return 'The Riyadh Metro carried ' + n + ' people this morning. '; }, function () { return pick(NAMES, R) + '’s school in Nairobi has ' + n + ' books. '; }, function () { return 'A plane to Jakarta has ' + n + ' seats. '; }], R)() : '';
      q.text = ctxT + 'Which two ' + UNS(u) + ' is ' + n + ' between?'; q.say = sp(q.text);
      q.fig = figFor(lv, [betweenCfg(n, u)]);
      q.explain = { steps: ['Count by ' + UNS(u) + ': ' + [L - u, L, H, H + u].filter(function (v) { return v >= 0; }).join(', ') + '.', n + ' is more than ' + L + ' and less than ' + H + '.', 'So ' + n + ' is between ' + L + ' and ' + H + '.'], fig: lineFig([betweenCfg(n, u)]) };
      return finish(q, function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : 'slip'; }, c);
    },
    board: function (q, R) {
      var e = other(fam.between.make, q, R), n = e.n, u = e.u, L = low(n, u), H = L + u, lo = Math.max(0, L - u), hi = H + u, labs = [];
      for (var v = lo; v <= hi; v += u) labs.push(v);
      return { title: 'Which two ' + UNS(u) + '?', steps: [
        { say: 'Which two ' + UNS(u) + ' is ' + n + ' between?', ink: [T(RX, 74, n + ': which two ' + UNS(u) + '?', 'lab')] },
        { say: 'Count by ' + UNS(u) + ' up the line: ' + labs.join(', ') + '.', ink: vAxis(lo, hi, u, labs) },
        { say: n + ' is more than ' + L + ' and less than ' + H + '. Put it on the line.', ink: vCard(n, lo, hi).concat([T(RX, 150, L + ' < ' + n + ' < ' + H, 'lab')]) },
        { say: 'So ' + n + ' is between ' + L + ' and ' + H + '. When we round, it goes to one of these two.', ink: [ringBox(VX - 120, vY(H, lo, hi) - 22, 240, vY(L, lo, hi) - vY(H, lo, hi) + 44), T(RX, 240, L + ' and ' + H, 'big good')] }] };
    },
    audit: function (q) {
      var L = q.n - q.n % q.u; if (q.choices[q.ans] !== L + ' and ' + (L + q.u)) return 'key';
      if (q.lv <= 2 && q.u !== 10) return 'levels 1-2 use tens';
      return figAudit(q);
    }
  };

  /* ================= HALF: the halfway number between two tens or hundreds ================= */
  fam.half = {
    make: function (lv, R) {
      var u = lv === 1 ? (R() < 0.7 ? 10 : 100) : R() < 0.5 ? 10 : 100, L, n = null;
      if (lv === 4) { do { n = ri(101, 949, R); } while (n % u === 0); L = low(n, u); }
      else L = u === 10 ? (R() < 0.3 ? ri(1, 9, R) * 10 : ri(10, 98, R) * 10) : ri(1, 8, R) * 100;
      var H = L + u, M = L + u / 2, c = { u: u, L: L, H: H, M: M, A: M };
      var q = { fam: 'half', kind: 'half', lv: lv, u: u, L: L, n: n, ans: M, places: dial(H), key: 'half-' + u + '-' + L + (n ? '-' + n : '') };
      if (n != null) { q.form = 'of'; q.text = 'To round ' + n + ' to the nearest ' + UN(u) + ', what is the halfway number?'; }
      else q.text = 'What number is halfway between ' + L + ' and ' + H + '?';
      q.say = sp(q.text);
      q.fig = figFor(lv, [halfCfg(L, u)]);
      q.explain = { steps: (n != null ? [n + ' is between ' + L + ' and ' + H + '.'] : []).concat(['From ' + L + ' to ' + H + ' is ' + u + '. Half of ' + u + ' is ' + u / 2 + '.', L + ' + ' + u / 2 + ' = ' + M + '. It is ' + u / 2 + ' from each end.', 'Halfway is ' + M + '.']), fig: lineFig([{ lo: L, hi: H, value: n != null ? n : M, showHalf: true, mark: n != null }]) };
      return finish(q, function (v) {
        if (v === L || v === H || (n != null && v === n)) return 'half-point';
        if (u === 10 && v === low(L, 100) + 50) return 'wrong-place';
        if (u === 100 && (v === L + 5 || (n != null && v === low(n, 10) + 5))) return 'wrong-place';
        return 'half-point';
      }, c);
    },
    board: function (q, R) {
      var e = other(fam.half.make, q, R), u = e.u, L = e.L, H = L + u, M = L + u / 2, s = u / 10, ink = [], steps = [];
      steps.push({ say: e.n != null ? 'To round ' + e.n + ' to the nearest ' + UN(u) + ', we need the halfway number between ' + L + ' and ' + H + '.' : 'What number is halfway between ' + L + ' and ' + H + '?', ink: [T(RX, 74, 'halfway: ' + L + ' and ' + H + '?', 'lab')] });
      steps.push({ say: 'Draw the line. From ' + L + ' to ' + H + ' there are 10 jumps of ' + s + '.', ink: vAxis(L, H, s, [L, H]) });
      for (var k = 0; k < 5; k++) { var y1 = vY(L + k * s, L, H), y2 = vY(L + (k + 1) * s, L, H); ink.push({ t: 'path', d: 'M' + (VX + 6) + ' ' + y1 + ' Q' + (VX + 40) + ' ' + Math.round((y1 + y2) / 2) + ' ' + (VX + 6) + ' ' + y2, cls: 'hop' }); }
      steps.push({ say: 'Half of 10 jumps is 5 jumps. Count 5 jumps up from ' + L + '.', ink: ink.concat([T(RX, 150, L + ' + ' + u / 2 + ' = ' + M, 'lab')]) });
      steps.push({ say: M + ' is 5 jumps from ' + L + ' and 5 jumps from ' + H + '. So halfway is ' + M + '.', ink: vFlag(M, L, H).concat([T(RX, 240, 'halfway = ' + M, 'big good')]) });
      return { title: 'Finding halfway', steps: steps };
    },
    audit: function (q) {
      if (q.ans !== q.L + q.u / 2 || q.L % q.u !== 0) return 'key';
      if (q.n != null && (q.n < q.L || q.n >= q.L + q.u)) return 'number not between';
      if ((q.lv === 4) !== (q.form === 'of')) return 'gold form';
      return figAudit(q);
    }
  };

  /* ================= TEN and HUNDRED: round a number ================= */
  var CTX10 = [
    function (n) { return 'It is ' + n + ' °C in Riyadh today.'; },
    function (n) { return 'The Riyadh Metro carried ' + n + ' people on one train.'; },
    function (n, R) { return pick(NAMES, R) + ' has saved ' + n + ' riyals.'; },
    function (n) { return 'A school library in Nairobi has ' + n + ' books.'; },
    function (n) { return n + ' runners took part in the AISR sports day.'; },
    function (n, R) { return pick(NAMES, R) + '’s class collected ' + n + ' bottle tops.'; },
    function (n) { return 'A plane from Riyadh to Tokyo carried ' + n + ' people.'; }
  ];
  function ctxText(n, u, R) { var list = n < 60 && n > 30 ? [CTX10[0]] : CTX10.slice(1); return pick(list, R)(n, R) + ' Round ' + n + ' to the nearest ' + UN(u) + '.'; }
  function nTen(lv, R) {
    for (var g = 0; g < 100; g++) {
      var n = lv === 1 ? (R() < 0.55 ? ri(11, 89, R) : ri(101, 889, R)) : lv === 2 ? ri(101, 989, R) : lv === 3 ? (R() < 0.25 ? ri(1, 9, R) * 100 + 90 + ri(1, 9, R) : ri(101, 994, R)) : (R() < 0.3 ? ri(31, 49, R) : R() < 0.35 ? ri(1, 9, R) * 100 + 90 + ri(1, 9, R) : ri(101, 994, R));
      if (n % 10 === 0 || n > 994) continue;
      if (lv <= 2 && n % 10 === 5) continue;
      if (lv <= 2 && Math.floor(n / 10) % 10 === 9) continue; // crossing a hundred comes later
      return n;
    }
    return 347;
  }
  function nHundred(lv, R) {
    for (var g = 0; g < 100; g++) {
      var h = ri(1, 8, R) * 100, r = R(), n;
      if (r < 0.35) n = h + ri(0, 4, R) * 10 + ri(5, 9, R);          // ones digit says "up", tens say "down" (347)
      else if (r < 0.65) n = h + ri(5, 9, R) * 10 + ri(0, 4, R);     // tens say "up": dropping digits is wrong (468)
      else n = h + ri(1, 99, R);
      if (lv >= 3 && R() < 0.15) n = h + 50;                         // exactly halfway
      if (lv === 4 && R() < 0.2) n = ri(51, 99, R);                  // two digits round to 100
      if (n % 100 === 0 || n > 949) continue;
      if (lv <= 2 && n % 100 === 50) continue;
      return n;
    }
    return 347;
  }
  function roundFam(u) {
    var name = u === 10 ? 'ten' : 'hundred';
    function make(lv, R) {
      var n = u === 10 ? nTen(lv, R) : nHundred(lv, R), A = rnd(n, u), c = ctxOf(n, u);
      var q = { fam: name, kind: name, lv: lv, n: n, u: u, ans: A, places: u === 100 ? ['h', 't', 'o'] : dial(n), key: name + '-' + n };
      q.text = lv === 4 ? ctxText(n, u, R) : 'Round ' + n + ' to the nearest ' + UN(u) + '.'; q.say = sp(q.text);
      q.eq = [String(n), '→', '?'];
      q.fig = figFor(lv, [roundCfg(n, u)]);
      q.explain = { steps: roundSteps(n, u), fig: lineFig([roundCfg(n, u)]) };
      return finish(q, detectRound(n, u), c);
    }
    return {
      make: make,
      board: function (q, R) {
        var e; for (var g = 0; g < 60; g++) { e = make(Math.min(q.lv, 3), R); if (e.n !== q.n && (u === 10 || onesRule(e.n) !== e.ans)) break; }
        var crit = null;
        if (u === 100 && q.lv >= 2) { var w = onesRule(e.n) !== e.ans ? onesRule(e.n) : low(e.n, 100) !== e.ans ? low(e.n, 100) : null; if (w != null) crit = { say: onesRule(e.n) === w ? 'Omar says ' + e.n + ' → ' + w + ', because the ones digit is ' + (e.n % 10 >= 5 ? 'big' : 'small') + '. But the ones digit does not decide: the flag does. ' + e.n + ' → ' + e.ans + '.' : 'Faisal says ' + e.n + ' → ' + w + ', by dropping the last two digits. But ' + e.n + ' is above the flag, so it rolls up to ' + e.ans + '.', txt: 'Not ' + w + '!' }; }
        return { title: 'Rounding to the nearest ' + UN(u), steps: roundBoard(e.n, u, crit) };
      },
      audit: function (q) {
        if (q.ans !== near(q.n, q.u)) return 'key ' + q.n + ' -> ' + q.ans;
        if (q.lv <= 2 && q.n % q.u === q.u / 2) return 'halfway before level 3';
        if (q.n % q.u === 0) return 'already round';
        if (String(q.ans).length > q.places.length) return 'dial too small';
        return figAudit(q);
      }
    };
  }
  fam.ten = roundFam(10);
  fam.hundred = roundFam(100);

  /* ================= UP: exactly halfway rounds up (with near-halfway numbers to tell apart) ================= */
  fam.up = {
    make: function (lv, R) {
      var u = lv === 1 ? 10 : R() < 0.5 ? 10 : 100, n;
      for (var g = 0; g < 100; g++) {
        var L = u === 10 ? (R() < 0.35 ? ri(1, 8, R) * 10 : ri(10, 98, R) * 10) : ri(1, 8, R) * 100, M = L + u / 2, r = R();
        var d = u === 10 ? ri(1, 2, R) : R() < 0.5 ? ri(1, 9, R) : ri(1, 4, R) * 10; // 344, 346; 349, 351; 340, 360
        n = r < 0.5 ? M : r < 0.75 ? M - d : M + d;
        if (n % u !== 0 && n <= 994 && n > 0) break;
      }
      var A = rnd(n, u), c = ctxOf(n, u);
      var q = { fam: 'up', kind: 'up', lv: lv, n: n, u: u, ans: A, places: u === 100 ? ['h', 't', 'o'] : dial(n), key: 'up-' + u + '-' + n };
      q.text = lv === 4 ? ctxText(n, u, R) : 'Round ' + n + ' to the nearest ' + UN(u) + '.'; q.say = sp(q.text);
      q.eq = [String(n), '→', '?'];
      q.fig = figFor(lv, [roundCfg(n, u)]);
      q.explain = { steps: roundSteps(n, u), fig: lineFig([roundCfg(n, u)]) };
      return finish(q, detectRound(n, u), c);
    },
    board: function (q, R) {
      var u = q.u, L; do { L = u === 10 ? ri(2, 98, R) * 10 : ri(1, 8, R) * 100; } while (L + u / 2 === q.n);
      var M = L + u / 2, near1 = M - (u === 10 ? 1 : 10), steps = roundBoard(M, u).slice(0, 5);
      steps[0].say = 'Let’s round ' + M + ' to the nearest ' + UN(u) + '. It is a special one.';
      steps.push({ say: 'Careful: ' + near1 + ' is just below the flag, so ' + near1 + ' → ' + L + '. Only from ' + M + ' up do numbers round up.', ink: [T(RX, 300, near1 + ' → ' + L, 'lab')] });
      return { title: 'Exactly halfway', steps: steps };
    },
    audit: function (q) {
      var M = q.n - q.n % q.u + q.u / 2;
      if (Math.abs(q.n - M) > (q.u === 10 ? 2 : 40)) return 'not near halfway';
      if (q.ans !== near(q.n, q.u)) return 'key';
      if (q.lv === 1 && q.u !== 10) return 'level 1 uses tens';
      return figAudit(q);
    }
  };

  /* ================= WHICH: which number rounds to a given ten or hundred? (gold: the greatest or smallest) ================= */
  function whichSet(T0, u, R) {
    var lo = T0 - u / 2, right;
    do { right = lo + ri(0, u - 1, R); } while (right === T0);
    var pool = [];
    if (T0 + u / 2 <= 999) pool.push({ v: T0 + u / 2, tag: 'halfway' });
    if (T0 + u / 2 + 1 <= 999) pool.push({ v: T0 + u / 2 + ri(1, u / 2 - 1, R), tag: 'truncates' });
    if (u === 100 && T0 >= 100) pool.push({ v: T0 - 100 + ri(0, 4, R) * 10 + ri(5, 9, R), tag: 'ones-digit' });
    if (T0 - u / 2 - 1 >= 0) pool.push({ v: T0 - u / 2 - ri(1, u / 2 - 1, R), tag: 'slip' });
    pool = shuffle(pool, R);
    var pref = pool.filter(function (p) { return p.tag !== 'slip'; }), rest = pool.filter(function (p) { return p.tag === 'slip'; }), ds = pref.concat(rest).slice(0, 2);
    return [{ v: right, ok: true }].concat(ds);
  }
  var CTXR = [
    function (T0, u, most) { return 'A London bus has about ' + T0 + ' people on it, to the nearest ' + UN(u) + '. What is the ' + (most ? 'greatest' : 'smallest') + ' number it could be?'; },
    function (T0, u, most) { return 'A Riyadh Metro train has about ' + T0 + ' people, to the nearest ' + UN(u) + '. What is the ' + (most ? 'greatest' : 'smallest') + ' number it could be?'; },
    function (T0, u, most) { return 'About ' + T0 + ' children came to the book fair, to the nearest ' + UN(u) + '. What is the ' + (most ? 'greatest' : 'smallest') + ' number that could have come?'; }
  ];
  fam.which = {
    make: function (lv, R, want) {
      var u = lv === 1 ? 10 : R() < 0.5 ? 10 : 100, T0 = u === 10 ? ri(2, 97, R) * 10 : ri(1, 8, R) * 100;
      var range = want ? want === 'range' : lv === 4 && R() < 0.5;
      var c = { u: u, L: T0 - u, H: T0 + u, M: T0 + u / 2, A: T0 };
      if (range) {
        var most = R() < 0.5, ans = most ? T0 + u / 2 - 1 : T0 - u / 2;
        var q = { fam: 'which', kind: 'which-range', form: 'range', lv: lv, u: u, target: T0, most: most, ans: ans, places: dial(T0 + u), key: 'rng-' + u + '-' + T0 + (most ? 'g' : 's') };
        q.text = pick(CTXR, R)(T0, u, most); q.say = sp(q.text);
        c.n = ans; c.A = T0; c.L = low(ans, u); c.H = c.L + u; c.M = c.L + u / 2;
        q.explain = { steps: ['Numbers from ' + (T0 - u / 2) + ' up to ' + (T0 + u / 2 - 1) + ' round to ' + T0 + '.', most ? (T0 + u / 2) + ' is halfway, and halfway rounds up to ' + (T0 + u) + '.' : (T0 - u / 2 - 1) + ' is below halfway, so it rounds down to ' + (T0 - u) + '.', 'So the ' + (most ? 'greatest' : 'smallest') + ' is ' + ans + '.'], fig: lineFig([zoneCfg(T0, u)]) };
        finish(q, function (v) {
          if (most ? v === T0 + u / 2 : v === T0 - u / 2 - 1) return 'halfway';
          if (most ? v === T0 + u - 1 || v === T0 + u : v === T0) return 'truncates';
          return 'slip';
        }, c);
        var lo2 = T0 - u / 2, hi2 = T0 + u / 2 - 1;
        q.tip = function (tag) {
          return {
            'halfway': most ? (T0 + u / 2) + ' is exactly halfway, so it rounds up to ' + (T0 + u) + '. The greatest is one less: ' + ans + '.' : (T0 - u / 2 - 1) + ' is just below halfway, so it rounds down to ' + (T0 - u) + '. The halfway number ' + ans + ' rounds up to ' + T0 + '.',
            'truncates': most ? 'Numbers from ' + (T0 + u / 2) + ' up round to ' + (T0 + u) + ', not ' + T0 + '.' : 'Numbers a little below ' + T0 + ' round up to ' + T0 + ' too. Go down to the halfway number, ' + ans + '.',
            'slip': 'Numbers from ' + lo2 + ' up to ' + hi2 + ' round to ' + T0 + '. The ' + (most ? 'greatest' : 'smallest') + ' is ' + ans + '.'
          }[tag] || '';
        };
        return q;
      }
      var set = shuffle(whichSet(T0, u, R), R);
      var q2 = { fam: 'which', kind: 'which', form: 'pick', lv: lv, u: u, target: T0, input: 'choice', opts: set, choices: set.map(function (o) { return String(o.v); }), ans: set.map(function (o) { return !!o.ok; }).indexOf(true), key: 'which-' + u + '-' + T0 };
      q2.text = 'Which number rounds to ' + T0 + ', to the nearest ' + UN(u) + '?'; q2.say = sp(q2.text);
      q2.fig = figFor(lv, [whichCfg(T0, u)], true);
      var right = set[q2.ans].v;
      q2.explain = { steps: ['Numbers from ' + (T0 - u / 2) + ' up to ' + (T0 + u / 2 - 1) + ' round to ' + T0 + '.'].concat(set.filter(function (o) { return !o.ok; }).map(function (o) { return o.v + ' → ' + rnd(o.v, u) + (o.v === T0 + u / 2 ? ' (halfway rounds up)' : '') + '.'; })).concat([right + ' → ' + T0 + '.']), fig: lineFig([zoneCfg(T0, u)]) };
      var ctxs = set.map(function (o) { var k = ctxOf(o.v, u); return k; });
      q2.check = function (i) { return i === q2.ans; };
      q2.detect = function (i) { return i === q2.ans ? null : set[i] ? set[i].tag : 'slip'; };
      q2.tip = function (tag) { var i = set.map(function (o) { return o.tag; }).indexOf(tag), k = i >= 0 ? ctxs[i] : c; return tag === 'slip' && i >= 0 ? set[i].v + ' is below ' + (T0 - u / 2) + ', so it rounds down to ' + (T0 - u) + '. Numbers from ' + (T0 - u / 2) + ' to ' + (T0 + u / 2 - 1) + ' round to ' + T0 + '.' : tip(tag, k); };
      q2.tools = []; return q2;
    },
    board: function (q, R) {
      var u = q.u, T0; do { T0 = u === 10 ? ri(2, 97, R) * 10 : ri(1, 8, R) * 100; } while (T0 === q.target);
      var lo = T0 - u, hi = T0 + u, a = T0 - u / 2, b = T0 + u / 2, range = q.form === 'range';
      return { title: range ? 'The greatest and the smallest' : 'Which numbers round to it?', steps: [
        { say: 'Which numbers round to ' + T0 + ', to the nearest ' + UN(u) + '?', ink: [T(RX, 74, '? → ' + T0, 'big')] },
        { say: 'Draw a line with ' + T0 + ' in the middle, ' + lo + ' at the bottom and ' + hi + ' at the top.', ink: vAxis(lo, hi, u / 10, [lo, T0, hi]) },
        { say: 'The halfway marks are ' + a + ' and ' + b + '. Numbers between them are nearer ' + T0 + '.', ink: vFlag(a, lo, hi).concat(vFlag(b, lo, hi), [{ t: 'rect', x: VX - 14, y: vY(b, lo, hi) + 4, width: 28, height: vY(a, lo, hi) - vY(b, lo, hi) - 4, rx: 8, cls: 'ring' }]) },
        { say: b + ' is exactly halfway, so it rounds up to ' + hi + '. ' + a + ' is halfway too, so it rounds up to ' + T0 + '.', ink: [T(RX, 150, a + ' → ' + T0, 'lab good'), T(RX, 196, b + ' → ' + hi, 'lab red')] },
        { say: 'So ' + a + ' up to ' + (b - 1) + ' round to ' + T0 + '.' + (range ? ' The smallest is ' + a + ' and the greatest is ' + (b - 1) + '.' : ''), ink: [T(RX, 270, a + ' to ' + (b - 1), 'big good')] }] };
    },
    audit: function (q) {
      var T0 = q.target, u = q.u;
      if (q.form === 'range') {
        var ok = near(q.ans, u) === T0, nxt = q.most ? q.ans + 1 : q.ans - 1, out = near(nxt, u) !== T0;
        if (!ok || !out) return 'range key';
        if (q.lv !== 4) return 'range only in gold';
        if (q.fig) return 'gold has no picture';
        return q.explain.fig ? '' : 'no model after a miss';
      }
      var hits = q.choices.filter(function (c) { return near(+c, u) === T0; });
      if (hits.length !== 1 || hits[0] !== q.choices[q.ans]) return 'which key';
      if (q.lv === 1 && u !== 10) return 'level 1 uses tens';
      return figAudit(q);
    }
  };

  /* ================= EST: estimate a sum or difference by rounding first ================= */
  var CTXE = [
    function (a, op, b) { return op === '+' ? 'A trip costs ' + a + ' riyals for the bus and ' + b + ' riyals for lunch. About how much is that altogether?' : 'The Riyadh Metro train had ' + a + ' people. ' + b + ' got off. About how many are still on?'; },
    function (a, op, b) { return op === '+' ? 'The AISR library has ' + a + ' story books and ' + b + ' science books. About how many books is that?' : 'A school in Nairobi had ' + a + ' pencils and gave out ' + b + '. About how many are left?'; },
    function (a, op, b, R) { var nm = pick(NAMES, R); return op === '+' ? nm + ' counted ' + a + ' cars on Monday and ' + b + ' on Tuesday. About how many cars in all?' : nm + '’s class collected ' + a + ' bottle tops and used ' + b + ' for art. About how many are left?'; }
  ];
  function estNums(lv, R) {
    for (var g = 0; g < 200; g++) {
      var u = lv === 1 && R() < 0.4 ? 10 : 100, op = lv === 1 ? '+' : R() < 0.5 ? '+' : '−', a, b;
      if (u === 10) { a = ri(11, 89, R); b = ri(11, 89, R); } else { a = ri(101, 899, R); b = ri(101, 899, R); }
      if (op === '−' && a < b) { var t = a; a = b; b = t; }
      if (a % u === 0 || b % u === 0 || a === b) continue;
      if (lv <= 2 && (a % u === u / 2 || b % u === u / 2)) continue;
      var ra = rnd(a, u), rb = rnd(b, u), est = op === '+' ? ra + rb : ra - rb, exact = op === '+' ? a + b : a - b;
      if (est <= 0 || est > 990 || exact > 999 || exact <= 0 || est === exact) continue;
      return { u: u, op: op, a: a, b: b, ra: ra, rb: rb, est: est, exact: exact };
    }
    return { u: 100, op: '+', a: 312, b: 489, ra: 300, rb: 500, est: 800, exact: 801 };
  }
  function estLines(p) { return [roundCfg(p.a, p.u), roundCfg(p.b, p.u)]; }
  fam.est = {
    make: function (lv, R) {
      var p = estNums(lv, R), u = p.u, a = p.a, b = p.b, op = p.op;
      var trunc = op === '+' ? low(a, u) + low(b, u) : low(a, u) - low(b, u), tenR = u === 100 ? (op === '+' ? rnd(a, 10) + rnd(b, 10) : rnd(a, 10) - rnd(b, 10)) : null;
      var c = { u: u, ra: p.ra, rb: p.rb, op: op, A: p.est };
      var q = { fam: 'est', kind: 'est', lv: lv, u: u, a: a, b: b, op: op, ra: p.ra, rb: p.rb, exact: p.exact, ans: p.est, places: ['h', 't', 'o'], key: 'est-' + a + op + b };
      q.text = lv === 4 ? pick(CTXE, R)(a, op, b, R) + ' Round each number to the nearest ' + UN(u) + ' first.' : 'Round each number to the nearest ' + UN(u) + '. Then estimate ' + a + ' ' + op + ' ' + b + '.';
      q.say = sp(q.text);
      if (lv < 4) q.eq = [String(a), op, String(b), '≈', '?'];
      q.fig = figFor(lv, estLines(p));
      q.explain = { steps: [a + ' → ' + p.ra + ' and ' + b + ' → ' + p.rb + '.', p.ra + ' ' + op + ' ' + p.rb + ' = ' + p.est + '.', 'So ' + a + ' ' + op + ' ' + b + ' is about ' + p.est + '. (Exactly, it is ' + p.exact + '.)'], fig: lineFig(estLines(p)) };
      return finish(q, function (v) {
        if (v === p.exact) return 'estimate-unrounded';
        if (v === trunc) return 'truncates';
        if (tenR != null && v === tenR) return 'wrong-place';
        if (Math.abs(v - p.exact) < u / 2) return 'estimate-unrounded';
        return 'slip';
      }, c);
    },
    board: function (q, R) {
      var p; for (var g = 0; g < 60; g++) { p = estNums(Math.min(q.lv, 3), R); if (p.u === q.u && p.op === q.op && p.a !== q.a) break; }
      var u = p.u, op = p.op;
      return { title: 'Estimating by rounding', steps: [
        { say: 'Let’s estimate ' + p.a + ' ' + op + ' ' + p.b + '. First round each number to the nearest ' + UN(u) + '.', ink: [T(RX, 74, p.a + ' ' + op + ' ' + p.b + ' ≈ ?', 'lab')] },
        { say: p.a + ' is between ' + low(p.a, u) + ' and ' + (low(p.a, u) + u) + '. It is nearer ' + p.ra + '.', ink: miniLine(p.a, u, 90, 110, 290).concat([T(RX, 140, p.a + ' → ' + p.ra, 'lab')]) },
        { say: p.b + ' is between ' + low(p.b, u) + ' and ' + (low(p.b, u) + u) + '. It is nearer ' + p.rb + '.', ink: miniLine(p.b, u, 240, 110, 290).concat([T(RX, 186, p.b + ' → ' + p.rb, 'lab')]) },
        { say: 'Now use the round numbers: ' + p.ra + ' ' + op + ' ' + p.rb + ' = ' + p.est + '. Easy to do in your head!', ink: [T(RX, 246, p.ra + ' ' + op + ' ' + p.rb + ' = ' + p.est, 'lab good'), (function (w) { return ringBox(Math.round(RX - w / 2), 212, w, 50); })(Math.min(300, (p.ra + ' ' + op + ' ' + p.rb + ' = ' + p.est).length * 14 + 36))] },  // (the ring as wide as its words, clear of the number lines on the left)
        { say: 'So ' + p.a + ' ' + op + ' ' + p.b + ' is about ' + p.est + '. The exact answer, ' + p.exact + ', is close.', ink: [T(RX, 312, '≈ ' + p.est, 'big good')] }] };
    },
    audit: function (q) {
      var ra = near(q.a, q.u), rb = near(q.b, q.u);
      if (q.ans !== (q.op === '+' ? ra + rb : ra - rb)) return 'estimate key';
      if (q.lv === 1 && q.op !== '+') return 'level 1 adds';
      return figAudit(q);
    }
  };

  /* ================= CHECK: is an answer reasonable? (gold: is there enough?) ================= */
  var REASON = ['Yes, it is reasonable', 'No, it is too big', 'No, it is too small'];
  function checkNums(lv, R) {
    for (var g = 0; g < 300; g++) {
      var p = estNums(lv === 1 ? 1 : 3, R);
      if (p.u !== 100 || Math.abs(p.exact - p.est) >= 40) continue;
      var ok = R() < 0.4, given = p.exact;
      if (!ok) given = p.exact + pick([1, 1, 2, -1, -1, -2], R) * 100 + (R() < 0.3 ? pick([10, -10], R) : 0); // a missed or extra trade
      if (given <= 0 || given > 999) continue;
      if (!ok && Math.abs(given - p.est) < p.u) continue;
      p.ok = ok; p.given = given; return p;
    }
    return { u: 100, op: '+', a: 389, b: 214, ra: 400, rb: 200, est: 600, exact: 603, ok: false, given: 503 };
  }
  var PLANS = [
    { say: function (x) { return 'A class has ' + x.t + ' riyals for a trip. The bus costs ' + x.i[0] + ' riyals and lunch costs ' + x.i[1] + ' riyals. Estimate: is there enough money?'; }, mode: 'spend' },
    { say: function (x) { return 'A school in Nairobi needs ' + x.t + ' chairs. It has ' + x.i[0] + ' and orders ' + x.i[1] + ' more. Estimate: is that enough chairs?'; }, mode: 'reach' },
    { say: function (x, R) { return pick(NAMES, R) + ' wants to read ' + x.t + ' pages this term. So far: ' + x.i[0] + ' pages, and ' + x.i[1] + ' more are planned. Estimate: is that enough pages?'; }, mode: 'reach' },
    { say: function (x) { return 'The AISR hall has ' + x.t + ' seats. ' + x.i[0] + ' parents and ' + x.i[1] + ' children are coming. Estimate: are there enough seats?'; }, mode: 'spend' }
  ];
  function planNums(R) {
    for (var g = 0; g < 300; g++) {
      var a = ri(105, 595, R), b = ri(105, 595, R), t = ri(3, 9, R) * 100;
      if (a % 100 === 50 || b % 100 === 50 || a % 100 === 0 || b % 100 === 0) continue;
      var est = rnd(a, 100) + rnd(b, 100), ex = a + b;
      if (ex > 999 || Math.abs(ex - t) < 40 || est === t) continue;
      return { a: a, b: b, t: t, est: est, ex: ex };
    }
    return { a: 285, b: 472, t: 900, est: 800, ex: 757 };
  }
  fam.check = {
    make: function (lv, R, want) {
      var plan = want ? want === 'plan' : lv === 4 && R() < 0.5, q;
      if (plan) {
        var x, P, enough;
        for (var g = 0; g < 100; g++) { x = planNums(R); P = pick(PLANS, R); var okE = P.mode === 'spend' ? x.est <= x.t : x.est >= x.t, okX = P.mode === 'spend' ? x.ex <= x.t : x.ex >= x.t; if (okE === okX) { enough = okE; break; } }
        var c = { ra: rnd(x.a, 100), rb: rnd(x.b, 100), op: '+', est: x.est, A: x.est };
        q = { fam: 'check', kind: 'check-plan', form: 'plan', lv: lv, u: 100, a: x.a, b: x.b, target: x.t, mode: P.mode, op: '+', input: 'choice', choices: ['Yes, there is enough', 'No, it is not enough'], ans: enough ? 0 : 1, key: 'plan-' + x.a + '-' + x.b + '-' + x.t };
        q.text = P.say({ t: x.t, i: [x.a, x.b] }, R); q.say = sp(q.text);
        q.explain = { steps: [x.a + ' → ' + c.ra + ' and ' + x.b + ' → ' + c.rb + '.', c.ra + ' + ' + c.rb + ' = ' + x.est + '.', x.est + (P.mode === 'spend' ? (enough ? ' is not more than ' : ' is more than ') : (enough ? ' reaches ' : ' is less than ')) + x.t + ', so ' + (enough ? 'there is enough.' : 'there is not enough.')], fig: lineFig([roundCfg(x.a, 100), roundCfg(x.b, 100)]) };
        q.check = function (i) { return i === q.ans; };
        q.detect = function (i) { return i === q.ans ? null : 'estimate-off'; };
        q.tip = function () { return 'Round both numbers: ' + c.ra + ' + ' + c.rb + ' = ' + x.est + '. Compare ' + x.est + ' with ' + x.t + '.'; };
        q.tools = []; return q;
      }
      var p = checkNums(lv, R), ans = p.ok ? 0 : p.given > p.est ? 1 : 2, nm = pick(NAMES, R);
      var c2 = { ra: p.ra, rb: p.rb, op: p.op, est: p.est, given: p.given, close: p.ok, A: p.est };
      q = { fam: 'check', kind: 'check', form: 'reason', lv: lv, u: p.u, a: p.a, b: p.b, op: p.op, given: p.given, est: p.est, exact: p.exact, input: 'choice', choices: REASON.slice(), ans: ans, key: 'chk-' + p.a + p.op + p.b + '=' + p.given };
      q.text = nm + ' says ' + p.a + ' ' + p.op + ' ' + p.b + ' = ' + p.given + '. Estimate: is that reasonable?'; q.say = sp(q.text);
      q.eq = [String(p.a), p.op, String(p.b), '=', String(p.given)];
      q.fig = figFor(lv, estLines(p));
      q.explain = { steps: [p.a + ' → ' + p.ra + ' and ' + p.b + ' → ' + p.rb + '.', p.ra + ' ' + p.op + ' ' + p.rb + ' = ' + p.est + '.', p.ok ? p.given + ' is close to ' + p.est + ', so it is reasonable.' : p.given + ' is far from ' + p.est + ': it is too ' + (ans === 1 ? 'big' : 'small') + '.'], fig: lineFig(estLines(p)) };
      return finish(q, function () { return 'estimate-off'; }, c2);
    },
    board: function (q, R) {
      var p; for (var g = 0; g < 80; g++) { p = checkNums(Math.min(q.lv, 3), R); if (p.ok === (q.ans === 0) && p.a !== q.a) break; }
      if (q.form === 'plan') { p = checkNums(3, R); for (var h = 0; h < 80 && p.ok; h++) p = checkNums(3, R); }
      var u = p.u, op = p.op, nm = pick(NAMES, R), far = !p.ok;
      return { title: far ? 'Find the mistake' : 'Is it reasonable?', steps: [
        { say: nm + ' says ' + p.a + ' ' + op + ' ' + p.b + ' = ' + p.given + '. Is that reasonable? Let’s estimate.', ink: [T(RX, 74, p.a + ' ' + op + ' ' + p.b + ' = ' + p.given + ' ?', 'lab')] },
        { say: 'Round each number to the nearest ' + UN(u) + ': ' + p.a + ' → ' + p.ra + ' and ' + p.b + ' → ' + p.rb + '.', ink: miniLine(p.a, u, 90, 110, 290).concat(miniLine(p.b, u, 240, 110, 290), [T(RX, 140, p.a + ' → ' + p.ra, 'small'), T(RX, 176, p.b + ' → ' + p.rb, 'small')]) },
        { say: p.ra + ' ' + op + ' ' + p.rb + ' = ' + p.est + '. So the answer should be about ' + p.est + '.', ink: [T(RX, 228, p.ra + ' ' + op + ' ' + p.rb + ' = ' + p.est, 'lab')] },
        { say: far ? p.given + ' is far from ' + p.est + '. It is not reasonable: ' + nm + ' should check again. The answer is ' + p.exact + '.' : p.given + ' is close to ' + p.est + ', so it is reasonable.', ink: [T(RX, 296, far ? '✗ far from ' + p.est : '✓ close to ' + p.est, far ? 'lab red' : 'lab good')] }] };
    },
    audit: function (q) {
      if (q.form === 'plan') {
        var est = rnd(q.a, 100) + rnd(q.b, 100), ex = q.a + q.b, f = q.mode === 'spend' ? function (v) { return v <= q.target; } : function (v) { return v >= q.target; };
        if (f(est) !== f(ex)) return 'estimate and exact disagree';
        if (q.ans !== (f(ex) ? 0 : 1)) return 'plan key';
        if (q.lv !== 4) return 'plans only in gold';
        return q.fig ? 'gold has no picture' : q.explain.fig ? '' : 'no model after a miss';
      }
      var exact = q.op === '+' ? q.a + q.b : q.a - q.b, ra = near(q.a, q.u), rb = near(q.b, q.u), e = q.op === '+' ? ra + rb : ra - rb;
      var close = Math.abs(q.given - e) < q.u / 2, want = close ? 0 : q.given > e ? 1 : 2;
      if (q.ans !== want) return 'reasonable key';
      if ((q.given === exact) !== close) return 'given/estimate mismatch';
      return figAudit(q);
    }
  };

  // one skill = one family with the level read from the score
  function skill(id, f) {
    var F = fam[f];
    return {
      id: id,
      make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var q = F.make(lv, R); q.level = lv; return q; }, R, recent || []); },
      board: function (q, R) { return F.board(q, R); },
      audit: function (q) { return (q.fam !== f ? 'wrong family ' + q.fam : '') || (q.level !== q.lv ? 'level' : '') || F.audit(q); },
      boardAudit: boardAudit
    };
  }
  window.G23PvRound = { ri: ri, pick: pick, shuffle: shuffle, low: low, rnd: rnd, near: near, lev: lev, fresh: fresh, tip: tip, fam: fam, skill: skill, boardAudit: boardAudit };
})();
