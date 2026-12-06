/* Shared kit for the fr-equiv Practice to 100 skills (g23/practice/fr-equiv/*.js): equivalent fractions and whole
   numbers as fractions (Grade 3, 3.NF.3a-c). Exposed as window.G23FrEquiv. It holds the question makers of every family
   (same, strips, line, missing, ones, wholes, mistake, twoways, stories) so each skill file and the mixed review make the
   same questions, plus the pictures (stacked fraction strips with the lesson's red guide line and lined-up number lines
   from the C2 fraction component, G23Fig.fraction and G23Fig.fline; HTML built only when shown or guarded, so the
   checker runs without a DOM), the fr-equiv lesson's misconception tags (add-same, part-size, bigger-numbers,
   whole-not-one, n-over-n, count-ticks; slip for a near miss), kind tips to the child, short worked steps and the
   whiteboard sketches (a strip, a second strip of the same length cut finer or joined, the red line, the parts counted;
   two number lines lined up with the point dropped from one to the other; wholes cut into equal parts).
   Grade 3 scope: denominators 2, 3, 4, 6 and 8 (and 1 for whole numbers), worked with the models: cutting every part
   into equal smaller parts, or joining equal parts. No multiplying rule as a procedure.
   Levels follow PRACTICE-BRIEF.md: level 1 (score 0-39) shows the model, level 2 (40-69) puts it behind a reveal
   button, level 3 (70-89) is symbols only (a picture stays only when it is the question itself), level 4 (90-100,
   gold) uses contexts and harder forms. After a miss, explain.fig brings the model back.
   fam[x].make(lv, R, want) -> question; fam[x].board(q, R) -> worked example on different numbers of the same kind;
   fam[x].audit(q) -> '' or what is wrong (answers are re-derived by counting parts). Our own wording: no IXL text. */
