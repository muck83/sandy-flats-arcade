/* Tests the spaced-review rules in g23/review.js: node g23/tools/validate-review.js */
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = { window: {}, console }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'catalog.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'review.js'), 'utf8'), ctx);
const R = ctx.window.G23Review, DAY = 864e5; let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const t0 = new Date(2027, 0, 10, 9, 0).getTime(), day0 = new Date(2027, 0, 10).getTime();
const store = {}; const get = (id) => store[id] || null, put = (id, r) => { store[id] = r; };
// joining review at 70
let r = { score: 63 }; R.afterAnswer(r, 'sub2d-break', true, t0, get, put); ok(!r.rv, 'not in review below 70');
r.score = 70; let o = R.afterAnswer(r, 'sub2d-break', true, t0, get, put); ok(o.joined && r.rv && r.rv.due === day0 + DAY, 'joins at 70, due tomorrow');
// gaps 1, 3, 7, 14, 30 after right review answers; a miss comes back tomorrow
let t = t0; const want = [3, 7, 14, 30, 30];
want.forEach((g, i) => { t = r.rv.due + 3600e3; R.reviewed(r, true, t); ok(r.rv.due === new Date(new Date(t).setHours(0, 0, 0, 0)).getTime() + g * DAY, 'gap ' + g + ' after review ' + (i + 1)); });
t = r.rv.due + 3600e3; R.reviewed(r, false, t); ok(r.rv.step === 0 && r.rv.due === new Date(new Date(t).setHours(0, 0, 0, 0)).getTime() + DAY && r.rv.misses === 1, 'miss comes back tomorrow');
// prerequisites: earlier skills in the module (not mixed) and earlier modules
const pre = R.prereqs('sub2d-break').map((x) => x.id);
ok(pre.indexOf('sub2d-tens') >= 0 && pre.indexOf('sub2d-ones') >= 0 && pre.indexOf('sub-2d') < 0 && pre.indexOf('sub2d-zero') < 0, 'sub2d-break prereqs: earlier sub-2d skills only, no mixed, no later');
ok(pre.some((id) => /^pvb-/.test(id)) && pre.some((id) => /^add2d-/.test(id)), 'sub2d-break prereqs include pv-bundle and add-2d skills (module after)');
ok(R.prereqs('sub2d-tens').every((x) => x.module !== 'sub-2d'), 'first skill of a module has no same-module prereqs');
// credit: a right answer counts as review for the most overdue prerequisite
store['sub2d-tens'] = { score: 90, rv: { step: 1, due: t0 - 5 * DAY, last: t0 - 8 * DAY, misses: 0 } };
store['sub2d-ones'] = { score: 85, rv: { step: 0, due: t0 - 1 * DAY, last: t0 - 2 * DAY, misses: 0 } };
let x = { score: 40, runHigh: 40 }; o = R.afterAnswer(x, 'sub2d-break', true, t0, get, put);
ok(o.credited === 'sub2d-tens' && store['sub2d-tens'].rv.step === 2 && store['sub2d-tens'].rv.due > t0, 'credits the most overdue prerequisite');
o = R.afterAnswer(x, 'sub2d-break', false, t0, get, put); ok(o.credited === null, 'no credit for a wrong answer');
// today: at most 2 a day, most overdue first, minus those done today
store['a1'] = { score: 80, rv: { due: t0 - 3 * DAY } }; store['a2'] = { score: 80, rv: { due: t0 - 2 * DAY } }; store['a3'] = { score: 80, rv: { due: t0 - 1 * DAY } }; store['a4'] = { score: 80, rv: { due: t0 + 2 * DAY } };
let today = R.today(['a1', 'a2', 'a3', 'a4'], get, t0); ok(today.join() === 'a1,a2', 'two most overdue today: ' + today);
R.reviewed(store['a1'], true, t0); R.markReviewedToday(store['a1'], t0); today = R.today(['a1', 'a2', 'a3', 'a4'], get, t0); ok(today.join() === 'a2', 'one left after one done today: ' + today);
// stuck: 8 answers without a new high under 70 offers the weakest prerequisite once
let s = { score: 45 }; let offered = 0, offer = null;
R.afterAnswer(s, 'sub2d-break', true, t0, get, put);
for (let i = 0; i < 10; i++) { s.score = 40 + (i % 2) * 3; const out = R.afterAnswer(s, 'sub2d-break', i % 2 === 1, t0, get, put); if (out.stuck) { offered++; offer = out.stuck.offer; } }
ok(offered === 1 && R.stuck(s), 'stuck offered exactly once and flagged');
ok(offer && R.prereqs('sub2d-break').some((p) => p.id === offer), 'offer is a prerequisite: ' + offer);
s.score = 60; R.afterAnswer(s, 'sub2d-break', true, t0, get, put); ok(!R.stuck(s) && !s.stuckOffered, 'a new high clears the flag');
ok(R.reviewScore({ score: 100 }) === 85 && R.reviewScore({ score: 50 }) === 50, 'review questions never in the gold zone');
// every practice skill's prereqs resolve to real skills
ctx.window.G23_PRACTICE.forEach((m) => R.prereqs(m.id).forEach((p) => ok(!!R.meta(p.id), 'prereq exists for ' + m.id)));
console.log(bad ? 'REVIEW CHECK FAILED: ' + bad : 'REVIEW CHECK OK: joining, gaps 1/3/7/14/30, misses, two a day, prerequisite credit, stuck rule');
process.exit(bad ? 1 : 0);
