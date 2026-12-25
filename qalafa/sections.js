/* أقسام صفحة القلافة: البيانات الأصلية + العرض + صور تتبدّل تلقائياً
   التعديلات المحفوظة من «إدارة الأقسام» في قاعدة بيانات اللوحة: pages/qalafa-sections */
(function(){
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- البيانات الأصلية ---------- */
const DEF={
 ranks:[
  {n:'الأستاد',r:'كبير القلاليف',d:'المهندس والمصمم والمشرف العام؛ يحدد قياسات السفينة وتوازنها بالفطرة والخبرة، ويتعاقد مع التاجر أو النوخذة.'},
  {n:'المجدمي',r:'نائب الأستاد',d:'رئيس العمال الميداني؛ يوزّع المهام اليومية ويراقب دقة النجارة والتثبيت.'},
  {n:'القلاف',r:'الحرفي المتمرس',d:'ينحت بالجدوم، وينشر الألواح، ويركّب الأضلاع والألواح الخارجية.'},
  {n:'القلفاط',r:'مختص الكلفات',d:'يحشو الشقوق بخيوط القطن والزيت ويعزل بدن السفينة.'},
  {n:'التابع',r:'المتدرب',d:'يناول الأدوات ويجهّز المسامير ويشعل النار لتليين الألواح، ويتدرج في الصنعة.'}],
 tools:[
  ['القطع والنحت','الجدوم (القدوم)','أداة تشبه الفأس الصغيرة لنحت الجذوع وتشكيل انحناءات الهيكل.'],['القطع والنحت','منشار الشراح','منشار كبير يعمل عليه شخصان لشق الجذوع إلى ألواح طويلة.'],['القطع والنحت','منشار التدوير','منشار رفيع لقص القطع الدائرية والمنحنية.'],['القطع والنحت','المناقر','أزاميل لحفر التجاويف وتجهيز أماكن الوصلات والمسامير؛ منها «الجبيب» و«منقر الكلفات».'],
  ['القياس والتوازن','الهندازة','أداة يضبط بها الأستاذ زاوية ميلان المقدمة والمؤخرة.'],['القياس والتوازن','البلد (الشاقول)','خيط يتدلى منه ثقل معدني لضبط استقامة الهيكل.'],['القياس والتوازن','المطمار','خيط مغموس بالمغرة يُضرب على الخشب لرسم خطوط القص.'],['القياس والتوازن','الجوني','الزاوية لضبط استواء الهيكل.'],['القياس والتوازن','القلم والمغر','جريدة نخل يخطط بها القلاف، ورمل أحمر من جزيرة أبو موسى.'],
  ['الثقب والتثبيت','المجدح (المقدح)','مثقاب يدوي يُدار بقوس خشبي ووتر جلدي؛ ومن المجادح التفشيت والتبليط والتيسيير والكوبار.'],['الثقب والتثبيت','الشبا والكلبات','أدوات شد وضغط لإمساك الألواح أثناء التركيب.'],['الثقب والتثبيت','المطارق','لدق المسامير الحديدية الطويلة، ومنها «المشلوخة».'],
  ['التنعيم والعزل','الرندة والمبرد','لقشط الزوائد وتسوية السطح الخارجي.'],['التنعيم والعزل','الجلامة ومطرقة الكلفات','لحشو خيوط القطن في الفواصل الضيقة بين الألواح.'],['التنعيم والعزل','المسن','لشحذ الأدوات.'],['التنعيم والعزل','الصيخ','لانحناء الأضلاع.']
 ].map(t=>({g:t[0],n:t[1],d:t[2]})),
 woods:[
  {k:'العمود الفقري',n:'الساج',d:'منه البيص والميل والأستير وألواح البدن؛ يقاوم الماء والديدان البحرية ويلين عند التسخين.'},
  {k:'الأضلاع',n:'القُرط والسبيط',d:'أخشاب صلبة ذات تقوّس طبيعي تُصنع منها الشلامين والركب.'},
  {k:'الصواري',n:'الفيني والجنقلي',d:'طويلة مستقيمة خفيفة نسبياً، منها الدقل والفرمن والمجاديف.'},
  {k:'العزل',n:'الفتايل',d:'خيوط قطن أو قنب تُحشى بين الألواح فتتمدد بماء البحر وتغلق المسام.'},
  {k:'اللمعان والمرونة',n:'الصل',d:'زيت يُطلى به الجزء العلوي من السفينة ليكسب الخشب مرونة ويقاوم الرطوبة.'},
  {k:'حماية القاع',n:'الشونة',d:'يُطلى بها قاع السفينة المغمور لحمايته من الديدان البحرية.'}],
 ships:[
  {n:'البوم',d:'أضخم سفن النقل التجاري البعيد إلى الهند وشرق أفريقيا؛ مقدمته ومؤخرته مدببتان، وتبرز في مقدمته خشبة «الصاطور».'},
  {n:'البغلة',d:'سيدة السفن الكبيرة قديماً، بمؤخرة مربعة مزخرفة ثقيلة الحركة، اندثرت في النصف الأول من القرن العشرين.'},
  {n:'الجالبوت',d:'سفينة الغوص على اللؤلؤ، بمقدمة عمودية مستقيمة ومؤخرة مربعة مزخرفة.'},
  {n:'السنبوك',d:'سفينة رشيقة للغوص والتجارة الساحلية، مقدمته انسيابية تشبه رقبة البجعة.'},
  {n:'البتيل والبقارة',d:'سفن رشيقة وسريعة للغوص والتجارة الساحلية.'},
  {n:'الشوعي والبانوش',d:'قوارب متوسطة وصغيرة لصيد الأسماك ونقل الركاب والبضائع بين الجزر.'}],
 gloss:[['العمارة','ساحة بناء السفن وصيانتها على الساحل، والجمع عماير.'],['الأستاذ','كبير القلاليف ومهندس السفينة.'],['الأوشار','بناء سفينة جديدة.'],['العشار','إصلاح سفينة قديمة.'],['البيص','عارضة القاعدة السفلية للسفينة.'],['الميل والأستير','عمود المقدمة المائل وعمود المؤخرة.'],['الصدر والتفر','«الصدر» مقدمة السفينة، و«التفر» مؤخرتها.'],['الشلامين','أضلاع السفينة الداخلية المقوّسة، مفردها شلمان.'],['الفنّة','المساحة المرتفعة في مقدمة أو مؤخرة سطح السفينة.'],['الدقل','الصاري العمودي.'],['الفرمن','العارضة الأفقية للشراع.'],['السكان','دفة السفينة.'],['اليزوة','طاقم البحارة.'],['الكلفات','حشو الفواصل بين الألواح بالفتيل.'],['الفزعة','اليوم الذي يجتمع فيه الناس لكلفات السفينة.'],['الفتيل','خيوط القطن أو القنب التي تُحشى بين الألواح.'],['الصل','زيت تُطلى به السفينة (يختلف تعريفه بين المصادر).'],['الودك','دهن يُطلى به البدن.'],['الجرار','إنزال السفينة إلى البحر على الطعوم بصوت النهّام.'],['النهّام','قائد أهازيج العمل والبحر.'],['العدّة','أدوات القلاف.'],['الجفير والزنبيل','ما تُحفظ فيه عدّة القلاف.']].map(g=>({n:g[0],d:g[1]})),
 life:[
  {n:'التكافل داخل العمارة',d:'يبدأ العمل صباحاً بالبسملة والدعاء، والطعام الجماعي (الريوق والغداء) داخل الورشة مظهر للأخوة بين الأستاذ والتوابع.'},
  {n:'أهازيج النهمة',d:'فن العمل الجماعي بقيادة «النهّام» لتوحيد الجهد عند سحب السفينة أو رفع الأشرعة والتجديف، ومن ألوانه: اليامال، الخطفة، المداوي، الحدادي، والفجري.'},
  {n:'رحلات السفر الموسمية',d:'تنطلق الأبوام من فرضة المنامة في أكتوبر نحو البصرة للتمور، ثم الهند للأخشاب والتوابل، فشرق أفريقيا لأعمدة القندل، وتعود في أبريل ومايو مع رياح الكوس.'},
  {n:'رطانة القلاليف',d:'لغة سرية داخل العمارة لحفظ أسرار التسعير وتقييم الخشب أو التنبيه لوجود غريب، بإدخال مقاطع ثابتة أو قلب الحروف والنطق بسرعة.',x:'«العدة فيها منقر» تنبيه بوجود امرأة قرب العمل فيغضّ الحرفيون أبصارهم.'}],
 story:[
  {n:'1908',d:'يذكر لوريمر بناء السفن مورد رزق رئيسياً لسكان «نعيم الكبيرة»، وصنّاع سفن في «الجبله»، دون أسماء.',s:'لوريمر، ص 1161 و220'},
  {n:'1356هـ (1937–1938)',d:'يصف التقرير السنوي موقع مستشفى الحكومة في حي النعيم «على الساحل قرب ساحات بناء السفن».',s:'التقرير السنوي 1356هـ'},
  {n:'العصر الذهبي',d:'نحو 75 عمارة نشطة، وهاجر قلاليف من النعيم إلى الكويت وعمان وقطر وأسسوا هناك عماير كبرى.',s:'بحث القلافة'},
  {n:'1972',d:'ردم ساحل النعيم ونقل ما تبقى من العماير إلى المنطقة الصناعية قرب شارع الملك فيصل وسوق الحدادة.',s:'بحث القلافة'},
  {n:'يونيو 1990',d:'رد رسمي بعدم السماح للأساتذة بمزاولة صناعة السفن، ثم أزيلت مواقع الخشب والحدادة.',s:'محاضرة «حبّات سبحة واحدة»'},
  {n:'2026',d:'بقيت عمارة التيتون شاهداً أخيراً حتى رحيل صاحبها.',s:'محاضرة «حبّات سبحة واحدة»'}],
 people:[
  {n:'الحاج محمد نجيب التيتون (بوفارس)',d:'ولد 1954، عمل أكثر من خمسين عاماً، وألّف «تاريخ صناعة السفن في البحرين والخليج»، ورحل عام 2026.'},
  {n:'عيسى عبدالله الناصر',d:'صانع نماذج السفن.'},
  {n:'موقّعو مخاطبة 1990',d:'عبدالله محمد علي، محمد علي إسماعيل، حسن أحمد.'}],
 fam:['التيتون','آل نوح','مرهون','القلاف (الراس رماني)','الأستاذ','النشيط','النشابة','آل رحمة','العفو','الستراوي','حيدر','حمّاد','السندي','أبوعلي','السِكْري','الحواج','درويش','الإسكافي'].map((n,i)=>({n,k:i<7}))
};

/* الحقول التي تظهر في «إدارة الأقسام» لكل قسم */
const SCHEMA={
 ranks:{sec:'ranks',title:'أهل العمارة',item:'شخص/رتبة',f:[['n','الاسم'],['r','الصفة'],['d','الوصف',1]]},
 tools:{sec:'tools',title:'العدّة',item:'أداة',f:[['g','المجموعة'],['n','اسم الأداة'],['d','الوصف',1]]},
 woods:{sec:'woods',title:'الأخشاب ومواد العزل',item:'مادة',f:[['k','الوسم الصغير'],['n','الاسم'],['d','الوصف',1]]},
 ships:{sec:'ships',title:'السفن',item:'سفينة',f:[['n','اسم السفينة'],['d','الوصف',1]]},
 gloss:{sec:'gloss',title:'المعجم',item:'مصطلح',f:[['n','المصطلح'],['d','المعنى',1]]},
 life:{sec:'life',title:'حياة البحر',item:'بطاقة',f:[['n','العنوان'],['d','النص',1],['x','عبارة مميزة (اختياري)']]},
 story:{sec:'story',title:'الحكاية',item:'حدث',f:[['n','التاريخ'],['d','الحدث',1],['s','المصدر']]},
 people:{sec:'people',title:'الأعلام',item:'شخصية',f:[['n','الاسم'],['d','النبذة',1]]},
 fam:{sec:'people',title:'الأعلام: عوائل القلافة',item:'عائلة',f:[['n','اسم العائلة'],['d','نبذة عن العائلة ودورها في القلافة (اترك سطراً فارغاً بين الفقرات)',1],['s','المصدر / الراوي'],['k','مميزة باللون',2]]}
};

/* رسوم السفن الأصلية */
const HULL={
 'البوم':['<path d="M120 10V62" stroke="#4a2e0a" stroke-width="3"/><path d="M122 14 Q170 40 168 62 L122 62Z" fill="#f6efe1" stroke="#cdbfa6"/>','M14 40 L56 62 H180 L222 40 L196 84 Q120 92 44 84 Z'],
 'البغلة':['<path d="M110 8V60M150 20V60" stroke="#4a2e0a" stroke-width="3"/><rect x="22" y="40" width="26" height="20" fill="#c99a4a" stroke="#6b4310"/>','M22 40 L22 84 Q120 92 200 84 L224 48 L190 60 H22 Z'],
 'الجالبوت':['<path d="M120 14V62" stroke="#4a2e0a" stroke-width="3"/><path d="M122 18 Q160 42 160 62 L122 62Z" fill="#f6efe1" stroke="#cdbfa6"/>','M30 56 L30 84 Q120 92 210 84 L212 46 L200 62 H30 Z'],
 'السنبوك':['<path d="M115 16V62" stroke="#4a2e0a" stroke-width="3"/><path d="M117 20 Q155 44 154 62 L117 62Z" fill="#f6efe1" stroke="#cdbfa6"/>','M26 58 L36 84 Q120 92 196 84 Q226 70 218 34 Q214 56 196 62 H26 Z'],
 'البتيل والبقارة':['<path d="M118 18V62" stroke="#4a2e0a" stroke-width="3"/>','M30 60 L40 84 Q120 90 200 84 L220 44 L196 62 H30 Z'],
 'الشوعي والبانوش':['<path d="M120 28V64" stroke="#4a2e0a" stroke-width="3"/>','M50 64 L60 86 Q120 92 180 86 L200 58 L182 66 H50 Z']};
const hull=(c,bow)=>`<svg viewBox="0 0 240 110" aria-hidden="true"><path d="M10 92 Q120 100 230 92" stroke="#3ba3cf" stroke-width="3" fill="none" opacity=".5"/>${c}<path d="${bow}" fill="#9a6420"/></svg>`;
const shipSvg=n=>{const h=HULL[n]||HULL['البوم'];return hull(h[0],h[1])};

/* ---------- عرض الصور المتبدّلة ---------- */
let SEC=5;const GALS=new Set();let tick=null;
const REG=[];
function slides(list,cls){
 list=(list||[]).filter(p=>p&&p.src);if(!list.length)return '';
 const F=window.qView?window.qView.fig:(p,on)=>`<figure class="${on?'on':''}"><img src="${E(p.src)}" alt="${E(p.cap||'')}" loading="lazy" decoding="async">${p.cap?`<figcaption>${E(p.cap)}</figcaption>`:''}</figure>`;
 return `<div class="qg ${cls||''}" data-n="${list.length}" data-r="${REG.push(list)-1}">${list.map((p,i)=>F(p,!i)).join('')}${list.length>1?`<div class="qd">${list.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div>`:''}<span class="qv-zoom" aria-hidden="true">⤢</span></div>`;
}
function show(g,i){const f=g.querySelectorAll('figure'),d=g.querySelectorAll('.qd i');g.__i=(i+f.length)%f.length;f.forEach((x,k)=>x.classList.toggle('on',k===g.__i));d.forEach((x,k)=>x.classList.toggle('on',k===g.__i))}
function arm(root){root.querySelectorAll('.qg[data-n]').forEach(g=>{if(g.__armed)return;g.__armed=1;g.__i=0;g.tabIndex=0;g.setAttribute('role','button');
  const many=+g.dataset.n>1;g.setAttribute('aria-label',many?'عرض الصورة مكبّرة، وEnter للصورة التالية':'عرض الصورة مكبّرة');
  g.addEventListener('click',e=>{e.stopPropagation();const l=REG[+g.dataset.r]||[];if(window.qView)window.qView.open(l,g.__i);else if(g.__next)g.__next()});
  if(many){GALS.add(g);g.__next=()=>{show(g,g.__i+1);g.__hold=1}}});restart()}
/* Enter: الصورة التالية في العرض المحدد، أو في العرض الظاهر على الشاشة */
document.addEventListener('keydown',e=>{
 if(e.key!=='Enter'||e.altKey||e.ctrlKey||e.metaKey)return;
 const a=document.activeElement;
 if(a&&a.__next){e.preventDefault();a.__next();return}
 if(a&&(/^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(a.tagName)||a.isContentEditable||a.closest('[data-cms-ui],#secA,#stgA')))return;
 const H=innerHeight;let best=null,bv=0;
 document.querySelectorAll('.qg[data-n],#canvas').forEach(g=>{if(!g.__next||(g.dataset.n&&+g.dataset.n<2))return;const r=g.getBoundingClientRect(),v=Math.max(0,Math.min(r.bottom,H)-Math.max(r.top,0))*Math.max(0,Math.min(r.right,innerWidth)-Math.max(r.left,0));if(v>bv){bv=v;best=g}});
 if(best){e.preventDefault();best.__next()}
});
function restart(){clearInterval(tick);if(RM)return;tick=setInterval(()=>{GALS.forEach(g=>{if(!g.isConnected){GALS.delete(g);return}if(g.__hold){g.__hold=0;return}show(g,g.__i+1)})},SEC*1000)}

const css=document.createElement('style');
css.textContent=`.qg[role=button]{cursor:pointer}.qg:focus-visible,#canvas:focus-visible{outline:3px solid var(--gold,#c9a14a);outline-offset:3px}
.qg{position:relative;overflow:hidden;border-radius:14px;aspect-ratio:16/10;margin-bottom:14px;background:rgba(0,0,0,.06)}
.qg figure{position:absolute;inset:0;margin:0;opacity:0;transition:opacity 1s ease}.qg figure.on{opacity:1}
.qg img{width:100%;height:100%;object-fit:cover;display:block}
.qg figcaption{position:absolute;inset:auto 0 0 0;padding:16px 12px 8px;font-size:12px;color:#fff;background:linear-gradient(transparent,rgba(0,0,0,.55));text-align:start}
.qd{position:absolute;top:8px;left:10px;display:flex;gap:4px;z-index:2}.qd i{width:6px;height:6px;border-radius:50%;background:#fff;opacity:.55;box-shadow:0 0 0 1px rgba(0,0,0,.25);transition:.3s}.qd i.on{opacity:1;transform:scale(1.3)}
.qg.big{aspect-ratio:16/7;border-radius:24px;margin:30px 0 0;box-shadow:0 20px 50px rgba(60,40,10,.14)}
.qg.big figcaption{font-size:13px;padding:22px 18px 12px}
@media(max-width:700px){.qg.big{aspect-ratio:16/10}}
.ship .qg{aspect-ratio:240/130}
.wood.has-ph{justify-content:flex-start}.wood .qg{margin:-6px -6px 14px;border-radius:14px}
.ev .qg{max-width:420px;margin:10px 0 6px}
.term .qg{aspect-ratio:16/9;margin-bottom:10px}
.lcard p{text-align:justify}
.fam button{background:var(--card,#fff);color:inherit;border:0;border-radius:999px;padding:7px 14px 7px 12px;font:inherit;font-weight:700;font-size:14px;box-shadow:0 1px 0 var(--line);cursor:pointer;display:inline-flex;align-items:center;gap:6px;transition:transform .2s,box-shadow .2s}
.fam button.k{background:var(--teak);color:#fff}.fam button:hover{transform:translateY(-2px)}
.fam button[aria-expanded=true]{box-shadow:0 0 0 3px var(--gold,#c9a14a)}
.fam .car{font-style:normal;font-size:11px;opacity:.6;transition:transform .2s}.fam button[aria-expanded=true] .car{transform:rotate(180deg)}
.fam .fd{width:6px;height:6px;border-radius:50%;background:var(--gold,#c9a14a)}.fam button.k .fd{background:#fff}
.famBox{max-width:820px;margin:18px auto 0;background:var(--card,#fff);border-radius:22px;padding:20px 22px;box-shadow:0 18px 40px -18px rgba(60,40,10,.35);text-align:start}
.famBox .fb-h{display:flex;align-items:center;gap:10px;margin-bottom:10px}.famBox h3{margin:0;flex:1;font-size:21px;color:var(--teak)}
.famBox .fb-x{border:0;background:var(--line,#eee);color:inherit;border-radius:50%;width:32px;height:32px;cursor:pointer;font:inherit}
.famBox p{line-height:1.95;margin:0 0 10px;text-align:justify}.famBox .fb-empty{color:var(--muted,#777)}.famBox .fb-s{display:block;color:var(--muted,#777);border-top:1px solid var(--line,#eee);padding-top:8px;margin-top:6px}
.famBox .qg{aspect-ratio:16/8;max-height:380px}
.qs-admin{margin-top:14px;padding:8px 16px;border-radius:999px;background:#0f4c4a;color:#fff;font-weight:700;font-size:13.5px}
@media(prefers-reduced-motion:reduce){.qg figure{transition:none}}`;
document.head.appendChild(css);

/* ---------- العرض ---------- */
const $=id=>document.getElementById(id);
const rv=(cls,inner,extra)=>`<div class="${cls} rv${window.__qsLive?' in':''}"${extra||''}>${inner}</div>`;
let D=JSON.parse(JSON.stringify(DEF)),SP={};  // D: العناصر، SP: صور الأقسام
const ph=it=>slides(it&&it.ph);
const R={
 ranks:()=>{$('rankList').innerHTML=D.ranks.map(r=>rv('rank',`${ph(r)}<h3>${E(r.n)}</h3><em>${E(r.r)}</em><p>${E(r.d)}</p>`)).join('')},
 tools:()=>{
  const tt=$('toolTabs'),tg=$('toolGrid'),groups=[...new Set(D.tools.map(t=>t.g||'أخرى'))];
  const sel=(tt.querySelector('[aria-pressed=true]')||{}).textContent||'الكل';
  tt.innerHTML=['الكل',...groups].map(g=>`<button type="button" aria-pressed="${g===(groups.includes(sel)?sel:'الكل')}">${E(g)}</button>`).join('');
  const show=g=>{const l=g==='الكل'?D.tools:D.tools.filter(t=>(t.g||'أخرى')===g);tg.innerHTML=l.map((t,i)=>`<div class="tool" style="animation-delay:${i*40}ms">${ph(t)}<h3>${E(t.n)}</h3><p>${E(t.d)}</p></div>`).join('');arm(tg)};
  tt.onclick=e=>{const b=e.target.closest('button');if(!b)return;tt.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));show(b.textContent)};
  show(groups.includes(sel)?sel:'الكل')},
 woods:()=>{$('woodList').innerHTML=D.woods.map((w,i)=>rv(`wood w${i%6+1}${w.ph&&w.ph.length?' has-ph':''}`,`${ph(w)}<i>${E(w.k)}</i><h3>${E(w.n)}</h3><p>${E(w.d)}</p>`)).join('')},
 ships:()=>{$('shipGrid').innerHTML=D.ships.map(s=>rv('ship',`${ph(s)||shipSvg(s.n)}<h3>${E(s.n)}</h3><p>${E(s.d)}</p>`)).join('')},
 gloss:()=>{
  const gl=$('glossList'),q=$('q'),em=$('empty');
  const norm=s=>s.replace(/[ًٌٍَُِّْ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');
  const draw=()=>{const v=norm(q.value.trim());const l=D.gloss.filter(g=>!v||norm(g.n+' '+g.d).includes(v));gl.innerHTML=l.map(g=>`<div class="term">${ph(g)}<b>${E(g.n)}</b><p>${E(g.d)}</p></div>`).join('');em.hidden=!!l.length;arm(gl)};
  q.oninput=draw;draw()},
 life:()=>{$('lifeList').innerHTML=D.life.map(l=>rv('lcard',`${ph(l)}<h3>${E(l.n)}</h3><p>${E(l.d)}</p>${l.x?`<div class="secret">${E(l.x)}</div>`:''}`)).join('')},
 story:()=>{$('storyList').innerHTML=D.story.map(s=>rv('ev',`<b>${E(s.n)}</b><p>${E(s.d)}</p>${ph(s)}${s.s?`<small>${E(s.s)}</small>`:''}`)).join('')},
 people:()=>{$('peopleList').innerHTML=D.people.map(p=>rv('card',`${ph(p)}<h3>${E(p.n)}</h3><p>${E(p.d)}</p>`)).join('')},
 fam:()=>{
  const L=$('famList');let B=$('famBox');if(!B){B=document.createElement('div');B.id='famBox';B.className='famBox';B.hidden=true;L.after(B)}
  const open=B.dataset.n||'';
  L.innerHTML=D.fam.map((f,i)=>`<button type="button" class="${f.k?'k':''}" data-fi="${i}" aria-expanded="${f.n===open}" aria-controls="famBox">${E(f.n)}${(f.d||(f.ph&&f.ph.length))?'<i class="fd" aria-hidden="true"></i>':''}<i class="car" aria-hidden="true">▾</i></button>`).join('');
  const show=i=>{const f=D.fam[i];if(!f){B.hidden=true;B.dataset.n='';return}
   B.dataset.n=f.n;B.hidden=false;
   const txt=String(f.d||'').split(/\n\s*\n/).map(p=>p.trim()).filter(Boolean).map(p=>`<p>${E(p).replace(/\n/g,'<br>')}</p>`).join('');
   B.innerHTML=`<div class="fb-h"><h3>عائلة ${E(f.n)}</h3><button type="button" class="fb-x" aria-label="إغلاق">✕</button></div>${slides(f.ph)}${txt||'<p class="fb-empty">لا توجد معلومات منشورة عن هذه العائلة بعد. إن كانت عندك رواية أو صورة عنها، شاركنا بها.</p>'}${f.s?`<small class="fb-s"><b>المصدر:</b> ${E(f.s)}</small>`:''}<button type="button" class="qs-admin" data-admin-only data-cms-ui>✎ إضافة أو تعديل معلومات هذه العائلة</button>`;
   B.querySelector('.fb-x').onclick=()=>{B.hidden=true;B.dataset.n='';L.querySelectorAll('button').forEach(b=>b.setAttribute('aria-expanded','false'))};
   B.querySelector('.qs-admin').onclick=()=>openSectionsAdmin('people','fam:'+i);
   arm(B);L.querySelectorAll('button').forEach(b=>b.setAttribute('aria-expanded',String(+b.dataset.fi===i)))};
  L.onclick=e=>{const b=e.target.closest('button[data-fi]');if(!b)return;const i=+b.dataset.fi;if(B.dataset.n===D.fam[i].n&&!B.hidden){B.querySelector('.fb-x').click();return}show(i);B.scrollIntoView({block:'nearest',behavior:RM?'auto':'smooth'})};
  const k=D.fam.findIndex(f=>f.n===open);if(k>=0)show(k);else{B.hidden=true;B.dataset.n=''}
 }
};
const SECIDS=['ranks','tools','woods','ships','gloss','life','story','people'];
function drawSecPhotos(){
 SECIDS.forEach(id=>{const s=$(id);if(!s)return;const head=s.querySelector('.wrap.center');if(!head)return;
  let box=s.querySelector(':scope > .qs-band');const h=slides(SP[id],'big');
  if(!h){if(box)box.remove();return}
  if(!box){box=document.createElement('div');box.className='wrap qs-band';head.after(box)}
  box.innerHTML=h;arm(box)});
}
function renderAll(){Object.keys(R).forEach(k=>{try{R[k]()}catch(e){console.error(e)}});drawSecPhotos();arm(document)}
function addButtons(){
 SECIDS.forEach(id=>{const s=$(id),head=s&&s.querySelector('.wrap.center');if(!head||head.querySelector('.qs-admin'))return;
  const b=document.createElement('button');b.type='button';b.className='qs-admin';b.setAttribute('data-admin-only','');b.textContent='⚙ إدارة صور ومحتوى هذا القسم';
  b.onclick=()=>openSectionsAdmin(id);head.appendChild(b)});
}

/* ---------- تحميل التعديلات المحفوظة ---------- */
const FS='https://firestore.googleapis.com/v1/projects/naim-panel/databases/(default)/documents/';
const cache={};
const imgURL=id=>cache[id]||(cache[id]=fetch(FS+'images/'+encodeURIComponent(id)).then(r=>r.ok?r.json():null).then(d=>d&&d.fields&&d.fields.data?d.fields.data.stringValue:'').catch(()=>''));
async function resolve(list){return Promise.all((list||[]).map(async p=>p.img?{img:p.img,cap:p.cap||'',fit:p.fit||'',src:p.src||await imgURL(p.img)}:p))}
async function apply(cfg){
 if(!cfg)return;
 if(+cfg.sec>=2)SEC=+cfg.sec;
 const nd=JSON.parse(JSON.stringify(DEF));
 for(const k of Object.keys(R)){if(Array.isArray(cfg.items&&cfg.items[k]))nd[k]=cfg.items[k].map(x=>Object.assign({},x))}
 for(const k of Object.keys(nd)){for(const it of nd[k]){if(it.ph&&it.ph.length)it.ph=await resolve(it.ph)}}
 const sp={};for(const k of Object.keys(cfg.sp||{}))sp[k]=await resolve(cfg.sp[k]);
 D=nd;SP=sp;window.__qsLive=1;renderAll();
}
window.__qalafaSections={DEF,SCHEMA,get:()=>({items:D,sp:SP,sec:SEC}),set:apply,imgURL,SECIDS};
window.openSectionsAdmin=function(id,item){
 const go=()=>window.__sectionsAdmin&&window.__sectionsAdmin(id,item);
 if(window.__sectionsAdmin)return go();
 const x=document.createElement('script');x.src='sections-admin.js?v='+Math.floor(Date.now()/60000);x.onload=go;document.head.appendChild(x);
};

renderAll();addButtons();
fetch(FS+'pages/qalafa-sections').then(r=>r.ok?r.json():null).then(d=>{const s=d&&d.fields&&d.fields.data&&d.fields.data.stringValue;if(s)return apply(JSON.parse(s))}).catch(()=>{});
const m=location.search.match(/[?&]admin=sec(?:tions)?(?::|%3A)?([a-z]*)/);
if(m)addEventListener('load',()=>setTimeout(()=>openSectionsAdmin(m[1]||'ranks'),500));
})();
