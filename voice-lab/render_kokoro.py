"""Render the voice-lab lines with Kokoro-82M (open source, Apache-2.0) offline, following the prosody director's plan.

    node voice-lab/plans.js > voice-lab/plans.json          # director plans for every line (shared with the browser)
    python voice-lab/render_kokoro.py MODEL.onnx VOICES.npz  # writes voice-lab/kokoro/<id>.<variant>.mp3

Variants per line:
    plain     one pass of the whole line, '~' read as a comma (what a naive Kokoro swap would sound like)
    heart     director plan, voice af_heart: each phrase rendered at its mood's speed, a small pitch shift for mood,
              and exact silences spliced in for '~' / '~~' (Kokoro has no SSML <break>)
    bella     the same plan with voice af_bella (closest in character to the ElevenLabs "Bella" voice)
Emphasis (*word*) is not performed by Kokoro here: splitting a phrase at a stressed word makes it choppy.
"""
import json, os, subprocess, sys, tempfile
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'kokoro')
SR = 24000
TAIL = 0.15            # ElevenLabs gaps measure about pause + 0.15-0.2 s; keep the same feel
PITCH_SCALE = 0.5      # Kokoro already intones questions and praise itself, so use half the browser's pitch moves


def trim(a, db=-42):
    """Cut leading/trailing near-silence so the gaps we add are the gaps you hear."""
    fr = 240
    n = len(a) // fr * fr
    if n == 0: return a
    rms = np.sqrt((a[:n].reshape(-1, fr) ** 2).mean(1))
    on = np.where(rms > rms.max() * 10 ** (db / 20))[0]
    if not len(on): return a
    return a[max(0, on[0] - 1) * fr:min(n, (on[-1] + 2) * fr)]


def pitch_shift(a, f):
    if abs(f - 1) < 0.005: return a
    with tempfile.TemporaryDirectory() as d:
        i, o = os.path.join(d, 'i.wav'), os.path.join(d, 'o.wav')
        sf.write(i, a, SR)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', i, '-af', 'rubberband=pitch=%.4f:formant=preserved' % f, o], check=True)
        b, _ = sf.read(o, dtype='float32')
    return b


def to_mp3(a, path):
    with tempfile.TemporaryDirectory() as d:
        w = os.path.join(d, 'a.wav'); sf.write(w, a, SR)
        # match the ElevenLabs clips: about -20 LUFS, 44.1 kHz mono 64 kbps
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-af', 'loudnorm=I=-20:TP=-1.5:LRA=11', '-ar', '44100',
                        '-ac', '1', '-b:a', '64k', path], check=True)


def render_plan(k, plan, voice):
    out = [np.zeros(int(0.1 * SR), np.float32)]
    for ph in plan['phrases']:
        a, _ = k.create(ph['plain'], voice=voice, speed=float(ph['rate']), lang='en-us')
        a = trim(a.astype(np.float32))
        a = pitch_shift(a, 1 + (ph['pitch'] - 1) * PITCH_SCALE)
        out.append(a)
        out.append(np.zeros(int((ph['gapAfter'] + (TAIL if ph['gapAfter'] else 0.04)) * SR), np.float32))
    out.append(np.zeros(int(0.15 * SR), np.float32))
    return np.concatenate(out)


def main():
    model, voices = sys.argv[1], sys.argv[2]
    k = Kokoro(model, voices)
    plans = json.load(open(os.path.join(HERE, 'plans.json')))
    os.makedirs(OUT, exist_ok=True)
    for p in plans:
        a, _ = k.create(p['text'].replace('~~', ',').replace('~', ','), voice='af_heart', speed=0.9, lang='en-us')
        to_mp3(a, os.path.join(OUT, p['id'] + '.plain.mp3'))
        for name, voice in (('heart', 'af_heart'), ('bella', 'af_bella')):
            to_mp3(render_plan(k, p['plan'], voice), os.path.join(OUT, '%s.%s.mp3' % (p['id'], name)))
        print('rendered', p['id'])


if __name__ == '__main__':
    main()