// stacked fractions: g23/practice.js draws 3/4 stacked in every question of this module (choices stay plain text)
if (window.G23Practice) { G23Practice.autoFracMods = G23Practice.autoFracMods || {}; G23Practice.autoFracMods['fr-equiv'] = true; }
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function modelFor(lv) { return lv === 1 ? 'shown' : lv === 2 ? 'reveal' : 'none'; }
  function fresh(gen, R, recent) { for (var g = 0; g < 160; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  var NAMES = ['Noura', 'Omar', 'Ji-woo', 'Mateo', 'Aisha', 'Sofia', 'Yousef', 'Priya', 'Kwame', 'Lina', 'Hiro', 'Fatima', 'Leo', 'Amara', 'Ravi', 'Zainab', 'Chen', 'Maya', 'Arjun', 'Hessa', 'Faisal', 'Reem'];
  function twoNames(R) { var a = pick(NAMES, R), b; do { b = pick(NAMES, R); } while (b === a || b[0] === a[0]); return [a, b]; }
  var DEN = [2, 3, 4, 6, 8], OK_DEN = [1, 2, 3, 4, 6, 8];
  var ORD = { 1: ['whole', 'wholes'], 2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['fourth', 'fourths'], 6: ['sixth', 'sixths'], 8: ['eighth', 'eighths'] };
  function unit(d) { return ORD[d][0]; }
  function units(d) { return ORD[d][1]; }
  function nw(n, d) { return n + ' ' + (n === 1 ? unit(d) : units(d)); }
  function cap1(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function fs(n, d) { return n + '/' + d; }
  function fa(f) { return f[0] + '/' + f[1]; }
  function same(a, b) { return a[0] * b[1] === b[0] * a[1]; }
  function gcd(x, y) { return y ? gcd(y, x % y) : x; }
  function simp(f) { var g = gcd(f[0], f[1]); return [f[0] / g, f[1] / g]; }
  // the audit's own answer: count parts of size 1/D until they fill n/d (never n * D / d)
  function countTo(n, d, D) { for (var x = 0; x <= 4 * D; x++) if (x * d === n * D) return x; return -1; }
  // spoken text: fractions in words ("2/3" -> "2 thirds"), a missing number as "how many sixths" or "what number"
  function sp(t) {
    return String(t).replace(/\?\/(\d+)/g, function (m, d) { return 'how many ' + units(+d); })
      .replace(/(\d+)\/\?/g, function (m, n) { return n + ' over what number'; })
      .replace(/(\d+)\/(\d+)/g, function (m, n, d) { return ORD[+d] && +d !== 1 ? nw(+n, +d) : n + ' over ' + d; })
      .replace(/ = /g, ' equals ').replace(/ ≠ /g, ' is not equal to ').replace(/(^|\s)\?(?=[\s.,]|$)/g, '$1what number');
  }
  function fr(n, d) { return '<span class="fr-frac"><b>' + n + '</b><i>' + d + '</i></span>'; }
  var TO = ['t', 'o'];
  var TAGS = ['add-same', 'part-size', 'bigger-numbers', 'whole-not-one', 'n-over-n', 'count-ticks', 'slip'];

  /* every pair of equal fractions (proper, denominators 2, 3, 4, 6, 8): 'up' cuts every part, 'down' joins parts,
     'cross' goes through 1/2 (2/4 = 3/6) */
  var FRACS = [], PAIRS = [];
  DEN.forEach(function (d) { for (var n = 1; n < d; n++) FRACS.push([n, d]); });
  FRACS.forEach(function (a) { FRACS.forEach(function (b) { if (a[1] !== b[1] && same(a, b)) PAIRS.push({ a: a, b: b, type: b[1] % a[1] === 0 ? 'up' : a[1] % b[1] === 0 ? 'down' : 'cross' }); }); });
  function pairsFor(lv, types) { return PAIRS.filter(function (p) { return types ? types.indexOf(p.type) >= 0 : lv >= 3 || p.type !== 'cross'; }); }
  function pairKey(p) { return fa(p.a) + '~' + fa(p.b); }

  /* ---------- tips: short, kind, to the child ---------- */
  function tipText(tag, c) {
    c = c || {};
    if (c.tips && c.tips[tag]) return c.tips[tag];
    var a = c.a, b = c.b;
    if (tag === 'add-same') return 'Adding or taking away the same number on the top and the bottom changes the amount. ' + (a && b && b[1] < a[1] ? 'Join equal parts instead.' : 'Cut every part into equal parts instead.');
    if (tag === 'part-size') return a && b && a[1] !== b[1] ? cap1(units(a[1])) + ' and ' + units(b[1]) + ' are different sizes. Count how many ' + units(b[1]) + ' fill the same length.' : 'Look at the size of the parts, not only how many there are.';
    if (tag === 'bigger-numbers') return 'Bigger numbers can mean smaller parts. Check the lengths on the strips: they match.';
    if (tag === 'whole-not-one') return 'When every part is there, it is 1 whole.' + (c.d ? ' ' + fs(c.d, c.d) + ' = 1.' : '');
    if (tag === 'n-over-n') return c.w ? fs(c.w, c.w) + ' is 1 whole cut into ' + c.w + ' parts. ' + fs(c.w, 1) + ' is ' + c.w + ' wholes.' : 'A number over itself is 1 whole. A number over 1 is that many wholes.';
    if (tag === 'count-ticks') return 'Count the spaces from 0, not the marks.' + (c.D ? ' Each space is 1 ' + unit(c.D) + '.' : '');
    if (tag === 'slip') return 'Nearly there. Count the parts again, one at a time.';
    return '';
  }
  function tipFn(q, c) { q.tip = function (tag) { return tipText(tag, c); }; }

  /* ---------- pictures (HTML; built when shown, guarded for the checker) ---------- */
  function narrow() { return typeof window !== 'undefined' && window.innerWidth < 520; }
  function FR(o) { return typeof window !== 'undefined' && window.G23Fig && G23Fig.fraction ? G23Fig.fraction(o) : ''; }
  function FL(o) { return typeof window !== 'undefined' && window.G23Fig && G23Fig.fline ? G23Fig.fline(o) : ''; }
  function S(x) { return typeof x === 'function' ? x() : x || ''; }
  function tight(h, pad) { return h.replace(/<div class="(frx-fig|fl-fig)/, '<div style="padding:' + (pad == null ? 6 : pad) + 'px;gap:3px" class="$1'); }
  function bare(h) { return h.replace(/<div class="fl-fig"/, '<div style="border:0;padding:0;background:none;gap:0;width:100%" class="fl-fig"'); }
  // stacked strips: rows [shaded, parts], the first one fixed (the red guide line marks where its shading ends)
  function stripsH(rows, o) { o = o || {}; return function () { return tight(FR({ stack: rows.map(function (r, i) { return { parts: r[1], shaded: r[0], lock: i === 0 }; }), guide: o.guide !== false, partLabels: o.labels !== false, width: o.width || 480 }), o.pad); }; }
  // number lines lined up (the same length, 0 to 1): each { d, pt: [num, den] | null, lab }
  function linesH(list, o) {
    o = o || {};
    return function () {
      var w = o.width || 760, h = list.map(function (L) { return bare(FL({ max: 1, parts: L.d, points: L.pt ? [{ num: L.pt[0], den: L.pt[1], label: L.lab || '' }] : [], labels: L.labels || 'wholes', width: w })); }).join('');
      return '<div class="fl-fig" style="padding:6px 8px;gap:0;width:100%;box-sizing:border-box">' + h + '</div>';
    };
  }
  // shapes side by side (wholes): count circles, each cut into d parts, all shaded
  function circlesH(count, d, o) {
    o = o || {};
    return function () {
      var w = o.w || (count > 3 ? (narrow() ? 64 : 84) : (narrow() ? 80 : 104)), one = FR({ shape: 'circle', parts: d, shaded: d, width: w });
      var h = ''; for (var i = 0; i < count; i++) h += '<div style="width:' + w + 'px">' + one + '</div>';
      return '<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;align-items:center">' + h + '</div>' + (o.cap ? '<p style="margin:4px 0 0;font-weight:800;font-size:17px;color:var(--nav)">' + o.cap + '</p>' : '');
    };
  }
  function box(h) { var d = document.createElement('div'); d.className = 'fre-fig'; d.style.cssText = 'width:100%;max-width:560px;margin:0 auto;text-align:center'; d.innerHTML = h; return d; }
  function html(h) { return { node: function () { return box(S(h)); } }; }
  function reveal(main, model, label) {
    return { node: function () {
      var d = box(''), top = document.createElement('div'), b = document.createElement('button');
      top.innerHTML = S(main); b.type = 'button'; b.className = 'g23-toolbtn'; b.style.marginTop = '6px'; b.textContent = '👀 ' + label;
      b.onclick = function () { b.remove(); var m = document.createElement('div'); m.style.marginTop = '4px'; m.innerHTML = S(model); d.appendChild(m); };
      d.appendChild(top); d.appendChild(b); return d;
    } };
  }
  // q.model: 'shown' (level 1), 'reveal' (level 2), 'none' (levels 3 and 4); main is a picture that IS the question
  function setFig(q, main, model, label, after) {
    q.fig = q.model === 'shown' && model ? html(function () { return S(main) + (main ? '<div style="height:4px"></div>' : '') + S(model); }) : q.model === 'reveal' && model ? reveal(main, model, label) : main ? html(main) : null;
    q.explain.fig = html(after || model || main);
  }
  // a picture inside a choice button
  function chipH(inner, letter, wide) {
    return function () { return '<div style="width:min(' + (wide ? 300 : 270) + 'px,74vw);margin:0 auto;display:flex;align-items:center;gap:6px">' + (letter ? '<b style="font:900 22px Nunito,system-ui;color:var(--nav)">' + letter + '</b>' : '') + '<div style="flex:1;min-width:0">' + S(inner) + '</div></div>'; };
  }

  /* ---------- question plumbing ---------- */
  function base(fam, form, lv, key) { return { fam: fam, form: form, kind: fam + '-' + form, lv: lv, model: modelFor(lv), key: key, tools: [] }; }
  // opts: { t (text, also the aria label), h (picture HTML or a function), ok, tag, f (the fraction it stands for), lab (a letter picture: t is set to 'Line A' ...) }
  function choiceQ(q, opts, R, keep) {
    if (!keep) opts = shuffle(opts, R);
    var L = 'ABCD';
    opts.forEach(function (o, i) { if (o.lab) { o.letter = L[i]; o.t = o.lab + ' ' + L[i]; } });
    q.input = 'choice'; q.opts = opts; q.choices = opts.map(function (o) { return o.t; }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true);
    if (opts.some(function (o) { return o.h; })) q.choicesHtml = opts.map(function (o) { var h = typeof o.h === 'function' ? o.h(o.letter) : o.h; return typeof h === 'function' ? h() : h || o.t; });
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
    q.key += '-' + opts.map(function (o) { return o.id || o.t; }).join('|');
    return q;
  }
  function dialQ(q, ans, det) { q.ans = ans; q.places = TO; q.check = function (v) { return v === ans; }; q.detect = function (v) { return v === ans ? null : det(v); }; return q; }
  // the misconception reading of a missing number: x = the answer; addSame = what adding the same number gives; kept = the number left unchanged
  function detMiss(x, addSame, kept, extra) {
    return function (v) {
      if (extra) { var t = extra(v); if (t) return t; }
      if (v === addSame && addSame !== x) return 'add-same';
      if (v === kept && kept !== x) return 'part-size';
      return 'slip';
    };
  }

  /* ---------- worked steps (3 short lines: the miss screen must fit a phone) ---------- */
  function rep(k, n) { var a = []; for (var i = 0; i < n; i++) a.push(k); return a.join(' + '); }
  function pairSteps(a, b) {
    var n = a[0], d = a[1], N = b[0], D = b[1];
    if (D % d === 0) { var k = D / d; return ['Cut each ' + unit(d) + ' into ' + k + ' equal parts: ' + units(D) + '.', nw(n, d) + (n === 1 ? ' holds ' : ' hold ') + (n === 1 ? '' : rep(k, n) + ' = ') + nw(N, D) + '.', 'So ' + fs(n, d) + ' = ' + fs(N, D) + '.']; }
    if (d % D === 0) { var j = d / D; return ['Join every ' + j + ' ' + units(d) + ' into 1 ' + unit(D) + '.', nw(n, d) + ' make ' + nw(N, D) + '.', 'So ' + fs(n, d) + ' = ' + fs(N, D) + '.']; }
    var s = simp(a); return ['Both reach the same line on the strips.', 'Both are the same as ' + fa(s) + '.', 'So ' + fs(n, d) + ' = ' + fs(N, D) + '.'];
  }

  /* ---------- whiteboard: 600 x 340 ---------- */
  var SH = 'fill:#6C9BC6', PAPER = 'fill:#fff';
  function T(x, y, s, cls, anchor) { return { t: 'text', x: Math.round(x), y: Math.round(y), 'text-anchor': anchor || 'middle', cls: cls || 'lab', txt: String(s) }; }
  function Ln(x1, y1, x2, y2, cls, style) { var o = { t: 'line', x1: Math.round(x1), y1: Math.round(y1), x2: Math.round(x2), y2: Math.round(y2), cls: cls || 'axis' }; if (style) o.style = style; return o; }
  // a written fraction, one number over the other
  function F(x, y, n, d, cls) { var small = /small/.test(cls || ''), w = Math.max(String(n).length, String(d).length) * (small ? 8 : 10) + 8, gap = small ? 28 : 37; return [T(x, y, n, cls || ''), Ln(x - w, y + 8, x + w, y + 8, 'axis'), T(x, y + gap, d, cls || '')]; } // the bar clear of both numbers
  // a strip of d equal parts, the first n shaded
  function strip(x, y, w, h, d, n) { var out = []; for (var j = 0; j < d; j++) out.push({ t: 'rect', x: Math.round(x + j * w / d), y: y, width: Math.round(w / d), height: h, style: (j < n ? SH : PAPER) + ';stroke:#22313F;stroke-width:3' }); return out; }
  function guide(x, y1, y2) { return Ln(x, y1, x, y2, 'hop back', 'stroke-dasharray:8 6'); }
  function nline(x, y, w, d) { var out = [Ln(x - 12, y, x + w + 12, y, 'axis')]; for (var j = 0; j <= d; j++) { var X = x + j * w / d, wh = j === 0 || j === d; out.push(Ln(X, y - (wh ? 14 : 9), X, y + (wh ? 14 : 9), 'axis')); } out.push(T(x, y + 36, '0', 'tick'), T(x + w, y + 36, '1', 'tick')); return out; }
  function dot(x, y, good) { return { t: 'circle', cx: Math.round(x), cy: Math.round(y), r: 8, cls: 'dotmark' + (good ? ' good' : '') }; }
  function hops(x, y, w, d, k) { var out = []; for (var j = 0; j < k; j++) { var a = x + j * w / d, b = x + (j + 1) * w / d, h = Math.min(22, (b - a) * 0.45); out.push({ t: 'path', d: 'M' + Math.round(a) + ' ' + (y - 3) + ' Q' + Math.round((a + b) / 2) + ' ' + Math.round(y - 3 - 2 * h) + ' ' + Math.round(b) + ' ' + (y - 3), cls: 'hop' }); } return out; }
  function finRing() { return { t: 'rect', x: 60, y: 286, width: 480, height: 50, rx: 14, cls: 'ring' }; }
  // a fraction in the answer is drawn stacked (about 1.5 lines tall), so it is written at 28 px to stay inside the ring
  function fin(s) { var fr = /\d\/\d/.test(s); return T(300, fr ? 318 : 323, s, !fr && s.length <= 20 ? 'big good' : 'lab good'); }
  function cross(x1, y1, x2, y2) { return Ln(x1, y1, x2, y2, 'cross'); }
  function flat(a) { return [].concat.apply([], a); }
  function counting(N) { var a = []; for (var i = 1; i <= N; i++) a.push(i); return a.join(', '); }
  function boardAudit(B) {
    if (!B || !B.steps || B.steps.length < 3 || B.steps.length > 6) return (B && B.steps ? B.steps.length : 0) + ' steps';
    var size = { big: 46, lab: 28, small: 22, tick: 20 };
    for (var s = 0; s < B.steps.length; s++) {
      if (/—/.test(B.steps[s].say)) return 'em dash in the whiteboard';
      for (var k = 0; k < B.steps[s].ink.length; k++) {
        var sh = B.steps[s].ink[k], bad = false;
        if (sh.t === 'rect') bad = sh.x < 0 || sh.y < 0 || sh.x + sh.width > 600 || sh.y + sh.height > 340;
        else if (sh.t === 'line') bad = [sh.x1, sh.x2].some(function (x) { return x < 0 || x > 600 || isNaN(x); }) || [sh.y1, sh.y2].some(function (y) { return y < 0 || y > 340 || isNaN(y); });
        else if (sh.t === 'circle') bad = sh.cx - sh.r < 0 || sh.cx + sh.r > 600 || sh.cy - sh.r < 0 || sh.cy + sh.r > 340;
        else if (sh.t === 'path') { var nums = (sh.d.match(/-?\d+(\.\d+)?/g) || []).map(Number); bad = nums.some(function (v, i) { return isNaN(v) || v < 0 || v > (i % 2 ? 340 : 600); }); }
        else if (sh.t === 'text') { var fz = size[(sh.cls || 'lab').split(' ')[0]] || 30, w = String(sh.txt).length * fz * 0.5, x0 = sh['text-anchor'] === 'start' ? sh.x : sh.x - w / 2; bad = x0 < 0 || x0 + w > 600 || sh.y - fz * 0.75 < 0 || sh.y > 340; }
        if (bad) return 'shape outside the board: ' + JSON.stringify(sh);
      }
    }
    return '';
  }
  function tidy(B) { B.steps.forEach(function (st) { st.say = st.say.replace(/(^|[.!?] )([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); st.ink = st.ink.filter(Boolean); }); return B; }
  // a pair for the board: same type as the question's where possible, never the same fractions
  function boardPair(q, R, types) {
    var own = q && q.a && q.b ? fa(q.a) + '~' + fa(q.b) : '', back = q && q.a && q.b ? fa(q.b) + '~' + fa(q.a) : '';
    var t = types || (q && q.ptype ? [q.ptype] : ['up']);
    var list = PAIRS.filter(function (p) { var k = pairKey(p); return t.indexOf(p.type) >= 0 && k !== own && k !== back && !(q && q.a && (fa(p.a) === fa(q.a) || fa(p.b) === fa(q.b))); });
    if (!list.length) list = PAIRS.filter(function (p) { return pairKey(p) !== own && pairKey(p) !== back; });
    return pick(list, R);
  }
  // strips: a on top, a strip of the same length cut into b's parts, the red line, then the parts counted;
  // fake: an incorrect name to cross out ([num, den] in b's parts)
  function stripBoard(a, b, o) {
    o = o || {};
    var n = a[0], d = a[1], N = b[0], D = b[1], X = 70, W = 400, gx = X + W * n / d, steps = [];
    steps.push({ say: o.open || 'Let’s find ' + units(D) + ' that make the same amount as ' + fs(n, d) + '. Here is ' + fs(n, d) + '.', ink: flat([[T(300, 34, o.title || fs(n, d) + ' = ?/' + D, 'lab')], strip(X, 64, W, 46, d, n), F(530, 76, n, d, 'small')]) });
    steps.push({ say: 'Draw a strip the same length, cut into ' + units(D) + '. The red line shows where ' + fs(n, d) + ' ends.', ink: strip(X, 150, W, 46, D, 0).concat([guide(gx, 54, 206)]) });
    if (o.fake) {
      var f = o.fake;
      steps.push({ say: o.fakeSay || fs(f[0], f[1]) + ' does not stop at the red line, so it is a different amount.', ink: strip(X, 150, W, 46, D, f[0]).concat([guide(gx, 54, 206), T(530, 182, fs(f[0], f[1]) + ' ✗', 'small red')]) });
    }
    steps.push({ say: 'Shade ' + units(D) + ' up to the red line: ' + counting(N) + '. That is ' + nw(N, D) + '.', ink: strip(X, 150, W, 46, D, N).concat([guide(gx, 54, 206), F(530, 162, N, D, 'small good')]) });
    steps.push({ say: o.end || 'The same length, so the same amount: ' + fs(n, d) + ' = ' + fs(N, D) + '.', ink: [finRing(), fin(fs(n, d) + ' = ' + fs(N, D))] });
    return steps;
  }
  // number lines lined up: a's point on the top line, dropped onto a line cut into b's parts, the spaces counted
  function lineBoard(a, b, o) {
    o = o || {};
    var n = a[0], d = a[1], N = b[0], D = b[1], X = 90, W = 420, px = X + W * n / d, steps = [];
    steps.push({ say: o.open || 'Let’s name ' + fs(n, d) + ' in ' + units(D) + ' on a number line. The top line is cut into ' + units(d) + '.', ink: flat([[T(300, 34, o.title || fs(n, d) + ' = ?/' + D, 'lab')], nline(X, 104, W, d), [dot(px, 104)], F(px, 58, n, d, 'small')]).filter(function (s) { return !(s.t === 'text' && s.txt === '0' && s.y > 130) && !(s.t === 'text' && s.txt === '1' && s.y > 130); }) });
    steps.push({ say: 'Draw a line the same length, cut into ' + units(D) + '.', ink: nline(X, 214, W, D) });
    steps.push({ say: 'The point stays in the same place. Drop it straight down.', ink: [guide(px, 116, 204), dot(px, 214, true)] });
    steps.push({ say: 'Count the spaces from 0, not the marks: ' + counting(N) + '. That is ' + nw(N, D) + '.', ink: hops(X, 214, W, D, N).concat(F(Math.min(px + 46, 560), 250, N, D, 'small good')) });
    steps.push({ say: o.end || 'One point, two names: ' + fs(n, d) + ' = ' + fs(N, D) + '.', ink: [finRing(), fin(fs(n, d) + ' = ' + fs(N, D))] });
    return steps;
  }
  // 1 whole: a whole strip, a strip cut into d parts, every part shaded
  function oneBoard(d) {
    var X = 90, W = 420;
    return [
      { say: 'How many ' + units(d) + ' make 1 whole? Here is 1 whole strip.', ink: flat([[T(300, 34, '1 = ?/' + d, 'lab')], strip(X, 64, W, 46, 1, 1), [T(560, 96, '1', 'lab')]]) },
      { say: 'Draw a strip the same length, cut into ' + units(d) + '.', ink: strip(X, 150, W, 46, d, 0) },
      { say: 'Shade every part: ' + counting(d) + '. All ' + d + ' of the ' + d + ' parts.', ink: strip(X, 150, W, 46, d, d).concat(F(560, 162, d, d, 'small good')) },
      { say: 'It matches the whole strip. ' + fs(d, d) + ' = 1, but ' + fs(d, 1) + ' would be ' + d + ' wholes.', ink: [T(300, 252, fs(d, 1) + ' = ' + d + ' wholes ✗', 'small red'), finRing(), fin(fs(d, d) + ' = 1')] }
    ];
  }
  // whole numbers: w bars side by side, each cut into d parts (d = 1: each bar is 1 whole part)
  function wholesBoard(w, d) {
    var gap = 14, W = 500, bw = (W - gap * (w - 1)) / w, X = 50, steps = [], bars = [], cutBars = [];
    for (var i = 0; i < w; i++) { bars = bars.concat(strip(X + i * (bw + gap), 80, bw, 60, 1, 1)); cutBars = cutBars.concat(strip(X + i * (bw + gap), 80, bw, 60, d, d)); }
    steps.push({ say: 'Let’s write ' + w + ' as a fraction. Here are ' + w + ' wholes.', ink: [T(300, 40, w + ' = ?/' + d, 'lab')].concat(bars) });
    if (d === 1) {
      steps.push({ say: 'Each whole is 1 part. Count the parts: ' + counting(w) + '.', ink: [T(300, 186, counting(w), 'lab')] });
      steps.push({ say: w + ' parts, and each part is a whole, so ' + w + ' = ' + fs(w, 1) + '. ' + fs(w, w) + ' would be just 1 whole.', ink: [T(300, 236, fs(w, w) + ' = 1 ✗', 'small red')] });
      steps.push({ say: 'So ' + w + ' = ' + fs(w, 1) + '.', ink: [finRing(), fin(w + ' = ' + fs(w, 1))] });
      return steps;
    }
    steps.push({ say: 'Cut each whole into ' + units(d) + '.', ink: cutBars });
    steps.push({ say: 'Count the ' + units(d) + ': ' + rep(d, w) + ' = ' + w * d + '.', ink: [T(300, 186, rep(d, w) + ' = ' + w * d, 'lab')] });
    steps.push({ say: 'So ' + w + ' = ' + fs(w * d, d) + '. Count the parts, not the wholes.', ink: [T(300, 236, 'not ' + fs(w, d) + ' ✗', 'small red'), finRing(), fin(w + ' = ' + fs(w * d, d))] });
    return steps;
  }

  /* ---------- level rules shared by every family ---------- */
  function modelAudit(q) {
    if (q.model !== modelFor(q.lv)) return 'model ' + q.model + ' at level ' + q.lv;
    if (q.lv <= 2 && !q.fig && !q.picChoices) return 'levels 1-2 need the model';
    if (q.lv >= 3 && q.fig && !q.figIsQuestion) return 'a model at level ' + q.lv;
    if (!q.explain || !q.explain.fig) return 'no model after a miss';
    return '';
  }
  function scopeAudit(q) {
    var all = (q.text + ' ' + (q.choices || []).join(' ')).match(/(\d+|\?)\/(\d+|\?)/g) || [];
    for (var i = 0; i < all.length; i++) { var d = all[i].split('/')[1]; if (d !== '?' && OK_DEN.indexOf(+d) < 0) return 'denominator ' + d + ' is past Grade 3: ' + all[i]; }
    if (/×|÷|multiply/i.test(q.text + (q.explain ? q.explain.steps.join(' ') : ''))) return 'a multiplying rule in a Grade 3 question';
    return '';
  }
  function goldAudit(q, plain) { if (q.lv < 4 && plain.indexOf(q.form) < 0) return 'gold form ' + q.form + ' before gold'; return ''; }
  function stepsAudit(q) { if (!q.explain || q.explain.steps.length > 3) return 'more than 3 worked steps'; if (q.explain.steps.some(function (s) { return s.length > 64; })) return 'a long worked step: ' + q.explain.steps.join(' | '); return ''; }

  /* ================= SAME: which shows the same amount? ================= */
  // the two other names in b's parts: adding the same number, keeping the top, or one part off
  function wrongNames(a, b) {
    var n = a[0], d = a[1], N = b[0], D = b[1], out = [], seen = [N];
    function add(x, tag) { if (x >= 1 && x <= D && seen.indexOf(x) < 0 && x * d !== n * D) { seen.push(x); out.push({ f: [x, D], tag: tag }); } }
    add(n + D - d, 'add-same'); add(n, 'part-size'); add(N + 1, 'slip'); add(N - 1, 'slip');
    return out.slice(0, 2);
  }
  var THINGS = ['date cake', 'flatbread', 'kabsa tray', 'pizza', 'chocolate bar', 'watermelon'];
  function sameMake(lv, R, want) {
    var form = want || (lv === 4 ? pick(['story', 'story', 'sym'], R) : lv === 1 ? 'pic' : 'sym');
    var p = pick(form === 'story' ? PAIRS : pairsFor(lv), R), a = p.a, b = p.b, n = a[0], d = a[1], N = b[0], D = b[1];
    var q = base('same', form, lv, 'same-' + form + '-' + pairKey(p)); q.a = a; q.b = b; q.ptype = p.type;
    q.explain = { steps: pairSteps(a, b) };
    tipFn(q, { a: a, b: b });
    if (form === 'story') {
      var nm = twoNames(R), th = pick(THINGS, R), bigB = N > n;
      q.text = nm[0] + ' ate ' + fs(n, d) + ' of a ' + th + '. ' + nm[1] + ' ate ' + fs(N, D) + ' of the same ' + th + '. Who ate more?';
      choiceQ(q, [{ t: 'They ate the same amount', ok: true }, { t: nm[1] + ' ate more', tag: bigB ? 'bigger-numbers' : 'part-size' }, { t: nm[0] + ' ate more', tag: bigB ? 'part-size' : 'bigger-numbers' }], R);
      q.tip = function (tag) { return tag === 'part-size' ? cap1(units(Math.min(d, D))) + ' are bigger parts, but there are fewer of them. The lengths match.' : tipText(tag, { a: a, b: b }); };
      setFig(q, null, null, '', stripsH([[n, d], [N, D]]));
    } else {
      var wr = wrongNames(a, b), opts = [{ f: b, ok: true }].concat(wr);
      if (form === 'pic') {
        q.text = 'Which strip shows the same amount as ' + fs(n, d) + '?';
        q.picChoices = true;
        choiceQ(q, opts.map(function (o) { return { t: fa(o.f), f: o.f, ok: o.ok, tag: o.tag, h: chipH(stripsH([[n, d], o.f], { labels: false, pad: 4 })) }; }), R);
        setFig(q, null, null, '', stripsH([[n, d], [N, D]]));
      } else {
        q.text = 'Which fraction is equal to ' + fs(n, d) + '?';
        choiceQ(q, opts.map(function (o) { return { t: fa(o.f), f: o.f, ok: o.ok, tag: o.tag, h: fr(o.f[0], o.f[1]) }; }), R);
        setFig(q, null, stripsH([[n, d], [0, D]]), 'Show the strips', stripsH([[n, d], [N, D]]));
      }
    }
    q.say = sp(q.text);
    return q;
  }
  function sameBoard(q, R) {
    var p = boardPair(q, R), wr = wrongNames(p.a, p.b), fk = wr.filter(function (w) { return w.tag === 'add-same'; })[0];
    var st = stripBoard(p.a, p.b, fk && q.form !== 'story' ? { fake: fk.f, fakeSay: 'Adding the same number gives ' + fa(fk.f) + '. It misses the red line, so it is a different amount.' } : {});
    return tidy({ title: 'Same length, same amount', steps: st });
  }
  function sameAudit(q) {
    if (q.form === 'story') { if (q.choices[q.ans] !== 'They ate the same amount' || !same(q.a, q.b)) return 'story answer'; }
    else {
      var right = q.opts[q.ans].f;
      if (countTo(q.a[0], q.a[1], right[1]) !== right[0]) return 'the right choice ' + fa(right) + ' is not ' + fa(q.a);
      for (var i = 0; i < q.opts.length; i++) if (i !== q.ans && same(q.opts[i].f, q.a)) return 'two equal choices';
      if (q.lv === 1 && q.form !== 'pic') return 'level 1 needs the strip pictures';
      if (q.form === 'pic' && q.lv !== 1) return 'picture choices after level 1';
    }
    if (q.lv < 3 && q.ptype === 'cross') return 'cross pair before level 3';
    return goldAudit(q, ['pic', 'sym']) || modelAudit(q);
  }

  /* ================= STRIPS: cut every part (or join parts) and count ================= */
  var STRIP_STORY = [
    function (n, d, D, nm) { return 'A kabsa tray is cut into ' + D + ' equal parts. ' + nm + '’s family eats ' + fs(n, d) + ' of the tray. How many ' + units(D) + ' is that?'; },
    function (n, d, D, nm) { return nm + ' eats ' + fs(n, d) + ' of a flatbread. The same flatbread is cut into ' + units(D) + '. How many ' + units(D) + ' did ' + nm + ' eat?'; },
    function (n, d, D, nm) { return 'At AISR, ' + nm + ' paints ' + fs(n, d) + ' of a fence. The fence has ' + D + ' equal boards. How many boards is that?'; }
  ];
  function stripsMake(lv, R, want) {
    var form = want || (lv === 4 ? 'story' : lv === 3 ? pick(['decide', 'sym'], R) : 'count');
    var p = pick(form === 'decide' ? pairsFor(lv, ['up']) : form === 'story' ? pairsFor(4, ['up', 'down']) : pairsFor(lv), R), a = p.a, b = p.b, n = a[0], d = a[1], N = b[0], D = b[1];
    var q = base('strips', form, lv, 'strips-' + form + '-' + pairKey(p)); q.a = a; q.b = b; q.ptype = p.type;
    q.explain = { steps: pairSteps(a, b) };
    tipFn(q, { a: a, b: b });
    if (form === 'decide') {
      var k = D / d;
      q.text = 'We want ' + units(D) + ' equal to ' + fs(n, d) + '. What should we do?';
      choiceQ(q, [{ t: 'Cut each ' + unit(d) + ' into ' + k + ' equal parts', ok: true }, { t: 'Add ' + (D - d) + ' more parts to the strip', tag: 'add-same' }, { t: 'Cut it into ' + D + ' parts and shade ' + n, tag: 'part-size' }], R);
      setFig(q, null, null, '', stripsH([[n, d], [N, D]]));
    } else {
      dialQ(q, N, detMiss(N, n + D - d, n));
      q.eq = [fr(n, d), '=', fr('?', D)];
      if (form === 'story') { var nm = pick(NAMES, R), si = ri(0, p.type === 'up' ? STRIP_STORY.length - 1 : STRIP_STORY.length - 2, R); q.text = STRIP_STORY[si](n, d, D, nm); q.kind = 'strips-story'; q.key += '-' + si; setFig(q, null, null, '', stripsH([[n, d], [N, D]])); }
      else {
        q.text = lv === 1 ? 'The top strip shows ' + fs(n, d) + '. How many ' + units(D) + ' reach the red line?' : 'How many ' + units(D) + ' make ' + fs(n, d) + '?';
        setFig(q, null, stripsH([[n, d], [0, D]]), 'Show the strips', stripsH([[n, d], [N, D]]));
      }
    }
    q.say = sp(q.text);
    return q;
  }
  function stripsBoard(q, R) {
    var p = boardPair(q, R, q.ptype === 'cross' ? ['up'] : null);
    var st = stripBoard(p.a, p.b, { open: p.type === 'down' ? 'Let’s join equal parts to name ' + fa(p.a) + ' in ' + units(p.b[1]) + '.' : 'Let’s cut every part to name ' + fa(p.a) + ' in ' + units(p.b[1]) + '.' });
    return tidy({ title: p.type === 'down' ? 'Join equal parts' : 'Cut every part', steps: st });
  }
  function stripsAudit(q) {
    if (q.form === 'decide') { if (q.ptype !== 'up' || q.choices[q.ans].indexOf('Cut each ' + unit(q.a[1])) !== 0 || q.b[1] !== q.a[1] * countTo(1, q.a[1], q.b[1])) return 'decide answer'; }
    else if (q.ans !== countTo(q.a[0], q.a[1], q.b[1])) return 'answer ' + q.ans + ' does not fill ' + fa(q.a);
    if (q.lv < 3 && q.ptype === 'cross') return 'cross pair before level 3';
    return goldAudit(q, ['count', 'decide', 'sym']) || (q.lv < 3 && q.form !== 'count' ? 'level ' + q.lv + ' form ' + q.form : '') || modelAudit(q);
  }

  /* ================= LINE: the same point, two names ================= */
  function lineMake(lv, R, want) {
    var form = want || (lv === 4 ? 'pick' : lv === 3 ? 'names' : 'name');
    var p = pick(form === 'names' ? pairsFor(lv, ['up', 'down']) : pairsFor(lv), R), a = p.a, b = p.b, n = a[0], d = a[1], N = b[0], D = b[1];
    var q = base('line', form, lv, 'line-' + form + '-' + pairKey(p)); q.a = a; q.b = b; q.ptype = p.type;
    tipFn(q, { a: a, b: b, D: D });
    var both = linesH([{ d: d, pt: a }, { d: D, pt: b }]);
    if (form === 'name') {
      dialQ(q, N, detMiss(N, n + D - d, n, function (v) { return v === N + 1 ? 'count-ticks' : null; }));
      q.eq = [fr(n, d), '=', fr('?', D)];
      q.text = lv === 1 ? 'The top point is at ' + fs(n, d) + '. Name the same point in ' + units(D) + '.' : 'The point is at ' + fs(n, d) + '. What is its name in ' + units(D) + '?';
      q.explain = { steps: ['Drop the point onto the line in ' + units(D) + '.', 'Count the spaces from 0: ' + nw(N, D) + '.', 'So ' + fs(n, d) + ' = ' + fs(N, D) + '.'] };
      setFig(q, linesH([{ d: d, pt: a }]), linesH([{ d: D, pt: b }]), 'Show the line in ' + units(D), both);
    } else if (form === 'names') {
      // one line cut into the smaller parts, the point on it; which two names fit?
      var fine = D > d ? b : a, crs = D > d ? a : b, F0 = fine[1], cn = crs[0], cd = crs[1], fn = fine[0];
      q.fine = fine; q.coarse = crs; q.figIsQuestion = true;
      var opts = [{ t: fa(crs) + ' and ' + fa(fine), ok: true, h: fr(cn, cd) + ' and ' + fr(fn, F0) }];
      function add(f1, f2, tag) { var t = fa(f1) + ' and ' + fa(f2); if (f1[0] >= 1 && f2[0] >= 1 && f1[0] <= f1[1] && f2[0] <= f2[1] && opts.every(function (o) { return o.t !== t; }) && !(same(f1, crs) && same(f2, fine))) opts.push({ t: t, tag: tag, h: fr(f1[0], f1[1]) + ' and ' + fr(f2[0], f2[1]) }); }
      add(crs, [fn + 1, F0], 'count-ticks'); add([cn, F0], fine, 'part-size'); add([fn - (F0 - cd), cd], fine, 'add-same');
      choiceQ(q, opts.slice(0, 3), R);
      q.text = 'Which two fractions name this point?';
      q.explain = { steps: ['Count the spaces from 0: ' + nw(fn, F0) + '.', 'Join every ' + F0 / cd + ' ' + units(F0) + ': ' + nw(cn, cd) + '.', 'So ' + fa(crs) + ' and ' + fa(fine) + ' name it.'] };
      setFig(q, linesH([{ d: F0, pt: fine }]), null, '', linesH([{ d: cd, pt: crs }, { d: F0, pt: fine }]));
    } else {
      // gold: which line (cut into b's parts) has its point at a?
      q.picChoices = false;
      var seen = [N], o2 = [{ x: N, ok: true }];
      [[n + D - d, 'add-same'], [n, 'part-size'], [N + 1, 'count-ticks'], [N - 1, 'slip']].forEach(function (c) { if (o2.length < 3 && c[0] >= 1 && c[0] <= D && seen.indexOf(c[0]) < 0 && c[0] * d !== n * D) { seen.push(c[0]); o2.push({ x: c[0], tag: c[1] }); } });
      choiceQ(q, o2.map(function (o) { return { id: 'p' + o.x, lab: 'Line', ok: o.ok, tag: o.tag, x: o.x, h: function (L) { return chipH(linesH([{ d: D, pt: [o.x, D], labels: 'ends' }], { width: 700 }), L, true); } }; }), R);
      q.text = 'Which line has its point at ' + fs(n, d) + '?';
      q.explain = { steps: ['Each line is cut into ' + units(D) + '.', fs(n, d) + ' is the same as ' + nw(N, D) + '.', 'Count ' + N + ' spaces from 0.'] };
      setFig(q, null, null, '', both);
    }
    q.say = sp(q.text);
    return q;
  }
  function lineBoardQ(q, R) {
    var p = boardPair(q, R, q.ptype === 'cross' ? ['up'] : null);
    return tidy({ title: 'One point, two names', steps: lineBoard(p.a, p.b) });
  }
  function lineAudit(q) {
    if (q.form === 'name') { if (q.ans !== countTo(q.a[0], q.a[1], q.b[1])) return 'line answer ' + q.ans; if (q.detect(q.ans + 1) !== 'count-ticks' && q.a[0] + q.b[1] - q.a[1] !== q.ans + 1) return 'counting marks not read'; }
    else if (q.form === 'names') { var t = q.choices[q.ans]; if (t !== fa(q.coarse) + ' and ' + fa(q.fine) || !same(q.coarse, q.fine)) return 'names answer ' + t; if (q.lv < 3) return 'names before level 3'; }
    else { var x = q.opts[q.ans].x; if (x !== countTo(q.a[0], q.a[1], q.b[1])) return 'pick answer'; q.opts.forEach(function (o, i) { if (i !== q.ans && o.x * q.a[1] === q.a[0] * q.b[1]) x = -1; }); if (x < 0) return 'two lines at the point'; }
    if (q.lv < 3 && q.ptype === 'cross') return 'cross pair before level 3';
    return goldAudit(q, ['name', 'names']) || modelAudit(q);
  }

  /* ================= MISSING: the missing top or bottom number ================= */
  var HALF = [[1, 2], [2, 4], [3, 6], [4, 8]];
  function missMake(lv, R, want) {
    var form = want || (lv === 4 ? pick(['chain', 'den', 'cross'], R) : lv === 3 ? pick(['num', 'den'], R) : 'num');
    var q, a, b, n, d, N, D, p;
    if (form === 'chain') {
      var tri = shuffle(HALF, R).slice(0, 3), which = R() < 0.5 ? 'num' : 'den';
      a = tri[1]; b = tri[2]; n = a[0]; d = a[1]; N = b[0]; D = b[1];
      q = base('missing', 'chain', lv, 'miss-chain-' + tri.map(fa).join(',') + which); q.a = a; q.b = b; q.ptype = D % d === 0 ? 'up' : d % D === 0 ? 'down' : 'cross'; q.which = which; q.first = tri[0];
      q.eq = [fr(tri[0][0], tri[0][1]), '=', fr(n, d), '=', which === 'num' ? fr('?', D) : fr(N, '?')];
      q.text = 'All three name the same amount. What number is missing?';
    } else {
      p = pick(form === 'cross' ? pairsFor(4, ['cross']) : pairsFor(lv), R); a = p.a; b = p.b; n = a[0]; d = a[1]; N = b[0]; D = b[1];
      q = base('missing', form, lv, 'miss-' + form + '-' + pairKey(p)); q.a = a; q.b = b; q.ptype = p.type; q.which = form === 'den' ? 'den' : 'num';
      q.eq = q.which === 'num' ? [fr(n, d), '=', fr('?', D)] : [fr(n, d), '=', fr(N, '?')];
      q.text = lv === 1 ? 'Use the strips. What number is missing?' : 'What number is missing?';
    }
    if (q.which === 'num') dialQ(q, N, detMiss(N, n + D - d, n));
    else dialQ(q, D, detMiss(D, d + N - n, d));
    q.say = sp(q.which === 'num' ? (q.first ? fa(q.first) + ' = ' : '') + fs(n, d) + ' = ?/' + D : (q.first ? fa(q.first) + ' = ' : '') + fs(n, d) + ' = ' + N + '/?');
    q.explain = { steps: q.which === 'num' ? pairSteps(a, b) : ['Which parts take ' + N + ' to reach ' + fs(n, d) + ' on the strip?', 'With ' + units(D) + ': ' + nw(N, D) + ' reach it.', 'So ' + fs(n, d) + ' = ' + fs(N, D) + '.'] };
    tipFn(q, { a: a, b: b, tips: q.which === 'den' ? { 'part-size': 'The bottom number changes when the parts change size. Which parts give ' + N + ' to the red line?', 'add-same': 'Adding the same number to the top and the bottom changes the amount. Look at the size of the parts.' } : null });
    setFig(q, null, stripsH([[n, d], [0, D]]), 'Show the strips', stripsH([[n, d], [N, D]]));
    return q;
  }
  function missBoard(q, R) {
    var p = boardPair(q, R, q.ptype === 'cross' ? ['up'] : null);
    var st = stripBoard(p.a, p.b, q.which === 'den' ? { title: fa(p.a) + ' = ' + p.b[0] + '/?', open: 'Which parts give ' + p.b[0] + ' to match ' + fa(p.a) + '? Try ' + units(p.b[1]) + '. Here is ' + fa(p.a) + '.' } : {});
    return tidy({ title: 'Find the missing number', steps: st });
  }
  function missAudit(q) {
    var want = q.which === 'num' ? countTo(q.a[0], q.a[1], q.b[1]) : q.b[1];
    if (q.ans !== want || !same(q.a, q.b)) return 'missing answer ' + q.ans;
    if (q.first && !same(q.first, q.a)) return 'chain not equal';
    if (q.lv < 3 && q.which === 'den') return 'missing bottom number before level 3';
    if (q.lv < 3 && q.ptype === 'cross') return 'cross pair before level 3';
    return goldAudit(q, ['num', 'den']) || modelAudit(q);
  }

  /* ================= ONES: fractions equal to 1 ================= */
  var ONE_STORY = [
    function (d) { return 'A pizza in Naples is cut into ' + d + ' equal slices. A family eats all ' + d + ' slices. How much pizza is that?'; },
    function (d) { return 'A flatbread in Riyadh is cut into ' + d + ' equal parts. Friends share all ' + d + ' parts. How much flatbread is that?'; },
    function (d) { return 'A chocolate bar in Zurich has ' + d + ' equal pieces. All ' + d + ' pieces are eaten. How much chocolate is that?'; }
  ];
  var ONE_THING = ['pizza', 'flatbread', 'chocolate bar'];
  function onesMake(lv, R, want) {
    var form = want || (lv === 4 ? pick(['story', 'not'], R) : pick(['pick', 'count', 'yes'], R)), d = pick(DEN, R);
    var q = base('ones', form, lv, 'ones-' + form + '-' + d); q.d = d;
    tipFn(q, { d: d, w: d });
    var whole = stripsH([[1, 1], [d, d]], { guide: false });
    q.explain = { steps: [d + ' ' + units(d) + ' fill the whole strip.', 'All the parts make 1 whole.', 'So ' + fs(d, d) + ' = 1, and ' + fs(d, 1) + ' = ' + d + '.'] };
    if (form === 'pick') {
      q.text = 'Which fraction is equal to 1 whole?';
      choiceQ(q, [{ t: fs(d, d), ok: true, h: fr(d, d) }, { t: fs(d, 1), tag: 'n-over-n', h: fr(d, 1) }, { t: fs(1, d), tag: 'whole-not-one', h: fr(1, d) }], R);
      setFig(q, null, whole, 'Show the strips', whole);
    } else if (form === 'yes') {
      q.text = 'Is ' + fs(d, d) + ' equal to 1?';
      choiceQ(q, [{ t: 'Yes: ' + fs(d, d) + ' = 1', ok: true }, { t: 'No: ' + fs(d, d) + ' is more than 1', tag: 'whole-not-one' }, { t: 'No: ' + fs(d, d) + ' is less than 1', tag: 'whole-not-one' }], R);
      setFig(q, null, whole, 'Show the strips', whole);
    } else if (form === 'count') {
      dialQ(q, d, function (v) { return v === d + 1 ? 'count-ticks' : v === 1 ? 'whole-not-one' : 'slip'; });
      q.eq = [1, '=', fr('?', d)];
      q.text = lv === 1 ? 'The line from 0 to 1 is cut into ' + units(d) + '. How many ' + units(d) + ' make 1?' : 'How many ' + units(d) + ' make 1 whole?';
      tipFn(q, { d: d, D: d });
      q.explain = { steps: ['From 0 to 1 there are ' + d + ' equal spaces.', 'Each space is 1 ' + unit(d) + '.', 'So 1 = ' + fs(d, d) + '.'] };
      var ln = linesH([{ d: d, pt: null }]);
      setFig(q, null, ln, 'Show the line', ln);
    } else if (form === 'story') {
      var si = ri(0, ONE_STORY.length - 1, R), th = ONE_THING[si]; q.key += '-' + si; q.kind = 'ones-story';
      q.text = ONE_STORY[si](d);
      choiceQ(q, [{ t: '1 whole ' + th, ok: true }, { t: 'More than 1 ' + th, tag: 'whole-not-one' }, { t: d + ' whole ' + th + (th === 'flatbread' ? 's' : th === 'pizza' ? 's' : 's'), tag: 'n-over-n' }], R);
      setFig(q, null, null, '', whole);
    } else {
      // which is NOT equal to 1?
      var ds = shuffle(DEN.filter(function (x) { return x !== d; }), R).slice(0, 3);
      q.text = 'Which fraction is NOT equal to 1?';
      choiceQ(q, ds.map(function (x) { return { t: fs(x, x), tag: 'whole-not-one', h: fr(x, x) }; }).concat([{ t: fs(d, 1), ok: true, h: fr(d, 1) }]), R);
      q.tip = function (tag) { return 'That one is all of its parts, so it is 1 whole. ' + fs(d, 1) + ' is ' + d + ' wholes.'; };
      q.explain = { steps: ['A number over itself is all the parts: 1 whole.', fs(d, 1) + ' means ' + d + ' parts, each a whole.', 'So ' + fs(d, 1) + ' = ' + d + ', not 1.'] };
      setFig(q, null, null, '', whole);
    }
    if (!q.say) q.say = sp(q.text);
    return q;
  }
  function onesBoard(q, R) { var d; do { d = pick(DEN, R); } while (d === q.d); return tidy({ title: 'All the parts make 1', steps: oneBoard(d) }); }
  function onesAudit(q) {
    var d = q.d;
    if (q.form === 'count') { if (q.ans !== countTo(1, 1, d)) return 'count answer'; }
    else if (q.form === 'not') { var r = q.choices[q.ans].split('/'); if (+r[0] === +r[1]) return 'not answer equals 1'; q.choices.forEach(function (c, i) { var s = c.split('/'); if (i !== q.ans && +s[0] !== +s[1]) r = null; }); if (!r) return 'two not-1 choices'; }
    else if (q.form === 'pick') { var s2 = q.choices[q.ans].split('/'); if (+s2[0] !== +s2[1]) return 'pick answer'; }
    else if (q.choices[q.ans].indexOf('1') < 0 && q.choices[q.ans].indexOf('Yes') < 0) return 'answer text';
    return goldAudit(q, ['pick', 'count', 'yes']) || modelAudit(q);
  }

  /* ================= WHOLES: whole numbers as fractions ================= */
  var TRAY_STORY = [
    function (w, d, nm) { return nm + '’s family has ' + w + ' kabsa trays. Each tray is cut into ' + units(d) + '. How many ' + units(d) + ' is that?'; },
    function (w, d, nm) { return 'A café in Riyadh has ' + w + ' date cakes, each cut into ' + units(d) + '. How many ' + units(d) + ' are there?'; },
    function (w, d, nm) { return nm + ' cuts ' + w + ' ribbons in Nairobi, each into ' + units(d) + '. How many ' + units(d) + ' of a ribbon is that?'; }
  ];
  function wholesMake(lv, R, want) {
    var form = want || (lv === 4 ? pick(['story', 'den'], R) : pick(['pick', 'cut'], R)), w, d;
    if (form === 'pick') { w = lv === 1 ? ri(2, 4, R) : pick([2, 3, 4, 6, 8], R); d = 1; }
    else if (form === 'cut') { w = ri(2, 4, R); d = lv <= 2 ? pick([2, 4], R) : pick([2, 3, 4], R); if (w * d > 12 && lv <= 2) w = 2; }
    else { w = ri(2, 4, R); d = pick([2, 3, 4, 6, 8], R); }
    var q = base('wholes', form, lv, 'wholes-' + form + '-' + w + '-' + d); q.w = w; q.d = d;
    tipFn(q, { w: w });
    if (form === 'pick') {
      q.text = 'Which fraction is equal to ' + w + '?';
      choiceQ(q, [{ t: fs(w, 1), ok: true, h: fr(w, 1) }, { t: fs(w, w), tag: 'n-over-n', h: fr(w, w) }, { t: fs(1, w), tag: 'slip', h: fr(1, w) }], R);
      tipFn(q, { w: w, tips: { slip: fs(1, w) + ' is 1 part out of ' + w + ': less than 1 whole. ' + w + ' wholes is ' + fs(w, 1) + '.' } });
      q.explain = { steps: [w + ' wholes, each in 1 part.', 'Count the parts: ' + w + '. Each part is 1 whole.', 'So ' + w + ' = ' + fs(w, 1) + '.'] };
      var c1 = circlesH(w, 1);
      setFig(q, null, c1, 'Show ' + w + ' wholes', c1);
    } else {
      var N = w * d;
      if (form === 'den') {
        dialQ(q, d, function (v) { return v === 1 ? 'n-over-n' : v === w ? 'part-size' : 'slip'; });
        q.eq = [w, '=', fr(N, '?')];
        q.text = 'What number is missing?';
        q.say = sp(w + ' = ' + N + '/?');
        tipFn(q, { w: w, tips: { 'n-over-n': fs(N, 1) + ' would be ' + N + ' wholes. Which parts give ' + N + ' parts in ' + w + ' wholes?', 'part-size': 'Share the ' + N + ' parts between ' + w + ' wholes. How many parts in each?' } });
        q.explain = { steps: [N + ' parts make ' + w + ' wholes.', 'Share them: ' + rep(d, w) + ' = ' + N + ', so ' + d + ' in each whole.', 'So ' + w + ' = ' + fs(N, d) + '.'] };
      } else {
        dialQ(q, N, function (v) { return v === w ? 'part-size' : v === d ? 'n-over-n' : 'slip'; });
        tipFn(q, { w: w, tips: { 'part-size': 'Count the ' + units(d) + ', not the wholes. Each whole has ' + d + ' of them.', 'n-over-n': fs(d, d) + ' is only 1 whole. Count the ' + units(d) + ' in all ' + w + ' wholes.' } });
        q.explain = { steps: ['Each whole has ' + d + ' ' + units(d) + '.', rep(d, w) + ' = ' + N + ' ' + units(d) + '.', 'So ' + w + ' = ' + fs(N, d) + '.'] };
        if (form === 'story') { var si = ri(0, TRAY_STORY.length - 1, R); q.key += '-' + si; q.kind = 'wholes-story'; q.text = TRAY_STORY[si](w, d, pick(NAMES, R)); }
        else { q.eq = [w, '=', fr('?', d)]; q.text = lv === 1 ? w + ' flatbreads, each cut into ' + units(d) + '. How many ' + units(d) + '?' : 'How many ' + units(d) + ' make ' + w + ' wholes?'; }
      }
      var pic = d <= 4 && d !== 3 ? circlesH(w, d) : stripsH(Array.apply(null, Array(w)).map(function () { return [d, d]; }), { guide: false, labels: false });
      setFig(q, null, form === 'cut' ? pic : null, 'Show the ' + units(d), pic);
    }
    if (!q.say) q.say = sp(q.text);
    return q;
  }
  function wholesBoardQ(q, R) {
    var w, d, g = 0;
    do { w = q.form === 'pick' ? pick([2, 3, 4, 6], R) : ri(2, 3, R); d = q.form === 'pick' ? 1 : pick([2, 3, 4], R); g++; } while (g < 40 && w === q.w && d === q.d);
    return tidy({ title: d === 1 ? 'Wholes as fractions' : 'Count the parts in the wholes', steps: wholesBoard(w, d) });
  }
  function wholesAudit(q) {
    var w = q.w, d = q.d, cnt = 0, i;
    if (q.form === 'pick') { var s = q.choices[q.ans].split('/'); if (+s[1] !== 1 || +s[0] !== w) return 'pick answer'; }
    else { for (i = 0; i < w; i++) cnt += countTo(1, 1, d); if (q.form === 'den' ? q.ans !== d || cnt !== w * d : q.ans !== cnt) return 'wholes answer ' + q.ans; }
    if (q.lv <= 2 && q.form === 'cut' && [2, 4].indexOf(d) < 0) return 'circles only in halves and fourths with a model';
    return goldAudit(q, ['pick', 'cut']) || modelAudit(q);
  }

  /* ================= MISTAKE: who is right? ================= */
  function mistakeMake(lv, R, want) {
    var form = want || (lv === 4 ? 'who' : pick(['add', 'size', 'big', 'true', 'one', 'nn'], R)), nm = pick(NAMES, R), q, steps, model;
    function pp(types) { return pick(pairsFor(lv, types), R); }
    if (form === 'add') {
      var cand = []; FRACS.forEach(function (f) { DEN.forEach(function (D) { var k = D - f[1]; if (k >= 1 && lv >= 3 || k === 1 || k === 2) if (k >= 1 && f[0] + k < D) cand.push([f, k]); }); });
      var c = pick(cand, R), a = c[0], k = c[1], fk = [a[0] + k, a[1] + k];
      q = base('mistake', form, lv, 'mis-add-' + fa(a) + '-' + k); q.a = a; q.b = fk; q.ptype = 'up';
      q.text = nm + ' says ' + fa(a) + ' = ' + fa(fk) + ', because ' + nm + ' added ' + k + ' to the top and the bottom. Is ' + nm + ' right?';
      choiceQ(q, [{ t: 'No: ' + fa(fk) + ' is a different amount', ok: true }, { t: 'Yes: adding the same to both keeps it equal', tag: 'add-same' }, { t: 'Yes: both have ' + (a[1] - a[0]) + ' part' + (a[1] - a[0] === 1 ? '' : 's') + ' not shaded', tag: 'part-size' }], R);
      model = stripsH([a, fk]);
      steps = [fa(fk) + ' does not reach the red line.', 'Adding to the top and the bottom changes the amount.', 'So ' + fa(a) + ' and ' + fa(fk) + ' are not equal.'];
      tipFn(q, { a: a, b: fk, tips: { 'part-size': 'Both have ' + (a[1] - a[0]) + ' not shaded, but the parts are different sizes. Check the lengths.' } });
    } else if (form === 'size') {
      var p = pick(PAIRS.filter(function (x) { return x.a[0] < x.b[1] && x.a[0] !== x.b[0] && (lv >= 3 || x.type !== 'cross'); }), R), A = p.a, Bf = [p.a[0], p.b[1]];
      q = base('mistake', form, lv, 'mis-size-' + fa(A) + '-' + fa(Bf)); q.a = A; q.b = Bf; q.ptype = p.type;
      q.text = nm + ' says ' + fa(A) + ' = ' + fa(Bf) + ', because both have ' + A[0] + (A[0] === 1 ? ' part' : ' parts') + ' shaded. Is ' + nm + ' right?';
      choiceQ(q, [{ t: 'No: ' + units(A[1]) + ' and ' + units(Bf[1]) + ' are different sizes', ok: true }, { t: 'Yes: both have ' + A[0] + (A[0] === 1 ? ' part' : ' parts') + ' shaded', tag: 'part-size' }, Bf[1] > A[1] ? { t: 'No: ' + fa(Bf) + ' is more, ' + Bf[1] + ' is bigger', tag: 'bigger-numbers' } : { t: 'Yes: the top numbers match', tag: 'part-size' }], R);
      model = stripsH([A, Bf]);
      steps = [cap1(units(A[1])) + ' and ' + units(Bf[1]) + ' are different sizes.', fa(Bf) + ' does not reach the red line.', 'So ' + fa(A) + ' and ' + fa(Bf) + ' are not equal.'];
      tipFn(q, { a: A, b: [p.b[0], p.b[1]], tips: { 'bigger-numbers': 'Bigger numbers can mean smaller parts. ' + fa(Bf) + ' stops before the red line.' } });
    } else if (form === 'big' || form === 'true') {
      var p2 = pp(), small = p2.a[1] < p2.b[1] ? p2.a : p2.b, big = small === p2.a ? p2.b : p2.a;
      q = base('mistake', form, lv, 'mis-' + form + '-' + pairKey(p2)); q.a = p2.a; q.b = p2.b; q.ptype = p2.type;
      if (form === 'big') {
        q.text = nm + ' says ' + fa(big) + ' is more than ' + fa(small) + ', because ' + big[0] + ' and ' + big[1] + ' are bigger numbers. Is ' + nm + ' right?';
        choiceQ(q, [{ t: 'No: they are the same amount', ok: true }, { t: 'Yes: bigger numbers mean more', tag: 'bigger-numbers' }, { t: 'No: ' + fa(small) + ' is more, its parts are bigger', tag: 'part-size' }], R);
      } else {
        var why = p2.type === 'up' ? 'each ' + unit(p2.a[1]) + ' cuts into ' + p2.b[1] / p2.a[1] + ' ' + units(p2.b[1]) : p2.type === 'down' ? 'every ' + p2.a[1] / p2.b[1] + ' ' + units(p2.a[1]) + ' join into 1 ' + unit(p2.b[1]) : 'both are halfway';
        q.text = nm + ' says ' + fa(p2.a) + ' = ' + fa(p2.b) + ', because ' + why + '. Is ' + nm + ' right?';
        choiceQ(q, [{ t: 'Yes: they are the same length', ok: true }, { t: 'No: ' + fa(big) + ' is more, the numbers are bigger', tag: 'bigger-numbers' }, { t: 'No: ' + fa(small) + ' is more, its parts are bigger', tag: 'part-size' }], R);
      }
      model = stripsH([p2.a, p2.b]);
      steps = [fa(small) + ' has fewer parts, but bigger ones.', 'Both reach the red line on the strips.', 'So ' + fa(p2.a) + ' = ' + fa(p2.b) + '.'];
      tipFn(q, { a: p2.a, b: p2.b, tips: { 'part-size': cap1(units(small[1])) + ' are bigger, but ' + fa(big) + ' has more parts. The lengths match.' } });
    } else if (form === 'one') {
      var d = pick(DEN, R);
      q = base('mistake', form, lv, 'mis-one-' + d); q.d = d;
      q.text = nm + ' says ' + fs(d, d) + ' is more than 1, because ' + d + ' is bigger than 1. Is ' + nm + ' right?';
      choiceQ(q, [{ t: 'No: ' + fs(d, d) + ' is the whole, so it is 1', ok: true }, { t: 'Yes: ' + d + ' is bigger than 1', tag: 'whole-not-one' }, { t: 'No: ' + fs(d, d) + ' is less than 1', tag: 'whole-not-one' }], R);
      model = stripsH([[1, 1], [d, d]], { guide: false });
      steps = [d + ' ' + units(d) + ' fill the whole strip.', 'That is the same as 1 whole strip.', 'So ' + fs(d, d) + ' = 1.'];
      tipFn(q, { d: d });
    } else {
      var w = lv <= 2 ? pick([2, 4], R) : pick([2, 3, 4, 6, 8], R);
      q = base('mistake', 'nn', lv, 'mis-nn-' + w); q.w = w;
      q.text = nm + ' says ' + fs(w, w) + ' = ' + w + '. Is ' + nm + ' right?';
      choiceQ(q, [{ t: 'No: ' + fs(w, w) + ' = 1, but ' + fs(w, 1) + ' = ' + w, ok: true }, { t: 'Yes: the top number is ' + w, tag: 'n-over-n' }, { t: 'No: ' + fs(w, w) + ' = ' + fs(1, w), tag: 'n-over-n' }], R);
      model = function () { return circlesH(1, w, { cap: fs(w, w) + ' is 1 whole cut into ' + w })() + '<div style="height:6px"></div>' + circlesH(w, 1, { cap: fs(w, 1) + ' is ' + w + ' wholes' })(); };
      model = w === 2 || w === 4 ? model : stripsH([[w, w]], { guide: false });
      steps = [fs(w, w) + ' is all ' + w + ' parts of 1 whole.', fs(w, 1) + ' is ' + w + ' parts, each a whole.', 'So ' + fs(w, w) + ' = 1 and ' + fs(w, 1) + ' = ' + w + '.'];
      tipFn(q, { w: w });
    }
    if (form === 'who') {
      var p3 = pick(PAIRS, R), names = twoNames(R), right = R() < 0.5 ? 0 : 1, wr = wrongNames(p3.a, p3.b)[0], fake = wr.f;
      q = base('mistake', 'who', lv, 'mis-who-' + pairKey(p3) + '-' + right); q.a = p3.a; q.b = p3.b; q.ptype = p3.type;
      var says = [names[0] + ' says ' + fa(p3.a) + ' = ' + fa(right === 0 ? p3.b : fake) + '.', names[1] + ' says ' + fa(p3.a) + ' = ' + fa(right === 1 ? p3.b : fake) + '.'];
      q.text = says.join(' ') + ' Who is right?';
      choiceQ(q, [{ t: names[right], ok: true }, { t: names[1 - right], tag: wr.tag }, { t: 'Both of them', tag: wr.tag }], R, false);
      model = stripsH([p3.a, p3.b]);
      steps = pairSteps(p3.a, p3.b).slice(0, 2).concat([fa(fake) + ' misses the red line, so ' + names[right] + ' is right.']);
      if (steps[2].length > 64) steps[2] = fa(fake) + ' is not equal. ' + names[right] + ' is right.';
      tipFn(q, { a: p3.a, b: p3.b });
      q.fake = fake;
    }
    q.say = sp(q.text);
    q.explain = { steps: steps };
    setFig(q, null, form === 'who' ? null : model, 'Show the strips', model);
    return q;
  }
  function mistakeBoard(q, R) {
    if (q.form === 'one') return onesBoard(q, R);
    if (q.form === 'nn') return tidy({ title: 'Wholes as fractions', steps: wholesBoard(q.w === 3 ? 4 : 3, 1) });
    var p = boardPair(q, R, ['up']), wr = wrongNames(p.a, p.b), fk = (q.form === 'size' ? wr.filter(function (x) { return x.tag === 'part-size'; })[0] : wr.filter(function (x) { return x.tag === 'add-same'; })[0]) || wr[0];
    var who = pick(NAMES, R);
    var st = stripBoard(p.a, p.b, q.form === 'big' || q.form === 'true' ? {} : { open: who + ' says ' + fa(p.a) + ' = ' + fa(fk.f) + '. Let’s check with strips. Here is ' + fa(p.a) + '.', title: fa(p.a) + ' = ' + fa(fk.f) + ' ?', fake: fk.f, fakeSay: fa(fk.f) + ' misses the red line, so ' + who + ' is not right.' });
    return tidy({ title: 'Check it with strips', steps: st });
  }
  function mistakeAudit(q) {
    var t = q.choices[q.ans];
    if (q.form === 'add' || q.form === 'size') { if (same(q.a, q.b) || t.indexOf('No') !== 0) return 'a false claim marked right'; }
    else if (q.form === 'big') { if (!same(q.a, q.b) || t.indexOf('same amount') < 0) return 'big answer'; }
    else if (q.form === 'true') { if (!same(q.a, q.b) || t.indexOf('Yes') !== 0) return 'true answer'; }
    else if (q.form === 'one') { if (countTo(q.d, q.d, 1) !== 1 || t.indexOf('No') !== 0) return 'one answer'; }
    else if (q.form === 'nn') { if (t.indexOf('No') !== 0) return 'nn answer'; }
    else { if (!same(q.a, q.b) || same(q.a, q.fake) || q.text.indexOf(t + ' says ' + fa(q.a) + ' = ' + fa(q.b)) < 0) return 'who answer'; }
    if (q.lv < 3 && q.ptype === 'cross') return 'cross pair before level 3';
    return goldAudit(q, ['add', 'size', 'big', 'true', 'one', 'nn']) || modelAudit(q);
  }

  /* ================= TWO WAYS: strips, a line and a list of names ================= */
  // a list of names for base b and two wrong lists (added the same number; kept the top number)
  function lists(b0, R) {
    var eq = FRACS.filter(function (f) { return f[1] !== b0[1] && same(f, b0); });
    if (!eq.length) return null;
    var names = shuffle(eq, R).slice(0, Math.min(2, eq.length)).sort(function (x, y) { return x[1] - y[1]; }), ok = [b0].concat(names);
    var add = [b0].concat(names.map(function (r) { return [b0[0] + r[1] - b0[1], r[1]]; })), keep = [b0].concat(names.map(function (r) { return [b0[0], r[1]]; }));
    function good(l) { return l.every(function (f) { return f[0] >= 1 && f[0] < f[1]; }) && l.slice(1).some(function (f) { return !same(f, b0); }); }
    if (!good(add) || !good(keep)) return null;
    return { ok: ok, add: add, keep: keep };
  }
  function txt(l) { return l.map(fa).join(', '); }
  function twoMake(lv, R, want) {
    var form = want || (lv === 4 ? 'not' : lv === 3 ? 'list' : 'line'), q;
    if (form === 'line') {
      var p = pick(pairsFor(lv, ['up', 'down']), R), a = p.a, b = p.b, n = a[0], d = a[1], N = b[0], D = b[1];
      q = base('twoways', 'line', lv, 'two-line-' + pairKey(p)); q.a = a; q.b = b; q.ptype = p.type;
      q.text = 'The strip shows ' + fs(n, d) + '. Which number line shows the same amount?';
      var seen = [N], o2 = [{ x: N, ok: true }];
      [[n, 'part-size'], [N + 1, 'count-ticks'], [n + D - d, 'add-same'], [N - 1, 'slip']].forEach(function (c) { if (o2.length < 3 && c[0] >= 1 && c[0] <= D && seen.indexOf(c[0]) < 0 && c[0] * d !== n * D) { seen.push(c[0]); o2.push({ x: c[0], tag: c[1] }); } });
      choiceQ(q, o2.map(function (o) { return { id: 'p' + o.x, lab: 'Line', ok: o.ok, tag: o.tag, x: o.x, h: function (L) { return chipH(linesH([{ d: D, pt: [o.x, D], labels: 'ends' }], { width: 700 }), L, true); } }; }), R);
      q.picChoices = true; q.figIsQuestion = true;
      q.explain = { steps: ['Find ' + fs(n, d) + ' on the strip in ' + units(D) + ': ' + nw(N, D) + '.', 'Count ' + N + ' spaces from 0 on the line.', 'That point is ' + fs(n, d) + ' = ' + fs(N, D) + '.'] };
      tipFn(q, { a: a, b: b, D: D });
      setFig(q, lv === 2 ? stripsH([a], { guide: false }) : null, stripsH([a, [0, D]]), 'Show the strip in ' + units(D), linesH([{ d: d, pt: a }, { d: D, pt: b }]));
    } else if (form === 'list') {
      var L, b0, g = 0; do { b0 = pick(FRACS, R); L = lists(b0, R); g++; } while (!L && g < 50);
      q = base('twoways', 'list', lv, 'two-list-' + txt(L.ok)); q.base = b0; q.list = L.ok;
      q.text = 'Which list names the same amount each time?';
      choiceQ(q, [{ t: txt(L.ok), ok: true }, { t: txt(L.add), tag: 'add-same' }, { t: txt(L.keep), tag: 'part-size' }], R);
      q.explain = { steps: ['Put each fraction on a strip of the same length.', txt(L.ok) + ' all reach the same line.', 'The other lists change the amount.'] };
      tipFn(q, { a: b0, b: L.ok[1] });
      setFig(q, null, null, '', stripsH(L.ok, { labels: false }));
    } else {
      var kind = pick(['half', 'one', 'two'], R), opts, right, steps, model;
      if (kind === 'half') {
        var eqs = shuffle([[2, 4], [3, 6], [4, 8]], R), fake = pick([[2, 3], [3, 4], [1, 4], [1, 3], [3, 8]], R);
        opts = eqs.map(function (f) { return { t: fa(f), tag: 'bigger-numbers', h: fr(f[0], f[1]) }; }); right = fake;
        q = base('twoways', 'not', lv, 'two-not-half-' + fa(fake)); q.target = [1, 2];
        q.text = 'Which fraction is NOT another name for 1/2?';
        steps = ['2/4, 3/6 and 4/8 all reach halfway.', fa(fake) + ' does not stop at halfway.', 'So ' + fa(fake) + ' is not equal to 1/2.'];
        model = stripsH([[1, 2], [2, 4], [3, 6], [4, 8], fake], { labels: false });
        tipFn(q, { tips: { 'bigger-numbers': 'That one reaches halfway, so it is equal to 1/2. Bigger numbers can mean smaller parts.' } });
      } else if (kind === 'one') {
        var ds = shuffle(DEN, R).slice(0, 3), dn = pick(DEN.filter(function (x) { return ds.indexOf(x) < 0; }), R);
        opts = ds.map(function (x) { return { t: fs(x, x), tag: 'whole-not-one', h: fr(x, x) }; }); right = [dn, 1];
        q = base('twoways', 'not', lv, 'two-not-one-' + ds.join('') + dn); q.target = [1, 1];
        q.text = 'Which fraction is NOT another name for 1?';
        steps = ['A number over itself is all its parts: 1.', fs(dn, 1) + ' is ' + dn + ' parts, each a whole.', 'So ' + fs(dn, 1) + ' = ' + dn + ', not 1.'];
        model = stripsH([[1, 1], [ds[0], ds[0]], [ds[1], ds[1]], [ds[2], ds[2]]], { guide: false, labels: false });
        tipFn(q, { d: ds[0] });
      } else {
        var e2 = shuffle([[4, 2], [6, 3], [8, 4]], R);
        opts = e2.map(function (f) { return { t: fa(f), tag: 'n-over-n', h: fr(f[0], f[1]) }; }); right = [2, 2];
        q = base('twoways', 'not', lv, 'two-not-two-' + e2.map(fa).join('')); q.target = [2, 1];
        q.text = 'Which fraction is NOT another name for 2?';
        steps = ['2 wholes in halves is 4/2, in thirds 6/3.', 'In fourths it is 8/4.', '2/2 is only 1 whole, so it is not 2.'];
        model = circlesH(2, 2, { cap: '2 wholes = 4/2' });
        tipFn(q, { w: 2, tips: { 'n-over-n': 'That one is 2 wholes: count the parts in 2 wholes. 2/2 is only 1 whole.' } });
      }
      choiceQ(q, opts.concat([{ t: fa(right), ok: true, h: fr(right[0], right[1]) }]), R);
      q.notF = right;
      q.explain = { steps: steps };
      setFig(q, null, null, '', model);
    }
    q.say = sp(q.text);
    return q;
  }
  function twoBoard(q, R) {
    if (q.form === 'not' && q.target && q.target[1] === 1) return q.target[0] === 1 ? onesBoard({ d: 0 }, R) : tidy({ title: 'Count the parts in the wholes', steps: wholesBoard(2, pick([3, 4], R)) });
    if (q.form === 'line') { var p = boardPair(q, R, ['up']); return tidy({ title: 'From a strip to a line', steps: lineBoard(p.a, p.b, { open: 'Let’s show ' + fa(p.a) + ' on a line cut into ' + units(p.b[1]) + '. The top line is cut into ' + units(p.a[1]) + '.' }) }); }
    var p2 = boardPair(q.base ? { a: q.base, b: q.list[1], ptype: 'up' } : null, R, ['up']);
    return tidy({ title: 'Many names, one amount', steps: stripBoard(p2.a, p2.b) });
  }
  function twoAudit(q) {
    if (q.form === 'line') { if (q.opts[q.ans].x !== countTo(q.a[0], q.a[1], q.b[1])) return 'line answer'; }
    else if (q.form === 'list') { var ok = q.choices[q.ans].split(', ').map(function (s) { return s.split('/').map(Number); }); if (!ok.every(function (f) { return same(f, q.base); })) return 'list answer'; for (var i = 0; i < q.choices.length; i++) if (i !== q.ans && q.choices[i].split(', ').every(function (s) { return same(s.split('/').map(Number), q.base); })) return 'two right lists'; }
    else { if (same(q.notF, q.target)) return 'not answer is equal'; for (var j = 0; j < q.opts.length; j++) if (j !== q.ans && !same(q.choices[j].split('/').map(Number), q.target)) return 'two not-equal choices'; }
    if (q.lv < 3 && q.ptype === 'cross') return 'cross pair before level 3';
    return goldAudit(q, ['line', 'list']) || modelAudit(q);
  }

  /* ================= STORIES: kitchens, rice cookers, walks and races ================= */
  var SCOOP = [
    function (n, d, D, nm) { return 'A recipe in a kitchen in Mexico City needs ' + fs(n, d) + ' cup of beans. The only scoop holds 1/' + D + ' cup. How many scoops is that?'; },
    function (n, d, D, nm) { return 'A rice cooker in Seoul has a cup marked in ' + units(D) + '. ' + nm + ' fills it to ' + fs(n, d) + '. How many ' + units(D) + ' is that?'; },
    function (n, d, D, nm) { return 'The walk from AISR to the park has ' + D + ' equal parts. ' + nm + ' has walked ' + fs(n, d) + ' of the way. How many parts is that?'; }
  ];
  var RACE = [
    function (x, y, A, B) { return 'In a relay race in Nairobi, ' + A + ' ran ' + fa(x) + ' of the track. ' + B + ' ran ' + fa(y) + ' of the same track. Who ran further?'; },
    function (x, y, A, B) { return A + ' walked ' + fa(x) + ' of the way to the Boulevard. ' + B + ' walked ' + fa(y) + ' of the same way. Who walked further?'; }
  ];
  function storyMake(lv, R, want) {
    var form = want || (lv === 4 ? pick(['scoop', 'race', 'tray', 'size'], R) : pick(['scoop', 'race'], R)), q, nm = pick(NAMES, R);
    if (form === 'scoop' || form === 'size') {
      var p = pick(form === 'size' ? pairsFor(4, ['up']) : lv === 4 ? pairsFor(4, ['cross', 'down']) : pairsFor(lv, ['up', 'down']), R), a = p.a, b = p.b, n = a[0], d = a[1], N = b[0], D = b[1];
      var si = form === 'size' ? 0 : ri(0, SCOOP.length - 1, R);
      q = base('stories', form, lv, 'story-' + form + '-' + pairKey(p) + '-' + si); q.a = a; q.b = b; q.ptype = p.type; q.kind = 'story-' + form;
      if (form === 'size') {
        q.text = nm + ' fills ' + fs(n, d) + ' of a cup with ' + N + ' equal scoops. What fraction of a cup does one scoop hold? 1/?';
        dialQ(q, D, detMiss(D, d + N - n, d, function (v) { return v === N ? 'slip' : null; }));
        q.explain = { steps: [N + ' equal parts fill ' + fs(n, d) + ' of the cup.', 'With ' + units(D) + ', ' + nw(N, D) + ' reach ' + fs(n, d) + '.', 'So one scoop holds 1/' + D + ' cup.'] };
        tipFn(q, { a: a, b: b, tips: { 'part-size': 'The scoop is smaller than 1/' + d + ' cup: it takes ' + N + ' scoops to fill ' + fs(n, d) + '.', slip: 'Think about the size of one scoop: how many fill the whole cup?' } });
      } else {
        q.text = SCOOP[si](n, d, D, nm);
        dialQ(q, N, detMiss(N, n + D - d, n));
        q.explain = { steps: pairSteps(a, b) };
        tipFn(q, { a: a, b: b });
      }
      setFig(q, null, form === 'size' ? null : stripsH([[n, d], [0, D]]), 'Show the strips', stripsH([[n, d], [N, D]]));
    } else if (form === 'race') {
      var x, y, eq = R() < 0.5;
      if (eq) { var pr = pick(lv === 4 ? PAIRS : pairsFor(lv), R); x = pr.a; y = pr.b; }
      else { var f = pick(FRACS.filter(function (g) { return g[1] <= 4; }), R), Dd = pick(DEN.filter(function (g) { return g > f[1] && g % f[1] === 0; }), R), M, Nn = countTo(f[0], f[1], Dd); do { M = ri(1, Dd - 1, R); } while (M === Nn); x = f; y = [M, Dd]; if (R() < 0.5) { var t = x; x = y; y = t; } }
      var nms = twoNames(R), ri2 = ri(0, RACE.length - 1, R);
      q = base('stories', 'race', lv, 'story-race-' + fa(x) + '-' + fa(y) + '-' + ri2); q.x = x; q.y = y; q.kind = 'story-race';
      q.a = x[1] < y[1] ? x : y; q.b = x[1] < y[1] ? y : x;
      var vx = x[0] / x[1], vy = y[0] / y[1], small = x[1] < y[1] ? x : y, Bn = x[1] < y[1] ? y : x, Ns = countTo(small[0], small[1], Bn[1]);
      q.text = RACE[ri2](x, y, nms[0], nms[1]);
      var tagX, tagY, tagSame;
      if (eq) { tagX = x[0] > y[0] ? 'bigger-numbers' : 'part-size'; tagY = y[0] > x[0] ? 'bigger-numbers' : 'part-size'; }
      else { var bigNum = x[0] > y[0] ? 0 : y[0] > x[0] ? 1 : -1; tagX = vx < vy ? (bigNum === 0 ? 'bigger-numbers' : 'part-size') : null; tagY = vy < vx ? (bigNum === 1 ? 'bigger-numbers' : 'part-size') : null; tagSame = Bn[0] === small[0] + Bn[1] - small[1] ? 'add-same' : Bn[0] === small[0] ? 'part-size' : 'slip'; }
      choiceQ(q, [{ t: nms[0], ok: !eq && vx > vy, tag: tagX }, { t: nms[1], ok: !eq && vy > vx, tag: tagY }, { t: 'The same distance', ok: eq, tag: tagSame }], R, true);
      q.explain = { steps: ['Name both in ' + units(Bn[1]) + ': ' + fa(small) + ' = ' + fs(Ns, Bn[1]) + '.', eq ? 'Both are ' + nw(Bn[0], Bn[1]) + '.' : 'Compare ' + nw(Ns, Bn[1]) + ' and ' + nw(Bn[0], Bn[1]) + '.', eq ? 'So they went the same distance.' : 'So ' + (vx > vy ? nms[0] : nms[1]) + ' went further.'] };
      tipFn(q, { a: small, b: Bn, tips: eq ? { 'part-size': cap1(units(small[1])) + ' are bigger, but there are fewer of them. The points line up.' } : { 'bigger-numbers': 'Bigger numbers can mean smaller parts. Name both in ' + units(Bn[1]) + ' first.', 'part-size': 'Name both in ' + units(Bn[1]) + ', then count the parts.', 'add-same': 'Adding the same number changes the amount. Name both in ' + units(Bn[1]) + '.', slip: 'Name both in ' + units(Bn[1]) + ', then compare the counts.' } });
      var ln = linesH([{ d: x[1], pt: x, lab: nms[0][0] }, { d: y[1], pt: y, lab: nms[1][0] }]);
      setFig(q, null, ln, 'Show the lines', ln);
    } else {
      var w = ri(2, 4, R), dd = pick([4, 6, 8], R), ti = ri(0, TRAY_STORY.length - 1, R);
      q = base('stories', 'tray', lv, 'story-tray-' + w + '-' + dd + '-' + ti); q.w = w; q.d = dd; q.kind = 'story-tray';
      q.text = TRAY_STORY[ti](w, dd, nm);
      dialQ(q, w * dd, function (v) { return v === w ? 'part-size' : v === dd ? 'n-over-n' : 'slip'; });
      q.explain = { steps: ['Each whole has ' + dd + ' ' + units(dd) + '.', rep(dd, w) + ' = ' + w * dd + '.', 'So ' + w + ' = ' + fs(w * dd, dd) + '.'] };
      tipFn(q, { w: w, tips: { 'part-size': 'Count the ' + units(dd) + ', not the wholes. Each whole has ' + dd + '.', 'n-over-n': 'That is only 1 whole. Count the ' + units(dd) + ' in all ' + w + '.' } });
      setFig(q, null, null, '', stripsH(Array.apply(null, Array(w)).map(function () { return [dd, dd]; }), { guide: false, labels: false }));
    }
    q.say = sp(q.text);
    return q;
  }
  function storyBoard(q, R) {
    if (q.form === 'tray') return tidy({ title: 'Count the parts in the wholes', steps: wholesBoard(q.w === 2 ? 3 : 2, pick([2, 3, 4], R)) });
    if (q.form === 'race') {
      var p = boardPair(q, R, ['up']), nm = twoNames(R);
      return tidy({ title: 'Line up the points', steps: lineBoard(p.a, p.b, { open: nm[0] + ' ran ' + fa(p.a) + ' of a track, ' + nm[1] + ' ran ' + fa(p.b) + '. The top line is cut into ' + units(p.a[1]) + '.', title: fa(p.a) + ' or ' + fa(p.b) + '?', end: 'The points line up: ' + fa(p.a) + ' = ' + fa(p.b) + '. They ran the same distance.' }) });
    }
    var p2 = boardPair(q, R, q.form === 'size' || q.ptype === 'cross' ? ['up'] : [q.ptype]);
    return tidy({ title: 'Scoops on a strip', steps: stripBoard(p2.a, p2.b, { open: 'A recipe needs ' + fa(p2.a) + ' cup and the scoop holds 1/' + p2.b[1] + ' cup. Here is ' + fa(p2.a) + ' of a cup.', title: fa(p2.a) + ' cup = ? scoops' }) });
  }
  function storyAudit(q) {
    if (q.form === 'scoop') { if (q.ans !== countTo(q.a[0], q.a[1], q.b[1])) return 'scoop answer'; }
    else if (q.form === 'size') { if (countTo(q.a[0], q.a[1], q.ans) !== q.b[0]) return 'scoop size answer'; }
    else if (q.form === 'tray') { if (q.ans !== q.w * countTo(1, 1, q.d)) return 'tray answer'; }
    else { var vx = q.x[0] * q.y[1], vy = q.y[0] * q.x[1], want = vx === vy ? 2 : vx > vy ? 0 : 1; if (q.ans !== want) return 'race answer'; q.opts.forEach(function (o, i) { if (i !== q.ans && !o.tag) want = -1; }); if (want < 0) return 'race choice without a tag'; }
    if (q.lv < 4 && q.ptype === 'cross') return 'cross scoop before gold';
    return goldAudit(q, ['scoop', 'race']) || modelAudit(q);
  }

  /* ---------- families and the shared skill wrapper ---------- */
  var fam = {
    same: { make: sameMake, board: sameBoard, audit: sameAudit },
    strips: { make: stripsMake, board: stripsBoard, audit: stripsAudit },
    line: { make: lineMake, board: lineBoardQ, audit: lineAudit },
    missing: { make: missMake, board: missBoard, audit: missAudit },
    ones: { make: onesMake, board: onesBoard, audit: onesAudit },
    wholes: { make: wholesMake, board: wholesBoardQ, audit: wholesAudit },
    mistake: { make: mistakeMake, board: mistakeBoard, audit: mistakeAudit },
    twoways: { make: twoMake, board: twoBoard, audit: twoAudit },
    stories: { make: storyMake, board: storyBoard, audit: storyAudit }
  };
  // every tip is short, kind and has no em dash; every wrong answer has a tag the lesson knows
  function tagAudit(q) {
    var tags = q.input === 'choice' ? q.choices.map(function (c, i) { return q.detect(i); }) : [q.detect(q.ans + 1), q.ans > 0 ? q.detect(q.ans - 1) : null, q.detect(q.ans + 10), q.detect(q.ans + 7)];
    for (var i = 0; i < tags.length; i++) {
      if (!tags[i]) continue;
      if (TAGS.indexOf(tags[i]) < 0) return 'unknown tag ' + tags[i];
      var t = q.tip(tags[i]); if (!t || /—/.test(t) || t.length > 130) return 'tip for ' + tags[i] + ': ' + t;
    }
    if (q.input === 'choice' && q.choicesHtml && q.choicesHtml.length !== q.choices.length) return 'choicesHtml does not match the choices';
    if (/—/.test(q.text) || /—/.test(q.say) || q.explain.steps.some(function (s) { return /—/.test(s); })) return 'em dash in text';
    if (/\d\/\d|\d\/\?|\?\/\d/.test(q.say)) return 'a fraction left in the spoken text: ' + q.say;
    if (/\b(he|she|his|her)\b/i.test(q.text)) return 'he/she in the text';
    return scopeAudit(q) || stepsAudit(q);
  }
  function skill(id, f) {
    var Fm = fam[f];
    return {
      id: id,
      make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var q = Fm.make(lv, R); q.level = lv; return q; }, R, recent || []); },
      board: function (q, R) { return Fm.board(q, R); },
      audit: function (q) { return (q.fam !== f ? 'wrong family ' + q.fam : '') || Fm.audit(q) || tagAudit(q); },
      boardAudit: boardAudit
    };
  }
  window.G23FrEquiv = { lev: lev, fresh: fresh, boardAudit: boardAudit, fam: fam, skill: skill, tagAudit: tagAudit, PAIRS: PAIRS };
})();
