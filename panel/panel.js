/* لوحة تحكم مواقع النعيم — نسخة GitHub
   - المحتوى المعتمد: panel/data/sites/<id>.json (تقرؤه صفحات المواقع عبر panel/cms.js)
   - الفريق والصلاحيات: panel/data/staff.json (البريد محفوظ كبصمة SHA-256 لا كنص)
   - الأدمن يدخل بكلمة مرور vault.json الحالية فيُفك مفتاح النشر.
   - المشرف يدخل ببريده وكلمة مروره فيُفك «مفتاح الطلبات» (صلاحيته Issues فقط)، فلا يستطيع النشر.
   - طلبات المشرفين تُحفظ Issues في المستودع وتنتظر موافقة الأدمن. */
{
const REPO='ammar2525/naim-apple-sample',BRANCH='main',API='https://api.github.com/repos/'+REPO;
const RAW='https://raw.githubusercontent.com/'+REPO+'/'+BRANCH+'/';
const DATA='panel/data/',TAG='[لوحة التحكم]';
let SITES=[
  {id:'tamkeen',name:'مركز تمكين شباب النعيم',path:'../tamkeen/index.html',g:'مركز التمكين ولجانه'},
  {id:'qalafa',name:'القلافة · صناعة السفن',path:'../qalafa/index.html',g:'الحِرف: القلافة والزراعة'},
  {id:'zeraa',name:'دواليب البرهامة · الزراعة',path:'../zeraa/index.html',g:'الحِرف: القلافة والزراعة'},
  {id:'bahar',name:'النعيم والبحر',path:'../bahar/index.html',g:'مركز التمكين ولجانه'},
  {id:'retirees',name:'ملتقى متقاعدي النعيم',path:'../retirees/index.html',g:'ملتقى متقاعدي النعيم'},
  {id:'retirees-internal',name:'ملف إدارة ملتقى المتقاعدين',path:'../retirees/internal.html',g:'ملتقى متقاعدي النعيم'},
  {id:'naim',name:'النعيم · الصفحة الرئيسية',path:'../index.html',g:'النعيم · الملف الشامل'},
  {id:'east',name:'نعيم شرق',path:'../east.html',g:'النعيم · الملف الشامل'},
  {id:'center',name:'نعيم وسط',path:'../center.html',g:'النعيم · الملف الشامل'},
  {id:'south',name:'نعيم جنوب',path:'../south.html',g:'النعيم · الملف الشامل'},
  {id:'west',name:'نعيم غرب',path:'../west.html',g:'النعيم · الملف الشامل'},
  {id:'burhama',name:'البرهامة',path:'../burhama.html',g:'النعيم · الملف الشامل'},
  {id:'ch1',name:'الباب 1 · رجالات النعيم',path:'../ch1.html',g:'النعيم · الملف الشامل'},
  {id:'ch2',name:'الباب 2 · الأعمال والمهن',path:'../ch2.html',g:'النعيم · الملف الشامل'},
  {id:'ch3',name:'الباب 3 · العادات والتقاليد',path:'../ch3.html',g:'النعيم · الملف الشامل'},
  {id:'ch4',name:'الباب 4 · المؤسسات والمرافق',path:'../ch4.html',g:'النعيم · الملف الشامل'},
  {id:'ch5',name:'الباب 5 · الحياة التعليمية',path:'../ch5.html',g:'النعيم · الملف الشامل'},
  {id:'ch6',name:'الباب 6 · العوائل',path:'../ch6.html',g:'النعيم · الملف الشامل'},
  {id:'album',name:'ألبوم الصور',path:'../album.html',g:'النعيم · الملف الشامل'},
  {id:'heritage',name:'لجنة مركز النعيم الثقافي والتراثي',path:'/Al-Naeem-Cultural-/lajna/index.html',g:'مركز النعيم الثقافي والتراثي'},
  {id:'heritage-platform',name:'منصة مركز النعيم الثقافي والتراثي',path:'/Al-Naeem-Cultural-/index.html',g:'مركز النعيم الثقافي والتراثي'},
  {id:'alnaim01',name:'مركز النعيم الثقافي والتراثي (Alnaim01)',path:'/Alnaim01/index.html',g:'مركز النعيم الثقافي والتراثي'}
];
// صفحات العوائل: صفحة لكل عائلة، وصلاحيتها واحدة «صفحات العوائل»
const hid=x=>{let h=5381;for(let i=0;i<x.length;i++)h=((h*33)^x.charCodeAt(i))>>>0;return h.toString(36)};
const permKey=id=>id.startsWith('family-')?'family':id;
const PERM_SITES=()=>SITES.filter(s=>!s.id.startsWith('family-')).concat([{id:'family',name:'صفحات العوائل ('+SITES.filter(s=>s.id.startsWith('family-')).length+')'}]);
async function loadFamilies(){
  try{const r=await fetch('../families.json?t='+Date.now(),{cache:'no-store'});const d=await r.json();
    Object.keys(d.items||{}).forEach(k=>{const id='family-'+hid(k);if(!SITES.find(s=>s.id===id))SITES.push({id,name:'عائلة '+k,path:'../family.html?f='+encodeURIComponent(k),g:'صفحات العوائل'})});
  }catch(e){}
}
const ACTS={text:'تعديل النصوص',del:'الحذف',add:'الإضافة',style:'الخط والألوان'};
const ROLES={manager:'مدير',supervisor:'مشرف'};
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const siteName=id=>id==='family'?'صفحات العوائل':(SITES.find(s=>s.id===id)||{name:id}).name;
const clone=o=>JSON.parse(JSON.stringify(o||{}));
const fmt=t=>{try{return new Date(t).toLocaleString('ar-BH',{dateStyle:'medium',timeStyle:'short'})}catch(e){return ''}};
const isHex=v=>/^#[0-9a-f]{6}$/i.test(v||'');
const VN={bg:'الخلفية',ink:'النص',muted:'النص الثانوي',line:'الخطوط',tile:'البطاقات',alt:'خلفية بديلة',card:'البطاقات',paper:'الورق',gold:'الذهبي',goldbg:'خلفية ذهبية',brown:'البني',cream:'الكريمي',sand:'الرملي',sand2:'رملي ثانٍ',body:'نص المتن',pale:'فاتح',accent:'لون مميز',teal:'الفيروزي',sea:'البحري',green:'الأخضر',blue:'الأزرق',navy:'الكحلي'};
const vname=n=>{const k=n.slice(2);return VN[k]||k};
const TAGN={h1:'عنوان رئيسي',h2:'عنوان',h3:'عنوان فرعي',h4:'عنوان صغير',h5:'عنوان صغير',h6:'عنوان صغير',p:'فقرة',li:'بند',blockquote:'اقتباس',a:'رابط',button:'زر',td:'خلية',th:'خلية',dt:'مصطلح',dd:'شرح',figcaption:'تعليق صورة',summary:'عنوان قابل للفتح',b:'نص بارز',strong:'نص بارز',small:'نص صغير',label:'تسمية',i:'نص مائل',em:'نص مائل'};
const tagName=t=>TAGN[t]||'نص';

/* ---------- تشفير ورفع إلى GitHub ---------- */
const u8=s=>new TextEncoder().encode(s);
const toB=b=>{const a=new Uint8Array(b);let s='';for(let i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return btoa(s)};
const fromB=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function sha(s){const h=await crypto.subtle.digest('SHA-256',u8(s));return [...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join('')}
async function kdf(pw,salt,iter){const base=await crypto.subtle.importKey('raw',u8(pw),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:iter,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function seal(pw,text){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),iter=600000;const k=await kdf(pw,salt,iter);const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,u8(text));return {salt:toB(salt),iv:toB(iv),iter,ct:toB(ct)}}
async function open_(pw,e){const k=await kdf(pw,fromB(e.salt),e.iter);const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:fromB(e.iv)},k,fromB(e.ct));return new TextDecoder().decode(pt)}
const emailHash=e=>sha('naim-cms:'+String(e||'').trim().toLowerCase());
const b64u=s=>{const b=u8(s);let x='';for(let i=0;i<b.length;i+=0x8000)x+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return btoa(x)};
const ub64=s=>new TextDecoder().decode(fromB(s.replace(/\s/g,'')));

let sess={};try{sess=JSON.parse(sessionStorage.getItem('cms-sess')||'{}')||{}}catch(e){}
const saveSess=()=>{try{sessionStorage.setItem('cms-sess',JSON.stringify(sess))}catch(e){}};
let adminPw=null;

async function gh(path,opt,token){
  opt=opt||{};const t=token||sess.tok||sess.req;
  const r=await fetch(API+path,{method:opt.method||'GET',headers:Object.assign({Accept:'application/vnd.github+json'},t?{Authorization:'Bearer '+t}:{},opt.body?{'Content-Type':'application/json'}:{}),body:opt.body?JSON.stringify(opt.body):undefined,cache:'no-store'});
  if(r.status===404)return null;
  if(!r.ok){const e=new Error('gh '+r.status);e.status=r.status;try{e.msg=(await r.json()).message}catch(_){}throw e}
  return r.status===204?{}:r.json();
}
async function readJson(path,ref){
  try{const r=await gh('/contents/'+path+'?ref='+(ref||BRANCH));return r?{data:JSON.parse(ub64(r.content)),sha:r.sha}:{data:null,sha:null}}
  catch(e){if(sess.tok||ref)throw e}
  const r=await fetch(RAW+path+'?t='+Date.now(),{cache:'no-store'});if(!r.ok)return {data:null,sha:null};return {data:await r.json(),sha:null};
}
let writing=Promise.resolve();
function writeJson(path,data,msg){
  // كتابة واحدة في كل مرة حتى لا تتعارض
  writing=writing.catch(()=>{}).then(async()=>{
    const cur=await gh('/contents/'+path+'?ref='+BRANCH);
    await gh('/contents/'+path,{method:'PUT',body:{message:msg,content:b64u(JSON.stringify(data,null,1)+'\n'),branch:BRANCH,sha:cur?cur.sha:undefined}});
  });
  return writing;
}

/* ---------- الحالة ---------- */
let me={owner:false,staff:null,known:false};
let roster={members:[]},pub={},draft={},idx=null,cur='tamkeen',sel=null,view='h',override=null,reqs=[],filter='pending',hist=[],missing=[];
try{draft=JSON.parse(localStorage.getItem('cms-draft-gh')||'{}')||{}}catch(e){draft={}}
const saveDraft=()=>{try{localStorage.setItem('cms-draft-gh',JSON.stringify(draft))}catch(e){}};
const staffById=id=>(roster.members||[]).find(m=>m.id===id);
const nameOf=id=>id==='owner'?'الأدمن':((staffById(id)||{}).name||'عضو');

function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),3600)}
function dialog(title,bodyNode,buttons){
  $('#dlgT').textContent=title;const b=$('#dlgB');b.innerHTML='';if(bodyNode)b.appendChild(bodyNode);
  const f=$('#dlgF');f.innerHTML='';
  buttons.forEach(([label,cls,fn])=>{const x=document.createElement('button');x.className='btn '+(cls||'');x.textContent=label;x.onclick=async()=>{if(fn){x.disabled=true;const r=await fn();x.disabled=false;if(r===false)return}$('#dlg').classList.remove('on')};f.appendChild(x)});
  $('#dlg').classList.add('on');
}
function el(tag,attrs,text){const n=document.createElement(tag);Object.assign(n,attrs||{});if(text!=null)n.textContent=text;return n}

