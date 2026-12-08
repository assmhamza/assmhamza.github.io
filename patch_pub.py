import io,os,sys
p='index.html'
s=io.open(p,encoding='utf-8').read()
if 'mk-wrap' in s:
    print('already patched'); sys.exit(0)
feat=io.open('feat.js',encoding='utf-8').read()
reps=[
("const BUILD='f99';","const BUILD='f100';"),
("['grades','درجاتي','chart'],['exams','الاختبارات','book'],","['grades','درجاتي','chart'],['exams','الاختبارات','book'],['mk','مراجعة الأخطاء','check'],"),
("else if(tab==='oc') await sOc(body);","else if(tab==='oc') await sOc(body);\n    else if(tab==='mk') await sMistakes(body);"),
("['rep','تقرير أولياء الأمور','mega'],","['rep','تقرير أولياء الأمور','mega'],['week','تقرير الأسبوع','chart'],"),
("rep:tRep,","rep:tRep,week:tWeekReport,"),
("function viewTeacher(tab){",feat+"\nfunction viewTeacher(tab){"),
]
for a,b in reps:
    n=s.count(a)
    if n!=1:
        print('MISS',n,repr(a[:60])); sys.exit(1)
    s=s.replace(a,b,1)
io.open(p,'w',encoding='utf-8').write(s)
for f in ['feat.js','patch_pub.py','.github/workflows/pub.yml']:
    try: os.remove(f)
    except OSError: pass
print('published ok')
