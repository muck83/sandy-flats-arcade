/* node --test tests/world/*.test.js : the world saves like any other arcade game, under g60 */
'use strict';
var test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process');
var ROOT = path.join(__dirname, '../..');
function page(o) {
  o = o || {}; var store = o.store || {}, sent = [];
  function el() { return { style: {}, appendChild: function () { }, setAttribute: function () { } }; }
  var w = { document: { getElementById: function () { return null; }, createElement: el, head: el(), documentElement: el(), addEventListener: function () { } }, addEventListener: function () { }, setTimeout: function () { }, setInterval: function () { }, clearTimeout: function () { }, console: console, localStorage: { getItem: function () { return null; }, setItem: function () { } }, location: { pathname: '/world.html', hash: '' }, navigator: {} };
  w.window = w; w.SFA = { store: { get: function (k, d) { return store[k] == null ? d : JSON.parse(JSON.stringify(store[k])); }, set: function (k, v) { store[k] = JSON.parse(JSON.stringify(v)); } } };
  if (o.sync) w.SFA.sync = { on: true, me: o.me || null, report: function (g, P, s) { sent.push([g, JSON.parse(JSON.stringify(P)), s]); } };
  vm.createContext(w); ['sfa-avatar.js', 'world/rules.js', 'world/rules-more.js', 'world/save.js'].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), w); });
  return { S: w.WORLD_SAVE, A: w.SFA_AVATAR, store: store, sent: sent, w: w };
}
var coins = function (p, k) { return p.A.earned({ games: p.A.localGames(), ef: {} }).parts.filter(function (x) { return x.k === 'games'; })[0].c; };