/* ---------- دمج التغييرات ---------- */
function merge(base,ch){
  const out=clone(base);ch=ch||{};
  ['edits','adds','vars'].forEach(g=>{
    if(!ch[g])return;out[g]=out[g]||{};
    Object.keys(ch[g]).forEach(k=>{const v=ch[g][k];
      if(v===null){delete out[g][k];return}
      if(typeof v==='object'){const m=Object.assign({},out[g][k]||{});Object.keys(v).forEach(f=>{if(v[f]===null)delete m[f];else m[f]=v[f]});out[g][k]=m}
      else out[g][k]=v;});
  });
  if(ch.zoom!=null)out.zoom=ch.zoom;
  return clean(out);
}
function clean(d){
  if(d.edits)Object.keys(d.edits).forEach(k=>{if(!Object.keys(d.edits[k]||{}).filter(f=>f!=='o').length)delete d.edits[k]});
  if(d.zoom===1)delete d.zoom;return d;
}
function countCh(ch){if(!ch)return 0;let n=0;['edits','adds','vars'].forEach(g=>n+=Object.keys(ch[g]||{}).length);if(ch.zoom!=null)n++;return n}
function actsNeeded(ch){
  const s=new Set();
  Object.values(ch.edits||{}).forEach(e=>{if(!e){s.add('text');return}if('t' in e)s.add('text');if('del' in e)s.add('del');if('fs' in e||'c' in e||'bg' in e)s.add('style')});
  Object.values(ch.adds||{}).forEach(a=>s.add(a===null?'del':'add'));
  if(Object.keys(ch.vars||{}).length||ch.zoom!=null)s.add('style');
  return [...s];
}
const siteAllowed=(st,site)=>!!st&&(st.scope==='all'||st.allSites===true||(st.sites||[]).includes(permKey(site)));
function scopeOk(st,site,acts){
  if(!st)return {ok:false,why:['ليس عضواً في الفريق']};
  const why=[];
  if(!siteAllowed(st,site))why.push('الموقع خارج نطاقه');
  if(st.scope!=='all')acts.forEach(a=>{if(!(st.acts||[]).includes(a))why.push(ACTS[a]+' ليست من صلاحياته')});
  return {ok:!why.length,why};
}
function can(act,site){if(me.owner)return true;if(!me.staff)return false;return scopeOk(me.staff,site||cur,[act]).ok}

/* ---------- المسودة والمعاينة ---------- */
function d(){return draft[cur]=draft[cur]||{}}
const undoStack={};
function snap(){const u=undoStack[cur]=undoStack[cur]||[];u.push(JSON.stringify(draft[cur]||{}));if(u.length>60)u.shift()}
function undo(){const u=undoStack[cur];if(!u||!u.length)return;draft[cur]=JSON.parse(u.pop());if(!countCh(draft[cur]))delete draft[cur];changed();renderSites();toast('تراجعت عن آخر تعديل')}
function effective(){return merge(pub[cur]||{},override?override.ch:draft[cur])}
function send(){const f=$('#frame');if(!f.contentWindow||!idx)return;f.contentWindow.postMessage({type:'cms:apply',data:effective()},'*')}
function changed(){saveDraft();send();renderList();renderDraftBar();renderEditor(true)}
function setEdit(k,o,fields){
  snap();
  const ed=d();ed.edits=ed.edits||{};const pubE=(pub[cur]&&pub[cur].edits&&pub[cur].edits[k])||{};
  const e=Object.assign({},ed.edits[k]||{},{o});
  Object.keys(fields).forEach(f=>{const v=fields[f];if(v===undefined){if(f in pubE)e[f]=null;else delete e[f]}else e[f]=v});
  if(!Object.keys(e).filter(f=>f!=='o').length)delete ed.edits[k];else ed.edits[k]=e;
  changed();
}
function setAdd(id,fields){snap();const ed=d();ed.adds=ed.adds||{};const inPub=pub[cur]&&pub[cur].adds&&pub[cur].adds[id];
  if(fields===null){if(inPub)ed.adds[id]=null;else delete ed.adds[id]}else ed.adds[id]=Object.assign({},ed.adds[id]||{},fields);changed()}

