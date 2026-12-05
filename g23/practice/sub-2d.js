/* Practice to 100: Subtracting two-digit numbers (sub-2d, Grade 2, 2.NBT.5). Endless questions with fresh numbers.
   Levels follow the score: no breaking a ten (0-29), breaking a ten (30-59), a zero in the ones and story problems
   (60-89), then missing numbers and mixed problems in the gold zone (90-100). Every answer is computed from its numbers;
   g23/tools/validate-practice.js generates thousands per level and re-checks them. Wrong answers are read with the same
   misconception tags as the sub-2d lesson, so the explanation fits the slip. Our own questions: no IXL wording. */
(function () {
  function tens(n) { return Math.floor(n / 10); }
  function ones(n) { return n % 10; }
  function ri(a, b, R) { return a + Math.floor(R() * (b - a + 1)); }
  function needsBreak(a, b) { return ones(a) < ones(b); }

  // a pair (a, b) for a level; a - b stays from 1 to 99
  function pair(kind, R) {
    var a, b;
    for (var g = 0; g < 200; g++) {
      if (kind === 'tens') { a = ri(4, 9, R) * 10; b = ri(1, tens(a) - 1, R) * 10; }
      else if (kind === 'nobreak') { a = ri(35, 99, R); b = ri(1, tens(a) - 1, R) * 10 + ri(0, ones(a), R); if (b < 11) continue; }
      else if (kind === 'break') { a = ri(31, 98, R); if (ones(a) === 9) continue; b = ri(1, tens(a) - 1, R) * 10 + ri(ones(a) + 1, 9, R); }
      else if (kind === 'zero') { a = ri(4, 9, R) * 10; b = ri(1, tens(a) - 1, R) * 10 + ri(1, 9, R); }
      if (a - b >= 1 && b >= 10) return { a: a, b: b };
    }
    return { a: 52, b: 27 };
  }

  var STORIES = [
    function (a, b) { return 'The Riyadh Metro train had ' + a + ' people on it. At the next station ' + b + ' people got off. How many people are still on the train?'; },
    function (a, b) { return 'A date farm packed ' + a + ' boxes of dates. It sold ' + b + ' boxes at the souq. How many boxes are left?'; },
    function (a, b) { return 'Our class needs ' + a + ' stamps for a reward. We have ' + b + ' stamps. How many more stamps do we need?'; },
    function (a, b) { return 'On Sports Day ' + a + ' children ran the race. ' + b + ' of them were in Grade 2. How many runners were not in Grade 2?'; },
    function (a, b) { return 'A juice stall had ' + a + ' cups. It used ' + b + ' cups this morning. How many cups does it have now?'; },
    function (a, b) { return 'Lina read ' + a + ' pages of her book. Omar read ' + b + ' pages. How many more pages did Lina read?'; }
  ];

  function kindFor(score, R) {
    var r = R();
    if (score < 30) return r < 0.3 ? 'tens' : 'nobreak';
    if (score < 60) return r < 0.75 ? 'break' : 'nobreak';
    if (score < 90) return r < 0.35 ? 'zero' : r < 0.65 ? 'story' : 'break';
    return r < 0.35 ? 'missing' : r < 0.6 ? 'story' : r < 0.8 ? 'zero' : 'break';
  }

  // the misconception a wrong answer points to (same tags as the sub-2d lesson)
  function detect(a, b, v) {
    var ans = a - b, tb = tens(b) * 10, ob = ones(b);
    if (v === ans) return null;
    if (v === a + b) return 'op-confusion';
    if (needsBreak(a, b)) {
      var sfl = Math.abs(tens(a) - tens(b)) * 10 + Math.abs(ones(a) - ones(b));
      if (v === sfl) return ones(a) === 0 ? 'across-zero' : 'smaller-from-larger';
      if (v === (tens(a) - tens(b)) * 10 || v === ans + 10) return ones(a) === 0 ? 'across-zero' : 'no-break';
    }
    if (tb && ob && (v === a - tb + ob || v === a + tb - ob)) return 'wrong-way';
    if (v === ans + 1) return 'count-start';
    if (v === ans - 1 || Math.abs(v - ans) === 10) return 'slip';
    return 'count-error';
  }

  function tip(tag, a, b) {
    var oa = ones(a), ob = ones(b);
    return {
      'op-confusion': 'You added. “Take away”, “left” and “how many more” mean subtract here.',
      'smaller-from-larger': 'In the ones you took ' + oa + ' from ' + ob + '. But it is ' + oa + ' take away ' + ob + ', and ' + oa + ' is too small. Break a ten first: then you have ' + (oa + 10) + ' ones.',
      'across-zero': 'There are 0 ones, so there is nothing to take ' + ob + ' from. Break a ten: 10 ones, take away ' + ob + '.',
      'no-break': 'When you break a ten, the tens go down by one. Remember to take it off the tens.',
      'wrong-way': 'Both jumps go back when you subtract. Take away the tens, then take away the ones.',
      'count-start': 'When you count back, don’t count the number you start on. The first jump lands one before it.',
      'slip': 'So close! Check each jump again.',
      'count-error': 'Try the jumps on the number line: take away the tens, then the ones.'
    }[tag] || '';
  }

  function make(score, R, recent) {
    for (var g = 0; g < 50; g++) {
      var kind = kindFor(score, R), base = kind === 'story' || kind === 'missing' ? (score >= 75 && R() < 0.7 ? 'break' : 'nobreak') : kind;
      var p = pair(base, R), key = p.a + '-' + p.b;
      if (recent.indexOf(key) >= 0) continue;
      var q = { key: key, a: p.a, b: p.b, kind: kind, level: score < 30 ? 1 : score < 60 ? 2 : score < 90 ? 3 : 4 };
      if (kind === 'missing') {
        var c = p.a - p.b, which = R() < 0.5 ? 'b' : 'a';
        q.ans = which === 'b' ? p.b : p.a;
        q.eq = which === 'b' ? [p.a, '−', '?', '=', c] : ['?', '−', p.b, '=', c];
        q.text = which === 'b' ? 'What number is missing?' : 'What number is missing?';
        q.say = which === 'b' ? p.a + ' minus what number equals ' + c + '?' : 'What number minus ' + p.b + ' equals ' + c + '?';
        q.check = function (v) { return v === q.ans; };
        q.detect = function () { return null; };
        q.explain = which === 'b'
          ? { steps: ['Start at ' + p.a + ' and jump back to ' + c + '.', 'The jumps add up to ' + p.b + ', so ' + p.a + ' − ' + p.b + ' = ' + c + '.'], line: { start: p.a, to: c } }
          : { steps: ['Undo the subtraction: add ' + p.b + ' back on to ' + c + '.', c + ' + ' + p.b + ' = ' + p.a + ', so ' + p.a + ' − ' + p.b + ' = ' + c + '.'], line: { start: c, to: p.a } };
      } else {
        q.ans = p.a - p.b;
        q.eq = [p.a, '−', p.b, '=', '?'];
        q.text = kind === 'story' ? STORIES[Math.floor(R() * STORIES.length)](p.a, p.b) : 'What is ' + p.a + ' − ' + p.b + '?';
        q.say = kind === 'story' ? q.text : 'What is ' + p.a + ' minus ' + p.b + '?';
        q.check = function (v) { return v === q.ans; };
        q.detect = function (v) { return detect(q.a, q.b, v); };
        var tb = tens(p.b) * 10, ob = ones(p.b), mid = p.a - tb;
        q.explain = { steps: [p.a + ' − ' + tb + ' = ' + mid + '  (take away ' + tens(p.b) + (tens(p.b) === 1 ? ' ten' : ' tens') + ')'].concat(ob ? [mid + ' − ' + ob + ' = ' + q.ans + '  (take away ' + ob + (ob === 1 ? ' one' : ' ones') + ')'] : []).concat(['So ' + p.a + ' − ' + p.b + ' = ' + q.ans + '.']), line: { start: p.a, to: q.ans } };
      }
      q.tip = function (tag) { return tip(tag, q.a, q.b); };
      q.places = q.ans >= 10 ? ['t', 'o'] : ['t', 'o'];
      q.tools = kind === 'missing' ? ['line'] : ['blocks', 'line'];
      return q;
    }
    return null;
  }

  (window.G23Practice = window.G23Practice || {}).skills = window.G23Practice.skills || {};
  window.G23Practice.skills['sub-2d'] = { id: 'sub-2d', title: 'Subtracting two-digit numbers', grade: '2', icon: '➖', lineMax: 100, jumps: [10, 1], make: make, detect: detect,
    levels: ['Take away tens and ones', 'Break a ten', 'Zeros and stories', 'Missing numbers'] };
})();
