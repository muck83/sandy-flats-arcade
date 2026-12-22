/* 🐾 Companions: the pets (part p in sfa-avatar.js) live on and around their avatar. Load after sfa-avatar.js; without this
   file a pet is its emoji by the avatar's feet.
     SFA_COMPANIONS.family(i)            the family of pet i: where it lives and how it moves
     SFA_COMPANIONS.make({i, e, v, room}, was) -> {fam, on, draw(t), at(t), go(t), join(t)}
        e: its emoji. v: the avatar's mood (0 classic, 1 fierce, 2 cute): the companion shares it. room: {l, r}: which of the
        avatar's sides are free of things held in the hand. on: it sits on the avatar, so it moves with the avatar's dances.
        draw(t): the drawing at t seconds as [behind the avatar, in front of it]. at(t): the circles it fills, for the tests.
        go(t): its own trick, from t on. join(t): it reacts along with the avatar.
     SFA_COMPANIONS.live(svg) -> {join(), trick()} or null   moves the companion of one large avatar on the page
   The families: wrap (coils round the body), perch (sits on a shoulder), climb (clings to the side), prowl (round the feet),
   stroll (walks behind), float (drifts). Nothing ever covers the avatar's face (x 30 to 90, y 62 to 122).
   Each family is one set of movements. The drawings (SKIN) go on top; a pet without a drawing uses its emoji. */
