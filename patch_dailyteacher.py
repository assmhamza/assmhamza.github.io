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

rep("['qbank','إضافة أسئلة التدريب','book'],",
    "['qbank','إضافة أسئلة التدريب','book'],['daily','تحدي اليوم (معاينة)','spark'],",
    'TTABS daily')
rep("qbank:tQbank,proj:tProj","qbank:tQbank,daily:tDaily,proj:tProj",'fn map')
BLOCK = r'''/* ---- المدرس: معاينة تحدي اليوم (قراءة فقط) ---- */
let tdCur=null;
async function tDaily(body){
  body.innerHTML='<div class="center" style="padding:30px"><div class="spin" style="border-color:var(--pri);border-top-color:transparent"></div></div>';
  let d=null;
  try{ d=await api(sb.rpc('daily_preview')); }catch(e){ d=null; }
  if(!d||!d.ok){ body.innerHTML='<div class="card center"><p>'+esc(!d?'تعذر تحميل التحدي':(d.error==='forbidden'?'المعاينة دي للمدرس بس.':'تعذر تحميل التحدي'))+'</p></div>'; return; }
  tdCur={d:d,pick:{},body:body};
  tdRender();
}
function tdOptRow(it,o,i,chosen){
  const ok=i===it.correct_index, mine=(chosen!=null&&i===chosen);
  const bd=ok?'#16a34a':(mine?'#dc2626':'var(--line)'), bg=ok?'#dcfce7':(mine?'#fee2e2':'#fff');
  return '<div style="padding:11px 14px;margin-bottom:8px;border-radius:12px;border:2px solid '+bd+';background:'+bg+';white-space:pre-wrap">'+('أبجدهو'[i]||i+1)+'. '+dqOpt(o)+(ok?' ✔':'')+'</div>';
}
function tdRender(){
  if(!tdCur) return;
  const d=tdCur.d, body=tdCur.body;
  let h='<div class="card"><div class="sec-title"><span class="tic">'+ic('spark',17)+'</span><h2 class="h3k">تحدي اليوم — معاينة</h2><span class="badge y">معاينة للقراءة فقط</span></div>'
   +'<p class="mut">بتشوف التحديين اللي الطلبة بيشوفوهم النهارده ('+esc(d.day)+') بنفس الشكل، وتقدر تضغط أي اختيار تشوف الصح والغلط. مفيش أي إجابة أو نقط بتتسجل — لا لك ولا لأي طالب.</p>'
   +'<div class="row mt" style="gap:8px;flex-wrap:wrap"><span class="badge b">'+d.n_py+' سؤال بايثون</span><span class="badge b">'+d.n_cu+' سؤال منهج</span><span class="badge b">بايثون + منهج كل يوم</span></div></div>';
  (d.items||[]).forEach(function(it,k){
    const chosen=tdCur.pick[it.slot];
    h+='<div class="card"><div class="sec-title"><span class="tic">'+ic('spark',15)+'</span><h2 class="h3k">التحدي '+(k+1)+' · '+(it.section==='python'?'بايثون':'منهج')+'</h2>'+(it.topic?'<span class="badge b">'+esc(it.topic)+'</span>':'')+'</div>';
    h+='<div style="font-weight:700;margin:6px 0 12px">'+dqText(it.question)+'</div>';
    if(chosen==null){
      h+=it.options.map(function(o,i){return '<button class="btn sec" style="width:100%;margin-bottom:8px;text-align:right;white-space:pre-wrap" onclick="tdPick('+it.slot+','+i+')">'+('أبجدهو'[i]||i+1)+'. '+dqOpt(o)+'</button>';}).join('');
      h+='<div class="hint">اضغط أي اختيار عشان تشوف الصح — الضغط مش بيتسجل.</div>';
    }else{
      h+=it.options.map(function(o,i){return tdOptRow(it,o,i,chosen);}).join('');
      h+='<div class="pendbar" style="background:#eef2ff;border-color:#c7d2fe;color:#3730a3">معاينة: '+(chosen===it.correct_index?'اختيارك صح':'اختيارك غلط')+' · الصح: '+('أبجدهو'[it.correct_index]||it.correct_index+1)+(it.explanation?' · '+esc(it.explanation):'')+'</div>'
       +'<button class="btn sm sec mt" onclick="tdReset('+it.slot+')">جرّب تاني</button>';
    }
    h+='</div>';
  });
  h+='<div class="card"><div class="sec-title"><span class="tic">'+ic('book',17)+'</span><h2 class="h3k">ملاحظات</h2></div><p class="mut">كل الطلبة بيشوفوا نفس التحديين في نفس اليوم (واحد بايثون وواحد منهج). الطالب اللي كان جاوب على سؤال قبل ما نخلي التحدي سؤالين بيفضل على سؤاله المجاب لحد بكرة.</p></div>';
  body.innerHTML=h;
}
function tdPick(slot,i){ if(!tdCur) return; tdCur.pick[slot]=i; tdRender(); }
function tdReset(slot){ if(!tdCur) return; delete tdCur.pick[slot]; tdRender(); }
'''
rep("/* ---- المشاريع ---- */", BLOCK+"\n/* ---- المشاريع ---- */", 'tDaily block')
if "const BUILD='f118';" not in s:
    s2=re.sub(r"const BUILD='f\\d+';","const BUILD='f118';",s,count=1)
    if s2==s: sys.exit('build bump failed')
    s=s2
    print('patched: build f118')
open(P,'w',encoding='utf-8').write(s)
subprocess.run(['git','config','user.email','bot@users.noreply.github.com'],check=True)
subprocess.run(['git','config','user.name','publisher'],check=True)
os.remove(os.path.abspath(__file__))
subprocess.run(['git','add','-A'],check=True)
subprocess.run(['git','commit','-m','f118: teacher daily-challenge preview tab'],check=True)
subprocess.run(['git','push'],check=True)
print('DONE f118')
