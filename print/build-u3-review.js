/* Builds the Unit 3 Review paper practice (print/u3-review-*.html) in the same print style as the Unit 2 handouts,
   then the PDFs in print/pdf/ (unit3-review-*.pdf). Run: node print/build-u3-review.js
   Question numbers here are the ones the online review's Mastery Quest points to (PAPER in review-u3.js). */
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
.sheet{display:flex;flex-direction:column;align-items:center;gap:20px;padding:20px 0}
@media print{.bar{display:none}.sheet{padding:0;gap:0}.pg{page-break-after:always}.pg:last-child{page-break-after:auto}}
@page{size:letter;margin:0}
`;
const neg = n => (n < 0 ? '−' + (-n) : String(n));
const T = s => String(s).replace(/-(\d)/g, '−$1');

/* ---------- a small coordinate grid from −7 to 7 ---------- */
let gid = 0;
function grid(o) {
  const N = 7, C = 12, M = 14, W = 2 * N * C + 2 * M, X = x => M + (x + N) * C, Y = y => M + (N - y) * C, id = 'u3g' + (++gid);
  let s = `<svg width="${W}" height="${W}" viewBox="0 0 ${W} ${W}" role="img" aria-label="${o.aria || 'graph'}" style="flex:none">`;
  s += `<defs><clipPath id="${id}"><rect x="${M}" y="${M}" width="${2 * N * C}" height="${2 * N * C}"/></clipPath></defs>`;
  s += `<rect x="${M}" y="${M}" width="${2 * N * C}" height="${2 * N * C}" fill="#fff" stroke="#59626b"/>`;
  for (let i = -N + 1; i < N; i++) s += `<path d="M${X(i)} ${M}V${M + 2 * N * C}M${M} ${Y(i)}H${M + 2 * N * C}" stroke="#d5dade" stroke-width="1"/>`;
  s += `<path d="M${M} ${Y(0)}H${M + 2 * N * C}M${X(0)} ${M + 2 * N * C}V${M}" stroke="#1b1f23" stroke-width="1.5"/>`;
  for (let i = -6; i <= 6; i += 2) if (i) s += `<text x="${X(i)}" y="${Y(0) + 10}" font-size="8" font-family="Arial" text-anchor="middle" fill="#1b1f23">${neg(i)}</text><text x="${X(0) - 3}" y="${Y(i) + 3}" font-size="8" font-family="Arial" text-anchor="end" fill="#1b1f23">${neg(i)}</text>`;
  s += `<text x="${W - M - 2}" y="${Y(0) - 4}" font-size="10" font-family="Arial" font-weight="700" text-anchor="end">x</text><text x="${X(0) + 4}" y="${M + 9}" font-size="10" font-family="Arial" font-weight="700">y</text>`;
  const ink = '#1d4fb8';
  const head = (p, q) => { const dx = p[0] - q[0], dy = p[1] - q[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, bx = p[0] - ux * 8, by = p[1] - uy * 8; return `<polygon points="${p[0].toFixed(1)},${p[1].toFixed(1)} ${(bx - uy * 4.5).toFixed(1)},${(by + ux * 4.5).toFixed(1)} ${(bx + uy * 4.5).toFixed(1)},${(by - ux * 4.5).toFixed(1)}" fill="${ink}"/>`; };
  s += `<g clip-path="url(#${id})">`;
  (o.segs || []).forEach(g => { const P = g.pts.map(p => [X(p[0]), Y(p[1])]); s += `<polyline points="${P.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>`; if (g.s === 'a') s += head(P[0], P[1]); if (g.e === 'a') s += head(P[P.length - 1], P[P.length - 2]); });
  if (o.circle) s += `<circle cx="${X(o.circle.cx)}" cy="${Y(o.circle.cy)}" r="${o.circle.r * C}" fill="none" stroke="${ink}" stroke-width="2.4"/>`;
  s += '</g>';
  (o.segs || []).forEach(g => [['s', 0], ['e', g.pts.length - 1]].forEach(([k, i]) => { if (g[k] === 'c' || g[k] === 'o') s += `<circle cx="${X(g.pts[i][0])}" cy="${Y(g.pts[i][1])}" r="4" fill="${g[k] === 'o' ? '#fff' : ink}" stroke="${ink}" stroke-width="2"/>`; }));
  (o.dots || []).forEach(p => { s += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="4" fill="${ink}"/>`; });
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
  <div class="hd"><div><div class="kick">Grade 8 Math · Unit 3 Part 1 review · ${kick}</div><div class="h1">${h1}</div></div><div class="who"><span>Name <i></i></span><span>Class <i></i> Date <i></i></span></div></div>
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
const FIG = {
  emCircle: grid({ circle: { cx: 0, cy: 0, r: 3 }, aria: 'circle centred at the origin, radius 3' }),
  emLine: grid({ segs: [{ pts: curve(x => x + 1), s: 'a', e: 'a' }], aria: 'the line y = x + 1' }),
  emSeg: grid({ segs: [{ pts: [[-3, -2], [4, 5]], s: 'c', e: 'c' }], aria: 'segment from (−3, −2) to (4, 5), both dots closed' }),
  dvSide: grid({ segs: [{ pts: (() => { const P = []; for (let y = -6.9; y <= 6.9; y += .05) { const x = y * y / 2 - 2; if (x <= 6.9) P.push([x, y]); } return P; })(), s: 'a', e: 'a' }], aria: 'a parabola opening right, vertex (−2, 0)' }),
  dvLine: grid({ segs: [{ pts: curve(x => -x + 3), s: 'a', e: 'a' }], aria: 'the line y = −x + 3' }),
  dvSeg: grid({ segs: [{ pts: [[-4, -3], [2, 4]], s: 'c', e: 'o' }], aria: 'segment from (−4, −3) closed to (2, 4) open' }),
  dvRay: grid({ segs: [{ pts: [[-1, 2], [6.9, -5.9]], s: 'c', e: 'a' }], aria: 'ray from (−1, 2) closed, going right and down' }),
  dpBlank: grid({ aria: 'empty grid' }),
  dpPara: grid({ segs: [{ pts: curve(x => (x - 1) * (x - 1) - 3), s: 'a', e: 'a' }], aria: 'parabola with vertex (1, −3) opening up' }),
  dpTwo: grid({ segs: [{ pts: [[-6, -4], [-3, -1]], s: 'c', e: 'c' }, { pts: [[0, 1], [4, 3]], s: 'o', e: 'c' }], aria: 'two pieces' })
};

/* ---------- Emerging ---------- */
const em1 = [
  learn('A <b>function</b> gives exactly <b>one output for every input</b>. A repeated input with a different output means NOT a function. A repeated output is fine.'),
  q(1, 'Is it a function?', 'Ordered pairs', `<p>{(1, 3), (2, 5), (1, 7), (4, 9)}   ${yn}</p><p>Circle the inputs (first numbers). Which input repeats? ${bl(50)}  The two pairs: ${bl(80)} and ${bl(80)}</p>`),
  q(2, 'Is this mapping a function?', 'Mapping', `<div class="side">${mapping([1, 2, 3], [4, 6], [[0, 0], [1, 1], [2, 0]])}<div><p>${yn}</p>${hint('Count the arrows <b>leaving</b> each input. Two arrows landing on one output is allowed.')}<p>Reason: ${bl(220)}</p></div></div>`),
  q(3, 'Is this graph a function? Use the vertical line test.', 'Graph', `<div class="side">${FIG.emCircle}<div><p>${yn}</p>${hint('Draw a vertical line through x = 0. How many times does it hit the circle?')}<p>Two points with the same x-value: ${bl(70)} and ${bl(70)}</p></div></div>`),
  learn('<b>f(4)</b> means "the output when the input is 4". Replace x with 4 in brackets: f(x) = 2x + 3 → f(4) = 2(4) + 3.'),
  q(4, 'f(x) = 2x + 3. Find f(4).', 'Evaluate', `<p>f(4) = 2( ${bl(30)} ) + 3 = ${bl(40)} + 3 = ${bl(50)}</p>`),
  q(5, 'f(x) = 2x + 3. Find f(−2).', 'Evaluate', `<p>f(−2) = 2( ${bl(30)} ) + 3 = ${bl(40)} + 3 = ${bl(50)}</p>${hint('A positive times a negative is negative.')}`)
];
const em2 = [
  q(6, 'Read the outputs', 'Table · graph', `<div class="side"><div><p>a) Use the table to find g(2).</p>${tbl('x', [0, 1, 2, 3], 'g(x)', [4, 7, 10, 13])}<p>g(2) = ${bl(50)}</p><p>b) The graph shows y = h(x). Find h(3).</p>${hint('Go to x = 3 on the x-axis, then up to the line.')}<p>h(3) = ${bl(50)}</p></div>${FIG.emLine}</div>`),
  q(7, 'f(x) = 4x − 1. Find x when f(x) = 11.', 'Find the input', `<p>Here 11 is the <b>output</b>. Set the rule equal to 11:  4x − 1 = 11</p><p>Add 1:  4x = ${bl(40)}     Divide by 4:  x = ${bl(40)}     Check: f( ${bl(30)} ) = 11 ✓</p>`),
  learn('<b>Domain</b> = all inputs (x). <b>Range</b> = all outputs (y). Interval notation: <b>[ ]</b> includes the end (≤, ≥, closed dot), <b>( )</b> leaves it out (&lt;, &gt;, open dot). ∞ always gets ( ).'),
  q(8, 'List the domain and range of {(−2, 1), (0, 3), (2, 1), (5, 6)}. Use { }.', 'Domain · range', `<p>Domain: { ${bl(150)} }     Range: { ${bl(120)} }</p>${hint('Write a repeated value only once.')}`),
  q(9, 'Write each inequality in interval notation.', 'Interval notation', `<div class="g3"><p>a) 1 ≤ x &lt; 6<br>${bl(100)}</p><p>b) x ≥ −2<br>${bl(100)}</p><p>c) x &lt; 4<br>${bl(100)}</p></div>`),
  q(10, 'Write the domain and range of the graph.', 'Graph', `<div class="side">${FIG.emSeg}<div><p>Leftmost x: ${bl(40)}  Rightmost x: ${bl(40)}</p><p>Domain: ${bl(120)}</p><p>Lowest y: ${bl(40)}  Highest y: ${bl(40)}</p><p>Range: ${bl(120)}</p>${hint('Both dots are closed, so both brackets are square.')}</div></div>`)
];

/* ---------- Developed ---------- */
const dv1 = [
  q(1, 'Is each relation a function?', 'Ordered pairs · table', `<div class="g2"><div><p>a) {(−2, 4), (0, 1), (3, 4), (5, −1)}</p><p>${yn}</p></div><div><p>b) ${yn}</p>${tbl('x', [3, 4, 3, 6], 'y', [1, 2, 5, 7])}<p>If NO, the two pairs: ${bl(130)}</p></div></div>`),
  q(2, 'Is this mapping a function?', 'Mapping', `<div class="side">${mapping([-1, 0, 2], [3, 5, 8], [[0, 0], [1, 1], [1, 2], [2, 2]])}<div><p>${yn}</p><p>Reason: ${bl(230)}</p></div></div>`),
  `<div class="g2">` + q(3, 'Is this graph a function?', 'Graph', `<div class="side">${FIG.dvSide}<div><p>${yn}</p><p>If NO, two points with the same x-value:</p><p>${bl(70)}</p><p>${bl(70)}</p></div></div>`) + q(4, 'Functions in words and lines', 'Context', `<p>a) Input: a student at AISR. Output: that student's locker number. ${yn}</p><p>b) Input: a shoe size. Output: a student with that shoe size. ${yn}</p><p>c) Is each line a function?<br>x = −3: ${yn}<br>y = 2: ${yn}</p>`) + `</div>`,
  q(5, 'f(x) = 5x − 4. Find each value. Show your work.', 'Evaluate', `<div class="g3"><div><p>a) f(3)</p>${work(40)}</div><div><p>b) f(−2)</p>${work(40)}</div><div><p>c) f(0)</p>${work(40)}</div></div>`),
  q(6, 'Domain, range and interval notation', 'Interval notation', `<p>a) List the domain and range of {(1, −3), (2, 0), (4, −3), (7, 2)}.  <br>Domain: ${bl(120)}  Range: ${bl(110)}</p><p>Write in interval notation:  b) −4 &lt; x ≤ 2  ${bl(100)}     c) x &gt; 1  ${bl(100)}</p>`)
];
const dv2 = [
  q(7, 'Read the outputs', 'Table · graph', `<div class="side"><div><p>a) Use the table. g(2) = ${bl(50)}</p>${tbl('x', [-2, 0, 2, 4], 'g(x)', [9, 5, 1, -3])}<p>b) The graph shows y = h(x). h(−1) = ${bl(50)}</p><p>(Question 8b uses this graph too.)</p></div>${FIG.dvLine}</div>`),
  q(8, 'Find the input for each output.', 'Find the input', `<div class="g2"><div><p>a) f(x) = 5x − 4. Find x when f(x) = 21.</p>${work(46)}</div><div><p>b) Use the graph in Question 7. Find x when h(x) = −1.</p><p>x = ${bl(60)}</p></div></div>`),
  q(9, 'A taxi charges 5 SAR to start plus 3 SAR per kilometre: C(d) = 3d + 5.', 'Context', `<div class="g2"><div><p>a) Find C(6).</p>${work(46)}</div><div><p>b) A ride cost 32 SAR. Find d.</p>${work(46)}</div></div>`),
  `<div class="g2">` + q(10, 'Domain and range', 'Graph', `<div class="side" style="flex-direction:column">${FIG.dvSeg}<p>Domain: ${bl(110)}</p><p>Range: ${bl(110)}</p></div>`) + q(11, 'Domain and range', 'Graph', `<div class="side" style="flex-direction:column">${FIG.dvRay}<p>Domain: ${bl(110)}</p><p>Range: ${bl(110)}</p></div>`) + `</div>`,
  q(12, 'A phone battery starts at 60% and loses 4% every hour until it reaches 0%: b(t) = 60 − 4t.', 'Real world', `<p>When does it reach 0%? ${bl(60)}     Domain: ${bl(110)}     Range: ${bl(110)}</p>`)
];