/* ---------- الموقع والقائمة ---------- */
function allowedSites(){return me.owner?SITES:SITES.filter(s=>siteAllowed(me.staff,s.id))}
function renderSites(){
  const s=$('#site'),list=allowedSites(),groups={};
  list.forEach(x=>(groups[x.g]=groups[x.g]||[]).push(x));
  s.innerHTML=Object.keys(groups).map(g=>`<optgroup label="${esc(g)}">`+groups[g].map(x=>`<option value="${esc(x.id)}">${esc(x.name)}${countCh(draft[x.id])?' • مسودة':''}</option>`).join('')+'</optgroup>').join('');
  if(!list.find(x=>x.id===cur)&&list[0])cur=list[0].id;
  s.value=cur;
}
async function loadPub(id){try{const r=await readJson(DATA+'sites/'+id+'.json');pub[id]=r.data||{};delete pub[id].updatedAt}catch(e){pub[id]=pub[id]||{}}}
async function loadSite(id,keepOverride){
  cur=id;if(!keepOverride)override=null;idx=null;sel=null;missing=[];
  renderSites();renderBanner();renderList();renderEditor();renderDraftBar();
  $('#frameLoad').style.display='grid';
  await loadPub(id);
  $('#frame').src=(SITES.find(s=>s.id===id)||SITES[0]).path;
}
function itemText(k){
  if(k.startsWith('add:')){const a=(effective().adds||{})[k.slice(4)];return a?a.t:''}
  const it=idx&&idx.items.find(i=>i.k===k);return it?it.x:'';
}
function listItems(){
  if(!idx)return [];
  const eff=effective(),E=eff.edits||{},A=eff.adds||{};
  let items=idx.items.map(i=>({k:i.k,tag:i.tag,x:(E[i.k]&&typeof E[i.k].t==='string')?E[i.k].t:i.x,ch:!!E[i.k],del:!!(E[i.k]&&E[i.k].del)}));
  Object.keys(A).sort((a,b)=>(A[a].at||0)-(A[b].at||0)).forEach(id=>{const a=A[id];const pos=items.findIndex(i=>i.k===a.after);const n={k:'add:'+id,tag:a.tag||'p',x:a.t||'',ch:true,add:true};if(pos>=0)items.splice(pos+1,0,n);else items.push(n)});
  if(view==='h')items=items.filter(i=>/^h[1-6]$/.test(i.tag));
  if(view==='c')items=items.filter(i=>i.ch);
  const q=$('#q').value.trim();if(q)items=items.filter(i=>i.x.includes(q));
  return items;
}
function renderList(){
  const ul=$('#list');
  if(!idx){ul.innerHTML='<li class="muted small">جارٍ قراءة الموقع…</li>';$('#cnt').textContent='';return}
  const items=listItems().slice(0,600);
  $('#cnt').textContent=items.length+' عنصر';
  if(!items.length){ul.innerHTML='<li class="muted small">'+(view==='h'?'لا توجد عناوين':view==='c'?'لا توجد تعديلات بعد':'لا نتائج')+'</li>';return}
  ul.innerHTML=items.map(i=>`<li><button data-k="${esc(i.k)}" class="${esc(i.tag)} ${i.k===sel?'on':''} ${view==='h'?'lvl'+esc(i.tag.slice(1)):''}"><span class="tg">${i.add?'+ ':''}${esc(tagName(i.tag))}</span><span class="${i.del?'del':''}">${esc(i.x.slice(0,110))}</span>${i.ch?'<span class="chg" title="معدّل"></span>':''}</button></li>`).join('');
}
function renderDraftBar(){
  const n=override?countCh(override.ch):countCh(draft[cur]);
  $('#draftInfo').textContent=override?('معاينة طلب: '+n+' تعديل'):(n?n+' تعديل في المسودة':'لا تعديلات في المسودة');
  $('#discard').disabled=!n||!!override;
  const c=$('#commit');c.disabled=!n||!!override||!(me.owner||me.staff);
  c.textContent=me.owner?'نشر التعديلات':'إرسال للموافقة';
  c.hidden=!!override;$('#discard').hidden=!!override;
  $('#undo').disabled=!!override||!(undoStack[cur]&&undoStack[cur].length);$('#undo').hidden=!!override;
  const pb=$('#pending');
  if(!override&&n){pb.hidden=false;pb.textContent=me.owner?`لديك ${n} تعديل لم يُنشر بعد على «${siteName(cur)}». لن يراه الزوار حتى تضغط «نشر التعديلات».`:`لديك ${n} تعديل لم يُرسل بعد على «${siteName(cur)}». لن يصل للأدمن حتى تضغط «إرسال للموافقة».`}
  else pb.hidden=true;
}
function renderBanner(){
  const b=$('#banner');b.innerHTML='';
  if(override){
    const n=el('div',{className:'notice warn'});
    n.appendChild(el('b',null,'معاينة طلب تعديل: '));n.appendChild(document.createTextNode(siteName(override.site)+' · من '+nameOf(override.staffId)+' '));
    const r=el('div',{className:'row',style:'margin-top:8px'});
    if(me.owner&&override.status==='pending'){const a=el('button',{className:'btn ok'},'موافقة ونشر');a.onclick=()=>approve(override);const x=el('button',{className:'btn bad'},'رفض');x.onclick=()=>reject(override);r.append(a,x)}
    const c=el('button',{className:'btn'},'إغلاق المعاينة');c.onclick=()=>{override=null;renderBanner();renderDraftBar();renderList();send()};r.appendChild(c);
    n.appendChild(r);b.appendChild(n);
  }
  if(missing.length)b.appendChild(el('div',{className:'notice warn'},'تنبيه: '+missing.length+' تعديل لم يُعثر على مكانه في الصفحة (ربما تغيّر محتواها). راجع قسم «المعدّل».'));
}
function renderVars(){
  const box=$('#vars');const okStyle=can('style');
  $('#siteLock').hidden=okStyle;
  const eff=effective();
  $('#zoom').value=Math.round((eff.zoom||1)*100);$('#zoomOut').textContent=$('#zoom').value+'%';$('#zoom').disabled=!okStyle;
  if(!idx||!idx.vars.length){box.innerHTML='';$('#varsNote').textContent=idx?'هذه الصفحة لا تعرّف ألواناً عامة؛ غيّر ألوان العناصر من المحرر أدناه.':'';return}
  $('#varsNote').textContent='تظهر هنا ألوان هوية الصفحة المعرّفة في تصميمها.';
  box.innerHTML=idx.vars.map(v=>{const ch=!!(eff.vars&&eff.vars[v.n]);const val=ch?eff.vars[v.n]:v.hex;return `<label title="${esc(v.n)}"><span>${esc(vname(v.n))}${ch&&okStyle?` <button type="button" class="rv" data-rv="${esc(v.n)}" title="إرجاع للأصل">↺</button>`:''}</span><input type="color" data-v="${esc(v.n)}" value="${esc(isHex(val)?val:'#000000')}" ${okStyle?'':'disabled'}></label>`}).join('');
  $('#resetVars').disabled=!okStyle||!Object.keys(eff.vars||{}).length;
}
function renderEditor(keepText){
  if(!sel||!idx){$('#ed').hidden=true;$('#elHint').hidden=false;$('#elTitle').textContent='العنصر المحدد';renderVars();return}
  $('#ed').hidden=false;$('#elHint').hidden=true;
  const eff=effective(),isAdd=sel.startsWith('add:');
  const it=isAdd?null:idx.items.find(i=>i.k===sel);
  const e=isAdd?((eff.adds||{})[sel.slice(4)]||{}):((eff.edits||{})[sel]||{});
  $('#elTitle').textContent=isAdd?'عنصر مضاف: '+tagName(e.tag||'p'):'العنصر المحدد: '+(it?tagName(it.tag):'');
  $('#origTxt').textContent=isAdd?'عنصر جديد غير موجود في الأصل':(it?it.x:'');
  if(!keepText||document.activeElement!==$('#txt'))$('#txt').value=isAdd?(e.t||''):(typeof e.t==='string'?e.t:(it?it.x:''));
  $('#fs').value=e.fs||16;$('#fsOut').textContent=e.fs?e.fs+'px':'الأصلي';
  $('#c').value=isHex(e.c)?e.c:'#1d1a17';$('#bg').value=isHex(e.bg)?e.bg:'#ffffff';
  $('#delEl').textContent=e.del?'إلغاء الحذف':'حذف العنصر';
  const ro=!!override,lock=[];
  $('#txt').disabled=ro||!can(isAdd?'add':'text');if(!ro&&!can(isAdd?'add':'text'))lock.push(ACTS.text);
  ['#fs','#c','#bg','#resetStyle'].forEach(s=>$(s).disabled=ro||!can('style'));if(!ro&&!can('style'))lock.push(ACTS.style);
  $('#delEl').disabled=ro||!can('del');if(!ro&&!can('del'))lock.push(ACTS.del);
  $('#resetEl').disabled=ro||!(me.owner||me.staff);
  ['#addTag','#addTxt','#addBtn'].forEach(s=>$(s).disabled=ro||!can('add'));if(!ro&&!can('add'))lock.push(ACTS.add);
  $('#elLock').hidden=!lock.length;$('#elLock').textContent=lock.length?'خارج صلاحيتك: '+lock.join('، '):'';
  renderVars();
}
function select(k,fromFrame){
  sel=k;renderList();renderEditor();
  if(!fromFrame&&$('#frame').contentWindow)$('#frame').contentWindow.postMessage({type:'cms:select',key:k},'*');
  const b=document.querySelector('#list button.on');if(b&&fromFrame&&innerWidth>1100)b.scrollIntoView({block:'nearest'});
  // على الشاشات الضيقة يظهر المحرر لوحةً منزلقة أسفل الشاشة
  $('#insp').classList.add('open');$('#insp').scrollTop=$('#elTitle').offsetTop-50;
}

