#!/usr/bin/env node
/* Voices the lesson demos (demos/u3-04.js …) with ElevenLabs, one MP3 per sentence, for demo.js to play.

   node tools/voice-demos.js u3-04            voice one demo (only sentences that are new or changed)
   node tools/voice-demos.js u3-04 u3-05      several demos
   node tools/voice-demos.js --all            every demo
   node tools/voice-demos.js u3-04 --scene 2  only scene 2 (counted from 1), for a quick listen; nothing is deleted
   node tools/voice-demos.js --all --dry-run  say what would be voiced and how many characters it costs; call nothing
   node tools/voice-demos.js --check          list sentences in any demo that have no audio (exit code 1 if any)
   node tools/voice-demos.js --voices         list the voices on the account (name and id)
   node tools/voice-demos.js family           voice a page guide (guides/family.js, read by sfa-guide.js) into
                                              audio/guides/; --all and --check cover the guides too
   --force                                    re-voice even sentences that already have audio

   The words sent are spoken() from demo.js, so ElevenLabs reads exactly what the browser voice would ("F(5)" → "F of 5").
   Output: audio/demos/<id>/<hash>.mp3 plus audio/demos/<id>.json, which maps each sentence's spoken text to its file and
   length. The hash covers the text, voice, model and settings, so an edit re-voices only the sentences it touched, and
   clips no longer used are deleted. Settings live in tools/voice-config.json; its "respell" list changes how a word is
   spelled for ElevenLabs only ("riyals" → "ree-yaals"), so captions and the browser voice are untouched. Changing an
   entry re-voices just the sentences with that word.

   The API key: in the cloud environment it is a network secret for api.elevenlabs.io (header xi-api-key), added by the
   proxy, so nothing is needed here except running it as NODE_USE_ENV_PROXY=1 node tools/voice-demos.js … (Node's
   fetch only uses the proxy with that set). On your own computer, set ELEVENLABS_API_KEY. Never put the key in a file. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'audio', 'demos');
/* page guides (guides/<name>.js, SFA_GUIDE({ id, lines: [[selector, text], …] })) voice into audio/guides/ */
const isDemo = (id) => /^u\d-\d\d$/.test(id);
const outOf = (id) => isDemo(id) ? OUT : path.join(ROOT, 'audio', 'guides');
const CFG = JSON.parse(fs.readFileSync(path.join(__dirname, 'voice-config.json'), 'utf8'));
const API = 'https://api.elevenlabs.io/v1';
// In the cloud the proxy adds the key header itself; sending one too makes ElevenLabs refuse the request.
const KEY = process.env.ELEVENLABS_API_KEY || '';

const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const sceneArg = args.includes('--scene') ? +args[args.indexOf('--scene') + 1] : null;
const ids = args.filter((a, i) => /^(u\d-\d\d|[a-z][a-z0-9-]*)$/.test(a) && args[i - 1] !== '--scene');

/* spoken() is taken from demo.js itself, so the two can never drift apart. */
function loadSpoken() {
  const src = fs.readFileSync(path.join(ROOT, 'demo.js'), 'utf8');
  const m = src.match(/function spoken\(t\) \{[\s\S]*?\n  \}/);
  if (!m) throw new Error('Could not find spoken() in demo.js');
  return vm.runInNewContext('(' + m[0].replace('function spoken', 'function') + ')');
}
const spoken = loadSpoken();

function loadDemo(id) {
  let D = null;
  if (!isDemo(id)) {   // a guide: each line is its own scene (its sentences flow together), spoken as written
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'guides', id + '.js'), 'utf8'), { SFA_GUIDE: (g) => { D = g; } });
    if (!D) throw new Error('guides/' + id + '.js did not call SFA_GUIDE');
    return { guide: true, scenes: D.lines.map((l) => ({ say: [l[1]] })) };
  }
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'demos', id + '.js'), 'utf8'), { SFA_DEMO: (d) => { D = d; } });
  if (!D) throw new Error('demos/' + id + '.js did not call SFA_DEMO');
  return D;
}
function allIds() {
  const demos = fs.readdirSync(path.join(ROOT, 'demos')).filter((f) => /^u\d-\d\d\.js$/.test(f)).map((f) => f.slice(0, -3)).sort();
  let guides = []; try { guides = fs.readdirSync(path.join(ROOT, 'guides')).filter((f) => /\.js$/.test(f)).map((f) => f.slice(0, -3)).sort(); } catch (e) { }
  return demos.concat(guides);
}

