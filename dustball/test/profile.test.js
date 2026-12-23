/* Dustball clubs in the arcade profile: profile.js with the real sfa-kit.js and sfa-sync.js, against a pretend results script. */
'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const C = require('../club.js'), R = path.join(__dirname, '..', '..'), SRC = ['sfa-kit.js', 'sfa-sync.js', 'fighters/logic.js', 'dustball/club.js', 'dustball/profile.js'].map(f => fs.readFileSync(path.join(R, f), 'utf8'));
const NAMES = { AAAAAA: ['ann', 'Lee, Ann Marie'], BBBBBB: ['bob', 'Ray, Bob'] }, wait = ms => new Promise(r => setTimeout(r, ms));
const signed = code => ({ 'sfa.sync.cred': JSON.stringify({ kind: 'code', code }), 'sfa.sync.sid': JSON.stringify(NAMES[code][0]), 'sfa.sync.me': JSON.stringify({ sid: NAMES[code][0], name: NAMES[code][1] }) });
// a page on a computer (box: its storage). server: { ann: { g56: {...} } }. net.on false: no internet
function page(box, server, net) {
  net = net || { on: true }; const on = {}, w = { SFA_CONFIG: { endpoint: 'x', auth: 'code' }, confirm: () => true, addEventListener: (t, f) => (on[t] = on[t] || []).push(f), DB_MODE: {} };
  const store = { getItem: k => k in box ? box[k] : null, setItem: (k, v) => { box[k] = String(v); }, removeItem: k => { delete box[k]; }, key: i => Object.keys(box)[i], get length() { return Object.keys(box).length; } };
  const quick = (f, ms) => { const t = setTimeout(f, Math.min(ms || 0, 20)); t.unref(); return t; };
  const nav = {}; Object.defineProperty(nav, 'onLine', { get: () => net.on });
  const c = vm.createContext({ window: w, localStorage: store, navigator: nav, document: { addEventListener() { }, visibilityState: 'visible' }, console, Promise, setTimeout: quick, clearTimeout,
    fetch: (u, o) => { if (!net.on) return Promise.reject(new Error('offline')); const r = JSON.parse(o.body), sid = NAMES[r.code][0], mine = server[sid] = server[sid] || {}; if (r.op === 'save') mine[r.game] = JSON.parse(JSON.stringify(r.raw)); const games = JSON.parse(JSON.stringify(mine));
      return Promise.resolve({ text: () => Promise.resolve(JSON.stringify(r.op === 'load' ? { ok: true, student: { sid, name: NAMES[r.code][1] }, games, sums: {} } : { ok: true })) }); } });
  SRC.forEach((s, i) => { vm.runInContext(i === 2 ? s.replace(/\}\)\(this\);\s*$/, '})(window);') : s, c); }); return { P: w.DB_PROFILE, S: w.SFA.sync, store: w.SFA.store, fire: key => (on.storage || []).forEach(f => f({ key })) };
}
const win = (st, n) => { for (let i = 0; i < n; i++) st = C.earn(st, 100); st.played += n; return st; };

