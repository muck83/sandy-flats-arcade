/* Sandy Flats Experiences · shared engine (used by director.html, stage.html, experience-guide.html and
   print/experience.html). It knows nothing about any one episode: it loads experiences/<id>.js (SFA_EXPERIENCE) and,
   if present, experiences/audio/<id>/manifest.js (SFA_XP_AUDIO), and gives every page the same helpers:
   flattening scenes into steps, merging stage state, drawing graphs and the letter grid, and checking the math.
   Line notation everywhere: [m, b] means y = m x + b. */
(function () {
  'use strict';
  var X = window.SFX = window.SFX || {};
  var base = (document.currentScript && document.currentScript.src || '').replace(/experiences\/engine\.js.*$/, '');
  X.base = base;
  X.V = '20261201a';

  /* ---------- loading ---------- */
  var pending = null;
  window.SFA_EXPERIENCE = function (d) { pending = d; };
  window.SFA_XP_AUDIO = function (m) { if (X.E) X.E.audio = m; else X._audio = m; };
  window.SFA_XP_INDEX = function (list) { X.index = list; };
  function script(src, ok) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ok; document.head.appendChild(s); }
  X.loadIndex = function (cb) { script(base + 'experiences/index.js?v=' + X.V, function () { cb(X.index || []); }); };
  X.load = function (id, cb) {
    if (!/^[a-z0-9-]+$/.test(id || '')) return cb(null);
    pending = null; X._audio = null;
    script(base + 'experiences/' + id + '.js?v=' + X.V, function () {
      var E = pending; if (!E) return cb(null);
      X.E = E; E.audio = X._audio || null;
      script(base + 'experiences/audio/' + id + '/manifest.js?v=' + X.V, function () { if (!E.audio && X._audio) E.audio = X._audio; cb(E); });
    });
  };
  X.param = function (k, d) { var m = location.search.match(new RegExp('[?&]' + k + '=([^&]+)')); return m ? decodeURIComponent(m[1]) : d; };

  /* ---------- text ---------- */
  X.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  X.strip = function (s) { return String(s || '').replace(/<[^>]+>/g, ''); };
  function num(v) { var a = Math.abs(v); return a === 0.5 ? '½' : a === 0.25 ? '¼' : a === 1.5 ? '1½' : String(a); }
  X.num = function (v) { return (v < 0 ? '−' : '') + num(v); };
  X.eq = function (L) {
    var m = L[0], b = L[1], s = 'y = ';
    if (m === 0) return s + X.num(b);
    s += (m < 0 ? '−' : '') + (Math.abs(m) === 1 ? '' : num(m)) + 'x';
    if (b) s += (b < 0 ? ' − ' : ' + ') + num(b);
    return s;
  };
  X.mmss = function (sec) { sec = Math.max(0, Math.ceil(sec)); return Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2); };

  /* ---------- scenes and steps ---------- */
  // every scene has at least one step; scene.lines play on its first step, step.lines on that step
  X.steps = function (S) { return S.steps && S.steps.length ? S.steps : [{ label: S.title }]; };
  X.flat = function (E) { var out = []; E.scenes.forEach(function (S, si) { X.steps(S).forEach(function (st, ki) { out.push({ si: si, ki: ki, scene: S, step: st }); }); }); return out; };
  X.cuesFor = function (E, si, ki) { var S = E.scenes[si], st = X.steps(S)[ki], c = []; if (ki === 0 && S.lines) c = c.concat(S.lines); if (st.lines) c = c.concat(st.lines); return c; };
  // audio file name of the k-th cue of a step: <scene>-NN (scene lines) or <scene>-sK-NN (step lines)
  X.cueName = function (E, si, ki, k) {
    var S = E.scenes[si], n = ki === 0 && S.lines ? S.lines.length : 0;
    return k < n ? S.id + '-' + ('0' + (k + 1)).slice(-2) : S.id + '-s' + (ki + 1) + '-' + ('0' + (k - n + 1)).slice(-2);
  };
  X.allCues = function (E) { var out = []; E.scenes.forEach(function (S, si) { X.steps(S).forEach(function (st, ki) { X.cuesFor(E, si, ki).forEach(function (c, k) { out.push({ name: X.cueName(E, si, ki, k), cue: c, scene: S, si: si, ki: ki }); }); }); }); return out; };
  function merge(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b || {}) o[k] = b[k]; return o; }
  // the stage state at step ki of scene si: scene.stage, then each earlier step's stage and cue patches, then this step's
  X.stageAt = function (E, si, ki, upto) {
    var S = E.scenes[si], st = merge({}, S.stage), steps = X.steps(S);
    for (var k = 0; k <= ki; k++) {
      st = merge(st, steps[k].stage);
      var cues = X.cuesFor(E, si, k), lim = k < ki ? cues.length : (upto == null ? 0 : upto);
      for (var c = 0; c < lim; c++) if (cues[c].stage) st = merge(st, cues[c].stage);
    }
    return st;
  };

  /* ---------- graphs ---------- */
  X.clip = function (L, S) {
    var m = L[0], b = L[1], lo = -S, hi = S;
    if (m !== 0) { var xa = (-S - b) / m, xb = (S - b) / m; lo = Math.max(-S, Math.min(xa, xb)); hi = Math.min(S, Math.max(xa, xb)); }
    else if (Math.abs(b) > S) return null;
    if (lo > hi) return null;
    return [lo, m * lo + b, hi, m * hi + b];
  };
  X.lattice = function (L, S) { var p = []; for (var x = -S; x <= S; x++) { var y = L[0] * x + L[1]; if (Math.abs(y - Math.round(y)) < 1e-9 && Math.abs(y) <= S) p.push([x, Math.round(y)]); } return p; };
  // o: { size, unit, pad, lines: [{ L, cls }], letters: {"x,y": ch}, lit: ["x,y"], mark: [x, y], ticks: bool, labels: bool, cls }
  X.plot = function (o) {
    var S = o.size || 6, u = o.unit || 30, pad = o.pad == null ? 14 : o.pad, W = 2 * S * u + 2 * pad, c = W / 2;
    var px = function (x) { return c + x * u; }, py = function (y) { return c - y * u; };
    var s = '<svg viewBox="0 0 ' + W + ' ' + W + '" class="xpplot ' + (o.cls || '') + '" role="img" aria-label="' + X.esc(o.label || 'graph') + '">';
    s += '<g class="g">';
    for (var i = -S; i <= S; i++) { if (!i) continue; s += '<line x1="' + px(i) + '" y1="' + py(-S) + '" x2="' + px(i) + '" y2="' + py(S) + '"/><line x1="' + px(-S) + '" y1="' + py(i) + '" x2="' + px(S) + '" y2="' + py(i) + '"/>'; }
    s += '</g><g class="ax"><line x1="' + px(-S) + '" y1="' + c + '" x2="' + px(S) + '" y2="' + c + '"/><line x1="' + c + '" y1="' + py(-S) + '" x2="' + c + '" y2="' + py(S) + '"/></g>';
    if (o.labels) { s += '<g class="lb">'; for (i = -S; i <= S; i += 2) if (i) s += '<text x="' + px(i) + '" y="' + (c + 13) + '">' + X.num(i) + '</text><text x="' + (c - 5) + '" y="' + (py(i) + 4) + '" class="r">' + X.num(i) + '</text>'; s += '</g>'; }
    if (o.edge) { s += '<g class="lb edge">'; for (i = -S; i <= S; i++) s += '<text x="' + px(i) + '" y="' + (py(-S) + pad * 0.8) + '">' + X.num(i) + '</text><text x="' + (px(-S) - pad * 0.45) + '" y="' + (py(i) + 4) + '" class="r">' + X.num(i) + '</text>'; s += '</g>'; }
    if (o.letters) {
      s += '<g class="lt">';
      for (var key in o.letters) { var xy = key.split(','), lit = o.lit && o.lit.indexOf(key) >= 0; s += '<text x="' + px(+xy[0]) + '" y="' + (py(+xy[1]) + u * 0.17) + '"' + (lit ? ' class="on" style="animation-delay:' + (o.lit.indexOf(key) * 0.28) + 's"' : '') + '>' + X.esc(o.letters[key]) + '</text>'; }
      s += '</g>';
    }
    (o.lines || []).forEach(function (l) {
      var seg = X.clip(l.L, S); if (!seg) return;
      var len = Math.hypot((seg[2] - seg[0]) * u, (seg[3] - seg[1]) * u);
      s += '<line class="ln ' + (l.cls || '') + '" x1="' + px(seg[0]) + '" y1="' + py(seg[1]) + '" x2="' + px(seg[2]) + '" y2="' + py(seg[3]) + '"' + (l.draw ? ' style="stroke-dasharray:' + len + ';stroke-dashoffset:' + len + '"' : '') + '/>';
    });
    if (o.mark) s += '<circle class="mk" cx="' + px(o.mark[0]) + '" cy="' + py(o.mark[1]) + '" r="' + (u * 0.28) + '"/>';
    return s + '</svg>';
  };

  /* ---------- the letter grid (the decision self-checks: the right line spells the message) ---------- */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  X.grid = function (G) {
    var S = G.size, r = rng(G.seed || 1), L = {}, x, y;
    for (y = S; y >= -S; y--) for (x = -S; x <= S; x++) L[x + ',' + y] = G.filler[Math.floor(r() * G.filler.length)];
    (G.plant || []).concat([G.answer]).forEach(function (p) { X.lattice(p.line, S).forEach(function (pt, i) { if (p.text[i]) L[pt[0] + ',' + pt[1]] = p.text[i]; }); });
    return L;
  };
  X.readLine = function (letters, L, S) { return X.lattice(L, S).map(function (p) { return letters[p[0] + ',' + p[1]]; }).join(''); };

  /* ---------- self-checks (shown in the guide's testing checklist) ---------- */
  X.verify = function (E) {
    var out = [], ok = function (pass, text) { out.push({ ok: !!pass, text: text }); };
    var steps = X.flat(E);
    ok(E.scenes.length && steps.length, E.scenes.length + ' scenes, ' + steps.length + ' teacher steps');
    var ids = {}; E.scenes.forEach(function (S) { ok(!ids[S.id], 'Scene id "' + S.id + '" is unique'); ids[S.id] = 1; });
    var cast = E.cast || {}, cues = X.allCues(E), bad = cues.filter(function (c) { return c.cue.who && !cast[c.cue.who]; });
    ok(!bad.length, 'Every spoken line has a character in the cast' + (bad.length ? ': ' + bad.map(function (c) { return c.name; }).join(', ') : ''));
    var A = E.audio, miss = A ? cues.filter(function (c) { return !(A.files || {})[c.name]; }) : cues;
    ok(A && !miss.length, A ? (cues.length - miss.length) + ' of ' + cues.length + ' cues have studio audio' : 'No studio audio yet (run tools/experience-audio.js); browser voices will be used');
    var beds = Object.keys(E.beds || {}), bm = beds.filter(function (b) { return !(A && (A.beds || {})[b]); });
    ok(!bm.length, (beds.length - bm.length) + ' of ' + beds.length + ' music and ambience beds made' + (bm.length ? ' (missing: ' + bm.join(', ') + ')' : ''));
    E.scenes.forEach(function (S) { if (S.bed && !(E.beds || {})[S.bed]) ok(false, 'Scene "' + S.id + '" uses an unknown bed "' + S.bed + '"'); });
    if (E.logbook) {
      var photos = {}; E.logbook.forEach(function (c) { photos[c.photo] = (photos[c.photo] || 0) + 1; });
      ok(Object.keys(photos).length === E.logbook.length, 'Logbook: every dial card has its own screen photo');
      var same = {}; E.logbook.forEach(function (c) { var k = c.line.join(','); same[k] = (same[k] || 0) + 1; });
      ok(Object.keys(same).length === E.logbook.length, 'Logbook: no two cards draw the same line (each match is unique)');
    }
    if (E.grid) {
      var G = E.grid, Lt = X.grid(G), S = G.size;
      [G.answer].concat(G.plant || []).forEach(function (p) { var got = X.readLine(Lt, p.line, S); ok(got === p.text, X.eq(p.line) + ' reads "' + got + '" (expected "' + p.text + '")'); });
      var hits = 0, word = G.answer.text;
      for (var m = -6; m <= 6; m += 0.5) for (var b = -S; b <= S; b++) { if ([G.answer].concat(G.plant || []).some(function (p) { return p.line[0] === m && p.line[1] === b; })) continue; if (X.readLine(Lt, [m, b], S).indexOf(word.slice(0, 4)) >= 0) hits++; }
      ok(!hits, 'No unplanned grid line (m from −6 to 6 in halves) contains "' + word.slice(0, 4) + '"' + (hits ? ': ' + hits + ' found' : ''));
    }
    if (E.id === 'ns-01') {
      // the episode's own story math
      var start = [0.5, -2], slid = [start[0], start[1] + 5], last = [slid[0] * 2, slid[1]];
      ok(last[0] === E.grid.answer.line[0] && last[1] === E.grid.answer.line[1], 'Final instruction: ' + X.eq(start) + ' → up 5 → ' + X.eq(slid) + ' → twice as steep → ' + X.eq(last));
      ok(X.eq(E.logbook[5].line) === X.eq(start), 'Logbook card 6 is the report\'s starting line, ' + X.eq(start));
    }
    return out;
  };
})();
