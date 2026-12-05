/* Checks a Practice to 100 generator: node g23/tools/validate-practice.js [skill=sub-2d] [n=4000]
   For every score band it makes n questions with a seeded random source and re-derives each answer from its numbers,
   checks the numbers stay in range and fit the band (no breaking a ten below 30, breaking a ten from 30), that the
   right answer is never read as a misconception, that every slip gets a tip, and that recent questions do not repeat.
   It also checks the scoring rules: 17 right answers in a row take a new student from 0 to 100. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const id = process.argv[2] || 'sub-2d', N = +(process.argv[3] || 4000), root = path.join(__dirname, '..');
const ctx = { window: {}, Math, URLSearchParams, console }; ctx.window.G23Store = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'practice', id + '.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'practice.js'), 'utf8'), ctx);
const P = ctx.window.G23Practice, K = P.skills[id]; let bad = 0; const fail = (m) => { if (bad++ < 25) console.log('FAIL', m); };
let seed = 7; const R = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const tens = (n) => Math.floor(n / 10), ones = (n) => n % 10;
const counts = {}; let boards = 0;
for (const score of [0, 15, 29, 30, 45, 59, 60, 75, 89, 90, 95, 99]) {
  const recent = [];
  for (let i = 0; i < N; i++) {
    const q = K.make(score, R, recent.slice(0, 12)); if (!q) { fail('no question at ' + score); continue; }
    counts[q.kind] = (counts[q.kind] || 0) + 1;
    if (recent.slice(0, 12).indexOf(q.key) >= 0) fail('repeat ' + q.key);
    recent.unshift(q.key);
    const { a, b } = q;
    if (!(a >= 10 && a <= 99 && b >= 10 && b < a && a - b >= 1)) fail('range ' + JSON.stringify(q.eq));
    if (q.kind === 'missing') {
      const c = q.eq[4]; if (a - b !== c) fail('missing eq ' + q.eq.join(' '));
      const want = q.eq[0] === '?' ? a : b; if (q.ans !== want || !q.check(want)) fail('missing ans ' + q.eq.join(' '));
    } else {
      if (q.ans !== a - b || !q.check(a - b) || q.check(a - b + 1)) fail('ans ' + a + '-' + b);
      if (q.detect(a - b) !== null) fail('right answer read as slip ' + a + '-' + b);
      [a + b, a - b + 1, a - b - 1, a - b + 10, Math.abs(tens(a) - tens(b)) * 10 + Math.abs(ones(a) - ones(b)), 11].forEach((v) => { if (v !== a - b) { const t = q.detect(v); if (!t || !q.tip(t)) fail('no tag/tip for ' + v + ' on ' + a + '-' + b); } });
      const brk = ones(a) < ones(b);
      if (score < 30 && brk) fail('breaking a ten below 30: ' + a + '-' + b);
      if (q.kind === 'zero' && ones(a) !== 0) fail('zero kind without a zero: ' + a);
    }
    if (q.kind === 'missing' && score < 90) fail('missing below 90');
    if (!q.explain || !q.explain.steps.length || q.explain.line.to < 0 || q.explain.line.to > 100) fail('explain ' + q.key);
    if (String(q.ans).length > q.places.length) fail('dial too small for ' + q.ans);
    if (K.board && i % 10 === 0) { // whiteboard example: like the question, different numbers, ends on its own right answer
      const B = K.board(q, R), last = B.steps[B.steps.length - 1], txt = last.ink.filter((x) => x.t === 'text').map((x) => x.txt).join(' ');
      const m = (B.steps[0].ink[0].txt || '').match(/(\d+|\?) − (\d+|\?)(?: = (\d+))?/);
      if (!B.steps.length || !m) fail('board shape ' + q.key);
      else if (q.kind !== 'missing') { const ea = +m[1], eb = +m[2]; if (ea === q.a && eb === q.b) fail('board reuses the question ' + q.key); if (txt.indexOf('= ' + (ea - eb)) < 0) fail('board answer wrong ' + ea + '-' + eb + ': ' + txt); if ((ones(ea) < ones(eb)) !== (ones(q.a) < ones(q.b))) fail('board kind differs ' + q.key + ' vs ' + ea + '-' + eb); }
      else { const ex = m[1] === '?' ? +m[2] + +m[3] : +m[1] - +m[3]; if (txt.indexOf('? = ' + ex) < 0) fail('missing board answer ' + B.steps[0].ink[0].txt + ': ' + txt); }
      boards++;
    }
  }
}
let s = 0, n = 0; while (s < 100 && n < 100) { s = P.score(s, true); n++; }
if (n !== 17) fail('expected 17 right answers to reach 100, got ' + n);
if (P.score(95, false) >= 90 || P.score(0, false) !== 0 || P.score(99, true) !== 100) fail('score rules');
console.log('kinds:', JSON.stringify(counts));
console.log(bad ? 'PRACTICE CHECK FAILED: ' + bad + ' problems' : 'PRACTICE CHECK OK: ' + id + ', ' + (12 * N) + ' questions and ' + boards + ' whiteboard examples re-derived, scoring rules hold');
process.exit(bad ? 1 : 0);
