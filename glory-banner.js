/* Path to Glory banners (index.html, every .ptg: #ptgHome and #ptgFeat): paints the pixel scene once, adds the moving overlays,
   splits the title for its shine, and pauses the animations while the banner is off screen. No animation loop. */
(function () {
  [].forEach.call(document.querySelectorAll('.ptg'), build);
  function build(root) {
  var scene = root.querySelector('.ptg-scene'), W = 240, H = 120;
  // the seven stops (feet positions on the 240x120 scene) and each opponent's pennant colour
  var STOPS = [[28, 108], [92, 100], [64, 90], [130, 80], [100, 66], [160, 52], [190, 16]];
  var FLAG = ['#7ff5e6', '#e2bb76', '#ff5d8f', '#b9aca2', '#ffb35c', '#9fb4c8'];
  var ARRIVE = [0, 13, 25, 37, 49, 61, 75]; // % of the 16 s walk when the fighter reaches each stop
  var TROPHY = [200, 16];

  function pct(p) { return { x: (p[0] / W * 100).toFixed(2) + '%', y: (p[1] / H * 100).toFixed(2) + '%' }; }

  // a seeded random, so the stars and rock specks are the same on every visit
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  var FONT = { S: ['111', '100', '111', '001', '111'], A: ['010', '101', '111', '101', '101'], N: ['101', '111', '111', '111', '101'], D: ['110', '101', '101', '101', '110'],
    Y: ['101', '101', '010', '010', '010'], F: ['111', '100', '110', '100', '100'], L: ['100', '100', '100', '100', '111'], T: ['111', '010', '010', '010', '010'], ' ': ['000', '000', '000', '000', '000'] };
  function pxText(c, s, x, y, col) {
    c.fillStyle = col;
    s.split('').forEach(function (ch, i) {
      (FONT[ch] || FONT[' ']).forEach(function (row, r) { row.split('').forEach(function (b, k) { if (b === '1') c.fillRect(x + i * 4 + k, y + r, 1, 1); }); });
    });
  }
  // a ridge line as a height field: the top y at every column, from straight pieces between points
  function ridge(pts) {
    var top = [];
    for (var x = 0; x < W; x++) {
      var y = H;
      for (var i = 0; i < pts.length - 1; i++) {
        var a = pts[i], b = pts[i + 1];
        if (x >= a[0] && x <= b[0]) { y = Math.round(a[1] + (b[1] - a[1]) * (x - a[0]) / Math.max(1, b[0] - a[0])); break; }
      }
      top.push(y);
    }
    return top;
  }
  function fillRidge(c, top, col, bottom) { c.fillStyle = col; top.forEach(function (y, x) { if (y < bottom) c.fillRect(x, y, 1, bottom - y); }); }

  function paint() {
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var c = cv.getContext('2d'), x, y, i;
    // sky: the game's sunset bands with a checker dither between them
    var sky = ['#1a0f35', '#24164a', '#3b1d5e', '#61286b', '#8f3369', '#c2465f', '#e86a4f', '#f79b4b', '#ffc96b'], bh = 104 / sky.length;
    for (y = 0; y < 104; y++) {
      var b = Math.min(sky.length - 1, Math.floor(y / bh)), f = (y % bh) / bh, n = sky[Math.min(sky.length - 1, b + 1)];
      for (x = 0; x < W; x++) { c.fillStyle = (f > 0.7 && (x + y) % 2 === 0) || (f > 0.86) ? n : sky[b]; c.fillRect(x, y, 1, 1); }
    }
    for (i = 0; i < 46; i++) { c.fillStyle = i % 4 ? '#e9d8ff' : '#ffffff'; c.fillRect(Math.floor(rnd() * W), Math.floor(rnd() * 34), 1, 1); }
    // striped sun, low on the left
    var sx = 40, sy = 98, sr = 24;
    for (y = -sr; y <= 0; y++) {
      var h = Math.floor(Math.sqrt(sr * sr - y * y)), t = (y + sr) / sr;
      if (y > -12 && ((y + 40) % 4 < 2)) continue;
      c.fillStyle = t < 0.35 ? '#ffe68a' : t < 0.7 ? '#ffc15e' : '#ff9a52';
      c.fillRect(sx - h, sy + y, h * 2, 1);
    }
    // far mesas, then the mountain the path climbs
    fillRidge(c, ridge([[0, 90], [8, 90], [12, 84], [26, 84], [30, 92], [200, 92], [206, 82], [226, 82], [230, 76], [240, 76]]), '#7a2f66', 104);
    var mt = ridge([[18, 120], [34, 98], [46, 90], [62, 82], [76, 72], [92, 60], [110, 54], [132, 48], [150, 42], [168, 30], [180, 20], [186, 16], [206, 16], [214, 24], [226, 40], [234, 60], [240, 68]]);
    fillRidge(c, mt, '#4a1f4f', 104);
    for (i = 0; i < 260; i++) { // rock specks
      x = Math.floor(rnd() * W); y = Math.floor(rnd() * 104);
      if (y > mt[x] + 2) { c.fillStyle = rnd() < 0.5 ? '#3d1a44' : '#5a2860'; c.fillRect(x, y, 2, 1); }
    }
    for (x = 0; x < W; x++) { // sunlit rim on the slopes that face the sun
      if (mt[x] >= 104) continue;
      var up = x > 0 && mt[x] <= mt[x - 1];
      c.fillStyle = up ? '#c2465f' : '#7a2f66'; c.fillRect(x, mt[x], 1, 1);
      if (up) { c.fillStyle = '#8f3369'; c.fillRect(x, mt[x] + 1, 1, 1); }
    }
    for (y = 16; y < 40; y++) for (x = 176; x < 220; x++) { // a pale glow on the summit snow
      if (y >= mt[x] && y < mt[x] + 3 && (x + y) % 2 === 0) { c.fillStyle = '#f2c6d6'; c.fillRect(x, y, 1, 1); }
    }
    // salt flats
    var fl = ['#f3d79c', '#ecca88', '#e2bb76', '#d6aa66'];
    for (y = 104; y < H; y++) { c.fillStyle = fl[Math.min(fl.length - 1, Math.floor((y - 104) / 4))]; c.fillRect(0, y, W, 1); }
    c.fillStyle = '#c99a5a'; for (x = 3; x < W; x += 11) c.fillRect(x, 110 + (x % 3) * 3, 3, 1);
    // water tower and cacti
    c.fillStyle = '#2c1438';
    [6, 16, 8, 14].forEach(function (px) { c.fillRect(px, 88, 1, 18); });
    c.fillRect(5, 96, 12, 1); c.fillRect(3, 76, 16, 12); c.fillRect(5, 74, 12, 2); c.fillRect(9, 72, 4, 2);
    c.fillStyle = '#ffc94a'; c.fillRect(5, 80, 12, 1);
    c.fillStyle = '#2c1438';
    [[48, 106, 9], [116, 106, 7], [176, 106, 8]].forEach(function (q) {
      var cx0 = q[0], by = q[1], ch = q[2];
      c.fillRect(cx0, by - ch, 2, ch); c.fillRect(cx0 - 2, by - ch + 3, 1, 3); c.fillRect(cx0 - 2, by - ch + 5, 2, 1); c.fillRect(cx0 + 3, by - ch + 1, 1, 3); c.fillRect(cx0 + 2, by - ch + 3, 2, 1);
    });
    // the Sandy Flats sign
    c.fillRect(210, 96, 1, 10); c.fillRect(232, 96, 1, 10); c.fillRect(206, 84, 30, 14);
    c.fillStyle = '#3d1a4a'; c.fillRect(207, 85, 28, 12);
    pxText(c, 'SANDY', 212, 86, '#7a1d4a'); pxText(c, 'SANDY', 211, 86, '#ff5d8f');
    pxText(c, 'FLATS', 212, 92, '#1f6f66'); pxText(c, 'FLATS', 211, 92, '#7ff5e6');
    // the path: a shadow, then the sandy trail, stop to stop
    function trail(col, dy, w) {
      c.fillStyle = col;
      for (var s = 0; s < STOPS.length - 1; s++) {
        var a = STOPS[s], b2 = STOPS[s + 1], n2 = Math.max(Math.abs(b2[0] - a[0]), Math.abs(b2[1] - a[1]));
        for (var k = 0; k <= n2; k++) c.fillRect(Math.round(a[0] + (b2[0] - a[0]) * k / n2) - 1, Math.round(a[1] + (b2[1] - a[1]) * k / n2) + dy, w, 2);
      }
    }
    trail('#6b2a3e', 1, 3); trail('#f3d79c', 0, 3);
    c.fillStyle = '#ffe9b8';
    for (var s2 = 0; s2 < STOPS.length - 1; s2++) { // little bright dashes on the trail
      var a2 = STOPS[s2], b3 = STOPS[s2 + 1], n3 = Math.max(Math.abs(b3[0] - a2[0]), Math.abs(b3[1] - a2[1]));
      for (var k2 = 3; k2 < n3 - 2; k2 += 6) c.fillRect(Math.round(a2[0] + (b3[0] - a2[0]) * k2 / n3), Math.round(a2[1] + (b3[1] - a2[1]) * k2 / n3), 1, 1);
    }
    // stops: a stone step and the opponent's pennant
    STOPS.forEach(function (p, j) {
      c.fillStyle = '#2c1438'; c.fillRect(p[0] - 4, p[1], 9, 2);
      c.fillStyle = '#e9d8ff'; c.fillRect(p[0] - 3, p[1], 7, 1);
      if (j > 5) return;
      c.fillStyle = '#2c1438'; c.fillRect(p[0] + 5, p[1] - 11, 1, 12);
      c.fillStyle = FLAG[j]; c.fillRect(p[0] + 6, p[1] - 11, 5, 4); c.fillRect(p[0] + 11, p[1] - 10, 1, 2);
      c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(p[0] + 6, p[1] - 8, 5, 1);
    });
    return cv;
  }

  // pixel art as SVG rects, from rows of palette letters
  function sprite(rows, pal, label) {
    var w = rows[0].length, h = rows.length, out = '<svg viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true" focusable="false">';
    rows.forEach(function (row, y) {
      for (var x = 0; x < w; x++) { var ch = row[x]; if (pal[ch]) out += '<rect x="' + x + '" y="' + y + '" width="1.04" height="1.04" fill="' + pal[ch] + '"/>'; }
    });
    return out + '</svg>';
  }
  var HERO = sprite([
    '...kkkk.....',
    '..kkkkkk....',
    '.rrrrrrrr...',
    'r.kssssk....',
    '...sseses...',
    '...sssss....',
    '....sss.....',
    '..ttttttg...',
    '.gtttttgg...',
    '.gtwtttt....',
    '..tttttt....',
    '..pppppp....',
    '..pp..pp....',
    '..ss..ss....',
    '.bbb..bbb...'
  ], { k: '#2b1a12', r: '#ff3f5e', s: '#f0b48a', e: '#1a0f35', t: '#26c6b4', w: '#9ff7ec', g: '#ffd84a', p: '#5b2a86', b: '#1a0f35' });
  var CUP = sprite([
    '....yyyyy....',
    'oyyyyywyyyyo.',
    'o.yyyywyyy.o.',
    'o.yyyywyyy.o.',
    '.o.yyyyyy.o..',
    '..o.yyyy.o...',
    '.....yy......',
    '.....dd......',
    '....yyyy.....',
    '...bbbbbb....',
    '...bbbbbb....',
    '..bbbbbbbb...'
  ], { y: '#ffd84a', w: '#fff6c8', o: '#e0a82e', d: '#b8741a', b: '#7a3a12' });
  var STAR = '<svg viewBox="0 0 9 9" aria-hidden="true"><path fill="#fff1a8" d="M4 0h1v3h1v1h3v1H6v1H5v3H4V6H3V5H0V4h3V3h1z"/><path fill="#ffd84a" d="M1 1h1v1H1zM7 1h1v1H7zM1 7h1v1H1zM7 7h1v1H7z"/></svg>';

  function at(p, cls, html) {
    var q = pct(p), d = document.createElement('div');
    d.className = 'ptg-at'; d.style.setProperty('--x', q.x); d.style.setProperty('--y', q.y);
    d.innerHTML = '<div class="' + cls + '">' + html + '</div>';
    return d;
  }

  if (scene) {
    try { scene.appendChild(paint()); } catch (e) { }
    var lay = document.createElement('div'); lay.className = 'ptg-lay';
    lay.appendChild(at([TROPHY[0], 8], 'ptg-rays', '<i></i>'));
    lay.appendChild(at(TROPHY, 'ptg-trophy', CUP));
    for (var j = 1; j < STOPS.length; j++) {
      var bu = at(j === 6 ? [TROPHY[0] - 4, 10] : STOPS[j], 'ptg-burst' + (j === 6 ? ' big' : ''), '<i>' + STAR + '</i>');
      bu.querySelector('i').style.setProperty('--d', (ARRIVE[j] * 0.16).toFixed(2) + 's');
      lay.appendChild(bu);
    }
    var walk = document.createElement('div'); walk.className = 'ptg-at ptg-walk';
    walk.innerHTML = '<div class="ptg-hero"><div class="ptg-face"><div class="ptg-jump"><div class="ptg-bob">' + HERO + '</div></div></div></div>';
    lay.appendChild(walk);
    [[76, 2, 14, 0], [93, 22, 10, 1.1], [70, 26, 8, 1.9], [88, 4, 9, 0.6], [30, 10, 8, 1.5], [52, 18, 7, 2.3]].forEach(function (s) {
      var k = document.createElement('i'); k.className = 'ptg-spk';
      k.style.left = s[0] + '%'; k.style.top = s[1] + '%'; k.style.setProperty('--s', s[2] + 'px'); k.style.setProperty('--d', s[3] + 's');
      lay.appendChild(k);
    });
    scene.appendChild(lay);
  }

  // the title: letters for the shine wave, and the words kept whole for screen readers
  var t = root.querySelector('.ptg-t');
  if (t && !t.querySelector('.ptg-l')) {
    var text = t.textContent.trim(), i2 = 0, vis = document.createElement('span'), sr = document.createElement('span');
    sr.className = 'sr'; sr.textContent = text; vis.setAttribute('aria-hidden', 'true');
    text.split(' ').forEach(function (word, wi) {
      var w = document.createElement('span'); w.className = 'ptg-w';
      word.split('').forEach(function (ch) {
        var l = document.createElement('span'); l.className = 'ptg-l'; l.textContent = ch; l.setAttribute('data-l', ch); l.style.setProperty('--i', i2++);
        w.appendChild(l);
      });
      if (wi) vis.appendChild(document.createTextNode(' '));
      vis.appendChild(w);
    });
    t.textContent = ''; t.appendChild(sr); t.appendChild(vis);
  }

  // pause while off screen
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { es.forEach(function (e) { root.classList.toggle('ptg-off', !e.isIntersecting); }); }).observe(root);
  }
  }
})();
