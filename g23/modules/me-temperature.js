/* Module: Reading thermometers and scales: temperature (me-temperature, Grade 3, 3.MD.2 with temperature), the sister of
   mass-volume: together they complete the curriculum map's me-mass-volume entry. Built for AISR Grade 3 Unit 2
   (measurement weeks, after weight and capacity in December).
   Tools: the C3 vertical number line (g23/vline.js) in 'place' mode as a thermometer to set a temperature, still
   thermometers drawn in this file (one scale, two side by side, or a °C/°F thermometer; the value is never printed) and
   number dials for typed answers. Scales count by 1, 2, 5 or 10.
   The detective separates: counting every mark as 1 (the shared `scale-reading` tag from mass-volume), reading the
   nearest numbered mark instead of counting, giving the end temperature when asked for a change (or the change when
   asked for the end), thinking a taller red line or more marks always means hotter whatever the scale, and treating
   °C and °F as the same number.
   Contexts: a Riyadh summer afternoon at 46 °C, a cool January night in the desert, the AISR classroom at about 22 °C,
   body temperature 37 °C and water freezing at 0 °C; °F in Chicago and New York; London, Seoul, Nairobi and Tokyo for
   transfer. Every answer is computed from its numbers and re-derived by g23/tools/validate.js. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  var PL = { 1: 'ones', 2: 'twos', 5: 'fives', 10: 'tens' };
  function words(n) { var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero'; }
  // the spoken form of a caption: degrees read in full, numbers in words, signs read aloud
  function spoken(cap) {
    return cap.replace(/Ji-woo/g, 'Jee-woo').replace(/\b1 degree\b/g, 'one degree').replace(/ ?°C/g, ' degrees Celsius').replace(/ ?°F/g, ' degrees Fahrenheit')
      .replace(/\b(\d+)s\b/g, function (m, n) { return PL[n] || words(+n) + 's'; }).replace(/−/g, ' minus ').replace(/=/g, ' equals ')
      .replace(/\d+/g, function (n) { return words(+n); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!:])/g, '$1').trim();
  }
  function T(cap, sp) { var s = sp || spoken(cap); return s === cap ? S(cap) : S(cap, s); }
  // three choices in a fixed cycle: the right one, then the misconception, then another wrong one (rotated by k)
  function cyc(list, k) { var n = list.length, out = []; for (var i = 0; i < n; i++) out.push(list[(i - k + n * 3) % n]); return { choices: out, ans: k % n, at: function (j) { return (k + j) % n; } }; }

  /* ---------- still thermometers (SVG; the value is never printed on the scale) ---------- */
  var INK = '#1F2A37', RED = '#D64545';
  function thermoSVG(o) {
    var h = o.h || 210, top = 34, tx = 40, bot = top + h, W = 118, H = bot + 44;
    function Y(v) { return (bot - (v - o.lo) / (o.hi - o.lo) * h).toFixed(1); }
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="A thermometer marked in ' + (o.unit === '°F' ? 'degrees Fahrenheit' : 'degrees Celsius') + '">';
    s += '<text x="' + tx + '" y="16" text-anchor="middle" font-size="15" font-weight="800" fill="' + INK + '">' + (o.unit || '°C') + '</text>';
    s += '<rect x="' + (tx - 9) + '" y="' + (top - 12) + '" width="18" height="' + (h + 24) + '" rx="9" fill="#fff"/>';
    if (o.v != null) s += '<rect x="' + (tx - 5) + '" y="' + Y(o.v) + '" width="10" height="' + (bot + 10 - Y(o.v)).toFixed(1) + '" fill="' + RED + '"/>';
    s += '<rect x="' + (tx - 9) + '" y="' + (top - 12) + '" width="18" height="' + (h + 24) + '" rx="9" fill="none" stroke="' + INK + '" stroke-width="2.5"/>';
    s += '<circle cx="' + tx + '" cy="' + (bot + 24) + '" r="16" fill="' + (o.v != null ? RED : '#fff') + '" stroke="' + INK + '" stroke-width="2.5"/>';
    var n = Math.round((o.hi - o.lo) / o.minor);
    for (var i = 0; i <= n; i++) {
      var v = o.lo + i * o.minor, big = (v - o.lo) % o.major === 0, y = Y(v);
      s += '<line x1="' + (tx + 9) + '" x2="' + (tx + (big ? 28 : 19)) + '" y1="' + y + '" y2="' + y + '" stroke="' + INK + '" stroke-width="' + (big ? 3 : 2) + '"/>';
      if (big) s += '<text x="' + (tx + 33) + '" y="' + y + '" dy="0.35em" font-size="17" font-weight="800" fill="' + INK + '">' + v + '</text>';
    }
    return s + '</svg>';
  }
  // a °C scale on the left and a °F scale on the right of one tube
  function duoSVG(o) {
    var h = o.h || 220, top = 34, tx = 76, bot = top + h, W = 156, H = bot + 44;
    function Y(c) { return (bot - (c - o.lo) / (o.hi - o.lo) * h).toFixed(1); }
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="A thermometer with degrees Celsius on the left and degrees Fahrenheit on the right">';
    s += '<text x="' + (tx - 30) + '" y="16" text-anchor="middle" font-size="15" font-weight="800" fill="' + INK + '">°C</text><text x="' + (tx + 30) + '" y="16" text-anchor="middle" font-size="15" font-weight="800" fill="' + INK + '">°F</text>';
    s += '<rect x="' + (tx - 9) + '" y="' + (top - 12) + '" width="18" height="' + (h + 24) + '" rx="9" fill="#fff"/>';
    if (o.v != null) s += '<rect x="' + (tx - 5) + '" y="' + Y(o.v) + '" width="10" height="' + (bot + 10 - Y(o.v)).toFixed(1) + '" fill="' + RED + '"/>';
    s += '<rect x="' + (tx - 9) + '" y="' + (top - 12) + '" width="18" height="' + (h + 24) + '" rx="9" fill="none" stroke="' + INK + '" stroke-width="2.5"/>';
    s += '<circle cx="' + tx + '" cy="' + (bot + 24) + '" r="16" fill="' + (o.v != null ? RED : '#fff') + '" stroke="' + INK + '" stroke-width="2.5"/>';
    var n = Math.round((o.hi - o.lo) / o.minor), i, v, y, big;
    for (i = 0; i <= n; i++) {
      v = o.lo + i * o.minor; big = (v - o.lo) % o.major === 0; y = Y(v);
      s += '<line x1="' + (tx - 9) + '" x2="' + (tx - (big ? 26 : 18)) + '" y1="' + y + '" y2="' + y + '" stroke="' + INK + '" stroke-width="' + (big ? 3 : 2) + '"/>';
      if (big) s += '<text x="' + (tx - 31) + '" y="' + y + '" dy="0.35em" text-anchor="end" font-size="16" font-weight="800" fill="' + INK + '">' + v + '</text>';
    }
    var fLo = o.lo * 9 / 5 + 32, fHi = o.hi * 9 / 5 + 32;
    for (var f = Math.ceil(fLo / 10) * 10; f <= fHi; f += 10) {
      big = f % 20 === 0; y = Y((f - 32) * 5 / 9);
      s += '<line x1="' + (tx + 9) + '" x2="' + (tx + (big ? 26 : 18)) + '" y1="' + y + '" y2="' + y + '" stroke="' + INK + '" stroke-width="' + (big ? 3 : 2) + '"/>';
      if (big) s += '<text x="' + (tx + 31) + '" y="' + y + '" dy="0.35em" font-size="16" font-weight="800" fill="' + INK + '">' + f + '</text>';
    }
    return s + '</svg>';
  }
  function box(items) {
    return '<div style="display:flex;gap:26px;justify-content:center;align-items:flex-end;background:var(--paper);border:2px solid var(--line);border-radius:16px;padding:10px 16px">' +
      items.map(function (x) { return '<div style="text-align:center">' + x[0] + (x[1] ? '<div style="font-weight:800;font-size:18px;margin-top:2px">' + x[1] + '</div>' : '') + '</div>'; }).join('') + '</div>';
  }
  // one scale: [lo, hi, major, minor, value, unit]
  function th(lo, hi, major, minor, v, cap, unit) { return box([[thermoSVG({ lo: lo, hi: hi, major: major, minor: minor, v: v, unit: unit }), cap]]); }
  function duo(v) { return box([[duoSVG({ lo: 0, hi: 40, major: 10, minor: 5, v: v })]]); }
  function shop(items) { return '<div class="pv-shop">' + items.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span><b>' + x[1] + '</b><small>' + x[2] + '</small></div>'; }).join('') + '</div>'; }
  var BENCH = shop([['🧊', '0 °C', 'water freezes'], ['🏫', '22 °C', 'a comfy classroom'], ['🙂', '37 °C', 'your body']]);

  /* ---------- reading a thermometer (dial) ---------- */
  // what a reader gets by counting every mark as 1 (from the number below, or from the bottom), or by taking the nearest number
  function readings(lo, major, minor, v) {
    var below = lo + Math.floor((v - lo) / major) * major;
    return { below: below, ones: [below + (v - below) / minor, lo + (v - lo) / minor], nearest: lo + Math.round((v - lo) / major) * major };
  }
  function detectRead(lo, major, minor, v) {
    var r = readings(lo, major, minor, v);
    return function (x) {
      if (minor > 1 && r.ones.indexOf(x) >= 0) return ['scale-reading'];
      if (x !== v && (x === r.nearest || x === r.below || x === r.below + major)) return ['nearest-label'];
      if (Math.abs(x - v) === minor) return ['slip'];
      return minor > 1 ? ['scale-reading'] : ['count-error'];
    };
  }
  function readItem(lo, hi, major, minor, v, ctx, o) {
    o = o || {}; var unit = o.unit || '°C';
    var it = { group: 'read', dim: 'procedure', claim: 'read-temp', kind: 'dial', ans: v, data: { value: v }, dial: { places: ['t', 'o'] }, fig: { html: th(lo, hi, major, minor, v, null, unit) }, detect: detectRead(lo, major, minor, v),
      say: T(ctx + ' ~ What temperature does it show, in ' + unit + '?') };
    if (o.support) { it.support = true; it.say = T('From ' + lo + ' to ' + (lo + major) + ' there are ' + (major / minor) + ' small steps. ~ Each step is ' + minor + '. ~ Count by ' + minor + 's. ~ What temperature?'); }
    return it;
  }

  /* ---------- setting a temperature (the vertical line as a thermometer) ---------- */
  // the line as a thermometer: numbered every 10 degrees, °C on every number, no step size on the arrow buttons (it
  // would tell what a mark is worth) and no Done button of its own (the engine's Check is the only confirmation)
  function TH(c) { var e = 10 / c.step; return Object.assign({ suffix: '°C', stepHint: false, confirm: false }, e % 1 === 0 && c.lo % 10 === 0 ? { labelEvery: e } : {}, c); }
  function setItem(lo, hi, step, v, ctx, support) {
    var L = { up: T('Too low. ~ Each mark is ' + step + ' degrees here.'), down: T('Too high. ~ Count the marks from ' + lo + ' again.') };
    var it = { group: 'set', dim: 'procedure', claim: 'set-temp', kind: 'tool', tool: 'vline', cfg: TH({ mode: 'place', value: v, lo: lo, hi: hi, step: step, steps: ['place'], showHalf: false, readout: support ? 'live' : 'hidden' }),
      check: function (st) { return st.placed === v; }, example: { placed: v },
      detect: function (st) {
        if (!st || st.placed == null) return ['slip'];
        if (step > 1 && st.placed === lo + (v - lo) * step) return ['scale-reading'];
        if (Math.abs(st.placed - v) <= step) return ['slip'];
        if (st.placed === lo || st.placed === hi) return ['nearest-label'];
        return ['scale-reading'];
      },
      diag: function (st) { return st.placed == null ? S('Drag the card onto the thermometer.') : st.placed < v ? L.up : L.down; },
      say: T(ctx + ' ~ Show ' + v + ' °C. ~ The marks count by ' + step + 's.') };
    if (support) { it.support = true; it.say = T('Start at ' + lo + '. ~ Count up by ' + step + 's to ' + v + '. ~ Put the card there.'); }
    return it;
  }

  /* ---------- a temperature change ---------- */
  // find: from a to b, how many degrees warmer or colder (the end temperature b is the tempting wrong answer)
  function detectFind(a, b) {
    var ans = Math.abs(b - a);
    return function (x) { if (x === b) return ['change-as-end']; if (x === a + b) return ['op-confusion']; return Math.abs(x - ans) === 1 ? ['slip'] : ['count-error']; };
  }
  // end: from a, d degrees warmer or colder (the change d is the tempting wrong answer)
  function detectEnd(a, d, warm) {
    var ans = warm ? a + d : a - d;
    return function (x) { if (x === d) return ['change-as-end']; if (x === (warm ? a - d : a + d)) return ['op-confusion']; return Math.abs(x - ans) === 1 ? ['slip'] : ['count-error']; };
  }
  function changeFind(a, b, s1, s2, ctx, scale, support) {
    var d = Math.abs(b - a), word = b > a ? 'warmer' : 'colder';
    var it = { group: 'change', dim: 'concept', claim: 'change', kind: 'dial', ans: d, data: { calc: b > a ? [b, '-', a] : [a, '-', b] }, dial: { places: ['t', 'o'] },
      fig: { html: box([[thermoSVG({ lo: scale[0], hi: scale[1], major: scale[2], minor: scale[3], v: a }), s1 + ': ' + a + ' °C'], [thermoSVG({ lo: scale[0], hi: scale[1], major: scale[2], minor: scale[3], v: b }), s2 + ': ' + b + ' °C']]) },
      detect: detectFind(a, b), say: T((ctx ? ctx + ' ~ ' : '') + 'How many degrees ' + word + ' did it get?') };
    if (support) { it.support = true; it.say = T('Count up from ' + Math.min(a, b) + ' to ' + Math.max(a, b) + '. ~ How many degrees ' + word + '?'); }
    return it;
  }
  function changeEnd(a, d, warm, s1, ctx, support) {
    var ans = warm ? a + d : a - d;
    var it = { group: 'change', dim: 'concept', claim: 'change', kind: 'dial', ans: ans, data: { calc: [a, warm ? '+' : '-', d] }, dial: { places: ['t', 'o'] },
      fig: { html: shop([[warm ? '🌅' : '🌇', a + ' °C', s1], [warm ? '⬆️' : '⬇️', d + '°', warm ? 'warmer' : 'colder'], ['❓', '?', 'now']]) },
      detect: detectEnd(a, d, warm), say: T(ctx + ' ~ What is the temperature now?') };
    if (support) { it.support = true; it.say = T('Start at ' + a + ' °C. ~ It gets ' + d + ' degrees ' + (warm ? 'warmer, ~ so count up ' : 'colder, ~ so count back ') + d + '. ~ What is it now?'); }
    return it;
  }

  /* ---------- comparing two thermometers with different scales ---------- */
  // A and B: [lo, hi, major, minor, v]; the taller red line is always the colder one, so the height cannot decide
  function cmpFig(A, B) { return box([[thermoSVG({ lo: A[0], hi: A[1], major: A[2], minor: A[3], v: A[4] }), 'A'], [thermoSVG({ lo: B[0], hi: B[1], major: B[2], minor: B[3], v: B[4] }), 'B']]); }
  function compareItem(A, B, hotter, ctx, support) {
    var ha = (A[4] - A[0]) / (A[1] - A[0]), hb = (B[4] - B[0]) / (B[1] - B[0]);
    var want = hotter ? (A[4] > B[4] ? 0 : 1) : (A[4] < B[4] ? 0 : 1), tallerIsColder = (ha > hb) === (A[4] < B[4]);
    var it = { group: 'compare', dim: 'concept', claim: 'compare', kind: 'choose', fig: { html: cmpFig(A, B) }, choices: ['Thermometer A', 'Thermometer B', 'They are the same'], ans: want,
      detect: function (i) { return i === 1 - want && tallerIsColder ? ['marks-not-degrees'] : ['slip']; },
      say: T((ctx ? ctx + ' ~ ' : '') + 'Which is ' + (hotter ? 'hotter' : 'colder') + '?') };
    if (support) { it.support = true; it.say = T('Read the number on each thermometer first. ~ Which is ' + (hotter ? 'hotter' : 'colder') + '?'); }
    return it;
  }
  function countMarks(name, nA, stepA, nB, stepB, k) {
    var a = nA * stepA, b = nB * stepB, hot = a > b ? 'A' : 'B', c = cyc(['No: ' + hot + ' is hotter', 'Yes: ' + nA + ' marks is more', 'You cannot tell'], k);
    return { group: 'compare', dim: 'concept', claim: 'compare', kind: 'choose', fig: { html: cmpFig([0, nA * stepA + 2 * stepA, 10 * Math.max(1, stepA), stepA, a], [0, 40, 10, stepB, b]) }, choices: c.choices, ans: c.ans,
      detect: function (i) { return i === c.at(1) ? ['marks-not-degrees'] : ['slip']; },
      say: T(name + ' counts ' + nA + ' marks on A ~ and ' + nB + ' marks on B. ~ ' + name + ' says A is hotter. ~~ Is that right?') };
  }

  /* ---------- °C and °F, and benchmarks ---------- */
  function F(c) { return c * 9 / 5 + 32; }
  function duoItem(c, k) {
    var ch = cyc([F(c) + ' °F', c + ' °F', F(c + 10) + ' °F'], k);
    return { group: 'units', dim: 'concept', claim: 'units', kind: 'choose', fig: { html: duo(c) }, choices: ch.choices, ans: ch.ans,
      detect: function (i) { return i === ch.at(1) ? ['c-f-same'] : ['slip']; }, say: T('The red line is at ' + c + ' °C. ~ What does the °F side show?') };
  }
  function colderItem(n, k) {
    var ch = cyc([n + ' °F', n + ' °C', 'They are the same'], k);
    return { group: 'units', dim: 'concept', claim: 'units', kind: 'choose', choices: ch.choices, ans: ch.ans, fig: { html: duo(null) },
      detect: function () { return ['c-f-same']; }, say: T('Which is colder: ~ ' + n + ' °C or ' + n + ' °F?') };
  }
  function senseItem(q, list, k) {
    var ch = cyc(list, k);
    return { group: 'units', dim: 'concept', claim: 'units', kind: 'choose', choices: ch.choices, ans: ch.ans, detect: function () { return ['temp-sense']; }, say: T(q) };
  }

  /* ---------- more than one way (the Flexible dimension) ---------- */
  // read a thermometer counting up from the number below, then check it counting down from the number above
  function flexCount(lo, hi, major, minor, v, k) {
    var r = readings(lo, major, minor, v), above = r.below + major, down = [], ones = [], fives = [];
    for (var x = above; x >= v; x -= minor) down.push(x);
    for (var j = 0; j < down.length; j++) ones.push(above - j);
    for (var q = 0; q < down.length; q++) fives.push(above - 5 * q);
    var ch = cyc([down.join(', '), ones.join(', '), fives.join(', ')], k);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'dial', fig: { html: th(lo, hi, major, minor, v) }, ans: v, data: { value: v }, dial: { places: ['t', 'o'] }, detect: detectRead(lo, major, minor, v), say: T('Count up from ' + r.below + '. ~ What temperature is it?') },
      { kind: 'choose', fig: { html: th(lo, hi, major, minor, v) }, say: T('Now check it a second way: ~ count down from ' + above + '. ~ Which count is right?'), choices: ch.choices, ans: ch.ans,
        detect: function (i) { return i === ch.at(1) ? ['scale-reading'] : ['slip']; } }
    ] };
  }
  // a change found by counting up on the thermometer, then checked by subtracting
  function flexChange(a, b, s1, s2, k) {
    var ch = cyc([b + ' − ' + a, b + ' − ' + (b - a + 10), a + ' − ' + (b - a)], k), scale = [Math.floor(a / 10) * 10, Math.floor(b / 10) * 10 + 10, 10, 1];
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      Object.assign(changeFind(a, b, s1, s2, 'Count up on the thermometer.', scale), { group: 'twoways', dim: 'flexible', claim: 'flexible' }),
      { kind: 'choose', say: T('Now check it a second way. ~ Which subtraction gives the same change?'), choices: ch.choices, ans: ch.ans, fig: { html: shop([['🌡️', a + ' °C', s1], ['🌡️', b + ' °C', s2]]) },
        detect: function () { return ['change-as-end']; } }
    ] };
  }
  // the same red line read in °C, then in °F
  function flexUnits(c, k) {
    var d = duoItem(c, k);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'dial', fig: { html: duo(c) }, ans: c, data: { value: c }, dial: { places: ['t', 'o'] }, detect: detectRead(0, 10, 5, c), say: T('Read the °C side. ~ What temperature is it?') },
      { kind: 'choose', fig: d.fig, choices: d.choices, ans: d.ans, detect: d.detect, say: T('Same red line, other side. ~ What does the °F side show?') }
    ] };
  }

  /* ---------- transfer ---------- */
  // a forecast strip: which day is d degrees colder (or warmer) than Sunday
  function forecast(city, base, d, warmer, icons, k) {
    var ans = warmer ? base + d : base - d, wrongDir = warmer ? base - d : base + d;
    var temps = cyc([ans, wrongDir, d], k), days = ['Monday', 'Tuesday', 'Wednesday'];
    var strip = shop([[icons[0], base + ' °C', 'Sunday']].concat(temps.choices.map(function (t, i) { return [icons[i + 1], t + ' °C', days[i]]; })));
    return { group: 'forecast', claim: 'apply', kind: 'choose', fig: { html: strip }, choices: days, ans: temps.ans,
      detect: function (i) { return i === temps.at(1) ? ['op-confusion'] : i === temps.at(2) ? ['change-as-end'] : ['slip']; },
      say: T(city + ' ~ Sunday is ' + base + ' °C. ~~ Which day is ' + d + ' degrees ' + (warmer ? 'warmer' : 'colder') + '?') };
  }
  // the start is unknown: it rose (or fell) d degrees to end
  function missingStart(city, end, d, rose, s0, s1) {
    var ans = rose ? end - d : end + d;
    return { group: 'start', claim: 'apply', kind: 'dial', ans: ans, data: { calc: [end, rose ? '-' : '+', d] }, dial: { places: ['t', 'o'] },
      fig: { html: shop([['❓', '?', s0], [rose ? '⬆️' : '⬇️', d + '°', rose ? 'warmer' : 'colder'], [rose ? '☀️' : '🌙', end + ' °C', s1]]) },
      detect: function (x) { if (x === end || x === d) return ['change-as-end']; if (x === (rose ? end + d : end - d)) return ['op-confusion']; return Math.abs(x - ans) === 1 ? ['slip'] : ['count-error']; },
      say: T(city + ' ~ The temperature ' + (rose ? 'rose' : 'fell') + ' ' + d + ' degrees ~ to ' + end + ' °C ' + s1 + '. ~~ What was it ' + s0 + '?') };
  }

  /* ---------- micro-lessons ---------- */
  function microMarks() {
    return { group: 'read', dim: 'procedure', support: true, micro: true, microFor: ['scale-reading'], screens: [
      { kind: 'talk', fig: { html: th(20, 40, 10, 2, 28) }, say: T('First find what each mark is worth. ~ From 20 to 30 there are 5 small steps. ~ So each step is 2 degrees. ~ 22, 24, 26, 28.') },
      { kind: 'dial', fig: { html: th(20, 40, 10, 2, 32) }, ans: 32, data: { value: 32 }, dial: { places: ['t', 'o'] }, say: T('Now you. ~ Count by 2s from 30. ~ What temperature?'), done: T('32 °C. ~ You counted by 2s.') }
    ] };
  }
  function microNearest() {
    return { group: 'read', dim: 'procedure', support: true, micro: true, microFor: ['nearest-label'], screens: [
      { kind: 'talk', fig: { html: th(30, 50, 10, 2, 44) }, say: T('The red line is near 40, ~ but not on it. ~ Do not just read the closest number. ~ Start at 40 and count the marks: ~ 42, 44.') },
      { kind: 'dial', fig: { html: th(30, 50, 10, 2, 36) }, ans: 36, data: { value: 36 }, dial: { places: ['t', 'o'] }, say: T('Start at 30. ~ Count the marks up to the red line. ~ What temperature?'), done: T('36 °C. ~ You counted from 30.') }
    ] };
  }
  function microSet() {
    return { group: 'set', dim: 'procedure', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: th(10, 30, 10, 1, 22) }, say: T('This thermometer counts by 1s. ~ 22 °C is 2 marks above 20: ~ a comfy classroom.') },
      { kind: 'tool', tool: 'vline', cfg: TH({ mode: 'place', value: 18, lo: 10, hi: 30, step: 1, steps: ['place'], showHalf: false, readout: 'live' }), check: function (st) { return st.placed === 18; }, example: { placed: 18 },
        diag: function (st) { return st.placed == null ? S('Drag the card onto the thermometer.') : st.placed < 18 ? S('A little higher.') : S('A little lower.'); },
        say: T('Now show 18 °C. ~ Count up from 10.'), done: T('18 °C. ~ 8 marks above 10.') }
    ] };
  }
  function microChange() {
    return { group: 'change', dim: 'concept', support: true, micro: true, microFor: ['change-as-end', 'op-confusion', 'count-error'], screens: [
      { kind: 'talk', fig: { html: box([[thermoSVG({ lo: 20, hi: 30, major: 10, minor: 1, v: 21 }), 'Start: 21 °C'], [thermoSVG({ lo: 20, hi: 30, major: 10, minor: 1, v: 28 }), 'End: 28 °C']]) },
        say: T('The end temperature is 28 °C. ~ The change is how far the red line moved: ~ from 21 up to 28. ~ That is 7 degrees warmer.') },
      { kind: 'dial', fig: { html: box([[thermoSVG({ lo: 20, hi: 30, major: 10, minor: 1, v: 23 }), 'Start: 23 °C'], [thermoSVG({ lo: 20, hi: 30, major: 10, minor: 1, v: 29 }), 'End: 29 °C']]) },
        ans: 6, data: { calc: [29, '-', 23] }, dial: { places: ['t', 'o'] }, say: T('Count up from 23 to 29. ~ How many degrees warmer?'), done: T('6 degrees warmer. ~ 29 − 23 = 6.') }
    ] };
  }
  function microCompare() {
    return { group: 'compare', dim: 'concept', support: true, micro: true, microFor: ['marks-not-degrees'], screens: [
      { kind: 'talk', fig: { html: cmpFig([0, 20, 10, 2, 18], [0, 50, 10, 5, 30]) }, say: T('A has a taller red line, ~ but its marks are 2 degrees. ~ A shows 18 °C. ~ B shows 30 °C. ~ Read the numbers, ~ not the height.') },
      { kind: 'choose', fig: { html: cmpFig([0, 10, 10, 1, 9], [0, 40, 10, 5, 25]) }, say: T('A shows 9 °C. ~ B shows 25 °C. ~ Which is hotter?'), choices: ['Thermometer A', 'Thermometer B'], ans: 1,
        hint: T('Which number is bigger?'), right: T('Yes! ~ 25 °C is hotter, ~ even though the red line is shorter.') }
    ] };
  }
  function microCF() {
    return { group: 'units', dim: 'concept', support: true, micro: true, microFor: ['c-f-same'], screens: [
      { kind: 'talk', fig: { html: duo(30) }, say: T('One red line, ~ two scales. ~ On the °C side it is 30. ~ On the °F side it is 86. ~ The numbers are different, ~ but it is the same heat.') },
      { kind: 'choose', fig: { html: duo(10) }, say: T('Is 10 °C the same as 10 °F?'), choices: ['No: 10 °C is 50 °F', 'Yes: 10 is 10'], ans: 0, hint: T('Look at both sides of the red line.'), right: T('Right! ~ 10 °F is much colder: ~ below freezing.') }
    ] };
  }
  function microSense() {
    return { group: 'units', dim: 'concept', support: true, micro: true, microFor: ['temp-sense'], screens: [
      { kind: 'talk', fig: { html: BENCH }, say: T('Use temperatures you know. ~ Water freezes at 0 °C. ~ A comfy classroom is about 22 °C. ~ Your body is about 37 °C. ~ A Riyadh summer can reach 46 °C!') }
    ] };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: th(20, 40, 10, 2, 26) }, say: T('Two ways to read it. ~ Up from 20: ~ 22, 24, 26. ~ Down from 30: ~ 28, 26. ~ Both give 26 °C.') },
      { kind: 'dial', fig: { html: th(20, 40, 10, 2, 38) }, ans: 38, data: { value: 38 }, dial: { places: ['t', 'o'] }, say: T('Count down from 40 by 2s. ~ What temperature?'), done: T('40, 38. ~ It is 38 °C.') }
    ] };
  }

  G23.module({
    id: 'me-temperature', title: 'Reading thermometers and scales: temperature', grade: '3', strand: 'Measurement', icon: '🌡️', retainGroups: ['read', 'change', 'units'],
    claims: {
      'read-temp': 'Reads a thermometer, including scales whose marks count by 2s, 5s or 10s',
      'set-temp': 'Shows a given temperature on a thermometer scale',
      'change': 'Finds a temperature change, or the new temperature after a change, in one step',
      'compare': 'Compares temperatures by their numbers, not by the height of the red line or the number of marks',
      'units': 'Uses °C benchmarks (0 °C freezing, 22 °C classroom, 37 °C body) and knows °C and °F are different scales',
      'flexible': 'Reads or finds a temperature more than one way (counting up or down; counting on or subtracting; °C and °F)',
      'apply': 'Uses temperature in new settings (a forecast, an unknown start)'
    },
    misconceptions: {
      'scale-reading': { label: 'Counts every mark as 1 when marks go up in 2s, 5s or 10s', foundational: true, warmup: 'scale' },
      'nearest-label': { label: 'Reads the nearest numbered mark instead of counting the marks', warmup: 'temp-count' },
      'change-as-end': { label: 'Gives the end temperature when asked for the change (or the change when asked for the end)', foundational: true, warmup: 'temp-change' },
      'marks-not-degrees': { label: 'Thinks a taller red line or more marks means hotter, whatever the scale', warmup: 'temp-compare' },
      'c-f-same': { label: 'Treats °C and °F as the same number', warmup: 'temp-cf' },
      'temp-sense': { label: 'Temperature estimates are far from real benchmarks', warmup: 'temp-bench' },
      'op-confusion': { label: 'Adds instead of subtracting (or the reverse)', warmup: 'op' },
      'count-error': { label: 'Counting or calculation errors, no clear pattern yet' }
    },
    probes: {
      // "10 degrees" is a reader who sees only the numbered marks: that points to reading the nearest number instead
      'scale-reading': { confirm: [0], alt: { 2: 'nearest-label' },
        screen: { kind: 'choose', fig: { html: th(0, 20, 10, 2, null) }, say: T('Quick question. ~ On this thermometer, ~ how much is each small mark worth?'), choices: ['1 degree', '2 degrees', '10 degrees'], ans: 1 } },
      'nearest-label': { confirm: [0], alt: { 2: 'scale-reading' },
        screen: { kind: 'choose', fig: { html: th(20, 40, 10, 2, 26) }, say: T('Quick question. ~ How would you read this thermometer?'), choices: ['Use the closest number', 'Count the marks up from 20', 'Count each mark as 1'], ans: 1 } },
      'change-as-end': { confirm: [0], alt: { 2: 'op-confusion' },
        screen: { kind: 'choose', say: T('Quick question. ~ It was 20 °C. ~ It got 5 degrees warmer. ~ What does the 5 tell us?'), choices: ['The new temperature', 'How much warmer it got', 'Take 5 away'], ans: 1 } },
      'marks-not-degrees': { confirm: [0],
        screen: { kind: 'choose', fig: { html: cmpFig([0, 20, 10, 2, 16], [0, 50, 10, 5, 25]) }, say: T('Quick question. ~ To find which is hotter, ~ what should you look at?'), choices: ['Which red line is taller', 'The number each red line reaches'], ans: 1 } },
      'c-f-same': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ Is 20 °C the same as 20 °F?'), choices: ['Yes: 20 is 20', 'No: 20 °F is much colder'], ans: 1 } }
    },
    howOptions: ['I counted on', 'I counted back', 'I subtracted', 'I just knew it'],
    warmups: {
      'temp-count': { title: 'Closest number, or count the marks?', skill: 'me-temperature',
        demo: { skin: 'blocks', t: 2, o: 6, readout: 'live', tool: 'vline', cfg: { mode: 'place', value: 26, lo: 20, hi: 40, step: 2, steps: ['place'], placed: 26, readout: 'live' } },
        launch: 'Draw a thermometer from 20 to 40 with marks every 2. Colour it to 26. Say: "Faisal says it is 30, because 30 is the closest number. Do you agree?"',
        steps: ['Take votes first.', 'Point to 20, then count the marks up together: 22, 24, 26.', 'Move the red line to 34 and 38. Ask which number to start from each time.'],
        talk: ['When is the closest number a good guess? When do we need the exact reading?', 'Is it quicker to count up from 30 or down from 40 to read 38?'],
        listen: 'Listen for students starting from a numbered mark and counting on. Students who say 30 are rounding, not reading.' },
      'temp-change': { title: 'Is the change the same as the temperature?', skill: 'me-temperature',
        demo: { skin: 'blocks', t: 1, o: 3, readout: 'live', tool: 'vline', cfg: { mode: 'place', value: 31, lo: 10, hi: 40, step: 1, steps: ['place'], placed: 31, readout: 'live' } },
        launch: 'Say: "At 7 o\'clock it was 18 °C in Riyadh. At noon it was 31 °C. How much warmer did it get?" Take answers: 31, 13 or 49?',
        steps: ['Draw two thermometers side by side and mark 18 and 31.', 'Count up from 18: 2 to 20, 10 to 30, 1 to 31. That is 13 degrees.', 'Write both: "The temperature is 31 °C. It got 13 degrees warmer."'],
        talk: ['What is the difference between "what temperature" and "how much warmer"?', 'It is 25 °C and gets 4 degrees colder. Which number is the change? What is the new temperature?'],
        listen: 'Listen for "the change is how far the red line moved". Students who answer 31 are naming the end, not the change.' },
      'temp-compare': { title: 'Taller red line, hotter day?', skill: 'me-temperature',
        demo: { skin: 'blocks', t: 3, o: 0, readout: 'live', tool: 'vline', cfg: { mode: 'place', value: 30, lo: 0, hi: 50, step: 5, steps: ['place'], placed: 30, readout: 'live' } },
        launch: 'Show two thermometers: A from 0 to 20 at 18, B from 0 to 50 at 30. Ask: "Lina says A is hotter because its red line is taller. Do you agree?"',
        steps: ['Read each scale first: what is each mark worth?', 'Read both numbers: 18 °C and 30 °C.', 'Agree: we compare the numbers, not the heights or the number of marks.'],
        talk: ['Why can a shorter red line be hotter?', 'When could you compare the heights? (Only when the scales are the same.)'],
        listen: 'Listen for students reading both numbers before deciding.' },
      'temp-cf': { title: 'Is 30 °C the same as 30 °F?', skill: 'me-temperature',
        demo: { skin: 'blocks', t: 3, o: 0, readout: 'live', tool: 'vline', cfg: { mode: 'place', value: 30, lo: 0, hi: 40, step: 2, steps: ['place'], placed: 30, readout: 'live' } },
        launch: 'Show a thermometer with °C on one side and °F on the other. Ask: "In Riyadh it is 30 °C. In Chicago it is 30 °F. Same weather?"',
        steps: ['Find 30 on the °C side, then look across to the °F side: 86.', 'Find 30 on the °F side: it is below freezing (0 °C is 32 °F).', 'Agree: always check the letter after the number.'],
        talk: ['Which would you wear a coat for: 30 °C or 30 °F?', 'Why do you think the US weather app shows °F?'],
        listen: 'Listen for students naming the unit when they say a temperature.' },
      'temp-bench': { title: 'About how hot?', skill: 'me-temperature',
        demo: { skin: 'blocks', t: 2, o: 2, readout: 'live', tool: 'vline', cfg: { mode: 'place', value: 22, lo: 0, hi: 50, step: 5, steps: ['place'], placed: 20, readout: 'live' } },
        launch: 'Write 0 °C, 22 °C, 37 °C and 46 °C. Ask pairs to match each to: ice, our classroom, your body, a Riyadh summer afternoon.',
        steps: ['Check the matches together.', 'Estimate: a cup of hot tea, a cool January night in the desert, a cold drink.', 'Put the estimates in order on a class thermometer.'],
        talk: ['Which benchmark helps you most?', 'Would 22 °C be a hot or a cool day for you?'],
        listen: 'Listen for students using 0, 22 and 37 as anchors.' }
    },
    fb: {
      right: [T('Yes! ~ That\'s it.'), T('You got it!'), T('Well done!')],
      tryAgain: T('Not quite. ~ Have another try.'), onePlace: T('Try one step at a time.'),
      reveal: T('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: T('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: T('Here is one way. ~ Take a look.'),
      slip: T('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: T('Check the digits.'), packOnes: T('Check the ones.'), packTens: T('Check the tens.'), checkH: T('Check the hundreds.'), checkT: T('Check the tens.'), checkO: T('Check the ones.'), zeroTens: T('The tens digit is zero.'), zeroOnes: T('The ones digit is zero.'),
      dialHint: T('Not quite. ~ Check what each mark is worth, ~ then count again.'),
      solveHint: T('Not quite. ~ Count up from the smaller temperature.'),
      'hint_op-confusion': T('Read it again. ~ Is it getting warmer or colder?'),
      'hint_change-as-end': T('Is the question asking for a temperature, ~ or for how much it changed?'),
      switchAsk: T('Yes! ~ Now show it a different way.'), switchAskTool: T('Yes! ~ Now show it with a tool.'), switchDifferent: T('Try a different way.'), switchLand: T('Use the tool to reach the answer, ~ then check.'), switchDone: T('Two different ways!'),
      howAsk: T('You did it without a tool! ~ How did you work it out?'), howThanks: T('Thank you for telling me how you did it.'),
      sameWay: T('You already found that way.'), anotherWay: T('Another way! ~ Keep going.'),
      noteTry: T('Try another word.'), notesDone: T('Your notes are complete! ~ You wrote them yourself.'),
      probeThanks: T('Thank you! ~ That helps me understand your thinking.'),
      finished: T('You did it! ~ Look at everything you can do.'),
      timeUp: T('Time is up for today! ~ Your work is saved. ~ Look at what you showed.'),
      retainIntro: T('Welcome back! ~ Let\'s see what you remember. ~ Just a few questions.')
    },
    parts: [
      /* 1. challenge: a Riyadh summer thermometer whose marks count by 2s, before any teaching */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: th(30, 50, 10, 2, 46, 'Riyadh, July') }, say: T('A summer afternoon in Riyadh. ~~ What temperature does the thermometer show?'),
          choices: ['43 °C', '46 °C', '50 °C'], after: T('Let\'s count the marks and see.') },
        { kind: 'talk', fig: { html: th(30, 50, 10, 2, 46, 'Riyadh, July') }, say: T('From 40 to 50 there are 5 small steps, ~ so each step is 2 degrees. ~ 42, 44, 46. ~ It is 46 °C. ~ Very hot!') }
      ] },

      /* 2. explore: set the classroom temperature on the thermometer */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'vline', cfg: TH({ mode: 'place', value: 22, lo: 10, hi: 30, step: 1, steps: ['place'], showHalf: false, readout: 'live' }), example: { placed: 22 },
          say: T('This thermometer counts by 1s. ~ Drag the card ~ or use the arrows. ~ Show 22 °C: ~ a comfy classroom at AISR.', 'This thermometer counts by ones. ~ Drag the card ~ or use the arrows. ~ Show twenty-two degrees Celsius: ~ a comfy classroom at A-I-S-R.'),
          goal: function (st) { return st.placed === 22; }, goalSay: T('22 °C! ~ 8 marks below 30.') }
      ] },

      /* 3. predict, then discover; always, sometimes or never */
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: { html: th(20, 40, 10, 2, 26) }, say: T('Omar counted 3 marks up from 20. ~ He says it is 23 °C. ~~ What do you think?'),
          choices: ['23 °C', '26 °C', '30 °C'], after: T('Let\'s find what each mark is worth.') },
        { kind: 'talk', fig: { html: th(20, 40, 10, 2, 26) }, say: T('From 20 to 30 there are 5 small steps. ~ 10 split into 5 steps is 2 each. ~ Count by 2s: ~ 22, 24, 26. ~ It is 26 °C, not 23.') },
        { kind: 'tool', tool: 'vline', cfg: TH({ mode: 'place', value: 34, lo: 20, hi: 40, step: 2, steps: ['place'], showHalf: false, readout: 'live' }), check: function (st) { return st.placed === 34; }, example: { placed: 34 },
          diag: function (st) { return st.placed == null ? S('Drag the card onto the thermometer.') : st.placed < 34 ? T('Too low. ~ Count by 2s from 20.') : T('Too high. ~ Count back by 2s from 40.'); },
          say: T('These marks count by 2s too. ~ Show 34 °C.'), done: T('34 °C. ~ 3 steps below 40.') },
        { kind: 'choose', ev: 'visual', claim: 'read-temp', say: T('Always, sometimes, or never? ~ Each small mark on a thermometer is 1 degree.'), choices: ['Always', 'Sometimes', 'Never'], ans: 1,
          hint: T('Think of the thermometer that counted by 2s.'), right: T('Sometimes! ~ Marks can count by 1s, 2s, 5s or 10s. ~ Always check first.'), note: 'A small mark is [sometimes|always|never] 1 degree.' }
      ] },

      /* 4. notes: benchmarks, reading by 5s, a change, °C and °F; the student completes the notes */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: shop([['🌡️', 'thermometer', 'ميزان الحرارة'], ['°', 'degree', 'درجة'], ['🔥', 'temperature', 'درجة الحرارة']]) },
          say: T('A thermometer measures temperature. ~ We count in degrees. ~ At school we use degrees Celsius: ~ °C.', 'A thermometer measures temperature. ~ We count in degrees. ~ At school we use degrees Celsius.'), note: 'A thermometer measures [temperature|weight|length].' },
        { kind: 'choose', claim: 'units', fig: { html: BENCH }, say: T('Which is about 37 °C?'), choices: ['Your body', 'A cold drink', 'Ice'], ans: 0,
          hint: T('Look at the pictures.'), right: T('Yes! ~ Your body is about 37 °C. ~ Water freezes at 0 °C.'), note: 'Water freezes at [0 °C|22 °C|37 °C].' },
        { kind: 'dial', claim: 'read-temp', fig: { html: th(0, 40, 20, 5, 35) }, ans: 35, data: { value: 35 }, dial: { places: ['t', 'o'] }, detect: detectRead(0, 20, 5, 35),
          say: T('From 20 to 40 there are 4 steps. ~ What is each step worth? ~ What temperature is it?'), done: T('35 °C. ~ Each step is 5 degrees.'), note: 'Before reading a thermometer, find what each [mark|number|colour] is worth.' },
        { kind: 'dial', claim: 'change', fig: { html: box([[thermoSVG({ lo: 10, hi: 40, major: 10, minor: 2, v: 18 }), 'Morning: 18 °C'], [thermoSVG({ lo: 10, hi: 40, major: 10, minor: 2, v: 30 }), 'Noon: 30 °C']]) },
          ans: 12, data: { calc: [30, '-', 18] }, dial: { places: ['t', 'o'] }, say: T('How many degrees warmer at noon? ~ Count up from 18 to 30.'),
          done: T('12 degrees warmer. ~ The temperature is 30 °C, ~ the change is 12.'), note: 'How much warmer is the [difference|end temperature|start temperature].' },
        { kind: 'choose', claim: 'units', fig: { html: duo(30) }, say: T('In the US, weather is in °F. ~ The red line shows 30 °C and 86 °F. ~ Is 30 °F the same as 30 °C?'), choices: ['No: 30 °F is much colder', 'Yes: 30 is 30'], ans: 0,
          hint: T('Find 30 on the °F side.'), right: T('Right! ~ 30 °F is below freezing.'), note: '°C and °F are [different|the same] scales.' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: decide what each mark is worth, decide what the question asks, find the mistake, two ways */
      { key: 'guided', groups: ['read', 'change', 'mistake', 'twoways'], bank: [
        { group: 'read', dim: 'procedure', claim: 'read-temp', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: th(30, 50, 10, 2, 38) }, say: T('A hot morning in Riyadh. ~ First, ~ what is each small mark worth?'), choices: ['1 degree', '2 degrees', '10 degrees'], ans: 1,
            hint: T('Count the steps from 30 to 40.'), right: T('Yes! ~ 5 steps make 10, ~ so each step is 2.') },
          { kind: 'dial', ev: 'guided', fig: { html: th(30, 50, 10, 2, 38) }, ans: 38, data: { value: 38 }, dial: { places: ['t', 'o'] }, say: T('Now read it. ~ What temperature?'), done: T('38 °C.') }
        ] },
        { group: 'read', dim: 'procedure', claim: 'read-temp', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: th(0, 20, 10, 1, 7, 'January night') }, say: T('A cool January night in the desert. ~ What is each small mark worth?'), choices: ['1 degree', '2 degrees', '5 degrees'], ans: 0,
            hint: T('Count the steps from 0 to 10.'), right: T('Yes! ~ 10 steps make 10.') },
          { kind: 'dial', ev: 'guided', fig: { html: th(0, 20, 10, 1, 7, 'January night') }, ans: 7, data: { value: 7 }, dial: { places: ['t', 'o'] }, say: T('What temperature is it?'), done: T('7 °C. ~ Time for a jacket!') }
        ] },
        { group: 'change', dim: 'concept', claim: 'change', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: shop([['🌅', '28 °C', 'morning'], ['☀️', '41 °C', 'afternoon']]) }, say: T('Riyadh: 28 °C in the morning, ~ 41 °C in the afternoon. ~ How much warmer? ~~ What do we need to find?'),
            choices: ['The difference', 'The afternoon temperature', 'The total'], ans: 0, hint: T('How much warmer means how far the red line moved.'), right: T('Yes! ~ The difference between 28 and 41.') },
          { kind: 'dial', ev: 'guided', fig: { html: shop([['🌅', '28 °C', 'morning'], ['☀️', '41 °C', 'afternoon']]) }, ans: 13, data: { calc: [41, '-', 28] }, dial: { places: ['t', 'o'] }, say: T('Count up from 28 to 41. ~ How many degrees warmer?'), done: T('2 to 30, ~ then 11 to 41. ~ 13 degrees warmer.') }
        ] },
        { group: 'change', dim: 'concept', claim: 'change', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: shop([['🌇', '24 °C', 'sunset'], ['⬇️', '15°', 'colder'], ['🌙', '?', 'midnight']]) }, say: T('Desert camping in January. ~ It is 24 °C at sunset, ~ then 15 degrees colder at midnight. ~~ What do we do?'),
            choices: ['Count back 15 from 24', 'Count on 15 from 24', 'The answer is 15'], ans: 0, hint: T('Colder means the red line goes down.'), right: T('Yes! ~ Colder: ~ count back.') },
          { kind: 'dial', ev: 'guided', fig: { html: shop([['🌇', '24 °C', 'sunset'], ['⬇️', '15°', 'colder'], ['🌙', '?', 'midnight']]) }, ans: 9, data: { calc: [24, '-', 15] }, dial: { places: ['t', 'o'] }, say: T('24 − 15 = ? ~ What is the temperature at midnight?'), done: T('9 °C at midnight. ~ Brr!') }
        ] },
        { group: 'mistake', dim: 'procedure', claim: 'read-temp', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: th(20, 40, 10, 2, 24) }, say: T('Arjun says this shows 20 °C, ~ because 20 is the closest number. ~~ Is he right?'), choices: ['Yes: 20 is closest', 'No: it is 24 °C', 'No: it is 22 °C'], ans: 1, data: { n: 24, wrongN: 20 },
            hint: T('Count the marks above 20.'), right: T('Right! ~ 2 marks above 20, ~ 2 degrees each: ~ 24 °C.') },
          { kind: 'choose', ev: 'guided', fig: { html: th(20, 40, 10, 2, 24) }, say: T('What should Arjun do next time?'), choices: ['Count the marks from 20', 'Read the closest number', 'Count each mark as 1'], ans: 0,
            hint: T('How did you find 24?'), right: T('Yes! ~ Start at a number, ~ then count the marks.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'change', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: shop([['🌅', '25 °C', '8 o\'clock'], ['☀️', '34 °C', 'noon']]) }, say: T('25 °C at 8 o\'clock, ~ 34 °C at noon. ~ Sofia says it got 34 degrees warmer. ~~ Is she right?'), choices: ['Yes: it is 34', 'No: 34 is the temperature at noon'], ans: 1, data: { n: 9, wrongN: 34 },
            hint: T('Is 34 a temperature or a change?'), right: T('Right! ~ 34 °C is the end temperature, ~ not the change.') },
          { kind: 'choose', ev: 'guided', say: T('What should Sofia do?'), choices: ['Find 34 − 25', 'Add 25 and 34', 'Keep 34'], ans: 0, fig: { html: shop([['🌅', '25 °C', '8 o\'clock'], ['☀️', '34 °C', 'noon']]) },
            hint: T('How far did the red line move?'), right: T('Yes! ~ 34 − 25 = 9. ~ It got 9 degrees warmer.') }
        ] },
        { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: th(20, 40, 10, 2, 26) }, say: T('Ji-woo counts up from 20: ~ 22, 24, 26. ~ Mateo counts down from 30: ~ 28, 26. ~~ Who is right?'), choices: ['Both of them', 'Only Ji-woo', 'Only Mateo'], ans: 0,
            hint: T('Did they both reach the same number?'), right: T('Both! ~ Up or down, ~ it is 26 °C.') }
        ] },
        { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: shop([['🌅', '18 °C', 'morning'], ['☀️', '31 °C', 'afternoon']]) }, say: T('Reem counts up from 18 to 31. ~ Yousef works out 31 − 18. ~~ Who finds the change?'), choices: ['Both of them', 'Only Reem', 'Only Yousef'], ans: 0,
            hint: T('Do both ways give 13?'), right: T('Both! ~ Counting up and subtracting both give 13 degrees.') }
        ] }
      ] },

      /* 6. on my own: six kinds; a miss brings a follow-up, a lesson and a fresh try */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['read', 'set', 'change', 'compare', 'units', 'twoways'], bank: [
        readItem(20, 40, 10, 2, 26, 'A warm spring day.'), readItem(30, 50, 10, 2, 46, 'A summer afternoon in Riyadh.'), readItem(0, 40, 20, 5, 35, 'A hot day at the beach.'),
        readItem(60, 100, 10, 2, 86, 'A summer day in Chicago.', { unit: '°F' }), readItem(0, 100, 50, 10, 70, 'A cup of hot tea.'), readItem(0, 20, 10, 1, 8, 'A cool January night in the desert.'),
        readItem(20, 40, 10, 2, 24, '', { support: true }), microMarks(), microNearest(),
        setItem(10, 30, 1, 22, 'Our classroom.'), setItem(20, 40, 2, 34, 'A hot afternoon.'), setItem(30, 50, 2, 46, 'Riyadh in July.'), setItem(0, 50, 5, 15, 'A spring day in London.'),
        setItem(10, 30, 1, 18, '', true), microSet(),
        changeFind(28, 46, 'Morning', 'Afternoon', 'A summer day in Riyadh.', [20, 50, 10, 2]), changeFind(31, 22, 'Before', 'After', 'The air conditioner cools our classroom.', [20, 40, 10, 1]),
        changeEnd(24, 15, false, 'sunset', 'A January night in the desert.'), changeEnd(19, 8, true, 'morning', 'A day in Abha.'),
        changeFind(20, 27, 'Start', 'End', '', [20, 30, 10, 1], true), microChange(),
        compareItem([0, 50, 10, 5, 30], [0, 20, 10, 2, 18], true), compareItem([0, 20, 10, 1, 16], [0, 40, 10, 5, 25], true), compareItem([0, 10, 10, 1, 9], [0, 50, 10, 5, 20], false),
        countMarks('Lina', 8, 1, 6, 5, 1), compareItem([0, 40, 10, 2, 24], [0, 40, 10, 2, 32], true, '', true), microCompare(),
        senseItem('A summer afternoon in Riyadh. ~ About how hot is it?', ['about 45 °C', 'about 15 °C', 'about 100 °C'], 0), colderItem(30, 1), duoItem(20, 2), duoItem(35, 0),
        senseItem('Which is about 22 °C?', ['A comfy classroom', 'A cup of ice', 'A hot oven'], 1),
        Object.assign(senseItem('Look at the pictures. ~ Which is about 0 °C?', ['Water freezing', 'A comfy classroom', 'Your body'], 2), { support: true, fig: { html: BENCH } }), microCF(), microSense(),
        flexCount(20, 40, 10, 2, 26, 0), flexCount(30, 50, 10, 2, 44, 1), flexChange(18, 31, 'Morning', 'Afternoon', 2), flexUnits(25, 1),
        { group: 'twoways', dim: 'flexible', claim: 'flexible', support: true, kind: 'dial', fig: { html: th(20, 40, 10, 2, 36) }, ans: 36, data: { value: 36 }, dial: { places: ['t', 'o'] }, detect: detectRead(20, 10, 2, 36),
          say: T('Read it a second way: ~ count down from 40 by 2s. ~ 40, 38 … ~ What temperature?') },
        microTwoWays()
      ] },

      /* 7. transfer: a forecast strip and an unknown start, in cities beyond Riyadh */
      { key: 'transfer', ev: 'transfer', groups: ['forecast', 'start'], bank: [
        forecast('London in May.', 20, 6, false, ['⛅', '☀️', '🌧️', '🌥️'], 1),
        forecast('Seoul in autumn.', 12, 9, true, ['🌥️', '☀️', '⛅', '🌧️'], 2),
        missingStart('Nairobi.', 27, 8, true, 'in the morning', 'at noon'),
        missingStart('Tokyo.', 9, 7, false, 'in the evening', 'at night')
      ] }
    ]
  });
})();
