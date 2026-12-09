# -*- coding: utf-8 -*-
import os, subprocess
BLOCK = r'''<script>/* nav-history f105: زر الرجوع بتاع المتصفح وزر «رجوع» اللي جوه الشاشة بيرجعوا للشاشة اللي قبلها */
(function(){
  var quiet=false, last='';
  var _vs=window.viewStudent, _vt=window.viewTeacher;
  var SUBS=['sExamReview','sExamTake','sCertOpen','sBankLesson','sBankReview','sBankOpen','sHwOpen','sLessonFile','sLessonVideo','sLessonHw','sOcResult','sOcCert','sOcReview','sOcPlay','sMistStart','sExtrasOpen',
            'tExamEdit','tReport','tCert','tHwOpen','tQuizOpen','tOcOpen','tRvList','tRvLesson','tExtrasOpen'];
  function idx(){ var s=null; try{ s=history.state||null; }catch(e){} return (s&&typeof s.i==='number')?s.i:0; }
  function curTab(){
    try{ if(window.S&&window.S.tab) return window.S.tab; }catch(e){}
    try{
      var el=document.querySelector('nav.tabs .tab.on');
      if(el){ var m=(el.getAttribute('onclick')||'').match(/view(?:Student|Teacher)\('([^']+)'\)/); if(m) return m[1]; }
    }catch(e){}
    return '';
  }
  function key(n,a){ var p=[]; for(var i=0;i<a.length;i++){ var x=a[i]; p.push((x&&typeof x==='object')?'o':String(x)); } return n+'('+p.join(',')+')'; }
  function ser(a){ var r=[]; for(var i=0;i<a.length;i++){ var x=a[i]; r.push((x==null||typeof x==='object')?null:x); } return r; }
  function go(o,k){ if(quiet||k===last) return; last=k; o.i=idx()+1; try{ history.pushState(o,'','#'+(o.tab||'screen')); }catch(e){} }
  function overlay(o,k){ if(quiet) return; last=k; o.i=idx()+1; try{ history.pushState(o,'','#'); }catch(e){} }
  if(typeof _vs==='function') window.viewStudent=function(tab){ go({v:'s',tab:tab||'home'},'s:'+(tab||'home')); return _vs.apply(this,arguments); };
  if(typeof _vt==='function') window.viewTeacher=function(tab){ go({v:'t',tab:tab||'home'},'t:'+(tab||'home')); return _vt.apply(this,arguments); };
  SUBS.forEach(function(n){
    var f=window[n]; if(typeof f!=='function') return;
    window[n]=function(){ var a=[].slice.call(arguments); go({sub:n,a:ser(a),tab:curTab()},'f:'+key(n,a)); return f.apply(this,a); };
  });
  function curScreen(){ var s=null; try{ s=history.state||null; }catch(e){}
    if(s&&s.sub) return {sub:s.sub,a:s.a||[]};
    if(s&&s.v) return {v:s.v,tab:s.tab||'home'};
    return {v:'s',tab:'home'}; }
  var _bm=window.b5Modal;
  if(typeof _bm==='function') window.b5Modal=function(html,sticky){ overlay({ov:'m',html:String(html||''),under:curScreen()},'m:'+String(html||'').slice(0,40)); return _bm.apply(this,arguments); };
  var _ov=window.openViewer;
  if(typeof _ov==='function') window.openViewer=function(){ overlay({ov:'v',under:curScreen()},'v:'+curScreen().tab); return _ov.apply(this,arguments); };
  var _op=window.openPdf;
  if(typeof _op==='function') window.openPdf=function(){ overlay({ov:'v',under:curScreen()},'v:'+curScreen().tab); return _op.apply(this,arguments); };
  function render(o){
    o=o||{};
    if(o.sub){
      var name=o.sub, isT=name.charAt(0)==='t', tab=o.tab||(isT?'exams':'home'), tries=0;
      try{ if(isT){ if(typeof _vt==='function') _vt(tab); } else if(typeof _vs==='function') _vs(tab); }catch(e){}
      (function wait(){
        var cont=null; try{ cont=document.getElementById(isT?'tbody':'sbody'); }catch(e){}
        if(cont||tries>=30){ var f=window[name]; if(typeof f==='function'){ try{ f.apply(null,o.a||[]); }catch(e){} } return; }
        tries++; setTimeout(wait,120);
      })();
    }
    else if(o.v==='t'&&typeof _vt==='function') _vt(o.tab||'home');
    else if(typeof _vs==='function') _vs(o.tab||'home');
  }
  window.__navDepth=idx;
  window.addEventListener('popstate',function(ev){
    var o=ev.state||{}; quiet=true;
    try{
      if(o.ov==='m'){ if(typeof window.closeB5==='function') window.closeB5(); render(o.under); if(o.html&&typeof _bm==='function') _bm(o.html,true); }
      else if(o.ov==='v'){ if(typeof window.closeViewer==='function') window.closeViewer(); render(o.under); }
      else render(o);
    }catch(e){}
    quiet=false;
    last = o.ov==='m'?('m:'+String(o.html||'').slice(0,40)) : o.ov==='v'?('v:'+((o.under||{}).tab||'')) : o.sub?('f:'+key(o.sub,o.a||[])) : ((o.v==='t'?'t:':'s:')+(o.tab||'home'));
    try{ window.scrollTo(0,0); }catch(e){}
  });
  /* زر «رجوع» الداخلي: شكل سهم رجوع الموبايل، وبيرجع للشاشة اللي قبلها */
  function smartBack(btn){
    var oc=btn&&btn.__navOrig;
    if(idx()>=1){ try{ history.back(); return; }catch(e){} }
    if(oc){ try{ (new Function(oc)).call(btn); }catch(e){} }
  }
  function fixBack(){
    var bs=document.getElementsByTagName('button');
    for(var i=0;i<bs.length;i++){
      var b=bs[i];
      if(b.__navBack) continue;
      var t=(b.textContent||'').replace(/\s+/g,' ').trim();
      if(t!=='رجوع') continue;
      b.__navBack=1;
      b.__navOrig=b.getAttribute('onclick')||'';
      b.removeAttribute('onclick');
      b.setAttribute('aria-label','رجوع');
      b.title='رجوع';
      b.addEventListener('click',function(e){ e.preventDefault(); e.stopPropagation(); smartBack(this); });
    }
  }
  try{ new MutationObserver(function(){ clearTimeout(window.__navT); window.__navT=setTimeout(fixBack,60); }).observe(document.body,{childList:true,subtree:true}); }catch(e){}
  setInterval(fixBack,900);
  fixBack();
  try{ history.replaceState({v:'s',tab:'home',i:0},'',location.pathname+location.search); }catch(e){}
})();</script>'''

