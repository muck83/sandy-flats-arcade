/* ⚔️ The standalone Lane Clash's questions (lessons/L99.js, clash.html): the Unit 3 Check's own question bank.
   Loaded after review-u3.js (the generators) and check-u3.js (CU3.make, which builds and checks one question for a skill
   and level from a seed). The Clash takes number and multiple-choice questions, so each part of a Check question
   becomes one Clash question:
     mc (tap one)              → a multiple-choice question, as it is
     num (one typed number)    → a number question (fractions accepted; a fraction that isn't a tidy decimal allows 0.01)
     iv (interval notation)    → multiple choice: the right interval, the other box's answer (domain for range), and the
                                 same numbers with the brackets wrong
     set (a list in { })       → multiple choice: the right list, the other box's list, one value missing, one extra
   Parts that need two numbers, or have several right answers, stay out. Level 4 (Deep) questions are the ★★ ones.
   The seeds are fixed, so every device builds the same list in the same order (a question's place in the list has to
   match everywhere for team rallies and partner questions). */
(function () {
  'use strict';
  var CU = window.CU3, R3 = window.SFA_REVIEW3;
  var SEEDS = 3;   // questions per skill and level
  window.SFA_LESSON_POOL = function () {
    if (!CU || !R3) return [];
    var out = [];
    CU.IDS.forEach(function (sk) {
      for (var d = 1; d <= 4; d++) for (var k = 0; k < SEEDS; k++) {
        var it = null; try { it = CU.make(sk, d, 'clash' + k); } catch (e) { it = null; }
        if (it) fromItem(it, sk, d, k).forEach(function (q) { out.push(q); });
      }
    });
    // mix skills and levels so the list doesn't run f1, f1, f1… (the same mix on every device)
    var r = CU.rng(CU.hash('clash-u3-order'));
    return r.shuffle(out);
  };

  // the Check's HTML into the lesson's text: *bold*, maths spans and [[ink]] as plain characters
  function plain(h) {
    return String(h == null ? '' : h).replace(/<br\s*\/?>/gi, ' ').replace(/<b>([\s\S]*?)<\/b>/gi, '*$1*').replace(/<\/?[a-z][^>]*>/gi, '')
      .replace(/\[\[([\s\S]*?)\]\]/g, '$1').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
      .replace(/\*\s*\*/g, '').replace(/\s+/g, ' ').trim();
  }
  function seeded(key) { return CU.rng(CU.hash(key)); }
  function fracVal(f) { return f[0] / f[1]; }
  function tidy(f) { var d = f[1]; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1; }
  function flip(list, which) { return list.map(function (p) { var o = { a: p.a, b: p.b, ac: p.ac, bc: p.bc }; if (which !== 'b' && Array.isArray(p.a)) o.ac = !p.ac; if (which !== 'a' && Array.isArray(p.b)) o.bc = !p.bc; return o; }); }
  function mcOf(key, q, right, wrongs, why, base) {
    var seen = {}, opts = [right]; seen[right] = 1;
    wrongs.forEach(function (w) { if (w && !seen[w] && opts.length < 4) { seen[w] = 1; opts.push(w); } });
    if (opts.length < 3) return null;
    var sh = seeded(key).shuffle(opts);
    return Object.assign({ k: 'poll', q: q, opts: sh, ans: sh.indexOf(right), why: why }, base);
  }

  function fromItem(it, sk, d, k) {
    var out = [], stem = String(it.stem || ''), segs = stem.split(/<br\s*\/?>/i), intro = plain(segs[0]);
    var finals = (it.steps || []).filter(function (s) { return s.final; });
    var base = { hard: d >= 4, figHtml: it.figHtml || '', skill: sk, lv: d };
    it.parts.forEach(function (p, i) {
      var pq = plain(p.q), why = plain(finals.length === it.parts.length && finals[i] ? finals[i].why : (it.answer || '')), key = sk + d + k + i;
      var lead = intro;
      // "a. −3 < x < 3" under "Write each inequality…": ask about that one
      if (/^[a-d]\.\s/.test(pq)) { pq = pq.replace(/^[a-d]\.\s*/, ''); lead = intro.replace(/\beach\b/i, 'this'); }
      // a part that only repeats the question ("Is it a function?") adds nothing
      var ask = function (extra) { return (lead + (extra && lead.indexOf(extra) < 0 && !/^Is it a function\??$/i.test(extra) ? ' ' + extra : '')).trim(); };
      var q = null;
      if (p.kind === 'mc') {
        var opts = (p.opts || []).map(function (o) { return typeof o === 'string' ? plain(o) : ''; });
        if (opts.some(function (o) { return !o; }) || opts.filter(function (o, j) { return opts.indexOf(o) === j; }).length !== opts.length) return;
        q = Object.assign({ k: 'poll', q: ask(pq), opts: opts, ans: p.ans, why: why }, base);
      } else if (p.kind === 'num') {
        if (p.check || !p.ans || p.ans.length !== 1) return;
        var f = p.ans[0], lab = plain((p.labs || [])[0] || '').replace(/\s*=\s*$/, '');
        var extra = pq && !/^(Your answer:?|Answer:?|What is .*\?)$/i.test(pq) ? pq : lab && lead.indexOf(lab) < 0 ? 'What is ' + lab + '?' : '';
        q = Object.assign({ k: 'number', q: ask(extra), ans: fracVal(f), tol: tidy(f) ? 0 : 0.01, why: (f[1] !== 1 ? 'The answer is ' + CU.num.fs(f) + '. ' : '') + why }, base);
      } else if (p.kind === 'iv' || p.kind === 'set') {
        var txt = p.kind === 'iv' ? R3.ivTxt : R3.setTxt, labs = p.kind === 'iv' ? (p.labs || []) : [p.lab || 'Answer'];
        var answers = p.kind === 'iv' ? p.ans : [p.ans];
        // the Check asks for a set part by its own label; a two-box interval part asks for each box
        answers.forEach(function (A, j) {
          var name = plain(labs[j] || '').replace(/:\s*$/, ''), right = txt(A), wr = [];
          answers.forEach(function (B, m) { if (m !== j) wr.push(txt(B)); });
          // the set parts of one Check question are separate parts: the other one is the natural wrong answer
          if (p.kind === 'set') it.parts.forEach(function (o, m) { if (m !== i && o.kind === 'set') wr.push(R3.setTxt(o.ans)); });
          if (p.kind === 'iv') { wr.push(txt(flip(A))); wr.push(txt(flip(A, 'a'))); wr.push(txt(flip(A, 'b'))); }
          else {
            var vals = A.slice(), r = seeded(key + 's' + j);
            var drop = r.i(0, vals.length - 1);
            if (vals.length > 2) wr.push(R3.setTxt(vals.filter(function (v, x) { return x !== drop; })));
            var add = vals.length ? vals[vals.length - 1] + r.i(1, 3) : 1; wr.push(R3.setTxt(vals.concat([add])));
          }
          var which = /^(Domain|Range)$/i.test(name) ? 'What is the ' + name.toLowerCase() + '?' : pq && !/^Domain and range:?$/i.test(pq) && !/^(Domain|Range)\b/i.test(pq) ? pq : name ? 'What is the ' + name.toLowerCase() + '?' : '';
          var m2 = mcOf(key + 'v' + j, ask(which), right, wr, why, base);
          if (m2) out.push(m2);
        });
        return;
      }
      if (q && q.q) out.push(q);
    });
    return out;
  }
})();