/* ---------- أحداث المحرر ---------- */
function curO(){const it=idx&&idx.items.find(i=>i.k===sel);return it?it.o:''}
let tt;
$('#txt').addEventListener('input',()=>{clearTimeout(tt);tt=setTimeout(()=>{
  const v=$('#txt').value;
  if(sel.startsWith('add:'))setAdd(sel.slice(4),{t:v});
  else{const it=idx.items.find(i=>i.k===sel);setEdit(sel,curO(),{t:it&&v.replace(/\s+/g,' ').trim()===it.x?undefined:v})}
},350)});
function styleSet(f,v){if(sel.startsWith('add:'))setAdd(sel.slice(4),{[f]:v===undefined?null:v});else setEdit(sel,curO(),{[f]:v})}
$('#fs').addEventListener('input',()=>{$('#fsOut').textContent=$('#fs').value+'px'});
$('#fs').addEventListener('change',()=>styleSet('fs',+$('#fs').value));
$('#c').addEventListener('change',()=>styleSet('c',$('#c').value));
$('#bg').addEventListener('change',()=>styleSet('bg',$('#bg').value));
$('#resetStyle').onclick=()=>{if(sel.startsWith('add:'))setAdd(sel.slice(4),{fs:null,c:null,bg:null});else setEdit(sel,curO(),{fs:undefined,c:undefined,bg:undefined})};
$('#resetEl').onclick=()=>{if(sel.startsWith('add:')){setAdd(sel.slice(4),null);sel=null;changed();return}
  snap();const ed=d();ed.edits=ed.edits||{};if(pub[cur]&&pub[cur].edits&&pub[cur].edits[sel])ed.edits[sel]=null;else delete ed.edits[sel];changed()};
$('#delEl').onclick=()=>{
  if(sel.startsWith('add:')){setAdd(sel.slice(4),null);sel=null;changed();return}
  const e=(effective().edits||{})[sel]||{};setEdit(sel,curO(),{del:e.del?undefined:true})};
$('#addBtn').onclick=()=>{
  const t=$('#addTxt').value.trim();if(!t){toast('اكتب نص العنصر الجديد أولاً');return}
  const id='a'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  setAdd(id,{after:sel,o:sel.startsWith('add:')?'':curO(),tag:$('#addTag').value,t,at:Date.now()});
  $('#addTxt').value='';select('add:'+id);toast('أُضيف العنصر إلى المسودة');
};
$('#zoom').addEventListener('input',()=>$('#zoomOut').textContent=$('#zoom').value+'%');
$('#zoom').addEventListener('change',()=>{snap();d().zoom=+$('#zoom').value/100;if(d().zoom===1&&!(pub[cur]&&pub[cur].zoom))delete d().zoom;changed()});
$('#vars').addEventListener('change',e=>{const n=e.target.getAttribute('data-v');if(!n)return;snap();const ed=d();ed.vars=ed.vars||{};ed.vars[n]=e.target.value;changed()});
function resetVar(n){snap();const ed=d();ed.vars=ed.vars||{};if(pub[cur]&&pub[cur].vars&&pub[cur].vars[n])ed.vars[n]=null;else delete ed.vars[n];if(!Object.keys(ed.vars).length)delete ed.vars;changed()}
$('#vars').addEventListener('click',e=>{const b=e.target.closest('[data-rv]');if(b){e.preventDefault();resetVar(b.getAttribute('data-rv'))}});
$('#resetVars').onclick=()=>{const names=new Set([...Object.keys((pub[cur]||{}).vars||{}),...Object.keys((draft[cur]||{}).vars||{})]);if(!names.size)return;snap();const ed=d();ed.vars={};names.forEach(n=>{if(pub[cur]&&pub[cur].vars&&pub[cur].vars[n])ed.vars[n]=null});if(!Object.keys(ed.vars).length)delete ed.vars;changed();toast('رجعت ألوان الصفحة إلى الأصل')};
$('#undo').onclick=undo;
$('#site').onchange=()=>loadSite($('#site').value);
$('#q').oninput=renderList;
$('#closeEd').onclick=()=>$('#insp').classList.remove('open');
$('#openSettings').onclick=()=>{$('#insp').classList.add('open');$('#insp').scrollTop=0};
[['#segH','h'],['#segA','a'],['#segC','c']].forEach(([s,v])=>$(s).onclick=()=>{view=v;['#segH','#segA','#segC'].forEach(x=>$(x).setAttribute('aria-pressed',x===s));renderList()});
$('#list').onclick=e=>{const b=e.target.closest('button[data-k]');if(b)select(b.getAttribute('data-k'))};
$('#copyH').onclick=()=>{
  if(!idx)return;const E=effective().edits||{};
  const t=idx.items.filter(i=>/^h[1-6]$/.test(i.tag)).map(i=>'  '.repeat(+i.tag[1]-1)+'• '+(E[i.k]&&typeof E[i.k].t==='string'?E[i.k].t:i.x)).join('\n');
  navigator.clipboard.writeText(siteName(cur)+'\n'+t).then(()=>toast('نُسخت قائمة العناوين'),()=>toast('تعذّر النسخ؛ حدّد القائمة يدوياً'));
};
$('#pickMode').onchange=()=>$('#frame').contentWindow.postMessage({type:'cms:pickmode',on:$('#pickMode').checked},'*');
$('#discard').onclick=()=>dialog('تجاهل المسودة؟',el('p',null,'ستُحذف كل التعديلات غير المنشورة على «'+siteName(cur)+'».'),[['إلغاء'],['تجاهل','bad',()=>{snap();delete draft[cur];sel=null;changed();renderSites()}]]);
$('#commit').onclick=()=>{
  const ch=draft[cur];if(!countCh(ch))return;
  const box=el('div');box.appendChild(changeList(cur,ch));
  const note=el('textarea',{placeholder:me.owner?'ملاحظة للسجل (اختياري)':'سبب التعديل أو ملاحظة للأدمن (اختياري)'});box.appendChild(note);
  if(me.owner)dialog('نشر '+countCh(ch)+' تعديل على «'+siteName(cur)+'»',box,[['إلغاء'],['نشر الآن','pri',async()=>{try{await publish(cur,ch,note.value.trim()||'نشر مباشر من الأدمن');delete draft[cur];sel=null;changed();renderSites();toast('نُشرت التعديلات ✓ وتظهر للزوار خلال دقيقتين إلى خمس دقائق')}catch(e){toast(errMsg(e));return false}}]]);
  else dialog('إرسال '+countCh(ch)+' تعديل للموافقة',box,[['إلغاء'],['إرسال','pri',()=>submit(cur,ch,note.value.trim())]]);
};
function errMsg(e){if(e&&e.status===401)return 'انتهت صلاحية المفتاح؛ سجّل الدخول من جديد';if(e&&e.status===403)return 'المفتاح لا يملك صلاحية هذا العمل';if(e&&e.status===409)return 'تعارض مع حفظ آخر؛ أعد المحاولة';return 'تعذّر الاتصال بـ GitHub، حاول مرة أخرى'}

/* ---------- قائمة التغييرات (قبل/بعد) ---------- */
function changeList(site,ch){
  const ul=el('ul',{className:'chg'});
  const add=html=>{const li=document.createElement('li');li.innerHTML=html;ul.appendChild(li)};
  const was=k=>{const e=(pub[site]&&pub[site].edits&&pub[site].edits[k])||{};return e.o||(site===cur?itemText(k):'')};
  Object.keys(ch.edits||{}).forEach(k=>{const e=ch.edits[k];
    if(e===null){add('إرجاع للأصل: <span class="was">'+esc(was(k))+'</span>');return}
    if('t' in e)add(e.t===null?'إرجاع النص الأصلي: «'+esc(e.o)+'»':'<span class="was">'+esc(e.o||was(k))+'</span><br>⟵ <span class="now">'+esc(e.t)+'</span>');
    if(e.del===true)add('حذف: <span class="was">'+esc(e.o||was(k))+'</span>');
    if(e.del===null)add('إلغاء حذف: «'+esc(e.o)+'»');
    const s=[];if('fs' in e)s.push(e.fs?'حجم الخط '+esc(e.fs)+'px':'حجم الخط الأصلي');if('c' in e)s.push(e.c?'لون النص <span class="dot" style="background:'+esc(isHex(e.c)?e.c:'')+'"></span>':'لون النص الأصلي');if('bg' in e)s.push(e.bg?'الخلفية <span class="dot" style="background:'+esc(isHex(e.bg)?e.bg:'')+'"></span>':'الخلفية الأصلية');
    if(s.length)add('تنسيق «'+esc((e.o||'').slice(0,50))+'»: '+s.join('، '));
  });
  Object.keys(ch.adds||{}).forEach(id=>{const a=ch.adds[id];
    if(a===null){add('حذف عنصر مضاف سابقاً');return}
    add('إضافة '+esc({p:'فقرة',h2:'عنوان',h3:'عنوان فرعي',h4:'عنوان صغير',li:'بند',blockquote:'اقتباس'}[a.tag]||'عنصر')+(a.o?' بعد «'+esc(a.o.slice(0,40))+'»':'')+':<br><span class="now">'+esc(a.t)+'</span>')});
  Object.keys(ch.vars||{}).forEach(n=>add('لون الصفحة «'+esc(vname(n))+'» ⟵ <span class="dot" style="background:'+esc(isHex(ch.vars[n])?ch.vars[n]:'')+'"></span>'));
  if(ch.zoom!=null)add('حجم خط الصفحة كلها: '+Math.round(ch.zoom*100)+'%');
  return ul;
}

