import io,os,sys
p='index.html'
s=io.open(p,encoding='utf-8').read()
if 'oc-ras' in s:
    print('already patched'); sys.exit(0)
reps=[
('<input type="checkbox" id="oc-r" style="width:auto"> الإجابة تظهر فورًا بعد اختيار الطالب (الاختيار الأول بيتقفل ومينفعش يتغيّر)</label>',
 '<input type="checkbox" id="oc-r" style="width:auto"> الإجابة تظهر فورًا بعد اختيار الطالب (الاختيار الأول بيتقفل ومينفعش يتغيّر)</label>\n    <label class="row" style="gap:8px;margin:6px 0 10px"><input type="checkbox" id="oc-ras" style="width:auto"> الإجابات تظهر للطالب بعد ما يسلّم (المسابقة تفضل مفتوحة لباقي الطلبة)</label>'),
("const rn=!!(document.getElementById('oc-r')||{}).checked;",
 "const rn=!!(document.getElementById('oc-r')||{}).checked; const ras=!!(document.getElementById('oc-ras')||{}).checked;"),
("reveal_now:rn}).select('id')","reveal_now:rn,reveal_after_submit:ras}).select('id')"),
("${c.reveal_now?' · إجابة فورية':''}","${c.reveal_now?' · إجابة فورية':''}${c.reveal_after_submit?' · إجابات بعد التسليم':''}"),
("${closed?`<button class=\"btn sm sec\" onclick=\"sOcReview(${id})\">راجع إجاباتك</button>`:''}","${(closed||r.reveal_after_submit)?`<button class=\"btn sm sec\" onclick=\"sOcReview(${id})\">راجع إجاباتك</button>`:''}"),
]
for a,b in reps:
    n=s.count(a)
    if n!=1:
        print('MISS',n,repr(a[:70])); sys.exit(1)
    s=s.replace(a,b)
io.open(p,'w',encoding='utf-8').write(s)
for f in ['.github/workflows/patch-oc.yml','patch_oc.py']:
    try: os.remove(f)
    except OSError: pass
print('patched ok')
