/* Simulated history for the demo class (DEMO2), so the teacher report has something to show before anyone plays.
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
  };
})();
