"""Voice every narrated line of a lesson module (Kokoro, offline, by default; ElevenLabs with --eleven). Run from k10/:

    python3 g23/tools/narrate.py pv-bundle            # make clips that are missing
    python3 g23/tools/narrate.py pv-bundle --redo     # remake all clips (e.g. after changing the voice)
    python3 g23/tools/narrate.py pv-bundle --list     # just list the lines
    python3 g23/tools/narrate.py pv-bundle --eleven   # use ElevenLabs instead of the engine in voice.json

Kokoro (voice.json "engine": "kokoro"): Kokoro-82M, open source (Apache-2.0), runs on the CPU, no API or key. It reads the
line in one pass with '~' as a comma, voice af_heart at 0.9 speed, normalised to the ElevenLabs clips' loudness.
One-time setup (files go in g23/tools/kokoro/, which git ignores; their sha256 is checked against voice.json):
    pip install kokoro-onnx soundfile          # and ffmpeg on the PATH
    mkdir -p g23/tools/kokoro && cd g23/tools/kokoro
    curl -LO https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/onnx/model_quantized.onnx
    curl -LO https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/voices/af_heart.bin

Lines are found by loading the module with node and catching every G23.S(...) call. Each clip is saved in the module's
audio repository, cloned next to this one: ../sandy-flats-audio-g2-5 (Grades 2-5) or ../sandy-flats-audio-g6-10
(Grades 6-10), as <module>/<key>.mp3 (mono, 24 kHz, 32 kbps), where key is the same FNV-1a hash of the spoken text that the engine computes, so an
edited line gets a new clip and an unchanged line is never voiced twice. Clips no longer used are deleted.
Voice and settings: g23/tools/voice.json. The ElevenLabs API key is supplied by the environment's proxy (or ELEVENLABS_API_KEY).
"""
import hashlib, json, os, re, subprocess, sys, tempfile, time, urllib.request, urllib.error

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

def audio_dir(mod):
    # clips go in a checkout of the module's audio repository, cloned next to the main repository (or under G23_AUDIO_DIR):
    # sandy-flats-audio-g2-5 for Grades 2-5, sandy-flats-audio-g6-10 for Grades 6-10, by the grade in g23/catalog.js,
    # the same rule as G23.audioBand in g23/engine.js
    cat = json.loads(subprocess.check_output(['node', '-e', "global.window={};eval(require('fs').readFileSync(process.argv[1],'utf8'));"
        "console.log(JSON.stringify(window.G23_BUILT.map(b=>[b.id,b.grade])))", os.path.join(ROOT, 'catalog.js')]).decode())
    g = dict(cat).get(mod)
    if g is None: raise SystemExit('%s is not in g23/catalog.js; add it there first (its grade decides the audio repository)' % mod)
    repo = 'sandy-flats-audio-' + ('g6-10' if int(g) >= 6 else 'g2-5')
    base = os.environ.get('G23_AUDIO_DIR') or os.path.dirname(os.path.dirname(os.path.dirname(ROOT)))
    d = os.path.join(base, repo)
    if not os.path.isdir(os.path.join(d, '.git')):
        raise SystemExit('No checkout of %s at %s. Clone it next to the main repository:\n    git clone --depth 1 https://github.com/muck83/%s %s' % (repo, d, repo, d))
    return os.path.join(d, mod)
VOICE = json.load(open(os.path.join(HERE, 'voice.json')))

EXTRACT = r"""
const fs = require('fs'); const lines = new Set();
global.window = global; let MOD = {};
global.G23 = { S: (c, s) => { const t = s ? c + '¦' + s : c; lines.add(s || c); return t; }, module: (m) => { MOD = m || {}; } };
const src = fs.readFileSync(process.argv[1], 'utf8');
// fractions are spoken as the page's browser voice speaks them (G23Frac.say, after G23Frac.auto in an autoFrac module):
// {{frac:3|4}} and, with autoFrac, 3/4 become 'three quarters'; the clip's key stays the hash of the line as written
const eng = fs.readFileSync(require('path').join(require('path').dirname(process.argv[1]), '..', 'engine.js'), 'utf8');
const a = eng.indexOf('window.G23Frac = '), b = eng.indexOf('})();', eng.indexOf('return { has: has', a)) + 5;
eval(eng.slice(a, b)); const FR = global.G23Frac;
// shared helper files (g23/modules/_*.js) load first, as on the pages (only the module's own source is scanned for S('...')
// literals below, so keep literal narrated lines in the modules, not in the shared files)
const dir = require('path').dirname(process.argv[1]);
const common = fs.readdirSync(dir).filter((f) => f[0] === '_' && f.endsWith('.js')).sort().map((f) => fs.readFileSync(require('path').join(dir, f), 'utf8'));
common.forEach((c) => eval(c));
eval(src);
// lines inside functions (feedback for a particular mistake) only run when a student makes that mistake, so also read
// every S('literal') or S('caption', 'spoken') written out in the source
const lit = String.raw`'((?:[^'\\]|\\.)*)'`;
const re = new RegExp(String.raw`\bS\(\s*` + lit + String.raw`(?:\s*,\s*` + lit + String.raw`)?\s*\)`, 'g');
const unq = (x) => x.replace(/\\(.)/g, '$1');
for (const m of src.matchAll(re)) lines.add(m[2] !== undefined ? unq(m[2]) : unq(m[1]));
const say = (l) => FR.say(MOD.autoFrac ? FR.auto(l, MOD.autoFrac) : l);
console.log(JSON.stringify([...lines].map((l) => [l, say(l)])));
"""