/* ---------- النشر والطلبات ---------- */
async function publish(site,ch,note){
  await loadPub(site);
  const after=merge(pub[site]||{},ch);
  await writeJson(DATA+'sites/'+site+'.json',Object.assign(clone(after),{updatedAt:Date.now()}),'لوحة التحكم: '+siteName(site)+' — '+(note||'نشر')+' [site:'+site+']');
  pub[site]=after;if(site===cur)send();
  loadHist();
}
const reqBody=o=>'طلب تعديل من لوحة تحكم مواقع النعيم. لا تعدّل هذا النص يدوياً.\n\n```json\n'+JSON.stringify(o)+'\n```\n';
function parseReq(issue){
  if(issue.pull_request||!String(issue.title||'').startsWith(TAG))return null;
  const m=String(issue.body||'').match(/```json\n([\s\S]*?)\n```/);if(!m)return null;
  try{const o=JSON.parse(m[1]);o.num=issue.number;if(issue.state==='open')o.status='pending';else if(!o.status||o.status==='pending')o.status='withdrawn';return o}catch(e){return null}
}
async function loadReqs(){
  try{const list=await gh('/issues?state=all&per_page=100&sort=created&direction=desc');
    reqs=(list||[]).map(parseReq).filter(Boolean);
    if(!me.owner)reqs=reqs.filter(r=>me.staff&&r.staffId===me.staff.id);
    $('#reqTime').textContent='آخر تحديث: '+fmt(Date.now());}catch(e){$('#reqTime').textContent=errMsg(e)}
  renderReqs();
}
async function submit(site,ch,note){
  const acts=actsNeeded(ch),sc=scopeOk(me.staff,site,acts);
  if(!sc.ok){toast('لا يمكن الإرسال: '+sc.why.join('، '));return false}
  const o={v:1,staffId:me.staff.id,site,ch,note,at:Date.now(),status:'pending'};
  try{await gh('/issues',{method:'POST',body:{title:TAG+' '+siteName(site)+' — '+me.staff.name,body:reqBody(o)}});
    delete draft[site];sel=null;changed();renderSites();toast('أُرسلت التعديلات للأدمن، وتظهر بعد موافقته');loadReqs()}
  catch(e){toast(errMsg(e));return false}
}
async function decide(r,status,extra){
  const o=Object.assign({},r,{status,decidedAt:Date.now()},extra||{});delete o.num;
  await gh('/issues/'+r.num,{method:'PATCH',body:{state:'closed',state_reason:status==='approved'?'completed':'not_planned',body:reqBody(o)}});
}
async function approve(r){
  try{await publish(r.site,r.ch,'موافقة على طلب '+nameOf(r.staffId)+(r.note?': '+r.note:''));await decide(r,'approved');
    if(override&&override.num===r.num){override=null;renderBanner();renderDraftBar()}
    toast('اعتُمد الطلب ونُشر');loadReqs()}catch(e){toast(errMsg(e))}
}
function reject(r){
  const t=el('textarea',{placeholder:'سبب الرفض (يظهر لصاحب الطلب)'});
  dialog('رفض الطلب',t,[['إلغاء'],['رفض','bad',async()=>{try{await decide(r,'rejected',{reply:t.value.trim()});toast('رُفض الطلب');if(override&&override.num===r.num){override=null;renderBanner();renderDraftBar();send()}loadReqs()}catch(e){toast(errMsg(e));return false}}]]);
}
function renderReqs(){
  const pend=me.owner?reqs.filter(r=>r.status==='pending').length:0;
  const n=$('#reqCount');n.hidden=!pend;n.textContent=pend;
  $('#reqTitle').textContent=me.owner?'طلبات الموافقة':'طلباتي';
  $('#reqSub').textContent=me.owner?'كل تعديل يقترحه مدير أو مشرف يصل هنا، ولا يظهر في الموقع إلا بعد موافقتك.':'التعديلات التي أرسلتها وحالتها. لا يظهر أي تعديل في الموقع قبل موافقة الأدمن.';
  const box=$('#reqs');box.innerHTML='';
  const shown=reqs.filter(r=>r.status===filter);
  if(!shown.length){box.appendChild(el('div',{className:'empty'},filter==='pending'?'لا توجد طلبات بانتظار الموافقة':'لا شيء هنا بعد'));return}
  shown.forEach(r=>{
    const c=el('article',{className:'card'});
    const h=el('div',{className:'row'});h.appendChild(el('h3',null,siteName(r.site)));
    h.appendChild(el('span',{className:'st '+r.status},{pending:'بانتظار الموافقة',approved:'معتمد ومنشور',rejected:'مرفوض'}[r.status]||r.status));c.appendChild(h);
    const st=staffById(r.staffId);
    const m=el('div',{className:'meta'});m.appendChild(el('span',null,'من: '+nameOf(r.staffId)));m.appendChild(el('span',null,'الدور: '+(st?ROLES[st.role]||'':'لم يعد في الفريق')));m.appendChild(el('span',null,fmt(r.at)));m.appendChild(el('span',null,countCh(r.ch)+' تعديل'));c.appendChild(m);
    if(r.note)c.appendChild(el('p',{style:'margin:0 0 6px'},'ملاحظة: '+r.note));
    if(me.owner&&r.status==='pending'){const sc=scopeOk(st,r.site,actsNeeded(r.ch));if(!sc.ok)c.appendChild(el('p',{className:'warn'},'خارج صلاحية هذا العضو: '+sc.why.join('، ')))}
    c.appendChild(changeList(r.site,r.ch));
    if(r.reply)c.appendChild(el('p',{className:'muted small'},'رد الأدمن: '+r.reply));
    const b=el('div',{className:'row'});
    const pv=el('button',{className:'btn'},'معاينة على الموقع');pv.onclick=()=>{override=r;showTab('content');loadSite(r.site,true)};b.appendChild(pv);
    if(me.owner&&r.status==='pending'){const a=el('button',{className:'btn ok'},'موافقة ونشر');a.onclick=()=>approve(r);const x=el('button',{className:'btn bad'},'رفض');x.onclick=()=>reject(r);b.append(a,x)}
    if(!me.owner&&r.status==='pending'){const w=el('button',{className:'btn bad'},'سحب الطلب');w.onclick=async()=>{try{await decide(r,'withdrawn');toast('سُحب الطلب');loadReqs()}catch(e){toast(errMsg(e))}};b.appendChild(w)}
    c.appendChild(b);box.appendChild(c);
  });
}
document.querySelectorAll('#v-requests .seg button').forEach(b=>b.onclick=()=>{filter=b.dataset.f;document.querySelectorAll('#v-requests .seg button').forEach(x=>x.setAttribute('aria-pressed',x===b));renderReqs()});
$('#reqRefresh').onclick=loadReqs;

