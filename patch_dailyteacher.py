import re, os, subprocess, sys, json

BASE = 'https://assmhamza.github.io'
SITE = 'منصة البرمجة — مستر عاصم حمزة'
GRADE = 'الصف الثاني بكالوريا — مسار الهندسة والبرمجة'
KW = 'برمجة تانية بكالوريا'
PATHS = 'مسار الهندسة والبرمجة'
ROOT = os.getcwd()
LES = os.path.join(ROOT, 'lessons')

def rd(p):
    return open(p, encoding='utf-8').read()

def wr(p, s):
    open(p, 'w', encoding='utf-8').write(s)

def esc(s):
    return s.replace('&', '&amp;').replace('"', '&quot;').replace('<', '&lt;').replace('>', '&gt;')

AR = '١٢٣٤٥٦٧٨٩'
def arnum(n):
    return ''.join(AR[int(d) - 1] if d != '0' else '٠' for d in str(n))

def strip_tags(s):
    return re.sub(r'<[^>]+>', '', s).strip()

def clip(s, n):
    s = s.strip()
    if len(s) <= n:
        return s
    cut = s[:n].rsplit(' ', 1)[0].rstrip('،,.:؛ ')
    return cut + '…'

def set_head(s, title, desc):
    s = re.sub(r'<title>.*?</title>', '<title>%s</title>' % esc(title), s, count=1, flags=re.S)
    s = re.sub(r'(<meta name="description" content=").*?(">)', lambda m: m.group(1) + esc(desc) + m.group(2), s, count=1, flags=re.S)
    s = re.sub(r'(<meta property="og:title" content=").*?(">)', lambda m: m.group(1) + esc(title) + m.group(2), s, count=1, flags=re.S)
    s = re.sub(r'(<meta property="og:description" content=").*?(">)', lambda m: m.group(1) + esc(desc) + m.group(2), s, count=1, flags=re.S)
    s = re.sub(r'(<meta name="twitter:title" content=").*?(">)', lambda m: m.group(1) + esc(title) + m.group(2), s, count=1, flags=re.S)
    s = re.sub(r'(<meta name="twitter:description" content=").*?(">)', lambda m: m.group(1) + esc(desc) + m.group(2), s, count=1, flags=re.S)
    return s

CARD = re.compile(r'<article class="card" id="l(\d+)"><h2><span class="n">[^<]*</span>(.*?)</h2><p>(.*?)</p><ul class="pts">(.*?)</ul></article>', re.S)

def parse_unit(s):
    h1 = strip_tags(re.search(r'<h1>(.*?)</h1>', s, re.S).group(1))
    cards = []
    for m in CARD.finditer(s):
        cards.append({'n': int(m.group(1)), 'title': strip_tags(m.group(2)),
                      'lead': strip_tags(m.group(3)),
                      'pts': [strip_tags(x) for x in re.findall(r'<li>(.*?)</li>', m.group(4), re.S)]})
    return h1, cards

units = [u for u in range(1, 20) if os.path.exists(os.path.join(LES, 'u%d.html' % u))]
data = {}
for u in units:
    h1, cards = parse_unit(rd(os.path.join(LES, 'u%d.html' % u)))
    data[u] = {'h1': h1, 'cards': cards}

# ---------- 1. lessons index ----------
ip = os.path.join(LES, 'index.html')
s = rd(ip)
idx_title = 'منهج برمجة تانية بكالوريا — دروس مسار الهندسة والبرمجة | مستر عاصم حمزة'
idx_desc = ('ملخصات دروس منهج برمجة تانية بكالوريا — مسار الهندسة والبرمجة — في ٧ وحدات: '
            'الذكاء الاصطناعي، الأمن السيبراني، تطبيقات الويب، البيانات، والتعلم الآلي، مع مستر عاصم حمزة.')
s2 = set_head(s, idx_title, idx_desc)
s2 = re.sub(r'<h1[^>]*>.*?</h1>', '<h1>منهج برمجة تانية بكالوريا — دروس مسار الهندسة والبرمجة</h1>', s2, count=1, flags=re.S)
wr(ip, s2)
print('index title:', idx_title, len(idx_title))
print('index desc len:', len(idx_desc))

# ---------- 2. unit pages ----------
for u in units:
    p = os.path.join(LES, 'u%d.html' % u)
    s = rd(p)
    ut = data[u]['h1']
    title = '%s — برمجة تانية بكالوريا' % ut
    head = 'دروس %s من منهج برمجة تانية بكالوريا — مسار الهندسة والبرمجة مع مستر عاصم حمزة: ' % ut
    picked, used = [], len(head)
    for c in data[u]['cards']:
        if used + len(c['title']) + 2 > 158:
            break
        picked.append(c['title'])
        used += len(c['title']) + 2
    desc = head + '، '.join(picked) + '.' if picked else head.rstrip(': ') + '.'
    wr(p, set_head(s, title, desc))
    print('u%d title (%d): %s' % (u, len(title), title))
    print('u%d desc  (%d): %s' % (u, len(desc), desc))

# ---------- 3. lesson pages ----------
tpl = rd(os.path.join(LES, 'u1.html'))
STYLE = re.search(r'<style>(.*?)</style>', tpl, re.S).group(1)
HEADER = re.search(r'(<header class="top">.*?</header>)', tpl, re.S).group(1)
FOOTER = re.search(r'(<footer>.*?</footer>)', tpl, re.S).group(1)

seq = []
for u in units:
    for c in data[u]['cards']:
        seq.append((u, c))
idx = {(u, c['n']): i for i, (u, c) in enumerate(seq)}

