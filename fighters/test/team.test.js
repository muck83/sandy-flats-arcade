'use strict';
var test = require('node:test');
var assert = require('node:assert/strict');
var F = require('../logic.js');
var T = require('../team.js');
var SD = require('../../showdown/logic.js');

function q() { return { T: 5000, bonus: false }; }
function fight(a, b, first) { return { A: a, B: b, first: first || { A: 0, B: 0 } }; }
function sim(a, b, up, first) { return T.simulate(fight(a, b, first), q, up); }
// right answers with given took, spaced 1000 ms apart from start
function rights(tooks, start, i0) {
  return tooks.map(function (t, k) { return [(i0 || 0) + k, 1, (start || 0) + (k + 1) * 1000, t]; });
}
function moves(s) { return s.events.map(function (e) { return e.move; }); }
function n(x, c) { var a = []; for (var k = 0; k < c; k++) a.push(x); return a; }
// a log that fills a bar: 5 right bench answers by 5000 ms
function filler() { return rights(n(1000, 5)); }

test('events: normalised, sorted, malformed and answers dropped', function () {
  var raw = { x: ['tq', 0, 1, true, 9000], y: ['tag', 5000], z: [0, 1, 1000, 900], w: ['tt', 7000], v: ['tag', -1], u: ['tq', 0.5, 1, 1, 1], t: ['nope', 3],
    s: ['call', 'in', 4000], r: ['call', 'rude words', 4100], q: ['tq', 0, 4, 1, 50], p: ['tq', 0, 1, 60] };
  assert.deepEqual(T.events(raw), [{ t: 'call', c: 'in', at: 4000 }, { t: 'tag', at: 5000 }, { t: 'tt', at: 7000 }, { t: 'tq', k: 0, step: 1, ok: 1, at: 9000 }]);
  // several tries at one question are kept, in order, a repeat only once
  assert.deepEqual(T.events([['tq', 1, 2, 1, 900], ['tq', 1, 2, 0, 400], ['tq', 1, 2, 0, 400]]), [{ t: 'tq', k: 1, step: 2, ok: 0, at: 400 }, { t: 'tq', k: 1, step: 2, ok: 1, at: 900 }]);
  // a reload writes the same entries back
  assert.deepEqual(T.entries(raw), [['call', 'in', 4000], ['tag', 5000], ['tt', 7000], ['tq', 0, 1, 1, 9000]]);
  // the tag entries never reach the Solo log
  assert.deepEqual(F.normLog(raw), [[0, 1, 1000, 900]]);
});

test('active answers fight like solo', function () {
  var a = rights([1000, 2000, 4000, 1000, 1000, 6000, 1000, 1000, 1000, 1000, 1000, 1000]).concat([[12, 0, 14000, 3000]]);
  var b = [[0, 1, 1500, 2500], [1, 0, 3000, 1000], [2, 1, 5000, 9000], [3, 1, 7000, 13000], [4, 1, 9000, 1000]];
  var solo = F.simulate(a, b, q);
  var team = sim([a, []], [b, []]);
  function strip(e) { return [e.at, e.side || e.team, e.move, e.dmg]; }
  assert.deepEqual(team.events.map(strip), solo.events.map(strip));
  assert.deepEqual(team.hp, { A: [solo.hp.A, 100], B: [solo.hp.B, 100] });
  assert.deepEqual(team.right, solo.right); assert.deepEqual(team.took, solo.took);
  // also when the second partner starts
  var t2 = sim([[], a], [[], b], undefined, { A: 1, B: 1 });
  assert.deepEqual(t2.events.map(strip), solo.events.map(strip));
  // a knockout the same as Solo
  var ko = rights(n(1000, 12));
  assert.equal(F.simulate(ko, [], q).endAt, sim([ko, []], [[], []]).endAt);
  assert.deepEqual(sim([ko, []], [[], []]).ko, { team: 'B', idx: 0 });
});

test('bench fills the bar', function () {
  var bench = rights(n(1000, 4)).concat([[4, 0, 5000, 1000], [5, 1, 6000, 20000], [6, 1, 7000, 1000], [7, 0, 8000, 1000]]);
  var s = sim([[], bench], [[], []]);
  assert.equal(s.bar.A, 5);
  assert.deepEqual(s.hp, { A: [100, 100], B: [100, 100] }, 'bench answers hit nobody');
  assert.deepEqual(moves(s), ['notch', 'notch', 'notch', 'notch', 'benchWrong', 'notch', 'notch', 'benchWrong']);
  assert.deepEqual(s.events.map(function (e) { return e.bar.A; }), [1, 2, 3, 4, 4, 5, 5, 5]);
  assert.equal(s.right.A, 6, 'bench right answers count for the team');
  assert.deepEqual(sim([[], bench.slice(0, 5)], [[], []]).bar, { A: 4, B: 0 });
});

test('tag swaps and keeps health', function () {
  var a1 = rights([1000, 1000]).concat([['tag', 2500]]);
  var a2 = [[0, 1, 6500, 1000]]; // more than 4 s after A0's last, so no combo
  var b1 = [[0, 1, 1500, 1000], [1, 1, 4000, 1000]];
  var s = sim([a1, a2], [b1, []]);
  assert.deepEqual(moves(s), ['launcher', 'launcher', 'launcher', 'tag', 'launcher', 'launcher']);
  // the hit before the tag landed on A0, the one after on A1; A1's first hit is a launcher (own streak)
  assert.deepEqual(s.hp, { A: [89, 89], B: [67, 100] });
  assert.equal(s.active.A, 1);
  var tag = s.events[3];
  assert.equal(tag.team, 'A'); assert.equal(tag.active.A, 1);
  // A0's answer after the swap is a bench answer
  var s2 = sim([a1.concat([[2, 1, 11000, 1000]]), a2], [[], []]);
  assert.equal(s2.bar.A, 1); assert.equal(s2.hp.B[0], 100 - 22 - 11);
  // a swap back later keeps each fighter's own streak and meter
  var back = rights([1000, 1000]).concat([['tag', 2500], ['tag', 6000], [2, 1, 7000, 1000]]);
  var s3 = sim([back, []], [[], []]);
  assert.equal(s3.events[s3.events.length - 1].move, 'chain');
  assert.equal(s3.active.A, 0);
});

test('simultaneous tags', function () {
  var both = sim([[['tag', 4000]], [['tag', 4000]]], [[], []]);
  assert.equal(moves(both).filter(function (m) { return m === 'tag'; }).length, 1);
  assert.equal(both.active.A, 1);
  var close = sim([[['tag', 4000]], [['tag', 6999]]], [[], []]);
  assert.equal(close.active.A, 1, 'within 3 s: one swap');
  var apart = sim([[['tag', 4000]], [['tag', 7000]]], [[], []]);
  assert.equal(apart.active.A, 0, '3 s later: a second swap');
  // a dropped press doesn't restart the wait
  var chain = sim([[['tag', 4000], ['tag', 6000]], [['tag', 7000]]], [[], []]);
  assert.equal(moves(chain).length, 2);
  // the other team's tags are its own
  var two = sim([[['tag', 4000]], []], [[['tag', 4000]], []]);
  assert.deepEqual(two.active, { A: 1, B: 1 });
});

