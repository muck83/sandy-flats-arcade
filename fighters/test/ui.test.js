'use strict';
var test = require('node:test');
var assert = require('node:assert/strict');
var UI = require('../ui.js');

test('card text, table and graph', function () {
  var t = UI.cardHtml({ text: 'Find f(2)', table: { x: [0, 1, 2], y: [-3, '?', 5] } });
  assert.equal((t.match(/<tr>/g) || []).length, 2);
  assert.equal((t.match(/class="ask"/g) || []).length, 1);
  assert.ok(t.indexOf('<p class="qtext">Find f(2)</p>') >= 0);
  assert.ok(t.indexOf('>f(x)<') >= 0 && t.indexOf('>x<') >= 0);
  assert.ok(t.indexOf('>−3<') >= 0, 'negative in a table has no brackets');
  var bonus = UI.cardHtml({ text: 'b', table: { x: ['?', 1], y: [2, -4] } });
  assert.equal((bonus.match(/class="ask"/g) || []).length, 1);
  var g = UI.cardHtml({ text: 'Read the graph', graph: { m: 1, b: 0, pts: [[-2, -2], [0, 0], [3, 3], [5, 5]] } });
  assert.equal((g.match(/<circle/g) || []).length, 4);
  assert.ok(g.indexOf('<svg class="qgraph" viewBox="0 0 284 284"') >= 0);
  assert.ok(g.indexOf(' style=') < 0 && g.indexOf('stroke="#') < 0, 'classes, not inline colours');
  assert.ok(UI.cardHtml({ text: '−4 − (−9) = ?' }).indexOf('−4 − (−9) = ?') >= 0);
  var e = UI.cardHtml({ text: 'a < b & "c" > d' });
  assert.ok(e.indexOf('a &lt; b &amp; &quot;c&quot; &gt; d') >= 0);
  assert.ok(e.indexOf('<b') < 0);
});

test('graph line is clipped to the grid', function () {
  var g = UI.cardHtml({ text: 't', graph: { m: 3, b: 5, pts: [] } });
  assert.ok(/<line class="gline"/.test(g));
  var nums = (g.match(/<line class="gline"[^>]*>/)[0].match(/-?\d+(\.\d+)?/g) || []).map(Number);
  nums.forEach(function (n) { assert.ok(n >= 0 && n <= 284, String(n)); });
});

test('a segment limits the line to the marked points', function () {
  var full = UI.cardHtml({ text: 't', graph: { m: 1, b: 0, pts: [] } });
  var seg = UI.cardHtml({ text: 't', graph: { m: 1, b: 0, pts: [], seg: [-2, 3] } });
  var line = function (h) { return h.match(/<line class="gline"[^>]*>/)[0]; };
  assert.ok(line(full).indexOf('x1="22"') >= 0 && line(full).indexOf('x2="262"') >= 0, 'full grid without seg');
  assert.ok(line(seg).indexOf('x1="102"') >= 0 && line(seg).indexOf('x2="202"') >= 0, line(seg));
  assert.ok(seg.indexOf('aria-label="Graph on a grid from −6 to 6"') >= 0);
});

test('pad parses awkward input', function () {
  assert.equal(UI.parse(''), null);
  assert.equal(UI.parse('−'), null);
  assert.equal(UI.parse('−0'), 0);
  assert.ok(Object.is(UI.parse('−0'), 0));
  assert.equal(UI.parse('007'), 7);
  assert.equal(UI.parse('−12'), -12);
  assert.equal(UI.press('−', '−'), '');
  assert.equal(UI.press('5', '−'), '−5');
  assert.equal(UI.press('', '−'), '−');
  assert.equal(UI.press('12345'.slice(0, 4), '5'), '1234');
  assert.equal(UI.press('−1234', '5'), '−1234');
  assert.equal(UI.press('', '⌫'), '');
  assert.equal(UI.press('−', '⌫'), '');
  assert.equal(UI.press('12', '⌫'), '1');
  assert.equal(UI.press('1', 'x'), '1');
});

test('graph labels every 2 and uses big marks', function () {
  var g = UI.cardHtml({ text: 't', graph: { m: 1, b: 0, pts: [[1, 1]] } });
  var labels = (g.match(/<text class="glabel"[^>]*>[^<]*</g) || []).map(function (t) { return t.replace(/^.*>([^<]*)<$/, '$1'); });
  assert.deepEqual(labels.filter(function (v, i) { return i % 2 === 0; }), ['−6', '−4', '−2', '2', '4', '6']);
  assert.equal(labels.length, 12, 'six on each axis');
  assert.ok(/<circle[^>]*r="6.5"/.test(g));
});

