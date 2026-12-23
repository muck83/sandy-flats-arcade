/* Lesson 15 offers, for the slides and the game. U4Deals.make(kind, o) gives two offers that break even:
     { k, K: the words, hi: { n: name, b: fee, m: price, c: 'A' | 'B' its colour }, lo: the one with the smaller fee, cx, cy: the crossing,
       u: SAR in one note, top, st: the graph's highest number and its step, sw: the two colours are swapped }
     (the skate park never swaps: there, joining is blue, as in the video)
     o: { half: the crossing is not a whole number · fee: both have a fee · sw: 0 or 1 }
   cost(offer, n) · best(d, n) 'hi' | 'lo' | 'same' · third(d, 'never' | 'mid') a third offer: never the cheapest, or the cheapest for a while */
(function () {
  'use strict';
  function R(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); } function pick(a) { return a[R(0, a.length - 1)]; }
  var K = {
    skate: { one: 'visit', many: 'visits', hi: 'Join', lo: 'Pay each time', sh: ['Join', 'Pay'], fee: 'to join', u: [5, 10], go: 'go', place: 'Skate park', will: 'I will go {t} this term.' },
    phone: { one: 'gigabyte', many: 'gigabytes', hi: 'Monthly plan', lo: 'Data only', sh: ['Monthly', 'Data only'], fee: 'a month', u: [5, 10], go: 'use', place: 'Phone plans', will: 'I use {n} a month.' },
    camp: { one: 'night', many: 'nights', hi: 'Dune Camp', lo: 'Red Sands', sh: ['Dune', 'Red Sands'], fee: 'for delivery', u: [10, 20], go: 'camp for', place: 'Camp kit to rent', will: 'We will camp for {n}.' },
    bike: { one: 'hour', many: 'hours', hi: 'Wave Wheels', lo: 'Sunny Spokes', sh: ['Wave', 'Sunny'], fee: 'to start', u: [2, 5], go: 'ride for', place: 'Bikes to rent', will: 'I will ride for {n}.' },
    shirt: { one: 'shirt', many: 'shirts', hi: 'Print Pro', lo: 'Ink Shop', sh: ['Print Pro', 'Ink Shop'], fee: 'to set up', u: [5, 10], go: 'print', place: 'Team shirts', will: 'We need {n}.' },
    taxi: { one: 'km', many: 'km', hi: 'City Cab', lo: 'Zip Cab', sh: ['City Cab', 'Zip Cab'], fee: 'to start', u: [1, 2], go: 'travel', place: 'A taxi ride', will: 'My ride is {n}.' }
  }, KINDS = Object.keys(K), last = '';
  function cost(o, n) { return o.b + o.m * n; }
  function best(d, n) { var a = cost(d.hi, n), b = cost(d.lo, n); return a === b ? 'same' : a < b ? 'hi' : 'lo'; }
  function units(d, n) { return n + ' ' + (n === 1 ? d.K.one : d.K.many); }
  function scale(d, max) { var i = 0, S = [1, 2, 4, 5, 10, 20, 25, 40, 50, 100, 200, 250, 500]; while (max / S[i] > 7) i++; d.st = S[i]; d.top = Math.ceil(max / S[i]) * S[i]; return d; }
  function make(kind, o) {
    o = o || {}; var k = !kind || kind === 'any' ? pick(KINDS) : kind, W = K[k], m1, dm, cx, b2, s, i = 0;
    do { m1 = R(1, 3); dm = o.half ? 2 : R(1, 3); cx = o.half ? R(2, 8) + .5 : R(3, 9); b2 = o.fee || !kind && Math.random() < .3 ? R(1, 3) : 0; s = [k, m1, dm, cx].join(); }
    while (i++ < 300 && (b2 + dm * cx > 16 || b2 + dm * cx === m1 || (m1 + dm) * 12 > 60 || b2 && b2 === m1 + dm || s === last)); last = s;
    var u = pick(W.u), sw = o.sw != null ? o.sw : k === 'skate' ? 0 : R(0, 1), d = { k: k, K: W, u: u, sw: sw, cx: cx, hi: { n: W.hi, s: W.sh[0], b: (b2 + dm * cx) * u, m: m1 * u, c: sw ? 'B' : 'A', key: 'hi' }, lo: { n: W.lo, s: W.sh[1], b: b2 * u, m: (m1 + dm) * u, c: sw ? 'A' : 'B', key: 'lo' } };
    d.cy = cost(d.lo, cx); return scale(d, Math.max(cost(d.hi, 12), cost(d.lo, 12)));
  }
  /* the first offer on the list is always the blue one, so the bigger fee is not always first */
  function list(d) { return d.sw ? [d.lo, d.hi] : [d.hi, d.lo]; }
  function text(d, o) { return (o.b ? o.b + ' SAR ' + d.K.fee + ', then ' + o.m + ' SAR ' + per(d) : 'No fee. ' + o.m + ' SAR ' + per(d)); }
  function per(d) { return (d.K.one === 'hour' ? 'an ' : 'a ') + d.K.one; }
  /* y = mx + b as HTML; q replaces the numbers */
  function eq(o, c) { return '<span class="m"><i class="y">y</i> = ' + '<span class="x">' + o.m + '<i>x</i></span>' + (o.b ? ' + <span class="' + (c || o.c) + '">' + o.b + '</span>' : '') + '</span>'; }
  function third(d, t) {
    var u = d.u, C, i = 0, n, w, ok; do { if (t === 'never') { var s = pick([d.hi, d.lo]); C = { b: s.b + u * R(1, 4), m: s.m, like: s }; } else C = { b: u * R(0, 14), m: u * R(1, 5) };
      w = {}; for (n = 1; n <= 12; n++) { var a = cost(d.hi, n), b = cost(d.lo, n), c = cost(C, n); if (c < a && c < b) w.c = n; if (a < c && a < b) w.a = n; if (b < c && b < a) w.b = n; }
      ok = t === 'never' ? !w.c && C.b !== C.m && cost(C, 12) <= d.top * 1.25 && C.b !== d.hi.b : w.a && w.b && w.c && C.b !== C.m && C.b !== d.hi.b && C.b !== d.lo.b && C.m > d.hi.m && C.m < d.lo.m;
    } while (!ok && i++ < 3000); if (!ok) return null; C.n = t === 'never' ? 'VIP card' : 'Mini card'; C.s = t === 'never' ? 'VIP' : 'Mini'; C.c = 'V'; C.key = 'c'; return C;
  }
  window.U4Deals = { K: K, KINDS: KINDS, make: make, cost: cost, best: best, units: units, list: list, text: text, per: per, eq: eq, third: third, scale: scale, says: function (d, n) { return d.K.will.replace('{t}', n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times').replace('{n}', units(d, n)); }, R: R, pick: pick };
})();
