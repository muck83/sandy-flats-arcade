/* Lesson 12 stories: two unknowns, two counts. Used by the slides and the game.
   U4Story.make(kind) gives { kind, p, q, x, y, n, v, K }: x things worth p each, y things worth q each, n = x + y, v = px + qy.
   K has the words. a, b: the two letters · one, many: what the two equations count. */
(function () {
  'use strict';
  function R(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); } function pick(a) { return a[R(0, a.length - 1)]; }
  var K = {
    herd: { a: 'c', b: 'b', k: ['camel', 'ostrich'], one: 'heads', many: 'legs', u: 'legs', nx: 'camels', ny: 'ostriches', n1: '1 camel', m1: '1 ostrich', who: ['camel', 'ostrich'], rate: function () { return [4, 2]; }, max: 12,
      text: function (w) { return w.n + ' heads and ' + w.v + ' legs. They are all camels and ostriches.'; }, each: ['A camel has 4 legs.', 'An ostrich has 2 legs.'], sum: ['the legs of all the camels', 'the legs of all the ostriches'], unit: ['the legs of one camel', 'the legs of one ostrich'] },
    play: { a: 'a', b: 's', k: ['adult', 'student'], one: 'tickets', many: 'SAR', u: 'riyals', nx: 'adults', ny: 'students', n1: '1 adult', m1: '1 student', who: ['adult', 'student'], rate: function () { return pick([[25, 10], [20, 10], [30, 15], [15, 5], [20, 15]]); }, max: 12,
      text: function (w) { return w.n + ' tickets cost ' + w.v + ' SAR. An adult pays ' + w.p + ' SAR. A student pays ' + w.q + ' SAR.'; }, each: ['An adult pays {p} SAR.', 'A student pays {q} SAR.'], sum: ['the money from all the adults', 'the money from all the students'], unit: ['the price for one adult', 'the price for one student'] },
    coins: { a: 'x', b: 'y', k: ['coin1', 'coin2'], one: 'coins', many: 'SAR', u: 'riyals', nx: '1 SAR coins', ny: '2 SAR coins', n1: 'one 1 SAR coin', m1: 'one 2 SAR coin', who: ['1 SAR coin', '2 SAR coin'], rate: function () { return [1, 2]; }, max: 12,
      text: function (w) { return w.n + ' coins are worth ' + w.v + ' SAR. They are 1 SAR coins and 2 SAR coins.'; }, each: ['A 1 SAR coin is worth 1.', 'A 2 SAR coin is worth 2.'], sum: ['the value of all the 1 SAR coins', 'the value of all the 2 SAR coins'], unit: ['the value of one 1 SAR coin', 'the value of one 2 SAR coin'] },
    juice: { a: 'm', b: 'g', k: ['mango', 'guava'], one: 'litres', many: 'SAR', u: 'riyals', nx: 'litres of mango', ny: 'litres of guava', n1: '1 litre of mango', m1: '1 litre of guava', who: ['litre of mango', 'litre of guava'], rate: function () { return pick([[8, 5], [9, 4], [6, 4], [7, 5]]); }, max: 12,
      text: function (w) { return w.n + ' litres of mixed juice cost ' + w.v + ' SAR. Mango is ' + w.p + ' SAR a litre. Guava is ' + w.q + ' SAR a litre.'; }, each: ['Mango is {p} SAR a litre.', 'Guava is {q} SAR a litre.'], sum: ['the cost of all the mango', 'the cost of all the guava'], unit: ['the price of 1 litre of mango', 'the price of 1 litre of guava'] },
    road: { a: 'h', b: 't', k: ['road', 'track'], one: 'hours', many: 'km', u: 'kilometres', nx: 'hours on the highway', ny: 'hours on the track', n1: '1 hour on the highway', m1: '1 hour on the track', who: ['highway hour', 'track hour'], rate: function () { return pick([[110, 30], [100, 40], [120, 50], [100, 30]]); }, max: 7,
      text: function (w) { return 'A trip takes ' + w.n + ' hours and is ' + w.v + ' km long. The highway part is at ' + w.p + ' km/h. The sand track is at ' + w.q + ' km/h.'; }, each: ['On the highway, 1 hour is {p} km.', 'On the track, 1 hour is {q} km.'], sum: ['the distance on the highway', 'the distance on the track'], unit: ['the distance in 1 hour on the highway', 'the distance in 1 hour on the track'] },
    hoop: { a: 'x', b: 'y', k: ['two', 'three'], one: 'baskets', many: 'points', u: 'points', nx: '2-point baskets', ny: '3-point baskets', n1: 'one 2-point basket', m1: 'one 3-point basket', who: ['2-point basket', '3-point basket'], rate: function () { return [2, 3]; }, max: 12,
      text: function (w) { return pick(['Priya', 'Yousef', 'Lina', 'Marcus']) + ' scores ' + w.n + ' baskets for ' + w.v + ' points. They are 2-point and 3-point baskets.'; }, each: ['A 2-point basket is worth 2.', 'A 3-point basket is worth 3.'], sum: ['the points from all the 2-point baskets', 'the points from all the 3-point baskets'], unit: ['the points for one 2-point basket', 'the points for one 3-point basket'] }
  };
  var last = '';
  function make(kind, o) {
    o = o || {}; var k = K[kind], w, r, i = 0, s;
    do { r = o.rate || k.rate(); w = { kind: kind, K: k, p: r[0], q: r[1], x: R(1, 7), y: R(1, 7) }; w.n = w.x + w.y; w.v = w.p * w.x + w.q * w.y; s = kind + w.x + ',' + w.y; }
    while (i++ < 400 && (w.x === w.y || w.n > (o.max || k.max) || w.n < (o.min || 3) || w.v === w.n || s === last)); last = s; w.text = k.text(w); w.each = k.each.map(function (t) { return t.replace('{p}', w.p).replace('{q}', w.q); }); return w;
  }
  function L(c, q) { return '<span class="' + c + '">' + q + '</span>'; }
  /* ax + by = t as HTML. cls: the colour of the numbers. A 1 in front is left out; one: keep it (for building) */
  function eq(w, a, b, t, cls) { function f(n, c, l) { return (n === 1 ? '' : L(cls, n)) + L(c, l); } return '<span class="m">' + f(a, 'x', w.K.a) + ' + ' + f(b, 'y', w.K.b) + ' = ' + (t == null ? '?' : L(cls, t)) + '</span>'; }
  window.U4Story = { KINDS: K, make: make, eq: eq, L: L, R: R, pick: pick, e1: function (w) { return eq(w, 1, 1, w.n, 'A'); }, e2: function (w) { return eq(w, w.p, w.q, w.v, 'B'); }, val: function (w) { var o = {}; o[w.K.k[0]] = w.p; o[w.K.k[1]] = w.q; return o; } };
})();
