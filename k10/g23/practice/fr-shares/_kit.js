/* Shared kit for the fr-shares Practice to 100 skills (g23/practice/fr-shares/*.js): equal shares and partitioning shapes.
   Exposed as window.G23FrShares. Every generator lives here as a family (fam.<name>.make(lv, R), board, audit) so the
   mixed review can reuse them, like g23/practice/md-share/.
   Levels (from the score): 1 (0-39) the model is shown (a fair cut to compare with, the parts numbered, fraction strips,
   small pieces that show two shares match); 2 (40-69) the model sits behind a "Show me" button; 3 (70-89) the question's
   own picture or words only; 4 (90-100, gold) stories in Riyadh, AISR and around the world, sixths and eighths, shapes
   cut corner to corner, and picture choices. After a miss, explain.fig brings the model back.
   Tags are the fr-shares lesson's (g23/modules/fr-shares.js): unequal-halves, shaded-unshaded, bigger-denom, same-shape;
   'slip' is any other wrong answer (as in the lesson). Pictures are drawn here as small SVG shapes in the colours of the
   fraction builder (g23/fractions.js), so choices can be drawn too; the fraction strips use G23Fig.fraction.
   Our own wording: no IXL text. No DOM is touched while a question is made, so g23/tools/validate-practice.js runs it in node. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  function sp(t) { return String(t).replace(/ma'amoul/g, 'ma-MOOL').replace(/kabsa/g, 'KAB-sa').replace(/ {2,}/g, ' ').trim(); }
  function f1(x) { return String(Math.round(x * 10) / 10); }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function lcm(a, b) { return a / gcd(a, b) * b; }

  var ORD = { 1: ['whole', 'wholes'], 2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['fourth', 'fourths'], 5: ['fifth', 'fifths'], 6: ['sixth', 'sixths'], 7: ['seventh', 'sevenths'], 8: ['eighth', 'eighths'], 9: ['ninth', 'ninths'] };
  function one(n) { return 'one ' + ORD[n][0]; }
  function pl(n) { return ORD[n][1]; }
  function cnt(k, n) { return k + ' ' + ORD[n][k === 1 ? 0 : 1]; }
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  var NAMES = ['Noura', 'Arjun', 'Sofia', 'Omar', 'Lina', 'Mateo', 'Aisha', 'Kenji', 'Priya', 'Yusuf', 'Amara', 'Ji-woo', 'Reem', 'Kai', 'Zara', 'Tomás', 'Leila', 'Daniel', 'Faisal', 'Mei'];
  function two(R) { var a = pick(NAMES, R), b; do { b = pick(NAMES, R); } while (b === a); return [a, b]; }

  /* ---------- things to share: the shape each one is drawn as ---------- */
  var TH = [
    { t: 'roti', s: 'circle' }, { t: 'pizza', s: 'circle' }, { t: 'round cake', s: 'circle' },
    { t: 'kabsa tray', s: 'rect' }, { t: "ma'amoul tray", s: 'rect' }, { t: 'garden bed', s: 'rect' }, { t: 'flag', s: 'rect' },
    { t: 'date cake', s: 'strip' }, { t: 'chocolate bar', s: 'strip' }, { t: 'ribbon', s: 'strip' },
    { t: 'sandwich', s: 'square' }, { t: 'paper square', s: 'square' }, { t: 'window', s: 'square' }
  ];
  function thingOf(shape, R) { return pick(TH.filter(function (x) { return x.s === shape; }), R).t; }
  function dens(lv) { return lv === 1 ? [2, 3, 4] : lv === 2 ? [2, 3, 4, 6] : [2, 3, 4, 6, 8]; }
  // the cuts that suit a shape and a number of parts ('diag' only from level 3)
  function cutsFor(shape, n, lv) {
    if (shape === 'circle' || shape === 'strip') return ['cols'];
    var c = ['cols'];
    if (n <= (shape === 'square' ? 4 : 4)) c.push('rows');
    if (n === 4 || n === 6 || n === 8) c.push('grid');
    if (shape === 'square' && (n === 2 || n === 4) && lv >= 3) c.push('diag');
    if (shape === 'square' && n > 4) c = [];
    return c;
  }
  // a thing, a number of equal parts and a cut for a level. o: { ns: [allowed n], shapes, plain: true (cols only), uneq: true (a cut that can be unequal) }
  function choose(lv, R, o) {
    o = o || {};
    for (var g = 0; g < 60; g++) {
      var th = pick(o.shapes ? TH.filter(function (x) { return o.shapes.indexOf(x.s) >= 0; }) : TH, R), n = pick(o.ns || dens(lv), R), cs = cutsFor(th.s, n, lv);
      if (!cs.length) continue;
      if (o.uneq) cs = cs.filter(function (c) { return c === 'cols' || c === 'rows'; });
      var cut = o.plain || lv === 1 ? 'cols' : pick(cs, R);
      if (cs.indexOf(cut) < 0) continue;
      return { thing: th.t, shape: th.s, n: n, cut: cut };
    }
    return { thing: 'roti', shape: 'circle', n: 4, cut: 'cols' };
  }
  // clearly unequal relative sizes (the biggest part at least 1.6 times the smallest)
  var U = [1.8, 1, 0.55, 1.3, 0.75, 1.15, 0.6, 1.45];
  function uneq(n, R) { var s = shuffle(U.slice(0, n), R); return n === 2 ? (R() < 0.5 ? [1.7, 1] : [1, 1.7]) : s; }

  /* ---------- geometry: the parts of a shape inside a box (shared by the pictures and the whiteboard) ---------- */
  function largestDiv(n) { for (var r = Math.floor(Math.sqrt(n)); r > 1; r--) if (n % r === 0) return r; return 1; }
  function geo(shape, n, o, X, Y, W, H) {
    o = o || {}; var P = [], w = o.sizes ? o.sizes.slice() : [], i, tot = 0, acc = 0;
    if (!o.sizes) for (i = 0; i < n; i++) w.push(1);
    w.forEach(function (x) { tot += x; });
    if (shape === 'circle') {
      var r = Math.min(W, H) / 2, cx = X + W / 2, cy = Y + H / 2;
      if (n === 1) return [{ d: 'M' + f1(cx - r) + ' ' + f1(cy) + ' A' + f1(r) + ' ' + f1(r) + ' 0 1 0 ' + f1(cx + r) + ' ' + f1(cy) + ' A' + f1(r) + ' ' + f1(r) + ' 0 1 0 ' + f1(cx - r) + ' ' + f1(cy) + ' Z', cx: cx, cy: cy, sz: r }];
      for (i = 0; i < n; i++) {
        var a0 = -Math.PI / 2 + acc / tot * 2 * Math.PI; acc += w[i];
        var a1 = -Math.PI / 2 + acc / tot * 2 * Math.PI, mid = (a0 + a1) / 2;
        P.push({ d: 'M' + f1(cx) + ' ' + f1(cy) + ' L' + f1(cx + r * Math.cos(a0)) + ' ' + f1(cy + r * Math.sin(a0)) + ' A' + f1(r) + ' ' + f1(r) + ' 0 ' + (a1 - a0 > Math.PI ? 1 : 0) + ' 1 ' + f1(cx + r * Math.cos(a1)) + ' ' + f1(cy + r * Math.sin(a1)) + ' Z',
          cx: cx + 0.6 * r * Math.cos(mid), cy: cy + 0.6 * r * Math.sin(mid), sz: Math.min((a1 - a0) * 0.6 * r, r * 0.7) });
      }
      return P;
    }
    function poly(pts) { var d = 'M' + pts.map(function (p) { return f1(p[0]) + ' ' + f1(p[1]); }).join(' L') + ' Z', sx = 0, sy = 0; pts.forEach(function (p) { sx += p[0]; sy += p[1]; }); return { d: d, cx: sx / pts.length, cy: sy / pts.length }; }
    function box(x, y, ww, hh) { var p = poly([[x, y], [x + ww, y], [x + ww, y + hh], [x, y + hh]]); p.sz = Math.min(ww, hh); P.push(p); }
    var cut = shape === 'strip' ? 'cols' : (o.cut || 'cols');
    if (o.sizes && (cut === 'grid' || cut === 'diag')) cut = 'cols';
    if (cut === 'diag' && n === 2) {
      [[[X, Y], [X + W, Y], [X + W, Y + H]], [[X, Y], [X + W, Y + H], [X, Y + H]]].forEach(function (t) { var p = poly(t); p.sz = Math.min(W, H) * 0.4; P.push(p); });
    } else if (cut === 'diag') {
      var mx = X + W / 2, my = Y + H / 2;
      [[[X, Y], [X + W, Y], [mx, my]], [[X + W, Y], [X + W, Y + H], [mx, my]], [[X + W, Y + H], [X, Y + H], [mx, my]], [[X, Y + H], [X, Y], [mx, my]]].forEach(function (t) { var p = poly(t); p.sz = Math.min(W, H) * 0.3; P.push(p); });
    } else if (cut === 'grid') {
      var rr = largestDiv(n), cc = n / rr;
      for (i = 0; i < n; i++) box(X + (i % cc) * W / cc, Y + Math.floor(i / cc) * H / rr, W / cc, H / rr);
    } else if (cut === 'rows') {
      for (i = 0; i < n; i++) { box(X, Y + acc / tot * H, W, w[i] / tot * H); acc += w[i]; }
    } else {
      for (i = 0; i < n; i++) { box(X + acc / tot * W, Y, w[i] / tot * W, H); acc += w[i]; }
    }
    return P;
  }
  // how many columns and rows of small pieces a cut needs (so two cuts of the same shape can be laid on one grid)
  function cutGrid(n, cut) { if (cut === 'rows') return [1, n]; if (cut === 'grid') { var rr = largestDiv(n); return [n / rr, rr]; } return [n, 1]; }

  /* ---------- pictures (strings; the browser shows them) ---------- */
  var INK = '#1F2A37', SHADE = '#6C9BC6', PAPER = '#fff';
  var BOX = { circle: [200, 200], rect: [214, 126], square: [150, 150], strip: [320, 72] };
  // one shape as an SVG string. o: { shape, n, sizes, cut, shaded: [indices] | 'all', nums: true, fine: [cols, rows], max: px, mh: max height (css) }
  function pic(o) {
    var B = BOX[o.shape], p = 5, P = geo(o.shape, o.n, o, p, p, B[0] - 2 * p, B[1] - 2 * p), sh = o.shaded === 'all' ? P.map(function (x, i) { return i; }) : (o.shaded || []);
    var out = '<svg viewBox="0 0 ' + B[0] + ' ' + B[1] + '" width="100%" style="display:block;margin:0 auto;max-width:' + (o.max || B[0]) + 'px;' + (o.mh ? 'max-height:' + o.mh + ';' : '') + '" aria-hidden="true">';
    P.forEach(function (q, i) { out += '<path d="' + q.d + '" fill="' + (sh.indexOf(i) >= 0 ? SHADE : PAPER) + '" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>'; });
    if (o.fine && o.shape !== 'circle') {
      var X = p, Y = p, W = B[0] - 2 * p, H = B[1] - 2 * p, k;
      for (k = 1; k < o.fine[0]; k++) out += '<line x1="' + f1(X + k * W / o.fine[0]) + '" x2="' + f1(X + k * W / o.fine[0]) + '" y1="' + Y + '" y2="' + (Y + H) + '" stroke="#B3261E" stroke-width="1.5" stroke-dasharray="4 3"/>';
      for (k = 1; k < o.fine[1]; k++) out += '<line y1="' + f1(Y + k * H / o.fine[1]) + '" y2="' + f1(Y + k * H / o.fine[1]) + '" x1="' + X + '" x2="' + (X + W) + '" stroke="#B3261E" stroke-width="1.5" stroke-dasharray="4 3"/>';
    }
    if (o.nums) P.forEach(function (q, i) { var fs = Math.round((q.sz >= 34 ? 20 : q.sz >= 22 ? 15 : 12) * (o.big || 1)); out += '<text x="' + f1(q.cx) + '" y="' + f1(q.cy + fs * 0.36) + '" text-anchor="middle" font-size="' + fs + '" font-weight="900" fill="' + INK + '" stroke="#fff" stroke-width="3" paint-order="stroke">' + (i + 1) + '</text>'; });
    return out + '</svg>';
  }
  function frame(inner, extra) { return '<div style="background:var(--paper,#FFF9EC);border:2px solid var(--line,#E2DED3);border-radius:16px;padding:8px;width:100%;box-sizing:border-box;text-align:center' + (extra || '') + '">' + inner + '</div>'; }
  // the question's main picture (sized so the screen fits a phone)
  function mainPic(o) { return frame(pic(Object.assign({ max: o.shape === 'circle' ? 210 : o.shape === 'strip' ? 340 : o.shape === 'square' ? 170 : 260, mh: '30vh' }, o))); }
  // two or three shapes side by side, each with a label under it
  function rowPics(list, small) {
    return frame('<div style="display:flex;gap:10px;justify-content:center;align-items:flex-end">' + list.map(function (it) {
      return '<div style="flex:1 1 0;min-width:0;max-width:' + (small ? 150 : 220) + 'px">' + pic(Object.assign({ mh: small ? '17vh' : '24vh' }, it.o)) + (it.l ? '<b style="display:block;font-size:' + (small ? 15 : 18) + 'px;margin-top:3px">' + it.l + '</b>' : '') + '</div>';
    }).join('') + '</div>');
  }
  function note(t) { return '<p style="margin:6px 0 0;font-size:17px;font-weight:800;color:var(--nav,#254761)">' + t + '</p>'; }
  // a picture choice inside a button (kept small so three fit on a phone)
  function chPic(o) { return '<span style="display:block;width:' + (o.shape === 'strip' ? 200 : o.shape === 'circle' ? 120 : 150) + 'px;max-width:' + (o.shape === 'strip' ? 36 : 28) + 'vw;padding:2px">' + pic(Object.assign({ mh: '15vh', big: 1.7 }, o)) + '</span>'; }
  // fraction strips of the same whole, one share shaded in each (G23Fig.fraction)
  function strips(list) { return window.G23Fig && G23Fig.fraction ? frame(G23Fig.fraction({ stack: list.map(function (d) { return { parts: d, shaded: 1 }; }), width: 360 })) : ''; }
  function people(name, k) { return '<div class="pv-shop"><div><span class="pv-ico">🙂</span><b>1</b>' + name + '</div><div><span class="pv-ico">' + new Array(Math.min(k, 4) + 1).join('🧒') + '</span><b>' + k + '</b>' + (k === 1 ? 'friend' : 'friends') + '</div></div>'; }
  function groupsH(k, each, icon) {
    var g = '<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center">';
    for (var i = 0; i < k; i++) g += '<div style="border:2px solid #1D4E80;border-radius:12px;padding:3px 6px;background:#fff;font-size:' + (each > 6 ? 15 : 19) + 'px;max-width:' + (each > 4 ? 120 : 90) + 'px;line-height:1.15">' + new Array(each + 1).join(icon) + '</div>';
    return frame(g + '</div>');
  }

  function node(html) { var d = document.createElement('div'); d.className = 'frs-fig'; d.style.cssText = 'display:grid;gap:6px;justify-items:center;width:100%'; d.innerHTML = html; return d; }
  function revealNode(plain, model, label) {
    var box = document.createElement('div'), b = document.createElement('button');
    box.className = 'frs-reveal'; box.style.cssText = 'display:grid;gap:8px;justify-items:center;width:100%';
    b.type = 'button'; b.className = 'g23-toolbtn'; b.textContent = label || '👀 Show me a picture';
    if (plain) box.appendChild(node(plain()));
    b.onclick = function () { box.innerHTML = ''; box.appendChild(node(model())); };
    box.appendChild(b); return box;
  }
  // level 1: the model shown; level 2: the plain picture (or none) and a button that swaps in the model; 3 and 4: plain or nothing
  function figModel(lv, plain, model, label) {
    if (lv === 1) return { model: 'shown', node: function () { return node(model()); } };
    if (lv === 2) return { model: 'reveal', reveal: true, node: function () { return revealNode(plain, model, label); } };
    return plain ? { model: null, node: function () { return node(plain()); } } : null;
  }
  function figPlain(html) { return { model: null, node: function () { return node(html()); } }; }
  function exFig(html) { return { node: function () { return node(html()); } }; }

  /* ---------- answers ---------- */
  // opts: [{ t (spoken/aria text), ok, tag, h (html for a picture choice) }]
  function choiceQ(q, opts, R, keep) {
    var o = keep ? opts : shuffle(opts, R);
    q.input = 'choice'; q.choices = o.map(function (x) { return x.t; }); q.ans = o.map(function (x) { return !!x.ok; }).indexOf(true); q.opts = o;
    if (o.some(function (x) { return x.h; })) q.choicesHtml = o.map(function (x) { return x.h || x.t; });
    q.check = function (i) { return i === q.ans; };
    q.detect = function (i) { return o[i] && !o[i].ok ? o[i].tag : null; };
    q.tools = []; return q;
  }
  function dialQ(q, det) { q.check = function (v) { return v === q.ans; }; q.detect = function (v) { return v === q.ans ? null : det(v) || 'slip'; }; q.places = ['t', 'o']; q.tools = []; return q; }
  function tipsQ(q, m) { q.tips = m; q.tip = function (tag) { return m[tag] || m.slip || ''; }; }

  /* ---------- whiteboard drawing (600 x 340) ---------- */
  function tx(x, y, txt, cls, anchor) { return { t: 'text', x: Math.round(x), y: Math.round(y), 'text-anchor': anchor || 'middle', cls: cls || 'lab', txt: String(txt) }; }
  function title(a, sub) { var ink = [tx(300, 50, a, 'lab')]; if (sub) ink.push(tx(300, 82, sub, 'small')); return ink; }
  function answerInk(txt, y) { y = y || 324; var w = Math.max(200, txt.length * 19 + 40); return [tx(300, y, txt, 'lab good'), { t: 'rect', x: Math.round(300 - w / 2), y: y - 34, width: Math.round(w), height: 46, rx: 12, cls: 'ring' }]; }
  // a shape as whiteboard ink: filled parts with a pen outline. o as for pic (shaded, sizes, cut)
  function shapeInk(shape, n, o, X, Y, W, H) {
    o = o || {}; var P = geo(shape, n, o, X, Y, W, H), sh = o.shaded === 'all' ? P.map(function (x, i) { return i; }) : (o.shaded || []), bb = [Math.round(X), Math.round(Y), Math.round(X + W), Math.round(Y + H)];
    return P.map(function (q, i) { return { t: 'path', d: q.d, cls: '', style: 'fill:' + (sh.indexOf(i) >= 0 ? SHADE : PAPER) + ';stroke:#22313F;stroke-width:3.5', bb: bb }; });
  }
  function numsInk(shape, n, o, X, Y, W, H, cls) { return geo(shape, n, o, X, Y, W, H).map(function (q, i) { return tx(q.cx, q.cy + 8, i + 1, cls || 'small'); }); }
  function fineInk(cols, rows, X, Y, W, H) {
    var out = [], k;
    for (k = 1; k < cols; k++) out.push({ t: 'line', x1: Math.round(X + k * W / cols), y1: Y, x2: Math.round(X + k * W / cols), y2: Y + H, cls: 'hop back', style: 'stroke-width:1.5;opacity:.55' });
    for (k = 1; k < rows; k++) out.push({ t: 'line', x1: X, y1: Math.round(Y + k * H / rows), x2: X + W, y2: Math.round(Y + k * H / rows), cls: 'hop back', style: 'stroke-width:1.5;opacity:.55' });
    return out;
  }
  // a box for a shape on the board, centred at (cx, cy), at most w x h, keeping the shape's own proportions
  function slot(shape, cx, cy, w, h) {
    var a = BOX[shape][0] / BOX[shape][1], W = Math.min(w, h * a), H = W / a;
    return { X: Math.round(cx - W / 2), Y: Math.round(cy - H / 2), W: Math.round(W), H: Math.round(H) };
  }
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
        if (sh.t === 'path' && sh.bb) { xs.push(sh.bb[0], sh.bb[2]); ys.push(sh.bb[1], sh.bb[3]); }
        else if (sh.t === 'path') { var nums = sh.d.match(/-?[\d.]+/g).map(Number); for (var i = 0; i + 1 < nums.length; i += 2) { xs.push(nums[i]); ys.push(nums[i + 1]); } }
        if (xs.some(function (v) { return !(v >= 0 && v <= 600); }) || ys.some(function (v) { return !(v >= 0 && v <= 340); })) bad = 'shape off the board in step ' + (si + 1) + ': ' + JSON.stringify(sh).slice(0, 120);
      });
    });
    return bad;
  }
  function levelAudit(q) {
    var m = q.fig ? q.fig.model : null;
    if (q.needsModel !== false) {
      if (q.lv === 1 && m !== 'shown') return 'level 1 should show the model';
      if (q.lv === 2 && !(m === 'reveal' && q.fig.reveal)) return 'level 2 should hide the model behind a button';
    }
    if (q.lv >= 3 && m) return 'level ' + q.lv + ' should have no model';
    if (q.lv === 4 && !q.gold) return 'gold should be a story or a harder form';
    if (!q.explain || !q.explain.fig || !q.explain.steps || !q.explain.steps.length) return 'no model after a miss';
    if (q.explain.steps.length > 3) return 'miss screen too long';
    var all = q.text + ' ' + (q.choices || []).join(' ') + ' ' + q.explain.steps.join(' ') + ' ' + Object.keys(q.tips || {}).map(function (k) { return q.tips[k]; }).join(' ');
    if (/—/.test(all)) return 'em dash';
    if (q.input === 'choice') for (var i = 0; i < q.choices.length; i++) if (i !== q.ans && !q.tip(q.detect(i))) return 'no tip';
    return '';
  }
  // a board example never on the student's own numbers: a different number of parts (and thing) from the question
  function otherN(q, list, R) { var l = list.filter(function (n) { return n !== q.n; }); return pick(l.length ? l : list, R); }

  /* ================= families ================= */
  var fam = {};

  // 1. equal parts or not? Is it cut into halves (thirds, fourths ...)?
  fam.fair = {
    make: function (lv, R) {
      var nm = pick(NAMES, R), gold = lv === 4, form = gold && R() < 0.55 ? 'pick' : 'yesno';
      var c = choose(lv, R, gold ? { ns: [3, 4, 6, 8] } : null), n = c.n, equal = R() < 0.4, q = { fam: 'fair', lv: lv, form: form, n: n, shape: c.shape, cut: c.cut, thing: c.thing, kind: 'fair-' + form };
      if (gold) q.gold = true;
      var fair = { shape: c.shape, n: n, cut: 'cols' };
      if (form === 'yesno') {
        if (!equal && c.cut !== 'cols' && c.cut !== 'rows') { c.cut = 'cols'; q.cut = 'cols'; }
        var Q = { shape: c.shape, n: n, cut: c.cut, sizes: equal ? null : uneq(n, R) };
        q.equal = equal; q.sizes = Q.sizes; q.key = 'fair' + c.shape + n + c.cut + (equal ? 'e' : Q.sizes.join(','));
        q.text = nm + ' cut the ' + c.thing + ' into ' + n + ' parts. Is it cut into ' + pl(n) + '?';
        if (gold) q.text = nm + ' cut a ' + c.thing + ' for ' + n + ' friends at AISR. Is it cut into ' + pl(n) + '?';
        choiceQ(q, [{ t: 'Yes: ' + n + ' equal parts', ok: equal, tag: 'unequal-halves' }, { t: 'No: the parts are not equal', ok: !equal, tag: c.cut === 'cols' || c.shape === 'circle' ? 'slip' : 'same-shape' }], R, true);
        q.fig = figModel(lv, function () { return mainPic(Q); }, function () { return rowPics([{ o: Q, l: c.thing === "ma'amoul tray" ? 'This tray' : 'This one' }, { o: fair, l: n + ' equal parts' }]); }, '👀 Show me equal parts');
        q.explain = { steps: equal ? ['Every part is the same size.', n + ' equal parts are ' + pl(n) + '.'] : ['Some parts are bigger than others.', n + ' parts, but not ' + n + ' equal parts. So not ' + pl(n) + '.'],
          fig: exFig(function () { return rowPics([{ o: Q, l: equal ? 'Equal' : 'Not equal' }, { o: fair, l: cap(pl(n)) }], true); }) };
      } else {
        var m = n === 8 ? 6 : n + (R() < 0.5 ? 1 : -1), right = { shape: c.shape, n: n, cut: c.cut }, bad = { shape: c.shape, n: n, cut: 'cols', sizes: uneq(n, R) }, wrongN = { shape: c.shape, n: m, cut: 'cols' };
        if (c.shape === 'square' && m > 4) wrongN.n = m = 3;
        q.key = 'fairpick' + c.shape + n + c.cut + m; q.m = m;
        q.text = 'Which ' + c.thing + ' is cut into ' + pl(n) + '?';
        choiceQ(q, [{ t: n + ' equal parts', ok: true, h: chPic(right) }, { t: n + ' not equal', tag: 'unequal-halves', h: chPic(bad) }, { t: m + ' equal parts', tag: 'slip', h: chPic(wrongN) }], R);
        q.fig = null;
        q.explain = { steps: ['Count the parts in each one, then check the sizes.', 'Only one has ' + n + ' equal parts: ' + pl(n) + '.'], fig: exFig(function () { return rowPics([{ o: Object.assign({ nums: true }, right), l: pl(n) }], true); }) };
      }
      q.say = sp(q.text);
      tipsQ(q, { 'unequal-halves': cap(pl(n)) + ' must be equal parts. Some of these parts are bigger than others, so it is not cut into ' + pl(n) + '.',
        'same-shape': 'The parts are cut a different way, but they are all the same size. Equal parts can be different shapes.',
        'slip': form === 'pick' ? 'Count the parts: that one has ' + q.m + '. ' + cap(pl(n)) + ' means ' + n + ' equal parts.' : 'Look again: every part is the same size, so these are ' + pl(n) + '.' });
      return q;
    },
    board: function (q, R) {
      var n = otherN(q, [3, 4], R), shape = q.shape === 'circle' ? 'rect' : 'circle', th = thingOf(shape, R), sizes = n === 3 ? [1.7, 1, 0.6] : [1.6, 0.6, 1.2, 0.8];
      var A = slot(shape, 160, 186, 230, 170), Bx = slot(shape, 440, 186, 230, 170);
      return { title: 'Equal parts?', steps: [
        { say: 'Sam cut this ' + th + ' into ' + n + ' parts and says it is cut into ' + pl(n) + '. Is Sam right?', ink: title('Is it cut into ' + pl(n) + '?').concat(shapeInk(shape, n, { sizes: sizes }, A.X, A.Y, A.W, A.H)) },
        { say: 'First count the parts: ' + n + '. Counting is not enough. Now check the sizes.', ink: numsInk(shape, n, { sizes: sizes }, A.X, A.Y, A.W, A.H) },
        { say: 'Part 1 is much bigger than part ' + (n === 3 ? 3 : 2) + '. The parts are not equal.', ink: [tx(160, 300, '✗ not equal', 'lab red')] },
        { say: cap(pl(n)) + ' are ' + n + ' equal parts. A fair cut looks like this.', ink: shapeInk(shape, n, {}, Bx.X, Bx.Y, Bx.W, Bx.H).concat([tx(440, 300, '✓ ' + n + ' equal parts', 'lab good')]) },
        { say: 'So Sam is not right. ' + n + ' parts are only ' + pl(n) + ' when they are equal.', ink: [tx(300, 334, 'Equal parts make ' + pl(n) + '.', 'small good')] }] };
    },
    audit: function (q) {
      if (q.form === 'yesno') { var eq = !q.sizes; if (eq !== q.equal) return 'sizes'; if (q.sizes && Math.max.apply(null, q.sizes) / Math.min.apply(null, q.sizes) < 1.5) return 'not clearly unequal'; if ((q.ans === 0) !== eq) return 'fair answer'; }
      else { if (q.choices[q.ans] !== q.n + ' equal parts' || q.m === q.n) return 'pick answer'; q.needsModel = false; }
      return levelAudit(q);
    }
  };

  // 2. which picture shows halves (thirds, fourths ...)? picture choices
  fam.pick = {
    make: function (lv, R) {
      var c = choose(lv, R, lv === 4 ? { ns: [3, 4, 6, 8] } : null), n = c.n, m = n === 2 ? 3 : n === 8 ? 6 : n + (R() < 0.5 ? 1 : -1);
      if (c.shape === 'square' && m > 4) m = 3;
      if (m === n) m = n + 1;
      var right = { shape: c.shape, n: n, cut: c.cut }, bad = { shape: c.shape, n: n, cut: 'cols', sizes: uneq(n, R) }, wrongN = { shape: c.shape, n: m, cut: c.shape === 'square' || c.shape === 'rect' ? pick(cutsFor(c.shape, m, Math.min(lv, 2)), R) : 'cols' };
      var num = lv === 1, h = function (o) { return chPic(Object.assign({ nums: num }, o)); };
      var q = { fam: 'pick', lv: lv, n: n, m: m, shape: c.shape, cut: c.cut, thing: c.thing, key: 'pick' + c.shape + n + c.cut + m, kind: 'pick' };
      q.text = 'Which picture shows the ' + c.thing + ' cut into ' + pl(n) + '?';
      if (lv === 4) { q.gold = true; q.kind = 'pick-story'; q.text = pick(['Chefs in a Riyadh kitchen cut a ' + c.thing + ' into ' + pl(n) + '.', 'A class at AISR cuts a ' + c.thing + ' into ' + pl(n) + '.', 'A baker in Naples cuts a ' + c.thing + ' into ' + pl(n) + '.'], R) + ' Which picture shows it?'; }
      q.say = sp(q.text);
      choiceQ(q, [{ t: n + ' equal parts', ok: true, h: h(right) }, { t: n + ' not equal', tag: 'unequal-halves', h: h(bad) }, { t: m + ' equal parts', tag: 'slip', h: h(wrongN) }], R);
      var card = function () { return frame('<b style="font-size:26px">' + cap(pl(n)) + '</b>' + note(n + ' parts, all the same size')); };
      q.fig = figModel(lv, null, card, '👀 What does ' + pl(n) + ' mean?');
      tipsQ(q, { 'unequal-halves': 'That one has ' + n + ' parts, but they are not the same size. ' + cap(pl(n)) + ' must be equal.', 'slip': 'Count the parts: that one has ' + m + '. ' + cap(pl(n)) + ' means ' + n + ' equal parts.' });
      q.explain = { steps: ['Count the parts in each picture. Then check they are the same size.', 'Only one has ' + n + ' equal parts: ' + pl(n) + '.'], fig: exFig(function () { return rowPics([{ o: Object.assign({ nums: true }, right), l: n + ' equal parts' }], true); }) };
      return q;
    },
    board: function (q, R) {
      var n = otherN(q, [3, 4], R), shape = q.shape === 'rect' ? 'circle' : 'rect', th = thingOf(shape, R), sz = n === 3 ? [1.7, 1, 0.6] : [1.6, 0.6, 1.2, 0.8];
      var S = [slot(shape, 105, 175, 170, 140), slot(shape, 300, 175, 170, 140), slot(shape, 495, 175, 170, 140)], cx = [105, 300, 495];
      return { title: 'Which one shows ' + pl(n) + '?', steps: [
        { say: 'Which ' + th + ' is cut into ' + pl(n) + '? ' + cap(pl(n)) + ' means ' + n + ' equal parts.', ink: title('Which shows ' + pl(n) + '?').concat(shapeInk(shape, n + 1, {}, S[0].X, S[0].Y, S[0].W, S[0].H), shapeInk(shape, n, { sizes: sz }, S[1].X, S[1].Y, S[1].W, S[1].H), shapeInk(shape, n, {}, S[2].X, S[2].Y, S[2].W, S[2].H)) },
        { say: 'Count the parts. The first one has ' + (n + 1) + ' parts, so it is not ' + pl(n) + '.', ink: numsInk(shape, n + 1, {}, S[0].X, S[0].Y, S[0].W, S[0].H).concat([tx(cx[0], 280, '✗ ' + (n + 1) + ' parts', 'small red')]) },
        { say: 'The middle one has ' + n + ' parts, but they are not the same size. Not ' + pl(n) + ' either.', ink: [tx(cx[1], 280, '✗ not equal', 'small red')] },
        { say: 'The last one has ' + n + ' equal parts. Those are ' + pl(n) + '.', ink: [tx(cx[2], 280, '✓ ' + n + ' equal', 'small good')].concat(answerInk('The last one: ' + pl(n))) }] };
    },
    audit: function (q) {
      if (q.choices[q.ans] !== q.n + ' equal parts' || q.m === q.n || !q.choicesHtml) return 'pick answer';
      q.needsModel = true; return levelAudit(q);
    }
  };

  // 3. how many shares, and what are they called? (count yourself too)
  fam.parts = {
    make: function (lv, R) {
      var forms = lv === 1 ? ['count', 'word'] : lv === 4 ? ['story', 'count'] : ['count', 'word'], form = pick(forms, R), nm = pick(NAMES, R);
      var q = { fam: 'parts', lv: lv, form: form, kind: 'parts-' + form };
      if (form === 'count') {
        var k = lv === 4 ? pick([5, 7, 3], R) : pick(dens(lv), R) - 1, th = pick(TH, R);
        if (k < 1) k = 1;
        q.k = k; q.n = k + 1; q.ans = k + 1; q.key = 'partsc' + k + th.t;
        q.text = nm + ' shares a ' + th.t + ' fairly with ' + k + (k === 1 ? ' friend' : ' friends') + '. How many equal shares are needed?';
        if (lv === 4) { q.gold = true; q.kind = 'parts-story'; q.text = nm + ' and ' + k + ' classmates at AISR share a ' + th.t + ' fairly. How many equal shares are needed?'; }
        dialQ(q, function () { return 'slip'; });
        var fair = { shape: th.s === 'square' && q.n > 4 ? 'rect' : th.s, n: q.n, cut: 'cols' };
        q.fig = figModel(Math.min(lv, 3), null, function () { return people(nm, k) + mainPic(Object.assign({ nums: true }, fair)); }, '👀 Show me the people');
        if (lv === 4) q.fig = null;
        tipsQ(q, { 'slip': 'Count ' + nm + ' too! ' + nm + ' and ' + k + ' more ' + (k === 1 ? 'person' : 'people') + ' make ' + q.n + ' people, so ' + q.n + ' equal shares.' });
        q.explain = { steps: [nm + ' gets a share too: 1 + ' + k + ' = ' + q.n + '.', q.n + ' people need ' + q.n + ' equal shares.'], fig: exFig(function () { return mainPic(Object.assign({ nums: true, mh: '17vh' }, fair)) + note(q.n + ' people, ' + q.n + ' equal shares'); }) };
      } else {
        var c = choose(lv, R, { ns: lv === 1 ? [2, 3, 4] : form === 'story' ? [3, 4, 6, 8] : [2, 3, 4, 6, 8] }), n = c.n, alt = n === 2 ? 3 : n - 1, alt2 = n === 8 ? 4 : n === 6 ? 3 : n === 2 ? 4 : n + 1, opts;
        if (alt2 === alt || alt2 === n) alt2 = n === 4 ? 2 : 8;
        q.n = n; q.shape = c.shape; q.cut = c.cut;
        if (form === 'story') {
          var kk = n - 1; q.gold = true; q.key = 'partss' + n + c.thing;
          q.text = nm + ' shares a ' + c.thing + ' fairly with ' + kk + ' friends. What is each share called?';
          opts = [{ t: one(n), ok: true }, { t: one(n - 1), tag: 'slip' }, { t: one(alt2), tag: 'slip' }];
          q.fig = null;
          tipsQ(q, { 'slip': 'Count ' + nm + ' too: ' + n + ' people, so ' + n + ' equal shares. Each share is ' + one(n) + '.' });
          q.explain = { steps: [nm + ' and ' + kk + (kk === 1 ? ' friend' : ' friends') + ': ' + n + ' people, ' + n + ' equal shares.', 'Each share is ' + one(n) + '.'], fig: exFig(function () { return mainPic({ shape: c.shape, n: n, cut: c.cut, shaded: [0], nums: true }); }) };
        } else {
          q.key = 'partsw' + n + c.thing + c.cut;
          q.text = 'The ' + c.thing + ' is cut into ' + n + ' equal parts. What are the parts called?';
          opts = [{ t: pl(n), ok: true }, { t: pl(alt), tag: 'slip' }, { t: pl(alt2), tag: 'slip' }];
          var Q = { shape: c.shape, n: n, cut: c.cut };
          q.fig = figModel(lv, null, function () { return mainPic(Object.assign({ nums: true }, Q)); }, '👀 Show me the ' + c.thing);
          tipsQ(q, { 'slip': 'The name tells how many equal parts: halves 2, thirds 3, fourths 4, sixths 6, eighths 8. Count the parts, not the cut lines.' });
          q.explain = { steps: ['Count the equal parts: ' + n + '.', n + ' equal parts are called ' + pl(n) + '.'], fig: exFig(function () { return mainPic(Object.assign({ nums: true }, Q)); }) };
        }
        choiceQ(q, opts, R);
      }
      q.say = sp(q.text);
      return q;
    },
    board: function (q, R) {
      var k = q.form === 'count' || q.form === 'story' ? (q.n === 4 ? 2 : 3) : 3, n = k + 1, nm = pick(NAMES, R), th = q.form === 'word' ? 'pizza' : 'roti', S = slot('circle', 450, 186, 200, 180), ink = [];
      for (var i = 0; i < n; i++) ink.push({ t: 'circle', cx: 70 + i * 52, cy: 170, r: 16, cls: i === 0 ? 'dotmark good' : 'one' });
      return { title: 'How many shares?', steps: [
        { say: nm + ' shares a ' + th + ' fairly with ' + k + ' friends. How many equal shares, and what are they called?', ink: title(nm + ' and ' + k + ' friends') },
        { say: 'Draw the people. Do not forget ' + nm + '! ' + nm + ' and ' + k + ' friends make ' + n + ' people.', ink: ink.concat([tx(70, 214, nm, 'small'), tx(70 + (n - 1) * 26 + 26, 132, n + ' people', 'small', 'middle')]) },
        { say: n + ' people need ' + n + ' equal shares. Cut the ' + th + ' into ' + n + ' equal parts.', ink: shapeInk('circle', n, { shaded: [0] }, S.X, S.Y, S.W, S.H) },
        { say: n + ' equal parts are ' + pl(n) + '. Each person gets ' + one(n) + '.', ink: answerInk(n + ' shares: ' + pl(n)) }] };
    },
    audit: function (q) {
      if (q.form === 'count') { if (q.ans !== q.k + 1) return 'count answer'; if (q.lv === 4) q.needsModel = false; }
      else if (q.form === 'word' && q.choices[q.ans] !== pl(q.n)) return 'word answer';
      else if (q.form === 'story') { if (q.choices[q.ans] !== one(q.n)) return 'story answer'; q.needsModel = false; }
      return levelAudit(q);
    }
  };

  // 4. name the shaded share: count all the equal parts, shaded and white
  fam.name = {
    make: function (lv, R) {
      var gold = lv === 4, form = gold && R() < 0.5 ? 'pick' : 'name';
      var c = choose(lv, R, { ns: lv === 1 ? [3, 4] : lv === 2 ? [3, 4, 6] : [3, 4, 6, 8] }), n = c.n, s = ri(0, n - 1, R);
      if (c.shape === 'square' && n > 4) { c.shape = 'rect'; c.thing = thingOf('rect', R); }
      var Q = { shape: c.shape, n: n, cut: c.cut, shaded: [s] }, alt = n === 3 ? 2 : n === 4 ? 2 : n === 6 ? 3 : 4, nm = pick(NAMES, R);
      var q = { fam: 'name', lv: lv, form: form, n: n, shape: c.shape, cut: c.cut, kind: 'name-' + form, key: 'name' + form + c.shape + n + c.cut + s };
      if (form === 'name') {
        q.text = 'The ' + c.thing + ' is cut into equal parts. What is the shaded share called?';
        if (gold) { q.gold = true; q.kind = 'name-story'; q.text = nm + ' cut a ' + c.thing + ' at AISR into equal parts and coloured one part blue. What is the blue part called?'; }
        choiceQ(q, [{ t: one(n), ok: true }, { t: one(n - 1), tag: 'shaded-unshaded' }, { t: one(alt === n - 1 ? n + 1 : alt), tag: 'slip' }], R);
        q.fig = figModel(lv, function () { return mainPic(Q); }, function () { return mainPic(Object.assign({ nums: true }, Q)) + note('Count every part: ' + n + ' equal parts.'); }, '👀 Count the parts');
      } else {
        var m = n + 1, a = { shape: c.shape, n: n, cut: c.cut, shaded: [0] }, b = { shape: c.shape === 'square' ? 'rect' : c.shape, n: m, cut: 'cols', shaded: [0] }, u = { shape: c.shape, n: n, cut: 'cols', sizes: uneq(n, R), shaded: [0] };
        if (c.shape === 'square') { a.shape = u.shape = 'rect'; }
        q.gold = true; q.key = 'namepick' + c.shape + n + c.cut;
        q.text = 'Which picture shows ' + one(n) + ' shaded?';
        choiceQ(q, [{ t: '1 of ' + n + ' equal', ok: true, h: chPic(a) }, { t: '1 of ' + m + ' equal', tag: 'shaded-unshaded', h: chPic(b) }, { t: '1 of ' + n + ' unequal', tag: 'unequal-halves', h: chPic(u) }], R);
        q.fig = null; Q = a;
      }
      q.say = sp(q.text);
      tipsQ(q, { 'shaded-unshaded': form === 'pick' ? 'That one has 1 shaded part and ' + n + ' white parts: ' + (n + 1) + ' parts in all, so it shows ' + one(n + 1) + '. Count every part.' : 'Count all the equal parts, shaded and white: ' + n + '. So the shaded share is ' + one(n) + ', not ' + one(n - 1) + '.',
        'slip': 'Count all the parts: ' + n + '. One of ' + n + ' equal parts is ' + one(n) + '.',
        'unequal-halves': 'The parts in that one are not equal, so its shaded part is not ' + one(n) + '.' });
      q.explain = { steps: ['Count every equal part, shaded and white: ' + n + '.', 'The shaded part is 1 of ' + n + ' equal parts: ' + one(n) + '.'], fig: exFig(function () { return mainPic(Object.assign({ nums: true, mh: '22vh' }, Q)); }) };
      return q;
    },
    board: function (q, R) {
      var n = otherN(q, [3, 4, 6], R), shape = q.shape === 'circle' ? 'rect' : 'circle', th = thingOf(shape, R), S = slot(shape, 190, 176, 280, 176);
      return { title: 'Name the shaded share', steps: [
        { say: 'The ' + th + ' is cut into equal parts. Rami says the shaded part is ' + one(n - 1) + ', because 1 is shaded and ' + (n - 1) + ' are white.', ink: title('Rami: ' + one(n - 1) + '?').concat(shapeInk(shape, n, { shaded: [0] }, S.X, S.Y, S.W, S.H)) },
        { say: 'Rami compared the shaded part with the white parts. We compare it with the whole ' + th + '.', ink: [tx(470, 150, '✗ 1 and ' + (n - 1), 'lab red')] },
        { say: 'Count every equal part, shaded and white: ' + n + '.', ink: numsInk(shape, n, { shaded: [0] }, S.X, S.Y, S.W, S.H).concat([tx(470, 210, n + ' equal parts', 'lab')]) },
        { say: 'The shaded part is 1 of ' + n + ' equal parts. It is ' + one(n) + '.', ink: answerInk(cap(one(n))) }] };
    },
    audit: function (q) {
      var want = q.form === 'pick' ? '1 of ' + q.n + ' equal' : one(q.n);
      if (q.choices[q.ans] !== want) return 'name answer';
      if (q.form === 'pick') q.needsModel = false;
      return levelAudit(q);
    }
  };

  // 5. the whole: n equal shares make one whole (4 fourths, 3 thirds ...)
  fam.whole = {
    make: function (lv, R) {
      var c = choose(lv, R, { ns: lv === 1 ? [2, 3, 4] : [2, 3, 4, 6, 8], plain: true }), n = c.n, nm = pick(NAMES, R), form = lv === 4 ? pick(['which', 'story'], R) : 'dial';
      if (c.shape === 'square' && n > 4) { c.shape = 'rect'; c.thing = thingOf('rect', R); }
      var Q = { shape: c.shape, n: n, cut: 'cols' }, q = { fam: 'whole', lv: lv, form: form, n: n, shape: c.shape, kind: 'whole-' + form, key: 'whole' + form + n + c.thing };
      var full = function () { return mainPic(Object.assign({ nums: true, shaded: 'all' }, Q)) + note('Count the shaded shares.'); };
      if (form === 'which') {
        q.gold = true; var m = n === 2 ? 4 : 2, opts = [{ t: cnt(n, n), ok: true }, { t: cnt(n - 1, n), tag: 'shaded-unshaded' }, { t: cnt(n, m), tag: 'slip' }];
        q.text = 'Which of these makes one whole ' + c.thing + '?';
        choiceQ(q, opts, R); q.fig = null;
        tipsQ(q, { 'shaded-unshaded': cnt(n - 1, n) + ' leave one ' + ORD[n][0] + ' out. The whole is all ' + n + ' ' + pl(n) + '.', 'slip': cnt(n, m) + ' is not one whole: ' + m + ' ' + pl(m) + ' make a whole. For ' + pl(n) + ', you need ' + n + '.' });
      } else {
        q.ans = n; q.text = 'The ' + c.thing + ' is cut into ' + n + ' equal shares. How many ' + pl(n) + ' make the whole ' + c.thing + '?';
        if (form === 'story') { q.gold = true; q.text = 'A class in Seoul cuts a ' + c.thing + ' into ' + pl(n) + '. Each child eats one share, and the whole ' + c.thing + ' is eaten. How many children ate?'; }
        dialQ(q, function (v) { return v === n - 1 ? 'shaded-unshaded' : 'slip'; });
        q.fig = form === 'story' ? null : figModel(lv, null, full, '👀 Show me the ' + c.thing);
        tipsQ(q, { 'shaded-unshaded': 'Count every share, all of them: ' + n + ' ' + pl(n) + ' make the whole. Leaving one out is not the whole.', 'slip': 'The whole is all the equal shares together. ' + cap(pl(n)) + ' means ' + n + ' equal shares, so ' + n + ' ' + pl(n) + ' make one whole.' });
      }
      q.say = sp(q.text);
      q.explain = { steps: ['Count all the equal shares: ' + n + '.', n + ' ' + pl(n) + ' make one whole.'], fig: exFig(full) };
      return q;
    },
    board: function (q, R) {
      var n = otherN(q, [3, 4], R), shape = q.shape === 'circle' ? 'strip' : 'circle', th = thingOf(shape, R), S = slot(shape, 300, 186, 460, 170), st = [];
      for (var i = 1; i <= n; i++) st.push({ say: i === 1 ? 'Shade the ' + pl(n) + ' one at a time. One ' + ORD[n][0] + '.' : i < n ? cnt(i, n) + '.' : cnt(n, n) + ': the whole ' + th + ' is shaded.', ink: shapeInk(shape, n, { shaded: [i - 1] }, S.X, S.Y, S.W, S.H).slice(i - 1, i).concat([tx(geo(shape, n, {}, S.X, S.Y, S.W, S.H)[i - 1].cx, geo(shape, n, {}, S.X, S.Y, S.W, S.H)[i - 1].cy + 8, i, 'small')]) });
      if (n === 4) st = [st[0], { say: '2 fourths, 3 fourths.', ink: st[1].ink.concat(st[2].ink) }, st[3]];
      return { title: 'Shares make a whole', steps: [{ say: 'This ' + th + ' is cut into ' + n + ' equal shares. How many ' + pl(n) + ' make the whole ' + th + '?', ink: title('How many ' + pl(n) + ' in a whole?').concat(shapeInk(shape, n, {}, S.X, S.Y, S.W, S.H)) }].concat(st, [{ say: n + ' ' + pl(n) + ' make one whole ' + th + '.', ink: answerInk(n + ' ' + pl(n) + ' = 1 whole') }]) };
    },
    audit: function (q) {
      if (q.form === 'which') { if (q.choices[q.ans] !== cnt(q.n, q.n)) return 'which answer'; q.needsModel = false; }
      else { if (q.ans !== q.n) return 'whole answer'; if (q.form === 'story') q.needsModel = false; }
      return levelAudit(q);
    }
  };

  // 6. more equal shares of the same whole means smaller shares
  var PAIRS = { 1: [[2, 4], [2, 3], [3, 4]], 2: [[2, 4], [2, 3], [3, 4], [3, 6], [2, 6], [4, 6]], 3: [[2, 4], [3, 6], [4, 8], [2, 8], [3, 4], [6, 8], [4, 6], [3, 8]] };
  fam.size = {
    make: function (lv, R) {
      var nm = two(R), form = lv === 4 ? pick(['story', 'three'], R) : lv === 3 && R() < 0.45 ? 'smaller' : 'bigger';
      var pr = shuffle(pick(PAIRS[Math.min(lv, 3)], R), R), a = pr[0], b = pr[1], big = Math.min(a, b), small = Math.max(a, b), th = pick(TH, R).t, q = { fam: 'size', lv: lv, form: form, a: a, b: b, kind: 'size-' + form };
      var model = function () { return strips([a, b]) + note('The same ' + th + '. One share shaded in each.'); };
      if (form === 'bigger' || form === 'smaller') {
        var bigQ = form === 'bigger';
        q.key = 'size' + form + a + b + th;
        q.text = 'The same ' + th + ' is cut into ' + pl(a) + ' or into ' + pl(b) + '. Which share is ' + (bigQ ? 'bigger' : 'smaller') + '?';
        choiceQ(q, [{ t: one(bigQ ? big : small), ok: true }, { t: one(bigQ ? small : big), tag: 'bigger-denom' }, { t: 'They are the same', tag: 'slip' }], R);
        q.fig = figModel(lv, null, model, '👀 Show me strips');
        q.right = bigQ ? one(big) : one(small);
        tipsQ(q, { 'bigger-denom': 'More shares of the same ' + th + ' means smaller shares. ' + cap(one(small)) + ' is smaller than ' + one(big) + ', even though ' + small + ' is more than ' + big + '.', 'slip': 'Cut into ' + small + ', each share is smaller than cut into ' + big + '. They are not the same.' });
      } else if (form === 'story') {
        q.gold = true; var ka = big - 1, kb = small - 1, swap = R() < 0.5, A = swap ? [nm[1], kb] : [nm[0], ka], B = swap ? [nm[0], ka] : [nm[1], kb];
        var winner = A[1] === ka ? A[0] : B[0], loser = winner === A[0] ? B[0] : A[0];
        if (ka < 1) { ka = 1; }
        q.key = 'sizes' + big + small + nm.join('');
        q.text = A[0] + ' shares a roti fairly with ' + A[1] + (A[1] === 1 ? ' friend' : ' friends') + '. ' + B[0] + ' shares the same size roti with ' + B[1] + (B[1] === 1 ? ' friend' : ' friends') + '. Who gets the bigger share?';
        q.big = big; q.small = small; q.winner = winner;
        choiceQ(q, [{ t: A[0], ok: winner === A[0], tag: 'bigger-denom' }, { t: B[0], ok: winner === B[0], tag: 'bigger-denom' }, { t: 'They get the same', tag: 'slip' }], R, true);
        q.fig = null; a = big; b = small; th = 'roti';
        tipsQ(q, { 'bigger-denom': loser + ' shares with more people, so the roti is cut into more shares, and each share is smaller.', 'slip': 'The rotis are the same size, but one is cut into ' + big + ' shares and one into ' + small + '. The shares are not the same.' });
      } else {
        q.gold = true; var tri = pick([[2, 4, 8], [3, 6, 2], [4, 8, 3], [2, 3, 6]], R), sm = Math.max.apply(null, tri), bg = Math.min.apply(null, tri), mid = tri.filter(function (x) { return x !== sm && x !== bg; })[0];
        a = bg; b = sm; q.key = 'size3' + tri.join('');
        q.text = 'The same ' + th + ' is cut three ways: into ' + pl(tri[0]) + ', ' + pl(tri[1]) + ' or ' + pl(tri[2]) + '. Which share is the smallest?';
        choiceQ(q, [{ t: one(sm), ok: true }, { t: one(bg), tag: 'bigger-denom' }, { t: one(mid), tag: 'slip' }], R);
        q.fig = null; q.tri = tri;
        model = function () { return strips(tri.slice().sort(function (x, y) { return x - y; })); };
        tipsQ(q, { 'bigger-denom': 'The more shares, the smaller each share. ' + cap(pl(sm)) + ' are the most shares, so ' + one(sm) + ' is the smallest.', 'slip': cap(one(mid)) + ' is in the middle. Cut into ' + sm + ', each share is even smaller.' });
      }
      q.say = sp(q.text);
      var fa = Math.min(a, b), fb = Math.max(a, b), m2 = model;
      if (q.form !== 'three') m2 = function () { return strips([fa, fb]); };
      q.explain = { steps: ['The same whole, cut into ' + fb + ' shares or ' + fa + ' shares.', 'More shares means smaller shares: ' + one(fa) + ' is bigger than ' + one(fb) + '.'], fig: exFig(m2) };
      return q;
    },
    board: function (q, R) {
      var pr = pick([[3, 6], [2, 4], [4, 8], [2, 3]].filter(function (p) { return !(p[0] === Math.min(q.a, q.b) && p[1] === Math.max(q.a, q.b)); }), R), a = pr[0], b = pr[1], nm = pick(NAMES, R);
      var X = 80, W = 440, H = 60;
      return { title: 'Which share is bigger?', steps: [
        { say: nm + ' says ' + one(b) + ' is bigger than ' + one(a) + ', because ' + b + ' is more than ' + a + '. Let’s check.', ink: title(nm + ': ' + one(b) + ' is bigger?') },
        { say: 'Draw the same cake twice. Cut one into ' + pl(a) + ' and shade one share.', ink: shapeInk('strip', a, { shaded: [0] }, X, 128, W, H).concat([tx(X, 120, cap(one(a)), 'small', 'start')]) },
        { say: 'Cut the other into ' + pl(b) + ' and shade one share.', ink: shapeInk('strip', b, { shaded: [0] }, X, 222, W, H).concat([tx(X, 214, cap(one(b)), 'small', 'start')]) },
        { say: 'Compare the shaded shares. ' + cap(one(a)) + ' is bigger. More shares of the same cake means smaller shares.', ink: [{ t: 'line', x1: Math.round(X + W / a), y1: 124, x2: Math.round(X + W / a), y2: 286, cls: 'hop back', style: 'stroke-dasharray:6 4' }, tx(556, 168, '✓', 'lab good'), tx(556, 262, '✗', 'lab red')] },
        { say: 'So ' + nm + ' is not right: ' + one(a) + ' is bigger than ' + one(b) + '.', ink: answerInk(cap(one(a)) + ' is bigger') }] };
    },
    audit: function (q) {
      var r = q.choices[q.ans];
      if (q.form === 'bigger' && r !== one(Math.min(q.a, q.b))) return 'bigger answer';
      if (q.form === 'smaller' && r !== one(Math.max(q.a, q.b))) return 'smaller answer';
      if (q.form === 'three' && r !== one(Math.max.apply(null, q.tri))) return 'three answer';
      if (q.form === 'story') { if (r !== q.winner || !new RegExp(q.winner + ' shares [^.]* with ' + (q.big - 1) + ' ').test(q.text)) return 'story answer'; }
      if (q.form === 'story' || q.form === 'three') q.needsModel = false;
      return levelAudit(q);
    }
  };

  // 7. equal shares of the same whole need not be the same shape (cut two ways; small pieces show they match)
  function shapePairs(lv) {
    var p = [['rect', 2, 'cols', 'rows'], ['square', 2, 'cols', 'rows'], ['rect', 4, 'cols', 'grid'], ['square', 4, 'cols', 'grid'], ['square', 4, 'rows', 'grid'], ['square', 4, 'cols', 'rows']];
    if (lv >= 2) p.push(['rect', 6, 'cols', 'grid'], ['rect', 4, 'rows', 'grid']);
    if (lv >= 3) p.push(['rect', 8, 'cols', 'grid'], ['square', 2, 'diag', 'cols'], ['square', 4, 'diag', 'grid'], ['square', 2, 'diag', 'rows']);
    return p;
  }
  fam.shape = {
    make: function (lv, R) {
      var forms = lv <= 2 ? ['bigger', 'yes'] : ['bigger', 'yes', 'yes'], form = pick(forms, R), nm = two(R);
      var P = pick(shapePairs(lv), R), sw = R() < 0.5, shape = P[0], n = P[1], cA = sw ? P[3] : P[2], cB = sw ? P[2] : P[3], th = thingOf(shape, R);
      var unequal = form === 'yes' && lv >= 2 && R() < 0.35, A = { shape: shape, n: n, cut: cA, shaded: [ri(0, n - 1, R)] }, B = { shape: shape, n: n, cut: cB, shaded: [ri(0, n - 1, R)] };
      if (unequal) { B = { shape: shape, n: n, cut: 'cols', sizes: uneq(n, R), shaded: [0] }; if (A.cut === 'cols') A.cut = n === 2 ? 'rows' : 'grid'; if (n === 2 && shape === 'rect') A.cut = 'rows'; }
      var q = { fam: 'shape', lv: lv, form: form, n: n, shape: shape, cA: A.cut, cB: B.cut, unequal: unequal, kind: 'shape-' + form, key: 'shape' + form + shape + n + A.cut + B.cut + (unequal ? 'u' : '') };
      if (lv === 4) { q.gold = true; q.kind = 'shape-story'; }
      var la = form === 'bigger' ? nm[0] : 'A', lb = form === 'bigger' ? nm[1] : 'B';
      var plain = function () { return rowPics([{ o: A, l: la }, { o: B, l: lb }]); };
      var fineOK = !unequal && A.cut !== 'diag' && B.cut !== 'diag', gA = cutGrid(n, A.cut), gB = cutGrid(n, B.cut), fc = lcm(gA[0], gB[0]), fr = lcm(gA[1], gB[1]), per = fc * fr / n;
      var model = function () { return rowPics([{ o: Object.assign({ fine: [fc, fr] }, A), l: la }, { o: Object.assign({ fine: [fc, fr] }, B), l: lb }]) + note('Each shaded part covers ' + per + ' small ' + (per === 1 ? 'piece' : 'pieces') + '.'); };
      if (form === 'bigger') {
        q.text = nm[0] + ' and ' + nm[1] + ' cut the same ' + th + ' into ' + n + ' equal parts. Whose shaded share is bigger?';
        if (lv === 4) q.text = nm[0] + ' and ' + nm[1] + ' each cut a ' + th + ' of the same size into ' + pl(n) + ' for a class party in Riyadh. Whose shaded share is bigger?';
        choiceQ(q, [{ t: 'The same: each is ' + one(n), ok: true }, { t: nm[0] + '’s', tag: 'same-shape' }, { t: nm[1] + '’s', tag: 'same-shape' }], R, true);
      } else {
        q.text = 'Two ' + th + (/ch$|sh$/.test(th) ? 'es' : 's') + ' of the same size. Is each shaded part ' + one(n) + '?';
        if (lv === 4) q.text = 'A teacher at AISR shows two ' + th + (/ch$|sh$/.test(th) ? 'es' : 's') + ' of the same size. Is each shaded part ' + one(n) + '?';
        choiceQ(q, [{ t: 'Yes: both are ' + one(n), ok: !unequal, tag: 'unequal-halves' }, { t: 'No: they are different shapes', tag: 'same-shape' }, { t: 'No: B has unequal parts', ok: unequal, tag: 'slip' }], R, true);
      }
      var numModel = function () { return rowPics([{ o: Object.assign({ nums: true }, A), l: la }, { o: Object.assign({ nums: true }, B), l: lb }]) + note('Check: are all the parts the same size?'); };
      if (unequal) q.fig = figModel(lv, plain, numModel, '👀 Show me how to check');
      else q.fig = fineOK ? figModel(lv, plain, model, '👀 Show me small pieces') : figPlain(plain);
      if (!fineOK && !unequal) q.needsModel = false;
      q.say = sp(q.text);
      tipsQ(q, { 'same-shape': unequal ? 'Shape does not matter, but size does. A is cut into ' + n + ' equal parts. B is not: its parts are different sizes.' : 'The parts look different, but each is 1 of ' + n + ' equal parts of the same ' + th + '. Equal shares can be different shapes.',
        'unequal-halves': 'Look at B: its parts are not the same size, so its shaded part is not ' + one(n) + '.',
        'slip': 'Check B again: all ' + n + ' parts are the same size. Both shaded parts are ' + one(n) + '.' });
      q.explain = { steps: unequal ? ['A has ' + n + ' equal parts, cut a different way: ' + one(n) + ' is shaded.', 'B has ' + n + ' parts that are not equal, so not ' + pl(n) + '.'] : ['Each ' + th + ' is cut into ' + n + ' equal parts.', 'Different shapes, the same size: each shaded part is ' + one(n) + '.'],
        fig: exFig(fineOK ? function () { return rowPics([{ o: Object.assign({ fine: [fc, fr] }, A), l: la }, { o: Object.assign({ fine: [fc, fr] }, B), l: lb }], true) + note(per + ' small ' + (per === 1 ? 'piece' : 'pieces') + ' each'); } : function () { return rowPics([{ o: A, l: la + (unequal ? ': equal' : '') }, { o: B, l: lb + (unequal ? ': not equal' : '') }], true); }) };
      return q;
    },
    board: function (q, R) {
      var n = q.n === 4 ? 2 : 4, nm = pick(NAMES, R), sh = 'rect', cA = n === 4 ? 'cols' : 'cols', cB = n === 4 ? 'grid' : 'rows', A = slot(sh, 160, 172, 240, 140), B = slot(sh, 440, 172, 240, 140), gA = cutGrid(n, cA), gB = cutGrid(n, cB), fc = lcm(gA[0], gB[0]), fr = lcm(gA[1], gB[1]), per = fc * fr / n;
      return { title: 'Same share, different shape', steps: [
        { say: 'Two trays of the same size, each cut into ' + n + ' equal parts. ' + nm + ' says the ' + (n === 4 ? 'square' : 'wide') + ' part is bigger.', ink: title('Which shaded part is bigger?').concat(shapeInk(sh, n, { cut: cA, shaded: [0] }, A.X, A.Y, A.W, A.H), shapeInk(sh, n, { cut: cB, shaded: [0] }, B.X, B.Y, B.W, B.H)) },
        { say: 'Cut both trays into the same small pieces.', ink: fineInk(fc, fr, A.X, A.Y, A.W, A.H).concat(fineInk(fc, fr, B.X, B.Y, B.W, B.H)) },
        { say: 'Count the small pieces in each shaded part: ' + per + ' and ' + per + '. The same amount of tray.', ink: [tx(160, 276, per + ' small pieces', 'small'), tx(440, 276, per + ' small pieces', 'small')] },
        { say: 'So ' + nm + ' is not right. Each shaded part is ' + one(n) + ', just a different shape.', ink: answerInk('Both are ' + one(n)) }] };
    },
    audit: function (q) {
      var r = q.choices[q.ans];
      if (q.form === 'bigger' && r !== 'The same: each is ' + one(q.n)) return 'bigger answer';
      if (q.form === 'yes' && r !== (q.unequal ? 'No: B has unequal parts' : 'Yes: both are ' + one(q.n))) return 'yes answer';
      if (q.unequal && q.lv < 2) return 'unequal pair below level 2';
      if (q.lv < 3 && (q.cA === 'diag' || q.cB === 'diag')) return 'diagonal below level 3';
      return levelAudit(q);
    }
  };

  // 8. spot the mistake: two children, two claims (or both right)
  fam.mistake = {
    make: function (lv, R) {
      var forms = lv === 1 ? ['unequal', 'name', 'size'] : ['unequal', 'name', 'size', 'shape'], form = pick(forms, R), nm = two(R), opts;
      var q = { fam: 'mistake', lv: lv, form: form, kind: 'mistake-' + form }, th, n, model, plain;
      if (lv === 4) q.gold = true;
      var who = function (okA, okB, tagA, tagB, tagBoth, both) { return [{ t: nm[0], ok: okA, tag: tagA }, { t: nm[1], ok: okB, tag: tagB }, { t: 'Both of them', ok: !!both, tag: tagBoth }]; };
      if (form === 'unequal') {
        var c = choose(lv, R, { ns: lv === 4 ? [3, 4, 6] : [2, 3, 4] }); n = c.n; th = c.thing;
        if (c.shape === 'square' && n > 4) { c.shape = 'rect'; th = thingOf('rect', R); }
        var E = { shape: c.shape, n: n, cut: c.cut }, Ub = { shape: c.shape, n: n, cut: 'cols', sizes: uneq(n, R) }, eqFirst = R() < 0.5, PA = eqFirst ? E : Ub, PB = eqFirst ? Ub : E;
        q.n = n; q.eqFirst = eqFirst; q.key = 'mistakeu' + c.shape + n + c.cut + (eqFirst ? 'a' : 'b');
        q.text = nm[0] + ' says ' + th + ' A is cut into ' + pl(n) + '. ' + nm[1] + ' says ' + th + ' B is cut into ' + pl(n) + '. Who is right?';
        opts = who(eqFirst, !eqFirst, 'unequal-halves', 'unequal-halves', 'unequal-halves');
        plain = function () { return rowPics([{ o: PA, l: 'A' }, { o: PB, l: 'B' }]); };
        model = function () { return rowPics([{ o: Object.assign({ nums: true }, PA), l: 'A' }, { o: Object.assign({ nums: true }, PB), l: 'B' }]) + note('Count the parts, then check their sizes.'); };
        q.right = eqFirst ? nm[0] : nm[1];
        tipsQ(q, { 'unequal-halves': (eqFirst ? 'B' : 'A') + ' has ' + n + ' parts, but they are not equal, so it is not cut into ' + pl(n) + '.' });
        q.explain = { steps: [(eqFirst ? 'A' : 'B') + ' has ' + n + ' equal parts: ' + pl(n) + '.', (eqFirst ? 'B' : 'A') + ' has ' + n + ' parts that are not equal. So only ' + q.right + ' is right.'], fig: exFig(function () { return rowPics([{ o: PA, l: eqFirst ? 'A: equal' : 'A: not equal' }, { o: PB, l: eqFirst ? 'B: not equal' : 'B: equal' }], true); }) };
      } else if (form === 'name') {
        var d = choose(lv, R, { ns: lv === 1 ? [3, 4] : lv === 4 ? [4, 6, 8] : [3, 4, 6] }); n = d.n; th = d.thing;
        if (d.shape === 'square' && n > 4) { d.shape = 'rect'; th = thingOf('rect', R); }
        var Q = { shape: d.shape, n: n, cut: d.cut, shaded: [ri(0, n - 1, R)] }, wrongFirst = R() < 0.5;
        q.n = n; q.key = 'mistaken' + d.shape + n + d.cut + Q.shaded[0] + (wrongFirst ? 'a' : 'b');
        q.text = 'The ' + th + ' is cut into equal parts. ' + nm[0] + ' says the shaded part is ' + (wrongFirst ? one(n - 1) : one(n)) + '. ' + nm[1] + ' says it is ' + (wrongFirst ? one(n) : one(n - 1)) + '. Who is right?';
        opts = who(!wrongFirst, wrongFirst, 'shaded-unshaded', 'shaded-unshaded', 'slip');
        plain = function () { return mainPic(Q); };
        model = function () { return mainPic(Object.assign({ nums: true }, Q)) + note('Count every part, shaded and white.'); };
        q.right = wrongFirst ? nm[1] : nm[0]; var wrong = wrongFirst ? nm[0] : nm[1];
        tipsQ(q, { 'shaded-unshaded': wrong + ' counted only the white parts: ' + (n - 1) + '. Count all the equal parts: ' + n + '. The shaded part is ' + one(n) + '.', 'slip': 'They cannot both be right. Count every part: ' + n + ', so the shaded part is ' + one(n) + '.' });
        q.explain = { steps: ['Count every equal part, shaded and white: ' + n + '.', 'The shaded part is ' + one(n) + ', so ' + q.right + ' is right.'], fig: exFig(function () { return mainPic(Object.assign({ nums: true, mh: '22vh' }, Q)); }) };
      } else if (form === 'size') {
        var pr = shuffle(pick(PAIRS[Math.min(lv, 3)], R), R), a = Math.min(pr[0], pr[1]), b = Math.max(pr[0], pr[1]), rightFirst = R() < 0.5;
        th = pick(TH, R).t; q.a = a; q.b = b; q.key = 'mistakes' + a + b + (rightFirst ? 'a' : 'b') + th;
        var sA = rightFirst ? one(a) + ' is bigger than ' + one(b) : one(b) + ' is bigger than ' + one(a), sB = rightFirst ? one(b) + ' is bigger than ' + one(a) : one(a) + ' is bigger than ' + one(b);
        q.text = 'The same ' + th + ' is cut into ' + pl(a) + ' or ' + pl(b) + '. ' + nm[0] + ' says ' + sA + '. ' + nm[1] + ' says ' + sB + '. Who is right?';
        opts = who(rightFirst, !rightFirst, 'bigger-denom', 'bigger-denom', 'slip');
        plain = null; model = function () { return strips([a, b]); };
        q.right = rightFirst ? nm[0] : nm[1];
        tipsQ(q, { 'bigger-denom': 'More shares of the same ' + th + ' means smaller shares. ' + cap(one(b)) + ' is smaller, even though ' + b + ' is more than ' + a + '.', 'slip': 'They cannot both be right. ' + cap(one(a)) + ' is bigger: fewer shares of the same whole.' });
        q.explain = { steps: ['The same whole: ' + b + ' shares are smaller than ' + a + ' shares.', cap(one(a)) + ' is bigger, so ' + q.right + ' is right.'], fig: exFig(function () { return strips([a, b]); }) };
      } else {
        var P = pick(shapePairs(lv), R); n = P[1]; th = thingOf(P[0], R);
        var A = { shape: P[0], n: n, cut: P[2], shaded: [0] }, B = { shape: P[0], n: n, cut: P[3], shaded: [0] };
        q.n = n; q.key = 'mistakeh' + P.join('');
        q.text = 'Two ' + th + (/ch$|sh$/.test(th) ? 'es' : 's') + ' of the same size. ' + nm[0] + ' says A shows ' + one(n) + ' shaded. ' + nm[1] + ' says B shows ' + one(n) + ' shaded. Who is right?';
        opts = who(false, false, 'same-shape', 'same-shape', null, true);
        var gA = cutGrid(n, A.cut), gB = cutGrid(n, B.cut), fc = lcm(gA[0], gB[0]), fr = lcm(gA[1], gB[1]), per = fc * fr / n, fine = A.cut !== 'diag' && B.cut !== 'diag';
        plain = function () { return rowPics([{ o: A, l: 'A' }, { o: B, l: 'B' }]); };
        model = fine ? function () { return rowPics([{ o: Object.assign({ fine: [fc, fr] }, A), l: 'A' }, { o: Object.assign({ fine: [fc, fr] }, B), l: 'B' }]) + note('Each shaded part covers ' + per + ' small pieces.'); } : null;
        q.right = 'Both of them';
        tipsQ(q, { 'same-shape': 'Both are right. A and B look different, but each shaded part is 1 of ' + n + ' equal parts: ' + one(n) + '.' });
        q.explain = { steps: ['A and B are each cut into ' + n + ' equal parts.', 'Different shapes, the same size: both show ' + one(n) + '. Both are right.'], fig: exFig(function () { return rowPics([{ o: A, l: 'A' }, { o: B, l: 'B' }], true); }) };
      }
      choiceQ(q, opts, R, true);
      if (!model) { q.fig = figPlain(plain); q.needsModel = false; }
      else if (lv === 4) q.fig = plain ? figPlain(plain) : null;
      else q.fig = figModel(lv, plain, model, '👀 Show me how to check');
      q.say = sp(q.text);
      return q;
    },
    board: function (q, R) {
      var n = q.n === 4 ? 3 : 4, nm = two(R), S = slot('rect', 300, 164, 300, 150);
      return { title: 'Who is right?', steps: [
        { say: nm[0] + ' says the shaded part is ' + one(n - 1) + '. ' + nm[1] + ' says it is ' + one(n) + '. Who is right?', ink: [tx(160, 54, nm[0] + ': ' + one(n - 1), 'lab'), tx(440, 54, nm[1] + ': ' + one(n), 'lab')].concat(shapeInk('rect', n, { shaded: [1] }, S.X, S.Y, S.W, S.H)) },
        { say: 'First check the parts are equal. They are all the same size.', ink: [tx(300, 270, '✓ equal parts', 'small good')] },
        { say: 'Count every part, shaded and white: ' + n + '. ' + nm[0] + ' counted only the white parts.', ink: numsInk('rect', n, { shaded: [1] }, S.X, S.Y, S.W, S.H) },
        { say: 'The shaded part is 1 of ' + n + ' equal parts: ' + one(n) + '. ' + nm[1] + ' is right.', ink: answerInk(nm[1] + ' is right: ' + one(n)) }] };
    },
    audit: function (q) {
      if (q.choices[q.ans] !== q.right) return 'right person';
      if (q.form === 'name' && q.text.indexOf(q.right + ' says the shaded part is ' + one(q.n) + '.') < 0 && q.text.indexOf(q.right + ' says it is ' + one(q.n) + '.') < 0) return 'name: wrong person marked right';
      if (q.form === 'size' && q.text.indexOf(q.right + ' says ' + one(q.a) + ' is bigger') < 0) return 'size: wrong person marked right';
      if (q.lv === 4) q.needsModel = false;
      return levelAudit(q);
    }
  };

  // 9. equal shares in new places: a half (third, fourth) of a number of slices, children in equal teams
  var HALF_STORY = [
    function (n, k) { return 'A baker in Naples cuts a round flatbread into ' + n + ' equal slices. How many slices are ' + one(k) + ' of the bread?'; },
    function (n, k) { return 'A garden in Seoul has ' + n + ' equal beds. Mint grows in ' + one(k) + ' of the garden. How many beds of mint are there?'; },
    function (n, k) { return 'A box of ' + n + " ma'amoul from a Riyadh bakery is shared into " + pl(k) + '. How many ma\'amoul are in ' + one(k) + '?'; }
  ];
  var TEAM_STORY = [
    function (T, k) { return T + ' children at a school in Nairobi make ' + k + ' equal teams. How many children are in each team?'; },
    function (T, k) { return 'At AISR Sports Day, ' + T + ' runners split into ' + k + ' equal teams. How many runners are in each team?'; },
    function (T, k) { return T + ' players in a Riyadh park split into ' + pl(k) + ' for a game. How many players are in each ' + ORD[k][0] + '?'; }
  ];
  fam.apply = {
    make: function (lv, R) {
      var form = lv === 1 ? pick(['half', 'team'], R) : pick(['half', 'part', 'team'], R), q = { fam: 'apply', lv: lv, form: form, kind: 'apply-' + form }, k, n, each;
      if (form === 'team') {
        k = lv === 1 ? pick([2, 3, 4], R) : pick([2, 3, 4, 5, 6], R); each = lv === 1 ? ri(2, 5, R) : lv === 2 ? ri(2, 6, R) : ri(3, 8, R); n = k * each;
        if (lv === 4 && TEAM_STORY.length) { var st = pick(TEAM_STORY, R); if (st === TEAM_STORY[2] && k > 4) k = 4, n = k * each; q.text = st(n, k); q.gold = true; q.kind = 'apply-story'; }
        else { var who = pick([['children', 'teams', 'team'], ['players', 'teams', 'team'], ['pupils', 'groups', 'group']], R); q.text = n + ' ' + who[0] + ' make ' + k + ' equal ' + who[1] + '. How many ' + who[0] + ' are in each ' + who[2] + '?'; q.key = 'applyt' + who[0]; }
        q.key = (q.key || 'applyt') + n + '/' + k;
      } else {
        k = form === 'half' ? 2 : pick(lv === 2 ? [3, 4] : [3, 4, 6], R); each = lv === 1 ? ri(2, 6, R) : lv === 2 ? ri(2, 5, R) : ri(2, 6, R); n = k * each;
        if (k === 6 && n > 24) { each = 3; n = 18; }
        if (lv === 4) { q.text = pick(HALF_STORY, R)(n, k); q.gold = true; q.kind = 'apply-story'; }
        else { var food = pick(['pizza', 'roti', 'round cake'], R); q.text = 'A ' + food + ' is cut into ' + n + ' equal slices. How many slices make ' + one(k) + ' of the ' + food + '?'; q.key = 'applyp' + food; }
        q.key = (q.key || 'applyp') + n + '/' + k;
      }
      q.k = k; q.n = n; q.each = each; q.ans = each; q.say = sp(q.text);
      dialQ(q, function () { return 'slip'; });
      var model = form === 'team' ? function () { return groupsH(k, each, '🧒') + note(k + ' equal teams of ' + each); } : function () { return (n <= 12 ? mainPic({ shape: 'circle', n: n, shaded: (function () { var s = []; for (var i = 0; i < each; i++) s.push(i); return s; })(), max: 190, mh: '26vh' }) : groupsH(k, each, '🟦')) + note('The ' + n + ' in ' + k + ' equal groups.'); };
      q.fig = lv === 4 ? null : figModel(lv, null, model, form === 'team' ? '👀 Show me the teams' : '👀 Show me the slices');
      tipsQ(q, { 'slip': form === 'team' ? 'Share the ' + n + ' children into ' + k + ' equal teams, one at a time, then count one team. Check: ' + k + ' teams of ' + each + ' make ' + n + '.' : cap(one(k)) + ' is 1 of ' + k + ' equal parts. Split the ' + n + ' into ' + k + ' equal groups and count one group. Check: ' + k + ' groups of ' + each + ' make ' + n + '.' });
      q.explain = { steps: form === 'team' ? ['Deal the ' + n + ' children into ' + k + ' equal teams.', 'Each team has ' + each + ': ' + k + ' × ' + each + ' = ' + n + '.'] : [cap(one(k)) + ' means 1 of ' + k + ' equal parts.', n + ' in ' + k + ' equal groups: ' + each + ' in each, because ' + k + ' × ' + each + ' = ' + n + '.'], fig: exFig(model) };
      return q;
    },
    board: function (q, R) {
      if (q.form === 'team') {
        var k = q.k === 3 ? 2 : 3, e = q.each === 4 ? 3 : 4, T = k * e, ink = [], ink2 = [], w = 150, gap = 30, x0 = 300 - (k * w + (k - 1) * gap) / 2;
        for (var i = 0; i < k; i++) { var bx = Math.round(x0 + i * (w + gap)); ink.push({ t: 'rect', x: bx, y: 120, width: w, height: 110, rx: 20, cls: 'ring' }); for (var j = 0; j < e; j++) ink2.push({ t: 'circle', cx: bx + 30 + (j % 3) * 45, cy: 150 + Math.floor(j / 3) * 46, r: 12, cls: j === e - 1 ? 'one new' : 'one' }); }
        return { title: 'Equal teams', steps: [
          { say: T + ' children make ' + k + ' equal teams. How many in each team?', ink: title(T + ' children, ' + k + ' equal teams') },
          { say: 'Draw ' + k + ' teams. Every team must have the same number.', ink: ink },
          { say: 'Deal the children one at a time to each team, again and again, until all ' + T + ' are used.', ink: ink2 },
          { say: 'Count one team: ' + e + '. ' + k + ' teams of ' + e + ' make ' + T + '.', ink: answerInk(e + ' in each team') }] };
      }
      var kk = q.k === 2 ? 4 : 2, ee = q.each === 3 ? 2 : 3, N = kk * ee, S = slot('strip', 300, 180, 520, 90), sh = []; for (var s = 0; s < ee; s++) sh.push(s);
      var G = geo('strip', N, {}, S.X, S.Y, S.W, S.H), marks = [];
      for (var g = 1; g < kk; g++) { var x = Math.round(S.X + g * S.W / kk); marks.push({ t: 'line', x1: x, y1: S.Y - 22, x2: x, y2: S.Y + S.H + 22, cls: 'cross' }); }
      return { title: cap(one(kk)) + ' of the slices', steps: [
        { say: 'A date cake is cut into ' + N + ' equal slices. How many slices make ' + one(kk) + ' of the cake?', ink: title(cap(one(kk)) + ' of ' + N + ' slices').concat(shapeInk('strip', N, {}, S.X, S.Y, S.W, S.H)) },
        { say: cap(one(kk)) + ' means 1 of ' + kk + ' equal parts. Split the ' + N + ' slices into ' + kk + ' equal groups.', ink: marks },
        { say: 'Shade one group and count its slices.', ink: shapeInk('strip', N, { shaded: sh }, S.X, S.Y, S.W, S.H).slice(0, ee).concat(G.slice(0, ee).map(function (p, i) { return tx(p.cx, p.cy + 8, i + 1, 'small'); })) },
        { say: ee + ' slices in each group. ' + cap(one(kk)) + ' of ' + N + ' slices is ' + ee + '.', ink: answerInk(cap(one(kk)) + ' of ' + N + ' = ' + ee) }] };
    },
    audit: function (q) {
      if (q.ans * q.k !== q.n || q.ans < 2) return 'apply answer';
      if (q.lv === 4) q.needsModel = false;
      return levelAudit(q);
    }
  };

  // a skill from one family: make at the score's level, never one of the recent questions
  function skill(name, id) {
    var f = fam[name];
    return { id: id, make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var q = f.make(lv, R); q.level = lv; return q; }, R, recent || []); }, board: f.board, audit: f.audit, boardAudit: boardAudit };
  }

  window.G23FrShares = { ri: ri, pick: pick, shuffle: shuffle, lev: lev, fresh: fresh, sp: sp, fam: fam, skill: skill, boardAudit: boardAudit, pic: pic, geo: geo };
})();
