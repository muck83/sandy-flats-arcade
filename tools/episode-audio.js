#!/usr/bin/env node
/* Makes the ElevenLabs audio for a story episode (node tools/episode-audio.js u3-01) or a case file
   (node tools/episode-audio.js case:phantom)
   - Spoken cues: text-to-speech with each character's voice (episodes/voices.json maps cast keys to ElevenLabs voice ids).
   - Sound cues: ElevenLabs sound effects from the cue's description.
   Writes episodes/audio/<id>/NN.mp3 and episodes/audio/<id>/manifest.js, which episode.js plays.
   The API key never goes in this repo: the session's network proxy adds the xi-api-key header for api.elevenlabs.io.
   Set ELEVENLABS_API_KEY only when running somewhere without that proxy. Re-running skips files that already exist
   (delete one to remake it). `--voices` lists the account's voices to choose from. */
const fs = require('fs'), path = require('path');
const API = 'https://api.elevenlabs.io/v1';
const KEY = process.env.ELEVENLABS_API_KEY || 'set-by-proxy';
const H = { 'xi-api-key': KEY, 'Content-Type': 'application/json' };
const root = path.join(__dirname, '..');

async function voices() {
  const r = await fetch(API + '/voices', { headers: H });
  if (!r.ok) throw new Error('voices: ' + r.status + ' ' + await r.text());
  return (await r.json()).voices.map(v => ({ id: v.voice_id, name: v.name, labels: v.labels || {} }));
}
async function tts(voiceId, text, opts) {
  const r = await fetch(API + '/text-to-speech/' + voiceId + '?output_format=mp3_44100_128', {
    method: 'POST', headers: H,
    body: JSON.stringify({ text, model_id: 'eleven_multilingual_v2', voice_settings: Object.assign({ stability: 0.45, similarity_boost: 0.8, style: 0.35, use_speaker_boost: true }, opts || {}) })
  });
  if (!r.ok) throw new Error('tts: ' + r.status + ' ' + await r.text());
  return Buffer.from(await r.arrayBuffer());
}
async function sfx(text, seconds) {
  const r = await fetch(API + '/sound-generation', { method: 'POST', headers: H, body: JSON.stringify({ text, duration_seconds: Math.min(22, Math.max(0.5, seconds || 2)), prompt_influence: 0.5 }) });
  if (!r.ok) throw new Error('sfx: ' + r.status + ' ' + await r.text());
  return Buffer.from(await r.arrayBuffer());
}

(async () => {
  if (process.argv.includes('--voices')) { (await voices()).forEach(v => console.log(v.id, v.name, JSON.stringify(v.labels))); return; }
  const id = process.argv[2] || 'u3-01';
  // an episode (u3-01: one list of cues, files 01.mp3 …) or a case (case:phantom: intro, each lead and the reveal,
  // files intro-01.mp3, log-01.mp3 … reveal-01.mp3, listed by name in the manifest)
  const isCase = /^case:[a-z0-9-]+$/.test(id);
  if (!isCase && !/^u\d-\d\d$/.test(id)) throw new Error('an episode id like u3-01, or case:phantom');
  let E; global.SFA_EPISODE = d => { E = d; }; global.SFA_CASE = d => { E = d; };
  const name = isCase ? id.slice(5) : id;
  require(path.join(root, isCase ? 'cases' : 'episodes', name + '.js'));
  const V = JSON.parse(fs.readFileSync(path.join(root, 'episodes', 'voices.json'), 'utf8'));
  const out = path.join(root, isCase ? 'cases' : 'episodes', 'audio', name); fs.mkdirSync(out, { recursive: true });
  const jobs = isCase
    ? [['intro', E.intro]].concat(E.leads.map(L => [L.id, L.cues]), [['reveal', E.reveal]])
    : [['', E.cues]];
  const files = isCase ? {} : [];
  for (const [part, list] of jobs) for (let i = 0; i < list.length; i++) {
    const c = list[i], nm = (part ? part + '-' : '') + String(i + 1).padStart(2, '0'), f = nm + '.mp3', p = path.join(out, f);
    if (isCase) files[nm] = f; else files.push(f);
    if (fs.existsSync(p)) { console.log('have', f); continue; }
    let buf;
    if (c.who) {
      const v = V[c.who]; if (!v || !v.id) throw new Error('episodes/voices.json has no voice id for ' + c.who);
      buf = await tts(v.id, c.say, Object.assign({}, v.settings, c.whisper ? { stability: 0.3, style: 0.6 } : {}));
    } else buf = await sfx(c.sfx, c.len);
    fs.writeFileSync(p, buf); console.log('made', f, c.who || 'sfx', buf.length, 'bytes');
  }
  const used = {}; jobs.forEach(([, list]) => list.forEach(c => { if (c.who) used[c.who] = (V[c.who] || {}).name; }));
  fs.writeFileSync(path.join(out, 'manifest.js'), '/* made by tools/episode-audio.js with ElevenLabs */\nSFA_EPISODE_AUDIO(' + JSON.stringify({ id: name, files, voices: used }) + ');\n');
  console.log('manifest written:', Object.keys(files).length, 'cues');
})().catch(e => { console.error(e.message); process.exit(1); });