test('cardHtml with figHtml', function () {
  var fig = '<svg class="u3fig"><circle r="3"/></svg>';
  var h = UI.cardHtml({ text: 'Which graph?', figHtml: fig });
  assert.equal(h.split(fig).length - 1, 1, 'figure appears once');
  assert.ok(h.indexOf('<div class="qfig">' + fig + '</div>') > h.indexOf('class="qtext"'), 'inside qfig, after the text');
  assert.ok(UI.cardHtml({ text: 'plain' }).indexOf('qfig') < 0, 'no qfig without a figure');
});

test('choice keys', function () {
  assert.equal(UI.choiceKey('1', 3), 0);
  assert.equal(UI.choiceKey('3', 3), 2);
  assert.equal(UI.choiceKey('4', 3), -1, 'beyond the options');
  assert.equal(UI.choiceKey('4', 4), 3);
  assert.equal(UI.choiceKey('0', 4), -1);
  assert.equal(UI.choiceKey('5', 4), -1);
  assert.equal(UI.choiceKey('a', 4), -1);
  assert.equal(UI.choiceKey('Enter', 4), -1);
  assert.equal(UI.choiceKey('12', 4), -1);
});

test('a held key answers a tap-one question once', function () {
  var handlers = {}, picks = [];
  var doc = { addEventListener: function (t, f) { handlers[t] = f; }, removeEventListener: function (t) { delete handlers[t]; } };
  var el = { innerHTML: '', addEventListener: function () { }, removeEventListener: function () { }, contains: function () { return true; } };
  var had = global.document; global.document = doc;
  try {
    var c = UI.choices(el, ['a', 'b', 'c'], function (i) { picks.push(i); });
    var key = function (k, repeat) { handlers.keydown({ key: k, repeat: !!repeat, preventDefault: function () { } }); };
    key('2'); key('2', true); key('2', true); key('3');
    assert.deepEqual(picks, [1, 2]);
    c.destroy();
    assert.equal(handlers.keydown, undefined);
  } finally { global.document = had; }
});

/* ---------- the dance bonus (UI.dance and its pure helpers) ---------- */
var F = require('../logic.js');

test('dance timing fills the dance', function () {
  assert.equal(UI.DANCE.lead + 4 * UI.DANCE.beat, F.RULES.DANCE_MS);
  assert.equal(UI.danceTarget(0), 2000);
  assert.equal(UI.danceTarget(3), 5000);
});

test('danceKey', function () {
  assert.equal(UI.danceKey('ArrowUp'), 'up');
  assert.equal(UI.danceKey('ArrowDown'), 'down');
  assert.equal(UI.danceKey('ArrowLeft'), 'left');
  assert.equal(UI.danceKey('ArrowRight'), 'right');
  assert.equal(UI.danceKey('Enter'), null);
  assert.equal(UI.danceKey('4'), null);
});

test('danceJudge: all, three and none', function () {
  var p = ['up', 'right', 'up', 'left'];
  var at = function (dirs) { return dirs.map(function (d, k) { return { dir: d, t: UI.danceTarget(k) }; }); };
  assert.equal(UI.danceJudge(p, at(p)), 4);
  assert.equal(UI.danceJudge(p, at(['up', 'right', 'down', 'left'])), 3);
  assert.equal(UI.danceJudge(p, []), 0);
  var off = at(p); off[1] = { dir: 'right', t: UI.danceTarget(1) + 401 };
  assert.equal(UI.danceJudge(p, off), 3, 'a press 401 ms off a target is ignored');
  var early = at(p); early[2] = { dir: 'up', t: UI.danceTarget(2) - 401 };
  assert.equal(UI.danceJudge(p, early), 3);
  var edge = at(p); edge[0] = { dir: 'up', t: UI.danceTarget(0) + 400 };
  assert.equal(UI.danceJudge(p, edge), 4, 'exactly on the window edge counts');
});

test('danceJudge: first press in the window decides', function () {
  var p = ['up', 'right', 'up', 'left'], presses = [];
  for (var k = 0; k < 4; k++) ['up', 'down', 'left', 'right'].forEach(function (d, j) { presses.push({ dir: d, t: UI.danceTarget(k) - 300 + j * 100 }); });
  assert.equal(UI.danceJudge(p, presses), 2);
});