def fnv(s):
    h = 0x811c9dc5
    b = s.encode('utf-16-le')
    for i in range(0, len(b), 2):
        h ^= b[i] | (b[i + 1] << 8)
        h = (h * 16777619) & 0xffffffff
    return '%08x' % h

def tts_text(s):
    p = VOICE['pauses']
    s = re.sub(r'\s*~~\s*', ' <break time="%.1fs" /> ' % p['~~'], s)
    s = re.sub(r'\s*~\s*', ' <break time="%.1fs" /> ' % p['~'], s)
    return s.strip()

def voice(text, out):
    url = 'https://api.elevenlabs.io/v1/text-to-speech/%s?output_format=%s' % (VOICE['voice_id'], VOICE['output_format'])
    body = json.dumps({'text': tts_text(text), 'model_id': VOICE['model_id'], 'voice_settings': VOICE['voice_settings']}).encode()
    req = urllib.request.Request(url, data=body, headers={'Content-Type': 'application/json', 'xi-api-key': os.environ.get('ELEVENLABS_API_KEY', 'proxy-supplied')})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=90) as r:
                data = r.read()
            open(out, 'wb').write(data); return len(data)
        except urllib.error.HTTPError as e:
            msg = e.read()[:200]
            if e.code in (429, 500, 502, 503) and attempt < 3: time.sleep(2 * (attempt + 1)); continue
            raise SystemExit('ElevenLabs refused (%s): %s' % (e.code, msg))
        except urllib.error.URLError:
            if attempt < 3: time.sleep(2 * (attempt + 1)); continue
            raise

KOKORO = None

def kokoro_engine():
    global KOKORO
    if KOKORO: return KOKORO
    import numpy as np
    from kokoro_onnx import Kokoro
    cfg = VOICE['kokoro']; d = os.environ.get('KOKORO_DIR', os.path.join(HERE, 'kokoro'))
    model, vbin = os.path.join(d, 'model_quantized.onnx'), os.path.join(d, cfg['voice'] + '.bin')
    for f, want in ((model, cfg['model_sha256']), (vbin, cfg['voice_sha256'])):
        if not os.path.exists(f): raise SystemExit('Missing %s: see the setup steps at the top of narrate.py' % f)
        if hashlib.sha256(open(f, 'rb').read()).hexdigest() != want: raise SystemExit('%s is not the official file (sha256 differs)' % f)
    npz = os.path.join(tempfile.mkdtemp(), 'voices.npz')
    np.savez(npz, **{cfg['voice']: np.fromfile(vbin, dtype=np.float32).reshape(-1, 1, 256)})
    KOKORO = Kokoro(model, npz)
    return KOKORO

def voice_kokoro(text, out):
    import soundfile as sf
    cfg = VOICE['kokoro']
    a, sr = kokoro_engine().create(re.sub(r',\s*([,.?!:;])', r'\1', re.sub(r'\s*~+\s*', ', ', text)).strip(' ,'), voice=cfg['voice'], speed=cfg['speed'], lang=cfg['lang'])
    with tempfile.TemporaryDirectory() as d:
        w = os.path.join(d, 'a.wav'); sf.write(w, a, sr)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-af', 'loudnorm=I=%d:TP=-1.5:LRA=11' % cfg['loudness_lufs'],
                        '-ar', '24000', '-ac', '1', '-b:a', '32k', out], check=True)
    return os.path.getsize(out)

def main():
    if len(sys.argv) < 2: raise SystemExit(__doc__)
    mod = sys.argv[1]; redo = '--redo' in sys.argv
    src = os.path.join(ROOT, 'modules', mod + '.js')
    lines = json.loads(subprocess.check_output(['node', '-e', EXTRACT, src]).decode())
    if '--list' in sys.argv:
        for l, t in lines: print(fnv(l), t if t == l else l + '  ->  ' + t)
        return
    out = audio_dir(mod); os.makedirs(out, exist_ok=True)
    want = {fnv(l): t for l, t in lines if t.replace("~", "").strip(" ,")}
    eleven = '--eleven' in sys.argv or VOICE.get('engine') != 'kokoro'
    speak = voice if eleven else voice_kokoro
    made = chars = 0
    for k, l in want.items():
        f = os.path.join(out, k + '.mp3')
        if os.path.exists(f) and not redo: continue
        n = speak(l, f); made += 1; chars += len(l); print('voiced', k, n, 'bytes:', l[:70])
    gone = [f for f in os.listdir(out) if f.endswith('.mp3') and f[:-4] not in want]
    for f in gone: os.remove(os.path.join(out, f))
    json.dump({'voice': VOICE['voice_name'] if eleven else VOICE['kokoro']['voice_name'], 'lines': want}, open(os.path.join(out, 'manifest.json'), 'w'), indent=1, ensure_ascii=False)
    print('%d lines, %d new clips (%d characters), %d removed' % (len(want), made, chars, len(gone)))

if __name__ == '__main__':
    main()
