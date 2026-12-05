/* Builds the Unit 4 Review paper practice (print/u4-review-*.html) in the same print style as the Unit 2 handouts,
   then the PDFs in print/pdf/ (unit4-review-*.pdf). Run: node print/build-u4-review.js
   Question numbers here are the ones the online review's Mastery Quest points to (PAPER in review-u4.js). Made from print/build-u3-review.js. */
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
  const N = 7, C = 12, M = 14, W = 2 * N * C + 2 * M, X = x => M + (x + N) * C, Y = y => M + (N - y) * C, id = 'u4g' + (++gid);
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
  <div class="hd"><div><div class="kick">Grade 8 Math · Unit 4 Linear Systems review · ${kick}</div><div class="h1">${h1}</div></div><div class="who"><span>Name <i></i></span><span>Class <i></i> Date <i></i></span></div></div>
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
const FIG = {
  emTwo: grid({ segs: [{ pts: curve(x => x + 1), s: 'a', e: 'a' }, { pts: curve(x => -x + 5), s: 'a', e: 'a', c: OR }], labs: [{ x: 5, y: 6, t: '①' }, { x: -1.6, y: 6.6, t: '②', c: OR }], aria: 'the lines y = x + 1 and y = −x + 5' }),
  dvTwo: grid({ segs: [{ pts: curve(x => 2 * x - 1), s: 'a', e: 'a' }, { pts: curve(x => -x + 5), s: 'a', e: 'a', c: OR }], labs: [{ x: 4.2, y: 6.4, t: '①' }, { x: -1.6, y: 6.6, t: '②', c: OR }], aria: 'the lines y = 2x − 1 and y = −x + 5' }),
  dpBlank: grid({ aria: 'empty grid' })
};
const S2 = (a, b) => `<span class="sys">${a}<br>${b}</span>`;

