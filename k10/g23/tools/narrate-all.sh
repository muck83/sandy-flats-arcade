#!/bin/sh
# Make any missing narration clips for every module in the catalog (existing clips are skipped).
# Run from k10/ after adding or editing lessons: sh g23/tools/narrate-all.sh (offline Kokoro voice; see CLAUDE.md "Narration")
cd "$(dirname "$0")/../.." || exit 1
for id in $(node -e "global.window={};eval(require('fs').readFileSync('g23/catalog.js','utf8'));console.log(window.G23_BUILT.map(b=>b.id).join(' '))"); do
  echo "== $id"; python3 g23/tools/narrate.py "$id" || echo "   (failed: $id)"
done
