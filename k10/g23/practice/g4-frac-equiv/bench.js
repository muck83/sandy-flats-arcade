/* Practice to 100, g4-frac-equiv: Compare with 0, 1/2 and 1 (the research's step 7: benchmarks).
   0-39: is it less than, equal to or more than 1/2? (a number line is drawn); 40-69: the same with symbols only, and
   against 1 (fractions past 1 too); 70-89: two fractions on opposite sides of 1/2 (the tops often mislead: 5/12 and
   3/5); 90-100 (gold): one piece short of 1 (5/6 and 7/8: which missing piece is smaller?) and which is closer to 1.
   Tags: half-benchmark, numerators-only, reverse-rule, gap-thinking, bigger-denominator-bigger. Whiteboard: the
   benchmark drawn on a number line, half of the bottom number found, then the comparison; the gap version shows the
   two missing pieces side by side. */
(function () {
  var K = window.G23G4F, ri = K.ri, fs = K.fs, T = K.T, F = K.F;
  var HALF = ['Less than 1/2', 'Equal to 1/2', 'More than 1/2'], ONE = ['Less than 1', 'Equal to 1', 'More than 1'];
  function opposite(R) {
    for (var g = 0; g < 80; g++) {
      var d1 = K.pickOne([3, 4, 5, 6, 7, 8, 9, 10, 12], R), d2 = K.pickOne([3, 4, 5, 6, 7, 8, 9, 10, 12], R), a = [ri(1, d1 - 1, R), d1], b = [ri(1, d2 - 1, R), d2];
      if (d1 !== d2 && (K.val(a) - 0.5) * (K.val(b) - 0.5) < 0 && K.gcd(a[0], a[1]) === 1 && K.gcd(b[0], b[1]) === 1) return [a, b];
    }
    return [[5, 12], [3, 5]];
  }
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4;
    var p = K.pick(function (R) {
      var o = { level: level };
      if (level <= 2) {
        o.ref = level === 2 && R() < 0.4 ? 1 : 0.5;
        var d = K.pickOne(o.ref === 1 ? [3, 4, 5, 6, 8, 10] : [4, 6, 8, 10, 12, 5, 7, 9], R);
        o.f = o.ref === 1 ? [ri(1, 2 * d - 1, R), d] : [ri(1, d - 1, R), d];
        o.key = fs(o.f) + 'vs' + o.ref;
      } else if (level === 3) { o.pr = opposite(R); if (R() < 0.5) o.pr.reverse(); o.key = fs(o.pr[0]) + '?' + fs(o.pr[1]); }
      else {
        var d1 = K.pickOne([3, 4, 5, 6, 7, 8, 9, 10, 12], R), d2 = K.pickOne([3, 4, 5, 6, 7, 8, 9, 10, 12], R);
        while (d2 === d1) d2 = K.pickOne([3, 4, 5, 6, 8, 10, 12], R);
        o.pr = [[d1 - 1, d1], [d2 - 1, d2]]; o.form = R() < 0.6 ? 'sym' : 'closer'; o.key = fs(o.pr[0]) + '?' + fs(o.pr[1]) + o.form;
      }
      return o;
    }, R, recent);
    var q;
    if (level <= 2) {
      var f = p.f, list = p.ref === 1 ? ONE : HALF, v = K.val(f), ans = v < p.ref ? 0 : v === p.ref ? 1 : 2, d = f[1];
      q = { key: p.key, kind: 'bench-' + (p.ref === 1 ? 'one' : 'half'), level: level, f: f, ref: p.ref, input: 'choice', choices: list.slice(), ans: ans, tools: [] };
      q.text = 'Is ' + fs(f) + ' less than, equal to or more than ' + (p.ref === 1 ? '1' : '1/2') + '?'; q.say = K.say(q.text);
      q.eq = [K.fr(f[0], f[1]), '?', p.ref === 1 ? '1' : K.fr(1, 2)];
      if (level === 1) q.fig = K.html(K.FS({ num: f[0], den: d, models: ['line'], hideNew: true }) + K.FS({ num: 1, den: 2, models: ['line'], labels: 'none', hideNew: true }));
      q.check = function (i) { return i === q.ans; };
      q.detect = function (i) { if (i === q.ans) return null; if (p.ref === 1) return 'past-one'; if (i === 1) return 'half-benchmark'; return i === 2 && f[0] > 1 ? 'numerators-only' : i === 2 ? 'half-benchmark' : 'reverse-rule'; };
      q.tip = function (tag) { return tag === 'past-one' ? d + '/' + d + ' = 1. Compare the top number with ' + d + '.' : tag === 'reverse-rule' ? 'Half of ' + d + ' is ' + d / 2 + '. ' + f[0] + ' is more than that, so ' + fs(f) + ' is more than 1/2.' : K.tip(tag, { d: d }); };
      q.explain = { steps: p.ref === 1 ? [d + '/' + d + ' = 1.', f[0] + ' is ' + (f[0] < d ? 'less than' : f[0] === d ? 'equal to' : 'more than') + ' ' + d + '.', 'So ' + fs(f) + ' is ' + list[ans].toLowerCase() + '.'] : ['Half of ' + d + ' is ' + d / 2 + ', so 1/2 = ' + (d % 2 ? d / 2 + ' out of ' + d : fs([d / 2, d])) + '.', f[0] + ' is ' + (ans === 0 ? 'less than' : ans === 1 ? 'equal to' : 'more than') + ' ' + d / 2 + '.', 'So ' + fs(f) + ' is ' + list[ans].toLowerCase() + '.'] };
      if (level === 2 && p.ref === 0.5) K.reveal(q, K.FS({ compare: [{ num: f[0], den: f[1], hide: true }, { num: 1, den: 2, hide: true }] }), 'Show the number lines');
    } else if (level === 3 || p.form === 'sym') {
      q = K.cmpQ(p.pr[0], p.pr[1], { key: p.key, kind: level === 3 ? 'cmp-half' : 'cmp-gap', level: level });
    } else {
      var a = p.pr[0], b = p.pr[1], big = K.val(a) > K.val(b) ? a : b, opts = [{ t: fs(a), ok: big === a, tag: 'gap-thinking' }, { t: fs(b), ok: big === b, tag: 'gap-thinking' }, { t: 'Both the same', tag: 'gap-thinking' }];
      q = { key: p.key, kind: 'cmp-closer', level: 4, a: a, b: b, input: 'choice', choices: opts.map(function (o) { return o.t; }), ans: opts.map(function (o) { return !!o.ok; }).indexOf(true), tools: [] };
      q.text = 'Which is closer to 1: ' + fs(a) + ' or ' + fs(b) + '?'; q.say = K.say(q.text);
      q.check = function (i) { return i === q.ans; };
      q.detect = function (i) { return i === q.ans ? null : opts[i].tag; };
      q.tip = function (tag) { return K.tip(tag, {}); };
      q.explain = { steps: K.cmpWhy(a, b).steps };
    }
    q.pr = p.pr;
    return q;
  }
  function board(q, R) {
    var X = 70, W = 460, steps = [];
    if (q.level === 4) {
      var d1 = K.pickOne([4, 5, 6], R), d2 = K.pickOne([8, 10, 12], R), a = [d1 - 1, d1], b = [d2 - 1, d2];
      steps.push({ say: fs(a) + ' and ' + fs(b) + ' are both one piece short of 1. Are they equal?', ink: K.nline(X, 110, W, d1, 1, { labels: false }).concat(K.nline(X, 210, W, d2, 1), [K.dot(X + W * K.val(a), 110), K.dot(X + W * K.val(b), 210)], F(X + W * K.val(a), 66, a[0], a[1], 'small'), F(X + W * K.val(b), 166, b[0], b[1], 'small')) });
      steps.push({ say: 'Look at the missing pieces: 1/' + d1 + ' and 1/' + d2 + '. 1/' + d2 + ' is the smaller piece.', ink: [{ t: 'line', x1: X + W * K.val(a), y1: 132, x2: X + W, y2: 132, cls: 'hop back' }, { t: 'line', x1: X + W * K.val(b), y1: 232, x2: X + W, y2: 232, cls: 'hop back' }, T(X + W + 22, 139, '1/' + d1, 'small red', 'start'), T(X + W + 22, 239, '1/' + d2, 'small red', 'start')] });  // beside each gap, past the end of its line (clear of the 1 under it)
      steps.push({ say: 'The smaller gap is closer to 1. So ' + fs(b) + ' > ' + fs(a) + '. Being one piece short does not make them equal.', ink: [T(300, 318, fs(b) + ' > ' + fs(a), 'good')] });
      return { title: 'How far from 1?', steps: steps };
    }
    var f; for (var g = 0; g < 30; g++) { var d = K.pickOne([6, 8, 10, 12], R); f = [ri(1, d - 1, R), d]; if (f[0] * 2 !== d && (!q.f || fs(f) !== fs(q.f))) break; }
    var dd = f[1];
    steps.push({ say: 'Is ' + fs(f) + ' more or less than 1/2?', ink: K.nline(X, 170, W, dd, 1).concat(F(300, 46, f[0], f[1], '')) });
    steps.push({ say: 'Half of ' + dd + ' is ' + dd / 2 + ', so 1/2 is ' + dd / 2 + ' of ' + dd + ' spaces: right in the middle.', ink: [{ t: 'line', x1: X + W / 2, y1: 130, x2: X + W / 2, y2: 210, cls: 'hop back' }, T(X + W / 2, 122, '1/2 = ' + fs([dd / 2, dd]), 'small red')] });
    steps.push({ say: fs(f) + ' is ' + f[0] + ' spaces from 0: ' + (f[0] * 2 < dd ? 'before' : 'after') + ' the middle.', ink: K.hops(X, 170, W, dd, f[0]).concat([K.dot(X + W * K.val(f), 170, true)]) });
    steps.push({ say: f[0] + ' is ' + (f[0] * 2 < dd ? 'less' : 'more') + ' than ' + dd / 2 + ', so ' + fs(f) + (f[0] * 2 < dd ? ' < 1/2.' : ' > 1/2.') + (q.level === 3 ? ' Do this for each fraction: if they are on different sides of 1/2, you are done.' : ''), ink: [T(300, 290, fs(f) + (f[0] * 2 < dd ? ' < ' : ' > ') + '1/2', 'big good')] });
    return { title: 'Using 1/2 as a benchmark', steps: steps };
  }
  function audit(q) {
    if (q.level <= 2) { var v = K.val(q.f), want = v < q.ref ? 0 : v === q.ref ? 1 : 2; return q.ans === want ? '' : 'key'; }
    if (q.level === 3 && (K.val(q.a) - 0.5) * (K.val(q.b) - 0.5) >= 0) return 'not across 1/2';
    if (q.level === 4 && (q.a[1] - q.a[0] !== 1 || q.b[1] - q.b[0] !== 1)) return 'not one piece short';
    if (q.kind.indexOf('cmp-') === 0 && q.choices[0] === '>' && q.ans !== K.symAns(q.a, q.b)) return 'key';
    return '';
  }
  G23Practice.register({ id: 'g4f-bench', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
