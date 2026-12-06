/* Module: Ratios and rates (g6-ratios, Grade 6, 6.RP.1-3), the Grade 6 flagship. Follows the Grade 6 section of
   curriculum/k10/MANIPULATIVES-RESEARCH.md: ratio language, equivalent ratios, unit rates, part-part-whole problems,
   percent as a rate per 100 and measurement conversion as a rate.
   Representations, in this order: the tape diagram (equal units for each quantity), the double number line (new tool
   g23/dnl.js: two aligned lines that grow only by whole batches, so the additive build-up 2 : 3, 4 : 5 cannot be made;
   splitting a batch finds the "1" mark for a unit rate), the ratio table (new tool in the same file: × and ÷ a row, or
   add two rows, each new row a new point on a linked graph), the graph through (0, 0), then symbols. Cross-
   multiplication is never taught; every method keeps the multiplicative structure in view.
   The detective uses the research's tags: additive-scaling (3 : 5 = 6 : 8), order-reversed (boys to girls answered as
   girls to boys), part-whole-mix (2 : 3 read as 2/3 of the whole), divide-wrong-way (12 riyals for 4 kg -> 0.33 per kg),
   scale-one-side (2 : 3 = 6 : 3), unit-rate-unit-missing (60, or "60 hours per km", for 60 km per hour); plus
   percent-as-count (25% of 40 answered 25), added for the percent questions.
   Contexts: an AISR bake sale and cafeteria drinks, rice and dates at a Riyadh souq, the Riyadh Metro, Diriyah, a
   Jeddah corniche run; tea in Nairobi, a flight to Nairobi, trains in Tokyo and a market in Lima for transfer.
   Wording is our own. Every answer is computed from its numbers and re-derived by g23/tools/validate.js. */
