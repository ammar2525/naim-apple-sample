/* إدارة صور ومحتوى أقسام صفحة القلافة — للمدير العام فقط
   يحفظ في قاعدة بيانات اللوحة: pages/qalafa-sections (النصوص والعناصر وترتيب الصور) و images/<رقم> (الصور نفسها) */
(function(){
  var SDK='https://www.gstatic.com/firebasejs/10.12.2/';
  var CFG={apiKey:"AIzaSyCApBKr89ycWYYsZ9j1c8UIb9cd-FLfo2s",authDomain:"naim-panel.firebaseapp.com",projectId:"naim-panel",storageBucket:"naim-panel.firebasestorage.app",messagingSenderId:"106036533726",appId:"1:106036533726:web:95d7837380b950ae94e54f"};
  var DOC='qalafa-sections';
  var Q=window.__qalafaSections,SCHEMA=Q.SCHEMA,DEF=Q.DEF;
  var TABS=[['ranks','أهل العمارة'],['tools','العدّة'],['woods','الأخشاب ومواد العزل'],['ships','السفن'],['gloss','المعجم'],['life','حياة البحر'],['story','الحكاية'],['people','الأعلام']];
  var box,db,me,draft,orig,cur='ranks',busy=false,urls={},openItem={};

  function ld(src){return new Promise(function(ok,no){if(document.querySelector('script[src="'+src+'"]'))return ok();var x=document.createElement('script');x.src=src;x.onload=ok;x.onerror=no;document.head.appendChild(x)})}
  function sdk(){return (window.firebase&&firebase.firestore&&firebase.auth?Promise.resolve():ld(SDK+'firebase-app-compat.js').then(function(){return ld(SDK+'firebase-auth-compat.js')}).then(function(){return ld(SDK+'firebase-firestore-compat.js')}))
    .then(function(){if(!firebase.apps.length)firebase.initializeApp(CFG);db=firebase.firestore()})}
  function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function clone(o){return JSON.parse(JSON.stringify(o))}

  var css=document.createElement('style');
  css.textContent='#secA{position:fixed;inset:0;z-index:10000;background:rgba(10,20,20,.55);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:24px 12px;font-family:Qomra,Tahoma,sans-serif;direction:rtl;color:#1d1d1f}'+
  '#secA *{box-sizing:border-box}#secA .pn{background:#fff;width:min(920px,100%);border-radius:22px;box-shadow:0 30px 80px -20px rgba(0,0,0,.5);overflow:hidden}'+
  '#secA header{display:flex;align-items:center;gap:10px;padding:16px 20px;background:#0f4c4a;color:#fff;position:sticky;top:0;z-index:2}'+
  '#secA header b{flex:1;font-size:17px}#secA header button{background:rgba(255,255,255,.15);color:#fff;border:0;border-radius:999px;padding:7px 14px;font:inherit;cursor:pointer}'+
  '#secA .bd{padding:16px 20px 20px}#secA .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px;font-size:14px}'+
  '#secA input[type=text],#secA input[type=email],#secA input[type=password],#secA input[type=number],#secA textarea{font:inherit;font-size:15px;border:1px solid #cfd8d7;border-radius:10px;padding:8px 10px;width:100%;background:#fff;color:#1d1d1f}'+
  '#secA textarea{min-height:64px;resize:vertical}#secA input[type=number]{width:80px}'+
  '#secA .tb{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 16px}#secA .tb button{border:1px solid #cfd8d7;background:#fff;color:#1d1d1f;border-radius:999px;padding:7px 14px;font:inherit;font-size:14px;cursor:pointer}'+
  '#secA .tb button.on{background:#8a5a16;color:#fff;border-color:#8a5a16}#secA .tb button.st{border-style:dashed;color:#0f4c4a}'+
  '#secA h4{margin:18px 0 6px;font-size:16px}#secA label.l{display:block;font-size:13px;color:#555;margin:8px 0 4px;font-weight:700}'+
  '#secA .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px;margin-top:6px}'+
  '#secA .ph{border:1px solid #e3e8e7;border-radius:12px;overflow:hidden;background:#fafafa}#secA .ph img{width:100%;aspect-ratio:16/10;object-fit:contain;display:block;background:#e9eceb}'+
  '#secA .ph .c{padding:6px;display:grid;gap:5px}#secA .ph .c input{font-size:12.5px;padding:5px 7px}#secA .b{display:flex;gap:4px}#secA .b button{flex:1;border:1px solid #d6dcdb;background:#fff;color:#1d1d1f;border-radius:8px;padding:4px 0;cursor:pointer;font:inherit;font-size:13px}'+
  '#secA .add{display:grid;place-items:center;border:2px dashed #b9c6c4;border-radius:12px;min-height:110px;cursor:pointer;color:#0f4c4a;font-weight:700;text-align:center;padding:8px;font-size:14px}#secA .add input{display:none}'+
  '#secA details{border:1px solid #e3e8e7;border-radius:14px;margin:8px 0;background:#fcfcfb}#secA summary{cursor:pointer;padding:10px 14px;font-weight:700;display:flex;gap:8px;align-items:center}'+
  '#secA summary small{color:#888;font-weight:400}#secA summary .n{background:#0f4c4a;color:#fff;border-radius:999px;font-size:11px;padding:1px 7px}'+
  '#secA details .in{padding:4px 14px 14px}#secA .mini{display:flex;gap:6px;margin-top:10px}#secA .mini button{border:1px solid #d6dcdb;background:#fff;color:#1d1d1f;border-radius:999px;padding:5px 12px;font:inherit;font-size:13px;cursor:pointer}'+
  '#secA .newit{margin-top:8px;background:#fff;border:2px dashed #b9c6c4;color:#0f4c4a;border-radius:12px;padding:10px;width:100%;font:inherit;font-weight:700;cursor:pointer}'+
  '#secA footer{display:flex;gap:10px;align-items:center;padding:14px 20px;border-top:1px solid #eee;position:sticky;bottom:0;background:#fff;flex-wrap:wrap}'+
  '#secA footer .pri{background:#0f4c4a;color:#fff;border:0;border-radius:999px;padding:10px 22px;font:inherit;font-weight:700;cursor:pointer}#secA footer .sec{background:#fff;color:#1d1d1f;border:1px solid #cfd8d7;border-radius:999px;padding:10px 18px;font:inherit;cursor:pointer}'+
  '#secA .smsg{font-size:13px;color:#0f4c4a;margin-inline-start:auto}#secA .err{color:#b42318}#secA .nt{font-size:13px;color:#666;line-height:1.7}'+
  '#secA .cf{position:fixed;inset:0;background:rgba(0,0,0,.35);display:grid;place-items:center;z-index:3}#secA .cf>div{background:#fff;border-radius:16px;padding:20px;max-width:380px;box-shadow:0 20px 50px rgba(0,0,0,.35)}#secA .cf p{margin:0 0 14px;line-height:1.8}'+
  '#secA .cf button{border-radius:999px;padding:9px 18px;font:inherit;cursor:pointer;border:1px solid #ccc;background:#fff;color:#1d1d1f}#secA .cf button.y{background:#0f4c4a;color:#fff;border:0}';
  document.head.appendChild(css);

  function shell(title,body,foot){
    if(!box){box=document.createElement('div');box.id='secA';box.setAttribute('data-cms-ui','');document.body.appendChild(box);
      box.addEventListener('click',function(e){if(e.target===box)close()})}
    var top=box.scrollTop;
    box.innerHTML='<div class="pn" role="dialog" aria-modal="true" aria-label="'+E(title)+'"><header><b>'+E(title)+'</b><button type="button" data-x>إغلاق</button></header><div class="bd">'+body+'</div>'+(foot?'<footer>'+foot+'</footer>':'')+'</div>';
    box.querySelector('[data-x]').onclick=close;box.style.display='flex';document.documentElement.style.overflow='hidden';box.scrollTop=top;
  }
  function close(){
    if(draft&&JSON.stringify(draft)!==JSON.stringify(orig)){return ask('عندك تعديلات لم تُحفظ. تغلق بدون حفظ؟','نعم، أغلق',function(){Q.set(toPage(orig));draft=null;close()})}
    if(box)box.style.display='none';document.documentElement.style.overflow='';
  }
  function say(t,err){var m=box&&box.querySelector('.smsg');if(m){m.textContent=t;m.className='smsg'+(err?' err':'')}}
  function ask(text,yes,fn){var d=document.createElement('div');d.className='cf';d.innerHTML='<div><p>'+E(text)+'</p><div class="row"><button type="button" class="y">'+E(yes)+'</button><button type="button">رجوع</button></div></div>';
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

  function strip(list){return (list||[]).filter(function(p){return p&&p.img}).map(function(p){var o={img:p.img,cap:p.cap||''};if(p.fit==='cover')o.fit='cover';return o})}
  function start(){
    var u=firebase.auth().currentUser;if(!u)return login();
    return db.collection('users').doc(u.uid).get().then(function(d){
      var p=d.exists?d.data():null;
      if(!(p&&p.active&&p.role==='admin')){shell('إدارة الأقسام','<p class="err">هذا الحساب ليس حساب المدير العام، فلا يقدر يعدّل الأقسام.</p>');return}
      me={uid:u.uid,name:p.name||''};
      return db.collection('pages').doc(DOC).get().then(function(x){
        var s=x.exists&&x.data().data,cfg=s?JSON.parse(s):{};
        draft={sec:cfg.sec||5,items:{},sp:{}};
        Object.keys(SCHEMA).forEach(function(k){
          var src=(cfg.items&&Array.isArray(cfg.items[k]))?cfg.items[k]:DEF[k];
          draft.items[k]=clone(src).map(function(it){it.ph=strip(it.ph);if(!it.ph.length)delete it.ph;return it});
        });
        Q.SECIDS.forEach(function(k){draft.sp[k]=strip(cfg.sp&&cfg.sp[k])});
        orig=clone(draft);return draw();
      });
    }).catch(function(e){shell('إدارة الأقسام','<p class="err">تعذّر الاتصال بقاعدة البيانات: '+E(e&&e.message)+'</p>')});
  }

  function urlOf(id){return urls[id]?Promise.resolve(urls[id]):Q.imgURL(id).then(function(u){urls[id]=u;return u})}
  function withSrc(list){return (list||[]).map(function(p){return {img:p.img,cap:p.cap,fit:p.fit,src:urls[p.img]}})}
  function toPage(d){
    var items={},sp={};
    Object.keys(d.items).forEach(function(k){items[k]=d.items[k].map(function(it){var o=clone(it);if(it.ph)o.ph=withSrc(it.ph);return o})});
    Object.keys(d.sp).forEach(function(k){sp[k]=withSrc(d.sp[k])});
    return {sec:d.sec,items:items,sp:sp};
  }
  var lt=null;function live(){clearTimeout(lt);lt=setTimeout(function(){Q.set(toPage(draft))},250)}

  function photoGrid(list,key){
    return '<div class="grid">'+list.map(function(p,i){return '<div class="ph"><img data-img="'+E(p.img)+'" alt=""><div class="c"><input type="text" data-cap="'+key+'|'+i+'" placeholder="سطر تحت الصورة (اختياري)" value="'+E(p.cap)+'"><label style="display:flex;gap:6px;align-items:center;font-size:12px;color:#555"><input type="checkbox" data-fit="'+key+'|'+i+'"'+(p.fit==='cover'?' checked':'')+' style="width:16px;height:16px;margin:0;flex:none"> تعبئة الإطار (يقصّ الأطراف)</label><div class="b">'+
      '<button type="button" data-mv="'+key+'|'+i+'|-1" title="قبلها">→</button><button type="button" data-mv="'+key+'|'+i+'|1" title="بعدها">←</button><button type="button" data-rm="'+key+'|'+i+'" title="حذف">🗑</button></div></div></div>'}).join('')+
      '<label class="add">＋ إضافة صور<input type="file" accept="image/*" multiple data-up="'+key+'"></label></div>';
  }
  // مفاتيح الصور: "sp" لصور القسم، أو "k:رقم" لصور عنصر
  function listOf(key){if(key==='sp')return draft.sp[cur];var p=key.split(':'),it=draft.items[p[0]][+p[1]];if(!it.ph)it.ph=[];return it.ph}

  function itemsBlock(k){
    var sc=SCHEMA[k],arr=draft.items[k];
    return '<h4>'+E(k==='fam'?'عوائل القلافة':'العناصر')+' ('+arr.length+')</h4>'+
      arr.map(function(it,i){
        var key=k+':'+i,n=(it.ph||[]).length;
        var fields=sc.f.map(function(f){var v=it[f[0]];
          if(f[2]===2)return '<label class="l" style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-f="'+key+'|'+f[0]+'"'+(v?' checked':'')+'> '+E(f[1])+'</label>';
          return '<label class="l">'+E(f[1])+'</label>'+(f[2]?'<textarea data-f="'+key+'|'+f[0]+'">'+E(v)+'</textarea>':'<input type="text" data-f="'+key+'|'+f[0]+'" value="'+E(v)+'">')}).join('');
        return '<details data-it="'+key+'"'+(openItem[key]?' open':'')+'><summary>'+(i+1)+'. '+E(it.n||'(بدون اسم)')+(k==='tools'?' <small>'+E(it.g||'')+'</small>':'')+(n?' <span class="n">'+n+' صورة</span>':'')+'</summary><div class="in">'+fields+
          (sc.noPh?'':'<label class="l">صور '+E(sc.item)+' (تتبدّل تلقائياً إذا أكثر من وحدة)</label>'+photoGrid(it.ph||[],key))+
          '<div class="mini"><button type="button" data-imv="'+k+'|'+i+'|-1">↑ قبل</button><button type="button" data-imv="'+k+'|'+i+'|1">↓ بعد</button><button type="button" data-irm="'+k+'|'+i+'">🗑 حذف '+E(sc.item)+'</button></div></div></details>';
      }).join('')+
      '<button type="button" class="newit" data-new="'+k+'">＋ إضافة '+E(SCHEMA[k].item)+'</button>';
  }

  function draw(){
    var keys=Object.keys(SCHEMA).filter(function(k){return SCHEMA[k].sec===cur});
    var tabs=TABS.map(function(t){return '<button type="button" data-tab="'+t[0]+'" class="'+(t[0]===cur?'on':'')+'">'+E(t[1])+'</button>'}).join('')+
      (typeof window.openStagesAdmin==='function'?'<button type="button" class="st" data-stages>صور المراحل السبع ↗</button>':'');
    shell('إدارة صور ومحتوى أقسام القلافة',
      '<div class="row">تتبدّل الصور كل <input type="number" min="2" max="30" id="sSec" value="'+E(draft.sec)+'"> ثوانٍ</div>'+
      '<div class="tb">'+tabs+'</div>'+
      '<h4>صور القسم كاملاً (شريط عريض تحت عنوان القسم)</h4>'+photoGrid(draft.sp[cur],'sp')+
      keys.map(itemsBlock).join('')+
      '<p class="nt" style="margin-top:14px">التغييرات تظهر في الصفحة خلف هذه النافذة للمعاينة، ولا تنزل للزوار إلا بعد «حفظ ونشر».</p>',
      '<button type="button" class="pri" id="sSave">حفظ ونشر</button><button type="button" class="sec" id="sUndo">تراجع عن كل التغييرات</button><span class="smsg"></span>');
    bind();
    var s=document.getElementById(cur);if(s)s.scrollIntoView({block:'start'});
    if(focusItem){var fd=box.querySelector('details[data-it="'+focusItem+'"]');focusItem=null;if(fd)setTimeout(function(){fd.scrollIntoView({block:'center'})},50)}
  }
  function bind(){
    box.querySelectorAll('img[data-img]').forEach(function(im){urlOf(im.dataset.img).then(function(u){im.src=u})});
    box.querySelectorAll('[data-tab]').forEach(function(b){b.onclick=function(){cur=b.dataset.tab;openItem={};box.scrollTop=0;draw()}});
    var st=box.querySelector('[data-stages]');if(st)st.onclick=function(){var go=function(){box.style.display='none';document.documentElement.style.overflow='';window.openStagesAdmin()};
      if(JSON.stringify(draft)!==JSON.stringify(orig))ask('احفظ تعديلات الأقسام أولاً أو تراجع عنها، ثم افتح صور المراحل.','حسناً',function(){});else go()};
    box.querySelectorAll('details[data-it]').forEach(function(d){d.ontoggle=function(){openItem[d.dataset.it]=d.open}});
    box.querySelector('#sSec').onchange=function(e){var v=Math.max(2,Math.min(30,+e.target.value||5));draft.sec=v;e.target.value=v;live()};
    box.querySelectorAll('[data-f]').forEach(function(i){var p=i.dataset.f.split('|'),kk=p[0].split(':'),it=draft.items[kk[0]][+kk[1]];
      var h=function(){it[p[1]]=i.type==='checkbox'?i.checked:i.value;if(!it[p[1]]&&i.type!=='checkbox'&&p[1]!=='n')delete it[p[1]];live()};
      i.oninput=h;i.onchange=h});
    box.querySelectorAll('[data-cap]').forEach(function(i){i.oninput=function(){var p=i.dataset.cap.split('|');listOf(p[0])[+p[1]].cap=i.value;live()}});
    box.querySelectorAll('[data-fit]').forEach(function(i){i.onchange=function(){var p=i.dataset.fit.split('|'),o=listOf(p[0])[+p[1]];if(i.checked)o.fit='cover';else delete o.fit;live()}});
    box.querySelectorAll('[data-mv]').forEach(function(b){b.onclick=function(){var p=b.dataset.mv.split('|'),l=listOf(p[0]),i=+p[1],j=i+(+p[2]);if(j<0||j>=l.length)return;var t=l[i];l[i]=l[j];l[j]=t;draw();live()}});
    box.querySelectorAll('[data-rm]').forEach(function(b){b.onclick=function(){ask('تحذف هذه الصورة؟','نعم، احذفها',function(){var p=b.dataset.rm.split('|');listOf(p[0]).splice(+p[1],1);draw();live()})}});
    box.querySelectorAll('[data-up]').forEach(function(i){i.onchange=function(){upload([].slice.call(i.files||[]),listOf(i.dataset.up),i.dataset.up)}});
    box.querySelectorAll('[data-imv]').forEach(function(b){b.onclick=function(){var p=b.dataset.imv.split('|'),a=draft.items[p[0]],i=+p[1],j=i+(+p[2]);if(j<0||j>=a.length)return;var t=a[i];a[i]=a[j];a[j]=t;openItem={};openItem[p[0]+':'+j]=true;draw();live()}});
    box.querySelectorAll('[data-irm]').forEach(function(b){b.onclick=function(){var p=b.dataset.irm.split('|'),a=draft.items[p[0]],it=a[+p[1]];
      ask('تحذف «'+(it.n||'')+'» من الصفحة؟','نعم، احذف',function(){a.splice(+p[1],1);openItem={};draw();live()})}});
    box.querySelectorAll('[data-new]').forEach(function(b){b.onclick=function(){var k=b.dataset.new,a=draft.items[k],o={};
      SCHEMA[k].f.forEach(function(f){if(f[2]!==2)o[f[0]]=''});o.n='جديد';if(k==='tools'&&a.length)o.g=a[a.length-1].g;
      a.push(o);openItem={};openItem[k+':'+(a.length-1)]=true;draw();live();
      var d=box.querySelector('details[data-it="'+k+':'+(a.length-1)+'"]');if(d)d.scrollIntoView({block:'center'})}});
    box.querySelector('#sUndo').onclick=function(){ask('ترجع كل شي مثل ما كان قبل فتح النافذة؟','نعم',function(){draft=clone(orig);draw();Q.set(toPage(draft))})};
    box.querySelector('#sSave').onclick=review;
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
  function putImg(c,list,key){var tab=(TABS.filter(function(t){return t[0]===cur})[0]||[])[1]||'';return db.collection('images').add({data:c.data,w:c.w,h:c.h,thumb:c.thumb,name:c.name,page:'qalafa',folder:'القلافة · '+tab,by:me.uid,byName:me.name,at:Date.now()}).then(function(r){urls[r.id]=c.data;list.push({img:r.id,cap:c.cap||''})})}
  function addWhere(list,key){var tab=(TABS.filter(function(t){return t[0]===cur})[0]||[])[1]||'';if(key==='sp')return 'تنضاف إلى شريط صور قسم «'+tab+'»';var p=key.split(':'),it=draft.items[p[0]][+p[1]];return 'تنضاف إلى «'+(it.n||'')+'» في قسم «'+tab+'»'}
  function afterUp(list,key){if(key!=='sp')openItem[key]=true}
  function changes(){var L=[];if(orig.sec!==draft.sec)L.push('مدة تبديل الصور: '+draft.sec+' ثوانٍ (كانت '+orig.sec+')');
    var tn=function(id){return ((TABS.filter(function(t){return t[0]===SCHEMA[id].sec})[0]||[])[1])||id};
    Object.keys(draft.sp).forEach(function(k){var p=pdiff(orig.sp[k],draft.sp[k]);if(p)L.push('قسم «'+((TABS.filter(function(t){return t[0]===k})[0]||[])[1]||k)+'» (الشريط العريض): '+p)});
    Object.keys(draft.items).forEach(function(k){var a=orig.items[k]||[],b=draft.items[k],sc=SCHEMA[k],t=k==='fam'?'عوائل القلافة':tn(k);
      if(a.length!==b.length||a.some(function(x,i){return !b[i]||x.n!==b[i].n})){
        var an=a.map(function(x){return x.n}),bn=b.map(function(x){return x.n});
        bn.forEach(function(n){if(an.indexOf(n)<0)L.push('«'+t+'»: إضافة '+sc.item+' «'+n+'»')});
        an.forEach(function(n){if(bn.indexOf(n)<0)L.push('«'+t+'»: حذف '+sc.item+' «'+n+'»')});
        if(an.filter(function(n){return bn.indexOf(n)>=0}).join()!==bn.filter(function(n){return an.indexOf(n)>=0}).join())L.push('«'+t+'»: تغيير ترتيب العناصر')}
      b.forEach(function(x){var o=a.filter(function(y){return y.n===x.n})[0];if(!o)return;
        sc.f.forEach(function(f){if(f[0]==='n')return;if(String(o[f[0]]||'')!==String(x[f[0]]||''))L.push('«'+t+'» · «'+x.n+'»: تعديل '+f[1])});
        var p=pdiff(o.ph,x.ph);if(p)L.push('«'+t+'» · «'+x.n+'»: '+p)})});
    return L}
  function save(){
    var items={};
    Object.keys(draft.items).forEach(function(k){
      var a=draft.items[k].map(function(it){var o=clone(it);if(o.ph){o.ph=strip(o.ph);if(!o.ph.length)delete o.ph}Object.keys(o).forEach(function(f){if(o[f]===''&&f!=='n')delete o[f]});return o});
      if(JSON.stringify(a)!==JSON.stringify(DEF[k]))items[k]=a});
    var sp={};Object.keys(draft.sp).forEach(function(k){var l=strip(draft.sp[k]);if(l.length)sp[k]=l});
    var data=JSON.stringify({sec:draft.sec,items:items,sp:sp}),t=Date.now();say('جارٍ الحفظ…');
    db.collection('pages').doc(DOC).set({data:data,updatedAt:t,updatedBy:me.name},{merge:true})
      .then(function(){return db.collection('log').add({at:t,by:me.uid,byName:me.name,action:'نشر',summary:'القلافة: صور ومحتوى الأقسام',site:'qalafa'}).catch(function(){})})
      .then(function(){orig=clone(draft);say('تم الحفظ والنشر ✓')})
      .catch(function(e){say('تعذّر الحفظ: '+(e&&e.message||''),true)});
  }

  var focusItem=null;
  window.__sectionsAdmin=function(id,item){
    if(id&&TABS.some(function(t){return t[0]===id}))cur=id;
    if(item){openItem={};openItem[item]=true;focusItem=item}
    if(draft&&db&&me){box.scrollTop=0;return draw()}
    shell('إدارة صور ومحتوى أقسام القلافة','<p class="nt">جارٍ التحميل…</p>');
    sdk().then(function(){return new Promise(function(ok){var un=firebase.auth().onAuthStateChanged(function(u){un();ok(u)})})})
      .then(function(u){return u?start():login()})
      .catch(function(){shell('إدارة الأقسام','<p class="err">تعذّر تحميل أدوات الدخول. تأكد من الاتصال بالإنترنت.</p>')});
  };
})();
