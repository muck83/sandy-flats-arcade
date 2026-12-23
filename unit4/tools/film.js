#!/usr/bin/env node
/* Films a lesson video to 1080p MP4 with sound, plus captions (.srt), for YouTube or Toddle.
   node unit4/tools/film.js l1 OUTDIR [fps] [more]     "more" films Go deeper. Needs Playwright and ffmpeg; about 3 to 6 minutes. Don't commit the MP4. */
'use strict';
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { spawn, execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..'), les = process.argv[2] || 'l1', out = path.resolve(process.argv[3] || '.'), FPS = +process.argv[4] || 24, MORE = process.argv[5] === 'more', JOBS = 4, dir = path.join(ROOT, 'unit4', les);
const TY = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg' };
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TY[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const url = `http://localhost:${srv.address().port}/unit4/${les}/video.html${MORE ? '?more' : ''}`; let info, done = 0;
  const film = async (j) => {
    const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1312, height: 900 }, deviceScaleFactor: 1.5 });
    await p.goto(url); await p.waitForTimeout(1200);
    await p.addStyleTag({ content: '#frame{position:fixed!important;left:0;top:0;width:1280px;height:720px;border-radius:0!important;outline:0!important;z-index:99}' }); await p.waitForTimeout(300);
    const I = await p.evaluate(() => { U4V.start(); U4V.setGuess(null); return { END: U4V.END, L: U4V.L }; }); if (!j) info = I;
    const n = Math.ceil(I.END * FPS), a = Math.floor(n * j / JOBS), z = Math.floor(n * (j + 1) / JOBS), f = path.join(out, `part${j}.mp4`);
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', FPS, '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', FPS, f], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = a; i < z; i++) { await p.evaluate((t) => U4V.seek(t), i / FPS); const buf = await p.screenshot({ type: 'jpeg', quality: 93, clip: { x: 0, y: 0, width: 1280, height: 720 } }); if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r)); if (++done % 500 === 0) console.log(done, 'of', n); }
    ff.stdin.end(); await new Promise((r) => ff.on('close', r)); await b.close(); return f;
  };
  const parts = await Promise.all([...Array(JOBS).keys()].map(film)); srv.close();
  fs.writeFileSync(path.join(out, 'parts.txt'), parts.map((f) => `file '${f}'`).join('\n'));
  const L = info.L, inp = L.flatMap((l) => ['-i', path.join(dir, 'voice', l.clip + '.mp3')]), mix = L.map((l, i) => `[${i + 1}]adelay=${Math.round(l.t * 1000)}[a${i}]`).join(';') + ';' + L.map((_, i) => `[a${i}]`).join('') + `amix=inputs=${L.length}:normalize=0,loudnorm=I=-16:TP=-1.5[a]`;
  const mp4 = path.join(out, `unit4-${les}${MORE ? '-more' : ''}.mp4`); execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(out, 'parts.txt'), ...inp, '-filter_complex', mix, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-movflags', '+faststart', mp4]);
  const tc = (t) => new Date(t * 1000).toISOString().slice(11, 23).replace('.', ','); fs.writeFileSync(mp4.replace('.mp4', '.srt'), L.map((l, i) => `${i + 1}\n${tc(l.t)} --> ${tc(l.t + l.d)}\n${l.cap}\n`).join('\n'));
  parts.forEach((f) => fs.unlinkSync(f)); fs.unlinkSync(path.join(out, 'parts.txt')); console.log(mp4);
})().catch((e) => { console.error(e); process.exit(1); });
