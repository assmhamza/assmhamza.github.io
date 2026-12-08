/* ===== مراجعة الأخطاء (الطالب) ===== */
window.MK={rows:null,i:0,run:[]};
async function sMistakes(body){
  body.innerHTML=`<div class="card"><div class="sec-title"><span class="tic">${ic('check',17)}</span><h2 class="h3k">مراجعة الأخطاء</h2></div><div id="mk-wrap" class="mut">بجيب أسئلتك...</div></div>`;
  try{ MK.rows=(await api(sb.rpc('my_mistakes')))||[]; }catch(e){ MK.rows=[]; }
  mkRender();
}
function mkRender(){
  const w=document.getElementById('mk-wrap'); if(!w) return;
  const rows=MK.rows||[];
  if(!rows.length){ w.innerHTML='<div class="pendbar" style="background:#ecfdf5;border-color:#6ee7b7;color:#065f46">مفيش أخطاء مسجّلة لحد دلوقتي. حلّ أي اختبار أو مسابقة وأي غلطة هتظهر هنا تلقائيًا.</div>'; return; }
  const by={}; rows.forEach(r=>{ (by[r.source]=by[r.source]||[]).push(r); });
  const L=['أ','ب','ج','د','هـ','و'];
  let h=`<div class="row mb" style="gap:8px;flex-wrap:wrap"><button class="btn sm" onclick="mkPractice()">${ic('spark',15)} اتدرّب على اللي غلطت فيه (${rows.length})</button></div>`;
  Object.keys(by).forEach(src=>{
    h+=`<div class="sec-title mt"><h2 class="h3k">${esc(src)}</h2><span class="badge y">${by[src].length} غلطة</span></div>`;
    by[src].forEach(r=>{
      h+=`<div class="mb" style="border:1px solid var(--line);border-radius:12px;padding:10px 12px"><div style="font-weight:700;margin-bottom:8px">${esc(r.question)}</div>`;
      (r.options||[]).forEach((o,i)=>{
        const ok=(i===r.correct), mine=(i===r.mine);
        h+=`<div style="padding:7px 10px;margin-bottom:5px;border-radius:10px;border:1.5px solid ${ok?'#16a34a':mine?'#dc2626':'var(--line)'};background:${ok?'rgba(22,163,74,.10)':mine?'rgba(220,38,38,.10)':'#fff'};font-size:14px">${L[i]||i+1}. ${esc(o)} ${ok?'✔':mine?'✘':''}${mine&&!ok?' — إجابتك':''}</div>`;
      });
      if(r.mine==null) h+=`<div class="hint" style="color:#b45309">سؤال سيبته فاضي</div>`;
      if(r.expl) h+=`<div class="hint mt" style="background:#eef2ff;border-radius:10px;padding:8px 10px;color:#3730a3">${esc(r.expl)}</div>`;
      h+=`</div>`;
    });
  });
  w.innerHTML=h;
}
function mkPractice(){
  const rows=(MK.rows||[]).slice(); if(!rows.length) return;
  for(let i=rows.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=rows[i];rows[i]=rows[j];rows[j]=t;}
  MK.run=rows; MK.i=0; mkDraw();
}
function mkDraw(){
  const r=MK.run[MK.i]; if(!r) return mkDone();
  const L=['أ','ب','ج','د','هـ','و'];
  document.getElementById('mk-wrap').innerHTML=`<div class="row mb" style="justify-content:space-between"><div class="hint">سؤال ${MK.i+1} من ${MK.run.length} · ${esc(r.source)}</div><button class="btn sm sec" onclick="mkRender()">رجوع للقائمة</button></div>
   <div style="font-weight:800;margin:10px 0 12px">${esc(r.question)}</div>
   <div id="mk-opts">${(r.options||[]).map((o,i)=>`<div class="opt" data-i="${i}" onclick="mkPick(${i})" style="cursor:pointer;padding:11px 14px;margin-bottom:8px;border-radius:12px;border:2px solid var(--line);background:#fff">${L[i]||i+1}. ${esc(o)}</div>`).join('')}</div>
   <div id="mk-fb"></div>`;
}
function mkPick(i){
  const r=MK.run[MK.i]; if(!r) return;
  const nodes=[...document.querySelectorAll('#mk-opts .opt')];
  if(nodes.some(n=>n.dataset.locked)) return;
  nodes.forEach((n,k)=>{ n.dataset.locked='1';
    if(k===r.correct){ n.style.borderColor='#16a34a'; n.style.background='rgba(22,163,74,.12)'; }
    else if(k===i){ n.style.borderColor='#dc2626'; n.style.background='rgba(220,38,38,.12)'; }
  });
  const ok=(i===r.correct);
  document.getElementById('mk-fb').innerHTML=`<div class="pendbar mt" style="background:${ok?'#ecfdf5':'#fef2f2'};border-color:${ok?'#6ee7b7':'#fecaca'};color:${ok?'#065f46':'#991b1b'}">${ok?'✔ صح عليك':'✘ غلط — الصح مظلل بالأخضر'}</div>
   <div class="row mt" style="gap:8px"><button class="btn sm" onclick="MK.i++;mkDraw()">${MK.i+1<MK.run.length?'السؤال اللي بعده':'خلاص'}</button></div>`;
}
function mkDone(){
  document.getElementById('mk-wrap').innerHTML=`<div class="center" style="padding:14px 0"><div style="font-size:40px">🎉</div><div style="font-weight:800;margin:8px 0">خلصت التدريب على ${MK.run.length} سؤال</div><button class="btn sm mt" onclick="mkRender()">رجوع للمراجعة</button></div>`;
}
/* ===== تقرير الأسبوع (المدرس) ===== */
window.TW={data:null,days:7};
async function tWeekReport(body){
  body.innerHTML=`<div class="card"><div class="sec-title"><span class="tic">${ic('chart',17)}</span><h2 class="h3k">تقرير الأسبوع</h2></div><div id="tw-wrap" class="mut">بجيب الأرقام...</div></div>`;
  try{ TW.data=await api(sb.rpc('teacher_week_alerts')); }catch(e){ TW.data=null; }
  twRender();
}
function twRender(){
  const w=document.getElementById('tw-wrap'); if(!w) return;
  const d=TW.data;
  if(!d||!d.students){ w.innerHTML='<div class="pendbar" style="background:#fef2f2;border-color:#fecaca;color:#991b1b">مش قدرت أجيب التقرير دلوقتي. جرّب تحديث الصفحة.</div>'; return; }
  const days=TW.days, cut=new Date(Date.now()-days*864e5).toISOString().slice(0,10);
  const inact=(d.students||[]).filter(r=>r.last && r.last < cut);
  const weak=(d.students||[]).filter(r=>r.lp!=null && r.lp<=60);
  const hard=d.hard||[];
  const L=[];
  L.push(`<div class="row mb" style="gap:8px;flex-wrap:wrap"><button class="chip ${days===7?'on':''}" onclick="TW.days=7;twRender()">آخر ٧ أيام</button><button class="chip ${days===3?'on':''}" onclick="TW.days=3;twRender()">آخر ٣ أيام</button><span class="hint" style="margin-inline-start:auto">${(d.students||[]).length} طالب · الأرقام بتتحسب وقت الفتح</span></div>`);
  L.push(`<div class="sec-title mt"><h2 class="h3k">مش دخلوا المنصة</h2><span class="badge ${inact.length?'r':'g'}">${inact.length}</span></div>`);
  L.push(inact.length? inact.map(r=>`<div class="frow"><div class="grow"><b>${esc(r.n)}</b><div class="hint">آخر دخول ${esc((r.last||'').slice(5))}</div></div><span class="badge y">${days} أيام</span></div>`).join('') : `<div class="pendbar" style="background:#ecfdf5;border-color:#6ee7b7;color:#065f46">الكل دخل المنصة خلال آخر ${days} أيام</div>`);
  L.push(`<div class="sec-title mt"><h2 class="h3k">مستواهم نازل أو ضعيف</h2><span class="badge ${weak.length?'y':'g'}">${weak.length}</span></div>`);
  L.push(weak.length? weak.map(r=>`<div class="frow"><div class="grow"><b>${esc(r.n)}</b><div class="hint">متوسطه ${r.avg}% · آخر محاولة ${r.lp}%</div></div><span class="badge r">${r.lp}%</span></div>`).join('') : `<div class="pendbar" style="background:#ecfdf5;border-color:#6ee7b7;color:#065f46">مفيش طالب أقل من ٦٠٪ في آخر محاولة</div>`);
  L.push(`<div class="sec-title mt"><h2 class="h3k">أسئلة الكل بيغلط فيها</h2><span class="badge y">${hard.length}</span></div>`);
  L.push(hard.length? hard.map(h=>{const pct=Math.round(h.wrong*100/h.tries);
    return `<div class="mb" style="border:1px solid var(--line);border-radius:12px;padding:10px 12px"><div style="font-weight:700">${esc(h.q)}</div><div class="hint mt">${esc(h.src)} · ${esc(h.k)}</div><div class="mt" style="display:flex;align-items:center;gap:10px"><div style="flex:1;height:9px;background:#eef2ff;border-radius:9px;overflow:hidden"><div style="width:${pct}%;height:100%;background:${pct>=40?'#dc2626':pct>=25?'#f59e0b':'#16a34a'}"></div></div><span class="badge ${pct>=40?'r':pct>=25?'y':'g'}">${h.wrong} غلط من ${h.tries}</span></div></div>`;}).join('') : '<div class="pendbar">مفيش سؤال اتكرر غلطه مرتين أو أكتر لحد دلوقتي</div>');
  w.innerHTML=L.join('');
}