test('one tag question at a time', function () {
  // A's bar is full by 5000; both partners press Tag Team! at 6000, then again while it is open
  var s = sim([[['tt', 6000], ['tt', 8000]], filler().concat([['tt', 6000]])], [[], []]);
  var opened = s.events.filter(function (e) { return e.move === 'tagq'; });
  assert.equal(opened.length, 1);
  assert.equal(opened[0].k, 0);
  assert.equal(s.bar.A, 0, 'the bar empties');
  assert.deepEqual(s.open, null, 'closed by 75 s');
  assert.deepEqual(moves(s).slice(-1), ['tagqMiss']);
  var mid = sim([[['tt', 6000]], filler()], [[], []], 9000);
  assert.deepEqual([mid.open.k, mid.open.team, mid.open.from, mid.open.to, mid.open.step, mid.open.owner], [0, 'A', 6000, 15000, 1, 0]);
  // the other team at the same moment: team A opens it, team B's press is dropped and B keeps its bar
  var t = sim([[['tt', 6000]], filler()], [[['tt', 6000]], filler()], 9000);
  assert.equal(t.events.filter(function (e) { return e.move === 'tagq'; }).length, 1);
  assert.equal(t.open.team, 'A'); assert.equal(t.bar.B, 5);
  // a press with the bar not full does nothing
  assert.equal(sim([[['tt', 3000]], filler()], [[], []]).events.filter(function (e) { return e.move === 'tagq'; }).length, 0);
  // the next question is k 1
  var again = filler().concat(rights(n(1000, 5), 16000, 5));
  var s2 = sim([[['tt', 6000], ['tt', 22000]], again], [[], []], 23000);
  assert.deepEqual([s2.open.k, s2.open.from], [1, 22000]);
});

test('while a tag question is open the fight pauses', function () {
  var a = [['tt', 6000], [0, 1, 7000, 1000], ['tag', 8000], [1, 1, 16000, 1000]];
  var s = sim([a, filler()], [[[0, 1, 9000, 1000]], rights(n(1000, 2), 10000)], 17000);
  assert.deepEqual(moves(s).filter(function (m) { return m !== 'notch'; }), ['tagq', 'tagqMiss', 'launcher']);
  assert.equal(s.active.A, 0, 'no swap while open');
  assert.deepEqual(s.hp.B, [89, 100]);
  assert.equal(s.bar.B, 0, 'bench answers while open add nothing');
});

/* The split team question. A0 presses at 6000 with a bar filled by A1: A0 has the first half, A1 the second. */
function asked(a0, a1, b0, b1, up, first) { return sim([[['tt', 6000]].concat(a0 || []), filler().concat(a1 || [])], [b0 || [], b1 || []], up, first); }
function only(s, m) { return s.events.filter(function (e) { return e.move === m; }); }
var S1 = 1, S2 = 2, BL = 3;

test('both halves right: the team move', function () {
  var s = asked([['tq', 0, S1, 1, 8000]], [['tq', 0, S2, 1, 10000]]);
  assert.equal(only(s, 'tqHalf').length, 1); assert.equal(only(s, 'tqHalf')[0].idx, 0);
  var sig = only(s, 'signature');
  assert.equal(sig.length, 1); assert.equal(sig[0].team, 'A'); assert.equal(sig[0].idx, 1);
  assert.equal(sig[0].dmg, T.RULES.SIGNATURE); assert.equal(sig[0].at, 10000);
  assert.deepEqual(s.hp.B, [100 - T.RULES.SIGNATURE, 100]);
  assert.equal(s.open, null); assert.equal(s.work.A.moves, 1);
  // it hits whoever is on the floor
  assert.deepEqual(asked([['tq', 0, S1, 1, 8000]], [['tq', 0, S2, 1, 10000]], [['tag', 3000]]).hp.B, [100, 100 - T.RULES.SIGNATURE]);
});

test('one half is never enough, and the halves come in order', function () {
  assert.equal(only(asked([['tq', 0, S1, 1, 8000]]), 'signature').length, 0);
  assert.equal(only(asked([], [['tq', 0, S2, 1, 7000]]), 'signature').length, 0, 'the second half first counts for nothing');
  assert.equal(only(asked([['tq', 0, S1, 1, 8000]], [['tq', 0, S2, 1, 7999]]), 'signature').length, 0);
  // the other team cannot win it or answer its halves
  var foe = asked([], [], [['tq', 0, S1, 1, 12000], ['tq', 0, S2, 1, 12500]]);
  assert.equal(only(foe, 'signature').length, 0); assert.equal(only(foe, 'tqHalf').length, 0);
});

test('a stuck half can be done by the partner after 5 s', function () {
  assert.equal(only(asked([], [['tq', 0, S1, 1, 10999]]), 'tqHalf').length, 0, 'too soon');
  var s = asked([], [['tq', 0, S1, 1, 11000], ['tq', 0, S2, 1, 13000]]);
  assert.equal(only(s, 'tqHalf')[0].idx, 1); assert.equal(only(s, 'signature').length, 1, 'one student alone can finish it');
  // and the other way round: the second half's owner is stuck
  assert.equal(only(asked([['tq', 0, S1, 1, 8000], ['tq', 0, S2, 1, 12999]]), 'signature').length, 0);
  assert.equal(only(asked([['tq', 0, S1, 1, 8000], ['tq', 0, S2, 1, 13000]]), 'signature').length, 1);
});

test('a wrong try can be tried again after 2 s', function () {
  var s = asked([['tq', 0, S1, 0, 7000], ['tq', 0, S1, 1, 8999]]);
  assert.equal(only(s, 'tqWrong').length, 1); assert.equal(only(s, 'tqHalf').length, 0, 'too soon after a miss');
  assert.equal(only(asked([['tq', 0, S1, 0, 7000], ['tq', 0, S1, 1, 9000]]), 'tqHalf').length, 1);
  // another k, or after the window, is ignored
  assert.equal(only(asked([['tq', 1, S1, 1, 8000]]), 'tqHalf').length, 0);
  assert.equal(only(asked([['tq', 0, S1, 1, 8000]], [['tq', 0, S2, 1, 17000]]), 'signature').length, 0);
  assert.equal(only(asked([['tq', 0, S1, 1, 8000]], [['tq', 0, S2, 1, 16999]]), 'signature').length, 1);
  // each half has 9 s of its own, so a team that does not answer holds the fight up for 9 s at most
  assert.equal(only(asked(), 'tagqMiss')[0].at, 15000); assert.equal(only(asked([['tq', 0, S1, 1, 8000]]), 'tagqMiss')[0].at, 17000);
});

