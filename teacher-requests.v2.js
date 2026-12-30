/* كارت طلبات الطلاب (تفعيل / رقم سري) جوه لوحة المعلم — للمدرس بس */
(function(){
  if(window.__tReq) return; window.__tReq=1;

  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }

  /* التوكن لازم يبقى جلسة المدرس مش الـanon key:
     الدوال access_list / access_set بتتحقق من is_teacher() وهي بتقارن auth.uid()،
     والـanon key مفيش معاه uid، فالكارت كان بيرجع فاضي للمدرس. */
  function authTok(){
    try{
      var c = (typeof sb !== 'undefined' && sb) ? sb : window.sb;
      if(!c || !c.auth || typeof c.auth.getSession !== 'function') return Promise.resolve(CFG.anon);
      return c.auth.getSession().then(function(r){
        var s = r && r.data && r.data.session;
        return (s && s.access_token) ? s.access_token : CFG.anon;
      }).catch(function(){ return CFG.anon; });
    }catch(e){ return Promise.resolve(CFG.anon); }
  }

  function rpc(fn, body){
    return authTok().then(function(t){
      return fetch(CFG.url+'/rest/v1/rpc/'+fn, {
        method:'POST',
        headers:{'content-type':'application/json','apikey':CFG.anon,'Authorization':'Bearer '+t},
        body:JSON.stringify(body||{})
      }).then(function(r){ return r.json(); });
    });
  }

  function kindLabel(k){ return k==='pin' ? 'نسيت الرقم السري' : 'حساب مش مفعّل'; }

  function rowHTML(r, archive){
    var st = r.status==='pending' ? '<span class="badge" style="background:#fef3c7;color:#92400e">معلّق</span>'
           : r.status==='done' ? '<span class="badge g">تم</span>'
           : '<span class="badge" style="background:#fee2e2;color:#991b1b">مرفوض</span>';
    var ph = String(r.phone||'');
    var wa = ph ? '<a href="https://wa.me/2' + (ph.charAt(0)==='0' ? ph.slice(1) : ph) + '" target="_blank" rel="noopener" style="margin-inline-start:6px">واتساب</a>' : '';
    var btns = r.status==='pending'
      ? '<button class="btn sm" data-ar-set="done" data-ar-id="'+r.id+'">تم</button> <button class="btn sm sec" data-ar-set="rejected" data-ar-id="'+r.id+'">رفض</button>'
      : '<button class="btn sm sec" data-ar-set="pending" data-ar-id="'+r.id+'">رجّع معلّق</button>';
    return '<div style="border-top:1px solid #e2e8f0;padding:10px 0">'
      + '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap">'
      + '<div><b>'+esc(r.name)+'</b> '+st+'</div>'
      + '<div class="mut" style="font-size:.85em">'+esc(r.at||'')+'</div></div>'
      + '<div class="mut" style="font-size:.9em;margin-top:4px">'+kindLabel(r.kind)+' • <span dir="ltr">'+esc(ph)+'</span>'+wa+'</div>'
      + (r.note ? '<div class="mut" style="font-size:.85em;margin-top:4px">'+esc(r.note)+'</div>' : '')
      + '<div style="margin-top:8px">'+btns+'</div></div>';
  }

  function render(list){
    var host = document.getElementById('t-req-body');
    if(!host) return;
    if(!Array.isArray(list)) list = [];
    var pend = list.filter(function(r){ return r.status === 'pending'; });
    var arch = list.filter(function(r){ return r.status !== 'pending'; });
    var badge = document.getElementById('t-req-count');
    if(badge){
      badge.textContent = pend.length ? (pend.length + ' معلّق') : (arch.length ? 'مفيش معلّق' : 'مفيش طلبات');
      badge.style.display = 'inline-block';
    }
    /* الافتراضي: المعلّق بس. اللي اتظبط بيتخفي ورا لينك صغير تحت. */
    var open = host.getAttribute('data-arch-open') === '1';
    host.innerHTML =
      (pend.length
        ? pend.slice(0, 30).map(function(r){ return rowHTML(r, false); }).join('')
        : '<div class="mut" style="font-size:.9em">مفيش طلبات محتاجة إجراء.</div>')
      + (arch.length
        ? '<div style="margin-top:10px"><a href="#" id="t-req-arch-tog" style="font-size:.85em">'
          + (open ? 'إخفاء اللي تم' : ('عرض اللي تم (' + arch.length + ')')) + '</a></div>'
          + '<div id="t-req-arch" style="margin-top:8px;display:' + (open ? 'block' : 'none') + '">'
          + arch.slice(0, 10).map(function(r){ return rowHTML(r, true); }).join('') + '</div>'
        : '');
    var tog = document.getElementById('t-req-arch-tog');
    if(tog) tog.onclick = function(ev){
      ev.preventDefault();
      var box = document.getElementById('t-req-arch');
      if(!box) return;
      var nowOpen = box.style.display !== 'none';
      box.style.display = nowOpen ? 'none' : 'block';
      host.setAttribute('data-arch-open', nowOpen ? '0' : '1');
      tog.textContent = nowOpen ? ('عرض اللي تم (' + arch.length + ')') : 'إخفاء اللي تم';
    };
    Array.prototype.forEach.call(host.querySelectorAll('[data-ar-set]'), function(b){
      b.onclick = function(){
        b.disabled = true;
        rpc('access_set', {p_id: Number(b.getAttribute('data-ar-id')), p_status: b.getAttribute('data-ar-set')})
          .then(function(j){ if(j && j.ok) load(); else { b.disabled=false; alert('مش عارفين نحدّث الطلب'); } })
          .catch(function(){ b.disabled=false; });
      };
    });
  }

  function load(){
    if(window.__TREQ_DUMMY){ render(window.__TREQ_DUMMY); return; }
    rpc('access_list', {}).then(render).catch(function(){});
  }

  function mount(){
    if(document.getElementById('t-req-card')) return;
    if(document.body.innerText.indexOf('لوحة تحكم المدرس') < 0) return;
    var host = document.querySelector('.wrap.mt') || document.querySelector('.wrap');
    if(!host) return;
    host.insertAdjacentHTML('afterbegin',
      '<div class="card" id="t-req-card" style="margin-bottom:14px">'
      + '<div class="sec-title" style="display:flex;justify-content:space-between;align-items:center;gap:8px">'
      + '<span style="display:flex;align-items:center;gap:8px"><span class="tic">✉</span><h2 class="h3k" style="margin:0">طلبات الطلاب</h2></span>'
      + '<span class="badge" id="t-req-count" style="display:none"></span></div>'
      + '<div id="t-req-body"><div class="mut" style="font-size:.9em">بنحمّل الطلبات…</div></div></div>');
    load();
  }

  var _vt = window.viewTeacher;
  if(typeof _vt === 'function'){
    window.viewTeacher = function(){ var r = _vt.apply(this, arguments); setTimeout(mount, 120); return r; };
  }
  document.addEventListener('DOMContentLoaded', function(){ setTimeout(mount, 800); });
  setInterval(function(){ if(!document.getElementById('t-req-card')) mount(); }, 4000);
})();

