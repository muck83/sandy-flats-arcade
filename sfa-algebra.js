/* Sandy Flats: algebra manipulatives for Unit 4 (homework and slides).

   SFA_ALG.balance(T, o, U)  The balance scale. An equation is two pans of algebra tiles (x tiles, 1 tiles, red negative
             tiles, bags for brackets). The student chooses a move (add, subtract, multiply or divide, always on BOTH
             sides) and watches it happen to the tiles: new tiles drop onto both pans, zero pairs pop, a ÷ 3 splits each
             pan into 3 equal rows and keeps one, opening a bracket bursts the bags. Every move writes a line of working.
             Tap one tile on its own and the scale tips: "whatever you do to one side, do to the other".
             It ends at x = a number (one solution), a true statement such as 6 = 6 (infinitely many) or a false one
             such as 1 = −3 (no solution). With classify: true the student then says which kind it is.
             { k: 'balance', q, eq: '3(x + 2) = x + 10', classify: true, dec: true (show decimals), hint, why }
             mode: 'test' gives an x slider instead of moves: every x tile shows the number, and the scale tips unless
             both sides are equal. goal: 'find' (find the x that balances it) or 'decide' (try 4 values, then classify).
   SFA_ALG.clue(T, o, U)     The clue checker. Drag a point on a coordinate plane. Each equation (clue) shows the
             substitution live: 6(4) + 3(12) = 24 + 36 = 60 ✓. Points that work leave a dot, so the line of answers
             appears. mode 'find': find n points for clue A (then the whole line appears: infinitely many). mode 'meet':
             find the one point that makes every clue true (the solution of the system).
             { k: 'clue', q, mode: 'find' | 'meet', n, clues: [{ a, b, c } (ax + by = c) or { m, b, y: 1 } (y = mx + b)],
               x: [0, 12], y: [0, 24], xl, yl, start: [x, y], show: [0, 1] (lines drawn from the start), ans: [x, y] }
   SFA_ALG.scale(host, opts) is the bare scale for the slides (slides/deck.js), with the same moves.

   Colours follow VISUALS.md: the point you drag is amber with a dark edge (adjustable); clue A is blue (#1D4ED8),
   clue B orange (#C2410C), and each has a letter, so colour is never the only cue. True is teal with ✓, false red
   with ✗. Tiles: x is blue with "x" on it, 1 is slate with "1", negative tiles are pale red with a minus sign. */
