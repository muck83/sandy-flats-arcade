#!/usr/bin/env node
/* Checks a Unit 4 lesson, and takes the pictures you look at when you review it.
   node unit4/tools/audit.js l3 check                 every page at laptop and phone size: errors, missing files, sideways
                                                      scroll; notes fit their pages; every video line has a clip; questions
                                                      have thinking time; no em dashes; quick checks have no repeated options
   node unit4/tools/audit.js l3 video OUT id[:off]    frames of the video (off: a number = % of the line, end, end+1.5)
   node unit4/tools/audit.js l3 overlap               words printed over words, at any moment of the video
   node unit4/tools/audit.js l3 sweep OUT             one frame about every 5 seconds, to see the moments between scenes
   node unit4/tools/audit.js l3 slides OUT 0.0 4.2    slide.step (counted from 0)
   node unit4/tools/audit.js l3 notes OUT             all pages, blank and completed, and two PDFs
   Add --more to video, overlap or sweep to look at "Go deeper" instead of the main video.
   Pictures go in OUT (keep it out of the repo), with a contact sheet called sheet.jpg. Needs Playwright and ImageMagick. */
'use strict';
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const MORE = process.argv.includes('--more'), les = process.argv[2], cmd = process.argv[3], rest = process.argv.slice(4).filter((a) => a !== '--more');
const dir = path.join(ROOT, 'unit4', les);
const TY = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TY[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
let b, U, bad = 0;
function fail(...a) { bad++; console.log('FAIL', ...a); }
async function page(u, w, h, scale) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale || 1 });
  p.on('pageerror', (e) => fail(u, w, 'error:', e.message));
  p.on('response', (r) => { if (r.status() >= 400) fail(u, 'missing', r.url()); });
  await p.goto(U + u); await p.waitForTimeout(900); return p;
}
function sheet(out, files, cols, size) {
  if (!files.length) return;
  const f = path.join(out, 'sheet.jpg');
  execFileSync('montage', files.concat(['-tile', cols + 'x', '-geometry', size + 'x+4+4', '-background', '#777', f])); console.log(f);
}
async function pool(list, n, make, fn) {
  await Promise.all(Array.from({ length: Math.min(n, list.length) }, async (_, j) => {
    const p = await make(); for (let i = j; i < list.length; i += n) await fn(p, list[i], i); await p.close();
  }));
}
async function film() { const p = await page('video.html' + (MORE ? '?more' : ''), 1312, 1000); await p.evaluate(() => { U4V.start(); U4V.setGuess(null); }); return p; }
async function frames(out, list) {
  const F = [];
  await pool(list, 3, film, async (p, q, i) => {
    F[i] = path.join(out, String(i).padStart(3, '0') + '.jpg');
    await p.evaluate((a) => U4V.seek(typeof a === 'number' ? a : U4V.at(a[0], a[1])), q);
    await p.locator('#frame').screenshot({ path: F[i], type: 'jpeg', quality: 80 });
  });
  sheet(out, F, list.length > 24 ? 5 : 3, list.length > 24 ? 390 : 640);
}