/* ---------- Deep ---------- */
const dp1 = [
  q(1, 'The relation {(3, a), (5, 7), (3, 2), (b, 1)} is a function.', 'Missing values', `<p>a) Find a. ${bl(50)}     b) Which values can b <b>not</b> be? Explain. ${bl(220)}</p>`),
  q(2, 'Sketch and break a function', 'Graph', `<div class="side">${FIG.dpBlank}<div><p>a) Sketch a function that passes through (−3, 2), (0, −1) and (2, −1).</p><p>b) Replace one of the three points so that <b>no</b> function could pass through all three. New point: ${bl(70)}</p><p>Why does it break the function?</p>${work(50)}</div></div>`),
  q(3, 'Is each relationship a function? Explain.', 'Context', `<p>a) Input: a number. Output: its square. ${yn}  ${bl(200)}</p><p>b) Input: a positive number. Output: a number whose square is the input. ${yn}  ${bl(140)}</p>`),
  q(4, 'Lines', 'Context', `<p>Is x = 4 a function? ${yn}   Is y = 4 a function? ${yn}   Explain the difference using inputs and outputs.</p>${work(44)}`),
  q(5, 'p(x) = x² − 5', 'Evaluate · solve', `<div class="g2"><div><p>a) Find p(3) and p(−3).</p>${work(60)}</div><div><p>b) Solve p(x) = 20. Give every solution.</p>${work(60)}</div></div>`),
  q(6, 'f(x) = 3x + 2. Find x when f(x) = 0.', 'Find the input', `${work(46)}<p>x = ${bl(60)} (a fraction is fine)</p>`)
];
const dp2 = [
  q(7, 'f(x) = 2x − 1', 'Function notation', `<div class="g2"><div><p>a) Find f(a + 2). Write it in simplest form.</p>${work(60)}</div><div><p>b) For what value of a does f(a + 2) = 11?</p>${work(60)}</div></div>`),
  q(8, 'f is a linear function. f(2) = 7 and f(6) = 19.', 'Function notation', `<div class="g2"><div><p>a) Find f(0).</p>${work(60)}</div><div><p>b) Write the rule for f(x).</p>${work(60)}</div></div>`),
  q(9, 'Interval notation', 'Interval notation', `<p>a) All numbers greater than −3 and at most 5: ${bl(110)}</p><p>b) x ≤ 0 or x &gt; 4 (use ∪): ${bl(160)}</p>`),
  `<div class="g2">` + q(10, 'Domain and range', 'Graph', `<div class="side" style="flex-direction:column">${FIG.dpPara}<p>Domain: ${bl(110)}</p><p>Range: ${bl(110)}</p></div>`) + q(11, 'Domain and range (use ∪)', 'Graph', `<div class="side" style="flex-direction:column">${FIG.dpTwo}<p>Domain: ${bl(150)}</p><p>Range: ${bl(150)}</p></div>`) + `</div>`,
  q(12, 'A water tank holds 600 litres and drains 40 litres per minute until empty: V(t) = 600 − 40t.', 'Real world', `<p>a) Domain: ${bl(110)}  Range: ${bl(110)}</p><p>b) It starts with 400 litres instead: V(t) = 400 − 40t.  Domain: ${bl(110)}  Range: ${bl(110)}</p>`)
];

