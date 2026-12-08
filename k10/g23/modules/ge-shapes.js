/* Module: Sorting shapes by their attributes (ge-shapes, Grades 2–3, 2.G.1 and 3.G.1).
   Tools: C10 geoboard and shape sort (g23/shapes.js): stretch a band on pegs to draw a shape with given attributes, move
   corners to turn a square, sort shape cards into boxes or a Venn diagram (rectangles and rhombuses: squares are both).
   Shapes are named by their sides and corners, never by size or by which way they are turned; quadrilaterals include
   rhombuses, rectangles and squares, and a square belongs to every one of those families.
   The detective separates: a turned square is "a diamond, not a square", a square is not a rectangle (one name per
   shape), triangles must point up or have equal sides, a shape's name depends on its size or how it is turned, and
   counting sides and corners inconsistently. Contexts: Islamic geometric tile patterns in a Riyadh courtyard, souq
   windows, the Riyadh Metro; a tile maker in Granada, a gift box in Tokyo and a desert camping tent for transfer.
   Side and corner counts are computed from each shape's own corner list; tool answers are checked by the tool's own
   model in g23/tools/validate.js. */
(function () {
  var S = G23.S;
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  function words(n) { return NUM[n] || String(n); }
  function spoken(cap) {
    return cap.replace(/souq/g, 'sook').replace(/kashta/g, 'KASH-ta').replace(/\d+/g, function (n) { return words(+n); }).replace(/ {2,}/g, ' ').trim();
  }
  function T(cap, sp) { var s = sp || spoken(cap); return s === cap ? S(cap) : S(cap, s); }
  // rotate the choices so the right one moves; tags[j] is the misconception behind original choice j
  function cyc(list, k) { var n = list.length, out = []; for (var i = 0; i < n; i++) out.push(list[(i - k + n * 3) % n]); return { choices: out, ans: k % n, orig: function (i) { return (i - k + n * 3) % n; } }; }

  /* ---------- shapes (corner lists; y goes down the screen) ---------- */
  function rot(pts, deg) {
    var a = deg * Math.PI / 180, cx = 0, cy = 0; pts.forEach(function (p) { cx += p[0]; cy += p[1]; }); cx /= pts.length; cy /= pts.length;
    return pts.map(function (p) { var x = p[0] - cx, y = p[1] - cy; return [Math.round((cx + x * Math.cos(a) - y * Math.sin(a)) * 1000) / 1000, Math.round((cy + x * Math.sin(a) + y * Math.cos(a)) * 1000) / 1000]; });
  }
  function ngon(n, r, start) { var o = []; for (var i = 0; i < n; i++) { var a = (start + i * 360 / n) * Math.PI / 180; o.push([Math.round((r + r * Math.cos(a)) * 1000) / 1000, Math.round((r + r * Math.sin(a)) * 1000) / 1000]); } return o; }
  var SQ = [[0, 0], [2, 0], [2, 2], [0, 2]], TSQ = [[1, 0], [2, 1], [1, 2], [0, 1]], RECT = [[0, 0], [3, 0], [3, 1.4], [0, 1.4]], TRECT = [[0, 1], [1, 0], [3, 2], [2, 3]];
  var RH = [[0, 0], [2, 0], [3, 1.732], [1, 1.732]], RH2 = [[1, 0], [1.6, 1.5], [1, 3], [0.4, 1.5]], PAR = [[0.8, 0], [3, 0], [2.2, 1.4], [0, 1.4]];
  var TRAP = [[1, 0], [2.2, 0], [3, 1.4], [0, 1.4]], KITE = [[1, 0], [2, 1], [1, 3], [0, 1]];
  var TRI_UP = [[0, 1.732], [2, 1.732], [1, 0]], TRI_DOWN = [[0, 0], [3, 0], [1, 2.2]], TRI_THIN = [[0, 0.4], [3.4, 0], [0.6, 1.3]], TRI_RIGHT = [[0, 0], [0, 2.4], [1.4, 2.4]];
  var PENT = [[0, 1], [1, 0], [2, 1], [2, 2.4], [0, 2.4]], HEX = ngon(6, 1, 0), OCT = ngon(8, 1, 22.5);
  var LHEX = [[0, 0], [1, 0], [1, 2], [2.4, 2], [2.4, 3], [0, 3]], ARROW = [[0, 1], [1.6, 1], [1.6, 0], [3, 1.5], [1.6, 3], [1.6, 2], [0, 2]];
  var CROSS = [[1, 0], [2, 0], [2, 1], [3, 1], [3, 2], [2, 2], [2, 3], [1, 3], [1, 2], [0, 2], [0, 1], [1, 1]];

  /* ---------- pictures (the browser has G23Fig; the validator gets an empty picture) ---------- */
  function shp(pts, o) { return window.G23Fig && G23Fig.shape ? G23Fig.shape(Object.assign({ pts: pts, px: 150 }, o || {})) : ''; }
  function gbf(o) { return window.G23Fig && G23Fig.geoboard ? G23Fig.geoboard(o) : ''; }
  function box(inner) { return '<div style="display:flex;gap:14px;justify-content:center;align-items:flex-end;flex-wrap:wrap;background:var(--paper);border:2px solid var(--line);border-radius:16px;padding:10px">' + inner + '</div>'; }
  function cell(html, lab) { return '<div style="text-align:center">' + html + (lab ? '<b style="display:block;font-size:19px">' + lab + '</b>' : '') + '</div>'; }
  function one(pts, o) { return { html: box(shp(pts, o)) }; }
  function row(list, px) { return { html: box(list.map(function (s) { return cell(shp(s[0], Object.assign({ px: px || 110 }, s[2] || {})), s[1]); }).join('')) }; }
  function numLabels(n, upto) { var a = []; for (var i = 0; i < n; i++) a.push(i < upto ? String(i + 1) : ''); return a; }
  // a solid, drawn in plain lines (no names, no counts)
  var SOLID = {
    cube: { faces: 6, face: 'square', svg: '<svg viewBox="0 0 140 130" width="170" height="158" aria-hidden="true"><g fill="#F6E2B3" stroke="#6B4608" stroke-width="3" stroke-linejoin="round"><polygon points="20,40 90,40 90,110 20,110"/><polygon points="20,40 50,15 120,15 90,40" fill="#FBEFD0"/><polygon points="90,40 120,15 120,85 90,110" fill="#E8C98A"/></g><g stroke="#6B4608" stroke-width="2" stroke-dasharray="5 5" fill="none"><polyline points="20,110 50,85 120,85"/><line x1="50" y1="15" x2="50" y2="85"/></g></svg>' },
    tent: { faces: 5, tri: 2, svg: '<svg viewBox="0 0 170 120" width="200" height="141" aria-hidden="true"><g stroke="#6B4608" stroke-width="3" stroke-linejoin="round"><polygon points="15,105 55,30 95,105" fill="#F6E2B3"/><polygon points="55,30 125,15 165,90 95,105" fill="#E8C98A"/></g><g stroke="#6B4608" stroke-width="2" stroke-dasharray="5 5" fill="none"><polyline points="15,105 85,90 165,90"/><line x1="85" y1="90" x2="125" y2="15"/></g></svg>' }
  };

  /* ---------- on my own ---------- */
  // name: what is this shape? choice 0 is right; tags name the misconception behind each other choice
  function nameItem(pts, say, opts, k, extra) {
    var c = cyc(opts.map(function (o) { return o[0]; }), k);
    return Object.assign({ group: 'name', dim: 'concept', claim: 'name', kind: 'choose', fig: one(pts), choices: c.choices, ans: c.ans, say: T(say),
      detect: function (i) { var j = c.orig(i); return j === 0 ? [] : [opts[j][1] || 'slip']; } }, extra || {});
  }
  function sizeItem(k) {
    var c = cyc(['Yes: both have 6 sides', 'No: only the big one', 'No: only the small one'], k);
    return { group: 'name', dim: 'concept', claim: 'name', kind: 'choose', fig: row([[HEX, 'A', { px: 170 }], [rot(HEX, 15), 'B', { px: 60 }]]), choices: c.choices, ans: c.ans,
      say: T('Noura drew a big shape and a tiny one. ~~ Are both hexagons?'), detect: function (i) { return c.orig(i) === 0 ? [] : ['size-orientation']; } };
  }
  function microTurned() {
    return { group: 'name', dim: 'concept', support: true, micro: true, microFor: ['turned-diamond'], screens: [
      { kind: 'talk', fig: row([[SQ, ''], [TSQ, '']], 120), say: T('Both are squares. ~ 4 equal sides, ~ 4 right angles. ~ Turning a square does not change it. ~ "Diamond" is not a maths name.') },
      { kind: 'tool', tool: 'geoboard', cfg: { size: 5, readout: 'live', showLengths: 'hide', start: [[1, 1], [3, 1], [3, 3], [1, 3]] },
        check: function (st) { return !!st && st.closed && st.kind === 'square' && st.diagonals === 4; }, example: { pts: [[2, 0], [4, 2], [2, 4], [0, 2]] },
        say: T('Move the corners ~ to make a turned square.'), diag: function (st) { return st && st.kind === 'square' ? T('That square sits flat. ~ Turn it: ~ no side straight across.') : T('Check: ~ 4 equal sides ~ and 4 right angles.'); },
        done: T('A turned square ~ is still a square.') }
    ] };
  }
  function microProto() {
    return { group: 'name', dim: 'concept', support: true, micro: true, microFor: ['prototype-triangle', 'size-orientation'], screens: [
      { kind: 'talk', fig: row([[TRI_UP, ''], [TRI_DOWN, ''], [TRI_THIN, ''], [TRI_RIGHT, '', { px: 70 }]], 100),
        say: T('All of these are triangles. ~ 3 straight sides, ~ 3 corners. ~ Big or small, ~ any way up.') },
      { kind: 'choose', fig: row([[TRI_UP, 'A'], [rot(TRI_THIN, 70), 'B'], [TRI_DOWN, 'C', { px: 70 }]], 100), say: T('Which of these are triangles?'), choices: ['All three', 'Only A', 'Only A and C'], ans: 0,
        hint: T('Count the sides of each one.'), right: T('Yes! ~ Each has 3 sides.') }
    ] };
  }

  // count: how many sides (or corners)? the answer is the length of the shape's own corner list
  function countItem(pts, what, say, k, support) {
    var n = pts.length, c = cyc([String(n), String(n + 1), String(n - 1)], k);
    var it = { group: 'count', dim: 'procedure', claim: 'attributes', kind: 'choose', fig: one(pts, { px: 170 }), choices: c.choices, ans: c.ans, data: { n: n }, say: T(say),
      detect: function (i) { return c.orig(i) === 0 ? [] : ['count-sides']; } };
    if (support) { it.support = true; it.fig = one(pts, { px: 170, labels: numLabels(n, 2) }); it.say = T('Start at side 1, ~ then 2. ~ Keep going around once. ~~ How many ' + what + '?'); }
    return it;
  }
  function microCount() {
    var n = LHEX.length;
    return { group: 'count', dim: 'procedure', support: true, micro: true, microFor: ['count-sides'], screens: [
      { kind: 'talk', fig: one(HEX, { px: 170, labels: numLabels(6, 6) }), say: T('Start at one side. ~ Count around once, ~ then stop: ~ 6 sides. ~ A shape has as many corners as sides.') },
      { kind: 'choose', fig: one(LHEX, { px: 170, labels: numLabels(n, 1) }), say: T('Now you count. ~ How many corners?'), choices: [String(n), String(n + 2), String(n - 2)], ans: 0, data: { n: n },
        hint: T('Count the sides around once. ~ Corners match sides.'), right: T('Yes! ~ ' + n + ' sides ~ and ' + n + ' corners.') }
    ] };
  }

  // draw: stretch a band to make a shape with given attributes
  function drawItem(sides, rightAngles, say, example, support) {
    var it = { group: 'draw', dim: 'procedure', claim: 'draw', kind: 'tool', tool: 'geoboard', cfg: { size: 5, readout: support ? 'live' : 'toggle', showLengths: 'hide' },
      check: function (st) { return !!st && st.closed && st.simple && st.sides === sides && (rightAngles == null || st.rightAngles === rightAngles); }, example: { pts: example },
      detect: function (st) { if (!st || st.sides === undefined || !st.closed) return ['slip']; return Math.abs(st.sides - sides) === 1 ? ['count-sides'] : ['slip']; },
      diag: function (st) { if (!st.closed) return T('Close the band: ~ tap the first peg again.'); if (st.sides !== sides) return T('Count your sides. ~ You need ' + sides + '.'); return T('Count the right angles. ~ You need ' + rightAngles + '.'); },
      say: T(say) };
    if (support) { it.support = true; it.say = T(say + ' ~ Watch the facts box.'); }
    return it;
  }
  // more than one way: a square that sits flat, then a turned square
  function squareTwoWays() {
    function scr(turned, say, ex) {
      return { kind: 'tool', tool: 'geoboard', cfg: { size: 5, readout: 'toggle', showLengths: 'hide' },
        check: function (st) { return !!st && st.closed && st.kind === 'square' && (turned ? st.diagonals === 4 : st.diagonals === 0); }, example: { pts: ex },
        detect: function (st) { if (!st || st.sides === undefined || !st.closed) return ['slip']; if (turned && st.kind === 'square') return ['turned-diamond']; return Math.abs(st.sides - 4) === 1 ? ['count-sides'] : ['slip']; },
        diag: function (st) { return st.kind === 'square' ? (turned ? T('That one sits flat. ~ Turn it.') : T('Make it sit flat.')) : T('Check: ~ 4 equal sides ~ and 4 right angles.'); }, say: T(say) };
    }
    return { group: 'draw', dim: 'flexible', claim: 'draw', screens: [
      scr(false, 'Make a square ~ that sits flat.', [[1, 1], [3, 1], [3, 3], [1, 3]]),
      scr(true, 'Now make a square ~ a different way: ~ turned.', [[1, 0], [3, 1], [2, 3], [0, 2]])
    ] };
  }
  function microDraw() {
    return { group: 'draw', dim: 'procedure', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: box(gbf({ pts: [[0, 1], [2, 0], [4, 1], [3, 4], [1, 4]], size: 5 })) }, say: T('Tap a peg for each corner. ~ 5 corners make 5 sides. ~ Tap the first peg again to close it.') },
      { kind: 'tool', tool: 'geoboard', cfg: { size: 5, readout: 'live', showLengths: 'hide' }, check: function (st) { return !!st && st.closed && st.simple && st.sides === 5; }, example: { pts: [[0, 1], [2, 0], [4, 1], [3, 4], [1, 4]] },
        say: T('Make a pentagon: ~ 5 sides.'), diag: function (st) { return !st.closed ? T('Close the band: ~ tap the first peg again.') : T('Count the sides. ~ You need 5.'); }, done: T('5 corners, ~ 5 sides: ~ a pentagon.') }
    ] };
  }

  // family: quadrilaterals share attributes (3.G.1)
  var VENN6 = [{ id: 'sq', pts: SQ }, { id: 'tsq', pts: TSQ }, { id: 'rect', pts: RECT }, { id: 'trect', pts: TRECT }, { id: 'rh', pts: RH }, { id: 'par', pts: PAR }];
  var RR = [{ id: 'r', label: 'Rectangles', test: 'rectangle' }, { id: 'h', label: 'Rhombuses', test: 'rhombus' }];
  function famDetect(st) {
    if (!st || !st.placed) return ['slip'];
    var p = st.placed, has = function (id, b) { return Array.isArray(p[id]) && p[id].indexOf(b) >= 0; };
    if (p.sq && (!has('sq', 'r') || !has('sq', 'h'))) return ['square-not-rect'];
    if (p.tsq && p.sq && (has('tsq', 'r') !== has('sq', 'r') || has('tsq', 'h') !== has('sq', 'h'))) return ['turned-diamond'];
    if (p.trect && !has('trect', 'r')) return ['size-orientation'];
    return ['slip'];
  }
  function vennItem(shapes, example, say, support) {
    var it = { group: 'family', dim: 'concept', claim: 'quad', kind: 'tool', tool: 'shapesort', cfg: { shapes: shapes, bins: RR, multi: true, readout: support ? 'live' : 'toggle' },
      check: function (st) { return !!st && st.correct; }, example: { placed: example }, detect: famDetect,
      diag: function (st) { return st.unplaced && st.unplaced.length ? T('Place every card first.') : T('Look again. ~ Some shapes fit in both circles.'); }, say: T(say) };
    if (support) { it.support = true; it.say = T('The clues show sides and right angles. ~ Sort the shapes. ~ Some go in both.'); }
    return it;
  }
  function quadSort() {
    var shapes = [{ id: 'tsq', pts: TSQ }, { id: 'trap', pts: TRAP }, { id: 'kite', pts: KITE }, { id: 'tri', pts: TRI_DOWN }, { id: 'pent', pts: PENT }, { id: 'trect', pts: TRECT }];
    return { group: 'family', dim: 'concept', claim: 'quad', kind: 'tool', tool: 'shapesort', cfg: { shapes: shapes, bins: [{ id: 'q', label: 'Quadrilaterals', test: 'quadrilateral' }, { id: 'n', label: 'Not quadrilaterals', test: 'rest' }], readout: 'toggle' },
      check: function (st) { return !!st && st.correct; }, example: { placed: { tsq: 'q', trap: 'q', kite: 'q', tri: 'n', pent: 'n', trect: 'q' } },
      detect: function (st) { if (!st || !st.placed) return ['slip']; var p = st.placed; if ((p.tsq && p.tsq !== 'q') || (p.trect && p.trect !== 'q')) return ['size-orientation']; if ((p.tri && p.tri !== 'n') || (p.pent && p.pent !== 'n')) return ['count-sides']; return ['slip']; },
      diag: function () { return T('A quadrilateral has 4 sides. ~ Count each one.'); },
      say: T('A floor of Riyadh tiles. ~ Sort the shapes: ~ quadrilateral or not?') };
  }
  function famChoose(say, opts, k) {
    var c = cyc(opts.map(function (o) { return o[0]; }), k);
    return { group: 'family', dim: 'concept', claim: 'quad', kind: 'choose', fig: one(SQ, { px: 120, marks: true }), choices: c.choices, ans: c.ans, say: T(say),
      detect: function (i) { var j = c.orig(i); return j === 0 ? [] : [opts[j][1]]; } };
  }
  function microFamily() {
    return { group: 'family', dim: 'concept', support: true, micro: true, microFor: ['square-not-rect'], screens: [
      { kind: 'talk', fig: one(SQ, { px: 140, marks: true }), say: T('A rectangle has 4 right angles. ~ A square has 4 right angles, ~ so it is a rectangle too. ~ It has 4 equal sides, ~ so it is also a rhombus.') },
      { kind: 'tool', tool: 'shapesort', cfg: { shapes: [{ id: 'sq', pts: SQ }, { id: 'rect', pts: RECT }, { id: 'rh', pts: RH }], bins: [{ id: 'r', label: 'Rectangle', test: 'rectangle' }, { id: 'h', label: 'Rhombus', test: 'rhombus' }, { id: 's', label: 'Square', test: 'square' }], multi: true, layout: 'boxes', readout: 'live' },
        check: function (st) { return !!st && st.correct; }, example: { placed: { sq: ['r', 'h', 's'], rect: ['r'], rh: ['h'] } },
        say: T('Put each shape in every box it fits.'), diag: function () { return T('One shape fits all three boxes.'); }, done: T('The square fits every box!') }
    ] };
  }

  /* ---------- transfer ---------- */
  function composeItem(given, kindTest, say, example) {
    return { group: 'compose', claim: 'compose', kind: 'tool', tool: 'geoboard', cfg: { size: 5, given: given, readout: 'hidden', showLengths: 'hide' },
      check: function (st) { return !!st && st.closed && st.given && kindTest(st) && st.area === 2 * st.given.area; }, example: { pts: example },
      detect: function (st) { if (!st || st.sides === undefined || !st.closed) return ['slip']; return st.area === 2 * (st.given ? st.given.area : 0) ? ['size-orientation'] : ['slip']; },
      say: T(say) };
  }
  function solidItem(key, ask, ans, wrong, say, k) {
    var c = cyc([String(ans)].concat(wrong), k);
    return { group: 'solid', claim: 'solid', kind: 'choose', fig: { html: box(SOLID[key].svg) }, choices: c.choices, ans: c.ans, say: T(say),
      detect: function (i) { return c.orig(i) === 0 ? [] : ['count-sides']; } };
  }

  G23.module({
    id: 'ge-shapes', title: 'Sorting shapes by their attributes', grade: '2', strand: 'Geometry', icon: '🔷', retainGroups: ['name', 'count', 'family'],
    claims: {
      'attributes': 'Counts the sides and corners (vertices) of a shape the same way every time',
      'name': 'Names triangles, quadrilaterals, pentagons, hexagons and octagons by their sides, whatever their size or how they are turned',
      'draw': 'Draws a shape with given attributes (number of sides, right angles) on a geoboard',
      'quad': 'Sorts quadrilaterals into families: a square is also a rectangle and a rhombus, and all are quadrilaterals',
      'compose': 'Puts two shapes together to make a new shape',
      'solid': 'Names the faces of solid shapes and counts them'
    },
    misconceptions: {
      'turned-diamond': { label: 'Thinks a turned square is "a diamond, not a square"', foundational: true, warmup: 'ges-turned' },
      'square-not-rect': { label: 'Thinks a square is not a rectangle (or not a rhombus): one name per shape', foundational: true, warmup: 'ges-families' },
      'prototype-triangle': { label: 'Thinks a triangle must point up or have equal sides', warmup: 'ges-triangles' },
      'size-orientation': { label: 'Thinks a shape\'s name depends on its size or how it is turned', warmup: 'ges-triangles' },
      'count-sides': { label: 'Counts sides and corners inconsistently (misses one or counts one twice)', warmup: 'ges-count' }
    },
    probes: {
      'turned-diamond': { confirm: [0], alt: { 2: 'size-orientation' },
        screen: { kind: 'choose', fig: row([[SQ, 'A'], [TSQ, 'B']], 110), say: T('Quick question. ~ Shape B is shape A, turned. ~~ What is shape B?'), choices: ['A diamond, not a square', 'A square', 'A new shape, because it moved'], ans: 1 } },
      'square-not-rect': { confirm: [0], alt: { 2: 'size-orientation' },
        screen: { kind: 'choose', fig: one(SQ, { px: 120, marks: true }), say: T('Quick question. ~ Is a square a kind of rectangle?'), choices: ['No: a rectangle has 2 long sides', 'Yes: it has 4 right angles', 'Only when it sits flat'], ans: 1 } },
      'prototype-triangle': { confirm: [0, 2],
        screen: { kind: 'choose', fig: one(TRI_DOWN), say: T('Quick question. ~ Is this a triangle?'), choices: ['No: it points down', 'Yes: it has 3 straight sides', 'No: its sides are not equal'], ans: 1 } },
      'size-orientation': { confirm: [0], alt: { 2: 'count-sides' },
        screen: { kind: 'choose', fig: row([[PENT, 'A', { px: 150 }], [rot(PENT, 180), 'B', { px: 60 }]]), say: T('Quick question. ~ B is A, made small and turned. ~~ Is B the same kind of shape?'), choices: ['No: it is smaller and upside down', 'Yes: it still has 5 sides', 'No: it has fewer sides'], ans: 1 } },
      'count-sides': { confirm: [1, 2],
        screen: { kind: 'choose', fig: one(LHEX, { px: 150 }), say: T('Quick question. ~ How do you count the sides?'), choices: ['Start at one side, go around once, then stop', 'Count sides and corners, then add them', 'Count only the long sides'], ans: 0 } }
    },
    warmups: {
      'ges-turned': { title: 'Is it still a square?', skill: 'ge-shapes',
        demo: { tool: 'geoboard', cfg: { size: 5, readout: 'live', names: true, start: [[1, 1], [3, 1], [3, 3], [1, 3]] } },
        launch: 'Show a square on the geoboard. Turn it by moving its corners to (2,0), (4,2), (2,4), (0,2). Ask: "Faisal says it is a diamond now, not a square. Do you agree?" Thumbs up or down.',
        steps: ['Take votes before you explain anything.', 'Check the facts: 4 equal sides, 4 right angles. Same as before the turn.', 'Turn a paper square in your hand. Ask: did any side or corner change?'],
        talk: ['What would you have to change to stop it being a square?', 'Where have you seen a turned square in a tile pattern?'],
        listen: 'Listen for "it has 4 equal sides and 4 right angles". Students who say "diamond" are naming by how it sits, not by its attributes.' },
      'ges-families': { title: 'Can a shape have two names?', skill: 'ge-shapes',
        demo: { tool: 'shapesort', cfg: { shapes: [{ id: 'sq', pts: SQ }, { id: 'rect', pts: RECT }, { id: 'rh', pts: RH }, { id: 'par', pts: PAR }], bins: RR, multi: true, readout: 'live' } },
        launch: 'Draw a Venn diagram: Rectangles and Rhombuses. Hold up a square. Ask: "Where does it go?"',
        steps: ['Agree what every rectangle has (4 right angles) and every rhombus has (4 equal sides).', 'Check the square against each rule. It passes both, so it goes in the middle.', 'Compare with people: Noura is a student and a sister. One square, two names.'],
        talk: ['Is every rectangle a square? Is every square a rectangle?', 'Which shapes go outside both circles?'],
        listen: 'Listen for "it has 4 right angles, so it is a rectangle". Students who say "a rectangle needs long sides" are using a picture, not the rule.' },
      'ges-triangles': { title: 'Any way up, any size', skill: 'ge-shapes',
        demo: { tool: 'geoboard', cfg: { size: 5, readout: 'live', names: true, start: [[0, 0], [4, 0], [1, 3]] } },
        launch: 'Show a long, thin triangle pointing down. Ask: "Is this a triangle?"',
        steps: ['Count the sides and corners together: 3 and 3.', 'Drag one corner around the board. Keep asking: still a triangle?', 'Make a tiny triangle and a huge one. Name both.'],
        talk: ['What makes a triangle a triangle?', 'Does a pentagon stop being a pentagon if you turn the page?'],
        listen: 'Listen for "3 straight sides". Students who say no are matching the shape to a picture they know.' },
      'ges-count': { title: 'Count around once', skill: 'ge-shapes',
        demo: { tool: 'geoboard', cfg: { size: 5, readout: 'hidden', showLengths: 'hide', start: [[0, 0], [2, 0], [2, 2], [4, 2], [4, 4], [0, 4]] } },
        launch: 'Show an L-shaped band. Ask everyone to count its sides silently, then show fingers.',
        steps: ['Compare answers: there will be 5, 6 and 7.', 'Count together: put a finger on one side, say 1, go around, stop when you are back.', 'Count the corners the same way. Same number: 6.'],
        talk: ['Why do sides and corners always match on a closed shape?', 'How can you make sure you do not count a side twice?'],
        listen: 'Listen for "I started here and stopped here". Students with different answers each time have no starting mark.' }
    },
    fb: {
      right: [T('Yes! ~ That\'s it.'), T('You got it!'), T('Well done!')],
      tryAgain: T('Not quite. ~ Have another try.'),
      onePlace: T('Try one step at a time.'),
      reveal: T('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: T('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: T('Here is one way. ~ Take a look.'),
      slip: T('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: T('Check the order.'), packOnes: T('Check the ones.'), packTens: T('Check the tens.'),
      checkH: T('Check the hundreds.'), checkT: T('Check the tens.'), checkO: T('Check the ones.'), zeroTens: T('The tens digit is zero.'), zeroOnes: T('The ones digit is zero.'),
      dialHint: T('Not quite. ~ Count again.'),
      solveHint: T('Not quite. ~ Try again.'),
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
      /* 1. challenge: a turned square in a courtyard tile pattern */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: row([[SQ, ''], [TSQ, '']], 110),
          say: T('These tiles are in a Riyadh courtyard. ~ Omar says the turned tile is a diamond, ~ not a square. ~~ Is he right?'), choices: ['Yes: it is a diamond', 'No: it is still a square', 'I am not sure'], after: T('Let\'s check its sides and corners.') },
        { kind: 'talk', fig: row([[SQ, '', { marks: true }], [TSQ, '', { marks: true }]], 110),
          say: T('Both tiles have 4 equal sides ~ and 4 right angles. ~ So both are squares. ~ We name shapes by their sides and corners.') }
      ] },

      /* 2. explore: stretch bands on the geoboard */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'geoboard', cfg: { size: 5, readout: 'live', showLengths: 'hide' }, example: { pts: [[0, 0], [3, 1], [4, 4], [1, 3]] },
          say: T('Tap pegs to stretch a band. ~ Make any shape with 4 sides.'), goal: function (st) { return !!st && st.closed && st.simple && st.sides === 4; },
          goalSay: T('4 sides! ~ Any shape with 4 sides is a quadrilateral.') }
      ] },

      /* 3. predict and see: turn a square; always, sometimes or never */
      { key: 'discover', screens: [
        { kind: 'choose', predict: true, fig: { html: box(gbf({ pts: [[1, 1], [3, 1], [3, 3], [1, 3]], size: 5 })) }, say: T('If you turn this square, ~ what will it be?'),
          choices: ['Still a square', 'A diamond', 'A different shape'], after: T('Let\'s turn it and see.') },
        { kind: 'tool', tool: 'geoboard', cfg: { size: 5, readout: 'live', names: true, showLengths: 'hide', start: [[1, 1], [3, 1], [3, 3], [1, 3]] }, example: { pts: [[2, 0], [4, 2], [2, 4], [0, 2]] },
          say: T('Move the corners ~ to make a turned square. ~ Watch the facts.'), goal: function (st) { return !!st && st.closed && st.kind === 'square' && st.diagonals === 4; },
          goalSay: T('Still a square! ~ 4 equal sides, ~ 4 right angles.') },
        { kind: 'choose', ev: 'visual', claim: 'quad', fig: row([[SQ, 'A'], [RECT, 'B']], 120),
          say: T('Always, sometimes, or never? ~ A rectangle is a square.'), choices: ['Always', 'Sometimes', 'Never'], ans: 1,
          hint: T('Look at the two rectangles.'), right: T('Sometimes! ~ Only rectangles with 4 equal sides are squares.'),
          note: 'Every square is also a [rectangle|triangle|pentagon].' }
      ] },

      /* 4. notes: names by sides; families of quadrilaterals */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'talk', ev: null, fig: { html: '<div class="pv-shop"><div><b>3</b>triangle<small>مثلث</small></div><div><b>4</b>quadrilateral<small>شكل رباعي</small></div><div><b>5</b>pentagon<small>خماسي</small></div><div><b>6</b>hexagon<small>سداسي</small></div><div><b>8</b>octagon<small>ثماني</small></div></div>' },
          say: T('Count the sides. ~ 3 sides: ~ triangle. ~ 4: ~ quadrilateral. ~ 5: ~ pentagon. ~ 6: ~ hexagon. ~ 8: ~ octagon.'), note: 'A shape with 6 sides is a [hexagon|pentagon|octagon].' },
        { kind: 'tool', tool: 'shapesort', claim: 'quad', cfg: { shapes: [{ id: 'sq', pts: SQ }, { id: 'rect', pts: RECT }, { id: 'rh', pts: RH }, { id: 'par', pts: PAR }], bins: RR, multi: true, readout: 'live' },
          check: function (st) { return !!st && st.correct; }, example: { placed: { sq: ['r', 'h'], rect: ['r'], rh: ['h'], par: [] } },
          say: T('Sort the shapes. ~ The clues show sides and right angles.'), diag: function () { return T('Look again. ~ One shape fits in both circles.'); },
          done: T('The square is in both: ~ a rectangle and a rhombus.'), note: 'A square is a rectangle and a [rhombus|triangle|pentagon].' },
        { kind: 'choose', claim: 'name', fig: row([[TRI_UP, ''], [TRI_DOWN, '', { px: 70 }]], 110), say: T('Is the small, upside-down shape ~ still a triangle?'), choices: ['Yes: 3 sides', 'No: it is upside down', 'No: it is too small'], ans: 0,
          hint: T('Count its sides.'), right: T('Yes! ~ Size and turning do not change the name.'), note: 'Turning a shape or changing its size [does not change|changes|doubles] its name.' },
        { kind: 'mynotes', ev: null, say: T('Now write your notes. ~ Tap the missing word in each one.') }
      ] },

      /* 5. guided: sort rectangles; build a rhombus; find the mistake */
      { key: 'guided', groups: ['sort', 'build', 'mistake'], bank: [
        { group: 'sort', dim: 'concept', claim: 'quad', screens: [
          { kind: 'choose', ev: 'guided', say: T('What does every rectangle have?'), choices: ['4 right angles', '2 long and 2 short sides', 'A flat bottom'], ans: 0,
            hint: T('Think about the corners.'), right: T('Yes! ~ 4 sides and 4 right angles.') },
          { kind: 'tool', ev: 'guided', tool: 'shapesort', cfg: { shapes: [{ id: 'sq', pts: SQ }, { id: 'rect', pts: RECT }, { id: 'trect', pts: TRECT }, { id: 'par', pts: PAR }, { id: 'trap', pts: TRAP }], bins: [{ id: 'r', label: 'Rectangle', test: 'rectangle' }, { id: 'n', label: 'Not a rectangle', test: 'rest' }], readout: 'toggle' },
            check: function (st) { return !!st && st.correct; }, example: { placed: { sq: 'r', rect: 'r', trect: 'r', par: 'n', trap: 'n' } },
            say: T('Sort the window shapes from the souq.'), diag: function () { return T('Check each one for 4 right angles.'); } },
          { kind: 'choose', ev: 'guided', say: T('Where did the square go?'), choices: ['In Rectangle: it has 4 right angles', 'In Not a rectangle: its sides are equal'], ans: 0,
            hint: T('Does the square have 4 right angles?'), right: T('Yes! ~ A square is a rectangle.') }
        ] },
        { group: 'build', dim: 'procedure', claim: 'draw', screens: [
          { kind: 'choose', ev: 'guided', say: T('What does a rhombus need?'), choices: ['4 equal sides', '4 right angles', 'To be tilted'], ans: 0,
            hint: T('Rhombus means 4 equal sides.'), right: T('Yes! ~ 4 equal sides.') },
          { kind: 'tool', ev: 'guided', tool: 'geoboard', cfg: { size: 5, readout: 'toggle', showLengths: 'toggle' }, check: function (st) { return !!st && st.closed && st.names.indexOf('rhombus') >= 0 && st.kind !== 'square'; }, example: { pts: [[0, 1], [2, 0], [4, 1], [2, 2]] },
            say: T('Make a rhombus ~ that is not a square.'), diag: function (st) { return st && st.kind === 'square' ? T('That is a square. ~ Make the corners not square.') : T('Check: ~ are all 4 sides equal?'); } },
          { kind: 'choose', ev: 'guided', say: T('Can a rhombus also be a square?'), choices: ['Yes: if it has 4 right angles', 'No: never'], ans: 0,
            hint: T('A square has 4 equal sides.'), right: T('Yes! ~ A square is a special rhombus.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'name', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: box(gbf({ pts: [[2, 0], [4, 2], [2, 4], [0, 2]], size: 5 })) }, say: T('Faisal says this is a diamond, ~ not a square. ~~ Is he right?'), choices: ['No: it is a turned square', 'Yes: it points up'], ans: 0,
            hint: T('Turning does not change a shape.'), right: T('Right! ~ It is a square, ~ just turned.') },
          { kind: 'choose', ev: 'guided', say: T('How can Faisal check?'), choices: ['Look for 4 equal sides and 4 right angles', 'See which way it points', 'See how big it is'], ans: 0,
            hint: T('Shapes are named by sides and corners.'), right: T('Yes! ~ Let\'s make one.') },
          { kind: 'tool', ev: 'guided', tool: 'geoboard', cfg: { size: 5, readout: 'toggle', showLengths: 'toggle', given: [[2, 0], [4, 2], [2, 4], [0, 2]] }, check: function (st) { return !!st && st.closed && st.kind === 'square' && st.diagonals === 4 && st.area !== 8; }, example: { pts: [[1, 0], [4, 1], [3, 4], [0, 3]] },
            say: T('Make a different turned square.'), diag: function (st) { return st && st.kind === 'square' && st.diagonals === 0 ? T('That one sits flat. ~ Turn it.') : st && st.area === 8 ? T('Make a different size.') : T('Check: ~ 4 equal sides ~ and 4 right angles.'); } }
        ] }
      ] },

      /* 6. on my own: name, count, draw, families */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['name', 'count', 'draw', 'family'], bank: [
        nameItem(rot(SQ, 45), 'A tile from a courtyard pattern. ~~ What shape is it?', [['A square'], ['A diamond, not a square', 'turned-diamond'], ['A pentagon', 'count-sides']], 0),
        nameItem(TRI_DOWN, 'A pennant on a Riyadh Metro station. ~~ What shape is it?', [['A triangle'], ['Not a triangle: it points down', 'prototype-triangle'], ['A quadrilateral', 'count-sides']], 1),
        nameItem(TRI_THIN, 'Lina cut this from paper. ~~ What shape is it?', [['A triangle'], ['Not a triangle: its sides are not equal', 'prototype-triangle'], ['A rectangle', 'count-sides']], 2),
        nameItem(rot(RECT, 30), 'A souq window. ~~ What shape is it?', [['A rectangle'], ['Not a rectangle: it is tilted', 'size-orientation'], ['A triangle', 'count-sides']], 1),
        sizeItem(0),
        nameItem(rot(SQ, 30), 'Count the sides. ~ Look at the corners. ~~ What shape is it?', [['A square'], ['A diamond, not a square', 'turned-diamond'], ['A pentagon', 'count-sides']], 2, { support: true, fig: one(rot(SQ, 30), { marks: true }) }),
        microTurned(), microProto(),
        countItem(OCT, 'sides', 'A souq window frame. ~~ How many sides?', 0), countItem(LHEX, 'corners', 'A courtyard, seen from above. ~~ How many corners?', 1),
        countItem(CROSS, 'corners', 'A tile from an Islamic pattern. ~~ How many corners?', 2), countItem(rot(ARROW, -20), 'sides', 'A sign on a road. ~~ How many sides?', 0),
        countItem(rot(PENT, 15), 'sides', 'A sign on a road.', 1, true), microCount(),
        drawItem(5, null, 'Make a pentagon.', [[0, 1], [2, 0], [4, 1], [3, 4], [1, 4]]), drawItem(4, 2, 'Make a quadrilateral ~ with exactly 2 right angles.', [[0, 0], [2, 0], [3, 2], [0, 2]]),
        drawItem(3, 1, 'Make a triangle ~ with a right angle.', [[1, 1], [1, 4], [4, 4]]), drawItem(6, null, 'Make a hexagon.', [[1, 0], [3, 0], [4, 2], [3, 4], [1, 4], [0, 2]]), squareTwoWays(),
        drawItem(4, 4, 'Make a rectangle.', [[0, 0], [3, 0], [3, 2], [0, 2]], true), microDraw(),
        vennItem(VENN6, { sq: ['r', 'h'], tsq: ['r', 'h'], rect: ['r'], trect: ['r'], rh: ['h'], par: [] }, 'Sort the tiles. ~ Some may go in both circles.'),
        quadSort(),
        famChoose('Lina says a square is a rectangle. ~~ Is she right?', [['Yes: it has 4 right angles'], ['No: a rectangle needs 2 long sides', 'square-not-rect'], ['No: it is a rhombus, so not a rectangle', 'square-not-rect']], 1),
        famChoose('Is a square a rhombus?', [['Yes: it has 4 equal sides'], ['No: a rhombus must be tilted', 'turned-diamond'], ['No: a rhombus has no right angles', 'square-not-rect']], 2),
        vennItem([{ id: 'sq', pts: SQ }, { id: 'rect', pts: RECT }, { id: 'rh', pts: RH2 }, { id: 'par', pts: PAR }], { sq: ['r', 'h'], rect: ['r'], rh: ['h'], par: [] }, '', true),
        microFamily()
      ] },

      /* 7. transfer: compose shapes; faces of solids (new kinds of task) */
      { key: 'transfer', ev: 'transfer', groups: ['compose', 'solid'], bank: [
        composeItem([[0, 0], [2, 0], [0, 2]], function (st) { return st.kind === 'square'; }, 'A tile maker in Granada, Spain, ~ joins 2 of these triangles. ~ They make a square. ~ Make the square.', [[0, 0], [2, 0], [2, 2], [0, 2]]),
        composeItem([[0, 0], [3, 0], [0, 2]], function (st) { return st.names.indexOf('rectangle') >= 0 && st.kind !== 'square'; }, 'A window maker in Seoul ~ joins 2 of these glass triangles. ~ They make a rectangle. ~ Make it.', [[0, 0], [3, 0], [3, 2], [0, 2]]),
        solidItem('cube', 'face', SOLID.cube.faces, [String(SOLID.cube.faces - 3), String(SOLID.cube.faces - 2)], 'A gift box from a shop in Tokyo. ~~ How many faces does it have?', 1),
        solidItem('tent', 'tri', SOLID.tent.tri, [String(SOLID.tent.tri - 1), String(SOLID.tent.tri + 1)], 'A tent for kashta in the desert. ~~ How many faces are triangles?', 2)
      ] }
    ]
  });
})();
