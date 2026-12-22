/* node --test tests/today.test.js : today's lesson, in the results script (backend/Code.gs) and in the pages (sfa-today.js) */
'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

function script() {
  const props = { TEACHER_KEY: 'k' }, cache = {};
  const c = vm.createContext({
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k] ?? null, setProperty: (k, v) => { props[k] = v; } }) },
    CacheService: { getScriptCache: () => ({ get: k => cache[k] ?? null, put: (k, v) => { cache[k] = v; }, remove: k => { delete cache[k]; } }) },
    LockService: { getScriptLock: () => ({ waitLock() { }, releaseLock() { } }) }
  });
  vm.runInContext(read('backend/Code.gs'), c);
  c.rosterRows = () => [{ sid: '1', name: 'A', cls: '3' }, { sid: '2', name: 'B', cls: '4' }];
  let t = 1000; vm.runInContext('Date', c).now = () => ++t;
  return { c, cache, set: (cls, lesson, key = 'k') => c.route({ op: 'todaySet', teacherKey: key, cls, lesson }), live: () => JSON.parse(JSON.stringify(c.route({ op: 'live' }).today)) };
}
test('script: set per class, handed out with live, remembers the lesson before', () => {
  const s = script();
  assert.deepEqual(s.live(), {});
  s.set('3', 'u4-01'); s.set('3', 'u4-02'); s.set('3', 'u4-02');
  assert.equal(s.live()['3'].l, 'u4-02'); assert.equal(s.live()['3'].p, 'u4-01');
  assert.equal(s.live()['4'], undefined);
  for (const k in s.cache) delete s.cache[k];
  assert.equal(s.live()['3'].l, 'u4-02', 'kept after the cache is empty');
});
test('script: a class follows on from the lesson set for all classes', () => {
  const s = script(); s.set('', 'u4-03'); s.set('4', 'u4-04');
  assert.equal(s.live()['4'].p, 'u4-03');
});
test('script: refuses a wrong key, class or lesson', () => {
  const s = script();
  assert.throws(() => s.set('3', 'u4-01', 'x'), /teacher key/);
  assert.throws(() => s.set('9', 'u4-01'), /no such class/);
  assert.throws(() => s.set('3', '<b>'), /bad lesson/);
});

const w = { }; w.window = w; vm.createContext(w);
vm.runInContext(read('sfa-pathway.js') + ';window.SFA_PLAN=[{l:11,n:4,game:"g10-tile-run.html"},{l:25,n:21.1,label:"Review 1",game:"review-u2.html"}];' + read('sfa-today.js'), w);
const T = w.SFA_TODAY;
test('page: every lesson offered to the teacher can be found, has a page, and the script accepts it', () => {
  const ok = vm.runInContext('TODAY_ID', script().c), items = T.groups().flatMap(g => [...g.items]);
  assert.ok(items.length > 35);
  for (const o of items) { assert.equal(T.find(o.id).title, o.title); assert.ok(ok.test(o.id), o.id); assert.ok(fs.existsSync(path.join(__dirname, '..', o.href.split(/[?#]/)[0])), o.href); }
});
test('page: the newer of the class setting and the all-classes setting wins', () => {
  const a = { l: 'u4-01', at: 5 }, b = { l: 'u4-02', at: 9 };
  assert.equal(T.pick({ 3: a, '': b }, '3').l, 'u4-02'); assert.equal(T.pick({ 3: b, '': a }, '3').l, 'u4-02');
  assert.equal(T.pick({ '': a }, '4').l, 'u4-01'); assert.equal(T.pick(undefined, '3'), null); assert.equal(T.pick({ 3: { l: '', at: 9 }, '': a }, '3'), null);
});
test('page: today is the same calendar day', () => {
  const d = new Date(2026, 11, 22, 8).getTime();
  assert.ok(T.fresh(d, d + 6 * 36e5)); assert.ok(!T.fresh(d, d + 24 * 36e5));
});
test('page: lesson order runs through 5.5 and on to the next unit', () => {
  assert.equal(T.next('u3-05').id, 'u3-05b'); assert.equal(T.next('u3-15').id, 'u4-01'); assert.equal(T.next('u4-15'), null); assert.equal(T.prev('u3-01'), null);
});
test('page: with nothing set, carry on from the student\'s own progress', () => {
  const st = done => (u, n) => done[u + '.' + n] || { hw: 0 };
  assert.equal(T.own(st({})), null);
  assert.equal(T.own(st({ '3.2': { hw: 2 } })).id, 'u3-02');
  assert.equal(T.own(st({ '3.2': { watch: 1, work: 1, play: 1, hw: 5 } })).id, 'u3-03');
});
