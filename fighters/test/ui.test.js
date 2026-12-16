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

/* ---------- Tag team clarity: the how-to card, the role pill and the phone's Tag bar ---------- */
test('tagHowTo: the three lines with the partner named', function () {
  assert.deepEqual(UI.tagHowTo('Ana'), [
    'You and Ana are a team. One fights, one waits on the bench.',
    'On the bench, every right answer fills your Tag bar.',
    'Full bar? Press Tag Team! for a team question and a big hit. Press Tag to swap places.'
  ]);
  assert.equal(UI.tagHowTo('Bob Loop')[0], 'You and Bob Loop are a team. One fights, one waits on the bench.');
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
