/* أدوات مشتركة: الوضع الليلي (الفاتح افتراضياً)، ملء الشاشة، قائمة الجوال، شريط المركز */
(function(){
var S=document.currentScript||document.querySelector('script[data-app]');
var ROOT=(S&&S.dataset.root)||'./',APP=(S&&S.dataset.app)||'',NAV=(S&&S.dataset.nav)||'nav .wrap',LINKS=(S&&S.dataset.links)||'#links',STRIP=S&&S.dataset.strip==='1';
/* عزل مؤقت: ISOLATE=true يمنع الانتقال من مواقع مركز تمكين شباب النعيم إلى موقع مركز النعيم الثقافي والتراثي.
   البيانات تبقى مشتركة عبر لوحة التحكم. لإعادة الروابط: اجعلها false. */
var ISOLATE=true,HERITAGE='https://ammar2525.github.io/naim-apple-sample/';
var APPS=[
 ['hub','مركز تمكين شباب النعيم','tamkeen/index.html','#B8862B'],
 ['qalafa','لجنة القلافة وصناعة السفن','qalafa/index.html','#1b5274'],
 ['zeraa','لجنة الزراعة ودواليب البرهامة','zeraa/index.html','#3f8f3a'],
 ['retirees','ملتقى متقاعدي النعيم','retirees/index.html','#14858b'],
 ['bahar','النعيم الغوص والبحر','bahar/index.html','#2b6c8f'],
 ['heritage','مركز النعيم الثقافي والتراثي',HERITAGE,'#8a5a16']
].filter(function(a){return !(ISOLATE&&a[0]==='heritage')});
function href(a){return /^https?:/.test(a[2])?a[2]:ROOT+a[2]}
var de=document.documentElement;
function setTheme(t){de.dataset.theme=t;try{localStorage.setItem('na-theme',t)}catch(e){}paint()}
if(!de.dataset.theme)de.dataset.theme='light';if(APP)document.addEventListener('DOMContentLoaded',function(){document.body.dataset.app=APP});if(APP&&document.body)document.body.dataset.app=APP;
var I={
 moon:'<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
 sun:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
 fs:'<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
 fsx:'<svg viewBox="0 0 24 24"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>',
 menu:'<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'
};
var tb,fb;
function paint(){if(!tb)return;var d=de.dataset.theme==='dark';tb.innerHTML=d?I.sun:I.moon;tb.setAttribute('aria-label',d?'الوضع النهاري':'الوضع الليلي');tb.title=tb.getAttribute('aria-label');
 if(fb){var f=!!document.fullscreenElement;fb.innerHTML=f?I.fsx:I.fs;fb.setAttribute('aria-label',f?'الخروج من ملء الشاشة':'ملء الشاشة');fb.title=fb.getAttribute('aria-label')}}
function init(){
 var nav=document.querySelector(NAV);if(!nav)return;
 var links=document.querySelector(LINKS);
 var box=document.createElement('div');box.className='suite-tools';
 tb=document.createElement('button');tb.type='button';tb.className='th-b';tb.onclick=function(){setTheme(de.dataset.theme==='dark'?'light':'dark')};
 box.appendChild(tb);
 var canFs=de.requestFullscreen||de.webkitRequestFullscreen;
 if(canFs){fb=document.createElement('button');fb.type='button';fb.className='fs-b';fb.onclick=function(){if(document.fullscreenElement||document.webkitFullscreenElement){(document.exitFullscreen||document.webkitExitFullscreen).call(document)}else{(de.requestFullscreen||de.webkitRequestFullscreen).call(de)}};box.appendChild(fb);document.addEventListener('fullscreenchange',paint)}
 var mb=document.createElement('button');mb.type='button';mb.className='menu-b';mb.innerHTML=I.menu;mb.setAttribute('aria-label','القائمة');box.appendChild(mb);
 nav.appendChild(box);
 if(links)links.classList.add('suite-hide-links');
 // الدرج
 var dr=document.createElement('div');dr.className='suite-drawer';dr.setAttribute('role','dialog');dr.setAttribute('aria-modal','true');dr.setAttribute('aria-label','القائمة');
 var cur=APPS.filter(function(a){return a[0]===APP})[0];
 var secs=links?[].map.call(links.querySelectorAll('a'),function(a){return '<a href="'+a.getAttribute('href')+'">'+a.textContent.trim()+'</a>'}).join(''):'';
 dr.innerHTML='<div class="pn"><div class="hd"><b>'+(cur?cur[1]:'القائمة')+'</b><button type="button" class="x" aria-label="إغلاق">✕</button></div>'+
  (secs?'<h4>أقسام الصفحة</h4><div class="grid">'+secs+'</div>':'')+
  '<h4>تطبيقات المركز</h4><div class="grid apps">'+APPS.map(function(a){return '<a href="'+href(a)+'" class="'+(a[0]===APP?'on':'')+'" style="--c:'+a[3]+'"><i></i>'+a[1]+'</a>'}).join('')+'</div></div>';
 document.body.appendChild(dr);
 function close(){dr.classList.remove('open');document.body.classList.remove('suite-lock')}
 mb.onclick=function(){dr.classList.add('open');document.body.classList.add('suite-lock');setTimeout(function(){dr.querySelector('.x').focus()},200)};
 dr.querySelector('.x').onclick=close;dr.addEventListener('click',function(e){if(e.target===dr||e.target.closest('a'))close()});
 addEventListener('keydown',function(e){if(e.key==='Escape')close()});
 // شريط المركز
 if(STRIP){var st=document.createElement('div');st.className='suite-strip';
  st.innerHTML='<div class="in"><a class="home" href="'+href(APPS[0])+'"><img class="d" src="'+ROOT+'shared/img/symbol-sm.webp" alt=""><img class="n" src="'+ROOT+'shared/img/symbol-sm-night.webp" alt="">مركز تمكين شباب النعيم ولجانه</a><span aria-hidden="true">‹</span><span>'+(cur?cur[1]:'')+'</span><nav class="apps" aria-label="تطبيقات المركز">'+APPS.slice(1).filter(function(a){return a[0]!==APP}).map(function(a){return '<a href="'+href(a)+'">'+a[1]+'</a>'}).join('')+'</nav></div>';
  var n=nav.closest('nav,header')||nav;n.parentNode.insertBefore(st,n)}
 paint();
 backNav(nav);
 if(!isHubPage())enhance();
}
function isHubPage(){return APP==='hub'}
/* لمسات تفاعلية مشتركة لصفحات اللجان: شريط تقدم القراءة وظهور تدريجي للأقسام */
function enhance(){
 var pg=document.createElement('div');pg.className='suite-progress';pg.setAttribute('aria-hidden','true');document.body.appendChild(pg);
 var t=0;function u(){t=0;var h=document.documentElement.scrollHeight-innerHeight;pg.style.transform='scaleX('+(h>0?scrollY/h:0)+')'}
 addEventListener('scroll',function(){if(!t){t=1;requestAnimationFrame(u)}},{passive:true});u();
 if(!('IntersectionObserver' in window))return;
 var els=[].filter.call(document.querySelectorAll('main section > .wrap > *, section > .wrap > *'),function(el){return !el.closest('nav,header,.suite-drawer')&&!el.classList.contains('rv')&&!el.classList.contains('reveal')&&el.getBoundingClientRect().top>innerHeight});
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('suite-in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -6% 0px'});
 els.forEach(function(el){el.classList.add('suite-rv');io.observe(el)});
}
/* الرجوع بين الأبواب: تدريجي (الباب السابق) ومباشر (بداية الصفحة، الرئيسية) */
function backNav(nav){
 var secs=[].filter.call(document.querySelectorAll('section[id]'),function(x){return !x.parentElement.closest('section[id]')&&x.offsetHeight>40});
 if(secs.length<2)return;
 var bar=nav.closest('nav,header')||nav;
 function off(){var r=bar.getBoundingClientRect();return (getComputedStyle(bar).position==='sticky'||getComputedStyle(bar).position==='fixed')?Math.max(0,r.bottom)+8:8}
 function label(sec){if(sec===secs[0])return 'بداية الصفحة';var L=document.querySelector(LINKS),a=L&&L.querySelector('a[href="#'+sec.id+'"]');var t=a&&a.textContent.trim();if(!t){var h=sec.querySelector('h2,h1');t=h?h.textContent.trim():''}return t.length>26?t.slice(0,25)+'…':t}
 function cur(){var o=off()+2,c=-1;secs.forEach(function(x,i){if(x.getBoundingClientRect().top<=o)c=i});return c}
 function target(){var i=cur();if(i<0)return null;var top=secs[i].getBoundingClientRect().top;if(top<off()-120)return secs[i];return i>0?secs[i-1]:null}
 function go(el){var y=el?el.getBoundingClientRect().top+scrollY-off()+2:0;scrollTo({top:Math.max(0,y),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});if(el&&history.replaceState)history.replaceState(null,'','#'+el.id);else if(!el&&history.replaceState)history.replaceState(null,'',location.pathname+location.search)}
 var hub=APPS[0],isHub=APP==='hub';
 var w=document.createElement('div');w.className='suite-back';w.setAttribute('role','navigation');w.setAttribute('aria-label','الرجوع');
 w.innerHTML='<button type="button" class="sb-prev"><svg viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7"/></svg><span></span></button><button type="button" class="sb-top" aria-label="بداية الصفحة" title="بداية الصفحة"><svg viewBox="0 0 24 24"><path d="M5 4h14M12 20V9M6 14l6-6 6 6"/></svg></button>'+(isHub?'':'<a class="sb-home" href="'+href(hub)+'" aria-label="الرئيسية: '+hub[1]+'" title="الرئيسية"><svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg></a>');
 document.body.appendChild(w);
 var pb=w.querySelector('.sb-prev'),ps=pb.querySelector('span');
 pb.onclick=function(){go(target())};w.querySelector('.sb-top').onclick=function(){go(null)};
 var tk=0;function upd(){tk=0;var show=scrollY>innerHeight*.6;w.classList.toggle('on',show);var t=target();ps.textContent=t?label(t):'بداية الصفحة';pb.setAttribute('aria-label','رجوع إلى: '+ps.textContent);pb.title=pb.getAttribute('aria-label')}
 addEventListener('scroll',function(){if(!tk){tk=1;requestAnimationFrame(upd)}},{passive:true});addEventListener('resize',upd);upd();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

/* زر «الرئيسية» الثابت: يرجع إلى الصفحة الرئيسية لمركز تمكين شباب النعيم (لا يظهر في صفحة المركز نفسها) */
(function(){var SS=document.querySelector('script[src*="suite.js"][data-app]'),RT=(SS&&SS.dataset.root)||'./',AP=(SS&&SS.dataset.app)||'';function mk(){if(document.querySelector('.suite-main'))return;var a=document.createElement('a');a.className='suite-main';var ISO=true;/* يطابق ISOLATE أعلاه */if(ISO){if(AP==='hub')return;a.href=RT+'tamkeen/index.html';a.setAttribute('aria-label','الرئيسية: مركز تمكين شباب النعيم')}else{a.href='https://ammar2525.github.io/naim-apple-sample/#home';a.setAttribute('aria-label','الرئيسية: مركز النعيم الثقافي والتراثي')}a.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg><span>الرئيسية</span>';document.body.appendChild(a)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mk);else mk()})();
