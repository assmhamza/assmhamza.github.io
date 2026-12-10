# -*- coding: utf-8 -*-
import os, subprocess, sys

p = 'index.html'
s = open(p, encoding='utf-8').read()
if 'dqltr-f117' in s:
    raise SystemExit('already patched')

HELPERS = r'''function dqIsAr(t){return /[\u0600-\u06FF]/.test(t||'');}
function dqLine(t){const ar=dqIsAr(t);return '<div style="white-space:pre-wrap;'+(ar?'direction:rtl;text-align:right':'direction:ltr;text-align:left')+'">'+esc(t||'')+'</div>';}
function dqText(t){return String(t==null?'':t).split('\n').map(dqLine).join('');}
function dqOpt(t){const ar=dqIsAr(t);return '<span style="display:inline-block;white-space:pre-wrap;'+(ar?'direction:rtl;text-align:right':'direction:ltr;text-align:left')+'">'+esc(t==null?'':t)+'</span>';} /* dqltr-f117 */
'''
ANCHOR = 'async function sDaily(body){'
if s.count(ANCHOR) != 1:
    raise SystemExit('sDaily anchor %d' % s.count(ANCHOR))
s = s.replace(ANCHOR, HELPERS + ANCHOR)

PAIRS = [
    ('<div style="white-space:pre-wrap;font-weight:700;margin:6px 0 12px">${esc(it.question)}</div>',
     '<div style="font-weight:700;margin:6px 0 12px">${dqText(it.question)}</div>'),
    ("${'أبجدهو'[j]||j+1}. ${esc(it.options[i])}</button>",
     "${'أبجدهو'[j]||j+1}. ${dqOpt(it.options[i])}</button>"),
    (">${'أبجدهو'[i]||i+1}. ${esc(o)}${ok?' ✔':''}</div>",
     ">${'أبجدهو'[i]||i+1}. ${dqOpt(o)}${ok?' ✔':''}</div>"),
]
for a, b in PAIRS:
    if s.count(a) != 1:
        raise SystemExit('anchor count %d for %r' % (s.count(a), a[:50]))
    s = s.replace(a, b)

if s.count("const BUILD='f116'") != 1:
    raise SystemExit('build anchor %d' % s.count("const BUILD='f116'"))
s = s.replace("const BUILD='f116'", "const BUILD='f117'")
if 'dqltr-f117' not in s or s.count('dqText(') < 2:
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
run('git', 'commit', '-m', 'feat: code lines in the daily challenge start left-to-right (f117)')
run('git', 'push', url, 'HEAD:main')
for f in ('patch_wa18.py', 'pub.yml', '.github/workflows/pub.yml'):
    if os.path.exists(f):
        os.remove(f)
run('git', 'add', '-A')
run('git', 'commit', '-m', 'chore: remove publish helper (f117)')
run('git', 'push', url, 'HEAD:main')
print('DONE')
