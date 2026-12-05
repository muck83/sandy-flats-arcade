/* Checks every Practice to 100 skill: node g23/tools/validate-practice.js [skill id or module] [n=1500]
   For each skill (listed in G23_PRACTICE, g23/catalog.js) and each score band it makes n questions with a seeded random
   source and checks: the right answer is accepted and read as no misconception; other answers are rejected and every
   misconception has a tip; choices are distinct and the answer index is valid; dial answers fit the dial; recent
   questions do not repeat; the worked steps exist; and the skill's own audit(q) passes (it re-derives the answer and the
   level's rules). Every 10th question also gets a whiteboard example: steps that each say something, a first step that
   differs from the student's question, and the skill's boardAudit if it has one. It also checks the scoring rules. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const want = process.argv[2] || '', N = +(process.argv[3] || 1500), root = path.join(__dirname, '..');
const ctx = { window: {}, Math, URLSearchParams, console, Set }; ctx.window.G23Store = {}; ctx.window.G23Practice = {}; vm.createContext(ctx);
vm.runInContext('var G23Practice = window.G23Practice;', ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'catalog.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'practice.js'), 'utf8'), ctx);
const P = ctx.window.G23Practice, list = ctx.window.G23_PRACTICE.filter((x) => !want || x.id === want || x.module === want);
const kits = {}; let bad = 0, total = 0, boards = 0; const fail = (id, m) => { if (bad++ < 40) console.log('FAIL', id + ':', m); };
for (const meta of list) {
  if (!kits[meta.module]) { vm.runInContext(fs.readFileSync(path.join(root, 'practice', meta.module, '_kit.js'), 'utf8'), ctx); kits[meta.module] = 1; }
  const f = path.join(root, 'practice', meta.module, meta.file + '.js');
  if (!fs.existsSync(f)) { fail(meta.id, 'missing file ' + f); continue; }
  vm.runInContext(fs.readFileSync(f, 'utf8'), ctx);
  const K = P.skills[meta.id]; if (!K) { fail(meta.id, 'did not register'); continue; }
  let seed = 11; const R = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const kinds = {}; let n0 = 0;
  for (const score of [0, 20, 39, 40, 55, 69, 70, 85, 89, 90, 95, 99]) {
    const recent = [];
    for (let i = 0; i < N; i++) {
      let q; try { q = K.make(score, R, recent.slice(0, 12)); } catch (e) { fail(meta.id, 'make threw at ' + score + ': ' + e.message); break; }
      if (!q) { fail(meta.id, 'no question at ' + score); continue; }
      n0++; kinds[q.kind || '?'] = (kinds[q.kind || '?'] || 0) + 1;
      if (q.key && recent.slice(0, 12).indexOf(q.key) >= 0) fail(meta.id, 'repeat ' + q.key);
      recent.unshift(q.key);
      if (!q.text || !q.say) fail(meta.id, 'no text/say');
      if (!q.check(q.ans)) fail(meta.id, 'right answer rejected: ' + q.text);
      if (q.detect(q.ans) !== null && q.detect(q.ans) !== undefined) fail(meta.id, 'right answer read as ' + q.detect(q.ans) + ': ' + q.text);
      if (q.input === 'choice') {
        if (!Array.isArray(q.choices) || q.choices.length < 2 || !(q.ans >= 0 && q.ans < q.choices.length)) fail(meta.id, 'bad choices ' + q.text);
        else { if (new Set(q.choices.map(String)).size !== q.choices.length) fail(meta.id, 'duplicate choices ' + q.choices.join(' | '));
          q.choices.forEach((c, j) => { if (j !== q.ans) { if (q.check(j)) fail(meta.id, 'two right choices ' + q.text); const t = q.detect(j); if (!t || !q.tip(t)) fail(meta.id, 'no tag/tip for choice ' + c); } }); }
      } else {
        const pl = (q.places || ['t', 'o']).length;
        if (!(Number.isInteger(q.ans) && (q.signed || q.ans >= 0) && String(Math.abs(q.ans)).length <= pl)) fail(meta.id, 'answer ' + q.ans + ' does not fit a ' + pl + '-digit dial' + (q.signed ? '' : ' (no sign wheel)') + ': ' + q.text);
        [q.ans + 1, q.ans - 1, q.ans + 10, q.ans + 7].concat(q.signed ? [-q.ans] : []).filter((v) => (q.signed || v >= 0) && v !== q.ans && String(Math.abs(v)).length <= pl).forEach((v) => { if (q.check(v)) fail(meta.id, 'wrong answer accepted ' + v + ': ' + q.text); const t = q.detect(v); if (!t || !q.tip(t)) fail(meta.id, 'no tag/tip for ' + v + ': ' + q.text); });
      }
      if (!q.explain || !q.explain.steps || !q.explain.steps.length) fail(meta.id, 'no worked steps');
      if (q.explain && q.explain.line && (q.explain.line.to < 0 || q.explain.line.to > (K.lineMax || 100))) fail(meta.id, 'explain line out of range');
      if (K.audit) { const m = K.audit(q); if (m) fail(meta.id, m + ' [' + q.text + ']'); }
      if (K.board && i % 10 === 0) {
        let B; try { B = K.board(q, R); } catch (e) { fail(meta.id, 'board threw: ' + e.message); continue; }
        if (!B || !B.steps || !B.steps.length || B.steps.some((s) => !s.say || !s.ink)) fail(meta.id, 'board shape');
        else { const first = (B.steps[0].ink.find((x) => x.t === 'text') || {}).txt || ''; if (q.eq && first.replace(/\s/g, '') === q.eq.join('').replace(/\s/g, '')) fail(meta.id, 'board uses the question: ' + first);
          if (K.boardAudit) { const m = K.boardAudit(B, q); if (m) fail(meta.id, 'board: ' + m); } boards++; }
      }
    }
  }
  if (!K.board) fail(meta.id, 'no whiteboard example');
  total += n0; console.log('  ' + meta.id + ': ' + n0 + ' questions ' + JSON.stringify(kinds));
}
let s = 0, n = 0; while (s < 100 && n < 100) { s = P.score(s, true); n++; }
if (n !== 17) fail('score', 'expected 17 right answers to reach 100, got ' + n);
if (P.score(95, false) >= 90 || P.score(0, false) !== 0 || P.score(99, true) !== 100) fail('score', 'rules');
console.log(bad ? 'PRACTICE CHECK FAILED: ' + bad + ' problems' : 'PRACTICE CHECK OK: ' + list.length + ' skills, ' + total + ' questions and ' + boards + ' whiteboard examples checked; scoring rules hold');
process.exit(bad ? 1 : 0);
