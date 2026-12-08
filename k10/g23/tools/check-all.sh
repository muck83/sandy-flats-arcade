#!/bin/sh
# One command to check the whole Grades 2-10 platform.
#   sh g23/tools/check-all.sh          answers: every lesson (validate.js) and every practice skill (validate-practice.js)
#   sh g23/tools/check-all.sh walk     also plays every Grade 4-10 module and four Grade 2-3 modules in a browser
#   sh g23/tools/check-all.sh [walk] labels   also runs the figure-label checker on every practice skill (report only, slow)
# Exit code is non-zero if anything fails.
cd "$(dirname "$0")/../.." || exit 1
fail=0; n=0
# a time limit per step, so one stuck generator cannot hang the whole check (where `timeout` exists)
T=""; command -v timeout >/dev/null 2>&1 && T="timeout"
lim() { if [ -n "$T" ]; then timeout "$@"; else shift; "$@"; fi; }
for f in g23/modules/*.js; do
  m=$(basename "$f" .js); case $m in _*) continue;; esac; n=$((n+1))
  lim 60 node g23/tools/validate.js "$m" > /tmp/g23-check.txt 2>&1 || true
  grep -q "VALIDATION OK" /tmp/g23-check.txt || { echo "LESSON FAIL: $m"; tail -3 /tmp/g23-check.txt; fail=1; }
done
echo "lessons checked: $n"
lim 900 node g23/tools/validate-practice.js "" 200 > /tmp/g23-practice.txt 2>&1; tail -1 /tmp/g23-practice.txt; grep -q "PRACTICE CHECK OK" /tmp/g23-practice.txt || { grep FAIL /tmp/g23-practice.txt | head -20; fail=1; }
lim 60 node g23/tools/validate-review.js | tail -1 | tee /tmp/g23-review.txt; grep -q "REVIEW CHECK OK" /tmp/g23-review.txt || fail=1
if [ "$1" = "walk" ]; then
  out=${TMPDIR:-/tmp}/g23-walks; mkdir -p "$out"
  # module and a student in that grade's demo class (sids in g23/store.js)
  for pair in "pv-bundle d01" "sub-2d d01" "sub-1000 e01" "fr-compare e01" "g4-frac-equiv g401" "g4-place-value g401" "g4-mult g401" "g4-divide g402" "g4-frac-add g402" "g4-angles g403" "g5-frac-add g501" "g5-decimals g501" "g5-dec-add g501" "g5-frac-mult g502" "g5-volume g502" "g5-coord g503" "g5-frac-div g501" "g5-dec-mult g501" "g5-convert g502" "g5-lineplots g503" "g6-frac-div g602" "g6-ratios g601" "g7-integers g701" "g8-slope g801" "g9-equations g901" "g10-trig g1001" "g10-rat-graphs g1001" "g10-rat-expr g1002" "g10-rat-eq g1003"; do
    set -- $pair; [ -f "g23/modules/$1.js" ] || continue
    for vp in 1366x768 390x844; do
      r=$(G23_VP=$vp lim 600 node g23/tools/serve.js 8799 node g23/tools/walk.js "$1" adaptive "$out/$1-$vp" "$2" 2>&1 | grep -E "STUCK|scrolling screens|errors:" | tr '\n' ' ')
      echo "$1 $vp: $r"; echo "$r" | grep -qE "STUCK|errors: \[[^]]" && fail=1
      echo "$r" | grep -qE "scrolling screens \([0-9x]+\): [1-9]" && fail=1
    done
  done
fi
if [ "$1" = "labels" ] || [ "$2" = "labels" ]; then
  # figure labels: overlaps, labels on lines, outside the figure, floating (rules A, B, C, E). Report only for now: the count
  # of findings left is in NEXT.md; once it reaches 0, make this step fail on any finding.
  lim 7200 node g23/tools/serve.js 8798 node g23/tools/label-check.js all auto "${TMPDIR:-/tmp}/g23-labels" --rules=ABCE --no-shots --max=100000 > /tmp/g23-labels.txt 2>&1
  echo "label findings (A, B, C, E):"; tail -25 /tmp/g23-labels.txt
fi
[ $fail = 0 ] && echo "ALL CHECKS PASSED" || echo "SOME CHECKS FAILED"
exit $fail