/* ---------- الفريق ---------- */
async function loadRoster(){const r=await readJson(DATA+'staff.json');roster=r.data||{members:[]};roster.members=roster.members||[];return roster}
function saveRoster(msg){return writeJson(DATA+'staff.json',roster,'لوحة التحكم: '+msg)}
async function needAdminPw(){
  if(adminPw)return adminPw;
  return new Promise(res=>{const i=el('input',{type:'password',placeholder:'كلمة مرور الأدمن'});i.setAttribute('dir','ltr');
    dialog('أكّد كلمة مرور الأدمن',i,[['إلغاء',null,()=>res(null)],['تأكيد','pri',async()=>{try{await open_(i.value,(await getVault()).entries[0]);adminPw=i.value;res(adminPw)}catch(e){toast('كلمة المرور غير صحيحة');return false}}]])});
}
async function getVault(){const r=await fetch('../vault.json?t='+Date.now(),{cache:'no-store'});return r.ok?r.json():null}
function renderKeyBox(){
  const box=$('#keyBox');box.innerHTML='';if(!me.owner)return;
  if(sess.req&&roster.reqKey)return;
  const c=el('article',{className:'card',style:'margin-top:16px;border-color:var(--gold)'});
  c.appendChild(el('h3',null,'خطوة لمرة واحدة: مفتاح طلبات المشرفين'));
  const p=el('div');p.innerHTML=`<p style="margin:6px 0">حتى يرسل المشرفون طلباتهم دون أن يستطيعوا النشر، يحتاجون مفتاحاً محدوداً يكتب «الطلبات» فقط:</p>
  <ol class="steps"><li>افتح GitHub ← Settings ← Developer settings ← Fine-grained tokens ← Generate new token.</li>
  <li>Repository access: <b dir="ltr">Only select repositories</b> ← <b dir="ltr">naim-apple-sample</b>.</li>
  <li>Permissions ← Repository ← <b dir="ltr">Issues: Read and write</b> فقط، ولا شيء غيره.</li>
  <li>انسخ المفتاح والصقه هنا. يُشفَّر بكلمة مرورك ولا يُحفظ مكشوفاً.</li></ol>`;c.appendChild(p);
  const i=el('input',{type:'password',placeholder:'github_pat_…'});i.setAttribute('dir','ltr');c.appendChild(i);
  const b=el('button',{className:'btn pri',style:'margin-top:10px'},'حفظ المفتاح');
  b.onclick=async()=>{const k=i.value.trim();if(!k)return;b.disabled=true;
    try{const repo=await gh('',{},k);if(!repo||(repo.permissions&&repo.permissions.push)){toast(repo?'هذا المفتاح يملك صلاحية النشر؛ أنشئ مفتاحاً بصلاحية Issues فقط':'المفتاح لا يصل إلى المستودع');b.disabled=false;return}
      await gh('/issues?per_page=1',{},k);
      const pw=await needAdminPw();if(!pw){b.disabled=false;return}
      await loadRoster();roster.reqKey=await seal(pw,k);
      await saveRoster('حفظ مفتاح طلبات المشرفين (مشفّر)');sess.req=k;saveSess();toast('حُفظ المفتاح مشفّراً');renderTeam()}
    catch(e){toast(errMsg(e));b.disabled=false}};
  c.appendChild(b);box.appendChild(c);
}
function memberFields(st,isNew){
  st=Object.assign({role:'supervisor',scope:'limited',allSites:false,sites:[],acts:['text']},st||{});
  const f=el('div');
  f.innerHTML=(isNew?`<div class="grid2" style="margin:10px 0">
    <div class="field" style="margin:0"><label>الاسم</label><input type="text" data-f="name"></div>
    <div class="field" style="margin:0"><label>البريد الإلكتروني</label><input type="email" data-f="email" dir="ltr"></div>
    <div class="field" style="margin:0"><label>كلمة المرور (10 أحرف على الأقل)</label><input type="text" data-f="pw" dir="ltr" autocomplete="off"></div></div>`:'')+
    `<div class="grid2" style="margin:10px 0">
    <div class="field" style="margin:0"><label>الدور</label><select data-f="role"><option value="manager">مدير</option><option value="supervisor">مشرف</option></select></div>
    <div class="field" style="margin:0"><label>نطاق الصلاحية</label><select data-f="scope"><option value="all">عامة: كل المواقع وكل الأعمال</option><option value="limited">محدودة: أحددها</option></select></div></div>
    <div data-lim><div style="font-weight:700;font-size:14px">المواقع المسموحة</div><div class="grid2"><label class="chk"><input type="checkbox" data-allsites>كل المواقع</label>${PERM_SITES().map(s=>`<label class="chk"><input type="checkbox" data-site="${esc(s.id)}">${esc(s.name)}</label>`).join('')}</div>
    <div style="font-weight:700;font-size:14px;margin-top:10px">الأعمال المسموحة</div><div class="grid2">${Object.keys(ACTS).map(a=>`<label class="chk"><input type="checkbox" data-act="${a}">${ACTS[a]}</label>`).join('')}</div></div>`;
  f.querySelector('[data-f=role]').value=st.role;f.querySelector('[data-f=scope]').value=st.scope;
  f.querySelectorAll('[data-site]').forEach(x=>x.checked=st.allSites===true||(st.sites||[]).includes(x.dataset.site));
  const all=f.querySelector('[data-allsites]');all.checked=st.allSites===true;all.onchange=()=>f.querySelectorAll('[data-site]').forEach(x=>x.checked=all.checked);
  f.querySelectorAll('[data-act]').forEach(x=>x.checked=(st.acts||[]).includes(x.dataset.act));
  const lim=f.querySelector('[data-lim]');const sync=()=>lim.hidden=f.querySelector('[data-f=scope]').value==='all';sync();f.querySelector('[data-f=scope]').onchange=sync;
  f.read=()=>({role:f.querySelector('[data-f=role]').value,scope:f.querySelector('[data-f=scope]').value,allSites:all.checked,
    sites:[...f.querySelectorAll('[data-site]:checked')].map(x=>x.dataset.site),acts:[...f.querySelectorAll('[data-act]:checked')].map(x=>x.dataset.act)});
  return f;
}
function renderAddMember(){
  const box=$('#addMember');box.innerHTML='';if(!me.owner)return;
  const c=el('article',{className:'card',style:'margin-top:16px'});c.appendChild(el('h3',null,'إضافة مدير أو مشرف'));
  const f=memberFields(null,true);c.appendChild(f);
  c.appendChild(el('p',{className:'small muted',style:'margin:8px 0'},'أعطِ العضو بريده وكلمة المرور ورابط اللوحة. يُحفظ البريد كبصمة مشفّرة لا كنص.'));
  const b=el('button',{className:'btn pri'},'إضافة إلى الفريق');
  b.onclick=async()=>{
    const name=f.querySelector('[data-f=name]').value.trim(),email=f.querySelector('[data-f=email]').value.trim(),pw=f.querySelector('[data-f=pw]').value;
    const data=f.read();
    if(!name||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){toast('اكتب الاسم وبريداً صحيحاً');return}
    if(pw.length<10){toast('كلمة المرور 10 أحرف على الأقل');return}
    if(data.scope==='limited'&&(!(data.allSites||data.sites.length)||!data.acts.length)){toast('اختر موقعاً واحداً وعملاً واحداً على الأقل');return}
    if(!sess.req){toast('احفظ مفتاح طلبات المشرفين أولاً (الخطوة أعلاه)');return}
    b.disabled=true;
    try{await loadRoster();const h=await emailHash(email);
      if(roster.members.find(m=>m.emailHash===h)||(roster.owner&&roster.owner.emailHash===h)){toast('هذا البريد مسجّل مسبقاً');b.disabled=false;return}
      roster.members.push(Object.assign({id:'s'+Date.now().toString(36),name,emailHash:h,vault:await seal(pw,sess.req),addedAt:Date.now()},data));
      await saveRoster('إضافة '+(ROLES[data.role]||'عضو')+': '+name);toast('أُضيف '+name+' إلى الفريق');renderTeam();renderSup()}
    catch(e){toast(errMsg(e))}
    b.disabled=false;
  };
  c.appendChild(b);box.appendChild(c);
}
function renderTeam(){
  renderKeyBox();renderAddMember();
  const sl=$('#staffList');sl.innerHTML='';
  if(!me.owner){
    const c=el('div',{className:'card',style:'margin-top:16px'});
    if(me.staff){c.appendChild(el('h3',null,'صلاحيتك'));c.appendChild(el('p',null,(ROLES[me.staff.role]||'عضو')+' · '+(me.staff.scope==='all'?'صلاحية عامة على كل المواقع':'صلاحية محدودة')));
      if(me.staff.scope!=='all'){c.appendChild(el('p',{className:'small'},'المواقع: '+(me.staff.allSites?'كل المواقع':(me.staff.sites||[]).map(siteName).join('، '))));c.appendChild(el('p',{className:'small'},'الأعمال: '+(me.staff.acts||[]).map(a=>ACTS[a]).join('، ')))}
      c.appendChild(el('p',{className:'small muted'},'لتغيير كلمة المرور اطلب ذلك من الأدمن.'))}
    sl.appendChild(c);return;
  }
  sl.appendChild(el('h3',{style:'margin:20px 0 0'},'أعضاء الفريق'));
  if(!roster.members.length){sl.appendChild(el('div',{className:'empty'},'لا يوجد أعضاء بعد.'));return}
  roster.members.forEach(m=>{
    const c=el('article',{className:'card'});c.appendChild(el('h3',null,m.name||'عضو'));
    const f=memberFields(m,false);c.appendChild(f);
    const b=el('div',{className:'row'});
    const sv=el('button',{className:'btn pri'},'حفظ');
    sv.onclick=async()=>{const data=f.read();if(data.scope==='limited'&&(!(data.allSites||data.sites.length)||!data.acts.length)){toast('اختر موقعاً واحداً وعملاً واحداً على الأقل');return}
      sv.disabled=true;try{await loadRoster();const x=staffById(m.id);if(x){Object.assign(x,data,{updatedAt:Date.now()});await saveRoster('تعديل صلاحيات '+x.name);toast('حُفظت صلاحيات '+x.name);renderTeam();renderSup()}}catch(e){toast(errMsg(e))}sv.disabled=false};
    const rp=el('button',{className:'btn'},'تغيير كلمة المرور');
    rp.onclick=()=>{const i=el('input',{type:'text',placeholder:'كلمة مرور جديدة (10 أحرف على الأقل)'});i.setAttribute('dir','ltr');
      dialog('كلمة مرور جديدة لـ '+m.name,i,[['إلغاء'],['حفظ','pri',async()=>{if(i.value.length<10){toast('10 أحرف على الأقل');return false}if(!sess.req){toast('احفظ مفتاح طلبات المشرفين أولاً');return false}
        try{await loadRoster();const x=staffById(m.id);x.vault=await seal(i.value,sess.req);await saveRoster('تغيير كلمة مرور '+x.name);toast('تغيّرت كلمة المرور')}catch(e){toast(errMsg(e));return false}}]])};
    const rm=el('button',{className:'btn bad'},'إزالة من الفريق');
    rm.onclick=()=>dialog('إزالة '+m.name+'؟',el('p',null,'لن يستطيع الدخول أو إرسال تعديلات بعد الآن. طلباته السابقة تبقى في السجل.'),[['إلغاء'],['إزالة','bad',async()=>{try{await loadRoster();roster.members=roster.members.filter(x=>x.id!==m.id);await saveRoster('إزالة '+m.name);toast('أُزيل العضو');renderTeam();renderSup()}catch(e){toast(errMsg(e));return false}}]]);
    b.append(sv,rp,rm);c.appendChild(b);sl.appendChild(c);
  });
}

