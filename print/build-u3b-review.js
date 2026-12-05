/* Builds the Unit 3 Review, Part 2 paper practice (print/u3b-review-*.html: Lessons 6 to 15) in the same print style as the
   other review handouts, then the PDFs in print/pdf/ (unit3-part2-review-*.pdf). Run: node print/build-u3b-review.js
   Question numbers here are the ones the online review's Mastery Quest points to (PAPER in review-u3b.js). Made from print/build-u4-review.js. */
const fs = require('fs'), path = require('path');
const DIR = __dirname;
const css = fs.readFileSync(path.join(DIR, 'u2-review-developed.html'), 'utf8').match(/<style>([\s\S]*?)<\/style>/)[1];
const EXTRA = `
.qq{break-inside:avoid}
.qh{display:flex;align-items:center;gap:8px;font:800 15.5px/1.2 'Bricolage Grotesque','Arial Black',sans-serif}
.qh .n{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;background:#1b1f23;color:#fff;font:700 12px 'Atkinson Hyperlegible',Arial,sans-serif;flex:none}
.qh .sk{margin-left:auto;font:700 10.5px 'Atkinson Hyperlegible',Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#59626b}
.side{display:flex;gap:14px;align-items:flex-start}
.side>div{flex:1;display:flex;flex-direction:column;gap:6px}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px}
.ans{color:#0e6b70;font-weight:700}
.kq{border:1.2px solid #8a939b;border-radius:8px;padding:6px 10px;font-size:13.5px;line-height:1.38;break-inside:avoid}
.kq .kh{font:700 10.5px 'Atkinson Hyperlegible',Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#0e6b70;margin-bottom:2px}
.kgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.bar{display:flex;gap:10px;align-items:center;justify-content:center;padding:10px;font:600 14px Arial,sans-serif;background:#f2f4f5}
.bar button,.bar a{font:600 14px Arial,sans-serif;padding:6px 12px;border-radius:8px;border:1.5px solid #1b1f23;background:#fff;color:#1b1f23;text-decoration:none;cursor:pointer}
.sys{display:inline-block;border-left:2.5px solid #1b1f23;padding:1px 0 1px 8px;margin:2px 0 4px;font:700 14.5px/1.55 'Atkinson Hyperlegible',Arial,sans-serif}
.sheet{display:flex;flex-direction:column;align-items:center;gap:20px;padding:20px 0}
@media print{.bar{display:none}.sheet{padding:0;gap:0}.pg{page-break-after:always}.pg:last-child{page-break-after:auto}}
@page{size:letter;margin:0}
`;
const neg = n => (n < 0 ? '−' + (-n) : String(n));
const T = s => String(s).replace(/-(\d)/g, '−$1');

