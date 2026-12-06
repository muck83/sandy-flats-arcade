/* Shared kit for the g4-angles Practice to 100 skills (g23/practice/g4-angles/*.js): turns and one-degree turns,
   benchmark angles, lining up and reading a protractor, drawing an angle, adding angle parts and finding a missing part
   (4.MD.5-7). The lesson's misconception tags and tips (so practice slips and lesson evidence speak the same language);
   one question maker per skill (the mixed review draws on all of them); pictures (G23Fig.protractor, guarded so the
   checker runs without a DOM); and whiteboard sketches: the angle drawn first and estimated against a benchmark, the
   protractor laid on it step by step (centre on the vertex, 0 line on an arm, ring the 0, count up that scale), the
   parts of an angle added, a missing part taken away and checked, and an incorrect example to critique.
   Exposed as window.G23G4A. Our own questions and wording.
   Levels follow MANIPULATIVES-RESEARCH.md (Grade 4 measuring angles): L1 model shown (wedges, a right angle drawn in,
   the 0 ringed), L2 model on request, L3 a bare picture or symbols only, L4 a context or a reason; the mixed review is
   the interleaving level. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pickOne(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(gen, R, recent) { for (var g = 0; g < 200; g++) { var p = gen(R); if (p && recent.indexOf(p.key) < 0) return p; } return gen(R); }
  function lvl(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function dg(v) { return v + '°'; }
  function say(t) { return String(t).replace(/(\d+)°/g, function (m, d) { return d + (d === '1' ? ' degree' : ' degrees'); }).replace(/ − /g, ' minus ').replace(/ \+ /g, ' plus ').replace(/ × /g, ' times ').replace(/ ÷ /g, ' divided by '); }
  var NAMES = ['Omar', 'Lina', 'Sam', 'Noura', 'Rami', 'Hessa', 'Arjun', 'Mei', 'Kai', 'Sofia', 'Yusuf', 'Amara'];
  function ang5(R, lo, hi, avoid) { for (var g = 0; g < 50; g++) { var a = ri(lo / 5, hi / 5, R) * 5; if (!avoid || avoid.indexOf(a) < 0) return a; } return lo; }

  /* ---------- tags and tips ---------- */
  function tip(tag) {
    return {
      'arm-length': 'The size of an angle is how far it turns. Long or short arms do not change it.',
      'wrong-scale': 'Read the scale that starts at 0 on the arm you lined up. Estimate first: an acute angle is less than 90°.',
      'misaligned': 'Put the centre mark on the vertex and the 0 line on one arm. If the arm sits on another number, count on from it.',
      'orientation': 'Turning the picture does not change the angle. Compare the opening, not the way it faces.',
      'add-not-subtract': 'A missing part is smaller than the whole: take the known part away from the whole, then check by adding.',
      'turn-units': 'A full turn is 360°, so a quarter turn is 360 ÷ 4 = 90°.',
      'slip': 'So close! Look again carefully, then check your answer another way.'
    }[tag] || '';
  }

  /* ---------- pictures (nodes built when shown) ---------- */
  function PR(o) { return window.G23Fig && G23Fig.protractor ? G23Fig.protractor(o) : ''; }
  function html(h) { return { node: function () { var d = document.createElement('div'); d.className = 'g4a-fig'; d.style.cssText = 'width:100%;max-width:560px;margin:0 auto;text-align:center'; d.innerHTML = h; return d; } }; }
  function reveal(q, h, label) {
    q.fig = { node: function () { var box = document.createElement('div'), pic = html(h).node(), b = document.createElement('button'); box.style.cssText = 'width:100%;text-align:center'; b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = '👀 ' + (label || 'Show me a picture'); b.onclick = function () { b.remove(); box.appendChild(pic); }; box.appendChild(b); return box; } };
    return q;
  }
  function two(a, b, la, lb) { return '<div style="display:flex;gap:8px;justify-content:center;align-items:flex-end"><div style="flex:1 1 0;max-width:250px;text-align:center"><b style="font-size:18px">' + la + '</b>' + a + '</div><div style="flex:1 1 0;max-width:250px;text-align:center"><b style="font-size:18px">' + lb + '</b>' + b + '</div></div>'; }
  function words(t) { return '<p class="pv-words">' + t + '</p>'; }
  function split(whole, p1, hide, extra) { return PR(Object.assign({ mode: 'split', whole: whole, ray: p1, hide: hide }, extra || {})); }

  /* ---------- question helpers ---------- */
  function choiceQ(q, list, R) { // list: [{ t, ok, tag, h? }]; shuffles and sets choices, ans, check, detect
    var sh = shuffle(list, R); q.input = 'choice'; q.choices = sh.map(function (x) { return x.t; }); q.ans = sh.map(function (x) { return !!x.ok; }).indexOf(true);
    if (sh[0].h) q.choicesHtml = sh.map(function (x) { return x.h; });
    q.check = function (i) { return i === q.ans; }; q.detect = function (i) { return i === q.ans ? null : sh[i].tag; }; q.tip = tip; q.tools = []; return q;
  }
  function dialQ(q, ans, det) { q.ans = ans; q.places = ['h', 't', 'o']; q.tools = []; q.check = function (v) { return v === ans; }; q.detect = function (v) { return v === ans ? null : (det && det(v)) || 'slip'; }; q.tip = tip; return q; }
  var FRAC = [['a quarter turn', 1, 4], ['a half turn', 1, 2], ['three quarters of a turn', 3, 4], ['a full turn', 1, 1], ['an eighth of a turn', 1, 8], ['a third of a turn', 1, 3], ['a sixth of a turn', 1, 6], ['two full turns', 2, 1], ['a tenth of a turn', 1, 10], ['three eighths of a turn', 3, 8], ['two thirds of a turn', 2, 3], ['five sixths of a turn', 5, 6], ['a twelfth of a turn', 1, 12], ['five eighths of a turn', 5, 8]];
  function kindName(a) { return a < 90 ? 'acute' : a === 90 ? 'right' : a < 180 ? 'obtuse' : 'straight'; }

  /* ---------- one maker per skill ---------- */
  var M = {};
  // 1. turns and one-degree turns: wedges (L1), fractions of a turn (L2), symbols only (L3), clocks and turns (L4)
  M.turn = function (score, R, recent) {
    var level = lvl(score), q;
    if (level === 1 || (level === 2 && R() < 0.4)) {
      var p = pick(function (R) { var w = pickOne([10, 10, 10, 5, 1, 30, 45], R), n = w === 1 ? ri(3, 9, R) : w === 45 ? ri(1, 7, R) : w === 30 ? ri(2, 11, R) : w === 5 ? ri(3, 14, R) : ri(2, 18, R); return { w: w, n: n, key: 'w' + n + 'x' + w + level }; }, R, recent);
      var a = p.n * p.w; q = { key: p.key, kind: 'wedges', level: level, mk: 'wedge', n: p.n, w: p.w };
      q.text = 'This angle is made of ' + p.n + ' wedges of ' + dg(p.w) + '. How big is it?'; q.say = say(q.text); q.eq = [p.n + ' × ' + dg(p.w), '=', '?'];
      dialQ(q, a, function (v) { return v === p.n ? 'turn-units' : null; });
      var cfg = { a: a, max: a > 180 ? 360 : 180, wedges: p.w, readout: false, compact: true };
      if (level === 1) q.fig = html(PR(cfg)); else reveal(q, PR(cfg), 'Show me the wedges');
      q.explain = { steps: ['Each wedge is a turn of ' + dg(p.w) + '.', p.n + ' × ' + p.w + ' = ' + a + ', so the angle is ' + dg(a) + '.'], fig: html(PR({ a: a, max: a > 180 ? 360 : 180, wedges: p.w, compact: true })) };
      return q;
    }
    if (level <= 3) {
      var f = pick(function (R) { var x = pickOne(FRAC, R), v = R() < 0.5 && level === 3 ? 'w' : 'f'; return { x: x, v: v, key: x[0] + v + level }; }, R, recent), x = f.x, deg = 360 * x[1] / x[2];
      q = { key: f.key, kind: 'fraction', level: level, mk: 'frac', deg: deg };
      if (f.v === 'w') { var ws = [10, 5, 30, 15, 6, 9, 12, 4, 3].filter(function (w) { return deg % w === 0 && deg / w <= 72; }), w2 = ws.length ? pickOne(ws, R) : 1; q.mk = 'count'; q.w = w2; q.text = 'How many wedges of ' + dg(w2) + ' make ' + x[0] + '?'; q.say = say(q.text); q.eq = [dg(deg) + ' ÷ ' + dg(w2), '=', '?']; dialQ(q, deg / w2, function (v) { return v === deg ? 'turn-units' : null; }); q.explain = { steps: [x[0].charAt(0).toUpperCase() + x[0].slice(1) + ' is ' + dg(deg) + '.', deg + ' ÷ ' + w2 + ' = ' + deg / w2 + ' wedges.'] }; return q; }
      q.text = 'A full turn is 360°. How many degrees is ' + x[0] + '?'; q.say = say(q.text); q.eq = [x[0], '=', '?'];
      dialQ(q, deg, function (v) { return v === Math.round(100 * x[1] / x[2]) || v === Math.round(180 * x[1] / x[2]) ? 'turn-units' : null; });
      if (level === 2 && deg <= 360) reveal(q, PR({ a: deg, max: 360, wedges: 360 / x[2], readout: false, compact: true }), 'Show me a picture');
      q.explain = { steps: ['A full turn is 360°.', '360 ÷ ' + x[2] + ' = ' + 360 / x[2] + (x[1] > 1 ? ', and ' + x[1] + ' × ' + 360 / x[2] + ' = ' + deg : '') + '.', 'So ' + x[0] + ' is ' + dg(deg) + '.'] };
      return q;
    }
    var c = pick(function (R) { var m = pickOne([5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55], R), t = pickOne(['clock', 'tower'], R); return { m: m, t: t, key: 'c' + m + t }; }, R, recent);
    q = { key: c.key, kind: 'clock', level: 4, mk: 'clock', m: c.m };
    q.text = (c.t === 'clock' ? 'The minute hand of a clock' : 'The minute hand of the clock tower in Makkah') + ' makes a full turn in 60 minutes. How many degrees does it turn in ' + c.m + ' minutes?'; q.say = say(q.text); q.eq = [c.m + ' minutes', '=', '?'];
    dialQ(q, c.m * 6, function (v) { return v === c.m || v === Math.round(c.m * 100 / 60) ? 'turn-units' : null; });
    q.explain = { steps: ['60 minutes is 360°, so 1 minute is 360 ÷ 60 = 6°.', c.m + ' × 6 = ' + c.m * 6 + '°.'] };
    return q;
  };
  // 2. benchmark angles: estimate with the benchmarks drawn (L1), what kind (L2), compare angles (L3), is it reasonable (L4)
  M.bench = function (score, R, recent) {
    var level = lvl(score), q;
    if (level === 1) {
      var p = pick(function (R) { var a = ang5(R, 15, 165, [80, 85, 90, 95, 100]), b = pickOne([0, 0, 20, 40], R); return { a: a, b: b, key: 'e' + a + '/' + b }; }, R, recent), a = p.a, other = a < 90 ? a + 95 : a - 95;
      q = { key: p.key, kind: 'estimate', level: 1, mk: 'est', a: a };
      q.text = 'The dashed lines show 90° and 180°. About how big is this angle?'; q.say = say(q.text); q.eq = ['about ?'];
      choiceQ(q, [{ t: dg(a), ok: true }, { t: dg(180 - a), tag: 'wrong-scale' }, { t: dg(other), tag: 'slip' }], R);
      q.fig = html(PR({ a: a, base: p.b, readout: false, ghost: [90, 180], compact: true }));
      q.explain = { steps: ['The angle is ' + (a < 90 ? 'less' : 'more') + ' than a right angle (90°).', 'So it is about ' + dg(a) + ', not ' + dg(180 - a) + '.'], fig: html(PR({ a: a, base: p.b, ghost: [90], compact: true })) };
      return q;
    }
    if (level === 2) {
      var k = pick(function (R) { var a = pickOne([ang5(R, 15, 75), 90, ang5(R, 105, 170), 180], R), b = ri(0, 7, R) * 20; return { a: a, b: b, key: 'k' + a + '/' + b }; }, R, recent);
      q = { key: k.key, kind: 'kind', level: 2, mk: 'kind', a: k.a };
      q.text = 'Is this angle acute, right, obtuse or straight?'; q.say = q.text; q.eq = ['?'];
      var kn = kindName(k.a), tag = k.b % 90 ? 'orientation' : 'slip';
      choiceQ(q, ['acute', 'right', 'obtuse', 'straight'].map(function (n) { return { t: n.charAt(0).toUpperCase() + n.slice(1), ok: n === kn, tag: tag }; }), R);
      reveal(q, PR({ a: k.a, base: k.b, readout: false, ghost: [90] }), 'Show me a right angle'); var pic = q.fig; q.fig = { node: function () { var d = html(PR({ a: k.a, base: k.b, readout: false, compact: true })).node(); d.appendChild(pic.node()); return d; } };
      q.explain = { steps: ['Compare with a right angle, whichever way the angle faces.', 'It is ' + dg(k.a) + ': ' + kn + '.'], fig: html(PR({ a: k.a, base: k.b, ghost: [90], compact: true })) };
      return q;
    }
    if (level === 3) {
      var c = pick(function (R) { var aA = ang5(R, 25, 80), aB = aA + ri(2, 6, R) * 5, bigShort = R() < 0.5, b = ri(0, 5, R) * 25; return { aA: aA, aB: aB, s: bigShort, b: b, key: 'c' + aA + '/' + aB + bigShort + b }; }, R, recent);
      // the bigger angle (aB) gets the short arms; on half the questions it is tilted too
      q = { key: c.key, kind: 'compare', level: 3, mk: 'cmp', aA: c.aA, aB: c.aB };
      var A = PR({ a: c.aA, readout: false, compact: true }), B = PR({ a: c.aB, base: c.s ? c.b : 0, arms: [0.45, 0.4], readout: false, compact: true });
      q.text = 'Which angle is bigger, A or B?'; q.say = q.text; q.eq = ['A or B?'];
      choiceQ(q, [{ t: 'B', ok: true }, { t: 'A', tag: 'arm-length' }, { t: 'They are the same', tag: c.s ? 'orientation' : 'arm-length' }], R);
      q.fig = html(two(A, B, 'A', 'B'));
      q.explain = { steps: ['Look at how far each angle turns, not at the arms.', 'A turns ' + dg(c.aA) + ' and B turns ' + dg(c.aB) + ', so B is bigger.'], fig: html(two(PR({ a: c.aA, compact: true }), PR({ a: c.aB, base: c.s ? c.b : 0, arms: [0.45, 0.4], compact: true }), 'A', 'B')) };
      return q;
    }
    var r = pick(function (R) { var a = ang5(R, 20, 160, [85, 90, 95]), right = R() < 0.5; return { a: a, right: right, key: 'r' + a + right }; }, R, recent), nm = pickOne(NAMES, R), claimed = r.right ? r.a : 180 - r.a;
    q = { key: r.key, kind: 'reasonable', level: 4, mk: 'reason', a: r.a, claimed: claimed };
    q.text = nm + ' measures this corner of a kite and says it is ' + dg(claimed) + '. Is that reasonable?'; q.say = say(q.text); q.eq = [dg(claimed) + '?'];
    var lt = r.a < 90 ? 'less' : 'more';
    choiceQ(q, r.right ? [{ t: 'Yes: it is ' + lt + ' than a right angle', ok: true }, { t: 'No: it should be about ' + dg(180 - r.a), tag: 'wrong-scale' }] : [{ t: 'No: it is ' + lt + ' than a right angle', ok: true }, { t: 'Yes: it looks about right', tag: 'wrong-scale' }], R);
    q.fig = html(PR({ a: r.a, base: ri(0, 6, R) * 15, readout: false, compact: true }));
    q.explain = { steps: ['The angle is ' + lt + ' than a right angle (90°).', 'It is ' + dg(r.a) + ', so ' + dg(claimed) + (r.right ? ' is reasonable.' : ' is not.')] };
    return q;
  };
  // 3. line up the protractor: what is wrong (L1-L2), the arm on another mark (L3), who is right (L4)
  M.lineup = function (score, R, recent) {
    var level = lvl(score), q;
    if (level <= 2) {
      var p = pick(function (R) { var a = ang5(R, 30, 150, [90]), how = pickOne(['ok', 'centre', 'turned', 'centre', 'turned'], R), d = level === 1 ? 32 : 18; return { a: a, how: how, d: d, key: 'l' + a + how + level }; }, R, recent);
      var prot = p.how === 'ok' ? 'inner' : p.how === 'centre' ? { x: pickOne([p.d, -p.d], R), y: 0, rot: 0 } : { x: 0, y: 0, rot: pickOne([-10, -20, 15], R) };
      q = { key: p.key, kind: 'lineup', level: level, mk: 'lineup', how: p.how };
      q.text = 'Is this protractor ready to read?'; q.say = q.text; q.eq = ['ready?'];
      choiceQ(q, [{ t: 'Yes: it is lined up', ok: p.how === 'ok', tag: 'misaligned' }, { t: 'No: the centre is not on the vertex', ok: p.how === 'centre', tag: 'misaligned' }, { t: 'No: the 0 line is not on an arm', ok: p.how === 'turned', tag: 'misaligned' }], R);
      q.fig = html(PR({ a: p.a, prot: prot, readout: false, noRing: true }));
      q.explain = { steps: ['The centre mark goes on the vertex.', 'The 0 line lies along one arm.', p.how === 'ok' ? 'Both are right, so it is ready.' : p.how === 'centre' ? 'Here the centre mark is off the vertex.' : 'Here the arm is not on the 0 line.'], fig: html(PR({ a: p.a, prot: 'inner', readout: false, compact: true })) };
      return q;
    }
    var s = pick(function (R) { var a = ang5(R, 20, 140), off = pickOne([10, 20, 30], R); if (a + off > 170) a = 170 - off; return { a: a, off: off, key: 's' + a + '+' + off + level }; }, R, recent);
    if (level === 3) {
      q = { key: s.key, kind: 'shifted', level: 3, mk: 'shift', a: s.a, off: s.off };
      q.text = 'The 0 is not on the arm: one arm is on ' + s.off + '. How big is the angle?'; q.say = say(q.text); q.eq = [(s.a + s.off) + ' − ' + s.off, '=', '?'];
      dialQ(q, s.a, function (v) { return v === s.a + s.off ? 'misaligned' : v === 180 - s.a - s.off ? 'wrong-scale' : null; });
      q.fig = html(PR({ a: s.a, prot: { x: 0, y: 0, rot: -s.off }, readout: false }));
      q.explain = { steps: ['One arm is on ' + s.off + ' and the other on ' + (s.a + s.off) + '.', 'Count on from ' + s.off + ': ' + (s.a + s.off) + ' − ' + s.off + ' = ' + s.a + '.', 'The angle is ' + dg(s.a) + '.'], fig: html(PR({ a: s.a, prot: 'inner', readout: false, compact: true })) };
      return q;
    }
    var nm = shuffle(NAMES, R).slice(0, 3);
    q = { key: s.key, kind: 'lineup-who', level: 4, mk: 'who', a: s.a };
    q.text = 'The arms are on ' + s.off + ' and ' + (s.a + s.off) + '. Three students read the angle. Who is right?'; q.say = say(q.text); q.eq = ['?'];
    choiceQ(q, [{ t: nm[0] + ': ' + dg(s.a), ok: true }, { t: nm[1] + ': ' + dg(s.a + s.off), tag: 'misaligned' }, { t: nm[2] + ': ' + dg(180 - s.a - s.off), tag: 'wrong-scale' }], R);
    q.fig = html(PR({ a: s.a, prot: { x: 0, y: 0, rot: -s.off }, readout: false }));
    q.explain = { steps: ['Count on from ' + s.off + ' to ' + (s.a + s.off) + ': ' + (s.a + s.off) + ' − ' + s.off + ' = ' + s.a + '.', 'So ' + nm[0] + ' is right.'] };
    return q;
  };
  // 4. read the protractor: the 0 ringed (L1), either arm (L2), tilted (L3), which reading and why (L4)
  M.read = function (score, R, recent) {
    var level = lvl(score), q, p = pick(function (R) { var a = ang5(R, 10, 170, [90]), left = level >= 2 && R() < 0.5, tilt = level >= 3 ? ri(1, 5, R) * 10 * (left ? -1 : 1) : 0; return { a: a, left: left, tilt: tilt, key: 'p' + a + left + tilt + (level === 4 ? 'w' : '') }; }, R, recent);
    var a = p.a, base = (p.left ? 180 : 0) + p.tilt, cfg = { a: a, base: base, dir: p.left ? 'cw' : 'ccw', prot: p.left ? 'outer' : 'inner', readout: false, noRing: level > 1 };
    var scaleName = p.left ? 'orange outer' : 'blue inner';
    q = { key: p.key, kind: 'read', level: level, mk: 'read', a: a };
    if (level === 4) {
      q.text = 'The protractor is lined up. The other arm crosses ' + Math.min(a, 180 - a) + ' and ' + Math.max(a, 180 - a) + '. Which is the angle, and why?'; q.say = say(q.text); q.eq = ['?'];
      var lt = a < 90 ? 'acute, less than 90°' : 'obtuse, more than 90°';
      choiceQ(q, [{ t: dg(a) + ': it is ' + lt, ok: true }, { t: dg(180 - a) + ': the bigger number is the angle', tag: 'wrong-scale' }, { t: dg(180 - a) + ': read the outside scale', tag: 'wrong-scale' }], R);
    } else {
      q.text = 'The protractor is lined up. How big is the angle?'; q.say = q.text; q.eq = ['?'];
      dialQ(q, a, function (v) { return v === 180 - a ? 'wrong-scale' : null; });
    }
    q.fig = html(PR(cfg));
    // level 2: the button swaps the picture for the same one with the 0 ringed (a second copy below would not fit)
    if (level === 2) { var base2 = q.fig, ringed = html(PR(Object.assign({}, cfg, { noRing: false, strip: 'Start at the ringed 0.' }))); q.fig = { node: function () { var d = document.createElement('div'), pic = base2.node(), b = document.createElement('button'); d.style.cssText = 'width:100%;text-align:center'; b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = '👀 Show me where to start'; b.onclick = function () { d.innerHTML = ''; d.appendChild(ringed.node()); }; d.appendChild(pic); d.appendChild(b); return d; } }; }
    q.explain = { steps: ['The 0 on the lined-up arm is on the ' + scaleName + ' scale.', 'Count up that scale to the other arm: ' + dg(a) + '.', 'Check: the angle is ' + (a < 90 ? 'less' : 'more') + ' than a right angle.'], fig: html(PR(Object.assign({}, cfg, { noRing: false, compact: true }))) };
    return q;
  };
  // 5. draw an angle: where the dot goes (L1-L2), which drawing is right (L3), in a story (L4)
  M.draw = function (score, R, recent) {
    var level = lvl(score), q, p = pick(function (R) { var t = ang5(R, 15, 165, [90]), left = level >= 2 && R() < 0.5; return { t: t, left: left, key: 'd' + t + left + level }; }, R, recent), t = p.t;
    q = { key: p.key, kind: 'draw', level: level, mk: 'draw', t: t };
    if (level <= 2) {
      var right = p.left ? 'orange outer' : 'blue inner', wrong = p.left ? 'blue inner' : 'orange outer';
      q.text = 'The first arm is drawn' + (p.left ? ', pointing left,' : '') + ' and the protractor is lined up. To draw ' + dg(t) + ', where does the dot go?'; q.say = say(q.text); q.eq = [dg(t)];
      choiceQ(q, [{ t: 'At ' + t + ' on the ' + right + ' scale', ok: true }, { t: 'At ' + t + ' on the ' + wrong + ' scale', tag: 'wrong-scale' }, { t: 'At ' + (180 - t) + ' on the ' + right + ' scale', tag: 'wrong-scale' }], R);
      var cfg = { a: 0, base: p.left ? 180 : 0, dir: p.left ? 'cw' : 'ccw', prot: p.left ? 'outer' : 'inner', readout: false, noRing: level > 1 };
      q.fig = html(PR(cfg));
      q.explain = { steps: ['Find the 0 on the first arm: it is on the ' + right + ' scale.', 'Count up that scale to ' + t + ' and put a dot.', 'Join the dot to the vertex.'], fig: html(PR({ a: t, base: cfg.base, dir: cfg.dir, prot: cfg.prot, dot: t, compact: true })) };
      return q;
    }
    var tilt = ri(0, 5, R) * 15, figs = [{ t: 'The angle of ' + dg(t), ok: true, a: t, arms: null }, { t: 'The angle of ' + dg(180 - t), a: 180 - t, tag: 'wrong-scale' }, { t: 'The angle of ' + dg(t > 90 ? t - 30 : t + 30) + ' with long arms', a: t > 90 ? t - 30 : t + 30, tag: 'arm-length' }];
    figs.forEach(function (f, i) { f.arms = i === 2 ? [1, 1] : [0.7, 0.65]; });
    var order = shuffle([0, 1, 2], R), L3 = ['A', 'B', 'C'];
    q.text = level === 4 ? 'A ramp at the skate park must rise at ' + dg(t) + ' from the ground. Which drawing shows ' + dg(t) + '?' : 'Which drawing shows an angle of ' + dg(t) + '?'; q.say = say(q.text); q.eq = [dg(t)];
    choiceQ(q, order.map(function (k, i) { return { t: L3[i], ok: !!figs[k].ok, tag: figs[k].tag || 'slip' }; }), R);
    // choiceQ shuffles the letters; keep them in order A, B, C and point the key at the right letter
    var okLetter = q.choices[q.ans]; q.choices = L3.slice(); q.ans = L3.indexOf(okLetter); var tags = order.map(function (k) { return figs[k].tag || null; }); q.picks = order.map(function (k) { return figs[k].a; });
    q.check = function (v) { return v === q.ans; }; q.detect = function (v) { return v === q.ans ? null : tags[v]; };
    q.fig = html('<div style="display:flex;gap:6px;justify-content:center;align-items:flex-end">' + order.map(function (k, i) { var f = figs[k]; return '<div style="flex:1 1 0;max-width:190px;text-align:center"><b style="font-size:18px">' + L3[i] + '</b>' + PR({ a: f.a, base: tilt, readout: false, compact: true, arms: f.arms }) + '</div>'; }).join('') + '</div>');
    q.explain = { steps: ['Estimate first: ' + dg(t) + ' is ' + (t < 90 ? 'less' : 'more') + ' than a right angle.', 'Long arms do not make an angle bigger.', 'The angle that turns ' + dg(t) + ' is the one to pick.'], fig: html(PR({ a: t, base: tilt, compact: true })) };
    return q;
  };
  // 6. add the parts: picture with parts (L1), on request (L2), three parts (L3), stories (L4)
  var STORY_ADD = [['A robot in the maker space turns ', ', then ', ' more. How far does it turn in all?'], ['A camel in Al-Ula turns its head ', ', then another ', '. How far does it turn in all?'], ['A door opens ', ', then the wind pushes it ', ' more. How far is it open?'], ['A skateboarder spins ', ', then ', ' more. How many degrees in all?']];
  M.add = function (score, R, recent) {
    var level = lvl(score), q, p = pick(function (R) { var p1 = ang5(R, 15, 120), p2 = ang5(R, 15, 165 - p1), p3 = level === 3 ? ang5(R, 10, 40) : 0, st = ri(0, STORY_ADD.length - 1, R); return { p1: p1, p2: p2, p3: p3, st: st, key: 'a' + p1 + '+' + p2 + '+' + p3 + level + (level === 4 ? st : '') }; }, R, recent);
    var tot = p.p1 + p.p2 + p.p3;
    q = { key: p.key, kind: 'add', level: level, mk: 'add', parts: [p.p1, p.p2].concat(p.p3 ? [p.p3] : []) };
    if (level === 3) { q.text = 'An angle is split into three parts: ' + dg(p.p1) + ', ' + dg(p.p2) + ' and ' + dg(p.p3) + '. How big is the whole angle?'; q.eq = [p.p1 + ' + ' + p.p2 + ' + ' + p.p3, '=', '?']; }
    else if (level === 4) { var S = STORY_ADD[p.st]; q.text = S[0] + dg(p.p1) + S[1] + dg(p.p2) + S[2]; q.eq = ['?']; q.kind = 'add-story'; }
    else { q.text = 'A ray splits the angle into ' + dg(p.p1) + ' and ' + dg(p.p2) + '. How big is the whole angle?'; q.eq = [p.p1 + ' + ' + p.p2, '=', '?']; }
    q.say = say(q.text.replace(/Al-Ula/g, 'al-OO-la'));
    dialQ(q, tot);
    var pic = split(p.p1 + p.p2, p.p1, ['whole']);
    if (level === 1) q.fig = html(pic); else if (level === 2 || level === 4) reveal(q, pic);
    q.explain = { steps: ['The parts do not overlap, so they add to the whole.', q.parts.join(' + ') + ' = ' + tot + '.', 'The whole angle is ' + dg(tot) + '.'], fig: p.p3 ? null : html(split(p.p1 + p.p2, p.p1, [], { compact: true })) };
    if (!q.explain.fig) delete q.explain.fig;
    return q;
  };
  // 7. the missing part: picture (L1), on request (L2), a right or straight angle in words (L3), stories (L4)
  var WHOLES = [90, 180, 90, 180, 120, 150, 135, 360];
  M.missing = function (score, R, recent) {
    var level = lvl(score), q, p = pick(function (R) { var W = level === 3 ? pickOne([90, 180, 360], R) : level === 4 ? pickOne([90, 120, 180, 360], R) : pickOne(WHOLES.slice(0, 7), R), P = ang5(R, 10, W - 10), st = ri(0, 2, R); return { W: W, P: P, st: st, key: 'm' + W + '-' + P + level + (level === 4 ? st : '') }; }, R, recent);
    var W = p.W, P = p.P;
    q = { key: p.key, kind: 'missing', level: level, mk: 'miss', W: W, P: P };
    var name = { 90: 'A right angle', 180: 'A straight angle', 360: 'A full turn' }[W];
    if (level === 3) { q.text = name + ' is split into two parts. One part is ' + dg(P) + '. How big is the other part?'; q.eq = ['? + ' + P, '=', String(W)]; }
    else if (level === 4) {
      q.kind = 'missing-story';
      q.text = [W === 360 ? 'A runner turns all the way round, 360°, in two turns. The first turn is ' + dg(P) + '. How big is the second turn?' : 'A door can open ' + dg(W) + '. It is open ' + dg(P) + '. How much further can it open?',
        'Two roads meet. Together the two angles make ' + dg(W) + '. One angle is ' + dg(P) + '. How big is the other angle?',
        'A robot must turn ' + dg(W) + ' in all. It has turned ' + dg(P) + '. How much further must it turn?'][p.st];
      q.eq = ['?'];
    } else { q.text = 'The whole angle is ' + dg(W) + '. One part is ' + dg(P) + '. How big is the other part?'; q.eq = [P + ' + ?', '=', String(W)]; }
    q.say = say(q.text);
    dialQ(q, W - P, function (v) { return v === W + P ? 'add-not-subtract' : null; });
    var pic = W < 360 ? split(W, P, ['p2']) : '';
    if (level === 1 && pic) q.fig = html(pic); else if (level === 2 && pic) reveal(q, pic);
    q.explain = { steps: ['The missing part is smaller than the whole, so take away.', W + ' − ' + P + ' = ' + (W - P) + '.', 'Check: ' + P + ' + ' + (W - P) + ' = ' + W + '.'] };
    if (pic) q.explain.fig = html(split(W, P, [], { compact: true }));
    return q;
  };
  // 8. find the mistake: who is right (L1-L3), what went wrong (L4)
  var WHY = { 'wrong-scale': 'Read the wrong scale', 'misaligned': 'Did not count from the arm', 'add-not-subtract': 'Added instead of taking away', 'arm-length': 'Judged by the arm length' };
  M.mistake = function (score, R, recent) {
    var level = lvl(score), q, p = pick(function (R) { var type = pickOne(['wrong-scale', 'misaligned', 'add-not-subtract', 'wrong-scale'], R), a = ang5(R, 20, 140, [90]), off = pickOne([10, 20], R), W = pickOne([90, 180], R), P = ang5(R, 15, W - 15); return { type: type, a: a, off: off, W: W, P: P, key: 'x' + type + a + off + W + P + (level === 4 ? 'w' : '') }; }, R, recent);
    var nm = shuffle(NAMES, R).slice(0, 3), right, wrong, fig, steps;
    if (p.type === 'wrong-scale') { right = p.a; wrong = 180 - p.a; fig = PR({ a: p.a, prot: 'inner', readout: false, noRing: true }); steps = ['The angle is ' + (p.a < 90 ? 'less' : 'more') + ' than a right angle.', 'Read the scale that starts at 0 on the arm: ' + dg(p.a) + '.']; }
    else if (p.type === 'misaligned') { right = p.a; wrong = p.a + p.off; fig = PR({ a: p.a, prot: { x: 0, y: 0, rot: -p.off }, readout: false }); steps = ['One arm is on ' + p.off + ', not on 0.', (p.a + p.off) + ' − ' + p.off + ' = ' + p.a + '.']; }
    else { right = p.W - p.P; wrong = p.W + p.P; fig = split(p.W, p.P, ['p2']); steps = ['The missing part is smaller than the whole.', p.W + ' − ' + p.P + ' = ' + (p.W - p.P) + '.']; }
    q = { key: p.key, kind: 'mistake', level: level, mk: 'mistake', type: p.type, right: right };
    var txt = p.type === 'add-not-subtract' ? 'the missing part' : 'the angle';
    if (level === 4) {
      q.text = nm[0] + ' says ' + txt + ' is ' + dg(wrong) + '. What went wrong?'; q.say = say(q.text); q.eq = [dg(wrong) + '?'];
      var others = Object.keys(WHY).filter(function (k) { return k !== p.type; }).slice(0, 2);
      choiceQ(q, [{ t: WHY[p.type], ok: true }].concat(others.map(function (k) { return { t: WHY[k], tag: 'slip' }; })), R);
    } else {
      q.text = 'Three students found ' + txt + '. Who is right?'; q.say = say(q.text); q.eq = ['?'];
      var third = p.type === 'add-not-subtract' ? p.P : p.type === 'misaligned' ? 180 - p.a - p.off : (p.a < 90 ? p.a + 90 : p.a - 90);
      if (third === right || third === wrong) third = right + 5;
      choiceQ(q, [{ t: nm[0] + ': ' + dg(right), ok: true }, { t: nm[1] + ': ' + dg(wrong), tag: p.type }, { t: nm[2] + ': ' + dg(third), tag: 'slip' }], R);
    }
    if (level === 2) reveal(q, fig, 'Show me the picture'); else q.fig = html(fig);
    if (level === 2) { var rv = q.fig; q.fig = { node: function () { var d = html(words(p.type === 'add-not-subtract' ? 'The whole is ' + dg(p.W) + ', one part is ' + dg(p.P) + '.' : p.type === 'misaligned' ? 'The arms are on ' + p.off + ' and ' + (p.a + p.off) + '.' : 'The other arm crosses ' + p.a + ' and ' + (180 - p.a) + '.')).node(); d.appendChild(rv.node()); return d; } }; }
    q.explain = { steps: steps.concat(['So the answer is ' + dg(right) + '.']) };
    return q;
  };

  function audit(q) {
    var c = q.input === 'choice' ? q.choices[q.ans] : null;
    if (q.mk === 'wedge' && q.ans !== q.n * q.w) return 'wedge key';
    if (q.mk === 'frac' && q.ans !== q.deg) return 'fraction key';
    if (q.mk === 'count' && q.ans * q.w !== q.deg) return 'wedge count key';
    if (q.mk === 'clock' && q.ans !== q.m * 360 / 60) return 'clock key';
    if (q.mk === 'est' && c !== dg(q.a)) return 'estimate key';
    if (q.mk === 'kind' && c.toLowerCase() !== kindName(q.a)) return 'kind key';
    if (q.mk === 'cmp' && (c !== 'B' || !(q.aB > q.aA))) return 'compare key';
    if (q.mk === 'reason' && /^Yes/.test(c) !== (q.claimed === q.a)) return 'reasonable key';
    if (q.mk === 'lineup' && /^Yes/.test(c) !== (q.how === 'ok')) return 'lineup key';
    if ((q.mk === 'shift' || q.mk === 'read') && q.input !== 'choice' && q.ans !== q.a) return 'reading key';
    if (q.mk === 'read' && q.input === 'choice' && c.indexOf(dg(q.a) + ':') !== 0) return 'reading choice key';
    if (q.mk === 'who' && !new RegExp(': ' + q.a + '°$').test(c)) return 'who key';
    if (q.mk === 'draw' && q.level <= 2 && c.indexOf(String(q.t)) < 0) return 'draw key';
    if (q.mk === 'draw' && q.level > 2 && q.picks[q.ans] !== q.t) return 'draw picture key';
    if (q.mk === 'add' && q.ans !== q.parts.reduce(function (s, v) { return s + v; }, 0)) return 'add key';
    if (q.mk === 'miss' && (q.ans !== q.W - q.P || q.ans <= 0)) return 'missing key';
    if (q.mk === 'mistake' && q.level < 4 && !new RegExp(': ' + q.right + '°$').test(c)) return 'mistake key';
    if (q.places && String(q.ans).length > q.places.length) return 'dial too small';
    return '';
  }

  /* ---------- whiteboard ink (600 × 340 board) ---------- */
  var D2R = Math.PI / 180;
  function T(x, y, txt, cls, anchor) { return { t: 'text', x: Math.round(x), y: Math.round(y), 'text-anchor': anchor || 'middle', cls: cls == null ? '' : cls, txt: String(txt) }; }
  function L(x1, y1, x2, y2, cls) { return { t: 'line', x1: Math.round(x1), y1: Math.round(y1), x2: Math.round(x2), y2: Math.round(y2), cls: cls || '' }; }
  function P(x, y, r, th) { return [x + r * Math.cos(th * D2R), y - r * Math.sin(th * D2R)]; }
  function arc(x, y, r, a1, a2, cls) { var p = P(x, y, r, a1), q = P(x, y, r, a2); return { t: 'path', d: 'M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ' A' + r + ' ' + r + ' 0 ' + (a2 - a1 > 180 ? 1 : 0) + ' 0 ' + q[0].toFixed(1) + ' ' + q[1].toFixed(1), cls: cls || 'hop' }; }
  function ring(x, y, r) { return { t: 'circle', cx: Math.round(x), cy: Math.round(y), r: r, cls: 'ring' }; }
  function ray(x, y, th, len, cls) { var p = P(x, y, len, th); return L(x, y, p[0], p[1], cls); }
  // a protractor at (x, y) with radius r, upright: half circle, baseline, ticks every 10°, numbers every 30° on both scales
  function protInk(x, y, r) {
    var ink = [arc(x, y, r, 0, 180, 'axis'), L(x - r, y, x + r, y, 'axis')];
    for (var u = 10; u < 180; u += 10) { var a = P(x, y, r, u), b = P(x, y, r - 10, u); ink.push(L(a[0], a[1], b[0], b[1], 'axis')); }
    return ink;
  }
  // avoid: the direction of an arm drawn over the scale; a number right under it moves just to one side so the arm
  // does not run through it
  function scaleInk(x, y, r, which, cls, avoid) {
    var out = [];
    // the numbers at the two ends stand just above the 0 line, not across it
    for (var u = 0; u <= 180; u += 30) {
      var at = u % 180 && avoid != null && Math.abs(u - avoid) < 9 ? avoid + (u >= avoid ? 9 : -9) : u;
      var rr = which === 'outer' ? r + 17 : r - 30, p = P(x, y, rr, at); out.push(T(p[0], p[1] + (u % 180 ? 7 : -6), which === 'outer' ? 180 - u : u, cls || 'tick'));
    }
    return out;
  }
  function readBoard(a, left, title) {
    var X = 300, Y = 268, R = 150, d1 = left ? 180 - a : 0, d2 = left ? 180 : a, base = left ? 180 : 0, mov = left ? 180 - a : a, how = left ? 'outer' : 'inner', zx = left ? X - R - 17 : X + R - 30;
    return [
      { say: 'Let’s measure this angle. First estimate: it is ' + (a < 90 ? 'less' : 'more') + ' than a right angle.', ink: [ray(X, Y, base, 200, 'axis'), ray(X, Y, mov, 200, 'axis'), arc(X, Y, 40, d1, d2, 'hop'), T(left ? 110 : 490, 40, 'estimate: ' + (a < 90 ? 'less than 90°' : 'more than 90°'), 'tick')] },
      { say: 'Put the centre mark on the vertex and lay the 0 line along the ' + (left ? 'arm that points left' : 'bottom arm') + '.', ink: protInk(X, Y, R).concat([ring(X, Y, 7)]) },
      { say: 'Two scales. The 0 on this arm belongs to the ' + (left ? 'outer' : 'inner') + ' scale, so that is the one to read.', ink: scaleInk(X, Y, R, 'outer', left ? 'small' : 'tick', mov).concat(scaleInk(X, Y, R, 'inner', left ? 'tick' : 'small', mov), [ring(zx, Y - 12, 14)]) },
      { say: 'Count up that scale from 0 to the other arm: ' + dg(a) + '.', ink: [arc(X, Y, left ? R + 31 : R - 44, d1, d2, 'ring'), T(left ? 90 : 510, 120, dg(a), 'big good')] },
      { say: 'Check with the estimate: ' + dg(a) + ' is ' + (a < 90 ? 'less' : 'more') + ' than 90°, so it makes sense. The other scale shows ' + dg(180 - a) + ', which is wrong here.', ink: [T(left ? 110 : 490, 320, dg(a) + (a < 90 ? ' < 90°' : ' > 90°') + ' ✓', 'lab good')] }];
  }
  function turnBoard(n, w) {
    var X = 300, Y = 180, R = 120, a = n * w, ink = [];
    for (var k = 1; k <= n; k++) { var p = P(X, Y, R, k * w); ink.push(L(X, Y, p[0], p[1], 'hop')); }
    return [
      { say: 'A full turn is 360°. Imagine it cut into tiny equal turns of 1°.', ink: [arc(X, Y, R, 0, 180, 'axis'), arc(X, Y, R, 180, 359.9, 'axis'), T(X, 30, 'full turn = 360°', 'tick')] },
      { say: 'Here each wedge is a turn of ' + dg(w) + '. Turn the arm ' + n + ' wedges.', ink: [L(X, Y, X + R, Y, 'axis')].concat(ink, [arc(X, Y, 40, 0, a, 'ring')]) },
      { say: n + ' wedges of ' + dg(w) + ' make ' + n + ' × ' + w + ' = ' + dg(a) + '.', ink: [T(X, 330, n + ' × ' + w + '° = ' + a + '°', 'lab good')] }];
  }
  function benchBoard(a) {
    var X = 300, Y = 270, rr = 190;
    return [
      { say: 'Let’s estimate this angle with benchmarks.', ink: [ray(X, Y, 0, rr, 'axis'), ray(X, Y, a, rr, 'axis'), arc(X, Y, 45, 0, a, 'hop')] },
      { say: 'Draw a right angle, 90°, and a straight angle, 180°.', ink: [ray(X, Y, 90, 170, 'hop back'), ray(X, Y, 180, 190, 'hop back'), T(X + 14, 90, '90°', 'tick', 'start'), T(110, Y - 10, '180°', 'tick')] },
      { say: 'The angle is ' + (a < 45 ? 'less than half a right angle' : a < 90 ? 'between 45° and 90°' : a < 135 ? 'between 90° and 135°' : 'between 135° and 180°') + '. It is ' + kindName(a) + '.', ink: [T(X, 40, kindName(a) + ': ' + (a < 90 ? 'less than 90°' : 'between 90° and 180°'), 'small')] },
      { say: 'In fact it is ' + dg(a) + '. Long or short arms would not change that.', ink: [T(a < 90 ? 500 : 120, 150, dg(a), 'big good')] }];
  }
  function drawBoard(t) {
    var X = 300, Y = 268, R = 150, d = P(X, Y, R - 4, t), e = P(X, Y, 210, t);
    return [
      { say: 'Let’s draw an angle of ' + dg(t) + '. Draw the first arm.', ink: [ray(X, Y, 0, 200, 'axis'), { t: 'circle', cx: X, cy: Y, r: 4, cls: 'dotmark' }] },
      { say: 'Line up the protractor: centre on the end of the arm, 0 line along it.', ink: protInk(X, Y, R) },
      { say: 'The 0 on this arm is on the inner scale. Count up that scale to ' + t + '.', ink: scaleInk(X, Y, R, 'inner', 'small', t).concat([ring(X + R - 30, Y - 12, 14)]) },
      { say: 'Put a dot at ' + t + ', then join it to the vertex.', ink: [{ t: 'circle', cx: Math.round(d[0]), cy: Math.round(d[1]), r: 7, cls: 'new' }, L(X, Y, e[0], e[1], 'axis'), arc(X, Y, 40, 0, t, 'ring'), T(t < 90 ? 520 : 80, 90, dg(t), 'big good')] }];
  }
  function addBoard(p1, p2, missing) {
    var X = 300, Y = 270, W = p1 + p2, rr = 200, eq = missing ? W + ' − ' + p1 + ' = ' + p2 : p1 + ' + ' + p2 + ' = ' + W;
    var m1 = P(X, Y, 78, p1 / 2), m2 = P(X, Y, 100, p1 + p2 / 2), mw = P(X, Y, Math.abs(W / 2 - p1) < 10 ? 196 : 150, W / 2);  // past the end of the splitting ray when it runs through the middle
    return [
      { say: missing ? 'The whole angle is ' + dg(W) + ' and one part is ' + dg(p1) + '. What is the other part?' : 'A ray splits an angle into ' + dg(p1) + ' and ' + dg(p2) + '. How big is the whole?', ink: [ray(X, Y, 0, rr, 'axis'), ray(X, Y, W, rr, 'axis'), ray(X, Y, p1, rr - 20, 'hop')] },
      { say: 'Mark the parts and the whole.', ink: [arc(X, Y, 60, 0, p1, 'hop'), arc(X, Y, 85, p1, W, 'hop back'), arc(X, Y, 130, 0, W, 'ring'), T(m1[0], m1[1] + 8, dg(p1), 'small'), T(m2[0], m2[1] + 8, missing ? '?' : dg(p2), 'small red'), T(mw[0], mw[1] + 8, missing ? dg(W) : '?', 'small good')] },
      { say: missing ? 'The part is smaller than the whole, so take away: ' + eq + '.' : 'The parts do not overlap, so add them: ' + eq + '.', ink: [T(300, 40, eq, 'lab good')] },
      { say: missing ? 'Check by adding back: ' + p1 + ' + ' + p2 + ' = ' + W + '.' : 'The whole angle is ' + dg(W) + '.', ink: [T(300, 325, missing ? 'check: ' + p1 + ' + ' + p2 + ' = ' + W : 'whole = ' + dg(W), 'tick')] }];
  }
  function mistakeBoard(a) {
    var body = readBoard(a, false);
    return [{ say: 'Sam says this angle is ' + dg(180 - a) + '. Is he right?', ink: [T(110, 40, 'Sam: ' + dg(180 - a) + ' ?', 'small red')] }]
      .concat(body.slice(0, 4), [{ say: 'Sam read the scale that does not start at 0 on the arm. The estimate says ' + (a < 90 ? 'less' : 'more') + ' than 90°, so it is ' + dg(a) + '.', ink: [T(300, 322, 'Start at the 0 on the arm.', 'lab red')] }]);
  }
  function boardAudit(B) {
    var bad = '';
    B.steps.forEach(function (s) { s.ink.forEach(function (sh) { var xs = [sh.x, sh.x1, sh.x2, sh.cx].filter(function (v) { return v != null; }), ys = [sh.y, sh.y1, sh.y2, sh.cy].filter(function (v) { return v != null; }); if (sh.r != null && sh.cx != null) { xs.push(sh.cx - sh.r, sh.cx + sh.r); ys.push(sh.cy - sh.r, sh.cy + sh.r); } if (xs.some(function (v) { return v < -1 || v > 601 || isNaN(v); }) || ys.some(function (v) { return v < -1 || v > 341 || isNaN(v); })) bad = 'shape off the board'; }); });
    return bad;
  }
  // a whiteboard for a question: similar numbers, never the question's own
  function boardFor(q, R) {
    function other(lo, hi, not) { for (var g = 0; g < 40; g++) { var v = ang5(R, lo, hi, [90]); if (not.indexOf(v) < 0) return v; } return lo; }
    var qa = [q.a, q.t, q.ans, q.W, q.P].filter(function (v) { return v != null; });
    if (q.mk === 'wedge' || q.mk === 'frac' || q.mk === 'count' || q.mk === 'clock') { var w = pickOne([10, 30, 45], R), n = w === 45 ? ri(2, 6, R) : w === 30 ? ri(2, 9, R) : ri(3, 18, R); if (n * w === q.ans) n = n > 2 ? n - 1 : n + 1; return { title: 'Turns in degrees', steps: turnBoard(n, w) }; }
    if (q.mk === 'est' || q.mk === 'kind' || q.mk === 'cmp' || q.mk === 'reason') return { title: 'Benchmark angles', steps: benchBoard(other(20, 160, qa)) };
    if (q.mk === 'draw') return { title: 'Draw an angle', steps: drawBoard(other(20, 160, qa)) };
    if (q.mk === 'add') { var a1 = other(20, 80, qa), a2 = other(20, 80, qa.concat([a1])); return { title: 'Add the parts', steps: addBoard(a1, a2, false) }; }
    if (q.mk === 'miss') { var w1 = other(20, 70, qa), w2 = other(20, 80, qa.concat([w1])); return { title: 'The missing part', steps: addBoard(w1, w2, true) }; }
    if (q.mk === 'mistake') return { title: 'Find the mistake', steps: mistakeBoard(other(25, 70, qa)) };
    return { title: 'Measure with a protractor', steps: readBoard(other(20, 160, qa), (q.level || 1) >= 2 && R() < 0.5) };
  }

  window.G23G4A = { ri: ri, pickOne: pickOne, shuffle: shuffle, pick: pick, dg: dg, tip: tip, PR: PR, html: html, reveal: reveal, M: M, audit: audit, boardAudit: boardAudit, boardFor: boardFor,
    readBoard: readBoard, turnBoard: turnBoard, benchBoard: benchBoard, drawBoard: drawBoard, addBoard: addBoard, mistakeBoard: mistakeBoard };
})();
