"""Print a Markdown table of every module in g23/catalog.js with its grade, standard and narration status.
Usage: python3 g23/tools/status.py"""
import json, os, re, subprocess
ids = subprocess.check_output(['node', '-e', "global.window={};eval(require('fs').readFileSync('g23/catalog.js','utf8'));console.log(JSON.stringify(window.G23_BUILT))"])
rows = json.loads(ids)
# clips are in the audio repositories cloned next to the main one (see "Narration" in k10/CLAUDE.md)
BASE = os.environ.get('G23_AUDIO_DIR') or os.path.join('..', '..')
def narr(i, grade):
    d = os.path.join(BASE, 'sandy-flats-audio-' + ('g6-10' if int(grade or 2) >= 6 else 'g2-5'), i)
    if not os.path.isdir(d): return 'needs narration'
    n = len([f for f in os.listdir(d) if f.endswith('.mp3')])
    m = os.path.join(d, 'manifest.json')
    if os.path.exists(m):
        try:
            want = len(json.load(open(m)).get('lines', {}))
            return 'narrated' if n >= want else 'partly narrated (%d of %d)' % (n, want)
        except Exception: pass
    return 'partly narrated (%d clips)' % n if n else 'needs narration'
print('| Module | Title | Grade | Standard | Narration |\n|---|---|---|---|---|')
for b in rows: print('| `%s` | %s | %s | %s | %s |' % (b['id'], b['title'], b.get('grade', ''), b.get('standard', ''), narr(b['id'], b.get('grade'))))
print('\n%d modules' % len(rows))
