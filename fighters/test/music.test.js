'use strict';
var test = require('node:test');
var assert = require('node:assert/strict');
var S = require('../music.js');

test('the loop is 20 whole bars at 150 bpm', function () {
  assert.equal(S.bars.length, 20);
  assert.ok(Math.abs(S.seconds - 32) < 1e-9);
});

test('every lead note fits inside its bar and names a real pitch', function () {
  S.bars.forEach(function (b, i) {
    var end = 0;
    b.lead.forEach(function (n) {
      assert.ok(n[0] >= end, 'bar ' + (i + 1) + ': notes do not overlap');
      assert.ok(n[0] + n[2] <= S.steps, 'bar ' + (i + 1) + ': note ends inside the bar');
      var m = S.midi(n[1]);
      assert.ok(m >= 60 && m <= 90, 'bar ' + (i + 1) + ': ' + n[1] + ' is in the lead range');
      end = n[0] + n[2];
    });
  });
});

test('every bar has a known chord and style with 16-step patterns', function () {
  S.bars.forEach(function (b) {
    assert.ok(S.chords[b.chord], b.chord);
    var st = S.styles[b.style];
    assert.equal(st.bass.length, S.steps);
    ['kick', 'snare', 'hat', 'open', 'stab'].forEach(function (k) { st[k].forEach(function (s) { assert.ok(s >= 0 && s < S.steps); }); });
  });
});