test('no team question in the last 15 s, and one open at the bell is closed there', function () {
  var late = [[['tt', T.RULES.TT_LAST + 1]], filler()], s = sim(late, [[], []]);
  assert.equal(only(s, 'tagq').length, 0); assert.equal(s.bar.A, 5, 'the bar is not spent');
  assert.equal(T.canTagTeam(s, 'A', T.RULES.TT_LAST + 1), false); assert.equal(T.canTagTeam(s, 'A', T.RULES.TT_LAST), true);
  var bell = sim([[['tt', 60000], ['tq', 0, 1, 1, 68500]], filler()], [[], []]);
  assert.equal(bell.open, null); assert.equal(only(bell, 'tagqMiss')[0].at, 75000);
});

test('the other team blocks: one right answer a part, both half', function () {
  var win = [['tq', 0, S1, 1, 8000]], end = [['tq', 0, S2, 1, 10000]], G = T.RULES;
  var one = asked(win, end, [['tq', 0, BL, 1, 9000]]);
  assert.equal(only(one, 'signature')[0].dmg, G.SIGNATURE - G.BLOCK[1]); assert.equal(one.work.B.blocks, 1);
  var two = asked(win, end, [['tq', 0, BL, 1, 9000]], [['tq', 0, BL, 1, 9500]]);
  assert.equal(only(two, 'signature')[0].dmg, G.SIGNATURE / 2); assert.equal(two.hp.B[0], 100 - G.SIGNATURE / 2);
  // twice from one student counts once; a block after the hit is too late
  assert.equal(asked(win, end, [['tq', 0, BL, 1, 7000], ['tq', 0, BL, 1, 9500]]).work.B.blocks, 1);
  assert.equal(only(asked(win, end, [['tq', 0, BL, 1, 10001]]), 'signature')[0].dmg, G.SIGNATURE);
  // the asking team cannot block
  assert.equal(only(asked([['tq', 0, BL, 1, 7000]]), 'tqBlock').length, 0);
});

test('myStep: what each student is shown', function () {
  var s = asked([], [], [], [], 7000);
  assert.deepEqual([T.myStep(s, 'A', 0, 7000).step, T.myStep(s, 'A', 0, 7000).can], [1, true]);
  assert.equal(T.myStep(s, 'A', 1, 7000).can, false); assert.equal(T.myStep(s, 'A', 1, 11000).can, true); assert.equal(T.myStep(s, 'A', 1, 11000).help, true);
  assert.deepEqual([T.myStep(s, 'B', 0, 7000).step, T.myStep(s, 'B', 0, 7000).can], [3, true]);
  var w = asked([['tq', 0, S1, 0, 7000]], [], [], [], 7500);
  assert.equal(T.myStep(w, 'A', 0, 7500).can, false); assert.equal(T.myStep(w, 'A', 0, 7500).wait, 1500);
  assert.equal(T.myStep(sim([[], []], [[], []], 100), 'A', 0, 100), null);
});

test('combo: both partners right within 4 s', function () {
  var G = T.RULES, a = [[0, 1, 5000, 1000]];
  function c(at, more) { return sim([a.concat(more || []), [[0, 1, at, 1000]]], [[], []]); }
  var s = c(9000);
  assert.equal(only(s, 'combo').length, 1); assert.equal(only(s, 'combo')[0].idx, 1); assert.equal(s.work.A.combos, 1);
  assert.equal(s.hp.B[0], 100 - 11 - G.COMBO);
  assert.equal(only(c(9001), 'combo').length, 0, 'too far apart');
  // a wrong answer makes none; at most one in 8 s; an answer is used once
  assert.equal(only(sim([a, [[0, 0, 6000, 1000]]], [[], []]), 'combo').length, 0);
  var many = sim([rights(n(1000, 6)), rights(n(1000, 6), 500)], [[], []]);
  assert.equal(only(many, 'combo').length, 1);
  // a knockout by combo ends the fight there
  var ko = sim([rights(n(1000, 8)).concat([[8, 0, 20000, 900], [9, 1, 21000, 6000], [10, 1, 22000, 900]]), [[0, 1, 22500, 1000], [1, 1, 23000, 1000]]], [[], []]);
  if (ko.ko) assert.equal(ko.events[ko.events.length - 1].at, ko.endAt);
});

test('calls: answering one with Tag is an assisted tag', function () {
  var G = T.RULES;
  function go(call, tag, who) { return sim([[['tag', tag]].concat(who === 0 ? [call] : []), who === 1 ? [call] : []], [[], []]); }
  var s = go(['call', 'in', 4000], 6000, 1), t = only(s, 'tag')[0];
  assert.equal(t.assist, true); assert.equal(t.dmg, G.ASSIST); assert.equal(s.hp.B[0], 100 - G.ASSIST); assert.equal(s.work.A.assists, 1);
  assert.equal(only(go(['call', 'in', 4000], 9001, 1), 'tag')[0].assist, false, 'the call has gone cold');
  assert.equal(only(go(['call', 'nice', 4000], 6000, 1), 'tag')[0].assist, false, 'praise is not a call for a tag');
  assert.equal(only(go(['call', 'in', 4000], 6000, 0), 'tag')[0].assist, false, 'not in answer to yourself');
  // from the floor: "I need help!" and the bench comes in
  var h = sim([[['call', 'help', 4000]], [['tag', 5000]]], [[], []]);
  assert.equal(only(h, 'tag')[0].assist, true); assert.equal(h.active.A, 1);
  // "Tag me in!" from the floor asks for nothing
  assert.equal(only(sim([[['call', 'in', 4000]], [['tag', 5000]]], [[], []]), 'tag')[0].assist, false);
  // a second one inside the wait swaps but lands nothing
  var two = sim([[['tag', 5000], ['call', 'in', 9000]], [['call', 'in', 4000], ['tag', 10000]]], [[], []]);
  assert.deepEqual(only(two, 'tag').map(function (e) { return e.assist; }), [true, false]);
  assert.equal(T.callFor(sim([[], [['call', 'in', 4000]]], [[], []], 5000), 'A', 0, 5000).c, 'in');
  assert.equal(T.callFor(sim([[], [['call', 'in', 4000]]], [[], []], 5000), 'A', 1, 5000), null, 'not your own');
});

test('Bob does his part: he comes when called and answers his half', function () {
  var plan = [['tqd', 0, 1, 3000]], f = { A: [[['call', 'help', 4000]], plan], B: [[], []], first: { A: 0, B: 0 }, bots: { A: [false, true], B: [false, false] } };
  var t = only(T.simulate(f, q), 'tag')[0];
  assert.equal(t.idx, 1); assert.equal(t.at, 4000 + T.RULES.BOB_COMES); assert.equal(t.assist, true);
  // his half comes after hers, timed from when it became his
  f.A = [[['tt', 6000], ['tq', 0, 1, 1, 9000]], filler().concat(plan)];
  var sig = only(T.simulate(f, q), 'signature')[0];
  assert.equal(sig.idx, 1); assert.equal(sig.at, 12000);
  // a planned miss: wrong once, then right
  f.A[1] = filler().concat([['tqd', 0, 0, 3000]]);
  var m = T.simulate(f, q); assert.equal(only(m, 'tqWrong').length, 1); assert.equal(only(m, 'signature')[0].at, 15000);
});

