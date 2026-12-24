/* grades-f152: صفحة درجاتي الجديدة (بتغطي studentGrades في app.f151.js) */
window.studentGrades = async function studentGrades(body){
  let g=null;
  try{ g=await api(sb.rpc('my_grades')); }catch(e){ g=null; }
  if(!g){ body.innerHTML='<div class="card"><div class="empty"><span class="eic">'+ic('chart',24)+'</span>تعذر تحميل الدرجات، حدّث الصفحة وجرّب تاني</div></div>'; return; }
  const P=g.points||{}, BK=g.bank||{}, QB=g.qb||{}, DL=g.daily||{}, OC=g.oc||{}, MK=g.mock||{}, AT=g.att||{}, MD=g.medals||[], TB=g.tb||[];
  const fd=(x)=>{ if(!x) return '—'; const d=new Date(x); if(isNaN(d.getTime())) return '—'; return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear(); };
  const pc=(a,b)=> (b>0)? Math.round(a/b*100) : null;
  const cl=(p)=> p==null? 'b' : (p>=85?'g':(p>=50?'y':'r'));
  const KN={asm:'تقييم',exam:'اختبار',hw:'واجب'}, KB={asm:'b',exam:'b',hw:'y'};
  const rows=[];
  (g.asm||[]).forEach(a=>rows.push({t:a.t,d:a.d,s:(a.s==null?null:Number(a.s)),m:Number(a.m||0),k:'asm'}));
  (g.ex||[]).forEach(a=>rows.push({t:a.t,d:a.d,s:(a.s==null?null:Number(a.s)),m:Number(a.m||0),k:'exam'}));
  (g.hw||[]).forEach(a=>rows.push({t:a.t,d:a.d,s:(a.s==null?null:Number(a.s)),m:Number(a.max||a.m||0),k:'hw'}));
  rows.sort((x,y)=>(new Date(y.d||0))-(new Date(x.d||0)));
  let tp=0,tm=0; rows.forEach(r=>{ if(r.s!=null&&r.m>0){tp+=r.s;tm+=r.m;} });
  const gp=pc(tp,tm);
  const BF=[['مواظب','حضور حصص',Number(AT.present||0),[5,15,30],'حصة'],
            ['نجم المسابقات','أسئلة صح في المسابقة المفتوحة',Number(OC.correct||0),[20,50,80],'سؤال'],
            ['نجم الاختبارات','اختبار بدرجة ٩٠٪ أو أكتر',Number(P.exam_top||0),[1,3,6],'اختبار'],
            ['خبير الأسئلة','أسئلة صح في بنك الأسئلة',Number(BK.right||0),[25,100,300],'سؤال'],
            ['مجتهد في الاختبارات','اختبارات دخلتها',Number(P.exam_n||0),[1,3,6],'اختبار'],
            ['منجز الواجبات','واجبات سلّمتها',Number(P.hw_n||0),[3,10,20],'واجب']];
  const TBG={1:'الطالب المتميز',2:'الطالبة المتميزة',3:'الطالب المجتهد',4:'الطالبة المجتهدة'};
  const medName=(c)=> TBG[c]||('وسام '+(c||''));
  const stat=(lab,val,sub)=>`<div style="border:1px solid #e5e7eb;border-radius:14px;padding:10px 12px;background:#fff"><div class="hint" style="margin:0">${lab}</div><div style="font-weight:900;font-size:19px;line-height:1.7">${val}</div>${sub?`<div class="hint" style="margin:0">${sub}</div>`:''}</div>`;
  const tbl=(head,body)=>`<div style="overflow-x:auto;-webkit-overflow-scrolling:touch"><table style="width:100%">${head}${body}</table></div>`;
  const lessons=(BK.lessons||[]).map(l=>{ const p=pc(Number(l.r||0),Number(l.n||0)); return `<tr><td>${esc(l.ut||'وحدة')} · ${esc(l.lt||'درس')}</td><td style="white-space:nowrap">${Number(l.n||0)}</td><td style="white-space:nowrap">${Number(l.r||0)}</td><td><span class="badge ${cl(p)}">${p==null?'—':p+'%'}</span></td></tr>`; }).join('');
  const attRows=(AT.recent||[]).map(a=>`<tr><td style="white-space:nowrap">${fd(a.d)}</td><td><span class="badge ${a.s==='present'?'g':a.s==='late'?'y':'r'}">${a.s==='present'?'حاضر':a.s==='late'?'متأخر':a.s==='absent'?'غايب':(a.s||'—')}</span></td></tr>`).join('');
  const bfRows=BF.map(b=>{ const v=b[2], t=b[3], unit=b[4]; let lvl=0; for(let i=0;i<t.length;i++){ if(v>=t[i]) lvl=i+1; } const nxt=t[lvl]; return `<tr><td>${b[0]}<div class="hint" style="margin:0">${b[1]}</div></td><td style="white-space:nowrap">${v} ${unit}</td><td>${lvl?`<span class="badge g">${lvl} من ${t.length}</span>`:'<span class="badge b">لسه</span>'}</td><td class="mut" style="white-space:nowrap">${nxt?('باقي '+(nxt-v)):'أعلى مستوى'}</td></tr>`; }).join('');
  body.innerHTML=`
  <div class="card">
    <div class="sec-title"><span class="tic">${ic('medal',17)}</span><h2 class="h3k">نقاطي</h2></div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:10px">
      <div><div class="hint">إجمالي النقاط</div><div style="font-weight:900;font-size:24px">${Number(P.total||0)}</div></div>
      <div><div class="hint">ترتيبي في الشعبة</div><div style="font-weight:900;font-size:24px">${(g.rank&&g.rank.rank)?('#'+g.rank.rank):'—'}</div></div>
      <div><div class="hint">نقاط بنك الأسئلة</div><div style="font-weight:900;font-size:24px">${Number(BK.pts||0)}</div></div>
    </div>
  </div>

  <div class="card">
    <div class="sec-title"><span class="tic">${ic('chart',17)}</span><h2 class="h3k">الاختبارات والتقييمات والواجبات</h2></div>
    ${!rows.length?'<div class="empty"><span class="eic">'+ic('chart',24)+'</span>لسه مفيش تقييمات أو اختبارات أو واجبات</div>':`
    ${tm>0?`<div class="mb"><div class="row"><b>مجموع الدرجات: ${tp} من ${tm}</b><span class="badge ${cl(gp)}" style="margin-inline-start:auto">${gp}%</span></div><div class="prog"><i style="width:${gp}%"></i></div></div>`:''}
    ${tbl('<tr><th>التقييم</th><th>التاريخ</th><th>الدرجة</th><th>%</th></tr>',
      rows.map(r=>{ const p=pc(r.s,r.m);
        return `<tr><td>${esc(r.t||'—')} <span class="badge ${KB[r.k]}">${KN[r.k]}</span></td><td class="mut" style="white-space:nowrap">${fd(r.d)}</td><td style="white-space:nowrap">${r.s!=null?`<b>${r.s}</b> من ${r.m}`:'<span class="mut">—</span>'}</td><td>${p==null?'—':`<span class="badge ${cl(p)}">${p}%</span>`}</td></tr>`;
      }).join(''))}`}
  </div>

  <div class="card">
    <div class="sec-title"><span class="tic">${ic('book',17)}</span><h2 class="h3k">بنك الأسئلة</h2></div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:10px">
      ${stat('نقاطي', Number(BK.pts||0), 'السقف '+Number(BK.cap||300))}
      ${stat('النهارده', Number(BK.today||0), 'من ١٠٠')}
      ${stat('حلّيت', Number(BK.answered||0)+' سؤال', 'صح: '+Number(BK.right||0)+' · غلط: '+Math.max(0,Number(BK.answered||0)-Number(BK.right||0)))}
      ${stat('آخر تدريب', fd(BK.last), '')}
    </div>
    ${lessons?`<div class="hint mt" style="font-weight:800">تفصيل الدروس اللي حلّيت فيها</div>
    ${tbl('<tr><th>الدرس</th><th>أسئلة</th><th>صح</th><th>%</th></tr>', lessons)}`:'<div class="hint mt">لسه ماحلّتش أسئلة في البنك.</div>'}
    <p class="hint mt">نص نقطة لكل سؤال صح، بحد أقصى ١٠٠ نقطة في اليوم و٣٠٠ نقطة في المجموع. أي حل بعد كده بيتسجل هنا وفي شارة خبير الأسئلة، بس مش بيزود المجموع.</p>
  </div>

  <div class="card">
    <div class="sec-title"><span class="tic">${ic('spark',17)}</span><h2 class="h3k">بنك التدريب</h2></div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:10px">
      ${stat('أسئلة حلّيتها', Number(QB.answered||0), 'صح: '+Number(QB.right||0))}
      ${stat('آخر تدريب', fd(QB.last), '')}
    </div>
  </div>

  <div class="card">
    <div class="sec-title"><span class="tic">${ic('fire',17)}</span><h2 class="h3k">تحدي اليوم</h2></div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:10px">
      ${stat('إجابات صح', Number(DL.n||0), 'من '+Number(DL.tries||0)+' محاولة')}
      ${stat('أيام شاركت', Number(DL.days||0), '')}
      ${stat('آخر مشاركة', fd(DL.last), '')}
    </div>
  </div>

  <div class="card">
    <div class="sec-title"><span class="tic">${ic('medal',17)}</span><h2 class="h3k">المسابقة المفتوحة</h2></div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:10px">
      ${stat('مسابقات خلّصتها', Number(OC.n||0), '')}
      ${stat('أفضل نتيجة', Number(OC.best||0), 'نقطة')}
      ${stat('إجمالي الصح', Number(OC.correct||0), 'سؤال')}
      ${stat('آخر مسابقة', fd(OC.last), '')}
    </div>
  </div>

  <div class="card">
    <div class="sec-title"><span class="tic">${ic('wand',17)}</span><h2 class="h3k">الامتحان التجريبي</h2></div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:10px">
      ${stat('أحسن نتيجة', (MK.n?Number(MK.ok||0)+' من '+Number(MK.n):'—'), MK.n?'':'لسه ماجربتش')}
    </div>
  </div>

  <div class="card">
    <div class="sec-title"><span class="tic">${ic('users',17)}</span><h2 class="h3k">الحضور</h2></div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:10px">
      ${stat('حاضر', Number(AT.present||0), 'حصة')}
      ${stat('متأخر', Number(AT.late||0), 'حصة')}
      ${stat('غايب', Number(AT.absent||0), 'حصة')}
      ${stat('الإجمالي', Number(AT.total||0), 'حصة')}
    </div>
    ${attRows?`<div class="hint mt" style="font-weight:800">آخر الحصص</div>
    ${tbl('<tr><th>اليوم</th><th>الحالة</th></tr>', attRows)}`:'<div class="hint mt">لسه مفيش حضور مسجل.</div>'}
  </div>

  <div class="card">
    <div class="sec-title"><span class="tic">${ic('star',17)}</span><h2 class="h3k">الشارات</h2></div>
    ${(TB&&TB.length)||(MD&&MD.length)?`<div class="hint mb" style="font-weight:800">أوسمة من المدرس</div>
    <div class="mb">${(TB||[]).map(t=>`<span class="badge g" style="margin:2px">${esc(medName(t.code))}</span>`).join('')}${(MD||[]).map(m=>`<span class="badge g" style="margin:2px">${esc(medName(m.code))}</span>`).join('')}</div>`:''}
    <div class="hint mb" style="font-weight:800">شارات الإنجاز</div>
    ${tbl('<tr><th>الشارة</th><th>وصلت</th><th>المستوى</th><th>للي بعدها</th></tr>', bfRows)}
  </div>`;
}
