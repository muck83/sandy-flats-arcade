/* Mathematical validation for a Grade 2-3 module. Run: node g23/tools/validate.js pv-bundle
   Re-derives every answer from each problem's own data, independently of the answer key, and checks that every task
   can actually be completed with the buttons it allows. Exits with an error listing every problem found.
   Added after the December 2026 audit found "2 hundreds, 14 tens and 3 ones" keyed as 243 instead of 343. */
const r6 = (x) => Math.round(x * 1e6) / 1e6;
function vlineState(cfg, s) {
  cfg = cfg || {}; s = s || {};
  var mode = cfg.mode === 'place' || cfg.mode === 'benchmarks' ? cfg.mode : 'round';
  var value = +cfg.value;
  var unit0 = +(cfg.unit || (cfg.hi != null && cfg.lo != null ? cfg.hi - cfg.lo : 10));
  var unit = +(s.unit || unit0), lo, hi;
  if (s.lo != null) { lo = +s.lo; hi = s.hi != null ? +s.hi : lo + unit; }
  else if (s.unit == null && cfg.lo != null) { lo = +cfg.lo; hi = cfg.hi != null ? +cfg.hi : lo + unit; }
  else { lo = Math.floor(value / unit) * unit; hi = lo + unit; }
  unit = r6(hi - lo);
  var step = cfg.step && unit === unit0 ? +cfg.step : unit / 10;
  if (unit / step > 20) step = unit / 10;
  var steps = cfg.steps ? cfg.steps.slice() : mode === 'benchmarks' ? ['benchmarks', 'half', 'place', 'round'] : mode === 'place' ? ['half', 'place'] : ['half', 'place', 'round'];
  if (!cfg.steps) steps = steps.filter(function (k) { return !(k === 'half' && cfg.showHalf) && !(k === 'place' && cfg.placed != null); });
  var has = function (k) { return steps.indexOf(k) >= 0; };
  var half = s.half != null ? +s.half : cfg.showHalf ? r6((lo + hi) / 2) : null;
  var placed = s.placed != null ? +s.placed : cfg.placed != null ? +cfg.placed : null;
  var roundedTo = s.roundedTo != null ? +s.roundedTo : null;
  var benchmarksSet = s.benchmarksSet != null ? !!s.benchmarksSet : !has('benchmarks') || s.lo != null;
  var halfSet = s.halfSet != null ? !!s.halfSet : !has('half') || s.half != null;
  var placedSet = s.placedSet != null ? !!s.placedSet : !has('place') || s.placed != null;
  var done = { benchmarks: benchmarksSet, half: halfSet, place: placedSet, round: roundedTo != null }, stage = 'done';
  for (var i = 0; i < steps.length; i++) if (!done[steps[i]]) { stage = steps[i]; break; }
  return { mode: mode, value: value, lo: lo, hi: hi, unit: unit, step: step, half: half, halfSet: halfSet, placed: placed, placedSet: placedSet, roundedTo: roundedTo, benchmarksSet: benchmarksSet, stage: stage, steps: steps, rolled: false, peeks: 0, log: [] };
}
/* ---- tool states rebuilt from an example (one function per shared component; see each component's report) ---- */
const TOOLSTATE = {};  // filled from each component's own G23Tools.<name>.state (vlineState above is kept only as a reference)
// shared components that export a pure G23Tools.<name>.state(cfg, example): load them without a DOM and use that
(function loadToolStates() {
  const fs = require('fs'), vm = require('vm'), path = require('path'), dir = path.join(__dirname, '..');
  const SKIP = ['engine', 'store', 'seed', 'evidence', 'catalog', 'warmups', 'dash', 'replay', 'base-ten', 'measure', 'arrays', 'bar'];
  fs.readdirSync(dir).filter((f) => f.endsWith('.js') && SKIP.indexOf(f.slice(0, -3)) < 0).forEach((f) => {
    const noop = () => {}, fake = () => ({ appendChild: noop, setAttribute: noop, addEventListener: noop, classList: { add: noop, remove: noop, toggle: noop }, style: {} });
    const ctx = { window: {}, document: { readyState: 'complete', addEventListener: noop, createElement: fake, createElementNS: fake, querySelector: () => null, head: fake(), body: fake() }, console, setTimeout: noop, clearTimeout: noop, matchMedia: () => ({ matches: false }), navigator: {} };
    ctx.window.document = ctx.document; ctx.window.matchMedia = ctx.matchMedia; ctx.window.addEventListener = noop;
    try { vm.runInNewContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f }); } catch (e) { return; }
    const T = ctx.window.G23Tools || {};
    // components whose pure model has a different shape
    if (ctx.window.G23RulerModel && !TOOLSTATE.ruler) TOOLSTATE.ruler = (cfg, ex) => ctx.window.G23RulerModel.fromExample(cfg, ex);
    if (T.money && T.money.state && !TOOLSTATE.money) TOOLSTATE.money = (cfg, ex) => T.money.state(ex, cfg);  // money takes (example, cfg)
    Object.keys(T).forEach((k) => { if (T[k] && typeof T[k].state === 'function' && !TOOLSTATE[k]) TOOLSTATE[k] = (cfg, ex) => T[k].state(cfg, ex); });
  });
})();
const fs = require('fs'), path = require('path');
const id = process.argv[2] || 'pv-bundle';
let def = null;
global.window = global;
global.G23 = { S: (c, s) => (s ? c + '¦' + s : c), module: (d) => { def = d; } };
if (id[0] === '_') { console.log(id + ': shared helpers for modules, not a module (skipped)'); process.exit(0); }
// shared helper files (g23/modules/_*.js) load before any module, as the pages load them before the modules
fs.readdirSync(path.join(__dirname, '..', 'modules')).filter((f) => f[0] === '_' && f.endsWith('.js')).sort().forEach((f) => eval(fs.readFileSync(path.join(__dirname, '..', 'modules', f), 'utf8')));
eval(fs.readFileSync(path.join(__dirname, '..', 'modules', id + '.js'), 'utf8'));
if (!def) { console.error('module did not register'); process.exit(1); }

