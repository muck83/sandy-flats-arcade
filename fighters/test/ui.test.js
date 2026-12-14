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
  assert.ok(g.indexOf('<svg class="qgraph" viewBox="0 0 220 220"') >= 0);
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
  nums.forEach(function (n) { assert.ok(n >= 0 && n <= 220, String(n)); });
});

test('a segment limits the line to the marked points', function () {
  var full = UI.cardHtml({ text: 't', graph: { m: 1, b: 0, pts: [] } });
  var seg = UI.cardHtml({ text: 't', graph: { m: 1, b: 0, pts: [], seg: [-2, 3] } });
  var line = function (h) { return h.match(/<line class="gline"[^>]*>/)[0]; };
  assert.ok(line(full).indexOf('x1="10"') >= 0 && line(full).indexOf('x2="210"') >= 0, 'full grid without seg');
  assert.ok(line(seg).indexOf('x1="90"') >= 0 && line(seg).indexOf('x2="140"') >= 0, line(seg));
  assert.ok(seg.indexOf('aria-label="Graph on a grid from −10 to 10"') >= 0);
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
