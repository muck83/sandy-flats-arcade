'use strict';
/* backend/Code.gs, the Ultimate mode switch: run in a sandbox with stand-ins for Google's services. */
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
function script() {
  const props = { TEACHER_KEY: 'main', COTEACHER_KEY: 'co', COTEACHER_CLASSES: '5' };
  const P = { getProperty: k => k in props ? props[k] : null, setProperty: (k, v) => { props[k] = v; }, deleteProperty: k => { delete props[k]; } };
  const c = vm.createContext({ PropertiesService: { getScriptProperties: () => P }, LockService: { getScriptLock: () => ({ waitLock() { }, tryLock: () => true, releaseLock() { } }) }, console });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../../backend/Code.gs'), 'utf8'), c);
  const ros = [{ sid: 'a', name: 'A', cls: '3', code: 'AAA' }, { sid: 'b', name: 'B', cls: '5', code: 'BBB' }];
  const rows = [['a', 'g79', '', 0, 0, 0, 0, '', '', 0, 0, '', '{"v":1}'], ['b', 'g79', '', 0, 0, 0, 0, '', '', 0, 0, '', '{"v":1}'], ['a', 'g81', '', 0, 0, 0, 0, '', '', 0, 0, '', '{"no":1}']];
  c.rosterRows = () => ros; c.auth = r => ros.find(s => s.code === r.code); c.progressSheet = () => ({ getLastRow: () => rows.length + 1, getRange: () => ({ getValues: () => rows }) });
  return { route: r => JSON.parse(JSON.stringify(c.route(r))), props };
}
test('each teacher opens the final for their own classes only, and no Unit Check opens', () => {
  const s = script(); assert.equal(s.route({ op: 'ultState', code: 'AAA' }).open, false);
  const g = s.route({ op: 'ultGate', teacherKey: 'main', open: true }); assert.match(g.code, /^[A-Z]{5}$/);
  assert.equal(s.route({ op: 'ultState', code: 'AAA' }).code, g.code); assert.equal(s.route({ op: 'ultState', code: 'BBB' }).open, false);
  s.route({ op: 'ultGate', teacherKey: 'co', open: true }); assert.equal(s.route({ op: 'ultState', code: 'BBB' }).open, true);
  assert.equal(s.route({ op: 'checkState', teacherKey: 'main' }).open, false);
  s.route({ op: 'ultGate', teacherKey: 'main', open: false }); assert.equal(s.route({ op: 'ultState', code: 'AAA' }).open, false);
  assert.ok(s.route({ op: 'ultClass', teacherKey: 'main' }).codes.includes(g.code));
});
test('a session closes itself, and nobody opens one without a teacher key', () => {
  const s = script(); s.route({ op: 'ultGate', teacherKey: 'main', open: true });
  const o = JSON.parse(s.props.ULT_OPEN); o.until = Date.now() - 1; s.props.ULT_OPEN = JSON.stringify(o);
  assert.equal(s.route({ op: 'ultState', code: 'AAA' }).open, false);
  ['', 'nope', undefined].forEach(k => { assert.throws(() => s.route({ op: 'ultGate', teacherKey: k, open: true })); assert.throws(() => s.route({ op: 'ultClass', teacherKey: k })); });
});
test('the class view holds only the teacher\'s own students and only Ultimate progress', () => {
  const s = script(); assert.deepEqual(Object.keys(s.route({ op: 'ultClass', teacherKey: 'main' }).progress), ['a', 'b']);
  const co = s.route({ op: 'ultClass', teacherKey: 'co' }); assert.deepEqual(Object.keys(co.progress), ['b']); assert.equal(co.roster.length, 1); assert.deepEqual(co.progress.b, { v: 1 });
});
