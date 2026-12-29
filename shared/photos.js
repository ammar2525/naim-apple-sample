/* صور تتبدّل تلقائياً لأقسام أي صفحة وبطاقاتها، تُدار من «إدارة صور الأقسام» (للمدير العام)
   الاستخدام: <script src="../shared/photos.js" data-site="bahar" data-cards=".goal,.three>div,…" data-virtual='{".journey .panel":{"key":"#pT","list":"#steps button b","before":"#pT"}}'></script>
   الحفظ: قاعدة بيانات اللوحة pages/<site>-photos  {sec, sp:{قسم:[{img,cap}]}, cp:{"قسم|عنوان البطاقة":[{img,cap}]}} والصور في images/<رقم> */
(function(){
var me=document.currentScript,SITE=me.getAttribute('data-site')||'site',DOC=SITE+'-photos';
var CARDS=(me.getAttribute('data-cards')||'').split(',').map(function(s){return s.trim()}).filter(Boolean);
var VIRT={};try{VIRT=JSON.parse(me.getAttribute('data-virtual')||'{}')}catch(e){}
var BASE=me.src.replace(/[^\/]*$/,'');
if(!window.qView&&!document.querySelector('script[src*="qview.js"]')){var qv=document.createElement('script');qv.src=BASE+'qview.js?v=20261224b';qv.onload=function(){if(typeof paint==='function')paint()};document.head.appendChild(qv)}
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
var FS='https://firestore.googleapis.com/v1/projects/naim-panel/databases/(default)/documents/';
var SEC=5,SP={},CP={},GALS=new Set(),tick=null,cache={};
/* صور ثابتة في المستودع تُكتب «@img/…»، وبدائل للصور القديمة: window.__photoSeed={"رقم الصورة القديمة":[{img,cap,fit}]} */
function seed(cfg){var S=window.__photoSeed||{},o={};Object.keys((cfg&&cfg.cp)||{}).forEach(function(k){var l=[];(cfg.cp[k]||[]).forEach(function(p){if(p&&S[p.img])l.push.apply(l,S[p.img].map(function(q){return {img:q.img,cap:q.cap||'',fit:q.fit||''}}));else l.push(p)});o[k]=l});if(cfg)cfg.cp=o;return cfg}
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

var css=document.createElement('style');
css.textContent='q-gal{display:block;position:relative;overflow:hidden;border-radius:14px;aspect-ratio:16/10;margin:0 0 12px;background:rgba(0,0,0,.08);width:100%;max-height:340px;flex:0 0 100%;grid-column:1/-1;text-align:start}'+
'q-gal[role=button]{cursor:pointer}q-gal:focus-visible{outline:3px solid #e0b765;outline-offset:3px}'+
'q-gal figure{position:absolute;inset:0;margin:0;opacity:0;transition:opacity 1s ease;padding:0;background:none;border:0;border-radius:0}q-gal figure.on{opacity:1}'+
'q-gal img{width:100%;height:100%;object-fit:cover;display:block}q-gal{aspect-ratio:16/10}'+
'q-gal figcaption{position:absolute;inset:auto 0 0 0;padding:16px 12px 8px;font-size:12px;color:#fff;background:linear-gradient(transparent,rgba(0,0,0,.6));line-height:1.5}'+
'q-dots{position:absolute;top:8px;left:10px;display:flex;gap:4px;z-index:2}q-dots i{width:6px;height:6px;border-radius:50%;background:#fff;opacity:.55;box-shadow:0 0 0 1px rgba(0,0,0,.25);transition:.3s}q-dots i.on{opacity:1;transform:scale(1.3)}'+
'q-gal.big{aspect-ratio:16/7;max-height:520px;border-radius:24px;margin:30px 0 0;box-shadow:0 20px 50px rgba(0,0,0,.16)}q-gal.big figcaption{font-size:13px;padding:22px 18px 12px}'+
'@media(max-width:700px){q-gal.big{aspect-ratio:16/10}}.has-qg{flex-wrap:wrap}'+
'.qp-admin{margin-top:14px;padding:8px 16px;border-radius:999px;background:#0f4c4a;color:#fff;font-weight:700;font-size:13.5px;border:0;cursor:pointer;font-family:inherit}'+
/* فسيفساء مرتبة: صورة رئيسية ثم بقية الصور مرقّمة حسب الأولوية */
'q-gal.mos{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;aspect-ratio:auto;max-height:none;overflow:visible;background:none;border-radius:0;margin:0 0 18px;counter-reset:q;cursor:default}'+
'q-gal.mos figure{position:relative;inset:auto;opacity:1;aspect-ratio:16/10;border-radius:14px;overflow:hidden;cursor:pointer;counter-increment:q;background:rgba(0,0,0,.08)}q-gal.mos figure:first-child{grid-column:span 2;grid-row:span 2;aspect-ratio:auto;counter-increment:none}'+
'q-gal.mos .qv-m{position:absolute;inset:0;transition:transform .5s}q-gal.mos figure:hover .qv-m{transform:scale(1.05)}q-gal.mos figure:focus-visible{outline:3px solid #e0b765;outline-offset:2px}'+
'q-gal.mos figcaption{font-weight:700;font-size:12px;line-height:1.35;padding:26px 9px 7px;background:linear-gradient(transparent,rgba(0,0,0,.82))}q-gal.mos figure:first-child figcaption{font-size:15px;padding:34px 14px 11px}'+
'q-gal.mos figure:not(:first-child):before{content:counter(q);position:absolute;top:6px;right:6px;z-index:2;width:22px;height:22px;border-radius:50%;background:var(--rc,#0f4c4a);color:#fff;font-size:12px;font-weight:900;display:grid;place-items:center;box-shadow:0 0 0 2px rgba(255,255,255,.85)}'+
'@media(max-width:560px){q-gal.mos{grid-template-columns:minmax(0,1fr)}q-gal.mos figure:first-child{grid-column:auto;grid-row:auto;aspect-ratio:16/9}q-gal.mos figure:not(:first-child){aspect-ratio:auto;display:grid;grid-template-columns:128px minmax(0,1fr);align-items:center;background:var(--bg,#fff)}'+
'q-gal.mos figure:not(:first-child) .qv-m{position:relative;height:80px}q-gal.mos figure:not(:first-child) figcaption{position:static;background:none;color:var(--ink,inherit);font-size:14.5px;line-height:1.5;padding:8px 14px}}'+
/* عرض متتابع داخل الصورة الرئيسية، يبدأ ويتوقف بالضغط عليها */
'q-gal.mos .ms{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .7s ease}q-gal.mos .ms.on{opacity:1}q-gal.mos figure:first-child figcaption{z-index:1}'+
'q-gal.mos .mb{position:absolute;inset:0;z-index:2;width:100%;height:100%;border:0;padding:0;background:none;cursor:pointer;border-radius:inherit;font-family:inherit}q-gal.mos .mb:focus-visible,q-gal.mos .mz:focus-visible{outline:3px solid #e0b765;outline-offset:-3px}'+
'q-gal.mos .mb span{position:absolute;top:8px;right:8px;display:flex;align-items:center;gap:6px;height:30px;padding:0 12px;border-radius:999px;background:rgba(0,0,0,.6);color:#fff;font-size:12.5px;font-weight:700}q-gal.mos .mb svg{width:11px;height:11px;fill:currentColor}'+
'q-gal.mos .mz{position:absolute;top:3px;left:3px;z-index:3;width:40px;height:40px;border:0;padding:0;background:none;color:#fff;cursor:pointer;display:grid;place-items:center}q-gal.mos .mz i{width:30px;height:30px;border-radius:50%;background:rgba(0,0,0,.6);display:grid;place-items:center;font-style:normal;font-size:15px;line-height:1}'+
'q-gal.mos figure.now{box-shadow:0 0 0 3px var(--rc,#0f4c4a)}'+
'@media(prefers-reduced-motion:reduce){q-gal figure,q-gal.mos .qv-m,q-gal.mos .ms{transition:none}}';
document.head.appendChild(css);

function gal(list,cls,k){
  list=(list||[]).filter(function(p){return p&&p.src});if(!list.length)return null;
  var g=document.createElement('q-gal');if(cls)g.className=cls;g.setAttribute('data-k',k);g.setAttribute('data-cms-ui','');g.setAttribute('data-sig',list.map(function(p){return p.img+'~'+(p.cap||'')+'~'+(p.fit||'')}).join('|'));
  var F=window.qView?window.qView.fig:function(p,on){return '<figure class="'+(on?'on':'')+'"><img src="'+E(p.src)+'" alt="'+E(p.cap||'')+'" loading="lazy" decoding="async">'+(p.cap?'<figcaption>'+E(p.cap)+'</figcaption>':'')+'</figure>'};
  if(cls==='mos'&&list.length>2&&window.qView){
    g.innerHTML=list.map(function(p){return F({src:p.src,cap:p.cap,fit:'cover'},1)}).join('');
    [].forEach.call(g.children,function(f,i){if(!i)return;f.tabIndex=0;f.setAttribute('role','button');f.setAttribute('aria-label',(list[i].cap||'صورة')+'، تكبير');
      f.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();g.__stop();window.qView.open(list,i)});
      f.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();g.__stop();window.qView.open(list,i)}})});
    slides(g,list);return g}
  if(cls==='mos')g.className='';
  g.innerHTML=list.map(function(p,i){return F(p,!i)}).join('')+
    (list.length>1?'<q-dots>'+list.map(function(_,i){return '<i class="'+(i?'':'on')+'"></i>'}).join('')+'</q-dots>':'')+'<span class="qv-zoom" aria-hidden="true">⤢</span>';
  g.__i=0;g.tabIndex=0;g.setAttribute('role','button');g.setAttribute('aria-label',list.length>1?'عرض الصورة مكبّرة، وEnter للصورة التالية':'عرض الصورة مكبّرة');
  g.__list=list;g.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();if(window.qView)window.qView.open(g.__list,g.__i);else if(g.__next)g.__next()});
  if(list.length>1){g.__next=function(){show(g,g.__i+1);g.__hold=1};GALS.add(g)}
  return g;
}
/* الضغط على الصورة الرئيسية يعرض بقية الصور مكانها كل MSEC ثوانٍ، والضغط مرة ثانية يوقفها على الصورة المعروضة، ثم يكمل منها */
var MSEC=3;
function slides(g,list){
  var f=g.children[0],n=list.length-1,cap=f.querySelector('figcaption'),t=null,cur=0,imgs=null;
  if(!cap){cap=document.createElement('figcaption');cap.hidden=true;f.appendChild(cap)}
  var b=document.createElement('button'),z=document.createElement('button');
  b.type=z.type='button';b.className='mb';z.className='mz';z.setAttribute('aria-label','تكبير الصورة');z.innerHTML='<i aria-hidden="true">⤢</i>';
  f.appendChild(b);f.appendChild(z);
  function draw(){
    var c=list[cur].cap||'';cap.textContent=c;cap.hidden=!c;
    if(imgs)imgs.forEach(function(m,i){m.classList.toggle('on',i+1===cur)});
    [].forEach.call(g.children,function(x,i){x.classList.toggle('now',!!cur&&i===cur)});
    b.setAttribute('aria-label',t?'إيقاف عرض الصور':cur?'متابعة عرض الصور':'عرض صور المنطقة بالتتابع');
    b.innerHTML='<span aria-hidden="true"><svg viewBox="0 0 10 10"><path d="'+(t?'M1 0h3v10H1zM6 0h3v10H6z':'M1 0l9 5-9 5z')+'"/></svg>'+(cur?'<bdi dir="ltr">'+cur+' / '+n+'</bdi>':'عرض الصور')+'</span>';
  }
  function stop(){clearInterval(t);t=null;draw()}
  function play(){
    if(!imgs){imgs=list.slice(1).map(function(p){var m=document.createElement('img');m.className='ms';m.alt='';m.src=p.src;f.insertBefore(m,cap);return m});void f.offsetWidth}
    t=setInterval(function(){if(!g.isConnected){stop();return}cur=cur%n+1;draw()},MSEC*1000);cur=cur%n+1;draw();
  }
  g.__stop=stop;
  b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();if(t)stop();else play()});
  z.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var i=cur;stop();window.qView.open(list,i)});
  draw();
}
function show(g,i){var f=g.querySelectorAll('figure'),d=g.querySelectorAll('q-dots i');g.__i=(i+f.length)%f.length;
  f.forEach(function(x,k){x.classList.toggle('on',k===g.__i)});d.forEach(function(x,k){x.classList.toggle('on',k===g.__i)})}
