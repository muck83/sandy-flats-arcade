/* Shared kit for the g4-frac-equiv Practice to 100 skills (g23/practice/g4-frac-equiv/*.js): fractions, the lesson's
   misconception tags and tips (so practice slips and lesson evidence speak the same language), question builders used by
   several skills and by the mixed review (compare, missing number, order), pictures (G23Fig.fsplit and G23Fig.fraction,
   guarded so the checker can run without a DOM) and whiteboard sketches: strips and number lines drawn above the
   symbols, with the split shown as ×n on the top and the bottom. Exposed as window.G23G4F. Our own questions.
   Levels follow MANIPULATIVES-RESEARCH.md (Grade 4): L1 model shown and linked, L2 a lighter model or none, L3 symbols
   only, L4 justify or a word context; the mixed review is the interleaving level. */
// stacked fractions: g23/practice.js draws 3/4 and 2 1/2 stacked in every question of this module (choices stay plain text)
if (window.G23Practice) { G23Practice.autoFracMods = G23Practice.autoFracMods || {}; G23Practice.autoFracMods['g4-frac-equiv'] = true; }
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pickOne(list, R) { return list[Math.floor(R() * list.length)]; }
  function gcd(x, y) { return y ? gcd(y, x % y) : x; }
  function lcm(x, y) { return x * y / gcd(x, y); }
  function fs(f) { return f[0] + '/' + f[1]; }
  function val(f) { return f[0] / f[1]; }
  function same(a, b) { return a[0] * b[1] === b[0] * a[1]; }
  function simp(f) { var g = gcd(f[0], f[1]); return [f[0] / g, f[1] / g]; }
  // a fresh item: gen(R) -> object with .key; avoids the recent keys
  function pick(gen, R, recent) { for (var g = 0; g < 120; g++) { var p = gen(R); if (p && recent.indexOf(p.key) < 0) return p; } return gen(R); }
  function fr(n, d) { return '<span class="fr-frac"><b>' + n + '</b><i>' + d + '</i></span>'; }
  var ORD = { 2: 'halves', 3: 'thirds', 4: 'fourths', 5: 'fifths', 6: 'sixths', 7: 'sevenths', 8: 'eighths', 9: 'ninths', 10: 'tenths', 12: 'twelfths', 15: 'fifteenths', 16: 'sixteenths', 18: 'eighteenths', 20: 'twentieths', 24: 'twenty-fourths', 100: 'hundredths' };
  function ords(d) { return ORD[d] || 'pieces of ' + d; }
  // spoken text: fractions in words for the browser voice ("3/4" -> "3 over 4" reads badly)
  function say(t) { return t.replace(/(\d+)\/(\d+)/g, function (m, n, d) { return n + ' ' + (ORD[+d] ? (n === '1' ? ORD[+d].replace(/s$/, '').replace(/ve$/, 'f') : ORD[+d]) : 'over ' + d); }).replace(/ > /g, ' is greater than ').replace(/ < /g, ' is less than ').replace(/ = /g, ' equals ').replace(/×/g, ' times '); }

  /* ---------- pictures (nodes built when shown) ---------- */
  function html(h) { return { node: function () { var d = document.createElement('div'); d.className = 'g4f-fig'; d.style.cssText = 'width:100%;max-width:560px;margin:0 auto;background:#fff;border:2px solid #E2DED3;border-radius:14px;padding:8px;box-sizing:border-box'; d.innerHTML = h; return d; } }; }
  // model on request: the picture sits behind a "Show the strips" button; the worked answer (explain.fig) shows it at once
  function reveal(q, h, label) {
    q.fig = { node: function () { var box = document.createElement('div'), pic = html(h).node(), b = document.createElement('button'); box.className = 'g4f-reveal'; box.style.cssText = 'width:100%;text-align:center'; b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = '👀 ' + (label || 'Show the strips'); b.onclick = function () { b.remove(); box.appendChild(pic); }; box.appendChild(b); return box; } };
    if (q.explain) q.explain.fig = html(h);
    return q;
  }
  function FS(o) { return window.G23Fig && G23Fig.fsplit ? G23Fig.fsplit(o) : ''; }
  function FR(o) { return window.G23Fig && G23Fig.fraction ? G23Fig.fraction(o) : ''; }
  function lines(list, o) { return html(FS(Object.assign({ compare: list.map(function (f) { return { num: f[0], den: f[1], hide: !!(o && o.hide) }; }) }, o || {}))); }
  function strips(list) { return html(FR({ stack: list.map(function (f) { return { parts: f[1], shaded: f[0] }; }), width: 480 })); }

  /* ---------- misconception tags (the lesson's) and tips ---------- */
  function tip(tag, c) {
    c = c || {};
    var a = c.a, b = c.b;
    return {
      'additive-equivalence': 'Adding the same to the top and the bottom changes the amount. Multiply both by the same number instead.',
      'one-part-scaled': 'When every part is split into ' + (c.m || 'n') + ', there are ' + (c.m || 'n') + ' times as many pieces in all and ' + (c.m || 'n') + ' times as many shaded. Change both numbers.',
      'numerators-only': a ? 'Don’t compare only the tops. ' + fs(a) + ' and ' + fs(b) + ' have different-sized pieces. Rename them with the same bottom number, or use 1/2.' : 'Don’t compare only the top numbers: the size of the pieces matters too.',
      'bigger-denominator-bigger': 'A bigger bottom number means more, smaller pieces. With the same top number, the fraction with the smaller bottom number is greater.',
      'reverse-rule': 'With the same bottom number the pieces are the same size, so more pieces means more. “Bigger number, smaller piece” is only about the bottom number.',
      'gap-thinking': 'Both are one piece short of 1, but the pieces are different sizes. The smaller missing piece is closer to 1.',
      'count-ticks': 'Count the spaces from 0, not the tick marks. The bottom number is how many equal spaces make 1.',
      'unequal-parts': 'Fourths (or thirds, fifths ...) must be equal parts. Count the parts only after checking they are the same size.',
      'different-wholes': 'A comparison only works for the same whole.',
      'count-unshaded': 'The top number counts the shaded parts, not the white ones.',
      'shaded-unshaded': 'The bottom number is all the equal parts in the whole, not only the white ones.',
      'flipped': 'The bottom number is how many equal parts make the whole; the top number is how many we have.',
      'past-one': 'Past 1, keep counting spaces from 0: 4 fourths make 1, 5 fourths is one more space.',
      'half-benchmark': 'Compare with 1/2: half of ' + (c.d || 'the bottom number') + ' is ' + (c.d ? c.d / 2 : 'its half') + '. Is the top number more or less than that?',
      'gave-multiplier': 'That is the number you multiply by. Now multiply the other number by it too.',
      'not-simplest': 'That is equal, but it can still be joined into bigger parts. Divide the top and the bottom by the same number again.',
      'reverse-order': 'Read the question again: least to greatest starts with the smallest.',
      'wrong-end': 'Start counting at 0, on the left.',
      'slip': 'So close! Check each step again.'
    }[tag] || '';
  }
  // what a wrong comparison suggests (choices > < =; i is the picked index)
  function tagFor(a, b, i) {
    if (i === 2) return a[1] - a[0] === b[1] - b[0] && a[1] - a[0] === 1 ? 'gap-thinking' : b[0] - a[0] === b[1] - a[1] ? 'additive-equivalence' : a[0] === b[0] || a[1] === b[1] ? 'numerators-only' : 'slip';
    var big = i === 0 ? a : b, small = i === 0 ? b : a;
    if (same(a, b)) return a[0] !== b[0] ? 'numerators-only' : 'slip';
    if (big[0] > small[0] && big[1] >= small[1]) return 'numerators-only';
    if (big[0] === small[0] && big[1] > small[1]) return 'bigger-denominator-bigger';
    if (big[1] === small[1] && big[0] < small[0]) return 'reverse-rule';
    if (big[1] > small[1]) return 'bigger-denominator-bigger';
    return 'slip';
  }
  var SYM = ['>', '<', '='];
  function symAns(a, b) { return same(a, b) ? 2 : val(a) > val(b) ? 0 : 1; }
  function rel(a, b) { return same(a, b) ? '=' : val(a) > val(b) ? '>' : '<'; }
  // how to compare a and b, as worked steps (the easiest way for this pair)
  function cmpWhy(a, b) {
    var r = rel(a, b);
    if (a[1] === b[1]) return { how: 'same-den', steps: ['Both are ' + ords(a[1]) + ': the pieces are the same size.', a[0] + ' pieces ' + (r === '>' ? 'are more than' : r === '<' ? 'are fewer than' : 'are the same as') + ' ' + b[0] + ' pieces.', 'So ' + fs(a) + ' ' + r + ' ' + fs(b) + '.'] };
    if (a[0] === b[0]) return { how: 'same-num', steps: ['Both have ' + a[0] + (a[0] === 1 ? ' piece.' : ' pieces.'), (a[1] < b[1] ? ords(a[1]) + ' are bigger pieces than ' + ords(b[1]) : ords(b[1]) + ' are bigger pieces than ' + ords(a[1])) + '.', 'So ' + fs(a) + ' ' + r + ' ' + fs(b) + '.'] };
    var ha = val(a) - 0.5, hb = val(b) - 0.5;
    if (ha * hb < 0) return { how: 'half', steps: [fs(a) + ' is ' + (ha < 0 ? 'less' : 'more') + ' than 1/2 (half of ' + a[1] + ' is ' + a[1] / 2 + ').', fs(b) + ' is ' + (hb < 0 ? 'less' : 'more') + ' than 1/2 (half of ' + b[1] + ' is ' + b[1] / 2 + ').', 'So ' + fs(a) + ' ' + r + ' ' + fs(b) + '.'] };
    if (a[1] - a[0] === 1 && b[1] - b[0] === 1) return { how: 'gap', steps: [fs(a) + ' is 1/' + a[1] + ' short of 1, and ' + fs(b) + ' is 1/' + b[1] + ' short of 1.', '1/' + Math.max(a[1], b[1]) + ' is the smaller gap, so that one is closer to 1.', 'So ' + fs(a) + ' ' + r + ' ' + fs(b) + '.'] };
    var L = lcm(a[1], b[1]), A = [a[0] * L / a[1], L], B = [b[0] * L / b[1], L];
    return { how: 'rename', L: L, A: A, B: B, steps: ['Rename both in ' + ords(L) + '.', fs(a) + ' = ' + fs(A) + ' (× ' + (L / a[1]) + ')' + (B[0] !== b[0] ? ', ' + fs(b) + ' = ' + fs(B) + ' (× ' + (L / b[1]) + ')' : '') + '.', fs(A) + ' ' + r + ' ' + fs(B) + ', so ' + fs(a) + ' ' + r + ' ' + fs(b) + '.'] };
  }
  // a comparison question: > < = for a ? b
  function cmpQ(a, b, o) {
    o = o || {};
    var q = { key: o.key || fs(a) + '?' + fs(b), kind: o.kind || 'cmp', level: o.level || 1, a: a, b: b, input: 'choice', choices: SYM.slice(), ans: symAns(a, b), tools: [] };
    q.text = o.text || 'Compare ' + fs(a) + ' and ' + fs(b) + '. Choose >, < or =.'; q.say = say(o.say || q.text);
    if (o.eq !== false) q.eq = [fr(a[0], a[1]), '?', fr(b[0], b[1])];
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return i === q.ans ? null : tagFor(a, b, i); };
    q.tip = function (tag) { return tip(tag, { a: a, b: b }); };
    q.explain = { steps: cmpWhy(a, b).steps };
    if (o.model === 'lines') q.fig = lines([a, b]); else if (o.model === 'strips') q.fig = strips([a, b]);
    return q;
  }
  // a missing numerator (which 'n') or denominator ('d') in n/d = N/D
  function missQ(n, d, m, which, o) {
    o = o || {};
    var N = n * m, D = d * m, q = { key: o.key || n + '/' + d + 'x' + m + which, kind: o.kind || 'missing-' + which, level: o.level || 1, n: n, d: d, m: m, which: which, tools: [] };
    q.ans = which === 'n' ? N : D;
    q.eq = which === 'n' ? [fr(n, d), '=', fr('?', D)] : [fr(n, d), '=', fr(N, '?')];
    q.text = o.text || 'What number is missing?'; q.say = say(o.say || (which === 'n' ? fs([n, d]) + ' = how many ' + ords(D) + '?' : fs([n, d]) + ' = ' + N + ' over what number?'));
    q.places = String(q.ans).length > 2 ? ['h', 't', 'o'] : ['t', 'o'];
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) {
      if (v === q.ans) return null;
      if (which === 'n') { if (v === n + D - d) return 'additive-equivalence'; if (v === n) return 'one-part-scaled'; if (v === m && m !== N) return 'gave-multiplier'; }
      else { if (v === d + N - n) return 'additive-equivalence'; if (v === d) return 'one-part-scaled'; if (v === m && m !== D) return 'gave-multiplier'; }
      return 'slip';
    };
    q.tip = function (tag) { return tip(tag, { m: m }); };
    q.explain = { steps: which === 'n' ? [d + ' × ' + m + ' = ' + D + ': each part is split into ' + m + '.', 'Multiply the top by ' + m + ' too: ' + n + ' × ' + m + ' = ' + N + '.', 'So ' + fs([n, d]) + ' = ' + fs([N, D]) + '.'] : [n + ' × ' + m + ' = ' + N + ': the top was multiplied by ' + m + '.', 'Multiply the bottom by ' + m + ' too: ' + d + ' × ' + m + ' = ' + D + '.', 'So ' + fs([n, d]) + ' = ' + fs([N, D]) + '.'] };
    return q;
  }
  // order three fractions: choices are orderings written with < (or >)
  function orderQ(list, dir, o) {
    o = o || {};
    var up = dir !== 'down', sgn = up ? ' < ' : ' > ';
    function str(l) { return l.map(fs).join(sgn); }
    function sortBy(f) { return list.slice().sort(function (x, y) { return up ? f(x) - f(y) : f(y) - f(x); }); }
    var right = sortBy(val), opts = [{ t: str(right), ok: true }];
    function add(l, tag) { var t = str(l); if (opts.every(function (x) { return x.t !== t; })) opts.push({ t: t, tag: tag }); }
    add(sortBy(function (f) { return f[0] + f[1] / 100; }), 'numerators-only');
    add(sortBy(function (f) { return f[1] - f[0] / 100; }), 'bigger-denominator-bigger');
    add(right.slice().reverse(), 'reverse-order');
    add([right[1], right[0], right[2]], 'slip');
    add([right[0], right[2], right[1]], 'slip');
    opts = opts.slice(0, 4);
    var sh = o.R ? shuffle(opts, o.R) : opts;
    var q = { key: o.key || list.map(fs).join(',') + dir, kind: o.kind || 'order', level: o.level || 1, list: list, dir: dir, input: 'choice', tools: [] };
    q.choices = sh.map(function (x) { return x.t; }); q.ans = sh.map(function (x) { return !!x.ok; }).indexOf(true);
    q.text = o.text || 'Order ' + list.map(fs).join(', ') + ' from ' + (up ? 'least to greatest.' : 'greatest to least.'); q.say = say(q.text);
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return i === q.ans ? null : sh[i].tag; };
    q.tip = function (tag) { return tip(tag, {}); };
    var L = list.reduce(function (acc, f) { return lcm(acc, f[1]); }, 1);
    q.explain = { steps: (L <= 24 ? ['Rename all three in ' + ords(L) + ': ' + list.map(function (f) { return fs(f) + ' = ' + fs([f[0] * L / f[1], L]); }).join(', ') + '.'] : ['Compare each one with 1/2 and 1.']).concat(['From ' + (up ? 'least to greatest' : 'greatest to least') + ': ' + str(right) + '.']) };
    return q;
  }

  /* ---------- whiteboard ink (600 × 340 board) ---------- */
  var SH = 'fill:#6C9BC6', PAPER = 'fill:#fff';
  function T(x, y, txt, cls, anchor) { return { t: 'text', x: x, y: y, 'text-anchor': anchor || 'middle', cls: cls == null ? '' : cls, txt: String(txt) }; }
  // a written fraction, one number over the other; size: 'small' (22 px) or '' (30 px)
  function F(x, y, n, d, cls) {
    // the bar sits clear of both numbers: the bottom number's top is about 0.7 em below its baseline
    var small = /small|tick/.test(cls || ''), w = Math.max(String(n).length, String(d).length) * (small ? 8 : 10) + 8, gap = small ? 28 : 37;
    return [T(x, y, n, cls), { t: 'line', x1: x - w, y1: y + 8, x2: x + w, y2: y + 8, cls: 'axis' + (/good/.test(cls || '') ? ' ring' : '') }, T(x, y + gap, d, cls)];
  }
  // a strip: d parts (heavy), each cut into k (red dashes), the first n parts shaded
  function strip(x, y, w, h, d, n, k) {
    k = k || 1; var out = [], N = d * k, j;
    for (j = 0; j < N; j++) out.push({ t: 'rect', x: x + j * w / N, y: y, width: w / N, height: h, style: (j < n * k ? SH : PAPER) + ';stroke:#22313F;stroke-width:' + (k > 1 && j % k ? 1.5 : 3.5) });
    return out;
  }
  // only the new cuts, for a step that splits an already-drawn strip
  function cuts(x, y, w, h, d, k) { var out = []; for (var j = 1; j < d * k; j++) if (j % k) out.push({ t: 'line', x1: x + j * w / (d * k), y1: y, x2: x + j * w / (d * k), y2: y + h, cls: 'hop back', style: 'stroke-dasharray:6 4' }); return out; }
  // a number line from x to x + w (0 to max), cut into d spaces per whole; o: { labels: true, from: 0 }
  function nline(x, y, w, d, max, o) {
    o = o || {}; max = max || 1; var out = [{ t: 'line', x1: x - 14, y1: y, x2: x + w + 14, y2: y, cls: 'axis' }], N = d * max;
    for (var j = 0; j <= N; j++) { var whole = j % d === 0, X = x + j * w / N; out.push({ t: 'line', x1: X, y1: y - (whole ? 14 : 9), x2: X, y2: y + (whole ? 14 : 9), cls: 'axis' }); if (whole && o.labels !== false) out.push(T(X, y + 38, j / d, 'tick')); }
    return out;
  }
  function dot(x, y, good) { return { t: 'circle', cx: x, cy: y, r: 8, cls: 'dotmark' + (good ? ' good' : '') }; }
  function hops(x, y, w, N, k) { var out = []; for (var j = 0; j < k; j++) { var a = x + j * w / N, b = x + (j + 1) * w / N, h = Math.min(26, (b - a) * 0.5); out.push({ t: 'path', d: 'M' + a + ' ' + (y - 3) + ' Q' + (a + b) / 2 + ' ' + (y - 3 - 2 * h) + ' ' + b + ' ' + (y - 3), cls: 'hop' }); } return out; }
  function ring(x, y, w, h) { return { t: 'rect', x: x, y: y, width: w, height: h, rx: 14, cls: 'ring' }; }
  function cross(x1, y1, x2, y2) { return { t: 'line', x1: x1, y1: y1, x2: x2, y2: y2, cls: 'cross' }; }
  function flat(a) { return [].concat.apply([], a); }
  // keep every shape on the board (skills call it as boardAudit)
  function boardAudit(B) {
    var bad = '';
    B.steps.forEach(function (s) { s.ink.forEach(function (sh) { var xs = [sh.x, sh.x1, sh.x2, sh.cx].filter(function (v) { return v != null; }), ys = [sh.y, sh.y1, sh.y2, sh.cy].filter(function (v) { return v != null; }); if (sh.width != null) xs.push(sh.x + sh.width); if (sh.height != null) ys.push(sh.y + sh.height); if (xs.some(function (v) { return v < -1 || v > 601 || isNaN(v); }) || ys.some(function (v) { return v < -1 || v > 341 || isNaN(v); })) bad = 'shape off the board'; }); });
    return bad;
  }

  /* ---------- shared whiteboards ---------- */
  // splitting: n/d, each part split into m, drawn above the symbols with ×m on the top and the bottom.
  // fade: 'full' (we split it), 'choose' (we choose the split from the target), 'symbols' (symbols first, the strip checks)
  function splitBoard(n, d, m, fade) {
    var D = d * m, N = n * m, X = 70, W = 460, steps = [];
    if (fade === 'symbols') {
      steps.push({ say: 'Let’s rename ' + fs([n, d]) + ' in ' + ords(D) + ' with numbers first.', ink: flat([F(170, 70, n, d, ''), [T(230, 92, '=')], F(290, 70, '?', D, '')]) });
      steps.push({ say: d + ' times ' + m + ' is ' + D + ', so every part is split into ' + m + '. Multiply the top by ' + m + ' too.', ink: [T(335, 64, '× ' + m, 'small red', 'start'), T(335, 108, '× ' + m, 'small red', 'start'), { t: 'rect', x: 268, y: 40, width: 44, height: 36, style: 'fill:#FDFDFB;stroke:none' }, T(290, 70, N, 'good')] });
      steps.push({ say: 'Check with a strip: ' + n + ' of ' + d + ' parts, each split into ' + m + '.', ink: strip(X, 170, W, 44, d, n, 1).concat(cuts(X, 170, W, 44, d, m)) });
      steps.push({ say: 'Count: ' + N + ' of ' + D + ' pieces are shaded. The shaded part did not change, so ' + fs([n, d]) + ' = ' + fs([N, D]) + '.', ink: [T(300, 272, fs([n, d]) + ' = ' + fs([N, D]), 'big good'), ring(180, 222, 240, 76)] });  // (tall enough for stacked fractions)
      return steps;
    }
    steps.push({ say: fade === 'choose' ? 'We want ' + ords(D) + ' equal to ' + fs([n, d]) + '. Here is ' + fs([n, d]) + '.' : 'Here is ' + fs([n, d]) + ': ' + n + ' of ' + d + ' equal parts shaded.', ink: strip(X, 40, W, 50, d, n, 1).concat(F(560, 46, n, d, '')) });
    steps.push({ say: fade === 'choose' ? D + ' pieces in all means ' + D + ' ÷ ' + d + ' = ' + m + ' pieces in each part. Split each part into ' + m + '.' : 'Split each part into ' + m + ' equal pieces.', ink: cuts(X, 40, W, 50, d, m) });
    steps.push({ say: 'Now there are ' + D + ' pieces in all: ' + d + ' × ' + m + '. And ' + N + ' are shaded: ' + n + ' × ' + m + '.', ink: flat([F(150, 170, n, d, ''), [T(200, 192, '='), T(258, 162, n + '×' + m, 'small red'), { t: 'line', x1: 228, y1: 177, x2: 288, y2: 177, cls: 'axis' }, T(258, 205, d + '×' + m, 'small red'), T(320, 192, '=')], F(380, 170, N, D, 'good')]) });
    steps.push({ say: 'The shaded part is the same size, so ' + fs([n, d]) + ' = ' + fs([N, D]) + '. Splitting multiplies the top and the bottom by the same number.', ink: [ring(110, 140, 320, 84), T(300, 290, '× ' + m + ' on the top and the bottom', 'lab good')] });
    return steps;
  }
  // the classic mistake: adding the same number to both; two number lines show different points
  function addMistakeBoard(n, d, k) {
    var A = [n + k, d + k], X = 60, W = 480;
    return [
      { say: 'Sam says ' + fs([n, d]) + ' = ' + fs(A) + ', because he added ' + k + ' to the top and the bottom. Let’s check.', ink: [T(300, 54, fs([n, d]) + ' = ' + fs(A) + ' ?', 'big')] },
      { say: 'Put ' + fs([n, d]) + ' on a number line cut into ' + ords(d) + '.', ink: nline(X, 140, W, d, 1, { labels: false }).concat([dot(X + W * n / d, 140)], F(X + W * n / d, 98, n, d, 'small')) },
      { say: 'Put ' + fs(A) + ' on a line of the same length, cut into ' + ords(A[1]) + '.', ink: nline(X, 240, W, A[1], 1).concat([dot(X + W * A[0] / A[1], 240, true)], F(X + W * A[0] / A[1], 198, A[0], A[1], 'small')) },
      { say: 'They are different points, so they are not equal. Adding changes the amount; multiplying both by the same number keeps it: ' + fs([n, d]) + ' = ' + fs([n * 2, d * 2]) + '.', ink: [cross(X + W * n / d, 154, X + W * A[0] / A[1], 178) /* stops above the second point's fraction */, T(300, 324, fs([n, d]) + ' = ' + fs([n * 2, d * 2]) + ' ✓', 'lab good')] }
    ];
  }
  // comparing: two strategies side by side, then which is easier for this pair
  function cmpBoard(a, b) {
    var w = cmpWhy(a, b), r = rel(a, b), L = lcm(a[1], b[1]), A = [a[0] * L / a[1], L], B = [b[0] * L / b[1], L], hA = val(a) - 0.5, hB = val(b) - 0.5, steps = [];
    steps.push({ say: 'Let’s compare ' + fs(a) + ' and ' + fs(b) + ' two ways.', ink: flat([F(240, 46, a[0], a[1], ''), [T(300, 68, '?', 'big')], F(360, 46, b[0], b[1], ''), [{ t: 'line', x1: 300, y1: 112, x2: 300, y2: 318, cls: 'axis' }, T(150, 130, 'Same bottom number', 'lab'), T(450, 130, 'Compare with 1/2', 'lab')]]) });
    steps.push({ say: 'Way 1: rename both in ' + ords(L) + '. ' + fs(a) + ' = ' + fs(A) + ' and ' + fs(b) + ' = ' + fs(B) + '.', ink: [T(150, 172, fs(a) + ' = ' + fs(A), 'small'), T(150, 212, fs(b) + ' = ' + fs(B), 'small'), T(150, 268, fs(A) + ' ' + r + ' ' + fs(B), 'good')] });
    var halfOK = hA * hB < 0;
    steps.push({ say: 'Way 2: compare each with 1/2. ' + (halfOK ? fs(a) + ' is ' + (hA < 0 ? 'less' : 'more') + ' than 1/2, ' + fs(b) + ' is ' + (hB < 0 ? 'less' : 'more') + '.' : 'Both are on the same side of 1/2, so 1/2 does not settle it.'), ink: [T(450, 172, fs(a) + (hA < 0 ? ' < 1/2' : hA > 0 ? ' > 1/2' : ' = 1/2'), 'small'), T(450, 212, fs(b) + (hB < 0 ? ' < 1/2' : hB > 0 ? ' > 1/2' : ' = 1/2'), 'small'), T(450, 268, halfOK ? fs(a) + ' ' + r + ' ' + fs(b) : 'no help here', halfOK ? 'good' : 'small red')] });
    steps.push({ say: (halfOK ? 'Both ways give ' + fs(a) + ' ' + r + ' ' + fs(b) + '. For this pair, 1/2 is quicker: no renaming.' : 'So rename: ' + fs(a) + ' ' + r + ' ' + fs(b) + '. For this pair the same bottom number is the way to go.'), ink: [ring(halfOK ? 330 : 30, 226, 240, 66)] }); // tall enough for a stacked fraction
    return steps;
  }

  window.G23G4F = { ri: ri, shuffle: shuffle, pickOne: pickOne, gcd: gcd, lcm: lcm, fs: fs, val: val, same: same, simp: simp, pick: pick, fr: fr, ords: ords, say: say,
    html: html, reveal: reveal, FS: FS, FR: FR, lines: lines, strips: strips, tip: tip, tagFor: tagFor, SYM: SYM, symAns: symAns, rel: rel, cmpWhy: cmpWhy, cmpQ: cmpQ, missQ: missQ, orderQ: orderQ,
    T: T, F: F, strip: strip, cuts: cuts, nline: nline, dot: dot, hops: hops, ring: ring, cross: cross, flat: flat, boardAudit: boardAudit, splitBoard: splitBoard, addMistakeBoard: addMistakeBoard, cmpBoard: cmpBoard };
})();
