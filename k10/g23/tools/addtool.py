"""Load a shared component (g23/<name>.js and .css) on every page that runs or shows modules.
Usage: python3 g23/tools/addtool.py vline"""
import re, sys
name = sys.argv[1]; V = '20261205a'
for p in ['g23.html', 'g23-teach.html', 'g23-report.html', 'g23-warmup.html']:
    s = open(p).read()
    if 'g23/' + name + '.js' in s: continue
    js = re.findall(r'<script src="g23/(?:bar|arrays|measure)\.js\?v=[^"]+"></script>', s)
    css = re.findall(r'<link rel="stylesheet" href="g23/(?:bar|arrays|g23)\.css\?v=[^"]+">', s)
    s = s.replace(js[-1], js[-1] + '\n<script src="g23/%s.js?v=%s"></script>' % (name, V), 1)
    s = s.replace(css[-1], css[-1] + '\n<link rel="stylesheet" href="g23/%s.css?v=%s">' % (name, V), 1)
    open(p, 'w').write(s); print('added to', p)