/* ---------- Answer key ---------- */
const k = (h, body) => `<div class="kq"><div class="kh">${h}</div>${body}</div>`;
const A = s => `<span class="ans">${s}</span>`;
const key1 = [`<div class="row"><span class="tier em">Emerging</span><span class="target">Answers with the moves. If yours is different, find the first move that is different.</span></div>`, `<div class="kgrid">`,
  k('1 · Ordered pairs', `Input 1 repeats with outputs 3 and 7. ${A('NO')}: (1, 3) and (1, 7).`),
  k('2 · Mapping', `Each input has one arrow (two land on 4, which is fine). ${A('YES')}.`),
  k('3 · Graph', `x = 0 hits the circle twice. ${A('NO')}: (0, 3) and (0, −3).`),
  k('4 · f(4)', `2(4) + 3 = 8 + 3 = ${A('11')}`),
  k('5 · f(−2)', `2(−2) + 3 = −4 + 3 = ${A('−1')}`),
  k('6 · Read outputs', `a) Under x = 2: ${A('g(2) = 10')}.  b) Point (3, 4): ${A('h(3) = 4')}.`),
  k('7 · Find x', `4x − 1 = 11 → 4x = 12 → ${A('x = 3')}. Check f(3) = 11 ✓`),
  k('8 · Domain · range', `Domain ${A('{−2, 0, 2, 5}')} · Range ${A('{1, 3, 6}')} (1 listed once).`),
  k('9 · Interval notation', `a) ${A('[1, 6)')} b) ${A('[−2, ∞)')} c) ${A('(−∞, 4)')}`),
  k('10 · Graph', `Domain ${A('[−3, 4]')} · Range ${A('[−2, 5]')}`), `</div>`,
  `<div class="row"><span class="tier dv">Developed</span><span class="target">Test-level answers.</span></div>`, `<div class="kgrid">`,
  k('1 · Relations', `a) ${A('YES')} (output 4 repeats: fine). b) ${A('NO')}: ${A('(3, 1) and (3, 5)')}.`),
  k('2 · Mapping', `${A('NO')}: input 0 has two arrows (to 5 and 8).`),
  k('3 · Graph', `${A('NO')}: x = 0 hits it at ${A('(0, 2) and (0, −2)')}.`),
  k('4 · Context', `a) ${A('YES')} (one locker each). b) ${A('NO')} (many students share a size). c) x = −3 ${A('NO')} · y = 2 ${A('YES')}.`),
  k('5 · Evaluate', `a) 15 − 4 = ${A('11')} b) −10 − 4 = ${A('−14')} c) ${A('−4')}`),
  k('6 · Intervals', `a) D ${A('{1, 2, 4, 7}')} · R ${A('{−3, 0, 2}')}. b) ${A('(−4, 2]')} c) ${A('(1, ∞)')}`),
  k('7 · Read outputs', `a) ${A('g(2) = 1')} b) point (−1, 4): ${A('h(−1) = 4')}`), `</div>`];
