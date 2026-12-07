/* Shared helpers for the squared-paper geometry modules (ge-area-tiles, ge-area-multiply, ge-perimeter): spoken
   captions, rectilinear shapes given by their corners (shoelace area, squares inside, perimeter) and SVG pictures.
   Loaded as a plain script on every page that runs modules (before the modules), and by g23/tools/validate.js and
   narrate.py in node, so it must not touch the DOM. Exposes window.G23Geo; each module takes local aliases. */
(function () {
  var NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) { var h = Math.floor(n / 100), r = n % 100, out = []; if (h) out.push(NUM[h] + ' hundred'); if (r) out.push(r < 20 ? NUM[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + NUM[r % 10] : '')); return out.join(' ') || 'zero'; }
  // the spoken form of a caption: numbers in words, signs read out, American spelling of the units
  function sp(c) { return c.replace(/=\s*\?/g, ' equals what?').replace(/square cm\b/g, 'square centimeters').replace(/square m\b/g, 'square meters').replace(/(\d+) cm\b/g, '$1 centimeters').replace(/(\d+) m\b/g, '$1 meters').replace(/metres/g, 'meters').replace(/centimetres/g, 'centimeters').replace(/×/g, ' times ').replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ').replace(/\d+/g, function (m) { return words(+m); }).replace(/ {2,}/g, ' ').replace(/ ([.,?!])/g, '$1').replace(/(^|[.!?] +(?:~+ +)?)([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }
  function Q(c, s) { var t = s || sp(c); return t === c ? G23.S(c) : G23.S(c, t); }
  function rot(list, k) { k = k % list.length; return list.slice(k).concat(list.slice(0, k)); }
  /* ---------- shapes on squared paper (corners in whole units; rectilinear) ---------- */
  function rectPts(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }
  function bbox(p) { var xs = p.map(function (q) { return q[0]; }), ys = p.map(function (q) { return q[1]; }); return { x: Math.min.apply(null, xs), y: Math.min.apply(null, ys), w: Math.max.apply(null, xs) - Math.min.apply(null, xs), h: Math.max.apply(null, ys) - Math.min.apply(null, ys) }; }
  function shoelace(p) { var s = 0; p.forEach(function (a, i) { var b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; }); return Math.abs(s) / 2; }
  function inside(p, x, y) { var c = false; for (var i = 0, j = p.length - 1; i < p.length; j = i++) { var a = p[i], b = p[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
  function cellsOf(p) { var b = bbox(p), out = []; for (var y = b.y; y < b.y + b.h; y++) for (var x = b.x; x < b.x + b.w; x++) if (inside(p, x + 0.5, y + 0.5)) out.push([x, y]); return out; }
  function perimOf(p) { return p.reduce(function (s, a, i) { var b = p[(i + 1) % p.length]; return s + Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); }, 0); }
  function edgeCount(p) { return cellsOf(p).filter(function (c) { return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (d) { return !inside(p, c[0] + d[0] + 0.5, c[1] + d[1] + 0.5); }); }).length; }

  /* ---------- pictures (SVG strings, so they also load in the validator) ---------- */
  var COL = { a: ['#DCEAF7', '#6C9BC6'], b: ['#FBE7BE', '#B88A35'], g: ['#D8EFE2', '#398266'], r: ['#F6D4D1', '#B3261E'], m: ['#FFF9EC', '#B88A35'] };
  function f1(x) { return Math.round(x * 10) / 10; }
  function F(o) {
    var W = o.w, H = o.h, u = o.u || Math.max(16, Math.min(40, Math.floor(300 / W), Math.floor(200 / H)));
    var pad = o.pad != null ? o.pad : (o.labels || o.texts ? 40 : 6);
    // side labels: room at the left and right for the longest one ("12 cm" needs more than 40)
    var longest = (o.labels || []).reduce(function (m, l) { return Math.max(m, String(l || '').replace(/<[^>]*>/g, '').length); }, 0);
    var padX = Math.max(pad, o.labels ? Math.ceil(16 + 10.6 * longest) : 0), vw = Math.round(W * u + 2 * padX), vh = Math.round(H * u + 2 * pad);
    function X(x) { return f1(padX + x * u); } function Y(y) { return f1(pad + y * u); }
    function pts(p) { return p.map(function (q) { return X(q[0]) + ',' + Y(q[1]); }).join(' '); }
    var s = '<svg viewBox="0 0 ' + vw + ' ' + vh + '" width="' + vw + '" height="' + vh + '" role="img" aria-label="' + (o.alt || 'A shape on squared paper') + '" style="max-width:100%;height:auto;display:block;margin:0 auto">';
    if (o.mat && o.poly) s += '<polygon points="' + pts(o.poly) + '" fill="' + COL[o.mat][0] + '"/>';
    if (o.grid) { for (var gx = 0; gx <= W; gx++) s += '<line x1="' + X(gx) + '" y1="' + Y(0) + '" x2="' + X(gx) + '" y2="' + Y(H) + '" stroke="#D9D3C4" stroke-width="1"/>'; for (var gy = 0; gy <= H; gy++) s += '<line x1="' + X(0) + '" y1="' + Y(gy) + '" x2="' + X(W) + '" y2="' + Y(gy) + '" stroke="#D9D3C4" stroke-width="1"/>'; }
    (o.cells || []).forEach(function (c) { var k = COL[c[2] || 'a']; s += '<rect x="' + X(c[0]) + '" y="' + Y(c[1]) + '" width="' + u + '" height="' + u + '" fill="' + k[0] + '" stroke="' + k[1] + '" stroke-width="1.5"/>'; });
    (o.tiles || []).forEach(function (t) { var k = COL[t[4] || 'a']; s += '<rect x="' + X(t[0]) + '" y="' + Y(t[1]) + '" width="' + f1(t[2] * u) + '" height="' + f1(t[3] * u) + '" fill="' + k[0] + '" fill-opacity="0.85" stroke="' + k[1] + '" stroke-width="2"/>'; });
    if (o.poly) s += '<polygon points="' + pts(o.poly) + '" fill="none" stroke="#254761" stroke-width="3" stroke-linejoin="round"/>';
    (o.dash || []).forEach(function (l) { s += '<line x1="' + X(l[0]) + '" y1="' + Y(l[1]) + '" x2="' + X(l[2]) + '" y2="' + Y(l[3]) + '" stroke="#B3261E" stroke-width="3" stroke-dasharray="7 5"/>'; });
    (o.hl || []).forEach(function (l) { s += '<line x1="' + X(l[0]) + '" y1="' + Y(l[1]) + '" x2="' + X(l[2]) + '" y2="' + Y(l[3]) + '" stroke="#B3261E" stroke-width="5" stroke-linecap="round"/>'; });
    if (o.labels && o.poly) {
      var P = o.poly, A = 0; P.forEach(function (a, i) { var b = P[(i + 1) % P.length]; A += a[0] * b[1] - b[0] * a[1]; });
      var sg = A > 0 ? 1 : -1, placed = [];
      // each side label sits on the side's outward normal; when two labels would collide (the inner sides of a narrow
      // notch), the later one slides along its own side until it is clear. A halo keeps grid lines from running through it.
      o.labels.forEach(function (lab, i) {
        if (!lab) return; var a = P[i], b = P[(i + 1) % P.length], dx = b[0] - a[0], dy = b[1] - a[1], ln = Math.sqrt(dx * dx + dy * dy) || 1, nx = dy / ln * sg, ny = -dx / ln * sg, mx = (X(a[0]) + X(b[0])) / 2 + nx * 10, my = (Y(a[1]) + Y(b[1])) / 2 + ny * 10;
        var side = Math.abs(nx) > 0.45, anc = side ? (nx > 0 ? 'start' : 'end') : 'middle', tw = 0.62 * 17 * String(lab).replace(/<[^>]*>/g, '').length + 2 /* the text only, not a colour tspan's markup */, ty = my + (side ? 6 : ny > 0 ? 13 : 0);
        function boxAt(x, y) { var l = anc === 'start' ? x : anc === 'end' ? x - tw : x - tw / 2; return { l: l, r: l + tw, t: y - 14, b: y + 4 }; }
        function hits(bx) { return placed.some(function (q) { return bx.l < q.r + 2 && bx.r > q.l - 2 && bx.t < q.b + 2 && bx.b > q.t - 2; }); }
        var ex = dx / ln, ey = dy / ln, half = ln * u / 2 - 8, best = boxAt(mx, ty), px = mx, py = ty;
        // a label that would cross another side (the far wall of a narrow notch) goes on the inner side of its own side instead
        function crosses(bx) { return P.some(function (q, j) { if (j === i) return false; var r = P[(j + 1) % P.length], x1 = Math.min(X(q[0]), X(r[0])), x2 = Math.max(X(q[0]), X(r[0])), y1 = Math.min(Y(q[1]), Y(r[1])), y2 = Math.max(Y(q[1]), Y(r[1])); return x1 < bx.r - 1 && x2 > bx.l + 1 && y1 < bx.b - 1 && y2 > bx.t + 1; }); }
        if (crosses(best)) { var fa = side ? (nx > 0 ? 'end' : 'start') : 'middle', fx = mx - nx * 20, fy = (Y(a[1]) + Y(b[1])) / 2 - ny * 10 + (side ? 6 : ny > 0 ? 0 : 13), keep = anc; anc = fa; var fb = boxAt(fx, fy); if (!crosses(fb) && !hits(fb)) { best = fb; px = fx; py = fy; } else anc = keep; }
        // slide along the side first (within it), then also step further out along the normal
        for (var k = 1; k <= 24 && hits(best); k++) { var out = Math.floor((k - 1) / 6) * 16, kk = (k - 1) % 6 + 1, d = Math.min(half, 9 * Math.ceil(kk / 2)) * (kk % 2 ? 1 : -1), qx = mx + ex * d + nx * out, qy = ty + ey * d + ny * out, bx = boxAt(qx, qy); if (!hits(bx)) { best = bx; px = qx; py = qy; } }
        // still in the way (the two inner walls of a narrow notch face each other): write it on the inner side of its own side
        if (hits(best) && !o.noInner) { var ka = anc, ia = side ? (nx > 0 ? 'end' : 'start') : 'middle', ix = mx - nx * 20, iy = (Y(a[1]) + Y(b[1])) / 2 - ny * 10 + (side ? 6 : ny > 0 ? 0 : 13); anc = ia;
          for (var k2 = 0; k2 <= 6; k2++) { var d2 = Math.min(half, 9 * Math.ceil(k2 / 2)) * (k2 % 2 ? 1 : -1), jx = ix + ex * d2, jy = iy + ey * d2, jb = boxAt(jx, jy); if (!hits(jb) && !crosses(jb)) { best = jb; px = jx; py = jy; ka = ia; break; } }
          anc = ka; }
        placed.push(best);
        s += '<text x="' + f1(px) + '" y="' + f1(py) + '" text-anchor="' + anc + '" font-size="17" font-weight="800" fill="#1F2A37" paint-order="stroke" stroke="#FFF9EC" stroke-width="4" stroke-linejoin="round">' + lab + '</text>';
      });
    }
    (o.texts || []).forEach(function (t) { s += '<text x="' + X(t[0]) + '" y="' + f1(Y(t[1]) + 6) + '" text-anchor="middle" font-size="' + (t[3] || 17) + '" font-weight="800" fill="#1F2A37" paint-order="stroke" stroke="#FFFFFF" stroke-opacity=".9" stroke-width="4" stroke-linejoin="round">' + t[2] + '</text>'; }); // the halo keeps unit-square lines out of the numbers
    return s + '</svg>';
  }
  function box(svg) { return '<div style="background:#FFF9EC;border:2px solid #E2DED3;border-radius:16px;padding:10px">' + svg + '</div>'; }
  function row(list) { return '<div style="display:flex;gap:16px;justify-content:center;align-items:flex-end;flex-wrap:wrap;background:#FFF9EC;border:2px solid #E2DED3;border-radius:16px;padding:10px">' + list.map(function (x) { return '<figure style="margin:0;text-align:center">' + x[0] + '<figcaption style="font-weight:900;font-size:20px">' + x[1] + '</figcaption></figure>'; }).join('') + '</div>'; }
  function shop(items) { return '<div class="pv-shop">' + items.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span><b>' + x[1] + '</b>' + x[2] + '</div>'; }).join('') + '</div>'; }
  function covered(p, o) { var b = bbox(p); return F(Object.assign({ w: b.w, h: b.h, cells: cellsOf(p), poly: p }, o || {})); }
  function scr(o) { delete o.group; delete o.support; return o; } // a builder's question used as one screen of a lesson
  window.G23Geo = { NUM: NUM, TENS: TENS, words: words, sp: sp, Q: Q, rot: rot, rectPts: rectPts, bbox: bbox, shoelace: shoelace, inside: inside, cellsOf: cellsOf, perimOf: perimOf, edgeCount: edgeCount, COL: COL, f1: f1, F: F, box: box, row: row, shop: shop, covered: covered, scr: scr };
})();