/* ===== pres-activity-f167: شاشة «المتصلين الآن والزيارات» + كارت نشاط الطالب (يستبدل النسخة القديمة اللي في index.html) ===== */
(function(){
  if(window.__presAct) return; window.__presAct=1;
  var LBL={home:'الرئيسية',att:'حضوري',grades:'درجاتي',exams:'الاختبارات',exam_take:'داخل اختبار',hw:'الواجبات',py:'ورشة بايثون',rank:'الترتيب والشارات',live:'حصص أونلاين',quiz:'مسابقة الفصل',oc:'المسابقة المفتوحة',oc_take:'داخل مسابقة',qb:'بنك الأسئلة',daily:'سؤال اليوم',proj:'المشروعات',cert:'الشهادات',idc:'بطاقة الطالب',ask:'اسأل المدرس',files:'دروس المنهج',ann:'الإعلانات',tools:'أدوات',extras:'إضافات',lessons:'الدروس',kirio:'منصة كيريو',fc:'فلاش كاردز',settings:'الإعدادات',rep:'تقرير ولي الأمر',week:'تقرير الأسبوع',an:'التحليلات',other:'قسم تاني'};
  function nm(a){ return LBL[a] || 'قسم تاني'; }
  function who(x){ try{ return PRES_ACT[x.act] || 'بيتصفح المنصة'; }catch(e){ return nm(x.act); } }

  window.tPres = async function(body,back){
    body.innerHTML='<div class="card">'+back+'<div class="center" style="padding:20px"><div class="spin" style="border-color:var(--pri);border-top-color:transparent"></div></div></div>';
    var r; try{ r = await api(sb.rpc('teacher_presence')); }catch(e){ body.innerHTML='<div class="card">'+back+'<div class="empty">'+esc(errMsg(e))+'</div></div>'; return; }
    if(!r){ body.innerHTML='<div class="card">'+back+'<div class="empty">غير متاح</div></div>'; return; }
    var now=Date.parse(r.now), st=r.students||[];
    var on=st.filter(function(x){ return x.last_seen && now-Date.parse(x.last_seen)<150000; });
    var rest=st.filter(function(x){ return on.indexOf(x)<0; });
    var row=function(x,live){
      var sub = live ? who(x) : (x.last_seen ? ('آخر ظهور: '+presWhen(x.last_seen)+' ('+presAgo(x.last_seen)+') · '+who(x)) : 'لسه ما دخلش');
      return '<div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #eef0f4">'
        +'<span style="width:11px;height:11px;border-radius:50%;flex:none;background:'+(live?'#22c55e':'#cbd5e1')+'"></span>'
        +'<div style="flex:1;min-width:0"><b style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(x.name)+'</b>'
        +'<span class="mut" style="font-size:.85em">'+esc(sub)+'</span></div>'
        +'<button class="btn sm sec" style="flex:none" onclick="tActivity(\''+x.id+'\',this.parentNode.querySelector(\'b\').textContent)">نشاط</button></div>';
    };
    var box=function(n,l){ return '<div style="flex:1;text-align:center;background:#f5f7ff;border-radius:12px;padding:10px 4px"><div style="font-size:1.6em;font-weight:800;color:var(--pri)">'+n+'</div><div class="mut" style="font-size:.78em">'+l+'</div></div>'; };
    var mx=Math.max(1,Math.max.apply(null,(r.days||[]).map(function(d){return d.n;}).concat([1])));
    var DN=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
    var bars=(r.days||[]).map(function(d){ var w=new Date(d.day+'T12:00:00'); return '<div style="flex:1;text-align:center"><div style="height:60px;display:flex;align-items:flex-end;justify-content:center"><div style="width:70%;background:var(--pri);border-radius:4px 4px 0 0;height:'+Math.round(d.n/mx*100)+'%;min-height:'+(d.n?3:0)+'px"></div></div><div style="font-size:.72em;font-weight:700">'+d.n+'</div><div class="mut" style="font-size:.66em">'+DN[w.getDay()]+'</div></div>'; }).join('');
    body.innerHTML='<div class="card">'+back
      +'<div class="sec-title"><span class="tic">'+ic('users',17)+'</span><h2 class="h3k">المتصلين الآن والزيارات</h2></div>'
      +'<div style="display:flex;gap:8px;margin-bottom:12px">'+box(on.length,'متصل الآن')+box(r.today||0,'زاروا النهارده')+box(r.week||0,'زاروا الأسبوع ده')+'</div>'
      +'<p class="mut" style="font-size:.82em;margin-bottom:10px">الأسبوع من السبت للجمعة. الأرقام بعدد الطلاب المسجلين اللي دخلوا (من أصل '+(r.total||0)+'). المتصل = ظهر في آخر دقيقتين ونص.</p>'
      +'<div style="display:flex;gap:4px;margin-bottom:14px">'+bars+'</div>'
      +'<h3 class="h4k" style="margin:6px 0">متصلين الآن ('+on.length+')</h3>'+(on.length?on.map(function(x){return row(x,true);}).join(''):'<div class="empty">مفيش حد متصل دلوقتي</div>')
      +'<h3 class="h4k" style="margin:14px 0 6px">باقي الطلاب</h3>'+rest.map(function(x){return row(x,false);}).join('')
      +'<p class="mut" style="font-size:.78em;margin-top:10px">دوس «نشاط» على أي طالب تشوف خط زمني لدخوله وتنقله بين الأقسام النهارده.</p>'
      +'<button class="btn sm sec" style="margin-top:12px" onclick="tExtrasOpen(\'pres\')">تحديث</button></div>';
  };

  window.tActivity = async function(sid, name){
    var d0=new Date();
    var day=d0.getFullYear()+'-'+('0'+(d0.getMonth()+1)).slice(-2)+'-'+('0'+d0.getDate()).slice(-2);
    var ev=[];
    try{ ev = (await api(sb.rpc('teacher_activity',{p_student:sid,p_day:day}))) || []; }catch(e){ ev=[]; }
    var sess=[], cur=null;
    ev.forEach(function(e){
      var mins=parseInt(e.t.slice(0,2),10)*60+parseInt(e.t.slice(3,5),10);
      if(!cur || mins-cur.last>20){ cur={items:[],from:e.t,last:mins}; sess.push(cur); }
      cur.items.push(e); cur.last=mins;
    });
    var html='<div style="font-weight:800;margin-bottom:2px">'+esc(name||'نشاط الطالب')+'</div><div class="mut" style="font-size:.85em;margin-bottom:8px">نشاط يوم '+day+'</div>';
    if(!ev.length){ html+='<div class="empty">مفيش نشاط مسجّل النهارده لسه. التسجيل بدأ من النهارده، فأي يوم قبل كده مش هيتسجل.</div>'; }
    sess.forEach(function(s,i){
      html+='<div style="border:1px solid #e2e8f0;border-radius:10px;padding:8px 10px;margin-bottom:8px">'
        +'<div style="font-size:12px;font-weight:800;color:#166534;margin-bottom:4px">دخول '+s.from+'</div>'
        + s.items.map(function(e){ return '<div style="display:flex;gap:8px;align-items:flex-start;padding:4px 0;border-top:1px solid #f1f5f9"><span style="font-size:11px;color:#64748b;min-width:42px;direction:ltr;text-align:right">'+e.t+'</span><span style="font-size:12.5px"><b>'+esc(nm(e.a))+'</b></span></div>'; }).join('')
        + (i<sess.length-1 ? '<div style="font-size:11px;color:#991b1b;font-weight:700;margin-top:4px">خروج (تقديري — بعد ٢٠ دقيقة سكون)</div>' : '')
        +'</div>';
    });
    var old=document.getElementById('actmodal'); if(old) old.remove();
    var d=document.createElement('div');
    d.id='actmodal';
    d.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:99999;display:flex;align-items:flex-end;justify-content:center';
    d.innerHTML='<div class="card" style="width:100%;max-width:520px;max-height:82vh;overflow:auto;border-radius:16px 16px 0 0;padding:14px">'+html
      +'<button class="btn sec" style="width:100%;margin-top:6px" onclick="document.getElementById(\'actmodal\').remove()">إغلاق</button></div>';
    d.onclick=function(e2){ if(e2.target===d) d.remove(); };
    document.body.appendChild(d);
  };
})();

