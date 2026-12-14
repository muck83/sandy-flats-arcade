var test = require('node:test'), assert = require('node:assert');
var NET = require('../net.js');
function Store() { var m = new Map(); return { getItem: function (k) { return m.has(k) ? m.get(k) : null; }, setItem: function (k, v) { m.set(k, String(v)); }, removeItem: function (k) { m.delete(k); }, key: function (i) { return Array.from(m.keys())[i] || null; }, get length() { return m.size; } }; }
function env(shared, session) { return { localStorage: shared, sessionStorage: session || Store(), BroadcastChannel: BroadcastChannel }; }
function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

test('local backend: rooms, my entries, rejoin, removal', async function () {
  var shared = Store(), sess = Store();
  var host = await NET.open({ backend: 'local', env: env(shared) });
  var kid = await NET.open({ backend: 'local', env: env(shared, sess) });
  assert.ok(host.uid && kid.uid && host.uid !== kid.uid);
  assert.strictEqual(await host.createRoom('123456', { host: host.uid, created: Date.now(), phase: 'lobby', round: 0 }), true);
  assert.strictEqual(await kid.createRoom('123456', { host: kid.uid, created: 1 }), false);

  var seen = [];
  var stop = host.watch('123456', function (room) { seen.push(room); });
  await kid.setMine('123456', 'players', { n: 'Ana B', look: 'abc' });
  await wait(50);
  var last = seen[seen.length - 1];
  assert.strictEqual(last.players[kid.uid].n, 'Ana B');

  await host.set('123456', 'phase', 'play');
  assert.strictEqual((await kid.get('123456')).phase, 'play');
  await kid.setMine('123456', 'progress/1', { pts: 150 });
  assert.strictEqual((await host.get('123456')).progress['1'][kid.uid].pts, 150);

  var again = await NET.open({ backend: 'local', env: env(shared, sess) });
  assert.strictEqual(again.uid, kid.uid);

  await host.removeRoom('123456');
  await wait(50);
  assert.strictEqual(seen[seen.length - 1], null);
  assert.strictEqual(await kid.get('123456'), null);
  stop(); host.close(); kid.close(); again.close();
});

test('clearOld removes only my old rooms', async function () {
  var shared = Store(), host = await NET.open({ backend: 'local', env: env(shared) });
  await host.createRoom('111111', { host: host.uid, created: Date.now() - 2 * 86400000 });
  await host.createRoom('222222', { host: host.uid, created: Date.now() });
  await host.clearOld(Date.now());
  assert.strictEqual(await host.get('111111'), null);
  assert.ok(await host.get('222222'));
  host.close();
});

test('isOn: gone when marked off or silent', function () {
  var now = 100000;
  assert.strictEqual(NET.isOn({ on: true }, now), true);
  assert.strictEqual(NET.isOn({ on: false }, now), false);
  assert.strictEqual(NET.isOn({ on: true, hb: now - 3000 }, now), true);
  assert.strictEqual(NET.isOn({ on: true, hb: now - 20000 }, now), false);
});

test('update writes several paths in one go; leave stops my writes to that game', async function () {
  var shared = Store(), sess = Store();
  var host = await NET.open({ backend: 'local', env: env(shared) }), kid = await NET.open({ backend: 'local', env: env(shared, sess) });
  await host.createRoom('333333', { host: host.uid, created: Date.now(), phase: 'play' });
  var seen = 0, stop = kid.watch('333333', function () { seen++; });
  await wait(20); seen = 0;
  await host.update('333333', { 'matches/1/m0/w': 'a', 'score/a': { wins: 1, pts: 9 }, phase: 'between' });
  await wait(20);
  var r = await kid.get('333333');
  assert.strictEqual(r.matches['1'].m0.w, 'a'); assert.strictEqual(r.score.a.pts, 9); assert.strictEqual(r.phase, 'between');
  assert.strictEqual(seen, 1);
  await kid.setMine('333333', 'players', { n: 'Ana B' });
  await host.removeRoom('333333');
  kid.leave('333333');
  await kid.setMine('333333', 'players', { n: 'Ana B' });
  assert.strictEqual(await host.get('333333'), null);
  stop(); host.close(); kid.close();
});

test('local backend: prefix keeps games apart', async function () {
  var shared = Store();
  var sd = await NET.open({ backend: 'local', env: env(shared) });
  var ff = await NET.open({ backend: 'local', env: env(shared), root: 'fights', prefix: 'ff' });
  assert.strictEqual(await ff.createRoom('222222', { host: ff.uid, created: Date.now() }), true);
  assert.ok(shared.getItem('ff.room.222222'));
  assert.strictEqual(shared.getItem('sd.room.222222'), null);
  assert.strictEqual(await sd.get('222222'), null);
  assert.strictEqual(await sd.createRoom('222222', { host: sd.uid, created: Date.now() }), true);
  assert.strictEqual(ff.serverOffset(), 0);
  sd.close(); ff.close();
});
