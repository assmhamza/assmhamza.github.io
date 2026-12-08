import io,os,sys
p='index.html'
s=io.open(p,encoding='utf-8').read()
if 'exleave-warn' in s:
    print('already patched'); sys.exit(0)
WARN=('<div class="exleave-warn" style="display:flex;align-items:flex-start;gap:10px;background:#fffbeb;'
      'border:1px solid #fcd34d;border-radius:14px;padding:11px 14px;color:#92400e;font-weight:700;line-height:1.75;margin:12px 0">'
      "${ic('alert',18)}<span>متخرجش من صفحة الاختبار قبل ما تسلّم: كل مرة تخرج فيها بتتسجل، والمدرس بيشوف عدد المرات.</span></div>")
A1='<h2 class="h3k">الاختبارات الإلكترونية</h2></div>'
A2="${exam.description?`<p class=\"mut\">${esc(exam.description)}</p>`:''}"
reps=[("const BUILD='f100';","const BUILD='f101';"),
      (A1,A1+"\n  "+WARN),
      (A2,A2+"\n    "+WARN)]
for a,b in reps:
    n=s.count(a)
    if n!=1:
        print('MISS',n,repr(a[:50])); sys.exit(1)
    s=s.replace(a,b,1)
io.open(p,'w',encoding='utf-8').write(s)
for f in ['patch_exam2.py','pub.yml','.github/workflows/pub.yml']:
    try: os.remove(f)
    except OSError: pass
print('published ok')
