  /* ===== THROWAWAY SPIKE: vinyl-toy look. Same parts, same looks, lit as rounded objects. ===== */
  function hex2(h) { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); var n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mixc(h, to, k) { var a = hex2(h), b = hex2(to); return '#' + a.map(function (v, i) { return ('0' + Math.round(v + (b[i] - v) * k).toString(16)).slice(-2); }).join(''); }
  // the black outline becomes a thin line in a deeper shade of whatever it goes round; free-standing ink lines stay
  function soften(s, base) {
    return s.replace(/<[a-z]+ [^>]*>/g, function (t) {
      var f = /fill="([^"]+)"/.exec(t); if (!f || f[1] === 'none' || t.indexOf('stroke="' + INK + '"') < 0) return t;
      var c = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(f[1]) ? f[1] : base; if (lumOf(c) < .02) c = '#3a3a55';
      return t.replace('stroke="' + INK + '"', 'stroke="' + mixc(c, '#12081f', .82) + '"').replace(/stroke-width="([\d.]+)"/, function (m, w) { return 'stroke-width="' + (w * .82).toFixed(2) + '"'; });
    });
  }
  // fierce: broad shoulders, narrow waist. cute: a low, wide dumpling. The top of the head stays put, so every hat and hair still fits
  var FBODY = 'M60 28 C96 28 107 54 110 84 C111 108 99 124 87 141 Q60 149 33 141 C21 124 9 108 10 84 C13 54 24 28 60 28 Z';
  var CBODY = 'M60 31 C92 31 104 58 111 92 C117 127 96 144 60 144 C24 144 3 127 9 92 C16 58 28 31 60 31 Z';
  // the colour of the eyes and the rim light: picked to clash with the body
  function GLOW(hex) { var c = hex2(hex); return c[1] > c[0] && c[1] > c[2] ? '#FF4326' : c[2] > c[0] || c[2] > c[1] ? '#3BFFE1' : c[1] > 175 ? '#FF3B2E' : '#FFE93B'; }
  function fierceEyes(hot, ic, human) {
    return both(function (X, d) {
      return '<path d="M' + X(27) + ' 66 L' + X(56) + ' 80 Q' + X(54) + ' 92 ' + X(43) + ' 91 Q' + X(30) + ' 88 ' + X(27) + ' 66 Z" fill="' + (human ? '#ffffff' : hot) + '" stroke="' + INK + '" stroke-width="3.4" stroke-linejoin="round"/>' +
        (human ? '<circle cx="' + X(45) + '" cy="82" r="5.4" fill="#12081f"/>' : '<path d="M' + X(33) + ' 76 L' + X(52) + ' 84 Q' + X(49) + ' 90 ' + X(42) + ' 88 Z" fill="#fff" opacity=".5"/><ellipse cx="' + X(45) + '" cy="82.5" rx="2.3" ry="6.6" transform="rotate(' + (-14 * d) + ' ' + X(45) + ' 82.5)" fill="#12081f"/>') + '<circle cx="' + (X(45) + 1.8) + '" cy="79.5" r="1.7" fill="#fff"/>' +
        '<path d="M' + X(23) + ' 57 L' + X(58) + ' 75 L' + X(57) + ' 82 L' + X(25) + ' 67 Z" fill="' + ic + '"/>';
    });
  }
  function fierceVisor() { return '<path d="M22 62 L60 76 L98 62 L93 87 L60 94 L27 87 Z" fill="#12081f"/><path d="M30 71 L57 81 L57 87 L33 82 Z M90 71 L63 81 L63 87 L87 82 Z" fill="#FF2E2E"/><path d="M34 76 L55 84 M86 76 L65 84" stroke="#FFD0C0" stroke-width="2"/>'; }
  function fierceMouth(human) {
    if (human) return '<path d="M43 103 Q62 106 78 98 Q77 114 60 115 Q46 114 43 103 Z" fill="#fff" stroke="#12081f" stroke-width="3.4" stroke-linejoin="round"/><path d="M45 109 Q62 111 76 105 M53 105 L54 114 M62 105 L62 115 M70 102 L70 113" stroke="#12081f" stroke-width="1.6" fill="none"/>';
    return '<path d="M35 99 Q60 105 85 99 Q82 121 60 122 Q38 121 35 99 Z" fill="#3d0618" stroke="#12081f" stroke-width="3.6" stroke-linejoin="round"/><path d="M50 119 Q60 109 70 119 Q60 122 50 119 Z" fill="#FF4B6E"/>' +
      '<path d="M38 101 L42 112 L47 102.5 L51 109 L55 103.3 L60 109 L65 103.3 L69 109 L73 102.5 L78 112 L82 101 Q60 105.5 38 101 Z" fill="#FFF8E6"/><path d="M44 118 L48 112 L52 120 Z M76 118 L72 112 L68 120 Z" fill="#FFF8E6"/>';
  }
  function cuteEyes(hot) {
    return both(function (X) {
      var x = X(43); return '<ellipse cx="' + x + '" cy="83" rx="11" ry="13" fill="#1b0f2e"/><path d="M' + (x - 8.5) + ' 87 Q' + x + ' 99 ' + (x + 8.5) + ' 87 Q' + x + ' 91 ' + (x - 8.5) + ' 87 Z" fill="#9B7BFF" opacity=".85"/>' +
        '<circle cx="' + (x - 3) + '" cy="77.5" r="4.6" fill="#fff"/><circle cx="' + (x + 4.4) + '" cy="86" r="2.3" fill="#fff"/>';
    });
  }
  function cuteMouth(dk) { return '<path d="M55.5 102.5 Q60 113 64.5 102.5 Z" fill="#FF5C86" stroke="' + (dk ? MLIGHT : '#1b0f2e') + '" stroke-width="2.4" stroke-linejoin="round"/><path d="M50 100 Q55 105.5 60 101 Q65 105.5 70 100" fill="none" stroke="' + (dk ? MLIGHT : '#1b0f2e') + '" stroke-width="3" stroke-linecap="round"/>'; }
  function svg3(code, o) {
    o = o || {};
    var L = decode(code), id = 'v3' + (++uid), B = CAT.b.items[L.b], base = B.c, fill = base, defs = '', F = FX[B.fx], lite = !!o.lite, V = o.vibe || '', fz = V === 'fierce', cu = V === 'cute', human = L.k === 0;
    var hot = GLOW(base), inkc = mixc(base, '#12081f', cu ? .72 : .85);
    var ghost = L.k === 10, body = ghost ? GHOST : fz ? FBODY : cu ? CBODY : BODY;
    function lin(n, g, v) { defs += '<linearGradient id="' + id + n + '" x1="0" y1="0" x2="' + (v ? 0 : 1) + '" y2="1">' + g.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"/>'; }).join('') + '</linearGradient>'; return 'url(#' + id + n + ')'; }
    function rad(n, cx, cy, r, g) { defs += '<radialGradient id="' + id + n + '" cx="' + cx + '" cy="' + cy + '" r="' + r + '">' + g.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '" stop-opacity="' + s[2] + '"/>'; }).join('') + '</radialGradient>'; return 'url(#' + id + n + ')'; }
    if (F && F.g) fill = lin('g', F.g, F.v);
    defs += '<clipPath id="' + id + 'c"><path d="' + body + '"/></clipPath><clipPath id="' + id + 'k"><path d="' + body + '"/><rect x="-20" y="-40" width="160" height="96"/></clipPath>';
    // the light: up and to the left. puff() rounds any shape: its blurred outline is used as a height map
    function puff(n, sd, sc, sh) {
      defs += '<filter id="' + id + n + '" x="-25%" y="-25%" width="150%" height="160%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="' + sd + '" result="h"/>' +
        '<feDiffuseLighting in="h" surfaceScale="' + sc + '" diffuseConstant="1.28" lighting-color="#fff" result="d"><feDistantLight azimuth="235" elevation="52"/></feDiffuseLighting>' +
        '<feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1=".82" k2=".2" result="m"/>' +
        '<feSpecularLighting in="h" surfaceScale="' + sc + '" specularConstant=".7" specularExponent="22" lighting-color="#fff" result="s"><feDistantLight azimuth="235" elevation="48"/></feSpecularLighting>' +
        '<feComposite in="m" in2="s" operator="arithmetic" k2="1" k3=".62" result="l"/><feComposite in="l" in2="SourceAlpha" operator="in" result="p"/>' +
        (sh ? '<feDropShadow in="p" dx="1.5" dy="' + sh + '" stdDeviation="' + sh * .7 + '" flood-color="#1a0f30" flood-opacity=".42"/>' : '') + '</filter>';
      return ' filter="url(#' + id + n + ')"';
    }
    var PB = lite ? '' : puff('pb', cu ? 4.4 : fz ? 2.2 : 3.2, 5, 0), PF = lite ? '' : puff('pf', cu ? 3.4 : fz ? 1.8 : 2.4, 4, 3), PS = lite ? '' : puff('ps', 1.5, 2.4, 1.2);
    var hb = '', hf = '', hbase = '#3A3446';
    if (L.r && !HATCOVER[L.h]) {
      var HI = CAT.r.items[L.r], HC = CAT.c.items[L.c] || CAT.c.items[0], hcol = HC.c, hg = HI.g || HC.g; hbase = HC.c;
      if (hg) { hbase = hg[1][1]; hcol = lin('h', hg, 1); }
      var hh = hair(L.h && !HATOPEN[L.h] && TALL[L.r] ? 1 : L.r, hcol); hb = hh[0]; hf = hh[1];
    }
    var OC = (CAT.q.items[L.q] || CAT.q.items[0]).c, fit = '', arm = fill, armb = base;
    if (L.o) {
      defs += '<clipPath id="' + id + 'o"><path d="' + OTOP + '"/></clipPath>';
      fit = '<g clip-path="url(#' + id + 'c)">' + outfit(L.o, OC, L.w, id) + '</g>';
      var sl = OSLEEVE[L.o]; if (sl) armb = arm = sl === 1 ? (OFIX[L.o] || OC) : sl;
    }
    var bd = o.bg && L.g ? backdrop(L.g, id) : ['', '']; defs += bd[0];
    function dye(i, tag) { var m = dyeMatrix(i); if (!m) return null; defs += '<filter id="' + id + tag + '" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="' + m + '"/></filter>'; return id + tag; }
    var DH = dye(L.dh, 'dh'), DX = dye(L.dx, 'dx');
    function wrap(f, s) { return f && s ? '<g filter="url(#' + f + ')">' + s + '</g>' : s; }
    // a layer: z says how far it slides when the toy is turned (+ in front of the middle, - behind it)
    function layer(z, s, f, cls) { return s ? '<g data-z="' + z + '"' + (cls ? ' class="' + cls + '"' : '') + '><g' + (f || '') + '>' + s + '</g></g>' : ''; }
    var X = L.x, XF = X.slice().sort(function (i, j) { return xrank(i) - xrank(j); });
    var ball = rad('ba', .36, .26, .85, [[0, '#ffffff', .5], [.35, '#ffffff', .08], [.62, '#1a0f30', .06], [1, '#1a0f30', .5]]);
    function blob(cx, cy, rx, ry, f, b, rot) { var at = 'cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '"' + (rot ? ' transform="rotate(' + rot + ' ' + cx + ' ' + cy + ')"' : ''); return '<ellipse ' + at + ' fill="' + f + '" stroke="' + mixc(b, '#12081f', cu ? .72 : .85) + '" stroke-width="3"/><ellipse ' + at + ' fill="' + ball + '"/>'; }
    var am = ARMS[L.j];
    function claws(x, y, n, len) { var c = ''; if (!fz || human) return c; for (var i = 0; i < n; i++) { var p = x + (i - (n - 1) / 2) * 6.4; c += '<path d="M' + (p - 3) + ' ' + y + ' L' + p + ' ' + (y + len) + ' L' + (p + 3) + ' ' + y + ' Z" fill="#FFF8E6" stroke="' + inkc + '" stroke-width="1.8" stroke-linejoin="round"/>'; } return c; }
    function armAt(r, up) { if (!up && (fz || cu)) return fz ? claws(r ? 111 : 9, 113, 3, 9) + blob(r ? 110 : 10, 101, 11, 16, arm, armb, r ? -14 : 14) : blob(r ? 108 : 12, 108, 10, 11, arm, armb, r ? -30 : 30); return up ? blob(r ? 109 : 11, 74, 9, 15, arm, armb, r ? 26 : -26) : blob(r ? 105 : 15, 101, 9.5, 14, arm, armb, r ? -8 : 8); }
    var foot = L.k === 5 ? '#FFA53B' : fill, footb = L.k === 5 ? '#FFA53B' : base, X0 = F && F.x ? F.x.replace(SHINE, '') : '';
    var dark = lumOf(base) < .16;
    // the body's own light: key light, core shadow, a rim of bounced light, the soft window highlight
    var key = rad('k', .34, .24, .5, [[0, '#ffffff', dark ? .38 : .55], [.5, '#ffffff', .16], [1, '#ffffff', 0]]);
    var core = rad('s', .38, .3, .78, [[0, '#2a1050', 0], [.55, '#2a1050', 0], [.8, '#2a1050', fz ? .5 : cu ? .16 : .32], [1, fz ? '#0d0420' : '#2a1050', fz ? .85 : cu ? .4 : .62]]);
    var shade = '<path d="' + body + '" fill="' + core + '"/><path d="' + body + '" fill="' + key + '"/>' +
      '<g clip-path="url(#' + id + 'c)"><path d="' + body + '" fill="none" stroke="' + (fz ? hot : mixc(base, '#ffffff', .55)) + '" stroke-width="' + (fz ? 6 : 4) + '" opacity="' + (fz ? .8 : .3) + '" transform="translate(-3.2 -3)" stroke-linecap="round" stroke-dasharray="66 400" stroke-dashoffset="-76"' + (lite ? '' : ' style="filter:blur(1.6px)"') + '/></g>';
    var gloss = '<g data-z="-5"><ellipse cx="37" cy="51" rx="9" ry="4.6" transform="rotate(-38 37 51)" fill="#fff" opacity=".75"/><circle cx="27.5" cy="64" r="2.4" fill="#fff" opacity=".6"/></g>';
    var cheek = rad('ch', .5, .5, .5, [[0, '#FF5C93', .6], [1, '#FF5C93', 0]]);
    var plainE = [0, 1, 2, 3, 6, 7, 8, 9, 13, 14, 18].indexOf(L.e) >= 0, plainM = [0, 1, 2, 4, 6, 7, 10, 11, 12, 13].indexOf(L.m) >= 0;
    var EY = fz && plainE ? fierceEyes(hot, inkc, human) : cu && plainE ? cuteEyes(hot) : fz && L.e === 16 ? fierceVisor() : eyes(L.e, fill), MO = fz && plainM ? fierceMouth(human) : cu && plainM ? cuteMouth(dark) : mouth(L.m, !B.fx && dark);
    var ey = soften(EY, base).replace(/fill="#fff" stroke/g, 'fill="' + rad('ey', .45, .62, .62, [[0, '#ffffff', 1], [.7, '#ffffff', 1], [1, '#c9c4e6', 1]]) + '" stroke');
    var bod = '<g class="avbod">' + layer(-13, wrap(DX, soften(X.map(extraBack).join(''), '#c0c4d8')), PB) + layer(-6, soften(kBack(L.k, fill), base), PB) + layer(-8, soften(hb, hbase), PB) +
      (fz && !human && !ghost ? layer(-7, both(function (Q) { return '<path d="M' + Q(20) + ' 66 L' + Q(-3) + ' 60 L' + Q(9) + ' 78 L' + Q(-7) + ' 82 L' + Q(14) + ' 96 Z" fill="' + mixc(base, '#12081f', .45) + '" stroke="' + inkc + '" stroke-width="3" stroke-linejoin="round"/>'; }), PB) : '') + layer(-2, armAt(false, am === 'up')) + layer(-2, am === 'wave' ? '<g class="avwv">' + armAt(true, true) + '</g>' : armAt(true, am === 'up')) +
      '<path d="' + body + '" fill="' + fill + '" stroke="' + inkc + '" stroke-width="' + (fz ? 4 : 3.4) + '"/>' + (X0 ? '<g clip-path="url(#' + id + 'c)"><g data-z="6">' + X0 + '</g></g>' : '') +
      '<g clip-path="url(#' + id + 'k)">' + layer(6, soften(kFront(L.k), base)) + '</g>' + fit + shade + gloss +
      layer(7, (fz ? '' : both(function (Q) { return '<ellipse cx="' + Q(cu ? 27 : 33) + '" cy="' + (cu ? 100 : 98) + '" rx="' + (cu ? 14 : 11) + '" ry="' + (cu ? 10 : 8) + '" fill="' + cheek + '"/>'; })) + face(L.f, fill)) +
      layer(8, ey + MO) +
      layer(5, soften(hf, hbase), PF) + layer(4.5, wrap(DX, soften(XF.map(extraFront).join(''), '#c0c4d8')), PS) + layer(4, wrap(DH, soften(hat2(L.h, OC), OC)), PF) + '</g>';
    var w = o.size || 120, gnd = rad('gr', .5, .5, .5, [[0, '#0a0618', .6], [.55, '#0a0618', .32], [1, '#0a0618', 0]]);
    var P = CAT.p.items[L.p];
    var OUT = '<svg class="av v3' + (o.walk ? ' walk' : '') + '" viewBox="-20 -24 160 184" width="' + w + '" height="' + Math.round(w * 184 / 160) + '" role="img" aria-label="' + (o.label || 'Avatar') + '" xmlns="http://www.w3.org/2000/svg"><defs>@@D</defs>' + bd[1] +
      '<ellipse cx="63" cy="154" rx="50" ry="8" fill="' + gnd + '"/>' +
      (P && P.e ? layer(12, '<ellipse cx="121" cy="156" rx="15" ry="4" fill="' + gnd + '"/>') + layer(12, '<text class="avpet" x="120" y="153" font-size="26" text-anchor="middle">' + P.e + '</text>', PS) : '') +
      (fz && !lite ? '<ellipse cx="60" cy="84" rx="82" ry="84" fill="' + rad('au', .5, .5, .5, [[0, hot, .75], [.6, hot, .3], [1, hot, 0]]) + '"/>' : '') + '<g class="vb"><g' + (cu ? ' transform="translate(-3.6 12.2) scale(1.06 .92)"' : '') + '><g class="avps' + (L.j && !o.still ? ' avp' + L.j : '') + '">' + layer(2, soften(X.map(extraUnder).join(''), '#888899'), PS) +
      (ghost ? '' : layer(4, '<g class="avft l">' + blob(fz ? 38 : 43, 146, fz ? 17 : 15, 8.5, foot, footb) + claws(fz ? 36 : 43, 149, 3, 7) + '</g><g class="avft r">' + blob(fz ? 82 : 77, 146, fz ? 17 : 15, 8.5, foot, footb) + claws(fz ? 84 : 77, 149, 3, 7) + '</g>')) + bod + '</g></g></g>' + trail(L.t, id) + '</svg>'; return OUT.replace('@@D', function () { return defs; });
  }
  // turn the toy: yaw and pitch from -1 to 1. Nearer layers slide further, so it reads as a solid object
  function pose3(el, yaw, pitch) {
    el.querySelectorAll('[data-z]').forEach(function (g) {
      var z = +g.getAttribute('data-z'), k = 1 - Math.abs(yaw) * .1 * (z > 0 ? 1 : 0);
      g.setAttribute('transform', 'translate(' + (yaw * z * 1.25 + 60 * (1 - k)).toFixed(2) + ' ' + (pitch * z * .6).toFixed(2) + ') scale(' + k.toFixed(3) + ' 1)');
    });
  }
