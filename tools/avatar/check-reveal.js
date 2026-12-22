/* The big reveal, checked in a browser with a pretend results server (run by check.js: node tools/avatar/check.js reveal) */
'use strict';
var assert = require('assert/strict');

// a signed-in student with this profile. opt.wait: the server's totals come this many ms late (its other answers at most 200); opt.fail: it never answers
async function student(T, profile, opt, w) {
  opt = opt || {};
  var p = await T.page({ width: w || 1200, height: 900 }, opt.context);
  await p.addInitScript(function (P) {
    if (sessionStorage.getItem('set')) return;
    sessionStorage.setItem('set', 1);
    function put(k, v) { localStorage.setItem('sfa.' + k, JSON.stringify(v)); }
    put('sync.cred', { kind: 'code', code: 'ABC123' }); put('sync.me', { sid: '1', name: 'Test, Sam' }); put('sync.sid', '1'); put('g99', P);
  }, profile);
  await p.route(/script\.google\.com/, async function (r) {
    var op = ''; try { op = JSON.parse(r.request().postData()).op; } catch (e) { }
    if (opt.wait) await new Promise(function (ok) { setTimeout(ok, op === 'mine' ? opt.wait : Math.min(opt.wait, 200)); });
    if (opt.fail) { r.abort().catch(function () { }); return; }
    var more = op === 'mine' ? { games: [] } : op === 'myAnswers' ? { answers: {} } : {};
    r.fulfill({ contentType: 'text/plain', body: JSON.stringify(Object.assign({ ok: true }, more)) }).catch(function () { });
  });
  return p;
}
function saved(p) { return p.evaluate(function () { return SFA_AVATAR.profile(); }); }
function look(p) { return p.evaluate(function () { return SFA_AVATAR.decode(SFA_AVATAR.myLook(SFA_AVATAR.profile(), '1')); }); }
function texts(p, q) { return p.$$eval(q, function (b) { return b.map(function (x) { return x.textContent; }); }); }
var RICH = { xp: 5000, games: {}, got: {}, own: {}, les: {}, spent: 0 };   // 1,000 coins
function rich(ef, more) { return Object.assign({}, RICH, { ef: Object.assign({ sn: { a: 0, g: 0, p: 0, rs: {} } }, ef) }, more); }
async function wizard(p, twice) {
  await p.click('.wdg:has-text("Head")'); await p.click('.wdit:has-text("Wizard hat")');
  if (twice) await p.dblclick('text=Buy and wear'); else await p.click('text=Buy and wear');
}

