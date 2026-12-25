/* كارت طلبات الطلاب (تفعيل / رقم سري) جوه لوحة المعلم — للمدرس بس */
(function(){
  if(window.__tReq) return; window.__tReq=1;

  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }

  /* التوكن لازم يبقى جلسة المدرس مش الـanon key:
     الدوال access_list / access_set بتتحقق من is_teacher() وهي بتقارن auth.uid()،
     والـanon key مفيش معاه uid، فالكارت كان بيرجع فاضي للمدرس. */
  function authTok(){
    try{
      var c = (typeof sb !== 'undefined' && sb) ? sb : window.sb;
      if(!c || !c.auth || typeof c.auth.getSession !== 'function') return Promise.resolve(CFG.anon);
      return c.auth.getSession().then(function(r){
        var s = r && r.data && r.data.session;
        return (s && s.access_token) ? s.access_token : CFG.anon;
      }).catch(function(){ return CFG.anon; });
    }catch(e){ return Promise.resolve(CFG.anon); }
  }

  function rpc(fn, body){
    return authTok().then(function(t){
      return fetch(CFG.url+'/rest/v1/rpc/'+fn, {
        method:'POST',
        headers:{'content-type':'application/json','apikey':CFG.anon,'Authorization':'Bearer '+t},
        body:JSON.stringify(body||{})
      }).then(function(r){ return r.json(); });
    });
  }

  function kindLabel(k){ return k==='pin' ? 'نسيت الرقم السري' : 'حساب مش مفعّل'; }

  function rowHTML(r, archive){
    var st = r.status==='pending' ? '<span class="badge" style="background:#fef3c7;color:#92400e">معلّق</span>'
           : r.status==='done' ? '<span class="badge g">تم</span>'
           : '<span class="badge" style="background:#fee2e2;color:#991b1b">مرفوض</span>';
    var ph = String(r.phone||'');
    var wa = ph ? '<a href="https://wa.me/2' + (ph.charAt(0)==='0' ? ph.slice(1) : ph) + '" target="_blank" rel="noopener" style="margin-inline-start:6px">واتساب</a>' : '';
    var btns = r.status==='pending'
      ? '<button class="btn sm" data-ar-set="done" data-ar-id="'+r.id+'">تم</button> <button class="btn sm sec" data-ar-set="rejected" data-ar-id="'+r.id+'">رفض</button>'
      : '<button class="btn sm sec" data-ar-set="pending" data-ar-id="'+r.id+'">رجّع معلّق</button>';
    return '<div style="border-top:1px solid #e2e8f0;padding:10px 0">'
      + '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap">'
      + '<div><b>'+esc(r.name)+'</b> '+st+'</div>'
      + '<div class="mut" style="font-size:.85em">'+esc(r.at||'')+'</div></div>'
      + '<div class="mut" style="font-size:.9em;margin-top:4px">'+kindLabel(r.kind)+' • <span dir="ltr">'+esc(ph)+'</span>'+wa+'</div>'
      + (r.note ? '<div class="mut" style="font-size:.85em;margin-top:4px">'+esc(r.note)+'</div>' : '')
      + '<div style="margin-top:8px">'+btns+'</div></div>';
  }

  function render(list){
    var host = document.getElementById('t-req-body');
    if(!host) return;
    if(!Array.isArray(list)) list = [];
    var pend = list.filter(function(r){ return r.status === 'pending'; });
    var arch = list.filter(function(r){ return r.status !== 'pending'; });
    var badge = document.getElementById('t-req-count');
    if(badge){
      badge.textContent = pend.length ? (pend.length + ' معلّق') : (arch.length ? 'مفيش معلّق' : 'مفيش طلبات');
      badge.style.display = 'inline-block';
    }
    /* الافتراضي: المعلّق بس. اللي اتظبط بيتخفي ورا لينك صغير تحت. */
    var open = host.getAttribute('data-arch-open') === '1';
    host.innerHTML =
      (pend.length
        ? pend.slice(0, 30).map(function(r){ return rowHTML(r, false); }).join('')
        : '<div class="mut" style="font-size:.9em">مفيش طلبات محتاجة إجراء.</div>')
      + (arch.length
        ? '<div style="margin-top:10px"><a href="#" id="t-req-arch-tog" style="font-size:.85em">'
          + (open ? 'إخفاء اللي تم' : ('عرض اللي تم (' + arch.length + ')')) + '</a></div>'
          + '<div id="t-req-arch" style="margin-top:8px;display:' + (open ? 'block' : 'none') + '">'
          + arch.slice(0, 10).map(function(r){ return rowHTML(r, true); }).join('') + '</div>'
        : '');
    var tog = document.getElementById('t-req-arch-tog');
    if(tog) tog.onclick = function(ev){
      ev.preventDefault();
      var box = document.getElementById('t-req-arch');
      if(!box) return;
      var nowOpen = box.style.display !== 'none';
      box.style.display = nowOpen ? 'none' : 'block';
      host.setAttribute('data-arch-open', nowOpen ? '0' : '1');
      tog.textContent = nowOpen ? ('عرض اللي تم (' + arch.length + ')') : 'إخفاء اللي تم';
    };
    Array.prototype.forEach.call(host.querySelectorAll('[data-ar-set]'), function(b){
      b.onclick = function(){
        b.disabled = true;
        rpc('access_set', {p_id: Number(b.getAttribute('data-ar-id')), p_status: b.getAttribute('data-ar-set')})
          .then(function(j){ if(j && j.ok) load(); else { b.disabled=false; alert('مش عارفين نحدّث الطلب'); } })
          .catch(function(){ b.disabled=false; });
      };
    });
  }

  function load(){
    if(window.__TREQ_DUMMY){ render(window.__TREQ_DUMMY); return; }
    rpc('access_list', {}).then(render).catch(function(){});
  }

  function mount(){
    if(document.getElementById('t-req-card')) return;
    if(document.body.innerText.indexOf('لوحة تحكم المدرس') < 0) return;
    var host = document.querySelector('.wrap.mt') || document.querySelector('.wrap');
    if(!host) return;
    host.insertAdjacentHTML('afterbegin',
      '<div class="card" id="t-req-card" style="margin-bottom:14px">'
      + '<div class="sec-title" style="display:flex;justify-content:space-between;align-items:center;gap:8px">'
      + '<span style="display:flex;align-items:center;gap:8px"><span class="tic">✉</span><h2 class="h3k" style="margin:0">طلبات الطلاب</h2></span>'
      + '<span class="badge" id="t-req-count" style="display:none"></span></div>'
      + '<div id="t-req-body"><div class="mut" style="font-size:.9em">بنحمّل الطلبات…</div></div></div>');
    load();
  }

  var _vt = window.viewTeacher;
  if(typeof _vt === 'function'){
    window.viewTeacher = function(){ var r = _vt.apply(this, arguments); setTimeout(mount, 120); return r; };
  }
  document.addEventListener('DOMContentLoaded', function(){ setTimeout(mount, 800); });
  setInterval(function(){ if(!document.getElementById('t-req-card')) mount(); }, 4000);
})();
