/* Simulated history for the demo classes (DEMO2, and DEMO3 below), so the teacher report has something to show before anyone plays.
   Every simulated student is marked sim:1 in g23/store.js and the report labels them "simulated". Noura and Faisal are
   left empty so a teacher can sign in as them and try the real thing. Invented data only. */
(function () {
  'use strict';
  var DAY = 864e5, NOW = Date.now();
  function rec(ev, group, dim, claim, ok, q, extra) { return Object.assign({ ev: ev, kind: 'dial', dim: dim, group: group, claim: claim, ok: ok, solved: ok, tries: 1, hints: 0, shown: 0, peeks: 0, at: NOW - 2 * DAY, q: q }, extra || {}); }
  function log(start, steps) { var s = { h: start.h, t: start.t, o: start.o }, ms = 0; return steps.map(function (a) { ms += 900 + Math.round(Math.random() * 900); var p = a[1]; if (a[0] === 'add') s[p]++; if (a[0] === 'remove') s[p]--; if (a[0] === 'pack') { s[p] -= 10; s[p === 'o' ? 't' : 'h']++; } if (a[0] === 'unpack') { s[p]--; s[p === 'h' ? 't' : 'o'] += 10; } return { a: a[0], p: p, s: { h: s.h, t: s.t, o: s.o }, ms: ms }; }); }
  function rep(n, a, p) { var out = []; for (var i = 0; i < n; i++) out.push([a, p]); return out; }
  function session(ev, mis, extra) { return Object.assign({ pi: 2, si: 0, ev: ev, notes: {}, pick: {}, mis: mis || {}, follow: {}, started: 1, done: 1, mode: 'adaptive', active: 11 * 60000, at: NOW - 2 * DAY, startedAt: NOW - 2 * DAY, finishedAt: NOW - 2 * DAY + 11 * 60000, sim: 1 }, extra || {}); }
  function m(status, evidence) { return { status: status, at: NOW - 2 * DAY, evidence: evidence }; }

  window.G23Seed = function (S) {
    var a = S.assign({ cls: 'DEMO2', module: 'pv-bundle', mode: 'adaptive', minutes: 15, sids: null, title: 'Bundles of ten, bundles of a hundred', sim: 1 });
    // backdate the sample assignment
    var all = JSON.parse(localStorage.getItem('g23.asg') || '[]'); all.forEach(function (x) { if (x.id === a.id) x.at = NOW - 2 * DAY; }); localStorage.setItem('g23.asg', JSON.stringify(all));
    var good = { // a secure set of independent answers
      'own.0.0.0': rec('independent', 'build', 'procedure', 'read', true, 'Build 462.', { kind: 'build', answer: { h: 4, t: 6, o: 2, total: 462 }, log: log({ h: 0, t: 0, o: 0 }, rep(4, 'add', 'h').concat(rep(6, 'add', 't'), rep(2, 'add', 'o'))), start: { h: 0, t: 0, o: 0 } }),
      'own.5.0.1': rec('independent', 'read', 'procedure', 'zero', true, 'What number do the blocks show?', { answer: 308 }),
      'own.11.0.2': rec('independent', 'unusual', 'concept', 'regroup', true, '3 hundreds, 11 tens and 5 ones. What number is it?', { answer: 415 }),
      'own.16.0.3': rec('independent', 'open', 'flexible', 'decompose', true, 'Make 172 using no hundreds at all.', { kind: 'build', answer: { h: 0, t: 17, o: 2, total: 172 }, log: log({ h: 0, t: 0, o: 0 }, rep(17, 'add', 't').concat(rep(2, 'add', 'o'))), start: { h: 0, t: 0, o: 0 } }),
      'own.21.0.4': rec('independent', 'reason', 'concept', 'conserve', true, 'Which is more: 4 tens, or 40 ones?', { kind: 'choose', answer: 2 }),
      'transfer.1.0.0': rec('transfer', 'compose', null, 'regroup', true, 'A school shop in Seoul has 3 boxes of 100 pencils, 12 packs of 10…', { answer: 429 }),
      'transfer.2.0.1': rec('transfer', 'decompose', null, 'decompose', true, 'A shop in Riyadh has 164 water bottles…', { answer: 16 })
    };
    function copy(o) { return JSON.parse(JSON.stringify(o)); }
    function withAsg(p) { p.asg = a.id; p.budget = 15; return p; }

    // Ji-woo: secure; check-back due next week
    S.saveP('d03', 'pv-bundle', 'adaptive', withAsg(session(copy(good), {}, { active: 8 * 60000 })));
    S.setRetain('d03', 'pv-bundle', { due: NOW + 5 * DAY });

    // Arjun: answered 243 for 2 hundreds 14 tens 3 ones; the follow-up showed he knows 12 tens = 120, so the gap is regrouping
    var ar = copy(good);
    ar['own.11.0.2'] = rec('independent', 'unusual', 'concept', 'regroup', false, '2 hundreds, 14 tens and 3 ones. What number is it?', { answer: 243, solved: false, mis: ['regroup-tens'] });
    ar['own.probe.regroup-tens.3'] = rec('probe', 'unusual', null, null, true, 'Quick question. How much are 12 tens worth?', { kind: 'choose', answer: 1 });
    ar['own.13.1.4'] = rec('visual', 'unusual', 'concept', 'tens-hundred', true, 'Make the trade. Every place must show 9 or less.', { kind: 'build', log: log({ h: 1, t: 12, o: 3 }, [['pack', 't']]), start: { h: 1, t: 12, o: 3 } });
    ar['own.12.0.6'] = rec('independent', 'unusual', 'concept', 'regroup', false, '1 hundred, 12 tens and 6 ones. What number is it?', { answer: 126, solved: false, mis: ['regroup-tens'] });
    ar['transfer.0.0.0'] = rec('transfer', 'compose', null, 'regroup', false, 'A bakery packing ma\'amoul has 2 big boxes of 100 cookies, 15 bags of 10…', { answer: 256, solved: false, mis: ['regroup-tens'] });
    delete ar['transfer.1.0.0'];
    S.saveP('d04', 'pv-bundle', 'adaptive', withAsg(session(ar, { 'regroup-tens': m('likely', ['2 hundreds, 14 tens and 3 ones → answered 243', 'Follow-up: How much are 12 tens worth? → 120', '1 hundred, 12 tens and 6 ones → answered 126', 'Transfer: 2 big boxes, 15 bags, 6 cookies → answered 256']) }, { active: 14 * 60000 })));

    // Sofia: built 79 for 709; follow-up suggested zero is the issue; after a short lesson she got a fresh one right
    var so = copy(good);
    so['own.1.0.0'] = rec('independent', 'build', 'procedure', 'zero', false, 'Build 709.', { kind: 'build', answer: { h: 0, t: 7, o: 9, total: 79 }, solved: false, mis: ['zero-place'], log: log({ h: 0, t: 0, o: 0 }, rep(7, 'add', 't').concat(rep(9, 'add', 'o'))), start: { h: 0, t: 0, o: 0 } });
    so['own.probe.zero-place.1'] = rec('probe', 'build', null, null, false, 'Quick question. In 305, how many tens are there?', { kind: 'choose', answer: 1 });
    so['own.2.0.3'] = rec('independent', 'build', 'procedure', 'zero', true, 'Build 851.', { kind: 'build', answer: { h: 8, t: 5, o: 1, total: 851 } });
    delete so['own.0.0.0'];
    S.saveP('d05', 'pv-bundle', 'adaptive', withAsg(session(so, { 'zero-place': m('improving', ['Build 709 → built 79 (7 tens, 9 ones)', 'Follow-up: In 305, how many tens? → 3', 'Right on a fresh question after support: Build 851.']) }, { active: 13 * 60000 })));

    // Omar: several gaps; ran out of time before the transfer questions
    var om = {
      'own.0.0.0': rec('independent', 'build', 'procedure', 'read', false, 'Build 462.', { kind: 'build', answer: { h: 2, t: 6, o: 4, total: 264 }, solved: false, mis: ['digit-value'], log: log({ h: 0, t: 0, o: 0 }, rep(4, 'add', 'o').concat(rep(6, 'add', 't'), rep(2, 'add', 'h'))), start: { h: 0, t: 0, o: 0 } }),
      'own.probe.digit-value.1': rec('probe', 'build', null, null, false, 'Quick question. In 472, what is the 7 worth?', { kind: 'choose', answer: 0 }),
      'own.4.0.2': rec('visual', 'build', 'procedure', null, true, 'Let\'s build 253 together. How many hundreds does it need?', { kind: 'choose', tries: 2, hints: 1 }),
      'own.5.0.4': rec('independent', 'read', 'procedure', 'zero', true, 'What number do the blocks show?', { answer: 308 }),
      'own.10.0.5': rec('independent', 'unusual', 'concept', 'regroup', false, '2 hundreds, 14 tens and 3 ones. What number is it?', { answer: 243, solved: false, mis: ['regroup-tens'] }),
      'own.20.0.6': rec('independent', 'reason', 'concept', 'conserve', false, 'Which is more: 4 tens, or 40 ones?', { kind: 'choose', answer: 1, solved: false, mis: ['conservation'] }),
      'own.probe.conservation.7': rec('probe', 'reason', null, null, false, 'Quick question. Lina breaks 1 ten into 10 ones. More, fewer, or the same?', { kind: 'choose', answer: 0 })
    };
    S.saveP('d06', 'pv-bundle', 'adaptive', withAsg(session(om, { 'regroup-tens': m('possible', ['2 hundreds, 14 tens and 3 ones → answered 243 (ran out of time before the follow-up)']), 'digit-value': m('likely', ['Build 462 → built 264 (4 ones, 6 tens, 2 hundreds)', 'Follow-up: In 472, what is the 7 worth? → 7']), 'conservation': m('likely', ['4 tens or 40 ones → chose 40 ones', 'Follow-up: breaking 1 ten into 10 ones → "More"']) }, { active: 15 * 60000, timeUp: true, done: 1 })));

    // Amara: secure, and remembered it at the one-week check-back
    S.saveP('d07', 'pv-bundle', 'adaptive', withAsg(session(copy(good), {}, { at: NOW - 9 * DAY, active: 9 * 60000 })));
    S.saveP('d07', 'pv-bundle', 'checkback', session({ 'retain.5.0.0': rec('retention', 'read', 'procedure', 'zero', true, 'What number do the blocks show?', { answer: 520 }), 'retain.11.0.1': rec('retention', 'unusual', 'concept', 'regroup', true, '3 hundreds, 11 tens and 5 ones', { answer: 415 }), 'retain.16.0.2': rec('retention', 'open', 'flexible', 'decompose', true, 'Make 145 with no hundreds', { kind: 'build' }) }, {}, { mode: 'checkback', active: 3 * 60000 }));
    S.setRetain('d07', 'pv-bundle', { due: NOW - 2 * DAY, done: NOW - DAY, right: 3, of: 3 });

    // Mateo: started, two answers so far: not enough evidence for any claim
    S.saveP('d08', 'pv-bundle', 'adaptive', withAsg(session({ 'own.0.0.0': copy(good['own.0.0.0']), 'own.5.0.1': copy(good['own.5.0.1']) }, {}, { done: 0, pi: 0, si: 2, active: 4 * 60000 })));
    if (window.G23SeedDemo3) window.G23SeedDemo3(S);
    if (window.G23SeedPractice) window.G23SeedPractice(S);
  };

  /* ---------- second demo class: DEMO3 "Grade 3 Demo" ----------
     Subtracting within 1,000 (adaptive, three days ago) and Weight and capacity (assess, earlier today). Layla and Ethan are
     left empty to try; Priya, Kofi, Hana, Lucas, Elena and Yusuf are simulated. Invented data only. */
  function backdate(id, at) { var all = JSON.parse(localStorage.getItem('g23.asg') || '[]'); all.forEach(function (x) { if (x.id === id) x.at = at; }); localStorage.setItem('g23.asg', JSON.stringify(all)); }
  function jumps(from, hops) { var v = from, ms = 0; return hops.map(function (d) { v += d; ms += 1200 + Math.round(Math.random() * 900); return { a: 'jump', d: d, v: v, ms: ms }; }); }
  function sub(ev, group, dim, claim, a, b, ans, extra) { return rec(ev, group, dim, claim, ans === a - b, 'What is ' + a + ' minus ' + b + '?', Object.assign({ kind: 'solve', answer: ans }, ans === a - b ? {} : { solved: false }, extra || {})); }
  window.G23SeedDemo3 = function (S) {
    var at1 = NOW - 3 * DAY, at2 = NOW - 50 * 60000;
    var a1 = S.assign({ cls: 'DEMO3', module: 'sub-1000', mode: 'adaptive', minutes: 15, sids: null, title: 'Subtracting within 1,000', sim: 1 });
    backdate(a1.id, at1);
    function t1(o) { Object.keys(o).forEach(function (k) { o[k].at = at1 + 60000 + Object.keys(o).indexOf(k) * 70000; }); return o; }
    function w1(p) { p.asg = a1.id; p.budget = 15; p.at = p.startedAt = at1; p.finishedAt = at1 + (p.active || 0); return p; }
    var good = {
      'own.0.0.0': sub('independent', 'nobreak', 'procedure', 'nobreak', 468, 125, 343, { method: 'tens-then-ones', tools: ['line'], log: jumps(468, [-100, -20, -5]) }),
      'own.5.0.1': sub('independent', 'break', 'procedure', 'break', 352, 127, 225, { method: 'blocks:break', tools: ['blocks'], start: { h: 3, t: 5, o: 2 }, log: log({ h: 3, t: 5, o: 2 }, [['unpack', 't']].concat(rep(7, 'remove', 'o'), rep(2, 'remove', 't'), [['remove', 'h']])) }),
      'own.10.0.2': sub('independent', 'zero', 'procedure', 'zero', 400, 162, 238),
      'own.15.0.3': sub('independent', 'switch', 'flexible', 'strategy', 245, 98, 147, { method: 'compensation then tens-then-ones', tools: ['line'], log: jumps(245, [-100, 2]) }),
      'own.20.0.4': rec('independent', 'reason', 'concept', 'estimate', true, 'Which is the best estimate for 498 − 213?', { kind: 'choose', answer: 0 }),
      'transfer.0.0.0': sub('transfer', 'story', null, 'apply', 845, 368, 477),
      'transfer.2.0.1': rec('transfer', 'twostep', null, 'twostep', true, 'The school library has 500 books. Students borrow 128, then return 75…', { answer: 447 })
    };
    function copy(o) { return JSON.parse(JSON.stringify(o)); }

    // Priya: secure; check-back due in a few days
    S.saveP('e03', 'sub-1000', 'adaptive', w1(session(t1(copy(good)), {}, { active: 10 * 60000 })));
    S.setRetain('e03', 'sub-1000', { due: NOW + 4 * DAY });

    // Kofi: takes the smaller digit from the larger in each place; the follow-up supported it
    var ko = copy(good);
    ko['own.5.0.1'] = sub('independent', 'break', 'procedure', 'break', 352, 127, 235, { mis: ['smaller-from-larger'] });
    ko['own.probe.smaller-from-larger.2'] = rec('probe', 'break', null, null, false, 'Quick question. In 52 minus 27, can we take 7 ones away from 2 ones without breaking a ten?', { kind: 'choose', answer: 0 });
    ko['own.7.1.3'] = rec('visual', 'break', 'procedure', 'break', true, 'Let\'s use a tool together. What is 563 minus 238?', { kind: 'solve', answer: 325, tries: 2, hints: 1, tools: ['blocks'], method: 'blocks:break', start: { h: 5, t: 6, o: 3 }, log: log({ h: 5, t: 6, o: 3 }, [['unpack', 't']].concat(rep(8, 'remove', 'o'), rep(3, 'remove', 't'), rep(2, 'remove', 'h'))) });
    ko['own.6.0.4'] = sub('independent', 'break', 'procedure', 'break', 641, 218, 437, { mis: ['smaller-from-larger'] });
    ko['transfer.1.0.0'] = rec('transfer', 'story', null, 'apply', false, 'A camel market had 523 camels in the morning. By evening, 186 were sold…', { answer: 463, solved: false, mis: ['smaller-from-larger'] });
    delete ko['transfer.0.0.0'];
    S.saveP('e04', 'sub-1000', 'adaptive', w1(session(t1(ko), { 'smaller-from-larger': m('likely', ['What is 352 minus 127? → answered 235', 'Follow-up: can we take 7 ones from 2 ones without breaking a ten? → "Yes"', 'What is 641 minus 218? → answered 437', 'Transfer: 523 camels, 186 sold → answered 463']) }, { active: 15 * 60000 })));

    // Hana: subtracting across a zero; the follow-up showed she sees 400 as 4 tens
    var ha = copy(good);
    ha['own.10.0.2'] = sub('independent', 'zero', 'procedure', 'zero', 400, 162, 362, { mis: ['across-zero'] });
    ha['own.probe.across-zero.3'] = rec('probe', 'zero', null, null, false, 'Quick question. How many tens are there in 400?', { kind: 'choose', answer: 2 });
    ha['own.12.0.4'] = sub('independent', 'zero', 'procedure', 'zero', 600, 358, 358, { mis: ['across-zero'] });
    S.saveP('e05', 'sub-1000', 'adaptive', w1(session(t1(ha), { 'across-zero': m('likely', ['What is 400 minus 162? → answered 362', 'Follow-up: how many tens are there in 400? → 4', 'What is 600 minus 358? → answered 358']) }, { active: 14 * 60000 })));
    // Hana's earlier place-value work (last term): the zero as a placeholder was already a likely gap, which the
    // dashboard carries forward to subtraction across zeros ("From earlier skills" and an "Earlier skill" action)
    S.saveP('e05', 'pv-bundle', 'adaptive', session({
      'own.1.0.0': rec('independent', 'build', 'procedure', 'zero', false, 'Build 709.', { kind: 'build', answer: { h: 0, t: 7, o: 9, total: 79 }, solved: false, mis: ['zero-place'] }),
      'own.probe.zero-place.1': rec('probe', 'build', null, null, false, 'Quick question. In 305, how many tens are there?', { kind: 'choose', answer: 2 }),
      'own.5.0.2': rec('independent', 'read', 'procedure', 'zero', false, 'What number do the blocks show?', { answer: 36, solved: false, mis: ['zero-place'] }),
      'own.0.0.3': rec('independent', 'build', 'procedure', 'read', true, 'Build 462.', { kind: 'build', answer: { h: 4, t: 6, o: 2, total: 462 } })
    }, { 'zero-place': { status: 'likely', at: NOW - 40 * DAY, evidence: ['Build 709 → built 79 (7 tens, 9 ones)', 'Follow-up: In 305, how many tens are there? → 5', 'What number do the blocks show (306)? → answered 36'] } }, { at: NOW - 40 * DAY, startedAt: NOW - 40 * DAY, finishedAt: NOW - 40 * DAY + 9 * 60000, active: 9 * 60000 }));

    // Lucas: the same 235 for 352 − 127, not yet followed up (ran out of time), and an estimate far off
    var lu = { 'own.0.0.0': copy(good['own.0.0.0']), 'own.5.0.1': sub('independent', 'break', 'procedure', 'break', 352, 127, 235, { mis: ['smaller-from-larger'] }),
      'own.20.0.2': rec('independent', 'reason', 'concept', 'estimate', false, 'Is 612 − 389 more or less than 300?', { kind: 'choose', answer: 0, solved: false, mis: ['estimate-off'] }) };
    S.saveP('e06', 'sub-1000', 'adaptive', w1(session(t1(lu), { 'smaller-from-larger': m('possible', ['What is 352 minus 127? → answered 235 (ran out of time before the follow-up)']), 'estimate-off': m('possible', ['Is 612 − 389 more or less than 300? → "More than 300"']) }, { active: 15 * 60000, timeUp: true })));

    // Elena: had trouble across a zero, then right on a fresh one after the short lesson; remembered it at the check-back
    var en = copy(good);
    en['own.10.0.2'] = sub('independent', 'zero', 'procedure', 'zero', 400, 162, 338, { mis: ['across-zero'] });
    en['own.13.0.5'] = sub('independent', 'zero', 'procedure', 'zero', 503, 247, 256);
    S.saveP('e07', 'sub-1000', 'adaptive', w1(session(t1(en), { 'across-zero': m('improving', ['What is 400 minus 162? → answered 338', 'Right on a fresh question after support: What is 503 minus 247?']) }, { active: 12 * 60000 })));

    // Yusuf: started, two answers so far
    S.saveP('e08', 'sub-1000', 'adaptive', w1(session(t1({ 'own.0.0.0': copy(good['own.0.0.0']), 'own.1.0.1': sub('independent', 'nobreak', 'procedure', 'nobreak', 796, 354, 442) }), {}, { done: 0, pi: 0, si: 2, active: 4 * 60000 })));

    // Weight and capacity, assess mode (independent questions only), assigned earlier today
    var a2 = S.assign({ cls: 'DEMO3', module: 'mass-volume', mode: 'assess', minutes: 10, sids: null, title: 'Weight and capacity: kilograms and litres (check)', sim: 1 });
    backdate(a2.id, at2);
    function mv(claim, group, ok, q, ans, extra) { return rec(group === 'kg' || group === 'litre' ? 'transfer' : 'independent', group, group === 'kg' || group === 'litre' ? null : (group === 'unit' || group === 'compare' ? 'concept' : 'procedure'), claim, ok, q, Object.assign({ answer: ans }, ok ? {} : { solved: false }, extra || {})); }
    var full = {
      'own.0.0.0': mv('read-mass', 'scale', true, 'Read the scale. How many kilograms is the backpack?', 14),
      'own.1.0.1': mv('read-mass', 'scale', true, 'Read the scale. How many kilograms is the suitcase?', 35),
      'own.6.0.2': mv('read-volume', 'jug', true, 'How many litres of water are in the jug?', 6),
      'own.12.0.3': mv('measure-mass', 'balance', true, 'Use the kilogram weights to balance the box of dates. Then check.', 12, { kind: 'tool', log: [{ a: 'add', w: 5, s: 5, ms: 1500 }, { a: 'add', w: 5, s: 10, ms: 3100 }, { a: 'add', w: 2, s: 12, ms: 4700 }] }),
      'own.17.0.4': mv('unit-sense', 'unit', true, 'About how heavy is a school backpack?', 0, { kind: 'choose' }),
      'own.22.0.5': mv('compare', 'compare', true, 'A 5 kilogram bag of rice and a 5 kilogram bag of feathers. Which is heavier?', 2, { kind: 'choose' }),
      'transfer.0.0.0': mv('apply', 'kg', true, 'A camel carries 25 kilograms of dates and 18 kilograms of water…', 43),
      'transfer.3.0.1': mv('apply', 'litre', true, 'A water tank at a school in Nairobi holds 90 litres. The class uses 46 litres…', 44)
    };
    function t2(o, from) { var ks = Object.keys(o); ks.forEach(function (k, i) { o[k].at = (from || at2 + 5 * 60000) + i * 55000; }); return o; }
    function w2(p, last) { p.asg = a2.id; p.budget = 10; p.mode = 'assess'; p.startedAt = p.at = at2 + 4 * 60000; if (p.done) p.finishedAt = last; return p; }
    function lastAt(o) { return Object.keys(o).reduce(function (x, k) { return Math.max(x, o[k].at); }, 0); }
    function put2(sid, ev, mis, extra) { t2(ev); S.saveP(sid, 'mass-volume', 'assess', w2(session(ev, mis, Object.assign({ mode: 'assess' }, extra)), lastAt(ev))); }
    put2('e03', copy(full), {}, { active: 8 * 60000 });
    var k2 = copy(full);
    k2['own.0.0.0'] = mv('read-mass', 'scale', false, 'Read the scale. How many kilograms is the backpack?', 7, { mis: ['scale-reading'] });
    k2['own.1.0.1'] = mv('read-mass', 'scale', false, 'Read the scale. How many kilograms is the suitcase?', 7, { mis: ['scale-reading'] });
    k2['own.22.0.5'] = mv('compare', 'compare', false, 'Which is heavier: the big pillow or the small brick?', 0, { kind: 'choose', mis: ['bigger-heavier'] });
    put2('e04', k2, { 'scale-reading': m('possible', ['Read the scale (backpack, marks in 2s) → answered 7', 'Read the scale (suitcase, marks in 5s) → answered 7']), 'bigger-heavier': m('possible', ['Big pillow or small brick → chose the big pillow']) }, { active: 9 * 60000 });
    var h2 = copy(full);
    h2['own.17.0.4'] = mv('unit-sense', 'unit', false, 'About how heavy is a school backpack?', 2, { kind: 'choose', mis: ['unit-sense'] });
    h2['own.18.0.6'] = mv('unit-sense', 'unit', false, 'About how much water fills a bathtub?', 1, { kind: 'choose', mis: ['unit-sense'] });
    put2('e05', h2, { 'unit-sense': m('possible', ['About how heavy is a school backpack? → "about 300 kg"', 'About how much water fills a bathtub? → "about 1 litre"']) }, { active: 9 * 60000 });
    // Lucas is still working: the same scale error twice so far
    var l2 = { 'own.0.0.0': mv('read-mass', 'scale', false, 'Read the scale. How many kilograms is the backpack?', 7, { mis: ['scale-reading'] }), 'own.6.0.1': copy(full['own.6.0.2']), 'own.1.0.2': mv('read-mass', 'scale', false, 'Read the scale. How many kilograms is the suitcase?', 7, { mis: ['scale-reading'] }) };
    t2(l2, NOW - 4 * 60000); l2['own.1.0.2'].at = NOW - 40000;
    S.saveP('e06', 'mass-volume', 'assess', w2(session(l2, { 'scale-reading': m('possible', ['Read the scale (backpack, marks in 2s) → answered 7', 'Read the scale (suitcase, marks in 5s) → answered 7']) }, { mode: 'assess', done: 0, pi: 0, si: 3, active: 5 * 60000, finishedAt: null }), 0));
    var e2 = copy(full);
    e2['own.23.0.6'] = mv('compare', 'compare', false, 'Reem measured a tank with 20 small cups. Yousef used 4 buckets. What can we say?', 0, { kind: 'choose', mis: ['unequal-units'] });
    put2('e07', e2, { 'unequal-units': m('possible', ['20 cups or 4 buckets → "Reem found more water"']) }, { active: 8 * 60000 });
    // Yusuf: opened it a few minutes ago, one answer
    var y2 = { 'own.0.0.0': copy(full['own.0.0.0']) }; t2(y2, NOW - 9 * 60000);
    S.saveP('e08', 'mass-volume', 'assess', w2(session(y2, {}, { mode: 'assess', done: 0, pi: 0, si: 1, active: 2 * 60000, finishedAt: null }), 0));
  };

  /* Demo only: freshen the timestamps of unfinished simulated sessions in an assignment so the Live view shows students
     working and idle right now. It touches only students marked simulated and never changes what they answered. */
  window.G23SeedLive = function (S, asg) {
    var C = S.cls(asg.cls); if (!C) return 0; var n = 0, t = Date.now();
    C.students.filter(function (st) { return st.sim && (!asg.sids || asg.sids.indexOf(st.sid) >= 0); }).forEach(function (st, i) {
      var p = S.loadP(st.sid, asg.module, asg.mode); if (!p || p.asg !== asg.id || p.done) return;
      var ks = Object.keys(p.ev || {}); if (!ks.length) return;
      var gap = n % 2 ? 6 * 60000 : 30000; // alternate working (30 s ago) and idle (6 min ago)
      ks.forEach(function (k, j) { p.ev[k].at = t - gap - (ks.length - 1 - j) * 60000; });
      S.saveP(st.sid, asg.module, asg.mode, p); n++;
    });
    return n;
  };
  // Practice to 100 for four simulated DEMO2 students (sub-2d): scores, counts and their most frequent slips
  window.G23SeedPractice = function (S) {
    if (!S.savePractice) return;
    var now = Date.now(), H = 36e5;
    // [student, skill, score, best, answered, right, minutes, slips, hours ago, whiteboards]
    [['d03', 'sub-2d', 100, 100, 24, 21, 11, { 'count-start': 2 }, 2, 0], ['d03', 'sub2d-tens', 100, 100, 18, 17, 6, {}, 30, 0], ['d03', 'sub2d-break', 100, 100, 21, 19, 9, {}, 26, 0],
     ['d04', 'sub-2d', 64, 71, 31, 22, 14, { 'smaller-from-larger': 5, 'slip': 2 }, 5, 1], ['d04', 'sub2d-tens', 100, 100, 19, 17, 7, {}, 28, 0], ['d04', 'sub2d-break', 47, 58, 26, 16, 12, { 'smaller-from-larger': 6 }, 6, 2],
     ['d05', 'sub-2d', 38, 52, 27, 17, 12, { 'no-break': 3, 'count-error': 2 }, 26, 3], ['d05', 'sub2d-tens', 81, 81, 15, 12, 6, { 'tens-as-ones': 2 }, 27, 1], ['d05', 'sub2d-ones', 33, 40, 20, 12, 9, { 'count-start': 5 }, 25, 2],
     ['d06', 'sub-2d', 92, 92, 22, 19, 9, { 'slip': 2 }, 3, 0], ['d06', 'sub2d-check', 74, 74, 14, 12, 5, { 'check-wrong-part': 1 }, 4, 0]].forEach(function (r) {
      S.savePractice(r[0], r[1], { score: r[2], best: r[3], answered: r[4], right: r[5], ms: r[6] * 6e4, tags: r[7], recent: [], boards: r[9], started: now - 3 * 24 * H, last: now - r[8] * H, sim: true });
    });
  };
})();
