/* Equations with two letters, as words on the page: x gold, y pink, the price in the colour of its order. Lessons 9 and 10.
   U4Eq.eq(3, 2, 23, 'A')  3x + 2y = 23 · .side(3, 2)  3x + 2y · .term(-2, 'y', 1)  -2y, first in the line
   .tab([{ op: '−', a, b, c, col, ln, f, say, blank }, ...])  equations in columns, so what cancels stands in one column.
      op may be [sign, step]: the sign appears at that slide step · cls 'bad9': a wrong line, in a dashed box · .gap: a line and a little room
      ln: a line above this row · f: the slide step it appears at · say: words in front · a, b: 0 leaves the column empty */
window.U4Eq = (function () {
  'use strict';
  function num(v) { var s = String(Math.round(Math.abs(v) * 100) / 100); return (v < 0 ? '−' : '') + s; }
  function body(n, l) { var k = Math.abs(n); return '<span class="' + l + '">' + (k === 1 ? '' : num(k)) + l + '</span>'; }
  function term(n, l, first) { return !n ? '' : (first ? (n < 0 ? '−' : '') : n < 0 ? ' − ' : ' + ') + body(n, l); }
  function side(a, b) { return a ? term(a, 'x', 1) + term(b, 'y') : b ? term(b, 'y', 1) : '0'; }
  function val(c, col) { return col ? '<span class="' + col + '">' + num(c) + '</span>' : num(c); }
  function M(h) { return '<span class="m">' + h + '</span>'; }
  function eq(a, b, c, col) { return M(side(a, b) + ' = ' + val(c, col)); }
  function tab(R, cls) {
    return '<table class="sys ' + (cls || '') + (R.every(function (r) { return r.html != null && !r.op; }) ? ' free' : '') + '">' + R.map(function (r) {
      var z = ' class="' + (r.ln ? 'ln ' : '') + (r.cls || '') + '"' + (r.f ? ' data-f="' + r.f + '"' : ''), zero = !r.a && !r.b, op = !r.op ? '' : typeof r.op === 'string' ? r.op : '<span data-f="' + r.op[1] + '">' + r.op[0] + '</span>';
      if (r.html != null) return '<tr' + z + '><td>' + op + '</td><td colspan="5" class="fr">' + r.html + '</td></tr>';
      return '<tr' + z + '><td>' + op + '</td><td>' + (r.a ? term(r.a, 'x', 1) : '') + '</td><td>' + (r.b && r.a ? (r.b < 0 ? '−' : '+') : r.b < 0 ? '−' : '') + '</td><td>' + (r.bh || (r.b ? body(r.b, 'y') : zero ? '0' : '')) + '</td><td>=</td><td>' + (r.bh ? '?' : val(r.c, r.col)) + '</td></tr>';
    }).join('') + '</table>';
  }
  return { num: num, term: term, side: side, eq: eq, tab: tab, M: M, val: val, gap: { html: '', ln: 1, cls: 'gap9' } };
})();
