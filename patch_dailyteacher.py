import io,os,subprocess,sys,shutil
EDITS=[["    return `<div class=\"frow\" style=\"flex-wrap:wrap\">${avHTML({id:x.id,name:String(x.rank||'—')})}<span class=\"badge ${x.rank===1?'y':'g'}\" style=\"min-width:26px;justify-content:center\">${x.rank||'—'}</span>\n      <div class=\"grow\"><b>${esc(x.name)}</b><div class=\"hint\">${esc(x.group_name||'بدون شعبة')}${x.active===false?' · في انتظار التفعيل':''} · حضور ${x.me.att_present} · واجبات ${x.me.hw_n}</div>\n      <div class=\"row\" style=\"flex-wrap:wrap;gap:6px;margin-top:6px\">${bs.length?bs.map(n=>`<span class=\"badge y\">${ic('medal',12)} ${esc(n)}</span>`).join(''):'<span class=\"hint\">لسه من غير شارات</span>'}</div></div>\n      <span class=\"badge b\" style=\"gap:5px\">${lvBadge(lv.i,18)}<span>${esc(lv.name)}</span></span>\n      <span class=\"badge ${x.rank===1?'y':'g'}\">${x.me.total} نقطة</span>\n      <button class=\"btn sm out\" onclick=\"tReport('${x.id}')\">${ic('print',14)} تقرير</button>\n      <div style=\"flex-basis:100%;border-top:1px dashed var(--line);margin-top:8px;padding-top:8px\"><div class=\"hint\" style=\"margin-bottom:6px\">شارات المعلم (أنت بس اللي بتتحكم فيها)</div><div class=\"chips\">${Object.keys(TBG).map(Number).map(i=>`<button class=\"bchip ${(tbMap[x.id]||[]).includes(i)?'on':''}\" onclick=\"tbToggle('${x.id}',${i})\">${tbEmblem(i,26)}<span class=\"bn\">${esc(TBG[i].n)}</span></button>`).join('')}</div></div></div>`;}).join(''):'<div class=\"empty\">مفيش طلاب</div>';\n}\n/* ===================== إعداد لوحة الشرف (المدرس) ===================== */\n", "    return `<div class=\"frow\" style=\"flex-wrap:wrap\">${avHTML({id:x.id,name:String(x.rank||'—')})}<span class=\"badge ${x.rank===1?'y':'g'}\" style=\"min-width:26px;justify-content:center\">${x.rank||'—'}</span>\n      <div class=\"grow\"><b>${esc(x.name)}</b><div class=\"hint\">${esc(x.group_name||'بدون شعبة')}${x.active===false?' · في انتظار التفعيل':''} · حضور ${x.me.att_present} · واجبات ${x.me.hw_n}</div>\n      <div class=\"row\" style=\"flex-wrap:wrap;gap:6px;margin-top:6px\">${bs.length?bs.map(n=>`<span class=\"badge y\">${ic('medal',12)} ${esc(n)}</span>`).join(''):'<span class=\"hint\">لسه من غير شارات</span>'}</div></div>\n      <span style=\"display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-start;flex:none\">\n        <span class=\"badge b\" style=\"gap:5px;white-space:nowrap\">${lvBadge(lv.i,18)}<span>${esc(lv.name)}</span></span>\n        <span class=\"badge ${x.rank===1?'y':'g'}\" style=\"white-space:nowrap\">${x.me.total} نقطة</span>\n        <button class=\"btn sm out\" onclick=\"tReport('${x.id}')\" style=\"white-space:nowrap\">${ic('print',14)} تقرير</button>\n      </span>\n      <div style=\"flex-basis:100%;border-top:1px dashed var(--line);margin-top:8px;padding-top:8px\"><div class=\"hint\" style=\"margin-bottom:6px\">شارات المعلم (أنت بس اللي بتتحكم فيها)</div><div class=\"chips\">${Object.keys(TBG).map(Number).map(i=>`<button class=\"bchip ${(tbMap[x.id]||[]).includes(i)?'on':''}\" onclick=\"tbToggle('${x.id}',${i})\">${tbEmblem(i,26)}<span class=\"bn\">${esc(TBG[i].n)}</span></button>`).join('')}</div></div></div>`;}).join(''):'<div class=\"empty\">مفيش طلاب</div>';\n}\n/* ===================== إعداد لوحة الشرف (المدرس) ===================== */\n"], ["\n/* ===================== تنبيه نسخة جديدة ===================== */\n/* رقم البناء ده بيتغيّر مع كل نشر، ولازم يبقى نفسه اللي في version.json */\nconst BUILD='f124';\nlet buildShown=false;\nfunction buildHideAll(){ try{ document.querySelectorAll('.newver').forEach(function(e){ e.remove(); }); }catch(e){} }\nasync function latestBuild(){\n", "\n/* ===================== تنبيه نسخة جديدة ===================== */\n/* رقم البناء ده بيتغيّر مع كل نشر، ولازم يبقى نفسه اللي في version.json */\nconst BUILD='f125';\nlet buildShown=false;\nfunction buildHideAll(){ try{ document.querySelectorAll('.newver').forEach(function(e){ e.remove(); }); }catch(e){} }\nasync function latestBuild(){\n"]]

def apply_app(p):
    s=io.open(p,encoding='utf-8').read()
    for i,pair in enumerate(EDITS):
        o,n=pair[0],pair[1]
        assert s.count(o)==1, ('edit %d not unique'%i)
        s=s.replace(o,n)
    assert "const BUILD='f125';" in s
    assert 'justify-content:flex-start;flex:none' in s
    io.open(p,'w',encoding='utf-8').write(s)
    return s

if '--test' in sys.argv:
    shutil.copy('live5.js','_t5.js'); apply_app('_t5.js')
    a=io.open('_t5.js',encoding='utf-8').read(); b=io.open('target_f125.js',encoding='utf-8').read()
    print('MATCH', a==b, len(a), len(b)); os.remove('_t5.js'); raise SystemExit(0)

apply_app('app.js')
io.open('version.json','w',encoding='utf-8').write('{"v":"f125"}')
h=io.open('index.html',encoding='utf-8').read()
h2=h.replace('app.js?v=20261216e','app.js?v=20261216f')
assert h2!=h, 'token not found'
io.open('index.html','w',encoding='utf-8').write(h2)
os.remove('patch_dailyteacher.py')
subprocess.run(['git','config','user.email','assmhamza@users.noreply.github.com'],check=True)
subprocess.run(['git','config','user.name','assmhamza'],check=True)
subprocess.run(['git','add','-A'],check=True)
subprocess.run(['git','commit','-m','fix: keep level badge with points on narrow screens (f125)'],check=True)
subprocess.run(['git','push'],check=True)
print('DONE')
