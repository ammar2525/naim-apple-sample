/* الإعلان المنسدل: عند فتح الموقع ينزل آخر إعلان جديد من أعلى الشاشة للزائر.
   المصدر إعلانات اللجان نفسها (shared/committees.js)، فلا يُكتب الإعلان مرتين.
   يظهر الإعلان لكل زائر إلى أن يغلقه أو يفتحه، ولا يظهر ما مضى على نشره أكثر من DAYS يوماً إلا إذا كان مثبّتاً. */
(function(){
var L=window.__outputs,K=window.__coms,DAYS=30,KEY='tamkeen-ann-seen';
if(!L||!K)return;
var w=null,l=[],i=0,back=null;
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function seen(){try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(_){return []}}
function mark(){try{var s=seen();l.forEach(function(q){if(s.indexOf(q.a.id)<0)s.push(q.a.id)});localStorage.setItem(KEY,JSON.stringify(s.slice(-200)))}catch(_){}}
function day(t){return t?new Date(t).toLocaleDateString('ar-BH-u-nu-latn',{year:'numeric',month:'long',day:'numeric'}):''}
function text(a){var d=new DOMParser().parseFromString(L.clean(a.h||'').replace(/<\/(p|div|li|h\d)>|<br>/g,' '),'text/html').body.textContent.replace(/\s+/g,' ').trim();return d.length>260?d.slice(0,260).replace(/\s\S*$/,'')+'…':d}
function fresh(){
  var s=seen(),T=L.get().topics||{},min=Date.now()-DAYS*864e5,r=[];
  K.coms().forEach(function(c){(T[c.id]||[]).forEach(function(a){if(s.indexOf(a.id)<0&&(a.pin||(a.at||0)>min))r.push({c:c,a:a})})});
  return r.sort(function(x,y){return (y.a.at||0)-(x.a.at||0)}).slice(0,5);
}
var css=document.createElement('style');
css.textContent='#annW{position:fixed;inset:0;z-index:8900;background:rgba(8,20,30,0);transition:background .35s;overflow:hidden;direction:rtl}#annW.on{background:rgba(8,20,30,.55)}'+
'#annW .pn{position:relative;width:min(620px,100%);max-height:92vh;max-height:92svh;margin-inline:auto;display:flex;flex-direction:column;background:var(--tile,#fff);color:var(--ink,#0d1b26);border-radius:0 0 28px 28px;box-shadow:0 30px 80px -20px rgba(0,0,0,.6);overflow:hidden;transform:translateY(-105%);transition:transform .55s cubic-bezier(.2,.8,.2,1)}#annW.on .pn{transform:none}'+
'#annW header{flex:none;display:flex;align-items:center;gap:12px;padding:12px 20px;background:#06324f;color:#fff}#annW header b{flex:1;font-size:16px;font-weight:800;line-height:1.4}'+
'#annW .x{width:44px;height:44px;border:0;border-radius:50%;background:rgba(255,255,255,.16);color:#fff;font-size:20px;line-height:1;cursor:pointer}'+
'#annW .sc{flex:1 1 auto;min-height:0;overflow:auto}#annW .im{display:block;width:100%;padding:0;border:0;background:#0b2c45;cursor:pointer}#annW .im[hidden]{display:none}#annW .im img{display:block;width:100%;max-height:50vh;object-fit:contain}'+
'#annW .tx{padding:18px 22px 6px}#annW small{color:var(--muted,#4f6475);font-weight:700;font-size:14px}#annW h2{margin:4px 0 8px;font-size:clamp(22px,4.6vw,28px);font-weight:900;line-height:1.4;overflow-wrap:anywhere}#annW p{margin:0 0 8px;font-size:17px;line-height:1.8;overflow-wrap:anywhere}'+
'#annW footer{flex:none;display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:12px 22px 18px}#annW footer button{min-height:46px;border-radius:999px;padding:0 22px;font:inherit;font-weight:800;font-size:16px;cursor:pointer;border:1px solid var(--line,#d6e2ec);background:transparent;color:inherit}#annW footer .go{background:#0476aa;border-color:#0476aa;color:#fff}'+
'#annW .nv{display:flex;align-items:center;gap:8px;margin-inline-start:auto}#annW footer .nv button{width:44px;min-height:44px;padding:0;font-size:20px}#annW button:focus-visible{outline:3px solid #7fd3f5;outline-offset:2px}'+
'@media(prefers-reduced-motion:reduce){#annW,#annW .pn{transition:none}}';
document.head.appendChild(css);
function draw(){
  var q=l[i],a=q.a,ph=(a.ph||[])[0],t=text(a),go='data-open="'+E(q.c.id)+'" data-p="'+E(a.id)+'"';
  w.innerHTML='<div class="pn" role="dialog" aria-modal="true" aria-labelledby="annT"><header><b>'+(l.length>1?'إعلانات جديدة من المركز':'إعلان جديد من المركز')+'</b><button type="button" class="x" data-x aria-label="إغلاق الإعلان">✕</button></header><div class="sc">'+
    (ph?'<button type="button" class="im" '+go+' hidden><img alt="'+E(ph.cap||a.t)+'"></button>':'')+
    '<div class="tx"><small>'+E(q.c.t)+(a.at?' · '+E(day(a.at)):'')+'</small><h2 id="annT">'+E(a.t)+'</h2>'+(t?'<p>'+E(t)+'</p>':'')+'</div></div>'+
    '<footer><button type="button" class="go" '+go+'>اقرأ الإعلان</button><button type="button" data-x>إغلاق</button>'+
    (l.length>1?'<span class="nv"><button type="button" data-n="-1" aria-label="الإعلان السابق">›</button><b>'+(i+1)+' / '+l.length+'</b><button type="button" data-n="1" aria-label="الإعلان التالي">‹</button></span>':'')+'</footer></div>';
  if(ph)L.imgURL(ph.img).then(function(u){var b=w&&l[i]===q&&w.querySelector('.im');if(u&&b){b.querySelector('img').src=u;b.hidden=false}});
}
function close(){
  if(!w)return;var x=w;w=null;mark();x.classList.remove('on');x.style.pointerEvents='none';document.documentElement.style.overflow='';
  setTimeout(function(){x.remove()},600);if(back&&back.isConnected)back.focus({preventScroll:true});
}
function show(){
  if(w||/^#com=/.test(location.hash)||/[?&](admin|edit)=/.test(location.search))return;
  l=fresh();if(!l.length)return;i=0;back=document.activeElement;
  w=document.createElement('div');w.id='annW';w.setAttribute('data-cms-ui','');document.body.appendChild(w);draw();
  w.addEventListener('click',function(e){
    var n=e.target.closest('[data-n]');
    if(n){i=(i+ +n.dataset.n+l.length)%l.length;draw();w.querySelector('[data-n="'+n.dataset.n+'"]').focus();return}
    if(e.target===w||e.target.closest('[data-x],[data-open]'))close(); /* زر «اقرأ الإعلان» تفتحه committees.js بعد الإغلاق */
  });
  document.documentElement.style.overflow='hidden';w.offsetHeight;w.classList.add('on');w.querySelector('.x').focus({preventScroll:true});
}
document.addEventListener('keydown',function(e){
  if(!w)return;if(e.key==='Escape')return close();
  if(e.key==='Tab'){var f=w.querySelectorAll('button:not([hidden])'),a=f[0],z=f[f.length-1];
    if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}
});
document.addEventListener('coms:ready',show);
window.__announce=show;
})();