/* ---------- صفحة صلاحيات المشرفين ---------- */
let supRole='supervisor',supTimer=null,supPending={};
document.querySelectorAll('#v-sup .seg button').forEach(b=>b.onclick=()=>{supRole=b.dataset.r;document.querySelectorAll('#v-sup .seg button').forEach(x=>x.setAttribute('aria-pressed',x===b));renderSup()});
function queueAccess(id,patch){
  const m=staffById(id);if(!m)return;Object.assign(m,patch);if(m.scope!=='all')m.scope='limited';
  supPending[id]=Object.assign(supPending[id]||{},patch);
  $('#supSave').textContent='سيُحفظ التغيير بعد لحظات…';clearTimeout(supTimer);
  supTimer=setTimeout(async()=>{const pend=supPending;supPending={};$('#supSave').textContent='جارٍ الحفظ في GitHub…';
    try{await loadRoster();Object.keys(pend).forEach(i=>{const x=staffById(i);if(x){Object.assign(x,pend[i],{updatedAt:Date.now()});if(x.scope!=='all')x.scope='limited'}});
      await saveRoster('تحديث مواقع المشرفين');$('#supSave').textContent='حُفظ '+fmt(Date.now());}
    catch(e){$('#supSave').textContent=errMsg(e)}
    renderSup()},1500);
  renderSup();
}
function renderSup(){
  const box=$('#supBox');box.innerHTML='';
  $('#supTab').hidden=!me.owner;
  if(!me.owner){box.appendChild(el('div',{className:'empty'},'هذه الصفحة للأدمن فقط.'));return}
  const ms=roster.members.filter(m=>!supRole||m.role===supRole);
  if(!ms.length){box.appendChild(el('div',{className:'empty'},supRole==='supervisor'?'لا يوجد مشرفون بعد. أضفهم من تبويب «الفريق والصلاحيات».':'لا يوجد أحد هنا بعد.'));return}
  const wrap=el('div',{className:'scroll'});const t=el('table',{className:'mx'});
  t.innerHTML='<thead><tr><th class="nm" scope="col">العضو</th><th class="all" scope="col">كل المواقع</th>'+PERM_SITES().map(s=>'<th scope="col">'+esc(s.name)+'</th>').join('')+'<th class="acts" scope="col">الأعمال المسموحة</th></tr></thead>';
  const tb=el('tbody');
  ms.forEach(st=>{
    const full=st.scope==='all',all=full||st.allSites===true,tr=el('tr');
    const nm=el('td',{className:'nm'});const w=el('span',{className:'who'},st.name||'عضو');w.appendChild(el('span',{className:'sub'},(ROLES[st.role]||'عضو')+' · '+(all?'كل المواقع':((st.sites||[]).length+' من '+PERM_SITES().length))));nm.appendChild(w);tr.appendChild(nm);
    const ta=el('td',{className:'all'});const ca=el('input',{type:'checkbox',checked:all,disabled:full,title:full?'صلاحيته عامة؛ غيّرها من «الفريق والصلاحيات»':'كل المواقع'});ca.setAttribute('aria-label','كل المواقع لـ '+(st.name||'العضو'));
    ca.onchange=()=>queueAccess(st.id,{allSites:ca.checked});ta.appendChild(ca);tr.appendChild(ta);
    PERM_SITES().forEach(s=>{const td=el('td');const c=el('input',{type:'checkbox',checked:all||(st.sites||[]).includes(s.id),disabled:all});c.setAttribute('aria-label',s.name+' لـ '+(st.name||'العضو'));
      c.onchange=()=>{const set=new Set(st.sites||[]);if(c.checked)set.add(s.id);else set.delete(s.id);
        if(!set.size){toast('يبقى موقع واحد على الأقل؛ لإيقاف العضو أزله من «الفريق والصلاحيات»');c.checked=true;return}
        queueAccess(st.id,{allSites:false,sites:[...set]})};
      td.appendChild(c);tr.appendChild(td)});
    tr.appendChild(el('td',{className:'acts'},full?'كل الأعمال':((st.acts||[]).map(a=>ACTS[a]).join('، ')||'لا شيء')));
    tb.appendChild(tr);
  });
  t.appendChild(tb);wrap.appendChild(t);box.appendChild(wrap);
  const sum=el('div',{className:'sumrow'});
  PERM_SITES().forEach(s=>sum.appendChild(el('span',{className:'pill'},s.name+': '+ms.filter(m=>siteAllowed(m,s.id)).length)));
  box.appendChild(el('h3',{style:'margin:20px 0 0;font-size:16px'},'عدد من يدخل كل صفحة'));box.appendChild(sum);
  box.appendChild(el('p',{className:'small muted',style:'margin-top:12px'},'لتغيير الأعمال المسموحة أو الدور أو كلمة المرور، استخدم تبويب «الفريق والصلاحيات».'));
}

/* ---------- السجل ---------- */
async function loadHist(){
  if(!me.owner)return;
  try{const list=await gh('/commits?path='+encodeURIComponent('panel/data/sites')+'&sha='+BRANCH+'&per_page=40');
    hist=(list||[]).map(c=>{const msg=c.commit.message||'',m=msg.match(/\[site:([\w-]+)\]/);return m?{sha:c.sha,parent:(c.parents[0]||{}).sha,site:m[1],note:msg.replace(/\s*\[site:[\w-]+\]\s*$/,'').replace(/^لوحة التحكم:\s*/,''),at:Date.parse(c.commit.author.date)}:null}).filter(Boolean)}catch(e){hist=[]}
  renderHist();
}
function renderHist(){
  const box=$('#hist');box.innerHTML='';
  if(!me.owner){box.appendChild(el('div',{className:'empty'},'السجل متاح للأدمن فقط.'));return}
  if(!hist.length){box.appendChild(el('div',{className:'empty'},'لم يُنشر شيء بعد.'));return}
  hist.forEach(h=>{
    const c=el('article',{className:'card'});c.appendChild(el('h3',null,siteName(h.site)));
    c.appendChild(el('div',{className:'meta'},fmt(h.at)));c.appendChild(el('p',{style:'margin:0 0 8px'},h.note));
    const r=el('button',{className:'btn'},'استرجاع ما قبل هذا النشر');
    r.onclick=()=>dialog('استرجاع النسخة السابقة؟',el('p',null,'ستعود «'+siteName(h.site)+'» إلى ما كانت عليه قبل هذا النشر، ويُسجَّل ذلك في السجل.'),[['إلغاء'],['استرجاع','pri',async()=>{
      try{const old=h.parent?await readJson(DATA+'sites/'+h.site+'.json',h.parent):{data:null};
        await writeJson(DATA+'sites/'+h.site+'.json',Object.assign(old.data||{},{updatedAt:Date.now()}),'لوحة التحكم: '+siteName(h.site)+' — استرجاع نسخة '+fmt(h.at)+' [site:'+h.site+']');
        pub[h.site]=old.data||{};delete pub[h.site].updatedAt;if(h.site===cur)send();toast('اُسترجعت النسخة');loadHist()}catch(e){toast(errMsg(e));return false}}]]);
    c.appendChild(r);box.appendChild(c);
  });
}

