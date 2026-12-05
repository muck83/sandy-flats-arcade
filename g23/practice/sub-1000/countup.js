/* Practice to 100, sub-1000: Count up to subtract. When the two numbers are close (705 − 688, 400 − 385), start at the
   smaller number and count up to the larger one: to the next ten, to the next hundred, then the rest
   (688 → 690 is 2, 690 → 700 is 10, 700 → 705 is 5: 17). The number line tool starts at the smaller number.
   0-39: up to a hundreds number (400 − 385, 700 − 692); 40-79: across a hundred (705 − 688, 612 − 587), some up to a
   hundreds number; 80-100 (gold): wider gaps up to 80 (812 − 765), "How far is it from 688 to 705?" and comparison
   stories. Tags (the lesson's): op-confusion, count-start (counted both end numbers: answer + 1), smaller-from-larger or
   across-zero (took the digits apart the wrong way), slip, count-error (one part of the count left out).
   Whiteboard: an open number line from the smaller number up to the larger, through the next ten and hundred. */
(function () {
  var K = window.G23Sub1000, ri = K.ri, O = K.O;
  // 'hund': up to a hundreds number; 'across': just past a hundred (gap up to 40); 'wide': past a hundred, gap 30-80
  function gen(kind, R) {
    for (var g = 0; g < 300; g++) {
      var hh = ri(2, 9, R) * 100, a, b;
      if (kind === 'hund') { a = hh; b = hh - ri(3, 29, R); }
      else if (kind === 'across') { a = hh + ri(1, 19, R); b = hh - ri(2, 25, R); if (a - b > 40) continue; }
      else { a = hh + ri(5, 45, R); b = hh - ri(12, 48, R); if (a - b < 30 || a - b > 80) continue; }
      if (a > 999 || b < 100 || !O(b) || a - b < 3) continue;
      return { a: a, b: b };
    }
    return kind === 'hund' ? { a: 400, b: 385 } : kind === 'across' ? { a: 705, b: 688 } : { a: 812, b: 765 };
  }
  // the parts of the count up: to the next ten, to the next hundred, then the rest
  function parts(b, a) {
    var out = [], pos = b, nt = Math.ceil((pos + 1) / 10) * 10;
    if (O(pos) && nt <= a && nt % 100) { out.push({ from: pos, to: nt }); pos = nt; }
    var nh = Math.ceil((pos + 1) / 100) * 100;
    if (pos % 100 && nh <= a) { out.push({ from: pos, to: nh }); pos = nh; }
    if (pos < a) out.push({ from: pos, to: a });
    return out;
  }
  function hopsFor(ps) { var h = []; ps.forEach(function (s) { var d = s.to - s.from, i; for (i = 0; i < Math.floor(d / 100); i++) h.push(100); for (i = 0; i < Math.floor(d / 10) % 10; i++) h.push(10); for (i = 0; i < d % 10; i++) h.push(1); }); return h; }
  function detect(a, b, v) {
    var ans = a - b;
    if (v === ans) return null;
    if (v === a + b) return 'op-confusion';
    if (v === ans + 1) return 'count-start';
    var ps = parts(b, a);
    if (ps.length > 1 && ps.some(function (s) { return v === s.to - s.from; })) return 'count-error';
    return K.detect(a, b, v, { count: true });
  }
  function tip(tag, a, b) {
    var ps = parts(b, a), route = ps.map(function (s) { return s.to; }).join(', then ');
    return {
      'op-confusion': 'The numbers are close, so the answer is small. Count up from ' + b + ' to ' + a + '.',
      'count-start': 'Count the jumps, not the numbers. Don’t count ' + b + ': your first jump lands on ' + (b + 1) + '.',
      'smaller-from-larger': 'Taking the digits apart is tricky here. The numbers are close, so count up from ' + b + ' to ' + route + '.',
      'across-zero': 'Breaking across the zero is tricky here. The numbers are close, so count up from ' + b + ' to ' + route + '.',
      'slip': 'So close! Count the jumps from ' + b + ' to ' + a + ' again.',
      'count-error': 'Count every part: from ' + b + ' up to ' + route + '. Then add the parts together.'
    }[tag] || '';
  }
  var COMPARE = [
    function (a, b, n, m) { return n + ' has ' + a + ' beads. ' + m + ' has ' + b + ' beads. How many more beads does ' + n + ' have?'; },
    function (a, b) { return 'At Apple Tree Farm, the red barn holds ' + a + ' apples and the green barn holds ' + b + '. How many more apples are in the red barn?'; },
    function (a, b) { return 'A falcon flew ' + a + ' metres. A pigeon flew ' + b + ' metres. How much further did the falcon fly?'; },
    function (a, b, n, m) { return 'In a reading race, ' + n + ' read ' + a + ' pages and ' + m + ' read ' + b + ' pages. How many fewer pages did ' + m + ' read?'; }
  ];
  function make(score, R, recent) {
    var level = K.level(score), r = R();
    var kind = level === 1 ? 'hund' : level === 2 ? (r < 0.7 ? 'across' : 'hund') : (r < 0.45 ? 'across' : r < 0.8 ? 'wide' : 'hund');
    var form = level === 3 ? K.pickOne(['plain', 'far', 'compare'], R) : 'plain';
    var p = K.fresh(function (R) { var n = gen(kind, R); n.key = n.a + '-' + n.b + (form === 'plain' ? '' : '|' + form); return n; }, R, recent);
    var a = p.a, b = p.b, ans = a - b, ps = parts(b, a);
    var q = K.subQ(a, b, { key: p.key, kind: 'countup-' + form, level: level });
    q.span = kind;
    q.detect = function (v) { return detect(a, b, v); };
    q.tip = function (tag) { return tip(tag, a, b); };
    q.explain = { steps: ['Start at ' + b + ' and count up to ' + a + '.'].concat(ps.map(function (s) { return s.from + ' → ' + s.to + ' is ' + (s.to - s.from) + '.'; }),
      [ps.map(function (s) { return s.to - s.from; }).join(' + ') + ' = ' + ans + ', so ' + a + ' − ' + b + ' = ' + ans + '.']), line: { start: b, to: a, hops: hopsFor(ps) } };
    if (form === 'far') { q.text = 'How far is it from ' + b + ' to ' + a + '?'; q.say = q.text; q.eq = null; }
    if (form === 'compare') { var i = Math.floor(R() * K.NAMES.length); q.text = K.pickOne(COMPARE, R)(a, b, K.NAMES[i], K.NAMES[(i + 5) % K.NAMES.length]); q.say = q.text; }
    q.lineStart = b; // count up from the smaller number
    return q;
  }
  function board(q, R) {
    var p; for (var g = 0; g < 60; g++) { p = gen(q.span || 'across', R); if (p.a !== q.a || p.b !== q.b) break; }
    var a = p.a, b = p.b, ans = a - b, ps = parts(b, a), sum = ps.map(function (s) { return s.to - s.from; });
    return { title: 'Counting up to subtract', steps: K.lineSketch(b, sum, {
      eq: a + ' − ' + b, intro: 'Let’s work out ' + a + ' − ' + b + '. The numbers are close, so let’s count up from ' + b + ' to ' + a + '.',
      jumpSay: function (i, from, to) { var d = to - from; return i === 0 && ps.length > 1 && to % 10 === 0 ? 'First jump up to the next ' + (to % 100 ? 'ten' : 'hundred') + ': ' + from + ' to ' + to + ' is ' + d + '.' : to % 100 === 0 ? 'Then up to the next hundred: ' + from + ' to ' + to + ' is ' + d + '.' : 'Then ' + from + ' to ' + to + ' is ' + d + '.'; },
      final: (sum.length > 1 ? sum.join(' + ') + ' = ' : a + ' − ' + b + ' = ') + ans, finalCls: sum.length > 2 ? 'lab good' : 'big good',
      endSay: (sum.length > 1 ? sum.join(' + ') + ' = ' + ans + '. ' : '') + 'So ' + a + ' − ' + b + ' = ' + ans + '.'
    }) };
  }
  function audit(q) {
    var a = q.a, b = q.b, ans = a - b;
    if (!(b >= 100 && a <= 999 && ans >= 3 && ans <= 80)) return 'numbers out of range: ' + a + ' − ' + b;
    if (Math.floor(a / 100) === Math.floor(b / 100) && a % 100) return 'should reach or pass a hundred: ' + a + ' − ' + b;
    if (q.level === 1 && a % 100) return 'level 1 counts up to a hundreds number';
    if (q.level < 3 && (ans > 40 || q.kind !== 'countup-plain')) return 'wide gaps and word forms only in gold';
    if (q.ans !== ans || q.lineStart !== b) return 'answer or line start';
    return '';
  }
  G23Practice.register({ id: 's1k-countup', make: make, board: board, boardAudit: K.boardAudit, audit: audit, lineMax: 1000, jumps: [100, 10, 1] });
})();