test('no other game, lesson or check uses g60', function () {
  var out = cp.spawnSync('git', ['grep', '-nE', '\\bg60\\b', '--', '*.js', '*.html', '*.gs', ':!docs', ':!world', ':!tests/world', ':!tools/world', ':!*min.js'], { cwd: ROOT, encoding: 'utf8' }); assert.ok(out.status < 2, out.stderr);
  var hits = out.stdout.trim().split('\n').filter(function (l) { return l && !/^sfa-avatar\.js:/.test(l); });
  assert.deepEqual(hits, []);
});
test('a level is saved at once, and pays the usual 5 coins, once', function () {
  var p = page(), a = p.S.finish('sky-1'); assert.equal(a.first, true); assert.equal(p.store.g60.done['sky-1'], 1); assert.equal(coins(p), 5);
  var b = p.S.finish('sky-1'); assert.equal(b.first, false); assert.equal(coins(p), 5); p.S.finish('fair-12'); assert.equal(coins(p), 10);
});
test('on a computer that has not counted everything, a finished level still adds its 25 XP', function () {
  var p = page({ store: { g99: { xp: 0, xo: 1780, games: {}, got: {} } } }), a = p.A.totalXp(); p.S.finish('sky-1'); assert.equal(p.A.totalXp() - a, 25); p.S.finish('sky-1'); assert.equal(p.A.totalXp() - a, 25);
  p = page(); a = p.A.totalXp(); p.S.finish('sky-1'); assert.ok(p.A.totalXp() - a >= 25);
});
test('only real levels can be finished', function () { var p = page(); ['sky-13', 'sky-0', 'x', '__proto__', null].forEach(function (id) { assert.equal(p.S.finish(id).first, false); }); assert.equal(coins(p), 0); });
test('it goes to the class Sheet like the other games', function () {
  var p = page({ sync: true, me: { sid: 'x' } }); p.S.finish('sky-2'); var r = p.sent.filter(function (x) { return x[0] === 'g60'; }); assert.equal(r.length, 1);
  assert.equal(r[0][2].levels.length, 72); assert.equal(r[0][2].levels.filter(function (L) { return L.done; }).map(function (L) { return L.id; }).join(), 'sky-2'); assert.equal(r[0][2].specials.length, 0); assert.equal(r[0][2].standard, false);
});
test('a miss and then a right answer count as two goes, one retry and one fixed mistake', function () {
  var p = page(); p.S.attempt({ ok: false, again: false }); p.S.attempt({ ok: true, again: true }); var E = p.store.g99.ef;
  assert.equal(E.t, 2); assert.equal(E.rt, 1); assert.equal(E.fx, 1);
  p.S.attempt({ ok: true, again: false }); assert.equal(p.store.g99.ef.fx, 1); assert.equal(p.store.g99.ef.t, 3); assert.equal(p.store.g99.ef.rt, 1);
});
test('a finished level counts once towards the level quest', function () {
  var p = page(); p.A.tick(); p.S.finish('sky-1'); p.A.tick(); p.A.tick(); assert.equal(p.store.g99.ef.gl || 0, 1);
});
test('signed out, nothing goes on a profile', function () { var p = page({ sync: true, me: null }); p.S.attempt({ ok: true }); assert.equal(p.store.g99, undefined); });
test('stars are found once and never pay', function () {
  var p = page(); assert.equal(p.S.star(3), true); assert.equal(p.S.star(3), false); assert.equal(p.S.star(99), false); assert.deepEqual([].concat(p.S.read().stars), [3]); assert.equal(coins(p), 0);
  p.S.finish('sky-1'); assert.deepEqual([].concat(p.S.read().stars), [3]);
});
test('damaged saves are repaired, not trusted', function () { var p = page({ store: { g60: { done: 7, stars: 'x' } } }); assert.deepEqual(Object.keys(p.S.read().done), []); assert.equal(p.S.finish('sky-1').first, true); });
test('a second computer joins its levels and stars to the saved ones, and never writes fewer', async function () {
  var srv = { done: { 'sky-1': 1, 'sky-2': 1, 'sky-3': 1 }, stars: [2, 5] }, p = page({ sync: true, me: { sid: 'x' }, store: { 'sync.sid': 'x', g60: { done: { 'fair-1': 1 }, stars: [5, 7] }, g99: { xp: 0, xo: 1780, games: {}, got: {} } } }), S = p.w.SFA.sync; S.hold = {}; var held; S.call = function (op) { held = S.hold.g60; return Promise.resolve({ games: { g60: srv } }); };
  var before = p.A.totalXp(); p.S.finish('sky-1'); assert.equal(p.A.totalXp(), before, 'XP waits until we know what is already saved');
  p.sent.length = 0; await p.S.pull(); assert.equal(held, 1); assert.equal(S.hold.g60, 0); assert.equal(Object.keys(p.store.g60.done).sort().join(), 'fair-1,sky-1,sky-2,sky-3'); assert.equal(p.store.g60.stars.slice().sort().join(), '2,5,7'); assert.equal(p.sent.filter(function (x) { return x[0] === 'g60'; }).length, 1);
  p.S.finish('sky-4'); assert.equal(p.A.totalXp() - before, 25);
});
test('if someone else signs in while it is fetching, nothing is joined', async function () { var p = page({ sync: true, me: { sid: 'x' }, store: { 'sync.sid': 'x' } }), S = p.w.SFA.sync; S.hold = {}; S.call = function () { p.store['sync.sid'] = 'y'; S.me = { sid: 'y' }; return Promise.resolve({ games: { g60: { done: { 'sky-9': 1 } } } }); }; await p.S.pull(); assert.equal(p.store.g60, undefined); assert.equal(S.hold.g60, 0); });
test('no connection: carry on, and let saves through', async function () { var p = page({ sync: true, me: { sid: 'x' }, store: { 'sync.sid': 'x' } }), S = p.w.SFA.sync; S.hold = {}; S.call = function () { return Promise.reject(new Error('offline')); }; await p.S.pull(); assert.equal(S.hold.g60, 0); p.S.finish('sky-1'); assert.equal(p.store.g60.done['sky-1'], 1); });
test('a star is sent when it is found, and a fraction is not a star', function () { var p = page({ sync: true, me: { sid: 'x' }, store: { g60: { done: {}, stars: [1.5, 2] } } }); assert.equal([].concat(p.S.read().stars).join(), '2'); p.S.star(4); assert.equal(p.sent.filter(function (x) { return x[0] === 'g60'; }).length, 1); });
test('the level goes to the Sheet before the effort does', function () { var p = page({ sync: true, me: { sid: 'x' }, store: { g99: { xp: 0, xo: 1780, games: {}, got: {} } } }); p.S.finish('sky-1'); assert.equal(p.sent[0][0], 'g60'); });
