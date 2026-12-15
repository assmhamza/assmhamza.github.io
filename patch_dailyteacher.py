import io,os,subprocess,sys,shutil
EDITS=[["      <h2 style=\"margin:10px 0 4px\">${r.score}/${r.total}</h2>\n      <p class=\"mut\">${r.late?'اتأخرت في التسليم بعد انتهاء الوقت فاتسجّلت الدرجة صفر. ':''}${auto&&!r.late?'انتهى الوقت واتسلّمت إجاباتك تلقائيًا. ':''}${r.late?'':msg}</p>\n      <p style=\"font-weight:800;color:#1d4ed8;margin:8px 0 2px\">نقاطك من الاختبار: ${exPts} من 20${exGain>0?' <span class=\"badge g\">+'+exGain+' نقطة</span>':''}</p>\n      <p class=\"hint\">بتتحسب أفضل محاولة ليك، وتقدر تعيد الاختبار لو حبيت من غير ما تنقص نقاطك.</p>\n      <button class=\"btn mt\" onclick=\"viewStudent('exams')\">${ic('back',15)} رجوع للاختبارات</button>\n    </div>`;\n  }catch(e){toast(errMsg(e),true); viewStudent('exams');}\n", "      <h2 style=\"margin:10px 0 4px\">${r.score}/${r.total}</h2>\n      <p class=\"mut\">${r.late?'اتأخرت في التسليم بعد انتهاء الوقت فاتسجّلت الدرجة صفر. ':''}${auto&&!r.late?'انتهى الوقت واتسلّمت إجاباتك تلقائيًا. ':''}${r.late?'':msg}</p>\n      <p style=\"font-weight:800;color:#1d4ed8;margin:8px 0 2px\">نقاطك من الاختبار: ${exPts} من 20${exGain>0?' <span class=\"badge g\">+'+exGain+' نقطة</span>':''}</p>\n      <button class=\"btn mt\" onclick=\"viewStudent('exams')\">${ic('back',15)} رجوع للاختبارات</button>\n    </div>`;\n  }catch(e){toast(errMsg(e),true); viewStudent('exams');}\n"], ["\n/* ===================== تنبيه نسخة جديدة ===================== */\n/* رقم البناء ده بيتغيّر مع كل نشر، ولازم يبقى نفسه اللي في version.json */\nconst BUILD='f122';\nlet buildShown=false;\nfunction buildHideAll(){ try{ document.querySelectorAll('.newver').forEach(function(e){ e.remove(); }); }catch(e){} }\nasync function latestBuild(){\n", "\n/* ===================== تنبيه نسخة جديدة ===================== */\n/* رقم البناء ده بيتغيّر مع كل نشر، ولازم يبقى نفسه اللي في version.json */\nconst BUILD='f123';\nlet buildShown=false;\nfunction buildHideAll(){ try{ document.querySelectorAll('.newver').forEach(function(e){ e.remove(); }); }catch(e){} }\nasync function latestBuild(){\n"]]

def apply_app(p):
    s=io.open(p,encoding='utf-8').read()
    for i,pair in enumerate(EDITS):
        o,n=pair[0],pair[1]
        assert s.count(o)==1, ('edit %d not unique'%i)
        s=s.replace(o,n)
    assert "const BUILD='f123';" in s
    assert '\u0623\u0641\u0636\u0644 \u0645\u062d\u0627\u0648\u0644\u0629' not in s
    io.open(p,'w',encoding='utf-8').write(s)
    return s

if '--test' in sys.argv:
    shutil.copy('live3.js','_t3.js'); apply_app('_t3.js')
    a=io.open('_t3.js',encoding='utf-8').read(); b=io.open('target_f123.js',encoding='utf-8').read()
    print('MATCH', a==b, len(a), len(b)); os.remove('_t3.js'); raise SystemExit(0)

apply_app('app.js')
io.open('version.json','w',encoding='utf-8').write('{"v":"f123"}')
h=io.open('index.html',encoding='utf-8').read()
h2=h.replace('app.js?v=20261216c','app.js?v=20261216d')
assert h2!=h, 'token not found'
io.open('index.html','w',encoding='utf-8').write(h2)
os.remove('patch_dailyteacher.py')
subprocess.run(['git','config','user.email','assmhamza@users.noreply.github.com'],check=True)
subprocess.run(['git','config','user.name','assmhamza'],check=True)
subprocess.run(['git','add','-A'],check=True)
subprocess.run(['git','commit','-m','fix: remove retake hint from exam result (f123)'],check=True)
subprocess.run(['git','push'],check=True)
print('DONE')
