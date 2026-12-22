/* Integer Fighters paint: the light, the drawing kit the cast's art files use, and the layered arena.
   Every shape is drawn twice: its colour, and its surface direction (the way it faces) written as a colour. light() then
   shades each pixel from the two, so parts look round under one sunset. Display only. Browser global SFA_PAINT; in Node
   only the pure parts are usable (QUALITY, nextQuality, limb, mood).

   THE KIT: art.draw(k) in fighters/cast/<key>.js draws one fighter for one frame. Coordinates are stage pixels in the
   fighter's own space: x grows towards the opponent (the kit mirrors it), y grows downwards, the hip is near 0,0.
   A fighter stands about 95 px tall. Draw far parts first.
     k.P       the skeleton's points this frame, each {x, y}: hip chest sh neck head eF eB (elbows) hF hB (hands) kF kB
               (knees) fF fB (ankles) tF tB (toes); F is the near side, B the far side. P.ang: body turn in degrees
     k.low     y of the lowest point of the body: the sand, when the fighter stands
     k.L k.w   lengths and widths from the data, in pixels. k.C colours. k.S darker shades (k.dark(col, f), k.mix(a, b, t))
     k.t       ms, for sways and flickers; stands still with reduced motion (k.calm)
     k.mood    'fight' | 'hurt' | 'win' | 'ko'
     k.move    the move being played ('light' ... or null when idle); k.key: its key number; k.u: 0..1 through that key;
               k.pose: the pose name it is heading for
     k.tool    null, or { kind, x, y, u }: a stretching tool in use (a key with tool: 'name'). x, y is the point to hit; u
               goes 0..1 as it reaches out and 1..0 as it comes back in the next key. Draw the tool from the hand
               towards x, y by u. At u = 1 it must touch
     k.q       0 simple (slow device: skip extras), 1 chunky, 2 fine
   Points: k.mid(a, b, t), k.at(a, dx, dy), k.along(a, dir, len, side), k.dir(a, b)
     k.H(f, u)  a point on the head: f forwards, u up, in rig units (the head's radius is d.len.head), turned with the head
     k.B(f, u)  a point on the trunk: f forwards from the spine in px, u from 0 (hip) to 1 (chest), turned with the trunk
   Lit shapes (o: { g: gloss 0..200 }, optional):
     k.tube(a, b, w0, w1, col, o)      a round limb; o.ends: 0 leaves the ends flat
     k.ball(a, r, col, o)
     k.egg(a, rx, ry, deg, col, o)     a turned ellipse
     k.slab(points, col, nx, ny, o)    a flat face; nx, ny (-1..1) says which way it faces (0, 0 = the viewer)
     k.curve(points, w0, w1, col, o)   a round rope or tail through the points
   Unlit: k.line(a, b, w, col) a painted mark; k.shape(points, col) a painted patch;
     k.glow(a, r, col), k.neon(a, b, w, col) shine by themselves and are never shaded
   k.over(fn)  draws fn's shapes with a soft shadow on whatever is already behind them: use it for each nearer part
   k.face(o)   the pixel eyes and mouth for the mood: o.f, o.u (eye position on the head), o.brow: false, o.scale, o.mouth: false,
               o.rim (a pale colour that shows on dark skin)
   k.boot(ankle, toe, w, col) and k.fist(hand, r, col): plain ones, if a fighter needs them. */
