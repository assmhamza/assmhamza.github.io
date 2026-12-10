# -*- coding: utf-8 -*-
import os, subprocess

OLD = """        <div class="hint">${esc(s.group_name||'بدون شعبة')}${s.phone?' · '+esc(s.phone):''} · سجل ${L.fmtDateAr(s.created_at)}</div>"""
NEW = """        <div class="hint">${esc(s.group_name||'بدون شعبة')}${s.phone?' · '+esc(s.phone):''} · سجل ${L.fmtDateAr(s.created_at)}</div>
        ${s.invited_by?(function(){const _i=stCache.find(function(x){return x.id===s.invited_by;});return '<div class="hint" style="color:#6d28d9">'+ic('users',13)+' دعوة من: '+esc(_i?_i.name:'—')+'</div>';})():''}"""

p = 'index.html'
s = open(p, encoding='utf-8').read()
if 'دعوة من:' in s:
    raise SystemExit('already patched')
if s.count(OLD) != 1:
    raise SystemExit('anchor count %d' % s.count(OLD))
s = s.replace(OLD, NEW)
s = s.replace("const BUILD='f113'", "const BUILD='f114'")
if "const BUILD='f114'" not in s:
    raise SystemExit('BUILD bump failed')
open(p, 'w', encoding='utf-8').write(s)

def run(*a):
    subprocess.run(a, check=True)

tok = os.environ['GH_TOKEN']
url = 'https://x-access-token:%s@github.com/assmhamza/assmhamza.github.io.git' % tok
run('git', 'config', 'user.email', 'assmhamza@users.noreply.github.com')
run('git', 'config', 'user.name', 'assmhamza')
run('git', 'add', 'index.html')
run('git', 'commit', '-m', 'feat: teacher sees who invited whom in the student list (f114)')
run('git', 'push', url, 'HEAD:main')
for f in ('patch_nav14.py', 'pub.yml', '.github/workflows/pub.yml', 'patch_nav11.py'):
    if os.path.exists(f):
        os.remove(f)
run('git', 'add', '-A')
run('git', 'commit', '-m', 'chore: remove publish helpers (f114)')
run('git', 'push', url, 'HEAD:main')