test('the dance widget: keys, one onDone, Skip and destroy', function () {
  var handlers = {}, timers = [], clock = 0, done = [], skips = 0;
  var doc = { addEventListener: function (t, f) { handlers[t] = f; }, removeEventListener: function (t, f) { if (handlers[t] === f) delete handlers[t]; } };
  var node = function () { return { className: '', style: {}, textContent: '', classList: { add: function () { }, remove: function () { }, toggle: function () { } }, setAttribute: function () { } }; };
  var clicks = null;
  var el = {
    innerHTML: '',
    addEventListener: function (t, f) { if (t === 'click') clicks = f; }, removeEventListener: function (t) { if (t === 'click') clicks = null; },
    contains: function () { return true; },
    querySelector: function () { return node(); }, querySelectorAll: function () { return [node(), node(), node(), node()]; }
  };
  var had = { d: global.document, s: global.setInterval, c: global.clearInterval };
  global.document = doc;
  global.setInterval = function (f) { timers.push(f); return timers.length; };
  global.clearInterval = function (id) { timers[id - 1] = null; };
  try {
    var p = ['up', 'right', 'up', 'left'];
    var w = UI.dance(el, { pattern: p, reduce: true, now: function () { return clock; }, onDone: function (h) { done.push(h); }, onSkip: function () { skips++; } });
    assert.ok(el.innerHTML.indexOf('Dance bonus!') >= 0 && el.innerHTML.indexOf('Match the arrows') >= 0 && el.innerHTML.indexOf('Skip') >= 0);
    var key = function (k, x) { var e = Object.assign({ key: k, repeat: false, prevented: false, preventDefault: function () { e.prevented = true; } }, x || {}); handlers.keydown(e); return e; };
    var run = function () { timers.forEach(function (f) { if (f) f(); }); };
    var keys = { up: 'ArrowUp', right: 'ArrowRight', left: 'ArrowLeft', down: 'ArrowDown' };
    p.forEach(function (d, k) {
      clock = UI.danceTarget(k);
      assert.equal(key(keys[d]).prevented, true);
      run();
    });
    assert.equal(key('ArrowUp', { ctrlKey: true }).prevented, false, 'Ctrl+arrow is left alone');
    clock = F.RULES.DANCE_MS; run(); run();
    assert.deepEqual(done, [4], 'onDone once with all four');
    assert.equal(handlers.keydown, undefined, 'listener gone after the end');
    w.destroy();

    // a held key repeats: ignored; Skip calls onSkip once and nothing else
    done = []; clock = 0; timers = [];
    var w2 = UI.dance(el, { pattern: p, reduce: false, now: function () { return clock; }, onDone: function (h) { done.push(h); }, onSkip: function () { skips++; } });
    clock = UI.danceTarget(0);
    assert.equal(key('ArrowUp', { repeat: true }).prevented, false);
    var skipBtn = { getAttribute: function (a) { return a === 'data-d' ? 'skip' : null; } };
    var onClick = clicks; // the widget lets go of its click listener on Skip; a second tap on the old one does nothing
    onClick({ target: { closest: function () { return skipBtn; } } });
    onClick({ target: { closest: function () { return skipBtn; } } });
    assert.equal(clicks, null, 'click listener removed');
    clock = F.RULES.DANCE_MS; run();
    assert.equal(skips, 1);
    assert.deepEqual(done, []);
    w2.destroy();

    // destroy: no callback ever
    done = []; clock = 0; timers = [];
    var w3 = UI.dance(el, { pattern: p, reduce: true, now: function () { return clock; }, onDone: function (h) { done.push(h); }, onSkip: function () { skips++; } });
    w3.destroy();
    clock = F.RULES.DANCE_MS; run();
    assert.deepEqual(done, []);
    assert.equal(skips, 1);
    assert.equal(handlers.keydown, undefined);
  } finally { global.document = had.d; global.setInterval = had.s; global.clearInterval = had.c; }
});

test('the pad leaves keys alone while a dance is up; the arrow buttons are named', function () {
  var handlers = [], timers = [], got = [];
  var doc = { addEventListener: function (t, f) { if (t === 'keydown') handlers.push(f); }, removeEventListener: function (t, f) { handlers = handlers.filter(function (h) { return h !== f; }); }, activeElement: null };
  var node = function () { return { className: '', style: {}, textContent: '', classList: { add: function () { }, remove: function () { }, toggle: function () { } }, setAttribute: function () { } }; };
  var mk = function () {
    return { innerHTML: '', addEventListener: function () { }, removeEventListener: function () { }, contains: function () { return true; },
      querySelector: function () { return node(); }, querySelectorAll: function () { return [node(), node(), node(), node()]; } };
  };
  var had = { d: global.document, s: global.setInterval, c: global.clearInterval };
  global.document = doc;
  global.setInterval = function (f) { timers.push(f); return timers.length; };
  global.clearInterval = function (id) { timers[id - 1] = null; };
  try {
    var pad = UI.pad(mk(), function (n) { got.push(n); });
    var key = function (k) { var e = { key: k, prevented: false, preventDefault: function () { e.prevented = true; } }; handlers.slice().forEach(function (h) { h(e); }); return e; };
    key('7'); key('Enter');
    assert.deepEqual(got, [7]);
    var box = mk(), w = UI.dance(box, { pattern: ['up', 'down', 'left', 'right'], reduce: true, now: function () { return 0; }, onDone: function () { }, onSkip: function () { } });
    ['up', 'down', 'left', 'right'].forEach(function (d) {
      assert.ok(box.innerHTML.indexOf('aria-label="' + d.charAt(0).toUpperCase() + d.slice(1) + ' arrow"') >= 0, d);
    });
    key('4');
    var enter = key('Enter');
    assert.equal(enter.prevented, false, 'Enter reaches the focused dance button');
    assert.deepEqual(got, [7], 'no answer typed during the dance');
    w.destroy();
    key('5'); key('Enter');
    assert.deepEqual(got, [7, 5], 'the pad works again after the dance');
    pad.destroy();
  } finally { global.document = had.d; global.setInterval = had.s; global.clearInterval = had.c; }
});

