/* Shared kit for the ge-perimeter Practice to 100 skills (g23/practice/ge-perimeter/*.js): perimeter as the distance
   around (3.MD.8). Exposed as window.G23Perimeter. It holds the question makers of every family (around, grid, rect,
   side, hidden, gap, long, same, which) so each skill file and the mixed review make the same questions, plus the
   pictures (the lesson's own figures from g23/modules/_geo-common.js: labelled polygons, shapes on squared paper,
   rectangles labelled on two sides and shapes made of rectangles; built only when shown, so the checker runs without a
   DOM), the lesson's misconception tags (area-perimeter, corner-twice, two-sides, missing-sides, same-perim-area,
   count-error; also slip, add-not-subtract and copy-side for practice), kind tips to the child, worked steps and the
   whiteboard sketches.
   Levels follow PRACTICE-BRIEF.md: level 1 (score 0-39) shows the model, level 2 (40-69) puts it behind a reveal
   button, level 3 (70-89) is words only, level 4 (90-100, gold) uses contexts and harder forms. Where the picture is
   the question (counting around a shape on squared paper, the sides of a shape made of rectangles), the help fades
   instead: level 1 shows the help on the picture, level 2 hides it behind a button, level 3 is the plain picture, gold
   uses harder shapes. After a miss, explain.fig brings the model back.
   Units are plain lengths (m, cm); square units appear only where a question is about area.
   fam[x].make(lv, R) -> question; fam[x].board(q, R) -> worked example on different numbers of the same kind;
   fam[x].audit(q) -> '' or what is wrong. Our own wording: no IXL text. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function modelFor(lv) { return lv === 1 ? 'shown' : lv === 2 ? 'reveal' : 'none'; }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  function sum(l) { return l.reduce(function (a, b) { return a + b; }, 0); }
  var NAMES = ['Noura', 'Omar', 'Ji-woo', 'Mateo', 'Aisha', 'Sofia', 'Yousef', 'Priya', 'Kwame', 'Lina', 'Hiro', 'Fatima', 'Leo', 'Amara', 'Ravi', 'Zainab', 'Chen', 'Maya', 'Arjun', 'Daniel', 'Faisal', 'Reem', 'Kofi', 'Mei'];
  // spoken text: units in words
  function sp(t) { return String(t).replace(/(\d) ?cm\b/g, '$1 centimetres').replace(/(\d) ?m\b/g, '$1 metres').replace(/ − /g, ' minus ').replace(/ \+ /g, ' plus ').replace(/ = /g, ' equals ').replace(/ × /g, ' times '); }

  /* ---------- pure geometry (own copies, so the audit re-derives without the lesson's helpers) ---------- */
  function rectPts(w, h) { return [[0, 0], [w, 0], [w, h], [0, h]]; }
  function bbox(p) { var xs = p.map(function (q) { return q[0]; }), ys = p.map(function (q) { return q[1]; }); return { x: Math.min.apply(null, xs), y: Math.min.apply(null, ys), w: Math.max.apply(null, xs) - Math.min.apply(null, xs), h: Math.max.apply(null, ys) - Math.min.apply(null, ys) }; }
  function sidesOf(p) { return p.map(function (q, i) { var r = p[(i + 1) % p.length]; return Math.abs(r[0] - q[0]) + Math.abs(r[1] - q[1]); }); }
  function areaOf(p) { var s = 0; p.forEach(function (a, i) { var b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; }); return Math.abs(s) / 2; }
  function inside(p, x, y) { var c = false; for (var i = 0, j = p.length - 1; i < p.length; j = i++) { var a = p[i], b = p[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
  function cellsOf(p) { var b = bbox(p), out = []; for (var y = b.y; y < b.y + b.h; y++) for (var x = b.x; x < b.x + b.w; x++) if (inside(p, x + 0.5, y + 0.5)) out.push([x, y]); return out; }
  function edgeCount(p) { return cellsOf(p).filter(function (c) { return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (d) { return !inside(p, c[0] + d[0] + 0.5, c[1] + d[1] + 0.5); }); }).length; }
  // L shape (notch at the top right) and U shape (notch in the top); sides listed from the top left, clockwise
  function Lp(a, b, c, d) { return [[0, 0], [a, 0], [a, b], [c, b], [c, d], [0, d]]; }
  function Up(x1, nw, nd, w, h) { return [[0, 0], [x1, 0], [x1, nd], [x1 + nw, nd], [x1 + nw, 0], [w, 0], [w, h], [0, h]]; }
  function mirror(p) { var b = bbox(p); return p.map(function (q) { return [b.w - q[0], q[1]]; }); }
  var LSHOW = [0, 3, 4, 5], USHOW = [0, 1, 4, 5, 6, 7];
  // polygons for "add every side" (corners in grid units; lengths are the author's own, as in the lesson)
  var POLYS = [
    { n: 3, name: 'triangle', pts: [[0, 4], [3, 0], [6, 4]] },
    { n: 3, name: 'triangle', pts: [[0, 0], [0, 4], [5, 4]] },
    { n: 4, name: 'shape', pts: [[0, 0], [5, 0], [6, 3], [1, 4]] },
    { n: 4, name: 'shape', pts: [[1, 0], [5, 0], [6, 3], [0, 3]] },
    { n: 5, name: 'pentagon', pts: [[0, 2], [3, 0], [6, 2], [6, 5], [0, 5]] },
    { n: 6, name: 'hexagon', pts: [[1, 0], [4, 0], [5, 2], [4, 4], [1, 4], [0, 2]] }
  ];
  // a polygon stretched by whole numbers, its side lengths read from the drawing (times k), so the picture is honest
  function polyInst(R, ok, ks, lo, hi, maxSum) {
    for (var g = 0; g < 400; g++) {
      var SC = [1, 1.5, 2, 2.5, 3, 3.5], shp = pick(POLYS.filter(ok), R), sx = pick(SC, R), sy = pick(SC, R), k = pick(ks, R);
      var pts = shp.pts.map(function (q) { return [q[0] * sx, q[1] * sy]; });
      var lens = pts.map(function (q, i) { var r = pts[(i + 1) % pts.length], dx = r[0] - q[0], dy = r[1] - q[1]; return Math.round(k * Math.sqrt(dx * dx + dy * dy)); });
      if (Math.min.apply(null, lens) < lo || Math.max.apply(null, lens) > hi || sum(lens) > maxSum) continue;
      return { n: shp.n, name: shp.name, pts: pts, lens: lens };
    }
    return null;
  }
  var NAMEN = { 3: 'triangle', 4: 'four-sided shape', 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon' };
  function regPts(n) { var out = []; for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + Math.PI / n + 2 * Math.PI * i / n; out.push([Math.round((3 + 3 * Math.cos(a)) * 100) / 100, Math.round((3 + 3 * Math.sin(a)) * 100) / 100]); } return out; }
  var PLACES = ['school garden', 'majlis rug', 'classroom carpet', 'courtyard', 'date-farm plot', 'playground', 'pool', 'noticeboard', 'football pitch', 'vegetable patch'];

  /* ---------- pictures (built only when shown, from the lesson's G23Geo figures) ---------- */
  function phone() { return typeof window !== 'undefined' && window.innerWidth < 520; }
  function G() { return window.G23Geo; }
  function put(d, c) { if (typeof c === 'function') c = c(); if (c == null || c === '') return; if (typeof c === 'string') d.insertAdjacentHTML('beforeend', c); else d.appendChild(c); }
  function wrap(parts) { var d = document.createElement('div'); d.className = 'per-fig'; d.style.cssText = 'width:100%;max-width:560px;margin:0 auto;text-align:center'; parts.forEach(function (p) { put(d, p); }); return d; }
  function figOf(mode, main, model, label) {
    if (mode === 'shown') return { node: function () { return wrap([main, model]); } };
    if (mode === 'reveal') return { node: function () {
      var d = wrap([main]), b = document.createElement('button');
      b.type = 'button'; b.className = 'g23-toolbtn per-reveal'; b.style.marginTop = '6px'; b.textContent = '👀 ' + label;
      b.onclick = function () { b.remove(); put(d, model); }; d.appendChild(b); return d;
    } };
    return main ? { node: function () { return wrap([main]); } } : null;
  }
  function keyH(t) { return '<p class="per-key" style="margin:6px 0 0;font-weight:800;font-size:18px;line-height:1.25;color:var(--nav,#1D4E80)">' + t + '</p>'; }
  function red(t) { return '<tspan fill="#B3261E">' + t + '</tspan>'; }
  // a unit size that keeps the picture inside the card at both sizes (small: after a miss, beside the steps)
  function fitU(w, h, small) { var aw = phone() ? (small ? 180 : 210) : (small ? 300 : 380), ah = phone() ? (small ? 105 : 150) : (small ? 170 : 210); return Math.max(10, Math.min(44, Math.floor(aw / w), Math.floor(ah / h))); }
  function boxed(svg) { return G().box(svg); }
  // a shape with labels on its sides (labels[i] belongs to the side from pts[i] to pts[i + 1])
  // wider margins at the sides only, so labels like "12 cm" beside a side are never cut off
  function widen(svg, m) { return svg.replace(/viewBox="0 0 (\d+) (\d+)" width="(\d+)"/, function (x, w, h, w2) { return 'viewBox="' + (-m) + ' 0 ' + (+w + 2 * m) + ' ' + h + '" width="' + (+w2 + 2 * m) + '"'; }); }
  // (the shape moves to start at 0, 0: a regular polygon's corners need not, and it would hang off the picture)
  function polyH(pts, labels, o) { o = o || {}; var b = bbox(pts), P = pts.map(function (q) { return [q[0] - b.x, q[1] - b.y]; }), hl = o.hl && o.hl.map(function (l) { return [l[0] - b.x, l[1] - b.y, l[2] - b.x, l[3] - b.y]; }); return boxed(widen(G().F({ w: b.w, h: b.h, u: fitU(b.w, b.h, o.small), poly: P, mat: 'b', labels: labels, hl: hl, alt: 'A shape with its side lengths' }), 22)); }
  // a shape on squared paper (no labels unless given)
  function gridH(p, o) { o = o || {}; var b = bbox(p); return boxed(G().F({ w: b.w, h: b.h, u: fitU(b.w, b.h, o.small), poly: p, cells: cellsOf(p), labels: o.labels, hl: o.hl, alt: 'A shape on squared paper' })); }
  function twoGardens(r1, r2, caps, small) {
    var u = phone() ? (small ? 14 : 18) : (small ? 20 : 26);
    return G().row([[G().covered(rectPts(r1[0], r1[1]), { u: u }), caps[0]], [G().covered(rectPts(r2[0], r2[1]), { u: u }), caps[1]]]);
  }
  // a small rectangle of squares for a choice button (a plain string, so it is made with the question, without the DOM)
  function miniRect(r) {
    var u = 11, W = r[0] * u + 4, H = r[1] * u + 4, s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true" style="display:block">';
    for (var y = 0; y < r[1]; y++) for (var x = 0; x < r[0]; x++) s += '<rect x="' + (2 + x * u) + '" y="' + (2 + y * u) + '" width="' + u + '" height="' + u + '" fill="#DCEAF7" stroke="#6C9BC6" stroke-width="1"/>';
    return s + '<rect x="2" y="2" width="' + r[0] * u + '" height="' + r[1] * u + '" fill="none" stroke="#254761" stroke-width="2.5"/></svg>';
  }
  function cards(items) { return '<div class="pv-shop">' + items.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span>' + x[1] + '</div>'; }).join('') + '</div>'; }

  /* ---------- tags and tips ---------- */
  function finish(q, det, tips) {
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; var t = det(v); return t && tips[t] ? t : 'count-error'; };
    q.tip = function (tag) { return tips[tag] || tips['count-error'] || ''; };
    q.tips = tips; q.tools = []; q.say = q.say || sp(q.text);
    return q;
  }
  function choiceQ(q, opts, R, keep) { // opts: [{ t, ok, tag, h }]
    opts = keep ? opts : shuffle(opts, R); q.input = 'choice'; q.choices = opts.map(function (o) { return String(o.t); }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true); q.opts = opts;
    if (opts.some(function (o) { return o.h; })) q.choicesHtml = opts.map(function (o) { return o.h || o.t; });
    return function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
  }
  function dialQ(q, ans) { q.ans = ans; q.places = ['t', 'o']; return q; }
  // read: true for families whose picture is the question (help fades from shown to the plain picture)
  function levelAudit(q, read) {
    if (!q.explain || !q.explain.fig) return 'no model after a miss';
    if (q.lv === 1 && (q.model !== 'shown' || !q.fig)) return 'level 1 should show the model';
    if (q.lv === 2 && (q.model !== 'reveal' || !q.fig)) return 'level 2 should hide the model behind a button';
    if (q.lv === 3 && read && (q.model !== 'none' || !q.fig)) return 'level 3 should be the plain picture';
    if (q.lv === 3 && !read && q.fig) return 'level 3 should be words only';
    return '';
  }
  function list(l, u) { return l.slice(0, -1).join(' ' + u + ', ') + ' ' + u + ' and ' + l[l.length - 1] + ' ' + u; }

  /* ================= AROUND: add every side of a polygon ================= */
  function aroundMake(lv, R) {
    var q = { fam: 'around', lv: lv, claim: 'around', model: modelFor(lv) }, u = lv === 4 && R() < 0.5 ? 'cm' : 'm';
    if (lv === 4 && R() < 0.5) { // a regular shape in words: every side the same
      var n, s; do { n = ri(4, 8, R); s = ri(3, 12, R); } while (n * s > 99 || n === s);
      var P = n * s, what = pick(['A table top', 'A tile', 'A garden bed', 'A window', 'A sign'], R);
      q.kind = 'around-regular'; q.lens = []; for (var i = 0; i < n; i++) q.lens.push(s); q.n = n; q.u = u; q.key = 'ar-' + n + '-' + s;
      q.text = what + ' is a ' + NAMEN[n] + '. All ' + n + ' sides are ' + s + ' ' + u + ' long. What is its perimeter in ' + (u === 'cm' ? 'centimetres' : 'metres') + '?';
      dialQ(q, P);
      var rp = regPts(n);
      q.explain = { steps: ['A ' + NAMEN[n] + ' has ' + n + ' sides.', 'Each side is ' + s + ' ' + u + ': ' + n + ' × ' + s + ' = ' + P + '.', 'The perimeter is ' + P + ' ' + u + '.'], fig: { node: function () { return wrap([polyH(rp, rp.map(function () { return s + ' ' + u; }), { small: true })]); } } };
      return finish(q, function (v) { if (v === (n - 1) * s || v === (n + 1) * s) return 'missing-sides'; if (v === n + s) return 'count-error'; if (Math.abs(v - P) === 1) return 'slip'; return 'count-error'; }, {
        'missing-sides': 'Count the sides again: a ' + NAMEN[n] + ' has ' + n + ' sides, so add ' + s + ' exactly ' + n + ' times.',
        'slip': 'So close! ' + n + ' sides of ' + s + ' ' + u + ': count by ' + s + 's ' + n + ' times.',
        'count-error': 'Every side counts. Add ' + s + ' for each of the ' + n + ' sides: ' + n + ' × ' + s + '.'
      });
    }
    var shp = polyInst(R, function (x) { return lv === 1 ? x.n <= 4 : lv === 3 ? x.n <= 5 : true; }, lv === 1 ? [1] : lv === 4 ? [2, 3] : [1, 2], lv === 4 ? 4 : 2, lv === 1 ? 10 : lv === 4 ? 25 : 16, lv === 1 ? 40 : 99), lens = shp.lens, P2 = sum(lens);
    q.kind = 'around-' + (lv === 3 || lv === 4 ? 'words' : 'pic'); q.lens = lens; q.n = shp.n; q.u = u; q.key = 'ap-' + lens.join('.') + lv;
    var labs = lens.map(function (v) { return v + ' ' + u; });
    if (lv <= 2) {
      q.text = 'What is the perimeter of this ' + shp.name + '? Add every side.';
      var pic = function () { return polyH(shp.pts, labs); };
      q.fig = figOf(q.model, pic, keyH('This shape has ' + shp.n + ' sides. Touch each one as you add it: ' + shp.n + ' numbers to add.'), 'How many sides?');
    } else if (lv === 3) {
      q.text = 'A ' + NAMEN[shp.n] + ' has sides of ' + list(lens, u) + '. What is its perimeter?';
    } else {
      var who = pick(NAMES, R), thing = shp.n === 3 ? 'triangle-shaped flower bed' : shp.n === 4 ? 'four-sided garden' : shp.n === 5 ? 'pentagon-shaped sign' : 'hexagon-shaped pond';
      q.text = who + ' walks once around a ' + thing + ' with sides of ' + list(lens, u) + '. How far is that?';
    }
    dialQ(q, P2);
    q.explain = { steps: ['The shape has ' + shp.n + ' sides. Add all of them.', lens.join(' + ') + ' = ' + P2 + '.', 'The perimeter is ' + P2 + ' ' + u + '.'], fig: { node: function () { return wrap([polyH(shp.pts, labs, { small: true })]); } } };
    return finish(q, function (v) { if (lens.some(function (x) { return v === P2 - x; })) return 'missing-sides'; if (Math.abs(v - P2) === 1) return 'slip'; return 'count-error'; }, {
      'missing-sides': 'It looks like one side was left out. This shape has ' + shp.n + ' sides: add all ' + shp.n + '.',
      'slip': 'So close! Add the sides again, one at a time: ' + lens.join(' + ') + '.',
      'count-error': 'Perimeter is the distance around. Add every side: ' + lens.join(' + ') + '.'
    });
  }
  function aroundAudit(q) {
    var P = sum(q.lens); if (P !== q.ans || q.lens.length !== q.n) return 'around answer ' + q.ans;
    if (q.lv === 4) return q.explain.fig ? '' : 'no model after a miss';
    return levelAudit(q, false);
  }

  /* ================= GRID: count unit sides around a shape on squared paper ================= */
  function gridShape(lv, R) {
    for (var g = 0; g < 400; g++) {
      var t = lv === 1 ? 'rect' : lv === 4 ? (R() < 0.6 ? 'U' : 'L') : R() < 0.5 ? 'rect' : 'L', p;
      if (t === 'rect') { var rw = ri(3, 8, R), rh = ri(1, lv === 1 ? 4 : 5, R); p = R() < 0.3 && rw <= 5 ? rectPts(rh, rw) : rectPts(rw, rh); }
      // L and U: every arm, notch and stub at least 2 squares wide, so the side labels have room
      else if (t === 'L') { var c = ri(4, 8, R), d = ri(4, 5, R), a = ri(2, c - 2, R), b = ri(2, d - 2, R); p = Lp(a, b, c, d); if (R() < 0.5) p = mirror(p); }
      else { var w = ri(6, 8, R), h = ri(4, 5, R), x1 = ri(2, w - 4, R), nw = ri(2, w - x1 - 2, R), nd = ri(2, h - 2, R); p = Up(x1, nw, nd, w, h); }
      var P = sum(sidesOf(p)), A = areaOf(p), E = edgeCount(p);
      if ([P - 4, P - 1, P, P + 1, P + 4].indexOf(A) >= 0 || E === P || Math.abs(E - P) === 1) continue;
      return { p: p, t: t, P: P, A: A, E: E };
    }
    return null;
  }
  function gridMake(lv, R) {
    var q = { fam: 'grid', lv: lv, claim: 'grid', model: modelFor(lv) }, u = lv === 4 ? 'cm' : 'm', S = gridShape(lv, R), p = S.p, P = S.P, sd = sidesOf(p);
    q.kind = 'grid-' + S.t; q.pts = p; q.u = u; q.key = 'gr-' + JSON.stringify(p) + lv;
    q.text = 'Each square is 1 ' + u + ' on each side. How many ' + (u === 'cm' ? 'centimetres' : 'metres') + ' is it all the way around the shape?';
    var first = [p[0][0], p[0][1], p[1][0], p[1][1]];
    var pic = function () { return gridH(p, lv === 1 ? { hl: [first] } : null); };
    q.fig = figOf(q.model, pic, keyH('Count the sides of squares on the edge, not the squares. A corner square has 2 sides on the edge.'), 'How do I count?');
    dialQ(q, P);
    q.explain = { steps: ['Go around the edge, one side at a time: ' + sd.join(' + ') + '.', 'That makes ' + P + ' ' + u + '.', 'The ' + S.A + ' squares inside are the area, not the distance around.'], fig: { node: function () { return wrap([gridH(p, { labels: sd.map(function (v) { return String(v); }), small: true })]); } } };
    return finish(q, function (v) { if (v === S.A) return 'area-perimeter'; if (v === P + 4 || v === P - 4 || v === S.E) return 'corner-twice'; if (Math.abs(v - P) === 1) return 'slip'; return 'count-error'; }, {
      'area-perimeter': 'You counted the squares inside. That is the area. For the perimeter, count the sides of squares along the edge.',
      'corner-twice': 'Count sides, not squares. A corner square has 2 sides on the edge, so it counts twice. Go around: ' + sd.join(' + ') + '.',
      'slip': 'So close! Start at one corner, put your finger there and count each side until you are back.',
      'count-error': 'Go around the edge one side at a time: ' + sd.join(' + ') + '.'
    });
  }
  function gridAudit(q) {
    if (sum(sidesOf(q.pts)) !== q.ans) return 'grid answer';
    if (q.lv === 4) return q.fig && q.explain.fig ? '' : 'gold should show the shape';
    return levelAudit(q, true);
  }

  /* ================= RECT: a rectangle from two labels ================= */
  function rectMake(lv, R) {
    var q = { fam: 'rect', lv: lv, claim: 'rect', model: modelFor(lv) }, u = lv === 4 && R() < 0.5 ? 'cm' : 'm';
    if (lv === 4 && R() < 0.35) { // a square: one length, four sides
      var s; do { s = ri(3, 20, R); } while (4 * s > 99 || s * s === 4 * s);
      var who = pick(NAMES, R), th = pick(['tile', 'photo frame', 'sandpit', 'chessboard', 'window'], R);
      q.kind = 'rect-square'; q.a = s; q.b = s; q.u = u; q.key = 'rs-' + s + th;
      q.text = who + ' has a square ' + th + '. Each side is ' + s + ' ' + u + '. What is its perimeter?';
      dialQ(q, 4 * s);
      q.explain = { steps: ['A square has 4 equal sides.', s + ' + ' + s + ' + ' + s + ' + ' + s + ' = ' + 4 * s + '.', 'The perimeter is ' + 4 * s + ' ' + u + '.'], fig: { node: function () { return wrap([polyH(rectPts(4, 4), [s + ' ' + u, s + ' ' + u, s + ' ' + u, s + ' ' + u], { small: true })]); } } };
      return finish(q, function (v) { if (v === s || v === 2 * s) return 'two-sides'; if (v === 3 * s) return 'missing-sides'; if (v === s * s) return 'area-perimeter'; if (Math.abs(v - 4 * s) === 1) return 'slip'; return 'count-error'; }, {
        'two-sides': 'A square has 4 sides, all ' + s + ' ' + u + '. Add all four.',
        'missing-sides': 'One side is missing. Add ' + s + ' four times.',
        'area-perimeter': s + ' × ' + s + ' is the area, the space inside. The perimeter goes around: 4 sides of ' + s + '.',
        'slip': 'So close! Add ' + s + ' four times again.',
        'count-error': 'Four sides of ' + s + ' ' + u + ': ' + s + ' + ' + s + ' + ' + s + ' + ' + s + '.'
      });
    }
    var a, b, P;
    do { a = ri(3, lv === 1 ? 9 : 15, R); b = ri(2, lv === 1 ? 6 : 9, R); P = 2 * (a + b); } while (a <= b || P > 99 || a * b === P);
    q.kind = 'rect-' + (lv <= 2 ? 'pic' : 'words'); q.a = a; q.b = b; q.u = u; q.key = 're-' + a + '-' + b + lv;
    var M = ' ' + u;
    if (lv <= 2) {
      q.text = 'Only two sides have numbers. What is the perimeter of this rectangle?';
      var two = [a + M, b + M, '', ''], all = [a + M, b + M, red(a + M), red(b + M)];
      q.fig = lv === 1 ? { node: function () { return wrap([polyH(rectPts(a, b), all), keyH('Opposite sides of a rectangle are equal. The red labels are the other two sides.')]); } }
        : figOf('reveal', function () { return polyH(rectPts(a, b), two); }, keyH('Opposite sides are equal: the bottom is also ' + a + M + ' and the left side is also ' + b + M + '.'), 'What about the other sides?');
    } else if (lv === 3) q.text = 'A rectangle is ' + a + M + ' long and ' + b + M + ' wide. What is its perimeter?';
    else {
      var pl = pick(PLACES, R), job = pick([['A fence goes all the way around', 'How long is the fence?'], ['Lights go all the way around the edge of', 'How long are the lights?'], ['A ribbon goes around the edge of', 'How long is the ribbon?'], ['Tape goes around the edge of', 'How much tape is needed?']], R);
      q.text = 'The ' + pl + ' is a rectangle, ' + a + M + ' long and ' + b + M + ' wide. ' + job[0] + ' it. ' + job[1];
    }
    dialQ(q, P);
    q.explain = { steps: ['A rectangle has 4 sides. Opposite sides are equal.', a + ' + ' + b + ' + ' + a + ' + ' + b + ' = ' + P + '.', 'The perimeter is ' + P + M + '.'], fig: { node: function () { return wrap([polyH(rectPts(a, b), [a + M, b + M, a + M, b + M], { small: true })]); } } };
    return finish(q, function (v) { if (v === a + b || v === 2 * a + b || v === a + 2 * b) return 'two-sides'; if (v === a * b) return 'area-perimeter'; if (Math.abs(v - P) === 1) return 'slip'; return 'count-error'; }, {
      'two-sides': 'A rectangle has 4 sides, but only two have numbers. Opposite sides are equal, so add ' + a + ' + ' + b + ' + ' + a + ' + ' + b + '.',
      'area-perimeter': a + ' × ' + b + ' is the area, the space inside. The perimeter goes around the edge: add the 4 sides.',
      'slip': 'So close! Add the four sides again: ' + a + ' + ' + b + ' + ' + a + ' + ' + b + '.',
      'count-error': 'Add all four sides: ' + a + ' + ' + b + ' + ' + a + ' + ' + b + '. Doubling ' + a + ' + ' + b + ' works too.'
    });
  }
  function rectAudit(q) {
    if (2 * (q.a + q.b) !== q.ans) return 'rect answer';
    if (q.kind === 'rect-square') return q.explain.fig ? '' : 'no model after a miss';
    if (q.lv === 4) return q.fig ? 'gold should be words' : q.explain.fig ? '' : 'no model after a miss';
    return levelAudit(q, false);
  }

  /* ================= L and U shapes ================= */
  // every arm, notch and stub at least 2 units long, so the side labels never crowd each other
  function Lshape(R, maxC, maxD) {
    var c = ri(4, maxC, R), d = ri(4, Math.max(4, maxD), R), a = ri(2, c - 2, R), b = ri(2, d - 2, R), p = Lp(a, b, c, d);
    return { p: R() < 0.5 ? mirror(p) : p, t: 'L', show: LSHOW, dims: [a, b, c, d] };
  }
  // a roomy L shape for the whiteboard: every side at least 2, so the labels never touch
  function Lboard(R) { var c = ri(5, 9, R), d = ri(4, 6, R), a = ri(2, c - 2, R), b = ri(2, d - 2, R), p = Lp(a, b, c, d); return { p: R() < 0.5 ? mirror(p) : p, t: 'L', show: LSHOW, dims: [a, b, c, d] }; }
  function Ushape(R, maxW, maxH) {
    var w = ri(6, Math.max(6, maxW), R), h = ri(4, Math.max(4, maxH), R), x1 = ri(2, w - 4, R), nw = ri(2, w - x1 - 2, R), nd = ri(2, h - 2, R);
    return { p: Up(x1, nw, nd, w, h), t: 'U', show: USHOW, dims: [x1, nw, nd, w, h] };
  }

  /* ================= SIDE: find one unlabelled side of a shape made of rectangles ================= */
  function sideMake(lv, R) {
    var q = { fam: 'side', lv: lv, claim: 'recti', model: modelFor(lv) }, u = lv === 4 ? 'cm' : 'm', M = ' ' + u, S, qi, pair, ans, tag3 = false;
    for (var g = 0; g < 200; g++) {
      if (lv === 4) { S = Ushape(R, 12, 8); var dm = S.dims; qi = 2; ans = dm[1]; pair = [6, 0, 4]; if (dm[0] === dm[1] || dm[3] - dm[0] - dm[1] === dm[1]) continue; tag3 = true; break; }
      S = Lshape(R, lv === 1 ? 9 : 12, lv === 1 ? 7 : 9); var sd0 = sidesOf(S.p);
      if (R() < 0.5) { qi = 1; pair = [5, 3]; } else { qi = 2; pair = [4, 0]; }
      ans = sd0[qi]; if (sd0[pair[1]] === ans) continue; break;
    }
    var p = S.p, sd = sidesOf(p), big = sd[pair[0]], parts = pair.slice(1).map(function (i) { return sd[i]; });
    q.kind = 'side-' + S.t; q.pts = p; q.qi = qi; q.pair = pair; q.u = u; q.key = 'sd-' + JSON.stringify(p) + qi + lv;
    var labs = sd.map(function (v, i) { return i === qi ? '?' : v + M; });
    q.text = 'How long is the side with the question mark?';
    var hl = pair.map(function (i) { var a = p[i], b = p[(i + 1) % p.length]; return [a[0], a[1], b[0], b[1]]; });
    var how = tag3 ? 'The top is ' + big + M + ' in all. The two short top sides and the ? side make up the ' + big + M + '.' : 'The red sides: the ? side and the ' + parts[0] + M + ' side together make the ' + big + M + ' side.';
    var pic = function () { return polyH(p, labs, lv === 1 ? { hl: hl } : null); };
    q.fig = figOf(q.model, pic, keyH(how), 'Which sides help?');
    dialQ(q, ans);
    var eq = big + ' − ' + parts.join(' − ') + ' = ' + ans;
    q.explain = { steps: [tag3 ? 'The top side across is ' + big + M + '.' : 'The ' + big + M + ' side runs the same way as the ? side.', tag3 ? 'Take away the two short top sides: ' + eq + '.' : 'The ? side and the ' + parts[0] + M + ' side make ' + big + M + ', so subtract: ' + eq + '.', 'The ? side is ' + ans + M + '.'], fig: { node: function () { return wrap([polyH(p, sd.map(function (v, i) { return i === qi ? red(v + M) : v + M; }), { hl: hl, small: true })]); } } };
    return finish(q, function (v) {
      if (v === big + sum(parts)) return 'add-not-subtract';
      if (tag3 && parts.some(function (x) { return v === big - x; })) return 'missing-sides';
      if (v === big || parts.indexOf(v) >= 0) return 'copy-side';
      if (Math.abs(v - ans) === 1) return 'slip'; return 'count-error';
    }, {
      'add-not-subtract': 'The ? side is part of a longer side, so it is shorter. Subtract: ' + eq + '.',
      'missing-sides': 'Take away both short top sides, not just one: ' + eq + '.',
      'copy-side': 'That is the length of a different side. The ? side is the part left over: ' + eq + '.',
      'slip': 'So close! Check the subtraction: ' + eq + '.',
      'count-error': 'Find the long side that runs the same way as the ? side. Take away the other part: ' + eq + '.'
    });
  }
  function sideAudit(q) {
    var sd = sidesOf(q.pts), big = sd[q.pair[0]], parts = q.pair.slice(1).map(function (i) { return sd[i]; });
    if (big - sum(parts) !== q.ans || sd[q.qi] !== q.ans) return 'side answer';
    if (q.lv === 4) return q.fig && q.explain.fig ? '' : 'gold should show the shape';
    return levelAudit(q, true);
  }

  /* ================= HIDDEN: the perimeter of a shape made of rectangles ================= */
  function hiddenMake(lv, R) {
    var q = { fam: 'hidden', lv: lv, claim: 'recti', model: modelFor(lv) }, u = lv === 4 ? 'cm' : 'm', M = ' ' + u, S, sd, P, A, lab;
    for (var g = 0; g < 200; g++) {
      S = lv === 4 ? Ushape(R, 14, 9) : Lshape(R, lv === 1 ? 9 : 12, lv === 1 ? 7 : 9);
      sd = sidesOf(S.p); P = sum(sd); A = areaOf(S.p); lab = sum(sd.filter(function (v, i) { return S.show.indexOf(i) >= 0; }));
      if (A === P || Math.abs(A - P) === 1 || P > 99) continue; break;
    }
    var p = S.p, hid = sd.map(function (v, i) { return i; }).filter(function (i) { return S.show.indexOf(i) < 0; });
    q.kind = 'hidden-' + S.t; q.pts = p; q.labelled = S.show; /* not q.show: the runner calls q.show(x) to format answers */ q.u = u; q.key = 'hd-' + JSON.stringify(p) + lv;
    q.text = 'What is the perimeter of this shape? Find the missing sides first.';
    var labs = sd.map(function (v, i) { return S.show.indexOf(i) >= 0 ? v + M : ''; }), full = sd.map(function (v, i) { return S.show.indexOf(i) >= 0 ? v + M : red(v + M); });
    var hl = hid.map(function (i) { var a = p[i], b = p[(i + 1) % p.length]; return [a[0], a[1], b[0], b[1]]; });
    var how = 'This shape has ' + sd.length + ' sides but only ' + S.show.length + ' numbers. Find the red sides, then add all ' + sd.length + '.';
    if (lv === 1) q.fig = { node: function () { return wrap([polyH(p, full, { hl: hl }), keyH('The red sides were missing. Now add all ' + sd.length + ' sides.')]); } };
    else q.fig = figOf(q.model, function () { return polyH(p, labs); }, keyH(how), 'How many sides?');
    dialQ(q, P);
    q.explain = { steps: ['Find the missing sides from the sides across from them: ' + hid.map(function (i) { return sd[i] + M; }).join(' and ') + '.', 'Add all ' + sd.length + ' sides: ' + sd.join(' + ') + ' = ' + P + '.', 'The perimeter is ' + P + M + '.'], fig: { node: function () { return wrap([polyH(p, full, { hl: hl, small: true })]); } } };
    return finish(q, function (v) {
      if (v === lab || hid.some(function (i) { return v === P - sd[i]; })) return 'missing-sides';
      if (v === A) return 'area-perimeter';
      if (Math.abs(v - P) === 1) return 'slip'; return 'count-error';
    }, {
      'missing-sides': 'Some sides have no number, but they still count. Find them first, then add all ' + sd.length + ' sides.',
      'area-perimeter': 'That is the space inside. The perimeter is the distance around: add the ' + sd.length + ' sides.',
      'slip': 'So close! Add the ' + sd.length + ' sides again, one at a time.',
      'count-error': 'Go around the shape: ' + sd.join(' + ') + '.'
    });
  }
  function hiddenAudit(q) {
    if (sum(sidesOf(q.pts)) !== q.ans) return 'hidden answer';
    if (q.lv === 4) return q.fig && q.explain.fig ? '' : 'gold should show the shape';
    return levelAudit(q, true);
  }

  /* ================= GAP: an unknown side of a polygon from its perimeter ================= */
  function gapMake(lv, R) {
    var q = { fam: 'gap', lv: lv, claim: 'unknown', model: modelFor(lv) }, u = lv === 4 && R() < 0.5 ? 'cm' : 'm', M = ' ' + u;
    if (lv === 4 && R() < 0.5) { // a regular shape: share the perimeter equally
      var n, s; do { n = ri(3, 6, R); s = ri(3, 15, R); } while (n * s > 99 || n === s);
      var P0 = n * s, nm = n === 4 ? 'square' : NAMEN[n] + ' with all sides equal';
      q.kind = 'gap-regular'; q.n = n; q.P = P0; q.lens = []; for (var i = 0; i < n; i++) q.lens.push(s); q.qi = 0; q.u = u; q.key = 'gr-' + n + '-' + s;
      q.text = 'A ' + nm + ' has a perimeter of ' + P0 + M + '. How long is each side?';
      dialQ(q, s);
      var rp = regPts(n);
      q.explain = { steps: ['The ' + n + ' sides are all the same and add up to ' + P0 + '.', 'Share ' + P0 + ' into ' + n + ' equal parts: ' + P0 + ' ÷ ' + n + ' = ' + s + '.', 'Each side is ' + s + M + '.'], fig: { node: function () { return wrap([polyH(rp, rp.map(function () { return s + M; }), { small: true })]); } } };
      return finish(q, function (v) { if (v === P0) return 'count-error'; if (v === P0 - s) return 'add-not-subtract'; if (Math.abs(v - s) === 1) return 'slip'; return 'count-error'; }, {
        'add-not-subtract': 'The perimeter is all ' + n + ' sides together. Share it equally: ' + P0 + ' ÷ ' + n + '.',
        'slip': 'So close! Check: ' + n + ' sides of your number should make ' + P0 + '.',
        'count-error': P0 + ' is all ' + n + ' sides together. Each side is one equal share: ' + P0 + ' ÷ ' + n + '.'
      });
    }
    var shp = polyInst(R, function (x) { return lv <= 2 ? x.n <= 5 : lv === 3 ? x.n <= 4 : x.n >= 4; }, lv === 1 ? [1] : lv === 4 ? [2, 3] : [1, 2], 2, lv === 1 ? 10 : 25, 99), lens = shp.lens, qi = ri(0, lens.length - 1, R), P = sum(lens);
    var known = lens.filter(function (v, i) { return i !== qi; }), ans = lens[qi], K = sum(known);
    q.kind = 'gap-' + (lv <= 2 ? 'pic' : 'words'); q.n = shp.n; q.P = P; q.lens = lens; q.qi = qi; q.u = u; q.key = 'gp-' + lens.join('.') + qi + lv;
    var labs = lens.map(function (v, i) { return i === qi ? '?' : v + M; });
    if (lv <= 2) {
      q.text = 'The perimeter of this ' + shp.name + ' is ' + P + M + '. How long is the side with the question mark?';
      q.fig = figOf(q.model, function () { return polyH(shp.pts, labs); }, keyH('The perimeter is all the sides together. Take away the sides you know from ' + P + '.'), 'How do I start?');
    } else {
      var lead = lv === 4 ? pick(NAMES, R) + ' puts a fence around a ' + (shp.n === 4 ? 'four-sided' : shp.n === 5 ? 'pentagon-shaped' : 'hexagon-shaped') + ' garden. The fence is ' + P + M + ' long. ' : 'A ' + NAMEN[shp.n] + ' has a perimeter of ' + P + M + '. ';
      q.text = lead + (known.length === 2 ? 'Two sides are ' : known.length + ' of the sides are ') + list(known, u) + '. How long is the last side?';
    }
    dialQ(q, ans);
    q.explain = { steps: ['Sides you know: ' + known.join(' + ') + ' = ' + K + '.', 'Take them from the perimeter: ' + P + ' − ' + K + ' = ' + ans + '.', 'The missing side is ' + ans + M + '.'], fig: { node: function () { return wrap([polyH(shp.pts, lens.map(function (v, i) { return i === qi ? red(v + M) : v + M; }), { small: true })]); } } };
    return finish(q, function (v) {
      if (v === K || v === P + K) return 'add-not-subtract';
      if (known.some(function (x) { return v === ans + x || v === ans - x; })) return 'missing-sides';
      if (Math.abs(v - ans) === 1) return 'slip'; return 'count-error';
    }, {
      'add-not-subtract': 'The perimeter is the whole way around. Take the sides you know away from it: ' + P + ' − ' + K + '.',
      'missing-sides': 'Check that every known side was taken away exactly once: ' + P + ' − ' + known.join(' − ') + '.',
      'slip': 'So close! Check: ' + P + ' − ' + K + '.',
      'count-error': 'Add the sides you know: ' + K + '. Then take that away from ' + P + '.'
    });
  }
  function gapAudit(q) {
    if (sum(q.lens) !== q.P || q.lens[q.qi] !== q.ans) return 'gap answer';
    if (q.lv === 4) return q.fig ? 'gold should be words' : q.explain.fig ? '' : 'no model after a miss';
    return levelAudit(q, false);
  }

  /* ================= LONG: an unknown side of a rectangle from its perimeter ================= */
  function longMake(lv, R) {
    var q = { fam: 'long', lv: lv, claim: 'unknown', model: modelFor(lv) }, u = lv === 4 && R() < 0.5 ? 'cm' : 'm', M = ' ' + u;
    if (lv === 4 && R() < 0.35) { // a square pen
      var s; do { s = ri(3, 20, R); } while (4 * s > 99);
      var P0 = 4 * s;
      q.kind = 'long-square'; q.P = P0; q.w = s; q.l = s; q.u = u; q.key = 'lq-' + s;
      q.text = pick(['A farmer in Kenya', 'A school in Riyadh', 'A zoo in Singapore', 'A family in Lima'], R) + ' builds a square pen with ' + P0 + M + ' of fence. How long is each side?';
      dialQ(q, s);
      q.explain = { steps: ['A square has 4 equal sides.', 'Share the fence into 4: ' + P0 + ' ÷ 4 = ' + s + '.', 'Each side is ' + s + M + '.'], fig: { node: function () { return wrap([polyH(rectPts(4, 4), [s + M, s + M, s + M, s + M], { small: true })]); } } };
      return finish(q, function (v) { if (v === P0 / 2) return 'two-sides'; if (Math.abs(v - s) === 1) return 'slip'; return 'count-error'; }, {
        'two-sides': 'That is two sides. A square has 4 equal sides: ' + P0 + ' ÷ 4.',
        'slip': 'So close! Check: 4 sides of your number should make ' + P0 + '.',
        'count-error': 'The fence goes around 4 equal sides. Share ' + P0 + ' into 4 equal parts.'
      });
    }
    var l, w, P, askW = lv === 4 && R() < 0.5;
    do { l = ri(3, lv === 1 ? 9 : 20, R); w = ri(2, lv === 1 ? 6 : 12, R); P = 2 * (l + w); } while (l <= w || P > 99);
    var known = askW ? l : w, ans = askW ? w : l;
    q.kind = 'long-' + (lv <= 2 ? 'pic' : 'words'); q.P = P; q.l = l; q.w = w; q.askW = askW; q.u = u; q.key = 'lg-' + P + '-' + known + lv;
    if (lv <= 2) {
      q.text = 'The perimeter of this rectangle is ' + P + M + '. It is ' + w + M + ' wide. How long is it?';
      q.fig = figOf(q.model, function () { return polyH(rectPts(l, w), ['?', w + M, '', '']); }, keyH('Take away the two ' + w + M + ' sides. The two long sides share what is left.'), 'How do I start?');
    } else if (lv === 3) q.text = 'A rectangle has a perimeter of ' + P + M + '. It is ' + w + M + ' wide. How long is it?';
    else q.text = 'A fence ' + P + M + ' long goes around a rectangular ' + pick(PLACES, R) + '. It is ' + known + M + (askW ? ' long' : ' wide') + '. How ' + (askW ? 'wide' : 'long') + ' is it?';
    dialQ(q, ans);
    var left = P - 2 * known;
    q.explain = { steps: ['Take away the two sides you know: ' + P + ' − ' + known + ' − ' + known + ' = ' + left + '.', 'The other two sides share ' + left + ': half of ' + left + ' is ' + ans + '.', 'It is ' + ans + M + (askW ? ' wide.' : ' long.')], fig: { node: function () { return wrap([polyH(rectPts(l, w), [askW ? l + M : red(l + M), askW ? red(w + M) : w + M, l + M, w + M], { small: true })]); } } };
    return finish(q, function (v) { if (v === P - known || v === P / 2) return 'two-sides'; if (v === left) return 'missing-sides'; if (Math.abs(v - ans) === 1) return 'slip'; return 'count-error'; }, {
      'two-sides': 'A rectangle has two sides of ' + known + M + ', not one. Take both away: ' + P + ' − ' + known + ' − ' + known + ' = ' + left + '.',
      'missing-sides': left + ' is for two sides together. Share it: half of ' + left + '.',
      'slip': 'So close! Check: ' + known + ' + ' + ans + ' + ' + known + ' + ' + ans + ' should make ' + P + '.',
      'count-error': 'Take away the two ' + known + M + ' sides, then halve what is left.'
    });
  }
  function longAudit(q) {
    if (q.kind === 'long-square') return q.P === 4 * q.ans ? (q.explain.fig ? '' : 'no model after a miss') : 'square answer';
    if (2 * (q.l + q.w) !== q.P || q.ans !== (q.askW ? q.w : q.l)) return 'long answer';
    if (q.lv === 4) return q.fig ? 'gold should be words' : q.explain.fig ? '' : 'no model after a miss';
    return levelAudit(q, false);
  }

  /* ================= SAME: same perimeter, different area (and the reverse) ================= */
  var SAME_P = [[[5, 1], [3, 3]], [[6, 1], [4, 3]], [[5, 1], [4, 2]], [[6, 1], [5, 2]], [[7, 1], [4, 4]], [[7, 1], [5, 3]], [[6, 2], [4, 4]], [[7, 1], [6, 2]], [[8, 1], [5, 4]], [[8, 1], [6, 3]], [[7, 2], [5, 4]], [[6, 2], [5, 3]], [[8, 2], [5, 5]], [[8, 2], [6, 4]]];
  var SAME_A = [[[4, 4], [8, 2]], [[6, 1], [3, 2]], [[6, 2], [4, 3]], [[8, 1], [4, 2]], [[4, 1], [2, 2]], [[9, 1], [3, 3]], [[8, 3], [6, 4]], [[5, 2], [10, 1]], [[6, 3], [9, 2]]];
  var GOLD = [[[6, 2], [5, 3], [7, 1], [4, 3]], [[6, 2], [4, 4], [7, 1], [4, 3]], [[5, 2], [4, 3], [6, 1], [10, 1]], [[6, 3], [5, 4], [8, 1], [9, 2]], [[6, 3], [5, 4], [7, 2], [9, 2]], [[8, 2], [6, 4], [9, 1], [4, 4]], [[8, 2], [5, 5], [9, 1], [4, 4]], [[6, 4], [5, 5], [8, 2], [8, 3]]];
  function P_(r) { return 2 * (r[0] + r[1]); } function A_(r) { return r[0] * r[1]; }
  function dims(r) { return r[0] + ' m by ' + r[1] + ' m'; }
  function sameMake(lv, R) {
    var q = { fam: 'same', lv: lv, claim: 'compare', model: modelFor(lv) };
    if (lv === 4) {
      var G0 = pick(GOLD, R), g = G0[0], who = pick(NAMES, R), less = R() < 0.4, win = less ? G0[2] : G0[1], other = less ? G0[1] : G0[2];
      q.kind = 'same-gold'; q.set = G0; q.less = less; q.key = 'sg-' + JSON.stringify(G0) + less;
      q.text = who + '’s garden is ' + dims(g) + ', with ' + P_(g) + ' m of fence. Which garden uses the same length of fence but has ' + (less ? 'less' : 'more') + ' space for plants?';
      q.fig = { node: function () { return wrap([G().row([[G().covered(rectPts(g[0], g[1]), { u: phone() ? 16 : 22 }), who + '’s garden']])]); } };
      var cap = function (r) { return '<span style="display:flex;flex-direction:column;align-items:center;gap:2px">' + miniRect(r) + '<span>' + dims(r) + '</span></span>'; };
      var det = choiceQ(q, [{ t: dims(win), h: cap(win), ok: true }, { t: dims(other), h: cap(other), tag: 'count-error' }, { t: dims(G0[3]), h: cap(G0[3]), tag: 'area-perimeter' }], R);
      q.explain = { steps: ['The fence: ' + dims(g) + ' needs ' + P_(g) + ' m. So do ' + dims(G0[1]) + ' and ' + dims(G0[2]) + '.', 'The space: ' + A_(g) + ' squares, ' + A_(G0[1]) + ' squares and ' + A_(G0[2]) + ' squares.', dims(win) + ' has the same fence and ' + (less ? 'less' : 'more') + ' space.'], fig: { node: function () { return wrap([twoGardens(g, win, [dims(g) + ': ' + A_(g), dims(win) + ': ' + A_(win)], true)]); } } };
      return finish(q, det, {
        'count-error': 'That garden has the same ' + P_(g) + ' m fence, but ' + A_(other) + ' squares inside: ' + (less ? 'more' : 'less') + ' space than ' + A_(g) + ', not ' + (less ? 'less' : 'more') + '.',
        'area-perimeter': 'That garden has the same space, ' + A_(G0[3]) + ' squares, but its fence is ' + P_(G0[3]) + ' m, not ' + P_(g) + ' m. Count around for the fence.',
        'same-perim-area': 'The same fence can hold a different space. Count the squares inside each garden.'
      });
    }
    var what = R() < 0.6 ? 'area' : 'perimeter', pr = pick(what === 'area' ? SAME_P : SAME_A, R), sw = R() < 0.5, r1 = sw ? pr[1] : pr[0], r2 = sw ? pr[0] : pr[1];
    var a = what === 'area' ? A_(r1) : P_(r1), b = what === 'area' ? A_(r2) : P_(r2), thing = pick(['gardens', 'rugs', 'pens', 'plots'], R), one = thing.slice(0, -1);
    q.kind = 'same-' + what; q.r1 = r1; q.r2 = r2; q.what = what; q.key = 'sm-' + what + r1.join('') + r2.join('') + lv;
    var ask = what === 'area' ? 'Both ' + thing + ' have a ' + P_(r1) + ' m fence. Which has more space inside?' : 'Both ' + thing + ' cover ' + A_(r1) + ' squares. Which needs more fence?';
    var caps = what === 'area' ? ['A: fence ' + P_(r1) + ' m', 'B: fence ' + P_(r2) + ' m'] : ['A: ' + A_(r1) + ' squares', 'B: ' + A_(r2) + ' squares'];
    if (lv <= 2) {
      q.text = ask;
      q.fig = figOf(q.model, function () { return twoGardens(r1, r2, caps); }, keyH(what === 'area' ? 'Space inside means area: count the squares in each one.' : 'Fence means perimeter: count the sides of squares around each one.'), 'What do I count?');
    } else q.text = cap1(one) + ' A is ' + dims(r1) + '. ' + cap1(one) + ' B is ' + dims(r2) + '. ' + ask;
    var det2 = choiceQ(q, [{ t: cap1(one) + ' A', ok: a > b, tag: 'count-error' }, { t: cap1(one) + ' B', ok: b > a, tag: 'count-error' }, { t: 'The same', tag: 'same-perim-area' }], R, true);
    q.explain = { steps: what === 'area' ? ['Both fences are ' + P_(r1) + ' m.', 'Count the squares inside: A has ' + a + ', B has ' + b + '.', 'The same fence can hold a different space. ' + (a > b ? 'A' : 'B') + ' has more.'] : ['Both cover ' + A_(r1) + ' squares.', 'Count around: A needs ' + a + ' m, B needs ' + b + ' m.', 'The same space can need a different fence. ' + (a > b ? 'A' : 'B') + ' needs more.'],
      fig: { node: function () { return wrap([twoGardens(r1, r2, what === 'area' ? ['A: ' + a + ' squares', 'B: ' + b + ' squares'] : ['A: fence ' + a + ' m', 'B: fence ' + b + ' m'], true)]); } } };
    return finish(q, det2, {
      'same-perim-area': what === 'area' ? 'The same fence does not always hold the same space. Count the squares inside: ' + a + ' and ' + b + '.' : 'The same space does not always need the same fence. Count around each one: ' + a + ' m and ' + b + ' m.',
      'count-error': what === 'area' ? 'For space, count the squares inside each one: A has ' + a + ', B has ' + b + '.' : 'For fence, count the sides around each one: A needs ' + a + ' m, B needs ' + b + ' m.'
    });
  }
  function cap1(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function sameAudit(q) {
    if (q.kind === 'same-gold') {
      var s = q.set, g = s[0];
      if (P_(s[1]) !== P_(g) || A_(s[1]) <= A_(g) || P_(s[2]) !== P_(g) || A_(s[2]) >= A_(g) || A_(s[3]) !== A_(g) || P_(s[3]) === P_(g)) return 'gold set ' + JSON.stringify(s);
      if (q.choices[q.ans] !== dims(q.less ? s[2] : s[1])) return 'gold answer';
      return q.explain.fig ? '' : 'no model after a miss';
    }
    var same = q.what === 'area' ? P_(q.r1) === P_(q.r2) : A_(q.r1) === A_(q.r2), a = q.what === 'area' ? A_(q.r1) : P_(q.r1), b = q.what === 'area' ? A_(q.r2) : P_(q.r2);
    if (!same || a === b) return 'pair not set up';
    if (q.ans !== (a > b ? 0 : 1)) return 'same answer';
    return levelAudit(q, false);
  }

  /* ================= WHICH: perimeter or area? ================= */
  var JOBS = [['🚧', 'a fence around a garden', 'p'], ['🎀', 'ribbon around the edge of a poster', 'p'], ['💡', 'lights around a window', 'p'], ['🖼️', 'a frame around a photo', 'p'], ['📏', 'tape around the edge of a table', 'p'], ['🧱', 'a wall around a courtyard', 'p'], ['🏃', 'running once around a football pitch', 'p'], ['🌸', 'a border around a noticeboard', 'p'],
    ['🟫', 'carpet to cover a floor', 'a'], ['🎨', 'paint to cover a wall', 'a'], ['🌱', 'grass seed for a whole lawn', 'a'], ['🔲', 'tiles to cover a courtyard floor', 'a'], ['🧺', 'a cloth to cover a table', 'a'], ['📗', 'paper to cover a book', 'a'], ['🪟', 'glass to fill a window', 'a']];
  function whichMake(lv, R) {
    var q = { fam: 'which', lv: lv, claim: 'apply', model: modelFor(lv) };
    if (lv === 4) {
      var around = R() < 0.6, a, b, P, A, M = ' m';
      do { a = ri(3, 12, R); b = ri(2, 9, R); P = 2 * (a + b); A = a * b; } while (a <= b || P === A || a + b === A || P > 99 || A > 99);
      var jb = around ? pick([['Lights go around a window', 'How many metres of lights?'], ['A fence goes around a garden', 'How many metres of fence?'], ['Ribbon goes around a poster', 'How many metres of ribbon?']], R) : pick([['Carpet covers a floor', 'How many square metres of carpet?'], ['Tiles cover a courtyard', 'How many square metres of tiles?'], ['Grass covers a lawn', 'How many square metres of grass?']], R);
      q.kind = 'which-' + (around ? 'p' : 'a'); q.a = a; q.b = b; q.around = around; q.key = 'wc-' + a + '-' + b + around;
      q.text = jb[0] + ' ' + a + ' m long and ' + b + ' m wide. ' + jb[1];
      var sq = function (n) { return n + ' square metres'; };
      var det = choiceQ(q, around ? [{ t: P + M, ok: true }, { t: A + M, tag: 'area-perimeter' }, { t: (a + b) + M, tag: 'two-sides' }] : [{ t: sq(A), ok: true }, { t: sq(P), tag: 'area-perimeter' }, { t: sq(a + b), tag: 'count-error' }], R);
      q.explain = { steps: [around ? 'It goes around the edge, so it is the perimeter.' : 'It covers the inside, so it is the area.', around ? a + ' + ' + b + ' + ' + a + ' + ' + b + ' = ' + P + '.' : a + ' × ' + b + ' = ' + A + '.', 'The answer is ' + (around ? P + M : sq(A)) + '.'], fig: { node: function () { return wrap([polyH(rectPts(a, b), [a + M, b + M, a + M, b + M], { small: true })]); } } };
      return finish(q, det, {
        'area-perimeter': around ? 'Lights, fences and ribbons go around the edge: add the 4 sides. ' + a + ' × ' + b + ' is the space inside.' : 'Carpet, tiles and grass cover the inside: multiply ' + a + ' × ' + b + '. Adding the sides gives the distance around.',
        'two-sides': 'A rectangle has 4 sides. Add all four: ' + a + ' + ' + b + ' + ' + a + ' + ' + b + '.',
        'count-error': 'To cover the inside, find the area: ' + a + ' rows of ' + b + ' squares, ' + a + ' × ' + b + '.'
      });
    }
    var key = keyH('Around the edge: perimeter. Covering the inside: area.');
    if (lv === 3) {
      var wantP = R() < 0.6, one = pick(JOBS.filter(function (j) { return (j[2] === 'p') === wantP; }), R), oth = shuffle(JOBS.filter(function (j) { return (j[2] === 'p') !== wantP; }), R).slice(0, 2);
      q.kind = 'which-three'; q.job = one; q.want = wantP ? 'p' : 'a'; q.key = 'w3-' + one[1];
      q.text = 'Which job needs the ' + (wantP ? 'perimeter' : 'area') + '?';
      var det3 = choiceQ(q, [{ t: cap1(one[1]), ok: true }, { t: cap1(oth[0][1]), tag: 'area-perimeter' }, { t: cap1(oth[1][1]), tag: 'area-perimeter' }], R);
      q.explain = { steps: ['Perimeter is the distance around the edge. Area is the space inside.', cap1(one[1]) + (wantP ? ' goes around the edge.' : ' covers the inside.'), 'So it needs the ' + (wantP ? 'perimeter.' : 'area.')], fig: { node: function () { return wrap([cards([[one[0], one[1]]]), key]); } } };
      return finish(q, det3, { 'area-perimeter': wantP ? 'Look for the job that goes around the edge, like a fence or a ribbon.' : 'Look for the job that covers the inside, like carpet or paint.', 'count-error': 'Around the edge is perimeter; covering the inside is area.' });
    }
    var jb2 = pick(JOBS, R);
    q.kind = 'which-one'; q.job = jb2; q.key = 'w1-' + jb2[1] + lv;
    q.text = 'Do you need the perimeter or the area for ' + jb2[1] + '?';
    q.fig = figOf(q.model, function () { return cards([[jb2[0], jb2[1]]]); }, key, 'Around or inside?');
    var det1 = choiceQ(q, [{ t: 'The perimeter', ok: jb2[2] === 'p', tag: 'area-perimeter' }, { t: 'The area', ok: jb2[2] === 'a', tag: 'area-perimeter' }], R, true);
    q.explain = { steps: [cap1(jb2[1]) + (jb2[2] === 'p' ? ' goes around the edge.' : ' covers the inside.'), jb2[2] === 'p' ? 'The distance around is the perimeter.' : 'The space inside is the area.'], fig: { node: function () { return wrap([cards([[jb2[0], jb2[1]]]), key]); } } };
    return finish(q, det1, { 'area-perimeter': jb2[2] === 'p' ? 'This goes around the edge, like a fence. That is the perimeter.' : 'This covers the inside, like a carpet. That is the area.', 'count-error': 'Around the edge is perimeter; covering the inside is area.' });
  }
  function whichAudit(q) {
    if (q.kind === 'which-p' || q.kind === 'which-a') { var want = q.around ? 2 * (q.a + q.b) + ' m' : q.a * q.b + ' square metres'; return q.choices[q.ans] !== want ? 'which answer' : q.explain.fig ? '' : 'no model after a miss'; }
    if (q.kind === 'which-three') return q.choices[q.ans] !== cap1(q.job[1]) || q.job[2] !== q.want ? 'which-three answer' : q.fig ? 'level 3 should be words' : '';
    if (q.choices[q.ans] !== (q.job[2] === 'p' ? 'The perimeter' : 'The area')) return 'which-one answer';
    return levelAudit(q, false);
  }

  /* ================= WHITEBOARDS ================= */
  function T(x, y, s, cls, style) { var o = { t: 'text', x: Math.round(x), y: Math.round(y), 'text-anchor': 'middle', cls: cls || 'lab', txt: String(s) }; if (style) o.style = style; return o; }
  function L(x1, y1, x2, y2, cls, style) { var o = { t: 'line', x1: Math.round(x1 * 10) / 10, y1: Math.round(y1 * 10) / 10, x2: Math.round(x2 * 10) / 10, y2: Math.round(y2 * 10) / 10 }; if (cls) o.cls = cls; if (style) o.style = style; return o; }
  function final(s, y) { var bg = s.length <= 20; return T(300, bg && y > 320 ? 320 : y || 320, s, bg ? 'big good' : 'lab good'); }
  function cross(x, y, w) { return [L(x - w, y - 12, x + w, y + 4, 'cross')]; }
  // place a shape (grid units) in a box of the board: returns a mapper and drawing helpers
  function frame(p, bx, by, bw, bh) {
    var b = bbox(p), s = Math.min(bw / b.w, bh / b.h, 46), ox = bx + (bw - b.w * s) / 2 - b.x * s, oy = by + (bh - b.h * s) / 2 - b.y * s;
    function X(x) { return ox + x * s; } function Y(y) { return oy + y * s; }
    var A = 0; p.forEach(function (a, i) { var c = p[(i + 1) % p.length]; A += a[0] * c[1] - c[0] * a[1]; }); var sg = A > 0 ? 1 : -1;
    var placed = [], at = {}; // label boxes written so far; where each side's label went (a later label for that side replaces it in place)
    return {
      s: s, X: X, Y: Y,
      outline: function (cls) { return [{ t: 'path', d: 'M' + p.map(function (q) { return Math.round(X(q[0])) + ' ' + Math.round(Y(q[1])); }).join(' L') + ' Z', cls: cls || '' }]; },
      cells: function () { return cellsOf(p).map(function (c) { return { t: 'rect', x: Math.round(X(c[0])), y: Math.round(Y(c[1])), width: Math.round(s), height: Math.round(s), style: 'stroke:#9AA5B1;stroke-width:1.5' }; }); },
      label: function (i, txt, cls) {
        var a = p[i], c = p[(i + 1) % p.length], dx = c[0] - a[0], dy = c[1] - a[1], ln = Math.sqrt(dx * dx + dy * dy) || 1, nx = dy / ln * sg, ny = -dx / ln * sg;
        var mx = (X(a[0]) + X(c[0])) / 2, my = (Y(a[1]) + Y(c[1])) / 2, side = Math.abs(nx) > 0.45, w = String(txt).length * 6;
        // a label that would land on one already written (the two walls of a small notch) slides along its side, then out
        if (at[i]) return T(at[i][0], at[i][1], txt, cls || 'small');
        var ex = dx / ln, ey = dy / ln, room = Math.max(0, ln * s / 2 - w - 4), bw = String(txt).length * 11 + 4, best = null;
        [[0, 0], [room, 0], [-room, 0], [0, 16], [room, 16], [-room, 16]].some(function (o) {
          var x = mx + nx * (side ? 12 + w : 14) + ex * o[0] + nx * o[1], y = my + ny * 14 + (side ? 8 : ny > 0 ? 14 : 0) + ey * o[0] + ny * o[1], b = { l: x - bw / 2, r: x + bw / 2, t: y - 18, b: y + 3 };
          if (!best) best = [x, y];
          if (placed.some(function (q) { return b.l < q.r && b.r > q.l && b.t < q.b && b.b > q.t; })) return false;
          best = [x, y]; placed.push(b); return true;
        });
        at[i] = best; return T(best[0], best[1], txt, cls || 'small');
      },
      edge: function (i, cls) { var a = p[i], c = p[(i + 1) % p.length]; return L(X(a[0]), Y(a[1]), X(c[0]), Y(c[1]), cls || 'hop back', 'stroke-width:7'); },
      // the corner square at pts[0]: its two sides on the edge
      corner: function () {
        var a = p[0], n1 = p[1], n2 = p[p.length - 1], d1 = [Math.sign(n1[0] - a[0]), Math.sign(n1[1] - a[1])], d2 = [Math.sign(n2[0] - a[0]), Math.sign(n2[1] - a[1])];
        return [L(X(a[0]), Y(a[1]), X(a[0] + d1[0]), Y(a[1] + d1[1]), 'hop back', 'stroke-width:7'), L(X(a[0]), Y(a[1]), X(a[0] + d2[0]), Y(a[1] + d2[1]), 'hop back', 'stroke-width:7')];
      }
    };
  }
  // a length written over the "?" on the same side: a thick halo in the board's colour rubs the "?" out
  function over(t) { t.style = (t.style ? t.style + ';' : '') + 'paint-order:stroke;stroke:#FDFDFB;stroke-width:14px;stroke-linejoin:round'; return t; }
  function labelsAll(f, txts, cls) { return txts.map(function (t, i) { return t === '' ? null : f.label(i, t, cls); }).filter(Boolean); }
  // the working column on the right of the board (x 380-590): an equation, a crossed-out claim, the answer
  var CX = 485;
  function eqT(s, y, cls) { return T(CX, y, s, cls || (s.length > 13 ? 'small' : 'lab')); }
  function claim(nm, v, y) { var t = nm + ': ' + v + '?'; return [T(CX, y, t, 'small red')].concat(cross(CX, y, Math.min(100, t.length * 6))); }
  function answer(s) { return T(CX, 312, s, 'big good'); }
  var SHAPE = [62, 50, 270, 220]; // where the shape sits (x, y, w, h)
  function frameL(p) { return frame(p, SHAPE[0], SHAPE[1], SHAPE[2], SHAPE[3]); }
  var boards = {
    around: function (q, R) {
      var shp, nm = pick(NAMES, R);
      do { shp = polyInst(R, function (x) { return x.n >= 4; }, [1], 2, 10, 40); } while (q.lens && shp.lens.join() === q.lens.join());
      var lens = shp.lens, P = sum(lens), f = frameL(shp.pts), drop = ri(0, lens.length - 1, R);
      return { title: 'Add every side', steps: [
        { say: 'What is the perimeter of this shape?', ink: f.outline().concat(labelsAll(f, lens.map(function (v) { return v + ' m'; }))) },
        { say: 'Count the sides first. This shape has ' + shp.n + ' sides, so we add ' + shp.n + ' numbers.', ink: shp.pts.map(function (v, i) { return f.edge(i, 'ring'); }).concat([eqT(shp.n + ' sides', 90, 'lab')]) },
        { say: nm + ' adds only ' + (shp.n - 1) + ' sides and gets ' + (P - lens[drop]) + '. One side is missing.', ink: claim(nm, P - lens[drop], 160) },
        { say: 'Add all ' + shp.n + ': ' + lens.join(' + ') + ' = ' + P + '.', ink: [eqT(lens.join('+') + ' = ' + P, 230)] },
        { say: 'The perimeter is ' + P + ' metres.', ink: [answer(P + ' m')] }] };
    },
    grid: function (q, R) {
      var p, P, A, nm = pick(NAMES, R);
      do { p = R() < 0.5 ? rectPts(ri(3, 6, R), ri(2, 4, R)) : (function () { var c = ri(4, 6, R), d = 4, a = ri(2, c - 2, R); return Lp(a, 2, c, d); })() /* every side at least 2 */; P = sum(sidesOf(p)); A = areaOf(p); } while (A === P || (q.pts && JSON.stringify(p) === JSON.stringify(q.pts)));
      var f = frameL(p), sd = sidesOf(p);
      return { title: 'Sides, not squares', steps: [
        { say: 'Each square is 1 metre on each side. How far is it around the shape?', ink: f.cells().concat(f.outline()) },
        { say: nm + ' counts the squares inside: ' + A + '. That is the area, not the distance around.', ink: claim(nm, A + ' m', 90) },
        { say: 'Count the sides of squares along the edge instead. A corner square has 2 sides on the edge.', ink: f.corner().concat([eqT('corner: 2 sides', 150, 'small')]) },
        { say: 'Go around, one side at a time: ' + sd.join(' + ') + ' = ' + P + '.', ink: labelsAll(f, sd.map(String)).concat([eqT(sd.join('+') + ' = ' + P, 220)]) },
        { say: 'It is ' + P + ' metres around.', ink: [answer(P + ' m')] }] };
    },
    rect: function (q, R) {
      var a, b, nm = pick(NAMES, R); do { a = ri(4, 12, R); b = ri(2, 7, R); } while (a <= b || (a === q.a && b === q.b) || a * b === 2 * (a + b));
      var f = frameL(rectPts(a, b)), P = 2 * (a + b);
      return { title: 'Two labels, four sides', steps: [
        { say: 'Only two sides of this rectangle have numbers.', ink: f.outline().concat([f.label(0, a + ' m'), f.label(1, b + ' m')]) },
        { say: nm + ' adds ' + a + ' + ' + b + ' = ' + (a + b) + '. But a rectangle has 4 sides.', ink: claim(nm, a + b, 90) },
        { say: 'Opposite sides are equal. The bottom is ' + a + ' and the left side is ' + b + '.', ink: [f.label(2, a + ' m', 'small red'), f.label(3, b + ' m', 'small red')] },
        { say: 'Add all four: ' + a + ' + ' + b + ' + ' + a + ' + ' + b + ' = ' + P + '.', ink: [eqT(a + '+' + b + '+' + a + '+' + b + ' = ' + P, 200)] },
        { say: 'The perimeter is ' + P + ' metres.', ink: [answer(P + ' m')] }] };
    },
    side: function (q, R) {
      var S, sd, nm = pick(NAMES, R);
      do { S = Lboard(R); sd = sidesOf(S.p); } while (sd[3] === sd[1] || (q.pts && JSON.stringify(S.p) === JSON.stringify(q.pts)));
      var p = S.p, f = frameL(p), ans = sd[1], big = sd[5], part = sd[3];
      return { title: 'Find a hidden side', steps: [
        { say: 'How long is the side with the question mark?', ink: f.outline().concat(labelsAll(f, sd.map(function (v, i) { return i === 1 ? '?' : v + ' m'; }))) },
        { say: 'Find the long side that runs the same way. The ? side and the ' + part + ' metre side together make the ' + big + ' metre side.', ink: [f.edge(1, 'ring'), f.edge(3, 'ring'), f.edge(5), eqT('? + ' + part + ' = ' + big, 90)] },
        { say: nm + ' adds them: ' + big + ' + ' + part + ' = ' + (big + part) + '. But the ? side is shorter than ' + big + '.', ink: claim(nm, big + part, 160) },
        { say: 'Subtract: ' + big + ' − ' + part + ' = ' + ans + '.', ink: [eqT(big + ' − ' + part + ' = ' + ans, 230)] },
        { say: 'The ? side is ' + ans + ' metres.', ink: [answer(ans + ' m')] }] };
    },
    hidden: function (q, R) {
      var S, sd, P, nm = pick(NAMES, R);
      do { S = Lboard(R); sd = sidesOf(S.p); P = sum(sd); } while (q.pts && JSON.stringify(S.p) === JSON.stringify(q.pts));
      var p = S.p, f = frameL(p), lab = sum(LSHOW.map(function (i) { return sd[i]; }));
      return { title: 'The hidden sides', steps: [
        { say: 'What is the perimeter of this shape?', ink: f.outline().concat(labelsAll(f, sd.map(function (v, i) { return LSHOW.indexOf(i) >= 0 ? v + ' m' : ''; }))) },
        { say: 'Count the sides: 6. Only 4 have numbers. ' + nm + ' adds only those and gets ' + lab + '.', ink: claim(nm, lab, 80) },
        { say: 'Find the missing sides from the sides across from them: ' + sd[5] + ' − ' + sd[3] + ' = ' + sd[1] + ', and ' + sd[4] + ' − ' + sd[0] + ' = ' + sd[2] + '.', ink: [f.edge(1), f.edge(2), f.label(1, sd[1] + ' m', 'small red'), f.label(2, sd[2] + ' m', 'small red'), eqT(sd[5] + ' − ' + sd[3] + ' = ' + sd[1], 140, 'small'), eqT(sd[4] + ' − ' + sd[0] + ' = ' + sd[2], 175, 'small')] },
        { say: 'Add all 6 sides: ' + sd.join(' + ') + ' = ' + P + '.', ink: [eqT(sd.join('+') + ' = ' + P, 240, 'small')] },
        { say: 'The perimeter is ' + P + ' metres.', ink: [answer(P + ' m')] }] };
    },
    gap: function (q, R) {
      var shp, nm = pick(NAMES, R);
      do { shp = polyInst(R, function (x) { return x.n <= 5; }, [1, 2], 2, 14, 60); } while (q.lens && shp.lens.join() === q.lens.join());
      var lens = shp.lens, P = sum(lens), qi = ri(0, lens.length - 1, R), known = lens.filter(function (v, i) { return i !== qi; }), K = sum(known), f = frameL(shp.pts);
      return { title: 'A missing side', steps: [
        { say: 'The perimeter of this shape is ' + P + ' metres. How long is the side with the question mark?', ink: f.outline().concat(labelsAll(f, lens.map(function (v, i) { return i === qi ? '?' : v + ' m'; }))).concat([eqT('perimeter ' + P + ' m', 60, 'small')]) },
        { say: 'Add the sides you know: ' + known.join(' + ') + ' = ' + K + '.', ink: [eqT(known.join('+') + ' = ' + K, 120)] },
        { say: nm + ' says ' + K + '. But that is the sides we know, not the missing one.', ink: claim(nm, K, 180) },
        { say: 'Take them away from the perimeter: ' + P + ' − ' + K + ' = ' + lens[qi] + '.', ink: [eqT(P + ' − ' + K + ' = ' + lens[qi], 240)] },
        { say: 'The missing side is ' + lens[qi] + ' metres.', ink: [f.edge(qi, 'ring'), answer(lens[qi] + ' m')] }] };
    },
    long: function (q, R) {
      var l, w, nm = pick(NAMES, R); do { l = ri(4, 12, R); w = ri(2, 6, R); } while (l <= w || (l === q.l && w === q.w));
      var P = 2 * (l + w), left = P - 2 * w, f = frameL(rectPts(l, w));
      return { title: 'A missing length', steps: [
        { say: 'A rectangle has a perimeter of ' + P + ' metres. It is ' + w + ' metres wide. How long is it?', ink: f.outline().concat([f.label(0, '?'), f.label(1, w + ' m'), f.label(2, '?'), f.label(3, w + ' m'), eqT('perimeter ' + P + ' m', 60, 'small')]) },
        { say: 'Take away both ' + w + ' metre sides: ' + P + ' − ' + w + ' − ' + w + ' = ' + left + '.', ink: [f.edge(1, 'ring'), f.edge(3, 'ring'), eqT(P + ' − ' + w + ' − ' + w + ' = ' + left, 120)] },
        { say: nm + ' says ' + left + '. But ' + left + ' is the two long sides together.', ink: claim(nm, left, 180) },
        { say: 'Share ' + left + ' between the two long sides: half of ' + left + ' is ' + l + '.', ink: [over(f.label(0, l + ' m', 'small red')), over(f.label(2, l + ' m', 'small red')), eqT(left + ' ÷ 2 = ' + l, 240)] },
        { say: 'It is ' + l + ' metres long.', ink: [answer(l + ' m')] }] };
    },
    same: function (q, R) {
      var pr; do { pr = pick(SAME_P, R); } while (q.r1 && (JSON.stringify(pr) === JSON.stringify([q.r1, q.r2]) || JSON.stringify(pr) === JSON.stringify([q.r2, q.r1])));
      var r1 = pr[0], r2 = pr[1], nm = pick(NAMES, R), f1 = frame(rectPts(r1[0], r1[1]), 30, 60, 250, 140), f2 = frame(rectPts(r2[0], r2[1]), 320, 60, 250, 140), win = A_(r1) > A_(r2) ? f2 : f1;
      var ring = function (f, r) { return { t: 'rect', x: Math.round(f.X(0) - 10), y: Math.round(f.Y(0) - 10), width: Math.round(r[0] * f.s + 20), height: Math.round(r[1] * f.s + 20), cls: 'ring' }; };
      return { title: 'Same fence, different space', steps: [
        { say: 'Two gardens on squared paper. Each square is 1 metre.', ink: f1.cells().concat(f1.outline(), f2.cells(), f2.outline(), [T(155, 40, 'A', 'lab'), T(445, 40, 'B', 'lab')]) },
        { say: 'Count around each one: A is ' + P_(r1) + ' metres and B is ' + P_(r2) + ' metres. The same fence.', ink: [T(155, 236, 'fence ' + P_(r1) + ' m', 'small'), T(445, 236, 'fence ' + P_(r2) + ' m', 'small')] },
        { say: nm + ' says they must have the same space. Let’s check.', ink: [T(300, 280, nm + ': same space?', 'small red')] },
        { say: 'Count the squares inside: A has ' + A_(r1) + ' and B has ' + A_(r2) + '.', ink: cross(300, 280, 100).concat([T(155, 322, A_(r1) + ' squares', 'small'), T(445, 322, A_(r2) + ' squares', 'small')]) },
        { say: 'The same fence can hold a different space. ' + (A_(r1) > A_(r2) ? 'A' : 'B') + ' has more.', ink: [A_(r1) > A_(r2) ? ring(f1, r1) : ring(f2, r2)] }] };
    },
    which: function (q, R) {
      var a, b; do { a = ri(4, 8, R); b = ri(2, 4, R); } while (a * b === 2 * (a + b) || (a === q.a && b === q.b));
      var p = rectPts(a, b), f1 = frame(p, 40, 50, 230, 140), f2 = frame(p, 330, 50, 230, 140), P = 2 * (a + b), jb = pick(JOBS, R), nm = pick(NAMES, R), isP = jb[2] === 'p';
      // the ring takes in the shape and its caption (written at y 222, centred at 155 or 445), so it never cuts through the words
      var ring = function (f) { var cx = f === f1 ? 155 : 445, cw = (f === f1 ? 'around: ' + P + ' m' : 'inside: ' + a * b + ' squares').length * 11, l = Math.min(f.X(0) - 12, cx - cw / 2 - 8), r = Math.max(f.X(0) + a * f.s + 12, cx + cw / 2 + 8), t = f.Y(0) - 12; return { t: 'rect', x: Math.round(l), y: Math.round(t), width: Math.round(r - l), height: Math.round(Math.max(b * f.s + 24, 234 - t)), cls: 'ring' }; };
      return { title: 'Around or inside?', steps: [
        { say: 'Perimeter is the distance around the edge, like a fence.', ink: f1.outline().concat([0, 1, 2, 3].map(function (i) { return f1.edge(i); }), [T(155, 222, 'around: ' + P + ' m', 'small')]) },
        { say: 'Area is the space inside, like a carpet. We count squares.', ink: f2.cells().concat(f2.outline(), [T(445, 222, 'inside: ' + a * b + ' squares', 'small')]) },
        { say: nm + ' needs ' + jb[1] + '. Does it go around, or cover the inside?', ink: [T(300, 270, jb[1].length > 30 ? (isP ? 'it goes around' : 'it covers the inside') : jb[1], 'small')] },
        { say: isP ? 'It goes around the edge, so it needs the perimeter.' : 'It covers the inside, so it needs the area.', ink: [ring(isP ? f1 : f2), final(isP ? 'perimeter' : 'area', 325)] }] };
    }
  };

  function boardAudit(B) {
    if (B.steps.length < 3 || B.steps.length > 6) return B.steps.length + ' steps';
    var size = { big: 46, lab: 28, small: 22, tick: 20 };
    for (var s = 0; s < B.steps.length; s++) for (var k = 0; k < B.steps[s].ink.length; k++) {
      var sh = B.steps[s].ink[k], bad = false;
      if (sh.t === 'rect') bad = sh.x < 0 || sh.y < 0 || sh.x + sh.width > 600 || sh.y + sh.height > 340;
      else if (sh.t === 'line') bad = [sh.x1, sh.x2].some(function (x) { return x < 0 || x > 600; }) || [sh.y1, sh.y2].some(function (y) { return y < 0 || y > 340; });
      else if (sh.t === 'circle') bad = sh.cx - sh.r < 0 || sh.cx + sh.r > 600 || sh.cy - sh.r < 0 || sh.cy + sh.r > 340;
      else if (sh.t === 'path') { var nums = sh.d.match(/-?\d+(\.\d+)?/g).map(Number); for (var j = 0; j < nums.length; j += 2) if (nums[j] < 0 || nums[j] > 600 || nums[j + 1] < 0 || nums[j + 1] > 340) bad = true; }
      else if (sh.t === 'text') { var fs = size[(sh.cls || 'lab').split(' ')[0]] || 30, w = String(sh.txt).length * fs * 0.5; bad = sh.x - w / 2 < 0 || sh.x + w / 2 > 600 || sh.y - fs * 0.75 < 0 || sh.y > 340; }
      if (bad) return 'shape outside the board: ' + JSON.stringify(sh);
    }
    return '';
  }

  var fam = {
    around: { make: aroundMake, audit: aroundAudit },
    grid: { make: gridMake, audit: gridAudit },
    rect: { make: rectMake, audit: rectAudit },
    side: { make: sideMake, audit: sideAudit },
    hidden: { make: hiddenMake, audit: hiddenAudit },
    gap: { make: gapMake, audit: gapAudit },
    long: { make: longMake, audit: longAudit },
    same: { make: sameMake, audit: sameAudit },
    which: { make: whichMake, audit: whichAudit }
  };
  Object.keys(fam).forEach(function (k) { fam[k].board = boards[k]; });
  // no tip or text has an em dash, and square units appear only in area questions
  function tagAudit(q) {
    var tips = q.tips || {};
    for (var t in tips) if (/—/.test(tips[t])) return 'em dash in tip ' + t;
    if (/—/.test(q.text)) return 'em dash in text';
    if (q.fam !== 'which' && /square (m|cm|metres)/.test(q.text + (q.choices || []).join(' '))) return 'square units in a perimeter question';
    return '';
  }
  function skill(id, f) {
    var F = fam[f];
    return {
      id: id,
      make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var q = F.make(lv, R); q.level = lv; return q; }, R, recent || []); },
      board: function (q, R) { return F.board(q, R); },
      audit: function (q) { return (q.fam !== f ? 'wrong family ' + q.fam : '') || F.audit(q) || tagAudit(q); },
      boardAudit: boardAudit
    };
  }
  window.G23Perimeter = { lev: lev, fresh: fresh, boardAudit: boardAudit, fam: fam, skill: skill, tagAudit: tagAudit };
})();
