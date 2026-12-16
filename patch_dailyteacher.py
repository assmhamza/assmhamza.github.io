import os, subprocess
app=open("app.js",encoding="utf-8").read()
idx=open("index.html",encoding="utf-8").read()
assert "BUILD='f128'" in app, "app.js changed since this patch was built - rebuild it"
n=app.count("await navigator.serviceWorker.ready")
assert n==3, "expected 3 serviceWorker.ready calls, found %d" % n
app=app.replace("await navigator.serviceWorker.ready","await ensureSW()")
old1="function pushSupported(){ return false; }"
assert app.count(old1)==1, "pushSupported anchor missing"
new1="function pushSupported(){ return ('serviceWorker' in navigator) && ('PushManager' in window) && ('Notification' in window); }\nasync function ensureSW(){ try{ const rs=await navigator.serviceWorker.getRegistrations(); let reg=rs.find(function(r){return r.scope===location.origin+'/';})||rs[0]; if(!reg){ reg=await navigator.serviceWorker.register('/sw.js',{scope:'/'}); } await navigator.serviceWorker.ready; return reg; }catch(e){ throw new Error('تعذر تفعيل الإشعارات على المتصفح ده'); } }"
app=app.replace(old1,new1)
h1="if(tab==='home'){ await studentHome(body); pwaInject(body); sotwInject(body); }"
assert app.count(h1)==1, "home hook missing"
app=app.replace(h1,"if(tab==='home'){ await studentHome(body); pwaInject(body); sotwInject(body); sPushCard(body); }")
assert app.count("BUILD='f128'")==1
app=app.replace("BUILD='f128'","BUILD='f129'")
line='  if("serviceWorker" in navigator){ navigator.serviceWorker.getRegistrations().then(function(rs){ rs.forEach(function(r){ try{ r.unregister(); }catch(e){} }); }).catch(function(){}); }\n'
assert idx.count(line)==1, "unregister line missing"
idx=idx.replace(line,"  /* الإشعارات محتاجة service worker مسجل - مبنلغيش تسجيله هنا (الـsw مابيعملش كاش) */\n")
assert idx.count("app.js?v=20261216i")==1, "asset token missing"
idx=idx.replace("app.js?v=20261216i","app.js?v=20261216j")
open("app.js","w",encoding="utf-8").write(app)
open("index.html","w",encoding="utf-8").write(idx)
open("version.json","w",encoding="utf-8").write('{"v":"f129"}')
assert "BUILD='f129'" in app and "sPushCard(body);" in app and "function ensureSW" in app
print("patched app", len(app), "index", len(idx))
subprocess.run(["git","config","user.email","assmhamza@users.noreply.github.com"],check=True)
subprocess.run(["git","config","user.name","assmhamza"],check=True)
subprocess.run(["git","add","-A"],check=True)
subprocess.run(["git","commit","-m","f129: enable mobile push notifications (service worker + card)"],check=True)
subprocess.run(["git","push"],check=True)
os.remove(__file__)
subprocess.run(["git","add","-A"],check=True)
subprocess.run(["git","commit","-m","chore: remove patch script [skip ci]"],check=True)
subprocess.run(["git","push"],check=True)
print("DONE")
