/* Algebra tiles for Grade 9 (Solving linear equations, g9-equations). An equation is laid out as tiles on a mat with
   two sides: a long tile is x, a small square is 1, and the red side of either tile is its opposite (−x, −1). A tile and
   its opposite make a zero pair, which is removed automatically. Every move is made to BOTH sides at once (the
   component offers no one-sided move), and every move writes the next line of algebra with its justification, so the
   model and the symbols change together: "2x + 2 = 8   subtract x from both sides". There is no "move it to the other
   side and change the sign" move: taking x away from a side that has no x adds a −x tile there.
   The balance skin (cfg.skin: 'balance') is the same mat drawn as a level pan balance with positive tiles only, for the
   meaning of "do the same to both sides"; it refuses to take away what is not on a pan, which is where a balance stops
   working (Vlassis, 2002) and the tiles take over.
   G23Tools.algtiles(cfg) -> { node, get(), set(state), lock(), onChange(fn) }
   cfg.left, cfg.right: expressions such as '3x + 2', 'x + 8', '-4x', '2(x - 3)', '5x + 3 - 2x' (a whole side may be one
     bracket k(...); a minus may be '-' or '−').
   cfg.skin: 'mat' (default) or 'balance'.  cfg.still: a picture, no controls and no lines.
   cfg.moves: the moves offered, from ['+x', '-x', '+1', '-1', 'div', 'neg', 'dist', 'comb'] (default: what the equation
     can use; the balance skin offers only '-x', '-1' and 'div'). Undo and Start again are always there.
   cfg.lines: false hides the written lines (default shown).  cfg.checkLine: false leaves out the substitution check that
     is written when x is found.  cfg.maxLines: lines kept in view (default 4; earlier ones scroll up).
   Moves (also the codes in get().moves and in an example): '+x' / '-x' add or take away one x on both sides; '+1' / '-1'
     one unit on both sides (repeated moves merge into one written line: "subtract 3 from both sides"); 'div' splits both
     sides into equal groups and keeps one group (by the number of brackets, else by the number of x tiles; refused,
     with a note, when the tiles do not share equally); 'neg' takes the opposite of both sides (−x = 4 becomes x = −4);
     'dist' removes the brackets (distributive property); 'comb' collects like terms. A move that is not possible is
     refused with a note and changes nothing.
   get() -> { left, right (the written sides), L, R ({ k, terms: [{ t: 'x'|'1', n }] }), x: [left x, right x],
     c: [left units, right units], tidy, solved, kind: 'one'|'none'|'all'|null, value (x when kind is 'one'),
     lines: [{ eq, why }], moves: [codes], steps (lines after the first), zeroPairs, refused, peeks, log }
     kind 'one': one side is exactly x and the other only units; 'none': no x tiles left and the sides differ (1 = 5);
     'all': no x tiles left and the sides are the same (6 = 6). solved is kind !== null.
   set(state) accepts an example { moves: ['-x', '-1', '-1', 'div'] } (replayed from the start), or {} to start again.
   G23Tools.algtiles.state(cfg, example): the same state get() would report, with no DOM (for g23/tools/validate.js).
   G23Fig.algtiles(left, right, opts) or G23Fig.algtiles({ left, right, ... }): a still picture (HTML string). */