(function (root) {
  'use strict';
  var isNode = typeof module !== 'undefined' && module.exports && typeof require === 'function';
  var SK = root.SFA_SKELETON || (isNode ? require('./skeleton.js') : null);
  var W = 384, H = 216, GY = SK.GY, OFF = 230, SC = SK.SC;
  var M = 60, HZ = 128, SUN = { x: 196, y: 108 }; // the layers' extra width each side; the horizon; the sun
  function rad(d) { return d * Math.PI / 180; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mid(a, b, t) { return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) }; }
  function mkc(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function darken(hex, f) {
    var n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(function (v) { return Math.round(Math.min(255, v * f)); });
    return '#' + ((1 << 24) + (c[0] << 16) + (c[1] << 8) + c[2]).toString(16).slice(1);
  }
  function mixHex(a, b, t) {
    var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), c = [16, 8, 0].map(function (s) { return Math.round(lerp((x >> s) & 255, (y >> s) & 255, t)); });
    return '#' + ((1 << 24) + (c[0] << 16) + (c[1] << 8) + c[2]).toString(16).slice(1);
  }
  function hexRgb(h) { var n = parseInt(h.slice(1, 7), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  // a tapered quad from a (width w0) to b (width w1), its ends square to a→b; points go a+, b+, b-, a-
  function limb(a, b, w0, w1) {
    var dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, h0 = w0 / 2, h1 = w1 / 2;
    return [{ x: a.x + nx * h0, y: a.y + ny * h0 }, { x: b.x + nx * h1, y: b.y + ny * h1 },
      { x: b.x - nx * h1, y: b.y - ny * h1 }, { x: a.x - nx * h0, y: a.y - ny * h0 }];
  }
  // the face to draw: knocked out, winning, just hit (hurtT counts down in ms) or fighting
  function mood(f) { return f.down ? 'ko' : f.win ? 'win' : f.hurtT > 0 ? 'hurt' : 'fight'; }

  /* ---------- quality: how much each device draws ---------- */
  var QUALITY = [{ R: 1, glow: false, sand: false, shadow: false }, { R: 1, glow: true, sand: true, shadow: true }, { R: 2, glow: true, sand: true, shadow: true }];
  /* The level after a stretch of play at level q: fps is the frames shown a second, work the ms of script a frame.
     A slow device drops a level at once; only a chunky device with plenty to spare moves up to fine (at the next fight), but not again that day if fine was
     too much for it (capped). A school Chromebook measured 60, 60 and 59 frames a second at the three levels. */
  function nextQuality(q, fps, work, capped) {
    if (q > 0 && fps < (q === 2 ? 45 : 27)) return q - 1;
    if (q === 1 && !capped && fps > 56 && work < 8) return 2;
    return q;
  }
  /* What this device managed, kept for the day: one bad lesson (a busy network, twenty tabs) never dulls it for good. */
  var KEY = 'sfaFightersLook', saved = null;
  function today() { return new Date().toDateString(); }
  function level() {
    if (!saved || saved.day !== today()) {
      saved = null; try { saved = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* no storage, or not ours */ }
      if (!saved || saved.day !== today() || !QUALITY[saved.q]) saved = { q: 1, cap: false, day: today() };
    }
    return saved;
  }
  function startQuality() { return level().q; }
  function isCapped() { return !!level().cap; }
  function rememberQuality(q, cap) { var l = level(); l.q = q; if (cap) l.cap = true; try { localStorage.setItem(KEY, JSON.stringify(l)); } catch (e) { /* no storage */ } }

  /* ---------- light ---------- */
  var BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(function (v) { return (v + 0.5) / 16 - 0.5; });
  /* Lights one fighter. o: colours, n: normals, both read back once for the box round the body. */
  function light(o, n, R, bx, by, bw, bh, face, wx, wy, glow) {
    var img = o.getImageData(bx, by, bw, bh), d = img.data, nw = bw / R, nd = n.getImageData(bx / R, by / R, nw, bh / R).data, m, N = bw * bh, on = new Uint8Array(N), i, j, x, y;
    for (i = 0; i < N; i++) on[i] = d[i * 4 + 3] >= 110 ? 1 : 0;
    var kx = SUN.x > wx ? 0.42 : -0.42, ky = -0.58, kz = 0.70, hx = kx * 0.6, hy = ky * 0.6, hz = 0.86;
    for (y = 0; y < bh; y++) for (x = 0; x < bw; x++) {
      i = y * bw + x; j = i * 4;
      var X = wx + (bx + x) / R - OFF / 2, Y = wy + (by + y) / R;
      if (!on[i]) {
        // the outline: ink, turning to sunset gold on the side that faces the sun
        var l = x > 0 && on[i - 1], r = x < bw - 1 && on[i + 1], u = y > 0 && on[i - bw], w = y < bh - 1 && on[i + bw];
        if (!(l || r || u || w)) { d[j + 3] = 0; continue; }
        var ox = (l ? 1 : 0) - (r ? 1 : 0), oy = (u ? 1 : 0) - (w ? 1 : 0), q = SUN.x > X ? ox : -ox, warm = q > 0 || (q === 0 && oy < 0);
        d[j] = warm ? 150 : 24; d[j + 1] = warm ? 62 : 12; d[j + 2] = warm ? 48 : 40; d[j + 3] = 255; continue;
      }
      d[j + 3] = 255; m = R > 1 ? ((y >> 1) * nw + (x >> 1)) * 4 : j;
      var gl = nd[m + 2]; if (gl > 225) { d[j] = d[j] * 0.97; d[j + 1] = d[j + 1] * 0.94; continue; }
      var nx = (nd[m] - 128) / 126 * face, ny = (nd[m + 1] - 128) / 126, rr = nx * nx + ny * ny; if (nd[m + 3] < 60) { nx = ny = rr = 0; } if (rr > 1) { var k = 1 / Math.sqrt(rr); nx *= k; ny *= k; rr = 1; }
      var nz = Math.sqrt(1 - rr), dif = (nx * kx + ny * ky + nz * kz + 0.22) / 1.22;
      dif = clamp(dif - (Y - (GY - 70)) * 0.0016, 0, 1);
      var bands = R > 1 ? 9 : 6, b = BAY[(y & 3) * 4 + (x & 3)] * (R > 1 ? 0.8 : 0.55); dif = clamp(Math.round(dif * bands + b) / bands, 0, 1);
      var c0 = d[j], c1 = d[j + 1], c2 = d[j + 2];
      var r0 = c0 * (0.36 + 0.80 * dif) + 6, g0 = c1 * (0.26 + 0.84 * dif) + 1, b0 = c2 * (0.46 + 0.56 * dif) + 14 * (1 - dif);
      // light thrown up by the pale sand
      if (ny > 0.3) { var up = (ny - 0.3) * 0.34 * clamp((Y - (GY - 90)) / 90, 0.15, 1); r0 += 150 * up * (c0 / 255 + 0.35); g0 += 104 * up * (c1 / 255 + 0.3); b0 += 50 * up * (c2 / 255 + 0.25); }
      // the sun behind catches the edges
      var sx = SUN.x - X, sy = SUN.y - Y - 20, sl = Math.sqrt(sx * sx + sy * sy) || 1, e = (nx * sx + ny * sy) / sl;
      if (e > 0.74 || e < -0.86) { // only where the body really ends, never on a crease inside it
        var sg = e > 0 ? 1 : -1, tx = x + Math.round(sg * sx / sl * 3.2 * R), ty = y + Math.round(sg * sy / sl * 3.2 * R);
        if (tx >= 0 && ty >= 0 && tx < bw && ty < bh && on[ty * bw + tx]) e = 0;
      }
      if (e > 0.74) { e = Math.min(1, (e - 0.74) / 0.16); r0 += 205 * e; g0 += 112 * e; b0 += 34 * e; }
      else if (e < -0.86) { r0 += 14; g0 += 8; b0 += 44; }
      if (gl) { var h = nx * hx + ny * hy + nz * hz; if (h > 0.95) { h = Math.min(1, (h - 0.95) / 0.035) * gl; r0 += h; g0 += h * 0.94; b0 += h * 0.82; } }
      if (glow) { var gx = glow.x - X, gy = glow.y - Y, g2 = gx * gx + gy * gy, gd = Math.sqrt(g2 + 260), lam = (nx * gx + ny * gy + nz * 16) / gd; if (lam > 0) { lam *= glow.a * 900 / (g2 + 700); r0 += glow.c[0] * lam * (0.35 + c0 / 400); g0 += glow.c[1] * lam * (0.35 + c1 / 400); b0 += glow.c[2] * lam * (0.35 + c2 / 400); } }
      d[j] = r0; d[j + 1] = g0; d[j + 2] = b0;
    }
    o.putImageData(img, bx, by);
  }

  /* ---------- the kit ---------- */
  /* Face sprites, one character per pixel at head size 7 (scaled with len.head), facing right (the nose side).
     k ink, B brow ink (left out under goggles), w white, h a pale rim from the skin, p mouth pink, b sweat blue.
     Light pixels (white, rim, pink) in every mood, so each one reads on the darkest skin in the roster. */
  var FACE = {
    fight: { eye: ['BBB...', '.BBBB.', '......', '.wwkk.', '.wwkk.', '.wwww.'],
      mouth: ['kkkkk', 'hhhh.'] },
    hurt: { eye: ['....BB', '..BBB.', 'hh....', 'hkkh..', '.hkkkh', 'hkkh..', 'hh....'],
      mouth: ['.kkk.', 'kwwwk', 'kkkkk', 'kpppk', '.kkk.'], sweat: ['.b', 'bb', 'bw'] },
    win: { eye: ['.BBBB.', '......', '..kk..', '.kkkk.', 'kkhhkk', 'hh..hh'],
      mouth: ['k....k', 'kkkkkk', 'kwwwwk', 'kkpppk', '.kkkk.'] },
    ko: { eye: ['hh...hh', 'hkh.hkh', '.hkhkh.', '..hkh..', '.hkhkh.', 'hkh.hkh', 'hh...hh'],
      mouth: ['.hhh.', 'hkkkh', 'hkpkh', 'hkkkh', '.hhh.'] }
  };
  // directions are written as colours: red = across, green = down, blue = gloss (0 to 200); blue 255 = shines by itself
  function nrm(x, y, g) { return 'rgb(' + Math.round(128 + 126 * clamp(x, -1, 1)) + ',' + Math.round(128 + 126 * clamp(y, -1, 1)) + ',' + g + ')'; }
  var UNLIT = 'rgb(128,128,255)', SHADE = 'rgba(22,6,34,.42)';
  /* One kit per fighter, reused every frame. o: the colour canvas (R pixels to a stage pixel), n: directions (one). */
  function kit(o, n, d, w, L, C) {
    var k = { d: d, w: w, L: L, C: C, dark: darken, mix: mixHex, mid: mid, rad: rad }, shade = false, box = null, K, hv, fw, up, fr, tl;
    k.S = { skin: C.skinD, top: C.topD, leg: darken(C.leg, 0.62), glove: darken(C.glove, 0.72), shoe: darken(C.shoe, 0.72) };
    function grow(x, y, r) { if (x - r < box.x0) box.x0 = x - r; if (x + r > box.x1) box.x1 = x + r; if (y - r < box.y0) box.y0 = y - r; if (y + r > box.y1) box.y1 = y + r; }
    k.begin = function (P, info) {
      k.P = P; for (K in info) k[K] = info[K]; box = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }; shade = false;
      hv = P.hv; fw = { x: -hv.y, y: hv.x }; tl = Math.hypot(P.chest.x - P.hip.x, P.chest.y - P.hip.y) || 1;
      up = { x: (P.chest.x - P.hip.x) / tl, y: (P.chest.y - P.hip.y) / tl }; fr = { x: -up.y, y: up.x }; k.low = P.low;
      k.trunk = { up: up, fr: fr, len: tl, deg: Math.atan2(fr.y, fr.x) * 180 / Math.PI }; k.headDeg = Math.atan2(fw.y, fw.x) * 180 / Math.PI;
      return k;
    };
    k.end = function () { return box.x1 > box.x0 ? box : null; };
    k.dir = function (a, b) { var l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { x: (b.x - a.x) / l, y: (b.y - a.y) / l }; };
    k.at = function (a, dx, dy) { return { x: a.x + dx, y: a.y + dy }; };
    k.along = function (a, v, l, side) { side = side || 0; return { x: a.x + v.x * l - v.y * side, y: a.y + v.y * l + v.x * side }; };
    k.H = function (f, u) { return { x: k.P.head.x + (fw.x * f + hv.x * u) * SC, y: k.P.head.y + (fw.y * f + hv.y * u) * SC }; };
    k.B = function (f, u) { return { x: k.P.hip.x + fr.x * f + up.x * tl * u, y: k.P.hip.y + fr.y * f + up.y * tl * u }; };
    function quad(c, q) { c.beginPath(); c.moveTo(q[0].x, q[0].y); for (var i = 1; i < q.length; i++) c.lineTo(q[i].x, q[i].y); c.closePath(); c.fill(); }
    function nBall(x, y, rx, ry, th, gl) {
      var c = Math.cos(th), s = Math.sin(th), hx = Math.hypot(rx * c, ry * s), hy = Math.hypot(rx * s, ry * c), g;
      n.beginPath(); n.ellipse(x, y, rx, ry, th, 0, 7);
      g = n.createLinearGradient(x - hx, 0, x + hx, 0); g.addColorStop(0, 'rgb(2,0,' + gl + ')'); g.addColorStop(1, 'rgb(254,0,' + gl + ')'); n.fillStyle = g; n.fill();
      n.globalCompositeOperation = 'lighter';
      g = n.createLinearGradient(0, y - hy, 0, y + hy); g.addColorStop(0, 'rgb(0,2,0)'); g.addColorStop(1, 'rgb(0,254,0)'); n.fillStyle = g; n.fill();
      n.globalCompositeOperation = 'source-over';
    }
    function egg(x, y, rx, ry, th, col, gl) {
      if (rx < 0.3 || ry < 0.3) return;
      if (shade) { rx += 1; ry += 1; col = SHADE; } else { grow(x, y, Math.max(rx, ry)); nBall(x, y, rx, ry, th, gl || 0); }
      o.fillStyle = col; o.beginPath(); o.ellipse(x, y, rx, ry, th, 0, 7); o.fill();
    }
    k.ball = function (a, r, col, p) { egg(a.x, a.y, r, r, 0, col, p && p.g); };
    k.egg = function (a, rx, ry, deg, col, p) { egg(a.x, a.y, rx, ry, rad(deg || 0), col, p && p.g); };
    k.tube = function (a, b, w0, w1, col, p) {
      var gl = p && p.g || 0, ends = !p || p.ends !== 0;
      if (shade) { o.strokeStyle = SHADE; o.lineCap = 'round'; o.lineWidth = Math.max(0.5, (w0 + w1) / 2 + 2); o.beginPath(); o.moveTo(a.x, a.y); o.lineTo(b.x, b.y); o.stroke(); return; }
      if (ends) { egg(a.x, a.y, w0 / 2, w0 / 2, 0, col, gl); egg(b.x, b.y, w1 / 2, w1 / 2, 0, col, gl); }
      grow(a.x, a.y, w0 / 2); grow(b.x, b.y, w1 / 2);
      var q = limb(a, b, w0, w1), v = k.dir(a, b), h = Math.max(w0, w1) / 2, m = mid(a, b, 0.5);
      var g = n.createLinearGradient(m.x + v.y * h, m.y - v.x * h, m.x - v.y * h, m.y + v.x * h);
      g.addColorStop(0, nrm(v.y, -v.x, gl)); g.addColorStop(1, nrm(-v.y, v.x, gl)); n.fillStyle = g; quad(n, q);
      o.fillStyle = col; quad(o, q);
    };
    k.curve = function (pts, w0, w1, col, p) {
      if (shade) { o.strokeStyle = SHADE; o.lineCap = o.lineJoin = 'round'; o.lineWidth = (w0 + w1) / 2 + 2; o.beginPath(); o.moveTo(pts[0].x, pts[0].y); for (var j = 1; j < pts.length; j++) o.lineTo(pts[j].x, pts[j].y); o.stroke(); return; }
      for (var i = 0; i < pts.length - 1; i++) k.tube(pts[i], pts[i + 1], lerp(w0, w1, i / (pts.length - 1)), lerp(w0, w1, (i + 1) / (pts.length - 1)), col, p);
    };
    function patch(pts, col, nc) { if (shade) col = SHADE; else { pts.forEach(function (q) { grow(q.x, q.y, 0.5); }); if (nc) { n.fillStyle = nc; quad(n, pts); } } o.fillStyle = col; quad(o, pts); }
    k.slab = function (pts, col, nx, ny, p) { patch(pts, col, nrm(nx || 0, ny || 0, p && p.g || 0)); };
    k.shape = function (pts, col) { patch(pts, col, null); };
    function stroke(c, a, b, wd, col) { c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = wd; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
    k.line = function (a, b, wd, col) { if (shade) return; grow(a.x, a.y, wd / 2); grow(b.x, b.y, wd / 2); stroke(o, a, b, wd, col); };
    k.neon = function (a, b, wd, col) { if (shade) return; k.line(a, b, wd, col); stroke(n, a, b, wd, UNLIT); };
    k.glow = function (a, r, col) { if (shade) return; grow(a.x, a.y, r); [o, n].forEach(function (c) { c.fillStyle = c === n ? UNLIT : col; c.beginPath(); c.arc(a.x, a.y, r, 0, 7); c.fill(); }); };
    k.over = function (fn) {
      if (shade) { fn(); return; }
      o.save(); o.globalCompositeOperation = 'source-atop'; o.translate(-1.5, 2.5); shade = true; try { fn(); } finally { shade = false; o.restore(); }
      fn();
    };
    k.boot = function (f, t, wd, col) { var e = { x: f.x + (t.x - f.x) * 1.3, y: f.y + (t.y - f.y) * 1.3 }; k.tube(f, e, wd * 0.85, wd * 0.6, col, { g: 70 }); };
    k.fist = function (h, r, col) { k.ball(h, r, col, { g: 170 }); };
    /* Faces in profile from the FACE sprites, in whole pixels at the eye and the mouth, turned with the body in spins. */
    k.face = function (p) {
      if (shade) return; p = p || {};
      var F = FACE[k.mood], hd = d.len.head, sc = (p.scale || 1) * hd / 7, f = p.f == null ? hd * 0.5 : p.f, u = p.u == null ? 1 / SC : p.u;
      var pal = { k: C.out, B: p.brow === false ? null : C.out, w: '#ffffff', h: p.rim || mixHex(C.skin, '#ffffff', 0.6), p: '#ff7a8a', b: '#bfe9ff' };
      sprite(k.H(f - 0.2, u + 0.8), F.eye, sc, pal);
      if (p.mouth !== false) sprite(k.H(f + 0.9, u - 4.6), F.mouth, sc, pal);
      if (F.sweat && p.sweat !== false) sprite(k.H(hd + 2, u + 3.8), F.sweat, sc, pal);
    };
    function sprite(A, rows, sc, pal) {
      var R = k.R, turn = Math.abs(k.P.ang || 0) >= 1; function rr(v) { return Math.round(v * R) / R; }
      grow(A.x, A.y, 5 * sc);
      if (turn) { [o, n].forEach(function (c) { c.save(); c.translate(Math.round(A.x), Math.round(A.y)); c.rotate(rad(k.P.ang)); }); A = { x: 0, y: 0 }; }
      var ax = Math.round(A.x), ay = Math.round(A.y), hh = rows.length / 2, ww = rows[0].length / 2; n.fillStyle = UNLIT;
      for (var r = 0; r < rows.length; r++) {
        var y0 = ay + rr((r - hh) * sc), y1 = ay + rr((r + 1 - hh) * sc);
        for (var c = 0; c < rows[r].length; c++) {
          var col = pal[rows[r][c]]; if (!col) continue;
          var x0 = ax + rr((c - ww) * sc), x9 = ax + rr((c + 1 - ww) * sc) - x0; o.fillStyle = col; o.fillRect(x0, y0, x9, y1 - y0); n.fillRect(x0, y0, x9, y1 - y0);
        }
      }
      if (turn) { o.restore(); n.restore(); }
    }
    return k;
  }

  /* ---------- the arena in layers: sky, far mesas, near mesas, stands, and sand in true perspective ---------- */
  var FONT = { S: ['111', '100', '111', '001', '111'], A: ['010', '101', '111', '101', '101'], N: ['101', '111', '111', '111', '101'], D: ['110', '101', '101', '101', '110'],
    Y: ['101', '101', '010', '010', '010'], O: ['111', '101', '101', '101', '111'], U: ['101', '101', '101', '101', '111'], F: ['111', '100', '110', '100', '100'], L: ['100', '100', '100', '100', '111'], T: ['111', '010', '010', '010', '010'], ' ': ['000', '000', '000', '000', '000'] };
  function pxText(c, s, x, y, sz, col) {
    c.fillStyle = col;
    s.split('').forEach(function (ch, i) {
      (FONT[ch] || FONT[' ']).forEach(function (row, r) { row.split('').forEach(function (b, k) { if (b === '1') c.fillRect(x + (i * 4 + k) * sz, y + r * sz, sz, sz); }); });
    });
  }
  function poly(c, col, pts) { c.fillStyle = col; c.beginPath(); c.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.fill(); }
  var LAY = {};
  function layers(R) {
    if (LAY[R]) return LAY[R];
    var FW = W + 2 * M, S = {}, c, x, y, i;
    function L(h) { var k = mkc(FW * R, (h || H) * R), q = k.getContext('2d'); q.scale(R, R); q.translate(M, 0); S.c = q; return k; }
    var sky = L(); c = S.c; var g = c.createLinearGradient(0, 0, 0, 150);
    [[0, '#1d1240'], [0.22, '#3b1d5e'], [0.45, '#702a6c'], [0.63, '#b0405f'], [0.78, '#e4654f'], [0.9, '#f8a04e'], [1, '#ffd07a']].forEach(function (s) { g.addColorStop(s[0], s[1]); });
    c.fillStyle = g; c.fillRect(-M, 0, FW, H);
    var im = c.getImageData(0, 0, FW * R, 150 * R), d = im.data; // posterised with a fine dither, so it still reads as pixel art
    for (y = 0; y < 150 * R; y++) for (x = 0; x < FW * R; x++) { i = (y * FW * R + x) * 4; var b = BAY[(y & 3) * 4 + (x & 3)] * 11; for (var k = 0; k < 3; k++) d[i + k] = Math.round((d[i + k] + b) / 11) * 11; }
    c.putImageData(im, 0, 0);
    for (i = 0; i < 60; i++) { c.fillStyle = i % 4 ? 'rgba(233,216,255,.7)' : '#fff'; c.fillRect(rnd(-M, W + M), rnd(0, 46), i % 7 ? 0.5 : 1, i % 7 ? 0.5 : 1); }
    [[40, 62, 70], [120, 78, 50], [300, 58, 90], [262, 84, 44], [-30, 86, 50], [404, 82, 60]].forEach(function (q) { // thin lit clouds
      for (i = 0; i < 5; i++) { var w = q[2] * (1 - i * 0.16), xx = q[0] + i * 3; c.fillStyle = i < 3 ? 'rgba(80,28,84,.42)' : 'rgba(255,176,110,.55)'; c.fillRect(xx - w / 2, q[1] + i, w, 1); }
    });
    var sg = c.createRadialGradient(SUN.x, 112, 10, SUN.x, 112, 120); sg.addColorStop(0, 'rgba(255,220,130,.75)'); sg.addColorStop(0.35, 'rgba(255,160,80,.32)'); sg.addColorStop(1, 'rgba(255,120,80,0)'); c.fillStyle = sg; c.fillRect(-M, 0, FW, 160);
    var bg2 = c.createRadialGradient(SUN.x, 100, 4, SUN.x, 112, 36); bg2.addColorStop(0, '#fffbe0'); bg2.addColorStop(0.6, '#ffe58c'); bg2.addColorStop(1, '#ffb65a'); c.fillStyle = bg2; c.beginPath(); c.arc(SUN.x, 114, 35, 0, 7); c.fill();
    // a mesa as a solid: a lit face towards the sun, a shadow face away from it, ledges and gullies
    function mesa(c, x, w, top, base, lit, mid_, dk, hz) {
      var toSun = SUN.x > x + w / 2, sl = (base - top) * 0.45, seam = toSun ? x + w * 0.62 : x + w * 0.38;
      poly(c, mid_, [x - sl, base, x, top, x + w, top, x + w + sl, base]);
      if (toSun) poly(c, lit, [seam, top, x + w, top, x + w + sl, base, seam + sl * 0.5, base]); else poly(c, lit, [x - sl, base, x, top, seam, top, seam - sl * 0.5, base]);
      c.save(); c.beginPath(); c.moveTo(x - sl, base); c.lineTo(x, top); c.lineTo(x + w, top); c.lineTo(x + w + sl, base); c.clip();
      for (var i = 0; i < 9; i++) { var gx = x + w * (i + 0.5) / 9 + rnd(-2, 2), o = (gx - x - w / 2) / w * sl * 1.8; poly(c, dk, [gx - 0.5, top + rnd(2, 6), gx + 0.8, top + rnd(3, 8), gx + o + 3, base, gx + o - 1, base]); }
      for (i = 1; i < 3; i++) { c.fillStyle = dk; c.globalAlpha = 0.5; c.fillRect(x - sl, top + (base - top) * i * 0.27, w + sl * 2, 1); c.globalAlpha = 1; }
      c.fillStyle = hz; c.fillRect(x, top, w, 1); c.restore();
    }
    var far = L(); c = S.c;
    [[-52, 60, 108], [30, 58, 102], [112, 26, 118], [286, 60, 106], [366, 70, 112]].forEach(function (m) { mesa(c, m[0], m[1], m[2], 140, '#d4605a', '#93406c', '#7f3468', '#ffb070'); });
    g = c.createLinearGradient(0, 112, 0, 142); g.addColorStop(0, 'rgba(255,170,96,0)'); g.addColorStop(1, 'rgba(255,170,96,.75)'); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(-M, 100, FW, 60); c.globalCompositeOperation = 'source-over';
    c.fillStyle = '#c8605a'; c.fillRect(-M, 139, FW, 30);
    var near = L(); c = S.c;
    [[-40, 74, 122], [74, 44, 118], [250, 38, 124], [340, 90, 116]].forEach(function (m) { mesa(c, m[0], m[1], m[2], 146, '#a83f58', '#5a2558', '#43194c', '#ff9a62'); });
    c.fillStyle = '#5a2550'; c.fillRect(-M, 144, FW, 24);
    // the water tower (a drum) and the billboard (a box with a side), lit from the sun side
    function drum(x, y, w, h) { var q = c.createLinearGradient(x, 0, x + w, 0); q.addColorStop(0, '#251036'); q.addColorStop(0.55, '#4b2258'); q.addColorStop(0.85, '#a0486a'); q.addColorStop(0.96, '#ffa668'); q.addColorStop(1, '#ffc98a'); c.fillStyle = q; c.beginPath(); c.ellipse(x + w / 2, y + h, w / 2, 3.5, 0, 0, Math.PI); c.lineTo(x, y); c.lineTo(x + w, y); c.fill(); }
    var set = L(); c = S.c;
    [[22, 2], [28, 1], [41, 1], [45, 2]].forEach(function (q) { c.fillStyle = '#2a1236'; c.fillRect(q[0], 98, q[1], 52); c.fillStyle = '#e0785c'; c.fillRect(q[0] + q[1] - 0.5, 98, 0.5, 52); });
    c.strokeStyle = '#2a1236'; c.lineWidth = 0.8; [[22, 102, 46, 124], [46, 102, 22, 124], [22, 124, 46, 146], [46, 124, 22, 146]].forEach(function (q) { c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.stroke(); });
    drum(17, 78, 34, 21); poly(c, '#3c1a4a', [15, 79, 34, 67, 34, 79]); poly(c, '#b9566a', [34, 67, 53, 79, 34, 79]); c.fillStyle = '#ffc94a'; c.fillRect(17, 85, 34, 1.5); pxText(c, 'SF', 28, 89, 1, '#ffd977');
    c.fillStyle = '#2a1236'; c.fillRect(300, 100, 3, 50); c.fillRect(354, 100, 3, 50); c.fillStyle = '#e0785c'; c.fillRect(300, 100, 0.7, 50); c.fillRect(354, 100, 0.7, 50);
    poly(c, '#ff9d62', [282, 74, 276, 78, 276, 102, 282, 100]); poly(c, '#6a2c5c', [282, 74, 276, 78, 370, 78, 376, 74]);
    c.fillStyle = '#25102f'; c.fillRect(282, 74, 94, 26); g = c.createLinearGradient(284, 76, 374, 98); g.addColorStop(0, '#5d2562'); g.addColorStop(1, '#2f1440'); c.fillStyle = g; c.fillRect(284, 76, 90, 22);
    c.shadowColor = '#ff5d8f'; c.shadowBlur = 7 * R; pxText(c, 'SANDY', 300, 78, 2, '#ff6f9c'); c.shadowColor = '#3ad6c2'; pxText(c, 'FLATS', 300, 90, 1, '#8ffaea'); c.shadowBlur = 0; pxText(c, 'SANDY', 300, 78, 2, '#ff86ac');
    // sand: every row maps to its true distance, so cracks and tyre lines run to the horizon
    var fh = H + 24 - 150, floor = mkc(FW * 1.0 * R, fh * R), fc = floor.getContext('2d'), fi = fc.createImageData(floor.width, floor.height), fd = fi.data;
    function hash(a, b, s) { var v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); }
    for (y = 0; y < fh * R; y++) {
      var sy = 150 + y / R, f = (sy - HZ) / (GY - HZ), z = 1 / f;
      for (x = 0; x < floor.width; x++) {
        var X = x / R - M, wx = (X - W / 2) / f, u = wx / 26 + 50, v = z * 6.2, iu = Math.floor(u), iv = Math.floor(v), d1 = 9, d2 = 9, id = 0;
        for (var a = -1; a < 2; a++) for (var e = -1; e < 2; e++) { var px = iu + a + hash(iu + a, iv + e, 1) * 0.8, py = iv + e + hash(iu + a, iv + e, 2) * 0.8, dd = Math.hypot(px - u, py - v); if (dd < d1) { d2 = d1; d1 = dd; id = hash(iu + a, iv + e, 3); } else if (dd < d2) d2 = dd; }
        var crack = d2 - d1, near_ = clamp((f - 0.45) / 1.2, 0, 1), dep = clamp((sy - 150) / 74, 0, 1);
        var cr = lerp(252, 186, dep), cg = lerp(196, 122, dep), cb = lerp(128, 92, dep), t = (id - 0.5) * 16 * (0.4 + near_);
        var glint = Math.exp(-Math.pow((X - SUN.x) / (26 + dep * 70), 2)) * (1 - dep * 0.75); cr += 40 * glint; cg += 48 * glint; cb += 40 * glint;
        var lw = 0.05 + 0.03 * z; if (crack < lw) t -= 46 * near_ + 10; else if (crack < lw * 2.3) t += 17 * near_;
        t += BAY[(y & 3) * 4 + (x & 3)] * 7; var vg = 1 - 0.28 * Math.pow(Math.abs(X - W / 2) / (W / 2 + M), 2);
        i = (y * floor.width + x) * 4; fd[i] = Math.round((cr + t) * vg / 6) * 6; fd[i + 1] = Math.round((cg + t * 0.9) * vg / 6) * 6; fd[i + 2] = Math.round((cb + t * 0.7) * vg / 6) * 6; fd[i + 3] = 255;
      }
    }
    fc.putImageData(fi, 0, 0);
    // one watcher in the stands: a round head and shoulders with the sun behind
    function fan(col) { var k = mkc(10 * R, 18 * R), q = k.getContext('2d'); q.scale(R, R); q.fillStyle = '#ff9c5e'; q.beginPath(); q.arc(5, 4, 2.9, 0, 7); q.fill(); q.beginPath(); q.ellipse(5, 11, 4.5, 4.5, 0, Math.PI, 0); q.fill(); q.fillRect(0.5, 11, 9, 7); q.fillStyle = col; q.beginPath(); q.arc(5, 4.7, 2.7, 0, 7); q.fill(); q.beginPath(); q.ellipse(5, 11.8, 4.4, 4.4, 0, Math.PI, 0); q.fill(); q.fillRect(0.6, 11.8, 8.8, 7); return k; }
    var glow = mkc(64, 64); c = glow.getContext('2d'); g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    function tint(col) { var k = mkc(64, 64), q = k.getContext('2d'); q.drawImage(glow, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, 64, 64); return k; }
    return (LAY[R] = { FW: FW, sky: sky, far: far, near: near, set: set, floor: floor, fh: fh, fanB: ['#5a2450', '#4d1f4a', '#662a54'].map(fan), fanF: ['#2b1236', '#341640', '#25102f'].map(fan), tint: tint, tints: {} });
  }

  var PAINT = { W: W, H: H, M: M, HZ: HZ, SUN: SUN, QUALITY: QUALITY, nextQuality: nextQuality, startQuality: startQuality, rememberQuality: rememberQuality, isCapped: isCapped,
    limb: limb, mood: mood, darken: darken, mixHex: mixHex, hexRgb: hexRgb, mkc: mkc, light: light, kit: kit, layers: layers, pxText: pxText };
  if (isNode) module.exports = PAINT;
  else root.SFA_PAINT = PAINT;
})(this);
