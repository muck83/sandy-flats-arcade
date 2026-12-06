/* Practice to 100, g4-place-value: Between which benchmarks? (the research's step 5: place a number on a zooming line).
   0-39: which two thousands (ten thousands, hundred thousands) a marked point is between, with the zoomed line drawn;
   40-69: the same with the line on request, and which end it is nearer; 70-89: halfway between two benchmarks, and
   nearer without a line; 90-100 (gold): which number could be at the point (a line with no numbers on the point).
   Tags: round-place (benchmarks of the wrong size), round-wrong-digit (the wrong pair or the far end, by the wrong
   digit), truncates (always the lower end), halfway (calls halfway nearer the lower end).
   Whiteboard: the line zooms one place at a time, halfway is marked, and the point sits in one half. */
(function () {
  var K = window.G23G4PV, ri = K.ri, fmt = K.fmt, UNAME = K.UNAME;
  function unitFor(R, lev) { return K.pickOne(lev === 1 ? [1000, 10000] : [1000, 10000, 100000], R); }
  function numFor(u, R) { var n = K.roundNum(u, R); if (n < u) n += u; return n; }
  function betweenQ(n, u, lev, R) {
    var L = K.low(n, u), H = L + u, q = { key: 'bt' + n + '/' + u, kind: 'line-between', level: lev, n: n, u: u, tools: [] };
    q.text = 'Which two ' + UNAME[u] + 's is ' + fmt(n) + ' between?'; q.say = q.text; q.right = fmt(L) + ' and ' + fmt(H);
    var opts = [{ t: q.right, ok: true }];
    if (u < 100000) { var L2 = K.low(n, u * 10); opts.push({ t: fmt(L2) + ' and ' + fmt(L2 + u * 10), tag: 'round-place' }); }
    if (u >= 10000 || n >= 10000) { var L3 = K.low(n, u / 10); opts.push({ t: fmt(L3) + ' and ' + fmt(L3 + u / 10), tag: 'round-place' }); }
    opts.push({ t: fmt(H) + ' and ' + fmt(H + u), tag: 'round-wrong-digit' });
    K.choiceQ(q, K.uniq(opts, 4), R);
    q.tip = function (tag) { return K.tip(tag, { u: u }); };
    q.explain = { steps: ['Keep the digits to the left of the ' + UNAME[u] + 's place, and the ' + UNAME[u] + 's digit itself.', 'Make the rest zeros for the lower benchmark: ' + fmt(L) + '. Add one ' + UNAME[u] + ' for the upper: ' + fmt(H) + '.', fmt(n) + ' is between ' + fmt(L) + ' and ' + fmt(H) + '.'] };
    var big = u < 100000 ? K.low(n, u * 10) : 0, fig = K.zoom([{ lo: big, hi: big + u * 10, mark: n }]), fig2 = K.zoom(u < 100000 ? [{ lo: big, hi: big + u * 10, zoom: [L, H] }, { lo: L, hi: H, mark: n }] : [{ lo: 0, hi: 1000000, mark: n }]);
    if (lev === 1) K.show(q, fig); else K.reveal(q, fig, 'Show me the number line');
    q.explain.fig = K.html(lev === 1 ? fig2 : K.zoom([{ lo: L, hi: H, mark: n }]));
    return q;
  }
  function nearerQ(n, u, lev, R) {
    var L = K.low(n, u), H = L + u, M = L + u / 2, A = K.rnd(n, u), q = { key: 'nr' + n + '/' + u, kind: 'line-nearer', level: lev, n: n, u: u, tools: [] };
    q.text = fmt(n) + ' is between ' + fmt(L) + ' and ' + fmt(H) + '. Which is it nearer?'; q.say = q.text; q.right = fmt(A);
    var wrongTag = n === M ? 'halfway' : A === H ? 'truncates' : 'round-wrong-digit';
    K.choiceQ(q, [{ t: fmt(L), ok: A === L, tag: wrongTag }, { t: fmt(H), ok: A === H, tag: wrongTag }], null);
    q.tip = function (tag) { return K.tip(tag, { u: u }); };
    q.explain = { steps: ['Halfway between ' + fmt(L) + ' and ' + fmt(H) + ' is ' + fmt(M) + '.', fmt(n) + (n === M ? ' is exactly halfway: halfway counts as nearer the upper end.' : n > M ? ' is more than halfway.' : ' is less than halfway.'), 'So it is nearer ' + fmt(A) + '.'] };
    var fig = K.zoom([{ lo: L, hi: H, mark: n, half: true }]);
    if (lev === 2) K.reveal(q, fig, 'Show me the number line'); else q.explain.fig = K.html(fig);
    return q;
  }
  function halfQ(u, R, lev) {
    var L = K.low(K.num(6, R), u), H = L + u, M = L + u / 2, q = { key: 'hf' + L + '/' + u, kind: 'line-half', level: lev, u: u, L: L, tools: [] };
    q.text = 'What number is halfway between ' + fmt(L) + ' and ' + fmt(H) + '?'; q.say = q.text; q.right = fmt(M);
    K.choiceQ(q, [{ t: fmt(M), ok: true }, { t: fmt(L + u / 20), tag: 'round-place' }, { t: fmt(L + u / 10), tag: 'round-place' }, { t: fmt(H + u / 2), tag: 'round-wrong-digit' }], R);
    q.tip = function (tag) { return K.tip(tag, { u: u }); };
    q.explain = { steps: ['The gap from ' + fmt(L) + ' to ' + fmt(H) + ' is one ' + UNAME[u] + ': ' + fmt(u) + '.', 'Half of ' + fmt(u) + ' is ' + fmt(u / 2) + '.', fmt(L) + ' + ' + fmt(u / 2) + ' = ' + fmt(M) + '.'] };
    q.explain.fig = K.html(K.zoom([{ lo: L, hi: H, half: true }]));
    return q;
  }
  function whichQ(u, R) { // which number could be at the point?
    var n = numFor(u, R), L = K.low(n, u), H = L + u, q = { key: 'wq' + n + '/' + u, kind: 'line-which', level: 4, n: n, u: u, tools: [] };
    q.text = 'The point is between ' + fmt(L) + ' and ' + fmt(H) + '. Which number could it be?'; q.say = q.text; q.right = fmt(n);
    var mirror = L + H - n, other = n + u, ten = K.low(n, u * 10 > 100000 ? u : u * 10) === L ? n - u : n + 2 * u;
    var opts = [{ t: fmt(n), ok: true }]; if (mirror !== n) opts.push({ t: fmt(mirror), tag: n > (L + H) / 2 ? 'truncates' : 'round-wrong-digit' }); opts.push({ t: fmt(other), tag: 'round-place' }); if (ten > 0 && ten < 1000000) opts.push({ t: fmt(ten), tag: 'round-place' });
    K.choiceQ(q, K.uniq(opts, 4), R);
    q.tip = function (tag) { return K.tip(tag, { u: u }); };
    q.explain = { steps: ['The number must be between ' + fmt(L) + ' and ' + fmt(H) + '.', 'The point is ' + (n > (L + H) / 2 ? 'past' : 'before') + ' halfway, ' + fmt((L + H) / 2) + '.', 'So it could be ' + fmt(n) + '.'] };
    K.show(q, K.zoom([{ lo: L, hi: H, mark: n, half: true }], { hideMark: true }));
    return q;
  }
  function make(score, R, recent) {
    var lev = K.level(score);
    return K.pick(function (R) {
      var u = unitFor(R, lev), n = numFor(u, R);
      if (lev === 1) return betweenQ(n, u, 1, R);
      if (lev === 2) return R() < 0.5 ? betweenQ(n, u, 2, R) : nearerQ(R() < 0.15 ? K.low(n, u) + u / 2 : n, u, 2, R);
      if (lev === 3) return R() < 0.4 ? halfQ(u, R, 3) : nearerQ(n, u, 3, R);
      return R() < 0.6 ? whichQ(u, R) : betweenQ(n, u, 4, R);
    }, R, recent);
  }
  function board(q, R) {
    var u = K.pickOne([1000, 10000], R), n = numFor(u, R), L = K.low(n, u), big = K.low(n, u * 10), steps = [], T = K.T;
    var A = K.bline(70, 90, 460, big, big + u * 10), B = K.bline(70, 230, 460, L, L + u);
    steps.push({ say: 'Where is ' + fmt(n) + '? Start with a line from ' + fmt(big) + ' to ' + fmt(big + u * 10) + '.', ink: [T(300, 36, fmt(n), 'lab')].concat(A.ink) });
    steps.push({ say: 'It is between ' + fmt(L) + ' and ' + fmt(L + u) + '. Zoom in to that gap.', ink: [{ t: 'rect', x: A.X(L), y: 82, width: A.X(L + u) - A.X(L), height: 16, rx: 3, cls: 'ring' }, { t: 'line', x1: A.X(L), y1: 128, x2: 70, y2: 200, cls: 'hop back', style: 'stroke-dasharray:6 4' }, { t: 'line', x1: A.X(L + u), y1: 128, x2: 530, y2: 200, cls: 'hop back', style: 'stroke-dasharray:6 4' }].concat(B.ink) });
    steps.push({ say: 'Each zoom cuts the gap into 10 again. Halfway is ' + fmt(L + u / 2) + '.', ink: [{ t: 'line', x1: B.X(L + u / 2), y1: 204, x2: B.X(L + u / 2), y2: 230, cls: 'hop back' }, T(B.X(L + u / 2), 196, fmt(L + u / 2), 'tick')] });
    steps.push({ say: fmt(n) + ' is ' + (n >= L + u / 2 ? 'in the upper half, nearer ' + fmt(K.rnd(n, u)) : 'in the lower half, nearer ' + fmt(L)) + '.', ink: [K.dot(B.X(n), 230, true), T(B.X(n), 296, fmt(n), 'small good')] });
    return { title: 'Zoom in on the line', steps: steps };
  }
  function audit(q) {
    if (q.right && q.choices[q.ans] !== q.right) return 'choice key';
    if (q.kind === 'line-between' && q.right !== fmt(K.low(q.n, q.u)) + ' and ' + fmt(K.low(q.n, q.u) + q.u)) return 'between key';
    if (q.kind === 'line-nearer' && q.right !== fmt(K.rnd(q.n, q.u))) return 'nearer key';
    if (q.level === 1 && !q.fig) return 'line missing';
    return '';
  }
  G23Practice.register({ id: 'g4pv-line', make: make, board: board, boardAudit: K.boardAudit, audit: audit });
})();
