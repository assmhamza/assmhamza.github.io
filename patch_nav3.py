import io,os,sys
p='index.html'
s=io.open(p,encoding='utf-8').read()
if 'nav-history' in s:
    print('already patched'); sys.exit(0)
JS = r"""/* nav-history: زر الرجوع بيرجع للمكان الصح */
(function(){
  var cur={v:'s',tab:'home'}, quiet=false;
  var _vs=window.viewStudent, _vt=window.viewTeacher;
  function h(t){return '#'+(t||'home');}
  function push(){ try{ history.pushState({v:cur.v,tab:cur.tab},'',h(cur.tab)); }catch(e){} }
  if(typeof _vs==='function') window.viewStudent=function(tab){ var r=_vs.apply(this,arguments); if(!quiet){ cur={v:'s',tab:tab||'home'}; push(); } return r; };
  if(typeof _vt==='function') window.viewTeacher=function(tab){ var r=_vt.apply(this,arguments); if(!quiet){ cur={v:'t',tab:tab||'home'}; push(); } return r; };
  window.__navPush=push;
  ['sExamReview','sExamTake','sCertOpen','sBankLesson','sBankReview','sHwOpen','sLessonFile','sLessonVideo','sLessonHw','sIdDl','sOcResult','sOcCert','sMistStart','sOcPlay','sExtrasOpen'].forEach(function(n){
    var f=window[n]; if(typeof f!=='function') return;
    window[n]=function(){ push(); return f.apply(this,arguments); };
  });
  window.addEventListener('popstate',function(ev){
    var st=ev.state||{}, t=st.tab||'home'; quiet=true;
    try{ if(st.v==='t'&&typeof _vt==='function') _vt(t); else if(typeof _vs==='function') _vs(t); }catch(e){}
    quiet=false; cur={v:st.v||'s',tab:t};
    try{ window.scrollTo(0,0); }catch(e){}
  });
  try{ history.replaceState({v:'s',tab:'home'},'',location.pathname+location.search); }catch(e){}
})();"""
BLOCK='<script>'+JS+'</script>\n</body>'
reps=[("const BUILD='f102';","const BUILD='f103';"),("</body>",BLOCK)]
for a,b in reps:
    n=s.count(a)
    if n!=1:
        print('MISS',n,repr(a[:40])); sys.exit(1)
    s=s.replace(a,b,1)
io.open(p,'w',encoding='utf-8').write(s)
for f in ['patch_nav3.py','pub.yml','.github/workflows/pub.yml']:
    try: os.remove(f)
    except OSError: pass
print('published ok')