test('a team built on one computer is there on another', async () => {
  const server = {}, a = page(signed('AAAAAA'), server); await wait(30);
  let st = C.buy(win(a.P.club, 3), a.P.club.five[0], 'bat'); st.name = [3, 4]; assert.equal(a.P.save(st), true); await wait(80);
  const b = page(signed('AAAAAA'), server); await wait(60);
  assert.equal(b.P.club.coins, a.P.club.coins); assert.deepEqual([...b.P.club.five], [...a.P.club.five]); assert.equal(C.teamName(b.P.club), C.teamName(st)); assert.equal(b.P.club.gear[st.five[0]].bat, 1);
});
test('the page is told when the newer team arrives, so it never shows or saves the old one', async () => {
  const server = {}, a = page(signed('AAAAAA'), server); await wait(30); a.P.save(win(a.P.club, 6)); await wait(80);
  const b = page(signed('AAAAAA'), server), told = []; b.P.onchange = why => told.push([why, b.P.club.played]); await wait(80); assert.deepEqual(told, [['pulled', 6]]);
});
test('two computers used apart are joined: nothing earned is lost', async () => {
  const server = {}, boxA = signed('AAAAAA'), a = page(boxA, server); await wait(30); a.P.save(win(a.P.club, 1)); await wait(80);
  const netB = { on: true }, b = page(signed('AAAAAA'), server, netB); await wait(60); netB.on = false;
  const kb = b.P.club.five[1]; b.P.save(C.buy(C.sign(win(b.P.club, 4), 'nova'), kb, 'boots'));             // offline on B
  a.P.save(C.buy(a.P.club, a.P.club.five[0], 'glove')); await wait(80);                                     // meanwhile on A
  netB.on = true; await b.P.pull(); await wait(120);
  const s = C.load(server.ann.g56); assert.ok(s.owned.includes('nova')); assert.equal(s.gear[kb].boots, 1); assert.equal(s.gear[a.P.club.five[0]].glove, 1); assert.equal(s.earned, b.P.club.earned); assert.equal(s.coins, s.earned - C.spent(s));
});
test('an older copy never goes over a newer one when the page opens', async () => {
  const server = {}, box = signed('AAAAAA'), a = page(box, server); await wait(30); a.P.save(win(a.P.club, 1)); await wait(80);
  const b = page(signed('AAAAAA'), server); await wait(60); b.P.save(win(b.P.club, 9)); await wait(80); const top = server.ann.g56.earned;
  const again = page(box, server); again.P.save(again.P.club); await wait(120); assert.equal(server.ann.g56.earned, top); assert.equal(again.P.club.earned, top);
});
test('a team made signed out is offered, added once, and can be refused', async () => {
  const box = {}, a = page(box, {}); assert.equal(a.P.signedIn(), false); a.P.save(win(a.P.club, 5)); const coins = a.P.club.coins; assert.ok(box['db.club']); assert.equal(a.P.xp({ cls: null, w: 1, right: 3 }).why, 'signedout');
  const server = {}; Object.assign(box, signed('AAAAAA')); const b = page(box, server); await wait(40); assert.ok(b.P.found()); b.P.take(false); assert.equal(b.P.found(), null);
  Object.assign(box, signed('BBBBBB')); delete box['sfa.g56']; const c = page(box, server); await wait(40); assert.ok(c.P.found()); c.P.take(true); await wait(80);
  assert.equal(c.P.club.coins, coins); assert.equal(c.P.found(), null); assert.equal(server.bob.g56.coins, coins); assert.ok(!server.ann || !server.ann.g56);
});
test('another student signing in on this browser never gets this one\'s team', async () => {
  const server = {}, box = signed('AAAAAA'), a = page(box, server); await wait(30); a.P.save(win(a.P.club, 7)); await wait(80);
  Object.keys(box).filter(k => /^sfa\./.test(k)).forEach(k => delete box[k]); Object.assign(box, signed('BBBBBB'));
  assert.equal(a.P.save(win(a.P.club, 1)), false); await wait(80); assert.equal(a.P.club.played, 0); assert.ok(!server.bob || !server.bob.g56 || !server.bob.g56.played);
});
test('XP: into the shared level, once for a class game, with a daily limit alone, and keeping what is already there', async () => {
  const server = { ann: { g99: { xp: 500, games: { r: 2 }, got: { r1: 20 }, look: 'abc', glory: { badge: 'gold' } } } }, a = page(signed('AAAAAA'), server); await wait(60);
  assert.equal(a.P.xp({ cls: '9_1', w: 1, right: 6 }).give, 52); assert.equal(a.P.xp({ cls: '9_1', w: 1, right: 6 }).why, 'had');
  let n = 0; for (let i = 0; i < 20; i++) n += a.P.xp({ cls: null, w: 1, right: 4 }).give; assert.equal(n, 150); assert.equal(a.P.xp({ cls: null, w: 1, right: 4 }).why, 'cap');
  const P = a.store.get('g99'); assert.equal(P.xp, 702); assert.equal(P.look, 'abc'); assert.equal(P.glory.badge, 'gold'); assert.equal(P.games.r, 2); assert.equal(P.games.d, 1); assert.equal(a.P.name(), 'Ann L');
});
test('an old saved club still loads, and its coins still add up', () => {
  const st = C.load({ v: 1, name: [0, 0], five: ['kes', 'rho', 'pip', 'bea', 'vee'], owned: [], gear: { kes: { bat: 2 } }, coins: 45, stage: 1, played: 3, won: 1 });
  assert.equal(st.coins, 45); assert.equal(st.earned, 225); assert.equal(C.load(JSON.parse(JSON.stringify(C.forServer(st)))).coins, 45); assert.equal(C.summary(st).levelsDone, 1); assert.ok(JSON.stringify(C.forServer(st)).length < 4000);
});
