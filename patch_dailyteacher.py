import io,os,subprocess,sys,shutil
EDITS=[["  const list=trData.filter(x=>trGroup===''||x.group_name===trGroup);\n  document.getElementById('tr-list').innerHTML=list.length?list.map(x=>{\n    const st={me:x.me,rank:x.rank?{rank:x.rank,size:x.size}:null};\n    const bs=BFAM.filter(f=>{try{return f.v(st,{})>=f.t[0];}catch(e){return false;}}).map(f=>f.n);\n    return `<div class=\"frow\" style=\"flex-wrap:wrap\">${avHTML({id:x.id,name:String(x.rank||'—')})}<span class=\"badge ${x.rank===1?'y':'g'}\" style=\"min-width:26px;justify-content:center\">${x.rank||'—'}</span>\n      <div class=\"grow\"><b>${esc(x.name)}</b><div class=\"hint\">${esc(x.group_name||'بدون شعبة')}${x.active===false?' · في انتظار التفعيل':''} · حضور ${x.me.att_present} · واجبات ${x.me.hw_n}</div>\n      <div class=\"row\" style=\"flex-wrap:wrap;gap:6px;margin-top:6px\">${bs.length?bs.map(n=>`<span class=\"badge y\">${ic('medal',12)} ${esc(n)}</span>`).join(''):'<span class=\"hint\">لسه من غير شارات</span>'}</div></div>\n      <span class=\"badge ${x.rank===1?'y':'g'}\">${x.me.total} نقطة</span>\n      <button class=\"btn sm out\" onclick=\"tReport('${x.id}')\">${ic('print',14)} تقرير</button>\n      <div style=\"flex-basis:100%;border-top:1px dashed var(--line);margin-top:8px;padding-top:8px\"><div class=\"hint\" style=\"margin-bottom:6px\">شارات المعلم (أنت بس اللي بتتحكم فيها)</div><div class=\"chips\">${Object.keys(TBG).map(Number).map(i=>`<button class=\"bchip ${(tbMap[x.id]||[]).includes(i)?'on':''}\" onclick=\"tbToggle('${x.id}',${i})\">${tbEmblem(i,26)}<span class=\"bn\">${esc(TBG[i].n)}</span></button>`).join('')}</div></div></div>`;}).join(''):'<div class=\"empty\">مفيش طلاب</div>';\n", "  const list=trData.filter(x=>trGroup===''||x.group_name===trGroup);\n  document.getElementById('tr-list').innerHTML=list.length?list.map(x=>{\n    const st={me:x.me,rank:x.rank?{rank:x.rank,size:x.size}:null};\n    const lv=xpInfo(x.me.total);\n    const bs=BFAM.filter(f=>{try{return f.v(st,{})>=f.t[0];}catch(e){return false;}}).map(f=>f.n);\n    return `<div class=\"frow\" style=\"flex-wrap:wrap\">${avHTML({id:x.id,name:String(x.rank||'—')})}<span class=\"badge ${x.rank===1?'y':'g'}\" style=\"min-width:26px;justify-content:center\">${x.rank||'—'}</span>\n      <div class=\"grow\"><b>${esc(x.name)}</b><div class=\"hint\">${esc(x.group_name||'بدون شعبة')}${x.active===false?' · في انتظار التفعيل':''} · حضور ${x.me.att_present} · واجبات ${x.me.hw_n}</div>\n      <div class=\"row\" style=\"flex-wrap:wrap;gap:6px;margin-top:6px\">${bs.length?bs.map(n=>`<span class=\"badge y\">${ic('medal',12)} ${esc(n)}</span>`).join(''):'<span class=\"hint\">لسه من غير شارات</span>'}</div></div>\n      <span class=\"badge b\" style=\"gap:5px\">${lvBadge(lv.i,18)}<span>${esc(lv.name)}</span></span>\n      <span class=\"badge ${x.rank===1?'y':'g'}\">${x.me.total} نقطة</span>\n      <button class=\"btn sm out\" onclick=\"tReport('${x.id}')\">${ic('print',14)} تقرير</button>\n      <div style=\"flex-basis:100%;border-top:1px dashed var(--line);margin-top:8px;padding-top:8px\"><div class=\"hint\" style=\"margin-bottom:6px\">شارات المعلم (أنت بس اللي بتتحكم فيها)</div><div class=\"chips\">${Object.keys(TBG).map(Number).map(i=>`<button class=\"bchip ${(tbMap[x.id]||[]).includes(i)?'on':''}\" onclick=\"tbToggle('${x.id}',${i})\">${tbEmblem(i,26)}<span class=\"bn\">${esc(TBG[i].n)}</span></button>`).join('')}</div></div></div>`;}).join(''):'<div class=\"empty\">مفيش طلاب</div>';\n"], ["\n/* ===================== تنبيه نسخة جديدة ===================== */\n/* رقم البناء ده بيتغيّر مع كل نشر، ولازم يبقى نفسه اللي في version.json */\nconst BUILD='f123';\nlet buildShown=false;\nfunction buildHideAll(){ try{ document.querySelectorAll('.newver').forEach(function(e){ e.remove(); }); }catch(e){} }\nasync function latestBuild(){\n", "\n/* ===================== تنبيه نسخة جديدة ===================== */\n/* رقم البناء ده بيتغيّر مع كل نشر، ولازم يبقى نفسه اللي في version.json */\nconst BUILD='f124';\nlet buildShown=false;\nfunction buildHideAll(){ try{ document.querySelectorAll('.newver').forEach(function(e){ e.remove(); }); }catch(e){} }\nasync function latestBuild(){\n"]]

def apply_app(p):
    s=io.open(p,encoding='utf-8').read()
    for i,pair in enumerate(EDITS):
        o,n=pair[0],pair[1]
        assert s.count(o)==1, ('edit %d not unique'%i)
        s=s.replace(o,n)
    assert "const BUILD='f124';" in s
    assert 'const lv=xpInfo(x.me.total);' in s
    io.open(p,'w',encoding='utf-8').write(s)
    return s

if '--test' in sys.argv:
    shutil.copy('live4.js','_t4.js'); apply_app('_t4.js')
    a=io.open('_t4.js',encoding='utf-8').read(); b=io.open('target_f124.js',encoding='utf-8').read()
    print('MATCH', a==b, len(a), len(b)); os.remove('_t4.js'); raise SystemExit(0)

apply_app('app.js')
io.open('version.json','w',encoding='utf-8').write('{"v":"f124"}')
h=io.open('index.html',encoding='utf-8').read()
h2=h.replace('app.js?v=20261216d','app.js?v=20261216e')
assert h2!=h, 'token not found'
io.open('index.html','w',encoding='utf-8').write(h2)
os.remove('patch_dailyteacher.py')
subprocess.run(['git','config','user.email','assmhamza@users.noreply.github.com'],check=True)
subprocess.run(['git','config','user.name','assmhamza'],check=True)
subprocess.run(['git','add','-A'],check=True)
subprocess.run(['git','commit','-m','feat: student level badge in teacher ranking (f124)'],check=True)
subprocess.run(['git','push'],check=True)
print('DONE')
