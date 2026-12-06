/* Module: Graphs of rational functions (g10-rat-graphs, Grade 10 Integrated Math; F-IF.7d, F-BF.3, A-CED.2, F-IF.5).
   Module A of curriculum/k10/MANIPULATIVES-RESEARCH.md, "Grade 10 Integrated Math: rational functions". Asymptotes are
   taught as behaviour before they are drawn as lines. Order of representations: the zoom table for y = 12/x (Start, Near
   x = 0, Far out) with an unfinished covariation sentence; the area strip (a rectangle of area 12 whose corner traces
   the graph: width × height stays 12, so doubling the width halves the height); the a/h/k explorer (g23/ratgraph.js),
   where the dashed asymptotes only appear after the student has zoomed near the gap, labelled "not in domain" and "end
   behaviour"; the hole-or-asymptote viewer, where the cancelled factor is purple (an open circle) and the factor left
   underneath is red (a dashed line), each with a table near it; and a graph that crosses its horizontal asymptote
   (y = 6x/(x² + 1)), so "never crosses" is not taken as a law. The curve is never joined across a vertical asymptote.
   We say "y gets as close to k as we like", never "gets closer and closer but never touches".
   Then the symbols: asymptotes, domain, range and intercepts from y = a/(x − h) + k, holes from factored forms, rewriting
   (2x + 1)/(x − 3) as 2 + 7/(x − 3) (two ways to the asymptotes, the flexible group), and contexts: average cost for an
   AISR club's T-shirts (it approaches 2 riyals each, and n is a whole number), sharing a desert-camp tent, driving
   Riyadh to Dammam.
   Misconception tags are the research's nine (asymptote-never-touches, asymptote-as-wall, h-sign-flip, k-as-h,
   hole-as-asymptote, asymptote-as-hole, range-all-reals, inverse-as-linear-decrease, context-domain) plus
   reflect-missed (ignores the sign of a, so misses the reflection) and calc-error (no clear pattern yet). */