test('teamwork: score, words and the best of a round', function () {
  assert.equal(T.workText({ combos: 4, moves: 2, blocks: 0, assists: 1 }), '4 combos, 2 team moves and 1 assisted tag');
  assert.equal(T.workText({ combos: 1 }), '1 combo'); assert.equal(T.workText(null), '');
  var one = { 0: { work: { combos: 3, moves: 0, blocks: 1, assists: 0 } }, 2: { work: { combos: 2, moves: 1, blocks: 0, assists: 0 } }, 1: { w: 1 } };
  assert.equal(T.bestTeamwork(one).team, 2, 'a tie goes to the team move');
  assert.equal(T.bestTeamwork({ 0: { work: {} } }), null); assert.equal(T.bestTeamwork(null), null);
});

test('the team move cannot knock out a fighter at full health, but finishes a hurt one', function () {
  assert.ok(T.RULES.SIGNATURE < F.RULES.HP);
  // 11 11 14 11 11 14 = 72 damage, 28 left; a combo and the move finish it
  var hurt = rights(n(1000, 7), 0).concat([['tt', 8000], ['tq', 0, 1, 1, 9000]]);
  var h = sim([hurt, filler().concat([['tq', 0, 2, 1, 10000]])], [[], []]);
  assert.deepEqual(h.ko, { team: 'B', idx: 0 }); assert.equal(h.endAt, 10000); assert.equal(h.hp.B[0], 0);
});

test('any KO ends the fight', function () {
  var killer = rights(n(1000, 12));
  var s = sim([killer.concat([[12, 1, 13500, 1000]]), [[0, 1, 13600, 1000]]], [[], rights(n(1000, 3), 12500)]);
  assert.deepEqual(s.ko, { team: 'B', idx: 0 });
  // 11 11 14 three times: 108 by the ninth answer
  assert.equal(s.endAt, 9000);
  assert.equal(s.events[s.events.length - 1].at, 9000, 'nothing after the KO');
  assert.deepEqual(T.result(s, false), { winner: 'A', draw: false, reason: 'ko' });
  // the other team's fresh partner doesn't save it: total health is not asked
  assert.equal(s.hp.B[1], 100);
});

test('result at the bell', function () {
  var hit = [[0, 1, 1000, 1000]];
  assert.deepEqual(T.result(sim([hit, []], [[], []]), false), { winner: null, draw: false, reason: null });
  // total health: A tags out after one hit, so both its fighters lose 9 (182); B loses 11 on one fighter (189)
  var a = sim([[[0, 1, 1000, 1000], ['tag', 2000]], []], [[[0, 1, 1000, 4000], [1, 1, 3000, 4000]], []]);
  assert.deepEqual(a.hp, { A: [91, 91], B: [89, 100] });
  assert.deepEqual(T.result(a, true), { winner: 'B', draw: false, reason: 'hp' });
  var b = sim([[[0, 1, 1000, 4000], [1, 1, 3000, 4000]], []], [[[0, 1, 1000, 1000], ['tag', 2000]], []]);
  assert.deepEqual(b.hp, { A: [89, 100], B: [91, 91] });
  assert.deepEqual(T.result(b, true), { winner: 'A', draw: false, reason: 'hp' });
  // same health: more right answers (bench included)
  var c = sim([[], [[0, 1, 1000, 1000]]], [[], []]);
  assert.deepEqual(T.result(c, true), { winner: 'A', draw: false, reason: 'right' });
  // same right: lower total time
  var d = sim([[], [[0, 1, 1000, 1000]]], [[], [[0, 1, 2000, 2000]]]);
  assert.deepEqual(T.result(d, true), { winner: 'A', draw: false, reason: 'time' });
  assert.deepEqual(T.result(sim([[], []], [[], []]), true), { winner: null, draw: true, reason: 'draw' });
});

test('pairTeams odd count gives Bob', function () {
  var players = { a: {}, b: {}, c: {}, d: {}, e: {}, f: { gone: true } };
  var teams = T.pairTeams(players, SD.rng(4));
  assert.equal(teams.length, 3);
  var ids = [].concat.apply([], teams);
  assert.deepEqual(ids.slice().sort(), ['a', 'b', 'bot', 'c', 'd', 'e']);
  assert.equal(teams[2][1], 'bot', 'Bob is the last team\'s partner');
  assert.deepEqual(T.pairTeams(players, SD.rng(4)), teams, 'same seed, same teams');
  // key order doesn't matter
  assert.deepEqual(T.pairTeams({ f: { gone: true }, e: {}, d: {}, c: {}, b: {}, a: {} }, SD.rng(4)), teams);
  // a number works as the seed too
  assert.deepEqual(T.pairTeams(players, 4), teams);
  var seen = {};
  for (var s = 1; s <= 20; s++) seen[JSON.stringify(T.pairTeams({ a: {}, b: {}, c: {}, d: {} }, SD.rng(s)))] = 1;
  assert.ok(Object.keys(seen).length > 1, 'teams are random');
  assert.equal(T.pairTeams({ a: {}, b: {}, c: {}, d: {} }, SD.rng(1)).length, 2);
});

// can these teams all be paired with no rematch?
function freePairing(ids, met) {
  if (!ids.length) return true;
  for (var k = 1; k < ids.length; k++) {
    if (met[ids[0] + '|' + ids[k]]) continue;
    if (freePairing(ids.slice(1, k).concat(ids.slice(k + 1)), met)) return true;
  }
  return false;
}

test('pairRound no rematch and no bot team twice in a row', function () {
  for (var seed = 1; seed <= 30; seed++) {
    var teams = [['a', 'b'], ['c', 'd'], ['e', 'f'], ['g', 'h'], ['i', 'bot']];
    var done = [], results = {}, r = SD.rng(seed), botLast = null;
    for (var k = 0; k < 4; k++) {
      var pairs = T.pairRound(teams, results, done, r);
      var flat = [].concat.apply([], pairs);
      assert.equal(pairs.length, 3);
      assert.deepEqual(flat.filter(function (x) { return x !== 'botteam'; }).sort(), [0, 1, 2, 3, 4]);
      var bot = pairs.filter(function (p) { return p[1] === 'botteam'; });
      assert.equal(bot.length, 1);
      assert.notEqual(bot[0][0], botLast, 'seed ' + seed + ' round ' + (k + 1));
      botLast = bot[0][0];
      var met = {};
      done.forEach(function (rd) { rd.forEach(function (p) { met[p[0] + '|' + p[1]] = met[p[1] + '|' + p[0]] = 1; }); });
      var real = pairs.filter(function (p) { return p[1] !== 'botteam'; });
      if (real.some(function (p) { return met[p[0] + '|' + p[1]]; })) {
        assert.ok(!freePairing([].concat.apply([], real), met), 'avoidable rematch, seed ' + seed + ' round ' + (k + 1));
      }
      done.push(pairs); results[k] = {};
      pairs.forEach(function (p) {
        results[k][p[0]] = { w: 1, right: [5, 4], took: [9000, 9000] };
        if (p[1] !== 'botteam') results[k][p[1]] = { w: 0, right: [2, 2], took: [9000, 9000] };
      });
    }
  }
  // even: no bot team; same inputs, same pairs
  var four = [['a', 'b'], ['c', 'd'], ['e', 'f'], ['g', 'h']];
  var p4 = T.pairRound(four, {}, [], SD.rng(9));
  assert.equal(p4.length, 2); assert.ok(p4.every(function (p) { return typeof p[1] === 'number'; }));
  assert.deepEqual(T.pairRound(four, {}, [], SD.rng(9)), p4);
});

