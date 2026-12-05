/* Shared kit for the pv-skip Practice to 100 skills (g23/practice/pv-skip/*.js): counting in jumps of 5, 10 and 100
   within 1,000, forward and back, from any number (2.NBT.2). Exposed as window.G23PvSkip.
   It holds every question family so each skill file and the mixed review make the same questions:
     cross    counting on by tens across a hundred (370, 380, 390, ?)
     any      counting by tens from any number (47, 57, 67, ?)
     fives    counting by fives (185, 190, 195, ?)
     hundreds counting by hundreds (136, 236, 336, ?)
     back     counting back by tens and fives (520, 510, 500, ?)
     fill     a missing number in a pattern, or the rule of the pattern
     jumps    the same count two ways: n jumps of 10 from a, and one addition a + 10n
     line     reading a number line marked every 5, 10 or 100
     story    stories with equal jumps on or back
   Levels come from the score: 1 (0-39) the model is shown (a jump strip with the jumps labelled and the changing digit
   coloured, base-ten blocks, or jumps on the line); 2 (40-69) the model sits behind a "Show the jumps" button; 3 (70-89)
   symbols only, harder numbers; 4 (90-100, gold) harder forms: a gap anywhere in the pattern, the rule, contexts,
   counting back. After a miss explain.fig brings the model back with the answer.
   Tags are the pv-skip lesson's (cross-reset, cross-join, round-only, jump-size, direction, count-error) plus two
   practice slips: count-jumps (one jump too many or too few) and slip (one off, or the last number again).
   fam[x].make(lv, R) -> question; fam[x].board(q, R) -> worked example on other numbers; fam[x].audit(q) -> '' or a fault.
   Our own wording: no IXL text. */
