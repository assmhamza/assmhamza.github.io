/* زر تحديث المنصة — يظهر أول ما ينزل إصدار جديد ويفضل ظاهر لحد ما المستخدم يدوس */
(function(){
  var MY='20261212f';
  var busy=false;
  function show(){
    if(document.getElementById('upd-badge')||busy) return;
    var b=document.createElement('button');
    b.id='upd-badge'; b.type='button';
    b.textContent='فيه نسخة جديدة من المنصة — اضغط هنا للتحديث';
    b.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:16px;z-index:2147483000;max-width:92vw;padding:12px 18px;border:0;border-radius:14px;background:#0ea5e9;color:#fff;font:700 15px/1.25 system-ui,-apple-system,sans-serif;box-shadow:0 10px 26px rgba(0,0,0,.3);cursor:pointer';
    b.onclick=function(){
      busy=true; b.disabled=true; b.textContent='بنحدّث…';
      var done=function(){ var u=new URL(location.href); u.searchParams.set('v',Date.now()); location.replace(u.toString()); };
      if(window.caches&&caches.keys){
        caches.keys().then(function(ks){ return Promise.all(ks.map(function(k){ return caches.delete(k); })); }).then(done).catch(done);
      } else { done(); }
    };
    document.body.appendChild(b);
  }
  function readVersion(txt){
    var t=String(txt||'').trim();
    try{ var j=JSON.parse(t); if(j&&j.v) return String(j.v); }catch(e){}
    var m=t.match(/"v"\s*:\s*"([^"]+)"/); if(m) return m[1];
    if(/^[A-Za-z0-9._-]{1,40}$/.test(t)) return t;
    return '';
  }
  function check(){
    if(!document.body) return;
    fetch('version.json?_='+Date.now(),{cache:'no-store'}).then(function(r){ return r.text(); }).then(function(txt){
      var v=readVersion(txt);
      if(v && v!==MY) show();
    }).catch(function(){});
  }
  document.addEventListener('visibilitychange',function(){ if(!document.hidden) check(); });
  window.addEventListener('focus',check);
  setInterval(check,60000);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',check); else check();
})();
