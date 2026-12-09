# -*- coding: utf-8 -*-
import os, subprocess
CSS = """/* tabs-side-scroll-f108: القايمة الجانبية بتاخد السكرول بتاعها لوحدها */
.tabs.side{overflow-y:auto;overflow-x:hidden;max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px);overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;scrollbar-width:thin;scrollbar-color:rgba(91,107,140,.45) transparent;padding-inline-end:4px}
.tabs.side::-webkit-scrollbar{width:6px}
.tabs.side::-webkit-scrollbar-track{background:transparent}
.tabs.side::-webkit-scrollbar-thumb{background:rgba(91,107,140,.4);border-radius:99px}
.tabs.side::-webkit-scrollbar-thumb:hover{background:rgba(91,107,140,.7)}
@media (max-width:899px){.tabs.side{max-height:calc(100vh - 60px);max-height:calc(100dvh - 60px)}}"""
p = 'index.html'
s = open(p, encoding='utf-8').read()
if 'tabs-side-scroll-f108' in s:
    raise SystemExit('already patched')
i = s.find('</style>')
if i < 0:
    raise SystemExit('style end not found')
s = s[:i] + CSS + s[i:]
s = s.replace("const BUILD='f107'", "const BUILD='f108'")
if "const BUILD='f108'" not in s:
    raise SystemExit('BUILD bump failed')
open(p, 'w', encoding='utf-8').write(s)

def run(*a):
    subprocess.run(a, check=True)

tok = os.environ['GH_TOKEN']
url = 'https://x-access-token:%s@github.com/assmhamza/assmhamza.github.io.git' % tok
run('git', 'config', 'user.email', 'assmhamza@users.noreply.github.com')
run('git', 'config', 'user.name', 'assmhamza')
run('git', 'add', 'index.html')
run('git', 'commit', '-m', 'fix: sidebar scrolls on its own (f108)')
run('git', 'push', url, 'HEAD:main')
for f in ('patch_nav8.py', 'pub.yml', '.github/workflows/pub.yml'):
    if os.path.exists(f):
        os.remove(f)
run('git', 'add', '-A')
run('git', 'commit', '-m', 'chore: remove publish helper (f108)')
run('git', 'push', url, 'HEAD:main')
