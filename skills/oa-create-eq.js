/* Skill: Create equations and inequalities from contexts (oa-create-eq).
   Built for the Sandy Flats skill engine (warmup-engine.js): fill-in notes with a story-to-equation builder. The
   student picks a highlighter (Unknown, Rate, Start, Total or limit) and taps phrases in a word problem; the equation
   or inequality assembles itself below as they tag (start + rate × unknown, then the symbol, then the total). Tagging
   the rate as the start shows the swapped equation, so the trap is visible. Guided practice in decide / do steps, then
   On your own. Problems are generated fresh; every answer is computed and then checked a second, independent way (the
   answer is substituted back into the story, and its neighbour is shown to break the condition). */
(function () {
  'use strict';
  var ID = 'oa-create-eq', SK = window.SFA_SKILLS = window.SFA_SKILLS || {}, E = function () { return window.SFA_ENGINE; };
  var v = function (s) { return '<i class="mv">' + s + '</i>'; };
  function EQ(h) { return '<div class="eqln">' + h + '</div>'; }
  function eq(h) { return E() && E().eq ? E().eq(h) : EQ(h); }
  function close(a, b) { return Math.abs(a - b) < 1e-9; }
  function dec(n) { var r = Math.round(n * 100) / 100; return (r < 0 ? '−' : '') + (close(r, Math.round(r)) ? String(Math.abs(Math.round(r))) : Math.abs(r).toFixed(2).replace(/0$/, '').replace(/\.$/, '')); }
  function cash(n) { var r = Math.round(n * 100) / 100; return '$' + (close(r, Math.round(r)) ? String(Math.round(r)) : r.toFixed(2)); }
  function shuffle(arr, R) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R.i(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mc(right, wrongs, R) {
    var items = [{ t: right, say: null }].concat(wrongs), sh = shuffle(items, R), traps = [];
    sh.forEach(function (it, i) { if (it.say) traps.push({ choice: i, say: it.say }); });
    return { choices: sh.map(function (it) { return it.t; }), ans: sh.indexOf(items[0]), trap: traps };
  }
  var ROLES = [
    { k: 'unknown', name: 'Unknown', tip: 'what you are asked to find' },
    { k: 'rate', name: 'Rate', tip: 'an amount for EACH one: it multiplies the unknown' },
    { k: 'start', name: 'Start', tip: 'an amount added once' },
    { k: 'total', name: 'Total or limit', tip: 'what it all adds up to, or must stay within' },
    { k: 'cap', name: 'Second limit', tip: 'another condition on the unknown' }];

  /* ---------------- styles (once) ---------------- */
  function css() {
    if (typeof document === 'undefined' || document.getElementById('sk-' + ID)) return;
    var s = document.createElement('style'); s.id = 'sk-' + ID;
    s.textContent = [
      '.ce-manip{margin:10px 0;max-width:640px}',
      '.ce-pad{background:var(--paper,#FBF8EE);color:var(--paperink,#1B1A22);border-radius:12px;padding:12px}',
      '.ce-pal{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:10px}',
      '.ce-pal span.ce-pl{font:700 13px var(--ui,sans-serif);margin-right:2px}',
      '.ce-hl{font:700 14px var(--ui,sans-serif);padding:6px 10px;border-radius:999px;border:2px solid #9C927A;background:#fff;color:#1B1A22;cursor:pointer}',
      '.ce-hl[aria-pressed=true]{outline:3px solid #1B1A22;outline-offset:1px}',
      '.ce-hl:focus-visible,.ce-ph:focus-visible,.ce-sy:focus-visible{outline:3px solid #B7791F;outline-offset:2px}',
      '.ce-story{font:17px/2.05 var(--ui,sans-serif);min-height:6.3em}',
      '.ce-ph{font:inherit;line-height:1.5;padding:1px 6px;border-radius:7px;border:2px dashed #9C927A;background:#fff;color:#1B1A22;cursor:pointer;margin:0 1px}',
      '.ce-ph[disabled]{cursor:default}',
      '.r-unknown{background:#EDE4FF!important;border:2px solid #6B47C7!important}',
      '.r-rate{background:#DCE8FF!important;border:2px solid #1D4ED8!important}',
      '.r-start{background:#FFE8C2!important;border:2px solid #B45309!important}',
      '.r-total{background:#D9F2E3!important;border:2px solid #15803D!important}',
      '.r-cap{background:#FDE2E1!important;border:2px solid #B42318!important}',
      '.ce-syms{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px}',
      '.ce-syms span{font:700 13px var(--ui,sans-serif)}',
      '.ce-sy{font:700 20px "STIX Two Text",serif;min-width:44px;padding:2px 10px;border-radius:10px;border:2px solid #9C927A;background:#fff;color:#1B1A22;cursor:pointer}',
      '.ce-sy[aria-pressed=true]{background:#FFF4D6;border-color:#1B1A22}',
      '.ce-build{margin-top:10px;padding:8px 10px;border-radius:10px;background:#fff;border:1.5px solid #DCD5C6;min-height:3.4em;display:flex;flex-direction:column;justify-content:center;gap:4px}',
      '.ce-line{font:21px "STIX Two Text",serif;display:flex;flex-wrap:wrap;align-items:center;gap:6px}',
      '.ce-slot{display:inline-block;min-width:2.2em;text-align:center;padding:0 6px;border-radius:7px;border:2px solid transparent}',
      '.ce-slot.empty{border:2px dashed #9C927A;color:#5A5468;font:600 12px var(--ui,sans-serif);padding:4px 6px}',
      '.ce-read{font-size:15px;margin-top:6px;min-height:2.9em;color:var(--ink,#1B1A22);line-height:1.6}',
      '.ce-tip{font-size:13px;color:var(--muted,#5A5468);margin-top:2px}'
    ].join('\n');
    document.head.appendChild(s);
  }
  css();

  /* ---------------- the manipulative: tag the story, watch the equation build ----------------
     cfg: { parts: ['text', { t: 'phrase', role: 'start'|'rate'|'unknown'|'total'|'cap'|null, show: '45' }, ...],
            x (the variable letter), ineq (show the symbol buttons), sym (the right symbol, for checking), capSym,
            tags (preset: { index: role }), symNow (preset symbol), still, noRead } */
  var SYMS = ['=', '<', '≤', '>', '≥'];
  function manip(cfg) {
    cfg = cfg || {}; css();
    var node = document.createElement('div'); node.className = 'ce-manip';
    if (cfg.still && cfg.hideStill) { node.style.display = 'none'; return { node: node, get: function () { return {}; }, set: function () { }, lock: function () { } }; }
    var parts = cfg.parts || [], xv = cfg.x || 'x', live = !cfg.still, locked = false;
    var tags = {}, sym = cfg.symNow || null, pen = 'unknown';
    if (cfg.tags) Object.keys(cfg.tags).forEach(function (k) { tags[k] = cfg.tags[k]; });
    var hasCap = parts.some(function (p) { return p && p.role === 'cap'; });
    var pad = document.createElement('div'); pad.className = 'ce-pad'; node.appendChild(pad);
    var pal = document.createElement('div'); pal.className = 'ce-pal'; pal.setAttribute('role', 'group'); pal.setAttribute('aria-label', 'Highlighters');
    pal.innerHTML = '<span class="ce-pl">Highlighter:</span>';
    var penBtns = ROLES.filter(function (r) { return r.k !== 'cap' || hasCap; }).map(function (r) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ce-hl r-' + r.k; b.textContent = r.name; b.title = r.tip;
      b.setAttribute('aria-pressed', r.k === pen ? 'true' : 'false');
      b.onclick = function () { if (locked) return; pen = r.k; penBtns.forEach(function (o) { o.b.setAttribute('aria-pressed', o.k === pen ? 'true' : 'false'); }); draw(); };
      pal.appendChild(b); return { k: r.k, b: b };
    });
    if (live) pad.appendChild(pal);
    var story = document.createElement('div'); story.className = 'ce-story'; pad.appendChild(story);
    var phBtns = [];
    parts.forEach(function (p, i) {
      if (typeof p === 'string') { var sp = document.createElement('span'); sp.innerHTML = p; story.appendChild(sp); return; }
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ce-ph'; b.innerHTML = p.t;
      if (!live) b.disabled = true;
      b.onclick = function () { if (locked) return; if (tags[i] === pen) delete tags[i]; else { Object.keys(tags).forEach(function (k) { if (tags[k] === pen && pen !== 'none') delete tags[k]; }); tags[i] = pen; } draw(); };
      story.appendChild(b); phBtns[i] = b;
    });
    var syms = document.createElement('div'); syms.className = 'ce-syms';
    var symBtns = [];
    if (cfg.ineq) {
      syms.innerHTML = '<span>Symbol:</span>';
      SYMS.forEach(function (sg) { var b = document.createElement('button'); b.type = 'button'; b.className = 'ce-sy'; b.textContent = sg; b.setAttribute('aria-label', { '=': 'equals', '<': 'less than', '≤': 'less than or equal to', '>': 'greater than', '≥': 'greater than or equal to' }[sg]); b.onclick = function () { if (locked) return; sym = sg; draw(); }; syms.appendChild(b); symBtns.push({ s: sg, b: b }); });
      if (live) pad.appendChild(syms);
    }
    var build = document.createElement('div'); build.className = 'ce-build'; build.setAttribute('aria-hidden', 'true'); if (live) pad.appendChild(build);
    var read = document.createElement('div'); read.className = 'ce-read'; read.setAttribute('aria-live', 'polite');
    function tagged(role) { for (var k in tags) if (tags[k] === role) return parts[k]; return null; }
    function slot(role, label) { var p = tagged(role); return p ? '<span class="ce-slot r-' + role + '">' + (role === 'unknown' ? v(xv) : p.show) + '</span>' : '<span class="ce-slot empty">' + label + '</span>'; }
    function eqText() {
      var st = tagged('start'), ra = tagged('rate'), to = tagged('total'), un = tagged('unknown'), sg = cfg.ineq ? (sym || '?') : '=';
      return (st ? st.show : '?') + ' + ' + (ra ? ra.show : '?') + (un ? xv : '?') + ' ' + sg + ' ' + (to ? to.show : '?');
    }
    function state() {
      var ok = true;
      parts.forEach(function (p, i) { if (typeof p === 'string') return; if ((p.role || null) !== (tags[i] || null)) ok = false; });
      return { ok: ok, sym: sym, eq: eqText(), tags: JSON.parse(JSON.stringify(tags)) };
    }
    function draw() {
      phBtns.forEach(function (b, i) { if (!b) return; b.className = 'ce-ph' + (tags[i] ? ' r-' + tags[i] : ''); b.setAttribute('aria-label', parts[i].t.replace(/<[^>]+>/g, '') + (tags[i] ? ': tagged ' + ROLES.filter(function (r) { return r.k === tags[i]; })[0].name : ': not tagged')); });
      symBtns.forEach(function (o) { o.b.setAttribute('aria-pressed', o.s === sym ? 'true' : 'false'); });
      var sg = cfg.ineq ? (sym ? '<b>' + sym + '</b>' : '<span class="ce-slot empty">symbol</span>') : '=';
      var h = '<div class="ce-line">' + slot('start', 'start') + ' + ' + slot('rate', 'rate') + slot('unknown', 'unknown') + ' ' + sg + ' ' + slot('total', 'total') + '</div>';
      if (hasCap) h += '<div class="ce-line">' + slot('unknown', 'unknown') + ' ' + (cfg.capSym || '≤') + ' ' + slot('cap', 'limit 2') + '</div>';
      build.innerHTML = h;
      if (cfg.noRead || !live) { read.innerHTML = ''; return; }
      var s = state(), un = tagged('unknown');
      var bits = ['start', 'rate', 'unknown', 'total'].concat(hasCap ? ['cap'] : []).map(function (r) { var p = tagged(r); return ROLES.filter(function (o) { return o.k === r; })[0].name + ': ' + (p ? '<b>' + (r === 'unknown' ? p.t.replace(/<[^>]+>/g, '') + ' (' + v(xv) + ')' : p.show) + '</b>' : '–'); });
      if (cfg.ineq) bits.push('Symbol: ' + (sym ? '<b>' + sym.replace('<', '&lt;').replace('>', '&gt;') + '</b>' : '–'));
      read.innerHTML = bits.join(' · ') + (s.ok && (!cfg.ineq || sym) ? '<br>Every part is tagged: <b>' + eqText().replace('<', '&lt;').replace('>', '&gt;').replace(/(^|[^a-z])([a-z])(?=\s|$)/g, function (_, a2, c) { return a2 + v(c); }) + '</b>' : '');
    }
    if (live) { node.appendChild(read); var tip = document.createElement('div'); tip.className = 'ce-tip'; tip.textContent = 'Pick a highlighter, then tap a phrase in the story (tap again to clear it). Keyboard: Tab to a button, then Enter.'; node.appendChild(tip); }
    function set(o) { if (locked) return; if (o.auto) { tags = {}; parts.forEach(function (p, i) { if (typeof p !== 'string' && p.role) tags[i] = p.role; }); if (cfg.ineq) sym = cfg.sym; } if (o.sym) sym = o.sym; if (o.tags) tags = o.tags; draw(); }
    draw();
    return { node: node, get: state, set: set, lock: function () { locked = true; phBtns.forEach(function (b) { if (b) b.disabled = true; }); penBtns.forEach(function (o) { o.b.disabled = true; }); symBtns.forEach(function (o) { o.b.disabled = true; }); draw(); } };
  }

  /* ---------------- the problems ----------------
     level 1 (Emerging): an equation start + rate × x = total, then solve it.
     level 2 (Developed): an inequality from words like "under", "no more than", "at least", "more than", then the
       greatest or least whole number that works.
     level 3 (Deep, stretch): two conditions (a budget and a size limit), and whether a value is a viable solution. */
  function ph(t, role, show) { return { t: t, role: role || null, show: show }; }
  function plain(parts) { return parts.map(function (p) { return typeof p === 'string' ? p : p.t; }).join(''); }
  function lhs(F, r, x, f) { f = f || dec; return f(F) + ' + ' + f(r) + v(x); }
  function mon(n) { return cash(n).slice(1); }   // money in working: 0.10, 45, 41.20
  var SYMWORD = { '<': 'less than', '≤': 'less than or equal to', '>': 'greater than', '≥': 'greater than or equal to' };
  function symStep(sym, word, R) {
    var traps = [], all = ['<', '≤', '>', '≥'], ai = all.indexOf(sym);
    all.forEach(function (s, i) {
      if (i === ai) return;
      var sameDir = (s === '<' || s === '≤') === (sym === '<' || sym === '≤');
      traps.push({ choice: i, say: sameDir ? (s === '<' || s === '>' ? '"' + word + '" includes the boundary itself, so the symbol needs the line under it.' : '"' + word + '" does not include the boundary itself, so no line under the symbol.') : 'Wrong direction: "' + word + '" means the amount must be ' + (sym === '<' || sym === '≤' ? 'smaller' : 'bigger') + '.' });
    });
    return { choices: all, ans: ai, trap: traps };
  }
  function gen(level, R) {
    if (level === 1) {
      var C1 = [
        function (S, r, n) { return { x: 'v', what: 'visits', parts: ['A climbing gym charges ', ph('$' + S + ' to join', 'start', S), ' plus ', ph('$' + r + ' per visit', 'rate', r), '. Over ', ph(R.i(2, 5) + ' months', null), ', Maya has paid ', ph('$' + (S + r * n) + ' in all', 'total', S + r * n), '. ', ph('How many visits', 'unknown'), ' has she made?'] }; },
        function (S, r, n) { return { x: 'w', what: 'weeks', parts: ['Leo has ', ph('$' + S + ' saved', 'start', S), '. He adds ', ph('$' + r + ' each week', 'rate', r), '. ', ph('After how many weeks', 'unknown'), ' will he have ', ph('$' + (S + r * n), 'total', S + r * n), '?'] }; },
        function (S, r, n) { return { x: 'h', what: 'hours', parts: ['A repair shop charges ', ph('$' + S + ' for the visit', 'start', S), ' plus ', ph('$' + r + ' per hour', 'rate', r), '. The bill came to ', ph('$' + (S + r * n), 'total', S + r * n), '. ', ph('How many hours', 'unknown'), ' did the repair take?'] }; },
        function (S, r, n) { return { x: 'w', what: 'weeks', parts: ['A sunflower is ', ph(S + ' cm tall', 'start', S), ' and grows ', ph(r + ' cm per week', 'rate', r), '. ', ph('In how many weeks', 'unknown'), ' will it be ', ph((S + r * n) + ' cm tall', 'total', S + r * n), '?'] }; }];
      var S = R.pick([10, 12, 15, 20, 25, 30, 40]), r = R.pick([3, 4, 5, 6, 8, 12, 15]), n = R.i(3, 12); if (r === S) r += 1;
      var T = S + r * n, st = R.pick(C1)(S, r, n), x = st.x;
      var dr = mc('$' + r + ': it comes once for each ' + st.what.replace(/s$/, ''), [{ t: S + ': the amount at the start', say: S + ' happens once, at the start. The rate is the amount for EACH one.' }, { t: T + ': the total', say: T + ' is what everything adds up to.' }], R);
      if (st.parts[1].t.indexOf('$') < 0) dr = mc(r + ': it comes once for each ' + st.what.replace(/s$/, ''), [{ t: S + ': the amount at the start', say: S + ' happens once, at the start. The rate is the amount for EACH one.' }, { t: T + ': the total', say: T + ' is what everything adds up to.' }], R);
      var de = mc(lhs(S, r, x) + ' = ' + T, [
        { t: lhs(r, S, x) + ' = ' + T, say: 'Rate and start are swapped. The rate (' + r + ' each) multiplies ' + v(x) + '; the start is added once.' },
        { t: dec(r) + v(x) + ' − ' + S + ' = ' + T, say: 'The start is added to the total, not taken away.' }], R);
      var ds = mc('Subtract ' + S + ' from both sides', [
        { t: 'Divide only ' + T + ' by ' + r, say: 'Dividing has to apply to every term. Take away the ' + S + ' first.' },
        { t: 'Add ' + S + ' to both sides', say: 'Adding makes it worse: undo + ' + S + ' with − ' + S + '.' }], R);
      return {
        q: plain(st.parts) + ' Write an equation and solve it.',
        fig: { manip: { parts: st.parts, x: x, hideStill: true } },
        steps: [
          { kind: 'decide', key: 'ce-rate', type: 'mc', q: 'Which number is the <b>rate</b>, the one that multiplies the unknown?', choices: dr.choices, ans: dr.ans, trap: dr.trap,
            hint: 'Look for "per" or "each": the amount that repeats. Try the Rate highlighter.', why: 'The rate repeats for every one of the unknown, so it multiplies ' + v(x) + '.' },
          { kind: 'do', type: 'mc', final: 1, q: 'Let ' + v(x) + ' = the number of ' + st.what + '. Which equation matches the story?', ownq: 'Let ' + v(x) + ' = the number of ' + st.what + '. Which equation matches the story?', choices: de.choices, ans: de.ans, trap: de.trap,
            hint: 'start + rate × unknown = total.', why: eq(lhs(S, r, x) + ' = ' + T) },
          { kind: 'decide', key: 'ce-solve1', type: 'mc', q: 'How do you start solving ' + lhs(S, r, x) + ' = ' + T + '?', choices: ds.choices, ans: ds.ans, trap: ds.trap,
            hint: 'Undo the adding first, then the multiplying.', why: 'Undo + ' + S + ' first: subtract ' + S + ' from both sides.' },
          { kind: 'do', type: 'num', q: dec(r) + v(x) + ' = ' + T + ' − ' + S + ' = ?', ans: [T - S], hint: T + ' − ' + S + '.', why: eq(dec(r) + v(x) + ' = ' + (T - S)), trap: { v: [T + S], say: 'Subtract ' + S + ', don\'t add it.' } },
          { kind: 'do', type: 'num', final: 1, lab: st.what + ' =', raw: 1, ownq: 'How many ' + st.what + '?', q: dec(r) + v(x) + ' = ' + (T - S) + '. ' + v(x) + ' = ?', ans: [n], hint: 'Divide both sides by ' + r + '.',
            why: eq(v(x) + ' = ' + (T - S) + ' ÷ ' + r) + eq(v(x) + ' = ' + n) + 'Check: ' + S + ' + ' + r + '(' + n + ') = ' + T + ' ✓', trap: { v: [T / r, (T - S) - r].filter(function (w) { return !close(w, n); }), say: 'Take away ' + S + ' first, then divide by ' + r + '.' } }
        ],
        verify: function () { return S + r * n === T && (T - S) % r === 0; }
      };
    }
    if (level === 2) {
      var kind = R.pick(['under', 'nomore', 'atleast', 'morethan']), F, rr, k, B, xx, story, sym, word, what, want, ans, wantWord;
      var fm = kind === 'nomore' ? dec : mon;
      if (kind === 'under') {   // a phone plan: F + r t < B
        F = R.pick([25, 30, 35, 40, 45]); rr = R.pick([0.1, 0.05, 0.25, 0.2]); k = R.pick([40, 60, 80, 100, 120, 150]); if (R.f() < 0.4) k += 0.5; B = Math.round((F + rr * k) * 100) / 100;
        if (!close(B, Math.round(B))) { k = Math.round(k); B = F + rr * k; }
        sym = '<'; word = 'under'; xx = 't'; what = 'texts'; want = 'most';
        story = ['A phone plan costs ', ph(cash(F) + ' a month', 'start', fm(F)), ' plus ', ph(cash(rr) + ' per text', 'rate', fm(rr)), '. Ava wants her bill to stay ', ph('under ' + cash(B), 'total', fm(B)), '. ', ph('How many texts', 'unknown'), ' can she send?'];
      } else if (kind === 'nomore') {   // an elevator: W + r b ≤ L
        F = R.pick([70, 75, 80, 85, 90]); rr = R.pick([20, 25, 30, 40]); k = R.i(12, 30) + (R.f() < 0.5 ? 0.5 : 0); B = F + rr * k;
        if (!close(B, Math.round(B))) { k = Math.round(k); B = F + rr * k; }
        if (R.f() < 0.5) { B += R.pick([5, 10, 15]); k = (B - F) / rr; }
        sym = '≤'; word = 'no more than'; xx = 'b'; what = 'boxes'; want = 'most';
        story = ['An elevator can carry ', ph('no more than ' + B + ' kg', 'total', fm(B)), '. A worker ', ph('weighing ' + F + ' kg', 'start', fm(F)), ' loads ', ph('boxes of ' + rr + ' kg each', 'rate', fm(rr)), '. ', ph('How many boxes', 'unknown'), ' can he take up with him?'];
      } else if (kind === 'atleast') {   // savings: S + r w ≥ G
        F = R.pick([20, 35, 40, 55, 60]); rr = R.pick([8, 12, 15, 18, 25]); k = R.i(6, 14) + R.pick([0, 0.25, 0.5, 0.75]); B = F + rr * k; if (!close(B, Math.round(B))) { k = Math.round(k) + 0.5; B = F + rr * k; if (!close(B, Math.round(B))) { k = Math.round(k); B = F + rr * k; } }
        sym = '≥'; word = 'at least'; xx = 'w'; what = 'weeks'; want = 'least';
        story = ['Omar has ', ph(cash(F) + ' saved', 'start', fm(F)), '. He earns ', ph(cash(rr) + ' each week', 'rate', fm(rr)), ' mowing lawns. He needs ', ph('at least ' + cash(B), 'total', fm(B)), ' for a bike. ', ph('How many weeks', 'unknown'), ' must he work?'];
      } else {   // a car wash: S + r c > G
        F = R.pick([60, 85, 120, 150]); rr = R.pick([6, 8, 10, 12]); k = R.i(15, 40) + (R.f() < 0.5 ? 0.5 : 0); B = F + rr * k; if (!close(B, Math.round(B))) { k = Math.round(k); B = F + rr * k; }
        sym = '>'; word = 'more than'; xx = 'c'; what = 'cars'; want = 'least';
        story = ['The class has raised ', ph(cash(F), 'start', fm(F)), ' so far. They earn ', ph(cash(rr) + ' for each car', 'rate', fm(rr)), ' they wash. They want ', ph('more than ' + cash(B), 'total', fm(B)), ' in all. ', ph('How many cars', 'unknown'), ' must they wash?'];
      }
      k = Math.round((B - F) / rr * 1e6) / 1e6;
      story.forEach(function (pp) { if (typeof pp !== 'string' && pp.role && pp.role !== 'unknown') pp.show = fm(+pp.show); });
      ans = sym === '<' ? Math.ceil(k - 1e-9) - 1 : sym === '≤' ? Math.floor(k + 1e-9) : sym === '≥' ? Math.ceil(k - 1e-9) : Math.floor(k + 1e-9) + 1;
      wantWord = want === 'most' ? 'greatest' : 'least';
      var flip = { '<': '≥', '≤': '>', '>': '≤', '≥': '<' }[sym], other = { '<': '≤', '≤': '<', '>': '≥', '≥': '>' }[sym];
      var dsy = symStep(sym, word, R);
      var din = mc(lhs(F, rr, xx, fm) + ' ' + sym + ' ' + fm(B), [
        { t: lhs(rr, F, xx, fm) + ' ' + sym + ' ' + fm(B), say: 'Rate and start are swapped: the amount for EACH ' + what.replace(/s$/, '').replace(/xe$/, 'x') + ' multiplies ' + v(xx) + '.' },
        { t: lhs(F, rr, xx, fm) + ' ' + flip + ' ' + fm(B), say: 'Wrong direction: "' + word + '" means the total is ' + SYMWORD[sym] + ' ' + fm(B) + '.' }], R);
      var dso = mc('Subtract ' + fm(F) + ' from both sides', [
        { t: 'Divide only ' + fm(B) + ' by ' + fm(rr), say: 'Divide every term, and only after the ' + fm(F) + ' is gone.' },
        { t: 'Flip the symbol, then subtract ' + fm(F), say: 'Adding or subtracting never flips the symbol. Only multiplying or dividing by a negative does.' }], R);
      var kStr = close(k, Math.round(k)) ? String(Math.round(k)) : dec(k);
      var tot = function (val) { return kind === 'nomore' ? val + ' kg' : cash(val); };
      var reason = sym === '<' ? (close(k, Math.round(k)) ? kStr + ' ' + what + ' make exactly ' + tot(B) + ', which is not under.' : 'The ' + what + ' must be a whole number below ' + kStr + '.') :
        sym === '≤' ? 'A whole number of ' + what + ' that is at most ' + kStr + '.' : sym === '≥' ? (close(k, Math.round(k)) ? kStr + ' ' + what + ' reach exactly the target.' : kStr + ' is not a whole number of ' + what + ', so round UP: fewer would not be enough.') : (close(k, Math.round(k)) ? kStr + ' ' + what + ' make exactly the target, which is not more than it.' : 'The next whole number above ' + kStr + '.');
      var unitT = kind === 'nomore' ? ' kg' : '';
      return {
        q: plain(story) + ' Write an inequality, solve it, and give the ' + wantWord + ' whole number of ' + what + '.',
        fig: { manip: { parts: story, x: xx, ineq: true, sym: sym, hideStill: true } },
        steps: [
          { kind: 'decide', key: 'ce-sym', type: 'mc', q: 'Which symbol means "' + word + '"?', choices: dsy.choices, ans: dsy.ans, trap: dsy.trap, raw: 1,
            hint: 'Does "' + word + '" allow the amount to equal ' + fm(B) + unitT + ' exactly? Is the amount bigger or smaller?', why: '"' + word + '" means ' + SYMWORD[sym] + ': ' + sym + '.' },
          { kind: 'do', type: 'mc', final: 1, q: 'Let ' + v(xx) + ' = the number of ' + what + '. Which inequality matches the story?', ownq: 'Let ' + v(xx) + ' = the number of ' + what + '. Which inequality matches the story?', choices: din.choices, ans: din.ans, trap: din.trap,
            hint: 'start + rate × unknown, then the symbol, then the limit.', why: eq(lhs(F, rr, xx, fm) + ' ' + sym + ' ' + fm(B)) },
          { kind: 'decide', key: 'ce-solve-ineq', type: 'mc', q: 'How do you start solving it?', choices: dso.choices, ans: dso.ans, trap: dso.trap,
            hint: 'Solve it like an equation: undo the adding first.', why: 'Subtract ' + fm(F) + ' from both sides; the symbol stays the same.' },
          { kind: 'do', type: 'num', lab: v(xx) + ' ' + sym, q: fm(rr) + v(xx) + ' ' + sym + ' ' + fm(B - F) + '. Divide by ' + fm(rr) + ': ' + v(xx) + ' ' + sym + ' ?', ans: [k], hint: fm(B - F) + ' ÷ ' + fm(rr) + '.',
            why: eq(fm(rr) + v(xx) + ' ' + sym + ' ' + fm(B - F)) + eq(v(xx) + ' ' + sym + ' ' + kStr), trap: { v: [B / rr, (B + F) / rr].filter(function (w) { return !close(w, k); }), say: 'Subtract ' + fm(F) + ' first, then divide by ' + fm(rr) + '.' } },
          { kind: 'do', type: 'num', final: 1, lab: wantWord + ' number of ' + what + ' =', raw: 1, ownq: 'The ' + wantWord + ' whole number of ' + what + ':', q: v(xx) + ' ' + sym + ' ' + kStr + '. The ' + what + ' must be a whole number. The ' + wantWord + ' number that works is ?', ans: [ans],
            hint: 'Test whole numbers near ' + kStr + ': which ones make the inequality true?',
            why: reason + ' Check: ' + fm(F) + ' + ' + fm(rr) + '(' + ans + ') = ' + tot(Math.round((F + rr * ans) * 100) / 100) + ' ✓' + ', but ' + (want === 'most' ? ans + 1 : ans - 1) + ' gives ' + tot(Math.round((F + rr * (want === 'most' ? ans + 1 : ans - 1)) * 100) / 100) + ' ✗',
            trap: [{ v: [k].filter(function (w) { return !close(w, ans); }), say: close(k, Math.round(k)) ? 'Check the boundary: does ' + kStr + ' make it ' + word + ' ' + tot(B) + '?' : 'You can\'t have part of one: give a whole number.' }, { v: [want === 'most' ? ans + 1 : ans - 1].filter(function (w) { return !close(w, k); }), say: 'Test it: it doesn\'t make the inequality true.' }] }
        ],
        verify: function () {
          var ok = function (x) { var L = F + rr * x; return sym === '<' ? L < B - 1e-9 : sym === '≤' ? L <= B + 1e-9 : sym === '≥' ? L >= B - 1e-9 : L > B + 1e-9; };
          var nxt = want === 'most' ? ans + 1 : ans - 1;
          return ok(ans) && !ok(nxt) && ans >= 1 && Number.isInteger(ans) && other !== sym;
        }
      };
    }
    // level 3: two conditions (a budget and a size limit); is a value viable?
    var ctx = R.pick([
      { what: 'guests', one: 'guest', x: 'g', thing: 'party room', lead: 'Renting a party room costs ', cap: 'The room holds ', capw: 'guests' },
      { what: 'students', one: 'student', x: 's', thing: 'bus', lead: 'A field trip bus costs ', cap: 'The bus has ', capw: 'seats' }]);
    var F3 = R.pick([60, 75, 90, 120]), r3 = R.pick([6, 8, 10, 12, 14]), kk = R.i(14, 34) + (R.f() < 0.45 ? 0.5 : 0), B3 = F3 + r3 * kk;
    if (!close(B3, Math.round(B3))) { kk = Math.round(kk); B3 = F3 + r3 * kk; }
    if (R.f() < 0.5 && close(kk, Math.round(kk))) { B3 += r3 / 2; }
    kk = (B3 - F3) / r3; var fl = Math.floor(kk + 1e-9), budgetBinds = R.f() < 0.5, N = budgetBinds ? fl + R.i(2, 6) : fl - R.i(2, 6);
    var best = Math.min(fl, N);
    var parts3 = [ctx.lead, ph(cash(F3), 'start', dec(F3)), ' plus ', ph(cash(r3) + ' per ' + ctx.one, 'rate', dec(r3)), '. The budget is ', ph('at most ' + cash(B3), 'total', dec(B3)), '. ' + ctx.cap, ph(N + ' ' + ctx.capw, 'cap', N), '. ', ph('How many ' + ctx.what, 'unknown'), ' can go?'];
    // the value to judge: viable, over budget, over the size limit, or not a whole number
    var cases = ['yes', 'part'];
    if (fl > N + 1) cases.push('room'); if (N > fl + 1) cases.push('budget');
    var cs = R.pick(cases), Q;
    if (cs === 'yes') Q = best - R.i(1, 3);
    else if (cs === 'part') Q = best - R.i(1, 3) + 0.5;
    else if (cs === 'room') Q = R.i(N + 1, fl);
    else Q = R.i(fl + 1, N);
    var VIA = ['Yes: it meets both conditions', 'No: it goes over the budget', 'No: there isn\'t room for that many', 'No: there can\'t be part of a ' + ctx.one];
    var vi = { yes: 0, budget: 1, room: 2, part: 3 }[cs], vTraps = [];
    [0, 1, 2, 3].forEach(function (c) { if (c !== vi) vTraps.push({ choice: c, say: 'Test ' + dec(Q) + ' in both: ' + dec(F3) + ' + ' + r3 + '(' + dec(Q) + ') = ' + cash(F3 + r3 * Q) + ' against ' + cash(B3) + ', and ' + dec(Q) + ' against ' + N + '. Is it a whole number?' }); });
    var din3 = mc(lhs(F3, r3, ctx.x) + ' ≤ ' + B3, [
      { t: lhs(F3, r3, ctx.x) + ' ≥ ' + B3, say: '"At most" means the cost must be less than or equal to the budget: ≤.' },
      { t: lhs(r3, F3, ctx.x) + ' ≤ ' + B3, say: 'Rate and start are swapped: ' + cash(r3) + ' is per ' + ctx.one + '.' }], R);
    var d2 = mc('Two: the budget AND the ' + ctx.thing + '\'s size', [
      { t: 'One: only the budget', say: 'The ' + ctx.thing + ' can only hold ' + N + '. That is a condition too.' },
      { t: 'One: only the ' + ctx.thing + '\'s size', say: 'The cost has to stay within ' + cash(B3) + ' as well.' }], R);
    var kS = close(kk, Math.round(kk)) ? String(Math.round(kk)) : dec(kk);
    return {
      q: plain(parts3) + ' Find the greatest number of ' + ctx.what + ' that works, and decide whether ' + dec(Q) + ' ' + ctx.what + ' is a viable solution.',
      fig: { manip: { parts: parts3, x: ctx.x, ineq: true, sym: '≤', capSym: '≤', hideStill: true } },
      steps: [
        { kind: 'decide', key: 'ce-two', type: 'mc', q: 'How many conditions must the number of ' + ctx.what + ' meet?', choices: d2.choices, ans: d2.ans, trap: d2.trap,
          hint: 'Look for every "at most" or limit in the story.', why: 'Two conditions: ' + lhs(F3, r3, ctx.x) + ' ≤ ' + B3 + ' and ' + v(ctx.x) + ' ≤ ' + N + '.' },
        { kind: 'do', type: 'mc', q: 'Which inequality is the budget condition?', choices: din3.choices, ans: din3.ans, trap: din3.trap, hint: 'start + rate × ' + v(ctx.x) + ', at most the budget.', why: eq(lhs(F3, r3, ctx.x) + ' ≤ ' + B3) },
        { kind: 'do', type: 'num', lab: v(ctx.x) + ' ≤', q: 'Solve the budget condition: ' + v(ctx.x) + ' ≤ ?', ans: [kk], hint: 'Subtract ' + F3 + ', then divide by ' + r3 + '.',
          why: eq(r3 + v(ctx.x) + ' ≤ ' + (B3 - F3)) + eq(v(ctx.x) + ' ≤ ' + kS), trap: { v: [B3 / r3, (B3 + F3) / r3].filter(function (w) { return !close(w, kk); }), say: 'Subtract the ' + F3 + ' first, then divide.' } },
        { kind: 'do', type: 'num', final: 1, lab: 'greatest number of ' + ctx.what + ' =', raw: 1, ownq: 'The greatest number of ' + ctx.what + ':', q: 'Budget: ' + v(ctx.x) + ' ≤ ' + kS + '. Size: ' + v(ctx.x) + ' ≤ ' + N + '. Both must be true. The greatest whole number is ?', ans: [best],
          hint: 'It has to pass BOTH tests, and be a whole number.', why: (budgetBinds ? 'The budget is the tighter limit: ' + best + ' (a whole number at most ' + kS + '), and ' + best + ' ≤ ' + N + ' ✓.' : 'The ' + ctx.thing + ' is the tighter limit: ' + N + ', and ' + dec(F3) + ' + ' + r3 + '(' + N + ') = ' + cash(F3 + r3 * N) + ' ≤ ' + cash(B3) + ' ✓.'),
          trap: [{ v: [fl].filter(function (w) { return w !== best; }), say: 'That fits the budget, but the ' + ctx.thing + ' only holds ' + N + '.' }, { v: [N].filter(function (w) { return w !== best; }), say: 'That fits the ' + ctx.thing + ', but goes over the budget.' }, { v: [kk].filter(function (w) { return !close(w, best); }), say: 'It has to be a whole number of ' + ctx.what + '.' }] },
        { kind: 'do', type: 'mc', final: 1, q: 'Is ' + dec(Q) + ' ' + ctx.what + ' a viable solution?', choices: VIA, ans: vi, trap: vTraps, raw: 1,
          hint: 'Viable means it makes sense in the story: it passes both conditions and is a whole number.',
          why: ['Yes: ' + dec(Q) + ' is a whole number, ' + dec(F3) + ' + ' + r3 + '(' + dec(Q) + ') = ' + cash(F3 + r3 * Q) + ' ≤ ' + cash(B3) + ', and ' + dec(Q) + ' ≤ ' + N + '.', 'No: ' + dec(F3) + ' + ' + r3 + '(' + dec(Q) + ') = ' + cash(F3 + r3 * Q) + ', which is over ' + cash(B3) + '.', 'No: ' + dec(Q) + ' is more than the ' + N + ' ' + ctx.capw + '.', 'No: ' + dec(Q) + ' fits both inequalities, but you can\'t have half a ' + ctx.one + '.'][vi] }
      ],
      verify: function () {
        var inB = function (x) { return F3 + r3 * x <= B3 + 1e-9; }, inN = function (x) { return x <= N; }, whole = function (x) { return Number.isInteger(x); };
        var kindQ = !whole(Q) ? 'part' : !inB(Q) ? 'budget' : !inN(Q) ? 'room' : 'yes';
        if (!whole(Q) && !(inB(Q) && inN(Q))) return false;
        return inB(best) && inN(best) && !(inB(best + 1) && inN(best + 1)) && kindQ === cs && Q > 0 && N > 2 && !(cs !== 'part' && !inB(Q) && !inN(Q));
      }
    };
  }

  function wrapWhys(g) { return function (level, R) { var p = g(level, R); p.steps.forEach(function (s) { if (s.why) s.why = '<div>' + s.why + '</div>'; }); return p; }; }
  var T = v('t'), Cv = v('c');
  var GYM = ['A climbing gym charges ', ph('$20 to join', 'start', '20'), ' plus ', ph('$15 per class', 'rate', '15'), '. Over ', ph('3 months', null), ', Lena has paid ', ph('$110', 'total', '110'), '. ', ph('How many classes', 'unknown'), ' has she taken?'];
  var PLAN = ['A phone plan costs ', ph('$45 a month', 'start', '45'), ' plus ', ph('$0.10 per text', 'rate', '0.10'), '. Ava wants to keep her bill ', ph('under $60', 'total', '60'), '. ', ph('How many texts', 'unknown'), ' can she send?'];
  SK[ID] = {
    id: ID, area: 'OA', name: 'Create equations and inequalities', full: 'Create equations and inequalities from contexts',
    manip: manip, gen: wrapWhys(gen),
    hook: {
      q: 'A phone plan costs $45 a month plus $0.10 per text. Ava wants her bill to stay <b>under $60</b>. Which number of texts can she send?',
      choices: ['140 texts', '150 texts', '160 texts'], ans: 0,
      after: '140 texts cost 45 + 14 = $59: under $60. 150 cost exactly $60, which is not under, and 160 cost $61. The inequality 45 + 0.10' + T + ' &lt; 60 finds every answer at once. Today: turning a story into an equation or inequality.'
    },
    notes: [
      { text: 'Every story like this has an <b>unknown</b>, a <b>rate</b> (an amount for each one), a <b>start</b> (added once) and a <b>total</b>. Tag all four: pick a highlighter, then tap the phrase.',
        manip: { parts: GYM, x: 'c' },
        blank: { type: 'manip', check: function (s) { return s.ok; }, ans: 'all four tagged', fill: function (mp) { mp.set({ auto: true }); }, no: 'Unknown: how many classes. Rate: $15 per class. Start: $20 to join. Total: $110. The 3 months is extra information.' },
        keep: 'Tag the story: <b>unknown</b>, <b>rate</b> (per / each), <b>start</b> (once), <b>total</b>. Some numbers are extra.' },
      { text: 'The tags build start + rate × unknown = total. Let ' + Cv + ' = the number of classes.',
        manip: { parts: GYM, x: 'c', tags: { 1: 'start', 3: 'rate', 7: 'total', 9: 'unknown' } },
        blank: { type: 'type', text: '{{0}} + {{1}}' + Cv + ' = 110', ans: [20, 15], no: 'The start, $20, is added once. The rate, $15, multiplies c.' },
        keep: '<div class="eqbox">{{0}} + {{1}}' + Cv + ' = 110</div>' },
      { text: 'Now solve it: undo the adding, then the multiplying.',
        blank: { type: 'type', text: '15' + Cv + ' = {{0}}, so ' + Cv + ' = {{1}}', ans: [90, 6], no: '110 − 20 = 90, and 90 ÷ 15 = 6.' },
        keep: '15' + Cv + ' = {{0}}, ' + Cv + ' = {{1}} classes. Check: 20 + 15(6) = 110 ✓' },
      { text: 'Some stories set a limit instead of a total. Then you need an <b>inequality</b>. What does "no more than $60" mean?',
        blank: { type: 'choose', choices: ['cost ≤ 60', 'cost &lt; 60', 'cost ≥ 60'], ans: 0, no: '"No more than" allows $60 itself, but nothing above it: ≤.' },
        keep: '"no more than", "at most" → ≤ &nbsp;·&nbsp; "under", "less than" → &lt;' },
      { text: 'And "at least 50 points"?',
        blank: { type: 'choose', choices: ['points ≥ 50', 'points > 50', 'points ≤ 50'], ans: 0, no: '"At least" allows 50 itself and anything above it: ≥.' },
        keep: '"at least", "no less than" → ≥ &nbsp;·&nbsp; "more than", "over" → &gt;' },
      { text: 'Tag this story, then pick the symbol for "under".',
        manip: { parts: PLAN, x: 't', ineq: true, sym: '<' },
        blank: { type: 'manip', check: function (s) { return s.ok && s.sym === '<'; }, ans: '45 + 0.10t < 60', fill: function (mp) { mp.set({ auto: true }); }, no: 'Start $45, rate $0.10 per text, limit under $60, unknown how many texts, and the symbol &lt;.' },
        keep: 'Phone plan: <span class="eqbox">45 + 0.10' + T + ' &lt; 60</span>' },
      { text: 'Solve it like an equation.',
        blank: { type: 'type', text: '0.10' + T + ' &lt; {{0}}, so ' + T + ' &lt; {{1}}', ans: [15, 150], no: '60 − 45 = 15, and 15 ÷ 0.10 = 150.' },
        keep: '0.10' + T + ' &lt; {{0}}, so ' + T + ' &lt; {{1}}.' },
      { text: 'Jo says the most texts Ava can send is 150. Is she right?',
        blank: { type: 'choose', choices: ['Yes: t &lt; 150', 'No: 150 texts cost exactly $60, which is not under $60. The most is 149'], fmt: true, ans: 1, no: '45 + 0.10(150) = 60. "Under $60" leaves out $60 itself, so 149.' },
        keep: 'Trap: check the boundary and whole numbers. ' + T + ' &lt; 150 → the most is <b>149</b> texts.' },
      { text: 'Ali writes 0.10 + 45' + T + ' &lt; 60 for the same plan. What went wrong?',
        blank: { type: 'choose', choices: ['Nothing', 'He swapped the rate and the start: the $0.10 per text multiplies t', 'He used the wrong symbol'], fmt: true, ans: 1, no: 'The amount PER text multiplies t. The $45 is added once.' },
        keep: 'Trap: the rate multiplies the unknown; the start is added once.' }
    ],
    example: {
      q: 'Omar has $35 saved and earns $12 each week. He needs <b>at least $150</b> for a bike. Write an inequality and find the fewest whole weeks he must work.',
      steps: [
        { type: 'mc', q: 'Which symbol means "at least"?', choices: ['≥', '>', '≤'], ans: 0, raw: 1 },
        { type: 'mc', q: 'Let ' + v('w') + ' = weeks. Which inequality matches?', choices: ['35 + 12' + v('w') + ' ≥ 150', '12 + 35' + v('w') + ' ≥ 150', '35 + 12' + v('w') + ' ≤ 150'], ans: 0 },
        { type: 'num', q: '12' + v('w') + ' ≥ 150 − 35 = ?', ans: [115] },
        { type: 'num', q: v('w') + ' ≥ 115 ÷ 12 ≈ 9.58. Fewest whole weeks = ?', ans: [10] },
        { type: 'mc', q: 'Why not 9 weeks?', choices: ['35 + 12(9) = 143, which is less than 150', '9 is less than 9.58, so it is fine', '9 weeks is too many'], ans: 0 }
      ],
      whys: ['"At least $150" allows $150 or more: ≥.',
        EQ('35 + 12' + v('w') + ' ≥ 150') + 'Start $35 once, plus $12 for each week.',
        EQ('12' + v('w') + ' ≥ 115'),
        EQ(v('w') + ' ≥ 9.58…') + 'Weeks are whole, and 9 is not enough, so round UP to 10.',
        '35 + 12(10) = 155 ≥ 150 ✓, but 35 + 12(9) = 143 ✗.']
    },
    summaryTitle: 'Equations and inequalities from stories'
  };
})();
