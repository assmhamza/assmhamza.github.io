import os, subprocess, sys

ROOT = os.getcwd()
p = os.path.join(ROOT, 'app.js')
s = open(p, encoding='utf-8').read()

OLD = "grade:'الصف الثاني الثانوي'"
NEW = "grade:'تانية بكالوريا'"

n = s.count(OLD)
print('occurrences of default grade:', n)
if n != 1:
    print('ABORT: expected exactly 1')
    sys.exit(1)
s = s.replace(OLD, NEW)
open(p, 'w', encoding='utf-8').write(s)
print('app.js patched, bytes:', os.path.getsize(p))
print('contains new default:', NEW in s)

if os.environ.get('NOGIT'):
    print('NOGIT set')
    sys.exit(0)

me = os.path.abspath(__file__)
if os.path.exists(me):
    os.remove(me)

def run(*a):
    r = subprocess.run(list(a), capture_output=True, text=True)
    print(' '.join(a), '->', r.returncode, (r.stdout or '').strip()[-160:], (r.stderr or '').strip()[-240:])

run('git', 'config', 'user.email', 'actions@users.noreply.github.com')
run('git', 'config', 'user.name', 'assmhamza')
run('git', 'add', '-A')
run('git', 'commit', '-m', 'content: hero grade line says تانية بكالوريا')
run('git', 'push')