/* ---------- Emerging ---------- */
const em1 = [
  learn('Open brackets by multiplying <b>every</b> term inside. Get the x-terms on one side and the numbers on the other, then divide. Clear a fraction by multiplying both sides by its denominator.'),
  q(1, 'Solve 3(x + 4) = x + 2.', 'Brackets', `<p>Open the brackets:  3x + ${bl(40)} = x + 2</p><p>Subtract x and subtract the number:  2x = ${bl(50)}</p><p>Divide by 2:  x = ${bl(50)}     Check: 3( ${bl(30)} + 4) = ${bl(30)} + 2 ✓</p>`),
  q(2, 'Solve x/4 + 3 = 5.', 'Fractions', `<p>Subtract 3:  x/4 = ${bl(40)}     Multiply by 4:  x = ${bl(40)}</p>`),
  q(3, 'How many solutions? Simplify both sides first.', 'One · none · infinitely many', `<div class="g2"><div><p>a) 2(x + 3) = 2x + 6</p><p>Left side: ${bl(80)}</p><p>${'<b>ONE / NONE / INFINITELY MANY</b>'}</p></div><div><p>b) 2(x + 3) = 2x + 1</p><p>Left side: ${bl(80)}</p><p>${'<b>ONE / NONE / INFINITELY MANY</b>'}</p></div></div>${hint('Same x-terms and same numbers: always true. Same x-terms, different numbers: never true.')}`),
  learn('A <b>solution of a system</b> makes <b>both</b> equations true. Test a point by putting its x and y into each equation.'),
  q(4, 'Is (2, 7) a solution of this system?', 'Test a point', `<div class="side">${S2('y = 3x + 1', 'x + y = 9')}<div><p>Equation 1: 3( ${bl(30)} ) + 1 = ${bl(40)}   true? ${yn}</p><p>Equation 2: ${bl(30)} + ${bl(30)} = ${bl(40)}   true? ${yn}</p><p>A solution of the system? ${yn}</p></div></div>`),
  q(5, 'Is (1, 4) a solution of this system?', 'Test a point', `<div class="side">${S2('y = 2x + 2', 'x + y = 6')}<div><p>Equation 1: ${bl(140)}   ${yn}</p><p>Equation 2: ${bl(140)}   ${yn}</p><p>A solution of the system? ${yn}</p></div></div>`)
];
const em2 = [
  q(6, 'Solve by graphing: ① y = x + 1 and ② y = −x + 5.', 'Graphing', `<div class="side">${FIG.emTwo}<div><p>The lines cross at ( ${bl(30)} , ${bl(30)} )</p>${hint('Read x across, then y up.')}<p>Check in ①: ${bl(140)}</p><p>Check in ②: ${bl(140)}</p></div></div>`),
  q(7, 'Solve by substitution.', 'Substitution', `<div class="side">${S2('y = 2x + 1', '3x + y = 16')}<div><p>Replace y in equation 2 (keep the brackets):  3x + ( ${bl(70)} ) = 16</p><p>Combine:  ${bl(30)}x + 1 = 16  →  x = ${bl(40)}</p><p>Put x back into y = 2x + 1:  y = ${bl(40)}     Solution: ( ${bl(30)} , ${bl(30)} )</p></div></div>`),
  q(8, 'Solve by elimination.', 'Elimination', `<div class="side">${S2('x + y = 10', 'x − y = 4')}<div><p>The y-terms are opposites, so <b>add</b> the equations:  2x = ${bl(40)}  →  x = ${bl(40)}</p><p>Put x into x + y = 10:  y = ${bl(40)}     Solution: ( ${bl(30)} , ${bl(30)} )</p></div></div>`),
  learn('Compare <b>y = mx + b</b> forms. Different slopes: <b>one solution</b>. Same slope, different b: parallel, <b>no solution</b>. Same slope and same b: the same line, <b>infinitely many</b>.'),
  q(9, 'How many solutions does each system have?', 'How many solutions', `<div class="g2"><div>${S2('y = 2x + 1', 'y = 2x − 3')}<p>Slopes: ${bl(30)} and ${bl(30)}   y-intercepts: ${bl(30)} and ${bl(30)}</p><p><b>ONE / NONE / INFINITELY MANY</b></p></div><div>${S2('y = 3x + 2', 'y = −x + 2')}<p>Slopes: ${bl(30)} and ${bl(30)}</p><p><b>ONE / NONE / INFINITELY MANY</b></p></div></div>`),
  q(10, 'The school play sold 20 tickets for 480 riyals. Adult tickets cost 30 riyals and student tickets 15 riyals.', 'Word problem', `<p>Let x = adult tickets and y = student tickets.</p><p>How many:  x + y = ${bl(40)}      Money:  ${bl(30)}x + ${bl(30)}y = ${bl(50)}</p><p>From the first equation, y = 20 − x. Substitute:  30x + 15(20 − x) = 480  →  15x = ${bl(40)}  →  x = ${bl(40)},  y = ${bl(40)}</p><p>Answer in a sentence: ${bl(320)}</p>`)
];

