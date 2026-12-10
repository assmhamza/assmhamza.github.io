import re, os, subprocess, sys
P='index.html'
s=open(P,encoding='utf-8').read()
def rep(a,b,label):
    global s
    if b in s:
        print('already:',label); return
    if a not in s:
        sys.exit('missing marker: '+label)
    s=s.replace(a,b,1)
    print('patched:',label)
rep("qbank:{t:'qbank',max:6,expl:1,after:()=>viewTeacher('qbank')}","qbank:{t:'qbank',max:6,expl:1,after:()=>viewTeacher('qbank')},daily:{t:'daily_q',max:6,expl:1,after:()=>viewTeacher('daily')}","QE daily")
rep("+(it.topic?'<span class=\"badge b\">'+esc(it.topic)+'</span>':'')+'</div>';","+(it.topic?'<span class=\"badge b\">'+esc(it.topic)+'</span>':'')+qeBtn('daily',it.q,'','')+'</div>';","preview edit btn")
rep("  body.innerHTML=h;\n}\nfunction tdPick(","  h+='<div class=\"card\"><div class=\"sec-title\"><span class=\"tic\">'+ic('edit',17)+'</span><h2 class=\"h3k\">كل أسئلة التحدي</h2></div>'\n   +'<p class=\"mut\">اضغط «تعديل» على أي سؤال تغيّر نصه أو اختياراته أو الإجابة الصح أو الشرح، والحفظ بيظهر للطلبة على طول. التعديل لحساب المدرس بس — أي حساب تاني مرفوض من قاعدة البيانات.</p>'\n   +'<div class=\"field\"><input id=\"dq-q\" placeholder=\"ابحث بنص السؤال أو الموضوع...\" oninput=\"tdFilter()\"></div><div id=\"dq-list\"></div></div>';\n  body.innerHTML=h;\n  tdLoadList();\n}\nfunction tdPick(","daily list section")
rep("  body.innerHTML=h+'<div id=\"dc-box\"></div>';\n  sDailyCode();","  if(items.some(x=>x.stale)) h+='<div class=\"hint\" style=\"background:#eff6ff;border-radius:10px;padding:8px 10px;margin-bottom:10px\">السؤال ده اتعدّل بعد ما جاوبته — إجابتك محفوظة زي ما هي والنقاط ما اتغيرتش.</div>';\n  body.innerHTML=h+'<div id=\"dc-box\"></div>';\n  sDailyCode();","student stale note")
rep("/* ---- المدرس: معاينة تحدي اليوم (قراءة فقط) ---- */","/* ---- المدرس: تعديل أسئلة تحدي اليوم ---- */\nlet dqAll=null;\nasync function tdLoadList(force){\n  const box=document.getElementById('dq-list'); if(!box) return;\n  if(!dqAll||force){\n    box.innerHTML='<div class=\"hint\">بجيب الأسئلة...</div>';\n    try{ dqAll=(await api(sb.from('daily_q').select('id,section,unit_or_topic,question,options,correct_index,active').order('id')))||[]; }\n    catch(e){ dqAll=[]; }\n  }\n  tdRows();\n}\nfunction tdRows(){\n  const box=document.getElementById('dq-list'); if(!box) return;\n  const q=(document.getElementById('dq-q')||{}).value||'';\n  const t=q.trim().toLowerCase();\n  const rows=(dqAll||[]).filter(r=>!t||(r.question||'').toLowerCase().includes(t)||(r.unit_or_topic||'').toLowerCase().includes(t));\n  box.innerHTML='<div class=\"hint\" style=\"margin-bottom:6px\">'+rows.length+' سؤال</div>'+rows.map(r=>'<div class=\"frow\"><div class=\"grow\"><b>'+esc((r.question||'').slice(0,90))+'</b><div class=\"hint\">#'+r.id+' · '+(r.section==='python'?'بايثون':'منهج')+' · '+esc(r.unit_or_topic||'')+' · الصح: '+esc((r.options||[])[r.correct_index]||'')+(r.active?'':' · موقوف')+'</div></div>'+qeBtn('daily',r.id,'','')+'</div>').join('');\n}\nfunction tdFilter(){ tdRows(); }\n\n/* ---- المدرس: معاينة تحدي اليوم (قراءة فقط) ---- */",'dqedit block')

if "const BUILD='f119';" not in s:
    s2=re.sub(r"const BUILD='f\d+';","const BUILD='f119';",s,count=1)
    if s2==s: sys.exit('build bump failed')
    s=s2
    print('patched: build f119')
open(P,'w',encoding='utf-8').write(s)
subprocess.run(['git','config','user.email','bot@users.noreply.github.com'],check=True)
subprocess.run(['git','config','user.name','publisher'],check=True)
os.remove(os.path.abspath(__file__))
subprocess.run(['git','add','-A'],check=True)
subprocess.run(['git','commit','-m','f119: teacher can edit daily questions'],check=True)
subprocess.run(['git','push'],check=True)
print('DONE f119')