/* ---------- Tag team clarity: the how-to card, the role pill and the phone's Tag bar ---------- */
test('tagHowTo: four short lines with the partner named', function () {
  var l = UI.tagHowTo('Ana');
  assert.equal(l.length, 4);
  assert.equal(l[0], 'You and Ana are a team. One fights, one waits on the bench.');
  assert.ok(/Combo!/.test(l[1]) && /each solve half/.test(l[2]) && /Call your partner/.test(l[3]));
  assert.ok(l.join(' ').indexOf('\u2014') < 0, 'no em dashes');
});

test('teamCard: each student is told what to do, and never shown a blank wait', function () {
  function st(o) { return Object.assign({ step: 1, can: true, help: false, turn: true, wait: 0, done: false }, o); }
  var o = { mate: 'Ana', by: '', tri: '', blocks: 0 };
  assert.deepEqual(UI.teamCard(st({}), o), { head: 'Team question', card: 'a', tri: '', locked: false, sub: 'Your answer is ▲. Ana needs it!' });
  var w = UI.teamCard(st({ help: true, turn: false }), o); assert.equal(w.card, 'b'); assert.equal(w.locked, true); assert.ok(/Ana is finding/.test(w.sub));
  assert.equal(UI.teamCard(st({ help: true }), o).head, 'Help Ana!');
  var two = UI.teamCard(st({ step: 2 }), { mate: 'Ana', by: 'Ana', tri: '\u221212', blocks: 0 }); assert.equal(two.tri, '\u221212'); assert.ok(/Ana found/.test(two.sub));
  assert.equal(UI.teamCard(st({ step: 2, help: true, turn: false }), o).locked, true);
  var miss = UI.teamCard(st({ wait: 900 }), o); assert.equal(miss.locked, true); assert.ok(/Try again/.test(miss.sub));
  assert.equal(UI.teamCard(st({ step: 3 }), o).card, 'block');
  assert.ok(/halved/.test(UI.teamCard(st({ step: 3, done: true }), { mate: 'Ana', blocks: 2 }).sub));
});

test('tagRole: the pill for fighting, the bench and the tag question', function () {
  assert.equal(UI.tagRole('on', 'Kes'), 'You\'re fighting as Kes. Answer to hit.');
  assert.equal(UI.tagRole('bench'), 'You\'re on the bench. Right answers fill the Tag bar.');
  assert.equal(UI.tagRole('tq'), 'Tag team question!');
  assert.equal(UI.tagRole('on'), 'You\'re fighting. Answer to hit.', 'no fighter name: the plain pill');
});

test('tagBar: five notches, full at five, clamped', function () {
  var b = UI.tagBar(3);
  assert.deepEqual(b.notches, [true, true, true, false, false]);
  assert.equal(b.full, false); assert.equal(b.text, 'Tag bar');
  var f = UI.tagBar(7);
  assert.deepEqual(f.notches, [true, true, true, true, true]);
  assert.equal(f.full, true); assert.equal(f.text, 'Full! Press Tag Team!');
  assert.equal(UI.tagBar(5).full, true);
  var z = UI.tagBar(-1);
  assert.deepEqual(z.notches, [false, false, false, false, false]); assert.equal(z.full, false);
  assert.equal(UI.tagBar(undefined).notches.filter(Boolean).length, 0);
});

test('Tag team copy has no em dashes', function () {
  var all = UI.tagHowTo('Ana').concat([UI.tagRole('on', 'Kes'), UI.tagRole('bench'), UI.tagRole('tq'), UI.tagBar(2).text, UI.tagBar(5).text]);
  all.forEach(function (s) { assert.equal(s.indexOf('—'), -1, s); });
});