function restart(){clearInterval(tick);if(RM)return;tick=setInterval(function(){GALS.forEach(function(g){if(!g.isConnected){GALS.delete(g);return}if(g.__hold){g.__hold=0;return}show(g,g.__i+1)})},SEC*1000)}

/* ---------- القطع: الأقسام والبطاقات ---------- */
function sections(){return [].slice.call(document.querySelectorAll('section[id]')).filter(function(s){return s.querySelector('h2')})}
function secTitle(s){var h=s.querySelector('h2'),a=document.querySelector('nav a[href="#'+s.id+'"]'),k=s.querySelector('.kick'),n=(a&&a.textContent.trim())||(k&&k.textContent.trim())||'';return n+(n&&h?' · ':'')+(h?h.textContent.trim():s.id)}
function head(s){return s.querySelector(':scope > .wrap.center')||(s.querySelector('h2')||{}).parentElement}
function own(el){var c=el.cloneNode(true);c.querySelectorAll('q-gal,svg,[data-cms-ui]').forEach(function(x){x.remove()});return c}
function label(el){
  var c=own(el),h=c.querySelector('h3,h4');
  var b=c.querySelector('b,strong,q');
  var t=(h&&h.textContent)||(b&&b.textContent.trim().length>2&&b.textContent)||c.textContent;
  return t.replace(/\s+/g,' ').trim().slice(0,60);
}
function cardKey(el){var s=el.closest('section[id]');return s?s.id+'|'+label(el):null}
/* كل بطاقات الصفحة: [{el,key,label,sec}] */
function cards(){
  var out=[],seen=new Set();
  CARDS.forEach(function(sel){document.querySelectorAll(sel).forEach(function(el){if(seen.has(el)||el.closest('[data-cms-ui]'))return;seen.add(el);var k=cardKey(el);if(k)out.push({el:el,key:k,label:label(el),sec:k.split('|')[0]})})});
  return out;
}
/* بطاقات «افتراضية» تتغير بحسب الاختيار (مثل لوحة رحلة اللؤلؤة) */
function virtKey(sel,v,el){var s=el.closest('section[id]'),t=document.querySelector(v.key);return s&&t?s.id+'|'+t.textContent.replace(/\s+/g,' ').trim().slice(0,60):null}
function virtList(){
  var out=[];Object.keys(VIRT).forEach(function(sel){var v=VIRT[sel],el=document.querySelector(sel);if(!el)return;var s=el.closest('section[id]');if(!s)return;
    var seen={};(v.names?v.names.map(function(n){return {textContent:n}}):[].slice.call(document.querySelectorAll(v.list))).forEach(function(b){var t=b.textContent.replace(/\s+/g,' ').trim().slice(0,60);if(!t||seen[t])return;seen[t]=1;out.push({key:s.id+'|'+t,label:t,sec:s.id,virt:1})})});
  return out;
}