module.exports = async function (T) {
  var url = T.url + '/avatar.html';

  async function buying() {
    var p = await student(T, RICH); await p.goto(url); await p.waitForSelector('.wdmood'); await p.waitForTimeout(500);
    await p.click('.wdmood button:has-text("Cute")'); await wizard(p, true);
    await p.waitForTimeout(450); assert.ok(await p.$('.rv.on'), 'a double click does not skip it'); assert.equal((await p.$$('.rv')).length, 1);
    var txt = await p.innerText('.rv'); assert.match(txt, /Wizard hat/i); assert.match(txt, /Rare/i);
    assert.deepEqual(await texts(p, '.rv button'), ['Nice!']);
    assert.equal(await p.evaluate(function () { var t = document.getElementById('sfaToast'); return !!t && !t.hidden; }), false, 'no toast as well');
    assert.equal((await saved(p)).spent, await p.evaluate(function () { return SFA_AVATAR.itemPrice('h', 7); }), 'paid once');
    assert.equal((await look(p)).h, 7);
    await p.waitForSelector('.rv:not(.on)');
    await p.keyboard.press('Escape'); assert.equal(await p.$('.rv'), null);
    assert.ok(await p.evaluate(function () { return !!document.activeElement.closest('.wd'); }), 'focus goes back to the Wardrobe');
    // words and name colours show on the profile card
    await p.click('.wdg:has-text("Card")'); await p.click('.wdit:has-text("Graph Wizard")'); await p.click('text=Buy and wear');
    await p.waitForSelector('.rv .pfc'); assert.match(await p.innerText('.rv .pfc'), /Graph Wizard/); await p.waitForTimeout(450); await p.click('.rv button');
    await p.click('.wdtab:has-text("Name")'); await p.click('.wdit:nth-child(2)'); await p.click('text=Buy and wear');
    await p.waitForSelector('.rv .pfc .avn1'); await p.waitForTimeout(450); await p.click('.rv button');
  }

  async function one() {
    var p = await student(T, rich({ qd: 3 }, { seenU: ['p34'] }), {}, 390); await p.goto(url); await p.waitForSelector('.rv');
    assert.match(await p.innerText('.rvn'), /Victory dance/i);
    await p.click('.rv button:has-text("Later")'); assert.equal((await look(p)).j, 0);
    await p.reload(); await p.waitForSelector('.wdmood'); await p.waitForTimeout(1500); assert.equal(await p.$('.rv'), null, 'it does not come back');
  }

  async function several() {
    var p = await student(T, rich({ qd: 5, rt: 3 }, { seenU: ['j12'] })); await p.goto(url); await p.waitForSelector('.rv');
    var names = await texts(p, '.rvit');
    assert.ok(names.length >= 2 && names.some(function (n) { return /Gold trim/.test(n); }) && names.some(function (n) { return /Butterfly/.test(n); }), names.join());
    await p.click('.rvit:has-text("Butterfly")'); assert.match(await p.innerText('.rvn'), /Butterfly/i); assert.equal((await look(p)).p, 0, 'only trying it');
    await p.click('text=Wear it'); assert.equal((await look(p)).p, 33); assert.equal((await look(p)).w, 0); assert.equal(await p.$('.rv'), null);
    await p.reload(); await p.waitForSelector('.wdmood'); await p.waitForTimeout(1500); assert.equal(await p.$('.rv'), null);
  }

  // the server's totals arrive late: work done long ago is not new
  async function late() {
    var p = await student(T, rich({ qd: 30, days: 30 }), { wait: 1500 }); await p.goto(url); await p.waitForSelector('.wdmood'); await p.waitForTimeout(900);
    assert.equal((await saved(p)).seenU, undefined, 'not marked before the totals are here'); assert.equal(await p.$('.rv'), null);
    await p.waitForFunction(function () { return Array.isArray(SFA_AVATAR.profile().seenU); }, null, { timeout: 60000 });
    assert.equal(await p.$('.rv'), null, 'old items are not new');
  }

  async function failing(profile, was) {
    var p = await student(T, profile, { fail: true }); await p.goto(url); await p.waitForSelector('.wdmood'); await p.waitForTimeout(2500);
    assert.equal(await p.$('.rv'), null, 'no totals, no reveal'); assert.deepEqual((await saved(p)).seenU, was);
  }

  // the same Wardrobe, opened the ways a lesson opens it: hidden, for the coins, and as a panel
  async function lesson() {
    var p = await student(T, rich({ qd: 30 }, { seenU: [] })); await p.goto(T.url + '/lesson.html?l=L18'); await p.waitForFunction('window.SFA_WARDROBE && window.SFA_PLAY');
    await p.evaluate(function () {
      SFA_WARDROBE.mount(document.createElement('div'), {});
      var o = document.createElement('div'), b = document.createElement('div'); o.className = 'wdov'; o.appendChild(b); document.body.appendChild(o); SFA_WARDROBE.mount(b, {});
    });
    await p.waitForTimeout(2500); assert.equal(await p.$('.rv'), null); assert.deepEqual((await saved(p)).seenU, []);
  }

  async function skipping() {
    var p = await student(T, RICH); await p.goto(url); await p.waitForSelector('.wdmood'); await p.waitForTimeout(400); await wizard(p); await p.waitForTimeout(450);
    assert.ok(await p.$('.rv.on')); await p.click('.rvn'); assert.equal(await p.$('.rv.on'), null, 'a tap skips to the end'); assert.ok(await p.$('.rv'), 'and does not close it');
  }

  // a pattern or a hair colour needs something to show on: what the reveal shows is what the student then wears
  async function base() {
    var p = await student(T, rich({ qd: 5 }, { seenU: ['j12', 'y32'] })); await p.goto(url); await p.waitForSelector('.rv');
    if (await p.$('.rvit')) await p.click('.rvit:has-text("Gold trim")');
    await p.click('text=Wear it'); var L = await look(p); assert.equal(L.w, 15); assert.equal(L.o, 1, 'a shirt to show the pattern');
    p = await student(T, RICH); await p.goto(url); await p.waitForSelector('.wdmood'); await p.waitForTimeout(500);
    await p.click('.wdg:has-text("Hair")'); await p.click('.wdtab:has-text("Colour")'); await p.click('.wdit:has-text("Pink")'); await p.click('text=Buy and wear');
    L = await look(p); assert.equal(L.c, 9); assert.equal(L.r, 1, 'hair to show the colour');
  }

  // the hello turn ends facing the front, whenever the server's totals redraw the page
  async function hello(ms, counted) {
    var srv = {}; for (var i = 1; counted && i < 80; i++) srv['L' + i] = 1;   // every lesson already counted: only the totals redraw the page
    var p = await student(T, Object.assign({}, RICH, { lesSrv: srv }), { wait: ms }); await p.goto(url); await p.waitForSelector('.wdmood');
    var far = await p.evaluate(async function () {
      var far = 0; for (var t = performance.now(); performance.now() - t < 1500;) { await new Promise(requestAnimationFrame); far = Math.max(far, Math.abs(/\((-?[\d.]+)/.exec(document.querySelector('.wdav [data-z="-5"]').getAttribute('transform'))[1])); } return far;
    });
    assert.ok(far > 2, 'it never said hello, totals after ' + ms); await p.waitForTimeout(ms + 1500);
    var x = await p.evaluate(function () { return /\((-?[\d.]+)/.exec(document.querySelector('.wdav [data-z="-5"]').getAttribute('transform'))[1]; }); assert.equal(Math.abs(+x), 0, 'stuck turned, totals after ' + ms);
  }

  // a redraw for the server's numbers waits until the student lets go
  async function drag() {
    var p = await student(T, RICH, { wait: 200 }); await p.goto(url); await p.waitForSelector('.wdmood'); await p.waitForTimeout(300);
    var b = await p.evaluate(function () { var r = document.querySelector('.wdav').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }), x = b.x + b.width / 2, y = b.y + b.height / 2, at = function () { return p.evaluate(function () { return -/\((-?[\d.]+)/.exec(document.querySelector('.wdav [data-z="-5"]').getAttribute('transform'))[1]; }); };
    await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + 40, y); await p.waitForTimeout(1200); var mid = await at(); await p.mouse.move(x + 110, y); assert.ok(await at() > mid + 1, 'the drag was cut off'); await p.mouse.up();
  }

  // turning the avatar with the arrow keys in a lesson does not turn the slide
  async function keys() {
    var p = await student(T, RICH); await p.goto(T.url + '/lesson.html?l=L18'); await p.click('button:has-text("Wardrobe")'); await p.waitForSelector('.wdov .wdav');
    await p.focus('.wdov .wdav'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(500); assert.ok(await p.$('.wdov .wdav'), 'the Wardrobe closed');
  }

  async function calm() {
    var p = await student(T, RICH, { context: { reducedMotion: 'reduce' } }); await p.goto(url); await p.waitForSelector('.wdmood'); await p.waitForTimeout(400);
    await wizard(p); await p.waitForSelector('.rv'); assert.equal(await p.$('.rv.on'), null, 'straight to the last picture');
    assert.equal(await p.evaluate(function () { return document.querySelector('.rv').getAnimations({ subtree: true }).length; }), 0);
  }

  async function plain() {
    var p = await student(T, RICH); await p.route('**/sfa-avatar-play.js*', function (r) { r.abort(); }); await p.goto(url); await p.waitForSelector('.wdmood'); await p.waitForTimeout(400);
    await wizard(p); assert.equal((await look(p)).h, 7); assert.match(await p.innerText('#sfaToast'), /Wizard hat is yours/);
  }

  await Promise.all([skipping(), buying(), one(), several(), late()]);
  await Promise.all([base(), hello(300, true), hello(900, true), hello(300), keys(), drag()]);
  await Promise.all([failing(rich({ qd: 30 }, { seenU: [] }), []), failing(rich({ qd: 30 }), undefined), lesson(), calm(), plain()]);
};
