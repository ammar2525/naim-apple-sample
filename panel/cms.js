/* محرك ربط الصفحات بلوحة تحكم مواقع النعيم (نسخة Firebase)
   - في الوضع العادي: يقرأ التعديلات المعتمدة للصفحة من قاعدة بيانات Firebase ويطبقها.
   - داخل معاينة لوحة التحكم: يستقبل المسودة من اللوحة ويعرضها، ويرسل قائمة العناصر والألوان.
   الاستخدام: <script src="https://ammar2525.github.io/naim-panel/naim-cms.js" data-site="رمز الصفحة"></script> */
(function(){
  var PROJECT='naim-panel';
  var S=document.currentScript;
  var SITE=(S&&S.getAttribute('data-site'))||'unknown';
  // صفحة واحدة تعرض عدة سجلات (مثل صفحة العائلة ?f=): لكل سجل تعديلاته الخاصة
  var PARAM=S&&S.getAttribute('data-site-param');
  if(PARAM){var pv=new URLSearchParams(location.search).get(PARAM)||'';SITE=SITE+'-'+hid(pv)}
  function hid(x){var h=5381;for(var i=0;i<x.length;i++)h=((h*33)^x.charCodeAt(i))>>>0;return h.toString(36)}
  // سياق النص (أي نافذة أو قسم هو فيه): حتى لا يغيّر تعديلُ فقرةٍ فقرةً مطابقة لها في نافذة أخرى
  function ctxOf(el){if(!el.closest)return '';var c=el.closest('[data-cms-ctx]');if(c)return c.getAttribute('data-cms-ctx');var i=el.closest('[id]:not(html):not(body)');return i?'#'+i.id:''}
  // تعديلات قديمة حُفظت قبل إضافة السياق، وتخص نافذة واحدة فقط
  var PINS={naim:{'p:dbz6sbb':'read:about','p:d1sx2zzx':'read:about','p:dipzwej':'read:about','p:d3wwdbz':'read:about'}};
  function legacyOk(lk,el){var p=(PINS[SITE]||{})[lk];return !p||ctxOf(el)===p}
  var EDIT=window.name==='cms-preview';
  var SEL='h1,h2,h3,h4,h5,h6,p,li,blockquote,figcaption,dt,dd,th,td,summary,a,button';
  var ready=false,queued=null,byTag={},keyOf=new Map(),vars=[],touched=new Map(),addNodes={},missing=[],pick=true,selKey=null;
  // نصوص تظهر بعد التحميل (نوافذ «اقرأ المزيد» والمراحل والتبويبات): مفاتيحها من نصها الأصلي
  var cur={},staticAll=[],dynKeyOf=new WeakMap(),dynEls={},dynItems={},dynOrder=[],selfMut=0;
  function isDyn(k){return /^[a-z0-9]+:d/.test(k||'')}
  function known(el){return keyOf.has(el)||dynKeyOf.has(el)}
  function dynLive(k){var a=(dynEls[k]||[]).filter(function(e){return e.isConnected});dynEls[k]=a;return a}

  var st=document.createElement('style');
  st.textContent='.cms-del{opacity:.35!important;outline:2px dashed #c0392b!important;outline-offset:2px}'+
    '.cms-sel{outline:3px solid #2563eb!important;outline-offset:3px!important}'+
    '.cms-hov{outline:2px dashed rgba(37,99,235,.6)!important;outline-offset:2px;cursor:pointer!important}'+
    'html.cms-edit .cms-add{outline:2px dashed #16a34a;outline-offset:2px}';
  document.head.appendChild(st);

  function fp(el){if(el.tagName==='IMG')return ('صورة: '+(el.getAttribute('alt')||(el.getAttribute('src')||'').split('/').pop()||'')).slice(0,60);return (el.textContent||'').replace(/\s+/g,' ').trim().slice(0,60)}
  // الصور المرفوعة من اللوحة محفوظة في قاعدة البيانات (images/رقم)
  var IMG={};
  function loadImg(id){if(!IMG[id])IMG[id]=fetch('https://firestore.googleapis.com/v1/projects/'+PROJECT+'/databases/(default)/documents/images/'+encodeURIComponent(id)).then(function(r){return r.ok?r.json():null}).then(function(d){return d&&d.fields&&d.fields.data?d.fields.data.stringValue:''}).catch(function(){return ''});return IMG[id]}
  function putImg(el,id,alt){loadImg(id).then(function(u){if(!u)return;if(el.tagName==='IMG'){el.src=u;el.removeAttribute('srcset')}else{if(el.tagName==='FIGURE'){var old=el.querySelector('img');if(old)old.remove()}else el.textContent='';var im=document.createElement('img');im.src=u;im.alt=alt||'';im.style.cssText='display:block;max-width:100%;height:auto;margin:0 auto';if(el.tagName==='FIGURE')el.insertBefore(im,el.firstChild);else el.appendChild(im)}})}
  function isColor(v){v=(v||'').trim();if(!v)return false;if(/light-dark\(/.test(v))return true;try{return CSS.supports('color',v)}catch(e){return false}}
  function toHex(rgb){var m=(rgb||'').match(/\d+(\.\d+)?/g);if(!m||m.length<3)return null;return '#'+m.slice(0,3).map(function(n){return ('0'+Math.round(+n).toString(16)).slice(-2)}).join('')}

  function buildIndex(){
    byTag={};keyOf=new Map();
    var all=[].slice.call(document.body.querySelectorAll(SEL)).filter(function(el){
      if(el.closest('#cms-fab,[data-cms-ui],script,style,noscript,template'))return false;
      if(!fp(el))return false;
      return !el.querySelector(SEL); // العناصر النهائية فقط
    });
    all.forEach(function(el){var t=el.tagName.toLowerCase();(byTag[t]=byTag[t]||[]).push(el);keyOf.set(el,t+':'+(byTag[t].length-1))});
    // نصوص داخل div و span و b و small وغيرها لا تغطيها العناصر السابقة: نضيف حاويتها المباشرة
    var extra=[],seen=new Set(),tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),tn;
    while((tn=tw.nextNode())){
      if(tn.textContent.replace(/\s+/g,'').length<2)continue;
      var pe=tn.parentElement;if(!pe||pe===document.body||seen.has(pe))continue;
      if(pe.closest('#cms-fab,[data-cms-ui],script,style,noscript,template,svg'))continue;
      var q=pe,inside=false;while(q){if(keyOf.has(q)){inside=true;break}q=q.parentElement}
      if(inside)continue;seen.add(pe);extra.push(pe);
    }
    extra.forEach(function(el){var t=el.tagName.toLowerCase();(byTag[t]=byTag[t]||[]).push(el);keyOf.set(el,t+':'+(byTag[t].length-1))});
    var imgs=[].slice.call(document.body.querySelectorAll('img')).filter(function(el){return !el.closest('#cms-fab,[data-cms-ui],noscript,template')&&!el.closest('[data-cms-key]')});
    imgs.forEach(function(el){(byTag.img=byTag.img||[]).push(el);keyOf.set(el,'img:'+(byTag.img.length-1))});
    all=all.concat(extra,imgs).sort(function(a,b){return a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1});
    // ألوان الموقع من متغيرات CSS
    var names={};
    [].forEach.call(document.styleSheets,function(sh){var rules;try{rules=sh.cssRules}catch(e){return}
      (function walk(rs){[].forEach.call(rs||[],function(r){
        if(r.cssRules&&!r.style){walk(r.cssRules);return}
        if(!r.style||!r.selectorText||!/:root|html|body/.test(r.selectorText))return;
        for(var i=0;i<r.style.length;i++){var n=r.style[i];if(n.indexOf('--')===0&&isColor(r.style.getPropertyValue(n)))names[n]=1}
      })})(rules)});
    var probe=document.createElement('span');probe.style.display='none';document.body.appendChild(probe);
    var rootCS=getComputedStyle(document.documentElement);
    vars=Object.keys(names).filter(function(n){return rootCS.getPropertyValue(n).trim()}).slice(0,30).map(function(n){probe.style.color='var('+n+')';return {n:n,hex:toHex(getComputedStyle(probe).color)}}).filter(function(v){return v.hex});
    probe.remove();
    return all;
  }
  function find(key,o){
    if(isDyn(key))return dynLive(key)[0]||null;
    var p=key.split(':'),list=byTag[p[0]]||[],el=list[+p[1]];
    if(el&&(!o||fp(el)===o))return el;
    if(o){for(var i=0;i<list.length;i++){if(fp(list[i])===o)return list[i]}}
    return null;
  }
  function remember(el){if(!touched.has(el))touched.set(el,{html:el.innerHTML,css:el.style.cssText,src:el.tagName==='IMG'?el.getAttribute('src'):null,srcset:el.tagName==='IMG'?el.getAttribute('srcset'):null})}
  function reset(){
    touched.forEach(function(v,el){if(el.tagName==='IMG'){if(v.src!==null)el.setAttribute('src',v.src);if(v.srcset!==null)el.setAttribute('srcset',v.srcset)}else el.innerHTML=v.html;el.style.cssText=v.css;el.classList.remove('cms-del')});
    touched.clear();
    Object.keys(addNodes).forEach(function(k){addNodes[k].remove()});addNodes={};
    vars.forEach(function(v){document.documentElement.style.removeProperty(v.n)});
    document.body.style.zoom='';missing=[];
  }
  var FONTS={q:'Qomra,Tahoma,sans-serif',t:'Tahoma,sans-serif',a:'Arial,sans-serif',n:'"Times New Roman",serif',k:'"Traditional Arabic","Times New Roman",serif',c:'"Courier New",monospace'};
  function okColor(v){return typeof v==='string'&&/^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\)|transparent)$/i.test(v.trim())}
  function styleIt(el,e){if(e.fs)el.style.fontSize=(+e.fs)+'px';if(okColor(e.c))el.style.color=e.c;if(okColor(e.bg)){el.style.background=e.bg;if(!el.style.borderRadius)el.style.borderRadius='6px';if(!el.style.padding)el.style.padding='2px 6px'}if(e.fw)el.style.fontWeight=String(e.fw).replace(/[^\d\w]/g,'');if(/^(right|left|center|justify)$/.test(e.ta||''))el.style.textAlign=e.ta;
    if(e.fi)el.style.fontStyle='italic';if(/^(underline|line-through)$/.test(e.td||''))el.style.textDecoration=e.td;if(e.lh)el.style.lineHeight=String(+e.lh||'');if(e.pi)el.style.paddingInlineStart=(+e.pi)+'px';if(FONTS[e.ff])el.style.fontFamily=FONTS[e.ff];if(okColor(e.bd)){el.style.border='1.5px solid '+e.bd;if(!el.style.borderRadius)el.style.borderRadius='8px';if(!el.style.padding)el.style.padding='6px 10px'}}
  // نص منسّق (عريض، مائل، ألوان، قوائم…): يُسمح فقط بوسوم وأنماط آمنة
  var OKTAG={B:1,STRONG:1,I:1,EM:1,U:1,S:1,STRIKE:1,SUB:1,SUP:1,BR:1,SPAN:1,FONT:1,MARK:1,UL:1,OL:1,LI:1,DIV:1,P:1},OKCSS=['color','background-color','font-size','font-weight','font-style','text-decoration','text-decoration-line'];
  function clean(html){var d=new DOMParser().parseFromString('<div>'+String(html||'')+'</div>','text/html').body.firstChild;
    (function walk(n){[].slice.call(n.childNodes).forEach(function(c){if(c.nodeType===3)return;if(c.nodeType!==1||!OKTAG[c.tagName]){if(c.nodeType===1&&!/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|TEMPLATE)$/.test(c.tagName)){walk(c);while(c.firstChild)c.parentNode.insertBefore(c.firstChild,c)}c.remove();return}
      var keep=[];if(c.tagName==='FONT'&&okColor(c.getAttribute('color')||''))keep.push('color:'+c.getAttribute('color'));
      if(c.style)OKCSS.forEach(function(k){var v=c.style.getPropertyValue(k);if(!v)return;if((k==='color'||k==='background-color')&&!okColor(v))return;if(k==='font-size'&&!/^\d+(\.\d+)?(px|em|%)$/.test(v))return;keep.push(k+':'+v.replace(/[;"<>]/g,''))});
      [].slice.call(c.attributes).forEach(function(a){c.removeAttribute(a.name)});if(keep.length)c.setAttribute('style',keep.join(';'));walk(c)})})(d);
    return d.innerHTML}
  function setText(el,e){if(typeof e.h==='string')el.innerHTML=clean(e.h);else if(typeof e.t==='string')el.textContent=e.t}
  var TAGS={p:1,h2:1,h3:1,h4:1,li:1,blockquote:1};
  // بطاقة فيها أجزاء منسّقة (منطقة، اسم، نبذة): لا يُستبدل نصها كله حتى لا تضيع التنسيقات
  function structured(el){return /^(BUTTON|A)$/.test(el.tagName)&&!!el.querySelector('b,strong,em,small,span,i,img,svg')&&[].some.call(el.children,function(c){return (c.textContent||'').trim().length>0})}
  function editEl(el,e){
    remember(el);if((typeof e.t==='string'||typeof e.h==='string')&&el.tagName!=='IMG'&&!structured(el))setText(el,e);if(e.img)putImg(el,e.img,e.o);styleIt(el,e);
    if(e.del){if(EDIT||document.documentElement.classList.contains('cms-inline'))el.classList.add('cms-del');else el.style.display='none'}}
  function addAfter(id,a,anchor){
    var isImg=a.tag==='img'&&a.img,tag=isImg?'figure':(TAGS[a.tag]?a.tag:'p'),n=document.createElement(tag);
    if(!isImg&&anchor.tagName.toLowerCase()===tag&&anchor.className)n.className=anchor.className;
    n.classList.add('cms-add');n.setAttribute('data-cms-key','add:'+id);
    if(isImg){n.style.margin='12px 0';putImg(n,a.img,a.t||'');if(a.t){var fc=document.createElement('figcaption');fc.textContent=a.t;fc.style.cssText='text-align:center;font-size:.9em;opacity:.8';n.appendChild(fc)}}else setText(n,{t:a.t||'',h:a.h});styleIt(n,a);
    if(addNodes[id]&&addNodes[id]!==n)addNodes[id].remove();
    anchor.after(n);addNodes[id]=n;return n}
  // تطبيق التعديلات على عنصر ظهر بعد التحميل
  function applyDyn(el,k){
    var E=cur.edits||{},A=cur.adds||{},lk=el.__cmsLegacy,e=(lk===k&&E[k]&&!legacyOk(k,el))?null:E[k];
    if(!e&&lk&&lk!==k&&E[lk]&&legacyOk(lk,el))e=E[lk];
    if(!e){ // عنصر أُعيد رسمه بعد التحميل: يأخذ تعديله المحفوظ بمفتاحه الأصلي إن اختفى العنصر الأصلي
      var o=fp(el);Object.keys(E).some(function(x){if(isDyn(x)||!E[x]||E[x].o!==o)return false;var p=x.split(':'),old=(byTag[p[0]]||[])[+p[1]];if(old&&old.isConnected)return false;e=E[x];return true})}
    if(e)editEl(el,e);
    Object.keys(A).forEach(function(id){var a=A[id];if(!a)return;var after=a.after||'';
      if(after===k||(lk&&lk!==k&&after===lk&&legacyOk(lk,el)&&!Object.keys(A).some(function(j){return A[j]&&A[j].after===k}))){var n=addAfter(id,a,el);Object.keys(A).filter(function(j){return A[j]&&A[j].after==='add:'+id}).forEach(function(j){addAfter(j,A[j],n)})}})}
  function apply(data){
    if(!ready){queued=data||{};return}
    selfMut++;reset();data=data||{};
    cur=data;
    var E=data.edits||{},A=data.adds||{},pre={};
    Object.keys(A).forEach(function(id){var a=A[id];if(a&&(a.after||'').indexOf('add:')!==0)pre[id]=find(a.after||'',a.o)});
    var els={};Object.keys(E).forEach(function(k){els[k]=isDyn(k)?dynLive(k):find(k,(E[k]||{}).o)});
    Object.keys(E).forEach(function(k){var e=E[k]||{},el=els[k];
      if(isDyn(k)){el.forEach(function(x){var own=dynKeyOf.get(x);if(own!==k&&E[own])return;if(x.__cmsLegacy===k&&!legacyOk(k,x))return;editEl(x,e)});return}
      if(!el){missing.push(k);return}
      editEl(el,e)});
    Object.keys(A).map(function(id){return [id,A[id]]}).filter(function(x){return x[1]}).sort(function(a,b){return (a[1].at||0)-(b[1].at||0)}).forEach(function(x){
      var id=x[0],a=x[1],anchor=(a.after||'').indexOf('add:')===0?addNodes[a.after.slice(4)]:pre[id];
      if(!anchor){if(!isDyn(a.after||'')&&!(((a.after||'').indexOf('add:')===0)&&isDyn((A[a.after.slice(4)]||{}).after||'')))missing.push('add:'+id);return}
      addAfter(id,a,anchor)});
    var V=data.vars||{};
    Object.keys(V).forEach(function(n){if(/^--[\w-]+$/.test(n)&&isColor(V[n]))document.documentElement.style.setProperty(n,V[n])});
    if(data.zoom&&+data.zoom!==1)document.body.style.zoom=String(+data.zoom);
    setTimeout(function(){selfMut--},0);
    if(EDIT){mark(selKey);post({type:'cms:applied',missing:missing})}
  }
  function post(m){m.site=SITE;try{window.parent.postMessage(m,'*')}catch(e){}}
  function elFor(key){if(!key)return null;if(key.indexOf('add:')===0)return addNodes[key.slice(4)]||null;return find(key)}
  function mark(key){
    [].forEach.call(document.querySelectorAll('.cms-sel'),function(x){x.classList.remove('cms-sel')});
    selKey=key;var el=elFor(key);if(el){el.classList.add('cms-sel');return el}
  }
  function candidate(t){
    while(t&&t!==document.body){if(t.getAttribute&&t.getAttribute('data-cms-key'))return t;if(known(t))return t;t=t.parentElement}
    return null;
  }
  function itemOf(el,k){var full=(el.textContent||'').replace(/\s+/g,' ').trim();var gEl=el.closest('[data-g]');return {k:k,tag:k.split(':')[0],o:fp(el),x:full.slice(0,160),full:full.slice(0,20000),g:gEl?gEl.getAttribute('data-g'):'',hd:el.closest('header,nav,footer')?1:0,ent:(function(){var c=el.closest('.ec[data-i]');return c?c.getAttribute('data-i')+','+c.getAttribute('data-j'):''})()}}
  function postIndex(){post({type:'cms:index',v:2,title:document.title,vars:vars,items:staticAll.concat(dynOrder.map(function(k){return dynItems[k]}))})}
  // جمع العناصر النصية الجديدة بنفس قواعد الفهرس
  function collect(root){
    var out=[],outSet=new Set();if(!root||root.nodeType!==1||!root.isConnected)return out;
    if(root.closest('#cms-fab,[data-cms-ui],script,style,noscript,template,svg,[data-cms-key]'))return out;
    var list=[].slice.call(root.querySelectorAll(SEL));if(root.matches(SEL))list.unshift(root);
    list.forEach(function(el){if(known(el)||el.closest('#cms-fab,[data-cms-ui],script,style,noscript,template,[data-cms-key]')||!fp(el)||el.querySelector(SEL)||structured(el))return;out.push(el);outSet.add(el)});
    var tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),tn,seen=new Set();
    while((tn=tw.nextNode())){
      if(tn.textContent.replace(/\s+/g,'').length<2)continue;
      var pe=tn.parentElement;if(!pe||pe===document.body||seen.has(pe))continue;seen.add(pe);
      if(pe.closest('#cms-fab,[data-cms-ui],script,style,noscript,template,svg,[data-cms-key]'))continue;
      var q=pe,inside=false;while(q){if(known(q)||outSet.has(q)){inside=true;break}q=q.parentElement}
      if(!inside){out.push(pe);outSet.add(pe)}
    }
    return out.filter(function(el){return /[\u0600-\u06FFA-Za-z]/.test(el.textContent||'')});
  }
  var pend=new Set(),pendT=null,idxT=null;
  function flush(){pendT=null;var roots=Array.from(pend);pend.clear();var added=false;selfMut++;
    try{roots.forEach(function(r){collect(r).forEach(function(el){if(known(el))return;
      var full=(el.textContent||'').replace(/\s+/g,' ').trim(),tg=el.tagName.toLowerCase(),lk=tg+':d'+hid(full.slice(0,4000)),cx=ctxOf(el),k=cx?tg+':d'+hid(cx+'|'+full.slice(0,4000)):lk;
      el.__cmsLegacy=lk;dynKeyOf.set(el,k);(dynEls[k]=dynEls[k]||[]).push(el);if(lk!==k)(dynEls[lk]=dynEls[lk]||[]).push(el);
      if(!dynItems[k]){dynItems[k]=itemOf(el,k);dynOrder.push(k);added=true}
      applyDyn(el,k);
      if(EDIT&&selKey===k)el.classList.add('cms-sel')})})}catch(e){}
    setTimeout(function(){selfMut--},0);
    if(EDIT&&added){clearTimeout(idxT);idxT=setTimeout(postIndex,350)}}
  function watch(){
    new MutationObserver(function(recs){if(selfMut)return;
      recs.forEach(function(r){[].forEach.call(r.addedNodes,function(n){var el=n.nodeType===1?n:n.parentElement;if(el&&!known(el))pend.add(el)});
        if(r.type==='characterData'&&r.target.parentElement&&!known(r.target.parentElement))pend.add(r.target.parentElement)});
      if(pend.size&&!pendT)pendT=setTimeout(flush,60)}).observe(document.body,{childList:true,subtree:true,characterData:true});
  }
  // واجهة صغيرة يستعملها محرر «التعديل المباشر» (inline.js)
  window.__naimCMS={site:SITE,base:(S&&S.getAttribute('data-site'))||'',
    cand:function(t){return candidate(t)},
    keyOf:function(el){return (el.getAttribute&&el.getAttribute('data-cms-key'))||keyOf.get(el)||dynKeyOf.get(el)||null},
    item:function(k){if(!k)return null;if(k.indexOf('add:')===0){var a=(cur.adds||{})[k.slice(4)];return a?{k:k,o:'',full:a.t||'',add:1,tag:a.tag||'p'}:null}
      if(isDyn(k))return dynItems[k]||null;for(var i=0;i<staticAll.length;i++)if(staticAll[i].k===k)return staticAll[i];return null},
    data:function(){return JSON.parse(JSON.stringify(cur||{}))},
    clean:function(h){return clean(h)},fonts:FONTS,styleIt:function(el,e){styleIt(el,e)},
    apply:function(d){apply(d)}};
  function start(){
    var all=buildIndex();ready=true;
    staticAll=all.map(function(el){return itemOf(el,keyOf.get(el))});
    watch();
    if(EDIT){
      document.documentElement.classList.add('cms-edit');
      postIndex();
      document.addEventListener('mouseover',function(e){if(!pick)return;var c=candidate(e.target);[].forEach.call(document.querySelectorAll('.cms-hov'),function(x){if(x!==c)x.classList.remove('cms-hov')});if(c)c.classList.add('cms-hov')},true);
      document.addEventListener('click',function(e){if(!pick)return;var c=candidate(e.target);e.preventDefault();e.stopPropagation();
        if(c){var k=c.getAttribute('data-cms-key')||keyOf.get(c)||dynKeyOf.get(c);mark(k);post({type:'cms:pick',key:k})}},true);
    }
    if(queued!==null){var q=queued;queued=null;apply(q)}
  }
  if(EDIT){
    window.addEventListener('message',function(e){
      if(e.source!==window.parent||!e.data||typeof e.data.type!=='string')return;
      var d=e.data;
      if(d.type==='cms:apply')apply(d.data);
      else if(d.type==='cms:select'){var el=mark(d.key);if(el)el.scrollIntoView({block:'center',behavior:'smooth'})}
      else if(d.type==='cms:img'){if(d.id&&d.url)IMG[d.id]=Promise.resolve(d.url)}
      else if(d.type==='cms:pickmode'){pick=!!d.on;if(!pick)[].forEach.call(document.querySelectorAll('.cms-hov'),function(x){x.classList.remove('cms-hov')})}
    });
  }
  // كثير من الصفحات تبني محتواها بعد التحميل (من ملفات JSON)، فننتظر حتى يهدأ تغيّر الصفحة قبل قراءة عناصرها
  function boot(){
    var t0=Date.now(),last=Date.now();
    var mo=new MutationObserver(function(){last=Date.now()});
    mo.observe(document.body,{childList:true,subtree:true,characterData:true});
    (function wait(){var now=Date.now();
      if((now-last>900&&now-t0>700)||now-t0>8000){mo.disconnect();start();return}
      setTimeout(wait,200)})();
  }
  if(document.readyState==='complete')boot();else window.addEventListener('load',boot);

  // الوضع العادي: قراءة التعديلات المعتمدة من Firebase (قراءة فقط)
  if(!EDIT){
    try{
      fetch('https://firestore.googleapis.com/v1/projects/'+PROJECT+'/databases/(default)/documents/pages/'+encodeURIComponent(SITE))
        .then(function(r){return r.ok?r.json():null})
        .then(function(d){var s=d&&d.fields&&d.fields.data&&d.fields.data.stringValue;if(s)apply(JSON.parse(s))})
        .catch(function(){});
    }catch(e){}
  }
  // عناصر للمدير العام فقط (data-admin-only): مخفية عن الجميع، وتظهر إذا كان المتصفح داخلاً إلى لوحة التحكم بحساب المدير العام
  (function(){
    var st=document.createElement('style');st.textContent='[data-admin-only]{display:none!important}html.naim-admin [data-admin-only]{display:revert!important}';document.head.appendChild(st);
    if(EDIT)return;
    var flag=false;try{flag=localStorage.getItem('naim-panel-editor')==='1'}catch(e){}
    if(!flag)return;
    try{if(sessionStorage.getItem('naim-admin-ok')==='1'){document.documentElement.classList.add('naim-admin');return}}catch(e){}
    function go(){if(!document.querySelector('[data-admin-only]'))return;
      var SDK='https://www.gstatic.com/firebasejs/10.12.2/',CFG={apiKey:"AIzaSyCApBKr89ycWYYsZ9j1c8UIb9cd-FLfo2s",authDomain:"naim-panel.firebaseapp.com",projectId:"naim-panel",storageBucket:"naim-panel.firebasestorage.app",messagingSenderId:"106036533726",appId:"1:106036533726:web:95d7837380b950ae94e54f"};
      function ld(src){return new Promise(function(ok,no){var x=document.createElement('script');x.src=src;x.onload=ok;x.onerror=no;document.head.appendChild(x)})}
      (window.firebase&&window.firebase.firestore?Promise.resolve():ld(SDK+'firebase-app-compat.js').then(function(){return ld(SDK+'firebase-auth-compat.js')}).then(function(){return ld(SDK+'firebase-firestore-compat.js')}))
      .then(function(){if(!firebase.apps.length)firebase.initializeApp(CFG);return new Promise(function(ok){var u=firebase.auth().onAuthStateChanged(function(x){u();ok(x)})})})
      .then(function(u){if(!u)return null;return firebase.firestore().collection('users').doc(u.uid).get()})
      .then(function(d){var p=d&&d.exists?d.data():null;if(p&&p.active&&p.role==='admin'){document.documentElement.classList.add('naim-admin');try{sessionStorage.setItem('naim-admin-ok','1')}catch(e){}}})
      .catch(function(){});
    }
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
  })();
  // زر «تحرير هذه الصفحة»: يظهر فقط في متصفح سبق أن دخل منه مسؤول إلى لوحة التحكم
  if(!EDIT){
    try{
      if(localStorage.getItem('naim-panel-editor')==='1'){
        var base=(S&&S.getAttribute('data-site'))||'';
        var u='https://ammar2525.github.io/naim-panel/?edit='+encodeURIComponent(base)+(PARAM?'&f='+encodeURIComponent(new URLSearchParams(location.search).get(PARAM)||''):'');
        var addBtn=function(){if(document.getElementById('cms-fab'))return;
          var w=document.createElement('div');w.id='cms-fab';w.setAttribute('dir','rtl');
          w.style.cssText='position:fixed;bottom:72px;left:18px;z-index:9999;font:500 14px/1.4 Tahoma,sans-serif';
          var a=document.createElement('button');a.type='button';a.textContent='✎';a.title='تحرير هذه الصفحة';a.setAttribute('aria-label','تحرير هذه الصفحة');a.setAttribute('aria-expanded','false');
          a.style.cssText='width:44px;height:44px;display:grid;place-items:center;background:#0f4c4a;color:#fff;font:700 20px/1 Tahoma,sans-serif;border:0;border-radius:50%;cursor:pointer;box-shadow:0 6px 16px -6px rgba(0,0,0,.5);opacity:.92';
          var m=document.createElement('div');
          m.style.cssText='position:absolute;bottom:52px;left:0;min-width:210px;background:#fff;color:#1d1d1f;border-radius:14px;box-shadow:0 14px 34px -10px rgba(0,0,0,.4);padding:6px;display:none;gap:2px';
          var show=function(v){m.style.display=v?'grid':'none';a.setAttribute('aria-expanded',String(v))};
          var bs='display:block;width:100%;text-align:right;padding:10px 12px;border:0;border-radius:10px;background:none;color:inherit;font:inherit;cursor:pointer;text-decoration:none';
          var b1=document.createElement('button');b1.type='button';b1.textContent='تعديل النصوص هنا مباشرة';b1.style.cssText=bs+';font-weight:700;color:#0f4c4a';
          var b2=document.createElement('a');b2.href=u;b2.textContent='فتح الصفحة في لوحة التحكم';b2.style.cssText=bs;
          [b1,b2].forEach(function(x){x.onmouseenter=function(){x.style.background='#eef5f4'};x.onmouseleave=function(){x.style.background='none'}});
          m.append(b1,b2);w.append(m,a);
          a.onclick=function(){show(m.style.display==='none')};
          document.addEventListener('click',function(e){if(!w.contains(e.target))show(false)});
          
          b1.onclick=function(){show(false);
            if(window.__naimInline){window.__naimInline.open();return}
            var sc=document.createElement('script');sc.src=(S&&S.src?S.src.replace(/cms\.js(\?.*)?$/,'inline.js'):'https://ammar2525.github.io/naim-apple-sample/panel/inline.js')+'?v='+Math.floor(Date.now()/60000);
            sc.onload=function(){window.__naimInline&&window.__naimInline.open()};sc.onerror=function(){alert('تعذّر فتح التعديل المباشر. تأكد من الاتصال بالإنترنت.')};
            document.head.appendChild(sc)};
          document.body.appendChild(w)};
        if(document.body)addBtn();else document.addEventListener('DOMContentLoaded',addBtn);
      }
    }catch(e){}
  }
})();
