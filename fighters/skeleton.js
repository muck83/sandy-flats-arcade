/* Integer Fighters skeleton: the shared base poses, pose mixing, easing and forward kinematics from the approved
   animation prototype (docs/integer-fighters/prototype/pixel-fighter-test.html), with no drawing. Pure, so Node can test
   hit windows and the browser renderer (rig.js) can build on the same numbers.
   Angles are degrees, 0 = straight down, + = towards the opponent. fk returns points in rig units, facing right,
   y growing downwards, hip at the origin. Fighter lengths (len) are stored unscaled; fk applies SC, as the prototype does. */
(function (root) {
  'use strict';
  var SC = 1.4, GY = 184;
  var P0 = { lean: 0, head: 0, aF: [0, 0], aB: [0, 0], lF: [0, 0], lB: [0, 0], air: 0, rot: 0, sx: 0 };
  function mk(o) { var p = {}, k; for (k in P0) p[k] = P0[k]; for (k in o) p[k] = o[k]; return p; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function two(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; }
  function rad(d) { return d * Math.PI / 180; }

  var PO = {
    st1:mk({lean:8,head:-6,aF:[38,118],aB:[18,128],lF:[28,-34],lB:[-22,-22]}),
    st2:mk({lean:11,head:-4,aF:[44,110],aB:[24,122],lF:[34,-46],lB:[-26,-32]}),
    dash:mk({lean:24,head:-12,aF:[50,105],aB:[-10,110],lF:[50,-60],lB:[-50,-30]}),
    hop:mk({lean:-6,head:0,aF:[40,118],aB:[20,128],lF:[20,-50],lB:[-10,-60],air:6}),
    jabW:mk({lean:6,head:-6,aF:[62,78],aB:[18,128],lF:[28,-34],lB:[-22,-22]}),
    jab:mk({lean:16,head:-10,aF:[82,2],aB:[10,130],lF:[34,-30],lB:[-30,-10],sx:5}),
    crossW:mk({lean:2,aF:[40,120],aB:[-22,112],lF:[26,-30],lB:[-24,-20]}),
    cross:mk({lean:22,head:-14,aF:[8,140],aB:[84,0],lF:[40,-40],lB:[-34,-4],sx:8}),
    kickW:mk({lean:-4,aF:[30,120],aB:[10,120],lF:[72,-104],lB:[-6,-4]}),
    kick:mk({lean:-18,head:12,aF:[22,118],aB:[-30,80],lF:[98,-4],lB:[-8,0],sx:2}),
    upW:mk({lean:28,head:-10,aF:[40,120],aB:[8,62],lF:[50,-84],lB:[-30,-52]}),
    up:mk({lean:-6,head:-16,aF:[22,118],aB:[168,6],lF:[16,-22],lB:[-14,-32],air:8}),
    hit:mk({lean:-24,head:-28,aF:[-10,70],aB:[-30,60],lF:[24,-30],lB:[-30,-10],sx:-4}),
    block:mk({lean:-6,head:-10,aF:[72,138],aB:[64,148],lF:[24,-38],lB:[-26,-26]}),
    stW:mk({lean:-6,head:-4,aF:[-50,64],aB:[30,120],lF:[24,-30],lB:[-24,-22]}),
    stOver:mk({lean:52,head:12,aF:[96,0],aB:[-62,10],lF:[18,-10],lB:[-74,-40],sx:12}),
    stW1:mk({lean:38,head:22,aF:[200,10],aB:[-120,20],lF:[30,-60],lB:[-40,-34],sx:12}),
    stW2:mk({lean:34,head:-12,aF:[-100,20],aB:[190,10],lF:[36,-52],lB:[-30,-42],sx:12}),
    taunt1:mk({lean:-8,head:14,aF:[70,96],aB:[-20,30],lF:[26,-30],lB:[-22,-20]}),
    taunt2:mk({lean:-8,head:14,aF:[70,140],aB:[-20,30],lF:[26,-30],lB:[-22,-20]}),
    kdFly:mk({lean:-30,head:-30,aF:[-60,30],aB:[-96,20],lF:[50,-30],lB:[20,-44],air:18,rot:-40}),
    kdLie:mk({lean:0,head:-6,aF:[168,0],aB:[150,12],lF:[8,0],lB:[-6,-6],rot:-88}),
    kdBounce:mk({lean:0,head:-14,aF:[150,30],aB:[130,40],lF:[30,-20],lB:[10,-30],rot:-80,air:5}),
    crouch:mk({lean:22,head:-12,aF:[40,120],aB:[20,128],lF:[56,-100],lB:[-24,-78]}),
  };

  var EASE = {
    lin: function (t) { return t; },
    out: function (t) { return 1 - Math.pow(1 - t, 3); },
    in: function (t) { return t * t * t; },
    io: function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  };

  function ease(e, k) { return EASE[e || 'out'](k); }

  function mix(a, b, t) {
    return {
      lean: lerp(a.lean, b.lean, t), head: lerp(a.head, b.head, t),
      aF: two(a.aF, b.aF, t), aB: two(a.aB, b.aB, t), lF: two(a.lF, b.lF, t), lB: two(a.lB, b.lB, t),
      air: lerp(a.air, b.air, t), rot: lerp(a.rot, b.rot, t), sx: lerp(a.sx, b.sx, t)
    };
  }

  function pose(fighter, name) { return (fighter.po && fighter.po[name]) || PO[name]; }

  /* Forward kinematics, as Fighter.fk in the prototype but without drawing. `low` is the lowest body y.
     Points: hip, chest, sh (shoulder), neck, head, eF/eB, hF/hB, kF/kB, fF/fB (ankles), tF/tB (toes), eye, top, back.
     hv is the head's unit up vector, already turned by p.rot (the prototype left it unturned). */
  function fk(p, fighter) {
    var L = {}, k;
    for (k in fighter.len) L[k] = fighter.len[k] * SC;
    function dn(a) { return [Math.sin(rad(a)), Math.cos(rad(a))]; }
    function add(a, v, l) { return [a[0] + v[0] * l, a[1] + v[1] * l]; }
    var hip = [p.sx, 0], tv = [Math.sin(rad(p.lean)), -Math.cos(rad(p.lean))];
    var chest = add(hip, tv, L.tor), sh = add(chest, tv, -2), nk = add(chest, tv, L.neck);
    var ha = p.lean + p.head, hv = [Math.sin(rad(ha)), -Math.cos(rad(ha))];
    var head = add(nk, hv, L.head), fw = [-hv[1], hv[0]];
    var eF = add(sh, dn(p.aF[0] + p.lean), L.ua), hF = add(eF, dn(p.aF[0] + p.lean + p.aF[1]), L.fa);
    var eB = add(sh, dn(p.aB[0] + p.lean), L.ua), hB = add(eB, dn(p.aB[0] + p.lean + p.aB[1]), L.fa);
    var kF = add(hip, dn(p.lF[0]), L.th), fF = add(kF, dn(p.lF[0] + p.lF[1]), L.sh);
    var tF = add(fF, dn(p.lF[0] + p.lF[1] + 84), L.foot);
    var kB = add(hip, dn(p.lB[0]), L.th), fB = add(kB, dn(p.lB[0] + p.lB[1]), L.sh);
    var tB = add(fB, dn(p.lB[0] + p.lB[1] + 84), L.foot);
    var eye = add(add(head, fw, L.head * 0.5), hv, 1), top = add(head, hv, L.head), back = add(head, fw, -L.head);
    var P = { hip: hip, chest: chest, sh: sh, neck: nk, head: head, eF: eF, hF: hF, eB: eB, hB: hB, kF: kF, fF: fF, tF: tF,
      kB: kB, fB: fB, tB: tB, eye: eye, top: top, back: back };
    if (p.rot) {
      var c = Math.cos(rad(p.rot)), s = Math.sin(rad(p.rot));
      for (k in P) { var v = P[k], x = v[0] - hip[0], y = v[1]; P[k] = [hip[0] + x * c - y * s, x * s + y * c]; }
      hv = [hv[0] * c - hv[1] * s, hv[0] * s + hv[1] * c]; // the head's up direction turns with the body (for features)
    }
    var low = -1e9;
    ['fF', 'fB', 'tF', 'tB', 'kF', 'kB', 'hF', 'hB', 'eF', 'eB'].forEach(function (n) { low = Math.max(low, P[n][1] + 2); });
    low = Math.max(low, P.head[1] + L.head + 1);
    // gy: how far to lift the rig so its lowest point sits on the ground (prototype P.gy); ang: body rotation.
    var out = { low: low, gy: -low - p.air, ang: p.rot, hv: { x: hv[0], y: hv[1] } };
    for (k in P) out[k] = { x: P[k][0], y: P[k][1] };
    return out;
  }

  var SPECIAL_FREEZE = 850; // ms the special freezes the screen; counts inside the special budget
  var BUDGET = {
    light: [300, 450], medium: [400, 550], heavy: [500, 650], launcher: [600, 800],
    chain: [900, 1200], special: [0, 2200], stumble: [1000, 1400], blocked: [400, 600]
  };

  var SKELETON = { SC: SC, GY: GY, PO: PO, BUDGET: BUDGET, SPECIAL_FREEZE: SPECIAL_FREEZE, mix: mix, ease: ease, pose: pose, fk: fk };
  if (typeof module !== 'undefined' && module.exports) module.exports = SKELETON;
  else root.SFA_SKELETON = SKELETON;
})(this);
