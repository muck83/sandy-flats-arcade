/* Shared kit for the me-elapsed Practice to 100 skills (g23/practice/me-elapsed/*.js): elapsed time, start and end
   times (3.MD.1). Exposed as window.G23MeElapsed. It holds the question makers of every family (read, tohour, minutes,
   jumps, sixty, howlong, end, start, schedule, story) so each skill file and the mixed review make the same questions,
   plus the pictures: the still clock and the start/end clock pair (G23Fig.clock from g23/clock.js, built only when
   shown, so the checker runs without a DOM) and a time line with hops (to the next o'clock, then hours, then minutes),
   drawn here as an SVG string. The tags are the lesson's (base-ten-time, past-end, count-start, cross-hour, hour-next,
   minute-marks, ampm), plus slip and one-way for practice; each has a short, kind tip to the child.
   Levels follow PRACTICE-BRIEF.md: level 1 (score 0-39) shows the model, level 2 (40-69) puts it behind a reveal button,
   level 3 (70-89) is words and symbols only (reading a clock at level 3 is done from a description of the hands), level
   4 (90-100, gold) uses contexts and harder forms (to the minute, across midday with a.m. and p.m., hours and minutes).
   After a miss, explain.fig brings the model back. Every time is kept as minutes after midnight; the clock never passes
   12 to 1 in a question that subtracts times, so the "hour of 100 minutes" answers are always real numbers.
   fam[x].make(lv, R) -> question; fam[x].board(q, R) -> worked example on different times of the same kind;
   fam[x].audit(q) -> '' or what is wrong. Our own wording: no IXL text. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function modelFor(lv) { return lv === 1 ? 'shown' : lv === 2 ? 'reveal' : 'none'; }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  var NAMES = ['Noura', 'Omar', 'Ji-woo', 'Mateo', 'Aisha', 'Sofia', 'Yousef', 'Priya', 'Kwame', 'Lina', 'Hiro', 'Fatima', 'Leo', 'Amara', 'Ravi', 'Zainab', 'Chen', 'Maya', 'Arjun', 'Daniel', 'Faisal', 'Reem'];
  function twoNames(R) { var a = pick(NAMES, R), b; do { b = pick(NAMES, R); } while (b === a); return [a, b]; }

  /* ---------- times as minutes after midnight ---------- */
  function two(m) { return (m < 10 ? '0' : '') + m; }
  function at(h, m, ap) { return (h % 12 + (ap === 'pm' ? 12 : 0)) * 60 + m; }
  function parts(t) { t = ((t % 1440) + 1440) % 1440; var H = Math.floor(t / 60); return { h: H % 12 || 12, m: t % 60, ap: H < 12 ? 'am' : 'pm' }; }
  function apS(ap) { return ap === 'am' ? ' a.m.' : ap === 'pm' ? ' p.m.' : ''; }
  function TT(t, ap) { var p = parts(t); return p.h + ':' + two(p.m) + (ap ? apS(p.ap) : ''); }
  function swapAp(t) { var p = parts(t); return p.h + ':' + two(p.m) + apS(p.ap === 'am' ? 'pm' : 'am'); }
  function cfgT(t) { var p = parts(t); return p.h + ':' + two(p.m) + ' ' + p.ap; }
  function hm(h, m) { var a = []; if (h) a.push(h + (h === 1 ? ' hour' : ' hours')); if (m || !h) a.push(m + (m === 1 ? ' minute' : ' minutes')); return a.join(' '); }
  function dur(n) { return hm(Math.floor(n / 60), n % 60); }
  function short(n) { return n % 60 === 0 ? n / 60 + (n === 60 ? ' hour' : ' hours') : n + ' min'; }
  // "time as ordinary numbers": 11:15 − 9:40 worked like 1115 − 940 = 175, read as 1 hour 75 minutes
  function base10(s, e) { var a = parts(s), b = parts(e), n = (b.h * 100 + b.m) - (a.h * 100 + a.m); return { h: Math.floor(n / 100), m: n % 100, n: n }; }
  // the borrowed hour turned into 60 minutes, but not taken off the hours: 11:15 − 9:40 = 2:35
  function noTake(s, e) { var a = parts(s), b = parts(e); return { h: b.h - a.h, m: b.m + 60 - a.m }; }
  // the jumps a student makes: to the next o'clock, then whole hours (one hop), then the minutes left
  function hopsFwd(s, e) {
    var out = [], t = s, first = Math.min((60 - s % 60) % 60, e - s);
    if (first) { out.push([t, t + first]); t += first; }
    var H = Math.floor((e - t) / 60); if (H) { out.push([t, t + 60 * H]); t += 60 * H; }
    if (e > t) out.push([t, e]);
    return out;
  }
  // working back from the end: to the o'clock before it, then whole hours, then the minutes left
  function hopsBack(e, s) {
    var out = [], t = e, first = Math.min(e % 60, e - s);
    if (first) { out.push([t, t - first]); t -= first; }
    var H = Math.floor((t - s) / 60); if (H) { out.push([t, t - 60 * H]); t -= 60 * H; }
    if (t > s) out.push([t, s]);
    return out;
  }
  function hopLab(h) { var d = Math.abs(h[1] - h[0]); return (h[1] < h[0] ? '−' : '+') + short(d); }
  // a clock-face hour that never wraps from 12 to 1 between s and e (so base10 stays a real subtraction)
  function noWrap(s, e) { var a = parts(s), b = parts(e); return b.h > a.h || (b.h === a.h && b.m >= a.m && e - s < 60); }
  // a start time in the school day: 7 to 11 in the morning or 1 to 4 in the afternoon
  function dayTime(R, step, mLo, mHi) {
    var ap = R() < 0.55 ? 'am' : 'pm', h = ap === 'am' ? ri(7, 11, R) : ri(1, 4, R), m;
    do { m = ri(mLo == null ? 1 : mLo, mHi == null ? 59 : mHi, R); } while (step === 5 ? m % 5 !== 0 : step === 1 ? m % 5 === 0 : false);
    return at(h, m, ap);
  }
  function say(t) { return t.replace(/(\d) min\b/g, '$1 minutes').replace(/\+/g, 'plus ').replace(/−/g, 'minus ').replace(/→/g, ' to ').replace(/ = /g, ' equals '); }

  /* ---------- pictures (HTML strings; nodes are built only when shown) ---------- */
  var styled = false;
  function style() {
    if (styled || typeof document === 'undefined') return; styled = true;
    var s = document.createElement('style');
    s.textContent = '.elx{width:100%;max-width:560px;margin:0 auto;text-align:center}.elx .ck{background:transparent;border:0;padding:2px}' +
      '.elx .ck-figpair{gap:8px}.elx .ck-figpair .ck-fg{width:min(140px,34vw)}.elx .ck-still.ck-read .ck-face{width:min(210px,50vw)}' +
      '.elx .el-tl{display:block;width:100%;height:auto;max-width:560px;margin:0 auto}.elx .el-cap{margin:2px 0;font-weight:800;font-size:17px;color:var(--nav,#1D4E80)}' +
      '.elx .el-rows{display:grid;gap:4px;text-align:left;max-width:460px;margin:0 auto}.elx .el-row{background:var(--paper,#fff);border:2px solid var(--line,#D5DCE4);border-radius:12px;padding:4px 10px;font-weight:800;font-size:17px}' +
      '.elx .el-row small{display:block;font-weight:700;font-size:15px;color:#6B4608}' +
      '@media (max-width:520px){.elx .ck-figpair .ck-fg{width:min(112px,29vw)}.elx .ck-still.ck-read .ck-face{width:min(160px,42vw)}.elx .ck-fg figcaption{font-size:13px}.elx .el-row{font-size:15px;padding:2px 8px}.elx .el-row small{font-size:13px}}';
    document.head.appendChild(s);
  }
  function box(h) { style(); var d = document.createElement('div'); d.className = 'elx'; d.innerHTML = h; return d; }
  function val(h) { return typeof h === 'function' ? h() : h || ''; }
  function html(h) { return { node: function () { return box(val(h)); } }; }
  // main stays; the model appears under it (or replaces it, swap) when the button is tapped
  function reveal(main, model, label, swap) {
    return { node: function () {
      var b0 = box(val(main)), b = document.createElement('button');
      b.type = 'button'; b.className = 'g23-toolbtn el-reveal'; b.style.marginTop = '4px'; b.textContent = '👀 ' + label;
      b.onclick = function () { b.remove(); if (swap) { b0.innerHTML = val(model); return; } var m = document.createElement('div'); m.innerHTML = val(model); b0.appendChild(m); };
      b0.appendChild(b); return b0;
    } };
  }
  function setFig(q, main, model, label, swap) {
    q.fig = q.model === 'shown' ? html(function () { return swap ? val(model) : val(main) + val(model); }) : q.model === 'reveal' ? reveal(main, model, label, swap) : main ? html(main) : null;
  }
  function clockH(h, m, labels) { return window.G23Fig && G23Fig.clock ? G23Fig.clock(h, m, { labels: labels ? 'show' : 'hide' }) : ''; }
  function pairH(s, e) { return window.G23Fig && G23Fig.clock ? G23Fig.clock({ mode: 'elapsed', ampm: true, start: cfgT(s), end: cfgT(e) }) : ''; }
  function capH(t) { return '<p class="el-cap">' + t + '</p>'; }
  // a time line: o = { s, e, hops: [[from, to]], endQ, startQ, minor, labels: false hides hop sizes }
  function tlH(o) {
    var pts = [o.s, o.e].concat((o.hops || []).reduce(function (a, h) { return a.concat(h); }, [])).filter(function (x) { return x != null; });
    var lo = Math.floor(Math.min.apply(null, pts) / 60) * 60, hi = Math.ceil(Math.max.apply(null, pts) / 60) * 60; if (hi <= lo) hi = lo + 60;
    var hops = o.hops || [], W = typeof window !== 'undefined' && window.innerWidth && window.innerWidth < 520 ? 400 : 560, pad = 34, y0 = hops.length ? 76 : 26, H = y0 + 50, X = function (t) { return pad + (t - lo) / (hi - lo) * (W - 2 * pad); };
    var minor = o.minor || (hi - lo <= 120 ? 5 : 15), out = '<svg class="el-tl" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="A time line">';
    var tx = function (x, y, s, st) { return '<text x="' + x.toFixed(1) + '" y="' + y + '" style="font:900 17px \'Nunito Sans\',system-ui,sans-serif;text-anchor:middle;' + (st || 'fill:#56606E') + '">' + s + '</text>'; };
    out += '<line x1="' + (pad - 12) + '" y1="' + y0 + '" x2="' + (W - pad + 12) + '" y2="' + y0 + '" style="stroke:#1F2A37;stroke-width:3;stroke-linecap:round"/>';
    // the o'clock numbers are written last, with a white halo, so a start or end marker passing behind them leaves them readable
    var hours = '', halo = 'paint-order:stroke;stroke:#fff;stroke-width:5px;stroke-linejoin:round;';
    for (var t = lo; t <= hi; t += minor) { var big = t % 60 === 0, x = X(t); out += '<line x1="' + x.toFixed(1) + '" y1="' + (y0 - (big ? 10 : 5)) + '" x2="' + x.toFixed(1) + '" y2="' + (y0 + (big ? 10 : 5)) + '" style="stroke:' + (big ? '#1F2A37;stroke-width:3' : '#7A8490;stroke-width:1.5') + '"/>'; if (big) hours += tx(x, y0 + 28, TT(t), halo + 'fill:#56606E'); }
    var span = function (t, txt, right) { var x = X(t), w = txt.length * 9, anchorEnd = !right && x - 6 - w >= 0, xx = anchorEnd ? x - 6 : Math.min(x + 6, W - w - 2); return { x: x, xx: xx, end: anchorEnd, l: anchorEnd ? xx - w : xx, r: anchorEnd ? xx : xx + w }; };
    var flag = function (t, txt, col, right, dy) { var p = span(t, txt, right); dy = dy || 0; return '<line x1="' + p.x.toFixed(1) + '" y1="' + (y0 - 4) + '" x2="' + p.x.toFixed(1) + '" y2="' + (y0 + 34 + dy) + '" style="stroke:' + col + ';stroke-width:2.5;stroke-dasharray:3 3"/><text x="' + p.xx.toFixed(1) + '" y="' + (y0 + 46 + dy) + '" style="font:900 16px \'Nunito Sans\',system-ui,sans-serif;fill:' + col + ';text-anchor:' + (p.end ? 'end' : 'start') + '">' + txt + '</text>'; };
    var sTxt = 'Start ' + (o.startQ ? '?' : TT(o.s)), eTxt = 'End ' + (o.endQ ? '?' : TT(o.e));
    if (o.s != null) out += flag(o.s, sTxt, '#254761', false);
    // when the start and the end are close at one edge, the end's label goes a row lower (the picture grows to fit)
    if (o.e != null) { var a1 = o.s != null && span(o.s, sTxt, false), a2 = span(o.e, eTxt, true), low = a1 && a2.l < a1.r + 6 && a2.r > a1.l - 6; out += flag(o.e, eTxt, '#2E7D4F', true, low ? 18 : 0); if (low) out = out.replace('viewBox="0 0 ' + W + ' ' + H + '"', 'viewBox="0 0 ' + W + ' ' + (H + 18) + '"'); }
    var lastR = -1e9, lastY = 0, lastL = 1e9;
    hops.forEach(function (h) {
      var x1 = X(h[0]), x2 = X(h[1]), mid = (x1 + x2) / 2, g = Math.min(46, 12 + Math.abs(x2 - x1) * 0.3), big = Math.abs(h[1] - h[0]) >= 60;
      var lw = (o.labels === false ? 1 : hopLab(h).length) * 9 + 6, ly = y0 - g - 6, l0 = mid - lw / 2, r0 = mid + lw / 2;
      if ((l0 < lastR && r0 > lastL) && Math.abs(ly - lastY) < 18) ly = Math.min(ly, lastY) - 18;
      if (ly < 14) ly = 14;
      lastL = l0; lastR = r0; lastY = ly;
      out += '<path d="M' + x1.toFixed(1) + ' ' + y0 + ' Q' + mid.toFixed(1) + ' ' + (y0 - 2 * g).toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y0 + '" style="fill:none;stroke-width:3.5;stroke-linecap:round;stroke:' + (big ? '#B3261E' : '#D5A24D') + '"/>';
      out += tx(mid, ly, o.labels === false ? '?' : hopLab(h), halo + 'fill:#6B4608');  // (halo: a neighbouring hop's arc may pass behind it)
    });
    return out + hours + '</svg>';
  }
  // the jumps written out: 9:55 → +5 min → 10:00 → +45 min → 10:45 (used for schedules)
  function stripT(s, e) { return hopsFwd(s, e).map(function (h, i) { return (i ? '' : TT(h[0])) + ' → ' + hopLab(h) + ' → ' + TT(h[1]); }).join(''); }

  /* ---------- tags and tips ---------- */
  function finish(q, det, tips) {
    q.text = q.text.replace(/\.\./g, '.'); if (q.explain) q.explain.steps = q.explain.steps.map(function (x) { return x.replace(/\.\./g, '.'); });
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; var t = det(v); return t && tips[t] ? t : 'slip'; };
    q.tip = function (tag) { return tips[tag] || tips.slip || ''; };
    q.tips = tips; q.tools = []; q.say = q.say || say(q.text);
    return q;
  }
  function choiceQ(q, opts, R, keep) { // opts: [{ t, ok, tag }]
    opts = keep ? opts : shuffle(opts, R); q.input = 'choice'; q.choices = opts.map(function (o) { return String(o.t); }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true); q.opts = opts;
    return function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
  }
  // the level rules: level 1 shows the model, level 2 hides it behind a button, level 3 has no picture; a miss always brings a picture back
  function levelAudit(q, needsModel) {
    if (!q.explain || !q.explain.fig) return 'no model after a miss';
    if (needsModel && q.lv === 1 && (q.model !== 'shown' || !q.fig)) return 'level 1 should show the model';
    if (needsModel && q.lv === 2 && (q.model !== 'reveal' || !q.fig)) return 'level 2 should hide the model behind a button';
    if (q.lv === 3 && q.fig && !q.figIsQuestion) return 'level 3 should be symbols only';
    if (q.explain.steps.some(function (s) { return s.length > 90; })) return 'a worked step is too long for a phone';
    return '';
  }
  var CTX_LONG = [
    ['The bus home leaves AISR at ', ' and arrives at ', '. How long is the ride?', 'How many minutes is the ride?'],
    ['The class trip to the National Museum leaves at ', ' and is back at ', '. How long is the trip?', 'How many minutes is the trip?'],
    ['Art club starts at ', ' and finishes at ', '. How long is art club?', 'How many minutes is art club?'],
    ['@ reads from ', ' to ', '. How long is that?', 'How many minutes does @ read?'],
    ['A swimming lesson at a summer camp in London runs from ', ' to ', '. How long is it?', 'How many minutes is the lesson?'],
    ['Friday family time at the park lasts from ', ' to ', '. How long is that?', 'How many minutes is that?'],
    ['@\'s football practice in Riyadh starts at ', ' and ends at ', '. How long is practice?', 'How many minutes is practice?'],
    ['A football match in Madrid kicks off at ', ' and ends at ', '. How long is the match?', 'How many minutes is the match?']
  ];
  var EVENTS = ['Lunch', 'Swimming', 'The school play', 'Science club', 'The drive to Grandma\'s house', 'Story time', 'A visit to the souq', 'The library visit', 'Football practice', 'A film at home'];

  /* ================= READ: the time to the minute, from the hour the short hand has passed ================= */
  function marksOff(m) { var up = (Math.floor(m / 5) + 1) * 5 + m % 5; return up < 60 ? up : Math.floor(m / 5) * 5 - m % 5; }
  function hourWords(h, m) { var n = h % 12 + 1; return m < 20 ? 'just past the ' + h : m < 40 ? 'between the ' + h + ' and the ' + n : 'between the ' + h + ' and the ' + n + ', close to the ' + n; }
  function longWords(m) { var k = Math.floor(m / 5), r = m % 5; return r + (r === 1 ? ' small mark' : ' small marks') + ' past the ' + (k || 12); }
  function readMake(lv, R) {
    var ap = lv === 4 ? pick(['am', 'pm'], R) : null, h = ap === 'am' ? ri(6, 11, R) : ap === 'pm' ? ri(1, 8, R) : ri(1, 12, R), m;
    do { m = ri(1, 59, R); } while (m % 5 === 0 || (m < 30 && R() < 0.6));
    var hn = h % 12 + 1, mm = marksOff(m), A = apS(ap), right = h + ':' + two(m) + A;
    var q = { fam: 'read', lv: lv, claim: 'read1', kind: lv === 3 ? 'read-words' : 'read-clock', h: h, m: m, ap: ap, model: modelFor(lv), key: 'rd-' + h + '-' + m + '-' + lv };
    var opts = [{ t: right, ok: true }, { t: hn + ':' + two(m) + A, tag: 'hour-next' }, { t: h + ':' + two(mm) + A, tag: 'minute-marks' }];
    if (ap) opts.push({ t: h + ':' + two(m) + apS(ap === 'am' ? 'pm' : 'am'), tag: 'ampm' });
    var det = choiceQ(q, opts, R);
    var nm = pick(NAMES, R), when = ap === 'am' ? 'in the morning' : 'in the afternoon';
    q.text = lv === 3 ? 'The short hand is ' + hourWords(h, m) + '. The long hand is ' + longWords(m) + '. What time is it?'
      : lv === 4 ? pick([nm + ' looks at the clock ' + when + '.', 'The class lines up ' + when + '.', nm + '\'s family has a snack ' + when + '.'], R) + ' What time is it?'
      : 'What time does the clock show?';
    if (lv === 1) q.fig = html(function () { return clockH(h, m, true); });
    else if (lv === 2) q.fig = reveal(function () { return clockH(h, m, false); }, function () { return clockH(h, m, true); }, 'Show me the minute numbers', true);
    else if (lv === 4) { q.fig = html(function () { return clockH(h, m, false); }); q.figIsQuestion = true; }
    var k = Math.floor(m / 5);
    q.explain = { steps: ['The short hand has passed the ' + h + ' but not the ' + hn + ', so the hour is ' + h + '.',
      k ? 'Long hand: count by fives to ' + k * 5 + ', then the small marks: ' + m + '.' : 'Long hand: ' + m + ' small marks past the 12.', 'It is ' + right + '.'], fig: html(function () { return clockH(h, m, true); }) };
    return finish(q, det, {
      'hour-next': 'The short hand is near the ' + hn + ', but it has not passed it yet. Read the number it has passed: ' + h + '.',
      'minute-marks': 'Count by fives to the number just before the long hand, then count on the small marks.',
      ampm: 'Times in the morning are a.m. and times in the afternoon are p.m.',
      slip: 'Look at the short hand for the hour, then count the long hand by fives and small marks.'
    });
  }
  function readAudit(q) {
    if (q.choices[q.ans] !== q.h + ':' + two(q.m) + apS(q.ap)) return 'read answer';
    if (q.lv === 4 && !q.fig) return 'gold should show the clock';
    if (q.lv === 3 && q.fig) return 'level 3 reads from words';
    return levelAudit(q, true);
  }

  /* ================= TOHOUR: minutes to the next o'clock (the first jump) ================= */
  function tohourMake(lv, R) {
    var form = lv === 4 ? pick(['minute', 'within', 'ctx'], R) : 'five', s, e;
    if (form === 'within') { do { s = dayTime(R, 1, 31, 54); } while (s % 60 > 54); e = s + ri(3, 9, R); if (e % 5 === 0) e++; if (e % 60 >= 59 || Math.floor(e / 60) !== Math.floor(s / 60)) e = s + 3; }
    else { s = dayTime(R, form === 'five' ? 5 : 1, form === 'five' ? 5 : 31, 59); e = Math.ceil((s + 1) / 60) * 60; }
    var ans = e - s, b10 = base10(s, e).n, ctxP = pick([['Handwashing starts at ', '. Lunch is at ', '.'], ['@ starts tidying up at ', '. The bell rings at ', '.'], ['The class starts a quiz at ', '. It must stop at ', '.']], R), nm = pick(NAMES, R);
    var q = { fam: 'tohour', lv: lv, claim: 'jumps', kind: 'tohour-' + form, s: s, e: e, ans: ans, places: ['t', 'o'], model: modelFor(lv), key: 'th-' + s + '-' + e + '-' + lv };
    q.text = form === 'ctx' ? (ctxP[0] + TT(s) + ctxP[1] + TT(e) + ctxP[2]).replace('@', nm) + ' How many minutes is that?' : 'How many minutes from ' + TT(s) + ' to ' + TT(e) + '?';
    var line = function (lab) { return function () { return tlH({ s: s, e: e, hops: [[s, e]], minor: form === 'five' ? 5 : 1, labels: lab }); }; };
    setFig(q, '', function () { return capH('Count the minutes on the time line:') + line(false)(); }, 'Show me a time line');
    q.explain = { steps: form === 'within' ? ['Count the jumps, not the start minute.', 'From ' + TT(s) + ': ' + Array.apply(null, Array(Math.min(ans, 9))).map(function (_, i) { return parts(s + i + 1).m; }).join(', ') + '.', 'That is ' + ans + ' minutes.']
      : ['An hour has 60 minutes.', 'From :' + two(s % 60) + ' to the o\'clock is 60 − ' + s % 60 + ' = ' + ans + '.', 'So it is ' + ans + ' minutes to ' + TT(e) + '.'], fig: html(line(true)) };
    return finish(q, function (v) { if (v === b10 && b10 !== ans) return 'base-ten-time'; if (Math.abs(v - ans) === 1) return 'count-start'; return 'slip'; }, {
      'base-ten-time': 'An hour has 60 minutes, not 100. Count on from :' + two(s % 60) + ' to 60.',
      'count-start': 'So close! Count the jumps, not the minute you start on.',
      slip: 'Count on from ' + TT(s) + ' to ' + TT(e) + ', by fives and then ones.'
    });
  }
  function tohourAudit(q) {
    var a = parts(q.s), b = parts(q.e), want = q.kind === 'tohour-within' ? b.m - a.m : 60 - a.m;
    if (q.kind !== 'tohour-within' && b.m !== 0) return 'end is not an o\'clock';
    if (q.ans !== want) return 'tohour answer';
    return levelAudit(q, true);
  }

  /* ================= MINUTES: how many minutes across one o'clock (under 100) ================= */
  function minutesSE(R, step) {
    for (var g = 0; g < 200; g++) {
      var s = dayTime(R, step, step === 5 ? 15 : 21, 58), e = s + ri(15, 95, R);
      if (step === 5) e = Math.round(e / 5) * 5;
      var a = parts(s), b = parts(e);
      if (b.m !== 0 && e - s < 100 && Math.floor(e / 60) === Math.floor(s / 60) + 1 && noWrap(s, e)) return [s, e];
    }
    return [at(10, 50, 'am'), at(11, 20, 'am')];
  }
  function minutesMake(lv, R, ctx) {
    var se = minutesSE(R, lv === 4 ? 1 : 5), s = se[0], e = se[1], ans = e - s, b10 = base10(s, e).n, c = pick(CTX_LONG, R), nm = pick(NAMES, R);
    var q = { fam: 'minutes', lv: lv, claim: 'sixty', kind: 'minutes' + (lv === 4 ? '-ctx' : ''), s: s, e: e, ans: ans, places: ['t', 'o'], model: modelFor(lv), key: 'mi-' + s + '-' + e + '-' + lv };
    q.text = lv === 4 || ctx ? (c[0] + TT(s) + c[1] + TT(e) + '. ' + c[3]).replace(/@/g, nm) : 'How many minutes from ' + TT(s) + ' to ' + TT(e) + '?';
    var hs = hopsFwd(s, e), line = function () { return tlH({ s: s, e: e, hops: hs }); };
    setFig(q, '', function () { return capH('Jump to the o\'clock, then on:') + line(); }, 'Show me the jumps');
    q.explain = { steps: ['Jump to the o\'clock: ' + TT(s) + ' to ' + TT(hs[0][1]) + ' is ' + (hs[0][1] - s) + ' minutes.', 'Then ' + TT(hs[0][1]) + ' to ' + TT(e) + ' is ' + (e - hs[0][1]) + ' minutes.', (hs[0][1] - s) + ' + ' + (e - hs[0][1]) + ' = ' + ans + ' minutes.'], fig: html(line) };
    return finish(q, function (v) { if (v === b10) return 'base-ten-time'; if (Math.abs(v - ans) === 1) return 'count-start'; return 'slip'; }, {
      'base-ten-time': 'Times do not take away like ordinary numbers, because an hour has 60 minutes, not 100. Jump to the o\'clock first.',
      'count-start': 'So close! Count the jumps, not the minute you start on.',
      slip: 'Jump from ' + TT(s) + ' to the o\'clock, then on to ' + TT(e) + '. Add the jumps.'
    });
  }
  function minutesAudit(q) {
    var a = parts(q.s), b = parts(q.e), want = (60 - a.m) + b.m + 60 * (((b.h - a.h + 12) % 12) - 1);
    if (q.ans !== want || q.ans >= 100) return 'minutes answer';
    return levelAudit(q, true);
  }

  /* ================= JUMPS: which jumps land exactly on the end time? ================= */
  function jumpsSE(R) {
    for (var g = 0; g < 300; g++) {
      var s = dayTime(R, 5, 10, 55), e = Math.round((s + ri(70, 170, R)) / 5) * 5, a = parts(s), b = parts(e);
      if (b.m !== 0 && b.m < a.m && noWrap(s, e)) return [s, e];
    }
    return [at(9, 40, 'am'), at(11, 15, 'am')];
  }
  function planT(list) { return list.map(function (d) { return '+' + short(d); }).join(', '); }
  function jumpsMake(lv, R) {
    var se = jumpsSE(R), s = se[0], e = se[1], first = 60 - s % 60, H = Math.floor((e - s - first) / 60), rest = (e - s - first) % 60;
    var right = [first].concat(H ? [60 * H] : [], [rest]), wrong10 = [100 - s % 60].concat(H ? [60 * H] : [], [rest]), past = [first, 60 * (H + 1)], shortP = [first].concat(H ? [60 * H] : []);
    var q = { fam: 'jumps', lv: lv, claim: 'jumps', s: s, e: e, model: modelFor(lv), right: right };
    var line = function () { return tlH({ s: s, e: e }); }, nm = twoNames(R), det;
    q.explain = { steps: ['To the next o\'clock: +' + first + ' min to ' + TT(s + first) + '.', H ? 'Whole hours: +' + short(60 * H) + ' to ' + TT(s + first + 60 * H) + '.' : 'No whole hours fit before the end.', 'Then +' + rest + ' min lands on ' + TT(e) + '.'], fig: html(function () { return tlH({ s: s, e: e, hops: hopsFwd(s, e) }); }) };
    var tips = {
      'base-ten-time': 'An hour has 60 minutes, not 100. From :' + two(s % 60) + ' to the o\'clock is ' + first + ' minutes.',
      'past-end': 'That jump goes past ' + TT(e) + '. Check where you land after each jump.',
      slip: 'Those jumps stop before ' + TT(e) + '. Keep going until you land on the end.',
      'one-way': 'Different jumps can land on the same end. Add up each set of jumps.'
    };
    if (lv === 4) { // two ways: who lands on the end?
      var alt = [60].concat(e - s - 60 >= 60 ? [60, e - s - 120] : [e - s - 60]), bad = R() < 0.5, other = bad ? [60, 60 * (H + 1)] : alt;
      if (bad && 60 + 60 * (H + 1) <= e - s) other = [60, 60 * (H + 2)];
      q.kind = 'jumps-two'; q.bad = bad; q.other = other; q.key = 'jt-' + s + '-' + e + '-' + bad;
      q.text = 'Start ' + TT(s) + ', end ' + TT(e) + '. ' + nm[0] + ' jumps ' + planT(right) + '. ' + nm[1] + ' jumps ' + planT(other) + '. Who lands on the end?';
      det = choiceQ(q, [{ t: 'Both of them', ok: !bad, tag: 'past-end' }, { t: 'Only ' + nm[0], ok: bad, tag: 'one-way' }, { t: 'Only ' + nm[1], tag: bad ? 'past-end' : 'one-way' }], R, true);
      q.claim = 'flexible';
      q.explain.steps = [nm[0] + ': ' + planT(right) + ' = ' + dur(e - s) + '.', nm[1] + ': ' + planT(other) + ' = ' + dur(other.reduce(function (a, b) { return a + b; }, 0)) + '.', bad ? 'Only ' + nm[0] + ' lands on ' + TT(e) + '.' : 'Both land on ' + TT(e) + '.'];
      return finish(q, det, tips);
    }
    q.kind = 'jumps-plan'; q.key = 'jp-' + s + '-' + e + '-' + lv;
    q.text = 'Start ' + TT(s) + ', end ' + TT(e) + '. Which jumps land exactly on the end?';
    var opts = [{ t: planT(right), ok: true }, { t: planT(wrong10), tag: 'base-ten-time' }, { t: planT(past), tag: 'past-end' }];
    if (lv === 3 && H) opts.push({ t: planT(shortP), tag: 'slip' });
    det = choiceQ(q, opts, R);
    setFig(q, '', function () { return line(); }, 'Show me a time line');
    return finish(q, det, tips);
  }
  function jumpsAudit(q) {
    var sum = function (l) { return l.reduce(function (a, b) { return a + b; }, 0); }, d = q.e - q.s;
    if (sum(q.right) !== d || (q.s + q.right[0]) % 60 !== 0) return 'right plan does not land';
    if (q.kind === 'jumps-two') { var land = sum(q.other) === d; if (land === q.bad) return 'two-ways verdict'; if (q.choices[q.ans] !== (land ? 'Both of them' : q.choices[1])) return 'two-ways answer'; return q.explain.fig ? '' : 'no model'; }
    if (q.choices[q.ans] !== planT(q.right)) return 'plan answer';
    var lands = q.choices.filter(function (c) { return sum(c.split(', ').map(function (x) { var n = parseInt(x.slice(1), 10); return /hour/.test(x) ? n * 60 : n; })) === d && (q.s + parseInt(c.slice(1), 10)) % 60 === 0; });
    if (lands.length !== 1) return 'more than one plan lands';
    return levelAudit(q, true);
  }

  /* ================= SIXTY: an hour is 60 minutes, so times are not ordinary numbers ================= */
  function barH(a, b, lab) { return '<div style="max-width:380px;margin:4px auto"><div style="display:flex;gap:2px"><div style="flex:60 1 0;background:#F6D9D7;border:2px solid #1D4E80;border-radius:6px;padding:5px 2px;font-weight:900;font-size:16px">' + a + '</div><div style="flex:' + Math.max(18, b[0]) + ' 1 0;background:#FCE9C6;border:2px solid #1D4E80;border-radius:6px;padding:5px 2px;font-weight:900;font-size:16px">' + b[1] + '</div></div><div style="border-top:3px solid #1D4E80;margin-top:5px;padding-top:2px;font-weight:900;font-size:16px">' + lab + '</div></div>'; }
  function sixtyMake(lv, R) {
    var form = pick(['after', 'convert', 'compare'], R), q = { fam: 'sixty', lv: lv, claim: 'sixty', model: modelFor(lv) }, det, tips;
    if (form === 'after') {
      var noon = lv === 4 && R() < 0.6, s, add;
      do { s = noon ? at(11, ri(7, 11, R) * 5, 'am') : dayTime(R, 5, 35, 55); add = ri(1, 6, R) * 5; } while (s % 60 + add < 60 || (s % 60 + add) % 60 > 30 || !noWrap(s, s + add));
      var e = s + add, a = parts(s), wrong1 = a.h + ':' + two(a.m + add), wrong2 = a.h + ':' + two(a.m + add - 60), A = noon ? apS(a.ap) : '';
      q.kind = 'sixty-after'; q.s = s; q.add = add; q.key = 'sa-' + s + '-' + add + '-' + lv;
      q.text = 'What time is ' + add + ' minutes after ' + TT(s, noon) + '?';
      var opts = [{ t: TT(e, noon), ok: true }, { t: wrong1 + A, tag: 'cross-hour' }, { t: wrong2 + A, tag: 'cross-hour' }];
      if (noon) opts.push({ t: swapAp(e), tag: 'ampm' });
      det = choiceQ(q, opts, R);
      var line = function (lab) { return function () { return tlH({ s: s, e: e, endQ: !lab, hops: hopsFwd(s, e), minor: 5 }); }; };
      setFig(q, '', function () { return capH('Jump on ' + add + ' minutes:') + line(false)(); }, 'Show me a time line');
      q.explain = { steps: ['From ' + TT(s) + ', ' + (60 - a.m) + ' minutes reach ' + TT(s + 60 - a.m) + ': the hour goes up.', add > 60 - a.m ? 'Then ' + (add - 60 + a.m) + ' more minutes: ' + TT(e) + '.' : 'So it is ' + TT(e) + '.', 'A clock never shows :' + (a.m + add) + '.'], fig: html(line(true)) };
      tips = { 'cross-hour': 'When the minutes reach 60, the hour goes up by one. ' + TT(s) + ' plus ' + (60 - a.m) + ' minutes is ' + TT(s + 60 - a.m) + '.', ampm: 'After 12 noon, times are p.m.', slip: 'Count on ' + add + ' minutes from ' + TT(s) + '.' };
      return finish(q, det, tips);
    }
    if (form === 'convert') {
      var H = lv === 4 ? 2 : 1, m = ri(1, 11, R) * 5, ans = 60 * H + m;
      q.kind = 'sixty-convert'; q.H = H; q.m = m; q.ans = ans; q.places = ['h', 't', 'o']; q.key = 'sc-' + H + '-' + m;
      q.text = lv === 4 ? 'A film lasts ' + hm(H, m) + '. How many minutes is that?' : hm(H, m) + ' is how many minutes?';
      var bar = function (lab) { return function () { return barH(H === 1 ? '1 hour = 60 min' : '2 hours = 120 min', [m, m + ' min'], lab ? ans + ' minutes' : '? minutes'); }; };
      setFig(q, '', function () { return bar(false)(); }, 'Show me a bar');
      q.explain = { steps: [H === 1 ? '1 hour is 60 minutes, not 100.' : '2 hours is 60 + 60 = 120 minutes.', 60 * H + ' + ' + m + ' = ' + ans + '.', hm(H, m) + ' is ' + ans + ' minutes.'], fig: html(bar(true)) };
      return finish(q, function (v) { if (v === 100 * H + m) return 'base-ten-time'; if (v === m) return 'slip'; return 'slip'; }, {
        'base-ten-time': 'An hour has 60 minutes, not 100. Add 60 for each hour, then the minutes.',
        slip: 'Each hour is 60 minutes. Add ' + (H === 1 ? '60' : '60 + 60') + ' and ' + m + '.'
      });
    }
    var a2 = ri(1, 7, R) * 5, x = 60 + a2, y, r = R();
    y = r < 0.25 ? x : r < 0.65 ? ri((x + 5) / 5, 19, R) * 5 : ri(6, (x - 5) / 5, R) * 5;
    q.kind = 'sixty-compare'; q.x = x; q.y = y; q.key = 'sm-' + x + '-' + y;
    q.text = lv === 4 ? 'Swimming lasts ' + hm(1, a2) + '. Football lasts ' + y + ' minutes. Which lasts longer?' : 'Which is longer: ' + hm(1, a2) + ' or ' + y + ' minutes?';
    var A1 = lv === 4 ? 'Swimming' : hm(1, a2), B1 = lv === 4 ? 'Football' : y + ' minutes';
    det = choiceQ(q, [{ t: A1, ok: x > y, tag: 'base-ten-time' }, { t: B1, ok: y > x, tag: 'slip' }, { t: 'They are the same', ok: x === y, tag: 'slip' }], R, true);
    var bar2 = function (lab) { return function () { return barH('1 hour = 60 min', [a2, a2 + ' min'], lab ? x + ' minutes' : '? minutes'); }; };
    setFig(q, '', function () { return capH(hm(1, a2) + ':') + bar2(false)(); }, 'Show me ' + hm(1, a2) + ' in minutes');
    q.explain = { steps: ['1 hour is 60 minutes, so ' + hm(1, a2) + ' is 60 + ' + a2 + ' = ' + x + ' minutes.', 'Compare ' + x + ' minutes with ' + y + ' minutes.', x === y ? 'They are the same.' : (x > y ? A1 : B1) + ' is longer.'], fig: html(bar2(true)) };
    return finish(q, det, {
      'base-ten-time': 'An hour is 60 minutes, not 100. ' + hm(1, a2) + ' is only ' + x + ' minutes.',
      slip: 'Change ' + hm(1, a2) + ' into minutes first: 60 + ' + a2 + '.'
    });
  }
  function sixtyAudit(q) {
    if (q.kind === 'sixty-after') { var p = parts(q.s + q.add); if (q.choices[q.ans].indexOf(p.h + ':' + two(p.m)) !== 0) return 'after answer'; }
    else if (q.kind === 'sixty-convert') { if (q.ans !== q.H * 60 + q.m) return 'convert answer'; }
    else if (q.kind === 'sixty-compare') { var want = q.x === q.y ? 2 : q.x > q.y ? 0 : 1; if (q.ans !== want) return 'compare answer'; }
    else return 'kind ' + q.kind;
    return levelAudit(q, true);
  }

  /* ================= HOWLONG: hours and minutes, with a borrowed hour ================= */
  function borrowSE(R, lo, hi, step) {
    for (var g = 0; g < 300; g++) {
      var s = dayTime(R, step || 5, 10, 58), e = s + ri(lo, hi, R); if ((step || 5) === 5) e = Math.round(e / 5) * 5;
      var a = parts(s), b = parts(e);
      if (b.m !== 0 && b.m < a.m && noWrap(s, e) && e - s >= lo) return [s, e];
    }
    return [at(9, 40, 'am'), at(11, 15, 'am')];
  }
  function howlongMake(lv, R, ctx) {
    var se = borrowSE(R, lv === 1 ? 25 : 30, lv >= 3 ? 175 : 150, lv === 4 ? 1 : 5), s = se[0], e = se[1], d = e - s, b = base10(s, e), n = noTake(s, e), c = pick(CTX_LONG, R), nm = pick(NAMES, R);
    var q = { fam: 'howlong', lv: lv, claim: 'sixty', kind: 'howlong' + (lv === 4 || ctx ? '-ctx' : ''), s: s, e: e, model: modelFor(lv), key: 'hl-' + s + '-' + e + '-' + lv };
    q.text = lv === 4 || ctx ? (c[0] + TT(s) + c[1] + TT(e) + c[2]).replace(/@/g, nm) : 'From ' + TT(s) + ' to ' + TT(e) + '. How long is that?';
    var det = choiceQ(q, [{ t: dur(d), ok: true }, { t: hm(b.h, b.m), tag: 'base-ten-time' }, { t: hm(n.h, n.m), tag: 'base-ten-time' }], R);
    var hs = hopsFwd(s, e), line = function () { return tlH({ s: s, e: e, hops: hs }); };
    if (lv === 1) q.fig = html(function () { return pairH(s, e) + line(); });
    else if (lv === 2) q.fig = reveal(function () { return pairH(s, e); }, line, 'Show me the jumps');
    q.explain = { steps: ['Jump: ' + hs.map(hopLab).join(', ') + '.', 'Add the jumps: ' + dur(d) + '.', 'An hour has 60 minutes, so we jump instead of taking away.'], fig: html(line) };
    return finish(q, det, {
      'base-ten-time': 'An hour has 60 minutes, not 100, so times do not take away like ordinary numbers. Jump to the o\'clock first.',
      slip: 'Jump from ' + TT(s) + ' to the o\'clock, then hours, then minutes.'
    });
  }
  function howlongAudit(q) {
    var a = parts(q.s), b = parts(q.e), mins = (60 - a.m) + b.m + 60 * ((b.h - a.h + 12) % 12 - 1);
    if (q.choices[q.ans] !== dur(mins)) return 'howlong answer';
    return levelAudit(q, true);
  }

  /* ================= END: when does it end? (crossing the hour, then midday) ================= */
  function endMake(lv, R, ctx) {
    var noon = lv === 4 && R() < 0.5, s, d, e, a, g = 0;
    do {
      s = noon ? at(11, ri(5, 11, R) * 5 - (R() < 0.3 ? ri(1, 4, R) : 0), 'am') : dayTime(R, 5, 20, 55);
      d = lv <= 2 ? ri(2, 11, R) * 5 : ri(4, 23, R) * 5; e = s + d; a = parts(s);
    } while (++g < 300 && (a.m + d % 60 < 60 || (noon ? parts(e).ap !== 'pm' || parts(e).h !== 12 : !noWrap(s, e))));
    var b = parts(e), H = Math.floor(d / 60), A = noon || lv === 4, wrong10 = (a.h + H) + ':' + two(a.m + d % 60) + (A ? apS(a.ap) : '');
    var q = { fam: 'end', lv: lv, claim: 'endtime', kind: 'end' + (noon ? '-noon' : lv === 4 || ctx ? '-ctx' : ''), s: s, d: d, model: modelFor(lv), key: 'en-' + s + '-' + d + '-' + lv };
    var ev = pick(EVENTS, R);
    q.text = lv === 4 || ctx ? ev + ' starts at ' + TT(s, A) + '. It lasts ' + dur(d) + '. When does it end?' : 'Start at ' + TT(s) + '. What time is it ' + dur(d) + ' later?';
    var opts = [{ t: TT(e, A), ok: true }, { t: TT(e - 60, A), tag: 'cross-hour' }, { t: wrong10, tag: 'base-ten-time' }];
    if (noon) opts.push({ t: swapAp(e), tag: 'ampm' });
    var det = choiceQ(q, opts, R), hs = hopsFwd(s, e);
    var line = function (show) { return function () { return tlH({ s: s, e: e, endQ: !show, hops: hs }); }; };
    setFig(q, '', function () { return capH('Jump ' + dur(d) + ' from the start:') + line(false)(); }, 'Show me the jumps');
    q.explain = { steps: ['Jump to the o\'clock: +' + (hs[0][1] - s) + ' min to ' + TT(hs[0][1]) + '.', 'Then ' + hs.slice(1).map(hopLab).join(', ') + ' to ' + TT(e, A) + '.', 'When the minutes reach 60, the hour goes up by one.'], fig: html(line(true)) };
    return finish(q, det, {
      'cross-hour': 'When the minutes pass 60, the hour goes up by one. Jump to ' + TT(hs[0][1]) + ' first.',
      'base-ten-time': 'A clock never shows :' + (a.m + d % 60) + '. 60 minutes make the next hour.',
      ampm: 'After 12 noon, times are p.m.',
      slip: 'Jump from ' + TT(s) + ' to the o\'clock, then on.'
    });
  }
  function endAudit(q) {
    var a = parts(q.s), M = a.m + q.d, h = (a.h - 1 + Math.floor(M / 60)) % 12 + 1;
    if (q.choices[q.ans].indexOf(h + ':' + two(M % 60)) !== 0) return 'end answer';
    return levelAudit(q, true);
  }

  /* ================= START: work back to the start time ================= */
  function startMake(lv, R, ctx) {
    var noon = lv === 4 && R() < 0.5, e, d, b, raw, g = 0;
    do {
      e = noon ? at(12, ri(1, 8, R) * 5, 'pm') : dayTime(R, 5, 5, 45);
      d = lv <= 2 ? ri(3, 11, R) * 5 : ri(5, 23, R) * 5; b = parts(e); raw = (b.h * 100 + b.m) - (Math.floor(d / 60) * 100 + d % 60);
    } while (++g < 300 && (b.m >= d % 60 || raw < 100 || (noon ? parts(e - d).ap !== 'am' : !noWrap(e - d, e))));
    var s = e - d, A = noon || lv === 4;
    var q = { fam: 'start', lv: lv, claim: 'apply', kind: 'start' + (noon ? '-noon' : lv === 4 || ctx ? '-ctx' : ''), e: e, d: d, model: modelFor(lv), key: 'st-' + e + '-' + d + '-' + lv };
    var ev = pick(EVENTS, R);
    q.text = lv === 4 || ctx ? ev + ' ends at ' + TT(e, A) + '. It lasted ' + dur(d) + '. When did it start?' : 'It ends at ' + TT(e) + '. It lasted ' + dur(d) + '. When did it start?';
    var opts = [{ t: TT(s, A), ok: true }, { t: TT(s + 60, A), tag: 'cross-hour' }, { t: Math.floor(raw / 100) + ':' + two(raw % 100) + (A ? apS(b.ap) : ''), tag: 'base-ten-time' }];
    if (noon) opts.push({ t: swapAp(s), tag: 'ampm' });
    var det = choiceQ(q, opts, R), hs = hopsBack(e, s);
    var line = function (show) { return function () { return tlH({ s: s, e: e, startQ: !show, hops: hs }); }; };
    setFig(q, '', function () { return capH('Jump back ' + dur(d) + ' from the end:') + line(false)(); }, 'Show me the jumps back');
    q.explain = { steps: ['Jump back to the o\'clock: −' + (e - hs[0][1]) + ' min to ' + TT(hs[0][1]) + '.', 'Then ' + hs.slice(1).map(hopLab).join(', ') + ' to ' + TT(s, A) + '.', 'Check: ' + TT(s) + ' + ' + dur(d) + ' = ' + TT(e) + '.'], fig: html(line(true)) };
    return finish(q, det, {
      'cross-hour': 'Going back past the o\'clock, the hour goes down by one. Jump back to ' + TT(hs[0][1]) + ' first.',
      'base-ten-time': 'A clock never shows :' + two(raw % 100) + '. An hour has 60 minutes, not 100.',
      ampm: 'Before 12 noon, times are a.m.',
      slip: 'Jump back from ' + TT(e) + ' to the o\'clock, then on.'
    });
  }
  function startAudit(q) {
    var b = parts(q.e), M = b.h * 60 + b.m - q.d, h = ((Math.floor(M / 60) - 1) % 12 + 12) % 12 + 1;
    if (q.choices[q.ans].indexOf(h + ':' + two(((M % 60) + 60) % 60)) !== 0) return 'start answer';
    return levelAudit(q, true);
  }

  /* ================= SCHEDULE: which lasts longest (or shortest)? ================= */
  var SCHED = [
    ['A summer camp in London.', [['Football', '⚽'], ['Art', '🎨'], ['Swimming', '🏊'], ['Drama', '🎭']]],
    ['Sports day at our school.', [['Relay', '🏃'], ['Long jump', '🦘'], ['Football', '⚽'], ['Tug of war', '🪢']]],
    ['Our timetable at AISR.', [['Science', '🔬'], ['Library', '📚'], ['Music', '🎵'], ['PE', '🏀']]],
    ['A Saturday in Riyadh.', [['Park', '🌳'], ['Museum', '🏛️'], ['Lunch', '🍽️'], ['Souq', '🛍️']]]
  ];
  function schedMake(lv, R) {
    var nRows = lv === 4 ? 4 : 3, most = lv === 4 && R() < 0.5 ? 'shortest' : 'longest', S0 = pick(SCHED, R), rows, real, num, best, byNum, g = 0;
    do {
      var t = dayTime(R, 5, 0, 30); rows = [];
      for (var i = 0; i < nRows; i++) { var s = t + ri(0, 4, R) * 5, d = ri(6, 16, R) * 5; rows.push([S0[1][i][0], s, s + d, S0[1][i][1]]); t = s + d; }
      real = rows.map(function (r) { return r[2] - r[1]; }); num = rows.map(function (r) { return base10(r[1], r[2]).n; });
      var f = most === 'longest' ? Math.max : Math.min; best = real.indexOf(f.apply(null, real)); byNum = num.indexOf(f.apply(null, num));
    } while (++g < 400 && (best === byNum || real.filter(function (x) { return x === real[best]; }).length > 1 || !rows.every(function (r) { return noWrap(r[1], r[2]); })));
    var q = { fam: 'schedule', lv: lv, claim: 'apply', kind: 'schedule-' + most, rows: rows, most: most, model: modelFor(lv), figIsQuestion: true, key: 'sc-' + rows.map(function (r) { return r[1] + '.' + r[2]; }).join('-') };
    q.text = S0[0] + ' Which lasts the ' + most + '?';
    var det = choiceQ(q, rows.map(function (r, i) { return { t: r[0], ok: i === best, tag: i === byNum ? 'base-ten-time' : 'slip' }; }), R, true);
    var table = function (strips, totals) { return function () { return '<div class="el-rows">' + rows.map(function (r) { return '<div class="el-row">' + r[3] + ' ' + r[0] + ': ' + TT(r[1]) + ' to ' + TT(r[2]) + (strips ? '<small>' + stripT(r[1], r[2]) + (totals ? ' = ' + dur(r[2] - r[1]) : '') + '</small>' : '') + '</div>'; }).join('') + '</div>'; }; };
    q.fig = lv === 1 ? html(table(true)) : lv === 2 ? reveal(table(false), function () { return capH('The jumps:') + rows.map(function (r) { return '<div style="font-weight:700;font-size:14px;color:#6B4608">' + r[0] + ': ' + stripT(r[1], r[2]) + '</div>'; }).join(''); }, 'Show me the jumps') : html(table(false));
    var sums = function () { return '<div class="el-rows">' + rows.map(function (r) { return '<div class="el-row" style="padding:1px 8px">' + r[3] + ' ' + r[0] + ': ' + TT(r[1]) + ' to ' + TT(r[2]) + ' = <b style="color:#2E7D4F">' + (r[2] - r[1]) + ' min</b></div>'; }).join('') + '</div>'; };
    q.explain = { steps: ['Use jumps to the o\'clock for each row.', rows[best][0] + ' is ' + (rows[best][2] - rows[best][1]) + ' minutes, the ' + most + '.'], fig: html(sums) };
    return finish(q, det, {
      'base-ten-time': 'Taking away the times like numbers adds 40 minutes when you cross an o\'clock. Jump instead.',
      slip: 'Work out each one with jumps, then compare the minutes.'
    });
  }
  function schedAudit(q) {
    var mins = q.rows.map(function (r) { var a = parts(r[1]), b = parts(r[2]); return a.h === b.h ? b.m - a.m : (60 - a.m) + b.m + 60 * ((b.h - a.h + 12) % 12 - 1); });
    var want = mins.indexOf((q.most === 'longest' ? Math.max : Math.min).apply(null, mins));
    if (q.ans !== want) return 'schedule answer';
    if (!q.fig) return 'schedule needs its table';
    if (q.lv === 1 && q.model !== 'shown') return 'level 1 model';
    if (q.lv === 2 && q.model !== 'reveal') return 'level 2 model';
    return q.explain.fig ? '' : 'no model after a miss';
  }

  /* ================= STORY: elapsed-time stories (the equation is hidden; choosing what to do is the work) ================= */
  function storyMake(lv, R) {
    var sub = lv <= 2 ? pick(['minutes', 'end'], R) : lv === 3 ? pick(['minutes', 'end', 'howlong'], R) : pick(['howlong', 'end', 'start'], R);
    var q = (sub === 'minutes' ? minutesMake : sub === 'end' ? endMake : sub === 'howlong' ? howlongMake : startMake)(lv, R, true);
    q.sub = sub; q.fam = 'story'; q.claim = 'apply'; q.kind = 'story-' + sub; q.key = 'sy-' + q.key;
    if (sub === 'minutes' && lv !== 4) { // a story at every level (minutesMake gives contexts only in gold unless asked)
      var c = pick(CTX_LONG, R), nm = pick(NAMES, R);
      q.text = (c[0] + TT(q.s) + c[1] + TT(q.e) + '. ' + c[3]).replace(/@/g, nm); q.say = say(q.text);
    }
    return q;
  }
  function storyAudit(q) {
    if (!/story/.test(q.kind)) return 'story kind';
    return ({ minutes: minutesAudit, end: endAudit, howlong: howlongAudit, start: startAudit })[q.sub](q);
  }

  /* ================= WHITEBOARD: 600 x 340 ================= */
  function T(x, y, s, cls, st) { var o = { t: 'text', x: Math.round(x), y: y, 'text-anchor': 'middle', cls: cls || 'lab', txt: String(s) }; if (st) o.style = st; return o; }
  function final(s, y) { return T(300, y || 318, s, s.length <= 20 ? 'big good' : 'lab good'); }
  // a time line on the board from s to e: { base: ink of the line and start, hops: [ink per hop], X }
  function boardLine(s, e, opts) {
    opts = opts || {};
    var lo = Math.floor(Math.min(s, e) / 60) * 60, hi = Math.ceil(Math.max(s, e) / 60) * 60, Y = opts.y || 200, X = function (t) { return Math.round(60 + (t - lo) / (hi - lo) * 480); };
    var base = [{ t: 'line', x1: 40, y1: Y, x2: 560, y2: Y, cls: 'axis' }];
    for (var t = lo; t <= hi; t += 60) base.push({ t: 'line', x1: X(t), y1: Y - 10, x2: X(t), y2: Y + 10, cls: 'axis' }, T(X(t), Y + 36, TT(t), 'tick'));
    var dot = function (t, good) { return { t: 'circle', cx: X(t), cy: Y, r: 7, cls: 'dotmark' + (good ? ' good' : '') }; };
    // a hop's label sits over its arc; when it would run into an earlier hop's label (short hops side by side), it goes up a row
    var labs = [];
    var hop = function (a, b, red) {
      var x1 = X(a), x2 = X(b), h = Math.min(56, Math.max(18, Math.abs(x2 - x1) * 0.35)), txt = hopLab([a, b]), w = txt.length * 11 + 8, cx = (x1 + x2) / 2, ly = Math.round(Y - h - 10);
      var hitAt = function (x, y) { return labs.filter(function (l) { return Math.abs(l.x - x) < (l.w + w) / 2 && Math.abs(l.y - y) < 26; })[0]; };
      var ly0 = ly, hb, lx = cx;
      while (hitAt(lx, ly) && ly - 28 >= 72) ly -= 28;
      // no room higher up (the title is there): stay on the first row, just to the side of the label in the way
      if (hitAt(lx, ly)) { ly = ly0; for (var tries = 0; tries < 3 && (hb = hitAt(lx, ly)); tries++) lx = hb.x + (lx >= hb.x ? 1 : -1) * ((hb.w + w) / 2 + 4); }
      labs.push({ x: lx, y: ly, w: w });
      // the label gets a board-coloured halo: a neighbouring hop's arc may pass behind it
      var lab = T(lx, ly, txt, 'small' + (red ? ' red' : '')); lab.style = 'paint-order:stroke;stroke:#FDFDFB;stroke-width:6px;stroke-linejoin:round';
      return [{ t: 'path', d: 'M' + x1 + ' ' + Y + ' Q' + Math.round(cx) + ' ' + Math.round(Y - 2 * h) + ' ' + x2 + ' ' + Y, cls: 'hop' + (red ? ' back' : '') }, lab];
    };
    // a note written above the line: later hop labels keep clear of it
    // (and keeps clear of the hop labels already written: it tries a row up or down)
    var note = function (x, y, txt, cls) {
      var w = String(txt).length * 11 + 8, free = function (yy) { return !labs.some(function (l) { return Math.abs(l.x - x) < (l.w + w) / 2 && Math.abs(l.y - yy) < 26; }); };
      var at = [y, y - 26, y + 26, y - 52].filter(free)[0]; if (at == null) at = y;
      labs.push({ x: x, y: at, w: w }); return T(x, at, txt, cls);
    };
    return { base: base, dot: dot, hop: hop, note: note, X: X, Y: Y };
  }
  function otherSE(q, gen, R) { for (var g = 0; g < 40; g++) { var se = gen(R); if (se[0] !== q.s && se[1] !== q.e) return se; } return gen(R); }
  // find how long from s to e with jumps; wrong (optional): a mistake to critique at the end
  function longBoard(s, e, ttl, mistake) {
    var L = boardLine(s, e), hs = hopsFwd(s, e), steps = [
      { say: 'How long from ' + TT(s) + ' to ' + TT(e) + '? Draw a time line and mark the start.', ink: [T(300, 44, TT(s) + ' to ' + TT(e) + ': how long?', 'lab')].concat(L.base, [L.dot(s)]) }];
    hs.forEach(function (h, i) { steps.push({ say: (i === 0 ? 'Jump to the next o\'clock: ' : h[1] - h[0] >= 60 && h[1] !== e ? 'Then whole hours: ' : 'Then the minutes: ') + hopLab(h).replace('+', 'plus ').replace('min', 'minutes') + ' to ' + TT(h[1]) + '.', ink: L.hop(h[0], h[1]).concat(h[1] === e ? [L.dot(e, true)] : []) }); });
    var tot = hs.map(function (h) { return short(h[1] - h[0]); }).join(' + ');
    steps.push({ say: 'Add the jumps: ' + tot + ' makes ' + dur(e - s) + '.', ink: [final(dur(e - s), 312)] });
    if (mistake && steps.length < 6) { var b = base10(s, e); steps.push({ say: mistake + ' took away ' + TT(e) + ' minus ' + TT(s) + ' like ordinary numbers and got ' + hm(b.h, b.m) + '. That is wrong: an hour has 60 minutes, not 100.', ink: [L.note(300, 98, mistake + ': ' + hm(b.h, b.m) + ' ✗', 'small red')] }); }
    return { title: ttl, steps: steps };
  }
  function clockInk(h, m, cx, cy, r) {
    var ink = [{ t: 'circle', cx: cx, cy: cy, r: r, cls: 'ring', style: 'stroke:#22313F;fill:#FFFDF6' }];
    for (var k = 1; k <= 12; k++) { var a = k * Math.PI / 6; ink.push(T(cx + Math.sin(a) * (r - 20), Math.round(cy - Math.cos(a) * (r - 20) + 7), k, 'tick', 'fill:#22313F')); }
    for (var j = 0; j < 60; j++) if (j % 5) { var b = j * Math.PI / 30; ink.push({ t: 'line', x1: Math.round(cx + Math.sin(b) * (r - 3)), y1: Math.round(cy - Math.cos(b) * (r - 3)), x2: Math.round(cx + Math.sin(b) * (r - 8)), y2: Math.round(cy - Math.cos(b) * (r - 8)), cls: 'tickmk', style: 'stroke:#7A8490;stroke-width:2' }); }
    return ink;
  }
  function handInk(h, m, cx, cy, r, which) {
    var am = m * Math.PI / 30, ah = (h % 12 + m / 60) * Math.PI / 6;
    return which === 'm' ? [{ t: 'line', x1: cx, y1: cy, x2: Math.round(cx + Math.sin(am) * (r - 14)), y2: Math.round(cy - Math.cos(am) * (r - 14)), cls: 'hop' }] : [{ t: 'line', x1: cx, y1: cy, x2: Math.round(cx + Math.sin(ah) * (r * 0.55)), y2: Math.round(cy - Math.cos(ah) * (r * 0.55)), cls: 'cross', style: 'stroke:#22313F;stroke-width:8' }];
  }
  var boards = {
    read: function (q, R) {
      var h, m; do { h = ri(1, 12, R); m = ri(36, 58, R); } while (m % 5 === 0 || (h === q.h && m === q.m));
      var cx = 170, cy = 180, r = 128, k = Math.floor(m / 5), nm = pick(NAMES, R), hn = h % 12 + 1;
      return { title: 'Reading a clock to the minute', steps: [
        { say: 'What time does this clock show?', ink: clockInk(h, m, cx, cy, r).concat(handInk(h, m, cx, cy, r, 'm'), handInk(h, m, cx, cy, r, 'h')) },
        { say: 'The short hand is near the ' + hn + ', but it has only passed the ' + h + '. The hour is ' + h + '.', ink: [T(450, 90, 'Short hand: passed ' + h, 'small')] },
        { say: 'The long hand: count by fives to ' + k * 5 + ', then count the small marks: ' + m + '.', ink: [T(450, 140, 'Long hand: ' + k * 5 + ' + ' + (m % 5) + ' = ' + m, 'small')] },
        { say: nm + ' read it as ' + hn + ':' + two(m) + '. That is the nearest number, not the one the short hand has passed.', ink: [T(450, 200, nm + ': ' + hn + ':' + two(m) + ' ✗', 'small red')] },
        { say: 'It is ' + h + ':' + two(m) + '.', ink: [T(450, 280, h + ':' + two(m), 'big good')] }] };
    },
    tohour: function (q, R) {
      var s; do { s = dayTime(R, 5, 15, 55); } while (s === q.s);
      var e = Math.ceil((s + 1) / 60) * 60, L = boardLine(s, e), nm = pick(NAMES, R), m = s % 60, mk = [];
      for (var t = s + 5; t < e; t += 5) mk.push({ t: 'line', x1: L.X(t), y1: L.Y - 6, x2: L.X(t), y2: L.Y + 6, cls: 'axis' });
      return { title: 'Minutes to the o\'clock', steps: [
        { say: 'How many minutes from ' + TT(s) + ' to ' + TT(e) + '?', ink: [T(300, 44, TT(s) + ' to ' + TT(e) + '?', 'lab')].concat(L.base, mk, [L.dot(s), T(L.X(s), L.Y + 64, TT(s), 'tick')]) },
        { say: 'An hour has 60 minutes. The long hand goes from ' + m + ' round to 60.', ink: L.hop(s, e) },
        { say: nm + ' said 100 − ' + m + ' = ' + (100 - m) + '. That would be an hour of 100 minutes.', ink: [T(300, 290, nm + ': ' + (100 - m) + ' ✗', 'small red')] },
        { say: '60 − ' + m + ' = ' + (60 - m) + '. It is ' + (60 - m) + ' minutes.', ink: [T(300, 98, '60 − ' + m + ' = ' + (60 - m), 'big good')] }] };
    },
    minutes: function (q, R) { var se = otherSE(q, function (R) { return minutesSE(R, 5); }, R); return longBoard(se[0], se[1], 'Jump across the o\'clock', pick(NAMES, R)); },
    howlong: function (q, R) { var se = otherSE(q, function (R) { return borrowSE(R, 70, 150); }, R); return longBoard(se[0], se[1], 'How long did it take?', pick(NAMES, R)); },
    jumps: function (q, R) {
      var se = otherSE(q, jumpsSE, R), s = se[0], e = se[1], L = boardLine(s, Math.max(e, Math.ceil(e / 60) * 60)), hs = hopsFwd(s, e), nm = pick(NAMES, R), H = Math.floor((e - s) / 60);
      return { title: 'Land on the end time', steps: [
        { say: 'Start ' + TT(s) + ', end ' + TT(e) + '. Mark both on a time line.', ink: [T(300, 44, 'Start ' + TT(s) + ', end ' + TT(e), 'lab')].concat(L.base, [L.dot(s), L.dot(e, true), T(L.X(e), L.Y + 64, 'end', 'tick')]) },
        { say: nm + ' jumps ' + short(60 * (H + 1)) + ' from the start. That lands on ' + TT(s + 60 * (H + 1)) + ', past the end. Undo it.', ink: [L.hop(s, s + 60 * (H + 1), true)[0], L.note(300, 78, nm + ': +' + short(60 * (H + 1)) + ', past the end ✗', 'small red')] },
        { say: 'Jump to the next o\'clock first: ' + hopLab(hs[0]).replace('+', 'plus ').replace('min', 'minutes') + '.', ink: L.hop(hs[0][0], hs[0][1]) },
        { say: 'Then ' + hs.slice(1).map(function (h) { return hopLab(h).replace('+', 'plus ').replace('min', 'minutes'); }).join(', then ') + '. We land exactly on ' + TT(e) + '.', ink: hs.slice(1).reduce(function (a, h) { return a.concat(L.hop(h[0], h[1])); }, []) },
        { say: 'The jumps are ' + planT(hs.map(function (h) { return h[1] - h[0]; })) + '.', ink: [final(planT(hs.map(function (h) { return h[1] - h[0]; })), 316)] }] };
    },
    sixty: function (q, R) {
      if (q.kind === 'sixty-convert') {
        var m = ri(1, 11, R) * 5; if (m === q.m) m = m % 55 + 5; var nm = pick(NAMES, R);
        return { title: 'An hour is 60 minutes', steps: [
          { say: 'How many minutes is 1 hour ' + m + ' minutes?', ink: [T(300, 44, '1 hour ' + m + ' min = ? min', 'lab')] },
          { say: 'Draw a bar. 1 hour is 60 minutes: the long hand goes all the way round once.', ink: [{ t: 'rect', x: 80, y: 110, width: 300, height: 60, rx: 6, cls: 'ring' }, T(230, 150, '60 min', 'small')] },
          { say: 'Then ' + m + ' more minutes.', ink: [{ t: 'rect', x: 380, y: 110, width: Math.max(60, m * 2.5), height: 60, rx: 6, cls: 'ring' }, T(380 + Math.max(60, m * 2.5) / 2, 150, m + ' min', 'small')] },
          { say: nm + ' said ' + (100 + m) + '. That is an hour of 100 minutes. Not right!', ink: [T(300, 230, nm + ': ' + (100 + m) + ' ✗', 'small red')] },
          { say: '60 + ' + m + ' = ' + (60 + m) + ' minutes.', ink: [final('60 + ' + m + ' = ' + (60 + m), 305)] }] };
      }
      var s; do { s = dayTime(R, 5, 40, 55); } while (s === q.s || !noWrap(s, s + 20));
      var add = (60 - s % 60) + 5 * ri(1, 3, R), e = s + add, L = boardLine(s, e), hs = hopsFwd(s, e), a = parts(s), nm2 = pick(NAMES, R);
      return { title: 'When the minutes reach 60', steps: [
        { say: 'What time is ' + add + ' minutes after ' + TT(s) + '?', ink: [T(300, 44, TT(s) + ' + ' + add + ' min', 'lab')].concat(L.base, [L.dot(s)]) },
        { say: nm2 + ' wrote ' + a.h + ':' + (a.m + add) + '. A clock never shows that: there are only 60 minutes in an hour.', ink: [L.note(300, 98, nm2 + ': ' + a.h + ':' + (a.m + add) + ' ✗', 'small red')] },
        { say: 'Jump ' + (60 - a.m) + ' minutes to the o\'clock. The hour goes up by one: ' + TT(hs[0][1]) + '.', ink: L.hop(hs[0][0], hs[0][1]) },
        { say: 'Then ' + (e - hs[0][1]) + ' more minutes: ' + TT(e) + '.', ink: L.hop(hs[1][0], hs[1][1]).concat([L.dot(e, true)]) },
        { say: 'So it is ' + TT(e) + '.', ink: [final(TT(e), 310)] }] };
    },
    end: function (q, R) {
      var s, d; do { s = dayTime(R, 5, 30, 55); d = ri(4, 11, R) * 5; } while (s === q.s || s % 60 + d < 60 || !noWrap(s, s + d) || (s + d) % 60 === 0);
      var e = s + d, L = boardLine(s, e), hs = hopsFwd(s, e);
      return { title: 'When does it end?', steps: [
        { say: 'It starts at ' + TT(s) + ' and lasts ' + d + ' minutes. When does it end?', ink: [T(300, 44, 'Start ' + TT(s) + ', lasts ' + d + ' min', 'lab')].concat(L.base, [L.dot(s)]) },
        { say: 'Split ' + d + ' into ' + (hs[0][1] - s) + ' and ' + (e - hs[0][1]) + '. First jump ' + (hs[0][1] - s) + ' minutes to the o\'clock: ' + TT(hs[0][1]) + '.', ink: L.hop(hs[0][0], hs[0][1]) },
        { say: 'Then ' + (e - hs[0][1]) + ' more minutes: ' + TT(e) + '.', ink: L.hop(hs[1][0], hs[1][1]).concat([L.dot(e, true)]) },
        { say: 'Watch out: ' + TT(e - 60) + ' forgets that the hour went up.', ink: [L.note(300, 98, 'Not ' + TT(e - 60) + ' ✗', 'small red')] },
        { say: 'It ends at ' + TT(e) + '.', ink: [final('Ends at ' + TT(e), 310)] }] };
    },
    start: function (q, R) {
      var e, d; do { e = dayTime(R, 5, 5, 40); d = ri(4, 11, R) * 5; } while (e === q.e || e % 60 >= d || !noWrap(e - d, e));
      var s = e - d, L = boardLine(s, e), hs = hopsBack(e, s);
      return { title: 'Work back to the start', steps: [
        { say: 'It ended at ' + TT(e) + ' and lasted ' + d + ' minutes. When did it start?', ink: [T(300, 44, 'End ' + TT(e) + ', lasted ' + d + ' min', 'lab')].concat(L.base, [L.dot(e, true)]) },
        { say: 'Jump back to the o\'clock: ' + (e - hs[0][1]) + ' minutes back is ' + TT(hs[0][1]) + '.', ink: L.hop(hs[0][0], hs[0][1], true) },
        { say: 'We still need ' + (hs[1][0] - hs[1][1]) + ' more minutes back: ' + TT(s) + '.', ink: L.hop(hs[1][0], hs[1][1], true).concat([L.dot(s)]) },
        { say: 'Check by jumping forwards: ' + TT(s) + ' plus ' + d + ' minutes is ' + TT(e) + '.', ink: [L.note(300, 98, TT(s) + ' + ' + d + ' min = ' + TT(e), 'small')] },
        { say: 'It started at ' + TT(s) + '.', ink: [final('Started at ' + TT(s), 310)] }] };
    },
    schedule: function (q, R) {
      var rows, real, num, g = 0, names = pick(SCHED, R)[1];
      do { var t = dayTime(R, 5, 0, 30); rows = []; for (var i = 0; i < 3; i++) { var s = t + ri(0, 3, R) * 5, d = ri(6, 14, R) * 5; rows.push([names[i][0], s, s + d]); t = s + d; } real = rows.map(function (r) { return r[2] - r[1]; }); num = rows.map(function (r) { return base10(r[1], r[2]).n; }); }
      while (++g < 300 && (real.indexOf(Math.max.apply(null, real)) === num.indexOf(Math.max.apply(null, num)) || real.filter(function (x) { return x === Math.max.apply(null, real); }).length > 1 || !rows.every(function (r) { return noWrap(r[1], r[2]); })));
      var best = real.indexOf(Math.max.apply(null, real)), wrong = num.indexOf(Math.max.apply(null, num)), y = [110, 170, 230];
      return { title: 'Which lasts longest?', steps: [
        { say: 'Which lasts the longest?', ink: [T(300, 50, 'Which lasts the longest?', 'lab')].concat(rows.map(function (r, i) { return T(170, y[i], r[0] + ': ' + TT(r[1]) + ' to ' + TT(r[2]), 'small'); })) },
        { say: rows[wrong][0] + ' looks longest if we take away the numbers: ' + num[wrong] + '. But an hour is not 100 minutes.', ink: [T(540, y[wrong], num[wrong] + '? ✗', 'small red')] },
        { say: 'Use jumps for each one: ' + rows.map(function (r, i) { return r[0] + ' ' + real[i] + ' minutes'; }).join(', ') + '.', ink: rows.map(function (r, i) { return T(430, y[i], real[i] + ' min', 'small good'); }) },
        { say: rows[best][0] + ' lasts the longest.', ink: [final(rows[best][0], 310)] }] };
    },
    story: function (q, R) {
      if (q.sub === 'end') return boards.end(q, R);
      if (q.sub === 'start') return boards.start(q, R);
      var B = q.sub === 'howlong' ? boards.howlong(q, R) : boards.minutes(q, R); B.title = 'Time stories'; return B;
    }
  };
  // check a board stays inside the 600 x 340 board (text width estimated) and has 3-6 steps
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
    if (/—/.test(B.steps.map(function (x) { return x.say; }).join(' '))) return 'em dash in a board';
    return '';
  }

  var fam = {
    read: { make: readMake, audit: readAudit },
    tohour: { make: tohourMake, audit: tohourAudit },
    minutes: { make: minutesMake, audit: minutesAudit },
    jumps: { make: jumpsMake, audit: jumpsAudit },
    sixty: { make: sixtyMake, audit: sixtyAudit },
    howlong: { make: howlongMake, audit: howlongAudit },
    end: { make: endMake, audit: endAudit },
    start: { make: startMake, audit: startAudit },
    schedule: { make: schedMake, audit: schedAudit },
    story: { make: storyMake, audit: storyAudit }
  };
  Object.keys(fam).forEach(function (k) { fam[k].board = boards[k]; });
  // every wrong answer's tag has a tip, and no tip or text has an em dash
  function tagAudit(q) {
    var tips = q.tips || {};
    for (var t in tips) if (/—/.test(tips[t])) return 'em dash in tip ' + t;
    if (/—/.test(q.text) || q.explain.steps.some(function (s) { return /—/.test(s); })) return 'em dash in text';
    if (q.input === 'choice') for (var i = 0; i < q.choices.length; i++) if (i !== q.ans && !tips[q.detect(i)]) return 'choice without a tip';
    return '';
  }
  // one skill = one family with the level read from the score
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
  window.G23MeElapsed = { lev: lev, fresh: fresh, boardAudit: boardAudit, fam: fam, skill: skill, tagAudit: tagAudit, parts: parts, TT: TT };
})();
