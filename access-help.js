/* زر «مش قادر تدخل؟» في شاشة دخول الطالب — يبعت طلب تفعيل أو رقم سري جديد للمدرس */
(function(){
  if(window.__arHelp) return; window.__arHelp=1;
  var INP='width:100%;padding:10px;border:1px solid #cbd5e1;border-radius:10px;font:inherit;margin-bottom:8px;box-sizing:border-box';

  function inject(){
    try{
      if(document.getElementById('ar-card')) return;
      var wrap=document.querySelector('.wrap.mt');
      if(!wrap||!document.querySelector('.tabs')) return;
      wrap.insertAdjacentHTML('beforeend',
        '<div class="card" id="ar-card" style="margin-top:14px">'+
        '<div style="font-weight:700;margin-bottom:6px">مش قادر تدخل؟</div>'+
        '<div class="mut" style="font-size:.9em;margin-bottom:10px">لو حسابك مش مفعّل أو نسيت الرقم السري، ابعت طلب للمستر عاصم وهو يظبطه.</div>'+
        '<button class="btn sm" id="ar-open" type="button">اطلب تفعيل أو رقم سري جديد</button>'+
        '<div id="ar-form" style="display:none;margin-top:10px">'+
        '<input id="ar-name" style="'+INP+'" placeholder="اسمك زي ما سجلت بيه">'+
        '<input id="ar-phone" style="'+INP+'" inputmode="tel" placeholder="رقم الموبايل">'+
        '<select id="ar-kind" style="'+INP+'"><option value="activate">حسابي مش مفعّل</option><option value="pin">نسيت الرقم السري</option></select>'+
        '<button class="btn" id="ar-send" type="button">ابعت الطلب</button>'+
        '<div id="ar-msg" class="mut" style="margin-top:8px;font-size:.9em"></div>'+
        '</div></div>');
      var open=document.getElementById('ar-open');
      open.onclick=function(){ document.getElementById('ar-form').style.display='block'; open.style.display='none'; };
      document.getElementById('ar-send').onclick=send;
    }catch(e){}
  }

  function send(){
    var name=document.getElementById('ar-name').value.trim();
    var phone=document.getElementById('ar-phone').value.trim();
    var kind=document.getElementById('ar-kind').value;
    var msg=document.getElementById('ar-msg');
    var btn=document.getElementById('ar-send');
    if(name.length<3){ msg.textContent='اكتب اسمك بالكامل'; return; }
    if(phone.replace(/[^0-9]/g,'').length<9){ msg.textContent='اكتب رقم موبايل صح'; return; }
    btn.disabled=true; msg.textContent='بنبعت...';
    fetch(CFG.url+'/rest/v1/rpc/request_access',{method:'POST',headers:{'content-type':'application/json','apikey':CFG.anon,'Authorization':'Bearer '+CFG.anon},body:JSON.stringify({p_name:name,p_phone:phone,p_kind:kind})})
      .then(function(r){ return r.json(); })
      .then(function(j){
        btn.disabled=false;
        if(j&&j.ok){
          document.getElementById('ar-form').style.display='none';
          msg.innerHTML='تم استلام طلبك، المدرس هيراجعه. لو مستعجل <a href="https://wa.me/201114982069?text='+encodeURIComponent('طلب دخول: '+name+' - '+phone)+'" target="_blank" rel="noopener">كلّمه واتساب</a>.';
        } else if(j&&j.error==='too_many'){
          msg.textContent='بعتّ طلبات كتير، جرّب بعد شوية أو كلّم المدرس واتساب.';
        } else {
          msg.textContent='مش عارفين نبعت الطلب دلوقتي، جرّب تاني أو كلّم المدرس واتساب.';
        }
      })
      .catch(function(){ btn.disabled=false; msg.textContent='مفيش نت؟ جرّب تاني أو كلّم المدرس واتساب.'; });
  }

  var _v=window.viewStudentAuth;
  if(typeof _v==='function'){
    window.viewStudentAuth=function(){ var r=_v.apply(this,arguments); setTimeout(inject,30); return r; };
  }
  document.addEventListener('DOMContentLoaded',function(){ setTimeout(inject,300); });
})();