/* ---------- Developed ---------- */
const dv1 = [
  q(1, 'Solve. Show every move.', 'Brackets', `<div class="g2"><div><p>a) 4(x − 2) = x + 7</p>${work(64)}</div><div><p>b) −2(x + 5) = 3(x − 5)</p>${work(64)}</div></div>`),
  q(2, 'Solve. Clear the fraction or the decimals first.', 'Fractions · decimals', `<div class="g2"><div><p>a) (x + 3)/5 = 4</p>${work(56)}</div><div><p>b) 0.4x + 1.5 = 0.2x + 3.1</p>${work(56)}</div></div>`),
  q(3, 'One solution, no solution or infinitely many? If one, find it.', 'One · none · infinitely many', `<div class="g3"><div><p>a) 3(x − 2) + x = 4x − 6</p>${work(56)}</div><div><p>b) 5x − 2(x + 1) = 3x + 4</p>${work(56)}</div><div><p>c) 2(x + 1) = x − 3</p>${work(56)}</div></div>`),
  q(4, 'Is the point a solution of the system? Show the test.', 'Test a point', `<div class="g2"><div><p>a) (−1, 3)</p>${S2('2x + y = 1', 'x − 2y = −7')}${work(40)}<p>${yn}</p></div><div><p>b) (3, −2)</p>${S2('y = −x + 1', '2x + 3y = 1')}${work(40)}<p>${yn}</p></div></div>`),
  q(5, 'Solve by graphing: ① y = 2x − 1 and ② y = −x + 5.', 'Graphing', `<div class="side">${FIG.dvTwo}<div><p>Solution: ( ${bl(30)} , ${bl(30)} )</p><p>Check it in both equations:</p>${work(70)}</div></div>`)
];
const dv2 = [
  q(6, 'Solve by substitution.', 'Substitution', `<div class="side">${S2('x + 2y = 7', '3x − y = 7')}<div style="flex:1">${work(60)}<p>Solution: ( ${bl(30)} , ${bl(30)} )</p></div></div>`),
  `<div class="g2">` + q(7, 'Solve by elimination.', 'Elimination', `${S2('2x + 3y = 12', '4x − 3y = 6')}${work(60)}<p>( ${bl(30)} , ${bl(30)} )</p>`) + q(8, 'Solve by elimination.', 'Elimination', `${S2('3x + 2y = 16', 'x + y = 6')}${work(60)}<p>( ${bl(30)} , ${bl(30)} )</p>`) + `</div>`,
  q(9, 'How many solutions? Write each equation as y = mx + b first.', 'How many solutions', `<div class="g2"><div>${S2('y = −2x + 3', '4x + 2y = 6')}${work(40)}<p><b>ONE / NONE / INFINITELY MANY</b></p></div><div>${S2('y = x + 4', '3x − 3y = 6')}${work(40)}<p><b>ONE / NONE / INFINITELY MANY</b></p></div></div>`),
  q(10, 'A test has 25 questions worth 80 points. Multiple-choice questions are worth 2 points and short-answer questions 5 points. How many of each?', 'Word problem', `<p>Define x and y, write the system, solve, and answer in a sentence.</p>${work(48)}`),
  q(11, 'Gym A: 20 riyals to join plus 8 riyals a month. Gym B: 50 riyals to join plus 5 riyals a month.', 'Break-even', `<div class="g2"><div><p>a) Find the break-even point (months and cost).</p>${work(50)}</div><div><p>b) Which gym is cheaper for 6 months? Show both costs.</p>${work(50)}</div></div>`),
  q(12, 'A desert tour uses 9 vehicles to carry 51 people. Cars carry 4 people and vans carry 7. Every vehicle is full. How many cars and vans?', 'Word problem', `${work(44)}`)
];

/* ---------- Deep ---------- */
const dp1 = [
  q(1, 'Solve x/3 + x/4 = 14.', 'Fractions', `${work(50)}<p>x = ${bl(60)}</p>`),
  q(2, 'The equation 3(x + a) = 3x + 12', 'One · none · infinitely many', `<div class="g2"><div><p>a) Find a so it has <b>infinitely many</b> solutions.</p>${work(38)}</div><div><p>b) Give a value of a so it has <b>no</b> solution. Explain.</p>${work(38)}</div></div>`),
  q(3, 'Write your own', 'One · none · infinitely many', `<p>Write an equation with brackets on <b>both</b> sides that has <b>no solution</b>. Show why.</p>${work(44)}`),
  q(4, 'A system has the solution (2, −3). One equation is y = −2x + 1.', 'Solutions', `<p>a) Show that (2, −3) is on y = −2x + 1.</p>${work(26)}<p>b) Write a second equation so that (2, −3) is the <b>only</b> solution. Explain how you know there is only one.</p>${work(42)}`),
  q(5, 'Solve by elimination. You will need to multiply both equations.', 'Elimination', `<div class="side">${S2('3x + 4y = 10', '2x − 3y = −16')}<div style="flex:1">${work(76)}<p>( ${bl(30)} , ${bl(30)} )</p></div></div>`),
  q(6, 'Solve by substitution, then explain the result.', 'Substitution', `<div class="side">${S2('y = 3x − 2', '6x − 2y = 5')}<div style="flex:1">${work(52)}<p>What does your result mean? What do the two graphs look like?</p>${work(26)}</div></div>`)
];
const dp2 = [
  q(7, 'Find the missing values', 'How many solutions', `<div class="g2"><div><p>a) For which k does y = kx + 3 and y = 4x − 1 have <b>no</b> solution?</p>${work(34)}</div><div><p>b) For which b do y = 4x + b and 8x − 2y = 2 have <b>infinitely many</b> solutions?</p>${work(34)}</div></div>`),
  q(8, 'Will the lines cross?', 'Two points', `<p>Line 1 passes through (0, 1) and (2, 5). Line 2 passes through (0, 7) and (3, 1). Do they cross? If so, find the point exactly.</p>${work(60)}`),
  q(9, 'The school play sold 6 more student tickets than adult tickets and took in 780 riyals. Adult tickets cost 35 riyals and student tickets 20 riyals.', 'Word problem', `<p>Write the system, solve it, and answer in a sentence.</p>${work(50)}`),
  q(10, 'Taxi A: 10 riyals to start plus 3 riyals per km. Taxi B: 4 riyals to start plus 4 riyals per km.', 'Break-even', `<div class="g2"><div><p>a) Break-even point (km and cost).</p>${work(44)}</div><div><p>b) For which distances is Taxi A cheaper? Explain.</p>${work(44)}</div></div>`),
  q(11, 'Three data plans: A is 40 riyals + 2 riyals per GB, B is 20 riyals + 6 riyals per GB, C is 70 riyals with unlimited data.', 'Decision', `<p>Which plan is cheapest for each amount of data? Find every break-even point you need and give a recommendation for light, medium and heavy users.</p>${work(80)}`),
  q(12, 'A farm has 30 chickens and goats with 88 legs in all.', 'Word problem', `<div class="g2"><div><p>a) How many of each?</p>${work(50)}</div><div><p>b) Could 30 chickens and goats have 50 legs? Use the system to explain.</p>${work(50)}</div></div>`)
];

