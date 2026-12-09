# -*- coding: utf-8 -*-
import os, subprocess

CSS_ADD = """/* ---------- invite + achievement (f113) ---------- */
.invcode{display:flex;align-items:center;gap:10px;justify-content:space-between;background:#eef2ff;border:1.5px dashed #c7d2fe;border-radius:14px;padding:12px 14px}
.invcode b{font-size:26px;letter-spacing:4px;color:var(--pri-d)}
"""

ACH_FUNCS = r"""function achBoxHTML(){
  return `<div class="card"><div class="sec-title"><span class="tic">${ic('medal',17)}</span><h2 class="h3k">كارت إنجاز</h2></div>
    <div class="hint mb">كارت جاهز للمشاركة فيه اسمك وإنجازك وهوية المنصة، مناسب للستوري. نزّله أو ابعته على واتساب.</div>
    <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sm" onclick="achOpen('rank')">${ic('img',15)} اعمل كارت إنجاز</button>
    <button class="btn sm sec" onclick="achOpen('review')">${ic('spark',15)} كارت مراجعة اليوم</button></div></div>
  <div class="card"><div class="sec-title"><span class="tic">${ic('user',17)}</span><h2 class="h3k">كود الدعوة</h2></div>
    <div id="inv-box"><div class="hint">بيحمّل...</div></div></div>`;
}
async function invLoad(){
  const b=document.getElementById('inv-box'); if(!b) return;
  try{
    const r=await api(sb.rpc('my_invite'));
    if(!r||!r.ok){ b.innerHTML='<div class="hint">كود الدعوة مش متاح دلوقتي.</div>'; return; }
    const link='https://assmhamza.github.io/?ref='+r.code;
    b.innerHTML=`<div class="hint mb">ابعت الكود لصاحبك. لما يسجل بيه، المدرس بيعرف إنك اللي دعوته.</div>
      <div class="invcode"><b dir="ltr">${esc(r.code)}</b><button class="btn sm sec" onclick="invCopy('${esc(r.code)}')">${ic('clip',14)} انسخ</button></div>
      <div class="hint" style="word-break:break-all;margin-top:8px" dir="ltr">${esc(link)}</div>
      <div class="row mt" style="gap:8px;flex-wrap:wrap"><button class="btn sm sec" onclick="invCopy('${esc(link)}')">${ic('clip',14)} انسخ اللينك</button>
      <a class="btn sm" style="text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('سجل في منصة البرمجة مستر عاصم حمزة من اللينك ده: '+link)}">${ic('phone',14)} ابعت على واتساب</a></div>
      ${r.count?`<div class="badge g mt">دعوت ${r.count} زميل</div>`:''}`;
  }catch(e){ b.innerHTML='<div class="hint">كود الدعوة مش متاح دلوقتي.</div>'; }
}
function invCopy(t){ try{ navigator.clipboard.writeText(t); toast('اتنسخ'); }catch(e){ toast('مقدرناش ننسخ، امسك الكود بإيدك',true); } }
let achImg=null;
async function achOpen(kind){
  try{
    const c=await achCanvas(kind); achImg=c;
    const url=c.toDataURL('image/png');
    const old=document.getElementById('ach-box'); if(old) old.remove();
    const box=document.createElement('div'); box.className='imgbox'; box.id='ach-box';
    box.innerHTML=`<div style="max-width:min(92vw,520px);width:100%"><img src="${url}" alt="كارت إنجاز" style="width:100%;border-radius:14px;display:block">
      <div class="row" style="gap:8px;margin-top:10px;justify-content:center"><button class="btn sm" onclick="achShare()">${ic('mega',15)} شارك</button>
      <button class="btn sm sec" onclick="achDl()">${ic('dl',15)} نزّل الصورة</button>
      <button class="btn sm sec" onclick="document.getElementById('ach-box').remove()">إغلاق</button></div></div>`;
    box.onclick=function(e){ if(e.target===box) box.remove(); };
    document.body.appendChild(box);
  }catch(e){ toast(errMsg(e),true); }
}
function achDl(){ if(!achImg) return; const a=document.createElement('a'); a.href=achImg.toDataURL('image/png'); a.download='إنجازي-منصة-البرمجة.png'; a.click(); }
async function achShare(){
  if(!achImg) return;
  try{
    const blob=await new Promise(r=>achImg.toBlob(r,'image/png'));
    const f=new File([blob],'achievement.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){ await navigator.share({files:[f],title:'إنجازي'}); return; }
    achDl();
  }catch(e){}
}
async function achCanvas(kind){
  const W=1080,H=1350,c=document.createElement('canvas'); c.width=W; c.height=H;
  const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,W,H); g.addColorStop(0,'#1e1b6b'); g.addColorStop(.55,'#3b2c8f'); g.addColorStop(1,'#0d9488');
  x.fillStyle=g; x.fillRect(0,0,W,H);
  x.strokeStyle='rgba(240,207,106,.30)'; x.lineWidth=3;
  [[110,140,150],[985,190,230],[130,1210,210],[980,1160,270]].forEach(function(a){ x.beginPath(); x.arc(a[0],a[1],a[2],0,Math.PI*2); x.stroke(); });
  try{
    const img=await new Promise(function(res,rej){ const i=new Image(); i.onload=function(){res(i);}; i.onerror=rej; i.src=LOGO_URI; });
    x.save(); x.beginPath(); x.arc(W/2,250,112,0,Math.PI*2); x.closePath(); x.clip(); x.drawImage(img,W/2-112,138,224,224); x.restore();
    x.strokeStyle='#f0cf6a'; x.lineWidth=7; x.beginPath(); x.arc(W/2,250,112,0,Math.PI*2); x.stroke();
  }catch(e){}
  const p=S.profile||{}, st=window._achStats||{}, rv=window._achRv||{};
  x.direction='rtl'; x.textAlign='center';
  x.fillStyle='#f0cf6a'; x.font='700 42px RubikX, Tahoma, sans-serif';
  x.fillText((S.brand&&S.brand.title)?S.brand.title:'منصة البرمجة', W/2, 455);
  x.fillStyle='#ffffff'; x.font='900 76px RubikX, Tahoma, sans-serif';
  x.fillText((p.name||'طالب'), W/2, 570);
  x.fillStyle='rgba(255,255,255,.82)'; x.font='600 34px RubikX, Tahoma, sans-serif';
  x.fillText((p.group_name?'شعبة '+p.group_name:''), W/2, 630);
  x.fillStyle='#f0cf6a'; x.font='900 64px RubikX, Tahoma, sans-serif';
  const big=(kind==='review')?'خلصت مراجعة النهاردة':(st.level||'إنجاز جديد');
  x.fillText(big, W/2, 790);
  x.fillStyle='#ffffff'; x.font='800 52px RubikX, Tahoma, sans-serif';
  const l2=(kind==='review')?((rv.n||15)+' كارت في جولة واحدة'):((st.total||0)+' نقطة');
  x.fillText(l2, W/2, 880);
  if(kind!=='review'&&st.rank){ x.fillStyle='rgba(255,255,255,.9)'; x.font='700 40px RubikX, Tahoma, sans-serif'; x.fillText('ترتيبك '+st.rank+' في شعبتك', W/2, 950); }
  if(kind!=='review'&&st.badges){ x.fillStyle='rgba(255,255,255,.9)'; x.font='700 38px RubikX, Tahoma, sans-serif'; x.fillText('و'+st.badges+' شارة', W/2, 1015); }
  x.fillStyle='rgba(255,255,255,.75)'; x.font='600 32px RubikX, Tahoma, sans-serif';
  x.fillText('معلم البرمجة والذكاء الاصطناعي · مدرسة قطور الثانوية المشتركة', W/2, 1200);
  x.fillStyle='#f0cf6a'; x.font='700 30px RubikX, Tahoma, sans-serif';
  x.fillText('assmhamza.github.io', W/2, 1260);
  return c;
}
"""

