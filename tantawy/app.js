/* مكتبة تلاوات الشيخ محمد عبد الوهاب الطنطاوي */
(function(){
'use strict';
var AR='٠١٢٣٤٥٦٧٨٩';
function ar(n){return String(n).replace(/[0-9]/g,function(d){return AR[+d]});}
function ad(t){return String(t).replace(/[0-9]/g,function(d){return AR[+d]});}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]});}
function fmt(s){s=Math.max(0,Math.round(s||0));var h=Math.floor(s/3600),m=Math.floor((s%3600)/60),x=s%60;
 var t=(h?(h<10?'0':'')+h+':':'')+(h?('0'+m).slice(-2):m)+':'+('0'+x).slice(-2);return ar(t);}
function fmtLong(s){s=Math.round(s||0);var h=Math.floor(s/3600),m=Math.round((s%3600)/60);if(h&&m)return ar(h)+' ساعة و'+ar(m)+' دقيقة';if(h)return ar(h)+' ساعة';return ar(m)+' دقيقة';}

var DATA=[],META={},BYID={},SURAS=[],state={view:'home',arg:null,q:''},queue=[],qi=-1;
var SURA_NAMES=["الفاتحة","البقرة","آل عمران","النساء","المائدة","الأنعام","الأعراف","الأنفال","التوبة","يونس","هود","يوسف","الرعد","إبراهيم","الحجر","النحل","الإسراء","الكهف","مريم","طه","الأنبياء","الحج","المؤمنون","النور","الفرقان","الشعراء","النمل","القصص","العنكبوت","الروم","لقمان","السجدة","الأحزاب","سبأ","فاطر","يس","الصافات","ص","الزمر","غافر","فصلت","الشورى","الزخرف","الدخان","الجاثية","الأحقاف","محمد","الفتح","الحجرات","ق","الذاريات","الطور","النجم","القمر","الرحمن","الواقعة","الحديد","المجادلة","الحشر","الممتحنة","الصف","الجمعة","المنافقون","التغابن","الطلاق","التحريم","الملك","القلم","الحاقة","المعارج","نوح","الجن","المزمل","المدثر","القيامة","الإنسان","المرسلات","النبأ","النازعات","عبس","التكوير","الانفطار","المطففين","الانشقاق","البروج","الطارق","الأعلى","الغاشية","الفجر","البلد","الشمس","الليل","الضحى","الشرح","التين","العلق","القدر","البينة","الزلزلة","العاديات","القارعة","التكاثر","العصر","الهمزة","الفيل","قريش","الماعون","الكوثر","الكافرون","النصر","المسد","الإخلاص","الفلق","الناس"];

var au=document.getElementById('au'),player=document.getElementById('player'),panel=document.getElementById('panel');
bindInstall();registerSW();
var POS_KEY='tantawy.pos',LAST_KEY='tantawy.last',panelShown=0;

/* ---------- النبذة ---------- */
(function(){
 var bio=document.getElementById('bio'),tg=document.getElementById('biotog');
 if(!bio||!tg)return;
 function set(open){bio.classList.toggle('open',open);tg.textContent=open?'أقل':'اقرأ المزيد';}
 set(window.innerWidth>860);
 tg.onclick=function(){set(!bio.classList.contains('open'));};
})();

/* ---------- تحميل البيانات ---------- */
function boot(){
 Promise.all([
   fetch('data.json?v=2').then(function(r){if(!r.ok)throw new Error('data');return r.json();}),
   fetch('meta.json?v=2').then(function(r){return r.ok?r.json():{};}).catch(function(){return {};})
 ]).then(function(res){
   DATA=res[0];META=res[1]||{};
   DATA.forEach(function(r){BYID[r.i]=r;});
   SURAS=SURA_NAMES.map(function(n,i){return {n:i+1,name:n,rows:DATA.filter(function(r){return r.s&&r.s.indexOf(i+1)>-1;})};});
   seedNodes();bootNodes();buildChips();bindNav();bindPanel();route();bindPlayer();showResume();warmResume();
 }).catch(function(){
   document.getElementById('view').innerHTML='<div class="empty">تعذّر تحميل البيانات. راجع الاتصال بالإنترنت وحاول تاني.</div>';
 });
}

