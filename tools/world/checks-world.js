/* the browser checks of the island and its activities (run by check.js) */
'use strict';
const { CHECKS, ok } = require('./check.js');
async function open(browser, url, q, o = {}) {
  const c = await browser.newContext({ viewport: { width: o.w || 1366, height: o.h || 768 }, reducedMotion: o.calm ? 'reduce' : 'no-preference', hasTouch: !!o.touch }), p = await c.newPage(); p.setDefaultTimeout(60000); p.errors = [];
  p.on('pageerror', e => { p.errors.push(e.message); ok(false, 'page error: ' + e.stack.slice(0, 300)); }); p.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) ok(false, 'console: ' + m.text().slice(0, 300)); });
  await p.route('**/config.js*', r => r.fulfill({ contentType: 'text/javascript', body: 'window.SFA_CONFIG = {};' })); await p.route(/^https?:\/\/(?!localhost)/, r => r.abort()); if (o.init) await p.addInitScript(o.init); await p.goto(url + 'world.html?' + q); return p;
}
const live = p => p.waitForFunction('window.WORLD && WORLD.now && !document.getElementById("title").hidden'), play = async p => { await live(p); await p.evaluate(() => document.getElementById('play').click()); }, folk = p => p.waitForFunction('WORLD.now.ready');
Object.assign(module.exports, { open, live, play, folk });


// play a level from the panel, with buttons only. pick(P): the answer to set
const set = (p, m, b) => p.evaluate(([m, b]) => { [['Slope', m], ['Times', m], ['Start height', b], ['Plus', b]].forEach(([n, v]) => { const g = document.querySelector('.step[aria-label="' + n + '"]'); if (!g || v == null) return; const read = () => g.querySelector('output').textContent, t = n === 'Slope' ? WORLD_RULES.slope(v) : WORLD_RULES.txt(v), strip = s => s.replace(/[\s/]/g, ''); for (const k of ['Less', 'More']) for (let i = 0; i < 60 && strip(read()) !== strip(t); i++) { const b = g.querySelector('[aria-label^=' + k + ']'); if (b.disabled) break; b.click(); } if (strip(read()) !== strip(t)) throw new Error(n + ' cannot be set to ' + t + ', only ' + read()); }); }, [m, b]);
const st = p => p.evaluate(() => { const t = WORLD.gates[WORLD.now.gate.id].test; return { id: t.id, P: t.P, state: t.state, misses: t.misses, note: document.querySelector('.pn').innerText, at: WORLD.now.me.g.position.toArray(), done: Object.keys(WORLD_SAVE.read().done) }; });
const press = (p, id, run) => p.evaluate(([id, run]) => { document.getElementById(id).click(); if (run) WORLD.run(run); }, [id, run || 0]);