test('standings exclude Bob', function () {
  var teams = [['a', 'bot'], ['c', 'd'], ['e', 'f']];
  var results = {
    0: { 0: { w: 1, right: [3, 40], took: [5000, 100] }, 1: { w: 0, right: [6, 5], took: [8000, 7000] }, 2: { w: 1, right: [2, 2], took: [1000, 1000] } },
    1: { 0: { w: 0.5, right: [1, 9], took: [1000, 10] }, 1: { w: 0.5, right: [1, 1], took: [1000, 1000] } }
  };
  var s = T.standings(teams, results);
  assert.deepEqual(s, [
    { team: 0, w: 1.5, right: 4, took: 6000 },
    { team: 2, w: 1, right: 4, took: 2000 },
    { team: 1, w: 0.5, right: 13, took: 17000 }
  ]);
  // more right answers first, then lower time, then team order
  var tie = T.standings([['a', 'b'], ['c', 'd'], ['e', 'f']], { 0: {
    0: { w: 1, right: [2, 2], took: [5000, 5000] }, 1: { w: 1, right: [3, 2], took: [9000, 9000] }, 2: { w: 1, right: [2, 2], took: [4000, 4000] } } });
  assert.deepEqual(tie.map(function (x) { return x.team; }), [1, 2, 0]);
  assert.deepEqual(T.standings([['a', 'b']], {}), [{ team: 0, w: 0, right: 0, took: 0 }]);
});

test('botLog: answers as Solo, tags as the plan says', function () {
  var partner = T.botLog(7, 1, q, 'partner');
  assert.deepEqual(F.normLog(partner), F.botPlan(7, 1, 0, q), 'the answers are Bob\'s Solo plan');
  assert.equal(T.events(partner).filter(function (e) { return e.t === 'tag' || e.t === 'tt'; }).length, 0, 'Bob as a partner never tags');
  var member = T.botLog(7, 1, q, 'team');
  var tags = T.events(member).filter(function (e) { return e.t === 'tag'; }).map(function (e) { return e.at; });
  assert.deepEqual(tags, [15000, 30000, 45000, 60000]);
  assert.deepEqual(T.botLog(7, 1, q, 'team'), member, 'seeded');
  assert.notDeepEqual(T.botLog(8, 1, q, 'team'), member);
  // tag-question answers come in when a question opens, by plan
  var bots = [T.botLog(11, 1, q, 'team'), T.botLog(12, 1, q, 'team')];
  var marked = { A: [false, false], B: [true, true] };
  var s = T.simulate({ A: [[['tt', 6000]], filler()], B: bots, first: { A: 0, B: 0 }, bots: marked }, q, 16000);
  var tq = s.events.filter(function (e) { return e.move === 'signature' || e.move === 'tqWrong'; });
  assert.ok(tq.length >= 1 && tq.every(function (e) { return e.team === 'B' && e.at > 6000 && e.at < 16000; }));
  assert.deepEqual(T.simulate({ A: [[['tt', 6000]], filler()], B: bots, first: { A: 0, B: 0 }, bots: marked }, q, 16000), s);
  // the same logs not marked as bots: their planned answers are ignored
  var unmarked = T.simulate({ A: [[['tt', 6000]], filler()], B: bots, first: { A: 0, B: 0 } }, q, 16000);
  assert.equal(unmarked.events.filter(function (e) { return e.move === 'signature' || e.move === 'tqWrong'; }).length, 0);
  // a whole bot fight runs and the bot team sets off its own questions
  var full = T.simulate({ A: [T.botLog(1, 1, q, 'team'), T.botLog(2, 1, q, 'team')], B: [T.botLog(3, 1, q, 'team'), T.botLog(4, 1, q, 'team')], first: { A: 0, B: 1 },
    bots: { A: [true, true], B: [true, true] } }, q);
  assert.ok(moves(full).indexOf('signature') >= 0 || moves(full).indexOf('tqWrong') >= 0);
  assert.ok(moves(full).indexOf('tagq') >= 0);
  assert.ok(moves(full).indexOf('tag') >= 0);
});

test('deterministic', function () {
  function obj(list, perm) { var o = {}; perm.forEach(function (k) { o['k' + k] = list[k]; }); return o; }
  var a = rights(n(1000, 6)).concat([['tag', 6500], ['tt', 9000], ['tq', 0, 1, 0, 9500], ['tq', 0, 1, 1, 11500], [6, 1, 20000, 1000]]);
  var a2 = filler().concat([['tq', 0, 2, 1, 13000], ['call', 'in', 8600], [5, 1, 21000, 1000]]);
  var b = [[0, 1, 1500, 3000], ['tag', 2500], ['tq', 0, 3, 1, 11000], [1, 0, 22000, 1000]];
  var b2 = [[0, 1, 3000, 1000], [1, 1, 4000, 1000]];
  var base = T.simulate({ A: [a, a2], B: [b, b2], first: { A: 0, B: 0 } }, q);
  function perm(len, s) { var r = SD.rng(s), p = []; for (var k = 0; k < len; k++) p.push(k); for (k = len - 1; k > 0; k--) { var j = Math.floor(r() * (k + 1)), t = p[k]; p[k] = p[j]; p[j] = t; } return p; }
  for (var s = 1; s <= 10; s++) {
    var other = T.simulate({ A: [obj(a, perm(a.length, s)), obj(a2, perm(a2.length, s + 50))], B: [obj(b, perm(b.length, s + 99)), obj(b2, perm(b2.length, s + 7))], first: { A: 0, B: 0 } }, q);
    assert.deepEqual(other, base);
  }
  assert.ok(moves(base).indexOf('signature') >= 0, 'the test fight has a signature');
});

test('a student log cannot use bot answers', function () {
  // a hand-written 'tqd' in a student's Firebase log would answer every question 1 ms after it opens
  var s = sim([[['tt', 6000]], filler()], [[['tqd', 0, 1, 1]], []]);
  assert.deepEqual(moves(s).filter(function (m) { return m !== 'notch'; }), ['tagq', 'tagqMiss']);
  // first given as a string (as Firebase might) still counts
  assert.equal(sim([[], []], [[], []], undefined, { A: '1', B: 0 }).active.A, 1);
});