function place(el,g,before){
  var old=el.querySelector(':scope > q-gal, :scope > .bd > q-gal');
  if(!g){if(old){old.remove();el.classList.remove('has-qg')}return}
  if(old&&old.getAttribute('data-k')===g.getAttribute('data-k')&&old.getAttribute('data-sig')===g.getAttribute('data-sig'))return;
  if(old)old.remove();
  var tgt=el;if(el.tagName==='DETAILS')tgt=el.querySelector('.bd')||el;
  var ref=before?el.querySelector(before):null;
  if(ref&&ref.parentElement===el)el.insertBefore(g,ref);else if(tgt===el&&el.tagName==='DETAILS'){var sm=el.querySelector('summary');sm.after(g)}else tgt.insertBefore(g,tgt.firstChild);
  el.classList.add('has-qg');
}
var busy=0;
function paint(){
  busy++;
  try{
    sections().forEach(function(s){var h=head(s);if(!h)return;
      var old=s.querySelector(':scope > .qp-band');var g=gal(SP[s.id],'big','sec:'+s.id);
      if(!g){if(old)old.remove()}else{if(old&&old.firstChild&&old.firstChild.getAttribute('data-sig')===g.getAttribute('data-sig'))return;
        if(!old){old=document.createElement('div');old.className='wrap qp-band';old.setAttribute('data-cms-ui','');h.after(old)}old.innerHTML='';old.appendChild(g)}
      if(!h.querySelector('.qp-admin')){var b=document.createElement('button');b.type='button';b.className='qp-admin';b.setAttribute('data-admin-only','');b.setAttribute('data-cms-ui','');b.textContent='⚙ إدارة صور هذا القسم';b.onclick=function(){openPhotosAdmin(s.id)};h.appendChild(b)}
    });
    cards().forEach(function(c){var g=gal(CP[c.key],'','card:'+c.key);var cur=c.el.querySelector(':scope > q-gal, :scope > .bd > q-gal');if(!g&&!cur)return;place(c.el,g)});
    Object.keys(VIRT).forEach(function(sel){var el=document.querySelector(sel);if(!el)return;var k=virtKey(sel,VIRT[sel],el);var g=k?gal(CP[k],VIRT[sel].layout||'','card:'+k):null;var cur=el.querySelector(':scope > q-gal');if(!g&&!cur)return;place(el,g,VIRT[sel].before)});
    restart();
  }finally{setTimeout(function(){busy--},0)}
}
var pt=null;new MutationObserver(function(rs){if(busy)return;if(rs.every(function(r){return r.target.closest&&r.target.closest('q-gal,.qp-band,#phA')}))return;clearTimeout(pt);pt=setTimeout(paint,120)}).observe(document.body,{childList:true,subtree:true,characterData:true});

