/* إضافة وتعديل مواضيع «المخرجات المقترحة» — للمدير العام فقط، مع معاينة قبل النشر */
(function(){
  var SDK='https://www.gstatic.com/firebasejs/10.12.2/';
  var CFG={apiKey:"AIzaSyCApBKr89ycWYYsZ9j1c8UIb9cd-FLfo2s",authDomain:"naim-panel.firebaseapp.com",projectId:"naim-panel",storageBucket:"naim-panel.firebasestorage.app",messagingSenderId:"106036533726",appId:"1:106036533726:web:95d7837380b950ae94e54f"};
  var DOC='bahar-outputs',O=window.__outputs;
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
  '#oaE textarea{min-height:220px;resize:vertical;line-height:1.8}#oaE .hint{font-size:12.5px;color:#777;margin-top:4px}'+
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
  '#oaE .look{background:var(--bg,#fffaf2);border-radius:18px;padding:14px;margin-top:10px;border:1px dashed #c9d3d2}'+
  '#oaE .look article{background:var(--tile,#fff);border-radius:18px;padding:18px}#oaE .look h3{margin:0 0 6px;font-size:21px}#oaE .look .meta{display:flex;gap:8px;font-size:12.5px;color:#777;margin-bottom:8px}#oaE .look .lv{color:#fff;border-radius:999px;padding:1px 10px;font-weight:700}'+
  '#oaE .look .x p{margin:0 0 10px;line-height:1.95;text-align:justify}#oaE .look .src{font-size:13px;color:#777;border-top:1px solid #eee;padding-top:8px}'+
  '#oaE .look .gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px;margin:6px 0 12px}#oaE .look .gal.one{grid-template-columns:1fr}'+
  '#oaE .look .gal button{position:relative;display:block;padding:0;border:0;border-radius:12px;overflow:hidden;aspect-ratio:16/10;background:#0b1620}#oaE .look .gal.one button{aspect-ratio:16/8}#oaE .look .gal figure{position:absolute;inset:0;margin:0}'+
  '#oaE .look .gal figcaption{position:absolute;inset:auto 0 0 0;padding:12px 10px 6px;font-size:12px;color:#fff;background:linear-gradient(transparent,rgba(0,0,0,.6))}';
  document.head.appendChild(css);

  function shell(title,body,foot){
    if(!box){box=document.createElement('div');box.id='oaE';box.setAttribute('data-cms-ui','');document.body.appendChild(box)}
    var top=box.scrollTop;
    box.innerHTML='<div class="pn" role="dialog" aria-modal="true" aria-label="'+E(title)+'"><header><b>'+E(title)+'</b><button type="button" data-x>إغلاق</button></header><div class="bd">'+body+'</div>'+(foot?'<footer>'+foot+'</footer>':'')+'</div>';
    box.querySelector('[data-x]').onclick=close;box.style.display='flex';box.scrollTop=top;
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
      if(!(p&&p.active&&p.role==='admin')){shell('المخرجات','<p class="err">هذا الحساب ليس حساب المدير العام، فلا يقدر يضيف أو يعدّل المواضيع.</p>');return}
      me={uid:u.uid,name:p.name||''};after()});
  }
  function ready(after){
    if(db&&me)return after();
    shell('المخرجات','<p class="nt">جارٍ التحميل…</p>');
    sdk().then(function(){return new Promise(function(ok){var un=firebase.auth().onAuthStateChanged(function(u){un();ok(u)})})}).then(function(u){return u?check(after):login(after)})
      .catch(function(){shell('المخرجات','<p class="err">تعذّر تحميل أدوات الدخول. تأكد من الاتصال بالإنترنت.</p>')});
  }

  /* ---------- المحرر ---------- */
  function urlOf(id){return urls[id]?Promise.resolve(urls[id]):O.imgURL(id).then(function(u){urls[id]=u;return u})}
  function edit(k,id){ready(function(){
    key=k;var list=(O.get().topics[k]||[]),a=id?list.filter(function(x){return x.id===id})[0]:null;
    draft=a?clone(a):{id:'t'+Date.now().toString(36),t:'',x:'',src:'',lv:'',ph:[]};if(!draft.ph)draft.ph=[];orig=clone(draft);draw();
  })}
  function draw(){
    var L=O.label(),LV=O.LV;
    var grid=draft.ph.map(function(p,i){return '<div class="ph"><img data-img="'+E(p.img)+'" alt=""><div class="c"><input type="text" data-cap="'+i+'" placeholder="سطر تحت الصورة (اختياري)" value="'+E(p.cap)+'">'+
      '<label class="ck"><input type="checkbox" data-fit="'+i+'"'+(p.fit==='cover'?' checked':'')+'> تعبئة الإطار (يقصّ الأطراف)</label><div class="b"><button type="button" data-mv="'+i+'" data-d="-1" title="قبلها">→</button><button type="button" data-mv="'+i+'" data-d="1" title="بعدها">←</button><button type="button" data-rm="'+i+'" title="حذف">🗑</button></div></div></div>'}).join('');
    shell((orig.t?'تعديل موضوع':'موضوع جديد')+' · '+O.key().split('|').slice(1).join('|'),
      '<p class="nt" style="margin:0">'+E(L.t)+' · المخرج: «'+E(L.o)+'»</p>'+
      '<label class="l">عنوان الموضوع *</label><input type="text" id="oT" value="'+E(draft.t)+'" placeholder="مثال: نجاة سفينة … في موسم …">'+
      '<label class="l">النص</label><textarea id="oX" placeholder="اكتب المقال أو الرواية هنا. اترك سطراً فارغاً بين الفقرات.">'+E(draft.x)+'</textarea><div class="hint">اترك سطراً فارغاً بين كل فقرة والثانية.</div>'+
      '<label class="l">المصدر / الراوي</label><input type="text" id="oS" value="'+E(draft.src)+'" placeholder="مثال: رواية الحاج … (2026)، أو كتاب …">'+
      '<label class="l">درجة التحقق</label><select id="oL"><option value="">— بدون —</option>'+LV.map(function(v){return '<option'+(v===draft.lv?' selected':'')+'>'+E(v)+'</option>'}).join('')+'</select>'+
      '<label class="l">الصور ('+draft.ph.length+')</label><div class="grid">'+grid+'<label class="add">＋ إضافة صور<input type="file" accept="image/*" multiple id="oAdd"></label></div>'+
      '<p class="nt" style="margin-top:14px">ما يُنشر شي إلا بعد «معاينة قبل النشر» وموافقتك.</p>',
      '<button type="button" class="pri" id="oPv">معاينة قبل النشر</button><button type="button" class="sec" id="oCancel">إلغاء</button><span class="smsg"></span>');
    box.querySelectorAll('img[data-img]').forEach(function(im){urlOf(im.dataset.img).then(function(u){im.src=u})});
    box.querySelector('#oT').oninput=function(e){draft.t=e.target.value};
    box.querySelector('#oX').oninput=function(e){draft.x=e.target.value};
    box.querySelector('#oS').oninput=function(e){draft.src=e.target.value};
    box.querySelector('#oL').onchange=function(e){draft.lv=e.target.value};
    box.querySelectorAll('[data-cap]').forEach(function(i){i.oninput=function(){draft.ph[+i.dataset.cap].cap=i.value}});
    box.querySelectorAll('[data-fit]').forEach(function(i){i.onchange=function(){var p=draft.ph[+i.dataset.fit];if(i.checked)p.fit='cover';else delete p.fit}});
    box.querySelectorAll('[data-mv]').forEach(function(b){b.onclick=function(){var l=draft.ph,i=+b.dataset.mv,j=i+(+b.dataset.d);if(j<0||j>=l.length)return;var t=l[i];l[i]=l[j];l[j]=t;draw()}});
    box.querySelectorAll('[data-rm]').forEach(function(b){b.onclick=function(){dlg('<p>تشيل هذه الصورة من الموضوع؟</p>','نعم، احذفها',function(){draft.ph.splice(+b.dataset.rm,1);draw()})}});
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
      dlg('<p style="margin:0 0 8px;font-weight:700;font-size:16px">معاينة الصور قبل الإضافة ('+ready.length+')</p><p class="nt" style="margin:0 0 10px">تنضاف إلى الموضوع «'+E(draft.t||'جديد')+'». اكتب سطراً تحت الصورة إذا تبي، أو شِل علامة ✓ عن الصورة اللي ما تبيها.</p>'+
        '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px">'+ready.map(function(c,i){return '<label style="display:block;border:1px solid #e3e8e7;border-radius:12px;overflow:hidden;background:#fafafa"><img src="'+c.data+'" alt="" style="width:100%;aspect-ratio:16/10;object-fit:contain;display:block;background:#e9eceb"><span class="ck" style="padding:6px"><input type="checkbox" data-ok="'+i+'" checked> '+E(c.name.slice(0,22))+'</span><input type="text" data-pc="'+i+'" placeholder="سطر تحت الصورة (اختياري)" style="width:calc(100% - 12px);margin:0 6px 6px;font-size:12.5px;padding:5px 7px"></label>'}).join('')+'</div>',
        'نعم، أضف الصور',function(d){
          var pick=ready.map(function(c,i){c.cap=(d.querySelector('[data-pc="'+i+'"]')||{}).value||'';c.ok=(d.querySelector('[data-ok="'+i+'"]')||{}).checked;return c}).filter(function(c){return c.ok});
          if(!pick.length){say('ما اخترت أي صورة.');return}
          busy=true;var n=0;say('جارٍ رفع الصور… 0 من '+pick.length);
          pick.reduce(function(p,c){return p.then(function(){return db.collection('images').add({data:c.data,w:c.w,h:c.h,thumb:c.thumb,name:c.name,page:'bahar',folder:'النعيم والبحر · المخرجات',by:me.uid,byName:me.name,at:Date.now()})
              .then(function(r){urls[r.id]=c.data;if(O.prime)O.prime(r.id,c.data);draft.ph.push({img:r.id,cap:c.cap||''});n++;say('جارٍ رفع الصور… '+n+' من '+pick.length)}).catch(function(e){say('تعذّر رفع '+c.name+': '+(e&&e.message||''),true)})})},Promise.resolve())
            .then(function(){busy=false;draw();say('أُضيفت '+n+' صورة للموضوع. اضغط «معاينة قبل النشر» لتشوفه وتنشره.')});
        },'إلغاء');
    });
  }

  function changes(){
    var L=[];if(!orig.t)L.push('موضوع جديد: «'+draft.t+'»');else{if(orig.t!==draft.t)L.push('تعديل العنوان (كان «'+orig.t+'»)');if(orig.x!==draft.x)L.push('تعديل النص');if((orig.src||'')!==(draft.src||''))L.push('تعديل المصدر');if((orig.lv||'')!==(draft.lv||''))L.push('تعديل درجة التحقق');}
    var oi=orig.ph.map(function(p){return p.img}),di=draft.ph.map(function(p){return p.img});
    var add=di.filter(function(x){return oi.indexOf(x)<0}).length,rm=oi.filter(function(x){return di.indexOf(x)<0}).length;
    if(add)L.push('إضافة '+add+' صورة');if(rm)L.push('حذف '+rm+' صورة');
    if(orig.t){var c=0;draft.ph.forEach(function(p){var o=orig.ph.filter(function(q){return q.img===p.img})[0];if(o&&((o.cap||'')!==(p.cap||'')||(o.fit||'')!==(p.fit||'')))c++});if(c)L.push('تعديل '+c+' صورة (السطر أو طريقة العرض)');
      if(oi.filter(function(x){return di.indexOf(x)>=0}).join()!==di.filter(function(x){return oi.indexOf(x)>=0}).join())L.push('تغيير ترتيب الصور')}
    return L;
  }
  function preview(){
    draft.t=draft.t.trim();if(!draft.t){say('اكتب عنوان الموضوع أول.',true);box.querySelector('#oT').focus();return}
    var L=changes();if(orig.t&&!L.length){say('ما فيه تغييرات للنشر.');return}
    var a=clone(draft);a.at=orig.at||Date.now();
    var d=dlg('<p style="margin:0 0 6px;font-weight:700;font-size:16px">معاينة قبل النشر</p><p class="nt" style="margin:0">هكذا بيظهر الموضوع للزوار داخل نافذة «'+E(O.label().o)+'»:</p>'+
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
        db.collection('log').add({at:t,by:me.uid,byName:me.name,action:'نشر',summary:'النعيم والبحر · المخرجات: '+msg,site:'bahar'}).catch(function(){});
        O.set(data);return data});
    });
  }
  function publish(){
    var a=clone(draft);a.at=orig.at||Date.now();if(orig.t)a.edited=Date.now();a.by=a.by||me.name;
    if(!a.ph.length)delete a.ph;['x','src','lv'].forEach(function(f){if(!a[f])delete a[f]});
    save(function(data){var l=data.topics[key]||(data.topics[key]=[]),i=l.map(function(x){return x.id}).indexOf(a.id);if(i>=0)l[i]=a;else l.push(a)},(orig.t?'تعديل «':'إضافة «')+a.t+'»')
      .then(function(){draft=null;if(box){box.remove();box=null}O.reopen()})
      .catch(function(e){say('تعذّر النشر: '+(e&&e.message||''),true)});
  }
  function del(k,id){ready(function(){
    key=k;var a=(O.get().topics[k]||[]).filter(function(x){return x.id===id})[0];if(!a)return;
    draft=null;shell('حذف موضوع','<p>تحذف الموضوع «'+E(a.t)+'» من نافذة «'+E(O.label().o)+'»؟ يختفي من الصفحة مباشرة.</p><div class="look">'+O.articleHTML(a,null,false)+'</div>','<button type="button" class="pri" id="oDel" style="background:#b42318">نعم، احذف</button><button type="button" class="sec" id="oNo">رجوع</button><span class="smsg"></span>');
    box.querySelectorAll('.look [data-z]').forEach(function(b,i){var p=a.ph&&a.ph[i];if(p&&p.img)urlOf(p.img).then(function(u){b.querySelectorAll('img').forEach(function(im){im.src=u})})});
    box.querySelector('#oNo').onclick=close;
    box.querySelector('#oDel').onclick=function(){save(function(data){data.topics[k]=(data.topics[k]||[]).filter(function(x){return x.id!==id});if(!data.topics[k].length)delete data.topics[k]},'حذف «'+a.t+'»')
      .then(function(){if(box){box.remove();box=null}O.reopen()}).catch(function(e){say('تعذّر الحذف: '+(e&&e.message||''),true)})};
  })}
  window.__outAdmin={edit:edit,del:del};
})();
