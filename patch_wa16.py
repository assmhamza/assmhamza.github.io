# -*- coding: utf-8 -*-
import os, re, subprocess, sys

p = 'index.html'
s = open(p, encoding='utf-8').read()
if 'daily2-f115' in s:
    raise SystemExit('already patched')

NEW_SDAILY = r'''async function sDaily(body){ /* daily2-f115 */
  const d=await api(sb.rpc('daily_get')); if(!d) throw new Error('حسابك مش مفعّل');
  const st=d.stats||{streak:0,best:0,days:0,correct_days:0};
  const pt=d.points||{per_correct:2,today:0,total:0,n:0};
  const stats=`<div class="row mb" style="gap:10px;flex-wrap:wrap"><span class="badge g">${ic('spark',13)} ${st.streak} ${st.streak===1?'يوم':'أيام'} ورا بعض</span><span class="badge b">أحسن سلسلة ${st.best}</span><span class="badge y">صح ${st.correct_days} من ${st.days}</span><span class="badge ${pt.today>0?'g':'b'}">${ic('medal',13)} ${pt.today} نقطة النهارده</span><span class="badge b">مجموع نقاط التحدي ${pt.total}</span></div>`;
  const items=(d.items||[]);
  if(!d.has||!items.length){ body.innerHTML=`<div class="card"><div class="sec-title"><span class="tic">${ic('spark',17)}</span><h2 class="h3k">تحدي اليوم</h2></div>${stats}<div class="empty">مفيش أسئلة تحدي النهارده. المدرس لسه ما ضافش أسئلة.</div></div><div id="dc-box"></div>`; sDailyCode(); return; }
  let h=`<div class="card"><div class="sec-title"><span class="tic">${ic('spark',17)}</span><h2 class="h3k">تحدي اليوم</h2></div>${stats}<p class="mut">جاوب التحديين كل يوم عشان سلسلتك متتقطعش. كل إجابة صح بتضيف ${pt.per_correct} نقطة لسجلك، ومرة واحدة بس لكل سؤال.</p></div>`;
  items.forEach(function(it,k){
    h+=`<div class="card"><div class="sec-title"><span class="tic">${ic('spark',15)}</span><h2 class="h3k">التحدي ${k+1}</h2>${it.topic?'<span class="badge b">'+esc(it.topic)+'</span>':''}</div>`;
    h+=`<div style="white-space:pre-wrap;font-weight:700;margin:6px 0 12px">${esc(it.question)}</div>`;
    if(!it.answered){
      h+=shufIdx(it.options.length).map(function(i,j){return `<button class="btn sec" style="width:100%;margin-bottom:8px;text-align:right;white-space:pre-wrap" onclick="sDailyPick(${it.slot},${i})">${'أبجدهو'[j]||j+1}. ${esc(it.options[i])}</button>`;}).join('');
    }else{
      h+=it.options.map(function(o,i){const ok=i===it.correct_index, mine=i===it.choice; return `<div style="padding:11px 14px;margin-bottom:8px;border-radius:12px;border:2px solid ${ok?'#16a34a':mine?'#dc2626':'var(--line)'};background:${ok?'#dcfce7':mine?'#fee2e2':'#fff'};white-space:pre-wrap">${'أبجدهو'[i]||i+1}. ${esc(o)}${ok?' ✔':''}</div>`;}).join('');
      h+=`<div class="pendbar" style="background:${it.correct?'#f0fdf4':'#fef2f2'};border-color:${it.correct?'#86efac':'#fecaca'};color:${it.correct?'#166534':'#991b1b'}">${it.correct?'إجابة صح! +'+pt.per_correct+' نقطة':'إجابة غلط'}${it.explanation?' · '+esc(it.explanation):''}</div>`;
    }
    h+='</div>';
  });
  body.innerHTML=h+'<div id="dc-box"></div>';
  sDailyCode();
}
'''

NEW_PICK = r'''async function sDailyPick(slot,i){
  try{
    const r=await api(sb.rpc('daily_answer',{p_slot:slot,p_choice:i}));
    if(!r.ok&&r.error!=='already') throw new Error('تعذر تسجيل الإجابة');
    if(r.ok&&r.correct) toast('إجابة صح! +'+(r.points||0)+' نقطة');
    viewStudent('daily');
  }catch(e){ toast(errMsg(e),true); }
}
'''

m1 = re.search(r"async function sDaily\(body\)\{.*?\nlet dcCur=null;", s, re.S)
if not m1:
    raise SystemExit('sDaily anchor not found')
s = s[:m1.start()] + NEW_SDAILY + "\nlet dcCur=null;" + s[m1.end():]

m2 = re.search(r"async function sDailyPick\(i\)\{.*?\s*/\* ---- المشاريع ---- \*/", s, re.S)
if not m2:
    raise SystemExit('sDailyPick anchor not found')
s = s[:m2.start()] + NEW_PICK + "\n/* ---- المشاريع ---- */" + s[m2.end():]

if s.count("const BUILD='f114'") != 1:
    raise SystemExit('BUILD anchor count %d' % s.count("const BUILD='f114'"))
s = s.replace("const BUILD='f114'", "const BUILD='f115'")

if s.count('sDailyPick(') < 2 or 'daily2-f115' not in s or 'async function sDailyPick(slot,i)' not in s:
    raise SystemExit('sanity check failed: pick=%d' % s.count('sDailyPick('))
open(p, 'w', encoding='utf-8').write(s)
print('patched, size', len(s))

if '--dry' in sys.argv:
    print('DRY RUN OK')
    raise SystemExit(0)

def run(*a):
    subprocess.run(a, check=True)

tok = os.environ['GH_TOKEN']
url = 'https://x-access-token:%s@github.com/assmhamza/assmhamza.github.io.git' % tok
run('git', 'config', 'user.email', 'assmhamza@users.noreply.github.com')
run('git', 'config', 'user.name', 'assmhamza')
run('git', 'add', 'index.html')
run('git', 'commit', '-m', 'feat: two daily challenges per day with points (f115)')
run('git', 'push', url, 'HEAD:main')
for f in ('patch_wa16.py', 'pub.yml', '.github/workflows/pub.yml'):
    if os.path.exists(f):
        os.remove(f)
run('git', 'add', '-A')
run('git', 'commit', '-m', 'chore: remove publish helper (f115)')
run('git', 'push', url, 'HEAD:main')
print('DONE')
