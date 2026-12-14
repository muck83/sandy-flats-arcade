var test = require('node:test'), assert = require('node:assert');
var L = require('./lib.js').L;
function room() {
  return {
    players: { a: {}, b: {}, c: {} },
    matches: { 1: { m0: { a: 'a', b: 'b', w: 'a' }, m1: { a: 'c', b: 'bot', w: 'bot' } }, 2: { m0: { a: 'a', b: 'c', w: 'c' }, m1: { a: 'b', b: 'bot' } } },
    progress: { 1: { a: { pts: 500 }, b: { pts: 400 }, c: { pts: 100 }, 'bot-c': { pts: 300 } }, 2: { a: { pts: 200 }, c: { pts: 350 }, b: { pts: 90 } } }
  };
}
test('tally: wins and points from finished rounds only, bot left out', function () {
  var t = L.tally(room());
  assert.deepStrictEqual(t, { a: { wins: 1, pts: 700 }, b: { wins: 0, pts: 400 }, c: { wins: 1, pts: 450 } });
});
test('tally: the same however many times it runs', function () {
  var r = room(); assert.deepStrictEqual(L.tally(r), L.tally(r));
});
test('standings order: wins, then points', function () {
  assert.deepStrictEqual(L.ranked(room()), ['a', 'c', 'b']);
});