CHECKS.sky = async (browser, url) => {
  await Promise.all([
    (async () => {   // all twelve levels, the right answer first time
      const p = await open(browser, url, 'try&fix&tier=low'); await play(p); await p.evaluate(() => { const W = WORLD.now; W.to(13, 1, 0); W.step(15.6, 1.2); W.run(3); }); ok((await st(p)).id === 'sky-1', 'walking through the gate opens level 1');
      for (let n = 1; n <= 12; n++) { let s = await st(p); ok(s.id === 'sky-' + n, 'level ' + n + ' comes next, not ' + s.id); await set(p, s.P.m, s.P.b); await press(p, 'pgo'); ok((await st(p)).done.indexOf('sky-' + n) >= 0, 'level ' + n + ' is saved the moment it is right'); await p.evaluate(() => WORLD.run(16)); s = await st(p); ok(s.state === 'won', n + ' is won: ' + s.state); const y = 4.2 + s.P.Y * 1.05; ok(Math.abs(s.at[1] - y) < .05 && s.at[0] > 41 + s.P.X * 1.05, n + ' ends on the far island ' + s.at); if (n < 12) await press(p, 'pnext'); }
      ok(await p.evaluate(() => SFA_AVATAR.localGames().filter(g => g.game === 'g60')[0].levelsDone === 12 && !document.getElementById('pnext')), 'twelve levels, sixty coins'); await press(p, 'pleave'); const h = await p.evaluate(() => [!!WORLD.now.act, document.getElementById('panel').innerHTML, WORLD.now.me.g.position.x < 16]); ok(!h[0] && h[1] === '' && h[2], 'Leave goes back to the plaza ' + h); await p.context().close();
    })(),
    (async () => {   // misses, hints, a worked example, many clicks, leaving half way
      const p = await open(browser, url, 'try&fix&tier=low'); await play(p); await p.evaluate(() => { WORLD.enter('sky'); WORLD.gates.sky.test.start('sky-4'); WORLD.gates.sky.test.problem(3); WORLD.run(.5); }); let s = await st(p); const P = s.P, other = P.bs.find(v => v !== P.b);
      await set(p, P.m, other); await p.evaluate(() => { for (let i = 0; i < 10; i++) document.getElementById('pgo').click(); WORLD.run(3); }); s = await st(p); ok(s.misses === 1 && s.state === 'pick', 'ten clicks count once ' + s.misses); ok(/starts at height/.test(s.note) && !/Hint/.test(s.note), 'a wrong start is explained: ' + s.note); ok(await p.evaluate(() => WORLD.now.me.g.position.x < 41), 'and nobody walks');
      await set(p, P.ms.find(v => v > P.m), P.b); await press(p, 'pgo', 3); s = await st(p); ok(/The island is at/.test(s.note) && /Hint/.test(s.note), 'then a hint: ' + s.note); await press(p, 'pgo', 3); s = await st(p); ok(s.state === 'worked' && /The bridge is/.test(s.note) && s.done.length === 0, 'then the working: ' + s.note); await press(p, 'pnew'); s = await st(p); ok(s.state === 'pick' && s.misses === 0 && JSON.stringify([s.P.m, s.P.b, s.P.X]) !== JSON.stringify([P.m, P.b, P.X]) || s.P.seed !== P.seed, 'then a new problem');
      await set(p, s.P.m, s.P.b); await press(p, 'pgo'); await press(p, 'pleave', 3); ok(await p.evaluate(() => !!WORLD_SAVE.read().done['sky-4'] && !WORLD.now.act && document.getElementById('panel').innerHTML === ''), 'leaving during the walk keeps the level'); const E = await p.evaluate(() => { const E = SFA_AVATAR.profile().ef || {}; return [E.rt, E.fx]; }); ok(E[0] === 3 && E[1] === 1, 'retries and a fix are counted ' + E); await p.context().close();
    })(),
    (async () => {   // the keyboard alone, and reduced motion
      const p = await open(browser, url, 'try&fix&tier=low', { calm: 1, w: 390, h: 780 }); await play(p); await p.evaluate(() => WORLD.enter('sky')); const s = await st(p); await p.focus('.step button[aria-label^=More]'); for (let i = 0; i < s.P.m; i++) await p.keyboard.press('Enter'); await p.focus('#pgo'); await p.keyboard.press('Space'); await p.evaluate(() => WORLD.run(3)); ok((await st(p)).state === 'won', 'one level by keyboard'); ok(await p.evaluate(() => document.activeElement.id === 'pnext'), 'and the next button has the focus'); const w = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); ok(w[0] <= w[1], 'fits a phone ' + w); await p.context().close();
    })()
  ]);
};
CHECKS.fair = async (browser, url) => {
  const twin = (p, pick, why) => p.evaluate(([a, b]) => { document.querySelector('input[name=fw][value=' + a + ']').click(); document.querySelector('input[name=fy][value="' + b + '"]').click(); }, [pick, why]), out = p => p.evaluate(() => [...document.querySelectorAll('#panel table.io tr')].map(r => [...r.children].map(c => c.textContent)));
  const balls = (p, n) => p.evaluate(n => { const r = []; for (let i = 0; i < n; i++) { const b = [...document.querySelectorAll('.balls button')].filter(q => !q.disabled)[1]; r.push(b.textContent); b.click(); WORLD.run(3); } return r; }, n), good = P => P.reasons.find(r => r.ok).id;
  await Promise.all([
    (async () => {   // all twelve levels
      const p = await open(browser, url, 'try&fix&tier=low'); await play(p); await p.evaluate(() => { const W = WORLD.now; W.to(9.2, 9, 0); W.step(11.4, 11.2); W.run(3); }); ok((await st(p)).id === 'fair-1', 'walking through the gate opens level 1');
      for (let n = 1; n <= 12; n++) {
        let s = await st(p); const P = s.P; ok(s.id === 'fair-' + n, 'level ' + n + ' comes next, not ' + s.id);
        if (P.kind === 'twin') { ok((await out(p)).length === 4, 'both tables are text'); await press(p, 'pgo'); ok(/Choose/.test((await st(p)).note) && (await st(p)).misses === 0, 'an empty answer costs nothing'); await twin(p, P.bad, good(P)); }
        else { if (P.rolls) { if (n === 7) { const b = await balls(p, 3); ok(await p.evaluate(() => [...document.querySelectorAll('.balls button')].every(q => q.disabled)), 'three balls and no more'); const t = await out(p); ok(t[0].slice(1).join() === b.join() && t[1].slice(1).every((y, i) => y.replace('−', '-') == P.m * +b[i].replace('−', '-') + P.b), 'the table keeps every pair ' + JSON.stringify(t)); } else { await balls(p, 1); } } else if (n === 11) ok((await out(p))[0].length === 5, 'the table is given'); else ok(!(await out(p)).length, 'the story gives no table'); await set(p, P.m, P.b); }
        await press(p, 'pgo'); ok((await st(p)).done.indexOf('fair-' + n) >= 0, 'level ' + n + ' is saved the moment it is right'); await p.evaluate(() => WORLD.run(3.5)); const high = await p.evaluate(() => WORLD.now.me.g.position.y); ok(high > 5, 'the wheel lifts you ' + high); await p.evaluate(() => WORLD.run(9)); s = await st(p); ok(s.state === 'won', n + ' is won: ' + s.state); if (n < 12) await press(p, 'pnext');
      }
      await press(p, 'pleave'); ok(await p.evaluate(() => !WORLD.now.act && WORLD.now.spin === 1), 'back to the plaza'); await p.context().close();
    })(),
    (async () => {   // misses and hints
      const p = await open(browser, url, 'try&fix&tier=low'); await play(p); await p.evaluate(() => { WORLD.enter('fair'); WORLD.gates.fair.test.start('fair-5'); WORLD.gates.fair.test.problem(3); }); let s = await st(p); const P = s.P; await press(p, 'pgo', 1); s = await st(p); ok(s.misses === 0 && /Roll in a ball first/.test(s.note), 'you must look before you guess'); await balls(p, 2); await set(p, P.m, P.b - 1);
      await p.evaluate(() => { for (let i = 0; i < 10; i++) document.getElementById('pgo').click(); WORLD.run(5); }); s = await st(p); ok(s.misses === 1 && /your rule gives/.test(s.note) && s.note.indexOf(String(P.m * P.hidden + P.b)) >= 0, 'ten clicks count once, and it says what the rule gave ' + s.misses + s.note); await press(p, 'pgo', 5); ok(/Hint/.test((await st(p)).note), 'then a hint'); await press(p, 'pgo', 5); s = await st(p); ok(s.state === 'worked' && /The rule is/.test(s.note), 'then the working'); await press(p, 'pnew'); ok((await st(p)).P.seed !== P.seed, 'then a new problem');
      await p.evaluate(() => { WORLD.gates.fair.test.start('fair-10'); WORLD.gates.fair.test.problem(4); }); s = await st(p); await twin(p, s.P.bad === 'A' ? 'B' : 'A', good(s.P)); await press(p, 'pgo', 2); ok(/so it is a function/.test((await st(p)).note), 'the wrong machine is explained'); await twin(p, s.P.bad, s.P.reasons.find(r => !r.ok).id); await press(p, 'pgo', 2); ok(/not the reason/.test((await st(p)).note), 'so is the wrong reason'); await p.context().close();
    })(),
    (async () => { const p = await open(browser, url, 'try&fix&tier=low', { calm: 1, w: 390, h: 780 }); await play(p); await p.evaluate(() => WORLD.enter('fair')); const s = await st(p); await p.focus('.balls button'); await p.keyboard.press('Enter'); await p.evaluate(() => WORLD.run(.2)); ok((await out(p)).length === 2, 'reduced motion: the ball comes out at once'); await set(p, s.P.m, s.P.b); await p.focus('#pgo'); await p.keyboard.press('Enter'); await p.evaluate(() => WORLD.run(.5)); ok((await st(p)).state === 'won', 'one level by keyboard'); const w = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); ok(w[0] <= w[1], 'fits a phone ' + w); await p.context().close(); })()
  ]);
};
// a student with coins and a level: 600 levels' worth of lesson answers
const rich = o => `localStorage.getItem('sfa.g99') || localStorage.setItem('sfa.g99', ${JSON.stringify(JSON.stringify(o))})`;
CHECKS.shop = async (browser, url) => {
  const own = { xp: 9000, games: {}, got: {}, own: {}, les: {}, spent: 0, lvs: 30 }, prof = p => p.evaluate(() => { const P = SFA_AVATAR.profile(); return { spent: P.spent || 0, own: Object.keys(P.own), look: SFA_AVATAR.myLook(P, 'guest'), worn: WORLD.now.me.code, coins: +document.getElementById('coin').textContent }; }), tab = (p, k) => p.evaluate(k => { const t = [...document.querySelectorAll('#ward button')].find(b => b.textContent.trim().indexOf(k) >= 0); if (!t) throw new Error('no tab ' + k); t.click(); }, k), pick = (p, n) => p.evaluate(n => { const b = [...document.querySelectorAll('#ward .wdit')].find(q => q.querySelector('b') && q.querySelector('b').textContent === n); if (!b) throw new Error('no item ' + n); b.click(); }, n), settle = p => p.waitForFunction(() => { const W = WORLD.now; return SFA_AVATAR.encode(W.me.a.look) === W.me.code; });
  await Promise.all([
    (async () => {
      const p = await open(browser, url, 'try&fix&tier=low', { init: rich(own) }); await play(p); const a = await prof(p); ok(a.coins === 1800, 'coins to spend: ' + a.coins); await p.evaluate(() => { WORLD.go('shop'); WORLD.run(2); }); ok(await p.isVisible('#panel.shop .wdshop'), 'the shop opens');
      // the same items, prices and states as the 2D Wardrobe, in every group
      const same = await p.evaluate(() => { const d = document.createElement('div'); document.body.append(d); SFA_WARDROBE.mount(d, {}); const items = r => [...r.querySelectorAll('.wdit')].map(q => q.textContent.trim()).join('|'), n = document.querySelectorAll('#ward .wdg').length, bad = []; let count = 0; for (let i = 0; i < n; i++) { document.querySelectorAll('#ward .wdg')[i].click(); d.querySelectorAll('.wdg')[i].click(); const x = items(document.querySelector('#ward')), y = items(d); count += x.split('|').length; if (x !== y || !x) bad.push(i); } d.remove(); document.querySelectorAll('#ward .wdg')[0].click(); return { n, bad, count }; }); ok(same.n >= 9 && !same.bad.length && same.count > 300, 'the same as the Wardrobe ' + JSON.stringify(same));
      // trying on, putting back, buying once
      const pr = await p.evaluate(() => { const A = SFA_AVATAR, i = A.CAT.h.items.findIndex((q, i) => i && !q.u && !q.win && A.itemPrice('h', i) > 0 && A.itemPrice('h', i) < 300 && (q.lv || 0) < 8); return { i, n: A.CAT.h.items[i].n, c: A.itemPrice('h', i) }; }); await tab(p, 'Head'); const t0 = Date.now(); await pick(p, pr.n); await settle(p); ok(Date.now() - t0 < 2500, 'the 3D avatar tries it on quickly: ' + (Date.now() - t0) + ' ms'); let q = await prof(p); ok(await p.evaluate(i => WORLD.now.me.a.look.h === i, pr.i) && q.spent === 0 && q.look === a.look, 'trying on costs nothing');
      await p.evaluate(() => { const b = [...document.querySelectorAll('.wdbuy button')].find(b => b.textContent === 'Buy and wear'); for (let i = 0; i < 5; i++) b.click(); }); q = await prof(p); ok(q.spent === pr.c && q.own.join() === 'h' + pr.i && q.coins === 1800 - pr.c, 'five clicks buy it once ' + JSON.stringify([q.spent, pr.c, q.own, q.coins])); ok(await p.evaluate(i => SFA_AVATAR.decode(SFA_AVATAR.myLook(SFA_AVATAR.profile(), 'guest')).h === i, pr.i), 'and you wear it');
      // moods; a thing only tried on goes back when you leave
      await p.evaluate(() => [...document.querySelectorAll('.wdmood button')].find(b => /Fierce/.test(b.textContent)).click()); await settle(p); ok(await p.evaluate(() => WORLD.now.me.a.look.v === 1), 'moods work'); const other = await p.evaluate(h => { const A = SFA_AVATAR; return A.CAT.h.items.find((q, i) => i && i !== h && A.itemPrice('h', i) > 0 && !q.u && !q.win).n; }, pr.i); await tab(p, 'Head'); await pick(p, other); await settle(p); await press(p, 'pleave', .5); await settle(p); q = await prof(p); ok(q.worn === q.look && await p.evaluate(i => WORLD.now.me.a.look.h === i, pr.i), 'you leave in what you own');
      await p.goto(url + 'avatar.html'); const w = await p.evaluate(() => [SFA_AVATAR.profile().spent, Object.keys(SFA_AVATAR.profile().own).join()]); ok(w[0] === pr.c && w[1] === 'h' + pr.i, 'the Wardrobe agrees ' + w); await p.context().close();
    })(),
    (async () => { const p = await open(browser, url, 'try&fix&tier=low', { w: 390, h: 780 }); await play(p); await p.evaluate(() => { WORLD.go('plaza'); const W = WORLD.now; W.to(-4.2, -5.2, 0); W.step(-6, -7.4); W.run(3); }); ok(await p.isVisible('#panel.shop'), 'walking to the door opens it'); await p.evaluate(() => WORLD.run(2)); const png = await p.screenshot({ clip: { x: 40, y: 150, width: 300, height: 160 } }); ok(png.length > 20000, 'the 3D avatar shows above the shop on a phone: ' + png.length + ' bytes of picture'); const w = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); ok(w[0] <= w[1], 'fits a phone ' + w); await p.context().close(); })()
  ]);
};
CHECKS.party = async (browser, url) => {
  await Promise.all([
    (async () => {   // 20 XP short of level 4; one finished level pays 25
      const p = await open(browser, url, 'try&fix&tier=low', { init: rich({ xp: 0, xo: 1780, games: {}, got: {}, own: {}, les: {}, spent: 0, lvs: 3 }) }); await play(p); ok(await p.evaluate(() => document.getElementById('up').hidden && /Level 3/.test(document.getElementById('xpt').textContent)), 'no party without a new level'); await p.evaluate(() => WORLD.enter('sky')); let s = await st(p); await set(p, s.P.m, s.P.b); await press(p, 'pgo'); ok(await p.evaluate(() => document.getElementById('up').hidden), 'the party waits for the walk to end'); await p.evaluate(() => WORLD.run(14)); s = await st(p); ok(/\+5 coins/.test(s.note) && /\+25 XP/.test(s.note), 'the level says what it paid ' + s.note);
      const u = await p.evaluate(() => ({ on: !document.getElementById('up').hidden, t: document.getElementById('up').innerText, items: SFA_AVATAR.levelItems(4).map(o => o.it.n), f: document.activeElement.id })); ok(u.on && /Level 4/.test(u.t) && u.f === 'upgo', 'the party: ' + u.t); ok(!u.items.length || u.items.slice(0, 4).every(n => u.t.indexOf(n) >= 0), 'it lists what really opened'); await p.evaluate(() => WORLD.run(1.5)); ok(await p.evaluate(() => WORLD.now.me.lift > .8), 'the avatar rises'); await press(p, 'upgo', 1); ok(await p.evaluate(() => document.getElementById('up').hidden && !WORLD.now.busy && WORLD.now.me.lift === 0 && document.activeElement.id === 'pnext'), 'then on to the next level'); await press(p, 'pnext'); s = await st(p); await set(p, s.P.m, s.P.b); await press(p, 'pgo', 14); ok(await p.evaluate(() => document.getElementById('up').hidden), 'once for each level'); await p.context().close();
    })(),
    (async () => {   // stars, today's quests, reduced motion
      const p = await open(browser, url, 'try&fix&tier=low', { calm: 1, init: rich({ xp: 100, games: {}, got: {}, own: {}, les: {}, spent: 0, lvs: 1 }) }); await play(p); const c0 = await p.evaluate(() => +document.getElementById('coin').textContent); await p.evaluate(() => { for (let i = 0; i < 14; i++) { const W = WORLD.now, s = W.starAt[i]; W.to(s[0], s[2], 0); W.run(.2); } }); const r = await p.evaluate(() => [WORLD_SAVE.read().stars.length, document.getElementById('say').innerText, +document.getElementById('coin').textContent]); ok(r[0] === 14 && /golden trail/.test(r[1]) && r[2] === c0, 'fourteen stars, a golden trail and no coins ' + r);
      await p.click('#btoday'); ok(await p.isVisible('#today .q'), 'today’s quests are there'); await p.click('[data-q=show]'); ok(await p.evaluate(c => +document.getElementById('coin').textContent === c + 5 && !document.querySelector('[data-q=show]'), c0), 'and can be collected once'); await p.keyboard.press('Escape'); ok(await p.evaluate(() => document.getElementById('today').hidden), 'Escape closes it');
      const still = await p.evaluate(() => { const P = SFA_AVATAR.profile(); P.xp = 400; SFA_AVATAR.save(P); WORLD.party(WORLD.now); const y = []; for (let i = 0; i < 3; i++) { WORLD.run(1); y.push(WORLD.now.me.a.group.position.y + WORLD.now.me.g.rotation.y); } return [!document.getElementById('up').hidden, new Set(y).size]; }); ok(still[0] && still[1] === 1, 'reduced motion: a still party ' + still); await p.context().close();
    })()
  ]);
};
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
        W.to(0, 6, 0); W.step(0, 0); W.run(5); out.fountain = Math.hypot(M.x, M.z); W.to(20, -10, 0); W.step(70, -10); W.run(14); out.sea = W.land(M.x, M.z); W.to(-4, -5, 0); W.step(-8.2, -10.2); W.run(5); out.hut = Math.hypot(M.x + 8.2, M.z + 10.2); out.shop = !!W.act; WORLD.home();
        // a star, once
        const s = W.starAt[12]; W.to(s[0] + 3, s[2], 0); W.step(s[0], s[2]); W.run(2); out.star = [W.stars[12].visible, WORLD_SAVE.read().stars.join(), document.getElementById('star').textContent];
        W.to(-3 * .8, -15.4 * .8, 0); W.step(-3, -15.4); W.run(3); out.soon = say();
        WORLD.places.forEach(q => { WORLD.go(q.id); if (W.act) WORLD.home(); }); WORLD.go('light'); W.run(.2); out.go = Math.hypot(M.x + 31, M.z - 12.5); return out;
      });
      ok(r.left[0] < r.start[0] - 1, 'the left arrow walks left ' + r.left); ok(!r.lost.length && r.nstars === 14, 'stars out of reach: ' + r.lost); ok(!r.cut.length, 'places out of reach: ' + r.cut); ok(r.fountain > 2.5, 'walked into the fountain ' + r.fountain); ok(r.sea >= .02, 'walked into the sea ' + r.sea); ok(r.shop, 'the shop door opens the shop'); ok(r.hut > 3.2, 'walked into the shop ' + r.hut);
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
