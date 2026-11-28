// منصة البرمجة: service worker بسيط. الصفحة دايماً بتتحمّل من النت (علشان إشعار النسخة الجديدة يشتغل)، ومفيش تخزين لبيانات الطلبة.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET') return;
  e.respondWith(fetch(e.request).catch(()=>new Response('<html dir="rtl" lang="ar"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="font-family:sans-serif;text-align:center;padding:40px"><h2>مفيش اتصال بالنت</h2><p>المنصة محتاجة نت. جرّب تاني لما النت يرجع.</p></body></html>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}})));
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