(function () {
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(list, R) { return list[Math.floor(R() * list.length)]; }
  function shuffle(list, R) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function lev(score) { return score < 40 ? 1 : score < 70 ? 2 : score < 90 ? 3 : 4; }
  function fresh(gen, R, recent) { for (var g = 0; g < 80; g++) { var q = gen(R); if (q && recent.indexOf(q.key) < 0) return q; } return gen(R); }
  function sgn(step) { return step < 0 ? '−' : '+'; }
  function jname(step) { return { 5: 'fives', 10: 'tens', 100: 'hundreds' }[Math.abs(step)]; }
  function jone(step) { return { 5: 'five', 10: 'ten', 100: 'hundred' }[Math.abs(step)]; }
  function list(seq) { return seq.map(function (v) { return v == null ? '?' : String(v); }).join(', '); }
  function places(nums) { return nums.some(function (v) { return v != null && v >= 100; }) ? ['h', 't', 'o'] : ['t', 'o']; }
  function crosses(prev, step) { return Math.floor(prev / 100) !== Math.floor((prev + step) / 100); }
  function resetOf(prev, step) { return Math.floor(prev / 100) * 100 + (((prev % 100) + step) % 100 + 100) % 100; } // 390 + 10 -> 300; 500 − 10 -> 590
  function joinOf(prev, step) { return String(Math.floor(prev / 100)) + String((prev % 100) + step); }              // 390 + 10 -> "3100"
  function eqOf(seq) { return seq.map(function (v, i) { return (v == null ? '?' : String(v)) + (i < seq.length - 1 ? ',' : ''); }); }

  /* ---------- pictures (HTML, built when shown so they fit the screen) ---------- */
  function narrow() { return typeof window !== 'undefined' && window.innerWidth < 520; }
  function hlDigits(v, step) { // colour the digit that changes with each jump
    var s = String(v), pl = Math.abs(step) === 100 ? 2 : Math.abs(step) === 10 ? 1 : 0, i = s.length - 1 - pl;
    if (i < 0) return s;
    return s.slice(0, i) + '<span style="color:' + (step < 0 ? '#B3261E' : '#1F7A45') + ';text-decoration:underline;text-underline-offset:4px">' + s[i] + '</span>' + s.slice(i + 1);
  }
  // a jump strip: boxes with hops between; o: { jumps (labels), hl (colour the changing digit), fill (index shown as the answer) }
  function stripHtml(seq, step, o) {
    o = o || {}; var n = seq.length, ph = narrow(), W = ph ? Math.min(window.innerWidth - 56, 360) : 600;
    var wide = Math.abs(step) === 100, gap = ph ? (wide ? 34 : 26) : (wide ? 46 : 36), bw = Math.max(50, Math.min(86, Math.floor((W - (n - 1) * gap) / n) - 4)), fs = bw < 62 ? 21 : bw < 74 ? 25 : 30;
    var col = step < 0 ? '#B3261E' : '#1F7A45';
    var box = 'display:inline-flex;align-items:center;justify-content:center;width:' + bw + 'px;height:' + (ph ? 50 : 60) + 'px;border:3px solid var(--nav);border-radius:12px;background:#fff;font-weight:900;font-size:' + fs + 'px;line-height:1;box-sizing:border-box';
    var out = '<div role="img" aria-label="Counting ' + (step < 0 ? 'back' : 'on') + ' by ' + jname(step) + ': ' + list(seq) + '" style="display:flex;align-items:flex-end;justify-content:center;flex-wrap:nowrap;padding:8px 4px;background:var(--paper);border:2px solid var(--line);border-radius:16px">';
    seq.forEach(function (v, i) {
      if (i) out += '<span style="display:inline-flex;flex-direction:column;align-items:center;width:' + gap + 'px;color:' + col + ';font-weight:900"><small style="font-size:' + (ph ? 13 : 16) + 'px;visibility:' + (o.jumps ? 'visible' : 'hidden') + '">' + sgn(step) + Math.abs(step) + '</small><span style="font-size:' + (ph ? 20 : 24) + 'px;line-height:1">' + (step < 0 ? '↶' : '↷') + '</span></span>';
      if (v == null) out += '<span style="' + box + ';border-style:dashed;color:var(--accent-d);background:#FFF3D6">?</span>';
      else if (i === o.fill) out += '<span style="' + box + ';border-color:#1F7A45;background:#E6F4EA;color:#1F7A45">' + v + '</span>';
      else out += '<span style="' + box + '">' + (o.hl ? hlDigits(v, step) : v) + '</span>';
    });
    return out + '</div>';
  }
  // a number line from lo with 10 equal gaps of step; labels at the ends (and the middle); a box at tick k; o.arcs: hops from lo to k, with the passed ticks labelled
  function lineHtml(lo, step, k, o) {
    o = o || {}; var hi = lo + 10 * step, ph = narrow(), fz = ph ? 15 : 20;
    var out = '<div role="img" aria-label="A number line from ' + lo + ' to ' + hi + '" style="position:relative;height:' + (ph ? 104 : 112) + 'px;margin:0 ' + (ph ? 20 : 30) + 'px">';
    out += '<div style="position:absolute;left:0;right:0;top:58px;height:4px;background:var(--nav);border-radius:2px"></div>';
    for (var i = 0; i <= 10; i++) {
      var x = i * 10, lab = i === 0 || i === 10 || (o.mid && i === 5) ? String(lo + i * step) : o.arcs && i > 0 && i < k ? String(lo + i * step) : '';
      out += '<div style="position:absolute;left:' + x + '%;top:' + (i % 5 ? 50 : 44) + 'px;width:3px;height:' + (i % 5 ? 20 : 32) + 'px;margin-left:-1px;background:var(--nav)"></div>';
      if (lab) out += '<div style="position:absolute;left:' + x + '%;top:' + (i === 0 || i === 10 || (o.mid && i === 5) ? 82 : (i % 2 ? 80 : 80)) + 'px;transform:translateX(-50%);font-weight:900;font-size:' + (i === 0 || i === 10 || (o.mid && i === 5) ? fz + 2 : fz - 3) + 'px;line-height:1;color:' + (i === 0 || i === 10 || (o.mid && i === 5) ? 'inherit' : '#1F7A45') + (o.arcs && ph && i % 2 === 1 && i !== 5 ? ';top:96px' : '') + '">' + lab + '</div>';
      if (o.arcs && i < k) out += '<div style="position:absolute;left:' + x + '%;width:10%;top:40px;height:18px;box-sizing:border-box;border:3px solid #1F7A45;border-bottom:none;border-radius:50% 50% 0 0/100% 100% 0 0"></div>';
      if (i === k) out += '<div style="position:absolute;left:' + x + '%;top:0;transform:translateX(-50%);min-width:' + (ph ? 46 : 54) + 'px;height:34px;border:3px dashed var(--accent-d);border-radius:10px;background:#FFF3D6;color:var(--accent-d);font-weight:900;font-size:' + (o.fillK ? (ph ? 18 : 22) : 24) + 'px;line-height:28px;text-align:center;box-sizing:border-box;padding:0 4px' + (o.fillK ? ';border-style:solid;border-color:#1F7A45;background:#E6F4EA;color:#1F7A45' : '') + '">' + (o.fillK ? String(lo + k * step) : '?') + '</div>';
    }
    return out + '</div>';
  }
  function shopHtml(items) { return '<div class="pv-shop">' + items.map(function (x) { return '<div><span class="pv-ico">' + x[0] + '</span><b>' + x[1] + '</b>' + x[2] + '</div>'; }).join('') + '</div>'; }
  function htmlNode(h) { var d = document.createElement('div'); d.style.cssText = 'width:100%'; d.innerHTML = typeof h === 'function' ? h() : h; return d; }
  function blocksNode(v) {
    var d = { h: Math.floor(v / 100), t: Math.floor(v / 10) % 10, o: v % 10 }, n = G23BT({ skin: 'blocks', still: true, readout: 'hidden', h: d.h, t: d.t, o: d.o }).node;
    n.style.setProperty('--c', narrow() ? (d.h > 3 ? '3px' : '4px') : (d.h > 4 ? '5px' : '6px'));
    return n;
  }
  // the model as a node: an HTML picture, plus base-ten blocks of a number on wide screens
  function model(h, bv) {
    return function () {
      var box = document.createElement('div'); box.style.cssText = 'width:100%;display:grid;gap:6px;justify-items:center';
      box.appendChild(htmlNode(h));
      if (bv != null && typeof G23BT === 'function' && window.innerHeight > 700 && !narrow()) { var cap = document.createElement('p'); cap.style.cssText = 'margin:0;font-weight:800;color:var(--muted);font-size:15px'; cap.textContent = 'Here is ' + bv + ' in blocks:'; box.appendChild(cap); box.appendChild(blocksNode(bv)); }
      return box;
    };
  }
  // level 2: the model behind a button
  function reveal(mk, label) {
    return function () {
      var box = document.createElement('div'), b = document.createElement('button');
      box.style.cssText = 'width:100%;text-align:center'; b.type = 'button'; b.className = 'g23-toolbtn pvs-reveal'; b.textContent = '👀 ' + (label || 'Show the jumps');
      b.onclick = function () { b.remove(); box.appendChild(mk()); };
      box.appendChild(b); return box;
    };
  }
  // put the picture on a question by level: shown (1), behind a button (2), none (3, 4 unless keep)
  function figFor(q, mk, label, keep) {
    if (q.lv === 1 || keep) q.fig = { node: mk };
    else if (q.lv === 2) q.fig = { node: reveal(mk, label) };
    q.modelShown = q.lv === 1 || !!keep;
  }

  /* ---------- tips and the misconception reader ---------- */
  function tipsFor(c) { // c: { prev, step, ans }
    var p = c.prev, s = c.step, a = c.ans, back = s < 0, st = Math.abs(s);
    return {
      'cross-reset': back ? 'Going back past ' + Math.floor(p / 100) * 100 + ', the hundreds digit goes down by 1. ' + p + ' ' + sgn(s) + ' ' + st + ' is ' + a + '.'
        : 'One more ' + jone(s) + ' after ' + p + ' makes a new hundred, so the hundreds digit goes up by 1. ' + p + ' + ' + st + ' is ' + a + '.',
      'cross-join': 'The next number still has 3 digits. 10 tens make a new hundred, so ' + p + ' + ' + st + ' is ' + a + '.',
      'round-only': 'You can count by tens from any number. The ones digit stays the same: ' + p + ', ' + a + '.',
      'jump-size': 'Look at the jump between two numbers. Here each jump is ' + st + (back ? ' back.' : '.'),
      'direction': back ? 'The numbers are getting smaller, so keep counting back: ' + p + ' − ' + st + ' = ' + a + '.' : 'The numbers are getting bigger, so keep counting on: ' + p + ' + ' + st + ' = ' + a + '.',
      'count-jumps': 'Count the jumps again. Make one jump of ' + st + ' at a time.',
      'slip': 'So close! Check the digit that changes with each jump.',
      'count-error': 'Find the jump first, then ' + (back ? 'take it away from ' : 'add it to ') + p + '.'
    };
  }
  // what a wrong next number points to; prev is the number before the answer, step its signed jump
  function readNext(prev, step, ans, v) {
    var dir = step < 0 ? -1 : 1, st = Math.abs(step);
    if (v === ans) return null;
    if (v === prev - step) return 'direction';
    if (st !== 100 && crosses(prev, step) && v === resetOf(prev, step)) return 'cross-reset';
    if (st !== 100 && crosses(prev, step) && String(v) === joinOf(prev, step)) return 'cross-join';
    if (st === 10 && prev % 10 !== 0 && Math.abs(v - prev) < 10 && (v === Math.ceil((prev + 1) / 10) * 10 || v === Math.floor((prev - 1) / 10) * 10)) return 'round-only';
    if (v === prev + 2 * step) return 'count-jumps';
    if (v === prev + dir || (st !== 10 && v === prev + 10 * dir) || (st !== 100 && v === prev + 100 * dir) || (st !== 5 && v === prev + 5 * dir)) return 'jump-size';
    if (v === prev || Math.abs(v - ans) === 1) return 'slip';
    return 'count-error';
  }
  function finish(q, det, tips) {
    q.check = function (v) { return v === q.ans; };
    q.detect = function (v) { if (v === q.ans) return null; var t = det(v); return t && tips[t] ? t : 'count-error'; };
    q.tip = function (tag) { return tips[tag] || tips['count-error'] || ''; };
    q.tools = q.tools || []; return q;
  }
  function choiceQ(q, opts, R) { // opts: [{ t, ok, tag }]
    opts = shuffle(opts, R); q.input = 'choice'; q.choices = opts.map(function (o) { return String(o.t); }); q.ans = opts.map(function (o) { return !!o.ok; }).indexOf(true); q.opts = opts;
    return function (i) { return opts[i] && !opts[i].ok ? opts[i].tag : null; };
  }

  /* ================= sequences: cross, any, fives, hundreds, back ================= */
  // three terms and the next one; gold may put the gap anywhere in four terms
  function seqNums(type, lv, R, needLast) {
    var s, a, h, o;
    for (var g = 0; g < 200; g++) {
      if (type === 'cross') {
        if (lv === 1) { h = ri(1, 8, R); s = 10; a = h * 100 + 70 + (R() < 0.5 ? 0 : 5); }
        else if (lv === 2) { h = ri(1, 8, R); s = 10; a = h * 100 + 70 + ri(0, 9, R); }
        else if (lv === 3) { h = ri(1, 8, R); s = 10; a = h * 100 + 70 + ri(1, 9, R); }
        else { h = ri(1, 8, R); if (R() < 0.35) { s = 5; a = h * 100 + ri(17, 19, R) * 5; } else { s = 10; a = h * 100 + ri(70, 99, R); } }
      } else if (type === 'any') {
        s = 10; o = ri(1, 9, R);
        if (lv === 1) a = ri(1, 6, R) * 10 + o;
        else if (lv === 2) a = R() < 0.4 ? ri(1, 6, R) * 10 + o : ri(1, 9, R) * 100 + ri(0, 6, R) * 10 + o;
        else a = ri(1, 8, R) * 100 + ri(0, 9, R) * 10 + o;
      } else if (type === 'fives') {
        s = 5;
        if (lv === 1) a = ri(1, 15, R) * 5;
        else if (lv === 2) a = ri(1, 9, R) * 100 + ri(0, 16, R) * 5;
        else if (lv === 3) a = ri(1, 8, R) * 100 + ri(16, 19, R) * 5 - (R() < 0.5 ? 5 : 0);
        else a = R() < 0.5 ? ri(1, 9, R) * 100 + ri(0, 15, R) * 5 + ri(1, 4, R) : ri(1, 8, R) * 100 + 85;
      } else if (type === 'hundreds') {
        if (lv === 1) { s = 100; a = ri(0, 4, R) * 100 + ri(1, 9, R) * 10; }
        else if (lv === 2) { s = 100; a = ri(0, 5, R) * 100 + ri(10, 99, R); }
        else if (lv === 3) { s = 100; a = ri(1, 5, R) * 100 + (R() < 0.5 ? ri(1, 9, R) : ri(1, 9, R) * 10); }
        else { s = R() < 0.5 ? 100 : -100; a = s > 0 ? ri(0, 5, R) * 100 + ri(1, 99, R) : ri(5, 9, R) * 100 + ri(1, 99, R); }
      } else if (type === 'back') {
        if (lv === 1) { s = -10; h = ri(1, 9, R); a = h * 100 + ri(3, 9, R) * 10; }
        else if (lv === 2) { s = R() < 0.5 ? -10 : -5; a = ri(1, 9, R) * 100 + (s === -10 ? ri(3, 9, R) * 10 + ri(1, 9, R) : ri(3, 19, R) * 5); }
        else if (lv === 3) { s = R() < 0.6 ? -10 : -5; h = ri(2, 9, R); a = h * 100 + (s === -10 ? 20 : 10) + (s === -10 ? (R() < 0.5 ? 0 : ri(1, 9, R)) : 0); }
        else { s = pick([-10, -5, -100], R); h = ri(3, 9, R); a = s === -100 ? h * 100 + ri(1, 99, R) : h * 100 + (s === -10 ? 10 + ri(1, 9, R) : 5) + (s === -10 ? 10 : 0); }
      }
      var seq = [a, a + s, a + 2 * s], nx = a + 3 * s, all = seq.concat([nx]);
      if (all.some(function (v) { return v < 0 || v > 999; })) continue;
      if (type === 'cross' && !(needLast === false ? all.some(function (v, i) { return i && crosses(all[i - 1], s); }) : crosses(seq[2], s))) continue;
      if (type === 'any' && (lv === 1 && nx >= 100)) continue;
      if ((type === 'fives' && lv < 3) || (type === 'back' && lv < 3) || (type === 'hundreds' && lv < 3) || (type === 'any' && lv < 3)) { if (all.some(function (v, i) { return i && crosses(all[i - 1], s); }) && type !== 'hundreds') continue; }
      if (type === 'fives' && lv === 3 && !all.some(function (v, i) { return i && crosses(all[i - 1], s); })) continue;
      if (type === 'back' && lv === 3 && !crosses(seq[2], s)) continue;
      return { seq: seq, step: s, next: nx };
    }
    return { seq: [370, 380, 390], step: 10, next: 400 };
  }
  var SEQ_LABEL = { cross: 'across a hundred', any: 'by tens', fives: 'by fives', hundreds: 'by hundreds', back: 'back' };
  function seqMake(type) {
    return function (lv, R) {
      var gapForm = lv === 4 && R() < 0.5, n = seqNums(type, lv, R, !(gapForm && type === 'cross')), s = n.step, full = n.seq.concat([n.next]), gap = gapForm ? ri(0, 3, R) : 3;
      if (type === 'cross' && gapForm) { for (var gi = 0; gi < 4; gi++) if (gi && crosses(full[gi - 1], s)) gap = gi; }
      var shown = full.slice(); shown[gap] = null;
      var ans = full[gap], prev = gap === 0 ? full[1] : full[gap - 1], st = gap === 0 ? -s : s;
      var q = { fam: type, kind: 'seq-' + type + (gapForm ? '-gap' : ''), lv: lv, seq: full, step: s, gap: gap, ans: ans, key: type + ':' + full.join(',') + ':' + gap };
      var verb = s < 0 ? 'Count back by ' : 'Count by ';
      q.text = gapForm ? verb + jname(s) + ': ' + list(shown) + '. What is the missing number?' : verb + jname(s) + ': ' + list(n.seq) + '. What comes next?';
      q.say = q.text.replace(/\?, /g, 'something, ').replace(/, \?\./, ', something.');
      q.eq = eqOf(shown);
      var ch = type === 'cross' && lv <= 2;
      var tips = tipsFor({ prev: prev, step: st, ans: ans }), det;
      if (ch) { // choices: the right number, the hundreds lost, the digits joined
        det = choiceQ(q, [{ t: ans, ok: true }, { t: resetOf(prev, st), tag: 'cross-reset' }, { t: joinOf(prev, st), tag: 'cross-join' }], R);
      } else { q.places = places(full); det = function (v) { return readNext(prev, st, ans, v); }; }
      var bv = (type === 'cross' || type === 'hundreds') && lv === 1 ? prev : null;
      figFor(q, model(function () { return stripHtml(shown, s, { jumps: true, hl: true }); }, bv));
      if (q.lv === 1) q.showEq = false;
      var cr = crosses(prev, st) && Math.abs(st) !== 100, steps = ['Each jump is ' + sgn(s) + Math.abs(s) + ': ' + full[gap === 1 ? 2 : gap === 0 ? 2 : 0] + ' to ' + full[gap === 1 ? 3 : gap === 0 ? 3 : 1] + ' is ' + Math.abs(s) + (s < 0 ? ' less.' : ' more.')];
      if (cr) steps.push(st > 0 ? 'Crossing a hundred: ' + Math.floor(prev / 100) + ' hundreds becomes ' + Math.floor(ans / 100) + ' hundreds.' : 'Crossing back past a hundred: ' + Math.floor(prev / 100) + ' hundreds becomes ' + Math.floor(ans / 100) + ' hundreds.');
      else steps.push('Only the ' + { 5: 'ones and tens', 10: 'tens', 100: 'hundreds' }[Math.abs(s)] + ' digit' + (Math.abs(s) === 5 ? 's change' : ' changes') + '.');
      steps.push(prev + ' ' + sgn(st) + ' ' + Math.abs(st) + ' = ' + ans + '.');
      q.explain = { steps: steps, fig: { node: model(function () { return stripHtml(full, s, { jumps: true, hl: true, fill: gap }); }) } };
      return finish(q, det, tips);
    };
  }
  function seqAudit(type) {
    return function (q) {
      var f = q.seq, s = q.step;
      for (var i = 1; i < 4; i++) if (f[i] - f[i - 1] !== s) return 'not equal jumps';
      if (q.input === 'choice') { if (q.choices[q.ans] !== String(f[q.gap])) return 'answer'; }
      else if (q.ans !== f[q.gap]) return 'answer';
      if (f.some(function (v) { return v < 0 || v > 999; })) return 'out of range';
      if (q.lv < 4 && q.gap !== 3) return 'gap before gold';
      if (q.lv === 1 && !q.fig) return 'level 1 needs the model';
      if (q.lv >= 3 && q.fig) return 'level 3+ is symbols only';
      if ({ cross: 1, any: 1, back: 0, fives: 0, hundreds: 0 }[type] && Math.abs(s) !== 10 && !(type === 'cross' && q.lv === 4)) return 'jump size';
      if (type === 'fives' && Math.abs(s) !== 5) return 'fives';
      if (type === 'hundreds' && Math.abs(s) !== 100) return 'hundreds';
      if (type === 'back' && s > 0) return 'back goes forward';
      if (type === 'any' && f[0] % 10 === 0) return 'any should not start on a ten';
      if (type === 'cross' && !f.some(function (v, i) { return i && crosses(f[i - 1], s); })) return 'cross does not cross';
      if (q.input !== 'choice' && String(q.ans).length > (q.places || ['t', 'o']).length) return 'dial';
      return '';
    };
  }

  /* ================= fill: the missing number, or the rule ================= */
  function fillNums(lv, R) {
    for (var g = 0; g < 200; g++) {
      var s = lv === 1 ? pick([10, 5], R) : lv === 2 ? pick([5, 10, 100], R) : pick([5, 10, 100, -5, -10, -100], R), a;
      if (lv === 1) a = s === 10 ? ri(1, 5, R) * 10 + ri(0, 9, R) : ri(1, 12, R) * 5;
      else a = ri(1, 9, R) * 100 + (Math.abs(s) === 5 ? ri(0, 19, R) * 5 : ri(0, 99, R));
      var full = [a, a + s, a + 2 * s, a + 3 * s];
      if (full.some(function (v) { return v < 0 || v > 999; })) continue;
      if (lv === 1 && full[3] >= 100) continue;
      if (lv <= 2 && full.some(function (v, i) { return i && Math.abs(s) !== 100 && crosses(full[i - 1], s); })) continue;
      return { full: full, step: s };
    }
    return { full: [640, 650, 660, 670], step: 10 };
  }
  function fillMake(lv, R) {
    var n = fillNums(lv, R), full = n.full, s = n.step, rule = lv === 4 && R() < 0.5;
    if (rule) {
      var q = { fam: 'fill', kind: 'fill-rule', lv: lv, seq: full, step: s, gap: -1, key: 'rule:' + full.join(',') };
      q.text = 'What is the rule? ' + list(full) + ', …'; q.say = 'What is the rule? ' + list(full) + '.'; q.eq = eqOf(full).concat(['…']);
      var st = Math.abs(s), others = [5, 10, 100].filter(function (x) { return x !== st; });
      var det = choiceQ(q, [{ t: sgn(s) + st, ok: true }, { t: (s < 0 ? '+' : '−') + st, tag: 'direction' }, { t: sgn(s) + others[0], tag: 'jump-size' }, { t: sgn(s) + others[1], tag: 'jump-size' }], R);
      q.explain = { steps: [full[0] + ' to ' + full[1] + ' is ' + st + (s < 0 ? ' less.' : ' more.'), 'Check: ' + full[1] + ' to ' + full[2] + ' is ' + st + (s < 0 ? ' less too.' : ' more too.'), 'The rule is ' + sgn(s) + st + '.'], fig: { node: model(function () { return stripHtml(full, s, { jumps: true, hl: true }); }) } };
      var tips = tipsFor({ prev: full[2], step: s, ans: full[3] });
      tips['direction'] = s < 0 ? 'The numbers are getting smaller, so the rule takes away: ' + sgn(s) + st + '.' : 'The numbers are getting bigger, so the rule adds: +' + st + '.';
      tips['jump-size'] = 'Find the gap between two numbers next to each other: ' + full[0] + ' to ' + full[1] + ' is ' + st + '.';
      return finish(q, det, tips);
    }
    var gap = lv === 1 ? ri(1, 2, R) : lv === 2 ? ri(1, 3, R) : ri(0, 3, R), shown = full.slice(); shown[gap] = null;
    var ans = full[gap], prev = gap === 0 ? full[1] : full[gap - 1], st2 = gap === 0 ? -s : s;
    var q2 = { fam: 'fill', kind: 'fill-gap', lv: lv, seq: full, step: s, gap: gap, ans: ans, key: 'fill:' + full.join(',') + ':' + gap };
    q2.text = 'Find the jump, then the missing number: ' + list(shown) + '.'; q2.say = 'Find the jump, then the missing number: ' + list(shown).replace(/\?/g, 'something') + '.';
    q2.eq = eqOf(shown); q2.places = places(full);
    figFor(q2, model(function () { return stripHtml(shown, s, { jumps: true, hl: true }); }));
    if (lv === 1) q2.showEq = false;
    var i0 = gap >= 2 ? 0 : 2;
    q2.explain = { steps: ['Find the jump: ' + full[i0] + ' to ' + full[i0 + 1] + ' is ' + sgn(s) + Math.abs(s) + '.', prev + ' ' + sgn(st2) + ' ' + Math.abs(s) + ' = ' + ans + '.', 'Check: every jump is ' + sgn(s) + Math.abs(s) + '.'], fig: { node: model(function () { return stripHtml(full, s, { jumps: true, hl: true, fill: gap }); }) } };
    var tips2 = tipsFor({ prev: prev, step: st2, ans: ans });
    return finish(q2, function (v) { return readNext(prev, st2, ans, v); }, tips2);
  }
  function fillAudit(q) {
    var f = q.seq; for (var i = 1; i < 4; i++) if (f[i] - f[i - 1] !== q.step) return 'not equal jumps';
    if (q.kind === 'fill-rule') { if (q.lv !== 4) return 'rule before gold'; if (q.choices[q.ans] !== sgn(q.step) + Math.abs(q.step)) return 'rule answer'; return ''; }
    if (q.ans !== f[q.gap]) return 'answer';
    if (q.lv === 1 && (q.gap === 0 || q.gap === 3 || q.step < 0)) return 'level 1 gap inside, forward';
    if (q.lv <= 2 && q.step < 0) return 'back before level 3';
    if (q.lv === 1 && !q.fig) return 'level 1 needs the model';
    if (q.lv >= 3 && q.fig) return 'symbols only';
    return '';
  }

  /* ================= jumps: n jumps of a size, and the same count as one addition ================= */
  function jumpsNums(lv, R, form) {
    for (var g = 0; g < 200; g++) {
      var s = lv <= 2 ? (lv === 1 ? 10 : pick([10, 10, 100], R)) : lv === 3 ? pick([10, 100], R) : pick([5, 10, 100], R), n = ri(2, lv === 1 ? 4 : 5, R), a;
      if (form === 'many') n = ri(2, 9, R);
      a = lv === 1 ? ri(1, 9, R) * 10 + ri(0, 9, R) + (R() < 0.5 ? 100 * ri(1, 4, R) : 0) : ri(0, 8, R) * 100 + (s === 5 ? ri(0, 19, R) * 5 : ri(1, 99, R));
      var b = n * s, end = a + b;
      if (end > 999 || a < 10) continue;
      if (lv === 1 && crosses(a, b)) continue;
      return { a: a, n: n, s: s, b: b, end: end };
    }
    return { a: 126, n: 3, s: 10, b: 30, end: 156 };
  }
  function jumpsMake(lv, R) {
    var form = lv <= 2 ? 'land' : lv === 3 ? pick(['land', 'add'], R) : pick(['land', 'add', 'many'], R), x = jumpsNums(lv, R, form), a = x.a, n = x.n, s = x.s, b = x.b, end = x.end;
    var seq = [a]; for (var i = 1; i <= n; i++) seq.push(a + i * s);
    var hide = seq.map(function (v, i) { return i === 0 ? v : i === n ? null : (lv <= 2 ? v : null); });
    var q = { fam: 'jumps', kind: 'jumps-' + form, lv: lv, a: a, n: n, s: s, b: b, end: end, form: form, key: 'jumps:' + form + ':' + a + ':' + n + 'x' + s };
    var tips = { 'jump-size': 'Each jump is ' + s + '. So ' + n + ' jumps make ' + b + ', and ' + a + ' + ' + b + ' = ' + end + '.', 'direction': 'Jumping on makes the number bigger. Add the jumps.', 'cross-reset': 'You crossed a hundred, so the hundreds digit goes up.', 'count-jumps': 'Count the jumps again: there are ' + n + ' jumps of ' + s + '.', 'slip': 'So close! Count the jumps of ' + s + ' again.', 'count-error': 'Count on in jumps of ' + s + ' from ' + a + ': ' + seq.slice(1, 3).join(', ') + ' …' };
    var det;
    var full = function () { return stripHtml(seq, s, { jumps: true, hl: true, fill: n }); };
    if (form === 'land') {
      q.ans = end; q.places = places([a, end]);
      q.text = 'Start at ' + a + '. Make ' + n + ' jumps of ' + s + '. Where do you land?'; q.say = q.text;
      q.eq = [a, '+', n + ' × ' + s, '=', '?']; q.showEq = false;
      figFor(q, model(function () { return stripHtml(hide, s, { jumps: true, hl: lv === 1 }); }));
      det = function (v) { if (v === a + n || (s !== 10 && v === a + 10 * n) || (s !== 100 && v === a + 100 * n) || (s !== 5 && v === a + 5 * n)) return 'jump-size'; if (v === a - b) return 'direction'; if (crosses(a, b) && v === end - 100) return 'cross-reset'; if (v === end - s || v === end + s) return 'count-jumps'; return Math.abs(v - end) === 1 || v === a ? 'slip' : 'count-error'; };
      q.explain = { steps: [n + ' jumps of ' + s + ' make ' + b + '.', a + ' + ' + b + ' = ' + end + '.', 'You land on ' + end + '.'], fig: { node: model(full) } };
    } else if (form === 'add') {
      q.text = 'Which one addition is the same as ' + n + ' jumps of ' + s + ' from ' + a + '?'; q.say = q.text;
      var alts = s === 10 ? [n, n * 100] : s === 100 ? [n, n * 10] : [n, n * 10];
      det = choiceQ(q, [{ t: a + ' + ' + b, ok: true }].concat(alts.filter(function (v) { return v !== b; }).map(function (v) { return { t: a + ' + ' + v, tag: 'jump-size' }; })), R);
      q.explain = { steps: ['Each jump is ' + s + '.', n + ' jumps of ' + s + ' make ' + b + '.', 'So it is ' + a + ' + ' + b + ' = ' + end + '.'], fig: { node: model(full) } };
      tips['jump-size'] = 'Each jump is ' + s + ', not 1. ' + n + ' jumps of ' + s + ' make ' + b + '.';
    } else {
      q.ans = n; q.places = ['o']; q.dialLabels = { o: 'Jumps' };
      q.text = 'How many jumps of ' + s + ' take you from ' + a + ' to ' + end + '?'; q.say = q.text;
      det = function (v) { if (v === b || v * s === b * 10 || v * s * 10 === b) return 'jump-size'; if (Math.abs(v - n) === 1) return 'count-jumps'; return 'count-error'; };
      tips['count-jumps'] = 'Count the jumps again: ' + seq.join(', ') + '. That is ' + n + ' jumps.';
      tips['count-error'] = 'Count on in jumps of ' + s + ' from ' + a + ' and count your jumps until you reach ' + end + '.';
      q.explain = { steps: ['Count on in jumps of ' + s + ': ' + seq.slice(1).join(', ') + '.', 'That is ' + n + ' jumps.', n + ' jumps of ' + s + ' = ' + b + ', and ' + a + ' + ' + b + ' = ' + end + '.'], fig: { node: model(full) } };
    }
    return finish(q, det, tips);
  }
  function jumpsAudit(q) {
    if (q.b !== q.n * q.s || q.end !== q.a + q.b || q.end > 999) return 'numbers';
    if (q.form === 'land' && q.ans !== q.end) return 'answer';
    if (q.form === 'add' && q.choices[q.ans] !== q.a + ' + ' + q.b) return 'addition answer';
    if (q.form === 'many' && q.ans !== q.n) return 'jumps answer';
    if (q.lv <= 2 && q.form !== 'land') return 'form before level 3';
    if (q.lv === 1 && (!q.fig || q.s !== 10)) return 'level 1';
    if (q.lv >= 3 && q.fig) return 'symbols only';
    return '';
  }

  /* ================= line: a number line marked every 5, 10 or 100 ================= */
  var LINES = [['A running track in Nairobi', 'metres', [10, 100]], ['A long ruler in a classroom in Lisbon', 'centimetres', [5, 10]], ['A measuring jug in a kitchen in Riyadh', 'millilitres', [10, 100]], ['A walking trail in AlUla', 'metres', [10, 100]], ['A height chart in an AISR classroom', 'centimetres', [5, 10]]];
  function lineMake(lv, R) {
    var ctx = lv === 4 ? pick(LINES, R) : null, s, lo, k;
    for (var g = 0; g < 200; g++) {
      s = ctx ? pick(ctx[2], R) : lv === 1 ? pick([10, 10, 5], R) : pick([5, 10, 100], R);
      lo = s === 100 ? 0 : s === 10 ? ri(0, 9, R) * 100 : ri(0, 19, R) * 50;
      if (lv === 1 && s === 10) lo = ri(0, 8, R) * 100;
      k = ri(1, 9, R); if (k === 5) continue;
      if (lo + 10 * s <= 1000 && lo + k * s <= 999) break;
    }
    var hi = lo + 10 * s, ans = lo + k * s, mid = lv <= 2;
    var q = { fam: 'line', kind: 'line-read', lv: lv, lo: lo, s: s, k: k, hi: hi, ans: ans, key: 'line:' + lo + ':' + s + ':' + k };
    q.places = places([ans]);
    q.text = ctx ? ctx[0] + ' has a mark every ' + s + ' ' + ctx[1] + '. What number goes in the box?' : lv <= 2 ? 'Each mark is ' + s + ' more. What number goes in the box?' : 'The line goes from ' + lo + ' to ' + hi + ' in jumps of ' + s + '. What number goes in the box?';
    q.say = q.text;
    var bare = function () { return lineHtml(lo, s, k, { mid: mid }); };
    var withArcs = function () { return lineHtml(lo, s, k, { mid: mid, arcs: true }); };
    if (lv === 1) q.fig = { node: model(withArcs) };
    else if (lv === 2) q.fig = { node: function () { var box = document.createElement('div'); box.style.cssText = 'width:100%;display:grid;gap:4px;justify-items:center'; var line = htmlNode(bare); box.appendChild(line); var b = document.createElement('button'); b.type = 'button'; b.className = 'g23-toolbtn pvs-reveal'; b.textContent = '👀 Show the jumps'; b.onclick = function () { line.innerHTML = withArcs(); b.remove(); }; box.appendChild(b); return box; } };
    else q.fig = { node: model(bare) };
    q.modelShown = lv === 1;
    q.explain = { steps: ['Start at ' + lo + '.', 'Count the jumps to the box: ' + k + ' jumps of ' + s + ' make ' + k * s + '.', lo + ' + ' + k * s + ' = ' + ans + '.'], fig: { node: model(function () { return lineHtml(lo, s, k, { mid: mid, arcs: true, fillK: true }); }) } };
    var tips = { 'jump-size': 'Each mark is ' + s + ' more, not ' + (s === 1 ? 10 : 1) + '. Count on in ' + jname(s) + ' from ' + lo + '.', 'direction': 'Count the marks from ' + lo + ', the start of the line, not from ' + hi + '.', 'count-jumps': 'Count the jumps again, one mark at a time. The box is ' + k + ' jumps from ' + lo + '.', 'slip': 'So close! Count on in ' + jname(s) + ' from ' + lo + ' again.', 'count-error': 'Start at ' + lo + ' and say a number at each mark: ' + (lo + s) + ', ' + (lo + 2 * s) + ' …' };
    return finish(q, function (v) {
      if (v === lo + k) return 'jump-size';
      if ([1, 5, 10, 100].some(function (x) { return x !== s && v === lo + k * x; })) return 'jump-size';
      if (v === hi - k * s) return 'direction';
      if (Math.abs(v - ans) === s) return 'count-jumps';
      if (Math.abs(v - ans) === 1) return 'slip';
      return 'count-error';
    }, tips);
  }
  function lineAudit(q) {
    if (q.ans !== q.lo + q.k * q.s || q.hi !== q.lo + 10 * q.s || q.hi > 1000) return 'numbers';
    if (q.k < 1 || q.k > 9 || q.k === 5) return 'box place';
    if (q.lv === 1 && !q.modelShown) return 'level 1 model';
    if (q.lv >= 3 && q.modelShown) return 'symbols level shows jumps';
    return '';
  }

  /* ================= story: equal jumps on or back in a story ================= */
  var ON = [
    { s: [10], t: function (a, d, n) { return 'A Riyadh Metro train has ' + a + ' people on it. At each of the next ' + n + ' stations, ' + d + ' more people get on. How many people are on the train now?'; }, ico: '🚇', what: 'people' },
    { s: [10, 100], t: function (a, d, n) { return 'A date farm near Riyadh has ' + a + ' palm trees. Each year the farmers plant ' + d + ' more. How many palm trees are there after ' + n + ' years?'; }, ico: '🌴', what: 'palm trees' },
    { s: [10, 100], t: function (a, d, n) { return 'The AISR library has ' + a + ' books. Each week ' + d + ' new books arrive. How many books are there after ' + n + ' weeks?'; }, ico: '📚', what: 'books' },
    { s: [5, 10], t: function (a, d, n) { return 'Mei has ' + a + ' stickers. Mei gets ' + d + ' more stickers each day for ' + n + ' days. How many stickers does Mei have now?'; }, ico: '⭐', what: 'stickers' },
    { s: [5, 10], t: function (a, d, n) { return 'Kofi has read ' + a + ' pages of a book. Kofi reads ' + d + ' more pages each night for ' + n + ' nights. How many pages has Kofi read now?'; }, ico: '📖', what: 'pages' }
  ];
  var BACK = [
    { s: [5, 10], t: function (a, d, n) { return 'A bus in Cairo has ' + a + ' people. At each of the next ' + n + ' stops, ' + d + ' people get off. How many people are on the bus now?'; }, ico: '🚌', what: 'people' },
    { s: [10, 100], t: function (a, d, n) { return 'Aisha has saved ' + a + ' riyals. Aisha spends ' + d + ' riyals each week for ' + n + ' weeks. How many riyals are left?'; }, ico: '💰', what: 'riyals' },
    { s: [5, 10], t: function (a, d, n) { return 'A bakery in Lisbon makes ' + a + ' rolls. Each hour ' + d + ' rolls are sold. How many rolls are left after ' + n + ' hours?'; }, ico: '🥖', what: 'rolls' },
    { s: [10, 100], t: function (a, d, n) { return 'A water tank on a farm holds ' + a + ' litres. Each day ' + d + ' litres are used. How many litres are left after ' + n + ' days?'; }, ico: '💧', what: 'litres' }
  ];
  function storyMake(lv, R) {
    var back = lv === 4 && R() < 0.6, C, d, n, a, end;
    for (var g = 0; g < 200; g++) {
      C = pick(back ? BACK : ON, R); d = lv === 1 ? 10 : lv === 2 ? pick(C.s.filter(function (x) { return x !== 100; }).concat([10]), R) : pick(C.s, R);
      if (C.s.indexOf(d) < 0) continue;
      n = ri(2, lv === 1 ? 3 : 4, R);
      a = lv === 1 ? ri(1, 6, R) * 10 + ri(0, 9, R) : d === 5 ? ri(3, 19, R) * 5 + (lv >= 3 ? ri(0, 1, R) * 100 : 0) : ri(1, 7, R) * 100 + ri(10, 99, R);
      end = back ? a - d * n : a + d * n;
      if (end < 1 || end > 999 || (lv === 1 && end > 99)) continue;
      if (lv <= 2 && crosses(a, end - a)) continue;
      break;
    }
    var st = back ? -d : d, seq = [a]; for (var i = 1; i <= n; i++) seq.push(a + i * st);
    var q = { fam: 'story', kind: 'story', lv: lv, a: a, d: d, n: n, back: back, ans: end, key: 'story:' + C.what + ':' + a + ':' + n + 'x' + st };
    q.text = C.t(a, d, n); q.say = q.text; q.places = places([a, end]);
    var hide = seq.map(function (v, i) { return i === 0 ? v : i === n ? null : (lv <= 2 ? v : null); });
    figFor(q, model(function () { return shopHtml([[C.ico, a, C.what], [back ? '➖' : '➕', d, (back ? 'fewer' : 'more') + ', ' + n + ' times']]) + '<div style="height:8px"></div>' + stripHtml(hide, st, { jumps: true }); }));
    q.explain = { steps: ['Start at ' + a + '.', (back ? 'Count back ' : 'Count on ') + n + ' jumps of ' + d + ': ' + seq.slice(1).join(', ') + '.', 'That is ' + a + ' ' + sgn(st) + ' ' + d * n + ' = ' + end + '.'], fig: { node: model(function () { return stripHtml(seq, st, { jumps: true, fill: n }); }) } };
    var prev = seq[n - 1], tips = tipsFor({ prev: prev, step: st, ans: end });
    tips['count-jumps'] = 'There are ' + n + ' jumps of ' + d + ' in the story. Count them on your fingers as you jump.';
    tips['jump-size'] = 'Each jump is ' + d + ', not 1. ' + n + ' jumps of ' + d + ' make ' + d * n + '.';
    tips['direction'] = back ? 'In this story the number goes down, so count back.' : 'In this story the number goes up, so count on.';
    return finish(q, function (v) {
      if (v === a + d * n * (back ? 1 : -1)) return 'direction';
      if (v === a + st * (n - 1) || v === a + st * (n + 1)) return 'count-jumps';
      if (v === a + (back ? -n : n) || (d !== 10 && v === a + (back ? -10 : 10) * n) || (d !== 100 && v === a + (back ? -100 : 100) * n)) return 'jump-size';
      if (crosses(prev, st) && v === resetOf(prev, st)) return 'cross-reset';
      if (Math.abs(v - end) === 1) return 'slip';
      return 'count-error';
    }, tips);
  }
  function storyAudit(q) {
    var end = q.back ? q.a - q.d * q.n : q.a + q.d * q.n;
    if (q.ans !== end || end < 1 || end > 999) return 'answer';
    if (q.back && q.lv !== 4) return 'back stories are gold';
    if (q.lv === 1 && (!q.fig || q.d !== 10)) return 'level 1';
    if (q.lv >= 3 && q.fig) return 'symbols only';
    if (!/story/.test(q.kind)) return 'kind must hide the equation';
    return '';
  }

  /* ================= whiteboards: 600 x 340 ================= */
  function T(x, y, s, cls) { return { t: 'text', x: x, y: y, 'text-anchor': 'middle', cls: cls || 'lab', txt: String(s) }; }
  // boxes in a row with hops between them; returns centres and shapes
  function rowLayout(n) { var bw = n > 5 ? 74 : 86, gap = n > 5 ? 22 : 30, W = n * bw + (n - 1) * gap, x0 = (600 - W) / 2; return { bw: bw, xs: Array.apply(null, Array(n)).map(function (_, i) { return x0 + i * (bw + gap); }) }; }
  function boxes(seq, y, opts) {
    opts = opts || {}; var L = rowLayout(seq.length), out = [];
    seq.forEach(function (v, i) { out.push({ t: 'rect', x: L.xs[i], y: y, width: L.bw, height: 56, rx: 12, cls: '' }); out.push(v == null ? T(L.xs[i] + L.bw / 2, y + 39, '?', 'lab red') : T(L.xs[i] + L.bw / 2, y + 39, v, 'lab')); });
    return out;
  }
  function hops(seq, step, y) {
    var L = rowLayout(seq.length), out = [];
    for (var i = 1; i < seq.length; i++) { var x1 = L.xs[i - 1] + L.bw / 2, x2 = L.xs[i] + L.bw / 2; out.push({ t: 'path', d: 'M' + x1 + ' ' + y + ' Q' + (x1 + x2) / 2 + ' ' + (y - 46) + ' ' + x2 + ' ' + y, cls: step < 0 ? 'hop back' : 'hop' }); out.push(T((x1 + x2) / 2, y - 34, sgn(step) + Math.abs(step), 'small' + (step < 0 ? ' red' : ''))); }
    return out;
  }
  function fillBox(seq, i, v, y) { var L = rowLayout(seq.length); return [{ t: 'rect', x: L.xs[i] + 4, y: y + 4, width: L.bw - 8, height: 48, rx: 10, cls: 'ring', style: 'fill:#FDFDFB' }, T(L.xs[i] + L.bw / 2, y + 39, v, 'lab good')]; }
  function seqBoard(type, q, ex) {
    var full = ex.seq, s = ex.step, gap = ex.gap, shown = full.slice(); shown[gap] = null;
    var ans = full[gap], prev = gap === 0 ? full[1] : full[gap - 1], st = gap === 0 ? -s : s, cr = crosses(prev, st) && Math.abs(st) !== 100, Y = 150, steps = [];
    var head = (s < 0 ? 'Count back by ' : 'Count by ') + jname(s);
    steps.push({ say: 'Let’s ' + head.toLowerCase() + ': ' + list(shown).replace(/\?/g, 'what') + '.', ink: [T(300, 44, head, 'lab')].concat(boxes(shown, Y)) });
    var i0 = gap >= 2 ? 0 : 2;
    steps.push({ say: 'Find the jump. ' + full[i0] + ' to ' + full[i0 + 1] + ' is ' + Math.abs(s) + (s < 0 ? ' less' : ' more') + ', so each jump is ' + sgn(s) + Math.abs(s) + '.', ink: hops(shown, s, Y - 4) });
    if (cr) steps.push({ say: st > 0 ? prev + ' is ' + Math.floor(prev / 100) + ' hundreds and ' + Math.floor(prev % 100 / 10) + ' tens. One more ' + jone(s) + ' takes us past ' + Math.floor(ans / 100) * 100 + ': a new hundred.' : 'Going back past ' + Math.floor(prev / 100) * 100 + ', we break a hundred. The hundreds digit goes down to ' + Math.floor(ans / 100) + '.', ink: [T(300, 262, Math.floor(prev / 100) + ' hundreds → ' + Math.floor(ans / 100) + ' hundreds', 'lab')] });
    else steps.push({ say: Math.abs(s) === 10 ? 'Counting by tens changes the tens digit. The ones digit stays ' + (ans % 10) + '.' : Math.abs(s) === 100 ? 'Counting by hundreds changes only the hundreds digit.' : 'Counting by fives, the ones digit goes 5, 0, 5, 0.', ink: [T(300, 262, Math.abs(s) === 10 ? 'ones digit stays ' + (ans % 10) : Math.abs(s) === 100 ? 'only the hundreds change' : 'ones: 5, 0, 5, 0', 'lab')] });
    if (cr && st > 0 && type === 'cross') { var bad = resetOf(prev, st); steps.push({ say: 'Could it be ' + bad + '? No: ' + bad + ' is less than ' + prev + ', and counting on makes numbers bigger.', ink: [T(470, 312, bad + '?', 'lab red'), { t: 'line', x1: 428, y1: 300, x2: 512, y2: 316, cls: 'cross' }] }); }
    steps.push({ say: prev + ' ' + sgn(st) + ' ' + Math.abs(st) + ' = ' + ans + '. The missing number is ' + ans + '.', ink: fillBox(shown, gap, ans, Y).concat([T(cr && st > 0 && type === 'cross' ? 190 : 300, 318, prev + ' ' + sgn(st) + ' ' + Math.abs(st) + ' = ' + ans, 'lab good')]) });
    return { title: SEQ_LABEL[type] ? 'Counting ' + SEQ_LABEL[type] : 'Find the missing number', steps: steps };
  }
  function seqExample(type, q, R) {
    for (var g = 0; g < 60; g++) {
      var n = seqNums(type, q.lv, R), full = n.seq.concat([n.next]);
      if (full.join() === q.seq.join()) continue;
      var gap = q.gap; if (type === 'cross' && q.gap !== 3) { gap = 3; for (var gi = 1; gi < 4; gi++) if (crosses(full[gi - 1], n.step)) gap = gi; }
      return { seq: full, step: n.step, gap: gap };
    }
    return { seq: [270, 280, 290, 300], step: 10, gap: 3 };
  }
  function fillBoard(q, R) {
    for (var g = 0; g < 60; g++) { var n = fillNums(q.lv, R); if (n.full.join() !== q.seq.join()) break; }
    if (q.kind === 'fill-rule') {
      var f = n.full, s = n.step, Y = 140;
      return { title: 'Find the rule', steps: [
        { say: 'What is the rule for ' + list(f) + '?', ink: [T(300, 44, 'What is the rule?', 'lab')].concat(boxes(f, Y)) },
        { say: 'Are the numbers getting bigger or smaller? ' + (s < 0 ? 'Smaller, so the rule takes away.' : 'Bigger, so the rule adds.'), ink: [T(300, 250, s < 0 ? 'getting smaller: take away' : 'getting bigger: add', 'lab')] },
        { say: 'How big is each jump? ' + f[0] + ' to ' + f[1] + ' is ' + Math.abs(s) + '.', ink: hops(f, s, Y - 4) },
        { say: 'The rule is ' + sgn(s) + Math.abs(s) + '.', ink: [T(300, 312, 'Rule: ' + sgn(s) + Math.abs(s), 'big good')] }] };
    }
    var B = seqBoard('fill', q, { seq: n.full, step: n.step, gap: q.gap });
    B.title = 'Find the missing number'; return B;
  }
  function jumpsBoard(q, R) {
    var x; for (var g = 0; g < 200; g++) { x = jumpsNums(q.lv, R, q.form); if ((x.a !== q.a || x.n !== q.n) && x.n <= 5) break; }
    var seq = [x.a]; for (var i = 1; i <= x.n; i++) seq.push(x.a + i * x.s);
    var shown = seq.map(function (v, i) { return i === 0 ? v : null; }), Y = 140, steps = [];
    steps.push({ say: q.form === 'many' ? 'How many jumps of ' + x.s + ' take us from ' + x.a + ' to ' + x.end + '?' : 'Start at ' + x.a + ' and make ' + x.n + ' jumps of ' + x.s + '.', ink: [T(300, 44, q.form === 'many' ? x.a + ' to ' + x.end + ' in jumps of ' + x.s : 'Start at ' + x.a + ', ' + x.n + ' jumps of ' + x.s, 'lab')].concat(boxes(shown, Y)) });
    steps.push({ say: 'Jump on ' + x.s + ' each time: ' + seq.slice(1).join(', ') + '.', ink: hops(seq, x.s, Y - 4).concat([].concat.apply([], seq.slice(1).map(function (v, i) { return fillBox(seq, i + 1, v, Y); }))) });
    steps.push({ say: x.n + ' jumps of ' + x.s + ' make ' + x.b + '.', ink: [T(300, 256, x.n + ' jumps of ' + x.s + ' = ' + x.b, 'lab')] });
    steps.push({ say: q.form === 'many' ? 'We made ' + x.n + ' jumps. Check: ' + x.a + ' + ' + x.b + ' = ' + x.end + '.' : 'So it is one addition too: ' + x.a + ' + ' + x.b + ' = ' + x.end + '.', ink: [T(300, 314, q.form === 'many' ? x.n + ' jumps' : x.a + ' + ' + x.b + ' = ' + x.end, 'big good')] });
    return { title: q.form === 'many' ? 'Counting the jumps' : 'Jumps and one addition', steps: steps };
  }
  function lineBoard(q, R) {
    var lo, s, k; for (var g = 0; g < 60; g++) { var e = lineMake(Math.min(q.lv, 3), R); lo = e.lo; s = e.s; k = e.k; if (lo !== q.lo || k !== q.k) break; }
    var hi = lo + 10 * s, X = function (i) { return 50 + i * 50; }, Y = 200, steps = [], ink = [{ t: 'line', x1: 40, y1: Y, x2: 560, y2: Y, cls: 'axis' }];
    for (var i = 0; i <= 10; i++) ink.push({ t: 'line', x1: X(i), y1: Y - (i % 5 ? 8 : 14), x2: X(i), y2: Y + (i % 5 ? 8 : 14), cls: 'axis' });
    ink.push(T(X(0), Y + 42, lo, 'tick'), T(X(10), Y + 42, hi, 'tick'), { t: 'rect', x: X(k) - 34, y: 70, width: 68, height: 40, rx: 8, cls: 'ring' }, T(X(k), 100, '?', 'small'));
    steps.push({ say: 'This line goes from ' + lo + ' to ' + hi + '. What number goes in the box?', ink: ink });
    steps.push({ say: 'There are 10 equal jumps from ' + lo + ' to ' + hi + ', so each mark is ' + s + ' more.', ink: [T(300, 44, 'each mark: +' + s, 'lab')] });
    ink = [];
    for (i = 0; i < k; i++) { var x1 = X(i), x2 = X(i + 1); ink.push({ t: 'path', d: 'M' + x1 + ' ' + Y + ' Q' + (x1 + x2) / 2 + ' ' + (Y - 40) + ' ' + x2 + ' ' + Y, cls: 'hop' }); }
    steps.push({ say: 'Count the jumps from ' + lo + ' to the box: ' + k + ' jumps.', ink: ink });
    ink = []; for (i = 1; i <= k; i++) ink.push(T(X(i), Y + (i % 2 ? 72 : 42), lo + i * s, i === k ? 'small good' : 'small'));
    steps.push({ say: 'Count on in ' + jname(s) + ': ' + Array.apply(null, Array(k)).map(function (_, j) { return lo + (j + 1) * s; }).join(', ') + '.', ink: ink });
    steps.push({ say: k + ' jumps of ' + s + ' make ' + k * s + '. ' + lo + ' + ' + k * s + ' = ' + (lo + k * s) + '.', ink: [T(300, 318, lo + ' + ' + k * s + ' = ' + (lo + k * s), 'lab good')] });
    return { title: 'Reading a number line', steps: steps };
  }
  function storyBoard(q, R) {
    var e; for (var g = 0; g < 60; g++) { e = storyMake(q.lv, R); if (e.key !== q.key && e.back === q.back) break; }
    var st = e.back ? -e.d : e.d, seq = [e.a]; for (var i = 1; i <= e.n; i++) seq.push(e.a + i * st);
    var Y = 150, shown = seq.map(function (v, i) { return i === 0 ? v : null; });
    return { title: 'A story with jumps', steps: [
      { say: e.text, ink: [T(300, 44, 'Start ' + e.a + ', then ' + e.n + ' times ' + sgn(st) + e.d, 'lab')] },
      { say: 'Draw the start, then one jump for each time: ' + e.n + ' jumps of ' + e.d + (e.back ? ' back.' : ' forward.'), ink: boxes(shown, Y).concat(hops(shown, st, Y - 4)) },
      { say: (e.back ? 'Count back: ' : 'Count on: ') + seq.slice(1).join(', ') + '.', ink: [].concat.apply([], seq.slice(1).map(function (v, i) { return fillBox(seq, i + 1, v, Y); })) },
      { say: 'The answer is ' + e.ans + '. ' + e.a + ' ' + sgn(st) + ' ' + e.d * e.n + ' = ' + e.ans + '.', ink: [T(300, 300, e.a + ' ' + sgn(st) + ' ' + e.d * e.n + ' = ' + e.ans, 'big good')] }] };
  }
  // keep every shape inside the 600 x 340 board (text width estimated)
  function boardAudit(B) {
    if (B.steps.length < 3 || B.steps.length > 6) return B.steps.length + ' steps';
    var size = { big: 46, lab: 28, small: 22, tick: 20 };
    for (var s = 0; s < B.steps.length; s++) for (var k = 0; k < B.steps[s].ink.length; k++) {
      var sh = B.steps[s].ink[k], bad = false;
      if (sh.t === 'rect') bad = sh.x < 0 || sh.y < 0 || sh.x + sh.width > 600 || sh.y + sh.height > 340;
      else if (sh.t === 'line') bad = [sh.x1, sh.x2].some(function (x) { return x < 0 || x > 600; }) || [sh.y1, sh.y2].some(function (y) { return y < 0 || y > 340; });
      else if (sh.t === 'circle') bad = sh.cx - sh.r < 0 || sh.cx + sh.r > 600 || sh.cy - sh.r < 0 || sh.cy + sh.r > 340;
      else if (sh.t === 'path') { var nums = (sh.d.match(/-?\d+(\.\d+)?/g) || []).map(Number); for (var j = 0; j + 1 < nums.length; j += 2) if (nums[j] < 0 || nums[j] > 600 || nums[j + 1] < 0 || nums[j + 1] > 340) bad = true; }
      else if (sh.t === 'text') { var fs = size[(sh.cls || 'lab').split(' ')[0]] || 30, w = String(sh.txt).length * fs * 0.48; bad = sh.x - w / 2 < 0 || sh.x + w / 2 > 600 || sh.y - fs * 0.75 < 0 || sh.y > 340; }
      if (bad) return 'shape outside the board: ' + JSON.stringify(sh);
    }
    return '';
  }

  var fam = {};
  ['cross', 'any', 'fives', 'hundreds', 'back'].forEach(function (t) { fam[t] = { make: seqMake(t), audit: seqAudit(t), board: function (q, R) { return seqBoard(t, q, seqExample(t, q, R)); } }; });
  fam.fill = { make: fillMake, audit: fillAudit, board: fillBoard };
  fam.jumps = { make: jumpsMake, audit: jumpsAudit, board: jumpsBoard };
  fam.line = { make: lineMake, audit: lineAudit, board: lineBoard };
  fam.story = { make: storyMake, audit: storyAudit, board: storyBoard };
  function skill(id, f) {
    var F = fam[f];
    return {
      id: id,
      make: function (score, R, recent) { var lv = lev(score); return fresh(function (R) { var q = F.make(lv, R); q.level = lv; return q; }, R, recent || []); },
      board: function (q, R) { return F.board(q, R); },
      audit: function (q) { return (q.fam !== f ? 'wrong family ' + q.fam : '') || (q.lv !== q.level ? 'level' : '') || F.audit(q); },
      boardAudit: boardAudit
    };
  }
  window.G23PvSkip = { lev: lev, fresh: fresh, fam: fam, skill: skill, boardAudit: boardAudit, readNext: readNext, resetOf: resetOf, joinOf: joinOf, crosses: crosses };
})();