(function () {
  var S = G23.S, M = '−';
  function sp(cap) {
    return cap.replace(/x²/g, 'x squared').replace(/→/g, ' approaches ').replace(/≠/g, ' is not ').replace(/·/g, ' times ').replace(/−/g, ' minus ').replace(/×/g, ' times ').replace(/÷/g, ' divided by ')
      .replace(/≈/g, ' is about ').replace(/=/g, ' equals ').replace(/\//g, ' over ').replace(/ {2,}/g, ' ').replace(/ ([.,?!:])/g, '$1').trim();
  }
  function T(cap) { var s = sp(cap); return s === cap ? S(cap) : S(cap, s); }
  function cyc(list, k) { var n = list.length, out = []; for (var i = 0; i < n; i++) out.push(list[(i - k + n * 3) % n]); return { choices: out, ans: k % n, orig: function (j) { return (j - k + n * 3) % n; } }; }
  // numbers and equations written the way the component writes them (the validator runs without the component)
  function num(v) { return (v < 0 ? M : '') + Math.abs(v); }
  function xm(h) { return h === 0 ? 'x' : h > 0 ? 'x ' + M + ' ' + h : 'x + ' + (-h); }
  function rhs(a, h, k) { return num(a) + '/' + (h === 0 ? 'x' : '(' + xm(h) + ')') + (!k ? '' : k > 0 ? ' + ' + k : ' ' + M + ' ' + (-k)); }
  function eq(a, h, k) { return 'y = ' + rhs(a, h, k); }
  function fac(r) { return '(' + xm(r) + ')'; }
  function holeEq(top, bot) { return 'y = ' + top.map(fac).join('') + '/' + (bot.length > 1 ? '(' + bot.map(fac).join('') + ')' : fac(bot[0])); }

  /* ---------- pictures: built when shown (the pages load g23/ratgraph.js; the validator does not need them) ---------- */
  function lazy(fn) { return { get html() { return window.G23Fig && G23Fig.ratgraph ? fn() : ''; } }; }
  function wrap(inner, cap) { return '<div class="rg-fig">' + inner + (cap ? '<p class="rg-cap">' + cap + '</p>' : '') + '</div>'; }
  function gr(cfg, cap) { return lazy(function () { return wrap(G23Fig.ratgraph(cfg), cap); }); }
  function rec(a, h, k) { return { type: 'recip', a: a, h: h, k: k }; }
  function zt(f, view, cap, extra) { return lazy(function () { return wrap(G23Fig.ztable(Object.assign({ f: f, view: view, caption: cap }, extra || {}))); }); }
  function grTab(cfg, f, view, tcap, cap) { return lazy(function () { return wrap(G23Fig.ratgraph(cfg) + G23Fig.ztable({ f: f, view: view, caption: tcap }), cap); }); }
  function big(t) { return { html: '<p class="rg-big">' + t + '</p>' }; }
  function ways(a, b) { return { html: '<div class="rg-ways"><div><b>' + a[0] + '</b>' + a[1] + '</div><div><b>' + b[0] + '</b>' + b[1] + '</div></div>' }; }
  function places(v) { return Math.abs(v) >= 100 ? ['h', 't', 'o'] : Math.abs(v) >= 10 ? ['t', 'o'] : ['o']; }
  function sdial(v) { return { places: Math.abs(v) >= 10 ? ['t', 'o'] : ['o'], signed: true }; }

  /* ---------- tips (the dial hints and the follow-up wording) ---------- */
  var HINT = {
    'h-sign-flip': 'Find the x that makes the denominator 0. For x + 2, that is x = −2.',
    'k-as-h': 'h (inside the brackets with x) moves the graph left or right: the vertical asymptote. k (added on) moves it up or down: the horizontal asymptote.',
    'reflect-missed': 'A negative a flips the branches to the other two corners.',
    'inverse-as-linear-decrease': 'Inverse variation multiplies: x times y stays the same. Doubling x halves y; it does not take off a fixed amount.',
    'asymptote-as-wall': 'Near the asymptote y keeps growing: the table never stops at a highest value, and the dashed line is not part of the graph.',
    'asymptote-never-touches': 'A horizontal asymptote describes the ends of the graph. In the middle, the graph can cross it.',
    'range-all-reals': 'Is there a value the function can never take? y = a/(x − h) + k never equals k.',
    'hole-as-asymptote': 'Did the factor cancel? A factor that cancels leaves a hole, not an asymptote.',
    'asymptote-as-hole': 'If the factor is still in the denominator after cancelling, y blows up there: an asymptote, not a hole.',
    'context-domain': 'Think about what n counts. Can you have 2.5 T-shirts, or −3 people?',
    'calc-error': 'Write the equation, then check one step at a time.',
    slip: 'So close. Check the sign.'
  };
  function diagFrom(det) { return function (v) { var t = (det(v) || [])[0]; return t && HINT[t] ? T(HINT[t]) : null; }; }

  /* ---------- items ---------- */
  // a choice question: list[0] is right; the others carry a misconception tag
  function chQ(say, list, k, extra) {
    var ch = cyc(list.map(function (x) { return x[0]; }), k), it = { kind: 'choose', say: T(say), choices: ch.choices, ans: ch.ans, detect: function (i) { var t = list[ch.orig(i)][1]; return t ? [t] : []; } };
    for (var x in extra || {}) it[x] = extra[x];
    return it;
  }
  function dialQ(ans, data, det, say, extra) {
    var it = { kind: 'dial', ans: ans, data: data, dial: ans < 0 || (extra && extra.signed) ? sdial(ans) : { places: places(ans) }, detect: det, diag: diagFrom(det), say: T(say) };
    for (var x in extra || {}) if (x !== 'signed' && x !== 'say0' && x !== 'xy' && x !== 'say') it[x] = extra[x];
    return it;
  }
  // inverse variation: two table pairs, predict y at x3 (a linear guess is the misconception)
  function invQ(x1, y1, x2, y2, x3, extra) {
    var k = x1 * y1, ans = k / x3, lin = y1 + (y2 - y1) / (x2 - x1) * (x3 - x1);
    if (x2 * y2 !== k || ans !== Math.round(ans) || lin === ans) throw new Error('g10-rat-graphs: invQ ' + [x1, y1, x2, y2, x3]);
    var det = function (v) { return v === ans ? [] : v === lin ? ['inverse-as-linear-decrease'] : v === k ? ['calc-error'] : Math.abs(v - ans) === 1 ? ['slip'] : ['calc-error']; };
    return dialQ(ans, { calc: [x1, '×', y1, '÷', x3] }, det, (extra && extra.say) || 'y varies inversely with x. ~ Find y when x = ' + x3 + '.', Object.assign({ group: 'inverse', dim: 'procedure', claim: 'inverse', fig: zt(rec(k, 0, 0), 'start', 'x · y is the same for every pair', { xs: [x1, x2, x3], hide: [2], xy: !!(extra && extra.xy) }) }, extra || {}));
  }
  function kQ(x, y, extra) {
    var k = x * y, det = function (v) { return v === k ? [] : v === x + y ? ['calc-error'] : Math.abs(v - k) === 1 ? ['slip'] : ['calc-error']; };
    return dialQ(k, { calc: [x, '×', y] }, det, 'y varies inversely with x, ~ and y = ' + y + ' when x = ' + x + '. ~ What is k in y = k/x?', Object.assign({ group: 'inverse', dim: 'concept', claim: 'inverse', fig: big('y = k/x &nbsp; · &nbsp; x = ' + x + ', y = ' + y) }, extra || {}));
  }
  // behaviour from a zoom table; where: 'near' (from the right of h) or 'far'
  function behQ(a, h, k, where, kk, extra) {
    var f = rec(a, h, k), list, say;
    if (where === 'near') {
      say = 'Look at the table near x = ' + num(h) + '. ~ As x gets closer to ' + num(h) + ' from the right, ~ what does y do?';
      list = [[a > 0 ? 'y grows without bound' : 'y falls without bound', null], ['y gets as close to ' + num(k) + ' as we like', 'k-as-h'], ['y reaches a ' + (a > 0 ? 'highest' : 'lowest') + ' value and stops', 'asymptote-as-wall']];
    } else {
      say = 'Look at the table far out. ~ As x grows, ~ what does y do?';
      list = [['y gets as close to ' + num(k) + ' as we like', null], ['y gets as close to ' + num(h) + ' as we like', 'k-as-h'], ['y keeps growing without bound', 'asymptote-as-wall']];
    }
    return chQ(say, list, kk, Object.assign({ group: 'behaviour', dim: 'concept', claim: 'behaviour', fig: zt(f, where === 'near' ? 'near:' + h : 'far', eq(a, h, k) + (where === 'near' ? ', near x = ' + num(h) : ', far out')) }, extra || {}));
  }
  function vaQ(a, h, k, extra) {
    var det = function (v) { return v === h ? [] : v === -h ? ['h-sign-flip'] : v === k ? ['k-as-h'] : ['calc-error']; };
    return dialQ(h, { value: h }, det, (extra && extra.say0) || eq(a, h, k) + '. ~ The vertical asymptote is x = ?', Object.assign({ group: 'asymptotes', dim: 'procedure', claim: 'asymptotes', signed: true, fig: big(eq(a, h, k)) }, extra || {}));
  }
  function haQ(a, h, k, extra) {
    var det = function (v) { return v === k ? [] : v === h ? ['k-as-h'] : v === -k ? ['calc-error'] : v === a ? ['calc-error'] : ['calc-error']; };
    return dialQ(k, { value: k }, det, (extra && extra.say0) || eq(a, h, k) + '. ~ The horizontal asymptote is y = ?', Object.assign({ group: 'asymptotes', dim: 'procedure', claim: 'asymptotes', signed: true, fig: big(eq(a, h, k)) }, extra || {}));
  }
  function moveText(h, k) { var p = []; if (h) p.push((h > 0 ? 'right ' : 'left ') + Math.abs(h)); if (k) p.push((k > 0 ? 'up ' : 'down ') + Math.abs(k)); return p.join(', '); }
  function trQ(h, k, kk, extra) {
    var list = [[moveText(h, k), null], [moveText(-h, k), 'h-sign-flip'], [moveText(k, h), 'k-as-h']];
    return chQ('How do you move the graph of y = 1/x to get ' + eq(1, h, k) + '?', list, kk, Object.assign({ group: 'transform', dim: 'concept', claim: 'transform', fig: big('y = 1/x &nbsp;→&nbsp; ' + eq(1, h, k)) }, extra || {}));
  }
  function fromGraphQ(a, h, k, kk, extra) {
    var list = [[eq(a, h, k), null], [eq(a, -h, k), 'h-sign-flip'], [eq(a, k, h), 'k-as-h'], [eq(-a, h, k), 'reflect-missed']];
    return chQ('Which equation matches this graph?', list, kk, Object.assign({ group: 'transform', dim: 'concept', claim: 'transform', fig: gr({ f: rec(a, h, k), asymText: 'short' }) }, extra || {}));
  }
  function matchQ(a, h, k, extra) {
    var it = { group: 'transform', dim: 'procedure', claim: 'transform', kind: 'tool', tool: 'ratgraph', cfg: { f: rec(1, 0, 0), sliders: ['a', 'h', 'k'], eq: true, target: { a: a, h: h, k: k }, asymText: 'none' }, example: { a: a, h: h, k: k },
      check: function (st) { return st.a === a && st.h === h && st.k === k; },
      detect: function (st) { if (!st || st.a == null) return ['calc-error']; if (st.h === -h && h !== 0) return ['h-sign-flip']; if (st.h === k && st.k === h) return ['k-as-h']; if (st.a === -a) return ['reflect-missed']; return ['calc-error']; },
      say: T('Move the sliders until your graph sits on the dashed graph.') };
    it.diag = function (st) { if (st.h !== h) return T('Look at where the dashed graph breaks: that is x = h.'); if (st.k !== k) return T('Look at the level the dashed graph settles to far out: that is y = k.'); if (st.a !== a) return T(a < 0 === st.a < 0 ? 'Right corners. Now the stretch: how far from the asymptotes is the curve?' : HINT['reflect-missed']); return null; };
    for (var x in extra || {}) it[x] = extra[x];
    return it;
  }
  function domQ(a, h, k, kk, extra) {
    return chQ('What is the domain of ' + eq(a, h, k) + '?', [['all real x except ' + num(h), null], ['all real x except ' + num(-h), 'h-sign-flip'], ['all real x except ' + num(k), 'k-as-h'], ['all real numbers', 'range-all-reals']], kk,
      Object.assign({ group: 'features', dim: 'concept', claim: 'features', fig: big(eq(a, h, k)) }, extra || {}));
  }
  function ranQ(a, h, k, kk, extra) {
    return chQ('What is the range of ' + eq(a, h, k) + '?', [['all real y except ' + num(k), null], ['all real numbers', 'range-all-reals'], ['all real y except ' + num(h), 'k-as-h']], kk,
      Object.assign({ group: 'features', dim: 'concept', claim: 'features', fig: big(eq(a, h, k)) }, extra || {}));
  }
  function yintQ(a, h, k, extra) {
    var ans = a / -h + k, flip = a / h + k;
    if (ans !== Math.round(ans)) throw new Error('g10-rat-graphs: yint ' + [a, h, k]);
    var det = function (v) { return v === ans ? [] : v === flip ? ['h-sign-flip'] : v === k ? ['asymptote-as-wall'] : Math.abs(v - ans) === 1 ? ['slip'] : ['calc-error']; };
    return dialQ(ans, { value: a / (0 - h) + k }, det, eq(a, h, k) + '. ~ Where does the graph cross the y-axis? ~ y = ?', Object.assign({ group: 'features', dim: 'procedure', claim: 'features', signed: true, fig: big(eq(a, h, k) + '<br><small>Put x = 0.</small>') }, extra || {}));
  }
  function xintQ(a, h, k, extra) {
    var ans = h - a / k, flip = h + a / k;
    if (ans !== Math.round(ans)) throw new Error('g10-rat-graphs: xint ' + [a, h, k]);
    var det = function (v) { return v === ans ? [] : v === flip ? ['h-sign-flip'] : Math.abs(v - ans) === 1 ? ['slip'] : ['calc-error']; };
    return dialQ(ans, { value: h - a / k }, det, eq(a, h, k) + '. ~ Where does the graph cross the x-axis? ~ x = ?', Object.assign({ group: 'features', dim: 'procedure', claim: 'features', signed: true, fig: big(eq(a, h, k) + '<br><small>Put y = 0.</small>') }, extra || {}));
  }
  // hole or asymptote at x = at, for y = top/bot (roots of factors)
  function holeQ(top, bot, at, kk, extra) {
    var hole = top.indexOf(at) >= 0 && bot.indexOf(at) >= 0;
    var list = hole ? [['A hole (an open circle)', null], ['A vertical asymptote', 'hole-as-asymptote'], ['Nothing: x = ' + num(at) + ' is in the domain', 'range-all-reals']]
      : [['A vertical asymptote', null], ['A hole (an open circle)', 'asymptote-as-hole'], ['Nothing: x = ' + num(at) + ' is in the domain', 'range-all-reals']];
    return chQ('What does the graph of ' + holeEq(top, bot) + ' have at x = ' + num(at) + '?', list, kk, Object.assign({ group: 'holes', dim: 'concept', claim: 'holes', fig: big(holeEq(top, bot)) }, extra || {}));
  }
  function holeYQ(r, s, extra) {
    // y = (x − r)(x − s)/(x − r): the line y = x − s with a hole at x = r, height r − s
    var ans = r - s, det = function (v) { return v === ans ? [] : v === r ? ['hole-as-asymptote'] : v === s - r ? ['h-sign-flip'] : Math.abs(v - ans) === 1 ? ['slip'] : ['calc-error']; };
    return dialQ(ans, { value: r - s }, det, holeEq([r, s], [r]) + ' has a hole at x = ' + num(r) + '. ~ How high is the hole? ~ y = ?', Object.assign({ group: 'holes', dim: 'procedure', claim: 'holes', signed: true, fig: big(holeEq([r, s], [r]) + '<br><small>Cancel, then put x = ' + num(r) + '.</small>') }, extra || {}));
  }

  /* ---------- two ways (the flexible group) ---------- */
  // (p·x + q)/(x − h) = p + r/(x − h) with r = q + p·h: the horizontal asymptote by rewriting and from a far-out table
  function flexRewrite(p, q, h) {
    var r = q + p * h, top = (p === 1 ? '' : p) + 'x' + (q > 0 ? ' + ' + q : ' ' + M + ' ' + (-q)), e = 'y = (' + top + ')/(' + xm(h) + ')', f = { type: 'hole', c: p, num: [-q / p], den: [h] };
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      dialQ(r, { value: q + p * h }, function (v) { return v === r ? [] : v === q ? ['calc-error'] : v === q - p * h ? ['h-sign-flip'] : ['calc-error']; }, 'Way 1: rewrite. ~ ' + e + ' = ' + p + ' + ?/(' + xm(h) + '). ~ What goes on top?',
        { signed: r < 0, fig: big(e + ' = ' + p + ' + <span style="color:#B03A2E">?</span>/(' + xm(h) + ')<br><small>' + p + '(' + xm(h) + ') = ' + (p === 1 ? '' : p) + 'x ' + (p * h > 0 ? M + ' ' + p * h : '+ ' + (-p * h)) + '</small>') }),
      dialQ(p, { value: p }, function (v) { return v === p ? [] : v === h ? ['k-as-h'] : v === 0 ? ['calc-error'] : ['calc-error']; }, 'Way 2: the table far out. ~ y gets as close to what as we like? ~ (Way 1 says the same.)', { signed: true, fig: zt(f, 'far', e + ', far out') })] };
  }
  // the y-intercept from the equation, then read from the graph
  function flexIntercept(a, h, k) {
    var ans = a / -h + k;
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      yintQ(a, h, k, { group: 'twoways', claim: 'flexible', dim: 'flexible' }),
      chQ('Now check it a second way: ~ on the graph. ~ Where does the curve cross the y-axis?', [['At y = ' + num(ans) + ', the same', null], ['At y = ' + num(k) + ', on the asymptote', 'asymptote-as-wall'], ['It does not cross', 'asymptote-never-touches']], 1, { fig: gr({ f: rec(a, h, k), asymText: 'short' }) })] };
  }

  /* ---------- micro-lessons, one for each misconception ---------- */
  function microInverse() {
    return { group: 'inverse', dim: 'concept', support: true, micro: true, microFor: ['inverse-as-linear-decrease'], screens: [
      { kind: 'talk', fig: gr({ f: rec(12, 0, 0), rect: { ws: [1, 2, 3, 4, 6, 12], w0: 2 }, ex: { ws: [3, 4, 6, 4] }, curve: false, asym: 'hide', x: [0, 13], y: [0, 13] }, 'Width × height = 12 every time.'),
        say: T('Every rectangle here has area 12. ~ Width 2, height 6. ~ Width 4, height 3. ~ Doubling the width halves the height: ~ it does not take off the same amount.') },
      invQ(2, 12, 4, 6, 8, { support: true, xy: true, say: 'x · y = 24 in every pair. ~ Find y when x = 8.' })] };
  }
  function microNear() {
    return { group: 'behaviour', dim: 'concept', support: true, micro: true, microFor: ['asymptote-as-wall', 'k-as-h'], screens: [
      { kind: 'talk', fig: zt(rec(12, 0, 0), 'near:0', 'y = 12/x, near x = 0'), say: T('Near x = 0, ~ y is 120, ~ then 1200, ~ then 12000. ~ It never stops at a biggest value. ~ We say y grows without bound. ~ At x = 0 itself, ~ y is undefined: ~ 0 is not in the domain.') },
      behQ(6, 1, 2, 'near', 1, { support: true })] };
  }
  function microSign() {
    return { group: 'asymptotes', dim: 'concept', support: true, micro: true, microFor: ['h-sign-flip', 'k-as-h'], screens: [
      { kind: 'talk', fig: zt(rec(3, -2, 0), 'near:-2', 'y = 3/(x + 2), near x = −2'), say: T('Where is the denominator x + 2 equal to 0? ~ Test x = 2: ~ 2 + 2 = 4. ~ Not 0. ~ Test x = −2: ~ −2 + 2 = 0. ~ So the gap, and the vertical asymptote, is at x = −2.') },
      vaQ(5, -4, 1, { support: true, say0: 'Where is x + 4 equal to 0? ~ ' + eq(5, -4, 1) + '. ~ The vertical asymptote is x = ?' })] };
  }
  function microMove() {
    return { group: 'transform', dim: 'concept', support: true, micro: true, microFor: ['h-sign-flip', 'k-as-h', 'reflect-missed'], screens: [
      { kind: 'talk', fig: { html: '<div class="rg-ways"><div><b>Inside, with x</b>x − 3: right 3<br>x + 3: left 3<br>vertical asymptote x = h</div><div><b>Added on</b>+ 2: up 2<br>− 2: down 2<br>horizontal asymptote y = k</div></div>' },
        say: T('y = a/(x − h) + k. ~ h is inside, with x: ~ it moves the graph right or left. ~ k is added on: ~ it moves it up or down. ~ A negative a flips the branches.') },
      trQ(-3, 1, 1, { support: true })] };
  }
  function microRange() {
    return { group: 'features', dim: 'concept', support: true, micro: true, microFor: ['range-all-reals', 'h-sign-flip', 'k-as-h', 'asymptote-as-wall'], screens: [
      { kind: 'talk', fig: gr({ f: rec(4, 1, 3), asymText: 'full' }), say: T('y = 4/(x − 1) + 3. ~ x cannot be 1: ~ the domain is every x except 1. ~ 4/(x − 1) is never 0, ~ so y is never exactly 3: ~ the range is every y except 3.') },
      ranQ(2, -1, -2, 2, { support: true })] };
  }
  function microHole() {
    return { group: 'holes', dim: 'concept', support: true, micro: true, microFor: ['hole-as-asymptote', 'asymptote-as-hole'], screens: [
      { kind: 'talk', fig: grTab({ f: { type: 'hole', num: [2, -1], den: [2] }, eq: true }, { type: 'hole', num: [2, -1], den: [2] }, 'near:2', 'Near x = 2'), say: T('(x − 2) cancels. ~ What is left is the line y = x + 1, ~ with x = 2 missing. ~ Near x = 2, ~ y gets close to 3: ~ a finite value. ~ So it is a hole, ~ an open circle, ~ not an asymptote.') },
      holeQ([-3, 1], [-3], -3, 2, { support: true })] };
  }
  function microTwo() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: ways(['Rewrite', '(2x + 1)/(x − 3)<br>= 2 + 7/(x − 3)<br>so y → 2'], ['Table far out', 'x = 10000: y ≈ 2.0007<br>so y → 2']), say: T('Two ways to the horizontal asymptote. ~ Rewrite the fraction as a whole number plus a remainder over x − 3, ~ or look far out in the table. ~ Both say y gets as close to 2 as we like.') },
      chQ('y = (3x − 1)/(x + 2). ~ Rewritten, it is 3 − 7/(x + 2). ~ What is the horizontal asymptote?', [['y = 3', null], ['y = −2', 'k-as-h'], ['y = −7', 'calc-error']], 1)] };
  }

  /* ---------- transfer ---------- */
  function costQ(F, v, n, kk) {
    return chQ('An AISR club prints T-shirts: ~ ' + F + ' riyals to set up, ~ then ' + v + ' riyals a shirt. ~ The average cost is C(n) = (' + F + ' + ' + v + 'n)/n. ~ What happens to C as n grows?',
      [['C gets as close to ' + v + ' riyals as we like', null], ['C reaches 0', 'asymptote-as-wall'], ['C gets as close to ' + F + ' riyals as we like', 'k-as-h']], kk,
      { group: 'cost', claim: 'apply', fig: gr({ f: rec(F, 0, v), dots: true, dotStep: 5, x: [0, 100], y: [0, 4 * v + 10], xt: 20, yt: 5 * Math.ceil((4 * v + 10) / 25), xLabel: 'shirts n', yLabel: 'C (riyals)', asymText: 'none' }) });
  }
  G23.module({
    id: 'g10-rat-graphs', title: 'Graphs of rational functions', grade: '10', strand: 'Functions', icon: '〰️', retainGroups: ['asymptotes', 'features', 'holes'],
    autoFrac: true, // g23/engine.js draws the plain fractions in captions, feedback, choices, notes and figures stacked (3/(x + 2))
    claims: {
      'inverse': 'Uses a constant product to work with inverse variation y = k/x (doubling x halves y)',
      'behaviour': 'Describes what y does near an excluded value and far out, from a table ("as x → 3, y grows without bound")',
      'asymptotes': 'States the vertical and horizontal asymptotes of y = a/(x − h) + k',
      'transform': 'Links a, h and k to stretches, reflections and shifts of y = 1/x, and matches a graph to its equation',
      'features': 'Finds the domain, range and intercepts of y = a/(x − h) + k',
      'holes': 'Tells a hole (a cancelled factor) from a vertical asymptote (a factor left in the denominator)',
      'flexible': 'Finds a feature two ways (rewriting and a table, or the equation and the graph) and checks they agree',
      'apply': 'Interprets asymptotes and a sensible domain in contexts (average cost, sharing, travel time), and knows a graph can cross its horizontal asymptote'
    },
    misconceptions: {
      'inverse-as-linear-decrease': { label: 'Treats y = k/x as going down by the same amount each time (doubling x subtracts a fixed amount)', foundational: true, warmup: 'g10r-zoom' },
      'asymptote-as-wall': { label: 'Treats the asymptote as part of the graph, or thinks y stops at a highest value near it', foundational: true, warmup: 'g10r-zoom' },
      'asymptote-never-touches': { label: 'Says a graph can never equal its horizontal asymptote (y = x/(x² + 1) "can\'t" be 0)', warmup: 'g10r-cross' },
      'h-sign-flip': { label: 'Reads y = 3/(x + 2) as having its vertical asymptote at x = 2', warmup: 'g10r-akh' },
      'k-as-h': { label: 'Mixes up h and k: puts the vertical asymptote at x = k, or the horizontal one at y = h', warmup: 'g10r-akh' },
      'reflect-missed': { label: 'Ignores the sign of a, so misses the reflection' },
      'range-all-reals': { label: 'Gives "all real numbers" for a domain or range that leaves a value out (range of 4/(x − 1) + 3)' },
      'hole-as-asymptote': { label: 'Puts a vertical asymptote where a factor cancels ((x − 2)(x + 1)/(x − 2) at x = 2)', warmup: 'g10r-hole' },
      'asymptote-as-hole': { label: 'Draws an open circle where the function blows up', warmup: 'g10r-hole' },
      'context-domain': { label: 'Allows negative or fractional people or items in a context model' },
      'calc-error': { label: 'Errors with no clear pattern yet' }
    },
    probes: {
      'inverse-as-linear-decrease': { confirm: [1], screen: { kind: 'choose', say: T('Quick question. ~ 60 riyals is shared equally. ~ 2 people pay 30 each. ~ How much does each pay if 4 people share?'), choices: ['15', '28', '26'], ans: 0 } },
      'asymptote-as-wall': { confirm: [1, 2], screen: { kind: 'choose', say: T('Quick question. ~ y = 1/x. ~ Is the dashed line x = 0 part of the graph?'), choices: ['No: it marks where the graph is undefined', 'Yes: the curve runs along it', 'Yes: the curve stops there'], ans: 0 } },
      'asymptote-never-touches': { confirm: [1], screen: { kind: 'choose', say: T('Quick question. ~ y = x/(x² + 1) has horizontal asymptote y = 0. ~ What is y when x = 0?'), choices: ['0', 'It is impossible: y can never be 0'], ans: 0 } },
      'h-sign-flip': { confirm: [1], alt: { 2: 'k-as-h' }, screen: { kind: 'choose', say: T('Quick question. ~ Which x makes x + 5 equal 0?'), choices: ['x = −5', 'x = 5', 'x = 0'], ans: 0 } },
      'k-as-h': { confirm: [1], screen: { kind: 'choose', say: T('Quick question. ~ In y = 2/(x − 1) + 4, ~ which number moves the graph up or down?'), choices: ['4', '1', '2'], ans: 0 } },
      'reflect-missed': { confirm: [1], screen: { kind: 'choose', say: T('Quick question. ~ How is y = −1/x different from y = 1/x?'), choices: ['The branches flip to the other corners', 'It is the same graph', 'It moves down 1'], ans: 0 } },
      'range-all-reals': { confirm: [1], screen: { kind: 'choose', say: T('Quick question. ~ Can 6/(x − 2) + 1 ever equal exactly 1?'), choices: ['No: 6/(x − 2) is never 0', 'Yes, for a big enough x'], ans: 0 } },
      'hole-as-asymptote': { confirm: [1], screen: { kind: 'choose', say: T('Quick question. ~ (x − 3)(x + 2)/(x − 3). ~ Near x = 3, does y blow up or stay near a number?'), choices: ['It stays near 5', 'It blows up'], ans: 0 } },
      'asymptote-as-hole': { confirm: [1], screen: { kind: 'choose', say: T('Quick question. ~ (x + 1)/(x − 4). ~ Near x = 4, does y blow up or stay near a number?'), choices: ['It blows up', 'It stays near 5'], ans: 0 } },
      'context-domain': { confirm: [1, 2], screen: { kind: 'choose', say: T('Quick question. ~ n is the number of friends sharing a tent. ~ Which values make sense?'), choices: ['1, 2, 3, …', 'any number except 0', '2.5 is fine'], ans: 0 } }
    },
    howOptions: ['I used the equation', 'I used the table', 'I used the graph', 'I just knew it'],
    warmups: {
      'g10r-zoom': { title: 'Does it ever stop?', skill: 'g10-rat-graphs', demo: { tool: 'ratgraph', cfg: { f: { a: 12 }, graph: false, table: { views: true, say: true } } },
        launch: 'Ask: "y = 12/x. What happens to y when x is tiny, like 0.001? And when x is huge?" Take guesses before showing anything.',
        steps: ['Start view: 12, 6, 4, 3, 2, 1. Point out that x · y is always 12.', 'Near x = 0: 120, 1200, 12000, and "undefined" at 0. Ask: is there a biggest value? (No: y grows without bound.)', 'Far out: 0.12, 0.012, 0.0012. Say "y gets as close to 0 as we like". Avoid "closer and closer but never touches".'],
        talk: ['Why is y undefined at x = 0?', 'If x doubles, what happens to y? Why is that not "y goes down by 6"?'],
        listen: 'Listen for "grows without bound" and "as close as we like". Students who say y "hits a wall" or "goes down by the same amount" are using a linear or a fence picture.' },
      'g10r-akh': { title: 'Which number moves which line?', skill: 'g10-rat-graphs', demo: { tool: 'ratgraph', cfg: { f: { a: 1, h: 0, k: 0 }, sliders: ['a', 'h', 'k'], eq: true, asymText: 'full' } },
        launch: 'Write y = 3/(x + 2) − 1. Ask: "Where is the vertical asymptote?" Collect answers (x = 2, x = −2, x = −1) without judging.',
        steps: ['Drag h to −2: the equation shows x + 2 and the red line moves left. Test x = −2 in x + 2: zero.', 'Drag k to −1: the blue line moves down. k is added on, so it moves the graph up or down.', 'Make a negative: the branches flip to the other corners; the asymptotes do not move.'],
        talk: ['Why does x + 2 move the graph left?', 'Which number gives the domain and which gives the range?'],
        listen: 'Listen for "the x that makes the denominator 0". Students who read the number straight off the bracket are reading signs, not solving.' },
      'g10r-hole': { title: 'Hole or asymptote?', skill: 'g10-rat-graphs', demo: { tool: 'ratgraph', cfg: { f: { type: 'hole', num: [2, -1], den: [2, 4] }, eq: true, asymText: 'full', table: { views: true, say: true } } },
        launch: 'Show y = (x − 2)(x + 1)/((x − 2)(x − 4)). Ask: "Where is this undefined? Is it the same kind of break at both places?"',
        steps: ['Near x = 2: y stays near −1.5. The purple factor cancelled: a hole.', 'Near x = 4: y blows up. The red factor is left in the denominator: an asymptote.', 'Ask what the graph looks like at each place: an open circle, and a break with a dashed line.'],
        talk: ['Why does a cancelled factor leave a hole and not nothing?', 'Is x = 2 in the domain?'],
        listen: 'Listen for "it cancels, so y stays finite". Students who put a line at every zero of the denominator have not looked at the table.' },
      'g10r-cross': { title: 'Can a graph cross its asymptote?', skill: 'g10-rat-graphs', demo: { tool: 'ratgraph', cfg: { f: { type: 'cross', c: 6, q: 1 }, eq: true, asymText: 'full', table: { views: true } } },
        launch: 'Ask: "True or false: a graph never touches its horizontal asymptote." Take a vote.',
        steps: ['Show y = 6x/(x² + 1): far out, y gets as close to 0 as we like, so y = 0 is the horizontal asymptote.', 'At x = 0, y = 0: the graph crosses its asymptote.', 'A horizontal asymptote is about the ends of the graph, not the middle. A vertical asymptote cannot be crossed: that x is not in the domain.'],
        talk: ['Why can a graph cross a horizontal asymptote but not a vertical one?'],
        listen: 'Listen for "end behaviour". Students who say "never touches" are describing a fence, not behaviour.' }
    },
    fb: {
      right: [S('Yes. That is it.'), S('Correct.'), S('Well done.')],
      tryAgain: S('Not quite. ~ Have another try.'),
      onePlace: S('Check one step at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check the sign.'), packOnes: S('Check your answer.'), packTens: S('Check your answer.'),
      checkH: S('Check your answer.'), checkT: S('Check your answer.'), checkO: S('Check your answer.'), zeroTens: S('Check your answer.'), zeroOnes: S('Check your answer.'),
      dialHint: S('Not quite. ~ Check the sign, ~ then try again.'),
      solveHint: S('Not quite. ~ Try again.'),
      switchAsk: S('Yes. ~ Now show it another way.'), switchAskTool: S('Yes. ~ Now show it another way.'), switchDifferent: S('Try a different method.'), switchLand: S('Finish the method, then check.'), switchDone: S('Two methods, the same answer.'),
      howAsk: S('How did you work it out?'), howThanks: S('Thank you.'),
      sameWay: S('You already found that one.'), anotherWay: S('Another one. ~ Keep going.'),
      noteTry: S('Try another word.'), notesDone: S('Your notes are complete.'),
      probeThanks: S('Thank you. ~ That helps me understand your thinking.'),
      finished: S('You finished. ~ Here is what you showed.'),
      timeUp: S('Time is up for today. ~ Your work is saved.'),
      retainIntro: S('Welcome back. ~ A few questions to see what you remember.')
    },
    parts: [
      /* 1. challenge: before any teaching */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: big('y = 12/x'), say: T('y = 12/x. ~ What happens to y as x gets closer and closer to 0, ~ like 0.1, ~ 0.01, ~ 0.001?'),
          choices: ['y gets huge', 'y gets close to 0', 'y gets close to 12'], after: T('Let\'s find out with a table you can zoom.') }
      ] },
      /* 2. explore: the zoom table, before any graph */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'ratgraph', cfg: { f: { a: 12 }, graph: false, table: { views: true, say: true } }, example: { views: ['near:0', 'far'] }, goal: function (st) { return st.near && st.far; },
          goalSay: T('Near 0, ~ y grows without bound, ~ and at 0 it is undefined. ~ Far out, ~ y gets as close to 0 as we like. ~ These two behaviours are what asymptotes describe.'), say: T('Here is a table for y = 12/x. ~ Open the Near view ~ and the Far out view. ~ Finish each sentence in your head.') }
      ] },
      /* 3. discover: constant product; a, h and k; holes; crossing a horizontal asymptote */
      { key: 'discover', screens: [
        { kind: 'tool', ev: 'visual', claim: 'inverse', tool: 'ratgraph', cfg: { f: { a: 12 }, rect: { ws: [1, 1.5, 2, 3, 4, 6, 8, 12], w0: 1 }, curve: false, asym: 'hide', x: [0, 13], y: [0, 13], table: { xs: [1, 2, 3, 4, 6, 12], xy: true } }, example: { ws: [2, 3, 4, 6] }, goal: function (st) { return st.ws.length >= 4; },
          goalSay: T('Every rectangle has area 12, ~ so width × height is always 12. ~ The corners trace the graph of y = 12/x.'), say: T('Each rectangle has area 12. ~ Drag the width to at least four places. ~ Watch the corner.') },
        { kind: 'choose', ev: 'visual', claim: 'inverse', fig: big('width 2 → height 6<br>width 4 → height ?'), say: T('Width 2 gives height 6. ~ What height goes with width 4?'), choices: ['3', '4', '2'], ans: 0,
          hint: T('Width × height must still be 12.'), right: T('3. ~ Doubling the width halves the height: ~ 4 × 3 = 12.'), note: 'In inverse variation, x · y stays the same, so doubling x [halves|subtracts 2 from|doubles] y.' },
        { kind: 'tool', ev: 'visual', claim: 'asymptotes', tool: 'ratgraph', cfg: { f: { a: 1, h: 0, k: 0 }, sliders: ['a', 'h', 'k'], eq: true, asym: 'zoom', asymText: 'full', table: { views: true, say: true } }, example: { a: 2, h: 3, k: 1, view: 'near' }, goal: function (st) { return st.h !== 0 && st.k !== 0 && st.near; },
          goalSay: T('h slides the gap left or right: ~ the vertical asymptote is x = h. ~ k slides the level far out: ~ the horizontal asymptote is y = k.'), say: T('Move h and k away from 0. ~ Then open a Near view in the table. ~ The dashed lines appear once you have looked near the gap.') },
        { kind: 'choose', ev: 'visual', claim: 'asymptotes', fig: big('y = 3/(x + 2) − 1'), say: T('Where is the vertical asymptote of y = 3/(x + 2) − 1?'), choices: ['x = −2', 'x = 2', 'x = −1'], ans: 0,
          hint: T('Which x makes x + 2 equal 0?'), right: T('x = −2. ~ x + 2 = 0 there. ~ The k, −1, gives the horizontal asymptote y = −1.'), note: 'The vertical asymptote of y = a/(x − h) + k is x = h, the x that makes the denominator [0|1|k].' },
        { kind: 'tool', ev: 'visual', claim: 'holes', tool: 'ratgraph', cfg: { f: { type: 'hole', num: [2, -1], den: [2, 4] }, eq: true, asymText: 'full', table: { views: true, say: true } }, example: { views: ['near:2', 'near:4'] }, goal: function (st) { return st.nearAt.indexOf(2) >= 0 && st.nearAt.indexOf(4) >= 0; },
          goalSay: T('Near 2, ~ y stays near −1.5: ~ the purple factor cancelled, ~ so there is a hole. ~ Near 4, ~ y blows up: ~ the red factor is still underneath, ~ so there is an asymptote.'), say: T('This fraction is undefined at x = 2 and x = 4. ~ Open the table near each one. ~ Are they the same kind of break?') },
        { kind: 'choose', ev: 'visual', claim: 'apply', fig: gr({ f: { type: 'cross', c: 6, q: 1 }, asymText: 'full' }), say: T('y = 6x/(x² + 1) has horizontal asymptote y = 0. ~ Can the graph equal 0?'), choices: ['Yes: at x = 0', 'No: never'], ans: 0,
          hint: T('Put x = 0 into 6x/(x² + 1).'), right: T('Yes. ~ It crosses at the origin. ~ A horizontal asymptote describes the ends of the graph, ~ not the middle.'), note: 'A graph [can|can never] cross its horizontal asymptote; it cannot cross a vertical asymptote.' }
      ] },
      /* 4. interactive notes */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'choose', claim: 'features', fig: big('y = 4/(x − 1) + 3'), say: T('What is the range of y = 4/(x − 1) + 3?'), choices: ['all real y except 3', 'all real numbers', 'all real y except 1'], ans: 0,
          hint: T('4/(x − 1) is never 0.'), right: T('Every y except 3. ~ The domain is every x except 1.'), note: 'For y = a/(x − h) + k, the domain is every x except h and the range is every y except [k|h|0].' },
        { kind: 'choose', claim: 'holes', fig: big('y = (x − 2)(x + 1)/(x − 2)'), say: T('What happens at x = 2?'), choices: ['A hole', 'A vertical asymptote', 'Nothing'], ans: 0,
          hint: T('Does (x − 2) cancel?'), right: T('A hole: ~ the line y = x + 1 with x = 2 missing.'), note: 'A factor that cancels leaves a [hole|asymptote|zero]; a factor left in the denominator gives a vertical asymptote.' },
        { kind: 'choose', claim: 'behaviour', fig: zt(rec(2, 3, 1), 'far', 'y = 2/(x − 3) + 1, far out'), say: T('Far out, ~ what does y do?'), choices: ['gets as close to 1 as we like', 'gets as close to 3 as we like', 'stops at 1'], ans: 0,
          hint: T('Read the y row.'), right: T('As close to 1 as we like: ~ the horizontal asymptote is y = 1.'), note: 'A horizontal asymptote y = k means y gets as close to k as we [like|want to stop|touch] as x grows.' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },
      /* 5. guided reasoning */
      { key: 'guided', groups: ['model', 'mistake', 'method'], bank: [
        { group: 'model', dim: 'procedure', claim: 'asymptotes', screens: [vaQ(2, -5, 3, { ev: 'guided', say0: 'y = 2/(x + 5) + 3. ~ The denominator is 0 when x + 5 = 0. ~ The vertical asymptote is x = ?' }), haQ(2, -5, 3, { ev: 'guided', say0: 'Far out, 2/(x + 5) gets as close to 0 as we like. ~ So y gets as close to what as we like? ~ y = ?' })] },
        { group: 'model', dim: 'procedure', claim: 'features', screens: [yintQ(6, 2, -3, { ev: 'guided' }), xintQ(6, 2, -3, { ev: 'guided' })] },
        { group: 'mistake', dim: 'concept', claim: 'asymptotes', screens: [
          { kind: 'choose', ev: 'guided', fig: zt(rec(5, -4, 0), 'near:-4', 'y = 5/(x + 4), near x = −4'), say: T('Ana says y = 5/(x + 4) has its vertical asymptote at x = 4. ~ Test x = 4 in the denominator: ~ 4 + 4 = 8. ~~ Where is it really?'), choices: ['x = −4', 'x = 4', 'x = 5'], ans: 0,
            hint: T('Which x makes x + 4 equal 0? Look at the table.'), right: T('x = −4: ~ the table is undefined there.') },
          { kind: 'choose', ev: 'guided', say: T('What did Ana do?'), choices: ['Read the number in the bracket without solving x + 4 = 0', 'Used k instead of h', 'Forgot to divide'], ans: 0, hint: T('Look at the sign.'), right: T('Yes. ~ Always find the x that makes the denominator 0.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'holes', screens: [
          { kind: 'choose', ev: 'guided', fig: grTab({ f: { type: 'hole', num: [2, -1], den: [2] }, eq: true }, { type: 'hole', num: [2, -1], den: [2] }, 'near:2', 'Near x = 2'), say: T('Omar draws a vertical asymptote at x = 2 for y = (x − 2)(x + 1)/(x − 2). ~~ Is he right?'), choices: ['No: it is a hole', 'Yes', 'No: there is nothing at x = 2'], ans: 0,
            hint: T('Near x = 2, does y blow up?'), right: T('A hole. ~ Near 2, ~ y stays near 3.') },
          { kind: 'choose', ev: 'guided', say: T('Why is it a hole?'), choices: ['(x − 2) cancels, so y stays finite near 2', 'The numerator is 0 there', 'The graph is a line'], ans: 0, hint: T('What happens to the factor (x − 2)?'), right: T('Yes. ~ x = 2 is still left out of the domain, ~ so we draw an open circle.') }
        ] },
        { group: 'method', dim: 'flexible', claim: 'apply', screens: [
          { kind: 'choose', ev: 'guided', fig: gr({ f: { type: 'cross', c: 4, q: 1 }, asymText: 'full' }), say: T('y = 4x/(x² + 1). ~ Lina says the graph can never be 0 because y = 0 is its asymptote. ~ Sami says y = 0 when x = 0. ~~ Who is right?'), choices: ['Sami', 'Lina', 'Neither'], ans: 0,
            hint: T('Put x = 0 in.'), right: T('Sami. ~ The asymptote describes the ends; ~ in the middle the graph crosses it.') }
        ] },
        { group: 'method', dim: 'flexible', claim: 'flexible', screens: [
          { kind: 'choose', ev: 'guided', fig: ways(['Reem: rewrite', '(3x − 1)/(x + 2) = 3 − 7/(x + 2)<br>so y → 3'], ['Faisal: table', 'x = 10000: y ≈ 2.9993<br>so y → 3']), say: T('Reem and Faisal look for the horizontal asymptote of y = (3x − 1)/(x + 2). ~~ Who is right?'), choices: ['Both: y = 3', 'Only Reem', 'Only Faisal'], ans: 0,
            hint: T('Do both methods give the same number?'), right: T('Both. ~ Two ways, the same asymptote, y = 3.') }
        ] }
      ] },
      /* 6. on my own: seven kinds; a miss brings a follow-up, a lesson and a fresh try */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['inverse', 'behaviour', 'asymptotes', 'transform', 'features', 'holes', 'twoways'], bank: [
        invQ(2, 12, 3, 8, 4), invQ(1, 24, 2, 12, 3), invQ(2, 18, 3, 12, 4), kQ(4, 9),
        invQ(3, 8, 4, 6, 12, { support: true, xy: true, say: 'x · y = 24 in each pair. ~ Find y when x = 12.' }), microInverse(),
        behQ(2, 3, 1, 'near', 0), behQ(-3, -1, 2, 'far', 1), behQ(4, -2, -1, 'near', 2), behQ(1, 2, -3, 'far', 2),
        behQ(-2, 1, 3, 'near', 1, { support: true, say: 'Read the y row to the right of x = 1: ~ 1.001, 1.01, 1.1. ~ What does y do as x gets closer to 1 from the right?' }), microNear(),
        vaQ(3, -2, -1), haQ(5, 4, -2), vaQ(-2, 5, 3), haQ(1, -3, 4),
        vaQ(4, -1, 2, { support: true, fig: gr({ f: rec(4, -1, 2), asymText: 'short' }), say0: 'The graph shows the gap. ~ ' + eq(4, -1, 2) + '. ~ The vertical asymptote is x = ?' }), microSign(),
        trQ(-3, 2, 0), trQ(4, -1, 2), fromGraphQ(2, 3, -1, 1), fromGraphQ(-3, -2, 1, 3), matchQ(-2, -1, 3),
        matchQ(2, 2, -1, { support: true, cfg: { f: rec(2, 0, 0), sliders: ['h', 'k'], eq: true, target: { a: 2, h: 2, k: -1 }, asymText: 'short' }, say: T('a is already right. ~ Move h and k until your graph sits on the dashed one.') }), microMove(),
        domQ(2, 3, -1, 1), ranQ(4, 1, 3, 2), yintQ(6, 3, 1), xintQ(4, 1, -2), ranQ(-3, -2, 2, 0),
        domQ(5, -4, 2, 3, { support: true, fig: gr({ f: rec(5, -4, 2), asymText: 'full' }) }), microRange(),
        holeQ([2, -1], [2], 2, 0), holeQ([1], [1, -3], -3, 1), holeQ([-4, 3], [-4, 2], -4, 2), holeQ([-4, 3], [-4, 2], 2, 1), holeYQ(3, -1),
        holeQ([5, 1], [5], 5, 1, { support: true, fig: gr({ f: { type: 'hole', num: [5, 1], den: [5] }, eq: true, x: [-2, 8], y: [-2, 8] }, 'The purple factor cancels.') }), microHole(),
        flexRewrite(2, 1, 3), flexRewrite(3, -1, -2), flexIntercept(6, 3, 1), flexIntercept(-4, 2, 3),
        { group: 'twoways', dim: 'flexible', claim: 'flexible', support: true, kind: 'choose', fig: ways(['Way 1', '(2x + 1)/(x − 3) = 2 + 7/(x − 3)'], ['Way 2', 'far out, y ≈ 2.0007']), say: T('Both ways are shown. ~ What is the horizontal asymptote of y = (2x + 1)/(x − 3)?'), choices: ['y = 2', 'y = 3', 'y = 7'], ans: 0,
          detect: function (i) { return i === 0 ? [] : i === 1 ? ['k-as-h'] : ['calc-error']; } }, microTwo()
      ] },
      /* 7. transfer: contexts, and a graph that crosses its horizontal asymptote */
      { key: 'transfer', ev: 'transfer', groups: ['cost', 'travel', 'cross'], bank: [
        costQ(500, 2, 0, 0), costQ(300, 5, 0, 2),
        chQ('A desert-camp tent costs 240 riyals, ~ shared equally by n friends. ~ Which values of n make sense?', [['n = 1, 2, 3, … (whole numbers)', null], ['any number except 0', 'context-domain'], ['any n above 0, such as 2.5', 'context-domain']], 1,
          { group: 'cost', claim: 'apply', fig: gr({ f: rec(240, 0, 0), dots: true, x: [0, 12], y: [0, 250], yt: 50, xLabel: 'friends n', yLabel: 'riyals each', asymText: 'none', asym: 'hide' }) }),
        dialQ(5, { calc: [400, '÷', 80] }, function (v) { return v === 5 ? [] : v === 320 ? ['inverse-as-linear-decrease'] : ['calc-error']; }, 'Riyadh to Dammam is about 400 km. ~ The time is t = 400/s hours at speed s km/h. ~ How many hours at 80 km/h?',
          { group: 'travel', claim: 'apply', fig: gr({ f: rec(400, 0, 0), x: [0, 140], y: [0, 20], xt: 20, yt: 5, xLabel: 'speed s', yLabel: 'hours t', asym: 'hide' }) }),
        chQ('The time is t = 400/s for the 400 km drive to Dammam. ~ What happens to t as the speed s grows?', [['t gets as close to 0 as we like', null], ['t reaches 0 at 400 km/h', 'asymptote-as-wall'], ['t goes down by the same amount for each extra 10 km/h', 'inverse-as-linear-decrease']], 2,
          { group: 'travel', claim: 'apply', fig: zt(rec(400, 0, 0), 'start', 't = 400/s', { xs: [50, 80, 100, 200, 400, 800] }) }),
        chQ('Hessa says the graph of y = 8x/(x² + 4) never equals 0, ~ because y = 0 is its horizontal asymptote. ~ Is she right?', [['No: y = 0 at x = 0', null], ['Yes', 'asymptote-never-touches']], 1,
          { group: 'cross', claim: 'apply', fig: gr({ f: { type: 'cross', c: 8, q: 4 }, asymText: 'full' }) }),
        dialQ(0, { value: 0 }, function (v) { return v === 0 ? [] : ['asymptote-never-touches']; }, 'y = 6x/(x² + 9) has horizontal asymptote y = 0. ~ At what x does the graph cross it?', { group: 'cross', claim: 'apply', signed: true, fig: gr({ f: { type: 'cross', c: 6, q: 9 }, asymText: 'short', y: [-2, 2], yt: 1 }) })
      ] }
    ]
  });
})();
