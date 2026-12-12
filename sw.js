// منصة البرمجة: service worker — تخزين هيكل التطبيق للأوفلاين + إشعارات
const CACHE='app-shell-v3';
const CORE=['./','./index.html','./app.css','./app.js','./vendor.js','./manifest.json','./icon-192.png','./fonts/f1.woff2','./fonts/f2.woff2','./fonts/f3.woff2','./fonts/f4.woff'];
const OFFLINE='<html dir="rtl" lang="ar"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="font-family:sans-serif;text-align:center;padding:40px"><h2>مفيش اتصال بالنت</h2><p>المنصة محتاجة نت. جرّب تاني لما النت يرجع.</p></body></html>';

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
// الشبكة الأول لكل ملفات الكود والستايل، والكاش احتياطي بس — عشان أي تحديث يوصل فورًا
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET') return;
  const u=new URL(req.url);
  if(u.origin!==location.origin) return;
  if(req.mode==='navigate'){
    e.respondWith(fetch(req).then(r=>{
      if(r&&r.ok){ const cp=r.clone(); caches.open(CACHE).then(c=>c.put('./index.html',cp)); }
      return r;
    }).catch(()=>caches.match('./index.html').then(h=>h||new Response(OFFLINE,{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}}))));
    return;
  }
  const isFont=/\/fonts\//.test(u.pathname)||/\.(woff2?|ttf|otf)$/i.test(u.pathname);
  if(isFont){
    e.respondWith(caches.match(req,{ignoreSearch:true}).then(hit=>{
      const net=fetch(req).then(r=>{ if(r&&r.ok) caches.open(CACHE).then(c=>c.put(req,r.clone())); return r; }).catch(()=>hit);
      return hit||net;
    }));
    return;
  }
  e.respondWith(fetch(req,{cache:'no-cache'}).then(r=>{
    if(r&&r.ok){ const cp=r.clone(); caches.open(CACHE).then(c=>c.put(req,cp)); }
    return r;
  }).catch(()=>caches.match(req,{ignoreSearch:true}).then(h=>h||new Response('',{status:504}))));
});
self.addEventListener('push',e=>{
  let d={}; try{ d=e.data?e.data.json():{}; }catch(x){}
  const title=String(d.title||'منصة البرمجة').slice(0,80);
  e.waitUntil(self.registration.showNotification(title,{body:String(d.body||'').slice(0,160),icon:'icon-192.png',badge:'icon-192.png',dir:'rtl',lang:'ar',data:{url:'./'}}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{ for(const c of cs){ if('focus' in c) return c.focus(); } return self.clients.openWindow('./'); }));
});
