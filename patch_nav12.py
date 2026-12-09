# -*- coding: utf-8 -*-
import os, subprocess

CSS_ADD = """/* ---------- footer: whatsapp (f112) ---------- */
.foot-wa{display:inline-flex;align-items:center;gap:6px;background:#e8f8ee;color:#11753c;border:1.5px solid #b7e6c9;border-radius:99px;padding:7px 14px;text-decoration:none;font-weight:700;font-size:13px;line-height:1.4}
.foot-wa:hover{background:#d7f2e2;border-color:#8fd6ab}
.foot-wa b{color:#0f6b37;font-weight:800;letter-spacing:.3px}
/* ---------- srs review (f112) ---------- */
.srsbox{background:linear-gradient(135deg,#eef2ff,#e7f8f0);border:1.5px solid #d7e0f5;border-radius:16px;padding:14px;text-align:center}
.srsn{display:flex;flex-direction:column;gap:2px;margin-bottom:12px}
.srsn b{font-size:34px;line-height:1.1;color:var(--pri-d)}
.srsn span{font-size:13.5px;color:var(--mut)}
.srsdone{background:#e8f8ee;border:1.5px solid #b7e6c9;color:#11753c;border-radius:14px;padding:12px;font-weight:700;text-align:center}
"""

FOOT_OLD = '\n    <div style="margin-top:10px"><button class="btn sm sec pwa-btn"'
FOOT_NEW = ('\n    <div style="margin-top:10px"><a class="foot-wa" href="https://wa.me/201114982069" target="_blank" rel="noopener">'
            '${ic(\'phone\',15)} للتواصل على واتساب: <b dir="ltr">01114982069</b></a></div>'
            '\n    <div style="margin-top:10px"><button class="btn sm sec pwa-btn"')

SFc_OLD_HEAD = 'async function sFc(body){'
SFc_END = '\nasync function fcStart(u){'

SFc_NEW = """async function sFc(body){
  fcT=false;
  let ov=[], st={due:0,learned:0,fresh:0};
  try{ ov=(await api(sb.rpc('fc_overview')))||[]; }catch(e){}
  try{ st=(await api(sb.rpc('fc_srs_stats')))||st; }catch(e){}
  const tot=ov.reduce((a,x)=>a+x.total,0), kn=ov.reduce((a,x)=>a+x.known,0), rv=ov.reduce((a,x)=>a+x.review,0);
  if(!tot){ body.innerHTML='<div class="card"><div class="sec-title"><span class="tic">'+ic('spark',17)+'</span><h2 class="h3k">فلاش كاردز</h2></div><div class="empty"><span class="eic">'+ic('spark',24)+'</span>مفيش كروت لسه</div></div>'; return; }
  const due=Number(st.due)||0, fresh=Number(st.fresh)||0, learned=Number(st.learned)||0;
  body.innerHTML=`<div class="card"><div class="sec-title"><span class="tic">${ic('spark',17)}</span><h2 class="h3k">مراجعة النهاردة</h2></div>
    <div class="hint mb">الكروت بترجعلك في الوقت المناسب: اللي عرفته بيرجع بعد يوم، وبعدها 3 أيام، وبعدها أسبوع، واللي محتاج مراجعة بيرجع تاني بكرة.</div>
    <div class="srsbox"><div class="srsn"><b>${due}</b><span>${due?'كارت مستحق للمراجعة النهاردة':'مفيش كروت مستحقة'}</span></div>
      ${due?`<button class="btn fcgo" style="width:100%" onclick="fcSrsStart()">${ic('spark',16)} ابدأ مراجعة النهاردة (${Math.min(due,15)} كارت)</button>`:'<div class="srsdone">✓ خلصت مراجعة النهاردة، شوفك بكرة</div>'}</div>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:12px"><span class="badge b">كروت: ${tot}</span><span class="badge g">عرفتها: ${kn}</span><span class="badge y">محتاجة مراجعة: ${rv}</span>${fresh?`<span class="badge">لسه ما شفتهاش: ${fresh}</span>`:''}</div>
    ${learned?`<div class="hint mt">اتمرّنت على ${learned} كارت لحد دلوقتي.</div>`:''}</div>
  <div class="card"><div class="sec-title"><span class="tic">${ic('book',17)}</span><h2 class="h3k">مراجعة حرة</h2></div>
    <div class="hint mb">لو حابب تراجع براحتك من غير مواعيد: كل الوحدات أو وحدة معينة.</div>
    <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sm sec" onclick="fcStart(0)">كل الوحدات</button>${ov.filter(x=>x.unit>0).map(x=>`<button class="btn sm sec" onclick="fcStart(${x.unit})">وحدة ${x.unit} (${x.total})</button>`).join('')}</div></div>`;
}
async function fcSrsStart(){
  fcT=false;
  let D=[];
  try{ D=(await api(sb.rpc('fc_srs_due',{p_n:15})))||[]; }catch(e){ return toast(errMsg(e),true); }
  if(!D.length) return toast('مفيش كروت مستحقة النهاردة 👏');
  fcRun={D,i:0,known:0,u:0,srs:true,streak:0}; fcCard();
}
"""