/* ===== سلة المحذوفين (f168) — للمدرس بس ===== */
(function(){
  if(window.__tBin) return; window.__tBin=1;
  function fdate(iso){
    try{
      var d=new Date(iso);
      var s=d.toLocaleString('ar-EG',{timeZone:'Africa/Cairo',day:'2-digit',month:'2-digit',year:'numeric'});
      var t=d.toLocaleString('ar-EG',{timeZone:'Africa/Cairo',hour:'2-digit',minute:'2-digit'});
      return s+' · '+t;
    }catch(e){ return iso||''; }
  }
  window.tBin = async function(body, back){
    body.innerHTML='<div class="card">'+back+'<div class="center" style="padding:20px"><div class="spin" style="border-color:var(--pri);border-top-color:transparent"></div></div></div>';
    var rows;
    try{ rows = await api(sb.rpc('teacher_bin_list')); }
    catch(e){ body.innerHTML='<div class="card">'+back+'<div class="empty">'+esc(errMsg(e))+'</div></div>'; return; }
    if(rows===null || rows===undefined){ body.innerHTML='<div class="card">'+back+'<div class="empty">غير متاح</div></div>'; return; }
    var head='<div class="card">'+back
      +'<div class="sec-title"><span class="tic">'+ic('folder',17)+'</span><h2 class="h3k">سلة المحذوفين</h2></div>'
      +'<p class="mut" style="font-size:.85em;margin-bottom:12px">أي طالب بتحذفه بيتنقل هنا بكل بياناته (درجاته وحضوره ومحاولاته). تقدر ترجّعه في أي وقت.</p>';
    if(!rows.length){
      body.innerHTML = head + '<div class="empty">مفيش طلاب محذوفين دلوقتي 🎉</div></div>';
      return;
    }
    var list = rows.map(function(r){
      return '<div style="display:flex;align-items:center;gap:10px;padding:12px 0;border-top:1px solid #eef0f4">'
        +'<div style="flex:1;min-width:0">'
        +'<b style="display:block">'+esc(r.name||'—')+'</b>'
        +'<span class="mut" style="font-size:.82em">'+(r.group? esc(r.group)+' · ':'')+'اتحذف '+esc(fdate(r.deleted_at))+'</span>'
        +'</div>'
        +'<button class="btn sm" style="flex:none;width:auto;padding:9px 16px" onclick="tBinRestore(\''+r.id+'\',this)">استرجاع</button>'
        +'</div>';
    }).join('');
    body.innerHTML = head + '<div style="margin-top:6px">'+list+'</div></div>';
  };

  window.tBinRestore = async function(id, btn){
    if(!id) return;
    var old = btn ? btn.textContent : '';
    if(btn){ btn.disabled=true; btn.textContent='بيرجّع…'; }
    try{
      var r = await api(sb.rpc('teacher_restore_student',{p_student:id}));
      if(!r || !r.ok) throw new Error('مش راضي يرجّع');
      if(typeof toast==='function') toast('رجع تاني ✅');
      var b=document.getElementById('tbody');
      if(b && window.tBin) await window.tBin(b, '<button class="btn sm sec" style="margin-bottom:10px" onclick="tExtrasOpen(null)">رجوع</button>');
    }catch(e){
      if(typeof toast==='function') toast(errMsg(e),true);
      if(btn){ btn.disabled=false; btn.textContent=old; }
    }
  };
})();
