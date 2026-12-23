/* the browser checks of the island and its activities (run by check.js) */
'use strict';
const { CHECKS, ok } = require('./check.js');
async function open(browser, url, q, o = {}) {
  const c = await browser.newContext({ viewport: { width: o.w || 1366, height: o.h || 768 }, reducedMotion: o.calm ? 'reduce' : 'no-preference', hasTouch: !!o.touch }), p = await c.newPage(); p.setDefaultTimeout(60000); p.errors = [];
  p.on('pageerror', e => { p.errors.push(e.message); ok(false, 'page error: ' + e.stack.slice(0, 300)); }); p.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) ok(false, 'console: ' + m.text().slice(0, 300)); });
  await p.route(/^https?:\/\/(?!localhost)/, r => r.abort()); if (o.init) await p.addInitScript(o.init); await p.goto(url + 'world.html?' + q); return p;
}
const live = p => p.waitForFunction('window.WORLD && WORLD.now && !document.getElementById("title").hidden'), play = async p => { await live(p); await p.evaluate(() => document.getElementById('play').click()); }, folk = p => p.waitForFunction('WORLD.now.ready');
Object.assign(module.exports, { open, live, play, folk });

CHECKS.speed = async (browser, url) => {
  const p = await open(browser, url, 'speed=quick&tier=low'); await p.waitForSelector('#spx'); const r = await p.evaluate(() => WORLD.result); console.log(JSON.stringify(r)); ok(r.rows.length && r.rows.every(q => q[1] > 0 && q[2] <= q[1] + 1), 'the speed test gives numbers'); ok(/frames a second/.test(await p.innerText('#speed')), 'and says what they mean');
  await p.click('#spx'); ok(await p.evaluate(() => document.getElementById('speed').hidden && !document.getElementById('tools').hidden), 'then lets you walk around'); await p.context().close();
};
CHECKS.walk = async (browser, url) => {
  await Promise.all([
    (async () => {   // moving about, walls, stars, gates
      const p = await open(browser, url, 'try&fix&tier=low'); await play(p);
      const r = await p.evaluate(() => {
        const W = WORLD.now, M = W.me.g.position, out = {}, say = () => document.getElementById('say').innerText;
        const key = (k, s) => { dispatchEvent(new KeyboardEvent('keydown', { key: k })); W.run(s); dispatchEvent(new KeyboardEvent('keyup', { key: k })); };
        out.start = M.toArray(); key('ArrowLeft', .6); out.left = M.toArray();
        // you can reach every star and every place on foot: flood the walkable ground
        const G = .5, seen = new Set(['0,13']), q = [[0, 13]], ok2 = (x, z) => { if (W.blocked(x, z)) return false; const s = W.slide(x, z); return Math.hypot(s[0] - x, s[1] - z) < .01; }; while (q.length) { const [i, j] = q.pop(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => { const a = i + d[0], b = j + d[1], k = a + ',' + b; if (!seen.has(k) && Math.abs(a) < 160 && Math.abs(b) < 160 && ok2(a * G, b * G)) { seen.add(k); q.push([a, b]); } }); }
        const reach = (x, z, d) => { for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const i = Math.round(x / G) + a, j = Math.round(z / G) + b; if (seen.has(i + ',' + j) && Math.hypot(i * G - x, j * G - z) < d) return true; } return false; };
        out.lost = W.starAt.map((s, i) => reach(s[0], s[2], 1) ? -1 : i).filter(i => i >= 0); out.nstars = W.starAt.length; out.cut = WORLD.places.filter(q => !reach(...q.at, .8)).map(q => q.id);
        // the sea, the fountain and the shop wall
        W.to(0, 6, 0); W.step(0, 0); W.run(5); out.fountain = Math.hypot(M.x, M.z); W.to(20, -10, 0); W.step(70, -10); W.run(14); out.sea = W.land(M.x, M.z); W.to(-4, -5, 0); W.step(-8.2, -10.2); W.run(5); out.hut = Math.hypot(M.x + 8.2, M.z + 10.2);
        // a star, once
        const s = W.starAt[12]; W.to(s[0] + 3, s[2], 0); W.step(s[0], s[2]); W.run(2); out.star = [W.stars[12].visible, WORLD_SAVE.read().stars.join(), document.getElementById('star').textContent];
        W.to(-3 * .8, -15.4 * .8, 0); W.step(-3, -15.4); W.run(3); out.soon = say();
        WORLD.places.forEach(q => { WORLD.go(q.id); if (W.act) WORLD.home(); }); WORLD.go('light'); W.run(.2); out.go = Math.hypot(M.x + 31, M.z - 12.5); return out;
      });
      ok(r.left[0] < r.start[0] - 1, 'the left arrow walks left ' + r.left); ok(!r.lost.length && r.nstars === 14, 'stars out of reach: ' + r.lost); ok(!r.cut.length, 'places out of reach: ' + r.cut); ok(r.fountain > 2.5, 'walked into the fountain ' + r.fountain); ok(r.sea >= .02, 'walked into the sea ' + r.sea); ok(r.hut > 3.2, 'walked into the shop ' + r.hut);
      ok(r.star[0] === false && r.star[1] === '12' && r.star[2] === '1 of 14', 'a star is found and kept ' + r.star); ok(/Crystal Caves/.test(r.soon) && /later/.test(r.soon), 'a closed gate says so: ' + r.soon); ok(r.go < 1, 'the places list goes there ' + r.go);
      await p.goto(url + 'world.html?try&fix&tier=low'); await play(p); ok(await p.evaluate(() => WORLD.now.stars[12].visible === false), 'a found star stays found');
      // the places list, by keyboard alone
      await p.focus('#bmap'); await p.keyboard.press('Enter'); await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); const at = await p.evaluate(() => WORLD.now.me.g.position.toArray()); ok(at[0] < -4 && at[2] < -4, 'the list reaches the shop by keyboard ' + at); ok(await p.evaluate(() => document.getElementById('map').hidden), 'the list closes');
      // a tap on the ground walks there
      const b = await p.evaluate(() => { WORLD.go('plaza'); WORLD.run(.5); return WORLD.now.me.g.position.toArray(); }); await p.mouse.click(900, 560); const c = await p.evaluate(() => { WORLD.run(2.5); return WORLD.now.me.g.position.toArray(); }); ok(Math.hypot(b[0] - c[0], b[2] - c[2]) > .8, 'a tap walks there ' + c);
      await p.context().close();
    })(),
    ...['low', 'mid', 'high'].map(async tier => {   // numbers of triangles, and what it looks like
      const p = await open(browser, url, 'try&fix&tier=' + tier); await play(p); await folk(p); const n = await p.evaluate(() => { let top = 0, calls = 0; const W = WORLD.now; for (let i = 0; i < 6; i++) { W.orbit.y = i * 1.05; W.run(1.5); top = Math.max(top, W.ren.info.render.triangles); calls = Math.max(calls, W.ren.info.render.calls); } return [top, calls, WORLD.BUDGET[W.tier]]; }); console.log(tier, 'at most', n[0], 'triangles,', n[1], 'draw calls'); ok(n[0] <= n[2], tier + ' draws ' + n[0] + ' triangles, more than ' + n[2]); await p.context().close();
    }),
    (async () => {   // quick to open
      const p = await open(browser, url, 'try'); await live(p); const t = await p.evaluate(() => WORLD.opened); console.log('first picture after', t, 'ms'); ok(t < 5000, 'the island took ' + t + ' ms'); await p.context().close();
    })(),
    (async () => {   // when 3D is not possible, or stops
      const p = await open(browser, url, 'try', { init: () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k) { return /webgl/.test(k) ? null : g.apply(this, arguments); }; } }); await p.waitForSelector('#sorry:not([hidden])'); ok(await p.isVisible('#sorry a[href="index.html"]') && await p.isVisible('#sorry a[href="avatar.html"]'), 'no 3D: links to the arcade and the Wardrobe'); await p.context().close();
      const q = await open(browser, url, 'try&fix&tier=low'); await play(q); await q.evaluate(() => WORLD.now.ren.getContext().getExtension('WEBGL_lose_context').loseContext()); await q.waitForSelector('#sorry:not([hidden])'); ok(await q.isVisible('#again'), 'graphics lost: a way back'); await q.context().close();
      const s = await open(browser, url, ''); await s.waitForSelector('#sorry:not([hidden])'); ok(/isn’t open yet/.test(await s.innerText('#sorry')), 'closed to visitors for now'); await s.context().close();
    })(),
    (async () => {   // reduced motion, on a phone-sized screen
      const p = await open(browser, url, 'try&fix&tier=low', { calm: 1, w: 390, h: 780 }); await live(p); const r = await p.evaluate(() => { const W = WORLD.now, a = W.cam.position.toArray(); W.run(3); const b = W.cam.position.toArray(); return [Math.hypot(a[0] - b[0], a[2] - b[2]), WORLD_LAND.wind.value]; }); ok(r[0] < .01 && r[1] === 0, 'reduced motion keeps still ' + r); await play(p); const w = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); ok(w[0] <= w[1], 'nothing sticks out on a phone ' + w); await p.context().close();
    })()
  ]);
};
