# -*- coding: utf-8 -*-
import os, subprocess
REPS = [
    ("k===1?'النجم الأول':'النجم التاني'", "(['النجم الأول','النجم التاني','النجم الثالث','النجم الرابع'][k-1]||'نجم')"),
    ('${slotBlock(g,gi,1)}${slotBlock(g,gi,2)}', '${slotBlock(g,gi,1)}${slotBlock(g,gi,2)}${slotBlock(g,gi,3)}${slotBlock(g,gi,4)}'),
    ("const any=mm[g+'|1']||mm[g+'|2'];", "const any=mm[g+'|1']||mm[g+'|2']||mm[g+'|3']||mm[g+'|4'];"),
    ('مسح الاتنين والرجوع للتلقائي', 'مسح الكل والرجوع للتلقائي'),
    ('تقدر تختار لحد طالبين في كل مسار', 'تقدر تختار لحد ٤ طلاب في كل مسار'),
    ('(أو اختيارك لحد طالبين في المسار)', '(أو اختيارك لحد ٤ طلاب في المسار)'),
    ('الطالب ده مختار بالفعل في الخانة التانية', 'الطالب ده مختار بالفعل في خانة تانية'),
]
p = 'index.html'
s = open(p, encoding='utf-8').read()
if 'sotw-picks-4-f111' in s:
    raise SystemExit('already patched')
for a, b in REPS:
    if s.count(a) != 1:
        raise SystemExit('anchor count %d for %r' % (s.count(a), a[:40]))
    s = s.replace(a, b)
s = s.replace("const BUILD='f110'", "const BUILD='f111'")
if "const BUILD='f111'" not in s:
    raise SystemExit('BUILD bump failed')
open(p, 'w', encoding='utf-8').write(s)

def run(*a):
    subprocess.run(a, check=True)

tok = os.environ['GH_TOKEN']
url = 'https://x-access-token:%s@github.com/assmhamza/assmhamza.github.io.git' % tok
run('git', 'config', 'user.email', 'assmhamza@users.noreply.github.com')
run('git', 'config', 'user.name', 'assmhamza')
run('git', 'add', 'index.html')
run('git', 'commit', '-m', 'feat: teacher can pick up to four star-of-the-week students (f111)')
run('git', 'push', url, 'HEAD:main')
for f in ('patch_nav11.py', 'pub.yml', '.github/workflows/pub.yml'):
    if os.path.exists(f):
        os.remove(f)
run('git', 'add', '-A')
run('git', 'commit', '-m', 'chore: remove publish helper (f111)')
run('git', 'push', url, 'HEAD:main')
