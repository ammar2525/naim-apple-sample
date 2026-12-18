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
   '#cms-bar .cms-st{flex-basis:100%;display:flex;flex-wrap:wrap;align-items:stretch;justify-content:center;gap:4px;border-top:1px solid #d7ecf8;padding-top:6px;margin-top:1px;max-height:42vh;overflow:auto}'+
   '#cms-bar .cms-grp{display:flex;flex-direction:column;align-items:center;justify-content:space-between;border-inline-start:1px solid #e3eef5;padding:0 6px}'+
   '#cms-bar .cms-grp:first-child{border:0}'+
   '#cms-bar .cms-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:2px;max-width:330px}'+
   '#cms-bar .cms-row br{flex-basis:100%;content:"";height:0}'+
   '#cms-bar .cms-gt{font-size:11px;color:#6b8293;margin-top:3px}'+
   '#cms-bar .cms-st button{padding:4px 7px;min-width:28px;font-weight:600}'+
   '#cms-bar .cms-st button[aria-pressed=true]{background:#d4ebf8;color:#05466b}'+
   '#cms-bar .cms-st select{font:inherit;font-size:12.5px;border:1px solid #c9dde9;border-radius:7px;padding:3px 4px;background:#fff;color:#10283a;max-width:130px}'+
   '#cms-bar .cms-sw{width:20px!important;min-width:20px!important;height:20px;padding:0!important;border-radius:4px!important;border:1px solid rgba(0,0,0,.2)!important;margin:1px}'+
   '#cms-bar .cms-st input[type=color]{width:24px;height:22px;padding:0;border:0;background:none;cursor:pointer}'+
   '#cms-bar .cms-l{font-size:12px;color:#4d6577;padding:0 3px;border-radius:3px;font-weight:700}'+
   '#cms-bar .cms-danger{color:#b42318!important}#cms-bar .cms-danger:hover{background:#fdecea!important}'+
   'html.cms-inline .cms-del{display:revert!important}'+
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
      (lastDel.length?'<button type="button" data-undel>↶ تراجع عن الحذف</button>':'')+'<button type="button" data-x>خروج ✕</button>'+stRow();
    [].forEach.call(bar.querySelectorAll('[data-m]'),function(b){b.onclick=function(){setMode(b.getAttribute('data-m'))}});
    bar.querySelector('[data-s]').onclick=save;
    bar.querySelector('[data-u]').onclick=function(){if(!confirm('إلغاء كل التعديلات التي لم تُنشر في هذه الصفحة؟'))return;finish();revert();marks();drawBar()};
    bar.querySelector('[data-x]').onclick=close;
    bindSt();
  }

  /* ---------- شريط التنسيق (مثل Word): الخط، الفقرة، الأنماط، الإدراج والحذف ---------- */
  var TX=['#1d1d1f','#ffffff','#b8862b','#0e7c86','#1f5fad','#3f8f3a','#c0392b','#6d4c9f'];
  var HL=['#fff59d','#c8f7c5','#bfe8ff','#ffd6e0','#ffe0b2'];
  var BG=['#fff3d6','#e6f3fb','#e8f5e1','#fdecea','#f2f2f7','#0f4c4a'];
  var FF=[['','الخط الأصلي'],['q','قمرة'],['t','Tahoma'],['a','Arial'],['n','Times New Roman'],['k','Traditional Arabic'],['c','Courier New']];
  var SZ=[10,11,12,13,14,15,16,18,20,22,24,28,32,36,40,48];
  var LH=[['','تباعد أصلي'],['1','1.0'],['1.4','1.4'],['1.7','1.7'],['2','2.0'],['2.5','2.5']];
  var lastDel=[];
  function keyIsAdd(k){return k&&k.indexOf('add:')===0}
  function rec(k){draft=norm(draft);if(keyIsAdd(k))return draft.adds[k.slice(4)]||null;var it=C.item(k);return draft.edits[k]?draft.edits[k]:(draft.edits[k]={o:it?it.o:''})}
  function peek(k){draft=norm(draft);return (keyIsAdd(k)?draft.adds[k.slice(4)]:draft.edits[k])||{}}
  function tidy(k){if(keyIsAdd(k))return;var e=draft.edits[k];if(e&&!('t' in e)&&!('h' in e)&&!['fs','c','bg','fw','ta','fi','td','lh','pi','ff','bd','del','img'].some(function(x){return e[x]}))delete draft.edits[k]}
  function btn(attr,label,aria,pressed,extra){return '<button type="button" '+attr+(aria?' aria-label="'+aria+'" title="'+aria+'"':'')+(pressed!=null?' aria-pressed="'+!!pressed+'"':'')+(extra||'')+'>'+label+'</button>'}
  function sw(list,cmd,label){return list.map(function(c){return '<button type="button" class="cms-sw" data-cmd="'+cmd+'" data-v="'+c+'" aria-label="'+label+' '+c+'" title="'+label+'" style="background:'+c+'"></button>'}).join('')}
  function grp(title,inner){return '<span class="cms-grp"><span class="cms-row">'+inner+'</span><span class="cms-gt">'+title+'</span></span>'}
  function stRow(){
    if(!cur||mode!=='edit')return '';
    var k=cur.__k,e=peek(k),add=keyIsAdd(k),fs=e.fs?(+e.fs):Math.round(parseFloat(getComputedStyle(cur).fontSize)||16);
    var opt=function(list,val){return list.map(function(o){var v=Array.isArray(o)?o[0]:o,t=Array.isArray(o)?o[1]:o;return '<option value="'+v+'"'+(String(val)===String(v)?' selected':'')+'>'+t+'</option>'}).join('')};
    var sizes=SZ.indexOf(fs)<0?SZ.concat([fs]).sort(function(a,b){return a-b}):SZ;
    return '<div class="cms-st" role="toolbar" aria-label="تنسيق النص">'+
      grp('الخط','<select data-sel="ff" aria-label="نوع الخط">'+opt(FF,e.ff||'')+'</select><select data-sel="fs" aria-label="حجم الخط">'+opt(sizes,fs)+'</select>'+btn('data-cmd="grow"','أ<sup>+</sup>','تكبير الخط')+btn('data-cmd="shrink"','أ<sup>−</sup>','تصغير الخط')+btn('data-cmd="clear"','⌫','مسح التنسيق')+
        '<br>'+btn('data-cmd="bold"','<b>B</b>','عريض (للجزء المحدد أو للنص كله)')+btn('data-cmd="italic"','<i>I</i>','مائل')+btn('data-cmd="underline"','<u>U</u>','تسطير')+btn('data-cmd="strikeThrough"','<s>ab</s>','يتوسطه خط')+btn('data-cmd="subscript"','x<sub>2</sub>','منخفض')+btn('data-cmd="superscript"','x<sup>2</sup>','مرتفع'))+
      grp('لون النص والتظليل','<span class="cms-l">A</span>'+sw(TX,'color','لون النص')+'<input type="color" data-col="color" aria-label="لون نص آخر"><br><span class="cms-l" style="background:#fff59d">ab</span>'+sw(HL,'hilite','تظليل')+btn('data-cmd="hilite" data-v="transparent"','✕','إزالة التظليل'))+
      grp('الفقرة',btn('data-cmd="insertUnorderedList"','•≡','قائمة نقطية')+btn('data-cmd="insertOrderedList"','1≡','قائمة مرقمة')+btn('data-cmd="outdent"','⇤','إنقاص المسافة البادئة')+btn('data-cmd="indent"','⇥','زيادة المسافة البادئة')+'<select data-sel="lh" aria-label="تباعد الأسطر">'+opt(LH,e.lh||'')+'</select>'+
        '<br>'+btn('data-set="ta" data-v="right"','⫸','محاذاة لليمين',e.ta==='right')+btn('data-set="ta" data-v="center"','≡','توسيط',e.ta==='center')+btn('data-set="ta" data-v="left"','⫷','محاذاة لليسار',e.ta==='left')+btn('data-set="ta" data-v="justify"','☰','ضبط',e.ta==='justify')+'<span class="cms-l">تظليل الفقرة</span>'+sw(BG,'pbg','تظليل الفقرة')+btn('data-set="bd" data-v="#b8862b"','▢','حد حول الفقرة',!!e.bd))+
      grp('الأنماط',btn('data-style="p"','عادي','نمط عادي')+btn('data-style="h2"','<b>عنوان 1</b>','نمط عنوان 1')+btn('data-style="h3"','<b style="font-size:.9em">عنوان 2</b>','نمط عنوان 2'))+
      grp('إدراج وحذف',btn('data-ins="p"','＋ فقرة','إدراج فقرة جديدة بعد هذا النص')+btn('data-ins="h3"','＋ عنوان','إدراج عنوان جديد بعد هذا النص')+'<br>'+btn('data-del','🗑 حذف','حذف هذا النص من الصفحة','','class="cms-danger"'))+
    '</div>';
  }
  function bindSt(){
    if(!bar)return;
    [].forEach.call(bar.querySelectorAll('.cms-st button'),function(b){b.onmousedown=function(ev){ev.preventDefault()}});
    [].forEach.call(bar.querySelectorAll('[data-cmd]'),function(b){b.onclick=function(){cmd(b.getAttribute('data-cmd'),b.getAttribute('data-v'))}});
    [].forEach.call(bar.querySelectorAll('[data-set]'),function(b){b.onclick=function(){setBlock(b.getAttribute('data-set'),b.getAttribute('data-v'))}});
    [].forEach.call(bar.querySelectorAll('[data-sel]'),function(x){x.onchange=function(){var w=x.getAttribute('data-sel');setBlock(w,x.value,true)}});
    [].forEach.call(bar.querySelectorAll('[data-col]'),function(x){x.onchange=function(){cmd('color',x.value)}});
    [].forEach.call(bar.querySelectorAll('[data-style]'),function(b){b.onclick=function(){setStyle(b.getAttribute('data-style'))}});
    [].forEach.call(bar.querySelectorAll('[data-ins]'),function(b){b.onclick=function(){insert(b.getAttribute('data-ins'))}});
    var d=bar.querySelector('[data-del]');if(d)d.onclick=del;
    var u=bar.querySelector('[data-undel]');if(u)u.onclick=undel;
  }
  function hasSel(){var s=getSelection();return cur&&s.rangeCount&&!s.isCollapsed&&cur.contains(s.anchorNode)}
  function selectAll(){var r=document.createRange();r.selectNodeContents(cur);var s=getSelection();s.removeAllRanges();s.addRange(r)}
  function cmd(c,v){
    if(!cur)return;cur.focus();
    if(c==='grow'||c==='shrink'){var e=rec(cur.__k);var b=e.fs?(+e.fs):Math.round(parseFloat(getComputedStyle(cur).fontSize)||16);return setBlock('fs',Math.max(10,Math.min(80,b+(c==='grow'?2:-2))),true)}
    if(c==='clear'){document.execCommand('removeFormat');var e2=rec(cur.__k);['fs','c','bg','fw','ta','fi','td','lh','pi','ff','bd'].forEach(function(x){delete e2[x]});cur.style.cssText=cur.__cmsCss||'';syncText();return}
    if(c==='pbg'){return setBlock('bg',v)}
    var whole=!hasSel();if(whole)selectAll();
    document.execCommand('styleWithCSS',false,true);
    if(c==='color')document.execCommand('foreColor',false,v);
    else if(c==='hilite'){if(!document.execCommand('hiliteColor',false,v))document.execCommand('backColor',false,v)}
    else if(c==='indent'||c==='outdent'){if(whole&&!cur.querySelector('li')){var e3=rec(cur.__k);e3.pi=Math.max(0,(+e3.pi||0)+(c==='indent'?24:-24));if(!e3.pi)delete e3.pi;getSelection().collapseToEnd();return refresh()}document.execCommand(c)}
    else document.execCommand(c);
    if(whole)getSelection().collapseToEnd();
    syncText();
  }
  function setBlock(prop,v,force){
    if(!cur)return;var k=cur.__k,e=rec(k);if(!e)return;
    if(!force&&String(e[prop]||'').toLowerCase()===String(v).toLowerCase())delete e[prop];else if(v===''||v==null)delete e[prop];else e[prop]=prop==='fs'?+v:v;
    refresh();
  }
  function refresh(){var k=cur.__k,e=rec(k)||{};cur.style.cssText=cur.__cmsCss||'';C.styleIt(cur,e);tidy(k);drawBar();marks()}
  function setStyle(t){
    if(!cur)return;var k=cur.__k;
    if(keyIsAdd(k)){var a=rec(k);a.tag=t;delete a.fs;delete a.fw;syncText();finish();C.apply(draft);var n=document.querySelector('[data-cms-key="'+k+'"]');if(n)begin(n,k);return}
    var e=rec(k);if(t==='p'){delete e.fs;delete e.fw}else{e.fs=t==='h2'?30:22;e.fw='800'}refresh();
  }
  function newId(){return 'i'+Date.now().toString(36)+Math.random().toString(36).slice(2,5)}
  function insert(tag){
    if(!cur)return;var k=cur.__k;syncText();finish();draft=norm(draft);
    var id=newId();draft.adds[id]={after:k,tag:tag,t:tag==='p'?'اكتب النص هنا':'عنوان جديد',at:Date.now()};
    C.apply(draft);var n=document.querySelector('[data-cms-key="add:'+id+'"]');
    if(n){n.scrollIntoView({block:'center',behavior:'smooth'});begin(n,'add:'+id);selectAll()}else toast('تعذّر إدراج النص هنا.');
    drawBar();
  }
  function del(){
    if(!cur)return;var k=cur.__k,el=cur;finish();draft=norm(draft);
    if(keyIsAdd(k)){var id=k.slice(4),a=draft.adds[id];Object.keys(draft.adds).forEach(function(j){if(draft.adds[j]&&draft.adds[j].after===k)draft.adds[j].after=a.after});lastDel.push({k:k,add:a});delete draft.adds[id];C.apply(draft)}
    else{var e=rec(k);e.del=true;lastDel.push({k:k});el.classList.add('cms-del')}
    toast('حُذف النص. يمكنك التراجع من زر «تراجع عن الحذف» قبل النشر.');marks();drawBar();
  }
  function undel(){
    var x=lastDel.pop();if(!x)return;draft=norm(draft);
    if(x.add){draft.adds[x.k.slice(4)]=x.add;C.apply(draft)}else{var e=draft.edits[x.k];if(e){delete e.del;tidy(x.k)}C.apply(draft)}
    marks();drawBar();
  }
  function syncText(){if(cur)input()}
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
    if(c.classList.contains('cms-del')){if(confirm('هذا النص محذوف. تريد استرجاعه؟')){draft=norm(draft);var de=draft.edits[k];if(de){delete de.del;tidy(k)}c.classList.remove('cms-del');marks();drawBar()}return}
    if(!it){toast('هذا النص لا يمكن تعديله من هنا.');return}
    if(it.tag==='img'||c.tagName==='IMG'){toast('الصور تُعدَّل من لوحة التحكم.');return}
    if(locked(c,it)){toast('العناوين الرئيسية وقوائم الموقع وتذييله يعدّلها المدير العام فقط.');return}
    begin(c,k);
  }
  function block(e){if(on&&mode==='edit'&&!(e.target.closest&&e.target.closest('[data-cms-ui],#cms-fab'))&&!(cur&&cur.contains(e.target))&&C.cand(e.target)){e.preventDefault();e.stopPropagation()}}
  function begin(el,k){
    finish();clearHov();cur=el;cur.__k=k;before=el.textContent;cur.__before=el.innerHTML;if(keyIsAdd(k))el.__cmsCss='';if(!orig.has(el)){orig.set(el,el.innerHTML);el.__cmsCss=el.style.cssText}
    el.contentEditable='true'
    el.classList.add('cms-editing');el.setAttribute('spellcheck','false');el.focus();
    var r=document.createRange();r.selectNodeContents(el);r.collapse(false);var s=getSelection();s.removeAllRanges();s.addRange(r);
    el.addEventListener('keydown',keys);el.addEventListener('keyup',stopKey);el.addEventListener('paste',paste);el.addEventListener('input',input);
    drawBar();
  }
  function keys(e){e.stopPropagation();if(e.key==='Escape'){e.preventDefault();cur.innerHTML=cur.__before;input();finish()}else if(e.key==='Enter'&&!e.shiftKey&&!(getSelection().anchorNode&&getSelection().anchorNode.parentElement&&getSelection().anchorNode.parentElement.closest('li'))){e.preventDefault();finish()}else if((e.ctrlKey||e.metaKey)&&/^[biu]$/i.test(e.key)){e.preventDefault();cmd({b:'bold',i:'italic',u:'underline'}[e.key.toLowerCase()])}}
  function stopKey(e){e.stopPropagation();if(e.key===' ')e.preventDefault()}
  function paste(e){e.preventDefault();var t=(e.clipboardData||window.clipboardData).getData('text/plain');document.execCommand('insertText',false,t.replace(/\s*\n\s*/g,' '))}
  function input(){
    if(!cur)return;var k=cur.__k,it=C.item(k),t=norm1(cur.textContent),html=C.clean(cur.innerHTML),rich=/<[a-z]/i.test(html);draft=norm(draft);
    if(keyIsAdd(k)){var a=draft.adds[k.slice(4)];if(a){a.t=t;if(rich)a.h=html;else delete a.h}}
    else{var e=draft.edits[k]?clone(draft.edits[k]):{o:it?it.o:''};
      if(rich){e.h=html;e.t=t}else{delete e.h;if(it&&t===norm1(it.full!=null?it.full:it.x))delete e.t;else e.t=t}
      draft.edits[k]=e;tidy(k)}
    drawBar();
  }
  function finish(){
    if(!cur)return;var el=cur;cur=null;
    el.removeAttribute('contenteditable');el.removeAttribute('spellcheck');el.classList.remove('cms-editing');
    el.removeEventListener('keydown',keys);el.removeEventListener('keyup',stopKey);el.removeEventListener('paste',paste);el.removeEventListener('input',input);
    marks();if(bar&&on&&ready)drawBar();
  }
  function revert(){lastDel=[];orig.forEach(function(h,el){el.innerHTML=h;if(el.__cmsCss!=null)el.style.cssText=el.__cmsCss});orig.clear();draft=clone(pub);C.apply(draft)}
  function marks(){var d=norm(draft),p=norm(pub);[].forEach.call(document.querySelectorAll('.cms-changed'),function(x){x.classList.remove('cms-changed')});
    [].forEach.call(document.querySelectorAll('body *'),function(x){var k=x.closest('[data-cms-ui]')?null:C.keyOf(x);if(!k||k.indexOf('add:')===0)return;if(JSON.stringify(d.edits[k])!==JSON.stringify(p.edits[k]))x.classList.add('cms-changed')})}

  /* ---------- الحفظ ---------- */
  function describe(a,b){a=norm(a);b=norm(b);var out=[];
    Object.keys(Object.assign({},a.edits,b.edits)).forEach(function(k){var x=a.edits[k],y=b.edits[k];if(JSON.stringify(x)===JSON.stringify(y))return;var o=(y||x).o||k;
      if(y&&y.del&&!(x&&x.del))out.push('حذف «'+o+'»');else if(!y||!('t' in y)&&x&&('t' in x))out.push('إلغاء تعديل «'+o+'»');else if(typeof y.t==='string')out.push('«'+o+'» ← «'+y.t.slice(0,120)+'»'+(y.h?' (منسّق)':''));else out.push('تنسيق «'+o+'»')});
    Object.keys(Object.assign({},a.adds,b.adds)).forEach(function(k){var x=a.adds[k],y=b.adds[k];if(JSON.stringify(x)===JSON.stringify(y))return;out.push(y?(x?'تعديل نص مضاف':'إدراج '+(y.tag==='p'?'فقرة':'عنوان'))+' ← «'+String(y.t||'').slice(0,120)+'»':'حذف نص مضاف')});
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
      if(admin){pub=clone(draft);orig.clear();lastDel=[];toast('نُشرت التعديلات، وتظهر لكل الزوار من الآن.')}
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
          var s=pd.exists&&pd.data().data;pub=norm(s?JSON.parse(s):{});draft=clone(pub);document.documentElement.classList.add('cms-inline');C.apply(draft);
          ready=true;drawBar();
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