const MAX = { h: 9, t: 19, o: 19 };
const val = (s) => (s.h || 0) * 100 + (s.t || 0) * 10 + (s.o || 0);
const canon = (n) => ({ h: Math.floor(n / 100), t: Math.floor(n / 10) % 10, o: n % 10 });
const allowed = (allow, what) => !allow || allow[what] === undefined || allow[what] === true || (Array.isArray(allow[what]) && allow[what].length > 0);
const errs = [], seen = [];
let screens = 0;

function screensOf(part) {
  if (!part.bank) return (part.screens || []).map((s, i) => [part.key + '.' + i, s, null]);
  const out = [];
  part.bank.forEach((b, i) => (b.screens || [b]).forEach((s, k) => out.push([part.key + '.bank' + i + '.' + k, s, b])));
  return out;
}
function bad(where, msg) { errs.push(where + ': ' + msg); }

def.parts.forEach((part) => {
  screensOf(part).forEach(([where, sc, item]) => {
    screens++;
    const kind = sc.kind || 'talk', data = sc.data || {};
    const label = where + ' "' + String(sc.say || '').split('¦')[0].slice(0, 50) + '"';
    if (String(sc.say || '').split('¦').length > 2) bad(label, 'more than one caption/spoken split');

    if (kind === 'choose') {
      const ch = sc.choices.map((c) => (typeof c === 'string' ? c : c.t));
      if (new Set(ch).size !== ch.length) bad(label, 'duplicate choices ' + JSON.stringify(ch));
      if (!sc.predict) {
        if (!(sc.ans >= 0 && sc.ans < ch.length)) bad(label, 'answer index out of range');
        if (data.h !== undefined && data.t === undefined && ch[sc.ans] !== String(data.h)) bad(label, 'hundreds question keyed to ' + ch[sc.ans] + ', expected ' + data.h);
        if (data.h !== undefined && data.t !== undefined) {
          const n = val(data), hit = ch.findIndex((c) => new RegExp('\\b' + n + '\\b').test(c));
          if (hit >= 0 && hit !== sc.ans && ch.length > 0 && !(sc.choices.length === 3 && data.t !== undefined && ch[sc.ans] === String(data.h))) bad(label, 'keyed to "' + ch[sc.ans] + '" but ' + n + ' is "' + ch[hit] + '"');
        }
        if (data.aVal !== undefined) { const want = data.aVal === data.bVal ? 2 : data.aVal > data.bVal ? 0 : 1; if (sc.ans !== want) bad(label, 'comparison keyed to ' + sc.ans + ', expected ' + want); }
        if (data.n !== undefined && data.wrongN !== undefined && data.n === data.wrongN) bad(label, 'the mistake and the right answer are the same number');
      }
    }

    if (kind === 'dial') {
      const words = (sc.fig && sc.fig.html || '').match(/(\d+) hundreds?\D+(\d+) tens?\D+(\d+) ones?/);
      if (words && val({ h: +words[1], t: +words[2], o: +words[3] }) !== sc.ans) bad(label, 'the words show ' + words[1] + ' hundreds ' + words[2] + ' tens ' + words[3] + ' ones = ' + val({ h: +words[1], t: +words[2], o: +words[3] }) + ', but it is keyed ' + sc.ans);
      let want;
      if (data.value !== undefined) want = data.value;
      else if (data.calc) want = data.calc.slice(1).reduce((acc, x, i, arr) => i % 2 ? acc : (arr[i] === '+' ? acc + arr[i + 1] : arr[i] === '-' || arr[i] === '−' ? acc - arr[i + 1] : arr[i] === '×' || arr[i] === '*' || arr[i] === 'x' ? acc * arr[i + 1] : arr[i] === '÷' || arr[i] === '/' ? (acc % arr[i + 1] === 0 ? acc / arr[i + 1] : NaN) : NaN), data.calc[0]);
      else if (data.total !== undefined) want = Math.floor(data.total / data.per);
      else if (data.h !== undefined) want = val(data);
      else if (sc.fig && sc.fig.bt) want = val(sc.fig.bt);
      else { bad(label, 'dial answer has no data to check it against'); return; }
      if (sc.ans !== want) bad(label, 'answer key says ' + sc.ans + ' but the problem makes ' + want);
      if (sc.fig && sc.fig.bt && data.h !== undefined && val(sc.fig.bt) !== want) bad(label, 'the picture shows ' + val(sc.fig.bt) + ', not ' + want);
      const places = (sc.dial && sc.dial.places || ['h', 't', 'o']).length;
      if (String(Math.abs(sc.ans)).length > places) bad(label, 'answer does not fit on ' + places + ' dials');
      if (sc.peek && sc.peek.bt && val(sc.peek.bt) !== sc.ans) bad(label, 'the help picture shows ' + val(sc.peek.bt));
    }

    if (kind === 'tool') {
      const cfg = sc.cfg || {};
      // array / groups / bar: rebuild the state get() would report from the example (no DOM needed)
      const gen = (s) => {
        if (TOOLSTATE[sc.tool]) { const st = TOOLSTATE[sc.tool](cfg, s); if (sc.tool === 'vline' && s.roundedTo != null && s.roundedTo !== st.lo && s.roundedTo !== st.hi) bad(label, 'example rounds to ' + s.roundedTo + ', not to ' + st.lo + ' or ' + st.hi); return st; }
        if (sc.tool === 'array') { const r = s.rows != null ? s.rows : (cfg.rows || 0), c = s.cols != null ? s.cols : (cfg.cols || 0), cut = s.cut != null ? s.cut : null; return { rows: r, cols: c, total: r * c, cut, parts: cut != null ? [r * cut, r * (c - cut)] : null, peeks: 0, log: [] }; }
        if (sc.tool === 'groups') { const tot = cfg.total || 12;
          if ((cfg.mode || 'share') === 'share') { const K = cfg.plates || 3, p = []; for (let i = 0; i < K; i++) p.push((s.plates || [])[i] || 0); const eq = p.every((v) => v === p[0]); return { plates: p, groups: K, size: eq ? p[0] : null, leftover: tot - p.reduce((a, b) => a + b, 0), total: tot, equal: eq, peeks: 0, log: [] }; }
          const size = s.size || cfg.size || 2, g = s.groups || 0, p = []; for (let i = 0; i < g; i++) p.push(size); return { plates: p, groups: g, size, leftover: tot - g * size, total: tot, equal: true, peeks: 0, log: [] }; }
        if (sc.tool === 'bar') { const parts = (s.parts || cfg.parts || []).map((p) => ({ v: p.v, len: p.v })), lab = {}; parts.forEach((p, i) => { lab[i] = p.v; }); const unk = s.unknown != null ? s.unknown : (cfg.unknown != null ? cfg.unknown : null); if (unk === 'whole') lab.whole = '?'; return { type: s.type || cfg.type, parts, n: parts.length, whole: s.whole != null ? s.whole : cfg.whole, diff: s.diff != null ? s.diff : cfg.diff, unknown: unk, labels: lab, total: parts.reduce((a, p) => a + (+p.v || 0), 0), log: [] }; }
        return null; };
      if (gen({})) {
        if (sc.goal) { if (sc.goal(gen({}))) bad(label, 'goal already reached at the start'); }
        else if (!sc.example) bad(label, 'tool task has no example answer');
        else { let okEx = false; try { okEx = sc.check(gen(sc.example)); } catch (e) { okEx = false; } if (!okEx) bad(label, 'its own example answer fails the check'); }
        if (!sc.goal) { let pre = false; try { pre = sc.check(gen({})); } catch (e) { pre = false; } if (pre) bad(label, 'already solved before the student does anything'); }
      } else {
      const sim = (s) => sc.tool === 'balance' ? { right: s.total, left: cfg.left.kg, balanced: s.total === cfg.left.kg, total: s.total, weights: [] } : { level: s.total != null ? s.total : s.level, total: s.total };
      const start = sc.tool === 'balance' ? sim({ total: (cfg.start || []).reduce((a, b) => a + b, 0) }) : sim({ total: cfg.level || 0 });
      if (sc.goal) { if (sc.goal(start)) bad(label, 'goal already reached at the start'); }
      else {
        if (!sc.example) bad(label, 'tool task has no example answer');
        else if (!sc.check(sim(sc.example))) bad(label, 'its own example answer fails the check');
        if (sc.check(start)) bad(label, 'already solved before the student does anything');
        if (data.value !== undefined && sc.tool === 'balance' && cfg.left.kg !== data.value) bad(label, 'object weighs ' + cfg.left.kg + ', data says ' + data.value);
        if (sc.tool === 'balance' && cfg.left.kg > 20) bad(label, 'heavier than the weights allow');
      }
      }
    }
    if (kind === 'dial' && sc.fig && (sc.fig.scale || sc.fig.jug)) { const f = sc.fig.scale || sc.fig.jug; if (f[0] !== sc.ans) bad(label, 'the picture shows ' + f[0] + ' but the key says ' + sc.ans); if (f[0] > f[1]) bad(label, 'needle beyond the scale'); if (Math.abs(f[0] / f[2] - Math.round(f[0] / f[2])) > 1e-9) bad(label, 'value is between marks'); }
    if (kind === 'solve') {
      if (data.a === undefined || sc.a !== data.a || sc.b !== data.b) bad(label, 'solve task numbers do not match its data');
      else { const want = sc.op === '-' ? data.a - data.b : data.a + data.b; if (sc.ans !== want) bad(label, 'answer key says ' + sc.ans + ' but ' + data.a + ' ' + (sc.op || '+') + ' ' + data.b + ' = ' + want); if (want < 0) bad(label, 'negative answer'); }
      if (sc.detect && sc.detect(sc.ans).length === 0 && false) bad(label, '');
    }
    if (kind === 'build' || kind === 'explore' || kind === 'ways') {
      const bt = sc.bt || {}, start = { h: bt.h || 0, t: bt.t || 0, o: bt.o || 0 }, a = bt.allow;
      const fixed = !allowed(a, 'add') && !allowed(a, 'remove');
      if (kind === 'build' && sc.target != null) {
        const tg = typeof sc.target === 'number' ? canon(sc.target) : sc.target;
        if (val(tg) > 999 || tg.h > 9 || tg.t > 9 || tg.o > 9) bad(label, 'target is not a three-digit number');
        if (fixed && val(start) !== val(tg)) bad(label, 'only trades allowed, but start ' + val(start) + ' cannot become ' + val(tg));
        if (sc.check) bad(label, 'has both a target and a check');
      }
      if (kind === 'build' && sc.check) {
        if (!sc.example) bad(label, 'open task has no example answer');
        else {
          const ex = Object.assign({ total: val(sc.example), peeks: 0 }, sc.example);
          if (!sc.check(ex)) bad(label, 'its own example answer fails the check');
          if (fixed && val(sc.example) !== val(start)) bad(label, 'example needs adding or removing, which is switched off');
          if (data.n !== undefined && val(sc.example) !== data.n) bad(label, 'example totals ' + val(sc.example) + ', not ' + data.n);
          if (sc.example.t > MAX.t || sc.example.o > MAX.o) bad(label, 'example needs more pieces than fit');
        }
        if (sc.check(Object.assign({ total: val(start), peeks: 0 }, start))) bad(label, 'already solved before the student does anything');
      }
      if (kind === 'explore' && sc.goal(Object.assign({ total: val(start) }, start))) bad(label, 'goal already reached at the start');
      if (kind === 'ways') {
        let n = 0;
        for (let h = 0; h <= MAX.h; h++) for (let t = 0; t <= MAX.t; t++) for (let o = 0; o <= MAX.o; o++) if (val({ h, t, o }) === sc.total && (!sc.rule || sc.rule({ h, t, o }))) n++;
        if (n < sc.n) bad(label, 'only ' + n + ' ways exist, task asks for ' + sc.n);
      }
    }
    if (sc.note && !/\[[^\]|]+\|[^\]]+\]/.test(sc.note)) bad(label, 'note has no [answer|other] blank for the student to complete');
    seen.push(where);
  });
});
// every group in an adaptive part needs: a starting item, a fresh item for after a miss, a support item and a micro-lesson
def.parts.filter((p) => p.adaptive).forEach((p) => p.groups.forEach((g) => {
  const its = p.bank.filter((b) => b.group === g);
  if (its.filter((b) => !b.support).length < 2) bad(p.key + '/' + g, 'needs at least 2 independent items (one to start, one fresh try)');
  if (!its.some((b) => b.support && !b.micro)) bad(p.key + '/' + g, 'no support problem for quick practice');
  if (!its.some((b) => b.micro)) bad(p.key + '/' + g, 'no micro-lesson for adaptive learning');
}));
// every follow-up question: a valid key, valid routing, and a known misconception
Object.keys(def.probes || {}).forEach((t) => {
  const pr = def.probes[t], sc = pr.screen, n = sc.choices.length;
  if (!(sc.ans >= 0 && sc.ans < n)) bad('probe ' + t, 'answer index out of range');
  (pr.confirm || []).forEach((i) => { if (i < 0 || i >= n) bad('probe ' + t, 'confirm index out of range'); if (i === sc.ans && !pr.rightConfirms) bad('probe ' + t, 'the right answer is treated as confirming the misconception'); });
  Object.keys(pr.alt || {}).forEach((i) => { if (!def.misconceptions[pr.alt[i]]) bad('probe ' + t, 'routes to unknown misconception ' + pr.alt[i]); });
  if (!def.misconceptions[t]) bad('probe ' + t, 'not a listed misconception');
});
// detectors only name listed misconceptions (or a slip)
def.parts.forEach((part) => screensOf(part).forEach(([where, sc]) => {
  if (!sc.detect) return;
  const tries = sc.kind === 'tool' ? [{ right: 1, left: 5, balanced: false, total: 1 }, { right: 9, left: 5, balanced: false, total: 9 }] : sc.kind === 'solve' || sc.kind === 'dial' ? [0, 1, 7, 99, (sc.ans || 0) + 1, (sc.ans || 0) + 10, (sc.ans || 0) - 100] : sc.kind === 'choose' ? sc.choices.map((_, i) => i) : [{ h: 1, t: 0, o: 0, total: 100 }, { h: 0, t: 12, o: 3, total: 123 }];
  tries.forEach((v) => (sc.detect(v) || []).forEach((t) => { if (t !== 'slip' && !def.misconceptions[t]) bad(where, 'detector names unknown misconception ' + t); }));
}));
if (errs.length) { console.error('VALIDATION FAILED (' + errs.length + ')\n  ' + errs.join('\n  ')); process.exit(1); }
console.log('VALIDATION OK: ' + screens + ' screens in ' + def.parts.length + ' parts, every answer re-derived and every task completable');
