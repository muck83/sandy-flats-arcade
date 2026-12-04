/* Module: Measuring length (me-length, Grade 2, 2.MD.1-2.MD.4), for AISR Grade 2 measurement.
   Measure with a ruler (centimetres and inches) by lining up 0, find a length when the object does not start at 0, measure
   with copies of a unit laid end to end, explain why a bigger unit gives a smaller number, estimate and choose the unit and
   tool (cm, m, inches, feet), and find how much longer one object is. Tools: the ruler (C6, g23/ruler.js): a sliding ruler,
   objects that slide, repeated units (paper clips, cubes) and still pictures.
   The detective separates: starting at 1 instead of 0, reading the end number when the object does not start at 0, counting
   tick marks instead of spaces (one too many), gaps or overlaps between units, "a bigger unit gives a bigger number",
   adding the lengths when the question asks how much longer, and unrealistic unit sense.
   Contexts: a date palm leaf from a farm near Riyadh, classroom objects, the Riyadh Boulevard; transfer in Tokyo and Nairobi.
   Every answer is computed from its own numbers; ruler tasks are checked against the ruler's own model (G23RulerModel). */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) {
    var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred');
    if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero';
  }
  var UW = { cm: ['centimeter', 'centimeters'], m: ['meter', 'meters'], 'in': ['inch', 'inches'], ft: ['foot', 'feet'] };
  var UN = { cm: 'cm', m: 'm', 'in': 'in' };
  // the spoken form: numbers in words, units read in full (American spelling in speech), signs read aloud
  function speak(s) {
    return s.replace(/(\d+) (cm|m|in|ft)\b/g, function (x, n, u) { return words(+n) + ' ' + UW[u][+n === 1 ? 0 : 1]; })
      .replace(/\bcm\b/g, 'centimeters').replace(/−/g, 'minus').replace(/\+/g, 'plus').replace(/=/g, 'equals')
      .replace(/\d+/g, function (n) { return words(+n); });
  }
  function T(cap, sp) { var s = speak(sp || cap); return s === cap ? S(cap) : S(cap, s); }
  function cap1(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function lazy(make) { return { get html() { return typeof window.G23Fig !== 'undefined' && window.G23Fig.ruler ? make(window.G23Fig) : ''; } }; }
  function chips(list) { return { html: '<div class="pv-shop">' + list.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span><b>' + x[1] + '</b>' + (x[2] ? '<small>' + x[2] + '</small>' : '') + '</div>'; }).join('') + '</div>' }; }
  function obj(name, kind, len, extra) { return Object.assign({ name: name, kind: kind, len: len }, extra || {}); }
  // a still picture of a ruler and one or two objects (never a reading)
  function pic(o, unit, start, extra) { return { tool: 'ruler', cfg: Object.assign({ unit: unit || 'cm', objects: [o], objectStart: start, dragRuler: false }, extra || {}) }; }
  function unitPic(o, uname, ukind, ulen, at, extra) { return { tool: 'ruler', cfg: Object.assign({ unit: 'cm', objects: [o], repeatUnit: { name: uname, kind: ukind, len: ulen, units: at } }, extra || {}) }; }
  function twoPic(a, b, unit) { return { tool: 'ruler', cfg: { unit: unit || 'cm', objects: [Object.assign({ start: 0 }, a), Object.assign({ start: 0 }, b)], dragRuler: false, max: Math.max(a.len, b.len) + 2 } }; }
  // like Object.assign, but a key given as undefined is removed (a screen inside a lesson takes the lesson's group)
  function mix(base, extra) { extra = extra || {}; Object.keys(extra).forEach(function (k) { if (extra[k] === undefined) delete base[k]; else base[k] = extra[k]; }); return base; }
  function byChoice(map) { return function (i) { return map[i] ? [map[i]] : ['slip']; }; }

  /* ---------- feedback lines for the ruler (made at load, so every line has a clip) ---------- */
  var LN = {
    noRead: T('Set the length with + and −, ~ then check.', 'Set the length with the plus and minus buttons, ~ then check.'),
    at1: T('It starts at 1, not 0. ~ Slide the ruler to 0, ~ or count the spaces.'),
    endNum: T('It does not start at 0. ~ Count the spaces from one end to the other.'),
    ticks: T('Count the spaces, ~ not the marks.'),
    other: T('Count the spaces again, ~ from one end to the other.'),
    align: T('Slide the ruler ~ until the end sits at 0.'),
    gaps: T('Look for gaps or overlaps. ~ Units go end to end.'),
    startGap: T('The first one must start ~ right at the end of the object.'),
    short: T('The units must reach the other end.'),
    tooFar: T('Too many: ~ take one away.'),
    countRead: T('Now count the units ~ and set the number.'),
    sum: T('That is both lengths together. ~ How much longer is one?'),
    ends: T('Line both up at 0 first, ~ then compare the ends.'),
    diffOther: T('Line them up at 0. ~ How far past the shorter one ~ does the longer one go?')
  };

  /* ---------- the detective: what a wrong ruler state might mean ---------- */
  function detMeasure(st) {
    if (!st || st.reading === undefined || st.length === undefined) return ['slip'];
    var r = st.reading, L = st.length, s = st.objectStart, e = st.objectEnd;
    if (r == null || r === L) return ['slip'];
    if (s === 1 && r === e) return ['start-at-1'];   // could also be the end number: the follow-up question tells them apart
    if (s !== 0 && r === e) return ['end-number'];
    if (r === L + 1) return ['count-ticks'];
    return ['slip'];
  }
  function diagMeasure(st) {
    if (!st || st.reading == null) return LN.noRead;
    if (st.objectStart === 1 && st.reading === st.objectEnd) return LN.at1;
    if (st.objectStart !== 0 && st.reading === st.objectEnd) return LN.endNum;
    if (st.reading === st.length + 1) return LN.ticks;
    return LN.other;
  }
  function detUnits(st) {
    if (!st || st.reading == null || st.gaps === undefined) return ['slip'];
    if (st.gaps > 0 || st.overlaps > 0 || (st.count && !st.startOk)) return ['gaps-overlaps'];
    return ['slip'];
  }
  function diagUnits(st) {
    if (!st || st.gaps === undefined) return LN.other;
    if (st.gaps > 0 || st.overlaps > 0) return LN.gaps;
    if (st.count && !st.startOk) return LN.startGap;
    if (!st.endOk) return st.reach > st.length ? LN.tooFar : LN.short;
    if (st.reading !== st.count) return st.reading == null ? LN.noRead : LN.countRead;
    return LN.other;
  }
  function detCompare(st) {
    if (!st || st.reading === undefined || !st.objects || st.objects.length < 2) return ['slip'];
    var r = st.reading, a = st.objects[0], b = st.objects[1];
    if (r == null || r === st.diff) return ['slip'];
    if (r === a.len + b.len) return ['add-for-diff'];
    if (!st.allAligned && r === Math.abs(a.end - b.end)) return ['end-number'];
    return ['slip'];
  }
  function diagCompare(st) {
    if (!st || !st.objects) return LN.diffOther;
    if (st.reading == null) return LN.noRead;
    if (st.reading === st.objects[0].len + st.objects[1].len) return LN.sum;
    if (!st.allAligned) return LN.ends;
    return LN.diffOther;
  }

  /* ---------- item helpers (answers computed from the item's numbers) ---------- */
  function unitName(u, n) { return UW[u][n === 1 ? 0 : 1]; }
  // measure one object with a ruler that slides; it starts somewhere other than 0
  function measure(group, o, unit, start, cap, extra) {
    var cfg = { unit: unit, objects: [o], objectStart: start, readout: 'hidden' };
    if (unit === 'cm') cfg.max = Math.max(12, o.len + start + 1);
    return mix({ group: group, dim: 'procedure', claim: 'measure', kind: 'tool', tool: 'ruler', cfg: cfg, data: { value: o.len },
      check: function (st) { return st.reading === st.length && st.length === o.len; }, example: { objectStart: 0, reading: o.len },
      detect: detMeasure, diag: diagMeasure, say: T(cap) }, extra);
  }
  // the ruler is fixed and the object does not start at 0: count the spaces (or subtract)
  function offsetTool(group, o, unit, start, cap, extra) {
    var it = measure(group, o, unit, start, cap, mix({ claim: 'offset', example: { reading: o.len } }, extra));
    if (!extra || !extra.cfg) it.cfg.dragRuler = false;
    return it;
  }
  // read a still picture: the object starts at `start` (2 or more, so "end number" and "one too many" never coincide)
  function offsetPic(o, unit, start, rot, cap, extra) {
    if (start < 2) throw new Error('offsetPic needs a start of 2 or more');
    var L = o.len, u = UN[unit], vals = [L + 1, L, start + L], tags = ['count-ticks', null, 'end-number'];
    var ch = [], map = {}, ans = 0;
    for (var i = 0; i < 3; i++) { var from = (i + rot) % 3; ch.push(vals[from] + ' ' + u); if (tags[from]) map[i] = tags[from]; else ans = i; }
    return mix({ group: 'offset', dim: 'procedure', claim: 'offset', kind: 'choose', fig: pic(o, unit, start), say: T(cap), choices: ch, ans: ans,
      data: { n: L, wrongN: start + L }, detect: byChoice(map) }, extra);
  }
  // lay copies of a unit along the object, end to end, then say how many
  function units(group, o, uname, ukind, ulen, preset, cap, extra) {
    var n = o.len / ulen; if (n !== Math.round(n)) throw new Error('units must fit exactly');
    var cfg = { unit: 'cm', objects: [o], repeatUnit: { name: uname, kind: ukind, len: ulen, units: preset } };
    return mix({ group: group, dim: 'procedure', claim: 'units', kind: 'tool', tool: 'ruler', cfg: cfg, data: { value: n },
      check: function (st) { return st.count === n && st.gaps === 0 && st.overlaps === 0 && st.startOk && st.endOk && st.reading === n; },
      example: { count: n, reading: n }, detect: detUnits, diag: diagUnits, say: T(cap) }, extra);
  }
  // two objects that slide along a fixed ruler: how much longer?
  function compare(group, a, b, unit, cap, extra) {
    var d = Math.abs(a.len - b.len);
    var cfg = { unit: unit, max: Math.max(a.start + a.len, b.start + b.len, a.len, b.len) + 1, objects: [a, b], dragRuler: false, dragObject: true, ask: 'difference', readout: 'hidden' };
    return mix({ group: group, dim: 'procedure', claim: 'compare', kind: 'tool', tool: 'ruler', cfg: cfg, data: { value: d },
      check: function (st) { return st.reading === d && st.diff === d; }, example: { objects: [{ start: 0 }, { start: 0 }], reading: d },
      detect: detCompare, diag: diagCompare, say: T(cap) }, extra);
  }
  // how much longer, from a still picture with both objects at 0
  function comparePic(a, b, unit, rot, cap, extra) {
    var u = UN[unit], d = Math.abs(a.len - b.len), vals = [d, a.len + b.len, Math.max(a.len, b.len)], tags = [null, 'add-for-diff', 'slip'];
    var ch = [], map = {}, ans = 0;
    for (var i = 0; i < 3; i++) { var from = (i + rot) % 3; ch.push(vals[from] + ' ' + u); if (tags[from]) map[i] = tags[from]; else ans = i; }
    return mix({ group: 'compare', dim: 'procedure', claim: 'compare', kind: 'choose', fig: twoPic(a, b, unit), say: T(cap), choices: ch, ans: ans,
      data: { n: d, wrongN: a.len + b.len }, detect: byChoice(map) }, extra);
  }
  function pick(group, claim, cap, choices, ans, map, extra) { return mix({ group: group, dim: 'concept', claim: claim, kind: 'choose', say: T(cap), choices: choices, ans: ans, detect: byChoice(map) }, extra); }
  // a transfer question answered on the dials
  function dialQ(group, calc, cap, fig, det) {
    var ans = calc.slice(1).reduce(function (acc, x, i, arr) { return i % 2 ? acc : arr[i] === '+' ? acc + arr[i + 1] : acc - arr[i + 1]; }, calc[0]);
    return { group: group, claim: 'apply', dim: 'concept', kind: 'dial', ans: ans, data: { calc: calc }, dial: { places: ['t', 'o'] }, fig: fig, say: T(cap), detect: det(ans) };
  }

  var PENCIL = function (len, x) { return obj('pencil', 'pencil', len, x); }, CRAYON = function (len, x) { return obj('crayon', 'crayon', len, x); };
  var LEAF = function (len, x) { return obj('palm leaf', 'leaf', len, x); }, RIBBON = function (len, x) { return obj('ribbon', 'ribbon', len, x); };

  /* ---------- more than one way (the Flexible dimension): the same length with a ruler and with repeated units ---------- */
  var FLAT = { group: undefined, dim: undefined, claim: undefined };  // a screen inside a twoways item takes the item's group, dim and claim
  // two screens, both scored: measure with the ruler, then lay units end to end along the same object
  function flexRulerUnits(o, start, uname, ukind, ulen, preset) {
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      measure(null, o, 'cm', start, 'Measure the ' + o.name + ' with the ruler. ~ Slide the ruler if you need to.', FLAT),
      units(null, o, uname, ukind, ulen, preset, 'Now measure the same ' + o.name + ' a second way: ~ with ' + uname + 's end to end. ~ How many ' + uname + 's long is it?', FLAT)
    ] };
  }
  // units first, then the ruler
  function flexUnitsRuler(o, start, uname, ukind, ulen, preset) {
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      units(null, o, uname, ukind, ulen, preset, 'Measure the ' + o.name + ' with ' + uname + 's end to end. ~ How many ' + uname + 's long is it?', FLAT),
      measure(null, o, 'cm', start, 'Now measure the same ' + o.name + ' a second way: ~ with the ruler, in centimetres.', FLAT)
    ] };
  }
  function flexSupport() {
    var o = obj('straw', 'stick', 6);
    return measure('twoways', o, 'cm', 2, 'The straw is 3 paper clips long. ~ Now use the ruler. ~ Slide it so the straw starts at 0. ~ How many centimetres?',
      { dim: 'flexible', claim: 'flexible', support: true, cfg: { unit: 'cm', max: 12, objects: [o], objectStart: 2, readout: 'live' } });
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: unitPic(RIBBON(12), 'paper clip', 'clip', 3, [0, 3, 6, 9]), say: T('One ribbon, two ways to measure it. ~ With a ruler: ~ 12 cm. ~ With paper clips end to end: ~ 4 clips. ~ The ribbon did not change: ~ only the unit did.') },
      { kind: 'choose', say: T('A pencil is 4 cubes long. ~ Each cube is 2 cm. ~ How long is it with a ruler?'), choices: ['8 cm', '4 cm', '6 cm'], ans: 0,
        detect: byChoice({ 1: 'bigger-unit-more', 2: 'count-error' }), hint: T('Count by 2s: ~ one 2 for each cube.'), right: T('Yes! ~ 2, 4, 6, 8: ~ 8 cm.') }
    ] };
  }

  G23.module({
    id: 'me-length', title: 'Measuring length', grade: '2', strand: 'Measurement', icon: '📏', retainGroups: ['offset', 'measure', 'units'],
    claims: {
      'measure': 'Measures with a ruler by lining up one end with 0 and reading the other end (cm and inches)',
      'offset': 'Finds a length when the object does not start at 0, by counting spaces or subtracting',
      'units': 'Measures with copies of a unit laid end to end, with no gaps or overlaps',
      'unit-size': 'Explains that a bigger unit gives a smaller number of units, and a smaller unit a bigger number',
      'estimate': 'Chooses a sensible unit and tool, and estimates lengths in cm, m, inches and feet',
      'compare': 'Finds how much longer one object is than another',
      'apply': 'Uses length ideas in new situations: where an object ends, and the length of a path',
      'flexible': 'Measures the same length more than one way: with a ruler and with copies of a unit, and sees both describe the same length'
    },
    misconceptions: {
      'start-at-1': { label: 'Starts measuring at 1 instead of 0', foundational: true, warmup: 'len-zero' },
      'end-number': { label: 'Reads the number at the end when the object does not start at 0', foundational: true, warmup: 'len-zero' },
      'count-ticks': { label: 'Counts the tick marks instead of the spaces between them (one too many)', warmup: 'len-spaces' },
      'gaps-overlaps': { label: 'Leaves gaps or overlaps between units', foundational: true, warmup: 'len-units' },
      'bigger-unit-more': { label: 'Thinks a bigger unit gives a bigger number (more metres than centimetres)', foundational: true, warmup: 'len-unit-size' },
      'add-for-diff': { label: 'Adds the two lengths when the question asks how much longer', warmup: 'len-compare' },
      'unit-sense': { label: 'Estimates or chooses units far from real objects (a pencil in metres)', warmup: 'len-benchmarks' },
      'count-error': { label: 'Calculation errors, no clear pattern yet' }
    },
    probes: {
      // the right answer (slide to 0 or count the spaces) supports neither explanation; reading the end points to end-number
      'start-at-1': { confirm: [0], alt: { 2: 'end-number' },
        screen: { kind: 'choose', fig: pic(PENCIL(5), 'cm', 1), say: T('Quick question. ~ Daniel put his pencil at 1, ~ like this. ~ What should he do?'),
          choices: ['Nothing: rulers start at 1', 'Slide it to 0, or count the spaces', 'Read the end: 6 cm'], ans: 1 } },
      'end-number': { confirm: [0], alt: { 2: 'count-ticks' },
        screen: { kind: 'choose', fig: pic(PENCIL(5), 'cm', 2), say: T('Quick question. ~ This pencil starts at 2. ~ How long is it?'),
          choices: ['7 cm: the end number', '5 cm', '6 cm: there are 6 marks'], ans: 1 } },
      'count-ticks': { confirm: [0],
        screen: { kind: 'choose', fig: pic(CRAYON(3), 'cm', 0, { max: 8 }), say: T('Quick question. ~ Omar counts the marks: ~ 0, 1, 2, 3. ~ 4 marks, ~ so he says 4 cm. ~ Is he right?'),
          choices: ['Yes: 4 marks, 4 cm', 'No: count the spaces, 3 cm'], ans: 1 } },
      'gaps-overlaps': { confirm: [0],
        screen: { kind: 'choose', fig: unitPic(RIBBON(12), 'paper clip', 'clip', 3, [0, 4.5, 9], { showGaps: true }), say: T('Quick question. ~ Sofia says the ribbon is 3 paper clips long. ~ Do you agree?'),
          choices: ['Yes: there are 3 clips', 'No: there are gaps, so it is more'], ans: 1 } },
      // "the same number" also ignores the size of the unit, so it confirms too
      'bigger-unit-more': { confirm: [0, 2],
        screen: { kind: 'choose', say: T('Quick question. ~ Yousef measures a door in metres. ~ Reem measures it in centimetres. ~ Who gets the bigger number?'),
          choices: ['Yousef: metres are bigger', 'Reem: centimetres are small', 'They get the same number'], ans: 1 } },
      'add-for-diff': { confirm: [0],
        screen: { kind: 'choose', fig: twoPic(PENCIL(9), CRAYON(6)), say: T('Quick question. ~ How much longer is the pencil ~ than the crayon?'),
          choices: ['15 cm: 9 + 6', '3 cm: 9 − 6', '9 cm'], ans: 1 } }
    },
    warmups: {
      'len-zero': { title: 'Where does a ruler start?', skill: 'me-length',
        demo: { tool: 'ruler', cfg: { unit: 'cm', objects: [{ name: 'pencil', kind: 'pencil', len: 6 }], objectStart: 1, readout: 'live', ask: 'none' } },
        launch: 'Show a pencil lined up with 1 on the ruler. Ask: "Mateo says it is 7 cm, because it ends at 7. Do you agree?"',
        steps: ['Take votes, then count the centimetre spaces under the pencil together: 6.', 'Slide the ruler so the pencil starts at 0. Now the end number is 6.', 'Slide the pencil to start at 3. Ask: how can we find the length now? (count spaces, or 9 − 3)'],
        talk: ['Why is 0 the start, not 1?', 'How can you measure with a broken ruler that starts at 4?'],
        listen: 'Listen for "count the spaces" or "take away the start". Students who say 7 are reading the end number or starting at 1.' },
      'len-spaces': { title: 'Marks or spaces?', skill: 'me-length',
        demo: { tool: 'ruler', cfg: { unit: 'cm', objects: [{ name: 'crayon', kind: 'crayon', len: 3 }], objectStart: 0, dragRuler: false, readout: 'live', ask: 'none', max: 8 } },
        launch: 'Show a 3 cm crayon at 0. Say: "Omar counted 4 marks, so he says 4 cm." Ask: "Is the crayon 4 cm?"',
        steps: ['Put a finger on each space and count: 1, 2, 3.', 'Point out that the first mark is 0: nothing has been measured yet.', 'Try a 5 cm crayon: how many marks, how many spaces?'],
        talk: ['Why is there always one more mark than spaces?', 'Where is the first centimetre on a ruler?'],
        listen: 'Listen for "a centimetre is the space between two marks". Students who say 4 are counting marks.' },
      'len-units': { title: 'End to end, no gaps', skill: 'me-length',
        demo: { tool: 'ruler', cfg: { unit: 'cm', objects: [{ name: 'ribbon', kind: 'ribbon', len: 12 }], repeatUnit: { name: 'paper clip', kind: 'clip', len: 3, units: [0, 4, 8] }, showGaps: true, readout: 'live', ask: 'count' } },
        launch: 'Show 3 paper clips along a ribbon with gaps between them. Ask: "Sofia says the ribbon is 3 clips long. Is it?"',
        steps: ['Point to the gaps: no clip measured those parts.', 'Slide the clips end to end, starting at the very end of the ribbon.', 'Add clips until they reach the other end: 4 clips.'],
        talk: ['What happens to the count if clips overlap?', 'Why must the first clip start at the end of the ribbon?'],
        listen: 'Listen for "end to end" and "no gaps". Students who accept 3 are leaving gaps.' },
      'len-unit-size': { title: 'Bigger unit, smaller number', skill: 'me-length',
        demo: { tool: 'ruler', cfg: { unit: 'cm', objects: [{ name: 'ribbon', kind: 'ribbon', len: 12 }], repeatUnit: { name: 'cube', kind: 'cube', len: 2, units: [0, 2, 4, 6, 8, 10] }, readout: 'live', ask: 'none' } },
        launch: 'Ask: "A door is 2 metres tall. Will it be more or fewer than 2 in centimetres?" Thumbs up for more, down for fewer.',
        steps: ['Show the ribbon measured with 2 cm cubes: 6 cubes.', 'Show the same ribbon with 1 cm cubes: 12. The ribbon did not change.', 'Ask: what would happen with 4 cm blocks? (3)'],
        talk: ['Why do small units give a big number?', 'Which number is bigger for your classroom: metres or centimetres?'],
        listen: 'Listen for "smaller units, so we need more of them". Students who say "metres, because metres are bigger" have it the wrong way round.' },
      'len-compare': { title: 'How much longer?', skill: 'me-length',
        demo: { tool: 'ruler', cfg: { unit: 'cm', max: 12, objects: [{ name: 'pencil', kind: 'pencil', len: 9, start: 1 }, { name: 'crayon', kind: 'crayon', len: 6, start: 3 }], dragRuler: false, dragObject: true, ask: 'none', readout: 'live' } },
        launch: 'Show a 9 cm pencil and a 6 cm crayon. Ask: "How much longer is the pencil? Faisal says 15 cm."',
        steps: ['Slide both to start at 0.', 'Point to the part of the pencil that sticks out past the crayon: 3 cm.', 'Write 9 − 6 = 3. Ask: when would 9 + 6 be the right question?'],
        talk: ['Where is "how much longer" on the picture?', 'Can the difference be longer than the pencil?'],
        listen: 'Listen for "the part that sticks out" or "the difference". Students who say 15 are adding.' },
      'len-benchmarks': { title: 'About how long?', skill: 'me-length',
        demo: { tool: 'ruler', cfg: { unit: 'm', max: 5, objects: [{ name: 'whiteboard', kind: 'bar', len: 3, color: '#DDE7EE' }], readout: 'live', ask: 'none' } },
        launch: 'Ask: "Is the whiteboard about 3 cm, 3 m or 30 m long?"',
        steps: ['Show benchmarks: a fingernail is about 1 cm wide, a big step is about 1 m, the top of a thumb is about 1 inch, a long ruler is about 1 foot.', 'Estimate three classroom objects, then measure one.', 'Ask which tool fits: a 15 cm ruler or a metre tape?'],
        talk: ['What do you know that is about 1 metre long?', 'Why would you not measure a pencil in metres?'],
        listen: 'Listen for students comparing with a benchmark. Answers like "a pencil is 15 metres" show weak unit sense.' }
    },
    howOptions: ['I counted on', 'I counted back', 'I added the parts', 'I just knew it'],
    fb: {
      right: [S('Yes! ~ That\'s it.'), S('You got it!'), S('Well done!')],
      tryAgain: S('Not quite. ~ Have another try.'), onePlace: S('Try one step at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check the digits.'), packOnes: S('Check the ones.'), packTens: S('Check the tens.'), checkH: S('Check the hundreds.'), checkT: S('Check the tens.'), checkO: S('Check the ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: S('Not quite. ~ Think about where it starts ~ and where it ends.'),
      solveHint: S('Not quite. ~ A number line can help.'),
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
        { kind: 'choose', predict: true, fig: chips([['✋', 4, 'hand spans, Omar'], ['📎', 16, 'paper clips, Ji-woo']]),
          say: T('Omar measured a date palm leaf ~ with his hand: ~ 4 hand spans. ~ Ji-woo measured the same leaf ~ with paper clips: ~ 16 clips. ~~ Whose leaf is longer?'),
          choices: ['Omar\'s', 'Ji-woo\'s', 'It is the same leaf'], after: T('Let\'s look at both.') },
        { kind: 'talk', fig: lazy(function (F) { return F.ruler({ unit: 'cm', objects: [{ name: 'palm leaf', kind: 'leaf', len: 16 }], repeatUnit: { name: 'hand span', kind: 'block', len: 4, units: [0, 4, 8, 12] } }) + F.ruler({ unit: 'cm', objects: [{ name: 'palm leaf', kind: 'leaf', len: 16 }], repeatUnit: { name: 'paper clip', kind: 'clip', len: 1, count: 16 } }); }),
          say: T('It is the same leaf! ~ Hand spans are big, ~ so Omar needed only 4. ~ Paper clips are small, ~ so Ji-woo needed 16. ~ Bigger units, ~ fewer of them.') }
      ] },
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'ruler', cfg: { unit: 'cm', max: 15, objects: [LEAF(10)], objectStart: 3, ask: 'none', readout: 'live' },
          say: T('A leaf from a farm near Riyadh. ~ Drag the ruler, ~ or use ◀ ▶, ~ until the leaf starts at 0.', 'A leaf from a farm near Riyadh. ~ Drag the ruler, ~ or use the arrow buttons, ~ until the leaf starts at 0.'),
          goal: function (st) { return st.aligned; }, example: { objectStart: 0 },
          goalSay: T('The leaf starts at 0. ~ Now the end number is the length: ~ 10 cm.') }
      ] },
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: pic(PENCIL(6), 'cm', 1), say: T('Mateo put his pencil at 1. ~ It ends at 7. ~~ Is the pencil 7 cm long?'),
          choices: ['Yes, 7 cm', 'No, shorter', 'No, longer'], after: T('Let\'s slide the ruler and see.') },
        measure(null, PENCIL(6), 'cm', 1, 'Slide the ruler so the pencil starts at 0. ~ How long is it?',
          { group: undefined, dim: undefined, detect: undefined, ev: 'visual', cfg: { unit: 'cm', max: 12, objects: [PENCIL(6)], objectStart: 1, readout: 'live' },
            done: T('6 cm! ~ Starting at 1 ~ made Mateo\'s answer 1 too many.'), note: 'Line up one end with [0|1|the edge of the ruler].' }),
        { kind: 'choose', ev: 'visual', claim: 'offset', say: T('Always, sometimes or never? ~ The number at the end ~ is the length.'), choices: ['Always', 'Sometimes', 'Never'], ans: 1,
          hint: T('Think of Mateo\'s pencil at 1.'), right: T('Sometimes! ~ Only when the object starts at 0.') },
        units(null, RIBBON(12), 'paper clip', 'clip', 3, [], 'Measure the ribbon with paper clips. ~ Tap + to add clips, ~ end to end.',
          { group: undefined, dim: undefined, detect: undefined, ev: 'visual', done: T('4 paper clips, ~ end to end, ~ with no gaps.'), note: 'Put units end to end, with no [gaps or overlaps|colours|numbers].' }),
        { kind: 'choose', ev: 'visual', claim: 'unit-size', fig: unitPic(RIBBON(12), 'paper clip', 'clip', 3, [0, 3, 6, 9]), say: T('The ribbon is 4 paper clips long. ~ Cubes are smaller than clips. ~~ Will it be more cubes, or fewer?'),
          choices: ['More cubes', 'Fewer cubes', 'The same, 4'], ans: 0, hint: T('Small units: ~ do we need many, or few?'),
          right: T('More! ~ A cube is smaller, ~ so we need more of them: ~ 12 cubes.'), note: 'The smaller the unit, the [more|fewer] units we need.' }
      ] },
      { key: 'notes', ev: 'visual', screens: [
        offsetTool(null, CRAYON(7), 'cm', 3, 'This ruler cannot slide. ~ The crayon starts at 3. ~ How long is it?',
          { group: undefined, dim: undefined, detect: undefined, cfg: { unit: 'cm', max: 12, objects: [CRAYON(7)], objectStart: 3, dragRuler: false, readout: 'live' },
            done: T('7 cm. ~ Count the spaces, ~ or take away: 10 − 3 = 7.'), note: 'When it does not start at 0, count the [spaces|marks] to the end.' }),
        compare(null, PENCIL(9, { start: 1 }), CRAYON(6, { start: 3 }), 'cm', 'Slide both to 0. ~ How much longer is the pencil?',
          { group: undefined, dim: undefined, detect: undefined, cfg: { unit: 'cm', max: 12, objects: [PENCIL(9, { start: 1 }), CRAYON(6, { start: 3 })], dragRuler: false, dragObject: true, ask: 'difference', readout: 'live' },
            done: T('3 cm longer. ~ 9 − 6 = 3.'), note: 'How much longer is the [difference|total] of the two lengths.' }),
        { kind: 'talk', fig: { html: '<div class="pv-shop"><div><span class="pv-ico">📏</span><b>cm</b><small>centimetre · سنتيمتر</small></div><div><span class="pv-ico">🚪</span><b>m</b><small>metre · متر</small></div><div><span class="pv-ico">👍</span><b>in</b><small>inch</small></div><div><span class="pv-ico">🦶</span><b>ft</b><small>foot</small></div></div><p class="pv-words" style="font-size:22px">length · <span lang="ar" dir="rtl">الطول</span> &nbsp; ruler · <span lang="ar" dir="rtl">مسطرة</span></p>' },
          say: T('We measure length in centimetres and metres. ~ In America, ~ people also use inches and feet. ~ 100 cm make 1 metre.', 'We measure length in centimeters and meters. ~ In America, ~ people also use inches and feet. ~ One hundred centimeters make one meter.') },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },
      { key: 'guided', groups: ['ruler', 'units', 'mistake', 'decide'], bank: [
        measure('ruler', CRAYON(4), 'in', 1, 'This ruler is in inches. ~ Measure the crayon.', { ev: 'guided', detect: undefined, cfg: { unit: 'in', objects: [CRAYON(4)], objectStart: 1, readout: 'toggle' }, done: T('4 inches. ~ You started at 0.') }),
        measure('ruler', obj('marker', 'bar', 11, { color: '#3A7BD5' }), 'cm', 2, 'Measure the marker in centimetres.', { ev: 'guided', detect: undefined, cfg: { unit: 'cm', max: 15, objects: [obj('marker', 'bar', 11, { color: '#3A7BD5' })], objectStart: 2, readout: 'toggle' }, done: T('11 cm.') }),
        units('units', PENCIL(12), 'cube', 'cube', 2, [0, 2, 5], 'Fix the cubes: ~ end to end, no gaps. ~ How many cubes long is the pencil?', { ev: 'guided', detect: undefined, cfg: { unit: 'cm', objects: [PENCIL(12)], repeatUnit: { name: 'cube', kind: 'cube', len: 2, units: [0, 2, 5] }, showGaps: true }, done: T('6 cubes, ~ with no gaps.') }),
        units('units', LEAF(9), 'paper clip', 'clip', 3, [0, 2], 'These clips overlap. ~ Fix them, ~ then count.', { ev: 'guided', detect: undefined, cfg: { unit: 'cm', objects: [LEAF(9)], repeatUnit: { name: 'paper clip', kind: 'clip', len: 3, units: [0, 2] }, showGaps: true }, done: T('3 clips, ~ end to end.') }),
        pick('mistake', 'offset', 'Arjun measured this leaf. ~ He says it is 9 cm. ~~ Is he right?', ['Yes, 9 cm', 'No: it starts at 2, so it is 7 cm', 'No: it is 8 cm'], 1, {},
          { ev: 'guided', fig: pic(LEAF(7), 'cm', 2), data: { n: 7, wrongN: 9 }, detect: undefined, hint: T('Where does the leaf start?'), right: T('Right! ~ Arjun read the end number. ~ From 2 to 9 is 7 spaces.') }),
        pick('mistake', 'units', 'Reem says the ribbon is 4 cubes long. ~~ What went wrong?', ['Nothing: 4 cubes', 'She left gaps, so 4 is too few', 'She used too many cubes'], 1, {},
          { ev: 'guided', fig: unitPic(RIBBON(8), 'cube', 'cube', 1, [0, 2, 4, 6], { showGaps: true }), detect: undefined, hint: T('Look between the cubes.'), right: T('Right! ~ The gaps were not measured. ~ End to end, ~ it is 8 cubes.') }),
        pick('mistake', 'compare', 'Faisal says the pencil is 15 cm longer than the crayon. ~~ Is he right?', ['Yes, 15 cm', 'No: he added. It is 3 cm longer', 'No: it is 9 cm longer'], 1, {},
          { ev: 'guided', fig: twoPic(PENCIL(9), CRAYON(6)), data: { n: 3, wrongN: 15 }, detect: undefined, hint: T('Look at the part of the pencil past the crayon.'), right: T('Right! ~ 15 is both together. ~ The pencil is 3 cm longer.') }),
        { group: 'decide', dim: 'concept', claim: 'estimate', screens: [
          { kind: 'choose', ev: 'guided', say: T('Lina wants to measure the classroom whiteboard. ~ What should she use?'),
            choices: [{ t: 'A 15 cm ruler', say: T('It works, ~ but it takes many moves. ~ Is there a longer tool?') }, { t: 'A metre tape' }, { t: 'Paper clips', say: T('That would take a lot of clips! ~ Is there a longer tool?') }], ans: 1, right: T('Yes! ~ A long thing needs a long tool.') },
          measure('decide', obj('whiteboard', 'bar', 3, { color: '#DDE7EE' }), 'm', 2, 'Now measure the whiteboard ~ with the metre tape.', { ev: 'guided', detect: undefined, claim: 'measure', cfg: { unit: 'm', max: 6, objects: [obj('whiteboard', 'bar', 3, { color: '#DDE7EE' })], objectStart: 2, readout: 'toggle' }, done: T('3 metres.') })
        ] },
        { group: 'decide', dim: 'concept', claim: 'compare', screens: [
          { kind: 'choose', ev: 'guided', fig: twoPic(PENCIL(10), CRAYON(7)), say: T('The pencil is 10 cm. ~ The crayon is 7 cm. ~ How do we find how much longer the pencil is?'),
            choices: [{ t: 'Add: 10 + 7', say: T('That is both together. ~ We want the part that sticks out.') }, { t: 'Find the difference: 10 − 7' }, { t: 'Take the longer one: 10', say: T('10 is the whole pencil. ~ We want the part past the crayon.') }], ans: 1, right: T('Yes! ~ How much longer is a difference.') },
          compare('decide', PENCIL(10, { start: 2 }), CRAYON(7, { start: 1 }), 'cm', 'Slide both to 0, ~ then find the difference.', { ev: 'guided', detect: undefined, cfg: { unit: 'cm', max: 13, objects: [PENCIL(10, { start: 2 }), CRAYON(7, { start: 1 })], dragRuler: false, dragObject: true, ask: 'difference', readout: 'toggle' }, done: T('3 cm longer. ~ 10 − 7 = 3.') })
        ] }
      ] },
      { key: 'own', ev: 'independent', adaptive: true, groups: ['offset', 'measure', 'units', 'size', 'compare', 'twoways'], bank: [
        offsetPic(PENCIL(6), 'cm', 3, 0, 'How long is the pencil?'),
        offsetPic(LEAF(9), 'cm', 2, 1, 'How long is this palm leaf?'),
        offsetPic(RIBBON(7), 'cm', 4, 2, 'How long is the ribbon?'),
        offsetPic(CRAYON(3), 'in', 2, 1, 'This ruler is in inches. ~ How long is the crayon?'),
        offsetPic(obj('key', 'bar', 5, { color: '#C9A227' }), 'cm', 3, 2, 'Let\'s count the spaces together. ~ Put a finger at the start ~ and count each centimetre to the end. ~ How long is the key?', { support: true }),
        { group: 'offset', dim: 'concept', support: true, micro: true, microFor: ['end-number'], screens: [
          { kind: 'talk', fig: pic(PENCIL(5), 'cm', 3), say: T('This pencil starts at 3, ~ not 0. ~ So the end number, 8, ~ is not its length. ~ Count the spaces: ~ 1, 2, 3, 4, 5. ~ Or take away: ~ 8 − 3 = 5 cm.') },
          offsetTool(null, CRAYON(6), 'cm', 2, 'Now you. ~ The ruler cannot slide. ~ Count the spaces.', { group: undefined, dim: undefined, detect: undefined, done: T('6 cm. ~ You counted the spaces.') })
        ] },
        measure('measure', PENCIL(8), 'cm', 1, 'Measure the pencil. ~ Slide the ruler if you need to.'),
        measure('measure', CRAYON(4), 'in', 1, 'Measure the crayon in inches.', { cfg: { unit: 'in', objects: [CRAYON(4)], objectStart: 1, readout: 'hidden' } }),
        measure('measure', LEAF(11), 'cm', 2, 'Measure the palm leaf in centimetres.'),
        measure('measure', obj('eraser', 'bar', 5, { color: '#E76F51' }), 'cm', 2, 'Measure the eraser. ~ First slide the ruler ~ so the eraser starts at 0.', { support: true, cfg: { unit: 'cm', max: 12, objects: [obj('eraser', 'bar', 5, { color: '#E76F51' })], objectStart: 2, readout: 'live' } }),
        { group: 'measure', dim: 'concept', support: true, micro: true, microFor: ['start-at-1'], screens: [
          { kind: 'talk', fig: pic(PENCIL(6), 'cm', 0), say: T('A ruler starts at 0, ~ not 1. ~ The first centimetre ~ is the space from 0 to 1. ~ Line up the end with 0, ~ then read the other end.') },
          measure(null, CRAYON(5), 'cm', 1, 'Slide the ruler to 0, ~ then measure the crayon.', { group: undefined, dim: undefined, detect: undefined,
            check: function (st) { return st.aligned && st.reading === st.length && st.length === 5; }, diag: function (st) { return st && !st.aligned ? LN.align : diagMeasure(st); }, done: T('5 cm, ~ starting at 0.') })
        ] },
        { group: 'measure', dim: 'concept', support: true, micro: true, microFor: ['count-ticks'], screens: [
          { kind: 'talk', fig: pic(CRAYON(4), 'cm', 0, { max: 8 }), say: T('Count the spaces, ~ not the marks. ~ From 0 to 4 there are 5 marks, ~ but only 4 spaces. ~ The crayon is 4 cm.') },
          offsetTool(null, obj('stick', 'stick', 6), 'cm', 0, 'Count the spaces under the stick. ~ How long is it?', { group: undefined, dim: undefined, detect: undefined, cfg: { unit: 'cm', max: 10, objects: [obj('stick', 'stick', 6)], objectStart: 0, dragRuler: false, readout: 'hidden' }, done: T('6 spaces, ~ 6 cm.') })
        ] },
        units('units', RIBBON(12), 'paper clip', 'clip', 3, [0, 4, 8], 'Move the clips end to end. ~ How many clips long is the ribbon?'),
        units('units', LEAF(8), 'cube', 'cube', 2, [0, 1, 3], 'Fix the cubes, ~ then say how many cubes long the leaf is.'),
        units('units', PENCIL(9), 'paper clip', 'clip', 3, [], 'Measure the pencil with paper clips.'),
        units('units', obj('stick', 'stick', 10), 'cube', 'cube', 2, [0, 3], 'Let\'s do it together. ~ Slide each cube so it touches the one before. ~ The red marks show gaps. ~ How many cubes?', { support: true, cfg: { unit: 'cm', objects: [obj('stick', 'stick', 10)], repeatUnit: { name: 'cube', kind: 'cube', len: 2, units: [0, 3] }, showGaps: true } }),
        { group: 'units', dim: 'concept', support: true, micro: true, microFor: ['gaps-overlaps'], screens: [
          { kind: 'talk', fig: unitPic(RIBBON(12), 'paper clip', 'clip', 3, [0, 4.5, 9], { showGaps: true }), say: T('Gaps are parts nobody measured. ~ Overlaps measure a part twice. ~ Units go end to end, ~ starting right at the end of the object.') },
          units(null, RIBBON(12), 'paper clip', 'clip', 3, [0, 4, 8], 'Close the gaps, ~ add clips to the end, ~ then count.', { group: undefined, dim: undefined, detect: undefined, cfg: { unit: 'cm', objects: [RIBBON(12)], repeatUnit: { name: 'paper clip', kind: 'clip', len: 3, units: [0, 4, 8] }, showGaps: true }, done: T('4 clips, ~ no gaps.') })
        ] },
        pick('size', 'unit-size', 'A bookshelf is 2 metres long. ~ In centimetres, ~ the number will be…', ['bigger', 'smaller', 'the same'], 0, { 1: 'bigger-unit-more', 2: 'bigger-unit-more' }),
        pick('size', 'unit-size', 'Lina\'s desk is 30 paper clips long. ~ She measures it again with pencils. ~ Will she count…', ['more pencils', 'fewer pencils', 'the same, 30'], 1, { 0: 'bigger-unit-more', 2: 'bigger-unit-more' }),
        pick('size', 'estimate', 'About how long is a pencil?', ['about 15 m', 'about 15 cm', 'about 1 cm'], 1, { 0: 'unit-sense', 2: 'unit-sense' }),
        pick('size', 'estimate', 'About how tall is a classroom door?', ['about 7 inches', 'about 70 feet', 'about 7 feet'], 2, { 0: 'unit-sense', 1: 'unit-sense' }),
        pick('size', 'estimate', 'Which tool would you use ~ to measure the school hall?', ['A metre tape', 'A 15 cm ruler', 'Paper clips'], 0, { 1: 'unit-sense', 2: 'unit-sense' }),
        pick('size', 'unit-size', 'Let\'s use the picture. ~ Clips are bigger than cubes. ~ Which gives the bigger number?', ['the cubes', 'the clips', 'the same'], 0, { 1: 'bigger-unit-more', 2: 'bigger-unit-more' },
          { support: true, fig: lazy(function (F) { return F.ruler({ unit: 'cm', objects: [{ name: 'ribbon', kind: 'ribbon', len: 8 }], repeatUnit: { name: 'paper clip', kind: 'clip', len: 4, units: [0, 4] } }) + F.ruler({ unit: 'cm', objects: [{ name: 'ribbon', kind: 'ribbon', len: 8 }], repeatUnit: { name: 'cube', kind: 'cube', len: 1, count: 8 } }); }) }),
        { group: 'size', dim: 'concept', support: true, micro: true, microFor: ['bigger-unit-more'], screens: [
          { kind: 'talk', fig: lazy(function (F) { return F.ruler({ unit: 'cm', objects: [{ name: 'ribbon', kind: 'ribbon', len: 12 }], repeatUnit: { name: 'paper clip', kind: 'clip', len: 3, units: [0, 3, 6, 9] } }) + F.ruler({ unit: 'cm', objects: [{ name: 'ribbon', kind: 'ribbon', len: 12 }], repeatUnit: { name: 'cube', kind: 'cube', len: 1, count: 12 } }); }),
            say: T('The same ribbon. ~ Clips are long, ~ so we need 4. ~ Cubes are short, ~ so we need 12. ~ Bigger unit, ~ smaller number.') },
          { kind: 'choose', say: T('A rug is 3 metres long. ~ In centimetres, ~ is the number bigger or smaller?'), choices: ['bigger', 'smaller', 'the same'], ans: 0,
            hint: T('Centimetres are tiny. ~ Do we need many, or few?'), right: T('Bigger! ~ 3 metres is 300 centimetres.') }
        ] },
        { group: 'size', dim: 'concept', support: true, micro: true, microFor: ['unit-sense'], screens: [
          { kind: 'talk', fig: chips([['💅', '1 cm', 'a fingernail wide'], ['🚶', '1 m', 'a big step'], ['👍', '1 in', 'the top of a thumb'], ['📏', '1 ft', 'a long ruler']]),
            say: T('Use things you know. ~ A fingernail is about 1 cm wide. ~ A big step is about 1 metre. ~ The top of your thumb is about 1 inch. ~ A long ruler is about 1 foot.') },
          { kind: 'choose', say: T('About how long is your shoe?'), choices: ['about 20 cm', 'about 20 m', 'about 2 cm'], ans: 0, hint: T('Is it more than a fingernail? ~ Less than a big step?'), right: T('Yes! ~ About 20 centimetres.') }
        ] },
        compare('compare', PENCIL(9, { start: 1 }), CRAYON(6, { start: 3 }), 'cm', 'How much longer is the pencil ~ than the crayon?'),
        compare('compare', RIBBON(11, { start: 2 }), LEAF(7, { start: 0 }), 'cm', 'How much longer is the ribbon ~ than the leaf?'),
        comparePic(obj('marker', 'bar', 12, { color: '#3A7BD5' }), CRAYON(8), 'cm', 2, 'How much longer is the marker ~ than the crayon?'),
        compare('compare', PENCIL(8, { start: 2 }), CRAYON(5, { start: 1 }), 'cm', 'Let\'s line them up. ~ Slide both to 0. ~ How far does the pencil go past the crayon?', { support: true, cfg: { unit: 'cm', max: 11, objects: [PENCIL(8, { start: 2 }), CRAYON(5, { start: 1 })], dragRuler: false, dragObject: true, ask: 'difference', readout: 'live' } }),
        { group: 'compare', dim: 'concept', support: true, micro: true, microFor: ['add-for-diff'], screens: [
          { kind: 'talk', fig: twoPic(PENCIL(9), CRAYON(6)), say: T('How much longer ~ is the part that sticks out. ~ Line both up at 0. ~ The pencil goes 3 cm past the crayon. ~ 9 − 6 = 3, ~ not 9 + 6.') },
          comparePic(RIBBON(10), LEAF(4), 'cm', 0, 'How much longer is the ribbon ~ than the leaf?', { group: undefined, dim: undefined, detect: undefined, hint: T('Look at the part of the ribbon past the leaf.'), right: T('6 cm longer. ~ 10 − 4 = 6.') })
        ] },
        flexRulerUnits(PENCIL(9), 1, 'paper clip', 'clip', 3, []), flexRulerUnits(LEAF(8), 2, 'cube', 'cube', 2, []),
        flexUnitsRuler(RIBBON(12), 1, 'paper clip', 'clip', 3, []), flexUnitsRuler(obj('stick', 'stick', 10), 2, 'cube', 'cube', 2, []),
        flexSupport(), microTwoWays()
      ] },
      { key: 'transfer', ev: 'transfer', groups: ['end', 'path'], bank: [
        dialQ('end', [4, '+', 9], 'In a toy shop in Tokyo, ~ a toy train starts at 4 on a ruler. ~ It is 9 cm long. ~~ Where does it end?', chips([['🚂', '4', 'starts at'], ['📏', '9 cm', 'long'], ['❓', '?', 'ends at']]),
          function (ans) { return function (v) { if (v === 9) return ['end-number']; if (v === ans + 1) return ['count-ticks']; if (v === 5) return ['add-for-diff']; return ['slip']; }; }),
        dialQ('end', [30, '-', 12], 'On the Riyadh Boulevard, ~ a rope starts at 12 m on a long tape ~ and ends at 30 m. ~~ How long is the rope?', chips([['🪢', '12 m', 'starts at'], ['🪢', '30 m', 'ends at']]),
          function (ans) { return function (v) { if (v === 30) return ['end-number']; if (v === 42) return ['add-for-diff']; if (v === ans + 1) return ['count-ticks']; return ['slip']; }; }),
        dialQ('path', [4, '+', 3, '+', 5], 'An ant in a garden in Nairobi ~ walks along 3 straight sticks: ~ 4 cm, 3 cm and 5 cm. ~~ How far does it walk?', chips([['🐜', '4 cm', ''], ['🐜', '3 cm', ''], ['🐜', '5 cm', '']]),
          function (ans) { return function (v) { if (v === 5 || v === 4) return ['slip']; return Math.abs(v - ans) <= 2 ? ['slip'] : ['count-error']; }; }),
        dialQ('path', [20, '+', 15, '+', 20], 'Noura walks around a garden bed in Riyadh: ~ 20 m, then 15 m, ~ then 20 m. ~~ How far does she walk?', chips([['🌴', '20 m', ''], ['🌴', '15 m', ''], ['🌴', '20 m', '']]),
          function (ans) { return function (v) { if (v === 35 || v === 40) return ['slip']; return Math.abs(v - ans) === 10 || Math.abs(v - ans) === 1 ? ['slip'] : ['count-error']; }; })
      ] }
    ]
  });
})();
