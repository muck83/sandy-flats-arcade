'use strict';
/* sfa-kit.js and sfa-sync.js: one student's work is never sent as another's, and an old waiting save never goes over a newer one. */
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = ['sfa-kit.js', 'sfa-sync.js'].map(f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'));
const NAMES = { AAAAAA: 'ann', BBBBBB: 'bob' }, wait = ms => new Promise(r => setTimeout(r, ms));
// a tab: its own memory, on a browser (storage) that other tabs share. server: { ann: { g81: {...} } }
function tab(box, server) {
  const on = {}, w = { SFA_CONFIG: { endpoint: 'x', auth: 'code' }, confirm: () => true, addEventListener: (t, f) => (on[t] = on[t] || []).push(f) };
  const store = { getItem: k => k in box ? box[k] : null, setItem: (k, v) => { box[k] = String(v); }, removeItem: k => { delete box[k]; }, key: i => Object.keys(box)[i], get length() { return Object.keys(box).length; } };
  const quick = (f, ms) => { const t = setTimeout(f, Math.min(ms || 0, 20)); t.unref(); return t; };
  const c = vm.createContext({ window: w, localStorage: store, navigator: { onLine: true }, document: { addEventListener() { }, visibilityState: 'visible' }, console, Promise, setTimeout: quick, clearTimeout,
    fetch: (u, o) => { const r = JSON.parse(o.body), sid = NAMES[r.code], mine = server[sid] = server[sid] || {}; if (r.op === 'save') mine[r.game] = r.raw;
      return Promise.resolve({ text: () => Promise.resolve(JSON.stringify(r.op === 'load' ? { ok: true, student: { sid, name: sid }, games: mine, sums: {} } : { ok: true })) }); } });
  SRC.forEach(s => vm.runInContext(s, c)); return { S: w.SFA.sync, store: w.SFA.store, storage: key => (on.storage || []).forEach(f => f({ key })) };
}
const sum = { levels: [], specials: [], levelsDone: 0 }, work = n => ({ t: { x: { n } } });
test('work saved to a student is not replaced by a small signed-out save waiting in the browser', async () => {
  const server = { ann: { g81: work(50) } }, a = tab({}, server);
  a.store.set('g81', work(1)); a.S.report('g81', work(1), sum); await a.S.signInCode('AAAAAA'); await wait(80);
  assert.equal(server.ann.g81.t.x.n, 50); assert.equal(a.store.get('g81').t.x.n, 50);
});
test('more work done signed out is still added when the student says it is theirs', async () => {
  const server = { ann: { g81: work(2) } }, a = tab({}, server);
  a.store.set('g81', work(9)); a.S.report('g81', work(9), sum); await a.S.signInCode('AAAAAA'); await wait(80);
  assert.equal(server.ann.g81.t.x.n, 9);
});
test('a tab left open by the last student never saves their work to the next one', async () => {
  const server = {}, box = {}, t1 = tab(box, server); await t1.S.signInCode('AAAAAA');
  const t2 = tab(box, server); t2.store.set('g81', work(40)); t2.S.report('g81', work(40), sum); await wait(80);
  t1.S.signOut(); await t1.S.signInCode('BBBBBB');
  t2.S.report('g81', work(41), sum); await wait(80); assert.equal(server.bob.g81, undefined); assert.equal(server.ann.g81.t.x.n, 40);
  assert.equal(t2.store.get('g81', null), null); t2.storage('sfa.sync.me'); assert.equal(t2.S.me.sid, 'bob');
  t2.S.report('g81', work(1), sum); await wait(80); assert.equal(server.bob.g81.t.x.n, 1);
});
test('a held game waits, and the others still save', async () => {
  const server = {}, a = tab({}, server); await a.S.signInCode('AAAAAA'); a.S.hold.g79 = 1;
  a.S.report('g79', work(1), sum); a.S.report('g81', work(1), sum); await wait(80); assert.equal(server.ann.g79, undefined); assert.ok(server.ann.g81);
  a.S.hold.g79 = 0; await wait(80); assert.ok(server.ann.g79);
});