/* ---------- Answer key ---------- */
const k = (h, body) => `<div class="kq"><div class="kh">${h}</div>${body}</div>`;
const A = s => `<span class="ans">${s}</span>`;
const key1 = [`<div class="row"><span class="tier em">Emerging</span><span class="target">Answers with the moves. If yours is different, find the first move that is different.</span></div>`, `<div class="kgrid">`,
  k('1 · Brackets', `3x + 12 = x + 2 → 2x = −10 → ${A('x = −5')}. Check: 3(−1) = −3 and −5 + 2 = −3 ✓`),
  k('2 · Fractions', `x/4 = 2 → ${A('x = 8')}`),
  k('3 · How many', `a) 2x + 6 = 2x + 6: ${A('infinitely many')}. b) 2x + 6 = 2x + 1 → 6 = 1: ${A('none')}.`),
  k('4 · Test (2, 7)', `3(2) + 1 = 7 ✓  2 + 7 = 9 ✓  ${A('YES')}`),
  k('5 · Test (1, 4)', `2(1) + 2 = 4 ✓  1 + 4 = 5 ≠ 6 ✗  ${A('NO')}: it must make both true.`),
  k('6 · Graphing', `Cross at ${A('(2, 3)')}. ① 2 + 1 = 3 ✓ ② −2 + 5 = 3 ✓`),
  k('7 · Substitution', `3x + (2x + 1) = 16 → 5x = 15 → x = 3, y = 7: ${A('(3, 7)')}`),
  k('8 · Elimination', `Add: 2x = 14 → x = 7, y = 3: ${A('(7, 3)')}`),
  k('9 · How many', `a) slopes 2 and 2, y-ints 1 and −3: ${A('none')}. b) slopes 3 and −1: ${A('one')}.`),
  k('10 · Tickets', `x + y = 20, 30x + 15y = 480. 15x = 180 → ${A('12 adult, 8 student')}. Check 360 + 120 = 480 ✓`), `</div>`,
  `<div class="row"><span class="tier dv">Developed</span><span class="target">Test-level answers.</span></div>`, `<div class="kgrid">`,
  k('1 · Brackets', `a) 4x − 8 = x + 7 → 3x = 15 → ${A('x = 5')}. b) −2x − 10 = 3x − 15 → −5x = −5 → ${A('x = 1')}.`),
  k('2 · Fractions · decimals', `a) x + 3 = 20 → ${A('x = 17')}. b) ×10: 4x + 15 = 2x + 31 → 2x = 16 → ${A('x = 8')}.`),
  k('3 · How many', `a) 4x − 6 = 4x − 6: ${A('infinitely many')}. b) 3x − 2 = 3x + 4 → −2 = 4: ${A('none')}. c) 2x + 2 = x − 3 → ${A('one: x = −5')}.`),
  k('4 · Test points', `a) 2(−1) + 3 = 1 ✓, −1 − 2(3) = −7 ✓: ${A('YES')}. b) −3 + 1 = −2 ✓, 2(3) + 3(−2) = 0 ≠ 1 ✗: ${A('NO')}.`),
  k('5 · Graphing', `${A('(2, 3)')}: 2(2) − 1 = 3 ✓ and −2 + 5 = 3 ✓`), `</div>`];
