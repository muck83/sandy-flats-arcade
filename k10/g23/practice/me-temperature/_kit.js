/* Shared kit for the me-temperature Practice to 100 skills (g23/practice/me-temperature/*.js): reading thermometers
   and temperature changes (3.MD.2 with temperature, Grade 3). Exposed as window.G23MeTemp. It holds the question makers
   of every family (step, read, read5, show, change, after, compare, units, story) so each skill file and the mixed
   review make the same questions, plus the pictures (the lesson's still thermometer, redrawn here as an SVG string with
   the same look: a tube, a red line, big numbered marks and small marks, the value never printed), the lesson's
   misconception tags (scale-reading, nearest-label, change-as-end, marks-not-degrees, c-f-same, temp-sense,
   op-confusion, count-error; also slip for practice), kind tips to the child, worked steps and the whiteboard sketches
   (a thermometer drawn with hops counted up from a numbered mark; count-up hops on a number line for changes; two
   thermometers read before comparing; a benchmark scale).
   Levels follow PRACTICE-BRIEF.md: level 1 (score 0-39) shows the model (hops on the scale, the size of each mark, a
   count-up strip or a jump on a number line), level 2 (40-69) puts it behind a reveal button, level 3 (70-89) has no
   helping model (words only, or the bare thermometer when the thermometer is the question), level 4 (90-100, gold)
   uses real Riyadh temperatures, °F, harder scales and two-step or unknown-start forms. After a miss, explain.fig
   brings the model back. Riyadh averages are rounded from long-term climate tables (about 20 °C in January afternoons,
   about 44 °C in July and August afternoons, about 9 °C on January nights).
   fam[x].make(lv, R) -> question; fam[x].board(q, R) -> worked example on different numbers of the same kind;
   fam[x].audit(q) -> '' or what is wrong. Our own wording: no IXL text. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function modelFor(lv) { return lv === 1 ? 'shown' : lv === 2 ? 'reveal' : 'none'; }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  var NAMES = ['Noura', 'Omar', 'Ji-woo', 'Mateo', 'Aisha', 'Sofia', 'Yousef', 'Priya', 'Kwame', 'Lina', 'Hiro', 'Fatima', 'Leo', 'Amara', 'Ravi', 'Zainab', 'Chen', 'Maya', 'Arjun', 'Daniel', 'Faisal', 'Reem'];
  function phone() { return !!(typeof window !== 'undefined' && window.innerWidth && window.innerWidth < 520); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function deg(v, u) { return v + '\u00a0' + (u || '°C'); }
  // spoken text: degrees in full, signs in words
  function sp(t) {
    return t.replace(/Ji-woo/g, 'Jee-woo').replace(/[ \u00a0]?°C/g, ' degrees Celsius').replace(/[ \u00a0]?°F/g, ' degrees Fahrenheit').replace(/(\d)°/g, '$1 degrees')
      .replace(/ − /g, ' minus ').replace(/ \+ /g, ' plus ').replace(/ = /g, ' equals ').replace(/➜/g, ' to ');
  }

  /* ---------- Riyadh and the world (rounded averages, °C) ---------- */
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var RIY_HI = [20, 23, 28, 33, 40, 43, 44, 44, 41, 35, 27, 22], RIY_LO = [9, 11, 16, 21, 27, 29, 31, 30, 27, 22, 15, 10];
  // January and July afternoons elsewhere
  var JAN = [['London', 8], ['Seoul', 2], ['Tokyo', 10], ['Nairobi', 26], ['Mumbai', 31], ['Cairo', 19], ['Dubai', 24], ['Paris', 7]];
  var JUL = [['London', 23], ['Seoul', 29], ['Tokyo', 30], ['Nairobi', 22], ['Cairo', 35], ['Dubai', 41], ['Paris', 25], ['Sydney', 17]];

  /* ---------- the thermometer (as in the lesson; the value is never printed on the scale) ---------- */
  var INK = '#1F2A37', RED = '#D64545', BLUE = '#1D4E80';
  // o: { lo, hi, major, minor, v, unit, h, hops (draw count-up hops from the numbered mark below), from }
  function thermoSVG(o) {
    var h = o.h || 200, top = 34, tx = o.hops ? 58 : 40, bot = top + h, W = tx + 80, H = bot + 44;
    function Y(v) { return (bot - (v - o.lo) / (o.hi - o.lo) * h); }
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + Math.round(W * (o.scale || 1)) + '" height="' + Math.round(H * (o.scale || 1)) + '" role="img" aria-label="A thermometer marked in ' + (o.unit === '°F' ? 'degrees Fahrenheit' : 'degrees Celsius') + '" style="display:block;margin:0 auto">';
    s += '<text x="' + tx + '" y="16" text-anchor="middle" font-size="15" font-weight="800" fill="' + INK + '">' + (o.unit || '°C') + '</text>';
    s += '<rect x="' + (tx - 9) + '" y="' + (top - 12) + '" width="18" height="' + (h + 24) + '" rx="9" fill="#fff"/>';
    if (o.v != null) s += '<rect x="' + (tx - 5) + '" y="' + Y(o.v).toFixed(1) + '" width="10" height="' + (bot + 10 - Y(o.v)).toFixed(1) + '" fill="' + RED + '"/>';
    s += '<rect x="' + (tx - 9) + '" y="' + (top - 12) + '" width="18" height="' + (h + 24) + '" rx="9" fill="none" stroke="' + INK + '" stroke-width="2.5"/>';
    s += '<circle cx="' + tx + '" cy="' + (bot + 24) + '" r="16" fill="' + (o.v != null ? RED : '#fff') + '" stroke="' + INK + '" stroke-width="2.5"/>';
    var n = Math.round((o.hi - o.lo) / o.minor);
    for (var i = 0; i <= n; i++) {
      var v = o.lo + i * o.minor, big = (v - o.lo) % o.major === 0, y = Y(v).toFixed(1);
      s += '<line x1="' + (tx + 9) + '" x2="' + (tx + (big ? 28 : 19)) + '" y1="' + y + '" y2="' + y + '" stroke="' + INK + '" stroke-width="' + (big ? 3 : 2) + '"/>';
      if (big) s += '<text x="' + (tx + 33) + '" y="' + y + '" dy="0.35em" font-size="17" font-weight="800" fill="' + INK + '">' + v + '</text>';
    }
    if (o.hops && o.v != null) { // little hops on the left, one per mark, from the numbered mark below (or o.from) up to the red line
      var from = o.from != null ? o.from : o.lo + Math.floor((o.v - o.lo) / o.major) * o.major, k = 0;
      for (var a = from; a < o.v; a += o.minor) {
        var y1 = Y(a), y2 = Y(a + o.minor), mid = (y1 + y2) / 2, x = tx - 11;
        s += '<path d="M' + x + ' ' + y1.toFixed(1) + ' Q' + (x - 14) + ' ' + mid.toFixed(1) + ' ' + x + ' ' + y2.toFixed(1) + '" fill="none" stroke="' + BLUE + '" stroke-width="2.2"/>';
        k++;
      }
      s += '<circle cx="' + (tx - 11) + '" cy="' + Y(from).toFixed(1) + '" r="4" fill="' + BLUE + '"/>';
      if (!o.noLabel) s += '<text x="' + (tx - 30) + '" y="' + ((Y(from) + Y(o.v)) / 2).toFixed(1) + '" dy="0.35em" text-anchor="middle" font-size="14" font-weight="800" fill="' + BLUE + '">+' + o.minor + '</text>';
    }
    return s + '</svg>';
  }
  // a °C scale on the left and a °F scale on the right of one tube (as in the lesson)
  function duoSVG(v, hh) {
    var h = hh || 200, top = 34, tx = 76, bot = top + h, W = 156, H = bot + 44, lo = 0, hi = 40;
    function Y(c) { return (bot - (c - lo) / (hi - lo) * h).toFixed(1); }
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="A thermometer with degrees Celsius on the left and degrees Fahrenheit on the right" style="display:block;margin:0 auto">';
    s += '<text x="' + (tx - 30) + '" y="16" text-anchor="middle" font-size="15" font-weight="800" fill="' + INK + '">°C</text><text x="' + (tx + 30) + '" y="16" text-anchor="middle" font-size="15" font-weight="800" fill="' + INK + '">°F</text>';
    s += '<rect x="' + (tx - 9) + '" y="' + (top - 12) + '" width="18" height="' + (h + 24) + '" rx="9" fill="#fff"/>';
    if (v != null) s += '<rect x="' + (tx - 5) + '" y="' + Y(v) + '" width="10" height="' + (bot + 10 - Y(v)).toFixed(1) + '" fill="' + RED + '"/>';
    s += '<rect x="' + (tx - 9) + '" y="' + (top - 12) + '" width="18" height="' + (h + 24) + '" rx="9" fill="none" stroke="' + INK + '" stroke-width="2.5"/>';
    s += '<circle cx="' + tx + '" cy="' + (bot + 24) + '" r="16" fill="' + (v != null ? RED : '#fff') + '" stroke="' + INK + '" stroke-width="2.5"/>';
    var i, c, y, big;
    for (i = 0; i <= 8; i++) {
      c = lo + i * 5; big = c % 10 === 0; y = Y(c);
      s += '<line x1="' + (tx - 9) + '" x2="' + (tx - (big ? 26 : 18)) + '" y1="' + y + '" y2="' + y + '" stroke="' + INK + '" stroke-width="' + (big ? 3 : 2) + '"/>';
      if (big) s += '<text x="' + (tx - 31) + '" y="' + y + '" dy="0.35em" text-anchor="end" font-size="16" font-weight="800" fill="' + INK + '">' + c + '</text>';
    }
    for (var f = 40; f <= 100; f += 10) {
      big = f % 20 === 0; y = Y((f - 32) * 5 / 9);
      s += '<line x1="' + (tx + 9) + '" x2="' + (tx + (big ? 26 : 18)) + '" y1="' + y + '" y2="' + y + '" stroke="' + INK + '" stroke-width="' + (big ? 3 : 2) + '"/>';
      if (big) s += '<text x="' + (tx + 31) + '" y="' + y + '" dy="0.35em" font-size="16" font-weight="800" fill="' + INK + '">' + f + '</text>';
    }
    return s + '</svg>';
  }
  function boxH(items) {
    return '<div style="display:inline-flex;gap:' + (phone() ? 12 : 26) + 'px;justify-content:center;align-items:flex-end;background:var(--paper,#fff);border:2px solid var(--line,#D5DCE4);border-radius:16px;padding:8px 14px">' +
      items.map(function (x) { return '<div style="text-align:center">' + x[0] + (x[1] ? '<div style="font-weight:800;font-size:' + (phone() ? 15 : 17) + 'px;margin-top:2px">' + x[1] + '</div>' : '') + '</div>'; }).join('') + '</div>';
  }
  function lineH(t) { return '<p style="margin:4px 0;font-weight:800;font-size:' + (phone() ? 16 : 18) + 'px;color:' + BLUE + '">' + t + '</p>'; }
  function chip(t, end) { return '<b style="display:inline-block;background:' + (end ? '#E8F3EC' : '#EEF3F9') + ';border-radius:10px;padding:2px 9px;font-size:18px">' + t + '</b>'; }
  // a count-up strip: 18 °C ➜ 20 °C ➜ 30 °C ➜ 31 °C (the change itself is never printed)
  function stopsOf(a, b) { var lo = Math.min(a, b), hi = Math.max(a, b), out = [lo], t = Math.ceil(lo / 10) * 10; if (t > lo && t < hi) out.push(t); var t2 = Math.floor(hi / 10) * 10; if (t2 > out[out.length - 1] && t2 < hi) out.push(t2); out.push(hi); return out; }
  function stripH(a, b) { var st = stopsOf(a, b); return '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px;margin-top:6px">' + st.map(function (v, i) { return chip(v + ' °C', i === st.length - 1); }).join('<span style="font-weight:900;color:' + BLUE + '">➜</span>') + '</div>'; }
  // a number line with a jump: start s, change d (signed); the end is shown as ? unless told
  function jumpSVG(s, d, showEnd) {
    var e = s + d, lo = Math.floor(Math.min(s, e) / 10) * 10, hi = Math.ceil(Math.max(s, e) / 10) * 10; if (hi === lo) hi += 10;
    var W = phone() ? 330 : 420, L = 22, Rr = W - 22, y = 76;
    function X(v) { return L + (v - lo) / (hi - lo) * (Rr - L); }
    var str = '<svg viewBox="0 0 ' + W + ' 112" width="' + W + '" height="112" role="img" aria-label="A number line with a jump" style="display:block;margin:0 auto">';
    str += '<line x1="' + L + '" x2="' + Rr + '" y1="' + y + '" y2="' + y + '" stroke="' + INK + '" stroke-width="3"/>';
    var step = hi - lo > 30 ? 5 : 1;
    for (var v = lo; v <= hi; v += step) { var big = v % 10 === 0; str += '<line x1="' + X(v).toFixed(1) + '" x2="' + X(v).toFixed(1) + '" y1="' + (y - (big ? 10 : 5)) + '" y2="' + (y + (big ? 10 : 5)) + '" stroke="' + INK + '" stroke-width="' + (big ? 2.5 : 1.5) + '"/>'; if (big) str += '<text x="' + X(v).toFixed(1) + '" y="' + (y + 28) + '" text-anchor="middle" font-size="15" font-weight="800" fill="' + INK + '">' + v + '</text>'; }
    var x1 = X(s), x2 = X(e), mx = (x1 + x2) / 2;
    str += '<path d="M' + x1.toFixed(1) + ' ' + (y - 6) + ' Q' + mx.toFixed(1) + ' ' + (y - 62) + ' ' + x2.toFixed(1) + ' ' + (y - 6) + '" fill="none" stroke="' + (d < 0 ? RED : BLUE) + '" stroke-width="3"/>';
    str += '<text x="' + mx.toFixed(1) + '" y="' + (y - 38) + '" text-anchor="middle" font-size="16" font-weight="900" fill="' + (d < 0 ? RED : BLUE) + '">' + (showEnd === 'jump' ? '?' : (d < 0 ? '−' : '+') + Math.abs(d)) + '</text>';
    str += '<circle cx="' + x1.toFixed(1) + '" cy="' + y + '" r="6" fill="' + BLUE + '"/>';
    str += '<text x="' + x2.toFixed(1) + '" y="' + (y - 14) + '" text-anchor="middle" font-size="17" font-weight="900" fill="' + INK + '">' + (showEnd ? e : '?') + '</text>';
    if (showEnd === 'jump') str += '<text x="' + x1.toFixed(1) + '" y="' + (y - 14) + '" text-anchor="middle" font-size="17" font-weight="900" fill="' + INK + '">' + s + '</text>';
    return str + '</svg>';
  }
  var BENCH = '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">' + [['🧊', '0 °C', 'water freezes'], ['🏫', '22 °C', 'a comfy classroom'], ['🙂', '37 °C', 'your body'], ['☀️', '45 °C', 'Riyadh in July']].map(function (x) { return '<div style="background:var(--paper,#fff);border:2px solid var(--line,#D5DCE4);border-radius:12px;padding:4px 8px;text-align:center;min-width:70px"><div style="font-size:24px">' + x[0] + '</div><b style="font-size:17px">' + x[1] + '</b><div style="font-size:13px;font-weight:700">' + x[2] + '</div></div>'; }).join('') + '</div>';

  /* ---------- figures: built only when shown ---------- */
  function boxNode(h) { var d = document.createElement('div'); d.className = 'mt-fig'; d.style.cssText = 'width:100%;max-width:560px;margin:0 auto;text-align:center'; d.innerHTML = h; return d; }
  function html(h) { return { node: function () { return boxNode(typeof h === 'function' ? h() : h); } }; }
  // the bare picture, and a button that swaps it for the picture with its model
  function reveal(main, model, label) {
    return { node: function () {
      var b0 = boxNode(''), pic = document.createElement('div'), b = document.createElement('button');
      pic.innerHTML = typeof main === 'function' ? main() : main || ''; b0.appendChild(pic);
      b.type = 'button'; b.className = 'g23-toolbtn mt-reveal'; b.style.marginTop = '6px'; b.textContent = '👀 ' + label;
      b.onclick = function () { b.remove(); pic.innerHTML = typeof model === 'function' ? model() : model; };
      b0.appendChild(b); return b0;
    } };
  }
  function setFig(q, main, model, label) { q.fig = q.model === 'shown' ? html(model) : q.model === 'reveal' ? reveal(main, model, label) : main ? html(main) : null; }
  var qh = function () { return phone() ? 150 : 200; }, eh = function () { return phone() ? 80 : 170; };
  // the thermometer after a miss: on a phone only the stretch between the two numbers around the red line, so the screen stays short
  function explainThermo(o) {
    var c = Object.assign({}, o, { h: eh(), hops: true });
    if (phone() && o.v != null) { var below = o.lo + Math.floor((o.v - o.lo) / o.major) * o.major; if (below === o.v) below -= o.major; c.lo = Math.max(o.lo, below); c.hi = c.lo + o.major; c.from = o.from != null ? Math.max(o.from, c.lo) : undefined; c.scale = 0.9; }
    return thermoSVG(c);
  }

  /* ---------- tags and tips ---------- */
  function finish(q, det, tips) {
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; var t = det(v); return t && tips[t] ? t : 'count-error'; };
    q.tip = function (tag) { return tips[tag] || tips['count-error'] || ''; };
    q.tips = tips; q.tools = []; q.say = q.say || sp(q.text);
    return q;
  }
  function choiceQ(q, opts, R, keep) { // opts: [{ t, ok, tag, h }]
    opts = keep ? opts : shuffle(opts, R); q.input = 'choice'; q.choices = opts.map(function (o) { return String(o.t); }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true); q.opts = opts;
    if (opts.some(function (o) { return o.h; })) q.choicesHtml = opts.map(function (o) { return o.h || o.t; });
    return function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
  }
  // the level rules: a miss always brings a model back; level 1 shows it, level 2 hides it behind a button, level 3 has none
  function levelAudit(q, pictureIsQuestion) {
    if (!q.explain || !q.explain.fig) return 'no model after a miss';
    if (q.lv === 1 && (q.model !== 'shown' || !q.fig)) return 'level 1 should show the model';
    if (q.lv === 2 && (q.model !== 'reveal' || !q.fig)) return 'level 2 should hide the model behind a button';
    if (q.lv === 3 && q.model !== 'none') return 'level 3 should have no model';
    if (q.lv === 3 && !pictureIsQuestion && q.fig) return 'level 3 should be symbols only';
    if (pictureIsQuestion && !q.fig && !q.choicesHtml) return 'the thermometer is missing';
    return '';
  }
  function scaleOk(sc, v) { return sc[0] < v && v < sc[1] && (v - sc[0]) % sc[3] === 0 && (sc[1] - sc[0]) % sc[2] === 0 && sc[2] % sc[3] === 0; }

  /* ================= STEP: what is each small mark worth? ================= */
  // [lo, hi, major, minor, unit]
  // [lo, hi, major, minor, unit]: every scale the skill uses, built from the gaps between numbers and the mark sizes
  var ST_EASY = [], ST_GOLD = [];
  [[10, 1], [10, 2], [10, 5], [20, 5]].forEach(function (p) { [0, 10, 20, 30].forEach(function (lo) { [2, 3].forEach(function (k) { var hi = lo + k * p[0]; if (hi <= 50 && (p[1] > 1 || k === 2)) ST_EASY.push([lo, hi, p[0], p[1]]); }); }); });
  [[20, 2], [20, 10], [50, 10, '°F'], [50, 5, '°F'], [20, 5, '°F'], [20, 2, '°F'], [10, 2, '°F']].forEach(function (p) { [0, 10, 20, 30, 40, 50, 60].forEach(function (lo) { [2, 3].forEach(function (k) { var hi = lo + k * p[0]; if (hi <= (p[2] ? 100 : 50) && (p[0] !== 50 || lo === 0) && (p[0] !== 20 || lo % 20 === 0 || !p[2])) ST_GOLD.push(p[2] ? [lo, hi, p[0], p[1], p[2]] : [lo, hi, p[0], p[1]]); }); }); });
  function stepModel(sc) { return function () { return boxH([[thermoSVG({ lo: sc[0], hi: sc[1], major: sc[2], minor: sc[3], v: sc[0] + sc[2], hops: true, noLabel: true, from: sc[0], unit: sc[4], h: qh() })]]) + lineH('From ' + sc[0] + ' to ' + (sc[0] + sc[2]) + ': ' + sc[2] / sc[3] + ' steps'); }; }
  function stepMake(lv, R) {
    var q = { fam: 'step', lv: lv, claim: 'read-temp', model: modelFor(lv), kind: 'step' }, sc, u;
    if (lv === 3) { var pr = pick([[10, 1], [10, 2], [10, 5], [20, 2], [20, 5], [20, 10]], R), lo = pick([0, 10, 20, 30], R); sc = [lo, lo + 2 * pr[0], pr[0], pr[1]]; }
    else sc = pick(lv === 4 ? ST_GOLD : ST_EASY, R);
    u = sc[4] || '°C'; q.sc = sc; q.ansV = sc[3]; q.key = 'st-' + sc.join('.') + '-' + lv;
    var n = sc[2] / sc[3];
    q.text = lv === 3 ? 'A thermometer has ' + sc[0] + ' and ' + (sc[0] + sc[2]) + ' written on it, with ' + n + ' equal steps from ' + sc[0] + ' to ' + (sc[0] + sc[2]) + '. How much is each step worth?' : 'How much is each small mark worth on this thermometer?';
    var vals = [1, 2, 5, 10]; if (vals.indexOf(sc[2]) < 0) vals.push(sc[2]);
    var det = choiceQ(q, vals.map(function (v) { return { t: deg(v, u), ok: v === sc[3], tag: v === 1 ? 'scale-reading' : v === sc[2] ? 'nearest-label' : 'count-error' }; }), R, true);
    var bare = function () { return boxH([[thermoSVG({ lo: sc[0], hi: sc[1], major: sc[2], minor: sc[3], v: null, unit: u, h: qh() })]]); };
    if (lv !== 3) setFig(q, bare, stepModel(sc), 'Show me the steps');
    q.explain = { steps: ['From ' + sc[0] + ' to ' + (sc[0] + sc[2]) + ' is ' + sc[2] + ' degrees.', 'There are ' + n + ' equal steps.', sc[2] + ' shared into ' + n + ' steps is ' + sc[3] + ' each, so each mark is ' + deg(sc[3], u) + '.'], fig: html(function () { return boxH([[thermoSVG({ lo: sc[0], hi: sc[0] + sc[2], major: sc[2], minor: sc[3], v: sc[0] + sc[2], hops: true, noLabel: true, from: sc[0], unit: u, h: phone() ? 90 : eh(), scale: phone() ? 0.9 : 1 })]]); }) };
    return finish(q, det, {
      'scale-reading': 'Not every mark is 1 degree. ' + n + ' steps make ' + sc[2] + ' degrees here, so each step is ' + sc[3] + '.',
      'nearest-label': 'That is the jump from one number to the next. Count the small steps between them and share the ' + sc[2] + ' degrees.',
      'count-error': 'Count the small steps from ' + sc[0] + ' to ' + (sc[0] + sc[2]) + ', then share ' + sc[2] + ' degrees between them.'
    });
  }
  function stepAudit(q) {
    var sc = q.sc; if (sc[2] % sc[3]) return 'scale';
    if (q.choices[q.ans] !== deg(sc[3], sc[4] || '°C')) return 'step answer';
    if (q.lv === 3) return q.fig || !q.explain.fig ? 'level 3 should be words only' : '';
    return levelAudit(q, true);
  }

  /* ================= READ (1s and 2s) and READ5 (5s and 10s): what temperature does it show? ================= */
  var RD_SC = [[0, 20, 10, 1], [10, 30, 10, 1], [20, 40, 10, 1], [0, 20, 10, 2], [10, 30, 10, 2], [20, 40, 10, 2], [30, 50, 10, 2], [0, 40, 10, 2], [10, 50, 10, 2]];
  var RD_GOLD = [[0, 40, 20, 2], [10, 50, 20, 2], [20, 50, 10, 2], [30, 50, 10, 1]];
  var R5_SC = [[0, 50, 10, 5], [0, 40, 20, 5], [10, 50, 20, 5], [0, 40, 10, 5], [0, 100, 50, 10, '°F'], [20, 50, 10, 5]];
  var R5_GOLD = [[0, 100, 20, 5, '°F'], [0, 100, 50, 10, '°F'], [0, 100, 50, 5, '°F'], [10, 50, 20, 5]];
  var CTX_C = [['Riyadh', 'in July', [34, 48]], ['Riyadh', 'on a January night', [4, 14]], ['The AISR classroom', 'this morning', [18, 26]], ['Riyadh', 'on a spring afternoon', [24, 36]], ['Riyadh', 'in December', [10, 24]], ['The school pool', 'today', [24, 32]]];
  var CTX_F = [['Chicago', 'in January', [5, 35]], ['New York', 'in July', [70, 95]], ['Chicago', 'in spring', [40, 65]], ['New York', 'in autumn', [45, 70]]];
  function readings(lo, major, minor, v) { var below = lo + Math.floor((v - lo) / major) * major; return { below: below, ones: [below + (v - below) / minor, lo + (v - lo) / minor], nearest: lo + Math.round((v - lo) / major) * major }; }
  function detectRead(lo, major, minor, v) {
    var r = readings(lo, major, minor, v);
    return function (x) {
      if (minor > 1 && r.ones.indexOf(x) >= 0) return 'scale-reading';
      if (x === r.nearest || x === r.below || x === r.below + major) return 'nearest-label';
      if (Math.abs(x - v) === minor) return 'slip';
      return minor > 1 ? 'scale-reading' : 'count-error';
    };
  }
  function countUp(below, v, minor) { var c = []; for (var x = below + minor; x <= v; x += minor) c.push(x); return c; }
  function readMake(fam, lv, R) {
    var gold = lv === 4, pool = fam === 'read' ? (gold ? RD_SC.slice(3).concat(RD_GOLD) : lv === 1 ? RD_SC.slice(0, 7) : RD_SC) : (gold ? R5_GOLD.concat(R5_SC.slice(0, 3)) : R5_SC), sc, v, ctx = null;
    for (var g = 0; g < 200; g++) {
      sc = pick(pool, R); var u0 = sc[4] || '°C';
      if (gold) { ctx = pick(u0 === '°F' ? CTX_F : CTX_C, R); v = ri(Math.max(sc[0] + 1, ctx[2][0]), Math.min(sc[1] - 1, ctx[2][1]), R); v = sc[0] + Math.round((v - sc[0]) / sc[3]) * sc[3]; }
      else v = sc[0] + sc[3] * ri(1, (sc[1] - sc[0]) / sc[3] - 1, R);
      if (scaleOk(sc, v) && (v - sc[0]) % sc[2] !== 0 && v < 100 && (!ctx || (v >= ctx[2][0] && v <= ctx[2][1]))) break;
    }
    var u = sc[4] || '°C', r = readings(sc[0], sc[2], sc[3], v);
    var q = { fam: fam, lv: lv, claim: 'read-temp', model: modelFor(lv), kind: fam, sc: sc, v: v, ans: v, places: ['t', 'o'], key: fam + '-' + sc.join('.') + '-' + v };
    q.text = ctx ? ctx[0] + ' ' + ctx[1] + '. What temperature does the thermometer show, in ' + u + '?' : 'What temperature does the thermometer show?';
    var o = { lo: sc[0], hi: sc[1], major: sc[2], minor: sc[3], v: v, unit: u };
    var bare = function () { return boxH([[thermoSVG(Object.assign({ h: qh() }, o))]]); };
    var model = function () { return boxH([[thermoSVG(Object.assign({ h: qh(), hops: true }, o)), 'Each mark: ' + deg(sc[3], u)]]); };
    setFig(q, bare, model, 'Show me how to count');
    var cnt = countUp(r.below, v, sc[3]);
    q.explain = { steps: ['From ' + sc[0] + ' to ' + (sc[0] + sc[2]) + ' there are ' + sc[2] / sc[3] + ' steps, so each mark is ' + sc[3] + '.', 'Start at ' + r.below + ' and count up by ' + sc[3] + 's: ' + cnt.join(', ') + '.', 'It shows ' + deg(v, u) + '.'],
      fig: html(function () { return boxH([[explainThermo(o)]]); }) };
    var ones = r.ones[0];
    return finish(q, detectRead(sc[0], sc[2], sc[3], v), {
      'scale-reading': 'Check what each mark is worth first. Here each mark is ' + sc[3] + ' degrees' + (sc[3] > 1 ? ', not 1' : '') + '. Count up by ' + sc[3] + 's from ' + r.below + '.' + (sc[3] > 1 && ones !== v ? '' : ''),
      'nearest-label': 'The red line is not on a number. Start at ' + r.below + ' and count the marks up to the red line.',
      'slip': 'So close! Count the marks again, one at a time, from ' + r.below + '.',
      'count-error': 'Find what each mark is worth, then count up from ' + r.below + ' to the top of the red line.'
    });
  }
  function readAudit(q) {
    var sc = q.sc;
    if (!scaleOk(sc, q.v) || q.ans !== q.v || (q.v - sc[0]) % sc[2] === 0) return 'reading ' + q.v + ' on ' + sc.join(',');
    if (q.fam === 'read' && sc[3] > 2) return 'read uses 1s and 2s';
    if (q.fam === 'read5' && sc[3] < 5) return 'read5 uses 5s and 10s';
    return levelAudit(q, true);
  }

  /* ================= SHOW: which thermometer shows the temperature? (set-temp, picture choices) ================= */
  var SH = { 1: [[10, 30, 10, 1], [20, 40, 10, 1], [0, 20, 10, 2], [10, 30, 10, 2], [20, 40, 10, 2], [30, 50, 10, 2]], 3: [[0, 20, 10, 2], [20, 40, 10, 2], [30, 50, 10, 2], [0, 40, 20, 5], [10, 50, 20, 5], [0, 50, 10, 5], [10, 50, 10, 2]] };
  SH[2] = SH[1].concat([[0, 40, 20, 5], [0, 50, 10, 5]]); SH[4] = SH[3];
  function showMake(lv, R) {
    var sc, v, w, ctx = null, opts;
    for (var g = 0; g < 300; g++) {
      sc = pick(SH[lv], R);
      if (lv === 4) { ctx = pick(CTX_C, R); v = ri(Math.max(sc[0] + 1, ctx[2][0]), Math.min(sc[1] - 1, ctx[2][1]), R); v = sc[0] + Math.round((v - sc[0]) / sc[3]) * sc[3]; if (v < ctx[2][0] || v > ctx[2][1]) continue; }
      else v = sc[0] + sc[3] * ri(1, (sc[1] - sc[0]) / sc[3] - 1, R);
      if (!scaleOk(sc, v) || (v - sc[0]) % sc[2] === 0) continue;
      var r = readings(sc[0], sc[2], sc[3], v);
      opts = [{ v: v, ok: true }];
      w = r.below + (v - r.below) * sc[3]; if (sc[3] > 1 && w !== v && w <= sc[1]) opts.push({ v: w, tag: 'scale-reading' });
      if (r.nearest !== v) opts.push({ v: r.nearest, tag: 'nearest-label' });
      [v + sc[3], v - sc[3], v + 2 * sc[3]].forEach(function (x) { if (opts.length < 3 && x > sc[0] && x <= sc[1] && !opts.some(function (o) { return o.v === x; })) opts.push({ v: x, tag: 'slip' }); });
      if (opts.length === 3 && opts.filter(function (o) { return o.v === v; }).length === 1) break;
    }
    var u = '°C', q = { fam: 'show', lv: lv, claim: 'set-temp', model: modelFor(lv), kind: 'show', sc: sc, v: v, key: 'sh-' + sc.join('.') + '-' + v };
    q.text = ctx ? ctx[0] + ' ' + ctx[1] + ' was ' + deg(v) + '. Which thermometer shows ' + deg(v) + '?' : 'Which thermometer shows ' + deg(v) + '?';
    var L = ['A', 'B', 'C'];
    opts = shuffle(opts, R);
    var det = choiceQ(q, opts.map(function (o, i) { return { t: L[i], ok: !!o.ok, tag: o.tag }; }), R, true);
    q.vals = opts.map(function (o) { return o.v; });
    var r2 = readings(sc[0], sc[2], sc[3], v);
    var three = function () { var ph = phone(); return boxH(opts.map(function (o, i) { return [thermoSVG({ lo: sc[0], hi: sc[1], major: sc[2], minor: sc[3], v: o.v, unit: u, h: ph ? 130 : 180, scale: ph ? 0.78 : 1 }), L[i]]; })); };
    setFig(q, three, function () { return three() + lineH('Each mark is ' + deg(sc[3]) + '. Count up by ' + sc[3] + 's from ' + r2.below + '.'); }, 'Show me a hint');
    q.explain = { steps: ['Each mark is ' + sc[3] + ' degrees.', 'Start at ' + r2.below + ' and count up by ' + sc[3] + 's: ' + countUp(r2.below, v, sc[3]).join(', ') + '.', 'The red line should stop there: thermometer ' + L[q.ans] + '.'],
      fig: html(function () { return boxH([[explainThermo({ lo: sc[0], hi: sc[1], major: sc[2], minor: sc[3], v: v, unit: u }), L[q.ans]]]); }) };
    return finish(q, det, {
      'scale-reading': 'That thermometer counts every mark as 1. Each mark is ' + sc[3] + ' degrees here, so count up by ' + sc[3] + 's.',
      'nearest-label': 'That red line stops on ' + r2.nearest + ', a numbered mark. ' + v + ' is between the numbers: count the marks from ' + r2.below + '.',
      'slip': 'So close! That one is one mark away. Count the marks again from ' + r2.below + '.',
      'count-error': 'Count up by ' + sc[3] + 's from ' + r2.below + ' to find where the red line should stop.'
    });
  }
  function showAudit(q) {
    var sc = q.sc; if (!scaleOk(sc, q.v)) return 'scale';
    if (q.vals[q.ans] !== q.v || q.vals.filter(function (x) { return x === q.v; }).length !== 1) return 'show answer';
    if (q.choices.length !== 3) return 'three thermometers';
    return levelAudit(q, true);
  }

  /* ================= CHANGE: how many degrees warmer or colder? ================= */
  var TIMES = [['7 am', 'noon', 1], ['dawn', '2 pm', 1], ['9 am', '1 pm', 1], ['noon', 'evening', -1], ['3 pm', 'midnight', -1], ['afternoon', 'night', -1]];
  var AT = { dawn: 'at dawn', evening: 'in the evening', afternoon: 'in the afternoon', night: 'at night' };
  function at(t) { return AT[t] || 'at ' + t; }
  function changeMake(lv, R) {
    var a, b, t, lo, minor = lv === 4 ? 2 : 1, span = lv === 4 ? 40 : 20;
    for (var g = 0; g < 300; g++) {
      t = pick(TIMES, R);
      if (lv === 3) { a = ri(4, 46, R); b = ri(4, 46, R); }
      else { lo = pick(lv === 4 ? [0, 10] : [0, 10, 20, 30], R); a = lo + minor * ri(1, span / minor - 1, R); b = lo + minor * ri(1, span / minor - 1, R); }
      if (t[2] < 0) { var x = a; a = Math.max(a, b); b = Math.min(x, b); } else { var y = a; a = Math.min(a, b); b = Math.max(y, b); }
      var d = Math.abs(b - a);
      if (d >= 3 && Math.min(a, b) >= 2 && d !== a && d !== b && (lv !== 4 || ((a - lo) % 10 && (b - lo) % 10)) && (lv === 3 ? d <= 35 : true)) break;
    }
    var warm = b > a, ans = Math.abs(b - a), word = warm ? 'warmer' : 'colder';
    var q = { fam: 'change', lv: lv, claim: 'change', model: modelFor(lv), kind: 'change', a: a, b: b, t: t, ans: ans, places: ['t', 'o'], key: 'ch-' + a + '-' + b + '-' + lv };
    var sc = lv === 4 ? [lo, lo + 40, 10, 2] : [Math.floor(Math.min(a, b) / 10) * 10, Math.floor(Math.min(a, b) / 10) * 10 + 20, 10, 1];
    if (lv < 3 && Math.max(a, b) > sc[1]) sc[1] += 10;
    q.sc = sc;
    var two = function (h, capd) { return boxH([[thermoSVG({ lo: sc[0], hi: sc[1], major: sc[2], minor: sc[3], v: a, h: h }), cap(t[0]) + (capd ? ': ' + deg(a) : '')], [thermoSVG({ lo: sc[0], hi: sc[1], major: sc[2], minor: sc[3], v: b, h: h }), cap(t[1]) + (capd ? ': ' + deg(b) : '')]]); };
    if (lv === 3) q.text = 'In Riyadh it was ' + deg(a) + ' ' + at(t[0]) + ' and ' + deg(b) + ' ' + at(t[1]) + '. How many degrees ' + word + ' was it ' + at(t[1]) + '?';
    else if (lv === 4) q.text = 'Read both thermometers. How many degrees ' + word + ' was it ' + at(t[1]) + ' than ' + at(t[0]) + '?';
    else q.text = 'How many degrees ' + word + ' was it ' + at(t[1]) + ' than ' + at(t[0]) + '?';
    if (lv === 4) q.fig = html(function () { return two(qh(), false); });
    else if (lv < 3) setFig(q, function () { return two(qh(), true); }, function () { return two(phone() ? 120 : 170, true) + stripH(a, b); }, 'Show me how to count up');
    var st = stopsOf(a, b), hops = []; for (var i = 1; i < st.length; i++) hops.push(st[i] - st[i - 1]);
    q.explain = { steps: [(lv === 4 ? 'The thermometers show ' + deg(a) + ' and ' + deg(b) + '. ' : '') + 'Count up from ' + Math.min(a, b) + ' to ' + Math.max(a, b) + ': ' + st.join(' ➜ ') + '.', 'The jumps: ' + hops.join(' + ') + ' = ' + ans + '.', 'It was ' + ans + ' degrees ' + word + '.'],
      fig: html(function () { return jumpSVG(Math.min(a, b), ans, true); }) };
    return finish(q, function (v) {
      if (v === b || v === a) return 'change-as-end';
      if (v === a + b) return 'op-confusion';
      if (lv === 4 && (v * 2 === ans || v === Math.abs(b - a) / 2)) return 'scale-reading';
      if (Math.abs(v - ans) === 1 || Math.abs(v - ans) === 10) return 'slip';
      return 'count-error';
    }, {
      'change-as-end': 'That is a temperature, not the change. The change is how far the red line moved: from ' + Math.min(a, b) + ' to ' + Math.max(a, b) + '.',
      'op-confusion': 'You added the two temperatures. To find the change, count up from ' + Math.min(a, b) + ' to ' + Math.max(a, b) + ', or subtract.',
      'scale-reading': 'Each mark is 2 degrees on these thermometers. Read both numbers first, then find the change.',
      'slip': 'So close! Count up again: ' + st.join(' ➜ ') + '.',
      'count-error': 'Count up from ' + Math.min(a, b) + ' to ' + Math.max(a, b) + ' in jumps: to the next ten first, then the rest.'
    });
  }
  function changeAudit(q) {
    if (q.ans !== Math.abs(q.b - q.a) || q.ans < 3) return 'change answer';
    if ((q.t[2] > 0) !== (q.b > q.a)) return 'warmer/colder does not match the times';
    if (q.lv !== 3 && (q.a < q.sc[0] || q.b < q.sc[0] || q.a > q.sc[1] || q.b > q.sc[1] || (q.a - q.sc[0]) % q.sc[3] || (q.b - q.sc[0]) % q.sc[3])) return 'values off the scale';
    if (q.lv === 4) return q.fig && q.explain.fig ? '' : 'gold needs two thermometers';
    return levelAudit(q, false);
  }

  /* ================= AFTER: the temperature after a change ================= */
  var AFT = [['at 8 am', 'by noon', 1], ['at sunrise', 'by 2 pm', 1], ['at 6 am', 'by lunchtime', 1], ['at 3 pm', 'by night', -1], ['at noon', 'by sunset', -1], ['at 5 pm', 'by midnight', -1]];
  function afterMake(lv, R) {
    var a, d, t, ans, form = lv === 4 && R() < 0.5 ? 'start' : 'end';
    for (var g = 0; g < 300; g++) {
      t = pick(AFT, R); a = ri(lv === 4 ? 8 : 5, lv === 4 ? 46 : 40, R); d = ri(3, lv >= 3 ? 19 : 12, R);
      ans = t[2] > 0 ? a + d : a - d;
      if (ans >= 2 && ans <= 49 && d !== ans && d !== a && (t[2] > 0 ? a - d : a + d) >= 0) break;
    }
    var warm = t[2] > 0, q = { fam: 'after', lv: lv, claim: form === 'start' ? 'apply' : 'change', model: modelFor(lv), kind: 'after-' + form, a: a, d: d, warm: warm, places: ['t', 'o'] };
    var e = warm ? a + d : a - d;
    if (form === 'start') { // the start is unknown: it changed by d to e
      q.ans = a; q.e = e; q.key = 'af-s-' + e + '-' + d + '-' + warm;
      q.text = 'In Riyadh the temperature ' + (warm ? 'rose' : 'fell') + ' ' + d + ' degrees to ' + deg(e) + ' ' + t[1].replace('by ', 'at ') + '. What was it ' + t[0] + '?';
      q.explain = { steps: ['Work backwards from ' + deg(e) + '.', 'It ' + (warm ? 'rose' : 'fell') + ' ' + d + ', so ' + (warm ? 'take away ' + d + ': ' + e + ' − ' + d : 'add ' + d + ' back: ' + e + ' + ' + d) + ' = ' + a + '.', 'It was ' + deg(a) + ' ' + t[0] + '.'], fig: html(function () { return jumpSVG(a, warm ? d : -d, true); }) };
      return finish(q, function (v) { if (v === e || v === d) return 'change-as-end'; if (v === (warm ? e + d : e - d)) return 'op-confusion'; if (Math.abs(v - a) === 1 || Math.abs(v - a) === 10) return 'slip'; return 'count-error'; }, {
        'change-as-end': 'The question asks for the temperature at the start. Start at ' + deg(e) + ' and go back ' + d + ' degrees.',
        'op-confusion': 'Going backwards flips the jump. It ' + (warm ? 'rose' : 'fell') + ', so ' + (warm ? 'count back' : 'count up') + ' ' + d + ' from ' + e + '.',
        'slip': 'So close! Check your jump of ' + d + ' again.',
        'count-error': 'Start at ' + deg(e) + ' and ' + (warm ? 'count back' : 'count up') + ' ' + d + ' degrees.'
      });
    }
    q.ans = ans; q.key = 'af-e-' + a + '-' + d + '-' + warm + '-' + lv;
    q.text = 'It was ' + deg(a) + ' ' + t[0] + '. ' + cap(t[1]) + ' it was ' + d + ' degrees ' + (warm ? 'warmer' : 'colder') + '. What was the temperature ' + t[1].replace('by ', 'at ') + '?';
    if (lv === 4) q.text = 'Riyadh ' + t[0] + ': ' + deg(a) + '. ' + cap(t[1]) + ' it ' + (warm ? 'warmed up' : 'cooled down') + ' by ' + d + ' degrees. What was the temperature then?';
    if (lv < 3) setFig(q, function () { return lineH(deg(a) + ' then ' + (warm ? '⬆️ ' : '⬇️ ') + d + ' degrees ' + (warm ? 'warmer' : 'colder')); }, function () { return jumpSVG(a, warm ? d : -d, false); }, 'Show me a number line');
    var mid = warm ? Math.ceil((a + 1) / 10) * 10 : Math.floor((a - 1) / 10) * 10, h1 = Math.abs(mid - a), useMid = h1 < d && h1 > 0;
    q.explain = { steps: ['Start at ' + a + '. ' + (warm ? 'Warmer means count up' : 'Colder means count back') + ' ' + d + '.', useMid ? (warm ? a + ' + ' + h1 + ' = ' + mid + ', then + ' + (d - h1) + ' = ' + ans + '.' : a + ' − ' + h1 + ' = ' + mid + ', then − ' + (d - h1) + ' = ' + ans + '.') : a + (warm ? ' + ' : ' − ') + d + ' = ' + ans + '.', 'It was ' + deg(ans) + '.'], fig: html(function () { return jumpSVG(a, warm ? d : -d, true); }) };
    return finish(q, function (v) { if (v === d) return 'change-as-end'; if (v === (warm ? a - d : a + d)) return 'op-confusion'; if (Math.abs(v - ans) === 1 || Math.abs(v - ans) === 10) return 'slip'; return 'count-error'; }, {
      'change-as-end': d + ' is how much it changed, not the new temperature. Start at ' + a + ' and ' + (warm ? 'count up' : 'count back') + ' ' + d + '.',
      'op-confusion': (warm ? 'Warmer means the temperature goes up: add.' : 'Colder means the temperature goes down: subtract.'),
      'slip': 'So close! Check the jump of ' + d + ' from ' + a + ' again.',
      'count-error': 'Start at ' + a + ' and ' + (warm ? 'count up' : 'count back') + ' ' + d + ': jump to the ' + (warm ? 'next' : 'last') + ' ten first.'
    });
  }
  function afterAudit(q) {
    if (q.kind === 'after-start') { if ((q.warm ? q.ans + q.d : q.ans - q.d) !== q.e) return 'start answer'; if (q.lv !== 4) return 'unknown start is gold'; return q.explain.fig ? '' : 'no model after a miss'; }
    if (q.ans !== (q.warm ? q.a + q.d : q.a - q.d) || q.ans < 0) return 'end answer';
    if (q.lv === 4) return q.fig ? 'gold is words only' : q.explain.fig ? '' : 'no model after a miss';
    return levelAudit(q, false);
  }

  /* ================= COMPARE: which is hotter? (read the numbers, not the height) ================= */
  var SMALL = [[0, 20, 10, 2], [0, 10, 10, 1], [10, 30, 10, 2], [0, 30, 10, 2]], BIG = [[0, 50, 10, 5], [0, 40, 20, 5], [0, 100, 50, 10]];
  function hgt(s, v) { return (v - s[0]) / (s[1] - s[0]); }
  function cmpGen(R, same) {
    for (var g = 0; g < 400; g++) {
      var s1 = pick(SMALL, R), s2 = pick(BIG, R);
      var v1 = s1[0] + s1[3] * ri(1, (s1[1] - s1[0]) / s1[3] - 1, R), v2 = s2[0] + s2[3] * ri(1, (s2[1] - s2[0]) / s2[3] - 1, R);
      if (same) v2 = v1;
      if (!scaleOk(s2, v2) || v2 > 50) continue;
      if (same ? Math.abs(hgt(s1, v1) - hgt(s2, v2)) > 0.2 : (hgt(s1, v1) - hgt(s2, v2) > 0.15 && v1 < v2)) return { small: s1.concat([v1]), big: s2.concat([v2]) };
    }
    return { small: [0, 20, 10, 2, 16], big: [0, 50, 10, 5, same ? 16 : 25] };
  }
  function figPair(A, B, help, small) {
    var h = small ? (phone() ? 96 : 150) : phone() ? 120 : 190, k = phone() ? (small ? 0.75 : 0.92) : 1;
    return boxH([[thermoSVG({ lo: A[0], hi: A[1], major: A[2], minor: A[3], v: A[4], h: h, scale: k }), 'A' + (help ? ': marks of ' + A[3] : '')], [thermoSVG({ lo: B[0], hi: B[1], major: B[2], minor: B[3], v: B[4], h: h, scale: k }), 'B' + (help ? ': marks of ' + B[3] : '')]]);
  }
  function compareMake(lv, R) {
    var form = lv === 4 ? pick(['plain', 'same', 'marks'], R) : 'plain', hot = R() < 0.5, G = cmpGen(R, form === 'same'), flip = R() < 0.5;
    var A = flip ? G.big : G.small, B = flip ? G.small : G.big;
    var q = { fam: 'compare', lv: lv, claim: 'compare', model: modelFor(lv), kind: 'compare-' + form, A: A, B: B, hot: hot, key: 'cp-' + form + A.join('.') + '-' + B.join('.') + hot };
    var tallA = hgt(A, A[4]) > hgt(B, B[4]), want = form === 'same' ? 2 : hot ? (A[4] > B[4] ? 0 : 1) : (A[4] < B[4] ? 0 : 1), who = pick(NAMES, R);
    if (form === 'marks') {
      var nA = Math.round((A[4] - A[0]) / A[3]), nB = Math.round((B[4] - B[0]) / B[3]);
      q.text = who + ' counts ' + nA + ' marks up on A and ' + nB + ' on B, and says ' + (nA > nB ? 'A' : 'B') + ' is hotter. Is ' + who + ' right?';
      var moreA = nA > nB, rightSays = (moreA ? A[4] > B[4] : B[4] > A[4]);
      if (nA === nB || rightSays) { form = 'plain'; q.kind = 'compare-plain'; }
      else {
        var det0 = choiceQ(q, [{ t: 'No: ' + (A[4] > B[4] ? 'A' : 'B') + ' is hotter', ok: true }, { t: 'Yes: more marks is hotter', tag: 'marks-not-degrees' }, { t: 'You cannot tell', tag: 'count-error' }], R);
        q.wantT = 'No: ' + (A[4] > B[4] ? 'A' : 'B') + ' is hotter';
        q.fig = html(function () { return figPair(A, B, false); });
        q.explain = { steps: ['A shows ' + deg(A[4]) + '. B shows ' + deg(B[4]) + '.', 'The marks are worth different amounts: ' + A[3] + ' on A and ' + B[3] + ' on B.', (A[4] > B[4] ? 'A' : 'B') + ' is hotter, so ' + who + ' is not right.'], fig: html(function () { return figPair(A, B, true, true); }) };
        return finish(q, det0, {
          'marks-not-degrees': 'More marks does not always mean hotter. The marks are worth different amounts, so read each number first.',
          'count-error': 'You can tell! Read each thermometer: find what each mark is worth, then compare the numbers.'
        });
      }
    }
    q.text = form === 'same' ? 'Read both thermometers. Which is hotter?' : 'Which thermometer shows the ' + (hot ? 'hotter' : 'colder') + ' temperature?';
    if (form === 'same') q.hot = hot = true;
    want = form === 'same' ? 2 : hot ? (A[4] > B[4] ? 0 : 1) : (A[4] < B[4] ? 0 : 1);
    var tallIdx = tallA ? 0 : 1;
    var det = choiceQ(q, ['Thermometer A', 'Thermometer B', 'They are the same'].map(function (t, i) { return { t: t, ok: i === want, tag: i === tallIdx ? 'marks-not-degrees' : 'count-error' }; }), R, true);
    q.want = want;
    if (lv === 4 || lv === 3) q.fig = html(function () { return figPair(A, B, false); });
    else setFig(q, function () { return figPair(A, B, false); }, function () { return figPair(A, B, true); }, 'Show me what the marks are worth');
    q.explain = { steps: ['A: each mark is ' + A[3] + ', so A shows ' + deg(A[4]) + '.', 'B: each mark is ' + B[3] + ', so B shows ' + deg(B[4]) + '.', form === 'same' ? 'Both are ' + deg(A[4]) + ': the same, even though one red line is taller.' : (want === 0 ? 'A' : 'B') + ' is ' + (hot ? 'hotter' : 'colder') + '. Compare the numbers, not the heights.'], fig: html(function () { return figPair(A, B, true, true); }) };
    return finish(q, det, {
      'marks-not-degrees': 'The taller red line is not always hotter. Read the numbers, not the heights.',
      'count-error': 'Read both numbers first, then compare them.'
    });
  }
  function compareAudit(q) {
    var A = q.A, B = q.B;
    if (!scaleOk(A, A[4]) || !scaleOk(B, B[4])) return 'compare scale';
    if (q.kind === 'compare-marks') { if (q.choices[q.ans] !== q.wantT || A[4] === B[4]) return 'marks answer'; return q.fig && q.explain.fig ? '' : 'pictures'; }
    if (q.kind === 'compare-same') { if (A[4] !== B[4] || q.ans !== 2) return 'same answer'; }
    else { var want = q.hot ? (A[4] > B[4] ? 0 : 1) : (A[4] < B[4] ? 0 : 1); if (q.ans !== want || A[4] === B[4]) return 'compare answer'; if ((hgt(A, A[4]) > hgt(B, B[4])) !== (A[4] < B[4])) return 'the taller red line should be the colder one'; }
    if (q.lv >= 3) return q.fig && q.model === 'none' ? '' : 'pictures without help at level 3 and gold';
    return levelAudit(q, true);
  }

  /* ================= UNITS: benchmarks, and °C is not °F ================= */
  var THINGS = [['a comfy classroom', 22, [2, 52]], ['your body', 37, [7, 67]], ['water freezing into ice', 0, [30, 60]], ['a Riyadh afternoon in July', 45, [5, 15]], ['a cool January night in Riyadh', 9, [39, 49]], ['a swimming pool', 28, [3, 58]], ['the inside of a fridge', 4, [34, 44]], ['a cold drink with ice', 2, [32, 42]], ['a warm spring day', 30, [0, 60]], ['a hot bath', 40, [10, 70]],
    ['a sunny winter afternoon in Riyadh', 20, [0, 50]], ['a hot cup of tea', 70, [5, 25]], ['a snowy day in Seoul', 1, [31, 51]], ['the desert at noon in August', 46, [6, 16]], ['a cool March evening in Riyadh', 18, [48, 68]], ['a mild day in London', 15, [45, 65]]];
  function unitsMake(lv, R) {
    var form = lv <= 2 ? 'bench' : lv === 3 ? pick(['bench', 'cf'], R) : pick(['duo', 'cf', 'bench'], R);
    var q = { fam: 'units', lv: lv, claim: 'units', model: modelFor(lv), kind: 'units-' + form }, det;
    if (form === 'bench') {
      var th = pick(THINGS, R), wr = th[2];
      q.th = th; q.key = 'un-b-' + th[1] + '-' + lv;
      q.text = 'Which temperature is about right for ' + th[0] + '?';
      det = choiceQ(q, [{ t: deg(th[1]), ok: true }, { t: deg(wr[0]), tag: 'temp-sense' }, { t: deg(wr[1]), tag: 'temp-sense' }], R);
      if (lv <= 2) setFig(q, null, BENCH, 'Show me temperatures I know');
      q.explain = { steps: ['Use temperatures you know: 0 °C freezing, 22 °C a classroom, 37 °C your body, 45 °C a Riyadh summer.', cap(th[0]) + ' is about ' + deg(th[1]) + '.'], fig: html(BENCH) };
      return finish(q, det, { 'temp-sense': 'Think of a temperature you know. ' + cap(th[0]) + ' is about ' + deg(th[1]) + '.', 'count-error': 'Compare with 0 °C, 22 °C and 37 °C.' });
    }
    if (form === 'cf') {
      var n = pick([10, 15, 20, 25, 30, 35, 40], R), colder = R() < 0.5;
      q.n = n; q.colder = colder; q.key = 'un-c-' + n + colder;
      q.text = 'Which is ' + (colder ? 'colder' : 'hotter') + ': ' + deg(n) + ' or ' + deg(n, '°F') + '?';
      det = choiceQ(q, [{ t: deg(n, colder ? '°F' : '°C'), ok: true }, { t: deg(n, colder ? '°C' : '°F'), tag: 'c-f-same' }, { t: 'They are the same', tag: 'c-f-same' }], R, true);
      q.explain = { steps: ['°C and °F are different scales.', n + ' °C is ' + (n * 9 / 5 + 32) + ' °F.', 'So ' + deg(n, '°F') + ' is colder' + (n * 9 / 5 + 32 < 32 ? '' : '') + ', and ' + deg(n) + ' is hotter.'], fig: html(function () { return duoSVG(n, eh()); }) };
      return finish(q, det, { 'c-f-same': 'The same number does not mean the same heat. ' + n + ' °C is ' + (n * 9 / 5 + 32) + ' °F, so ' + deg(n, '°F') + ' is much colder.', 'count-error': 'Look at both sides of the thermometer.' });
    }
    var c = pick([5, 10, 15, 20, 25, 30, 35], R), F = c * 9 / 5 + 32;
    q.c = c; q.key = 'un-d-' + c;
    q.text = 'The red line is at ' + deg(c) + '. What does the °F side show?';
    det = choiceQ(q, [{ t: deg(F, '°F'), ok: true }, { t: deg(c, '°F'), tag: 'c-f-same' }, { t: deg(F + 18, '°F'), tag: 'slip' }], R);
    q.fig = html(function () { return duoSVG(c, qh()); });
    q.explain = { steps: ['Look across from the top of the red line to the °F side.', deg(c) + ' is the same heat as ' + deg(F, '°F') + '.', 'The numbers are different, but it is the same temperature.'], fig: html(function () { return duoSVG(c, eh()); }) };
    return finish(q, det, { 'c-f-same': '°C and °F are different scales. Look across to the °F side: it shows ' + F + '.', 'slip': 'Look straight across from the top of the red line. The °F side shows ' + F + '.', 'count-error': 'Look across to the °F side.' });
  }
  function unitsAudit(q) {
    if (q.kind === 'units-bench') { if (q.choices[q.ans] !== deg(q.th[1])) return 'bench answer'; if (q.lv <= 2) return levelAudit(q, false); return q.fig ? 'no card at level 3 and gold' : ''; }
    if (q.kind === 'units-cf') { if (q.choices[q.ans] !== deg(q.n, q.colder ? '°F' : '°C')) return 'cf answer'; if (q.lv < 3) return 'cf is level 3 and up'; return q.fig ? 'words only' : ''; }
    if (q.kind === 'units-duo') { if (q.choices[q.ans] !== deg(q.c * 9 / 5 + 32, '°F') || q.lv !== 4) return 'duo answer'; return q.fig ? '' : 'duo needs the thermometer'; }
    return 'kind ' + q.kind;
  }

  /* ================= STORY: real temperatures (Riyadh and the world) ================= */
  function storyMake(lv, R) {
    var form = lv <= 2 ? pick(['month', 'cities', 'daynight'], R) : lv === 3 ? pick(['month', 'cities', 'daynight', 'forecast'], R) : pick(['two', 'start', 'cities', 'forecast'], R);
    var q = { fam: 'story', lv: lv, claim: 'apply', model: modelFor(lv), kind: 'story-' + form, places: ['t', 'o'] }, a, b, m, m2, c, who = pick(NAMES, R), tags = {};
    if (form === 'month') {
      do { m = ri(0, 11, R); m2 = ri(0, 11, R); } while (Math.abs(RIY_HI[m] - RIY_HI[m2]) < 4);
      a = RIY_HI[m]; b = RIY_HI[m2]; q.ans = Math.abs(a - b); q.key = 'sy-m-' + m + '-' + m2;
      q.text = 'In Riyadh, an afternoon in ' + MONTHS[m] + ' is about ' + deg(a) + '. In ' + MONTHS[m2] + ' it is about ' + deg(b) + '. How many degrees ' + (b > a ? 'hotter' : 'cooler') + ' is ' + MONTHS[m2] + '?';
      tags[a] = tags[b] = 'change-as-end'; tags[a + b] = 'op-confusion'; q.calc = [Math.max(a, b), '-', Math.min(a, b)];
    } else if (form === 'cities') {
      var jan = R() < 0.5; c = pick(jan ? JAN : JUL, R); a = jan ? RIY_HI[0] : RIY_HI[6]; b = c[1];
      if (a === b) { c = (jan ? JAN : JUL)[0]; b = c[1]; }
      q.ans = Math.abs(a - b); q.key = 'sy-c-' + c[0] + jan;
      q.text = 'On a ' + (jan ? 'January' : 'July') + ' afternoon it is about ' + deg(a) + ' in Riyadh and ' + deg(b) + ' in ' + c[0] + '. How many degrees ' + (a > b ? 'warmer' : 'cooler') + ' is Riyadh?';
      tags[a] = tags[b] = 'change-as-end'; tags[a + b] = 'op-confusion'; q.calc = [Math.max(a, b), '-', Math.min(a, b)];
    } else if (form === 'daynight') {
      m = ri(0, 11, R); a = RIY_HI[m]; b = RIY_LO[m]; q.ans = a - b; q.key = 'sy-d-' + m;
      q.text = 'In ' + MONTHS[m] + ', a Riyadh afternoon is about ' + deg(a) + ' and the night is about ' + deg(b) + '. How many degrees does it cool down at night?';
      tags[a] = tags[b] = 'change-as-end'; tags[a + b] = 'op-confusion'; q.calc = [a, '-', b];
    } else if (form === 'forecast') {
      a = ri(18, 44, R); var d0 = ri(3, 9, R), up = R() < 0.5; b = up ? a + d0 : a - d0;
      q.ans = b; q.key = 'sy-f-' + a + '-' + d0 + up;
      q.text = who + '’s weather app says Riyadh is ' + deg(a) + ' today. Tomorrow will be ' + d0 + ' degrees ' + (up ? 'warmer' : 'cooler') + '. What temperature will it be tomorrow?';
      tags[d0] = 'change-as-end'; tags[up ? a - d0 : a + d0] = 'op-confusion'; q.calc = [a, up ? '+' : '-', d0];
    } else if (form === 'start') {
      m = pick([4, 5, 6, 7, 8], R); b = RIY_HI[m]; var d1 = b - RIY_LO[m]; a = RIY_LO[m];
      q.ans = a; q.key = 'sy-s-' + m;
      q.text = 'One ' + MONTHS[m] + ' day in Riyadh the temperature rose ' + d1 + ' degrees from dawn to reach ' + deg(b) + ' in the afternoon. What was it at dawn?';
      tags[b] = tags[d1] = 'change-as-end'; tags[b + d1] = 'op-confusion'; q.calc = [b, '-', d1];
    } else { // two steps: rose, then fell
      a = ri(10, 30, R); var u1 = ri(5, 15, R), f1 = ri(3, 12, R); b = a + u1 - f1;
      while (b === u1 || b === f1 || b === a) { f1++; b = a + u1 - f1; }
      q.ans = b; q.u1 = u1; q.f1 = f1; q.key = 'sy-t-' + a + '-' + u1 + '-' + f1;
      q.text = 'At dawn it was ' + deg(a) + '. By 2 pm it was ' + u1 + ' degrees warmer. By evening it was ' + f1 + ' degrees cooler than at 2 pm. What was the temperature in the evening?';
      tags[a + u1] = 'change-as-end'; tags[a + u1 + f1] = 'op-confusion'; tags[a - u1 + f1] = 'op-confusion'; q.calc = [a, '+', u1, '-', f1];
    }
    q.a = a; q.b = b; delete tags[q.ans];
    var sNum = form === 'two' ? a : form === 'forecast' ? a : form === 'start' ? a : Math.min(a, b), jumpD = form === 'two' ? u1 - f1 : form === 'forecast' ? b - a : form === 'start' ? b - a : Math.abs(a - b);
    var model = function () { return form === 'two' ? jumpSVG(a, u1, true) + jumpSVG(a + u1, -f1, false) : jumpSVG(sNum, jumpD, form === 'forecast' || form === 'start' ? false : 'jump'); };
    if (lv < 3) setFig(q, function () { return '<div style="font-size:34px">🌡️ ' + (form === 'cities' ? '🌍' : '☀️ 🌙') + '</div>'; }, model, 'Show me a number line');
    var expl = { month: ['Find the difference between ' + a + ' and ' + b + '.', 'Count up from ' + Math.min(a, b) + ': ' + stopsOf(a, b).join(' ➜ ') + '.', 'It is ' + q.ans + ' degrees ' + (b > a ? 'hotter' : 'cooler') + '.'],
      cities: ['Find the difference between ' + a + ' and ' + b + '.', Math.max(a, b) + ' − ' + Math.min(a, b) + ' = ' + q.ans + '.', 'Riyadh is ' + q.ans + ' degrees ' + (a > b ? 'warmer' : 'cooler') + '.'],
      daynight: ['From ' + a + ' down to ' + b + ' is the change.', a + ' − ' + b + ' = ' + q.ans + '.', 'It cools down ' + q.ans + ' degrees.'],
      forecast: ['Start at ' + a + '. ' + (b > a ? 'Warmer: count up' : 'Cooler: count back') + ' ' + Math.abs(b - a) + '.', a + (b > a ? ' + ' : ' − ') + Math.abs(b - a) + ' = ' + b + '.', 'Tomorrow will be ' + deg(b) + '.'],
      start: ['Work backwards from ' + deg(b) + '.', 'It rose ' + (b - a) + ', so take it away: ' + b + ' − ' + (b - a) + ' = ' + a + '.', 'It was ' + deg(a) + ' at dawn.'],
      two: ['Dawn to 2 pm: ' + a + ' + ' + u1 + ' = ' + (a + u1) + '.', 'Then ' + f1 + ' cooler: ' + (a + u1) + ' − ' + f1 + ' = ' + b + '.', 'In the evening it was ' + deg(b) + '.'] }[form];
    q.explain = { steps: expl, fig: html(function () { return form === 'two' ? jumpSVG(a + u1, -f1, true) : jumpSVG(form === 'start' || form === 'forecast' ? a : Math.min(a, b), form === 'start' || form === 'forecast' ? b - a : Math.abs(a - b), true); }) };
    q.tagAt = tags;
    return finish(q, function (v) { if (tags[v]) return tags[v]; if (Math.abs(v - q.ans) === 1 || Math.abs(v - q.ans) === 10) return 'slip'; return 'count-error'; }, {
      'change-as-end': form === 'forecast' || form === 'start' || form === 'two' ? 'That number is a change or a different time. The question asks for a temperature: follow the jumps from ' + deg(form === 'start' ? b : a) + '.' : 'That is one of the temperatures. The question asks how much it changed: find the difference.',
      'op-confusion': form === 'forecast' ? (b > a ? 'Warmer means count up.' : 'Cooler means count back.') : form === 'two' ? 'Warmer goes up, cooler goes down. Do the steps one at a time.' : 'Adding the temperatures does not give the change. Count up from the smaller one, or subtract.',
      'slip': 'So close! Check the tens and the ones again.',
      'count-error': form === 'two' ? 'Do one step at a time: up ' + u1 + ', then down ' + f1 + '.' : 'Draw a number line and count the jumps.'
    });
  }
  function storyAudit(q) {
    var c = q.calc, v = c[0]; for (var i = 1; i < c.length; i += 2) v = c[i] === '+' ? v + c[i + 1] : v - c[i + 1];
    if (v !== q.ans || q.ans < 0) return 'story answer ' + q.ans + ' vs ' + v;
    if (q.tagAt[q.ans]) return 'right answer tagged';
    if (q.lv === 4 || q.lv === 3) return q.fig ? 'words only at level 3 and gold' : q.explain.fig ? '' : 'no model after a miss';
    if (q.lv === 1 && (q.model !== 'shown' || !q.fig)) return 'level 1 should show the number line';
    if (q.lv === 2 && (q.model !== 'reveal' || !q.fig)) return 'level 2 should hide the number line';
    return q.explain.fig ? '' : 'no model after a miss';
  }

  /* ================= WHITEBOARD: 600 x 340 ================= */
  function T(x, y, s, cls, style) { var o = { t: 'text', x: x, y: y, 'text-anchor': 'middle', cls: cls || 'lab', txt: String(s) }; if (style) o.style = style; return o; }
  function title(s, x) { return T(x || 300, 40, s, s.length <= 14 ? 'big' : 'lab'); }
  function final(s, x, y) { return T(x || 300, y || 318, s, s.length <= 12 ? 'big good' : 'lab good'); }
  var TOP = 70, TH_H = 210;
  // a thermometer on the board centred at cx; v = null for an empty tube
  function thermoInk(cx, sc, v, o) {
    o = o || {}; var top = o.top || TOP, h = o.h || TH_H, bot = top + h, ink = [];
    function Y(x) { return Math.round(bot - (x - sc[0]) / (sc[1] - sc[0]) * h); }
    ink.push({ t: 'rect', x: cx - 10, y: top - 10, width: 20, height: h + 20, rx: 10 });
    ink.push({ t: 'circle', cx: cx, cy: bot + 24, r: 15, cls: 'bulb', style: 'fill:' + (v != null ? RED : '#fff') + ';stroke:#22313F;stroke-width:3' });
    var n = Math.round((sc[1] - sc[0]) / sc[3]);
    for (var i = 0; i <= n; i++) { var x = sc[0] + i * sc[3], big = (x - sc[0]) % sc[2] === 0, y = Y(x); ink.push({ t: 'line', x1: cx + 10, x2: cx + (big ? 30 : 21), y1: y, y2: y, style: 'stroke-width:' + (big ? 4 : 2.5) }); if (big) ink.push(T(cx + 52, y + 7, x, 'tick', 'font-weight:700;fill:#22313F')); }
    if (v != null && !o.noRed) ink.push(redInk(cx, sc, v, o));
    return ink;
  }
  function redInk(cx, sc, v, o) { o = o || {}; var top = o.top || TOP, h = o.h || TH_H, bot = top + h, y = Math.round(bot - (v - sc[0]) / (sc[1] - sc[0]) * h); return { t: 'rect', x: cx - 5, y: y, width: 10, height: bot + 10 - y, cls: 'merc', style: 'fill:' + RED + ';stroke:' + RED + ';stroke-width:1' }; }
  function yOf(sc, x, o) { o = o || {}; var top = o.top || TOP, h = o.h || TH_H; return Math.round(top + h - (x - sc[0]) / (sc[1] - sc[0]) * h); }
  // count-up hops on the left of a board thermometer from a to b, with running numbers when there is room
  function hopInk(cx, sc, a, b, o) {
    var ink = [], step = sc[3], gap = Math.abs(yOf(sc, a + step, o) - yOf(sc, a, o)), every = gap >= 22 ? 1 : gap >= 11 ? 2 : 5;
    ink.push({ t: 'circle', cx: cx - 14, cy: yOf(sc, a, o), r: 5, cls: 'dotmark' });
    for (var x = a, k = 1; x < b; x += step, k++) {
      var y1 = yOf(sc, x, o), y2 = yOf(sc, x + step, o);
      ink.push({ t: 'path', d: 'M' + (cx - 14) + ' ' + y1 + ' Q' + (cx - 34) + ' ' + Math.round((y1 + y2) / 2) + ' ' + (cx - 14) + ' ' + y2, cls: 'hop' });
      // (a running number too close under the last one, which is always written, is left out)
      if (x + step === b || (k % every === 0 && b - (x + step) >= every * step - 1e-9)) ink.push(T(cx - 62, y2 + 7, x + step, 'tick', 'fill:#1D4E80;font-weight:700'));
    }
    return ink;
  }
  // a number line across the board from lo to hi at height y
  function lineInk(lo, hi, y) {
    var L = 40, Rr = 560, ink = [{ t: 'line', x1: L, x2: Rr, y1: y, y2: y, cls: 'axis' }], step = hi - lo > 30 ? 5 : 1;
    for (var v = lo; v <= hi; v += step) { var x = L + (v - lo) / (hi - lo) * (Rr - L), big = v % 10 === 0; ink.push({ t: 'line', x1: Math.round(x), x2: Math.round(x), y1: y - (big ? 12 : 6), y2: y + (big ? 12 : 6), cls: 'axis' }); if (big) ink.push(T(Math.round(x), y + 38, v, 'tick')); }
    return ink;
  }
  function lx(lo, hi, v) { return Math.round(40 + (v - lo) / (hi - lo) * 520); }
  function hopsLine(lo, hi, stops, y, back) {
    var ink = [], up = [];
    for (var i = 1; i < stops.length; i++) {
      var x1 = lx(lo, hi, stops[i - 1]), x2 = lx(lo, hi, stops[i]), d = stops[i] - stops[i - 1];
      ink.push({ t: 'path', d: 'M' + x1 + ' ' + (y - 8) + ' Q' + Math.round((x1 + x2) / 2) + ' ' + (y - 70) + ' ' + x2 + ' ' + (y - 8), cls: 'hop' + (back ? ' back' : '') });
      ink.push(T(Math.round((x1 + x2) / 2), y - 48, (d < 0 ? '−' : '+') + Math.abs(d), 'small' + (back ? ' red' : '')));
      up.push(Math.abs(d));
    }
    return { ink: ink, parts: up };
  }
  function others(q, gen, R) { for (var g = 0; g < 60; g++) { var x = gen(R); if (x.key !== q.key && (x.v == null || x.v !== q.v)) return x; } return gen(R); }

  var boards = {
    step: function (q, R) {
      var sc; do { sc = pick(ST_EASY.filter(function (s) { return s[3] > 1; }), R); } while (q.sc && sc.join() === q.sc.join());
      var n = sc[2] / sc[3], s2 = [sc[0], sc[0] + sc[2], sc[2], sc[3]], o = { top: 60, h: 220 }, ink = [];
      for (var k = 1; k <= n; k++) ink.push(T(150, yOf(s2, sc[0] + k * sc[3], o) + 8, k, 'small'));
      return { title: 'What is each mark worth?', steps: [
        { say: 'Two numbers, ' + sc[0] + ' and ' + (sc[0] + sc[2]) + ', with small marks between. How much is each mark worth?', ink: thermoInk(200, s2, null, o).concat([T(430, 100, 'each mark = ?', 'lab')]) },
        { say: 'Count the steps from ' + sc[0] + ' to ' + (sc[0] + sc[2]) + ': ' + n + ' steps.', ink: ink.concat([T(430, 160, n + ' steps', 'lab')]) },
        { say: 'Someone might say each mark is 1. But ' + n + ' steps must make ' + sc[2] + ' degrees.', ink: [T(430, 210, 'not 1!', 'lab red')] },
        { say: sc[2] + ' shared into ' + n + ' steps is ' + sc[3] + ' each.', ink: [T(430, 262, sc[2] + ' ÷ ' + n + ' = ' + sc[3], 'lab')] },
        { say: 'Each mark is ' + sc[3] + ' degrees.', ink: [final('each mark = ' + sc[3] + '°', 430, 320)] }] };
    },
    read: function (q, R) { return readBoard(q, R, 'read'); },
    read5: function (q, R) { return readBoard(q, R, 'read5'); },
    show: function (q, R) {
      var x = others(q, function (R) { return showMake(2, R); }, R), sc = x.sc, v = x.v, r = readings(sc[0], sc[2], sc[3], v);
      return { title: 'Show the temperature', steps: [
        { say: 'Show ' + v + ' degrees on this thermometer.', ink: thermoInk(250, sc, null).concat([T(470, 90, 'Show ' + v + '°', 'big')]) },
        { say: 'First, each mark: from ' + sc[0] + ' to ' + (sc[0] + sc[2]) + ' is ' + sc[2] / sc[3] + ' steps, so each mark is ' + sc[3] + '.', ink: [T(470, 150, 'each mark = ' + sc[3], 'lab')] },
        { say: 'Start at ' + r.below + ' and count up by ' + sc[3] + 's: ' + countUp(r.below, v, sc[3]).join(', ') + '.', ink: hopInk(250, sc, r.below, v) },
        { say: 'Colour the red line up to that mark: ' + v + ' degrees.', ink: [redInk(250, sc, v), final(v + ' °C', 470, 300)] }] };
    },
    change: function (q, R) {
      var a, b; do { a = ri(6, 28, R); b = a + ri(8, 19, R); } while (b > 49 || (q.a === a && q.b === b) || b % 10 === 0 || a % 10 === 0);
      var cool = q.b < q.a, s = cool ? b : a, e = cool ? a : b, st = stopsOf(a, b), lo = Math.floor(a / 10) * 10, hi = Math.ceil(b / 10) * 10, h = hopsLine(lo, hi, st, 220);
      return { title: 'How much did it change?', steps: [
        { say: 'It was ' + s + ' degrees, then ' + e + ' degrees. How many degrees ' + (cool ? 'colder' : 'warmer') + '?', ink: [T(300, 60, s + '°C ➜ ' + e + '°C', 'lab')].concat(lineInk(lo, hi, 220)) },
        { say: 'Count up from ' + a + ' to ' + b + '. Jump to the next ten first.', ink: h.ink.slice(0, 2) },
        { say: 'Then jump the rest of the way: ' + st.slice(1).join(', ') + '.', ink: h.ink.slice(2) },
        { say: 'Add the jumps: ' + h.parts.join(' + ') + ' = ' + (b - a) + '. Not ' + e + ': that is the temperature, not the change.', ink: [T(300, 110, h.parts.join(' + ') + ' = ' + (b - a), 'lab')] },
        { say: 'It got ' + (b - a) + ' degrees ' + (cool ? 'colder' : 'warmer') + '.', ink: [final((b - a) + ' degrees ' + (cool ? 'colder' : 'warmer'), 300, 320)] }] };
    },
    after: function (q, R) {
      var a, d, warm = q.kind === 'after-start' ? !q.warm : q.warm; do { a = ri(12, 38, R); d = ri(5, 14, R); } while ((q.a === a && q.d === d) || a % 10 === 0 || (warm ? a + d : a - d) % 10 === 0 || a - d < 1);
      var e = warm ? a + d : a - d, mid = warm ? Math.ceil(a / 10) * 10 : Math.floor(a / 10) * 10, st = (warm ? mid < e : mid > e) ? [a, mid, e] : [a, e];
      var lo = Math.floor(Math.min(a, e) / 10) * 10, hi = Math.ceil(Math.max(a, e) / 10) * 10, h = hopsLine(lo, hi, st, 220, !warm);
      if (q.kind === 'after-start') {
        return { title: 'Working backwards', steps: [
          { say: 'The temperature ' + (warm ? 'fell' : 'rose') + ' ' + d + ' degrees to ' + a + '. What was it before?', ink: [T(300, 60, '? ➜ ' + (warm ? '−' : '+') + d + ' ➜ ' + a + '°C', 'lab')].concat(lineInk(lo, hi, 220)) },
          { say: 'Go backwards from ' + a + ': it ' + (warm ? 'fell' : 'rose') + ', so we ' + (warm ? 'count up' : 'count back') + ' ' + d + '.', ink: [{ t: 'circle', cx: lx(lo, hi, a), cy: 220, r: 7, cls: 'dotmark' }] },
          { say: 'Jump: ' + st.slice(1).join(', ') + '.', ink: h.ink },
          { say: 'It was ' + e + ' degrees before.', ink: [final(e + ' °C', 300, 320)] }] };
      }
      return { title: warm ? 'Warmer by' : 'Colder by', steps: [
        { say: 'It was ' + a + ' degrees. It got ' + d + ' degrees ' + (warm ? 'warmer' : 'colder') + '. What is it now?', ink: [T(300, 60, a + '°C, then ' + (warm ? '+' : '−') + d, 'lab')].concat(lineInk(lo, hi, 220)) },
        { say: 'Start at ' + a + '. ' + (warm ? 'Warmer means up.' : 'Colder means down.'), ink: [{ t: 'circle', cx: lx(lo, hi, a), cy: 220, r: 7, cls: 'dotmark' }] },
        { say: 'Jump to the ten, then the rest: ' + st.slice(1).join(', ') + '.', ink: h.ink },
        { say: 'Not ' + d + ': that is the change. The new temperature is ' + e + ' degrees.', ink: [final(e + ' °C', 300, 320)] }] };
    },
    compare: function (q, R) {
      var G = cmpGen(R, false), A = G.small, B = G.big, o = { top: 70, h: 200 };
      return { title: 'Hotter or colder?', steps: [
        { say: 'Which is hotter? A has the taller red line.', ink: thermoInk(150, A, A[4], o).concat(thermoInk(400, B, B[4], o), [T(150, 330, 'A', 'lab'), T(400, 330, 'B', 'lab')]) },
        { say: 'Read A: each mark is ' + A[3] + '. A shows ' + A[4] + ' degrees.', ink: [T(150, 40, 'A = ' + A[4] + '°', 'lab')] },
        { say: 'Read B: each mark is ' + B[3] + '. B shows ' + B[4] + ' degrees.', ink: [T(400, 40, 'B = ' + B[4] + '°', 'lab')] },
        { say: B[4] + ' is more than ' + A[4] + ', so B is hotter, even with a shorter red line.', ink: [T(530, 180, 'B is', 'lab good'), T(530, 215, 'hotter', 'lab good')] }] };
    },
    units: function (q, R) {
      var th = pick(THINGS.filter(function (x) { return x !== q.th && x[1] <= 48; }), R), sc = [0, 50, 10, 5], o = { top: 60, h: 230 }, marks = [[0, 'ice'], [22, 'classroom'], [37, 'body'], [45, 'Riyadh July']];
      var ink = []; marks.forEach(function (m) { var y = yOf(sc, m[0], o); ink.push({ t: 'line', x1: 140, x2: 170, y1: y, y2: y, cls: 'hop' }); ink.push(T(90, y + 7, m[0] + '°', 'tick', 'fill:#1D4E80;font-weight:700')); ink.push(T(330, y + 7, m[1], 'tick')); }); // m = [degrees, name]
      return { title: 'Temperatures I know', steps: [
        { say: 'Use temperatures you know as landmarks.', ink: thermoInk(190, sc, null, o) },
        { say: 'Ice is 0 degrees. A classroom is about 22. Your body is about 37. Riyadh in July is about 45.', ink: ink },
        { say: 'About how hot is ' + th[0] + '?', ink: [T(470, 120, 'About how', 'lab'), T(470, 155, 'hot?', 'lab')] },
        { say: cap(th[0]) + ' is about ' + th[1] + ' degrees.', ink: [redInk(190, sc, Math.max(1, th[1]), o), final(th[1] + ' °C', 470, 250)] }] };
    },
    story: function (q, R) {
      var m, m2; do { m = ri(0, 11, R); m2 = ri(0, 11, R); } while (Math.abs(RIY_HI[m] - RIY_HI[m2]) < 8 || (q.key === 'sy-m-' + m + '-' + m2));
      var a = Math.min(RIY_HI[m], RIY_HI[m2]), b = Math.max(RIY_HI[m], RIY_HI[m2]), lo = Math.floor(a / 10) * 10, hi = Math.ceil(b / 10) * 10, st = stopsOf(a, b), h = hopsLine(lo, hi, st, 230);
      var mc = RIY_HI[m] < RIY_HI[m2] ? MONTHS[m] : MONTHS[m2], mh = mc === MONTHS[m] ? MONTHS[m2] : MONTHS[m];
      return { title: 'Riyadh through the year', steps: [
        { say: 'Riyadh afternoons: about ' + a + ' degrees in ' + mc + ' and ' + b + ' in ' + mh + '. How much hotter is ' + mh + '?', ink: [T(300, 60, mc.slice(0, 3) + ' ' + a + '°  ' + mh.slice(0, 3) + ' ' + b + '°', 'lab')].concat(lineInk(lo, hi, 230)) },
        { say: 'Count up from ' + a + ' to ' + b + ': ' + st.join(', ') + '.', ink: h.ink },
        { say: 'Add the jumps: ' + h.parts.join(' + ') + ' = ' + (b - a) + '.', ink: [T(300, 120, h.parts.join(' + ') + ' = ' + (b - a), 'lab')] },
        { say: mh + ' is ' + (b - a) + ' degrees hotter.', ink: [final((b - a) + ' degrees hotter', 300, 322)] }] };
    }
  };
  function readBoard(q, R, fam) {
    var x = others(q, function (R) { return readMake(fam, 2, R); }, R), sc = x.sc, v = x.v;
    if (sc[3] === 1) { sc = [sc[0], sc[0] + 10, 10, 1]; v = sc[0] + ri(3, 8, R); if (v === q.v) v = sc[0] + (v - sc[0] === 8 ? 3 : v - sc[0] + 1); }
    var r = readings(sc[0], sc[2], sc[3], v), wrong = r.below + (v - r.below) / sc[3], who = pick(NAMES, R), steps = [
      { say: 'What temperature does this thermometer show?', ink: thermoInk(240, sc, v).concat([T(470, 80, 'What', 'lab'), T(470, 112, 'temperature?', 'lab')]) },
      { say: 'From ' + sc[0] + ' to ' + (sc[0] + sc[2]) + ' there are ' + sc[2] / sc[3] + ' steps, so each mark is ' + sc[3] + '.', ink: [T(470, 170, 'each mark = ' + sc[3], 'lab')] },
      { say: 'Start at ' + r.below + ' and count up by ' + sc[3] + 's: ' + countUp(r.below, v, sc[3]).join(', ') + '.', ink: hopInk(240, sc, r.below, v) }];
    if (sc[3] > 1) steps.push({ say: who + ' counted ' + (v - r.below) / sc[3] + ' marks and said ' + wrong + '. Each mark is ' + sc[3] + ', not 1.', ink: [T(470, 230, who + ': ' + wrong + '?', 'lab red')] });
    steps.push({ say: 'It shows ' + v + ' degrees.', ink: [final(v + ' °C', 470, 300)] });
    return { title: 'Reading a thermometer', steps: steps };
  }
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
    return '';
  }

  var fam = {
    step: { make: stepMake, audit: stepAudit },
    read: { make: function (lv, R) { return readMake('read', lv, R); }, audit: readAudit },
    read5: { make: function (lv, R) { return readMake('read5', lv, R); }, audit: readAudit },
    show: { make: showMake, audit: showAudit },
    change: { make: changeMake, audit: changeAudit },
    after: { make: afterMake, audit: afterAudit },
    compare: { make: compareMake, audit: compareAudit },
    units: { make: unitsMake, audit: unitsAudit },
    story: { make: storyMake, audit: storyAudit }
  };
  Object.keys(fam).forEach(function (k) { fam[k].board = boards[k]; });
  // every wrong answer's tag has a tip, and no tip or text has an em dash
  function tagAudit(q) {
    var tips = q.tips || {};
    for (var t in tips) if (/—/.test(tips[t])) return 'em dash in tip ' + t;
    if (/—/.test(q.text) || q.explain.steps.some(function (s) { return /—/.test(s); })) return 'em dash in text';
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
  window.G23MeTemp = { lev: lev, fresh: fresh, boardAudit: boardAudit, fam: fam, skill: skill, tagAudit: tagAudit, thermoSVG: thermoSVG };
})();