SFc_OLD = """async function sFc(body){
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

def fix_sfc(t):
    a1 = "  const due=Number(st.due)||0, fresh=Number(st.fresh)||0, learned=Number(st.learned)||0;"
    b1 = a1 + "\n  const today=Math.min(15,due+fresh);"
    assert t.count(a1)==1
    t = t.replace(a1,b1)
    a2 = '<b>${due}</b><span>${due?\'كارت مستحق للمراجعة النهاردة\':\'مفيش كروت مستحقة\'}</span>'
    b2 = '<b>${today}</b><span>${today?(due?\'كارت مستحق للمراجعة النهاردة\':\'كارت جاهز للمراجعة النهاردة\'):\'مفيش كروت مستحقة\'}</span>'
    assert t.count(a2)==1, a2[:40]
    t = t.replace(a2,b2)
    a3 = '${due?`<button class="btn fcgo" style="width:100%" onclick="fcSrsStart()">${ic(\'spark\',16)} ابدأ مراجعة النهاردة (${Math.min(due,15)} كارت)</button>`:\'<div class="srsdone">✓ خلصت مراجعة النهاردة، شوفك بكرة</div>\'}</div>'
    b3 = ('${today?`<button class="btn fcgo" style="width:100%" onclick="fcSrsStart()">${ic(\'spark\',16)} ابدأ مراجعة النهاردة (${today} كارت)</button>`:\'<div class="srsdone">✓ خلصت مراجعة النهاردة، شوفك بكرة</div>\'}'
          '${(due&&fresh)?`<div class="hint" style="margin-top:10px">منها ${due} كارت مستحق و ${fresh} كارت جديد</div>`:\'\'}</div>')
    assert t.count(a3)==1, a3[:40]
    t = t.replace(a3,b3)
    return t

SFc_NEW = fix_sfc(SFc_OLD)

RANK_OLD = "  sBoardData=[s.board_on&&s.board?s.board:null, null]; sBoardTab(0);"
RANK_NEW = ("  window._achStats={total:s.me.total, level:xpInfo(s.me.total).name, rank:(s.rank?s.rank.rank:null), badges:earned};\n"
            "  sBoardData=[s.board_on&&s.board?s.board:null, null]; sBoardTab(0);\n"
            "  try{ const _c=document.querySelector('#sbody .card.center'); if(_c) _c.insertAdjacentHTML('beforebegin', achBoxHTML()); invLoad(); }catch(e){}")

IDC_OLD = 'onclick="sPhotoDel()">${ic(\'trash\',15)} حذف الصورة</button>`:\'\'}</div></div>`;\n}'
IDC_NEW = 'onclick="sPhotoDel()">${ic(\'trash\',15)} حذف الصورة</button>`:\'\'}</div></div>${achBoxHTML()}`;\n  invLoad();\n}'

END_OLD = 'onclick="fcBack()">رجوع</button></div>${r.srs?'
END_NEW = ('onclick="fcBack()">رجوع</button>${r.srs?`<button class="btn sm sec" onclick="window._achRv={n:${r.D.length},k:${r.known}};achOpen(\'review\')">${ic(\'medal\',15)} كارت إنجاز</button>`:\'\'}</div>${r.srs?')

REG_OLD = "    S.role='student'; S.profile=r.student;\n    toast('أهلًا بيك يا '+name.split(' ')[0]+'!');"
REG_NEW = ("    S.role='student'; S.profile=r.student;\n"
           "    try{ const _rf=new URLSearchParams(location.search).get('ref'); if(_rf) await sb.rpc('apply_invite',{p_code:_rf}); }catch(e){}\n"
           "    toast('أهلًا بيك يا '+name.split(' ')[0]+'!');")

p = 'index.html'
s = open(p, encoding='utf-8').read()
if 'achCanvas' in s:
    raise SystemExit('already patched')

def rep(old, new, cnt=1):
    global s
    n = s.count(old)
    if n != cnt:
        raise SystemExit('anchor count %d for %r' % (n, old[:50]))
    s = s.replace(old, new, cnt)

rep('/* ---------- footer: whatsapp (f112) ---------- */', CSS_ADD + '/* ---------- footer: whatsapp (f112) ---------- */')
rep(SFc_OLD, SFc_NEW + ACH_FUNCS)
rep(RANK_OLD, RANK_NEW)
rep(IDC_OLD, IDC_NEW)
rep(END_OLD, END_NEW)
rep(REG_OLD, REG_NEW)
s = s.replace("const BUILD='f112'", "const BUILD='f113'")
if "const BUILD='f113'" not in s:
    raise SystemExit('BUILD bump failed')
open(p, 'w', encoding='utf-8').write(s)

def run(*a):
    subprocess.run(a, check=True)

tok = os.environ['GH_TOKEN']
url = 'https://x-access-token:%s@github.com/assmhamza/assmhamza.github.io.git' % tok
run('git', 'config', 'user.email', 'assmhamza@users.noreply.github.com')
run('git', 'config', 'user.name', 'assmhamza')
run('git', 'add', 'index.html')
run('git', 'commit', '-m', 'feat: achievement share card + invite code, day-one review count fix (f113)')
run('git', 'push', url, 'HEAD:main')
for f in ('patch_nav13.py', 'pub.yml', '.github/workflows/pub.yml'):
    if os.path.exists(f):
        os.remove(f)
run('git', 'add', '-A')
run('git', 'commit', '-m', 'chore: remove publish helper (f113)')
run('git', 'push', url, 'HEAD:main')
