/* Sandy Flats lesson slideshows.
   lesson.html?l=N          student deck: answer polls and questions on your own device, follow the teacher when live
   lesson.html?l=N&teach    teacher console: live results, reveal, spotlight, timer, who hasn't answered
   lesson.html?l=N&screen   the class screen to share: driven by the console in the same browser
   Lessons are data files in lessons/LN.js (see lessons/README.md). Answers go to the Responses tab via the results script. */
(function () {
  'use strict';
  var SFA = window.SFA, el = SFA.el, esc = SFA.esc, CFG = window.SFA_CONFIG || {}, S = SFA.sync;
  var Q = new URLSearchParams(location.search);
  var MODE = Q.has('teach') ? 'teach' : Q.has('screen') ? 'screen' : 'student';
  // L99 is the standalone Lane Clash (clash.html): no slides to teach, the Unit 3 Check's questions, a PIN to join
  var N = parseInt(Q.get('l'), 10) === 99 ? 99 : Math.max(1, Math.min(38, parseInt(Q.get('l'), 10) || 1)), LID = 'L' + N;
  var TEACHER = 'Mr. Crowell';
  var LIVE_FRESH = 10 * 60 * 1000;   // a live session counts as running while the console has checked in within 10 minutes
  document.body.classList.add('lesson', 'm-' + MODE);

  var LES = null, cur = 0, slideEl = null, live = null, follow = true, saving = !!(S && S.on);
  var mine = SFA.store.get('les.' + LID, {}) || {};      // this student's answers: { q: { answer, correct, sent, run } }
  // "Start fresh": the teacher's run number (seconds) rides in live.counts.zrun as three 0-9999 parts, so the
  // results script needs no change. Answers from an earlier run are cleared on students' devices and hidden on the console.
  function encRun(t) { var x = Math.floor(t / 1000); return [Math.floor(x / 1e8), Math.floor(x / 1e4) % 1e4, x % 1e4]; }
  function decRun(a) { return Array.isArray(a) && a.length === 3 ? ((a[0] * 1e4 + a[1]) * 1e4 + a[2]) * 1000 : 0; }
  function liveRun() { return live && live.lesson === LID && live.counts ? decRun(live.counts.zrun) : 0; }
  function dropOldRun() {
    var run = liveRun(); if (!run) return false;
    var gone = Object.keys(mine).filter(function (q) { return (mine[q].run || 0) !== run; });
    // only a real answer typed on this device is worth a "started fresh" note; restored or empty entries go quietly
    var loud = gone.some(function (q) { return mine[q].answer && !mine[q].restored; });
    gone.forEach(function (q) { delete mine[q]; }); if (gone.length) saveLocal();
    return gone.length ? (loud ? 2 : 1) : 0;
  }
  var console_ = null;                                    // teacher console state
  var feed = null;                                        // console data shared with the class screen

  /* ---------------- helpers ---------------- */
  function fmt(s) { return esc(s).replace(/\*([^*]+)\*/g, '<b>$1</b>').replace(/_([^_]+)_/g, '<i>$1</i>'); }
  function H(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  // Browsers slow down timers in hidden tabs, to once a minute after five minutes, and the console is usually hidden
  // behind the class screen while you teach. A tiny background worker isn't slowed down, so the console's checks and the
  // Clash referee run on its beat instead. every(fn, ms): call fn about every ms milliseconds, hidden or not.
  var every = (function () {
    var subs = [];
    try {
      var w = new Worker(URL.createObjectURL(new Blob(['setInterval(function () { postMessage(0); }, 250);'], { type: 'text/javascript' })));
      w.onmessage = function () { var n = Date.now(); subs.forEach(function (s) { if (n - s.last >= s.ms) { s.last = n; try { s.fn(); } catch (e) { console.warn(e); } } }); };
      return function (fn, ms) { subs.push({ fn: fn, ms: ms, last: Date.now() }); };
    } catch (e) { return function (fn, ms) { setInterval(fn, ms); }; }
  })();
  function plain(s) { return String(s || '').replace(/[*_]/g, ''); }
  function interactive(s) { return !!s.id; }
  function questions() { return LES.slides.filter(interactive); }
  // lesson files are numbered L1-L17 in the order they were written; students see the film number (sfa-nav.js has the map)
  function shownNum(id) { var k = String(id || '').slice(1), m = window.SFA_LESSON_NUM || {}; return m[k] || k; }
  function letter(i) { return 'ABCDEFGH'.charAt(i); }
  function post(body) {
    return fetch(CFG.endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) })
      .then(function (r) { return r.text(); })
      .then(function (t) { var j; try { j = JSON.parse(t); } catch (e) { throw new Error('The results script didn\'t answer properly.'); } if (!j.ok) throw new Error(j.error || 'failed'); return j; });
  }
  // Students judge "still live" by when THEY last saw the teacher's state change, not by comparing clocks:
  // a student laptop with a wrong clock used to drop out of live mode (no lock, no follow).
  var liveSeen = { at: null, local: 0 };
  function noteLive(L) {
    if (!L) { liveSeen = { at: null, local: 0 }; return; }
    if (L.at === liveSeen.at) return;
    var age = Date.now() - L.at;
    liveSeen = { at: L.at, local: liveSeen.at === null ? (Math.abs(age) < LIVE_FRESH ? Date.now() - Math.max(0, age) : 0) : Date.now() };
  }
  // "End live lesson" leaves an end marker (counts.zend) rather than nothing, so a late or repeated update can't look live
  function ended(L) { return !!(L && L.counts && Array.isArray(L.counts.zend) && L.counts.zend[0] === 1); }
  function isLive() {
    if (!live || live.lesson !== LID || ended(live)) return false;
    return MODE === 'student' ? Date.now() - liveSeen.local < LIVE_FRESH : Date.now() - live.at < LIVE_FRESH;
  }
  // the lock also rides in counts.zlock, because older results scripts drop the lock field
  function liveLock(L) { return !!(L && (L.lock || (L.counts && Array.isArray(L.counts.zlock) && L.counts.zlock[0] === 1))); }
  function locked() { return MODE === 'student' && isLive() && liveLock(live); }
  function reveal(q) { return isLive() ? (live.reveal && live.reveal[q]) || 0 : 0; }
  // the class screen and console show the class's answers when the teacher shows them, or all along with "as they come in"
  function onScreen(q) { return MODE !== 'student' && (reveal(q) >= 1 || !!(live && live.auto && isLive())); }
  function first(n) { n = String(n || ''); return (n.indexOf(',') >= 0 ? n.split(',')[1] : n).trim().split(' ')[0] || n; }
  function nice(n) { n = String(n || ''); if (n.indexOf(',') < 0) return n; var p = n.split(','); return (p[1].trim().split(' ')[0] + ' ' + p[0].trim()).trim(); }
  function confetti() {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var cols = ['#FFC94A', '#5CE0B8', '#B48CFF', '#E8584C', '#3BFF8A'];
    for (var i = 0; i < 46; i++) {
      var b = H('i', 'conf-bit');
      b.style.left = (10 + Math.random() * 80) + 'vw'; b.style.background = cols[i % cols.length];
      b.style.setProperty('--dx', (Math.random() * 30 - 15) + 'vw'); b.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
      b.style.animationDelay = (Math.random() * .25) + 's';
      document.body.appendChild(b); setTimeout(function (b) { return function () { b.remove(); }; }(b), 2000);
    }
  }

  /* ---------------- rules: 2x+1, 3(x-2), x^2 ... ---------------- */
  function parseRule(src) {
    var s = String(src || '').toLowerCase().replace(/\s+/g, '').replace(/[−–—]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/')
      .replace(/^(y|f\(x\)|out(put)?|rule)(=|:)/, '').replace(/²/g, '^2').replace(/,/g, '.');
    if (!s || s.length > 60) return null;
    var toks = [], m, re = /\d+(?:\.\d+)?|\.\d+|[x+\-*/^()n]/g, last = 0;
    while ((m = re.exec(s))) { if (m.index !== last) return null; last = re.lastIndex; toks.push(m[0] === 'n' ? 'x' : m[0]); }
    if (last !== s.length) return null;
    var t = [];
    toks.forEach(function (k) {
      var p = t[t.length - 1];
      if (p != null && (/^[\d.]/.test(p) || p === 'x' || p === ')') && (k === 'x' || k === '(' || (/^[\d.]/.test(k) && p === ')'))) t.push('*');
      t.push(k);
    });
    var i = 0;
    function peek() { return t[i]; }
    function bin(a, b, o) { return function (x) { var u = a(x), v = b(x); return o === '+' ? u + v : o === '-' ? u - v : o === '*' ? u * v : u / v; }; }
    function expr() { var a = term(); while (peek() === '+' || peek() === '-') { var o = t[i++]; a = bin(a, term(), o); } return a; }
    function term() { var a = unary(); while (peek() === '*' || peek() === '/') { var o = t[i++]; a = bin(a, unary(), o); } return a; }
    function unary() { if (peek() === '-') { i++; var a = unary(); return function (x) { return -a(x); }; } if (peek() === '+') { i++; return unary(); } return pow(); }
    function pow() { var a = atom(); if (peek() === '^') { i++; var b = unary(); return function (x) { return Math.pow(a(x), b(x)); }; } return a; }
    function atom() {
      var k = t[i++];
      if (k == null) throw 0;
      if (k === 'x') return function (x) { return x; };
      if (k === '(') { var a = expr(); if (t[i++] !== ')') throw 0; return a; }
      if (/^[\d.]/.test(k)) { var v = parseFloat(k); return function () { return v; }; }
      throw 0;
    }
    try { var f = expr(); return i === t.length ? f : null; } catch (e) { return null; }
  }
  function sameRule(f, g) {
    var xs = [0, 1, 2, 3, 5, 10, -1, -4, 0.5];
    for (var k = 0; k < xs.length; k++) { var a = f(xs[k]), b = g(xs[k]); if (!isFinite(a) && !isFinite(b)) continue; if (!(Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a)))) return false; }
    return true;
  }
  function numOf(s) { var f = parseRule(String(s).replace(/x/gi, '')); if (!f) return NaN; var v = f(0); return isFinite(v) ? v : NaN; }
  function numTxt(v) { v = Math.round(v * 1000) / 1000; return String(v).replace('-', '−'); }

  /* ---------------- figures ---------------- */
  var SVGNS = 'http://www.w3.org/2000/svg';
  function S_(tag, attrs, parent) { var e = document.createElementNS(SVGNS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function niceStep(span) { var raw = span / 6, p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; }
  function figure(f) {
    var box = H('div', 'fig');
    if (f.kind === 'table') {
      var t = H('table', 'ftab'), tr = H('tr');
      (f.head || []).forEach(function (h) { tr.appendChild(H('th', '', fmt(h))); }); t.appendChild(tr);
      (f.rows || []).forEach(function (r, ri) {
        var hi = (f.hi || []).indexOf(ri) >= 0, row = H('tr', hi ? 'hi' : ''); r.forEach(function (c) { var td = H('td', String(c) === '?' ? 'qm' : '', esc(String(c).replace(/^-/, '−'))); td.style.animationDelay = (.15 + ri * .12) + 's'; row.appendChild(td); }); t.appendChild(row);
      });
      box.appendChild(t); return box;
    }
    var W = 420, Hh = 270, svg = S_('svg', { viewBox: '0 0 ' + W + ' ' + Hh, role: 'img' });
    var defs = S_('defs', {}, svg), mk = S_('marker', { id: 'ah', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs);
    S_('path', { d: 'M0,0 L10,5 L0,10 z', fill: '#5CE0B8' }, mk);
    if (f.kind === 'map') {
      var ins = [], outs = [];
      (f.pairs || []).forEach(function (p) { if (ins.indexOf(p[0]) < 0) ins.push(p[0]); if (outs.indexOf(p[1]) < 0) outs.push(p[1]); });
      var rows = Math.max(ins.length, outs.length, 1), gap = Math.min(52, 220 / rows);
      S_('ellipse', { 'class': 'oval', cx: 90, cy: 140, rx: 62, ry: Math.max(40, rows * gap / 2 + 26) }, svg);
      S_('ellipse', { 'class': 'oval', cx: 330, cy: 140, rx: 62, ry: Math.max(40, rows * gap / 2 + 26) }, svg);
      var ty = S_('text', { x: 90, y: 20, 'text-anchor': 'middle', style: 'font-size:18px;font-weight:700' }, svg); ty.textContent = 'input';
      var to = S_('text', { x: 330, y: 20, 'text-anchor': 'middle', style: 'font-size:18px;font-weight:700' }, svg); to.textContent = 'output';
      function yAt(i, n) { return 140 + (i - (n - 1) / 2) * gap; }
      ins.forEach(function (v, i) { var t = S_('text', { 'class': 'mv', x: 90, y: yAt(i, ins.length) }, svg); t.textContent = String(v).replace(/^-/, '−'); });
      outs.forEach(function (v, i) { var t = S_('text', { 'class': 'mv', x: 330, y: yAt(i, outs.length) }, svg); t.textContent = String(v).replace(/^-/, '−'); });
      (f.pairs || []).forEach(function (p, k) {
        var y1 = yAt(ins.indexOf(p[0]), ins.length), y2 = yAt(outs.indexOf(p[1]), outs.length), len = Math.hypot(220, y2 - y1) + 10;
        var a = S_('path', { 'class': 'arr', d: 'M120,' + y1 + ' L300,' + y2 }, svg); a.style.setProperty('--len', len); a.style.animationDelay = (.3 + k * .25) + 's';
      });
      box.appendChild(svg); return box;
    }
    // graph
    var x0 = f.x[0], x1 = f.x[1], y0 = f.y[0], y1 = f.y[1], L = 46, R = W - 14, T = 14, B = Hh - 38;
    function X(v) { return L + (v - x0) / (x1 - x0) * (R - L); }
    function Y(v) { return B - (v - y0) / (y1 - y0) * (B - T); }
    var sx = niceStep(x1 - x0), sy = niceStep(y1 - y0), v;
    for (v = Math.ceil(x0 / sx) * sx; v <= x1 + 1e-9; v += sx) { S_('line', { 'class': 'gr', x1: X(v), x2: X(v), y1: T, y2: B }, svg); var tx = S_('text', { x: X(v), y: B + 16, 'text-anchor': 'middle' }, svg); tx.textContent = numTxt(v); }
    for (v = Math.ceil(y0 / sy) * sy; v <= y1 + 1e-9; v += sy) { S_('line', { 'class': 'gr', x1: L, x2: R, y1: Y(v), y2: Y(v) }, svg); var tyy = S_('text', { x: L - 6, y: Y(v) + 4, 'text-anchor': 'end' }, svg); tyy.textContent = numTxt(v); }
    S_('line', { 'class': 'ax', x1: X(Math.max(x0, Math.min(0, x1))), x2: X(Math.max(x0, Math.min(0, x1))), y1: T, y2: B }, svg);
    S_('line', { 'class': 'ax', x1: L, x2: R, y1: Y(Math.max(y0, Math.min(0, y1))), y2: Y(Math.max(y0, Math.min(0, y1))) }, svg);
    if (f.xl) { var xl = S_('text', { x: (L + R) / 2, y: Hh - 4, 'text-anchor': 'middle' }, svg); xl.textContent = f.xl; }
    if (f.yl) { var yl = S_('text', { x: 12, y: (T + B) / 2, 'text-anchor': 'middle', transform: 'rotate(-90 12 ' + (T + B) / 2 + ')' }, svg); yl.textContent = f.yl; }
    (f.lines || []).forEach(function (ln, li) {
      var pts = ln.pts || [], c = li ? ' c' + li : '';
      if (!ln.only && pts.length > 1) {
        var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join(' '), len = 0;
        for (var i = 1; i < pts.length; i++) len += Math.hypot(X(pts[i][0]) - X(pts[i - 1][0]), Y(pts[i][1]) - Y(pts[i - 1][1]));
        var p = S_('path', { 'class': 'ln' + c, d: d }, svg); p.style.setProperty('--len', Math.ceil(len) + 2); p.style.animationDelay = (.3 + li * .5) + 's';
      }
      if (ln.dots || ln.only) pts.forEach(function (q, i) { var dt = S_('circle', { 'class': 'pt' + c, cx: X(q[0]), cy: Y(q[1]), r: 5.5 }, svg); dt.style.animationDelay = (.4 + li * .5 + i * .12) + 's'; });
      if (ln.dash && p) p.classList.add('dash');
    });
    // worked examples: shaded half-planes, rise and run arrows, and point labels, drawn in after the line
    (f.shade || []).forEach(function (sh) {
      var a = sh.pts[0], b = sh.pts[1], m = (b[1] - a[1]) / (b[0] - a[0]), yl = a[1] + m * (x0 - a[0]), yr = a[1] + m * (x1 - a[0]), far = sh.above ? y1 : y0;
      var pg = S_('polygon', { 'class': 'shd', points: [[x0, yl], [x1, yr], [x1, far], [x0, far]].map(function (q) { return X(q[0]).toFixed(1) + ',' + Y(Math.max(y0, Math.min(y1, q[1]))).toFixed(1); }).join(' ') }, svg);
      svg.insertBefore(pg, svg.querySelector('.ln') || null);
    });
    (f.arrows || []).forEach(function (a, k) {
      var ax = X(a[0]), ay = Y(a[1]), bx = X(a[2]), by = Y(a[3]), flat = a[1] === a[3];
      var ar = S_('path', { 'class': 'arr', d: 'M' + ax.toFixed(1) + ',' + ay.toFixed(1) + ' L' + bx.toFixed(1) + ',' + by.toFixed(1) }, svg);
      ar.style.setProperty('--len', Math.ceil(Math.hypot(bx - ax, by - ay)) + 2); ar.style.animationDelay = (.9 + k * .6) + 's';
      if (a[4]) { var tl = S_('text', { 'class': 'albl', x: flat ? (ax + bx) / 2 : ax + 8, y: flat ? ay + (a[5] ? -8 : 18) : (ay + by) / 2 + 5, 'text-anchor': flat ? 'middle' : 'start' }, svg); tl.textContent = a[4]; tl.style.animationDelay = (1.3 + k * .6) + 's'; }
    });
    (f.labels || []).forEach(function (a, k) { var tl = S_('text', { 'class': 'plbl', x: X(a[0]) + (a[3] === 'l' ? -9 : 9), y: Y(a[1]) - 9, 'text-anchor': a[3] === 'l' ? 'end' : 'start' }, svg); tl.textContent = a[2]; tl.style.animationDelay = (.7 + k * .15) + 's'; });
    box.appendChild(svg); return box;
  }

  /* ---------------- the machine picture ---------------- */
  function machineArt(label) {
    var box = H('div', 'mach idle');
    box.innerHTML = '<svg viewBox="0 0 320 220" aria-hidden="true">' +
      '<g class="body"><path d="M70 20 L130 20 L118 58 L82 58 Z" fill="#8E5BD6" stroke="#1B1A22" stroke-width="3"/>' +
      '<rect x="40" y="56" width="220" height="120" rx="18" fill="#E8584C" stroke="#1B1A22" stroke-width="3"/>' +
      '<rect x="62" y="74" width="120" height="44" rx="8" fill="#1B1A22"/><text x="122" y="104" text-anchor="middle" font-family="Trebuchet MS, Verdana, sans-serif" font-weight="700" font-size="24" fill="#FFC94A" class="mlabel"></text>' +
      '<rect x="250" y="120" width="56" height="26" rx="6" fill="#5CE0B8" stroke="#1B1A22" stroke-width="3"/>' +
      '<circle cx="80" cy="186" r="14" fill="#1B1A22"/><circle cx="220" cy="186" r="14" fill="#1B1A22"/></g>' +
      '<g class="gear" ><circle cx="212" cy="96" r="22" fill="#FFC94A" stroke="#1B1A22" stroke-width="3" stroke-dasharray="8 6"/><circle cx="212" cy="96" r="7" fill="#1B1A22"/></g>' +
      '<g class="gear g2"><circle cx="232" cy="140" r="14" fill="#F7F3E3" stroke="#1B1A22" stroke-width="3" stroke-dasharray="6 5"/><circle cx="232" cy="140" r="4" fill="#1B1A22"/></g>' +
      '<g><circle cx="80" cy="150" r="7" fill="#FFC94A"/><circle cx="102" cy="150" r="7" fill="#3BFF8A"/><circle cx="124" cy="150" r="7" fill="#B48CFF"/></g>' +
      '</svg>';
    box.querySelector('.mlabel').textContent = label || '?';
    return box;
  }
  function art(a) {
    if (a === 'machine') return machineArt('f(x)');
    var e = { film: '🎬', game: '🕹️' }[a] || a || '🎡';
    return H('div', 'bigicon', esc(e));
  }

  /* ---------------- answers (student) ---------------- */
  var queue = [], flushing = false, sendSeq = 0, backendOld = false, sendErr = '';
  function saveLocal() { SFA.store.set('les.' + LID, mine); }
  // guided notes in worked examples: what this student typed in each blank, by slide
  var notes = SFA.store.get('les.notes.' + LID, {}) || {};
  function saveNotes() { SFA.store.set('les.notes.' + LID, notes); }
  function normAns(v) { return String(v).toLowerCase().replace(/[−–]/g, '-').replace(/[\s()$%]/g, '').replace(/^\+/, ''); }
  function blankNum(v) { var m = /^(-?\d*\.?\d+)(?:\/(-?\d*\.?\d+))?$/.exec(v); if (!m) return null; var b = m[2] != null ? +m[2] : 1; return b ? +m[1] / b : null; }
  // right if it matches any accepted answer (a|b), as text or as the same number (1/2 = 0.5, +6 = 6)
  function blankOk(v, ans) {
    var a = normAns(v), na = blankNum(a); if (!a) return false;
    return String(ans).split('|').some(function (x) { var b = normAns(x), nb = blankNum(b); return a === b || (na != null && nb != null && Math.abs(na - nb) < 1e-9); });
  }
  // the phone pattern: on a question, the longest stretch with nothing typed, clicked, scrolled or moved, counted from
  // the student's first touch of the slide (so listening to the teacher doesn't count), then a right answer within 8 s
  var still = { slide: -1, act: 0, touched: false, max: 0, end: 0 };
  function stillNote() {
    if (MODE !== 'student' || document.visibilityState !== 'visible') return;
    var nw = Date.now();
    if (still.slide !== cur) { still = { slide: cur, act: nw, touched: true, max: 0, end: 0 }; return; }
    var gap = nw - still.act; if (gap > still.max) { still.max = gap; still.end = nw; } still.act = nw;
  }
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (ev) { document.addEventListener(ev, stillNote, { passive: true, capture: true }); });
  function record(s, answer, correct) {
    if (correct === true && still.slide === cur && !String(s.id).match(/x[1-3]$/)) { stillNote(); if (still.max >= 15000 && Date.now() - still.end < 8000) watchBump(6, 1); }
    var was_ = mine[s.id];
    mine[s.id] = { answer: String(answer), correct: correct, sent: false, kind: s.k, run: liveRun() };
    if (window.SFA_TOGETHER) try { SFA_TOGETHER.onAnswer(s, correct, was_); } catch (e) { }
    saveLocal(); flush(); refreshDots(); if (!/^z/.test(s.id)) heroLes(); clearTimeout(watchT); watchT = setTimeout(watchSend, 15000 + Math.random() * 10000);
    setTimeout(function () { if (slideEl && slideEl.scrollHeight > slideEl.clientHeight + 4) slideEl.scrollTo({ top: slideEl.scrollHeight, behavior: 'smooth' }); }, 120);
  }
  function flush() {
    if (flushing || MODE !== 'student' || !saving || !S.me) { upd(); return; }
    var todo = Object.keys(mine).filter(function (q) { return !mine[q].sent; });
    if (!todo.length) { upd(); return; }
    flushing = true; upd();
    var q = todo[0], a = mine[q], tries = 0;
    (function go() {
      var done = false, my = ++sendSeq;
      // a request the Sheet never answers would hold every later answer back: after 25 s, try again
      var hang = setTimeout(function () { if (done || my !== sendSeq) return; done = true; tries++; sendErr = 'busy'; upd(); go(); }, 25000);
      S.call('answer', { lesson: LID, q: q, kind: a.kind || 'open', answer: a.answer, correct: a.correct === true ? true : a.correct === false ? false : null }).then(function () {
        clearTimeout(hang); if (mine[q] === a) { a.sent = true; saveLocal(); }   // a late reply still counts: the row is in the Sheet
        if (my !== sendSeq) return; done = true;
        sendErr = ''; flushing = false; flush();
      }, function (e) {
        clearTimeout(hang); if (done || my !== sendSeq) return; done = true;
        tries++; sendErr = e.message || 'failed';
        if (/busy/.test(e.message)) return setTimeout(go, Math.min(12000, 1500 + Math.random() * 2500 * tries));   // the Sheet is busy with the class's answers: keep going, never give up
        if (/unknown op/.test(e.message)) backendOld = true;
        if (/sign in/.test(e.message) && S.refresh && CFG.auth !== 'code' && tries < 2) return S.refresh().then(function (err) { if (!err) go(); else { flushing = false; upd(); } });
        flushing = false; upd();
        if (!/unknown op|sign in/.test(e.message)) setTimeout(flush, 15000);
      });
    })();
  }
  function stateLine(q) {
    var a = mine[q], d = H('p', 'state');
    if (!a) return d;
    if (!saving) { d.textContent = 'Answer saved on this computer.'; return d; }
    if (a.sent) { d.className = 'state ok'; d.textContent = '✓ Sent to ' + TEACHER; return d; }
    if (backendOld) { d.textContent = 'Saved here. Answers can\'t reach ' + TEACHER + ' yet.'; return d; }
    if (sendErr && /roster/.test(sendErr)) { d.className = 'state bad'; d.textContent = 'Not sent: your school account isn\'t on ' + TEACHER + '\'s class list. Tell ' + TEACHER + '.'; return d; }
    if (sendErr && /school account/.test(sendErr)) { d.className = 'state bad'; d.textContent = 'Not sent: sign in with your school (aisr.org) account.'; return d; }
    if (sendErr && !/busy|sign in/.test(sendErr)) { d.className = 'state bad'; d.textContent = 'Not sent yet (' + sendErr + '). Trying again…'; return d; }
    if (!S.me || (S.credExpired && S.credExpired())) {
      d.className = 'state bad';
      d.textContent = !S.me ? 'Saved here only. Sign in so it reaches ' + TEACHER + ':' : 'Your sign-in timed out, so this hasn\'t reached ' + TEACHER + '. Sign in again:';
      if (S.button) { var gb = H('div', 'gbtn'); gb.style.cssText = 'margin-top:6px'; d.appendChild(gb); S.button(gb); }
      else { var ln = H('a', '', 'Sign in'); ln.href = '#'; ln.setAttribute('data-signin', ''); d.appendChild(document.createTextNode(' ')); d.appendChild(ln); }
      return d;
    }
    d.textContent = sendErr && /busy/.test(sendErr) ? 'Sending… (lots of answers arriving at once, keep going: it will get there)' : 'Sending…'; return d;
  }
  function loadMine() {
    if (MODE !== 'student' || !saving || !S.me) return;
    S.call('myAnswers', { lesson: LID }).then(function (j) {
      Object.keys(j.answers || {}).forEach(function (q) { if (q === 'zflag' || q === 'zhelpx1') return; if (!mine[q]) mine[q] = { answer: j.answers[q].answer, correct: j.answers[q].correct === 'yes' ? true : j.answers[q].correct === 'no' ? false : null, sent: true, restored: true }; });
      saveLocal(); render(cur, 0, true); flush();
    }, function (e) { if (/unknown op/.test(e.message)) { backendOld = true; upd(); } else flush(); });
  }

  /* ---------------- focus watch (student) ----------------
     For each question, while its slide is open: times the student left the page (another tab, window or app) before
     answering and for how long, text pasted into an answer box, the question copied, and screenshot keys.
     One summary row per student (q 'zflag') goes to the Responses tab; the console shows it. Browsers can't see a
     photo taken with a phone or most screenshot tools, so these are hints for the teacher, not proof. */
  var watch = { run: 0, q: {} }, away = null, watchSent = '', watchT = null, watchTold = false;
  function watchFor(s) {
    if (MODE !== 'student' || !s || !s.id) return null;
    var run = liveRun(); if ((watch.run || 0) !== run) { watch = { run: run, q: {} }; watchSent = ''; }
    var w = watch.q[s.id] || (watch.q[s.id] = [0, 0, 0, 0, 0, 0, 0]);   // [left, seconds away, pastes, characters pasted, copies, screenshot keys, right after a long still pause]
    if (w.length < 7) w.push(0); return w;
  }
  function watchEnc() {
    var parts = [];
    Object.keys(watch.q).forEach(function (q) { var w = watch.q[q]; if (w.some(function (x) { return x > 0; })) parts.push(q + ':' + w.join(',')); });
    return parts.length ? 'v1;' + parts.join(';') : '';
  }
  function watchBump(i, by) {
    var w = watchFor(LES && LES.slides[cur]); if (!w) return;
    w[i] += by; SFA.store.set('les.watch.' + LID, watch);
    clearTimeout(watchT); watchT = setTimeout(watchSend, 3000);
  }
  var watchLast = 0;
  function watchSend() {
    if (!saving || !S.me) return;
    var v = watchEnc(); if (!v || v === watchSent || v.length > 590) return;
    // answers come first: the flag summary waits until this student's answers are in, and goes at most every 20 s
    var wait = flushing || Object.keys(mine).some(function (k) { return !mine[k].sent; }) ? 8000 : Math.max(0, watchLast + 20000 - Date.now());
    if (wait) { clearTimeout(watchT); watchT = setTimeout(watchSend, wait + Math.random() * 3000); return; }
    watchLast = Date.now();
    S.call('answer', { lesson: LID, q: 'zflag', kind: 'open', answer: v, correct: null }).then(function () { watchSent = v; }, function () { clearTimeout(watchT); watchT = setTimeout(watchSend, 20000); });
  }
  /* 🪜 Help use (student): sfa-scaffold.js keeps which "Help me start" steps a student opened in the store
     ('les.help.<lesson>'). One summary row per student (q 'zhelpx1', left out of reports like the other …x1 rows) goes to
     the Responses tab when it changes, at most every 20 s, after the student's answers; the console shows it.
     "hp1;<words looked up>;<question>:<steps opened>:<steps there are>[f];…"  (f: took the sentence starter) */
  var helpSent = '', helpLast = 0, helpT = null;
  function helpEnc() {
    var h = SFA.store.get('les.help.' + LID, null); if (!h || typeof h !== 'object') return '';
    var run = liveRun(), parts = [], w = 0;
    Object.keys(h._words || {}).forEach(function (k) { w += +h._words[k] || 0; });
    Object.keys(h).forEach(function (q) {
      var o = h[q]; if (q === '_words' || !o || !(o.n > 0) || !/^[a-z0-9]{1,16}$/.test(q)) return;
      if (run && o.at && o.at + (srvSkewV || 0) < run - 600000) return;   // from an earlier run of this lesson
      parts.push(q + ':' + Math.min(9, Math.round(o.n)) + ':' + Math.min(9, Math.round(o.of) || 0) + (o.frame ? 'f' : ''));
    });
    if (!parts.length) return '';
    var v = 'hp1;' + Math.min(999, w); parts.forEach(function (p) { if (v.length + p.length < 590) v += ';' + p; });
    return v;
  }
  function helpSend() {
    if (MODE !== 'student' || !saving || !S.me || backendOld) return;
    var v = helpEnc(); if (!v || v === helpSent) return;
    var wait = flushing || Object.keys(mine).some(function (k) { return !mine[k].sent; }) ? 8000 : Math.max(0, helpLast + 20000 - Date.now());
    clearTimeout(helpT);
    if (wait) { helpT = setTimeout(helpSend, wait + Math.random() * 3000); return; }
    helpLast = Date.now();
    S.call('answer', { lesson: LID, q: 'zhelpx1', kind: 'open', answer: v, correct: null }).then(function () { helpSent = v; }, function () { });
  }
  if (MODE === 'student') setInterval(helpSend, 6000);
  // the console's side: "hp1;…" → { q: { n, of, frame } } with the words count in _w
  function decHelp(v) {
    var out = {}, parts = String(v || '').split(';'); if (parts[0] !== 'hp1') return out;
    out._w = +parts[1] || 0;
    parts.slice(2).forEach(function (part) { var m = /^([a-z0-9]{1,16}):(\d):(\d)(f?)$/.exec(part); if (m && +m[2] > 0) out[m[1]] = { n: +m[2], of: +m[3], frame: !!m[4] }; });
    return out;
  }
  function helpTxt(h) { return h ? 'Used 🪜 Help me start: ' + (h.of ? h.n + ' of ' + h.of + ' steps' : h.n + ' step' + (h.n > 1 ? 's' : '')) + (h.frame ? ', took the sentence starter' : '') : ''; }
  function watchInit() {
    var w0 = SFA.store.get('les.watch.' + LID, null); if (w0 && w0.q) watch = w0;
    function onSlide() { var s = LES.slides[cur]; return s && s.id && slideEl ? s : null; }
    function leave() {
      var s = onSlide(); if (away || !s || mine[s.id] || document.body.classList.contains('clashing')) return;   // only before the question is answered: after that, watching the Meet is fine
      if (document.activeElement && document.activeElement.tagName === 'IFRAME') return;
      away = { at: Date.now(), slide: cur };
    }
    function back() {
      if (!away) return;
      var secs = Math.round((Date.now() - away.at) / 1000), was = away.slide; away = null;
      if (secs < 3 || was !== cur) return;
      var w = watchFor(LES.slides[cur]); if (!w) return;
      w[0]++; w[1] += secs; SFA.store.set('les.watch.' + LID, watch); watchSend();
      if (secs >= 8) SFA.toast('Welcome back. ' + TEACHER + ' can see when you leave the lesson during a question.', 4000);
    }
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') leave(); else back(); });
    window.addEventListener('blur', leave); window.addEventListener('focus', back);
    document.addEventListener('paste', function (e) {
      var t = e.target; if (!slideEl || !t || !slideEl.contains(t) || !/^(INPUT|TEXTAREA)$/.test(t.tagName)) return;
      var txt = ''; try { txt = (e.clipboardData || window.clipboardData).getData('text') || ''; } catch (x) { }
      watchBump(2, 1); watchBump(3, txt.trim().length);
    }, true);
    function copied() { var sel = String(window.getSelection ? window.getSelection() : ''); if (slideEl && sel.trim().length > 8 && window.getSelection().anchorNode && slideEl.contains(window.getSelection().anchorNode) && !/^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName)) watchBump(4, 1); }
    document.addEventListener('copy', copied, true); document.addEventListener('cut', copied, true);
    document.addEventListener('keyup', function (e) { if (e.key === 'PrintScreen') watchBump(5, 1); }, true);
    document.addEventListener('keydown', function (e) { if (e.metaKey && e.shiftKey && /^(3|4|5|s|S)$/.test(e.key)) watchBump(5, 1); }, true);
    window.addEventListener('pagehide', function () { leave(); SFA.store.set('les.watch.' + LID, watch); });
  }
  // tell students once, on their first question, so it's fair (and it puts most of them off)
  function watchTell() {
    if (watchTold || MODE !== 'student' || !saving || !S.me) return;
    var s = LES.slides[cur]; if (!s || !s.id || s.warm) return;
    var k = 'les.watch.told'; if (SFA.store.get(k, 0)) { watchTold = true; return; }
    watchTold = true; SFA.store.set(k, 1);
    SFA.toast('Answer in your own words. If you leave this page or paste during a question, ' + TEACHER + ' sees it.', 6000);
  }

  /* ---------------- slides ---------------- */
  // ctx: 'student' answers; 'screen' and 'teach' show the class's answers and never take input
  function build(s, i) {
    var d = H('div', 'slide k-' + s.k), show = MODE !== 'student';
    d._upd = function () { };
    var K = KINDS[s.k] || KINDS.text;
    K(s, d, show);
    return d;
  }
  function head(s, d) {
    var w = H('div', 'st'); d.appendChild(w);
    return w;
  }
  function qline(s, wrap) {
    if (s.warm) wrap.appendChild(H('p', 'kick', 'Warm-up · no wrong answers'));
    wrap.appendChild(H('p', 'q', fmt(s.q)));
    if (s.warm && MODE === 'student') wrap.appendChild(H('p', 'sub', 'Tap one so ' + TEACHER + ' can see you\'re connected.'));
  }
  function withFig(s, d, left) {
    if (!s.fig) { d.appendChild(left); return; }
    var c = H('div', 'cols grow'); c.appendChild(left); var r = H('div', 'st'); r.appendChild(figure(s.fig)); c.appendChild(r); d.appendChild(c);
  }
  function tallyFor(q) {
    var t = H('p', 'tally'); t.appendChild(H('span', 'dot'));
    var n = feed && feed.per && feed.per[q] ? feed.per[q].n : 0, of = feed ? feed.total : 0;
    t.appendChild(document.createTextNode(feed ? n + (of ? ' of ' + of : '') + ' answered' : 'Answer on your own device'));
    return t;
  }
  function spotFor(q) {
    if (!(live && live.spot && live.spot.q === q && (MODE !== 'student' || isLive()))) return null;
    return H('div', 'spot', '<small>From the class</small>' + esc(live.spot.text));
  }

  // typed answers, newest first, no names: the class reads each other's thinking
  function answerWall(s) {
    var p = feed && feed.per[s.id], w = H('div', 'wall');
    var list = p ? p.list.filter(function (a) { return String(a.answer).trim(); }).sort(function (a, b) { return a.time < b.time ? 1 : -1; }) : [];
    if (!list.length) { w.appendChild(H('p', 'state', 'Answers appear here as they arrive.')); return w; }
    list.slice(0, 24).forEach(function (a) { w.appendChild(H('div', 'card', esc(String(a.answer).slice(0, 220)))); });
    if (list.length > 24) w.appendChild(H('p', 'state', '+' + (list.length - 24) + ' more on the console'));
    return w;
  }
  // number and machine answers grouped by value, most common first; ticks only once the answer is revealed
  function answerGroups(s) {
    var p = feed && feed.per[s.id], g = {}, order = [], w = H('div', 'groups');
    (p ? p.list : []).forEach(function (a) {
      var k = String(a.answer).trim().replace(/\s+/g, ' ').slice(0, 40); if (!k) return;
      if (!g[k]) { g[k] = { n: 0, ok: a.correct === 'yes' }; order.push(k); } g[k].n++;
    });
    if (!order.length) { w.appendChild(H('p', 'state', 'Answers appear here as they arrive.')); return w; }
    var showRight = reveal(s.id) >= 2 || (MODE === 'teach' && console_ && console_.peek);
    order.sort(function (a, b) { return g[b].n - g[a].n; }).slice(0, 12).forEach(function (k) {
      w.appendChild(H('span', 'grp' + (showRight && g[k].ok ? ' ok' : ''), esc(k.replace(/-/g, '−')) + ' <b>×' + g[k].n + '</b>'));
    });
    return w;
  }

  var KINDS = {
    title: function (s, d) {
      var w = head(s, d);
      if (s.art) w.appendChild(H('div', 'art')).appendChild(art(s.art));
      if (s.kicker) w.appendChild(H('p', 'kick', fmt(s.kicker)));
      w.appendChild(H('h1', '', fmt(s.title || LES.title)));
      var sub = MODE === 'student' && s.mine ? s.mine : s.sub;   // mine: what a student's own device says instead
      if (sub) w.appendChild(H('p', 'sub', fmt(sub)));
      // steps: big numbered how-to-join steps for the class screen and the console (the standalone Clash)
      if (s.steps && MODE !== 'student') { var ol = H('ol', 'joinsteps'); s.steps.forEach(function (t) { ol.appendChild(H('li', '', '<span>' + fmt(t) + '</span>')); }); w.appendChild(ol); }
      if (LES.slides[0] === s) lobbyPanel(d);
    },
    signin: function (s, d, show) {
      var w = head(s, d); w.appendChild(H('h2', '', fmt(s.title || 'Before we start')));
      var c = H('div', 'cols top grow'), l = H('div', 'st'), r = H('div', 'st');
      l.appendChild(H('p', 'kick', 'Today you will'));
      var ol = H('ol', 'pts'); (s.points || []).forEach(function (p) { ol.appendChild(H('li', '', fmt(p))); }); l.appendChild(ol);
      c.appendChild(l); c.appendChild(r); d.appendChild(c);
      function draw() {
        r.innerHTML = '';
        if (show) { r.appendChild(H('p', 'q', 'Sign in on your own device')); r.appendChild(H('p', 'sub', 'Go to <b>' + esc(location.host + location.pathname.replace(/[^\/]*$/, '') + 'lessons.html') + '</b> and open <b>Lesson ' + esc(LES.n) + ': ' + esc(LES.title) + '</b>.')); r.appendChild(H('p', 'sub', (CFG.auth === 'code' ? 'Type the <b>student code</b> from your school email.' : 'Press <b>Sign in with Google</b> and pick your school account.'))); return; }
        if (!saving) { r.appendChild(H('p', 'sub', 'Answer saving is off for this copy, so just follow along.')); return; }
        if (S.me) { r.appendChild(H('p', 'okline', '✓ You\'re in, ' + esc(first(S.me.name)) + '.')); r.appendChild(H('p', 'sub', 'Your answers go to ' + TEACHER + '. Press <b>Next</b> when you\'re ready.')); return; }
        r.appendChild(H('p', 'q', 'Sign in so your answers count'));
        var hold = document.getElementById('sfaAccount'); if (hold) r.appendChild(hold);
        if (CFG.auth !== 'code') { var alt = H('p', 'state', 'No button? Sign in on the <a href="index.html#signin" target="_blank" rel="noopener">Arcade front page</a>, then come back to this tab.'); r.appendChild(alt); }
      }
      d._upd = function () { if (!r.contains(document.getElementById('sfaAccount')) || S.me) draw(); };
      draw();
    },
    // a worked example: the problem first, then one step per press of Next (the console drives the class screen and,
    // with the updated script, every student's screen). A step can swap in a new picture: lines draw, arrows grow.
    ex: function (s, d) {
      var w = head(s, d), steps = s.steps || [], idx = LES.slides.indexOf(s), shown = 0, figAt = null;
      w.appendChild(H('p', 'kick', fmt(s.kick || 'Worked example')));
      w.appendChild(H('h2', '', fmt(s.title)));
      if (s.q) w.appendChild(H('p', 'exq', fmt(s.q)));
      var left = H('div', 'st'), ol = H('ol', 'pts exs'), tip = H('p', 'exhint'); left.appendChild(ol); left.appendChild(tip);
      var hasFig = !!s.fig || steps.some(function (x) { return x && x.fig; }), figBox = null;
      if (hasFig) { var c = H('div', 'cols grow'); c.appendChild(left); figBox = H('div', 'st exfig'); c.appendChild(figBox); d.appendChild(c); } else d.appendChild(left);
      // guided notes: the next step shows with its blanks ([[value]]) before it is revealed. Students type into them;
      // when the step is revealed each blank is marked. The class screen shows empty boxes, the console faint answers.
      var mine_ = notes[idx] = notes[idx] || {}, typing = MODE === 'student', built = false, score = H('p', 'exscore');
      left.appendChild(score);
      function stepOf(k) { return typeof steps[k] === 'string' ? { t: steps[k] } : steps[k] || {}; }
      function hasBlank(x) { return /\[\[[^~\]]/.test((x.t || '') + (x.eq || '')); }
      function withBlanks(str, k, open, j) {
        return str.split(/(\[\[[^\]]+\]\])/).map(function (part) {
          var m = /^\[\[(~?)([^\]]+)\]\]$/.exec(part); if (!m) return fmt(part);
          var ans = m[2], show = esc(ans.split('|')[0]), w = Math.max(2, show.length + 1);
          if (m[1]) return open ? '<span class="blk mt" style="min-width:' + w + 'ch"></span>' : '<span class="blk fill">' + show + '</span>';
          var id = k + '.' + (j.n++), v = mine_[id] || '';
          if (open) return typing ? '<input class="blk in" data-b="' + id + '" value="' + esc(v) + '" style="width:' + (w + 1.5) + 'ch" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Fill in the blank">'
            : '<span class="blk mt' + (MODE === 'teach' ? ' peek' : '') + '" style="min-width:' + w + 'ch">' + (MODE === 'teach' ? show : '') + '</span>';
          if (!typing || !v.trim()) return '<span class="blk fill">' + show + '</span>';
          j.tot++; if (blankOk(v, ans)) { j.ok++; return '<span class="blk ok">' + show + ' ✓</span>'; }
          return '<span class="blk no"><s>' + esc(v) + '</s> ' + show + '</span>';
        }).join('');
      }
      ol.addEventListener('input', function (e) { var b = e.target.getAttribute && e.target.getAttribute('data-b'); if (b) { mine_[b] = e.target.value.slice(0, 20); saveNotes(); } });
      ol.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' || !e.target.getAttribute('data-b')) return;
        var all = [].slice.call(ol.querySelectorAll('input.blk')), i = all.indexOf(e.target);
        if (all[i + 1]) all[i + 1].focus(); else if (exCanStep(idx)) go(cur + 1, true); else e.target.blur();
      });
      d._upd = function () {
        var n = exShown(idx), k, j = { n: 0, ok: 0, tot: 0 };
        if (built && n === shown) return;   // same step: leave the boxes alone so typing isn't interrupted
        var focus = document.activeElement && ol.contains(document.activeElement) ? document.activeElement.getAttribute('data-b') : null;
        ol.innerHTML = '';
        for (k = 0; k < n; k++) {
          var x = stepOf(k); j.n = 0;
          var li = H('li', 'exstep', withBlanks(x.t || '', k, false, j));
          if (x.eq) li.appendChild(H('div', 'exeq', withBlanks(x.eq, k, false, j)));
          if (built && k < shown) li.style.animation = 'none'; else li.style.animationDelay = ((built ? k - shown : k) * .7) + 's';
          ol.appendChild(li);
        }
        var nx = n < steps.length ? stepOf(n) : null, open = nx && hasBlank(nx);
        if (open) {
          j.n = 0;
          var p = H('li', 'exstep exnext', '<span class="exyou">' + (typing ? '✏️ Your turn: fill in the blanks' : MODE === 'teach' ? '✏️ Students fill in the blanks' : '✏️ Fill in the blanks') + '</span>' + withBlanks(nx.t || '', n, true, j));
          if (nx.eq) p.appendChild(H('div', 'exeq', withBlanks(nx.eq, n, true, j)));
          ol.appendChild(p);
          if (focus) { var f0 = ol.querySelector('input[data-b="' + focus + '"]'); if (f0) f0.focus(); }
        }
        // a running score once the student has filled in some blanks
        score.textContent = typing && j.tot ? (n >= steps.length ? 'Your notes: ' : 'So far: ') + j.ok + ' of ' + j.tot + ' blanks right' + (j.ok === j.tot ? ' 🎯' : '.') : '';
        built = true; shown = n;
        if (figBox) {
          var f = s.fig || null, fi = -1;
          for (k = 0; k < n; k++) if (steps[k] && steps[k].fig) { f = steps[k].fig; fi = k; }
          if (fi !== figAt) { figAt = fi; figBox.innerHTML = ''; if (f) figBox.appendChild(figure(f)); }
        }
        tip.textContent = n >= steps.length ? '' : open && typing ? (exCanStep(idx) ? 'Fill in the blanks, then press Next step ▶ to check them.' : 'Fill in the blanks. They are checked when ' + TEACHER + ' shows the step.')
          : exCanStep(idx) ? (n ? 'Next ▶ shows step ' + (n + 1) + ' of ' + steps.length + '.' : 'Think first: what would you do? Next ▶ shows step 1.') : '';
      };
      d._upd();
    },
    text: function (s, d) {
      var w = head(s, d); w.appendChild(H('h2', '', fmt(s.title)));
      var left = H('div', 'st');
      var ol = H('ol', 'pts st'); (s.points || []).forEach(function (p) { ol.appendChild(H('li', '', fmt(p))); }); left.appendChild(ol);
      if (s.note) left.appendChild(H('p', 'note', fmt(s.note)));
      if (!s.fig && s.art) { var c = H('div', 'cols grow'); c.appendChild(left); var r = H('div', 'st'); r.appendChild(art(s.art)); c.appendChild(r); d.appendChild(c); }
      else withFig(s, d, left);
    },
    film: function (s, d) {
      var w = head(s, d); w.appendChild(H('h2', '', fmt(s.title || 'Watch')));
      var f = LES.film || {}, b = H('div', 'st grow');
      var card = H('div', 'fcard'); card.appendChild(H('div', 'num', esc(f.n || ''))); var t = H('div'); t.appendChild(H('b', '', esc(f.title || ''))); t.appendChild(H('small', '', 'Film ' + esc(f.n || '') + ' in the Sandy Flats Cinema' + (f.len ? ' · ' + esc(f.len) : ''))); card.appendChild(t); b.appendChild(card);
      if (s.cue) b.appendChild(H('p', 'note', fmt(s.cue)));
      // the teacher plays the film for everyone on the shared screen in the meeting; the Cinema link stays as a backup
      if (MODE !== 'teach') b.appendChild(H('p', 'note', '📺 <b>Watch together on ' + TEACHER + '\'s shared screen</b> in the meeting.'));
      b.appendChild(H('p', 'q', '<span class="kick">Watch for</span><br>' + fmt(s.watch)));
      var a = H('a', MODE === 'teach' ? 'go' : 'btn small', MODE === 'teach' ? '🎬 Open the Cinema to share' : '🎬 Open the Cinema'); a.href = CFG.cinema || 'https://claude.ai/artifact/EHFcVi37ZD1DyEM2u6XSe4'; a.target = '_blank'; a.rel = 'noopener';
      var row = H('div', 'row'); row.appendChild(a); row.appendChild(H('span', 'onyours', MODE === 'teach' ? 'Pick film ' + esc(f.n || '') + ' and share that tab in the meeting.' : 'Can\'t see the shared screen? Open film ' + esc(f.n || '') + ' yourself.')); b.appendChild(row);
      d.appendChild(b);
    },
    poll: function (s, d, show) { choice(s, d, show, s.opts, false); },
    conf: function (s, d, show) { choice(s, d, show, ['Lost', 'Getting there', 'Got it', 'I could teach it'], true); },
    open: function (s, d, show) { typed(s, d, show, false); },
    exit: function (s, d, show) { typed(s, d, show, true); },
    number: function (s, d, show) {
      var w = head(s, d); var left = H('div', 'st'); qline(s, left);
      var box = H('div', 'ans'); left.appendChild(box); withFig(s, d, left);
      d._upd = function () {
        box.innerHTML = '';
        if (show) { box.appendChild(tallyFor(s.id)); var p = feed && feed.per[s.id]; if (p && p.n) box.appendChild(H('p', 'state', p.right + ' right so far')); if (onScreen(s.id)) box.appendChild(answerGroups(s)); if (reveal(s.id) >= 2 || (MODE === 'teach' && console_ && console_.peek)) box.appendChild(H('div', 'reveal', '<b>Answer: ' + esc(show_(s.ans)) + '.</b> ' + fmt(s.why || ''))); return; }
        var a = mine[s.id], inp = el('input', { type: 'text', inputmode: s.ans < 0 ? 'text' : 'decimal', 'aria-label': 'Your answer', placeholder: 'Type a number', autocomplete: 'off' });   // iPhone number pads have no minus key
        if (a) inp.value = a.answer;
        var btn = el('button', { type: 'button', 'class': 'btn primary', text: 'Check' });
        var row = H('div', 'row'); row.appendChild(inp); row.appendChild(btn); box.appendChild(row);
        if (a && a.correct === true) box.appendChild(H('div', 'fb good', '<b>Yes!</b> ' + fmt(s.why || '')));
        else if (a && a.correct === false) box.appendChild(H('div', 'fb try', 'Not yet. ' + fmt(s.hint || 'Check your working and try again.')));
        if (a) box.appendChild(stateLine(s.id));
        if (reveal(s.id) >= 2 && !(a && a.correct === true)) box.appendChild(H('div', 'reveal', '<b>' + TEACHER + ' showed the answer: ' + esc(show_(s.ans)) + '.</b> ' + fmt(s.why || '')));
        if (!a) helpFor(s, box, s.help || s.hint);
        moreFor(s, box);
        function check() {
          var v = numOf(inp.value); if (!inp.value.trim()) return inp.focus();
          if (isNaN(v)) { SFA.toast('Type a number, like 12 or -3.'); return; }
          var ok = Math.abs(v - s.ans) <= (s.tol || 1e-9) + 1e-9;
          record(s, inp.value.trim(), ok); if (ok) confetti(); d._upd(); if (!ok) setTimeout(function () { var i2 = box.querySelector('input'); if (i2) i2.focus(); }, 50);
        }
        btn.onclick = check; inp.onkeydown = function (e) { if (e.key === 'Enter') check(); };
      };
      d._upd();
    },
    machine: function (s, d, show) {
      var rule = parseRule(s.rule), w = head(s, d);
      w.appendChild(H('h2', '', esc(s.name || 'The machine')));
      var c = H('div', 'cols grow'), l = H('div', 'st'), r = H('div', 'st');
      var m = machineArt('?'); r.appendChild(m); c.appendChild(l); c.appendChild(r); d.appendChild(c);
      l.appendChild(H('p', 'q', fmt(s.q)));
      var area = H('div', 'ans'); l.appendChild(area);
      var tried = (mine[s.id] && mine[s.id].tried) || [];
      function feedIt(v) {
        var out = rule(v); m.classList.remove('idle'); m.classList.add('run');
        m.querySelectorAll('.tok').forEach(function (t) { t.remove(); });
        var a = H('div', 'tok inp', esc(numTxt(v))); m.appendChild(a);
        setTimeout(function () {
          m.classList.remove('run'); m.classList.add('idle');
          var b = H('div', 'tok out', esc(isFinite(out) ? numTxt(out) : '!')); m.appendChild(b);
          tried.push([v, out]); if (tried.length > 12) tried.shift();
          var keep = mine[s.id] || { answer: '', correct: null, sent: true, kind: 'machine', run: liveRun() }; keep.tried = tried; mine[s.id] = keep; saveLocal();
          draw();
        }, 750);
      }
      function draw() {
        area.innerHTML = '';
        if (show) {
          area.appendChild(tallyFor(s.id)); var p = feed && feed.per[s.id]; if (p && p.n) area.appendChild(H('p', 'state', p.right + ' cracked it so far'));
          if (onScreen(s.id)) area.appendChild(answerGroups(s));
          if (reveal(s.id) >= 2 || (MODE === 'teach' && console_ && console_.peek)) area.appendChild(H('div', 'reveal', '<b>The rule: ' + esc(s.rule.replace(/-/g, '−')) + '</b>'));
          m.querySelector('.mlabel').textContent = reveal(s.id) >= 2 ? s.rule.replace(/-/g, '−') : '?';
          var demo = el('input', { type: 'text', inputmode: 'decimal', placeholder: 'Try a number', 'aria-label': 'Input' }), go = el('button', { type: 'button', 'class': 'btn', text: 'Feed it' });
          go.onclick = function () { var v = numOf(demo.value); if (!isNaN(v)) feedIt(v); };
          demo.onkeydown = function (e) { if (e.key === 'Enter') go.click(); };
          var rr = H('div', 'row'); rr.appendChild(demo); rr.appendChild(go); area.appendChild(rr);
          var lg0 = H('div', 'log'); tried.forEach(function (t) { lg0.appendChild(H('span', '', esc(numTxt(t[0]) + ' → ' + (isFinite(t[1]) ? numTxt(t[1]) : '!')))); }); area.appendChild(lg0);
          return;
        }
        var inp = el('input', { type: 'text', inputmode: 'decimal', placeholder: 'A number to feed in', 'aria-label': 'Number to feed in', autocomplete: 'off' });
        var fb = el('button', { type: 'button', 'class': 'btn', text: 'Feed it' });
        fb.onclick = function () { var v = numOf(inp.value); if (!inp.value.trim()) return inp.focus(); if (isNaN(v)) { SFA.toast('Feed it a number, like 0 or 5.'); return; } feedIt(v); };
        inp.onkeydown = function (e) { if (e.key === 'Enter') fb.click(); };
        var row = H('div', 'row'); row.appendChild(inp); row.appendChild(fb); area.appendChild(row);
        var lg = H('div', 'log'); tried.forEach(function (t) { lg.appendChild(H('span', '', esc(numTxt(t[0]) + ' → ' + (isFinite(t[1]) ? numTxt(t[1]) : '!')))); });
        if (!tried.length) lg.appendChild(H('span', '', 'Nothing fed in yet. Try 0.'));
        area.appendChild(lg);
        var a = mine[s.id];
        if (tried.length || (a && a.answer)) {
          var g = el('input', { type: 'text', placeholder: 'The rule, like 5x − 4', 'aria-label': 'The rule', autocomplete: 'off' });
          if (a && a.answer) g.value = String(a.answer).split(' (tried')[0];
          var cb = el('button', { type: 'button', 'class': 'btn primary', text: 'Check my rule' });
          var r2 = H('div', 'row'); r2.appendChild(g); r2.appendChild(cb); area.appendChild(r2);
          if (a && a.correct === true) area.appendChild(H('div', 'fb good', '<b>Cracked it!</b> The rule is ' + esc(s.rule.replace(/-/g, '−')) + '. ' + (tried.length <= 3 ? 'Only ' + tried.length + ' input' + (tried.length === 1 ? '' : 's') + '. Pro move.' : '')));
          else if (a && a.correct === false) area.appendChild(H('div', 'fb try', 'Not quite. Feed it a number where your rule and the machine might disagree, and look again.'));
          else area.appendChild(H('p', 'state', 'Write the rule with x, like 5x − 4 or 3(x − 2).'));
          if (a && a.answer) area.appendChild(stateLine(s.id));
          cb.onclick = function () {
            var f = parseRule(g.value); if (!g.value.trim()) return g.focus();
            if (!f) { SFA.toast('Write it with x, like 5x − 4.'); return; }
            var ok = sameRule(f, rule);
            record(s, g.value.trim() + ' (tried ' + tried.map(function (t) { return numTxt(t[0]); }).join(', ') + ')', ok);
            mine[s.id].tried = tried; saveLocal(); if (ok) { confetti(); m.querySelector('.mlabel').textContent = s.rule.replace(/-/g, '−'); }
            draw();
          };
          g.onkeydown = function (e) { if (e.key === 'Enter') cb.click(); };
        }
        if (reveal(s.id) >= 2 && !(a && a.correct === true)) area.appendChild(H('div', 'reveal', '<b>' + TEACHER + ' showed the rule: ' + esc(s.rule.replace(/-/g, '−')) + '.</b> Feed it a number and check it works.'));
        if ((a && a.correct === true) || reveal(s.id) >= 2) m.querySelector('.mlabel').textContent = s.rule.replace(/-/g, '−');
        if (!(a && a.answer)) helpFor(s, area, s.help);
        moreFor(s, area);
      }
      d._upd = draw; draw();
    },
    play: function (s, d) {
      var w = head(s, d); w.appendChild(H('h2', '', fmt(s.title)));
      var c = H('div', 'cols top grow'), l = H('div', 'st'), r = H('div', 'st');
      var ol = H('ol', 'pts'); (s.steps || []).forEach(function (p) { ol.appendChild(H('li', '', fmt(p))); }); l.appendChild(ol);
      if (s.aim) l.appendChild(H('p', 'note', fmt(s.aim)));
      // s.file and s.btn: a play slide can open another page (a part of the Unit 2 Summative, the Boathouse Planner)
      var a = H('a', 'go', esc(s.btn || '🕹️ Open ' + LES.game.title)); a.href = s.file || LES.game.file; a.target = '_blank'; a.rel = 'noopener'; r.appendChild(a);
      r.appendChild(H('p', 'onyours', 'It opens in a new tab. Come back to this tab when the timer ends.'));
      var tbox = H('div', 'timer'); r.appendChild(tbox);
      c.appendChild(l); c.appendChild(r); d.appendChild(c);
      var local = null, iv = null;
      function tick() {
        var t = (isLive() || MODE !== 'student') && live && live.timer ? live.timer : local;
        tbox.innerHTML = '';
        if (!t) {
          if (MODE === 'student') { var b = el('button', { type: 'button', 'class': 'btn', text: 'Start my ' + (s.minutes || 10) + '-minute timer' }); b.onclick = function () { local = { end: Date.now() + (s.minutes || 10) * 60000, total: (s.minutes || 10) * 60 }; tick(); }; tbox.appendChild(b); }
          return;
        }
        var left = Math.max(0, Math.round((t.end - Date.now()) / 1000)), p = t.total ? 100 * left / t.total : 0;
        var ring = H('div', 'ring' + (left ? '' : ' done')); ring.style.setProperty('--p', p.toFixed(1)); ring.appendChild(H('span', '', Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2)));
        tbox.appendChild(ring); tbox.appendChild(H('span', '', left ? 'Keep playing!' : '<b>Time\'s up.</b> Come back to the lesson.'));
      }
      d._upd = tick; tick(); iv = setInterval(function () { if (!document.body.contains(d)) return clearInterval(iv); tick(); }, 1000);
    },
    end: function (s, d, show) {
      var w = head(s, d); w.appendChild(H('div', 'bigicon', '🏆')); w.appendChild(H('h1', '', fmt(s.title || 'Done!')));
      var qs = questions(), n = qs.filter(function (x) { return mine[x.id] && mine[x.id].answer; }).length;
      if (!show) w.appendChild(H('p', 'q', 'You answered <b>' + n + ' of ' + qs.length + '</b> questions today.'));
      if (LES.big) w.appendChild(H('p', 'sub', '<span class="kick">Remember</span><br>' + fmt(LES.big)));
      if (s.next) w.appendChild(H('p', 'sub', fmt(s.next)));
      if (!show) { var row = H('div', 'row'); row.style.justifyContent = 'center'; var a = H('a', 'go', '🏆 My Results'); a.href = 'results.html'; row.appendChild(a); var gm = H('a', 'btn', (/summative/.test(LES.game.file) ? '📄 Open ' : '🕹️ Play ') + esc(LES.game.title)); gm.href = LES.game.file; row.appendChild(gm); var b = H('a', 'btn', 'All lessons'); b.href = 'lessons.html'; row.appendChild(b); w.appendChild(row); }
    }
  };
  function show_(v) { return numTxt(v); }

  /* ---------------- thinking made visible: six more ways to answer, each one tap to start ----------------
     mistake: tap the line of a worked solution where it first goes wrong.   order: put shuffled steps in order.
     cross:   cross out wrong options one at a time (credit for each).       odd: which one doesn't belong, with a reason.
     asn:     always / sometimes / never, then an example.                   est: a slider estimate first, then the exact answer.
     They save through record() as the older kinds 'poll', 'open' or 'number', so the results script needs no change. */
  var NEWK = { mistake: 1, order: 1, cross: 1, odd: 1, asn: 1, est: 1 };
  var ASN = ['Always true', 'Sometimes true', 'Never true'];
  /* 🎮 The games' question pools (Lane Clash, Boss Raid, the Big Board, All Aboard, Splash Squad) take number and
     multiple-choice questions. gameForms(s) gives a slide of one of the kinds above in that shape when it has one, so a
     slide changed to a new kind stays in the games: cross → which option stays; est → the exact answer; mistake → which
     line goes wrong first; asn → always, sometimes or never. order and odd have no single multiple-choice answer and
     stay out. The result is the same on every device (a question's place in a pool has to match everywhere). */
  function gameForms(s) {
    if (!s || !NEWK[s.k] || s.warm || typeof s.ans !== 'number' || !(s.ans >= 0)) return [];
    var q = String(s.q || ''), o = null;
    if (s.k === 'cross' && s.opts && s.opts.length >= 2 && s.opts.length <= 6 && s.ans < s.opts.length) o = { k: 'poll', q: q + ' Which one *stays*?', opts: s.opts, ans: s.ans };
    else if (s.k === 'est') o = { k: 'number', q: q, ans: s.ans, tol: s.tol };
    else if (s.k === 'mistake' && s.lines && s.lines.length >= 2 && s.lines.length <= 6 && s.ans < s.lines.length) o = { k: 'poll', q: q, opts: s.lines, ans: s.ans };
    else if (s.k === 'asn' && s.ans <= 2) o = { k: 'poll', q: '*Always, sometimes or never true?* ' + q, opts: ASN, ans: s.ans };
    if (!o || !q) return [];
    o.fig = s.fig; o.why = (s.k === 'mistake' && s.fix ? 'It should be: ' + s.fix + '. ' : '') + (s.why || ''); o.hint = s.hint || s.help || '';
    return [o];
  }
  function nOpts(s) { return s.k === 'conf' ? 4 : s.k === 'mistake' ? (s.lines || []).length : s.k === 'odd' ? (s.items || []).length : s.k === 'asn' ? 3 : s.k === 'est' ? 10 : s.k === 'order' ? 0 : s.opts ? s.opts.length : 0; }
  function slideOfQ(q) { for (var i = 0; LES && i < LES.slides.length; i++) if (LES.slides[i].id === q) return LES.slides[i]; return null; }
  // which tally boxes an answer counts in: one option for most kinds, every crossed-out option for cross, a tenth of the line for est
  function idxOf(q, answer) {
    var s = slideOfQ(q), a = String(answer);
    if (s && s.k === 'cross') { var m = /^x:([0-9,]*)/.exec(a); return m && m[1] ? m[1].split(',').map(function (v) { return +v - 1; }) : []; }
    if (s && s.k === 'est') { var e = /^e:(-?[0-9.]+)/.exec(a); return e ? [Math.max(0, Math.min(9, Math.floor((+e[1] - s.lo) / ((s.hi - s.lo) || 1) * 10)))] : []; }
    return [parseInt(a, 10) - 1];
  }
  function tgXp(key, amt, msg) { if (window.SFA_TOGETHER && MODE === 'student') try { SFA_TOGETHER.xp(key, amt, msg); } catch (e) { } }
  function classCounts(s, show) {
    var counts = null;
    if (show && feed && feed.per[s.id]) counts = feed.per[s.id].counts;
    if (show && MODE === 'screen' && !onScreen(s.id)) counts = null;
    if (MODE === 'student' && reveal(s.id) >= 1 && live && live.counts && live.counts[s.id]) counts = live.counts[s.id];
    return counts;
  }
  function peeking() { return MODE === 'teach' && console_ && console_.peek; }
  function sum(a) { return (a || []).reduce(function (x, y) { return x + y; }, 0); }
  function optBtn(cls, label, html) { var b = el('button', { type: 'button', 'class': 'opt' + (cls ? ' ' + cls : '') }); b.appendChild(H('i', 'bar')); b.appendChild(H('span', 'L', label)); b.appendChild(H('span', 't', html)); return b; }
  function pcBar(b, n, of, txt) { var bar = b.querySelector('.bar'), wd = of ? Math.round(100 * n / of) : 0; b.appendChild(H('span', 'pc', txt != null ? txt : wd + '%')); setTimeout(function () { if (bar) bar.style.width = wd + '%'; }, 60); }
  // a shuffle that is the same on every device (so the class screen matches), and never the original order
  function seeded(id, n) {
    var h = 2166136261, a = [], i; id = String(id);
    for (i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    for (i = 0; i < n; i++) a.push(i);
    for (i = n - 1; i > 0; i--) { h = (Math.imul(h, 1103515245) + 12345) >>> 0; var j = (h >>> 8) % (i + 1), t = a[i]; a[i] = a[j]; a[j] = t; }
    if (n > 1 && a.every(function (v, k) { return v === k; })) a.push(a.shift());
    return a;
  }
  function retry(s, ans, ok, kind) { var t = (mine[s.id] && mine[s.id].tries) || 0; record({ id: s.id, k: kind || 'poll' }, ans, ok); mine[s.id].tries = t + 1; saveLocal(); }
  function rightSoFar(s, box, label) { var p = feed && feed.per[s.id]; if (p && p.n) box.appendChild(H('p', 'state', label + ': ' + p.right + ' so far')); }
  // the console's list of answers: the new kinds save a compact code, shown here in words
  function niceAns(s, v) {
    v = String(v); if (!s || !NEWK[s.k]) return v;
    if (s.k === 'cross') return v.indexOf(' | ') > 0 ? v.split(' | ').slice(1).join(' | ') : v;
    if (s.k === 'est') { var m = /^e:(-?[0-9.]+)(?:;a:(.*))?$/.exec(v); return m ? 'estimate ' + numTxt(+m[1]) + (m[2] != null ? ' → worked out ' + m[2] : ' (not worked out yet)') : v; }
    if (s.k === 'order') return 'order: ' + v;
    return v;
  }

  // 🔎 Spot the mistake: { lines: [...], ans: index of the first wrong line, fix: 'the line as it should be', why }
  KINDS.mistake = function (s, d, show) {
    head(s, d); var left = H('div', 'st'); left.appendChild(H('p', 'kick', '🔎 Spot the mistake')); qline(s, left);
    var list = H('div', 'opts mlines'), foot = H('div', 'st'); left.appendChild(list); left.appendChild(foot); withFig(s, d, left);
    d._upd = function () {
      list.innerHTML = ''; foot.innerHTML = '';
      var a = mine[s.id], picked = a ? parseInt(a.answer, 10) - 1 : -1, rv = reveal(s.id), solved = !!(a && a.correct === true);
      var counts = classCounts(s, show), total = sum(counts), showAns = rv >= 2 || (MODE === 'student' && solved) || peeking();
      (s.lines || []).forEach(function (ln, i) {
        var b = optBtn('mline' + (i === picked ? ' mine' : '') + (showAns && i === s.ans ? ' wrongline' : ''), String(i + 1), fmt(ln));
        if (showAns && i === s.ans && s.fix) b.querySelector('.t').appendChild(H('span', 'fixl', 'should be: ' + fmt(s.fix)));
        if (counts) pcBar(b, counts[i] || 0, total);
        if (show || solved || rv >= 2) b.disabled = true;
        else b.onclick = function () { var ok = i === s.ans; retry(s, (i + 1) + '. ' + plain(ln), ok); if (ok) confetti(); d._upd(); };
        list.appendChild(b);
      });
      if (show) {
        foot.appendChild(tallyFor(s.id)); rightSoFar(s, foot, 'Found the mistake');
        if (showAns) foot.appendChild(H('div', 'reveal', '<b>The first mistake is in line ' + (s.ans + 1) + '.</b> ' + fmt(s.why || '')));
        return;
      }
      if (solved) foot.appendChild(H('div', 'fb good', '<b>Found it!</b> ' + fmt(s.why || '')));
      else if (a && a.correct === false && rv < 2) foot.appendChild(H('div', 'fb try', 'Line ' + (picked + 1) + ' follows correctly from the line before it. ' + fmt(s.hint || 'Check each line against the one above, then tap again.')));
      else if (!a) foot.appendChild(H('p', 'state', 'Tap the first line that is wrong. You can try again.'));
      if (a) foot.appendChild(stateLine(s.id));
      if (rv >= 2 && !solved) foot.appendChild(H('div', 'reveal', '<b>' + TEACHER + ' showed it: the first mistake is in line ' + (s.ans + 1) + '.</b> ' + fmt(s.why || '')));
      if (!a) helpFor(s, foot, s.help || s.hint); moreFor(s, foot);
    };
    d._upd();
  };

  // 🔢 Put the steps in order: { steps: [...in the right order], why }. Shown shuffled, lettered A, B, C…
  KINDS.order = function (s, d, show) {
    head(s, d); var left = H('div', 'st'); left.appendChild(H('p', 'kick', '🔢 Put the steps in order')); qline(s, left);
    var box = H('div', 'ans ord'); left.appendChild(box); withFig(s, d, left);
    var steps = s.steps || [], n = steps.length, sh = seeded(s.id, n), lab = {}, pick = null, checked = '';
    sh.forEach(function (orig, pos) { lab[orig] = letter(pos); });
    function parse(v) { var out = []; String(v || '').split(/[ ›]/).forEach(function (L) { for (var o = 0; o < n; o++) if (lab[o] === L && out.indexOf(o) < 0) out.push(o); }); return out; }
    function stepEl(tag, cls, o, numTxt_) { var e = el(tag, tag === 'button' ? { type: 'button', 'class': 'ordstep ' + cls } : { 'class': 'ordstep ' + cls }); e.appendChild(H('span', 'L', numTxt_ != null ? numTxt_ : lab[o])); e.appendChild(H('span', 't', fmt(steps[o]))); return e; }
    d._upd = function () {
      box.innerHTML = '';
      var a = mine[s.id], rv = reveal(s.id), solved = !!(a && a.correct === true), k;
      if (show) {
        box.appendChild(tallyFor(s.id)); rightSoFar(s, box, 'Order right');
        var showAns = rv >= 2 || peeking(), ol = H('div', 'ordlist');
        if (showAns) for (k = 0; k < n; k++) ol.appendChild(stepEl('div', 'ok', k, String(k + 1))); else sh.forEach(function (o) { ol.appendChild(stepEl('div', '', o)); });
        box.appendChild(ol);
        if (onScreen(s.id) && !showAns) box.appendChild(answerGroups(s));
        if (showAns && s.why) box.appendChild(H('div', 'reveal', fmt(s.why)));
        return;
      }
      if (pick == null) pick = a && a.answer ? parse(a.answer) : [];
      if (solved || rv >= 2) {
        var done = H('div', 'ordlist'); for (k = 0; k < n; k++) done.appendChild(stepEl('div', 'ok', k, String(k + 1))); box.appendChild(done);
        box.appendChild(solved ? H('div', 'fb good', '<b>That\'s the order!</b> ' + fmt(s.why || '')) : H('div', 'reveal', '<b>' + TEACHER + ' showed the order.</b> ' + fmt(s.why || '')));
        if (a) box.appendChild(stateLine(s.id)); moreFor(s, box); return;
      }
      var cur_ = pick.map(function (o) { return lab[o]; }).join('›'), marked = !!checked && checked === cur_;
      box.appendChild(H('p', 'state', pick.length ? 'Your order so far. Tap a step to take it back out.' : 'Tap the step that comes <b>first</b>.'));
      var mineL = H('div', 'ordlist');
      pick.forEach(function (o, pos) { var b = stepEl('button', 'in' + (marked ? (o === pos ? ' ok' : ' no') : ''), o, String(pos + 1)); b.onclick = function () { pick.splice(pos, 1); d._upd(); }; mineL.appendChild(b); });
      box.appendChild(mineL);
      var pool = H('div', 'ordlist pool'); sh.forEach(function (o) { if (pick.indexOf(o) >= 0) return; var b = stepEl('button', '', o); b.onclick = function () { pick.push(o); d._upd(); }; pool.appendChild(b); });
      if (pool.children.length) { if (pick.length) box.appendChild(H('p', 'state', 'What comes next?')); box.appendChild(pool); }
      if (pick.length === n) {
        var cb = el('button', { type: 'button', 'class': 'btn primary', text: 'Check my order' }), row = H('div', 'row'); row.appendChild(cb); box.appendChild(row);
        cb.onclick = function () { var ok = pick.every(function (o, pos) { return o === pos; }); checked = cur_; retry(s, cur_, ok, 'open'); if (ok) confetti(); d._upd(); };
        if (marked && a && a.correct === false) { var good = pick.filter(function (o, pos) { return o === pos; }).length; box.appendChild(H('div', 'fb try', '<b>' + good + ' of ' + n + '</b> are in the right place (green). Take the others out and try a new order. ' + fmt(s.hint || ''))); }
      }
      if (a) box.appendChild(stateLine(s.id));
      if (!a) helpFor(s, box, s.help || s.hint);
    };
    d._upd();
  };

  // ❌ Cross it out: { opts, ans, why, optional reasons: ['short reason', …] and because: [reason index for each option] }
  KINDS.cross = function (s, d, show) {
    head(s, d); var left = H('div', 'st'); left.appendChild(H('p', 'kick', '❌ Cross it out')); qline(s, left);
    var list = H('div', 'opts xout'), foot = H('div', 'st'); left.appendChild(list); left.appendChild(foot); withFig(s, d, left);
    var opts = s.opts || [], nWrong = opts.length - 1, asking = -1, slipAt = -1, lastR = null;
    function state() {
      var a = mine[s.id], o = { x: [], r: {}, slips: 0 }, m = a && /^x:([0-9,]*);r:([0-9=,]*);s:(\d+)/.exec(a.answer); if (!m) return o;
      o.x = m[1] ? m[1].split(',').map(function (v) { return +v - 1; }) : [];
      (m[2] ? m[2].split(',') : []).forEach(function (p) { var q = p.split('='); o.r[+q[0] - 1] = +q[1]; }); o.slips = +m[3]; return o;
    }
    function save(o) {
      var done = o.x.length >= nWrong;
      record({ id: s.id, k: 'poll' }, 'x:' + o.x.map(function (v) { return v + 1; }).join(',') + ';r:' + Object.keys(o.r).map(function (k) { return (+k + 1) + '=' + o.r[k]; }).join(',') + ';s:' + o.slips +
        ' | crossed out ' + (o.x.length ? o.x.map(letter).join(', ') : 'nothing yet') + (o.slips ? ' · tried to cross out the answer ' + o.slips + '×' : '') + (done ? ' · left with ' + letter(s.ans) : ''), done ? true : null);
    }
    d._upd = function () {
      list.innerHTML = ''; foot.innerHTML = '';
      var o = state(), a = mine[s.id], rv = reveal(s.id), done = o.x.length >= nWrong && nWrong > 0, counts = classCounts(s, show);
      var of = show && feed && feed.per[s.id] ? feed.per[s.id].n : Math.max.apply(null, (counts || [0]).concat([1])), showAns = rv >= 2 || peeking() || (MODE === 'student' && done);
      opts.forEach(function (op, i) {
        var out = o.x.indexOf(i) >= 0, most = counts && show && feed.per[s.id].n && (counts[i] || 0) * 2 > feed.per[s.id].n;
        var b = optBtn((out || most ? 'out' : '') + (showAns && i === s.ans ? ' right' : '') + (i === slipAt ? ' slip' : ''), letter(i), fmt(op));
        if (counts) pcBar(b, counts[i] || 0, of, '✗ ' + (counts[i] || 0));
        if (show || out || done || rv >= 2 || asking >= 0) b.disabled = true;
        else b.onclick = function () {
          if (i === s.ans) { o.slips++; slipAt = i; save(o); d._upd(); return; }
          slipAt = -1; o.x.push(i); tgXp(s.id + 'c' + i, 2); if (s.reasons && s.reasons.length) asking = i; lastR = null;
          save(o); if (o.x.length >= nWrong) confetti(); d._upd();
        };
        list.appendChild(b);
      });
      if (show) {
        foot.appendChild(tallyFor(s.id)); rightSoFar(s, foot, 'Down to one answer');
        if (counts) foot.appendChild(H('p', 'state', 'Bars: how many students crossed each one out.'));
        if (showAns) foot.appendChild(H('div', 'reveal', '<b>Left standing: ' + letter(s.ans) + '.</b> ' + fmt(s.why || '')));
        return;
      }
      if (asking >= 0) {
        var ask = H('div', 'xwhy'); ask.appendChild(H('p', 'state', 'Why is <b>' + letter(asking) + '</b> out? Pick a reason.'));
        var rr = H('div', 'row'); (s.reasons || []).forEach(function (rs, k) {
          var rb = el('button', { type: 'button', 'class': 'btn small', text: plain(rs) });
          rb.onclick = function () { var good = !s.because || s.because[asking] === k; o.r[asking] = k; lastR = { i: asking, good: good }; if (good) tgXp(s.id + 'r' + asking, 1); asking = -1; save(o); d._upd(); };
          rr.appendChild(rb);
        });
        var skip = el('button', { type: 'button', 'class': 'btn small', text: 'Not sure, skip' }); skip.onclick = function () { asking = -1; d._upd(); }; rr.appendChild(skip);
        ask.appendChild(rr); foot.appendChild(ask);
      }
      if (lastR && s.because) foot.appendChild(H('p', 'state ' + (lastR.good ? 'ok' : ''), lastR.good ? '✓ Good reason.' : 'It is out, but the usual reason is: <b>' + fmt(s.reasons[s.because[lastR.i]] || '') + '</b>'));
      if (slipAt >= 0) foot.appendChild(H('div', 'fb try', '<b>' + letter(slipAt) + ' can\'t be ruled out.</b> Keep it, and look for one that is definitely wrong.'));
      if (done) foot.appendChild(H('div', 'fb good', '<b>Last one standing: ' + letter(s.ans) + '.</b> ' + fmt(s.why || '')));
      else if (rv >= 2) foot.appendChild(H('div', 'reveal', '<b>' + TEACHER + ' showed the answer: ' + letter(s.ans) + '.</b> ' + fmt(s.why || '')));
      else foot.appendChild(H('p', 'state', o.x.length ? 'Crossed out <b>' + o.x.length + ' of ' + nWrong + '</b> wrong answers. Each one you rule out counts.' : 'Not sure of the answer? Tap one you <b>know is wrong</b> to cross it out. Each one counts.'));
      if (a) foot.appendChild(stateLine(s.id));
      if (!a) helpFor(s, foot, s.help || s.hint); if (done) moreFor(s, foot);
    };
    d._upd();
  };

  // 🧐 Which one doesn't belong: { items: [four things], why: [one true reason for each item] }. Any item is right with its own reason.
  KINDS.odd = function (s, d, show) {
    head(s, d); var left = H('div', 'st'); left.appendChild(H('p', 'kick', '🧐 Which one doesn\'t belong?'));
    left.appendChild(H('p', 'q', fmt(s.q || 'Which one doesn\'t belong? There is more than one good answer.')));
    var list = H('div', 'opts oddg'), foot = H('div', 'st'); left.appendChild(list); left.appendChild(foot); withFig(s, d, left);
    var items = s.items || [], whys = s.why || [], sh = seeded(s.id + 'r', whys.length), pickI = -1;
    d._upd = function () {
      list.innerHTML = ''; foot.innerHTML = '';
      var a = mine[s.id], rv = reveal(s.id), solved = !!(a && a.correct === true), chosen = a ? parseInt(a.answer, 10) - 1 : -1;
      var counts = classCounts(s, show), total = sum(counts), showAns = rv >= 2 || peeking();
      if (pickI < 0 && !solved && a) pickI = chosen;
      items.forEach(function (it, i) {
        var b = optBtn((i === (solved ? chosen : pickI) ? 'mine' : ''), letter(i), fmt(it));
        if (showAns && whys[i]) b.querySelector('.t').appendChild(H('span', 'fixl', fmt(whys[i])));
        if (counts) pcBar(b, counts[i] || 0, total);
        if (show || solved || rv >= 2) b.disabled = true; else b.onclick = function () { pickI = i; d._upd(); };
        list.appendChild(b);
      });
      if (show) { foot.appendChild(tallyFor(s.id)); rightSoFar(s, foot, 'Picked a reason that fits'); if (showAns) foot.appendChild(H('div', 'reveal', '<b>Every one can be the odd one out.</b> ' + fmt(s.note || 'What matters is the reason.'))); return; }
      if (solved) foot.appendChild(H('div', 'fb good', '<b>Yes, that is a real reason.</b> Challenge: can you find a reason for a different one?'));
      else if (pickI >= 0 && rv < 2) {
        var ask = H('div', 'xwhy'); ask.appendChild(H('p', 'state', '<b>' + letter(pickI) + '</b> doesn\'t belong because…'));
        sh.forEach(function (k) {
          var rb = el('button', { type: 'button', 'class': 'btn small', text: plain(whys[k]) });
          rb.onclick = function () { var ok = k === pickI; retry(s, (pickI + 1) + '. ' + plain(items[pickI]) + ' | because: ' + plain(whys[k]), ok); if (ok) confetti(); d._upd(); };
          ask.appendChild(rb);
        });
        foot.appendChild(ask);
        if (a && a.correct === false && chosen === pickI) foot.appendChild(H('div', 'fb try', 'That reason isn\'t true for ' + letter(pickI) + ' only. Read it again: which one is it about? Or pick a different reason.'));
      } else if (rv < 2) foot.appendChild(H('p', 'state', 'Tap any one. Then pick the reason that makes it the odd one out.'));
      if (rv >= 2) foot.appendChild(H('div', 'reveal', '<b>Every one can be the odd one out.</b> ' + fmt(s.note || 'What matters is the reason.')));
      if (a) foot.appendChild(stateLine(s.id));
      if (solved) moreFor(s, foot);
    };
    d._upd();
  };

  // ⚖️ Always, sometimes or never: { q: the statement, ans: 0 always | 1 sometimes | 2 never, eg: the follow-up prompt, why, model }
  KINDS.asn = function (s, d, show) {
    head(s, d); var left = H('div', 'st'); left.appendChild(H('p', 'kick', '⚖️ Always, sometimes or never?'));
    left.appendChild(H('p', 'q asnq', '“' + fmt(s.q) + '”'));
    var list = H('div', 'opts asn'), foot = H('div', 'st'); left.appendChild(list); left.appendChild(foot); withFig(s, d, left);
    var draft = null, E = ['✅', '🔀', '🚫'];
    d._upd = function () {
      var ta0 = foot.querySelector('textarea'); if (ta0) draft = ta0.value;
      list.innerHTML = ''; foot.innerHTML = '';
      var a = mine[s.id], picked = a ? parseInt(a.answer, 10) - 1 : -1, eg = a && a.answer.indexOf(' | ') > 0 ? a.answer.split(' | ').slice(1).join(' | ') : '';
      var rv = reveal(s.id), selfPaced = MODE === 'student' && !isLive(), counts = classCounts(s, show), total = sum(counts);
      var showAns = s.ans != null && (rv >= 2 || (selfPaced && a) || peeking());
      ASN.forEach(function (o, i) {
        var b = optBtn((i === picked ? 'mine' : '') + (showAns && i === s.ans ? ' right' : ''), E[i], o);
        if (counts) pcBar(b, counts[i] || 0, total);
        if (show || (MODE === 'student' && !selfPaced && rv >= 1)) b.disabled = true;
        else b.onclick = function () { record({ id: s.id, k: 'poll' }, (i + 1) + '. ' + o + (eg ? ' | ' + eg : ''), s.ans != null ? i === s.ans : null); d._upd(); };
        list.appendChild(b);
      });
      if (show) {
        foot.appendChild(tallyFor(s.id));
        if (onScreen(s.id)) {
          var p = feed && feed.per[s.id], w = H('div', 'wall');
          (p ? p.list : []).filter(function (x) { return String(x.answer).indexOf(' | ') > 0; }).sort(function (x, y) { return x.time < y.time ? 1 : -1; }).slice(0, 12).forEach(function (x) { var pr = String(x.answer).split(' | '); w.appendChild(H('div', 'card', '<small>' + esc(pr[0].replace(/^\d\. /, '')) + '</small> ' + esc(pr.slice(1).join(' | ').slice(0, 200)))); });
          if (w.children.length) foot.appendChild(w);
        }
        if (showAns) foot.appendChild(H('div', 'reveal', '<b>' + ASN[s.ans] + '.</b> ' + fmt(s.why || '')));
        return;
      }
      if (a && (selfPaced || rv < 1)) {
        foot.appendChild(H('p', 'state', '<b>Back it up.</b> ' + fmt(s.eg || 'Give an example that shows why.')));
        var ta = el('textarea', { 'aria-label': 'Your example', placeholder: s.ph || 'For example…', maxlength: '400' }); ta.value = draft != null ? draft : eg;
        var sb = el('button', { type: 'button', 'class': 'btn primary small', text: eg ? 'Send again' : 'Send my example' });
        sb.onclick = function () { var v = ta.value.trim().replace(/\s*\|\s*/g, ' / '); if (!v) { SFA.toast('Type an example first. One line is enough.'); return ta.focus(); } draft = null; if (!eg) tgXp(s.id + 'eg', 3); record({ id: s.id, k: 'poll' }, (picked + 1) + '. ' + ASN[picked] + ' | ' + v, a.correct); d._upd(); };
        foot.appendChild(ta); var row = H('div', 'row'); row.appendChild(sb); foot.appendChild(row);
      } else if (!a) foot.appendChild(H('p', 'state', 'Is the statement true every time, only some of the time, or never? Tap one.'));
      if (a) foot.appendChild(stateLine(s.id));
      if (!selfPaced && rv >= 1 && rv < 2) foot.appendChild(H('p', 'state', 'Answers are closed. ' + TEACHER + ' is sharing the results.'));
      if (showAns) foot.appendChild(H('div', 'reveal', '<b>' + (a ? (picked === s.ans ? 'Yes! ' : 'Not this time. ') : '') + ASN[s.ans] + '.</b> ' + fmt(s.why || '') + (s.model ? '<br><b>An example:</b> ' + fmt(s.model) : '')));
      if (!a) helpFor(s, foot, s.help || s.hint); moreFor(s, foot);
    };
    d._upd();
  };

  // 🎯 Estimate first: { q, lo, hi (the ends of the slider), step, unit, ans, tol (how close the exact answer must be), near (what counts as a good estimate), hint, why }
  function estPlot(s, vals, bins, me, ans) {
    var w = H('div', 'estplot'), cols = H('div', 'estcols'), n = bins ? bins.length : 20, b = bins ? bins.slice() : [], i, span = (s.hi - s.lo) || 1;
    if (!bins) { for (i = 0; i < n; i++) b.push(0); vals.forEach(function (v) { b[Math.max(0, Math.min(n - 1, Math.floor((v - s.lo) / span * n)))]++; }); }
    var mx = Math.max.apply(null, b.concat([1]));
    b.forEach(function (c) { var col = H('i', c ? 'on' : ''); col.style.height = Math.round(100 * c / mx) + '%'; if (c) col.title = c; cols.appendChild(col); });
    w.appendChild(cols);
    function mark(v, cls, txt) { var m = H('span', 'estmark ' + cls, txt); m.style.left = Math.max(0, Math.min(100, 100 * (v - s.lo) / span)) + '%'; w.appendChild(m); }
    if (me != null) mark(me, 'me', 'you'); if (ans != null) mark(ans, 'ans', '✓ ' + numTxt(ans));
    w.appendChild(H('div', 'estaxis', '<span>' + esc(numTxt(s.lo)) + '</span><span>' + esc(numTxt((s.lo + s.hi) / 2)) + '</span><span>' + esc(numTxt(s.hi)) + '</span>'));
    return w;
  }
  KINDS.est = function (s, d, show) {
    head(s, d); var left = H('div', 'st'); left.appendChild(H('p', 'kick', '🎯 Estimate first')); qline(s, left);
    var box = H('div', 'ans est'); left.appendChild(box); withFig(s, d, left);
    var unit = s.unit ? ' ' + s.unit : '', sliderV = null, draft = '';
    function parts() { var a = mine[s.id], m = a && /^e:(-?[0-9.]+)(?:;a:(.*))?$/.exec(a.answer); return m ? { e: +m[1], x: m[2] } : null; }
    d._upd = function () {
      var in0 = box.querySelector('input[type=text]'); if (in0) draft = in0.value;
      box.innerHTML = '';
      var a = mine[s.id], p = parts(), rv = reveal(s.id), showAns = s.ans != null && (rv >= 2 || peeking());
      if (show) {
        box.appendChild(tallyFor(s.id)); var f = feed && feed.per[s.id];
        if (onScreen(s.id) || peeking()) {
          var vals = (f ? f.list : []).map(function (x) { var m = /^e:(-?[0-9.]+)/.exec(String(x.answer)); return m ? +m[1] : null; }).filter(function (v) { return v != null; });
          if (vals.length) { box.appendChild(H('p', 'state', 'The class\'s estimates:')); box.appendChild(estPlot(s, vals, null, null, showAns ? s.ans : null)); }
        }
        if (f && f.n && s.ans != null) box.appendChild(H('p', 'state', 'Worked out the exact answer: ' + f.right + ' so far'));
        if (showAns) box.appendChild(H('div', 'reveal', '<b>Answer: ' + esc(numTxt(s.ans)) + esc(unit) + '.</b> ' + fmt(s.why || '')));
        return;
      }
      if (!p) {
        if (rv >= 1) { box.appendChild(H('p', 'state', 'Estimates are closed for this one.')); if (showAns) box.appendChild(H('div', 'reveal', '<b>Answer: ' + esc(numTxt(s.ans)) + esc(unit) + '.</b> ' + fmt(s.why || ''))); return; }
        if (sliderV == null) sliderV = Math.round(((s.lo + s.hi) / 2) / (s.step || 1)) * (s.step || 1);
        var out = H('div', 'estval', esc(numTxt(sliderV)) + esc(unit));
        var rg = el('input', { type: 'range', min: String(s.lo), max: String(s.hi), step: String(s.step || 1), 'aria-label': 'Your estimate' }); rg.value = sliderV;
        rg.oninput = function () { sliderV = +rg.value; out.textContent = numTxt(sliderV) + unit; };
        box.appendChild(H('p', 'state', '<b>No working out yet.</b> Slide to your best guess. Any guess counts.'));
        box.appendChild(out); box.appendChild(rg);
        box.appendChild(H('div', 'estaxis', '<span>' + esc(numTxt(s.lo)) + '</span><span>' + esc(numTxt(s.hi)) + '</span>'));
        var lb = el('button', { type: 'button', 'class': 'btn primary', text: 'Lock in my estimate' }), row = H('div', 'row'); row.appendChild(lb); box.appendChild(row);
        lb.onclick = function () { record({ id: s.id, k: 'number' }, 'e:' + sliderV, null); d._upd(); };
        return;
      }
      box.appendChild(H('p', 'state ok', '🔒 Your estimate: <b>' + esc(numTxt(p.e)) + esc(unit) + '</b>'));
      var counts = classCounts(s, false);
      if (counts) { box.appendChild(H('p', 'state', 'Where the class\'s estimates landed:')); box.appendChild(estPlot(s, null, counts, p.e, showAns || (a && a.correct === true) ? s.ans : null)); }
      if (s.ans != null) {
        var near = Math.abs(p.e - s.ans) <= (s.near != null ? s.near : (s.hi - s.lo) * 0.1);
        if (a.correct === true) box.appendChild(H('div', 'fb good', '<b>Yes: ' + esc(numTxt(s.ans)) + esc(unit) + '.</b> ' + (near ? '🎯 And your estimate was close! ' : 'Your estimate was ' + esc(numTxt(Math.abs(Math.round((p.e - s.ans) * 100) / 100))) + ' away. ') + fmt(s.why || '')));
        else if (rv >= 2) box.appendChild(H('div', 'reveal', '<b>' + TEACHER + ' showed the answer: ' + esc(numTxt(s.ans)) + esc(unit) + '.</b> ' + fmt(s.why || '')));
        else {
          box.appendChild(H('p', 'state', '<b>Now work it out exactly.</b>'));
          var inp = el('input', { type: 'text', inputmode: s.ans < 0 ? 'text' : 'decimal', 'aria-label': 'Exact answer', placeholder: 'Type a number', autocomplete: 'off' }); inp.value = draft || '';
          var cb = el('button', { type: 'button', 'class': 'btn primary', text: 'Check' }), r2 = H('div', 'row'); r2.appendChild(inp); r2.appendChild(cb); box.appendChild(r2);
          if (a.correct === false) box.appendChild(H('div', 'fb try', 'Not yet. ' + fmt(s.hint || 'Check your working and try again.')));
          var chk = function () {
            var v = numOf(inp.value); if (!inp.value.trim()) return inp.focus();
            if (v == null || isNaN(v)) { SFA.toast('Type a number, like 12 or -3.'); return; }
            var ok = Math.abs(v - s.ans) <= (s.tol || 1e-9) + 1e-9; draft = '';
            if (ok && near) tgXp(s.id + 'near', 3, '🎯 Close estimate');
            retry(s, 'e:' + p.e + ';a:' + inp.value.trim(), ok, 'number'); if (ok) confetti(); d._upd();
          };
          cb.onclick = chk; inp.onkeydown = function (e) { if (e.key === 'Enter') chk(); };
          if (a.correct !== false) helpFor(s, box, s.help || s.hint);
        }
      }
      box.appendChild(stateLine(s.id));
      if (a.correct === true || s.ans == null) moreFor(s, box);
    };
    d._upd();
  };

  /* ---------------- differentiation inside a slide ----------------
     help: one first step for a student who's stuck (a button, before they answer).
     more: [★ another one like it, ★★ a stretch]. Once a student has answered the slide's question they work down these
     while the teacher keeps the class on the slide; nothing moves the deck, so the class stays together. Each extra
     saves like any answer, as the slide id + x1 / x2. */
  function xid(s, i) { return String(s.id).slice(0, 14) + 'x' + (i + 1); }
  function helpFor(s, box, txt) {
    if (MODE !== 'student' || !txt) return;
    var hb = el('button', { type: 'button', 'class': 'btn small helpb', text: '🪜 Help me start' });
    hb.onclick = function () { s._helped = true; hb.replaceWith(H('p', 'state help', '<b>First step:</b> ' + fmt(txt))); };
    if (s._helped) box.appendChild(H('p', 'state help', '<b>First step:</b> ' + fmt(txt))); else box.appendChild(hb);
  }
  function lastDone(s) { var k = -1; (s.more || []).forEach(function (m, i) { if (xDone(m, mine[xid(s, i)])) k = i; }); return k; }
  function xDone(m, x) { return !!(x && (x.restored ||m.k === 'open' ? x.answer : m.k === 'poll' ? x.answer : x.correct === true || (x.tries || 0) >= 2)); }
  function moreFor(s, box) {
    if (MODE !== 'student' || !s.more || !s.more.length) return;
    var a = mine[s.id]; if (!a || !(a.answer || (a.tried && a.tried.length))) return;
    // number and machine slides: get the main question right first (or wait for the teacher's reveal)
    if ((s.k === 'number' || s.k === 'machine') && a.correct !== true && reveal(s.id) < 2) return;
    var wrap = H('div', 'more'); box.appendChild(wrap);
    wrap.appendChild(H('p', 'kick', '⭐ Done? Go further while the class finishes'));
    for (var i = 0; i < s.more.length; i++) {
      var m = s.more[i], id = xid(s, i), x = mine[id], label = m.label || (i === 0 ? '★ Another one' : i === 1 ? '★★ Stretch' : '★★★ Challenge');
      if (xDone(m, x)) { var dn = H('div', 'xdone'); dn.appendChild(H('p', '', '<b>' + esc(label) + '</b> ' + (x.correct === true ? '✓ right' : x.correct === false ? '· answer shown' : '✓ sent'))); if (i === lastDone(s)) { var fbk = xFeedback(m, x); if (fbk) dn.appendChild(fbk); } wrap.appendChild(dn); continue; }
      wrap.appendChild(xCard(s, m, id, label, i));
      return;
    }
    wrap.appendChild(H('p', 'state ok', 'All done on this slide. Nice. Wait for ' + TEACHER + ', or check one of your answers a second way.'));
  }
  function xCard(s, m, id, label, i) {
    var c = H('div', 'xq'), x = mine[id], redo = function () { var sl = LES.slides[cur]; if (sl === s && slideEl && slideEl._upd) slideEl._upd(); else upd(); };
    c.appendChild(H('p', 'xl', esc(label)));
    var body = H('div', m.fig ? 'xcols' : ''), left = H('div'); body.appendChild(left); c.appendChild(body);
    left.appendChild(H('p', 'xqq', fmt(m.q)));
    if (m.fig) { var f = H('div', 'xfig'); f.appendChild(figure(m.fig)); body.appendChild(f); }
    var save = function (ans, ok) { var t = (x && x.tries) || 0; record({ id: id, k: m.k }, ans, ok); mine[id].tries = t + 1; saveLocal(); redo(); };
    if (m.k === 'number') {
      var inp = el('input', { type: 'text', inputmode: m.ans < 0 ? 'text' : 'decimal', 'aria-label': 'Go further ' + (i + 1) + ' answer', placeholder: 'Type a number', autocomplete: 'off' });
      var b = el('button', { type: 'button', 'class': 'btn primary small', text: 'Check' }), row = H('div', 'row'); row.appendChild(inp); row.appendChild(b); left.appendChild(row);
      if (x && x.correct === false) left.appendChild(H('div', 'fb try', 'Not yet. ' + fmt(m.hint || 'Check your working and try once more.')));
      var go = function () { var v = numOf(inp.value); if (!inp.value.trim()) return inp.focus(); if (isNaN(v)) { SFA.toast('Type a number, like 12 or -3.'); return; } var ok = Math.abs(v - m.ans) <= (m.tol || 1e-9) + 1e-9; if (ok) confetti(); save(inp.value.trim(), ok); };
      b.onclick = go; inp.onkeydown = function (e) { if (e.key === 'Enter') go(); };
    } else if (m.k === 'poll') {
      var list = H('div', 'opts xopts'); left.appendChild(list);
      (m.opts || []).forEach(function (o, k) {
        var ob = el('button', { type: 'button', 'class': 'opt' }); ob.appendChild(H('span', 'L', letter(k))); ob.appendChild(H('span', 't', fmt(o)));
        ob.onclick = function () { save((k + 1) + '. ' + plain(o), m.ans != null ? k === m.ans : null); };
        list.appendChild(ob);
      });
    } else {
      var ta = el('textarea', { 'aria-label': 'Go further ' + (i + 1) + ' answer', placeholder: m.ph || 'Type your answer', maxlength: '600' });
      var sb = el('button', { type: 'button', 'class': 'btn primary small', text: 'Send' });
      sb.onclick = function () { var v = ta.value.trim(); if (!v) { SFA.toast('Type something first. A guess is fine.'); return ta.focus(); } save(v, null); };
      left.appendChild(ta); var r2 = H('div', 'row'); r2.appendChild(sb); left.appendChild(r2);
    }
    return c;
  }
  // after an extra is finished: its feedback stays on the card above the next one
  // every extra carries a full worked solution (steps), shown as soon as it's answered, right or wrong: no one has to wait for the teacher
  function xFeedback(m, x) {
    var w = H('div', 'xsol'), head;
    if (m.k === 'poll') head = H('div', x.correct === false ? 'fb try' : 'fb good', (x.correct === true ? '<b>Yes!</b> ' : x.correct === false ? '<b>Not this one.</b> The answer is ' + letter(m.ans) + ': ' + fmt(m.opts[m.ans]) + '. ' : '') + fmt(m.why || ''));
    else if (m.k === 'open') head = m.model ? H('div', 'reveal', '<b>One good answer:</b> ' + fmt(m.model)) : null;
    else head = H('div', x.correct ? 'fb good' : 'reveal', x.correct ? '<b>Yes!</b> ' + fmt(m.why || '') : '<b>The answer is ' + esc(numTxt(m.ans)) + '.</b> ' + fmt(m.why || ''));
    if (head) w.appendChild(head);
    if (m.steps && m.steps.length) {
      var sol = H('div', 'worked'); sol.appendChild(H('p', 'kick', 'Worked solution'));
      var ol = H('ol', ''); m.steps.forEach(function (t) { ol.appendChild(H('li', '', fmt(t))); }); sol.appendChild(ol); w.appendChild(sol);
    }
    return w;
  }

  function choice(s, d, show, opts, isConf) {
    var w = head(s, d), left = H('div', 'st'); qline(s, left);
    var list = H('div', isConf ? 'opts conf' : 'opts'); left.appendChild(list);
    var foot = H('div', 'st'); left.appendChild(foot);
    withFig(s, d, left);
    var FACES = ['😵', '🤔', '🙂', '😎'];
    d._upd = function () {
      list.innerHTML = ''; foot.innerHTML = '';
      var a = mine[s.id], picked = a ? parseInt(a.answer, 10) - 1 : -1;
      var rv = reveal(s.id), selfPaced = MODE === 'student' && !isLive();
      var counts = null;
      if (show && feed && feed.per[s.id]) counts = feed.per[s.id].counts;
      if (show && MODE === 'screen' && !onScreen(s.id)) counts = null;
      if (MODE === 'student' && rv >= 1 && live.counts && live.counts[s.id]) counts = live.counts[s.id];
      var total = counts ? counts.reduce(function (x, y) { return x + y; }, 0) : 0;
      var showAns = s.ans != null && (rv >= 2 || (selfPaced && a) || (MODE === 'teach' && console_ && console_.peek));
      opts.forEach(function (o, i) {
        var b = el('button', { type: 'button', 'class': 'opt' + (i === picked ? ' mine' : '') + (showAns && i === s.ans ? ' right' : '') });
        var bar = H('i', 'bar'); b.appendChild(bar);
        if (isConf) b.appendChild(H('span', 'e', FACES[i]));
        else b.appendChild(H('span', 'L', letter(i)));
        var t = H('span', 't', fmt(o)); b.appendChild(t);
        if (MODE === 'teach' && console_ && console_.names && !isConf && feed && feed.per[s.id] && feed.per[s.id].who[i]) t.appendChild(H('span', 'names', esc(feed.per[s.id].who[i].join(', '))));
        if (counts) { var pc = total ? Math.round(100 * (counts[i] || 0) / total) : 0; b.appendChild(H('span', 'pc', pc + '%')); setTimeout(function () { bar.style.width = pc + '%'; }, 60); }
        if (show || (MODE === 'student' && !selfPaced && rv >= 1)) b.disabled = true;
        else b.onclick = function () { record(s, (i + 1) + '. ' + plain(o), s.ans != null ? i === s.ans : null); d._upd(); };
        list.appendChild(b);
      });
      if (show) foot.appendChild(tallyFor(s.id));
      else if (a) foot.appendChild(stateLine(s.id));
      if (!show && !selfPaced && rv >= 1) foot.appendChild(H('p', 'state', a ? 'Answers are closed. ' + TEACHER + ' is sharing the results.' : 'Answers are closed for this one. Watch the results.'));
      if (!show && a && !selfPaced && rv < 1) foot.appendChild(H('p', 'state', TEACHER + ' will share the class results. You can change your answer until then.'));
      if (showAns && s.why) foot.appendChild(H('div', 'reveal', '<b>' + (MODE === 'student' && a ? (picked === s.ans ? 'Yes! ' : 'Not this time. ') : '') + '</b>' + fmt(s.why)));
      else if (isConf && !show && a) foot.appendChild(H('p', 'state', 'Thanks. That helps ' + TEACHER + ' plan the next lesson.'));
      if (!isConf && !s.warm) { if (!a) helpFor(s, foot, s.help); moreFor(s, foot); }
    };
    d._upd();
  }

  function typed(s, d, show, isExit) {
    var w = head(s, d);
    if (isExit) w.appendChild(H('p', 'kick', 'Exit ticket'));
    var left = H('div', 'st'); qline(s, left);
    var box = H('div', 'ans'); left.appendChild(box); withFig(s, d, left);
    var draft = null;
    d._upd = function () {
      var ta0 = box.querySelector('textarea'); if (ta0) draft = ta0.value;
      box.innerHTML = '';
      var sp = spotFor(s.id), rv = reveal(s.id), a = mine[s.id];
      if (show) {
        box.appendChild(tallyFor(s.id));
        if (sp) box.appendChild(sp);
        if (onScreen(s.id)) box.appendChild(answerWall(s));
        if (s.model && (rv >= 2 || (MODE === 'teach' && console_ && console_.peek))) box.appendChild(H('div', 'reveal', '<b>One good answer:</b> ' + fmt(s.model)));
        return;
      }
      var ta = el('textarea', { 'aria-label': 'Your answer', placeholder: s.ph || 'Type your answer', maxlength: '600' });
      ta.value = draft != null ? draft : a ? a.answer : '';
      function fit() { ta.style.height = 'auto'; ta.style.height = Math.max(ta.scrollHeight + 4, 0) + 'px'; }
      ta.addEventListener('input', fit); setTimeout(fit, 0);
      var btn = el('button', { type: 'button', 'class': 'btn primary', text: a ? 'Send again' : 'Send' });
      btn.onclick = function () { var v = ta.value.trim(); if (!v) { SFA.toast('Type something first. A guess is fine.'); return ta.focus(); } draft = null; record(s, v, null); d._upd(); };
      box.appendChild(ta);
      var row = H('div', 'row'); row.appendChild(btn);
      var hl = s.hint || s.help;
      if (hl && !a) { var hb = el('button', { type: 'button', 'class': 'btn small', text: '🪜 Help me start' }); hb.onclick = function () { hb.replaceWith(H('span', 'state help', '<b>First step:</b> ' + fmt(hl))); }; row.appendChild(hb); }
      box.appendChild(row);
      if (a) box.appendChild(stateLine(s.id));
      if (sp) box.appendChild(sp);
      if (s.model && a && (rv >= 2 || !isLive())) box.appendChild(H('div', 'reveal', '<b>One good answer:</b> ' + fmt(s.model)));
      if (!isExit) moreFor(s, box);
    };
    d._upd();
  }

  /* ---------------- ⚔️ Lane Clash: the game lives in sfa-clash.js, loaded with the character art when a battle starts ---------------- */
  var CLASH_V = '20261222b', clashLoading = null, srvSkewV = null;
  function clashAssets(cb) {
    if (window.SFA_CLASH) return cb();
    if (clashLoading) { clashLoading.push(cb); return; }
    clashLoading = [cb];
    var files = ['sfa-engine.js', 'sfa-sprites.js', 'sfa-lanes.js', 'sfa-clash.js'], k = 0;
    (function next() {
      if (k >= files.length) { var q = clashLoading; clashLoading = null; q.forEach(function (f) { try { f(); } catch (e) { console.warn(e); } }); return; }
      var sc2 = document.createElement('script'); sc2.src = files[k++] + '?v=' + CLASH_V; sc2.onload = next;
      sc2.onerror = function () { clashLoading = null; SFA.toast('The Clash couldn\'t load. Check the connection.', 4000); };
      document.head.appendChild(sc2);
    })();
  }
  function hasClash(L) { return !!(L && L.lesson === LID && L.counts && Array.isArray(L.counts.zcs)); }
  // a battle over 3 minutes past its end is stale (a console that never cleared it): pages ignore it
  function freshClash(L) {
    if (!hasClash(L)) return false;
    var st = MODE === 'screen' ? decRun(L.counts.zcid) : decRun(L.counts.zcst) || decRun(L.counts.zcid), dur = L.counts.zcs[5] || 3000;
    return MODE === 'teach' || (Date.now() + (MODE === 'screen' ? 0 : srvSkewV || 0)) - st <= dur * 100 + 180000;
  }
  // the server's clock as seen from here: live.at is server time when the console last updated; the closest sample wins
  function noteSkew() { if (MODE !== 'student' || !live || !live.at) return; var k = live.at - Date.now(); if (srvSkewV == null || k > srvSkewV || k < srvSkewV - 30000) srvSkewV = k; }
  // 🔠 the Big Board (sfa-board.js): the class crossword at the start of a lesson, loaded and synced like the Clash
  var BOARD_V = '20261120f', boardLoading = null;
  function boardAssets(cb) {
    if (window.SFA_BOARD) return cb();
    if (boardLoading) { boardLoading.push(cb); return; }
    boardLoading = [cb];
    var files = ['sfa-engine.js', 'sfa-sprites.js', 'sfa-board.js'].filter(function (f) { return !(f === 'sfa-engine.js' && window.SFEngine) && !(f === 'sfa-sprites.js' && window.SFA_SPRITES); }), k = 0;
    (function next() {
      if (k >= files.length) { var q = boardLoading; boardLoading = null; q.forEach(function (f) { try { f(); } catch (e) { console.warn(e); } }); return; }
      var sc3 = document.createElement('script'); sc3.src = files[k++] + '?v=' + BOARD_V; sc3.onload = next;
      sc3.onerror = function () { boardLoading = null; SFA.toast('The Big Board couldn\'t load. Check the connection.', 4000); };
      document.head.appendChild(sc3);
    })();
  }
  function hasBoard(L) { return !!(L && L.lesson === LID && L.counts && Array.isArray(L.counts.zbs)); }
  function freshBoard(L) {
    if (!hasBoard(L)) return false;
    var st = MODE === 'screen' ? decRun(L.counts.zbid) : decRun(L.counts.zbst) || decRun(L.counts.zbid), dur = L.counts.zbs[4] || 360;
    return MODE === 'teach' || (Date.now() + (MODE === 'screen' ? 0 : srvSkewV || 0)) - st <= dur * 1000 + 150000;
  }
  function boardSync() {
    if (window.SFA_BOARD) return SFA_BOARD.sync();
    if ((isLive() || MODE === 'screen') && freshBoard(live) && !(MODE === 'student' && saving && !S.me)) boardAssets(function () { SFA_BOARD.sync(); });
  }

  function clashSync() {
    pinDraw(); pinBadge();
    if (MODE === 'teach') return;
    if (window.SFA_WB) SFA_WB.sync(live, MODE);   // the teacher's whiteboard, over the slide while it is open
    noteSkew();
    if (window.SFA_TOGETHER) SFA_TOGETHER.sync();   // Everybody In, nudges, the spotlight spin, think-pair-share (sfa-together.js)
    priceSync();
    lookSync();
    lobbySync();
    showSync();
    boardSync();
    raidSync();
    sumoSync();
    standSync();
    duelSync();
    crewSync();   // crew games: All Aboard, Splash Squad
    if (window.SFA_CLASH) return SFA_CLASH.sync();
    if ((isLive() || MODE === 'screen') && freshClash(live) && !(MODE === 'student' && saving && !S.me)) clashAssets(function () { SFA_CLASH.sync(); });
  }
  function clashAgg() { if (window.SFA_CLASH && console_ && console_.clash) SFA_CLASH.agg(); }

  // 👹 Boss Raid (sfa-raid.js): the whole class against one boss; review at the start, exit ticket at the end
  /* ⭐ Arcade level: XP from every Boss Raid, Lane Clash and Big Board, kept for the whole term. It saves with the
     student's arcade results (as the reserved game 'g99', so it follows them to another computer) and unlocks small
     Boss Raid perks. Effort counts: every try earns a little, right answers more, finishing a game a bonus.
     Since 2026-12 the level is the same one the Wardrobe shows: sfa-avatar.js adds 5 XP for every coin earned anywhere
     else (arcade games, lessons, Climb, quests…) to this class-game XP. heroTot() is that total. */
  var HERO_KEY = 'g99', HERO_CAP = 600, heroSent = 0;
  var HERO_TITLES = ['Rookie', 'Scout', 'Brawler', 'Ranger', 'Knight', 'Champion', 'Hero', 'Captain', 'Legend', 'Mythic'];
  var HERO_UNLOCK = { 2: 'Boss Raid: your special hits 5 harder', 3: 'Boss Raid: start with 1 charge on your special', 4: 'A new title: Ranger', 5: 'Boss Raid: your special hits 10 harder', 6: 'Boss Raid: start with 2 charges', 7: 'A new title: Hero', 8: 'Boss Raid: more loot drops', 9: 'A new title: Legend', 10: 'Boss Raid: your special hits 20 harder' };
  function heroAV() { var A = window.SFA_AVATAR; return A && A.xpInfo ? A : null; }
  function heroNeed(n) { var A = heroAV(); return A ? A.need(n) : 150 * n * (n - 1); }   // XP to reach level n: 2 at 300, 5 at 3,000, 10 at 13,500
  function heroLv(xp) { var n = 1; while (n < 30 && xp >= heroNeed(n + 1)) n++; return n; }
  function heroTot(P) { var A = heroAV(); return A ? A.totalXp(P) : P.xp || 0; }
  function heroLvOf(P) { var A = heroAV(); return A ? A.levelOf(P) : heroLv(P.xp || 0); }
  function heroTitle(n) { return HERO_TITLES[Math.min(n, HERO_TITLES.length) - 1] + (n > HERO_TITLES.length ? ' ' + '★'.repeat(Math.min(5, n - HERO_TITLES.length)) : ''); }
  function heroP() { var P = SFA.store.get(HERO_KEY, null); if (!P || typeof P.xp !== 'number') P = { xp: 0, games: {}, got: {} }; P.games = P.games || {}; P.got = P.got || {}; return P; }
  function heroInfo() {
    var P = heroP(), A = heroAV(), I;
    if (A) I = A.xpInfo(P);
    else { var xp = P.xp || 0, n0 = heroLv(xp), a = heroNeed(n0), b = heroNeed(n0 + 1); I = { lv: n0, xp: xp, into: xp - a, span: b - a, pct: Math.round(100 * (xp - a) / (b - a)) }; }
    var n = I.lv;
    return { lv: n, xp: I.xp, title: heroTitle(n), into: I.into, span: I.span, pct: I.pct, perks: { sp: n >= 10 ? 20 : n >= 5 ? 10 : n >= 2 ? 5 : 0, ch: n >= 6 ? 2 : n >= 3 ? 1 : 0, loot: n >= 8 ? 1.3 : 1 } };
  }
  // game: 'r' raid, 'c' clash, 'b' board. gid: that game's id (plus 'e' for its finishing bonus, given once)
  function heroAdd(game, gid, amt, once) {
    if (MODE !== 'student' || !S || !S.me || !(amt > 0)) return 0;
    var P = heroP(), k = game + gid, had = P.got[k] || 0;
    if (once && had) return 0;
    amt = Math.min(Math.round(amt), HERO_CAP - had); if (amt <= 0) return 0;
    if (!had && !once) P.games[game] = (P.games[game] || 0) + 1;
    P.got[k] = had + amt;
    var ks = Object.keys(P.got); if (ks.length > 60) ks.slice(0, ks.length - 60).forEach(function (x) { delete P.got[x]; });
    var lv0 = heroLvOf(P); P.xp += amt; P.at = Date.now();
    SFA.store.set(HERO_KEY, P);
    var I = heroInfo();
    // to the Sheet only now and then (a level, a finishing bonus, or every 90 s), so a busy class doesn't add a save per answer
    heroReport(P, once || I.lv > lv0);
    heroChip(amt, I);
    if (I.lv > lv0) heroLevelUp(I);
    return amt;
  }
  function heroReport(P, force) {
    if (!force && Date.now() - heroSent < 90000) return;
    heroSent = Date.now();
    // the shared g99 summary (sfa-avatar.js), so the Path to Glory badge stays on the report
    try { if (S && S.report && window.SFA_AVATAR && SFA_AVATAR.g99Summary) S.report(HERO_KEY, P, SFA_AVATAR.g99Summary(P)); } catch (e) { }
  }
  // 👕 lesson answers count towards the wardrobe's coins on any computer: keep this lesson's count in the profile
  function heroLes() {
    if (MODE !== 'student' || !S || !S.me) return;
    var n = 0, r = 0; Object.keys(mine).forEach(function (q) { var a = mine[q]; if (/^z|^here$/.test(q) || !a || !a.answer) return; n++; if (a.correct === true || a.correct === 'yes') r++; });
    var P = heroP(); P.les = P.les || {}; var o = P.les[LID] || {};
    if (o.n === n && o.r === r) return;
    P.les[LID] = { n: n, r: r }; SFA.store.set(HERO_KEY, P); heroReport(P, false);
  }
  // 👗 my avatar goes to the console once a lesson (for the fashion show and the Lane Clash team intros)
  var lookKey = '';
  function lookSync() {
    if (MODE !== 'student' || !S || !S.me || !saving || !isLive() || !window.SFA_AVATAR) return;
    var P = heroP(), look = P.look || SFA_AVATAR.defLook(S.me.sid), lv = heroLvOf(P), lx = String(P.lx || '').replace(/[^0-9a-z]/g, '').slice(0, 40), k = liveRun() + ':' + look + ':' + lv + ':' + lx;
    if (k === lookKey) return; lookKey = k;
    record({ id: 'zlookx1', k: 'open' }, 'lk1;' + look + ';' + lv + (lx ? ';' + lx : ''), null);   // the 4th part is the extended look (hair, outfit, title…)
  }
  // 🪙 wardrobe prices, set by the teacher from the class's coin totals, ride along in the live state
  function priceSync() { var v = live && live.counts && Array.isArray(live.counts.zpr) ? +live.counts.zpr[0] : 0; if (v > 0 && SFA.store.get('teacher.avprice', 0) !== v) SFA.store.set('teacher.avprice', v); }
  // 🏆 the trophy shelf (trophies.html): every boss beaten, board cleared and Clash won, kept on the teacher's computer
  function trophy(o) {
    if (MODE !== 'teach') return;
    var cl = {}; rosterIn().forEach(function (r) { if (r.cls) cl[r.cls] = (cl[r.cls] || 0) + 1; });
    var top = Object.keys(cl).sort(function (a, b) { return cl[b] - cl[a]; })[0] || '';
    var T = SFA.store.get('teacher.trophies', []) || [];
    if (o.id && T.some(function (t) { return t.id === o.id && t.k === o.k; })) return;
    T.push(Object.assign({ t: Date.now(), lesson: LID, label: LES ? (LES.label || 'Lesson ' + LES.n) : LID, cls: top }, o));
    SFA.store.set('teacher.trophies', T.slice(-300));
  }
  var chipT = 0;
  function heroChip(amt, I) {
    var c = document.getElementById('sfaXp');
    if (!c) { c = el('div', { id: 'sfaXp', 'class': 'xpchip', 'aria-hidden': 'true' }); document.body.appendChild(c); }
    c.innerHTML = '<b>+' + amt + ' XP</b><span>⭐ <em>Arcade </em>Lv ' + I.lv + '</span><i><u style="width:' + I.pct + '%"></u></i>';
    c.classList.remove('out'); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
    clearTimeout(chipT); chipT = setTimeout(function () { c.classList.add('out'); }, 1800);
  }
  // "👕 3 new items in the Wardrobe" when this level opens up coin items there
  function heroNewItems(lv) { var A = heroAV(), n = A && A.levelItems ? A.levelItems(lv).length : 0; return n ? '<p>👕 ' + n + ' new item' + (n === 1 ? '' : 's') + ' in the Wardrobe</p>' : ''; }
  function heroLevelUp(I) {
    var u = HERO_UNLOCK[I.lv];
    var o = el('div', { 'class': 'xplvup', role: 'status' });
    o.innerHTML = '<div class="card"><small>⭐ ARCADE LEVEL UP!</small><span>' + I.lv + '</span><b>' + esc(I.title) + '</b>' + (u ? '<p>🔓 ' + esc(u) + '</p>' : '<p>Keep going: next level at ' + heroNeed(I.lv + 1) + ' XP.</p>') + heroNewItems(I.lv) + '</div>';
    o.onclick = function () { o.remove(); };
    document.body.appendChild(o); confetti();
    setTimeout(function () { o.classList.add('out'); }, 3200); setTimeout(function () { o.remove(); }, 3700);
  }
  var HERO = { add: heroAdd, info: heroInfo, need: heroNeed, unlock: HERO_UNLOCK, title: heroTitle };
  // 👗 a classic (12-character) look from a game's packed state → the student's full look, when the console sent the extras (sfa-together.js)
  function fullLook(look) { return window.SFA_TOGETHER && SFA_TOGETHER.fullLook ? SFA_TOGETHER.fullLook(look) : look; }

  /* ---------- 👕 the lobby: the first slide while the class joins ----------
     Students dress their avatar (the Wardrobe, sfa-wardrobe.js) and can pay coins to strut across every screen.
     The class screen shows everyone who has joined as a line of avatars, so the teacher sees who's in.
     Sync: each student's look comes in "zlookx1" (lookSync); a strut is a "zstrutx1" row ("st1;<count>;<look>;<level>").
     The console puts the line-up and the current strut in the spotlight (q "zlobby": "J:name~look,…#S:seq~name~look")
     whenever nothing else is using it. */
  (function () {
    if (document.getElementById('sfaLobbyCss')) return;
    var c = document.createElement('style'); c.id = 'sfaLobbyCss';
    c.textContent = [
      '.lobby{margin-top:14px;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px 16px}',
      '.lobby .lbme{display:flex;align-items:center;gap:10px;padding:8px 14px;border-radius:18px;background:rgba(0,0,0,.25)}',
      '.lobby .lbme b{font-size:1.1em}.lobby .lbme small{display:block;color:#FFC94A;font-weight:800}',
      '.lobbystrip{width:100%;display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-end;gap:4px 6px;margin-top:6px}',
      '.lobbystrip .lbav{display:flex;flex-direction:column;align-items:center;font-weight:800;font-size:.72em;line-height:1.1;animation:lbin .5s cubic-bezier(.2,1.6,.4,1) both}',
      '.lobbystrip .lbn{font-weight:800}.lobbystrip h3{width:100%;text-align:center;margin:0 0 2px}',
      '@keyframes lbin{from{transform:translateY(20px) scale(.5);opacity:0}to{transform:none;opacity:1}}',
      '.strut{position:fixed;bottom:4px;left:0;z-index:95;pointer-events:none;display:flex;flex-direction:column;align-items:center;animation:strutgo 6.5s linear forwards}',
      '.strut b{margin-top:-6px;padding:2px 12px;border-radius:99px;background:rgba(20,10,30,.85);border:2px solid #FFC94A;font:400 20px "Luckiest Guy",system-ui;white-space:nowrap}',
      '.strut .av{filter:drop-shadow(0 8px 12px rgba(0,0,0,.5))}',
      '@keyframes strutgo{0%{transform:translateX(-200px)}45%,55%{transform:translateX(calc(50vw - 70px)) scale(1.08)}100%{transform:translateX(calc(100vw + 60px))}}',
      '.wdov{position:fixed;inset:0;z-index:93;overflow:auto;background:rgba(10,8,16,.96);padding:14px 16px 30px}',
      '.wdov .wdovtop{display:flex;align-items:center;justify-content:space-between;gap:10px;max-width:1180px;margin:0 auto 10px}',
      '.wdov .wdovtop h2{margin:0;font:400 28px "Luckiest Guy",system-ui;color:#FFE14D}.wdov .wd{max-width:1180px;margin:0 auto}',
      '@media (prefers-reduced-motion:reduce){.strut{animation-duration:9s}.lobbystrip .lbav{animation:none}}'
    ].join('\n');
    document.head.appendChild(c);
  })();
  function lobbyPanel(d) {
    var box = H('div', 'lobby'); d.appendChild(box);
    function draw() {
      box.innerHTML = '';
      if (MODE !== 'student') { var st = H('div', 'lobbystrip'); box.appendChild(st); lobbyDraw(st); return; }
      if (!window.SFA_AVATAR || !saving || !S.me) return;
      var P = SFA_AVATAR.profile(), look = SFA_AVATAR.myLook(P, S.me.sid), W = window.SFA_WARDROBE ? SFA_WARDROBE.wallet(P) : null, pr = SFA_AVATAR.strutPrice();
      var me = H('div', 'lbme', SFA_AVATAR.svg(look, { size: 64, walk: true }) + '<div><b class="' + SFA_AVATAR.nameCls(look) + '">' + esc(first(S.me.name)) + '</b>' + (W ? '<small>🪙 ' + W.left + ' coins</small>' : '') + '</div>');
      box.appendChild(me);
      var wb = el('button', { type: 'button', 'class': 'btn primary', text: '👕 Wardrobe' }); wb.onclick = openWardrobe; box.appendChild(wb);
      var sb = el('button', { type: 'button', 'class': 'btn', text: '🕺 Strut across every screen · 🪙 ' + pr });
      var wait = Math.max(0, (lobby.strutAt || 0) + 20000 - Date.now());
      sb.disabled = !isLive() || !W || W.left < pr || wait > 0;
      sb.title = !isLive() ? 'Struts work while the lesson is live' : W && W.left < pr ? 'You need ' + (pr - W.left) + ' more coins' : '';
      sb.onclick = strut; box.appendChild(sb);
      if (wait > 0) setTimeout(function () { if (box.isConnected) draw(); }, wait + 50);
    }
    d._upd = function () { draw(); };
    box._draw = draw; draw();
    if (MODE === 'student' && window.SFA_WARDROBE && S.me) setTimeout(function () { SFA_WARDROBE.mount(document.createElement('div'), {}); setTimeout(draw, 4000); }, 1500 + Math.random() * 12000);   // the wallet: fetch the server's totals (spread out, so a class doesn't all ask at once)
  }
  var lobby = { strutAt: 0, seen: -1, joined: [] };
  function openWardrobe() {
    if (!window.SFA_WARDROBE) return;
    var ov = H('div', 'wdov'), top = H('div', 'wdovtop', '<h2>👕 Wardrobe</h2>'), x = el('button', { type: 'button', 'class': 'btn primary', text: '✓ Done' });
    top.appendChild(x); ov.appendChild(top); var box = H('div'); ov.appendChild(box); document.body.appendChild(ov);
    x.onclick = function () { ov.remove(); lookKey = ''; lookSync(); if (slideEl && slideEl._upd) slideEl._upd(); };
    SFA_WARDROBE.mount(box, {});
  }
  function closeWardrobe() {
    var ov = document.querySelector('.wdov'); if (!ov) return;
    ov.remove(); lookKey = ''; lookSync();
    if (MODE === 'student') SFA.toast('👕 The lesson moved on, so the Wardrobe closed. Your look is saved.', 3500);
  }
  function strut() {
    if (!window.SFA_WARDROBE || !isLive() || Date.now() - (lobby.strutAt || 0) < 20000) return;
    var P = SFA_AVATAR.profile(), W = SFA_WARDROBE.wallet(P), pr = SFA_AVATAR.strutPrice(); if (W.left < pr) return;
    P.spent = (P.spent || 0) + pr; P.struts = (P.struts || 0) + 1; SFA_AVATAR.save(P); lobby.strutAt = Date.now();
    var look = SFA_AVATAR.myLook(P, S.me.sid);
    record({ id: 'zstrutx1', k: 'open' }, 'st1;' + P.struts + ';' + look + ';' + heroLvOf(P), null);
    SFA.toast('🕺 You\'re up! Your avatar struts across every screen in a few seconds.', 3500);
    if (slideEl && slideEl._upd) slideEl._upd();
  }
  function strutFx(name, look) {
    if (!window.SFA_AVATAR) return;
    var f = H('div', 'strut', SFA_AVATAR.svg(look, { size: MODE === 'screen' ? 150 : 110, walk: true }) + '<b class="' + SFA_AVATAR.nameCls(look) + '">' + esc(name) + '</b>');
    document.body.appendChild(f); setTimeout(function () { f.remove(); }, 6700);
  }
  function lobbyDraw(st) {
    st = st || (slideEl && slideEl.querySelector('.lobbystrip')); if (!st || !window.SFA_AVATAR) return;
    // the line-up travels as classic looks (so a whole class fits in the spotlight text); fullLook adds each student's extras back
    var J = lobby.joined.map(function (j) { return { n: j.n, look: fullLook(j.look) }; }), key = J.map(function (j) { return j.n + j.look; }).join(','); if (st._k === key) return; st._k = key;
    var sz = J.length > 24 ? 40 : J.length > 12 ? 52 : 64;
    st.innerHTML = '<h3>👋 ' + (J.length ? J.length + ' here' : 'Waiting for the class to join…') + '</h3>' + J.map(function (j) { return '<div class="lbav">' + SFA_AVATAR.svg(j.look, { size: sz }) + '<span class="lbn ' + SFA_AVATAR.nameCls(j.look) + '">' + esc(j.n) + '</span></div>'; }).join('');
  }
  function lobbyOf(sp) {
    var o = { joined: null, seq: -1, name: '', look: '' };
    if (!sp || sp.q !== 'zlobby') return o;
    String(sp.text || '').split('#').forEach(function (part) {
      var k = part.slice(0, 2), v = part.slice(2);
      if (k === 'J:') o.joined = v ? v.split(',').map(function (x) { var q = x.split('~'); return { n: q[0], look: q[1] || '' }; }) : [];
      if (k === 'S:') { var q = v.split('~'); o.seq = +q[0]; o.name = q[1] || ''; o.look = q[2] || ''; }
    });
    return o;
  }
  // students and the class screen: the line-up and any strut
  function lobbySync() {
    if (MODE === 'teach' || !(isLive() || MODE === 'screen')) return;
    var o = lobbyOf(live && live.spot);
    if (o.joined) { lobby.joined = o.joined; lobbyDraw(); }
    if (o.seq >= 0) { if (lobby.seen >= 0 && o.seq > lobby.seen) strutFx(o.name, o.look); lobby.seen = Math.max(lobby.seen, o.seq); }
    else if (lobby.seen < 0) lobby.seen = 0;
  }
  // the console: who's here and their looks, and the strut queue
  function lobbyAgg() {
    if (MODE !== 'teach' || !console_.on) return;
    var K = console_.lobby || (console_.lobby = { seen: {}, q: [], cur: null, seq: 0, at: 0, start: Date.now() });
    var ids = {}; rosterIn().forEach(function (r) { ids[r.sid] = r; });
    var looks = {}, here = {}, strs = {};
    ((console_.data && console_.data.answers) || []).forEach(function (a) {
      if (!ids[a.sid]) return;
      if (!beforeRun(a)) here[a.sid] = 1;
      if (a.q === 'zlookx1') { var m = String(a.answer).match(/^lk1;([0-9a-z]{1,12})/); if (m && (!looks[a.sid] || String(a.time) >= looks[a.sid].t)) looks[a.sid] = { look: (SFA_AVATAR.fromWire && SFA_AVATAR.fromWire(a.answer)) || m[1], t: String(a.time) }; }
      if (a.q === 'zstrutx1') { var m2 = String(a.answer).match(/^st1;(\d+);([0-9a-z]{1,40})/); if (m2 && (!strs[a.sid] || +m2[1] > strs[a.sid].n)) strs[a.sid] = { n: +m2[1], look: m2[2], t: Date.parse(a.time) || 0 }; }
    });
    var nm = function (sid) { return String(first(ids[sid].name) || '').replace(/[^A-Za-zÀ-ÿ' -]/g, '').slice(0, 10); };
    Object.keys(strs).forEach(function (sid) {
      var x = strs[sid], was = K.seen[sid];
      if (was == null) { K.seen[sid] = x.n; if (x.t > K.start - 30000) K.q.push({ n: nm(sid), look: x.look }); return; }   // a strut from before the console opened plays only if it's recent
      if (x.n > was) { K.seen[sid] = x.n; K.q.push({ n: nm(sid), look: x.look }); }
    });
    var J = Object.keys(here).map(function (sid) { return { n: nm(sid), look: looks[sid] ? looks[sid].look : (window.SFA_AVATAR ? SFA_AVATAR.defLook(sid) : '0000000') }; }).sort(function (a, b) { return a.n.localeCompare(b.n); });
    var jk = JSON.stringify(J); if (jk !== K.jk) { K.jk = jk; lobby.joined = J; lobbyDraw(); pushLive(); }
    lobbyTick();
  }
  function lobbyTick() {
    var K = console_.lobby; if (!K || MODE !== 'teach') return;
    if (K.cur && Date.now() - K.at < 7000) return;
    if (K.cur) { K.cur = null; }
    if (K.q.length && !lobbyBusy()) { K.cur = K.q.shift(); K.seq++; K.at = Date.now(); strutFx(K.cur.n, K.cur.look); pushLive(); }
  }
  function lobbyBusy() { return !!(crewBusy() || console_.board ||console_.clash || console_.raid || console_.show || console_.sumo || console_.stand || console_.duel || console_.spot); }
  function lobbySpot() {
    var K = console_.lobby; if (!K || lobbyBusy()) return null;
    var S2 = K.cur ? '#S:' + K.seq + '~' + K.cur.n + '~' + K.cur.look : '#S:' + K.seq, J = '';
    if (cur <= 1) { var list = []; (lobby.joined || []).forEach(function (j) { var t = j.n.replace(/[~,#|]/g, '') + '~' + String(j.look).slice(0, 12); if ((list.join(',') + t).length < 560 - S2.length) list.push(t); }); J = 'J:' + list.join(','); }
    return { q: 'zlobby', text: (J + S2).slice(0, 600) };
  }
  every(function () { if (MODE === 'teach' && console_.on) lobbyTick(); }, 1000);

  // 👗 the fashion show (sfa-show.js): every student's avatar on the catwalk, on the class screen and every device
  var SHOW_V = '20261222m', showLoading = null;
  function showAssets(cb) {
    if (window.SFA_SHOW) return cb();
    if (showLoading) { showLoading.push(cb); return; }
    showLoading = [cb];
    var sc5 = document.createElement('script'); sc5.src = 'sfa-show.js?v=' + SHOW_V;
    sc5.onload = function () { var q = showLoading; showLoading = null; q.forEach(function (f) { try { f(); } catch (e) { console.warn(e); } }); };
    sc5.onerror = function () { showLoading = null; SFA.toast('The fashion show couldn\'t load. Check the connection.', 4000); };
    document.head.appendChild(sc5);
  }
  function hasShow(L) { return !!(L && L.lesson === LID && L.counts && Array.isArray(L.counts.zfs)); }
  function showSync() {
    if (window.SFA_SHOW) return SFA_SHOW.sync();
    if ((isLive() || MODE === 'screen') && hasShow(live) && live.counts.zfs[0] === 1 && !(MODE === 'student' && saving && !S.me)) showAssets(function () { SFA_SHOW.sync(); });
  }

  var RAID_V = '20261120f', raidLoading = null;
  function raidAssets(cb) {
    if (window.SFA_RAID) return cb();
    if (raidLoading) { raidLoading.push(cb); return; }
    raidLoading = [cb];
    var files = ['sfa-raid.js'], k = 0;
    (function next() {
      if (k >= files.length) { var q = raidLoading; raidLoading = null; q.forEach(function (f) { try { f(); } catch (e) { console.warn(e); } }); return; }
      var sc4 = document.createElement('script'); sc4.src = files[k++] + '?v=' + RAID_V; sc4.onload = next;
      sc4.onerror = function () { raidLoading = null; SFA.toast('The Boss Raid couldn\'t load. Check the connection.', 4000); };
      document.head.appendChild(sc4);
    })();
  }
  function hasRaid(L) { return !!(L && L.lesson === LID && L.counts && Array.isArray(L.counts.zrs)); }
  function freshRaid(L) {
    if (!hasRaid(L)) return false;
    var st = MODE === 'screen' ? decRun(L.counts.zrid) : decRun(L.counts.zrst) || decRun(L.counts.zrid), dur = L.counts.zrs[3] || 360;
    return MODE === 'teach' || (Date.now() + (MODE === 'screen' ? 0 : srvSkewV || 0)) - st <= dur * 1000 + 150000;
  }
  function raidSync() {
    if (window.SFA_RAID) return SFA_RAID.sync();
    if ((isLive() || MODE === 'screen') && freshRaid(live) && !(MODE === 'student' && saving && !S.me)) raidAssets(function () { SFA_RAID.sync(); });
  }

  // 🚀 Laser Lines (sfa-duel.js): fleets on a grid in space; secret missions to write the line to an enemy; every laser fires at once
  var DUEL_V = '20261121c', duelLoading = null;
  function duelAssets(cb) {
    if (window.SFA_DUEL) return cb();
    if (duelLoading) { duelLoading.push(cb); return; }
    duelLoading = [cb];
    var sc8 = document.createElement('script'); sc8.src = 'sfa-duel.js?v=' + DUEL_V;
    sc8.onload = function () { var q = duelLoading; duelLoading = null; q.forEach(function (f) { try { f(); } catch (e) { console.warn(e); } }); };
    sc8.onerror = function () { duelLoading = null; SFA.toast('Laser Lines couldn\'t load. Check the connection.', 4000); };
    document.head.appendChild(sc8);
  }
  function hasDuel(L) { return !!(L && L.lesson === LID && L.counts && Array.isArray(L.counts.zds)); }
  function freshDuel(L) {
    if (!hasDuel(L)) return false;
    var z = L.counts.zds, st = MODE === 'screen' ? decRun(L.counts.zdid) : decRun(L.counts.zdst) || decRun(L.counts.zdid), age = Date.now() + (MODE === 'screen' ? 0 : srvSkewV || 0) - st - (z[4] || 0) * 1000;
    return MODE === 'teach' || (z[0] === 2 ? age <= 6 * 60000 : age <= (Math.max(z[3] || 120, 60) + 300) * 1000);
  }
  function duelSync() {
    if (window.SFA_DUEL) return SFA_DUEL.sync();
    if ((isLive() || MODE === 'screen') && freshDuel(live) && !(MODE === 'student' && saving && !S.me)) duelAssets(function () { SFA_DUEL.sync(); });
  }
  // 🤼 Sumo Graphing (sfa-sumo.js): teams of two graph lines; every 30 s their work becomes a sumo bout on every screen
  var SUMO_V = '20261129a', sumoLoading = null;
  function sumoAssets(cb) {
    if (window.SFA_SUMO) return cb();
    if (sumoLoading) { sumoLoading.push(cb); return; }
    sumoLoading = [cb];
    var sc6 = document.createElement('script'); sc6.src = 'sfa-sumo.js?v=' + SUMO_V;
    sc6.onload = function () { var q = sumoLoading; sumoLoading = null; q.forEach(function (f) { try { f(); } catch (e) { console.warn(e); } }); };
    sc6.onerror = function () { sumoLoading = null; SFA.toast('Sumo Graphing couldn\'t load. Check the connection.', 4000); };
    document.head.appendChild(sc6);
  }
  function hasSumo(L) { return !!(L && L.lesson === LID && L.counts && Array.isArray(L.counts.zss)); }
  function freshSumo(L) {
    if (!hasSumo(L)) return false;
    var z = L.counts.zss, st = MODE === 'screen' ? decRun(L.counts.zsid) : decRun(L.counts.zsst) || decRun(L.counts.zsid), age = Date.now() + (MODE === 'screen' ? 0 : srvSkewV || 0) - st - (z[5] || 0) * 1000;
    return MODE === 'teach' || (z[0] === 2 ? age <= 6 * 60000 : age <= ((z[3] || 120) + 300) * 1000);
  }
  function sumoSync() {
    if (window.SFA_SUMO) return SFA_SUMO.sync();
    if ((isLive() || MODE === 'screen') && freshSumo(live) && !(MODE === 'student' && saving && !S.me)) sumoAssets(function () { SFA_SUMO.sync(); });
  }

  // 🌋 The Floor Is Lava (sfa-stand.js; it hands a version 1 Stand on the Line game, keys zk*, to sfa-stand-v1.js): the whole class on one grid
  var STAND_V = '20261121c', standLoading = null;
  function standAssets(cb) {
    if (window.SFA_STAND) return cb();
    if (standLoading) { standLoading.push(cb); return; }
    standLoading = [cb];
    var sc7 = document.createElement('script'); sc7.src = 'sfa-stand.js?v=' + STAND_V;
    sc7.onload = function () { var q = standLoading; standLoading = null; q.forEach(function (f) { try { f(); } catch (e) { console.warn(e); } }); };
    sc7.onerror = function () { standLoading = null; SFA.toast('The Floor Is Lava couldn\'t load. Check the connection.', 4000); };
    document.head.appendChild(sc7);
  }
  function hasStand(L) { return !!(L && L.lesson === LID && L.counts && (Array.isArray(L.counts.zvs) || Array.isArray(L.counts.zks))); }
  function freshStand(L) {
    if (!hasStand(L)) return false;
    var c = L.counts, v = Array.isArray(c.zvs), z = v ? c.zvs : c.zks, id = v ? c.zvid : c.zkid, st = MODE === 'screen' ? decRun(id) : decRun(v ? c.zvst : c.zkst) || decRun(id), age = Date.now() + (MODE === 'screen' ? 0 : srvSkewV || 0) - st - (z[4] || 0) * 1000;
    return MODE === 'teach' || z[6] > 0 || (z[0] === 7 ? age <= 6 * 60000 : age <= ((z[3] || 25) + 300) * 1000);
  }
  function standSync() {
    if (window.SFA_STAND) return SFA_STAND.sync();
    if ((isLive() || MODE === 'screen') && freshStand(live) && !(MODE === 'student' && saving && !S.me)) standAssets(function () { SFA_STAND.sync(); });
  }

  /* ---------------- crew games: 🎈 All Aboard (sfa-aloft.js) and 💦 Splash Squad (sfa-splash.js) ----------------
     The two "everyone is needed" games. Each loads sfa-crewkit.js first. Everything they need from this file is in this
     block, plus the one-line crew…() calls marked "crew games" (clashSync, the console's restore, fetchAnswers, liveObj,
     runningGame, lobbyBusy) and their two tiles in gamesTray. */
  var CREW_V = '20261129a', crewLoading = {};
  var CREW = { aloft: { g: 'SFA_ALOFT', f: 'sfa-aloft.js', s: 'zups', id: 'zupid', st: 'zupst', q: 'zup', n: 'All Aboard' }, splash: { g: 'SFA_SPLASH', f: 'sfa-splash.js', s: 'zwets', id: 'zwetid', st: 'zwetst', q: 'zwet', n: 'Splash Squad' } };
  function crewAssets(k, cb) {
    var G = CREW[k];
    if (window[G.g]) return cb();
    if (crewLoading[k]) { crewLoading[k].push(cb); return; }
    crewLoading[k] = [cb];
    var files = (window.SFA_CREW ? [] : ['sfa-crewkit.js']).concat([G.f]), i = 0;
    (function next() {
      if (i >= files.length) { var q = crewLoading[k]; crewLoading[k] = null; q.forEach(function (f) { try { f(); } catch (e) { console.warn(e); } }); return; }
      var fn8 = files[i++], sc8 = document.createElement('script'); sc8.src = fn8 + '?v=' + (fn8 === G.f && G.v || CREW_V); sc8.onload = next;   // a game with its own version (v) uses it
      sc8.onerror = function () { crewLoading[k] = null; SFA.toast(G.n + ' couldn\'t load. Check the connection.', 4000); };
      document.head.appendChild(sc8);
    })();
  }
  // a game over 3 minutes past its end is stale (a console that never cleared it): pages ignore it
  function crewFresh(k, L) {
    var G = CREW[k], c = L && L.lesson === LID && L.counts; if (!c || !Array.isArray(c[G.s])) return false;
    var st = MODE === 'screen' ? decRun(c[G.id]) : decRun(c[G.st]) || decRun(c[G.id]);
    return MODE === 'teach' || (Date.now() + (MODE === 'screen' ? 0 : srvSkewV || 0)) - st <= (c[G.s][1] || 300) * 1000 + 180000;
  }
  function crewSync() {
    Object.keys(CREW).forEach(function (k) {
      var G = CREW[k];
      if (window[G.g]) return window[G.g].sync();
      if ((isLive() || MODE === 'screen') && crewFresh(k, live) && !(MODE === 'student' && saving && !S.me)) crewAssets(k, function () { window[G.g].sync(); });
    });
  }
  function crewAgg() { Object.keys(CREW).forEach(function (k) { if (console_[k] && window[CREW[k].g]) window[CREW[k].g].agg(); }); }
  function crewCounts(counts) { var sp = null; Object.keys(CREW).forEach(function (k) { var M = window[CREW[k].g]; if (console_[k] && M) { M.counts(counts); sp = M.spot() || sp; } }); return sp; }
  function crewSection(p) { return Object.keys(CREW).some(function (k) { var M = window[CREW[k].g]; if (console_[k] && M) { M.section(p); return true; } return false; }); }
  function crewBusy() { return Object.keys(CREW).some(function (k) { return !!console_[k]; }); }
  function crewRestore(L) {
    Object.keys(CREW).forEach(function (k) {
      var G = CREW[k]; if (!(L && L.counts && Array.isArray(L.counts[G.s]))) return;
      if (console_.spot && console_.spot.q === G.q) console_.spot = null;
      crewAssets(k, function () { if (!window[G.g].restore(L)) pushLive(); consolePanel(); });
    });
  }
  function buildAloft(box) {
    var len = pickSel('Flight length', [[4, '4 minutes'], [5, '5 minutes'], [6, '6 minutes'], [8, '8 minutes']], SFA.store.get('teacher.aloft.mins', 5), 'teacher.aloft.mins');
    var sb = startBtn('🎈 Start All Aboard', 'Filling the balloon…', function () { crewAssets('aloft', function () { if (SFA_ALOFT.start(+len.value)) SFA.toast('All Aboard is on! Students\' screens switch within a few seconds.', 3500); else consolePanel(); }); });
    var r = H('div', 'row'); r.appendChild(len); r.appendChild(sb); box.appendChild(r);
  }
  function buildSplash(box) {
    var len = pickSel('Game length', [[4, '4 minutes'], [6, '6 minutes'], [8, '8 minutes']], SFA.store.get('teacher.splash.mins', 6), 'teacher.splash.mins');
    var sb = startBtn('💦 Start Splash Squad', 'Forming the crews…', function () { crewAssets('splash', function () { if (SFA_SPLASH.start(+len.value)) SFA.toast('Splash Squad is on! Students\' screens switch within a few seconds.', 3500); else consolePanel(); }); });
    var r = H('div', 'row'); r.appendChild(len); r.appendChild(sb); box.appendChild(r);
  }
  // crew games: 🎨 Paint the Flats (sfa-paint.js) and 🔐 Goat Lock-In (sfa-lockin.js). Bump PAINT_V / LOCKIN_V when their files change.
  var PAINT_V = '20261129a', LOCKIN_V = '20261121b';
  CREW.paint = { g: 'SFA_PAINT', f: 'sfa-paint.js', v: PAINT_V, s: 'zpts', id: 'zptid', st: 'zptst', q: 'zpt', n: 'Paint the Flats' };
  CREW.lockin = { g: 'SFA_LOCKIN', f: 'sfa-lockin.js', v: LOCKIN_V, s: 'zvlts', id: 'zvltid', st: 'zvltst', q: 'zvlt', n: 'Goat Lock-In' };
  function buildPaint(box) {
    var len = pickSel('Game length', [[4, '4 minutes'], [5, '5 minutes'], [6, '6 minutes'], [8, '8 minutes']], SFA.store.get('teacher.paint.mins', 5), 'teacher.paint.mins');
    var sb = startBtn('🎨 Start Paint the Flats', 'Drawing the map…', function () { crewAssets('paint', function () { if (SFA_PAINT.start(+len.value)) SFA.toast('Paint the Flats is on! Students\' screens switch within a few seconds.', 3500); else consolePanel(); }); });
    var r = H('div', 'row'); r.appendChild(len); r.appendChild(sb); box.appendChild(r);
  }
  function buildLockin(box) {
    var len = pickSel('Time on the clock', [[4, '4 minutes · 5 locks'], [5, '5 minutes · 5 locks'], [6, '6 minutes · 6 locks'], [8, '8 minutes · 7 locks']], SFA.store.get('teacher.lockin.mins', 6), 'teacher.lockin.mins');
    var sb = startBtn('🔐 Start Goat Lock-In', 'Locking the door…', function () { crewAssets('lockin', function () { if (SFA_LOCKIN.start(+len.value)) SFA.toast('Goat Lock-In is on! Students\' screens switch within a few seconds.', 3500); else consolePanel(); }); });
    var r = H('div', 'row'); r.appendChild(len); r.appendChild(sb); box.appendChild(r);
  }

  // crew games: 🎩 Sure Thing! (sfa-surething.js), the confidence-betting quiz show. Bump SURE_V when its file changes.
  var SURE_V = '20261121b';
  CREW.sure = { g: 'SFA_SURE', f: 'sfa-surething.js', v: SURE_V, s: 'zsrs', id: 'zsrid', st: 'zsrst', q: 'zsr', n: 'Sure Thing!' };
  function buildSure(box) {
    var nq = pickSel('Questions', [[6, '6 questions'], [7, '7 questions'], [8, '8 questions']], SFA.store.get('teacher.sure.n', 7), 'teacher.sure.n');
    var pace = pickSel('Pacing', [[0, 'I press Reveal and Next'], [30, 'Runs by itself · 30 s a question'], [45, 'Runs by itself · 45 s a question'], [60, 'Runs by itself · 60 s a question']], SFA.store.get('teacher.sure.pace', 0), 'teacher.sure.pace');
    var tg = pickSel('Full house', [[80, 'Pot pays at 80% answering'], [70, 'Pot pays at 70% answering'], [60, 'Pot pays at 60% answering']], SFA.store.get('teacher.sure.target', 80), 'teacher.sure.target');
    var sb = startBtn('🎩 Start Sure Thing!', 'Straightening the bow tie…', function () { crewAssets('sure', function () { if (SFA_SURE.start({ n: +nq.value, auto: +pace.value > 0, secs: +pace.value || 45, target: +tg.value })) SFA.toast('Sure Thing! is on. Students\' screens switch within a few seconds.', 3500); else consolePanel(); }); });
    var r = H('div', 'row'); r.appendChild(nq); r.appendChild(pace); r.appendChild(tg); r.appendChild(sb); box.appendChild(r);
  }

  /* ---------------- deck ---------------- */
  var deck, dots, counter, prevB, nextB;
  // worked examples: how many steps are showing on each slide (the console's count travels with the live lesson)
  var exN = {};
  function exFollowing(i) { return MODE !== 'teach' && live && isLive() && (MODE === 'screen' || follow) && live.slide === i; }
  function exShown(i) {
    var s = LES.slides[i], tot = (s && s.steps || []).length;
    if (exFollowing(i)) { if (live.ex && live.ex.s === i) return Math.min(tot, live.ex.n); if (MODE === 'student') return tot; }   // an older script drops the count: show every step
    return Math.min(tot, exN[i] || 0);
  }
  function exCanStep(i) { return !(MODE === 'student' && exFollowing(i)); }
  function exMore() { var s = LES.slides[cur]; return !!s && s.k === 'ex' && exCanStep(cur) && exShown(cur) < (s.steps || []).length; }
  function exStep() {
    exN[cur] = exShown(cur) + 1; upd();
    if (MODE === 'teach') { broadcast(); if (console_ && console_.on) pushLive(); }
  }
  // Redraws keep whatever a student is in the middle of typing (and where the cursor is).
  document.addEventListener('input', function (e) { if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) e.target.dataset.typed = '1'; }, true);
  function fieldKey(f) { return f.tagName + '|' + (f.getAttribute('aria-label') || f.placeholder || ''); }
  function upd() {
    if (!slideEl) return refreshDots();
    var keep = {}, act = document.activeElement, focusKey = null, sel = null;
    [].forEach.call(slideEl.querySelectorAll('input[type=text],textarea'), function (f) {
      if (f.dataset.typed) keep[fieldKey(f)] = f.value;
      if (f === act) { focusKey = fieldKey(f); try { sel = [f.selectionStart, f.selectionEnd]; } catch (e) { } }
    });
    try { slideEl._upd(); } catch (e) { }
    [].forEach.call(slideEl.querySelectorAll('input[type=text],textarea'), function (f) {
      var k = fieldKey(f);
      if (k in keep && f.value !== keep[k]) { f.value = keep[k]; f.dataset.typed = '1'; f.dispatchEvent(new Event('input')); }
      if (k === focusKey && document.activeElement !== f && slideEl.contains(f)) { try { f.focus({ preventScroll: true }); if (sel) f.setSelectionRange(sel[0], sel[1]); } catch (e) { } }
    });
    refreshDots();
  }
  function refreshDots() {
    if (!dots) return;
    [].forEach.call(dots.children, function (b, i) {
      var s = LES.slides[i];
      b.className = (i === cur ? 'cur' : i < cur ? 'seen' : '') + (s.id && mine[s.id] && mine[s.id].answer ? ' ok' : '');
    });
    if (counter) counter.textContent = (cur + 1) + ' / ' + LES.slides.length;
    var lk = locked();
    if (prevB) prevB.disabled = cur === 0 || lk;
    if (nextB) { nextB.disabled = cur === LES.slides.length - 1 || lk; nextB.textContent = exMore() ? 'Next step ▶' : 'Next ▶'; }
    if (dots) dots.style.pointerEvents = lk ? 'none' : '';
  }
  function render(i, dir, quiet) {
    i = Math.max(0, Math.min(LES.slides.length - 1, i));
    var old = slideEl;
    if (old && old.contains(document.getElementById('sfaAccount'))) document.getElementById('acctHold').appendChild(document.getElementById('sfaAccount'));
    if (i !== 0) closeWardrobe();   // the Wardrobe belongs to the first slide: moving on closes it
    cur = i; slideEl = build(LES.slides[i], i);
    if (!quiet) slideEl.classList.add('in'); if (dir < 0) slideEl.classList.add('back');
    if (old) { if (quiet) old.remove(); else { old.classList.add('out'); if (dir < 0) old.classList.add('back'); setTimeout(function () { old.remove(); }, 380); } }
    deck.appendChild(slideEl);
    fitWatch(slideEl);
    if (MODE === 'student') { SFA.store.set('les.at.' + LID, cur); setTimeout(watchTell, 600); }
    refreshDots();
    if (MODE === 'teach') consoleSlide();
    if (MODE === 'screen' && bc && !quiet) { }
  }
  // shrink a slide's text a little at a time until everything fits on the 16:9 slide (laptop and class screen; phones scroll)
  function fit(el) {
    if (!el || !el.isConnected) return;
    el.style.fontSize = '';
    if (getComputedStyle(el).position !== 'absolute') return;
    var base = parseFloat(getComputedStyle(el).fontSize), f = base;
    while (el.scrollHeight > el.clientHeight + 2 && f > base * 0.7) { f *= 0.95; el.style.fontSize = f + 'px'; }
  }
  function fitWatch(el) {
    var queued = false;
    function later() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; fit(el); }); }
    fit(el); setTimeout(function () { fit(el); }, 800);
    if (window.MutationObserver) new MutationObserver(function (ms) { if (ms.some(function (m) { return m.target.tagName !== 'TEXTAREA'; })) later(); }).observe(el, { childList: true, subtree: true, characterData: true });
  }
  window.addEventListener('resize', function () { fit(slideEl); });
  function go(i, byHand) {
    if (i === cur || i < 0 || i >= LES.slides.length) return;
    var dir = i > cur ? 1 : -1;
    if (locked() && byHand) { SFA.toast(TEACHER + ' is moving the slides for everyone right now.'); return; }
    if (MODE === 'student' && byHand && isLive() && follow && i !== live.slide) { follow = false; drawTop(); }
    if (MODE === 'screen' && byHand && bc && consoleSeen) { bc.postMessage({ t: 'nav', to: i }); return; }
    if (byHand && i === cur + 1 && exMore()) { exStep(); return; }
    render(i, dir);
  }

  /* ---------------- top bar ---------------- */
  var topChips, liveChip, acctChip, banner;
  function drawTop() {
    pinDraw(); pinBadge();
    if (!liveChip) return;
    if (MODE === 'student') {
      liveChip.hidden = !isLive();
      liveChip.className = 'chip live';
      liveChip.textContent = locked() ? 'Live: ' + TEACHER + ' is moving the slides' : follow ? 'Live with ' + TEACHER : 'Back to ' + TEACHER + '\'s slide';
      refreshDots();
      liveChip.setAttribute('aria-pressed', follow ? 'true' : 'false');
      var other = live && live.lesson !== LID && !ended(live) && Date.now() - live.at < LIVE_FRESH;
      banner.hidden = !other;
      if (other) { banner.innerHTML = ''; banner.appendChild(H('span', '', '<b>' + TEACHER + ' is teaching ' + esc(((window.SFA_LESSON_LABEL || {})[String(live.lesson).slice(1)]) || 'Lesson ' + shownNum(live.lesson)) + ' right now.</b>')); var a = H('a', 'btn primary small', 'Join it'); a.href = 'lesson.html?l=' + live.lesson.slice(1); banner.appendChild(a); }
    }
  }
  /* 🔢 A lesson with pin: true (the standalone Clash, clash.html) asks for the PIN shown on the console and the class
     screen before anything else. The PIN rides in live.counts.zpin. A student keeps it on this device until the teacher
     makes a new one. ?pin=1234 in the address fills it in. */
  function joinUrl(full) { var u = location.origin + location.pathname.replace(/lesson\.html$/, 'clash.html'); return full ? u : u.replace(/^https?:\/\//, ''); }
  function pinFresh(force) {
    var k = 'teacher.pin.' + LID, o = SFA.store.get(k, null);
    if (!force && o && o.pin >= 1000 && Date.now() - o.at < 12 * 3600 * 1000) return o.pin;
    var p; do p = 1000 + Math.floor(Math.random() * 9000); while (o && p === o.pin);
    SFA.store.set(k, { pin: p, at: Date.now() }); return p;
  }
  function livePin() { return live && live.lesson === LID && !ended(live) && live.counts && Array.isArray(live.counts.zpin) ? live.counts.zpin[0] : 0; }
  var pinBar = null, pinKey = '', pinMsg = '', pinPolled = false;
  (function () { var u = (Q.get('pin') || '').replace(/\D/g, ''); if (u.length === 4 && MODE === 'student') { SFA.store.set('les.pin.' + LID, +u); history.replaceState(null, '', location.pathname + '?l=' + N); } })();
  function pinOk() { var p = livePin(); return !LES || !LES.pin || MODE !== 'student' || (!!p && SFA.store.get('les.pin.' + LID, 0) === p); }
  function pinDraw() {
    if (!LES || !LES.pin || MODE !== 'student') return;
    if (!pinBar) { pinBar = H('div', 'gate pingate'); pinBar.hidden = true; document.body.appendChild(pinBar); }
    var ok = pinOk(), key = ok ? 'ok' : 'need:' + pinMsg;
    if (key === pinKey) return; pinKey = key;
    pinBar.hidden = ok; pinBar.innerHTML = ''; document.body.classList.toggle('pinned', !ok); if (ok) return;
    var card = H('div', 'gatecard');
    card.appendChild(H('div', 'bigicon', '⚔️'));
    card.appendChild(H('h2', '', 'Join the Lane Clash'));
    card.appendChild(H('p', 'sub', 'Type the 4-digit <b>PIN</b> on the class screen.'));
    var inp = el('input', { type: 'text', inputmode: 'numeric', maxlength: '4', autocomplete: 'off', placeholder: '0000', 'aria-label': 'Game PIN', 'class': 'pinin' });
    var go = el('button', { type: 'button', 'class': 'btn primary', text: 'Join ▶' });
    var row = H('div', 'row codebox'); row.appendChild(inp); row.appendChild(go); card.appendChild(row);
    var msg = H('p', 'state', pinMsg ? esc(pinMsg) : ''); card.appendChild(msg);
    var tryPin = function () {
      var v = inp.value.replace(/\D/g, ''); if (v.length !== 4) { msg.textContent = 'The PIN has 4 digits.'; return inp.focus(); }
      SFA.store.set('les.pin.' + LID, +v); go.disabled = true; msg.textContent = 'Checking…';
      var judge = function () {
        go.disabled = false; pinKey = '';
        if (pinOk()) { pinMsg = ''; pinDraw(); SFA.toast('You\'re in! Wait for the battle to start.', 3500); upd(); return; }
        pinMsg = livePin() ? 'That PIN doesn\'t match. Check the class screen and try again.' : 'No game is open yet. Wait for ' + TEACHER + ' to start it, then try again.';
        pinDraw();
      };
      if (!CFG.endpoint) return judge();
      post({ op: 'live' }).then(function (j) { live = j.live || null; noteLive(live); judge(); drawTop(); clashSync(); }, judge);
    };
    go.onclick = tryPin; inp.onkeydown = function (e) { if (e.key === 'Enter') tryPin(); };
    var saved = SFA.store.get('les.pin.' + LID, 0); if (saved && !pinMsg) inp.value = String(saved);
    pinBar.appendChild(card);
    setTimeout(function () { inp.focus(); }, 50);
  }
  // the class screen and the console show how to join
  function pinBadge() {
    if (!LES || !LES.pin || MODE === 'student') return;
    var b = document.getElementById('pinbadge'), p = MODE === 'teach' ? console_ && console_.pin : livePin();
    if (!b) { b = H('div', 'pinbadge'); b.id = 'pinbadge'; document.body.appendChild(b); }
    b.hidden = !p || document.body.classList.contains('clashing');
    if (p) b.innerHTML = '<span>Join at <b>' + esc(joinUrl()) + '</b></span><span class="pinbig">PIN <b>' + p + '</b></span>';
  }
  // A sign-in bar under the top bar on every slide, so students can sign in even while the teacher has locked the slides
  var signBar = null, signKey = '';
  function signDraw() {
    if (!signBar) return;
    var need = saving && (!S.me || S.status === 'signedout' || (S.credExpired && S.credExpired()));
    var key = need ? 'need' : 'ok'; if (key === signKey) return; signKey = key;
    signBar.hidden = !need; signBar.innerHTML = ''; document.body.classList.toggle('gated', need); if (!need) return;
    // a sign-in screen in front of the slides: the lesson opens once the student is in
    var card = H('div', 'gatecard');
    card.appendChild(H('div', 'bigicon', '🔑'));
    card.appendChild(H('h2', '', S.me ? 'Sign in again to keep going' : 'Sign in to join the lesson'));
    card.appendChild(H('p', 'sub', 'Type the 6-character <b>student code</b> from ' + TEACHER + '\'s email. Then the slides open.'));
    S.button(card);
    signBar.appendChild(card);
    setTimeout(function () { var i = signBar.querySelector('input'); if (i) i.focus(); }, 50);
  }
  // tell the console this student is in (once per lesson, and again after "Start fresh")
  function sayHere() {
    if (MODE !== 'student' || !saving || !S.me || (S.credExpired && S.credExpired())) return;
    var run = liveRun(), k = 'les.here.' + LID, was = SFA.store.get(k, null);
    if (was && was.sid === S.me.sid && was.run === run) return;
    SFA.store.set(k, { sid: S.me.sid, run: run });
    S.call('answer', { lesson: LID, q: 'here', kind: 'open', answer: 'joined', correct: null }).catch(function () { SFA.store.del(k); });
  }
  function acctDraw() {
    signDraw(); sayHere();
    if (!acctChip) return;
    if (!saving) { acctChip.hidden = true; return; }
    if (S.me) { acctChip.textContent = '✓ ' + first(S.me.name); acctChip.className = 'chip static'; acctChip.onclick = null; }
    else { acctChip.textContent = 'Not signed in: answers won\'t count'; acctChip.className = 'chip warn'; acctChip.onclick = function () { var i = signBar && signBar.querySelector('input'); if (i) { i.focus(); i.scrollIntoView({ block: 'nearest' }); } }; }
  }

  /* ---------------- ⚡ fast sync (sfa-relay.js): Firebase beside the Sheet, for lessons with relay: true ----------------
     The console makes a room, hands its digits out in counts.zfb and writes every live state there too; students and
     other screens follow the room and write their Clash row to it. The Sheet still carries everything, so if Firebase
     can't load (or its rules refuse), nothing changes but the speed. */
  var relay = { d: null, starting: false, fail: false, stopAns: null, stopLive: null, room: '', got: 0, ans: {}, pushT: null, aggT: null };
  function relayOn() { return !!(LES && LES.relay && window.SFA_RELAY && SFA_RELAY.on && (!window.CLIMB_MOCK || SFA_RELAY.mock)); }   // the practice backend only with a practice relay
  function relayFresh() { return !!relay.got && Date.now() - relay.got < 6000; }
  function relayHost() {
    if (relay.starting || relay.fail || relay.d || !relayOn()) return;
    relay.starting = true;
    var kept = SFA.store.get('teacher.relay.' + LID, null), keep = kept && Date.now() - kept.at < 12 * 3600000 ? kept.d : null;
    SFA_RELAY.host(keep).then(function (d) {
      relay.starting = false; relay.d = d; SFA.store.set('teacher.relay.' + LID, { d: d, at: Date.now() });
      relay.stopAns = SFA_RELAY.watchAns(d, function (rows) {
        var m = {}; rows.forEach(function (r) { var o = m[r.sid]; if (!o || r.time > o.time) m[r.sid] = { time: r.time, sid: r.sid, lesson: LID, q: 'zclash', kind: 'open', answer: r.answer, correct: '' }; });
        relay.ans = m; relay.got = Date.now();
        clearTimeout(relay.aggT); relay.aggT = setTimeout(clashAgg, 150);
      });
      pushLive(); consolePanel();
    }, function (e) { relay.starting = false; relay.fail = true; console.warn('Fast sync is off; the Sheet carries the game.', e); consolePanel(); });
  }
  // the console: every live state goes to the room as well (at most about 8 a second), stamped in server time
  function relayPush() {
    if (MODE !== 'teach' || !console_ || !console_.on || console_.offline || !relayOn()) return;
    if (!relay.d) { relayHost(); return; }
    if (relay.pushT) return;
    relay.pushT = setTimeout(function () {
      relay.pushT = null; if (!console_.on || !relay.d) return;
      var o = JSON.parse(JSON.stringify(liveObj())); o.at = Date.now() + (console_.skew || 0);
      SFA_RELAY.push(relay.d, o).catch(function () { });
    }, 120);
  }
  every(function () { if (relay.d) relayPush(); }, 2000);
  // students and other screens: follow the room named in the live state
  function relayJoin(L) {
    if (MODE === 'teach' || !relayOn() || !L || L.lesson !== LID) return;
    var d = L.counts && L.counts.zfb, room = SFA_RELAY.roomOf(d);
    if (!room || room === relay.room) return;
    if (relay.stopLive) relay.stopLive();
    relay.room = room; relay.d = d; relay.got = 0;
    relay.stopLive = SFA_RELAY.join(d, function (L2) {
      if (!L2 || L2.lesson !== LID) return;
      if (live && live.at && L2.at && L2.at < live.at - 1500 && relayFresh()) return;   // an older state arriving late
      relay.got = Date.now(); gotLive(L2);
    });
  }
  // a student's Clash row: to the room as well as the Sheet
  function relaySend(answer) {
    if (MODE !== 'student' || !relay.d || !S.me || !S.me.sid) return;
    SFA_RELAY.send(relay.d, S.me.sid, answer, new Date(Date.now() + (srvSkewV || 0)).toISOString()).catch(function () { });
  }

  /* ---------------- live: students check what the teacher is showing ---------------- */
  var pollT = null;
  function sameLive(a, beforeJson) { var b = beforeJson ? JSON.parse(beforeJson) : null; function k(x) { if (!x) return 'null'; var c = {}; Object.keys(x).forEach(function (n) { if (n !== 'at') c[n] = x[n]; }); return JSON.stringify(c); } return k(a) === k(b); }
  var polling = false, pollFails = 0, toGame = false;
  function pollLive() {
    clearTimeout(pollT);
    if (!CFG.endpoint || polling) return;   // one request at a time: switching tabs used to start extra polling loops
    if (document.visibilityState === 'hidden') { pollT = setTimeout(pollLive, 15000); return; }
    polling = true; lastPoll = Date.now();
    post({ op: 'live' }).then(function (j) {
      polling = false; pollFails = 0;
      if (relayFresh()) relayJoin(j.live || null);   // fast sync is carrying the lesson: the Sheet only checks the room
      else gotLive(j.live || null);
      pollT = setTimeout(pollLive, relayFresh() ? 10000 + Math.random() * 2000 : isLive() ? 3000 + Math.random() * 1000 : 8000 + Math.random() * 2000);
    }, function (e) {
      polling = false;
      if (/unknown op/.test(e.message)) return;   // older results script: no live mode
      pollFails++;
      pollT = setTimeout(pollLive, Math.min(20000, 5000 * pollFails) + Math.random() * 2000);
    });
  }
  // a new live state, from the Sheet's poll or from fast sync
  function gotLive(L) {
    var was = isLive(), before = JSON.stringify(live);
    live = L || null; noteLive(live);
    var dropped = MODE === 'student' ? dropOldRun() : 0;
    if (dropped) { render(isLive() && follow ? live.slide : cur, 0, true); if (dropped === 2 && before && JSON.parse(before || 'null')) SFA.toast(TEACHER + ' started the lesson fresh.', 3500); }
    if (locked()) follow = true;
    if (isLive() && follow && live.slide !== cur) render(live.slide, live.slide > cur ? 1 : -1);
    else if (sameLive(live, before) === false) upd();   // ignore the heartbeat time, so typing isn't redrawn for nothing
    if (!was && isLive()) { follow = true; SFA.toast(TEACHER + ' is live. Your screen will follow the lesson.', 3500); }
    // the teacher ended the lesson with "everyone plays the game": students who were in it move on by themselves
    if (MODE === 'student' && was && live && live.lesson === LID && ended(live) && live.counts && live.counts.zgame && LES && LES.game && LES.game.file && !toGame) {
      toGame = true; SFA.toast('Lesson over. Opening ' + LES.game.title + '…', 3000);
      setTimeout(function () { location.href = LES.game.file; }, 2500);
    }
    drawTop(); refreshDots(); if (dropped || liveRun()) sayHere();
    clashSync(); relayJoin(live);
  }
  var lastPoll = 0;
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && MODE === 'student' && Date.now() - lastPoll > 3000) pollLive(); });

  /* ---------------- class screen <-> console (same browser) ---------------- */
  var bc = null, consoleSeen = false;
  try { bc = new BroadcastChannel((window.CLIMB_MOCK ? 'sfamock-' : 'sfa-') + 'lesson-' + LID); } catch (e) { }
  function screenListen() {
    if (!bc) return;
    bc.onmessage = function (e) {
      var m = e.data || {};
      if (m.t === 'state') {
        consoleSeen = true; live = m.live; feed = m.feed; if (window.SFA_TOGETHER) SFA_TOGETHER.fromConsole(m.tg);
        if (m.slide !== cur) render(m.slide, m.slide > cur ? 1 : -1); else upd();
        clashSync();
      }
    };
    bc.postMessage({ t: 'hello' });
  }

  /* ---------------- teacher console ---------------- */
  var KEY = (window.SFA_NS || 'sfa.') + 'classkey';
  var Key = {
    get: function () { try { var s = sessionStorage.getItem(KEY); if (s) return s; var r = JSON.parse(localStorage.getItem(KEY) || 'null'); if (r && r.until > Date.now()) return r.k; } catch (e) { } return ''; },
    set: function (k, remember) { try { sessionStorage.setItem(KEY, k); if (remember) { var d = new Date(); d.setHours(23, 59, 59, 0); localStorage.setItem(KEY, JSON.stringify({ k: k, until: d.getTime() })); } } catch (e) { } },
    del: function () { try { sessionStorage.removeItem(KEY); localStorage.removeItem(KEY); } catch (e) { } }
  };
  function tpost(op, body) {
    var b = Object.assign({ op: op, teacherKey: Key.get() }, body || {});
    if (op !== 'setLive' || !console_) return post(b);
    // one console runs the live lesson: Go live claims it, and a console that has been replaced stops itself
    b.owner = liveOwner(); var claiming = !!console_.claim; if (claiming) b.claim = true;
    return post(b).then(function (j) { if (claiming) console_.claim = false; console_.owned = !!(j && j.owned); return j; }, function (e) {
      if (e.message !== 'taken') throw e;
      if (console_.on) { console_.on = false; clearTimeout(pushT); consolePanel(); liveChip.hidden = true; SFA.toast('You went live from another window or device, so this console stopped. Press Go live here to take the class back.', 7000); }
      return new Promise(function () { });   // handled: no second error message
    });
  }
  function liveOwner() {
    var k = 'sfa.liveowner.' + LID, v = '';
    try { v = sessionStorage.getItem(k) || ''; } catch (e) { }
    if (!v) { v = Date.now().toString(36) + Math.random().toString(36).slice(2, 10); try { sessionStorage.setItem(k, v); } catch (e) { } }
    return v;
  }

  function askKey(msg) {
    var main = document.querySelector('.lmain'); main.innerHTML = '';
    var inp = el('input', { type: 'password', 'class': 'num', style: 'width:22em;max-width:100%', autocomplete: 'off', 'aria-label': 'Teacher key' });
    var rem = el('input', { type: 'checkbox', id: 'remKey' });
    var b = el('button', { type: 'button', 'class': 'btn primary', text: 'Open the console', onclick: function () { Key.set(inp.value.trim(), rem.checked); location.reload(); } });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') b.click(); });
    main.appendChild(el('div', { 'class': 'card keybox' }, [
      el('h2', { text: 'Teacher key' }),
      el('p', { 'class': 'muted', text: msg || 'Paste the teacher key from the results script (Project Settings > Script properties > TEACHER_KEY). It is the same key as Class Results.' }),
      el('div', { 'class': 'row' }, [inp, b]),
      el('label', { 'for': 'remKey', style: 'display:flex;gap:8px;align-items:center;margin-top:10px' }, [rem, 'Remember on this computer until the end of today'])
    ]));
    inp.focus();
  }

  function consoleInit() {
    console_ = { on: false, lock: SFA.store.get('teacher.lesson.lock', true) !== false, reveal: {}, spot: null, timer: null, cls: SFA.store.get('teacher.lesson.cls', ''), names: true, peek: false, data: null, since: 0, picked: '', run: 0, auto: SFA.store.get('teacher.lesson.auto', true) !== false, skew: 0 };
    if (LES.pin) console_.pin = pinFresh();
    if (!CFG.endpoint) { console_.offline = true; }
    else if (!Key.get()) return askKey(), false;
    // the whiteboard: a finished stroke, undo, clear or a grid change goes to everyone; the pen mid-stroke only repaints the class screen
    if (window.SFA_WB) SFA_WB.init({ onChange: function (final) { if (final) { pushLive(); consolePanel(); } else broadcast(); } });
    var panel = H('aside', 'panel'); panel.id = 'tpanel';
    document.querySelector('.lmain').appendChild(panel);
    if (bc) bc.onmessage = function (e) { var m = e.data || {}; if (m.t === 'hello') broadcast(); if (m.t === 'nav') go(m.to, true); };
    if (!console_.offline) fetchAnswers();
    every(function () { if (!console_.offline) fetchAnswers(); }, 2500);
    // There is one live slot for the whole school. The console you pressed Go live on keeps it: an updated results script
    // refuses every other console (see tpost). If another lesson still shows up in the slot, a console left open somewhere
    // is fighting for it (an older results script can't refuse it): take the slot straight back and say where to look.
    function takenOver(L) { return !!(L && L.lesson !== LID && !ended(L)); }
    function stopHere(msg) { console_.on = false; clearTimeout(pushT); consolePanel(); liveChip.hidden = true; SFA.toast(msg, 6000); }
    function otherLabel(L) { var k = String(L.lesson).slice(1); return ((window.SFA_LESSON_LABEL || {})[k]) || 'Lesson ' + shownNum(L.lesson); }
    var warnedAt = 0;
    function reclaim(L) {
      // with an updated results script, another lesson in the slot means another console pressed Go live after this one:
      // that console has the class now, so this one stops (taking it back here made two consoles fight for the slot)
      if (console_.owned) return stopHere(otherLabel(L) + ' went live from another window or device, so this console stopped. Press Go live here to take the class back.');
      console_.claim = true; pushLive();
      if (Date.now() - warnedAt > 90000) { warnedAt = Date.now(); SFA.toast('A console for ' + otherLabel(L) + ' is still open on another tab or device and keeps going live. This console took the class back. ' + (console_.owned ? 'Close that console.' : 'Close it, or update the results script so Go live shuts it out automatically.'), 9000); }
    }
    every(function () {
      if (!console_.on) return;
      if (console_.offline) return pushLive();
      tpost('live').then(function (j) { if (!console_.on) return; if (takenOver(j.live)) reclaim(j.live); else pushLive(); }, function () { if (console_.on) pushLive(); });
    }, 120000);
    // a console left open in another tab or device must not keep the class live after you end it elsewhere
    every(function () {
      if (!console_.on || console_.offline || Date.now() - lastPush < 20000) return;
      tpost('live').then(function (j) {
        if (!console_.on || Date.now() - lastPush <= 20000) return;
        if (ended(j.live) && j.live.lesson === LID) stopHere('The live lesson was ended from another window.');
        else if (takenOver(j.live)) reclaim(j.live);
      }, function () { });
    }, 15000);
    if (!console_.offline) tpost('live').then(function (j) {
      console_.climb = j.climb || null;
      if (j.live && j.live.lesson === LID && !ended(j.live) && Date.now() - j.live.at < LIVE_FRESH) { console_.on = true; console_.claim = true; console_.reveal = j.live.reveal || {}; console_.spot = j.live.spot; if (window.SFA_WB) SFA_WB.restore(j.live.wb); console_.timer = j.live.timer; console_.since = Date.now(); console_.lock = liveLock(j.live); var r0 = decRun(j.live.counts && j.live.counts.zrun); if (r0) console_.run = r0; if (LES.pin && j.live.counts && Array.isArray(j.live.counts.zpin) && j.live.counts.zpin[0] >= 1000) { console_.pin = j.live.counts.zpin[0]; SFA.store.set('teacher.pin.' + LID, { pin: console_.pin, at: Date.now() }); } if (console_.spot && (console_.spot.q === 'zlobby' || console_.spot.q === 'zclash' || console_.spot.q === 'zboard' || console_.spot.q === 'zraid' || console_.spot.q === 'zshow' || console_.spot.q === 'zsumo' || console_.spot.q === 'zstand' || console_.spot.q === 'zduel')) console_.spot = null; crewRestore(j.live); if (hasDuel(j.live)) { var jd = j.live; duelAssets(function () { if (!SFA_DUEL.restore(jd)) pushLive(); consolePanel(); }); } if (hasStand(j.live)) { var jt = j.live; standAssets(function () { if (!SFA_STAND.restore(jt)) pushLive(); consolePanel(); }); } if (hasSumo(j.live)) { var js2 = j.live; sumoAssets(function () { if (!SFA_SUMO.restore(js2)) pushLive(); consolePanel(); }); } if (hasRaid(j.live)) { var jr = j.live; raidAssets(function () { if (!SFA_RAID.restore(jr)) pushLive(); consolePanel(); }); } if (hasBoard(j.live)) { var jb = j.live; boardAssets(function () { if (!SFA_BOARD.restore(jb)) pushLive(); consolePanel(); }); } if (hasClash(j.live)) { var jl = j.live; clashAssets(function () { if (!SFA_CLASH.restore(jl)) pushLive(); consolePanel(); }); } if (j.live.slide !== cur) render(j.live.slide, 1); pushLive(); computeFeed(); consolePanel(); }
      // opened from the Climb dashboard ("End Climb → Lesson N"): go live straight away, so students' pages move into this lesson
      else if (/[?&]golive/.test(location.search)) { console_.on = true; console_.claim = true; console_.since = Date.now(); pushLive(); consolePanel(); liveChip.hidden = false; SFA.toast('Live. Students coming from Climb join by themselves.', 4000); history.replaceState(null, '', location.pathname + location.search.replace(/&golive/, '')); }
      else consolePanel();
    }, function () { });
    // keep the Climb status line current
    every(function () { if (!console_.offline && Date.now() - lastPush > 20000) tpost('live').then(function (j) { var was = JSON.stringify(console_.climb || null); console_.climb = j.climb || null; if (JSON.stringify(console_.climb) !== was) consolePanel(); }, function () { }); }, 30000);
    return true;
  }
  // one request at a time: the Sheet can take longer than the 2.5 s between checks, and an older reply landing after a
  // newer one would make answers vanish and come back. Unchanged replies don't redraw, so buttons don't jump under the mouse.
  var fetching = 0, fetchSeq = 0, applied = 0, lastData = '';
  function fetchAnswers() {
    if (fetching && Date.now() - fetching < 10000) return;   // a slow Sheet still gets a fresh request every 10 s
    fetching = Date.now(); var my = ++fetchSeq;
    tpost('answers', { lesson: LID }).then(function (j) {
      if (my === fetchSeq) fetching = 0;
      if (my < applied) return;   // only an older reply than one already shown is dropped
      applied = my; console_.got = Date.now(); var js = JSON.stringify(j), wasErr = !!console_.err;
      console_.err = ''; if (js === lastData && !wasErr) return; lastData = js;
      console_.data = j; computeFeed(); clashAgg(); crewAgg();if (window.SFA_BOARD && console_.board) SFA_BOARD.agg(); if (window.SFA_RAID && console_.raid) SFA_RAID.agg(); if (window.SFA_SUMO && console_.sumo) SFA_SUMO.agg(); if (window.SFA_STAND && console_.stand) SFA_STAND.agg(); if (window.SFA_DUEL && console_.duel) SFA_DUEL.agg(); if (window.SFA_TOGETHER) SFA_TOGETHER.agg(); lobbyAgg(); consolePanel(); upd(); broadcast(); pushCountsIfChanged();
    },
      function (e) {
        if (my === fetchSeq) fetching = 0;
        if (my < applied) return;
        if (/teacher key/.test(e.message)) { Key.del(); askKey('That key didn\'t work. Check it and try again.'); return; }
        console_.err = /unknown op/.test(e.message) ? 'The results script needs updating before answers and live mode work: paste the new Code.gs and deploy a new version (see SETUP.md).' : 'Can\'t reach the results sheet right now. Retrying.';
        consolePanel();
      });
  }
  // answer times come from Google's clock, "Start fresh" from this laptop's: skew (server minus here, measured on every
  // live update) lines them up, so a laptop clock that runs fast can't hide the class's new answers
  function beforeRun(a) { return !!console_.run && !console_.showOld && Date.parse(a.time) < console_.run + (console_.skew || 0) - 5000; }
  function rosterIn() { var r = (console_.data && console_.data.roster) || []; return console_.cls ? r.filter(function (x) { return x.cls === console_.cls; }) : r; }
  function computeFeed() {
    var roster = rosterIn(), ids = {}, name = {};
    roster.forEach(function (r) { ids[r.sid] = 1; name[r.sid] = nice(r.name); });
    var per = {};
    questions().forEach(function (s) {
      var n = nOpts(s), p = per[s.id] = { n: 0, right: 0, counts: [], who: [], list: [], sids: {} };
      for (var i = 0; i < n; i++) { p.counts.push(0); p.who.push([]); }
      (s.more || []).forEach(function (m, j) { per[xid(s, j)] = { n: 0, right: 0, counts: [], who: [], list: [], sids: {}, extra: true }; });
    });
    var flags = {}, helps = {}, hidden = { cls: 0, fresh: 0 }, allIds = {};
    ((console_.data && console_.data.roster) || []).forEach(function (r) { allIds[r.sid] = 1; });
    ((console_.data && console_.data.answers) || []).forEach(function (a) {
      if (!ids[a.sid]) { if (allIds[a.sid] && a.q !== 'here' && a.q !== 'zflag' && !beforeRun(a)) hidden.cls++; return; }
      if (beforeRun(a)) { hidden.fresh++; return; }   // from before "Start fresh"
      if (a.q === 'zflag') { flags[a.sid] = decFlags(a.answer); return; }
      if (a.q === 'zhelpx1') { helps[a.sid] = decHelp(a.answer); return; }
      var p = per[a.q]; if (!p) return;
      p.n++; p.sids[a.sid] = 1; if (a.correct === 'yes') p.right++;
      if (p.counts.length) idxOf(a.q, a.answer).forEach(function (k) { if (k >= 0 && k < p.counts.length) { p.counts[k]++; p.who[k].push(first(name[a.sid])); } });
      p.list.push({ sid: a.sid, name: name[a.sid], answer: a.answer, correct: a.correct, time: a.time });
    });
    feed = { total: roster.length, per: per };
    console_.flags = flags; console_.helps = helps; console_.hidden = hidden;
  }
  // a student's focus-watch summary: "v1;q:left,secs,pastes,chars,copies,shots;…" → { q: { left, secs, pastes, chars, copies, shots } }
  function decFlags(v) {
    var out = {}; String(v || '').split(';').slice(1).forEach(function (part) {
      var m = /^([a-z0-9]{1,16}):([0-9,]+)$/.exec(part); if (!m) return;
      var n = m[2].split(',').map(Number);
      out[m[1]] = { left: n[0] || 0, secs: n[1] || 0, pastes: n[2] || 0, chars: n[3] || 0, copies: n[4] || 0, shots: n[5] || 0, still: n[6] || 0 };
    });
    return out;
  }
  function secsTxt(x) { return x < 60 ? x + ' s' : Math.floor(x / 60) + ' min ' + (x % 60 ? x % 60 + ' s' : ''); }
  // strong: pasted, copied the question, screenshot key. soft: left the page before answering (could be the Meet)
  function flagTxt(f) {
    var t = [];
    if (f.pastes) t.push('pasted ' + (f.chars ? f.chars + ' characters' : 'text') + (f.pastes > 1 ? ' (' + f.pastes + ' times)' : ''));
    if (f.copies) t.push('copied the question' + (f.copies > 1 ? ' ' + f.copies + ' times' : ''));
    if (f.shots) t.push('pressed a screenshot key');
    if (f.left) t.push('left the page ' + (f.left > 1 ? f.left + ' times' : 'once') + ' (' + secsTxt(f.secs).trim() + ') before answering');
    if (f.still) t.push('📱? answered right a few seconds after a long still pause');
    return t.join(', ');
  }
  function flagStrong(f) { return !!(f && (f.pastes || f.copies || f.shots)); }
  function flagShown(f) { return !!(f && (flagStrong(f) || f.secs >= 10)); }
  function broadcast() { if (bc) bc.postMessage({ t: 'state', slide: cur, live: liveObj(), feed: feed, tg: window.SFA_TOGETHER ? SFA_TOGETHER.screenData() : null }); }
  function liveObj() {
    // the results script keeps the first 60 counts keys: the run, the lock and the battle go first, the slides' tallies last
    var counts = {}, spot = console_.spot || lobbySpot();
    if (console_.run) counts.zrun = encRun(console_.run);
    if (relay.d && MODE === 'teach') counts.zfb = relay.d;
    if (console_.pin) counts.zpin = [console_.pin];
    if (console_.lock) counts.zlock = [1];
    var prs = SFA.store.get('teacher.priceScale', 0); if (prs > 0) counts.zpr = [Math.min(9999, prs)];
    if (console_.board && window.SFA_BOARD) { SFA_BOARD.counts(counts); spot = SFA_BOARD.spot(); }
    if (console_.show && window.SFA_SHOW) { SFA_SHOW.counts(counts); spot = SFA_SHOW.spot(); }
    if (console_.raid && window.SFA_RAID) { SFA_RAID.counts(counts); spot = SFA_RAID.spot(); }   // the boss, its health, the attack, the top five and the latest hits   // the Big Board: the crossword, who has which word, what's solved
    if (console_.clash && window.SFA_CLASH) { SFA_CLASH.counts(counts); spot = SFA_CLASH.spot(); }   // the battle board, the teams, shout-outs and MVPs
    if (console_.sumo && window.SFA_SUMO) { SFA_SUMO.counts(counts); spot = SFA_SUMO.spot(); }   // the matches, the ring, the roster; at the end the highlight reel
    if (console_.stand && window.SFA_STAND) { SFA_STAND.counts(counts); spot = SFA_STAND.spot(); }
    if (console_.duel && window.SFA_DUEL) { SFA_DUEL.counts(counts); spot = SFA_DUEL.spot(); }   // the fleets, the missions, the volley   // the grid: the line or the rules, where everyone stands, the scores
    var crewSp = crewCounts(counts); if (crewSp) spot = crewSp;   // crew games: All Aboard, Splash Squad
    if (window.SFA_TOGETHER) SFA_TOGETHER.counts(counts);   // Everybody In, the mural, nudges, the spin, think-pair-share
    Object.keys(console_.reveal).forEach(function (q) { if (console_.reveal[q] && feed && feed.per[q] && feed.per[q].counts.length && Object.keys(counts).length < 60) counts[q] = feed.per[q].counts; });
    return { lesson: LID, slide: cur, at: Date.now(), reveal: console_.reveal, counts: counts, spot: spot, timer: console_.timer, lock: console_.lock, auto: console_.auto, wb: window.SFA_WB ? SFA_WB.live() : null, ex: LES.slides[cur] && LES.slides[cur].k === 'ex' ? { s: cur, n: exN[cur] || 0 } : null, x: window.SFA_TOGETHER ? SFA_TOGETHER.x() : undefined, clk: console_.clash && window.SFA_CLASH && SFA_CLASH.looks ? SFA_CLASH.looks() || undefined : undefined };
  }
  var pushT = null, lastCounts = '', lastPush = 0;
  function pushLive() {
    live = liveObj(); upd(); broadcast(); relayPush(live);
    if (!console_.on || console_.offline) return;
    clearTimeout(pushT);
    pushT = setTimeout(function () { if (!console_.on) return; var L = liveObj(); lastCounts = JSON.stringify(L.counts); lastPush = Date.now(); var t0 = Date.now(); tpost('setLive', { live: L }).then(function (j) { if (j && j.live && window.SFA_TOGETHER) SFA_TOGETHER.pushed(L, j.live); if (j && j.live && j.live.at) { var sk = j.live.at - Math.round((t0 + Date.now()) / 2), moved = Math.abs(sk - (console_.skew || 0)) > 3000; console_.skew = sk; if (moved && console_.data) { computeFeed(); consolePanel(); upd(); broadcast(); } } }).catch(function (e) { SFA.toast('Couldn\'t update the class: ' + e.message, 4000); }); }, 300);
  }
  // toGame: students' pages move on to this lesson's game by themselves (counts.zgame rides along with the end marker)
  function endLive(toGame) {
    clearTimeout(pushT);
    var tries = 0, endObj = { lesson: LID, slide: cur, reveal: {}, counts: toGame ? { zend: [1], zgame: [1] } : { zend: [1] }, spot: null, timer: null, lock: false };
    live = endObj; upd(); broadcast();
    function send() {
      if (console_.on) return;   // gone live again meanwhile
      tries++;
      tpost('setLive', { live: endObj }).then(function () {
        if (tries === 1) { SFA.toast('Live lesson ended.'); setTimeout(send, 3000); }   // send it twice: an update already on its way can land after the first
      }, function (e) {
        if (console_.on) return;
        if (tries < 4) setTimeout(send, 2000 * tries); else SFA.toast('Couldn\'t end the live lesson: ' + e.message + '. Press Go live, then End live lesson again.', 6000);
      });
    }
    send();
  }
  function pushCountsIfChanged() { if (console_.on && JSON.stringify(liveObj().counts) !== lastCounts) pushLive(); }
  function consoleSlide() { if (!console_) return; console_.picked = ''; console_.peek = false; pushLive(); consolePanel(); }

  // everyone with a flag in this lesson, strongest first
  function flagSection() {
    var sec = H('div', 'sect'), fl = console_.flags || {}, nameOf = {}, rows = [];
    rosterIn().forEach(function (r) { nameOf[r.sid] = nice(r.name); });
    var slideNo = {}; LES.slides.forEach(function (s, i) { if (s.id) slideNo[s.id] = i + 1; });
    Object.keys(fl).forEach(function (sid) {
      if (!nameOf[sid]) return;
      // the phone pattern only counts when it keeps happening: 3 or more in the lesson
      var stills = Object.keys(fl[sid]).reduce(function (n, q) { return n + (fl[sid][q].still || 0); }, 0);
      Object.keys(fl[sid]).forEach(function (q) { var f = fl[sid][q]; if (slideNo[q] && (flagShown(f) || (f.still && stills >= 3))) rows.push({ sid: sid, q: q, f: f, w: (flagStrong(f) ? 1e6 : 0) + f.secs }); });
    });
    sec._n = rows.length; sec.appendChild(H('h3', '', 'Check these answers' + (rows.length ? ' (' + rows.length + ')' : '')));
    if (!rows.length) { sec.appendChild(H('p', 'muted', 'No flags yet. A student is flagged when they paste into an answer, copy a question, press a screenshot key, leave the lesson for 10 s or more before answering, or (3 or more times) answer right a few seconds after a long still pause.')); return sec; }
    rows.sort(function (a, b) { return b.w - a.w; });
    var list = H('div', 'flags');
    var ans = {}; ((console_.data && console_.data.answers) || []).forEach(function (a) { ans[a.sid + '|' + a.q] = a.answer; });
    rows.forEach(function (r) {
      var d = H('div', 'flagrow' + (flagStrong(r.f) ? ' strong' : ''));
      d.innerHTML = '<b>' + esc(nameOf[r.sid]) + '</b> · slide ' + slideNo[r.q] + ': ' + esc(flagTxt(r.f));
      var said = ans[r.sid + '|' + r.q];
      d.appendChild(H('div', 'said', said != null ? '“' + esc(String(said).slice(0, 300)) + '”' : '<i>No answer sent yet</i>'));
      list.appendChild(d);
    });
    sec.appendChild(list);
    sec.appendChild(H('p', 'muted', 'Orange: pasted, copied the question or pressed a screenshot key. Grey: left the page before answering, which can be innocent (looking at the Meet). 📱?: right a few seconds after a long still pause, listed when it happens 3 or more times in the lesson; thinking looks like this too, so ask them to explain one. Phone photos themselves can\'t be seen.'));
    return sec;
  }

  // a fold-away section whose open/closed state survives the console redrawing every few seconds
  function fold(key, title, dflt, cls) {
    var o = console_.open || (console_.open = SFA.store.get('teacher.console.open', {}) || {}), d = el('details', { 'class': 'sect fold' + (cls ? ' ' + cls : '') }), sm = el('summary');
    sm.innerHTML = '<h3>' + esc(title) + '</h3>'; d.appendChild(sm);
    var was = d.open = key in o ? o[key] : dflt;
    d.addEventListener('toggle', function () { if (d.open !== was) { was = o[key] = d.open; SFA.store.set('teacher.console.open', o); } });   // only the teacher's own clicks are remembered (on this computer)
    return d;
  }
  /* ---------- the console: status bar, running game, games tray ---------- */
  function statusBar(p) {
    var bar = H('div', 'sect cbar'), line = H('div', 'cline'), ros = rosterIn(), inS = {};
    ((console_.data && console_.data.answers) || []).forEach(function (a) { if (!beforeRun(a)) inS[a.sid] = 1; });
    var nHere = ros.filter(function (r) { return inS[r.sid]; }).length;
    line.appendChild(H('span', 'pill ' + (console_.on ? 'on' : 'off'), console_.on ? '🔴 Live · ' + Math.round((Date.now() - console_.since) / 60000) + ' min' : '⚪ Not live'));
    if (console_.data) line.appendChild(H('span', 'pill', '👋 ' + nHere + ' of ' + ros.length + ' here'));
    if (!console_.offline) { var fr2 = H('span', 'pill fresh'); fr2.id = 'fresh'; line.appendChild(fr2); }
    if (relayOn() && console_.on) line.appendChild(H('span', 'pill' + (relay.fail ? ' off' : ' on'), relay.d ? '⚡ Fast sync on' : relay.fail ? '⚠️ Fast sync off: using the Sheet' : '⚡ Fast sync starting…'));
    bar.appendChild(line);
    if (!console_.pin && LES.join) {
      var jj = H('div', 'pinjoin', '<span>Students: open the arcade and tap <b>⚔️ Join the Lane Clash</b>, or go to <b>' + esc(joinUrl()) + '</b></span>');
      var cs = el('button', { type: 'button', 'class': 'btn small', text: '📋 Copy join link' });
      cs.onclick = function () { var u = joinUrl(true); try { navigator.clipboard.writeText(u).then(function () { SFA.toast('Copied: ' + u, 3500); }, function () { window.prompt('Copy this link:', u); }); } catch (e) { window.prompt('Copy this link:', u); } };
      jj.appendChild(cs); bar.appendChild(jj);
    }
    if (console_.pin) {
      var pj = H('div', 'pinjoin', '<span>Students join at <b>' + esc(joinUrl()) + '</b></span><span class="pinbig">PIN <b>' + console_.pin + '</b></span>');
      var cp = el('button', { type: 'button', 'class': 'btn small', text: '📋 Copy link with PIN', title: 'A link that fills the PIN in for students' });
      cp.onclick = function () { var u = joinUrl(true) + '?pin=' + console_.pin; try { navigator.clipboard.writeText(u).then(function () { SFA.toast('Copied: ' + u, 3500); }, function () { window.prompt('Copy this link:', u); }); } catch (e) { window.prompt('Copy this link:', u); } };
      var np = el('button', { type: 'button', 'class': 'btn small', text: '🔄 New PIN', title: 'Students who joined with the old PIN have to type the new one' });
      np.onclick = function () { if (!window.confirm('Make a new PIN? Everyone has to type the new PIN to keep playing.')) return; console_.pin = pinFresh(true); pushLive(); consolePanel(); };
      pj.appendChild(cp); pj.appendChild(np); bar.appendChild(pj);
    }
    var row = H('div', 'row cbtns');
    var golive = function () { if (LES.freshOnLive && (!console_.run || Date.now() - console_.run > 3 * 3600000)) { console_.run = Date.now(); console_.showOld = false; computeFeed(); }   // the standalone Clash: an earlier day's students aren't "here"
      console_.on = true; console_.claim = true; console_.since = Date.now(); pushLive(); SFA.toast('Live. Students\' screens now follow your slides.'); consolePanel(); liveChip.hidden = false; };
    var endit = function () { console_.on = false; endLive(); consolePanel(); liveChip.hidden = true; };
    var fresh = function () {
      if (!window.confirm('Start this lesson fresh?\n\nEveryone goes back to slide 1, reveals and the timer are cleared, and students\' earlier answers are hidden here and cleared on their devices. Nothing is deleted from your Sheet.')) return;
      console_.run = Date.now(); console_.showOld = false;
      console_.reveal = {}; console_.spot = null; console_.timer = null; console_.picked = ''; console_.peek = false;
      if (!console_.on && !console_.offline) { console_.on = true; console_.claim = true; console_.since = Date.now(); liveChip.hidden = false; }
      computeFeed(); render(0, -1); pushLive(); consolePanel();
      SFA.toast('Fresh start. Students\' screens reset within a few seconds.', 4000);
    };
    if (!console_.on) { var gl = el('button', { type: 'button', 'class': 'btn primary', text: 'Go live' }); gl.disabled = !!console_.offline; gl.onclick = golive; row.appendChild(gl); }
    var sc = el('button', { type: 'button', 'class': 'btn', text: '📺 Class screen', title: 'Open the class screen window. Share that window, not this one.' });
    sc.onclick = function () { window.open('lesson.html?l=' + N + '&screen', 'sfa-screen-' + LID, 'width=1280,height=760'); };
    row.appendChild(sc);
    // the rarer moves live in a menu
    var mn = el('details', { 'class': 'cmenu' }), ms = el('summary', { text: console_.on ? 'End ▾' : 'More ▾' }), mb = H('div', 'cmenu-list');
    mn.appendChild(ms); mn.appendChild(mb);
    var add = function (txt, title, fn, cls) { var b2 = el('button', { type: 'button', 'class': 'btn' + (cls ? ' ' + cls : ''), text: txt, title: title }); b2.disabled = !!console_.offline; b2.onclick = function () { mn.open = false; fn(); }; mb.appendChild(b2); };
    if (console_.on) add('End live lesson', 'Students\' screens stop following you', endit);
    if (console_.on && LES.game && LES.game.file) add('End → everyone plays ' + LES.game.title, 'Ends the live lesson. Students\' pages open ' + LES.game.title + ' by themselves, signed in.', function () { console_.on = false; endLive(true); consolePanel(); liveChip.hidden = true; SFA.toast('Lesson ended. Students are moving into ' + LES.game.title + '.', 4000); }, 'primary');
    add('Start fresh', 'Back to slide 1, clear reveals, spotlight and timer, and start counting answers from now', fresh);
    row.appendChild(mn);
    bar.appendChild(row);
    // only what needs attention, one line each
    var hd = console_.hidden || {};
    if (hd.fresh && !console_.showOld) { var hf = H('p', 'state bad', hd.fresh + ' answer' + (hd.fresh > 1 ? 's' : '') + ' from before Start fresh hidden. '); hf.appendChild(el('button', { type: 'button', 'class': 'btn small', text: 'Show them', onclick: function () { console_.showOld = true; computeFeed(); consolePanel(); upd(); broadcast(); } })); bar.appendChild(hf); }
    if (hd.cls) bar.appendChild(H('p', 'state bad', hd.cls + ' answer' + (hd.cls > 1 ? 's' : '') + ' from outside Class ' + esc(console_.cls) + ' hidden (Settings: "All classes" shows them).'));
    if (console_.err) bar.appendChild(H('p', 'state bad', esc(console_.err)));
    if (console_.climb) bar.appendChild(H('p', 'state', '🧗 Climb ' + ({ open: 'is open', running: 'is running', paused: 'is paused' }[console_.climb.state] || console_.climb.state) + (console_.climb.cls ? ' (Class ' + esc(console_.climb.cls) + ')' : '') + ': finishers join this lesson. <a href="climb-teacher.html">Dashboard</a>'));
    p.appendChild(bar);
    freshTick();
  }
  // a game in progress takes the top slot
  function runningGame(p) {
    var n0 = p.children.length;
    if (console_.board && window.SFA_BOARD) SFA_BOARD.section(p);
    else if (console_.raid && window.SFA_RAID) SFA_RAID.section(p);
    else if (console_.clash && window.SFA_CLASH) SFA_CLASH.section(p);
    else if (console_.show && window.SFA_SHOW) SFA_SHOW.section(p);
    else if (console_.sumo && window.SFA_SUMO) SFA_SUMO.section(p);
    else if (console_.stand && window.SFA_STAND) SFA_STAND.section(p);
    else if (console_.duel && window.SFA_DUEL) SFA_DUEL.section(p);
    else if (crewSection(p)) { }   // crew games: All Aboard, Splash Squad
    else return false;
    for (var i = n0; i < p.children.length; i++) p.children[i].classList.add('gamerun');
    return true;
  }
  // the games: one row of tiles; a tile opens its options and a Start button. The ones that suit this slide glow.
  var GAME_MORE = {
    board: 'Every student here gets their own word in one class crossword. Right answers to review questions from earlier lessons earn letter guesses (a vowel costs two); harder questions earn more. Solved words fill in on the class screen and give free letters to the words that cross them. If every word is found, the whole class celebrates.',
    raid: 'The whole class against one boss on the class screen. Students pick a hero whose special charges as they answer; right answers hit the boss, streaks crit, and hitting together builds a class combo. The boss targets a few students (answer to dodge) and charges attacks: one question on every screen, 60% right blocks it. Five integer warm-ups first. Review uses the five lessons before this one; Exit ticket uses this lesson and records every first try for you.',
    clash: 'Team against team with the Sandy Flats characters. Fair teams from today\'s lesson, then the rules on every screen. Students answer this lesson\'s questions for coins, send characters down 3 lanes, race for power-ups on the bridges, plant defenders, send their own avatar hero once, and win free characters in team rallies.',
    sumo: 'Students are paired into teams of two (the most sure with the less sure, from today\'s answers) and their avatars put on sumo belts. Each problem: a rule like y = 2x − 3, fill a table, plot two points, draw the line, then use the line to find a point off the table. Every step earns power (half for a second try). Every 30 seconds each pair\'s power against their opponents\' becomes a sumo move on every screen: a bigger gap is a bigger push, out of the ring is a point. Three fights; after each, winners meet winners and the rest meet each other (an odd team out meets the Sumo-Bot). Problems get harder each fight: negative slopes and finding x, then fractions and rearranged rules. At the end, a highlight reel of the best moves. Options: a worked example on every screen before the first bout (y = 2x − 3 worked out step by step, for the class to watch together; it loops until the fights start, and ⏭ starts them early), and a grand final after the reel: the two students with the most power wrestle 1 v 1 while everyone else watches the match and both of their graphs live. Details shows who missed which step.',
    stand: 'Under the Pond. The grid is lava and only the points that satisfy the rule are safe. Each line round the Voice gives a line (always as a rule, never as points to copy: slope-intercept, standard form, point-slope, or horizontal or vertical) and each student taps a point, or types one (fractions allowed), on their own device; their avatar walks there. At the reveal the safe points rise as stepping stones and everyone on lava melts into a puddle and comes back as a ghost. Scoring is accuracy first: safe 100, speed up to +50 (timed on each student\'s own device), +25 for a point nobody else chose, then ×1.5 for a negative coordinate, ×2 for a fraction, ×3 for both. Then an optional inequality round: rules stack one at a time and the safe region cools to rock (points only, or elimination). A student on nothing for two rounds gets a quiet hint step on their own screen (60 points); two right with it and it switches off. You can type your own lines, and switch the hint step on or off for one student from the list of who has not answered.',
    duel: 'A battle in deep space. Two fair fleets stand on a coordinate grid, one each side of the y-axis, every student\'s avatar on a grid point. Each volley students pick a target from three enemies (easy, medium and hard lines, worth ×1, ×1.5 and ×2) and write the line from their point to it as y = mx + b (three tries, with a hint after each miss). Every right line puts a laser in their bank (up to 4) and earns coins, and the next pick comes straight away. Coins carry over between volleys and buy weapons: a mega laser, a meteor, a black hole, or the Sandy Flats wild goat, which stampedes down a line ramming every enemy on it. When the clock runs out (or once every bank is full) every laser fires at once along the line its student typed: a right line hits the target, a wrong one flies where it was aimed. Lock in sooner for a faster, stronger laser; lasers that meet clash and the stronger one wins, weakened, while two of about the same power cancel out. The briefing shows worked examples (a different line each time) and gives students a warm-up line to try. While students aim, a Needs a hand box lists who is stuck, with the problem on their screen, the answer and what they typed. Every line can be typed straight in as y = mx + b, or worked out step by step: plug the two points into the slope formula, work out the slope, plug a point into y = mx + b, then solve for b. Nothing is given away; hints use the student\'s own numbers. The final volley has no help. Help levels (equation first, step by step, step by step with extra hints) only set how a line starts and how strong the hints are; they are set from today\'s answers and move each volley; tap a student in Details to set one yourself.',
    aloft: 'The whole class flies one hot-air balloon to the Moon. Every student has their own burner: a right answer lights it for 80 seconds (it banks up to 160 s, no more), and the balloon climbs by how many burners are lit at once, not by how many answers come in, so the top few cannot carry it. A student\'s first right answer adds 8 m for everyone. A burner that has been out for a minute (or was never lit after the first 75 s) is a comeback spark when it relights: +25 m for the whole class with a banner on every screen, and bonus XP for everyone whose burner is lit, so the class wants quiet students back in. Questions are this lesson\'s, in tiers: students who have been quiet today start on the ones the class has already met; a miss gets a hint and another try, then the worked answer and an easier question. Lit burners show the student\'s avatar and name; burners that are out are anonymous sandbags, and only your console lists who is out. At the end the crew bounces about on the Moon, or parachutes down onto whatever was underneath.',
    splash: 'Crews of three or four, formed by the game with busy and quiet students mixed (a snake draft on today\'s answers; nobody is told why). Every launch needs every member: each one gets their own question at their own level, and a right answer puts their charge in the crew\'s springboard. All charged: one member (they take turns) is flung into the pond, and the pond fills. All the crews fill the same pond; make it overflow before the time runs out. A member who is done sees what each teammate is working on (the question, never the answer) and can send a hint (it crosses out a wrong choice or gives the range the number is in), or answer up to two power-up questions. A miss gets a hint and another try. Someone who has not touched their screen for 75 seconds is marked away for that launch so the crew is not stuck (you can also do it from the console); they are back in the moment they do anything, and their next charge is a comeback splash. The class screen never shows who is away or stuck.',
    show: 'Every student here walks the catwalk on the class screen and every device in the avatar they built in the Wardrobe: name, level and outfit, one after another, then a group bow.'
  };
  GAME_MORE.paint = 'The class paints one shared hex map of Sandy Flats in two to four teams (a snake draft on today\'s answers, so every team gets busy and quiet students; nobody is told why). A right answer is a paint drop, and the student chooses the tile: any empty one, a ★ landmark, or a rival\'s tile when 3 of their own team\'s tiles touch it, so teams connect to defend, surround to flip and block each other. A landmark is worth 3 and cannot be flipped, but it takes two different teammates: one starts it, another finishes it. A student\'s FIRST tile is fresh paint: it paints a neighbouring tile too, with a banner, and each team gets +3 once every one of its members has painted, so teams go looking for their quiet members. In the last minute every right answer is 2 drops. Questions are this lesson\'s, in tiers: quiet students start on the ones the class has already met; a miss gets a hint and another try. The class screen shows the live map with each painter\'s avatar on their latest tile and only ever counts who HAS painted; your console lists who has not. At the end every team gets its own award (longest chain, best comeback, most teammates involved…).';
  GAME_MORE.lockin = 'The Wild Goat has locked the whole class in the prize vault at the fair, and there is a chain of 5 to 7 locks between them and the door. Each lock needs a set number of DIFFERENT students to solve one question each (scaled to who is here, more for the last lock), and every solver\'s piece clicks into the lock on the class screen with their avatar on it, so a few fast students cannot open a lock on their own. Someone who has already added a piece can pocket one for the next lock, and after that their right answers add seconds to the clock. Two of the locks are split-clue locks: pairs of students each get half of a code on their own screen and have to find each other in the room and talk to type it in. Between locks the story moves on a line. Wrong answers get a hint and another try, never a knock-out. If the class is stuck, 💡 Give a clue sends everyone still working a hint (and shows split-clue pairs who their partner is waiting for); a lock that has been stuck for a long time starts to rust and needs fewer pieces. Late joiners can add a piece straight away. Your console lists who has added a piece, who is working and who has not started; the class screen only ever shows the pieces that are in.';
  GAME_MORE.sure = 'A quiz show hosted by Gary the goat. Everyone gets the same question at the same time (this lesson\'s questions, the way-in ones first, with the trickiest last). Each student answers, then bets on their own answer before anyone knows who is right: Careful (+2 if right, +1 "brave try" chip if wrong), Sure (+5 / −2) or ALL IN (+10 / −10). Everyone starts on 20 chips and nobody can ever drop below 10. The pot belongs to the whole class: every question it grows by up to 4 chips a head, by the share of the class that answered (right or wrong), and on a question where that share reaches the full-house target the pot pays that many chips to EVERY student. In the two comeback rounds (the middle question and the last), anyone at or under the class\'s middle stack wins double. At each reveal the screens show how the class split across the answers and how sure it was, with no names, then the answer. You press Reveal and Next, or let it run by itself. It ends with awards that spread the glory (bravest bet, best comeback, steadiest hand, most improved, the goat\'s favourite) and every avatar on stage; no ranking is ever shown. Only you see who has not answered yet.';
  function gamesTray(p, s) {
    var atEnd = !!(s && (s.k === 'exit' || s.k === 'end')), early = cur <= 3;
    var G = [
      { id: 'board', e: '🔠', n: 'Big Board', len: SFA.store.get('teacher.board.mins', 6) + ' min', sug: early, one: 'Class crossword: right answers earn letters for each student\'s word.', build: buildBoard },
      { id: 'raid', e: '👹', n: 'Boss Raid', len: SFA.store.get('teacher.raid.mins', 6) + ' min', sug: early || atEnd, one: atEnd ? 'Exit ticket: the class fights a boss with today\'s questions; you get every first try.' : 'Review: the whole class fights one boss with questions from earlier lessons.', build: buildRaid },
      { id: 'clash', e: '⚔️', n: 'Lane Clash', len: SFA.store.get('teacher.clash.mins', 5) + ' min', sug: atEnd, one: 'Team battle: answer today\'s questions for coins and send characters down 3 lanes, race for power-ups on the bridges.', build: buildClash },
      { id: 'sumo', e: '🤼', n: 'Sumo Graphing', len: '~' + Math.round(SFA.store.get('teacher.sumo.mins', 2) * 3 + 1.5) + ' min', sug: false, one: 'Pairs graph lines from rules; every 30 s their work becomes a sumo bout. Three fights, then a highlight reel.', build: buildSumo },
      { id: 'stand', e: '🌋', n: 'The Floor Is Lava', len: '~' + (function (o) { o = o || {}; var n = o.rounds || 5, t = o.secs || 25; return Math.max(2, Math.round((16 + n * (t + 22) + (o.ineq === 0 ? 0 : 11 + (o.ncon || 6) * (t + 23))) / 60)); })(SFA.store.get('teacher.lava', null)) + ' min', sug: false, one: 'The whole class on one grid. The floor is lava: only points on the line are safe. Tap or type a point; everyone on lava melts.', build: buildStand },
      { id: 'duel', e: '🚀', n: 'Laser Lines', len: '~' + Math.round(SFA.store.get('teacher.duel.rounds5', 5) * (SFA.store.get('teacher.duel.secs', 60) + 22) / 60) + ' min', sug: false, one: 'Space battle: pick an enemy, write the line to them, bank a laser. When the aiming time ends, all the lasers fire at once; harder lines score more.', build: buildDuel },
      { id: 'aloft', e: '🎈', n: 'All Aboard', len: SFA.store.get('teacher.aloft.mins', 5) + ' min', sug: atEnd, one: 'Whole class, one balloon: it climbs by how many students have a burner lit, not by who answers fastest. Quiet students coming back give everyone a boost.', build: buildAloft },
      { id: 'splash', e: '💦', n: 'Splash Squad', len: SFA.store.get('teacher.splash.mins', 6) + ' min', sug: false, one: 'Mixed crews of 3 or 4: every member has to answer their own question before the crew can launch someone into the pond. Teammates can send hints.', build: buildSplash },
      { id: 'paint', e: '🎨', n: 'Paint the Flats', len: SFA.store.get('teacher.paint.mins', 5) + ' min', sug: false, one: 'Teams paint a shared map of Sandy Flats: a right answer is a tile, placed where the student chooses. A first tile counts double, so teams want their quiet members in.', build: buildPaint },
      { id: 'lockin', e: '🔐', n: 'Goat Lock-In', len: SFA.store.get('teacher.lockin.mins', 6) + ' min', sug: atEnd, one: 'Escape room: the whole class opens a chain of locks before the clock runs out. Each lock needs pieces from different students, and some need two students to find each other and talk.', build: buildLockin },
      { id: 'sure', e: '🎩', n: 'Sure Thing!', len: '~' + SFA.store.get('teacher.sure.n', 7) + ' min', sug: atEnd, one: 'Quiz show with Gary the goat: everyone answers the same question, then bets on how sure they are. A careful bet never loses, nobody drops below 10 chips, and the class pot pays everyone when enough of the class answers.', build: buildSure },
      { id: 'show', e: '👗', n: 'Fashion show', len: '~' + Math.max(1, Math.ceil(Math.max(1, rosterIn().length) * SFA.store.get('teacher.show.secs', 5) / 60)) + ' min', sug: cur === 0, one: 'Every student\'s avatar walks the catwalk, one after another.', build: buildShow }
    ];
    if (LES.only) G = G.filter(function (g) { return g.id === LES.only; });
    var sec = H('div', 'sect games');
    sec.appendChild(H('h3', '', '🎮 Games'));
    var tiles = H('div', 'gtiles'); sec.appendChild(tiles);
    G.forEach(function (g) {
      var t = el('button', { type: 'button', 'class': 'gtile' + (g.sug ? ' sug' : '') + (console_.gamePick === g.id ? ' on' : ''), 'aria-expanded': console_.gamePick === g.id ? 'true' : 'false' });
      t.innerHTML = '<span>' + g.e + '</span><b>' + g.n + '</b><small>' + g.len + (g.sug ? ' · ⭐ suggested' : '') + '</small>';
      t.onclick = function () { console_.gamePick = console_.gamePick === g.id ? '' : g.id; consolePanel(); };
      tiles.appendChild(t);
    });
    var pick = G.filter(function (g) { return g.id === console_.gamePick; })[0];
    if (pick) {
      var sh = H('div', 'gsheet');
      sh.appendChild(H('p', 'gone', pick.one));
      var how = el('details', { 'class': 'ghow' }); how.appendChild(el('summary', { text: 'ⓘ How it works' })); how.appendChild(H('p', 'muted', GAME_MORE[pick.id])); sh.appendChild(how);
      pick.build(sh, atEnd);
      if (!console_.on) sh.appendChild(H('p', 'state', 'Go live first, then wait for students to join.'));
      sec.appendChild(sh);
    }
    p.appendChild(sec);
  }
  function startBtn(txt, busy, fn) {
    var b = el('button', { type: 'button', 'class': 'btn primary', text: txt }); b.disabled = !console_.on;
    b.onclick = function () { b.disabled = true; b.textContent = busy; console_.gamePick = ''; fn(); };
    return b;
  }
  function pickSel(label, opts, val, key) {
    var sl = el('select', { 'aria-label': label });
    opts.forEach(function (o) { var op = el('option', { value: String(o[0]), text: o[1] }); if (String(o[0]) === String(val)) op.selected = true; sl.appendChild(op); });
    if (key) sl.onchange = function () { SFA.store.set(key, +sl.value); };
    return sl;
  }
  function buildBoard(box) {
    var th = pickSel('Theme', ['⚡ Pokémon', '⚽ Sport and football', '🎮 Games and food', '📐 Maths words', '🦁 Animals', '🚀 Space', '🦸 Superheroes', '🍥 Anime', '🎵 Music', '🔬 Science lab', '🌍 Around the world', '🌊 Under the sea', '💻 Tech and the internet', '🏎️ Cars and racing'].map(function (t, i) { return [i, t]; }), SFA.store.get('teacher.board.theme', 0), 'teacher.board.theme');
    var len = pickSel('Length', [[4, '4 minutes'], [6, '6 minutes'], [8, '8 minutes']], SFA.store.get('teacher.board.mins', 6), 'teacher.board.mins');
    var sb = startBtn('🔠 Start the Big Board', 'Building the crossword…', function () { boardAssets(function () { SFA_BOARD.start(+th.value, +len.value); SFA.toast('The Big Board is on. Students\' screens switch within a few seconds.', 3500); }); });
    var r = H('div', 'row'); r.appendChild(th); r.appendChild(len); r.appendChild(sb); box.appendChild(r);
  }
  function buildRaid(box, atEnd) {
    var md = pickSel('Raid questions', [[0, '📚 Review (earlier lessons)'], [1, '🎟️ Exit ticket (this lesson)']], atEnd ? 1 : 0);
    var bs = pickSel('Boss', [[-1, '🎲 Random boss'], [0, '🤖 Glitch Golem'], [1, '🐉 The Nonlinear Hydra'], [2, '🫧 Mega Slime'], [3, '🦑 Void Kraken']], SFA.store.get('teacher.raid.boss', -1), 'teacher.raid.boss');
    var len = pickSel('Raid length', [[4, '4 minutes'], [6, '6 minutes'], [8, '8 minutes']], SFA.store.get('teacher.raid.mins', 6), 'teacher.raid.mins');
    var sb = startBtn('👹 Start the Boss Raid', 'Summoning the boss…', function () { raidAssets(function () { SFA_RAID.start(+md.value, +len.value, +bs.value); SFA.toast('Boss Raid on! Students\' screens switch within a few seconds.', 3500); }); });
    var r = H('div', 'row'); r.appendChild(md); r.appendChild(bs); r.appendChild(len); r.appendChild(sb); box.appendChild(r);
  }
  function buildClash(box) {
    var mins = LES.clashMins || [3, 5, 8], len = pickSel('Battle length', mins.map(function (m) { return [m, m + ' minute' + (m === 1 ? '' : 's')]; }), SFA.store.get('teacher.clash.mins', 5), 'teacher.clash.mins');
    var sb = startBtn('⚔️ Start a Lane Clash', 'Loading the characters and picking fair teams…', function () { clashAssets(function () { SFA_CLASH.start(+len.value).then(function () { SFA.toast('Lane Clash on! Students\' screens switch within a few seconds.', 3500); }); }); });
    var r = H('div', 'row'); r.appendChild(len); r.appendChild(sb); box.appendChild(r);
  }
  function buildSumo(box) {
    var len = pickSel('Fight length', [[1.5, '1½-minute fights'], [2, '2-minute fights'], [3, '3-minute fights']], SFA.store.get('teacher.sumo.mins', 2), 'teacher.sumo.mins');
    len.onchange = function () { SFA.store.set('teacher.sumo.mins', parseFloat(len.value)); };
    var dm = pickSel('Worked example', [[1, '👀 Worked example first (whole class)'], [0, 'No worked example']], SFA.store.get('teacher.sumo.demo', 1), 'teacher.sumo.demo');
    var fn = pickSel('Grand final', [[1, '🥇 Grand final: top two, 1 v 1'], [0, 'No grand final']], SFA.store.get('teacher.sumo.fin', 1), 'teacher.sumo.fin');
    var sb = startBtn('🤼 Start Sumo Graphing', 'Pairing up the wrestlers…', function () { sumoAssets(function () { if (SFA_SUMO.start(parseFloat(len.value), +dm.value === 1, +fn.value === 1)) SFA.toast('Sumo Graphing on! Students\' screens switch within a few seconds.', 3500); else consolePanel(); }); });
    var r = H('div', 'row'); r.appendChild(len); r.appendChild(dm); r.appendChild(fn); r.appendChild(sb); box.appendChild(r);
  }
  function buildDuel(box) {
    var len = pickSel('Aiming time', [[45, '45 seconds to aim'], [60, '1 minute to aim'], [90, '1½ minutes to aim'], [120, '2 minutes to aim'], [180, '3 minutes to aim']], SFA.store.get('teacher.duel.secs', 60), 'teacher.duel.secs');
    var rd = pickSel('Volleys', [[4, '4 volleys'], [5, '5 volleys'], [6, '6 volleys']], SFA.store.get('teacher.duel.rounds5', 5), 'teacher.duel.rounds5');
    var sb = startBtn('🚀 Start Laser Lines', 'Forming the fleets…', function () { duelAssets(function () { if (SFA_DUEL.start(+len.value, +rd.value)) SFA.toast('Laser Lines on! Students\' screens switch within a few seconds.', 3500); else consolePanel(); }); });
    var r = H('div', 'row'); r.appendChild(len); r.appendChild(rd); r.appendChild(sb); box.appendChild(r);
  }
  function buildStand(box) {
    var hold = H('p', 'muted', 'Loading the settings…'); box.appendChild(hold);
    standAssets(function () { hold.remove(); if (SFA_STAND.setup) SFA_STAND.setup(box, startBtn); });
  }
  function buildShow(box) {
    var len = pickSel('Seconds each', [[4, '4 seconds each'], [5, '5 seconds each'], [7, '7 seconds each']], SFA.store.get('teacher.show.secs', 5), 'teacher.show.secs');
    var sb = startBtn('👗 Start the fashion show', 'Starting…', function () { showAssets(function () { SFA_SHOW.start(+len.value); }); });
    var r = H('div', 'row'); r.appendChild(len); r.appendChild(sb); box.appendChild(r);
  }
  // how old the answers on screen are, so a stalled connection to the Sheet is obvious
  function freshTick() {
    var e = document.getElementById('fresh'); if (!e) return;
    var a = console_.got ? Math.round((Date.now() - console_.got) / 1000) : -1;
    e.className = 'pill fresh ' + (a >= 0 && a < 20 ? 'ok' : 'bad');
    e.textContent = a < 0 ? '… waiting for answers' : a < 20 ? '✓ answers ' + a + ' s' : '⚠ answers ' + a + ' s ago';
    e.title = a >= 20 ? 'Answers last arrived ' + a + ' seconds ago. Still trying; if this keeps growing, reload this page.' : 'How long ago the answers on this page were checked with your Sheet';
  }
  setInterval(freshTick, 1000);
  function consolePanel() {
    var p = document.getElementById('tpanel'); if (!p || !LES) return;
    pinBadge();
    var s = LES.slides[cur], keep = p.scrollTop, whoSec = null; p.innerHTML = '';
    // what's needed mid-lesson comes first: the status bar, a running game, then this slide's controls and answers
    statusBar(p);
    var running = runningGame(p);
    if (window.SFA_WB) {   // the whiteboard: draw for the class, with or without a grid
      var wbs = H('div', 'sect'), wbr = H('div', 'row'), wbOn = SFA_WB.isOpen();
      wbr.appendChild(el('button', { type: 'button', 'class': 'btn small' + (wbOn ? ' good' : ' primary'), text: wbOn ? '🖊 Whiteboard is open' : '🖊 Whiteboard', onclick: function () { SFA_WB.open(); } }));
      wbr.appendChild(H('span', 'muted', wbOn ? 'Students see it over the slide. Close the board to go back.' : 'Draw for the class on a blank board, squares or a coordinate grid.'));
      wbs.appendChild(wbr); p.appendChild(wbs);
    }

    // this slide
    var sec = H('div', 'sect now'); sec.appendChild(H('h3', '', '📍 This slide <small>· ' + (s.min || 0) + ' min planned</small>'));
    if (s.id && feed) {
      var f = feed.per[s.id], n = f ? f.n : 0, tot = feed.total || 0;
      sec.appendChild(H('div', 'nowcount', '<b>' + n + '</b> of ' + tot + ' answered' + ((s.k === 'number' || s.k === 'machine' || NEWK[s.k]) && f ? ' · <b>' + f.right + '</b> right' : '')));
      var pb = H('div', 'pbar'), bi = H('i'); bi.style.width = (tot ? 100 * n / tot : 0) + '%'; pb.appendChild(bi); sec.appendChild(pb);
      if (s.more && s.more.length) sec.appendChild(H('p', 'muted', '⭐ Going further: ' + s.more.map(function (m, j) { var q = feed.per[xid(s, j)] || { n: 0, right: 0, list: [] }; return (j === 0 ? '★ ' : j === 1 ? '★★ ' : '★★★ ') + q.n + (m.k === 'open' ? ' sent' : ' tried, ' + q.right + ' right') + (q.n && q.n <= 6 ? ' (' + q.list.map(function (r) { return first(r.name); }).join(', ') + ')' : ''); }).join(' · ')));
      var rv = console_.reveal[s.id] || 0, r2 = H('div', 'row');
      var canShow = true;
      if (nOpts(s)) r2.appendChild(el('button', { type: 'button', 'class': 'btn small' + (rv >= 1 ? ' good' : ''), text: rv >= 1 ? 'Results showing' : 'Show results to class', onclick: function () { console_.reveal[s.id] = rv >= 1 ? 0 : 1; pushLive(); consolePanel(); } }));
      else r2.appendChild(el('button', { type: 'button', 'class': 'btn small' + (rv >= 1 ? ' good' : ''), text: rv >= 1 ? 'Answers showing' : 'Show answers to class', onclick: function () { console_.reveal[s.id] = rv >= 1 ? 0 : 1; pushLive(); consolePanel(); } }));
      if ((s.k === 'poll' && s.ans != null) || s.model || s.k === 'number' || s.k === 'machine' || NEWK[s.k]) r2.appendChild(el('button', { type: 'button', 'class': 'btn small' + (rv >= 2 ? ' good' : ''), text: rv >= 2 ? 'Answer showing' : 'Reveal the answer', onclick: function () { console_.reveal[s.id] = rv >= 2 ? (canShow ? 1 : 0) : 2; pushLive(); consolePanel(); } }));
      r2.appendChild(el('button', { type: 'button', 'class': 'btn small', text: console_.peek ? 'Hide answer here' : 'Peek at answer (only here)', onclick: function () { console_.peek = !console_.peek; upd(); consolePanel(); } }));
      if (s.k === 'poll') r2.appendChild(el('button', { type: 'button', 'class': 'btn small', text: console_.names ? 'Hide names' : 'Show names', onclick: function () { console_.names = !console_.names; upd(); consolePanel(); } }));
      sec.appendChild(r2);
      if (s.warm) sec.appendChild(H('p', 'muted', 'Connection check: help anyone still under "Not answered yet".'));
      if (console_.spot && console_.spot.q === s.id) sec.appendChild(el('button', { type: 'button', 'class': 'btn small', text: 'Stop spotlight', onclick: function () { console_.spot = null; pushLive(); consolePanel(); } }));
      // answers list
      if (f && f.list.length && s.k !== 'poll' && s.k !== 'conf') {
        var al = H('div', 'alist');
        f.list.slice().sort(function (a, b) { return a.time < b.time ? 1 : -1; }).forEach(function (a) {
          var lit = console_.spot && console_.spot.q === s.id && console_.spot.text === a.answer;
          var c = H('div', 'a' + (a.correct === 'yes' ? ' ok' : a.correct === 'no' ? ' no' : '') + (lit ? ' lit' : ''));
          c.appendChild(H('b', '', esc(a.name || a.sid) + (a.correct === 'yes' ? ' ✓' : a.correct === 'no' ? ' ✗' : '') + (lit ? ' · on screen now' : '')));
          var fl = console_.flags && console_.flags[a.sid] && console_.flags[a.sid][s.id];
          if (flagStrong(fl)) { var fb2 = H('span', 'flag strong', '⚠'); fb2.title = 'Possible AI help: ' + flagTxt(fl) + '. Details under "AI-use alerts" below.'; c.firstChild.appendChild(fb2); }
          var hp = console_.helps && console_.helps[a.sid] && console_.helps[a.sid][s.id];
          if (hp) { var hb2 = H('span', 'flag ladder', '🪜'); hb2.title = helpTxt(hp); c.firstChild.appendChild(hb2); }
          c.appendChild(document.createTextNode(niceAns(s, a.answer)));
          if (s.k === 'open' || s.k === 'exit') { var rr = H('div', 'row'); rr.appendChild(el('button', { type: 'button', 'class': 'btn small', text: 'Spotlight (no name)', onclick: function () { console_.spot = { q: s.id, text: a.answer }; pushLive(); consolePanel(); } })); c.appendChild(rr); }
          al.appendChild(c);
        });
        sec.appendChild(al);
      }
      // 🪜 who opened "Help me start" on this question (every kind of question, answered yet or not)
      var hu = rosterIn().filter(function (r) { return console_.helps && console_.helps[r.sid] && console_.helps[r.sid][s.id]; });
      if (hu.length) sec.appendChild(H('p', 'muted helpline', '🪜 <b>' + hu.length + '</b> used Help me start: ' + hu.map(function (r) { var h = console_.helps[r.sid][s.id]; return esc(nice(r.name)) + ' <small>(' + h.n + (h.of ? '/' + h.of : '') + (h.frame ? ' ✍️' : '') + (f && f.sids[r.sid] ? '' : ', no answer yet') + ')</small>'; }).join(', ')));
      var not = rosterIn().filter(function (r) { return !(f && f.sids[r.sid]); });
      if (window.SFA_TOGETHER && SFA_TOGETHER.notYet(sec, s, not)) { }   // names with a nudge button and an activity dot
      else if (not.length && f && f.list.length) {
        sec.appendChild(H('h3', '', 'Not answered yet (' + not.length + ')'));
        var wd = H('div', 'who'); not.forEach(function (r) { wd.appendChild(H('span', '', esc(nice(r.name)))); }); sec.appendChild(wd);
      }
    } else if (s.k === 'play') {
      var mins = s.minutes || 10, rt = H('div', 'row');
      rt.appendChild(el('button', { type: 'button', 'class': 'btn small primary', text: console_.timer ? 'Restart ' + mins + '-minute timer' : 'Start ' + mins + '-minute timer', onclick: function () { console_.timer = { end: Date.now() + mins * 60000, total: mins * 60 }; pushLive(); consolePanel(); } }));
      if (console_.timer) rt.appendChild(el('button', { type: 'button', 'class': 'btn small', text: 'Stop timer', onclick: function () { console_.timer = null; pushLive(); consolePanel(); } }));
      sec.appendChild(rt);
    } else sec.appendChild(H('p', 'muted', s.k === 'film' ? 'Play film ' + esc((LES.film || {}).n || '') + ' on your shared screen.' : 'Nothing to collect on this slide.'));

    p.appendChild(sec);
    if (window.SFA_TOGETHER) SFA_TOGETHER.panel(p, s, running);
    if (!running) gamesTray(p, s);
    // who has signed in to this lesson (since "Start fresh")
    if (console_.data) {
      var inS = {}; ((console_.data.answers || [])).forEach(function (a) { if (beforeRun(a)) return; inS[a.sid] = 1; });
      var ros = rosterIn(), here = ros.filter(function (r) { return inS[r.sid]; }), out = ros.filter(function (r) { return !inS[r.sid]; });
      var ws = fold('who', '👋 In the lesson: ' + here.length + ' of ' + ros.length + (out.length && here.length ? ' · ' + out.length + ' not in yet' : ''), !!s.warm);
      var hw = H('div', 'who'); here.forEach(function (r) { hw.appendChild(H('span', 'in', esc(nice(r.name)))); }); if (here.length) ws.appendChild(hw);
      if (out.length && out.length < ros.length) { ws.appendChild(H('p', 'muted', 'Not in yet (' + out.length + ')')); var ow = H('div', 'who'); out.forEach(function (r) { ow.appendChild(H('span', '', esc(nice(r.name)))); }); ws.appendChild(ow); }
      else if (!here.length) ws.appendChild(H('p', 'muted', 'Nobody yet. Students appear here as soon as they type their code.'));
      whoSec = ws;
    }

    if (whoSec) p.appendChild(whoSec);
    // pick someone
    var pk = fold('pick', '🎲 Pick someone' + (console_.picked ? ': ' + console_.picked : ''), false);
    var pr = H('div', 'row');
    pr.appendChild(el('button', { type: 'button', 'class': 'btn small', text: 'Random student', onclick: function () { var r = rosterIn(); if (!r.length) return; var f2 = s.id && feed && feed.per[s.id], pool = f2 && f2.n ? r.filter(function (x) { return f2.sids[x.sid]; }) : r; console_.picked = nice(pool[Math.floor(Math.random() * pool.length)].name); consolePanel(); } }));
    pk.appendChild(pr);
    if (console_.picked) pk.appendChild(H('div', 'picked', esc(console_.picked)));
    p.appendChild(pk);

    // AI-use alerts: logged, folded away until wanted
    if (console_.data) { var fs = flagSection(), nfl = fs._n || 0, fd = fold('flags', (nfl ? '⚠️ AI-use alerts (' + nfl + ')' : 'AI-use alerts: none'), false, nfl ? 'alert' : 'quiet'); while (fs.firstChild) { if (fs.firstChild.tagName === 'H3') fs.removeChild(fs.firstChild); else fd.appendChild(fs.firstChild); } p.appendChild(fd); }
    // settings
    var st = fold('set', '⚙️ Settings', false);
    var lk = el('label', { style: 'display:flex;gap:8px;align-items:center' }), cb = el('input', { type: 'checkbox' }); cb.checked = console_.lock;
    cb.onchange = function () { console_.lock = cb.checked; SFA.store.set('teacher.lesson.lock', cb.checked); pushLive(); };
    lk.appendChild(cb); lk.appendChild(document.createTextNode('Keep everyone on my slide (students can\'t move ahead or back)')); st.appendChild(lk);
    var ak = el('label', { style: 'display:flex;gap:8px;align-items:center' }), acb = el('input', { type: 'checkbox' }); acb.checked = console_.auto;
    acb.onchange = function () { console_.auto = acb.checked; SFA.store.set('teacher.lesson.auto', acb.checked); pushLive(); consolePanel(); };
    ak.appendChild(acb); ak.appendChild(document.createTextNode('Show answers on the class screen as they come in (no names; the right answer stays hidden)')); st.appendChild(ak);
    // class filter
    var roster = (console_.data && console_.data.roster) || [], classes = [];
    roster.forEach(function (r) { if (r.cls && classes.indexOf(r.cls) < 0) classes.push(r.cls); });
    if (classes.length > 1) {
      var sel = el('select', { 'class': 'sel', 'aria-label': 'Class' }); sel.appendChild(el('option', { value: '', text: 'All classes' }));
      classes.sort().forEach(function (c) { var o = el('option', { value: c, text: 'Class ' + c }); if (c === console_.cls) o.selected = true; sel.appendChild(o); });
      sel.onchange = function () { console_.cls = sel.value; SFA.store.set('teacher.lesson.cls', sel.value); computeFeed(); if (window.SFA_TOGETHER) SFA_TOGETHER.agg(); lobbyAgg(); consolePanel();   /* the class goal, mural and line-up follow the class filter straight away */ upd(); broadcast(); pushCountsIfChanged(); };
      st.appendChild(H('p', 'muted', 'Class shown here and on the class screen:')); st.appendChild(sel);
    }

    if (window.SFA_FX) {
      var fk = el('label', { style: 'display:flex;gap:8px;align-items:center' }), fcb = el('input', { type: 'checkbox' }); fcb.checked = !SFA_FX.muted();
      fcb.onchange = function () { SFA_FX.mute(!fcb.checked); if (fcb.checked) SFA_FX.sfx('coin'); };
      fk.appendChild(fcb); fk.appendChild(document.createTextNode('🔊 Game sounds on this computer (console and class screen). Students\' devices stay silent unless they tap their own 🔇.')); st.appendChild(fk);
    }
    if (window.SFA_TOGETHER) SFA_TOGETHER.settings(st);
    p.appendChild(st);

    // outline
    var ol = fold('plan', '🗺️ Lesson plan · slide ' + (cur + 1) + ' of ' + LES.slides.length + ' · ' + LES.slides.reduce(function (t, x) { return t + (x.min || 0); }, 0) + ' min', false);
    var ul = H('ul', 'outline'), at = 0;
    LES.slides.forEach(function (x, i) {
      var b = el('button', { type: 'button', 'class': i === cur ? 'cur' : '', onclick: function () { go(i, true); } });
      var lab = x.title || x.q || x.name || x.k;
      var f3 = x.id && feed && feed.per[x.id];
      b.appendChild(H('span', '', (i + 1) + '. ' + esc(plain(lab)).slice(0, 48)));
      b.appendChild(H('span', 'm', (f3 ? f3.n + '✓ · ' : '') + at + '′'));
      at += x.min || 0;
      var li = H('li'); li.appendChild(b); ul.appendChild(li);
    });
    ol.appendChild(ul); p.appendChild(ol);
    var links = H('p', 'muted plinks', '<a href="participation.html">Participation</a> · <a href="lessons.html">All lessons</a> · <a href="climb-teacher.html">Climb</a> · <a href="trophies.html" target="_blank">🏆 Trophies</a>');
    p.appendChild(links);
    p.scrollTop = keep;
  }

  /* ---------------- start ---------------- */
  function boot() {
    var top = H('header', 'ltop');
    var brand = H('a', 'brand', 'Sandy Flats'); brand.href = MODE === 'teach' ? 'lessons.html?teach' : 'lessons.html'; top.appendChild(brand);
    top.appendChild(H('h1', 'gtitle', (LES.label || 'Lesson ' + LES.n) + ': ' + esc(LES.title) + (MODE === 'teach' ? ' · Teacher console' : '')));
    counter = H('span', 'count'); top.appendChild(counter);
    topChips = H('div', 'chips'); top.appendChild(topChips);
    liveChip = el('button', { type: 'button', 'class': 'chip live', hidden: '' });
    liveChip.onclick = function () { if (MODE === 'student') { follow = true; if (isLive()) go(live.slide); drawTop(); } };
    topChips.appendChild(liveChip);
    if (MODE === 'student') { acctChip = el('button', { type: 'button', 'class': 'chip' }); topChips.appendChild(acctChip); }
    if (MODE === 'student' && window.SFA_FX) topChips.appendChild(SFA_FX.speaker('chip'));   // game sounds: off until the student turns them on
    document.body.insertBefore(top, document.body.firstChild);
    banner = H('div', 'banner'); banner.hidden = true; top.after(banner);
    if (MODE === 'student') { signBar = H('div', 'gate'); signBar.hidden = true; document.body.appendChild(signBar); }
    pinDraw();
    var main = document.querySelector('.lmain');
    var col = H('div'); col.style.width = '100%'; col.style.display = 'flex'; col.style.flexDirection = 'column'; col.style.alignItems = 'center';
    deck = H('div', 'deck'); deck.setAttribute('aria-live', 'polite'); col.appendChild(deck);
    var nav = H('nav', 'lnav'); nav.setAttribute('aria-label', 'Slides');
    prevB = el('button', { type: 'button', 'class': 'btn', text: '◀ Back', onclick: function () { go(cur - 1, true); } });
    nextB = el('button', { type: 'button', 'class': 'btn primary', text: 'Next ▶', onclick: function () { go(cur + 1, true); } });
    dots = H('div', 'dots');
    LES.slides.forEach(function (s, i) { var b = el('button', { type: 'button', 'aria-label': 'Slide ' + (i + 1), onclick: function () { go(i, true); } }); dots.appendChild(b); });
    nav.appendChild(prevB); nav.appendChild(dots); nav.appendChild(nextB); col.appendChild(nav);
    main.appendChild(col);
    if (MODE === 'screen') document.body.appendChild(H('div', 'screenhint', 'Arrow keys change slides · F for full screen'));

    document.addEventListener('keydown', function (e) {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName)) return;
      if (document.body.classList.contains('clashing')) return;   // the battle is on: arrow keys don't move the slides underneath
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === ' ' && MODE !== 'student')) { e.preventDefault(); go(cur + 1, true); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(cur - 1, true); }
      else if ((e.key === 'f' || e.key === 'F') && MODE === 'screen') { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen(); }
    });
    document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-signin]'); if (a) { e.preventDefault(); var k = LES.slides.findIndex(function (s) { return s.k === 'signin'; }); go(k >= 0 ? k : 0, true); } });

    var start = MODE === 'student' ? Math.min(SFA.store.get('les.at.' + LID, 0) || 0, LES.slides.length - 1) : 0;
    if (MODE === 'teach' && !consoleInit()) return;
    render(start, 1);
    if (MODE === 'student') {
      if (saving) S.onChange(function () { acctDraw(); upd(); clashSync(); if (S.me && !loadMine.done) { loadMine.done = true; loadMine(); } else if (S.me && !(S.credExpired && S.credExpired())) flush(); });
      else acctDraw();
      pollLive(); watchInit();
      window.addEventListener('online', function () { flush(); watchSend(); });
      // signed in on the arcade in another tab: pick it up here
      window.addEventListener('storage', function (e) { if (e.key === 'sfa.sync.me' && e.newValue && !S.me) location.reload(); });
    }
    if (MODE === 'screen') screenListen();
    if (MODE === 'teach') { liveChip.hidden = !console_.on; liveChip.textContent = 'Live'; }
  }

  window.SFA_LESSON_API = {
    LID: LID, MODE: MODE, TEACHER: TEACHER, S: S, every: every, standV2: true, pushNow: function () { clearTimeout(pushT); var L = liveObj(); live = L; broadcast(); relayPush(L); if (!console_.on || console_.offline) return; lastCounts = JSON.stringify(L.counts); lastPush = Date.now(); var t0 = Date.now(); tpost('setLive', { live: L }).then(function (j) { if (j && j.live && j.live.at) console_.skew = j.live.at - Math.round((t0 + Date.now()) / 2); }).catch(function () { }); }, H: H, el: el, fmt: fmt, figure: figure, confetti: confetti, numOf: numOf, numTxt: numTxt, letter: letter, first: first, nice: nice, xid: xid,
    decRun: decRun, encRun: encRun, record: record, beforeRun: beforeRun, tpost: tpost, pushLive: pushLive, consolePanel: consolePanel, rosterIn: rosterIn,
    hero: HERO, trophy: trophy, fold: fold, fullLook: fullLook, gameForms: gameForms, live: function () { return live; }, isLive: isLive, saving: function () { return saving; }, mine: function () { return mine; }, LES: function () { return LES; },
    srvSkew: function () { return MODE === 'screen' ? 0 : srvSkewV || 0; }, pinOk: function () { return pinOk(); }, console_: function () { return console_; }, consoleAnswers: function () { var a = console_ && console_.data && console_.data.answers, x = Object.keys(relay.ans).map(function (k) { return relay.ans[k]; }); return x.length ? (a || []).concat(x) : a; }, relaySend: relaySend, relayFresh: function () { return relayFresh(); }, relayState: function () { return { on: relayOn(), room: relay.room || SFA_RELAY && relay.d && SFA_RELAY.roomOf(relay.d) || '', fail: relay.fail, got: relay.got }; }
  };
  window.SFA_LESSON_API.tg = { cur: function () { return cur; }, feed: function () { return feed; }, liveRun: liveRun, upd: upd, broadcast: function () { broadcast(); }, go: go, reveal: reveal, heroLv: heroLv, pushCounts: function () { pushCountsIfChanged(); },
    busy: function () { return !!(console_ && lobbyBusy()); },
    sendZ: function (id, text) { mine[id] = { answer: String(text), correct: null, sent: false, kind: 'open', run: liveRun() }; saveLocal(); flush(); } };
  /* Slide kinds from other files (sfa-ineq.js: number lines, sorting, matching, graphing on the plane). A file loaded
     after this one adds KINDS.name and sets NEWK.name = 1 so the console counts right answers and offers Show answer. */
  window.SFA_LESSON_API.kit = { KINDS: KINDS, NEWK: NEWK, H: H, fmt: fmt, plain: plain, head: head, qline: qline, tallyFor: tallyFor,
    rightSoFar: rightSoFar, retry: retry, record: record, stateLine: stateLine, helpFor: helpFor, confetti: confetti, reveal: reveal,
    peeking: peeking, onScreen: onScreen, answerGroups: answerGroups, seeded: seeded, xid: xid, saveLocal: saveLocal, locked: locked,
    numTxt: numTxt, slideEl: function () { return slideEl; }, cur: function () { return cur; } };
  window.SFA_LESSON = function (L) { LES = L; };
  var sc = document.createElement('script');
  sc.src = 'lessons/' + LID + '.js?v=20261222b';   // bump when lesson files change
  sc.onload = function () { if (!LES) return fail(); document.title = (LES.label || 'Lesson ' + LES.n) + ': ' + LES.title + ' · Sandy Flats'; libs(boot); };
  // a lesson may name extra files to load before it starts (the standalone Clash loads the Unit 3 Check's question bank).
  // A file that sets window.SFA_LESSON_POOL gives the games their questions (LES.pool) instead of the slides
  function libs(done) {
    (LES.css || []).forEach(function (h) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = h; document.head.appendChild(l); });
    var k = 0, list = LES.libs || [];
    (function next() {
      if (k >= list.length) { if (typeof window.SFA_LESSON_POOL === 'function') try { LES.pool = window.SFA_LESSON_POOL(LES) || []; } catch (e) { console.warn(e); LES.pool = []; } return done(); }
      var s2 = document.createElement('script'); s2.src = list[k++]; s2.onload = next; s2.onerror = fail; document.head.appendChild(s2);
    })();
  }
  sc.onerror = fail;
  function fail() { document.querySelector('.lmain').innerHTML = '<div class="card keybox"><h2>That lesson isn\'t here</h2><p class="muted">Go back to <a href="lessons.html">all lessons</a>.</p></div>'; }
  var tgs = document.createElement('script'); tgs.src = 'sfa-together.js?v=20261125w';
  tgs.onload = tgs.onerror = function () { document.head.appendChild(sc); };
  // ✨ sfa-fx.js: the shared effects and sound kit (window.SFA_FX), loaded first so every game can count on it
  var FX_V = '20261120f', fxs = document.createElement('script'); fxs.src = 'sfa-fx.js?v=' + FX_V;
  fxs.onload = fxs.onerror = function () { document.head.appendChild(tgs); };
  document.head.appendChild(fxs);
})();
