/* Shared kit for the me-length-stories Practice to 100 skills (g23/practice/me-length-stories/*.js): length stories
   within 100 (2.MD.5) and whole numbers, sums and differences on a number line (2.MD.6). Exposed as window.G23MeLenStories.
   Every generator lives here as a family (fam.<name>.make(lv, R), board(q, R), audit(q)) so the mixed review reuses them:
     join (lengths end to end, dials), left (how much is left, dials), longer (how much longer, farther or taller, dials),
     model (which bar model fits the story?), unit (the full answer, with cm or m), spacing (which number line is drawn the
     right way?), distance (how far from one number to another: count the jumps, dials), showjump (which number line shows
     40 + 25?), twostep (two-step length stories, dials) and mistake (what went wrong?).
   Levels (from the score): 1 (0-39) the model is shown (a bar model, the jumps, a ruler or a hint card) and smaller numbers
   without regrouping; 2 (40-69) the model sits behind a "Show me" button; 3 (70-89) words and numbers only, regrouping;
   4 (90-100, gold) stories from Nairobi, Seoul, London, Lima and Cairo, and harder forms. After a miss, explain.fig brings
   the model back with the answer.
   Story questions never show an equation (their kinds contain 'story'): choosing add or subtract is the work. Every answer
   and every worked step carries its unit (cm or m).
   Tags are the lesson's (g23/modules/me-length-stories.js): op-confusion, lost-unit, unequal-spacing, count-points,
   count-error, plus 'slip' (ten away, or a near miss, as in the lesson's detective).
   Pictures: G23Fig.bar (g23/bar.js) and our own still number lines and mini bars as inline SVG. Our own wording. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  function fill(t, v) { return t.replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? String(v[k]) : m; }); }
  function nums(s) { return (String(s).match(/\d+/g) || []).map(Number); }
  var UW = { cm: ['centimetre', 'centimetres'], m: ['metre', 'metres'] };
  // spoken text: units in words, signs read aloud
  function sp(t) {
    return String(t).replace(/(\d+) (cm|m)\b/g, function (x, n, u) { return n + ' ' + UW[u][+n === 1 ? 0 : 1]; })
      .replace(/\?(?=\s*[+−=])/g, 'what number').replace(/([+−=]\s*)\?/g, '$1what number')
      .replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ').replace(/✗/g, '').replace(/ {2,}/g, ' ').trim();
  }
  var NAMES = ['Noura', 'Faisal', 'Lina', 'Omar', 'Reem', 'Amara', 'Sofia', 'Daniel', 'Arjun', 'Ji-woo', 'Yousef', 'Mei', 'Kofi', 'Zara', 'Mateo', 'Priya', 'Kenji', 'Leila', 'Aisha', 'Tomás'];
  function two(R) { var a = pick(NAMES, R), b; do { b = pick(NAMES, R); } while (b === a); return [a, b]; }
  function U(v, u) { return v + ' ' + u; }

  /* ---------- numbers for a level ---------- */
  // a + b: 1 no regrouping, sum up to 79; 2 any, up to 99; 3 and 4 regrouping, up to 99 (4: 60 or more)
  function addPair(lv, R) {
    for (var g = 0; g < 200; g++) {
      var a = ri(lv === 1 ? 12 : 15, lv === 1 ? 59 : 79, R), b = ri(lv === 1 ? 11 : 12, lv === 1 ? 39 : 59, R), s = a + b, rg = a % 10 + b % 10 >= 10;
      if (a === b || b % 10 === 0 && lv > 1 || s > (lv === 1 ? 79 : 99)) continue;
      if (lv === 1 && rg) continue; if (lv >= 3 && !rg) continue; if (lv === 4 && s < 60) continue;
      return { a: a, b: b };
    }
    return { a: 34, b: 25 };
  }
  // a − b: 1 no regrouping; 2 any; 3 and 4 regrouping (4: from 100 too)
  function subPair(lv, R) {
    for (var g = 0; g < 200; g++) {
      var a = lv === 4 && R() < 0.25 ? 100 : ri(lv === 1 ? 35 : 41, lv === 1 ? 89 : 99, R), b = ri(11, a - 8, R), d = a - b, rg = a % 10 < b % 10;
      if (d < 5 || b === d || b % 10 === 0 && lv > 1) continue;
      if (lv === 1 && rg) continue; if (lv >= 3 && !rg) continue;
      return { a: a, b: b };
    }
    return { a: 63, b: 25 };
  }

  /* ---------- contexts: t(text) with {a}, {b}, {nm}, {n1}, {n2}; u: unit; w: from abroad (gold) ---------- */
  var JOIN = [
    { t: '{nm} ties a {a} cm ribbon to a {b} cm ribbon for National Day. How long is the ribbon now?', u: 'cm', ic: ['🎀', '🎀'], lab: ['ribbon', 'ribbon'] },
    { t: '{nm} runs {a} m on the school track, then {b} m more. How far does {nm} run?', u: 'm', ic: ['🏃', '🏃'], lab: ['run', 'more'] },
    { t: 'A table is {a} cm long. A {b} cm box is pushed next to it, end to end. How long are they together?', u: 'cm', ic: ['🪑', '📦'], lab: ['table', 'box'] },
    { t: 'A date palm seedling is {a} cm tall. It grows {b} cm. How tall is it now?', u: 'cm', ic: ['🌱', '⬆️'], lab: ['tall', 'grows'] },
    { t: 'Two paper chains for the class party are {a} cm and {b} cm long. Joined end to end, how long are they?', u: 'cm', ic: ['⛓️', '⛓️'], lab: ['chain', 'chain'] },
    { t: 'The path from the AISR gate is {a} m to the garden, then {b} m to the door. How long is the walk?', u: 'm', ic: ['🛤️', '🚪'], lab: ['path', 'more'] }
  ];
  var JOIN_W = [
    { t: 'A runner in Nairobi runs {a} m, then {b} m more. How far is that?', u: 'm', ic: ['🏃', '🏃'], lab: ['run', 'more'] },
    { t: 'In Seoul, {nm} joins a {a} cm ribbon and a {b} cm ribbon. How long is the new ribbon?', u: 'cm', ic: ['🎀', '🎀'], lab: ['ribbon', 'ribbon'] },
    { t: 'A tram in London has a {a} m car and a {b} m car. How long are they end to end?', u: 'm', ic: ['🚋', '🚋'], lab: ['car', 'car'] },
    { t: 'A bean plant in Lima was {a} cm tall. It grew {b} cm. How tall is it now?', u: 'cm', ic: ['🌱', '⬆️'], lab: ['tall', 'grew'] },
    { t: 'In Cairo, a {a} m rope is tied to a {b} m rope. How long is the rope now?', u: 'm', ic: ['🪢', '🪢'], lab: ['rope', 'rope'] }
  ];
  var LEFT = [
    { t: "{nm}'s ribbon is {a} cm. {nm} cuts off {b} cm for a bow. How much ribbon is left?", u: 'cm', ic: ['🎀', '✂️'], lab: ['ribbon', 'cut off'] },
    { t: 'The running track is {a} m. {nm} has run {b} m. How far is left to run?', u: 'm', ic: ['🏁', '🏃'], lab: ['track', 'run'] },
    { t: 'A rope is {a} m long. {b} m is used for a tent at the kashta. How much rope is left?', u: 'm', ic: ['🪢', '⛺'], lab: ['rope', 'used'] },
    { t: 'A strip of tape is {a} cm long. {nm} uses {b} cm. How much tape is left?', u: 'cm', ic: ['📏', '✂️'], lab: ['tape', 'used'] },
    { t: 'A string of lights is {a} m long. {b} m is hung up in the hall. How much is not hung up yet?', u: 'm', ic: ['💡', '🪜'], lab: ['lights', 'hung'] }
  ];
  var LEFT_W = [
    { t: 'In Nairobi, a {a} m fence is being painted. {b} m is done. How much is left to paint?', u: 'm', ic: ['🚧', '🖌️'], lab: ['fence', 'done'] },
    { t: 'A baker in London has {a} cm of ribbon and uses {b} cm on a cake box. How much is left?', u: 'cm', ic: ['🎀', '🎂'], lab: ['ribbon', 'used'] },
    { t: 'In Seoul, a {a} cm paper strip has {b} cm cut off. How long is the strip now?', u: 'cm', ic: ['📜', '✂️'], lab: ['strip', 'cut off'] },
    { t: 'A swimmer in Lima swims {b} m of a {a} m race. How far is left to swim?', u: 'm', ic: ['🏊', '🏁'], lab: ['swum', 'race'], swap: true }
  ];
  var LONGER = [
    { t: "{n1}'s ribbon is {a} cm. {n2}'s ribbon is {b} cm. How much longer is {n1}'s ribbon?", u: 'cm', ic: ['🎀', '🎀'] },
    { t: '{n1} jumps {a} cm. {n2} jumps {b} cm. How much farther does {n1} jump?', u: 'cm', ic: ['🦘', '🦘'] },
    { t: '{n1} runs {a} m. {n2} runs {b} m. How much farther does {n1} run?', u: 'm', ic: ['🏃', '🏃'] },
    { t: "{n1}'s paper chain is {a} cm. {n2}'s is {b} cm. How much shorter is {n2}'s chain?", u: 'cm', ic: ['⛓️', '⛓️'] },
    { t: "{n1}'s desk is {a} cm tall. {n2}'s chair is {b} cm tall. How much taller is the desk?", u: 'cm', ic: ['🗄️', '🪑'] }
  ];
  var LONGER_W = [
    { t: "In Tokyo, {n1}'s kite string is {a} m. {n2}'s is {b} m. How much longer is {n1}'s string?", u: 'm', ic: ['🪁', '🪁'] },
    { t: 'In Lima, a sunflower is {a} cm tall. A bean plant is {b} cm tall. How much taller is the sunflower?', u: 'cm', ic: ['🌻', '🌱'], nm: ['sunflower', 'bean'] },
    { t: 'In Nairobi, {n1} runs {a} m and {n2} runs {b} m. How much farther does {n1} run?', u: 'm', ic: ['🏃', '🏃'] },
    { t: 'In Cairo, a blue boat is {a} m long. A red boat is {b} m long. How much longer is the blue boat?', u: 'm', ic: ['⛵', '⛵'], nm: ['blue', 'red'] }
  ];

  // a story: type join | left | longer, at a level -> { type, a, b, ans, u, text, chips, names, key }
  function storyOf(type, lv, R, avoid) {
    var p;
    for (var g = 0; g < 40; g++) { p = type === 'join' ? addPair(lv, R) : subPair(lv, R); if (!avoid || p.a !== avoid.a || p.b !== avoid.b) break; }
    var list = type === 'join' ? (lv === 4 ? JOIN_W : JOIN) : type === 'left' ? (lv === 4 ? LEFT_W : LEFT) : (lv === 4 ? LONGER_W : LONGER);
    var C = pick(list, R), nm = pick(NAMES, R), nn = two(R), s = { type: type, a: p.a, b: p.b, u: C.u, w: lv === 4 };
    s.ans = type === 'join' ? p.a + p.b : p.a - p.b;
    s.text = fill(C.t, { a: p.a, b: p.b, nm: nm, n1: nn[0], n2: nn[1] });
    if (type === 'longer') { s.names = C.nm || nn; s.chips = [[C.ic[0], U(p.a, C.u), s.names[0]], [C.ic[1], U(p.b, C.u), s.names[1]]]; }
    else if (C.swap) s.chips = [[C.ic[1], U(p.a, C.u), C.lab[1]], [C.ic[0], U(p.b, C.u), C.lab[0]]];
    else s.chips = [[C.ic[0], U(p.a, C.u), C.lab[0]], [C.ic[1], U(p.b, C.u), C.lab[1]]];
    s.key = type + p.a + '-' + p.b;
    return s;
  }
  // the bar model of a story (a G23Fig.bar model): join ? on the whole, left ? on the part left, longer ? on the difference
  function barOf(s, withAns) {
    var a = s.a, b = s.b, k = withAns ? s.ans : null;
    if (s.type === 'join') return { type: 'part-whole', parts: [{ v: a }, { v: b }], whole: k, unknown: withAns ? null : 'whole' };
    if (s.type === 'left') return { type: 'part-whole', parts: [{ v: b }, { v: k }], whole: a, unknown: withAns ? null : 1 };
    return { type: 'compare', parts: [{ v: a }, { v: b }], diff: k, unknown: withAns ? null : 'difference' };
  }

  /* ---------- pictures (browser only) ---------- */
  function F() { return window.G23Fig || {}; }
  function node(html) { var d = document.createElement('div'); d.className = 'mels-fig'; d.style.cssText = 'display:grid;gap:8px;justify-items:center;width:100%;max-width:560px;margin:0 auto'; d.innerHTML = html; return d; }
  function shortName(n) { n = String(n); return n.length > 7 ? n.slice(0, 6) + '.' : n; }
  function barH(m, names) { return '<div style="width:100%">' + (F().bar ? F().bar(m, names ? { names: names.map(shortName) } : {}) : '') + '</div>'; }
  function card(items) { return '<div class="pv-shop">' + items.map(function (it) { return '<div><span class="pv-ico">' + it[0] + '</span><b>' + it[1] + '</b>' + (it[2] ? '<small>' + it[2] + '</small>' : '') + '</div>'; }).join('') + '</div>'; }
  function note(t) { return '<p style="margin:0;font-weight:800;font-size:17px;color:#1D4E80;text-align:center">' + t + '</p>'; }
  function revealNode(plain, model, label) {
    var box = document.createElement('div'), b = document.createElement('button');
    box.style.cssText = 'display:grid;gap:8px;justify-items:center;width:100%';
    b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = label || '👀 Show me a picture';
    if (plain) box.appendChild(node(plain()));
    b.onclick = function () { box.innerHTML = ''; box.appendChild(node(model())); };
    box.appendChild(b); return box;
  }
  // level 1: the model shown; 2: a plain card (or none) and a button that swaps in the model; 3: the plain card or nothing; 4: nothing
  function figModel(lv, plain, model, label) {
    if (lv === 1) return { model: 'shown', node: function () { return node(model()); } };
    if (lv === 2) return { model: 'reveal', reveal: true, node: function () { return revealNode(plain, model, label); } };
    if (lv === 3 && plain) return { model: null, node: function () { return node(plain()); } };
    return null;
  }
  function exFig(html) { return { node: function () { return node(html()); } }; }

  // a still number line (SVG): o { lo, hi, step, ticks, labels, labelStep, at: { v: fraction }, arcs: [[from, to]], arcText, dots, w, h, ruler }
  function range(lo, hi, step) { var r = []; for (var v = lo; v <= hi + 1e-9; v += step) r.push(v); return r; }
  function nl(o) {
    var w = o.w || 300, h = o.h || 70, pad = 18, y = h - 26, ticks = o.ticks || range(o.lo, o.hi, o.step), ls = o.labelStep;
    var labels = o.labels || (ls ? ticks.filter(function (v) { return (v - o.lo) % ls === 0; }) : ticks);
    var X = function (v) { var f = o.at && o.at[v] != null ? o.at[v] : (v - o.lo) / (o.hi - o.lo); return +(pad + f * (w - 2 * pad)).toFixed(1); };
    var s = '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" aria-label="' + (o.aria || 'A number line') + '" style="max-width:100%;height:auto;display:block;margin:0 auto">';
    if (o.ruler) s += '<rect x="4" y="' + (y - 12) + '" width="' + (w - 8) + '" height="38" rx="5" fill="#F3D98B" stroke="#B8862E" stroke-width="2"/>';
    else s += '<line x1="' + (pad - 10) + '" y1="' + y + '" x2="' + (w - pad + 10) + '" y2="' + y + '" stroke="#1F2A37" stroke-width="2.5"/>';
    ticks.forEach(function (v) { s += '<line x1="' + X(v) + '" y1="' + (o.ruler ? y - 12 : y - 8) + '" x2="' + X(v) + '" y2="' + (o.ruler ? y + 2 : y + 8) + '" stroke="#1F2A37" stroke-width="2"/>'; });
    labels.forEach(function (v) { s += '<text x="' + X(v) + '" y="' + (y + 20) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#1F2A37" font-family="Nunito Sans,sans-serif">' + v + '</text>'; });
    (o.arcs || []).forEach(function (a) {
      var x1 = X(a[0]), x2 = X(a[1]), ah = Math.min(o.arcMax || 26, Math.max(10, Math.abs(x2 - x1) * 0.35)), back = a[1] < a[0], col = back ? '#C0392B' : '#2E86AB';
      s += '<path d="M' + x1 + ' ' + (y - 3) + ' Q' + ((x1 + x2) / 2) + ' ' + (y - 3 - 2 * ah) + ' ' + x2 + ' ' + (y - 3) + '" fill="none" stroke="' + col + '" stroke-width="3"/>';
      s += '<circle cx="' + x2 + '" cy="' + (y - 3) + '" r="4" fill="' + col + '"/>';
      if (o.arcText !== false) s += '<text x="' + ((x1 + x2) / 2) + '" y="' + (y - 8 - ah) + '" text-anchor="middle" font-size="14" font-weight="900" fill="' + col + '" font-family="Nunito Sans,sans-serif">' + (back ? '−' : '+') + Math.abs(a[1] - a[0]) + '</text>';
    });
    (o.dots || []).forEach(function (v) { s += '<circle cx="' + X(v) + '" cy="' + y + '" r="6" fill="#E07A1F" stroke="#fff" stroke-width="2"/>'; });
    return s + '</svg>';
  }
  function nlBox(o) { return '<div style="background:#FFF9EC;border:2px solid #E2DED3;border-radius:16px;padding:8px 6px;width:100%;box-sizing:border-box">' + nl(Object.assign({ w: 420, h: 86 }, o)) + '</div>'; }
  // hops for a jump of d from a: the tens, then the ones as one hop
  function hopsOf(a, d) { var sg = d < 0 ? -1 : 1, n = Math.abs(d), out = [], x = a; for (var t = Math.floor(n / 10); t > 0; t--) { out.push([x, x + 10 * sg]); x += 10 * sg; } if (n % 10) out.push([x, x + (n % 10) * sg]); return out; }
  function spanOf(vals) { var lo = Math.floor(Math.min.apply(null, vals) / 10) * 10, hi = Math.ceil(Math.max.apply(null, vals) / 10) * 10; if (hi - lo < 20) hi = lo + 20; return { lo: lo, hi: hi, labelStep: hi - lo > 60 ? 20 : 10 }; }

  // a small bar for a choice button (inline SVG): rows of parts [{ f, lab, dash }], the whole's label over row 0 (part-whole)
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function miniBar(m) {
    // a part that comes out zero or negative (a wrong model: the "whole" smaller than a part) is drawn as a small piece,
    // so the bar never runs off the picture
    var rows = m.rows.map(function (r) { var pos = r.reduce(function (t, p) { return t + Math.max(0, p.f); }, 0) || 1; return r.map(function (p) { var c = {}; for (var k in p) c[k] = p[k]; if (!(c.f > 0)) c.f = pos * 0.15; return c; }); }), H = rows.length === 1 ? 84 : 92, out = '<svg viewBox="0 0 260 ' + H + '" width="230" height="' + Math.round(H * 230 / 260) + '" aria-hidden="true" style="display:block;margin:0 auto;max-width:100%">';
    var lab = function (cx, y, s) { var q = s === '?'; return '<text x="' + cx.toFixed(1) + '" y="' + y + '" text-anchor="middle" font-size="' + (q ? 22 : 17) + '" font-weight="900" fill="' + (q ? '#8A5A10' : '#1F2A37') + '" font-family="Nunito Sans,sans-serif">' + esc(s) + '</text>'; };
    var maxT = Math.max.apply(null, rows.map(function (r) { return r.reduce(function (t, p) { return t + p.f; }, 0); })), W = 236;
    if (rows.length === 1) {
      out += lab(130, 18, m.whole) + '<path d="M12 34 V26 H' + (12 + W) + ' V34" fill="none" stroke="#254761" stroke-width="3"/>';
      var x = 12; rows[0].forEach(function (p) { var pw = W * p.f / maxT; out += '<rect x="' + x.toFixed(1) + '" y="40" width="' + pw.toFixed(1) + '" height="36" rx="4" fill="' + (p.lab === '?' ? '#FFFDF6' : '#DCEAF6') + '" stroke="#4F7FAE" stroke-width="2"/>' + lab(x + pw / 2, 65, p.lab); x += pw; });
    } else {
      rows.forEach(function (r, i) { var x = 12, y = 6 + i * 44; r.forEach(function (p) { var pw = W * p.f / maxT; out += '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + pw.toFixed(1) + '" height="36" rx="4" fill="' + (p.dash ? '#FFFDF6' : '#DCEAF6') + '" stroke="#4F7FAE" stroke-width="2"' + (p.dash ? ' stroke-dasharray="5 4"' : '') + '/>' + lab(x + pw / 2, y + 25, p.lab); x += pw; }); });
    }
    return out + '</svg>';
  }
  // the three bar shapes: pw (parts p, q, whole w; '?' anywhere) and cmp (top a, bottom b, difference d)
  function pwBar(p, q, w, vp, vq) { return { rows: [[{ f: vp, lab: p }, { f: vq, lab: q }]], whole: w }; }
  function cmpBar(a, b, d, va, vb) { return { rows: [[{ f: va, lab: a }], [{ f: vb, lab: b }, { f: Math.max(va - vb, va * 0.12), lab: d, dash: true }]] }; }

  /* ---------- whiteboard drawing (600 x 340) ---------- */
  function tx(x, y, txt, cls, anchor) { return { t: 'text', x: Math.round(x), y: Math.round(y), 'text-anchor': anchor || 'middle', cls: cls || 'lab', txt: String(txt) }; }
  function box(x, y, w, h, cls, rx) { return { t: 'rect', x: Math.round(x), y: Math.round(y), width: Math.round(w), height: Math.round(h), rx: rx == null ? 14 : rx, cls: cls || '' }; }
  function lines2(text, y) {
    var a = '', b = '';
    text.split(' ').forEach(function (w) { if (!b && (a + ' ' + w).trim().length <= 46) a = (a + ' ' + w).trim(); else b = (b + ' ' + w).trim(); });
    return [tx(300, y, a, 'small')].concat(b ? [tx(300, y + 26, b, b.length > 46 ? 'tick' : 'small')] : []);
  }
  function answerInk(txt, x, y) { var w = Math.max(150, txt.length * 24 + 30); return [tx(x, y, txt, 'big good'), box(x - w / 2, y - 44, w, 58, 'ring')]; }
  // a number line on the board from lo to hi at height Y between x0 and x1; ticks every 10 (every 1 when short)
  function axisInk(lo, hi, Y, x0, x1) {
    x0 = x0 || 50; x1 = x1 || 550; var X = function (v) { return Math.round(x0 + (v - lo) / (hi - lo) * (x1 - x0)); }, st = hi - lo <= 12 ? 1 : 10, ls = hi - lo > 60 ? 20 : st, ink = [{ t: 'line', x1: x0 - 12, y1: Y, x2: x1 + 12, y2: Y, cls: 'axis' }];
    for (var v = lo; v <= hi; v += st) { ink.push({ t: 'line', x1: X(v), y1: Y - 8, x2: X(v), y2: Y + 8, cls: 'axis' }); if ((v - lo) % ls === 0) ink.push(tx(X(v), Y + 30, v, 'tick')); }
    return { ink: ink, X: X };
  }
  function hopInk(hops, X, Y, labels) {
    var out = [];
    hops.forEach(function (hp) {
      var x1 = X(hp[0]), x2 = X(hp[1]), h = Math.min(30, Math.max(12, Math.abs(x2 - x1) * 0.4)), back = hp[1] < hp[0];
      out.push({ t: 'path', d: 'M' + x1 + ' ' + (Y - 2) + ' Q' + Math.round((x1 + x2) / 2) + ' ' + Math.round(Y - 2 - 2 * h) + ' ' + x2 + ' ' + (Y - 2), cls: 'hop' + (back ? ' back' : '') });
      if (labels !== false) out.push(tx((x1 + x2) / 2, Y - h - 10, (back ? '−' : '+') + Math.abs(hp[1] - hp[0]), back ? 'small red' : 'small'));
    });
    return out;
  }
  function dotInk(x, y, good) { return { t: 'circle', cx: x, cy: y, r: 8, cls: 'dotmark' + (good ? ' good' : '') }; }
  function boardAudit(B) {
    var bad = '', fs = { big: 46, lab: 28, small: 22, tick: 20 };
    if (!B || !B.steps || B.steps.length < 3 || B.steps.length > 6) return 'a board needs 3 to 6 steps';
    B.steps.forEach(function (s, si) {
      if (!s.ink || !s.say) bad = 'step ' + si + ' empty';
      if (/—/.test(s.say)) bad = 'em dash in step ' + (si + 1);
      s.ink.forEach(function (sh) {
        var xs = [sh.x, sh.x1, sh.x2, sh.cx].filter(function (v) { return v != null; }), ys = [sh.y, sh.y1, sh.y2, sh.cy].filter(function (v) { return v != null; });
        if (sh.t === 'rect') { xs.push(sh.x + sh.width); ys.push(sh.y + sh.height); }
        if (sh.t === 'circle') { xs.push(sh.cx - sh.r, sh.cx + sh.r); ys.push(sh.cy - sh.r, sh.cy + sh.r); }
        if (sh.t === 'text') { var f = fs[(sh.cls || '').split(' ')[0]] || 30, w = String(sh.txt).length * f * 0.5, an = sh['text-anchor']; xs.push(an === 'start' ? sh.x + w : an === 'end' ? sh.x - w : sh.x - w / 2, an === 'start' ? sh.x : an === 'end' ? sh.x : sh.x + w / 2); ys.push(sh.y - f * 0.75); }
        if (xs.some(function (v) { return !(v >= 0 && v <= 600); }) || ys.some(function (v) { return !(v >= 0 && v <= 340); })) bad = 'shape off the board in step ' + (si + 1) + ': ' + JSON.stringify(sh);
        if (sh.t === 'path') { var ns = sh.d.match(/-?[\d.]+/g).map(Number); for (var i = 0; i + 1 < ns.length; i += 2) if (ns[i] < 0 || ns[i] > 600 || ns[i + 1] < 0 || ns[i + 1] > 340) bad = 'path off the board in step ' + (si + 1); }
      });
    });
    return bad;
  }

  // board stories (short, different numbers from the student's)
  var SHORT = {
    join: function (a, b, u) { return u === 'm' ? 'A path is ' + a + ' m. We add ' + b + ' m more. How long is it now?' : 'A ribbon is ' + a + ' cm. We tie on ' + b + ' cm more. How long is it now?'; },
    left: function (a, b, u) { return u === 'm' ? 'A rope is ' + a + ' m. We cut off ' + b + ' m. How much is left?' : 'A ribbon is ' + a + ' cm. We cut off ' + b + ' cm. How much is left?'; },
    longer: function (a, b, u) { return u === 'm' ? 'Lina runs ' + a + ' m. Omar runs ' + b + ' m. How much farther does Lina run?' : 'Lina\'s ribbon is ' + a + ' cm. Omar\'s is ' + b + ' cm. How much longer is Lina\'s?'; }
  };
  // a bar on the board: part-whole (two parts across 60..540, the whole above) or compare (two rows, the difference dashed)
  function barInk(s) {
    var a = s.a, b = s.b, out = [], q = function (v) { return v == null ? '?' : String(v); };
    if (s.type === 'join' || s.type === 'left') {
      var p1 = s.type === 'join' ? a : b, p2 = s.type === 'join' ? b : null, whole = s.type === 'join' ? null : a, tot = s.type === 'join' ? a + b : a, w1 = Math.round(480 * p1 / tot);
      out.push({ t: 'path', d: 'M60 102 L60 90 L540 90 L540 102', cls: 'axis' }, tx(300, 80, q(whole), whole == null ? 'lab red' : 'lab'));
      out.push({ t: 'rect', x: 60, y: 106, width: w1, height: 42, rx: 6, cls: 'bar', style: 'fill:#EAF3FF;stroke:#1D4E80;stroke-width:3' });
      out.push({ t: 'rect', x: 60 + w1, y: 106, width: 480 - w1, height: 42, rx: 6, cls: 'bar', style: 'fill:' + (p2 == null ? '#FFFDF6' : '#FFF1DC') + ';stroke:#1D4E80;stroke-width:3' });
      out.push(tx(60 + w1 / 2, 136, p1), tx(60 + w1 + (480 - w1) / 2, 136, q(p2), p2 == null ? 'lab red' : 'lab'));
      return out;
    }
    var wa = 440, wb = Math.round(440 * b / a);
    out.push(tx(92, 104, 'Lina', 'tick', 'end'), tx(92, 142, 'Omar', 'tick', 'end'));
    out.push({ t: 'rect', x: 100, y: 78, width: wa, height: 34, rx: 6, cls: 'bar', style: 'fill:#EAF3FF;stroke:#1D4E80;stroke-width:3' }, tx(100 + wa / 2, 104, a));
    out.push({ t: 'rect', x: 100, y: 116, width: wb, height: 34, rx: 6, cls: 'bar', style: 'fill:#FFF1DC;stroke:#1D4E80;stroke-width:3' }, tx(100 + wb / 2, 142, b));
    out.push({ t: 'rect', x: 100 + wb, y: 116, width: wa - wb, height: 34, rx: 6, cls: 'bar', style: 'fill:#FFFDF6;stroke:#C0392B;stroke-width:3;stroke-dasharray:8 6' }, tx(100 + wb + (wa - wb) / 2, 142, '?', 'lab red'));
    return out;
  }
  // a worked length story: the story, the bar, add or subtract (with the wrong way crossed out), the jumps, the answer
  function storyBoard(type, a, b, u) {
    var s = { type: type, a: a, b: b }, ans = type === 'join' ? a + b : a - b, story = SHORT[type](a, b, u), steps = [];
    var eq = type === 'join' ? a + ' + ' + b + ' = ?' : a + ' − ' + b + ' = ?', hi = Math.max(a, b), lo2 = Math.min(a, b), wrong = type === 'join' ? hi + ' − ' + lo2 + ' = ' + (hi - lo2) : a + ' + ' + b + ' = ' + (a + b);
    var start = type === 'longer' ? b : a, d = type === 'join' ? b : type === 'left' ? -b : a - b, end = start + d, sp2 = spanOf([start, end]), A = axisInk(sp2.lo, sp2.hi, 290);
    steps.push({ say: 'Here is a story. ' + story, ink: lines2(story, 28) });
    steps.push({ say: type === 'join' ? 'Draw a bar. The two lengths are parts. We do not know the whole, so the ? goes on the whole.' : type === 'left' ? 'Draw a bar. ' + a + ' ' + u + ' is the whole length. The piece cut off is one part. The ? is the part left.' : 'Draw two bars, one for each ' + (u === 'm' ? 'run' : 'ribbon') + '. The ? is the piece of Lina\'s bar that sticks out past Omar\'s.', ink: barInk(s) });
    steps.push({ say: type === 'join' ? 'Joined end to end makes one longer length, so we add. Not ' + hi + ' − ' + lo2 + ': nothing is taken away.' : type === 'left' ? 'Cutting off leaves less, so we subtract. Not ' + a + ' + ' + b + ': it does not get longer.' : 'How much longer is the difference, so we subtract. Not ' + a + ' + ' + b + ': that would put both runs end to end.',
      ink: [tx(170, 192, eq, 'lab'), tx(170, 226, '✗ not ' + wrong, 'tick red')] });
    steps.push({ say: (type === 'longer' ? 'On a number line, start at ' + b + ' and jump up to ' + a + '. ' : 'On a number line, start at ' + a + ' and jump ' + (type === 'join' ? 'forward ' : 'back ') + b + '. ') + 'Jump the tens, then the ones. We land on ' + (type === 'longer' ? a : end) + '.',
      ink: A.ink.concat([dotInk(A.X(start), 290)]).concat(hopInk(hopsOf(start, d), A.X, 290)).concat([dotInk(A.X(end), 290, true)]) });
    steps.push({ say: type === 'longer' ? 'The jumps add up to ' + ans + '. So Lina' + (u === 'm' ? ' runs ' + ans + ' m farther' : '\'s ribbon is ' + ans + ' cm longer') + '. Always say the unit.' : 'So ' + (type === 'join' ? a + ' + ' + b : a + ' − ' + b) + ' = ' + ans + '. The answer is ' + ans + ' ' + u + ', with the unit.', ink: answerInk(U(ans, u), 440, 204) });
    return steps;
  }

  /* ---------- tags, tips and checks ---------- */
  function choiceQ(q, opts, R, keep) {
    var o = keep ? opts : shuffle(opts, R);
    q.input = 'choice'; q.choices = o.map(function (x) { return x.t; }); q.ans = o.map(function (x) { return !!x.ok; }).indexOf(true);
    if (o[0].h) q.choicesHtml = o.map(function (x) { return x.h; });
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return o[i] && !o[i].ok ? o[i].tag : null; };
    q.tools = []; return q;
  }
  function storyTips(s) {
    var a = s.a, b = s.b, u = s.u, ans = s.ans, t = {}, calc = s.type === 'join' ? a + ' + ' + b : a + ' − ' + b;
    t['op-confusion'] = s.type === 'join' ? 'The lengths are joined end to end, so they make one longer length. Add them: ' + calc + ' = ' + U(ans, u) + '.'
      : s.type === 'left' ? 'Some is cut off or used, so there is less left, not more. Take away: ' + calc + ' = ' + U(ans, u) + '.'
      : 'How much longer is the piece that sticks out past the shorter length. Find the difference: ' + calc + ' = ' + U(ans, u) + '.';
    t['count-points'] = 'So close! Count the jumps, not the numbers you land on. Check: ' + calc + ' = ' + ans + '.';
    t['slip'] = 'So close! Check the tens: ' + calc + ' = ' + U(ans, u) + '.';
    var h = hopsOf(s.type === 'longer' ? b : a, s.type === 'join' ? b : s.type === 'left' ? -b : a - b), path = [h[0][0]].concat(h.map(function (x) { return x[1]; }));
    t['count-error'] = 'Use a number line: jump the tens, then the ones. ' + path.join(', ') + '.';
    return t;
  }
  function tipFn(m) { return function (tag) { return m[tag] || ''; }; }
  // a dial answer to a length story (the lesson's detective)
  function storyDial(q, s) {
    var a = s.a, b = s.b, ans = s.ans, sub = s.type !== 'join';
    q.ans = ans; q.places = ['t', 'o'];
    q.check = function (v) { return v === ans; };
    q.detect = function (v) {
      if (v === ans) return null;
      if (sub ? v === a + b : v === Math.abs(a - b)) return 'op-confusion';
      var d = Math.abs(v - ans); if (d === 1) return 'count-points'; if (d === 10) return 'slip';
      return 'count-error';
    };
    q.tools = ['line']; q.lineStart = s.type === 'longer' ? b : a; return q;
  }
  function storyExplain(s) {
    var a = s.a, b = s.b, u = s.u, ans = s.ans;
    var first = s.type === 'join' ? 'End to end makes one longer length, so add.' : s.type === 'left' ? 'Some is taken away, so subtract.' : 'Comparing two lengths: find the difference, so subtract.';
    return { steps: [first, (s.type === 'join' ? U(a, u) + ' + ' + U(b, u) : U(a, u) + ' − ' + U(b, u)) + ' = ' + U(ans, u) + '.'], fig: exFig(function () { return barH(barOf(s, true), s.names); }) };
  }
  function levelAudit(q) {
    var m = q.fig ? q.fig.model : null;
    if (q.needsModel !== false) {
      if (q.lv === 1 && m !== 'shown') return 'level 1 should show the model';
      if (q.lv === 2 && !(m === 'reveal' && q.fig.reveal)) return 'level 2 should hide the model behind a button';
    }
    if (q.lv >= 3 && m) return 'level ' + q.lv + ' should have no model';
    if (q.lv === 4 && !q.gold) return 'gold should be a story from abroad or a harder form';
    if (!q.explain || !q.explain.fig || !q.explain.steps || !q.explain.steps.length) return 'no model after a miss';
    if (q.explain.steps.length > 3) return 'keep the miss screen short';
    if (/—/.test(q.text + (q.choices || []).join(' ') + q.explain.steps.join(' '))) return 'em dash';
    if (q.eq && /story/.test(q.kind || '')) return 'a story question should not show its equation';
    return '';
  }
  function storyAudit(q) {
    var N = nums(q.text), want = q.type === 'join' ? q.a + q.b : q.a - q.b;
    if (q.ans !== want) return 'answer ' + q.ans + ' should be ' + want;
    if (N.indexOf(q.a) < 0 || N.indexOf(q.b) < 0) return 'numbers missing from the story';
    if (q.ans < 1 || q.ans > 99 || q.a > 100) return 'out of range';
    if (!/ (cm|m)\b/.test(q.text)) return 'no unit in the story';
    if (q.explain.steps.join(' ').indexOf(U(want, q.u)) < 0) return 'the worked steps must give the answer with its unit';
    var rg = q.type === 'join' ? q.a % 10 + q.b % 10 >= 10 : q.a % 10 < q.b % 10;
    if (q.lv === 1 && rg) return 'level 1 should not regroup';
    if (q.lv >= 3 && !rg) return 'level 3+ should regroup';
    return '';
  }
  function copyStory(q, s) { ['type', 'a', 'b', 'u', 'names', 'chips'].forEach(function (k) { if (s[k] != null) q[k] = s[k]; }); return q; }
  function boardNums(q, type, R) {
    var lv = Math.min(q.lv || 1, 3), p;
    for (var g = 0; g < 40; g++) { p = type === 'join' ? addPair(lv, R) : subPair(lv, R); if (p.a !== q.a || p.b !== q.b) break; }
    if (p.a === 100) p.a = 92;
    if (type !== 'join' && p.b >= p.a) p.b = p.a - 7;
    return p;
  }

  /* ================= families ================= */
  var fam = {};
  function storyFam(type, title) {
    return {
      make: function (lv, R) {
        var s = storyOf(type, lv, R), q = copyStory({ fam: type, lv: lv, kind: type + '-story', key: s.key, gold: lv === 4 }, s);
        q.text = s.text; q.say = sp(q.text); storyDial(q, s); q.tip = tipFn(storyTips(s));
        q.fig = figModel(lv, function () { return card(s.chips); }, function () { return barH(barOf(s), s.names); }, '👀 Show me the bar model');
        q.explain = storyExplain(s); return q;
      },
      board: function (q, R) { var p = boardNums(q, type, R); return { title: title, steps: storyBoard(type, p.a, p.b, q.u || 'cm') }; },
      audit: function (q) { return storyAudit(q) || levelAudit(q); }
    };
  }
  fam.join = storyFam('join', 'Lengths end to end');
  fam.left = storyFam('left', 'How much is left?');
  fam.longer = storyFam('longer', 'How much longer?');

  // which bar model fits the story? (choices are mini bars)
  fam.model = {
    make: function (lv, R) {
      var type = pick(['join', 'left', 'longer'], R), s = storyOf(type, lv, R), a = s.a, b = s.b, q = copyStory({ fam: 'model', lv: lv, kind: 'model-story', key: 'model' + s.key, gold: lv === 4, needsModel: false }, s), opts;
      var PWj = { t: 'One bar: parts ' + a + ' and ' + b + ', ? on the whole', h: miniBar(pwBar(a, b, '?', a, b)) };
      var PWl = { t: 'One bar: whole ' + a + ', parts ' + b + ' and ?', h: miniBar(pwBar(b, '?', a, b, a - b)) };
      var CMP = { t: 'Two bars: ' + a + ' and ' + b + ', ? on the difference', h: miniBar(cmpBar(a, b, '?', a, b)) };
      if (type === 'join') opts = [Object.assign(PWj, { ok: true }), Object.assign(PWl, { tag: 'op-confusion' }), Object.assign(CMP, { tag: 'op-confusion' })];
      else if (type === 'left') opts = [Object.assign(PWl, { ok: true }), Object.assign(PWj, { tag: 'op-confusion' }), { t: 'One bar: whole ' + b + ', parts ' + a + ' and ?', h: miniBar(pwBar(a, '?', b, a, Math.round(a * 0.35))), tag: 'slip' }];
      else opts = [Object.assign(CMP, { ok: true }), Object.assign(PWj, { tag: 'op-confusion' }), { t: 'Two bars: ' + a + ' and ?, ' + b + ' on the difference', h: miniBar(cmpBar(a, '?', b, a, a - b)), tag: 'slip' }];
      q.text = s.text + ' Which bar model fits?'; q.say = sp(q.text); choiceQ(q, opts, R);
      var m = {}; m['op-confusion'] = type === 'join' ? 'The lengths are joined, so both are parts of one longer whole. The ? goes on the whole.' : type === 'left' ? 'We already know the whole, ' + U(a, s.u) + '. A piece is taken away, so the ? is the part left, not the whole.' : 'Two lengths are compared, so draw two bars. The ? is the piece that sticks out.';
      m['slip'] = type === 'left' ? 'The whole is the longest length: ' + U(a, s.u) + '. The parts are ' + U(b, s.u) + ' and the part left.' : 'We know both lengths: ' + U(a, s.u) + ' and ' + U(b, s.u) + '. The ? is the difference between them.';
      q.tip = tipFn(m);
      q.fig = lv <= 3 ? { model: null, node: function () { return node(card(s.chips)); } } : null;
      q.explain = { steps: [type === 'join' ? 'Joined end to end: the ? is the whole.' : type === 'left' ? 'Taken away: the whole is ' + U(a, s.u) + ', and the ? is the part left.' : 'Compared: two bars, and the ? is the difference.', (type === 'join' ? a + ' + ' + b : a + ' − ' + b) + ' = ' + U(s.ans, s.u) + '.'], fig: exFig(function () { return barH(barOf(s), s.names); }) };
      return q;
    },
    board: function (q, R) { var p = boardNums(q, q.type, R); return { title: 'Which bar model?', steps: storyBoard(q.type, p.a, p.b, q.u) }; },
    audit: function (q) {
      var right = q.choices[q.ans], want = q.type === 'join' ? 'One bar: parts ' + q.a + ' and ' + q.b + ', ? on the whole' : q.type === 'left' ? 'One bar: whole ' + q.a + ', parts ' + q.b + ' and ?' : 'Two bars: ' + q.a + ' and ' + q.b + ', ? on the difference';
      if (right !== want) return 'right model ' + right;
      if (nums(q.text).indexOf(q.a) < 0 || nums(q.text).indexOf(q.b) < 0) return 'numbers missing';
      if (q.lv === 4 && q.fig) return 'gold: no card';
      return levelAudit(q);
    }
  };

  // the full answer: the number and the unit from the story
  fam.unit = {
    make: function (lv, R) {
      var type = pick(['join', 'left', 'longer'], R), s = storyOf(type, lv, R), v = s.ans, u = s.u, other = u === 'cm' ? 'm' : 'cm', w = type === 'join' ? Math.abs(s.a - s.b) : s.a + s.b;
      var q = copyStory({ fam: 'unit', lv: lv, kind: 'unit-story', key: 'unit' + s.key, gold: lv === 4 }, s);
      q.text = s.text + ' Pick the full answer.'; q.say = sp(q.text); q.n = v;
      var opts = [{ t: U(v, u), ok: true }, { t: String(v), tag: 'lost-unit' }, { t: U(v, other), tag: 'lost-unit' }];
      if (w !== v && w > 0) opts.push({ t: U(w, u), tag: 'op-confusion' });
      choiceQ(q, opts, R);
      var m = storyTips(s); m['lost-unit'] = 'The story is in ' + UW[u][1] + ', so the answer is too: ' + U(v, u) + '. A number alone does not tell how long.';
      q.tip = tipFn(m);
      q.fig = figModel(lv, function () { return card(s.chips); }, function () { return barH(barOf(s), s.names); }, '👀 Show me the bar model');
      q.explain = { steps: [(type === 'join' ? s.a + ' + ' + s.b : s.a + ' − ' + s.b) + ' = ' + v + '.', 'The story says ' + UW[u][1] + ', so the answer is ' + U(v, u) + '.'], fig: exFig(function () { return barH(barOf(s, true), s.names); }) };
      return q;
    },
    board: function (q, R) {
      var p = boardNums(q, q.type, R), u = q.u, ans = q.type === 'join' ? p.a + p.b : p.a - p.b, story = SHORT[q.type](p.a, p.b, u), calc = q.type === 'join' ? p.a + ' + ' + p.b : p.a + ' − ' + p.b;
      return { title: 'Answer with the unit', steps: [
        { say: 'Here is a story. ' + story, ink: lines2(story, 40) },
        { say: 'Which unit does the story use? ' + UW[u][1] + '. Circle it.', ink: [tx(300, 130, 'The story uses ' + UW[u][1] + ' (' + u + ')', 'lab')] },
        { say: (q.type === 'join' ? 'Joined end to end, so add: ' : 'Subtract: ') + calc + ' = ' + ans + '.', ink: [tx(300, 190, calc + ' = ' + ans, 'lab')] },
        { say: 'Just ' + ans + ' is not a full answer. ' + ans + ' what? ' + ans + ' cm and ' + ans + ' m are very different lengths.', ink: [tx(150, 246, '✗ ' + ans, 'small red'), tx(300, 246, '✗ ' + U(ans, u === 'cm' ? 'm' : 'cm'), 'small red')] },
        { say: 'The full answer is ' + U(ans, u) + ': the number and the unit.', ink: answerInk(U(ans, u), 300, 320) }] };
    },
    audit: function (q) {
      if (q.choices[q.ans] !== U(q.n, q.u)) return 'right answer ' + q.choices[q.ans];
      if (q.n !== (q.type === 'join' ? q.a + q.b : q.a - q.b)) return 'answer';
      return levelAudit(q);
    }
  };

  // which number line is drawn the right way? (equal spaces; a squashed line; a number skipped; a step that changes)
  function lineSet(lo, st, ruler, w) {
    var o = { w: w || 250, h: 56, ruler: ruler, aria: 'Number line' }, vals = range(lo, lo + 4 * st, st), at = {}, at2 = {};
    [0, 0.12, 0.42, 0.56, 1].forEach(function (f, i) { at[vals[i]] = f; });
    [0, 0.34, 0.5, 0.66, 1].forEach(function (f, i) { at2[vals[i]] = f; });
    var skipped = [lo, lo + st, lo + 2 * st, lo + 4 * st, lo + 5 * st], atS = {}; skipped.forEach(function (v, i) { atS[v] = i / 4; });
    return {
      good: nl(Object.assign({ lo: lo, hi: lo + 4 * st, step: st }, o)),
      squash: nl(Object.assign({ lo: lo, hi: lo + 4 * st, ticks: vals, at: at }, o)),
      squash2: nl(Object.assign({ lo: lo, hi: lo + 4 * st, ticks: vals, at: at2 }, o)),
      skip: nl(Object.assign({ lo: lo, hi: lo + 5 * st, ticks: skipped, at: atS }, o))
    };
  }
  function rulerHint() { return '<div style="background:#FFF9EC;border:2px solid #E2DED3;border-radius:16px;padding:6px;width:100%;box-sizing:border-box">' + nl({ lo: 0, hi: 10, step: 1, w: 320, h: 56, ruler: true, aria: 'A ruler' }) + note('A ruler: every centimetre is the same size.') + '</div>'; }
  fam.spacing = {
    make: function (lv, R) {
      var c = lv === 1 ? { lo: pick([0, 10, 20, 30], R), st: 10 } : lv === 2 ? pick([{ lo: 0, st: 5 }, { lo: 20, st: 10 }, { lo: 0, st: 2 }, { lo: 10, st: 5 }], R) : lv === 3 ? pick([{ lo: 30, st: 10 }, { lo: 40, st: 10 }, { lo: 10, st: 5 }, { lo: 50, st: 5 }], R)
        : pick([{ lo: 35, st: 5 }, { lo: 12, st: 2 }, { lo: 60, st: 10 }, { lo: 23, st: 1 }, { lo: 0, st: 1, ruler: true }, { lo: 4, st: 1, ruler: true }], R);
      var set = lineSet(c.lo, c.st, !!c.ruler), wrong = shuffle(['squash', 'squash2', 'skip'], R).slice(0, 2);
      var q = { fam: 'spacing', lv: lv, kind: 'spacing', lo: c.lo, st: c.st, ruler: !!c.ruler, gold: lv === 4, needsModel: true, wrong: wrong };
      var vals = range(c.lo, c.lo + 4 * c.st, c.st);
      q.text = c.ruler ? 'Which ruler is made the right way?' : 'Which number line shows ' + vals.join(', ') + ' the right way?';
      q.say = q.text;
      var opts = shuffle([{ k: 'good', ok: true }].concat(wrong.map(function (k) { return { k: k, tag: 'unequal-spacing' }; })), R);
      opts.forEach(function (o, i) { o.t = (c.ruler ? 'Ruler ' : 'Number line ') + (i + 1); o.h = set[o.k]; });
      choiceQ(q, opts, R, true);
      q.order = opts.map(function (o) { return o.k; }).join(','); q.key = 'sp' + c.lo + '-' + c.st + (c.ruler ? 'r' : '') + ':' + q.order;
      var m = {}; m['unequal-spacing'] = 'On a number line every step of ' + c.st + ' gets the same space, like the centimetres on a ruler, and no number is skipped. Check the gaps and read the numbers in order.';
      q.tip = tipFn(m);
      q.fig = figModel(lv, null, rulerHint, '👀 Show me a ruler');
      q.explain = { steps: ['Every step of ' + c.st + ' needs the same space.', 'The right one has equal gaps: ' + vals.join(', ') + '.'], fig: exFig(function () { return '<div style="background:#FFF9EC;border:2px solid #E2DED3;border-radius:16px;padding:6px;width:100%;box-sizing:border-box">' + nl({ lo: c.lo, hi: c.lo + 4 * c.st, step: c.st, w: 320, h: 56, ruler: !!c.ruler }) + '</div>'; }) };
      return q;
    },
    board: function (q, R) {
      var c; do { c = pick([{ lo: 0, st: 10 }, { lo: 20, st: 10 }, { lo: 0, st: 5 }, { lo: 30, st: 5 }], R); } while (c.lo === q.lo && c.st === q.st);
      var v = range(c.lo, c.lo + 4 * c.st, c.st), fr = [0, 0.12, 0.42, 0.56, 1], X = function (f) { return Math.round(70 + f * 460); }, bad = [{ t: 'line', x1: 50, y1: 110, x2: 550, y2: 110, cls: 'axis' }], good = [{ t: 'line', x1: 50, y1: 250, x2: 550, y2: 250, cls: 'axis' }], gaps = [];
      v.forEach(function (n, i) { bad.push({ t: 'line', x1: X(fr[i]), y1: 102, x2: X(fr[i]), y2: 118, cls: 'axis' }, tx(X(fr[i]), 144, n, 'tick')); good.push({ t: 'line', x1: X(i / 4), y1: 242, x2: X(i / 4), y2: 258, cls: 'axis' }, tx(X(i / 4), 284, n, 'tick')); });
      for (var i = 0; i < 4; i++) gaps.push(tx((X(fr[i]) + X(fr[i + 1])) / 2, 92, (fr[i + 1] - fr[i] > 0.25 ? 'long' : 'short'), 'tick red'));
      var eqg = []; for (i = 0; i < 4; i++) eqg.push(tx((X(i / 4) + X((i + 1) / 4)) / 2, 232, '+' + c.st, 'small'));
      return { title: 'Equal spaces', steps: [
        { say: 'Arjun put ' + v.join(', ') + ' on a number line. Let\'s check it.', ink: [tx(300, 40, 'Is this number line right?', 'lab')].concat(bad) },
        { say: 'Look at the spaces. Some are short and some are long, but every step is ' + c.st + '. That is not right.', ink: gaps.concat([tx(300, 176, '✗ the spaces are not equal', 'small red')]) },
        { say: 'Think of a ruler. Every centimetre is the same size. So every step of ' + c.st + ' gets the same space.', ink: good },
        { say: 'Each space is one step of ' + c.st + '. Equal steps, equal spaces. This line is right.', ink: eqg.concat([tx(300, 322, '✓ equal steps, equal spaces', 'small good')]) }] };
    },
    audit: function (q) {
      if (q.order.split(',')[q.ans] !== 'good') return 'right line';
      if (q.lv === 1 && q.st !== 10) return 'level 1 counts by 10';
      if (q.lv < 4 && q.ruler) return 'ruler only in gold';
      return levelAudit(q);
    }
  };

  // how far from a to b? count the jumps, not the numbers (b − a, not b − a + 1)
  var DIST = [
    { t: 'A plant grew from {a} cm to {b} cm. How much did it grow?', u: 'cm' },
    { t: 'A ribbon was {a} cm. Now it is {b} cm. How much longer is it now?', u: 'cm' },
    { t: '{nm} walks from the {a} m mark to the {b} m mark on the track. How far is that?', u: 'm' },
    { t: 'How far is it from {a} cm to {b} cm on a ruler?', u: 'cm' }
  ];
  var DIST_W = [
    { t: 'A bamboo shoot in Seoul grew from {a} cm to {b} cm. How much did it grow?', u: 'cm' },
    { t: 'In Nairobi, {nm} runs from the {a} m mark to the {b} m mark. How far is that?', u: 'm' },
    { t: 'A rope in Cairo was {a} m. A piece is added and now it is {b} m. How long was the piece?', u: 'm' }
  ];
  fam.distance = {
    make: function (lv, R) {
      var a, d;
      if (lv <= 2) { a = ri(1, 85, R); d = ri(lv === 1 ? 3 : 4, lv === 1 ? 7 : 9, R); }
      else { for (var g = 0; g < 50; g++) { a = ri(11, 70, R); d = ri(lv === 3 ? 11 : 15, lv === 3 ? 29 : 45, R); if (a + d <= 99 && d % 10 && (lv === 3 || a % 10 + d % 10 >= 10)) break; } }
      var b = a + d, C = pick(lv === 4 ? DIST_W : DIST, R), u = C.u;
      var q = { fam: 'distance', lv: lv, kind: 'distance', a: a, b: b, d: d, u: u, key: 'dist' + a + '-' + b, gold: lv === 4 };
      q.text = fill(C.t, { a: a, b: b, nm: pick(NAMES, R) });
      q.say = sp(q.text); q.ans = d; q.places = ['t', 'o'];
      q.check = function (v) { return v === d; };
      q.detect = function (v) { if (v === d) return null; if (v === d + 1 || v === d - 1) return 'count-points'; if (v === b) return 'slip'; if (v === a + b) return 'op-confusion'; return 'count-error'; };
      var m = {};
      m['count-points'] = 'From ' + a + ' to ' + b + ' there are ' + (d + 1) + ' numbers but only ' + d + ' jumps. A length counts the jumps: ' + b + ' − ' + a + ' = ' + U(d, u) + '.';
      m['slip'] = b + ' is where it ends. The length is the jumps from ' + a + ' to ' + b + ': ' + U(d, u) + '.';
      m['op-confusion'] = 'We want the distance between the two numbers, so subtract: ' + b + ' − ' + a + ' = ' + U(d, u) + '.';
      m['count-error'] = 'Count on from ' + a + ' to ' + b + ', one jump at a time, or subtract: ' + b + ' − ' + a + ' = ' + U(d, u) + '.';
      q.tip = tipFn(m); q.tools = ['line']; q.lineStart = a;
      var ones = [], k; for (k = a; k < b; k++) ones.push([k, k + 1]);
      var lineNo = function () { return nlBox({ lo: a, hi: b, step: 1, dots: [a, b], arcText: false }); };
      if (lv <= 2) q.fig = figModel(lv, lineNo, function () { return nlBox({ lo: a, hi: b, step: 1, arcs: ones, arcText: false, dots: [a, b] }); }, '👀 Show me the jumps');
      else q.fig = null;
      var sp2 = spanOf([a, b]);
      q.explain = { steps: [lv <= 2 ? 'Count the jumps from ' + a + ' to ' + b + ': ' + d + '.' : 'Count on from ' + a + ': jump the tens, then the ones.', b + ' − ' + a + ' = ' + U(d, u) + '.'],
        fig: exFig(function () { return lv <= 2 ? nlBox({ lo: a, hi: b, step: 1, arcs: ones, arcText: false, dots: [a, b] }) : nlBox({ lo: sp2.lo, hi: sp2.hi, step: 10, labelStep: sp2.labelStep, arcs: hopsOf(a, d), dots: [a, b] }); }) };
      return q;
    },
    board: function (q, R) {
      var a, d; do { a = ri(20, 80, R); d = ri(4, 8, R); } while (a === q.a);
      var b = a + d, A = axisInk(a - 1, b + 1, 230, 60, 540), nums2 = [], k;
      for (k = 1; k <= d; k++) nums2.push(tx((A.X(a + k - 1) + A.X(a + k)) / 2, 168, k, 'small'));
      return { title: 'Count the jumps', steps: [
        { say: 'How far is it from ' + a + ' cm to ' + b + ' cm? Let\'s look at a number line.', ink: [tx(300, 44, 'From ' + a + ' cm to ' + b + ' cm: how far?', 'lab')].concat(A.ink).concat([dotInk(A.X(a), 230), dotInk(A.X(b), 230)]) },
        { say: 'Jump from ' + a + ' to ' + b + ', one step at a time.', ink: hopInk(range(a, b - 1, 1).map(function (x) { return [x, x + 1]; }), A.X, 230, false) },
        { say: 'Count the jumps, not the numbers: 1, 2, and so on, up to ' + d + '. If we count the numbers we get ' + (d + 1) + ', one too many.', ink: nums2.concat([tx(300, 312, '✗ not ' + (d + 1) + ': that counts the numbers', 'small red')]) },
        { say: 'Check by subtracting: ' + b + ' − ' + a + ' = ' + d + '. It is ' + d + ' cm.', ink: [tx(150, 110, b + ' − ' + a + ' = ' + d, 'lab')].concat(answerInk(U(d, 'cm'), 440, 118)) }] };
    },
    audit: function (q) {
      if (q.ans !== q.b - q.a) return 'answer';
      var N = nums(q.text); if (N.indexOf(q.b) < 0 || N.indexOf(q.a) < 0) return 'numbers missing';
      if (q.lv <= 2 && q.d > 9) return 'small gaps at levels 1 and 2';
      if (q.lv >= 3 && q.d < 11) return 'bigger gaps at level 3+';
      if (q.explain.steps.join(' ').indexOf(U(q.d, q.u)) < 0) return 'unit in the steps';
      return levelAudit(q);
    }
  };

  // which number line shows a + b (or a − b)? the right jump, the jump the wrong way, a jump from 0
  var JSTORY = [
    { op: '+', t: 'A rope is {a} m. {nm} ties on {b} m more. Which number line shows the story?' },
    { op: '-', t: 'A ribbon is {a} cm. {nm} cuts off {b} cm. Which number line shows the story?' },
    { op: '+', t: 'In Seoul, a plant is {a} cm tall and grows {b} cm. Which number line shows the story?' },
    { op: '-', t: 'A runner in Nairobi has {a} m to go and runs {b} m. Which number line shows how far is left?' }
  ];
  fam.showjump = {
    make: function (lv, R) {
      var C = lv === 4 ? pick(JSTORY, R) : null, op = C ? C.op : pick(['+', '-'], R), a, b, g;
      for (g = 0; g < 80; g++) {
        a = lv === 1 ? ri(2, 6, R) * 10 : ri(21, 75, R); b = lv === 1 ? ri(1, 3, R) * 10 : ri(lv === 2 ? 12 : 14, 39, R);
        if (lv === 2 && b % 10 === 0) continue;
        if (a + b <= 100 && a - b >= 5 && b !== a) break;
      }
      if (a + b > 100 || a - b < 5) { a = 40; b = 25; }
      var end = op === '-' ? a - b : a + b, wrong = op === '-' ? a + b : a - b, S = spanOf([0, a, end, wrong]), base = { lo: S.lo, hi: S.hi, step: 10, labelStep: S.labelStep, w: 300, h: 66, arcMax: 20 };
      var q = { fam: 'showjump', lv: lv, kind: C ? 'jump-story' : 'jump', a: a, b: b, op: op, end: end, gold: lv === 4, key: 'sj' + a + op + b };
      if (C) { q.u = /cm/.test(C.t) ? 'cm' : 'm'; q.text = fill(C.t, { a: a, b: b, nm: pick(NAMES, R) }); }
      else { q.text = 'Which number line shows ' + a + ' ' + (op === '-' ? '−' : '+') + ' ' + b + '?'; q.eq = [a, op === '-' ? '−' : '+', b]; }
      q.say = sp(q.text);
      var opts = [{ t: 'Start at ' + a + ', jump ' + (op === '-' ? 'back ' : 'forward ') + b, h: nl(Object.assign({ arcs: [[a, end]], dots: [a] }, base)), ok: true },
        { t: 'Start at ' + a + ', jump ' + (op === '-' ? 'forward ' : 'back ') + b, h: nl(Object.assign({ arcs: [[a, wrong]], dots: [a] }, base)), tag: 'op-confusion' },
        { t: 'Start at 0, jump forward ' + b, h: nl(Object.assign({ arcs: [[0, b]], dots: [0] }, base)), tag: 'slip' }];
      choiceQ(q, opts, R);
      var m = {}, sign = op === '-' ? 'back' : 'forward';
      m['op-confusion'] = op === '-' ? 'Taking away makes the length shorter, so the jump goes back, to the left.' : 'Adding makes the length longer, so the jump goes forward, to the right.';
      m['slip'] = 'Start at the first length, ' + a + ', not at 0. Then jump ' + sign + ' ' + b + '.';
      q.tip = tipFn(m);
      q.fig = figModel(lv, null, function () { return card([['📍', 'Start at ' + a, ''], [op === '-' ? '⬅️' : '➡️', (op === '-' ? '− jumps back' : '+ jumps forward'), '']]); }, '👀 Show me a hint');
      q.explain = { steps: ['Start at ' + a + '. ' + (op === '-' ? 'Taking away jumps back ' : 'Adding jumps forward ') + b + '.', 'We land on ' + end + ': ' + a + ' ' + (op === '-' ? '−' : '+') + ' ' + b + ' = ' + end + (q.u ? ' ' + q.u : '') + '.'],
        fig: exFig(function () { return nlBox(Object.assign({}, base, { w: 420, h: 86, arcs: hopsOf(a, op === '-' ? -b : b), dots: [a, end] })); }) };
      return q;
    },
    board: function (q, R) {
      var a, b, op = q.op; do { a = ri(3, 6, R) * 10 + ri(0, 9, R); b = ri(1, 3, R) * 10 + ri(1, 9, R); } while ((a === q.a && b === q.b) || a - b < 5 || a + b > 100);
      var end = op === '-' ? a - b : a + b, wrong = op === '-' ? a + b : a - b, S = spanOf([a, end]), A = axisInk(S.lo, S.hi, 230), sym = op === '-' ? '−' : '+';
      return { title: 'Jumps on a number line', steps: [
        { say: 'Let\'s show ' + a + ' ' + sym + ' ' + b + ' on a number line. Start at ' + a + '.', ink: [tx(300, 60, a + ' ' + sym + ' ' + b, 'big')].concat(A.ink).concat([dotInk(A.X(a), 230), tx(A.X(a), 300, 'start', 'small')]) },
        { say: op === '-' ? 'Taking away makes it shorter, so we jump back, to the left. Not forward: that would add.' : 'Adding makes it longer, so we jump forward, to the right. Not back: that would take away.', ink: [tx(300, 112, op === '-' ? '← back' : 'forward →', 'lab'), tx(300, 142, '✗ not ' + a + ' ' + (op === '-' ? '+' : '−') + ' ' + b + ' = ' + wrong, 'tick red')] },
        { say: 'Jump ' + (op === '-' ? 'back' : 'forward') + ' the tens, then the ones.', ink: hopInk(hopsOf(a, op === '-' ? -b : b), A.X, 230) },
        { say: 'We land on ' + end + '. So ' + a + ' ' + sym + ' ' + b + ' = ' + end + '.', ink: [dotInk(A.X(end), 230, true), tx(A.X(end), 300, end, 'small good'), tx(Math.round(300 + (a + ' ' + sym + ' ' + b).length * 11.5 + 18), 60, '= ' + end, 'big good', 'start')] }] };
    },
    audit: function (q) {
      if (q.choices[q.ans] !== 'Start at ' + q.a + ', jump ' + (q.op === '-' ? 'back ' : 'forward ') + q.b) return 'right line';
      if (q.end !== (q.op === '-' ? q.a - q.b : q.a + q.b) || q.end < 0 || q.end > 100 || q.a + q.b > 100) return 'numbers';
      if (q.lv === 1 && (q.a % 10 || q.b % 10)) return 'level 1: tens only';
      if (q.lv === 4 && q.eq) return 'gold story shows no equation';
      return levelAudit(q);
    }
  };

  // two steps: a + b − c, a − b − c, a − b + c, a + b + c (each total within 100)
  var TWO = [
    { sh: 'pm', t: '{nm} ties a {a} cm ribbon to a {b} cm ribbon, then cuts off {c} cm. How long is the ribbon now?', u: 'cm' },
    { sh: 'mm', t: '{nm} has {a} cm of ribbon. {nm} uses {b} cm for a bow and {c} cm for a card. How much is left?', u: 'cm' },
    { sh: 'mp', t: 'A rope is {a} m. {b} m is cut off, then a {c} m piece is tied on. How long is the rope now?', u: 'm' },
    { sh: 'pp', t: '{nm} runs {a} m, then {b} m, then {c} m more. How far does {nm} run?', u: 'm' },
    { sh: 'pm', t: 'A date palm seedling is {a} cm tall. It grows {b} cm, then {c} cm is trimmed off. How tall is it now?', u: 'cm' }
  ];
  var TWO_W = [
    { sh: 'pm', t: 'A runner in Nairobi runs {a} m, then {b} m more, then walks back {c} m. How far from the start is the runner?', u: 'm' },
    { sh: 'mm', t: 'In Seoul, {nm} has {a} cm of ribbon. {nm} uses {b} cm for a bow and {c} cm for a card. How much is left?', u: 'cm' },
    { sh: 'mp', t: 'In London, a {a} m fence loses {b} m in a storm. Then {c} m is built back. How long is the fence now?', u: 'm' }
  ];
  function twoCalc(sh, a, b, c) { var s1 = sh[0] === 'p' ? a + b : a - b; return { s1: s1, ans: sh[1] === 'p' ? s1 + c : s1 - c, flip: sh[1] === 'p' ? s1 - c : s1 + c }; }
  fam.twostep = {
    make: function (lv, R) {
      var C = pick(lv === 4 ? TWO_W : TWO, R), sh = C.sh, a, b, c, r, g;
      for (g = 0; g < 200; g++) {
        var t = lv === 1;
        a = t ? ri(2, 6, R) * 10 + ri(0, 5, R) : ri(21, 80, R); b = t ? ri(1, 3, R) * 10 : ri(11, 39, R); c = t ? ri(1, 2, R) * 10 : ri(11, 35, R);
        r = twoCalc(sh, a, b, c);
        if (r.s1 < 5 || r.s1 > 100 || r.ans < 5 || r.ans > 99 || r.flip < 0 || b === c || r.s1 === r.ans + 10 || r.s1 === r.ans - 10) continue;
        if (Math.abs(r.s1 - r.ans) === 1) continue;
        break;
      }
      var u = C.u, q = { fam: 'twostep', lv: lv, kind: 'twostep-story', sh: sh, a: a, b: b, c: c, s1: r.s1, u: u, gold: lv === 4, key: 'two' + sh + a + '-' + b + '-' + c };
      q.text = fill(C.t, { a: a, b: b, c: c, nm: pick(NAMES, R) }); q.say = sp(q.text); q.ans = r.ans; q.places = ['t', 'o'];
      q.check = function (v) { return v === r.ans; };
      q.detect = function (v) { if (v === r.ans) return null; if (v === r.flip) return 'op-confusion'; if (v === r.s1) return 'slip'; var d = Math.abs(v - r.ans); if (d === 1) return 'count-points'; if (d === 10) return 'slip'; return 'count-error'; };
      var e1 = a + ' ' + (sh[0] === 'p' ? '+' : '−') + ' ' + b + ' = ' + r.s1, e2 = r.s1 + ' ' + (sh[1] === 'p' ? '+' : '−') + ' ' + c + ' = ' + r.ans, m = {};
      m['op-confusion'] = 'Read the second step again. ' + (sh[1] === 'p' ? 'A piece is added, so add ' + c + '.' : 'A piece is taken away, so subtract ' + c + '.') + ' ' + e2 + '.';
      m['slip'] = 'So close! Do both steps: ' + e1 + ', then ' + e2 + ' ' + u + '.';
      m['count-points'] = 'So close! Check each step: ' + e1 + ', then ' + e2 + '.';
      m['count-error'] = 'One step at a time: first ' + e1 + ', then ' + e2 + '.';
      q.tip = tipFn(m); q.tools = ['line']; q.lineStart = a;
      var mk = function (withAns) {
        var r1 = sh[0] === 'p' ? [{ f: a, lab: a }, { f: b, lab: b }] : [{ f: b, lab: b }, { f: r.s1, lab: withAns ? r.s1 : '?' }];
        var r2 = sh[1] === 'p' ? [{ f: r.s1, lab: withAns ? r.s1 : '?' }, { f: c, lab: c }] : [{ f: c, lab: c }, { f: r.ans, lab: withAns ? r.ans : '?' }];
        var top1 = sh[0] === 'p' ? (withAns ? r.s1 : '?') : a, top2 = sh[1] === 'p' ? (withAns ? r.ans : '?') : (withAns ? r.s1 : '?');
        return note('Step 1') + miniBar({ rows: [r1], whole: top1 }) + note('Step 2') + miniBar({ rows: [r2], whole: top2 });
      };
      q.fig = figModel(lv, null, function () { return mk(false); }, '👀 Show me the bar models');
      q.explain = { steps: ['First: ' + e1 + ' ' + u + '.', 'Then: ' + e2 + ' ' + u + '.'], fig: exFig(function () { return mk(true); }) };
      return q;
    },
    board: function (q, R) {
      var a, b, c, r; do { a = ri(4, 6, R) * 10 + ri(1, 5, R); b = ri(1, 3, R) * 10 + ri(1, 4, R); c = ri(1, 2, R) * 10; r = twoCalc('pm', a, b, c); } while (a === q.a || r.s1 > 99);
      var story = 'A ribbon is ' + a + ' cm. We tie on ' + b + ' cm, then cut off ' + c + ' cm. How long is it now?';
      return { title: 'Two-step length stories', steps: [
        { say: 'Here is a story with two steps. ' + story, ink: lines2(story, 34) },
        { say: 'Step 1: tie on ' + b + ' cm. End to end, so add. ' + a + ' + ' + b + ' = ' + r.s1 + ' cm.', ink: [tx(300, 120, 'Step 1:  ' + a + ' + ' + b + ' = ' + r.s1, 'lab')] },
        { say: 'Do not stop yet! ' + r.s1 + ' cm is only the first step. The story says ' + c + ' cm is cut off.', ink: [tx(300, 160, '✗ not ' + r.s1 + ': one more step', 'small red')] },
        { say: 'Step 2: cut off ' + c + ' cm, so subtract. ' + r.s1 + ' − ' + c + ' = ' + r.ans + '.', ink: [tx(300, 214, 'Step 2:  ' + r.s1 + ' − ' + c + ' = ' + r.ans, 'lab')] },
        { say: 'The ribbon is now ' + r.ans + ' cm long.', ink: answerInk(U(r.ans, 'cm'), 300, 312) }] };
    },
    audit: function (q) {
      var r = twoCalc(q.sh, q.a, q.b, q.c), N = nums(q.text);
      if (q.ans !== r.ans || q.s1 !== r.s1) return 'answer';
      if (N.indexOf(q.a) < 0 || N.indexOf(q.b) < 0 || N.indexOf(q.c) < 0) return 'numbers missing';
      if (q.explain.steps[1].indexOf(r.ans + ' ' + q.u) < 0) return 'unit in the steps';
      return levelAudit(q);
    }
  };

  // what went wrong? added for "how much longer", counted the numbers, lost the unit, a squashed number line
  fam.mistake = {
    make: function (lv, R) {
      var kinds = lv <= 2 ? ['op', 'points', 'unit', 'spacing'] : ['op', 'points', 'unit'], k = pick(kinds, R), nm = pick(NAMES, R), q = { fam: 'mistake', lv: lv, mk: k, kind: 'mistake', gold: lv === 4 }, opts, m = {}, model, steps;
      if (k === 'op') {
        var s = storyOf('longer', Math.min(lv, 3), R); if (lv === 4) s.u = 'm'; var a = s.a, b = s.b, u = s.u; copyStory(q, s);
        if (lv === 4) { s.names = ['Nairobi', 'Lima']; s.text = 'A runner in Nairobi runs ' + U(a, u) + '. A runner in Lima runs ' + U(b, u) + '.'; }
        q.text = s.text.replace(/ How much.*$/, '') + ' ' + nm + ' says the difference is ' + U(a + b, u) + '. What went wrong?';
        opts = [{ t: 'Added. The difference means subtract: ' + a + ' − ' + b + ' = ' + U(a - b, u), ok: true }, { t: 'Nothing. ' + U(a + b, u) + ' is right', tag: 'op-confusion' }, { t: 'The answer should be ' + U(b, u), tag: 'slip' }];
        m['op-confusion'] = 'The difference cannot be longer than both lengths! Find the piece that sticks out: ' + a + ' − ' + b + ' = ' + U(a - b, u) + '.';
        m['slip'] = U(b, u) + ' is the shorter length. The difference is ' + a + ' − ' + b + ' = ' + U(a - b, u) + '.';
        model = function () { return barH(barOf(s), s.names); }; steps = ['The difference is the piece that sticks out.', a + ' − ' + b + ' = ' + U(a - b, u) + ', not ' + U(a + b, u) + '.']; q.key = 'mkop' + a + '-' + b; q.nums = [a, b]; q.right = U(a - b, u);
        q.exHtml = function () { return barH(barOf(s, true), s.names); };
      } else if (k === 'points') {
        var a2 = lv <= 2 ? ri(10, 80, R) : ri(11, 60, R), d = lv <= 2 ? ri(4, 8, R) : ri(5, 9, R), b2 = a2 + d, w = lv === 4 ? 'A bamboo shoot in Seoul' : 'A plant';
        q.text = w + ' grew from ' + a2 + ' cm to ' + b2 + ' cm. ' + nm + ' counts ' + a2 + ', ' + (a2 + 1) + ', … ' + b2 + ' and says it grew ' + (d + 1) + ' cm. What went wrong?';
        opts = [{ t: 'Counted the numbers, not the jumps: ' + b2 + ' − ' + a2 + ' = ' + d + ' cm', ok: true }, { t: 'Nothing. ' + (d + 1) + ' cm is right', tag: 'count-points' }, { t: 'It grew ' + b2 + ' cm', tag: 'slip' }];
        m['count-points'] = 'From ' + a2 + ' to ' + b2 + ' there are ' + (d + 1) + ' numbers but only ' + d + ' jumps. A length counts the jumps.';
        m['slip'] = b2 + ' cm is how tall it is now. It grew ' + b2 + ' − ' + a2 + ' = ' + d + ' cm.';
        var ones = []; for (var i2 = a2; i2 < b2; i2++) ones.push([i2, i2 + 1]);
        model = function () { return nlBox({ lo: a2, hi: b2, step: 1, arcs: ones, arcText: false, dots: [a2, b2] }); }; q.exHtml = model;
        steps = ['Count the jumps from ' + a2 + ' to ' + b2 + '.', b2 + ' − ' + a2 + ' = ' + d + ' cm, not ' + (d + 1) + ' cm.']; q.key = 'mkpt' + a2 + '-' + b2; q.nums = [a2, b2]; q.right = d + ' cm';
      } else if (k === 'unit') {
        var s3 = storyOf('left', Math.min(lv, 3), R), u3 = s3.u, v = s3.ans; copyStory(q, s3);
        var body = lv === 4 ? 'In Cairo, a ' + U(s3.a, u3) + ' rope has ' + U(s3.b, u3) + ' cut off.' : s3.text.replace(/ How (much|far).*$/, '');
        q.text = body + ' ' + nm + ' writes: "' + v + ' is left." What is missing?';
        opts = [{ t: 'The unit: ' + U(v, u3) + ' is left', ok: true }, { t: 'Nothing. ' + v + ' is a full answer', tag: 'lost-unit' }, { t: 'It should be ' + U(s3.a + s3.b, u3), tag: 'op-confusion' }];
        m['lost-unit'] = v + ' what? ' + v + ' cm and ' + v + ' m are very different. The story uses ' + UW[u3][1] + ', so ' + U(v, u3) + '.';
        m['op-confusion'] = 'A piece is cut off, so there is less left, not more. ' + s3.a + ' − ' + s3.b + ' = ' + U(v, u3) + '.';
        model = function () { return barH(barOf(s3), null); }; q.exHtml = function () { return barH(barOf(s3, true), null); };
        steps = [s3.a + ' − ' + s3.b + ' = ' + v + ', and the story is in ' + UW[u3][1] + '.', 'The full answer is ' + U(v, u3) + '.']; q.key = 'mkun' + s3.a + '-' + s3.b; q.nums = [s3.a, s3.b]; q.right = U(v, u3);
      } else {
        var st = pick([10, 5], R), lo = st === 10 ? pick([0, 20], R) : 0, kk = pick(['squash', 'skip'], R), set = lineSet(lo, st, false, 360), vals = range(lo, lo + 4 * st, st);
        q.text = nm + ' drew this number line for ' + vals.join(', ') + '. What went wrong?';
        opts = kk === 'squash' ? [{ t: 'The spaces are not equal', ok: true }, { t: 'Nothing. It is right', tag: 'unequal-spacing' }, { t: 'The numbers are too big', tag: 'slip' }]
          : [{ t: lo + 3 * st + ' is skipped, so the spaces do not match the numbers', ok: true }, { t: 'Nothing. It is right', tag: 'unequal-spacing' }, { t: 'The numbers are too big', tag: 'slip' }];
        m['unequal-spacing'] = 'Look again: ' + (kk === 'squash' ? 'some spaces are short and some are long.' : lo + 3 * st + ' is missing.') + ' Every step of ' + st + ' needs the same space.';
        m['slip'] = 'The numbers can be any size. Check the spaces: every step of ' + st + ' needs the same space.';
        var drawn = set[kk];
        model = function () { return '<div style="background:#FFF9EC;border:2px solid #E2DED3;border-radius:16px;padding:6px;width:100%;box-sizing:border-box">' + drawn + '</div>'; };
        q.exHtml = function () { return '<div style="background:#FFF9EC;border:2px solid #E2DED3;border-radius:16px;padding:6px;width:100%;box-sizing:border-box">' + nl({ lo: lo, hi: lo + 4 * st, step: st, w: 320, h: 56 }) + '</div>'; };
        steps = ['Each step of ' + st + ' needs the same space, with no number skipped.', 'Here it is drawn the right way.']; q.key = 'mksp' + lo + '-' + st + kk; q.nums = []; q.sk = kk; q.needsModel = true;
      }
      q.say = sp(q.text); choiceQ(q, opts, R); q.tip = tipFn(m);
      // the spacing mistake is about the picture, so it is always shown; others: the picture at level 1, behind a button at 2
      q.fig = k === 'spacing' ? { model: 'question', node: function () { return node(model()); } } : figModel(lv, null, model, '👀 Show me a picture');
      q.explain = { steps: steps, fig: exFig(q.exHtml) };
      return q;
    },
    board: function (q, R) {
      if (q.mk === 'points') return fam.distance.board({ a: -1 }, R);
      if (q.mk === 'unit') return fam.unit.board({ type: 'left', lv: 2, u: q.u, a: q.a, b: q.b }, R);
      if (q.mk === 'spacing') return fam.spacing.board({ lo: -1, st: -1 }, R);
      var p = boardNums({ lv: 2, a: q.a, b: q.b }, 'longer', R); return { title: 'What went wrong?', steps: storyBoard('longer', p.a, p.b, q.u || 'm') };
    },
    audit: function (q) {
      var right = q.choices[q.ans];
      if (q.mk !== 'spacing' && right.indexOf(q.right) < 0) return 'right choice ' + right + ' should give ' + q.right;
      if (q.lv >= 3 && q.mk === 'spacing') return 'spacing mistakes need the picture (levels 1 and 2)';
      var N = nums(q.text); if (q.nums.some(function (n) { return N.indexOf(n) < 0; })) return 'numbers missing';
      if (q.mk === 'spacing') return q.fig && q.fig.model === 'question' ? '' : 'spacing needs its picture';
      return levelAudit(q);
    }
  };

  // a skill from one family: make at the score's level, never one of the recent questions
  function skill(name, id) {
    var f = fam[name];
    return { id: id, make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var q = f.make(lv, R); q.level = lv; return q; }, R, recent || []); }, board: f.board, audit: f.audit, boardAudit: boardAudit, lineMax: 100 };
  }

  window.G23MeLenStories = { ri: ri, pick: pick, shuffle: shuffle, lev: lev, fresh: fresh, sp: sp, fam: fam, skill: skill, boardAudit: boardAudit };
})();