(function () {
  var S = G23.S;
  // the spoken form of a caption: ratios read "to", signs read aloud
  function spoken(cap) {
    return cap.replace(/(\d+(?:\.\d+)?) : (\d+(?:\.\d+)?|\?)/g, '$1 to $2').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/=/g, ' equals ')
      .replace(/(\d)%/g, '$1 percent').replace(/(\d+)\/(\d+)/g, '$1 over $2').replace(/\?/g, function (m, i, s) { return i === s.length - 1 ? '?' : ' what number '; })
      .replace(/AISR/g, 'A I S R').replace(/Diriyah/g, 'dir-EE-ya').replace(/ {2,}/g, ' ').trim();
  }
  function T(cap, sp) { var s = sp || spoken(cap); return s === cap ? S(cap) : S(cap, s); }
  function cyc(list, k) { var n = list.length, out = []; for (var i = 0; i < n; i++) out.push(list[(i - k + n * 3) % n]); return { choices: out, ans: k % n, orig: function (j) { return (j - k + n * 3) % n; } }; }
  function FD(o) { return window.G23Fig && G23Fig.dnl ? G23Fig.dnl(o) : ''; }
  function FT(o) { return window.G23Fig && G23Fig.dnlTape ? G23Fig.dnlTape(o) : ''; }
  function FTB(o) { return window.G23Fig && G23Fig.dnlTable ? G23Fig.dnlTable(o) : ''; }
  function FG(o) { return window.G23Fig && G23Fig.dnlGraph ? G23Fig.dnlGraph(o) : ''; }
  function words2(t) { return '<p class="pv-words">' + t + '</p>'; }
  function r2(x) { return Math.round(x * 100) / 100; }
  function R(x, y) { return x + ' : ' + y; }
  function isInt(x) { return Math.abs(x - Math.round(x)) < 1e-9; }

  /* ---------- detectors ---------- */
  // a : b = c : ?  (the answer is b × c / a)
  function detMiss(a, b, c) {
    var d = b * c / a;
    return function (v) {
      if (v === d) return [];
      if (v === b + (c - a) || v === b - (a - c)) return ['additive-scaling'];
      if (v === b) return ['scale-one-side'];
      if (isInt(a * c / b) && v === a * c / b) return ['order-reversed'];
      return ['slip'];
    };
  }
  function detTape(a, b, total, ask) {
    var u = total / (a + b), mine = ask ? b : a, other = ask ? a : b, ans = u * mine;
    return function (v) {
      if (v === ans) return [];
      if (v === u * other) return ['order-reversed'];
      if (isInt(total / other * mine) && v === total / other * mine) return ['part-whole-mix'];
      if (isInt(total / mine) && v === total / mine) return ['part-whole-mix'];
      return ['slip'];
    };
  }

  /* ---------- language: part to part, part to whole, the order of the words ---------- */
  // ask: 'yx' (ratio of Y to X) | 'xall' (X to everything) | 'fy' (fraction that is Y)
  function lang(ctx, x, y, nx, ny, ask, k, sup) {
    var list, tags;
    if (ask === 'yx') { list = [R(y, x), R(x, y), R(y, x + y)]; tags = [null, 'order-reversed', 'part-whole-mix']; }
    else if (ask === 'xall') { list = [R(x, x + y), R(x, y), R(x + y, x)]; tags = [null, 'part-whole-mix', 'order-reversed']; }
    else { list = [y + '/' + (x + y), y + '/' + x, x + '/' + (x + y)]; tags = [null, 'part-whole-mix', 'order-reversed']; }
    var q = ask === 'yx' ? 'What is the ratio of ' + ny + ' to ' + nx + '?' : ask === 'xall' ? 'What is the ratio of ' + nx + ' to all the ' + ctx.all + '?' : 'What fraction of the ' + ctx.all + ' are ' + ny + '?';
    var c = cyc(list, k);
    var it = { group: 'language', dim: 'concept', claim: 'language', kind: 'choose', fig: { html: FT({ rows: [{ name: nx, n: x }, { name: ny, n: y }], unit: '', right: [x, y], alt: x + ' ' + nx + ' and ' + y + ' ' + ny + ', one box each' }) },
      say: T(ctx.txt + ' ~ ' + q), choices: c.choices, ans: c.ans, detect: function (i) { var t = tags[c.orig(i)]; return t ? [t] : []; } };
    if (sup) { it.support = true; it.say = T(ctx.txt + ' ~ The first word goes first. ~ ' + q); }
    return it;
  }
  function langSay(x, y, nx, ny, k) {
    var c = cyc(['There are ' + y + ' ' + ny + ' for every ' + x + ' ' + nx, x + '/' + y + ' of the group are ' + nx, 'The ratio of ' + ny + ' to ' + nx + ' is ' + R(x, y)], k), tags = [null, 'part-whole-mix', 'order-reversed'];
    return { group: 'language', dim: 'concept', claim: 'language', kind: 'choose', fig: { html: words2('For every ' + x + ' ' + nx + ' there are ' + y + ' ' + ny + '.') },
      say: T('For every ' + x + ' ' + nx + ', ~ there are ' + y + ' ' + ny + '. ~~ Which sentence means the same?'), choices: c.choices, ans: c.ans, detect: function (i) { var t = tags[c.orig(i)]; return t ? [t] : []; } };
  }
  function microOrder() {
    return { group: 'language', dim: 'concept', support: true, micro: true, microFor: ['order-reversed'], screens: [
      { kind: 'talk', fig: { html: FT({ rows: [{ name: 'boys', n: 12 }, { name: 'girls', n: 15 }], unit: '', right: [12, 15] }) }, say: T('A ratio keeps the order of the words. ~ Boys to girls is 12 : 15. ~ Girls to boys is 15 : 12. ~ Same class, ~ different ratio.') },
      { kind: 'choose', fig: { html: FT({ rows: [{ name: 'dates', n: 7 }, { name: 'figs', n: 4 }], unit: '', right: [7, 4] }) }, say: T('A box has 7 dates and 4 figs. ~ What is the ratio of figs to dates?'), choices: ['4 : 7', '7 : 4', '4 : 11'], ans: 0,
        hint: T('Figs are named first, ~ so the figs number goes first.'), right: T('Yes. ~ Figs first: ~ 4 : 7.') }
    ] };
  }
  function microPartWhole() {
    return { group: 'language', dim: 'concept', support: true, micro: true, microFor: ['part-whole-mix'], screens: [
      { kind: 'talk', fig: { html: FT({ rows: [{ name: 'blue', n: 2 }, { name: 'white', n: 3 }], unit: '', total: '5 parts in all' }) }, say: T('Paint is 2 parts blue to 3 parts white. ~ That is part to part. ~ The whole tin has 2 + 3 = 5 parts, ~ so blue is 2/5 of the paint, ~ not 2/3.') },
      { kind: 'choose', fig: { html: FT({ rows: [{ name: 'red', n: 3 }, { name: 'green', n: 4 }], unit: '', total: '?' }) }, say: T('Beads are 3 red to 4 green. ~ What fraction of the beads are red?'), choices: ['3/7', '3/4', '4/7'], ans: 0,
        hint: T('Count all the parts first.'), right: T('Yes. ~ 3 + 4 = 7 parts, ~ and 3 of them are red: ~ 3/7.') }
    ] };
  }

  /* ---------- equivalent ratios: multiply or divide both ---------- */
  function equivMiss(a, b, c, nm, sup) {
    var d = b * c / a, m = c / a, calc = isInt(m) ? [b, '×', m] : [b, '÷', a / c];
    var it = { group: 'equiv', dim: 'procedure', claim: 'equiv', kind: 'dial', ans: d, data: { calc: calc }, dial: { places: d >= 100 ? ['h', 't', 'o'] : ['t', 'o'] },
      fig: { html: FTB({ names: nm, rows: [[a, b], [c, '?']] }) }, say: T('These ratios are equivalent. ~ ' + R(a, b) + ' = ' + R(c, '?')), detect: detMiss(a, b, c) };
    if (sup) { it.support = true; it.fig = { html: FTB({ names: nm, rows: [[a, b], [c, '?']], ops: [{ from: 0, to: 1, txt: isInt(m) ? '×' + m : '÷' + (a / c) }] }) }; it.say = T('The top number went ' + (isInt(m) ? '× ' + m : '÷ ' + (a / c)) + '. ~ Do the same to the other number. ~ ' + R(a, b) + ' = ' + R(c, '?')); }
    return it;
  }
  function equivWhich(a, b, m, nm, k) {
    var c = cyc([R(a * m, b * m), R(a * m, b + a * m - a), R(a * m, b)], k), tags = [null, 'additive-scaling', 'scale-one-side'];
    return { group: 'equiv', dim: 'concept', claim: 'equiv', kind: 'choose', fig: { html: words2(nm + ': ' + R(a, b)) }, say: T('A mix is ' + R(a, b) + ', ~ ' + nm + '. ~~ Which bigger mix tastes exactly the same?'), choices: c.choices, ans: c.ans,
      detect: function (i) { var t = tags[c.orig(i)]; return t ? [t] : []; } };
  }
  function equivLine(a, b, target, names, say) {
    return { group: 'equiv', dim: 'procedure', claim: 'equiv', kind: 'tool', tool: 'dnl', cfg: { a: a, b: b, names: names, readout: 'hidden', max: 8 },
      check: function (st) { return !!st.sel && st.sel.top === target; }, example: { batches: target / a, sel: target }, detect: function () { return ['slip']; },
      diag: function (st) { return st.end.top < target ? T('Add whole batches ~ until the top line reaches ' + target + '.') : !st.sel || st.sel.top !== target ? T('Now tap the tick at ' + target + ' on the top line.') : null; },
      say: T(say) };
  }
  function equivTable(a, b, target, names, say) {
    return { group: 'equiv', dim: 'procedure', claim: 'equiv', kind: 'tool', tool: 'rtable', cfg: { a: a, b: b, names: names },
      check: function (st) { return st.rows.some(function (r) { return r[0] === target; }); }, example: { rows: [[a, b], [target, b * target / a]] }, detect: function () { return ['slip']; },
      diag: function () { return T('Pick a row, ~ then multiply or divide it. ~ You need ' + target + ' in the first column.'); }, say: T(say) };
  }
  function microAdditive() {
    return { group: 'equiv', dim: 'concept', support: true, micro: true, microFor: ['additive-scaling'], screens: [
      { kind: 'talk', fig: { html: FT({ rows: [{ name: 'blue', n: 2 }, { name: 'white', n: 5 }], unit: '' }) + FT({ rows: [{ name: 'blue', n: 5 }, { name: 'white', n: 8 }], unit: '' }) },
        say: T('Ali has paint 2 blue : 5 white. ~ He adds 3 of each: ~ 5 : 8. ~ Look: ~ the new tin is much bluer. ~ Adding the same amount changes the colour.') },
      { kind: 'tool', tool: 'dnl', cfg: { a: 2, b: 5, names: ['blue (cups)', 'white (cups)'], readout: 'live', max: 6 }, check: function (st) { return st.batches === 3; }, example: { batches: 3 },
        diag: function () { return T('Press + ~ to add whole batches.'); }, say: T('A batch is 2 blue with 5 white. ~ Make 3 batches.'), done: T('3 batches: ~ 6 : 15. ~ Both numbers × 3, ~ so the colour stays the same.') },
      { kind: 'dial', fig: { html: FTB({ names: ['blue', 'white'], rows: [[2, 5], [8, '?']] }) }, ans: 20, data: { calc: [5, '×', 4] }, dial: { places: ['t', 'o'] }, say: T('2 : 5 = 8 : ? ~ What did the blue go times?'), done: T('20! ~ 2 × 4 = 8, ~ so 5 × 4 = 20.') }
    ] };
  }
  function microOneSide() {
    return { group: 'equiv', dim: 'concept', support: true, micro: true, microFor: ['scale-one-side'], screens: [
      { kind: 'talk', fig: { html: FTB({ names: ['eggs', 'flour (cups)'], rows: [[2, 3], [6, 9]], ops: [{ from: 0, to: 1, txt: '×3' }] }) }, say: T('To make 3 times the recipe, ~ everything goes × 3. ~ 2 eggs : 3 cups becomes 6 : 9, ~ not 6 : 3.') },
      { kind: 'dial', fig: { html: FTB({ names: ['eggs', 'flour (cups)'], rows: [[3, 4], [12, '?']], ops: [{ from: 0, to: 1, txt: '×4' }] }) }, ans: 16, data: { calc: [4, '×', 4] }, dial: { places: ['t', 'o'] }, say: T('3 : 4 = 12 : ? ~ The eggs went × 4. ~ So the flour goes × 4 too.'), done: T('16. ~ Both quantities, ~ the same factor.') }
    ] };
  }

  /* ---------- unit rates ---------- */
  function unitDial(total, count, nm, say, sup) {
    var u = total / count;
    var it = { group: 'unit', dim: 'procedure', claim: 'unit', kind: 'dial', ans: u, data: { calc: [total, '÷', count] }, dial: { places: ['h', 't', 'o'] }, say: T(say),
      detect: function (v) { return v === total * count ? ['divide-wrong-way'] : v === total - count ? ['additive-scaling'] : ['slip']; } };
    if (sup) { it.support = true; it.fig = { html: FD({ a: count, b: total, batches: 1, split: count, names: nm, hideBot: [1], sel: 1 }) }; it.say = T(say + ' ~ The line is split into ' + count + ' equal pieces. ~ Find the number under 1.'); }
    return it;
  }
  function unitPick(total, count, per, of, k) {
    var u = total / count, c = cyc([u + ' ' + per + ' per ' + of, r2(count / total) + ' ' + per + ' per ' + of, u + ' ' + of + 's per ' + per], k), tags = [null, 'divide-wrong-way', 'unit-rate-unit-missing'];
    return { group: 'unit', dim: 'concept', claim: 'unit', kind: 'choose', fig: { html: words2(total + ' ' + per + ' for ' + count + ' ' + of + 's') }, say: T(total + ' ' + per + ' for ' + count + ' ' + of + 's. ~~ What is the unit rate in ' + per + ' per ' + of + '?'),
      choices: c.choices, ans: c.ans, detect: function (i) { var t = tags[c.orig(i)]; return t ? [t] : []; } };
  }
  function unitSplit(a, b, names, say) {
    return { group: 'unit', dim: 'procedure', claim: 'unit', kind: 'tool', tool: 'dnl', cfg: { a: a, b: b, names: names, allow: { batch: false, split: true }, splits: [1, 2, 3, 4, 5, 6], readout: 'live' },
      check: function (st) { return !!st.sel && st.sel.top === 1; }, example: { split: a, sel: 1 }, detect: function () { return ['slip']; },
      diag: function (st) { return !st.marks.some(function (m) { return m.top === 1; }) ? T('There is no tick at 1 yet. ~ Split the batch into more equal pieces.') : T('Now tap the tick at 1.'); }, say: T(say) };
  }
  function unitMany(n1, cost, n2, say) {
    var ans = cost / n1 * n2;
    return { group: 'unit', dim: 'procedure', claim: 'unit', kind: 'dial', ans: ans, data: { calc: [cost, '÷', n1, '×', n2] }, dial: { places: ans >= 100 ? ['h', 't', 'o'] : ['t', 'o'] }, say: T(say),
      detect: function (v) { return v === cost + (n2 - n1) ? ['additive-scaling'] : ['slip']; } };
  }
  function microDivide() {
    return { group: 'unit', dim: 'concept', support: true, micro: true, microFor: ['divide-wrong-way'], screens: [
      { kind: 'talk', fig: { html: FD({ a: 4, b: 12, batches: 1, split: 4, names: ['rice (kg)', 'cost (riyals)'], sel: 1 }) }, say: T('12 riyals for 4 kg. ~ We want riyals for 1 kg. ~ Split the 4 kg into 4 equal pieces, ~ and split the 12 riyals the same way: ~ 12 ÷ 4 = 3 riyals per kg.') },
      { kind: 'tool', tool: 'dnl', cfg: { a: 5, b: 20, names: ['dates (kg)', 'cost (riyals)'], allow: { batch: false, split: true }, splits: [1, 2, 3, 4, 5, 6], readout: 'live' }, check: function (st) { return !!st.sel && st.sel.top === 1; }, example: { split: 5, sel: 1 },
        diag: function () { return T('Split into 5 pieces, ~ then tap the tick at 1 kg.'); }, say: T('20 riyals for 5 kg of dates. ~ Split the batch to find 1 kg, ~ then tap it.'), done: T('4 riyals per kg. ~ Divide the riyals by the kilograms: ~ 20 ÷ 5.') }
    ] };
  }
  function microUnits() {
    return { group: 'unit', dim: 'concept', support: true, micro: true, microFor: ['unit-rate-unit-missing'], screens: [
      { kind: 'talk', fig: { html: FD({ a: 3, b: 180, batches: 1, split: 3, names: ['time (hours)', 'distance (km)'], sel: 1 }) }, say: T('180 km in 3 hours. ~ The tick at 1 hour is 60 km. ~ So the rate is 60 km per hour. ~ The number alone does not say what it counts.') },
      { kind: 'choose', fig: { html: words2('300 m in 5 minutes') }, say: T('A runner on the Jeddah corniche goes 300 m in 5 minutes. ~ Which is the unit rate?'), choices: ['60 m per minute', '60', '60 minutes per m'], ans: 0,
        hint: T('Which one says what is counted, ~ and per what?'), right: T('Yes. ~ 60 metres for each 1 minute.') }
    ] };
  }

  /* ---------- tape diagrams: part-part-whole ---------- */
  function tapeTotal(a, b, total, na, nb, ask, say, sup) {
    var u = total / (a + b), ans = u * (ask ? b : a);
    var it = { group: 'tape', dim: 'procedure', claim: 'tape', kind: 'dial', ans: ans, data: { calc: [total, '÷', a + b, '×', ask ? b : a] }, dial: { places: ans >= 100 ? ['h', 't', 'o'] : ['t', 'o'] },
      fig: { html: FT({ rows: [{ name: na, n: a }, { name: nb, n: b }], unit: '', total: 'total ' + total }) }, say: T(say), detect: detTape(a, b, total, ask) };
    if (sup) { it.support = true; it.fig = { html: FT({ rows: [{ name: na, n: a }, { name: nb, n: b }], unit: '?', total: 'total ' + total }) }; it.say = T(say + ' ~ There are ' + (a + b) + ' equal boxes. ~ Each box is ' + total + ' ÷ ' + (a + b) + '.'); }
    return it;
  }
  function tapeDiff(a, b, diff, na, nb, ask, say) {
    var u = diff / (b - a), ans = u * (ask ? b : a);
    return { group: 'tape', dim: 'procedure', claim: 'tape', kind: 'dial', ans: ans, data: { calc: [diff, '÷', b - a, '×', ask ? b : a] }, dial: { places: ans >= 100 ? ['h', 't', 'o'] : ['t', 'o'] },
      fig: { html: FT({ rows: [{ name: na, n: a }, { name: nb, n: b }], unit: '' }) }, say: T(say),
      detect: function (v) { if (v === ans) return []; if (v === u * (ask ? a : b)) return ['order-reversed']; if (v === diff * (ask ? b : a)) return ['part-whole-mix']; return ['slip']; } };
  }
  function microTape() {
    return { group: 'tape', dim: 'concept', support: true, micro: true, microFor: ['part-whole-mix'], screens: [
      { kind: 'talk', fig: { html: FT({ rows: [{ name: 'red', n: 3 }, { name: 'yellow', n: 5 }], unit: 6, right: [18, 30], total: 'total 48' }) }, say: T('Beads are 3 red : 5 yellow, ~ 48 in all. ~ Draw 3 boxes and 5 boxes, ~ all the same size. ~ 8 boxes make 48, ~ so each box is 6. ~ Red is 3 × 6 = 18, ~ yellow 5 × 6 = 30.') },
      { kind: 'dial', fig: { html: FT({ rows: [{ name: 'boys', n: 2 }, { name: 'girls', n: 3 }], unit: '?', total: 'total 35' }) }, ans: 7, data: { calc: [35, '÷', 5] }, dial: { places: ['t', 'o'] }, say: T('Boys to girls is 2 : 3, ~ and there are 35 students. ~ How many students in each box?'), done: T('7 in each box. ~ So 14 boys and 21 girls.') }
    ] };
  }

  /* ---------- percent as a rate per 100 ---------- */
  function pctLine(whole, p, part, hideTop, hideBot) {
    return FD({ pairs: [[0, 0, '0', '0%'], [part, p, hideTop ? '?' : String(part), hideBot ? '?' : p + '%'], [whole, 100, String(whole), '100%']], names: ['number', 'percent'], scale: whole * 1.06 });
  }
  function pctPart(whole, p, say, sup) {
    var ans = whole * p / 100;
    var it = { group: 'percent', dim: 'procedure', claim: 'percent', kind: 'dial', ans: ans, data: { calc: [whole, '×', p, '÷', 100] }, dial: { places: ans >= 100 ? ['h', 't', 'o'] : ['t', 'o'] }, fig: { html: pctLine(whole, p, ans, true, false) }, say: T(say),
      detect: function (v) { return v === p ? ['percent-as-count'] : v === whole - ans ? ['part-whole-mix'] : ['slip']; } };
    if (sup) {
      it.support = true;
      var pairs = [[0, 0, '0', '0%']]; for (var q = 10; q <= 100; q += 10) pairs.push([whole * q / 100, q, q === p ? '?' : q === 10 || q === 100 ? String(whole * q / 100) : '', q % 50 === 0 || q === 10 || q === p ? q + '%' : '']);
      it.fig = { html: FD({ pairs: pairs, names: ['number', 'percent'], scale: whole * 1.06 }) }; it.say = T(say + ' ~ 10% is ' + whole + ' ÷ 10 = ' + whole / 10 + '. ~ Count up in tens of percent.');
    }
    return it;
  }
  function pctFind(part, whole, say) {
    var ans = part * 100 / whole;
    return { group: 'percent', dim: 'procedure', claim: 'percent', kind: 'dial', ans: ans, data: { calc: [part, '×', 100, '÷', whole] }, dial: { places: ['h', 't', 'o'] }, fig: { html: pctLine(whole, ans, part, false, true) }, say: T(say),
      detect: function (v) { return v === part ? ['percent-as-count'] : v === 100 - ans ? ['part-whole-mix'] : ['slip']; } };
  }
  function pctWhole(part, p, say) {
    var ans = part * 100 / p;
    return { group: 'percent', dim: 'procedure', claim: 'percent', kind: 'dial', ans: ans, data: { calc: [part, '×', 100, '÷', p] }, dial: { places: ['h', 't', 'o'] },
      fig: { html: FD({ pairs: [[0, 0, '0', '0%'], [part, p, String(part), p + '%'], [ans, 100, '?', '100%']], names: ['number', 'percent'], scale: ans * 1.06 }) }, say: T(say),
      detect: function (v) { return v === part ? ['percent-as-count'] : isInt(part * p / 100) && v === part * p / 100 ? ['divide-wrong-way'] : ['slip']; } };
  }
  function microPct() {
    return { group: 'percent', dim: 'concept', support: true, micro: true, microFor: ['percent-as-count'], screens: [
      { kind: 'talk', fig: { html: FD({ pairs: [[0, 0, '0', '0%'], [10, 25, '10', '25%'], [20, 50, '20', '50%'], [30, 75, '30', '75%'], [40, 100, '40', '100%']], names: ['students', 'percent'], scale: 42 }) },
        say: T('Percent means per 100. ~ 25% is 25 out of every 100. ~ In a class of 40, ~ 100% is all 40 students, ~ so 25% is a quarter of them: ~ 10 students, ~ not 25.') },
      { kind: 'dial', fig: { html: pctLine(60, 50, 30, true, false) }, ans: 30, data: { calc: [60, '×', 50, '÷', 100] }, dial: { places: ['t', 'o'] }, say: T('100% is 60. ~ What is 50% of 60?'), done: T('30. ~ Half of the whole, ~ because 50 is half of 100.') }
    ] };
  }

  /* ---------- more than one way (the Flexible dimension) ---------- */
  function flexTapeLine(a, b, total, na, nb) {
    var u = total / (a + b), A = u * a, B = u * b;
    var ch = cyc([R(A, B), R(A, total), R(a + (A - a), b + (A - a))], 1);
    if (ch.choices[2] === ch.choices[0]) ch = cyc([R(A, B), R(A, total), R(B, A)], 1);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'dial', ans: A, data: { calc: [total, '÷', a + b, '×', a] }, dial: { places: ['t', 'o'] }, fig: { html: FT({ rows: [{ name: na, n: a }, { name: nb, n: b }], unit: '', total: 'total ' + total }) }, detect: detTape(a, b, total, 0),
        say: T(na + ' to ' + nb + ' is ' + R(a, b) + ', ~ ' + total + ' in all. ~ How many ' + na + '?') },
      { kind: 'choose', fig: { html: FD({ a: a, b: b, batches: u, names: [na, nb] }) }, say: T('A second way: ~ a double number line of ' + R(a, b) + ' batches. ~ Which tick pair makes ' + total + ' in all?'), choices: ch.choices, ans: ch.ans,
        detect: function (i) { var j = ch.orig(i); return j === 1 ? ['part-whole-mix'] : ['additive-scaling']; } }
    ] };
  }
  function flexUnitTable(n1, cost, n2, item) {
    var u = cost / n1, ans = u * n2, ch = cyc([u + ' riyals per ' + item + ', then × ' + n2, (cost - n1) + ' riyals per ' + item + ', then × ' + n2, r2(n1 / cost) + ' riyals per ' + item + ', then × ' + n2], 2);
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'dial', ans: ans, data: { calc: [cost, '÷', n1, '×', n2] }, dial: { places: ans >= 100 ? ['h', 't', 'o'] : ['t', 'o'] }, fig: { html: FTB({ names: [item + 's', 'riyals'], rows: [[n1, cost], [n2, '?']] }) },
        detect: function (v) { return v === cost + n2 - n1 ? ['additive-scaling'] : ['slip']; }, say: T(n1 + ' ' + item + 's cost ' + cost + ' riyals. ~ How much do ' + n2 + ' cost?') },
      { kind: 'choose', fig: { html: words2(n1 + ' ' + item + 's → ' + cost + ' riyals') }, say: T('Now a second way: ~ the unit rate. ~ Which gives the same answer?'), choices: ch.choices, ans: ch.ans,
        detect: function (i) { var j = ch.orig(i); return j === 1 ? ['additive-scaling'] : ['divide-wrong-way']; } }
    ] };
  }
  function flexTableTool(a, b, c, nm) {
    var d = b * c / a;
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
      { kind: 'dial', ans: d, data: { calc: [b, '×', c / a] }, dial: { places: d >= 100 ? ['h', 't', 'o'] : ['t', 'o'] }, fig: { html: words2(R(a, b) + ' = ' + R(c, '?')) }, detect: detMiss(a, b, c), say: T('Work it out your way. ~ ' + R(a, b) + ' = ' + R(c, '?')) },
      { kind: 'tool', tool: 'rtable', cfg: { a: a, b: b, names: nm }, check: function (st) { return st.rows.some(function (r) { return r[0] === c && r[1] === d; }); }, example: { rows: [[a, b], [c, d]] },
        diag: function () { return T('Pick the first row ~ and multiply it so the first column shows ' + c + '.'); }, detect: function () { return ['slip']; }, say: T('Now build it in the ratio table. ~ Make the row ' + R(c, d) + '. ~ Watch the graph.') }
    ] };
  }
  function flexSupport() {
    return { group: 'twoways', dim: 'flexible', claim: 'flexible', support: true, kind: 'dial', ans: 15, data: { calc: [40, '÷', 8, '×', 3] }, dial: { places: ['t', 'o'] },
      fig: { html: FT({ rows: [{ name: 'mango', n: 3 }, { name: 'water', n: 5 }], unit: 5, total: 'total 40' }) + FD({ a: 3, b: 5, batches: 5, names: ['mango', 'water'], sel: 15 }) },
      detect: function (v) { return v === 25 ? ['order-reversed'] : ['slip']; }, say: T('Mango to water is 3 : 5, ~ 40 cups in all. ~ The tape says each box is 5. ~ The line says 5 batches. ~ How many cups of mango?') };
  }
  function microTwoWays() {
    return { group: 'twoways', dim: 'flexible', support: true, micro: true, microFor: [], screens: [
      { kind: 'talk', fig: { html: FT({ rows: [{ name: 'red', n: 3 }, { name: 'yellow', n: 5 }], unit: 6, total: 'total 48' }) + FD({ a: 3, b: 5, batches: 6, names: ['red', 'yellow'], sel: 18 }) },
        say: T('One problem, two pictures. ~ The tape: 8 boxes make 48, ~ so each box is 6. ~ The line: 6 batches of 3 : 5 make 18 : 30. ~ Each box is 6; ~ there are 6 batches. ~ Same answer: 18 red.') },
      { kind: 'dial', fig: { html: FD({ a: 2, b: 3, batches: 7, names: ['boys', 'girls'], hideBot: [14] }) }, ans: 21, data: { calc: [3, '×', 7] }, dial: { places: ['t', 'o'] }, say: T('Boys to girls is 2 : 3. ~ There are 14 boys. ~ How many girls?'), done: T('21. ~ 7 batches: ~ 2 × 7 and 3 × 7.') }
    ] };
  }

  /* ---------- transfer ---------- */
  function buy(say, o1, o2, ans, fig) {
    var choices = [o1, o2, 'They are the same'];
    return { group: 'compare', claim: 'apply', kind: 'choose', fig: { html: fig }, say: T(say), choices: choices, ans: ans,
      detect: function (i) { return i === 2 ? ['additive-scaling'] : ['divide-wrong-way']; } };
  }
  function convert(say, ans, calc, places, fig, low) {
    return { group: 'convert', claim: 'apply', kind: 'dial', ans: ans, data: { calc: calc }, dial: { places: places }, fig: { html: fig }, say: T(say),
      detect: function (v) { return v === low ? ['unit-rate-unit-missing'] : ['divide-wrong-way']; } };
  }

  G23.module({
    id: 'g6-ratios', title: 'Ratios and rates', grade: '6', strand: 'Ratios and proportional relationships', icon: '⚖️', retainGroups: ['equiv', 'unit', 'tape'],
    autoFrac: true, // g23/engine.js draws plain fractions (2/5) stacked in captions, feedback, choices, notes and figures
    claims: {
      'language': 'Uses ratio language for part to part and part to whole, in the order the words give',
      'equiv': 'Makes equivalent ratios by multiplying or dividing both quantities by the same number',
      'unit': 'Finds a unit rate (how much for 1) and names its units',
      'tape': 'Solves part-part-whole ratio problems with a tape diagram (given a total or a difference)',
      'percent': 'Uses percent as a rate per 100 to find a part, a percent or a whole',
      'graph': 'Sees equivalent ratios as points on a straight line through (0, 0)',
      'flexible': 'Solves the same ratio problem two ways (tape and double number line, table and unit rate)',
      'apply': 'Uses ratio reasoning in new problems (better buys, measurement conversion, reading a graph)'
    },
    misconceptions: {
      'additive-scaling': { label: 'Adds the same amount to both quantities (3 : 5 = 6 : 8)', foundational: true, warmup: 'rat-add' },
      'scale-one-side': { label: 'Scales only one quantity (2 : 3 = 6 : 3)', warmup: 'rat-add' },
      'order-reversed': { label: 'Writes the ratio in the wrong order (boys to girls 2 : 3 answered 3 : 2)', warmup: 'rat-order' },
      'part-whole-mix': { label: 'Mixes part to part with part to whole (2 : 3 read as 2/3 of the total)', foundational: true, warmup: 'rat-pw' },
      'divide-wrong-way': { label: 'Divides the wrong way for a unit rate (12 riyals for 4 kg → 0.33 per kg)', warmup: 'rat-unit' },
      'unit-rate-unit-missing': { label: 'Leaves out or mixes up the units of a rate (60, or 60 hours per km)', warmup: 'rat-unit' },
      'percent-as-count': { label: 'Treats a percent as a count (25% of 40 = 25)', warmup: 'rat-pct' }
    },
    probes: {
      'additive-scaling': { confirm: [0, 2],
        screen: { kind: 'choose', say: T('Quick question. ~ A drink is 2 cups mango to 3 cups water. ~ Which mix tastes the same?'), choices: ['4 mango : 5 water', '4 mango : 6 water', '3 mango : 4 water'], ans: 1 } },
      'scale-one-side': { confirm: [0, 3], alt: { 1: 'additive-scaling' },
        screen: { kind: 'choose', say: T('Quick question. ~ Make 3 times a recipe of 2 eggs : 3 cups flour. ~ What do you get?'), choices: ['6 eggs : 3 cups', '5 eggs : 6 cups', '6 eggs : 9 cups', '2 eggs : 9 cups'], ans: 2 } },
      'order-reversed': { confirm: [0],
        screen: { kind: 'choose', say: T('Quick question. ~ A class has 12 boys and 15 girls. ~ What is the ratio of girls to boys?'), choices: ['12 : 15', '15 : 12'], ans: 1 } },
      'part-whole-mix': { confirm: [0], alt: { 2: 'order-reversed' },
        screen: { kind: 'choose', say: T('Quick question. ~ Paint is 2 parts blue to 3 parts white. ~ What fraction of the paint is blue?'), choices: ['2/3', '2/5', '3/5'], ans: 1 } },
      'divide-wrong-way': { confirm: [1],
        screen: { kind: 'choose', say: T('Quick question. ~ 12 riyals for 4 kg. ~ Which division gives riyals per kg?'), choices: ['12 ÷ 4', '4 ÷ 12'], ans: 0 } },
      'unit-rate-unit-missing': { confirm: [0, 2],
        screen: { kind: 'choose', say: T('Quick question. ~ A car goes 180 km in 3 hours. ~ Which is the unit rate?'), choices: ['60', '60 km per hour', '60 hours per km'], ans: 1 } },
      'percent-as-count': { confirm: [1, 2],
        screen: { kind: 'choose', say: T('Quick question. ~ What does 30% of a class mean?'), choices: ['30 out of every 100 students', '30 students', '30 students out of the class, whatever its size'], ans: 0 } }
    },
    howOptions: ['I used a tape diagram', 'I used a double number line', 'I used a ratio table', 'I found the unit rate', 'I just knew it'],
    warmups: {
      'rat-add': { title: 'Is it still the same colour?', skill: 'g6-ratios',
        demo: { tool: 'dnl', cfg: { a: 2, b: 5, names: ['blue (cups)', 'white (cups)'], readout: 'live', max: 6 } },
        launch: 'Write "2 blue : 5 white". Say: "Ali wants more paint, so he adds 3 cups of each: 5 : 8. Sara doubles it: 4 : 10. Whose paint matches?"',
        steps: ['Vote, then draw both tins as tape diagrams: Ali\'s tin has far more blue in it.', 'Show the double number line: + adds a whole batch, 2 blue with 5 white. 4 : 10 is on it; 5 : 8 never is.', 'Ask what is always true of the pairs on the line (both numbers × the same factor).'],
        talk: ['Why can\'t the line add 3 blue on its own?', 'Is 1 : 2.5 on the same line? Where?'],
        listen: 'Listen for "times both by the same number". Students who choose 5 : 8 are thinking about differences, not ratios.' },
      'rat-order': { title: 'Boys to girls, or girls to boys?', skill: 'g6-ratios',
        demo: { tool: 'rtable', cfg: { a: 12, b: 15, names: ['boys', 'girls'] } },
        launch: 'Say: "Our class has 12 boys and 15 girls. Write the ratio of girls to boys." Collect answers without comment.',
        steps: ['Sort answers into 15 : 12 and 12 : 15.', 'Point at the words: the first quantity named goes first.', 'Ask for girls to all students (15 : 27), then boys to all (12 : 27).'],
        talk: ['Is 12 : 15 wrong, or is it the answer to a different question?', 'Which ratio would the head of school want for "girls per boy"?'],
        listen: 'Listen for "it keeps the order of the words". Students who write 12 : 15 may read the numbers in the order they appear.' },
      'rat-pw': { title: 'Is blue two thirds?', skill: 'g6-ratios',
        demo: { tool: 'dnl', cfg: { a: 2, b: 3, names: ['blue (parts)', 'white (parts)'], readout: 'live' } },
        launch: 'Write "2 parts blue to 3 parts white". Ask: "What fraction of the tin is blue?" Take answers: 2/3 or 2/5?',
        steps: ['Draw a tape: 2 blue boxes and 3 white boxes, all the same size.', 'Count all the boxes: 5. Blue is 2 of the 5.', 'Contrast part to part (2 : 3) with part to whole (2 : 5).'],
        talk: ['When could 2/3 be right? (blue compared to white: blue is 2/3 as much as white)', 'If the tin holds 20 litres, how much is blue?'],
        listen: 'Listen for "count all the parts". Students who say 2/3 are using the ratio numbers as a fraction of the whole.' },
      'rat-unit': { title: 'Riyals per kilo, or kilos per riyal?', skill: 'g6-ratios',
        demo: { tool: 'dnl', cfg: { a: 4, b: 12, names: ['rice (kg)', 'cost (riyals)'], allow: { batch: false, split: true }, splits: [1, 2, 3, 4, 5, 6], readout: 'live' } },
        launch: 'Say: "At the souq, 4 kg of rice costs 12 riyals. What is the price per kilo?" One student says 3, another says 0.33.',
        steps: ['On the double number line, split the batch until a tick lands on 1 kg.', 'Read the partner tick: 3 riyals. Write 3 riyals per kg.', 'Then ask what 0.33 means (kg per riyal: how much rice 1 riyal buys).'],
        talk: ['Both numbers are unit rates. What makes one the answer here?', 'Why must we write the units?'],
        listen: 'Listen for "per one kilo" and named units. Students who give 0.33 riyals per kg divided the wrong way.' },
      'rat-pct': { title: 'Is 25% just 25?', skill: 'g6-ratios',
        demo: { tool: 'dnl', cfg: { a: 10, b: 25, names: ['students', 'percent'], readout: 'live', max: 4 } },
        launch: 'Say: "25% of our 40 students walk to school. How many walk?" Some will say 25.',
        steps: ['Draw a double number line: 0 to 40 students on top, 0% to 100% below.', 'Add batches of 10 students : 25%. Four batches reach 40 : 100%.', 'Read the partner of 25%: 10 students.'],
        talk: ['When would 25% be 25 students?', 'What is 25% of 80? Of 12?'],
        listen: 'Listen for "per hundred" and "100% is the whole class". Students who say 25 treat the percent as a count.' }
    },
    fb: {
      right: [S('Yes. ~ That\'s it.'), S('Correct.'), S('Well reasoned.')],
      tryAgain: S('Not quite. ~ Have another look.'),
      onePlace: S('Check one number at a time.'),
      reveal: S('Not this time. ~ Here is the answer. ~ Take a look.'),
      supportNext: S('Not this time. ~ Here is the answer. ~ Next, ~ let\'s look at it together.'),
      showMe: S('Here is one way. ~ Take a look.'),
      slip: S('That looks like a small slip. ~ Here is the answer. ~ Let\'s try another one.'),
      reversed: S('Check which digit goes in each place.'), packOnes: S('You have 10 or more ones.'), packTens: S('You have 10 or more tens.'),
      checkH: S('Check your hundreds.'), checkT: S('Check your tens.'), checkO: S('Check your ones.'), zeroTens: S('The tens digit is zero.'), zeroOnes: S('The ones digit is zero.'),
      dialHint: S('Not quite. ~ What did one quantity get multiplied by? ~ Do the same to the other.'),
      solveHint: S('Not quite. ~ A diagram can help.'),
      'hint_additive-scaling': S('Adding the same amount to both changes the ratio. ~ Multiply both by the same number.'),
      'hint_scale-one-side': S('Both quantities change together. ~ Multiply the other one too.'),
      'hint_order-reversed': S('Check the order. ~ The first thing named goes first.'),
      'hint_part-whole-mix': S('Is that a part or the whole? ~ Count all the parts.'),
      'hint_divide-wrong-way': S('Per one of what? ~ Divide by the amount you want one of.'),
      'hint_unit-rate-unit-missing': S('Say what the number counts, ~ and per what.'),
      'hint_percent-as-count': S('Percent means per 100. ~ 100% is the whole amount.'),
      switchAsk: S('Yes. ~ Now show it a different way.'),
      switchAskTool: S('Yes. ~ Now show it with a diagram.'),
      switchDifferent: S('That is the same kind of way. ~ Try a different one.'),
      switchLand: S('Use the tool to reach the answer, ~ then check.'),
      switchDone: S('Two different ways, ~ the same answer.'),
      howAsk: S('You did it without a diagram. ~ How did you work it out?'),
      howThanks: S('Thanks for explaining your method.'),
      sameWay: S('You already found that way.'), anotherWay: S('Another way. ~ Keep going.'),
      noteTry: S('Try another word.'), notesDone: S('Your notes are complete.'),
      probeThanks: S('Thanks. ~ That helps me understand your thinking.'),
      finished: S('Done. ~ Here is what you showed.'),
      timeUp: S('Time is up for today. ~ Your work is saved. ~ Here is what you showed.'),
      retainIntro: S('Welcome back. ~ Let\'s see what you remember. ~ Just a few questions.')
    },
    parts: [
      /* 1. challenge: a predict question before any teaching */
      { key: 'challenge', screens: [
        { kind: 'choose', predict: true, fig: { html: FT({ rows: [{ name: 'lemon', n: 2 }, { name: 'water', n: 3 }], unit: '' }) + FT({ rows: [{ name: 'lemon', n: 5 }, { name: 'water', n: 6 }], unit: '' }) },
          say: T('The AISR bake sale makes mint lemonade: ~ 2 cups lemon juice for every 3 cups water. ~ For a bigger jug, ~ Omar uses 5 cups lemon and 6 cups water. ~~ Will it taste the same?'),
          choices: ['The same', 'More lemony', 'More watery'], after: T('Let\'s find out what keeps a taste the same.') }
      ] },
      /* 2. explore: a double number line that grows only by whole batches */
      { key: 'explore', screens: [
        { kind: 'tool', tool: 'dnl', cfg: { a: 2, b: 3, names: ['lemon (cups)', 'water (cups)'], readout: 'live', max: 8, allow: { select: false } },
          say: T('This double number line shows one batch: ~ 2 cups lemon with 3 cups water. ~ Press + to add whole batches ~ until you reach 10 cups of lemon.'),
          goal: function (st) { return st.end.top === 10; }, example: { batches: 5 }, goalSay: T('5 batches: ~ 10 cups lemon with 15 cups water. ~ Every batch adds 2 and 3 together, ~ so both numbers are × 5.') }
      ] },
      /* 3. predict and discover */
      { key: 'discover', screens: [
        { kind: 'choose', ev: 'visual', claim: 'equiv', fig: { html: FD({ a: 2, b: 3, batches: 4, names: ['lemon (cups)', 'water (cups)'] }) }, say: T('Omar\'s jug was 5 lemon : 6 water. ~ Is 5 : 6 on this double number line?'),
          choices: ['No: 5 cups of lemon need 7.5 cups of water', 'Yes: it is between 4 : 6 and 6 : 9'], ans: 0, data: { n: 7.5, wrongN: 6 },
          hint: T('Halfway between 4 and 6 is 5. ~ What is halfway between 6 and 9?'), right: T('Right. ~ Omar added 3 to each, ~ so his jug is more lemony.'),
          note: 'Equivalent ratios come from [multiplying|adding|subtracting] both quantities by the same number.' },
        { kind: 'talk', fig: { html: FT({ rows: [{ name: 'lemon', n: 2 }, { name: 'water', n: 3 }], unit: 4, right: [8, 12] }) + FD({ a: 2, b: 3, batches: 4, names: ['lemon (cups)', 'water (cups)'], sel: 8 }) },
          say: T('Two pictures of one recipe. ~ On the tape, ~ each box is 4 cups: ~ 8 lemon, 12 water. ~ On the line, ~ 4 batches: ~ 8 : 12. ~ Box size 4, ~ 4 batches: ~ the same × 4.') },
        { kind: 'choose', ev: 'visual', claim: 'unit', fig: { html: FD({ a: 4, b: 12, batches: 1, split: 4, names: ['rice (kg)', 'cost (riyals)'], hideBot: [1] }) }, say: T('4 kg of rice costs 12 riyals. ~ The batch is split into 4 equal pieces. ~ What is the cost of 1 kg?'),
          choices: ['3 riyals per kg', '0.33 riyals per kg', '8 riyals per kg'], ans: 0, hint: T('Split 12 riyals into 4 equal pieces.'), right: T('Yes. ~ 12 ÷ 4 = 3 riyals for 1 kg. ~ That is the unit rate.'),
          note: 'A unit rate is the amount for [1|10|100] of the other quantity.' },
        { kind: 'choose', ev: 'visual', claim: 'graph', fig: { html: FG({ pts: [[2, 3], [4, 6], [6, 9], [8, 12]], names: ['lemon (cups)', 'water (cups)'], line: true, coords: true, xmax: 10, ymax: 15 }) },
          say: T('Here are 2 : 3, 4 : 6, 6 : 9 and 8 : 12 on a graph. ~ Always, sometimes or never? ~ Equivalent ratios lie on a straight line through (0, 0).'),
          choices: ['Always', 'Sometimes', 'Never'], ans: 0, hint: T('What is 0 batches?'), right: T('Always. ~ 0 batches is 0 : 0, ~ and each batch moves the same step.'),
          note: 'Equivalent ratios on a graph lie on a straight line through [(0, 0)|(1, 1)|the top corner].' },
        { kind: 'choose', ev: 'visual', claim: 'percent', fig: { html: pctLine(40, 25, 10, false, false) }, say: T('25% of 40 students walk to school. ~ That is 10 students. ~ What does 25% mean?'),
          choices: ['25 out of every 100', '25 students', '25 out of 40'], ans: 0, hint: T('What is at 100% on the line?'), right: T('Yes. ~ Percent is a rate per 100. ~ 25 per 100 is 10 per 40.'),
          note: 'A percent is a rate per [100|10|1].' }
      ] },
      /* 4. interactive notes */
      { key: 'notes', ev: 'visual', screens: [
        { kind: 'tool', claim: 'equiv', tool: 'rtable', cfg: { a: 3, b: 4, names: ['tea (spoons)', 'water (cups)'] }, check: function (st) { return st.rows.some(function (r) { return r[0] === 12; }); }, example: { rows: [[3, 4], [12, 16]] },
          diag: function () { return T('Tap the first row, ~ then × 4. ~ Or × 2, then × 2 again.'); }, say: T('Tea for a class in Nairobi: ~ 3 spoons of tea for 4 cups of water. ~ Make a row with 12 spoons.'),
          done: T('12 : 16. ~ Every row is the first row times the same number, ~ and every row is a point on one line.'), note: 'In a ratio table, every row is the first row [times the same number|plus the same number|written backwards].' },
        { kind: 'choose', claim: 'language', fig: { html: FT({ rows: [{ name: 'boys', n: 2 }, { name: 'girls', n: 3 }], unit: '' }) }, say: T('The ratio of boys to girls is 2 : 3. ~ What fraction of the group are boys?'),
          choices: ['2/5', '2/3', '3/5'], ans: 0, hint: T('How many boxes in all?'), right: T('Yes. ~ 2 of the 5 parts.'), note: 'A ratio 2 : 3 compares part to part; the whole has [5|3|6] parts.' },
        { kind: 'mynotes', ev: null, say: T('Now complete your notes. ~ Tap the missing word in each one.') }
      ] },
      /* 5. guided reasoning */
      { key: 'guided', groups: ['model', 'mistake', 'twoways'], bank: [
        { group: 'model', dim: 'procedure', claim: 'unit', screens: [{ kind: 'tool', ev: 'guided', tool: 'dnl', cfg: { a: 3, b: 180, names: ['time (hours)', 'distance (km)'], allow: { batch: false, split: true }, splits: [1, 2, 3, 4, 5, 6], readout: 'live' },
          check: function (st) { return !!st.sel && st.sel.top === 1; }, example: { split: 3, sel: 1 }, diag: function () { return T('Split the batch into 3, ~ then tap the tick at 1 hour.'); },
          say: T('A train from Riyadh goes 180 km in 3 hours. ~ Split the batch to find the distance in 1 hour, ~ then tap it.'), done: T('60 km per hour.') }] },
        { group: 'model', dim: 'procedure', claim: 'equiv', screens: [{ kind: 'tool', ev: 'guided', tool: 'dnl', cfg: { a: 3, b: 5, names: ['red beads', 'yellow beads'], readout: 'live', max: 8 },
          check: function (st) { return !!st.sel && st.sel.top === 15; }, example: { batches: 5, sel: 15 }, diag: function (st) { return st.end.top < 15 ? T('Add whole batches until the top reaches 15.') : T('Tap the tick at 15.'); },
          say: T('A bracelet uses 3 red beads for every 5 yellow. ~ Find the yellow beads for 15 red, ~ then tap that tick.'), done: T('25 yellow. ~ 3 : 5 × 5 = 15 : 25.') }] },
        { group: 'mistake', dim: 'concept', claim: 'equiv', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: FT({ rows: [{ name: 'blue', n: 2 }, { name: 'white', n: 5 }], unit: '' }) + FT({ rows: [{ name: 'blue', n: 5 }, { name: 'white', n: 8 }], unit: '' }) }, say: T('To make more paint, ~ Ali adds 3 to each: ~ 2 : 5 → 5 : 8. ~ Is it the same colour?'), choices: ['No, it is bluer', 'Yes, the same', 'No, it is whiter'], ans: 0, data: { n: 0.4, wrongN: 0.625 },
            hint: T('Compare the blue to the white in each tin.'), right: T('Right. ~ 5 : 8 has far more blue for its white.') },
          { kind: 'choose', ev: 'guided', fig: { html: words2('2 : 5 → ? : ?') }, say: T('What could Ali make instead?'), choices: ['6 : 15', '6 : 9', '2 : 8'], ans: 0, hint: T('Multiply both by the same number.'), right: T('Yes. ~ 2 : 5 × 3 = 6 : 15.') }
        ] },
        { group: 'mistake', dim: 'concept', claim: 'tape', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: FT({ rows: [{ name: 'boys', n: 2 }, { name: 'girls', n: 3 }], unit: '', total: 'total 30' }) }, say: T('Boys to girls is 2 : 3, ~ 30 students. ~ Sara says there are 20 boys, ~ because 2/3 of 30 is 20. ~ Is she right?'),
            choices: ['No: there are 12 boys', 'Yes: 20 boys', 'No: there are 18 boys'], ans: 0, data: { n: 12, wrongN: 20 }, hint: T('How many boxes share the 30 students?'), right: T('Right. ~ 5 boxes of 6: ~ 12 boys and 18 girls.') },
          { kind: 'choose', ev: 'guided', say: T('What did Sara do?'), choices: ['She used 2 : 3 as 2/3 of everyone', 'She added instead', 'She swapped boys and girls'], ans: 0, hint: T('Is 3 the girls, or everyone?'), right: T('Yes. ~ 3 is the girls\' part, ~ not the whole.') }
        ] },
        { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: FT({ rows: [{ name: 'mango', n: 3 }, { name: 'water', n: 5 }], unit: 5, total: 'total 40' }) + FD({ a: 3, b: 5, batches: 5, names: ['mango', 'water'], sel: 15 }) },
            say: T('Ji-woo used a tape. ~ Arjun used a double number line. ~ Both say 15 cups of mango. ~~ Who is right?'), choices: ['Both of them', 'Only Ji-woo', 'Only Arjun'], ans: 0, hint: T('Is each tape box the same as one batch step?'), right: T('Both. ~ Each box is 5, ~ and there are 5 batches.') }
        ] },
        { group: 'twoways', dim: 'flexible', claim: 'flexible', screens: [
          { kind: 'choose', ev: 'guided', fig: { html: FTB({ names: ['pens', 'riyals'], rows: [[4, 10], [8, 20], [12, 30]], ops: [{ from: 0, to: 2, txt: '×3' }] }) }, say: T('Noor uses the table: ~ 12 pens cost 30 riyals. ~ Lina says 2.5 riyals per pen, ~ × 12. ~~ Do they agree?'),
            choices: ['Yes, both give 30', 'No, Lina gets 24', 'No, Lina gets 36'], ans: 0, hint: T('What is 2.5 × 12?'), right: T('Yes. ~ 2.5 × 12 = 30. ~ The table and the unit rate agree.') }
        ] }
      ] },
      /* 6. on my own */
      { key: 'own', ev: 'independent', adaptive: true, groups: ['language', 'equiv', 'unit', 'tape', 'percent', 'twoways'], bank: [
        lang({ txt: 'A pencil case has 8 red pens and 12 blue pens.', all: 'pens' }, 8, 12, 'red', 'blue', 'yx', 1),
        lang({ txt: 'A Diriyah tour group has 9 adults and 6 children.', all: 'people' }, 9, 6, 'adults', 'children', 'xall', 2),
        lang({ txt: 'A tray has 5 date cookies and 7 sesame cookies.', all: 'cookies' }, 5, 7, 'date', 'sesame', 'fy', 0),
        langSay(4, 5, 'cats', 'dogs', 2),
        lang({ txt: 'A team has 6 girls and 4 boys.', all: 'players' }, 4, 6, 'boys', 'girls', 'yx', 2, true),
        microOrder(), microPartWhole(),
        equivMiss(3, 5, 12, ['flour (cups)', 'milk (cups)']), equivMiss(4, 7, 20, ['red', 'white']), equivMiss(12, 18, 2, ['sugar', 'water']),
        equivWhich(2, 3, 4, 'juice to water', 1), equivWhich(3, 5, 3, 'mango to yogurt', 2),
        equivLine(2, 5, 12, ['cement (buckets)', 'sand (buckets)'], 'Concrete for a Riyadh pavement: ~ 2 buckets of cement for 5 of sand. ~ Add batches and tap the tick for 12 buckets of cement.'),
        equivTable(3, 4, 15, ['tea (spoons)', 'water (cups)'], 'Tea: ~ 3 spoons for 4 cups of water. ~ Make a row with 15 spoons.'),
        equivMiss(2, 3, 10, ['lemon', 'water'], true), microAdditive(), microOneSide(),
        unitDial(36, 4, ['rice (kg)', 'cost (riyals)'], 'A 4 kg bag of rice costs 36 riyals. ~ How many riyals per kg?'),
        unitDial(150, 6, ['books', 'pages'], 'Six chapters of a book have 150 pages, ~ the same in each. ~ How many pages per chapter?'),
        unitPick(24, 6, 'riyals', 'notebook', 0), unitPick(45, 9, 'km', 'hour', 1),
        unitSplit(4, 20, ['time (hours)', 'distance (km)'], 'A cyclist goes 20 km in 4 hours. ~ Split the batch to find 1 hour, ~ then tap that tick.'),
        unitMany(5, 30, 8, '5 notebooks cost 30 riyals. ~ How much do 8 cost?'), unitMany(3, 21, 10, '3 metro tickets cost 21 riyals. ~ How much do 10 cost?'),
        unitDial(56, 7, ['dates (boxes)', 'cost (riyals)'], '7 boxes of dates cost 56 riyals. ~ How much is 1 box?', true), microDivide(), microUnits(),
        tapeTotal(3, 5, 48, 'red', 'yellow', 1, 'Red to yellow beads is 3 : 5. ~ There are 48 beads. ~ How many are yellow?'),
        tapeTotal(2, 7, 63, 'adults', 'children', 0, 'Adults to children at a museum is 2 : 7. ~ 63 people visit. ~ How many adults?'),
        tapeTotal(4, 1, 35, 'water', 'juice', 0, 'A drink is 4 parts water to 1 part juice. ~ The jug holds 35 cups. ~ How many cups of water?'),
        tapeDiff(3, 5, 12, 'red', 'yellow', 0, 'Red to yellow is 3 : 5. ~ There are 12 more yellow than red. ~ How many red?'),
        tapeDiff(2, 5, 27, 'boys', 'girls', 1, 'Boys to girls in a club is 2 : 5. ~ There are 27 more girls than boys. ~ How many girls?'),
        tapeTotal(2, 3, 45, 'boys', 'girls', 1, 'Boys to girls is 2 : 3. ~ There are 45 students. ~ How many girls?', true), microTape(),
        pctPart(40, 25, '25% of 40 students walk to school. ~ How many walk?'), pctPart(80, 30, 'A shirt costs 80 riyals. ~ It is 30% off. ~ How many riyals off?'),
        pctFind(12, 40, '12 of the 40 students take the bus. ~ What percent is that?'), pctFind(18, 25, 'Omar scores 18 out of 25. ~ What percent is that?'),
        pctWhole(15, 25, '15 students is 25% of the grade. ~ How many students are in the grade?'),
        pctPart(60, 40, '40% of 60 seats are taken. ~ How many seats are taken?', true), microPct(),
        flexTapeLine(3, 5, 48, 'red', 'yellow'), flexTapeLine(2, 3, 35, 'boys', 'girls'),
        flexUnitTable(6, 18, 10, 'pen'), flexTableTool(4, 7, 20, ['flour (cups)', 'milk (cups)']), flexSupport(), microTwoWays()
      ] },
      /* 7. transfer: new kinds of task in new settings */
      { key: 'transfer', ev: 'transfer', groups: ['compare', 'convert', 'graph'], bank: [
        buy('A market in Lima sells water: ~ 6 bottles for 15 soles, ~ or 10 bottles for 24 soles. ~~ Which is the better buy?', '6 for 15 soles', '10 for 24 soles', 1, FTB({ names: ['bottles', 'soles'], rows: [[6, 15], [1, '?'], [10, 24], [1, '?']] })),
        buy('Which drink is more lemony? ~ Jug A: 2 cups lemon to 3 cups water. ~ Jug B: 3 cups lemon to 5 cups water.', 'Jug A', 'Jug B', 0, FT({ rows: [{ name: 'A lemon', n: 2 }, { name: 'A water', n: 3 }, { name: 'B lemon', n: 3 }, { name: 'B water', n: 5 }], unit: '' })),
        convert('The Riyadh Metro track between two stations is 4 km. ~ How many metres is that?', 4000, [4, '×', 1000], ['th', 'h', 't', 'o'], FD({ pairs: [[0, 0], [1, 1000], [4, 4000, '4', '?']], names: ['kilometres', 'metres'], scale: 4.3 }), 4),
        convert('A flight from Riyadh to Nairobi takes 300 minutes. ~ How many hours is that?', 5, [300, '÷', 60], ['t', 'o'], FD({ pairs: [[0, 0], [60, 1], [300, 5, '300', '?']], names: ['minutes', 'hours'], scale: 320 }), 300),
        { group: 'graph', claim: 'apply', kind: 'dial', ans: 400, data: { calc: [80, '×', 5] }, dial: { places: ['h', 't', 'o'] }, fig: { html: FG({ pts: [[1, 80], [2, 160], [3, 240]], names: ['time (hours)', 'distance (km)'], line: true, guide: [5, '?'], xmax: 6, ymax: 500 }) },
          say: T('A train in Tokyo keeps a steady speed. ~ The graph shows its distance. ~ How far does it go in 5 hours?'), detect: function (v) { return v === 320 ? ['additive-scaling'] : v === 80 ? ['unit-rate-unit-missing'] : ['slip']; } },
        { group: 'graph', claim: 'apply', kind: 'choose', fig: { html: FG({ pts: [[2, 5], [4, 10], [6, 13]], letters: ['A', 'B', 'C'], names: ['flour (cups)', 'water (cups)'], xmax: 8, ymax: 20 }) },
          say: T('Two of these mixes have the same ratio. ~ Which one does not?'), choices: ['A', 'B', 'C'], ans: 2, detect: function () { return ['additive-scaling']; } }
      ] }
    ]
  });
})();