test('random fights with an idle bench match Solo', function () {
  var seen = {};
  function quiz(i) { return { T: 3000 + (i % 4) * 1000, bonus: i % 7 === 6 }; }
  function log(r) {
    var out = [], at = 0;
    for (var i = 0; at < 80000; i++) {
      var took = Math.round(quiz(i).T * (0.3 + 2.7 * r()));
      at += took;
      out.push([i, r() < 0.15 ? 0 : 1, at, took]);
    }
    return out;
  }
  function strip(e) { return [e.at, e.side || e.team, e.i, e.move, e.dmg]; }
  for (var s = 1; s <= 300; s++) {
    var r = SD.rng(s), a = log(r), b = log(r), first = { A: s % 2, B: (s >> 1) % 2 };
    var la = [[], []], lb = [[], []];
    la[first.A] = a; lb[first.B] = b;
    var solo = F.simulate(a, b, quiz), team = T.simulate({ A: la, B: lb, first: first }, quiz);
    assert.deepEqual(team.events.map(strip), solo.events.map(strip), 'fight ' + s);
    assert.equal(team.endAt, solo.endAt);
    assert.deepEqual([team.hp.A[first.A], team.hp.B[first.B]], [solo.hp.A, solo.hp.B]);
    assert.deepEqual([team.meter.A[first.A], team.streak.B[first.B]], [solo.meter.A, solo.streak.B]);
    // the idle partners add 100 health to each side, so the result is Solo's
    assert.deepEqual(T.result(team, true), F.result(solo, true));
    solo.events.forEach(function (e) { seen[e.move] = 1; });
  }
  ['bonus', 'bonusMiss', 'special', 'chain', 'stumble', 'blocked'].forEach(function (m) { assert.ok(seen[m], 'the fights include ' + m); });
});

test('solo unchanged', function () {
  // team.js loads without changing the Solo rules object
  assert.equal(F.RULES.special, 20); assert.equal(F.RULES.HP, 100);
  assert.equal(typeof F.simulate, 'function');
});

test('canTag: 3 s after the team\'s last swap, never with a question open or after a knockout', function () {
  var s0 = sim([[], []], [[], []], 0);
  assert.equal(T.canTag(s0, 'A', 0), true, 'a fresh fight');
  assert.equal(T.lastTag(s0, 'A'), null);
  var s = sim([[['tag', 4000]], []], [[], []], 5000);
  assert.equal(T.lastTag(s, 'A'), 4000);
  assert.equal(T.canTag(s, 'A', 5000), false, 'within 3 s of the swap');
  assert.equal(T.canTag(s, 'A', 6999), false);
  assert.equal(T.canTag(s, 'A', 7000), true, '3 s on');
  assert.equal(T.canTag(s, 'B', 5000), true, 'the other team is not held up');
  // a dropped press (inside the gap) does not restart the wait
  var s2 = sim([[['tag', 4000]], [['tag', 5000]]], [[], []], 7000);
  assert.equal(T.lastTag(s2, 'A'), 4000);
  assert.equal(T.canTag(s2, 'A', 7000), true);
  // a tag question open: no Tag for anyone
  var open = sim([[['tt', 6000]], filler()], [[], []], 7000);
  assert.ok(open.open);
  assert.equal(T.canTag(open, 'A', 7000), false); assert.equal(T.canTag(open, 'B', 7000), false);
  // knocked out: nothing more
  var ko = sim([rights(n(1000, 30)), []], [[], []]);
  assert.ok(ko.ko);
  assert.equal(T.canTag(ko, 'B', ko.endAt + 5000), false);
});

test('canTagTeam: a full bar and no question open', function () {
  assert.equal(T.canTagTeam(sim([[], filler()], [[], []], 4000), 'A'), false, 'four notches');
  var full = sim([[], filler()], [[], []], 5000);
  assert.equal(full.bar.A, 5);
  assert.equal(T.canTagTeam(full, 'A'), true);
  assert.equal(T.canTagTeam(full, 'B'), false);
  // pressed: the bar empties and the question is open
  var open = sim([[['tt', 6000]], filler()], [[], filler()], 7000);
  assert.equal(T.canTagTeam(open, 'A'), false);
  assert.equal(T.canTagTeam(open, 'B'), false, 'B is full but a question is open');
  assert.equal(T.canTagTeam(sim([[['tt', 6000]], filler()], [[], filler()], 16000), 'B', 16000), true, 'closed again');
});

test('teamQuestion: two halves, the same for everyone, the second built on the first', function () {
  ['integers', 'functions', 'ratios'].forEach(function (id) {
    var pack = require('../packs/' + id + '.js');
    pack.levels.forEach(function (l) {
      for (var k = 0; k < 40; k++) {
        var x = T.teamQuestion(pack, 1234 + k, l.id, k % 5); assert.deepEqual(x, T.teamQuestion(pack, 1234 + k, l.id, k % 5));
        var m = /^\u25B2 ([+\u2212\u00D7]) \(?(\u2212?\d+)\)? = \?$/.exec(x.b.show.text); assert.ok(m, x.b.show.text);
        var v = +m[2].replace('\u2212', '-'), want = m[1] === '+' ? x.a.answer + v : m[1] === '\u00D7' ? x.a.answer * v : x.a.answer - v;
        assert.equal(x.b.answer, want || 0, x.b.show.text + ' with ' + x.a.answer); assert.ok(Math.abs(x.b.answer) < 1000);
        if (id === 'ratios') assert.ok(x.b.answer >= 0, 'no negatives for Grade 7: ' + x.b.show.text);
      }
    });
    assert.notEqual(T.teamQuestion(pack, 7, 1, 0).a.show.text, pack.make(7, 1, 0).show.text, 'not the ordinary question 0');
    assert.ok(typeof T.blockQuestion(pack, 7, 1, 0).answer === 'number');
  });
});

