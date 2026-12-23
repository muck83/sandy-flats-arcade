/* Browser checks for the 3D world, in Chromium with software graphics. node tools/world/check.js cast [high|mid|low] | walk | ...
   Exits 1 on any failure. */
'use strict';
const path = require('path'), http = require('http'), fs = require('fs'), { chromium } = require('playwright'), ROOT = path.join(__dirname, '../..');
const what = process.argv[2] || 'cast', bad = []; const ok = (c, m) => { if (!c) { bad.push(m); console.log('FAIL', m); } return c; };
const TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const CHECKS = {};
// every item in every mood builds without an error and within its number of triangles
CHECKS.cast = async (browser, url) => {
  const tiers = process.argv[3] ? [process.argv[3]] : ['mid', 'low'], most = { high: 12000, mid: 7000, low: 3500 };
  await Promise.all(tiers.flatMap(t => [0, 1, 2].map(async mood => {
    const p = await browser.newPage(); p.on('pageerror', e => ok(false, t + mood + ' ' + e.message)); await p.goto(url + 'tools/world/sheet.html?k=k&n=1&tier=' + t); await p.waitForFunction('window.DONE', null, { timeout: 40000 });
    const r = await p.evaluate(async ([tier, mood, most]) => {
      const A = SFA_AVATAR, out = [], len = k => A.CAT[k].items.length; let n = 0, top = 0;
      const looks = []; ['k', 'h', 'r', 'e', 'm', 'f', 'o'].forEach((k, j) => { for (let i = 0; i < len(k); i++) if (i % 3 === mood || k === 'h' || k === 'k') looks.push([k + i, { [k]: i, v: mood }]); }); for (let i = 1; i < len('a'); i++) looks.push(['a' + i, { x: [i], v: mood }]);
      for (let i = 0; i < 30; i++) looks.push(['mix' + i, { k: i % 40, h: (i * 7 + mood) % 72, r: (i * 5) % 56, x: [1, 6, 10, 26].slice(0, i % 5), o: i % 42, w: i % 33, f: i % 37, e: i % 38, m: i % 38, b: i % 72, v: mood }]);
      for (const [name, L] of looks) { try { const a = await WORLD_CAST.avatar(A.encode(L), { tier }); n++; top = Math.max(top, a.tris); if (a.tris > most) out.push(name + ' ' + Math.round(a.tris) + ' triangles'); let nan = 0, eyes = 0; a.group.traverse(o => { if (o.isMesh) { const q = o.geometry.attributes.position.array; for (let i = 0; i < q.length; i++) if (!isFinite(q[i])) nan++; } }); if (nan) out.push(name + ' has broken points'); a.pose(1, { go: 1 }); a.dispose(); } catch (e) { out.push(name + ' ' + e.message); } }
      return { n, top: Math.round(top), out };
    }, [t, mood, most[t]]); r.out.forEach(m => ok(false, `${t} mood ${mood}: ${m}`)); console.log(`${t} mood ${mood}: ${r.n} looks, at most ${r.top} triangles`); await p.close();
  })));
};
module.exports = { CHECKS, ok, ROOT };
if (require.main === module) { require.cache[path.join(__dirname, 'check.js')] = module; } if (require.main === module) (async () => {
  try { require('./checks-world.js'); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
  await new Promise(r => server.listen(0, r)); const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try { if (!CHECKS[what]) throw new Error('no check called ' + what); await CHECKS[what](browser, 'http://localhost:' + server.address().port + '/'); } catch (e) { ok(false, e.stack); }
  await browser.close(); server.close(); console.log(bad.length ? bad.length + ' FAILED' : 'PASS ' + what); process.exit(bad.length ? 1 : 0);
})();
