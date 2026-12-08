/* Visual lint for the warm-up's mathematical figures (VISUALS.md). Renders every skill's figures in the real page at a
   typical width and checks them against the standard:
     - text a student must read is at least 12 px on screen (SVG text is measured after the viewBox scaling);
     - labels in one figure don't overlap each other or spill outside the figure;
     - every SVG picture has role="img" and an aria-label (or is aria-hidden beside a text readout);
     - colours: how many distinct stroke and fill colours a skill uses (fewer, shared ones are better).
   Figures come from each skill's notes, worked example, hook, and generated problems at levels 1 to 3.
   Run: node tools/viz-lint.js [skill-id ...]   (needs Playwright; prints a table and the worst cases)
   Options (environment): PER=6 problems per level (default 2), SEED=99 other random problems, VERBOSE=1 details, ARIA=1, HOST=340 card width in px (default 480, a phone card is about 340). */
const path = require('path');
const { chromium } = require('playwright');
const only = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1200, height: 900 } }); const errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file://' + path.resolve(__dirname, '..', 'warmup.html'), { waitUntil: 'load' }); await pg.waitForTimeout(500);
  const res = await pg.evaluate(([only, SEED, PER, RAW, HOST]) => {
    const SK = window.SFA_SKILLS, ids = Object.keys(SK).filter(id => !only.length || only.includes(id)), out = [];
    document.querySelector('.wrap').innerHTML = '<div id="host" style="width:' + HOST + 'px;padding:0"></div>';
    const host = document.getElementById('host');
    let seed = SEED; const R = () => { const f = () => { seed ^= seed << 13; seed >>>= 0; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed / 4294967296; }; return { f, i: (a, c) => a + Math.floor(f() * (c - a + 1)), pick: a => a[Math.floor(f() * a.length)] }; };
    const boxOverlap = (a, b) => { const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); return w > 0 && h > 0 ? w * h / Math.min(a.width * a.height, b.width * b.height) : 0; };
    const PAPER = /^rgba?\((25[0-5]|24\d), (24\d|25[0-5]), (2[2-5]\d)/;
    ids.forEach(id => {
      const D = SK[id], figs = [], r = { id, figs: 0, small: [], overlap: [], outside: [], noAria: 0, colours: new Set(), err: [] };
      const add = (label, f) => { if (f) figs.push([label, f]); };
      try {
        if (D.hook) { add('hook', D.hook.fig); add('hook', D.hook.fig2); }
        (D.notes || []).forEach((c, i) => c.manip && add('note ' + (i + 1), { manip: c.manip }));
        if (D.example) add('example', D.example.fig);
        for (let L = 1; L <= 3; L++) for (let k = 0; k < PER; k++) { try { const p = D.gen(L, R()); if (p && p.fig) add('L' + L, p.fig); } catch (e) { r.err.push('gen L' + L + ': ' + e.message); } }
      } catch (e) { r.err.push(e.message); }
      figs.forEach(([label, f]) => {
        host.innerHTML = ''; let node = null;
        try { if (f.manip && D.manip) node = D.manip(JSON.parse(JSON.stringify(f.manip))).node; else if (f.html) { node = document.createElement('div'); node.innerHTML = f.html; } } catch (e) { r.err.push(label + ': ' + e.message); }
        if (!node) return; host.appendChild(node); r.figs++; if (window.SFA_VIZ && !RAW) window.SFA_VIZ.legible(node);
        // SVG pictures need a text alternative
        node.querySelectorAll('svg').forEach(s => { if (s.closest('[aria-hidden="true"]') || s.getAttribute('aria-hidden') === 'true') return; if (s.getBoundingClientRect().width < 30) return; if (!(s.getAttribute('role') && (s.getAttribute('aria-label') || s.getAttribute('aria-labelledby') || s.querySelector('title')))) { r.noAria++; (r.ariaWhere = r.ariaWhere || new Set()).add((s.getAttribute('class') || '') + ' < ' + (s.parentNode.getAttribute('class') || s.parentNode.tagName)); } });
        // text: on-screen size, and overlaps inside each svg
        const texts = [];
        node.querySelectorAll('text, tspan').forEach(t => { if (t.tagName === 'tspan' && t.parentNode.tagName === 'text') return; const s = (t.textContent || '').trim(); if (!s) return; const cs = getComputedStyle(t); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return; const m = t.getScreenCTM(); const px = parseFloat(cs.fontSize) * (m ? Math.hypot(m.a, m.b) : 1); const bb = t.getBoundingClientRect(); if (!bb.width) return; texts.push({ s, px, bb, svg: t.ownerSVGElement, raw: parseFloat(cs.fontSize), sc: m ? Math.hypot(m.a, m.b) : 1 }); });
        node.querySelectorAll('*').forEach(e => { if (e.closest('svg') || e.closest('button') || e.closest('input')) return; const own = [].some.call(e.childNodes, n => n.nodeType === 3 && n.textContent.trim()); if (!own) return; const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return; const bb = e.getBoundingClientRect(); if (!bb.width) return; texts.push({ s: e.textContent.trim().slice(0, 30), px: parseFloat(cs.fontSize), raw: parseFloat(cs.fontSize), bb, svg: null, el: e }); });
        texts.forEach(t => { if (t.el && t.el.closest('sup, sub') || /^[^\w\d]+$/u.test(t.s) && !/[−+×÷=%]/.test(t.s)) return; if (t.px < 11.5) { (window.__hist = window.__hist || {}); const k = (t.svg ? 'svg ' + t.raw + 'px x' + t.sc.toFixed(2) : 'html ' + t.raw + 'px'); window.__hist[k] = (window.__hist[k] || 0) + 1; } if (t.px < 11.5) r.small.push(label + ': "' + t.s.slice(0, 20) + '" ' + t.px.toFixed(1) + 'px'); });
        texts.forEach(t => { if (!t.svg) return; const R = t.svg.getBoundingClientRect(); if (t.bb.left < R.left - 1 || t.bb.right > R.right + 1 || t.bb.top < R.top - 1 || t.bb.bottom > R.bottom + 1) r.outside.push(label + ': "' + t.s.slice(0, 16) + '"'); });
        for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) { const a = texts[i], c = texts[j]; if (!a.svg || a.svg !== c.svg) continue; if (boxOverlap(a.bb, c.bb) > 0.25) r.overlap.push(label + ': "' + a.s.slice(0, 14) + '" × "' + c.s.slice(0, 14) + '"'); }
        // colours of the drawing
        node.querySelectorAll('line, path, circle, rect, polygon, polyline, ellipse').forEach(e => { const cs = getComputedStyle(e); [cs.stroke, cs.fill].forEach(c => { if (!c || c === 'none' || /rgba\(.*, 0\)$/.test(c) || c === 'rgb(255, 255, 255)' || c === 'rgb(0, 0, 0)' && e.tagName === 'path' && cs.fill === c && false) return; if (PAPER.test(c)) return; r.colours.add(c); }); });
      });
      r.colours = r.colours.size; r.ariaWhere = r.ariaWhere ? [...r.ariaWhere] : []; r.small = [...new Set(r.small)]; r.overlap = [...new Set(r.overlap)]; r.outside = [...new Set(r.outside)]; out.push(r);
    });
    out.hist = window.__hist; return { out, hist: window.__hist || {} };
  }, [only, +(process.env.SEED || 12345), +(process.env.PER || 2), !!process.env.RAW, +(process.env.HOST || 480)]).then(x => { if (process.env.HIST) console.log(Object.entries(x.hist).sort((a, b) => b[1] - a[1]).slice(0, 30)); return x.out; });
  const pad = (s, n) => String(s).padEnd(n);
  console.log(pad('skill', 24) + pad('figs', 6) + pad('small', 7) + pad('overlap', 9) + pad('outside', 9) + pad('no aria', 9) + 'colours');
  res.forEach(r => console.log(pad(r.id, 24) + pad(r.figs, 6) + pad(r.small.length, 7) + pad(r.overlap.length, 9) + pad(r.outside.length, 9) + pad(r.noAria, 9) + r.colours + (r.err.length ? '  ! ' + r.err[0] : '')));
  const tot = k => res.reduce((a, r) => a + (Array.isArray(r[k]) ? r[k].length : r[k]), 0);
  console.log('\nTotals: ' + res.length + ' skills, ' + tot('figs') + ' figures; small text ' + tot('small') + ', overlaps ' + tot('overlap') + ', outside the figure ' + tot('outside') + ', SVGs without a text alternative ' + tot('noAria') +
    '; skills with any small text ' + res.filter(r => r.small.length).length + ', with overlaps ' + res.filter(r => r.overlap.length).length + ', with an unlabelled SVG ' + res.filter(r => r.noAria).length);
  if (process.env.VERBOSE || only.length) res.forEach(r => { if (r.small.length || r.overlap.length || r.outside.length) { console.log('\n' + r.id); r.outside.slice(0, 8).forEach(s => console.log('  outside ' + s)); r.small.slice(0, 8).forEach(s => console.log('  small   ' + s)); r.overlap.slice(0, 8).forEach(s => console.log('  overlap ' + s)); } });
  if (process.env.ARIA) res.forEach(r => r.ariaWhere.length && console.log(r.id.padEnd(22), r.ariaWhere.join(' | ')));
  if (errs.length) console.log('page errors:', errs.slice(0, 5));
  await b.close();
})();
