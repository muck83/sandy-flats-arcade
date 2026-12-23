/* Sandy Flats world: from a student's look to a plan for building it in 3D. No page and no graphics in here.
   Everything is measured in the units of the 2D drawing (sfa-avatar.js): x 0 to 120 across with the middle at 60, y down, feet at
   154. One unit is 1/95 of a metre in the world.
   plan(parts) -> [{ key, s, mode, ... }]: each drawing with the way it becomes solid (see world/puff.js for the modes). */
(function (root) {
  'use strict';
  var MID = 60, FLOOR = 154, U = 1 / 95, DEPTH = .87;   // DEPTH: how deep the body is for its width

  // the body's outline as half-widths, one for every half unit of y
  function outline(path) {
    var t = path.match(/[MCQLZ]|-?\d+(?:\.\d+)?/g), i = 0, p = [0, 0], pts = [], c = '', n = function () { return +t[i++]; };
    function curve(q) { for (var k = 1; k <= 40; k++) { var a = k / 40, r = q.map(function (v) { return v.slice(); }); while (r.length > 1) r = r.slice(1).map(function (v, j) { return [r[j][0] + (v[0] - r[j][0]) * a, r[j][1] + (v[1] - r[j][1]) * a]; }); pts.push(r[0]); } p = q[q.length - 1]; }
    while (i < t.length) {
      if (/[MCQLZ]/.test(t[i])) c = t[i++]; if (c === 'Z') continue;
      if (c === 'M') { p = [n(), n()]; pts.push(p); c = 'L'; } else if (c === 'L') curve([p, [n(), n()]]); else if (c === 'Q') curve([p, [n(), n()], [n(), n()]]); else curve([p, [n(), n()], [n(), n()], [n(), n()]]);
    }
    var ys = pts.map(function (q) { return q[1]; }), y0 = Math.min.apply(0, ys), y1 = Math.max.apply(0, ys), w = [];
    for (var y = y0; y <= y1 + 1e-6; y += .5) {
      var m = 0; for (var k = 1; k < pts.length; k++) { var a = pts[k - 1], b = pts[k]; if ((a[1] - y) * (b[1] - y) > 0 || a[1] === b[1]) continue; var f = (y - a[1]) / (b[1] - a[1]); if (f >= 0 && f <= 1) m = Math.max(m, Math.abs(a[0] + (b[0] - a[0]) * f - MID)); }
      w.push(m);
    }
    return { y0: y0, y1: y1, at: function (y) { var q = (y - y0) * 2, j = Math.floor(q); if (q < 0 || q > w.length - 1) return 0; return w[j] + ((w[j + 1] == null ? w[j] : w[j + 1]) - w[j]) * (q - j); } };
  }
  // how far the front of the body stands out at (x, y)
  function skin(O) { return function (x, y) { var w = O.at(y), d = x - MID; return w > Math.abs(d) ? DEPTH * Math.sqrt(w * w - d * d) : 0; }; }

  /* The 2D art has a dark line round every shape. In 3D the light does that job, so the line becomes a slightly deeper shade of
     the shape itself. Lines with nothing inside them (a smile, whiskers, stitching) stay as they are. */
  var INK = '#141428';
  function hex(h) { h = h.slice(1); if (h.length === 3) h = h.replace(/./g, '$&$&'); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function deeper(h, k) { return '#' + hex(h).map(function (v) { return ('0' + Math.round(v * (1 - k)).toString(16)).slice(-2); }).join(''); }
  function soften(s, base) {
    // a thick dark line under a coloured one is an outline too
    s = String(s || '').replace(/(<path d="([^"]+)"[^>]*?stroke=")#141428("[^>]*\/>)(?=<path d="\2"[^>]*?stroke="(#[0-9a-fA-F]{3,6})")/g, function (m, a, d, b, c) { return a + deeper(c, .16) + b; });
    return s.replace(/<[a-z]+ [^>]*>/g, function (t) {
      var f = / fill="([^"]+)"/.exec(t); if (!f || f[1] === 'none' || t.indexOf('stroke="' + INK + '"') < 0) return t;
      return t.replace('stroke="' + INK + '"', 'stroke="' + (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(f[1]) ? deeper(f[1], .16) : deeper(base, .16)) + '"');
    });
  }

  /* hats modelled by hand (world/hats.js). Everything else is rounded out from its drawing, so a hat added to the shop later still
     shows. FIT: head coverings, fitted to the head all round with the back closed. */
  var MADE = [1, 2, 3, 5, 6, 7, 9, 10, 11, 12, 15, 16, 24, 25, 26], FIT = [31, 32, 33, 34, 66, 67, 68, 69, 70];
  var FLATHAT = [4, 8, 14, 17, 22, 27, 28, 30, 35, 42, 48, 49, 57, 58, 60, 61, 62];   // thin or two-sided hats: a cushion, not a dome
  var PACK = { 14: '#FF8A1F', 43: '#B48CFF' }, BACKTH = { 14: 9, 43: 9, 28: 11, 44: 9 };
  function slotsOf(i) { var A = root.SFA_AVATAR; return A && A.slots ? A.slots(i) : []; }

  function plan(P) {
    var L = P.look, out = [], b = P.base; function add(key, s, mode, o) { if (!s) return; var q = { key: key, s: s, mode: mode }; for (var k in o) q[k] = o[k]; out.push(q); }
    if (P.wild) add('spikes', '<path d="' + [1, -1].map(function (d) { return [[20, 66], [-3, 60], [9, 78], [-7, 82], [14, 96]].map(function (q, i) { return (i ? 'L' : 'M') + (d > 0 ? q[0] : 120 - q[0]) + ' ' + q[1]; }).join(' ') + ' Z'; }).join(' ') + '" fill="' + deeper(b, .4) + '"/>', 'pillow', { z: -4, r: 8, th: 5 });
    P.xb.forEach(function (q) { add('back' + q.i, soften(q.s, '#c0c4d8'), 'drape', { r: BACKTH[q.i] || 5, th: BACKTH[q.i] || 3, z: BACKTH[q.i] ? 0 : 4, flat: BACKTH[q.i] ? 1 : 0, pack: PACK[q.i] }); });
    P.xu.forEach(function (q) { add('under' + q.i, soften(q.s, '#c0c4d8'), 'pillow', { z: 2, r: 5, th: 15 }); });
    add('kind', soften(P.kb, b), 'pillow', { z: -2, r: 13, th: 9 });
    add('hairb', soften(P.hb, P.hbase), 'shell', { r: 8, th: 4, front: .3 });
    if (P.kf) add('kindf', '<g clip-path="url(#' + P.id + 'k)">' + soften(P.kf, b) + '</g>', 'relief', { z: 0, r: 6, th: 2, below: L.o ? 104 : 200 });
    if (L.f !== 15) add('paint', soften(P.paint, b), 'relief', { z: .15, r: 2, th: .5 });
    add('eyes', P.eyes, 'relief', { z: P.kf ? 1.9 : .3, r: 9, th: 3.6, eyes: 1 }); add('mouth', P.mouth, 'relief', { z: P.kf ? 2.1 : .2, r: 4, th: 1.5 });
    add('hairf', soften(P.hf, P.hbase), 'shell', { r: 7, th: 5, fill: 66 });
    P.xf.forEach(function (q) {
      var s = slotsOf(q.i), has = function (n) { return s.indexOf(n) >= 0; }, a = soften(q.s, '#c0c4d8'), k = 'extra' + q.i;
      if (has('back')) add(k, a, 'relief', { z: .6, r: 3, th: 2 });
      else if (has('nose') && !has('face')) add(k, a, 'relief', { z: .5, r: 8, th: 6 });
      else if (has('face')) add(k, a, 'relief', q.i === 34 ? { z: 3, r: 8, th: 11 } : { z: 4.2, r: 3, th: 2 });
      else if (has('neck')) add(k, a, q.i === 3 || q.i === 23 || q.i === 41 || q.i === 38 ? 'collar' : 'relief', { z: .8, r: 5, th: 4 });
      else if (has('ears')) add(k, a, 'pillow', { z: 1, r: 8, th: 8 });
      else if (has('held') || has('feet') && has('hand')) add(k, a, 'pillow', { z: 48, r: 7, th: 6 });
      else if (has('feet')) add(k, a, 'pillow', { z: 9, r: 7, th: 11 });
      else add(k, a, 'pillow', { z: 17, r: 7, th: 6, hand: has('lhand') ? 'l' : 'r' });
    });
    if (L.h) {
      if (MADE.indexOf(L.h) >= 0) out.push({ key: 'hat', mode: 'made', hat: L.h, s: P.hat });
      else add('hat', soften(P.hat, P.outfit), FLATHAT.indexOf(L.h) >= 0 ? 'pillow' : 'shell', FLATHAT.indexOf(L.h) >= 0 ? { z: 0, r: 10, th: 9 } : { r: 8, th: 5, open: L.h === 63 || L.h === 19 || L.h === 20 || L.h === 37 ? 1 : 0, fill: FIT.indexOf(L.h) >= 0 ? 200 : 70 });
    }
    return out;
  }
  // companions: the twelve with a model of their own (world/beasts.js); the others are rounded out from their picture
  var BEASTS = { 48: 'snake', 13: 'dragon', 27: 'owl', 31: 'falcon', 33: 'butterfly', 26: 'monkey', 47: 'lizard', 1: 'kitten', 10: 'fox', 64: 'wolf', 9: 'octopus', 71: 'ghost' };
  root.WORLD_LOOK = { U: U, MID: MID, FLOOR: FLOOR, DEPTH: DEPTH, outline: outline, skin: skin, soften: soften, plan: plan, MADE: MADE, FIT: FIT, BEASTS: BEASTS, x: function (x) { return (x - MID) * U; }, y: function (y) { return (FLOOR - y) * U; } };
})(typeof window !== 'undefined' ? window : globalThis);
