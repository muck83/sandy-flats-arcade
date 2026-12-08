# K–10 conceptual maths platform: how to work here

Static site, no build step. Plain HTML, CSS and ES5-style JavaScript, served by GitHub Pages at `…/sandy-flats-arcade/k10/`. The data stays in the browser (`localStorage`). There are no accounts yet.

**Start each session with `NEXT.md`:** what's done, what's in progress, and the backlog in order.

## Layout
| Path | What |
|---|---|
| `g23.html` | student sign-in, home page and lesson runner (`?m=<module>&mode=adaptive\|introduce\|practice\|assess`) |
| `g23-practice.html` | Practice to 100 (`?mod=<module>` lists the skills, `?s=<skill>` runs one) |
| `g23-teach.html` | teacher dashboard: Today, Classes (understanding grid and practice grid), Curriculum, Live, Evidence, Assessments, Studio |
| `g23-report.html`, `g23-warmup.html` | assignment report; projector warm-ups |
| `g23/engine.js` | the lesson engine: parts, screen kinds, adaptive routing, the misconception detective, evidence, the no-scroll layout, the double-click guard |
| `g23/catalog.js` | `G23_BUILT` (every lesson module) and `G23_PRACTICE` (every practice skill). This is the source of truth for what exists. |
| `g23/store.js`, `g23/seed.js` | storage and the demo classes `DEMO2` to `DEMO10` with invented students |
| `g23/evidence.js`, `g23/dash.js` | evidence model; teacher dashboard views |
| `g23/<tool>.js` + `.css` | manipulatives, one per file, each exposing `G23Tools.<name>`, a pure `state()` and a still `G23Fig.<name>`; there is a test page in `g23/dev/<name>-test.html` |
| `g23/modules/<id>.js` | one lesson module per file. Shared helpers live in `g23/modules/_*.js`. |
| `g23/practice.js`, `g23/whiteboard.js` | Practice to 100 runner (scoring, question contract, the whiteboard opening after two misses); whiteboard player |
| `g23/practice/<module>/` | `_kit.js` (generators, tags, tips, whiteboards) plus one file per skill |
| `g23/tools/` | checks and helpers (below) |
| `curriculum/grade2-3/` | Grade 2–3 curriculum map, IXL crosswalk (codes only), demo guide, teacher guide, lesson↔practice proposal |
| `curriculum/k10/` | research brief, flagship build brief, build-out plan, overview |

The `g23` prefix is historical (the platform began as Grades 2–3). It now covers Grades 2–10.

## Checks: run them before every commit that touches content
```
sh g23/tools/check-all.sh          # every lesson answer and every practice skill
sh g23/tools/check-all.sh walk     # plus browser walks of the flagships at laptop and phone size
node g23/tools/validate.js <module>                      # one lesson
node g23/tools/validate-practice.js <module|skill> 1500  # one practice module or skill
node g23/tools/serve.js 8766 node g23/tools/walk.js <module> <mode> <out-dir> <student-id>
G23_VP=390x844 …    # phone size     G23_TAG=<misconception> …   # miss on purpose with that tag
```
- `serve.js` serves this folder only while the command runs. Background `python3 -m http.server` is sometimes blocked by the permission check.
- Each student id belongs to a class in `g23/store.js`: `d01`… (DEMO2), `e01`… (DEMO3), `g401`… (DEMO4), up to `g1001`… (DEMO10).
- A walk must end with `errors: []`, no STUCK and 0 scrolling screens. "missing clips" only means narration isn't generated yet (see Narration below).
- Playwright and Chromium are pre-installed in cloud sessions: `require('playwright')`.

## Building
- **A new lesson module** (with its practice skills and whiteboards): follow `curriculum/k10/FLAGSHIP-BRIEF.md` exactly, and the topic's section of `curriculum/k10/MANIPULATIVES-RESEARCH.md`. Add a research section first if the topic has none.
- **The best models to copy:**
  - lesson: `g23/modules/sub-2d.js` (Grade 2), or `g8-slope.js` and `g9-equations.js` (older grades);
  - practice: `g23/practice/sub-2d/` (`tens.js` numeric, `check.js` choice, `line.js` picture);
  - tools: `cgrid.js`, `algtiles.js`, `counters.js`.
- **The manipulative contract:**
  - every move writes the matching symbols live;
  - `state()` for the validator;
  - a still picture;
  - keyboard access;
  - 44 px touch targets;
  - no scrolling at 390x844.
- **Help on request:** independent `choose` and `dial` screens get `peek` ("👀 Show me a picture"). A right answer after peeking is recorded with `peeks` and doesn't count as independent. Practice questions can put a reveal button inside `fig.node`, and `explain.fig` shows the model after a miss.
- **Grade 6 and up** get `body.g23-older` (a calmer look) automatically. Write in a tone that suits the age.
- **Negative answers:** `dial: { signed: true }` in lessons, `q.signed = true` in practice.

## Narration (every lesson is voiced)
Every narrated line in a lesson plays a recorded clip. If a clip is missing, the page falls back to the browser's voice. The clips are made offline by **Kokoro-82M**, an open-source voice that runs on the CPU and needs no API key or quota:
- voice `af_heart`, shown as "Kokoro Heart" in each `manifest.json`;
- speed 0.9;
- loudness -20 LUFS;
- mono MP3 at 24 kHz and 32 kbps.

