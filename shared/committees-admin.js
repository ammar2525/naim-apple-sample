/* إدارة لجان المركز وأعضاء مجلس الإدارة — للمدير العام فقط. تُحمَّل من committees.js وتستعمل نافذة الدخول والحفظ في bahar/outputs-admin.js */
(function(){
var A=window.__outAdmin,L=window.__outputs,K=window.__coms;
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function lines(s){return s.split('\n').map(function(x){return x.trim()}).filter(Boolean)}
function uid(p){return p+Date.now().toString(36)}
function q(s){return A.el().querySelector(s)}
/* نفس الدوال للجان (coms) والأعضاء (board) */
var T={
  coms:{title:'إدارة اللجان',one:'لجنة',get:function(){return L.get().coms||K.DEF},name:function(c){return c.t},sub:function(c){return (c.act?'فاعلة · ':'')+((L.get().topics[c.id]||[]).length)+' إعلان'}},
  board:{title:'إدارة أعضاء مجلس الإدارة',one:'عضو',get:function(){return L.get().board||[]},name:function(m){return m.n},sub:function(m){return m.r||''}}
};
function save(k,mut,msg,then){
  return A.save(function(d){if(k==='coms'&&!d.coms)d.coms=JSON.parse(JSON.stringify(K.DEF));if(!d[k])d[k]=[];mut(d[k],d)},msg).then(then).catch(function(e){A.say('تعذّر الحفظ: '+(e&&e.message||''),true)});
}
function idx(l,id){return l.map(function(x){return x.id}).indexOf(id)}
function list(k,note){
  var t=T[k],l=t.get();
  A.shell(t.title,'<p class="nt" style="margin:0 0 10px">'+(k==='board'?'أول اسم في القائمة يظهر ببطاقة كبيرة (الرئيس). انشر الاسم والصورة بموافقة صاحبهما.':'رتّب اللجان بالأسهم. إعلانات كل لجنة تُضاف من صفحتها.')+'</p>'+
    l.map(function(x,i){return '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;border:1px solid #e3e8e7;border-radius:12px;padding:8px 12px;margin-bottom:6px"><span style="flex:1 1 160px"><b>'+E(t.name(x))+'</b><br><small style="color:#666">'+E(t.sub(x))+'</small></span><span class="b" style="flex:0 0 200px">'+
      '<button type="button" data-mv="'+i+'" data-d="-1" aria-label="أعلى"'+(i?'':' disabled')+'>↑</button><button type="button" data-mv="'+i+'" data-d="1" aria-label="أسفل"'+(i<l.length-1?'':' disabled')+'>↓</button><button type="button" data-e="'+E(x.id)+'">✎ تعديل</button><button type="button" data-r="'+E(x.id)+'" aria-label="حذف">🗑</button></span></div>'}).join(''),
    '<button type="button" class="pri" data-new>＋ إضافة '+t.one+'</button><span class="smsg"></span>');
  if(note)A.say(note);
  var el=A.el(),on=function(s,f){el.querySelectorAll(s).forEach(function(b){b.onclick=function(){f(b)}})};
  on('[data-new]',function(){form(k,null)});on('[data-e]',function(b){form(k,b.dataset.e)});
  on('[data-mv]',function(b){var id=l[+b.dataset.mv].id,d=+b.dataset.d;save(k,function(a){var i=idx(a,id),j=i+d;if(i<0||j<0||j>=a.length)return;var x=a[i];a[i]=a[j];a[j]=x},'ترتيب '+t.title,function(){list(k,'تم الحفظ والنشر ✓')})});
  on('[data-r]',function(b){var x=l[idx(l,b.dataset.r)],n=k==='coms'?(L.get().topics[x.id]||[]).length:0;
    A.dlg('<p>تحذف «'+E(t.name(x))+'» من الموقع؟'+(n?' ستُحذف معها إعلاناتها المنشورة ('+n+').':'')+' لا يمكن التراجع.</p>','نعم، احذف',function(){
      save(k,function(a,d){var i=idx(a,x.id);if(i>=0)a.splice(i,1);if(k==='coms')delete d.topics[x.id]},'حذف «'+t.name(x)+'»',function(){list(k,'تم الحذف ✓')})})});
}
function form(k,id,only){
  var t=T[k],o=t.get().filter(function(x){return x.id===id})[0],x=o?JSON.parse(JSON.stringify(o)):{id:uid(k==='coms'?'c':'m'),c:'#0476aa'},pic=null;
  var inp=function(i,l,v,h){return '<label class="l" for="'+i+'">'+l+'</label><input type="text" id="'+i+'" value="'+E(v)+'"'+(h||'')+'>'},ta=function(i,l,v,h){return '<label class="l" for="'+i+'">'+l+'</label><textarea id="'+i+'" style="min-height:'+(h||90)+'px">'+E(v)+'</textarea>'};
  var body=k==='coms'?inp('kT','اسم اللجنة *',x.t)+ta('kX','نبذة قصيرة',x.x,60)+ta('kA','المهام (كل مهمة في سطر)',(x.tasks||[]).join('\n'))+ta('kH','الإنجازات (كل إنجاز في سطر)',(x.ach||[]).join('\n'))+
      inp('kW','رقم الواتساب (8 أرقام). إذا تركته فارغاً يُستعمل رقم أمانة السر',x.wa,' inputmode="tel" dir="ltr"')+
      '<label class="ck" style="margin-top:12px;font-size:14px"><input type="checkbox" id="kF"'+(x.act?' checked':'')+'> لجنة فاعلة (تظهر في أول القائمة)</label><label class="ck" style="margin-top:8px;font-size:14px"><input type="checkbox" id="kS"'+(x.sub?' checked':'')+'> تستلم الاشتراكات (يظهر نموذج الاشتراك)</label><label class="l" for="kC">لون اللجنة</label><input type="color" id="kC" value="'+E(x.c)+'">':
    inp('kT','الاسم *',x.n)+inp('kR','المنصب',x.r,' placeholder="مثال: رئيس مجلس الإدارة"')+ta('kX','كلمة قصيرة أو نبذة (اختياري)',x.m,60)+
      '<label class="l">الصورة</label><div class="grid"><div class="ph" id="kP" hidden><img alt=""><div class="b" style="padding:6px"><button type="button" id="kD">🗑 إزالة</button></div></div><label class="add">اختر صورة<input type="file" accept="image/*" id="kU"></label></div>';
  A.shell((o?'تعديل ':'إضافة ')+t.one,body,'<button type="button" class="pri" id="kGo">حفظ ونشر</button><button type="button" class="sec" id="kNo">رجوع</button><span class="smsg"></span>');
  var back=function(m){if(only)A.close();else list(k,m)};
  q('#kNo').onclick=function(){back()};
  if(k==='board'){
    var pv=function(u){q('#kP').hidden=!u;q('#kP img').src=u||''};
    if(x.img)L.imgURL(x.img).then(pv);
    q('#kD').onclick=function(){pic=null;delete x.img;pv('')};
    q('#kU').onchange=function(e){var f=e.target.files[0];if(!f)return;A.say('جارٍ تجهيز الصورة…');A.compress(f).then(function(c){c.name=f.name;pic=c;pv(c.data);A.say('')}).catch(function(){A.say('تعذّر قراءة الصورة. جرّب صورة JPG أو PNG.',true)})};
  }
  q('#kGo').onclick=function(){
    var n=q('#kT').value.trim();if(!n){A.say('اكتب الاسم أول.',true);q('#kT').focus();return}
    if(k==='coms'){
      var w=q('#kW').value.trim();if(w&&!K.wa(w)){A.say('رقم الواتساب ناقص أو غير صحيح. الرقم البحريني 8 أرقام.',true);q('#kW').focus();return}
      x.t=n;x.x=q('#kX').value.trim();x.tasks=lines(q('#kA').value);x.ach=lines(q('#kH').value);x.wa=w;x.act=q('#kF').checked?1:0;x.sub=q('#kS').checked?1:0;x.c=q('#kC').value;
    }else{x.n=n;x.r=q('#kR').value.trim();x.m=q('#kX').value.trim();delete x.c}
    var b=q('#kGo');b.disabled=true;
    (pic?A.addImage(pic).then(function(i){x.img=i}):Promise.resolve()).then(function(){
      return save(k,function(a){var i=idx(a,x.id);if(i>=0)a[i]=x;else a.push(x)},(o?'تعديل «':'إضافة «')+n+'»',function(){back('تم الحفظ والنشر ✓')})
    }).catch(function(e){A.say('تعذّر رفع الصورة: '+(e&&e.message||''),true)}).then(function(){b.disabled=false});
  };
}
window.__comAdmin=function(what,id){A.ready(function(){if(what==='com')form('coms',id,true);else list(what)})};
})();
