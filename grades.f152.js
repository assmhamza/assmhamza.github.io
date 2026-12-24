/* grades-f152: صفحة درجاتي الجديدة (بتغطي studentGrades في app.f151.js) */
window.studentGrades = async function studentGrades(body){
  let g=null;
  try{ g=await api(sb.rpc('my_grades')); }catch(e){ g=null; }
  if(!g){ body.innerHTML='<div class="card"><div class="empty"><span class="eic">'+ic('chart',24)+'</span>تعذر تحميل الدرجات، حدّث الصفحة وجرّب تاني</div></div>'; return; }
  const P=g.points||{}, BK=g.bank||{}, QB=g.qb||{}, DL=g.daily||{}, OC=g.oc||{}, MK=g.mock||{}, AT=g.att||{}, MD=g.medals||{};
  const rows=[];
  (g.asm||[]).forEach(a=>rows.push({t:a.t,d:a.d,s:(a.s==null?null:Number(a.s)),m:Number(a.m||0),k:'asm'}));
  (g.ex||[]).forEach(a=>rows.push({t:a.t,d:a.d,s:(a.s==null?null:Number(a.s)),m:Number(a.m||0),k:'exam'}));
  (g.hw||[]).forEach(a=>rows.push({t:a.t,d:a.d,s:(a.s==null?null:Number(a.s)),m:Number(a.m||0),k:'hw'}));
  rows.sort((x,y)=>(new Date(y.d||0))-(new Date(x.d||0)));
  let tp=0,tm=0; rows.forEach(r=>{ if(r.s!=null&&r.m>0){tp+=r.s;tm+=r.m;} });
  const gp=tm?Math.round(tp/tm*100):null;
  const KN={asm:'تقييم',exam:'اختبار',hw:'واجب'};
  const KB={asm:'b',exam:'b',hw:'y'};
  const fd=(x)=>{ if(!x) return '—'; const d=new Date(x); if(isNaN(d.getTime())) return '—'; return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear(); };
  const stat=(lab,val,sub)=>`<div style="border:1px solid #e5e7eb;border-radius:14px;padding:10px 12px;background:#fff"><div class="hint" style="margin:0">${lab}</div><div style="font-weight:900;font-size:20px;line-height:1.7">${val}</div>${sub?`<div class="hint" style="margin:0">${sub}</div>`:''}</div>`;
  body.innerHTML=`
  <div class="card">
    <div class="sec-title"><span class="tic">${ic('medal',17)}</span><h2 class="h3k">نقاطي</h2></div>
    <div class="row" style="gap:14px;flex-wrap:wrap">
      <div style="flex:1;min-width:110px"><div class="hint">إجمالي النقاط</div><div style="font-weight:900;font-size:26px">${Number(P.total||0)}</div></div>
      <div style="flex:1;min-width:110px"><div class="hint">ترتيبي في الشعبة</div><div style="font-weight:900;font-size:26px">${(g.rank&&g.rank.rank)?('#'+g.rank.rank):'—'}</div></div>
      <div style="flex:1;min-width:110px"><div class="hint">نقاط بنك الأسئلة</div><div style="font-weight:900;font-size:26px">${Number(BK.pts||0)}</div></div>
    </div>
  </div>

  <div class="card">
    <div class="sec-title"><span class="tic">${ic('chart',17)}</span><h2 class="h3k">درجاتي</h2></div>
    ${!rows.length?'<div class="empty"><span class="eic">'+ic('chart',24)+'</span>لسه مفيش تقييمات أو اختبارات أو واجبات</div>':`
    ${tm>0?`<div class="mb"><div class="row"><b>مجموع الدرجات: ${tp} من ${tm}</b><span class="badge ${gp>=85?'g':gp>=50?'y':'r'}" style="margin-inline-start:auto">${gp}%</span></div><div class="prog"><i style="width:${gp}%"></i></div></div>`:''}
    <div style="overflow-x:auto;-webkit-overflow-scrolling:touch">
    <table style="width:100%"><tr><th>التقييم</th><th>التاريخ</th><th>الدرجة</th><th>%</th></tr>
    ${rows.map(r=>{ const pc=(r.s!=null&&r.m>0)?Math.round(r.s/r.m*100):null;
      return `<tr><td>${esc(r.t||'—')} <span class="badge ${KB[r.k]}">${KN[r.k]}</span></td><td class="mut">${fd(r.d)}</td><td>${r.s!=null?`<b>${r.s}</b> من ${r.m}`:'<span class="mut">—</span>'}</td><td>${pc==null?'—':`<span class="badge ${pc>=85?'g':pc>=50?'y':'r'}">${pc}%</span>`}</td></tr>`;
    }).join('')}
    </table></div>`}
  </div>

  <div class="card">
    <div class="sec-title"><span class="tic">${ic('star',17)}</span><h2 class="h3k">نقاطي من كل حاجة</h2></div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px">
      ${stat('نقاط بنك الأسئلة', Number(BK.pts||0), 'النهارده: '+Number(BK.today||0)+' من ١٠٠ · السقف ١٥٠')}
      ${stat('أسئلة بنك الأسئلة', Number(BK.answered||0), 'صح: '+Number(BK.right||0))}
      ${stat('بنك التدريب', Number(QB.answered||0), 'صح: '+Number(QB.right||0))}
      ${stat('تحدي اليوم', Number(DL.n||0)*2+' نقطة', Number(DL.n||0)+' إجابة صح')}
      ${stat('المسابقة المفتوحة', Number(OC.correct||0)+' نقطة', Number(OC.n||0)+' مسابقة')}
      ${stat('امتحان تجريبي', (MK.n?Number(MK.ok||0)+' / '+Number(MK.n):'—'), 'أحسن نتيجة')}
      ${stat('الحضور', Number(AT.present||0)+' حصة', 'تأخير: '+Number(AT.late||0))}
      ${stat('الشارات', Number(MD.n||0), 'نقاط: '+Number(MD.pts||0))}
    </div>
    <p class="hint mt">بنك الأسئلة: نص نقطة لكل سؤال صح، بحد أقصى ١٠٠ نقطة في اليوم و١٥٠ نقطة في المجموع. أي حل بعد كده بيتسجل هنا وفي شارة خبير الأسئلة، بس مش بيزود المجموع.</p>
  </div>`;
}

  <div class="card">
    <div class="sec-title"><span class="tic">${ic('star',17)}</span><h2 class="h3k">نقاطي من كل حاجة</h2></div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px">
      ${stat('نقاط بنك الأسئلة', Number(BK.pts||0), 'النهارده: '+Number(BK.today||0)+' من ١٠٠ · السقف ١٥٠')}
      ${stat('أسئلة بنك الأسئلة', Number(BK.answered||0), 'صح: '+Number(BK.right||0))}
      ${stat('بنك التدريب', Number(QB.answered||0), 'صح: '+Number(QB.right||0))}
      ${stat('تحدي اليوم', Number(DL.n||0)*2+' نقطة', Number(DL.n||0)+' إجابة صح')}
      ${stat('المسابقة المفتوحة', Number(OC.correct||0)+' نقطة', Number(OC.n||0)+' مسابقة')}
      ${stat('امتحان تجريبي', (MK.n?Number(MK.ok||0)+' / '+Number(MK.n):'—'), 'أحسن نتيجة')}
      ${stat('الحضور', Number(AT.present||0)+' حصة', 'تأخير: '+Number(AT.late||0))}
      ${stat('الشارات', Number(MD.n||0), 'نقاط: '+Number(MD.pts||0))}
    </div>
    <p class="hint mt">بنك الأسئلة: نص نقطة لكل سؤال صح، بحد أقصى ١٠٠ نقطة في اليوم و١٥٠ نقطة في المجموع. أي حل بعد كده بيتسجل هنا وفي شارة خبير الأسئلة، بس مش بيزود المجموع.</p>
  </div>`;
}
