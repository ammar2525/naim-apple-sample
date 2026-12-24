/* متحكم صور ومحتوى «سبع مراحل من الجذع إلى البحر» — للمدير العام فقط
   يحفظ في قاعدة بيانات اللوحة: pages/qalafa-stages (النصوص وترتيب الصور) و images/<رقم> (الصور نفسها) */
(function(){
  var SDK='https://www.gstatic.com/firebasejs/10.12.2/';
  var CFG={apiKey:"AIzaSyCApBKr89ycWYYsZ9j1c8UIb9cd-FLfo2s",authDomain:"naim-panel.firebaseapp.com",projectId:"naim-panel",storageBucket:"naim-panel.firebasestorage.app",messagingSenderId:"106036533726",appId:"1:106036533726:web:95d7837380b950ae94e54f"};
  var DOC='qalafa-stages';
  var Q=window.__qalafaStages;
  var box,db,me,draft,orig,openStage=0,busy=false;

  function ld(src){return new Promise(function(ok,no){if(document.querySelector('script[src="'+src+'"]'))return ok();var x=document.createElement('script');x.src=src;x.onload=ok;x.onerror=no;document.head.appendChild(x)})}
  function sdk(){return (window.firebase&&firebase.firestore&&firebase.auth?Promise.resolve():ld(SDK+'firebase-app-compat.js').then(function(){return ld(SDK+'firebase-auth-compat.js')}).then(function(){return ld(SDK+'firebase-firestore-compat.js')}))
    .then(function(){if(!firebase.apps.length)firebase.initializeApp(CFG);db=firebase.firestore()})}
  function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function clone(o){return JSON.parse(JSON.stringify(o))}

  var css=document.createElement('style');
  css.textContent='#stgA{position:fixed;inset:0;z-index:10000;background:rgba(10,20,20,.55);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:24px 12px;font-family:Qomra,Tahoma,sans-serif;direction:rtl}'+
  '#stgA .pn{background:#fff;color:#1d1d1f;width:min(860px,100%);border-radius:22px;box-shadow:0 30px 80px -20px rgba(0,0,0,.5);overflow:hidden}'+
  '#stgA header{display:flex;align-items:center;gap:10px;padding:16px 20px;background:#0f4c4a;color:#fff;position:sticky;top:0;z-index:2}'+
  '#stgA header b{flex:1;font-size:17px}#stgA header button{background:rgba(255,255,255,.15);color:#fff;border:0;border-radius:999px;padding:7px 14px;font:inherit;cursor:pointer}'+
  '#stgA .bd{padding:16px 20px 20px}#stgA .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px;font-size:14px}'+
  '#stgA input[type=text],#stgA input[type=email],#stgA input[type=password],#stgA input[type=number],#stgA textarea{font:inherit;font-size:15px;border:1px solid #cfd8d7;border-radius:10px;padding:8px 10px;width:100%;box-sizing:border-box;background:#fff;color:#1d1d1f}'+
  '#stgA textarea{min-height:70px;resize:vertical}#stgA input[type=number]{width:80px}'+
  '#stgA .tabs{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 14px}#stgA .tabs button{width:40px;height:40px;border-radius:50%;border:1px solid #cfd8d7;background:#fff;font:inherit;font-weight:700;cursor:pointer;position:relative;color:#1d1d1f}'+
  '#stgA .tabs button.on{background:#8a5a16;color:#fff;border-color:#8a5a16}#stgA .tabs button sup{position:absolute;top:-6px;left:-4px;background:#0f4c4a;color:#fff;border-radius:999px;font-size:10px;padding:1px 5px}'+
  '#stgA label.l{display:block;font-size:13px;color:#555;margin:10px 0 4px;font-weight:700}'+
  '#stgA .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px;margin-top:8px}'+
  '#stgA .ph{border:1px solid #e3e8e7;border-radius:14px;overflow:hidden;background:#fafafa}#stgA .ph img{width:100%;aspect-ratio:600/320;object-fit:contain;display:block;background:#e9eceb}'+
  '#stgA .ph .c{padding:8px;display:grid;gap:6px}#stgA .ph .c input{font-size:13px;padding:6px 8px}#stgA .ph .b{display:flex;gap:4px}#stgA .ph .b button{flex:1;color:#1d1d1f;border:1px solid #d6dcdb;background:#fff;border-radius:8px;padding:5px 0;cursor:pointer;font:inherit;font-size:13px}'+
  '#stgA .add{display:grid;place-items:center;border:2px dashed #b9c6c4;border-radius:14px;min-height:150px;cursor:pointer;color:#0f4c4a;font-weight:700;text-align:center;padding:10px}#stgA .add input{display:none}'+
  '#stgA footer{display:flex;gap:10px;justify-content:flex-start;align-items:center;padding:14px 20px;border-top:1px solid #eee;position:sticky;bottom:0;background:#fff}'+
  '#stgA footer .pri{background:#0f4c4a;color:#fff;border:0;border-radius:999px;padding:10px 22px;font:inherit;font-weight:700;cursor:pointer}#stgA footer .sec{background:#fff;color:#1d1d1f;border:1px solid #cfd8d7;border-radius:999px;padding:10px 18px;font:inherit;cursor:pointer}'+
  '#stgA .smsg{font-size:13px;color:#0f4c4a;margin-inline-start:auto}#stgA .err{color:#b42318}#stgA .nt{font-size:13px;color:#666;line-height:1.7}'+
  '#stgA .cf{position:fixed;inset:0;background:rgba(0,0,0,.35);display:grid;place-items:center;z-index:3}#stgA .cf>div{background:#fff;border-radius:16px;padding:20px;max-width:380px;box-shadow:0 20px 50px rgba(0,0,0,.35)}#stgA .cf p{margin:0 0 14px;line-height:1.8}';
  document.head.appendChild(css);

  function shell(title,body,foot){
    if(!box){box=document.createElement('div');box.id='stgA';box.setAttribute('data-cms-ui','');document.body.appendChild(box);
      box.addEventListener('click',function(e){if(e.target===box)close()})}
    box.innerHTML='<div class="pn" role="dialog" aria-modal="true" aria-label="'+E(title)+'"><header><b>'+E(title)+'</b><button type="button" data-x>إغلاق</button></header><div class="bd">'+body+'</div>'+(foot?'<footer>'+foot+'</footer>':'')+'</div>';
    box.querySelector('[data-x]').onclick=close;box.style.display='flex';document.documentElement.style.overflow='hidden';
  }
  function close(){
    if(draft&&JSON.stringify(draft)!==JSON.stringify(orig)){return ask('عندك تعديلات لم تُحفظ. تغلق بدون حفظ؟','نعم، أغلق',function(){Q.set(toPage(orig));draft=null;close()})}
    if(box)box.style.display='none';document.documentElement.style.overflow='';
  }
  function say(t,err){var m=box&&box.querySelector('.smsg');if(m){m.textContent=t;m.className='smsg'+(err?' err':'')}}
  function ask(text,yes,fn){var d=document.createElement('div');d.className='cf';d.innerHTML='<div><p>'+E(text)+'</p><div class="row"><button type="button" class="pri" style="background:#0f4c4a;color:#fff;border:0;border-radius:999px;padding:9px 18px;font:inherit;cursor:pointer">'+E(yes)+'</button><button type="button" style="background:#fff;border:1px solid #ccc;border-radius:999px;padding:9px 18px;font:inherit;cursor:pointer">رجوع</button></div></div>';
    box.appendChild(d);var b=d.querySelectorAll('button');b[0].onclick=function(){d.remove();fn()};b[1].onclick=function(){d.remove()}}

  function login(err){
    shell('دخول المدير العام','<p class="nt">ادخل ببريدك وكلمة مرورك في لوحة التحكم. تكتبهما أنت هنا مباشرة.</p>'+
      '<label class="l">البريد</label><input type="email" id="sE" autocomplete="username">'+
      '<label class="l">كلمة المرور</label><input type="password" id="sP" autocomplete="current-password">'+
      (err?'<p class="err" style="margin-top:10px">'+E(err)+'</p>':''),
      '<button type="button" class="pri" id="sGo">دخول</button>');
    box.querySelector('#sGo').onclick=function(){
      firebase.auth().signInWithEmailAndPassword(box.querySelector('#sE').value.trim(),box.querySelector('#sP').value)
        .then(start).catch(function(){login('البريد أو كلمة المرور غير صحيحة.')})};
  }

  function start(){
    var u=firebase.auth().currentUser;if(!u)return login();
    return db.collection('users').doc(u.uid).get().then(function(d){
      var p=d.exists?d.data():null;
      if(!(p&&p.active&&p.role==='admin')){shell('إدارة المراحل','<p class="err">هذا الحساب ليس حساب المدير العام، فلا يقدر يعدّل صور المراحل.</p>');return}
      me={uid:u.uid,name:p.name||''};
      return db.collection('pages').doc(DOC).get().then(function(x){
        var s=x.exists&&x.data().data;var cfg=s?JSON.parse(s):null;
        var cur=Q.get();
        draft={sec:(cfg&&cfg.sec)||cur.sec||5,steps:cur.steps.map(function(st,i){return {t:st[0],x:st[1]}}),ph:{}};
        for(var k=1;k<=7;k++){draft.ph[k]=((cfg&&cfg.ph&&cfg.ph[k])||[]).map(function(p){var o={img:p.img,cap:p.cap||''};if(p.fit==='cover')o.fit='cover';return o}).filter(function(p){return p.img})}
        orig=clone(draft);return draw();
      });
    }).catch(function(e){shell('إدارة المراحل','<p class="err">تعذّر الاتصال بقاعدة البيانات: '+E(e&&e.message)+'</p>')});
  }

  var urls={};
  function urlOf(id){return urls[id]?Promise.resolve(urls[id]):Q.imgURL(id).then(function(u){urls[id]=u;return u})}
  function toPage(d){var ph={};Object.keys(d.ph).forEach(function(k){ph[k]=d.ph[k].map(function(p){return {img:p.img,cap:p.cap,fit:p.fit,src:urls[p.img]}})});return {sec:d.sec,steps:d.steps,ph:ph}}
  function live(){Q.set(toPage(draft))}

  function draw(){
    var k=openStage+1,st=draft.steps[openStage],list=draft.ph[k];
    var tabs=draft.steps.map(function(s,i){var n=draft.ph[i+1].length;return '<button type="button" data-t="'+i+'" class="'+(i===openStage?'on':'')+'" title="'+E(s.t)+'">'+(i+1)+(n?'<sup>'+n+'</sup>':'')+'</button>'}).join('');
    var grid=list.map(function(p,i){return '<div class="ph"><img data-img="'+E(p.img)+'" alt=""><div class="c"><input type="text" data-cap="'+i+'" placeholder="سطر تحت الصورة (اختياري)" value="'+E(p.cap)+'"><label style="display:flex;gap:6px;align-items:center;font-size:12px;color:#555"><input type="checkbox" data-fit="'+i+'"'+(p.fit==='cover'?' checked':'')+' style="width:16px;height:16px;margin:0;flex:none"> تعبئة الإطار (يقصّ الأطراف)</label><div class="b">'+
      '<button type="button" data-mv="'+i+'" data-d="-1" title="قبلها">→</button><button type="button" data-mv="'+i+'" data-d="1" title="بعدها">←</button><button type="button" data-rm="'+i+'" title="حذف من المرحلة">🗑</button></div></div></div>'}).join('');
    shell('إدارة صور ومحتوى المراحل',
      '<div class="row">تتبدّل الصور كل <input type="number" min="2" max="30" id="sSec" value="'+E(draft.sec)+'"> ثوانٍ</div>'+
      '<div class="tabs">'+tabs+'</div>'+
      '<label class="l">عنوان المرحلة '+k+'</label><input type="text" id="sT" value="'+E(st.t)+'">'+
      '<label class="l">نص المرحلة</label><textarea id="sX">'+E(st.x)+'</textarea>'+
      '<label class="l">صور المرحلة '+k+' ('+list.length+')</label>'+
      '<div class="grid">'+grid+'<label class="add">＋ إضافة صور<br><small style="font-weight:400">تقدر تختار أكثر من صورة</small><input type="file" accept="image/*" multiple id="sAdd"></label></div>'+
      '<p class="nt" style="margin-top:12px">التغييرات تظهر في الصفحة خلف هذه النافذة للمعاينة، ولا تنزل للزوار إلا بعد «حفظ ونشر».</p>',
      '<button type="button" class="pri" id="sSave">حفظ ونشر</button><button type="button" class="sec" id="sUndo">تراجع عن كل التغييرات</button><span class="smsg"></span>');
    box.querySelectorAll('img[data-img]').forEach(function(im){urlOf(im.dataset.img).then(function(u){im.src=u})});
    box.querySelectorAll('[data-t]').forEach(function(b){b.onclick=function(){openStage=+b.dataset.t;draw();Q.set(toPage(draft));}});
    box.querySelector('#sSec').onchange=function(e){var v=Math.max(2,Math.min(30,+e.target.value||5));draft.sec=v;e.target.value=v;live()};
    box.querySelector('#sT').oninput=function(e){st.t=e.target.value;live()};
    box.querySelector('#sX').oninput=function(e){st.x=e.target.value;live()};
    box.querySelectorAll('[data-cap]').forEach(function(i){i.oninput=function(){list[+i.dataset.cap].cap=i.value;live()}});
    box.querySelectorAll('[data-fit]').forEach(function(i){i.onchange=function(){var p=list[+i.dataset.fit];if(i.checked)p.fit='cover';else delete p.fit;live()}});
    box.querySelectorAll('[data-mv]').forEach(function(b){b.onclick=function(){var i=+b.dataset.mv,j=i+(+b.dataset.d);if(j<0||j>=list.length)return;var t=list[i];list[i]=list[j];list[j]=t;draw();live()}});
    box.querySelectorAll('[data-rm]').forEach(function(b){b.onclick=function(){ask('تحذف هذه الصورة من المرحلة '+k+'؟','نعم، احذفها',function(){list.splice(+b.dataset.rm,1);draw();live()})}});
    box.querySelector('#sAdd').onchange=function(e){upload([].slice.call(e.target.files||[]),list)};
    box.querySelector('#sUndo').onclick=function(){ask('ترجع كل شي مثل ما كان قبل فتح النافذة؟','نعم',function(){draft=clone(orig);draw();live()})};
    box.querySelector('#sSave').onclick=review;
    // ينتقل عرض الصفحة للمرحلة المفتوحة
    if(typeof window.go==='function')window.go(openStage);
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
  /* ---- معاينة قبل التنفيذ ---- */
  function dlg(html,yes,fn,no){var d=document.createElement('div');d.className='cf';d.innerHTML='<div class="pv" style="max-width:640px;width:calc(100% - 24px);max-height:85vh;overflow:auto;background:#fff;border-radius:16px;padding:20px;box-shadow:0 20px 50px rgba(0,0,0,.35);color:#1d1d1f">'+html+
      '<div class="row" style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap"><button type="button" data-y style="background:#0f4c4a;color:#fff;border:0;border-radius:999px;padding:9px 18px;font:inherit;font-weight:700;cursor:pointer">'+E(yes)+'</button><button type="button" data-n style="background:#fff;color:#1d1d1f;border:1px solid #ccc;border-radius:999px;padding:9px 18px;font:inherit;cursor:pointer">'+E(no||'رجوع')+'</button></div></div>';
    box.appendChild(d);d.querySelector('[data-y]').onclick=function(){fn(d);d.remove()};d.querySelector('[data-n]').onclick=function(){d.remove()};return d}
  function pdiff(a,b){a=a||[];b=b||[];var ai=a.map(function(p){return p.img}),bi=b.map(function(p){return p.img});
    var add=bi.filter(function(x){return ai.indexOf(x)<0}).length,rm=ai.filter(function(x){return bi.indexOf(x)<0}).length,cap=0,ord=false;
    var fit=0;b.forEach(function(p){var o=a.filter(function(q){return q.img===p.img})[0];if(o&&(o.cap||'')!==(p.cap||''))cap++;if(o&&(o.fit||'')!==(p.fit||''))fit++});
    var common=bi.filter(function(x){return ai.indexOf(x)>=0}),ac=ai.filter(function(x){return bi.indexOf(x)>=0});if(common.join()!==ac.join())ord=true;
    var t=[];if(add)t.push('إضافة '+add+' صورة');if(rm)t.push('حذف '+rm+' صورة');if(cap)t.push('تعديل '+cap+' سطر تحت الصور');if(fit)t.push('تغيير طريقة عرض '+fit+' صورة');if(ord)t.push('تغيير ترتيب الصور');return t.join('، ')}
  function review(){
    var L=changes();
    if(!L.length){say('ما فيه تغييرات للحفظ.');return}
    dlg('<p style="margin:0 0 8px;font-weight:700;font-size:16px">معاينة قبل النشر</p><p class="nt" style="margin:0 0 10px">هذه التغييرات اللي بتنزل للزوار. شكلها النهائي ظاهر الحين في الصفحة خلف هذه النافذة.</p><ul style="margin:0;padding-inline-start:20px;line-height:1.9;font-size:14.5px">'+L.slice(0,40).map(function(x){return '<li>'+E(x)+'</li>'}).join('')+(L.length>40?'<li>و'+(L.length-40)+' تغييرات أخرى</li>':'')+'</ul>','نعم، انشر',function(){save()},'رجوع للتعديل');
  }
  function upload(files,a,b){
    files=files.filter(function(f){return /^image\//.test(f.type)});if(!files.length||busy)return;busy=true;say('جارٍ تجهيز الصور للمعاينة…');
    var ready=[];
    files.reduce(function(p,f){return p.then(function(){return compress(f).then(function(c){c.name=f.name;ready.push(c)}).catch(function(e){say('تعذّر تجهيز '+f.name+': '+(e&&e.message||''),true)})})},Promise.resolve()).then(function(){
      busy=false;if(!ready.length)return;say('');
      dlg('<p style="margin:0 0 8px;font-weight:700;font-size:16px">معاينة الصور قبل الإضافة ('+ready.length+')</p><p class="nt" style="margin:0 0 10px">'+E(addWhere(a,b))+'. اكتب سطراً تحت الصورة إذا تبي، أو شِل علامة ✓ عن الصورة اللي ما تبيها.</p>'+
        '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px">'+ready.map(function(c,i){return '<label style="display:block;border:1px solid #e3e8e7;border-radius:12px;overflow:hidden;background:#fafafa"><img src="'+c.data+'" alt="" style="width:100%;aspect-ratio:16/10;object-fit:contain;display:block;background:#e9eceb"><span style="display:flex;gap:6px;align-items:center;padding:6px;font-size:12.5px"><input type="checkbox" data-ok="'+i+'" checked style="width:18px;height:18px;flex:none;margin:0"> '+E(c.name.slice(0,22))+'</span><input type="text" data-pc="'+i+'" placeholder="سطر تحت الصورة (اختياري)" style="width:calc(100% - 12px);margin:0 6px 6px;font:inherit;font-size:12.5px;padding:5px 7px;border:1px solid #cfd8d7;border-radius:8px"></label>'}).join('')+'</div>',
        'نعم، أضف الصور',function(d){
          var pick=ready.map(function(c,i){c.cap=(d.querySelector('[data-pc="'+i+'"]')||{}).value||'';c.ok=(d.querySelector('[data-ok="'+i+'"]')||{}).checked;return c}).filter(function(c){return c.ok});
          if(!pick.length){say('ما اخترت أي صورة.');return}
          busy=true;var n=0;say('جارٍ رفع الصور… 0 من '+pick.length);
          pick.reduce(function(p,c){return p.then(function(){return putImg(c,a,b).then(function(){n++;say('جارٍ رفع الصور… '+n+' من '+pick.length)}).catch(function(e){say('تعذّر رفع '+c.name+': '+(e&&e.message||''),true)})})},Promise.resolve())
            .then(function(){busy=false;afterUp(a,b);draw();live();say('أُضيفت '+n+' صورة للمعاينة. اضغط «حفظ ونشر» عشان تشوف ملخص التغييرات وتنشرها.')});
        },'إلغاء');
    });
  }
  function putImg(c,list){return db.collection('images').add({data:c.data,w:c.w,h:c.h,thumb:c.thumb,name:c.name,page:'qalafa',folder:'مراحل بناء السفينة',by:me.uid,byName:me.name,at:Date.now()}).then(function(r){urls[r.id]=c.data;list.push({img:r.id,cap:c.cap||''})})}
  function addWhere(list){return 'تنضاف إلى المرحلة '+(openStage+1)+' «'+draft.steps[openStage].t+'»'}
  function afterUp(){}
  function changes(){var L=[];if(orig.sec!==draft.sec)L.push('مدة تبديل الصور: '+draft.sec+' ثوانٍ (كانت '+orig.sec+')');
    draft.steps.forEach(function(s,i){var o=orig.steps[i]||{},n='المرحلة '+(i+1)+' «'+s.t+'»: ';if(o.t!==s.t)L.push(n+'تعديل العنوان (كان «'+o.t+'»)');if(o.x!==s.x)L.push(n+'تعديل النص');var p=pdiff(orig.ph[i+1],draft.ph[i+1]);if(p)L.push(n+p)});return L}
  function save(){
    var data=JSON.stringify(draft),t=Date.now();say('جارٍ الحفظ…');
    db.collection('pages').doc(DOC).set({data:data,updatedAt:t,updatedBy:me.name},{merge:true})
      .then(function(){return db.collection('log').add({at:t,by:me.uid,byName:me.name,action:'نشر',summary:'القلافة: صور ومحتوى مراحل بناء السفينة',site:'qalafa'}).catch(function(){})})
      .then(function(){orig=clone(draft);say('تم الحفظ والنشر ✓')})
      .catch(function(e){say('تعذّر الحفظ: '+(e&&e.message||''),true)});
  }

  window.__stagesAdmin=function(){
    if(!Q){alert('الصفحة لم تجهز بعد، جرّب بعد ثوانٍ.');return}
    shell('إدارة صور ومحتوى المراحل','<p class="nt">جارٍ التحميل…</p>');
    sdk().then(function(){return new Promise(function(ok){var un=firebase.auth().onAuthStateChanged(function(u){un();ok(u)})})})
      .then(function(u){return u?start():login()})
      .catch(function(){shell('إدارة المراحل','<p class="err">تعذّر تحميل أدوات الدخول. تأكد من الاتصال بالإنترنت.</p>')});
  };
})();
