# -*- coding: utf-8 -*-
import os, subprocess, sys

p = 'index.html'
s = open(p, encoding='utf-8').read()
if 'dailypts-f116' in s:
    raise SystemExit('already patched')

OLD1 = "${it.correct?'إجابة صح! +'+pt.per_correct+' نقطة':'إجابة غلط'}"
NEW1 = "${it.correct?(it.points>0?'إجابة صح! +'+it.points+' نقطة':'إجابة صح! اتحسب قبل كده'):'إجابة غلط'}"
OLD2 = "if(r.ok&&r.correct) toast('إجابة صح! +'+(r.points||0)+' نقطة');"
NEW2 = "if(r.ok&&r.correct) toast(r.points>0?'إجابة صح! +'+r.points+' نقطة':'إجابة صح! السؤال ده اتحسب قبل كده'); /* dailypts-f116 */"

for o in (OLD1, OLD2):
    if s.count(o) != 1:
        raise SystemExit('anchor count %d for %r' % (s.count(o), o[:45]))
s = s.replace(OLD1, NEW1).replace(OLD2, NEW2)
if s.count("const BUILD='f115'") != 1:
    raise SystemExit('build anchor count %d' % s.count("const BUILD='f115'"))
s = s.replace("const BUILD='f115'", "const BUILD='f116'")
if 'dailypts-f116' not in s or 'it.points>0' not in s:
    raise SystemExit('sanity failed')
open(p, 'w', encoding='utf-8').write(s)
print('patched chars', len(s))
if '--dry' in sys.argv:
    print('DRY RUN OK')
    raise SystemExit(0)

def run(*a):
    subprocess.run(a, check=True)

tok = os.environ['GH_TOKEN']
url = 'https://x-access-token:%s@github.com/assmhamza/assmhamza.github.io.git' % tok
run('git', 'config', 'user.email', 'assmhamza@users.noreply.github.com')
run('git', 'config', 'user.name', 'assmhamza')
run('git', 'add', 'index.html')
run('git', 'commit', '-m', 'fix: daily challenge card shows the real points from the server (f116)')
run('git', 'push', url, 'HEAD:main')
for f in ('patch_wa17.py', 'pub.yml', '.github/workflows/pub.yml'):
    if os.path.exists(f):
        os.remove(f)
run('git', 'add', '-A')
run('git', 'commit', '-m', 'chore: remove publish helper (f116)')
run('git', 'push', url, 'HEAD:main')
print('DONE')