made = 0
for u, c in seq:
    slug = 'u%d-l%d.html' % (u, c['n'])
    ut = data[u]['h1']
    lt = c['title']
    title = '%s — برمجة تانية بكالوريا' % lt
    tail = ' — برمجة تانية بكالوريا، مسار الهندسة والبرمجة، مع مستر عاصم حمزة.'
    desc = clip(c['lead'], max(40, 160 - len(tail))) + tail
    url = '%s/lessons/%s' % (BASE, slug)
    i = idx[(u, c['n'])]
    prev = seq[i - 1] if i > 0 else None
    nxt = seq[i + 1] if i + 1 < len(seq) else None
    pts = ''.join('<li>%s</li>' % p for p in c['pts'])
    pn = '<div class="pn">'
    if prev:
        pn += '<a href="u%d-l%d.html">السابق: %s</a>' % (prev[0], prev[1]['n'], prev[1]['title'])
    else:
        pn += '<a href="u%d.html">← %s</a>' % (u, ut)
    if nxt:
        pn += '<a href="u%d-l%d.html">التالي: %s</a>' % (nxt[0], nxt[1]['n'], nxt[1]['title'])
    else:
        pn += '<a href="%s/lessons/">كل الدروس</a>' % BASE
    pn += '</div>'
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "LearningResource", "name": lt, "description": c['lead'], "url": url, "inLanguage": "ar",
         "learningResourceType": "درس", "educationalLevel": GRADE,
         "isPartOf": {"@type": "Course", "name": ut, "url": '%s/lessons/u%d.html' % (BASE, u)},
         "provider": {"@type": "Person", "name": "مستر عاصم حمزة"},
         "author": {"@type": "Person", "name": "مستر عاصم حمزة"}},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "الرئيسية", "item": BASE + '/'},
            {"@type": "ListItem", "position": 2, "name": "دروس المنهج", "item": BASE + '/lessons/'},
            {"@type": "ListItem", "position": 3, "name": ut, "item": '%s/lessons/u%d.html' % (BASE, u)},
            {"@type": "ListItem", "position": 4, "name": lt, "item": url}]},
        {"@type": "Person", "name": "مستر عاصم حمزة", "jobTitle": "معلم البرمجة والذكاء الاصطناعي",
         "worksFor": {"@type": "School", "name": "مدرسة قطور الثانوية المشتركة"}, "url": BASE + "/"}]}
    page = '''<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>%(title)s</title>
<meta name="description" content="%(desc)s">
<link rel="canonical" href="%(url)s">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="author" content="مستر عاصم حمزة">
<meta property="og:type" content="article">
<meta property="og:locale" content="ar_EG">
<meta property="og:site_name" content="%(site)s">
<meta property="og:title" content="%(title)s">
<meta property="og:description" content="%(desc)s">
<meta property="og:url" content="%(url)s">
<meta property="og:image" content="%(base)s/og-image.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="%(title)s">
<meta name="twitter:description" content="%(desc)s">
<meta name="twitter:image" content="%(base)s/og-image.png">
<script type="application/ld+json">%(ld)s</script>
<style>%(style)s</style>
</head>
<body>
%(header)s
<div class="wrap">
<nav class="crumb"><a href="%(base)s/">الرئيسية</a> › <a href="%(base)s/lessons/">دروس المنهج</a> › <a href="u%(u)d.html">%(ut)s</a> › الدرس %(n_ar)s</nav>
<h1>%(lt)s</h1>
<p class="lead">%(lead)s</p>
<article class="card"><h2><span class="n">%(n_ar)s</span>النقاط الأساسية في الدرس</h2><ul class="pts">%(pts)s</ul></article>
<article class="card"><h2>الدرس ده جزء من %(ut)s</h2><p>الوحدة كاملة فيها %(nunit)s دروس، وتقدر تتنقل بينهم من الأزرار تحت أو ترجع لصفحة الوحدة.</p><p><a href="u%(u)d.html">افتح صفحة %(ut)s</a></p></article>
<div class="cta"><div><b>ذاكر الدرس على المنصة</b><span>أسئلة تفاعلية بتصحيح فوري، فلاش كاردز، وملخصات — من غير ما تسيب الصفحة.</span></div><a href="%(base)s/">ادخل المنصة</a></div>
%(pn)s
%(foot)s
</body>
</html>''' % dict(title=title, desc=desc, url=url, site=SITE, base=BASE,
                     ld=json.dumps(ld, ensure_ascii=False), style=STYLE, header=HEADER,
                     u=u, ut=ut, n_ar=arnum(c['n']), lt=lt, lead=c['lead'], pts=pts,
                     nunit=arnum(len(data[u]['cards'])), pn=pn, foot=FOOTER)
    wr(os.path.join(LES, slug), page)
    made += 1
print('lesson pages rewritten:', made)
print('sample lesson title (%d): %s' % (len(seq[0][1]['title']) + 20, '%s — برمجة تانية بكالوريا' % seq[0][1]['title']))
print('sample lesson desc: %s' % (clip(seq[0][1]['lead'], 100) + tail))

if os.environ.get('NOGIT'):
    print('NOGIT set, skipping git')
    sys.exit(0)

me = os.path.abspath(__file__)
if os.path.exists(me):
    os.remove(me)
    print('removed self')

def run(*a):
    r = subprocess.run(list(a), capture_output=True, text=True)
    print(' '.join(a), '->', r.returncode, (r.stdout or '').strip()[-200:], (r.stderr or '').strip()[-300:])
    return r.returncode

run('git', 'config', 'user.email', 'actions@users.noreply.github.com')
run('git', 'config', 'user.name', 'assmhamza')
run('git', 'add', '-A')
run('git', 'commit', '-m', 'SEO: targeted search keywords in titles, descriptions and lessons H1')
run('git', 'push')
