"""Voice every narrated line of a Grade 2-3 module with ElevenLabs.

    python3 g23/tools/narrate.py pv-bundle            # make clips that are missing
    python3 g23/tools/narrate.py pv-bundle --redo     # remake all clips (e.g. after changing the voice)
    python3 g23/tools/narrate.py pv-bundle --list     # just list the lines

Lines are found by loading the module with node and catching every G23.S(...) call. Each clip is saved as
g23/audio/<module>/<key>.mp3, where key is the same FNV-1a hash of the spoken text that the engine computes, so an
edited line gets a new clip and an unchanged line is never voiced twice. Clips no longer used are deleted.
Voice and settings: g23/tools/voice.json. The API key is supplied by the environment's proxy (or ELEVENLABS_API_KEY).
"""
import json, os, re, subprocess, sys, time, urllib.request, urllib.error

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
VOICE = json.load(open(os.path.join(HERE, 'voice.json')))

EXTRACT = r"""
const fs = require('fs'); const lines = new Set();
global.window = global; global.G23 = { S: (c, s) => { const t = s ? c + '¦' + s : c; lines.add(s || c); return t; }, module: () => {} };
const src = fs.readFileSync(process.argv[1], 'utf8');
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
console.log(JSON.stringify([...lines]));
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

def main():
    if len(sys.argv) < 2: raise SystemExit(__doc__)
    mod = sys.argv[1]; redo = '--redo' in sys.argv
    src = os.path.join(ROOT, 'modules', mod + '.js')
    lines = json.loads(subprocess.check_output(['node', '-e', EXTRACT, src]).decode())
    if '--list' in sys.argv:
        for l in lines: print(fnv(l), l)
        return
    out = os.path.join(ROOT, 'audio', mod); os.makedirs(out, exist_ok=True)
    want = {fnv(l): l for l in lines}
    made = chars = 0
    for k, l in want.items():
        f = os.path.join(out, k + '.mp3')
        if os.path.exists(f) and not redo: continue
        n = voice(l, f); made += 1; chars += len(l); print('voiced', k, n, 'bytes:', l[:70])
    gone = [f for f in os.listdir(out) if f.endswith('.mp3') and f[:-4] not in want]
    for f in gone: os.remove(os.path.join(out, f))
    json.dump({'voice': VOICE['voice_name'], 'lines': want}, open(os.path.join(out, 'manifest.json'), 'w'), indent=1, ensure_ascii=False)
    print('%d lines, %d new clips (%d characters), %d removed' % (len(want), made, chars, len(gone)))

if __name__ == '__main__':
    main()
