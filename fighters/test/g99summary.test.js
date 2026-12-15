'use strict';
/* The g99 summary every arcade page sends (sfa-avatar.js g99Summary), and the Path to Glory on a shared computer:
   one student's badge and unlocks never reach another student's profile or report. */
var test = require('node:test');
var assert = require('node:assert/strict');
var vm = require('vm'), fs = require('fs'), path = require('path');
var G = require('../glory.js');
var ROOT = path.join(__dirname, '..', '..');

// a browser localStorage, enough for sfa-kit.js and glory.js
function storage() {
  var d = {};
  return {
    getItem: function (k) { return k in d ? d[k] : null; }, setItem: function (k, v) { d[k] = String(v); }, removeItem: function (k) { delete d[k]; },
    key: function (i) { return Object.keys(d)[i] || null; }, get length() { return Object.keys(d).length; }
  };
}
// sfa-kit.js (SFA.store) and sfa-avatar.js, as a page loads them
function page(ls) {
  var noop = function () { };
  var win = { localStorage: ls, addEventListener: noop, setTimeout: setTimeout, clearTimeout: clearTimeout, setInterval: noop, location: { pathname: '/fighters.html', search: '' } };
  win.document = { head: null, body: null, addEventListener: noop, getElementById: function () { return null; }, querySelector: function () { return null; }, createElement: function () { return { style: {} }; } };
  win.window = win;
  var ctx = vm.createContext(win);
  ['sfa-kit.js', 'sfa-avatar.js'].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f }); });
  return win;
}

test('g99Summary carries the Path to Glory badge', function () {
  var AV = page(storage()).SFA_AVATAR;
  ['gold', 'silver', 'bronze'].forEach(function (b) {
    var s = AV.g99Summary({ xp: 120, glory: { unlocked: ['bob'], badge: b } });
    assert.deepEqual(Array.from(s.specials), [G.badgeName(b)]);
    assert.equal(s.tickets, 120);
  });
  [{ xp: 5 }, { xp: 5, glory: null }, { xp: 5, glory: { badge: null } }, { xp: 5, glory: { badge: 'toString' } }, { xp: 5, glory: 'gold' }].forEach(function (P) {
    assert.deepEqual(Array.from(AV.g99Summary(P).specials), []);
  });
  var s = AV.g99Summary({ xp: 20000 });
  assert.equal(s.tickets, 9999);
  assert.equal(s.standard, false); assert.equal(s.levels.length, 0); assert.equal(s.levelsTotal, 0);
});

test('every g99 report uses the shared summary', function () {
  [['sfa-avatar.js', /SFA\.sync\.report\(KEY, P, g99Summary\(P\)\)/g, 2], ['sfa-lesson.js', /S\.report\(HERO_KEY, P, SFA_AVATAR\.g99Summary\(P\)\)/g, 1],
    ['showdown/play.js', /SFA\.sync\.report\('g99', P, SFA_AVATAR\.g99Summary\(P\)\)/g, 1], ['fighters/play.js', /SFA\.sync\.report\('g99', P, SFA_AVATAR\.g99Summary\(P\)\)/g, 1]].forEach(function (c) {
    var src = fs.readFileSync(path.join(ROOT, c[0]), 'utf8');
    assert.equal((src.match(c[1]) || []).length, c[2], c[0]);
    // no other g99 summary written out by hand
    assert.ok(!/specials: \[\], assisted: 0, tickets: Math\.min\(9999, P\.xp/.test(src), c[0] + ' still builds its own g99 summary');
  });
});

test('a shared computer: A\'s badge and unlocks never reach B', function () {
  var ls = storage(), w = page(ls), AV = w.SFA_AVATAR, store = w.SFA.store;
  // A wins the whole path with Gold on this computer
  var st = G.current(ls, 'A', null);
  for (var n = 0; n < G.PATH.length; n++) { G.begin(ls, 'A'); st = G.finish(ls, 'win', 'A').st; }
  assert.equal(st.badge, 'gold'); assert.equal(st.unlocked.length, 7);
  // B signs in (the device state is still there, as if sign-out never cleared it) with a profile of their own
  var PB = { xp: 40, games: {}, got: {}, glory: { unlocked: ['bob'], badge: null } };
  var gs = G.current(ls, 'B', PB.glory);
  assert.deepEqual(gs.unlocked, ['bob']); assert.equal(gs.badge, null); assert.equal(gs.run, null);
  assert.deepEqual(G.choosable(gs), G.STARTERS.concat(['bob']));
  // what the page writes into B's profile and sends to the report (play.js syncGlory and report)
  PB.glory = G.profile(G.merge(gs, PB.glory));
  assert.deepEqual(PB.glory, { unlocked: ['bob'], badge: null });
  assert.deepEqual(Array.from(AV.g99Summary(PB).specials), []);
  // B plays a fight: it is B's own run, from fight 1 with three lives
  assert.deepEqual(G.begin(ls, 'B').run, { fight: 0, lives: 3, lost: 0 });
  // and signing out (or another student signing in) wipes the state with the rest of the student's data
  G.write(ls, st, 'A');
  assert.ok(ls.getItem(G.KEY));
  store.clearStudent();
  assert.equal(ls.getItem(G.KEY), null);
});