const key2 = [`<div class="kgrid">`,
  k('6 · Substitution (Developed)', `x = 7 − 2y → 3(7 − 2y) − y = 7 → 21 − 7y = 7 → y = 2, x = 3: ${A('(3, 2)')}`),
  k('7 · Elimination', `Add: 6x = 18 → x = 3; 6 + 3y = 12 → y = 2: ${A('(3, 2)')}`),
  k('8 · Elimination', `×2 the second: 2x + 2y = 12. Subtract: x = 4, then y = 2: ${A('(4, 2)')}`),
  k('9 · How many', `a) 4x + 2y = 6 → y = −2x + 3, the same line: ${A('infinitely many')}. b) 3x − 3y = 6 → y = x − 2: same slope, different b: ${A('none')}.`),
  k('10 · Test', `x + y = 25, 2x + 5y = 80 → 2x + 5(25 − x) = 80 → 3x = 45 → ${A('15 multiple-choice, 10 short-answer')}.`),
  k('11 · Gyms', `a) 20 + 8m = 50 + 5m → 3m = 30 → ${A('10 months, 100 riyals')}. b) A: 20 + 48 = 68, B: 50 + 30 = 80: ${A('Gym A')}.`),
  k('12 · Tour', `x + y = 9, 4x + 7y = 51 → 4x + 7(9 − x) = 51 → 3x = 12 → ${A('4 cars, 5 vans')}. Check 16 + 35 = 51 ✓`), `</div>`,
  `<div class="row"><span class="tier dp">Deep</span><span class="target">Challenge answers. Other correct reasoning counts.</span></div>`, `<div class="kgrid">`,
  k('1 · Two fractions', `×12: 4x + 3x = 168 → 7x = 168 → ${A('x = 24')}`),
  k('2 · Find a', `3x + 3a = 3x + 12. a) 3a = 12 → ${A('a = 4')}. b) ${A('any a ≠ 4')}, e.g. a = 1: 3 = 12 is false, so no x works.`),
  k('3 · Your own', `e.g. ${A('2(x + 1) = 2(x + 3)')} → 2x + 2 = 2x + 6 → 2 = 6, false. Same x-terms, different numbers.`),
  k('4 · Second equation', `a) −2(2) + 1 = −3 ✓. b) e.g. ${A('x + y = −1')} or ${A('y = x − 5')}: through (2, −3) with a <b>different slope</b> from −2, so the lines cross once.`),
  k('5 · Multiply both', `×3 and ×4: 9x + 12y = 30, 8x − 12y = −64. Add: 17x = −34 → x = −2; −6 + 4y = 10 → y = 4: ${A('(−2, 4)')}`),
  k('6 · No solution', `6x − 2(3x − 2) = 5 → 4 = 5, false: ${A('no solution')}. Both lines have slope 3 (y = 3x − 2.5): ${A('parallel')}.`), `</div>`];
