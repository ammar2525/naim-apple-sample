/* عارض الصور: إظهار الصورة كاملة بخلفية ضبابية، وفتحها مكبّرة وواضحة عند الضغط
   qView.fig(p,on)  -> html لصورة داخل عرض الصور ({src,cap,fit})
   qView.open(list,i) -> يفتح الصور مكبّرة (الأسهم/Enter للتالي، Esc للإغلاق) */
(function(){
if(window.qView)return;
var E=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var css=document.createElement('style');
css.textContent=
'.qv-f .qv-b{position:absolute;inset:-6%;width:112%;height:112%;object-fit:cover;filter:blur(18px) brightness(.8) saturate(1.1);display:block;pointer-events:none}'+
'.qv-f .qv-m{position:relative;width:100%;height:100%;object-fit:contain;display:block;image-rendering:auto}'+
'.qv-f[data-fit=cover] .qv-m{object-fit:cover}.qv-f[data-fit=cover] .qv-b{display:none}'+
'.qv-zoom{position:absolute;bottom:8px;right:8px;z-index:3;width:30px;height:30px;border-radius:50%;background:rgba(0,0,0,.55);color:#fff;display:grid;place-items:center;font-size:15px;line-height:1;pointer-events:none}'+
'#qvBox{position:fixed;inset:0;z-index:10050;background:rgba(8,12,16,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:18px;direction:rtl;font-family:Qomra,Tahoma,sans-serif}'+
'#qvBox img{max-width:min(1600px,100%);max-height:calc(100vh - 130px);object-fit:contain;border-radius:10px;box-shadow:0 20px 60px rgba(0,0,0,.5);background:#111}'+
'#qvBox p{color:#fff;margin:12px 0 0;font-size:15px;text-align:center;max-width:900px;line-height:1.7}'+
'#qvBox small{color:rgba(255,255,255,.6);margin-top:4px;font-size:12.5px}'+
'#qvBox button{position:absolute;border:0;background:rgba(255,255,255,.14);color:#fff;border-radius:999px;font:inherit;cursor:pointer}'+
'#qvBox .x{top:14px;left:14px;padding:8px 16px;font-size:14px}#qvBox .nx,#qvBox .pv{top:50%;transform:translateY(-50%);width:46px;height:46px;font-size:22px}#qvBox .nx{left:14px}#qvBox .pv{right:14px}'+
'#qvBox button:hover,#qvBox button:focus-visible{background:rgba(255,255,255,.28);outline:none}';
document.head.appendChild(css);
function fig(p,on){
  return '<figure class="qv-f'+(on?' on':'')+'" data-fit="'+(p.fit==='cover'?'cover':'contain')+'">'+(p.fit==='cover'?'':'<img class="qv-b" src="'+E(p.src)+'" alt="" aria-hidden="true" loading="lazy" decoding="async">')+
    '<img class="qv-m" src="'+E(p.src)+'" alt="'+E(p.cap||'')+'" loading="lazy" decoding="async">'+(p.cap?'<figcaption>'+E(p.cap)+'</figcaption>':'')+'</figure>';
}
var box=null,L=[],I=0,back=null;
function draw(){var p=L[I];box.querySelector('img').src=p.src;box.querySelector('img').alt=p.cap||'';box.querySelector('p').textContent=p.cap||'';
  box.querySelector('small').textContent=L.length>1?(I+1)+' من '+L.length+' · الأسهم أو Enter للتالي، وزر «رجوع» للخروج':'Esc أو زر الرجوع للخروج';
  box.querySelectorAll('.nx,.pv').forEach(function(b){b.hidden=L.length<2})}
function close(fromPop){if(!box)return;box.remove();box=null;if(!fromPop&&history.state&&history.state.qv)history.back();document.removeEventListener('keydown',key,true);document.documentElement.style.overflow='';if(back&&back.focus)back.focus()}
function key(e){if(!box)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}else if(e.key==='Enter'||e.key==='ArrowLeft'){e.preventDefault();e.stopPropagation();I=(I+1)%L.length;draw()}else if(e.key==='ArrowRight'){e.preventDefault();I=(I-1+L.length)%L.length;draw()}}
function open(list,i){
  L=(list||[]).filter(function(p){return p&&p.src});if(!L.length)return;I=Math.max(0,Math.min(L.length-1,i||0));back=document.activeElement;
  box=document.createElement('div');box.id='qvBox';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','عرض الصورة');box.setAttribute('data-cms-ui','');
  box.innerHTML='<img alt=""><p></p><small></small><button type="button" class="x">→ رجوع</button><button type="button" class="nx" aria-label="التالية">‹</button><button type="button" class="pv" aria-label="السابقة">›</button>';
  box.onclick=function(e){if(e.target===box)close()};
  box.querySelector('.x').onclick=function(){close()};box.querySelector('.nx').onclick=function(){I=(I+1)%L.length;draw()};box.querySelector('.pv').onclick=function(){I=(I-1+L.length)%L.length;draw()};
  document.body.appendChild(box);try{history.pushState({qv:1},'')}catch(_){}document.documentElement.style.overflow='hidden';document.addEventListener('keydown',key,true);draw();box.querySelector('.x').focus();
}
addEventListener('popstate',function(){if(box&&!(history.state&&history.state.qv))close(true)});
window.qView={fig:fig,open:open};
})();