/* ---------- الشريط ---------- */
function buildChips(){
 var c=[['home','الرئيسية'],['all','كل التلاوات'],['mushaf','المصحف المرتل'],['juz','المصحف بالأجزاء'],['moj','الحفلات المجودة'],['khash','تسجيلات وحفلات'],['suras','فهرس السور'],['places','الأماكن'],['years','السنوات']];
 var el=document.getElementById('snlist');
 el.innerHTML=c.map(function(x){return '<button class="snitem" data-v="'+x[0]+'"><span class="dot"></span><span>'+esc(x[1])+'</span></button>';}).join('');
 el.addEventListener('click',function(e){var b=e.target.closest('.snitem');if(!b)return;go(b.dataset.v);closeNav();});
}
function markChips(){
 var v=state.view;
 [].forEach.call(document.querySelectorAll('.snitem'),function(b){
  b.classList.toggle('on', b.dataset.v===v || (v==='sura'&&b.dataset.v==='suras') || (v==='place'&&b.dataset.v==='places') || (v==='year'&&b.dataset.v==='years') || (v==='search'&&b.dataset.v==='all'));
 });
}

/* ---------- التوجيه ---------- */
function go(v,arg){var h='#/'+v+(arg!=null?'/'+encodeURIComponent(arg):'');if(location.hash===h){route();}else{location.hash=h;}}
function route(){
 var h=location.hash.replace(/^#\/?/,'');var p=h.split('/');
 var v=p[0]||'home', arg=p[1]?decodeURIComponent(p[1]):null;
 state.view=v;state.arg=arg;state.q=document.getElementById('q').value.trim();
 markChips();render();
}

/* ---------- صفوف ---------- */
function rowHTML(r,onId){
 var m=[];
 if(r.p)m.push('<span>'+esc(r.p)+'</span>');
 if(r.y)m.push('<span>'+ar(r.y)+'م</span>');
 if(r.s&&r.s.length&&r.sec!=='mushaf')m.push('<span>'+r.s.slice(0,3).map(function(n){return esc(SURA_NAMES[n-1]);}).join(' · ')+(r.s.length>3?' …':'')+'</span>');
 var meta=m.length?m.join('<i>·</i>'):'';
 return '<button class="row'+(onId===r.i?' on':'')+'" data-id="'+r.i+'">'+
  '<span class="play">'+(onId===r.i?'❚❚':'▶')+'</span>'+
  '<span class="txt"><span class="ttl">'+esc(ad(String(r.t).replace(/\s*[-–]+\s*$/,'')))+'</span>'+(meta?'<span class="meta">'+meta+'</span>':'')+'</span>'+
  '<span class="dur">'+fmt(r.d)+'</span></button>';
}
function pitemHTML(r,onId){
 var m=[r.p,r.y?ar(r.y)+'م':''].filter(Boolean).join(' · ');
 return '<button class="pitem'+(onId===r.i?' on':'')+'" data-id="'+r.i+'">'+
  '<span class="dot">'+(onId===r.i?'❚❚':'▶')+'</span>'+
  '<span class="t">'+esc(ad(String(r.t).replace(/\s*[-–]+\s*$/,'')))+(m?'<span class="m">'+esc(m)+'</span>':'')+'</span>'+
  '<span class="d">'+fmt(r.d)+'</span></button>';
}
function listBlock(title,rows,limit){
 if(!rows.length)return '<div class="empty">مفيش تلاوات هنا.</div>';
 var shown=rows.slice(0,limit||80);
 var h='<div class="ghead"><h2>'+esc(title)+'</h2><span class="cnt">'+ar(rows.length)+' تلاوة</span><span class="rule"></span></div>';
 h+='<div class="rows">'+shown.map(function(r){return rowHTML(r);}).join('')+'</div>';
 if(rows.length>shown.length)h+='<button class="more">عرض الباقي ('+ar(rows.length-shown.length)+')</button>';
 return h;
}

/* ---------- العرض ---------- */
function render(){
 var v=state.view,arg=state.arg,q=state.q,el=document.getElementById('view'),h='';
 if(q){h=searchView(q);el.innerHTML=h;after();updatePanel();return;}
 if(v==='home'){
  h='<div class="cards">'+
   card('mushaf','المصحف المرتل','١١٤ سورة كاملة',META.mushaf)+
   card('juz','المصحف المرتل بالأجزاء','٣٠ جزءًا مرتلة',META.juz)+
   card('moj','الحفلات المجودة','تسجيلات خارجية وحفلات',META.moj)+
   card('khash','تسجيلات وحفلات','تلاوات من مساجد ومناسبات',META.khash)+
   card('suras','فهرس السور','كل تلاوات كل سورة',114)+
   card('places','الأماكن','المساجد والقرى والبلاد',META.places)+
   card('years','السنوات','من السبعينات إلى ٢٠١٣',META.years)+
  '</div>';
  h+='<div class="ghead"><h2>من المصحف المرتل</h2><span class="cnt">'+ar(META.mushaf||114)+' سورة</span><span class="rule"></span></div>';
  h+='<div class="rows">'+DATA.filter(function(r){return r.sec==='mushaf';}).slice(0,6).map(function(r){return rowHTML(r);}).join('')+'</div>';
  h+='<div class="ghead"><h2>من التسجيلات والحفلات</h2><span class="cnt">'+ar(DATA.length)+' تلاوة · '+fmtLong((META.hours||0)*3600)+'</span><span class="rule"></span></div>';
  h+='<div class="rows">'+DATA.filter(function(r){return r.sec==='khash';}).slice(0,8).map(function(r){return rowHTML(r);}).join('')+'</div>';
 }
 else if(v==='all')h=listBlock('كل التلاوات',DATA,80);
 else if(v==='mushaf')h=listBlock('المصحف المرتل',DATA.filter(function(r){return r.sec==='mushaf';}),120);
 else if(v==='juz')h=listBlock('المصحف المرتل بالأجزاء',DATA.filter(function(r){return r.sec==='juz';}),40);
 else if(v==='moj')h=listBlock('الحفلات المجودة والتسجيلات الخارجية',DATA.filter(function(r){return r.sec==='moj';}),60);
 else if(v==='khash')h=listBlock('تسجيلات وحفلات',DATA.filter(function(r){return r.sec==='khash';}),80);
 else if(v==='suras')h=surasView();
 else if(v==='sura'){
  var n=+arg,sr=SURAS[n-1];
  h='<button class="chip" data-back="suras">← فهرس السور</button><div class="ghead"><h2>سورة '+esc(sr.name)+'</h2><span class="cnt">'+ar(sr.rows.length)+' تلاوة</span><span class="rule"></span></div>';
  h+=sr.rows.length?('<div class="rows">'+sr.rows.map(function(r){return rowHTML(r);}).join('')+'</div>'):'<div class="empty">مفيش تلاوات مسجّلة للسورة دي في المكتبة.</div>';
 }
 else if(v==='places')h=tagsView('places');
 else if(v==='place'){
  var rs=DATA.filter(function(r){return r.p===arg;});
  h='<button class="chip" data-back="places">← الأماكن</button>'+listBlock(arg,rs,100);
 }
 else if(v==='years')h=tagsView('years');
 else if(v==='year'){
  var ry=DATA.filter(function(r){return String(r.y)===String(arg);});
  h='<button class="chip" data-back="years">← السنوات</button>'+listBlock('تلاوات سنة '+ar(arg)+'م',ry,100);
 }
 else h=listBlock('كل التلاوات',DATA,80);
 el.innerHTML=h;after();updatePanel();
}
function card(v,t,s,n){return '<button class="card" data-go="'+v+'"><span class="n">'+ar(n||0)+'</span><b>'+esc(t)+'</b><small>'+esc(s)+'</small></button>';}
function surasView(){
 var h='<div class="ghead"><h2>فهرس السور</h2><span class="cnt">١١٤ سورة</span><span class="rule"></span></div><div class="suras">';
 h+=SURAS.map(function(s){return '<button class="sura" data-sura="'+s.n+'"><span class="no">'+ar(s.n)+'</span><span class="n2">'+esc(s.name)+'</span></button>';}).join('');
 return h+'</div>';
}
function tagsView(kind){
 var map={},rows=DATA;
 rows.forEach(function(r){var k=kind==='places'?r.p:r.y;if(!k)return;map[k]=(map[k]||0)+1;});
 var keys=Object.keys(map).sort(function(a,b){return kind==='years'?(a-b):(map[b]-map[a]);});
 var h='<div class="ghead"><h2>'+(kind==='places'?'الأماكن':'السنوات')+'</h2><span class="cnt">'+ar(keys.length)+'</span><span class="rule"></span></div><div class="tagcloud">';
 h+=keys.map(function(k){return '<button class="tag" data-'+(kind==='places'?'place':'year')+'="'+esc(k)+'">'+esc(kind==='years'?ar(k)+'م':k)+' <span class="c">'+ar(map[k])+'</span></button>';}).join('');
 return h+'</div>';
}
function searchView(q){
 var t=q.toLowerCase();
 var rs=DATA.filter(function(r){return hay(r).indexOf(t)>-1;});
 if(!rs.length)return '<div class="empty">مفيش نتائج لـ«'+esc(q)+'». جرّب اسم سورة أو مكان أو سنة.</div>';
 return listBlock('نتائج البحث',rs,100);
}
function hay(r){return (r.t+' '+(r.p||'')+' '+(r.y||'')+' '+(r.s||[]).map(function(n){return SURA_NAMES[n-1];}).join(' ')).toLowerCase();}
function after(){
 var el=document.getElementById('view');
 el.querySelectorAll('[data-go]').forEach(function(b){b.onclick=function(){go(b.dataset.go);};});
 el.querySelectorAll('[data-back]').forEach(function(b){b.onclick=function(){go(b.dataset.back);};});
 el.querySelectorAll('[data-sura]').forEach(function(b){b.onclick=function(){go('sura',b.dataset.sura);};});
 el.querySelectorAll('[data-place]').forEach(function(b){b.onclick=function(){go('place',b.dataset.place);};});
 el.querySelectorAll('[data-year]').forEach(function(b){b.onclick=function(){go('year',b.dataset.year);};});
 el.querySelectorAll('.row').forEach(function(b){bindRow(b,onRow);});
 el.querySelectorAll('.more').forEach(function(b){
  b.onclick=function(){
   var rowsEl=b.previousElementSibling,all=currentRows(),start=rowsEl.children.length;
   var frag=document.createElement('div');
   frag.innerHTML=all.slice(start,start+150).map(function(r){return rowHTML(r);}).join('');
   [].slice.call(frag.children).forEach(function(n){rowsEl.appendChild(n);});
   rowsEl.querySelectorAll('.row').forEach(function(x){bindRow(x,onRow);});
   if(start+150>=all.length)b.remove();else b.textContent='عرض الباقي ('+ar(all.length-start-150)+')';
  };
 });
}
function currentRows(){
 var v=state.view,arg=state.arg,q=state.q;
 if(q){var t=q.toLowerCase();return DATA.filter(function(r){return hay(r).indexOf(t)>-1;});}
 if(v==='all'||v==='home')return DATA;
 if(v==='mushaf')return DATA.filter(function(r){return r.sec==='mushaf';});
 if(v==='juz')return DATA.filter(function(r){return r.sec==='juz';});
 if(v==='moj')return DATA.filter(function(r){return r.sec==='moj';});
 if(v==='khash')return DATA.filter(function(r){return r.sec==='khash';});
 if(v==='sura')return SURAS[+arg-1]?SURAS[+arg-1].rows:[];
 if(v==='place')return DATA.filter(function(r){return r.p===arg;});
 if(v==='year')return DATA.filter(function(r){return String(r.y)===String(arg);});
 return DATA;
}
function currentTitle(){
 var v=state.view,arg=state.arg;
 if(state.q)return 'نتائج البحث';
 if(v==='home'||v==='all')return 'كل التلاوات';
 if(v==='mushaf')return 'المصحف المرتل';
 if(v==='juz')return 'المصحف المرتل بالأجزاء';
 if(v==='moj')return 'الحفلات المجودة';
 if(v==='khash')return 'تسجيلات وحفلات';
 if(v==='sura')return 'سورة '+(SURAS[+arg-1]?SURAS[+arg-1].name:'');
 if(v==='place')return arg;
 if(v==='year')return 'سنة '+ar(arg);
 return 'قائمة التلاوات';
}

/* ---------- اللوحة الجانبية ---------- */
function updatePanel(){
 var rows=currentRows();
 document.getElementById('panelTitle').textContent=currentTitle();
 document.getElementById('panelCount').textContent=ar(rows.length)+' تلاوة';
 var list=document.getElementById('plist');
 list.innerHTML=rows.slice(0,60).map(function(r){return pitemHTML(r,cur&&cur.i);}).join('')+
   (rows.length>60?'<button class="pmore">عرض المزيد ('+ar(rows.length-60)+')</button>':'');
 bindPanelRows();
}
function bindPanelRows(){
 var list=document.getElementById('plist');
 list.querySelectorAll('.pitem').forEach(function(b){bindRow(b,play);});
 var more=list.querySelector('.pmore');
 if(more)more.onclick=function(){
   var rows=currentRows(),start=list.querySelectorAll('.pitem').length;
   var frag=document.createElement('div');
   frag.innerHTML=rows.slice(start,start+80).map(function(r){return pitemHTML(r,cur&&cur.i);}).join('');
   [].slice.call(frag.children).forEach(function(n){list.insertBefore(n,more);});
   bindPanelRows();
   if(start+80>=rows.length)more.remove();else more.textContent='عرض المزيد ('+ar(rows.length-start-80)+')';
 };
}
function markPanel(){
 var list=document.getElementById('plist');
 list.querySelectorAll('.pitem').forEach(function(b){
  var on=cur&&b.dataset.id===cur.i;
  b.classList.toggle('on',!!on);
  var d=b.querySelector('.dot');if(d)d.textContent=on&&!au.paused?'❚❚':'▶';
 });
}
function openPanel(){
 panelShown=1;
 if(window.innerWidth<=900){closeNav();panel.classList.add('open');document.getElementById('overlay').classList.add('on');}
 else{panel.hidden=false;document.getElementById('panelToggle').textContent='إخفاء القائمة';}
}
function closePanel(){
 panelShown=0;
 if(window.innerWidth<=900){panel.classList.remove('open');document.getElementById('overlay').classList.remove('on');}
 else{panel.hidden=true;document.getElementById('panelToggle').textContent='قائمة التلاوات';}
}
function togglePanel(){
 if(window.innerWidth<=900){ panel.classList.contains('open')?closePanel():openPanel(); }
 else { panel.hidden?openPanel():closePanel(); }
}
function openNav(){
 var nav=document.getElementById('snav'),ov=document.getElementById('overlay'),btn=document.getElementById('navToggle');
 if(window.innerWidth>900)return;
 closePanel();
 nav.classList.add('open');ov.classList.add('on');
 if(btn)btn.setAttribute('aria-expanded','true');
}
function closeNav(){
 var nav=document.getElementById('snav'),ov=document.getElementById('overlay'),btn=document.getElementById('navToggle');
 if(!nav)return;
 nav.classList.remove('open');
 var panelEl=document.getElementById('panel');
 if(!(panelEl&&panelEl.classList.contains('open')))ov.classList.remove('on');
 if(btn)btn.setAttribute('aria-expanded','false');
}
function bindNav(){
 var t=document.getElementById('navToggle'),c=document.getElementById('snavClose');
 if(t)t.onclick=function(){var n=document.getElementById('snav');if(n.classList.contains('open'))closeNav();else openNav();};
 if(c)c.onclick=closeNav;
}
function bindPanel(){
 document.getElementById('panelToggle').onclick=togglePanel;
 document.getElementById('panelClose').onclick=closePanel;
 document.getElementById('overlay').onclick=function(){closePanel();closeNav();};
 document.getElementById('listBtn').onclick=togglePanel;
 if(window.innerWidth>900){panel.hidden=false;panelShown=1;}
 else{panel.hidden=false;panelShown=0;}
 window.addEventListener('resize',function(){
  if(window.innerWidth>900)closeNav();
  if(window.innerWidth>900){panel.classList.remove('open');document.getElementById('overlay').classList.remove('on');panel.hidden=!panelShown?true:false;if(!panelShown)panel.hidden=true;}
 });
}

/* ---------- تثبيت التطبيق ---------- */
var deferredInstall=null;
function isStandalone(){
 try{return (window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;}catch(e){return false;}
}
function isIOS(){
 var ua=navigator.userAgent||'';
 return /iPad|iPhone|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
}
function bindInstall(){
 var card=document.getElementById('installCard'),btn=document.getElementById('installBtn'),note=document.getElementById('installNote');
 if(!card||!btn)return;
 if(isStandalone()){card.hidden=true;return;}
 if(isIOS()){
  btn.hidden=true;
  note.innerHTML='من سفاري: اضغط زرار المشاركة <b style="color:var(--em)">⬆︎</b> ثم «إضافة إلى الشاشة الرئيسية» ثم «إضافة».';
  card.hidden=false;
  return;
 }
 window.addEventListener('beforeinstallprompt',function(e){
  e.preventDefault();deferredInstall=e;
  btn.hidden=false;card.hidden=false;
 });
 window.addEventListener('appinstalled',function(){deferredInstall=null;card.hidden=true;});
 btn.onclick=function(){
  if(!deferredInstall){card.hidden=true;return;}
  deferredInstall.prompt();
  deferredInstall.userChoice.then(function(c){
   if(c&&c.outcome==='accepted')card.hidden=true;
   deferredInstall=null;
  }).catch(function(){deferredInstall=null;});
 };
}
function registerSW(){
 if(!('serviceWorker' in navigator))return;
 if(location.protocol==='file:')return;
 try{navigator.serviceWorker.register('sw.js',{scope:'./'}).catch(function(){});}catch(e){}
}

/* ---------- المشغل ---------- */
var cur=null,tries=0,stallTimer=null,dragging=false;
function onRow(id){
 if(cur&&cur.i===id&&!au.paused){au.pause();return;}
 if(cur&&cur.i===id&&au.paused){au.play();return;}
 play(id);
}
/* تشغيل سريع: نبدأ تحميل المقطع من أول لمسة على الصف قبل ما تكتمل الضغطة */
var warmId=null,warmTimer=null;
function bindRow(b,fn){
 var id=b.dataset.id;
 b.onpointerdown=function(){warm(id);};
 b.onclick=function(){fn(id);};
}
function warm(id){
 if(!id)return;
 if(cur&&cur.i===id&&!au.paused)return;
 clearTimeout(warmTimer);
 warmTimer=setTimeout(function(){warmNow(id);},80);
}
function warmNow(id){
 var r=BYID[id];if(!r)return;
 if(!au.paused)return; /* متسيبش التشغيل الشغال ينقطع */
 if(warmId===id)return;
 if(cur&&cur.i===id&&au.readyState>0)return;
 var src=resolveUrl(r.u),full=absUrl(src);
 if(au.src===full&&au.readyState>0)return;
 warmId=id;au.preload='auto';au.src=src;au.load();
}
function play(id){
 var r=BYID[id];if(!r)return;
 cur=r;tries=0;queue=currentRows();qi=queue.findIndex(function(x){return x.i===id;});
 if(qi<0){queue=[r];qi=0;}
 player.classList.add('up');
 document.getElementById('pt').textContent=r.t;
 document.getElementById('pm').textContent=[r.p,r.y?ar(r.y)+'م':'',r.sec==='mushaf'?'المصحف المرتل':''].filter(Boolean).join(' · ');
 var sk=document.getElementById('seek');
 sk.max=Math.max(1,Math.round(r.d||1));sk.value=0;sk.style.setProperty('--p','0%');
 document.getElementById('tot').textContent=fmt(r.d);
 document.getElementById('cur').textContent='٠:٠٠';
 markRows();markPanel();
 load(r.u,0);
 try{localStorage.setItem(LAST_KEY,JSON.stringify({i:r.i}));}catch(e){}
}
function absUrl(u){try{return new URL(u,document.baseURI).href;}catch(e){return u;}}
/* ---------- تسريع البدء ----------
   أرشيف الإنترنت بيحوّل رابط التحميل لسيرفر تخزين (node) وده بيضيّع وقت في أول تشغيل.
   بنتعلم السيرفر مرة واحدة لكل مجموعة، ونستخدمه بعد كده على طول، وبنسخّن الاتصال بيه. */
var NODE_KEY='tantawy.nodes',NODES={};
try{NODES=JSON.parse(localStorage.getItem(NODE_KEY)||'{}')||{};}catch(e){NODES={};}
function preconnect(href){
 var a=document.createElement('link');a.rel='preconnect';a.href=href;document.head.appendChild(a);
 var b=document.createElement('link');b.rel='preconnect';b.href=href;b.crossOrigin='anonymous';document.head.appendChild(b);
}
function itemOf(u){
 var m=/^https:\/\/archive\.org\/download\/([^\/]+)\/(.+)$/.exec(String(u||''));return m?{id:m[1],file:m[2]}:null;
}
function resolveUrl(u){
 var p=itemOf(u);
 if(p&&NODES[p.id])return NODES[p.id]+'/'+p.file;
 return u;
}
function canonicalUrl(u){
 var m=/^https:\/\/[^\/]+\/(?:\d+\/)?items\/([^\/]+)\/(.+)$/.exec(String(u||''));
 return m?'https://archive.org/download/'+m[1]+'/'+m[2]:null;
}
function saveNodes(){try{localStorage.setItem(NODE_KEY,JSON.stringify(NODES));}catch(e){}}
function learnNode(url){
 if(!window.fetch)return;
 var p=itemOf(url);if(!p||NODES[p.id])return;
 try{
  fetch(url,{headers:{Range:'bytes=0-1'}}).then(function(r){
   var m=/^https:\/\/([^\/]+)\/(\d+\/items\/[^\/]+)\//.exec(r.url||'');
   if(m){NODES[p.id]='https://'+m[1]+'/'+m[2];saveNodes();preconnect('https://'+m[1]);}
  }).catch(function(){});
 }catch(e){}
}
function warmResume(){
 /* لو المستخدم راجع يكمّل تلاوة قديمة: نجهّز أول بايتاتها بدري */
 try{
  var c=navigator.connection;
  if(c&&(c.saveData||/2g/.test(c.effectiveType||'')))return;
  var p=JSON.parse(localStorage.getItem(POS_KEY)||'null');
  if(!p||!p.i||!BYID[p.i])return;
  au.preload='metadata';
  au.src=resolveUrl(BYID[p.i].u);
  au.load();
 }catch(e){}
}
function seedNodes(){
 /* سيرفرات التخزين السريعة المرفقة مع البيانات (لو مش متعلم قبل كده) */
 if(!META||!META.nodes)return;
 for(var k in META.nodes){
  if(!META.nodes[k])continue;
  if(!(k in NODES))NODES[k]=META.nodes[k];
 }
}
function bootNodes(){
 for(var k in NODES){if(NODES[k]){try{preconnect(new URL(NODES[k]).origin);}catch(e){}}}
}
function load(url,at){
 clearTimeout(stallTimer);
 var src=resolveUrl(url),full=absUrl(src),same=(au.src===full)&&!au.ended;
 if(same){warmId=null;au.preload='auto';}
 else{setStatus('جارٍ التحميل…');au.preload='auto';au.src=src;au.load();}
 stallTimer=setTimeout(function(){if(au.readyState<2)fallback();},22000);
 var seek=function(){if(at>3){try{au.currentTime=at;}catch(e){}}};
 if(same&&au.readyState>=1)seek();
 else au.addEventListener('loadedmetadata',seek,{once:true});
 au.play().then(function(){setStatus('');}).catch(function(){setStatus('');});
}
function fallback(){
 var r=cur;if(!r)return;
 tries++;
 var at=au.currentTime||0;
 var canon=canonicalUrl(au.src||'')||String(r.u);
 var m=canon.match(/^https:\/\/archive\.org\/download\/([^\/]+)\/(.+)$/);
 if(tries===1&&m){
  var p=itemOf(r.u);
  if(p&&NODES[p.id]){delete NODES[p.id];saveNodes();} /* السيرفر المحفوظ مش شغال: ارجع للرابط الأصلي */
  setStatus('بيجرّب طريقة تانية للتحميل…');load('https://archive.org/download/'+m[1]+'/'+m[2],at);
 }
 else if(tries===2&&m){setStatus('بيجرّب طريقة تانية للتحميل…');load('https://archive.org/serve/'+m[1]+'/'+m[2],at);}
 else{setStatus('التسجيل بطيء أو مش متاح دلوقتي. جرّب تلاوة تانية أو أعد المحاولة بعد شوية.');}
}
function setStatus(t){var s=document.getElementById('status');s.textContent=t;s.classList.toggle('on',!!t);}
function markRows(){
 document.querySelectorAll('.row').forEach(function(b){
  var on=cur&&b.dataset.id===cur.i;
  b.classList.toggle('on',!!on);
  var p=b.querySelector('.play');if(p)p.textContent=on&&!au.paused?'❚❚':'▶';
 });
}
function seekTo(sec){
 if(!au.duration)return;
 au.currentTime=Math.max(0,Math.min(au.duration-1,sec));
}
function parseTime(v){
 var s=String(v||'').replace(/[٠-٩]/g,function(d){return AR.indexOf(d)}).trim();
 if(!s)return null;
 var p=s.split(':').map(function(x){return parseInt(x,10)||0;});
 if(p.length===1)return p[0]*60;
 if(p.length===2)return p[0]*60+p[1];
 return p[0]*3600+p[1]*60+p[2];
}
function bindPlayer(){
 var pp=document.getElementById('pp'),sk=document.getElementById('seek'),sp=document.getElementById('spd');
 pp.onclick=function(){if(!cur)return;if(au.paused)au.play();else au.pause();};
 au.addEventListener('play',function(){pp.textContent='❚❚';markRows();markPanel();});
 au.addEventListener('pause',function(){pp.textContent='▶';markRows();markPanel();});
 au.addEventListener('loadedmetadata',function(){
  clearTimeout(stallTimer);setStatus('');
  sk.max=Math.max(1,Math.round(au.duration||cur.d||1));
  document.getElementById('tot').textContent=fmt(au.duration||cur.d);
 });
 au.addEventListener('timeupdate',function(){
  if(!au.duration)return;
  if(!dragging){
   sk.value=Math.round(au.currentTime);
   sk.style.setProperty('--p',(au.currentTime/au.duration*100).toFixed(2)+'%');
   document.getElementById('cur').textContent=fmt(au.currentTime);
  }
  savePos();
 });
 au.addEventListener('waiting',function(){setStatus('جارٍ التحميل…');});
 au.addEventListener('playing',function(){setStatus('');if(cur)learnNode(cur.u);});
 au.addEventListener('error',function(){fallback();});
 au.addEventListener('ended',function(){next();});
 sk.addEventListener('input',function(){dragging=true;document.getElementById('cur').textContent=fmt(+sk.value);sk.style.setProperty('--p',(sk.value/(+sk.max||1)*100).toFixed(2)+'%');});
 sk.addEventListener('change',function(){dragging=false;seekTo(+sk.value);});
 document.getElementById('back30').onclick=function(){seekTo((au.currentTime||0)-30);};
 document.getElementById('fwd30').onclick=function(){seekTo((au.currentTime||0)+30);};
 document.querySelectorAll('[data-jump]').forEach(function(b){
  b.onclick=function(){seekTo((au.currentTime||0)+(+b.dataset.jump));};
 });
 document.getElementById('jumpForm').onsubmit=function(e){
  e.preventDefault();
  var t=parseTime(document.getElementById('jumpIn').value);
  if(t==null)return;
  seekTo(t);
  document.getElementById('jumpIn').blur();
 };
 var rates=[1,1.25,1.5,0.75],ri=0;
 sp.onclick=function(){ri=(ri+1)%rates.length;au.playbackRate=rates[ri];sp.textContent=(rates[ri]===1?'١':String(rates[ri]).replace('.',','))+'×';};
}
function next(){if(!queue.length)return;var n=queue[(qi+1)%queue.length];if(n)play(n.i);}
function prev(){if(!queue.length)return;var n=queue[(qi-1+queue.length)%queue.length];if(n)play(n.i);}
var lastSave=0;
function savePos(){
 if(!cur||!au.duration)return;
 var now=Date.now();if(now-lastSave<5000)return;lastSave=now;
 try{localStorage.setItem(POS_KEY,JSON.stringify({i:cur.i,pos:au.currentTime,d:au.duration,at:now}));}catch(e){}
}
function showResume(){
 var p;try{p=JSON.parse(localStorage.getItem(POS_KEY)||'null');}catch(e){}
 if(!p||!p.i||!BYID[p.i]||p.pos<20)return;
 if(Date.now()-p.at>1000*60*60*24*60)return;
 var r=BYID[p.i];
 var box=document.createElement('div');
 box.className='bio';box.style.marginTop='14px';
 box.innerHTML='<h2>كمّل من حيث وقفت</h2><p>'+esc(r.t)+' — وقفت عند '+fmt(p.pos)+'</p><p style="margin-top:8px"><button class="chip on" id="resumeBtn">استكمل التشغيل</button></p>';
 document.querySelector('main').prepend(box);
 document.getElementById('resumeBtn').onclick=function(){
  play(r.i);
  var seekToPos=p.pos;
  var doSeek=function(){try{au.currentTime=seekToPos;}catch(e){}};
  if(au.readyState>=1)doSeek();else au.addEventListener('loadedmetadata',doSeek,{once:true});
  box.remove();
 };
}

/* ---------- بحث ---------- */
var qTimer=null;
document.getElementById('q').addEventListener('input',function(e){
 clearTimeout(qTimer);
 qTimer=setTimeout(function(){state.q=e.target.value.trim();render();window.scrollTo({top:0,behavior:'smooth'});},180);
});
window.addEventListener('hashchange',route);
boot();
})();
