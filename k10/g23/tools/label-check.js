/* Label layout check for Practice to 100 figures (Playwright + Chromium).
   node g23/tools/serve.js 8886 node g23/tools/label-check.js <module|mod1,mod2|all> [sid|auto] [out-dir] [options]
     sid    a student id, or "auto" (the default): the demo student of each skill's grade (d01, e01, g401 ... g1001)
     out-dir  where screenshots of flagged screens go (default: $TMPDIR/g23-labels). Never inside the repo.
   options:
     --wb-only        check only the whiteboards
     --skip=a,b       modules to leave out (with "all")
     --max=N          exit non-zero when there are more than N findings (default 0)
     --rules=ABCE     report only these rules (default ABCDE; D is mostly figures squeezed small on phone miss screens)
     --par=N          pages checked at once (default 3)
     --scores=0,50,92 --sizes=1366x768,390x844 --skill=<id>   narrow a run
     --no-shots       no screenshots
     --min=12         rule D at every size with this floor in px (VISUALS.md asks for 12); default: under 9.5 px at phone width only
   For every practice skill, score and size it opens a question and inspects the card's figures on: the question screen,
   after tapping the level-2 reveal (buttons inside the figure), each whiteboard step, and the screen after a wrong answer.
   Rules (one line per finding: module skill score size screen rule "text"):
     A overlap   two text labels overlap by more than 2 px (boxes trimmed to the glyph body)
     B stroke    a label sits on a line, polygon or path stroke (sampled along the outline; skips text with a halo or
                 paint-order stroke, light grid lines, and strokes hidden behind a filled backing)
     C outside   text or a shape lies outside its SVG viewBox, or text lies outside the card or the window
     D small     text under 10 px rendered size (checked at 390 wide only; under 9.5 counts, so a 16 px whiteboard
                 label drawn at 9.8 px passes)
     E floating  a label's centre is more than 25% of the figure's diagonal from every shape in the figure (on a
                 whiteboard only short labels inside the drawing's own area: notes written beside it are fine)
   Not flagged on purpose: a label covered by a later opaque shape or a later label's thick halo (an answer written over
   "?"), the two numbers of one stacked fraction, a strike-through or cross-out drawn over text, clock hands passing
   numerals, a sign written into an empty box (☐), curves clipped at the edge of a graph.
   HTML figure text (in the figure area and the whiteboard) is checked for A, C and D.
   Repeats of one problem (other scores, later whiteboard steps, other random numbers) fold into one line with xN. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const argv = process.argv.slice(2), opt = {}, pos = [];
argv.forEach(a => { const m = /^--([\w-]+)(?:=(.*))?$/.exec(a); if (m) opt[m[1]] = m[2] == null ? true : m[2]; else pos.push(a); });
const target = pos[0] || 'all', sidArg = pos[1] || 'auto', out = pos[2] || path.join(process.env.TMPDIR || '/tmp', 'g23-labels');
const U = process.env.G23_URL || 'http://localhost:8766/';
const scores = (opt.scores || '0,50,92').split(',').map(Number), sizes = (opt.sizes || '1366x768,390x844').split(',').map(s => s.split('x').map(Number));
const MAX = opt.max != null ? +opt.max : 0, PAR = +(opt.par || 3), WB_ONLY = !!opt['wb-only'], SHOTS = !opt['no-shots'];
const SKIP = (opt.skip || '').split(',').filter(Boolean), RULES = opt.rules || 'ABCDE', DMIN = opt.min ? +opt.min : 0;
const SID = { 2: 'd01', 3: 'e01', 4: 'g401', 5: 'g501', 6: 'g601', 7: 'g701', 8: 'g801', 9: 'g901', 10: 'g1001' };
if (SHOTS) fs.mkdirSync(out, { recursive: true });

/* ---- runs in the page: inspect every figure on the card ---- */
function inspect(o) {
  const card = document.querySelector('.pr-card'); if (!card) return [];
  const VW = innerWidth, VH = innerHeight, cr = card.getBoundingClientRect();
  const vis = { l: Math.max(0, cr.left), t: Math.max(0, cr.top), r: Math.min(VW, cr.right), b: Math.min(VH, cr.bottom) };
  const finds = [];
  const add = (rule, txt, box, extra) => finds.push({ rule, text: (txt || '').replace(/\s+/g, ' ').trim().slice(0, 40), box: box && { l: box.l, t: box.t, r: box.r, b: box.b }, extra: extra || '' });
  const R = r => ({ l: r.left, t: r.top, r: r.right, b: r.bottom });
  const shown = e => { for (let n = e; n && n.nodeType === 1; n = n.parentNode) { const s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) return false; if (n === card) break; } return true; };
  const alpha = e => { let a = 1; for (let n = e; n && n.nodeType === 1 && n !== card; n = n.parentNode) a *= +getComputedStyle(n).opacity; return a; };
  const inDefs = e => !!e.closest('defs,marker,clipPath,mask,pattern,symbol');
  const lum = c => { const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(c || ''); if (!m) return null; return { l: (0.2126 * m[1] + 0.7152 * m[2] + 0.0722 * m[3]) / 255, a: m[4] == null ? 1 : +m[4] }; };
  const scaleOf = e => { const m = e.getScreenCTM(); return m ? Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) : 1; };
  const trim = (b, ft, fb, fx) => { const h = b.b - b.t; return { l: b.l + fx, r: b.r - fx, t: b.t + h * ft, b: b.b - h * fb }; };
  const ov = (a, b) => Math.min(Math.min(a.r, b.r) - Math.max(a.l, b.l), Math.min(a.b, b.b) - Math.max(a.t, b.t));
  const svgs = Array.from(card.querySelectorAll('svg')).filter(s => !s.parentNode.closest || !s.parentNode.closest('svg')).filter(s => { const r = s.getBoundingClientRect(); return r.width >= 40 && r.height >= 30 && shown(s); });
  // text labels
  const texts = [];
  svgs.forEach((svg, si) => {
    Array.from(svg.querySelectorAll('text')).forEach(t => {
      if (inDefs(t) || !t.textContent.trim() || !shown(t) || alpha(t) < 0.1) return;
      const r = t.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return;
      const cs = getComputedStyle(t), sw = parseFloat(cs.strokeWidth) || 0, st = lum(cs.stroke);
      const halo = cs.stroke !== 'none' && st && st.a > 0 && sw > 0.9 && (/stroke/.test(cs.paintOrder.split(' ')[0]) || st.l > 0.9);
      texts.push({ el: t, svg, si, txt: t.textContent, box: R(r), fs: parseFloat(cs.fontSize) * scaleOf(t), halo, sw: sw * scaleOf(t), html: false });
    });
  });
  // halo copies: a stroked copy of the same text at the same place counts as a halo for the copy on top
  texts.forEach(a => { if (a.halo) texts.forEach(b => { if (b !== a && b.txt === a.txt && Math.abs(b.box.l - a.box.l) < 2 && Math.abs(b.box.t - a.box.t) < 2) b.halo = b.haloCopy = true; }); });
  // screen-reader-only text (1 px box, clipped) is not on screen
  const hiddenText = e => { for (let n = e; n && n !== card; n = n.parentElement) { const cs = getComputedStyle(n), r = n.getBoundingClientRect(); if ((cs.clip && cs.clip !== 'auto') || (cs.overflow === 'hidden' && (r.width <= 2 || r.height <= 2))) return true; } return false; };
  const figAreas = Array.from(card.querySelectorAll('.pr-left, .wb-board')).filter(shown);
  figAreas.forEach(area => {
    const w = document.createTreeWalker(area, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (!n.nodeValue.trim()) continue; const p = n.parentElement; if (!p || p.closest('svg') || p.closest('button') || !shown(p) || alpha(p) < 0.1 || hiddenText(p)) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      Array.from(rg.getClientRects()).forEach(r => { if (r.width >= 1 && r.height >= 1) texts.push({ el: p, txt: n.nodeValue, box: R(r), fs: parseFloat(getComputedStyle(p).fontSize), html: true }); });
    }
  });
  // shapes per svg, sampled along the outline in screen space
  const GEO = 'line,polyline,polygon,path,rect,circle,ellipse';
  const shapeInfo = new Map();
  svgs.forEach(svg => {
    const svr = svg.getBoundingClientRect(), area = svr.width * svr.height, list = [];
    Array.from(svg.querySelectorAll(GEO)).forEach(g => {
      if (inDefs(g) || !shown(g) || !g.getTotalLength) return; const a = alpha(g); if (a < 0.1) return;
      const cs = getComputedStyle(g), m = g.getScreenCTM(); if (!m) return;
      const sc = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)), sw = (parseFloat(cs.strokeWidth) || 0) * sc, st = lum(cs.stroke), fl = lum(cs.fill);
      const so = cs.stroke !== 'none' && st ? st.a * (+cs.strokeOpacity) * a : 0, fo = cs.fill !== 'none' && fl ? fl.a * (+cs.fillOpacity) * a : 0;
      if (so < 0.1 && fo < 0.1) return;
      const r = g.getBoundingClientRect();
      const bg = fo >= 0.1 && /rect|path|polygon/.test(g.tagName) && r.width * r.height > area * 0.8;
      let len = 0; try { len = g.getTotalLength(); } catch (e) { }
      const pts = []; if (len > 0) { const step = Math.max(1.2 / sc, len / 4000); for (let l = 0; l <= len; l += step) { const p = g.getPointAtLength(l); pts.push([m.a * p.x + m.c * p.y + m.e, m.b * p.x + m.d * p.y + m.f]); } }
      list.push({ g, pts, sw, so, light: !st || st.l > 0.85 && sw <= 2.2 || st.l > 0.94, fo, bg, box: R(r) });
    });
    shapeInfo.set(svg, list);
  });
  const inFill = (g, x, y) => { try { const m = g.getScreenCTM().inverse(), p = new DOMPoint(m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f); return g.isPointInFill(p); } catch (e) { return false; } };
  // a label painted over by an opaque shape (an eraser patch on a whiteboard, a reveal cover) is not seen: leave it out
  // (also a label covered by a later label's thick halo: the answer written over a "?")
  const covered = T => texts.some(H => H !== T && !H.html && H.halo && !H.haloCopy && H.sw >= 6 && (T.el.compareDocumentPosition(H.el) & 4) && H.box.l - H.sw / 2 <= T.box.l + 2 && H.box.r + H.sw / 2 >= T.box.r - 2 && H.box.t <= (T.box.t + T.box.b) / 2 && H.box.b >= (T.box.t + T.box.b) / 2);
  for (let i = texts.length - 1; i >= 0; i--) {
    const T = texts[i]; if (T.html) continue; if (covered(T)) { texts.splice(i, 1); continue; } const x = (T.box.l + T.box.r) / 2, y = (T.box.t + T.box.b) / 2;
    if ((shapeInfo.get(T.svg) || []).some(f => f.fo >= 0.85 && (T.el.compareDocumentPosition(f.g) & 4) && f.box.l <= T.box.l + 3 && f.box.r >= T.box.r - 3 && f.box.t <= y && f.box.b >= y && inFill(f.g, x, y))) texts.splice(i, 1);
  }
  // A: overlapping labels (skip a halo copy against its own text, and HTML runs of the same element)
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
    const a = texts[i], b = texts[j]; if (a.el === b.el) continue;
    if (a.txt === b.txt && Math.abs(a.box.l - b.box.l) < 2 && Math.abs(a.box.t - b.box.t) < 2) continue;
    if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
    if ((/☐/.test(a.txt) && b.txt.trim().length <= 2) || (/☐/.test(b.txt) && a.txt.trim().length <= 2)) continue; // a sign written into an empty box
    if (!a.html && a.el.parentNode === b.el.parentNode && a.el.parentNode.classList && a.el.parentNode.classList.contains('wb-frac')) continue; // the parts of one stacked fraction
    const d = ov(trim(a.box, 0.2, 0.15, 1), trim(b.box, 0.2, 0.15, 1));
    if (d > 2) add('A overlap', a.txt + ' | ' + b.txt, { l: Math.min(a.box.l, b.box.l), t: Math.min(a.box.t, b.box.t), r: Math.max(a.box.r, b.box.r), b: Math.max(a.box.b, b.box.b) }, Math.round(d) + 'px');
  }
  // B: label on a stroke
  texts.forEach(T => {
    if (T.html || T.halo) return; const box = trim(T.box, 0.27, 0.2, 1.5), list = shapeInfo.get(T.svg) || [];
    for (const s of list) {
      if (s.so < 0.3 || s.sw < 0.8 || s.light) continue;
      // a clock hand: a line through the centre of a dial (a circle round the text) may pass over the numerals
      if (s.g.tagName === 'line' && list.some(c => /circle/.test(c.g.tagName) && (c.box.r - c.box.l) > 60 && T.box.l > c.box.l && T.box.r < c.box.r && T.box.t > c.box.t && T.box.b < c.box.b && s.pts.some(([x, y]) => Math.hypot(x - (c.box.l + c.box.r) / 2, y - (c.box.t + c.box.b) / 2) < 6))) continue; // the hand passes through the dial's centre
      // a strike-through: a line painted after the text, about as wide as the text, through its middle
      const tw = T.box.r - T.box.l, th = T.box.b - T.box.t;
      if ((T.el.compareDocumentPosition(s.g) & 4) && /^(line|path)$/.test(s.g.tagName) && (s.box.b - s.box.t) < th * 1.5 && s.box.l <= T.box.l + tw * 0.2 && s.box.r >= T.box.r - tw * 0.2 && (s.box.r - s.box.l) <= tw * 2.5 + 20 && s.box.t <= T.box.b - th * 0.2 && s.box.b >= T.box.t + th * 0.2) continue;
      // a cross-out drawn over a counter or token (a stroke painted after text that sits inside a small filled shape)
      if ((T.el.compareDocumentPosition(s.g) & 4) && list.some(f => f.fo >= 0.3 && !f.bg && /circle|ellipse|rect/.test(f.g.tagName) && (f.box.r - f.box.l) < 90 && (T.box.l + T.box.r) / 2 > f.box.l && (T.box.l + T.box.r) / 2 < f.box.r && (T.box.t + T.box.b) / 2 > f.box.t && (T.box.t + T.box.b) / 2 < f.box.b)) continue;
      if (s.box.r < box.l || s.box.l > box.r || s.box.b < box.t || s.box.t > box.b) continue;
      let hits = 0;
      for (const [x, y] of s.pts) {
        if (x < box.l || x > box.r || y < box.t || y > box.b) continue;
        // a filled backing painted after the stroke and before the text hides it
        const hidden = list.some(f => f !== s && f.fo >= 0.85 && (s.g.compareDocumentPosition(f.g) & 4) && (f.g.compareDocumentPosition(T.el) & 4) && x >= f.box.l && x <= f.box.r && y >= f.box.t && y <= f.box.b && inFill(f.g, x, y));
        if (!hidden) hits++;
      }
      if (hits >= 3) { add('B stroke', T.txt, T.box, s.g.tagName + (s.g.getAttribute('class') ? '.' + s.g.getAttribute('class').split(' ')[0] : '')); break; }
    }
  });
  // C: outside the viewBox / card / window
  svgs.forEach(svg => {
    const vb = svg.viewBox && svg.viewBox.baseVal, m = svg.getScreenCTM(); let V;
    if (vb && vb.width && m) { const c = [[vb.x, vb.y], [vb.x + vb.width, vb.y + vb.height]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]); V = { l: c[0][0], t: c[0][1], r: c[1][0], b: c[1][1] }; }
    else V = R(svg.getBoundingClientRect());
    const sr = svg.getBoundingClientRect(); // the viewport the svg paints into (overflow is clipped here)
    const C = { l: Math.max(V.l, sr.left), t: Math.max(V.t, sr.top), r: Math.min(V.r, sr.right), b: Math.min(V.b, sr.bottom) };
    texts.filter(T => T.svg === svg).forEach(T => { const b = trim(T.box, 0.2, 0.18, 1); const d = Math.max(C.l - b.l, b.r - C.r, C.t - b.t, b.b - C.b); if (d > 1.5) add('C outside', T.txt, T.box, 'viewBox ' + Math.round(d) + 'px'); });
    (shapeInfo.get(svg) || []).forEach(s => {
      // curves clipped on purpose (a clip-path, or a long plotted path) may run past the edge
      if (!s.pts.length || s.g.closest('[clip-path]') || /^(path|polyline)$/.test(s.g.tagName)) return; let d = 0; for (const [x, y] of s.pts) d = Math.max(d, C.l - x, x - C.r, C.t - y, y - C.b);
      if (d > 3) add('C outside', '<' + s.g.tagName + '>', s.box, 'shape ' + Math.round(d) + 'px');
    });
  });
  texts.forEach(T => { const b = trim(T.box, 0.2, 0.18, 1); const d = Math.max(vis.l - b.l, b.r - vis.r, vis.t - b.t, b.b - vis.b); if (d > 1.5) add('C outside', T.txt, T.box, 'card/window ' + Math.round(d) + 'px'); });
  // D: small text at phone width
  if (o.dmin || o.phone) texts.forEach(T => { if (T.fs < (o.dmin ? o.dmin - 0.5 : 9.5) && !T.haloCopy) add('D small', T.txt, T.box, T.fs.toFixed(1) + 'px'); });
  // E: floating labels
  svgs.forEach(svg => {
    const list = (shapeInfo.get(svg) || []).filter(s => !s.bg && s.pts.length); if (!list.length) return;
    const sr = svg.getBoundingClientRect(), diag = Math.hypot(sr.width, sr.height);
    // on a whiteboard, notes written beside the drawing are fine: only labels inside the drawing's own area count
    const wb = svg.classList.contains('wb-svg'), U_ = list.reduce((u, s) => ({ l: Math.min(u.l, s.box.l), t: Math.min(u.t, s.box.t), r: Math.max(u.r, s.box.r), b: Math.max(u.b, s.box.b) }), { l: 1e9, t: 1e9, r: -1e9, b: -1e9 });
    texts.filter(T => T.svg === svg && !T.haloCopy).forEach(T => {
      const x = (T.box.l + T.box.r) / 2, y = (T.box.t + T.box.b) / 2; let best = Infinity;
      if (wb && (T.txt.trim().length > 12 || x < U_.l || x > U_.r || y < U_.t || y > U_.b)) return;
      for (const s of list) {
        if (s.fo >= 0.1 && x >= s.box.l && x <= s.box.r && y >= s.box.t && y <= s.box.b && inFill(s.g, x, y)) { best = 0; break; }
        const dx = Math.max(s.box.l - x, 0, x - s.box.r), dy = Math.max(s.box.t - y, 0, y - s.box.b); if (Math.hypot(dx, dy) >= best) continue;
        for (const [px, py] of s.pts) { const d = Math.hypot(px - x, py - y); if (d < best) best = d; }
      }
      if (best > diag * 0.25) add('E floating', T.txt, T.box, Math.round(best) + 'px of ' + Math.round(diag));
    });
  });
  return finds;
}

