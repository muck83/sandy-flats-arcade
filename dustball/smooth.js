/* Dustball: the smooth look. Integer Fighters draws its cast as pixel art; here the same drawings are made large, with
   smooth edges, new faces, and soft light worked out by the graphics chip. Loaded after fighters/paint.js and before
   fighters/rig.js, on this page only: it changes how the drawing kit behaves here and touches no Integer Fighters file.
   DB_SMOOTH: { material(colour texture, direction texture) for the 3D park, light(...) the same light for a flat canvas }. */
(function (root) {
  'use strict';
  var PT = root.SFA_PAINT, T = root.THREE, SC = root.SFA_SKELETON.SC;

  /* ---------- faces: drawn curves, in profile, for the four moods ---------- */
  var kit0 = PT.kit;
  PT.kit = function (o, n, d, w, L, C) {
    var k = kit0(o, n, d, w, L, C), over0 = k.over, shade = false, soft = 'blur(' + Math.max(2, o.canvas.width / 230 * 1.1).toFixed(1) + 'px)'; // the shadow of a near part on a far one, softened
    // k.over draws everything twice, first as a shadow: faces must sit that pass out
    k.over = function (fn) { var pass = 0; over0(function () { var was = shade; var first = !was && pass++ === 0; if (first) { shade = true; if (root.DB_SMOOTH.soft && o.canvas.width >= 1150) o.filter = soft; /* close-up figures only */ } try { fn(); } finally { shade = was; if (first) o.filter = 'none'; } }); };
    k.face = function (p) {
      if (shade) return; p = p || {};
      var hd = d.len.head, s = (p.scale || 1) * hd / 7 * SC, f = p.f == null ? hd * 0.5 : p.f, u = p.u == null ? 1 / SC : p.u, E = k.H(f - 0.2, u + 0.6), M = k.H(f + 0.7, u - 4.3), a = Math.atan2(k.P.hv.x, -k.P.hv.y), mood = k.mood;
      var ink = C.out, pale = p.rim || PT.mixHex(C.skin, '#ffffff', 0.55);
      function at(P, fn) { [o, n].forEach(function (c) { c.save(); c.translate(P.x, P.y); c.rotate(a); c.scale(s, s); c.lineCap = c.lineJoin = 'round'; fn(c, function (col) { return c === n ? 'rgb(128,128,255)' : col; }); c.restore(); }); }
      function oval(c, x, y, rx, ry, col) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); }
      function path(c, w2, col, q) { c.strokeStyle = col; c.lineWidth = w2; c.beginPath(); c.moveTo(q[0], q[1]); c.quadraticCurveTo(q[2], q[3], q[4], q[5]); c.stroke(); }
      at(E, function (c, col) {
        if (mood === 'win') { path(c, 1.9, col(pale), [-2, 0.9, 0.3, -2.7, 2.5, 0.9]); path(c, 1, col(ink), [-2, 0.9, 0.3, -2.7, 2.5, 0.9]); }
        else if (mood === 'ko') { path(c, 2, col(pale), [-1.7, -1.7, 0, 0, 1.8, 1.7]); path(c, 2, col(pale), [-1.7, 1.7, 0, 0, 1.8, -1.7]); path(c, 1, col(ink), [-1.7, -1.7, 0, 0, 1.8, 1.7]); path(c, 1, col(ink), [-1.7, 1.7, 0, 0, 1.8, -1.7]); }
        else {
          var hurt = mood === 'hurt'; oval(c, 0.2, 0.2, 2.15, hurt ? 1.7 : 2.5, col(ink)); oval(c, 0.25, 0.3, 1.8, hurt ? 1.35 : 2.12, col('#ffffff'));
          oval(c, 0.85, 0.45, 1.02, hurt ? 1.05 : 1.5, col('#2a1530')); oval(c, 1.15, -0.2, 0.42, 0.5, col('#ffffff')); oval(c, 0.55, 1.05, 0.22, 0.26, col('#ffffffb0'));
          path(c, 0.75, col(ink), [-1.9, -0.9, 0.2, hurt ? -2.1 : -3.1, 2.2, -0.9]); // the lid
        }
        if (p.brow !== false && mood !== 'ko') path(c, 1.15, col(ink), mood === 'hurt' ? [-2.2, -2.5, 0, -4.4, 2.3, -4.2] : mood === 'win' ? [-2.1, -3.4, 0.2, -5, 2.4, -3.4] : [-2.3, -4.4, 0.3, -4.3, 2.4, -2.9]);
      });
      if (p.mouth !== false) at(M, function (c, col) {
        if (mood === 'win') { c.fillStyle = col(ink); c.beginPath(); c.moveTo(-2.3, -0.9); c.quadraticCurveTo(0.2, -0.3, 2.2, -1.1); c.quadraticCurveTo(1.9, 2.5, -0.2, 2.2); c.quadraticCurveTo(-1.9, 1.9, -2.3, -0.9); c.fill(); oval(c, 0, 1.35, 1.05, 0.62, col('#ff7a8a')); c.fillStyle = col('#ffffff'); c.beginPath(); c.moveTo(-1.8, -0.65); c.quadraticCurveTo(0.2, -0.1, 1.8, -0.8); c.lineTo(1.65, -0.1); c.quadraticCurveTo(0.2, 0.5, -1.55, 0.05); c.fill(); }
        else if (mood === 'fight') { path(c, 1.7, col(pale + '88'), [-1.6, 0.25, 0.2, 1.0, 1.9, -0.35]); path(c, 0.85, col(ink), [-1.6, 0.05, 0.2, 0.85, 1.9, -0.5]); }
        else { oval(c, 0.2, 0.2, 1.5, 1.3, col(ink)); oval(c, 0.25, 0.7, 0.8, 0.5, col('#ff7a8a')); }
      });
      if (mood === 'win' && p.mouth !== false) at(k.H(f - 2.4, u - 2.6), function (c, col) { oval(c, 0, 0, 1.5, 0.95, col('#ff6f7d66')); });
    };
    return k;
  };

  /* ---------- the light ---------- */
  // c: the colours, n: which way each point faces (red across, green down, blue gloss; full blue shines by itself)
  var FRAG = 'uniform sampler2D c,n;uniform vec2 px;uniform float face,flash;varying vec2 v;' +
    'float al(vec2 o){return texture2D(c,v+o*px).a;}' +
    'void main(){vec4 q=texture2D(c,v);float a=q.a;vec3 b=q.rgb/max(a,.004);vec4 m=texture2D(n,v);vec3 N;N.xy=(m.rg-.502)*2.02;N.x*=face;N.y=-N.y;float l=dot(N.xy,N.xy);if(l>.98){N.xy*=.99/sqrt(l);l=.98;}N.z=sqrt(1.-l);' +
    'float glow=smoothstep(.86,.96,m.b),gl=m.b*1.27*(1.-glow);vec3 K=normalize(vec3(.42,.72,.62));float d=dot(N,K)*.5+.5;float t=smoothstep(.22,.86,d);' +
    'vec3 lit=b*mix(vec3(.60,.46,.70),vec3(1.10,1.05,.98),t);' +                                     // cool plum shade to warm light
    'lit+=b*vec3(.30,.17,.07)*smoothstep(.15,.9,-N.y)*.8;' +                                           // light back up off the clay
    'float f=pow(1.-N.z,2.2);lit+=vec3(1.,.66,.36)*f*smoothstep(.0,.8,N.x*.55+N.y*.8)*.62;' +            // the low sun along the edges
    'lit+=vec3(.42,.30,.75)*f*smoothstep(.2,.9,-N.x)*.22;' +
    'float h=max(dot(N,normalize(K+vec3(0.,0.,1.))),0.);lit+=vec3(1.,.96,.88)*(pow(h,46.)*gl*.95+pow(h,9.)*(.05+gl*.10));' +
    'b=mix(lit,b,glow);b=mix(b,vec3(1.),flash);' +
    // a soft dark line round the outside
    'float o=0.;for(int i=0;i<12;i++){float g=float(i)*.5236;o=max(o,al(vec2(cos(g),sin(g))));}for(int i=0;i<8;i++){float g=float(i)*.7854;o=max(o,al(vec2(cos(g),sin(g))*.5));}' +
    'float A=max(a,o*.94);if(A<.02)discard;b=mix(vec3(.145,.06,.20),b,smoothstep(.0,1.,a));gl_FragColor=vec4(b,A);}';
  var VERT = 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  function texture(c, mip) { var t = new T.CanvasTexture(c); t.premultiplyAlpha = true; t.magFilter = T.LinearFilter; t.minFilter = mip ? T.LinearMipmapLinearFilter : T.LinearFilter; t.generateMipmaps = !!mip; if (mip) t.anisotropy = 4; return t; }
  // line: the outline's width as a share of the picture
  function material(c, n, line) { return new T.ShaderMaterial({ uniforms: { c: { value: c }, n: { value: n }, px: { value: new T.Vector2(line, line) }, face: { value: 1 }, flash: { value: 0 } }, vertexShader: VERT, fragmentShader: FRAG, transparent: true, side: T.DoubleSide }); }

  /* The same light for a flat canvas (the menus' pictures and the duel): shades the part bx, by, bw, bh of o in place. */
  var G = null;
  function flat() {
    if (G) return G; var r = new T.WebGLRenderer({ alpha: true, antialias: false, premultipliedAlpha: false }); r.outputEncoding = T.LinearEncoding; r.setClearColor(0, 0);
    var s = new T.Scene(), cam = new T.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0, 2), m = material(null, null, 0.01); m.blending = T.NoBlending; cam.position.z = 1; s.add(new T.Mesh(new T.PlaneGeometry(1, 1), m)); return (G = { r: r, s: s, cam: cam, m: m, a: PT.mkc(2, 2), b: PT.mkc(2, 2), w: 0, h: 0 });
  }
  function light(o, n, R, bx, by, bw, bh, face, wx, wy, glow, NR) {
    var g = flat(), pad = Math.ceil(2 * R), x = bx - pad, y = by - pad, w = bw + pad * 2, h = bh + pad * 2, nr = (NR || 1) / R, W = Math.ceil(w / 64) * 64, H = Math.ceil(h / 64) * 64;
    [[g.a, o, 1], [g.b, n, nr]].forEach(function (q) { var c = q[0]; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } var z = c.getContext('2d'); z.clearRect(0, 0, W, H); z.imageSmoothingEnabled = true; z.imageSmoothingQuality = 'high'; z.drawImage(q[1].canvas, x * q[2], y * q[2], w * q[2], h * q[2], 0, 0, w, h); });
    if (g.w !== W || g.h !== H || !g.ta) { if (g.ta) { g.ta.dispose(); g.tb.dispose(); } g.ta = texture(g.a); g.tb = texture(g.b); g.tb.premultiplyAlpha = false; g.r.setSize(W, H, false); g.w = W; g.h = H; }
    g.ta.needsUpdate = g.tb.needsUpdate = true; var U = g.m.uniforms; U.c.value = g.ta; U.n.value = g.tb; U.px.value.set(1.15 * R / W, 1.15 * R / H); U.face.value = face; g.r.render(g.s, g.cam);
    o.save(); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.clearRect(x, y, w, h); o.drawImage(g.r.domElement, 0, 0, w, h, x, y, w, h); o.restore();
  }
  // the fighters' canvases can stay on the graphics chip now that nothing reads their pixels back
  var mkc0 = PT.mkc; PT.mkc = function (w, h) { var c = mkc0(w, h), get = c.getContext; c.getContext = function (t) { return get.call(c, t); }; return c; };
  PT.light = light;                                                    // the duel's stage (fighters/rig.js) uses it from here on
  PT.QUALITY[2] = { R: 4, glow: true, sand: true, shadow: true };      // and draws its fighters twice as fine
  root.DB_SMOOTH = { soft: true, material: material, texture: texture, light: light };
})(window);
