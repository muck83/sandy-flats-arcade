/* Shared kit for the me-length Practice to 100 skills (g23/practice/me-length/*.js): measuring length with a ruler
   (2.MD.1-2.MD.4). Exposed as window.G23MeLength. It holds the question makers of every family (zero, spaces, offset,
   units, size, estimate, compare, end) so each skill file and the mixed review make the same questions, plus the
   pictures (the lesson's ruler still figure, G23Fig.ruler from g23/ruler.js, built only when shown so the checker runs
   without a DOM; the help model is the same picture with one centimetre cube in each space under the object), the
   lesson's misconception tags (start-at-1, end-number, count-ticks, gaps-overlaps, bigger-unit-more, add-for-diff,
   unit-sense, count-error; also slip for a near miss), kind tips to the child, worked steps and the whiteboard sketches
   (a ruler with the object above it and one hop per space; units end to end; benchmark bars; a crossed-out wrong answer).
   Levels follow PRACTICE-BRIEF.md: level 1 (score 0-39) shows the model, level 2 (40-69) puts it behind a reveal
   button, level 3 (70-89) is symbols only (or, where reading the ruler is the skill, the ruler with no help), level 4
   (90-100, gold) uses contexts and harder forms (inches, longer objects, objects not at 0, metres on a long tape).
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
  var NAMES = ['Noura', 'Omar', 'Ji-woo', 'Mateo', 'Aisha', 'Sofia', 'Yousef', 'Priya', 'Kwame', 'Lina', 'Hiro', 'Fatima', 'Leo', 'Amara', 'Ravi', 'Zainab', 'Chen', 'Maya', 'Arjun', 'Daniel', 'Faisal', 'Reem', 'Hessa', 'Tariq'];
  function twoNames(R) { var a = pick(NAMES, R), b; do { b = pick(NAMES, R); } while (b === a); return [a, b]; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  // objects drawn by the ruler figure: [name, kind, colour]
  var OBJ = [['pencil', 'pencil'], ['crayon', 'crayon'], ['ribbon', 'ribbon'], ['palm leaf', 'leaf'], ['straw', 'stick'], ['twig', 'stick'],
    ['marker', 'bar', '#3A7BD5'], ['eraser', 'bar', '#E76F51'], ['key', 'bar', '#C9A227'], ['comb', 'bar', '#8E6FBF'], ['toy train', 'bar', '#2A9D8F'], ['glue stick', 'bar', '#F4A261']];
  function O(o, len, start) { var x = { name: o[0], kind: o[1], len: len }; if (o[2]) x.color = o[2]; if (start != null) x.start = start; return x; }
  function twoObj(R) { var a = pick(OBJ, R), b; do { b = pick(OBJ, R); } while (b[0] === a[0]); return [a, b]; }
  // "7 cm", "3 inches", "12 m"
  function u(n, unit) { return unit === 'in' ? n + (n === 1 ? ' inch' : ' inches') : n + ' ' + unit; }
  function one(unit) { return unit === 'in' ? 'inch' : unit === 'm' ? 'metre' : 'centimetre'; }
  // spoken text: units in full, signs in words
  function sp(t) {
    return String(t).replace(/(\d+) cm\b/g, function (m, n) { return n + (n === '1' ? ' centimetre' : ' centimetres'); })
      .replace(/(\d+) m\b/g, function (m, n) { return n + (n === '1' ? ' metre' : ' metres'); })
      .replace(/\bin cm\b/g, 'in centimetres').replace(/ − /g, ' minus ').replace(/ \+ /g, ' plus ').replace(/ = /g, ' equals ')
      .replace(/(^|\s)\?(?=[\s.,]|$)/g, '$1what number');
  }

  /* ---------- pictures (HTML strings; nodes are built only when shown) ---------- */
  function F(cfg) { return window.G23Fig && G23Fig.ruler ? G23Fig.ruler(cfg) : ''; }
  function box(h) { var d = document.createElement('div'); d.className = 'ml-fig'; d.style.cssText = 'width:100%;max-width:640px;margin:0 auto'; d.innerHTML = h; return d; }
  function html(h) { return { node: function () { return box(typeof h === 'function' ? h() : h); } }; }
  // the plain picture stays until the button is tapped; then the model takes its place (so the card never grows)
  function reveal(main, model, label) {
    return { node: function () {
      var b0 = box(main ? main() : ''), b = document.createElement('button');
      b.type = 'button'; b.className = 'g23-toolbtn ml-reveal'; b.style.cssText = 'display:block;margin:6px auto 0'; b.textContent = '👀 ' + label;
      b.onclick = function () { var m = model(); if (typeof m === 'string') b0.innerHTML = m; else { b0.innerHTML = ''; b0.appendChild(m); } };
      b0.appendChild(b); return b0;
    } };
  }
  function setFig(q, main, model, label) { q.fig = q.model === 'shown' ? html(model) : q.model === 'reveal' ? reveal(main, model, label) : main ? html(main) : null; }
  function rmax(unit, end) { return unit === 'in' ? Math.max(6, end + 1) : unit === 'm' ? Math.max(5, end + 1) : Math.max(10, end + 2); }
  function plainCfg(o, unit, s) { return { unit: unit, objects: [o], objectStart: s, dragRuler: false, max: rmax(unit, s + o.len) }; }
  // the help model: one cube in each space under the object, with the ruler still showing
  function cubeCfg(o, unit, s) { var c = plainCfg(o, unit, s); c.ruler = true; c.repeatUnit = { name: one(unit), kind: 'cube', len: 1, count: o.len, add: false }; return c; }
  function twoCfg(a, b, sa, sb, help) {
    var c = { unit: 'cm', objects: [O(a.o, a.len, sa), O(b.o, b.len, sb)], dragRuler: false, max: Math.max(10, Math.max(sa + a.len, sb + b.len) + 1) };
    if (help) { var us = []; for (var k = b.len; k < a.len; k++) us.push(k); c.ruler = true; c.repeatUnit = { name: 'centimetre', kind: 'cube', len: 1, units: us, add: false }; }
    return c;
  }
  function unitCfg(o, un, pos, gaps) { return { unit: 'cm', objects: [o], repeatUnit: { name: un.name, kind: un.kind, len: un.len, units: pos, add: false }, showGaps: !!gaps }; }
  // benchmarks to compare with
  function benchH(us) {
    var B = { cm: ['💅', '1 cm', 'a fingernail wide'], m: ['🚶', '1 m', 'a big step'], 'in': ['👍', '1 inch', 'the top of a thumb'], ft: ['📏', '1 foot', 'a long ruler'] };
    return '<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px">' + us.map(function (k) { var b = B[k]; return '<div style="background:var(--paper,#fff);border:2px solid var(--line,#D5DCE4);border-radius:14px;padding:4px 10px;text-align:center;min-width:118px"><div style="font-size:24px;line-height:1.1">' + b[0] + ' <b>' + b[1] + '</b></div><small style="font-weight:700;color:var(--muted,#5A6573)">' + b[2] + '</small></div>'; }).join('') + '</div>';
  }
  // a locked number line with jumps from start (the end hidden unless shown), for "where does it end?"
  function lineNode(s, e, max, hideEnd) {
    if (!window.G23Line) return document.createElement('div');
    var L = G23Line({ start: s, max: max, jumps: [10, 1], zoom: true, hideValue: !!hideEnd, noMerge: !!hideEnd }), hops = [], n = e - s;
    for (var t = Math.floor(n / 10); t > 0; t--) hops.push(10); for (var o = n % 10; o > 0; o--) hops.push(1);
    L.show(hops); L.lock(); L.node.classList.add('pr-static'); if (hideEnd) L.node.classList.add('pr-hideend');
    return L.node;
  }

  /* ---------- tags and tips ---------- */
  function finish(q, det, tips) {
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; var t = det(v); return t && tips[t] ? t : 'count-error'; };
    q.tip = function (tag) { return tips[tag] || tips['count-error'] || ''; };
    q.tips = tips; q.tools = []; q.say = q.say || sp(q.text);
    if (!q.input) q.places = q.places || ['t', 'o'];
    return q;
  }
  function choiceQ(q, opts, R, keep) { // opts: [{ t, ok, tag }]
    opts = keep ? opts : shuffle(opts, R); q.input = 'choice'; q.choices = opts.map(function (o) { return String(o.t); }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true); q.opts = opts;
    return function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
  }
  function near(v, a) { return Math.abs(v - a) === 1; }
  // the level rules: level 1 shows the model, level 2 hides it behind a button, level 3 has no picture (or, when the
  // ruler itself is the question, the ruler with no help); a miss always brings a picture back
  function levelAudit(q, needsModel, picNative) {
    if (!q.explain || !q.explain.fig) return 'no model after a miss';
    if (needsModel && q.lv === 1 && (q.model !== 'shown' || !q.fig)) return 'level 1 should show the model';
    if (needsModel && q.lv === 2 && (q.model !== 'reveal' || !q.fig)) return 'level 2 should hide the model behind a button';
    if (q.lv === 3 && q.fig && !picNative) return 'level 3 should be symbols only';
    if (q.lv >= 3 && q.model !== 'none') return 'no help model at level ' + q.lv;
    return '';
  }

  /* ================= ZERO: the object starts at 0; read the end (cm, then inches) ================= */
  function zeroMake(lv, R) {
    var q = { fam: 'zero', lv: lv, claim: 'measure', model: modelFor(lv) };
    var unit = lv === 1 ? 'cm' : lv === 2 ? (R() < 0.7 ? 'cm' : 'in') : (R() < 0.6 ? 'cm' : 'in');
    var at1 = lv === 4 && R() < 0.6, s = at1 ? 1 : 0;
    var L = unit === 'in' ? ri(2, 5, R) : ri(lv === 1 ? 3 : 4, lv === 1 ? 8 : lv === 4 ? 13 : 11, R);
    var o = O(pick(OBJ, R), L), nm = pick(NAMES, R);
    q.kind = at1 ? 'zero-at1' : 'zero'; q.unit = unit; q.L = L; q.s = s; q.ans = L; q.key = 'z-' + o.name + L + unit + s;
    q.text = at1 ? nm + ' lined up the ' + o.name + ' with 1, not 0. How long is it' + (unit === 'in' ? ' in inches?' : ' in cm?')
      : unit === 'in' ? 'This ruler is in inches. How long is the ' + o.name + '?' : 'How long is the ' + o.name + ' in cm?';
    var main = function () { return F(plainCfg(o, unit, s)); }, model = function () { return F(cubeCfg(o, unit, s)); };
    setFig(q, main, model, 'Count the spaces with me');
    q.explain = { steps: at1 ? ['The ' + o.name + ' starts at 1 and ends at ' + (L + 1) + '.', 'The space from 0 to 1 is not under it.', 'Count the spaces: ' + u(L, unit) + '. Or take away: ' + (L + 1) + ' − 1 = ' + L + '.']
      : ['The ' + o.name + ' starts at 0.', 'It ends at ' + L + '.', 'Count the spaces under it: ' + u(L, unit) + '.'], fig: html(model) };
    return finish(q, function (v) { if (v === L + 1) return at1 ? 'start-at-1' : 'count-ticks'; if (near(v, L)) return 'slip'; return 'count-error'; }, {
      'start-at-1': 'It starts at 1, so the end number is 1 too many. Count the spaces under it: ' + L + '.',
      'count-ticks': 'Count the spaces, not the marks. From 0 to ' + L + ' there are ' + (L + 1) + ' marks but only ' + L + ' spaces.',
      'slip': 'So close! Put a finger on each space under the ' + o.name + ' and count again.',
      'count-error': 'Find where the ' + o.name + ' starts and ends. Then count the spaces in between.'
    });
  }
  function zeroAudit(q) {
    if (q.ans !== q.L) return 'zero answer';
    if (q.kind === 'zero-at1' ? q.s !== 1 : q.s !== 0) return 'zero start';
    return levelAudit(q, true, true);
  }

  /* ================= SPACES: a centimetre is a space, not a mark (choices) ================= */
  function marksList(a, b) { var out = []; for (var i = a; i <= b; i++) out.push(i); return out.join(', '); }
  function spacesMake(lv, R) {
    var q = { fam: 'spaces', lv: lv, claim: 'measure', model: modelFor(lv) }, nm = pick(NAMES, R), o = pick(OBJ, R);
    var form = lv === 4 ? 'offset' : R() < 0.6 ? 'marks' : 'howmany', L = ri(3, lv === 1 ? 6 : 8, R), s = form === 'offset' ? ri(2, 5, R) : 0, e = s + L;
    var ob = O(o, L);
    q.kind = 'spaces-' + form; q.L = L; q.s = s; q.key = 'sp-' + form + L + s + o[0];
    var det;
    if (form === 'marks') {
      q.text = (lv === 3 ? 'A ' + o[0] + ' lies along a ruler from 0 to ' + L + '. ' : '') + nm + ' counted the marks under the ' + o[0] + ': ' + marksList(0, L) + '. That is ' + (L + 1) + ' marks, so ' + nm + ' says ' + u(L + 1, 'cm') + '. How long is it really?';
      det = choiceQ(q, [{ t: u(L, 'cm'), ok: true }, { t: u(L + 1, 'cm'), tag: 'count-ticks' }, { t: u(L - 1, 'cm'), tag: 'count-error' }], R);
    } else if (form === 'howmany') {
      q.text = lv === 3 ? 'On a ruler, how many centimetre spaces are there from 0 to ' + L + '?' : 'The ' + o[0] + ' goes from 0 to ' + L + '. How many centimetre spaces are under it?';
      det = choiceQ(q, [{ t: L + ' spaces', ok: true }, { t: (L + 1) + ' spaces', tag: 'count-ticks' }, { t: (L - 1) + ' spaces', tag: 'count-error' }], R);
    } else {
      q.text = nm + ' counted the marks under the ' + o[0] + ' from ' + s + ' to ' + e + ': ' + (L + 1) + ' marks. So ' + nm + ' says ' + u(L + 1, 'cm') + '. Who is right?';
      det = choiceQ(q, [{ t: nm + ' is right: ' + u(L + 1, 'cm'), tag: 'count-ticks' }, { t: 'It is ' + u(L, 'cm') + ': count the spaces', ok: true }, { t: 'It is ' + u(e, 'cm') + ': the end number', tag: 'end-number' }], R, true);
    }
    var main = form === 'offset' ? function () { return F(plainCfg(ob, 'cm', s)); } : lv === 3 ? null : function () { return F(plainCfg(ob, 'cm', 0)); };
    var model = function () { return F(cubeCfg(ob, 'cm', s)); };
    setFig(q, main, model, 'Show me the spaces');
    q.explain = { steps: [s ? 'The ' + o[0] + ' starts at ' + s + ' and ends at ' + e + '.' : 'The first mark is 0: nothing is measured yet.', 'Each centimetre is a space between two marks.', 'There are ' + (L + 1) + ' marks but ' + L + ' spaces, so it is ' + u(L, 'cm') + '.'], fig: html(model) };
    return finish(q, det, {
      'count-ticks': 'Counting marks gives one too many. The first mark only shows where it starts. Count the spaces: ' + L + '.',
      'end-number': 'It does not start at 0, so the end number is not the length. Count the spaces from ' + s + ' to ' + e + ': ' + L + '.',
      'count-error': 'Put a finger on each space between two marks and count: there are ' + L + '.'
    });
  }
  function spacesAudit(q) {
    if (parseInt(q.choices[q.ans].replace(/^\D+/, ''), 10) !== q.L) return 'spaces answer';
    return levelAudit(q, q.kind !== 'spaces-offset', q.kind === 'spaces-offset');
  }

  /* ================= OFFSET: the object does not start at 0 ================= */
  function offsetMake(lv, R) {
    var q = { fam: 'offset', lv: lv, claim: 'offset', model: modelFor(lv) }, o = pick(OBJ, R), unit = 'cm', s, L, words = false;
    if (lv === 1) { s = ri(2, 5, R); L = ri(3, 7, R); }
    else if (lv === 2) { if (R() < 0.25) { unit = 'in'; s = ri(2, 3, R); L = ri(2, 4, R); } else { s = ri(2, 5, R); L = ri(3, 9, R); } }
    else if (lv === 3) { words = true; s = ri(2, 9, R); L = ri(3, 11, R); }
    else if (R() < 0.5) { s = ri(3, 8, R); L = ri(5, 11, R); }
    else { words = true; unit = 'm'; s = ri(11, 25, R); L = ri(12, 30, R); }
    var e = s + L, ob = O(o, L);
    q.kind = words ? 'offset-words' : 'offset-pic'; q.unit = unit; q.s = s; q.L = L; q.e = e; q.ans = L; q.key = 'of-' + o[0] + s + '-' + L + unit;
    if (unit === 'm') q.text = 'On a long tape at the Riyadh Boulevard, a rope starts at ' + s + ' m and ends at ' + e + ' m. How long is the rope?';
    else if (words) q.text = 'A ' + o[0] + ' lies along a ruler. It starts at ' + s + ' cm and ends at ' + e + ' cm. How long is it?';
    else q.text = (unit === 'in' ? 'This ruler is in inches. ' : '') + 'The ruler cannot slide. How long is the ' + o[0] + (unit === 'in' ? '?' : ' in cm?');
    var main = words ? null : function () { return F(plainCfg(ob, unit, s)); }, model = function () { return F(cubeCfg(ob, unit, s)); };
    setFig(q, main, model, 'Count the spaces with me');
    q.explain = { steps: ['It starts at ' + s + ', not 0.', 'Count the spaces from ' + s + ' to ' + e + '. Or take away: ' + e + ' − ' + s + ' = ' + L + '.', 'So it is ' + u(L, unit) + ' long, not ' + u(e, unit) + '.'],
      fig: unit === 'm' ? { line: { start: s, to: e, max: Math.ceil((e + 1) / 10) * 10 } } : html(model) };
    return finish(q, function (v) { if (v === e) return 'end-number'; if (v === L + 1) return 'count-ticks'; if (near(v, L)) return 'slip'; return 'count-error'; }, {
      'end-number': 'It does not start at 0, so ' + e + ' is where it ends, not how long it is. Count the spaces from ' + s + ', or take away ' + s + '.',
      'count-ticks': 'Count the spaces, not the marks. From ' + s + ' to ' + e + ' there are ' + L + ' spaces.',
      'slip': 'So close! Count the spaces from ' + s + ' to ' + e + ' again, or work out ' + e + ' − ' + s + '.',
      'count-error': 'Find the start, ' + s + ', and the end, ' + e + '. The length is the spaces in between: ' + e + ' − ' + s + '.'
    });
  }
  function offsetAudit(q) {
    if (q.e - q.s !== q.ans || q.s < 2) return 'offset answer';
    return levelAudit(q, q.lv <= 2, q.kind === 'offset-pic');
  }

  /* ================= UNITS: copies of a unit end to end, no gaps or overlaps ================= */
  var UN = [{ name: 'paper clip', plural: 'paper clips', kind: 'clip', len: 3 }, { name: 'paper clip', plural: 'paper clips', kind: 'clip', len: 4 }, { name: 'cube', plural: 'cubes', kind: 'cube', len: 2 }, { name: 'block', plural: 'blocks', kind: 'block', len: 4 }, { name: 'cube', plural: 'cubes', kind: 'cube', len: 1 }];
  function unitOf(len, R) { return pick(UN.filter(function (x) { return x.len === len; }), R); }
  var GAPS = [[2, 3, 1], [4, 3, 2], [3, 2, 3], [4, 2, 4], [2, 2, 2], [2, 3, 2], [3, 3, 3], [3, 4, 1], [2, 4, 2]];  // [unit, units laid, gap]
  var OVERS = [[3, 1, 4], [2, 1, 5], [4, 1, 5], [2, 1, 7], [3, 1, 7]];  // [unit, overlap, units laid]
  var UOBJ = [['ribbon', 'ribbon'], ['straw', 'stick'], ['pencil', 'pencil'], ['palm leaf', 'leaf'], ['marker', 'bar', '#3A7BD5'], ['twig', 'stick']];
  function unitsMake(lv, R) {
    var q = { fam: 'units', lv: lv, claim: 'units', model: modelFor(lv) }, nm = pick(NAMES, R), o = pick(UOBJ, R);
    var form = lv === 1 ? (R() < 0.5 ? 'count' : 'gaps') : lv === 2 ? pick(['count', 'gaps', 'over'], R) : lv === 3 ? pick(['gaps', 'over', 'compute'], R) : pick(['compute', 'compute', 'over'], R);
    var un, L, n, pos = [], k, det;
    q.kind = 'units-' + form;
    if (form === 'count') {
      un = pick(UN, R); n = ri(3, un.len === 1 ? 9 : Math.min(6, Math.floor(16 / un.len)), R); L = n * un.len;
      for (var i = 0; i < n; i++) pos.push(i * un.len);
      q.ans = n; q.text = 'The ' + un.plural + ' go end to end. How many ' + un.plural + ' long is the ' + o[0] + '?';
      det = function (v) { if (near(v, n)) return 'slip'; if (v === L) return 'count-error'; return 'count-error'; };
    } else if (form === 'gaps' || form === 'over') {
      var g = form === 'gaps' ? pick(GAPS, R) : pick(OVERS, R);
      un = unitOf(g[0], R);
      if (form === 'gaps') { k = g[1]; L = k * un.len + (k - 1) * g[2]; for (var a = 0; a < k; a++) pos.push(a * (un.len + g[2])); }
      else { k = g[2]; L = k * un.len - (k - 1) * g[1]; for (var b = 0; b < k; b++) pos.push(b * (un.len - g[1])); }
      n = L / un.len;
      var words = lv === 3, more = form === 'gaps';
      q.text = words ? nm + ' laid ' + k + ' ' + un.plural + ' along a ' + o[0] + (more ? ', with gaps between them' : ', but they overlap') + '. ' + nm + ' says it is ' + k + ' ' + un.plural + ' long. Do you agree?'
        : nm + ' says the ' + o[0] + ' is ' + k + ' ' + un.plural + ' long. Do you agree?';
      det = choiceQ(q, [{ t: 'Yes: it is ' + k + ' ' + un.plural, tag: 'gaps-overlaps' }, { t: 'No: there are gaps, so it is more than ' + k, ok: more, tag: 'gaps-overlaps' }, { t: 'No: they overlap, so it is fewer than ' + k, ok: !more, tag: 'gaps-overlaps' }], R, true);
    } else {
      un = pick(UN.filter(function (x) { return x.len > 1; }), R);
      if (lv === 4 && R() < 0.5) un = { name: 'eraser', plural: 'erasers', kind: 'block', len: 5 };
      n = ri(2, Math.floor((lv === 3 ? 12 : 20) / un.len), R); if (n < 2) n = 2; L = n * un.len;
      for (var c = 0; c < n; c++) pos.push(c * un.len);
      q.ans = n; q.text = 'A ' + o[0] + ' is ' + L + ' cm long. One ' + un.name + ' is ' + un.len + ' cm long. How many ' + un.plural + ', end to end, measure the ' + o[0] + '?';
      det = function (v) { if (near(v, n)) return 'slip'; return 'count-error'; };
    }
    var ob = O(o, L), right = []; for (var r = 0; r < n; r++) right.push(r * un.len);
    q.un = un; q.L = L; q.n = n; q.k = k; q.pos = pos; q.key = 'un-' + form + o[0] + L + un.kind + un.len + (k || '');
    var main = form === 'compute' || lv === 3 ? null : function () { return F(unitCfg(ob, un, pos, false)); };
    var model = form === 'count' ? main : form === 'compute' ? function () { return F(unitCfg(ob, un, right, false)); } : function () { return F(unitCfg(ob, un, pos, true)); };
    if (form === 'count') q.fig = html(main); else setFig(q, main, model, 'Show me the gaps');
    var counts = []; for (var t = 1; t <= n; t++) counts.push(t * un.len);
    q.explain = form === 'count' ? { steps: ['Each ' + un.name + ' starts where the one before ends.', 'Count them: ' + marksList(1, n) + '.', 'The ' + o[0] + ' is ' + n + ' ' + (n === 1 ? un.name : un.plural) + ' long.'], fig: html(main) }
      : form === 'compute' ? { steps: ['Lay the ' + un.plural + ' end to end, with no gaps.', 'Count by ' + un.len + 's up to ' + L + ': ' + counts.join(', ') + '.', 'That is ' + n + ' ' + un.plural + '.'], fig: html(model) }
      : { steps: [form === 'gaps' ? 'There are gaps between the ' + un.plural + ': nobody measured those parts.' : 'The ' + un.plural + ' overlap: some parts are measured twice.', 'Units go end to end, with no gaps and no overlaps.', 'End to end, the ' + o[0] + ' is ' + n + ' ' + un.plural + ', so ' + k + ' is ' + (form === 'gaps' ? 'too few.' : 'too many.')], fig: html(function () { return F(unitCfg(ob, un, pos, true)) + F(unitCfg(ob, un, right, false)); }) };
    return finish(q, det, {
      'gaps-overlaps': form === 'gaps' ? 'Look between the ' + un.plural + '. The gaps were not measured, so the ' + o[0] + ' is more than ' + k + ' ' + un.plural + ' long.' : 'Look where the ' + un.plural + ' overlap. Those parts were counted twice, so the ' + o[0] + ' is fewer than ' + k + ' ' + un.plural + ' long.',
      'slip': 'So close! Touch each ' + un.name + ' as you count.',
      'count-error': form === 'compute' ? 'Count by ' + un.len + 's until you reach ' + L + ': ' + counts.join(', ') + '. Count how many jumps.' : 'Count the ' + un.plural + ' one by one, from one end of the ' + o[0] + ' to the other.'
    });
  }
  function unitsAudit(q) {
    if (q.kind === 'units-count' || q.kind === 'units-compute') { if (q.ans * q.un.len !== q.L) return 'units count'; }
    else {
      var more = q.kind === 'units-gaps', reach = Math.max.apply(null, q.pos) + q.un.len;
      if (reach !== q.L || q.n * q.un.len !== q.L || (more ? q.n <= q.k : q.n >= q.k)) return 'units critique numbers';
      if (!/^No: /.test(q.choices[q.ans]) || (more ? !/gaps/.test(q.choices[q.ans]) : !/overlap/.test(q.choices[q.ans]))) return 'units critique answer';
      for (var i = 1; i < q.pos.length; i++) { var d = q.pos[i] - q.pos[i - 1]; if (more ? d <= q.un.len : d >= q.un.len) return 'units layout'; }
    }
    return levelAudit(q, q.kind !== 'units-count' && q.kind !== 'units-compute', q.kind === 'units-count');
  }

  /* ================= SIZE: a bigger unit gives a smaller number ================= */
  var PAIRS = [ // [small unit plural, big unit plural, object, range when given in small, range when given in big]
    ['cubes', 'paper clips', 'pencil case', [9, 15], [3, 6]], ['paper clips', 'pencils', 'desk', [20, 40], [4, 8]],
    ['centimetres', 'metres', 'bookshelf', [150, 300], [2, 4]], ['hand spans', 'big steps', 'classroom rug', [6, 12], [2, 5]],
    ['inches', 'feet', 'table', [30, 60], [3, 6]], ['cubes', 'hand spans', 'school book', [15, 25], [2, 3]]];
  function sizeFig() { return F({ unit: 'cm', objects: [{ name: 'ribbon', kind: 'ribbon', len: 12 }], repeatUnit: { name: 'paper clip', kind: 'clip', len: 3, units: [0, 3, 6, 9], add: false } }) + F({ unit: 'cm', objects: [{ name: 'ribbon', kind: 'ribbon', len: 12 }], repeatUnit: { name: 'cube', kind: 'cube', len: 1, count: 12, add: false } }); }
  function sizeMake(lv, R) {
    var q = { fam: 'size', lv: lv, claim: 'unit-size', model: modelFor(lv) }, nm = twoNames(R), det;
    var form = lv === 4 ? (R() < 0.6 ? 'times' : 'switch') : R() < 0.65 ? 'switch' : 'who';
    var P = pick(PAIRS, R);
    q.kind = 'size-' + form;
    if (form === 'switch') {
      var toSmall = R() < 0.5, N = toSmall ? ri(P[4][0], P[4][1], R) : ri(P[3][0], P[3][1], R), from = toSmall ? P[1] : P[0], to = toSmall ? P[0] : P[1];
      q.text = 'The ' + P[2] + ' is ' + N + ' ' + from + ' long. Measured again in ' + to + ', the number will be…';
      det = choiceQ(q, [{ t: 'More than ' + N, ok: toSmall, tag: 'bigger-unit-more' }, { t: 'Fewer than ' + N, ok: !toSmall, tag: 'bigger-unit-more' }, { t: 'Still ' + N, tag: 'bigger-unit-more' }], R, true);
      q.toSmall = toSmall; q.key = 'sz-s' + P[2] + N + toSmall;
      q.explain = { steps: [cap(P[1]) + ' are bigger than ' + P[0] + '.', 'The ' + P[2] + ' does not change. Only the unit changes.', toSmall ? 'Smaller units: we need more of them, so more than ' + N + '.' : 'Bigger units: we need fewer of them, so fewer than ' + N + '.'], fig: html(sizeFig) };
      q.tipText = 'Think of the ribbon: 4 long clips, or 12 small cubes. ' + (toSmall ? cap(P[0]) + ' are smaller, so it takes more of them.' : cap(P[1]) + ' are bigger, so it takes fewer of them.');
    } else if (form === 'who') {
      q.text = nm[0] + ' measures the ' + P[2] + ' in ' + P[1] + '. ' + nm[1] + ' measures it in ' + P[0] + '. Who gets the bigger number?';
      det = choiceQ(q, [{ t: nm[0], tag: 'bigger-unit-more' }, { t: nm[1], ok: true }, { t: 'They get the same number', tag: 'bigger-unit-more' }], R, true);
      q.key = 'sz-w' + P[2] + nm.join('');
      q.explain = { steps: [cap(P[0]) + ' are smaller than ' + P[1] + '.', 'Small units: we need many of them.', nm[1] + ' gets the bigger number.'], fig: html(sizeFig) };
      q.tipText = 'Small units fit more times. ' + nm[1] + ' uses ' + P[0] + ', the smaller unit, so ' + nm[1] + ' counts more.';
    } else {
      var n = ri(2, 6, R), k = ri(2, 5, R);
      if (n === k) k = k === 5 ? 4 : k + 1;
      q.ans = n * k; q.n = n; q.k = k; q.key = 'sz-t' + n + 'x' + k;
      q.text = 'A ribbon is ' + n + ' paper clips long. One paper clip is as long as ' + k + ' cubes. How many cubes long is the ribbon?';
      det = function (v) { if (v <= n) return 'bigger-unit-more'; if (near(v, n * k)) return 'slip'; return 'count-error'; };
      var cs = []; for (var j = 1; j <= n; j++) cs.push(j * k);
      q.explain = { steps: ['Each clip is ' + k + ' cubes long.', 'Count by ' + k + 's, once for each clip: ' + cs.join(', ') + '.', 'The ribbon is ' + n * k + ' cubes long. Smaller units, bigger number.'], fig: html(sizeFig) };
      q.tipText = 'Cubes are smaller than clips, so the number of cubes is bigger. Count by ' + k + 's, ' + n + ' times.';
    }
    if (form !== 'times') setFig(q, null, sizeFig, 'Show me a picture'); else q.fig = null;
    return finish(q, det || function () { return 'count-error'; }, {
      'bigger-unit-more': q.tipText, 'slip': 'So close! Count by ' + (q.k || 1) + 's again: one jump for each clip.',
      'count-error': q.tipText
    });
  }
  function sizeAudit(q) {
    if (q.kind === 'size-switch') { if (q.choices[q.ans].indexOf(q.toSmall ? 'More' : 'Fewer') !== 0) return 'size switch'; }
    else if (q.kind === 'size-who') { if (q.ans !== 1) return 'size who'; }
    else if (q.kind === 'size-times') { var s = 0; for (var i = 0; i < q.n; i++) s += q.k; if (s !== q.ans) return 'size times'; }
    return levelAudit(q, q.kind !== 'size-times', false);
  }

  /* ================= ESTIMATE: sensible units, tools and estimates ================= */
  var ITEMS = { // [name, value, verb]
    cm: [['pencil', 15, 'long'], ['crayon', 8, 'long'], ['eraser', 5, 'long'], ['shoe', 20, 'long'], ['school book', 25, 'long'], ['paper clip', 3, 'long'], ['spoon', 15, 'long'], ['water bottle', 20, 'tall'], ['glue stick', 9, 'long']],
    m: [['classroom door', 2, 'tall'], ['car', 4, 'long'], ['school bus', 12, 'long'], ['bed', 2, 'long'], ['classroom', 9, 'long'], ['date palm tree', 12, 'tall'], ['swimming pool', 25, 'long'], ['camel', 2, 'tall']],
    'in': [['pencil', 6, 'long'], ['school book', 10, 'long'], ['shoe', 8, 'long'], ['crayon', 3, 'long']],
    ft: [['classroom door', 7, 'tall'], ['car', 14, 'long'], ['bed', 6, 'long'], ['giraffe', 16, 'tall']]
  };
  function uw(n, k) { return k === 'in' ? (n === 1 ? 'inch' : 'inches') : k === 'ft' ? (n === 1 ? 'foot' : 'feet') : k; }
  function aOrAn(w) { return /^[aeiou]/.test(w) ? 'an ' + w : 'a ' + w; }
  function estimateMake(lv, R) {
    var q = { fam: 'estimate', lv: lv, claim: 'estimate', model: modelFor(lv) }, det, form, sys;
    form = lv === 1 ? pick(['about', 'tool'], R) : lv === 4 ? pick(['about', 'unit'], R) : pick(['about', 'unit', 'tool'], R);
    sys = lv === 4 ? (R() < 0.5 ? 'in' : 'ft') : (R() < 0.5 ? 'cm' : 'm');
    var it = pick(ITEMS[sys], R), V = it[1], other = { cm: 'm', m: 'cm', 'in': 'ft', ft: 'in' }[sys];
    q.kind = 'estimate-' + form; q.sys = sys; q.item = it[0]; q.key = 'es-' + form + it[0] + sys;
    if (form === 'about') {
      q.text = 'About how ' + it[2] + ' is ' + aOrAn(it[0]) + '?';
      det = choiceQ(q, [{ t: 'about ' + V + ' ' + uw(V, sys), ok: true }, { t: 'about ' + V + ' ' + uw(V, other), tag: 'unit-sense' }, { t: 'about ' + V * 10 + ' ' + uw(V * 10, sys), tag: 'unit-sense' }], R);
    } else if (form === 'unit') {
      var names = sys === 'cm' || sys === 'm' ? ['centimetres', 'metres'] : ['inches', 'feet'], big = sys === 'm' || sys === 'ft';
      q.text = 'Which unit would you use to measure how ' + it[2] + ' ' + aOrAn(it[0]) + ' is?';
      det = choiceQ(q, [{ t: cap(names[0]), ok: !big, tag: 'unit-sense' }, { t: cap(names[1]), ok: big, tag: 'unit-sense' }], R, true);
    } else {
      var long = sys === 'm';
      q.text = 'Which tool would you use to measure how ' + it[2] + ' ' + aOrAn(it[0]) + ' is?';
      det = choiceQ(q, [{ t: '📏 A 30 cm ruler', ok: !long, tag: 'unit-sense' }, { t: '🧵 A long measuring tape', ok: long, tag: 'unit-sense' }, { t: '⚖️ A weighing scale', tag: 'unit-sense' }], R, true);
    }
    var bs = lv === 4 ? ['in', 'ft'] : ['cm', 'm'];
    setFig(q, null, function () { return benchH(bs); }, 'Show me some benchmarks');
    var bm = { cm: 'a fingernail is about 1 cm wide', m: 'a big step is about 1 m', 'in': 'the top of a thumb is about 1 inch', ft: 'a long ruler is about 1 foot' }[sys];
    q.V = V;
    q.explain = { steps: ['Think of something you know: ' + bm + '.', cap(aOrAn(it[0])) + ' is about ' + V + ' ' + uw(V, sys) + ' ' + it[2] + '.', form === 'tool' ? (sys === 'm' ? 'A long thing needs a long tool: a measuring tape.' : 'A short thing fits a ruler.') : form === 'unit' ? 'So ' + (sys === 'cm' ? 'centimetres' : sys === 'm' ? 'metres' : sys === 'in' ? 'inches' : 'feet') + ' fit best.' : 'The other answers are far too long or too short.'],
      fig: html(function () { return benchH(bs); }) };
    return finish(q, det, {
      'unit-sense': 'Compare with something you know: ' + bm + '. ' + cap(aOrAn(it[0])) + ' is about ' + V + ' ' + uw(V, sys) + ' ' + it[2] + '.',
      'count-error': 'Compare with something you know: ' + bm + '.'
    });
  }
  function estimateAudit(q) {
    var c = q.choices[q.ans];
    if (q.kind === 'estimate-about' && c !== 'about ' + q.V + ' ' + uw(q.V, q.sys)) return 'estimate answer';
    if (q.kind === 'estimate-unit' && (q.sys === 'm' || q.sys === 'ft') !== /Metres|Feet/.test(c)) return 'unit answer';
    if (q.kind === 'estimate-tool' && (q.sys === 'm') !== /tape/.test(c)) return 'tool answer';
    return levelAudit(q, true, false);
  }

  /* ================= COMPARE: how much longer? ================= */
  function compareMake(lv, R) {
    var q = { fam: 'compare', lv: lv, claim: 'compare', model: modelFor(lv) }, ob = twoObj(R), A = ri(6, lv === 1 ? 10 : 12, R), B = ri(3, A - 2, R), sa = 0, sb = 0;
    if (lv === 4) { sa = ri(0, 3, R); do { sb = ri(0, 4, R); } while (sb === sa || Math.abs((sa + A) - (sb + B)) === A - B || Math.abs((sa + A) - (sb + B)) === A + B); }
    var a = { o: ob[0], len: A }, b = { o: ob[1], len: B }, D = A - B, endGap = Math.abs((sa + A) - (sb + B));
    q.kind = lv === 3 ? 'compare-words' : lv === 4 ? 'compare-offset' : 'compare-pic'; q.A = A; q.B = B; q.sa = sa; q.sb = sb; q.ans = D;
    q.key = 'cp-' + ob[0][0] + A + ob[1][0] + B + sa + sb;
    q.text = lv === 3 ? 'The ' + ob[0][0] + ' is ' + A + ' cm long. The ' + ob[1][0] + ' is ' + B + ' cm long. How much longer is the ' + ob[0][0] + '?'
      : lv === 4 ? 'They do not start at 0. How much longer is the ' + ob[0][0] + ' than the ' + ob[1][0] + ', in cm?' : 'How much longer is the ' + ob[0][0] + ' than the ' + ob[1][0] + ', in cm?';
    var main = lv === 3 ? null : function () { return F(twoCfg(a, b, sa, sb, false)); }, model = function () { return F(twoCfg(a, b, 0, 0, true)); };
    setFig(q, main, model, 'Line them up for me');
    q.explain = { steps: [(lv === 4 ? 'Find each length: ' : '') + 'the ' + ob[0][0] + ' is ' + A + ' cm and the ' + ob[1][0] + ' is ' + B + ' cm.', 'Line both up at 0. How much longer is the part of the ' + ob[0][0] + ' past the ' + ob[1][0] + '.', A + ' − ' + B + ' = ' + D + '. It is ' + D + ' cm longer.'], fig: html(model) };
    return finish(q, function (v) { if (v === A + B) return 'add-for-diff'; if (lv === 4 && v === endGap) return 'end-number'; if (near(v, D)) return 'slip'; return 'count-error'; }, {
      'add-for-diff': A + ' + ' + B + ' is both together. How much longer is the difference: the part that sticks out, ' + A + ' − ' + B + '.',
      'end-number': 'They do not start in the same place, so the ends do not tell you. Find each length first: ' + A + ' cm and ' + B + ' cm.',
      'slip': 'So close! Count the spaces past the end of the ' + ob[1][0] + ' again, or work out ' + A + ' − ' + B + '.',
      'count-error': 'How much longer means the part of the ' + ob[0][0] + ' past the ' + ob[1][0] + ': ' + A + ' − ' + B + '.'
    });
  }
  function compareAudit(q) {
    if (q.A - q.B !== q.ans || q.ans < 1) return 'compare answer';
    return levelAudit(q, q.lv <= 2, q.kind === 'compare-offset');
  }

  /* ================= END: where does it end? (start + length) ================= */
  function endMake(lv, R) {
    var q = { fam: 'end', lv: lv, claim: 'apply', model: modelFor(lv) }, o = pick(OBJ, R), back = false, unit = 'cm', s, L;
    if (lv <= 2) { s = ri(2, 6, R); L = ri(3, 9, R); }
    else if (lv === 3) { s = ri(2, 9, R); L = ri(4, 12, R); }
    else { unit = 'm'; s = ri(11, 25, R); L = ri(12, 30, R); back = R() < 0.4; }
    var e = s + L, max = unit === 'm' ? Math.ceil((e + 1) / 10) * 10 : 20;
    q.kind = back ? 'end-back' : 'end'; q.s = s; q.L = L; q.e = e; q.ans = back ? s : e; q.key = 'en-' + o[0] + s + '-' + L + back;
    q.text = unit === 'm' ? (back ? 'On a long tape at the Riyadh Boulevard, a rope ends at ' + e + ' m. It is ' + L + ' m long. Where does it start?' : 'On a long tape at the Riyadh Boulevard, a rope starts at ' + s + ' m. It is ' + L + ' m long. Where does it end?')
      : 'A ' + o[0] + ' starts at ' + s + ' on a ruler. It is ' + L + ' cm long. Where does it end?';
    if (lv === 1) q.fig = { line: { start: s, to: e, max: max, hideEnd: true } };
    else if (lv === 2) q.fig = reveal(null, function () { return lineNode(s, e, max, true); }, 'Show me a number line');
    q.explain = { steps: back ? ['It ends at ' + e + ' and is ' + L + ' long.', 'Count back ' + L + ' from ' + e + ': ' + e + ' − ' + L + ' = ' + s + '.', 'It starts at ' + s + ' m.'] : ['It starts at ' + s + '.', 'Count on ' + L + ' spaces: ' + s + ' + ' + L + ' = ' + e + '.', 'It ends at ' + e + '.'], fig: { line: { start: s, to: e, max: max } } };
    return finish(q, function (v) {
      if (back) { if (v === e + L) return 'count-error'; if (near(v, s)) return 'slip'; return 'count-error'; }
      if (v === L) return 'end-number'; if (v === e + 1) return 'count-ticks'; if (v === Math.abs(L - s)) return 'add-for-diff'; if (near(v, e)) return 'slip'; return 'count-error';
    }, {
      'end-number': L + ' is how long it is, not where it ends. It starts at ' + s + ', so count on ' + L + ' from ' + s + '.',
      'count-ticks': 'Count the spaces, not the marks. ' + s + ' + ' + L + ' = ' + e + '.',
      'add-for-diff': 'It starts at ' + s + ' and goes ' + L + ' further, so add: ' + s + ' + ' + L + '.',
      'slip': back ? 'So close! Count back ' + L + ' from ' + e + ' again.' : 'So close! Count on ' + L + ' from ' + s + ' again.',
      'count-error': back ? 'It ends at ' + e + '. Go back ' + L + ' to find the start: ' + e + ' − ' + L + '.' : 'Start at ' + s + ' and count on ' + L + ' spaces: ' + s + ' + ' + L + '.'
    });
  }
  function endAudit(q) {
    if (q.kind === 'end-back' ? q.e - q.L !== q.ans : q.s + q.L !== q.ans) return 'end answer';
    if (q.lv === 1 && !(q.fig && q.fig.line && q.fig.line.hideEnd)) return 'level 1 should show the line with the end hidden';
    if (q.lv === 2 && !(q.fig && q.fig.node)) return 'level 2 should hide the line behind a button';
    if (q.lv >= 3 && q.fig) return 'level ' + q.lv + ' should be symbols only';
    if (!q.explain.fig) return 'no model after a miss';
    return '';
  }

  /* ================= whiteboards: 600 x 340 ================= */
  function T(x, y, s, cls, style) { var o = { t: 'text', x: x, y: y, 'text-anchor': 'middle', cls: cls || 'lab', txt: String(s) }; if (style) o.style = style; return o; }
  function title(s) { return T(300, 40, s, s.length <= 22 ? 'big' : 'lab'); }
  function final(s, y) { return T(300, y || 322, s, s.length <= 20 ? 'big good' : 'lab good'); }
  function XS(M) { return function (v) { return Math.round(50 + v * 500 / M); }; }
  // a ruler from 0 to M: body, a mark at each whole number, the numbers
  function rulerInk(M, y) {
    var X = XS(M), ink = [{ t: 'rect', x: 36, y: y, width: 528, height: 54, rx: 6, cls: 'axis' }];
    for (var i = 0; i <= M; i++) { ink.push({ t: 'line', x1: X(i), y1: y, x2: X(i), y2: y + 18, cls: 'axis' }); ink.push(T(X(i), y + 42, i, 'tick')); }
    return ink;
  }
  function objInk(s, L, M, y, label, extra) {
    var X = XS(M), w = X(s + L) - X(s), ink = [{ t: 'rect', x: X(s), y: y, width: w, height: 34, rx: 8, cls: 'ring' + (extra ? ' ' + extra : '') }];
    if (label) ink.push(T(X(s) + w / 2, y + 25, label, 'small'));
    return ink;
  }
  function guideInk(s, L, M, y1, y2) { var X = XS(M); return [{ t: 'line', x1: X(s), y1: y1, x2: X(s), y2: y2, cls: 'axis' }, { t: 'line', x1: X(s + L), y1: y1, x2: X(s + L), y2: y2, cls: 'axis' }]; }
  // one hop under the ruler for each space, numbered
  function hopInk(s, L, M, y) {
    var X = XS(M), ink = [];
    for (var i = 0; i < L; i++) { var x1 = X(s + i), x2 = X(s + i + 1); ink.push({ t: 'path', d: 'M' + x1 + ' ' + y + ' Q' + Math.round((x1 + x2) / 2) + ' ' + (y + 30) + ' ' + x2 + ' ' + y, cls: 'hop' }); ink.push(T(Math.round((x1 + x2) / 2), y + 46, i + 1, 'tick', 'fill:#1D4E80;font-weight:700')); }
    return ink;
  }
  function otherNum(a, b, not, R) { var v; for (var g = 0; g < 30; g++) { v = ri(a, b, R); if (v !== not) return v; } return v; }
  // layout: title 40, object 66-100, ruler 112-166, hops 176-222, a line at 270, the answer at 322
  function rulerBoard(name, s, L, M, steps0) { return { obj: objInk(s, L, M, 66, name).concat(guideInk(s, L, M, 100, 112)), ruler: rulerInk(M, 112), hops: hopInk(s, L, M, 176) }; }
  var boards = {
    zero: function (q, R) {
      var at1 = q.kind === 'zero-at1', L = otherNum(4, 9, q.L, R), s = at1 ? 1 : 0, M = Math.max(10, s + L + 1), name = pick(OBJ, R)[0], nm = pick(NAMES, R), P = rulerBoard(name, s, L, M);
      var steps = [{ say: 'How long is the ' + name + '?' + (at1 ? ' It is lined up with 1.' : ''), ink: [title('How long is it?')].concat(P.obj, P.ruler) }];
      if (at1) steps.push({ say: 'It starts at 1, not 0. So the end number, ' + (L + 1) + ', is 1 too many.', ink: [T(300, 270, 'Not ' + (L + 1) + ' cm!', 'lab red')] });
      else steps.push({ say: 'It starts at 0. A centimetre is a space between two marks.', ink: [{ t: 'circle', cx: XS(M)(0), cy: 128, r: 14, cls: 'ring' }] });
      steps.push({ say: 'Count the spaces under it: ' + marksList(1, L) + '.', ink: P.hops });
      if (!at1) steps.push({ say: nm + ' counted the marks and got ' + (L + 1) + '. That counts the 0 mark too.', ink: [T(300, 270, nm + ': ' + (L + 1) + ' marks ✗', 'lab red')] });
      steps.push({ say: 'There are ' + L + ' spaces, so the ' + name + ' is ' + L + ' cm long.', ink: [final(L + ' cm')] });
      return { title: at1 ? 'Starting at 1' : 'Spaces, not marks', steps: steps };
    },
    offset: function (q, R) {
      var s = otherNum(2, 5, q.s, R), L = otherNum(3, 8, q.L, R), e = s + L, M = Math.max(10, e + 1), name = pick(OBJ, R)[0], P = rulerBoard(name, s, L, M);
      return { title: 'Not starting at 0', steps: [
        { say: 'The ruler cannot slide. How long is the ' + name + '?', ink: [title('How long is it?')].concat(P.obj, P.ruler) },
        { say: 'It starts at ' + s + ', not 0. So the end number, ' + e + ', is not its length.', ink: [T(170, 270, 'Not ' + e + ' cm!', 'lab red')] },
        { say: 'Count the spaces from ' + s + ' to ' + e + ': ' + marksList(1, L) + '.', ink: P.hops },
        { say: 'Or take away the start: ' + e + ' − ' + s + ' = ' + L + '.', ink: [T(430, 270, e + ' − ' + s + ' = ' + L, 'lab')] },
        { say: 'The ' + name + ' is ' + L + ' cm long.', ink: [final(L + ' cm')] }] };
    },
    spaces: function (q, R) { return q.kind === 'spaces-offset' ? boards.offset(q, R) : boards.zero(q, R); },
    units: function (q, R) {
      var gapsForm = q.kind !== 'units-over', g = gapsForm ? pick(GAPS.filter(function (x) { return !q.un || x[0] !== q.un.len || x[1] !== q.k; }), R) : pick(OVERS.filter(function (x) { return !q.un || x[0] !== q.un.len || x[2] !== q.k; }), R);
      var ul = g[0], k = gapsForm ? g[1] : g[2], L = gapsForm ? k * ul + (k - 1) * g[2] : k * ul - (k - 1) * g[1], n = L / ul, X = XS(L), un = unitOf(ul, R), nm = pick(NAMES, R), pos = [];
      for (var i = 0; i < k; i++) pos.push(gapsForm ? i * (ul + g[2]) : i * (ul - g[1]));
      var bad = [], good = [], nums = [];
      pos.forEach(function (p, j) { bad.push({ t: 'rect', x: X(p), y: 118 + (gapsForm ? 0 : (j % 2) * 10), width: X(p + ul) - X(p), height: 30, rx: 8, cls: 'ring' }); });
      for (var j = 0; j < n; j++) { good.push({ t: 'rect', x: X(j * ul), y: 214, width: X((j + 1) * ul) - X(j * ul), height: 30, rx: 8, cls: 'ring' }); nums.push(T(Math.round((X(j * ul) + X((j + 1) * ul)) / 2), 236, j + 1, 'tick', 'fill:#1D4E80;font-weight:700')); }
      var marks = [];
      if (gapsForm) for (var a = 1; a < k; a++) marks.push({ t: 'line', x1: X(pos[a - 1] + ul) + 4, y1: 133, x2: X(pos[a]) - 4, y2: 133, cls: 'cross' });
      else for (var b = 1; b < k; b++) marks.push({ t: 'line', x1: X(pos[b]), y1: 112, x2: X(pos[b - 1] + ul), y2: 112, cls: 'cross' });
      return { title: 'End to end', steps: [
        { say: nm + ' measured a ribbon with ' + un.plural + ' and says it is ' + k + ' long. Is that right?', ink: [T(300, 40, nm + ': ' + k + ' ' + un.plural + '?', 'lab')].concat(objInk(0, L, L, 66, 'ribbon'), bad) },
        { say: gapsForm ? 'Look at the gaps. Nobody measured those parts.' : 'Look where they overlap. Those parts are measured twice.', ink: marks.concat([T(300, 186, gapsForm ? 'gaps ✗' : 'overlaps ✗', 'lab red')]) },
        { say: 'Lay them end to end, starting right at the end of the ribbon.', ink: good },
        { say: 'Count them: ' + marksList(1, n) + '.', ink: nums },
        { say: 'The ribbon is ' + n + ' ' + un.plural + ' long, ' + (gapsForm ? 'not ' + k + '. Gaps made the number too small.' : 'not ' + k + '. Overlaps made the number too big.'), ink: [final(n + ' ' + un.plural)] }] };
    },
    size: function (q, R) {
      var opts = [[8, 4, 2], [12, 4, 2], [12, 6, 3], [10, 5, 1], [8, 2, 1], [12, 3, 1]], o; do { o = pick(opts, R); } while (q.n && q.k && o[0] / o[1] === q.n && o[1] / o[2] === q.k);
      var L = o[0], big = o[1], small = o[2], X = XS(L), rowB = [], rowS = [], nb = L / big, ns = L / small;
      for (var i = 0; i < nb; i++) rowB.push({ t: 'rect', x: X(i * big), y: 120, width: X((i + 1) * big) - X(i * big), height: 30, rx: 8, cls: 'ring' });
      for (var j = 0; j < ns; j++) rowS.push({ t: 'rect', x: X(j * small), y: 206, width: X((j + 1) * small) - X(j * small), height: 30, rx: 6, cls: 'ring' });
      return { title: 'Bigger unit, smaller number', steps: [
        { say: 'One ribbon. Let us measure it two ways.', ink: [title('The same ribbon')].concat(objInk(0, L, L, 66, 'ribbon')) },
        { say: 'With long blocks: ' + nb + ' of them.', ink: rowB.concat([T(300, 178, nb + ' long blocks', 'lab')]) },
        { say: 'With short blocks: ' + ns + ' of them.', ink: rowS.concat([T(300, 268, ns + ' short blocks', 'lab')]) },
        { say: 'The ribbon did not change. Bigger units, fewer of them. Smaller units, more of them.', ink: [final('big unit, small number', 322)] }] };
    },
    estimate: function (q, R) {
      var sys = q.sys, it; do { it = pick(ITEMS[sys], R); } while (it[0] === q.item);
      var V = it[1], W = 440, unitW = Math.max(3, Math.round(W / V)), bm = { cm: ['1 cm', 'a fingernail'], m: ['1 m', 'a big step'], 'in': ['1 inch', 'a thumb top'], ft: ['1 foot', 'a long ruler'] }[sys];
      var other = { cm: 'm', m: 'cm', 'in': 'ft', ft: 'in' }[sys], nm = pick(NAMES, R), marks = [];
      for (var i = 1; i < V && V <= 30; i++) marks.push({ t: 'line', x1: 80 + Math.round(i * W / V), y1: 150, x2: 80 + Math.round(i * W / V), y2: 170, cls: 'axis' });
      return { title: 'About how ' + it[2] + '?', steps: [
        { say: 'About how ' + it[2] + ' is ' + aOrAn(it[0]) + '?', ink: [title('About how ' + it[2] + '?'), T(300, 100, cap(aOrAn(it[0])), 'lab')] },
        { say: 'Use something you know: ' + bm[1] + ' is about ' + bm[0] + '.', ink: [{ t: 'rect', x: 80, y: 190, width: unitW, height: 26, rx: 4, cls: 'ring' }, T(300, 244, bm[0] + ' ≈ ' + bm[1], 'small')] },
        { say: 'How many of those fit along it? About ' + V + '.', ink: [{ t: 'line', x1: 80, y1: 160, x2: 80 + W, y2: 160, cls: 'axis' }].concat(marks, [T(300, 140, 'about ' + V + ' of them', 'small')]) },
        { say: nm + ' said ' + V + ' ' + uw(V, other) + '. That is far ' + (sys === 'cm' || sys === 'in' ? 'too long.' : 'too short.'), ink: [T(300, 276, nm + ': ' + V + ' ' + uw(V, other) + ' ✗', 'lab red')] },
        { say: 'So ' + aOrAn(it[0]) + ' is about ' + V + ' ' + uw(V, sys) + ' ' + it[2] + '.', ink: [final('about ' + V + ' ' + uw(V, sys))] }] };
    },
    compare: function (q, R) {
      var A = otherNum(7, 12, q.A, R), B = ri(3, A - 2, R), M = Math.max(10, A + 1), X = XS(M), ob = twoObj(R), nm = pick(NAMES, R);
      return { title: 'How much longer?', steps: [
        { say: 'How much longer is the ' + ob[0][0] + ' than the ' + ob[1][0] + '?', ink: [title('How much longer?')].concat(objInk(0, A, M, 60, ob[0][0]), objInk(0, B, M, 104, ob[1][0]), rulerInk(M, 150)) },
        { say: 'Both start at 0. The ' + ob[0][0] + ' is ' + A + ' cm and the ' + ob[1][0] + ' is ' + B + ' cm.', ink: [{ t: 'line', x1: X(B), y1: 60, x2: X(B), y2: 150, cls: 'axis' }] },
        { say: 'How much longer is the part that sticks out past the ' + ob[1][0] + '.', ink: hopInk(B, A - B, M, 212) },
        { say: nm + ' added: ' + A + ' + ' + B + ' = ' + (A + B) + '. That is both together, not the difference.', ink: [T(300, 290, nm + ': ' + A + ' + ' + B + ' ✗', 'lab red')] },
        { say: A + ' − ' + B + ' = ' + (A - B) + '. The ' + ob[0][0] + ' is ' + (A - B) + ' cm longer.', ink: [final(A + ' − ' + B + ' = ' + (A - B) + ' cm')] }] };
    },
    end: function (q, R) {
      var s = otherNum(2, 5, q.s, R), L = otherNum(3, 8, q.L, R), e = s + L, M = Math.max(10, e + 1), X = XS(M), name = pick(OBJ, R)[0];
      return { title: 'Where does it end?', steps: [
        { say: 'A ' + name + ' starts at ' + s + '. It is ' + L + ' cm long. Where does it end?', ink: [title('Starts at ' + s + ', ' + L + ' cm long')].concat(rulerInk(M, 112), [{ t: 'circle', cx: X(s), cy: 100, r: 8, cls: 'dotmark' }]) },
        { say: 'Count on ' + L + ' spaces from ' + s + ': ' + marksList(1, L) + '.', ink: hopInk(s, L, M, 176) },
        { say: 'Or add: ' + s + ' + ' + L + ' = ' + e + '.', ink: objInk(s, L, M, 66, name).concat([T(300, 270, s + ' + ' + L + ' = ' + e, 'lab')]) },
        { say: 'It ends at ' + e + '.', ink: [final('It ends at ' + e)] }] };
    }
  };
  // check a board stays inside the 600 x 340 board (text width estimated) and has 3-6 steps
  function boardAudit(B) {
    if (B.steps.length < 3 || B.steps.length > 6) return B.steps.length + ' steps';
    var size = { big: 46, lab: 28, small: 22, tick: 20 };
    for (var s = 0; s < B.steps.length; s++) for (var k = 0; k < B.steps[s].ink.length; k++) {
      var sh = B.steps[s].ink[k], bad = false;
      if (sh.t === 'rect') bad = sh.x < 0 || sh.y < 0 || sh.x + sh.width > 600 || sh.y + sh.height > 340 || sh.width <= 0;
      else if (sh.t === 'line') bad = [sh.x1, sh.x2].some(function (x) { return x < 0 || x > 600; }) || [sh.y1, sh.y2].some(function (y) { return y < 0 || y > 340; });
      else if (sh.t === 'circle') bad = sh.cx - sh.r < 0 || sh.cx + sh.r > 600 || sh.cy - sh.r < 0 || sh.cy + sh.r > 340;
      else if (sh.t === 'path') { var nums = sh.d.match(/-?\d+(\.\d+)?/g).map(Number); for (var j = 0; j < nums.length; j += 2) if (nums[j] < 0 || nums[j] > 600 || nums[j + 1] < 0 || nums[j + 1] > 340) bad = true; }
      else if (sh.t === 'text') { var fs = size[(sh.cls || 'lab').split(' ')[0]] || 30, w = String(sh.txt).length * fs * 0.5; bad = sh.x - w / 2 < 0 || sh.x + w / 2 > 600 || sh.y - fs * 0.75 < 0 || sh.y > 340; }
      if (bad) return 'shape outside the board: ' + JSON.stringify(sh);
    }
    return '';
  }

  var fam = {
    zero: { make: zeroMake, audit: zeroAudit }, spaces: { make: spacesMake, audit: spacesAudit }, offset: { make: offsetMake, audit: offsetAudit },
    units: { make: unitsMake, audit: unitsAudit }, size: { make: sizeMake, audit: sizeAudit }, estimate: { make: estimateMake, audit: estimateAudit },
    compare: { make: compareMake, audit: compareAudit }, end: { make: endMake, audit: endAudit }
  };
  Object.keys(fam).forEach(function (k) { fam[k].board = boards[k]; });
  // every wrong answer's tag has a tip, and no text or tip has an em dash
  function tagAudit(q) {
    var tips = q.tips || {};
    for (var t in tips) if (/—/.test(tips[t])) return 'em dash in tip ' + t;
    if (/—/.test(q.text) || q.explain.steps.some(function (s) { return /—/.test(s); })) return 'em dash in text';
    return '';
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
  window.G23MeLength = { lev: lev, fresh: fresh, boardAudit: boardAudit, fam: fam, skill: skill, tagAudit: tagAudit };
})();
