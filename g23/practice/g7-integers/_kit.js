/* Shared kit for the g7-integers Practice to 100 skills (g23/practice/g7-integers/*.js): signed numbers, the lesson's
   misconception tags (so practice slips and lesson evidence speak the same language), tips, worked steps, question
   pictures (two-colour counters and number-line arrows from g23/counters.js, the thermometer from g23/vline.js) and the
   whiteboard sketches: the counters mat and the number line beside the equation, fading to the line only and then to
   symbols only as the score rises (research: both models, then one, then symbols), plus "find the mistake" boards.
   Exposed as window.G23Int. Our own questions: no IXL or textbook wording.
   Pictures: a question's fig.node() shows the model while asking only at the model-supported level; once the answer is
   checked (q.answered), it shows the worked model, so a wrong answer always brings the model back (practice.js draws
   q.fig on the "Here is one way" screen). */
(function () {
  var M = '−';
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function nz(a, b, R) { var v; do { v = ri(a, b, R); } while (v === 0); return v; }
  function f(n) { return n < 0 ? M + Math.abs(n) : String(n); }
  function p(n) { return n < 0 ? '(' + f(n) + ')' : String(n); }
  function sym(op) { return op === '+' ? '+' : M; }
  function eqs(a, op, b) { return f(a) + ' ' + sym(op) + ' ' + p(b); }
  function val(a, op, b) { return op === '+' ? a + b : a - b; }
  function sg(n) { return n < 0 ? -1 : n > 0 ? 1 : 0; }
  function abs(n) { return Math.abs(n); }
  function say(t) { return t.replace(/ − /g, ' minus ').replace(/\(−(\d+(\.\d+)?)\)/g, 'negative $1').replace(/−(?=\d)/g, 'negative ').replace(/ \+ /g, ' plus ').replace(/ = /g, ' equals ').replace(/□/g, 'what number').replace(/°C/g, ' degrees').replace(/\|/g, ' ').replace(/ {2,}/g, ' '); }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  function colour(n) { return n < 0 ? 'red' : 'yellow'; }
  function cnt(n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); }

  /* ---------- the misconception a wrong answer points to (lesson tags) ---------- */
  function detectAdd(a, b, v) {
    var ans = a + b;
    if (v === ans) return null;
    if (a < 0 && b < 0 && v === -ans) return 'two-negs-positive';
    if (sg(a) * sg(b) < 0) {
      if (v === -ans) return 'wrong-sign-of-larger';
      if (v === sg(a) * (abs(a) + abs(b)) || v === abs(a) + abs(b)) return 'sign-of-first';
    }
    if (abs(v - ans) === 1) return 'slip';
    return 'count-error';
  }
  function detectSub(a, b, v) {
    var ans = a - b;
    if (v === ans) return null;
    if (b < 0 && v === a + b) return 'ignore-double-sign';
    if (b > 0 && a >= 0 && a < b && v === b - a) return 'bigger-minus-smaller';
    if (b > 0 && a < 0 && (v === a + b || v === -(a + b))) return 'neg-minus-pos';
    if (b > 0 && a < 0 && v === -ans) return 'two-negs-positive';
    if (abs(v - ans) === 1) return 'slip';
    return 'count-error';
  }
  function detect(a, op, b, v) { return op === '+' ? detectAdd(a, b, v) : detectSub(a, b, v); }
  // a tip for each tag, read from the numbers (a op b); never just "try again"
  function tip(tag, a, op, b) {
    var ans = val(a, op, b), c = op === '+' ? b : -b;
    return {
      'two-negs-positive': op === '+' ? 'Adding a negative puts in more red counters. ' + cnt(abs(a), 'red counter') + ' and ' + abs(b) + ' more make ' + abs(ans) + ' red: ' + f(ans) + '. No zero pairs, so nothing cancels.'
        : 'Taking away a positive from a negative goes further below zero: ' + f(a) + ' − ' + b + ' = ' + f(ans) + '.',
      'ignore-double-sign': 'Taking away ' + p(b) + ' is the same as adding its opposite: ' + f(a) + ' − ' + p(b) + ' = ' + f(a) + ' + ' + abs(b) + ' = ' + f(ans) + '. The value goes up.',
      'bigger-minus-smaller': f(a) + ' − ' + b + ' is not ' + b + ' − ' + f(a) + '. There are only ' + a + ' to take ' + b + ' from, so add zero pairs: you end up ' + abs(ans) + ' below zero, ' + f(ans) + '.',
      'neg-minus-pos': 'Taking away a positive moves left on the number line. From ' + f(a) + ', go ' + b + ' further left: ' + f(ans) + '.',
      'sign-of-first': 'The signs are different, so yellow and red counters make zero pairs and cancel. ' + Math.min(abs(a), abs(c)) + ' zero pairs go; ' + abs(ans) + ' ' + colour(ans) + ' are left: ' + f(ans) + '.',
      'wrong-sign-of-larger': 'Check the sign: the ' + (abs(a) > abs(c) ? f(a) : p(c)) + ' is further from zero, so there are more ' + colour(abs(a) > abs(c) ? a : c) + ' counters. The answer is ' + f(ans) + '.',
      'slip': 'So close. Check the size again: the answer is ' + f(ans) + '.',
      'count-error': op === '+' ? 'Picture the counters: ' + f(a) + ' then ' + p(b) + '. Cancel any zero pairs and count what is left.' : 'Rewrite it as adding the opposite: ' + f(a) + ' + ' + p(c) + ', then picture the counters or the arrows.'
    }[tag] || '';
  }
  // worked steps for a op b
  function steps(a, op, b) {
    var ans = val(a, op, b), c = op === '+' ? b : -b, out = [];
    if (op === '-') out.push('Subtracting ' + p(b) + ' is adding its opposite: ' + eqs(a, op, b) + ' = ' + f(a) + ' + ' + p(c) + '.');
    if (sg(a) * sg(c) >= 0) out.push('Same signs: put the counters together. ' + abs(a) + ' + ' + abs(c) + ' = ' + abs(ans) + ' ' + colour(ans || 1) + ' counters.');
    else out.push('Different signs: ' + Math.min(abs(a), abs(c)) + ' zero pairs cancel. ' + abs(ans) + (ans ? ' ' + colour(ans) : '') + ' counters are left.');
    out.push('So ' + eqs(a, op, b) + ' = ' + f(ans) + '.');
    return out;
  }

  /* ---------- question pictures ---------- */
  function node(html) { var d = document.createElement('div'); d.className = 'pr-int-fig'; d.innerHTML = html; return d.firstChild || d; }
  function fig(cfg) { return window.G23Fig && G23Fig.counters ? node(G23Fig.counters(cfg)) : node('<p>' + (cfg.eq || '') + '</p>'); }
  function lineFor(vals) { var lo = Math.min.apply(null, [0].concat(vals)), hi = Math.max.apply(null, [0].concat(vals)); lo = Math.floor((lo - 2) / 2) * 2; hi = Math.ceil((hi + 2) / 2) * 2; return { lo: lo, hi: hi }; }
  // the counters for a op b before the student does it (add: both sets; subtract: a and the zero pairs needed)
  function askMat(a, op, b) {
    var pos = Math.max(a, 0), neg = Math.max(-a, 0), acts = [];
    if (op === '+') acts.push([b > 0 ? 'pos' : 'neg', abs(b)]);
    else { var need = Math.max(0, abs(b) - (b > 0 ? pos : neg)); if (need) acts.push(['pair', need]); }
    return { pos: pos, neg: neg, acts: acts };
  }
  // after: the counters taken away crossed out, and the arrows a then the opposite
  function workedCfg(a, op, b) {
    var m = askMat(a, op, b), c = op === '+' ? b : -b, ans = val(a, op, b);
    if (op === '-') { m.acts.push([b > 0 ? 'takePos' : 'takeNeg', abs(b)]); m.cross = b > 0 ? { pos: b } : { neg: -b }; }
    var big = abs(a) + abs(b) > 12;
    if (big) return { mat: false, line: lineFor([a, ans]), arrows: [a, c], eq: eqs(a, op, b) + (op === '-' ? ' = ' + f(a) + ' + ' + p(c) : '') + ' = ' + f(ans) };
    m.line = lineFor([a, ans]); m.arrows = [a, c]; m.eq = eqs(a, op, b) + (op === '-' ? ' = ' + f(a) + ' + ' + p(c) : '') + ' = ' + f(ans);
    return m;
  }
  // fig for a question: show(askCfg) while asking when the level supports it; the worked picture once answered
  function modelFig(q, askCfg, worked) {
    return { node: function () { return q.answered ? fig(worked) : askCfg ? fig(askCfg) : null; } };
  }

  // a standard a op b question with a signed dial
  function calcQ(a, op, b, o) {
    o = o || {}; var ans = val(a, op, b);
    var q = { key: o.key || a + op + b, a: a, b: b, op: op, ans: ans, kind: o.kind || (op === '+' ? 'add' : 'sub'), level: o.level || 1, signed: true, places: ['t', 'o'], tools: [] };
    q.eq = [f(a), sym(op), p(b), '=', '?'];
    q.text = o.text || 'What is ' + eqs(a, op, b) + '?'; q.say = say(o.say || q.text);
    q.check = function (v) { q.answered = true; return v === q.ans; };
    q.detect = function (v) { return detect(a, op, b, v); };
    q.tip = function (tag) { return tip(tag, a, op, b); };
    q.explain = { steps: o.steps || steps(a, op, b) };
    var w = workedCfg(a, op, b), ask = null;
    if (o.model) { ask = askMat(a, op, b); if (op === '-') ask.eq = 'Take away ' + cnt(abs(b), b > 0 ? 'yellow counter' : 'red counter'); }
    q.fig = modelFig(q, ask, w);
    return q;
  }

  function show(t) { return t; } // whiteboard captions keep the symbols (−3, (−4)); they are read aloud by the page
  /* ---------- whiteboard ---------- */
  function Tx(x, y, txt, cls, anchor, style) { var s = { t: 'text', x: x, y: y, 'text-anchor': anchor || 'middle', cls: cls || 'big', txt: txt }; if (style) s.style = style; return s; }
  function chipInk(x, y, s) {
    return [{ t: 'circle', cx: x, cy: y, r: 14, style: 'fill:' + (s > 0 ? '#F4C430' : '#D64541') + ';stroke:' + (s > 0 ? '#9A7400' : '#8E2B28') + ';stroke-width:2' },
      Tx(x, y + 8, s > 0 ? '+' : M, 'lab', 'middle', 'font-size:26px;font-weight:700;fill:' + (s > 0 ? '#3B2F00' : '#fff'))];
  }
  function crossInk(c) { return { t: 'line', x1: c.x - 15, y1: c.y + 15, x2: c.x + 15, y2: c.y - 15, cls: 'cross' }; }
  var COL = function (i) { return 64 + i * 36; }, YP = 100, YN = 146;
  // the number line: axis and ticks (one step), then arrows (later steps)
  function axisInk(lo, hi, Y) {
    var X = function (v) { return 40 + (v - lo) / (hi - lo) * 520; }, ink = [{ t: 'line', x1: 24, y1: Y, x2: 576, y2: Y, cls: 'axis' }], lab = hi - lo <= 16 ? 1 : 2;
    var d = '', labels = [];
    for (var v = lo; v <= hi; v++) { d += 'M' + X(v) + ' ' + (Y - (v === 0 ? 11 : 6)) + ' V' + (Y + (v === 0 ? 11 : 6)) + ' '; if (v % lab === 0) labels.push(Tx(X(v), Y + 28, f(v), 'tick')); }
    ink.push({ t: 'path', d: d.trim(), cls: 'axis' });
    return { ink: ink.concat(labels), X: X };
  }
  function arrowInk(X, from, m, y) {
    var x1 = X(from), x2 = X(from + m), d = m > 0 ? 1 : -1, cls = m > 0 ? 'hop' : 'hop back';
    return [{ t: 'line', x1: x1, y1: y, x2: x2, y2: y, cls: cls }, { t: 'path', d: 'M' + x2 + ' ' + y + ' l' + (-d * 12) + ' -8 M' + x2 + ' ' + y + ' l' + (-d * 12) + ' 8', cls: cls },
      Tx((x1 + x2) / 2, y - 8, m > 0 ? '+' + m : f(m), m > 0 ? 'small' : 'small red')];
  }
  // a op b on the board. mode: 'both' (counters and line), 'line', 'symbols'
  function boardCalc(a, op, b, mode) {
    var ans = val(a, op, b), c = op === '+' ? b : -b, E = eqs(a, op, b), st = [];
    st.push({ say: 'Let’s work out ' + show(E) + ' together.', ink: [Tx(300, 46, E)] });
    if (mode === 'both') {
      var P = [], N = [], ink = [], i;
      for (i = 0; i < Math.max(a, 0); i++) P.push({ x: COL(i), y: YP });
      for (i = 0; i < Math.max(-a, 0); i++) N.push({ x: COL(i), y: YN });
      P.concat(N).forEach(function (q, k) { ink = ink.concat(chipInk(q.x, q.y, k < P.length ? 1 : -1)); });
      st.push({ say: 'Show ' + f(a) + ': ' + cnt(abs(a), colour(a) + ' counter') + '.', ink: ink });
      if (op === '+') {
        ink = []; var add = b > 0 ? P : N, start = add.length;
        for (i = 0; i < abs(b); i++) { var q2 = { x: COL(start + i), y: b > 0 ? YP : YN }; add.push(q2); ink = ink.concat(chipInk(q2.x, q2.y, sg(b))); }
        st.push({ say: 'Adding ' + p(b) + ' puts in ' + cnt(abs(b), colour(b) + ' counter') + '.', ink: ink });
        var pr = Math.min(P.length, N.length);
        if (pr) {
          ink = [];
          for (i = 0; i < pr; i++) ink.push({ t: 'rect', x: COL(i) - 18, y: YP - 18, width: 36, height: YN - YP + 36, rx: 16, cls: 'ring' }, crossInk(P[i]), crossInk(N[i]));
          st.push({ say: 'Each yellow and red counter make a zero pair, worth 0. Cross out ' + cnt(pr, 'zero pair') + '.', ink: ink });
        }
      } else {
        var have = b > 0 ? P : N, need = Math.max(0, abs(b) - have.length);
        if (need) {
          ink = []; var c0 = Math.max(P.length, N.length);
          for (i = 0; i < need; i++) { var pp = { x: COL(c0 + i), y: YP }, nn = { x: COL(c0 + i), y: YN }; P.push(pp); N.push(nn); ink = ink.concat(chipInk(pp.x, pp.y, 1), chipInk(nn.x, nn.y, -1)); ink.push({ t: 'rect', x: pp.x - 18, y: YP - 18, width: 36, height: YN - YP + 36, rx: 16, cls: 'ring' }); }
          st.push({ say: 'We must take away ' + cnt(abs(b), colour(b) + ' counter') + ', but there ' + (have.length === 1 ? 'is only 1' : 'are only ' + have.length) + '. Add ' + cnt(need, 'zero pair') + ': they are worth 0, so the value is still ' + f(a) + '.', ink: ink });
        }
        var from = b > 0 ? P : N; ink = [];
        for (i = 0; i < abs(b); i++) ink.push(crossInk(from[from.length - 1 - i]));
        st.push({ say: 'Now take away ' + cnt(abs(b), colour(b) + ' counter') + '.', ink: ink });
      }
      st.push({ say: (ans ? cnt(abs(ans), colour(ans) + ' counter') + (abs(ans) === 1 ? ' is' : ' are') + ' left: ' + f(ans) + '.' : 'Nothing is left: 0.'), ink: [Tx(560, 128, '= ' + f(ans), 'big good', 'end')] });
    }
    if (mode !== 'symbols') {
      var lo = Math.min(0, a, ans) - 1, hi = Math.max(0, a, ans) + 1, Y = mode === 'both' ? 268 : 236, A = axisInk(lo, hi, Y);
      if (op === '-' && mode === 'line') st.push({ say: 'Subtracting ' + show(p(b)) + ' is adding its opposite, ' + show(p(c)) + '.', ink: [Tx(300, 100, '= ' + f(a) + ' + ' + p(c))] });
      st.push({ say: 'On the number line, the first arrow goes from 0 to ' + show(f(a)) + '.', ink: A.ink.concat(arrowInk(A.X, 0, a, Y - 24)) });
      st.push({ say: op === '+' ? 'Then ' + show(p(b)) + ': ' + abs(b) + (b > 0 ? ' to the right.' : ' to the left.') : 'Taking away ' + show(p(b)) + ' moves the same way as adding ' + show(p(c)) + ': ' + abs(c) + (c > 0 ? ' to the right.' : ' to the left.'), ink: arrowInk(A.X, a, c, Y - 48).concat([{ t: 'circle', cx: A.X(ans), cy: Y, r: 8, cls: 'dotmark good' }]) });
    } else {
      if (op === '-') st.push({ say: 'Subtracting is adding the opposite.', ink: [Tx(300, 120, '= ' + f(a) + ' + ' + p(c))] });
      st.push({ say: sg(a) * sg(c) >= 0 ? 'Same signs: add the sizes and keep the sign.' : 'Different signs: the zero pairs cancel. The sign is the sign of the number further from zero.', ink: [Tx(300, 200, sg(a) * sg(c) >= 0 ? abs(a) + ' + ' + abs(c) + ' = ' + abs(ans) : (abs(a) > abs(c) ? abs(a) + ' − ' + abs(c) : abs(c) + ' − ' + abs(a)) + ' = ' + abs(ans), 'lab')] });
    }
    st.push({ say: 'So ' + show(E) + ' = ' + show(f(ans)) + '.', ink: [Tx(300, 328, E + ' = ' + f(ans), mode === 'both' ? 'lab good' : 'big good')] });
    return st;
  }
  // "find the mistake" boards (research: Jo's −3 + (−4) = 7 and friends)
  var MISTAKES = {
    same: { who: 'Jo', a: -3, op: '+', b: -4, wrong: 7, why: 'two negatives make a positive' },
    diff: { who: 'Ravi', a: -7, op: '+', b: 3, wrong: -10, why: 'he added 7 and 3 and kept the minus sign' },
    subpos: { who: 'Mia', a: 3, op: '-', b: 7, wrong: 4, why: 'she took the smaller number from the bigger one' },
    subneg: { who: 'Sam', a: 5, op: '-', b: -3, wrong: 2, why: 'he thought taking away −3 is taking away 3' }
  };
  function boardMistake(k) {
    var m = MISTAKES[k], E = eqs(m.a, m.op, m.b), ans = val(m.a, m.op, m.b), st = boardCalc(m.a, m.op, m.b, 'both');
    st[0] = { say: m.who + ' wrote ' + show(E) + ' = ' + show(f(m.wrong)) + ', because ' + m.why + '. Let’s check with counters.', ink: [Tx(300, 46, E + ' = ' + f(m.wrong) + ' ?')] };
    st[st.length - 1] = { say: 'The counters show ' + show(f(ans)) + ', not ' + show(f(m.wrong)) + '. So ' + m.who + ' made a mistake: ' + show(E) + ' = ' + show(f(ans)) + '.', ink: [Tx(300, 328, '✗ ' + f(m.wrong) + '   ✓ ' + f(ans), 'lab good')] };
    return st;
  }
  function modeFor(level) { return level <= 2 ? 'both' : level === 3 ? 'line' : 'symbols'; }
  function boardAudit(B) {
    var bad = '';
    B.steps.forEach(function (s) { s.ink.forEach(function (sh) { var xs = [sh.x, sh.x1, sh.x2, sh.cx].filter(function (v) { return v != null; }), ys = [sh.y, sh.y1, sh.y2, sh.cy].filter(function (v) { return v != null; }); if (xs.some(function (v) { return v < 0 || v > 600; }) || ys.some(function (v) { return v < 0 || v > 340; })) bad = 'shape off the board'; if (sh.x != null && sh.width != null && sh.x + sh.width > 600) bad = 'rect off the board'; }); });
    return bad;
  }
  // board numbers near q's but different: sizes up to 6 so the counters fit
  function boardPair(q, gen, R) { for (var g = 0; g < 60; g++) { var x = gen(R); if (x.a !== q.a || x.b !== q.b) return x; } return gen(R); }

  window.G23Int = { ri: ri, nz: nz, f: f, p: p, sym: sym, eqs: eqs, val: val, sg: sg, say: say, shuffle: shuffle, pick: pick, colour: colour, cnt: cnt,
    detectAdd: detectAdd, detectSub: detectSub, detect: detect, tip: tip, steps: steps, fig: fig, lineFor: lineFor, askMat: askMat, workedCfg: workedCfg, modelFig: modelFig, calcQ: calcQ,
    Tx: Tx, chipInk: chipInk, axisInk: axisInk, arrowInk: arrowInk, boardCalc: boardCalc, boardMistake: boardMistake, modeFor: modeFor, boardAudit: boardAudit, boardPair: boardPair };
})();
