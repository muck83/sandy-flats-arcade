'use strict';
/* The tag team stage's display state, run in Node on a stand-in for the browser: a canvas whose drawing calls do
   nothing, a page with no overlay (hud: 'none') and an animation clock the test drives frame by frame. */
var test = require('node:test');
var assert = require('node:assert/strict');

function el() {
  var e = {
    style: { setProperty: function () {} }, children: [], parentNode: null, width: 0, height: 0, className: '', textContent: '',
    classList: { add: function () {}, remove: function () {}, toggle: function () {}, contains: function () { return false; } },
    appendChild: function (c) { c.parentNode = e; return c; }, insertBefore: function (c) { c.parentNode = e; return c; },
    removeChild: function () {}, replaceChild: function () {}, querySelector: function () { return null; }, querySelectorAll: function () { return []; },
    getContext: function () { return ctx(); }
  };
  return e;
}
function ctx() {
  var store = {};
  return new Proxy(store, {
    get: function (o, k) {
      if (k in o) return o[k];
      if (k === 'getImageData') return function (x, y, w, h) { return { data: new Uint8ClampedArray(Math.max(0, w * h * 4)) }; };
      if (k === 'createImageData') return function (w, h) { return { data: new Uint8ClampedArray(w * h * 4) }; };
      if (/^create(Linear|Radial)Gradient$/.test(k)) return function () { return { addColorStop: function () {} }; };
      return function () {};
    },
    set: function (o, k, v) { o[k] = v; return true; }
  });
}
var frames = [], clock = 0;
global.window = global;
global.document = { getElementById: function () { return null; }, createElement: el, head: el(), addEventListener: function () {} };
global.matchMedia = function () { return { matches: false }; };
global.requestAnimationFrame = function (cb) { frames.push(cb); return frames.length; };
global.cancelAnimationFrame = function () {};
Object.defineProperty(global, 'performance', { value: { now: function () { return clock; } }, configurable: true, writable: true });

var RIG = require('../rig.js');
// play the stage for ms of screen time, 16 ms a frame
function play(ms) {
  for (var t = 0; t < ms; t += 16) { clock += 16; var f = frames; frames = []; f.forEach(function (cb) { cb(clock); }); }
}
function team() { var st = RIG.stage(el(), { hud: 'none', team: true }); st.set(['kes', 'vee'], ['nova', 'tex']); play(100); return st; }
function settled(st) {
  var s = st.stats(), L = RIG.teamLayout(RIG.W);
  assert.equal(s.queued, 0, 'nothing left to play');
  assert.equal(s.team.question, false, 'no tag question showing');
  assert.deepEqual(s.team.guard, [false, false], 'no guard held up');
  [0, 1].forEach(function (i) { assert.ok(Math.abs(s.team.x[i] - L.active[i]) <= 1, 'fighter ' + i + ' back at the usual spot: ' + s.team.x[i]); });
  assert.deepEqual(s.team.onStage, [1, 1, 0, 0], 'the partners on the bench');
}

test('a tag question opened behind a queued signature closes cleanly', function () {
  var st = team(), hits = 0;
  st.play('B', 'medium'); // a move still playing, so the signature waits in the queue
  st.signature('A', function () { hits++; });
  assert.equal(st.stats().queued, 1, 'the signature is queued');
  st.tagQuestion(true); // asked for while the signature is still to play
  play(6000);
  assert.equal(hits, 1);
  var open = st.stats().team;
  assert.equal(open.question, true, 'the question shows once the signature is over');
  assert.deepEqual(open.guard, [true, true], 'and the fighters hold their guard, backed off');
  st.tagQuestion(false);
  play(2000);
  settled(st);
});

test('the end state does not depend on how full the queue was', function () {
  // the same calls with the queue empty, and with two moves and a signature still to play
  var quiet = team();
  quiet.tagQuestion(true); play(2000); quiet.tagQuestion(false); play(2000);
  settled(quiet);
  var busy = team();
  busy.play('A', 'medium'); busy.play('B', 'light'); busy.signature('B', null);
  busy.tagQuestion(true); busy.tagQuestion(false); // opened and closed before any of it played
  play(8000);
  settled(busy);
  busy.signature('A', null); busy.tagQuestion(true); play(5000); busy.tagQuestion(false); play(2000);
  settled(busy);
});

test('the YOU marker stays on its member through a tag and back', function () {
  var st = team();
  assert.equal(st.stats().team.you, null, 'no marker until asked for');
  st.you('A', 1); // the benched partner on the left
  var y = st.stats().team.you;
  assert.equal(y.side, 0); assert.equal(y.idx, 1);
  assert.equal(y.onStage, 0, 'on the bench');
  assert.equal(y.x, Math.round(RIG.teamLayout(RIG.W).bench[0]), 'above the bench spot');
  st.tag('A'); play(2000);
  y = st.stats().team.you;
  assert.equal(y.idx, 1, 'still the same member');
  assert.equal(y.onStage, 1, 'now fighting');
  assert.equal(y.x, st.stats().team.x[0], 'and drawn where that member stands');
  st.tag('A'); play(2000);
  y = st.stats().team.you;
  assert.equal(y.onStage, 0, 'back on the bench');
  assert.ok(Math.abs(y.x - RIG.teamLayout(RIG.W).bench[0]) <= 1, 'above the bench spot again');
  st.you(null);
  assert.equal(st.stats().team.you, null, 'null hides it');
});
