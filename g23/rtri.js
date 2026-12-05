/* Right triangle for Grade 10 (Right-triangle trigonometry, g10-trig). Trigonometry built from similarity
   (curriculum/k10/MANIPULATIVES-RESEARCH.md, Grade 10): a right triangle with a dilation slider (the triangle grows from
   the reference angle's vertex, earlier sizes stay as dashed outlines) and a live ratio table, so a student sees that
   opposite ÷ hypotenuse stays the same for a given angle whatever the size; an angle slider that changes the ratios
   (and a Record button, so students build their own small sine table); tap an angle (A or B) and the labels opposite and
   adjacent re-assign while the hypotenuse stays put; tap a side to name it; any orientation (rot, flip), so "opposite"
   is not always the vertical side. The model and the symbols change together: every size or angle change rewrites the
   ratio lines ("opp ÷ hyp = 3 ÷ 5 = 0.60").
   Vertices: A and B are the acute angles, C the right angle. Side a = BC (opposite A), b = AC (adjacent to A), c = AB
   (the hypotenuse). The reference angle θ is at A unless ref is 'B'.
   G23Tools.rtri(cfg) -> { node, get(), set(example), lock(), onChange(fn) }
   cfg.legs: [opp, adj] side lengths for angle A at size 1 (a Pythagorean family such as [3, 4]); or
   cfg.angle: angle A in degrees (then the hypotenuse is k units long).  cfg.k: the size (scale factor or hypotenuse).
   cfg.size: { min, max, step } shows the dilation slider.  cfg.turn: { min, max, step } shows the angle slider (angle mode).
   cfg.ref: 'A' | 'B'.  cfg.tap: true lets the student tap an angle to stand at it (relabels).
   cfg.pick: true lets the student tap a side; get().picked is that side's role from the current angle.
   cfg.roles: true | false (label sides opposite, adjacent, hypotenuse and colour them).  cfg.lengths: true | false.
   cfg.text: { a, b, c } replaces a side's printed length ('x', '?', '12 m').  cfg.angleText: what the reference angle's arc
   shows ('θ', '40°'; default θ, or the degrees in angle mode).  cfg.otherText: text at the other acute angle.
   cfg.letters: true prints A, B, C at the vertices.  cfg.rot: turn the drawing (degrees).  cfg.flip: mirror it.
   cfg.ratios: [] | ['oh', 'ah', 'oa'] (unnamed side ratios) | ['sin', 'cos', 'tan'] (named) for the live table.
   cfg.record: true adds a Record button and a table of recorded rows.  cfg.ghosts: false hides earlier sizes.
   cfg.still: a picture only.  cfg.W, cfg.H: the drawing's size (default 360 x 230).
   get() -> { angle (A, in degrees), ref, refAngle (the angle stood at), k, opp, adj, hyp (for the angle stood at),
     a, b, c, oh, ah, oa (ratios to 2 d.p.), sizes: [sizes visited], angles: [angles visited], recorded: [{ angle, k, oh, ah, oa }],
     picked: 'opp'|'adj'|'hyp'|null, pickedSide: 'a'|'b'|'c'|null, taps, peeks, log }
   set(example) accepts { k, angle, ref, pick, sizes: [visit these sizes in turn], angles: [...], recorded: [[angle, k], ...] }.
   G23Tools.rtri.state(cfg, example): the same state get() would report, with no DOM (for g23/tools/validate.js).
   G23Fig.rtri(cfg): a still picture (HTML string, no DOM needed).  G23Fig.trigtable({ angles, fns }): a small table of
   sin, cos and tan to 4 decimal places (no calculator needed to look a value up). G23Trig: the helpers (tv: a table value). */
