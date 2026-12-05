/* Practice to 100, g4-frac-equiv: Name the fraction. The research's step 1 (denominators 2, 3, 4, 5, 6, 8, 10, 12, 100).
   0-39: a strip or an area model, halves to eighths; 40-69: a number line from 0 to 1, up to twelfths; 70-89: a line
   from 0 to 2 (fractions past 1) or a hundredths grid; 90-100 (gold): justify, is the shaded part really 1/n? (unequal
   parts, the research's non-example). Tags: count-unshaded, shaded-unshaded, flipped, count-ticks, past-one,
   unequal-parts. Whiteboard: count the equal parts (the bottom), then the shaded ones (the top); on a line, the spaces. */
(function () {
  var K = window.G23G4F, ri = K.ri, fs = K.fs, T = K.T, F = K.F;
  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4;
    var p = K.pick(function (R) {
      var o = { level: level };
      if (level === 1) { o.d = K.pickOne([2, 3, 4, 5, 6, 8], R); o.n = ri(1, o.d - 1, R); o.form = R() < 0.6 ? 'strip' : 'area'; }
      else if (level === 2) { o.d = K.pickOne([3, 4, 5, 6, 8, 10, 12], R); o.n = ri(1, o.d - 1, R); o.form = 'line'; }
      else if (level === 3) { if (R() < 0.6) { o.d = K.pickOne([2, 3, 4, 5, 6, 8], R); o.n = ri(o.d + 1, 2 * o.d - 1, R); o.form = 'line2'; } else { o.d = 100; o.n = ri(11, 89, R); if (o.n % 10 === 0) o.n++; o.form = 'grid'; } }
      else { o.d = K.pickOne([3, 4, 5, 6], R); o.n = 1; o.form = 'fair'; o.fair = R() < 0.5; o.v = ri(0, 99, R); }
      o.key = o.form + o.n + '/' + o.d + (o.fair != null ? (o.fair ? 'y' : 'n') + o.v : ''); return o;
    }, R, recent);
    var n = p.n, d = p.d, form = p.form, q = { key: p.key, kind: 'name-' + form, level: level, n: n, d: d, input: 'choice', tools: [], form: form };
    var opts;
    if (form === 'fair') {
      var sizes = [1.5, 0.7, 1.15, 0.6, 1.3, 0.9].slice(0, d);
      q.text = 'Is the shaded part 1/' + d + ' of the strip?'; q.say = K.say(q.text);
      q.fig = K.html(K.FR({ shape: 'strip', parts: d, shaded: 1, unequal: p.fair ? false : sizes, width: 460 }));
      opts = p.fair ? [{ t: 'Yes: ' + d + ' equal parts, 1 shaded', ok: true }, { t: 'No: the parts are not equal', tag: 'unequal-parts' }] : [{ t: 'No: the parts are not equal', ok: true }, { t: 'Yes: it has ' + d + ' parts', tag: 'unequal-parts' }];
      q.fair = p.fair;
    } else {
      var right = [n, d], cands = [];
      if (form === 'strip' || form === 'area') {
        q.fig = K.html(K.FS({ num: n, den: d, models: [form], compact: true }));
        cands = [{ f: [d - n, d], tag: 'count-unshaded' }, { f: [n, d - n], tag: 'shaded-unshaded' }, { f: [d, n], tag: 'flipped' }];
        q.text = 'What fraction of the ' + (form === 'strip' ? 'strip' : 'tray') + ' is shaded?';
      } else if (form === 'line') {
        q.fig = K.html(K.FS({ num: 0, den: d, models: ['line'], point: false, points: [{ num: n, den: d, label: 'P' }] }));
        cands = [{ f: [n, d + 1], tag: 'count-ticks' }, { f: [n + 1, d], tag: 'count-ticks' }, { f: [d - n, d], tag: 'wrong-end' }];
        q.text = 'What fraction is at point P?';
      } else if (form === 'line2') {
        q.fig = K.html(K.FS({ num: 0, den: d, max: 2, labels: 'wholes', models: ['line'], point: false, points: [{ num: n, den: d, label: 'P' }] }));
        cands = [{ f: [n, 2 * d], tag: 'past-one' }, { f: [n - d, d], tag: 'past-one' }, { f: [n + 1, d], tag: 'count-ticks' }];
        q.text = 'This line goes from 0 to 2. What fraction is at point P?';
      } else {
        q.fig = K.html(K.FS({ num: n, den: 100, models: ['area'], grid: true }));
        cands = [{ f: [100 - n, 100], tag: 'count-unshaded' }, { f: [Math.floor(n / 10), 10], tag: 'slip' }, { f: [n, 10], tag: 'slip' }];
        q.text = 'The square is cut into 100 equal parts. What fraction is shaded?';
      }
      q.say = K.say(q.text);
      opts = [{ t: fs(right), ok: true }];
      cands.forEach(function (c) { if (c.f[0] > 0 && c.f[1] > 0 && opts.length < 4 && opts.every(function (o) { return o.t !== fs(c.f); }) && !K.same(c.f, right)) opts.push({ t: fs(c.f), tag: c.tag }); });
      opts = K.shuffle(opts, R);
    }
    q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return i === q.ans ? null : opts[i].tag; };
    q.tip = function (tag) { return tag === 'slip' ? 'Count every small square that is shaded: each one is 1/100.' : K.tip(tag, {}); };
    q.explain = form === 'fair' ? { steps: p.fair ? ['All ' + d + ' parts are the same size.', 'So each part is 1/' + d + ', and 1 part is shaded.'] : ['Look at the sizes: the parts are not equal.', 'Fractions need equal parts, so the shaded part is not 1/' + d + '.'] }
      : form === 'line' || form === 'line2' ? { steps: ['From 0 to 1 there are ' + d + ' equal spaces: the bottom number is ' + d + '.', 'P is ' + n + ' spaces from 0: the top number is ' + n + '.', 'So P is at ' + fs([n, d]) + '.'] }
      : { steps: ['The whole is cut into ' + d + ' equal parts: the bottom number is ' + d + '.', n + (n === 1 ? ' part is' : ' parts are') + ' shaded: the top number is ' + n + '.', 'So ' + fs([n, d]) + ' is shaded.'] };
    return q;
  }
  function board(q, R) {
    var form = q.form, d, n;
    for (var g = 0; g < 40; g++) {
      d = form === 'grid' ? 10 : K.pickOne(form === 'line2' ? [3, 4, 5] : [3, 4, 5, 6, 8], R);
      n = form === 'line2' ? ri(d + 1, 2 * d - 1, R) : ri(1, d - 1, R);
      if (d !== q.d || n !== q.n) break;
    }
    var X = 70, W = 460, steps = [];
    if (form === 'fair') {
      steps.push({ say: 'Is the shaded part 1/4 of this strip? First, check the parts.', ink: [{ t: 'rect', x: X, y: 60, width: 190, height: 50, style: 'fill:#6C9BC6;stroke:#22313F;stroke-width:3.5' }, { t: 'rect', x: X + 190, y: 60, width: 70, height: 50, style: 'fill:#fff;stroke:#22313F;stroke-width:3.5' }, { t: 'rect', x: X + 260, y: 60, width: 130, height: 50, style: 'fill:#fff;stroke:#22313F;stroke-width:3.5' }, { t: 'rect', x: X + 390, y: 60, width: 70, height: 50, style: 'fill:#fff;stroke:#22313F;stroke-width:3.5' }] });
      steps.push({ say: 'There are 4 parts, but they are not the same size. The shaded one is much bigger than a fourth.', ink: [T(165, 150, 'big', 'small red'), T(295, 150, 'small', 'small red')] });
      steps.push({ say: 'Fourths are 4 equal parts. Here is a strip cut into fourths: now each part is 1/4.', ink: K.strip(X, 200, W, 50, 4, 1).concat(F(X + W / 8, 290, 1, 4, 'small good')) });
      steps.push({ say: 'So check the parts are equal before you name the fraction.', ink: [K.ring(X - 10, 190, W + 20, 70)] });
      return { title: 'Equal parts first', steps: steps };
    }
    if (form === 'line' || form === 'line2') {
      var mx = form === 'line2' ? 2 : 1, N = d * mx;
      steps.push({ say: 'What fraction is at point P? Here is the line' + (mx === 2 ? ' from 0 to 2.' : '.'), ink: K.nline(X, 170, W, d, mx).concat([K.dot(X + W * n / N, 170), T(X + W * n / N, 140, 'P', 'small red')]) });
      steps.push({ say: 'Count the spaces from 0 to 1, not the marks: ' + d + ' spaces. So the bottom number is ' + d + '.', ink: [T(X + W / mx / 2, 260, d + ' spaces from 0 to 1', 'small')] });
      steps.push({ say: 'Now hop from 0 to P: ' + n + ' hops.', ink: K.hops(X, 170, W, N, n) });
      steps.push({ say: 'So P is at ' + fs([n, d]) + (n > d ? ', past 1.' : '.'), ink: F(520, 40, n, d, 'good').concat([K.ring(480, 8, 80, 84)]) });
      return { title: 'Reading a number line', steps: steps };
    }
    if (form === 'grid') {
      steps.push({ say: 'A square cut into 100 equal parts: each part is 1/100. 10 parts make a column, 1/10.', ink: [{ t: 'rect', x: 80, y: 40, width: 200, height: 200, style: 'fill:#fff;stroke:#22313F;stroke-width:3' }].concat([1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (j) { return { t: 'line', x1: 80 + j * 20, y1: 40, x2: 80 + j * 20, y2: 240, cls: 'axis' }; })) });
      var c = Math.floor(n * 10 / 10), cols = Math.floor(c / 1);
      steps.push({ say: 'Shade ' + n * 10 + ' parts: ' + n + ' full columns.', ink: [{ t: 'rect', x: 80, y: 40, width: 20 * cols, height: 200, style: 'fill:#6C9BC6;stroke:#22313F;stroke-width:3' }] });
      steps.push({ say: n + ' columns of 10 is ' + n * 10 + ' hundredths. So ' + n * 10 + '/100 is shaded, which is also ' + n + '/10.', ink: [T(440, 120, n * 10 + '/100', 'big good'), T(440, 190, '= ' + n + '/10', 'lab good')] });
      return { title: 'Hundredths', steps: steps };
    }
    steps.push({ say: 'What fraction is shaded? First count all the equal parts.', ink: K.strip(X, 70, W, 56, d, n) });
    steps.push({ say: d + ' equal parts in the whole: the bottom number is ' + d + '.', ink: [T(300, 170, d + ' equal parts', 'small')] });
    steps.push({ say: n + (n === 1 ? ' part is' : ' parts are') + ' shaded: the top number is ' + n + '.', ink: [T(X + W * n / d / 2, 52, n + ' shaded', 'small red')] });
    steps.push({ say: 'So ' + fs([n, d]) + ' is shaded. Top: how many we have. Bottom: how many make the whole.', ink: F(300, 230, n, d, 'good').concat([K.ring(250, 196, 100, 84)]) });
    return { title: 'Naming a fraction', steps: steps };
  }
  function audit(q) {
    var r = q.choices[q.ans];
    if (q.form === 'fair') return (q.fair ? /^Yes/.test(r) : /^No/.test(r)) ? '' : 'fair key';
    if (r !== fs([q.n, q.d])) return 'right choice ' + r + ' for ' + fs([q.n, q.d]);
    for (var i = 0; i < q.choices.length; i++) if (i !== q.ans) { var m = q.choices[i].split('/'); if (K.same([+m[0], +m[1]], [q.n, q.d])) return 'two equal choices'; }
    if (q.level === 3 && q.form === 'line2' && q.n <= q.d) return 'line2 needs a fraction past 1';
    return '';
  }
  G23Practice.register({ id: 'g4f-name', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
