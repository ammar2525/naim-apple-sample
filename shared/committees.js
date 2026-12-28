/* صفحات لجان المركز + ركن مجلس الإدارة (صفحة المركز /tamkeen/)
   الحفظ: قاعدة بيانات اللوحة pages/tamkeen-committees
     {coms:[{id,t,x,c,act,app,sub,wa,tel,iban,ben,fee,mon,tasks:[],ach:[]}], board:[{id,n,r,m,img,cs:[رمز لجنة],tel}], topics:{"<رمز اللجنة>":[{id,t,h,kind,pin,ph:[{img,cap,fit}],at,by}]}}
   coms غير موجودة حتى يعدّل المدير اللجان أول مرة، وتُستعمل القائمة الافتراضية أدناه.
   إعلانات مجلس الإدارة هي نفسها إعلانات «مكتب الإدارة» (office) فلا تُكتب مرتين.
   النوافذ والمقالات من bahar/outputs.js، والمحرر من bahar/outputs-admin.js، وإدارة اللجان والأعضاء من committees-admin.js
   رابط مباشر للجنة: #com=<رمز اللجنة>  ولإعلان: #com=<رمز اللجنة>&p=<رمز الإعلان> */
(function(){
var L=window.__outputs,$=function(id){return document.getElementById(id)};
if(!L||!$('nwA'))return;
var BASE=document.currentScript.src.replace(/[^\/]*$/,''),DOC='tamkeen-committees';
var API='https://firestore.googleapis.com/v1/projects/naim-panel/databases/(default)/documents/pages/'+DOC;
var KINDS=['إعلان','فعالية'];
/* تصنيفات كل نوع ولون كل تصنيف */
var CATS={'إعلان':['إداري','أخبار','تسجيل','تنبيه','إنجازات','تهنئة وتعزية'],'فعالية':['رياضة','رحلات','تراث وثقافة','ورش وتدريب','مجتمع','شباب وتطوع']};
var CC={'إداري':'#1b5274','أخبار':'#0476aa','تسجيل':'#2b7a73','تنبيه':'#b3401a','إنجازات':'#8a611a','تهنئة وتعزية':'#6D4C9F','رياضة':'#b84a00','رحلات':'#1F5FAD','تراث وثقافة':'#8a5a16','ورش وتدريب':'#1b5274','مجتمع':'#8a611a','شباب وتطوع':'#0f7075'};
var DEF=[
 {id:'office',act:1,c:'#06324f',t:'مكتب الإدارة',x:'إعلانات المركز وتعاميم الإدارة للأعضاء والأهالي.',tasks:['نشر إعلانات الإدارة وتعاميمها.','متابعة عمل اللجان والتنسيق بينها.'],ach:[]},
 {id:'secretary',act:1,wa:'32284000',tel:'33887786',c:'#0476aa',t:'أمانة السر',x:'التواصل مع الأعضاء والرد على استفساراتهم.',tasks:['التواصل مع الأعضاء والرد على استفساراتهم.'],ach:[]},
 {id:'pr',act:1,c:'#8a5a16',t:'لجنة العلاقات العامة',x:'التواصل مع الجهات والأهالي والتعريف بأنشطة المركز.',tasks:['التعريف بأنشطة المركز وفعالياته.','التواصل مع الجهات والأهالي.'],ach:[]},
 {id:'youth',c:'#14858b',t:'الشباب والناشئة',x:'اكتشاف المواهب، القيادة، المهارات الحياتية، المعسكرات.'},
 {id:'culture',c:'#6D4C9F',t:'الثقافة والمعرفة',x:'محاضرات، ندوات، مسابقات، قراءة وكتابة ومعارض.'},
 {id:'sport',c:'#c24d00',t:'الرياضة',x:'بطولات، دوريات، لياقة، ألعاب جماعية وفردية.'},
 {id:'training',c:'#1b5274',t:'التدريب والتأهيل',x:'ورش ودورات ومهارات رقمية ومهنية وشخصية.'},
 {id:'volunteer',c:'#8a611a',t:'التطوع وخدمة المجتمع',x:'حملات ومبادرات وفرق تطوعية ومناسبات وطنية.'},
 {id:'health',c:'#c0392b',t:'الصحة والوعي',x:'تثقيف صحي، إسعافات أولية، نشاط بدني.'},
 {id:'family',c:'#a0453a',t:'الأسرة والمرأة',x:'لقاءات أسرية وبرامج توعوية ومبادرات مشاركة.'},
 {id:'heritage',c:'#7a5013',t:'التراث والهوية',x:'توثيق التاريخ المحلي والموروث الشعبي والفعاليات التراثية.'},
 {id:'tech',c:'#1F5FAD',t:'الابتكار والتكنولوجيا',x:'مبادرات رقمية ومهارات تقنية ومسابقات ابتكار.'},
 {id:'partners',c:'#34782f',t:'الشراكات',x:'برامج مشتركة مع الجهات الرسمية والأهلية والتعليمية والصحية.'},
 {id:'qalafa',c:'#1b5274',t:'القلافة وصناعة السفن',x:'إعلانات لجنة القلافة وأخبار ورشها.',app:'../qalafa/index.html'},
 {id:'zeraa',c:'#34782f',t:'الزراعة ودواليب البرهامة',x:'إعلانات لجنة الزراعة ومواسمها.',app:'../zeraa/index.html'},
 {id:'retirees',c:'#0f7075',t:'ملتقى متقاعدي النعيم',x:'إعلانات الملتقى والديوانية.',app:'../retirees/index.html'}
];
var DATA={topics:{}},cur='',box=null,back=null,lead=0,closing=0;
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function coms(){return DATA.coms||DEF}
function com(id){return coms().filter(function(c){return c.id===id})[0]}
function col(c){return /^#[0-9a-f]{6}$/i.test(c.c||'')?c.c:'#0476aa'}
function posts(id){return (DATA.topics[id]||[]).slice().sort(function(a,b){return (b.pin?1:0)-(a.pin?1:0)||(b.at||0)-(a.at||0)})}
function plain(a){var d=new DOMParser().parseFromString(L.clean(a.h||'').replace(/<\/(p|div|li|h\d)>|<br>/g,' '),'text/html');return d.body.textContent.replace(/\s+/g,' ').trim()}
function day(t){return t?new Date(t).toLocaleDateString('ar-BH-u-nu-latn',{year:'numeric',month:'long',day:'numeric'}):''}
/* رقم الواتساب: ثمانية أرقام بحرينية أو رقم دولي كامل، وأي رقم ناقص يُعتبر غير موجود حتى لا يُفتح رابط خاطئ */
function wa(n){n=String(n||'').replace(/[٠-٩]/g,function(d){return d.charCodeAt(0)-1632}).replace(/\D/g,'').replace(/^00/,'');if(n.length===8)n='973'+n;return n.length>=11&&n.length<=15&&(n.indexOf('973')!==0||n.length===11)?n:''}
/* الآيبان البحريني 22 خانة، ويُفحص رقم التحقق حتى لا يُنشر حساب خاطئ */
function iban(s){s=String(s||'').replace(/[٠-٩]/g,function(d){return d.charCodeAt(0)-1632}).replace(/[\s-]/g,'').toUpperCase();if(!/^BH\d{2}[A-Z]{4}[A-Z0-9]{14}$/.test(s))return '';
  var r=0;(s.slice(4)+s.slice(0,4)).split('').forEach(function(ch){String(parseInt(ch,36)).split('').forEach(function(d){r=(r*10+ +d)%97})});return r===1?s:''}
/* ترتيب المناصب: الرئيس ثم نائبه ثم أمين السر ثم البقية */
function rank(r){r=String(r||'').trim();return /^نائب/.test(r)?1:/^(ال)?رئيس/.test(r)&&!/لجنة/.test(r)?0:/^(ال)?أمين (ال)?سر/.test(r)?2:3}
function waOf(c){var s=com('secretary');return wa(c&&c.wa)||wa(s&&s.wa)}
function waLink(n,t){return 'https://wa.me/'+n+'?text='+encodeURIComponent(t)}
function link(id,p){return location.origin+location.pathname+'#com='+id+(p?'&p='+p:'')}
function isAdmin(){return document.documentElement.classList.contains('naim-admin')}

var css=document.createElement('style');
css.textContent='#outW .lead{font-size:17px;line-height:1.8;margin:0 0 14px}#outW .tw{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:12px;margin-bottom:18px}'+
'#outW .tw>div,#outW .subf{background:var(--alt);border-radius:18px;padding:16px 18px}#outW h3.h{font-size:18px;font-weight:900;margin:0 0 8px}#outW .tw ul{margin:0;padding-inline-start:20px;line-height:1.9}'+
'#outW .subf{margin-bottom:18px}#outW .subf .f{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr));gap:10px;margin:10px 0 12px}#outW .subf label{display:block;font-size:14px;font-weight:700}#outW .subf label[hidden]{display:none}'+
'#outW .subf input,#outW .subf select{display:block;width:100%;min-height:46px;margin-top:4px;font:inherit;font-size:16px;color:var(--ink);background:var(--tile);border:1px solid var(--line);border-radius:12px;padding:6px 12px}'+
'#outW .btn{min-height:44px;display:inline-flex;align-items:center;text-decoration:none;font-weight:700}#outW .btn.wa{background:#137a43;border-color:#137a43;color:#fff}#outW .btn[aria-disabled=true]{background:var(--line);border-color:var(--line);color:var(--muted);cursor:default}'+
'#outW .fee{margin:0 0 10px;font-size:20px;font-weight:900;color:var(--seat)}'+
'#outW .ib{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-top:12px;padding:12px 14px;border-radius:14px;background:var(--tile);font-size:14px}#outW .ib b{display:block;font-size:17px;letter-spacing:.03em;text-align:right}'+
'#outW .nt{font-size:14px;color:var(--muted);margin:8px 0 0}#outW .pa{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}#outW article.hit{outline:3px solid var(--sea)}#outW article{overflow-wrap:anywhere}#outW header h2,#outW header small{padding-inline-end:84px;display:block}'+
'.adm-b{margin-top:14px;min-height:44px;padding:8px 18px;border-radius:999px;background:#0f4c4a;color:#fff;font-weight:700;font-size:14px;border:0}';
document.head.appendChild(css);

/* ---------- القائمة وبطاقة اللجنة المختارة ---------- */
/* حقلا الصفحة: كل إعلان أو فعالية بطاقة مستقلة لها تصنيف، ويُفتح نصها وصورها داخل الحقل نفسه */
var more={},fil={A:'',E:''},exp={},fo={},MAX=8;
/* زر واتساب في قسم التواصل: رقم أمانة السر نفسه، ويختفي إذا أُزيل الرقم */
function contactWa(){var b=$('ctWa'),n=waOf(null);if(!b)return;b.hidden=!n;if(n)b.href=waLink(n,'السلام عليكم، عندي استفسار لمركز تمكين شباب النعيم:\n')}
function list(){news();board();contactWa();var n=$('nComs'),l=coms().length;if(n){n.dataset.n=l;n.textContent=l}}
function cat(a){return a.cat||(a.kind&&KINDS.indexOf(a.kind)<0?a.kind:'عام')}
function all(k){var r=[];coms().forEach(function(c){posts(c.id).forEach(function(a){if((a.kind==='فعالية')===(k==='E'))r.push({c:c,a:a})})});
  return r.sort(function(x,y){return (y.a.pin?1:0)-(x.a.pin?1:0)||(y.a.at||0)-(x.a.at||0)})}
function news(){box2('A','لا توجد إعلانات منشورة الآن.');box2('E','لا توجد فعاليات منشورة الآن.')}
function item(q,k){
  var a=q.a,ph=a.ph||[],o=exp[k]===a.id,ct=cat(a),n=waOf(q.c),u=link(q.c.id,a.id);
  /* في الخارج: التصنيف والعنوان فقط. وفي الداخل: التاريخ والصور والنص */
  return '<article class="ni'+(o?' op':'')+'" data-id="'+E(a.id)+'" style="--k:'+(CC[ct]||'#4f6475')+'"><button type="button" class="nh" data-x="'+E(a.id)+'" data-k="'+k+'" aria-expanded="'+o+'"><span class="ct">'+E(ct)+'</span><b>'+E(a.t)+'</b><i aria-hidden="true">'+(o?'▴':'▾')+'</i></button>'+
    (o?'<div class="nb"><small>'+(a.pin?'📌 ':'')+E(day(a.at))+'</small>'+(ph.length?'<div class="ng'+(ph.length===1?' one':'')+'">'+ph.map(function(p,i){return '<button type="button" data-zz="'+i+'" aria-label="تكبير الصورة'+(p.cap?': '+E(p.cap):'')+'"><img data-i="'+E(p.img)+'" alt="'+E(p.cap||'')+'" hidden>'+(p.cap?'<span>'+E(p.cap)+'</span>':'')+'</button>'}).join('')+'</div>':'')+
      '<div class="nx">'+(a.h?L.clean(a.h):L.paras(a.x))+'</div><div class="na">'+(n?'<a target="_blank" rel="noopener" href="'+E(waLink(n,'بخصوص «'+a.t+'»:\n'))+'">استفسر عبر واتساب</a>':'')+
      '<a target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent('*'+a.t+'*\nمركز تمكين شباب النعيم\n'+u)+'">شارك</a><button type="button" data-cp="'+E(u)+'">انسخ الرابط</button>'+
      '<button type="button" data-admin-only data-ne="'+E(a.id)+'" data-c="'+E(q.c.id)+'">✎ تعديل</button><button type="button" data-admin-only data-nd="'+E(a.id)+'" data-c="'+E(q.c.id)+'">🗑 حذف</button></div></div>':'')+'</article>';
}
function box2(k,none){
  var el=$('nw'+k),l=all(k),cs=[];l.forEach(function(q){var c=cat(q.a);if(cs.indexOf(c)<0)cs.push(c)});
  $('nw'+k+'c').textContent=l.length||'';if(cs.indexOf(fil[k])<0)fil[k]='';
  var f=l.filter(function(q){return !fil[k]||cat(q.a)===fil[k]}),s=more[k]?f:f.slice(0,MAX);
  el.innerHTML=l.length?'<div class="nf" role="group" aria-label="التصنيف">'+[''].concat(cs).map(function(c){return '<button type="button" data-f="'+E(c)+'" data-k="'+k+'" aria-pressed="'+(fil[k]===c)+'">'+E(c||'الكل')+' <i>'+(c?l.filter(function(q){return cat(q.a)===c}).length:l.length)+'</i></button>'}).join('')+'</div>'+
    s.map(function(q){return item(q,k)}).join('')+(f.length>MAX?'<button type="button" class="mr" data-more="'+k+'">'+(more[k]?'عرض أقل':'عرض الكل ('+f.length+')')+'</button>':''):'<p>'+none+'</p>';
  /* في الخارج: أحدث منشور فقط، ويختفي عند فتح الحقل لأنه موجود في القائمة */
  var la=$('nw'+k+'l'),q=l.slice().sort(function(x,y){return (y.a.at||0)-(x.a.at||0)})[0];la.hidden=!!fo[k];
  if(q){var a=q.a,ph=a.ph||[],t=plain(a),c=cat(a);la.innerHTML='<button type="button" class="la'+(ph.length?'':' np')+'" data-open="'+E(q.c.id)+'" data-p="'+E(a.id)+'" style="--k:'+(CC[c]||'#4f6475')+'">'+(ph.length?'<span class="lp"><img data-i="'+E(ph[0].img)+'" alt="'+E(ph[0].cap||'')+'" hidden></span>':'')+'<span><small>'+(k==='E'?'آخر فعالية':'آخر إعلان')+' · '+E(day(a.at))+'</small><b>'+E(a.t)+'</b>'+(t?'<span class="ex">'+E(t.length>90?t.slice(0,90).replace(/\s\S*$/,'')+'…':t)+'</span>':'')+'</span></button>';imgs(la)}
  else la.innerHTML='<p>'+none+'</p>';
  el.hidden=!fo[k];var hb=document.querySelector('[data-fo="'+k+'"]');hb.setAttribute('aria-expanded',!!fo[k]);
  imgs(el);
}
/* محرر الإضافة والتعديل يفتح داخل الحقل نفسه */
var host=null;
function inside(b,fn){
  var h=b.closest('.nw').querySelector('.nhost'),go=function(){h.scrollIntoView({block:'start',behavior:'smooth'})},o=$('oaE');
  if(o){o.scrollIntoView({block:'start',behavior:'smooth'});return}
  host=h;editor(function(A){fn(A);setTimeout(go,80)});
}
/* يفتح المنشور داخل حقله وينزل إليه (من النافذة المنسدلة أو رابط مباشر أو بعد النشر) */
function reveal(id){
  var k=['A','E'].filter(function(x){return all(x).some(function(q){return q.a.id===id})})[0];if(!k)return false;
  if(isOpen())close();fo[k]=1;exp[k]=id;fil[k]='';if(all(k).map(function(q){return q.a.id}).indexOf(id)>=MAX)more[k]=1;news();
  setTimeout(function(){var e=[].filter.call($('nw'+k).querySelectorAll('.ni'),function(x){return x.dataset.id===id})[0];if(e)e.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})},60);
  return true;
}
document.addEventListener('click',function(e){
  var g=function(s){return e.target.closest(s)},b;
  if(b=g('[data-fo]')){fo[b.dataset.fo]=!fo[b.dataset.fo];news();return}
  if(b=g('.nh[data-x]')){var k=b.dataset.k,id=b.dataset.x;exp[k]=exp[k]===id?'':id;news();var h=[].filter.call($('nw'+k).querySelectorAll('.nh'),function(x){return x.dataset.x===id})[0];if(h)h.focus({preventScroll:true});return}
  if(b=g('.nf [data-f]')){fil[b.dataset.k]=b.dataset.f;more[b.dataset.k]=0;news();return}
  if(b=g('[data-zz]')){var l=[].map.call(b.parentNode.querySelectorAll('img'),function(im){return {src:im.src,cap:im.alt}});if(window.qView)window.qView.open(l,+b.dataset.zz);return}
  if(b=g('[data-cp]')){var u=b.dataset.cp;navigator.clipboard.writeText(u).then(function(){b.textContent='نُسخ الرابط ✓'},function(){prompt('انسخ الرابط:',u)});return}
  if(b=g('[data-ne]')){cur=b.dataset.c;inside(b,function(A){A.edit(b.dataset.c,b.dataset.ne)});return}
  if(b=g('[data-nd]')){cur=b.dataset.c;inside(b,function(A){A.del(b.dataset.c,b.dataset.nd)})}
});

/* ---------- ركن مجلس الإدارة ---------- */
/* أعضاء المجلس داخل نافذة «من نحن»: من القائمة نفسها */
function mates(){
  var B=DATA.board||[],el=$('rsMates');if(!el)return;
  el.className=B.length?'rsm':'';
  el.innerHTML=B.length?B.map(function(m){return '<figure><div class="pc"><span aria-hidden="true">'+E((m.n||'').trim().charAt(0))+'</span>'+(m.img?'<img data-i="'+E(m.img)+'" alt="'+E(m.n)+'" hidden>':'')+'</div><figcaption><b>'+E(m.n)+'</b><small>'+E(m.r)+'</small></figcaption></figure>'}).join(''):'<p class="rse">تُنشر هنا أسماء أعضاء المجلس وصورهم ومناصبهم بعد اعتماد التشكيل.</p>';
  imgs(el);
}
function board(){
  mates();var B=DATA.board||[],P=posts('office').slice(0,6),el=$('crew'),nw=$('helm');if(!el)return;
  el.className='crew'+(B.length?'':' none');
  el.innerHTML=B.length?B.map(function(m,i){var tel=wa(m.tel),cs=(m.cs||[]).map(com).filter(Boolean);return '<figure class="mate'+(!i&&rank(m.r)===0?' cap':'')+'"><div class="pic"><span aria-hidden="true">'+E((m.n||'').trim().charAt(0))+'</span>'+(m.img?'<img data-i="'+E(m.img)+'" alt="'+E(m.n)+'" hidden>':'')+'</div><figcaption><small>'+E(m.r)+'</small><b>'+E(m.n)+'</b>'+(m.m?'<q>'+E(m.m)+'</q>':'')+(cs.length||tel?'<div class="mc">'+cs.map(function(c){return '<button type="button" data-open="'+E(c.id)+'">'+E(c.t)+'</button>'}).join('')+(tel?'<a href="tel:+'+tel+'" dir="ltr" aria-label="اتصال بـ '+E(m.n)+'">'+E(tel.replace(/^973(\d{4})(\d{4})$/,'$1 $2'))+'</a>':'')+'</div>':'')+'</figcaption></figure>'}).join(''):
    '<p>تُنشر هنا أسماء أعضاء المجلس وصورهم ومناصبهم بعد اعتماد التشكيل.</p>';
  imgs(el);
  if(lead>=P.length)lead=0;var a=P[lead];nw.hidden=!a;if(!a){nw.innerHTML='';return}
  var ph=(a.ph||[])[0],tx=plain(a);
  nw.className='helm'+(ph?'':' np');
  nw.innerHTML=(ph?'<div class="hp"><img data-i="'+E(ph.img)+'" alt="'+E(ph.cap||'')+'" hidden></div>':'')+'<div class="ht"><small>من مجلس الإدارة · '+E(a.kind||'إعلان')+' · '+E(day(a.at))+'</small><h3>'+E(a.t)+'</h3>'+(tx?'<p>'+E(tx.length>190?tx.slice(0,190).replace(/\s\S*$/,'')+'…':tx)+'</p>':'')+
    '<div class="hb"><button type="button" class="pill" data-open="office" data-p="'+E(a.id)+'">اقرأ وتفاعل</button>'+(P.length>1?'<span class="hn"><button type="button" data-h="-1" aria-label="الإعلان السابق">›</button><b>'+(lead+1)+' / '+P.length+'</b><button type="button" data-h="1" aria-label="الإعلان التالي">‹</button></span>':'')+'</div></div>';
  imgs(nw);
  nw.querySelectorAll('[data-h]').forEach(function(b){b.onclick=function(){lead=(lead+(+b.dataset.h)+P.length)%P.length;board();var x=nw.querySelector('[data-h="'+b.dataset.h+'"]');if(x)x.focus()}});
}
function imgs(root){root.querySelectorAll('img[data-i]').forEach(function(im){L.imgURL(im.dataset.i).then(function(u){if(u){im.src=u;im.hidden=false}})})}

/* ---------- نافذة اللجنة ---------- */
function open(id,pid){
  if(!com(id))return;cur=id;
  if(!box){box=document.createElement('div');box.id='outW';box.style.display='none';box.setAttribute('data-cms-ui','');box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');document.body.appendChild(box);
    box.addEventListener('click',function(e){if(e.target===box)close()});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&isOpen()&&!$('qvBox')&&!$('oaE'))close()})}
  var was=isOpen();if(!was)back=document.activeElement;
  draw();box.style.display='flex';document.documentElement.style.overflow='hidden';
  if(!was){history.pushState({ow:1},'');box.scrollTop=0;box.querySelector('[data-x]').focus()}
  if(pid){var ar=[].filter.call(box.querySelectorAll('article'),function(x){return x.dataset.id===pid})[0];if(ar){ar.classList.add('hit');ar.scrollIntoView({block:'start'})}}
}
function isOpen(){return box&&box.style.display!=='none'}
function close(fromPop){
  if(!isOpen())return;box.style.display='none';document.documentElement.style.overflow='';
  if(!fromPop&&history.state&&history.state.ow){closing=1;history.back()}else unhash();
  if(back&&back.isConnected)back.focus({preventScroll:true});
}
function unhash(){if(/^#com=/.test(location.hash))history.replaceState(null,'',location.pathname+location.search)}
addEventListener('popstate',function(){var s=history.state;if(s&&(s.ow||s.qv))return;if(isOpen())close(true);else if(closing)unhash();closing=0});
var MON=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function subForm(n,c){
  var d=new Date(),y=d.getFullYear(),ib=iban(c.iban);
  return '<form class="subf" id="subF"><h3 class="h">سداد الاشتراك</h3><p style="margin:0 0 8px">لأنكم شركاء في مسيرة العطاء، نرحّب بتجديد اشتراكاتكم.</p>'+(c.fee?'<p class="fee">'+E(c.fee)+'</p>':'')+'<p class="nt" style="margin:0">عبّئ البيانات وتُفتح لك رسالة واتساب جاهزة لأمانة السر، وأرفق فيها إيصال السداد. لا تُحفظ بياناتك في الموقع.</p>'+(ib?'<div class="ib"><span>التحويل إلى الحساب البنكي (IBAN)'+(c.ben?' · '+E(c.ben):'')+'<b dir="ltr">'+ib.replace(/(.{4})(?=.)/g,'$1 ')+'</b></span><button type="button" class="btn" data-ib="'+ib+'">انسخ الحساب</button></div>':'')+'<div class="f">'+
    '<label>الاسم الكامل<input name="n" required autocomplete="name"></label><label'+(c.mon?'':' hidden')+'>نوع الاشتراك<select name="k"><option>سنوي</option>'+(c.mon?'<option>شهري</option>':'')+'</select></label>'+
    '<label data-m hidden>الشهر<select name="m">'+MON.map(function(m,i){return '<option'+(i===d.getMonth()?' selected':'')+'>'+m+'</option>'}).join('')+'</select></label><label>السنة<select name="y">'+[y-1,y,y+1].map(function(v){return '<option'+(v===y?' selected':'')+'>'+v+'</option>'}).join('')+'</select></label>'+
    '<label>ملاحظة (اختياري)<input name="o"></label></div>'+(n?'<button class="btn wa">أرسل عبر واتساب</button>':'<button class="btn" type="button" aria-disabled="true">الإرسال عبر واتساب قريباً</button>')+'</form>';
}
function draw(){
  var c=com(cur),l=posts(cur),adm=isAdmin(),n=waOf(c),ul=function(t,a){return a&&a.length?'<div><h3 class="h">'+t+'</h3><ul>'+a.map(function(x){return '<li>'+E(x)+'</li>'}).join('')+'</ul></div>':''};
  var tw=ul('المهام',c.tasks)+ul('الإنجازات',c.ach);
  box.setAttribute('aria-label',c.t);
  box.innerHTML='<div class="pn"><header style="--c1:'+col(c)+';--c2:color-mix(in srgb,'+col(c)+' 60%,#000)"><small>'+(c.act?'لجنة فاعلة':'لجنة ومجال عمل')+'</small><h2>'+E(c.t)+'</h2><button type="button" class="x" data-x>→ رجوع</button></header><div class="bd">'+
    '<p class="lead">'+E(c.x)+'</p><div class="tools">'+(adm?'<button type="button" class="btn pri" data-add>＋ إضافة إعلان أو رسالة</button><button type="button" class="btn" data-set>⚙ تعديل بيانات اللجنة</button>':'')+
    (n?'<a class="btn wa" target="_blank" rel="noopener" href="'+E(waLink(n,'السلام عليكم، رسالة إلى '+c.t+' – مركز تمكين شباب النعيم:\n'))+'">تواصل عبر واتساب</a>':'')+(wa(c.tel)?'<a class="btn" href="tel:+'+wa(c.tel)+'">اتصل للاستفسار: '+E(c.tel)+'</a>':'')+(c.app?'<a class="btn" href="'+E(c.app)+'">تطبيق اللجنة</a>':'')+'</div>'+
    (c.sub?subForm(n,c):'')+(tw?'<div class="tw">'+tw+'</div>':'')+'<h3 class="h">الإعلانات والرسائل</h3>'+
    (l.length?l.map(function(a){return L.articleHTML(a,null,adm)}).join(''):'<div class="empty">لا توجد إعلانات منشورة بعد.</div>')+'</div></div>';
  box.querySelector('[data-x]').onclick=function(){close()};
  var q=function(s,f){box.querySelectorAll(s).forEach(function(b){b.onclick=function(){f(b)}})};
  q('[data-add]',function(){host=null;editor(function(A){A.edit(cur,null)})});q('[data-ed]',function(b){host=null;editor(function(A){A.edit(cur,b.dataset.ed)})});q('[data-del]',function(b){host=null;editor(function(A){A.del(cur,b.dataset.del)})});
  q('[data-set]',function(){manage('com',cur)});
  box.querySelectorAll('article').forEach(function(ar){
    var a=l.filter(function(x){return x.id===ar.dataset.id})[0];if(!a)return;
    ar.querySelectorAll('[data-z]').forEach(function(b,i){var p=a.ph[i];L.imgURL(p.img).then(function(u){b.querySelectorAll('img').forEach(function(im){im.src=u})})});
    var u=link(cur,a.id),d=document.createElement('div');d.className='pa';
    d.innerHTML=(n?'<a class="btn" target="_blank" rel="noopener" href="'+E(waLink(n,'بخصوص «'+a.t+'»:\n'))+'">علّق أو استفسر</a>':'')+'<a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent('*'+a.t+'*\n'+c.t+' – مركز تمكين شباب النعيم\n'+u)+'">أرسله عبر واتساب</a><button type="button" class="btn">انسخ الرابط</button>';
    var b=d.querySelector('button');b.onclick=function(){navigator.clipboard.writeText(u).then(function(){b.textContent='نُسخ الرابط ✓'},function(){prompt('انسخ الرابط:',u)})};
    ar.appendChild(d)});
  L.bindZoom(box);
  q('[data-ib]',function(b){navigator.clipboard.writeText(b.dataset.ib).then(function(){b.textContent='نُسخ الحساب ✓'},function(){prompt('انسخ الحساب:',b.dataset.ib)})});
  var f=$('subF');if(f){f.k.onchange=function(){f.querySelector('[data-m]').hidden=f.k.value!=='شهري'};
    f.onsubmit=function(e){e.preventDefault();if(!n||!f.n.value.trim())return;var mo=f.k.value==='شهري';
      window.open(waLink(n,'السلام عليكم، أمانة السر – مركز تمكين شباب النعيم\nسداد اشتراك '+f.k.value+'\nالاسم: '+f.n.value.trim()+'\nالفترة: '+(mo?f.m.value+' ':'')+f.y.value+(f.o.value.trim()?'\nملاحظة: '+f.o.value.trim():'')+'\n(أرفق إيصال السداد مع هذه الرسالة)'),'_blank','noopener')}}
}

/* ---------- الإدارة: تُحمَّل عند الطلب فقط ---------- */
function load(src,ok,fn){if(ok())return fn();var x=document.createElement('script');x.src=src+'?v='+Math.floor(Date.now()/60000);x.onload=fn;x.onerror=function(){alert('تعذّر تحميل أدوات الإدارة. تأكد من الاتصال بالإنترنت.')};document.head.appendChild(x)}
function editor(fn){load(BASE+'../bahar/outputs-admin.js',function(){return window.__outAdmin},function(){fn(window.__outAdmin)})}
function manage(what,id){host=null;editor(function(){load(BASE+'committees-admin.js',function(){return window.__comAdmin},function(){window.__comAdmin(what,id)})})}

function set(d){DATA=d||{};if(!DATA.topics)DATA.topics={};list();if(isOpen()){if(com(cur))draw();else close()}}
Object.assign(L,{cfg:{doc:DOC,site:'tamkeen',name:'لجان المركز',folder:'مركز التمكين · اللجان',noun:'إعلان',nouns:'الإعلانات',place:'الصفحة',ex:'مثال: فتح باب التسجيل في …',hint:'اكتب نص الإعلان أو الرسالة هنا…',kinds:KINDS,cats:CATS},
  get:function(){return DATA},set:set,draw:draw,host:function(){return host&&host.isConnected?host:null},key:function(){return cur},label:function(){var c=com(cur)||{t:''};return {t:c.t,o:isOpen()?c.t:'الإعلانات والفعاليات'}},reopen:function(id){if(isOpen())draw();else if(id)reveal(id)}});
window.__coms={DEF:DEF,wa:wa,iban:iban,rank:rank,coms:coms,manage:manage};

document.addEventListener('click',function(e){var b=e.target.closest('[data-open]');if(b&&!(b.dataset.p&&reveal(b.dataset.p)))open(b.dataset.open,b.dataset.p);var m=e.target.closest('[data-manage]');if(m)manage(m.dataset.manage)});
document.addEventListener('click',function(e){
  var m=e.target.closest('[data-more]');if(m){more[m.dataset.more]=!more[m.dataset.more];news();return}
  var n=e.target.closest('[data-new]');if(n){cur='office';inside(n,function(A){A.edit('office',null,n.dataset.new)})}});
function route(){var m=location.hash.match(/^#com=([\w-]+)(?:&p=([\w-]+))?/);if(m&&!(m[2]&&reveal(m[2])))open(m[1],m[2])}
addEventListener('hashchange',route);
list();
fetch(API).then(function(r){return r.ok?r.json():null}).then(function(d){var s=d&&d.fields&&d.fields.data&&d.fields.data.stringValue;if(s)set(JSON.parse(s))}).catch(function(){}).then(function(){
  route();var a=location.search.match(/[?&]admin=(committees|board)\b/);if(a)manage(a[1]==='board'?'board':'coms');document.dispatchEvent(new Event('coms:ready'))});
})();
