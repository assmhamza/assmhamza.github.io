/* grades-f152 / badges-v2: خمسة مستويات (برونزية·فضية·ذهبية·ماسية·أسطورية) + شارات التحدي */
(function(){
  var D={att:60,asm:120,exq:10,dly:30,ans:600,exn:20,hwk:40};
  var L={att:100,asm:200,exq:20,dly:60,ans:1200,exn:40,hwk:60};
  BFAM.forEach(function(f){ if(D[f.k] && f.t.length===3){ f.t.push(D[f.k]); f.t.push(L[f.k]); } });
  while(BT.length<5) BT.push(BT.length===3?['ماسية','#67e8f9','#0e7490']:['أسطورية','#c4b5fd','#6d28d9']);
  while(BMT.length<5) BMT.push(BMT.length===3?['#67e8f9','#0891b2','#ffffff','#0e7490',0.60,'#0e7490']:['#a78bfa','#7c3aed','#f5f3ff','#4c1d95',0.60,'#6d28d9']);
  BMT[1]=['#ffffff','#94a3b8','#f8fafc','#334155',0.35,'#64748b'];
  var MAXT=4;
  window.bfEmblem=function(g,ti,on,sz){ var k=BGF[g]||'cal'; var j=Math.max(0,Math.min(MAXT,ti|0)); var m=BMT[j]; sz=sz||56; var uid='bg'+g+ti+(on?'a':'b');
    return '<svg width="'+sz+'" height="'+sz+'" viewBox="0 0 64 64" role="img" aria-label="'+BT[j][0]+'" style="flex:none;'+(on?'':'filter:grayscale(1);opacity:.38')+'">'+embSvg(k,m,uid)+'</svg>'; };
  window.bfCard=function(f,v){ var ti=bfTier(f,v), nx=(ti<f.t.length-1)?f.t[ti+1]:null;
    var pct=nx?Math.min(100,Math.round((v-(ti>=0?f.t[ti]:0))/(nx-(ti>=0?f.t[ti]:0))*100)):100;
    return '<div class="bf '+(ti>=0?'on':'')+'"><div class="bf-h"><div><b>'+f.n+'</b><div class="hint">'+f.d+'</div></div><span class="badge '+(ti>=0?'y':'g')+'">'+(ti>=0?'شارة '+BT[ti][0]:'لسه')+'</span></div>'+
    '<div class="bf-row" style="display:flex;flex-wrap:wrap;gap:4px;justify-content:space-between">'+f.t.map(function(th,j){ return '<div class="bf-t" style="flex:1 1 16%;min-width:0;text-align:center">'+bfEmblem(f.g,j,v>=th,f.t.length>=5?40:50)+'<div class="hint" style="text-align:center;line-height:1.4;font-size:10px">'+BT[j][0]+'<br>'+th+'</div></div>'; }).join('')+'</div>'+
    '<div class="bf-bar"><i style="width:'+pct+'%"></i></div>'+
    '<div class="hint">'+(nx? (v+' من '+nx+' للشارة '+BT[ti+1][0]) : ('وصلت لأعلى شارة · '+v+' '+f.u))+'</div></div>'; };
  var _sr=window.sRank;
  window.sRank=async function(body){ await _sr(body);
    try{ Array.prototype.forEach.call(document.querySelectorAll('#sbody .h3k'), function(h){
      if(h.innerText.indexOf('شاراتك')>=0){ h.innerText=h.innerText.replace(/من\s*\d+/, 'من '+(BFAM.length*BT.length)); } }); }catch(e){} };
})();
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
  const BF=[['مواظب','حضور حصص',Number(AT.present||0),[5,15,30,60,100],'حصة'],
            ['نجم المسابقات','أسئلة صح في المسابقة المفتوحة',Number(OC.correct||0),[20,50,80,120,200],'سؤال'],
            ['نجم الاختبارات','اختبار بدرجة 90% أو أكتر',Number(P.exam_top||0),[1,3,6,10,20],'اختبار'],
            ['خبير الأسئلة','أسئلة صح في بنك الأسئلة',Number(BK.right||0)+Number(QB.right||0),[25,100,300,600,1200],'سؤال'],
            ['مجتهد في الاختبارات','اختبارات دخلتها',Number(P.exam_n||0),[1,5,10,20,40],'اختبار'],
            ['منجز الواجبات','واجبات سلّمتها',Number(P.hw_n||0),[2,10,20,40,60],'واجب']];

  const CH=[['الواجبات', (g.hw||[]).reduce((s,r)=>s+((r.s!=null&&r.m>0)?Math.round(r.s/r.m*20):0),0), 'نقطة'],
            ['الاختبارات', (g.ex||[]).reduce((s,r)=>s+((r.s!=null&&r.m>0)?Math.round(r.s/r.m*20):0),0), 'نقطة'],
            ['بنك الأسئلة', Number(BK.right||0)+Number(QB.right||0), 'سؤال صح'],
            ['المسابقة المفتوحة', Number(OC.correct||0), 'سؤال صح'],
            ['الحضور', Number(AT.present||0)*3+Number(AT.late||0), 'نقطة'],
            ['تحدي اليوم', Number(DL.n||0)*2, 'نقطة']];
  const chRows=CH.map(c=>{ const v=c[1]; const nx=(v>=500)?null:((v>=300)?500:300);
    return `<tr><td>${c[0]}</td><td style="white-space:nowrap"><b>${v}</b> ${c[2]}</td><td style="white-space:nowrap">${v>=500?'<span class="badge g">تحدي 500 · +100</span>':(v>=300?'<span class="badge y">تحدي 300 · +50</span>':'<span class="badge b">لسه</span>')}</td><td class="mut" style="white-space:nowrap">${nx?('باقي '+(nx-v)+' للمحطة '+nx):'أعلى محطة'}</td></tr>`; }).join('');
  const chPts=CH.reduce((s,c)=>{ const v=c[1]; return s+((v>=500)?100:((v>=300)?50:0)); },0);
  const chWon=CH.filter(c=>c[1]>=300).map(c=>'تحدي '+c[0]);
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
    <div class="sec-title"><span class="tic">${ic('fire',17)}</span><h2 class="h3k">شارات التحدي</h2></div>
    ${tbl('<tr><th>القسم</th><th>وصلت</th><th>الشارة</th><th>الباقي</th></tr>', chRows)}
    <p class="hint mt">القاعدة: 300 نقطة في أي قسم = شارة تحدي القسم و+50 نقطة، و500 نقطة = +100 نقطة. بنك الأسئلة بيتحسب بعدد الأسئلة الصح مش بالنقاط.</p>
    <div class="hint" style="font-weight:800">نقاط التحديات اللي خدتها: ${chPts}</div>
  </div>

  <div class="card">
    <div class="sec-title"><span class="tic">${ic('star',17)}</span><h2 class="h3k">الشارات</h2></div>
    ${chWon.length?`<div class="hint mb" style="font-weight:800">شارات التحدي</div><div class="mb">${chWon.map(n=>`<span class="badge g" style="margin:2px">${esc(n)}</span>`).join('')}</div>`:''}
    ${(TB&&TB.length)||(MD&&MD.length)?`<div class="hint mb" style="font-weight:800">أوسمة من المدرس</div>
    <div class="mb">${(TB||[]).map(t=>`<span class="badge g" style="margin:2px">${esc(medName(t.code))}</span>`).join('')}${(MD||[]).map(m=>`<span class="badge g" style="margin:2px">${esc(medName(m.code))}</span>`).join('')}</div>`:''}
    <div class="hint mb" style="font-weight:800">شارات الإنجاز</div>
    ${tbl('<tr><th>الشارة</th><th>وصلت</th><th>المستوى</th><th>للي بعدها</th></tr>', bfRows)}
  </div>`;
}
