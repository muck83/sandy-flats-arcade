/* Practice to 100, sub-2d: Count back ones. A two-digit number take away a one-digit number.
   0-39: no crossing a ten (47 − 5); 40-79: mostly crossing a ten (43 − 6), some without; 80-100: also "6 less than 43"
   and a missing number (43 − ? = 37). Counting back teaches: back to the ten first, then the rest.
   Misconception tags: count-start (counted the start number, ans + 1), op-confusion (added), to-ten (stopped at the
   ten), smaller-from-larger (took the ones digits the wrong way round), ten-slip (± 10), slip (one too many), count-error.
   Whiteboard: a number line with one small hop per one, back to the ten and then the rest. */
(function () {
  var K = window.G23Sub2d, ri = K.ri, tens = K.tens, ones = K.ones;
  function crosses(a, b) { return ones(a) < b; }

  // a pair for a level: cross = true / false
  function gen(cross, R) {
    for (var g = 0; g < 200; g++) {
      var a = ri(21, 99, R), b = ri(2, 9, R);
      if (ones(a) === 0 && !cross) continue;
      if (crosses(a, b) !== cross || a - b < 10) continue;
      return { a: a, b: b };
    }
    return cross ? { a: 43, b: 6 } : { a: 47, b: 5 };
  }
  function freshPair(cross, R, recent) {
    for (var g = 0; g < 80; g++) { var p = gen(cross, R), k = p.a + '-' + p.b; if (!recent.some(function (r) { return String(r).split('|')[0] === k; })) return p; }
    return gen(cross, R);
  }

  function detect(a, b, v) {
    var ans = a - b, T = tens(a) * 10;
    if (v === ans) return null;
    if (v === a + b) return 'op-confusion';
    if (v === ans + 1) return 'count-start';
    if (crosses(a, b) && v === T) return 'to-ten';
    if (crosses(a, b) && v === T + (b - ones(a))) return 'smaller-from-larger';
    if (Math.abs(v - ans) === 10) return 'ten-slip';
    if (v === ans - 1) return 'slip';
    return 'count-error';
  }
  function tip(tag, a, b) {
    var T = tens(a) * 10, oa = ones(a), cr = crosses(a, b);
    return {
      'op-confusion': 'Take away makes the number smaller. Count back, not on.',
      'count-start': 'Don’t count ' + a + ' itself. Your first jump back lands on ' + (a - 1) + '.',
      'to-ten': 'You got back to ' + T + ', but that is only ' + oa + (oa === 1 ? ' jump' : ' jumps') + '. Keep going: ' + (b - oa) + ' more back.',
      'smaller-from-larger': 'There are only ' + oa + ' ones, so you can’t take ' + b + ' from them. Count back to ' + T + ' first, then ' + (b - oa) + ' more.',
      'ten-slip': cr ? 'When you count back past ' + T + ', you go into the ' + (T - 10) + 's: ' + T + ', ' + (T - 1) + ', ' + (T - 2) + '…' : 'Only the ones change here. The tens stay at ' + tens(a) + '.',
      'slip': 'So close! You went one jump too far. Count ' + b + ' jumps back.',
      'count-error': cr ? 'Count back to ' + T + ' first (' + oa + (oa === 1 ? ' jump' : ' jumps') + '), then ' + (b - oa) + ' more.' : 'Count back ' + b + ' small jumps from ' + a + '. Only the ones change.'
    }[tag] || '';
  }
  function steps(a, b) {
    var ans = a - b, T = tens(a) * 10, oa = ones(a);
    if (!crosses(a, b)) return [a + ' has ' + oa + ' ones. ' + oa + ' − ' + b + ' = ' + (oa - b) + '.', 'The tens stay at ' + tens(a) + '.', 'So ' + a + ' − ' + b + ' = ' + ans + '.'];
    return [a + ' − ' + oa + ' = ' + T + '  (back to the ten)', T + ' − ' + (b - oa) + ' = ' + ans + '  (the rest of the ' + b + ')', 'So ' + a + ' − ' + b + ' = ' + ans + '.'];
  }

  function make(score, R, recent) {
    var level = score < 40 ? 1 : score < 80 ? 2 : 3;
    var cross = level === 1 ? false : level === 2 ? R() < 0.75 : R() < 0.7;
    var form = level === 3 ? ['plain', 'less', 'missing'][Math.floor(R() * 3)] : 'plain';
    var p = freshPair(cross, R, recent), a = p.a, b = p.b, c = a - b;
    var q = K.subQ(a, b, { kind: 'ones-' + form, level: level, tools: ['line'] });
    q.key = a + '-' + b + (form === 'plain' ? '' : '|' + form);
    q.cross = crosses(a, b);
    q.detect = function (v) { return detect(a, b, v); };
    q.tip = function (tag) { return tip(tag, a, b); };
    q.explain = { steps: steps(a, b), line: { start: a, to: c } };
    if (form === 'less') { q.text = 'What is ' + b + ' less than ' + a + '?'; q.say = q.text; q.eq = null; }
    if (form === 'missing') {
      var T = tens(a) * 10, oa = ones(a);
      q.ans = b; q.eq = [a, '−', '?', '=', c]; q.text = 'What number is missing?'; q.say = a + ' minus what number equals ' + c + '?';
      q.check = function (v) { return v === b; };
      q.detect = function (v) {
        if (v === b) return null;
        if (v === a + c) return 'op-confusion';
        if (v === b + 1) return 'count-start';
        if (q.cross && v === oa) return 'to-ten';
        if (q.cross && v === Math.abs(oa - ones(c))) return 'smaller-from-larger';
        if (Math.abs(v - b) === 10) return 'ten-slip';
        if (v === b - 1) return 'slip';
        return 'count-error';
      };
      q.tip = function (tag) {
        return {
          'op-confusion': 'The missing number is how many you take away. Count the jumps back from ' + a + ' to ' + c + '.',
          'count-start': 'Count the jumps, not the numbers. Don’t count ' + a + ' itself.',
          'to-ten': a + ' back to ' + T + ' is ' + oa + '. Then keep going down to ' + c + ' and add those jumps too.',
          'smaller-from-larger': 'Don’t just take the ones digits apart. Count back from ' + a + ' to ' + c + ' and count the jumps.',
          'ten-slip': 'The missing number is only a few ones. Count the small jumps from ' + a + ' to ' + c + '.',
          'slip': 'So close! Count the jumps from ' + a + ' to ' + c + ' again.',
          'count-error': 'Start at ' + a + ' and count back one at a time until you reach ' + c + '. How many jumps?'
        }[tag] || '';
      };
      q.explain = { steps: q.cross ? ['Count back from ' + a + ' to ' + T + ': that is ' + oa + '.', 'Then ' + T + ' to ' + c + ': that is ' + (T - c) + '.', oa + ' + ' + (T - c) + ' = ' + b + ', so ' + a + ' − ' + b + ' = ' + c + '.'] : ['Count back from ' + a + ' to ' + c + '.', 'That is ' + b + ' jumps, so ' + a + ' − ' + b + ' = ' + c + '.'], line: { start: a, to: c } };
    }
    q.places = ['t', 'o'];
    return q;
  }

  /* whiteboard: a number line from (ten below) to (ten above), small hops of one */
  var Y = 196;
  function X(n, lo, hi) { return 50 + (n - lo) / (hi - lo) * 500; }
  function lineInk(lo, hi) {
    var ink = [{ t: 'line', x1: 36, y1: Y, x2: 564, y2: Y, cls: 'axis' }];
    for (var n = lo; n <= hi; n++) {
      var big = n % 10 === 0, x = X(n, lo, hi);
      ink.push({ t: 'line', x1: x, y1: Y - (big ? 10 : 5), x2: x, y2: Y + (big ? 10 : 5), cls: 'axis' });
      if (big) ink.push({ t: 'text', x: x, y: Y + 34, 'text-anchor': 'middle', cls: 'tick', txt: String(n) });
    }
    return ink;
  }
  function mark(n, lo, hi, good) {
    var out = [{ t: 'circle', cx: X(n, lo, hi), cy: Y, r: 7, cls: 'dotmark' + (good ? ' good' : '') }];
    if (n % 10) out.push({ t: 'text', x: X(n, lo, hi), y: Y + 34, 'text-anchor': 'middle', cls: 'tick', txt: String(n) });
    return out;
  }
  function hops(from, to, lo, hi, label) {
    var ink = [], d = to < from ? -1 : 1;
    for (var n = from; n !== to; n += d) { var x1 = X(n, lo, hi), x2 = X(n + d, lo, hi); ink.push({ t: 'path', d: 'M' + x1 + ' ' + Y + ' Q' + (x1 + x2) / 2 + ' ' + (Y - 34) + ' ' + x2 + ' ' + Y, cls: 'hop back' }); }
    ink.push({ t: 'text', x: (X(from, lo, hi) + X(to, lo, hi)) / 2, y: Y - 34, 'text-anchor': 'middle', cls: 'small red', txt: label });
    return ink;
  }
  function boardSteps(a, b, missing) {
    var c = a - b, T = tens(a) * 10, oa = ones(a), lo = T - 10, hi = T + 10, cr = crosses(a, b), out = [];
    var title = missing ? a + ' − ? = ' + c : a + ' − ' + b;
    out.push({ say: missing ? 'What number is missing in ' + a + ' minus what equals ' + c + '? Let’s count back.' : 'Let’s work out ' + a + ' − ' + b + ' by counting back.', ink: [{ t: 'text', x: 300, y: 56, 'text-anchor': 'middle', cls: 'big', txt: title }] });
    out.push({ say: 'Draw a number line and start at ' + a + '.', ink: lineInk(lo, hi).concat(mark(a, lo, hi)) });
    if (cr) {
      out.push({ say: 'Count back to the ten first: ' + a + ' back to ' + T + ' is ' + oa + (oa === 1 ? ' jump.' : ' jumps.'), ink: hops(a, T, lo, hi, '−' + oa).concat(mark(T, lo, hi)) });
      out.push({ say: missing ? 'Keep going down to ' + c + ': ' + (T - c) + ' more.' : 'We need ' + b + ' altogether, so ' + (b - oa) + ' more: back to ' + c + '.', ink: hops(T, c, lo, hi, '−' + (b - oa)).concat(mark(c, lo, hi, true)) });
    } else out.push({ say: (missing ? 'Count back to ' + c + '.' : 'Count back ' + b + ' small jumps.') + ' We land on ' + c + '.', ink: hops(a, c, lo, hi, '−' + b).concat(mark(c, lo, hi, true)) });
    var fin = missing ? (cr ? oa + ' + ' + (T - c) + ' = ' + b + ' jumps. The missing number is ' + b + '.' : 'That is ' + b + ' jumps. The missing number is ' + b + '.') : 'We landed on ' + c + '. So ' + a + ' − ' + b + ' = ' + c + '.';
    out.push({ say: fin, ink: [{ t: 'text', x: 300, y: 300, 'text-anchor': 'middle', cls: 'big good', txt: missing ? '? = ' + b : a + ' − ' + b + ' = ' + c }] });
    return out;
  }
  function board(q, R) {
    var p; for (var g = 0; g < 60; g++) { p = gen(q.cross, R); if (p.a !== q.a || p.b !== q.b) break; }
    var missing = /missing/.test(q.kind);
    return { title: missing ? 'Finding a missing number' : q.cross ? 'Counting back past a ten' : 'Counting back ones', steps: boardSteps(p.a, p.b, missing) };
  }
  function audit(q) {
    var a = q.a, b = q.b;
    if (!(a >= 21 && a <= 99 && b >= 1 && b <= 9 && a - b >= 10)) return 'numbers out of range: ' + a + ' − ' + b;
    if (q.level === 1 && crosses(a, b)) return 'level 1 should not cross a ten: ' + a + ' − ' + b;
    if (q.level < 3 && q.kind !== 'ones-plain') return 'word forms only in the gold zone';
    if (q.ans !== (q.kind === 'ones-missing' ? b : a - b)) return 'answer';
    return '';
  }
  G23Practice.register({ id: 'sub2d-ones', make: make, board: board, audit: audit });
})();