p = 'index.html'
s = open(p, encoding='utf-8').read()
i = s.find('<script>/* nav-history')
j = s.find('</script>', i)
if i < 0 or j < 0:
    raise SystemExit('nav block marker not found')
s = s[:i] + BLOCK + s[j + 9:]
s = s.replace("const BUILD='f106'", "const BUILD='f107'")
if "const BUILD='f107'" not in s:
    raise SystemExit('BUILD bump failed')
open(p, 'w', encoding='utf-8').write(s)

def run(*a):
    subprocess.run(a, check=True)

tok = os.environ['GH_TOKEN']
url = 'https://x-access-token:%s@github.com/assmhamza/assmhamza.github.io.git' % tok
run('git', 'config', 'user.email', 'assmhamza@users.noreply.github.com')
run('git', 'config', 'user.name', 'assmhamza')
run('git', 'add', 'index.html')
run('git', 'commit', '-m', 'fix: back from a full-screen teacher page returns in one press (f107)')
run('git', 'push', url, 'HEAD:main')
for f in ('patch_nav7.py', 'pub.yml', '.github/workflows/pub.yml'):
    if os.path.exists(f):
        os.remove(f)
run('git', 'add', '-A')
run('git', 'commit', '-m', 'chore: remove publish helper (f107)')
run('git', 'push', url, 'HEAD:main')
