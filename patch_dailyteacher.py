import re, os, base64, subprocess, sys, json

ROOT = os.getcwd()
SRC = os.path.join(ROOT, 'index.html')
s = open(SRC, encoding='utf-8').read()
before = len(s.encode())
print('index.html before:', before)

if 'src="app.js"' in s:
    print('already split, nothing to do')
    sys.exit(0)

# 1. inline supabase-js -> vendor.js
m = re.search(r'<script>((?:(?!</script>).)*?supabase\.js)(.*?)</script>', s, re.S)
assert m, 'supabase block not found'
body_end = s.index('</script>', m.start())
vendor = s[s.index('>', m.start()) + 1:body_end]
open(os.path.join(ROOT, 'vendor.js'), 'w', encoding='utf-8').write(vendor)
s = s[:m.start()] + '<script src="vendor.js"></script>' + s[body_end + len('</script>'):]

# 2. main stylesheet -> app.css (fonts pulled out to real files)
m = re.search(r'<style>(.*?)</style>', s, re.S)
assert m, 'style block not found'
css = m.group(1)
s = s[:m.start()] + '<link rel="stylesheet" href="app.css">' + s[m.end():]

os.makedirs(os.path.join(ROOT, 'fonts'), exist_ok=True)
count = [0]
def repl_font(mm):
    fmt, b64 = mm.group(1), mm.group(2)
    count[0] += 1
    ext = 'woff2' if fmt == 'woff2' else ('woff' if fmt == 'woff' else 'ttf')
    name = 'f%d.%s' % (count[0], ext)
    open(os.path.join(ROOT, 'fonts', name), 'wb').write(base64.b64decode(b64))
    return 'url(/fonts/%s)' % name

css = re.sub(r'url\(data:font/(woff2|woff|ttf|opentype);base64,([A-Za-z0-9+/=]+)\)', repl_font, css)
open(os.path.join(ROOT, 'app.css'), 'w', encoding='utf-8').write(css)

# 3. biggest inline script -> app.js
cands = []
for mm in re.finditer(r'<script>', s):
    e = s.index('</script>', mm.end())
    cands.append((mm.start(), mm.end(), e, e - mm.end()))
cands.sort(key=lambda x: -x[3])
start, body_start, body_end, size = cands[0]
assert size > 500000, size
open(os.path.join(ROOT, 'app.js'), 'w', encoding='utf-8').write(s[body_start:body_end])
s = s[:start] + '<script src="app.js"></script>' + s[body_end + len('</script>'):]

# 4. google fonts (question-editor families only) -> async
m = re.search(r'<link href="(https://fonts\.googleapis\.com/css2\?[^"]*)" rel="stylesheet">', s)
if m:
    s = s[:m.start()] + '<link href="%s" rel="stylesheet" media="print" onload="this.media=\'all\'">' % m.group(1) + s[m.end():]

open(SRC, 'w', encoding='utf-8').write(s)
print('index.html after:', len(s.encode()), 'fonts extracted:', count[0])
print('app.css', os.path.getsize(os.path.join(ROOT, 'app.css')), 'app.js', os.path.getsize(os.path.join(ROOT, 'app.js')), 'vendor.js', os.path.getsize(os.path.join(ROOT, 'vendor.js')))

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
run('git', 'commit', '-m', 'perf: split inline CSS/JS into cacheable files, fonts to files, async google fonts')
run('git', 'push')