const key2 = [`<div class="kgrid">`,
  k('8 · Find x (Developed)', `a) 5x − 4 = 21 → 5x = 25 → ${A('x = 5')}. Not f(21)! b) point (4, −1): ${A('x = 4')}.`),
  k('9 · Taxi', `a) 3(6) + 5 = ${A('23 SAR')}. b) 3d + 5 = 32 → 3d = 27 → ${A('d = 9')}.`),
  k('10 · Graph', `D ${A('[−4, 2)')} · R ${A('[−3, 4)')} (open dot at (2, 4) → round on the right of both).`),
  k('11 · Ray', `D ${A('[−1, ∞)')} · R ${A('(−∞, 2]')} (arrow goes right and down).`),
  k('12 · Battery', `60 ÷ 4 = 15 hours. D ${A('[0, 15]')} · R ${A('[0, 60]')}`), `</div>`,
  `<div class="row"><span class="tier dp">Deep</span><span class="target">Challenge answers. Other correct reasoning counts.</span></div>`, `<div class="kgrid">`,
  k('1 · Missing values', `a) Input 3 repeats, so ${A('a = 2')}. b) b ${A('cannot be 3 or 5')}: (3, 1) or (5, 1) would give an input a second output.`),
  k('2 · Sketch and break', `a) Any graph through the 3 points that passes the vertical line test. b) e.g. replace (2, −1) with ${A('(0, 4)')}: input 0 would have outputs −1 and 4.`),
  k('3 · Context', `a) ${A('YES')}: each number has one square. b) ${A('NO')}: input 9 gives 3 and −3.`),
  k('4 · Lines', `x = 4 ${A('NO')}: input 4 has every output. y = 4 ${A('YES')}: every input has the one output 4.`),
  k('5 · p(x) = x² − 5', `a) ${A('p(3) = 4, p(−3) = 4')} ((−3)² = 9). b) x² = 25 → ${A('x = 5 or x = −5')}.`),
  k('6 · f(x) = 0', `3x + 2 = 0 → 3x = −2 → ${A('x = −2/3')}.`), `</div>`];