/* Enter: الصورة التالية */
document.addEventListener('keydown',function(e){
  if(e.key!=='Enter'||e.altKey||e.ctrlKey||e.metaKey)return;
  var a=document.activeElement;
  if(a&&a.__next){e.preventDefault();a.__next();return}
  if(a&&(/^(INPUT|TEXTAREA|SELECT|BUTTON|A|SUMMARY)$/.test(a.tagName)||a.isContentEditable||(a.closest&&a.closest('[data-cms-ui],#phA'))))return;
  var H=innerHeight,W=innerWidth,best=null,bv=0;
  GALS.forEach(function(g){if(!g.isConnected)return;var r=g.getBoundingClientRect(),v=Math.max(0,Math.min(r.bottom,H)-Math.max(r.top,0))*Math.max(0,Math.min(r.right,W)-Math.max(r.left,0));if(v>bv){bv=v;best=g}});
  if(best){e.preventDefault();best.__next()}
});

/* ---------- التحميل ---------- */
function imgURL(id){if(String(id).charAt(0)==='@')return Promise.resolve(BASE+String(id).slice(1)+'?v=20261229c');return cache[id]||(cache[id]=fetch(FS+'images/'+encodeURIComponent(id)).then(function(r){return r.ok?r.json():null}).then(function(d){return d&&d.fields&&d.fields.data?d.fields.data.stringValue:''}).catch(function(){return ''}))}
function resolve(list){return Promise.all((list||[]).map(function(p){return p.src?Promise.resolve(p):imgURL(p.img).then(function(u){return {img:p.img,cap:p.cap||'',fit:p.fit||'',src:u}})}))}
function apply(cfg){
  cfg=seed(cfg||{});if(+cfg.sec>=2)SEC=+cfg.sec;
  var sp={},cp={},jobs=[];
  Object.keys(cfg.sp||{}).forEach(function(k){jobs.push(resolve(cfg.sp[k]).then(function(l){sp[k]=l}))});
  Object.keys(cfg.cp||{}).forEach(function(k){jobs.push(resolve(cfg.cp[k]).then(function(l){cp[k]=l}))});
  return Promise.all(jobs).then(function(){SP=sp;CP=cp;paint()});
}
window.__pagePhotos={site:SITE,doc:DOC,get:function(){return {sec:SEC,sp:SP,cp:CP}},set:apply,seed:seed,imgURL:imgURL,sections:function(){return sections().map(function(s){return {id:s.id,title:secTitle(s)}})},
  cards:function(id){var l=cards().filter(function(c){return c.sec===id}).map(function(c){return {key:c.key,label:c.label}});virtList().forEach(function(v){if(v.sec===id)l.push(v)});var seen={};return l.filter(function(c){if(seen[c.key])return false;seen[c.key]=1;return true})}};
