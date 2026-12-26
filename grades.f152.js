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
  const tblB=(head,body)=>`<div style="overflow-x:auto"><table style="width:100%;table-layout:fixed;font-size:11px">${head}${body}</table></div>`;
  const tbl=(head,body)=>`<div style="overflow-x:auto;-webkit-overflow-scrolling:touch"><table style="width:100%">${head}${body}</table></div>`;
  const lessons=(BK.lessons||[]).map(l=>{ const p=pc(Number(l.r||0),Number(l.n||0)); return `<tr><td>${esc(l.ut||'وحدة')} · ${esc(l.lt||'درس')}</td><td style="white-space:nowrap">${Number(l.n||0)}</td><td style="white-space:nowrap">${Number(l.r||0)}</td><td><span class="badge ${cl(p)}">${p==null?'—':p+'%'}</span></td></tr>`; }).join('');
  const attRows=(AT.recent||[]).map(a=>`<tr><td style="white-space:nowrap">${fd(a.d)}</td><td><span class="badge ${a.s==='present'?'g':a.s==='late'?'y':'r'}">${a.s==='present'?'حاضر':a.s==='late'?'متأخر':a.s==='absent'?'غايب':(a.s||'—')}</span></td></tr>`).join('');
  const bfRows=BF.map(b=>{ const v=b[2], t=b[3], unit=b[4]; let lvl=0; for(let i=0;i<t.length;i++){ if(v>=t[i]) lvl=i+1; } const nxt=t[lvl]; return `<tr><td>${b[0]}<div class="hint" style="margin:0">${b[1]}</div></td><td style="white-space:nowrap">${v} ${unit}</td><td>${lvl?`<span class="badge g">${lvl}/${t.length}</span>`:'<span class="badge b">لسه</span>'}</td><td class="mut" style="white-space:nowrap">${nxt?String(nxt-v):'أعلى'}</td></tr>`; }).join('');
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
    ${tblB('<colgroup><col style="width:34%"><col style="width:24%"><col style="width:22%"><col style="width:20%"></colgroup><tr><th>الشارة</th><th>وصلت</th><th>المستوى</th><th>الباقي</th></tr>', bfRows)}
  </div>`;
};

/* teacher-f153: «ظبط الشارات» بخمس مستويات (برونزية · فضية · ذهبية · ماسية · أسطورية) */
(function(){
  if(typeof BFAM==='undefined'||typeof bdCfgRender!=='function') return;
  var D={att:60,asm:120,exq:10,dly:30,ans:600,exn:20,hwk:40};
  var L={att:100,asm:200,exq:20,dly:60,ans:1200,exn:40,hwk:60};
  var NAMES=['برونزية','فضية','ذهبية','ماسية','أسطورية'];
  function E(s){ return (typeof esc==='function')?esc(s):String(s==null?'':s); }
  BFAM.forEach(function(f){ if(D[f.k]&&f.t.length===3){ f.t.push(D[f.k]); f.t.push(L[f.k]); } });

  window.applyBadgeCfg=function(v){
    BCFG={th:{}};
    if(v&&typeof v==='object'&&v.th&&typeof v.th==='object'){
      Object.keys(v.th).forEach(function(k){
        var a=v.th[k];
        if(!Array.isArray(a)) return;
        if(!BFAM.some(function(x){return x.k===k;})) return;
        var n=a.map(function(x){return Math.max(1,Math.min(9999,parseInt(x,10)||0));});
        if(n.length===3) n=n.concat([D[k]||n[2]*2,L[k]||n[2]*4]);
        if(n.length<5) return;
        n=n.slice(0,5);
        var ok=n.every(function(x){return x>0;});
        for(var i=1;i<5;i++){ if(!(n[i-1]<n[i])) ok=false; }
        if(ok) BCFG.th[k]=n;
      });
    }
    var man=null;
    if(v&&typeof v==='object'){ var q=parseInt(v.seq,10); if(q>0) BCFG.seq=q; }
    if(v&&typeof v==='object'&&Array.isArray(v.manual)&&v.manual.length){
      var seen={}; man=[];
      v.manual.forEach(function(m,i){ var id=Math.max(1,parseInt(m&&m.id,10)||(i+1)); if(seen[id]) return; seen[id]=1;
        var nm=String((m&&m.n)||'').trim().slice(0,24)||('شارة '+(i+1)); man.push(mbMake(id,nm,(m&&m.em)||'star')); });
    }
    if(!man||!man.length) man=TBG_DEF.map(function(x){return mbMake(x.id,x.n,x.em);});
    man.sort(function(a,b){return a.id-b.id;});
    TBG={}; man.forEach(function(m){ TBG[m.id]=m; });
    BFAM.forEach(function(f){
      var def=BFAM_DEF.find(function(d){return d.k===f.k;});
      var src=(BCFG.th[f.k]||(def&&def.t)||f.t).slice();
      if(src.length===3&&D[f.k]) src=src.concat([D[f.k],L[f.k]]);
      f.t=src.slice(0,5);
    });
  };

  function pad(d){
    d.th.forEach(function(x){
      var f=BFAM.find(function(y){return y.k===x.k;});
      var base=(f&&f.t)||[1,2,3,4,5];
      x.t=(x.t||[]).slice(0,5);
      for(var j=0;j<5;j++){ if(x.t[j]==null||x.t[j]==='') x.t[j]=base[j]; }
    });
    return d;
  }
  var _bdDraft=window.bdDraft;
  window.bdDraft=function(){ return pad(_bdDraft()); };

  window.bdReadInputs=function(d){
    d.th.forEach(function(x){ for(var j=0;j<5;j++){ var el=document.getElementById('bdt-'+x.k+'-'+j); if(el) x.t[j]=el.value; } });
    d.manual.forEach(function(m){ var n=document.getElementById('bdn-'+m.id); if(n) m.n=n.value; var s=document.getElementById('bds-'+m.id); if(s) m.em=s.value; });
    return d;
  };

  var _bdRender=window.bdCfgRender;
  window.bdCfgRender=function(d){
    _bdRender(d);
    var box=document.getElementById('bd-cfg'); if(!box) return;
    var dd=BD_DRAFT||pad(d||bdDraft()); BD_DRAFT=dd;
    var hdr=box.previousElementSibling;
    if(hdr&&hdr.classList&&hdr.classList.contains('row')&&hdr.textContent.indexOf('برونزية')>-1){ hdr.style.display='none'; }
    box.innerHTML=dd.th.map(function(x){
      var f=BFAM.find(function(y){return y.k===x.k;})||{n:x.k,d:'',u:''};
      var t=(x.t||[]).slice(0,5); while(t.length<5) t.push('');
      var cells=t.map(function(v,j){
        return '<div><div class="hint" style="font-size:10px;font-weight:700;line-height:1.3">'+NAMES[j]+'</div>'
          +'<input id="bdt-'+x.k+'-'+j+'" type="number" inputmode="numeric" min="1" max="9999" value="'+E(v)+'" aria-label="'+E(f.n)+' '+NAMES[j]+'" style="width:100%;max-width:60px;text-align:center;padding:6px 2px;margin-top:2px">'
          +'</div>';
      }).join('');
      return '<div style="padding:9px 0;border-bottom:1px dashed var(--line)">'
        +'<div><b>'+E(f.n)+'</b> <span class="hint">'+E(f.d)+' · بالـ'+E(f.u)+'</span></div>'
        +'<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin-top:6px;text-align:center">'+cells+'</div>'
        +'</div>';
    }).join('');
  };

  window.tSaveBadges=async function(){
    var d=bdReadInputs(bdDraft());
    var th={};
    for(var i=0;i<d.th.length;i++){
      var x=d.th[i]; var f=BFAM.find(function(y){return y.k===x.k;}); if(!f) continue;
      var a=(x.t||[]).slice(0,5).map(function(v){ return Math.max(0,Math.min(9999,parseInt(v,10)||0)); });
      if(a.length<5||a.some(function(v){return !v;})){ toast('كل الخمس خانات لازم تكون مليانة في «'+f.n+'»',true); return; }
      var ok=true; for(var j=1;j<5;j++){ if(!(a[j-1]<a[j])) ok=false; }
      if(!ok){ toast('أرقام «'+f.n+'» لازم تكون صاعدة: برونزية < فضية < ذهبية < ماسية < أسطورية',true); return; }
      th[x.k]=a;
    }
    var manual=[],seen={};
    for(var k=0;k<d.manual.length;k++){
      var m=d.manual[k]; var nm=String(m.n||'').trim().slice(0,24);
      if(!nm){ toast('اكتب اسم لكل شارة من شارات المعلم',true); return; }
      var id=Math.max(1,parseInt(m.id,10)||0); if(seen[id]) continue; seen[id]=1;
      manual.push({id:id,n:nm,em:(m.em||'star')});
    }
    if(!manual.length){ toast('سيب شارة واحدة على الأقل',true); return; }
    try{
      var seq=Math.max(d.seq||0,manual.reduce(function(n,m){return Math.max(n,m.id);},0));
      await api(sb.from('settings').upsert({key:'badges',value:{th:th,manual:manual,seq:seq}}));
      applyBadgeCfg({th:th,manual:manual,seq:seq}); BD_DRAFT=null;
      toast('اتحفظ، والطلاب هيشوفوا التغيير على طول'); trRender(); bdCfgRender();
    }catch(e){ toast(errMsg(e),true); }
  };
})();
/* cert-design-f154: التصميم الجديد للشهادة (مودرن نيفي) لكل الأنواع + صياغة المؤنث + منع تكرار «مسابقة» */
(function(){
  if(typeof tCertRender!=='function'){ return; }
  var FEM=['ganat','جنات','habiba','حبيبة','حبيبه','shorouk','شروق','shaimaa','شيماء','الشيماء','eman','ايمان','إيمان','toka','توكا','lily','ليلي','ليلى','maryam','مريم','salma','سلمى','nour','نور','hager','هاجر','aya','آية','اية','esraa','إسراء','اسراء','fatma','فاطمة','fatima','menna','منة','sara','سارة','reem','ريم','donia','دنيا','amira','أميرة','yasmin','ياسمين','rana','رنا','mai','مي','shahd','شهد','malak','ملك','jana','جنى','heba','هبة','nada','ندى','rawan','روان','marwa','مروة'];
  var MAL=['mohamed','mohammed','محمد','ahmed','احمد','أحمد','amr','عمرو','islam','اسلام','إسلام','abdullah','عبدالله','assem','عصوم','عاصم','mahmoud','محمود','mostafa','مصطفى','mustafa','يوسف','youssef','ali','علي','hassan','حسن','hussein','حسين','khaled','خالد','tamer','تامر','badr','بدر','omar','عمر','kareem','كريم','karim','tarek','طارق','adel','عادل','wael','وائل','ramy','رامي','hany','هاني','shady','شادي','ziad','زياد','yehia','يحيى','abdelrahman','عبدالرحمن','abdo','عبده','ebrahem','ibrahim','ابراهيم','إبراهيم','amir','أمير'];
  function firstWord(s){ s=String(s||'').trim().replace(/^ال/,''); return (s.split(/\s+/)[0]||'').toLowerCase(); }
  function genderOf(name){ var f=firstWord(name); if(FEM.indexOf(f)>=0) return 'f'; if(MAL.indexOf(f)>=0) return 'm'; return ''; }
  function cleanReason(reason,g){
    var r=String(reason||'').replace(/\s+/g,' ').trim();
    r=r.replace(/مسابقة\s*«\s*مسابقة\s*/g,'مسابقة «');
    r=r.replace(/^التفوق في/,'لتفوق في');
    if(g==='f'){
      r=r.replace(/لتفوقه(?!ا)/g,'لتفوقها').replace(/وحصوله(?!ا)/g,'وحصولها').replace(/لتميزه(?!ا)/g,'لتميزها').replace(/لاجتيازه(?!ا)/g,'لاجتيازها').replace(/لحصوله(?!ا)/g,'لحصولها').replace(/لنجاحه(?!ا)/g,'لنجاحها').replace(/تقديره(?!ا)/g,'تقديرها');
      r=r.replace(/^لتفوق في/,'لتفوقها في');
    } else if(g==='m'){
      r=r.replace(/لتفوقها/g,'لتفوقه').replace(/وحصولها/g,'وحصوله').replace(/لتميزها/g,'لتميزه').replace(/لاجتيازها/g,'لاجتيازه').replace(/لحصولها/g,'لحصوله').replace(/لنجاحها/g,'لنجاحه');
      r=r.replace(/^لتفوق في/,'لتفوقه في');
    }
    return r;
  }
  function E(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }

  var KIND='';
  window.certSetKind=function(k){ KIND=k||''; };
  if(typeof tCert==='function'){ var _tc=tCert; window.tCert=async function(id){
    KIND='teacher';
    try{ if(typeof sb!=='undefined'){ var rr=await sb.rpc('cert_grade_rank',{p_student:id}); if(rr&&rr.data) window.__certRank=rr.data; } }catch(e){}
    return _tc(id);
  }; }
  if(typeof sCertOpen==='function'){ var _so=sCertOpen; window.sCertOpen=async function(i){
    var it=(window._certItems||[])[i]; if(it&&it.k) KIND=it.k;
    try{ if(typeof sb!=='undefined'){ var rr=await sb.rpc('cert_grade_rank'); if(rr&&rr.data) window.__certRank=rr.data; } }catch(e){}
    return _so(i);
  }; }

  function kindLabel(reason){
    var r=String(reason||'');
    if(KIND==='lessons') return 'شهادة إتمام مسار الدروس';
    if(KIND==='oc') return 'شهادة تفوق في مسابقة';
    if(KIND==='grade') return 'شهادة تفوق';
    if(KIND==='teacher') return 'شهادة من المعلم';
    if(/مسابقة/.test(r)) return 'شهادة تفوق في مسابقة';
    if(/مادة البرمجة/.test(r)) return 'شهادة تفوق';
    return 'شهادة تقدير';
  }

  var STAMP='<svg viewBox="0 0 210 140" width="128" height="86"><g transform="rotate(-9 105 70)"><ellipse cx="105" cy="70" rx="94" ry="58" fill="none" stroke="#1e40af" stroke-width="4.5" opacity=".8"/><ellipse cx="105" cy="70" rx="85" ry="49" fill="none" stroke="#1e40af" stroke-width="1.5" opacity=".8"/><text x="105" y="63" text-anchor="middle" font-size="27" font-weight="900" fill="#1e40af" opacity=".85" style="font-family:inherit">عاصم حمزة</text><line x1="50" y1="76" x2="160" y2="76" stroke="#1e40af" stroke-width="1.5" opacity=".8"/><text x="105" y="102" text-anchor="middle" font-size="17.5" font-weight="700" fill="#1e40af" opacity=".85" style="font-family:inherit">معلم برمجة</text></g></svg>';

  var CSS=''+
  '.cert .frame.cb2{width:1000px;height:707px;padding:0;border:0;background:#fff;box-sizing:border-box;position:relative;overflow:hidden;text-align:right;color:#0b1b3a;direction:rtl;font-family:"RubikX","Rubik",Tahoma,"Segoe UI",sans-serif;transform-origin:top center;box-shadow:0 6px 24px rgba(15,23,42,.18)}'+
  '.cert .frame.cb2::before,.cert .frame.cb2::after{content:none;display:none}'+
  '.cert .frame.cb2 .b2-wm{position:absolute;left:34px;bottom:92px;font-size:172px;font-weight:900;color:#f5f8fc;letter-spacing:-10px;line-height:1;user-select:none}'+
  '.cert .frame.cb2 .b2-grid{position:absolute;inset:0;background-image:linear-gradient(#eef2f7 1px,transparent 1px),linear-gradient(90deg,#eef2f7 1px,transparent 1px);background-size:40px 40px;opacity:.55}'+
  '.cert .frame.cb2 .b2-band .b2-bot{position:absolute;bottom:22px;right:0;left:0;text-align:center;color:#38bdf8;font-size:13px;font-weight:800;letter-spacing:1px;direction:ltr;opacity:.9}'+
  '.cert .frame.cb2 .b2-band{position:absolute;right:0;top:0;bottom:0;width:118px;background:#0b1b3a;display:flex;align-items:center;justify-content:center}'+
  '.cert .frame.cb2 .b2-band .b2-v{writing-mode:vertical-rl;transform:rotate(180deg);color:#7dd3fc;font-size:11.5px;letter-spacing:3px;font-weight:800}'+
  '.cert .frame.cb2 .b2-band .b2-dots{position:absolute;top:24px;right:0;left:0;text-align:center;color:#38bdf8;font-weight:900;font-size:20px}'+
  '.cert .frame.cb2 .b2-pad{position:absolute;top:50px;right:160px;left:62px;text-align:right}'+
  '.cert .frame.cb2 .b2-top{display:flex;align-items:center;justify-content:flex-start;gap:13px}'+
  '.cert .frame.cb2 .b2-logo{width:78px;height:78px;border-radius:19px;background:#f8fafc;padding:5px;border:1px solid #e2e8f0}'+
  '.cert .frame.cb2 .b2-brand b{display:block;font-size:15.5px;font-weight:900}'+
  '.cert .frame.cb2 .b2-brand span{font-size:11.5px;color:#64748b;letter-spacing:.4px}'+
  '.cert .frame.cb2 .b2-lat{margin-top:44px;font-size:11px;letter-spacing:4.5px;color:#0ea5e9;font-weight:800}'+
  '.cert .frame.cb2 h1{margin:8px 0 0;font-size:60px;font-weight:900;letter-spacing:-1.5px;color:#0b1b3a;line-height:1.15}'+
  '.cert .frame.cb2 .b2-bar{width:112px;height:6px;background:#0ea5e9;border-radius:3px;margin:16px 0 24px}'+
  '.cert .frame.cb2 .b2-lead{font-size:17.5px;color:#475569}'+
  '.cert .frame.cb2 .b2-lead b{color:#0b1b3a}'+
  '.cert .frame.cb2 .b2-name{font-size:50px;font-weight:900;margin:14px 0 6px;color:#0284c7;line-height:1.3;max-width:770px;overflow-wrap:anywhere}'+
  '.cert .frame.cb2 .b2-reason{font-size:17px;color:#334155;line-height:1.95;max-width:778px}'+
  '.cert .frame.cb2 .b2-grp{font-size:14px;color:#64748b;margin-top:6px}'+
  '.cert .frame.cb2 .b2-kind{display:inline-block;margin-top:16px;background:#0b1b3a;color:#fff;font-size:11.5px;font-weight:800;border-radius:6px;padding:5px 12px;letter-spacing:.3px}'+
  '.cert .frame.cb2 .b2-ex{display:inline-block;margin:16px 14px 0 0;background:#fef3c7;color:#92400e;border:1px solid #fcd34d;font-size:11.5px;font-weight:800;border-radius:6px;padding:5px 12px}'+
  '.cert .frame.cb2 .b2-wish{margin-top:20px;font-size:15px;color:#64748b}'+
  '.cert .frame.cb2 .b2-bonus{margin-top:8px;font-size:12px;color:#0e7490;font-weight:700}'+
  '.cert .frame.cb2 .b2-bottom{position:absolute;left:62px;right:160px;bottom:46px;border-top:1px solid #e2e8f0;padding-top:16px;display:flex;align-items:flex-end;justify-content:space-between}'+
  '.cert .frame.cb2 .b2-cell{width:205px}'+
  '.cert .frame.cb2 .b2-cell.b2-l{text-align:left}'+
  '.cert .frame.cb2 .b2-cell .b2-line{height:1px;background:#cbd5e1;margin-bottom:7px}'+
  '.cert .frame.cb2 .b2-cell b{display:block;font-size:16.5px;color:#0b1b3a}'+
  '.cert .frame.cb2 .b2-cell span{font-size:11px;color:#64748b;letter-spacing:.3px}'+
  '.cert .frame.cb2 .b2-sigbox{height:64px;display:flex;align-items:flex-end;justify-content:center;margin-bottom:2px}'+
  '.cert .frame.cb2 .b2-sig{max-height:64px;max-width:210px;object-fit:contain;display:block;margin:0 auto}'+
  '.cert .frame.cb2 .b2-stamp{opacity:.95}'+
  '.cert .frame.cb2 .cqr{left:54px;top:40px;border:1px solid #e2e8f0;border-radius:8px;background:#fff;padding:5px;font-size:8px;line-height:1.35;color:#64748b}'+
  '@media print{.cert.xcw{height:auto!important;overflow:visible;max-width:none}.cert .frame.cb2{transform:none!important;box-shadow:none;margin:0 auto}.cert{max-width:none}}';

  function injectCss(){ var st=document.getElementById('cert-b2-css'); if(!st){ st=document.createElement('style'); st.id='cert-b2-css'; document.head.appendChild(st); } if(st.textContent!==CSS) st.textContent=CSS; }
  function pageStyle(){ if(document.getElementById('xc-page')) return; var st=document.createElement('style'); st.id='xc-page'; st.textContent='@page{size:A4 landscape;margin:6mm}'; document.head.appendChild(st); }

  function fit(){
    var f=document.getElementById('cert-frame'); if(!f||!f.classList.contains('cb2')) return;
    var w=f.parentElement; if(!w) return;
    var k=Math.min(1,(w.clientWidth||1000)/1000);
    f.style.transform='scale('+k+')'; w.style.height=Math.ceil(707*k)+'px'; w.style.overflow='hidden';
  }
  window.addEventListener('resize',function(){ try{ fit(); }catch(e){} });

  function paint(){
    var f=document.getElementById('cert-frame'); if(!f) return;
    injectCss(); pageStyle();
    var s=(typeof certStudent!=='undefined'&&certStudent)||{};
    var src=document.getElementById('cert-reason');
    var raw=src?src.value:'';
    var g=genderOf(s.name);
    var reason=cleanReason(raw,g);
    var label=kindLabel(reason);
    try{
      var rk=window.__certRank;
      if(rk&&rk.pct&&/مادة البرمجة/.test(reason)&&!/%/.test(reason)){
        reason=reason.replace(/[،.]\s*$/,'')+'، '+((g==='f'?'وحصولها':'وحصوله')+' على '+rk.pct+'% في الاختبارات');
      }
    }catch(e){}
    if(/مسابقة/.test(label)) reason=reason.replace(/(لتفوقها|لتفوقه|لاجتيازها|لاجتيازه|لتميزها|لتميزه)\s+في\s+مسابقة\s+«/g,'$1 في «').replace(/(لتفوقها|لتفوقه|لاجتيازها|لاجتيازه|لتميزها|لتميزه)\s+مسابقة\s+«/g,'$1 «');
    var gWord=g==='f'?'الطالبة':(g==='m'?'الطالب':'');
    var lead='يشهد <b>'+E((typeof S!=='undefined'&&S.brand&&S.brand.name)||'مستر عاصم حمزة')+'</b> '+E((typeof S!=='undefined'&&S.brand&&S.brand.title)||'معلم البرمجة والذكاء الاصطناعي')+' بأن'+(gWord?' '+gWord:'');
    var nm=String(s.name||'');
    var fs=nm.length>24?36:(nm.length>18?42:50);
    var qrEl=f.querySelector('.cqr');
    var qr=qrEl?qrEl.outerHTML:'';
    var x=(typeof window._xc!=='undefined')?window._xc:null;
    var ex=(x&&x.pct)?('<div class="b2-ex">تقدير امتياز · '+Number(x.pct)+'٪</div>'):'';
    var bonus=(x&&x.bonus)?'<div class="b2-bonus">أُضيفت ١٠ نقاط إلى رصيدك</div>':'';
    var date=(typeof L!=='undefined'&&L.fmtDateAr)?L.fmtDateAr(L.todayLocal()):'';
    var sig=(typeof S!=='undefined'&&S.signature)?('<div class="b2-sigbox"><img class="b2-sig" src="'+S.signature+'" alt="توقيع المعلم"></div>'):'<div class="b2-sigbox"></div>';
    var logo=(typeof LOGO_URI!=='undefined')?LOGO_URI:'';
    var brandN=(typeof S!=='undefined'&&S.brand&&S.brand.name)||'منصة البرمجة';
    var school=(typeof S!=='undefined'&&S.brand&&S.brand.school)||'';
    var tName=(typeof S!=='undefined'&&S.brand&&S.brand.name)||'عاصم حمزة';
    var hint=document.getElementById('xc-hint'); if(hint) hint.remove();
    var w=f.parentElement;
    f.className='frame cb2';
    f.removeAttribute('style');
    if(w){ w.classList.remove('xcw'); w.style.height=''; w.style.overflow=''; }
    f.innerHTML=
      '<div class="b2-wm">&lt;/&gt;</div><div class="b2-grid"></div>'+
      '<div class="b2-band"><div class="b2-dots">‹ ›</div><div class="b2-v">CERTIFICATE</div><div class="b2-bot">&lt;/&gt;</div></div>'+
      '<div class="b2-pad">'+
        '<div class="b2-top">'+(logo?('<img class="b2-logo" src="'+logo+'" alt="">'):'')+'<div class="b2-brand"><b>'+E(brandN)+'</b></div></div>'+
        '<div class="b2-lat">CERTIFICATE OF ACHIEVEMENT</div>'+
        '<h1>شهادة تقدير</h1>'+
        '<div class="b2-bar"></div>'+
        '<div class="b2-lead">'+lead+'</div>'+
        '<div class="b2-name" style="font-size:'+fs+'px">'+E(nm)+'</div>'+
        '<div class="b2-reason">'+E(reason)+'</div>'+
        (s.group_name?('<div class="b2-grp">شعبة '+E(s.group_name)+'</div>'):'')+
        '<div><span class="b2-kind">'+E(label)+'</span>'+ex+'</div>'+'<div class="b2-wish">مع أطيب التمنيات بدوام التوفيق والنجاح</div>'+
        bonus+
      '</div>'+
      '<div class="b2-bottom">'+
        '<div class="b2-cell">'+sig+'<div class="b2-line"></div><b>'+E(tName)+'</b><span>توقيع المعلم</span></div>'+
        '<div class="b2-stamp">'+STAMP+'</div>'+
        '<div class="b2-cell b2-l"><div class="b2-line"></div><b>'+E(date)+'</b><span>التاريخ</span></div>'+
      '</div>'+
      qr;
    fit(); setTimeout(fit,60);
    if(!document.getElementById('xc-hint') && window.innerWidth<760){
      var h=document.createElement('div'); h.id='xc-hint'; h.className='xhint no-print';
      h.textContent='الشهادة بالعرض: لف الموبايل عرضيًا عشان تشوفها أكبر';
      if(f.parentElement) f.parentElement.insertAdjacentElement('afterend',h);
    }
  }

  try{
    if(typeof ocRankTxt==='function'){ window.ocRankTxt=function(rank,part,closed){
      var ord=(typeof OC_ORD!=='undefined'&&OC_ORD[rank])||('رقم '+rank);
      return 'وحصوله '+(closed?'':'حاليًا ')+'على المركز '+ord+' من بين '+part+' مشاركين'; }; }
  }catch(e){}
  window.certRepaint=function(){ try{ paint(); }catch(e){} };
  var _prev=tCertRender;
  window.tCertRender=function(){
    try{ _prev.apply(null,arguments); }catch(e){}
    try{ paint(); }catch(e){}
  };
})();

window.__CERTVER="v7-778";
window.__BUILD_TAG='f166';
/* build-watch-f154: كشف النسخة الجديدة بمقارنة رقم البناء اللي جوه الملف بـ version.json، والتحديث بيجيب الملفات من غير كاش */
(function(){
  if(typeof checkBuild!=='function'||typeof buildUpdate!=='function') return;
  var FILES=['app.f151.js','grades.f152.js','app.f151.css'];
  var MY=String(window.__BUILD_TAG||'');
  function done(v){ try{ return localStorage.getItem('build_done_'+v)==='1'; }catch(e){ return false; } }
  /* بنقارن رقم النسخة اللي على السيرفر بالرقم اللي جوه الملف اللي شغال دلوقتي */
  window.latestBuild=function(){
    return fetch('version.json?bw='+Date.now(),{cache:'no-store'})
      .then(function(r){ return r.ok?r.json():null; })
      .then(function(j){
        var v=(j&&j.v)?String(j.v):'';
        if(!v) return null;
        if(!MY) return null;
        if(v===MY) return 'f151';
        if(done(v)) return 'f151';
        return 'f151@'+v;
      })
      .catch(function(){ return null; });
  };
  /* التحديث: نعلّم النسخة إنها اتعملت على الجهاز ده، نمسح الكاش، نحمّل الملفات من الشبكة ونسخّنها، وبعدين نعيد التحميل */
  window.buildUpdate=async function(id){
    var v=String(id||'').replace(/^f151@/,'');
    try{ localStorage.setItem('build_tried',id); }catch(e){}
    try{ if(v) localStorage.setItem('build_done_'+v,'1'); }catch(e){}
    try{ sessionStorage.removeItem('build_later'); }catch(e){}
    try{
      if('serviceWorker' in navigator){
        var rs=await navigator.serviceWorker.getRegistrations();
        await Promise.all(rs.map(function(r){ return r.unregister().catch(function(){}); }));
      }
    }catch(e){}
    try{
      if(window.caches&&caches.keys){
        var ks=await caches.keys();
        await Promise.all(ks.map(function(k){ return caches.delete(k).catch(function(){}); }));
      }
    }catch(e){}
    try{ await Promise.all(FILES.map(function(f){ return fetch(f,{cache:'reload'}).catch(function(){}); })); }catch(e){}
    try{ location.replace(location.pathname+'?x='+Date.now()); }
    catch(e){ location.href=location.pathname+'?x='+Date.now(); }
  };
})();
window.__BUILDWATCH='f154';

/* ex-th-web (f156): ستايل مميز تاني بلون تيل لاختبار الوحدة الثالثة — نفس أيقونة الشرارة وشارة «جديد» */
(function(){
  try{
    var st=document.getElementById('exth-web-css');
    if(!st){ st=document.createElement('style'); st.id='exth-web-css'; document.head.appendChild(st); }
    st.textContent=
      '.frow.ex-th-web{background:linear-gradient(270deg,#ccfbf1 0%,#f0fdfa 45%,#fff 100%);border-radius:12px;padding:11px 12px;border-bottom-color:transparent;border-inline-start:4px solid #0f766e;box-shadow:0 2px 10px rgba(15,118,110,.10)}'
     +'.frow.ex-th-web .avatar{background:linear-gradient(135deg,#0f766e,#14b8a6);color:#fff}'
     +'.frow.ex-th-web .ex-th-pill{background:#ccfbf1;color:#0f766e}'
     +'html[data-theme] .frow.ex-th-web{background:rgba(15,118,110,.18);border-inline-start-color:#14b8a6}'
     +'html[data-theme] .frow.ex-th-web .ex-th-pill{background:rgba(20,184,166,.22);color:#99f6e4}';
  }catch(e){}
  window.exThIcon=function(e){ var t=e&&e.theme?String(e.theme):''; return (t==='ai'||t==='web'||t==='gold'||t==='royal')?'spark':(t?'star':'book'); };
  window.exThPill=function(e){ var t=e&&e.theme?String(e.theme):''; return (t==='ai'||t==='web'||t==='gold'||t==='royal')?'<span class="ex-th-pill">'+ic('spark',11)+' جديد</span>':''; };
})();

/* ex-th-gold (f157): ستايل مميز تالت (ذهبي) لاختبار المتفوقين — نفس أيقونة الشرارة وشارة «جديد» */
(function(){
  try{
    var st=document.getElementById('exth-gold-css');
    if(!st){ st=document.createElement('style'); st.id='exth-gold-css'; document.head.appendChild(st); }
    st.textContent=
      '.frow.ex-th-gold{background:linear-gradient(270deg,#fde9b8 0%,#fffaef 45%,#fff 100%);border-radius:12px;padding:11px 12px;border-bottom-color:transparent;border-inline-start:4px solid #b45309;box-shadow:0 2px 10px rgba(180,83,9,.12)}'
     +'.frow.ex-th-gold .avatar{background:linear-gradient(135deg,#b45309,#f59e0b);color:#fff}'
     +'.frow.ex-th-gold .ex-th-pill{background:#fde9b8;color:#92400e}'
     +'html[data-theme] .frow.ex-th-gold{background:rgba(180,83,9,.18);border-inline-start-color:#f59e0b}'
     +'html[data-theme] .frow.ex-th-gold .ex-th-pill{background:rgba(245,158,11,.22);color:#fde68a}';
  }catch(e){}
})();

/* ex-th-royal (f158): ستايل مميز رابع (أزرق ملكي) لاختبار الوحدة الرابعة — نفس أيقونة الشرارة وشارة «جديد» */
(function(){
  try{
    var st=document.getElementById('exth-royal-css');
    if(!st){ st=document.createElement('style'); st.id='exth-royal-css'; document.head.appendChild(st); }
    st.textContent=
      '.frow.ex-th-royal{background:linear-gradient(270deg,#dbeafe 0%,#eff6ff 45%,#fff 100%);border-radius:12px;padding:11px 12px;border-bottom-color:transparent;border-inline-start:4px solid #1d4ed8;box-shadow:0 2px 10px rgba(29,78,216,.12)}'
     +'.frow.ex-th-royal .avatar{background:linear-gradient(135deg,#1e3a8a,#3b82f6);color:#fff}'
     +'.frow.ex-th-royal .ex-th-pill{background:#dbeafe;color:#1e40af}'
     +'html[data-theme] .frow.ex-th-royal{background:rgba(29,78,216,.18);border-inline-start-color:#3b82f6}'
     +'html[data-theme] .frow.ex-th-royal .ex-th-pill{background:rgba(59,130,246,.22);color:#bfdbfe}';
  }catch(e){}
})();

/* exam-rank-f163: ترتيب نتائج الاختبار — المركز والميدالية بيتحسبوا على:
   الدرجة النهائية الأعلى، وبعدها عدد مرات الخروج من الاختبار الأقل.
   المتعادلون في الاتنين بياخدوا نفس المركز ونفس الميدالية، والوقت/التاريخ
   بيستخدم لترتيب الصفوف جوه نفس المركز بس (الأقدم الأول). */
(function(){
  if(window.__examRankFix) return; window.__examRankFix=1;
  var orig=window.tExamEdit;
  if(typeof orig!=='function') return;
  var MED=['\uD83E\uDD47','\uD83E\uDD48','\uD83E\uDD49'];
  function stripMedal(t){
    var s=String(t==null?'':t);
    for(var i=0;i<MED.length;i++){ if(s.indexOf(MED[i])===0) s=s.slice(MED[i].length); }
    return s.replace(/^\s+/,'').replace(/\s+$/,'');
  }
  async function fixRanks(exId){
    var host=document.getElementById('tbody'); if(!host) return;
    var table=host.querySelector('table'); if(!table) return;
    var tbody=table.tBodies&&table.tBodies[0]; if(!tbody) return;
    var rows=Array.prototype.slice.call(tbody.rows).filter(function(tr){ return tr.querySelector('td'); });
    if(!rows.length) return;
    var att=[], exs=[];
    try{ att=await api(sb.from('exam_attempts').select('*').eq('exam_id',exId))||[]; }catch(e){ att=[]; }
    try{ exs=await api(sb.from('exam_starts').select('student_id,leaves').eq('exam_id',exId))||[]; }catch(e){ exs=[]; }
    var sorted=att.slice().sort(function(a,b){ return (b.score/(b.total||1))-(a.score/(a.total||1)); });
    if(sorted.length!==rows.length) return;
    var leavesOf={}; exs.forEach(function(x){ leavesOf[x.student_id]=Number(x.leaves||0); });
    var arr=sorted.map(function(a,i){
      var tot=Number(a.total)||0, sc=Number(a.score)||0;
      return { i:i, p: tot>0 ? sc/tot : -1, lv: leavesOf[a.student_id]||0, t: a.created_at? new Date(a.created_at).getTime() : 0 };
    });
    arr.sort(function(x,y){
      if(y.p!==x.p) return y.p-x.p;
      if(x.lv!==y.lv) return x.lv-y.lv;
      if(x.t!==y.t) return x.t-y.t;
      return x.i-y.i;
    });
    var prev=null, rank=0;
    arr.forEach(function(x,idx){
      var k=x.p+'|'+x.lv;
      if(k!==prev){ rank=idx+1; prev=k; }
      x.rank=rank;
    });
    arr.forEach(function(x){
      var tr=rows[x.i]; if(!tr) return;
      tbody.appendChild(tr);
      var td=tr.querySelector('td'); if(!td) return;
      td.textContent=(MED[x.rank-1]? MED[x.rank-1]+' ':'')+stripMedal(td.textContent);
    });
  }
  window.tExamEdit=async function(){
    var r=await orig.apply(this, arguments);
    try{ await fixRanks(arguments[0]); }catch(e){}
    return r;
  };
})();
/* pres-activity-f166: شاشة «المتصلين الآن والزيارات» + كارت نشاط الطالب (خط زمني) */
(function(){
  if(window.__presView) return; window.__presView=1;
  var LBL={home:'الرئيسية',att:'حضوري',grades:'درجاتي',exams:'الاختبارات',exam_take:'داخل اختبار',hw:'الواجبات',py:'ورشة بايثون',rank:'الترتيب والشارات',live:'حصص أونلاين',quiz:'مسابقة الفصل',oc:'المسابقة المفتوحة',oc_take:'داخل مسابقة',qb:'بنك الأسئلة',daily:'سؤال اليوم',proj:'المشروعات',cert:'الشهادات',idc:'بطاقة الطالب',ask:'اسأل المدرس',files:'دروس المنهج',ann:'الإعلانات',tools:'أدوات',extras:'إضافات',lessons:'الدروس',other:'قسم تاني'};
  function nm(a){ return LBL[a] || 'قسم تاني'; }
  function ago(ms){ var m=Math.round(ms/60000); if(m<1) return 'الآن'; if(m<60) return 'من '+m+' دقيقة'; var h=Math.round(m/60); if(h<24) return 'من '+h+' ساعة'; return 'من '+Math.round(h/24)+' يوم'; }
  function safe(s){ return String(s==null?'':s).replace(/'/g,'').replace(/"/g,''); }

  window.tPres = async function(body, back){
    body.innerHTML='<div class="card">'+back+'<div class="center" style="padding:20px"><div class="spin" style="border-color:var(--pri);border-top-color:transparent"></div></div></div>';
    var pr=null;
    try{ pr = await api(sb.rpc('teacher_presence')); }
    catch(e){ body.innerHTML='<div class="card">'+back+'<div class="empty">'+esc(errMsg(e))+'</div></div>'; return; }
    if(!pr){ body.innerHTML='<div class="card">'+back+'<div class="empty">مش مسموح</div></div>'; return; }
    var now=Date.parse(pr.now);
    var list=(pr.students||[]);
    var online=list.filter(function(s){ return s.last_seen && now-Date.parse(s.last_seen)<150000; });
    var box=function(n,l){ return '<div style="flex:1;min-width:70px;text-align:center;background:#f5f7ff;border-radius:12px;padding:10px 4px"><div style="font-size:1.5em;font-weight:800;color:var(--pri)">'+n+'</div><div class="mut" style="font-size:.78em">'+l+'</div></div>'; };
    body.innerHTML='<div class="card">'+back
      +'<div class="sec-title"><span class="tic">'+ic('users',17)+'</span><h2 class="h3k">المتصلين الآن والزيارات</h2></div>'
      +'<div style="display:flex;gap:8px;flex-wrap:wrap">'+box(online.length,'متصل الآن')+box(pr.today||0,'زاروا النهارده')+box(pr.week||0,'الأسبوع ده')+box(pr.total||0,'كل الطلاب')+'</div></div>'
      +'<div class="card"><div class="sec-title"><span class="tic">'+ic('clock',17)+'</span><h2 class="h3k">نشاط الطلاب النهارده</h2></div>'
      +(list.length ? list.map(function(s){
          var on=s.last_seen && now-Date.parse(s.last_seen)<150000;
          var when=s.last_seen ? ago(now-Date.parse(s.last_seen)) : 'ما دخلش';
          return '<div class="frow"><div class="grow"><b>'+esc(s.name)+'</b> <span class="badge '+(on?'g':'sec')+'">'+(on? nm(s.act) : when)+'</span>'
            +'<div class="hint">'+(on? 'داخل المنصة الآن' : 'آخر ظهور '+when+(s.act? ' · '+nm(s.act) : ''))+'</div></div>'
            +'<button class="btn sm sec" onclick="tActivity(\''+s.id+'\',\''+safe(s.name)+'\')">نشاط</button></div>';
        }).join('') : '<div class="empty">مفيش طلاب</div>')
      +'</div>';
  };

  window.tActivity = async function(sid, name){
    var d0=new Date();
    var day=d0.getFullYear()+'-'+('0'+(d0.getMonth()+1)).slice(-2)+'-'+('0'+d0.getDate()).slice(-2);
    var ev=[];
    try{ ev = await api(sb.rpc('teacher_activity',{p_student:sid,p_day:day})) || []; }catch(e){ ev=[]; }
    var sess=[], cur=null;
    ev.forEach(function(e){
      var mins=parseInt(e.t.slice(0,2),10)*60+parseInt(e.t.slice(3,5),10);
      if(!cur || mins-cur.last>20){ cur={items:[],from:e.t,last:mins}; sess.push(cur); }
      cur.items.push(e); cur.last=mins;
    });
    var html='<div style="font-weight:800;margin-bottom:2px">'+esc(name)+'</div><div class="mut" style="font-size:.85em;margin-bottom:8px">نشاط يوم '+day+'</div>';
    if(!ev.length){ html+='<div class="empty">مفيش نشاط مسجّل النهارده لسه.</div>'; }
    sess.forEach(function(s,i){
      html+='<div style="border:1px solid #e2e8f0;border-radius:10px;padding:8px 10px;margin-bottom:8px">'
        +'<div style="font-size:12px;font-weight:800;color:#166534;margin-bottom:4px">دخول '+s.from+'</div>'
        + s.items.map(function(e){ return '<div style="display:flex;gap:8px;align-items:flex-start;padding:4px 0;border-top:1px solid #f1f5f9"><span style="font-size:11px;color:#64748b;min-width:42px;direction:ltr;text-align:right">'+e.t+'</span><span style="font-size:12.5px"><b>'+nm(e.a)+'</b></span></div>'; }).join('')
        + (i<sess.length-1 ? '<div style="font-size:11px;color:#991b1b;font-weight:700;margin-top:4px">خروج (تقديري — بعد ٢٠ دقيقة سكون)</div>' : '')
        +'</div>';
    });
    var old=document.getElementById('actmodal'); if(old) old.remove();
    var d=document.createElement('div');
    d.id='actmodal';
    d.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:99999;display:flex;align-items:flex-end;justify-content:center';
    d.innerHTML='<div class="card" style="width:100%;max-width:520px;max-height:82vh;overflow:auto;border-radius:16px 16px 0 0;padding:14px">'+html
      +'<button class="btn sec" style="width:100%;margin-top:6px" onclick="document.getElementById(\'actmodal\').remove()">إغلاق</button></div>';
    d.onclick=function(ev2){ if(ev2.target===d) d.remove(); };
    document.body.appendChild(d);
  };
})();