const key3 = [`<div class="kgrid">`,
  k('7 · f(a + 2) (Deep)', `a) 2(a + 2) − 1 = 2a + 4 − 1 = ${A('2a + 3')}. b) 2a + 3 = 11 → ${A('a = 4')}.`),
  k('8 · Linear from two values', `Rate (19 − 7) ÷ (6 − 2) = 3. a) f(0) = 7 − 2(3) = ${A('1')}. b) ${A('f(x) = 3x + 1')}.`),
  k('9 · Intervals', `a) ${A('(−3, 5]')} b) ${A('(−∞, 0] ∪ (4, ∞)')}`),
  k('10 · Parabola', `D ${A('(−∞, ∞)')} · R ${A('[−3, ∞)')} (vertex (1, −3) is the lowest point).`),
  k('11 · Two pieces', `D ${A('[−6, −3] ∪ (0, 4]')} · R ${A('[−4, −1] ∪ (1, 3]')}`),
  k('12 · Tank', `a) 600 ÷ 40 = 15: D ${A('[0, 15]')} · R ${A('[0, 600]')}. b) 400 ÷ 40 = 10: D ${A('[0, 10]')} · R ${A('[0, 400]')}.`), `</div>`,
  learn('<b>Self-check rules.</b> A question with parts counts only when every part is right. Interval notation: smaller number first; [ ] includes, ( ) excludes; ∞ always ( ). Domain = x-values, range = y-values. In stories, time starts at 0 and both ends are included.')];