/* ---------- التبويبات والمعاينة ---------- */
function showTab(t){document.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===t));document.querySelectorAll('.view').forEach(v=>v.classList.toggle('on',v.id==='v-'+t))}
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>showTab(b.dataset.tab));
window.addEventListener('message',e=>{
  const f=$('#frame');if(e.source!==f.contentWindow||!e.data||typeof e.data.type!=='string')return;
  const m=e.data;
  if(m.type==='cms:index'){
    if(m.site&&m.site!==cur&&SITES.find(s=>s.id===m.site)){
      if(!allowedSites().find(s=>s.id===m.site)){toast('هذه الصفحة خارج نطاق صلاحيتك');loadSite(cur);return}
      cur=m.site;renderSites();loadPub(cur).then(send);
    }
    idx={items:m.items||[],vars:m.vars||[]};$('#frameLoad').style.display='none';
    f.contentWindow.postMessage({type:'cms:pickmode',on:$('#pickMode').checked},'*');
    send();renderList();renderEditor();renderDraftBar();
  }
  if(m.type==='cms:pick')select(m.key,true);
  if(m.type==='cms:applied'){missing=m.missing||[];renderBanner()}
});

/* ---------- الدخول ---------- */
function setWho(){
  $('#whoName').textContent=me.owner?'الأدمن':me.staff?me.staff.name:'';
  const r=$('#whoRole');r.hidden=!(me.owner||me.staff);
  r.textContent=me.owner?'الأدمن · صلاحية كاملة':me.staff?(ROLES[me.staff.role]||'عضو')+' · '+(me.staff.scope==='all'?'صلاحية عامة':'صلاحية محدودة'):'';
  $('#logout').hidden=!me.known;
  renderSites();renderDraftBar();renderEditor();renderReqs();renderTeam();renderSup();renderHist();
}
async function enter(){
  me.known=true;$('#login').hidden=true;setWho();
  loadSite(allowedSites().find(s=>s.id===cur)?cur:(allowedSites()[0]||SITES[0]).id);
  loadReqs();loadHist();
  clearInterval(enter.t);enter.t=setInterval(()=>{if(!document.hidden)loadReqs()},90000);
}
$('#loginForm').addEventListener('submit',async e=>{
  e.preventDefault();const err=$('#lgErr'),btn=$('#lgBtn');err.textContent='';
  const email=$('#lgEmail').value.trim(),pw=$('#lgPw').value;
  if(!email||!pw){err.textContent='اكتب البريد وكلمة المرور';return}
  btn.disabled=true;btn.textContent='جارٍ التحقق…';
  try{
    const h=await emailHash(email);await loadRoster();
    const m=roster.members.find(x=>x.emailHash===h);
    if(m){
      let k;try{k=await open_(pw,m.vault)}catch(_){throw new Error('pw')}
      sess={role:'staff',req:k,id:m.id};saveSess();me={owner:false,staff:m,known:true};await enter();return;
    }
    if(roster.owner&&roster.owner.emailHash&&roster.owner.emailHash!==h)throw new Error('email');
    const v=await getVault();if(!v)throw new Error('novault');
    let tok=null;for(const en of (v.entries||[])){try{tok=await open_(pw,en);break}catch(_){}}
    if(!tok)throw new Error('pw');
    let repo=null;try{repo=await gh('',{},tok)}catch(_){throw new Error('tok')}
    if(!repo||!(repo.permissions&&repo.permissions.push))throw new Error('tok');
    sess={role:'owner',tok};adminPw=pw;
    if(roster.reqKey){try{sess.req=await open_(pw,roster.reqKey)}catch(_){}}
    saveSess();me={owner:true,staff:null,known:true};
    if(!roster.owner||!roster.owner.emailHash){await loadRoster();roster.owner={emailHash:h};await saveRoster('اعتماد بريد الأدمن');toast('اعتُمد بريدك للدخول في المرات القادمة')}
    await enter();
  }catch(x){const M={novault:'تعذّر قراءة ملف مفتاح الأدمن من الموقع؛ حدّث الصفحة وأعد المحاولة',
      email:'هذا البريد غير مسجّل في اللوحة. اكتب بريد الأدمن الذي دخلت به أول مرة، أو بريدك الذي أعطاك إياه الأدمن',
      pw:'البريد صحيح، لكن كلمة المرور غير صحيحة',
      tok:'كلمة المرور صحيحة، لكن مفتاح GitHub المحفوظ خلفها انتهت صلاحيته أو لا يملك صلاحية النشر. اضغط «نسيت كلمة المرور؟» وضع مفتاحاً جديداً'};
    err.textContent=M[x&&x.message]||'تعذّر الاتصال، تأكد من الإنترنت وأعد المحاولة'}
  finally{btn.disabled=false;btn.textContent='دخول'}
});
/* ---------- نسيت كلمة المرور ---------- */
$('#forgotBtn').onclick=()=>{$('#loginForm').hidden=true;$('#resetForm').hidden=false;$('#rsEmail').value=$('#lgEmail').value.trim();$('#rsTok').focus()};
$('#rsBack').onclick=()=>{$('#resetForm').hidden=true;$('#loginForm').hidden=false};
$('#resetForm').addEventListener('submit',async e=>{
  e.preventDefault();const err=$('#rsErr'),btn=$('#rsBtn');err.textContent='';
  const tok=$('#rsTok').value.trim(),email=$('#rsEmail').value.trim(),pw=$('#rsPw').value,pw2=$('#rsPw2').value;
  if(!tok){err.textContent='الصق مفتاح GitHub';return}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){err.textContent='اكتب بريداً صحيحاً';return}
  if(pw.length<12){err.textContent='كلمة المرور 12 حرفاً على الأقل';return}
  if(pw!==pw2){err.textContent='كلمتا المرور غير متطابقتين';return}
  btn.disabled=true;btn.textContent='جارٍ التحقق من المفتاح…';
  try{
    const repo=await gh('',{},tok);
    if(!repo){err.textContent='المفتاح لا يصل إلى مستودع naim-apple-sample';return}
    if(!(repo.permissions&&repo.permissions.push)){err.textContent='المفتاح لا يملك صلاحية تعديل الملفات (Contents: Read and write)';return}
    sess={role:'owner',tok};
    btn.textContent='جارٍ الحفظ…';
    const v=await seal(pw,tok);
    await writeJson('vault.json',{note:'مفتاح النشر مشفّر بكلمة مرور الأدمن (AES-GCM + PBKDF2). لا تحذف هذا الملف.',entries:[Object.assign({who:'admin'},v)]},'لوحة التحكم: تعيين كلمة مرور جديدة للأدمن');
    await loadRoster();roster.owner={emailHash:await emailHash(email)};
    if(roster.reqKey)delete roster.reqKey; // كان مشفّراً بالكلمة القديمة؛ يُحفظ من جديد من تبويب الفريق
    await saveRoster('تحديث بريد الأدمن بعد استعادة الدخول');
    adminPw=pw;saveSess();me={owner:true,staff:null,known:true};
    $('#resetForm').hidden=true;$('#loginForm').hidden=false;['#rsTok','#rsPw','#rsPw2'].forEach(x=>$(x).value='');
    toast('حُفظت كلمة المرور الجديدة، وصارت هي كلمة مرور اللوحتين');
    await enter();
  }catch(x){sess={};err.textContent=x&&x.status===401?'المفتاح غير صالح أو منتهي':errMsg(x)}
  finally{btn.disabled=false;btn.textContent='حفظ كلمة المرور الجديدة'}
});
$('#logout').onclick=()=>{sess={};adminPw=null;try{sessionStorage.removeItem('cms-sess')}catch(e){}location.reload()};

(async function boot(){
  await loadFamilies();
  setTimeout(()=>{const q=$('#q');if(q&&/@/.test(q.value)){q.value='';renderList()}},800);
  renderSites();renderList();renderDraftBar();
  if(sess.role){
    try{await loadRoster();
      if(sess.role==='owner'&&sess.tok){me={owner:true,staff:null,known:true};await enter();return}
      if(sess.role==='staff'&&sess.req){const m=staffById(sess.id);if(m){me={owner:false,staff:m,known:true};await enter();return}}
    }catch(e){}
    sess={};saveSess();
  }
  $('#login').hidden=false;$('#lgEmail').focus();
})();
}