async function checkPage(u) {
  const p = await page(u, 1280, 760), q = await page(u, 390, 780);
  const w = await q.evaluate(() => document.documentElement.scrollWidth); if (w > 392) fail(u, 'is', w, 'wide on a phone');
  if (/notes/.test(u)) {
    const P = await p.evaluate(() => Array.from(document.querySelectorAll('.pg')).map((g) => {
      const ft = g.querySelector('footer'), f = ft.getBoundingClientRect(), r = g.getBoundingClientRect();
      return [Math.round(r.bottom - f.bottom), Math.round(f.top - ft.previousElementSibling.getBoundingClientRect().bottom), g.scrollWidth > g.clientWidth + 1];
    }));
    const deep = /more/.test(u); if (deep ? P.length < 1 || P.length > 2 : P.length !== 3) fail(u, 'has', P.length, 'pages, not', deep ? '1 or 2' : 3);
    P.forEach((s, i) => {
      if (s[0] < 5 || s[1] < 8) fail(u, 'page', i + 1, 'overflows', s.join());
      if (s[1] > (deep ? 420 : 110)) fail(u, 'page', i + 1, 'has', s[1], 'px empty: fill it');
      if (s[2]) fail(u, 'page', i + 1, 'is too wide');
    });
  }
  if (u === 'game.html') {
    const r = await p.evaluate(() => {
      const o = [], G = window.U4G; if (!G || !G.SK) return ['no U4G.SK: quick checks missing'];
      if (!document.getElementById('exb')) o.push('no Explore button (#exb)');
      for (const k in G.SK) {
        if (!G.SK[k].tip) o.push(k + ' has no tip');
        for (let i = 0; i < 300; i++) {
          const it = G.SK[k].make(); if (!it.o) continue;
          if (new Set(it.o.map((z) => String(z[0]))).size !== it.o.length) { o.push(k + ' repeats an option: ' + it.o.map((z) => z[0]).join(' / ')); break; }
          if (it.o.slice(1).some((z) => !z[1])) { o.push(k + ' has a wrong option with no reason'); break; }
        }
      }
      return o;
    });
    r.forEach((x) => fail('game', x));
  }
  await p.close(); await q.close();
}
function checkWords() {
  global.window = global;
  const script = require(path.join(dir, 'script.js')), C = require('../lib/cut.js'), cf = path.join(dir, 'cut.js'), cut = fs.existsSync(cf) ? require(cf) : null;
  const V = JSON.parse(fs.readFileSync(path.join(dir, 'voice.js'), 'utf8').split('=').slice(1).join('=').trim().replace(/;$/, ''));
  if (!cut) fail('no cut.js: the main video is not chosen');
  (cut ? ['core', 'more'] : ['core']).forEach((name) => {
    const Q = C.time(script, cut, V, name), P = C.pick(script, cut, name); let words = 0, talk = 0;
    Q.L.forEach((l) => {
      const say = P.use[l.id][2]; words += l.cap.split(/\s+/).length; talk += l.d;
      if (!fs.existsSync(path.join(dir, 'voice', l.clip + '.mp3'))) fail('line', l.id, 'has no clip');
      if (/\?$/.test(l.cap) && !l.ask) fail('line', l.id, 'is a question with no "up" or "open"');
      if (l.ask && l.gap < 1) console.log('note:', l.id, 'is a question with only', l.gap, 'seconds after it');
      if (!say && /\d[a-z(]|[=+−×÷]/.test(l.cap)) console.log('note:', l.id, 'may need its own words to speak:', l.cap.slice(0, 60));
    });
    console.log(name + ':', Math.floor(Q.END / 60) + ':' + String(Math.round(Q.END % 60)).padStart(2, '0') + ',', words, 'words, talking', Math.round(talk / Q.END * 100) + '% of the time');
    if (cut && name === 'core') { if (Q.END > 235) fail('the main video is longer than 3:55'); if (words > 430) fail('the main video has more than 430 words'); if (talk / Q.END > .72) fail('the main video talks more than 72% of the time'); }
  });
  fs.readdirSync(dir).forEach((f) => { if (/\.(js|html)$/.test(f) && fs.readFileSync(path.join(dir, f), 'utf8').includes('\u2014')) fail(f, 'has an em dash'); });
}

const jobs = {
  async check() {
    const all = ['index.html', 'video.html', 'video.html?more', 'slides.html', 'notes.html', 'notes-done.html', 'notes.html?more', 'notes-done.html?more', 'game.html'];
    const have = all.filter((f) => fs.existsSync(path.join(dir, f.split('?')[0]))); all.forEach((f) => { if (!have.includes(f)) fail(f, 'does not exist'); });
    await pool(have, 3, async () => ({ close() { } }), async (_, u) => checkPage(u));
    checkWords(); console.log(les + ':', bad ? bad + ' problem(s)' : 'all checks pass');
  },
  async video(out) {
    await frames(out, rest.slice(1).map((s) => { const [id, off] = s.split(':'); return [id, !off ? 'end' : /^\d/.test(off) ? off.replace('%', '') + '%' : off]; }));
  },
  async sweep(out) {
    const p = await film(), E = await p.evaluate(() => U4V.END); await p.close();
    const l = []; for (let t = 2; t < E; t += 5) l.push(t); await frames(out, l);
  },
  /* words printed over words, at any moment of the film (two moments or more in a row) */
  async overlap() {
    const p = await film();
    await p.evaluate(() => { window.__chk = function () { const op=e=>{let o=1;while(e&&e!==document.body){const c=getComputedStyle(e);if(c.display==='none'||c.visibility==='hidden')return 0;o*=+c.opacity;e=e.parentElement}return o};const T=[];const roots=[...document.querySelectorAll('.ov')].map(e=>[e,'t']).concat([...document.querySelectorAll('.lb,.lab,.tl,#labels > *,#lb > *')].filter(e=>!e.closest('.ov')).map(e=>[e,'l']));const seen=new Set();for(const [e,k] of roots){if(seen.has(e))continue;seen.add(e);if(op(e)<.4)continue;const w=document.createTreeWalker(e,4);let n;while(n=w.nextNode()){if(!n.data.trim()||op(n.parentElement)<.4)continue;const r=document.createRange();r.selectNodeContents(n);for(const q of r.getClientRects())if(q.width>3)T.push([q.left,q.top+q.height*.18,q.right,q.bottom-q.height*.2,e,n.data.trim().slice(0,28),k])}}const o=[];for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){const a=T[i],c=T[j];if(a[4]===c[4])continue;const x=Math.min(a[2],c[2])-Math.max(a[0],c[0]),y=Math.min(a[3],c[3])-Math.max(a[1],c[1]);if(x>4&&y>4)o.push(a[6]+c[6]+' "'+a[5]+'" / "'+c[5]+'"')}return[o,T.length] }; });
    const E = await p.evaluate(() => U4V.END), H = {};
    for (let t = .4; t < E; t += .4) { const o = await p.evaluate((x) => { U4V.seek(x); return __chk()[0]; }, t); for (const k of new Set(o)) (H[k] = H[k] || []).push(t); }
    Object.entries(H).filter((e) => e[1].some((t, i) => i && t - e[1][i - 1] < .5)).forEach((e) => fail('words over words at', e[1][0].toFixed(1), 's:', e[0]));
    await p.close(); console.log(les + ':', bad ? bad + ' overlap(s)' : 'no words over words');
  },
  async slides(out) {
    const F = [];
    await pool(rest.slice(1), 3, () => page('slides.html', 1280, 720), async (p, q, i) => {
      const [n, s] = q.split('.').map(Number);
      await p.evaluate(([a, c]) => { U4S.go(a); for (let k = 0; k < c; k++) U4S.next(); }, [n, s || 0]); await p.waitForTimeout(4200);
      F[i] = path.join(out, String(i).padStart(3, '0') + '.jpg'); await p.screenshot({ path: F[i], type: 'jpeg', quality: 80 });
    });
    sheet(out, F, 3, 640);
  },
  async notes(out) {
    const F = [];
    for (const f of ['notes-done', 'notes', 'notes-done?more']) {
      const p = await page(f.split('?')[0] + '.html' + (f.includes('?') ? '?more' : ''), 860, 1100, 1.3), g = await p.$$('.pg');
      for (let i = 0; i < g.length; i++) { const o = path.join(out, f.replace('?', '-') + (i + 1) + '.png'); await g[i].screenshot({ path: o }); if (f !== 'notes' || !i) F.push(o); }
      if (f.includes('?')) { await p.close(); continue; }
      const name = 'Unit4-' + les.toUpperCase() + (f === 'notes' ? '-notes.pdf' : '-notes-completed.pdf');
      await p.pdf({ path: path.join(out, name), preferCSSPageSize: true, printBackground: true });
    }
    sheet(out, F, 2, 900);
  }
};
(async () => {
  await new Promise((r) => srv.listen(0, r)); U = 'http://localhost:' + srv.address().port + '/unit4/' + les + '/';
  b = await chromium.launch(); if (rest[0]) fs.mkdirSync(rest[0], { recursive: true });
  await jobs[cmd](rest[0]); await b.close(); srv.close(); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