(function () {
  'use strict';
  if (window.SFA_COMPANIONS) return;
  var FAMILY = {};
  function put(f, l) { l.forEach(function (i) { FAMILY[i] = f; }); }
  put('wrap', [48, 13]); put('perch', [18, 27, 31, 63, 22, 68, 33, 15, 24]); put('climb', [3, 36, 26, 19, 25, 56, 47, 4, 16, 69]);
  put('prowl', [1, 2, 10, 14, 17, 32, 64, 65, 66, 67, 57, 58, 8, 11, 37, 62, 61, 38]);
  put('stroll', [5, 6, 7, 20, 21, 28, 29, 30, 35, 39, 40, 41, 42, 43, 44, 45, 46, 59, 60, 12, 49, 54, 34]);
  put('float', [23, 9, 50, 51, 52, 53, 55, 70, 71]);
  function family(i) { return FAMILY[i] || 'prowl'; }

  /* ---------- drawing helpers ---------- */
  var K = '#21122e', PI = Math.PI, sin = Math.sin, cos = Math.cos;
  function cl(v, a, b) { a = a == null ? 0 : a; b = b == null ? 1 : b; return Math.max(a, Math.min(b, v)); }
  function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
  function n(v) { return (Math.round(v * 10) / 10).toString(); }
  function st(w) { return ' stroke="' + K + '" stroke-width="' + (w || 2.4) + '" stroke-linejoin="round" stroke-linecap="round"'; }
  function el(x, y, rx, ry, f, w) { return '<ellipse cx="' + n(x) + '" cy="' + n(y) + '" rx="' + n(rx) + '" ry="' + n(ry) + '" fill="' + f + '"' + (w ? st(w) : '') + '/>'; }
  function pa(d, f, w) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (w ? st(w) : '') + '/>'; }
  function line(d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function g(x, y, r, sx, sy, s) { return '<g transform="translate(' + n(x) + ' ' + n(y) + ')' + (r ? ' rotate(' + n(r) + ')' : '') + (sx !== 1 || sy !== 1 ? ' scale(' + (+sx).toFixed(3) + ' ' + (+sy).toFixed(3) + ')' : '') + '">' + s + '</g>'; }
  // a pair of eyes in the avatar's mood: gap from the middle, size s
  function eyes(v, gap, y, s, glow, shut) {
    var o = '';
    [-1, 1].forEach(function (d) {
      var x = d * gap;
      if (shut) o += line('M' + n(x - s) + ' ' + n(y) + ' Q' + n(x) + ' ' + n(y + s * .9) + ' ' + n(x + s) + ' ' + n(y), K, 2);
      else if (v === 1) o += pa('M' + n(x + d * s * 1.35) + ' ' + n(y - s * 1.1) + ' L' + n(x - d * s * 1.05) + ' ' + n(y + s * .1) + ' Q' + n(x - d * s * .5) + ' ' + n(y + s * 1.1) + ' ' + n(x + d * s * .4) + ' ' + n(y + s * .9) + ' Q' + n(x + d * s * 1.3) + ' ' + n(y + s * .5) + ' ' + n(x + d * s * 1.35) + ' ' + n(y - s * 1.1) + ' Z', glow || '#FFE93B', 1.7) +
        el(x + d * s * .2, y + s * .15, s * .24, s * .7, K) + line('M' + n(x + d * s * 1.6) + ' ' + n(y - s * 1.5) + ' L' + n(x - d * s * 1.2) + ' ' + n(y), K, 2.6);
      else if (v === 2) o += el(x, y, s * 1.12, s * 1.3, K) + el(x - s * .3, y - s * .5, s * .46, s * .46, '#fff') + el(x + s * .4, y + s * .5, s * .22, s * .22, '#fff');
      else o += el(x, y, s * 1.05, s * 1.05, '#fff', 1.7) + el(x, y + s * .1, s * .55, s * .55, K) + el(x + s * .2, y - s * .2, s * .2, s * .2, '#fff');
    });
    return o;
  }
  function blush(v, x, y, r) { return v === 2 ? '<g opacity=".55">' + el(-x, y, r, r * .7, '#FF5C93') + el(x, y, r, r * .7, '#FF5C93') + '</g>' : ''; }
  function smile(w, y) { return line('M' + -w + ' ' + y + ' Q' + -w / 2 + ' ' + n(y + w * .7) + ' 0 ' + n(y + .4) + ' Q' + w / 2 + ' ' + n(y + w * .7) + ' ' + w + ' ' + y, K, 1.5); }
  function snarl(w, y) { return pa('M' + -w + ' ' + y + ' Q0 ' + n(y + w * .3) + ' ' + w + ' ' + y + ' L' + n(w * .6) + ' ' + n(y + w * .55) + ' L' + n(w * .35) + ' ' + n(y + w * .25) + ' L0 ' + n(y + w * .6) + ' L' + n(-w * .35) + ' ' + n(y + w * .25) + ' L' + n(-w * .6) + ' ' + n(y + w * .55) + ' Z', '#fff', 1.1); }
  function blinking(t, every, v) { return v !== 1 && (t + 1) % every < .13; }

  /* ---------- the drawings: each gets its moment S (see the families), the time t and the mood v; its feet or grip are at 0,0 ---------- */
  var SKIN = {};
  // birds: a round body, wings that open, a head that turns
  function bird(C) {
    return function (S, t, v) {
      var shut = blinking(t, 3.7, v), hs = v === 2 ? 1.14 : 1, o = S.open || 0, fl = o ? sin(t * 26) : 0;
      function wing(d) {
        return g(d * 11, -23, d * -(o * (62 + fl * 46) + (S.ruffle || 0)), 1, 1, pa('M0 -4 Q' + n(d * (7 + o * 7)) + ' 4 ' + n(d * (5 + o * 3)) + ' ' + n(20 + o * 7) + ' Q' + d + ' ' + n(19 + o * 5) + ' ' + d * -3 + ' 13 Q' + d * -4 + ' 3 0 -4 Z', C.d, 2.3) + line('M' + d * 2 + ' 6 Q' + d * 5 + ' 10 ' + d * 3 + ' 15', C.w, 2));
      }
      var turn = S.turn || 0;
      return pa('M-5 -6 L-7 3 L0 -3 L7 3 L5 -6 Z', C.d, 2) + el(0, -17, C.slim ? 12.5 : 14.5, 17, C.b, 2.6) + pa('M0 -29 C10 -29 11 -12 9 -7 Q0 -.5 -9 -7 C-11 -12 -10 -29 0 -29 Z', C.l) +
        line('M-6 -16 l2.6 2.6 2.6 -2.6 M1 -16 l2.6 2.6 2.6 -2.6 M-3 -10 l2.6 2.6 2.6 -2.6', C.w, 1.8) + wing(-1) + wing(1) + line('M-6 -1 v3 M-3 -1 v3.5 M3 -1 v3.5 M6 -1 v3', '#F5A623', 3) +
        g(0, -34, turn * 7, hs, hs, C.head(v, turn, shut));
    };
  }
  SKIN[27] = bird({ b: '#8E5A3A', d: '#5F3823', l: '#F4DFBF', w: '#A56C45', head: function (v, turn, shut) {   // owl
    return (v === 1 ? pa('M-13 -5 L-19 -21 L-4 -12 Z M13 -5 L19 -21 L4 -12 Z', '#5F3823', 2.3) : pa('M-12 -6 L-13 -16 L-4 -11 Z M12 -6 L13 -16 L4 -11 Z', '#5F3823', 2.3)) + el(0, 0, 15.5, 12.5, '#8E5A3A', 2.6) +
      g(turn * 5, 0, 0, 1, 1, pa('M0 -6 C4 -12 13 -9 13 0 C13 8 5 10 0 7 C-5 10 -13 8 -13 0 C-13 -9 -4 -12 0 -6 Z', '#F4DFBF') + blush(v, 10, 5, 2.8) + eyes(v, 5.9, 0, 4, '#FFB01F', shut) + pa('M-2.6 2.5 L2.6 2.5 L0 8 Z', '#F5A623', 1.6));
  } });
  SKIN[31] = bird({ b: '#5E7390', d: '#35435C', l: '#F3E8D6', w: '#8297B3', slim: 1, head: function (v, turn, shut) {   // falcon: a dark cap, cheek bars and a hooked beak
    return (v === 1 ? pa('M-6 -10 L-3 -18 L0 -11 L4 -19 L7 -9 Z', '#35435C', 2) : '') + el(0, 0, 13.5, 12, '#F3E8D6', 2.6) + pa('M-13.4 0 C-13.5 -8 -8 -12 0 -12 C8 -12 13.5 -8 13.4 0 Q8 -5 0 -4 Q-8 -5 -13.4 0 Z', '#35435C') +
      g(turn * 4.5, 0, 0, 1, 1, line('M-12.6 2 L-11 7 M12.6 2 L11 7', '#35435C', 3) + blush(v, 10.5, 5, 2.4) + eyes(v, 5.6, 0, 3.7, '#FFD21F', shut) + pa('M-3.6 2 Q0 0 3.6 2 Q3.4 7 .6 9.5 Q.4 6 -1 6 Q-3.2 5 -3.6 2 Z', '#FFC02E', 1.5));
  } });
  SKIN[33] = function (S, t, v) {   // butterfly
    var f = .62 + .38 * Math.abs(sin(t * (S.fly ? 13 : 2.4))), a = v === 1 ? '#C22B4F' : v === 2 ? '#FFA7D1' : '#4B8DF0', b = v === 1 ? '#FFB01F' : v === 2 ? '#FFF0A8' : '#BFE9FF';
    function wing(d) {
      return g(d * 2, -16, 0, d * f, 1, pa(v === 1 ? 'M0 2 C6 -18 20 -20 21 -16 L18 -10 L21 -4 L15 -2 C19 4 18 10 15 12 L11 8 L8 13 C4 10 1 6 0 2 Z' : 'M0 2 C5 -17 20 -19 20 -9 C20 -3 15 0 11 0 C18 2 18 12 11 13 C5 13 1 7 0 2 Z', a, 2.4) + el(12.5, -8.5, 3.6, 3.6, b) + el(10, 6.6, 2.5, 2.5, b));
    }
    return wing(-1) + wing(1) + line('M-1.5 -25 Q-4 -31 -8 -32 M1.5 -25 Q4 -31 8 -32', K, 2) + el(0, -11, 3.6, 10, '#3b2a55', 2) + g(0, -23, 0, 1, 1, el(0, 0, 7.6, 6.8, '#5a4380', 2.2) + blush(v, 5.5, 2.6, 1.7) + eyes(v, 3, -.4, 2.3, '#FFE93B', blinking(t, 4.1, v)) + (v === 1 ? '' : line('M-1.6 3 Q0 4.6 1.6 3', '#fff', 1.2)));
  };
  SKIN[26] = function (S, t, v) {   // monkey: hangs on with one arm, tail curled
    var b = '#8A5532', d = '#5E361D', l = '#F2C9A0', sw = sin(t * 1.6) * 6;
    return line('M4 12 Q16 20 17 9 Q17 2 11 5', K, 7) + line('M4 12 Q16 20 17 9 Q17 2 11 5', b, 3) + el(0, 6, 9, 10.5, b, 2.4) + el(-.5, 8, 5.4, 6.6, l) +
      line('M-6 2 Q-15 2 -13 -6', K, 7.4) + line('M-6 2 Q-15 2 -13 -6', d, 3.2) + g(7, 2, S.wave ? -110 + sin(t * 14) * 22 : sw, 1, 1, line('M0 0 Q5 6 2 11', K, 7.4) + line('M0 0 Q5 6 2 11', d, 3.2)) +
      g(0, -9, (S.turn || 0) * 9, v === 2 ? 1.12 : 1, v === 2 ? 1.12 : 1, el(-12, 0, 4.6, 5, l, 2.2) + el(12, 0, 4.6, 5, l, 2.2) + el(0, 0, 11.6, 10.6, b, 2.5) + (v === 1 ? pa('M-5 -9 L-3 -16 L0 -10 L3 -16 L5 -9 Z', d, 1.8) : line('M-2 -10.5 Q-1 -15 3 -14', K, 2.4)) +
        pa('M0 -4 C3 -8 9 -6 9 -1 C9 2 7 3 7 5 C6 9 -6 9 -7 5 C-7 3 -9 2 -9 -1 C-9 -6 -3 -8 0 -4 Z', l) + blush(v, 7.4, 3, 2.1) + eyes(v, 4, -1.4, 2.8, '#FFE93B', blinking(t, 3.1, v)) + line('M-.9 2.4 v.1 M.9 2.4 v.1', K, 1.4) + (v === 1 ? snarl(4, 4.4) : line('M-3.4 4.6 Q0 7.4 3.4 4.6', K, 1.5)));
  };
  SKIN[47] = function (S, t, v) {   // lizard: a gecko seen from above, clinging on
    var b = v === 1 ? '#C9442E' : '#58C36B', d = v === 1 ? '#7E1F1C' : '#2A7D49', l = v === 1 ? '#FFC24A' : '#D9F5A0', w = sin(t * (S.move ? 16 : 1.8)) * (S.move ? 4 : 1.2), o = '';
    o += line('M0 9 Q' + n(-5 + w) + ' 17 3 21 Q12 22 11 15 Q9 12 6 15', K, 8) + line('M0 9 Q' + n(-5 + w) + ' 17 3 21 Q12 22 11 15 Q9 12 6 15', b, 3.8);
    [[-1, -5, 1], [1, -5, -1], [-1, 7, -1], [1, 7, 1]].forEach(function (p) {
      var x = p[0] * 14, y = p[1] + (p[1] < 0 ? -4 : 5) + w * p[2], q = 'M' + p[0] * 5 + ' ' + p[1] + ' Q' + p[0] * 11 + ' ' + p[1] + ' ' + n(x) + ' ' + n(y);
      o += line(q, K, 7) + line(q, b, 3) + el(x, y, 3.2, 3.2, l, 1.8);
    });
    o += el(0, 2, 8, 12, b, 2.5) + (v === 1 ? pa('M-2.6 -6 L0 -11 L2.6 -6 Z M-2.6 0 L0 -5 L2.6 0 Z M-2.6 6 L0 1 L2.6 6 Z', l, 1.3) : el(-3, -2, 1.9, 1.9, l) + el(3, 2, 1.9, 1.9, l) + el(-2.4, 7, 1.6, 1.6, l));
    return o + g(0, -13, (S.turn || 0) * 14, v === 2 ? 1.14 : 1, v === 2 ? 1.14 : 1, el(0, 0, 10.6, 8.6, b, 2.5) + el(0, 3, 7.6, 4, l) + blush(v, 7.6, 2.6, 2.2) + eyes(v, 5.6, -2.8, 3.3, '#FFF06A', blinking(t, 4.7, v)) + (v === 1 ? snarl(4.6, 3) : line('M-4.4 3.2 Q0 6.8 4.4 3.2', K, 1.6)) + line('M-1 .6 v.1 M1 .6 v.1', d, 1.3));
  };
  // four-legged animals: they trot, sit and curl up
  function beast(C) {
    function head(x, y, v, shut, r) {
      var s = v === 2 ? 1.14 : 1;
      return g(x, y, r || 0, s, s, C.ears(v) + pa('M0 -11 C9 -11 14 -5 14.5 1 Q9 5 6 9 Q0 13 -6 9 Q-9 5 -14.5 1 C-14 -5 -9 -11 0 -11 Z', C.b, 2.5) + C.mask(v) + blush(v, 8.6, 3.6, 2.6) + eyes(v, 5.6, -2, v === 2 ? 3.4 : 3, C.glow, shut) +
        el(0, 4.4, C.nose ? 1.9 : 2.4, C.nose ? 1.5 : 1.8, C.nose || K) + (v === 1 && !shut ? snarl(5, 7) : smile(2.8, 7)));
    }
    return function (S, t, v) {
      var shut = blinking(t, 3.3, v), w = t * 11;
      function leg(x, p, f) { var q = 'M' + x + ' -9 L' + n(x + sin(w + p) * 5) + ' ' + n(-1 - Math.max(0, cos(w + p)) * 3); return line(q, K, 8) + line(q, f, 4); }
      if (S.mode === 'walk') return g(0, -Math.abs(sin(w)) * 1.8, 0, 1, 1, C.tail(-13, -15, sin(t * 6) * 9, 1) + leg(-9, 2, C.d) + leg(8, 5, C.d) + pa('M-16 -13 C-16 -23 -6 -23 2 -22 C12 -22 16 -18 15 -12 C14 -5 6 -6 0 -6 C-8 -5 -16 -5 -16 -13 Z', C.b, 2.5) + (C.back || '') + leg(-11, 5, C.s) + leg(10, 2, C.s)) + head(14, -22 - Math.abs(sin(w)) * 1.2, v, shut);
      if (S.mode === 'curl') return el(0, -9, 21, 11 + sin(t * 1.8) * .7, C.b, 2.5) + head(-9, -9, v === 1 ? 0 : v, true, -14) + g(20, 0, 0, 1, .85, C.tail(0, -4, 6, 1.12)) + [0, 1].map(function (i) {
        var q = (t * .5 + i * .5) % 1; return '<text x="' + n(4 + q * 10) + '" y="' + n(-24 - q * 12) + '" font-size="' + n(7 + q * 4) + '" font-weight="900" font-family="system-ui,sans-serif" fill="#fff" stroke="' + K + '" stroke-width="2" paint-order="stroke" opacity="' + n(1 - q) + '">z</text>'; }).join('');
      return C.tail(5, -4, 172 + sin(t * 2.4) * 10, 1) + pa('M0 -26 C10 -26 14 -8 13 -2 Q0 3 -13 -2 C-14 -8 -10 -26 0 -26 Z', C.b, 2.5) + pa('M0 -25 C6 -25 7 -12 0 -9 C-7 -12 -6 -25 0 -25 Z', C.l) + line('M-5 -12 V0 M5 -12 V0', K, 8) + line('M-5 -12 V0 M5 -12 V0', C.s, 4) + head(0, -31, v, shut, sin(t * .9) * 7);
    };
  }
  function bushy(b, l) { return function (x, y, r, s) { return g(x, y, r, s, s, pa('M0 3 C-10 8 -24 6 -27 -6 C-27 -13 -20 -13 -15 -9 C-9 -5 -4 -6 0 -4 Z', b, 2.4) + pa('M-27 -6 C-27 -13 -20 -13 -15 -9 Q-18 -6 -18 -1 Q-24 0 -27 -6 Z', l)); }; }
  SKIN[10] = beast({ b: '#F58A2C', d: '#C65A17', l: '#FFF3DF', s: '#4A2A24', glow: '#FFF06A', tail: bushy('#F58A2C', '#FFF3DF'),   // fox cub
    ears: function () { return pa('M-10 -5 L-13 -19 L-2 -10 Z M10 -5 L13 -19 L2 -10 Z', '#F58A2C', 2.3) + pa('M-11.6 -13 L-13 -19 L-8 -15.6 Z M11.6 -13 L13 -19 L8 -15.6 Z', '#4A2A24'); },
    mask: function () { return pa('M-13.4 1.4 Q-6 -1 -2 4 Q0 5 2 4 Q6 -1 13.4 1.4 Q9 5 6 9 Q0 12 -6 9 Q-9 5 -13.4 1.4 Z', '#FFF3DF'); } });
  SKIN[64] = beast({ b: '#8C97AB', d: '#5D677C', l: '#EEF2F8', s: '#5D677C', glow: '#3BE8FF', tail: bushy('#8C97AB', '#5D677C'),   // wolf pup: grey, a pale face, a ruff
    ears: function (v) { return pa('M-10 -5 L' + (v === 1 ? '-15 -21' : '-12 -18') + ' L-2 -10 Z M10 -5 L' + (v === 1 ? '15 -21' : '12 -18') + ' L2 -10 Z', '#5D677C', 2.3) + pa('M-13 1 L-18 5 L-12 6 L-14 11 L-7 9 Z M13 1 L18 5 L12 6 L14 11 L7 9 Z', '#EEF2F8', 1.8); },
    mask: function () { return pa('M0 -5 C3 -9 11 -8 13 0 Q9 5 6 9 Q0 12 -6 9 Q-9 5 -13 0 C-11 -8 -3 -9 0 -5 Z', '#EEF2F8') + pa('M-2 -11 L0 -4 L2 -11 Z', '#5D677C'); } });
  SKIN[1] = beast({ b: '#F2B45A', d: '#C98327', l: '#FFF6E4', s: '#FFF6E4', glow: '#9BFF5A', nose: '#FF7AA8',   // kitten: ginger tabby
    tail: function (x, y, r, s) { var q = 'M0 0 C-10 2 -18 -2 -18 -10 Q-18 -17 -12 -16'; return g(x, y, r, s, s, line(q, K, 9) + line(q, '#F2B45A', 4.6)); },
    back: line('M-8 -22 v5 M-3 -22.6 v5 M2 -22 v4.6', '#C98327', 2.4),
    ears: function () { return pa('M-12 -2 L-12 -17 L-2 -10 Z M12 -2 L12 -17 L2 -10 Z', '#F2B45A', 2.3) + pa('M-10 -7 L-10.4 -13 L-6 -10 Z M10 -7 L10.4 -13 L6 -10 Z', '#FF9DBB'); },
    mask: function () { return el(0, 6, 6.4, 4.6, '#FFF6E4') + line('M-3 -10 v3.4 M0 -10.6 v4 M3 -10 v3.4', '#C98327', 2) + line('M-9 4.6 L-17 3 M-9 6.6 L-16 8 M9 4.6 L17 3 M9 6.6 L16 8', K, 1.2); } });
  SKIN[9] = function (S, t, v) {   // octopus
    var b = v === 1 ? '#7B2FBF' : v === 2 ? '#FF9BC0' : '#FF7A59', d = v === 1 ? '#4B1683' : v === 2 ? '#E26A98' : '#CF4E31', o = '', k = S.move ? 2.4 : 1;
    [-10, -5, 0, 5, 10].forEach(function (x, i) { var q = 'M' + x + ' 4 Q' + n(x * 1.25 + sin(t * 2.6 * k + i) * 4) + ' 11 ' + n(x * 1.3 + sin(t * 2.6 * k + i + 1) * 4) + ' ' + (i % 2 ? 15 : 16.5); o += line(q, K, 7.4) + line(q, i % 2 ? d : b, 3.4); });
    return o + pa('M-13 5 C-17 -7 -11 -17 0 -17 C11 -17 17 -7 13 5 Q0 10 -13 5 Z', b, 2.5) + el(-6, -11, 3.6, 1.9, '#fff') + (v === 1 ? pa('M-9 -13 L-13 -20 L-4 -16 Z M9 -13 L13 -20 L4 -16 Z', d, 2) : '') + blush(v, 9, 1.4, 2.6) + eyes(v, 5.2, -3.4, 3.6, '#B6FF2E', blinking(t, 3.9, v)) + (v === 1 ? snarl(4, 2.4) : v === 2 ? smile(2.6, 2) : line('M-3 2 Q0 5 3 2', K, 1.7));
  };
  SKIN[71] = function (S, t, v) {   // ghost buddy
    var b = v === 1 ? '#3D3560' : v === 2 ? '#FFF7FF' : '#EAF4FF', e = '', i, w = t * (S.move ? 7 : 2.6);
    for (i = 0; i <= 4; i++) e += ' Q' + n(12 - i * 6 + 3) + ' ' + n(17 + sin(w + i) * 2.5) + ' ' + n(12 - i * 6) + ' ' + n(12 + sin(w + i) * 1.5);
    return pa('M-13 11 C-15 -8 -9 -17 0 -17 C9 -17 15 -8 13 11 L12 12' + e.replace(/^ Q\S+ \S+ \S+ \S+/, '') + ' Z', b, 2.5) + el(-14, 2 + sin(t * 3), 3.8, 5, b, 2.2) + el(14, 2 - sin(t * 3), 3.8, 5, b, 2.2) + (v === 1 ? '' : el(-5.4, -11.4, 3.2, 1.7, '#fff')) +
      blush(v, 8.6, 1.4, 2.4) + eyes(v, 4.8, -4, 3.5, '#FF4FD8', blinking(t, 4.3, v)) + (v === 1 ? snarl(5, 2.6) : v === 2 ? el(0, 3, 1.8, 2.2, K) : pa('M-3.6 1.6 Q0 8 3.6 1.6 Z', K));
  };
  // an emoji, for the pets that have no drawing yet. Most emoji animals look left.
  function emoji(e, size) { return function (S) { return '<g' + (S.right ? ' transform="scale(-1 1)"' : '') + '><text class="avpet" x="0" y="' + n(S.mid ? size * .36 : -size * .06) + '" font-size="' + size + '" text-anchor="middle">' + e + '</text></g>'; }; }
  function shadow(x, y, r) { return '<ellipse cx="' + n(x) + '" cy="' + n(y) + '" rx="' + n(r) + '" ry="' + n(r * .2) + '" fill="#0a0618" opacity=".3"/>'; }

  /* ---------- the coilers: the snake and the dragon ---------- */
  var COIL = {
    48: { g: '#3FBF62', d: '#1F7F49', b: '#F6E59A', band: function (v) { return v === 1 ? '#12492f' : '#F6E59A'; } },
    13: { g: '#E0503F', d: '#8E2430', b: '#FFD27A', fins: '#FFB52E', band: function (v) { return v === 1 ? '#5a1024' : '#F47B55'; } }
  };
  function coilHead(i, t, v, tn) {
    var C = COIL[i], r = v === 2 ? [15, 13] : [13, 11.2], shut = blinking(t, 4.3, v), fl = i === 48 && t % 2.6 < .55 ? Math.abs(sin(t % 2.6 * 17)) : 0, back = '', mouth;
    if (i === 48 && v === 1) back = pa('M-8 -8 C-24 -6 -22 20 -7 31 L7 31 C22 20 24 -6 8 -8 Z', C.g, 2.8) + pa('M-6 2 C-16 4 -14 17 -5 24 L5 24 C14 17 16 4 6 2 Z', C.b) + line('M-9 9 L9 9 M-9 15 L9 15 M-6 21 L6 21', C.d, 1.6);
    if (i === 13) {
      var f = sin(t * 5) * 8;
      back = [-1, 1].map(function (d) { return g(d * 8, 13, d * -f, d, 1, pa('M0 2 C4 -8 11 -11 14 -9 L12 -4 L14 0 L9 1 L8 6 Z', C.fins, 2)); }).join('') + pa('M-7 -8 L' + (v === 1 ? '-14 -22' : '-10 -17') + ' L-2 -11 Z M7 -8 L' + (v === 1 ? '14 -22' : '10 -17') + ' L2 -11 Z', '#FFF3DC', 2);
    }
    mouth = v === 1 ? pa('M-8.5 3.5 Q0 1 8.5 3.5 Q8 13 0 13 Q-8 13 -8.5 3.5 Z', '#5a0a22', 1.8) + pa('M-6.4 3.4 L-5 10 L-3.2 3 Z M6.4 3.4 L5 10 L3.2 3 Z', '#fff') : v === 2 ? smile(4, 5.5) : line('M-7 4 Q0 10 7 4', K, 2);
    return back + (fl ? g(0, v === 1 ? 11 : 7, 0, 1, fl, line('M0 0 V8 M0 8 L-3 12 M0 8 L3 12', '#FF3B5C', 2)) : '') + el(0, 0, r[0], r[1], C.g, 2.8) + '<g opacity=".75">' + el(0, r[1] * .45, r[0] * .74, r[1] * .48, C.b) + '</g>' + el(-r[0] * .4, -r[1] * .62, 3.6, 1.7, 'rgba(255,255,255,.7)') +
      g(tn * 2.4, 0, 0, 1, 1, blush(v, 10.5, 3, 3.2) + eyes(v, v === 2 ? 6.4 : 5.8, -2.6, v === 2 ? 4.1 : 3.6, '#FFE93B', shut) + (i === 13 ? line('M-2 1.4 v.1 M2 1.4 v.1', K, 2) : line('M-1.6 2.2 v.1 M1.6 2.2 v.1', K, 1.5)) + mouth);
  }

  /* ---------- the families ----------
     Each returns { place(t): the moment S, draw(t), at(t), go(t), join(t) }. S.x, S.y: where the feet or the grip are. */
  /* M is a companion's memory: which side it is on, where it is in a move. It outlives a change of mood, so the companion
     carries on. A side comes from the room; a move is timed from its start. */
  function jump(t, t0, ms, h) { var q = cl((t - t0) / ms); return q > 0 && q < 1 ? sin(q * PI) * h : 0; }
  // a side of the avatar to be on: +1 is right. moving: 0 to 1 while it goes from one to the other
  function sides(room, D, M) {
    if (M.sides) return M.sides;
    var S = M.sides = { side: room.r ? 1 : room.l ? -1 : 0, from: 0, mv: -99, both: room.r && room.l }; S.from = S.side;
    S.go = function (t) { if (!S.both || t - S.mv < D + .3) return false; S.from = S.side; S.side = -S.side; S.mv = t; return true; };
    S.q = function (t) { return cl((t - S.mv) / D); };
    S.u = function (t) { return S.from + (S.side - S.from) * ease(S.q(t)); };
    return S;
  }
  function breath(t) { return 1 + sin(t * 2.2) * .018; }
  // by the feet, for the ones that find no room on the avatar
  var FEET = [115, 156];

  function perch(o, M, skin, small) {
    var R = sides(o.room, 1.7, M), up = small ? 13 : 24, r = small ? 15 : 21, px = 47, py = small ? 59 : 57;
    function place(t) {
      if (!R.side) { var h0 = jump(t, M.jn, .6, 12); return { x: FEET[0] + 2, y: FEET[1] - h0, open: h0 ? .9 : 0, lean: 0, turn: look(t), feet: 1 }; }
      var q = R.q(t), fly = q < 1 && R.mv > -90, u = R.u(t), hop = jump(t, M.jn, .7, 9);
      return { x: 60 + u * px, y: py - (fly ? sin(q * PI) * (small ? 62 : 56) : 0) - hop, fly: fly, open: fly ? 1 : hop ? .9 : 0, lean: fly ? (R.side - R.from) * 7 * sin(q * PI) : u * 9, turn: fly ? 0 : look(t), ruffle: !fly && t % 7 > 6.2 ? sin(t * 40) * 4 : 0, right: fly && R.side > R.from };
    }
    return {
      go: function (t) { if (!R.go(t)) M.jn = t; }, join: function (t) { if (R.q(t) >= 1) M.jn = t; },
      at: function (t) { var S = place(t); return [{ x: S.x, y: S.y - up, r: r, front: true }]; },
      draw: function (t) { var S = place(t); return ['', (S.feet ? shadow(S.x, 157, 11) : '') + g(S.x, S.y, S.lean, 1, breath(t), skin(S, t, o.v))]; }
    };
  }
  // the head looks one way, then the other
  function look(t) { var c = t % 6.4; return c < 2 ? 0 : c < 2.5 ? (c - 2) * 2 : c < 3.8 ? 1 : c < 4.3 ? 1 - (c - 3.8) * 2 : c < 5 ? -(c - 4.3) * 1.4 : -(1 - cl((c - 5) / .6)); }

  function climb(o, M, skin) {
    var R = sides(o.room, 1.9, M), r = 15.5;
    function place(t) {
      if (!R.side) return { x: FEET[0], y: 139 - jump(t, M.jn, .6, 12), turn: look(t), feet: 1, mid: 1, wave: t - M.jn < 1 };
      // over the top, behind the head
      var q = R.q(t), mv = q < 1 && R.mv > -90, a = PI * ease(q), u = mv ? R.from * cos(a) : R.side;
      return { x: 60 + u * 48, y: (mv ? 80 - sin(a) * 60 : 80) - jump(t, M.jn, .6, 7), back: mv && Math.abs(u) < .96, turn: mv ? 0 : look(t), move: mv, mid: 1, wave: t - M.jn < 1, right: mv && R.side > R.from };
    }
    return {
      go: function (t) { if (!R.go(t)) M.jn = t; }, join: function (t) { if (R.q(t) >= 1) M.jn = t; },
      at: function (t) { var S = place(t); return [{ x: S.x, y: S.y, r: r, front: !S.back }]; },
      draw: function (t) { var S = place(t), s = (S.feet ? shadow(S.x, 157, 11) : '') + g(S.x, S.y, S.feet ? 0 : (S.x - 60) / 48 * 7, 1, breath(t), skin(S, t, o.v)); return S.back ? [s, ''] : ['', s]; }
    };
  }

  function prowl(o, M, skin, drawn) {
    // it rests on the side with nothing in the hand; with both full, a little behind, so what is held shows
    var LAP = 5.2, left = !o.room.r && o.room.l, PH = left ? PI - .5 : .5, behind = !o.room.r && !o.room.l; if (!M.mode) { M.mode = 'sit'; M.t0 = -9; M.naps = 0; }
    function place(t) {
      if (M.mode === 'walk' && t - M.t0 >= LAP) { M.mode = 'sit'; M.t0 = M.t0 + LAP; }
      if (M.mode === 'curl' && t - M.t0 >= 7) { M.mode = 'sit'; M.t0 = M.t0 + 7; }
      var hop = jump(t, M.jn, .6, 12), pop = 1 - cl((t - M.t0) / .25);
      if (M.mode === 'walk') {
        // once round: in front of the feet, behind the avatar, and back
        var ph = PH + (t - M.t0) / LAP * 2 * PI, s = sin(ph), sx = cl(-s * 7, -1, 1); if (Math.abs(sx) < .45) sx = sx < 0 ? -.45 : .45;
        return { x: 60 + 62 * cos(ph), y: 157.5 + s * 9, mode: 'walk', back: s < 0, sx: sx, sc: .92 + s * .1, right: sx > 0, pop: 0 };
      }
      return { x: 60 + 62 * cos(PH), y: (drawn ? 155 : 156) - hop, mode: M.mode, back: behind, sx: drawn && (M.mode === 'sit') !== left ? -1 : 1, sc: .96, pop: pop };
    }
    return {
      go: function (t) { place(t); if (M.mode === 'walk') return; if (M.mode === 'curl') { M.mode = 'sit'; M.t0 = t; return; } M.naps++; M.mode = drawn && M.naps % 3 === 0 ? 'curl' : 'walk'; M.t0 = t; },
      join: function (t) { place(t); if (M.mode === 'curl') { M.mode = 'sit'; M.t0 = t; } M.jn = t; },
      at: function (t) { var S = place(t), r = drawn ? (S.mode === 'walk' ? 21 : 20) * S.sc : 15; return [{ x: S.x, y: S.y - r + (drawn ? 1 : 0), r: r, front: !S.back }]; },
      draw: function (t) {
        var S = place(t), k = 1 + S.pop * .14, s = shadow(S.x, S.mode === 'walk' ? S.y + 1 : 157, drawn ? 17 : 11) + g(S.x, S.y, 0, (drawn ? S.sx : 1) * S.sc * k * (o.v === 2 ? 1.02 : 1), S.sc / k, skin(S, t, o.v));
        return S.back ? [s, ''] : ['', s];
      }
    };
  }

  function stroll(o, M, skin) {
    var D = 4.2; if (!M.side) { M.side = M.from = 1; M.mv = -99; }
    function place(t) {
      var q = cl((t - M.mv) / D), walking = q < 1 && M.mv > -90, u = M.from + (M.side - M.from) * ease(q);
      return { x: 60 + u * 60, y: 154 - (walking ? Math.abs(sin(t * 7)) * 2.4 : 0) - jump(t, M.jn, .6, 12), right: walking ? M.side > M.from : M.side < 0, lean: walking ? sin(t * 7) * 3 : sin(t * 1.2) * 2 };
    }
    return {
      go: function (t) { if (t - M.mv < D + .3) return; M.from = M.side; M.side = -M.side; M.mv = t; }, join: function (t) { M.jn = t; },
      at: function (t) { var S = place(t); return [{ x: S.x, y: S.y - 19, r: 19, front: false }]; },
      draw: function (t) { var S = place(t); return [shadow(S.x, 155, 15) + g(S.x, S.y, S.lean, 1, 1, skin(S, t, o.v)), '']; }
    };
  }

  function float(o, M, skin) {
    var D = 5, at0 = !o.room.r && o.room.l ? PI : 0, behind = !o.room.r && !o.room.l; if (!M.dir) { M.dir = 1; M.mv = -99; }   // where it rests: see prowl
    function place(t) {
      var q = cl((t - M.mv) / D), go = q < 1 && M.mv > -90, ph = at0 + (go ? ease(q) * 2 * PI * M.dir : 0), s = sin(ph);
      // low in front of the feet, high behind the head
      return { x: 60 + 62 * cos(ph), y: 52 + (s > 0 ? 104 * Math.pow(s, .45) : 28 * s) + sin(t * 1.5) * 2.4 - jump(t, M.jn, .7, 10), back: go ? s < -.02 : behind, move: go, mid: 1, right: go && s * M.dir < 0, lean: sin(t * 1.1) * 5 };
    }
    return {
      go: function (t) { if (t - M.mv < D + .3) return; M.mv = t; M.dir = -M.dir; }, join: function (t) { if (cl((t - M.mv) / D) >= 1) M.jn = t; },
      at: function (t) { var S = place(t); return [{ x: S.x, y: S.y, r: 16, front: !S.back }]; },
      draw: function (t) { var S = place(t), s = g(S.x, S.y, S.lean, 1, 1, skin(S, t, o.v)); return S.back ? [s, ''] : ['', s]; }
    };
  }

  // the tail and the coils go round the lower body, the neck rises behind it and the head looks over a shoulder
  function wrap(o, M) {
    var i = o.i, v = o.v, C = COIL[i], W = v === 2 ? 13 : v === 1 ? 10.5 : 11.5, wide = v === 2 ? 58 : 45, low = v === 2 ? 48 : 35, R = sides(o.room, 1.8, M), N = 96, reach = v === 2 ? 62 : v === 1 ? 59 : 62, FRONT = v === 1 ? .94 : v === 2 ? .84 : .8;
    function coil(t) {
      var a = [], k, q, th, z;
      for (k = 0; k <= N; k++) { q = k / N; th = -PI / 2 - (1 - q) * PI * 3.35; z = sin(th); a.push({ x: 60 + (low + (wide - low) * q + sin(t * 1.3 + q * 5) * 1.1) * cos(th), y: 143.6 - 21 * q + z * 5.5 + sin(th * 2 - t * 1.6) * .9, z: z, w: W * cl(.24 + q * 2.6) }); }
      return a;
    }
    function stroke(P, s0, t) {
      var out = '', body = '', low_ = '', top = '', band = '', fin = '', k, seg = 6;
      function path(Q, dy) { return 'M' + Q.map(function (p) { return n(p.x) + ' ' + n(p.y + p.w * dy); }).join(' L'); }
      for (k = 0; k < P.length - 1; k += seg) {
        var Q = P.slice(k, k + seg + 1), d = path(Q, 0), w = Q[Q.length >> 1].w;
        out += '<path d="' + d + '" stroke="' + K + '" stroke-width="' + n(w + 4.6) + '"/>'; body += '<path d="' + d + '" stroke="' + C.g + '" stroke-width="' + n(w) + '"/>';
        low_ += '<path d="' + path(Q, .33) + '" stroke="' + C.d + '" stroke-width="' + n(w * .3) + '" opacity=".55"/>'; top += '<path d="' + path(Q, -.27) + '" stroke="#fff" stroke-width="' + n(w * .17) + '" opacity=".6"/>';
      }
      for (k = 0; k < P.length - 1; k++) {
        var m = ((s0 + k - t * 2.2) % 8 + 8) % 8;
        if (m < 1.7) band += '<path d="M' + n(P[k].x) + ' ' + n(P[k].y) + ' L' + n(P[k + 1].x) + ' ' + n(P[k + 1].y) + '" stroke="' + C.band(v) + '" stroke-width="' + n(P[k].w * .9) + '" stroke-linecap="butt"/>';
        if (C.fins && k % 7 === 3 && P[k].w > 6) fin += 'M' + n(P[k].x - 3.4) + ' ' + n(P[k].y - P[k].w * .42) + ' l3.4 -5.4 l3.4 5.4 Z ';
      }
      return (fin ? pa(fin, C.fins, 1.8) : '') + '<g fill="none" stroke-linecap="round" stroke-linejoin="round">' + out + body + band + low_ + top + '</g>';
    }
    function headAt(t) {
      var u = R.u(t), a = Math.abs(u);
      return { x: 60 + u * reach + sin(t * 1.1) * 1, y: 60 + (1 - a) * 40 + sin(t * 1.7) * 1.4 - jump(t, M.jn, .5, 6), u: u, a: a, sg: u < 0 ? -1 : 1, front: a > FRONT, k: 1 + jump(t, M.jn, .5, .14) };
    }
    function pile(t) { return { x: FEET[0], y: 121 + sin(t * 1.7) * 1.2 - jump(t, M.jn, .5, 6) }; }   // the head, above a coil by the feet
    var hr = v === 1 ? (i === 48 ? 21 : 19) : v === 2 ? 15 : 14;
    return {
      go: function (t) { if (!R.go(t)) M.jn = t; }, join: function (t) { M.jn = t; },
      at: function (t) {
        if (!R.side) { var p = pile(t); return [{ x: p.x, y: p.y, r: 15, front: true }, { x: FEET[0], y: 146, r: 12, front: true }]; }
        var h = headAt(t); return [{ x: h.x, y: h.y + (v === 1 ? 5 : 0), r: hr, front: h.front }].concat(coil(t).filter(function (p, k) { return p.z >= 0 && k % 4 === 0; }).map(function (p) { return { x: p.x, y: p.y, r: p.w / 2 + 2.3, front: true }; }));
      },
      draw: function (t) {
        if (!R.side) {
          var p = pile(t), f = FEET[0]; function ring(y, rx, w) { return '<g fill="none"><ellipse cx="' + f + '" cy="' + y + '" rx="' + rx + '" ry="' + n(rx * .3) + '" stroke="' + K + '" stroke-width="' + (w + 4.6) + '"/><ellipse cx="' + f + '" cy="' + y + '" rx="' + rx + '" ry="' + n(rx * .3) + '" stroke="' + C.g + '" stroke-width="' + w + '"/><ellipse cx="' + f + '" cy="' + n(y - w * .25) + '" rx="' + rx + '" ry="' + n(rx * .3) + '" stroke="' + C.band(v) + '" stroke-width="' + n(w * .5) + '" stroke-dasharray="3 9"/></g>'; }
          return ['', shadow(f, 157, 20) + ring(150, 15, 8) + ring(141, 11, 8) + g(p.x, p.y, sin(t * 1.3) * 5, .9, .9, coilHead(i, t, v === 1 && i === 48 ? 1 : v, -1))];
        }
        var P = coil(t), back = '', front = '', a = 0, j, s, E = P[N], h = headAt(t), neck = [], q;
        while (a < N) { var fr = P[a].z >= 0; j = a; while (j <= N && (P[j].z >= 0) === fr) j++; s = stroke(P.slice(Math.max(0, a - 1), Math.min(N + 1, j + 1)), a, t); if (fr) front += s; else back += s; a = j; }
        for (j = 0; j <= 18; j++) {
          q = j / 18; var b0 = Math.pow(1 - q, 3), b1 = 3 * q * Math.pow(1 - q, 2), b2 = 3 * q * q * (1 - q), b3 = q * q * q;
          neck.push({ x: b0 * E.x + b1 * (60 + h.u * 46) + b2 * (h.x + h.sg * 9 * h.a) + b3 * h.x, y: b0 * E.y + b1 * (E.y + 2) + b2 * (h.y + 40) + b3 * (h.y + 7), w: W });
        }
        back += stroke(neck, N, t); var H = g(h.x, h.y, h.sg * -6 + sin(t * 1.3) * 4, h.k, h.k, coilHead(i, t, v, -h.sg));
        return h.front ? [back, front + H] : [back + H, front];
      }
    };
  }

  var SMALL = { 33: 1 };   // a drawn percher as small as an emoji
  // was: the same pet's companion before a change of mood: this one carries on from it
  function make(o, was) {
    var fam = family(o.i), skin = SKIN[o.i], c, who = [o.i, !!o.room.l, !!o.room.r].join(), M = was && was.who === who ? was.mem : { jn: -99 };
    if (fam === 'wrap') c = wrap(o, M);
    else if (fam === 'perch') c = perch(o, M, skin || emoji(o.e, 31), !skin || SMALL[o.i]);
    else if (fam === 'climb') c = climb(o, M, skin || emoji(o.e, 31));
    else if (fam === 'stroll') c = stroll(o, M, skin || emoji(o.e, 40));
    else if (fam === 'float') c = float(o, M, skin || emoji(o.e, 32));
    else c = prowl(o, M, skin || emoji(o.e, 32), !!skin);
    c.fam = fam; c.who = who; c.mem = M; c.on = fam === 'wrap' || fam === 'perch' || fam === 'climb';
    return c;
  }

  /* ---------- alive ----------
     One loop moves the companions of the large avatars on the page. A page that redraws its avatar gets the same companion
     back, where it was: KEPT holds the last one of each pet. It rests off screen, on a hidden page (the browser stops
     the loop) and for people who ask for less motion. */
  var RUN = [], KEPT = {}, raf = 0;
  function calm() { try { return window.matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { return false; } }
  function clock() { return performance.now() / 1000; }
  function wait() { return 8 + Math.random() * 7; }
  function show(r, t) { var d = r.c.draw(t); for (var i = 0; i < 2; i++) if (r.was[i] !== d[i]) { r.box[i].innerHTML = d[i]; r.was[i] = d[i]; } }
  function frame() {
    raf = 0; var t = clock();
    RUN = RUN.filter(function (r) { if (r.svg.isConnected) return true; if (r.eye) r.eye.disconnect(); return false; });
    RUN.forEach(function (r) { if (!r.seen) return; if (t > r.keep.next) { r.c.go(t); r.keep.next = t + wait(); } show(r, t); });
    if (RUN.length) raf = requestAnimationFrame(frame);
  }
  function live(svg) {
    var A = window.SFA_AVATAR, box = svg.querySelectorAll('.avcoi'), g0 = svg.querySelector('[data-co]'); if (!A || !g0 || box.length !== 2 || calm()) return null;
    var key = g0.getAttribute('data-co'), p = key.split(','), t = clock(), keep = KEPT[p[0]] || (KEPT[p[0]] = { next: t + 3 + Math.random() * 3, joined: 0 });
    if (keep.key !== key) { keep.key = key; keep.c = make({ i: +p[0], e: A.CAT.p.items[+p[0]].e, v: +p[1], room: { l: p[2].charAt(0) === '1', r: p[2].charAt(1) === '1' } }, keep.c); }
    var r = { svg: svg, box: box, was: [], c: keep.c, keep: keep, seen: true, eye: null };
    svg.classList.add('avlive'); RUN = RUN.filter(function (x) { if (x.svg === svg && x.eye) x.eye.disconnect(); return x.svg !== svg; }).concat(r);
    if (window.IntersectionObserver) { r.eye = new IntersectionObserver(function (l) { r.seen = l[l.length - 1].isIntersecting; }); r.eye.observe(svg); }
    show(r, t); if (!raf) raf = requestAnimationFrame(frame);
    return {
      join: function () { keep.joined = clock(); r.c.join(clock()); },
      trick: function () { r.c.go(clock()); keep.next = clock() + wait(); }
    };
  }
  window.SFA_COMPANIONS = {
    family: family, make: make, live: live,
    _now: function () { var r = RUN.filter(function (x) { return x.svg.isConnected; }), l = r[r.length - 1]; return { n: r.length, joined: l ? l.keep.joined : 0, at: l ? l.c.at(clock())[0] : null }; }   // for tools/avatar/check-companions.js
  };
})();