window.openPhotosAdmin=function(id){
  var go=function(){window.__photosAdmin&&window.__photosAdmin(id)};
  if(window.__photosAdmin)return go();
  var x=document.createElement('script');x.src=BASE+'photos-admin.js?v='+Math.floor(Date.now()/60000);x.onload=go;document.head.appendChild(x);
};
function buttons(){sections().forEach(function(s){var h=head(s);if(!h||h.querySelector('.qp-admin'))return;var b=document.createElement('button');b.type='button';b.className='qp-admin';b.setAttribute('data-admin-only','');b.setAttribute('data-cms-ui','');b.textContent='⚙ إدارة صور هذا القسم';b.onclick=function(){openPhotosAdmin(s.id)};h.appendChild(b)})}
buttons(); /* قبل cms.js حتى يتعرّف على أزرار المدير */
function boot(){paint();fetch(FS+'pages/'+DOC).then(function(r){return r.ok?r.json():null}).then(function(d){var s=d&&d.fields&&d.fields.data&&d.fields.data.stringValue;if(s)return apply(JSON.parse(s))}).catch(function(){});
  var m=location.search.match(/[?&]admin=photos(?::|%3A)?([\w-]*)/);if(m)setTimeout(function(){openPhotosAdmin(m[1]||'')},500)}
if(document.readyState==='complete')boot();else addEventListener('load',boot);
})();