/* Every sentence of a demo: its spoken text, plus the sentences either side in the same scene (for natural flow). */
function lines(D) {
  const out = [];
  D.scenes.forEach((S, si) => {
    const L = (S.say || []).map((x) => D.guide ? x : spoken(Array.isArray(x) ? x[1] : x));
    L.forEach((t, i) => out.push({ scene: si + 1, text: t, prev: L.slice(0, i).join(' '), next: L.slice(i + 1).join(' ') }));
  });
  return out;
}
/* the words ElevenLabs is sent: the spoken text with the respell list applied (whole words, any capitals) */
const RESPELL = Object.entries(CFG.respell || {}).sort((a, b) => b[0].length - a[0].length);
function respell(t) {
  return RESPELL.reduce((s, [w, r]) => s.replace(new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi'), r), t);
}
const hashOf = (text, voiceId) => crypto.createHash('sha1')
  .update(JSON.stringify([respell(text), voiceId, CFG.model, CFG.format, CFG.settings])).digest('hex').slice(0, 12);
const manPath = (id) => path.join(outOf(id), id + '.json');
function readMan(id) { try { return JSON.parse(fs.readFileSync(manPath(id), 'utf8')); } catch (e) { return null; } }

async function api(p, opt) {
  for (let attempt = 1; ; attempt++) {
    const r = await fetch(API + p, Object.assign({}, opt, { headers: Object.assign(KEY ? { 'xi-api-key': KEY } : {}, (opt || {}).headers) }));
    if (r.ok) return r;
    const body = await r.text();
    if ((r.status === 429 || r.status >= 500) && attempt < 5) { await new Promise((res) => setTimeout(res, 2000 * attempt)); continue; }
    throw new Error('ElevenLabs ' + r.status + ' on ' + p + ': ' + body.slice(0, 300));
  }
}
async function voiceId() {
  if (CFG.voiceId) return CFG.voiceId;
  const v = (await (await api('/voices')).json()).voices || [];
  const hit = v.find((x) => x.name.toLowerCase() === String(CFG.voiceName).toLowerCase());
  if (!hit) throw new Error('No voice named "' + CFG.voiceName + '" on the account. Run with --voices to see them.');
  return hit.voice_id;
}
/* Length of a constant-bitrate MP3 from its size, skipping any ID3 tag (close enough for the player's stall guard). */
function mp3Seconds(buf) {
  let off = 0;
  if (buf.slice(0, 3).toString() === 'ID3') off = 10 + ((buf[6] << 21) | (buf[7] << 14) | (buf[8] << 7) | buf[9]);
  const kbps = +(CFG.format.match(/_(\d+)$/) || [0, 64])[1];
  return Math.round(((buf.length - off) * 8 / (kbps * 1000)) * 100) / 100;
}
async function tts(vid, ln) {
  const r = await api('/text-to-speech/' + vid + '?output_format=' + CFG.format, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
    body: JSON.stringify({ text: respell(ln.text), model_id: CFG.model, voice_settings: CFG.settings,
      previous_text: respell(ln.prev) || undefined, next_text: respell(ln.next) || undefined }),
  });
  return Buffer.from(await r.arrayBuffer());
}

async function voiceDemo(id, vid) {
  const D = loadDemo(id), all = lines(D), old = readMan(id) || {}, oldLines = old.lines || {};
  const todo = all.filter((ln) => sceneArg == null || ln.scene === sceneArg);
  const dir = path.join(outOf(id), id), man = { v: 1, voice: CFG.voiceName, model: CFG.model, lines: {} };
  // keep what is already voiced (a --scene run must not drop the other scenes)
  for (const ln of all) {
    const h = hashOf(ln.text, vid), o = oldLines[ln.text];
    if (o && o[0] === h + '.mp3' && fs.existsSync(path.join(dir, o[0]))) man.lines[ln.text] = o;
  }
  const need = todo.filter((ln) => flag('--force') || !man.lines[ln.text]);
  const chars = need.reduce((n, ln) => n + ln.text.length, 0);
  console.log(id + ': ' + need.length + ' of ' + todo.length + ' sentences to voice, ' + chars + ' characters');
  if (flag('--dry-run')) return chars;
  fs.mkdirSync(dir, { recursive: true });
  for (const ln of need) {
    const f = hashOf(ln.text, vid) + '.mp3', buf = await tts(vid, ln);
    fs.writeFileSync(path.join(dir, f), buf);
    man.lines[ln.text] = [f, mp3Seconds(buf)];
    process.stdout.write('.');
  }
  if (need.length) process.stdout.write('\n');
  // delete clips nothing uses any more (only on a whole-demo run)
  if (sceneArg == null) {
    const used = new Set(Object.values(man.lines).map((x) => x[0]));
    for (const f of fs.readdirSync(dir)) if (/\.mp3$/.test(f) && !used.has(f)) fs.unlinkSync(path.join(dir, f));
  }
  fs.writeFileSync(manPath(id), JSON.stringify(man, null, 1) + '\n');
  return chars;
}

function check() {
  let missing = 0;
  for (const id of allIds()) {
    const man = readMan(id), have = (man && man.lines) || {};
    const gaps = lines(loadDemo(id)).filter((ln) => !have[ln.text] || !fs.existsSync(path.join(outOf(id), id, have[ln.text][0])));
    if (gaps.length) { missing += gaps.length; console.log(id + ': ' + gaps.length + ' sentence(s) without audio' + (man ? '' : ' (not voiced yet)')); gaps.slice(0, 3).forEach((g) => console.log('   scene ' + g.scene + ': ' + g.text)); }
  }
  console.log(missing ? missing + ' sentence(s) without audio. They fall back to the browser voice.' : 'Every sentence has audio.');
  process.exitCode = missing ? 1 : 0;
}

(async function main() {
  if (flag('--check')) return check();
  if (flag('--voices')) { const v = (await (await api('/voices')).json()).voices || []; v.forEach((x) => console.log(x.voice_id + '  ' + x.name + '  (' + x.category + ')')); return; }
  const list = flag('--all') ? allIds() : ids;
  if (!list.length) { console.log('Name a demo (e.g. u3-04) or use --all. See the top of this file.'); process.exitCode = 1; return; }
  const vid = flag('--dry-run') ? (CFG.voiceId || 'dry-run') : await voiceId();
  let total = 0;
  for (const id of list) total += await voiceDemo(id, vid);
  console.log((flag('--dry-run') ? 'Would voice ' : 'Voiced ') + total + ' characters in all.');
})().catch((e) => { console.error(e.message); process.exitCode = 1; });