(function () {
  'use strict';
  var COL = { ink: '#1B1A22', paper: '#FBF8EE', grid: '#E6DFCB', major: '#C9BEA2', A: '#1D4ED8', B: '#C2410C', drag: '#D97706', handle: '#FFD86B', handleEdge: '#8A6410', both: '#6D28D9', yes: '#0F766E', no: '#B3261E', tick: '#55505F' };
  var NS = 'http://www.w3.org/2000/svg';

  /* ---------- rational numbers ---------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function Q(n, d) { d = d == null ? 1 : d; if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); return { n: n / g, d: d / g }; }
  function qa(a, b) { return Q(a.n * b.d + b.n * a.d, a.d * b.d); }
  function qs(a, b) { return Q(a.n * b.d - b.n * a.d, a.d * b.d); }
  function qm(a, b) { return Q(a.n * b.n, a.d * b.d); }
  function qd(a, b) { return Q(a.n * b.d, a.d * b.n); }
  function qz(a) { return a.n === 0; }
  function qeq(a, b) { return a.n === b.n && a.d === b.d; }
  function qv(a) { return a.n / a.d; }
  function qabs(a) { return Q(Math.abs(a.n), a.d); }
  function qint(a) { return a.d === 1; }
  function qparse(s) {
    s = String(s).trim().replace(/−/g, '-');
    var m = /^(-?)(\d+)\/(\d+)$/.exec(s); if (m) return +m[3] ? Q((m[1] ? -1 : 1) * +m[2], +m[3]) : null;
    m = /^(-?)(\d*)\.?(\d*)$/.exec(s); if (!m || (m[2] === '' && m[3] === '')) return null;
    var f = m[3] || '', d = Math.pow(10, f.length); return Q((m[1] ? -1 : 1) * (+(m[2] || 0) * d + +(f || 0)), d);
  }
  function term10(d) { while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1; }
  function qtxt(a, dec) {
    var neg = a.n < 0, n = Math.abs(a.n), s;
    if (a.d === 1) s = String(n); else if (dec && term10(a.d)) s = String(+(n / a.d).toFixed(6)); else s = n + '/' + a.d;
    return (neg ? '−' : '') + s;
  }
  function qhtml(a, dec) {
    if (a.d === 1 || (dec && term10(a.d))) return qtxt(a, dec);
    return (a.n < 0 ? '−' : '') + '<span class="afr"><i>' + Math.abs(a.n) + '</i><i>' + a.d + '</i></span>';
  }

  /* ---------- expressions: a side is a list of terms { k: 'x' | 'c' | 'g', q, in } ---------- */
  function parseSide(s) {
    var p = { s: String(s).replace(/−/g, '-').replace(/[·×]/g, '').replace(/\s+/g, ''), i: 0 }, out = list(p);
    if (p.i !== p.s.length) throw new Error('Cannot read ' + s);
    return out;
    function list(p) {
      var out = [];
      while (p.i < p.s.length && p.s[p.i] !== ')') {
        var sg = 1, any = false; while (p.s[p.i] === '+' || p.s[p.i] === '-') { if (p.s[p.i] === '-') sg = -sg; p.i++; any = true; }
        if (!any && out.length) throw new Error('Cannot read ' + p.s);
        var t = term(p); if (!t) throw new Error('Cannot read ' + p.s); t.q = qm(t.q, Q(sg)); out.push(t);
      }
      return out;
    }
    function over(p, q) { var m = /^\/(\d+)/.exec(p.s.slice(p.i)); if (m) { p.i += m[0].length; return qd(q, Q(+m[1])); } return q; }
    function term(p) {
      var m = /^(\d+\.?\d*|\.\d+)(\/\d+)?/.exec(p.s.slice(p.i)), co = null;
      if (m) { co = qparse(m[0]); p.i += m[0].length; }
      var ch = p.s[p.i];
      if (ch === 'x') { p.i++; return { k: 'x', q: over(p, co || Q(1)) }; }
      if (ch === '(') { p.i++; var inner = list(p); if (p.s[p.i] !== ')') throw new Error('Missing )'); p.i++; return { k: 'g', q: over(p, co || Q(1)), in: inner }; }
      return co ? { k: 'c', q: co } : null;
    }
  }
  function parseEq(s) { var h = String(s).split('='); if (h.length !== 2) throw new Error('Not an equation: ' + s); return { L: parseSide(h[0]), R: parseSide(h[1]) }; }
  function cp(l) { return l.map(function (t) { var c = { k: t.k, q: t.q }; if (t.in) c.in = cp(t.in); return c; }); }
  function cpS(S) { return { L: cp(S.L), R: cp(S.R) }; }

  // as text or html; neg = minus sign; nw marks the terms a move just added
  function side(l, dec, html) {
    if (!l.length) return '0';
    return l.map(function (t, i) {
      var neg = t.q.n < 0, a = qabs(t.q), one = qeq(a, Q(1)), num = html ? qhtml(a, dec) : qtxt(a, dec), s;
      if (t.k === 'x') s = (one ? '' : num) + 'x';
      else if (t.k === 'c') s = num;
      else s = (one ? '' : num) + '(' + side(t.in, dec, html) + ')';
      s = (i ? (neg ? ' − ' : ' + ') : (neg ? '−' : '')) + s;
      return html && t.nw ? '<span class="anw">' + s + '</span>' : s;
    }).join('');
  }
  function eqHtml(S, dec) { return side(S.L, dec, true) + ' = ' + side(S.R, dec, true); }
  function eqTxt(S, dec) { return side(S.L, dec) + ' = ' + side(S.R, dec); }
  // put a number in for x: 3(4) + 5
  function subst(l, v, dec) {
    if (!l.length) return '0';
    var vt = qtxt(v, dec);
    return l.map(function (t, i) {
      var neg = t.q.n < 0, a = qabs(t.q), one = qeq(a, Q(1)), num = qtxt(a, dec), s;
      if (t.k === 'x') s = one ? (v.n < 0 || i || neg ? '(' + vt + ')' : vt) : num + '(' + vt + ')';
      else if (t.k === 'c') s = num;
      else s = (one ? '' : num) + '(' + subst(t.in, v, dec) + ')';
      return (i ? (neg ? ' − ' : ' + ') : (neg ? '−' : '')) + s;
    }).join('');
  }
  function ev(l, v) { return l.reduce(function (s, t) { return qa(s, t.k === 'x' ? qm(t.q, v) : t.k === 'c' ? t.q : qm(t.q, ev(t.in, v))); }, Q(0)); }
  // L − R = A x + B tells how many solutions the equation has
  function kind(S) { var f0 = qs(ev(S.L, Q(0)), ev(S.R, Q(0))), f1 = qs(ev(S.L, Q(1)), ev(S.R, Q(1))), A = qs(f1, f0); return qz(A) ? (qz(f0) ? { k: 'inf' } : { k: 'none' }) : { k: 'one', v: qd(qm(f0, Q(-1)), A) }; }

  /* ---------- moves ---------- */
  function addTerm(l, t) { var c = cp(l); c.push({ k: t.k, q: t.q, nw: true }); return c; }
  // a term a move just added joins the like term already there (and a zero disappears)
  function settle(l) {
    var out = cp(l.filter(function (t) { return !t.nw; })), merge = [];
    l.forEach(function (t, i) {
      if (!t.nw) return;
      var j = -1; out.forEach(function (u, k) { if (u.k === t.k && t.k !== 'g') j = k; });
      if (j < 0) { out.push({ k: t.k, q: t.q }); return; }
      merge.push({ into: j, from: i }); out[j] = { k: t.k, q: qa(out[j].q, t.q) };
    });
    return out.filter(function (t) { return !qz(t.q); });
  }
  function collect(l) {
    var g = l.filter(function (t) { return t.k === 'g'; }), x = Q(0), c = Q(0), hx = false, hc = false;
    l.forEach(function (t) { if (t.k === 'x') { x = qa(x, t.q); hx = true; } if (t.k === 'c') { c = qa(c, t.q); hc = true; } });
    var out = cp(g); if (hx && !qz(x)) out.push({ k: 'x', q: x }); if (hc && !qz(c)) out.push({ k: 'c', q: c });
    return out;
  }
  function needsCollect(l) { var nx = 0, nc = 0; l.forEach(function (t) { if (t.k === 'x') nx++; if (t.k === 'c') nc++; }); return nx > 1 || nc > 1 || l.some(function (t) { return t.k !== 'g' && qz(t.q); }); }
  function expand(l) {
    var out = [];
    l.forEach(function (t) {
      if (t.k !== 'g') { out.push({ k: t.k, q: t.q }); return; }
      t.in.forEach(function (u) { var n = { k: u.k, q: qm(t.q, u.q) }; if (u.in) n.in = cp(u.in); out.push(n); });
    });
    return unwrap(out).filter(function (t) { return !qz(t.q); });
  }
  function unwrap(l) { var out = []; l.forEach(function (t) { if (t.k === 'g' && qeq(t.q, Q(1))) out = out.concat(cp(t.in)); else out.push(t); }); return out; }
  function times(l, q) { return unwrap(l.map(function (t) { var n = { k: t.k, q: qm(t.q, q) }; if (t.in) n.in = cp(t.in); return n; })); }
  function hasG(S) { return S.L.concat(S.R).some(function (t) { return t.k === 'g'; }); }
  function xc(l) { return l.reduce(function (s, t) { return t.k === 'x' ? qa(s, t.q) : s; }, Q(0)); }
  function cc(l) { return l.reduce(function (s, t) { return t.k === 'c' ? qa(s, t.q) : s; }, Q(0)); }
  function lcmDen(S) { var m = 1; S.L.concat(S.R).forEach(function f(t) { m = m * t.q.d / gcd(m, t.q.d); if (t.in) t.in.forEach(f); }); return m; }
  // where the solving has got to
  function status(S) {
    if (hasG(S) || needsCollect(S.L) || needsCollect(S.R)) return null;
    var xl = xc(S.L), xr = xc(S.R);
    if (qz(xl) && qz(xr)) return { end: qeq(cc(S.L), cc(S.R)) ? 'inf' : 'none' };
    function lone(a, b) { return a.length === 1 && a[0].k === 'x' && qeq(a[0].q, Q(1)) && b.every(function (t) { return t.k === 'c'; }); }
    if (lone(S.L, S.R)) return { end: 'one', v: cc(S.R) };
    if (lone(S.R, S.L)) return { end: 'one', v: cc(S.L) };
    return null;
  }
  // the next sensible move, as a hint and as a move the widget can do for you
  function next(S, dec) {
    if (hasG(S)) return { op: 'open', say: 'Open the brackets: multiply each term inside by the number in front.' };
    var sides = [['L', 'left'], ['R', 'right']];
    for (var i = 0; i < 2; i++) if (needsCollect(S[sides[i][0]])) return { op: 'collect', say: 'Collect the like terms on the ' + sides[i][1] + ': x terms together, numbers together.' };
    var m = lcmDen(S);
    if (m > 1 && dec && term10(m)) { var p10 = 10; while (p10 % m) p10 *= 10; m = p10; }
    if (m > 1) return { op: 'mul', v: Q(m), say: 'Clear the ' + (dec && term10(m) ? 'decimals' : 'fractions') + ': multiply both sides by ' + m + '.' };
    var xl = xc(S.L), xr = xc(S.R), cl = cc(S.L), cr = cc(S.R);
    if (!qz(xl) && !qz(xr)) { var small = qv(xl) <= qv(xr) ? xl : xr; return { op: small.n < 0 ? 'add' : 'sub', v: { k: 'x', q: qabs(small) }, say: 'There is x on both sides. ' + (small.n < 0 ? 'Add ' : 'Subtract ') + side([{ k: 'x', q: qabs(small) }], dec) + (small.n < 0 ? ' to' : ' from') + ' both sides.' }; }
    if (qz(xl) && qz(xr)) return null;
    var onL = !qz(xl), k = onL ? cl : cr, co = onL ? xl : xr;
    if (!qz(k)) return { op: k.n > 0 ? 'sub' : 'add', v: { k: 'c', q: qabs(k) }, say: 'Undo the ' + (k.n > 0 ? '+ ' : '− ') + qtxt(qabs(k), dec) + ': ' + (k.n > 0 ? 'subtract ' : 'add ') + qtxt(qabs(k), dec) + (k.n > 0 ? ' from' : ' to') + ' both sides.' };
    if (!qeq(co, Q(1))) return { op: 'div', v: co, say: 'x is multiplied by ' + qtxt(co, dec) + '. Divide both sides by ' + qtxt(co, dec) + '.' };
    return null;
  }

  /* ---------- styles ---------- */
  var CSS = [
    '.alg{display:grid;grid-template-columns:minmax(0,520px) minmax(300px,1fr);grid-template-areas:"a b" "c b";grid-template-rows:auto 1fr;gap:12px 20px;align-items:start;width:100%}.alg>.aleft{grid-area:a}.alg>.acol{grid-area:b}.alg>.ahist{grid-area:c}',
    '.alg .acol{display:flex;flex-direction:column;gap:10px;min-width:0}.alg .acol .hwrow{margin-top:2px}.alg .acol .hwfb{margin:0}',
    '.alg .aleft{display:flex;flex-direction:column;gap:6px;min-width:0}',
    '.asc{position:relative;width:100%;overflow:hidden}.asc .ain{position:absolute;left:0;top:0;width:520px;height:300px;transform-origin:0 0}',
    '.asc .apost{position:absolute;left:255px;top:70px;width:10px;height:200px;background:var(--bstr,#8C86A0);border-radius:4px}',
    '.asc .abase{position:absolute;left:190px;top:266px;width:140px;height:18px;background:var(--bstr,#8C86A0);border-radius:10px 10px 4px 4px}',
    '.asc .abeam{position:absolute;left:96px;top:64px;width:328px;height:12px;border-radius:6px;background:var(--bbeam,#C9C2DA);transition:transform .7s cubic-bezier(.3,1.5,.5,1)}',
    '.asc .aknob{position:absolute;left:250px;top:60px;width:20px;height:20px;border-radius:50%;background:var(--bstr,#8C86A0);border:3px solid var(--bbeam,#C9C2DA)}',
    '.asc .apan{position:absolute;width:210px;height:186px;transition:top .7s cubic-bezier(.3,1.5,.5,1)}',
    '.asc .apan svg{position:absolute;left:0;top:0;width:210px;height:44px;overflow:visible}',
    '.asc .atray{position:absolute;left:0;top:42px;width:210px;height:144px;border-radius:6px 6px 60px 60px/6px 6px 22px 22px;background:' + COL.paper + ';border:3px solid var(--bbeam,#C9C2DA);border-top-width:0;display:flex;flex-wrap:wrap-reverse;align-content:flex-start;justify-content:center;align-items:flex-end;gap:4px;padding:8px 8px 14px;box-sizing:border-box}',
    '.asc .atray.split{flex-direction:column-reverse;flex-wrap:nowrap;align-items:center;justify-content:flex-start;gap:3px;padding-top:4px}',
    '.asc .arow{display:flex;gap:3px;justify-content:center;align-items:flex-end;padding:2px 6px;border-radius:8px;border:2px dashed transparent}',
    '.asc .arow.keep{border-color:' + COL.yes + ';background:rgba(15,118,110,.08)}.asc .arow.gone{opacity:.18;transition:opacity .6s}',
    '.at{flex:none;box-sizing:border-box;display:flex;align-items:center;justify-content:center;font:700 13px "IBM Plex Mono",monospace;border-radius:4px;user-select:none;-webkit-user-select:none;cursor:pointer}',
    '.at.ax{width:22px;height:46px;background:' + COL.A + ';color:#fff;border:2px solid #10307f}',
    '.at.a1{width:22px;height:22px;background:#475569;color:#fff;border:2px solid #1e293b;font-size:11px}',
    '.at.neg{background:#FDE2E1;color:' + COL.no + ';border:2px solid ' + COL.no + '}',
    '.at.chip{width:auto;min-width:34px;padding:0 7px;font-size:15px;height:44px}.at.chip.a1{height:30px}',
    '.at.val{font-size:12px;letter-spacing:-.04em}',
    '.abag{display:flex;flex-wrap:wrap;gap:3px;align-items:flex-end;justify-content:center;border:2px dashed #6B6680;border-radius:10px;padding:3px 4px;position:relative;max-width:190px;margin-top:15px}',
    '.abag .alab{position:absolute;left:-2px;top:-14px;font:700 12px "IBM Plex Mono",monospace;color:#3E3A4C;background:' + COL.paper + ';padding:0 3px;border-radius:4px;white-space:nowrap}',
    '.asc .aeqs{position:absolute;left:0;right:0;top:0;display:flex;justify-content:space-between;pointer-events:none}',
    '.aeq{font:600 24px "Bricolage Grotesque",system-ui,sans-serif;text-align:center;line-height:1.3;min-height:1.4em;letter-spacing:.01em}',
    '.aeq .q{color:var(--marquee,#ffc94a);padding:0 .25em}',
    '.afr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;font-size:.72em;line-height:1.02;margin:0 1px}.afr i{font-style:normal;display:block;padding:0 2px}.afr i:first-child{border-bottom:1.5px solid currentColor}',
    '.afrac{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.1;margin:0 2px}.afrac>span{display:block;padding:0 3px}.afrac>span:first-child{border-bottom:2px solid currentColor}',
    '.anw{color:var(--marquee,#ffc94a);background:rgba(255,201,74,.14);border-radius:5px;padding:0 2px}',
    '.amv{display:flex;flex-direction:column;gap:8px;padding:10px 12px;border:2px solid var(--line,#3A3550);border-radius:14px;background:var(--panel2,#24202F)}',
    '.amv .ah{font:700 12px var(--ui,sans-serif);letter-spacing:.12em;text-transform:uppercase;color:var(--muted,#aaa)}',
    '.amv .aops{display:flex;gap:6px;flex-wrap:wrap}',
    '.amv .aop{font:700 16px var(--ui,sans-serif);padding:8px 12px;border-radius:12px;border:2px solid var(--line,#555);background:var(--panel,#1B1824);color:var(--ink,#fff);cursor:pointer;min-width:52px}',
    '.amv .aop[aria-pressed="true"]{background:var(--marquee,#ffc94a);border-color:var(--marquee,#ffc94a);color:#231800}',
    '.amv .aop:disabled{opacity:.4;cursor:default}',
    '.amv .ado{display:flex;gap:8px;align-items:center;flex-wrap:wrap}',
    '.amv input{font:600 19px "IBM Plex Mono",monospace;width:96px;padding:8px;border-radius:12px;border:2px solid var(--line,#555);background:#0E0C14;color:var(--ink,#fff);text-align:center}',
    '.amv input:focus{border-color:var(--marquee,#ffc94a);outline:none}',
    '.amv .asm{font:600 13px var(--ui,sans-serif);padding:6px 11px;border-radius:999px;border:2px solid var(--line,#555);background:transparent;color:var(--ink,#fff);cursor:pointer}',
    '.amv .asm:disabled{opacity:.35;cursor:default}.amv .asm.go{border-color:var(--teal,#5CE0B8)}',
    '.ahist{list-style:none;margin:0;padding:8px 10px;border:2px solid var(--line,#3A3550);border-radius:14px;max-height:190px;overflow:auto;display:flex;flex-direction:column;gap:2px;font:600 17px "Bricolage Grotesque",system-ui,sans-serif}',
    '.ahist li{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:3px 4px;border-radius:8px}',
    '.ahist li .m{font:600 12.5px var(--ui,sans-serif);color:var(--muted,#aaa);white-space:nowrap;text-align:right}',
    '.ahist li.mid{opacity:.8;font-size:15px}.ahist li.now{background:rgba(255,201,74,.10)}',
    '.ahist li.chk{font:600 14px var(--ui,sans-serif);color:#5fd3b8}.ahist li.chk.bad{color:#ff8a80}',
    '.acls{display:flex;flex-direction:column;gap:8px;padding:10px 12px;border:2px solid var(--marquee,#ffc94a);border-radius:14px}',
    '.acls .ab{display:flex;gap:6px;flex-wrap:wrap}',
    '.acls button{font:700 15px var(--ui,sans-serif);padding:9px 13px;border-radius:12px;border:2px solid var(--line,#555);background:var(--panel2,#24202F);color:var(--ink,#fff);cursor:pointer}',
    '.acls button.yes{border-color:#5fd3b8;color:#5fd3b8}.acls button.no{border-color:#ff8a80;color:#ff8a80;opacity:.6}',
    '.aend{font:700 15px var(--ui,sans-serif);padding:8px 12px;border-radius:12px;border:2px solid #6D28D9;background:rgba(109,40,217,.15)}',
    '.atest{display:flex;flex-direction:column;gap:6px}.atest .arow2{display:flex;gap:10px;align-items:center}',
    '.atest input[type=range]{flex:1;accent-color:' + COL.drag + ';height:30px;min-width:150px}',
    '.atest .axv{font:700 22px "IBM Plex Mono",monospace;min-width:5.2em;color:var(--marquee,#ffc94a)}',
    '.atest .ard{font:600 15px var(--ui,sans-serif);line-height:1.45;padding:8px 10px;border-radius:12px;border:2px solid var(--line,#555)}',
    '.atest .ard.yes{border-color:#5fd3b8}.atest .ard.no{border-color:#ff8a80}.atest .ard b.y{color:#5fd3b8}.atest .ard b.n{color:#ff8a80}',
    '.atried{font-size:13px;color:var(--muted,#aaa)}.atried i{font-style:normal;display:inline-block;padding:1px 7px;border-radius:999px;border:1.5px solid var(--line,#555);margin:2px 3px 0 0}.atried i.y{border-color:#5fd3b8;color:#5fd3b8}',
    '@keyframes adrop{0%{transform:translateY(-70px);opacity:0}70%{transform:translateY(4px);opacity:1}100%{transform:none}}.at.drop,.abag.drop{animation:adrop .55s ease-out both}',
    '@keyframes azap{0%{transform:scale(1)}40%{transform:scale(1.25);box-shadow:0 0 0 4px #ffd86b}100%{transform:scale(0);opacity:0}}.at.zap{animation:azap .6s ease-in .1s both}',
    '@keyframes aburst{0%{transform:scale(1)}50%{transform:scale(1.12);border-color:#D97706}100%{transform:scale(1.25);opacity:0}}.abag.burst{animation:aburst .6s ease-in both}',
    '@keyframes apulse{0%{box-shadow:0 0 0 0 rgba(255,216,107,.9)}100%{box-shadow:0 0 0 10px rgba(255,216,107,0)}}.at.pulse{animation:apulse .7s ease-out 1}',
    '@keyframes alift{0%{transform:none}30%{transform:translateY(-28px) rotate(-8deg)}100%{transform:translateY(-28px) rotate(-8deg);opacity:.35}}.at.lift{animation:alift .5s ease-out both}',
    /* clue checker */
    '.clu{display:grid;grid-template-columns:minmax(0,440px) minmax(300px,1fr);gap:12px 20px;align-items:start;width:100%}',
    '.clu>svg{width:100%;max-width:min(440px,calc((100vh - 160px) * var(--ar)));max-width:min(440px,calc((100svh - 160px) * var(--ar)));height:auto;background:' + COL.paper + ';border-radius:12px;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab}',
    '.clu>svg:active{cursor:grabbing}.clu>svg:focus-visible{outline:3px solid var(--marquee,#ffc94a)}',
    '.clu .ccol{display:flex;flex-direction:column;gap:9px;min-width:0}.clu .ccol .hwrow{margin-top:2px}.clu .ccol .hwfb{margin:0}',
    '.clu .cpt{font:700 22px "IBM Plex Mono",monospace;color:var(--marquee,#ffc94a)}',
    '.clu .crow{border:2px solid var(--line,#555);border-radius:12px;padding:8px 11px;font-size:15px;line-height:1.45;background:var(--panel2,#24202F)}',
    '.clu .crow.yes{border-color:#5fd3b8}.clu .crow.no{border-color:#ff8a80}',
    '.clu .crow .ce{font:700 18px "Bricolage Grotesque",system-ui,sans-serif}.clu .crow .cs{font:600 15px "IBM Plex Mono",monospace;display:block;margin-top:2px}',
    '.clu .crow b.y{color:#5fd3b8}.clu .crow b.n{color:#ff8a80}',
    '.clu .ctag{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:7px;color:#fff;font:800 14px var(--ui,sans-serif);margin-right:6px;vertical-align:2px}',
    '.clu .cfound{font-size:13.5px;color:var(--muted,#aaa)}.clu .cfound i{font-style:normal;display:inline-block;padding:1px 8px;border-radius:999px;border:1.5px solid #5fd3b8;color:#5fd3b8;margin:2px 4px 0 0}',
    '.clu .cmsg{border:2px solid #6D28D9;background:rgba(109,40,217,.15);border-radius:12px;padding:8px 11px;font-size:15px;line-height:1.4}',
    '@keyframes cdraw{from{stroke-dashoffset:var(--len)}to{stroke-dashoffset:0}}.clu .cline{animation:cdraw 1.1s ease-out both}',
    '@keyframes cpop{0%{r:3}60%{r:9}100%{r:5.5}}.clu .cdot{animation:cpop .35s ease-out both}',
    '@keyframes cring{0%{r:10;opacity:1}100%{r:30;opacity:0}}.clu .cring{animation:cring 1s ease-out 3}',
    '@media (max-width:699px){.alg,.clu{grid-template-columns:minmax(0,1fr);gap:8px}.alg{grid-template-areas:"a" "b" "c";grid-template-rows:auto}.clu>svg{justify-self:center;max-width:none;width:min(100%,max(180px,calc((100svh - 420px) * var(--ar))))}',
    '.aeq{font-size:20px}.ahist{max-height:120px;font-size:15px}.amv{padding:8px 10px;gap:6px}.amv .aop{padding:7px 10px;font-size:15px;min-width:44px}.clu .crow{padding:6px 9px;font-size:13.5px}.clu .crow .ce{font-size:16px}.clu .crow .cs{font-size:13.5px}}',
    '@media (prefers-reduced-motion:reduce){.at.drop,.abag.drop,.at.zap,.abag.burst,.at.pulse,.at.lift,.clu .cline,.clu .cdot,.clu .cring{animation:none}.at.zap,.abag.burst{opacity:0}.asc .abeam,.asc .apan{transition:none}}'
  ].join('');
  function style() { if (document.getElementById('algCss')) return; var s = document.createElement('style'); s.id = 'algCss'; s.textContent = CSS; document.head.appendChild(s); }
  function H(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function fmt(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\*([^*]+)\*/g, '<b>$1</b>'); }
  function svgE(tag, at, par) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (par) par.appendChild(e); return e; }

  /* ---------- the scale: draws a state as tiles on two pans ---------- */
  var MAXX = 8, MAX1 = 20;
  function tiles(t, cls, val, dec) {
    // a term as tiles (small whole numbers) or as one labelled chip
    var a = qabs(t.q), neg = t.q.n < 0, n = qv(a), out = [], lab;
    if (t.k === 'x') {
      if (qint(a) && n <= MAXX) for (var i = 0; i < n; i++) out.push('<span class="at ax' + (neg ? ' neg' : '') + (val ? ' val' : '') + cls + '">' + (val ? (neg ? '−' : '') + val : (neg ? '−x' : 'x')) + '</span>');
      else { lab = (neg ? '−' : '') + (qeq(a, Q(1)) ? '' : qhtml(a, dec)) + 'x'; out.push('<span class="at ax chip' + (neg ? ' neg' : '') + cls + '">' + (val ? lab.replace(/x$/, '·' + val) : lab) + '</span>'); }
    } else if (t.k === 'c') {
      if (qint(a) && n <= MAX1) for (var j = 0; j < n; j++) out.push('<span class="at a1' + (neg ? ' neg' : '') + cls + '">' + (neg ? '−' : '1') + '</span>');
      else out.push('<span class="at a1 chip' + (neg ? ' neg' : '') + cls + '">' + (neg ? '−' : '') + qhtml(a, dec) + '</span>');
    }
    return out;
  }
  function bags(t, cls, val, dec) {
    var a = qabs(t.q), inner = t.in.map(function (u) { return u.k === 'g' ? bags(u, '', val, dec) : tiles(u, '', val, dec).join(''); }).join(''), n = 0;
    t.in.forEach(function (u) { n += u.k === 'g' ? 6 : qint(u.q) ? Math.abs(qv(u.q)) : 1; });
    if (t.q.n > 0 && qint(a) && qv(a) >= 2 && qv(a) <= 4 && n <= 7) { var s = ''; for (var i = 0; i < qv(a); i++) s += '<span class="abag' + cls + '">' + (i ? '' : '<span class="alab">' + qv(a) + ' bags of</span>') + inner + '</span>'; return s; }
    return '<span class="abag' + cls + '"><span class="alab">' + (t.q.n < 0 ? '−' : '') + (qeq(a, Q(1)) ? '' : qhtml(a, dec) + ' ×') + '</span>' + inner + '</span>';
  }
  function panHtml(l, o) {
    o = o || {};
    if (o.split) {
      var k = o.split, rows = [];
      for (var r = 0; r < k; r++) rows.push(l.map(function (t) { var sub = { k: t.k, q: qd(t.q, Q(k)) }; return tiles(sub, '', o.val, o.dec).join(''); }).join(''));
      return rows.map(function (h, i) { return '<span class="arow' + (i ? ' gone' : ' keep') + '">' + h + '</span>'; }).join('');
    }
    var html = '';
    l.forEach(function (t, i) {
      var cls = t.nw && o.drop ? ' drop' : '';
      if (t.k === 'g') { html += bags(t, cls + (o.burst ? ' burst' : ''), o.val, o.dec); return; }
      var ts = tiles(t, cls, o.val, o.dec), z = (o.zap && o.zap[i]) || 0;
      if (z) ts = ts.map(function (s, j) { return (t.nw ? j < z : j >= ts.length - z) ? s.replace('class="at ', 'class="at zap ') : s; });
      html += ts.join('');
    });
    return html;
  }
  // which tiles cancel when a new term meets its opposite: { termIndex: count }
  function zaps(l) {
    var z = {};
    l.forEach(function (t, i) {
      if (!t.nw || t.k === 'g') return;
      var j = -1; l.forEach(function (u, k) { if (!u.nw && u.k === t.k) j = k; });
      if (j < 0 || (t.q.n > 0) === (l[j].q.n > 0)) return;
      var a = qabs(t.q), b = qabs(l[j].q); if (!qint(a) || !qint(b)) return;
      var lim = t.k === 'x' ? MAXX : MAX1; if (qv(a) > lim || qv(b) > lim) return;
      var n = Math.min(qv(a), qv(b)); z[i] = n; z[j] = n;
    });
    return z;
  }
  function canSplit(l, k) { return qint(k) && qv(k) >= 2 && qv(k) <= 4 && l.every(function (t) { if (t.k === 'g') return false; var s = qd(t.q, k); return qint(s) && Math.abs(qv(t.q)) <= (t.k === 'x' ? MAXX : MAX1); }); }

  function Scale(host, opt) {
    style(); opt = opt || {};
    var wrap = H('div', 'asc'), inn = H('div', 'ain'); wrap.appendChild(inn);
    inn.innerHTML = '<div class="apost"></div><div class="abase"></div><div class="abeam"></div><div class="aknob"></div>' +
      [0, 1].map(function (i) { return '<div class="apan" data-s="' + i + '"><svg viewBox="0 0 210 44"><line x1="105" y1="2" x2="6" y2="43" stroke="var(--bstr,#8C86A0)" stroke-width="2.5"/><line x1="105" y1="2" x2="204" y2="43" stroke="var(--bstr,#8C86A0)" stroke-width="2.5"/><circle cx="105" cy="3" r="4" fill="var(--bstr,#8C86A0)"/></svg><div class="atray"></div></div>'; }).join('');
    host.appendChild(wrap);
    var beam = inn.querySelector('.abeam'), pans = inn.querySelectorAll('.apan'), trays = inn.querySelectorAll('.atray'), ang = 0;
    function place(a) {
      ang = a; beam.style.transform = 'rotate(' + a + 'deg)';
      var r = a * Math.PI / 180, cx = 260, cy = 70, h = 152;
      [-1, 1].forEach(function (s, i) { var x = cx + s * h * Math.cos(r), y = cy + s * h * Math.sin(r); pans[i].style.left = (x - 105) + 'px'; pans[i].style.top = (y - 2) + 'px'; });
    }
    function fit() { var w = wrap.clientWidth || 520, k = Math.min(opt.max || 1, w / 520); inn.style.transform = 'scale(' + k + ')'; wrap.style.height = Math.round(300 * k) + 'px'; }
    place(0); fit();
    if (window.ResizeObserver) new ResizeObserver(fit).observe(wrap); else window.addEventListener('resize', fit);
    var api = {
      el: wrap, tilt: place, fit: fit,
      draw: function (S, o) { o = o || {}; [S.L, S.R].forEach(function (l, i) { var so = Object.assign({}, o, { zap: o.zap && o.zap[i] }); trays[i].className = 'atray' + (o.split ? ' split' : ''); trays[i].innerHTML = panHtml(l, so); }); },
      // tip the scale for a moment (one tile taken off one side)
      wobble: function (sideIx, back) { place(sideIx ? 9 : -9); setTimeout(function () { place(back || 0); }, 1300); },
      trays: trays
    };
    if (opt.onTile) [0, 1].forEach(function (i) { trays[i].addEventListener('click', function (e) { var t = e.target.closest('.at'); if (t) opt.onTile(i, t); }); });
    return api;
  }


  /* ---------- one move, animated on a scale: returns the lines of working; H.draw(state, opts) shows a state ---------- */
  function tagOf(op, v, dec) {
    var w = op === 'add' || op === 'sub' ? side([{ k: v.k, q: v.q }], dec) : qtxt(v, dec);
    return { add: '+ ' + w, sub: '− ' + w, mul: '× ' + w, div: '÷ ' + w }[op] + ' on both sides';
  }
  function collectZaps(l) {
    // collecting: opposite tiles of the same kind cancel in pairs (the last tiles of each term)
    var z = {};
    ['x', 'c'].forEach(function (k) {
      var pos = [], neg = [];
      l.forEach(function (t, i) { if (t.k === k && qint(t.q) && Math.abs(qv(t.q)) <= (k === 'x' ? MAXX : MAX1)) (t.q.n > 0 ? pos : neg).push(i); });
      var P = pos.reduce(function (s, i) { return s + qv(l[i].q); }, 0), N = neg.reduce(function (s, i) { return s - qv(l[i].q); }, 0), n = Math.min(P, N);
      [pos, neg].forEach(function (g) { var left = n; g.slice().reverse().forEach(function (i) { var c = Math.min(left, Math.abs(qv(l[i].q))); if (c) { z[i] = c; left -= c; } }); });
    });
    return z;
  }
  function apply(S, op, v) {
    if (op === 'open') return { L: expand(S.L), R: expand(S.R) };
    if (op === 'collect') return { L: collect(S.L), R: collect(S.R) };
    if (op === 'mul' || op === 'div') { var q = op === 'div' ? qd(Q(1), v) : v; return { L: times(S.L, q), R: times(S.R, q) }; }
    var t = { k: v.k, q: op === 'sub' ? qm(v.q, Q(-1)) : v.q };
    return { L: settle(addTerm(S.L, t)), R: settle(addTerm(S.R, t)) };
  }
  function play(sc, S, op, v, dec, Hk) {
    var sfx = function (n) { try { Hk.sfx && Hk.sfx(n); } catch (e) { } }, steps = [], lines = [], after = apply(S, op, v), draw = Hk.draw;
    // optional: Hk.pace stretches every pause (Showdown plays moves slower), Hk.say(text) captions each stage
    var pace = Hk.pace || 1, say = function (t) { try { Hk.say && Hk.say(t); } catch (e) { } }, fin = eqTxt(after, dec), num = function (q) { return qtxt(q, dec); };
    function pulse() { [].forEach.call(sc.trays, function (tr) { [].forEach.call(tr.querySelectorAll('.at'), function (t) { t.classList.add('pulse'); }); }); }
    function wrapM(l) { return '<span class="anw">' + qtxt(v, dec) + '</span>(' + side(l, dec, true) + ')'; }
    if (op === 'add' || op === 'sub') {
      var t = { k: v.k, q: op === 'sub' ? qm(v.q, Q(-1)) : v.q }, mid = { L: addTerm(S.L, t), R: addTerm(S.R, t) };
      lines.push({ h: eqHtml(mid, dec), m: tagOf(op, v, dec), mid: true }, { h: eqHtml(after, dec), m: 'tidy up' });
      var w1 = side([{ k: v.k, q: v.q }], dec), w2 = side([{ k: t.k, q: qabs(t.q) }], dec);
      say(op === 'add' ? 'Add ' + w1 + ' to both sides' : 'Subtract ' + w1 + ' from both sides');
      draw(mid, { drop: true }); sfx('tick');
      var z = [zaps(mid.L), zaps(mid.R)], any = Object.keys(z[0]).length || Object.keys(z[1]).length;
      steps.push([650, function () { if (any) { say('+' + w2 + ' and −' + w2 + ' make zero'); sc.draw(mid, { zap: z, dec: dec }); sfx('coin'); } }]);
      steps.push([any ? 750 : 250, function () { say(fin); draw(after); }]);
    } else if (op === 'mul' || op === 'div') {
      var lineMid = op === 'mul' ? wrapM(S.L) + ' = ' + wrapM(S.R) : '<span class="afrac"><span>' + side(S.L, dec, true) + '</span><span class="anw">' + qtxt(v, dec) + '</span></span> = <span class="afrac"><span>' + side(S.R, dec, true) + '</span><span class="anw">' + qtxt(v, dec) + '</span></span>';
      lines.push({ h: lineMid, m: tagOf(op, v, dec), mid: true }, { h: eqHtml(after, dec), m: op === 'mul' ? 'multiply every term' : 'divide every term' });
      if (op === 'div' && canSplit(S.L, v) && canSplit(S.R, v)) { say('Split each side into ' + num(v) + ' equal groups'); sc.draw(S, { split: qv(v), dec: dec }); sfx('tick'); steps.push([1300, function () { say('Keep one group: ' + fin); draw(after); }]); }
      else if (op === 'mul' && qint(v) && qv(v) >= 2 && qv(v) <= 4) { var w = { L: [{ k: 'g', q: v, in: cp(S.L), nw: true }], R: [{ k: 'g', q: v, in: cp(S.R), nw: true }] }; say('Make ' + num(v) + ' copies of each side'); sc.draw(w, { drop: true, dec: dec }); sfx('tick'); steps.push([1100, function () { say('Open the copies'); sc.draw(w, { burst: true, dec: dec }); }]); steps.push([600, function () { say(fin); draw(after); }]); }
      else if (pace > 1) { say((op === 'mul' ? 'Multiply both sides by ' : 'Divide both sides by ') + num(v)); sc.draw(S, { dec: dec }); pulse(); sfx('tick'); steps.push([700, function () { say(fin); draw(after); pulse(); }]); }
      else { say((op === 'mul' ? 'Multiply both sides by ' : 'Divide both sides by ') + num(v)); draw(after); pulse(); sfx('tick'); say(fin); }
    } else if (op === 'open') {
      lines.push({ h: eqHtml(after, dec), m: 'open the brackets' });
      say('Open the brackets: multiply each term inside');
      draw(S, { burst: true }); sfx('tick'); steps.push([600, function () { say(fin); draw(after); pulse(); }]);
    } else if (op === 'collect') {
      lines.push({ h: eqHtml(after, dec), m: 'collect like terms' });
      say('Collect like terms: opposites make zero');
      sc.draw(S, { zap: [collectZaps(S.L), collectZaps(S.R)], dec: dec }); sfx('tick'); steps.push([700, function () { say(fin); draw(after); pulse(); }]);
    }
    if (pace > 1) steps.push([400, function () { }]);   // a moment to read the new equation before moving on
    var gen = sc.gen = (sc.gen || 0) + 1;
    (function run() { var st = steps.shift(); if (!st) { Hk.end && Hk.end(after); return; } setTimeout(function () { if (sc.gen !== gen) return; st[1](); run(); }, st[0] * pace); })();
    return { after: after, lines: lines };
  }

  /* ---------- the balance task ---------- */
  var OPS = [['add', '＋ Add'], ['sub', '− Subtract'], ['mul', '× Multiply'], ['div', '÷ Divide']];
  var WORD = { one: 'One solution', none: 'No solution', inf: 'Infinitely many solutions' };
  function balance(T, o, U) {
    style();
    var S0 = parseEq(T.eq), S = cpS(S0), dec = !!T.dec, truth = kind(S0), hist = [], undo = [], hints = 0, busy = false, over = false, wrongs = 0;
    var root = H('div', 'alg'), left = H('div', 'aleft'), col = H('div', 'acol'); root.appendChild(left); root.appendChild(col);
    var sc = Scale(left, { onTile: function (i, t) { if (busy || over || T.mode === 'test') return; t.classList.add('lift'); U.sfx && U.sfx('wrong'); sc.wobble(1 - i); say('Take a tile off only the ' + (i ? 'right' : 'left') + ' side and the scale tips: the two sides are not equal any more. *Whatever you do to one side, do to the other.*'); setTimeout(function () { redraw(); }, 1300); } });
    var eqEl = H('div', 'aeq'); left.appendChild(eqEl);
    var note = H('div', 'hwtiny'); note.style.margin = '0'; left.appendChild(note);
    function say(m) { note.innerHTML = fmt(m); }
    function redraw(o) { sc.draw(S, Object.assign({ dec: dec }, o || {})); eqEl.innerHTML = eqHtml(S, dec).replace(' = ', '<span class="q">=</span>'); }

    if (T.mode === 'test') return testMode();

    // the moves
    var mv = H('div', 'amv'), op = 'sub';
    mv.innerHTML = '<div class="ah">Do the same to both sides</div><div class="aops"></div><div class="ado"><input aria-label="Amount" autocomplete="off" spellcheck="false"><button type="button" class="btn primary adb">Do it to both sides</button></div>' +
      '<div class="ah">Rewrite a side (nothing added)</div><div class="aops ar"><button type="button" class="asm aopen">Open the brackets</button><button type="button" class="asm acol2">Collect like terms</button></div>' +
      '<div class="aops"><button type="button" class="asm aun">↶ Undo</button><button type="button" class="asm ars">Start again</button><button type="button" class="asm ahint">Hint</button></div>';
    var opsEl = mv.querySelector('.aops'), inp = mv.querySelector('input'), doB = mv.querySelector('.adb'), openB = mv.querySelector('.aopen'), colB = mv.querySelector('.acol2'), unB = mv.querySelector('.aun'), rsB = mv.querySelector('.ars'), hB = mv.querySelector('.ahint');
    OPS.forEach(function (p) { var b = H('button', 'aop', p[1]); b.type = 'button'; b.dataset.op = p[0]; b.setAttribute('aria-pressed', p[0] === op ? 'true' : 'false'); b.onclick = function () { op = p[0]; [].forEach.call(opsEl.children, function (c) { c.setAttribute('aria-pressed', c.dataset.op === op ? 'true' : 'false'); }); ph(); try { inp.focus({ preventScroll: true }); } catch (e) { } }; opsEl.appendChild(b); });
    function ph() { inp.placeholder = op === 'add' || op === 'sub' ? 'e.g. 5 or 2x' : 'e.g. 3'; }
    ph();
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); doB.click(); } });
    doB.onclick = function () {
      if (busy || over) return;
      var s = inp.value.trim(); if (!s) { U.toast('Type an amount first: a number like 5, or an x term like 2x.'); return; }
      var t; try { t = parseSide(s); } catch (e) { t = null; }
      if (!t || t.length !== 1 || t[0].k === 'g') { U.toast('Type one number (like 5, 1/2 or 0.4) or one x term (like 2x).'); return; }
      t = t[0];
      if ((op === 'mul' || op === 'div') && t.k !== 'c') { U.toast('Multiply or divide by a number only (like 3), not by x.'); return; }
      if ((op === 'mul' || op === 'div') && qz(t.q)) { U.toast(op === 'mul' ? 'Multiplying both sides by 0 gives 0 = 0 and loses the equation. Pick another number.' : 'You can never divide by 0.'); return; }
      if (qz(t.q)) { U.toast('Adding or subtracting 0 changes nothing. Pick another amount.'); return; }
      inp.value = '';
      move(op, op === 'mul' || op === 'div' ? t.q : t);
    };
    openB.onclick = function () { if (!busy && !over) move('open'); };
    colB.onclick = function () { if (!busy && !over) move('collect'); };
    unB.onclick = function () { if (busy || over || !undo.length) return; var u = undo.pop(); S = u.S; hist = u.hist; redraw(); drawHist(); refresh(); say(''); };
    rsB.onclick = function () { if (busy || over || !undo.length) return; S = cpS(S0); hist = [{ h: eqHtml(S, dec), m: 'start' }]; undo = []; redraw(); drawHist(); refresh(); say(''); };
    hB.onclick = function () {
      if (busy || over) return; var n = next(S, dec);
      if (!n) { say('No x is left. Read what is left: is it true or false?'); return; }
      if (hB.dataset.on === '1') { hB.dataset.on = ''; hB.textContent = 'Hint'; move(n.op, n.v); return; }
      hints++; say('*Hint:* ' + n.say); hB.dataset.on = '1'; hB.textContent = 'Do it for me';
    };
    col.appendChild(mv);
    var hl = H('ol', 'ahist'); hl.setAttribute('aria-label', 'Working'); root.appendChild(hl);
    var cls = H('div', 'acls'); cls.style.display = 'none'; col.appendChild(cls);
    hist.push({ h: eqHtml(S, dec), m: 'start' });

    function drawHist() {
      hl.innerHTML = hist.map(function (r, i) { return '<li class="' + (r.mid ? 'mid' : '') + (r.chk ? ' chk' + (r.bad ? ' bad' : '') : '') + (i === hist.length - 1 && !r.chk ? ' now' : '') + '"><span>' + r.h + '</span><span class="m">' + (r.m || '') + '</span></li>'; }).join('');
      hl.scrollTop = hl.scrollHeight;
    }
    function refresh() {
      openB.disabled = !hasG(S); colB.disabled = !(needsCollect(S.L) || needsCollect(S.R)); unB.disabled = !undo.length; rsB.disabled = !undo.length;
      if (hB.dataset.on === '1') { hB.dataset.on = ''; hB.textContent = 'Hint'; }
    }
    function move(op, v) {
      undo.push({ S: cpS(S), hist: hist.slice() }); busy = true; say('');
      var r = play(sc, S, op, v, dec, { draw: function (st, o2) { S = st; redraw(o2); }, sfx: U.sfx, end: function () { busy = false; refresh(); arrive(); } });
      hist = hist.concat(r.lines); drawHist();
    }
    function arrive() {
      var st = status(S); if (!st) return;
      over = true; mv.style.opacity = '.45'; [].forEach.call(mv.querySelectorAll('button,input'), function (b) { b.disabled = true; });
      var msg = st.end === 'one' ? 'x = ' + qtxt(st.v, dec) + ': only one number balances the scale.' : st.end === 'inf' ? 'The x tiles are gone and what is left is *true*. It stays true whatever x is.' : 'The x tiles are gone and what is left is *false*. It is false whatever x is.';
      say(msg); U.sfx && U.sfx('coin');
      if (!T.classify) return finish(st);
      cls.style.display = ''; cls.innerHTML = '<div class="ah" style="font:700 12px var(--ui);letter-spacing:.12em;text-transform:uppercase;color:var(--muted)">What does this tell you?</div><div class="ab"></div>';
      var ab = cls.querySelector('.ab');
      ['one', 'none', 'inf'].forEach(function (k) {
        var b = H('button', '', k === 'one' && st.end === 'one' ? 'One solution: x = ' + qtxt(st.v, dec) : WORD[k]); b.type = 'button'; b.dataset.k = k;
        b.onclick = function () {
          if (b.disabled || cls.dataset.done) return;
          if (k === st.end) { b.classList.add('yes'); cls.dataset.done = 1; finish(st); return; }
          b.classList.add('no'); b.disabled = true; wrongs++;
          var why = st.end === 'one' ? 'You ended with x = a number. Only that number works: *one solution*.' : st.end === 'inf' ? (k === 'one' ? 'There is no x left, so it is not x = a number. ' : '') + qtxt(cc(S.L), dec) + ' = ' + qtxt(cc(S.R), dec) + ' is *true*, whatever x was. So every number works.' : (k === 'one' ? 'There is no x left, so it is not x = a number. ' : '') + qtxt(cc(S.L), dec) + ' = ' + qtxt(cc(S.R), dec) + ' is *false*, whatever x was. So no number works.';
          if (wrongs >= 2) { cls.dataset.done = 1; o.giveUp(why); } else o.miss(why + ' *One more try.*');
        };
        ab.appendChild(b);
      });
    }
    function finish(st) {
      // check in the starting equation
      var ck = st.end === 'one' ? [st.v] : [Q(0), Q(5)];
      ck.forEach(function (v) {
        var l = ev(S0.L, v), r = ev(S0.R, v), ok = qeq(l, r);
        var sl = subst(S0.L, v, dec), sr = subst(S0.R, v, dec);
        hist.push({ h: 'Check x = ' + qtxt(v, dec) + ': ' + (sl === qtxt(l, dec) ? sl : sl + ' = ' + qtxt(l, dec)) + ' and ' + (sr === qtxt(r, dec) ? sr : sr + ' = ' + qtxt(r, dec)) + (ok ? ' ✓ balanced' : ' ✗ not balanced'), chk: true, bad: !ok });
      });
      drawHist();
      o.done(1 + Math.min(2, hints));
    }
    redraw(); drawHist(); refresh();
    if (T.say) say(T.say);
    return { root: root, dock: col, self: true,
      showAnswer: function () { var b = cls.querySelector('[data-k="' + truth.k + '"]'); if (b) b.classList.add('yes'); },
      freeze: function () { over = true; } };

    /* x slider: every x tile shows the number; the scale tips unless both sides are equal */
    function testMode() {
      var rg = T.range || [-6, 10], box = H('div', 'atest'), tried = {}, nT = 0, done = false;
      box.innerHTML = '<div class="ah" style="font:700 12px var(--ui);letter-spacing:.12em;text-transform:uppercase;color:var(--muted)">Try a value of x</div><div class="arow2"><span class="axv"></span><input type="range" min="' + rg[0] + '" max="' + rg[1] + '" step="1" aria-label="x"></div><div class="ard"></div><div class="atried"></div>';
      var sl = box.querySelector('input'), xv = box.querySelector('.axv'), rd = box.querySelector('.ard'), tr = box.querySelector('.atried');
      col.appendChild(box);
      var cls2 = H('div', 'acls'); cls2.style.display = 'none'; col.appendChild(cls2);
      sl.value = T.from != null ? T.from : 0;
      function show(fin) {
        var v = Q(+sl.value), l = ev(S0.L, v), r = ev(S0.R, v), ok = qeq(l, r), d = qv(l) - qv(r);
        xv.textContent = 'x = ' + qtxt(v);
        sc.draw(S0, { val: qtxt(v), dec: dec }); sc.tilt(ok ? 0 : Math.max(-12, Math.min(12, d * 1.5 + (d > 0 ? 3 : -3))) * -1);
        eqEl.innerHTML = subst(S0.L, v, dec) + '<span class="q">' + (ok ? '=' : '≠') + '</span>' + subst(S0.R, v, dec);
        rd.className = 'ard ' + (ok ? 'yes' : 'no');
        rd.innerHTML = 'Left: ' + subst(S0.L, v, dec) + ' = <b>' + qtxt(l, dec) + '</b><br>Right: ' + subst(S0.R, v, dec) + ' = <b>' + qtxt(r, dec) + '</b><br>' + (ok ? '<b class="y">✓ Balanced: both sides are equal.</b>' : '<b class="n">✗ Not balanced: the ' + (d > 0 ? 'left' : 'right') + ' side is ' + qtxt(Q(Math.round(Math.abs(d) * 1000), 1000), dec) + ' heavier.</b>');
        if (!fin) return;
        if (!tried[sl.value]) { tried[sl.value] = ok ? 'y' : 'n'; nT++; }
        tr.innerHTML = 'Tried: ' + Object.keys(tried).sort(function (a, b) { return a - b; }).map(function (k) { return '<i class="' + (tried[k] === 'y' ? 'y' : '') + '">' + qtxt(Q(+k)) + (tried[k] === 'y' ? ' ✓' : '') + '</i>'; }).join('');
        if (done) return;
        if (T.goal === 'find' && ok) { done = true; say('x = ' + sl.value + ' balances it. Try the others: none of them do. One solution.'); U.sfx && U.sfx('coin'); o.done(1); }
        if (T.goal === 'decide' && nT >= (T.need || 4) && cls2.style.display === 'none') ask();
      }
      function ask() {
        cls2.style.display = ''; cls2.innerHTML = '<div class="ah" style="font:700 12px var(--ui);letter-spacing:.12em;text-transform:uppercase;color:var(--muted)">How many values of x balance it?</div><div class="ab"></div>';
        var ab = cls2.querySelector('.ab');
        ['one', 'none', 'inf'].forEach(function (k) {
          var b = H('button', '', WORD[k]); b.type = 'button'; b.dataset.k = k;
          b.onclick = function () {
            if (b.disabled || cls2.dataset.done) return;
            if (k === truth.k) { b.classList.add('yes'); cls2.dataset.done = 1; done = true; o.done(1); return; }
            b.classList.add('no'); b.disabled = true; wrongs++;
            var why = truth.k === 'inf' ? 'Every value you tried balanced, and it always will: both sides are the same expression.' : truth.k === 'none' ? 'Not one value balanced. The ' + (qv(ev(S0.L, Q(0))) > qv(ev(S0.R, Q(0))) ? 'left' : 'right') + ' side is always heavier by the same amount: it never balances.' : 'Keep sliding: one value balances it.';
            if (wrongs >= 2) { cls2.dataset.done = 1; done = true; o.giveUp(why); } else o.miss(why + ' *One more try.*');
          };
          ab.appendChild(b);
        });
      }
      sl.addEventListener('input', function () { show(false); });
      sl.addEventListener('change', function () { show(true); U.sfx && U.sfx('tick'); });
      setTimeout(function () { show(false); }, 0);
      if (T.say) say(T.say);
      return { root: root, dock: col, self: true,
        showAnswer: function () { if (truth.k === 'one') { sl.value = qv(truth.v); show(false); } var b = cls2.querySelector('[data-k="' + truth.k + '"]'); if (b) b.classList.add('yes'); },
        freeze: function () { done = true; sl.disabled = true; } };
    }
  }

  /* ---------- the clue checker ---------- */
  function clueTxt(c) {
    function co(n, v, first) { var neg = n < 0, a = Math.abs(n), s = (a === 1 ? '' : a) + v; return first ? (neg ? '−' : '') + s : (neg ? ' − ' : ' + ') + s; }
    if (c.y) return 'y = ' + (c.m ? co(c.m, 'x', true) : '') + (c.b ? (c.m ? (c.b < 0 ? ' − ' : ' + ') + Math.abs(c.b) : String(c.b).replace('-', '−')) : (c.m ? '' : '0'));
    return (c.a ? co(c.a, 'x', true) : '') + (c.b ? co(c.b, 'y', !c.a) : '') + ' = ' + String(c.c).replace('-', '−');
  }
  function clueOk(c, x, y) { return c.y ? Math.abs(c.m * x + c.b - y) < 1e-9 : Math.abs(c.a * x + c.b * y - c.c) < 1e-9; }
  function n2(v) { return String(Math.round(v * 1000) / 1000).replace('-', '−'); }
  function p2(v) { return v < 0 ? '(' + n2(v) + ')' : n2(v); }
  function clueSub(c, x, y) {
    if (c.y) { var r = c.m * x + c.b; return { s: 'y = ' + (c.m === 1 ? p2(x) : n2(c.m) + '(' + n2(x) + ')') + (c.b ? (c.b < 0 ? ' − ' : ' + ') + Math.abs(c.b) : '') + ' = ' + n2(r), ok: Math.abs(r - y) < 1e-9, got: r, want: y, yform: true }; }
    var parts = [], vals = [];
    if (c.a) { parts.push((c.a === 1 ? p2(x) : n2(c.a) + '(' + n2(x) + ')')); vals.push(c.a * x); }
    if (c.b) { parts.push((parts.length ? (c.b < 0 ? ' − ' : ' + ') : (c.b < 0 ? '−' : '')) + (Math.abs(c.b) === 1 ? p2(y) : Math.abs(c.b) + '(' + n2(y) + ')')); vals.push(c.b * y); }
    var tot = vals.reduce(function (s, v) { return s + v; }, 0), mid = vals.length > 1 && (Math.abs(c.a) !== 1 || Math.abs(c.b) !== 1) ? ' = ' + vals.map(function (v, i) { return i ? (v < 0 ? ' − ' + n2(-v) : ' + ' + n2(v)) : n2(v); }).join('') : '';
    return { s: parts.join('') + mid + ' = ' + n2(tot), ok: Math.abs(tot - c.c) < 1e-9, got: tot, want: c.c };
  }
  function clue(T, o, U) {
    style();
    var X = T.x || [0, 10], Y = T.y || [0, 10], snap = T.snap || 1, W = 420, ar = (X[1] - X[0]) / (Y[1] - Y[0]), Hh = Math.round(Math.max(300, Math.min(460, W / Math.max(0.75, Math.min(1.4, ar))))), pad = 30;
    var sx = function (v) { return pad + (v - X[0]) / (X[1] - X[0]) * (W - pad - 12); }, sy = function (v) { return Hh - pad - (v - Y[0]) / (Y[1] - Y[0]) * (Hh - pad - 12); };
    var ix = function (px) { return X[0] + (px - pad) / (W - pad - 12) * (X[1] - X[0]); }, iy = function (py) { return Y[0] + (Hh - pad - py) / (Hh - pad - 12) * (Y[1] - Y[0]); };
    var CC = [COL.A, COL.B], TAG = ['A', 'B'], clues = T.clues, mode = T.mode || 'find', found = {}, nFound = 0, done = false;
    var root = H('div', 'clu'), svg = svgE('svg', { viewBox: '0 0 ' + W + ' ' + Hh, role: 'img', 'aria-label': 'Coordinate plane. Drag the point, or use the arrow keys.', tabindex: '0' }); root.style.setProperty('--ar', (W / Hh).toFixed(3)); root.appendChild(svg);
    var xs = T.xs || (X[1] - X[0] > 12 ? 2 : 1), ys = T.ys || Math.max(1, Math.ceil((Y[1] - Y[0]) / 12));
    for (var gx = Math.ceil(X[0]); gx <= X[1]; gx++) svgE('line', { x1: sx(gx), x2: sx(gx), y1: sy(Y[0]), y2: sy(Y[1]), stroke: gx % xs ? COL.grid : COL.major, 'stroke-width': 1 }, svg);
    for (var gy = Math.ceil(Y[0]); gy <= Y[1]; gy++) if (gy % ys === 0 || Y[1] - Y[0] <= 24) svgE('line', { x1: sx(X[0]), x2: sx(X[1]), y1: sy(gy), y2: sy(gy), stroke: gy % ys ? COL.grid : COL.major, 'stroke-width': 1 }, svg);
    var ax0 = Math.min(Math.max(0, X[0]), X[1]), ay0 = Math.min(Math.max(0, Y[0]), Y[1]);
    svgE('line', { x1: sx(X[0]), x2: sx(X[1]), y1: sy(ay0), y2: sy(ay0), stroke: COL.ink, 'stroke-width': 2 }, svg);
    svgE('line', { x1: sx(ax0), x2: sx(ax0), y1: sy(Y[0]), y2: sy(Y[1]), stroke: COL.ink, 'stroke-width': 2 }, svg);
    function txt(t, at) { var e = svgE('text', Object.assign({ 'font-family': 'IBM Plex Mono,monospace', 'font-size': 11, fill: COL.tick }, at), svg); e.textContent = t; return e; }
    for (gx = Math.ceil(X[0] / xs) * xs; gx <= X[1]; gx += xs) if (gx !== ax0 || ay0 !== ax0) txt(n2(gx), { x: sx(gx), y: sy(ay0) + 15, 'text-anchor': 'middle' });
    for (gy = Math.ceil(Y[0] / ys) * ys; gy <= Y[1]; gy += ys) if (gy !== ay0) txt(n2(gy), { x: sx(ax0) - 5, y: sy(gy) + 4, 'text-anchor': 'end' });
    if (T.xl) txt(T.xl, { x: W - 4, y: sy(ay0) - 7, 'text-anchor': 'end', 'font-size': 12, 'font-weight': 700, fill: COL.ink, 'font-family': 'Bricolage Grotesque,sans-serif' });
    if (T.yl) txt(T.yl, { x: sx(ax0) + 7, y: 14, 'font-size': 12, 'font-weight': 700, fill: COL.ink, 'font-family': 'Bricolage Grotesque,sans-serif' });
    var lines = svgE('g', {}, svg), dots = svgE('g', {}, svg), fxg = svgE('g', {}, svg);
    function seg(c) {
      // the clue's line, clipped to the plane
      var P = [];
      if (c.y || c.b) { var f = function (x) { return c.y ? c.m * x + c.b : (c.c - c.a * x) / c.b; }; [X[0], X[1]].forEach(function (x) { P.push([x, f(x)]); }); if (f(X[0]) !== f(X[1])) [Y[0], Y[1]].forEach(function (y) { var x = c.y ? (y - c.b) / c.m : (c.c - c.b * y) / c.a; if (isFinite(x)) P.push([x, y]); }); }
      else { P.push([c.c / c.a, Y[0]], [c.c / c.a, Y[1]]); }
      P = P.filter(function (p) { return p[0] >= X[0] - 1e-9 && p[0] <= X[1] + 1e-9 && p[1] >= Y[0] - 1e-9 && p[1] <= Y[1] + 1e-9; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
      return P.length >= 2 ? [P[0], P[P.length - 1]] : null;
    }
    function drawLine(i, anim) {
      if (lines.querySelector('[data-c="' + i + '"]')) return; var s = seg(clues[i]); if (!s) return;
      var L = svgE('line', { x1: sx(s[0][0]), y1: sy(s[0][1]), x2: sx(s[1][0]), y2: sy(s[1][1]), stroke: CC[i], 'stroke-width': 3.5, 'stroke-linecap': 'round', 'data-c': i, opacity: 0.85 }, lines);
      if (anim) { var len = Math.hypot(sx(s[1][0]) - sx(s[0][0]), sy(s[1][1]) - sy(s[0][1])); L.setAttribute('stroke-dasharray', len); L.style.setProperty('--len', len); L.setAttribute('class', 'cline'); }
      var lp = s[0][1] >= s[1][1] ? s[0] : s[1], tx = svgE('text', { x: Math.max(sx(X[0]) + 6, Math.min(W - 24, sx(lp[0]) + (lp === s[1] ? -16 : 8))), y: Math.max(16, Math.min(Hh - pad - 6, sy(lp[1]) + 16)), 'font-size': 13, 'font-weight': 800, fill: CC[i], 'font-family': 'Atkinson Hyperlegible,sans-serif', 'paint-order': 'stroke', stroke: COL.paper, 'stroke-width': 4 }, lines); tx.textContent = TAG[i];
    }
    (T.show || []).forEach(function (i) { drawLine(i, false); });
    var gx0 = svgE('line', { stroke: COL.drag, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, fxg), gy0 = svgE('line', { stroke: COL.drag, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, fxg);
    var hnd = svgE('circle', { r: 11, fill: COL.handle, stroke: COL.handleEdge, 'stroke-width': 3 }, fxg), hlab = svgE('text', { 'font-size': 14, 'font-weight': 700, fill: COL.ink, 'font-family': 'IBM Plex Mono,monospace', 'paint-order': 'stroke', stroke: COL.paper, 'stroke-width': 4 }, fxg);
    var col = H('div', 'ccol'); root.appendChild(col);
    var pt = H('div', 'cpt'), rows = clues.map(function (c, i) { var r = H('div', 'crow'); col.appendChild(r); return r; }), fd = H('div', 'cfound'), msg = H('div', 'cmsg'); msg.style.display = 'none';
    col.insertBefore(pt, col.firstChild); col.appendChild(fd); col.appendChild(msg);
    var px = T.start ? T.start[0] : X[0] + 1, py = T.start ? T.start[1] : Y[0] + 1;
    function key(x, y) { return n2(x) + ', ' + n2(y); }
    function upd(fin) {
      hnd.setAttribute('cx', sx(px)); hnd.setAttribute('cy', sy(py));
      gx0.setAttribute('x1', sx(px)); gx0.setAttribute('x2', sx(px)); gx0.setAttribute('y1', sy(py)); gx0.setAttribute('y2', sy(ay0));
      gy0.setAttribute('y1', sy(py)); gy0.setAttribute('y2', sy(py)); gy0.setAttribute('x1', sx(px)); gy0.setAttribute('x2', sx(ax0));
      hlab.textContent = '(' + key(px, py) + ')'; var lx = sx(px) + 14, anchor = 'start'; if (lx > W - 80) { lx = sx(px) - 14; anchor = 'end'; }
      hlab.setAttribute('x', lx); hlab.setAttribute('y', Math.max(14, sy(py) - 12)); hlab.setAttribute('text-anchor', anchor);
      pt.innerHTML = '(x, y) = (' + key(px, py) + ')' + (T.names ? '<span style="font:600 13px var(--ui);color:var(--muted);margin-left:8px">' + fmt(T.names(px, py)) + '</span>' : '');
      var all = true;
      clues.forEach(function (c, i) {
        var r = clueSub(c, px, py); all = all && r.ok;
        rows[i].className = 'crow ' + (r.ok ? 'yes' : 'no');
        rows[i].innerHTML = '<span class="ctag" style="background:' + CC[i] + '">' + TAG[i] + '</span><span class="ce">' + clueTxt(c) + '</span>' + (c.say ? ' <span style="font-size:13px;color:var(--muted)">' + fmt(c.say) + '</span>' : '') +
          '<span class="cs">' + r.s + ' ' + (r.ok ? '<b class="y">✓ true</b>' : '<b class="n">✗ ' + (r.yform ? 'but y is ' + n2(r.want) : 'not ' + n2(r.want)) + '</b>') + '</span>';
        if (r.ok) mark(i);
      });
      if (fin && !done && mode === 'meet' && all) win();
    }
    function mark(i) {
      var k = i + ':' + key(px, py); if (found[k]) return; found[k] = 1;
      var off = clues.length > 1 ? (i ? 2.5 : -2.5) : 0;
      svgE('circle', { cx: sx(px) + off, cy: sy(py), r: 5.5, fill: CC[i], stroke: '#fff', 'stroke-width': 1.5, 'class': 'cdot' }, dots);
      if (i === 0) { nFound++; if (mode === 'find') foundList(); }
      U.sfx && U.sfx('tick');
      if (mode === 'find' && i === 0 && nFound >= (T.n || 4) && !done) {
        done = true; drawLine(0, true);
        msg.style.display = ''; msg.innerHTML = fmt(T.after || 'Look: every answer sits on *one straight line*. Every point on that line works, so one equation has *infinitely many* solutions.');
        setTimeout(function () { U.sfx && U.sfx('coin'); o.done(1); }, 900);
      }
    }
    function foundList() { var ks = Object.keys(found).filter(function (k) { return k[0] === '0'; }).map(function (k) { return k.slice(2); }); fd.innerHTML = 'Found ' + Math.min(ks.length, T.n || 4) + ' of ' + (T.n || 4) + ': ' + ks.map(function (k) { return '<i>(' + k + ')</i>'; }).join(''); }
    function win() {
      done = true; clues.forEach(function (c, i) { drawLine(i, true); });
      svgE('circle', { cx: sx(px), cy: sy(py), r: 10, fill: 'none', stroke: COL.both, 'stroke-width': 4, 'class': 'cring' }, fxg);
      msg.style.display = ''; msg.innerHTML = fmt(T.after || '(' + key(px, py) + ') makes *every* clue true. It is where the lines cross: the solution of the system.');
      U.sfx && U.sfx('coin'); setTimeout(function () { o.done(1); }, 700);
    }
    if (mode === 'find') foundList(); else fd.innerHTML = 'A dot marks each point you visit that makes a clue true: <span style="color:#7aa2ff">A</span> and <span style="color:#ff9a6b">B</span>.';
    function at(e) { var r = svg.getBoundingClientRect(), k = W / r.width; return [ix((e.clientX - r.left) * k), iy((e.clientY - r.top) * k)]; }
    function setP(p) { var nx = Math.round(Math.max(X[0], Math.min(X[1], p[0])) / snap) * snap, ny = Math.round(Math.max(Y[0], Math.min(Y[1], p[1])) / snap) * snap; if (nx === px && ny === py) return false; px = nx; py = ny; return true; }
    var drag = false;
    svg.addEventListener('pointerdown', function (e) { if (done && mode === 'meet') return; drag = true; try { svg.setPointerCapture(e.pointerId); } catch (er) { } if (setP(at(e))) upd(false); e.preventDefault(); });
    svg.addEventListener('pointermove', function (e) { if (!drag) return; if (setP(at(e))) upd(false); });
    function up() { if (!drag) return; drag = false; upd(true); }
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    svg.addEventListener('keydown', function (e) {
      var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!d || (done && mode === 'meet')) return;
      e.preventDefault(); if (setP([px + d[0] * snap, py + d[1] * snap])) upd(true);
    });
    upd(false);
    return { root: root, dock: col, self: true,
      showAnswer: function () { if (T.ans) { px = T.ans[0]; py = T.ans[1]; upd(false); } clues.forEach(function (c, i) { drawLine(i, true); }); },
      freeze: function () { done = true; } };
  }

  window.SFA_ALG = { balance: balance, play: play, apply: apply, tagOf: tagOf, clue: clue, Scale: Scale, parseEq: parseEq, parseSide: parseSide, eqHtml: eqHtml, eqTxt: eqTxt, side: side, subst: subst, ev: ev, kind: kind, status: status, next: next,
    settle: settle, addTerm: addTerm, collect: collect, expand: expand, times: times, zaps: zaps, canSplit: canSplit, cp: cp, cpS: cpS, Q: Q, qm: qm, qd: qd, qtxt: qtxt, qparse: qparse, clueTxt: clueTxt, clueSub: clueSub, clueOk: clueOk, style: style };
})();
