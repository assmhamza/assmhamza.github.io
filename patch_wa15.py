# -*- coding: utf-8 -*-
import os, subprocess

CSS = ('.wa{display:inline-flex;align-items:center;gap:6px;background:#e8f8ee;color:#11753c;border:1.5px solid #b7e6c9;'
       'border-radius:99px;padding:7px 14px;text-decoration:none;font-weight:700;font-size:13px;line-height:1.4;margin-top:10px}'
       '.wa b{color:#0f6b37;font-weight:800;letter-spacing:.3px}')
WA = ('<div style="margin-top:10px"><a class="wa" href="https://wa.me/201114982069" target="_blank" rel="noopener">'
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'
      '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>'
      '</svg> للتواصل على واتساب: <b dir="ltr">01114982069</b></a></div>')
F404_OLD = '<div class="foot">منصة البرمجة · مستر عاصم حمزة<br>مدرسة قطور الثانوية المشتركة</div>'
F404_NEW = ('<div class="foot">منصة البرمجة · مستر عاصم حمزة<br>مدرسة قطور الثانوية المشتركة'
            + WA + '</div>')

FILES = ['404.html', 'lessons/index.html'] + ['lessons/u%d.html' % i for i in range(1, 8)]

def patch(path):
    s = open(path, encoding='utf-8').read()
    if 'wa.me/201114982069' in s:
        print('skip (already has it):', path)
        return False
    if s.count('</style>') != 1:
        raise SystemExit('%s style count %d' % (path, s.count('</style>')))
    s = s.replace('</style>', CSS + '</style>')
    if path.endswith('404.html'):
        if s.count(F404_OLD) != 1:
            raise SystemExit('404 anchor count %d' % s.count(F404_OLD))
        s = s.replace(F404_OLD, F404_NEW)
    else:
        if s.count('</footer>') != 1:
            raise SystemExit('%s footer count %d' % (path, s.count('</footer>')))
        s = s.replace('</footer>', WA + '</footer>')
    open(path, 'w', encoding='utf-8').write(s)
    print('patched:', path)
    return True

changed = [p for p in FILES if patch(p)]
if not changed:
    raise SystemExit('nothing to patch')

def run(*a):
    subprocess.run(a, check=True)

tok = os.environ['GH_TOKEN']
url = 'https://x-access-token:%s@github.com/assmhamza/assmhamza.github.io.git' % tok
run('git', 'config', 'user.email', 'assmhamza@users.noreply.github.com')
run('git', 'config', 'user.name', 'assmhamza')
run('git', 'add', '-A')
run('git', 'commit', '-m', 'feat: whatsapp contact line in the footer of every public page')
run('git', 'push', url, 'HEAD:main')
for f in ('patch_wa15.py', 'pub.yml', '.github/workflows/pub.yml'):
    if os.path.exists(f):
        os.remove(f)
run('git', 'add', '-A')
run('git', 'commit', '-m', 'chore: remove publish helper (wa footer)')
run('git', 'push', url, 'HEAD:main')
print('DONE', changed)