const key3 = [`<div class="kgrid">`,
  k('7 · Missing values (Deep)', `a) Same slope, different b: ${A('k = 4')}. b) 8x − 2y = 2 → y = 4x − 1, so ${A('b = −1')}.`),
  k('8 · Will they cross?', `Line 1: y = 2x + 1. Line 2: y = −2x + 7. Different slopes, so ${A('yes')}: 2x + 1 = −2x + 7 → x = 1.5 → ${A('(1.5, 4)')}.`),
  k('9 · More tickets', `y = x + 6, 35x + 20y = 780 → 55x + 120 = 780 → x = 12: ${A('12 adult, 18 student')}.`),
  k('10 · Taxis', `a) 10 + 3d = 4 + 4d → ${A('6 km, 28 riyals')}. b) ${A('More than 6 km')}: A's rate is lower, e.g. 10 km: A 40, B 44.`),
  k('11 · Three plans', `A = B at 5 GB (50 riyals); A = C at 15 GB (70 riyals). (B = C at about 8.3 GB, but A is already cheaper there.) ${A('Under 5 GB: B. 5 to 15 GB: A. Over 15 GB: C.')}`),
  k('12 · Farm', `a) x + y = 30, 2x + 4y = 88 → 120 − 2x = 88 → ${A('16 chickens, 14 goats')}. b) 2x + 4y = 50 gives y = −5: ${A('no')}, a negative number of goats (30 animals have at least 60 legs).`), `</div>`,
  learn('<b>Self-check rules.</b> A question with parts counts only when every part is right. A solution of a system is a pair (x, y) and must make <b>both</b> equations true: always check. Different slopes: one solution. Same slope, different b: none. Same line: infinitely many. Word problems end with a sentence and units.')];

const files = {
  'u4-review-emerging.html': doc('Unit 4 review · Emerging', [page('Emerging', 'Unit 4 Review: Emerging', ['em', 'Emerging'], 'Follow the moves. Fill every blank.', em1.join(''), 'Unit 4 review · Emerging', 1, 2), page('Emerging', 'Unit 4 Review: Emerging', null, '', em2.join(''), 'Unit 4 review · Emerging', 2, 2)], ['u4-review-key.html', 'Answer key']),
  'u4-review-developed.html': doc('Unit 4 review · Developed', [page('Developed', 'Unit 4 Review: Developed', ['dv', 'Developed'], 'Test-level. Show every move.', dv1.join(''), 'Unit 4 review · Developed', 1, 2), page('Developed', 'Unit 4 Review: Developed', null, '', dv2.join(''), 'Unit 4 review · Developed', 2, 2)], ['u4-review-key.html', 'Answer key']),
  'u4-review-deep.html': doc('Unit 4 review · Deep', [page('Deep', 'Unit 4 Review: Deep', ['dp', 'Deep'], 'Unfamiliar problems. Explain your thinking.', dp1.join(''), 'Unit 4 review · Deep', 1, 2), page('Deep', 'Unit 4 Review: Deep', null, '', dp2.join(''), 'Unit 4 review · Deep', 2, 2)], ['u4-review-key.html', 'Answer key']),
  'u4-review-key.html': doc('Unit 4 review · Answer key', [page('Answer key', 'Answer Key: Emerging and Developed', null, '', key1.join(''), 'Unit 4 review · Answer key', 1, 3), page('Answer key', 'Answer Key: Developed and Deep', null, '', key2.join(''), 'Unit 4 review · Answer key', 2, 3), page('Answer key', 'Answer Key: Deep', null, '', key3.join(''), 'Unit 4 review · Answer key', 3, 3)], ['u4-review-developed.html', 'Developed sheet'])
};
Object.keys(files).forEach(f => fs.writeFileSync(path.join(DIR, f), files[f]));
console.log('wrote', Object.keys(files).join(', '));

if (process.argv.includes('--no-pdf')) return;
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  const names = { 'u4-review-emerging.html': 'unit4-review-emerging.pdf', 'u4-review-developed.html': 'unit4-review-developed.pdf', 'u4-review-deep.html': 'unit4-review-deep.pdf', 'u4-review-key.html': 'unit4-review-answer-key.pdf' };
  for (const f of Object.keys(names)) {
    await p.goto('file://' + path.join(DIR, f)); await p.waitForTimeout(800);
    // fit check: every page's content must fit its 1056px page
    const over = await p.evaluate(() => [...document.querySelectorAll('.pg')].map((pg, i) => { const ft = pg.querySelector('.ft'); return ft.getBoundingClientRect().bottom > pg.getBoundingClientRect().top + pg.clientHeight + 1 ? i + 1 : 0; }).filter(Boolean));
    if (over.length) console.log('  ⚠ ' + f + ': page ' + over.join(', ') + ' overflows');
    await p.pdf({ path: path.join(DIR, 'pdf', names[f]), format: 'Letter', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
  }
  await b.close(); console.log('PDFs done');
})();
