/* Walk a Grade 2-3 module in a real browser, the way a student would (Playwright + Chromium).
   It signs in a dummy student, assigns the module, plays every screen, misses the first independent question on purpose
   with a wrong answer the detective can read, then opens the teacher report. Screenshots of every screen go to <shots>.
   Usage (serve the repo first: python3 -m http.server 8765):
     node g23/tools/walk.js <module> <adaptive|introduce|practice|assess> <shots-dir> [sid=d01] [minutes=15]
     env: G23_URL, G23_VP=1366x768, G23_TAG=<misconception tag> (miss on purpose with that misconception)
   Pass: no "STUCK", "missing clips: 0" (after narration), "errors: []". */
const { chromium } = require('playwright');
const [mod, mode, out, sid = 'd01', minutes = '15', keep] = process.argv.slice(2);
require('fs').mkdirSync(out, { recursive: true });
(async () => {
  const vp = (process.env.G23_VP || '1366x768').split('x').map(Number); const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: vp[0], height: vp[1] } }); const p = await ctx.newPage();
  const errs = [], missing = new Set(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  p.on('response', r => { if (/\.mp3$/.test(r.url()) && r.status() >= 400) missing.add(r.url().split('/').pop()); });
  await p.addInitScript(() => { window.speechSynthesis && (window.speechSynthesis.speak = () => {}); });
  await p.goto((process.env.G23_URL || 'http://localhost:8765/') + 'g23-teach.html'); await p.waitForTimeout(400);
  if (!keep) await p.evaluate(() => { G23Store.resetDemo(); G23Store.seed(); });
  const asg = await p.evaluate(([mod, mode, min, sid]) => { G23Store.signIn(sid); return G23Store.assign({ cls: (G23Store.student(sid) || {}).cls || 'DEMO2', module: mod, mode: mode, minutes: +min, sids: null, title: mod }).id; }, [mod, mode, minutes, sid]);
  await p.goto((process.env.G23_URL || 'http://localhost:8765/') + 'g23.html'); await p.waitForTimeout(800);
  console.log('landing:', (await p.locator('.g23-land').innerText()).split('\n').slice(0, 6).join(' | '));
  await p.goto((process.env.G23_URL || 'http://localhost:8765/') + 'g23.html?m=' + mod + '&asg=' + asg); await p.waitForTimeout(700);
  console.log('mode:', await p.evaluate(() => G23.mode()));
  await p.click('.g23-go'); await p.waitForTimeout(250);
  let n = 0, missed = false, log = [], scrolls = [];
  while (n < 90) {
    if (await p.locator('.g23-summary').count()) break;
    const sc = await p.evaluate(() => { const c = G23.cur(), s = c.sc; return { kind: s.kind || 'talk', sid: s.sid, ev: s.ev, predict: !!s.predict, probe: s.probe || null, ans: s.ans, choices: s.choices && s.choices.length, target: s.target, example: s.example, total: s.total, a: s.a, b: s.b, op: s.op || '+', sw: !!s.switch, tools: s.tools, say: s.say.split('¦')[0], sup: !!s.support }; });
    const tag = String(++n).padStart(2, '0') + '-' + sc.sid.replace(/\W/g, '_');
    // G23_TAG=<misconception>: miss the first independent question with an answer that triggers that tag (tests its probe and lesson)
    const TAG = process.env.G23_TAG || null; let tagV = null;
    if (TAG && !missed && sc.ev === 'independent') tagV = await p.evaluate((TAG) => { const s = G23.cur().sc; if (!s.detect) return null; if (s.kind === 'tool') { const c0 = G23.cur(), t = c0.tool, st0 = t.get(), ex = s.example || {}, cands = []; const T = (o) => { t.set(o); const st = t.get(); return !s.check(st) && (s.detect(st) || [])[0] === TAG; };
        if (ex.plates) { const n = ex.plates.length, tot = ex.plates.reduce((a, b) => a + b, 0); cands.push({ plates: [ex.plates[0] + 1].concat(ex.plates.slice(1, n - 1), [ex.plates[n - 1] - 1]) }); }
        if (ex.total != null && ex.rows == null) for (const d of [1, 2, 3, 4, -1, -2, -3]) cands.push({ total: ex.total + d });
        if (ex.rows != null) for (const d of [-2, -1, 1, 2]) { cands.push(Object.assign({}, ex, { rows: ex.rows + d })); cands.push(Object.assign({}, ex, { cols: ex.cols + d })); }
        if (ex.size != null) for (const d of [-1, 1]) cands.push(Object.assign({}, ex, { groups: ex.groups + d }));
        if (ex.a != null) for (const d of [-20, 20]) cands.push(Object.assign({}, ex, { a: ex.a + d })); // protractor angles
        if (ex.prot != null) cands.push(Object.assign({}, ex, { prot: { x: 30, y: 0, rot: 0 } })); // a protractor not lined up
        for (const c of cands) { try { if (T(c)) return 'TOOL'; } catch (e) {} }
        try { t.set(st0); } catch (e) {} return null; }
      if (s.kind === 'choose') { for (let i = 0; i < s.choices.length; i++) if (i !== s.ans && (s.detect(i) || [])[0] === TAG) return i; return null; } const a = s.ans, A = s.a || 0, B = s.b || 0, c = [a + 1, a - 1, a + 10, a - 10, a + 100, a - 100, A + B, Math.abs(A - B)]; for (let x = 0; x < 1000; x++) c.push(x); const cap = Math.pow(10, document.querySelectorAll('.dl-col').length || 3); for (const x of c) if (x >= 0 && x < cap && x !== a && (s.detect(x) || [])[0] === TAG) return x; return null; }, TAG);
    const wrongNow = TAG ? tagV !== null : (!missed && sc.ev === 'independent'); if (wrongNow) missed = true;
    await p.waitForTimeout(80); await p.screenshot({ path: out + tag + '.png', fullPage: true });
    if (sc.kind === 'choose') {
      if (sc.predict) await p.locator('.g23-choice').nth(1).click();
      else if (sc.probe) { const ci = await p.evaluate(([m, t]) => G23.mods[m].probes[t].confirm[0], [mod, sc.probe]); await p.locator('.g23-choice').nth(ci).click(); }
      else { if (wrongNow || sc.ev === 'guided') { await p.locator('.g23-choice').nth(wrongNow && tagV !== null ? tagV : (sc.ans + 1) % sc.choices).click(); await p.waitForTimeout(100); } if (await p.locator('.g23-next[hidden]').count()) await p.locator('.g23-choice').nth(sc.ans).click(); }
    } else if (sc.kind === 'explore' && await p.evaluate(() => { const a = G23.cur().sc.bt.allow; return !!a && a.add === false && a.remove; })) {
      // a take-away exploration: break blocks, then take away to reach the goal (real buttons)
      await p.locator('.bt-open:not([disabled])').last().click(); await p.waitForTimeout(100);
      const goal = await p.evaluate(() => { const g = G23.cur().sc.goal, c = G23.cur().bt.get(); for (let h = 0; h <= c.h; h++) for (let t = 0; t <= c.t; t++) for (let o = 0; o <= c.o; o++) if (g({ h, t, o, total: h * 100 + t * 10 + o })) return { h, t, o }; });
      for (let k = 0; k < 40 && await p.locator('.g23-next[hidden]').count(); k++) { const st = await p.evaluate(() => G23.cur().bt.get()); let did = false; for (const pl of ['h', 't', 'o']) if (st[pl] > goal[pl]) { await p.locator('.bt-col-' + pl + ' .bt-minus').click(); did = true; break; } if (!did) break; }
    } else if (sc.kind === 'explore') {
      for (let k = 0; k < 40 && await p.locator('.g23-next[hidden]').count(); k++) {
        const st = await p.evaluate(() => G23.cur().bt.get()); const goal = await p.evaluate(() => { const s = G23.cur().sc; return s.bt.links && s.goal({ h: 1, t: 4, o: 4, total: 144 }) ? 144 : null; });
        if (goal) { await p.locator('.bt-col-t .bt-plus').click(); continue; }
        if ((st.o >= 10 || st.t >= 10) && await p.locator('.bt-pack:not([disabled])').count()) { await p.locator('.bt-pack:not([disabled])').last().click(); await p.waitForTimeout(480); }
        else if (await p.locator('.bt-col-o .bt-plus').count()) await p.locator('.bt-col-o .bt-plus').click(); else break;
      }
    } else if (sc.kind === 'build') {
      if (wrongNow) await p.evaluate(() => G23.cur().bt.reset({ h: 0, t: 0, o: 1 }));
      else {
        const want = sc.target != null ? { h: Math.floor(sc.target / 100), t: Math.floor(sc.target / 10) % 10, o: sc.target % 10 } : sc.example;
        const tradesOnly = await p.evaluate(() => { const a = G23.cur().sc.bt.allow; return !!a && a.add === false && a.remove === false; });
        if (tradesOnly) { for (let k = 0; k < 6; k++) { const st = await p.evaluate(() => G23.cur().bt.get()); if (st.h === want.h && st.t === want.t && st.o === want.o) break; const b2 = (await p.locator('.bt-pack:not([disabled])').count()) ? '.bt-pack:not([disabled])' : '.bt-open:not([disabled])'; if (!(await p.locator(b2).count())) break; await p.locator(b2).first().click(); await p.waitForTimeout(480); } }
        else await p.evaluate((w) => G23.cur().bt.reset(w), want);
      }
      await p.click('.g23-check'); await p.waitForTimeout(450);
    } else if (sc.kind === 'tool') {
      // measurement tools: real button presses toward the goal (balance: add weights; jug: pour)
      const info = await p.evaluate(() => { const s = G23.cur().sc; return { tool: s.tool, kg: s.cfg.left && s.cfg.left.kg, goal: !!s.goal }; });
      if (info.tool !== 'balance' && info.tool !== 'jug') {
        // array, groups, bar and later tools: set the module's example state, then Check (goal tools record on change)
        if (!wrongNow) await p.evaluate(() => { const c = G23.cur(); if (c.sc.example) c.tool.set(c.sc.example); });
        if (wrongNow && tagV === 'TOOL') console.log('TOOL-TAG state:', JSON.stringify(await p.evaluate(() => { const g = G23.cur().tool.get(); delete g.log; return g; })));
        await p.waitForTimeout(150);
        if (await p.locator('.g23-check').count()) { await p.click('.g23-check'); await p.waitForTimeout(250); }
      } else if (wrongNow && tagV === 'TOOL') { } else if (wrongNow) { if (info.tool === 'balance') await p.locator('.bal-btn').first().click(); else await p.locator('.bal-btn').first().click(); }
      else if (info.tool === 'balance') { for (let k = 0; k < 30; k++) { const st = await p.evaluate(() => G23.cur().tool.get()); if (st.balanced) break; const sizes = await p.locator('.bal-btn:not(.back):not([disabled])').allInnerTexts(); const need = st.left - st.right; let pick = sizes.map(t => +t.replace(/\D/g, '')).filter(w => w <= need).sort((a, b) => b - a)[0]; if (!pick) break; await p.locator('.bal-btn', { hasText: '+ ' + pick + ' kg' }).click(); } }
      else { for (let k = 0; k < 12; k++) { const ok = await p.evaluate(() => { const c = G23.cur(); return c.sc.goal ? c.sc.goal(c.tool.get()) : c.sc.check(c.tool.get()); }); if (ok) break; await p.locator('.bal-btn').first().click(); } }
      if (!info.goal && (info.tool === 'balance' || info.tool === 'jug') && await p.locator('.g23-check').count()) { await p.click('.g23-check'); await p.waitForTimeout(250); }
    } else if (sc.kind === 'ways') {
      const t = sc.total, h = Math.floor(t / 100), te = Math.floor(t / 10) % 10, o = t % 10;
      for (const w of [{ h, t: te, o }, { h: h - 1, t: te + 10, o }, { h, t: te - 1, o: o + 10 }]) { await p.evaluate((w) => G23.cur().bt.reset(w), w); await p.click('.g23-check'); await p.waitForTimeout(150); if (!(await p.locator('.g23-check').count())) break; }
    } else if (sc.kind === 'dial' || sc.kind === 'solve') {
      let v = sc.ans;
      if (wrongNow && tagV !== null) v = tagV; else if (wrongNow) v = await p.evaluate(() => { const s = G23.cur().sc, a = s.ans; const c = [a - 100, a - 10, a + 1, a % 100, a + 100, Math.abs((s.a || 0) - (s.b || 0)), (Math.floor((s.a || 0) / 10) + Math.floor((s.b || 0) / 10)) * 10 + ((s.a || 0) % 10 + (s.b || 0) % 10) % 10]; c.push(-a, a + 2, a - 2); for (const x of c) { if (Math.abs(x) < 1000 && (x >= 0 || (s.dial && s.dial.signed)) && x !== a && s.detect && s.detect(x)[0] && s.detect(x)[0] !== 'slip') return x; } return (a + 100) % 1000; });
      // use the number line like a student who jumps tens then ones (observed strategy), unless missing on purpose
      if (sc.kind === 'solve' && !wrongNow && (sc.tools == null || sc.tools.indexOf('line') >= 0) && (sc.sw || n % 2)) {
        await p.locator('.g23-toolbtn', { hasText: 'number line' }).click();
        const sg = sc.op === '-' ? '−' : '+', has100 = await p.locator('.gl-btn', { hasText: new RegExp('^\\' + (sc.op === '-' ? '−' : '+') + '100$') }).count();
        let rest = sc.b;
        if (has100) for (; rest >= 100; rest -= 100) await p.locator('.gl-btn', { hasText: new RegExp('^' + (sc.op === '-' ? '−' : '\\+') + '100$') }).click();
        for (; rest >= 10; rest -= 10) await p.locator('.gl-btn', { hasText: new RegExp('^' + (sc.op === '-' ? '−' : '\\+') + '10$') }).click();
        for (; rest >= 1; rest -= 1) await p.locator('.gl-btn', { hasText: new RegExp('^' + (sc.op === '-' ? '−' : '\\+') + '1$') }).click();
      }
      if (sc.ev === 'guided' && !wrongNow) { await p.click('.g23-check'); await p.waitForTimeout(80); }
      const places = await p.locator('.dl-col:not(.dl-signcol)').count(), vv = sc.sw ? sc.ans : v, digits = String(Math.abs(vv)).padStart(places, '0').split('').map(Number);
      if (await p.locator('.dl-sign').count()) { const neg = (await p.locator('.dl-sign').innerText()).trim() !== '+'; if (neg !== (vv < 0)) await p.locator('.dl-sign').click(); }
      if (sc.sw) { // answer mentally first, then a different way: blocks traded
        await p.evaluate(() => { [].forEach.call(document.querySelectorAll('.g23-toolarea'), (x) => x.innerHTML = ''); });
      }
      for (let i = 0; i < places; i++) { await p.locator('.dl-col:not(.dl-signcol)').nth(i).locator('.dl-num').click(); await p.locator('.dl-col:not(.dl-signcol)').nth(i).locator('.dl-pad button').nth(digits[i]).click(); }
      await p.click('.g23-check'); await p.waitForTimeout(250);
      if (sc.sw && await p.locator('.g23-check').count()) { await p.locator('.g23-toolbtn', { hasText: 'blocks' }).click(); await p.waitForTimeout(100); await p.evaluate((ans) => G23.cur().bt.reset({ h: Math.floor(ans / 100), t: Math.floor(ans / 10) % 10, o: ans % 10 }), sc.ans); await p.click('.g23-check'); await p.waitForTimeout(250); }
      if (await p.locator('.g23-choices .g23-choice:not([disabled])').count() && sc.kind === 'solve') await p.locator('.g23-choices .g23-choice').first().click();
    } else if (sc.kind === 'mynotes') {
      for (let k = 0; k < 30 && await p.locator('.g23-chip:not([disabled])').count(); k++) { await p.locator('.g23-chip:not([disabled])').first().click(); await p.waitForTimeout(60); }
    }
    // no scrolling: the whole lesson screen must fit the window
    await p.waitForTimeout(120); const over = await p.evaluate(() => Math.round(document.documentElement.scrollHeight - window.innerHeight)); if (over > 2) scrolls.push(tag + ' +' + over + 'px');
    const fb = await p.locator('.g23-fb').innerText();
    log.push(tag + ' ' + sc.kind + (sc.probe ? ' [FOLLOW-UP ' + sc.probe + ']' : '') + (sc.sup ? ' [support]' : '') + (wrongNow ? ' [MISSED ON PURPOSE]' : '') + ' | ' + sc.say.slice(0, 50) + ' | ' + fb.slice(0, 60));
    await p.screenshot({ path: out + tag + '-done.png', fullPage: true });
    if (await p.locator('.g23-next[hidden]').count()) { log.push('STUCK on ' + tag); break; }
    await p.click('.g23-next'); await p.waitForTimeout(150);
  }
  console.log(log.join('\n'));
  await p.screenshot({ path: out + 'zz-summary.png', fullPage: true });
  const E = await p.evaluate(() => { const e = G23.evidence(); return { cat: e.category.label, dims: Object.fromEntries(Object.entries(e.dims).map(([k, v]) => [k, v.status])), mis: e.mis.map(m => m.tag + ':' + m.status), claims: e.claims.filter(c => c.status !== 'unassessed').map(c => c.id + ':' + c.status) }; });
  console.log('evidence:', JSON.stringify(E));
  await p.goto((process.env.G23_URL || 'http://localhost:8765/') + 'g23-report.html?a=' + asg); await p.waitForTimeout(900);
  console.log('report cards:', (await p.locator('.rp-cards').innerText()).replace(/\n/g, ' '));
  console.log('decision:', (await p.locator('.rp-decide').first().innerText()).replace(/\n/g, ' | ').slice(0, 300));
  await p.screenshot({ path: out + 'zz-report.png', fullPage: true });
  console.log('scrolling screens (' + vp.join('x') + '):', scrolls.length, scrolls.slice(0, 12).join(', '));
  console.log('screens:', n, '| missing clips:', missing.size, '| errors:', errs);
  await b.close();
})();
