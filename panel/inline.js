/* التعديل المباشر على صفحات مواقع النعيم — يُحمَّل عند اختيار «تعديل النصوص هنا مباشرة» من زر ✎
   - يستعمل حساب لوحة التحكم نفسه (الدخول محفوظ في هذا المتصفح لأن اللوحة والمواقع على نفس العنوان).
   - المدير العام: «نشر التعديلات» مباشرة. المسؤول: «إرسال للاعتماد» كما في اللوحة.
   - التعديلات تُحفظ في المكان نفسه الذي تحفظ فيه اللوحة، فتظهر هناك أيضاً. */
(function(){
  if(window.__naimInline)return;
  var C=window.__naimCMS;if(!C){alert('هذه الصفحة غير مربوطة بلوحة التحكم.');return}
  var CFG={apiKey:"AIzaSyCApBKr89ycWYYsZ9j1c8UIb9cd-FLfo2s",authDomain:"naim-panel.firebaseapp.com",projectId:"naim-panel",storageBucket:"naim-panel.firebasestorage.app",messagingSenderId:"106036533726",appId:"1:106036533726:web:95d7837380b950ae94e54f"};
  var SDK='https://www.gstatic.com/firebasejs/10.12.2/';
  var PANEL='https://ammar2525.github.io/naim-panel/';
  var orig=new Map(),db=null,me=null,pub={},draft={},on=false,mode='edit',cur=null,before='',bar=null,ready=false;

  function load(src){return new Promise(function(ok,no){var s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
  function clone(o){return JSON.parse(JSON.stringify(o||{}))}
  function norm(d){d=clone(d);d.edits=d.edits||{};d.adds=d.adds||{};d.vars=d.vars||{};if(!d.zoom)delete d.zoom;return d}
  function same(a,b){return JSON.stringify(norm(a))===JSON.stringify(norm(b))}
  function isAdmin(){return me&&me.role==='admin'}
  function canPage(){var s=(me&&me.sites)||[];return isAdmin()||s.indexOf('*')>=0||s.indexOf(C.base)>=0}
  function norm1(t){return String(t||'').replace(/\s+/g,' ').trim()}

  /* ---------- الشريط ---------- */
  var css=document.createElement('style');
  css.textContent=
   'html.cms-inline [data-cms-hov]{outline:2px dashed rgba(15,76,74,.55)!important;outline-offset:3px;cursor:text!important}'+
   'html.cms-inline .cms-editing{outline:3px solid #0f4c4a!important;outline-offset:4px;background:rgba(15,76,74,.06)!important;cursor:text!important}'+
   'html.cms-inline .cms-changed{box-shadow:inset 0 -3px 0 #d9a441}'+
   '#cms-bar{position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:2147483000;direction:rtl;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px;width:max-content;max-width:calc(100vw - 16px);padding:7px 8px 7px 12px;background:#fff;color:#10283a;border:1.5px solid #9fd3ee;border-radius:16px;box-shadow:0 12px 30px -14px rgba(5,80,130,.55);font:500 14px/1.4 Tahoma,"IBM Plex Sans Arabic",sans-serif}'+
   '#cms-bar *{box-sizing:border-box;letter-spacing:0;text-transform:none}#cms-bar button,#cms-bar a{white-space:nowrap;line-height:1.4;margin:0;box-shadow:none;font:inherit;border:0;border-radius:10px;padding:7px 9px;cursor:pointer;text-decoration:none;color:#0a5a85;background:none}'+
   '#cms-bar button:hover:not(:disabled),#cms-bar a:hover{background:#eef7fc}'+
   '#cms-bar button:disabled{opacity:.4;cursor:default}'+
   '#cms-bar button:focus-visible,#cms-bar a:focus-visible{outline:2px solid #0597d8;outline-offset:2px}'+
   '#cms-bar .cms-p{background:#0597d8;color:#fff;font-weight:700;padding:7px 16px}#cms-bar .cms-p:hover:not(:disabled){background:#0484bd}'+
   '#cms-bar .cms-seg{display:inline-flex;background:#e6f3fb;border-radius:11px;padding:3px}'+
   '#cms-bar .cms-seg button{padding:6px 12px;border-radius:9px}'+
   '#cms-bar .cms-seg button[aria-pressed=true]{background:#0597d8;color:#fff;font-weight:700}'+
   '#cms-bar .cms-m{color:#4d6577;font-size:13.5px;padding:0 2px}'+
   '#cms-bar .cms-n{background:#fff3d6;color:#8a5a16;border-radius:999px;padding:2px 9px;font-size:13px;font-weight:700}'+
   '@media(max-width:700px){#cms-bar{left:8px;right:8px;width:auto;transform:none;gap:6px}#cms-bar .cms-m{flex-basis:100%;text-align:center;order:-1}}'+
   '#cms-bar .cms-st{flex-basis:100%;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;border-top:1px solid #d7ecf8;padding-top:7px;margin-top:1px}'+
   '#cms-bar .cms-st .cms-l{font-size:12.5px;color:#4d6577;padding:0 2px 0 4px}'+
   '#cms-bar .cms-st .cms-g{display:inline-flex;align-items:center;gap:3px;background:#f3f9fd;border-radius:10px;padding:3px}'+
   '#cms-bar .cms-st button{padding:5px 9px;min-width:32px;font-weight:700}'+
   '#cms-bar .cms-st button[aria-pressed=true]{background:#0597d8;color:#fff}'+
   '#cms-bar .cms-sw{width:24px!important;min-width:24px!important;height:24px;padding:0!important;border-radius:50%!important;border:2px solid #fff!important;box-shadow:0 0 0 1px rgba(0,0,0,.18)!important}'+
   '#cms-bar .cms-sw[aria-pressed=true]{box-shadow:0 0 0 2px #0597d8!important}'+
   '#cms-bar .cms-st input[type=color]{width:28px;height:26px;padding:0;border:0;background:none;cursor:pointer}'+
   '#cms-bar .cms-st .cms-sz{min-width:42px;text-align:center;font-size:12.5px;color:#10283a}'+
   '#cms-toast{position:fixed;left:50%;top:78px;transform:translateX(-50%);z-index:2147483001;direction:rtl;background:#1d1d1f;color:#fff;padding:10px 16px;border-radius:12px;font:500 14px/1.5 Tahoma,sans-serif;max-width:90vw;text-align:center}';
  document.head.appendChild(css);

  function toast(t){var e=document.getElementById('cms-toast');if(!e){e=document.createElement('div');e.id='cms-toast';e.setAttribute('data-cms-ui','');e.setAttribute('role','status');document.body.appendChild(e)}e.textContent=t;e.hidden=false;clearTimeout(toast.h);toast.h=setTimeout(function(){e.hidden=true},4200)}

  function count(){var a=norm(pub),b=norm(draft),n=0;
    Object.keys(Object.assign({},a.edits,b.edits)).forEach(function(k){if(JSON.stringify(a.edits[k])!==JSON.stringify(b.edits[k]))n++});
    Object.keys(Object.assign({},a.adds,b.adds)).forEach(function(k){if(JSON.stringify(a.adds[k])!==JSON.stringify(b.adds[k]))n++});return n}

  function drawBar(text){
    if(!bar){bar=document.createElement('div');bar.id='cms-bar';bar.setAttribute('data-cms-ui','');document.body.appendChild(bar)}
    if(text){bar.innerHTML='<span class="cms-m"></span><button type="button" data-x>إغلاق</button>';bar.querySelector('.cms-m').textContent=text;bar.querySelector('[data-x]').onclick=close;return}
    var n=count();
    bar.innerHTML=
      '<span class="cms-seg" role="group" aria-label="الوضع"><button type="button" data-m="edit" aria-pressed="'+(mode==='edit')+'">✎ تعديل النصوص</button><button type="button" data-m="browse" aria-pressed="'+(mode==='browse')+'">تصفّح الصفحة</button></span>'+
      '<span class="cms-m">'+(mode==='edit'?'اضغط على أي نص لتعديله':'افتح «اقرأ المزيد» ثم عد إلى تعديل النصوص')+'</span>'+(n?'<span class="cms-n">'+n+' تغيير</span>':'')+
      '<button type="button" class="cms-p" data-s '+(n?'':'disabled')+'>'+(isAdmin()?'نشر التعديلات':'إرسال للاعتماد')+'</button>'+
      '<button type="button" data-u '+(n?'':'disabled')+'>إلغاء التعديلات</button>'+
      '<a href="'+PANEL+'?edit='+encodeURIComponent(C.base)+'">لوحة التحكم</a>'+
      '<button type="button" data-x>خروج ✕</button>'+stRow();
    [].forEach.call(bar.querySelectorAll('[data-m]'),function(b){b.onclick=function(){setMode(b.getAttribute('data-m'))}});
    bar.querySelector('[data-s]').onclick=save;
    bar.querySelector('[data-u]').onclick=function(){if(!confirm('إلغاء كل التعديلات التي لم تُنشر في هذه الصفحة؟'))return;finish();revert();marks();drawBar()};
    bar.querySelector('[data-x]').onclick=close;
    bindSt();
  }

  /* ---------- خصائص النص: الحجم واللون والخلفية والعريض والمحاذاة ---------- */
  var TX=['#1d1d1f','#ffffff','#b8862b','#0e7c86','#1f5fad','#3f8f3a','#c0392b','#6d4c9f'];
  var BG=['#fff3d6','#e6f3fb','#e8f5e1','#fdecea','#1d1d1f','#0f4c4a'];
  function curEdit(){if(!cur)return null;var k=cur.__k;if(!k||k.indexOf('add:')===0)return null;return draft.edits&&draft.edits[k]||{}}
  function stRow(){
    if(!cur||mode!=='edit')return '';
    var e=curEdit();if(!e)return '<div class="cms-st"><span class="cms-l">خصائص النص متاحة للنصوص الأصلية في الصفحة</span></div>';
    var fs=e.fs?(+e.fs):Math.round(parseFloat(getComputedStyle(cur).fontSize)||16);
    var sw=function(list,key,cur0){return list.map(function(c){return '<button type="button" class="cms-sw" data-st="'+key+'" data-v="'+c+'" title="'+c+'" aria-label="'+(key==='c'?'لون النص ':'لون الخلفية ')+c+'" aria-pressed="'+((cur0||'').toLowerCase()===c)+'" style="background:'+c+'"></button>'}).join('')};
    var al=function(v,t,i){return '<button type="button" data-st="ta" data-v="'+v+'" aria-label="محاذاة '+t+'" aria-pressed="'+(e.ta===v)+'">'+i+'</button>'};
    return '<div class="cms-st" role="group" aria-label="خصائص النص">'+
      '<span class="cms-g"><span class="cms-l">الحجم</span><button type="button" data-st="fs" data-v="-2" aria-label="تصغير الخط">أ−</button><span class="cms-sz">'+fs+'px</span><button type="button" data-st="fs" data-v="2" aria-label="تكبير الخط">أ+</button></span>'+
      '<span class="cms-g"><button type="button" data-st="fw" data-v="700" aria-pressed="'+(String(e.fw)==='700')+'" aria-label="خط عريض" style="font-weight:900">ع</button></span>'+
      '<span class="cms-g"><span class="cms-l">المحاذاة</span>'+al('right','يمين','⇥')+al('center','وسط','≡')+al('left','يسار','⇤')+'</span>'+
      '<span class="cms-g"><span class="cms-l">اللون</span>'+sw(TX,'c',e.c)+'<input type="color" data-stc="c" aria-label="لون نص آخر" value="'+(e.c||'#1d1d1f')+'"></span>'+
      '<span class="cms-g"><span class="cms-l">الخلفية</span>'+sw(BG,'bg',e.bg)+'<input type="color" data-stc="bg" aria-label="لون خلفية آخر" value="'+(e.bg||'#fff3d6')+'"></span>'+
      '<button type="button" data-st="reset" aria-label="إزالة التنسيق">↺ بلا تنسيق</button>'+
    '</div>';
  }
  function bindSt(){
    [].forEach.call(bar.querySelectorAll('[data-st]'),function(b){b.onmousedown=function(ev){ev.preventDefault()};b.onclick=function(){setSt(b.getAttribute('data-st'),b.getAttribute('data-v'))}});
    [].forEach.call(bar.querySelectorAll('[data-stc]'),function(i){i.oninput=function(){var k=i.getAttribute('data-stc'),e=curEdit()||{};if(String(e[k]||'').toLowerCase()!==i.value.toLowerCase())setSt(k,i.value)}});
  }
  function paint(el,e){el.style.fontSize=e.fs?(+e.fs)+'px':'';el.style.color=e.c||'';el.style.background=e.bg||'';el.style.fontWeight=e.fw||'';el.style.textAlign=e.ta||'';
    if(e.bg){el.style.borderRadius=el.style.borderRadius||'6px';el.style.padding=el.style.padding||'2px 6px'}}
  function setSt(prop,v){
    if(!cur)return;var k=cur.__k,it=C.item(k);if(!k||k.indexOf('add:')===0)return;
    draft=norm(draft);var e=draft.edits[k]?clone(draft.edits[k]):{o:it?it.o:''};
    if(prop==='reset'){delete e.fs;delete e.c;delete e.bg;delete e.fw;delete e.ta;cur.style.borderRadius='';cur.style.padding=''}
    else if(prop==='fs'){var base=e.fs?(+e.fs):Math.round(parseFloat(getComputedStyle(cur).fontSize)||16);e.fs=Math.max(10,Math.min(80,base+(+v)))}
    else{if(String(e[prop]||'').toLowerCase()===String(v).toLowerCase())delete e[prop];else e[prop]=v}
    paint(cur,e);
    if(!('t' in e)&&!e.fs&&!e.c&&!e.bg&&!e.fw&&!e.ta&&!e.del&&!e.img)delete draft.edits[k];else draft.edits[k]=e;
    drawBar();
  }
  function setMode(m){finish();mode=m;document.documentElement.classList.toggle('cms-inline',m==='edit');clearHov();drawBar()}

  /* ---------- اختيار العنصر وتعديله ---------- */
  function clearHov(){[].forEach.call(document.querySelectorAll('[data-cms-hov]'),function(x){x.removeAttribute('data-cms-hov')})}
  function target(e){if(e.target.closest&&e.target.closest('[data-cms-ui],#cms-fab'))return null;var c=C.cand(e.target);return c&&C.keyOf(c)?c:null}
  function locked(el,it){return !isAdmin()&&((it&&/^h[12]$/.test(it.tag))||!!el.closest('header,nav,footer'))}
  function onOver(e){if(!on||mode!=='edit')return;var c=target(e);clearHov();if(c&&c!==cur)c.setAttribute('data-cms-hov','')}
  function onClick(e){
    if(!on||mode!=='edit')return;
    if(cur&&(cur.contains(e.target)||e.target.contains(cur))){e.preventDefault();e.stopPropagation();return}   // داخل النص الجاري تعديله (أو الزر الذي يحويه): لا تفعل شيئاً آخر
    var c=target(e);if(!c){if(cur&&!(e.target.closest&&e.target.closest('[data-cms-ui]')))finish();return}
    e.preventDefault();e.stopPropagation();
    var k=C.keyOf(c),it=C.item(k);
    if(!it){toast('هذا النص لا يمكن تعديله من هنا.');return}
    if(it.tag==='img'||c.tagName==='IMG'){toast('الصور تُعدَّل من لوحة التحكم.');return}
    if(locked(c,it)){toast('العناوين الرئيسية وقوائم الموقع وتذييله يعدّلها المدير العام فقط.');return}
    begin(c,k);
  }
  function block(e){if(on&&mode==='edit'&&!(e.target.closest&&e.target.closest('[data-cms-ui],#cms-fab'))&&!(cur&&cur.contains(e.target))&&C.cand(e.target)){e.preventDefault();e.stopPropagation()}}
  function begin(el,k){
    finish();clearHov();cur=el;cur.__k=k;before=el.textContent;if(!orig.has(el)){orig.set(el,el.innerHTML);el.__cmsCss=el.style.cssText}
    try{el.contentEditable='plaintext-only';if(el.contentEditable!=='plaintext-only')el.contentEditable='true'}catch(x){el.contentEditable='true'}
    el.classList.add('cms-editing');el.setAttribute('spellcheck','false');el.focus();
    var r=document.createRange();r.selectNodeContents(el);r.collapse(false);var s=getSelection();s.removeAllRanges();s.addRange(r);
    el.addEventListener('keydown',keys);el.addEventListener('keyup',stopKey);el.addEventListener('paste',paste);el.addEventListener('input',input);
    drawBar();
  }
  function keys(e){e.stopPropagation();if(e.key==='Escape'){e.preventDefault();cur.textContent=before;input();finish()}else if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();finish()}}
  function stopKey(e){e.stopPropagation();if(e.key===' ')e.preventDefault()}
  function paste(e){e.preventDefault();var t=(e.clipboardData||window.clipboardData).getData('text/plain');document.execCommand('insertText',false,t.replace(/\s*\n\s*/g,' '))}
  function input(){
    if(!cur)return;var k=cur.__k,it=C.item(k),t=norm1(cur.textContent);draft=norm(draft);
    if(k.indexOf('add:')===0){var id=k.slice(4);if(draft.adds[id])draft.adds[id].t=t}
    else{var e=draft.edits[k]?clone(draft.edits[k]):{o:it?it.o:''};
      if(it&&t===norm1(it.full!=null?it.full:it.x))delete e.t;else e.t=t;
      if(!('t' in e)&&!e.fs&&!e.c&&!e.bg&&!e.fw&&!e.ta&&!e.del&&!e.img)delete draft.edits[k];else draft.edits[k]=e}
    drawBar();
  }
  function finish(){
    if(!cur)return;var el=cur;cur=null;
    el.removeAttribute('contenteditable');el.removeAttribute('spellcheck');el.classList.remove('cms-editing');
    el.removeEventListener('keydown',keys);el.removeEventListener('keyup',stopKey);el.removeEventListener('paste',paste);el.removeEventListener('input',input);
    marks();if(bar&&on&&ready)drawBar();
  }
  function revert(){orig.forEach(function(h,el){el.innerHTML=h;if(el.__cmsCss!=null)el.style.cssText=el.__cmsCss});orig.clear();draft=clone(pub);C.apply(draft)}
  function marks(){var d=norm(draft),p=norm(pub);[].forEach.call(document.querySelectorAll('.cms-changed'),function(x){x.classList.remove('cms-changed')});
    [].forEach.call(document.querySelectorAll('body *'),function(x){var k=x.closest('[data-cms-ui]')?null:C.keyOf(x);if(!k||k.indexOf('add:')===0)return;if(JSON.stringify(d.edits[k])!==JSON.stringify(p.edits[k]))x.classList.add('cms-changed')})}

  /* ---------- الحفظ ---------- */
  function describe(a,b){a=norm(a);b=norm(b);var out=[];
    Object.keys(Object.assign({},a.edits,b.edits)).forEach(function(k){var x=a.edits[k],y=b.edits[k];if(JSON.stringify(x)===JSON.stringify(y))return;var o=(y||x).o||k;
      if(!y||!('t' in y)&&x&&('t' in x))out.push('إلغاء تعديل «'+o+'»');else if(typeof y.t==='string')out.push('«'+o+'» ← «'+y.t.slice(0,120)+'»');else out.push('تنسيق «'+o+'»')});
    Object.keys(Object.assign({},a.adds,b.adds)).forEach(function(k){var x=a.adds[k],y=b.adds[k];if(JSON.stringify(x)===JSON.stringify(y))return;out.push(y?'تعديل فقرة مضافة ← «'+String(y.t||'').slice(0,120)+'»':'حذف فقرة مضافة')});
    return out}
  function save(){
    finish();var ch=describe(pub,draft);if(!ch.length)return;
    var admin=isAdmin();
    if(!confirm((admin?'نشر هذه التعديلات على الموقع الآن؟':'إرسال هذه التعديلات إلى المدير العام للاعتماد؟')+'\n\n'+ch.slice(0,8).join('\n')+(ch.length>8?'\n…':'')))return;
    var data=JSON.stringify(norm(draft)),summary=(document.title||C.base)+': '+ch.length+' تغيير',t=Date.now();
    var btn=bar.querySelector('[data-s]');if(btn){btn.disabled=true;btn.textContent='جارٍ الحفظ…'}
    var job=admin
      ?db.collection('pages').doc(C.site).set({data:data,updatedAt:t,updatedBy:me.name||''},{merge:true}).then(function(){return db.collection('log').add({at:t,by:me.uid,byName:me.name||'',action:'نشر',summary:summary+' — تعديل مباشر من الصفحة — '+ch.slice(0,3).join('؛ '),site:C.base})})
      :db.collection('requests').add({kind:'page',site:C.base,target:C.site,data:data,before:JSON.stringify(norm(pub)),changes:ch.slice(0,40),summary:summary+' (من الصفحة مباشرة)',status:'pending',by:me.uid,byName:me.name||'',at:t}).then(function(){return db.collection('log').add({at:t,by:me.uid,byName:me.name||'',action:'طلب',summary:summary,site:C.base})});
    job.then(function(){
      if(admin){pub=clone(draft);orig.clear();toast('نُشرت التعديلات، وتظهر لكل الزوار من الآن.')}
      else{revert();toast('أُرسلت التعديلات إلى المدير العام للاعتماد.')}
      marks();drawBar();
    }).catch(function(er){drawBar();toast(er&&er.code==='permission-denied'?'لا تملك صلاحية لهذا الإجراء.':'تعذّر الحفظ: '+((er&&er.message)||'خطأ غير متوقع'))});
  }

  /* ---------- الفتح والإغلاق ---------- */
  function close(){
    finish();
    if(ready&&!same(pub,draft)&&!confirm('لديك تعديلات لم تُحفظ. تخرج وتتركها؟'))return;
    on=false;document.documentElement.classList.remove('cms-inline');clearHov();
    if(ready)revert();
    [].forEach.call(document.querySelectorAll('.cms-changed'),function(x){x.classList.remove('cms-changed')});
    if(bar){bar.remove();bar=null}
  }
  function open(){
    if(on)return;
    on=true;mode='edit';drawBar('جارٍ فتح التعديل المباشر…');
    (window.firebase&&firebase.firestore?Promise.resolve():load(SDK+'firebase-app-compat.js').then(function(){return load(SDK+'firebase-auth-compat.js')}).then(function(){return load(SDK+'firebase-firestore-compat.js')}))
    .then(function(){
      if(!firebase.apps.length)firebase.initializeApp(CFG);
      db=firebase.firestore();
      return new Promise(function(ok){var u=firebase.auth().onAuthStateChanged(function(x){u();ok(x)})});
    }).then(function(u){
      if(!u){drawBar('ادخل إلى لوحة التحكم في هذا المتصفح أولاً، ثم عد إلى هذه الصفحة.');bar.insertAdjacentHTML('afterbegin','<a href="'+PANEL+'">فتح اللوحة</a>');return}
      return db.collection('users').doc(u.uid).get().then(function(d){
        var p=d.exists?d.data():null;
        if(!p||!p.active){drawBar('حسابك غير مفعّل في لوحة التحكم.');return}
        me=Object.assign({uid:u.uid},p);
        if(!canPage()){drawBar('هذه الصفحة ليست ضمن الصفحات المسموحة لحسابك.');return}
        if(C.base==='album'&&!isAdmin()){drawBar('أوصاف ألبوم الصور تُعدَّل من لوحة التحكم.');return}
        return db.collection('pages').doc(C.site).get().then(function(pd){
          var s=pd.exists&&pd.data().data;pub=norm(s?JSON.parse(s):{});draft=clone(pub);C.apply(draft);
          ready=true;document.documentElement.classList.add('cms-inline');drawBar();
        });
      });
    }).catch(function(er){drawBar('تعذّر فتح التعديل المباشر: '+((er&&er.message)||'تحقق من الاتصال بالإنترنت.'))});
  }
  addEventListener('beforeunload',function(e){if(on&&ready&&!same(pub,draft)){e.preventDefault();e.returnValue=''}});
  document.addEventListener('mouseover',onOver,true);
  document.addEventListener('click',onClick,true);
  ['mousedown','pointerdown','touchstart'].forEach(function(t){document.addEventListener(t,function(e){if(on&&mode==='edit'&&e.target.closest&&e.target.closest('a[href]')&&C.cand(e.target)&&!(e.target.closest('[data-cms-ui],#cms-fab')))e.preventDefault()},true)});
  document.addEventListener('submit',function(e){if(on&&mode==='edit')e.preventDefault()},true);
  window.__naimInline={open:open,close:close};
})();
