// The animated move on the scale: captions for each stage (Showdown turns them on) and a slower pace.
var test = require('node:test'), assert = require('node:assert');
var ALG = require('./alg.js');

function fakeScale() { return { trays: [], draw: function () { }, gen: 0 }; }
function run(eq, op, v, opt) {
  return new Promise(function (done) {
    var caps = [], t0 = Date.now(), Hk = Object.assign({ draw: function () { }, end: function (after) { done({ caps: caps, ms: Date.now() - t0, after: after }); } }, opt || {});
    if (!Hk.noSay) Hk.say = function (s) { caps.push(s); };
    ALG.play(fakeScale(), ALG.parseEq(eq), op, v, false, Hk);
  });
}
var c = function (n) { return { k: 'c', q: ALG.Q(n) }; }, x = function (n) { return { k: 'x', q: ALG.Q(n) }; };

test('subtract: what is taken away, what cancels, then the new equation', async function () {
  var r = await run('2x + 3 = 11', 'sub', c(3), { pace: 0.05 });
  assert.deepStrictEqual(r.caps, ['Subtract 3 from both sides', '+3 and −3 make zero', '2x = 8']);
});
test('subtract x: the x tiles cancel', async function () {
  var r = await run('3x + 2 = x + 10', 'sub', x(1), { pace: 0.05 });
  assert.deepStrictEqual(r.caps, ['Subtract x from both sides', '+x and −x make zero', '2x + 2 = 10']);
});
test('add with nothing to cancel skips the cancel caption', async function () {
  var r = await run('x = 5', 'add', c(2), { pace: 0.05 });
  assert.deepStrictEqual(r.caps, ['Add 2 to both sides', 'x + 2 = 7']);
});
test('divide into equal groups', async function () {
  var r = await run('2x = 8', 'div', ALG.Q(2), { pace: 0.05 });
  assert.deepStrictEqual(r.caps, ['Split each side into 2 equal groups', 'Keep one group: x = 4']);
});
test('divide when the tiles cannot split', async function () {
  var r = await run('5x = 35', 'div', ALG.Q(5), { pace: 0.05 });
  assert.deepStrictEqual(r.caps, ['Divide both sides by 5', 'x = 7']);
});
test('open the brackets and collect like terms', async function () {
  var r = await run('3(x + 2) = 12', 'open', null, { pace: 0.05 });
  assert.deepStrictEqual(r.caps, ['Open the brackets: multiply each term inside', '3x + 6 = 12']);
  var k = await run('3x - x = 8', 'collect', null, { pace: 0.05 });
  assert.deepStrictEqual(k.caps, ['Collect like terms: opposites make zero', '2x = 8']);
});
test('multiply by making copies', async function () {
  var r = await run('x = 3', 'mul', ALG.Q(2), { pace: 0.05 });
  assert.deepStrictEqual(r.caps, ['Make 2 copies of each side', 'Open the copies', '2x = 6']);
});
test('pace stretches the animation; the default pace is unchanged', async function () {
  var slow = await run('2x + 3 = 11', 'sub', c(3), { pace: 0.5 }), plain = await run('2x + 3 = 11', 'sub', c(3), { noSay: true });
  assert.ok(plain.ms >= 1350 && plain.ms < 1700, 'default ' + plain.ms);   // 650 + 750, as before
  assert.ok(slow.ms >= 650 && slow.ms < 1000, 'half pace ' + slow.ms);
  assert.strictEqual(ALG.eqTxt(plain.after), '2x = 8');
});
