import re, os, subprocess, sys

ROOT = os.getcwd()
p = os.path.join(ROOT, 'app.js')
s = open(p, encoding='utf-8').read()
before_bytes = os.path.getsize(p)

def span(text, start_marker):
    i = text.index(start_marker)
    j = text.index('[', i)
    depth = 0
    k = j
    while k < len(text):
        if text[k] == '[':
            depth += 1
        elif text[k] == ']':
            depth -= 1
            if depth == 0:
                break
        k += 1
    return j, k + 1

def key_of(it):
    m = re.match(r"\['([a-z]+)'", it)
    return m.group(1) if m else ''

def reorder(arr_text):
    items = re.findall(r"\[[^\[\]]*\]", arr_text)
    keys = [key_of(x) for x in items]
    if 'files' not in keys or 'oc' not in keys or 'exams' not in keys:
        return None, 'missing item'
    if keys.index('files') + 1 == keys.index('exams') and keys.index('oc') == keys.index('exams') + 1:
        return None, 'already ordered'
    files = [x for x in items if key_of(x) == 'files'][0]
    oc = [x for x in items if key_of(x) == 'oc'][0]
    rest = [x for x in items if key_of(x) not in ('files', 'oc')]
    out = []
    for x in rest:
        if key_of(x) == 'exams':
            out += [files, x, oc]
        else:
            out.append(x)
    return '[' + ','.join(out) + ']', 'reordered'

changed = 0
for marker, name in (("tabs=[['home','الرئيسية','home']", 'student'),
                     ("TTABS=[['home','الرئيسية','home']", 'teacher')):
    a, b = span(s, marker)
    new, status = reorder(s[a:b])
    print(name, '->', status)
    if new:
        s = s[:a] + new + s[b:]
        changed += 1

if not changed:
    print('nothing to change')
    sys.exit(0)

open(p, 'w', encoding='utf-8').write(s)
print('app.js', before_bytes, '->', os.path.getsize(p))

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
run('git', 'commit', '-m', 'menu: دروس المنهج قبل الاختبارات ثم مسابقة مفتوحة (طالب ومدرس)')
run('git', 'push')