const files = {
  'u3-review-emerging.html': doc('Unit 3 review · Emerging', [page('Emerging', 'Unit 3 Review: Emerging', ['em', 'Emerging'], 'Follow the moves. Fill every blank.', em1.join(''), 'Unit 3 review · Emerging', 1, 2), page('Emerging', 'Unit 3 Review: Emerging', null, '', em2.join(''), 'Unit 3 review · Emerging', 2, 2)], ['u3-review-key.html', 'Answer key']),
  'u3-review-developed.html': doc('Unit 3 review · Developed', [page('Developed', 'Unit 3 Review: Developed', ['dv', 'Developed'], 'Test-level. Show every move.', dv1.join(''), 'Unit 3 review · Developed', 1, 2), page('Developed', 'Unit 3 Review: Developed', null, '', dv2.join(''), 'Unit 3 review · Developed', 2, 2)], ['u3-review-key.html', 'Answer key']),
  'u3-review-deep.html': doc('Unit 3 review · Deep', [page('Deep', 'Unit 3 Review: Deep', ['dp', 'Deep'], 'Unfamiliar problems. Explain your thinking.', dp1.join(''), 'Unit 3 review · Deep', 1, 2), page('Deep', 'Unit 3 Review: Deep', null, '', dp2.join(''), 'Unit 3 review · Deep', 2, 2)], ['u3-review-key.html', 'Answer key']),
  'u3-review-key.html': doc('Unit 3 review · Answer key', [page('Answer key', 'Answer Key: Emerging and Developed', null, '', key1.join(''), 'Unit 3 review · Answer key', 1, 3), page('Answer key', 'Answer Key: Developed and Deep', null, '', key2.join(''), 'Unit 3 review · Answer key', 2, 3), page('Answer key', 'Answer Key: Deep', null, '', key3.join(''), 'Unit 3 review · Answer key', 3, 3)], ['u3-review-developed.html', 'Developed sheet'])
};
Object.keys(files).forEach(f => fs.writeFileSync(path.join(DIR, f), files[f]));
console.log('wrote', Object.keys(files).join(', '));

if (process.argv.includes('--no-pdf')) return;
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  const names = { 'u3-review-emerging.html': 'unit3-review-emerging.pdf', 'u3-review-developed.html': 'unit3-review-developed.pdf', 'u3-review-deep.html': 'unit3-review-deep.pdf', 'u3-review-key.html': 'unit3-review-answer-key.pdf' };
  for (const f of Object.keys(names)) {
    await p.goto('file://' + path.join(DIR, f)); await p.waitForTimeout(800);
    // fit check: every page's content must fit its 1056px page
    const over = await p.evaluate(() => [...document.querySelectorAll('.pg')].map((pg, i) => { const ft = pg.querySelector('.ft'); return ft.getBoundingClientRect().bottom > pg.getBoundingClientRect().top + pg.clientHeight + 1 ? i + 1 : 0; }).filter(Boolean));
    if (over.length) console.log('  ⚠ ' + f + ': page ' + over.join(', ') + ' overflows');
    await p.pdf({ path: path.join(DIR, 'pdf', names[f]), format: 'Letter', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
  }
  await b.close(); console.log('PDFs done');
})();
