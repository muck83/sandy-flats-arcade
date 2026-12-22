/* Shoreline: the Lesson 1 homework game. The crab never wanders: it moves when the student works something out.
   Round types:
     plan  choose x, see what is still needed, work out y (coached at first)
     swap  from one solution: some steps right, so how many steps back?
     fill  given x (or y), find the other
     odd   four pairs, one is not on the shoreline
     own   write a new pair with no help
     test  a table of pairs that fit clue 1: which one fits clue 2 as well?
     sys   find the pair that makes both true
   Pairs that work collect in a table and as dots on the island, so the line appears from the student's own answers.
   Each level ends with a lock-in (lib/warm.js) and a Notebook sentence. Saves as homework game g61 (levels L1 to L5). */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, N = 10, C = Tide.COL;
  var T = new Tide($('cv'), { nx: N, ny: N, layer: $('layer'), alpha: true }), S = T.S; T.ink = '#17324D';
  function R(a, z) { return a + Math.floor(Math.random() * (z - a + 1)); }
  function val(c, x, y) { return c.a * x + c.b * y; }
  function K(a, b, c) { return { a: a, b: b, c: c }; }
  var A212 = K(2, 1, 12), A122 = K(1, 2, 12), A32 = K(3, 2, 18), A11 = K(1, 1, 7), A23 = K(2, 3, 18), A41 = K(4, 1, 20);
  var LV = [
    { id: 'L1', name: 'First wave', d: 'Find places at the right height, step by step.', r: [['plan', A212, { coach: 2, water: 1 }], ['plan', A212, { coach: 1, water: 1 }], ['swap', A212, { k: 1, water: 1 }], ['swap', A212, { k: 1 }], ['fill', A212, {}]] },
    { id: 'L2', name: 'The trade', d: 'Go right, come back, stay level.', r: [['plan', A122, { coach: 1 }], ['swap', A122, { k: 2 }], ['fill', A122, { of: 'x' }], ['plan', A32, { coach: 1 }], ['swap', A32, { k: 2 }], ['fill', A32, {}]] },
    { id: 'L3', name: 'Fog', d: 'No hill to look at. Just the equation.', r: [['fill', A11, { fog: 1 }], ['odd', A11, { fog: 1 }], ['own', A11, { fog: 1 }], ['fill', A23, { fog: 1, of: 'x' }], ['odd', A23, { fog: 1 }], ['own', A41, { fog: 1 }]] },
    { id: 'L4', name: 'Two tides', d: 'Two clues. Which place fits both?', r: [['test', K(1, 1, 8), { B: K(1, -1, 2), coach: 1 }], ['test', K(2, 1, 13), { B: K(1, 1, 9) }], ['sys', K(1, 1, 10), { B: K(1, -1, 4), coach: 1 }], ['test', K(1, 2, 14), { B: K(1, 1, 8) }], ['sys', K(2, 1, 11), { B: K(1, 1, 7) }]] },
    { id: 'L5', name: 'The storm', d: 'New clues every time, and a clock.', boss: true, t: 75, r: ['fill', 'swap', 'odd', 'test', 'own', 'sys', 'sys'] }];
  var FREE = { one: { name: 'Endless: one clue', free: 'one', t: 70, pool: ['fill', 'odd', 'swap', 'own'] }, two: { name: 'Endless: two clues', free: 'two', t: 90, pool: ['test', 'sys'] } };
  var A = U4Arcade('g61', LV, 'Shoreline', 'beach'), P = A.P, calm = A.get('u4.calm', false), G = null, X = {}, EX = null, last = 0;
  var crab = { x: 0, y: 0, px: 0, py: 0, turn: -.5, tilt: 0, bad: 0, route: null, rt: 0 };

  /* ---------- making problems ---------- */
  function sols(c, n) { var o = []; n = n || N; for (var x = 0; x <= n; x++) for (var y = 0; y <= n; y++) if (val(c, x, y) === c.c) o.push([x, y]); return o; }
  function clue() { for (; ;) { var c = K(R(1, 4), R(1, 3)); if (c.a + c.b < 3) continue; c.c = val(c, R(1, 8), R(1, 8)); if (sols(c).length >= 4 && (c.a + c.b) * N / c.c < 2.6) return c; } }
  function pair2() { for (; ;) { var x = R(2, 8), y = R(1, 7), a = K(R(1, 3), R(1, 2)), b = [K(1, 1), K(1, -1), K(2, 1), K(1, 2)][R(0, 3)]; if (a.a * b.b === a.b * b.a) continue; a.c = val(a, x, y); b.c = val(b, x, y); if (b.c < 0 || (a.a + a.b) * N / a.c > 2.8 || sols(a).length < 3) continue; return [a, b]; } }
  function mix(a) { for (var i = a.length - 1; i > 0; i--) { var j = R(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function same(p, q) { return p[0] === q[0] && p[1] === q[1]; }
  function deal(d) {
    var w; if (typeof d === 'string') { if (d === 'test' || d === 'sys') { var q = pair2(); w = { type: d, A: q[0], B: q[1], fog: 1 }; } else w = { type: d, A: clue(), fog: 1 }; if (d === 'swap') w.fog = 0; } else w = Object.assign({ type: d[0], A: d[1] }, d[2]);
    var key = JSON.stringify([w.A, w.B || 0]); if (key !== G.key) { G.key = key; G.got = []; } var s = sols(w.A), fresh = s.filter(function (p) { return !G.got.some(function (g) { return same(g, p); }); });
    if (w.type === 'fill') { w.of = w.of || (typeof d === 'string' && R(0, 1) ? 'x' : 'y'); var f = fresh.filter(function (p) { return p[0] && p[1]; }); w.p = (f.length ? f : s)[R(0, (f.length ? f : s).length - 1)]; }
    if (w.type === 'swap') { var g = gcd(w.A.a, w.A.b); w.k = w.A.b / g * Math.max(1, Math.round((w.k || 1) / (w.A.b / g))); w.down = w.A.a * w.k / w.A.b; var from = s.filter(function (p) { return p[0] + w.k <= N && p[1] >= w.down; }), lastp = G.got[G.got.length - 1]; w.from = lastp && from.some(function (p) { return same(p, lastp); }) ? lastp : from[0]; w.p = [w.from[0] + w.k, w.from[1] - w.down]; if (!G.got.some(function (z) { return same(z, w.from); })) G.got.push(w.from); }
    if (w.type === 'odd') { var on = mix(s.slice()).slice(0, 3), off; do { var b = on[R(0, 2)]; off = R(0, 2) ? [b[0] + (R(0, 1) ? 1 : -1), b[1]] : [b[1], b[0]]; } while (off[0] < 0 || off[1] < 0 || off[0] > N || off[1] > N || val(w.A, off[0], off[1]) === w.A.c || on.some(function (p) { return same(p, off); })); w.p = off; w.opts = mix(on.concat([off])); }
    if (w.B) { w.p = s.filter(function (p) { return val(w.B, p[0], p[1]) === w.B.c; })[0]; if (w.type === 'test') { w.opts = mix(s.filter(function (p) { return !same(p, w.p); })).slice(0, 3).concat([w.p]).sort(function (m, n) { return m[0] - n[0]; }); } }
    return w;
  }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }

  /* ---------- words ---------- */
  function term(k, v, first) { var n = Math.abs(k); return (first ? (k < 0 ? '−' : '') : k < 0 ? ' − ' : ' + ') + '<span class="' + v + '">' + (n === 1 ? '' : n) + v + '</span>'; }
  function M(s) { return '<span class="m">' + s + '</span>'; } function lhs(a, b) { return M(term(a, 'x', 1) + term(b, 'y')); }
  function eq(c, k) { return M(term(c.a, 'x', 1) + term(c.b, 'y') + ' = <span class="' + (k || 'A') + '">' + c.c + '</span>'); }
  function pr(x, y) { return M('(<span class="x">' + x + '</span>, <span class="y">' + y + '</span>)'); }
  function put(c, x, y) { function t(k, v, cl) { return '<span class="' + cl + '">' + (Math.abs(k) === 1 ? v : Math.abs(k) + '(' + v + ')') + '</span>'; } return M((c.a < 0 ? '−' : '') + t(c.a, x, 'x') + (c.b < 0 ? ' − ' : ' + ') + t(c.b, y, 'y') + ' = ' + val(c, x, y)); }
  function n(k, w) { return k + ' ' + w + (k === 1 ? '' : 's'); }
  /* the height bar: the gold part is from x, the pink part from y, the mark is the water */
  function bar(c, x, y, cls) { var top = Math.max(c.c * 1.5, val(c, x, y) * 1.05, 1), f = function (q) { return Math.max(0, q / top * 100) + '%'; }, gx = c.a * x, gy = c.b * y; if (c.b < 0) return ''; return '<div class="hb" role="img" aria-label="Height ' + val(c, x, y) + ', water ' + c.c + '"><i class="hx" style="width:' + f(gx) + '">' + (gx > top * .08 ? gx : '') + '</i><i class="hy" style="width:' + f(gy) + '">' + (gy > top * .08 ? gy : '') + '</i><b style="left:' + f(c.c) + '"><span>water ' + c.c + '</span></b></div>'; }
  function table() { var g = G.got.slice().sort(function (a, b) { return a[0] - b[0]; }); return g.length ? '<div class="pt"><span>Pairs that work</span><table><tr><th class="x">x</th>' + g.map(function (p) { return '<td>' + p[0] + '</td>'; }).join('') + '</tr><tr><th class="y">y</th>' + g.map(function (p) { return '<td>' + p[1] + '</td>'; }).join('') + '</tr></table></div>' : ''; }
  function stp(k, l, v, cls) { return '<div class="st2"><span class="' + cls + '">' + l + '</span><button data-k="' + k + '" data-v="-1" aria-label="' + l + ', less">−</button><b>' + v + '</b><button data-k="' + k + '" data-v="1" aria-label="' + l + ', more">+</button></div>'; }
  function goal(w) { return { plan: 'Find a place where the height is exactly <b>' + w.A.c + '</b>.', swap: 'Move right, but stay at exactly <b>' + w.A.c + '</b>.', fill: 'Finish the pair so the equation is true.', odd: 'Three of these are on the shoreline. Which one is <b>not</b>?', own: 'Write a pair that works. It must be a new one.', test: 'All of these fit the <span class="A">blue</span> clue. Which one fits the <span class="B">green</span> clue too?', sys: 'Find the pair that makes <b>both</b> equations true.' }[w.type]; }

  /* ---------- a round ---------- */
  function start(L, tips) {
    G = { L: L, n: 0, hearts: 3, miss: 0, score: 0, combo: 0, got: [], key: '', tips: tips || [] }; $('menu').innerHTML = ''; $('stat').hidden = false; $('hud').hidden = true; $('task').hidden = false; $('wave').hidden = !L.t || calm; T.setMap(N, N); next();
  }
  function next() {
    var L = G.L; G.w = deal(L.free ? L.pool[G.n % L.pool.length] : L.r[G.n]); var w = G.w; w.step = 0; w.v = { x: 0, y: 0, d: 0 }; w.tries = 0; G.phase = 'play'; G.ok = false; G.tm = G.t = calm || !L.t ? 0 : L.free ? Math.max(30, L.t - G.n * 2) : L.t;
    T.setClues(w.A, w.B || w.A); if (w.type === 'fill') w.v[w.of === 'x' ? 'y' : 'x'] = w.p[w.of === 'x' ? 1 : 0]; crab.bad = crab.tilt = 0;
    if (w.type === 'swap') { place(w.from[0], w.from[1]); } else if (w.type === 'fill' && w.of !== 'x') { place(w.p[0], 0); } else place(0, 0); look(); draw();
  }
  function look() {
    var w = G.w, rev = G.phase === 'show'; X = { az: -34, el: 38, hill: 1, grow: 1, flat: 0, lvl: 0, water: 0, wet: 0, lineA: 0, lineB: 0, dots: 0, th: 2 };
    if (w.B) { X.grow = 0; X.flat = 1; X.el = 62; X.az = -14; X.th = 0; X.dots = 1; if (w.type === 'test' || rev) X.lineA = 1; if (rev) X.lineB = 1; }
    else if (w.fog && !rev) { X.grow = 0; X.flat = 1; X.el = 54; X.az = -20; X.th = 0; X.dots = 1; } else if (w.water || rev) { X.lvl = X.water = X.wet = X.lineA = 1; }
  }
  function place(x, y) { crab.route = null; crab.x = crab.px = x; crab.y = crab.py = y; }
  function walk(x, y) { crab.route = [x, y]; crab.rt = 0; }
  function draw(msg, cls) { // the task card: goal, equation, what the numbers say now, one decision
    var w = G.w, h = '', a = w.A, v = w.v, act = '', say = ''; hud();
    h = '<p class="tg">' + goal(w) + '</p><p class="te">' + eq(a) + (w.B ? '<br>' + eq(w.B, 'B') : '') + '</p>';
    if (w.type === 'plan') {
      if (w.step === 0) { say = w.coach > 1 ? 'Start with x. Each step right adds <b class="x">' + a.a + '</b>. Pick how many steps right.' : 'Pick any x to start.'; act = stp('x', 'Steps right, x', v.x, 'x') + go('Walk there'); }
      else { var left = a.c - a.a * v.x; say = 'You are at <b class="x">' + a.a * v.x + '</b>. You need <b>' + left + '</b> more to reach ' + a.c + '.' + (w.coach > 1 ? ' Each step away adds <b class="y">' + a.b + '</b>.' : '') + ' How many steps away?'; act = stp('y', 'Steps away, y', v.y, 'y') + go('Walk there'); }
      h += bar(a, w.step ? v.x : 0, G.phase === 'show' ? v.y : 0);
    }
    if (w.type === 'swap') { say = 'You are on the shoreline at ' + pr(w.from[0], w.from[1]) + '. Go <b class="x">' + n(w.k, 'step') + ' right</b>. That adds <b class="x">' + a.a * w.k + '</b>, so you are too high. How many steps <b class="y">back</b> bring you down to ' + a.c + '?'; act = stp('d', 'Steps back', v.d, 'y') + go('Try the trade'); }
    if (w.type === 'fill') { var o = w.of === 'x'; say = o ? '<b class="y">y is ' + w.p[1] + '</b>. What must x be?' : '<b class="x">x is ' + w.p[0] + '</b>. What must y be?'; act = o ? stp('x', 'x', v.x, 'x') : stp('y', 'y', v.y, 'y'); act += go('Check'); if (!w.fog) h += o ? '' : bar(a, w.p[0], G.phase === 'show' ? v.y : 0); }
    if (w.type === 'odd') { say = 'Put each pair into ' + lhs(a.a, a.b) + '.'; act = w.opts.map(function (p, i) { return '<button data-o="' + i + '">' + pr(p[0], p[1]) + '</button>'; }).join(''); }
    if (w.type === 'test') { say = w.coach ? 'Now try each pair in ' + eq(w.B, 'B') + '. The first is done for you: ' + put(w.B, w.opts[0][0], w.opts[0][1]) + '.' : 'Try each pair in ' + eq(w.B, 'B') + '.'; act = w.opts.map(function (p, i) { return '<button data-o="' + i + '">' + pr(p[0], p[1]) + '</button>'; }).join(''); }
    if (w.type === 'own' || w.type === 'sys') { say = w.type === 'own' ? 'Choose one number, then work out the other.' : w.coach ? 'List pairs that fit the blue clue. Test each one in the green clue.' : 'Which pair passes both tests?'; act = stp('x', 'x', v.x, 'x') + stp('y', 'y', v.y, 'y') + go('Wave!'); }
    h += '<div class="ts">' + (msg ? '<div class="tm ' + cls + '">' + msg + '</div>' : '') + (G.phase === 'show' ? '' : '<p>' + say + '</p>') + '</div>';
    if (G.phase === 'show') h += '<div class="wo"><button class="hi" data-next>' + (G.ok ? 'Next' : 'Try again') + '</button></div>'; else h += '<div class="wo">' + act + '</div>';
    h += table() + (G.tips.length ? '<p class="tp">' + G.tips.join(' ') + '</p>' : ''); $('task').innerHTML = '<div class="wc">' + h + '</div>'; wire();
  }
  function go(t) { return '<button class="hi" data-go>' + t + '</button>'; }
  function wire() {
    var t = $('task'), w = G.w; t.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { var k = b.dataset.k, z = w.v[k] + +b.dataset.v; if (z < 0 || z > N) return; w.v[k] = z; b.parentNode.querySelector('b').textContent = z; A.tone(300 + z * 22, .05, { v: .03 }); }; });
    t.querySelectorAll('[data-o]').forEach(function (b) { b.onclick = function () { choose(+b.dataset.o); }; }); var g = t.querySelector('[data-go]'), x = t.querySelector('[data-next]'); if (g) g.onclick = submit; if (x) { x.onclick = after; x.focus({ preventScroll: true }); } else { var f = t.querySelector('.wo button'); if (f) f.focus({ preventScroll: true }); }
  }
  function submit() {
    if (!G || G.phase !== 'play') return; var w = G.w, a = w.A, v = w.v;
    if (w.type === 'plan' && w.step === 0) { // check that this x can work before going on
      var left = a.c - a.a * v.x; if (left < 0) { draw('x = ' + v.x + ' already makes ' + a.a * v.x + '. That is above ' + a.c + '. Pick a smaller x.', 'no'); return; } if (left % a.b) { draw('x = ' + v.x + ' makes ' + a.a * v.x + ', so you need ' + left + ' more. But steps away add ' + a.b + ' at a time, and ' + left + ' is not a multiple of ' + a.b + '. Try another x.', 'no'); return; }
      if (left / a.b > N) { draw('You would need ' + left / a.b + ' steps away, and the island ends at ' + N + '. Try a bigger x.', 'no'); return; } if (used(v.x, left / a.b)) { draw('You have already used x = ' + v.x + '. Pick a different x.', 'no'); return; } w.step = 1; walk(v.x, 0); draw(); return; }
    if (w.type === 'swap') { land(w.from[0] + w.k, Math.max(0, w.from[1] - v.d), v.d === w.down); return; }
    if ((w.type === 'own' || w.type === 'plan') && used(v.x, v.y)) { draw('You already have ' + pr(v.x, v.y) + ' in your table. Find a new pair.', 'no'); return; }
    land(v.x, v.y, val(a, v.x, v.y) === a.c && (!w.B || val(w.B, v.x, v.y) === w.B.c));
  }
  function used(x, y) { return G.got.some(function (p) { return same(p, [x, y]); }); }
  function choose(i) { if (!G || G.phase !== 'play') return; var w = G.w, p = w.opts[i]; land(p[0], p[1], same(p, w.p), i); }
  function gap(c, h) { return h === c.c ? 'exactly ' + c.c : h < c.c ? c.c - h + ' too low' : h - c.c + ' too high'; }
  function land(x, y, ok) { // the crab goes there, the wave comes, and the reason is said
    var w = G.w, a = w.A, h = val(a, x, y), m = '', p = w.p; G.phase = 'show'; G.ok = ok; w.tries++; walk(x, y); look(); if (!w.B) A.wave(); setTimeout(function () { if (!G) return; if (ok) { crab.joy = 1; A.good({ streak: G.combo, word: w.B ? 'Both true!' : w.type === 'odd' ? 'Spotted!' : w.type === 'swap' ? 'Level!' : 'Splash!' }); } else A.bad(); }, 620); crab.bad = 0;
    if (w.type === 'odd') { crab.bad = 0; m = ok ? '<b>Right.</b> ' + put(a, x, y) + ', not ' + a.c + '. The other three all make ' + a.c + '.' : '<b>That one is on the shoreline.</b> ' + put(a, x, y) + '. Look for the pair that does not make ' + a.c + '.'; if (ok) w.opts.forEach(function (q) { if (!same(q, p)) G.got.push(q); }); G.got = G.got.filter(function (q, i, z) { return z.findIndex(function (r) { return same(r, q); }) === i; }); }
    else if (w.type === 'test') m = ok ? '<b>Both true.</b> ' + put(a, x, y) + ' and ' + put(w.B, x, y) + '. Look where the lines cross.' : '<b>It fits the blue clue only.</b> ' + put(w.B, x, y) + ', not ' + w.B.c + '.';
    else if (w.type === 'sys') { var ha = h === a.c, hb = val(w.B, x, y) === w.B.c; m = ok ? '<b>Both true.</b> ' + put(a, x, y) + ' and ' + put(w.B, x, y) + '.' : '<b>' + (ha ? 'Blue is true, green is not.' : hb ? 'Green is true, blue is not.' : 'Neither is true yet.') + '</b> ' + put(a, x, y) + (ha ? '' : ', not ' + a.c) + '. ' + put(w.B, x, y) + (hb ? '' : ', not ' + w.B.c) + '.'; }
    else if (w.type === 'swap') { m = ok ? '<b>Level again.</b> Right adds ' + a.a * w.k + '. Going back takes away ' + a.b * w.down + '. ' + (G.got.length > 1 ? 'Look at your table: x is ' + w.k + ' more, y is ' + w.down + ' less.' : '') : '<b>Not level.</b> Right added ' + a.a * w.k + '. ' + n(w.v.d, 'step') + ' back took away ' + a.b * w.v.d + '. Each step back takes away ' + a.b + '.'; if (!ok) crab.bad = h < a.c ? 1 : 2; }
    else { m = ok ? '<b>' + ['On the shoreline.', 'Exactly right.', 'That pair works.'][G.n % 3] + '</b> ' + put(a, x, y) + '.' : '<b>' + (h < a.c ? 'Under the water.' : 'High and dry.') + '</b> ' + put(a, x, y) + ', ' + gap(a, h) + '. ' + (w.type === 'fill' && w.of === 'x' ? 'y gives ' + a.b * w.p[1] + '. What is left for x?' : 'x gives ' + a.a * x + '. What is left for y?'); if (!ok) crab.bad = h < a.c ? 1 : 2; }
    if (ok) { if (w.type !== 'odd' && !w.B && !used(x, y)) G.got.push([x, y]); if (!w.B && w.type !== 'swap' && G.got.length > 2) m += ' See how your points line up.'; G.combo++; G.score += 10 + 5 * Math.min(6, G.combo - 1) + (G.tm ? Math.ceil(G.t / 8) : 0); } else { G.miss++; G.hearts--; G.combo = 0; }
    draw(m, ok ? 'ok' : 'no');
  }
  function after() {
    if (!G) return; crab.bad = crab.tilt = 0; if (G.hearts <= 0) { over(false); return; }
    if (!G.ok) { var w = G.w; G.phase = 'play'; G.t = G.tm; if (w.type === 'plan') { w.step = 1; w.v.y = 0; place(w.v.x, 0); } else if (w.type === 'swap') { w.v.d = 0; place(w.from[0], w.from[1]); } else if (w.type === 'fill') place(w.of === 'x' ? 0 : w.p[0], 0); else place(0, 0); look(); draw(); return; }
    G.n++; if (!G.L.free && G.n >= G.L.r.length) { finish(); return; } next();
  }
  function finish() { var L = G.L; $('task').hidden = true; $('stat').hidden = true; $('wave').hidden = true; X = Object.assign(X, { lineA: 1 }); G.phase = 'lock'; W.lockIn(LOCK[L.id], L.id, function () { EX = null; over(true); }); }
  function hud() { $('hearts').innerHTML = [0, 1, 2].map(function (i) { return A.heart(i < G.hearts); }).join(''); $('hearts').setAttribute('aria-label', G.hearts + ' hearts left'); $('score').textContent = G.L.free ? G.score + ' pts' : (G.n + 1) + ' / ' + G.L.r.length + ' · ' + G.score + ' pts'; }

  /* ---------- lock-in: what each level was about ---------- */
  function fillQ(c, x) { return { q: 'In ' + eq(c) + ', x is ' + x + '. Set y.', set: [['y', 'y', 0, 0, 12, 'y']], at: [x, 0], want: { y: (c.c - c.a * x) / c.b }, why: function (v) { return put(c, x, v.y) + ', not ' + c.c + '. x gives ' + c.a * x + '. What is left?'; }, yes: 'Yes. ' + put(c, x, (c.c - c.a * x) / c.b) + '.' }; }
  var LOCK = {
    L1: { items: [fillQ(A212, 3), { q: 'You go 1 step right and 2 steps back on ' + eq(A212) + '. Why are you still at 12?', o: [['+2 and −2 cancel out'], ['Because you did not move', 'You did move: x and y both changed.'], ['Any step keeps you level', 'Try 1 right and 1 back: +2 and −1. That is not level.']] }, { q: 'Which pair is also a solution of ' + eq(A212) + '?', o: [[pr(6, 0)], [pr(0, 6), put(A212, 0, 6) + '. x comes first.'], [pr(5, 3), put(A212, 5, 3) + ', 1 too high.']] }], say: 'Put x and y into the equation. If it comes out true, the pair is a solution. The solutions line up.' },
    L2: { items: [{ q: 'The height is ' + lhs(3, 2) + '. You go 2 steps right. What happens?', o: [['It goes up by 6'], ['It goes up by 3', 'That is 1 step right. You took 2.'], ['It goes up by 4', 'That is 2 steps away. Right uses the 3.']], yes: 'Yes. 2 steps of 3 is 6.' }, { q: 'So how many steps back make ' + lhs(3, 2) + ' level again?', set: [['d', 'Steps back', 0, 0, 10, 'y']], want: { d: 3 }, why: function (v) { return n(v.d, 'step') + ' back takes away ' + 2 * v.d + '. You need to take away 6.'; }, yes: 'Yes. 3 steps of 2 is 6.' }, { q: 'Why is the shoreline straight?', o: [['The trade is the same every time'], ['The island is square', 'The edge of the map does not matter. Look at the trade.'], ['The water is flat', 'It is, but a bent hill would still give a bent edge. What stays the same about the hill?']] }], say: 'Going right adds. Coming back takes away. When they cancel you stay level, and the same trade every time makes a straight line.' },
    L3: { items: [{ q: 'Is ' + pr(4, 3) + ' a solution of ' + eq(K(1, 2, 10)) + '?', o: [['Yes'], ['No', put(K(1, 2, 10), 4, 3) + '. It is true.']] }, { q: 'How many solutions does ' + eq(A11) + ' have?', o: [['Infinitely many'], ['8', 'Those are the whole number ones. (2.5, 4.5) works too.'], ['1', 'You have already found more than one.']], yes: 'Yes. Decimals and negatives work too, so it never ends.' }, { q: 'In ' + eq(A23) + ', y is 2. Set x.', set: [['x', 'x', 0, 0, 10, 'x']], want: { x: 6 }, why: function (v) { return put(A23, v.x, 2) + ', not 18. y gives 6. What is left for x?'; }, yes: 'Yes. ' + put(A23, 6, 2) + '.' }], say: 'You don’t need the picture. Put the numbers in. One equation with x and y has infinitely many solutions.' },
    L4: { items: [{ q: pr(6, 1) + ' makes ' + eq(A11) + ' true and ' + eq(K(1, -1, 1), 'B') + ' false. Does it solve the system?', o: [['No'], ['Yes, one is enough', 'A system needs both. 6 − 1 = 5, not 1.']] }, { q: 'Which pair solves ' + eq(K(1, 1, 8)) + ' and ' + eq(K(1, -1, 2), 'B') + '?', o: [[pr(5, 3)], [pr(6, 2), 'They add to 8, but 6 − 2 = 4.'], [pr(3, 5), 'x comes first: 3 − 5 = −2.']] }, { q: 'On the map, where is the solution of both?', o: [['Where the lines cross'], ['Anywhere on the blue line', 'Those fit the blue clue only.'], ['Where a line meets the edge', 'That is only on one line.']] }], say: 'A solution of a system makes both equations true. On the map, it is where the two lines cross.' },
    L5: { items: [fillQ(K(4, 1, 20), 3), { q: 'Priya knows only ' + eq(K(6, 3, 60)) + '. Can she say what x and y are?', o: [['No, many pairs work'], ['Yes, solve it', 'Try (8, 4) and (4, 12). Both work.']] }, { q: 'What would help her most?', o: [['A second equation'], ['A bigger graph', 'It would show more answers, not fewer.'], ['Doubling both sides', 'That is the same line again.']] }], say: 'One equation gives a whole line of answers. A second one picks out a single point.' }
  };

  /* ---------- quick checks and Explore (lib/warm.js) ---------- */
  function value(a, b, x, y) { var v = a * x + b * y; return { q: 'What is ' + lhs(a, b) + ' at ' + pr(x, y) + '?', at: [x, y], o: [[v], [a * y + b * x === v ? v + a : a * y + b * x, 'x is ' + x + ' and y is ' + y + '. The first number is x.'], [a + x + b * y === v ? v - 1 : a + x + b * y, a + 'x means ' + a + ' times x.']] }; }
  var SK = {
    go: { tip: 'x comes first: steps right. Then y: steps away from you.', make: function () { var x = R(3, 7), y = R(1, 5); if (x === y) y++; return { q: 'Take the crab to ' + pr(x, y) + '.', set: [['x', 'Steps right', 0, 0, N, 'x'], ['y', 'Steps away', 0, 0, N, 'y']], want: { x: x, y: y }, why: function (v) { return v.x === y && v.y === x ? 'Those are swapped. ' + SK.go.tip : SK.go.tip; } }; } },
    val: { tip: 'Put in x, put in y. 2x means 2 times x. Then add.', make: function () { return value(2, 1, R(3, 5), R(6, 8)); } },
    step: { tip: 'One step right is one more x, so it adds the number in front of x.', make: function () { var a = R(2, 5), b = a === 3 ? 2 : 3; return { q: 'The height is ' + lhs(a, b) + '. You take one step right. How much higher are you?', o: [[a], [b, 'That is for a step away. A step right is one more x.'], [1, 'One more x adds ' + a + ', because it is ' + a + 'x.']] }; } },
    find: { tip: 'Put in the number you know, then find what is missing.', make: function () { var x = R(2, 4), c = R(8, 10); return { q: eq(K(1, 1, c)) + '. If x is ' + x + ', what is y?', o: [[c - x], [c + x, 'They add up to ' + c + ', so y is less than ' + c + '.'], [c, 'That would be y if x were 0.']] }; } },
    minus: { tip: 'x − y: start with x, take away y.', make: function () { var x = R(6, 9), y = R(2, 4); return { q: 'What is ' + lhs(1, -1) + ' at ' + pr(x, y) + '?', at: [x, y], o: [[x - y], [x + y, 'It is x minus y, so take y away.'], ['−' + (x - y), 'x comes first: ' + x + ' take away ' + y + '.']] }; } },
    big: { tip: 'Do both multiplications first, then add.', make: function () { return value(3, 2, R(2, 3), R(4, 6)); } }
  };
  var W = U4Warm({ key: 'l1', get: A.get, set: A.set, good: A.good, bad: A.bad, skills: SK, need: { L1: ['go', 'val'], L2: ['step'], L3: ['find'], L4: ['minus'], L5: ['big'] },
    live: function (v, it) {
      $('live').innerHTML = ''; $('task').hidden = true;
      if (it) { if (G && G.phase === 'lock') { $('hud').hidden = true; return; } EX = { ax: 1 }; X = { az: -20, el: 56, hill: 1, grow: 0, flat: 1, lvl: 0, water: 0, wet: 0, lineA: 0, lineB: 0, dots: 1, th: 0 }; var c = v && v.x != null ? v : it.at ? { x: it.at[0], y: it.at[1] } : { x: 0, y: 0 }; crab.route = null; crab.x = c.x; crab.y = c.y; $('hud').hidden = true; }
      else { var c2 = K(v.a, v.b, v.c); EX = { ax: 1, c: c2 }; T.setClues(c2, c2); X = { az: -34, el: 42, hill: 1, grow: 1, flat: 0, lvl: 1, water: 1, wet: 1, lineA: 1, lineB: 0, dots: 0, th: 2 }; $('hud').hidden = false; $('clue').innerHTML = eq(c2, 'A'); }
    } });
  function launch(L) { $('menu').innerHTML = ''; W.before(L.id, function (tips) { EX = null; start(L, tips); }); }
  function explore() {
    $('menu').innerHTML = ''; W.explore({ title: 'Explore', say: 'Change the hill and the water. Can you find all three?', set: [['a', 'Each step right adds', 2, 1, 5, 'x'], ['b', 'Each step away adds', 1, 1, 5, 'y'], ['c', 'Water level', 12, 6, 30, 'A']],
      finds: [['The shoreline touches (6, 4)', function (v) { return 6 * v.a + 4 * v.b === v.c; }], ['1 right always means 1 back', function (v) { return v.a === v.b; }], ['1 right means 3 back', function (v) { return v.a === 3 * v.b; }]],
      sum: 'The two numbers set the slope of the shoreline. The water level slides it along.' }, function (play) { EX = null; play ? launch(LV[0]) : menu(); });
  }

  /* ---------- the ends and the menu ---------- */
  function closeAll() { ['hud', 'stat', 'task', 'wave', 'duel'].forEach(function (i) { $(i).hidden = true; }); }
  function over(win) {
    var L = G.L, i = LV.indexOf(L), h, got = G.got; closeAll();
    if (L.free) { var k = 'u4.best.' + L.free, best = A.get(k, 0), nb = G.score > best; if (nb) A.set(k, G.score); h = '<h2>' + (nb ? 'New best!' : 'Washed out') + '</h2><p>' + G.score + ' points from ' + G.n + ' rounds. Best: ' + Math.max(best, G.score) + '.</p><div class="bt"><button class="hi" data-a="again">Play again</button><button data-a="menu">Menu</button></div>'; }
    else if (win) { var st = !G.miss ? 3 : G.miss === 1 ? 2 : 1; A.win(L.id, st); A.party(90); h = '<div class="st">' + A.stars(st) + '</div><h2>' + L.name + ' complete</h2><p>' + LOCK[L.id].say + '</p><div class="bt">' + (LV[i + 1] ? '<button class="hi" data-a="next">Next: ' + LV[i + 1].name + '</button>' : '<button class="hi" data-a="one">Endless</button>') + '<button data-a="again">Again</button><button data-a="menu">Menu</button></div>'; }
    else h = '<h2>Washed out to sea</h2><p>' + (L.id === 'L4' ? 'Test the pair in both equations before you choose.' : 'Start with x. See what is left. Then work out y.') + '</p><div class="bt"><button class="hi" data-a="again">Try again</button><button data-a="menu">Menu</button></div>';
    $('menu').innerHTML = '<div class="end">' + h + '</div>'; G = null; X = idle(); $('menu').querySelectorAll('[data-a]').forEach(function (b) { b.onclick = function () { var a = b.dataset.a; if (a === 'menu') menu(); else launch(a === 'again' ? L : a === 'one' ? FREE.one : LV[i + 1]); }; }); $('menu').querySelector('.hi').focus();
  }
  function idle() { return { az: -34, el: 32, hill: 1, grow: 1, flat: 0, lvl: 1, water: 1, wet: 1, lineA: 1, lineB: 0, dots: 0, th: .4, spin: 1 }; }
  function best(k) { var b = A.get('u4.best.' + k, 0); return b ? ' · best ' + b : ''; }
  function menu() {
    G = EX = null; W.close(); closeAll(); T.setMap(N, N); T.setClues(K(2, 1, 14), K(1, 1, 8)); place(4, 6); X = idle();
    $('menu').innerHTML = '<div class="mn"><h1>Shoreline</h1><p>An equation sets the height of the water. Work out which pairs land the crab exactly on the edge.</p><div class="lv">' + LV.map(function (l, i) { var st = P.stars[l.id] || 0, open = !i || P.done[LV[i - 1].id] || P.done[l.id]; return '<button data-l="' + i + '"' + (open ? '' : ' disabled') + '><b>' + (i + 1) + '. ' + l.name + '</b><small>' + l.d + '</small><span class="st" aria-label="' + st + ' stars">' + A.stars(st) + '</span></button>'; }).join('') + '</div>' +
      '<div class="fr"><button id="exb"' + (W.explored() ? '' : ' class="nw"') + '>Explore the hill (1 minute)</button><button id="nbk">Notebook</button><b>Keep playing:</b><button class="hi" data-f="one">Endless, one clue' + best('one') + '</button><button class="hi" data-f="two">Endless, two clues' + best('two') + '</button><button data-f="duel">Crab race, 2 players</button><label><input type="checkbox" id="calm"' + (calm ? ' checked' : '') + '> Calm sea (no timer)</label></div>' + A.shelf() + '<p style="margin:14px 0 0;font-size:16px"><a href="index.html">Lesson 1</a></p></div>'; A.shelfOn($('menu'), T);
    $('menu').querySelectorAll('[data-l]').forEach(function (b) { b.onclick = function () { launch(LV[+b.dataset.l]); }; }); $('menu').querySelectorAll('[data-f]').forEach(function (b) { b.onclick = function () { b.dataset.f === 'duel' ? race() : launch(FREE[b.dataset.f]); }; });
    $('exb').onclick = explore; $('nbk').onclick = function () { $('menu').innerHTML = ''; W.notebook(LV.map(function (l) { return [l.id, l.name]; }), menu); }; $('calm').onchange = function () { calm = this.checked; A.set('u4.calm', calm); };
  }

  /* ---------- Crab race: same equation, same x, first to set the right y ---------- */
  var D = null;
  function race() { $('menu').innerHTML = ''; D = { p: [0, 0], y: [0, 0], f: [0, 0] }; $('duel').hidden = false; deal2(); }
  function deal2() { var c = clue(), s = sols(c).filter(function (p) { return p[1] > 1; }), p = s[R(0, s.length - 1)]; D.c = c; D.at = p; D.y = [0, 0]; D.over = false; T.setClues(c, c); X = { az: -20, el: 54, hill: 1, grow: 0, flat: 1, lvl: 0, water: 0, wet: 0, lineA: 0, lineB: 0, dots: 1, th: 0 }; EX = { ax: 1 }; place(p[0], 0); duel(''); }
  function duel(m) {
    $('duel').innerHTML = '<div class="wc"><p class="te">' + eq(D.c) + '</p><p class="tg"><b class="x">x is ' + D.at[0] + '.</b> First to set y wins the point. First to 5 wins.</p><div class="dl">' + [0, 1].map(function (i) { return '<div class="dp p' + i + '"><b>' + (i ? 'Blue' : 'Red') + ' · ' + D.p[i] + '</b><div class="st2"><span class="y">y</span><button data-p="' + i + '" data-v="-1">−</button><b>' + D.y[i] + '</b><button data-p="' + i + '" data-v="1">+</button></div><button class="hi" data-c="' + i + '">Check</button><small>' + (i ? 'Up, Down, Enter' : 'W, S, Q') + '</small></div>'; }).join('') + '</div><div class="ts">' + (m ? '<div class="tm">' + m + '</div>' : '') + '</div>' + (D.over ? '<div class="wo"><button class="hi" data-n>' + (Math.max(D.p[0], D.p[1]) >= 5 ? 'Menu' : 'Next') + '</button></div>' : '<div class="wo"><button data-q>Leave</button></div>') + '</div>';
    var t = $('duel'); t.querySelectorAll('[data-p]').forEach(function (b) { b.onclick = function () { dstep(+b.dataset.p, +b.dataset.v); }; }); t.querySelectorAll('[data-c]').forEach(function (b) { b.onclick = function () { dcheck(+b.dataset.c); }; }); var q = t.querySelector('[data-q]'), nx = t.querySelector('[data-n]'); if (q) q.onclick = function () { D = null; menu(); }; if (nx) { nx.onclick = function () { if (Math.max(D.p[0], D.p[1]) >= 5) { D = null; menu(); } else deal2(); }; nx.focus(); }
  }
  function dstep(i, d) { if (!D || D.over || performance.now() < D.f[i]) return; D.y[i] = Math.max(0, Math.min(N, D.y[i] + d)); duel(''); }
  function dcheck(i) { if (!D || D.over || performance.now() < D.f[i]) return; var c = D.c, x = D.at[0], y = D.y[i], nm = i ? 'Blue' : 'Red'; if (val(c, x, y) === c.c) { D.p[i]++; D.over = true; A.good(); place(x, 0); walk(x, y); X = Object.assign({}, X, { el: 38, az: -34, grow: 1, flat: 0, lvl: 1, water: 1, wet: 1, lineA: 1, dots: 0, th: 2 }); duel('<b>' + nm + (D.p[i] >= 5 ? ' wins the race!' : ' gets the point.') + '</b> ' + put(c, x, y) + '.'); } else { D.f[i] = performance.now() + 3000; A.bad(); duel('<b>' + nm + ' waits 3 seconds.</b> ' + put(c, x, y) + ', not ' + c.c + '.'); } }

  /* ---------- controls ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey) return; var k = e.key;
    if (D) { var a = { w: [0, 1], s: [0, -1], ArrowUp: [1, 1], ArrowDown: [1, -1] }[k.length === 1 ? k.toLowerCase() : k]; if (a) { e.preventDefault(); dstep(a[0], a[1]); } if (k.toLowerCase() === 'q') dcheck(0); if (k === 'Enter' && !D.over) { e.preventDefault(); dcheck(1); } return; }
    if (!G || G.phase !== 'play') return; var w = G.w, m = { ArrowRight: ['x', 1], ArrowLeft: ['x', -1], ArrowUp: ['y', 1], ArrowDown: ['y', -1] }[k]; if (!m) return; var t = $('task'); var b = t.querySelector('[data-k="' + (w.type === 'swap' ? 'd' : m[0]) + '"][data-v="' + (w.type === 'swap' ? (k === 'ArrowDown' ? 1 : -1) : m[1]) + '"]'); if (b) { e.preventDefault(); b.click(); }
  });
  $('quit').onclick = menu; $('snd').setAttribute('aria-pressed', A.sound); $('snd').onclick = function () { A.setSound(!A.sound); this.setAttribute('aria-pressed', A.sound); };

  /* ---------- drawing ---------- */
  var tall = 6, Z = idle(); Z.floor = 1;
  function frame(nw) {
    requestAnimationFrame(frame); var t = nw / 1000, dt = Math.min(.05, t - last), k, f = 1 - Math.exp(-dt * 5); last = t;
    if (crab.route) { crab.rt -= dt; if (crab.rt <= 0) { var r = crab.route, dx = Math.sign(r[0] - crab.x), dy = Math.sign(r[1] - crab.y); if (!dx && !dy) crab.route = null; else { if (dx) crab.x += dx; else crab.y += dy; crab.turn = dx ? (dx > 0 ? .15 : -1.1) : dy > 0 ? -.9 : -.35; crab.rt = .16; } } }
    if (G && G.phase === 'play' && G.tm && !document.hidden) { G.t -= dt; if (G.t <= 0) { G.phase = 'show'; G.ok = false; G.miss++; G.hearts--; A.bad(); look(); draw('<b>The wave has come.</b> Start with the number you know. What does it give? What is left?', 'no'); } }
    if (G && !$('wave').hidden) { $('wave').firstElementChild.style.transform = 'scaleX(' + (G.tm ? Math.max(0, G.t / G.tm) : 1) + ')'; $('wave').className = G.tm && G.t < 10 ? 'hot' : ''; }
    for (k in X) if (typeof X[k] === 'number') Z[k] = Math.abs(X[k] - (Z[k] || 0)) < .012 ? X[k] : (Z[k] || 0) + (X[k] - (Z[k] || 0)) * f; for (k in S) if (k in Z) S[k] = Z[k];
    var asp = innerWidth / innerHeight, on = G || EX || D, H = T.nx, bob = Z.water > .5 && Z.lvl > .97 ? Math.sin(t * 1.6) * .012 : 0; S.lvl = Z.lvl + bob; if (X.spin) S.az += Math.sin(t * .3) * 16; S.tx = H / 2; S.ty = H / 2;
    var top = (T.A.a + T.A.b) * H / T.A.c * Tide.H * S.grow; tall += (top - tall) * f; S.dist = (31 + tall * 1.25) * (on ? 1 : 1.12) * Math.max(1, 1.12 / asp); S.th = tall * .33; S.sx = asp > 1.2 ? (on ? .17 : .24) : 0; S.sy = on ? (asp < 1.2 ? .2 : -.03) : asp < 1.2 ? .1 : .13; S.dotOp = Z.dots * .75; S.dots = Z.dots > .02 && Z.grow < .2 ? 1 : 0;
    if (on) T.axisLabels(1, 'x', 'y', 2, 2); T.seg('ax', [0, 0, 0], [H, 0, 0], C.x, 1, 1, .07); T.seg('ay', [0, 0, 0], [0, H, 0], C.y, 1, 1, .07);
    crab.joy = Math.max(0, (crab.joy || 0) - dt * .8); var g = 1 - Math.exp(-dt * 11); crab.px += (crab.x - crab.px) * g; crab.py += (crab.y - crab.py) * g; var h = T.h(crab.px, crab.py), hop = .4 * Math.min(1, Math.abs(crab.x - crab.px) + Math.abs(crab.y - crab.py)); if (crab.bad && !crab.route) { crab.tilt += (2.6 - crab.tilt) * f * .5; if (crab.bad === 1) h += (S.lvl * Tide.H * S.grow - h) * Math.min(1, crab.tilt / 2.2) * (S.grow > .5 ? 1 : 0); }
    T.crab(crab.px, crab.py, h + .05 + hop + Math.abs(Math.sin(crab.joy * 9)) * 1.1 * crab.joy + (crab.bad && !crab.route ? .35 : 0), crab.turn + crab.joy * 12.57, EX && EX.c ? 0 : 1, 1.5, null, crab.tilt);
    if (on && !(EX && EX.c)) { T.seg('gx', [0, 0, .03], [crab.px, 0, .03], C.x, 1, .9, .13); T.seg('gy', [crab.px, 0, .03], [crab.px, crab.py, .03], C.y, 1, S.grow < .3 ? .9 : 0, .1); if (S.grow > .3) T.seg('pole', [crab.px, crab.py, 0], [crab.px, crab.py, h], '#ffffff', 1, .5, .05); }
    if (EX && EX.c) { T.seg('pt', [6, 4, T.h(6, 4)], [6, 4, T.h(6, 4) + .14], '#ffffff', 1, 1, .22); T.label('pt', '(6, 4)', 6, 4, T.h(6, 4) + .2, 1, 'pt'); }
    if (G) { var w = G.w, pts = w.B ? (w.type === 'test' ? w.opts : []) : G.got; if (w.type === 'odd' && G.phase === 'show') pts = G.ok ? w.opts : [[crab.x, crab.y]]; pts.forEach(function (u, i) { var hh = T.h(u[0], u[1]), out = w.type === 'odd' && G.ok && same(u, w.p); T.seg('u' + i, [u[0], u[1], hh], [u[0], u[1], hh + .13], out ? '#FF6B4A' : '#ffffff', 1, 1, .24); if (G.phase !== 'lock' && !same(u, [crab.x, crab.y])) T.label('u' + i, '(' + u[0] + ', ' + u[1] + ')', u[0], u[1], hh + .2, 1, 'pt'); }); }
    T.render(t);
  }
  function fit() { T.size(innerWidth, innerHeight, Math.min(2, devicePixelRatio || 1)); } addEventListener('resize', fit); fit();
  window.U4G = { get G() { return G; }, get D() { return D; }, SK: SK, W: W, LOCK: LOCK, LV: LV, deal: deal, clue: clue, pair2: pair2, sols: sols, val: val, crab: crab };
  A.hats(T); menu(); requestAnimationFrame(frame);
})();