ElevenLabs is no longer used. Settings, and the sha256 of the model files, are in `g23/tools/voice.json`.

**Where the clips live:** not in this repository. They are in two separate audio repositories, each published as its own GitHub Pages site, because one Pages site is limited to 1 GB:

| Repository | Grades | Served from |
|---|---|---|
| `muck83/sandy-flats-audio-g2-5` | 2–5 | `https://muck83.github.io/sandy-flats-audio-g2-5/<module>/<key>.mp3` |
| `muck83/sandy-flats-audio-g6-10` | 6–10 | `https://muck83.github.io/sandy-flats-audio-g6-10/<module>/<key>.mp3` |

- The module's `grade` in `g23/catalog.js` decides the repository. `G23.clipUrl` in `engine.js` and `narrate.py` use the same rule, so a new module must be in the catalog before it is narrated.
- To test with clips from somewhere else, set `window.G23_AUDIO_BASE` to a base address ending in `/`.
- When a whole repository is re-voiced, reset its history (one fresh commit, force-pushed) so old clips don't pile up toward the 1 GB limit. Ask the teacher first.

**Writing narrated lines** (in `g23/modules/<id>.js`):
- Wrap every line the student hears in `S('caption')`. If the screen text and the spoken words should differ, use `S('caption', 'spoken')`. Spell out symbols in the spoken text: "3 × 4" is spoken as "3 times 4", and "x²" as "x squared".
- `~` is a short pause and `~~` a longer one. Kokoro reads both as a comma.
- Fractions in spoken text are fine as `{{frac:N|D}}` tokens. In an `autoFrac` module, plain 3/4 is fine too. The narrator reads them as words, as the browser voice does: "3 quarters", "x plus 3, over x plus 5". A plain slash outside an `autoFrac` module is read as "slash", so write fractions as words or tokens there.
- Keep literal `S('…')` lines in the module itself, not in the shared `_*.js` files. The narrator scans the module's source for lines that only run after a mistake.
- Each clip is named by a hash of the line's text. An edited line therefore gets a new clip, and the old clip is deleted on the next run.

**Making the clips:** clone both audio repositories next to the main repository once per session (`narrate.py` says so if one is missing):
```
git clone --depth 1 https://github.com/muck83/sandy-flats-audio-g2-5 ../../sandy-flats-audio-g2-5
git clone --depth 1 https://github.com/muck83/sandy-flats-audio-g6-10 ../../sandy-flats-audio-g6-10
```
Then, after adding or editing a lesson, run from `k10/`:
```
python3 g23/tools/narrate.py <module>          # voice new or changed lines only
python3 g23/tools/narrate.py <module> --list   # check what will be spoken (fractions show as "line  ->  spoken")
sh g23/tools/narrate-all.sh                    # every module in the catalog
```
- Each line takes about 1 to 2 seconds. A new module is a few minutes of work, with no tokens spent.
- Commit and push the module's folder in the audio repository (clips plus `manifest.json`) to its `main` branch, only after the module's run has finished. Pages publishes it within a minute or two.
- Push the audio before, or together with, the lesson change in this repository. Until a clip is live, the page uses the browser voice for that line.
- Afterwards, a walk should show `missing clips: 0`. Walks fetch clips from `muck83.github.io`, so that host must be reachable.
- Use `--redo` only after changing the voice settings: it remakes every clip in the module.

**One-time setup in a new session** (the model files are git-ignored):
```
pip install kokoro-onnx soundfile        # ffmpeg must be on the PATH
mkdir -p g23/tools/kokoro && cd g23/tools/kokoro
curl -LO https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/onnx/model_quantized.onnx
curl -LO https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/voices/af_heart.bin
```
- `narrate.py` refuses to run if either file's sha256 doesn't match `voice.json`, so only the official files are used.
- In a cloud session, huggingface.co redirects the download to a CDN host. If that host is blocked, ask for it to be allowed.

## Working with parallel helpers (how the Grade 4–10 work was built)
- Up to about 7 builders at once, one per module. Each owns only its own files.
- Shared files (`g23/catalog.js` above the module's marker line, and the page `<script>`/`<link>` tags) are edited **only with the Edit tool**, which refuses stale writes. Never with sed, python or redirection.
- Helpers never edit:
  - `engine.js`, `practice.js`, `practice.css`, `whiteboard.js`, `base-ten.js`, `g23.css`, `store.js`, `seed.js`, `dash.js`;
  - anything in `g23/tools/`.
  
  They report the exact change they need, and the lead makes it.
- The lead reviews every report: runs both validators and walks, reads screenshots, then commits. Snapshot commits of unfinished work are fine.
- Screenshots go in the session scratch folder, never in the repo.

## Known gaps
See `NEXT.md` and `curriculum/k10/README.md`. In short:
- real-device and VoiceOver testing;
- a few misconception paths only checked by the validator;
- the lesson↔practice link decisions;
- shared storage for a pilot.
