/* Opens the pages that show avatars, on a laptop and a phone, with a student in each mood
   (run by check.js: node tools/avatar/check.js pages [folder for pictures]) */
'use strict';
var assert = require('assert/strict'), path = require('path');
var PAGES = ['index.html', 'index.html#me', 'avatar.html', 'trophies.html', 'results.html', 'lesson.html?l=L18', 'showoff-u2.html',
  'showdown.html?local&name=Sam', 'showdown.html?host&local', 'fighters.html?local&name=Sam', 'fighters.html?host&local', 'squeeze.html', 'g1-crack-the-fair.html'];

module.exports = async function (T, dir) {
  var jobs = [];
  PAGES.forEach(function (u, i) { [1366, 390].forEach(function (w) { jobs.push({ u: u, w: w, v: (i + (w < 500 ? 1 : 0)) % 3 }); }); });
  async function one(j) {
    var p = await T.page({ width: j.w, height: j.w < 500 ? 800 : 768 });
    await p.addInitScript(function (v) {
      function put(k, x) { localStorage.setItem('sfa.' + k, JSON.stringify(x)); }
      put('sync.cred', { kind: 'code', code: 'ABC123' }); put('sync.me', { sid: '1', name: 'Test, Sam' }); put('sync.sid', '1');
      put('g99', { xp: 5000, games: {}, got: {}, own: {}, les: {}, spent: 0, seenU: [], look: '101000014', lx: v ? '0000000000000v' + v : '' });
    }, j.v);
    await p.goto(T.url + '/' + j.u, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2500);
    // every avatar on show has a size and a face
    var bad = await p.evaluate(function () {
      return [].filter.call(document.querySelectorAll('svg.av'), function (s) { var r = s.getBoundingClientRect(); return r.width > 0 && (r.height < 10 || !s.querySelector('[data-z="8"]')); }).length;
    });
    assert.equal(bad, 0, j.u);
    console.log(j.u, j.w, 'avatars: ' + (await p.$$('svg.av')).length);
    if (dir) await p.screenshot({ path: path.join(dir, 'page-' + j.u.replace(/\W+/g, '_') + '-' + j.w + '.png') });
    await p.context().close();
  }
  await Promise.all([0, 1, 2, 3].map(async function () { while (jobs.length) await one(jobs.shift()); }));
};
