/* Integer Fighters: all of Grade 8, as quick questions for a live fight. Six packs: one for each area of Ultimate mode
   (fighters/ultimate.js: the same 27 skills with the same names) and one with everything mixed. In an area pack level 1 is
   the area mixed and every other level is one skill, so a teacher picks exactly what to practise.

   Every question is one decision that can be made in the head: friendly numbers, one short line. Three ways to answer:
   a whole number on the pad (forms and most bonuses), one tap out of three (TAPS: bigger ideas broken into single steps),
   or a tap on a grid (graphing). Always three options: with two, wild tapping could beat thinking (see UI.pause).

   Question i of a match comes from the seed and level alone, so both players (and the crowd) get the same one. Unlike the
   other packs, which skill or form comes when also depends on the seed: 27 skills do not fit in one fight, so each fight
   takes them in a new order, none repeated until all have been seen. quiz() has no seed, so the time T is one per level. */
(function (root) {
  'use strict';
  var isNode = typeof module !== 'undefined' && module.exports;
  var FMT = isNode ? require('./fmt.js') : root.SFA_PACKFMT;
  var EVERY = 5, M = '\u2212', X = ' \u00d7 ';

  /* ---------- small tools ---------- */
  function int(r, lo, hi) { return lo + Math.floor(r() * (hi - lo + 1)); }
  function pick(r, a) { return a[Math.floor(r() * a.length)]; }
  function nz(r, lo, hi) { var n; do { n = int(r, lo, hi); } while (n === 0); return n; }
  function two(r, lo, hi) { var a = int(r, lo, hi), b; do { b = int(r, lo, hi); } while (b === a); return [a, b]; }
  function shuffle(r, a) { a = a.slice(); for (var j = a.length - 1; j > 0; j--) { var k = Math.floor(r() * (j + 1)), t = a[j]; a[j] = a[k]; a[k] = t; } return a; }
  function n1(n) { return FMT.num(n, true); }                                   // −4, never in brackets
  function pt(x, y) { return '(' + n1(x) + ', ' + n1(y) + ')'; }
  function sup(n) { return String(n).replace('-', '\u207b').replace(/\d/g, function (d) { return '\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079'.charAt(+d); }); }
  function plus(b) { return b < 0 ? ' ' + M + ' ' + (-b) : ' + ' + b; }
  function mx(m) { return m === 1 ? 'x' : m === -1 ? M + 'x' : n1(m) + 'x'; }
  function lin(m, b) { return mx(m) + (b ? plus(b) : ''); }
  function q(text, answer, extra) { var o = { text: text, answer: answer }; for (var k in extra) o[k] = extra[k]; return o; }
  function square(n) { var s = Math.round(Math.sqrt(n)); return s * s === n; }

  /* ---------- small pictures: dark lines on a light card, big labels ---------- */
  function svg(label, inner) { return '<svg viewBox="0 0 320 170" width="320" height="170" role="img" aria-label="' + label + '"><rect width="320" height="170" rx="10" fill="#FFFDF5"/>' + inner + '</svg>'; }
  function line(a, b, c, d, col, w) { return '<line x1="' + a.toFixed(1) + '" y1="' + b.toFixed(1) + '" x2="' + c.toFixed(1) + '" y2="' + d.toFixed(1) + '" stroke="' + (col || '#2B2A33') + '" stroke-width="' + (w || 2.5) + '" stroke-linecap="round"/>'; }
  function label(x, y, t, col, size) { return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="700" font-size="' + (size || 22) + '" fill="' + (col || '#1B1A22') + '">' + t + '</text>'; }
  function dot(x, y) { return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="4.5" fill="#E8584C"/>'; }
  var BLUE = '#2456D6', RED = '#C2321F';

  // a journey in 4 numbered parts. kinds: 'up' 'down' 'flat' 'steep' (up fastest) 'curve'
  function parts(kinds) {
    var y = 120, s = line(20, 150, 306, 150) + line(20, 150, 20, 14), d = '', x = 26, w = 68;
    var lo = 0, hi = 0, at = 0, step = { up: 26, steep: 74, flat: 0, down: -46, curve: 44 };
    kinds.forEach(function (k) { at += step[k]; lo = Math.min(lo, at); hi = Math.max(hi, at); });
    var f = Math.min(1, 104 / Math.max(1, hi - lo)); y = 138 + lo * f; d = 'M' + x + ' ' + y.toFixed(1);
    kinds.forEach(function (k, i) {
      var y2 = y - step[k] * f, x2 = x + w; if (i) s += '<line x1="' + x + '" y1="16" x2="' + x + '" y2="150" stroke="#C9C1A8" stroke-width="1.5" stroke-dasharray="4 5"/>';
      d += k === 'curve' ? ' Q' + (x + w * 0.85).toFixed(1) + ' ' + y.toFixed(1) + ' ' + x2 + ' ' + y2.toFixed(1) : ' L' + x2 + ' ' + y2.toFixed(1);
      s += label(x + w / 2, 167, i + 1, '#1B1A22', 17); y = y2; x = x2;
    });
    return svg('A graph in four numbered parts', s + '<path d="' + d + '" fill="none" stroke="' + BLUE + '" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>');
  }
  // three little scatter plots, numbered. kinds: 'pos' 'neg' 'none'
  function plots(r, kinds) {
    var s = '';
    kinds.forEach(function (k, i) {
      var x0 = 14 + i * 102; s += line(x0, 138, x0 + 88, 138) + line(x0, 138, x0, 18) + label(x0 + 44, 162, i + 1, '#1B1A22', 20);
      if (k === 'none') [[14, 40], [36, 104], [56, 34], [76, 92], [24, 84], [62, 66], [44, 48], [80, 44], [12, 116]].forEach(function (p) { s += dot(x0 + p[0], 16 + p[1] + int(r, -4, 4)); });
      else for (var n = 0; n < 9; n++) { var u = n / 8, v = 10 + 96 * u + int(r, -9, 9); s += dot(x0 + 10 + 70 * u, 24 + (k === 'pos' ? 106 - v : v)); }
    });
    return svg('Three small scatter plots, numbered 1 to 3', s);
  }
  // one scatter plot with so many clusters, or a trend with so many outliers
  function clusters(r, n) {
    var spots = shuffle(r, [[70, 50], [160, 110], [255, 48], [66, 116], [250, 116]]).slice(0, n), s = line(18, 154, 306, 154) + line(18, 154, 18, 12);
    spots.forEach(function (c) { [[0, 0], [-13, 7], [12, 8], [-6, -12], [10, -11], [1, 15], [-19, -5], [20, -2]].forEach(function (p) { s += dot(c[0] + p[0], c[1] + p[1]); }); });
    return svg('A scatter plot with groups of points', s);
  }
  function outliers(r, n) {
    var s = line(18, 154, 306, 154) + line(18, 154, 18, 12), i;
    for (i = 0; i < 13; i++) s += dot(34 + i * 20, 138 - i * 8.6 + int(r, -5, 5));
    shuffle(r, [[80, 30], [270, 128], [130, 26], [220, 132]]).slice(0, n).forEach(function (p) { s += dot(p[0], p[1]); });
    return svg('A scatter plot with a clear trend', s);
  }
  // two parallel lines and a line across them. b is the acute angle's place: angles at the crossings, upper right acute
  function parallels(given, ask, a, b) {
    var x1 = 196, y1 = 52, x2 = 128, y2 = 122, s = line(24, y1, 296, y1, BLUE, 3.5) + line(24, y2, 296, y2, BLUE, 3.5) + line(x1 + 34, y1 - 35, x2 - 34, y2 + 35, '#2B2A33', 3.5);
    s += '<path d="M44 45l9 7-9 7M44 115l9 7-9 7" fill="none" stroke="' + BLUE + '" stroke-width="3"/>';
    var P = { u: [x1, y1], d: [x2, y2] }, off = { ne: [54, -10], nw: [-22, -10], sw: [-42, 24], se: [22, 24] };
    [[given, b ? a : a + '\u00b0', '#1B1A22'], [ask, b || '?', RED]].forEach(function (z) { var c = P[z[0].charAt(0)], o = off[z[0].slice(1)]; s += label(c[0] + o[0], c[1] + o[1], z[1], z[2]); });
    return svg('Two parallel lines cut by a third line', s);
  }
  function right(a, b, c) { // legs a (up) and b (along), longest side c: texts
    return svg('A right-angled triangle', '<path d="M90 138V28L236 138Z" fill="#2456D6" fill-opacity=".14" stroke="' + BLUE + '" stroke-width="3.5" stroke-linejoin="round"/><path d="M90 122h16v16" fill="none" stroke="#2B2A33" stroke-width="2.5"/>' +
      label(68, 92, a, a === '?' ? RED : '') + label(162, 163, b, b === '?' ? RED : '') + label(184, 76, c, c === '?' ? RED : ''));
  }
  function similar(a, b, c, d) { // small triangle: base a, side b; large one: base c, side d
    function tri(x, w, h, m, n) { return '<path d="M' + x + ' 134h' + w + 'l' + (-w * 0.3).toFixed(1) + ' ' + (-h) + 'Z" fill="#2456D6" fill-opacity=".14" stroke="' + BLUE + '" stroke-width="3.5" stroke-linejoin="round"/>' + label(x + w / 2, 160, m, m === '?' ? RED : '') + label(x + w * 0.35 - 20, 134 - h / 2, n, n === '?' ? RED : ''); }
    return svg('Two similar triangles', tri(34, 80, 52, a, b) + tri(164, 134, 88, c, d));
  }
  function table(v) { // [[a, b, total], [c, d, total], [total, total, total]] with '?' where asked
    var h = '<table class="tb"><tr><th></th><th>Yes</th><th>No</th><th>Total</th></tr>';
    ['Grade 7', 'Grade 8', 'Total'].forEach(function (n, i) { h += '<tr><th>' + n + '</th>' + v[i].map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr>'; });
    return h + '</table>';
  }

  var TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]];
  var CONE = [[3, 1], [3, 2], [3, 3], [3, 4], [3, 5], [2, 3], [2, 6], [1, 6], [1, 9], [4, 3], [5, 3], [6, 2], [3, 10]];
  function lineThrough(m, b) { // two grid points of y = mx + b inside the graph, one on the y-axis
    var a = b + m >= -6 && b + m <= 6 ? 1 : -1; return { m: m, b: b, pts: [[0, b], [a, m * a + b]] };
  }

  /* ---------- the 27 skills. T: ms to answer. forms: ordinary questions, bonus: the harder one. hint: what a wrong answer needs ---------- */
  var AREAS = [
    { id: 'g8num', name: 'Numbers and powers', blurb: 'Irrational numbers, exponents, roots and scientific notation.', skills: [
      { id: 'ns-irrational', name: 'Rational and irrational numbers', blurb: 'Count the irrational numbers. Repeating decimals as fractions.', T: 8000, hint: 'Roots of square numbers, fractions and repeating decimals are rational.',
        forms: [
          function (r) {
            var n = int(r, 1, 3), bad = shuffle(r, ['\u221a2', '\u221a3', '\u221a5', '\u221a7', '\u221a10', '\u03c0']).slice(0, n), ok = shuffle(r, ['\u221a4', '\u221a9', '\u221a16', '\u221a25', '\u221a49', '\u221a100', '0.5', '1/3']).slice(0, 4 - n);
            return q('How many are irrational? ' + shuffle(r, bad.concat(ok)).join(', '), n);
          },
          function (r) { var k = int(r, 3, 9); return q('\u221an is rational. n is between ' + (k * k - int(r, 1, k - 1)) + ' and ' + (k * k + int(r, 1, k)) + '. n = ?', k * k, { hint: 'Only square numbers have a rational square root.' }); },
          function (r) { var d = pick(r, [1, 2, 4, 5, 7, 8]); return q('0.' + d + d + d + '\u2026 = ?/9', d, { hint: '0.111\u2026 is 1/9.' }); }
        ],
        bonus: function (r) { var k = int(r, 1, 10), s = (k * 9 < 10 ? '0' : '') + k * 9; return q('0.' + s + s + s + '\u2026 = ?/11', k, { hint: 'Two digits repeat, so it is over 99. Then divide both by 9.' }); } },
      { id: 'ns-approx', name: 'Approximate irrational numbers', blurb: 'Place a square root between two whole numbers.', T: 7000, hint: 'Find the square numbers on each side.',
        forms: [
          function (r) { var k = int(r, 2, 10), n = k * k + int(r, 1, 2 * k); return r() < 0.5 ? q('\u221a' + n + ' is between ' + k + ' and ?', k + 1) : q('\u221a' + n + ' is between ? and ' + (k + 1), k); },
          function (r) { var k = int(r, 3, 10), up = r() < 0.5; return q('\u221a' + (k * k + (up ? 1 : -1) * int(r, 1, k > 5 ? 3 : 2)) + ' is closest to which whole number?', k); }
        ],
        bonus: function (r) { var a = int(r, 1, 3), b = int(r, a + 2, a + 4), p = a * a + int(r, 1, 2 * a), n = b * b + int(r, 1, 2 * b); return q('How many whole numbers are between \u221a' + p + ' and \u221a' + n + '?', b - a); } },
      { id: 'oa-exponents', name: 'Integer exponents', blurb: 'Multiply, divide and raise powers. Zero and negative exponents.', T: 7000, hint: 'Multiply: add the exponents. Divide: subtract them.',
        forms: [
          function (r) { var b = int(r, 2, 9), m = int(r, 2, 8), n = int(r, 2, 7); return q(b + sup(m) + X + b + sup(n) + ' = ' + b + '\u207f. n = ?', m + n); },
          function (r) { var b = int(r, 2, 9), m = int(r, 2, 9), n = int(r, 1, 9); if (m === n) n = m - 1; return q(b + sup(m) + ' \u00f7 ' + b + sup(n) + ' = ' + b + '\u207f. n = ?', m - n); },
          function (r) { var b = int(r, 2, 9), m = int(r, 2, 5), n = int(r, 2, 4); return q('(' + b + sup(m) + ')' + sup(n) + ' = ' + b + '\u207f. n = ?', m * n, { hint: 'A power of a power: multiply the exponents.' }); },
          function (r) { return r() < 0.3 ? q(int(r, 2, 20) + sup(0) + ' = ?', 1, { hint: 'Anything but 0, to the power 0, is 1.' }) : (function (z) { return q(z[0] + sup(-z[1]) + ' = 1/?', Math.pow(z[0], z[1]), { hint: 'A negative exponent means 1 over the power.' }); })(pick(r, [[2, 1], [2, 2], [2, 3], [2, 4], [3, 1], [3, 2], [4, 2], [5, 1], [5, 2], [7, 1], [9, 1], [10, 2], [10, 3]])); }
        ],
        bonus: function (r) { var b = int(r, 2, 9), m = int(r, 3, 7), n = int(r, 2, 6), k = int(r, 2, 8); return q(b + sup(m) + X + b + sup(n) + ' \u00f7 ' + b + sup(k) + ' = ' + b + '\u207f. n = ?', m + n - k); } },
      { id: 'oa-roots', name: 'Square roots and cube roots', blurb: 'Roots of perfect squares and cubes, and x\u00b2 = p, x\u00b3 = p.', T: 6000, hint: 'Which number, times itself, makes this?',
        forms: [
          function (r) { var k = int(r, 2, 13); return q('\u221a' + k * k + ' = ?', k); },
          function (r) { var k = pick(r, [1, 2, 3, 4, 5, 10]); return q('\u221b' + k * k * k + ' = ?', k, { hint: 'Which number, times itself three times, makes this?' }); },
          function (r) { var k = int(r, 2, 12), neg = r() < 0.5; return q('x\u00b2 = ' + k * k + ' and x is ' + (neg ? 'negative' : 'positive') + '. x = ?', neg ? -k : k, { hint: 'x\u00b2 = p has two answers, one of each sign.' }); },
          function (r) { var k = pick(r, [2, 3, 4, 5, 10]) * (r() < 0.5 ? -1 : 1); return q('x\u00b3 = ' + n1(k * k * k) + '. x = ?', k, { hint: 'The cube of a negative number is negative.' }); }
        ],
        bonus: function (r) { var a = int(r, 3, 10), b = pick(r, [2, 3, 4, 5]), up = r() < 0.6; return q('\u221a' + a * a + (up ? ' + ' : ' ' + M + ' ') + '\u221b' + b * b * b + ' = ?', up ? a + b : a - b); } },
      { id: 'oa-sci-estimate', name: 'Estimate with powers of 10', blurb: 'Write very big and very small numbers as powers of 10, and compare them.', T: 7000, hint: 'Count how many places the digit moves.',
        forms: [
          function (r) { var d = int(r, 2, 9), n = int(r, 3, 7), s = d + new Array(n + 1).join('0'); return q(comma(s) + ' = ' + d + X + '10\u207f. n = ?', n); },
          function (r) { var d = int(r, 2, 9), n = int(r, 1, 5); return q('0.' + new Array(n).join('0') + d + ' = ' + d + X + '10\u207f. n = ?', -n, { hint: 'Small numbers have a negative exponent.' }); },
          function (r) { var b = int(r, 2, 4), k = int(r, 2, 9 / b | 0), n = int(r, 3, 9); return q(b * k + X + '10' + sup(n) + ' is how many times ' + b + X + '10' + sup(n) + '?', k, { hint: 'Same power of 10, so divide the first numbers.' }); }
        ],
        bonus: function (r) { var b = int(r, 2, 4), k = int(r, 2, 9 / b | 0), n = int(r, 3, 8), e = int(r, 1, 2); return q(b * k + X + '10' + sup(n + e) + ' is how many times ' + b + X + '10' + sup(n) + '?', k * Math.pow(10, e), { hint: 'Divide the first numbers, then the powers of 10.' }); } },
      { id: 'oa-sci-ops', name: 'Operations with scientific notation', blurb: 'Multiply, divide and add numbers in scientific notation.', T: 8000, hint: 'Do the first numbers, then the powers of 10.',
        forms: [
          function (r) { var z = pick(r, [[2, 3], [2, 4], [3, 3], [2, 2], [4, 2], [3, 2]]), m = int(r, 2, 7), n = int(r, 2, 6); return q('(' + z[0] + X + '10' + sup(m) + ')(' + z[1] + X + '10' + sup(n) + ') = ' + z[0] * z[1] + X + '10\u207f. n = ?', m + n, { hint: 'Multiplying: add the exponents.' }); },
          function (r) { var b = int(r, 2, 4), k = int(r, 2, 9 / b | 0), n = int(r, 2, 5), m = n + int(r, 1, 5); return q('(' + b * k + X + '10' + sup(m) + ') \u00f7 (' + b + X + '10' + sup(n) + ') = ' + k + X + '10\u207f. n = ?', m - n, { hint: 'Dividing: subtract the exponents.' }); },
          function (r) { var a = int(r, 2, 6), b = int(r, 1, 9 - a), n = int(r, 3, 9); if (r() < 0.6) return q(a + X + '10' + sup(n) + ' + ' + b + X + '10' + sup(n) + ' = ?' + X + '10' + sup(n), a + b, { hint: 'Same power of 10, so just add the first numbers.' }); return q(a + b + X + '10' + sup(n) + ' ' + M + ' ' + b + X + '10' + sup(n) + ' = ?' + X + '10' + sup(n), a, { hint: 'Same power of 10, so just subtract the first numbers.' }); }
        ],
        bonus: function (r) { var z = pick(r, [[5, 4, 2], [5, 6, 3], [5, 8, 4], [4, 5, 2], [6, 5, 3]]), m = int(r, 2, 6), n = int(r, 2, 6); return q('(' + z[0] + X + '10' + sup(m) + ')(' + z[1] + X + '10' + sup(n) + ') = ' + z[2] + X + '10\u207f. n = ?', m + n + 1, { hint: z[0] + X + z[1] + ' is ' + z[0] * z[1] + ', which is ' + z[2] + X + '10. That is one more 10.' }); } }
    ] },
    { id: 'g8lin', name: 'Lines and equations', blurb: 'Proportional lines, slope, equations and systems.', skills: [
      { id: 'oa-prop-graphs', name: 'Proportional graphs', blurb: 'The unit rate as the slope of y = kx.', T: 7000, hint: 'k is y divided by x.',
        forms: [
          function (r) { var k = int(r, 2, 9), x = int(r, 2, 8); return q('y = kx goes through ' + pt(x, k * x) + '. k = ?', k); },
          function (r) { var k = int(r, 1, 3); return q('This line is y = kx. k = ?', k, { graph: { m: k, b: 0, pts: [[1, k], [2, 2 * k]] }, hint: 'How far up for 1 across?' }); },
          function (r) { var z = two(r, 2, 8), x = int(r, 2, 5); return q('A: y = ' + z[0] + 'x. B: from (0, 0) to ' + pt(x, x * z[1]) + '. The steeper slope is ?', Math.max(z[0], z[1]), { hint: 'Find B\'s slope: y divided by x.' }); }
        ],
        bonus: function (r) { var k = int(r, 2, 9), z = two(r, 2, 9); return q('y = kx goes through ' + pt(z[0], k * z[0]) + ' and (' + z[1] + ', ?)', k * z[1], { hint: 'Find k first, then multiply.' }); } },
      { id: 'oa-slope', name: 'Slope', blurb: 'Rise over run, from points and from graphs.', T: 8000, hint: 'Change in y, divided by change in x.',
        forms: [
          function (r) { var m = int(r, 1, 5), x = int(r, 0, 4), y = int(r, 0, 6), d = int(r, 1, 4); return q('Slope from ' + pt(x, y) + ' to ' + pt(x + d, y + m * d) + ' = ?', m); },
          function (r) { var m = nz(r, -3, 3), b = int(r, -2, 2), g = lineThrough(m, b); return q('What is the slope?', m, { graph: g, hint: 'For 1 across, how far up? Down is negative.' }); },
          function (r) { var m = int(r, 2, 6), d = int(r, 2, 5); return r() < 0.5 ? q('Rise ' + m * d + ', run ' + d + '. Slope = ?', m) : q('Slope ' + m + '. x goes up ' + d + ', so y goes up ?', m * d, { hint: 'Slope is the change in y for each 1 of x.' }); }
        ],
        extra: [function (r) { var m = int(r, 2, 4), a = int(r, 1, 3), b = a + int(r, 1, 3); return q('Same line: ' + a + ' across, ' + m * a + ' up. Then ' + b + ' across, ? up', m * b, { hint: 'Every slope triangle on a line has the same slope.' }); }],
        bonus: function (r) { var m = -int(r, 1, 4), x = int(r, -3, 3), y = int(r, 2, 9), d = int(r, 1, 3); return q('Slope from ' + pt(x, y) + ' to ' + pt(x + d, y + m * d) + ' = ?', m, { hint: 'y goes down, so the slope is negative.' }); } },
      { id: 'oa-linear-eq', name: 'Linear equations with variables on both sides', blurb: 'Solve in two or three quick steps.', T: 9000, hint: 'Get the x terms on one side first.',
        forms: [
          function (r) { var x = int(r, 1, 9), b = int(r, 1, 5), d = int(r, 2, 4); return q((b + d) + 'x = ' + mx(b) + ' + ' + d * x + '. x = ?', x); },
          function (r) { var x = int(r, 1, 6), b = int(r, 1, 4), d = int(r, 1, 3), c = int(r, 1, 6); return q((b + d) + 'x + ' + c + ' = ' + mx(b) + ' + ' + (d * x + c) + '. x = ?', x); },
          function (r) { var x = int(r, 1, 7), a = int(r, 2, 5), c = int(r, 1, 5); return q(a + '(x + ' + c + ') = ' + a * (x + c) + '. x = ?', x, { hint: 'Divide both sides by ' + a + ' first.' }); }
        ],
        bonus: function (r) { var x = int(r, 2, 8), b = int(r, 1, 4), d = int(r, 2, 4), c = int(r, 1, 6); return q((b + d) + 'x ' + M + ' ' + c + ' = ' + mx(b) + (d * x - c ? plus(d * x - c) : '') + '. x = ?', x); } },
      { id: 'oa-num-solutions', name: 'One, none or infinitely many solutions', blurb: 'Spot the number of solutions without solving.', T: 8000, hint: 'Same x terms and different numbers: no solutions.',
        forms: [
          function (r) { var a = int(r, 2, 9), z = two(r, 1, 9); if (r() < 0.5) return q('How many solutions? ' + a + 'x + ' + z[0] + ' = ' + a + 'x + ' + z[1], 0); var c = a + int(r, 1, 3); return q('How many solutions? ' + c + 'x + ' + z[0] + ' = ' + a + 'x + ' + z[1], 1, { hint: 'Different x terms: exactly one solution.' }); },
          function (r) { var a = int(r, 2, 9), b = int(r, 1, 12); return q(a + 'x + ' + b + ' = ' + a + 'x + ? has infinitely many solutions', b, { hint: 'Both sides must be exactly the same.' }); },
          function (r) { var a = int(r, 2, 9), z = two(r, 1, 9); return q('ax + ' + z[0] + ' = ' + a + 'x + ' + z[1] + ' has no solutions. a = ?', a, { hint: 'No solutions: the x terms match but the numbers do not.' }); }
        ],
        bonus: function (r) { var a = int(r, 2, 6), b = int(r, 2, 7); return q(a + '(x + ' + b + ') = ' + a + 'x + ? has infinitely many solutions', a * b, { hint: 'Expand the brackets. Both sides must be the same.' }); } },
      { id: 'oa-systems', name: 'Systems of linear equations', blurb: 'Where two lines meet, by substitution or adding.', T: 9000, hint: 'The solution makes both equations true.',
        forms: [
          function (r) { var x = int(r, 2, 9), b = int(r, 1, 6), m = int(r, 1, 3); return q('y = ' + lin(m, b) + ' and y = ' + (m * x + b) + '. x = ?', x, { hint: 'Put the value of y in the first equation.' }); },
          function (r) { var y = int(r, 1, 6), x = y + int(r, 1, 6); return q('x + y = ' + (x + y) + ' and x ' + M + ' y = ' + (x - y) + '. x = ?', x, { hint: 'Add the equations: 2x = ' + 2 * x + '.' }); },
          function (r) { var x = int(r, 1, 8), k = int(r, 1, 4); return q('y = ' + mx(k) + ' and x + y = ' + (k + 1) * x + '. x = ?', x, { hint: 'Swap y for ' + mx(k) + '.' }); },
          function (r) { var m = int(r, 2, 6), z = two(r, 1, 9); if (r() < 0.6) return q('y = ' + lin(m, z[0]) + ' and y = ' + lin(m, z[1]) + ' meet how many times?', 0, { hint: 'Same slope, different start: parallel lines.' }); return q('y = ' + lin(m, z[0]) + ' and y = ' + lin(m + 1, z[1]) + ' meet how many times?', 1, { hint: 'Different slopes always meet once.' }); }
        ],
        bonus: function (r) { var x = int(r, 1, 6), k = int(r, 2, 4), d = int(r, 1, 3); return q('y = ' + (k + d) + 'x and y = ' + lin(k, d * x) + '. x = ?', x, { hint: 'Both equal y, so they equal each other.' }); } }
    ] },
    { id: 'g8fun', name: 'Functions', blurb: 'What a function is, linear functions, models and graphs that tell a story.', skills: [
      { id: 'oa-functions', name: 'What a function is', blurb: 'One output for each input.', T: 7000, hint: 'Each input has exactly one output.',
        forms: [
          function (r) { var x = int(r, 1, 5), y = int(r, 4, 12); return q(pt(x, y) + ', ' + pt(x + int(r, 1, 3), y + int(r, 1, 3)) + ', (' + x + ', ?) is a function. What is ?', y, { hint: 'The same input must give the same output.' }); },
          function (r) { var xs = shuffle(r, [1, 2, 3, 4, 5, 6]).slice(0, 2), ys = shuffle(r, [2, 4, 5, 7, 8, 9]), a = [pt(xs[0], ys[0]), pt(xs[1], ys[1]), pt(xs[0], ys[2])]; return q('Not a function: ' + shuffle(r, a).join(', ') + '. Which input has two outputs?', xs[0], { hint: 'Look for an x that comes twice.' }); },
          function (r) { var m = int(r, 2, 5), b = nz(r, -4, 6), x = int(r, 1, 6); return q('f(x) = ' + lin(m, b) + '. f(' + x + ') = ?', m * x + b, { hint: 'Put the input in for x.' }); }
        ],
        bonus: function (r) { var x = -int(r, 1, 5), c = int(r, 1, 6); return r() < 0.5 ? q('f(x) = x\u00b2 + ' + c + '. f(' + n1(x) + ') = ?', x * x + c, { hint: 'A negative number squared is positive.' }) : q('f(x) = ' + (c + 1) + 'x. f(' + n1(x) + ') = ?', (c + 1) * x); } },
      { id: 'oa-compare-fn', name: 'Compare functions in different representations', blurb: 'Which grows faster? Which starts higher?', T: 9000, hint: 'Find the same thing for both, then compare.',
        forms: [
          function (r) { var z = two(r, 2, 8), b = int(r, 1, 6), c = int(r, 0, 5); return q('f(x) = ' + lin(z[0], b) + '. g(0) = ' + c + ', g(1) = ' + (c + z[1]) + '. The greater slope is ?', Math.max(z[0], z[1]), { hint: 'g\'s slope is how much g goes up from 0 to 1.' }); },
          function (r) { var z = two(r, 1, 12); return q('f(x) = ' + lin(int(r, 2, 7), z[0]) + '. g(0) = ' + z[1] + '. The greater start value is ?', Math.max(z[0], z[1]), { hint: 'The start value is the output when x is 0.' }); },
          function (r) { var z = two(r, 1, 3), g; if (r() < 0.5) z.reverse(); g = lineThrough(z[0], int(r, -2, 2)); return q('g(x) = ' + lin(z[1] + 0, int(r, 1, 5)) + '. The greater slope, line or g, is ?', Math.max(z[0], z[1]), { graph: g }); }
        ],
        bonus: function (r) { var a = int(r, 3, 6), b = int(r, 1, 2), x = int(r, 2, 4), c = int(r, 4, 12); if (a * x === b * x + c) c++; return q('f(x) = ' + a + 'x, g(x) = ' + lin(b, c) + '. The greater value at x = ' + x + ' is ?', Math.max(a * x, b * x + c), { hint: 'Work out both values, then pick the bigger one.' }); } },
      { id: 'oa-linear-fn', name: 'Linear functions y = mx + b', blurb: 'Read the slope and the y-intercept.', T: 7000, hint: 'm is the slope. b is where it crosses the y-axis.',
        forms: [
          function (r) { var m = nz(r, -6, 8), b = nz(r, -9, 9); return r() < 0.5 ? q('y = ' + lin(m, b) + '. Slope = ?', m) : q('y = ' + lin(m, b) + ' crosses the y-axis at y = ?', b); },
          function (r) { var m = nz(r, -2, 3), b = nz(r, -4, 4), g = lineThrough(m, b); return r() < 0.5 ? q('y = ' + lin(m, 0) + ' + b. b = ?', b, { graph: g, hint: 'Where does it cross the y-axis?' }) : q('y = mx' + plus(b) + '. m = ?', m, { graph: g, hint: 'For 1 across, how far up or down?' }); },
          function (r) { var m = int(r, 2, 6), b = int(r, 1, 9), up = r() < 0.5; return up ? q('Slope ' + m + ', y-intercept ' + b + '. When x = 2, y = ?', 2 * m + b) : q('y = ' + lin(m, b) + '. When x = 0, y = ?', b); }
        ],
        bonus: function (r) { var m = int(r, 2, 5), x = int(r, 1, 4), b = nz(r, -5, 8); return q('y = ' + mx(m) + ' + b goes through ' + pt(x, m * x + b) + '. b = ?', b, { hint: 'Put x and y in, then find b.' }); } },
      { id: 'oa-model-linear', name: 'Construct a linear model', blurb: 'Start value and rate, from a pattern or a short story.', T: 9000, hint: 'Start value, plus the rate times how many.',
        forms: [
          function (r) { var m = int(r, 2, 8), b = int(r, 1, 9); return q('x: 0, 1, 2, 3. y: ' + [0, 1, 2, 3].map(function (x) { return b + m * x; }).join(', ') + '. y = ?x + ' + b, m, { hint: 'How much does y go up each time?' }); },
          function (r) { var m = int(r, 2, 6), b = int(r, 2, 10), n = int(r, 2, 5); return q('$' + b + ' to start, then $' + m + ' an hour. ' + n + ' hours cost $?', b + m * n); },
          function (r) { var m = int(r, 2, 4), n = int(r, 2, 5), b = m * n + int(r, 2, 10); return q('A ' + b + ' cm candle burns ' + m + ' cm an hour. After ' + n + ' hours: ? cm', b - m * n, { hint: 'It gets shorter, so take away.' }); }
        ],
        bonus: function (r) { var m = int(r, 2, 6), b = int(r, 1, 9), z = pick(r, [[1, 3], [2, 4], [1, 4], [2, 5]]); return q(z[0] + ' h: $' + (b + m * z[0]) + '. ' + z[1] + ' h: $' + (b + m * z[1]) + '. Each hour adds $?', m, { hint: 'Change in cost, divided by change in hours.' }); } },
      { id: 'oa-qual-graphs', name: 'Qualitative graphs', blurb: 'Read the story of a graph: rising, falling, steady, curved.', T: 7000, hint: 'Read each part from left to right.',
        forms: [
          function (r) { var k = shuffle(r, ['up', 'flat', 'down', 'steep']); return q('Which part is constant?', k.indexOf('flat') + 1, { figHtml: parts(k), hint: 'Constant means flat.' }); },
          function (r) { var k = shuffle(r, ['up', 'flat', 'down', 'steep']); return q('Which part is decreasing?', k.indexOf('down') + 1, { figHtml: parts(k), hint: 'Decreasing goes down from left to right.' }); },
          function (r) { var k = shuffle(r, ['up', 'up', 'flat', 'steep']); return q('Which part goes up fastest?', k.indexOf('steep') + 1, { figHtml: parts(k), hint: 'Fastest is steepest.' }); },
          function (r) { var k = shuffle(r, ['up', 'flat', 'down', 'curve']); return q('Which part is not linear?', k.indexOf('curve') + 1, { figHtml: parts(k), hint: 'Linear parts are straight.' }); }
        ],
        bonus: function (r) { var n = int(r, 1, 3), all = ['up', 'steep', 'up'].slice(0, n).concat(['flat', 'down', 'flat'].slice(0, 4 - n)), k = shuffle(r, all); return q('How many parts are increasing?', n, { figHtml: parts(k) }); } }
    ] },
    { id: 'g8geo', name: 'Shapes and space', blurb: 'Transformations, similar triangles, angles, Pythagoras and volume.', skills: [
      { id: 'g-transformations', name: 'Transformations', blurb: 'Where does a point go? Slides, flips, turns and dilations.', T: 8000, hint: 'Picture where the point lands.',
        forms: [
          function (r) { var x = nz(r, -6, 8), y = int(r, 1, 8), d = int(r, 2, 7), way = pick(r, ['left', 'right', 'up', 'down']), h = way === 'left' || way === 'right', s = way === 'right' || way === 'up' ? 1 : -1; return q(pt(x, y) + ' moves ' + way + ' ' + d + '. The new ' + (h ? 'x' : 'y') + ' is ?', (h ? x : y) + s * d, { hint: 'Left and right change x. Up and down change y.' }); },
          function (r) { var x = nz(r, -8, 8), y = nz(r, -8, 8), ax = r() < 0.5 ? 'x' : 'y', ask = r() < 0.7 ? (ax === 'x' ? 'y' : 'x') : ax, v = ask === 'x' ? x : y; return q('Reflect ' + pt(x, y) + ' in the ' + ax + '-axis. The new ' + ask + ' is ?', ask === ax ? v : -v, { hint: 'In the x-axis only y changes sign. In the y-axis only x does.' }); },
          function (r) { var x = int(r, 1, 6), y = int(r, 1, 6), k = int(r, 2, 5), h = r() < 0.5; return q('Dilate ' + pt(x, y) + ' by ' + k + ' from (0, 0). The new ' + (h ? 'x' : 'y') + ' is ?', (h ? x : y) * k, { hint: 'Multiply both coordinates by the scale factor.' }); }
        ],
        bonus: function (r) { var x = nz(r, -7, 7), y = nz(r, -7, 7), half = r() < 0.5, h = r() < 0.5; return half ? q('Rotate ' + pt(x, y) + ' 180\u00b0 about (0, 0). The new ' + (h ? 'x' : 'y') + ' is ?', h ? -x : -y, { hint: 'A half turn changes both signs.' }) : q('Rotate ' + pt(x, y) + ' 90\u00b0 counterclockwise about (0, 0). The new ' + (h ? 'x' : 'y') + ' is ?', h ? -y : x, { hint: '(x, y) goes to (' + M + 'y, x).' }); } },
      { id: 'g-rigid-motions', name: 'Rigid motions and symmetry', blurb: 'What stays the same, and lines of symmetry.', T: 7000, hint: 'Slides, flips and turns keep every length and angle.',
        forms: [
          function (r) { var n = int(r, 3, 15), w = pick(r, [['reflected', ''], ['rotated 90\u00b0', ''], ['moved 6 right', '']]); return q('A ' + n + ' cm side is ' + w[0] + '. It is now ? cm', n); },
          function (r) { var n = 5 * int(r, 4, 28); return q((n === 80 ? 'An ' : 'A ') + n + '\u00b0 angle is ' + pick(r, ['reflected', 'rotated 180\u00b0', 'moved up 3']) + '. It is now ?\u00b0', n); },
          function (r) { var z = pick(r, [['A square', 4], ['A rectangle that is not a square', 2], ['An equilateral triangle', 3], ['A regular pentagon', 5], ['A regular hexagon', 6], ['A regular octagon', 8]]); return q(z[0] + ' has how many lines of symmetry?', z[1], { hint: 'A regular shape has one for each side.' }); }
        ],
        bonus: function (r) { var z = pick(r, [['A square', 4], ['An equilateral triangle', 3], ['A regular pentagon', 5], ['A regular hexagon', 6], ['A regular octagon', 8]]); return q(z[1] === 4 || z[1] === 3 ? z[0] + ' fits onto itself every ?\u00b0 of turn' : z[0] + ' fits onto itself every ?\u00b0', 360 / z[1], { hint: 'Divide 360\u00b0 by the number of sides.' }); } },
      { id: 'g-congruence', name: 'Congruence and similarity', blurb: 'Matching sides and angles, and scale factors.', T: 8000, hint: 'Match the letters in order: A to D, B to E, C to F.',
        forms: [
          function (r) { var z = two(r, 3, 15); return r() < 0.5 ? q('\u25b3ABC \u2245 \u25b3DEF. AB = ' + z[0] + ', BC = ' + z[1] + '. DE = ?', z[0]) : q('\u25b3ABC \u2245 \u25b3DEF. AB = ' + z[0] + ', BC = ' + z[1] + '. EF = ?', z[1]); },
          function (r) { var a = int(r, 2, 6), k = int(r, 2, 5); return q('\u25b3ABC ~ \u25b3DEF. AB = ' + a + ', DE = ' + a * k + '. Scale factor = ?', k, { hint: 'Divide the new side by the old one.' }); },
          function (r) { var a = int(r, 2, 9), k = int(r, 2, 5); return q('\u25b3ABC ~ \u25b3DEF, scale factor ' + k + '. BC = ' + a + '. EF = ?', a * k, { hint: 'Multiply by the scale factor.' }); }
        ],
        bonus: function (r) { var a = 5 * int(r, 6, 22), k = int(r, 2, 4); return q('\u25b3ABC ~ \u25b3DEF, scale factor ' + k + '. Angle A = ' + a + '\u00b0. Angle D = ?\u00b0', a, { hint: 'Similar shapes have equal angles. Only the lengths change.' }); } },
      { id: 'g-similar-triangles', name: 'Similar triangles', blurb: 'Find a missing side or angle.', T: 9000, hint: 'Find the scale factor from the matching sides.',
        forms: [
          function (r) { var z = two(r, 2, 6), k = int(r, 2, 4); return q('Similar triangles. What is ?', z[1] * k, { figHtml: similar(z[0], z[1], z[0] * k, '?') }); },
          function (r) { var a = 5 * int(r, 6, 14), b = 5 * int(r, 6, 14); return q('Similar triangles. Both have angles ' + a + '\u00b0 and ' + b + '\u00b0. The third is ?\u00b0', 180 - a - b, { hint: 'The angles add up to 180\u00b0.' }); },
          function (r) { var z = two(r, 2, 6), k = int(r, 2, 5); return q('A ' + z[0] + ' m pole has a ' + z[1] + ' m shadow. A ' + z[0] * k + ' m tree has a ? m shadow', z[1] * k); }
        ],
        bonus: function (r) { var z = two(r, 2, 7), k = int(r, 2, 4); return q('Similar triangles. What is ?', z[1], { figHtml: similar(z[0], '?', z[0] * k, z[1] * k), hint: 'Going to the smaller triangle, divide by the scale factor.' }); } },
      { id: 'g-angle-relationships', name: 'Triangle angles and parallel lines', blurb: 'Angles that add to 180\u00b0, and equal angles on parallel lines.', T: 8000, hint: 'The angles of a triangle add up to 180\u00b0.',
        forms: [
          function (r) { var a = 10 * int(r, 3, 8), b = 10 * int(r, 3, 8); return q('Triangle angles: ' + a + '\u00b0, ' + b + '\u00b0 and ?\u00b0', 180 - a - b); },
          function (r) { var a = 5 * int(r, 9, 12), z = pick(r, [['une', 'dne', 1], ['une', 'dsw', 1], ['dne', 'usw', 1], ['une', 'dse', 0], ['dne', 'use', 0], ['une', 'dnw', 0]]); return q('Parallel lines. What is ?', z[2] ? a : 180 - a, { figHtml: parallels(z[0], z[1], a), hint: 'Every sharp angle is equal. A sharp and a wide one add to 180\u00b0.' }); },
          function (r) { var a = 10 * int(r, 3, 7), b = 10 * int(r, 3, 7); return q('Triangle angles ' + a + '\u00b0 and ' + b + '\u00b0. The exterior angle at the third is ?\u00b0', a + b, { hint: 'The exterior angle is the sum of the other two.' }); }
        ],
        bonus: function (r) { var x = 5 * int(r, 7, 16); return q('Triangle angles: x, x and ' + (180 - 2 * x) + '\u00b0. x = ?', x, { hint: 'Take it from 180\u00b0, then halve.' }); } },
      { id: 'g-pythagorean', name: 'Pythagorean theorem', blurb: 'Find a missing side of a right-angled triangle.', T: 8000, hint: 'a\u00b2 + b\u00b2 = c\u00b2, and c is the longest side.',
        forms: [
          function (r) { var t = pick(r, TRIPLES); return q('What is ?', t[2], { figHtml: right(t[0], t[1], '?') }); },
          function (r) { var t = pick(r, TRIPLES.slice(0, 4)), f = r() < 0.5; return q('Hypotenuse ' + t[2] + ', leg ' + (f ? t[0] : t[1]) + '. The other leg is ?', f ? t[1] : t[0], { hint: 'c\u00b2 ' + M + ' a\u00b2 gives the other leg squared.' }); },
          function (r) { var z = two(r, 1, 6); return q('Legs ' + z[0] + ' and ' + z[1] + '. c\u00b2 = ?', z[0] * z[0] + z[1] * z[1], { hint: 'Square each leg, then add.' }); }
        ],
        bonus: function (r) { var t = pick(r, TRIPLES), f = r() < 0.5; return q('What is ?', f ? t[0] : t[1], { figHtml: f ? right('?', t[1], t[2]) : right(t[0], '?', t[2]), hint: 'c\u00b2 ' + M + ' a\u00b2 gives the other leg squared.' }); } },
      { id: 'g-distance', name: 'Distance between two points', blurb: 'Straight across, straight up, and with Pythagoras.', T: 8000, hint: 'Find how far across and how far up.',
        forms: [
          function (r) { var y = int(r, -5, 8), a = int(r, -5, 3), d = int(r, 3, 9); return r() < 0.5 ? q('Distance from ' + pt(a, y) + ' to ' + pt(a + d, y) + ' = ?', d) : q('Distance from ' + pt(y, a) + ' to ' + pt(y, a + d) + ' = ?', d); },
          function (r) { var t = pick(r, TRIPLES.slice(0, 3)), f = r() < 0.5; return q('Distance from (0, 0) to ' + (f ? pt(t[0], t[1]) : pt(t[1], t[0])) + ' = ?', t[2], { hint: 'Those are the legs of a right-angled triangle.' }); },
          function (r) { var a = int(r, 1, 6), b = int(r, 1, 6), x = int(r, 0, 3), y = int(r, 0, 3); return q('d is the distance from ' + pt(x, y) + ' to ' + pt(x + a, y + b) + '. d\u00b2 = ?', a * a + b * b, { hint: 'Square the distance across and the distance up, then add.' }); }
        ],
        bonus: function (r) { var t = pick(r, TRIPLES.slice(0, 2)), x = int(r, -2, 4), y = int(r, -2, 4); return q('Distance from ' + pt(x, y) + ' to ' + pt(x + t[0], y + t[1]) + ' = ?', t[2], { hint: 'Across ' + t[0] + ', up ' + t[1] + '. Then Pythagoras.' }); } },
      { id: 'g-volume-ccs', name: 'Volume of cylinders, cones and spheres', blurb: 'Answers as a number of \u03c0, with friendly sizes.', T: 9000, hint: 'Cylinder: \u03c0r\u00b2h.',
        forms: [
          function (r) { var a = int(r, 1, 5), h = int(r, 2, 6); return q('Cylinder: r = ' + a + ', h = ' + h + '. V = ?\u03c0', a * a * h, { hint: 'Square r, then times h.' }); },
          function (r) { var c = pick(r, CONE); return q('Cone: r = ' + c[0] + ', h = ' + c[1] + '. V = ?\u03c0', c[0] * c[0] * c[1] / 3, { hint: 'A cone is a third of the cylinder: r\u00b2h \u00f7 3.' }); },
          function (r) { var v = int(r, 2, 15), up = r() < 0.5; return up ? q('A cone holds ' + v + ' L. A cylinder with the same r and h holds ? L', 3 * v, { hint: 'The cylinder holds 3 times the cone.' }) : q('A cylinder holds ' + 3 * v + ' L. A cone with the same r and h holds ? L', v, { hint: 'The cone holds a third of the cylinder.' }); }
        ],
        bonus: function (r) { var a = pick(r, [3, 3, 6]); return r() < 0.6 ? q('Sphere: r = ' + a + '. V = ?\u03c0', 4 * a * a * a / 3, { hint: 'Cube r, times 4, then divide by 3.' }) : (function (v) { return q('A cylinder is ' + 3 * v + '\u03c0. The sphere that just fits inside is ?\u03c0', 2 * v, { hint: 'The sphere is two thirds of the cylinder.' }); })(int(r, 2, 9)); } }
    ] },
    { id: 'g8dat', name: 'Data', blurb: 'Scatter plots, lines of fit and two-way tables.', skills: [
      { id: 'sp-scatter', name: 'Scatter plots: association, clusters and outliers', blurb: 'Read a scatter plot at a glance.', T: 7000, hint: 'Positive goes up to the right. Negative goes down.',
        forms: [
          function (r) { var k = shuffle(r, ['pos', 'neg', 'none']), w = pick(r, ['pos', 'neg', 'none']); return q('Which plot shows ' + { pos: 'a positive', neg: 'a negative', none: 'no' }[w] + ' association?', k.indexOf(w) + 1, { figHtml: plots(r, k) }); },
          function (r) { var n = int(r, 2, 4); return q('How many clusters?', n, { figHtml: clusters(r, n), hint: 'A cluster is a group of points close together.' }); },
          function (r) { var n = int(r, 1, 3); return q('How many outliers?', n, { figHtml: outliers(r, n), hint: 'An outlier sits far from the trend.' }); }
        ],
        bonus: function (r) { var z = pick(r, [['Taller people have bigger feet', 1], ['The hotter it is, the fewer coats sell', 2], ['Longer trips use more fuel', 1], ['The older a car, the lower its price', 2], ['Shoe size and maths score in one class', 3]]); var o = ['Positive', 'Negative', 'None']; return fixed(z[0] + '. What association?', o, o[z[1] - 1]); } },
      { id: 'sp-line-of-fit', name: 'Lines of fit', blurb: 'Use the equation of a line of fit to predict.', T: 8000, hint: 'Put x into the equation of the line.',
        forms: [
          function (r) { var m = int(r, 2, 6), b = int(r, 1, 20), x = pick(r, [2, 3, 4, 5, 10]); return q('Line of fit: y = ' + lin(m, b) + '. When x = ' + x + ', y is about ?', m * x + b); },
          function (r) { var m = int(r, 2, 9), b = int(r, 5, 30); return q('Line of fit: y = ' + lin(m, b) + '. For each 1 of x, y goes up about ?', m, { hint: 'That is the slope.' }); },
          function (r) { var a = int(r, 12, 40), d = int(r, 2, 9), up = r() < 0.5; return q('The line predicts ' + a + '. The real value is ' + (up ? a + d : a - d) + '. How far off is the line?', d, { hint: 'Find the difference.' }); }
        ],
        bonus: function (r) { var m = int(r, 2, 5), b = int(r, 1, 10), x = int(r, 2, 9); return q('Line of fit: y = ' + lin(m, b) + '. y is ' + (m * x + b) + ' when x is about ?', x, { hint: 'Take away ' + b + ', then divide by ' + m + '.' }); } },
      { id: 'sp-two-way', name: 'Two-way tables', blurb: 'Fill a gap, and turn counts into percentages.', T: 9000, hint: 'Each row and each column adds up to its total.',
        forms: [
          function (r) { return two2(r, 'cell'); },
          function (r) { return two2(r, 'total'); },
          function (r) { var t = pick(r, [10, 20, 25, 50]), n = int(r, 1, t - 1); return q(n + ' of ' + t + ' Grade 8 students said yes. That is ?%', n * 100 / t, { hint: 'Scale the total up to 100.' }); }
        ],
        bonus: function (r) { // what percent of a row
          var t = pick(r, [10, 20, 50]), p = t / 10 * int(r, 1, 9), a = int(r, 4, 12), b = int(r, 4, 12), v = [[a, b, a + b], [p, t - p, t], [a + p, b + t - p, a + b + t]]; return q('What % of Grade 8 said yes?', p * 100 / t, { figHtml: table(v), hint: 'Use the Grade 8 row only: yes out of its total.' });
        } }
    ] }
  ];
  function two2(r, what) {
    var a = int(r, 3, 15), b = int(r, 3, 15), c = int(r, 3, 15), d = int(r, 3, 15), v = [[a, b, a + b], [c, d, c + d], [a + c, b + d, a + b + c + d]];
    var at = what === 'cell' ? [int(r, 0, 1), int(r, 0, 1)] : pick(r, [[0, 2], [1, 2], [2, 0], [2, 1]]), ans = v[at[0]][at[1]];
    v[at[0]][at[1]] = '?'; return q('Find the missing number.', ans, { figHtml: table(v) });
  }

  /* ---------- tap questions: one decision each, three options (or a point on the grid) ----------
     tap: the right option first, shuffled; fixed: options that always stay in the same order; plot: tap the grid. */
  function tap(r, text, opts, extra) { var o = shuffle(r, opts); return q(text, o.indexOf(opts[0]), Object.assign({ choices: o }, extra)); }
  function fixed(text, opts, right, extra) { return q(text, opts.indexOf(right), Object.assign({ choices: opts }, extra)); }
  function plot(text, x, y, spec, hint) { return q(text, FMT.point(x, y), { grid: spec || {}, hint: hint }); }
  var ABC = ['A', 'B', 'C'], HOWMANY = ['None', 'One', 'Infinitely many'];

  // a graph from −5 to 5 with lines [m, b, name], dots [x, y] and a triangle under two dots
  function graph(lines, dots, tri) {
    var U = 15, X = function (x) { return 160 + x * U; }, Y = function (y) { return 85 - y * U; }, s = '', k, C = [BLUE, RED, '#0E7A4B'];
    for (k = -5; k <= 5; k++) s += line(X(k), Y(5), X(k), Y(-5), k ? '#DDD6BF' : '#2B2A33', k ? 1 : 2.2) + line(X(-5), Y(k), X(5), Y(k), k ? '#DDD6BF' : '#2B2A33', k ? 1 : 2.2);
    (lines || []).forEach(function (l, i) {
      var lo = -5, hi = 5; if (l[0]) { var p = (-5 - l[1]) / l[0], t = (5 - l[1]) / l[0]; lo = Math.max(lo, Math.min(p, t)); hi = Math.min(hi, Math.max(p, t)); }
      s += line(X(lo), Y(l[0] * lo + l[1]), X(hi), Y(l[0] * hi + l[1]), C[i], 4);
      if (l[2]) { var up = l[0] * hi + l[1]; s += hi >= 5 ? label(X(hi) + 14, Y(up) + 7, l[2], C[i], 20) : label(X(hi) + (l[0] > 0 ? 14 : 14), Y(up) + (up > 0 ? 14 : 0), l[2], C[i], 20); }
    });
    if (tri) s += line(X(dots[0][0]), Y(dots[0][1]), X(dots[1][0]), Y(dots[0][1]), '#8C8799', 2.5) + line(X(dots[1][0]), Y(dots[0][1]), X(dots[1][0]), Y(dots[1][1]), '#8C8799', 2.5) + line(X(dots[0][0]), Y(dots[0][1]), X(dots[1][0]), Y(dots[1][1]), BLUE, 3.5);
    (dots || []).forEach(function (d) { s += dot(X(d[0]), Y(d[1])); });
    return svg('A graph on a grid from \u22125 to 5', s).replace('0 0 320 170" width="320"', '58 0 212 170" width="212"');
  }
  // three small graphs named A, B and C, each a path in a 0..80 by 0..100 box (y down)
  function minis(paths, dotted) {
    return svg('Three small graphs, A, B and C', paths.map(function (d, i) {
      var x = 16 + i * 102; return line(x, 130, x + 88, 130) + line(x, 130, x, 22) + (dotted ? dotted[i].map(function (p) { return dot(x + p[0], 24 + p[1]); }).join('') : '') +
        '<path transform="translate(' + (x + 4) + ' 25)" d="' + d + '" fill="none" stroke="' + BLUE + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' + label(x + 44, 160, ABC[i], '#1B1A22', 22);
    }).join(''));
  }
  // one of three graphs is the right one: good and bad are paths
  function which(r, text, good, bad, hint) { var o = shuffle(r, [0, 1, 2]), all = [good].concat(bad); return fixed(text, ABC, ABC[o.indexOf(0)], { figHtml: minis(o.map(function (k) { return all[k]; })), hint: hint }); }
  function linesABC(r, ms, bs) { var o = shuffle(r, [0, 1, 2]); return { fig: graph(o.map(function (k, i) { return [ms[k], bs ? bs[k] : 0, ABC[i]]; })), at: function (k) { return ABC[o.indexOf(k)]; } }; }
  // a flag and where it went: 'slide' 'flip' 'turn' 'grow'
  function flags(kind) {
    var F = 'M0 0V-56H34L24 -44L34 -32H0', a = { slide: 'translate(206 126)', flip: 'translate(226 126) scale(-1 1)', turn: 'translate(196 74) rotate(90)', grow: 'translate(196 146) scale(1.9)' }[kind];
    return svg('A flag and its image', '<path transform="translate(56 126)" d="' + F + '" fill="#2456D6" fill-opacity=".18" stroke="' + BLUE + '" stroke-width="4" stroke-linejoin="round"/><path transform="' + a + '" d="' + F + '" fill="#C2321F" fill-opacity=".18" stroke="' + RED + '" stroke-width="' + (kind === 'grow' ? 2.2 : 4) + '" stroke-linejoin="round"/>' + line(132, 90, 168, 90, '#8C8799', 3) + '<path d="M160 82l9 8-9 8" fill="none" stroke="#8C8799" stroke-width="3"/>');
  }
  function numberLine(r, n) { // sqrt n on a number line with A, B, C in three gaps
    var k = Math.floor(Math.sqrt(n)), f = Math.sqrt(n) - k, lo = k - 1, o = [k - 1 + f, k + f, k + 1 + f], s = line(24, 104, 296, 104, '#2B2A33', 3), i;
    if (r() < 0.5) { lo = k - 2; o = [k - 2 + f, k - 1 + f, k + f]; } if (lo < 0) { lo = k - 1; o = [k - 1 + f, k + f, k + 1 + f]; }
    for (i = 0; i <= 3; i++) s += line(40 + i * 80, 94, 40 + i * 80, 114, '#2B2A33', 3) + label(40 + i * 80, 140, lo + i, '#1B1A22', 22);
    o.forEach(function (v, j) { var x = 40 + (v - lo) * 80; s += dot(x, 104) + label(x, 78, ABC[j], RED, 24); });
    return { fig: svg('A number line with points A, B and C', s), at: ABC[Math.floor(Math.sqrt(n)) - lo] };
  }
  function sci(d, n) { return d + X + '10' + sup(n); }

  var TAPS = {
    'ns-irrational': [
      function (r) { return tap(r, 'Which one is irrational?', [pick(r, ['\u221a2', '\u221a5', '\u221a7', '\u221a11', '\u03c0'])].concat(shuffle(r, ['\u221a9', '\u221a16', '\u221a25', '2/3', '0.75', '0.333\u2026']).slice(0, 2))); },
      function (r) { return tap(r, 'Which one is rational?', [pick(r, ['\u221a4', '\u221a36', '\u221a81', '0.666\u2026', '5/7'])].concat(shuffle(r, ['\u221a3', '\u221a6', '\u221a10', '\u221a13', '\u03c0']).slice(0, 2))); }],
    'ns-approx': [
      function (r) { var k = int(r, 2, 8), n = k * k + int(r, 1, 2 * k), z = numberLine(r, n); return fixed('Which point is \u221a' + n + '?', ABC, z.at, { figHtml: z.fig }); },
      function (r) { var k = int(r, 3, 9), n = k * k + int(r, 2, 2 * k - 1); return tap(r, 'Which is the greatest?', ['\u221a' + (n + 2 * k + 2), String(k), '\u221a' + n], { hint: 'Square them all to compare.' }); }],
    'oa-exponents': [
      function (r) { var b = int(r, 2, 9), m = int(r, 2, 7), n = int(r, 2, 5), w = pick(r, [0, 1, 2]), t = [b + sup(m) + X + b + sup(n), b + sup(m + n) + ' \u00f7 ' + b + sup(n), '(' + b + sup(m) + ')' + sup(n)][w]; return fixed(t + ': what do you do with the exponents?', ['Add', 'Subtract', 'Multiply'], ['Add', 'Subtract', 'Multiply'][w]); },
      function (r) { var z = pick(r, [[2, 3], [3, 2], [5, 2], [4, 2], [2, 4]]), v = Math.pow(z[0], z[1]); return tap(r, 'Which equals ' + z[0] + sup(-z[1]) + '?', ['1/' + v, M + v, M + z[0] * z[1] + (z[0] * z[1] === v ? '0' : '')], { hint: 'A negative exponent means 1 over the power. It is still positive.' }); }],
    'oa-roots': [
      function (r) { var k = int(r, 2, 12); return tap(r, 'x\u00b2 = ' + k * k + '. What is x?', [k + ' or ' + M + k, k + ' only', String(k * k / 2)], { hint: 'A negative number squared is positive too.' }); },
      function (r) { return r() < 0.5 ? tap(r, 'Which is a perfect square?', [String(Math.pow(int(r, 4, 12), 2))].concat(shuffle(r, ['20', '40', '50', '72', '90', '110']).slice(0, 2))) : tap(r, 'Which is a perfect cube?', [pick(r, ['8', '27', '64', '125'])].concat(shuffle(r, ['9', '16', '25', '36', '100']).slice(0, 2)), { hint: 'A cube is a number times itself three times.' }); }],
    'oa-sci-estimate': [
      function (r) { var d = int(r, 2, 9), n = int(r, 3, 6), e = int(r, 1, 3) * 10 + int(r, 1, 9), v = (d * 100 + e % 40) * Math.pow(10, n - 2); return tap(r, 'Best estimate of ' + comma(v) + '?', [sci(d, n), sci(d, n + 1), sci(d, n - 1)]); },
      function (r) { var n = int(r, 4, 8), z = shuffle(r, [5, 6, 7, 8, 9]); return tap(r, 'Which is the greatest?', [sci(int(r, 1, 4), n + 1), sci(z[0], n), sci(z[1], n - 1)], { hint: 'Compare the powers of 10 first.' }); }],
    'oa-sci-ops': [
      function (r) { var n = int(r, 3, 8), d = pick(r, ['3.2', '4.5', '7.1', '6']), t = d === '6' ? ['60', '0.6'] : [String(+d * 10), '0.' + d.replace('.', '')]; return tap(r, 'Which is in scientific notation?', [sci(d, n), sci(t[0], n - 1), sci(t[1], n + 1)], { hint: 'The first number must be at least 1 and less than 10.' }); },
      function (r) { var z = pick(r, [['the distance between two cities', 'kilometres', 'millimetres', 'centimetres'], ['the width of a hair', 'millimetres', 'metres', 'kilometres'], ['the length of a classroom', 'metres', 'kilometres', 'millimetres'], ['the mass of a car', 'kilograms', 'grams', 'milligrams'], ['the mass of a coin', 'grams', 'kilograms', 'tonnes']]); return tap(r, 'Best unit for ' + z[0] + '?', z.slice(1), { hint: 'Choose the unit that gives an easy number.' }); }],
    'oa-prop-graphs': [
      function (r) { var k = int(r, 1, 2), x = pick(r, [-2, -1, 1, 2]); return plot('y = ' + mx(k) + '. Tap the point where x = ' + n1(x) + '.', x, k * x, { dots: [[0, 0]] }, 'Go to x, then up or down to y.'); },
      function (r) { var z = linesABC(r, [3, 1, 0.5]), f = r() < 0.5; return fixed(f ? 'Which line has the greatest unit rate?' : 'Which line is y = x?', ABC, z.at(f ? 0 : 1), { figHtml: z.fig, hint: 'A greater unit rate is a steeper line.' }); },
      function (r) { return which(r, 'Which graph is proportional?', 'M0 105L76 10', ['M0 80L76 14', 'M0 105Q56 98 76 10'], 'A straight line through (0, 0).'); }],
    'oa-slope': [
      function (r) { var m = pick(r, [-3, -2, -1, 1, 2, 3]), x = int(r, -3, 2), y = m > 0 ? int(r, -4, 5 - m) : int(r, -5 - m, 4); return plot('Slope ' + n1(m) + ', from the dot. Tap the point 1 to the right.', x + 1, y + m, { dots: [[x, y]] }, 'Go 1 right, then ' + Math.abs(m) + (m > 0 ? ' up.' : ' down.')); },
      function (r) { var z = linesABC(r, [2, -1, 0], [0, 0, 3]), w = pick(r, [['positive', 0], ['negative', 1], ['zero', 2]]); return fixed('Which line has a ' + w[0] + ' slope?', ABC, z.at(w[1]), { figHtml: z.fig, hint: 'Up to the right is positive. Flat is zero.' }); },
      function (r) { var z = two(r, 1, 6); return tap(r, 'From (1, ' + z[0] + ') to (3, ' + z[1] + '). First step for the slope?', [z[1] + ' ' + M + ' ' + z[0], z[1] + ' + ' + z[0], '3 \u00f7 1'], { hint: 'Slope starts with the change in y.' }); }],
    'oa-linear-eq': [
      function (r) { var b = int(r, 2, 5), a = b + int(r, 1, 4), c = a * b + 1; return tap(r, a + 'x = ' + b + 'x + ' + c + '. Best first step?', ['Subtract ' + b + 'x from both sides', 'Add ' + b + 'x to both sides', 'Subtract ' + c + ' from both sides']); },
      function (r) { var a = int(r, 2, 6), b = int(r, 2, 8); return tap(r, 'Expand ' + a + '(x + ' + b + ')', [a + 'x + ' + a * b, a + 'x + ' + b, 'x + ' + a * b], { hint: 'Multiply everything in the brackets.' }); },
      function (r) { var a = int(r, 2, 6), b = int(r, 1, 5), c = int(r, 1, 8); return tap(r, 'Simplify ' + a + 'x + ' + b + 'x + ' + c, [(a + b) + 'x + ' + c, (a + b + c) + 'x', (a + b + 1) + 'x + ' + c], { hint: 'Only add the terms with x.' }); }],
    'oa-num-solutions': [
      function (r) { var a = int(r, 2, 8), z = two(r, 1, 9), w = pick(r, HOWMANY); return fixed('How many solutions? ' + a + 'x + ' + z[0] + ' = ' + (w === 'One' ? a + int(r, 1, 3) : a) + 'x + ' + (w === 'Infinitely many' ? z[0] : z[1]), HOWMANY, w); },
      function (r) { var z = pick(r, [['x = 4', 'One'], ['5 = 5', 'Infinitely many'], ['3 = 8', 'None'], ['0 = 0', 'Infinitely many'], ['2 = 7', 'None'], ['x = 0', 'One']]); return fixed('You solve it and get ' + z[0] + '. How many solutions?', HOWMANY, z[1], { hint: 'Always true: infinitely many. Never true: none.' }); }],
    'oa-systems': [
      function (r) { var x = int(r, -3, 3), y = int(r, -3, 3), z = shuffle(r, [1, 2, -1, -2, 0]), u = z[0], v = z[1]; return plot('Tap the solution of this system.', x, y, { lines: [{ m: u, b: y - u * x }, { m: v, b: y - v * x }] }, 'The solution is where the lines cross.'); },
      function (r) { var m = pick(r, [1, 2, -1]), w = pick(r, ['None', 'One']); return fixed('How many solutions does this system have?', HOWMANY, w, { figHtml: graph(w === 'None' ? [[m, 2], [m, -2]] : [[m, 1], [-m, -1]]), hint: 'Count where the lines meet.' }); },
      function (r) { var k = int(r, 2, 5), t = (k + 1) * int(r, 2, 6); return tap(r, 'y = ' + k + 'x and x + y = ' + t + '. Which comes next?', ['x + ' + k + 'x = ' + t, 'x + ' + k + ' = ' + t, k + 'x = ' + t], { hint: 'Swap y for ' + k + 'x.' }); }],
    'oa-functions': [
      function (r) { var a = int(r, 1, 3), b = a + int(r, 1, 3), s = function (p) { return p.map(function (v) { return pt(v[0], v[1]); }).join(', '); }; return tap(r, 'Which is a function?', [s([[a, 4], [b, 4], [b + 1, 6]]), s([[a, 4], [a, 5], [b, 6]]), s([[a, 7], [b, 2], [b, 8]])], { hint: 'No input may have two different outputs.' }); },
      function (r) { return which(r, 'Which graph is NOT a function?', 'M74 8Q-36 54 74 100', ['M2 98L74 10', 'M2 14Q38 176 74 14'], 'A vertical line must never cross it twice.'); },
      function (r) { var m = pick(r, [1, 2, -1]), b = int(r, -2, 2), x = pick(r, [-1, 1]), g = { m: m, b: b, pts: [[x, m * x + b]] }; return q('Read the graph. f(' + n1(x) + ') = ?', m * x + b, { graph: g, hint: 'Find x along the bottom, then read the height of the line.' }); }],
    'oa-compare-fn': [
      function (r) { var z = two(r, 2, 8), b = int(r, 1, 9), w = z[0] > z[1]; return tap(r, 'Which grows faster?', w ? ['f(x) = ' + lin(z[0], b), 'g: ' + b + ', ' + (b + z[1]) + ', ' + (b + 2 * z[1]), 'The same'] : ['g: ' + b + ', ' + (b + z[1]) + ', ' + (b + 2 * z[1]), 'f(x) = ' + lin(z[0], b), 'The same'], { hint: 'Compare how much each goes up for 1 of x.' }); },
      function (r) { var m = pick(r, [1, 2]), d = pick(r, [-1, 1]), k = m + d || 3, w = k > m; return fixed('The line is f. g(x) = ' + lin(k, 4) + '. Which is steeper?', ['f', 'g', 'The same'], w ? 'g' : 'f', { figHtml: graph([[m, 0]]), hint: 'Find the slope of the line: up for 1 across.' }); }],
    'oa-linear-fn': [
      function (r) { var m = int(r, 1, 6), b = nz(r, -4, 4); return plot('Tap where y = ' + lin(m, b) + ' crosses the y-axis.', 0, b, {}, 'It crosses at b, the number on its own.'); },
      function (r) { var m = pick(r, [-1, 1, 2]), b = int(r, -2, 2), x = pick(r, [-1, 1]); return plot('y = ' + lin(m, b) + '. Tap the point where x = ' + n1(x) + '.', x, m * x + b, { dots: [[0, b]] }, 'Work out y, then go across and up.'); },
      function (r) { var m = int(r, 2, 6), b = int(r, 1, 8); return tap(r, 'Which one is linear?', ['y = ' + lin(m, b), pick(r, ['y = x\u00b2', 'y = x\u00b2 + ' + b]), pick(r, ['y = ' + m + '/x', 'y = x\u00b3', 'A = \u03c0r\u00b2'])], { hint: 'Linear means a straight line: y = mx + b.' }); },
      function (r) { var z = linesABC(r, [2, 2, -2], [1, -3, 1]), w = pick(r, [0, 1, 2]); return fixed('Which line is y = ' + lin([2, 2, -2][w], [1, -3, 1][w]) + '?', ABC, z.at(w), { figHtml: z.fig, hint: 'Check where it crosses the y-axis, then up or down.' }); }],
    'oa-model-linear': [
      function (r) { var z = two(r, 2, 12); return tap(r, '$' + z[0] + ' to join, then $' + z[1] + ' a visit. Which equation?', ['y = ' + z[1] + 'x + ' + z[0], 'y = ' + z[0] + 'x + ' + z[1], 'y = ' + (z[0] + z[1]) + 'x'], { hint: 'The rate goes with x. The start stands alone.' }); },
      function (r) { var z = two(r, 2, 12), f = r() < 0.5, o = ['Cost of each visit', 'Cost to join', 'Number of visits']; return tap(r, 'Cost: y = ' + z[1] + 'x + ' + z[0] + ', x visits. What is the ' + (f ? z[1] : z[0]) + '?', f ? o : [o[1], o[0], o[2]], { hint: 'The number with x is the rate.' }); },
      function (r) { var m = pick(r, [1, 2]), b = int(r, 0, 2); return plot('Start at ' + b + ', go up ' + m + ' each hour. Tap hour ' + (b + m * 2 <= 5 ? 2 : 1) + '.', b + m * 2 <= 5 ? 2 : 1, b + m * (b + m * 2 <= 5 ? 2 : 1), { dots: [[0, b]] }, 'Hours go across.'); }],
    'oa-qual-graphs': [
      function (r) { var z = pick(r, [['A bath fills, then stays full.', 'M0 105L40 20H76', ['M0 20H40L76 105', 'M0 105L76 10']], ['You walk, rest, then walk on.', 'M0 105L26 64H50L76 20', ['M0 105L40 20L76 105', 'M0 60H26L50 20H76']], ['A ball goes up, then comes down.', 'M0 105Q38 -84 76 105', ['M0 10Q38 196 76 10', 'M0 105L76 10']], ['Tea cools quickly, then slowly.', 'M0 8Q14 94 76 98', ['M0 98Q60 94 76 8', 'M0 50H76']], ['A candle burns down steadily.', 'M0 12L76 100', ['M0 100L76 12', 'M0 50H76']]]); return which(r, z[0] + ' Which graph?', z[1], z[2]); },
      function (r) { var z = pick(r, [['You stop for a rest. The distance graph is', 'flat'], ['The tank empties. The water graph', 'goes down'], ['You drive away from home. The distance graph', 'goes up']]); return fixed(z[0] + '\u2026', ['going up', 'flat', 'going down'], { flat: 'flat', 'goes down': 'going down', 'goes up': 'going up' }[z[1]]); }],
    'g-transformations': [
      function (r) { var x = int(r, -4, 4), y = int(r, -4, 4), w = pick(r, [['left', -1, 0], ['right', 1, 0], ['up', 0, 1], ['down', 0, -1]]), room = w[1] ? 5 - w[1] * x : 5 - w[2] * y, d = int(r, 1, Math.min(4, room)); return plot('Move the dot ' + d + ' ' + w[0] + '. Tap where it lands.', x + w[1] * d, y + w[2] * d, { dots: [[x, y]] }); },
      function (r) { var x = nz(r, -5, 5), y = nz(r, -5, 5), a = r() < 0.5; return plot('Reflect the dot in the ' + (a ? 'x' : 'y') + '-axis. Tap where it lands.', a ? x : -x, a ? -y : y, { dots: [[x, y]] }, 'The axis is the mirror. Same distance, other side.'); },
      function (r) { var x = nz(r, -4, 4), y = nz(r, -4, 4), h = r() < 0.5; return h ? plot('Rotate the dot 180\u00b0 about (0, 0). Tap where it lands.', -x, -y, { dots: [[x, y]] }, 'Straight through (0, 0) to the other side.') : plot('Rotate the dot 90\u00b0 clockwise about (0, 0). Tap where it lands.', y, -x, { dots: [[x, y]] }, 'Turn the page a quarter turn to the right.'); },
      function (r) { var x = nz(r, -2, 2), y = nz(r, -2, 2); return plot('Dilate the dot by 2 from (0, 0). Tap where it lands.', 2 * x, 2 * y, { dots: [[x, y]] }, 'Twice as far from (0, 0).'); }],
    'g-rigid-motions': [
      function (r) { var z = pick(r, [['slide', 'Translation'], ['flip', 'Reflection'], ['turn', 'Rotation']]); return fixed('Which move is this?', ['Translation', 'Reflection', 'Rotation'], z[1], { figHtml: flags(z[0]), hint: 'Slide: translation. Flip: reflection. Turn: rotation.' }); },
      function (r) { return r() < 0.5 ? tap(r, 'Which one changes the size?', ['Dilation'].concat(shuffle(r, ['Rotation', 'Reflection', 'Translation']).slice(0, 2))) : tap(r, 'Two parallel lines are ' + pick(r, ['rotated', 'reflected', 'translated']) + '. They are now', ['still parallel', 'crossing', 'at right angles'], { hint: 'These moves keep parallel lines parallel.' }); }],
    'g-congruence': [
      function (r) { var z = pick(r, [['rotated, then reflected', 0], ['translated, then rotated', 0], ['reflected', 0], ['dilated by 3', 1], ['dilated by 1/2, then moved', 1], ['rotated, then dilated by 2', 1]]), o = ['Congruent', 'Similar, not congruent', 'Neither']; return fixed('A shape is ' + z[0] + '. The two shapes are\u2026', o, o[z[1]], { hint: 'Dilating changes the size but not the shape.' }); },
      function (r) { return tap(r, 'After a dilation by ' + int(r, 2, 5) + ', what stays the same?', ['The angles', 'The side lengths', 'The area']); },
      function (r) { var o = ['Congruent', 'Similar, not congruent', 'Neither'], g = r() < 0.5; return fixed('How are the flags related?', o, g ? o[1] : o[0], { figHtml: flags(g ? 'grow' : pick(r, ['slide', 'flip', 'turn'])), hint: 'Same size and shape: congruent. Same shape only: similar.' }); }],
    'g-similar-triangles': [
      function (r) { return tap(r, 'Which is enough to show two triangles are similar?', ['Two pairs of equal angles', 'One pair of equal angles', 'One pair of equal sides'], { hint: 'Two equal angles force the third.' }); },
      function (r) { var a = 5 * int(r, 6, 12), b = a + 5 * int(r, 1, 3), c = 180 - a - b; return tap(r, 'Angles ' + a + '\u00b0 and ' + b + '\u00b0. Which triangle is similar?', [a + '\u00b0 and ' + c + '\u00b0', a + '\u00b0 and ' + (c + (b - c === 10 ? 15 : 10)) + '\u00b0', (b + 10) + '\u00b0 and ' + (c + 5) + '\u00b0'], { hint: 'Find the third angle first.' }); }],
    'g-angle-relationships': [
      function (r) { var z = pick(r, [['une', 'dne', 0], ['une', 'dsw', 0], ['dne', 'usw', 0], ['une', 'dse', 1], ['dne', 'use', 1], ['une', 'usw', 0], ['une', 'use', 1]]), o = ['They are equal', 'They add to 180\u00b0', 'They add to 90\u00b0']; return fixed('Parallel lines. How are a and b related?', o, o[z[2]], { figHtml: parallels(z[0], z[1], 'a', 'b'), hint: 'Two sharp angles are equal. A sharp and a wide one add to 180\u00b0.' }); },
      function (r) { var z = pick(r, [['une', 'dne', 0], ['use', 'dse', 0], ['dne', 'usw', 1], ['use', 'dnw', 1], ['une', 'usw', 2], ['dne', 'dsw', 2]]), o = ['Corresponding', 'Alternate interior', 'Vertical']; return fixed('What are angles a and b?', o, o[z[2]], { figHtml: parallels(z[0], z[1], 'a', 'b'), hint: 'Same spot: corresponding. Opposite at one crossing: vertical.' }); }],
    'g-pythagorean': [
      function (r) { return tap(r, 'Which sides make a right triangle?', [pick(r, TRIPLES).join(', ')].concat(shuffle(r, ['4, 5, 6', '3, 5, 6', '5, 6, 7', '6, 7, 8', '5, 10, 12', '4, 6, 8', '7, 8, 9', '6, 8, 11']).slice(0, 2)), { hint: 'a\u00b2 + b\u00b2 must equal c\u00b2.' }); },
      function (r) { var t = pick(r, TRIPLES), h = r() < 0.5; return h ? tap(r, 'Legs ' + t[0] + ' and ' + t[1] + '. c\u00b2 =', [t[0] + '\u00b2 + ' + t[1] + '\u00b2', t[1] + '\u00b2 ' + M + ' ' + t[0] + '\u00b2', '(' + t[0] + ' + ' + t[1] + ')\u00b2']) : tap(r, 'Hypotenuse ' + t[2] + ', leg ' + t[0] + '. b\u00b2 =', [t[2] + '\u00b2 ' + M + ' ' + t[0] + '\u00b2', t[2] + '\u00b2 + ' + t[0] + '\u00b2', t[2] + ' ' + M + ' ' + t[0]], { hint: 'To find a leg, take away from c\u00b2.' }); },
      function (r) { var z = two(r, 3, 40); return q('Squares on the legs have areas ' + z[0] + ' and ' + z[1] + '. Area of the square on the hypotenuse?', z[0] + z[1], { hint: 'The two smaller squares add up to the big one.' }); }],
    'g-distance': [
      function (r) { var t = pick(r, [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10]]), x = int(r, -5, 5 - t[0]), y = int(r, -5, 5 - t[1]); return q('How long is the blue line?', t[2], { figHtml: graph([], [[x, y], [x + t[0], y + t[1]]], true), hint: 'Count across and up, then use Pythagoras.' }); },
      function (r) { var a = int(r, 1, 5), b = int(r, 1, 5), x = int(r, -2, 4), y = int(r, -2, 4); if (a === b) b = a + 1; return tap(r, 'From ' + pt(x, y) + ' to ' + pt(x + a, y + b) + '. The legs are', [a + ' and ' + b, (2 * x + a) + ' and ' + (2 * y + b) === a + ' and ' + b ? (a + 1) + ' and ' + (b + 1) : n1(2 * x + a) + ' and ' + n1(2 * y + b), (a + 1) + ' and ' + b], { hint: 'Subtract the x values, then the y values.' }); }],
    'g-volume-ccs': [
      function (r) { var o = ['\u03c0r\u00b2h', '\u2153\u03c0r\u00b2h', '\u2074\u2044\u2083\u03c0r\u00b3'], w = int(r, 0, 2); return fixed('Which formula is for a ' + ['cylinder', 'cone', 'sphere'][w] + '?', o, o[w]); },
      function (r) { var a = int(r, 3, 9), h = int(r, 3, 9); if (h === a) h = a + 1; return tap(r, 'Cylinder: r = ' + a + ', h = ' + h + '. First step?', [a + '\u00b2 = ' + a * a, a + X + '2 = ' + 2 * a, h + '\u00b2 = ' + h * h], { hint: 'Find the base first: square the radius.' }); },
      function (r) { return tap(r, 'Which holds the most? All have radius ' + (function (n) { return n + ' and height ' + n * 2; })(int(r, 2, 6)), ['Cylinder', 'Sphere', 'Cone'], { hint: 'Cone, sphere, cylinder: 1 to 2 to 3.' }); }],
    'sp-scatter': [
      function (r) { var w = pick(r, ['pos', 'neg', 'none']), o = ['Positive', 'Negative', 'None']; return fixed('What kind of association?', o, { pos: o[0], neg: o[1], none: o[2] }[w], { figHtml: onePlot(r, w) }); },
      function (r) { var w = r() < 0.5, o = ['Linear', 'Not linear', 'None']; return fixed('Is this association linear?', o, w ? o[0] : o[1], { figHtml: onePlot(r, w ? pick(r, ['pos', 'neg']) : 'curve'), hint: 'Would a straight line go through the middle of the points?' }); }],
    'sp-line-of-fit': [
      function (r) { // three lines through the same points
        var neg = r() < 0.5, pts = [], n; for (n = 0; n < 9; n++) { var v = 88 - n * 9 + int(r, -6, 6); pts.push([12 + n * 8, neg ? 98 - v : v]); }
        var L = neg ? ['M4 6L78 90', 'M4 90L78 6', 'M4 14H78'] : ['M4 92L78 8', 'M4 6L78 90', 'M4 14H78'], o = shuffle(r, [0, 1, 2]);
        return fixed('Which line fits the points best?', ABC, ABC[o.indexOf(0)], { figHtml: minis(o.map(function (k) { return L[k]; }), [pts, pts, pts]), hint: 'It goes through the middle, with points on both sides.' }); },
      function (r) { var m = int(r, 2, 6), b = int(r, 20, 50); return tap(r, 'Score y = ' + m + 'x + ' + b + ', x hours of study. The ' + m + ' means', [m + ' more points per hour', m + ' points with no study', m + ' hours of study'], { hint: 'The slope is the change for each hour.' }); }],
    'sp-two-way': [
      function (r) { var o = ['Yes, linked', 'No link'], w = r() < 0.5, a = 10 * int(r, 6, 9), b = w ? a - 10 * int(r, 4, 5) : a; return tap3(r, 'Grade 7: ' + a + '% yes. Grade 8: ' + b + '% yes. Is the answer linked to the grade?', w ? o : [o[1], o[0]]); },
      function (r) { var a = int(r, 3, 12), b = int(r, 13, 25), c = int(r, 3, 12), d = int(r, 13, 25), v = [[a, b, a + b], [c, d, c + d], [a + c, b + d, a + b + c + d]], g = int(r, 0, 1); return tap(r, 'Fraction of Grade ' + (7 + g) + ' who said yes?', [v[g][0] + '/' + v[g][2], v[g][0] + '/' + v[2][2], v[g][0] + '/' + v[2][0]], { figHtml: table(v), hint: 'Stay in the Grade ' + (7 + g) + ' row: yes, over the row total.' }); }]
  };
  function tap3(r, text, o) { return fixed(text, ['Yes, linked', 'No link', 'Only for Grade 7'], o[0], { hint: 'Very different percentages mean a link. The same means none.' }); }
  function comma(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, ','); }
  function onePlot(r, k) {
    var s = line(18, 154, 306, 154) + line(18, 154, 18, 12), n;
    if (k === 'none') [[40, 40], [80, 120], [120, 50], [160, 130], [200, 70], [240, 126], [280, 44], [66, 82], [146, 88], [226, 30], [262, 92], [104, 22]].forEach(function (p) { s += dot(p[0] + int(r, -6, 6), p[1] + int(r, -6, 6)); });
    else for (n = 0; n < 14; n++) { var u = n / 13, v = k === 'curve' ? 130 - 112 * (1 - Math.pow(2 * u - 1, 2)) + 6 : k === 'pos' ? 134 - 108 * u : 26 + 108 * u; s += dot(34 + 256 * u, v + int(r, -6, 6)); }
    return svg('A scatter plot', s);
  }

  /* ---------- the packs ---------- */
  function sum(list) { return list.reduce(function (a, k) { return a.concat(k.skills); }, []); }
  function make(id, name, levels) {
    var P = { id: id, name: 'Grade 8: ' + name, group: 'Grade 8', answerType: 'number', skills: true, levels: levels.map(function (l, i) { return { id: i + 1, name: l.name, blurb: l.blurb }; }) };
    function L(level) { return levels[level - 1] || levels[0]; }
    P.quiz = function (level, i) { var l = L(level), b = FMT.isBonus(i, EVERY); return { form: b ? 'bonus' : 'g8', bonus: b, T: b ? 10000 : l.T }; };
    // the nth card of a deck that is dealt out whole, then shuffled again; never the same card twice running
    function deal(list, seed, salt, n) {
      var size = list.length, block = Math.floor(n / size), at = n % size;
      function deck(b) { return shuffle(FMT.qrng((seed ^ FMT.hash(salt * 977 + b + 1)) >>> 0, b), list.map(function (x, k) { return k; })); }
      var d = deck(block); if (size > 1 && block) { var last = deck(block - 1); if (last[size - 1] === d[0]) d = d.slice(1).concat(d[0]); }
      return d[at];
    }
    // deck(b) depends on the deck before it only through its last card as first shuffled, which moving the first card keeps
    function build(seed, level, i, numbers) {
      var l = L(level), z = P.quiz(level, i), r = FMT.qrng(seed, i), k = 0, j, s, F, f, g, bonus = z.bonus && !numbers;
      for (j = 0; j < i; j++) if (numbers || FMT.isBonus(j, EVERY) === z.bonus) k++;
      s = l.skills.length > 1 ? l.skills[deal(l.skills, seed, bonus ? 2 : 1, k)] : l.skills[0];
      F = numbers ? s.forms : s.all; // one skill: every kind of question in turn; mixed: any of the skill's
      f = l.skills.length > 1 ? Math.floor(r() * F.length) : deal(F, seed, 3, k);
      g = bonus ? s.bonus(r) : F[f](r);
      // a point or a short x = 3 stays on one line
      var show = { text: g.text.replace(/\(([^(),]{1,3}), ([^(),]{1,3})\)/g, '($1,\u00a0$2)').replace(/\b([a-z]) = (\u2212?\d+|\?)/g, '$1\u00a0=\u00a0$2') }; ['graph', 'figHtml', 'choices', 'grid'].forEach(function (x) { if (g[x]) show[x] = g[x]; });
      return { form: z.form, skill: s.id, kind: bonus ? 'bonus' : f, bonus: z.bonus, T: z.T, show: show, answer: g.answer + 0 || 0, hint: g.hint || s.hint };
    }
    P.make = function (seed, level, i) { return build(seed, level, i, false); };
    // Tag team questions build on the answer (▲ + 3), so they need one that is a number
    P.makeNum = function (seed, level, i) { return build(seed, level, i, true); };
    P.hint = function (x, given) { return typeof given !== 'number' || given === x.answer ? '' : x.hint || ''; };
    return P;
  }
  var MIX = 8000, G8 = {}, all = sum(AREAS);
  all.forEach(function (s) { s.forms = s.forms.concat(s.extra || []); s.all = s.forms.concat(TAPS[s.id]); });
  G8.g8all = make('g8all', 'Everything', [
    { name: 'All of Grade 8', blurb: 'All 27 skills, in a new order every fight.', T: MIX, skills: all },
    { name: 'Numbers, equations and functions', blurb: 'The first three areas mixed.', T: MIX, skills: sum(AREAS.slice(0, 3)) },
    { name: 'Shapes, space and data', blurb: 'The last two areas mixed.', T: MIX, skills: sum(AREAS.slice(3)) }
  ]);
  AREAS.forEach(function (a) {
    G8[a.id] = make(a.id, a.name, [{ name: 'Mixed', blurb: a.blurb, T: MIX, skills: a.skills }].concat(a.skills.map(function (s) { return { name: s.name, blurb: s.blurb, T: s.T, skills: [s] }; })));
  });

  if (isNode) module.exports = { packs: G8, areas: AREAS };
  else { root.SFA_PACKS = root.SFA_PACKS || {}; Object.keys(G8).forEach(function (k) { root.SFA_PACKS[k] = G8[k]; }); }
})(typeof window !== 'undefined' ? window : this);
