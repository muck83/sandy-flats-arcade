"""Add or update a catalog line in g23/catalog.js.
Usage: python3 g23/tools/addmod.py "<js object literal>"   (an existing id is replaced in place)"""
import re, sys
line = sys.argv[1].strip().rstrip(',')
mid = re.search(r"id:\s*'([^']+)'", line).group(1)
p = 'g23/catalog.js'; s = open(p).read()
m = re.search(r"\{ id: '" + re.escape(mid) + r"',[^\n]*\}", s)
if m: s = s[:m.start()] + line + s[m.end():]
else:
    i = s.rindex('}'); j = s.index(']', i)
    s = s[:i + 1] + ',\n  ' + line + s[i + 1:j].rstrip() + s[j:]
open(p, 'w').write(s); print(('updated ' if m else 'added ') + mid)
