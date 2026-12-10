import re, os, subprocess, sys, json

BASE = 'https://assmhamza.github.io'
SITE = 'منصة البرمجة — مستر عاصم حمزة'
GRADE = 'الصف الثاني بكالوريا — مسار الهندسة والبرمجة'
TODAY = '2026-12-10'
ROOT = os.getcwd()
LES = os.path.join(ROOT, 'lessons')

def rd(p):
    return open(p, encoding='utf-8').read()

def wr(p, s):
    open(p, 'w', encoding='utf-8').write(s)

tpl = rd(os.path.join(LES, 'u1.html'))
CSS = '.card h2 a{color:inherit;text-decoration:none}.card h2 a:hover{text-decoration:underline;color:#4f46e5}'
STYLE = re.search(r'<style>(.*?)</style>', tpl, re.S).group(1).replace(CSS + '\n', '').replace(CSS, '')
HEADER = re.search(r'(<header class="top">.*?</header>)', tpl, re.S).group(1)
FOOTER = re.search(r'(<footer>.*?</footer>)', tpl, re.S).group(1)
FOOT = FOOTER.replace('دروس منهج البرمجة — الصف الثاني الثانوي', 'دروس منهج البرمجة — ' + GRADE)
if 'بكالوريا' not in FOOT:
    FOOT = FOOTER

AR = '١٢٣٤٥٦٧٨٩'
def arnum(n):
    return ''.join(AR[int(d) - 1] if d != '0' else '٠' for d in str(n))

def strip_tags(s):
    return re.sub(r'<[^>]+>', '', s).strip()

swaps = [
    ('دروس منهج البرمجة — الصف الثاني الثانوي', 'دروس منهج البرمجة — ' + GRADE),
    ('للصف الثاني الثانوي', 'للصف الثاني بكالوريا — مسار الهندسة والبرمجة'),
]

def grade_swap(s):
    for a, b in swaps:
        s = s.replace(a, b)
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

def link_cards(s, u):
    pat = re.compile(r'(<article class="card" id="l(\d+)"><h2><span class="n">[^<]*</span>)(.+?)(</h2>)', re.S)
    def repl(m):
        head, num, title, tail = m.group(1), m.group(2), m.group(3), m.group(4)
        if title.strip().startswith('<a '):
            return m.group(0)
        return '%s<a href="u%d-l%s.html">%s</a>%s' % (head, u, num, title, tail)
    s = pat.sub(repl, s)
    if CSS not in s:
        s = s.replace('</style>', CSS + '\n</style>', 1)
    return s

units = []
for u in range(1, 20):
    p = os.path.join(LES, 'u%d.html' % u)
    if os.path.exists(p):
        units.append(u)

data = {}
for u in units:
    h1, cards = parse_unit(rd(os.path.join(LES, 'u%d.html' % u)))
    if not cards:
        print('WARN no cards in u%d' % u)
    data[u] = {'h1': h1, 'cards': cards}
    print('u%d: %d cards' % (u, len(cards)))

seq = []
for u in units:
    for c in data[u]['cards']:
        seq.append((u, c))
idx = {(u, c['n']): i for i, (u, c) in enumerate(seq)}

made = 0
for u, c in seq:
    slug = 'u%d-l%d.html' % (u, c['n'])
    ut = data[u]['h1']
    uti = ut.split(':')[0].strip()
    lt = c['title']
    title = '%s — %s | دروس البرمجة' % (lt, ut)
    d = c['lead']
    if len(d) > 140:
        d = d[:137].rsplit(' ', 1)[0] + '…'
    desc = '%s ضمن %s من منهج البرمجة والذكاء الاصطناعي، %s، مع مستر عاصم حمزة. %s' % (lt, uti, GRADE, d)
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
                     nunit=arnum(len(data[u]['cards'])), pn=pn, foot=FOOT)
    wr(os.path.join(LES, slug), page)
    made += 1
print('lesson pages written:', made)

for u in units:
    p = os.path.join(LES, 'u%d.html' % u)
    s = rd(p)
    s2 = link_cards(grade_swap(s), u)
    if s2 != s:
        wr(p, s2)
print('unit pages patched')

ip = os.path.join(LES, 'index.html')
if os.path.exists(ip):
    s = rd(ip)
    s2 = grade_swap(s)
    if s2 != s:
        wr(ip, s2)
    print('lessons index patched:', s2 != s)

sp = os.path.join(ROOT, 'sitemap.xml')
if os.path.exists(sp):
    sm = rd(sp)
    entries = re.findall(r'<loc>(.*?)</loc>\s*<lastmod>(.*?)</lastmod>\s*<changefreq>(.*?)</changefreq>\s*<priority>(.*?)</priority>', sm)
    out, seen = [], set()
    for loc, lastmod, cf, pr in entries:
        if re.search(r'/lessons/(index\.html)?$', loc) or re.search(r'/lessons/u\d\.html$', loc):
            lastmod = TODAY
        out.append((loc, lastmod, cf, pr))
        seen.add(loc)
    added = 0
    for u, c in seq:
        loc = '%s/lessons/u%d-l%d.html' % (BASE, u, c['n'])
        if loc in seen:
            continue
        out.append((loc, TODAY, 'monthly', '0.6'))
        added += 1
    body = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    for loc, lastmod, cf, pr in out:
        body += '  <url>\n    <loc>%s</loc>\n    <lastmod>%s</lastmod>\n    <changefreq>%s</changefreq>\n    <priority>%s</priority>\n  </url>\n' % (loc, lastmod, cf, pr)
    body += '</urlset>\n'
    wr(sp, body)
    print('sitemap urls:', len(out), 'added:', added)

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
run('git', 'commit', '-m', 'SEO: 23 per-lesson pages, unit grade text + lesson links, sitemap')
run('git', 'push')
