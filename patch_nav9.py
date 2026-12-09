# -*- coding: utf-8 -*-
import os, subprocess
JS = """<script>/* tabs-side-scroll-f109: القايمة الجانبية بتاخد ارتفاع الشاشة المتاح بالظبط */
(function(){
  function fit(){
    var ns=document.querySelectorAll('nav.tabs.side');
    for(var i=0;i<ns.length;i++){
      var n=ns[i], cs=null;
      try{ cs=getComputedStyle(n); }catch(e){ continue; }
      if(!cs || cs.position!=='sticky'){ continue; }
      var r=n.getBoundingClientRect();
      var avail=Math.floor(window.innerHeight - Math.max(r.top,0) - 10);
      if(avail<200) avail=200;
      var v=avail+'px';
      if(n.style.maxHeight!==v) n.style.maxHeight=v;
    }
  }
  window.__fitRail=fit;
  window.addEventListener('scroll',fit,{passive:true});
  window.addEventListener('resize',fit);
  window.addEventListener('orientationchange',function(){ setTimeout(fit,300); });
  try{ if(window.visualViewport) window.visualViewport.addEventListener('resize',fit); }catch(e){}
  try{ new MutationObserver(function(){ clearTimeout(window.__fitT); window.__fitT=setTimeout(fit,80); }).observe(document.body,{childList:true,subtree:true}); }catch(e){}
  setInterval(fit,900);
  fit();
})();</script>"""
p = 'index.html'
s = open(p, encoding='utf-8').read()
if 'tabs-side-scroll-f109' in s:
    raise SystemExit('already patched')
i = s.rfind('</body>')
if i < 0:
    raise SystemExit('body end not found')
s = s[:i] + JS + s[i:]
s = s.replace("const BUILD='f108'", "const BUILD='f109'")
if "const BUILD='f109'" not in s:
    raise SystemExit('BUILD bump failed')
open(p, 'w', encoding='utf-8').write(s)

def run(*a):
    subprocess.run(a, check=True)

tok = os.environ['GH_TOKEN']
url = 'https://x-access-token:%s@github.com/assmhamza/assmhamza.github.io.git' % tok
run('git', 'config', 'user.email', 'assmhamza@users.noreply.github.com')
run('git', 'config', 'user.name', 'assmhamza')
run('git', 'add', 'index.html')
run('git', 'commit', '-m', 'fix: sidebar height fits the screen so the last items are reachable (f109)')
run('git', 'push', url, 'HEAD:main')
for f in ('patch_nav9.py', 'pub.yml', '.github/workflows/pub.yml'):
    if os.path.exists(f):
        os.remove(f)
run('git', 'add', '-A')
run('git', 'commit', '-m', 'chore: remove publish helper (f109)')
run('git', 'push', url, 'HEAD:main')
