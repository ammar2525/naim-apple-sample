/* إضافة وتعديل مواضيع «المخرجات المقترحة» — للمدير العام فقط، مع معاينة قبل النشر */
(function(){
  var SDK='https://www.gstatic.com/firebasejs/10.12.2/';
  var CFG={apiKey:"AIzaSyCApBKr89ycWYYsZ9j1c8UIb9cd-FLfo2s",authDomain:"naim-panel.firebaseapp.com",projectId:"naim-panel",storageBucket:"naim-panel.firebasestorage.app",messagingSenderId:"106036533726",appId:"1:106036533726:web:95d7837380b950ae94e54f"};
  var O=window.__outputs;
  /* إعدادات الصفحة المستضيفة (صفحات لجان المركز مثلاً تستعمل المحرر نفسه من shared/committees.js) */
  var C=Object.assign({doc:'bahar-outputs',site:'bahar',name:'المخرجات',folder:'النعيم والبحر · المخرجات',noun:'موضوع',nouns:'المواضيع',place:'المخرج',ex:'مثال: نجاة سفينة … في موسم …',hint:'اكتب المقال أو الرواية هنا…',kinds:null},O.cfg||{}),DOC=C.doc,N=C.noun;
  var db,me,box,key,draft,orig,urls={},busy=false;
  function ld(src){return new Promise(function(ok,no){if(document.querySelector('script[src="'+src+'"]'))return ok();var x=document.createElement('script');x.src=src;x.onload=ok;x.onerror=no;document.head.appendChild(x)})}
  function sdk(){return (window.firebase&&firebase.firestore&&firebase.auth?Promise.resolve():ld(SDK+'firebase-app-compat.js').then(function(){return ld(SDK+'firebase-auth-compat.js')}).then(function(){return ld(SDK+'firebase-firestore-compat.js')}))
    .then(function(){if(!firebase.apps.length)firebase.initializeApp(CFG);db=firebase.firestore()})}
  function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function clone(o){return JSON.parse(JSON.stringify(o))}

  var css=document.createElement('style');
  css.textContent='#oaE{position:fixed;inset:0;z-index:9500;background:rgba(10,20,20,.6);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:24px 12px;font-family:Qomra,Tahoma,sans-serif;direction:rtl;color:#1d1d1f}'+
  '#oaE *{box-sizing:border-box}#oaE .pn{background:#fff;width:min(880px,100%);border-radius:22px;box-shadow:0 30px 80px -20px rgba(0,0,0,.5);overflow:hidden}'+
  '#oaE header{display:flex;align-items:center;gap:10px;padding:16px 20px;background:#0f4c4a;color:#fff;position:sticky;top:0;z-index:2}#oaE header b{flex:1;font-size:17px}'+
  '#oaE header button{background:rgba(255,255,255,.15);color:#fff;border:0;border-radius:999px;padding:7px 14px;font:inherit;cursor:pointer}'+
  '#oaE .bd{padding:16px 20px 20px}#oaE label.l{display:block;font-size:13px;color:#555;margin:12px 0 4px;font-weight:700}'+
  '#oaE input[type=text],#oaE input[type=email],#oaE input[type=password],#oaE textarea,#oaE select{font:inherit;font-size:15px;border:1px solid #cfd8d7;border-radius:10px;padding:8px 10px;width:100%;background:#fff;color:#1d1d1f}'+
  '#oaE textarea{min-height:220px;resize:vertical;line-height:1.8}'+
  '#oaE .ed{min-height:260px;max-height:60vh;overflow:auto;border:1px solid #cfd8d7;border-radius:0 0 12px 12px;padding:12px 14px;line-height:1.9;font-size:16px;background:#fff;outline:none}#oaE .ed:focus{border-color:#0f4c4a;box-shadow:0 0 0 2px rgba(15,76,74,.15)}#oaE .ed:empty:before{content:attr(data-ph);color:#999}'+
  '#oaE .ed p,#oaE .ed div{margin:0 0 10px}#oaE .ed h2{font-size:22px;margin:12px 0 6px}#oaE .ed h3{font-size:19px;margin:10px 0 6px}#oaE .ed blockquote{margin:8px 0;padding:6px 12px;border-inline-start:4px solid #2b6c8f;background:#f4ede2;border-radius:8px}#oaE .ed hr{border:0;border-top:1px solid #ccc;margin:12px 0}'+
  '#oaE .rb{display:flex;flex-wrap:wrap;gap:0;border:1px solid #cfd8d7;border-bottom:0;border-radius:12px 12px 0 0;background:#f6f8f8;padding:6px;position:sticky;top:58px;z-index:1}'+
  '#oaE .rb .g{display:flex;flex-direction:column;align-items:center;padding:2px 8px;border-inline-start:1px solid #dfe5e4}#oaE .rb .g:first-child{border:0}#oaE .rb .gi{line-height:2.1;text-align:center}#oaE .rb small{font-size:10.5px;color:#777;margin-top:2px}'+
  '#oaE .rb button{min-width:28px;height:26px;margin:1px;border:1px solid #d6dcdb;background:#fff;color:#1d1d1f;border-radius:6px;font:inherit;font-size:13px;cursor:pointer;padding:0 6px;vertical-align:middle}#oaE .rb button:hover{background:#e8f0ef}#oaE .rb button.dg{color:#b42318}'+
  '#oaE .rb .sw{min-width:18px;width:18px;height:18px;padding:0;border-radius:50%;border:1px solid rgba(0,0,0,.25)}#oaE .rb select{width:auto;font-size:12.5px;padding:2px 4px;height:26px;margin:1px;border-radius:6px}#oaE .rb input[type=color]{width:26px;height:22px;padding:0;border:0;vertical-align:middle;background:none}'+
  '#oaE .rb{align-items:center;padding:4px 6px;gap:2px}#oaE .rb>s{width:1px;height:20px;background:#d6dcdb;margin:0 4px}#oaE .rb button,#oaE .rb summary{min-width:32px;height:32px}#oaE .rb .sw{min-width:26px;width:26px;height:26px;margin:3px}#oaE .rb select{height:32px;max-width:130px}'+
  '#oaE .dd{position:relative}#oaE .dd summary{list-style:none;display:grid;place-items:center;border:1px solid #d6dcdb;background:#fff;border-radius:6px;margin:1px;cursor:pointer;font-size:14px}#oaE .dd summary::-webkit-details-marker{display:none}#oaE .dd[open] summary{background:#dcebe9}'+
  '#oaE .dd>div{position:absolute;top:38px;right:0;z-index:5;background:#fff;border:1px solid #cfd8d7;border-radius:12px;box-shadow:0 12px 30px -10px rgba(0,0,0,.4);padding:8px;width:max-content;max-width:min(300px,78vw)}#oaE .ca{border-bottom:3px solid #c0392b;line-height:1}#oaE .ch{background:#fff59d;padding:0 3px;border-radius:3px;line-height:1.3}'+
  /* داخل حقل في الصفحة بدل نافذة فوقها */'#oaE.in{position:static;background:none;padding:12px 12px 0;overflow:visible;z-index:auto}#oaE.in .pn{width:100%;border-radius:14px;box-shadow:none;border:2px solid #0f4c4a;overflow:visible}#oaE.in header{position:static;padding:10px 14px;border-radius:11px 11px 0 0}#oaE.in .bd{padding:12px 14px}#oaE.in .rb,#oaE.in footer{position:static}#oaE.in footer{padding:12px 14px;border-radius:0 0 12px 12px}#oaE.in .ed{min-height:140px}#oaE.in .cf{z-index:9500}'+
  '#oaE .rb .lb{font-weight:900;font-size:13px;padding:0 3px;border-radius:3px}#oaE .hint{font-size:12.5px;color:#777;margin-top:4px}'+
  '#oaE .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px;margin-top:6px}'+
  '#oaE .ph{border:1px solid #e3e8e7;border-radius:12px;overflow:hidden;background:#fafafa}#oaE .ph img{width:100%;aspect-ratio:16/10;object-fit:contain;display:block;background:#e9eceb}'+
  '#oaE .ph .c{padding:6px;display:grid;gap:5px}#oaE .ph .c input[type=text]{font-size:12.5px;padding:5px 7px}#oaE .b{display:flex;gap:4px}#oaE .b button{flex:1;border:1px solid #d6dcdb;background:#fff;color:#1d1d1f;border-radius:8px;padding:4px 0;cursor:pointer;font:inherit;font-size:13px}'+
  '#oaE .ck{display:flex;gap:6px;align-items:center;font-size:12px;color:#555}#oaE .ck input{width:16px;height:16px;margin:0;flex:none}'+
  '#oaE .add{display:grid;place-items:center;border:2px dashed #b9c6c4;border-radius:12px;min-height:110px;cursor:pointer;color:#0f4c4a;font-weight:700;text-align:center;padding:8px;font-size:14px}#oaE .add input{display:none}'+
  '#oaE footer{display:flex;gap:10px;align-items:center;padding:14px 20px;border-top:1px solid #eee;position:sticky;bottom:0;background:#fff;flex-wrap:wrap}'+
  '#oaE footer .pri{background:#0f4c4a;color:#fff;border:0;border-radius:999px;padding:10px 22px;font:inherit;font-weight:700;cursor:pointer}#oaE footer .sec{background:#fff;color:#1d1d1f;border:1px solid #cfd8d7;border-radius:999px;padding:10px 18px;font:inherit;cursor:pointer}'+
  '#oaE .smsg{font-size:13px;color:#0f4c4a;margin-inline-start:auto}#oaE .err{color:#b42318}#oaE .nt{font-size:13px;color:#666;line-height:1.7}'+
  '#oaE .cf{position:fixed;inset:0;background:rgba(0,0,0,.4);display:grid;place-items:center;z-index:3;padding:12px}'+
  '#oaE .cf>div{background:#fff;border-radius:16px;padding:20px;width:min(680px,100%);max-height:88vh;overflow:auto;box-shadow:0 20px 50px rgba(0,0,0,.35)}'+
  '#oaE .cf .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}#oaE .cf button.y{background:#0f4c4a;color:#fff;border:0;border-radius:999px;padding:9px 18px;font:inherit;font-weight:700;cursor:pointer}#oaE .cf button.n{background:#fff;color:#1d1d1f;border:1px solid #ccc;border-radius:999px;padding:9px 18px;font:inherit;cursor:pointer}'+
  '#oaE .look{background:var(--bg,#fffaf2);color:var(--ink,#1d1d1f);border-radius:18px;padding:14px;margin-top:10px;border:1px dashed #c9d3d2}'+
  '#oaE .look article{background:var(--tile,#fff);border-radius:18px;padding:18px}#oaE .look h3{margin:0 0 6px;font-size:21px}#oaE .look .meta{display:flex;gap:8px;font-size:12.5px;color:#777;margin-bottom:8px}#oaE .look .lv{color:#fff;border-radius:999px;padding:1px 10px;font-weight:700}'+
  '#oaE .look .x p{margin:0 0 10px;line-height:1.95;text-align:justify}#oaE .look .src{font-size:13px;color:#777;border-top:1px solid #eee;padding-top:8px}'+
  '#oaE .look .gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px;margin:6px 0 12px}#oaE .look .gal.one{grid-template-columns:1fr}'+
  '#oaE .look .gal button{position:relative;display:block;padding:0;border:0;border-radius:12px;overflow:hidden;aspect-ratio:16/10;background:#0b1620}#oaE .look .gal.one button{aspect-ratio:16/8}#oaE .look .gal figure{position:absolute;inset:0;margin:0}'+
  '#oaE .look .gal figcaption{position:absolute;inset:auto 0 0 0;padding:12px 10px 6px;font-size:12px;color:#fff;background:linear-gradient(transparent,rgba(0,0,0,.6))}';
  document.head.appendChild(css);

  function shell(title,body,foot){
    if(!box){box=document.createElement('div');box.id='oaE';box.setAttribute('data-cms-ui','');var host=O.host&&O.host();if(host)box.className='in';(host||document.body).appendChild(box)}
    var top=box.scrollTop;
    box.innerHTML='<div class="pn" role="dialog"'+(box.className==='in'?'':' aria-modal="true"')+' aria-label="'+E(title)+'"><header><b>'+E(title)+'</b><button type="button" data-x>→ رجوع</button></header><div class="bd">'+body+'</div>'+(foot?'<footer>'+foot+'</footer>':'')+'</div>';
    box.querySelector('[data-x]').onclick=close;box.style.display=box.className==='in'?'block':'flex';box.scrollTop=top;
  }
  function dirty(){return draft&&JSON.stringify(draft)!==JSON.stringify(orig)}
  function close(){if(dirty())return dlg('<p>عندك تعديلات لم تُنشر. تغلق بدون نشر؟</p>','نعم، أغلق',function(){draft=null;close()});if(box){box.remove();box=null}draft=null}
  function say(t,err){var m=box&&box.querySelector('.smsg');if(m){m.textContent=t;m.className='smsg'+(err?' err':'')}}
  function dlg(html,yes,fn,no){var d=document.createElement('div');d.className='cf';d.innerHTML='<div>'+html+'<div class="row"><button type="button" class="y">'+E(yes)+'</button><button type="button" class="n">'+E(no||'رجوع')+'</button></div></div>';
    box.appendChild(d);d.querySelector('.y').onclick=function(){fn(d);d.remove()};d.querySelector('.n').onclick=function(){d.remove()};return d}

  function login(after,err){
    shell('دخول المدير العام','<p class="nt">ادخل ببريدك وكلمة مرورك في لوحة التحكم. تكتبهما أنت هنا مباشرة.</p><label class="l">البريد</label><input type="email" id="oE" autocomplete="username"><label class="l">كلمة المرور</label><input type="password" id="oP" autocomplete="current-password">'+(err?'<p class="err">'+E(err)+'</p>':''),'<button type="button" class="pri" id="oGo">دخول</button>');
    box.querySelector('#oGo').onclick=function(){firebase.auth().signInWithEmailAndPassword(box.querySelector('#oE').value.trim(),box.querySelector('#oP').value).then(function(){check(after)}).catch(function(){login(after,'البريد أو كلمة المرور غير صحيحة.')})};
  }
  function check(after){
    var u=firebase.auth().currentUser;if(!u)return login(after);
    return db.collection('users').doc(u.uid).get().then(function(d){var p=d.exists?d.data():null;
      if(!(p&&p.active&&p.role==='admin')){shell(C.name,'<p class="err">هذا الحساب ليس حساب المدير العام، فلا يقدر يضيف أو يعدّل '+C.nouns+'.</p>');return}
      me={uid:u.uid,name:p.name||''};after()});
  }
  function ready(after){
    if(db&&me)return after();
    shell(C.name,'<p class="nt">جارٍ التحميل…</p>');
    sdk().then(function(){return new Promise(function(ok){var un=firebase.auth().onAuthStateChanged(function(u){un();ok(u)})})}).then(function(u){return u?check(after):login(after)})
      .catch(function(){shell(C.name,'<p class="err">تعذّر تحميل أدوات الدخول. تأكد من الاتصال بالإنترنت.</p>')});
  }


  /* ---------- شريط التنسيق (مثل محرر ✎ في الصفحة) ---------- */
  var TX=['#1d1d1f','#ffffff','#b8862b','#0e7c86','#1f5fad','#3f8f3a','#c0392b','#6d4c9f'],HL=['#fff59d','#c8f7c5','#bfe8ff','#ffd6e0','#ffe0b2'];
  var FF=[['','الخط الأصلي'],['Qomra','قمرة'],['Tahoma','Tahoma'],['Arial','Arial'],['Times New Roman','Times New Roman'],['Traditional Arabic','Traditional Arabic'],['Courier New','Courier New']];
  var SZ=[11,12,13,14,15,16,18,20,22,24,28,32,36,40];
  var LH=[['','تباعد أصلي'],['1.4','1.4'],['1.7','1.7'],['2','2.0'],['2.5','2.5']];
  function rb(a,t,tip,x){return '<button type="button" '+a+' title="'+E(tip)+'" aria-label="'+E(tip)+'"'+(x||'')+'>'+t+'</button>'}
  function grp(n,h){return '<div class="g"><div class="gi">'+h+'</div><small>'+E(n)+'</small></div>'}
  function sw(l,c,tip){return l.map(function(v){return '<button type="button" class="sw" data-c="'+c+'" data-v="'+v+'" title="'+E(tip)+' '+v+'" aria-label="'+E(tip)+' '+v+'" style="background:'+v+'"></button>'}).join('')}
  /* شريط مختصر في سطر واحد: الأكثر استعمالاً ظاهر، والباقي داخل القوائم */
  function dd(t,tip,h){return '<details class="dd"><summary title="'+E(tip)+'" aria-label="'+E(tip)+'">'+t+'</summary><div>'+h+'</div></details>'}
  function ribbon(){
    var op=function(l){return l.map(function(o){var v=Array.isArray(o)?o[0]:o,t=Array.isArray(o)?o[1]:o;return '<option value="'+E(v)+'">'+E(t)+'</option>'}).join('')};
    return '<div class="rb" role="toolbar" aria-label="تنسيق النص">'+
      rb('data-k="bold"','<b>B</b>','عريض (Ctrl+B)')+rb('data-k="italic"','<i>I</i>','مائل (Ctrl+I)')+rb('data-k="underline"','<u>U</u>','تسطير (Ctrl+U)')+'<s></s>'+
      rb('data-k="grow"','أ+','تكبير الخط')+rb('data-k="shrink"','أ−','تصغير الخط')+dd('<b class="ca">A</b>','لون النص',sw(TX,'fc','لون النص')+'<input type="color" data-s="fc" aria-label="لون نص آخر">')+dd('<b class="ch">ab</b>','تظليل',sw(HL,'hl','تظليل')+rb('data-k="nohl"','✕','إزالة التظليل'))+'<s></s>'+
      rb('data-b="h2"','ع1','عنوان كبير (Alt+1)')+rb('data-b="h3"','ع2','عنوان صغير (Alt+2)')+rb('data-b="p"','ن','نص عادي (Alt+0)')+'<s></s>'+
      dd('≡','المحاذاة',rb('data-k="justifyRight"','⫸ يمين','محاذاة لليمين')+rb('data-k="justifyCenter"','≡ وسط','توسيط')+rb('data-k="justifyLeft"','⫷ يسار','محاذاة لليسار')+rb('data-k="justifyFull"','☰ ضبط','ضبط'))+rb('data-k="insertUnorderedList"','•≡','قائمة نقطية')+rb('data-k="insertOrderedList"','1≡','قائمة مرقمة')+'<s></s>'+
      rb('data-k="undo"','↶','تراجع (Ctrl+Z)')+rb('data-k="redo"','↷','إعادة (Ctrl+Y)')+
      dd('⋯','المزيد','<select data-s="ff" aria-label="نوع الخط">'+op(FF)+'</select><select data-s="fs" aria-label="حجم الخط"><option value="">الحجم</option>'+op(SZ)+'</select><select data-s="lh" aria-label="تباعد الأسطر">'+op(LH)+'</select><br>'+
        rb('data-k="strikeThrough"','<s>ab</s>','يتوسطه خط')+rb('data-k="superscript"','x²','مرتفع')+rb('data-k="subscript"','x₂','منخفض')+rb('data-k="outdent"','⇤','إنقاص المسافة البادئة')+rb('data-k="indent"','⇥','زيادة المسافة البادئة')+rb('data-b="blockquote"','❝','اقتباس')+rb('data-k="removeFormat"','⌫','مسح التنسيق')+'<br>'+
        rb('data-i="p"','＋ فقرة','إدراج فقرة بعد الحالية')+rb('data-i="h3"','＋ عنوان','إدراج عنوان بعد الفقرة الحالية')+rb('data-i="hr"','― فاصل','إدراج خط فاصل')+'<br>'+rb('data-k="delete"','✂ المحدد','حذف النص المحدد')+rb('data-k="delblock"','🗑 الفقرة','حذف الفقرة اللي فيها المؤشر',' class="dg"'))+
    '</div>';
  }
  var saved=null;
  function ed(){return box&&box.querySelector('#oX')}
  function keep(){var e=ed(),s=getSelection();if(e&&s.rangeCount&&e.contains(s.anchorNode))saved=s.getRangeAt(0).cloneRange()}
  function restore(){var e=ed();if(!e)return;e.focus();if(saved){var s=getSelection();s.removeAllRanges();s.addRange(saved)}}
  function block(){var e=ed(),s=getSelection();if(!e||!s.rangeCount)return null;var n=s.anchorNode;while(n&&n.parentNode!==e)n=n.parentNode;return n&&n!==e?n:null}
  function ensureBlocks(){var e=ed();if(!e)return;[].slice.call(e.childNodes).forEach(function(n){if(n.nodeType===3&&n.textContent.trim()){var p=document.createElement('p');e.insertBefore(p,n);p.appendChild(n)}})}
  function sync(){var e=ed();if(!e)return;draft.h=e.innerHTML;delete draft.x}
  function caretIn(n){var r=document.createRange();r.selectNodeContents(n);r.collapse(false);var s=getSelection();s.removeAllRanges();s.addRange(r);saved=r.cloneRange()}
  function selSize(d){var s=getSelection();if(!s.rangeCount)return 16;var n=s.anchorNode;if(n&&n.nodeType===3)n=n.parentNode;var v=parseFloat(getComputedStyle(n).fontSize)||16;return Math.max(10,Math.min(60,Math.round(v+d)))}
  function fontPx(px){document.execCommand('styleWithCSS',false,false);document.execCommand('fontSize',false,'7');var e=ed();[].forEach.call(e.querySelectorAll('font[size="7"]'),function(f){var sp=document.createElement('span');sp.style.fontSize=px+'px';while(f.firstChild)sp.appendChild(f.firstChild);f.replaceWith(sp)})}
  function act(k,v){
    restore();var e=ed();
    if(k==='grow'||k==='shrink'){fontPx(selSize(k==='grow'?2:-2))}
    else if(k==='nohl'){document.execCommand('styleWithCSS',false,true);if(!document.execCommand('hiliteColor',false,'transparent'))document.execCommand('backColor',false,'transparent')}
    else if(k==='delblock'){var b=block();if(b){var nx=b.nextSibling||b.previousSibling;b.remove();if(nx&&nx.nodeType===1)caretIn(nx)}else say('ضع المؤشر داخل الفقرة اللي تبي تحذفها.')}
    else{document.execCommand('styleWithCSS',false,true);document.execCommand(k,false,v||null)}
    keep();sync();
  }
  function bindRibbon(){
    var e=ed();if(!e)return;
    e.addEventListener('input',function(){ensureBlocks();sync()});e.addEventListener('keyup',keep);e.addEventListener('mouseup',keep);e.addEventListener('blur',keep);
    if(!window.__oaSel){window.__oaSel=1;document.addEventListener('selectionchange',function(){keep()})}
    e.addEventListener('paste',function(ev){var t=(ev.clipboardData||window.clipboardData).getData('text/plain');if(!t)return;ev.preventDefault();
      var h=String(t).split(/\n\s*\n/).map(function(p){return '<p>'+E(p.trim()).replace(/\n/g,'<br>')+'</p>'}).join('');document.execCommand('insertHTML',false,h);sync()});
    var r=box.querySelector('.rb'),ds=[].slice.call(r.querySelectorAll('.dd')),shut=function(x){ds.forEach(function(d){if(d!==x)d.open=false})};
    ds.forEach(function(d){d.querySelector('summary').onmousedown=function(ev){ev.preventDefault()};
      d.ontoggle=function(){if(!d.open)return;shut(d);var m=d.lastElementChild;m.style.right='0px';var q=m.getBoundingClientRect(),b=r.getBoundingClientRect();if(q.left<b.left+4)m.style.right=(q.left-b.left-4)+'px'}});
    r.addEventListener('click',function(ev){if(ev.target.closest('.dd button'))shut()});e.addEventListener('mousedown',function(){shut()});
    e.addEventListener('keydown',function(ev){var t={Digit1:'h2',Digit2:'h3',Digit0:'p'}[ev.code];if(ev.altKey&&!ev.ctrlKey&&t){ev.preventDefault();document.execCommand('formatBlock',false,t);keep();sync()}});
    r.querySelectorAll('button').forEach(function(b){b.onmousedown=function(ev){ev.preventDefault()}});
    r.querySelectorAll('[data-k]').forEach(function(b){b.onclick=function(){act(b.dataset.k)}});
    r.querySelectorAll('.sw').forEach(function(b){b.onclick=function(){restore();document.execCommand('styleWithCSS',false,true);if(b.dataset.c==='fc')document.execCommand('foreColor',false,b.dataset.v);else if(!document.execCommand('hiliteColor',false,b.dataset.v))document.execCommand('backColor',false,b.dataset.v);keep();sync()}});
    r.querySelectorAll('[data-b]').forEach(function(b){b.onclick=function(){restore();document.execCommand('formatBlock',false,b.dataset.b);keep();sync()}});
    r.querySelectorAll('[data-i]').forEach(function(b){b.onclick=function(){restore();var t=b.dataset.i,cur=block(),n=document.createElement(t);
      if(t!=='hr')n.innerHTML=t==='p'?'اكتب النص هنا':'عنوان جديد';
      if(cur)cur.after(n);else e.appendChild(n);
      if(t==='hr'){var p=document.createElement('p');p.innerHTML='<br>';n.after(p);caretIn(p)}else{var rg=document.createRange();rg.selectNodeContents(n);var s=getSelection();s.removeAllRanges();s.addRange(rg);saved=rg.cloneRange()}
      n.scrollIntoView({block:'nearest'});sync()}});
    r.querySelectorAll('[data-s]').forEach(function(x){x.onchange=function(){var w=x.dataset.s,v=x.value;restore();
      if(w==='ff'){document.execCommand('styleWithCSS',false,true);document.execCommand('fontName',false,v||'Qomra')}
      else if(w==='fs'){if(v)fontPx(+v)}
      else if(w==='fc'){document.execCommand('styleWithCSS',false,true);document.execCommand('foreColor',false,v)}
      else if(w==='lh'){var b=block();if(b)b.style.lineHeight=v||''}
      if(x.tagName==='SELECT')x.selectedIndex=0;keep();sync()}});
  }

  /* ---------- المحرر ---------- */
  function urlOf(id){return urls[id]?Promise.resolve(urls[id]):O.imgURL(id).then(function(u){urls[id]=u;return u})}
  function edit(k,id,kind){ready(function(){
    key=k;var list=(O.get().topics[k]||[]),a=id?list.filter(function(x){return x.id===id})[0]:null;
    draft=a?clone(a):{id:'t'+Date.now().toString(36),t:'',x:'',src:'',lv:'',ph:[]};if(!draft.ph)draft.ph=[];if(C.kinds&&!draft.kind)draft.kind=kind||C.kinds[0];if(C.cats)N=C.cats[draft.kind]?draft.kind:C.noun;orig=clone(draft);draw();
  })}
  function catOp(){var l=(C.cats[draft.kind]||[]).slice();if(draft.cat&&l.indexOf(draft.cat)<0)l.push(draft.cat);return '<option value="">— اختر التصنيف —</option>'+l.map(function(v){return '<option'+(v===draft.cat?' selected':'')+'>'+E(v)+'</option>'}).join('')}
  function draw(){
    var L=O.label(),LV=O.LV;
    var grid=draft.ph.map(function(p,i){return '<div class="ph"><img data-img="'+E(p.img)+'" alt=""><div class="c"><input type="text" data-cap="'+i+'" placeholder="سطر تحت الصورة (اختياري)" value="'+E(p.cap)+'">'+
      '<label class="ck"><input type="checkbox" data-fit="'+i+'"'+(p.fit==='cover'?' checked':'')+'> تعبئة الإطار (يقصّ الأطراف)</label><div class="b"><button type="button" data-mv="'+i+'" data-d="-1" title="قبلها">→</button><button type="button" data-mv="'+i+'" data-d="1" title="بعدها">←</button><button type="button" data-rm="'+i+'" title="حذف">🗑</button></div></div></div>'}).join('');
    shell((orig.t?'تعديل '+N:N+(/ة$/.test(N)?' جديدة':' جديد'))+' · '+O.label().o,
      '<p class="nt" style="margin:0">'+E(L.t)+' · '+C.place+': «'+E(L.o)+'»</p>'+
      '<label class="l">عنوان ال'+N+' *</label><input type="text" id="oT" value="'+E(draft.t)+'" placeholder="'+E(C.ex)+'">'+
      '<label class="l">النص</label>'+ribbon()+'<div id="oX" class="ed" contenteditable="true" role="textbox" aria-multiline="true" aria-label="النص" data-ph="'+E(C.hint)+'">'+(draft.h?O.clean(draft.h):O.paras(draft.x))+'</div><div class="hint">حدّد النص ثم اختر التنسيق. اختصارات: Ctrl+B عريض · Ctrl+I مائل · Ctrl+U تسطير · Alt+1 عنوان · Alt+0 عادي · Ctrl+Z تراجع</div>'+
      (C.kinds?'<label class="l">النوع</label><select id="oK">'+C.kinds.map(function(v){return '<option'+(v===draft.kind?' selected':'')+'>'+E(v)+'</option>'}).join('')+'</select>'+(C.cats?'<label class="l">التصنيف</label><select id="oC">'+catOp()+'</select>':'')+'<label class="ck" style="margin-top:10px;font-size:14px"><input type="checkbox" id="oPin"'+(draft.pin?' checked':'')+'> تثبيت في أعلى الصفحة</label>':
      '<label class="l">المصدر / الراوي</label><input type="text" id="oS" value="'+E(draft.src)+'" placeholder="مثال: رواية الحاج … (2026)، أو كتاب …">'+
      '<label class="l">درجة التحقق</label><select id="oL"><option value="">— بدون —</option>'+LV.map(function(v){return '<option'+(v===draft.lv?' selected':'')+'>'+E(v)+'</option>'}).join('')+'</select>')+
      '<label class="l">الصور ('+draft.ph.length+')</label><div class="grid">'+grid+'<label class="add">＋ إضافة صور<input type="file" accept="image/*" multiple id="oAdd"></label></div>'+
      '<p class="nt" style="margin-top:14px">ما يُنشر شي إلا بعد «معاينة قبل النشر» وموافقتك.</p>',
      '<button type="button" class="pri" id="oPv">معاينة قبل النشر</button><button type="button" class="sec" id="oCancel">إلغاء</button><span class="smsg"></span>');
    box.querySelectorAll('img[data-img]').forEach(function(im){urlOf(im.dataset.img).then(function(u){im.src=u})});
    box.querySelector('#oT').oninput=function(e){draft.t=e.target.value};
    bindRibbon();
    if(C.kinds){box.querySelector('#oK').onchange=function(e){draft.kind=e.target.value;if(C.cats){N=C.cats[draft.kind]?draft.kind:C.noun;delete draft.cat;draw()}};if(C.cats)box.querySelector('#oC').onchange=function(e){if(e.target.value)draft.cat=e.target.value;else delete draft.cat};box.querySelector('#oPin').onchange=function(e){if(e.target.checked)draft.pin=1;else delete draft.pin}}else{
    box.querySelector('#oS').oninput=function(e){draft.src=e.target.value};
    box.querySelector('#oL').onchange=function(e){draft.lv=e.target.value}}
    box.querySelectorAll('[data-cap]').forEach(function(i){i.oninput=function(){draft.ph[+i.dataset.cap].cap=i.value}});
    box.querySelectorAll('[data-fit]').forEach(function(i){i.onchange=function(){var p=draft.ph[+i.dataset.fit];if(i.checked)p.fit='cover';else delete p.fit}});
    box.querySelectorAll('[data-mv]').forEach(function(b){b.onclick=function(){var l=draft.ph,i=+b.dataset.mv,j=i+(+b.dataset.d);if(j<0||j>=l.length)return;var t=l[i];l[i]=l[j];l[j]=t;draw()}});
    box.querySelectorAll('[data-rm]').forEach(function(b){b.onclick=function(){dlg('<p>تشيل هذه الصورة؟</p>','نعم، احذفها',function(){draft.ph.splice(+b.dataset.rm,1);draw()})}});
    box.querySelector('#oAdd').onchange=function(e){upload([].slice.call(e.target.files||[]))};
    box.querySelector('#oCancel').onclick=close;
    box.querySelector('#oPv').onclick=preview;
  }

  function compress(file){
    return createImageBitmap(file).then(function(bmp){var max=2000,q=0.9;
      for(var i=0;i<7;i++){var sc=Math.min(1,max/Math.max(bmp.width,bmp.height)),c=document.createElement('canvas');c.width=Math.round(bmp.width*sc);c.height=Math.round(bmp.height*sc);
        var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(bmp,0,0,c.width,c.height);
        var out=c.toDataURL('image/webp',q);if(out.indexOf('data:image/webp')!==0)out=c.toDataURL('image/jpeg',q);
        if(out.length<800000){var t=document.createElement('canvas'),ts=Math.min(1,240/Math.max(c.width,c.height));t.width=Math.round(c.width*ts);t.height=Math.round(c.height*ts);t.getContext('2d').drawImage(c,0,0,t.width,t.height);
          return {data:out,w:c.width,h:c.height,thumb:t.toDataURL('image/jpeg',.7)}}
        max=Math.round(max*.8);q=Math.max(.5,q-.07)}
      throw new Error('الصورة كبيرة جداً حتى بعد الضغط.')});
  }
  function upload(files){
    files=files.filter(function(f){return /^image\//.test(f.type)});if(!files.length||busy)return;busy=true;say('جارٍ تجهيز الصور للمعاينة…');
    var ready=[];
    files.reduce(function(p,f){return p.then(function(){return compress(f).then(function(c){c.name=f.name;ready.push(c)}).catch(function(e){say('تعذّر تجهيز '+f.name+': '+(e&&e.message||''),true)})})},Promise.resolve()).then(function(){
      busy=false;if(!ready.length)return;say('');
      dlg('<p style="margin:0 0 8px;font-weight:700;font-size:16px">معاينة الصور قبل الإضافة ('+ready.length+')</p><p class="nt" style="margin:0 0 10px">تنضاف إلى ال'+N+' «'+E(draft.t||'جديد')+'». اكتب سطراً تحت الصورة إذا تبي، أو شِل علامة ✓ عن الصورة اللي ما تبيها.</p>'+
        '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px">'+ready.map(function(c,i){return '<label style="display:block;border:1px solid #e3e8e7;border-radius:12px;overflow:hidden;background:#fafafa"><img src="'+c.data+'" alt="" style="width:100%;aspect-ratio:16/10;object-fit:contain;display:block;background:#e9eceb"><span class="ck" style="padding:6px"><input type="checkbox" data-ok="'+i+'" checked> '+E(c.name.slice(0,22))+'</span><input type="text" data-pc="'+i+'" placeholder="سطر تحت الصورة (اختياري)" style="width:calc(100% - 12px);margin:0 6px 6px;font-size:12.5px;padding:5px 7px"></label>'}).join('')+'</div>',
        'نعم، أضف الصور',function(d){
          var pick=ready.map(function(c,i){c.cap=(d.querySelector('[data-pc="'+i+'"]')||{}).value||'';c.ok=(d.querySelector('[data-ok="'+i+'"]')||{}).checked;return c}).filter(function(c){return c.ok});
          if(!pick.length){say('ما اخترت أي صورة.');return}
          busy=true;var n=0;say('جارٍ رفع الصور… 0 من '+pick.length);
          pick.reduce(function(p,c){return p.then(function(){return db.collection('images').add({data:c.data,w:c.w,h:c.h,thumb:c.thumb,name:c.name,page:C.site,folder:C.folder,by:me.uid,byName:me.name,at:Date.now()})
              .then(function(r){urls[r.id]=c.data;if(O.prime)O.prime(r.id,c.data);draft.ph.push({img:r.id,cap:c.cap||''});n++;say('جارٍ رفع الصور… '+n+' من '+pick.length)}).catch(function(e){say('تعذّر رفع '+c.name+': '+(e&&e.message||''),true)})})},Promise.resolve())
            .then(function(){busy=false;draw();say('أُضيفت '+n+' صورة. اضغط «معاينة قبل النشر» لتشوفه وتنشره.')});
        },'إلغاء');
    });
  }

  function changes(){
    var L=[];if(!orig.t)L.push(N+(/ة$/.test(N)?' جديدة':' جديد')+': «'+draft.t+'»');else{if(orig.t!==draft.t)L.push('تعديل العنوان (كان «'+orig.t+'»)');if((orig.h||O.paras(orig.x||''))!==(draft.h||O.paras(draft.x||'')))L.push('تعديل النص');if((orig.src||'')!==(draft.src||''))L.push('تعديل المصدر');if((orig.lv||'')!==(draft.lv||''))L.push('تعديل درجة التحقق');if((orig.kind||'')!==(draft.kind||''))L.push('تعديل النوع');if((orig.cat||'')!==(draft.cat||''))L.push('تعديل التصنيف');if(!!orig.pin!==!!draft.pin)L.push(draft.pin?'تثبيت في أعلى الصفحة':'إلغاء التثبيت');}
    var oi=orig.ph.map(function(p){return p.img}),di=draft.ph.map(function(p){return p.img});
    var add=di.filter(function(x){return oi.indexOf(x)<0}).length,rm=oi.filter(function(x){return di.indexOf(x)<0}).length;
    if(add)L.push('إضافة '+add+' صورة');if(rm)L.push('حذف '+rm+' صورة');
    if(orig.t){var c=0;draft.ph.forEach(function(p){var o=orig.ph.filter(function(q){return q.img===p.img})[0];if(o&&((o.cap||'')!==(p.cap||'')||(o.fit||'')!==(p.fit||'')))c++});if(c)L.push('تعديل '+c+' صورة (السطر أو طريقة العرض)');
      if(oi.filter(function(x){return di.indexOf(x)>=0}).join()!==di.filter(function(x){return oi.indexOf(x)>=0}).join())L.push('تغيير ترتيب الصور')}
    return L;
  }
  function preview(){
    draft.t=draft.t.trim();if(!draft.t){say('اكتب العنوان أول.',true);box.querySelector('#oT').focus();return}
    if(C.cats&&!draft.cat){say('اختر التصنيف.',true);box.querySelector('#oC').focus();return}
    var L=changes();if(orig.t&&!L.length){say('ما فيه تغييرات للنشر.');return}
    var a=clone(draft);a.at=orig.at||Date.now();
    var d=dlg('<p style="margin:0 0 6px;font-weight:700;font-size:16px">معاينة قبل النشر</p><p class="nt" style="margin:0">هكذا بيظهر ال'+N+' للزوار داخل نافذة «'+E(O.label().o)+'»:</p>'+
      '<div class="look">'+O.articleHTML(a,urls,false)+'</div><p style="margin:12px 0 4px;font-weight:700">التغييرات:</p><ul style="margin:0;padding-inline-start:20px;line-height:1.9">'+L.map(function(x){return '<li>'+E(x)+'</li>'}).join('')+'</ul>',
      'نعم، انشر',function(){publish()},'رجوع للتعديل');
    if(O.bindZoom)O.bindZoom(d);
  }
  function save(mut,msg){
    var t=Date.now();say('جارٍ النشر…');
    return db.collection('pages').doc(DOC).get().then(function(x){
      var s=x.exists&&x.data().data,data=s?JSON.parse(s):{topics:{}};if(!data.topics)data.topics={};
      mut(data);
      return db.collection('pages').doc(DOC).set({data:JSON.stringify(data),updatedAt:t,updatedBy:me.name},{merge:true}).then(function(){
        db.collection('log').add({at:t,by:me.uid,byName:me.name,action:'نشر',summary:C.folder+': '+msg,site:C.site}).catch(function(){});
        O.set(data);return data});
    });
  }
  function publish(){
    var a=clone(draft);a.at=orig.at||Date.now();if(orig.t)a.edited=Date.now();a.by=a.by||me.name;
    if(!a.ph.length)delete a.ph;if(a.h){a.h=O.clean(a.h);if(!a.h.replace(/<[^>]*>|&nbsp;|\s/g,''))delete a.h;delete a.x}['x','src','lv'].forEach(function(f){if(!a[f])delete a[f]});
    save(function(data){var l=data.topics[key]||(data.topics[key]=[]),i=l.map(function(x){return x.id}).indexOf(a.id);if(i>=0)l[i]=a;else l.push(a)},(orig.t?'تعديل «':'إضافة «')+a.t+'»')
      .then(function(){draft=null;if(box){box.remove();box=null}O.reopen(a.id)})
      .catch(function(e){say('تعذّر النشر: '+(e&&e.message||''),true)});
  }
  function del(k,id){ready(function(){
    key=k;var a=(O.get().topics[k]||[]).filter(function(x){return x.id===id})[0];if(!a)return;
    if(C.cats)N=C.cats[a.kind]?a.kind:C.noun;draft=null;shell('حذف '+N,'<p>تحذف ال'+N+' «'+E(a.t)+'» من نافذة «'+E(O.label().o)+'»؟ يختفي من الصفحة مباشرة.</p><div class="look">'+O.articleHTML(a,null,false)+'</div>','<button type="button" class="pri" id="oDel" style="background:#b42318">نعم، احذف</button><button type="button" class="sec" id="oNo">رجوع</button><span class="smsg"></span>');
    box.querySelectorAll('.look [data-z]').forEach(function(b,i){var p=a.ph&&a.ph[i];if(p&&p.img)urlOf(p.img).then(function(u){b.querySelectorAll('img').forEach(function(im){im.src=u})})});
    box.querySelector('#oNo').onclick=close;
    box.querySelector('#oDel').onclick=function(){save(function(data){data.topics[k]=(data.topics[k]||[]).filter(function(x){return x.id!==id});if(!data.topics[k].length)delete data.topics[k]},'حذف «'+a.t+'»')
      .then(function(){if(box){box.remove();box=null}O.reopen()}).catch(function(e){say('تعذّر الحذف: '+(e&&e.message||''),true)})};
  })}
  window.__outAdmin={edit:edit,del:del,ready:ready,shell:shell,save:save,dlg:dlg,say:say,close:close,el:function(){return box},compress:compress,
    addImage:function(c){return db.collection('images').add({data:c.data,w:c.w,h:c.h,thumb:c.thumb,name:c.name,page:C.site,folder:C.folder,by:me.uid,byName:me.name,at:Date.now()}).then(function(r){if(O.prime)O.prime(r.id,c.data);return r.id})}};
})();
