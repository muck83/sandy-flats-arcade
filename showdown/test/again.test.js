var test = require('node:test'), assert = require('node:assert');
var L = require('./lib.js').L;

test('again: a new game on the same PIN keeps the players and clears the last game', function () {
  var map = L.again({ rounds: 2, eqs: 4, level: 'both', mode: 'fill' }, 1234);
  assert.deepStrictEqual(map, { settings: { rounds: 2, eqs: 4, level: 'both', mode: 'fill' }, phase: 'lobby', round: 0, matches: null, progress: null, score: null, created: 1234 });
  assert.ok(!('players' in map) && !('host' in map), 'players and host stay');
});
test('again: after it, the old scores are gone from the standings', function () {
  var room = { players: { a: { n: 'A' }, b: { n: 'B' } }, matches: { 1: { m0: { a: 'a', b: 'b', w: 'a' } } }, progress: { 1: { a: { pts: 300 }, b: { pts: 100 } } }, score: { a: { wins: 1, pts: 300 }, b: { wins: 0, pts: 100 } } };
  var map = L.again({ rounds: 3, eqs: 3, level: 'two', mode: 'std' }, 5);
  Object.keys(map).forEach(function (k) { if (map[k] === null) delete room[k]; else room[k] = map[k]; });
  assert.deepStrictEqual(L.tally(room), { a: { wins: 0, pts: 0 }, b: { wins: 0, pts: 0 } });
  assert.deepStrictEqual(Object.keys(room.players), ['a', 'b']);
});
