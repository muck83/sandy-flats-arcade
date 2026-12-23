#!/usr/bin/env python3
"""Voices a Unit 4 video script with Kokoro: python voice.py ../l1 --model DIR
Reads l1/script.js and l1/cut.js (lib/cut.js says which words each video uses), writes l1/voice/<id>.mp3 and l1/voice.js (each clip's length in seconds).
Only lines whose words changed are voiced again. Needs: pip install kokoro-onnx soundfile praat-parselmouth, node, ffmpeg, and the files
kokoro-v1.0.onnx and voices-v1.0.bin (github.com/thewh1teagle/kokoro-onnx, release model-files-v1.0) in DIR."""
import argparse, hashlib, json, os, re, subprocess, tempfile
import numpy as np, parselmouth, soundfile as sf
from parselmouth.praat import call
from kokoro_onnx import Kokoro
# How to say a word the voice gets wrong, in phonetic letters. Captions are not changed.
SAY = {'riyals': 'ɹiːjˈɑːlz', 'riyal': 'ɹiːjˈɑːl'}
def sounds(k, words):
    """The line as phonetic letters, with the words in SAY said our way."""
    out = k.tokenizer.phonemize(words, 'en-us')
    for w, p in SAY.items():
        out = re.sub(r'(?<!\S)' + re.escape(k.tokenizer.phonemize(w, 'en-us').strip()) + r'(?=[\s.,?!]|$)', p, out)
    return out
def ending(x, sr):
    """How far the last sound sits above (+) or below (-) the line's middle pitch, in semitones."""
    f = parselmouth.Sound(x.astype(float), sr).to_pitch(0.01, 120, 420).selected_array['frequency']
    f = f[f > 0]
    return 12 * np.log2(np.median(f[-8:]) / np.median(f)) if len(f) > 20 else 0
def ask(k, words, kind, voice, speed):
    """A question that sounds asked: say it a few ways, keep the one whose ending rises best, then lift the last
    third of a second the rest of the way (Praat overlap-add, so only the pitch changes)."""
    want = 5 if kind == 'up' else 2
    ph = sounds(k, words).rstrip('? ')
    takes = [k.create(ph + e, voice=voice, speed=v, is_phonemes=True) for v in (speed, speed - .06) for e in ('?', '?↗', '??')]
    x, sr = min(takes, key=lambda t: abs(want - ending(*t)))
    if want - ending(x, sr) > 1:
        snd = parselmouth.Sound(x.astype(float), sr); m = call(snd, 'To Manipulation', 0.01, 100, 450); pt = call(m, 'Extract pitch tier')
        pts = [(call(pt, 'Get time from index', i), call(pt, 'Get value at index', i)) for i in range(1, call(pt, 'Get number of points') + 1)]
        end = pts[-1][0]; mid = np.median([v for _, v in pts]); a = end - .34; base = np.interp(a, [t for t, _ in pts], [v for _, v in pts])
        call(pt, 'Remove points between', a, end + 1)
        for u in np.linspace(0, 1, 12):   # an even glide from where the voice is to the pitch we want
            call(pt, 'Add point', a + u * (end - a), base * (mid * 2 ** (want / 12) / base) ** (u ** 1.4))
        call([m, pt], 'Replace pitch tier'); x = call(m, 'Get resynthesis (overlap-add)').values[0]
    return np.clip(x, -1, 1), sr
ap = argparse.ArgumentParser()
ap.add_argument('lesson'); ap.add_argument('--model', required=True)
ap.add_argument('--voice', default='af_heart'); ap.add_argument('--speed', type=float, default=0.95)
a = ap.parse_args()
js = """global.window=global;const d=process.argv[1],fs=require('fs'),s=require(d+'/script.js'),C=require(process.argv[2]),c=fs.existsSync(d+'/cut.js')?require(d+'/cut.js'):null,o={};
(c?['core','more']:['core']).forEach(n=>{const P=C.pick(s,c,n);for(const i in P.use)o[P.clip[i]]=[P.clip[i],...P.use[i].slice(1)]});console.log(JSON.stringify(Object.values(o)))"""
lines = json.loads(subprocess.check_output(['node', '-e', js, os.path.abspath(a.lesson), os.path.abspath(os.path.dirname(__file__) + '/../lib/cut.js')]))
out, man = a.lesson + '/voice', a.lesson + '/voice.js'
os.makedirs(out, exist_ok=True)
old = {}
if os.path.exists(man):
    old = json.loads(open(man).read().split('=', 1)[1].rstrip().rstrip(';'))
k, new = None, {}
for id_, cap, say, gap, *q in lines:
    words, kind = say or cap, (q or [''])[0]
    own = [w for w in SAY if re.search(rf'\b{w}\b', words)]
    h = hashlib.sha1((f'{words}|{a.voice}|{a.speed}' + ''.join('|' + SAY[w] for w in own) + (f'|ask2 {kind}' if kind else '')).encode()).hexdigest()[:10]
    f = f'{out}/{id_}.mp3'
    if old.get(id_, {}).get('h') == h and os.path.exists(f):
        new[id_] = old[id_]; continue
    k = k or Kokoro(a.model + '/kokoro-v1.0.onnx', a.model + '/voices-v1.0.bin')
    if kind:
        x, sr = ask(k, words, kind, a.voice, a.speed)
    elif own:
        ph = sounds(k, words)
        assert all(SAY[w] in ph for w in own), f'{id_}: could not place {own} in {ph}'
        x, sr = k.create(ph, voice=a.voice, speed=a.speed, is_phonemes=True)
    else:
        x, sr = k.create(words, voice=a.voice, speed=a.speed, lang='en-us')
    with tempfile.NamedTemporaryFile(suffix='.wav') as t:
        sf.write(t.name, x, sr)
        subprocess.check_call(['ffmpeg', '-y', '-v', 'error', '-i', t.name, '-ac', '1', '-b:a', '48k', f])
    new[id_] = {'d': round(len(x) / sr, 2), 'h': h}
    print(id_, new[id_]['d'], f'ends {ending(x, sr):+.1f}' if kind else '')
for f in os.listdir(out):
    if f[:-4] not in new: os.remove(f'{out}/{f}')
open(man, 'w').write('window.U4_VOICE = ' + json.dumps(new) + ';\n')
print('total', round(sum(v['d'] for v in new.values()), 1), 's')
