/* Browser checks for the avatars. node tools/avatar/check.js <name> : needs Playwright and its Chromium.
     speed [flat-file.js]   30 moving avatars at 60 fps; with an older sfa-avatar.js, also compares the two with 150, enough to
                            slow both down (light may be up to a fifth slower there; at 30 both must hold 60) */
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
    var p = await T.page({ width: 1200, height: 900 }); await p.goto(T.url + '/tools/avatar/sheet.html?count=' + count + '&speed=' + m + (m === 'flat' ? '&src=/flat.js' : ''));
    await p.waitForFunction('/^fps/.test(document.title)', null, { timeout: 20000 }); R[m].push(+(await p.title()).slice(4)); await p.close();
  }
  var mid = function (a) { return a.slice().sort(function (x, y) { return x - y; })[a.length >> 1]; }; console.log(JSON.stringify(R), 'medians', mid(R.light), flat ? mid(R.flat) : '');
  if (count <= 30) assert.ok(mid(R.light) > 57, 'light is under 57 fps');
  if (flat) assert.ok(mid(R.light) >= .8 * mid(R.flat), "light is much slower than flat under heavy load");
};

(async function () {
  var name = process.argv[2]; if (!CHECKS[name]) { console.log('Checks: ' + Object.keys(CHECKS).join(', ')); process.exit(2); }
  await new Promise(function (ok) { server.listen(0, ok); });
  var browser = await chromium.launch(), T = { url: 'http://localhost:' + server.address().port, browser: browser, errors: [] };
  T.page = async function (viewport, opt) {
    var c = await browser.newContext(Object.assign({ viewport: viewport }, opt)), p = await c.newPage();
    p.on('pageerror', function (e) { T.errors.push(p.url() + ': ' + e.message); }); return p;
  };
  var bad = null; try { await CHECKS[name].apply(null, [T].concat(process.argv.slice(3))); assert.deepEqual(T.errors, []); } catch (e) { bad = e; }
  await browser.close(); server.close(); console.log(bad ? 'FAIL ' + name + '\n' + (bad.stack || bad) : 'PASS ' + name); process.exit(bad ? 1 : 0);
})();
