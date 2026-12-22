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
  c.rosterRows = () => ros; c.auth = r => ros.find(s => s.code === r.code); c.progressSheet = () => ({ getLastRow: () => rows.length + 1, getRange: (r, c, n, w) => ({ getValues: () => n === 1 && w === 1 ? [[rows[r - 2][c - 1]]] : rows, setValues: v => { rows[r - 2] = v[0]; } }), appendRow: v => rows.push(v) });
  c.SpreadsheetApp = { getActive: () => ({ getSheetByName: () => ({ getLastRow: () => 1, getRange: () => ({ setValues() { } }) }) }) }; return { rows, route: r => JSON.parse(JSON.stringify(c.route(r))), props };
}
test('the final opens for one class at a time, and no Unit Check opens', () => {
  const s = script(); assert.equal(s.route({ op: 'ultState', code: 'AAA' }).open, false);
  const g = s.route({ op: 'ultGate', teacherKey: 'main', open: true, cls: '3' }).gates['3']; assert.match(g.code, /^[A-Z]{5}$/);
  assert.equal(s.route({ op: 'ultState', code: 'AAA' }).code, g.code); assert.equal(s.route({ op: 'ultState', code: 'BBB' }).open, false);
  s.route({ op: 'ultGate', teacherKey: 'co', open: true, cls: '5' }); assert.equal(s.route({ op: 'ultState', code: 'BBB' }).open, true);
  assert.equal(s.route({ op: 'checkState', teacherKey: 'main' }).open, false);
  s.route({ op: 'ultGate', teacherKey: 'main', open: false, cls: '3' }); assert.equal(s.route({ op: 'ultState', code: 'AAA' }).open, false);
  assert.ok(s.route({ op: 'ultClass', teacherKey: 'main' }).codes.includes(g.code));
  assert.deepEqual(Object.keys(s.route({ op: 'ultClass', teacherKey: 'co' }).gates), ['5']);
});
test('opening again soon keeps the session; later it is a new one; it closes itself', () => {
  const s = script(), open = () => s.route({ op: 'ultGate', teacherKey: 'main', open: true, cls: '3' }).gates['3'].code, a = open();
  assert.equal(open(), a); s.route({ op: 'ultGate', teacherKey: 'main', open: false, cls: '3' }); assert.equal(open(), a);
  s.route({ op: 'ultGate', teacherKey: 'main', open: false, cls: '3' }); let m = JSON.parse(s.props.ULT_OPEN); m['3'].shut -= 11 * 6e4; s.props.ULT_OPEN = JSON.stringify(m); assert.notEqual(open(), a);
  m = JSON.parse(s.props.ULT_OPEN); m['3'].until = Date.now() - 1; s.props.ULT_OPEN = JSON.stringify(m); assert.equal(s.route({ op: 'ultState', code: 'AAA' }).open, false);
});
test('nobody opens a final without a teacher key, for a class that is not theirs, or for no class', () => {
  const s = script();
  ['', 'nope', undefined].forEach(k => { assert.throws(() => s.route({ op: 'ultGate', teacherKey: k, open: true, cls: '3' })); assert.throws(() => s.route({ op: 'ultClass', teacherKey: k })); });
  [['co', '3'], ['main', ''], ['main', '9']].forEach(([k, c]) => assert.throws(() => s.route({ op: 'ultGate', teacherKey: k, open: true, cls: c })));
});
test('the class view holds only the teacher\'s own students and only Ultimate progress', () => {
  const s = script(); assert.deepEqual(Object.keys(s.route({ op: 'ultClass', teacherKey: 'main' }).progress), ['a', 'b']);
  const co = s.route({ op: 'ultClass', teacherKey: 'co' }); assert.deepEqual(Object.keys(co.progress), ['b']); assert.equal(co.roster.length, 1); assert.deepEqual(co.progress.b, { v: 1 });
});
test('an older copy never saves over a newer one, and other games save as before', () => {
  const s = script(), put = (game, raw) => s.route({ op: 'save', code: 'AAA', game, raw, summary: {}, events: [] }), at = g => JSON.parse(s.rows.find(r => r[0] === 'a' && r[1] === g)[12]);
  put('g79', { t: { x: { n: 9 } } }); assert.equal(put('g79', { t: { x: { n: 2 } } }).kept, true); assert.equal(at('g79').t.x.n, 9);
  put('g79', { t: { x: { n: 9 }, y: { n: 1 } } }); assert.equal(at('g79').t.y.n, 1); put('g81', { t: {} }); assert.deepEqual(at('g81'), { t: {} });
});