(async () => {
  const b = await chromium.launch();
  const p0 = await b.newPage(); await p0.goto(U + 'g23.html');
  const all = await p0.evaluate(() => (window.G23_PRACTICE || []).map(x => ({ id: x.id, module: x.module, grade: x.grade })));
  await p0.close();
  const mods = target === 'all' ? [...new Set(all.map(x => x.module))].filter(m => SKIP.indexOf(m) < 0) : target.split(',');
  const tasks = [];
  for (const m of mods) for (const sk of all.filter(x => x.module === m && (!opt.skill || x.id === opt.skill))) for (const [w, h] of sizes) for (const sc of scores) tasks.push({ m, sk, w, h, sc });
  const findings = [], errors = [], seen = new Set(), shotFor = new Set(); let done = 0;
  const gkey = (m, id, size, screen, rule, text) => [m, id, size, screen.replace(/\d+$/, ''), rule, text.replace(/[\d.,]+/g, '#').replace(/[+−-]#/g, '#')].join('|');
  async function runTask(page, t) {
    const sid = sidArg === 'auto' ? (SID[+t.sk.grade] || 'e01') : sidArg, id = t.sk.id;
    const tag = t.m + ' ' + id + ' @' + t.sc + ' ' + t.w + 'x' + t.h;
    await page.evaluate(([s, id, sc]) => { localStorage.setItem('g23.me', JSON.stringify({ sid: s })); localStorage.setItem('g23.mute', '1'); localStorage.setItem('g23.pr.' + s + '.' + id, JSON.stringify({ score: sc, best: sc, answered: 0, right: 0, ms: 0, tags: {}, recent: [], started: 1 })); }, [sid, id, t.sc]);
    await page.goto(U + 'g23-practice.html?s=' + id); await page.waitForTimeout(350);
    if (!(await page.locator('.g23-check').count())) { errors.push(tag + ' no question'); return; }
    const settle = async () => { await page.evaluate(() => document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { } })); await page.waitForTimeout(60); };
    const look = async (screen) => {
      await settle();
      const f = (await page.evaluate(inspect, { phone: t.w < 600, dmin: DMIN })).filter(x => RULES.indexOf(x.rule[0]) >= 0);
      const fresh = f.filter(x => { const k = [id, t.sc, t.w, screen, x.rule, x.text].join('|'); if (seen.has(k)) return false; seen.add(k); return true; });
      if (!fresh.length) return;
      const newKinds = fresh.filter(x => { const k = gkey(t.m, id, t.w + 'x' + t.h, screen, x.rule, x.text); if (shotFor.has(k)) return false; shotFor.add(k); return true; });
      const shot = SHOTS && newKinds.length ? (t.m + '_' + id + '_' + t.sc + '_' + t.w + '_' + screen).replace(/[^\w.-]/g, '_') + '.png' : '';
      fresh.forEach(x => findings.push({ m: t.m, id, sc: t.sc, size: t.w + 'x' + t.h, screen, rule: x.rule, text: x.text, extra: x.extra, shot }));
      if (shot) {
        await page.evaluate((f) => { f.forEach(x => { if (!x.box) return; const d = document.createElement('div'); d.className = 'lc-mark'; d.style.cssText = 'position:fixed;pointer-events:none;z-index:99999;border:2px solid rgba(220,0,120,.85);left:' + (x.box.l - 2) + 'px;top:' + (x.box.t - 2) + 'px;width:' + (x.box.r - x.box.l) + 'px;height:' + (x.box.b - x.box.t) + 'px'; document.body.appendChild(d); }); }, fresh);
        await page.screenshot({ path: path.join(out, shot) });
        await page.evaluate(() => document.querySelectorAll('.lc-mark').forEach(d => d.remove()));
      }
    };
    if (!WB_ONLY) {
      await look('question');
      // level-2 reveal: any button inside the figure area
      for (let k = 0; k < 3; k++) { const rb = page.locator('.pr-left button:visible'); if (!(await rb.count())) break; await rb.first().click(); await page.waitForTimeout(150); await look('reveal' + (k ? k + 1 : '')); }
    }
    if (await page.locator('.pr-wbbtn:not([disabled])').count()) {
      await page.click('.pr-wbbtn');
      for (let k = 1; k <= 10 && await page.locator('.wb').count(); k++) { await look('wb' + k); await page.click('.wb-next'); await page.waitForTimeout(120); }
    }
    if (WB_ONLY) return;
    if (!(await page.locator('.g23-check').count())) { await page.goto(U + 'g23-practice.html?s=' + id); await page.waitForTimeout(350); }
    const q = await page.evaluate(() => G23Practice.cur() && { input: G23Practice.cur().input, ans: G23Practice.cur().ans });
    if (!q) return;
    if (q.input === 'choice') await page.locator('.g23-choice').nth(q.ans === 0 ? 1 : 0).click();
    if (q.input !== 'choice' && q.ans === 0) { await page.locator('.dl-col:not(.dl-signcol)').last().locator('.dl-num').click(); await page.locator('.dl-col:not(.dl-signcol)').last().locator('.dl-pad button').nth(1).click(); }
    await page.click('.g23-check'); await page.waitForTimeout(250);
    if (await page.locator('.pr-no').count()) await look('miss');
  }
  async function worker() {
    let ctx = null, page = null, cur = '';
    while (tasks.length) {
      const t = tasks.shift(), key = t.w + 'x' + t.h;
      if (key !== cur) { if (ctx) await ctx.close(); ctx = await b.newContext({ viewport: { width: t.w, height: t.h } }); page = await ctx.newPage(); await page.addInitScript(() => { window.speechSynthesis && (window.speechSynthesis.speak = () => { }); }); page.on('pageerror', e => errors.push('page error: ' + e.message)); await page.goto(U + 'g23.html'); cur = key; }
      try { await runTask(page, t); } catch (e) { errors.push(t.m + ' ' + t.sk.id + ' @' + t.sc + ' ' + key + ' ' + String(e.message).split('\n')[0]); }
      done++;
    }
    if (ctx) await ctx.close();
  }
  await Promise.all(Array.from({ length: PAR }, worker));
  // one line per finding: repeats of the same label problem (other scores, later whiteboard steps, other random numbers) fold into it
  const groups = new Map();
  findings.forEach(f => { const k = gkey(f.m, f.id, f.size, f.screen, f.rule, f.text); const g = groups.get(k); if (g) { g.n++; g.scores.add(f.sc); g.screens.add(f.screen); } else groups.set(k, Object.assign({ n: 1, scores: new Set([f.sc]), screens: new Set([f.screen]) }, f)); if (f.shot && !groups.get(k).shot) groups.get(k).shot = f.shot; });
  const G = [...groups.values()].sort((a, c) => (a.m + a.id + a.rule + a.size + a.screen).localeCompare(c.m + c.id + c.rule + c.size + c.screen));
  G.forEach(f => console.log([f.m, f.id, '@' + [...f.scores].join(','), f.size, [...f.screens].join(','), f.rule, JSON.stringify(f.text), f.extra, (f.n > 1 ? 'x' + f.n : ''), f.shot].filter(Boolean).join('  ')));
  console.log('\nSUMMARY (findings per module, by rule)');
  mods.forEach(m => { const fs_ = G.filter(f => f.m === m), by = {}; fs_.forEach(f => { const r = f.rule[0]; by[r] = (by[r] || 0) + 1; }); console.log('  ' + m.padEnd(18) + String(fs_.length).padStart(4) + '   ' + Object.keys(by).sort().map(k => k + ':' + by[k]).join(' ')); });
  errors.slice(0, 30).forEach(e => console.log('ERROR ' + e));
  console.log((G.length > MAX ? 'LABEL CHECK FAILED: ' : 'LABEL CHECK OK: ') + G.length + ' findings in ' + mods.length + ' module(s), ' + done + ' skill runs' + (SHOTS && findings.length ? ', screenshots in ' + out : ''));
  await b.close(); process.exit(G.length > MAX || errors.some(e => /page error/.test(e)) ? 1 : 0);
})();
