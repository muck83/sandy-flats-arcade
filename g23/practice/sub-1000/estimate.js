/* Practice to 100, sub-1000: Estimate first. Round each number to the nearest hundred (gold: also the nearest ten) to
   estimate a difference. 0-39: both numbers close to a hundreds number (612 − 289: about 600 − 300 = 300), choices like
   about 300 / about 400 / about 900; 40-79: any numbers, where rounding both down (or both up) would be off;
   80-100 (gold): a third "round to the nearest ten" (347 − 182: about 350 − 180 = 170), and two thirds "Is 612 − 289 =
   423 reasonable?" (yes or no, with the estimate). No number is exactly halfway (no x50 for hundreds, no x5 for tens).
   Tags (the lesson's): estimate-off (rounded the wrong way, or did not use the estimate to judge), op-confusion (added).
   Whiteboard: each number on a short number line between two hundreds (or tens), rounded to the nearer one, then the
   estimate. */
(function () {
  var K = window.G23Sub1000, ri = K.ri;
  function r100(n) { return Math.round(n / 100) * 100; }
  function r10(n) { return Math.round(n / 10) * 10; }
  // numbers for a level: near = within 30 of a hundred; any = not halfway
  function nums(form, level, R) {
    for (var g = 0; g < 300; g++) {
      var a, b;
      if (form === 'ten') { a = ri(150, 989, R); b = ri(110, a - 60, R); if (a % 10 === 5 || b % 10 === 5 || a % 10 === 0 || b % 10 === 0) continue; }
      else if (level === 1) { a = ri(3, 9, R) * 100 + ri(-30, 30, R); b = ri(1, Math.floor(a / 100) - 1, R) * 100 + ri(-30, 30, R); }
      else {
        a = ri(250, 980, R); b = ri(110, a - 120, R);
        if (form === 'round' && Math.floor(a / 100) * 100 - Math.floor(b / 100) * 100 === r100(a) - r100(b) && Math.ceil(a / 100) * 100 - Math.ceil(b / 100) * 100 === r100(a) - r100(b)) continue;
      }
      if (b < 100 || a > 999 || a - b < 100 && form !== 'ten' || a % 100 === 50 || b % 100 === 50 || a % 100 === 0 || b % 100 === 0) continue;
      var est = form === 'ten' ? r10(a) - r10(b) : r100(a) - r100(b);
      if (est < 100 && form !== 'ten' || est < 20) continue;
      if (form === 'reason' && Math.abs(a - b - est) > 60) continue;
      return { a: a, b: b, est: est };
    }
    return { a: 612, b: 289, est: 300 };
  }
  function make(score, R, recent) {
    var level = K.level(score), r = R();
    var form = level < 3 ? 'round' : r < 0.33 ? 'ten' : 'reason';
    var p = K.fresh(function (R) { var n = nums(form, level, R); n.key = n.a + '-' + n.b + ':' + form; return n; }, R, recent);
    var a = p.a, b = p.b, est = p.est, ans = a - b, q = { key: p.key, a: a, b: b, est: est, form: form, kind: 'estimate-' + form, level: level, input: 'choice', tools: [] };
    var opts, ra = form === 'ten' ? r10(a) : r100(a), rb = form === 'ten' ? r10(b) : r100(b), place = form === 'ten' ? 'ten' : 'hundred';
    if (form === 'reason') {
      var right = R() < 0.5, slips = [ans + 100, ans - 100, K.sfl(a, b), ans + 200].filter(function (v) { return v !== ans && v >= 1 && v <= 999 && Math.abs(v - est) >= 90; });
      var shown = right || !slips.length ? ans : K.pickOne(slips, R), ok = shown === ans, i = Math.floor(R() * K.NAMES.length);
      q.shown = shown;
      q.text = K.NAMES[i] + ' says ' + a + ' − ' + b + ' = ' + shown + '. Estimate to check. Is that reasonable?'; q.say = q.text.replace(/−/g, 'minus').replace(/=/g, 'equals');
      opts = [{ t: 'Yes: ' + ra + ' − ' + rb + ' = ' + est + ', and ' + shown + ' is close to ' + est, ok: ok, tag: ok ? null : 'estimate-off' }, { t: 'No: ' + ra + ' − ' + rb + ' = ' + est + ', and ' + shown + ' is far from ' + est, ok: !ok, tag: ok ? 'estimate-off' : null }];
    } else {
      q.text = 'Round to the nearest ' + place + ' to estimate. About how much is ' + a + ' − ' + b + '?'; q.say = q.text.replace(/−/g, 'minus');
      var down = form === 'ten' ? Math.floor(a / 10) * 10 - Math.floor(b / 10) * 10 : Math.floor(a / 100) * 100 - Math.floor(b / 100) * 100;
      var upv = form === 'ten' ? Math.ceil(a / 10) * 10 - Math.ceil(b / 10) * 10 : Math.ceil(a / 100) * 100 - Math.ceil(b / 100) * 100;
      var off = form === 'ten' ? (est - 10 > 0 ? est - 10 : est + 10) : down !== est ? down : upv !== est ? upv : est - 100 >= 100 ? est - 100 : est + 100;
      if (form === 'ten' && off === est - 10 && R() < 0.5) off = est + 10;
      var third = form === 'ten' ? r100(a) - r100(b) : ra + rb;
      opts = [{ t: 'about ' + est, ok: true }, { t: 'about ' + off, tag: 'estimate-off' }];
      if (third !== est && third !== off) opts.push({ t: 'about ' + third, tag: form === 'ten' ? 'estimate-off' : 'op-confusion' });
      else opts.push({ t: 'about ' + (ra + rb), tag: 'op-confusion' });
      opts = K.shuffle(opts, R);
    }
    q.choices = opts.map(function (x) { return x.t; }); q.ans = opts.map(function (x) { return !!x.ok; }).indexOf(true);
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
    q.tip = function (tag) {
      return {
        'estimate-off': form === 'reason' ? 'Round first: ' + a + ' is about ' + ra + ' and ' + b + ' is about ' + rb + '. ' + ra + ' − ' + rb + ' = ' + est + '. An answer near ' + est + ' makes sense; one far away needs checking.'
          : 'Round each number to the nearer ' + place + ': ' + a + ' is closer to ' + ra + ', and ' + b + ' is closer to ' + rb + '.',
        'op-confusion': 'That is about how much they make together. Take away: ' + ra + ' − ' + rb + '.'
      }[tag] || '';
    };
    var steps = [a + ' is closer to ' + ra + ' than to ' + (ra === (form === 'ten' ? Math.floor(a / 10) * 10 : Math.floor(a / 100) * 100) ? ra + (form === 'ten' ? 10 : 100) : ra - (form === 'ten' ? 10 : 100)) + ', so it is about ' + ra + '.',
      b + ' is about ' + rb + '.', ra + ' − ' + rb + ' = ' + est + ', so ' + a + ' − ' + b + ' is about ' + est + '.'];
    if (form === 'reason') steps.push(q.shown + (q.shown === ans ? ' is close to ' + est + ', so it is reasonable.' : ' is far from ' + est + ', so it is not reasonable. (The real answer is ' + ans + '.)'));
    q.explain = { steps: steps };
    return q;
  }

  /* ---------- whiteboard: round each number on a short number line ---------- */
  var Tx = K.Tx;
  function mini(n, step, y) {
    var lo = Math.floor(n / step) * step, hi = lo + step, X = function (v) { return 60 + (v - lo) / step * 260; }, near = Math.round(n / step) * step, ink = [];
    ink.push({ t: 'line', x1: 50, y1: y, x2: 330, y2: y, cls: 'axis' }, { t: 'line', x1: X(lo), y1: y - 9, x2: X(lo), y2: y + 9, cls: 'axis' }, { t: 'line', x1: X(hi), y1: y - 9, x2: X(hi), y2: y + 9, cls: 'axis' }, { t: 'line', x1: X(lo + step / 2), y1: y - 5, x2: X(lo + step / 2), y2: y + 5, cls: 'axis' });
    ink.push(Tx(X(lo), y + 30, lo, 'tick'), Tx(X(hi), y + 30, hi, 'tick'), { t: 'circle', cx: X(n), cy: y, r: 7, cls: 'dotmark' }, Tx(X(n), y - 16, n, 'small'));
    var x1 = X(n), x2 = X(near), hgt = Math.max(12, Math.abs(x2 - x1) * 0.3);
    var hop = { t: 'path', d: 'M' + x1 + ' ' + (y + 4) + ' Q' + (x1 + x2) / 2 + ' ' + (y + 4 + 2 * hgt) + ' ' + x2 + ' ' + (y + 4), cls: 'hop' };
    return { line: ink, hop: [hop, Tx(460, y + 8, n + ' → ' + near, 'lab')], near: near };
  }
  function board(q, R) {
    var form = q.form, p; do { p = nums(form, q.level, R); } while (p.a === q.a && p.b === q.b);
    var a = p.a, b = p.b, step = form === 'ten' ? 10 : 100, A = mini(a, step, 90), B = mini(b, step, 186), est = A.near - B.near, steps = [];
    steps.push({ say: 'About how much is ' + a + ' − ' + b + '? Let’s round each number to the nearest ' + (step === 10 ? 'ten' : 'hundred') + '. ' + a + ' is between ' + (A.near === Math.floor(a / step) * step ? A.near + ' and ' + (A.near + step) : (A.near - step) + ' and ' + A.near) + '.',
      ink: [Tx(300, 34, 'About ' + a + ' − ' + b + '?', 'lab')].concat(A.line) });
    steps.push({ say: a + ' is closer to ' + A.near + ', so ' + a + ' is about ' + A.near + '.', ink: A.hop });
    steps.push({ say: b + ' is closer to ' + B.near + ', so ' + b + ' is about ' + B.near + '.', ink: B.line.concat(B.hop) });
    var fin = [Tx(300, 290, A.near + ' − ' + B.near + ' = ' + est, 'big good')];
    if (form === 'reason') {
      var good = R() < 0.5, shown = good ? a - b : a - b + (a - b + 100 <= 999 ? 100 : -100);
      steps.push({ say: A.near + ' − ' + B.near + ' = ' + est + '. So the answer should be about ' + est + '.', ink: fin });
      steps.push({ say: 'Someone says ' + a + ' − ' + b + ' = ' + shown + '. ' + shown + (good ? ' is close to ' + est + ', so it is reasonable.' : ' is far from ' + est + ', so it is not reasonable. Check it again!'),
        ink: [Tx(300, 334, a + ' − ' + b + ' = ' + shown + (good ? '  ✓ reasonable' : '  ✗ not reasonable'), 'small', 'middle', good ? 'fill:#2E7D4F' : 'fill:#C0392B')] });
    } else steps.push({ say: A.near + ' − ' + B.near + ' = ' + est + '. So ' + a + ' − ' + b + ' is about ' + est + '.', ink: fin.concat([K.rect(130, 250, 340, 56, 'ring'), Tx(300, 334, 'about ' + est, 'small', 'middle', 'fill:#2E7D4F')]) });
    return { title: step === 10 ? 'Estimate: nearest ten' : 'Estimate: nearest hundred', steps: steps };
  }
  function audit(q) {
    var a = q.a, b = q.b, ans = a - b;
    if (a > 999 || b < 100 || ans < 1) return 'numbers';
    var est = q.form === 'ten' ? r10(a) - r10(b) : r100(a) - r100(b);
    if (est !== q.est) return 'estimate';
    if (q.form !== 'ten' && (a % 100 === 50 || b % 100 === 50)) return 'halfway number';
    if (q.form === 'ten' && (a % 10 === 5 || b % 10 === 5)) return 'halfway number';
    if (q.level < 3 && q.form !== 'round') return 'gold form early';
    if (q.form === 'reason') {
      if ((q.shown === ans) !== (q.ans === 0)) return 'yes/no wrong for ' + q.text;
      if (Math.abs(ans - est) > 60 || q.shown !== ans && Math.abs(q.shown - est) < 90) return 'not a fair judgement';
    } else if (q.choices[q.ans] !== 'about ' + est) return 'right estimate';
    if (q.level === 1 && (Math.abs(a - r100(a)) > 30 || Math.abs(b - r100(b)) > 30)) return 'level 1 numbers near a hundred';
    return '';
  }
  G23Practice.register({ id: 's1k-estimate', make: make, board: board, boardAudit: K.boardAudit, audit: audit, lineMax: 1000, jumps: [100, 10, 1] });
})();