test('matchFight: the four logs of a pair, Bob and the bot team planned and marked', function () {
  var teams = [['u1', 'u2'], ['u3', 'bot'], ['u5', 'u6']];
  var logs = { u1: [[0, 1, 1000, 900]], u2: [['tag', 3000]], u3: [], u5: [], u6: [] };
  function log(id) { return logs[id]; }
  var m = T.matchFight({ teams: teams, pair: [0, 1], seed: 99, first: [1, 0], level: 1, quiz: q, log: log });
  assert.deepEqual(m.members, { A: ['u1', 'u2'], B: ['u3', 'bot'] });
  assert.deepEqual(m.fight.first, { A: 1, B: 0 });
  assert.deepEqual(m.fight.bots, { A: [false, false], B: [false, true] });
  assert.equal(m.fight.A[0], logs.u1); assert.equal(m.fight.A[1], logs.u2);
  assert.equal(T.events(m.fight.B[1]).filter(function (e) { return e.t === 'tag'; }).length, 0, 'Bob as a partner never tags');
  assert.ok(F.normLog(m.fight.B[1]).length > 3, 'Bob answers');
  var bt = T.matchFight({ teams: teams, pair: [2, 'botteam'], seed: 99, first: ['0', '1'], level: 1, quiz: q, log: log });
  assert.deepEqual(bt.members.B, ['bot', 'botmate']);
  assert.deepEqual(bt.fight.bots.B, [true, true]);
  assert.deepEqual(bt.fight.first, { A: 0, B: 1 });
  assert.ok(T.events(bt.fight.B[0]).some(function (e) { return e.t === 'tag'; }), 'the bot team tags');
  assert.notDeepEqual(bt.fight.B[0], bt.fight.B[1], 'two different plans');
  assert.deepEqual(T.matchFight({ teams: teams, pair: [2, 'botteam'], seed: 99, first: [0, 1], level: 1, quiz: q, log: log }).fight.B, bt.fight.B, 'seeded');
  // a missing log is an empty one; a missing pair gives null
  assert.deepEqual(T.matchFight({ teams: teams, pair: [0, 2], seed: 1, level: 1, quiz: q, log: function () { return undefined; } }).fight.A, [[], []]);
  assert.equal(T.matchFight({ teams: teams, pair: [0, 7], seed: 1, level: 1, quiz: q, log: log }), null);
});

test('botMate: one of the keys, from the seed', function () {
  var keys = ['a', 'b', 'c', 'd'];
  assert.ok(keys.indexOf(T.botMate(keys, 5)) >= 0);
  assert.equal(T.botMate(keys, 5), T.botMate(keys.slice(), 5));
  var seen = {}; for (var s = 0; s < 40; s++) seen[T.botMate(keys, s)] = 1;
  assert.ok(Object.keys(seen).length > 1, 'different seeds, different fighters');
  assert.equal(T.botMate([], 5), null);
});

test('botMateKey: ordinary fighters only, same pick as botMate, bob when none', function () {
  var roster = [{ key: 'a' }, { key: 'cpu1', cpu: true }, { key: 'boss1', boss: true }, { key: 'b' }, { key: 'c' }];
  var keys = ['a', 'b', 'c'];
  for (var s = 0; s < 20; s++) {
    assert.equal(T.botMateKey(roster, s), T.botMate(keys, s));
    assert.ok(keys.indexOf(T.botMateKey(roster, s)) >= 0);
  }
  assert.equal(T.botMateKey([{ key: 'x', cpu: true }, { key: 'y', boss: true }], 5), 'bob');
  assert.equal(T.botMateKey([], 5), 'bob');
  assert.equal(T.botMateKey(roster), T.botMateKey(roster, 0), 'no seed is seed 0');
});

test('swapStudents: any two students change places, the teams are copied', function () {
  var teams = [['a', 'b'], ['c', 'd'], ['e', 'bot']];
  var out = T.swapStudents(teams, 'b', 'e');
  assert.deepEqual(out, [['a', 'e'], ['c', 'd'], ['b', 'bot']]);
  assert.deepEqual(teams, [['a', 'b'], ['c', 'd'], ['e', 'bot']], 'the input is unchanged');
  // partners in one team swap order; Bob, an unknown id or the same id twice change nothing
  assert.deepEqual(T.swapStudents(teams, 'a', 'b'), [['b', 'a'], ['c', 'd'], ['e', 'bot']]);
  assert.deepEqual(T.swapStudents(teams, 'a', 'bot'), teams);
  assert.deepEqual(T.swapStudents(teams, 'a', 'zz'), teams);
  assert.deepEqual(T.swapStudents(teams, 'a', 'a'), teams);
  assert.notEqual(T.swapStudents(teams, 'a', 'zz')[0], teams[0], 'always a copy');
});

test('finalists: the top two teams in the standings, whoever is connected', function () {
  var teams = [['a', 'b'], ['c', 'd'], ['e', 'bot']];
  var results = { 1: { 0: { w: 0, right: [1, 1], took: [0, 0] }, 1: { w: 1, right: [2, 2], took: [0, 0] }, 2: { w: 1, right: [3, 0], took: [0, 0] } } };
  assert.deepEqual(T.finalists(teams, results), [1, 2]);
  assert.deepEqual(T.finalists(teams, {}), [0, 1]);
  assert.equal(T.finalists([['a', 'b']], {}), null);
  assert.equal(T.finalists([], {}), null);
});

test('roundResults: by team index, per member, nothing for the bot team', function () {
  var a = rights([1000, 1000, 1000]), b = [[0, 0, 2000, 2000]];
  var s = sim([a, rights([500], 0, 10)], [b, []]);
  var out = T.roundResults([2, 0], s);
  assert.deepEqual(Object.keys(out).sort(), ['0', '2']);
  assert.equal(out[2].w, 1); assert.equal(out[0].w, 0);
  assert.deepEqual(out[2].right, s.rightBy.A); assert.deepEqual(out[2].took, s.tookBy.A);
  assert.deepEqual(out[0].right, s.rightBy.B); assert.deepEqual(out[0].took, s.tookBy.B);
  // a draw is half a win each; the bot team gets no row; string indices from Firebase read as numbers
  var d = T.roundResults(['1', 'botteam'], sim([[], []], [[], []]));
  assert.deepEqual(d, { 1: { w: 0.5, right: [0, 0], took: [0, 0], work: { combos: 0, moves: 0, blocks: 0, assists: 0 } } });
});

test('podium: the final\'s winner, then the runner-up, then the standings', function () {
  var teams = [['a', 'b'], ['c', 'd'], ['e', 'f'], ['g', 'bot']];
  var results = { 1: { 0: { w: 1, right: [5, 5], took: [0, 0] }, 1: { w: 0, right: [1, 1], took: [0, 0] }, 2: { w: 1, right: [2, 2], took: [0, 0] }, 3: { w: 0, right: [0, 0], took: [0, 0] } } };
  var st = T.standings(teams, results).map(function (x) { return x.team; });
  assert.deepEqual(st, [0, 2, 1, 3]);
  function order(fn) { return T.podium(teams, results, fn).map(function (x) { return x.team; }); }
  assert.deepEqual(order({ a: 0, b: 2, won: ['B', 'B'] }), [2, 0, 1, 3]);
  assert.deepEqual(order({ a: 0, b: 2, won: ['A', 'D', 'A'] }), [0, 2, 1, 3]);
  // no final, or an undecided one: the standings as they are
  assert.deepEqual(order(null), st);
  assert.deepEqual(order({ a: 0, b: 2, won: ['B'] }), st);
  // Firebase's object shape for won, and string team indices
  assert.deepEqual(order({ a: '0', b: '2', won: { 0: 'B', 1: 'B' } }), [2, 0, 1, 3]);
  assert.deepEqual(T.podium(teams, results, { a: 0, b: 2, won: ['B', 'B'] })[0], { team: 2, w: 1, right: 4, took: 0 });
});

