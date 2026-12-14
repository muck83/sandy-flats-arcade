var test = require('node:test'), assert = require('node:assert');
var L = require('./lib.js').L;
function P(id, wins, pts, gone) { return { id: id, wins: wins, pts: pts, gone: gone }; }
function ids(pairs) { var a = []; pairs.forEach(function (p) { a.push(p[0], p[1]); }); return a; }

test('odd number: one bot match, everyone once', function () {
  var ps = 'abcdefg'.split('').map(function (c) { return P(c, 0, 0); });
  var pr = L.pair(ps, [], L.rng(1));
  assert.strictEqual(pr.length, 4);
  assert.strictEqual(pr.filter(function (p) { return p[1] === 'bot'; }).length, 1);
  var all = ids(pr).filter(function (x) { return x !== 'bot'; }).sort();
  assert.deepStrictEqual(all, 'abcdefg'.split(''));
});

test('winners meet winners, avoiding rematches', function () {
  var ps = [P('d', 0, 100), P('a', 2, 900), P('c', 1, 300), P('b', 2, 800)];
  var pr = L.pair(ps, [[['a', 'b'], ['c', 'd']]], L.rng(1)).map(function (p) { return p.slice().sort().join(''); }).sort();
  assert.deepStrictEqual(pr, ['ac', 'bd']);
  var pr2 = L.pair(ps, [], L.rng(1)).length; assert.strictEqual(pr2, 2);
  var later = L.pair(ps, [[['a', 'c'], ['b', 'd']]], L.rng(1)).map(function (p) { return p.slice().sort().join(''); }).sort();
  assert.deepStrictEqual(later, ['ab', 'cd']);
});

test('players who left are skipped', function () {
  var pr = L.pair([P('a', 0, 0), P('b', 0, 0, true), P('c', 0, 0)], [], L.rng(2));
  assert.ok(ids(pr).indexOf('b') < 0);
  assert.strictEqual(pr.length, 1);
});

test('the bot goes to someone else next round', function () {
  var ps = [P('a', 1, 500), P('b', 1, 400), P('c', 0, 300), P('d', 0, 200), P('e', 0, 100)];
  var pr = L.pair(ps, [[['a', 'b'], ['c', 'd'], ['e', 'bot']]], L.rng(3));
  var botp = pr.filter(function (p) { return p[1] === 'bot'; })[0];
  assert.ok(botp && botp[0] !== 'e', JSON.stringify(pr));
});

test('same seed, same pairs', function () {
  var ps = 'abcdef'.split('').map(function (c) { return P(c, 0, 0); });
  assert.deepStrictEqual(L.pair(ps, [], L.rng(9)), L.pair(ps, [], L.rng(9)));
});
