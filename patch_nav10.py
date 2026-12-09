# -*- coding: utf-8 -*-
import os, subprocess
CSS = """/* sotw-grid-f110: نجم الأسبوع ٤ طلاب في شبكة ٢×٢ */
.sotw-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:16px}
.sotw-grid.g1{grid-template-columns:1fr}
.sotw-grid.g3>*:last-child{grid-column:1/-1}
.sotw-grid .sotw{margin-bottom:0;padding:11px 11px 9px;border-radius:16px;height:100%}
.sotw-grid .sotw .tr{width:34px;height:34px}
.sotw-grid .sotw .tr svg{width:21px;height:21px}
.sotw-grid .sotw>.row{gap:8px!important;align-items:center!important}
.sotw-grid .sotw>.row>div>div:first-child{font-size:15px!important;line-height:1.3}
.sotw-grid .sotw>.row>div>div:last-child{font-size:10px!important;line-height:1.35}
.sotw-grid .sotw .win{margin-top:7px;padding:7px 9px;gap:6px;border-radius:12px}
.sotw-grid .sotw .win .grow{min-width:0!important;flex:1 1 auto;overflow-wrap:anywhere}
.sotw-grid .sotw .win b{font-size:13.5px;line-height:1.45;display:block}
.sotw-grid .sotw .win .grow>div{font-size:10px!important;line-height:1.4}
.sotw-grid .sotw .win>span{font-size:16px!important}
.sotw-grid .sotw .sp{display:none}
@media (max-width:430px){.sotw-grid{gap:8px}.sotw-grid .sotw{padding:9px 8px 7px}.sotw-grid .sotw .win b{font-size:12.5px}.sotw-grid .sotw>.row>div>div:first-child{font-size:13.5px!important}}"""
p = 'index.html'
s = open(p, encoding='utf-8').read()
if 'sotw-grid-f110' in s:
    raise SystemExit('already patched')
i = s.find('</style>')
if i < 0:
    raise SystemExit('no style end')
s = s[:i] + CSS + s[i:]
A = '  const w=d.winners||[];\n'
if s.count(A) != 1:
    raise SystemExit('A count %d' % s.count(A))
s = s.replace(A, '  const w=(d.winners||[]).slice().sort(function(a,b){ return ((b&&b.manual)?1:0)-((a&&a.manual)?1:0) || (((b&&b.points)||0)-((a&&a.points)||0)); }).slice(0,4);\n')
B = '  return w.map((x,idx)=>'
if s.count(B) != 1:
    raise SystemExit('B count %d' % s.count(B))
s = s.replace(B, '  return \'<div class="sotw-grid g\'+Math.min(w.length,4)+\'">\'+w.map((x,idx)=>')
C = "\u0647\u062f\u0641\u0643 \u0627\u0644\u0623\u0633\u0628\u0648\u0639\u064a.</div>'}</div>`).join('');"
if s.count(C) != 1:
    raise SystemExit('C count %d' % s.count(C))
s = s.replace(C, C[:-1] + "+'</div>';")
s = s.replace("const BUILD='f109'", "const BUILD='f110'")
if "const BUILD='f110'" not in s:
    raise SystemExit('BUILD bump failed')
open(p, 'w', encoding='utf-8').write(s)

def run(*a):
    subprocess.run(a, check=True)

tok = os.environ['GH_TOKEN']
url = 'https://x-access-token:%s@github.com/assmhamza/assmhamza.github.io.git' % tok
run('git', 'config', 'user.email', 'assmhamza@users.noreply.github.com')
run('git', 'config', 'user.name', 'assmhamza')
run('git', 'add', 'index.html')
run('git', 'commit', '-m', 'feat: star of the week shows up to four students in a 2x2 grid (f110)')
run('git', 'push', url, 'HEAD:main')
for f in ('patch_nav10.py', 'pub.yml', '.github/workflows/pub.yml'):
    if os.path.exists(f):
        os.remove(f)
run('git', 'add', '-A')
run('git', 'commit', '-m', 'chore: remove publish helper (f110)')
run('git', 'push', url, 'HEAD:main')
