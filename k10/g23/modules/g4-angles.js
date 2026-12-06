/* Module: Measuring angles (g4-angles, Grade 4, 4.MD.5, 4.MD.6 and 4.MD.7). An angle as a turn measured in one-degree
   turns (1/360 of a full turn); the benchmarks 45°, 90°, 180°, 270° and 360°; measuring with a protractor; drawing an
   angle of a given size; angles add, with missing parts in diagrams and stories. Follows the Grade 4 angles section of
   curriculum/k10/MANIPULATIVES-RESEARCH.md and builds on Grade 3 lines, rays and right angles (ge-lines-angles).
   Representations, in this order: turning in stories (a door, a clock hand, a skateboard), the angle maker that sweeps
   (g23/protractor.js: one arm turns about the vertex, the degrees written live), wedges of a circle (10° wedges, then
   one-degree wedges), the protractor as a ruler bent into a circle (it must be moved and turned into place; the scale
   that starts at 0 on the lined-up arm is highlighted once it is aligned), then part-whole angle diagrams (a ray splits
   an angle into labelled parts) and equations.
   The detective separates the research's tags: arm-length (longer arms look bigger), wrong-scale (130° for 50°),
   misaligned (centre off the vertex, or the arm on 10 or 20 and no counting from it), orientation (a tilted angle
   looks different), add-not-subtract (90° and 35° → 125° for a missing part) and turn-units (a quarter turn = 25°).
   Contexts: a door at AISR, the minute hand of the clock tower in Makkah, a skateboard in Riyadh, a robot in the
   maker space, a camel's head turning in Al-Ula; a lighthouse in Cape Town, a skate park in Melbourne and a paper crane
   in Tokyo for transfer. Wording is our own.
   Every dial answer is computed from its numbers and re-derived by g23/tools/validate.js (data.calc or data.value);
   tool answers are checked by the tool's own model (G23Tools.protractor.state). */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function w3(n) { var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' '); }
  function words(n) { if (!n) return 'zero'; var th = Math.floor(n / 1000), r = n % 1000, out = []; if (th) out.push(w3(th) + ' thousand'); if (r) out.push(w3(r)); return out.join(' '); }
  function sp(c) {
    return c.replace(/Al-Ula/g, 'al-OO-la').replace(/AISR/g, 'A I S R').replace(/(\d+)°/g, function (m, d) { return d + (d === '1' ? ' degree' : ' degrees'); })
      .replace(/=\s*\?/g, ' equals what?').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ')
      .replace(/\d+/g, function (m) { return words(+m); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!])/g, '$1').trim();
  }
  function Q(c, s) { var t = s || sp(c); return t === c ? S(c) : S(c, t); }
  function cyc(list, k) { var n = list.length, out = []; for (var i = 0; i < n; i++) out.push(list[(i - k + n * 3) % n]); return { choices: out, ans: k % n, at: function (j) { return (k + j) % n; } }; }
  function dg(v) { return v + '°'; }
  var D3 = { places: ['h', 't', 'o'] };
  // still pictures (the components load before the module in the browser; the validator has no DOM, so guard)
  function PR(o) { return window.G23Fig && G23Fig.protractor ? G23Fig.protractor(o) : ''; }
  function two(a, b, la, lb) { return '<div style="display:flex;gap:10px;justify-content:center;align-items:flex-end;flex-wrap:wrap"><div style="flex:1 1 150px;max-width:260px;text-align:center"><b style="font-size:20px">' + la + '</b>' + a + '</div><div style="flex:1 1 150px;max-width:260px;text-align:center"><b style="font-size:20px">' + lb + '</b>' + b + '</div></div>'; }
  function eqFig(t) { return '<div class="g23-eq">' + t + '</div>'; }
  function wordsFig(t) { return '<p class="pv-words">' + t + '</p>'; }
  function shop(items) { return '<div class="pv-shop">' + items.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span><b>' + x[1] + '</b>' + x[2] + '</div>'; }).join('') + '</div>'; }
  function ok(st) { return st && (st.mode === 'turn' || st.mode === 'split'); }

  /* ---------- turns and one-degree turns ---------- */
  function turnFrac(name, deg, wrong, k, support) {
    var c = cyc([dg(deg), dg(wrong[0]), dg(wrong[1])], k);
    var it = { group: 'turn', dim: 'concept', claim: 'turn', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: PR({ a: deg, max: 360, readout: false }) },
      say: Q('A full turn is 360°. ~~ How many degrees is ' + name + '?'), detect: function (i) { return i === c.at(1) ? ['turn-units'] : ['slip']; } };
    if (!support) { it.peek = { html: PR({ a: deg, max: 360, wedges: 10, strip: '360° ÷ ' + (360 / deg) + ' = ?' }) }; it.peekLabel = 'Show me the wedges'; }
    else { it.support = true; it.fig = { html: PR({ a: deg, max: 360, wedges: 10, readout: false, strip: '360° ÷ ' + (360 / deg) + ' = ?' }) }; it.say = Q('A full turn is 360°. ~ ' + name.charAt(0).toUpperCase() + name.slice(1) + ' is 360° ÷ ' + (360 / deg) + '. ~~ How many degrees is that?'); }
    return it;
  }
  function wedgeDial(n, w, support) {
    var a = n * w, it = { group: 'turn', dim: 'procedure', claim: 'turn', kind: 'dial', ans: a, data: { calc: [n, '×', w] }, dial: D3, fig: { html: PR({ a: a, max: a > 180 ? 360 : 180, wedges: w, readout: false }) },
      say: Q('This angle is made of ' + n + ' wedges. ~ Each wedge is a turn of ' + dg(w) + '. ~~ How big is the angle?'), detect: function (v) { return v === n ? ['turn-units'] : ['slip']; } };
    if (support) { it.support = true; it.say = Q(n + ' wedges of ' + dg(w) + ': ~ ' + n + ' × ' + w + ' = ?'); }
    return it;
  }
  function clockDial(min, support) {
    var parts = 60 / min, a = 360 / parts, it = { group: 'turn', dim: 'concept', claim: 'turn', kind: 'dial', ans: a, data: { calc: [360, '÷', parts] }, dial: D3, fig: { html: shop([['🕰️', '60 minutes', 'a full turn: 360°'], ['⏱️', min + ' minutes', '?']]) },
      say: Q('The minute hand of the clock tower in Makkah ~ makes a full turn in 60 minutes. ~~ How many degrees does it turn in ' + min + ' minutes?', 'The minute hand of the clock tower in Makkah makes a full turn in sixty minutes. How many degrees does it turn in ' + words(min) + ' minutes?'),
      detect: function (v) { return v === min || v === 100 / parts ? ['turn-units'] : ['slip']; } };
    if (!support) { it.peek = { html: PR({ a: a, max: 360, wedges: 30, readout: false, strip: 'a full turn in ' + parts + ' equal parts' }) }; it.peekLabel = 'Show me a picture'; }
    return it;
  }
  function turnTool(target, say) {
    return { group: 'turn', dim: 'procedure', claim: 'turn', kind: 'tool', tool: 'protractor', cfg: { a: 0, max: 360, wedges: 10 }, check: function (st) { return ok(st) && st.a === target; }, example: { a: target },
      detect: function () { return ['slip']; }, diag: function (st) { return !ok(st) ? null : Q('That is ' + dg(st.a) + '. ~ You need ' + dg(target) + '.'); }, say: Q(say) };
  }
  function microTurn() {
    return { group: 'turn', dim: 'concept', support: true, micro: true, microFor: ['turn-units'], screens: [
      { kind: 'talk', fig: { html: PR({ a: 90, max: 360, wedges: 10, strip: true }) }, say: Q('A full turn is cut into 360 tiny equal turns. ~ Each one is 1°. ~ A quarter turn is 360 ÷ 4 = 90°, ~ not 25°. ~ Here it is in wedges of 10°: ~ 9 wedges, 90°.') },
      { kind: 'dial', fig: { html: PR({ a: 180, max: 360, wedges: 10, readout: false }) }, ans: 180, data: { calc: [360, '÷', 2] }, dial: D3, say: Q('A half turn. ~ How many degrees?'), done: Q('360 ÷ 2 = 180°. ~ A half turn makes a straight line.') }
    ] };
  }

  /* ---------- benchmarks: how big is it, about? ---------- */
  function benchChoose(a, base, k, support) {
    var c = cyc([dg(a), dg(180 - a), dg(a < 90 ? a + 90 : a - 90)], k);
    var it = { group: 'bench', dim: 'concept', claim: 'bench', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: PR({ a: a, base: base, readout: false }) },
      say: Q('Compare it with a right angle. ~~ About how big is this angle?'), detect: function (i) { return i === c.at(1) ? ['wrong-scale'] : ['slip']; } };
    if (!support) { it.peek = { html: PR({ a: a, base: base, readout: false, ghost: [90, 180] }) }; it.peekLabel = 'Show me a right angle'; }
    else { it.support = true; it.fig = { html: PR({ a: a, base: base, readout: false, ghost: [90, 180] }) }; it.say = Q('The dashed lines show 90° and 180°. ~ Is the angle ' + (a < 90 ? 'less' : 'more') + ' than a right angle? ~~ About how big is it?'); }
    return it;
  }
  function armsChoose(aA, aB, k) { // A turns less but has long arms; B turns more with short arms
    var c = cyc(['B', 'A', 'They are the same'], k);
    return { group: 'bench', dim: 'concept', claim: 'bench', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: two(PR({ a: aA, readout: false, compact: true }), PR({ a: aB, arms: [0.42, 0.38], readout: false, compact: true }), 'A', 'B') },
      peek: { html: two(PR({ a: aA, compact: true }), PR({ a: aB, arms: [0.42, 0.38], compact: true }), 'A', 'B') }, peekLabel: 'Show me the degrees',
      say: Q('Which angle is bigger: ~ A or B?'), detect: function (i) { return i === c.at(1) ? ['arm-length'] : i === c.at(2) ? ['arm-length'] : ['slip']; } };
  }
  function tiltChoose(a, base, k) {
    var c = cyc([dg(a), 'More than ' + dg(a), 'You can only tell when it is level'], k);
    return { group: 'bench', dim: 'concept', claim: 'bench', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: two(PR({ a: a, compact: true }), PR({ a: a, base: base, readout: false, compact: true }), 'A', 'B') },
      say: Q('Angle A is ' + dg(a) + '. ~ B is the same turn, ~ tipped over. ~~ How big is B?'), detect: function (i) { return i === c.ans ? ['slip'] : ['orientation']; } };
  }
  function kindChoose(a, base, k) {
    var c = cyc(a === 90 ? ['Right', 'Acute', 'Obtuse'] : a < 90 ? ['Acute', 'Right', 'Obtuse'] : ['Obtuse', 'Right', 'Acute'], k);
    return { group: 'bench', dim: 'concept', claim: 'bench', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: PR({ a: a, base: base, readout: false }) }, peek: { html: PR({ a: a, base: base, readout: false, ghost: [90] }) }, peekLabel: 'Show me a right angle',
      say: Q('Is this angle acute, right or obtuse?'), detect: function (i) { return i === c.ans ? ['slip'] : base % 90 ? ['orientation'] : ['slip']; } };
  }
  function microBench() {
    return { group: 'bench', dim: 'concept', support: true, micro: true, microFor: ['arm-length', 'orientation'], screens: [
      { kind: 'talk', fig: { html: two(PR({ a: 60, compact: true }), PR({ a: 60, base: 120, arms: [0.45, 0.45], compact: true }), 'A', 'B') }, say: Q('The size of an angle is how far one arm turns. ~ Short arms, ~ long arms, ~ level or tipped over: ~ both of these turn 60°. ~ Arm length and the way it faces do not change the turn.') },
      { kind: 'choose', fig: { html: two(PR({ a: 50, readout: false, compact: true }), PR({ a: 80, arms: [0.4, 0.4], base: 40, readout: false, compact: true }), 'A', 'B') }, choices: ['B', 'A'], ans: 0, say: Q('Which angle turns more?'), hint: Q('Look at the opening, ~ not the arms.'), right: Q('B turns more: ~ 80° against 50°.') }
    ] };
  }

  /* ---------- measuring with a protractor ---------- */
  function readItem(a, o, support) {
    o = o || {}; var how = o.how || 'inner', base = o.base || 0, dir = o.dir || 'ccw', cfg = { a: a, base: base, dir: dir, prot: how, readout: false, noRing: true };
    var it = { group: 'measure', dim: 'procedure', claim: 'measure', kind: 'dial', ans: a, data: { value: a }, dial: D3, fig: { html: PR(cfg) },
      say: Q('The protractor is lined up. ~~ How big is the angle?'), detect: function (v) { return v === 180 - a ? ['wrong-scale'] : ['slip']; } };
    if (!support) { it.peek = { html: PR(Object.assign({}, cfg, { noRing: false, strip: 'Start at the ringed 0 and count up.' })) }; it.peekLabel = 'Show me where to start'; }
    else { it.support = true; it.fig = { html: PR(Object.assign({}, cfg, { noRing: false })) }; it.say = Q('The 0 on the arm is ringed in green. ~ Start there ~ and count up that scale ~ to the other arm. ~~ How big is the angle?'); }
    return it;
  }
  function shiftItem(a, off) { // the protractor is centred, but the base arm sits on another mark
    return { group: 'measure', dim: 'procedure', claim: 'measure', kind: 'dial', ans: a, data: { calc: [a + off, '-', off] }, dial: D3, fig: { html: PR({ a: a, prot: { x: 0, y: 0, rot: -off }, readout: false }) },
      peek: { html: PR({ a: a, prot: { x: 0, y: 0, rot: -off }, readout: false, strip: 'One arm is on ' + off + ', the other on ' + (a + off) + '.' }) }, peekLabel: 'Show me a hint',
      say: Q('Omar did not put the 0 on the arm: ~ the arm is on ' + off + '. ~~ How big is the angle?'), detect: function (v) { return v === a + off ? ['misaligned'] : v === 180 - a - off || v === 180 - a ? ['wrong-scale'] : ['slip']; } };
  }
  function scaleChoose(a, o, k) {
    o = o || {}; var c = cyc([dg(a), dg(180 - a)], k);
    return { group: 'measure', dim: 'concept', claim: 'measure', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: PR({ a: a, base: o.base || 0, dir: o.dir || 'ccw', prot: o.how || 'inner', readout: false, noRing: true }) },
      peek: { html: PR({ a: a, base: o.base || 0, dir: o.dir || 'ccw', readout: false, ghost: [90] }) }, peekLabel: 'Show me a right angle',
      say: Q('The other arm crosses ' + a + ' and ' + (180 - a) + '. ~~ Which is the angle?'), detect: function (i) { return i === c.ans ? ['slip'] : ['wrong-scale']; } };
  }
  function alignItem(a, o) {
    o = o || {};
    return { group: 'measure', dim: 'procedure', claim: 'measure', kind: 'tool', tool: 'protractor', cfg: { a: a, base: o.base || 0, dir: o.dir || 'ccw', fixed: true, protractor: true, readout: false },
      check: function (st) { return ok(st) && st.aligned; }, example: { prot: 'inner' },
      detect: function (st) { return st && st.centred === false ? ['misaligned'] : ['slip']; },
      diag: function (st) { return !ok(st) ? null : !st.centred ? Q('Put the centre mark on the vertex.') : st.onArm === 'away' ? Q('Turn it over: ~ the angle must sit under the scale.') : Q('Now turn it so the 0 line lies along one arm.'); },
      say: Q(o.say || 'Line up the protractor: ~ drag it so its centre mark is on the vertex, ~ then turn it so the 0 line lies along an arm.'), done: o.done };
  }
  function microMeasure() {
    return { group: 'measure', dim: 'procedure', support: true, micro: true, microFor: ['wrong-scale', 'misaligned'], screens: [
      { kind: 'talk', fig: { html: PR({ a: 50, prot: 'inner', strip: true }) }, say: Q('A protractor is a ruler bent into a circle. ~ Like a ruler, ~ start at 0. ~ Centre on the vertex, ~ 0 line on one arm. ~ Read the scale that starts at 0 on that arm: ~ here the blue one. ~ It says 50°. ~ The other scale says 130°, ~ but this angle is less than a right angle.') },
      { kind: 'dial', fig: { html: PR({ a: 40, base: 180, dir: 'cw', prot: 'outer', readout: false }) }, ans: 40, data: { value: 40 }, dial: D3, say: Q('This arm points left. ~ Start at the ringed 0. ~ How big is the angle?'), done: Q('40°. ~ It is less than a right angle, ~ so 140° could not be right.') }
    ] };
  }

  /* ---------- drawing an angle of a given size ---------- */
  function drawTool(t, aligned, support) {
    var it = { group: 'draw', dim: 'procedure', claim: 'draw', kind: 'tool', tool: 'protractor', cfg: { a: t > 90 ? 20 : 150, protractor: aligned ? { x: 0, y: 0, rot: 0 } : true, readout: false },
      check: function (st) { return ok(st) && Math.abs(st.a - t) <= 1; }, example: { a: t, prot: 'inner' },
      detect: function (st) { return st && st.a != null && Math.abs(st.a - (180 - t)) <= 1 ? ['wrong-scale'] : ['slip']; },
      diag: function (st) { return !ok(st) ? null : Math.abs(st.a - (180 - t)) <= 1 ? Q('That is ' + t + ' on the other scale. ~ Use the scale that starts at 0 on the bottom arm.') : !st.aligned ? Q('Line up the protractor first.') : Q('Not yet. ~ Find ' + t + ' on the scale that starts at 0 on the bottom arm.'); },
      say: Q((aligned ? 'The protractor is lined up. ~ ' : 'Line up the protractor, ~ then ') + 'turn the arm to make an angle of ' + dg(t) + '.') };
    if (support) { it.support = true; it.cfg.protractor = { x: 0, y: 0, rot: 0 }; it.say = Q('The protractor is lined up. ~ The blue scale starts at 0 on the bottom arm. ~ Count up to ' + t + ' ~ and turn the arm there.'); }
    return it;
  }
  function drawChoose(t, k) {
    var c = cyc(['At ' + t + ' on the blue inner scale', 'At ' + t + ' on the orange outer scale', 'At ' + (180 - t) + ' on the blue inner scale'], k);
    return { group: 'draw', dim: 'concept', claim: 'draw', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: PR({ a: 0, prot: 'inner', readout: false, noRing: true }) },
      peek: { html: PR({ a: 0, prot: 'inner', readout: false }) }, peekLabel: 'Show me where to start',
      say: Q('Kai drew the first arm and lined up the protractor. ~ He wants ' + dg(t) + '. ~~ Where does he put his dot?'), detect: function (i) { return i === c.ans ? ['slip'] : ['wrong-scale']; } };
  }
  function microDraw() {
    return { group: 'draw', dim: 'procedure', support: true, micro: true, microFor: ['wrong-scale'], screens: [
      { kind: 'talk', fig: { html: PR({ a: 70, prot: 'inner', dot: 70, strip: true }) }, say: Q('To draw 70°: ~ draw one arm, ~ line up the protractor, ~ find the 0 on that arm. ~ Count up that scale to 70 ~ and put a dot. ~ Join the dot to the vertex.') },
      { kind: 'tool', tool: 'protractor', cfg: { a: 150, protractor: { x: 0, y: 0, rot: 0 }, readout: false }, check: function (st) { return ok(st) && Math.abs(st.a - 40) <= 1; }, example: { a: 40, prot: 'inner' },
        diag: function () { return Q('Count up the blue scale from 0 to 40.'); }, say: Q('Turn the arm to make 40°.'), done: Q('40°: ~ just under half a right angle.') }
    ] };
  }

  /* ---------- angles add ---------- */
  function split(whole, p1, hide, extra) { return PR(Object.assign({ mode: 'split', whole: whole, ray: p1, hide: hide }, extra || {})); }
  function addDial(p1, p2, support) {
    var it = { group: 'add', dim: 'procedure', claim: 'add', kind: 'dial', ans: p1 + p2, data: { calc: [p1, '+', p2] }, dial: D3, fig: { html: split(p1 + p2, p1, ['whole']) },
      say: Q('A ray splits the angle into ' + dg(p1) + ' and ' + dg(p2) + '. ~~ How big is the whole angle?'), detect: function (v) { return v === Math.abs(p1 - p2) ? ['add-not-subtract'] : ['slip']; } };
    if (support) { it.support = true; it.fig = { html: split(p1 + p2, p1, ['whole'], { strip: true }) }; it.say = Q('The parts add to the whole: ~ ' + p1 + ' + ' + p2 + ' = ?'); }
    return it;
  }
  function addTool(whole, target) {
    return { group: 'add', dim: 'procedure', claim: 'add', kind: 'tool', tool: 'protractor', cfg: { mode: 'split', whole: whole, ray: target > whole / 2 ? 10 : whole - 10 }, check: function (st) { return ok(st) && st.p1 === target; }, example: { ray: target },
      detect: function () { return ['slip']; }, diag: function (st) { return !ok(st) ? null : Q('The blue part is ' + dg(st.p1) + '. ~ You need ' + dg(target) + '.'); },
      say: Q('The whole angle is ' + dg(whole) + '. ~ Turn the ray so the blue part is ' + dg(target) + '. ~ Watch the other part.'), done: Q(target + ' + ' + (whole - target) + ' = ' + whole + '. ~ The parts always add to the whole.') };
  }
  function addStory(a, b, say, fig) {
    return { group: 'add', dim: 'concept', claim: 'add', kind: 'dial', ans: a + b, data: { calc: [a, '+', b] }, dial: D3, fig: { html: fig }, peek: { html: split(a + b, a, ['whole']) }, peekLabel: 'Show me a picture',
      say: Q(say), detect: function (v) { return v === Math.abs(a - b) ? ['add-not-subtract'] : ['slip']; } };
  }
  function microAdd() {
    return { group: 'add', dim: 'procedure', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: split(90, 35, [], { strip: true }) }, say: Q('A ray splits a right angle into two parts. ~ 35° and 55°. ~ The parts do not overlap, ~ so they add to the whole: ~ 35 + 55 = 90.') },
      { kind: 'dial', fig: { html: split(110, 70, ['whole']) }, ans: 110, data: { calc: [70, '+', 40] }, dial: D3, say: Q('70° and 40°. ~ How big is the whole?'), done: Q('70 + 40 = 110°.') }
    ] };
  }

  /* ---------- the missing part ---------- */
  function missDial(whole, part, say, support) {
    var it = { group: 'missing', dim: 'procedure', claim: 'missing', kind: 'dial', ans: whole - part, data: { calc: [whole, '-', part] }, dial: D3, fig: { html: split(whole, part, ['p2']) },
      say: Q(say || 'The whole angle is ' + dg(whole) + '. ~ One part is ' + dg(part) + '. ~~ How big is the other part?'), detect: function (v) { return v === whole + part ? ['add-not-subtract'] : ['slip']; } };
    if (!support) { it.peek = { html: wordsFig(part + ' + ? = ' + whole) }; it.peekLabel = 'Show me an equation'; }
    else { it.support = true; it.fig = { html: split(whole, part, ['p2'], { strip: true }) }; it.say = Q('Whole take away the part: ~ ' + whole + ' − ' + part + ' = ?'); }
    return it;
  }
  function missChoose(whole, part, k) {
    var c = cyc([whole + ' − ' + part, whole + ' + ' + part, part + ' − ' + whole], k);
    return { group: 'missing', dim: 'concept', claim: 'missing', kind: 'choose', choices: c.choices, ans: c.ans, fig: { html: split(whole, part, ['p2']) },
      say: Q('Which finds the missing part?'), detect: function (i) { return i === c.at(1) ? ['add-not-subtract'] : ['slip']; } };
  }
  function missStory(whole, part, say, fig, o) {
    o = o || {};
    var it = { group: 'missing', dim: 'concept', claim: 'missing', kind: 'dial', ans: whole - part, data: { calc: [whole, '-', part] }, dial: D3, fig: { html: fig },
      peek: { html: split(whole, part, ['p2']) }, peekLabel: 'Show me a picture', say: Q(say), detect: function (v) { return v === whole + part ? ['add-not-subtract'] : ['slip']; } };
    if (o.transfer) { it.claim = 'apply'; delete it.dim; it.group = 'context'; }
    return it;
  }
  function microMissing() {
    return { group: 'missing', dim: 'concept', support: true, micro: true, microFor: ['add-not-subtract'], screens: [
      { kind: 'talk', fig: { html: split(90, 35, ['p2'], { strip: true }) }, say: Q('The whole is 90°. ~ One part is 35°. ~ The missing part is smaller than the whole, ~ so we take away: ~ 90 − 35 = 55. ~ 125° would be bigger than the whole angle! ~ Check: ~ 35 + 55 = 90.') },
      { kind: 'dial', fig: { html: split(180, 120, ['p2']) }, ans: 60, data: { calc: [180, '-', 120] }, dial: D3, say: Q('A straight angle is 180°. ~ One part is 120°. ~ What is the other part?'), done: Q('180 − 120 = 60°. ~ Check: ~ 120 + 60 = 180.') }
    ] };
  }

  /* ---------- more than one way (the Flexible dimension) ---------- */
  function flexRead(a) {
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'dial', fig: { html: PR({ a: a, prot: 'inner', readout: false }) }, ans: a, data: { value: a }, dial: D3, say: Q('Read the angle from the bottom arm.'), detect: function (v) { return v === 180 - a ? ['wrong-scale'] : ['slip']; } },
      { kind: 'dial', fig: { html: PR({ a: a, prot: 'outer', readout: false }) }, ans: a, data: { value: a }, dial: D3, say: Q('Now Lina lines up the other arm. ~ Read the angle again.'), detect: function (v) { return v === 180 - a ? ['wrong-scale'] : ['slip']; }, done: Q('The same angle, ~ ' + dg(a) + ', ~ from either arm. ~ Each arm has its own 0.') }
    ] };
  }
  function flexParts(a) {
    var c = cyc([dg(a), dg(180 - a)], 1);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'dial', fig: { html: split(a, 90, ['whole']) }, ans: a, data: { calc: [90, '+', a - 90] }, dial: D3, say: Q('A right angle and ' + dg(a - 90) + ' more. ~~ How big is the whole?'), detect: function () { return ['slip']; } },
      { kind: 'choose', fig: { html: PR({ a: a, prot: 'inner', readout: false, noRing: true }) }, choices: c.choices, ans: c.ans, say: Q('Now measure the same angle with a protractor. ~~ What does it show?'), detect: function (i) { return i === c.ans ? ['slip'] : ['wrong-scale']; }, right: Q('Both ways give ' + dg(a) + '.') }
    ] };
  }
  function flexSupport() {
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', kind: 'choose', support: true, fig: { html: two(PR({ a: 120, prot: 'inner', compact: true }), split(120, 90, [], { compact: true }), 'Protractor', '90° + 30°') }, choices: ['Yes: both are 120°', 'No'], ans: 0,
      say: Q('One way measures 120° with a protractor. ~ The other adds 90° + 30°. ~~ Do they agree?'), detect: function () { return ['slip']; } };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: '<div class="ad-ways"><div><b>Turn it</b>the arm turns 135 one-degree turns</div><div><b>Measure it</b>the protractor reads 135°</div><div><b>Add parts</b>90° + 45° = 135°</div></div>' },
        say: Q('Three ways to see 135°. ~ Turn the arm, ~ read a protractor, ~ or add a right angle and half a right angle. ~ They all agree.') },
      { kind: 'choose', fig: { html: split(135, 90, []) }, choices: ['90° + 45°', '90° + 135°', '180° + 45°'], ans: 0, say: Q('Which parts make 135°?'), hint: Q('A right angle and half a right angle.'), right: Q('Yes! ~ 90 + 45 = 135.') }
    ] };
  }

  G23.module({
    id: 'g4-angles', title: 'Measuring angles', grade: '4', strand: 'Measurement and geometry', icon: '📐', retainGroups: ['bench', 'measure', 'missing'],
    claims: {
      'turn': 'Sees an angle as a turn, measured in one-degree turns (a full turn is 360°)',
      'bench': 'Knows the benchmark angles (45°, 90°, 180°, 270°, 360°) and estimates against them, whatever the arm length or tilt',
      'measure': 'Measures an angle with a protractor: centre on the vertex, 0 line on an arm, the scale that starts at 0',
      'draw': 'Draws an angle of a given size with a protractor',
      'add': 'Adds the parts of an angle to find the whole',
      'missing': 'Finds a missing part by subtracting from the whole, in diagrams and stories',
      'apply': 'Uses angles in new situations (clocks, doors, turns, roads)',
      'flexible': 'Finds the same angle in two ways: either arm of the protractor, parts added, a turn'
    },
    misconceptions: {
      'arm-length': { label: 'Thinks longer arms make a bigger angle', foundational: true, warmup: 'g4a-arms' },
      'wrong-scale': { label: 'Reads the wrong protractor scale (130° for a 50° angle)', foundational: true, warmup: 'g4a-scale' },
      'misaligned': { label: 'Does not line up the protractor (centre off the vertex, or the arm not on 0)', foundational: true, warmup: 'g4a-scale' },
      'orientation': { label: 'Thinks a tilted angle has a different size', warmup: 'g4a-arms' },
      'add-not-subtract': { label: 'Adds instead of subtracting for a missing part (90° and 35° → 125°)', warmup: 'g4a-missing' },
      'turn-units': { label: 'Uses the wrong units for a turn (a quarter turn = 25°)', warmup: 'g4a-arms' }
    },
    probes: {
      'arm-length': { confirm: [0], screen: { kind: 'choose', fig: { html: two(PR({ a: 45, compact: true }), PR({ a: 45, arms: [0.4, 0.4], compact: true }), 'A', 'B') }, say: Q('Quick question. ~ Both angles are 45°. ~ Is A bigger because its arms are longer?'), choices: ['Yes', 'No: they turn the same'], ans: 1 } },
      'wrong-scale': { confirm: [0], screen: { kind: 'choose', fig: { html: PR({ a: 30, readout: false }) }, say: Q('Quick question. ~ Could this angle be 150°?'), choices: ['Yes', 'No: it is less than a right angle'], ans: 1 } },
      'misaligned': { confirm: [0], screen: { kind: 'choose', fig: { html: PR({ a: 60, prot: { x: 28, y: 0, rot: 0 }, readout: false }) }, say: Q('Quick question. ~ Is this protractor ready to read?'), choices: ['Yes', 'No: the centre is not on the vertex'], ans: 1 } },
      'orientation': { confirm: [1], screen: { kind: 'choose', say: Q('Quick question. ~ You turn a 90° corner on its side. ~ How big is it now?'), choices: ['90°', 'Less than 90°', 'More than 90°'], ans: 0 } },
      'add-not-subtract': { confirm: [0], screen: { kind: 'choose', fig: { html: split(90, 60, ['p2']) }, say: Q('Quick question. ~ The whole is 90°, ~ one part is 60°. ~ Is the other part 150°?'), choices: ['Yes', 'No: a part is smaller than the whole'], ans: 1 } },
      'turn-units': { confirm: [0], screen: { kind: 'choose', say: Q('Quick question. ~ How many degrees in a full turn?'), choices: ['100°', '360°', '180°'], ans: 1, alt: { 2: 'turn-units' } } }
    },
    warmups: {
      'g4a-scale': { title: 'Is it 50° or 130°?', skill: 'g4-angles',
        demo: { tool: 'protractor', cfg: { a: 50, fixed: true, protractor: true, readout: false } },
        launch: 'Draw a 50° angle on the board with a protractor over it. Ask: "Sam says 130°. Lina says 50°. Who is right?" Thumbs up for each.',
        steps: ['Take votes before measuring.', 'Estimate first: is it more or less than a right angle?', 'On the tool, line up the protractor. Point to the 0 on the bottom arm and follow that scale: 50°.'],
        talk: ['How do you know which scale to read?', 'Why does a protractor have two scales?'],
        listen: 'Listen for "start at 0 on the arm" and for an estimate used as a check.' },
      'g4a-arms': { title: 'Which angle is bigger?', skill: 'g4-angles',
        demo: { tool: 'protractor', cfg: { a: 40, max: 360, wedges: 10 } },
        launch: 'Draw a 40° angle with long arms and a 70° angle with short arms, tilted. Ask: "Which angle is bigger?"',
        steps: ['Take votes.', 'Turn the arm on the tool from 0 to 40°, then to 70°. The arm does not get longer: the turn grows.', 'Ask a student to show both turns with their arms.'],
        talk: ['What makes an angle bigger?', 'Does turning the page change the angle?'],
        listen: 'Listen for "how far it turns", not "how long the lines are".' },
      'g4a-missing': { title: '90° and 35°: what is missing?', skill: 'g4-angles',
        demo: { tool: 'protractor', cfg: { mode: 'split', whole: 90, ray: 35, hide: ['p2'] } },
        launch: 'Show a right angle split by a ray, one part marked 35°. Ask: "How big is the other part?" Collect answers: 55°, 125°.',
        steps: ['Ask which answer is bigger than the whole angle.', 'Move the ray on the tool: the two parts always add to 90°.', 'Write 35 + ? = 90 and 90 − 35 = ?.'],
        talk: ['When do you add and when do you take away?', 'How can you check a missing part?'],
        listen: 'Listen for "the part must be smaller than the whole" and for checking by adding back.' }
    },
    fb: {
      right: [Q('Yes! ~ That\'s it.'), Q('You got it!'), Q('Well done!')],
      tryAgain: Q('Not quite. ~ Have another try.'),
      onePlace: Q('Try one step at a time.'),
      reveal: Q('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: Q('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: Q('Here is one way. ~ Take a look.'),
      slip: Q('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: Q('Check each place.'), packOnes: Q('Check the ones.'), packTens: Q('Check the tens.'),
      checkH: Q('Check the hundreds.'), checkT: Q('Check the tens.'), checkO: Q('Check the ones.'), zeroTens: Q('The tens digit is zero.'), zeroOnes: Q('The ones digit is zero.'),
      dialHint: Q('Not quite. ~ Compare it with a right angle first.'),
      solveHint: Q('Not quite. ~ Picture the turn.'),
      switchAsk: Q('Yes! ~ Now show it a different way.'), switchAskTool: Q('Yes! ~ Now show it with a tool.'), switchDifferent: Q('Try a different way.'), switchLand: Q('Use the tool to reach the answer, ~ then check.'), switchDone: Q('Two different ways!'),
      howAsk: Q('You did it without a tool! ~ How did you work it out?'), howThanks: Q('Thank you for telling me how you did it.'),
      sameWay: Q('You already found that way.'), anotherWay: Q('Another way! ~ Keep going.'),
      noteTry: Q('Try another word.'), notesDone: Q('Your notes are complete! ~ You wrote them yourself.'),
      probeThanks: Q('Thank you! ~ That helps me understand your thinking.'),
      finished: Q('You did it! ~ Look at everything you can do.'),
      timeUp: Q('Time is up for today! ~ Your work is saved. ~ Look at what you showed.'),
      retainIntro: Q('Welcome back! ~ Let\'s see what you remember. ~ Just a few questions.')
    },
    parts: [
      /* 1. challenge: two angles, before any teaching */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: two(PR({ a: 40, readout: false, compact: true }), PR({ a: 70, base: 25, arms: [0.42, 0.38], readout: false, compact: true }), 'A', 'B') },
          say: Q('Omar says angle A is bigger: ~ its lines are longer. ~ Lina says B is bigger. ~~ Who is right?'), choices: ['Omar', 'Lina', 'Not sure'], after: Q('Let\'s find out what makes an angle big.') },
        { kind: 'talk', fig: { html: two(PR({ a: 40, compact: true }), PR({ a: 70, base: 25, arms: [0.42, 0.38], compact: true }), 'A', 'B') }, say: Q('An angle is a turn. ~ B turns 70°, ~ A turns only 40°. ~ The length of the lines does not matter. ~ Lina is right.') }
      ] },

      /* 2. explore: the angle maker, a full turn in wedges */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'protractor', cfg: { a: 30, max: 360, wedges: 10 }, example: { a: 180 },
          goal: function (st) { return ok(st) && st.a >= 180; },
          say: Q('This is an angle maker. ~ Drag the arm, ~ or tap the buttons, ~ to turn it. ~ Each wedge is a turn of 10°. ~ Turn it at least half way round.'),
          goalSay: Q('A half turn is 180°: ~ a straight angle. ~ A full turn is 360°.') }
      ] },

      /* 3. discover: a quarter turn; one-degree turns; arms do not matter; lining up */
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: { html: PR({ a: 90, max: 360, readout: false }) }, say: Q('A full turn is 360°. ~~ How many degrees is a quarter turn?'), choices: ['25°', '90°', 'Not sure'], after: Q('Let\'s turn it and see.') },
        { kind: 'tool', ev: 'visual', claim: 'turn', tool: 'protractor', cfg: { a: 0, max: 360, wedges: 10 }, check: function (st) { return ok(st) && st.a === 90; }, example: { a: 90 },
          diag: function (st) { return Q('That is ' + dg(st.a) + '. ~ A quarter turn makes a square corner.'); }, say: Q('Make a quarter turn: ~ a square corner.'), done: Q('9 wedges of 10°: ~ 90°. ~ A right angle is a quarter turn.') },
        { kind: 'choose', ev: 'visual', claim: 'turn', fig: { html: PR({ a: 6, max: 30, wedges: 1 }) }, say: Q('Each tiny wedge is a turn of 1°. ~~ How many one-degree turns make this angle?'), choices: ['6', '1', '60'], ans: 0,
          hint: Q('Count the wedges.'), right: Q('6 one-degree turns: ~ 6°. ~ There are 360 of them in a full turn.') },
        { kind: 'choose', ev: 'visual', claim: 'bench', fig: { html: two(PR({ a: 60, compact: true }), PR({ a: 60, base: 110, arms: [0.45, 0.4], compact: true }), 'A', 'B') }, say: Q('Always, sometimes or never? ~ Longer arms make a bigger angle.'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 2, hint: Q('Both of these turn 60°.'), right: Q('Never! ~ The size is the turn, ~ not the arms.'),
          note: 'The size of an angle is how far it [turns|reaches|leans].' },
        alignItem(50, { say: 'Here is a protractor. ~ Drag it so its centre mark is on the vertex, ~ then turn it so the 0 line lies along an arm.', done: Q('Lined up! ~ The highlighted scale starts at 0 on the arm. ~ Count up it to the other arm: ~ 50°.') })
      ].map(function (s) { if (s.kind === 'tool' && !s.ev && !s.goal) { s.ev = 'visual'; } return s; }) },

      /* 4. notes: words, the protractor, adding parts */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: '<div class="pv-shop"><div><span class="pv-ico">📐</span><b>angle</b><small>زاوية · a turn</small></div><div><span class="pv-ico">°</span><b>degree</b><small>درجة · 1/360 of a turn</small></div><div><span class="pv-ico">🧭</span><b>protractor</b><small>منقلة</small></div></div>' },
          say: Q('An angle is a turn about a point, ~ the vertex. ~ We measure it in degrees: ~ 1° is one 360th of a full turn. ~ A protractor measures it.'), note: 'A full turn is [360°|100°|180°].' },
        { kind: 'choose', claim: 'bench', fig: { html: PR({ a: 135, ghost: [90, 180] }) }, choices: ['Obtuse', 'Acute', 'Right'], ans: 0, say: Q('135° is more than a right angle ~ and less than a straight angle. ~~ What kind of angle is it?'),
          hint: Q('Between 90° and 180°.'), right: Q('Obtuse. ~ 45° is half a right angle; ~ 270° is three quarters of a turn.'), note: 'A right angle is [90°|45°|180°], and a straight angle is 180°.' },
        { kind: 'choose', claim: 'measure', fig: { html: PR({ a: 50, prot: 'inner', readout: false }) }, choices: ['50°', '130°'], ans: 0, say: Q('Start at the 0 on the bottom arm ~ and count up that scale. ~~ How big is the angle?'),
          hint: Q('It is less than a right angle.'), right: Q('50°. ~ Read the scale that starts at 0 on your arm.'), note: 'Read the scale that starts at [0|90|180] on the arm.' },
        { kind: 'choose', claim: 'missing', fig: { html: split(90, 35, ['p2']) }, choices: ['55°', '125°', '35°'], ans: 0, say: Q('A right angle is split into 35° and a missing part. ~~ How big is the missing part?'),
          hint: Q('90 − 35.'), right: Q('55°. ~ Check: ~ 35 + 55 = 90.'), note: 'To find a missing part, [take away|add|double] the known part from the whole.' },
        { kind: 'mynotes', ev: null, say: Q('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: decide, then do */
      { key: 'guided', groups: ['turn', 'measure', 'draw', 'missing'], bank: [
        { group: 'turn', dim: 'concept', claim: 'turn', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: PR({ a: 270, max: 360, readout: false }) }, say: Q('Three quarters of a full turn. ~~ How many degrees?'), choices: ['270°', '75°', '300°'], ans: 0, hint: Q('3 quarter turns: ~ 90 + 90 + 90.'), right: Q('Yes! ~ 270°.') },
          { kind: 'tool', ev: 'guided', tool: 'protractor', cfg: { a: 0, max: 360, wedges: 10 }, check: function (st) { return ok(st) && st.a === 270; }, example: { a: 270 }, diag: function (st) { return Q('That is ' + dg(st.a) + '.'); }, say: Q('Turn the arm through 270°.') }
        ] },
        { group: 'measure', dim: 'procedure', claim: 'measure', screens: [
          Object.assign(alignItem(120, {}), { ev: 'guided' }),
          { kind: 'dial', ev: 'guided', fig: { html: PR({ a: 120, prot: 'inner', readout: false }) }, ans: 120, data: { value: 120 }, dial: D3, say: Q('Start at the ringed 0. ~ It is more than a right angle. ~~ How big is the angle?'), done: Q('120°. ~ Not 60°: ~ it is obtuse.') }
        ] },
        { group: 'draw', dim: 'procedure', claim: 'draw', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: PR({ a: 0, prot: 'inner', readout: false }) }, say: Q('You want 60°. ~ The 0 on your arm is on the blue scale. ~~ Which 60 do you use?'), choices: ['60 on the blue scale', '60 on the orange scale'], ans: 0, hint: Q('Use the scale that starts at 0 on your arm.'), right: Q('Yes: ~ the blue one.') },
          Object.assign(drawTool(60, true), { ev: 'guided' })
        ] },
        { group: 'missing', dim: 'concept', claim: 'missing', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: split(180, 70, ['p2']) }, say: Q('A straight angle is split into 70° and a missing part. ~~ Add or take away?'), choices: ['180 − 70', '180 + 70'], ans: 0, hint: Q('The part is smaller than the whole.'), right: Q('Take away.') },
          { kind: 'dial', ev: 'guided', fig: { html: split(180, 70, ['p2']) }, ans: 110, data: { calc: [180, '-', 70] }, dial: D3, say: Q('180 − 70 = ?'), done: Q('110°. ~ Check: ~ 70 + 110 = 180.') }
        ] }
      ] },

      /* 6. on my own: seven kinds; a miss brings a follow-up, a lesson and a fresh try */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['turn', 'bench', 'measure', 'draw', 'add', 'missing', 'twoways'], bank: [
        turnFrac('a quarter turn', 90, [25, 180], 1), turnFrac('three quarters of a turn', 270, [75, 180], 2), wedgeDial(14, 10), clockDial(15), turnTool(180, 'Turn the arm through a half turn.'), wedgeDial(9, 10, true), microTurn(),
        benchChoose(40, 0, 1), benchChoose(150, 20, 2), armsChoose(35, 75, 1), tiltChoose(60, 130, 2), kindChoose(90, 35, 1), benchChoose(30, 0, 0, true), microBench(),
        readItem(65), readItem(140, { base: 180, dir: 'cw', how: 'outer' }), shiftItem(55, 20), scaleChoose(35, {}, 1), scaleChoose(115, { base: 180, dir: 'cw', how: 'outer' }, 0), alignItem(75), readItem(80, {}, true), microMeasure(),
        drawTool(70, false), drawTool(125, true), drawChoose(35, 1), drawChoose(110, 2), drawTool(50, true, true), microDraw(),
        addDial(45, 30), addDial(90, 65), addTool(120, 80), addStory(40, 35, 'A robot in the maker space turns 40°, ~ then 35° more. ~~ How far has it turned in all?', shop([['🤖', '40°', 'then'], ['↪️', '35°', 'more']])), addDial(20, 25, true), microAdd(),
        missDial(90, 25), missDial(180, 135), missChoose(90, 50, 1), missChoose(180, 45, 2),
        missStory(120, 75, 'The door of a classroom at AISR can open 120°. ~ It is open 75°. ~~ How much further can it open?', shop([['🚪', '120°', 'all the way'], ['↔️', '75°', 'open now']])),
        missDial(90, 40, null, true), microMissing(),
        flexRead(55), flexParts(130), flexSupport(), microTwoWays()
      ] },

      /* 7. transfer: new settings and new kinds of task */
      { key: 'transfer', ev: 'transfer', groups: ['context', 'reason'], bank: [
        (function () { var it = addStory(180, 90, 'A skateboarder in Riyadh spins a half turn, ~ then a quarter turn more. ~~ How many degrees in all?', shop([['🛹', 'a half turn', ''], ['➕', 'a quarter turn', '']])); it.group = 'context'; it.claim = 'apply'; delete it.dim; return it; })(),
        { group: 'context', claim: 'apply', kind: 'dial', ans: 90, data: { calc: [360, '÷', 4] }, dial: D3, fig: { html: shop([['🗼', '360°', 'every minute'], ['⏱️', '15 seconds', '?']]) }, peek: { html: PR({ a: 90, max: 360, wedges: 10, readout: false }) }, peekLabel: 'Show me a picture',
          say: Q('The lamp of a lighthouse in Cape Town turns 360° every minute. ~~ How far does it turn in 15 seconds?', 'The lamp of a lighthouse in Cape Town turns three hundred sixty degrees every minute. How far does it turn in fifteen seconds?'), detect: function (v) { return v === 15 || v === 25 ? ['turn-units'] : ['slip']; } },
        missStory(180, 115, 'At a skate park in Melbourne, ~ a ramp meets the flat ground. ~ The ground makes a straight angle, 180°. ~ One angle is 115°. ~~ What is the other angle?', split(180, 115, ['p2']), { transfer: true }),
        { group: 'reason', claim: 'apply', kind: 'choose', fig: { html: PR({ a: 30, base: 60, readout: false }) }, choices: ['No: it is acute, so it is less than 90°', 'Yes: protractors are always right'], ans: 0,
          say: Q('Hiroshi in Tokyo measures this corner of a paper crane ~ and says 150°. ~~ Is that reasonable?'), detect: function (i) { return i === 1 ? ['wrong-scale'] : ['slip']; } }
      ] }
    ]
  });
})();
