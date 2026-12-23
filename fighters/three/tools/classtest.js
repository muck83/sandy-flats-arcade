/* The 3D picture inside the real pages, in a headless browser.   node tools/classtest.js practice|picker|team|live|livetag|glory|ultimate|phone|fallback [pictures folder]   team also takes [seed] [four fighters]
   The engine is stepped to keep up with the clock (software drawing is far too slow), and only drawn for the pictures. */
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const R = path.join(__dirname, '../../..'), what = process.argv[2] || 'practice', out = process.argv[3];
const T = { js: 'text/javascript', html: 'text/html', css: 'text/css', json: 'application/json' };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(R, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream' }); r.end(b); }); }).listen(0);
  const at = 'http://localhost:' + srv.address().port + '/', b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const c = await b.newContext({ viewport: { width: 1000, height: 620 } }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', m => { if (/error|warning/.test(m.type()) && !/GL Driver|deprecated|ERR_|Failed to load|GPU stall/.test(m.text())) errs.push(m.text()); });
  const drive = () => p.evaluate(() => { if (window.__drv) return; let t = performance.now(); GAME.start = () => {}; GAME.stop(); window.__log = []; const a = GAME.attack; GAME.attack = (w, k, s) => { if (!s) __log.push(w + ' ' + k); return a(w, k, s); };
    window.__drv = setInterval(() => { const n = performance.now(); let d = window.hold ? 0 : Math.min(1.5, (n - t) / 1000); t = n; while (d > 0) { GAME.step(Math.min(d, 1 / 30)); d -= 1 / 30; } }, 30); });
  const ready = () => p.waitForFunction(() => window.SFA_3D && SFA_3D.active() && document.querySelector('.sfr3'), null, { timeout: 60000 }).then(() => p.waitForTimeout(100)).then(drive);
  const snap = async n => { if (!out) return; await p.evaluate(() => { window.hold = 1; GAME.step(1 / 60); GAME.draw(); }); await p.screenshot({ path: path.join(out, what + '-' + n + '.png'), timeout: 60000 }); await p.evaluate(() => { window.hold = 0; }); };
  try {
    if (what === 'practice' || what === 'picker') {
      await p.goto(at + 'fighters.html?practice&3d=force&test=1&seed=5'); await ready(); await p.waitForTimeout(1200); await snap('picker');
      if (what === 'practice') {
        await p.click('#ffGo'); await p.waitForTimeout(300); await ready(); let n = 0;
        for (let k = 0; k < 60; k++) { const a = await p.evaluate(() => window.__ffq); if (a == null) { await p.waitForTimeout(300); if (await p.$('.ffresult, .ffwait')) break; continue; } n++;
          await p.evaluate(v => { const s = String(v); for (const ch of s) document.dispatchEvent(new KeyboardEvent('keydown', { key: ch, bubbles: true })); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); }, a); await p.waitForTimeout(1500); if (k === 2 || k === 5 || k === 8) await snap('q' + k); }
        await p.waitForTimeout(3500); await snap('end'); console.log('answers', n);
      }
    }
    if (what === 'team') { // a whole Tag team fight from the real team rules, through the real director
      const html = fs.readFileSync(R + '/fighters.html', 'utf8'), tags = html.match(/<script src="[^"]+"><\/script>/g).filter(t => !/sfa-|config/.test(t)).join('\n');
      await p.route('**/teamtest.html*', r => r.fulfill({ contentType: 'text/html', body: '<meta charset="utf-8"><link rel="stylesheet" href="fighters/fighters.css"><body style="margin:0"><div id="bx" style="width:900px"><canvas></canvas></div>' + tags }));
      await p.goto(at + 'teamtest.html?3d=force'); const seed = +process.argv[4] || 3;
      await p.evaluate(([seed, keys]) => {
        const T = SFA_TEAM || SFA_FIGHT_TEAM, st = window.st = SFA_RIG.stage(document.querySelector('canvas'), { hud: 'mini', team: true }), P = SFA_PACKS.integers, q = i => P.quiz(1, i);
        const d = window.dir = SFA_RIG.teamDirector(st, { key: k => k.k, name: k => k.n, call: T.callText });
        let x = seed * 7919; const r = () => (x = x * 48271 % 2147483647) / 2147483647;
        const log = (act) => { let t = 0, l = [], i = 0; for (;;) { const ms = 1500 + r() * 2500; t += ms + 100; if (t > 74000) break; l.push([i++, r() < .85 ? 1 : 0, Math.round(t), Math.round(ms)]); } return l; };
        window.F4 = { A: [log(), log()], B: [log(), log()], first: { A: 0, B: 0 } }; window.T4 = T; window.q4 = q;
        const L = window.F4; L.A[0].push(['call', 'help', 6000]); L.A[1].push(['tag', 7000]); L.B[1].push(['tag', 12000]);
        for (let k = 15000; k < 34000; k += 500) L.A[0].push(['tt', k]);
        for (let k = 15500; k < 45000; k += 700) { L.A[0].push(['tq', 0, 1, 1, k]); L.A[1].push(['tq', 0, 2, 1, k + 2000]); }
        d.jump(T.simulate(L, q, 0), 0, ((K, N) => ({ A: [0, 1].map(i => ({ k: K[i], n: N[i] })), B: [2, 3].map(i => ({ k: K[i], n: N[i] })) }))(keys.split(','), ['You', 'Sam', 'Ada', 'Lee'])); d.you('A', 0); st.clock(75);
      }, [seed, process.argv[5] || 'kes,bea,vee,moss']);
      await ready(); if (out) { await p.evaluate(() => GAME.draw()); await snap('start'); }
      await p.evaluate(() => { const s0 = performance.now(); window.kinds = {}; window.tick = setInterval(() => { const t = performance.now() - s0; if (window.hold) return; const s = T4.simulate(F4, q4, t); s.events.forEach(e => kinds[e.move + e.team + e.at] = e.move); dir.feed(s, t); window.simNow = s; st.clock((75000 - t) / 1000);
        const now = { tag: /TAG!/, hit: /TAG HIT/, combo: /COMBO/, sig: /TAG TEAM!/ }; }, 50); });
      let seen = {}, end = Date.now() + 62000, over = 0;
      while (Date.now() < end) {
        const c = await p.evaluate(() => ({ c: document.querySelector('.sfr-call.go') && document.querySelector('.sfr-call').textContent, ko: !!(window.simNow && simNow.ko), q: st.stats().team.question, busy: st.busy() }));
        const n = c.q ? 'question' : (c.c || '').replace(/\W/g, ''); if (n && !seen[n]) { seen[n] = 1; if (out) { await p.waitForTimeout(n === 'question' ? 900 : 350); await snap(n); } }
        if (c.ko && !c.busy && over++ > 12) break; await p.waitForTimeout(120);
      }
      await snap('end'); const v = await p.evaluate(() => { const c = {}; Object.values(kinds).forEach(m => c[m] = (c[m] || 0) + 1); return { events: c, seen: null, sim: [simNow.hp, simNow.ko, simNow.active], stage: st.stats() }; }); console.log(JSON.stringify(v), Object.keys(seen).join());
    }
    if (what === 'live' || what === 'livetag') { // a board and students in one browser (?local); the board and the first student in 3D
      const tag = what === 'livetag', who = [['Ana', 'bea'], ['Teo', 'vee']].concat(tag ? [['Iris', 'moss'], ['Omar', 'rho']] : []);
      await c.addInitScript(() => { try { sessionStorage.setItem('sfa.teacher.ok', '1'); } catch (e) {} });
      await p.goto(at + 'fighters.html?host&local&3d=force'); await p.click('#sgo'); await p.waitForSelector('.ffh-pin'); if (tag) await p.click('[data-mode=tag]');
      const pin = (await p.textContent('.ffh-pin')).trim(), S = [];
      for (const [n, k] of who) { const g = await c.newPage(); g.on('pageerror', e => errs.push(n + ': ' + e.message)); S.push(g); await g.goto(at + 'fighters.html?local&pin=' + pin + '&name=' + n + '&3d=' + (n === 'Ana' ? 'force' : 0)); await g.click('#ffJoin'); await g.waitForSelector('.ffpick[data-key=' + k + ']'); await g.click('.ffpick[data-key=' + k + ']'); await g.click('#ffReady'); }
      await p.bringToFront(); await p.waitForTimeout(400); await p.click('.ffh-start'); await p.waitForTimeout(600);
      if (tag) { const b = await p.$('.ffh-fight'); if (b) await b.click(); }
      await ready(); console.log('board in 3D', await p.evaluate(() => document.querySelector('.ffh-stagebox .sfr3') ? 'yes' : 'no'));
      const me = S[0]; await me.waitForSelector('.sfr3', { timeout: 40000 }); console.log('student in 3D');
      const play = setInterval(() => S.forEach((g, i) => g.evaluate(i => { if (Math.random() < .5 + i * .06 && window.__ffq != null) { for (const ch of String(__ffq)) document.dispatchEvent(new KeyboardEvent('keydown', { key: ch, bubbles: true })); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); } }, i).catch(() => {})), 1100);
      const t0 = Date.now(); let shots = 0; while (Date.now() - t0 < 50000) { await p.waitForTimeout(3000); if (shots++ === 3) { await snap('board'); if (out) await me.screenshot({ path: path.join(out, what + '-student.png') }); } if (await S[0].$('.ffresult')) break; }
      clearInterval(play); await p.waitForTimeout(3500); await snap('boardend'); if (out) await me.screenshot({ path: path.join(out, what + '-studentend.png') });
      const st = await S[0].evaluate(() => ({ r: document.querySelector('.ffresult') && document.querySelector('.ffresult').innerText.replace(/\s+/g, ' '), three: !!document.querySelector('.sfr3') })); console.log('student', JSON.stringify(st));
    }
    if (what === 'fallback') { // every way 3D can be missing or go wrong: the pixel fight must always be there
      const say = (n, ok) => console.log((ok ? 'ok   ' : 'FAIL ') + n), three = g => g.evaluate(() => !!document.querySelector('.sfr3')), px = g => g.evaluate(() => { const c = document.querySelector('.sfr>canvas'); return getComputedStyle(c).visibility === 'visible' && !document.querySelector('.sfr-3d'); });
      await p.goto(at + 'fighters.html?practice&test'); await p.waitForTimeout(1500); say('no graphics card: pixels', await px(p) && !(await three(p)));
      const rc = await b.newContext({ reducedMotion: 'reduce' }), r = await rc.newPage(); await r.goto(at + 'fighters.html?practice&3d=force'); await r.waitForTimeout(1500); say('reduced motion: pixels', await px(r) && !(await three(r))); await rc.close();
      const g = await c.newPage(); await g.route('**/mesh/bob.*', q => q.abort()); await g.goto(at + 'fighters.html?practice&3d=force&test'); await g.waitForTimeout(3000); say('a fighter will not load: pixels', await px(g)); await g.close();
      await p.goto(at + 'fighters.html?practice&3d=force&test&seed=5'); await ready(); await p.click('#ffGo'); await p.waitForTimeout(500); await p.waitForFunction(() => window.__ffq != null, null, { timeout: 9000 });
      for (let k = 0; k < 3; k++) { await p.evaluate(() => { for (const ch of String(__ffq)) document.dispatchEvent(new KeyboardEvent('keydown', { key: ch, bubbles: true })); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); }); await p.waitForTimeout(1300); }
      say('in 3D before the crash', await three(p)); const bars = () => p.evaluate(() => document.querySelectorAll('.sfr-r .sfr-hp i:not(.gone)').length);
      await p.evaluate(() => document.querySelector('.sfr3').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()); await p.waitForTimeout(700); const n0 = await bars(); say('graphics crash mid-fight: pixels take over', await px(p) && !(await three(p)));
      for (let k = 0; k < 9; k++) { await p.evaluate(() => { if (__ffq == null) return; for (const ch of String(__ffq)) document.dispatchEvent(new KeyboardEvent('keydown', { key: ch, bubbles: true })); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); }); await p.waitForTimeout(1300); }
      say('and the fight goes on (' + n0 + ' to ' + await bars() + ' bars)', await bars() < n0); if (out) await p.screenshot({ path: path.join(out, 'fallback.png') });
      console.log('errors', errs.filter(e => !/pixel fighters from here|3D: Failed/.test(e)).slice(0, 5)); await b.close(); srv.close(); return;
    }
    if (what === 'glory' || what === 'ultimate' || what === 'phone') {
      if (what === 'phone') await p.setViewportSize({ width: 390, height: 844 });
      await p.goto(at + (what === 'glory' ? 'fighters.html?glory&local&3d=force&jump=6' : what === 'phone' ? 'fighters.html?practice&3d=force&test' : 'ultimate.html?local&3d=force')); if (what !== 'ultimate') { await ready(); await snap('1'); }
      if (what === 'ultimate') { await p.waitForTimeout(1500); await p.screenshot({ path: path.join(out, 'ultimate-home.png') }); await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(b => /fight|start|bob/i.test(b.textContent)); x.click(); }); await ready(); await p.waitForTimeout(700); await snap('1'); }
      else { await p.waitForSelector('#ffGo:not([disabled])'); await p.click('#ffGo'); await p.waitForTimeout(1300); await snap('2'); await p.waitForFunction(() => window.__ffq != null, null, { timeout: 15000 });
        for (let k = 0; k < 14; k++) { await p.evaluate(() => { if (__ffq == null) return; const o = document.querySelectorAll('.ffchoices button, .ffopt'); if (o.length) return o[__ffq].click(); for (const ch of String(__ffq)) document.dispatchEvent(new KeyboardEvent('keydown', { key: ch, bubbles: true })); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); }); await p.waitForTimeout(1200); if (k === 6) await snap('3'); }
        await p.waitForTimeout(5000); await snap('4'); }
      console.log('sideways scroll', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
    }
    console.log(await p.evaluate(() => JSON.stringify({ log: window.__log, hp: [...document.querySelectorAll('.sfr-plate')].map(e => e.querySelectorAll('.sfr-hp i:not(.gone)').length * 5), hpGame: GAME.F.A && [GAME.F.A.key, GAME.F.A.hp, GAME.F.B.key, GAME.F.B.hp], res: window.__ffResults })));
  } catch (e) { console.log('STOPPED', e.message.split('\n')[0]); await p.screenshot({ path: (out || '/tmp') + '/stopped.png' }).catch(() => {}); }
  console.log('errors', errs.slice(0, 6)); await b.close(); srv.close();
})();