(function () {
  'use strict';
  var D2R = Math.PI / 180, MINUS = '−';
  var COL = { opp: '#C2571A', adj: '#1F6FB2', hyp: '#7A3E9D', ink: '#2B3A4A', soft: '#9AA5B1', ang: '#B03A2E' };
  var ROLE = { opp: 'opposite', adj: 'adjacent', hyp: 'hypotenuse' }, SHORT = { opp: 'opp', adj: 'adj', hyp: 'hyp' };
  function r2(x) { return Math.round(x * 100) / 100; }
  function fmt(x) { var r = Math.round(x * 10) / 10; return Math.abs(r - Math.round(r)) < 1e-9 ? String(Math.round(r)) : r.toFixed(1); }
  function f2(x) { return (Math.round(x * 100) / 100).toFixed(2); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function uniq(list) { var out = []; list.forEach(function (x) { if (out.indexOf(x) < 0) out.push(x); }); return out; }
  // a four-figure table value: what a student reads from the table
  function tv(fn, deg) { return +Math[fn](deg * D2R).toFixed(4); }
  window.G23Trig = { tv: tv, D2R: D2R, deg: function (rad) { return rad / D2R; } };

  /* ================= the model: pure, no DOM ================= */
  function model(cfg, ex) {
    cfg = cfg || {}; ex = ex || {};
    var legs = cfg.legs, turn = cfg.turn, size = cfg.size;
    var angle = legs ? Math.atan2(legs[0], legs[1]) / D2R : +(cfg.angle != null ? cfg.angle : 40);
    var k = +(cfg.k != null ? cfg.k : (size ? size.min : legs ? 1 : 10)), ref = cfg.ref === 'B' ? 'B' : 'A';
    var sizes = [k], angles = [angle], recorded = [], taps = 0, picked = null;
    function clampK(v) { if (!size) return v; return Math.max(size.min, Math.min(size.max, Math.round(v / (size.step || 1)) * (size.step || 1))); }
    function clampA(v) { if (!turn || legs) return angle; return Math.max(turn.min, Math.min(turn.max, Math.round(v / (turn.step || 1)) * (turn.step || 1))); }
    (ex.sizes || []).forEach(function (v) { k = clampK(+v); sizes.push(k); });
    (ex.angles || []).forEach(function (v) { angle = clampA(+v); angles.push(angle); });
    (ex.recorded || []).forEach(function (r) { var a = Array.isArray(r) ? r : [r.angle, r.k]; if (a[0] != null) { angle = clampA(+a[0]); angles.push(angle); } if (a[1] != null) { k = clampK(+a[1]); sizes.push(k); } recorded.push(row(angle, k)); });
    if (ex.angle != null) { angle = clampA(+ex.angle); angles.push(angle); }
    if (ex.k != null) { k = clampK(+ex.k); sizes.push(k); }
    if (ex.ref) { if ((ex.ref === 'B' ? 'B' : 'A') !== ref) taps++; ref = ex.ref === 'B' ? 'B' : 'A'; }
    if (ex.pick) picked = ex.pick;
    function sidesAt(ang, kk) { if (legs) return { a: kk * legs[0], b: kk * legs[1], c: kk * Math.sqrt(legs[0] * legs[0] + legs[1] * legs[1]) }; return { a: kk * Math.sin(ang * D2R), b: kk * Math.cos(ang * D2R), c: kk }; }
    function row(ang, kk) { var s = sidesAt(ang, kk); return { angle: r2(ang), k: kk, oh: r2(s.a / s.c), ah: r2(s.b / s.c), oa: r2(s.a / s.b) }; }
    var s = sidesAt(angle, k), A = ref === 'A';
    var role = { a: A ? 'opp' : 'adj', b: A ? 'adj' : 'opp', c: 'hyp' };
    var opp = A ? s.a : s.b, adj = A ? s.b : s.a;
    return { angle: r2(angle), ref: ref, refAngle: r2(A ? angle : 90 - angle), k: k, a: s.a, b: s.b, c: s.c, opp: opp, adj: adj, hyp: s.c,
      oh: r2(opp / s.c), ah: r2(adj / s.c), oa: r2(opp / adj), role: role,
      sizes: uniq(sizes), angles: uniq(angles.map(r2)), recorded: recorded, picked: picked ? (role[picked] || picked) : null, pickedSide: picked && role[picked] ? picked : null,
      taps: taps, peeks: 0, log: [] };
  }

  /* ================= drawing (pure strings, so a still picture needs no DOM) ================= */
  // base coordinates (y up): C at the origin, A on the x axis, B on the y axis; then flip, turn, and fit
  function geometry(cfg, st, kFit) {
    var W = cfg.W || 360, H = cfg.H || 230, pad = cfg.pad != null ? cfg.pad : (cfg.roles !== false && cfg.roles !== 'hide' ? 46 : 32), rot = (cfg.rot || 0) * D2R, flip = cfg.flip ? -1 : 1;
    function pts(ang, kk) {
      var a = cfg.legs ? kk * cfg.legs[0] : kk * Math.sin(ang * D2R), b = cfg.legs ? kk * cfg.legs[1] : kk * Math.cos(ang * D2R);
      // homothety about A: A stays put as the size changes
      var A0 = [b, 0], C0 = [0, 0], B0 = [0, a];
      return [A0, B0, C0].map(function (p) { var x = flip * p[0], y = p[1]; return [x * Math.cos(rot) - y * Math.sin(rot), -(x * Math.sin(rot) + y * Math.cos(rot))]; });
    }
    function shift(P, Aref) { return P.map(function (p) { return [p[0] - Aref[0], p[1] - Aref[1]]; }); }
    // the fit: the largest triangle the sliders allow (all angles in angle mode) sets one scale for every size
    var fitAngles = cfg.turn && !cfg.legs ? (function () { var l = []; for (var g = cfg.turn.min; g <= cfg.turn.max; g += cfg.turn.step || 5) l.push(g); return l; })() : [st.angle];
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    fitAngles.forEach(function (g) { var P = pts(g, kFit); P = shift(P, P[0]); P.forEach(function (p) { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }); });
    var sc = Math.min((W - 2 * pad) / Math.max(1e-6, maxX - minX), (H - 2 * pad) / Math.max(1e-6, maxY - minY));
    var ox = pad + ((W - 2 * pad) - (maxX - minX) * sc) / 2 - minX * sc, oy = pad + ((H - 2 * pad) - (maxY - minY) * sc) / 2 - minY * sc;
    function place(ang, kk) { var P = pts(ang, kk); P = shift(P, P[0]); return P.map(function (p) { return [ox + p[0] * sc, oy + p[1] * sc]; }); }
    return { W: W, H: H, place: place };
  }
  function n2(x) { return Math.round(x * 10) / 10; }
  function unit(v) { var L = Math.sqrt(v[0] * v[0] + v[1] * v[1]) || 1; return [v[0] / L, v[1] / L]; }
  function svgString(cfg, st, opt) {
    opt = opt || {};
    var kFit = cfg.size ? cfg.size.max : st.k, G = geometry(cfg, st, kFit), P = G.place(st.angle, st.k), A = P[0], B = P[1], C = P[2];
    var cen = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3], roles = cfg.roles !== false && cfg.roles !== 'hide';
    var s = '<svg class="rt-svg" viewBox="0 0 ' + G.W + ' ' + G.H + '" role="img" aria-label="' + esc(opt.alt || describe(cfg, st)) + '">';
    s += '<polygon points="' + [A, B, C].map(function (p) { return n2(p[0]) + ',' + n2(p[1]); }).join(' ') + '" fill="#F3F7FB" stroke="none"/>';
    // earlier sizes: dashed outlines (similar triangles share the angle at A)
    if (cfg.size && cfg.ghosts !== false && !cfg.still) st.sizes.filter(function (v) { return v !== st.k; }).slice(-5).forEach(function (v) {
      var Q = G.place(st.angle, v); s += '<polygon points="' + Q.map(function (p) { return n2(p[0]) + ',' + n2(p[1]); }).join(' ') + '" fill="none" stroke="#B9C2CC" stroke-width="1.6" stroke-dasharray="5 4"/>';
    });
    // the sides, coloured by role when roles are shown
    var sideP = { a: [B, C], b: [A, C], c: [A, B] };
    ['a', 'b', 'c'].forEach(function (nm) {
      var p = sideP[nm], r = st.role[nm], col = roles ? COL[r] : COL.ink, pk = st.pickedSide === nm;
      s += '<line x1="' + n2(p[0][0]) + '" y1="' + n2(p[0][1]) + '" x2="' + n2(p[1][0]) + '" y2="' + n2(p[1][1]) + '" stroke="' + col + '" stroke-width="' + (pk ? 7 : roles ? 5 : 3.5) + '" stroke-linecap="round"/>';
      if (cfg.pick && !cfg.still) s += '<line class="rt-hit rt-side" data-side="' + nm + '" role="button" tabindex="0" aria-label="Side ' + sideName(nm) + '" x1="' + n2(p[0][0]) + '" y1="' + n2(p[0][1]) + '" x2="' + n2(p[1][0]) + '" y2="' + n2(p[1][1]) + '" stroke="transparent" stroke-width="30" stroke-linecap="round"/>';
    });
    // right angle at C
    var u1 = unit([A[0] - C[0], A[1] - C[1]]), u2 = unit([B[0] - C[0], B[1] - C[1]]), q = 13;
    s += '<polyline points="' + n2(C[0] + u1[0] * q) + ',' + n2(C[1] + u1[1] * q) + ' ' + n2(C[0] + (u1[0] + u2[0]) * q) + ',' + n2(C[1] + (u1[1] + u2[1]) * q) + ' ' + n2(C[0] + u2[0] * q) + ',' + n2(C[1] + u2[1] * q) + '" fill="none" stroke="' + COL.ink + '" stroke-width="2"/>';
    // angle arcs: the angle stood at is marked; the other acute angle is faint (and tappable)
    function arc(V, P1, P2, on, txt, nm) {
      var a1 = unit([P1[0] - V[0], P1[1] - V[1]]), a2 = unit([P2[0] - V[0], P2[1] - V[1]]), r = on ? 28 : 22, cross = a1[0] * a2[1] - a1[1] * a2[0];
      var out = '<path d="M' + n2(V[0] + a1[0] * r) + ' ' + n2(V[1] + a1[1] * r) + ' A' + r + ' ' + r + ' 0 0 ' + (cross > 0 ? 1 : 0) + ' ' + n2(V[0] + a2[0] * r) + ' ' + n2(V[1] + a2[1] * r) + '" fill="none" stroke="' + (on ? COL.ang : COL.soft) + '" stroke-width="' + (on ? 3 : 2) + '"' + (on ? '' : ' stroke-dasharray="3 3"') + '/>';
      var bis = unit([a1[0] + a2[0], a1[1] + a2[1]]), half = Math.acos(Math.max(-1, Math.min(1, a1[0] * a2[0] + a1[1] * a2[1]))) / 2, need = (txt ? String(txt).length * 5 + 4 : 0) / Math.max(0.05, Math.sin(half)), dist = Math.max(r + 15, need);
      if (dist > 74) dist = -20;  // too narrow inside: label just outside the vertex
      if (txt) out += '<text paint-order="stroke" stroke="#fff" stroke-width="4" x="' + n2(V[0] + bis[0] * dist) + '" y="' + n2(V[1] + bis[1] * dist + 6) + '" text-anchor="middle" font-size="' + (on ? 18 : 15) + '" font-weight="800" fill="' + (on ? COL.ang : '#56606E') + '" font-style="' + (/θ/.test(txt) ? 'italic' : 'normal') + '">' + esc(txt) + '</text>';
      if (cfg.tap && !cfg.still) out += '<circle class="rt-hit rt-ang" data-ang="' + nm + '" role="button" tabindex="0" aria-label="Stand at angle ' + nm + '" cx="' + n2(V[0] + bis[0] * 20) + '" cy="' + n2(V[1] + bis[1] * 20) + '" r="26" fill="transparent"/>';
      return out;
    }
    var refTxt = cfg.angleText != null ? cfg.angleText : cfg.turn ? Math.round(st.refAngle) + '°' : 'θ', othTxt = cfg.otherText || '';
    if (st.ref === 'A') { s += arc(A, B, C, true, refTxt, 'A'); s += arc(B, A, C, false, othTxt, 'B'); }
    else { s += arc(B, A, C, true, refTxt, 'B'); s += arc(A, B, C, false, othTxt, 'A'); }
    // side labels: role (coloured) and length, outside the triangle
    ['a', 'b', 'c'].forEach(function (nm) {
      var p = sideP[nm], M = [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2], nv = unit([M[0] - cen[0], M[1] - cen[1]]), r = st.role[nm];
      var len = cfg.text && cfg.text[nm] != null ? cfg.text[nm] : cfg.lengths === false ? '' : fmt(st[nm]);
      var lines = [];
      if (roles) lines.push({ t: ROLE[r], c: COL[r], sz: 13, w: 800 });
      if (len !== '') lines.push({ t: len, c: len === '?' ? COL.ang : COL.ink, sz: 17, w: 900, it: /^[a-z]$/.test(len) });
      if (!lines.length) return;
      var off = 14 + Math.abs(nv[0]) * (roles ? 30 : 12) + (lines.length > 1 ? 6 : 0), hw = roles ? 40 : 16, x = Math.max(hw, Math.min(G.W - hw, M[0] + nv[0] * off)), y = Math.max(14, Math.min(G.H - 6 - (lines.length - 1) * 17, M[1] + nv[1] * off - (lines.length - 1) * 8 + 5));
      lines.forEach(function (l, i) { s += '<text x="' + n2(x) + '" y="' + n2(y + i * 17) + '" text-anchor="middle" font-size="' + l.sz + '" font-weight="' + l.w + '" fill="' + l.c + '"' + (l.it ? ' font-style="italic"' : '') + ' paint-order="stroke" stroke="#fff" stroke-width="3">' + esc(l.t) + '</text>'; });
    });
    if (cfg.letters) [['A', A], ['B', B], ['C', C]].forEach(function (x) { var nv = unit([x[1][0] - cen[0], x[1][1] - cen[1]]); s += '<text x="' + n2(x[1][0] + nv[0] * 16) + '" y="' + n2(x[1][1] + nv[1] * 16 + 6) + '" text-anchor="middle" font-size="16" font-weight="900" fill="#56606E">' + x[0] + '</text>'; });
    return s + '</svg>';
  }
  function sideName(nm) { return { a: 'BC', b: 'AC', c: 'AB' }[nm]; }
  function describe(cfg, st) {
    var t = 'A right triangle; the right angle is at C. ';
    t += 'Standing at angle ' + st.ref + (cfg.turn ? ' (' + Math.round(st.refAngle) + ' degrees)' : '') + '. ';
    if (cfg.roles !== false) t += 'Opposite side ' + sideName(st.ref === 'A' ? 'a' : 'b') + ', adjacent side ' + sideName(st.ref === 'A' ? 'b' : 'a') + ', hypotenuse AB. ';
    return t;
  }
  function ratioRows(cfg, st) {
    var named = (cfg.ratios || []).indexOf('sin') >= 0, ang = cfg.angleText && !cfg.turn ? cfg.angleText : Math.round(st.refAngle) + '°';
    var defs = { oh: ['opp', 'hyp', st.opp, st.hyp, 'sin'], ah: ['adj', 'hyp', st.adj, st.hyp, 'cos'], oa: ['opp', 'adj', st.opp, st.adj, 'tan'] };
    return (cfg.ratios || []).map(function (r) {
      var key = { sin: 'oh', cos: 'ah', tan: 'oa' }[r] || r, d = defs[key];
      return { key: key, name: named ? d[4] + ' ' + ang : '', top: d[0], bot: d[1], tv: fmt(d[2]), bv: fmt(d[3]), val: f2(d[2] / d[3]) };
    });
  }

  var T = window.G23Tools = window.G23Tools || {};
  function el(tag, a, kids) {
    var e = document.createElement(tag);
    if (a) for (var k in a) { var v = a[k]; if (v == null || v === false) continue; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  T.rtri = function (cfg) {
    cfg = Object.assign({}, cfg || {});
    var still = !!cfg.still, locked = still, subs = [], log = [], t0 = Date.now();
    var ex = { sizes: [], angles: [], recorded: [] }, cur = {};  // the student's actions, replayed through the model
    function get() { var st = model(cfg, { sizes: ex.sizes, angles: ex.angles, recorded: ex.recorded, ref: cur.ref, pick: cur.pick }); st.log = log.slice(); return st; }
    var root = el('div', { 'class': 'rt' + (still ? ' rt-still' : ''), role: 'group', 'aria-label': 'Right triangle' });
    var draw = el('div', { 'class': 'rt-draw' }); root.appendChild(draw);
    var panel = el('div', { 'class': 'rt-panel' }), sizeIn = null, angIn = null, sizeLab = null, angLab = null, recB = null, table = null, recT = null, note = el('p', { 'class': 'rt-note', 'aria-live': 'polite' });
    if (!still) {
      if (cfg.size) {
        sizeLab = el('span', { 'class': 'rt-slab' });
        sizeIn = el('input', { type: 'range', 'class': 'rt-range', min: cfg.size.min, max: cfg.size.max, step: cfg.size.step || 1, value: get().k, 'aria-label': 'Size of the triangle' });
        sizeIn.addEventListener('input', function () { if (locked) return; ex.sizes.push(+sizeIn.value); logIt({ a: 'size', k: +sizeIn.value }); changed(); });
        panel.appendChild(el('label', { 'class': 'rt-slider' }, [el('span', { 'class': 'rt-sname', text: cfg.legs ? 'Size' : 'Hypotenuse' }), sizeIn, sizeLab]));
      }
      if (cfg.turn && !cfg.legs) {
        angLab = el('span', { 'class': 'rt-slab' });
        angIn = el('input', { type: 'range', 'class': 'rt-range', min: cfg.turn.min, max: cfg.turn.max, step: cfg.turn.step || 1, value: get().angle, 'aria-label': 'Angle at A in degrees' });
        angIn.addEventListener('input', function () { if (locked) return; ex.angles.push(+angIn.value); logIt({ a: 'angle', deg: +angIn.value }); changed(); });
        panel.appendChild(el('label', { 'class': 'rt-slider' }, [el('span', { 'class': 'rt-sname', text: 'Angle' }), angIn, angLab]));
      }
      if ((cfg.ratios || []).length) { table = el('div', { 'class': 'rt-ratios' }); panel.appendChild(table); }
      if (cfg.record) {
        recB = el('button', { type: 'button', 'class': 'rt-btn', text: '＋ Record this row', onclick: function () { if (locked) return; var st = get(); ex.recorded.push([st.angle, st.k]); logIt({ a: 'record', deg: st.angle, k: st.k }); changed(); } });
        recT = el('table', { 'class': 'rt-rec' });
        panel.appendChild(el('div', { 'class': 'rt-recrow' }, [recB, recT]));
      }
      if (cfg.tap || cfg.pick) panel.appendChild(note);
      if (panel.children.length) root.appendChild(panel);
      draw.addEventListener('click', function (e) { var t = e.target; if (locked || !t.getAttribute) return; if (t.getAttribute('data-ang')) stand(t.getAttribute('data-ang')); else if (t.getAttribute('data-side')) pickSide(t.getAttribute('data-side')); });
      draw.addEventListener('keydown', function (e) { if (e.key !== 'Enter' && e.key !== ' ') return; var t = e.target; if (t.getAttribute && (t.getAttribute('data-ang') || t.getAttribute('data-side'))) { e.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
    }
    function stand(nm) { if (cur.ref === nm || (!cur.ref && (cfg.ref || 'A') === nm)) return; cur.ref = nm; logIt({ a: 'stand', at: nm }); changed(); }
    function pickSide(nm) { cur.pick = nm; logIt({ a: 'pick', side: nm }); changed(); }
    function logIt(e) { e.ms = Date.now() - t0; log.push(e); if (log.length > 200) log.shift(); }
    function paint() {
      var st = get();
      draw.innerHTML = svgString(cfg, st);
      if (sizeLab) { sizeLab.textContent = cfg.legs ? '×' + st.k : fmt(st.k); sizeIn.value = st.k; sizeIn.disabled = locked; }
      if (angLab) { angLab.textContent = Math.round(st.angle) + '°'; angIn.value = st.angle; angIn.disabled = locked; }
      if (table) {
        table.innerHTML = '';
        ratioRows(cfg, st).forEach(function (r) {
          table.appendChild(el('div', { 'class': 'rt-rrow rt-r-' + r.key }, [
            r.name ? el('b', { 'class': 'rt-rname', text: r.name + ' =' }) : null,
            el('span', { 'class': 'rt-frac' }, [el('span', { 'class': 'rt-' + r.top, text: r.top }), el('i', { text: ' ÷ ' }), el('span', { 'class': 'rt-' + r.bot, text: r.bot })]),
            el('span', { 'class': 'rt-num', text: '= ' + r.tv + ' ÷ ' + r.bv }), el('b', { 'class': 'rt-val', text: '= ' + r.val })]));
        });
      }
      if (recT) {
        recT.innerHTML = '';
        if (st.recorded.length) {
          var named = (cfg.ratios || []).indexOf('sin') >= 0;
          recT.appendChild(el('tr', {}, [el('th', { text: 'angle' }), el('th', { text: cfg.legs ? 'size' : 'hyp' }), el('th', { text: named ? 'sin' : 'opp ÷ hyp' })]));
          st.recorded.slice(-4).forEach(function (r) { recT.appendChild(el('tr', {}, [el('td', { text: Math.round(r.angle) + '°' }), el('td', { text: cfg.legs ? '×' + r.k : fmt(r.k) }), el('td', { text: f2(r.oh) })])); });
        }
        recB.disabled = locked;
      }
      if (cfg.tap || cfg.pick) note.textContent = st.pickedSide ? 'You picked ' + sideName(st.pickedSide) + '.' : cfg.tap ? 'Standing at angle ' + st.ref + '. Tap the other angle to stand there.' : 'Tap a side.';
      root.classList.toggle('rt-locked', locked && !still);
      [].forEach.call(draw.querySelectorAll('.rt-hit'), function (h) { if (locked) { h.removeAttribute('tabindex'); h.removeAttribute('role'); } });
    }
    function changed() { paint(); var st = get(); subs.forEach(function (f) { f(st); }); }
    paint();
    return {
      node: root, get: get, onChange: function (f) { subs.push(f); },
      set: function (s) {
        s = s || {};
        ex = { sizes: (s.sizes || []).slice().concat(s.k != null ? [s.k] : []), angles: (s.angles || []).slice().concat(s.angle != null ? [s.angle] : []), recorded: (s.recorded || []).slice() };
        cur = { ref: s.ref || null, pick: s.pick || null };
        if (!still) logIt({ a: 'set' });
        changed();
      },
      lock: function () { locked = true; paint(); }
    };
  };
  T.rtri.state = model;

  /* still pictures (strings) */
  var F = window.G23Fig = window.G23Fig || {};
  F.rtri = function (cfg) {
    cfg = Object.assign({}, cfg || {}, { still: true });
    var st = model(cfg, { ref: cfg.ref, pick: cfg.pick });
    return '<div class="rt rt-still">' + '<div class="rt-draw">' + svgString(cfg, st) + '</div></div>';
  };
  // a small trig table: rows of angles, columns sin, cos, tan to 4 decimal places
  F.trigtable = function (o) {
    o = o || {}; var fns = o.fns || ['sin', 'cos', 'tan'], angles = o.angles || [30, 45, 60];
    var s = '<table class="rt-table" aria-label="Trig table"><thead><tr><th>angle</th>' + fns.map(function (f) { return '<th>' + f + '</th>'; }).join('') + '</tr></thead><tbody>';
    angles.forEach(function (a) { s += '<tr><td>' + a + '°</td>' + fns.map(function (f) { return '<td>' + tv(f, a).toFixed(4) + '</td>'; }).join('') + '</tr>'; });
    return s + '</tbody></table>';
  };
})();