/* ---------- a small coordinate grid from −7 to 7 ---------- */
let gid = 0;
function grid(o) {
  const N = 7, C = o.c || 12, M = 14, W = 2 * N * C + 2 * M, X = x => M + (x + N) * C, Y = y => M + (N - y) * C, id = 'u3bg' + (++gid);
  let s = `<svg width="${W}" height="${W}" viewBox="0 0 ${W} ${W}" role="img" aria-label="${o.aria || 'graph'}" style="flex:none">`;
  s += `<defs><clipPath id="${id}"><rect x="${M}" y="${M}" width="${2 * N * C}" height="${2 * N * C}"/></clipPath></defs>`;
  s += `<rect x="${M}" y="${M}" width="${2 * N * C}" height="${2 * N * C}" fill="#fff" stroke="#59626b"/>`;
  for (let i = -N + 1; i < N; i++) s += `<path d="M${X(i)} ${M}V${M + 2 * N * C}M${M} ${Y(i)}H${M + 2 * N * C}" stroke="#d5dade" stroke-width="1"/>`;
  s += `<path d="M${M} ${Y(0)}H${M + 2 * N * C}M${X(0)} ${M + 2 * N * C}V${M}" stroke="#1b1f23" stroke-width="1.5"/>`;
  for (let i = -6; i <= 6; i += 2) if (i) s += `<text x="${X(i)}" y="${Y(0) + 10}" font-size="8" font-family="Arial" text-anchor="middle" fill="#1b1f23">${neg(i)}</text><text x="${X(0) - 3}" y="${Y(i) + 3}" font-size="8" font-family="Arial" text-anchor="end" fill="#1b1f23">${neg(i)}</text>`;
  s += `<text x="${W - M - 2}" y="${Y(0) - 4}" font-size="10" font-family="Arial" font-weight="700" text-anchor="end">x</text><text x="${X(0) + 4}" y="${M + 9}" font-size="10" font-family="Arial" font-weight="700">y</text>`;
  const ink = '#1d4fb8';
  const head = (p, q, col) => { const dx = p[0] - q[0], dy = p[1] - q[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, bx = p[0] - ux * 8, by = p[1] - uy * 8; return `<polygon points="${p[0].toFixed(1)},${p[1].toFixed(1)} ${(bx - uy * 4.5).toFixed(1)},${(by + ux * 4.5).toFixed(1)} ${(bx + uy * 4.5).toFixed(1)},${(by - ux * 4.5).toFixed(1)}" fill="${col || ink}"/>`; };
  s += `<g clip-path="url(#${id})">`;
  (o.segs || []).forEach(g => { const P = g.pts.map(p => [X(p[0]), Y(p[1])]); s += `<polyline points="${P.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}" fill="none" stroke="${g.c || ink}" stroke-width="2.4" stroke-linejoin="round"/>`; if (g.s === 'a') s += head(P[0], P[1], g.c); if (g.e === 'a') s += head(P[P.length - 1], P[P.length - 2], g.c); });
  if (o.circle) s += `<circle cx="${X(o.circle.cx)}" cy="${Y(o.circle.cy)}" r="${o.circle.r * C}" fill="none" stroke="${ink}" stroke-width="2.4"/>`;
  s += '</g>';
  (o.segs || []).forEach(g => [['s', 0], ['e', g.pts.length - 1]].forEach(([k, i]) => { if (g[k] === 'c' || g[k] === 'o') s += `<circle cx="${X(g.pts[i][0])}" cy="${Y(g.pts[i][1])}" r="4" fill="${g[k] === 'o' ? '#fff' : ink}" stroke="${ink}" stroke-width="2"/>`; }));
  (o.dots || []).forEach(p => { s += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="4" fill="${ink}"/>`; });
  (o.vdash || []).forEach(x => { s += `<path d="M${X(x)} ${M}V${M + 2 * N * C}" stroke="#8a939b" stroke-width="1" stroke-dasharray="3 3"/>`; });
  (o.labs || []).forEach(l => { s += `<text x="${X(l.x)}" y="${Y(l.y) + 4}" font-size="13" font-family="Arial" font-weight="700" text-anchor="middle" fill="${l.c || ink}">${l.t}</text>`; });
  return s + '</svg>';
}
function curve(f, lim = 6.9) { const P = []; for (let x = -7; x <= 7.0001; x += .05) { const y = f(x); if (Math.abs(y) <= lim && Math.abs(x) <= lim) P.push([x, y]); } return P; }
function mapping(ins, outs, arrows) {
  const n = Math.max(ins.length, outs.length), H = 30 + n * 30, W = 200, yi = (k, len) => 26 + (k + .5) * ((H - 34) / len);
  let s = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="mapping diagram" style="flex:none"><defs><marker id="mk${++gid}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L10,5L0,10z" fill="#1d4fb8"/></marker></defs>`;
  s += `<text x="45" y="13" font-size="10" font-family="Arial" font-weight="700" text-anchor="middle">Input</text><text x="155" y="13" font-size="10" font-family="Arial" font-weight="700" text-anchor="middle">Output</text>`;
  s += `<ellipse cx="45" cy="${(H + 18) / 2}" rx="26" ry="${(H - 24) / 2}" fill="none" stroke="#1b1f23"/><ellipse cx="155" cy="${(H + 18) / 2}" rx="26" ry="${(H - 24) / 2}" fill="none" stroke="#1b1f23"/>`;
  ins.forEach((v, k) => { s += `<text x="45" y="${yi(k, ins.length) + 4}" font-size="12" font-family="Arial" text-anchor="middle">${neg(v)}</text>`; });
  outs.forEach((v, k) => { s += `<text x="155" y="${yi(k, outs.length) + 4}" font-size="12" font-family="Arial" text-anchor="middle">${neg(v)}</text>`; });
  arrows.forEach(a => { s += `<line x1="58" y1="${yi(a[0], ins.length)}" x2="140" y2="${yi(a[1], outs.length)}" stroke="#1d4fb8" stroke-width="1.6" marker-end="url(#mk${gid})"/>`; });
  return s + '</svg>';
}
const tbl = (xh, xs, yh, ys) => `<table class="tbl" style="font-size:14px;width:auto"><tr><th>${xh}</th>${xs.map(x => `<td>${neg(x)}</td>`).join('')}</tr><tr><th>${yh}</th>${ys.map(y => `<td>${neg(y)}</td>`).join('')}</tr></table>`;
const bl = w => `<span class="bl" style="min-width:${w || 110}px"></span>`;
const work = h => `<div class="work" style="height:${h}px"></div>`;
const q = (n, title, skill, inner) => `<div class="qq"><div class="qh"><span class="n">${n}</span><span>${title}</span><span class="sk">${skill}</span></div>${inner}</div>`;
const yn = '<b>YES / NO</b>';
function page(kick, h1, tier, target, body, foot, n, of) {
  return `<div class="pg">
  <div class="hd"><div><div class="kick">Grade 8 Math · Unit 3 Functions and Graphing review, Part 2 · ${kick}</div><div class="h1">${h1}</div></div><div class="who"><span>Name <i></i></span><span>Class <i></i> Date <i></i></span></div></div>
  ${tier ? `<div class="row"><span class="tier ${tier[0]}">${tier[1]}</span><span class="target">${target}</span></div>` : ''}
  ${body}
  <div class="ft"><span>${foot}</span><span>Page ${n} of ${of}</span></div></div>`;
}
function doc(title, pages, other) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&amp;family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&amp;display=swap"><style>${css}${EXTRA}</style></head><body>
<div class="bar"><span>${title}</span><button type="button" onclick="window.print()">Print or save as PDF</button><a class="go" href="${other[0]}">${other[1]}</a></div>
<div class="sheet">${pages.join('\n')}</div>
</body></html>`;
}
const learn = (h) => `<div class="learn"><span class="lab">Remember</span><p>${h}</p></div>`;
const hint = (h) => `<div class="hint"><b>Hint</b><span>${h}</span></div>`;

/* ---------- the figures used on the sheets (and the key) ---------- */
const OR = '#c8640f';
// a graph made of straight pieces, numbered along the bottom with dashed lines between the pieces (like the online review)
function story(pts, aria) {
  const n = pts.length - 1, labs = [];
  for (let i = 0; i < n; i++) labs.push({ x: (pts[i][0] + pts[i + 1][0]) / 2, y: -6.3, t: '①②③④⑤⑥'[i] });
  return grid({ segs: [{ pts }], dots: pts, vdash: pts.map(p => p[0]), labs, aria, c: 10 });
}
const FIG = {
  emStory: story([[-6, -4], [-3, 0], [0, 0], [3, -1], [6, 3]], 'a graph made of 4 straight pieces'),
  dvLine: grid({ c: 10, segs: [{ pts: curve(x => 2 / 3 * x - 2), s: 'a', e: 'a' }], dots: [[0, -2], [3, 0]], aria: 'a line through (0, −2) and (3, 0)' }),
  dvStory: story([[-6, 1], [-3, 2], [0, 6], [3, 6], [6, 2]], 'a graph made of 4 straight pieces'),
  dvShift: grid({ c: 10, segs: [{ pts: curve(x => -x + 2), s: 'a', e: 'a' }, { pts: curve(x => -x - 3), s: 'a', e: 'a', c: OR }], dots: [[0, 2], [0, -3]], labs: [{ x: -4.6, y: 5.6, t: 'f' }, { x: -5.6, y: 1.6, t: 'g', c: OR }], aria: 'the lines f(x) = −x + 2 and g, parallel to it' })
};
// small blank axes for a sketch: time across, distance from home up
const sketch = `<svg width="230" height="150" viewBox="0 0 230 150" role="img" aria-label="blank axes" style="flex:none"><rect x="30" y="8" width="190" height="112" fill="#fff" stroke="#d5dade"/><path d="M30 8V120H220" fill="none" stroke="#1b1f23" stroke-width="1.6"/><text x="125" y="140" font-size="11" font-family="Arial" text-anchor="middle">time</text><text x="14" y="66" font-size="11" font-family="Arial" text-anchor="middle" transform="rotate(-90 14 66)">distance from home</text></svg>`;
const circ = '<b>UP / DOWN / FLAT</b>  ·  <b>FAST / SLOW</b>';

/* ---------- Emerging ---------- */
const em1 = [
  learn('<b>Linear</b> means the same change for each equal step: find the changes from each y to the next. Rate <b>m</b> = change in y ÷ change in x. Start <b>b</b> = y when x = 0. Then write y = mx + b.'),
  q(1, 'Linear or not? Find the changes first.', 'Linear or not', `<div class="g2"><div>${tbl('x', [0, 1, 2, 3], 'y', [4, 7, 10, 13])}<p>Changes: ${bl(30)} , ${bl(30)} , ${bl(30)}</p><p>Linear? ${yn}   If yes, y = ${bl(30)}x + ${bl(30)}</p></div><div>${tbl('x', [0, 1, 2, 3], 'y', [1, 2, 4, 8])}<p>Changes: ${bl(30)} , ${bl(30)} , ${bl(30)}</p><p>Linear? ${yn}</p></div></div>`),
  q(2, 'A taxi ride of 2 km costs 11 riyals. A ride of 5 km costs 20 riyals.', 'Build a model', `<p>Rate: m = (20 − 11) ÷ (5 − 2) = ${bl(30)} ÷ ${bl(30)} = ${bl(30)} riyals per km</p><p>Start: b = 11 − ${bl(30)} × 2 = ${bl(30)}     Model: C = ${bl(30)}d + ${bl(30)}</p><p>What does b mean? ${bl(300)}</p>`),
  q(3, 'Compare f(x) = 2x + 6 and the function g in the table.', 'Compare', `<div class="side">${tbl('x', [0, 1, 2, 3], 'g(x)', [0, 4, 8, 12])}<div><p>Fill in f:  f(0) = ${bl(26)}  f(1) = ${bl(26)}  f(2) = ${bl(26)}  f(3) = ${bl(26)}</p><p>Rates: f ${bl(26)}  g ${bl(26)}     Starts: f ${bl(26)}  g ${bl(26)}</p><p>Which grows faster? <b>f / g</b>    They are equal when x = ${bl(30)}</p></div></div>`),
  learn('Read a graph <b>left to right</b>: up, down or flat, and steep (fast) or gentle (slow). <b>f(x) + k</b> moves the graph up k (down if k is negative).'),
  q(4, 'Tell the story of the graph, piece by piece.', 'Story of a graph', `<div class="side">${FIG.emStory}<div><p>① ${circ}</p><p>② ${circ}</p><p>③ ${circ}</p><p>④ ${circ}</p></div></div>`),
  q(5, 'f(x) = 2x + 1 and g(x) = f(x) + 4.', 'Shift up or down', `<p>The graph of g moves <b>UP / DOWN</b> ${bl(30)}.     g(x) = 2x + 1 + 4 = ${bl(80)}</p><p>The point (1, 3) is on f. On g it moves to ( ${bl(30)} , ${bl(30)} ).</p>`)
];
const em2 = [
  learn('<b>a · f(x)</b> multiplies every output by a: a > 1 steeper, 0 < a < 1 flatter, a < 0 flipped over the x-axis. <b>f(x − h)</b> moves the graph right h; f(x + h) moves it left h.'),
  q(6, 'f(x) = 2x + 4. Multiply every term by a.', 'Stretch · flip', `<div class="g3"><div><p>g(x) = 3 · f(x)</p><p>= ${bl(90)}</p><p><b>STEEPER / FLATTER / FLIPPED</b></p></div><div><p>h(x) = ½ · f(x)</p><p>= ${bl(90)}</p><p><b>STEEPER / FLATTER / FLIPPED</b></p></div><div><p>k(x) = −f(x)</p><p>= ${bl(90)}</p><p><b>STEEPER / FLATTER / FLIPPED</b></p></div></div>`),
  q(7, 'f(x) = 2x + 1 and g(x) = f(x − 3).', 'Shift left or right', `<p>The graph of g moves <b>LEFT / RIGHT</b> ${bl(30)}.</p><p>g(5) = f(5 − 3) = f( ${bl(30)} ) = ${bl(40)}</p><p>Put (x − 3) in place of x:  g(x) = 2( ${bl(60)} ) + 1 = ${bl(40)} x ${bl(50)}</p>`),
  learn('An <b>inverse</b> undoes a function: opposite operations, last step first. It swaps inputs and outputs. <b>Error = actual − predicted.</b>'),
  q(8, 'f(x) = 3x + 2: multiply by 3, then add 2.', 'Inverse', `<div class="side"><div><p>Undo it:  first ${bl(110)} , then ${bl(110)}</p><p>The inverse takes 17 back to ${bl(30)}.   Check: f( ${bl(26)} ) = 17 ✓</p></div><div>${tbl('x', [1, 2, 4], 'f(x)', [5, 8, 14])}<p>Inverse pairs: ( ${bl(24)} , 1 ) ( ${bl(24)} , 2 ) ( ${bl(24)} , 4 )</p></div></div>`),
  q(9, 'Kai found the slope through (1, 2) and (4, 11). Find his mistake.', 'Error detective', `<p>Step 1: change in y = 11 − 2 = 9<br>Step 2: change in x = 1 − 4 = −3<br>Step 3: slope = 9 ÷ (−3) = −3</p><p>The first wrong step is Step ${bl(30)} because ${bl(300)}</p><p>Correct slope = ${bl(30)} ÷ ${bl(30)} = ${bl(30)}</p>`),
  q(10, 'A battery model: B = 100 − 5t (% after t hours).', 'Is the model good enough?', `<p>Predicted at t = 4: B = 100 − 5( ${bl(26)} ) = ${bl(40)}     The actual value was 83.</p><p>Error = actual − predicted = ${bl(30)} − ${bl(30)} = ${bl(30)}   The model was <b>TOO HIGH / TOO LOW</b></p><p>When does the model reach 0%? t = ${bl(30)}     Sensible domain: [ ${bl(26)} , ${bl(26)} ]</p>`)
];

/* ---------- Developed ---------- */
const dv1 = [
  q(1, 'Linear or not? Show the changes. If linear, write y = mx + b.', 'Linear or not', `<div class="g3"><div><p>a)</p>${tbl('x', [1, 3, 5, 7], 'y', [2, 8, 14, 20])}${work(36)}</div><div><p>b)</p>${tbl('x', [0, 1, 2, 3, 4], 'y', [0, 1, 4, 9, 16])}${work(36)}</div><div><p>c) Circle the linear ones:</p><p>y = 4 − x/2  &nbsp;&nbsp;&nbsp;&nbsp;  y = 2x² + 1</p><p>y = 3(x − 1)  &nbsp;&nbsp;&nbsp;&nbsp;  y = 5/x</p></div></div>`),
  q(2, 'A candle is 26 cm tall after 2 hours and 14 cm tall after 6 hours.', 'Build a model', `<div class="g2"><div><p>a) Write a model H = mt + b.</p>${work(44)}</div><div><p>b) What do m and b mean here?</p>${work(44)}<p>c) Predict the height after 8 hours: ${bl(60)}</p></div></div>`),
  `<div class="g2">` + q(3, 'Write the line as y = mx + b.', 'From a graph', `${FIG.dvLine}<p>b = ${bl(40)}   m = rise ÷ run = ${bl(40)}</p><p>y = ${bl(110)}</p>`) + q(4, 'Compare f(x) = 3x + 2 and g.', 'Compare', `${tbl('x', [2, 4, 6, 8], 'g(x)', [12, 14, 16, 18])}<p>a) Rate and start:  f ${bl(60)}  g ${bl(60)}</p><p>b) Greater rate? ${bl(30)}  Greater start? ${bl(30)}</p><p>c) For which x are they equal? Show it.</p>${work(56)}`) + `</div>`,
  q(5, 'Tell the story of the graph.', 'Story of a graph', `<div class="side">${FIG.dvStory}<div style="flex:1"><p>a) Describe each piece, left to right (up, down or flat; fast or slow):</p>${work(56)}<p>b) On which piece is the value constant? ${bl(40)}</p></div></div>`)
];
const dv2 = [
  `<div class="g2">` + q(6, 'f(x) = −x + 2 and g(x) = f(x) + k.', 'f(x) + k', `${FIG.dvShift}<p>k = ${bl(40)}    g(x) = ${bl(90)}</p>`) + q(7, 'Stretch, compress or flip.', 'a · f(x)', `<p>a) f(x) = 4x − 8 and g(x) = ½ · f(x). Write g as mx + b. Steeper, flatter or flipped?</p>${work(40)}<p>b) Game cards cost f(x) = 12x + 8 riyals. In a sale everything is 25% off. Find a, then write g(x) = a · f(x) as mx + b.</p>${work(40)}`) + `</div>`,
  `<div class="g2">` + q(8, 'f(x) = 3x + 1 and g(x) = f(x + 2).', 'f(x − h)', `<p>a) Which way does the graph move, and how far? ${bl(80)}</p><p>b) Write g(x) as mx + b.</p>${work(34)}<p>c) (0, 1) is on f. Where is it on g? ${bl(70)}</p>`) + q(9, 'f(x) = 4x − 3.', 'Inverse', `<p>a) The undo machine, in order: ${bl(130)}</p><p>b) The inverse takes 25 to ${bl(40)}   c) Inverse rule: y = ${bl(70)}</p><p>d) Is g(x) = x/4 + 3 the inverse of f? Round trip from x = 2:</p>${work(34)}`) + `</div>`,
  `<div class="g2">` + q(10, 'The table shows f.', 'Inverse', `${tbl('x', [-1, 0, 2, 5], 'f(x)', [3, 1, -3, -9])}<p>a) The inverse takes −3 to ${bl(40)}</p><p>b) Domain of the inverse: { ${bl(100)} }</p><p>c) Range of the inverse: { ${bl(100)} }</p>`) + q(11, 'Leo wrote g(x) = f(x − 4) for f(x) = 2x − 1.', 'Error detective', `<p>Step 1: g(x) = 2(x − 4) − 1<br>Step 2: g(x) = 2x − 4 − 1<br>Step 3: g(x) = 2x − 5</p><p>First wrong step and why:</p>${work(30)}<p>Correct g(x) = ${bl(90)}</p>`) + `</div>`,
  q(12, 'Marcus\'s model for the temperature in month t is T = 3t + 20.', 'Is the model good enough?', `<div class="side">${tbl('t', [1, 2, 3, 4, 5], 'actual T', [24, 25, 30, 31, 37])}<div><p>a) Errors (actual − predicted): ${bl(150)}</p><p>b) He needs every error within 2 °C. Good enough? ${yn}</p><p>c) What does the model predict for t = 12? Is that sensible? ${bl(200)}</p></div></div>`)
];

/* ---------- Deep ---------- */
const dp1 = [
  q(1, 'Ana says the table is not linear because the changes are 3, 6, 3 and 9. Is she right?', 'Linear or not', `${tbl('x', [0, 1, 3, 4, 7], 'y', [5, 8, 14, 17, 26])}<p>Explain, and write the rule if it is linear.</p>${work(70)}`),
  q(2, 'A phone plan costs 54 riyals for 3 GB and 86 riyals for 7 GB.', 'Build a model', `<div class="g2"><div><p>a) Write a model C = mg + b and say what m and b mean.</p>${work(70)}</div><div><p>b) Malak has 150 riyals a month. How many GB can she use?</p>${work(70)}</div></div>`),
  q(3, 'Tank A: W = 400 − 15t litres after t minutes. Tank B is in the table.', 'Compare', `<div class="side">${tbl('t', [0, 10, 20], 'W (L)', [250, 200, 150])}<div style="flex:1"><p>a) Which tank drains faster? How do you know?</p>${work(34)}<p>b) When do they hold the same amount, and how much is it?</p>${work(46)}<p>c) Which tank empties first? Show it.</p>${work(34)}</div></div>`),
  q(4, 'Marcus cycles from home to the beach quickly, stays there for a while, then walks home slowly.', 'Story of a graph', `<div class="side">${sketch}<div style="flex:1"><p>a) Sketch the graph of his distance from home.</p><p>b) How would the graph change if he walked home faster? Explain.</p>${work(56)}</div></div>`)
];
const dp2 = [
  q(5, 'f(x) = 2x + 3 and g(x) = f(x − 2) + 5.', 'Combine shifts', `<div class="g2"><div><p>a) Write g(x) as mx + b.</p>${work(56)}</div><div><p>b) Show that g(x) = f(x) + 1. Explain why moving right 2 and up 5 is the same as moving up 1 for this line.</p>${work(56)}</div></div>`),
  q(6, 'f(x) = 6x − 9 and g(x) = a · f(x) = −4x + 6.', 'Find a', `<p>a) Find a. b) Describe what a does to the graph. c) (2, 3) is on f. Where is it on g?</p>${work(56)}`),
  q(7, 'A sunflower is h(t) = 3t + 12 cm tall after t days. On day 8 the clock restarts: day 8 becomes the new day 0.', 'Restart the clock', `<p>a) Write the new rule H(t) as mt + b.   b) After how many new days is it 60 cm tall? Check with h.</p>${work(56)}`),
  `<div class="g2">` + q(8, 'f(x) = x/2 − 4, with domain {0, 2, 4, 6}.', 'Inverse', `<p>a) Range of f: ${bl(110)}</p><p>b) Write the inverse as a rule.</p>${work(40)}<p>c) Check with a round trip from 6.  d) Domain of the inverse?</p>${work(40)}`) + q(9, 'Ada solved f(x) = 19 for f(x) = 3 − 4x.', 'Error detective', `<p>Step 1: 3 − 4x = 19</p><p>Step 2: −4x = 22</p><p>Step 3: x = −5.5</p><p>Which step is wrong? Is Step 3 wrong too? Fix it and check.</p>${work(62)}`) + `</div>`,
  q(10, 'Battery model: B = 100 − 8t (% after t hours).', 'Is the model good enough?', `<div class="side">${tbl('t', [2, 4, 6, 8, 10], 'actual B', [85, 66, 53, 38, 18])}<div style="flex:1"><p>a) Find every error. Is the model good enough if every error must be within 3%?</p>${work(40)}<p>b) Marcus says the battery will be at −20% after 15 hours. What is wrong? Give a sensible domain.</p>${work(40)}</div></div>`)
];

/* ---------- Answer key ---------- */
const k = (h, body) => `<div class="kq"><div class="kh">${h}</div>${body}</div>`;
const A = s => `<span class="ans">${s}</span>`;
const key1 = [`<div class="row"><span class="tier em">Emerging</span><span class="target">Answers with the moves. If yours is different, find the first move that is different.</span></div>`, `<div class="kgrid">`,
  k('1 · Linear or not', `a) Changes +3, +3, +3: ${A('YES, y = 3x + 4')}. b) Changes +1, +2, +4: ${A('NO')}: it doubles, so it grows by multiplying.`),
  k('2 · Taxi', `m = 9 ÷ 3 = ${A('3')}; b = 11 − 3 × 2 = ${A('5')}: ${A('C = 3d + 5')}. b is ${A('the starting fee')}, before any km.`),
  k('3 · Compare', `f: 6, 8, 10, 12. Rates f 2, g 4; starts f 6, g 0. ${A('g grows faster')}; equal at ${A('x = 3')} (both 12).`),
  k('4 · Story', `① ${A('up, fast')} ② ${A('flat')} ③ ${A('down, slow')} ④ ${A('up, fast')}`),
  k('5 · f(x) + 4', `${A('Up 4')}. g(x) = ${A('2x + 5')}. (1, 3) → ${A('(1, 7)')}.`),
  k('6 · a · f(x)', `3 · f(x) = ${A('6x + 12, steeper')}. ½ · f(x) = ${A('x + 2, flatter')}. −f(x) = ${A('−2x − 4, flipped')}.`),
  k('7 · f(x − 3)', `${A('Right 3')}. g(5) = f(2) = ${A('5')}. g(x) = 2(x − 3) + 1 = ${A('2x − 5')}.`),
  k('8 · Inverse', `${A('Subtract 2, then divide by 3')}. 17 − 2 = 15, 15 ÷ 3 = ${A('5')}; f(5) = 17 ✓. Pairs ${A('(5, 1), (8, 2), (14, 4)')}.`),
  k('9 · Error detective', `${A('Step 2')}: the x-values are subtracted in the other order from the y-values. Correct: 9 ÷ 3 = ${A('3')}.`),
  k('10 · Battery', `Predicted ${A('80')}. Error 83 − 80 = ${A('3')}: ${A('too low')}. 100 − 5t = 0 → ${A('t = 20')}; domain ${A('[0, 20]')}.`), `</div>`,
  `<div class="row" style="margin-top:6px"><span class="tier dv">Developed</span><span class="target">Test-level answers. The working matters as much as the answer.</span></div>`, `<div class="kgrid">`,
  k('1 · Linear or not', `a) Changes +6 for each step of 2: m = 3, b = 2 − 3 = −1: ${A('y = 3x − 1')}. b) Changes 1, 3, 5, 7: ${A('not linear')}. c) ${A('y = 4 − x/2 and y = 3(x − 1)')}.`),
  k('2 · Candle', `a) m = (14 − 26) ÷ (6 − 2) = −3; b = 26 + 6 = 32: ${A('H = −3t + 32')}. b) ${A('It burns 3 cm each hour; it was 32 cm before it was lit')}. c) ${A('8 cm')}.`),
  k('3 · From a graph', `b = −2; m = 2 ÷ 3: ${A('y = (2/3)x − 2')}.`),
  k('4 · Compare', `a) f: rate 3, start 2. g: rate 2 ÷ 2 = 1, start 12 − 2 = 10. b) ${A('f')}; ${A('g')}. c) 3x + 2 = x + 10 → ${A('x = 4')} (both 14).`),
  k('5 · Story', `a) ${A('Up slowly, then up fast, then flat, then down fast')}. b) ${A('Piece ③')} (from x = 0 to x = 3).`), `</div>`];
const key2 = [`<div class="kgrid">`,
  k('6 · f(x) + k (Developed)', `At x = 0, f is at 2 and g at −3: ${A('k = −5')}. g(x) = ${A('−x − 3')}. ${A('YES')}, same slope.`),
  k('7 · a · f(x)', `a) g(x) = ${A('2x − 4, flatter')}. b) You pay 75%: ${A('a = 0.75')}; g(x) = ${A('9x + 6')}.`),
  k('8 · f(x + 2)', `a) ${A('Left 2')}. b) 3(x + 2) + 1 = ${A('3x + 7')}. c) ${A('(−2, 1)')}: g(−2) = −6 + 7 = 1 ✓.`),
  k('9 · Inverse', `a) ${A('Add 3, then divide by 4')}. b) ${A('7')} (4 × 7 − 3 = 25). c) ${A('y = (x + 3)/4')}. d) f(2) = 5, g(5) = 1.25 + 3 = 4.25 ≠ 2: ${A('NO')}.`),
  k('10 · Inverse from a table', `a) ${A('2')}. b) ${A('{−9, −3, 1, 3}')} (the range of f). c) ${A('{−1, 0, 2, 5}')} (the domain of f).`),
  k('11 · Error detective', `${A('Step 2')}: the 2 multiplies both terms, 2 × (−4) = −8. Correct: 2x − 8 − 1 = ${A('2x − 9')}.`),
  k('12 · Temperature', `a) Predicted 23, 26, 29, 32, 35: errors ${A('1, −1, 1, −1, 2')}. b) ${A('YES')}: all within 2. c) T = 56 °C: ${A('not sensible')}; the model only fits the season it was built on.`), `</div>`,
  `<div class="row" style="margin-top:6px"><span class="tier dp">Deep</span><span class="target">Answers and the key reasoning. Other clear explanations are fine.</span></div>`, `<div class="kgrid">`,
  k('1 · Unequal steps', `${A('No, she is wrong')}: the x steps are 1, 2, 1, 3. Change ÷ step: 3 ÷ 1, 6 ÷ 2, 3 ÷ 1, 9 ÷ 3 are all 3. ${A('Linear: y = 3x + 5')}.`),
  k('2 · Phone plan', `a) m = 32 ÷ 4 = 8, b = 54 − 24 = 30: ${A('C = 8g + 30')}: 8 riyals per GB plus a 30-riyal base price. b) 8g + 30 = 150 → ${A('15 GB')}.`),
  k('3 · Tanks', `a) ${A('A')}: it loses 15 L a minute, B loses 5. b) 400 − 15t = 250 − 5t → ${A('t = 15, 175 L')}. c) A: 400 ÷ 15 ≈ 26.7 min, B: 250 ÷ 5 = 50 min: ${A('A empties first')}.`),
  k('4 · Sketch', `a) ${A('Steep line up, then flat, then a gentler line down to 0')}. b) ${A('The last piece is steeper')}, so he gets home sooner.`), `</div>`];
const key3 = [`<div class="kgrid">`,
  k('5 · Combine shifts (Deep)', `a) 2(x − 2) + 3 + 5 = ${A('2x + 4')}. b) f(x) + 1 = 2x + 4 ✓. With slope 2, ${A('right 2 is the same as down 4')}; down 4, then up 5, is up 1.`),
  k('6 · Find a', `a) −4 ÷ 6 = ${A('a = −2/3')} (check: −2/3 × (−9) = 6 ✓). b) ${A('Flipped over the x-axis and flatter')}. c) ${A('(2, −2)')}.`),
  k('7 · Restart the clock', `a) H(t) = h(t + 8) = 3(t + 8) + 12 = ${A('3t + 36')}. b) 3t + 36 = 60 → ${A('t = 8')}; check h(16) = 48 + 12 = 60 ✓.`),
  k('8 · Inverse', `a) ${A('{−4, −3, −2, −1}')}. b) Add 4, then multiply by 2: ${A('y = 2x + 8')}. c) f(6) = −1, 2(−1) + 8 = 6 ✓. d) ${A('{−4, −3, −2, −1}')}.`),
  k('9 · Error detective', `${A('Step 2')}: subtract 3 from both sides, −4x = 16. ${A('Step 3 is not a new mistake')}: 22 ÷ (−4) = −5.5 is right, it started from the wrong number. Correct ${A('x = −4')}: 3 + 16 = 19 ✓.`),
  k('10 · Battery', `a) Predicted 84, 68, 52, 36, 20: errors 1, −2, 1, 2, −2: ${A('YES')}, all within 3. b) ${A('A battery cannot be below 0%')}. B = 0 at t = 12.5, so the domain is ${A('[0, 12.5]')}.`), `</div>`,
  learn('<b>Self-check rules.</b> Linear means equal changes for <b>equal</b> steps in x: divide each change by its step. Error = actual − predicted. f(x) + k: up or down. a · f(x): steeper, flatter or flipped. f(x − h): right h. An inverse undoes the last step first, and swaps the domain and range.')
];

const files = {
  'u3b-review-emerging.html': doc('Unit 3 review, Part 2 · Emerging', [page('Emerging', 'Unit 3 Review, Part 2: Emerging', ['em', 'Emerging'], 'Follow the moves. Fill every blank.', em1.join(''), 'Unit 3 review, Part 2 · Emerging', 1, 2), page('Emerging', 'Unit 3 Review, Part 2: Emerging', null, '', em2.join(''), 'Unit 3 review, Part 2 · Emerging', 2, 2)], ['u3b-review-key.html', 'Answer key']),
  'u3b-review-developed.html': doc('Unit 3 review, Part 2 · Developed', [page('Developed', 'Unit 3 Review, Part 2: Developed', ['dv', 'Developed'], 'Test-level. Show every move.', dv1.join(''), 'Unit 3 review, Part 2 · Developed', 1, 2), page('Developed', 'Unit 3 Review, Part 2: Developed', null, '', dv2.join(''), 'Unit 3 review, Part 2 · Developed', 2, 2)], ['u3b-review-key.html', 'Answer key']),
  'u3b-review-deep.html': doc('Unit 3 review, Part 2 · Deep', [page('Deep', 'Unit 3 Review, Part 2: Deep', ['dp', 'Deep'], 'Unfamiliar problems. Explain your thinking.', dp1.join(''), 'Unit 3 review, Part 2 · Deep', 1, 2), page('Deep', 'Unit 3 Review, Part 2: Deep', null, '', dp2.join(''), 'Unit 3 review, Part 2 · Deep', 2, 2)], ['u3b-review-key.html', 'Answer key']),
  'u3b-review-key.html': doc('Unit 3 review, Part 2 · Answer key', [page('Answer key', 'Answer Key: Emerging and Developed', null, '', key1.join(''), 'Unit 3 review, Part 2 · Answer key', 1, 3), page('Answer key', 'Answer Key: Developed and Deep', null, '', key2.join(''), 'Unit 3 review, Part 2 · Answer key', 2, 3), page('Answer key', 'Answer Key: Deep', null, '', key3.join(''), 'Unit 3 review, Part 2 · Answer key', 3, 3)], ['u3b-review-developed.html', 'Developed sheet'])
};
Object.keys(files).forEach(f => fs.writeFileSync(path.join(DIR, f), files[f]));
console.log('wrote', Object.keys(files).join(', '));

if (process.argv.includes('--no-pdf')) return;
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  const names = { 'u3b-review-emerging.html': 'unit3-part2-review-emerging.pdf', 'u3b-review-developed.html': 'unit3-part2-review-developed.pdf', 'u3b-review-deep.html': 'unit3-part2-review-deep.pdf', 'u3b-review-key.html': 'unit3-part2-review-answer-key.pdf' };
  for (const f of Object.keys(names)) {
    await p.goto('file://' + path.join(DIR, f)); await p.waitForTimeout(800);
    const over = await p.evaluate(() => [...document.querySelectorAll('.pg')].map((pg, i) => { const ft = pg.querySelector('.ft'); return ft.getBoundingClientRect().bottom > pg.getBoundingClientRect().top + pg.clientHeight + 1 ? i + 1 : 0; }).filter(Boolean));
    if (over.length) console.log('  ⚠ ' + f + ': page ' + over.join(', ') + ' overflows');
    await p.pdf({ path: path.join(DIR, 'pdf', names[f]), format: 'Letter', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
  }
  await b.close(); console.log('PDFs done');
})();
