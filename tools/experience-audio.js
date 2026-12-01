#!/usr/bin/env node
/* Makes the ElevenLabs audio for a Sandy Flats experience: node tools/experience-audio.js ns-01
   - Spoken cues ({ who, say }): text-to-speech with the character's voice from episodes/voices.json.
   - Sound cues ({ sfx, len }): ElevenLabs sound effects.
   - Beds (E.beds): kind 'music' uses the ElevenLabs music API; kind 'ambient' uses a looping sound effect.
   Writes experiences/audio/<id>/<cue>.mp3, bed-<name>.mp3 and manifest.js (SFA_XP_AUDIO), which director.html plays.
   The API key never goes in this repo: the session's network proxy adds the xi-api-key header for api.elevenlabs.io
   (set ELEVENLABS_API_KEY only when running somewhere without that proxy). In a proxied cloud session run Node with
   NODE_USE_ENV_PROXY=1 so fetch uses the proxy. Re-running skips files that exist (delete one to remake it). */
const fs = require('fs'), path = require('path');
const API = 'https://api.elevenlabs.io/v1';
const H = { 'xi-api-key': process.env.ELEVENLABS_API_KEY || 'set-by-proxy', 'Content-Type': 'application/json' };
const root = path.join(__dirname, '..');

async function post(url, body, what) {
  for (let attempt = 1; ; attempt++) {
    const r = await fetch(API + url, { method: 'POST', headers: H, body: JSON.stringify(body) });
    if (r.ok) return Buffer.from(await r.arrayBuffer());
    const t = await r.text();
    if (attempt < 3 && (r.status === 429 || r.status >= 500)) { await new Promise(ok => setTimeout(ok, 4000 * attempt)); continue; }
    throw Object.assign(new Error(what + ': ' + r.status + ' ' + t.slice(0, 300)), { status: r.status });
  }
}
// E.voiceModel 'eleven_v3' is the expressive model: it reads audio tags such as [worried] or [whispers] (a cue's
// `tone`), and takes only stability 0 (creative), 0.5 (natural) or 1 (robust). Otherwise eleven_multilingual_v2.
const tts = (voice, text, settings, model) => post('/text-to-speech/' + voice + '?output_format=mp3_44100_128',
  model === 'eleven_v3'
    ? { text, model_id: model, voice_settings: { stability: 0.5, similarity_boost: 0.8 } }
    : { text, model_id: 'eleven_multilingual_v2', voice_settings: Object.assign({ stability: 0.45, similarity_boost: 0.8, style: 0.35, use_speaker_boost: true }, settings || {}) }, 'tts');
const sfx = (text, sec, loop) => post('/sound-generation', Object.assign({ text, duration_seconds: Math.min(22, Math.max(0.5, sec || 2)), prompt_influence: 0.5 }, loop ? { loop: true } : {}), 'sfx')
  .catch(e => { if (loop && e.status >= 400 && e.status < 500) return sfx(text, sec, false); throw e; });
const music = (prompt, sec) => post('/music', { prompt, music_length_ms: Math.round(sec * 1000) }, 'music');

(async () => {
  const id = process.argv[2];
  if (!/^[a-z0-9-]+$/.test(id || '')) throw new Error('usage: node tools/experience-audio.js <experience id, e.g. ns-01>');
  global.window = global; global.document = { currentScript: null };
  require(path.join(root, 'experiences', 'engine.js'));
  let E; global.SFA_EXPERIENCE = d => { E = d; };
  require(path.join(root, 'experiences', id + '.js'));
  const V = JSON.parse(fs.readFileSync(path.join(root, 'episodes', 'voices.json'), 'utf8'));
  const out = path.join(root, 'experiences', 'audio', id); fs.mkdirSync(out, { recursive: true });
  const files = {}, beds = {};
  const make = async (f, fn, label) => { const p = path.join(out, f); if (fs.existsSync(p)) { console.log('have', f); return; } const buf = await fn(); fs.writeFileSync(p, buf); console.log('made', f, label, buf.length, 'bytes'); };
  for (const c of SFX.allCues(E)) {
    const f = c.name + '.mp3'; files[c.name] = f;
    if (c.cue.who) {
      const v = V[c.cue.who]; if (!v || !v.id) throw new Error('no voice for ' + c.cue.who + ' in episodes/voices.json');
      const v3 = E.voiceModel === 'eleven_v3', tone = c.cue.tone || (c.cue.whisper ? 'whispers' : '');
      const text = v3 && tone ? '[' + tone + '] ' + c.cue.say : c.cue.say;
      await make(f, () => tts(v.id, text, Object.assign({}, v.settings, c.cue.whisper ? { stability: 0.85, style: 0 } : {}), E.voiceModel), c.cue.who);
    } else await make(f, () => sfx(c.cue.sfx, c.cue.len), 'sfx');
  }
  for (const [name, b] of Object.entries(E.beds || {})) {
    const f = 'bed-' + name + '.mp3'; beds[name] = f;
    await make(f, () => b.kind === 'music' ? music(b.prompt, b.sec) : sfx(b.prompt, b.sec, true), b.kind);
  }
  const voices = {}; SFX.allCues(E).forEach(c => { if (c.cue.who) voices[c.cue.who] = (V[c.cue.who] || {}).name; });
  fs.writeFileSync(path.join(out, 'manifest.js'), '/* made by tools/experience-audio.js with ElevenLabs */\nSFA_XP_AUDIO(' + JSON.stringify({ id, files, beds, voices }) + ');\n');
  console.log('manifest written:', Object.keys(files).length, 'cues,', Object.keys(beds).length, 'beds');
})().catch(e => { console.error(e.message); process.exit(1); });
