/* Sandy Flats demo player: demo.html?d=u3-04 plays demos/u3-04.js, a narrated, animated walkthrough of one lesson's key
   learning (the weekly "key instructional video", as a page). The browser reads each sentence aloud with captions on
   screen; the picture builds one piece per sentence. Without a voice it runs on captions and a timer.

   SFA_DEMO({ id: 'u3-04', unit: 3, lesson: 4, title, big: 'the one idea', scenes: [
     { say: ['sentence one', 'sentence two', …], show: [ blocks ], pause: true (wait for the student at the end) }, … ] })
   A sentence is a string, or [caption, what to say] when the words to speak differ from the caption (*bold* is fine in
   captions). Sentence n reveals the scene's piece n (the first sentence shows the first piece, and so on; pieces left over
   arrive with the last sentence).
   Recorded voice: when audio/demos/<id>.json exists (made by tools/voice-demos.js), each sentence whose spoken text is in
   it plays its ElevenLabs MP3. A sentence with no clip (edited since the last voicing), or a clip that fails, uses the
   browser voice; with no voice at all it runs on captions and a timer. The speed setting applies to all of them.
   Blocks (each line, row, column or graph item is one piece):
     { t: 'h', text, sub }                      a heading
     { t: 'big', text }                         one big statement
     { t: 'p', text }                           a sentence on the board
     { t: 'eq', lines: [[line, note], …] }      working, one line at a time (the note is the move, in a chip)
     { t: 'moves', start, rows: [[move, result], …] }   the "move I choose / what it gives me" table
     { t: 'table', head: [...], rows: [[...]], hl: [[row, col], …] }   a table; each highlighted cell is a piece
       (row −1 is the header row)
     { t: 'graph', range: [lo, hi], x, y, items: [{ pt: [x, y, 'label'] } | { line: [m, b], dash, col, lab }
       | { vline: x } | { seg: [[x1, y1], [x2, y2]], col } | { shade: [m, b, 'above'|'below'] }], side: 'text beside it' }
       Optional: yrange: [lo, hi] for a different y-axis (e.g. range [0, 10] km, yrange [0, 200] riyals); step / ystep for
       the grid spacing (chosen automatically otherwise). dash: true draws a dashed line (strict inequality boundary).
     { t: 'cols', items: [{ h, p }] }           side-by-side boxes
     { t: 'check', q, a }                       "Your turn": a question with a Show answer button (use pause: true) */