(function () {
  'use strict';
  var MINUS = '−';

  /* ================= the model: pure, no DOM ================= */
  var model = (function () {
    function norm(s) { return String(s == null ? '' : s).replace(/[−–]/g, '-').replace(/\s+/g, ''); }
    function parseTerms(s) {
      var out = [], re = /([+-]?)(\d*)(x?)/g, m;
      if (!s) return out;
      while ((m = re.exec(s)) && m[0] !== '') {
        var sg = m[1] === '-' ? -1 : 1, isX = m[3] === 'x', n = m[2] === '' ? (isX ? 1 : 0) : +m[2];
        if (!isX && m[2] === '') continue;
        if (n) out.push({ t: isX ? 'x' : '1', n: sg * n });
      }
      return out;
    }
    function parseSide(str) {
      var s = norm(str), b = s.match(/^(-?\d+)\((.*)\)$/);
      if (b) return { k: +b[1], terms: parseTerms(b[2]) };
      return { k: 1, terms: parseTerms(s) };
    }
    function clone(sd) { return { k: sd.k, terms: sd.terms.map(function (t) { return { t: t.t, n: t.n }; }) }; }
    function total(sd, type) { var s = 0; sd.terms.forEach(function (t) { if (t.t === type) s += t.n; }); return s * sd.k; }
    function tidySide(sd) { var xs = 0, us = 0, nx = 0, nu = 0; sd.terms.forEach(function (t) { if (t.t === 'x') { xs += t.n; nx++; } else { us += t.n; nu++; } }); return nx <= 1 && nu <= 1 && (nx === 0 || xs !== 0) && (nu === 0 || us !== 0); }
    function fmtTerms(terms) {
      if (!terms.length) return '0';
      return terms.map(function (t, i) {
        var a = Math.abs(t.n), body = t.t === 'x' ? (a === 1 ? 'x' : a + 'x') : String(a);
        return i === 0 ? (t.n < 0 ? MINUS : '') + body : (t.n < 0 ? ' ' + MINUS + ' ' : ' + ') + body;
      }).join('');
    }
    function fmt(sd) { return sd.k !== 1 ? (sd.k < 0 ? MINUS + Math.abs(sd.k) : sd.k) + '(' + fmtTerms(sd.terms) + ')' : fmtTerms(sd.terms); }
    // add n tiles of a type to a side: an opposite tile already there makes zero pairs; returns the zero pairs made
    function addTo(sd, type, n) {
      var zp = 0, step = n < 0 ? -1 : 1;
      for (var i = 0; i < Math.abs(n); i++) {
        var opp = null, same = null;
        sd.terms.forEach(function (t) { if (t.t === type && !opp && t.n * step < 0) opp = t; if (t.t === type && !same && t.n * step > 0) same = t; });
        if (opp) { opp.n += step; zp++; if (!opp.n) sd.terms.splice(sd.terms.indexOf(opp), 1); }
        else if (same) same.n += step;
        else if (type === 'x') sd.terms.unshift({ t: type, n: step }); // x tiles are written first
        else sd.terms.push({ t: type, n: step });
      }
      return zp;
    }
    function combine(sd) {
      var xs = total({ k: 1, terms: sd.terms }, 'x'), us = total({ k: 1, terms: sd.terms }, '1'), zp = 0;
      var pos = { x: 0, '1': 0 }, neg = { x: 0, '1': 0 };
      sd.terms.forEach(function (t) { if (t.n > 0) pos[t.t] += t.n; else neg[t.t] -= t.n; });
      zp = Math.min(pos.x, neg.x) + Math.min(pos['1'], neg['1']);
      sd.terms = []; if (xs) sd.terms.push({ t: 'x', n: xs }); if (us) sd.terms.push({ t: '1', n: us });
      return zp;
    }
    var WHY = { '+x': ['add ', 'x', ' to both sides'], '-x': ['subtract ', 'x', ' from both sides'], '+1': ['add ', '', ' to both sides'], '-1': ['subtract ', '', ' from both sides'] };
    function whyOf(code, n, extra) {
      if (WHY[code]) { var w = WHY[code]; return w[0] + (w[1] ? (n === 1 ? 'x' : n + 'x') : n) + w[2]; }
      if (code === 'div') return 'divide both sides by ' + extra;
      if (code === 'neg') return 'take the opposite of both sides (× ' + MINUS + '1)';
      if (code === 'dist') return 'distribute: multiply each term in the brackets';
      if (code === 'comb') return 'combine like terms';
      return '';
    }
    function opts(cfg) { return cfg || {}; }
    // one move on a state {L, R}; returns { ok, note, zp, d } and changes the state only when ok
    function move(S, code, cfg) {
      var bal = opts(cfg).skin === 'balance', L = S.L, R = S.R;
      if (code === '+x' || code === '-x' || code === '+1' || code === '-1') {
        if (L.k !== 1 || R.k !== 1) return { ok: false, note: 'Remove the brackets first: distribute, or split both sides into equal groups.' };
        var type = code.slice(1) === 'x' ? 'x' : '1', n = code[0] === '-' ? -1 : 1;
        if (bal && (n > 0 || total(L, type) < 1 || total(R, type) < 1)) return { ok: false, note: n > 0 ? 'On a balance we only take things off here.' : 'There is no ' + (type === 'x' ? 'x' : '1') + ' on ' + (total(L, type) < 1 ? 'the left' : 'the right') + ' pan to take off. A pan cannot hold a negative amount: that is where the balance stops working.' };
        return { ok: true, zp: addTo(L, type, n) + addTo(R, type, n) };
      }
      if (code === 'comb') {
        if (tidySide(L) && tidySide(R)) return { ok: false, note: 'The like terms are already together.' };
        var z = 0; if (!tidySide(L)) z += L.k === 1 ? combine(L) : 0; if (!tidySide(R)) z += R.k === 1 ? combine(R) : 0;
        return { ok: true, zp: z };
      }
      if (code === 'dist') {
        if (L.k === 1 && R.k === 1) return { ok: false, note: 'There are no brackets to remove.' };
        [L, R].forEach(function (sd) { if (sd.k !== 1) { sd.terms.forEach(function (t) { t.n *= sd.k; }); sd.k = 1; } });
        return { ok: true, zp: 0 };
      }
      if (code === 'neg') {
        if (bal) return { ok: false, note: 'A balance cannot show opposites.' };
        [L, R].forEach(function (sd) { sd.terms.forEach(function (t) { t.n = -t.n; }); });
        return { ok: true, zp: 0 };
      }
      if (code === 'div') {
        var d = 0, B = L.k !== 1 ? L : R.k !== 1 ? R : null;
        if (B) {
          d = Math.abs(B.k); var O = B === L ? R : L;
          if (O.k % d === 0 && O.k !== 1) O.k /= d;
          else if (O.k !== 1 || O.terms.some(function (t) { return t.n % d; })) return { ok: false, note: 'The other side does not split into ' + d + ' equal groups.' };
          else O.terms.forEach(function (t) { t.n /= d; });
          if (B.k < 0) B.terms.forEach(function (t) { t.n = -t.n; });
          B.k = 1;
          return { ok: true, zp: 0, d: d };
        }
        if (!tidySide(L) || !tidySide(R)) return { ok: false, note: 'Combine like terms first.' };
        var lx = total(L, 'x'), rx = total(R, 'x');
        if (lx && rx) return { ok: false, note: 'Collect the x tiles on one side first.' };
        if (!lx && !rx) return { ok: false, note: 'There are no x tiles to split.' };
        d = Math.abs(lx || rx);
        if (d === 1) return { ok: false, note: 'There is only one x tile, so there is nothing to split.' };
        if (L.terms.concat(R.terms).some(function (t) { return t.n % d; })) return { ok: false, note: 'The tiles do not split into ' + d + ' equal groups yet. Deal with the units next to the x tiles first.' };
        L.terms.forEach(function (t) { t.n /= d; }); R.terms.forEach(function (t) { t.n /= d; });
        return { ok: true, zp: 0, d: d };
      }
      return { ok: false, note: '' };
    }
    function kindOf(L, R) {
      if (!tidySide(L) || !tidySide(R) || L.k !== 1 || R.k !== 1) return null;
      var lx = total(L, 'x'), rx = total(R, 'x'), lc = total(L, '1'), rc = total(R, '1');
      if (!lx && !rx) return lc === rc ? 'all' : 'none';
      if (lx === 1 && !lc && !rx) return 'one';
      if (rx === 1 && !rc && !lx) return 'one';
      return null;
    }
    // substitute a value for x in an expression string, for the check line
    function subst(str, v) {
      var vs = v < 0 ? '(' + MINUS + Math.abs(v) + ')' : String(v);
      return String(str).replace(/[−–]/g, '-').replace(/(\d+)x/g, function (_, c) { return c + (v < 0 ? vs : '(' + v + ')'); }).replace(/x/g, v < 0 ? vs : String(v)).replace(/-/g, MINUS).replace(/\s*([+−])\s*/g, ' $1 ').replace(/\(\s*−\s*/g, '(' + MINUS).replace(/^\s*−\s*/, MINUS);
    }
    function valueAt(sd, v) { return total(sd, 'x') * v + total(sd, '1'); }
    function run(cfg, ex) {
      cfg = opts(cfg); ex = ex || {};
      var S0 = { L: parseSide(cfg.left), R: parseSide(cfg.right) }, S = { L: clone(S0.L), R: clone(S0.R) };
      var lines = [{ eq: fmt(S.L) + ' = ' + fmt(S.R), why: '', code: null }], moves = [], zp = 0, refused = 0, last = null;
      (ex.moves || []).forEach(function (code) {
        var r = move(S, code, cfg);
        if (!r.ok) { refused++; last = r.note; return; }
        moves.push(code); zp += r.zp || 0; last = null;
        var eq = fmt(S.L) + ' = ' + fmt(S.R), top = lines[lines.length - 1];
        if (WHY[code] && top.code === code) { top.n++; top.eq = eq; top.why = whyOf(code, top.n); }
        else lines.push({ eq: eq, why: whyOf(code, 1, r.d), code: code, n: 1 });
      });
      var kind = kindOf(S.L, S.R), value = null;
      if (kind === 'one') value = total(S.L, 'x') === 1 ? total(S.R, '1') : total(S.L, '1');
      var st = { left: fmt(S.L), right: fmt(S.R), L: S.L, R: S.R, x: [total(S.L, 'x'), total(S.R, 'x')], c: [total(S.L, '1'), total(S.R, '1')],
        tidy: tidySide(S.L) && tidySide(S.R) && S.L.k === 1 && S.R.k === 1, solved: kind !== null, kind: kind, value: value,
        lines: lines.map(function (l) { return { eq: l.eq, why: l.why }; }), moves: moves, steps: lines.length - 1, zeroPairs: zp, refused: refused, note: last,
        start: { L: S0.L, R: S0.R, left: fmt(S0.L), right: fmt(S0.R) }, peeks: 0, log: [] };
      if (kind === 'one' && cfg.checkLine !== false) {
        var a = valueAt(S0.L, value), b = valueAt(S0.R, value), sx = function (n) { return n < 0 ? MINUS + Math.abs(n) : String(n); };
        st.check = 'Check x = ' + sx(value) + ': ' + subst(fmt(S0.L), value) + ' = ' + sx(a) + ' and ' + subst(fmt(S0.R), value) + ' = ' + sx(b) + (a === b ? ' ✓' : '');
      }
      return st;
    }
    function state(cfg, ex) { return run(cfg, ex); }
    state.parseSide = parseSide; state.fmt = fmt; state.total = total; state.tidy = tidySide; state.move = move; state.subst = subst; state.clone = clone;
    return state;
  })();

  /* ================= the component ================= */
  function el(tag, a, kids) {
    var e = document.createElement(tag);
    if (a) for (var k in a) { var v = a[k]; if (v == null || v === false) continue; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function spokenSide(sd) {
    var parts = [];
    sd.terms.forEach(function (t) { var a = Math.abs(t.n); parts.push(a + ' ' + (t.n < 0 ? 'negative ' : '') + (t.t === 'x' ? (a === 1 ? 'x tile' : 'x tiles') : (a === 1 ? 'unit tile' : 'unit tiles'))); });
    var s = parts.length ? parts.join(', ') : 'no tiles';
    return sd.k !== 1 ? Math.abs(sd.k) + ' equal groups, each with ' + s : s;
  }
  var LABEL = {
    '+x': ['+ x', 'add x to both sides'], '-x': [MINUS + ' x', 'subtract x from both sides'], '+1': ['+ 1', 'add 1 to both sides'], '-1': [MINUS + ' 1', 'subtract 1 from both sides'],
    'div': ['÷ Split', 'split both sides into equal groups'], 'neg': ['× ' + MINUS + '1', 'take the opposite of both sides'], 'dist': ['Distribute', 'remove the brackets'], 'comb': ['Combine', 'combine like terms']
  };

  var T = window.G23Tools = window.G23Tools || {};
  T.algtiles = function (cfg) {
    cfg = cfg || {};
    var still = !!cfg.still, locked = still, bal = cfg.skin === 'balance', subs = [], log = [], t0 = Date.now(), moves = [], flash = null, note = '';
    var S0 = { L: model.parseSide(cfg.left), R: model.parseSide(cfg.right) };
    var offered = cfg.moves || (bal ? ['-x', '-1', 'div'] : (function () {
      var m = ['+x', '-x', '+1', '-1', 'div', 'neg'];
      if (S0.L.k !== 1 || S0.R.k !== 1) m.push('dist');
      if (!model.tidy(S0.L) || !model.tidy(S0.R)) m.push('comb');
      return m;
    })());
    var maxLines = cfg.maxLines || 4;
    function cur() { return model(cfg, { moves: moves }); }
    function get() { var st = cur(); st.log = log.slice(); st.note = note || null; return st; }

    var root = el('div', { 'class': 'at' + (bal ? ' at-bal' : '') + (still ? ' at-still' : ''), role: still ? 'img' : 'group' });
    var mat = el('div', { 'class': 'at-mat' }), sideN = { L: el('div', { 'class': 'at-side at-l' }), R: el('div', { 'class': 'at-side at-r' }) };
    var mid = el('div', { 'class': 'at-mid', 'aria-hidden': 'true', text: bal ? '' : '=' });
    if (bal) mat.appendChild(el('div', { 'class': 'at-beam', 'aria-hidden': 'true' }));
    mat.appendChild(sideN.L); mat.appendChild(mid); mat.appendChild(sideN.R);
    root.appendChild(mat);
    var strip = null, noteN = null, live = null, btns = {}, undoB, resetB, actRow;
    if (!still) {
      if (cfg.lines !== false) { strip = el('ol', { 'class': 'at-lines', 'aria-label': 'The algebra so far' }); root.appendChild(strip); }
      noteN = el('div', { 'class': 'at-note', 'aria-hidden': 'true' }); root.appendChild(noteN);
      live = el('div', { 'class': 'at-sr', 'aria-live': 'polite', role: 'status' }); root.appendChild(live);
      var row1 = el('div', { 'class': 'at-row' }), row2 = el('div', { 'class': 'at-row' });
      offered.forEach(function (code) {
        if (!LABEL[code]) return;
        var lab = LABEL[code], txt = bal ? { '-x': 'Take x off', '-1': 'Take 1 off', div: '÷ Split' }[code] || lab[0] : lab[0];
        var b = el('button', { type: 'button', 'class': 'at-btn at-b' + code.replace(/[^a-z0-9]/g, function (c) { return c === '+' ? 'p' : c === '-' ? 'm' : ''; }), 'data-k': code, 'aria-label': lab[1], title: lab[1],
          onclick: function () { act(code); } }, [el('span', { 'class': 'at-bt', text: txt }), /[+-]/.test(code[0]) ? el('small', { text: bal ? 'both pans' : 'both sides' }) : null]);
        btns[code] = b; (/[+-]/.test(code[0]) ? row1 : row2).appendChild(b);
      });
      undoB = el('button', { type: 'button', 'class': 'at-btn at-undo', 'aria-label': 'Undo the last move', onclick: undo }, [el('span', { 'class': 'at-bt', text: '↶ Undo' })]);
      resetB = el('button', { type: 'button', 'class': 'at-btn at-undo', 'aria-label': 'Start again', onclick: reset }, [el('span', { 'class': 'at-bt', text: '⟲ Again' })]);
      row2.appendChild(undoB); row2.appendChild(resetB);
      actRow = el('div', { 'class': 'at-moves' }, [row1, row2]);
      root.appendChild(actRow);
    }

    function logIt(e) { e.ms = Date.now() - t0; log.push(e); if (log.length > 200) log.shift(); }
    function act(code) {
      if (locked) return;
      var before = cur(), S = { L: model.clone(before.L), R: model.clone(before.R) }, r = model.move(S, code, cfg);
      if (!r.ok) { note = r.note; logIt({ a: 'refused', m: code }); paint(); return; }
      // the zero pairs this move made, to show them disappearing
      flash = null;
      if (/^[+-]/.test(code)) {
        var type = code.slice(1) === 'x' ? 'x' : '1', sg = code[0] === '-' ? -1 : 1;
        flash = {};
        ['L', 'R'].forEach(function (sd) { var had = before[sd].terms.some(function (t) { return t.t === type && t.n * sg < 0; }); if (had) flash[sd] = { t: type, n: sg }; });
      }
      moves.push(code); note = ''; logIt({ a: 'move', m: code, zp: r.zp || 0 }); changed();
    }
    function undo() { if (locked || !moves.length) return; moves.pop(); note = ''; flash = null; logIt({ a: 'undo' }); changed(); }
    function reset() { if (locked || !moves.length) return; moves = []; note = ''; flash = null; logIt({ a: 'reset' }); changed(); }
    function changed() { paint(); var st = get(); subs.forEach(function (f) { f(st); }); }

    function tile(t, neg, extra) {
      var isX = t === 'x';
      return el('span', { 'class': 'at-t ' + (isX ? 'at-x' : 'at-u') + (neg ? ' at-neg' : '') + (extra ? ' ' + extra : ''), 'aria-hidden': 'true', text: isX ? (neg ? MINUS + 'x' : 'x') : (neg ? MINUS : '+') });
    }
    function drawSide(sd, node, fl) {
      node.innerHTML = '';
      var groups = Math.abs(sd.k), wrap = node;
      for (var g = 0; g < groups; g++) {
        var box = groups > 1 ? el('span', { 'class': 'at-grp' }) : null, host = box || wrap;
        var xs = el('span', { 'class': 'at-xs' }), us = el('span', { 'class': 'at-us' });
        sd.terms.forEach(function (t) { var neg = (t.n < 0) !== (sd.k < 0); for (var i = 0; i < Math.abs(t.n); i++) (t.t === 'x' ? xs : us).appendChild(tile(t.t, neg)); });
        if (fl && g === 0) { var gone = el('span', { 'class': 'at-pair' }, [tile(fl.t, fl.n > 0, 'at-gone'), tile(fl.t, fl.n < 0, 'at-gone')]); (fl.t === 'x' ? xs : us).appendChild(gone); }
        if (xs.children.length) host.appendChild(xs);
        if (us.children.length) host.appendChild(us);
        if (!xs.children.length && !us.children.length) host.appendChild(el('span', { 'class': 'at-zero', text: '0' }));
        if (box) wrap.appendChild(box);
      }
      node.setAttribute('aria-label', spokenSide(sd));
    }
    function paint() {
      var st = cur();
      drawSide(st.L, sideN.L, flash && flash.L); drawSide(st.R, sideN.R, flash && flash.R);
      root.classList.toggle('at-done', !!st.solved && !still);
      if (still) { root.setAttribute('aria-label', 'Algebra tiles: ' + st.left + ' = ' + st.right + '. Left: ' + spokenSide(st.L) + '. Right: ' + spokenSide(st.R) + '.'); return; }
      root.setAttribute('aria-label', bal ? 'Balance with tiles' : 'Algebra tiles');
      if (strip) {
        strip.innerHTML = '';
        var L = st.lines.slice(-maxLines), off = st.lines.length - L.length;
        L.forEach(function (l, i) { strip.appendChild(el('li', { 'class': 'at-li' + (i + off === st.lines.length - 1 ? ' at-cur' : ''), value: String(i + off + 1) }, [el('span', { 'class': 'at-eqn', text: l.eq }), el('span', { 'class': 'at-why', text: l.why || (i + off === 0 ? 'the equation' : '') })])); });
        if (st.check) strip.appendChild(el('li', { 'class': 'at-li at-chk' }, [el('span', { 'class': 'at-eqn', text: st.check })]));
      }
      var msg = note;
      if (!msg) {
        if (st.kind === 'one') msg = 'x is on its own: x = ' + (st.value < 0 ? MINUS + Math.abs(st.value) : st.value) + '.';
        else if (st.kind === 'none') msg = 'No x tiles are left and ' + st.left + ' = ' + st.right + ' is false, whatever x is.';
        else if (st.kind === 'all') msg = 'No x tiles are left and ' + st.left + ' = ' + st.right + ' is true, whatever x is.';
        else if (bal) msg = 'The pans stay level: whatever you take off one pan, you take off the other.';
        else msg = 'Every move is made to both sides. Aim for one x on its own.';
      }
      noteN.textContent = msg; noteN.classList.toggle('at-warn', !!note);
      live.textContent = st.left + ' = ' + st.right + '. ' + msg;
      Object.keys(btns).forEach(function (k) { btns[k].disabled = locked; });
      undoB.disabled = locked || !moves.length; resetB.disabled = locked || !moves.length;
      actRow.hidden = locked;
      flash = null;
    }
    paint();
    return {
      node: root, get: get, onChange: function (f) { subs.push(f); },
      set: function (s) { s = s || {}; moves = (s.moves || []).filter(function () { return true; }); var st = model(cfg, { moves: moves }); moves = st.moves.slice(); note = ''; flash = null; if (!still) logIt({ a: 'set' }); changed(); },
      lock: function () { locked = true; paint(); }
    };
  };
  T.algtiles.state = model;

  /* still picture: G23Fig.algtiles(left, right, opts) or G23Fig.algtiles({ left, right, ... }) -> HTML string */
  var F = window.G23Fig = window.G23Fig || {};
  F.algtiles = function (a, b, o) {
    var c = {}, k, src = a && typeof a === 'object' ? a : o || {};
    for (k in src) c[k] = src[k];
    if (src !== a) { c.left = a; c.right = b; }
    c.still = true;
    return T.algtiles(c).node.outerHTML;
  };
})();
