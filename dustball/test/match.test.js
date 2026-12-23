/* Dustball matching: many students' lobbies against one pretend database that delivers late and out of step. */
'use strict';
const test = require('node:test'), assert = require('node:assert'), M = require('../match.js'); M.SETTLE = 60; M.JOIN_MS = 900; M.TRY_MS = 700; M.CHECK_MS = 300; M.SKIP_MS = 300; M.ASK_MS = 1500;
const wait = ms => new Promise(r => setTimeout(r, ms)), copy = v => v == null ? null : JSON.parse(JSON.stringify(v)), isOn = p => !!p && p.on !== false;
function world(lag) {
  const db = {}, subs = [], tell = pin => subs.forEach(s => { if (s.pin === pin) setTimeout(() => { if (s.on) s.cb(copy(db[pin])); }, Math.random() * lag); });
  const put = (pin, path, v) => { const ks = path.split('/'); let c = db[pin]; if (!c) return; ks.slice(0, -1).forEach(k => { c = c[k] = c[k] || {}; }); if (v == null) delete c[ks.at(-1)]; else c[ks.at(-1)] = copy(v); };
  return { db, off: (pin, uid) => { put(pin, 'players/' + uid + '/on', false); tell(pin); }, net: uid => ({ uid, serverOffset: () => 0, leave() { }, get: async pin => { await wait(Math.random() * lag); return copy(db[pin]); },
    createRoom: async (pin, r) => { await wait(Math.random() * lag); if (db[pin]) return false; db[pin] = copy(r); tell(pin); return true; }, removeRoom: async pin => { delete db[pin]; tell(pin); },
    setMine: async (pin, path, v) => { await wait(Math.random() * lag); put(pin, path + '/' + uid, v); tell(pin); return true; }, watch: (pin, cb) => { const s = { pin, cb, on: true }; subs.push(s); setTimeout(() => s.on && cb(copy(db[pin])), 1); return () => { s.on = false; }; } }) };
}
function student(w, id, o) {
  o = o || {}; const net = w.net(id), me = { id, pin: null, asks: [], list: [] };
  me.lobby = M.Lobby({ net, isOn, last: o.last, info: () => ({ n: 'N' + id, t: '[]', c: 'Team ' + id }), prefs: () => ({ won: 1, pack: o.pack || 'integers', level: o.level || 1, innings: 2 }), onlist: (l, s) => { me.list = l; me.st = s; }, onask: (f, a) => { me.asks.push({ f, a }); }, onmatch: pin => { me.pin = pin; net.setMine(pin, 'players', { n: 'N' + id, t: '[]', on: true }); } });
  return me;
}
async function until(f, ms) { const t = Date.now(); while (!f() && Date.now() - t < ms) await wait(20); return f(); }

test('two students who press find are in the same game', async () => {
  const w = world(20), a = student(w, 'a', { level: 3 }), b = student(w, 'b', { level: 2 }); await wait(100); a.lobby.find(true); b.lobby.find(true);
  assert.ok(await until(() => a.pin && b.pin, 6000)); assert.equal(a.pin, b.pin); const r = w.db[a.pin]; assert.deepEqual([r.games[1][0].a, r.games[1][0].b].sort(), ['a', 'b']); assert.equal(r.settings.level, 2); assert.equal(r.settings.peer, true);
  await wait(80); assert.equal(Object.keys(w.db[M.LOBBY].players).length, 0);
});
test('a rush of students on slow wifi are all paired, each into one game of two', async () => { for (let round = 0; round < 5; round++) {
  const w = world(120), all = []; for (let i = 0; i < 12; i++) { const s = student(w, 's' + String.fromCharCode(97 + i)); all.push(s); s.lobby.ready.then(() => s.lobby.find(true)); await wait(Math.random() * 40); }
  assert.ok(await until(() => all.every(s => s.pin), 20000), 'left over: ' + all.filter(s => !s.pin).length); const g = {}; all.forEach(s => { (g[s.pin] = g[s.pin] || []).push(s.id); });
  Object.keys(g).forEach(p => { assert.equal(g[p].length, 2, JSON.stringify(g)); const r = w.db[p].games[1][0]; assert.deepEqual([r.a, r.b].sort(), g[p].sort()); });
} });
test('the odd one out keeps waiting, and gets the next to arrive', async () => {
  const w = world(20), a = student(w, 'a'), b = student(w, 'b'), c = student(w, 'c'); await wait(80); [a, b, c].forEach(s => s.lobby.find(true)); await until(() => [a, b, c].filter(s => s.pin).length === 2, 6000); const left = [a, b, c].find(s => !s.pin); await wait(300); assert.equal(left.pin, null);
  const d = student(w, 'd'); await wait(80); d.lobby.find(true); assert.ok(await until(() => left.pin && d.pin, 8000)); assert.equal(left.pin, d.pin);
});
test('looking round is not finding; an invitation can be accepted or turned down', async () => {
  const w = world(15), a = student(w, 'a'), b = student(w, 'b'); await until(() => a.list.length === 1 && b.list.length === 1, 3000); await wait(400); assert.equal(a.pin, null);
  a.lobby.ask('b'); assert.ok(await until(() => b.asks.length, 3000)); assert.equal(b.asks[0].f.n, 'Na'); b.asks[0].a(false); assert.ok(await until(() => a.st.asked && a.st.asked.no, 3000)); assert.equal(a.pin, null);
  a.lobby.ask('b'); assert.ok(await until(() => b.asks.length === 2, 3000)); b.asks[1].a(true); assert.ok(await until(() => a.pin && b.pin, 3000)); assert.equal(a.pin, b.pin);
});
test('someone who has gone is not matched, and does not hold anyone up', async () => {
  const w = world(15), a = student(w, 'a'), b = student(w, 'b'); await wait(80); b.lobby.find(true); await wait(60); b.lobby.stop = () => { }; w.off(M.LOBBY, 'b'); a.lobby.find(true); await wait(500); assert.ok(!a.list.some(p => p.id === 'b'));
  const c = student(w, 'c'); await wait(60); c.lobby.find(true); assert.ok(await until(() => a.pin && c.pin, 8000)); assert.equal(a.pin, c.pin);
});
test('an old lobby is replaced', async () => {
  const w = world(5); w.db[M.LOBBY] = { host: 'z', created: Date.now() - 2 * 86400000, players: { old: { n: 'Old', t: '[]' } } }; const a = student(w, 'a'); await wait(200); assert.equal(w.db[M.LOBBY].host, 'a'); assert.deepEqual(Object.keys(w.db[M.LOBBY].players), ['a']); a.lobby.stop();
});
