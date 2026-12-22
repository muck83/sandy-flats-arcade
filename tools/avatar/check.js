/* Browser checks for the avatars. node tools/avatar/check.js <name> : needs Playwright and its Chromium.
     speed [flat-file.js]   30 moving avatars at 60 fps; with an older sfa-avatar.js, also compares the two with 150, enough to
                            slow both down (light may be up to a fifth slower there; at 30 both must hold 60)
     wardrobe               the mood buttons, turning, tapping, undo and saved looks, on a desktop and a phone
     reveal                 the big reveal for bought and earned items, with a pretend results server
     companions             the pets move in the big views, react, and carry on through a redraw
     pages [folder]         every page with avatars opens cleanly, on a laptop and a phone; pictures go in the folder */
'use strict';
var http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert/strict'), chromium = require('playwright').chromium;
var ROOT = path.join(__dirname, '../..'), extra = {}, CHECKS = {};
var TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', json: 'application/json', png: 'image/png' };
var server = http.createServer(function (q, r) {
  var p = decodeURIComponent(q.url.split('?')[0]), f = extra[p] || path.join(ROOT, path.normalize(p));
  fs.readFile(f, function (e, b) { r.writeHead(e ? 404 : 200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream' }); r.end(e ? '' : b); });
});

CHECKS.speed = async function (T, flat, count) {
  count = +count || (flat ? 150 : 30);
  if (flat) extra['/flat.js'] = path.resolve(flat);
  var R = { light: [], full: [], flat: [] };
  for (var i = 0; i < 7; i++) for (var m of flat ? ['flat', 'light'] : ['light']) {
    var p = await T.page({ width: 1200, height: 900 }); await p.goto(T.url + '/tools/avatar/sheet.html?pets=1&count=' + count + '&speed=' + m + (m === 'flat' ? '&src=/flat.js' : ''));
    await p.waitForFunction('/^fps/.test(document.title)', null, { timeout: 20000 }); R[m].push(+(await p.title()).slice(4)); await p.close();
  }
  var mid = function (a) { return a.slice().sort(function (x, y) { return x - y; })[a.length >> 1]; }; console.log(JSON.stringify(R), 'medians', mid(R.light), flat ? mid(R.flat) : '');
  if (count <= 30) assert.ok(mid(R.light) > 57, 'light is under 57 fps');
  if (flat) assert.ok(mid(R.light) >= .8 * mid(R.flat), "light is much slower than flat under heavy load");
};

/* ---------- the Wardrobe page ---------- */
// what the page has saved, and how the avatar stands
function look(p) { return p.evaluate(function () { var A = SFA_AVATAR; return A.decode(A.myLook(A.profile(), SFA.sync && SFA.sync.me ? SFA.sync.me.sid : 'me')); }); }
function yaw(p) { return p.evaluate(function () { var g = document.querySelector('.wdav [data-z="-5"]').getAttribute('transform') || 'translate(0'; return 0 - /\((-?[\d.]+)/.exec(g)[1]; }); }
function reacting(p) { return p.evaluate(function () { return /\bavr-/.test(document.querySelector('.wdav svg').getAttribute('class')); }); }
function mood(p, n) { return p.click('.wdmood button:has-text("' + n + '")'); }
function pressed(p) { return p.$eval('.wdmood [aria-pressed="true"]', function (b) { return b.textContent; }); }

CHECKS.wardrobe = async function (T) {
  async function size(w) {
    var i, phone = w < 500, p = await T.page({ width: w, height: phone ? 800 : 900 }, phone ? { hasTouch: true, isMobile: true } : {});
    await p.goto(T.url + '/avatar.html'); await p.waitForSelector('.wdmood');
    assert.deepEqual(await p.$$eval('.wdmood button', function (b) { return b.map(function (x) { return x.textContent; }); }), ['😈 Fierce', '🙂 Classic', '🥰 Cute']);
    assert.equal(await pressed(p), '🙂 Classic');
    assert.ok(await p.evaluate(function () { return document.documentElement.scrollWidth <= innerWidth; }), 'the page is wider than the screen');
    assert.equal(new Set(await p.$$eval('.wdmood button', function (b) { return b.map(function (x) { return x.offsetTop; }); })).size, 1, 'the mood buttons wrap');
    await p.waitForTimeout(2600);   // the hello turn
    assert.equal(await yaw(p), 0, 'it ends facing the front');

    // a mood goes on at once, everywhere; undo and saved looks bring one back
    var pic = function () { return p.$eval('.wdgrid .wdit svg', function (s) { return s.outerHTML.replace(/av\d+/g, ''); }); }, was = await pic();
    await mood(p, 'Fierce'); assert.equal((await look(p)).v, 1); assert.equal(await pressed(p), '😈 Fierce'); assert.notEqual(await pic(), was);
    await p.click('text=💾 Save look'); await p.click('text=↩ Undo'); assert.equal((await look(p)).v, 0);
    await p.click('.wdfit'); assert.equal((await look(p)).v, 1);
    await p.click('.wdg:has-text("Head")'); await p.click('.wdit:has-text("Hijab")'); var L = await look(p); assert.equal(L.h, 31); assert.equal(L.v, 1, 'a new hat keeps the mood');
    // trying on something that is not owned survives a change of mood
    await p.click('.wdit:has-text("Beanie")'); await p.waitForSelector('.wdbuy'); await mood(p, 'Cute'); assert.equal((await look(p)).v, 2); assert.ok(await p.$('.wdbuy'), 'still trying it on'); await p.click('text=Put it back');
    var seen = {}; for (i = 0; i < 40 && Object.keys(seen).length < 3; i++) { await p.click('text=🎲 Surprise me'); seen[(await look(p)).v] = 1; } assert.deepEqual(Object.keys(seen), ['0', '1', '2']);

    // turn it, tap it
    await p.evaluate(function () { scrollTo(0, 0); }); await p.waitForTimeout(100);
    var b = await (await p.$('.wdav')).boundingBox(), cx = b.x + b.width / 2, cy = b.y + b.height / 2;
    if (!phone) {
      await p.mouse.move(cx, cy); await p.mouse.down(); await p.mouse.move(cx + 40, cy); await p.mouse.move(cx + 100, cy); await p.mouse.up();
      assert.ok(await yaw(p) > 4, 'a drag turns it'); assert.equal(await reacting(p), false, 'a drag is not a tap');
      var at = await yaw(p); await p.click('.wdmood button:has-text("Classic")'); assert.ok(Math.abs(await yaw(p) - at) < .5, 'it stays turned when the page redraws');
      await p.mouse.click(cx, cy); assert.equal(await reacting(p), true, 'a click plays'); await p.waitForTimeout(1100); assert.equal(await reacting(p), false);
      await p.focus('.wdav'); for (i = 0; i < 12; i++) await p.keyboard.press('ArrowLeft'); assert.ok(await yaw(p) < -4); await p.keyboard.press('ArrowRight');
      await p.keyboard.press('Enter'); assert.equal(await reacting(p), true); await p.waitForTimeout(1100); await p.keyboard.press('Space'); assert.equal(await reacting(p), true);
      assert.equal(await p.evaluate(function () { return scrollY; }), 0, 'Space plays, it does not scroll');
    } else {
      var c = await p.context().newCDPSession(p), touch = function (t, x, y) { return c.send('Input.dispatchTouchEvent', { type: t, touchPoints: t === 'touchEnd' ? [] : [{ x: x, y: y }] }); };
      await touch('touchStart', cx, cy + 20); for (i = 1; i <= 10; i++) { await touch('touchMove', cx, cy + 20 - i * 9); await p.waitForTimeout(16); } await touch('touchEnd'); await p.waitForTimeout(300);
      assert.ok(await p.evaluate(function () { return scrollY; }) > 20, 'a swipe up scrolls the page'); assert.equal(await reacting(p), false, 'a swipe is not a tap');
      await p.evaluate(function () { scrollTo(0, 0); }); await p.waitForTimeout(200);
      await p.touchscreen.tap(cx, cy); await p.waitForTimeout(60); assert.equal(await reacting(p), true, 'a tap plays');
    }
    await p.context().close();
  }
  // less motion: still turns by hand, nothing plays
  async function less() {
  var p = await T.page({ width: 1200, height: 900 }, { reducedMotion: 'reduce' }); await p.goto(T.url + '/avatar.html'); await p.waitForSelector('.wdmood');
  await p.focus('.wdav'); await p.keyboard.press('ArrowRight'); assert.ok(await yaw(p) > 0); await p.keyboard.press('Enter');
  assert.equal(await p.evaluate(function () { return document.querySelector('.wdav').getAnimations({ subtree: true }).length; }), 0);
  }
  // without the play file, the Wardrobe still works
  async function plain() {
  var p = await T.page({ width: 1200, height: 900 }); await p.route('**/sfa-avatar-play.js*', function (r) { r.abort(); }); await p.goto(T.url + '/avatar.html'); await p.waitForSelector('.wdmood');
  await mood(p, 'Cute'); assert.equal((await look(p)).v, 2);
  }
  await Promise.all([size(1200), size(390), less(), plain()]);
};

CHECKS.reveal = require('./check-reveal.js');
CHECKS.pages = require('./check-pages.js');
CHECKS.companions = require('./check-companions.js');

(async function () {
  var name = process.argv[2]; if (!CHECKS[name]) { console.log('Checks: ' + Object.keys(CHECKS).join(', ')); process.exit(2); }
  await new Promise(function (ok) { server.listen(0, ok); });
  var browser = await chromium.launch(), T = { url: 'http://localhost:' + server.address().port, browser: browser, errors: [] };
  T.page = async function (viewport, opt) {
    var c = await browser.newContext(Object.assign({ viewport: viewport }, opt)), p = await c.newPage(); p.setDefaultTimeout(12000);
    p.on('pageerror', function (e) { T.errors.push(p.url() + ': ' + e.message); });
    await p.route(/script\.google\.com/, function (r) { return r.abort(); }); return p;
  };
  var bad = null; try { await CHECKS[name].apply(null, [T].concat(process.argv.slice(3))); assert.deepEqual(T.errors, []); } catch (e) { bad = e; }
  await browser.close(); server.close(); console.log(bad ? 'FAIL ' + name + '\n' + (bad.stack || bad) : 'PASS ' + name); process.exit(bad ? 1 : 0);
})();
