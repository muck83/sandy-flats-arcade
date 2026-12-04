/* Module: Length on the number line (me-length-stories, Grade 2, 2.MD.5 and 2.MD.6), after me-length.
   Add and subtract lengths within 100 in stories (joining, taking away, how much longer or farther), always with the unit,
   and show whole numbers, sums and differences on a number line with equal spaces. Tools: the open number line (G23Line,
   in the solve screen), the bar model (C4, g23/bar.js) for length stories, and still number-line pictures to choose from.
   The detective separates: adding when the story asks how much longer or how much is left (or the reverse), losing the
   unit in the answer, placing numbers on a number line with unequal spaces, and counting the numbers on a number line
   instead of the jumps between them (one too many).
   Contexts: ribbon for National Day decorations and the school running track in Riyadh, a date palm seedling; transfer in
   Nairobi, Seoul and London. Every answer is computed from its own numbers ({ a, b } or { calc }). */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) {
    var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred');
    if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero';
  }
  var UW = { cm: ['centimeter', 'centimeters'], m: ['meter', 'meters'] };
  function speak(s) {
    return s.replace(/(\d+) (cm|m)\b/g, function (x, n, u) { return words(+n) + ' ' + UW[u][+n === 1 ? 0 : 1]; })
      .replace(/\?(?=\s*[+−=])/g, 'what number').replace(/([+−=]\s*)\?/g, '$1what number').replace(/(^|\s)\?(?=\s|$)/g, '$1a question mark')
      .replace(/−/g, 'minus').replace(/\+/g, 'plus').replace(/=/g, 'equals').replace(/…/g, ' dot dot dot')
      .replace(/\d+/g, function (n) { return words(+n); });
  }
  function T(cap, sp) { var s = speak(sp || cap); return s === cap ? S(cap) : S(cap, s); }
  function mix(base, extra) { extra = extra || {}; Object.keys(extra).forEach(function (k) { if (extra[k] === undefined) delete base[k]; else base[k] = extra[k]; }); return base; }
  function chips(list) { return { html: '<div class="pv-shop">' + list.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span><b>' + x[1] + '</b>' + (x[2] ? '<small>' + x[2] + '</small>' : '') + '</div>'; }).join('') + '</div>' }; }
  function byChoice(map) { return function (i) { return map[i] ? [map[i]] : ['slip']; }; }

  /* ---------- still number lines (SVG). o: { lo, hi, step, ticks, labels, at: { value: fraction } for a badly drawn line,
     arcs: [[from, to]], arcText (default true), dots, w, h, ruler, aria } ---------- */
  function range(lo, hi, step) { var r = []; for (var v = lo; v <= hi + 1e-9; v += step) r.push(v); return r; }
  function nl(o) {
    var w = o.w || 300, h = o.h || 70, pad = 18, y = h - 26, ticks = o.ticks || range(o.lo, o.hi, o.step), labels = o.labels || ticks;
    var X = function (v) { var f = o.at && o.at[v] != null ? o.at[v] : (v - o.lo) / (o.hi - o.lo); return (pad + f * (w - 2 * pad)).toFixed(1); };
    var s = '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" aria-label="' + (o.aria || 'A number line') + '" style="max-width:100%;height:auto;display:block;margin:0 auto">';
    if (o.ruler) s += '<rect x="4" y="' + (y - 12) + '" width="' + (w - 8) + '" height="38" rx="5" fill="#F3D98B" stroke="#B8862E" stroke-width="2"/>';
    else s += '<line x1="' + (pad - 10) + '" y1="' + y + '" x2="' + (w - pad + 10) + '" y2="' + y + '" stroke="#1F2A37" stroke-width="2.5"/>';
    ticks.forEach(function (v) { s += '<line x1="' + X(v) + '" y1="' + (o.ruler ? y - 12 : y - 8) + '" x2="' + X(v) + '" y2="' + (o.ruler ? y + 2 : y + 8) + '" stroke="#1F2A37" stroke-width="2"/>'; });
    labels.forEach(function (v) { s += '<text x="' + X(v) + '" y="' + (y + 20) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#1F2A37" font-family="Nunito Sans,sans-serif">' + v + '</text>'; });
    (o.arcs || []).forEach(function (a) {
      var x1 = +X(a[0]), x2 = +X(a[1]), ah = Math.min(30, Math.max(14, Math.abs(x2 - x1) * 0.35)), back = a[1] < a[0], col = back ? '#C0392B' : '#2E86AB';
      s += '<path d="M' + x1 + ' ' + (y - 3) + ' Q' + ((x1 + x2) / 2) + ' ' + (y - 3 - 2 * ah) + ' ' + x2 + ' ' + (y - 3) + '" fill="none" stroke="' + col + '" stroke-width="3"/>';
      s += '<circle cx="' + x2 + '" cy="' + (y - 3) + '" r="4" fill="' + col + '"/>';
      if (o.arcText !== false) s += '<text x="' + ((x1 + x2) / 2) + '" y="' + (y - 8 - ah) + '" text-anchor="middle" font-size="14" font-weight="900" fill="' + col + '" font-family="Nunito Sans,sans-serif">' + (back ? '−' : '+') + Math.abs(a[1] - a[0]) + '</text>';
    });
    (o.dots || []).forEach(function (v) { s += '<circle cx="' + X(v) + '" cy="' + y + '" r="6" fill="#E07A1F" stroke="#fff" stroke-width="2"/>'; });
    return s + '</svg>';
  }
  function nlFig(o) { return { html: '<div style="background:#FFF9EC;border:2px solid #E2DED3;border-radius:16px;padding:10px 8px">' + nl(Object.assign({ w: 420, h: 96 }, o)) + '</div>' }; }
  // three lines for 0..4 steps: equal spaces, unequal spaces, and a number skipped
  function lineSet(lo, step, ruler) {
    var vals = range(lo, lo + 4 * step, step), hi = lo + 4 * step, at = {};
    [0, 0.12, 0.42, 0.56, 1].forEach(function (f, i) { at[vals[i]] = f; });
    var skipped = [lo, lo + step, lo + 2 * step, lo + 4 * step, lo + 5 * step], atS = {};
    skipped.forEach(function (v, i) { atS[v] = i / 4; });
    return [nl({ lo: lo, hi: hi, step: step, w: 240, h: 58, ruler: ruler, aria: 'Number line' }),
      nl({ lo: lo, hi: hi, ticks: vals, at: at, w: 240, h: 58, ruler: ruler, aria: 'Number line' }),
      nl({ lo: lo, hi: lo + 5 * step, ticks: skipped, at: atS, w: 240, h: 58, ruler: ruler, aria: 'Number line' })];
  }

  /* ---------- bar models (C4) as tokens: { type, parts: [n | '?'], top } (as in as-stories) ---------- */
  function lazyBar(make) { return { get html() { return typeof window.G23Fig !== 'undefined' && window.G23Fig.bar ? make(window.G23Fig) : ''; } }; }
  function PW(parts, whole) { return { type: 'part-whole', parts: parts, top: whole }; }
  function CMP(a, b, diff) { return { type: 'compare', parts: [a, b], top: diff }; }
  function exampleOf(m) {
    var ex = { type: m.type, parts: m.parts.map(function (t) { return { v: t === '?' ? null : t }; }) }, ui = m.parts.indexOf('?');
    ex.unknown = ui >= 0 ? ui : m.top === '?' ? (m.type === 'compare' ? 'difference' : 'whole') : null;
    if (m.top !== '?' && m.top != null) ex[m.type === 'compare' ? 'diff' : 'whole'] = m.top;
    return ex;
  }
  function tokens(st) {
    if (!st || !st.parts || !st.parts.map) return null;
    var ps = st.parts.map(function (p, i) { return st.unknown === i ? '?' : p.v == null ? '' : String(p.v); });
    var top = st.type === 'compare' ? (st.unknown === 'difference' ? '?' : st.diff == null ? '' : String(st.diff)) : (st.unknown === 'whole' ? '?' : st.whole == null ? '' : String(st.whole));
    return { type: st.type, parts: ps, top: top };
  }
  function matches(m) {
    return function (st) {
      var t = tokens(st); if (!t || t.type !== m.type || t.top !== String(m.top)) return false;
      var a = t.parts.slice(), b = m.parts.map(String); if (m.type !== 'compare') { a.sort(); b.sort(); }
      return a.length === b.length && a.every(function (x, i) { return x === b[i]; });
    };
  }
  function barFig(m, names) { return lazyBar(function (F) { return F.bar(exampleOf(m), names ? { names: names } : {}); }); }
  var BL = {
    noQ: T('Put a ? on the length we do not know.', 'Put a question mark on the length we do not know.'),
    qWhole: T('We do not know the whole length yet. ~ Put the ? on the whole.', 'We do not know the whole length yet. ~ Put the question mark on the whole.'),
    qDiff: T('We do not know how much longer. ~ Put the ? on the difference.', 'We do not know how much longer. ~ Put the question mark on the difference.'),
    qPart: T('We already know the whole. ~ Which part is missing?'),
    nums: T('Use the numbers from the story.')
  };
  function barDiag(m) {
    return function (st) {
      var t = tokens(st); if (!t) return null;
      var hasQ = t.top === '?' || t.parts.indexOf('?') >= 0, cmp = m.type === 'compare';
      if (!hasQ) return BL.noQ;
      if (m.top === '?' && t.top !== '?') return cmp ? BL.qDiff : BL.qWhole;
      if (m.top !== '?' && t.top === '?') return BL.qPart;
      return BL.nums;
    };
  }
  function barTask(m, cap, opts) {
    opts = opts || {};
    var nums = m.parts.concat([m.top]).filter(function (x) { return typeof x === 'number'; }).sort(function (a, b) { return a - b; });
    var cfg = { type: m.type, numbers: nums, locked: ['parts', 'resize'], max: 100 };
    if (opts.names) cfg.names = opts.names;
    return mix({ kind: 'tool', tool: 'bar', cfg: cfg, say: T(cap), check: matches(m), example: exampleOf(m), diag: barDiag(m) }, opts.extra);
  }

  /* ---------- the detective ---------- */
  function detAdd(a, b) { return function (v) { var d = Math.abs(v - (a + b)); if (v === Math.abs(a - b)) return ['op-confusion']; if (d === 1) return ['count-points']; if (d === 10 || d === 100) return ['slip']; return ['count-error']; }; }
  function detSub(a, b) { return function (v) { var d = Math.abs(v - (a - b)); if (v === a + b) return ['op-confusion']; if (d === 1) return ['count-points']; if (d === 10 || d === 100) return ['slip']; return ['count-error']; }; }

  /* ---------- item helpers ---------- */
  // a length story solved on the dials, with the open number line to hand
  function story(group, claim, op, a, b, cap, fig, extra) {
    var ans = op === '-' ? a - b : a + b;
    return mix({ group: group, claim: claim, dim: 'procedure', kind: 'solve', a: a, b: b, op: op === '-' ? '-' : undefined, ans: ans, data: { a: a, b: b }, tools: ['line'], fig: fig || null, say: T(cap),
      detect: op === '-' ? detSub(a, b) : detAdd(a, b) }, extra);
  }
  function guided(item, done, hint) { item.ev = 'guided'; delete item.detect; if (done) item.done = done; return item; }
  function pick(group, claim, cap, choices, ans, map, extra) { return mix({ group: group, dim: 'concept', claim: claim, kind: 'choose', say: T(cap), choices: choices, ans: ans, detect: byChoice(map) }, extra); }
  // the answer with its unit: the right one, the bare number, and the wrong unit (rotated)
  function unitQ(cap, a, op, b, u, rot, fig, extra) {
    var v = op === '-' ? a - b : a + b, other = u === 'cm' ? 'm' : 'cm', vals = [v + ' ' + u, String(v), v + ' ' + other], tags = [null, 'lost-unit', 'lost-unit'], ch = [], map = {}, ans = 0;
    for (var i = 0; i < 3; i++) { var from = (i + rot) % 3; ch.push(vals[from]); if (tags[from]) map[i] = tags[from]; else ans = i; }
    return mix({ group: 'unit', claim: 'unit', dim: 'concept', kind: 'choose', say: T(cap), choices: ch, ans: ans, data: { n: v }, fig: fig || null, detect: byChoice(map) }, extra);
  }
  // which number line is spaced properly (equal, unequal, a number skipped), rotated
  function spacing(cap, lo, step, rot, ruler, extra) {
    var set = lineSet(lo, step, ruler), tags = [null, 'unequal-spacing', 'unequal-spacing'], ch = [], map = {}, ans = 0;
    for (var i = 0; i < 3; i++) { var from = (i + rot) % 3; ch.push(set[from]); if (tags[from]) map[i] = tags[from]; else ans = i; }
    return mix({ group: 'line', claim: 'line-show', dim: 'concept', kind: 'choose', say: T(cap), choices: ch, ans: ans, detect: byChoice(map) }, extra);
  }
  // which number line shows a + b (or a − b): the right jump, the jump the other way, and a jump from 0
  function jumpQ(cap, a, op, b, lo, hi, rot, extra) {
    var end = op === '-' ? a - b : a + b, wrong = op === '-' ? a + b : a - b, step = 10;
    var lines = [nl({ lo: lo, hi: hi, step: step, arcs: [[a, end]], w: 240, h: 74 }), nl({ lo: lo, hi: hi, step: step, arcs: [[a, wrong]], w: 240, h: 74 }), nl({ lo: lo, hi: hi, step: step, arcs: [[lo, b]], w: 240, h: 74 })];
    var tags = [null, 'op-confusion', 'slip'], ch = [], map = {}, ans = 0;
    for (var i = 0; i < 3; i++) { var from = (i + rot) % 3; ch.push(lines[from]); if (tags[from]) map[i] = tags[from]; else ans = i; }
    return mix({ group: 'jumps', claim: 'line-ops', dim: 'concept', kind: 'choose', say: T(cap), choices: ch, ans: ans, data: { n: end }, detect: byChoice(map) }, extra);
  }
  // how far from a to b on a number line marked in ones: b − a, not the count of numbers (b − a + 1)
  function distQ(cap, a, b, u, rot, extra) {
    var d = b - a, vals = [d + ' ' + u, (d + 1) + ' ' + u, b + ' ' + u], tags = [null, 'count-points', 'slip'], ch = [], map = {}, ans = 0;
    for (var i = 0; i < 3; i++) { var from = (i + rot) % 3; ch.push(vals[from]); if (tags[from]) map[i] = tags[from]; else ans = i; }
    return mix({ group: 'jumps', claim: 'line-ops', dim: 'concept', kind: 'choose', say: T(cap), fig: nlFig({ lo: a, hi: b, step: 1, arcs: [[a, b]], arcText: false }), choices: ch, ans: ans, data: { n: d, wrongN: d + 1 }, detect: byChoice(map) }, extra);
  }
  function dialQ(group, calc, cap, fig, det) {
    var ans = calc.slice(1).reduce(function (acc, x, i, arr) { return i % 2 ? acc : arr[i] === '+' ? acc + arr[i + 1] : acc - arr[i + 1]; }, calc[0]);
    return { group: group, claim: 'apply', dim: 'concept', kind: 'dial', ans: ans, data: { calc: calc }, dial: { places: ['t', 'o'] }, fig: fig, say: T(cap), detect: det(ans) };
  }

  var NAMES1 = ['Noura', 'Faisal'], NAMES2 = ['Lina', 'Omar'];
  /* ---------- more than one way (the Flexible dimension): solve a length story, then show it on a line or a bar ---------- */
  var FLAT = { group: undefined, dim: undefined, claim: undefined };  // a screen inside a twoways item takes the item's group, dim and claim
  // two screens, both scored: the story on the dials, then the number line that shows it
  function flexJump(op, a, b, cap, lo, hi, rot) {
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      story(null, null, op, a, b, cap, null, FLAT),
      jumpQ('Now show it a second way. ~ Which number line shows ' + a + ' ' + (op === '-' ? '−' : '+') + ' ' + b + '?', a, op, b, lo, hi, rot, FLAT)
    ] };
  }
  // the story on the dials, then a bar model of it
  function flexBar(op, a, b, cap, m, names) {
    var t = barTask(m, 'Now show the same story a second way: ~ make a bar model. ~ Put the ? on the length we do not know.', { names: names });
    t.detect = function (st) { var k = tokens(st); if (!k) return ['slip']; return k.type !== m.type ? ['op-confusion'] : ['slip']; };
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [story(null, null, op, a, b, cap, null, FLAT), t] };
  }
  function flexSupport() { return jumpQ('Let\'s look at the jumps. ~ Start at 30. ~ Adding makes the jump go forward. ~ Which number line shows 30 + 20?', 30, '+', 20, 0, 60, 1, { group: 'twoways', dim: 'flexible', claim: 'flexible', support: true }); }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: nlFig({ lo: 30, hi: 80, step: 10, arcs: [[45, 70]] }), say: T('A ribbon is 45 cm. ~ We add 25 cm. ~ On the dials: ~ 45 + 25 = 70. ~ On a number line: ~ start at 45, ~ jump 25, ~ land on 70. ~ Two ways, ~ the same 70 cm.') },
      { kind: 'choose', fig: barFig(PW([45, 25], 70), ['ribbon', 'more']), say: T('This bar shows the same story. ~ What is the whole length?'), choices: ['70 cm', '20 cm', '45 cm'], ans: 0,
        detect: byChoice({ 1: 'op-confusion' }), hint: T('The whole is both parts together.'), right: T('Yes! ~ 45 + 25 = 70 cm.') }
    ] };
  }

  G23.module({
    id: 'me-length-stories', title: 'Length on the number line', grade: '2', strand: 'Measurement', icon: '🎀', retainGroups: ['add', 'sub', 'jumps'],
    claims: {
      'add-len': 'Solves length stories that join lengths end to end, within 100',
      'sub-len': 'Solves length stories that take away or compare lengths (how much is left, how much longer)',
      'unit': 'Gives a length answer with the right unit (cm or m)',
      'line-show': 'Shows whole numbers on a number line with equal spaces, and a length as a distance from 0',
      'line-ops': 'Shows sums and differences of lengths as jumps on a number line',
      'model': 'Shows a length story with a bar model and puts the ? on the unknown',
      'apply': 'Uses lengths and number lines in new situations: two-step stories and reading a number-line diagram',
      'flexible': 'Solves a length story more than one way: on the dials, and as jumps on a number line or a bar model'
    },
    misconceptions: {
      'op-confusion': { label: 'Adds when the story asks how much longer or how much is left (or subtracts when it asks for the total)', foundational: true, warmup: 'lens-picture' },
      'lost-unit': { label: 'Loses the unit in the answer (just a number, or the wrong unit)', warmup: 'lens-unit' },
      'unequal-spacing': { label: 'Places numbers on a number line with unequal spacing', foundational: true, warmup: 'lens-equal' },
      'count-points': { label: 'Counts the numbers on a number line instead of the jumps between them (one too many)', warmup: 'lens-jumps' },
      'count-error': { label: 'Calculation errors, no clear pattern yet' }
    },
    probes: {
      'op-confusion': { confirm: [0],
        screen: { kind: 'choose', fig: barFig(CMP(45, 20, '?'), ['ribbon', 'string']), say: T('Quick question. ~ A ribbon is 45 cm. ~ A string is 20 cm. ~ How do we find how much longer the ribbon is?'),
          choices: ['45 + 20: put them together', '45 − 20: the difference'], ans: 1 } },
      'count-points': { confirm: [0],
        screen: { kind: 'choose', fig: nlFig({ lo: 20, hi: 26, step: 1, arcs: [[20, 26]], arcText: false }), say: T('Quick question. ~ How far is it from 20 to 26?'),
          choices: ['7: I count 20, 21, … 26', '6: I count the jumps', '26'], ans: 1 } },
      'lost-unit': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ Reem says her ribbon is 30. ~ Is that a full answer?'), choices: ['Yes: 30 is the answer', 'No: 30 what? cm or m?'], ans: 1 } },
      'unequal-spacing': { confirm: [1, 2],
        screen: { kind: 'choose', say: T('Quick question. ~ Which number line is drawn the right way?'), choices: lineSet(0, 10), ans: 0 } }
    },
    warmups: {
      'lens-picture': { title: 'Together or the difference?', skill: 'me-length-stories',
        demo: { tool: 'bar', cfg: { type: 'compare', parts: [{ v: 45 }, { v: 28 }], unknown: 'difference', names: ['Noura', 'Faisal'], max: 50, locked: true } },
        launch: 'Say: "Noura\'s ribbon is 45 cm. Faisal\'s is 28 cm." Ask two questions: "How long are they end to end?" and "How much longer is Noura\'s?"',
        steps: ['Draw the two ribbons as bars, one above the other, lined up on the left.', 'End to end: put the bars in one line, 45 + 28 = 73 cm.', 'How much longer: shade the piece of Noura\'s bar past Faisal\'s, 45 − 28 = 17 cm.'],
        talk: ['Which question makes the ribbons into one long ribbon?', 'Can "how much longer" ever be longer than both ribbons?'],
        listen: 'Listen for "the part that sticks out" and "end to end". Students who say 73 for "how much longer" are adding.' },
      'lens-unit': { title: '30 what?', skill: 'me-length-stories',
        demo: { tool: 'ruler', cfg: { unit: 'm', max: 5, objects: [{ name: 'rope', kind: 'ribbon', len: 3 }], objectStart: 0, readout: 'live', ask: 'none' } },
        launch: 'Write "The rope is 3." Ask: "Is it as long as a pencil, or as long as a car?"',
        steps: ['Show 3 cm with fingers and 3 m with three big steps.', 'Agree that the number alone does not tell us.', 'Rewrite answers from today with their units.'],
        talk: ['When could "30" be a long thing? A short thing?', 'What unit would you use for the running track?'],
        listen: 'Listen for students naming a unit without being asked.' },
      'lens-equal': { title: 'Equal steps, equal spaces', skill: 'me-length-stories',
        demo: { tool: 'ruler', cfg: { unit: 'cm', max: 10, objects: [{ name: 'ribbon', kind: 'ribbon', len: 6 }], objectStart: 0, dragRuler: false, readout: 'live', ask: 'none' } },
        launch: 'Draw a number line with 0, 10, 20, 40 evenly spaced and another with 0, 10, 20, 30 squashed together. Ask: "What is wrong?"',
        steps: ['Show a ruler: every centimetre is the same size.', 'Fix the lines together: each step of 10 gets the same space.', 'Ask a student to place 25 halfway between 20 and 30.'],
        talk: ['Why must the spaces be equal?', 'What happens to a length if the spaces are not equal?'],
        listen: 'Listen for "every jump of 10 is the same size". Students who accept the squashed line see the numbers as labels only.' },
      'lens-jumps': { title: 'Count the jumps', skill: 'me-length-stories',
        demo: { tool: 'ruler', cfg: { unit: 'cm', max: 8, objects: [{ name: 'crayon', kind: 'crayon', len: 6, start: 0 }], objectStart: 0, dragRuler: false, readout: 'live', ask: 'none' } },
        launch: 'Draw a number line from 20 to 26 with a jump. Ask: "How far is it? Ji-woo counts 20, 21, 22, 23, 24, 25, 26 and says 7."',
        steps: ['Draw a small hop for each step and count the hops: 6.', 'Show the same on a ruler: a 6 cm crayon covers 7 marks but 6 spaces.', 'Check with subtraction: 26 − 20 = 6.'],
        talk: ['Why is there one more number than jumps?', 'How else can you find the distance?'],
        listen: 'Listen for "count the jumps, not the numbers". Students who say 7 are counting the points.' }
    },
    howOptions: ['I counted on', 'I counted back', 'I split tens and ones', 'I just knew it'],
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'), onePlace: S('Try one step at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check the digits.'), packOnes: S('Check the ones.'), packTens: S('Check the tens.'), checkH: S('Check the hundreds.'), checkT: S('Check the tens.'), checkO: S('Check the ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: S('Not quite. ~ Picture the lengths, ~ then try again.'),
      solveHint: S('Not quite. ~ Try the number line: ~ jump the tens, ~ then the ones.'),
      'hint_op-confusion': S('Read the story again. ~ Do we join the lengths, ~ or find what is left or how much longer?'),
      'hint_count-points': S('Count the jumps, ~ not the numbers you land on.'),
      switchAsk: S('Yes! ~ Now show it a different way.'), switchAskTool: S('Yes! ~ Now show it with a tool.'), switchDifferent: S('Try a different tool.'), switchLand: S('Use the tool to reach the answer, ~ then check.'), switchDone: S('Two different ways!'),
      howAsk: S('You did it without a tool! ~ How did you work it out?'), howThanks: S('Thank you for telling me how you did it.'),
      sameWay: S('You already found that way.'), anotherWay: S('Another way! ~ Keep going.'),
      noteTry: S('Try another word.'), notesDone: S('Your notes are complete! ~ You wrote them yourself.'),
      probeThanks: S('Thank you! ~ That helps me understand your thinking.'),
      finished: S('You did it! ~ Look at everything you can do.'),
      timeUp: S('Time is up for today! ~ Your work is saved. ~ Look at what you showed.'),
      retainIntro: S('Welcome back! ~ Let\'s see what you remember. ~ Just a few questions.')
    },
    parts: [
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: chips([['🎀', '45 cm', 'Noura'], ['🎀', '28 cm', 'Faisal']]),
          say: T('For National Day, ~ Noura has a green ribbon 45 cm long. ~ Faisal\'s is 28 cm. ~~ How much longer is Noura\'s?'),
          choices: ['73 cm', '17 cm', '45 cm'], after: T('Let\'s see it on a number line.') },
        { kind: 'talk', fig: nlFig({ lo: 0, hi: 50, step: 10, arcs: [[28, 45]], dots: [28, 45] }),
          say: T('A ruler is a number line. ~ Faisal\'s ribbon ends at 28. ~ Noura\'s ends at 45. ~ From 28 to 45 is a jump of 17. ~ Noura\'s is 17 cm longer.') }
      ] },
      { key: 'explore', screens: [
        mix(barTask(CMP(45, 28, '?'), 'Show the two ribbons as bars. ~ Tap a bar to give it a number. ~ Put ? on how much longer.', { names: NAMES1 }), { claim: 'model', check: undefined,
          goal: matches(CMP(45, 28, '?')), goalSay: T('Two bars, ~ and the ? on the difference. ~ 45 − 28 = 17 cm.', 'Two bars, ~ and the question mark on the difference. ~ 45 minus 28 equals 17 centimeters.') })
      ] },
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: nlFig({ lo: 0, hi: 50, step: 10, dots: [28, 45] }), say: T('Start at 28. ~ Is the jump to 45 ~ more than 20, or less?'), choices: ['More than 20', 'Less than 20'], after: T('Let\'s jump and see.') },
        story(null, 'line-ops', '-', 45, 28, 'Find 45 − 28 on the number line. ~ Start at 45 ~ and jump back 28.', null, { group: undefined, dim: undefined, detect: undefined, ev: 'visual', done: T('17. ~ Noura\'s ribbon is 17 cm longer.') }),
        { kind: 'choose', ev: 'visual', claim: 'line-show', say: T('Always, sometimes or never? ~ On a number line, ~ the spaces from 0 to 10, ~ 10 to 20 ~ and 20 to 30 are equal.'), choices: ['Always', 'Sometimes', 'Never'], ans: 0,
          hint: T('Think of a ruler. ~ Is every centimetre the same size?'), right: T('Always! ~ Equal steps get equal spaces, ~ like on a ruler.') },
        { kind: 'choose', ev: 'visual', claim: 'unit', fig: chips([['🎀', '17', 'Faisal\'s answer']]), say: T('Faisal writes just 17. ~ What is missing?'), choices: ['Nothing', 'The unit: cm', 'A plus sign'], ans: 1,
          hint: T('17 what? ~ Paper clips? ~ Metres?'), right: T('Yes! ~ 17 cm. ~ The unit tells us how long.'), note: 'Always write the [unit|colour|name]: 17 cm, not just 17.' }
      ] },
      { key: 'notes', ev: 'visual', screens: [
        barTask(CMP(60, 35, '?'), 'On the school running track, ~ Lina ran 60 m. ~ Omar ran 35 m. ~ Build the bars ~ to show how much farther Lina ran.', { names: NAMES2, extra: { claim: 'model', done: T('60 − 35 = 25. ~ Lina ran 25 m farther.'), note: 'How much farther is the [difference|total] of the two lengths.' } }),
        story(null, 'add-len', '+', 34, 25, 'Daniel joins two ribbons end to end: ~ 34 cm and 25 cm. ~ How long is the new ribbon?', null, { group: undefined, dim: undefined, detect: undefined, done: T('59 cm. ~ End to end, we add.'), note: 'Lengths joined end to end: we [add|subtract] them.' }),
        { kind: 'choose', claim: 'line-show', say: T('Which number line is drawn the right way?'), choices: lineSet(0, 10), ans: 0, hint: T('Look at the spaces between the numbers.'),
          right: T('Yes! ~ Each step of 10 ~ gets the same space.'), note: 'On a number line, equal steps get [equal|different] spaces.' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },
      { key: 'guided', groups: ['bar', 'line', 'mistake', 'decide'], bank: [
        { group: 'bar', dim: 'procedure', claim: 'model', screens: [
          barTask(PW([48, 36], '?'), 'Reem\'s class joins two ribbons for National Day: ~ 48 cm and 36 cm. ~ Build the bar.', { extra: { ev: 'guided', done: T('Two parts, ~ and the ? on the whole.', 'Two parts, ~ and the question mark on the whole.') } }),
          guided(story('bar', 'add-len', '+', 48, 36, 'How long is the ribbon now?', barFig(PW([48, 36], '?'))), T('84 cm. ~ 48 + 36 = 84.'))
        ] },
        { group: 'bar', dim: 'procedure', claim: 'model', screens: [
          barTask(PW([35, '?'], 90), 'A rope is 90 cm long. ~ Yousef cuts off 35 cm. ~ Build the bar.', { extra: { ev: 'guided', done: T('90 is the whole. ~ The ? is the rope that is left.', '90 is the whole. ~ The question mark is the rope that is left.') } }),
          guided(story('bar', 'sub-len', '-', 90, 35, 'How much rope is left?', barFig(PW([35, '?'], 90))), T('55 cm. ~ 55 + 35 = 90.'))
        ] },
        guided(story('line', 'add-len', '+', 56, 27, 'A date palm seedling is 56 cm tall. ~ It grows 27 cm. ~ How tall is it now? ~ Then show it another way.', null,
          { dim: 'flexible', tools: ['blocks', 'line'], switch: true, plainSay: T('A date palm seedling is 56 cm tall. ~ It grows 27 cm. ~ How tall is it now?') }), T('83 cm.')),
        Object.assign(jumpQ('Which number line shows 30 + 25?', 30, '+', 25, 0, 60, 1), { group: 'line', ev: 'guided', detect: undefined, hint: T('Start at 30. ~ Adding jumps forward.'), right: T('Yes! ~ Start at 30, ~ jump 25 forward, ~ land on 55.') }),
        pick('mistake', 'line-show', 'Arjun drew this number line. ~~ What went wrong?', ['Nothing', 'He skipped 30, so the numbers do not match the spaces', 'The numbers are too big'], 1, {},
          { ev: 'guided', detect: undefined, fig: { html: '<div style="background:#FFF9EC;border:2px solid #E2DED3;border-radius:16px;padding:10px 8px">' + lineSet(0, 10)[2].replace('width="240" height="58"', 'width="420" height="80"') + '</div>' },
            hint: T('Read the numbers in order. ~ Is every step 10?'), right: T('Right! ~ 0, 10, 20, then 40. ~ Each space must be the same step.') }),
        pick('mistake', 'sub-len', 'The track is 50 m. ~ Amara has run 20 m. ~ Sofia says she has 70 m to go. ~~ Is Sofia right?', ['Yes, 70 m', 'No: she added. It is 30 m to go', 'No: it is 20 m'], 1, {},
          { ev: 'guided', detect: undefined, data: { n: 50 - 20, wrongN: 50 + 20 }, fig: nlFig({ lo: 0, hi: 50, step: 10, dots: [20, 50] }), hint: T('Can there be more to go ~ than the whole track?'), right: T('Right! ~ 50 − 20 = 30 m to go.') }),
        pick('mistake', 'line-ops', 'A ribbon grew from 20 cm to 25 cm. ~ Ji-woo counts 20, 21, 22, 23, 24, 25 ~ and says 6 cm. ~~ Is Ji-woo right?', ['Yes, 6 cm', 'No: count the jumps, 5 cm'], 1, {},
          { ev: 'guided', detect: undefined, data: { n: 5, wrongN: 6 }, fig: nlFig({ lo: 20, hi: 25, step: 1, arcs: [[20, 21], [21, 22], [22, 23], [23, 24], [24, 25]], arcText: false }), hint: T('Count the little jumps.'), right: T('Right! ~ 6 numbers, ~ but only 5 jumps. ~ 25 − 20 = 5.') }),
        { group: 'decide', dim: 'concept', claim: 'sub-len', screens: [
          { kind: 'choose', ev: 'guided', fig: nlFig({ lo: 0, hi: 80, step: 10, dots: [45, 80] }), say: T('The running track is 80 m. ~ Omar has run 45 m. ~ How far is left? ~ What do we do?'),
            choices: [{ t: 'Add: 80 + 45', say: T('That is more than the whole track! ~ We want the part left.') }, { t: 'Subtract: 80 − 45' }, { t: 'Just 45', say: T('45 m is what he has run. ~ What is left?') }], ans: 1, right: T('Yes! ~ The whole track take away the part he ran.') },
          guided(story('decide', 'sub-len', '-', 80, 45, 'So how far is left?'), T('35 m left. ~ 35 + 45 = 80.'))
        ] },
        { group: 'decide', dim: 'concept', claim: 'add-len', screens: [
          { kind: 'choose', ev: 'guided', fig: chips([['🧶', '38 cm', 'red'], ['🧶', '24 cm', 'green']]), say: T('Sofia ties a red string, 38 cm, ~ to a green string, 24 cm. ~ How long is it now? ~ What do we do?'),
            choices: [{ t: 'Subtract: 38 − 24', say: T('That tells how much longer one is. ~ Tying them makes one long string.') }, { t: 'Add: 38 + 24' }, { t: 'Just 38', say: T('The green string is part of it too.') }], ans: 1, right: T('Yes! ~ End to end, we add.') },
          guided(story('decide', 'add-len', '+', 38, 24, 'So how long is the string?'), T('62 cm. ~ 38 + 24 = 62.'))
        ] }
      ] },
      { key: 'own', ev: 'independent', adaptive: true, groups: ['add', 'sub', 'unit', 'line', 'jumps', 'twoways'], bank: [
        story('add', 'add-len', '+', 36, 27, 'Two ribbons for National Day: ~ 36 cm and 27 cm. ~~ How long are they end to end?', chips([['🎀', '36 cm', ''], ['🎀', '27 cm', '']])),
        story('add', 'add-len', '+', 45, 38, 'Amara runs 45 m, ~ then 38 m more. ~~ How far does she run?', chips([['🏃', '45 m', ''], ['🏃', '38 m', 'more']])),
        story('add', 'add-len', '+', 54, 29, 'A table is 54 cm long. ~ Faisal pushes a 29 cm box next to it. ~~ How long are they together?', chips([['🪑', '54 cm', 'table'], ['📦', '29 cm', 'box']])),
        story('add', 'add-len', '+', 25, 30, 'Let\'s use the number line. ~ A rope is 25 m. ~ We add 30 m more. ~ Start at 25 ~ and jump 30.', nlFig({ lo: 0, hi: 60, step: 10, dots: [25] }), { support: true }),
        { group: 'add', dim: 'concept', support: true, micro: true, microFor: ['count-error'], screens: [
          { kind: 'talk', fig: nlFig({ lo: 30, hi: 80, step: 10, arcs: [[36, 46], [46, 56], [56, 63]] }), say: T('To add 36 + 27 on a number line, ~ start at 36. ~ Jump 10, ~ and 10 more: ~ 56. ~ Then jump 7: ~ 63.') },
          story(null, 'add-len', '+', 42, 25, 'Now you. ~ A ribbon is 42 cm. ~ Add 25 cm more. ~ Jump the tens, ~ then the ones.', null, { group: undefined, dim: undefined, detect: undefined, done: T('67 cm. ~ 42, 52, 62, then 67.') })
        ] },
        story('sub', 'sub-len', '-', 63, 25, 'Noura\'s ribbon is 63 cm. ~ She cuts off 25 cm. ~~ How much is left?', chips([['🎀', '63 cm', ''], ['✂️', '25 cm', 'cut off']])),
        story('sub', 'sub-len', '-', 100, 64, 'The running track is 100 m. ~ Daniel has run 64 m. ~~ How far is left?', chips([['🏁', '100 m', 'track'], ['🏃', '64 m', 'run']])),
        story('sub', 'sub-len', '-', 75, 48, 'A date palm seedling was 48 cm tall. ~ Now it is 75 cm. ~~ How much did it grow?', chips([['🌱', '48 cm', 'before'], ['🌴', '75 cm', 'now']])),
        story('sub', 'sub-len', '-', 82, 57, 'Lina\'s paper chain is 82 cm. ~ Omar\'s is 57 cm. ~~ How much longer is Lina\'s?', chips([['⛓️', '82 cm', 'Lina'], ['⛓️', '57 cm', 'Omar']])),
        story('sub', 'sub-len', '-', 50, 20, 'Let\'s use the bars. ~ A ribbon is 50 cm. ~ A string is 20 cm. ~ How much longer is the ribbon?', barFig(CMP(50, 20, '?'), ['ribbon', 'string']), { support: true }),
        { group: 'sub', dim: 'concept', support: true, micro: true, microFor: ['op-confusion'], screens: [
          { kind: 'talk', fig: barFig(CMP(45, 20, '?'), ['ribbon', 'string']), say: T('Picture the story. ~ Joined end to end ~ makes one long length: ~ add. ~ How much longer, ~ or how much is left, ~ is a part: ~ subtract. ~ 45 − 20 = 25 cm longer.') },
          { kind: 'choose', fig: barFig(CMP(70, 40, '?'), ['track A', 'track B']), say: T('Track A is 70 m. ~ Track B is 40 m. ~ How much longer is track A?'), choices: ['110 m', '30 m', '70 m'], ans: 1,
            hint: T('Look at the piece of track A ~ past track B.'), right: T('Yes! ~ 70 − 40 = 30 m longer.') }
        ] },
        unitQ('A ribbon is 45 cm. ~ Faisal cuts off 20 cm. ~~ How much is left?', 45, '-', 20, 'cm', 1),
        unitQ('Omar runs 30 m, ~ then 25 m more. ~~ How far does he run?', 30, '+', 25, 'm', 2),
        unitQ('A shelf is 60 cm. ~ Sofia adds a 35 cm shelf next to it. ~~ How long are they together?', 60, '+', 35, 'cm', 0),
        pick('unit', 'unit', 'Sofia\'s desk is 60 cm tall. ~ Her chair is 45 cm tall. ~~ How much taller is the desk?', ['15', '15 cm', '105 cm'], 1, { 0: 'lost-unit', 2: 'op-confusion' }, { data: { n: 60 - 45 } }),
        unitQ('Let\'s check the unit. ~ The story says metres. ~ A path is 40 m. ~ Then 20 m more. ~ How long is the path?', 40, '+', 20, 'm', 0, chips([['🛤️', '40 m', ''], ['🛤️', '20 m', 'more']]), { support: true }),
        { group: 'unit', dim: 'concept', support: true, micro: true, microFor: ['lost-unit'], screens: [
          { kind: 'talk', fig: chips([['✋', '30 cm', 'a long pencil… and a bit'], ['🚌', '30 m', 'longer than 3 buses']]), say: T('30 cm and 30 m ~ are very different! ~ A number alone does not tell us how long. ~ Use the unit from the story.') },
          { kind: 'choose', say: T('The track is 80 m. ~ Reem ran 50 m. ~ How far is left?'), choices: ['30', '30 m', '30 cm'], ans: 1, hint: T('Which unit does the story use?'), right: T('Yes! ~ 30 m: ~ the number and the unit.') }
        ] },
        spacing('Which number line is drawn the right way?', 0, 10, 0),
        spacing('Which ruler is made the right way?', 0, 1, 1, true),
        spacing('Which number line shows 20, 30, 40, 50, 60 the right way?', 20, 10, 2),
        pick('line', 'line-show', 'This ribbon goes from 0 to 35 ~ on the number line. ~~ How long is it?', ['35 cm', '36 cm', '30 cm'], 0, { 1: 'count-points' }, { fig: nlFig({ lo: 0, hi: 50, step: 10, arcs: [[0, 35]], arcText: false }), data: { n: 35 } }),
        spacing('Let\'s look at the spaces. ~ On a good number line, ~ every step of 10 gets the same space. ~ Which one is right?', 0, 10, 1, false, { support: true }),
        { group: 'line', dim: 'concept', support: true, micro: true, microFor: ['unequal-spacing'], screens: [
          { kind: 'talk', fig: { html: '<div style="background:#FFF9EC;border:2px solid #E2DED3;border-radius:16px;padding:10px 8px">' + nl({ lo: 0, hi: 40, step: 10, w: 420, h: 70, ruler: true }) + nl({ lo: 0, hi: 40, step: 10, w: 420, h: 70 }) + '</div>' },
            say: T('A number line is like a ruler. ~ Every centimetre on a ruler is the same size. ~ So on a number line, ~ every step of 10 ~ gets the same space.') },
          { kind: 'choose', say: T('Which number line has equal spaces?'), choices: lineSet(0, 5), ans: 0, hint: T('Look at the gaps between the marks.'), right: T('Yes! ~ Every step of 5 ~ is the same size.') }
        ] },
        jumpQ('Which number line shows 40 + 25?', 40, '+', 25, 0, 70, 0),
        jumpQ('Which number line shows 70 − 30?', 70, '-', 30, 0, 100, 2),
        distQ('A plant grew from 30 cm to 38 cm. ~~ How much did it grow?', 30, 38, 'cm', 1),
        distQ('A ribbon was 50 cm. ~ Now it is 57 cm. ~~ How much longer is it?', 50, 57, 'cm', 2),
        distQ('Let\'s count the jumps. ~ Put a finger on 60 ~ and count each jump to 64. ~ How far is it?', 60, 64, 'm', 0, { support: true }),
        { group: 'jumps', dim: 'concept', support: true, micro: true, microFor: ['count-points'], screens: [
          { kind: 'talk', fig: nlFig({ lo: 20, hi: 26, step: 1, arcs: [[20, 21], [21, 22], [22, 23], [23, 24], [24, 25], [25, 26]], arcText: false }), say: T('From 20 to 26 ~ there are 7 numbers, ~ but only 6 jumps. ~ A distance counts the jumps. ~ 26 − 20 = 6.') },
          distQ('How far is it from 40 to 45?', 40, 45, 'cm', 0, { group: undefined, dim: undefined, detect: undefined, hint: T('Count the jumps, ~ not the numbers.'), right: T('Yes! ~ 5 jumps: ~ 5 cm.') })
        ] },
        flexJump('+', 34, 25, 'A rope is 34 m. ~ Omar ties on 25 m more. ~~ How long is the rope now?', 0, 70, 0),
        flexJump('-', 60, 25, 'A ribbon is 60 cm. ~ Reem cuts off 25 cm. ~~ How much is left?', 0, 90, 2),
        flexBar('+', 46, 28, 'A shelf is 46 cm. ~ Faisal puts a 28 cm shelf next to it. ~~ How long are they together?', PW([46, 28], '?'), ['shelf', 'shelf']),
        flexBar('-', 72, 45, 'Lina\'s paper chain is 72 cm. ~ Omar\'s is 45 cm. ~~ How much longer is Lina\'s?', CMP(72, 45, '?'), ['Lina', 'Omar']),
        flexSupport(), microTwoWays()
      ] },
      { key: 'transfer', ev: 'transfer', groups: ['twostep', 'diagram'], bank: [
        dialQ('twostep', [40, '+', 35, '-', 20], 'A runner in Nairobi runs 40 m, ~ then 35 m more, ~ then walks back 20 m. ~~ How far from the start is she?', chips([['🏃', '40 m', ''], ['🏃', '35 m', 'more'], ['🚶', '20 m', 'back']]),
          function (ans) { return function (v) { if (v === 95) return ['op-confusion']; if (Math.abs(v - ans) === 1) return ['count-points']; if (Math.abs(v - ans) === 10) return ['slip']; return ['count-error']; }; }),
        dialQ('twostep', [90, '-', 25, '-', 30], 'In Seoul, ~ Ji-woo has 90 cm of ribbon. ~ She uses 25 cm for a bow ~ and 30 cm for a card. ~~ How much is left?', chips([['🎀', '90 cm', ''], ['🎁', '25 cm', 'bow'], ['💌', '30 cm', 'card']]),
          function (ans) { return function (v) { if (v === 90 - 25 + 30) return ['op-confusion']; if (v === 65 || v === 60) return ['slip']; if (Math.abs(v - ans) === 1) return ['count-points']; return ['count-error']; }; }),
        pick('diagram', 'apply', 'A number line from a school in London. ~~ Which story does it show?', ['A plant was 20 cm and grew 45 cm', 'A rope was 65 cm and 20 cm was cut off', 'A plant was 45 cm and grew 20 cm'], 0, { 1: 'op-confusion' },
          { dim: 'concept', fig: nlFig({ lo: 0, hi: 70, step: 10, arcs: [[20, 65]] }) }),
        pick('diagram', 'apply', 'A number line about a running track. ~~ Which story does it show?', ['A runner ran 30 m, then 80 m more', 'The track is 80 m; a runner ran 30 m; how far is left?', 'The track is 30 m; a runner ran 80 m'], 1, { 0: 'op-confusion', 2: 'op-confusion' },
          { dim: 'concept', fig: nlFig({ lo: 0, hi: 90, step: 10, arcs: [[80, 50]] }) })
      ] }
    ]
  });
})();
