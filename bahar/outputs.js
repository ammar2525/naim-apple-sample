/* نوافذ «المخرجات المقترحة»: كل مخرج يفتح نافذة فيها مواضيع منشورة (مقالات وصور) ذات صلة بالباب
   الحفظ: قاعدة بيانات اللوحة pages/bahar-outputs  {topics:{"<رقم الباب>|<المخرج>":[{id,t,x,src,lv,ph:[{img,cap,fit}],at,by}]}} والصور في images/<رقم>
   الإضافة والتعديل للمدير العام فقط من outputs-admin.js، مع معاينة قبل النشر */
(function(){
var FS='https://firestore.googleapis.com/v1/projects/naim-panel/databases/(default)/documents/';
var LIB=document.currentScript.hasAttribute('data-lib'); /* data-lib: أدوات العرض فقط، بدون تحميل مخرجات البحر */
var BASE=document.currentScript.src.replace(/[^\/]*$/,'');
var DATA={topics:{}},cache={},box=null,curKey='',curCh=0,curO='';
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var LV=['موثّق','مؤيَّد','رواية واحدة','منشور','فرضية','تخيّلي'];
var LVC=['#1e7a3c','#3f8f3a','#B8862B','#D35400','#8E8E93','#6D4C9F'];

var css=document.createElement('style');
css.textContent='#outW{position:fixed;inset:0;z-index:9000;background:rgba(8,20,30,.55);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:28px 12px;direction:rtl}'+
'#outW .pn{background:var(--bg,#fffaf2);color:var(--ink,#1d1d1f);width:min(900px,100%);border-radius:26px;box-shadow:0 30px 80px -20px rgba(0,0,0,.5);overflow:hidden}'+
'#outW header{background:linear-gradient(135deg,var(--c1,#1b5274),var(--c2,#0d2a3f));color:#fff;padding:22px 24px;position:relative}'+
'#outW header small{opacity:.8;font-weight:700}#outW header h2{margin:4px 0 0;font-size:clamp(22px,3vw,30px);line-height:1.3}'+
'#outW header .x{position:absolute;top:14px;left:14px;background:rgba(255,255,255,.18);color:#fff;border:0;border-radius:999px;padding:7px 14px;font:inherit;cursor:pointer}'+
'#outW .bd{padding:20px 24px 26px}#outW .tools{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}'+
'#outW .btn{border:1px solid var(--line,#ddd);background:var(--tile,#fff);color:inherit;border-radius:999px;padding:8px 16px;font:inherit;font-size:14px;cursor:pointer}'+
'#outW .btn.pri{background:#0f4c4a;color:#fff;border-color:#0f4c4a;font-weight:700}'+
'#outW .empty{background:var(--alt,#f4ede2);border-radius:18px;padding:22px;text-align:center;color:var(--muted,#6e6e73);line-height:1.8}'+
'#outW article{background:var(--tile,#fff);border-radius:20px;padding:20px;margin-bottom:16px;box-shadow:0 1px 0 var(--line,#eee)}'+
'#outW article h3{margin:0 0 6px;font-size:22px;line-height:1.35}#outW .meta{display:flex;gap:8px;flex-wrap:wrap;font-size:12.5px;color:var(--muted,#6e6e73);margin-bottom:10px}'+
'#outW .lv{color:#fff;border-radius:999px;padding:1px 10px;font-weight:700}'+
'#outW .x p,#outW .x div{margin:0 0 10px;line-height:1.95;font-size:16px;text-align:justify}#outW .x h2{font-size:22px;margin:16px 0 8px}#outW .x h3{font-size:19px;margin:14px 0 6px}#outW .x blockquote{margin:10px 0;padding:8px 14px;border-inline-start:4px solid var(--wave,#2b6c8f);background:var(--alt,#f4ede2);border-radius:10px}#outW .x ul,#outW .x ol{padding-inline-start:24px;line-height:1.9}#outW .x hr{border:0;border-top:1px solid var(--line,#ddd);margin:16px 0}'+
'#outW .gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin:6px 0 12px}#outW .gal.one{grid-template-columns:1fr}'+
'#outW .gal button{position:relative;display:block;padding:0;border:0;border-radius:14px;overflow:hidden;aspect-ratio:16/10;cursor:zoom-in;background:#0b1620}#outW .gal.one button{aspect-ratio:16/8}'+
'#outW .gal figure{position:absolute;inset:0;margin:0}#outW .gal figcaption{position:absolute;inset:auto 0 0 0;padding:14px 10px 6px;font-size:12px;color:#fff;background:linear-gradient(transparent,rgba(0,0,0,.6));text-align:start}'+
'#outW .gal figure>img:only-child{width:100%;height:100%;object-fit:cover;display:block}'+
'#outW .src{font-size:13px;color:var(--muted,#6e6e73);border-top:1px solid var(--line,#eee);padding-top:8px;margin-top:6px}'+
'#outW .adm{display:flex;gap:6px;margin-top:10px}#outW .adm .btn{padding:5px 12px;font-size:13px}'+
'.outb .cnt{background:var(--wave,#2b6c8f);color:#fff;border-radius:999px;font-size:11px;padding:0 7px;line-height:18px}';
document.head.appendChild(css);

function imgURL(id){return cache[id]||(cache[id]=fetch(FS+'images/'+encodeURIComponent(id)).then(function(r){return r.ok?r.json():null}).then(function(d){return d&&d.fields&&d.fields.data?d.fields.data.stringValue:''}).catch(function(){return ''}))}
var OKT={P:1,DIV:1,BR:1,B:1,STRONG:1,I:1,EM:1,U:1,S:1,STRIKE:1,SUB:1,SUP:1,SPAN:1,FONT:1,MARK:1,UL:1,OL:1,LI:1,H2:1,H3:1,H4:1,BLOCKQUOTE:1,HR:1};
var OKC=['color','background-color','font-size','font-weight','font-style','text-decoration','text-decoration-line','text-align','line-height','font-family','margin-right','margin-left','padding-right','padding-left'];
var FAM={'qomra':'Qomra,Tahoma,sans-serif','tahoma':'Tahoma,sans-serif','arial':'Arial,sans-serif','times new roman':'"Times New Roman",serif','traditional arabic':'"Traditional Arabic","Times New Roman",serif','courier new':'"Courier New",monospace'};
var FSZ={1:'11px',2:'13px',3:'16px',4:'18px',5:'24px',6:'32px',7:'40px'};
function famOf(v){v=String(v||'').toLowerCase();for(var k in FAM)if(v.indexOf(k)>=0)return FAM[k];return ''}
function okCol(v){return /^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\)|[a-z]{3,20})$/i.test(String(v).trim())}
function clean(html){
  var d=new DOMParser().parseFromString('<div>'+String(html||'')+'</div>','text/html').body.firstChild;
  (function walk(n){[].slice.call(n.childNodes).forEach(function(c){
    if(c.nodeType===3)return;
    if(c.nodeType!==1||!OKT[c.tagName]){if(c.nodeType===1&&!/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|TEMPLATE|SVG|MATH|LINK|META)$/.test(c.tagName)){walk(c);while(c.firstChild)c.parentNode.insertBefore(c.firstChild,c)}c.remove();return}
    var keep=[];
    if(c.tagName==='FONT'){var co=c.getAttribute('color');if(co&&okCol(co))keep.push('color:'+co);var fa=famOf(c.getAttribute('face'));if(fa)keep.push('font-family:'+fa);var sz=FSZ[c.getAttribute('size')];if(sz)keep.push('font-size:'+sz)}
    if(c.style)OKC.forEach(function(k){var v=c.style.getPropertyValue(k);if(!v)return;v=String(v);
      if((k==='color'||k==='background-color')&&!okCol(v))return;
      if(k==='font-size'&&!/^\d+(\.\d+)?(px|em|rem|%)$/.test(v))return;
      if(k==='font-family'){v=famOf(v);if(!v)return}
      if(/^(margin|padding)/.test(k)&&!/^\d+(\.\d+)?(px|em)$/.test(v))return;
      if(k==='line-height'&&!/^\d+(\.\d+)?(px|em|%)?$/.test(v))return;
      if(k==='text-align'&&!/^(right|left|center|justify|start|end)$/.test(v))return;
      keep.push(k+':'+v.replace(/[;"<>]/g,''))});
    [].slice.call(c.attributes).forEach(function(a){c.removeAttribute(a.name)});
    if(keep.length)c.setAttribute('style',keep.join(';'));walk(c)})})(d);
  return d.innerHTML;
}
function body(a){return a.h?clean(a.h):paras(a.x)}
function paras(t){return String(t||'').split(/\n\s*\n/).map(function(p){p=p.trim();return p?'<p>'+E(p).replace(/\n/g,'<br>')+'</p>':''}).join('')}
function fig(p){return window.qView?window.qView.fig(p,true):'<figure><img src="'+E(p.src)+'" alt="'+E(p.cap||'')+'"></figure>'}

/* مقال واحد كما يراه الزائر (يُستعمل أيضاً في المعاينة) */
function articleHTML(a,urls,admin){
  var BL='data:image/gif;base64,R0lGODlhAQABAAAAACw=';var ph=(a.ph||[]).map(function(p){return {src:(urls&&urls[p.img])||p.src||BL,cap:p.cap||'',fit:p.fit||'',img:p.img}});
  var lv=LV.indexOf(a.lv);
  var d=a.at?new Date(a.at).toLocaleDateString('ar-BH',{year:'numeric',month:'long',day:'numeric'}):'';
  return '<article data-id="'+E(a.id)+'"><h3>'+E(a.t||'(بدون عنوان)')+'</h3><div class="meta">'+(lv>=0?'<span class="lv" style="background:'+LVC[lv]+'">'+E(a.lv)+'</span>':'')+(a.kind?'<span class="lv" style="background:#0476aa">'+E(a.kind)+'</span>':'')+(a.pin?'<span>📌 مثبّت</span>':'')+(d?'<span>'+E(d)+'</span>':'')+'</div>'+
    (ph.length?'<div class="gal'+(ph.length===1?' one':'')+'">'+ph.map(function(p,i){return '<button type="button" data-z="'+i+'" aria-label="تكبير الصورة'+(p.cap?': '+E(p.cap):'')+'">'+fig(p)+'</button>'}).join('')+'</div>':'')+
    '<div class="x">'+body(a)+'</div>'+(a.src?'<div class="src"><b>المصدر:</b> '+E(a.src)+'</div>':'')+
    (admin?'<div class="adm"><button type="button" class="btn" data-ed="'+E(a.id)+'">✎ تعديل</button><button type="button" class="btn" data-del="'+E(a.id)+'">🗑 حذف</button></div>':'')+'</article>';
}
function bindZoom(root){root.querySelectorAll('article').forEach(function(ar){var bs=[].slice.call(ar.querySelectorAll('[data-z]'));
  bs.forEach(function(b){b.onclick=function(){var l=bs.map(function(x){var im=x.querySelector('.qv-m')||x.querySelector('img');var c=x.querySelector('figcaption');return {src:im?im.src:'',cap:c?c.textContent:''}});if(window.qView)window.qView.open(l,+b.dataset.z)}})})}

function isAdmin(){return document.documentElement.classList.contains('naim-admin')}
function title(ch){var b=document.querySelector('#sea'+(ch+1)+' summary h3');return b?b.textContent.trim():''}
function open(ch,o){
  curCh=ch;curO=o;curKey=ch+'|'+o;
  if(!box){box=document.createElement('div');box.id='outW';box.setAttribute('data-cms-ui','');box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');document.body.appendChild(box);
    box.addEventListener('click',function(e){if(e.target===box)close()});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&box.style.display!=='none'&&!document.getElementById('qvBox')&&!document.getElementById('oaE'))close()})}
  var was=box.style.display==='flex';draw();box.style.display='flex';document.documentElement.style.overflow='hidden';if(!was){try{history.pushState({ow:1},'')}catch(_){}}
}
function close(fromPop){if(box&&box.style.display!=='none'){box.style.display='none';document.documentElement.style.overflow='';if(!fromPop&&history.state&&history.state.ow)history.back()}}
addEventListener('popstate',function(){if(box&&box.style.display!=='none'&&!(history.state&&(history.state.ow||history.state.qv)))close(true)});
function draw(){
  var d=document.getElementById('sea'+(curCh+1)),cs=d?getComputedStyle(d):null;
  var list=(DATA.topics[curKey]||[]),adm=isAdmin();
  var ord=['الباب الأول','الباب الثاني','الباب الثالث','الباب الرابع','الباب الخامس','الباب السادس','الباب السابع'][curCh]||'';
  box.innerHTML='<div class="pn" aria-label="'+E(curO)+'"><header style="'+(cs?'--c1:'+cs.getPropertyValue('--c1')+';--c2:'+cs.getPropertyValue('--c2'):'')+'"><small>'+E(ord)+' · '+E(title(curCh))+'</small><h2>'+E(curO)+'</h2><button type="button" class="x" data-x>→ رجوع</button></header><div class="bd">'+
    '<div class="tools">'+(adm?'<button type="button" class="btn pri" data-add>＋ إضافة موضوع</button>':'')+'<button type="button" class="btn" data-share>شارك برواية أو صورة في هذا المخرج</button></div>'+
    (list.length?list.map(function(a){return articleHTML(a,null,adm)}).join(''):'<div class="empty">لا توجد مواضيع منشورة في هذا المخرج بعد.'+(adm?'<br>اضغط «＋ إضافة موضوع» لإضافة مقال أو صور.':'<br>إن كانت عندك رواية أو صورة أو وثيقة، شاركنا بها.')+'</div>')+'</div></div>';
  box.querySelector('[data-x]').onclick=function(){close()};
  box.querySelector('[data-share]').onclick=function(){close(true);if(history.state&&history.state.ow)history.replaceState(null,'');if(window.__outShare)window.__outShare(curCh,curO)};
  var add=box.querySelector('[data-add]');if(add)add.onclick=function(){admin(function(){window.__outAdmin.edit(curKey,null)})};
  box.querySelectorAll('[data-ed]').forEach(function(b){b.onclick=function(){admin(function(){window.__outAdmin.edit(curKey,b.dataset.ed)})}});
  box.querySelectorAll('[data-del]').forEach(function(b){b.onclick=function(){admin(function(){window.__outAdmin.del(curKey,b.dataset.del)})}});
  // تحميل الصور
  box.querySelectorAll('article').forEach(function(ar){var a=list.filter(function(x){return x.id===ar.dataset.id})[0];if(!a)return;
    ar.querySelectorAll('[data-z]').forEach(function(b,i){var p=a.ph[i];if(!p||!p.img)return;imgURL(p.img).then(function(u){b.querySelectorAll('img').forEach(function(im){im.src=u})})})});
  bindZoom(box);
}
function admin(fn){if(window.__outAdmin)return fn();var x=document.createElement('script');x.src=BASE+'outputs-admin.js?v='+Math.floor(Date.now()/60000);x.onload=fn;document.head.appendChild(x)}
function counts(){document.querySelectorAll('.outb').forEach(function(b){var n=(DATA.topics[b.dataset.ch+'|'+b.dataset.o]||[]).length,c=b.querySelector('.cnt');
  if(n){if(!c){c=document.createElement('span');c.className='cnt';b.insertBefore(c,b.querySelector('i'))}c.textContent=n;b.setAttribute('aria-label',b.dataset.o+' — '+n+' موضوع')}else if(c)c.remove()})}

window.__outputs={open:open,draw:function(){if(box&&box.style.display!=='none')draw();counts()},get:function(){return DATA},set:function(d){DATA=d||{topics:{}};if(!DATA.topics)DATA.topics={};counts();if(box&&box.style.display!=='none')draw()},
  clean:clean,paras:paras,prime:function(id,u){cache[id]=Promise.resolve(u)},articleHTML:articleHTML,bindZoom:bindZoom,imgURL:imgURL,LV:LV,key:function(){return curKey},label:function(){return {ch:curCh,o:curO,t:title(curCh)}},reopen:function(){open(curCh,curO)}};
if(LIB)return;
fetch(FS+'pages/bahar-outputs').then(function(r){return r.ok?r.json():null}).then(function(d){var s=d&&d.fields&&d.fields.data&&d.fields.data.stringValue;if(s)window.__outputs.set(JSON.parse(s));else counts()}).catch(function(){counts()});
if(document.readyState!=='loading')counts();else addEventListener('DOMContentLoaded',counts);
})();