(function () {
  'use strict';
  var SFA = window.SFA, el = SFA.el;
  var app = document.getElementById('dmApp');
  var key = (location.search.match(/[?&]d=([a-z0-9-]+)/) || [])[1] || '';
  var D = null, sc = 0, part = 0, sent = 0, playing = false, timer = null, utter = null, voiceOn = true, rate = 1, stageEl, capEl, parts = [];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmt(s) { return esc(s).replace(/\*([^*]+)\*/g, '<b>$1</b>').replace(/_([^_]+)_/g, '<i>$1</i>').replace(/\n/g, '<br>'); }
  function H(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function btn(t, cls, fn) { var b = el('button', { type: 'button', 'class': 'btn ' + (cls || '') }); b.innerHTML = t; b.onclick = fn; return b; }
  try { voiceOn = SFA.store.get('demo.voice', true) !== false; rate = +SFA.store.get('demo.rate', 1) || 1; } catch (e) { }
  var canSpeak = 'speechSynthesis' in window;
  /* recorded voice: one audio element reused for every clip (iPhones only let an element play after a tap unlocks it) */
  var VO = null, aud = null, pre = null;
  try { aud = new Audio(); aud.preload = 'auto'; } catch (e) { aud = null; }
  function clipFor(s) { var c = VO && VO.lines && VO.lines[spoken(s.say)]; return c ? { src: 'audio/demos/' + key + '/' + c[0], dur: +c[1] || 0 } : null; }
  function setRate(a) { if (!a) return; a.defaultPlaybackRate = rate; a.playbackRate = rate; a.preservesPitch = a.mozPreservesPitch = a.webkitPreservesPitch = true; }
  function preload(s) { var c = s && voiceOn && clipFor(s); if (!c) return; try { pre = new Audio(); pre.preload = 'auto'; pre.src = c.src; } catch (e) { } }

  /* ---------- words to speak: math read the way a teacher says it ---------- */
  function spoken(t) {
    return String(t).replace(/[*_]/g, '')
      .replace(/f\(x\)/g, 'f of x').replace(/g\(x\)/g, 'g of x').replace(/([A-Za-z])\((-?[\d.−]+)\)/g, '$1 of $2')
      .replace(/½/g, ' one half').replace(/⅓/g, ' one third').replace(/⅔/g, ' two thirds').replace(/¾/g, ' three quarters').replace(/¼/g, ' one quarter')
      .replace(/≤/g, ' is less than or equal to ').replace(/≥/g, ' is greater than or equal to ').replace(/≠/g, ' is not equal to ')
      .replace(/ < /g, ' is less than ').replace(/ > /g, ' is greater than ')
      .replace(/(\d)\((−?[\d.]+)\)/g, '$1 times $2').replace(/ \+ /g, ' plus ').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/ = /g, ' equals ')
      .replace(/(^|[\s(])−(?=\d|[a-z])/g, '$1negative ').replace(/ − /g, ' minus ').replace(/−/g, ' minus ')
      .replace(/(\d)\/(\d)/g, '$1 over $2').replace(/\s+/g, ' ').trim();
  }
  function sentences(s) { return (s.say || []).map(function (x) { return Array.isArray(x) ? { cap: x[0], say: x[1] } : { cap: x, say: x }; }); }

  /* ---------- the board ---------- */
  function graph(b) {
    var r = b.range || [-6, 6], lo = r[0], hi = r[1], n = hi - lo, u = 360 / n, pad = 26, W = 360 + 2 * pad;
    var yr = b.yrange || r, ylo = yr[0], yhi = yr[1], yn = yhi - ylo, uy = 360 / yn;
    var X = function (x) { return pad + (x - lo) * u; }, Y = function (y) { return pad + (yhi - y) * uy; };
    var NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + W); svg.setAttribute('class', 'dmgraph'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', b.alt || 'A graph');
    function E(tag, at, parent) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); (parent || svg).appendChild(e); return e; }
    var defs = E('defs', {}), cp = E('clipPath', { id: 'dmclip' + (++uid) }, defs); E('rect', { x: X(lo), y: Y(yhi), width: 360, height: 360 }, cp);
    function nice(span, want) { var c = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000]; for (var i = 0; i < c.length; i++) if (span / c[i] <= want) return c[i]; return c[c.length - 1]; }
    var gx = b.step || nice(n, 20), gy = b.ystep || (b.yrange ? nice(yn, 20) : gx), lx = n / gx > 14 ? 2 * gx : gx, ly = yn / gy > 14 ? 2 * gy : gy;
    function grid(a, s) { var o = []; for (var v = Math.ceil(a[0] / s) * s; v <= a[1] + 1e-9; v += s) o.push(+v.toFixed(6)); return o; }
    grid(r, gx).forEach(function (v) { E('line', { x1: X(v), y1: Y(ylo), x2: X(v), y2: Y(yhi), stroke: '#D8D0B6', 'stroke-width': 1 }); });
    grid(yr, gy).forEach(function (v) { E('line', { x1: X(lo), y1: Y(v), x2: X(hi), y2: Y(v), stroke: '#D8D0B6', 'stroke-width': 1 }); });
    var ax = Math.min(Math.max(0, ylo), yhi), ay = Math.min(Math.max(0, lo), hi);
    E('line', { x1: X(lo), y1: Y(ax), x2: X(hi), y2: Y(ax), stroke: '#1B1A22', 'stroke-width': 2.2 }); E('line', { x1: X(ay), y1: Y(ylo), x2: X(ay), y2: Y(yhi), stroke: '#1B1A22', 'stroke-width': 2.2 });
    var TS = { 'font-size': 11, fill: '#55505F', 'font-family': 'IBM Plex Mono,monospace' };
    function T(at, txt) { var o = {}; for (var k in TS) o[k] = TS[k]; for (k in at) o[k] = at[k]; E('text', o).textContent = String(txt).replace('-', '−'); }
    grid(r, lx).forEach(function (v) { if (v && v !== lo && v !== hi) T({ x: X(v), y: Y(ax) + 15, 'text-anchor': 'middle' }, v); });
    grid(yr, ly).forEach(function (v) { if (v && v !== ylo && v !== yhi) T({ x: X(ay) - 6, y: Y(v) + 4, 'text-anchor': 'end' }, v); });
    if (b.x) { var tx = E('text', { x: X(hi) - 4, y: Y(ax) - 7, 'font-size': 14, 'font-weight': 700, 'text-anchor': 'end', fill: '#1B1A22' }); tx.textContent = b.x; }
    if (b.y) { var ty = E('text', { x: X(ay) + 7, y: Y(yhi) + 13, 'font-size': 14, 'font-weight': 700, fill: '#1B1A22' }); ty.textContent = b.y; }
    var cols = ['#0E6B70', '#C2410C', '#6D3FB3', '#1B1A22'], li = 0, out = [], labs = [], segs = [];
    (b.items || []).forEach(function (it) {
      var g = E('g', {}), gc = E('g', { 'clip-path': 'url(#' + cp.id + ')' }, g); g.style.display = 'none';
      if (it.pt) {
        E('circle', { cx: X(it.pt[0]), cy: Y(it.pt[1]), r: 6, fill: it.open ? '#F7F3E3' : '#1B1A22', stroke: '#1B1A22', 'stroke-width': 2.5, 'class': 'pt' }, g);
        if (it.pt[2]) labs.push({ g: g, text: it.pt[2], col: '#1B1A22', px: X(it.pt[0]), py: Y(it.pt[1]), pt: true, at: it.labPos });
      } else if (it.line || it.seg || it.vline != null) {
        var c = it.col || cols[li++ % cols.length], p1, p2;
        if (it.vline != null) { p1 = [it.vline, ylo]; p2 = [it.vline, yhi]; }
        else if (it.seg) { p1 = it.seg[0]; p2 = it.seg[1]; }
        else { var m = it.line[0], bb = it.line[1]; p1 = [lo, m * lo + bb]; p2 = [hi, m * hi + bb]; }
        var len = Math.hypot(X(p2[0]) - X(p1[0]), Y(p2[1]) - Y(p1[1]));
        var ln = E('line', { x1: X(p1[0]), y1: Y(p1[1]), x2: X(p2[0]), y2: Y(p2[1]), stroke: c, 'stroke-width': 3.5, 'stroke-linecap': 'round', 'class': 'ln' }, gc);
        ln.style.setProperty('--len', len);
        segs.push([X(p1[0]), Y(p1[1]), X(p2[0]), Y(p2[1])]);
        if (it.dash) { ln.style.animation = 'none'; ln.style.strokeDasharray = '9 7'; ln.style.strokeDashoffset = '0'; }
        if (it.lab) {
          var lx, ly;
          if (it.line) {
            var m0 = it.line[0], b0 = it.line[1];
            lx = it.labAt != null ? it.labAt : lo + 0.8 * n; ly = m0 * lx + b0;
            if (it.labAt == null && (ly > yhi - 0.06 * yn || ly < ylo + 0.06 * yn) && m0) { var yt = ly > yhi - 0.06 * yn ? yhi - 0.1 * yn : ylo + 0.1 * yn; lx = (yt - b0) / m0; ly = yt; }
          } else if (it.vline != null) { lx = it.vline; ly = it.labAt != null ? it.labAt : yhi - 0.12 * yn; }
          else { var f = it.labAt != null ? it.labAt : 0.75; lx = p1[0] + (p2[0] - p1[0]) * f; ly = p1[1] + (p2[1] - p1[1]) * f; }
          labs.push({ g: g, text: it.lab, col: c, px: X(lx), py: Y(ly), dx: X(p2[0]) - X(p1[0]), dy: Y(p2[1]) - Y(p1[1]), at: it.labPos });
        }
      } else if (it.shade) {
        var sm = it.shade[0], sb = it.shade[1], edge = it.shade[2] === 'above' ? yhi + 50 * yn : ylo - 50 * yn;
        E('polygon', { points: X(lo - 5) + ',' + Y(sm * (lo - 5) + sb) + ' ' + X(hi + 5) + ',' + Y(sm * (hi + 5) + sb) + ' ' + X(hi + 5) + ',' + Y(edge) + ' ' + X(lo - 5) + ',' + Y(edge), fill: it.col || '#0E6B70', 'class': 'sh' }, gc);
      }
      out.push({ show: function () { g.style.display = ''; labs.forEach(function (L) { if (L.g === g && L.el) L.el.style.display = ''; }); var s = g.querySelector('.sh'); if (s) requestAnimationFrame(function () { s.classList.add('on'); }); } });
    });
    placeLabels(svg, E, labs, { l: X(lo), r: X(hi), t: Y(yhi), b: Y(ylo) }, segs);
    return { el: svg, parts: out };
  }
  var uid = 0;
  /* Labels sit on a top layer with a cream outline, so lines never cover them. A line label goes beside the line (off to
     one side of it, not on it); a point label goes up-right of the dot. Each tries a few spots and takes the first that
     stays inside the grid and does not overlap a label already placed. labPos: 'above'|'below'|'left'|'right' forces it. */
  function placeLabels(svg, E, labs, box, segs) {
    var layer = E('g', { 'class': 'labs' }), placed = [];
    function hit(r) { if (r.x < box.l - 4 || r.x + r.w > box.r + 30 || r.y < box.t - 18 || r.y + r.h > box.b + 4) return 1;
      for (var i = 0; i < placed.length; i++) { var q = placed[i]; if (r.x < q.x + q.w && q.x < r.x + r.w && r.y < q.y + q.h && q.y < r.y + r.h) return 1; } return 0; }
    function onLine(r) { for (var i = 0; i < segs.length; i++) { var g = segs[i], L = Math.hypot(g[2] - g[0], g[3] - g[1]), k = Math.ceil(L / 3);
      for (var j = 0; j <= k; j++) { var x = g[0] + (g[2] - g[0]) * j / k, y = g[1] + (g[3] - g[1]) * j / k; if (x > r.x - 2 && x < r.x + r.w + 2 && y > r.y - 2 && y < r.y + r.h + 2) return 1; } } return 0; }
    labs.forEach(function (L) {
      var w = String(L.text).length * 8 + 6, h = 18, cand = [];
      if (L.pt) {
        var P = { right: [10, -10, 'start'], left: [-10, -10, 'end'], above: [0, -14, 'middle'], below: [0, 22, 'middle'] };
        var order = L.at ? [L.at] : ['right', 'left', 'above', 'below'];
        order.concat(['right', 'left', 'above', 'below']).forEach(function (k) { var o = P[k]; cand.push([L.px + o[0], L.py + o[1], o[2]]); });
      } else {
        var len = Math.hypot(L.dx, L.dy) || 1, nx = -L.dy / len, ny = L.dx / len; if (ny > 0) { nx = -nx; ny = -ny; }   // normal pointing up the screen
        var tx = L.dx / len, ty = L.dy / len, along = [0, -40, 40, -80, 80];
        var sides = L.at === 'below' ? [-1, 1] : [1, -1];
        along.forEach(function (a) { sides.forEach(function (sd) {
          var x = L.px + tx * a + nx * 16 * sd, y = L.py + ty * a + ny * 16 * sd;
          cand.push([x, y + 5, (nx * sd) > 0.3 ? 'start' : (nx * sd) < -0.3 ? 'end' : 'middle']);
        }); });
      }
      var pick = null;
      for (var pass = 0; pass < 2 && !pick; pass++) for (var i = 0; i < cand.length && !pick; i++) { var c = cand[i], x0 = c[2] === 'start' ? c[0] : c[2] === 'end' ? c[0] - w : c[0] - w / 2, r = { x: x0, y: c[1] - 14, w: w, h: h }; if (!hit(r) && (pass || !onLine(r))) pick = { c: c, r: r }; }
      if (!pick) { var c0 = cand[0], xx = c0[2] === 'start' ? c0[0] : c0[2] === 'end' ? c0[0] - w : c0[0] - w / 2; pick = { c: c0, r: { x: xx, y: c0[1] - 14, w: w, h: h } }; }
      placed.push(pick.r);
      var t = E('text', { x: pick.c[0], y: pick.c[1], 'text-anchor': pick.c[2], 'font-size': 14, 'font-weight': 800, fill: L.col, stroke: '#F7F3E3', 'stroke-width': 5, 'stroke-linejoin': 'round', 'paint-order': 'stroke' }, layer);
      t.textContent = L.text; t.style.display = 'none'; L.el = t;
    });
  }
  function hideable(e) { e.classList.add('dmhide'); return { show: function () { e.classList.add('dmshow'); e.classList.remove('dmhide'); } }; }
  function block(b) {
    var box = H('div', 'dmblk'), ps = [];
    if (b.t === 'h') { box.appendChild(H('h2', '', fmt(b.text))); if (b.sub) box.appendChild(H('p', 'sub', fmt(b.sub))); ps.push(hideable(box)); return { el: box, parts: ps }; }
    if (b.t === 'big') { var bg = H('p', 'dmbig', fmt(b.text)); box.appendChild(bg); ps.push(hideable(bg)); }
    else if (b.t === 'p') { var pp = H('p', '', fmt(b.text)); pp.style.cssText = 'font-size:clamp(17px,2.6vw,21px);margin:6px 0'; box.appendChild(pp); ps.push(hideable(pp)); }
    else if (b.t === 'eq') { var eq = H('div', 'dmeq'); (b.lines || []).forEach(function (l) { l = Array.isArray(l) ? l : [l]; var row = H('div', 'ln', '<span>' + fmt(l[0]) + '</span>' + (l[1] ? '<span class="nt">' + fmt(l[1]) + '</span>' : '')); eq.appendChild(row); ps.push(hideable(row)); }); box.appendChild(eq); }
    else if (b.t === 'moves') {
      var tb = H('table', 'dmmv'); tb.appendChild(H('tr', '', '<th style="width:48%">Move I choose</th><th>What it gives me</th>'));
      if (b.start) { var st = H('tr', '', '<td colspan="2"><b>Start:</b> <span style="font-family:var(--mono)">' + fmt(b.start) + '</span></td>'); tb.appendChild(st); ps.push(hideable(st)); }
      (b.rows || []).forEach(function (r) { var tr = H('tr', '', '<td>' + fmt(r[0]) + '</td><td class="r">' + fmt(r[1]) + '</td>'); tb.appendChild(tr); ps.push(hideable(tr)); });
      box.appendChild(tb);
    }
    else if (b.t === 'table') {
      var t = H('table', 'dmtab'), cells = {};
      var hr = H('tr'); (b.head || []).forEach(function (h, c) { var th = H('th', '', fmt(String(h))); cells['-1,' + c] = th; hr.appendChild(th); }); t.appendChild(hr);
      (b.rows || []).forEach(function (r, ri) { var tr = H('tr'); r.forEach(function (v, c) { var td = H('td', '', fmt(String(v).replace(/^-/, '−'))); cells[ri + ',' + c] = td; tr.appendChild(td); }); t.appendChild(tr); });
      box.appendChild(t); ps.push(hideable(t));
      (b.hl || []).forEach(function (h) { var cell = cells[h[0] + ',' + h[1]]; if (cell) ps.push({ show: function () { cell.classList.add('hl'); } }); });
    }
    else if (b.t === 'graph') {
      var G = graph(b), w = H('div', 'dmgw'); w.appendChild(G.el);
      if (b.side) { var sd = H('div', 'side', fmt(b.side)); w.appendChild(sd); }
      box.appendChild(w); ps = ps.concat(G.parts);
    }
    else if (b.t === 'cols') { var cs = H('div', 'dmcols'); (b.items || []).forEach(function (it) { var c = H('div', 'dmcol', (it.h ? '<h3>' + fmt(it.h) + '</h3>' : '') + '<p>' + fmt(it.p || '') + '</p>'); cs.appendChild(c); ps.push(hideable(c)); }); box.appendChild(cs); }
    else if (b.t === 'check') {
      var ck = H('div', 'dmcheck', '<div class="lab">Your turn: pause and try it</div><div>' + fmt(b.q) + '</div>'), ans = H('div', 'ans', fmt(b.a)); ans.hidden = true;
      ck.appendChild(btn('Show the answer', 'small', function (e) { ans.hidden = false; e.target.remove(); }));
      ck.appendChild(ans); box.appendChild(ck); ps.push(hideable(ck));
    }
    return { el: box, parts: ps };
  }
  function drawScene() {
    var S = D.scenes[sc]; stageEl.innerHTML = ''; parts = []; part = 0; sent = 0;
    (S.show || []).forEach(function (b) { var B = block(b); stageEl.appendChild(B.el); parts = parts.concat(B.parts); });
    var pr = document.getElementById('dmProg'); pr.innerHTML = ''; D.scenes.forEach(function (x, i) { pr.appendChild(H('i', i < sc ? 'done' : i === sc ? 'now' : '')); });
  }
  function reveal(upTo) { while (part <= upTo && part < parts.length) { parts[part].show(); part++; } }

  /* ---------- playing: one sentence at a time ---------- */
  function stopVoice() {
    clearTimeout(timer); if (canSpeak) { try { speechSynthesis.cancel(); } catch (e) { } } utter = null;
    if (aud) { aud.onended = aud.onerror = null; try { aud.pause(); } catch (e) { } }
  }
  function say(s, done) {
    capEl.innerHTML = fmt(s.cap);
    var c = voiceOn && aud && clipFor(s);
    if (c) {
      var token = {}, fired = false; utter = token;
      var fin = function () { if (fired || utter !== token) return; fired = true; clearTimeout(timer); aud.onended = aud.onerror = null; done(); };
      var fallback = function () { if (fired || utter !== token) return; fired = true; clearTimeout(timer); aud.onended = aud.onerror = null; speak(s, done); };
      aud.onended = fin; aud.onerror = fallback;
      aud.src = c.src; setRate(aud);
      timer = setTimeout(fin, (c.dur ? c.dur * 1000 / rate : 15000) + 4000);   // a stalled clip never leaves the demo stuck
      try { var pr = aud.play(); if (pr && pr.catch) pr.catch(fallback); } catch (e) { fallback(); }
      return;
    }
    speak(s, done);
  }
  function speak(s, done) {
    var words = spoken(s.say).split(' ').length, ms = Math.max(1800, words * 390 / rate);
    if (voiceOn && canSpeak) {
      var u = new SpeechSynthesisUtterance(spoken(s.say)); u.rate = 0.95 * rate; u.lang = 'en-US';
      var v = pickVoice(); if (v) u.voice = v;
      var fired = false, fin = function () { if (fired || utter !== u) return; fired = true; clearTimeout(timer); done(); };
      u.onend = fin; u.onerror = fin; utter = u;
      timer = setTimeout(fin, ms * 2.2 + 2500);   // some browsers never fire onend: never get stuck
      try { speechSynthesis.speak(u); } catch (e) { fin(); }
    } else { timer = setTimeout(done, ms); }
  }
  var vcache = null;
  function pickVoice() {
    if (vcache !== null) return vcache;
    var vs = canSpeak ? speechSynthesis.getVoices() : [];
    var pref = ['Samantha', 'Google US English', 'Microsoft Aria', 'Microsoft Jenny', 'Karen', 'Daniel'];
    vcache = null; for (var i = 0; i < pref.length && !vcache; i++) vcache = vs.filter(function (v) { return v.name.indexOf(pref[i]) >= 0; })[0] || null;
    if (!vcache) vcache = vs.filter(function (v) { return /^en/.test(v.lang); })[0] || null;
    return vcache;
  }
  function step() {
    var S = D.scenes[sc], L = sentences(S);
    if (!playing) return;
    if (sent >= L.length) {
      reveal(parts.length - 1);
      if (S.pause) { playing = false; setPlay(); capEl.innerHTML = '⏸ <b>Paused for you.</b> Try it, then press <b>Next ▶</b> (or Play) to carry on.'; return; }
      if (sc < D.scenes.length - 1) { sc++; drawScene(); timer = setTimeout(step, 450); } else finish();
      return;
    }
    reveal(sent === L.length - 1 ? parts.length - 1 : sent);
    var s = L[sent++]; say(s, function () { timer = setTimeout(step, 250); });
    preload(sent < L.length ? L[sent] : D.scenes[sc + 1] && sentences(D.scenes[sc + 1])[0]);
  }
  function play() { if (playing) return; playing = true; setPlay(); if (sent === 0 && part === 0) drawScene(); step(); }
  function pause() { playing = false; stopVoice(); setPlay(); }
  function go(i) { stopVoice(); sc = Math.max(0, Math.min(D.scenes.length - 1, i)); drawScene(); if (playing) step(); else { reveal(parts.length - 1); var L = sentences(D.scenes[sc]); capEl.innerHTML = L.length ? fmt(L.map(function (x) { return x.cap; }).join(' ')) : ''; } }
  var playBtn;
  function setPlay() { if (playBtn) playBtn.innerHTML = playing ? '⏸ Pause' : '▶ Play'; }
  function finish() {
    playing = false; setPlay(); stopVoice();
    try { SFA.store.set('demo.' + D.id, { done: true, at: new Date().toISOString() }); } catch (e) { }
    try { if (window.SFA_PW) SFA_PW.mark('d', D.id); } catch (e) { }
    stageEl.innerHTML = ''; var e = H('div', 'dmend');
    e.appendChild(H('p', 'dmkick', 'Demo done · the big idea')); e.appendChild(H('p', 'dmbig', fmt(D.big)));
    var nx = H('div', 'dmnext');
    nx.appendChild(el('a', { 'class': 'btn primary', href: 'print/' + D.id + '.html', text: '📝 Next: notes and investigation' }));
    nx.appendChild(el('a', { 'class': 'btn', href: 'hw.html?g=' + D.id, text: '🎮 Homework game' }));
    nx.appendChild(el('a', { 'class': 'btn', href: 'pathway.html#' + D.id, text: '🧭 Back to the pathway' }));
    e.appendChild(nx); stageEl.appendChild(e);
    capEl.innerHTML = '✅ Watched. It\'s ticked on your pathway.';
    document.getElementById('dmProg').querySelectorAll('i').forEach(function (i) { i.className = 'done'; });
  }

  function boot() {
    app.innerHTML = '';
    document.title = 'Demo: ' + D.title + ' · Sandy Flats';
    var hd = H('div', 'dmhead'), l = H('div', '');
    l.appendChild(H('div', 'dmkick', 'Unit ' + D.unit + ' · Lesson ' + D.lesson + ' · Key learning demo'));
    l.appendChild(H('h1', 'dmtitle', esc(D.title)));
    hd.appendChild(l); hd.appendChild(H('div', 'dmprog', '')); hd.lastChild.id = 'dmProg';
    app.appendChild(hd);
    stageEl = H('div', 'dmstage'); app.appendChild(stageEl);
    capEl = H('div', 'dmcap', 'Press <b>▶ Play</b>. The demo talks you through it, with the words here. Turn your sound on.'); capEl.setAttribute('aria-live', 'polite'); app.appendChild(capEl);
    var ctl = H('div', 'dmctl');
    ctl.appendChild(btn('◀ Back', '', function () { go(sc - 1); }));
    playBtn = btn('▶ Play', 'primary', function () { playing ? pause() : (sent >= sentences(D.scenes[sc]).length && D.scenes[sc].pause ? (playing = true, setPlay(), sc < D.scenes.length - 1 ? (sc++, drawScene(), step()) : finish()) : play()); });
    ctl.appendChild(playBtn);
    ctl.appendChild(btn('Next ▶', '', function () { if (sc < D.scenes.length - 1) go(sc + 1); else finish(); }));
    ctl.appendChild(H('span', 'grow'));
    var vb = btn(voiceOn ? '🔊 Voice on' : '🔇 Captions only', 'small', function () { voiceOn = !voiceOn; try { SFA.store.set('demo.voice', voiceOn); } catch (e) { } vb.innerHTML = voiceOn ? '🔊 Voice on' : '🔇 Captions only';
      if (!voiceOn) { var endClip = aud && aud.onended; if (endClip) { try { aud.pause(); } catch (e) { } endClip(); } else stopVoice(); } });
    if (canSpeak || VO) ctl.appendChild(vb);
    var sp = el('select', { 'aria-label': 'Speed' }); [[0.85, 'Slower'], [1, 'Normal speed'], [1.2, 'Faster']].forEach(function (o) { var op = el('option', { value: o[0], text: o[1] }); if (+o[0] === rate) op.selected = true; sp.appendChild(op); });
    sp.onchange = function () { rate = +sp.value; try { SFA.store.set('demo.rate', rate); } catch (e) { } setRate(aud); };
    ctl.appendChild(sp);
    app.appendChild(ctl);
    drawScene();
    // the first scene's opening piece is on screen before Play, so the page isn't blank
    reveal(0);
    if (canSpeak) { try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = function () { vcache = null; }; } catch (e) { } }
  }
  /* the demo waits for its voice list (or for it to be missing) so the Voice button and first clip are right */
  var gotDemo = false, gotVO = false;
  function ready() { if (gotDemo && gotVO) boot(); }
  window.SFA_DEMO = function (d) { D = d; gotDemo = true; ready(); };
  window.SFA_DEMO_TEST = { spoken: spoken, vo: function () { return VO; }, go: function (i) { go(i); }, finish: function () { finish(); } };
  if (!/^u[34]-\d\d$/.test(key)) { app.innerHTML = '<div class="hwcard"><h2>Pick a demo from the pathway</h2><p><a href="pathway.html">Open the pathway</a></p></div>'; return; }
  var voDone = function () { if (!gotVO) { gotVO = true; ready(); } };
  if (aud && window.fetch) {
    fetch('audio/demos/' + key + '.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && j.lines) VO = j; }).catch(function () { }).then(voDone);
    setTimeout(voDone, 4000);   // a slow network never holds the demo back
  } else voDone();
  var s = document.createElement('script'); s.src = 'demos/' + key + '.js?v=20261129a';
  s.onerror = function () { app.innerHTML = '<div class="hwcard"><h2>This demo isn\'t here yet</h2><p><a href="pathway.html">Back to the pathway</a></p></div>'; };
  document.head.appendChild(s);
  window.addEventListener('beforeunload', stopVoice);
})();