test('firsts: who starts for each team of a pair, 0 or 1, from the seed', function () {
  var seen = {};
  for (var r = 1; r <= 10; r++) for (var i = 0; i < 4; i++) {
    var f = T.firsts(123, r, i);
    assert.equal(f.length, 2);
    f.forEach(function (x) { assert.ok(x === 0 || x === 1); });
    assert.deepEqual(T.firsts(123, r, i), f, 'seeded');
    seen[f.join('')] = 1;
  }
  assert.equal(Object.keys(seen).length, 4, 'every combination turns up');
});

test('liveFight: the cached bot plans with each student\'s log as it stands', function () {
  var teams = [['u1', 'bot'], ['u3', 'u4']];
  var base = T.matchFight({ teams: teams, pair: [0, 'botteam'], seed: 5, first: [0, 1], level: 1, quiz: q, log: function () { return []; } });
  var logs = { u1: [[0, 1, 1000, 900]] };
  var live = T.liveFight(base, function (id) { return logs[id]; });
  assert.deepEqual(live.members, base.members);
  assert.equal(live.fight.A[0], logs.u1, 'the student\'s log');
  assert.equal(live.fight.A[1], base.fight.A[1], 'Bob\'s plan, as cached');
  assert.deepEqual(live.fight.B, base.fight.B, 'the bot team\'s plans');
  assert.equal(live.fight.first, base.fight.first); assert.equal(live.fight.bots, base.fight.bots);
  // a missing log is empty; the cached base is never changed; a fresh fight each call (devices write their own slot)
  var none = T.liveFight(base, function () { return undefined; });
  assert.deepEqual(none.fight.A[0], []);
  assert.deepEqual(base.fight.A[0], []);
  assert.notEqual(none.fight.A, live.fight.A);
  assert.equal(T.liveFight(null, function () { return []; }), null);
  // the same fight as matchFight with the logs
  var direct = T.matchFight({ teams: teams, pair: [0, 'botteam'], seed: 5, first: [0, 1], level: 1, quiz: q, log: function (id) { return logs[id]; } });
  assert.deepEqual(T.simulate(live.fight, q), T.simulate(direct.fight, q));
});

test('pairRound: a team with Bob gets the bot team only when no other team can', function () {
  var isBob = function (teams, k) { return teams[k].indexOf('bot') >= 0; };
  for (var seed = 1; seed <= 40; seed++) {
    var teams = [['a', 'b'], ['c', 'd'], ['e', 'bot']];
    var done = [], results = {}, r = SD.rng(seed), last = null;
    for (var k = 0; k < 4; k++) {
      var pairs = T.pairRound(teams, results, done, r), bt = pairs.filter(function (p) { return p[1] === 'botteam'; })[0];
      assert.ok(bt, 'odd: a bot team');
      assert.notEqual(bt[0], last, 'never twice in a row, seed ' + seed);
      // another team could have taken it (not Bob's, not the bot team's last opponent): then Bob's team must not
      var other = [0, 1].some(function (t) { return t !== last; });
      if (other) assert.ok(!isBob(teams, bt[0]), 'Bob fights Bob, seed ' + seed + ' round ' + (k + 1));
      last = bt[0]; done.push(pairs); results[k] = {};
      pairs.forEach(function (p) { results[k][p[0]] = { w: 1, right: [1, 1], took: [0, 0] }; if (p[1] !== 'botteam') results[k][p[1]] = { w: 0, right: [0, 0], took: [0, 0] }; });
    }
  }
  // only Bob's team can take it (the other team just had it): Bob's team does
  var one = [['a', 'b'], ['c', 'bot'], ['e', 'f']];
  var p = T.pairRound(one, {}, [[[0, 2], [1, 'botteam']]], SD.rng(1));
  // Bob's team (1) just had it: team 0 or 2 takes it
  assert.notEqual(p.filter(function (x) { return x[1] === 'botteam'; })[0][0], 1);
  var two = [['a', 'bot'], ['c', 'd']];
  assert.deepEqual(T.pairRound(two, {}, [], SD.rng(3)), [[0, 1]], 'even: no bot team');
  var lone = [['a', 'bot']];
  assert.deepEqual(T.pairRound(lone, {}, [], SD.rng(3)), [[0, 'botteam']], 'Bob\'s team alone takes it');
  // Bob's team is free to take it, but team 2 can too: team 2 does
  var tight = [['a', 'b'], ['c', 'bot'], ['e', 'f']];
  var q2 = T.pairRound(tight, {}, [[[1, 2], [0, 'botteam']]], SD.rng(2));
  var b2 = q2.filter(function (x) { return x[1] === 'botteam'; })[0][0];
  assert.equal(b2, 2, 'team 2 can take it, so Bob\'s team does not: ' + JSON.stringify(q2));
});

test('crowdAt: the play-along index, the most answers any of the four logs holds by t', function () {
  var fight = { A: [rights([1000, 1000, 1000]), [['tag', 500]]], B: [rights([1000], 2500), { x: [0, 0, 4000, 900], y: [1, 1, 9000, 900] }] };
  assert.equal(T.crowdAt(fight, 0), 0);
  assert.equal(T.crowdAt(fight, 2000), 2);
  assert.equal(T.crowdAt(fight, 5000), 3);
  assert.equal(T.crowdAt(fight, 9000), 3, 'tag entries are not answers');
  assert.equal(T.crowdAt({ A: [], B: [] }, 5000), 0);
});

test('featured: the board and the devices pick the same team fight; tag questions and signatures count as specials', function () {
  // fight 0 is close (small health gap); fight 1 is lopsided but has just had a signature or a tag question
  function ts(hpA, hpB, ev) { return { events: ev, hp: { A: hpA, B: hpB }, ko: null, right: { A: 0, B: 0 }, took: { A: 0, B: 0 }, endAt: null }; }
  var close = ts([50, 50], [50, 50], [{ at: 1000, move: 'jab' }]);
  ['signature', 'tagq'].forEach(function (mv) {
    var hot = ts([100, 100], [20, 20], [{ at: 1000, move: 'jab' }, { at: 9000, move: mv }]);
    var f = T.featured([{ id: 0, sim: close }, { id: 1, sim: hot }], null, 10000);
    assert.equal(f.id, 1, mv + ' counts as a special');
    // after FRESH_MS it is old news: the closer fight wins
    assert.equal(T.featured([{ id: 0, sim: close }, { id: 1, sim: hot }], null, 20000).id, 0, mv + ' stale');
  });
  // a held pick is returned as is
  var last = { id: 0, at: 9500 };
  assert.equal(T.featured([{ id: 0, sim: close }, { id: 1, sim: ts([100, 100], [20, 20], [{ at: 9000, move: 'signature' }]) }], last, 10000), last);
  // a knockout counts by team, and the fight is skipped when it is over
  var ko = ts([0, 0], [100, 100], []); ko.ko = { team: 'A', at: 500 };
  assert.equal(T.featured([{ id: 0, sim: ko }, { id: 1, sim: ts([100, 100], [20, 20], []) }], null, 10000).id, 1);
  assert.equal(T.featured([], null, 0), null);
});
