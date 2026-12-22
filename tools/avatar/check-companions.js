/* Companions, checked in a browser: they move in the big views, react, and carry on through a redraw
   (run by check.js: node tools/avatar/check.js companions) */
'use strict';
var assert = require('assert/strict');

module.exports = async function (T) {
  // a visitor (not signed in) wearing pet number p
  async function open(file, pet, opt, more) {
    var p = await T.page({ width: 1200, height: 900 }, opt);
    await p.addInitScript(function (o) {
      if (!localStorage.getItem('sfa.g99')) localStorage.setItem('sfa.g99', JSON.stringify(Object.assign({ xp: 5000, games: {}, got: {}, own: {}, les: {}, spent: 0, look: '01100000' + o.pet.toString(36), lx: '' }, o.more)));
    }, { pet: pet, more: more || {} });
    await p.goto(T.url + '/' + file); await p.waitForSelector('svg.av .avco', { state: 'attached' }); return p;
  }
  function drawn(p, q) { return p.evaluate(function (q) { return [].map.call(document.querySelectorAll(q + ' .avcoi'), function (g) { return g.innerHTML; }).join(''); }, q); }
  async function moves(p, q, ms) { var a = await drawn(p, q); await p.waitForTimeout(ms || 400); return a !== await drawn(p, q); }
  // where it is: the middle of what shows of it, on the page
  function spot(p) { return p.evaluate(function () { var r = [].map.call(document.querySelectorAll('.wdav .avcoi'), function (g) { return g.getBoundingClientRect(); }).filter(function (b) { return b.width; })[0]; return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }); }
  function reacting(p) { return p.evaluate(function () { return /\bavr-/.test(document.querySelector('.wdav svg').getAttribute('class')); }); }

  async function wardrobe() {
    var p = await open('avatar.html', 10); await p.waitForTimeout(2400);
    assert.ok(await moves(p, '.wdav'), 'the fox moves'); assert.equal(await moves(p, '.wdgrid'), false, 'shop pictures stay still');
    // tapping the avatar: both react
    var b = await (await p.$('.wdav')).boundingBox(); await p.mouse.click(b.x + b.width / 2, b.y + b.height * .55); assert.equal(await reacting(p), true);
    assert.ok(await p.evaluate(function () { return SFA_COMPANIONS._now().joined; }), 'the fox joins in'); await p.waitForTimeout(1100);
    // tapping the fox: only the fox
    var a = await spot(p); await p.mouse.click(a.x, a.y); assert.equal(await reacting(p), false, 'only the fox reacts');
    var far = 0; for (var i = 0; i < 15; i++) { await p.waitForTimeout(100); var c = await spot(p); far = Math.max(far, Math.hypot(a.x - c.x, a.y - c.y)); } assert.ok(far > 20, 'it set off, but only ' + far);
    // a redraw while it is walking: it carries on from there, with one loop
    var jumps = await p.evaluate(async function () {
      function at() { return SFA_COMPANIONS._now().at; }
      var o = [], last = at(), was = performance.now(); for (var i = 0; i < 24; i++) { if (i % 6 === 2) document.querySelectorAll('.wdg')[i / 6 | 0].click(); await new Promise(requestAnimationFrame); var n = at(), now = performance.now(); o.push(Math.hypot(n.x - last.x, n.y - last.y) - (now - was) * .11); last = n; was = now; } /* it trots at under 110 a second */ return Math.max.apply(null, o);
    });
    assert.ok(jumps < 12, 'it jumped ' + jumps); assert.equal(await p.evaluate(function () { return SFA_COMPANIONS._now().n; }), 1, 'one companion is running');
    assert.match(await p.innerText('.wdg:nth-child(7)'), /Friends/); await p.click('.wdg:nth-child(7)'); assert.match(await p.innerText('.wdtabs'), /Companion/);
    // changing pet changes who is there
    await p.click('.wdit:has-text("Goldfish")'); await p.waitForTimeout(100); assert.match(await drawn(p, '.wdav'), /🐠/); await p.evaluate(function () { document.querySelector('.wdav').scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(300); assert.ok(await moves(p, '.wdav'));
  }
  async function away() {   // off screen it stops, back on screen it goes on
    var p = await open('avatar.html', 27); await p.waitForTimeout(2300); await p.setViewportSize({ width: 390, height: 500 }); await p.waitForTimeout(300);
    await p.evaluate(function () { document.querySelector('.wdme').style.position = 'static'; scrollTo(0, 1500); }); await p.waitForTimeout(400);
    assert.equal(await moves(p, '.wdav'), false, 'it rests off screen'); await p.evaluate(function () { document.querySelector('.wdav').scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(300); assert.ok(await moves(p, '.wdav'));
  }
  async function home() {
    var p = await T.page({ width: 1200, height: 900 });
    await p.addInitScript(function () {
      function put(k, v) { localStorage.setItem('sfa.' + k, JSON.stringify(v)); }
      put('sync.cred', { kind: 'code', code: 'ABC123' }); put('sync.me', { sid: '1', name: 'Test, Sam' }); put('sync.sid', '1');
      put('g99', { xp: 5000, games: {}, got: {}, own: { p48: 1 }, les: {}, spent: 0, look: '0110000000', lx: '' });
      var P = JSON.parse(localStorage.getItem('sfa.g99')); P.look = '01100000r'; localStorage.setItem('sfa.g99', JSON.stringify(P));
    });
    await p.goto(T.url + '/index.html#me'); await p.waitForSelector('.hm-av .avco', { state: 'attached' }); await p.waitForTimeout(600); assert.ok(await moves(p, '.hm-av'), 'the owl moves on the front page');
    // the whole card is a link, the pet too: a mouse click on it opens the Wardrobe
    var o = await p.evaluate(function () { var r = document.querySelector('.hm-av .avco-f .avcoi').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    await p.mouse.move(o.x, o.y); await p.mouse.down(); await p.waitForTimeout(90); await p.mouse.up(); await p.waitForURL(/avatar\.html/, { timeout: 4000 });
  }
  async function swing() {   // Swing set turns about the same point with a snake on as without
    async function wide(pet) {
      var p = await open('avatar.html', pet, null, { own: { p27: 1 }, lx: '0000000p00000' }); await p.waitForTimeout(300);
      return p.evaluate(async function () { var lo = 1e9, hi = -1e9; for (var t = performance.now(); performance.now() - t < 3600;) { await new Promise(requestAnimationFrame); var b = document.querySelector('.wdav .avft.l').getBoundingClientRect(); lo = Math.min(lo, b.x); hi = Math.max(hi, b.x); } return hi - lo; });
    }
    var w = await Promise.all([wide(23), wide(27)]); assert.ok(w[0] > 10 && Math.abs(w[0] - w[1]) < 6, 'it swings ' + w);
  }
  async function calm() {
    var p = await open('avatar.html', 9, { reducedMotion: 'reduce' }); await p.waitForTimeout(500); assert.equal(await moves(p, '.wdav', 800), false);
    var b = await (await p.$('.wdav')).boundingBox(); await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2); assert.equal(await moves(p, '.wdav', 500), false);
    assert.equal(await p.evaluate(function () { return document.querySelector('.wdav').getAnimations({ subtree: true }).length; }), 0);
  }
  async function dance() {   // a perched owl stays on a jumping avatar
    var p = await open('avatar.html', 27, null, { own: { j9: 1 }, lx: '0000000900000' }); await p.waitForTimeout(700);
    var far = await p.evaluate(async function () {
      var lo = 1e9, hi = -1e9; for (var t = performance.now(); performance.now() - t < 1500;) { await new Promise(requestAnimationFrame); var o = document.querySelector('.wdav .avco-f .avcoi').getBoundingClientRect(), b = document.querySelector('.wdav .avbod').getBoundingClientRect(), d = (o.bottom - b.bottom) / b.height; lo = Math.min(lo, d); hi = Math.max(hi, d); } return hi - lo;
    });
    assert.ok(far < .06, 'the owl and the avatar drift apart: ' + far);
  }
  await Promise.all([wardrobe(), away()]); await Promise.all([home(), calm(), dance(), swing()]);
};
