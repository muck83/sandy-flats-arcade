/* Shared kit for the mass-volume Practice to 100 skills (g23/practice/mass-volume/*.js): weight and capacity in
   kilograms, grams and litres (3.MD.2). Exposed as window.G23MassVolume. It holds the question makers of every family
   (heavier, weights, fair, jug, units, scale1, scale2, story) so each skill file and the mixed review make the same
   questions, plus the pictures (the still balance, measuring jug and dial scale from g23/measure.js, built only when
   shown, so the checker runs without a DOM), the misconception tags of the mass-volume lesson (bigger-heavier,
   unequal-units, scale-reading, balance-direction, unit-sense, op-confusion, count-error; also slip, counts-weights and
   one-step for practice), kind tips to the child, worked steps and the whiteboard sketches (a balance with its pans,
   a dial scale and a jug with their marks counted on, cups and jugs grouped, benchmarks for units, a bar model).
   Levels follow PRACTICE-BRIEF.md: level 1 (score 0-39) shows the model, level 2 (40-69) puts it behind a reveal
   button, level 3 (70-89) is words only, level 4 (90-100, gold) uses contexts and harder forms. Where the picture is
   the question (reading a scale or a jug), the help fades instead: level 1 shows a key ("each small mark is 2 kg"),
   level 2 hides the key behind a button, level 3 is the plain picture, gold uses harder scales (25s, 10s, grams).
   After a miss, explain.fig brings the model back.
   fam[x].make(lv, R) -> question; fam[x].board(q, R) -> worked example on different numbers of the same kind;
   fam[x].audit(q) -> '' or what is wrong. Our own wording: no IXL text. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function modelFor(lv) { return lv === 1 ? 'shown' : lv === 2 ? 'reveal' : 'none'; }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  var NAMES = ['Noura', 'Omar', 'Ji-woo', 'Mateo', 'Aisha', 'Sofia', 'Yousef', 'Priya', 'Kwame', 'Lina', 'Hiro', 'Fatima', 'Leo', 'Amara', 'Ravi', 'Zainab', 'Chen', 'Maya', 'Arjun', 'Daniel', 'Faisal', 'Reem', 'Kofi', 'Mei'];
  function twoNames(R) { var a = pick(NAMES, R), b; do { b = pick(NAMES, R); } while (b === a); return [a, b]; }
  // spoken text: units in words
  function sp(t) { return String(t).replace(/(\d) ?kg\b/g, '$1 kilograms').replace(/(\d) ?g\b/g, '$1 grams').replace(/(\d) ?L\b/g, '$1 litres').replace(/ − /g, ' minus ').replace(/ \+ /g, ' plus ').replace(/ = /g, ' equals '); }

  /* ---------- pictures (built only when shown) ---------- */
  function put(d, c) { if (typeof c === 'function') c = c(); if (c == null || c === '') return; if (typeof c === 'string') d.insertAdjacentHTML('beforeend', c); else d.appendChild(c); }
  function box(parts) { var d = document.createElement('div'); d.className = 'mv-fig'; d.style.cssText = 'width:100%;max-width:560px;margin:0 auto;text-align:center'; parts.forEach(function (p) { put(d, p); }); return d; }
  function figOf(mode, main, model, label) {
    if (mode === 'shown') return { node: function () { return box([main, model]); } };
    if (mode === 'reveal') return { node: function () {
      var d = box([main]), b = document.createElement('button');
      b.type = 'button'; b.className = 'g23-toolbtn mv-reveal'; b.style.marginTop = '6px'; b.textContent = '👀 ' + label;
      b.onclick = function () { b.remove(); put(d, model); }; d.appendChild(b); return d;
    } };
    return main ? { node: function () { return box([main]); } } : null;
  }
  function keyH(t) { return '<p class="mv-key" style="margin:6px 0 0;font-weight:800;font-size:18px;line-height:1.25;color:var(--nav,#1D4E80)">' + t + '</p>'; }
  function phone() { return typeof window !== 'undefined' && window.innerWidth < 520; }
  function scaleH(v, c, icon, small) {
    var s = G23Fig.scale(v, c.max, c.tick, c.label, small ? null : icon);
    if (c.g) s = s.replace('kilograms (kg)', 'grams (g)');
    return s.replace('class="fig-scale"', 'class="fig-scale" style="width:' + (small ? (phone() ? '180px' : '220px') : 'min(300px,70vw)') + '"');
  }
  function jugH(l, c, small) {
    var h = small ? (phone() ? 120 : 150) : phone() ? 190 : 230;
    return '<div style="display:inline-block;padding:12px 28px 2px 2px">' + G23Fig.jug(l, c.max, c.tick, c.label).replace('<div class="jug-wrap">', '<div class="jug-wrap" style="height:' + h + 'px;width:130px">').replace('<div class="jug-body">', '<div class="jug-body" style="overflow:visible">').replace('class="jug-water" style="', 'class="jug-water" style="border-radius:0 0 14px 14px;') + '</div>';
  }
  // a still balance (no readout: the picture never says which side is heavier); masses drawn as 3 / 1, or 2 / 2 when level
  function balNode(left, right, weights, small) {
    var B = G23Tools.balance({ still: true, left: left, right: right || null, start: weights || [], weights: [1, 2, 5] }), r = B.node.querySelector('.bal-read');
    if (r) r.parentNode.removeChild(r);
    B.node.style.padding = '4px';
    var z = small ? (phone() ? 0.6 : 0.8) : phone() ? 0.85 : 1;
    if (z < 1) B.node.style.zoom = z;
    return B.node;
  }
  function wtH(w) { return '<span class="bal-w w' + w + '" style="display:inline-block;margin:2px">' + w + ' kg</span>'; }
  function cardsH(cards) { // [{ ico, n, t, big }]
    return '<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px">' + cards.map(function (c) { return '<div style="background:var(--paper,#fff);border:2px solid var(--line,#D5DCE4);border-radius:14px;padding:' + (phone() ? '3px 6px' : '6px 10px') + ';min-width:' + (phone() ? 90 : 120) + 'px"><div style="font-size:' + (c.big ? 30 : 22) * (phone() ? 0.8 : 1) + 'px;line-height:1.2;letter-spacing:1px">' + c.ico + '</div><div style="font-weight:800;font-size:17px">' + c.t + '</div></div>'; }).join('') + '</div>';
  }
  function rep(s, n) { var o = ''; for (var i = 0; i < n; i++) o += s; return o; }

  /* ---------- tags and tips ---------- */
  function finish(q, det, tips) {
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; var t = det(v); return t && tips[t] ? t : 'count-error'; };
    q.tip = function (tag) { return tips[tag] || tips['count-error'] || ''; };
    q.tips = tips; q.tools = []; q.say = q.say || sp(q.text);
    return q;
  }
  function choiceQ(q, opts, R, keep) { // opts: [{ t, ok, tag, h }]
    opts = keep ? opts : shuffle(opts, R); q.input = 'choice'; q.choices = opts.map(function (o) { return String(o.t); }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true); q.opts = opts;
    if (opts.some(function (o) { return o.h; })) q.choicesHtml = opts.map(function (o) { return o.h || o.t; });
    return function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
  }
  // read: true for families whose picture is the question (help fades from a key to the plain picture)
  function levelAudit(q, read) {
    if (!q.explain || !q.explain.fig) return 'no model after a miss';
    if (q.lv === 1 && (q.model !== 'shown' || !q.fig)) return 'level 1 should show the model';
    if (q.lv === 2 && (q.model !== 'reveal' || !q.fig)) return 'level 2 should hide the model behind a button';
    if (q.lv === 3 && read && (q.model !== 'none' || !q.fig)) return 'level 3 should be the plain picture';
    if (q.lv === 3 && !read && q.fig) return 'level 3 should be words only';
    return '';
  }

  /* ================= HEAVIER: read a balance (the lower side is heavier; bigger is not always heavier) ================= */
  var BIG_LIGHT = [['big pillow', '🛏️'], ['beach ball', '🏐'], ['balloon', '🎈'], ['big box of tissues', '📦'], ['big bag of popcorn', '🍿'], ['big teddy bear', '🧸'], ['big straw hat', '👒']];
  var SMALL_HEAVY = [['small stone', '🪨'], ['brick', '🧱'], ['small box of dates', '🌴'], ['small bag of sand', '🛍️'], ['tin of beans', '🥫'], ['dumbbell', '🏋️'], ['small bag of rice', '🍚']];
  var BIG_HEAVY = [['watermelon', '🍉'], ['pumpkin', '🎃'], ['sack of potatoes', '🥔'], ['big box of books', '📚']];
  var SMALL_LIGHT = [['apple', '🍎'], ['egg', '🥚'], ['lemon', '🍋'], ['strawberry', '🍓']];
  // real-ish masses for the gold ordering questions (kg)
  var THINGS = [['egg', '🥚', 0.06], ['apple', '🍎', 0.2], ['balloon', '🎈', 0.01], ['brick', '🧱', 2.5], ['watermelon', '🍉', 5], ['cat', '🐈', 4], ['pillow', '🛏️', 0.6], ['dumbbell', '🏋️', 3], ['bag of rice', '🍚', 10], ['goat', '🐐', 40], ['teddy bear', '🧸', 0.4], ['pencil', '✏️', 0.005]];
  function heavierMake(lv, R) {
    var q = { fam: 'heavier', lv: lv, claim: 'compare', model: modelFor(lv) };
    if (lv === 4) {
      var th, a, b, c;
      do { th = shuffle(THINGS, R); a = th[0]; b = th[1]; c = th[2]; } while (!(a[2] > b[2] * 1.5 && b[2] > c[2] * 1.5));
      var st = [' On one balance, the ' + a[0] + ' goes down and the ' + b[0] + ' goes up.', ' On another balance, the ' + b[0] + ' goes down and the ' + c[0] + ' goes up.'];
      if (R() < 0.5) st.reverse();
      var askLight = R() < 0.4;
      q.kind = 'heavier-order'; q.items = [a, b, c]; q.askLight = askLight; q.key = 'ho-' + a[0] + b[0] + c[0] + askLight;
      q.text = st.join('').trim() + ' Which is the ' + (askLight ? 'lightest' : 'heaviest') + '?';
      var top = askLight ? c : a, bottom = askLight ? a : c;
      var det = choiceQ(q, [{ t: 'The ' + top[0], ok: true }, { t: 'The ' + b[0], tag: 'count-error' }, { t: 'The ' + bottom[0], tag: 'balance-direction' }], R);
      q.explain = { steps: ['The side that goes down is heavier.', 'The ' + a[0] + ' is heavier than the ' + b[0] + '.', 'The ' + b[0] + ' is heavier than the ' + c[0] + '.', 'So the ' + top[0] + ' is the ' + (askLight ? 'lightest' : 'heaviest') + '.'],
        fig: { node: function () { return box([cardsH([{ ico: a[1], t: 'heaviest' }, { ico: b[1], t: 'middle' }, { ico: c[1], t: 'lightest' }])]); } } };
      return finish(q, det, {
        'balance-direction': 'The side that goes down is the heavier one. The ' + a[0] + ' went down, so it is heavier than the ' + b[0] + '.',
        'count-error': 'Use both balances. The ' + b[0] + ' is in the middle: heavier than the ' + c[0] + ', lighter than the ' + a[0] + '.'
      });
    }
    var r = R(), mode = r < 0.55 ? 'trap' : r < 0.8 ? 'big' : 'level', big, small;
    if (mode === 'trap') { big = pick(BIG_LIGHT, R); small = pick(SMALL_HEAVY, R); }
    else if (mode === 'big') { big = pick(BIG_HEAVY, R); small = pick(SMALL_LIGHT, R); }
    else { big = pick(BIG_LIGHT, R); small = pick(SMALL_HEAVY, R); }
    var bigLeft = R() < 0.5, heavy = mode === 'trap' ? small : mode === 'big' ? big : null, light = mode === 'trap' ? big : mode === 'big' ? small : null;
    var mB = mode === 'level' ? 2 : heavy === big ? 3 : 1, mS = mode === 'level' ? 2 : heavy === small ? 3 : 1;
    var L = bigLeft ? { name: big[0], icon: big[1], kg: mB } : { name: small[0], icon: small[1], kg: mS }, Rt = bigLeft ? { name: small[0], icon: small[1], kg: mS } : { name: big[0], icon: big[1], kg: mB };
    q.kind = 'heavier-' + mode; q.big = big[0]; q.small = small[0]; q.heavy = heavy ? heavy[0] : null; q.masses = [L, Rt]; q.key = 'hv-' + big[0] + '-' + small[0] + '-' + mode + lv;
    q.text = lv === 3 ? (mode === 'level' ? 'A ' + big[0] + ' and a ' + small[0] + ' are on a balance. The beam is level. Which is heavier?' : 'On a balance, the pan with the ' + light[0] + ' goes up and the pan with the ' + heavy[0] + ' goes down. Which is heavier?') : 'Look at the balance. Which is heavier?';
    var opts = [{ t: 'The ' + big[0], ok: heavy === big, tag: 'bigger-heavier' }, { t: 'The ' + small[0], ok: heavy === small, tag: 'balance-direction' }, { t: 'They weigh the same', ok: mode === 'level', tag: 'balance-direction' }];
    var det2 = choiceQ(q, opts, R, true);
    var pic = function () { return balNode(L, Rt); }, rule = keyH('On a balance, the lower side is heavier. Level means the same.'), spic = function () { return balNode(L, Rt, null, true); };
    if (lv <= 2) q.fig = figOf(q.model, pic, rule, 'How do I read a balance?');
    q.explain = { steps: mode === 'level' ? ['The beam is level.', 'Level means both sides have the same mass.', 'They weigh the same, even though one is bigger.'] : ['The side with the ' + heavy[0] + ' goes down.', 'The lower side is heavier.', 'So the ' + heavy[0] + ' is heavier' + (heavy === small ? ', even though it is smaller.' : '.')], fig: figOf('none', spic) };
    return finish(q, det2, {
      'bigger-heavier': mode === 'level' ? 'The beam is level, so they weigh the same. Being bigger does not make something heavier.' : 'Bigger is not always heavier. The ' + heavy[0] + ' side went down, so the ' + heavy[0] + ' is heavier.',
      'balance-direction': mode === 'level' ? 'When the beam is level, both sides weigh the same.' : 'The heavier side goes down, like a seesaw. The ' + heavy[0] + ' side is lower.',
      'count-error': 'Look for the side that goes down. That side is heavier.'
    });
  }
  function heavierAudit(q) {
    if (q.kind === 'heavier-order') {
      var it = q.items; if (!(it[0][2] > it[1][2] && it[1][2] > it[2][2])) return 'order';
      if (q.choices[q.ans] !== 'The ' + (q.askLight ? it[2][0] : it[0][0])) return 'wrong ordering answer';
      return q.explain && q.explain.fig ? '' : 'no model after a miss';
    }
    var m = q.masses, want = m[0].kg === m[1].kg ? 'They weigh the same' : 'The ' + (m[0].kg > m[1].kg ? m[0].name : m[1].name);
    if (q.choices[q.ans] !== want) return 'wrong heavier answer';
    if (q.kind === 'heavier-trap' && q.heavy !== q.small) return 'trap should have the small thing heavier';
    return levelAudit(q, false);
  }

  /* ================= WEIGHTS: measure with kilogram weights (level beam = same mass) ================= */
  var LOADS = [['sack of rice', '🍚'], ['box of dates', '🌴'], ['watermelon', '🍉'], ['bag of oranges', '🍊'], ['pumpkin', '🎃'], ['suitcase', '🧳'], ['box of books', '📚'], ['basket of mangoes', '🧺']];
  function split(v, R) { // a random set of 1, 2 and 5 kg weights making v, 2-4 pieces, biggest first
    for (var g = 0; g < 200; g++) { var left = v, out = []; while (left > 0 && out.length < 4) { var ok = [5, 2, 1].filter(function (w) { return w <= left; }), w = R() < 0.6 ? ok[0] : pick(ok, R); out.push(w); left -= w; } if (left === 0 && out.length >= 2 && out.length !== v && Math.abs(out.length - v) > 1) return out.sort(function (a, b) { return b - a; }); }
    return null;
  }
  function fewest(v) { var out = []; [5, 2, 1].forEach(function (w) { while (v >= w) { out.push(w); v -= w; } }); return out; }
  function wList(ws) { var n = {}, ord = []; ws.forEach(function (w) { if (!n[w]) { n[w] = 0; ord.push(w); } n[w]++; }); var p = ord.map(function (w) { return (n[w] === 1 ? 'a ' : ['', '', 'two', 'three', 'four', 'five'][n[w]] + ' ') + w + ' kg weight' + (n[w] === 1 ? '' : 's'); }); return p.length === 1 ? p[0] : p.slice(0, -1).join(', ') + ' and ' + p[p.length - 1]; }
  function weightsMake(lv, R) {
    var q = { fam: 'weights', lv: lv, claim: 'measure-mass', model: modelFor(lv) }, ld = pick(LOADS, R);
    if (lv === 4 && R() < 0.5) { // two ways: the scale says it, which weights balance it?
      var cs = pick([{ max: 20, tick: 2, label: 10 }, { max: 20, tick: 1, label: 5 }, { max: 30, tick: 5, label: 10 }], R), v;
      do { v = ri(1, cs.max / cs.tick - 1, R) * cs.tick; } while (v % cs.label === 0 || v < 4 || v > 20);
      var sums = [v, v + cs.tick, v - cs.tick], tags = ['', 'slip', 'slip'];
      if (cs.tick > 1) { sums[2] = v / cs.tick; tags[2] = 'scale-reading'; } else { sums[2] = v - 1 === v / 2 ? v + 2 : v - 1; tags[2] = 'slip'; }
      if (sums[2] === sums[1] || sums[2] < 1) { sums[2] = v - cs.tick; tags[2] = 'slip'; }
      q.kind = 'weights-twoways'; q.claim = 'twoways'; q.v = v; q.cs = cs; q.ld = ld; q.key = 'wt-' + v + '-' + cs.max + cs.tick;
      q.text = 'The ' + ld[0] + ' is on the scale. Which weights would balance it?';
      q.fig = { node: function () { return box([scaleH(v, cs, ld[1], phone())]); } };
      var opts = sums.map(function (s, i) { var ws = fewest(s); return { t: ws.map(function (w) { return w + ' kg'; }).join(', '), h: ws.map(wtH).join(''), ok: i === 0, tag: tags[i] }; });
      var det = choiceQ(q, opts, R);
      q.explain = { steps: ['Each small mark on this scale is ' + cs.tick + ' kg.', 'The needle points to ' + v + ' kg.', 'Weights that make ' + v + ' kg: ' + fewest(v).join(' + ') + ' = ' + v + '.'], fig: { node: function () { return box([scaleH(v, cs, ld[1], true)]); } } };
      return finish(q, det, {
        'scale-reading': 'Each small mark is worth ' + cs.tick + ' kg, not 1. Count by ' + cs.tick + 's to the needle: ' + v + ' kg.',
        'slip': 'So close! Read the needle again: it points to ' + v + ' kg. The weights must add up to that.',
        'count-error': 'Read the scale first, then add the weights to match it.'
      });
    }
    if (lv === 4) { // not level: heavier or lighter than the weights?
      var ws0 = fewest(ri(4, 12, R)), tot = ws0.reduce(function (s, w) { return s + w; }, 0), down = R() < 0.5;
      q.kind = 'weights-tilt'; q.tot = tot; q.down = down; q.ld = ld; q.key = 'wtl-' + tot + down + ld[0];
      q.text = 'The ' + ld[0] + ' side is ' + (down ? 'lower' : 'higher') + '. The weights add up to ' + tot + ' kg. What could the ' + ld[0] + ' weigh?';
      var pic = function (sm) { return balNode({ name: ld[0], icon: ld[1], kg: down ? tot + 2 : tot - 2 }, null, ws0, sm === true); };
      q.fig = { node: function () { return box([pic]); } };
      var det3 = choiceQ(q, [{ t: 'More than ' + tot + ' kg', ok: down, tag: 'balance-direction' }, { t: 'Less than ' + tot + ' kg', ok: !down, tag: 'balance-direction' }, { t: 'Exactly ' + tot + ' kg', tag: 'balance-direction' }], R, true);
      q.explain = { steps: ['The weights are ' + ws0.join(' + ') + ' = ' + tot + ' kg.', 'The ' + ld[0] + ' side is ' + (down ? 'lower, so it is heavier.' : 'higher, so it is lighter.'), 'So it weighs ' + (down ? 'more' : 'less') + ' than ' + tot + ' kg.'], fig: { node: function () { return box([pic(true)]); } } };
      return finish(q, det3, {
        'balance-direction': 'The heavier side goes down. The ' + ld[0] + ' side is ' + (down ? 'lower, so it weighs more than ' : 'higher, so it weighs less than ') + tot + ' kg. Exactly ' + tot + ' kg would make the beam level.',
        'count-error': 'Look at which side is lower. That side is heavier.'
      });
    }
    var v2, ws;
    do { v2 = lv === 1 ? ri(4, 10, R) : lv === 2 ? ri(6, 15, R) : ri(8, 20, R); ws = split(v2, R); } while (!ws);
    q.kind = 'weights-level'; q.v = v2; q.ws = ws; q.ans = v2; q.places = ['t', 'o']; q.ld = ld; q.key = 'wl-' + ws.join('') + ld[0] + lv;
    q.text = lv === 3 ? 'The ' + ld[0] + ' balances ' + wList(ws) + '. How many kilograms does the ' + ld[0] + ' weigh?' : 'The beam is level. How many kilograms does the ' + ld[0] + ' weigh?';
    var pic2 = function () { return balNode({ name: ld[0], icon: ld[1], kg: v2 }, null, ws); }, how = keyH('Level means the same on both sides. Add the weights: ' + ws.join(' kg + ') + ' kg.');
    if (lv <= 2) q.fig = figOf(q.model, pic2, how, 'Show me how');
    q.explain = { steps: ['The beam is level, so both sides weigh the same.', 'Add the weights: ' + ws.join(' + ') + ' = ' + v2 + '.', 'The ' + ld[0] + ' weighs ' + v2 + ' kg.'], fig: { node: function () { return box([balNode({ name: ld[0], icon: ld[1], kg: v2 }, null, ws, true)]); } } };
    return finish(q, function (x) {
      if (x === ws.length) return 'counts-weights';
      if (Math.abs(x - v2) === 1) return 'slip';
      return 'count-error';
    }, {
      'counts-weights': 'You counted ' + ws.length + ' weights. Add what each one weighs instead: ' + ws.join(' + ') + ' = ' + v2 + ' kg.',
      'slip': 'So close! Add the weights again: ' + ws.join(' + ') + '.',
      'count-error': 'The beam is level, so the ' + ld[0] + ' weighs the same as all the weights together. Add them up.'
    });
  }
  function weightsAudit(q) {
    if (q.kind === 'weights-twoways') { var o = q.opts[q.ans]; if (o.t.split(', ').reduce(function (s, x) { return s + parseInt(x, 10); }, 0) !== q.v) return 'weights do not make ' + q.v; return q.explain.fig ? '' : 'no model after a miss'; }
    if (q.kind === 'weights-tilt') { if (q.choices[q.ans] !== (q.down ? 'More' : 'Less') + ' than ' + q.tot + ' kg') return 'tilt answer'; return q.explain.fig ? '' : 'no model after a miss'; }
    if (q.ws.reduce(function (s, w) { return s + w; }, 0) !== q.ans) return 'weights sum';
    return levelAudit(q, false);
  }

  /* ================= FAIR: measure with the same units; same mass whatever the size ================= */
  var TANKS = ['bucket', 'fish tank', 'water tank', 'paddling pool', 'cooler box'];
  var SAME = [['rice', '🍚', 'feathers', '🪶'], ['sand', '🏖️', 'popcorn', '🍿'], ['stones', '🪨', 'cotton wool', '☁️'], ['dates', '🌴', 'pillows', '🛏️'], ['nails', '🔩', 'sponges', '🧽']];
  function fairMake(lv, R) {
    var q = { fam: 'fair', lv: lv, claim: 'compare', model: modelFor(lv) }, nm = twoNames(R);
    if (lv === 4) {
      var k = ri(2, 5, R), b = ri(2, 5, R), r = R(), a = r < 0.4 ? b * k : r < 0.7 ? b * k + ri(1, 3, R) : b * k - ri(1, Math.min(3, k - 1), R);
      if (a <= b) a = b * k;
      var tk = pick(TANKS, R), same = a === b * k, more = a > b * k ? 0 : 1;
      q.kind = 'fair-convert'; q.a = a; q.b = b; q.k = k; q.key = 'fc-' + a + '-' + b + '-' + k;
      q.text = nm[0] + ' filled a ' + tk + ' with ' + a + ' small cups of water. ' + nm[1] + ' filled another ' + tk + ' with ' + b + ' big jugs. One big jug fills ' + k + ' small cups. Whose ' + tk + ' holds more?';
      var det = choiceQ(q, [{ t: nm[0] + '’s', ok: !same && more === 0, tag: 'unequal-units' }, { t: nm[1] + '’s', ok: !same && more === 1, tag: 'count-error' }, { t: 'They hold the same', ok: same, tag: 'count-error' }], R, true);
      var cnt = []; for (var i = 1; i <= b; i++) cnt.push(i * k);
      q.explain = { steps: ['Change the jugs into cups: ' + b + ' jugs of ' + k + ' cups.', 'Count by ' + k + 's: ' + cnt.join(', ') + '. That is ' + b * k + ' cups.', a + ' cups and ' + b * k + ' cups: ' + (same ? 'the same.' : (more === 0 ? nm[0] : nm[1]) + '’s ' + tk + ' holds more.')], fig: { node: function () { return box([cardsH([{ ico: rep('🥤', Math.min(a, 12)) + (a > 12 ? '…' : ''), t: a + ' cups' }, { ico: rep('🫗', b), t: b + ' jugs = ' + b * k + ' cups' }])]); } } };
      return finish(q, det, {
        'unequal-units': 'A bigger number of small cups is not always more water. Change the jugs to cups first: ' + b + ' jugs are ' + b * k + ' cups.',
        'count-error': 'Count the jugs in cups: ' + b + ' jugs of ' + k + ' cups make ' + b * k + ' cups. Then compare with ' + a + ' cups.'
      });
    }
    var form = pick(['units', 'units', 'same', 'test'], R), pic, steps;
    if (form === 'units') {
      var tk2 = pick(TANKS, R), b2 = ri(2, 4, R), a2 = b2 * ri(2, 4, R);
      q.kind = 'fair-units'; q.key = 'fu-' + a2 + '-' + b2 + tk2;
      q.text = nm[0] + ' filled a ' + tk2 + ' with ' + a2 + ' small cups of water. ' + nm[1] + ' filled the same ' + tk2 + ' with ' + b2 + ' big jugs. ' + nm[0] + ' says: “I measured more water, because ' + a2 + ' is more than ' + b2 + '.” Is that right?';
      choiceQ(q, [{ t: 'Yes: ' + a2 + ' is more than ' + b2, tag: 'unequal-units' }, { t: 'No: ' + nm[1] + ' measured more', tag: 'unequal-units' }, { t: 'No: it is the same ' + tk2 + ', with different units', ok: true }], R, true);
      pic = function () { return cardsH([{ ico: rep('🥤', a2), t: a2 + ' small cups' }, { ico: '🪣', t: 'the same ' + tk2, big: true }, { ico: rep('🫗', b2), t: b2 + ' big jugs' }]); };
      steps = ['Both filled the same ' + tk2 + '.', 'They used different-size units: cups and jugs.', 'So ' + a2 + ' and ' + b2 + ' cannot be compared. It is the same water.'];
    } else if (form === 'same') {
      var s = pick(SAME, R), m = ri(2, 9, R);
      q.kind = 'fair-same'; q.key = 'fs-' + s[0] + m;
      q.text = 'A ' + m + ' kg bag of ' + s[0] + ' and a ' + m + ' kg bag of ' + s[2] + '. The bag of ' + s[2] + ' is much bigger. Which is heavier?';
      choiceQ(q, [{ t: 'The ' + s[0], tag: 'count-error' }, { t: 'The ' + s[2], tag: 'bigger-heavier' }, { t: 'They weigh the same', ok: true }], R, true);
      pic = function () { return cardsH([{ ico: s[1], t: m + ' kg of ' + s[0] }, { ico: s[3] + s[3] + s[3], t: m + ' kg of ' + s[2], big: true }]); };
      steps = ['Both bags weigh ' + m + ' kg.', 'A kilogram is a kilogram, whatever it is made of.', 'They weigh the same, even though one bag is bigger.'];
    } else {
      var water = R() < 0.5;
      q.kind = 'fair-test'; q.key = 'ft-' + water + nm[0];
      q.text = water ? nm[0] + ' and ' + nm[1] + ' want to find out which bottle holds more water. What is a fair way?' : nm[0] + ' and ' + nm[1] + ' want to find out which box is heavier. What is a fair way?';
      choiceQ(q, water ? [{ t: 'Fill both with the same cup and count the cups', ok: true }, { t: 'Use a small cup for one and a big cup for the other', tag: 'unequal-units' }, { t: 'Pick the taller bottle', tag: 'bigger-heavier' }]
        : [{ t: 'Put both boxes on a balance', ok: true }, { t: 'Pick the bigger box', tag: 'bigger-heavier' }, { t: 'Weigh one in small blocks and one in big blocks', tag: 'unequal-units' }], R);
      pic = function () { return water ? cardsH([{ ico: '🍶', t: 'tall bottle', big: true }, { ico: '🫙', t: 'wide bottle', big: true }, { ico: '🥤', t: 'one cup for both' }]) : cardsH([{ ico: '📦', t: 'big box', big: true }, { ico: '🎁', t: 'small box' }, { ico: '⚖️', t: 'a balance', big: true }]); };
      steps = water ? ['To compare, use the same unit for both.', 'Fill each bottle with the same cup and count.', 'More cups means the bottle holds more.'] : ['Size does not tell us the mass.', 'A balance compares them directly.', 'The lower side is the heavier box.'];
    }
    var det2 = function (i) { return q.opts[i] && !q.opts[i].ok ? q.opts[i].tag : null; };
    if (lv <= 2) q.fig = figOf(q.model, null, pic, 'Show me a picture');
    q.explain = { steps: steps, fig: figOf('none', pic) };
    return finish(q, det2, {
      'unequal-units': 'To compare fairly, measure with the same units. A cup and a jug are different sizes, so their numbers cannot be compared.',
      'bigger-heavier': 'Bigger is not always heavier, and taller does not always hold more. Measure to find out.',
      'count-error': 'Read the numbers again: both bags are the same number of kilograms.'
    });
  }
  function fairAudit(q) {
    var right = q.choices[q.ans];
    if (q.kind === 'fair-convert') { var want = q.a === q.b * q.k ? 'They hold the same' : null; if (want && right !== want) return 'convert same'; if (!want && right === 'They hold the same') return 'convert not same'; if (!want && (q.a > q.b * q.k) !== (q.ans === 0)) return 'convert who'; return q.explain.fig ? '' : 'no model after a miss'; }
    if (q.kind === 'fair-units' && !/^No: it is the same/.test(right)) return 'units answer';
    if (q.kind === 'fair-same' && right !== 'They weigh the same') return 'same answer';
    if (q.kind === 'fair-test' && !/same cup|balance/.test(right)) return 'test answer';
    return levelAudit(q, false);
  }

  /* ================= READING SCALES AND JUGS (the picture is the question) ================= */
  // a misread scale (as in the lesson): every small mark counted as 1, or the numbered marks read as 1 each
  function detectScale(v, tick, label) {
    var lo = Math.floor(v / label) * label, marks = [];
    if (tick > 1) marks.push(v / tick, lo + (v - lo) / tick);
    if (label !== tick) marks.push(v / label, v * label / tick);
    return function (x) {
      if (x !== v && Math.abs(x - v) !== tick && marks.indexOf(x) >= 0) return 'scale-reading';
      if (Math.abs(x - v) === tick || (tick > 1 && Math.abs(x - v) === 1)) return 'slip';
      return 'count-error';
    };
  }
  var KG_ITEMS = [['watermelon', '🍉'], ['backpack', '🎒'], ['suitcase', '🧳'], ['dog', '🐕'], ['pumpkin', '🎃'], ['sack of rice', '🍚'], ['box of dates', '🌴'], ['basket', '🧺'], ['bag of oranges', '🍊']];
  var HEAVY_ITEMS = [['sheep', '🐑'], ['goat', '🐐'], ['box of books', '📚'], ['sack of flour', '🌾']];
  var G_ITEMS = [['apple', '🍎'], ['bunch of grapes', '🍇'], ['loaf of bread', '🍞'], ['block of cheese', '🧀'], ['bag of carrots', '🥕']];
  var CONF = {
    scale1: [null, [{ max: 10, tick: 1, label: 2 }, { max: 10, tick: 1, label: 5 }], [{ max: 20, tick: 1, label: 5 }, { max: 10, tick: 1, label: 2 }], [{ max: 20, tick: 1, label: 5 }, { max: 20, tick: 1, label: 10 }], [{ max: 20, tick: 1, label: 10 }, { max: 30, tick: 1, label: 10 }]],
    scale2: [null, [{ max: 20, tick: 2, label: 10 }, { max: 40, tick: 2, label: 10 }], [{ max: 20, tick: 2, label: 10 }, { max: 50, tick: 5, label: 10 }], [{ max: 20, tick: 2, label: 10 }, { max: 50, tick: 5, label: 10 }, { max: 100, tick: 10, label: 50 }, { max: 40, tick: 2, label: 10 }], [{ max: 50, tick: 5, label: 25 }, { max: 100, tick: 10, label: 50 }, { max: 1000, tick: 100, label: 500, g: true }, { max: 100, tick: 5, label: 50 }]],
    jug: [null, [{ max: 5, tick: 1, label: 1 }, { max: 10, tick: 1, label: 2 }, { max: 8, tick: 1, label: 2 }, { max: 10, tick: 1, label: 1 }], [{ max: 10, tick: 1, label: 2 }, { max: 10, tick: 1, label: 5 }, { max: 8, tick: 1, label: 2 }, { max: 12, tick: 1, label: 4 }], [{ max: 10, tick: 1, label: 2 }, { max: 20, tick: 2, label: 10 }, { max: 10, tick: 1, label: 5 }], [{ max: 20, tick: 2, label: 10 }, { max: 50, tick: 5, label: 10 }, { max: 20, tick: 2, label: 4 }]]
  };
  var JUG_CTX = ['water for a desert camping trip', 'lemonade for the class party', 'water for the school garden', 'water to fill the fish tank', 'juice for a picnic in Wadi Hanifa'];
  function unitW(c, jug) { return jug ? 'L' : c.g ? 'g' : 'kg'; }
  function keyText(c, jug) {
    var u = unitW(c, jug), n = c.label / c.tick;
    if (c.tick === c.label) return 'Each mark is ' + c.tick + ' ' + u + '.';
    if (c.tick === 1) return 'Each small mark is 1 ' + u + '. Count on from the last number.';
    return 'From 0 to ' + c.label + ' there are ' + n + ' small steps, so each small mark is ' + c.tick + ' ' + u + '.';
  }
  function readMake(fam, lv, R) {
    var jug = fam === 'jug', c = pick(CONF[fam][lv], R), u = unitW(c, jug), v, n = c.max / c.tick;
    for (var g = 0; g < 50; g++) { v = ri(1, n - 1, R) * c.tick; if (lv === 1 || v % c.label !== 0) break; }
    var it = jug ? null : pick(c.g ? G_ITEMS : c.max >= 100 ? HEAVY_ITEMS : KG_ITEMS, R);
    var q = { fam: fam, lv: lv, claim: jug ? 'read-volume' : 'read-mass', model: modelFor(lv), kind: fam + '-read', c: c, v: v, ans: v, places: v >= 100 ? ['h', 't', 'o'] : ['t', 'o'], key: fam + '-' + v + '-' + c.max + '-' + c.tick + '-' + c.label + '-' + lv + (it ? it[0] : '') };
    var omar = !jug && lv === 4 && c.tick > 1 && !c.g && R() < 0.35 && v / c.tick !== v - c.tick && v / c.tick !== v + c.tick, nm = pick(NAMES, R);
    if (jug) q.text = lv === 4 ? 'This jug holds ' + pick(JUG_CTX, R) + '. How many litres are in it?' : 'How many litres of water are in the jug?';
    else q.text = omar ? nm + ' says the ' + it[0] + ' weighs ' + v / c.tick + ' kg. What does the scale really say?' : (lv === 4 ? 'At the market, the ' + it[0] + ' is on the scale. ' : '') + 'How many ' + (c.g ? 'grams' : 'kilograms') + ' does the ' + it[0] + ' weigh?';
    if (omar) q.kind = 'scale2-mistake';
    var pic = function () { return jug ? jugH(v, c) : scaleH(v, c, it[1]); }, small = function () { return jug ? jugH(v, c, true) : scaleH(v, c, it[1], true); };
    q.fig = figOf(q.model, pic, keyH(keyText(c, jug)), 'What is each mark worth?');
    var lo = Math.floor(v / c.label) * c.label, run = []; for (var x = lo + c.tick; x <= v; x += c.tick) run.push(x);
    q.explain = { steps: [keyText(c, jug), lo === v ? 'The ' + (jug ? 'water' : 'needle') + ' is right on ' + v + '.' : 'From ' + lo + ', count on by ' + c.tick + 's: ' + run.join(', ') + '.', 'It shows ' + v + ' ' + u + '.'], fig: figOf('none', small) };
    var det = detectScale(v, c.tick, c.label);
    return finish(q, det, {
      'scale-reading': c.tick > 1 ? 'Each small mark is worth ' + c.tick + ' ' + u + ', not 1. Count by ' + c.tick + 's to the ' + (jug ? 'top of the water.' : 'needle.') : 'Only some marks have numbers. Each small mark is 1 ' + u + ', so count on by 1s from the last number.',
      'slip': 'So close! Count the marks after ' + lo + ' again, ' + c.tick + ' ' + u + ' each.',
      'count-error': 'First find what each small mark is worth. Then count on from the number just below the ' + (jug ? 'water.' : 'needle.')
    });
  }
  function readAudit(q) {
    var c = q.c; if (q.ans !== q.v || q.v % c.tick !== 0 || q.v <= 0 || q.v >= c.max) return 'reading out of range';
    if (q.lv >= 2 && q.v % c.label === 0) return 'needle on a numbered mark above level 1';
    if (q.fam === 'scale2' && c.tick === 1) return 'scale2 needs marks worth more than 1';
    if (q.fam === 'scale1' && c.tick !== 1) return 'scale1 needs marks of 1';
    if (q.kind !== 'scale2-mistake' && /says the/.test(q.text)) return 'mistake text on a plain question';
    return levelAudit(q, true);
  }

  /* ================= UNITS: kilograms, grams or litres; sensible estimates ================= */
  var THINGS_U = [
    ['a watermelon', 'kg', 5], ['a school backpack', 'kg', 3], ['a cat', 'kg', 4], ['a big bag of rice', 'kg', 10], ['a bicycle', 'kg', 12], ['a camel', 'kg', 500], ['a baby', 'kg', 4], ['a pumpkin', 'kg', 6],
    ['a paper clip', 'g', 1], ['a pencil', 'g', 5], ['a strawberry', 'g', 20], ['a letter', 'g', 20], ['a coin', 'g', 5], ['an egg', 'g', 60], ['a feather', 'g', 1],
    ['the water in a bathtub', 'L', 150], ['the juice in a big jug', 'L', 2], ['the water in a bucket', 'L', 10], ['the fuel in a car', 'L', 50], ['the water in a big bottle', 'L', 1], ['the water in a kettle', 'L', 2]];
  var UW = { kg: 'kilograms', g: 'grams', L: 'litres' };
  var HOLDS = [[1, 'A big water bottle', ['A teaspoon', 'A swimming pool']], [10, 'A bucket', ['A cup', 'A bathtub']], [150, 'A bathtub', ['A bucket', 'A drinking glass']], [2, 'A big jug', ['A teaspoon', 'A water tank']]];
  function benchH() { return cardsH([{ ico: '📎', t: '1 g: a paper clip' }, { ico: '🍬', t: '1 kg: a bag of sugar' }, { ico: '💧', t: '1 L: a big bottle' }]); }
  function fmt(n) { return n >= 1000 ? Math.floor(n / 1000) + ',' + String(n % 1000 + 1000).slice(1) : String(n); }
  function unitsMake(lv, R) {
    var q = { fam: 'units', lv: lv, claim: 'unit-sense', model: modelFor(lv) }, t = pick(THINGS_U, R), mass = t[1] !== 'L', steps, det;
    var tips = {
      'unit-sense': t[1] === 'g' ? 'Light things like ' + t[0] + ' are measured in grams. A paper clip is about 1 gram.' : t[1] === 'kg' ? 'Heavier things like ' + t[0] + ' are measured in kilograms. A bag of sugar is about 1 kilogram.' : 'Liquids are measured in litres. A big water bottle holds about 1 litre.',
      'count-error': 'Think of things you know: a paper clip is about 1 g, a bag of sugar about 1 kg, a big bottle about 1 L.'
    };
    if (lv === 4) {
      if (R() < 0.5) {
        var h = pick(HOLDS, R);
        q.kind = 'units-holds'; q.amt = h[0]; q.key = 'uh-' + h[0];
        q.text = 'Which holds about ' + h[0] + (h[0] === 1 ? ' litre?' : ' litres?');
        det = choiceQ(q, [{ t: h[1], ok: true }, { t: h[2][0], tag: 'unit-sense' }, { t: h[2][1], tag: 'unit-sense' }], R);
        steps = ['A big water bottle holds about 1 litre.', 'Picture ' + h[0] + (h[0] === 1 ? ' bottle.' : ' of those bottles.'), h[1] + ' holds about that much.'];
        tips['unit-sense'] = 'Picture big water bottles: each holds about 1 litre. ' + h[1] + ' holds about ' + h[0] + ' of them.';
      } else {
        var wrong = t[1] === 'g' ? 'kg' : t[1] === 'kg' ? 'g' : 'kg', nm = pick(NAMES, R);
        q.kind = 'units-fix'; q.t = t; q.key = 'uf-' + t[0];
        q.text = nm + ' says ' + t[0] + (mass ? ' weighs about ' : ' is about ') + t[2] + ' ' + UW[wrong] + '. What is more sensible?';
        var others = ['kg', 'g', 'L'].filter(function (u) { return u !== t[1] && u !== wrong; });
        det = choiceQ(q, [{ t: 'About ' + t[2] + ' ' + UW[t[1]], ok: true }, { t: 'About ' + t[2] + ' ' + UW[others[0]], tag: 'unit-sense' }, { t: nm + ' is right', tag: 'unit-sense' }], R, true);
        steps = [cap(t[0]) + (mass ? ' is ' + (t[1] === 'g' ? 'light.' : 'heavy.') : ' is a liquid.'), (mass ? 'We measure it in ' : 'We measure it in ') + UW[t[1]] + '.', 'About ' + t[2] + ' ' + UW[t[1]] + ' makes sense.'];
      }
    } else if (lv === 3 && R() < 0.5 || lv <= 2 && R() < 0.35) {
      var e = t[2], alt = [e * 10, e >= 10 && e % 10 === 0 ? e / 10 : e * 100];
      q.kind = 'units-estimate'; q.t = t; q.key = 'ue-' + t[0];
      q.text = mass ? 'About how heavy is ' + t[0] + '?' : 'About how much is ' + t[0] + '?';
      det = choiceQ(q, [{ t: 'About ' + fmt(e) + ' ' + t[1], ok: true }, { t: 'About ' + fmt(alt[0]) + ' ' + t[1], tag: 'unit-sense' }, { t: 'About ' + fmt(alt[1]) + ' ' + t[1], tag: 'unit-sense' }], R);
      steps = ['Compare with something you know.', t[1] === 'g' ? 'A paper clip is about 1 g.' : t[1] === 'kg' ? 'A bag of sugar is about 1 kg.' : 'A big bottle holds about 1 L.', cap(t[0]) + ' is about ' + fmt(e) + ' ' + t[1] + '.'];
      tips['unit-sense'] = (t[1] === 'g' ? 'A paper clip is about 1 gram.' : t[1] === 'kg' ? 'A bag of sugar is about 1 kilogram.' : 'A big bottle holds about 1 litre.') + ' ' + cap(t[0]) + ' is about ' + fmt(e) + ' ' + UW[t[1]] + '.';
    } else {
      q.kind = 'units-unit'; q.t = t; q.key = 'uu-' + t[0];
      q.text = mass ? 'Which unit would you use to measure how heavy ' + t[0] + ' is?' : 'Which unit would you use to measure ' + t[0] + '?';
      det = choiceQ(q, ['kg', 'g', 'L'].map(function (u) { return { t: cap(UW[u]) + ' (' + u + ')', ok: u === t[1], tag: 'unit-sense' }; }), R, true);
      steps = [mass ? 'We are measuring how heavy it is: grams or kilograms.' : 'It is a liquid, so we use litres.', mass ? (t[1] === 'g' ? 'It is light, like a paper clip: grams.' : 'It is heavy, like a bag of sugar or more: kilograms.') : 'A big bottle holds about 1 litre.', 'The unit is ' + UW[t[1]] + '.'];
    }
    if (lv <= 2) q.fig = figOf(q.model, null, benchH, 'Show me things I know');
    q.explain = { steps: steps, fig: figOf('none', benchH) };
    return finish(q, det, tips);
  }
  function unitsAudit(q) {
    var right = q.choices[q.ans];
    if (q.kind === 'units-unit' && right !== cap(UW[q.t[1]]) + ' (' + q.t[1] + ')') return 'unit answer';
    if (q.kind === 'units-estimate' && right !== 'About ' + fmt(q.t[2]) + ' ' + q.t[1]) return 'estimate answer';
    if (q.kind === 'units-fix') { if (right !== 'About ' + q.t[2] + ' ' + UW[q.t[1]]) return 'fix answer'; return q.explain.fig ? '' : 'no model after a miss'; }
    if (q.kind === 'units-holds') { var h = HOLDS.filter(function (x) { return x[0] === q.amt; })[0]; if (right !== h[1]) return 'holds answer'; return q.explain.fig ? '' : 'no model after a miss'; }
    return levelAudit(q, false);
  }

  /* ================= STORIES: add and subtract masses and volumes ================= */
  var ADD = [
    function (a, b) { return ['A camel carries ' + a + ' kg of dates and ' + b + ' kg of water. How many kilograms is that altogether?', 'kg', 'dates', 'water']; },
    function (a, b) { return ['A family takes ' + a + ' L of water on a desert camping trip, then buys ' + b + ' L more. How many litres do they have now?', 'L', 'packed', 'bought']; },
    function (a, b) { return ['A shop in Riyadh sells ' + a + ' kg of oranges in the morning and ' + b + ' kg in the afternoon. How many kilograms is that in all?', 'kg', 'morning', 'afternoon']; },
    function (a, b) { return ['The AISR garden uses ' + a + ' L of water on Sunday and ' + b + ' L on Monday. How many litres is that altogether?', 'L', 'Sunday', 'Monday']; },
    function (a, b) { return ['A puppy weighs ' + a + ' kg. A year later it has gained ' + b + ' kg. How heavy is it now?', 'kg', 'before', 'gained']; }];
  var SUB = [
    function (a, b) { return ['A shop in Riyadh has ' + a + ' kg of dates. It sells ' + b + ' kg. How many kilograms are left?', 'kg', 'sold']; },
    function (a, b) { return ['A water tank at a school in Nairobi holds ' + a + ' L. The class uses ' + b + ' L. How many litres are left?', 'L', 'used']; },
    function (a, b) { return ['A sack holds ' + a + ' kg of rice. The cook takes out ' + b + ' kg. How many kilograms are still in the sack?', 'kg', 'taken']; },
    function (a, b) { return ['A paddling pool holds ' + a + ' L of water. ' + b + ' L splash out. How many litres are left?', 'L', 'splashed']; }];
  var CMP = [
    function (a, b) { return ['A goat weighs ' + a + ' kg. A lamb weighs ' + b + ' kg. How many kilograms heavier is the goat?', 'kg', 'goat', 'lamb']; },
    function (a, b) { return ['A big tank holds ' + a + ' L. A small tank holds ' + b + ' L. How many more litres does the big tank hold?', 'L', 'big', 'small']; },
    function (a, b) { return ['Omar’s suitcase weighs ' + a + ' kg and Mei’s weighs ' + b + ' kg. How much heavier is Omar’s suitcase?', 'kg', 'Omar', 'Mei']; }];
  function barH(parts, whole, unknown) {
    var segs = parts.map(function (p, i) { var col = ['#CFE3F7', '#FCE3C6', '#DCEFD9'][i % 3]; return '<div style="flex:' + Math.max(1, p.v) + ' 1 0;background:' + col + ';border:2px solid #1D4E80;border-radius:6px;padding:6px 2px;font-weight:900;font-size:17px">' + (unknown === i ? '?' : p.t) + '</div>'; }).join('');
    return '<div style="max-width:420px;margin:4px auto"><div style="display:flex;gap:2px">' + segs + '</div><div style="border-top:3px solid #1D4E80;margin-top:6px;padding-top:2px;font-weight:900;font-size:17px">' + (unknown === 'whole' ? '?' : whole) + '</div></div>';
  }
  function storyMake(lv, R) {
    var q = { fam: 'story', lv: lv, claim: 'apply', model: modelFor(lv), places: ['t', 'o'] }, a, b, s, u, other, bar;
    var regroupOK = lv >= 3;
    if (lv === 4 && R() < 0.5) { // two steps
      var tot, x, y; do { tot = ri(6, 9, R) * 10; x = ri(11, 35, R); y = ri(11, 30, R); } while (tot - x - y < 5);
      var ctx = R() < 0.5 ? ['A water tank holds ' + tot + ' L. The school uses ' + x + ' L in the morning and ' + y + ' L in the afternoon. How many litres are left?', 'L'] : ['A truck carries ' + tot + ' kg of watermelons. It drops off ' + x + ' kg at one shop and ' + y + ' kg at another. How many kilograms are left?', 'kg'];
      q.kind = 'story-twostep'; q.op = '2'; q.a = tot; q.b = x; q.c = y; q.ans = tot - x - y; q.text = ctx[0]; q.key = 'st2-' + tot + x + y;
      q.explain = { steps: ['First take away ' + x + ': ' + tot + ' − ' + x + ' = ' + (tot - x) + '.', 'Then take away ' + y + ': ' + (tot - x) + ' − ' + y + ' = ' + q.ans + '.', q.ans + ' ' + ctx[1] + ' are left.'], fig: { node: function () { return box([barH([{ v: x, t: x }, { v: y, t: y }, { v: q.ans, t: '?' }], tot + ' ' + ctx[1])]); } } };
      return finish(q, function (v) { if (v === tot - x || v === tot - y) return 'one-step'; if (v === x + y || v === tot - x + y) return 'op-confusion'; if (Math.abs(v - q.ans) === 1 || Math.abs(v - q.ans) === 10) return 'slip'; return 'count-error'; }, {
        'one-step': 'Good start! Two amounts are taken away, so take away the second one as well.',
        'op-confusion': 'Read the story again. Both amounts are used up, so take both away from ' + tot + '.',
        'slip': 'So close! Check each subtraction again.',
        'count-error': 'Take away ' + x + ', then take away ' + y + '. A bar model can help.'
      });
    }
    var kind = lv === 4 ? 'cmp' : R() < 0.5 ? 'add' : 'sub';
    for (var g = 0; g < 100; g++) {
      if (kind === 'add') { a = ri(11, lv === 1 ? 35 : 60, R); b = ri(10, lv === 1 ? 25 : 39, R); if (a + b > 99 || (!regroupOK && a % 10 + b % 10 >= 10)) continue; }
      else { a = ri(lv === 1 ? 30 : 40, 99, R); b = ri(10, a - 5, R); if (!regroupOK && a % 10 < b % 10) continue; if (a - b < 3) continue; }
      break;
    }
    if (kind === 'add') { s = pick(ADD, R)(a, b); q.ans = a + b; other = Math.abs(a - b); bar = [[{ v: a, t: a + ' ' + s[1] }, { v: b, t: b + ' ' + s[1] }], '?', 'whole']; }
    else if (kind === 'sub') { s = pick(SUB, R)(a, b); q.ans = a - b; other = a + b; bar = [[{ v: b, t: b + ' ' + s[2] }, { v: a - b, t: '?' }], a + ' ' + s[1], 1]; }
    else { s = pick(CMP, R)(a, b); q.ans = a - b; other = a + b; bar = [[{ v: b, t: b + ' ' + s[1] }, { v: a - b, t: '?' }], a + ' ' + s[1], 1]; }
    u = s[1];
    q.kind = 'story-' + kind; q.op = kind === 'add' ? '+' : '-'; q.a = a; q.b = b; q.text = s[0]; q.key = 'st-' + kind + a + '-' + b + s[0].slice(0, 6);
    var model = function () { return barH(bar[0], bar[1], bar[2]); };
    if (lv <= 2) q.fig = figOf(q.model, null, model, 'Show me a bar model');
    q.explain = { steps: [kind === 'add' ? 'Both amounts join together, so add.' : kind === 'sub' ? 'Some is taken away, so subtract.' : 'Find the difference, so subtract.', kind === 'add' ? a + ' + ' + b + ' = ' + q.ans + '.' : a + ' − ' + b + ' = ' + q.ans + '.', 'The answer is ' + q.ans + ' ' + u + '.'], fig: figOf('none', model) };
    return finish(q, function (v) { if (v === other) return 'op-confusion'; if (Math.abs(v - q.ans) === 1 || Math.abs(v - q.ans) === 10) return 'slip'; return 'count-error'; }, {
      'op-confusion': kind === 'add' ? 'Read the story again. The amounts join together, so the total gets bigger: add.' : kind === 'sub' ? 'Read the story again. Some is taken away, so the amount gets smaller: subtract.' : '“How much heavier” or “how many more” means find the difference: subtract.',
      'slip': 'So close! Check the tens and the ones again.',
      'count-error': kind === 'add' ? 'Add the tens, then the ones: ' + a + ' + ' + b + '.' : 'Subtract: ' + a + ' − ' + b + '. Count up from ' + b + ' to ' + a + ' if it helps.'
    });
  }
  function storyAudit(q) {
    var want = q.op === '2' ? q.a - q.b - q.c : q.op === '+' ? q.a + q.b : q.a - q.b;
    if (want !== q.ans || q.ans <= 0 || q.ans > 99) return 'story answer ' + q.ans;
    if (q.lv === 4) return q.explain.fig ? '' : 'no model after a miss';
    return levelAudit(q, false);
  }

  /* ================= WHITEBOARDS ================= */
  function T(x, y, s, cls, style) { var o = { t: 'text', x: x, y: y, 'text-anchor': 'middle', cls: cls || 'lab', txt: String(s) }; if (style) o.style = style; return o; }
  function L(x1, y1, x2, y2, cls) { var o = { t: 'line', x1: Math.round(x1 * 10) / 10, y1: Math.round(y1 * 10) / 10, x2: Math.round(x2 * 10) / 10, y2: Math.round(y2 * 10) / 10 }; if (cls) o.cls = cls; return o; }
  function title(s) { return T(300, 40, s, s.length <= 18 ? 'big' : 'lab'); }
  function final(s, y) { var bg = s.length <= 20; return T(300, bg && y > 320 ? 320 : y || 320, s, bg ? 'big good' : 'lab good'); }
  // a ring round one pan and the name under it (a circle round the pan alone would cut through the name)
  function panRing(x, y, name) { var w = Math.max(150, (String(name).length <= 12 ? 14 : 11) * String(name).length + 30); return { t: 'rect', x: Math.round(x - w / 2), y: y + 36, width: Math.round(w), height: 78, rx: 16, cls: 'ring' }; }
  function cross(x, y, w) { return [L(x - w, y - 12, x + w, y + 4, 'cross')]; }
  // a balance: tilt -1 left side down, 0 level, 1 right side down; labels under the pans
  function balInk(lt, rt, tilt) {
    var dy = 26 * tilt, ly = 120 - dy, ry = 120 + dy, ink = [L(300, 120, 300, 286), L(230, 286, 370, 286), L(160, ly, 440, ry)];
    [[160, ly, lt], [440, ry, rt]].forEach(function (p) {
      var x = p[0], y = p[1];
      ink.push(L(x, y, x - 55, y + 52), L(x, y, x + 55, y + 52), { t: 'path', d: 'M' + (x - 70) + ' ' + (y + 52) + ' L' + (x + 70) + ' ' + (y + 52) + ' L' + (x + 50) + ' ' + (y + 68) + ' L' + (x - 50) + ' ' + (y + 68) + ' Z' });
      ink.push(T(x, y + 98, p[2], p[2].length <= 12 ? 'lab' : 'small'));
    });
    return { ink: ink, ly: ly, ry: ry, names: [lt, rt] };
  }
  var boards = {
    heavier: function (q, R) {
      if (q.kind === 'heavier-order') {
        var th, a, b, c; do { th = shuffle(THINGS, R); a = th[0]; b = th[1]; c = th[2]; } while (!(a[2] > b[2] * 1.5 && b[2] > c[2] * 1.5) || a[0] === q.items[0][0]);
        return { title: 'Two balances', steps: [
          { say: 'On one balance, the ' + a[0] + ' goes down and the ' + b[0] + ' goes up. So the ' + a[0] + ' is heavier.', ink: [T(300, 60, a[0] + ' is heavier than ' + b[0], 'lab')] },
          { say: 'On another, the ' + b[0] + ' goes down and the ' + c[0] + ' goes up. So the ' + b[0] + ' is heavier than the ' + c[0] + '.', ink: [T(300, 110, b[0] + ' is heavier than ' + c[0], 'lab')] },
          { say: 'Put them in order, heaviest first.', ink: [T(300, 168, 'heaviest: ' + a[0], 'small'), T(300, 204, b[0], 'small'), T(300, 240, 'lightest: ' + c[0], 'small')] }, // one per line: long names never run into each other
          { say: 'The ' + a[0] + ' is the heaviest and the ' + c[0] + ' is the lightest.', ink: [{ t: 'rect', x: Math.round(300 - (11 * ('heaviest: ' + a[0]).length + 30) / 2), y: 144, width: 11 * ('heaviest: ' + a[0]).length + 30, height: 34, rx: 12, cls: 'ring' }, final('heaviest: ' + a[0], 300)] }] };
      }
      var big, small; do { big = pick(BIG_LIGHT, R); small = pick(SMALL_HEAVY, R); } while (big[0] === q.big || small[0] === q.small);
      var name = pick(NAMES, R), B = balInk(big[0], small[0], 1);
      return { title: 'Bigger or heavier?', steps: [
        { say: 'A ' + big[0] + ' and a ' + small[0] + ' are on a balance. Which is heavier?', ink: B.ink },
        { say: name + ' says the ' + big[0] + ', because it is bigger. Let’s check.', ink: [T(300, 36, name + ': the ' + big[0] + '?', 'small red')] },
        { say: 'The ' + small[0] + ' side goes down. The lower side is heavier, like a seesaw.', ink: [panRing(440, B.ry, B.names[1]), T(530, B.ry + 20, '↓', 'lab good')] },
        { say: 'So the ' + small[0] + ' is heavier, even though it is smaller. Bigger is not always heavier.', ink: cross(300, 36, 130).concat([final('the ' + small[0] + ' is heavier', 330)]) }] };
    },
    weights: function (q, R) {
      if (q.kind === 'weights-twoways') {
        var cs = q.cs, v; do { v = ri(1, cs.max / cs.tick - 1, R) * cs.tick; } while (v === q.v || v % cs.label === 0 || v > 20);
        var S = scaleInk(v, cs), ws = fewest(v);
        return { title: 'Read it, then balance it', steps: [
          { say: 'The scale has marks worth ' + cs.tick + ' kg. What does it say?', ink: S.dial },
          { say: keyText(cs, false), ink: S.key },
          { say: 'Count on to the needle: ' + S.run.join(', ') + '.', ink: S.count },
          { say: 'It says ' + v + ' kg. Weights that balance it: ' + ws.join(' kg, ') + ' kg.', ink: [final(ws.join('+') + ' = ' + v + ' kg', 330)] }] };
      }
      if (q.kind === 'weights-tilt') {
        var ld = pick(LOADS, R), tot = ri(4, 12, R), B = balInk(ld[0], tot + ' kg', -1);
        return { title: 'Heavier or lighter?', steps: [
          { say: 'A ' + ld[0] + ' and ' + tot + ' kg of weights. The ' + ld[0] + ' side is lower.', ink: B.ink },
          { say: 'The lower side is heavier.', ink: [panRing(160, B.ly, B.names[0])] },
          { say: 'If it weighed exactly ' + tot + ' kg, the beam would be level. It is not.', ink: [T(300, 36, 'exactly ' + tot + ' kg? No', 'small red')] },
          { say: 'So the ' + ld[0] + ' weighs more than ' + tot + ' kg.', ink: [final('more than ' + tot + ' kg', 330)] }] };
      }
      var ld2, v2, w2; do { ld2 = pick(LOADS, R); v2 = ri(5, 17, R); w2 = split(v2, R); } while (!w2 || v2 === q.v);
      var B2 = balInk(ld2[0], w2.join(' + ') + ' kg', 0), nm = pick(NAMES, R);
      return { title: 'Balance with weights', steps: [
        { say: 'The ' + ld2[0] + ' balances ' + wList(w2) + '.', ink: B2.ink },
        { say: 'The beam is level, so both sides weigh the same.', ink: [T(300, 60, 'level = the same', 'lab good')] },
        { say: nm + ' counts ' + w2.length + ' weights and says ' + w2.length + ' kg. That counts the weights, not what they weigh.', ink: [T(130, 330, nm + ': ' + w2.length + ' kg?', 'small red')].concat(cross(130, 330, 70)) },
        { say: 'Add what they weigh: ' + w2.join(' + ') + ' = ' + v2 + '.', ink: [T(300, 100, w2.join(' + ') + ' = ' + v2, 'lab')] },
        { say: 'The ' + ld2[0] + ' weighs ' + v2 + ' kg.', ink: [T(470, 318, v2 + ' kg', 'big good')] }] };
    },
    fair: function (q, R) {
      if (q.kind === 'fair-same') {
        var s; do { s = pick(SAME, R); } while (q.text.indexOf(s[0]) >= 0);
        var m = ri(2, 9, R), B = balInk(m + ' kg ' + s[0], m + ' kg ' + s[2], 0);
        return { title: 'Same mass, different size', steps: [
          { say: 'A ' + m + ' kg bag of ' + s[0] + ' and a big ' + m + ' kg bag of ' + s[2] + '. Which is heavier?', ink: B.ink },
          { say: 'Put them on a balance. The beam is level.', ink: [T(300, 60, 'level', 'lab good')] },
          { say: 'A kilogram is a kilogram, whatever it is made of. They weigh the same.', ink: [final('they weigh the same', 330)] }] };
      }
      var k = ri(2, 4, R), b = ri(2, 3, R), a = b * k, nm = twoNames(R), ink1 = [], ink2 = [], groups = [], x0 = 300 - (a * 30) / 2;
      if (q.kind === 'fair-convert' && a === q.a && b === q.b) { b = b === 2 ? 3 : 2; a = b * k; x0 = 300 - (a * 30) / 2; }
      for (var i = 0; i < a; i++) ink1.push({ t: 'rect', x: Math.round(x0 + i * 30 + 4), y: 80, width: 22, height: 34 });
      for (var j = 0; j < b; j++) ink2.push({ t: 'rect', x: Math.round(300 - b * 45 + j * 90 + 10), y: 178, width: 70, height: 60 }); // (jugs and their caption a little higher, clear of the answer at the bottom)
      for (var gI = 0; gI < b; gI++) groups.push({ t: 'rect', x: Math.round(x0 + gI * k * 30), y: 74, width: k * 30, height: 46, cls: 'ring' });
      return { title: 'Cups and jugs', steps: [
        { say: nm[0] + ' fills a tank with ' + a + ' small cups. ' + nm[1] + ' fills the same tank with ' + b + ' big jugs.', ink: ink1.concat(ink2, [T(300, 150, a + ' cups', 'lab'), T(300, 268, b + ' jugs', 'lab')]) },
        { say: nm[0] + ' says ' + a + ' is more than ' + b + ', so that is more water. Is it?', ink: [T(300, 40, a + ' > ' + b + ', so more water?', 'lab red')] },
        { say: 'One big jug fills ' + k + ' small cups. Group the cups in ' + k + 's.', ink: groups },
        { say: 'There are ' + b + ' groups: the same as ' + b + ' jugs. It is the same water, measured with different units.', ink: cross(300, 40, 150).concat([final('same water', 330)]) }] };
    },
    units: function (q, R) {
      var t; do { t = pick(THINGS_U, R); } while (q.t && t[0] === q.t[0]);
      var nm = pick(NAMES, R), wrong = t[1] === 'g' ? 'kg' : t[1] === 'kg' ? 'g' : 'kg';
      return { title: 'Which unit?', steps: [
        { say: 'Things to compare with: a paper clip is about 1 gram, a bag of sugar about 1 kilogram, a big bottle about 1 litre.', ink: [T(150, 80, '1 g', 'big'), T(300, 80, '1 kg', 'big'), T(450, 80, '1 L', 'big'), T(150, 120, 'paper clip', 'small'), T(300, 120, 'bag of sugar', 'small'), T(450, 120, 'big bottle', 'small')] },
        { say: 'How much is ' + t[0] + '?', ink: [T(300, 190, t[0], 'lab')] },
        { say: nm + ' says about ' + t[2] + ' ' + UW[wrong] + '. Does that make sense?', ink: [T(300, 240, nm + ': ' + t[2] + ' ' + wrong + '?', 'small red')] },
        { say: t[1] === 'L' ? 'It is a liquid, so we use litres.' : t[1] === 'g' ? 'It is light, like a few paper clips: grams.' : 'It is much heavier than a paper clip: kilograms.', ink: cross(300, 240, 90).concat([{ t: 'circle', cx: t[1] === 'g' ? 150 : t[1] === 'kg' ? 300 : 450, cy: 92, r: 56, cls: 'ring' }]) },
        { say: cap(t[0]) + ' is about ' + t[2] + ' ' + UW[t[1]] + '.', ink: [final('about ' + fmt(t[2]) + ' ' + t[1], 312)] }] };
    },
    story: function (q, R) {
      var a, b, op = q.op === '+' ? '+' : '-', s;
      do { a = ri(40, 90, R); b = ri(12, 35, R); } while (a === q.a || (op === '+' && a + b > 99));
      var ans = op === '+' ? a + b : a - b, u = R() < 0.5 ? 'kg' : 'L';
      s = op === '+' ? (u === 'kg' ? 'A camel carries ' + a + ' kg, then ' + b + ' kg more.' : 'A tank has ' + a + ' L, then ' + b + ' L more.') : (u === 'kg' ? 'A shop has ' + a + ' kg of rice and sells ' + b + ' kg.' : 'A tank has ' + a + ' L and ' + b + ' L are used.');
      var tot = op === '+' ? ans : a, p1 = op === '+' ? a : b, p2 = op === '+' ? b : ans, w1 = Math.round(420 * p1 / tot), x0 = 90;
      return { title: 'A bar model', steps: [
        { say: s + ' ' + (op === '+' ? 'How much altogether?' : 'How much is left?'), ink: [T(300, 50, s.length > 40 ? (op === '+' ? a + ' ' + u + ' and ' + b + ' ' + u + ' more' : a + ' ' + u + ', ' + b + ' ' + u + ' gone') : s, 'lab')] },
        { say: op === '+' ? 'Draw both parts. The whole is unknown.' : 'Draw the whole. Take away the part that is gone.', ink: [{ t: 'rect', x: x0, y: 110, width: w1, height: 60 }, { t: 'rect', x: x0 + w1, y: 110, width: 420 - w1, height: 60 }, T(x0 + w1 / 2, 150, op === '+' ? a : b, 'lab'), T(x0 + w1 + (420 - w1) / 2, 150, op === '+' ? b : '?', 'lab'), L(x0, 195, x0 + 420, 195), T(300, 230, op === '+' ? '?' : a + ' ' + u, 'lab')] },
        { say: op === '+' ? 'The parts join, so add: ' + a + ' + ' + b + ' = ' + ans + '.' : 'Some is gone, so subtract: ' + a + ' − ' + b + ' = ' + ans + '.', ink: [T(300, 276, op === '+' ? a + ' + ' + b + ' = ' + ans : a + ' − ' + b + ' = ' + ans, 'lab')] },
        { say: 'The answer is ' + ans + ' ' + (u === 'kg' ? 'kilograms' : 'litres') + '.', ink: [final(ans + ' ' + u, 326)] }] };
    }
  };
  // a dial scale drawn on the board: arc, marks, numbers, needle; then the key and the count-on
  function scaleInk(v, c) {
    var cx = 300, cy = 262, r = 180, pts = [], dial = [], count = [], run = [];
    for (var d = 180; d >= 0; d -= 6) { var a0 = d * Math.PI / 180; pts.push(Math.round(cx + r * Math.cos(a0)) + ' ' + Math.round(cy - r * Math.sin(a0))); }
    dial.push({ t: 'path', d: 'M' + pts.join(' L') });
    for (var x = 0; x <= c.max + 1e-9; x += c.tick) {
      var a = Math.PI * (1 - x / c.max), big = x % c.label === 0, r1 = big ? r - 22 : r - 12;
      dial.push(L(cx + r * Math.cos(a), cy - r * Math.sin(a), cx + r1 * Math.cos(a), cy - r1 * Math.sin(a), big ? '' : 'axis'));
      if (big) dial.push(T(Math.round(cx + (r - 44) * Math.cos(a)), Math.round(cy - (r - 44) * Math.sin(a) + 7), x, 'tick'));
    }
    var na = Math.PI * (1 - v / c.max);
    dial.push(L(cx, cy, cx + (r - 30) * Math.cos(na), cy - (r - 30) * Math.sin(na), 'hop back'), { t: 'circle', cx: cx, cy: cy, r: 7, cls: 'dotmark' });
    var lo = Math.floor(v / c.label) * c.label;
    for (var y = lo + c.tick; y <= v + 1e-9; y += c.tick) {
      run.push(y); var ay = Math.PI * (1 - y / c.max);
      if (count.length < 9) count.push(T(Math.round(cx + (r + 22) * Math.cos(ay)), Math.round(cy - (r + 22) * Math.sin(ay) + 4), y, 'tick', 'fill:#C0392B;font-weight:700'));
    }
    var key = [T(110, 46, 'each mark = ' + c.tick + ' ' + (c.g ? 'g' : 'kg'), 'small')];
    return { dial: dial, key: key, count: count, run: run };
  }
  function jugInk(l, c) {
    var top = 40, bot = 300, x1 = 230, x2 = 350, ink = [L(x1, top, x1, bot), L(x1, bot, x2, bot), L(x2, top, x2, bot), { t: 'path', d: 'M' + x2 + ' 80 L' + (x2 + 40) + ' 100 L' + (x2 + 40) + ' 190 L' + x2 + ' 210' }], count = [], run = [];
    var Y = function (v) { return Math.round((bot - v / c.max * (bot - top)) * 10) / 10; };
    for (var v = c.tick; v <= c.max + 1e-9; v += c.tick) { var big = v % c.label === 0; ink.push(L(x1, Y(v), x1 + (big ? 36 : 20), Y(v), big ? '' : 'axis')); if (big) ink.push(T(x1 - 34, Y(v) + 7, v, 'tick')); }
    ink.push(L(x1 + 4, Y(l), x2 - 4, Y(l), 'hop'), T(300, Math.min(bot - 8, Y(l) + 30), 'water', 'small'));
    var lo = Math.floor(l / c.label) * c.label;
    for (var y = lo + c.tick; y <= l + 1e-9; y += c.tick) { run.push(y); if (count.length < 9) count.push(T(x2 + 80, Y(y) + 7, y, 'tick', 'fill:#C0392B;font-weight:700')); }
    return { dial: ink, key: [T(110, 330, 'each mark = ' + c.tick + ' L', 'small')], count: count, run: run };
  }
  function readBoard(q, R) {
    var jug = q.fam === 'jug', c = q.c, v, n = c.max / c.tick;
    for (var g = 0; g < 60; g++) { v = ri(1, n - 1, R) * c.tick; if (v !== q.v && (v % c.label !== 0 || n < 3)) break; }
    if (v === q.v) v = q.v === c.tick ? 2 * c.tick : c.tick;
    var S = jug ? jugInk(v, c) : scaleInk(v, c), u = unitW(c, jug), nm = pick(NAMES, R), lo = Math.floor(v / c.label) * c.label;
    var steps = [
      { say: jug ? 'How many litres of water are in this jug?' : 'What does this scale say?', ink: S.dial },
      { say: 'First, find what each small mark is worth. ' + keyText(c, jug), ink: S.key }];
    if (c.tick > 1 && v / c.tick !== v) steps.push({ say: nm + ' counts ' + v / c.tick + ' marks and says ' + v / c.tick + ' ' + u + '. But each mark is ' + c.tick + ', not 1.', ink: [T(jug ? 470 : 470, jug ? 40 : 330, nm + ': ' + v / c.tick + '?', 'small red')].concat(cross(470, jug ? 40 : 330, 60)) });
    steps.push({ say: lo === v ? 'It is right on ' + v + '.' : 'Start at ' + lo + ' and count on by ' + c.tick + 's: ' + S.run.join(', ') + '.', ink: S.count.length ? S.count : [jug ? { t: 'circle', cx: 196, cy: Math.round(300 - v / c.max * 260), r: 18, cls: 'ring' } /* round the jug's number at the water line, not over the word "water" */ : { t: 'circle', cx: 300, cy: 262, r: 16, cls: 'ring' }] });
    steps.push({ say: 'It shows ' + v + ' ' + (u === 'L' ? 'litres' : u === 'g' ? 'grams' : 'kilograms') + '.', ink: [jug ? T(110, 290, v + ' ' + u, 'big good') : final(v + ' ' + u, 320)] });
    return { title: jug ? 'Reading a jug' : 'Reading a scale', steps: steps };
  }
  boards.jug = boards.scale1 = boards.scale2 = readBoard;

  function boardAudit(B) {
    if (B.steps.length < 3 || B.steps.length > 6) return B.steps.length + ' steps';
    var size = { big: 46, lab: 28, small: 22, tick: 20 };
    for (var s = 0; s < B.steps.length; s++) for (var k = 0; k < B.steps[s].ink.length; k++) {
      var sh = B.steps[s].ink[k], bad = false;
      if (sh.t === 'rect') bad = sh.x < 0 || sh.y < 0 || sh.x + sh.width > 600 || sh.y + sh.height > 340;
      else if (sh.t === 'line') bad = [sh.x1, sh.x2].some(function (x) { return x < 0 || x > 600; }) || [sh.y1, sh.y2].some(function (y) { return y < 0 || y > 340; });
      else if (sh.t === 'circle') bad = sh.cx - sh.r < 0 || sh.cx + sh.r > 600 || sh.cy - sh.r < 0 || sh.cy + sh.r > 340;
      else if (sh.t === 'path') { var nums = sh.d.match(/-?\d+(\.\d+)?/g).map(Number); for (var j = 0; j < nums.length; j += 2) if (nums[j] < 0 || nums[j] > 600 || nums[j + 1] < 0 || nums[j + 1] > 340) bad = true; }
      else if (sh.t === 'text') { var fs = size[(sh.cls || 'lab').split(' ')[0]] || 30, w = String(sh.txt).length * fs * 0.5; bad = sh.x - w / 2 < 0 || sh.x + w / 2 > 600 || sh.y - fs * 0.75 < 0 || sh.y > 340; }
      if (bad) return 'shape outside the board: ' + JSON.stringify(sh);
    }
    return '';
  }

  var fam = {
    heavier: { make: heavierMake, audit: heavierAudit },
    weights: { make: weightsMake, audit: weightsAudit },
    fair: { make: fairMake, audit: fairAudit },
    jug: { make: function (lv, R) { return readMake('jug', lv, R); }, audit: readAudit },
    units: { make: unitsMake, audit: unitsAudit },
    scale1: { make: function (lv, R) { return readMake('scale1', lv, R); }, audit: readAudit },
    scale2: { make: function (lv, R) { return readMake('scale2', lv, R); }, audit: readAudit },
    story: { make: storyMake, audit: storyAudit }
  };
  Object.keys(fam).forEach(function (k) { fam[k].board = boards[k]; });
  // every wrong answer's tag has a tip, and no tip or text has an em dash
  function tagAudit(q) {
    var tips = q.tips || {};
    for (var t in tips) if (/—/.test(tips[t])) return 'em dash in tip ' + t;
    if (/—/.test(q.text)) return 'em dash in text';
    return '';
  }
  function skill(id, f) {
    var F = fam[f];
    return {
      id: id,
      make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var q = F.make(lv, R); q.level = lv; return q; }, R, recent || []); },
      board: function (q, R) { return F.board(q, R); },
      audit: function (q) { return (q.fam !== f ? 'wrong family ' + q.fam : '') || F.audit(q) || tagAudit(q); },
      boardAudit: boardAudit
    };
  }
  window.G23MassVolume = { lev: lev, fresh: fresh, boardAudit: boardAudit, fam: fam, skill: skill, tagAudit: tagAudit };
})();
