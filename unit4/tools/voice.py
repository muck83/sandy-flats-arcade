#!/usr/bin/env python3
"""Voices a Unit 4 video script with Kokoro: python voice.py ../l1 --model DIR
Reads l1/script.js, writes l1/voice/<id>.mp3 and l1/voice.js (each clip's length in seconds).
Only lines whose words changed are voiced again. Needs: pip install kokoro-onnx soundfile, node, ffmpeg, and the files
kokoro-v1.0.onnx and voices-v1.0.bin (github.com/thewh1teagle/kokoro-onnx, release model-files-v1.0) in DIR."""
import argparse, hashlib, json, os, re, subprocess, tempfile
import soundfile as sf
from kokoro_onnx import Kokoro
# How to say a word the voice gets wrong, in phonetic letters. Captions are not changed.
SAY = {'riyals': 'ɹiːjˈɑːlz', 'riyal': 'ɹiːjˈɑːl'}
def sounds(k, words):
    """The line as phonetic letters, with the words in SAY said our way."""
    out = k.tokenizer.phonemize(words, 'en-us')
    for w, p in SAY.items():
        out = re.sub(r'(?<!\S)' + re.escape(k.tokenizer.phonemize(w, 'en-us').strip()) + r'(?=[\s.,?!]|$)', p, out)
    return out
ap = argparse.ArgumentParser()
ap.add_argument('lesson'); ap.add_argument('--model', required=True)
ap.add_argument('--voice', default='af_heart'); ap.add_argument('--speed', type=float, default=0.95)
a = ap.parse_args()
js = "global.window={};const s=require(process.argv[1]);console.log(JSON.stringify(s.flatMap(c=>c.lines)))"
lines = json.loads(subprocess.check_output(['node', '-e', js, os.path.abspath(a.lesson + '/script.js')]))
out, man = a.lesson + '/voice', a.lesson + '/voice.js'
os.makedirs(out, exist_ok=True)
old = {}
if os.path.exists(man):
    old = json.loads(open(man).read().split('=', 1)[1].rstrip().rstrip(';'))
k, new = None, {}
for id_, cap, say, *_ in lines:
    words = say or cap
    own = [w for w in SAY if re.search(rf'\b{w}\b', words)]
    h = hashlib.sha1((f'{words}|{a.voice}|{a.speed}' + ''.join('|' + SAY[w] for w in own)).encode()).hexdigest()[:10]
    f = f'{out}/{id_}.mp3'
    if old.get(id_, {}).get('h') == h and os.path.exists(f):
        new[id_] = old[id_]; continue
    k = k or Kokoro(a.model + '/kokoro-v1.0.onnx', a.model + '/voices-v1.0.bin')
    if own:
        ph = sounds(k, words)
        assert all(SAY[w] in ph for w in own), f'{id_}: could not place {own} in {ph}'
        x, sr = k.create(ph, voice=a.voice, speed=a.speed, is_phonemes=True)
    else:
        x, sr = k.create(words, voice=a.voice, speed=a.speed, lang='en-us')
    with tempfile.NamedTemporaryFile(suffix='.wav') as t:
        sf.write(t.name, x, sr)
        subprocess.check_call(['ffmpeg', '-y', '-v', 'error', '-i', t.name, '-ac', '1', '-b:a', '48k', f])
    new[id_] = {'d': round(len(x) / sr, 2), 'h': h}
    print(id_, new[id_]['d'])
for f in os.listdir(out):
    if f[:-4] not in new: os.remove(f'{out}/{f}')
open(man, 'w').write('window.U4_VOICE = ' + json.dumps(new) + ';\n')
print('total', round(sum(v['d'] for v in new.values()), 1), 's')