RATE_OLD = "const p=fcT?Promise.resolve():api(sb.rpc('fc_rate',{p_card:c.id,p_known:k}));"
RATE_NEW = "const p=fcT?Promise.resolve():(r.srs?api(sb.rpc('fc_srs_rate',{p_card:c.id,p_grade:k?2:1})):api(sb.rpc('fc_rate',{p_card:c.id,p_known:k})));"

END_OLD = 'onclick="fcBack()">رجوع</button></div></div>`; return; }'
END_NEW = 'onclick="fcBack()">رجوع</button></div>${r.srs?\'<p class="hint" style="margin-top:12px">الكروت اللي محتاجة مراجعة هترجعلك بكرة تلقائيًا.</p>\':\'\'}</div>`; return; }'

NEWBTN_OLD = '<button class="btn fcgo" onclick="fcStart(${r.u})">جولة جديدة</button>'
NEWBTN_NEW = '${r.srs?\'\':`<button class="btn fcgo" onclick="fcStart(${r.u})">جولة جديدة</button>`}'

HDR_OLD = '<b class="grow" style="font-size:16px">فلاش كاردز${fcT?'
HDR_NEW = '<b class="grow" style="font-size:16px">${r.srs?\'مراجعة اليوم\':\'فلاش كاردز\'}${fcT?'

p = 'index.html'
s = open(p, encoding='utf-8').read()
if 'fc_srs_due' in s:
    raise SystemExit('already patched')

def rep(old, new, cnt=1):
    global s
    n = s.count(old)
    if n != cnt:
        raise SystemExit('anchor count %d for %r' % (n, old[:50]))
    s = s.replace(old, new, cnt)

rep('/* ---------- footer ---------- */', CSS_ADD + '/* ---------- footer ---------- */')
rep(FOOT_OLD, FOOT_NEW)
i = s.find(SFc_OLD_HEAD); j = s.find(SFc_END)
if i < 0 or j < i:
    raise SystemExit('sFc region not found')
s = s[:i] + SFc_NEW + s[j:]
rep(RATE_OLD, RATE_NEW)
rep(END_OLD, END_NEW)
rep(NEWBTN_OLD, NEWBTN_NEW)
rep(HDR_OLD, HDR_NEW)
s = s.replace("const BUILD='f111'", "const BUILD='f112'")
if "const BUILD='f112'" not in s:
    raise SystemExit('BUILD bump failed')
open(p, 'w', encoding='utf-8').write(s)

def run(*a):
    subprocess.run(a, check=True)

tok = os.environ['GH_TOKEN']
url = 'https://x-access-token:%s@github.com/assmhamza/assmhamza.github.io.git' % tok
run('git', 'config', 'user.email', 'assmhamza@users.noreply.github.com')
run('git', 'config', 'user.name', 'assmhamza')
run('git', 'add', 'index.html')
run('git', 'commit', '-m', 'feat: whatsapp contact in footer + spaced repetition review for flashcards (f112)')
run('git', 'push', url, 'HEAD:main')
for f in ('patch_nav12.py', 'pub.yml', '.github/workflows/pub.yml'):
    if os.path.exists(f):
        os.remove(f)
run('git', 'add', '-A')
run('git', 'commit', '-m', 'chore: remove publish helper (f112)')
run('git', 'push', url, 'HEAD:main')
