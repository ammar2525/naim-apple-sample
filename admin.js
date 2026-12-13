/* لوحة الأدمن — مركز النعيم الثقافي والتراثي
   الدخول: 5 ضغطات على الشعار خلال 3 ثوانٍ ثم كلمة المرور.
   كلمة المرور تفتح اللوحة فقط؛ الحفظ والنشر يحتاجان مفتاح GitHub الخاص بصاحب الحساب، ويُحفظ في متصفحه وحده. */
(function () {
  const REPO = 'ammar2525/naim-apple-sample', BRANCH = 'main';
  const PASS_HASH = 'd931a74fe3bb28deee7f370e404c97740113e325b75c41335fe7798fbbbb67cc';
  const FILES = [['content.json', 'نصوص الموقع والأقسام'], ['east.json', 'نعيم شرق'], ['center.json', 'نعيم وسط'], ['south.json', 'نعيم جنوب'], ['west.json', 'نعيم غرب'], ['burhama.json', 'البرهامة'], ['ch1.json', 'الباب 1'], ['ch2.json', 'الباب 2'], ['ch3.json', 'الباب 3'], ['ch4.json', 'الباب 4'], ['ch5.json', 'الباب 5'], ['ch6.json', 'الباب 6 · العوائل'], ['families.json', 'صفحات العوائل'], ['roles.json', 'المساعدون والصلاحيات']];
  const LBL = { album: 'ألبوم الصور', end: 'الخاتمة', end_geo: 'خاتمة الدراسة الجغرافية', texts: 'النصوص الثابتة', chapters: 'الأبواب الخمسة', regions: 'المناطق الخمس', title: 'العنوان', desc: 'الوصف', name: 'الاسم', tag: 'العبارة القصيرة', page: 'رابط الصفحة', id: 'الرمز', label: 'عنوان القسم', value: 'النص',
    hero: 'التعريف في رأس الصفحة', ui: 'نصوص الصفحة', reads: 'قراءات المقدمة والرسالة والرؤية', center: 'المقدمة', mission: 'الرسالة', vision: 'الرؤية', qalafa: 'القلافة', lecture: 'محاضرة حبّات سبحة واحدة', ships: 'السفن', tools: 'معدات القلافة', zeraa_img: 'صور الزراعة', zeraa: 'الزراعة', history: 'تاريخ النعيم', geo: 'جغرافية النعيم', box: 'الصندوق التعريفي', region: 'المنطقة', axes: 'المحاور', entries: 'المداخل', sub: 'النبذة', feature: 'المعلم الأبرز', list: 'النقاط', kick: 'العبارة فوق عنوان القراءة', sheetTitle: 'عنوان القراءة الكاملة', sheet: 'نص القراءة الكاملة', parts: 'الملفات والأقسام', items: 'في أبواب الملف', extras: 'إشارات أخرى', taf: 'وقفة مأتم شهداء الطف', a: 'المحتوى', x: 'النص', t: 'النوع', r: 'صفوف الجدول', path: 'الموضع في الملف', ch: 'الباب', item: 'المحور', ref: 'المرجع' };
  const TYPES = [['p', 'فقرة'], ['h', 'عنوان فرعي'], ['src', 'مصادر'], ['note', 'ملاحظة'], ['conf', 'تعارض بين المصادر'], ['tbl', 'جدول'], ['img', 'صورة مع تعليق']];
  const ss = { get: k => { try { return sessionStorage.getItem(k) } catch (_) { return null } }, set: (k, v) => { try { sessionStorage.setItem(k, v) } catch (_) {} }, del: k => { try { sessionStorage.removeItem(k) } catch (_) {} } };
  const tok = () => { try { return sessionStorage.getItem('na-token') || localStorage.getItem('na-token'); } catch (_) { return null; } };
  const ls = { get: k => { try { return localStorage.getItem(k) } catch (_) { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch (_) {} }, del: k => { try { localStorage.removeItem(k) } catch (_) {} } };
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const cache = {}, pageObjs = {}; let drawerRender = null;

  let pageFile = null;
  async function load(file) {
    if (file !== 'content.json' && !pageFile) pageFile = file;
    const draft = ss.get('draft:' + file);
    if (draft) { try { const o = JSON.parse(draft); if (!pageObjs[file]) pageObjs[file] = o; return cache[file] = o; } catch (_) {} }
    if (cache[file]) { if (!pageObjs[file]) pageObjs[file] = cache[file]; return cache[file]; }
    const r = await fetch(file + '?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) throw new Error('تعذر تحميل ' + file);
    const o = await r.json(); if (!pageObjs[file]) pageObjs[file] = o;
    if (/^ch\d+\.json$/.test(file)) { const ov = await withAxes(o, file); if (file === 'ch6.json') return cache[file] = await withRegions(ov); return cache[file] = ov; }
    if (file === 'families.json') return cache[file] = await withMembers(o);
    if (file === 'content.json') return cache[file] = await withChapters(o);
    return cache[file] = o;
  }
  /* مناطق العوائل: يختارها المدير من لوحة التحكم (قسم «مناطق العوائل») وتُحفظ في Firebase.
     الاختيار هناك يتقدّم على ما في ch6.json، ولا يغيّر الملف نفسه. إن تعذّر الاتصال تبقى مناطق الملف كما هي. */
  async function withRegions(o) {
    try {
      const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 3000);
      const r = await fetch('https://firestore.googleapis.com/v1/projects/naim-panel/databases/(default)/documents/pages/family-regions', { signal: ctl.signal, cache: 'no-store' });
      clearTimeout(tm); if (!r.ok) return o;
      const d = await r.json(); const raw = d && d.fields && d.fields.data && d.fields.data.stringValue; if (!raw) return o;
      const map = JSON.parse(raw) || {}; const OK = ['', 'east', 'center', 'south', 'west', 'burhama'];
      const nz = n => String(n || '').replace(/^آل\s+/, '').trim();
      const c = JSON.parse(JSON.stringify(o));
      (c.axes || []).slice(0, 2).forEach(a => (a.entries || []).forEach(e => { if (!('region' in e)) return; const v = map[nz(e.name)]; if (typeof v === 'string' && OK.includes(v)) e.region = v; }));
      return c;
    } catch (_) { return o; }
  }
  /* الأفراد والمؤسسات: يضيفها المدير من لوحة التحكم (قسم «الأفراد والمؤسسات») وتُحفظ في Firebase.
     قائمة العائلة المحفوظة هناك تحلّ محل قائمتها في families.json عند العرض، ولا تغيّر الملف. إن تعذّر الاتصال تبقى قائمة الملف. */
  async function withMembers(o) {
    try {
      const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 3000);
      const r = await fetch('https://firestore.googleapis.com/v1/projects/naim-panel/databases/(default)/documents/pages/family-members', { signal: ctl.signal, cache: 'no-store' });
      clearTimeout(tm); if (!r.ok) return o;
      const d = await r.json(); const raw = d && d.fields && d.fields.data && d.fields.data.stringValue; if (!raw) return o;
      const map = JSON.parse(raw) || {}; const c = JSON.parse(JSON.stringify(o)); c.items = c.items || {};
      Object.entries(map).forEach(([k, list]) => { if (!Array.isArray(list)) return; (c.items[k] = c.items[k] || { a: [] }).members = list; });
      return c;
    } catch (_) { return o; }
  }
  /* أبواب الملف الشامل: يرتّبها المدير ويعدّلها من لوحة التحكم (قسم «أبواب الملف الشامل») وتُحفظ في Firebase.
     القائمة المنشورة هناك تحلّ محل chapters في content.json عند العرض، ولا تغيّر الملف. إن تعذّر الاتصال تبقى قائمة الملف. */
  /* محتوى الأبواب: المحاور والمداخل التي ينشرها المدير من لوحة التحكم (قسم «محتوى الأبواب») تحلّ محل axes في chN.json عند العرض.
     لا تغيّر الملف نفسه، وإن تعذّر الاتصال يبقى محتوى الملف. */
  async function withAxes(o, file) {
    try {
      const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 3000);
      const r = await fetch('https://firestore.googleapis.com/v1/projects/naim-panel/databases/(default)/documents/pages/axes-' + file.replace('.json', ''), { signal: ctl.signal, cache: 'no-store' });
      clearTimeout(tm); if (!r.ok) return o;
      const d = await r.json(); const raw = d && d.fields && d.fields.data && d.fields.data.stringValue; if (!raw) return o;
      const axes = JSON.parse(raw); if (!Array.isArray(axes)) return o;
      const c = JSON.parse(JSON.stringify(o)); c.axes = axes; return c;
    } catch (_) { return o; }
  }
  async function withChapters(o) {
    try {
      const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 3000);
      const r = await fetch('https://firestore.googleapis.com/v1/projects/naim-panel/databases/(default)/documents/pages/chapters-list', { signal: ctl.signal, cache: 'no-store' });
      clearTimeout(tm); if (!r.ok) return o;
      const d = await r.json(); const raw = d && d.fields && d.fields.data && d.fields.data.stringValue; if (!raw) return o;
      const list = JSON.parse(raw); if (!Array.isArray(list) || !list.length) return o;
      const c = JSON.parse(JSON.stringify(o)); c.chapters = list.map(x => ({ title: String(x.title || ''), desc: String(x.desc || ''), page: String(x.page || ''), color: String(x.color || '') })); return c;
    } catch (_) { return o; }
  }
  function apply(texts) {
    if (!texts) return;
    document.querySelectorAll('[data-k]').forEach(el => { const t = texts[el.dataset.k]; if (t && typeof t.value === 'string') el.textContent = t.value; });    stats(texts); social(texts); sites(texts);
  }

  function sites(texts) {
    const f = document.querySelector('[data-sites]'); if (!f) return; f.innerHTML = '';
    const v = k => String(((texts[k] || {}).value) || '').trim();
    for (let i = 1; i <= 7; i++) {
      const t = v('site' + i + '_t'), u = v('site' + i + '_url'); if (!t && !u) continue;
      const ok = /^https?:\/\//.test(u);
      const el = document.createElement(ok ? 'a' : 'div'); el.className = 'na-site' + (ok ? '' : ' off');
      if (ok) { el.href = u; if (!u.startsWith(location.origin)) { el.target = '_blank'; el.rel = 'noopener'; } }
      const host = ok ? (u.replace(/^https?:\/\//, '').replace(/\/(index\.html?)?$/i, '').split('/').pop() || '') : 'قريباً';
      el.innerHTML = '<span class="n">' + i + '</span><b data-k="site' + i + '_t"></b>' + (ok ? '' : '<small></small>') + '<i aria-hidden="true">‹</i>';
      el.querySelector('b').textContent = t || ('موقع ' + i); if (!ok) el.querySelector('small').textContent = 'قريباً';
      f.appendChild(el);
    }
    if (!document.getElementById('na-sites-st')) { const st = document.createElement('style'); st.id = 'na-sites-st';
      st.textContent = '[data-sites]{display:flex;gap:10px;max-width:1080px;margin:26px auto 0;padding:4px 16px 8px;overflow-x:auto;scrollbar-width:none;justify-content:center}[data-sites]::-webkit-scrollbar{display:none}[data-sites]:empty{display:none}.na-site{flex:1 1 0;min-width:128px;max-width:200px;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;background:#fff;border:1px solid rgba(0,0,0,.08);border-radius:16px;padding:14px 10px 12px;text-decoration:none;color:#1d1d1f;transition:transform .25s,box-shadow .25s,border-color .25s}.na-site .n{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:#b8862b;color:#fff;font-weight:900;font-size:14px}.na-site b{font-size:13.5px;font-weight:700;line-height:1.45;min-height:2.9em;display:flex;align-items:center}.na-site small{font-size:11.5px;color:#6e6e73;direction:ltr}.na-site i{display:none}a.na-site:hover{transform:translateY(-3px);box-shadow:0 14px 28px -14px rgba(0,0,0,.25);border-color:#b8862b}.na-site.off{opacity:.55}.na-site.off .n{background:#c7c7cc}@media(max-width:820px){[data-sites]{justify-content:flex-start}.na-site{flex:0 0 150px}}[data-theme=dark] .na-site{background:#1c1c1e;color:#f5f5f7;border-color:rgba(255,255,255,.12)}';
      document.head.appendChild(st); }
  }
  function social(texts) {
    const url = String(((texts.insta_url || {}).value) || '').trim(); if (!/^https:\/\/(www\.)?instagram\.com\//.test(url)) return;
    const f = document.querySelector('[data-insta]'); if (!f || f.querySelector('.na-insta')) return;
    const h = (url.match(/instagram\.com\/([^/?#]+)/) || [])[1] || '';
    const a = document.createElement('a'); a.className = 'na-insta'; a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', 'إنستغرام ' + h);
    a.innerHTML = '<span class="ig"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5.5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.3" cy="6.7" r="1.1" fill="#fff" stroke="none"/></svg></span><small dir="ltr">@' + esc(h) + '</small>';
    f.appendChild(a);
    const st = document.createElement('style'); st.textContent = '.na-insta{display:inline-flex;flex-direction:column;align-items:center;gap:4px;text-decoration:none;color:inherit}.na-insta .ig{width:44px;height:44px;border-radius:13px;display:grid;place-items:center;background:radial-gradient(circle at 30% 107%,#fdf497 0%,#fdf497 5%,#fd5949 45%,#d6249f 60%,#285AEB 90%);box-shadow:0 6px 14px -8px rgba(214,36,159,.8);transition:transform .2s}.na-insta:hover .ig{transform:translateY(-3px) scale(1.05)}.na-insta svg{width:26px;height:26px;fill:none;stroke:#fff;stroke-width:2}.na-insta small{font-family:system-ui,Arial,sans-serif;font-size:12px;font-weight:600}[data-insta]{display:flex;justify-content:center;margin-top:28px}.na-insta .ig{width:56px;height:56px;border-radius:16px}.na-insta svg{width:32px;height:32px}.na-insta small{font-size:14px}';
    document.head.appendChild(st);
  }
  let statsDone = false;
  function stats(texts) {
    if (statsDone) return; statsDone = true;
    const code = String(((texts.stats_code || {}).value) || '').trim().toLowerCase();
    if (!/^[a-z0-9-]{2,40}$/.test(code)) return;
    const base = 'https://' + code + '.goatcounter.com';
    if (!ss.get('na-ok') && !/^(localhost|127\.)/.test(location.hostname)) { const s = document.createElement('script'); s.async = true; s.src = 'https://gc.zgo.at/count.js'; s.dataset.goatcounter = base + '/count'; document.head.appendChild(s); }
    const box = document.querySelector('[data-visits]'); if (!box) return;
    fetch(base + '/counter/TOTAL.json').then(r => r.ok ? r.json() : null).then(j => { if (!j || !j.count) return; box.innerHTML = `<span class="vc-l">${esc((texts.stats_label || {}).value || 'عدد الزيارات')}</span> <b class="vc-n">${esc(String(j.count).replace(/\u202f|\s/g, ','))}</b>`; box.hidden = false; }).catch(() => {});
  }

  /* ---------- styles ---------- */
  const css = `
  .na-ov{position:fixed;inset:0;z-index:100;background:rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;padding:16px;font-family:Qomra,Tahoma,sans-serif;direction:rtl}
  .na-box{background:#fff;color:#1d1d1f;border-radius:22px;padding:28px;width:min(380px,100%);box-shadow:0 30px 80px -30px rgba(0,0,0,.5);text-align:center}
  .na-box h2{margin:0 0 6px;font-size:24px;font-weight:900}.na-box p{margin:0 0 16px;color:#6e6e73;font-size:15px}
  .na-in{width:100%;min-height:48px;border-radius:12px;border:1px solid #d2d2d7;padding:0 14px;font:inherit;font-size:18px;text-align:center;letter-spacing:.3em}
  .na-btn{min-height:44px;padding:0 20px;border-radius:999px;border:0;background:#CE9C35;color:#fff;font:inherit;font-weight:700;cursor:pointer}
  .na-btn.ghost{background:#f5f5f7;color:#1d1d1f}.na-btn.dark{background:#1d1d1f}
  .na-row{display:flex;gap:8px;justify-content:center;margin-top:14px;flex-wrap:wrap}
  .na-err{color:#c0392b;font-size:14px;min-height:20px;margin-top:8px}
  .na-panel{position:fixed;inset:0;z-index:100;background:#f5f5f7;color:#1d1d1f;font-family:Qomra,Tahoma,sans-serif;direction:rtl;display:grid;grid-template-rows:auto minmax(0,1fr)}
  .na-top{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:10px 16px;background:rgba(255,255,255,.85);backdrop-filter:blur(14px);border-bottom:1px solid #d2d2d7}
  .na-top b{font-size:17px;font-weight:900;margin-inline-end:auto}
  .na-tabs{display:flex;gap:6px;padding:10px 16px 0;flex-wrap:wrap}
  .na-tab{min-height:38px;padding:0 14px;border-radius:999px;border:1px solid #d2d2d7;background:#fff;font:inherit;font-size:14px;cursor:pointer}
  .na-tab[aria-pressed=true]{background:#1d1d1f;color:#fff;border-color:#1d1d1f}
  .na-body{overflow-y:auto;padding:12px 16px 80px}
  .na-ed{max-width:900px;margin:0 auto}
  .na-f{background:#fff;border-radius:14px;padding:12px 14px;margin:8px 0;border:1px solid #e5e5ea}
  .na-f>legend,.na-lg{font-weight:900;font-size:14px;color:#B8862B;padding:0 4px}
  .na-f details>summary{cursor:pointer;font-weight:900;font-size:15px;list-style:none;display:flex;gap:8px;align-items:center}
  .na-f details>summary::-webkit-details-marker{display:none}
  .na-f details>summary::before{content:"‹";transition:transform .2s;color:#B8862B}
  .na-f details[open]>summary::before{transform:rotate(-90deg)}
  .na-ta{width:100%;min-height:44px;border-radius:10px;border:1px solid #d2d2d7;padding:8px 10px;font:inherit;font-size:16px;line-height:1.7;resize:vertical;background:#fbfbfd}
  .na-ta:focus{outline:2px solid #CE9C35;background:#fff}
  .na-item{border:1px dashed #d2d2d7;border-radius:12px;padding:8px 10px;margin:8px 0;background:#fcfcfd}
  .na-ih{display:flex;gap:6px;align-items:center;margin-bottom:6px;font-size:13px;color:#6e6e73}
  .na-ih span{margin-inline-end:auto}
  .na-s{min-width:32px;min-height:32px;border-radius:8px;border:1px solid #d2d2d7;background:#fff;cursor:pointer;font:inherit}
  .na-s.del{color:#c0392b}
  .na-add{margin-top:6px;min-height:36px;padding:0 14px;border-radius:999px;border:1px dashed #B8862B;background:#fff;color:#B8862B;font:inherit;font-weight:700;cursor:pointer}
  .na-sel{min-height:34px;border-radius:8px;border:1px solid #d2d2d7;font:inherit;margin-bottom:6px}
  .na-msg{position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:101;background:#1d1d1f;color:#fff;padding:10px 18px;border-radius:999px;font-family:Qomra,Tahoma,sans-serif;font-size:15px;max-width:92vw;text-align:center}
  .na-help{font-size:14px;color:#3a3a3c;text-align:start;line-height:1.8;background:#f5f5f7;border-radius:12px;padding:12px 14px;margin:0 0 12px}
  .na-help ol{margin:0;padding-inline-start:20px}

  .na-v2{grid-template-rows:auto minmax(0,1fr)}
  .na-main{display:grid;grid-template-columns:280px minmax(0,1fr);min-height:0}
  .na-side{border-inline-end:1px solid #d2d2d7;background:#fff;overflow-y:auto;padding:12px}
  .na-q{width:100%;min-height:40px;border-radius:10px;border:1px solid #d2d2d7;padding:0 12px;font:inherit;margin-bottom:8px}
  .na-nav details{margin-bottom:6px}.na-nav summary{cursor:pointer;font-weight:900;font-size:14px;padding:8px 6px;color:#1d1d1f}
  .na-nav a{display:block;padding:8px 12px;border-radius:10px;text-decoration:none;color:#3a3a3c;font-size:14px;line-height:1.4}
  .na-nav a:hover{background:#f5f5f7}.na-nav a[aria-current=true]{background:#1d1d1f;color:#fff}
  .na-nav a,.na-nav summary,.na-crumb{font-family:Qomra,Tahoma,sans-serif}
  .na-crumb{font-size:13px;color:#B8862B;font-weight:700;margin:4px 0 10px}
  .na-card{background:#fff;border:1px solid #e5e5ea;border-radius:18px;padding:18px 20px;margin:0 0 14px}
  .na-card h3{margin:0 0 4px;font-size:19px;font-weight:900}.na-card h4{margin:16px 0 6px;font-size:15px}.na-sub{margin:0 0 12px;color:#6e6e73;font-size:14px}
  .na-fd{display:block;margin:10px 0}.na-fd>span{display:block;font-size:13px;font-weight:700;color:#6e6e73;margin-bottom:4px}
  .na-in2{width:100%;min-height:42px;border-radius:10px;border:1px solid #d2d2d7;padding:0 12px;font:inherit;font-size:16px;background:#fbfbfd}
  .na-ta{overflow:hidden}.na-h{font-weight:900;font-size:18px}
  .na-doc{margin-top:8px}.na-blk{position:relative;border-inline-start:4px solid var(--tc);padding:6px 10px 6px 6px;margin:2px 0;border-radius:6px;background:#fff}
  .na-bt{display:flex;gap:4px;justify-content:flex-end;margin-bottom:4px;opacity:.55}.na-blk:hover .na-bt,.na-blk:focus-within .na-bt{opacity:1}
  .na-bt select,.na-bt button{min-height:28px;border-radius:7px;border:1px solid #d2d2d7;background:#fff;font:inherit;font-size:12px;cursor:pointer;padding:0 8px}.na-bt .del{color:#c0392b}
  .na-ins{display:flex;gap:6px;justify-content:center;opacity:0;transition:opacity .2s;height:26px;align-items:center}.na-doc:hover .na-ins,.na-ins:focus-within{opacity:.9}
  .na-ins button{border:1px dashed #B8862B;background:#fff;color:#B8862B;border-radius:999px;font:inherit;font-size:12px;padding:2px 10px;cursor:pointer}
  .na-addimg{display:inline-flex;align-items:center;gap:6px;min-height:42px;padding:0 18px;margin:8px 0;border-radius:999px;border:0;background:#3F8F3A;color:#fff;font:inherit;font-weight:700;cursor:pointer}.na-addimg:hover{background:#2f7a2b}
  .na-ins{opacity:.6!important}
  
  .na-acp{background:#eef0f4;grid-template-rows:auto minmax(0,1fr)}
  .na-acp .na-top{background:#17181c;color:#fff;border:0;padding:12px 18px}
  .na-acp .na-top>b{color:#e2b75a;font-size:19px}.na-acp 
  .na-editmode{position:fixed;bottom:18px;left:18px;z-index:90;min-height:48px;padding:0 20px;border-radius:999px;border:0;background:#1d1d1f;color:#fff;font:700 15px Qomra,Tahoma,sans-serif;box-shadow:0 10px 24px -10px rgba(0,0,0,.6);cursor:pointer}
  .na-editmode.on{background:#CE9C35}.na-theme.na-logout{color:#c0392b!important;border-color:#f0c7c1!important}.na-theme.na-logout svg{width:19px;height:19px}.na-editmode.na-cpbtn{left:auto;right:18px;background:#fff;color:#1d1d1f;border:1px solid #d2d2d7}
  .na-ebar{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;grid-column:1/-1;width:100%;direction:rtl}
  .na-ebar button{min-height:34px;padding:0 14px;border-radius:999px;border:1.5px dashed #CE9C35;background:#fff8e8;color:#8a5a16;font:700 13.5px Qomra,Tahoma,sans-serif;cursor:pointer}
  .na-ebar button[data-a=ed]{background:#CE9C35;color:#fff;border-style:solid}
  .na-ebar button[data-a=img]{border-color:#3F8F3A;color:#2f7a2b;background:#eef7ed}
  .na-pens{position:fixed;inset:0;pointer-events:none;z-index:85}
  .na-pen{position:fixed;pointer-events:auto;width:26px;height:26px;border-radius:50%;border:2px solid #fff;background:#CE9C35;color:#fff;font:700 14px/1 system-ui,Arial;display:grid;place-items:center;cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,.35);padding:0}
  .na-pen.na-sm{width:20px;height:20px;font-size:10px;border-width:1.5px}.na-pen.na-pdel{background:#c0392b}.na-addrow{margin:10px 0;grid-column:1/-1}.na-addrow button{min-height:38px;padding:0 18px;border-radius:999px;border:1.5px dashed #3F8F3A;background:#eef7ed;color:#2f7a2b;font:700 14px Qomra,Tahoma,sans-serif;cursor:pointer}
  .na-pen:hover{transform:scale(1.15);background:#8a5a16}
  body.na-editing [data-k],body.na-editing [data-u],body.na-editing [data-ek]{outline:1.5px dashed rgba(206,156,53,.6);outline-offset:3px;border-radius:4px}
  .na-drawer{position:fixed;top:0;bottom:0;right:0;width:min(560px,100%);z-index:120;background:#f5f5f7;color:#1d1d1f;font-family:Qomra,Tahoma,sans-serif;direction:rtl;display:grid;grid-template-rows:auto minmax(0,1fr) auto;box-shadow:-20px 0 50px -20px rgba(0,0,0,.5);animation:naIn .25s ease}
  @keyframes naIn{from{transform:translateX(30px);opacity:0}}
  .na-drawer header{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:14px 16px;background:#17181c;color:#fff}.na-drawer header b{display:block;color:#e2b75a;font-size:17px}.na-drawer header small{color:#9a9ba3;font-family:system-ui,Arial;font-size:12px}
  .na-dx{width:38px;height:38px;border-radius:50%;border:0;background:#2a2b31;color:#fff;font-size:16px;cursor:pointer}
  .na-dbody{overflow-y:auto;padding:14px 16px 40px}
  .na-drawer footer{display:flex;gap:8px;align-items:center;justify-content:flex-end;padding:12px 16px;background:#fff;border-top:1px solid #d2d2d7}.na-drawer footer small{margin-inline-end:auto;color:#D35400}
  @media print{.na-theme,.na-print,.na-editmode,.na-ebar,.na-pens,.na-addrow,.na-msg,nav.top .ln{display:none!important}.rv{opacity:1!important;transform:none!important}
    body.na-ps .na-psheet{position:static!important;background:#fff!important;display:block!important}
    body.na-ps .na-psheet *{position:static!important;max-height:none!important;height:auto!important;overflow:visible!important;transform:none!important;box-shadow:none!important}
    body.na-ps .na-psheet button,.na-sprint{display:none!important}}

  .na-kinds{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 12px}.na-kinds button{min-height:36px;padding:0 14px;border-radius:999px;border:1px solid #d2d2d7;background:#fff;font:700 14px Qomra,Tahoma,sans-serif;cursor:pointer}.na-kinds button[aria-pressed=true]{background:#0E7C86;border-color:#0E7C86;color:#fff}
  .na-style{margin-top:16px;padding-top:12px;border-top:1px dashed #d2d2d7}.na-sw{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.na-sw button{width:32px;height:32px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #d2d2d7;cursor:pointer}.na-sw button[aria-pressed=true]{box-shadow:0 0 0 3px #1d1d1f}.na-sw input{width:40px;height:34px;border:0;background:none;cursor:pointer}.na-sz{display:flex;flex-wrap:wrap;gap:6px}.na-sz button{min-width:46px;min-height:46px;border-radius:12px;border:1px solid #d2d2d7;background:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:Qomra,Tahoma,sans-serif;font-weight:900;padding:2px 8px}.na-sz small{font-size:10px;font-weight:700;color:#6e6e73}.na-sz button[aria-pressed=true]{background:#1d1d1f;color:#fff}.na-sz button[aria-pressed=true] small{color:#ddd}
  .na-who{background:#2a2b31;color:#c9cad1}.na-acp [data-state]{color:#c9cad1!important}
  .na-acp .na-top .na-btn.ghost{background:#2a2b31;color:#fff}.na-acp .na-top .na-btn.dark{background:#fff;color:#17181c}
  .na-acp .na-main{grid-template-columns:270px minmax(0,1fr)}
  .na-acp .na-side{background:#1f2026;border:0;color:#d7d8de;padding:14px 10px}
  .na-acp .na-q{background:#2a2b31;border-color:#34353c;color:#fff}
  .na-acp .na-nav summary{color:#fff;display:flex;align-items:center;gap:10px;padding:10px 10px;border-radius:10px;font-weight:700}
  .na-acp .na-nav summary:hover{background:#2a2b31}
  .na-acp .na-nav details[data-ic]>summary::before{content:"";width:18px;height:18px;flex:none;background:currentColor;opacity:.8;-webkit-mask:var(--ic) center/contain no-repeat;mask:var(--ic) center/contain no-repeat}
.na-acp details[data-ic="home"]{--ic:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M3%2011l9-7%209%207v9a1%201%200%200%201-1%201h-5v-6H9v6H4a1%201%200%200%201-1-1z%22/%3E%3C/svg%3E")}
  .na-acp details[data-ic="file"]{--ic:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M6%203h8l4%204v14H6z%22/%3E%3Cpath%20d%3D%22M9%2012h6M9%2016h6%22/%3E%3C/svg%3E")}
  .na-acp details[data-ic="map"]{--ic:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M12%2021s-6-5.5-6-11a6%206%200%200%201%2012%200c0%205.5-6%2011-6%2011z%22/%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2210%22%20r%3D%222%22/%3E%3C/svg%3E")}
  .na-acp details[data-ic="book"]{--ic:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M4%205a2%202%200%200%201%202-2h13v16H6a2%202%200%200%200-2%202z%22/%3E%3Cpath%20d%3D%22M4%2019V5%22/%3E%3C/svg%3E")}
  .na-acp details[data-ic="users"]{--ic:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Ccircle%20cx%3D%229%22%20cy%3D%228%22%20r%3D%223.5%22/%3E%3Cpath%20d%3D%22M2.5%2020c.8-3.6%203.4-5.5%206.5-5.5s5.7%201.9%206.5%205.5%22/%3E%3Ccircle%20cx%3D%2217%22%20cy%3D%229%22%20r%3D%222.6%22/%3E%3Cpath%20d%3D%22M16%2014.5c2.6.2%204.6%201.9%205.3%204.8%22/%3E%3C/svg%3E")}
  .na-acp details[data-ic="image"]{--ic:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%2218%22%20height%3D%2216%22%20rx%3D%223%22/%3E%3Ccircle%20cx%3D%229%22%20cy%3D%2210%22%20r%3D%221.8%22/%3E%3Cpath%20d%3D%22M21%2016l-5-5-9%209%22/%3E%3C/svg%3E")}
  .na-acp details[data-ic="shield"]{--ic:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M12%203l8%203v6c0%204.5-3.4%208-8%209-4.6-1-8-4.5-8-9V6z%22/%3E%3C/svg%3E")}
  .na-acp details[data-ic="gear"]{--ic:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%2212%22%20r%3D%223%22/%3E%3Cpath%20d%3D%22M12%202v3M12%2019v3M2%2012h3M19%2012h3M4.9%204.9l2.1%202.1M17%2017l2.1%202.1M4.9%2019.1L7%2017M17%207l2.1-2.1%22/%3E%3C/svg%3E")}
  .na-acp details[data-ic="read"]{--ic:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M3%205h7a3%203%200%200%201%202%201%203%203%200%200%201%202-1h7v14h-7a3%203%200%200%200-2%201%203%203%200%200%200-2-1H3z%22/%3E%3C/svg%3E")}
  .na-acp details[data-ic="tool"]{--ic:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M14%206l4%204-9%209H5v-4z%22/%3E%3Cpath%20d%3D%22M13%207l4%204%22/%3E%3C/svg%3E")}
  .na-acp details[data-ic="me"]{--ic:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Ccircle%20cx%3D%2212%22%20cy%3D%228%22%20r%3D%224%22/%3E%3Cpath%20d%3D%22M4%2021c1-4%204-6%208-6s7%202%208%206%22/%3E%3C/svg%3E")}
  .na-acp .na-nav a{color:#b9bac2;padding:7px 12px 7px 12px;margin-inline-start:28px;font-size:13.5px}
  .na-acp .na-nav a:hover{background:#2a2b31;color:#fff}.na-acp .na-nav a[aria-current=true]{background:#CE9C35;color:#fff}
  .na-acp .na-body{padding:22px 26px 80px}.na-acp .na-ed{max-width:1100px}
  .na-acp .na-crumb{color:#8a8b93}
  .na-acp .na-card{border:0;box-shadow:0 1px 2px rgba(0,0,0,.06),0 10px 30px -22px rgba(0,0,0,.35);border-radius:18px}
  .acp-hello h2{margin:0;font-size:28px;font-weight:900}.acp-hello p{margin:2px 0 18px;color:#6e6e73}
  .acp-stats{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:14px;margin-bottom:18px}
  .acp-stat{display:grid;grid-template-columns:auto 1fr;grid-template-rows:auto auto;column-gap:12px;align-items:center;text-align:start;background:#fff;border:0;border-radius:18px;padding:16px;font:inherit;color:#1d1d1f;box-shadow:0 1px 2px rgba(0,0,0,.06),0 10px 30px -22px rgba(0,0,0,.35);border-top:4px solid var(--c)}
  button.acp-stat{cursor:pointer;transition:transform .15s}button.acp-stat:hover{transform:translateY(-3px)}
  .acp-si{grid-row:1/3;width:44px;height:44px;border-radius:12px;display:grid;place-items:center;background:color-mix(in srgb,var(--c) 14%,#fff);color:var(--c)}
  .acp-stat b{font-size:26px;font-weight:900;font-family:system-ui,-apple-system,Arial,sans-serif;line-height:1.1}.acp-stat small{color:#6e6e73;font-size:13px}
  .acp-cols{display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:start}
  .acp-todo{list-style:none;margin:0;padding:0}.acp-todo li{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #eee}.acp-todo b{font-family:system-ui,Arial;color:#D35400}
  .acp-link{border:0;background:none;color:#B8862B;font:inherit;font-weight:700;cursor:pointer}
  .acp-quick{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.acp-quick button{display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 6px;border-radius:14px;border:1px solid #eceef2;background:#f8f9fb;font:inherit;font-weight:700;font-size:13.5px;color:#3a3a3c;cursor:pointer}.acp-quick button:hover{border-color:#CE9C35;color:#B8862B}
  .acp-log{padding:9px 0;border-bottom:1px solid #eee}.acp-log b{display:block;font-size:14.5px}.acp-log small{color:#6e6e73}
  .acp-site{display:inline-block;margin-top:6px;color:#B8862B;font-weight:700;text-decoration:none}
  @media(max-width:900px){.na-acp .na-main{grid-template-columns:minmax(0,1fr)}.acp-cols{grid-template-columns:1fr}.na-acp .na-side{max-height:40vh}}

  .na-who{font-size:13px;color:#6e6e73;background:#f5f5f7;border-radius:999px;padding:3px 10px;margin-inline-start:8px}
  .na-more>summary{cursor:pointer;color:#B8862B;font-weight:700;margin-top:8px}
  @media(max-width:800px){.na-main{grid-template-columns:minmax(0,1fr)}.na-side{max-height:38vh;border-inline-end:0;border-bottom:1px solid #d2d2d7}}
  `;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const toast = (m, ms = 4000) => { const d = document.createElement('div'); d.className = 'na-msg'; d.textContent = m; document.body.appendChild(d); setTimeout(() => d.remove(), ms); };

  async function sha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }

  /* ---------- password-only login: token kept encrypted in vault.json ---------- */
  const u8 = s => new TextEncoder().encode(s);
  const toB = b => btoa(String.fromCharCode(...new Uint8Array(b)));
  const fromB = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function kdf(pw, salt, iter) { const base = await crypto.subtle.importKey('raw', u8(pw), 'PBKDF2', false, ['deriveKey']); return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); }
  async function getVault() { try { const r = await fetch('vault.json?t=' + Date.now(), { cache: 'no-store' }); return r.ok ? await r.json() : null; } catch (_) { return null; } }
  async function unlock(pw, v) { for (const e of (v.entries || [])) { try { const k = await kdf(pw, fromB(e.salt), e.iter); const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB(e.iv) }, k, fromB(e.ct)); return new TextDecoder().decode(pt); } catch (_) {} } return null; }
  async function saveVault(pw, token) {
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), iter = 600000;
    const k = await kdf(pw, salt, iter); const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, u8(token));
    const body = JSON.stringify({ note: 'مفتاح النشر مشفّر بكلمة مرور الأدمن (AES-GCM + PBKDF2). لا تحذف هذا الملف.', entries: [{ who: 'admin', salt: toB(salt), iv: toB(iv), iter, ct: toB(ct) }] }, null, 1);
    const h = { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' }; const api = `https://api.github.com/repos/${REPO}/contents/vault.json`;
    const g = await fetch(api + '?ref=' + BRANCH, { headers: h }); if (g.status === 401) throw new Error('المفتاح غير صالح');
    const sha0 = g.ok ? (await g.json()).sha : undefined;
    const p = await fetch(api, { method: 'PUT', headers: h, body: JSON.stringify({ message: 'تحديث كلمة مرور الدخول', content: b64(body), sha: sha0, branch: BRANCH }) });
    if (!p.ok) { const j = await p.json().catch(() => ({})); throw new Error(j.message || p.status); }
  }
  function vaultForm(title, intro, then) {
    const ov = document.createElement('div'); ov.className = 'na-ov';
    ov.innerHTML = `<form class="na-box" style="width:min(480px,100%)"><h2>${title}</h2><p>${intro}</p><input class="na-in" style="letter-spacing:0;font-size:17px" type="password" autocomplete="new-password" placeholder="كلمة المرور الجديدة" data-p1><input class="na-in" style="letter-spacing:0;font-size:17px;margin-top:8px" type="password" autocomplete="new-password" placeholder="أعد كتابتها" data-p2><div class="na-err"></div><div class="na-row"><button class="na-btn" type="submit">حفظ</button><button class="na-btn ghost" type="button" data-x>لاحقاً</button></div></form>`;
    document.body.appendChild(ov); ov.querySelector('[data-p1]').focus(); ov.querySelector('[data-x]').onclick = () => ov.remove();
    ov.querySelector('form').onsubmit = async e => { e.preventDefault(); const p1 = ov.querySelector('[data-p1]').value, p2 = ov.querySelector('[data-p2]').value, err = ov.querySelector('.na-err');
      if (p1.length < 12) { err.textContent = 'اجعلها 12 حرفاً أو رقماً على الأقل، مثل جملة قصيرة تحفظها.'; return; } if (p1 !== p2) { err.textContent = 'الكلمتان غير متطابقتين'; return; }
      const t = tok(); if (!t) { err.textContent = 'لا يوجد مفتاح GitHub في هذا المتصفح بعد.'; return; }
      err.textContent = 'جارٍ الحفظ…'; try { await saveVault(p1, t); ov.remove(); toast('تم. من الآن ادخل من أي جهاز بكلمة المرور الجديدة فقط (بعد دقيقة).', 9000); if (then) then(); } catch (x) { err.textContent = 'تعذر الحفظ: ' + x.message; } };
  }
  async function offerVault() {
    const v = await getVault(); if (v && (v.entries || []).length) return;
    const go = () => vaultForm('الدخول بكلمة مرور فقط', 'اختر كلمة مرور قوية (12 حرفاً على الأقل). بعدها تدخل من أي جهاز بكلمة المرور فقط، بدون لصق مفتاح GitHub. احفظها جيداً.');
    if (tok()) go(); else askToken(go);
  }

  /* ---------- 5 taps on the logo ---------- */
  function panelEditUrl() {
    const sc = document.querySelector('script[data-site]'); if (!sc) return 'https://ammar2525.github.io/naim-panel/';
    const pm = sc.getAttribute('data-site-param'); const f = pm ? (new URLSearchParams(location.search).get(pm) || '') : '';
    return 'https://ammar2525.github.io/naim-panel/?edit=' + encodeURIComponent(sc.getAttribute('data-site')) + (pm ? '&f=' + encodeURIComponent(f) : '');
  }
  function bindLogo() {
    let taps = [], navT;
    document.querySelectorAll('[data-admin-logo]').forEach(el => el.addEventListener('click', e => {
      const now = Date.now(); taps = taps.filter(t => now - t < 3000); taps.push(now);
      const href = el.getAttribute('href') || ''; clearTimeout(navT);
      if (taps.length >= 5) { e.preventDefault(); taps = []; location.href = panelEditUrl(); return; /* النقر خمس مرات على الشعار يفتح هذه الصفحة في محرر لوحة التحكم */ }
      if (href && !href.startsWith('#')) { e.preventDefault(); navT = setTimeout(() => { location.href = href; }, 700); }
      else if (taps.length > 1) e.preventDefault();
    }));
  }

  function askPass() {
    const ov = document.createElement('div'); ov.className = 'na-ov';
    ov.innerHTML = `<form class="na-box"><h2>دخول الأدمن</h2><p>أدخل كلمة المرور لفتح لوحة التعديل.</p><input class="na-in" type="password" autocomplete="off" aria-label="كلمة المرور"><div class="na-err"></div><div class="na-row"><button class="na-btn" type="submit">دخول</button><button class="na-btn ghost" type="button" data-x>إلغاء</button></div></form>`;
    document.body.appendChild(ov);
    const f = ov.querySelector('form'), inp = ov.querySelector('input'); inp.focus();
    ov.querySelector('[data-x]').onclick = () => ov.remove();
    f.onsubmit = async e => { e.preventDefault(); const pw = inp.value.trim(); if (!pw) return; const err = ov.querySelector('.na-err'); err.textContent = 'جارٍ التحقق…';
      const proceed = () => { ss.set('na-ok', '1'); ov.remove(); document.body.dataset.adminFull != null ? openPanel() : goInline(); };
      const v = await getVault();
      if (v && (v.entries || []).length) { const t = await unlock(pw, v); if (t) { ss.set('na-token', t); ss.del('na-me'); return proceed(); } err.textContent = 'كلمة المرور غير صحيحة'; inp.select(); return; }
      if (await sha(pw) === PASS_HASH) { proceed(); setTimeout(offerVault, 1200); return; }
      err.textContent = 'كلمة المرور غير صحيحة'; inp.select(); };
  }

  /* ---------- generic editor ---------- */
  function edNode(val, key, onSet) {
    if (val && typeof val === 'object' && !Array.isArray(val) && 't' in val && ('x' in val || 'r' in val)) return edBlock(val, onSet);
    if (Array.isArray(val)) return edArray(val, key);
    if (val && typeof val === 'object') {
      if ('label' in val && 'value' in val && Object.keys(val).length === 2) {
        const w = document.createElement('div'); w.className = 'na-f';
        w.innerHTML = `<div class="na-lg">${esc(val.label)}</div>`; w.appendChild(ta(val.value, v => val.value = v)); return w;
      }
      const w = document.createElement('div'); w.className = 'na-f';
      const d = document.createElement('details'); d.open = !key || FILES.some(f => f[1] === key) || key === 'texts' || key === 'ui';
      const head = val.title || val.name || val.label || val.item || (val.x ? String(val.x).slice(0, 60) : '');
      d.innerHTML = `<summary>${esc(LBL[key] || key || 'عنصر')}${head && LBL[key] !== head ? ' — ' + esc(String(head).slice(0, 70)) : ''}</summary>`;
      Object.keys(val).forEach(k => { if (k === 'id' && 'page' in val) return; const c = edNode(val[k], k, v => val[k] = v); const lab = document.createElement('div'); lab.className = 'na-lg'; lab.textContent = LBL[k] || k; if (typeof val[k] === 'string') { const box = document.createElement('div'); box.style.margin = '8px 0'; box.append(lab, c); d.appendChild(box); } else d.appendChild(c); });
      w.appendChild(d); return w;
    }
    if (key === 'region' && typeof val === 'string') return regSel(val, onSet);
    if (typeof val === 'string') return ta(val, onSet);
    const s = document.createElement('div'); s.textContent = String(val); return s;
  }
  const RN = [['', 'غير محددة'], ['east', 'نعيم شرق'], ['center', 'نعيم وسط'], ['south', 'نعيم جنوب'], ['west', 'نعيم غرب'], ['burhama', 'البرهامة']];
  function regSel(v, set) { const s = document.createElement('select'); s.className = 'na-sel'; s.innerHTML = RN.map(([k, l]) => `<option value="${k}"${k === v ? ' selected' : ''}>${l}</option>`).join(''); s.onchange = () => { set(s.value); dirty(); }; return s; }
  function ta(v, set) { const t = document.createElement('textarea'); t.className = 'na-ta'; t.value = v; t.rows = Math.min(10, Math.max(1, Math.ceil(String(v).length / 70))); t.oninput = () => { set(t.value); dirty(); }; return t; }
  function edBlock(b, onSet) {
    const w = document.createElement('div');
    const sel = document.createElement('select'); sel.className = 'na-sel'; sel.innerHTML = TYPES.map(([v, l]) => `<option value="${v}"${b.t === v ? ' selected' : ''}>${l}</option>`).join('');
    sel.onchange = () => { b.t = sel.value; if (b.t === 'img' && !('src' in b)) b.src = ''; if (b.t === 'tbl' && !b.r) { b.r = [['', ''], ['', '']]; delete b.x; } if (b.t !== 'tbl' && !('x' in b)) { b.x = ''; delete b.r; } dirty(); rerender(); };
    w.appendChild(sel);
    if (b.t === 'img') { w.appendChild(edImg(b)); return w; }
    if (b.t === 'tbl') w.appendChild(edArray(b.r, 'r')); else w.appendChild(ta(b.x || '', v => b.x = v));
    return w;
  }
  function edImg(b) {
    const w = document.createElement('div'); w.className = 'na-imgbox'; w.style.cssText = 'display:grid;grid-template-columns:140px minmax(0,1fr);gap:12px;align-items:start';
    const pv = document.createElement('div'); pv.style.cssText = 'width:140px;aspect-ratio:4/3;border-radius:10px;background:#f3eadb;border:2px dashed #d9c7a6;display:flex;align-items:center;justify-content:center;font-size:12px;color:#8a6a3a;overflow:hidden;text-align:center';
    const show = u => { pv.innerHTML = u ? `<img src="${esc(u)}" style="width:100%;height:100%;object-fit:cover">` : 'لا توجد صورة'; };
    show(b._pv || b.src);
    const right = document.createElement('div');
    const lab = document.createElement('div'); lab.className = 'na-lg'; lab.textContent = 'تعليق الصورة';
    const up = document.createElement('label'); up.className = 'na-add'; up.dataset.img = '1'; up.style.cssText = 'display:inline-flex;align-items:center;margin:8px 0 0'; up.textContent = b.src ? 'تغيير الصورة' : 'رفع صورة';
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.hidden = true; up.appendChild(inp);
    const st = document.createElement('small'); st.style.cssText = 'display:block;color:#6e6e73;margin-top:6px'; st.textContent = b.src ? 'الملف: ' + b.src : '';
    inp.onchange = () => { const f = inp.files[0]; if (!f) return; if (f.size > 8e6) { toast('الصورة أكبر من 8 ميغابايت'); return; }
      const go = () => { st.textContent = 'جارٍ رفع الصورة…'; const rd = new FileReader(); rd.onload = async () => {
        const data = String(rd.result); b._pv = data; show(data);
        const ext = (f.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
        const path = 'img/up/' + Date.now() + '.' + ext;
        try { const r = await fetch(`https://api.github.com/repos/${REPO}/contents/${path}`, { method: 'PUT', headers: { Authorization: 'Bearer ' + tok(), Accept: 'application/vnd.github+json' }, body: JSON.stringify({ message: 'صورة من لوحة الأدمن', content: data.split(',')[1], branch: await workBranch() }) });
          if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(j.message || r.status); }
          b.src = path; st.textContent = 'رُفعت: ' + path + ' — اضغط «حفظ ونشر» لحفظ مكانها وتعليقها'; up.firstChild.textContent = 'تغيير الصورة'; dirty();
        } catch (e) { st.textContent = 'تعذر رفع الصورة: ' + e.message; }
      }; rd.readAsDataURL(f); };
      tok() ? go() : askToken(go); };
    right.append(lab, ta(b.x || '', v => b.x = v), up, st);
    if (b.src) { const rm = document.createElement('button'); rm.type = 'button'; rm.className = 'na-s del'; rm.style.cssText = 'margin-inline-start:8px;padding:0 10px'; rm.textContent = 'إزالة الصورة'; rm.onclick = () => { b.src = ''; delete b._pv; dirty(); rerender(); }; right.appendChild(rm); }
    w.append(pv, right); return w;
  }
  function blank(x) { if (Array.isArray(x)) return x.length ? [blank(x[0])] : []; if (x && typeof x === 'object') { const o = {}; Object.keys(x).forEach(k => o[k] = blank(x[k])); if ('t' in o) o.t = x.t === 'tbl' ? 'p' : x.t; if ('t' in o && !('x' in o)) { o.x = ''; delete o.r; } if (o.t === 'img') o.src = ''; return o; } return typeof x === 'string' ? '' : x; }
  function edArray(arr, key) {
    const w = document.createElement('div'); w.className = 'na-f';
    const d = document.createElement('details'); d.open = arr.length < 8;
    d.innerHTML = `<summary>${esc(LBL[key] || key || 'قائمة')} <small style="color:#6e6e73;font-weight:400">(${arr.length})</small></summary>`;
    arr.forEach((it, i) => {
      const box = document.createElement('div'); box.className = 'na-item';
      const h = document.createElement('div'); h.className = 'na-ih';
      h.innerHTML = `<span>${i + 1}</span><button class="na-s" title="لأعلى">↑</button><button class="na-s" title="لأسفل">↓</button><button class="na-s del" title="حذف">✕</button>`;
      const [up, dn, del] = h.querySelectorAll('button');
      up.onclick = () => { if (i > 0) { [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; dirty(); rerender(); } };
      dn.onclick = () => { if (i < arr.length - 1) { [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]; dirty(); rerender(); } };
      del.onclick = () => { if (confirmBox('حذف هذا العنصر؟')) { arr.splice(i, 1); dirty(); rerender(); } };
      box.appendChild(h); box.appendChild(edNode(it, null, v => arr[i] = v)); d.appendChild(box);
    });
    const add = document.createElement('button'); add.className = 'na-add'; add.textContent = '+ إضافة';
    add.onclick = () => { arr.push(arr.length ? blank(arr[arr.length - 1]) : ''); dirty(); rerender(); };
    d.appendChild(add); w.appendChild(d); return w;
  }
  function confirmBox(m) { return window.__naConfirm ? window.__naConfirm(m) : true; }

  /* ---------- panel ---------- */
  let panel, cur = FILES[0][0], data = {}, changed = new Set();
  let curFile = 'content.json';
  const dirty = () => { changed.add(curFile); const s = panel && panel.querySelector('[data-state]'); if (s) s.textContent = 'تعديلات غير منشورة'; };
  const RCOL = { '': '#8E8E93', east: '#0E7C86', center: '#6D4C9F', south: '#D35400', west: '#1F5FAD', burhama: '#3F8F3A' };
  function imgsView() {
    const w = document.createElement('div'); const C = data['content.json'] || {};
    w.innerHTML = '<div class="na-help">اضغط «＋ إضافة صور هنا» تحت أي مجموعة واختر صورة أو أكثر من جهازك، ثم اكتب تعليق كل صورة واضغط «حفظ ونشر». ولإضافة صور إلى قراءة ليس فيها صور: افتح القراءة من القائمة واضغط «＋ إضافة صور إلى هذا القسم».</div>';
    Object.entries(C.reads || {}).forEach(([k, r]) => {
      let head = null, box = null;
      (r.a || []).forEach(b => {
        if (b.t === 'h') { head = b.x; return; }
        if (b.t !== 'img') return;
        if (!box || box.dataset.h !== String(head)) { box = document.createElement('div'); box.className = 'na-f'; box.dataset.h = String(head); box.innerHTML = `<div class="na-lg">${esc(LBL[k] || k)} — ${esc(head || '')}</div>`; w.appendChild(box); }
        const it = document.createElement('div'); it.className = 'na-item'; it.appendChild(edImg(b)); box.appendChild(it);
        box.querySelectorAll(':scope > .na-addimg').forEach(x => x.remove()); box.appendChild(addImgBtn(r.a, r.a.indexOf(b) + 1, '＋ إضافة صور هنا'));
      });
    });
    const al = (C.reads || {}).album; if (al && !(al.a || []).some(b => b.t === 'img')) { al.a = al.a || []; const box = document.createElement('div'); box.className = 'na-f'; box.innerHTML = '<div class="na-lg">ألبوم الصور — صور متنوعة</div><p style="color:#888;margin:6px 0">لا توجد صور بعد. الصور هنا تظهر في صفحة «ألبوم الصور» فقط.</p>'; box.appendChild(addImgBtn(al.a, null, '＋ إضافة صور هنا')); w.appendChild(box); }
    const c0 = cur; return w;
  }
  function peopleView() {
    const w = document.createElement('div');
    w.innerHTML = `<div class="na-help">اختر منطقة كل شخصية أو مدخل. يظهر بعدها في صفحة منطقته، وبلونها في صفحات الأبواب، ويُحسب في تصنيف المناطق بالصفحة الرئيسية. ثم اضغط «حفظ ونشر».</div>`;
    FILES.filter(([f]) => /^ch\d\.json$/.test(f)).forEach(([f, lab]) => {
      const D = data[f]; if (!D) return;
      const head = document.createElement('h3'); head.style.cssText = 'margin:18px 4px 4px;font-size:18px'; head.textContent = lab + ' — ' + (((data['content.json'] || {}).chapters || []).find(x => x.page === f.replace('.json', '.html')) || {}).title; w.appendChild(head);
      (D.axes || []).forEach(a => {
        const rows = (a.entries || []).filter(e => 'region' in e); if (!rows.length) return;
        const box = document.createElement('div'); box.className = 'na-f'; box.innerHTML = `<div class="na-lg">${esc(a.title)}</div>`;
        rows.forEach(e => {
          const r = document.createElement('div'); r.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:8px 0;border-top:1px solid #eee';
          const paint = () => r.querySelectorAll('[data-r]').forEach(x => { const on = (e.region || '') === x.dataset.r; x.setAttribute('aria-pressed', on); x.style.background = on ? RCOL[x.dataset.r] : '#fff'; x.style.color = on ? '#fff' : RCOL[x.dataset.r]; x.style.borderColor = RCOL[x.dataset.r]; });
          r.innerHTML = `<b style="flex:1 1 220px;font-size:15px">${esc(e.name)}</b>` + RN.map(([k, l]) => `<button type="button" class="na-tab" data-r="${k}" style="min-height:34px;font-size:13px">${l}</button>`).join('');
          r.addEventListener('click', ev => { const b = ev.target.closest('[data-r]'); if (!b) return; e.region = b.dataset.r; paint(); const c = curFile; curFile = f; dirty(); curFile = c; });
          paint(); box.appendChild(r);
        });
        w.appendChild(box);
      });
    });
    return w;
  }
  /* ---------- easier admin: sidebar + clear forms ---------- */
  const RNAME = { east: 'نعيم شرق', center: 'نعيم وسط', south: 'نعيم جنوب', west: 'نعيم غرب', burhama: 'البرهامة' };
  const TCOL = { h: '#1d1d1f', p: '#d2d2d7', note: '#CE9C35', src: '#8E8E93', conf: '#D35400', tbl: '#1F5FAD', img: '#3F8F3A' };
  let navSel = null, NAV = [];
  function grow(t) { t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; }
  function field(label, get, set, opts = {}) {
    const w = document.createElement('label'); w.className = 'na-fd';
    w.innerHTML = `<span>${esc(label)}</span>`;
    const t = document.createElement(opts.input ? 'input' : 'textarea'); t.className = opts.input ? 'na-in2' : 'na-ta'; t.value = get() || '';
    t.oninput = () => { set(t.value); dirty(); if (!opts.input) grow(t); };
    w.appendChild(t); if (!opts.input) requestAnimationFrame(() => grow(t)); return w;
  }
  function card(title, sub) { const c = document.createElement('section'); c.className = 'na-card'; if (title) c.innerHTML = `<h3>${esc(title)}</h3>${sub ? `<p class="na-sub">${esc(sub)}</p>` : ''}`; return c; }
  function regionSel(e) { const w = document.createElement('label'); w.className = 'na-fd'; w.innerHTML = '<span>المنطقة</span>'; w.appendChild(regSel(e.region || '', v => e.region = v)); return w; }
  function insertBar(arr, i) {
    const bar = document.createElement('div'); bar.className = 'na-ins';
    [['p', '+ فقرة'], ['h', '+ عنوان'], ['img', '+ صورة']].forEach(([t, l]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = l; b.onclick = () => { if (t === 'img') return addImages(arr, i); arr.splice(i, 0, { t, x: '' }); dirty(); show(navSel); }; bar.appendChild(b); });
    return bar;
  }
  async function uploadFile(f) {
    if (!tok()) await new Promise(r => askToken(r));
    const data = await new Promise(r => { const rd = new FileReader(); rd.onload = () => r(String(rd.result)); rd.readAsDataURL(f); });
    const ext = (f.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
    const path = 'img/up/' + Date.now() + '.' + ext;
    const r = await fetch(`https://api.github.com/repos/${REPO}/contents/${path}`, { method: 'PUT', headers: { Authorization: 'Bearer ' + tok(), Accept: 'application/vnd.github+json' }, body: JSON.stringify({ message: 'صورة من لوحة الأدمن', content: data.split(',')[1], branch: await workBranch() }) });
    if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(j.message || r.status); }
    return { path, data };
  }
  function addImages(arr, at) {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = true;
    inp.onchange = async () => {
      const fs = [...inp.files]; if (!fs.length) return; const st = panel && panel.querySelector('[data-state]');
      let pos = at == null ? arr.length : at, n = 0;
      for (const f of fs) {
        if (f.size > 8e6) { toast('تخطّيت صورة أكبر من 8 ميغابايت: ' + f.name); continue; }
        if (st) st.textContent = `جارٍ رفع الصور… (${n + 1} من ${fs.length})`;
        try { const { path, data } = await uploadFile(f); arr.splice(pos++, 0, { t: 'img', x: '', src: path, _pv: data }); n++; }
        catch (e) { toast('تعذر رفع ' + f.name + ': ' + e.message, 6000); }
      }
      if (n) { dirty(); show(navSel); setTimeout(() => { const ims = [...panel.querySelectorAll('.na-ed img')].filter(im => im.src.startsWith('data:')); const t = ims[ims.length - 1]; if (t) t.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 80); toast(`أُضيفت ${n} صورة — اكتب تعليقاتها ثم اضغط «حفظ ونشر»`, 5000); }
    };
    inp.click();
  }
  function addImgBtn(arr, at, label) { const b = document.createElement('button'); b.type = 'button'; b.className = 'na-addimg'; b.textContent = label || '＋ إضافة صور'; b.onclick = () => addImages(arr, at); return b; }
  function docEd(arr) {
    const w = document.createElement('div'); w.className = 'na-doc';
    w.appendChild(addImgBtn(arr, null, '＋ إضافة صور إلى هذا القسم'));
    w.appendChild(insertBar(arr, 0));
    arr.forEach((b, i) => {
      const row = document.createElement('div'); row.className = 'na-blk'; row.style.setProperty('--tc', TCOL[b.t] || '#d2d2d7');
      const tools = document.createElement('div'); tools.className = 'na-bt';
      const sel = document.createElement('select'); sel.innerHTML = TYPES.map(([v, l]) => `<option value="${v}"${b.t === v ? ' selected' : ''}>${l}</option>`).join('');
      sel.onchange = () => { b.t = sel.value; if (b.t === 'img' && !('src' in b)) b.src = ''; if (b.t === 'tbl' && !b.r) { b.r = [['', ''], ['', '']]; delete b.x; } if (b.t !== 'tbl' && !('x' in b)) { b.x = ''; delete b.r; } dirty(); show(navSel); };
      const mk = (txt, title, fn, cls) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = txt; x.title = title; if (cls) x.className = cls; x.onclick = fn; return x; };
      tools.append(sel,
        mk('↑', 'لأعلى', () => { if (i > 0) { [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; dirty(); show(navSel); } }),
        mk('↓', 'لأسفل', () => { if (i < arr.length - 1) { [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]; dirty(); show(navSel); } }),
        mk('حذف', 'حذف', () => { if (confirm('حذف هذا الجزء؟')) { arr.splice(i, 1); dirty(); show(navSel); } }, 'del'));
      row.appendChild(tools);
      if (b.t === 'img') row.appendChild(edImg(b));
      else if (b.t === 'tbl') row.appendChild(edArray(b.r, 'r'));
      else { const t = document.createElement('textarea'); t.className = 'na-ta' + (b.t === 'h' ? ' na-h' : ''); t.value = b.x || ''; t.oninput = () => { b.x = t.value; dirty(); grow(t); }; row.appendChild(t); requestAnimationFrame(() => grow(t)); }
      w.appendChild(row); w.appendChild(insertBar(arr, i + 1));
    });
    return w;
  }
  function textsForm(keys) {
    const C = data['content.json']; const w = document.createElement('div');
    keys.forEach(k => { const t = C.texts[k]; if (!t) return; const lab = t.label.includes(':') ? t.label.split(':').slice(1).join(':').trim() : t.label; w.appendChild(field(lab, () => t.value, v => t.value = v)); });
    return w;
  }
  function uiForm(ui) { const w = document.createElement('div'); Object.values(ui || {}).forEach(t => w.appendChild(field(t.label, () => t.value, v => t.value = v))); return w; }
  function entryCard(e, extra) {
    const c = card(e.name || e.item || e.title || '');
    if ('name' in e) c.appendChild(field('العنوان', () => e.name, v => { e.name = v; c.querySelector('h3').textContent = v; }, { input: true }));
    if ('sub' in e) c.appendChild(field('النبذة القصيرة', () => e.sub, v => e.sub = v));
    if ('ref' in e) c.appendChild(field('المرجع', () => e.ref, v => e.ref = v, { input: true }));
    if ('region' in e) c.appendChild(regionSel(e));
    if (extra) extra(c);
    const d = document.createElement('details'); d.className = 'na-more'; d.innerHTML = '<summary>النص الكامل</summary>'; d.appendChild(docEd(e.a || (e.a = []))); c.appendChild(d);
    return c;
  }
  function buildNav() {
    const C = data['content.json'] || {}; NAV = [];
    const add = (group, label, file, render) => NAV.push({ id: group + '|' + label, group, label, file, render });
    // home texts grouped by label prefix (region east_* go to East page)
    const groups = {};
    Object.entries(C.texts || {}).forEach(([k, t]) => { const g = k.startsWith('east_') ? null : (t.label.split(':')[0] || 'نصوص').trim(); if (g) (groups[g] = groups[g] || []).push(k); });
    Object.entries(groups).forEach(([g, keys]) => add('الصفحة الرئيسية', g, 'content.json', () => { const c = card(g); c.appendChild(textsForm(keys)); return c; }));
    add('الصفحة الرئيسية', 'قائمة الأبواب', 'content.json', () => { const w = document.createElement('div'); (C.chapters || []).forEach((ch, i) => { const c = card(`الباب ${i + 1}`); c.appendChild(field('العنوان', () => ch.title, v => ch.title = v, { input: true })); c.appendChild(field('الوصف', () => ch.desc, v => ch.desc = v)); w.appendChild(c); }); return w; });
    add('الصفحة الرئيسية', 'دوائر المناطق', 'content.json', () => { const w = document.createElement('div'); (C.regions || []).forEach(r => { const c = card(r.name); c.appendChild(field('الاسم', () => r.name, v => r.name = v, { input: true })); c.appendChild(field('العبارة', () => r.tag, v => r.tag = v, { input: true })); w.appendChild(c); }); return w; });
    Object.entries(C.reads || {}).forEach(([k, r]) => add('القراءات (اقرأ المزيد)', LBL[k] || r.title || k, 'content.json', () => { const c = card(LBL[k] || k, 'اكتب في المربعات مباشرة. استعمل «+ فقرة / + عنوان / + صورة» للإضافة بين الأجزاء.'); c.appendChild(field('العبارة فوق العنوان', () => r.title, v => r.title = v, { input: true })); c.appendChild(docEd(r.a || (r.a = []))); return c; }));
    // regions
    ['east', 'center', 'south', 'west', 'burhama'].forEach(id => {
      const f = id + '.json', D = data[f]; if (!D) return; const G = 'صفحة ' + RNAME[id];
      if (id === 'east') add(G, 'نصوص الصفحة', 'content.json', () => { const c = card('نصوص صفحة نعيم شرق'); c.appendChild(textsForm(Object.keys(C.texts).filter(k => k.startsWith('east_')))); return c; });
      else add(G, 'نصوص الصفحة', f, () => { const c = card('نصوص الصفحة'); c.appendChild(uiForm(D.ui)); return c; });
      add(G, 'التعريف', f, () => { const c = card('التعريف في رأس الصفحة'); c.appendChild(field('العبارة', () => D.tag, v => D.tag = v, { input: true })); c.appendChild(field('النبذة', () => D.hero, v => D.hero = v)); return c; });
      (D.parts || []).forEach(p => add(G, p.label, f, () => { const c = card(p.label); c.appendChild(field('عنوان القسم', () => p.label, v => p.label = v, { input: true })); c.appendChild(docEd(p.a)); return c; }));
      if (D.items) add(G, 'في أبواب الملف', f, () => { const w = document.createElement('div'); D.items.forEach(it => w.appendChild(entryCard(it, c => { c.appendChild(field('الباب', () => it.ch, v => it.ch = v, { input: true })); c.appendChild(field('المحور', () => it.item, v => it.item = v, { input: true })); }))); return w; });
      if (D.feature) add(G, 'المعلم الأبرز', f, () => { const c = card('المعلم الأبرز'); c.appendChild(field('العبارة فوق عنوان القراءة', () => D.feature.kick, v => D.feature.kick = v, { input: true })); c.appendChild(field('عنوان القراءة الكاملة', () => D.feature.sheetTitle, v => D.feature.sheetTitle = v, { input: true })); const h1 = document.createElement('h4'); h1.textContent = 'النقاط'; c.append(h1, docEd(D.feature.list)); const h2 = document.createElement('h4'); h2.textContent = 'نص القراءة الكاملة'; c.append(h2, docEd(D.feature.sheet)); return c; });
      if (D.taf) add(G, 'وقفة مأتم شهداء الطف', f, () => { const c = card('وقفة مأتم شهداء الطف'); c.appendChild(docEd(D.taf)); return c; });
      if (D.extras) add(G, 'إشارات أخرى', f, () => { const c = card('إشارات أخرى'); c.appendChild(edArray(D.extras, 'extras')); return c; });
    });
    // chapters in site order
    (C.chapters || []).forEach((ch, i) => {
      const f = (ch.page || '').replace('.html', '.json'), D = data[f]; if (!D) return; const G = `الباب ${i + 1}: ${ch.title}`;
      add(G, 'نصوص الصفحة', f, () => { const c = card('نصوص الصفحة'); c.appendChild(uiForm(D.ui)); return c; });
      if (D.box) add(G, 'الصندوق التعريفي', f, () => { const c = card('الصندوق التعريفي'); c.appendChild(field('العنوان', () => D.box.title, v => D.box.title = v, { input: true })); c.appendChild(docEd(D.box.a)); return c; });
      (D.axes || []).forEach((ax, j) => add(G, `${j + 1}. ${ax.title}`, f, () => {
        const w = document.createElement('div'); const head = card(ax.title, `${(ax.entries || []).length} مدخل`); head.appendChild(field('عنوان المحور', () => ax.title, v => ax.title = v, { input: true })); w.appendChild(head);
        (ax.entries || []).forEach((e, k) => { const c = entryCard(e); const del = document.createElement('button'); del.type = 'button'; del.className = 'na-s del'; del.style.padding = '0 12px'; del.textContent = 'حذف المدخل'; del.onclick = () => { if (confirm('حذف هذا المدخل؟')) { ax.entries.splice(k, 1); dirty(); show(navSel); } }; c.appendChild(del); w.appendChild(c); });
        const addb = document.createElement('button'); addb.type = 'button'; addb.className = 'na-add'; addb.textContent = '+ إضافة مدخل جديد';
        addb.onclick = () => { const n = { name: 'مدخل جديد', sub: '', ref: '', a: [{ t: 'p', x: '' }] }; if ((ax.entries || []).some(e => 'region' in e)) n.region = ''; (ax.entries = ax.entries || []).push(n); dirty(); show(navSel); };
        w.appendChild(addb); return w; }));
    });
    { const FD = data['families.json'], D6 = data['ch6.json']; if (FD && D6) { const nz = n => String(n || '').replace(/^آل\s+/, '').trim(); const seen = new Set(); FD.items = FD.items || {};
      (D6.axes || []).slice(0, 2).forEach(ax => (ax.entries || []).forEach(e => { if (!('region' in e)) return; const k = nz(e.name); if (seen.has(k)) return; seen.add(k);
        add('صفحات العوائل', e.name, 'families.json', () => { const it = FD.items[k] || (FD.items[k] = { a: [] }); it.a = it.a || []; const c = card('صفحة ' + e.name, 'اكتب تاريخ العائلة وأعلامها وبيوتها، وأضف صورها. المنطقة تُحدد من «توزيع على المناطق».'); c.appendChild(docEd(it.a)); return c; }); }));
      add('صفحات العوائل', 'الملاحظة أسفل الصفحات', 'families.json', () => { const c = card('ملاحظة أسفل صفحة العائلة'); c.appendChild(uiForm(FD.ui)); return c; }); } }
    add('أدوات', 'الصور', 'content.json', () => imgsView());
    add('أدوات', 'توزيع على المناطق', null, () => peopleView());
    if (ME.role === 'admin') {
      add('الإدارة', 'طلبات التعديل', null, () => requestsView());
      add('الإدارة', 'المساعدون والصلاحيات', 'roles.json', () => assistantsView());
      add('الإدارة', 'سجل التعديلات', null, () => logView());
      add('الإدارة', 'الحماية', null, () => protectView());
    } else if (ME.role === 'assistant') {
      const P = ME.perm || {};
      NAV = NAV.filter(n => P.imagesOnly ? n.id === 'أدوات|الصور' : (P.sections || []).includes(n.group));
      add('حسابي', 'صلاحياتي', null, () => myPermView());
    }
    const dash = { id: 'لوحة المعلومات|الرئيسية', group: 'لوحة المعلومات', label: 'الرئيسية', file: null, render: () => dashboardView() };
    NAV.unshift(dash);
    if (ME.role === 'admin') {
      add('الإعدادات', 'إعدادات الموقع', 'content.json', () => settingsView());
      add('الإعدادات', 'كلمة المرور', null, () => passView());
      add('الإعدادات', 'النسخ الاحتياطي', null, () => backupView());
      add('الإعدادات', 'الإحصائيات', null, () => statsView());
    }
  }
  function show(id) {
    if (!panel) { if (drawerRender) drawerRender(); return; }
    navSel = id; const it = NAV.find(n => n.id === id) || NAV[0]; if (!it) return; navSel = it.id;
    if (it.file) curFile = it.file;
    panel.querySelectorAll('.na-nav a').forEach(a => a.setAttribute('aria-current', a.dataset.id === it.id));
    const ed = panel.querySelector('.na-ed'); const body = panel.querySelector('.na-body'); const keep = ed.dataset.id === it.id ? body.scrollTop : 0;
    ed.innerHTML = ''; ed.dataset.id = it.id;
    const crumb = document.createElement('div'); crumb.className = 'na-crumb'; crumb.textContent = it.group + ' ‹ ' + it.label; ed.appendChild(crumb);
    ed.appendChild(it.render()); body.scrollTop = keep; applyPerm(ed);
  }
  function rerender() { show(navSel); }
  function navHTML(q) {
    const g = {}; NAV.forEach(n => { if (q && !(n.label + ' ' + n.group).includes(q)) return; (g[n.group] = g[n.group] || []).push(n); });
    return Object.entries(g).map(([k, list]) => `<details data-ic="${esc(gIcon(k))}"${q || Object.keys(g).length <= 3 || k === 'لوحة المعلومات' || k === 'الإعدادات' || k === 'الصفحة الرئيسية' || k === 'أدوات' || k === 'الإدارة' || k === 'حسابي' ? ' open' : ''}><summary>${esc(k)}</summary>${list.map(n => `<a href="#" data-id="${esc(n.id)}">${esc(n.label)}</a>`).join('')}</details>`).join('') || '<p style="padding:10px;color:#6e6e73">لا نتائج</p>';
  }
  async function openPanel() {
    if (panel) return;
    if (!tok()) return askToken(openPanel);
    try { await whoami(); } catch (e) { toast('تعذر التحقق من حسابك على GitHub: ' + e.message, 7000); return; }
    if (ME.role === 'none') { toast(`حسابك (${ME.login}) غير مضاف كمساعد. اطلب من المدير إضافتك.`, 8000); return; }
    for (const [f] of FILES) { try { data[f] = JSON.parse(JSON.stringify(await load(f))); } catch (e) { data[f] = null; } }
    panel = document.createElement('div'); panel.className = 'na-panel na-v2' + (document.body.dataset.adminFull != null ? ' na-acp' : '');
    panel.innerHTML = `<div class="na-top"><b>${ME.role === 'admin' ? 'لوحة التحكم' : 'لوحة المساعد'}</b><span class="na-who">${esc(ME.name || ME.login)} · ${ME.role === 'admin' ? 'مدير' : 'مساعد'}</span><small data-state style="color:#6e6e73"></small>${document.body.dataset.adminFull == null ? '<button class="na-btn ghost" data-inline>✎ التعديل داخل الصفحة</button>' : ''}<button class="na-btn ghost" data-prev>معاينة في الصفحة</button><button class="na-btn" data-pub>${ME.role === 'admin' ? 'حفظ ونشر' : 'إرسال للموافقة'}</button><button class="na-btn ghost" data-key>مفتاح GitHub</button><button class="na-btn ghost" data-logout style="color:#c0392b">خروج</button><button class="na-btn dark" data-close>${document.body.dataset.adminFull != null ? 'الموقع ‹' : 'إغلاق'}</button></div>
    <div class="na-main"><aside class="na-side"><input class="na-q" type="search" placeholder="ابحث عن قسم…" aria-label="بحث"><nav class="na-nav"></nav></aside><div class="na-body"><div class="na-ed"></div></div></div>`;
    document.body.appendChild(panel); document.body.style.overflow = 'hidden';
    buildNav();
    const nav = panel.querySelector('.na-nav'); const paint = q => { nav.innerHTML = navHTML(q); };
    paint('');
    nav.addEventListener('click', e => { const a = e.target.closest('a[data-id]'); if (!a) return; e.preventDefault(); show(a.dataset.id); if (innerWidth < 800) panel.querySelector('.na-side').classList.remove('open'); });
    panel.querySelector('.na-q').oninput = e => paint(e.target.value.trim());
    panel.querySelector('[data-close]').onclick = () => { if (document.body.dataset.adminFull != null) { location.href = 'index.html'; return; } panel.remove(); panel = null; document.body.style.overflow = ''; };
    panel.querySelector('[data-prev]').onclick = () => { FILES.forEach(([f]) => { if (data[f]) ss.set('draft:' + f, JSON.stringify(data[f], (k, v) => k === '_pv' ? undefined : v)); }); location.reload(); };
    panel.querySelector('[data-key]').onclick = askToken;
    panel.querySelector('[data-logout]').onclick = () => { const lo = document.querySelector('.na-logout'); if (lo) return lo.click(); if (!confirm('الخروج من حساب الأدمن في هذا المتصفح؟')) return; ['na-ok', 'na-edit', 'na-role', 'na-me', 'na-branch', 'na-token'].forEach(k => ss.del(k)); if (tok() && confirm('حذف مفتاح GitHub من هذا المتصفح أيضاً؟')) ls.del('na-token'); location.href = document.body.dataset.adminFull != null ? 'index.html' : location.href; };
    const inl = panel.querySelector('[data-inline]'); if (inl) inl.onclick = () => { if (changed.size && !confirm('عندك تعديلات لم تُنشر في اللوحة. المتابعة بدونها؟')) return; panel.remove(); panel = null; document.body.style.overflow = ''; ss.set('na-edit', '1'); editToggle(); startEdit(); const b = document.querySelector('.na-editmode'); if (b) { b.innerHTML = '✓ إنهاء التعديل'; b.classList.add('on'); } toast('وضع التعديل: ✎ بجانب النصوص، و✎ ✕ فوق العناصر، و«＋ إضافة» تحت القوائم', 7000); };
    panel.querySelector('[data-pub]').onclick = publish;
    if (FILES.some(([f]) => ss.get('draft:' + f))) { FILES.forEach(([f]) => { if (ss.get('draft:' + f)) changed.add(f); }); const s = panel.querySelector('[data-state]'); s.textContent = 'تعديلات غير منشورة'; }
    show(NAV[0] && NAV[0].id);
  }

  function askToken(then) {
    const ov = document.createElement('div'); ov.className = 'na-ov';
    ov.innerHTML = `<form class="na-box" style="width:min(520px,100%)"><h2>مفتاح GitHub</h2><div class="na-help"><a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener" style="display:inline-block;margin-bottom:8px;font-weight:700;color:#B8862B">افتح صفحة إنشاء المفتاح في GitHub ↗</a><br>يُحفظ المفتاح في هذا المتصفح فقط، ولا يُرسل إلا إلى GitHub. لإنشائه:<ol><li>GitHub ← Settings ← Developer settings ← Personal access tokens ← Fine-grained tokens ← Generate new token.</li><li>في Repository access اختر Only select repositories ثم <b>naim-apple-sample</b>.</li><li>في Permissions اجعل <b>Contents</b> و<b>Pull requests</b> على Read and write، و<b>Administration</b> على Read and write (لإضافة المساعدين والحماية).</li><li>انسخ المفتاح والصقه هنا.</li></ol><b>للمساعد:</b> مفتاح من نوع <b>Tokens (classic)</b> بصلاحية <b>public_repo</b> فقط، بعد قبول دعوة المشاركة في المستودع.</div><input class="na-in" style="letter-spacing:0;font-size:15px" type="password" autocomplete="off" placeholder="github_pat_…" aria-label="مفتاح GitHub"><div class="na-err"></div><div class="na-row"><button class="na-btn" type="submit">حفظ المفتاح</button><button class="na-btn ghost" type="button" data-del>حذف المفتاح المحفوظ</button><button class="na-btn ghost" type="button" data-x>إلغاء</button></div></form>`;
    document.body.appendChild(ov);
    const inp = ov.querySelector('input'); inp.focus();
    ov.querySelector('[data-x]').onclick = () => ov.remove();
    ov.querySelector('[data-del]').onclick = () => { ls.del('na-token'); ss.del('na-role'); ss.del('na-me'); ov.remove(); toast('حُذف المفتاح من هذا المتصفح'); };
    ov.querySelector('form').onsubmit = e => { e.preventDefault(); const v = inp.value.trim(); if (!v) return; ls.set('na-token', v); ss.del('na-role'); ss.del('na-me'); ov.remove(); toast('حُفظ المفتاح في هذا المتصفح'); if (typeof then === 'function') then(); };
  }

  const b64 = s => { const bytes = new TextEncoder().encode(s); let bin = ''; bytes.forEach(b => bin += String.fromCharCode(b)); return btoa(bin); };
  async function publish() {
    const tk = tok(); if (!tk) return askToken(publish);
    if (ME.role === 'assistant') return submitRequest();
    const files = [...changed].filter(f => data[f] || cache[f]); if (!files.length) return toast('لا توجد تعديلات للنشر');
    const st = (panel && panel.querySelector('[data-state]')) || { set textContent(v) {} }; st.textContent = 'جارٍ النشر…';
    try {
      for (const f of files) {
        const api = `https://api.github.com/repos/${REPO}/contents/${f}`;
        const h = { Authorization: 'Bearer ' + tk, Accept: 'application/vnd.github+json' };
        const g = await fetch(api + '?ref=' + BRANCH, { headers: h });
        if (g.status === 401) throw new Error('المفتاح غير صالح أو انتهت صلاحيته');
        const sha = g.ok ? (await g.json()).sha : undefined;
        const p = await fetch(api, { method: 'PUT', headers: h, body: JSON.stringify({ message: 'تعديل من لوحة الأدمن: ' + f, content: b64(JSON.stringify(data[f] || cache[f], (k, v) => k === '_pv' ? undefined : v, 1)), sha, branch: BRANCH }) });
        if (!p.ok) { const j = await p.json().catch(() => ({})); throw new Error((j.message || p.status) + ''); }
        ss.del('draft:' + f); if (data[f]) cache[f] = data[f];
      }
      changed.clear(); st.textContent = 'نُشر ✓';
      toast('نُشرت التعديلات. تظهر للزوار خلال دقيقة تقريباً.', 6000);
    } catch (e) { st.textContent = 'لم يُنشر'; toast('تعذر النشر: ' + e.message, 7000); }
  }


  function quickUpload(readKey, label, done) {
    if (!ss.get('na-ok')) return toast('هذا الزر للأدمن فقط');
    if (ss.get('na-role') === 'assistant') return toast('المساعد يرفع الصور من لوحة التعديل، وتصل للمدير للموافقة', 6000);
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = true;
    inp.onchange = async () => {
      const fs = [...inp.files]; if (!fs.length) return;
      const ov = document.createElement('div'); ov.className = 'na-ov';
      ov.innerHTML = `<form class="na-box" style="width:min(640px,100%);max-height:90vh;overflow:auto"><h2>رفع صور إلى «${esc(label)}»</h2><p class="na-help" data-st>جارٍ رفع الصور…</p><div data-list style="display:grid;gap:12px"></div><div style="display:flex;gap:8px;margin-top:14px"><button class="na-btn" type="submit" disabled>نشر</button><button class="na-btn ghost" type="button" data-x>إلغاء</button></div></form>`;
      document.body.appendChild(ov);
      const list = ov.querySelector('[data-list]'), st = ov.querySelector('[data-st]'), go = ov.querySelector('[type=submit]');
      ov.querySelector('[data-x]').onclick = () => ov.remove();
      const got = [];
      for (const [i, f] of fs.entries()) {
        if (f.size > 8e6) { toast('تخطّيت صورة أكبر من 8 ميغابايت: ' + f.name); continue; }
        st.textContent = `جارٍ رفع الصور… (${i + 1} من ${fs.length})`;
        try {
          const { path, data: pv } = await uploadFile(f);
          const row = document.createElement('div'); row.style.cssText = 'display:grid;grid-template-columns:110px 1fr;gap:10px;align-items:start';
          row.innerHTML = `<img src="${pv}" alt="" style="width:110px;aspect-ratio:4/3;object-fit:cover;border-radius:10px"><textarea class="na-ta" rows="3" placeholder="اكتب تعليق الصورة (اختياري)"></textarea>`;
          list.appendChild(row); got.push({ path, ta: row.querySelector('textarea') });
        } catch (e) { toast('تعذر رفع ' + f.name + ': ' + e.message, 6000); }
      }
      if (!got.length) { st.textContent = 'لم تُرفع أي صورة.'; return; }
      st.textContent = `رُفعت ${got.length} صورة. اكتب التعليقات ثم اضغط «نشر».`; go.disabled = false;
      ov.querySelector('form').onsubmit = async e => {
        e.preventDefault(); go.disabled = true; st.textContent = 'جارٍ النشر…';
        try {
          const T = typeof readKey === 'string' ? { file: 'content.json', get: X => (X.reads || {})[readKey] } : readKey.path ? { file: readKey.file, get: X => { let o = X; for (const k of readKey.path.slice(0, -1)) { if (o == null) return null; o = o[k]; } if (!o) return null; const last = readKey.path[readKey.path.length - 1]; o[last] = o[last] || []; return { get a() { return o[last]; }, set a(v) { o[last] = v; } }; } } : { file: readKey.file, get: X => { X.items = X.items || {}; return X.items[readKey.key] || (X.items[readKey.key] = { a: [] }); } };
          const C = await load(T.file); const r = T.get(C); if (!r) throw new Error('القسم غير موجود');
          r.a = r.a || []; got.forEach(g => r.a.push({ t: 'img', x: g.ta.value.trim(), src: g.path }));
          const tk = tok(), api = `https://api.github.com/repos/${REPO}/contents/${T.file}`, h = { Authorization: 'Bearer ' + tk, Accept: 'application/vnd.github+json' };
          const g0 = await fetch(api + '?ref=' + BRANCH, { headers: h }); if (g0.status === 401) throw new Error('المفتاح غير صالح أو انتهت صلاحيته');
          let base = C;
          if (g0.ok) { const j = await g0.json(); try { const remote = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\n/g, '')), c => c.charCodeAt(0)))); const rr = T.get(remote); if (rr) { rr.a = rr.a || []; got.forEach(g => rr.a.push({ t: 'img', x: g.ta.value.trim(), src: g.path })); base = remote; } } catch (_) {} var sh = j.sha; }
          const p = await fetch(api, { method: 'PUT', headers: h, body: JSON.stringify({ message: 'صور جديدة: ' + label, content: b64(JSON.stringify(base, (k, v) => k === '_pv' ? undefined : v, 1)), sha: sh, branch: BRANCH }) });
          if (!p.ok) { const j = await p.json().catch(() => ({})); throw new Error((j.message || p.status) + ''); }
          if (ss.get('draft:' + T.file)) ss.set('draft:' + T.file, JSON.stringify(C)); cache[T.file] = base;
          ov.remove(); toast('نُشرت الصور. تظهر للزوار خلال دقيقة تقريباً.', 6000); if (done) done();
        } catch (err) { go.disabled = false; st.textContent = 'تعذر النشر: ' + err.message; }
      };
    };
    inp.click();
  }

  function themeBtn() {
    const wrap = document.querySelector('nav.top .wrap'); if (!wrap || wrap.querySelector('.na-theme')) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'na-theme';
    const cur = () => document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const paint = () => { const d = cur() === 'dark'; b.innerHTML = d ? '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>'; b.setAttribute('aria-label', d ? 'الوضع النهاري' : 'التصفح الليلي'); b.title = b.getAttribute('aria-label'); };
    b.onclick = () => { const n = cur() === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = n; ls.set('na-theme', n); paint(); };
    paint(); wrap.appendChild(b);
    const st = document.createElement('style'); st.textContent = `.na-theme{flex:none;width:44px;height:44px;margin-inline-start:10px;border-radius:13px;display:grid;place-items:center;cursor:pointer;background:light-dark(#fff,#1c1c1e);color:light-dark(#1d1d1f,#f5d58a);border:1.5px solid light-dark(#e3dccd,#3a3a3c);box-shadow:0 4px 0 light-dark(#e3dccd,#3a3a3c);transition:transform .12s,box-shadow .12s}.na-theme:hover{transform:translateY(2px);box-shadow:0 2px 0 light-dark(#e3dccd,#3a3a3c)}.na-theme svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}nav.top .ln{margin-inline-start:auto}:root[data-theme=dark] nav.top img,:root[data-theme=dark] .hero .logo-big{filter:brightness(0) invert(86%) sepia(38%) saturate(520%) hue-rotate(358deg)}@media(prefers-color-scheme:dark){:root:not([data-theme=light]) nav.top img{filter:brightness(0) invert(86%) sepia(38%) saturate(520%) hue-rotate(358deg)}}`;
    document.head.appendChild(st);
  }

  /* ---------- control panel: identity, roles, requests, log, protection ---------- */
  let ME = { role: 'admin', login: '', name: '', perm: null };
  const SECTIONS_ALL = () => [...new Set(NAV.map(n => n.group))].filter(g => g !== 'الإدارة' && g !== 'حسابي');
  const gh = async (path, opt = {}) => {
    const r = await fetch('https://api.github.com' + path, { ...opt, headers: { Authorization: 'Bearer ' + tok(), Accept: 'application/vnd.github+json', ...(opt.headers || {}) } });
    if (r.status === 401) throw new Error('المفتاح غير صالح أو انتهت صلاحيته');
    const j = r.status === 204 ? {} : await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(j.message || String(r.status)); e.status = r.status; throw e; }
    return j;
  };
  async function whoami() {
    const cached = ss.get('na-me'); if (cached) { try { ME = JSON.parse(cached); return ME; } catch (_) {} }
    const u = await gh('/user'); const repo = await gh('/repos/' + REPO);
    ME = { login: u.login, name: u.name || u.login, role: 'none', perm: null };
    if (repo.permissions && repo.permissions.admin) ME.role = 'admin';
    else {
      let R = null; try { R = await load('roles.json'); } catch (_) {}
      const a = ((R && R.assistants) || []).find(x => String(x.login).toLowerCase() === u.login.toLowerCase());
      if (a) { ME.role = 'assistant'; ME.name = a.name || u.login; ME.perm = a; }
    }
    ss.set('na-me', JSON.stringify(ME)); ss.set('na-role', ME.role); return ME;
  }
  async function workBranch() {
    if (ME.role !== 'assistant') return BRANCH;
    let b = ss.get('na-branch'); if (b) return b;
    b = 'edit/' + ME.login + '-' + Date.now();
    const ref = await gh(`/repos/${REPO}/git/ref/heads/${BRANCH}`);
    await gh(`/repos/${REPO}/git/refs`, { method: 'POST', body: JSON.stringify({ ref: 'refs/heads/' + b, sha: ref.object.sha }) });
    ss.set('na-branch', b); return b;
  }
  function applyPerm(root) {
    if (ME.role !== 'assistant') return; const P = ME.perm || {};
    if (!P.add) root.querySelectorAll('.na-ins,.na-add:not([data-img])').forEach(x => x.remove());
    if (!P.images) root.querySelectorAll('.na-addimg,[data-img]').forEach(x => x.remove());
    if (!P.del) root.querySelectorAll('.del').forEach(x => x.remove());
    if (!P.edit) root.querySelectorAll('textarea,input:not([type=file]),select').forEach(x => { if (P.images && x.closest('.na-imgbox')) return; x.readOnly = true; if (x.tagName === 'SELECT') x.disabled = true; });
  }
  async function submitRequest() {
    const files = [...changed].filter(f => data[f] && f !== 'roles.json'); if (!files.length) return toast('لا توجد تعديلات لإرسالها');
    const st = (panel && panel.querySelector('[data-state]')) || { set textContent(v) {} }; st.textContent = 'جارٍ إرسال الطلب…';
    try {
      const br = await workBranch();
      for (const f of files) {
        let s; try { s = (await gh(`/repos/${REPO}/contents/${f}?ref=${encodeURIComponent(br)}`)).sha; } catch (_) {}
        await gh(`/repos/${REPO}/contents/${f}`, { method: 'PUT', body: JSON.stringify({ message: 'طلب تعديل: ' + f, content: b64(JSON.stringify(data[f], (k, v) => k === '_pv' ? undefined : v, 1)), sha: s, branch: br }) });
        ss.del('draft:' + f);
      }
      const open = await gh(`/repos/${REPO}/pulls?state=open&head=${encodeURIComponent(REPO.split('/')[0] + ':' + br)}`);
      if (!open.length) await gh(`/repos/${REPO}/pulls`, { method: 'POST', body: JSON.stringify({ title: 'طلب تعديل من ' + (ME.name || ME.login), head: br, base: BRANCH, body: 'أُرسل من لوحة المساعد.\nالملفات: ' + files.join('، ') }) });
      changed.clear(); st.textContent = 'أُرسل للموافقة ✓'; toast('أُرسل طلب التعديل للمدير. يظهر في الموقع بعد موافقته.', 7000);
    } catch (e) { st.textContent = 'لم يُرسل'; toast('تعذر الإرسال: ' + e.message, 8000); }
  }
  const fmtD = d => new Date(d).toLocaleString('ar-BH-u-nu-latn', { dateStyle: 'medium', timeStyle: 'short' });
  const later = (fn) => { const w = document.createElement('div'); w.innerHTML = '<p style="color:#6e6e73">جارٍ التحميل…</p>'; Promise.resolve().then(() => fn(w)).catch(e => { w.innerHTML = `<div class="na-help" style="background:#fdecea">تعذر التحميل: ${esc(e.message)}${e.status === 403 || e.status === 404 ? '<br>قد يحتاج مفتاحك صلاحيات إضافية (انظر «مفتاح GitHub»).' : ''}</div>`; }); return w; };
  function filesOf(sections) { const s = new Set(); NAV.forEach(n => { if (n.file && (sections || []).includes(n.group)) s.add(n.file); }); return s; }
  function requestsView() {
    return later(async w => {
      const prs = (await gh(`/repos/${REPO}/pulls?state=open&per_page=50`)).filter(p => p.head && /^edit\//.test(p.head.ref));
      w.innerHTML = `<div class="na-help">طلبات المساعدين تنتظر موافقتك. لا يظهر شيء منها في الموقع قبل أن تضغط «موافقة ونشر». الملفات المعلَّمة بالأحمر خارج صلاحيات المساعد.</div>` + (prs.length ? '' : '<p style="color:#6e6e73">لا توجد طلبات حالياً.</p>');
      const R = data['roles.json'] || {};
      for (const p of prs) {
        const c = card(p.title, `${p.user.login} · ${fmtD(p.created_at)}`); w.appendChild(c);
        const fs = await gh(`/repos/${REPO}/pulls/${p.number}/files?per_page=100`);
        const a = (R.assistants || []).find(x => String(x.login).toLowerCase() === p.user.login.toLowerCase());
        const ok = a ? filesOf(a.sections) : new Set();
        const bad = f => !a || (/^img\/up\//.test(f) ? !a.images : (a.imagesOnly ? f !== 'content.json' : !ok.has(f)));
        const ul = document.createElement('ul'); ul.style.cssText = 'margin:6px 0 12px;padding-inline-start:18px';
        ul.innerHTML = fs.map(f => `<li style="${bad(f.filename) ? 'color:#c0392b;font-weight:700' : ''}">${esc(f.filename)} <small style="color:#6e6e73">(${f.status === 'added' ? 'جديد' : f.status === 'removed' ? 'محذوف' : '+' + f.additions + ' / −' + f.deletions})</small>${bad(f.filename) ? ' — خارج صلاحياته' : ''}</li>`).join('');
        if (!a) ul.insertAdjacentHTML('beforebegin', '<p style="color:#c0392b;font-weight:700">هذا الحساب غير موجود في قائمة المساعدين.</p>');
        const row = document.createElement('div'); row.className = 'na-row';
        const view = document.createElement('a'); view.className = 'na-btn ghost'; view.href = p.html_url + '/files'; view.target = '_blank'; view.rel = 'noopener'; view.textContent = 'عرض التغييرات على GitHub'; view.style.textDecoration = 'none';
        const yes = document.createElement('button'); yes.className = 'na-btn'; yes.textContent = 'موافقة ونشر';
        const no = document.createElement('button'); no.className = 'na-btn ghost'; no.style.color = '#c0392b'; no.textContent = 'رفض';
        yes.onclick = async () => { if (!confirm('نشر هذا الطلب في الموقع؟')) return; yes.disabled = true; try { await gh(`/repos/${REPO}/pulls/${p.number}/merge`, { method: 'PUT', body: JSON.stringify({ merge_method: 'squash', commit_title: p.title + ' (موافقة المدير)' }) }); await gh(`/repos/${REPO}/git/refs/heads/${encodeURIComponent(p.head.ref)}`, { method: 'DELETE' }).catch(() => {}); FILES.forEach(([f]) => delete cache[f]); toast('نُشر الطلب. يظهر للزوار خلال دقيقة.', 6000); rerender(); } catch (e) { yes.disabled = false; toast(e.status === 405 ? 'تعذر الدمج: الطلب يتعارض مع تعديلات أحدث. اطلب من المساعد إعادة الإرسال.' : 'تعذر النشر: ' + e.message, 9000); } };
        no.onclick = async () => { const why = prompt('سبب الرفض (اختياري، يصل للمساعد):', ''); if (why === null) return; try { if (why.trim()) await gh(`/repos/${REPO}/issues/${p.number}/comments`, { method: 'POST', body: JSON.stringify({ body: 'رفض المدير: ' + why.trim() }) }); await gh(`/repos/${REPO}/pulls/${p.number}`, { method: 'PATCH', body: JSON.stringify({ state: 'closed' }) }); await gh(`/repos/${REPO}/git/refs/heads/${encodeURIComponent(p.head.ref)}`, { method: 'DELETE' }).catch(() => {}); toast('رُفض الطلب'); rerender(); } catch (e) { toast('تعذر الرفض: ' + e.message, 7000); } };
        row.append(yes, no, view); c.append(ul, row);
      }
    });
  }
  function assistantsView() {
    const R = data['roles.json'] || (data['roles.json'] = { assistants: [] }); R.assistants = R.assistants || [];
    const w = document.createElement('div');
    w.innerHTML = `<div class="na-help">أضف مساعداً باسم حسابه في GitHub، وحدد الأقسام والعمليات المسموحة له، ثم اضغط «حفظ ونشر». بعدها اضغط «إرسال دعوة» ليقبلها من بريده. كل تعديلات المساعد تصلك في «طلبات التعديل» للموافقة قبل النشر.<br><small>تنبيه: قائمة المساعدين محفوظة في ملف عام في المستودع (أسماء الحسابات وصلاحياتها فقط، بلا كلمات مرور).</small></div>`;
    const secs = SECTIONS_ALL();
    let status = {};
    (async () => { try { const [col, inv] = await Promise.all([gh(`/repos/${REPO}/collaborators?per_page=100`), gh(`/repos/${REPO}/invitations?per_page=100`)]); col.forEach(c => status[c.login.toLowerCase()] = 'متعاون ✓'); inv.forEach(i => { if (i.invitee) status[i.invitee.login.toLowerCase()] = 'دعوة لم تُقبل بعد'; }); w.querySelectorAll('[data-st]').forEach(s => s.textContent = status[s.dataset.st] || 'لم يُدعَ بعد'); } catch (_) { w.querySelectorAll('[data-st]').forEach(s => s.textContent = 'تعذر معرفة الحالة'); } })();
    R.assistants.forEach((a, i) => {
      a.sections = a.sections || [];
      const c = card(a.name || a.login || 'مساعد جديد'); w.appendChild(c);
      c.appendChild(field('اسم الحساب في GitHub', () => a.login || '', v => a.login = v.trim().replace(/^@/, ''), { input: true }));
      c.appendChild(field('الاسم الظاهر', () => a.name || '', v => a.name = v, { input: true }));
      const stt = document.createElement('p'); stt.style.cssText = 'margin:4px 0;font-size:14px'; stt.innerHTML = `الحالة: <b data-st="${esc(String(a.login || '').toLowerCase())}">…</b>`; c.appendChild(stt);
      const chk = (lab, get, set) => { const l = document.createElement('label'); l.style.cssText = 'display:inline-flex;align-items:center;gap:6px;margin:4px 12px 4px 0;font-size:15px'; const x = document.createElement('input'); x.type = 'checkbox'; x.checked = !!get(); x.onchange = () => { set(x.checked); dirty(); }; l.append(x, lab); return l; };
      const h1 = document.createElement('h4'); h1.textContent = 'العمليات المسموحة'; c.appendChild(h1);
      c.append(chk('إضافة', () => a.add, v => a.add = v), chk('تعديل', () => a.edit, v => a.edit = v), chk('حذف', () => a.del, v => a.del = v), chk('رفع الصور', () => a.images, v => a.images = v), chk('رفع الصور فقط (بدون أي تعديل على النصوص)', () => a.imagesOnly, v => { a.imagesOnly = v; if (v) a.images = true; }));
      const h2 = document.createElement('h4'); h2.textContent = 'الأقسام المسموحة'; c.appendChild(h2);
      secs.forEach(s => c.appendChild(chk(s, () => a.sections.includes(s), v => { a.sections = v ? [...new Set([...a.sections, s])] : a.sections.filter(x => x !== s); })));
      const row = document.createElement('div'); row.className = 'na-row'; row.style.marginTop = '12px';
      const inv = document.createElement('button'); inv.type = 'button'; inv.className = 'na-btn'; inv.textContent = 'إرسال دعوة';
      inv.onclick = async () => { if (!a.login) return toast('اكتب اسم الحساب أولاً'); try { await gh(`/repos/${REPO}/collaborators/${encodeURIComponent(a.login)}`, { method: 'PUT', body: JSON.stringify({ permission: 'push' }) }); toast('أُرسلت الدعوة إلى ' + a.login + '. يقبلها من بريده أو من github.com/notifications', 7000); } catch (e) { toast('تعذر إرسال الدعوة: ' + e.message + ' — يمكنك إضافته يدوياً: GitHub ← المستودع ← Settings ← Collaborators', 10000); } };
      const del = document.createElement('button'); del.type = 'button'; del.className = 'na-btn ghost del'; del.style.color = '#c0392b'; del.textContent = 'حذف المساعد';
      del.onclick = async () => { if (!confirm('حذف ' + (a.name || a.login) + ' وسحب صلاحيته من المستودع؟')) return; R.assistants.splice(i, 1); dirty(); if (a.login) { await gh(`/repos/${REPO}/collaborators/${encodeURIComponent(a.login)}`, { method: 'DELETE' }).catch(e => toast('احذفه يدوياً من Collaborators: ' + e.message, 8000)); } rerender(); toast('اضغط «حفظ ونشر» لتثبيت الحذف'); };
      row.append(inv, del); c.appendChild(row);
    });
    const addb = document.createElement('button'); addb.type = 'button'; addb.className = 'na-add'; addb.textContent = '+ إضافة مساعد';
    addb.onclick = () => { R.assistants.push({ login: '', name: '', add: true, edit: true, del: false, images: true, imagesOnly: false, sections: [] }); dirty(); rerender(); };
    w.appendChild(addb); return w;
  }
  function myPermView() {
    const P = ME.perm || {}; const c = card('صلاحياتي', ME.name);
    c.insertAdjacentHTML('beforeend', `<p>العمليات: ${[P.add && 'إضافة', P.edit && 'تعديل', P.del && 'حذف', P.images && 'رفع الصور'].filter(Boolean).join('، ') || '—'}${P.imagesOnly ? ' (رفع الصور فقط)' : ''}</p><p>الأقسام: ${esc((P.sections || []).join('، ') || '—')}</p><div class="na-help">تعديلاتك لا تُنشر مباشرة؛ اضغط «إرسال للموافقة» وتصل للمدير، وتظهر في الموقع بعد موافقته.</div>`);
    return c;
  }
  function logView() {
    return later(async w => {
      const cs = await gh(`/repos/${REPO}/commits?sha=${BRANCH}&per_page=40`);
      w.innerHTML = '<div class="na-help">آخر التعديلات على الموقع. «تراجع» يعيد ملفات هذا التعديل إلى ما كانت عليه قبله (ويُلغي أي تعديل لاحق على نفس الملفات، وستُنبَّه لذلك).</div>';
      cs.forEach(cm => {
        const r = document.createElement('div'); r.className = 'na-card'; r.style.padding = '12px 16px';
        const who = (cm.author && cm.author.login) || cm.commit.author.name;
        r.innerHTML = `<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center"><div><b style="font-size:15px">${esc(cm.commit.message.split('\n')[0])}</b><div style="color:#6e6e73;font-size:13px">${esc(who)} · ${fmtD(cm.commit.author.date)} · <a href="${esc(cm.html_url)}" target="_blank" rel="noopener">التفاصيل</a></div></div></div>`;
        const b = document.createElement('button'); b.type = 'button'; b.className = 'na-btn ghost'; b.style.color = '#c0392b'; b.textContent = 'تراجع';
        b.onclick = () => revertCommit(cm.sha, b); r.firstChild.appendChild(b); w.appendChild(r);
      });
    });
  }
  async function revertCommit(shaC, btn) {
    try {
      const c = await gh(`/repos/${REPO}/commits/${shaC}`); const parent = c.parents[0] && c.parents[0].sha; if (!parent) return toast('لا يمكن التراجع عن أول تعديل');
      const files = c.files || []; const later = [];
      for (const f of files) { const h = await gh(`/repos/${REPO}/commits?sha=${BRANCH}&path=${encodeURIComponent(f.filename)}&per_page=1`); if (h[0] && h[0].sha !== shaC) later.push(f.filename); }
      if (!confirm(`التراجع عن «${c.commit.message.split('\n')[0]}»؟\nالملفات: ${files.map(f => f.filename).join('، ')}` + (later.length ? `\n\nتنبيه: هذه الملفات عُدّلت بعده، وستُلغى تلك التعديلات أيضاً: ${later.join('، ')}` : ''))) return;
      btn.disabled = true;
      for (const f of files) {
        let curSha; try { curSha = (await gh(`/repos/${REPO}/contents/${f.filename}?ref=${BRANCH}`)).sha; } catch (_) {}
        if (f.status === 'added') { if (curSha) await gh(`/repos/${REPO}/contents/${f.filename}`, { method: 'DELETE', body: JSON.stringify({ message: 'تراجع: حذف ' + f.filename, sha: curSha, branch: BRANCH }) }); continue; }
        const old = await gh(`/repos/${REPO}/contents/${f.filename}?ref=${parent}`);
        await gh(`/repos/${REPO}/contents/${f.filename}`, { method: 'PUT', body: JSON.stringify({ message: 'تراجع عن: ' + c.commit.message.split('\n')[0], content: String(old.content || '').replace(/\n/g, ''), sha: curSha, branch: BRANCH }) });
      }
      FILES.forEach(([f]) => delete cache[f]); toast('تم التراجع. يظهر في الموقع خلال دقيقة. أغلق اللوحة وافتحها لتحميل المحتوى الجديد.', 8000); rerender();
    } catch (e) { btn.disabled = false; toast('تعذر التراجع: ' + e.message, 8000); }
  }
  function protectView() {
    return later(async w => {
      let rs = []; let can = true; try { rs = await gh(`/repos/${REPO}/rulesets`); } catch (e) { can = false; }
      const on = rs.some(r => r.enforcement === 'active' && /مساعد|naim-assistants/.test(r.name));
      w.innerHTML = `<div class="na-card"><h3>حماية الفرع الرئيسي</h3><p class="na-sub">تمنع المساعدين من النشر المباشر، فتمر كل تعديلاتهم عليك كطلبات. أنت (المدير) تبقى قادراً على النشر المباشر.</p><p style="font-size:17px">الحالة: <b style="color:${on ? '#2e7d32' : '#c0392b'}">${on ? 'مفعّلة ✓' : can ? 'غير مفعّلة' : 'غير معروفة'}</b></p><div data-act></div><details class="na-more"><summary>التفعيل يدوياً من GitHub</summary><ol><li>افتح المستودع ← Settings ← Rules ← Rulesets ← New ruleset ← New branch ruleset.</li><li>الاسم: naim-assistants، وEnforcement: Active.</li><li>Bypass list: أضف Repository admin.</li><li>Target branches: Include default branch.</li><li>فعّل Require a pull request before merging (والموافقات المطلوبة 0)، وBlock force pushes، ثم Create.</li></ol></details></div>`;
      if (!on) { const b = document.createElement('button'); b.className = 'na-btn'; b.textContent = 'فعّل الحماية الآن'; b.onclick = async () => { try { await gh(`/repos/${REPO}/rulesets`, { method: 'POST', body: JSON.stringify({ name: 'naim-assistants', target: 'branch', enforcement: 'active', bypass_actors: [{ actor_id: 5, actor_type: 'RepositoryRole', bypass_mode: 'always' }], conditions: { ref_name: { include: ['~DEFAULT_BRANCH'], exclude: [] } }, rules: [{ type: 'deletion' }, { type: 'non_fast_forward' }, { type: 'pull_request', parameters: { required_approving_review_count: 0, dismiss_stale_reviews_on_push: false, require_code_owner_review: false, require_last_push_approval: false, required_review_thread_resolution: false } }] }) }); toast('فُعّلت الحماية ✓'); rerender(); } catch (e) { toast('تعذر التفعيل تلقائياً (' + e.message + '). فعّلها يدوياً بالخطوات تحت.', 9000); } }; w.querySelector('[data-act]').appendChild(b); }
    });
  }

  /* ---------- full control panel (ACP) ---------- */
  const IC = { home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', file: '<path d="M6 3h8l4 4v14H6z"/><path d="M9 12h6M9 16h6"/>', map: '<path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>', book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>', users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.5c2.6.2 4.6 1.9 5.3 4.8"/>', image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-9 9"/>', shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>', read: '<path d="M3 5h7a3 3 0 0 1 2 1 3 3 0 0 1 2-1h7v14h-7a3 3 0 0 0-2 1 3 3 0 0 0-2-1H3z"/>', tool: '<path d="M14 6l4 4-9 9H5v-4z"/><path d="M13 7l4 4"/>', me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>' };
  const ico = (k, s = 18) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${IC[k] || IC.file}</svg>`;
  function gIcon(g) { return g === 'لوحة المعلومات' ? 'home' : g === 'الإدارة' ? 'shield' : g === 'الإعدادات' ? 'gear' : g === 'حسابي' ? 'me' : g === 'أدوات' ? 'tool' : g === 'صفحات العوائل' ? 'users' : /^صفحة /.test(g) ? 'map' : /^الباب/.test(g) ? 'book' : /القراءات/.test(g) ? 'read' : 'file'; }
  function allBlocks() { const out = []; (function walk(x, f) { if (Array.isArray(x)) x.forEach(y => walk(y, f)); else if (x && typeof x === 'object') { if (x.t === 'img') out.push({ b: x, f }); else Object.values(x).forEach(y => walk(y, f)); } })(Object.entries(data).map(([f, d]) => [f, d]), ''); Object.entries(data).forEach(([f, d]) => { (function walk(x) { if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') { if (x.t === 'img') out.push({ b: x, f }); else Object.values(x).forEach(walk); } })(d); }); return out.filter((v, i, s) => s.findIndex(o => o.b === v.b) === i); }
  function stat(n, label, icon, color, go) { const d = document.createElement(go ? 'button' : 'div'); d.className = 'acp-stat'; if (go) { d.type = 'button'; d.onclick = () => show(go); } d.style.setProperty('--c', color); d.innerHTML = `<span class="acp-si">${ico(icon, 22)}</span><b data-n>${n}</b><small>${esc(label)}</small>`; return d; }
  function dashboardView() {
    const w = document.createElement('div'); w.className = 'acp-dash';
    const chs = Object.keys(data).filter(f => /^ch\d\.json$/.test(f)); let entries = 0, noReg = 0;
    chs.forEach(f => ((data[f] || {}).axes || []).forEach(ax => (ax.entries || []).forEach(e => { entries++; if ('region' in e && !e.region) noReg++; })));
    const F = data['families.json'] || { items: {} }; const fams = Object.keys(F.items || {}).length;
    const famWritten = Object.values(F.items || {}).filter(it => (it.a || []).some(b => b.t !== 'img' && b.x && !/^ما ورد عن العائلة/.test(b.x) && !/\(الباب/.test(b.x))).length;
    const imgs = allBlocks(); const up = imgs.filter(x => x.b.src).length;
    const R = data['roles.json'] || { assistants: [] };
    w.innerHTML = `<div class="acp-hello"><h2>أهلاً ${esc(ME.name || ME.login)}</h2><p>${ME.role === 'admin' ? 'نظرة عامة على الموقع ومحتواه.' : 'هذه لوحتك كمساعد. تعديلاتك تصل للمدير للموافقة.'}</p></div><div class="acp-stats"></div><div class="acp-cols"><div class="acp-col" data-c1></div><div class="acp-col" data-c2></div></div>`;
    const S = w.querySelector('.acp-stats');
    S.append(stat(chs.length, 'أبواب', 'book', '#B8862B'), stat(entries, 'مدخل في الأبواب', 'file', '#6D4C9F'), stat(fams, 'عائلة', 'users', '#0E7C86', NAV.find(n => n.group === 'صفحات العوائل') && NAV.find(n => n.group === 'صفحات العوائل').id), stat(up, 'صورة مرفوعة من ' + imgs.length + ' خانة', 'image', '#3F8F3A', NAV.find(n => n.id === 'أدوات|الصور') ? 'أدوات|الصور' : null));
    if (ME.role === 'admin') {
      const pr = stat('…', 'طلب تعديل ينتظر', 'shield', '#D35400', 'الإدارة|طلبات التعديل'); S.appendChild(pr);
      gh(`/repos/${REPO}/pulls?state=open&per_page=50`).then(l => { pr.querySelector('[data-n]').textContent = l.filter(p => /^edit\//.test(p.head.ref)).length; }).catch(() => { pr.querySelector('[data-n]').textContent = '—'; });
      S.appendChild(stat((R.assistants || []).length, 'مساعد', 'users', '#1F5FAD', 'الإدارة|المساعدون والصلاحيات'));
      const vs = stat('…', 'زيارة للموقع', 'home', '#B03A5B', 'الإعدادات|الإحصائيات'); S.appendChild(vs);
      const code = String((((data['content.json'] || {}).texts || {}).stats_code || {}).value || '').trim();
      if (code) fetch(`https://${code}.goatcounter.com/counter/TOTAL.json`).then(r => r.ok ? r.json() : null).then(j => { vs.querySelector('[data-n]').textContent = j && j.count ? j.count : '—'; }).catch(() => { vs.querySelector('[data-n]').textContent = '—'; }); else vs.querySelector('[data-n]').textContent = '—';
      const ri = document.createElement('a'); ri.className = 'acp-stat'; ri.href = 'retirees/internal.html'; ri.target = '_blank'; ri.rel = 'noopener'; ri.style.setProperty('--c', '#14858b'); ri.style.textDecoration = 'none'; ri.innerHTML = '<b style="grid-row:span 2;font-size:22px">🔒</b><b style="font-size:16px">ملف إدارة الملتقى</b><small>مشفّر · يُفتح بكلمة سر</small>'; S.appendChild(ri);
    }
    const c1 = w.querySelector('[data-c1]'), c2 = w.querySelector('[data-c2]');
    const todo = card('يحتاج انتباهك'); const ul = document.createElement('ul'); ul.className = 'acp-todo';
    const li = (t, go) => { const l = document.createElement('li'); l.innerHTML = t; if (go) { const b = document.createElement('button'); b.type = 'button'; b.className = 'acp-link'; b.textContent = 'افتح ‹'; b.onclick = () => show(go); l.appendChild(b); } ul.appendChild(l); };
    if (noReg) li(`<b>${noReg}</b> مدخل بلا منطقة محددة`, NAV.find(n => n.id === 'أدوات|توزيع على المناطق') ? 'أدوات|توزيع على المناطق' : null);
    if (imgs.length - up) li(`<b>${imgs.length - up}</b> خانة صورة فارغة`, NAV.find(n => n.id === 'أدوات|الصور') ? 'أدوات|الصور' : null);
    li(`<b>${fams - famWritten}</b> عائلة بلا كتابة خاصة بعد`, (NAV.find(n => n.group === 'صفحات العوائل') || {}).id);
    todo.appendChild(ul); c1.appendChild(todo);
    const quick = card('اختصارات'); const q = document.createElement('div'); q.className = 'acp-quick';
    [['أدوات|الصور', 'image', 'الصور'], ['أدوات|توزيع على المناطق', 'map', 'توزيع المناطق'], ['الإدارة|طلبات التعديل', 'shield', 'الطلبات'], ['الإدارة|سجل التعديلات', 'file', 'السجل'], ['الإعدادات|إعدادات الموقع', 'gear', 'الإعدادات'], ['الإعدادات|النسخ الاحتياطي', 'tool', 'نسخة احتياطية']].forEach(([id, ic, t]) => { if (!NAV.find(n => n.id === id)) return; const b = document.createElement('button'); b.type = 'button'; b.innerHTML = ico(ic, 24) + `<span>${t}</span>`; b.onclick = () => show(id); q.appendChild(b); });
    quick.appendChild(q); c1.appendChild(quick);
    const site = document.createElement('a'); site.className = 'acp-site'; site.href = 'index.html'; site.target = '_blank'; site.textContent = 'فتح الموقع في تبويب جديد ↗'; c1.appendChild(site);
    if (ME.role === 'admin') { const lg = card('آخر التعديلات'); const box = document.createElement('div'); box.textContent = 'جارٍ التحميل…'; lg.appendChild(box); c2.appendChild(lg);
      gh(`/repos/${REPO}/commits?sha=${BRANCH}&per_page=8`).then(cs => { box.innerHTML = cs.map(cm => `<div class="acp-log"><b>${esc(cm.commit.message.split('\n')[0])}</b><small>${esc((cm.author && cm.author.login) || cm.commit.author.name)} · ${fmtD(cm.commit.author.date)}</small></div>`).join(''); const more = document.createElement('button'); more.type = 'button'; more.className = 'acp-link'; more.textContent = 'السجل الكامل ‹'; more.onclick = () => show('الإدارة|سجل التعديلات'); box.appendChild(more); }).catch(e => { box.textContent = 'تعذر التحميل: ' + e.message; }); }
    return w;
  }
  function settingsView() {
    const T = (data['content.json'] || {}).texts || {}; const c = card('إعدادات الموقع', 'روابط وخيارات عامة. اضغط «حفظ ونشر» بعد التعديل.');
    ['insta_url', 'site1_t', 'site1_url', 'site2_t', 'site2_url', 'site3_t', 'site3_url', 'site4_t', 'site4_url', 'site5_t', 'site5_url', 'site6_t', 'site6_url', 'stats_code', 'stats_label', 'foot_1', 'foot_2'].forEach(k => { if (T[k]) c.appendChild(field(T[k].label, () => T[k].value, v => T[k].value = v, { input: true })); });
    return c;
  }
  function passView() {
    const c = card('كلمة مرور الدخول', 'هذه كلمة المرور التي تدخل بها من أي جهاز (الشعار 5 مرات). تغييرها يعيد تشفير مفتاح النشر بها.');
    const b = document.createElement('button'); b.className = 'na-btn'; b.type = 'button'; b.textContent = 'تغيير كلمة المرور';
    b.onclick = () => vaultForm('تغيير كلمة مرور الدخول', 'اختر كلمة مرور قوية (12 حرفاً على الأقل). القديمة تتوقف عن العمل بعد الحفظ.');
    const k = document.createElement('button'); k.className = 'na-btn ghost'; k.type = 'button'; k.textContent = 'استبدال مفتاح GitHub (عند انتهاء صلاحيته)';
    k.onclick = () => askToken(() => vaultForm('حفظ المفتاح الجديد', 'اكتب كلمة مرور الدخول (الحالية أو جديدة) ليُحفظ المفتاح الجديد مشفّراً بها.'));
    const row = document.createElement('div'); row.className = 'na-row'; row.append(b, k); c.appendChild(row); return c;
  }
  function backupView() {
    const c = card('النسخ الاحتياطي', 'تنزيل نسخة من كل محتوى الموقع (النصوص والأبواب والعوائل والمناطق والصلاحيات) في ملف واحد. الصور نفسها محفوظة في GitHub.');
    const b = document.createElement('button'); b.className = 'na-btn'; b.type = 'button'; b.textContent = 'تنزيل النسخة الاحتياطية';
    b.onclick = () => { const all = {}; Object.entries(data).forEach(([f, d]) => { if (d) all[f] = d; }); const blob = new Blob([JSON.stringify({ site: REPO, date: new Date().toISOString(), files: all }, (k, v) => k === '_pv' ? undefined : v, 1)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'naim-backup-' + new Date().toISOString().slice(0, 10) + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
    const zip = document.createElement('a'); zip.className = 'na-btn ghost'; zip.style.textDecoration = 'none'; zip.href = `https://github.com/${REPO}/archive/refs/heads/${BRANCH}.zip`; zip.textContent = 'تنزيل الموقع كاملاً مع الصور (ZIP)';
    const row = document.createElement('div'); row.className = 'na-row'; row.append(b, zip); c.appendChild(row); return c;
  }
  function statsView() {
    const code = String((((data['content.json'] || {}).texts || {}).stats_code || {}).value || '').trim();
    const c = card('الإحصائيات', 'الزيارات تُعدّ عبر GoatCounter. زياراتك وأنت داخل كمدير لا تُحسب.');
    if (!code) { c.insertAdjacentHTML('beforeend', '<p>لم يُحدد رمز العداد. أضفه من «إعدادات الموقع».</p>'); return c; }
    const n = document.createElement('p'); n.style.cssText = 'font-size:40px;font-weight:900;margin:6px 0;font-family:system-ui,Arial'; n.textContent = '…'; c.appendChild(n);
    fetch(`https://${code}.goatcounter.com/counter/TOTAL.json`).then(r => r.ok ? r.json() : null).then(j => { n.textContent = j && j.count ? j.count : '—'; }).catch(() => { n.textContent = '—'; });
    c.insertAdjacentHTML('beforeend', `<p style="color:#6e6e73">إجمالي الزيارات (يتحدث كل بضع ساعات).</p><a class="na-btn" style="text-decoration:none" href="https://${esc(code)}.goatcounter.com" target="_blank" rel="noopener">فتح لوحة الإحصائيات التفصيلية ↗</a>`);
    return c;
  }

  /* ---------- inline edit mode (✎ on every page) ---------- */
  const EDITS = new Map();
  function findPath(target) {
    let hit = null;
    const walk = (x, f, p, test) => { if (hit || !x || typeof x !== 'object') return; if (test(x)) { hit = [f, p.slice()]; return; } (Array.isArray(x) ? x.map((v, i) => [i, v]) : Object.entries(x)).forEach(([k, v]) => { if (v && typeof v === 'object') { p.push(k); walk(v, f, p, test); p.pop(); } }); };
    Object.entries(pageObjs).forEach(([f, o]) => walk(o, f, [], x => x === target));
    if (!hit && Array.isArray(target)) { for (const el of target) { if (hit) break; if (el && typeof el === 'object') Object.entries(pageObjs).forEach(([f, o]) => walk(o, f, [], x => Array.isArray(x) && x !== target && x.includes(el))); } }
    return hit;
  }
  async function targetIn(file, path) { if (!data[file]) data[file] = JSON.parse(JSON.stringify(pageObjs[file] || await load(file))); let o = data[file]; for (const k of path) o = o[k]; return o; }
  function edit(el, arr, title) {
    if (!el || !Array.isArray(arr)) return; EDITS.set(el, { arr, title: title || '' });
    if (ss.get('na-edit') === '1') paintBars();
  }
  function isBlocks(arr) { return !arr.length || arr.every(b => b && typeof b === 'object' && 't' in b); }
  function paintBars() {
    EDITS.forEach((v, el) => {
      let bar = el.previousElementSibling; if (!bar || !bar.classList.contains('na-ebar')) { bar = document.createElement('div'); bar.className = 'na-ebar'; el.before(bar); }
      const blocks = isBlocks(v.arr);
      bar.innerHTML = `<button type="button" data-a="ed">✎ تعديل${v.title ? ' «' + esc(v.title) + '»' : ''}</button>` + (blocks ? '<button type="button" data-a="p">＋ كتابة</button><button type="button" data-a="h">＋ عنوان</button><button type="button" data-a="img">＋ صور</button>' : '');
      bar.onclick = e => { const b = e.target.closest('button[data-a]'); if (!b) return; e.preventDefault(); e.stopPropagation(); const dlg = el.closest('#rsheet,#sheet'); const h = dlg && dlg.querySelector('#rsT,#shTitle'); const sec = el.closest('section'); const sh2 = sec && sec.querySelector('h2'); openDrawer({ arr: v.arr, title: v.title || (h && h.textContent) || (sh2 && sh2.textContent) || 'هذا القسم' }, b.dataset.a); };
    });
  }
  function clearEdit() { document.querySelectorAll('.na-ebar,.na-pens,.na-addrow').forEach(x => x.remove()); }
  let pensRaf = 0;
  function paintPens() {
    let box = document.querySelector('.na-pens'); if (!box) { box = document.createElement('div'); box.className = 'na-pens'; document.body.appendChild(box); }
    const T = ((pageObjs['content.json'] || {}).texts) || {}; const U = ((pageObjs[pageFile] || {}).ui) || {};
    const els = [...document.querySelectorAll('[data-k],[data-u],[data-ek]')].filter(el => !el.closest('.na-panel,.na-drawer,.na-ov') && (el.dataset.ek || (el.dataset.k ? T[el.dataset.k] : U[el.dataset.u])));
    box.innerHTML = ''; itemPens(box);
    els.forEach(el => { const r = el.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) return; const top = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), Math.min(innerHeight - 1, Math.max(0, r.top + Math.min(r.height / 2, 12)))); if (top && !el.contains(top) && !top.contains(el)) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'na-pen'; b.title = 'تعديل النص'; b.textContent = '✎'; b.style.top = Math.max(2, r.top - 10) + 'px'; b.style.left = Math.max(2, r.right - 12) + 'px';
      b.onclick = e => { e.preventDefault(); e.stopPropagation(); if (el.dataset.ek) { const [f, p] = el.dataset.ek.split('|'); return openDrawer({ file: f, path: p.split('/'), title: 'تعديل النص' }); } el.dataset.k ? openDrawer({ file: 'content.json', path: ['texts', el.dataset.k], title: T[el.dataset.k].label, el, styleable: true }) : openDrawer({ file: pageFile, path: ['ui', el.dataset.u], title: U[el.dataset.u].label, el, styleable: true }); }; box.appendChild(b); });
  }
  const repaint = () => { if (ss.get('na-edit') !== '1') return; cancelAnimationFrame(pensRaf); pensRaf = requestAnimationFrame(paintPens); };
  addEventListener('scroll', repaint, { passive: true, capture: true }); addEventListener('resize', repaint);
  setInterval(repaint, 1500);
  function startEdit() { document.body.classList.add('na-editing'); paintBars(); paintAdds(); paintPens(); }

  async function goInline() {
    if (!tok()) return askToken(goInline);
    try { await whoami(); } catch (e) { return toast('تعذر التحقق من حسابك على GitHub: ' + e.message, 7000); }
    if (ME.role === 'none') return toast(`حسابك (${ME.login}) غير مضاف كمساعد`, 7000);
    ss.set('na-edit', '1'); printBtn(); editToggle(); startEdit();
    toast('وضع التعديل مفعّل: ✎ بجانب النصوص، و✎ ✕ فوق العناصر، و«＋ إضافة» تحت القوائم، و«＋ كتابة / عنوان / صور» فوق الأقسام', 8000);
  }
  function editToggle() {
    if (!ss.get('na-ok')) return;
    let b = document.querySelector('.na-editmode');
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'na-editmode'; document.body.appendChild(b);
      const cp = document.createElement('button'); cp.type = 'button'; cp.className = 'na-editmode na-cpbtn'; cp.textContent = '⚙ لوحة التحكم'; cp.onclick = () => openPanel(); document.body.appendChild(cp);
      const lo = document.createElement('button'); lo.type = 'button'; lo.className = 'na-theme na-logout'; lo.title = 'الخروج من حساب الأدمن'; lo.setAttribute('aria-label', 'خروج'); lo.innerHTML = '<svg viewBox="0 0 24 24"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5"/><path d="M5 12h11"/></svg>';
      lo.onclick = () => { const unsaved = FILES.some(([f]) => ss.get('draft:' + f)); if (!confirm('الخروج من حساب الأدمن في هذا المتصفح؟' + (unsaved ? '\nتنبيه: عندك تعديلات معاينة غير منشورة وستضيع.' : ''))) return;
        ['na-ok', 'na-edit', 'na-role', 'na-me', 'na-branch', 'na-token'].forEach(k => ss.del(k)); FILES.forEach(([f]) => ss.del('draft:' + f));
        if (tok() && confirm('هل تريد أيضاً حذف مفتاح GitHub من هذا المتصفح؟ (اختر «موافق» إذا كان الجهاز ليس جهازك)')) ls.del('na-token');
        location.reload(); }; const nw = document.querySelector('nav.top .wrap'); (nw || document.body).appendChild(lo);
      b.onclick = async () => { if (ss.get('na-edit') === '1') { ss.set('na-edit', '0'); document.body.classList.remove('na-editing'); clearEdit(); paint(); return; }
        if (!tok()) return askToken(() => b.click());
        try { await whoami(); } catch (e) { return toast('تعذر التحقق من حسابك: ' + e.message, 7000); }
        if (ME.role === 'none') return toast('حسابك غير مضاف كمساعد', 6000);
        ss.set('na-edit', '1'); startEdit(); paint(); toast('وضع التعديل: اضغط ✎ بجانب أي نص، أو أزرار «＋ كتابة / ＋ عنوان / ＋ صور» فوق الأقسام', 7000); }; }
    if (ss.get('na-edit') == null && tok()) ss.set('na-edit', '1');
    const paint = () => { const on = ss.get('na-edit') === '1'; b.innerHTML = on ? '✓ إنهاء التعديل' : '✎ وضع التعديل'; b.classList.toggle('on', on); };
    paint(); if (ss.get('na-edit') === '1') { whoami().catch(() => {}); startEdit(); }
  }
  async function openDrawer(t, action) {
    if (!tok()) return askToken(() => openDrawer(t, action));
    try { await whoami(); } catch (_) {}
    let file = t.file, path = t.path;
    if (t.arr || t.obj) { const p = findPath(t.arr || t.obj); if (!p) return toast('تعذر تحديد مكان هذا القسم في البيانات'); [file, path] = p; }
    let target = await targetIn(file, path); curFile = file;
    if (typeof target === 'string') { const par = await targetIn(file, path.slice(0, -1)), key = path[path.length - 1]; target = { get value() { return par[key]; }, set value(v) { par[key] = v; }, label: '' }; }
    document.querySelector('.na-drawer') && document.querySelector('.na-drawer').remove();
    const d = document.createElement('div'); d.className = 'na-drawer';
    d.innerHTML = `<header><div><b>${esc(t.title || 'تعديل')}</b><small>${esc(file)}</small></div><button type="button" class="na-dx" aria-label="إغلاق">✕</button></header><div class="na-dbody"></div><footer><small data-dst></small><button type="button" class="na-btn ghost" data-dprev>معاينة</button><button type="button" class="na-btn" data-dpub>${ME.role === 'assistant' ? 'إرسال للموافقة' : 'حفظ ونشر'}</button></footer>`;
    document.body.appendChild(d);
    const body = d.querySelector('.na-dbody');
    drawerRender = () => { const keep = body.scrollTop; body.innerHTML = ''; let ed;
      if (Array.isArray(target)) ed = isBlocks(target) ? docEd(target) : edNode(target, '');
      else if (target && 'value' in target) { ed = document.createElement('div'); ed.className = 'na-f'; ed.innerHTML = `<div class="na-lg">${esc(target.label || '')}</div>`; ed.appendChild(ta(target.value, v => { target.value = v; if (t.el) t.el.textContent = v; }));
        if (t.el && t.styleable) ed.appendChild(styleEd(target, t.el)); }
      else if (target && typeof target === 'object' && Array.isArray(target.a) && ('kind' in target || 'born' in target)) { ed = document.createElement('div');
        const KINDS = {'شخص':[['title','الصفة أو اللقب'],['born','الميلاد'],['died','الوفاة'],['job','المهنة'],['place','السكن / الفريج']],'شركة':[['activity','النشاط'],['founded','سنة التأسيس'],['founder','المؤسس / المالك'],['place','الموقع'],['status','الحالة']],'مؤسسة':[['activity','النشاط'],['founded','سنة التأسيس'],['founder','المؤسس / المالك'],['place','الموقع'],['status','الحالة']],'جمعية':[['activity','المجال'],['founded','سنة التأسيس'],['founder','المؤسسون'],['place','المقر'],['status','الحالة']],'صندوق خيري':[['activity','الأهداف'],['founded','سنة التأسيس'],['founder','المؤسسون / المشرفون'],['place','المقر'],['status','الحالة']]};
        if (!KINDS[target.kind]) target.kind = 'شخص';
        const c = document.createElement('div'); c.className = 'na-card';
        const kl = document.createElement('div'); kl.className = 'na-lg'; kl.textContent = 'النوع';
        const ks = document.createElement('div'); ks.className = 'na-kinds';
        Object.keys(KINDS).forEach(k => { const b = document.createElement('button'); b.type = 'button'; b.textContent = k; b.setAttribute('aria-pressed', target.kind === k); b.onclick = () => { if (target.kind === k) return; target.kind = k; dirty(); drawerRender(); }; ks.appendChild(b); });
        c.append(kl, ks);
        c.appendChild(field(target.kind === 'شخص' ? 'الاسم' : 'اسم ' + target.kind, () => target.name || '', v => target.name = v, { input: true }));
        KINDS[target.kind].forEach(([k, l]) => { if (typeof target[k] !== 'string') target[k] = ''; c.appendChild(field(l, () => target[k], v => target[k] = v, { input: true })); });
        const h = document.createElement('h4'); h.textContent = target.kind === 'شخص' ? 'النبذة والصور والفقرات' : 'التعريف والصور والفقرات'; h.style.margin = '18px 0 6px';
        c.append(h, docEd(target.a)); ed.appendChild(c); }
      else if (target && typeof target === 'object' && Array.isArray(target.a)) { ed = document.createElement('div');
        const OL = { name: 'الاسم', title: 'الصفة أو اللقب', born: 'الميلاد', died: 'الوفاة', job: 'المهنة', place: 'السكن / الفريج', sub: 'النبذة المختصرة', ref: 'المرجع', item: 'العنوان', ch: 'الباب' };
        const c = document.createElement('div'); c.className = 'na-card';
        Object.keys(target).forEach(k => { if (k === 'a' || typeof target[k] !== 'string') return; if (k === 'region') { const l = document.createElement('div'); l.className = 'na-lg'; l.textContent = 'المنطقة'; c.append(l, regSel(target[k], v => target[k] = v)); return; } c.appendChild(field(OL[k] || LBL[k] || k, () => target[k], v => target[k] = v, { input: k !== 'sub' })); });
        if ('region' in target && typeof target.region === 'string') {}
        const h = document.createElement('h4'); h.textContent = 'النبذة والصور والفقرات'; h.style.margin = '18px 0 6px';
        c.append(h, docEd(target.a)); ed.appendChild(c); }
      else ed = edNode(target, '');
      body.appendChild(ed); applyPerm(body); body.scrollTop = keep; d.querySelector('[data-dst]').textContent = changed.size ? 'تعديلات غير منشورة' : ''; };
    const close = () => { if (changed.size && !confirm('عندك تعديلات لم تُنشر. إغلاق بدون حفظ؟')) return; d.remove(); drawerRender = null; };
    d.querySelector('.na-dx').onclick = close;
    d.querySelector('[data-dprev]').onclick = () => { [...changed].forEach(f => { if (data[f]) ss.set('draft:' + f, JSON.stringify(data[f], (k, v) => k === '_pv' ? undefined : v)); }); location.reload(); };
    d.querySelector('[data-dpub]').onclick = async () => { if (!changed.size) return toast('لا توجد تعديلات'); await publish(); if (!changed.size) { toast('تم. تتحدث الصفحة الآن…', 2500); setTimeout(() => location.reload(), 1500); } };
    drawerRender();
    if (Array.isArray(target) && (action === 'p' || action === 'h')) { target.push({ t: action, x: '' }); dirty(); drawerRender(); setTimeout(() => { const tas = body.querySelectorAll('textarea'); const last = tas[tas.length - 1]; if (last) { last.scrollIntoView({ block: 'center' }); last.focus(); } }, 60); }
    if (Array.isArray(target) && action === 'img') addImages(target, null);
  }
  /* ---------- per-item add / edit / delete in edit mode ---------- */
  const LISTS = new Map();
  function list(el, sel, arr, label, getObj, opts) { if (!el || !Array.isArray(arr)) return; LISTS.set(el, { sel, arr, label: label || 'عنصر', getObj, opts: opts || {} }); if (ss.get('na-edit') === '1') { paintAdds(); repaint(); } }
  const can = op => ME.role !== 'assistant' || !!(ME.perm || {})[op];
  function paintAdds() {
    LISTS.forEach((v, el) => {
      if (!el.isConnected) return; let row = el.nextElementSibling; if (!row || !row.classList.contains('na-addrow')) { row = document.createElement('div'); row.className = 'na-addrow'; el.after(row); }
      row.innerHTML = can('add') && !v.opts.noAdd ? `<button type="button">＋ إضافة ${esc(v.label)}</button>` : '';
      row.onclick = e => { if (!e.target.closest('button')) return; e.preventDefault(); listAct('add', v); };
    });
  }
  function itemPens(box) {
    LISTS.forEach((v, host) => {
      if (!host.isConnected) return;
      host.querySelectorAll(v.sel).forEach(it => {
        if (it.hidden || it.closest('[hidden]')) return; const r = it.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
        const top = document.elementFromPoint(Math.min(innerWidth - 1, r.left + r.width / 2), Math.min(innerHeight - 1, Math.max(0, r.top + 6))); if (top && !it.contains(top) && !top.contains(it) && !top.closest('.na-pens')) return;
        const obj = v.getObj ? v.getObj(it) : null; if (!obj) return;
        const mk = (cls, txt, tip, x, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'na-pen na-sm ' + cls; b.textContent = txt; b.title = tip; b.style.top = Math.max(2, r.top - 15) + 'px'; b.style.left = x + 'px'; b.onclick = e => { e.preventDefault(); e.stopPropagation(); fn(); }; box.appendChild(b); };
        mk('', '✎', 'تعديل', Math.max(2, r.right - 22), () => listAct('edit', v, obj));
        if (can('del') && !v.opts.noDel) mk('na-pdel', '✕', 'حذف', Math.max(2, r.left), () => listAct('del', v, obj));
      });
    });
  }
  async function listAct(kind, v, obj) {
    if (!tok()) return askToken(() => listAct(kind, v, obj));
    try { await whoami(); } catch (_) {}
    const nm = o => (o && (o.name || o.title || o.item || o.x)) || '';
    if (kind === 'edit') return openDrawer({ obj, title: 'تعديل ' + v.label + (nm(obj) ? ': ' + nm(obj) : '') });
    if (kind === 'del') {
      const p = findPath(obj); if (!p) return toast('تعذر تحديد مكان العنصر');
      if (!confirm(`حذف ${v.label} «${nm(obj)}» من الموقع؟\nيمكنك التراجع قبل الضغط على «حفظ ونشر» بإغلاق اللوحة دون حفظ.`)) return;
      const parentPath = p[1].slice(0, -1), idx = +p[1][p[1].length - 1]; const parr = await targetIn(p[0], parentPath);
      parr.splice(idx, 1); curFile = p[0]; dirty();
      return openDrawer({ file: p[0], path: parentPath, title: `حُذف «${nm(obj)}» — اضغط «حفظ ونشر» لتثبيت الحذف` });
    }
    if (kind === 'add') {
      const p = findPath(v.arr); if (!p) return toast('تعذر تحديد مكان القائمة');
      const parr = await targetIn(p[0], p[1]); const n = v.opts.template ? v.opts.template() : blank(parr[0] || { name: '', sub: '', a: [] }); if (!v.opts.template) { if ('region' in n) n.region = ''; if ('a' in n && Array.isArray(n.a)) n.a = []; if ('entries' in n) n.entries = []; }
      parr.push(n); curFile = p[0]; dirty();
      return openDrawer({ file: p[0], path: [...p[1], parr.length - 1], title: 'إضافة ' + v.label });
    }
  }

  /* ---------- text colour & size ---------- */
  const SW = [['', 'الأصلي'], ['#B8862B', 'ذهبي'], ['#1d1d1f', 'أسود'], ['#0E7C86', 'فيروزي'], ['#6D4C9F', 'بنفسجي'], ['#D35400', 'برتقالي'], ['#1F5FAD', 'أزرق'], ['#3F8F3A', 'أخضر'], ['#c0392b', 'أحمر'], ['#8a5a16', 'بني']];
  const SZ = [[0.8, 'أصغر'], [0.9, ''], [1, 'الأصلي'], [1.15, ''], [1.3, 'أكبر'], [1.5, ''], [1.75, 'كبير جداً']];
  function paintStyle(el, st) {
    if (!el) return; el.style.color = (st && st.c) || ''; el.style.fontSize = '';
    if (st && st.s && st.s !== 1) { const base = parseFloat(getComputedStyle(el).fontSize) || 16; el.style.fontSize = (base * st.s).toFixed(1) + 'px'; }
  }
  function styleEd(target, el) {
    const w = document.createElement('div'); w.className = 'na-style';
    const st = () => target.style || (target.style = {});
    const done = () => { const s = target.style || {}; if (!s.c) delete s.c; if (!s.s || s.s === 1) delete s.s; if (!Object.keys(s).length) delete target.style; paintStyle(el, target.style); dirty(); paint(); };
    w.innerHTML = '<div class="na-lg">لون النص</div><div class="na-sw" data-sw></div><div class="na-lg" style="margin-top:12px">حجم الخط</div><div class="na-sz" data-sz></div>';
    const sw = w.querySelector('[data-sw]'), sz = w.querySelector('[data-sz]');
    SW.forEach(([c, l]) => { const b = document.createElement('button'); b.type = 'button'; b.title = l; b.dataset.c = c; b.style.background = c || 'linear-gradient(135deg,#fff 45%,#c0392b 46%,#c0392b 54%,#fff 55%)'; b.onclick = () => { st().c = c; done(); }; sw.appendChild(b); });
    const pick = document.createElement('input'); pick.type = 'color'; pick.title = 'لون آخر'; pick.value = (target.style && target.style.c) || '#B8862B'; pick.oninput = () => { st().c = pick.value; done(); }; sw.appendChild(pick);
    SZ.forEach(([s, l]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.s = s; b.innerHTML = `<span style="font-size:${Math.round(14 * s)}px">أ</span>${l ? `<small>${l}</small>` : ''}`; b.onclick = () => { st().s = s; done(); }; sz.appendChild(b); });
    const paint = () => { const s = target.style || {}; sw.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', (s.c || '') === b.dataset.c)); sz.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.s === (s.s || 1))); };
    paint(); return w;
  }
  function applyStyles() {
    const T = ((pageObjs['content.json'] || {}).texts) || {}, U = ((pageObjs[pageFile] || {}).ui) || {};
    document.querySelectorAll('[data-k]').forEach(el => { const t = T[el.dataset.k]; if (t && t.style) paintStyle(el, t.style); });
    document.querySelectorAll('[data-u]').forEach(el => { const t = U[el.dataset.u]; if (t && t.style) paintStyle(el, t.style); });
  }

  /* ---------- print ---------- */
  function printBtn() {
    if (!ss.get('na-ok')) return;
    const wrap = document.querySelector('nav.top .wrap'); if (!wrap || wrap.querySelector('.na-print')) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'na-theme na-print'; b.title = 'طباعة'; b.setAttribute('aria-label', 'طباعة');
    b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M7 8V3h10v5"/><rect x="3" y="8" width="18" height="9" rx="2"/><path d="M7 14h10v7H7z"/></svg>';
    b.onclick = () => doPrint(); wrap.appendChild(b);
    document.querySelectorAll('#rsX,#shX').forEach(x => { if (x.previousElementSibling && x.previousElementSibling.classList.contains('na-sprint')) return; const p = document.createElement('button'); p.type = 'button'; p.className = 'x na-sprint'; p.title = 'طباعة هذه القراءة'; p.setAttribute('aria-label', 'طباعة هذه القراءة'); p.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 8V3h10v5"/><rect x="3" y="8" width="18" height="9" rx="2"/><path d="M7 14h10v7H7z"/></svg>'; p.style.cssText = 'display:grid;place-items:center;margin-inline-start:auto;margin-inline-end:8px;color:inherit;cursor:pointer'; p.onclick = () => doPrint(); x.before(p); });
  }
  function printInNewTab(sh) {
    const src = sh ? (sh.querySelector('.panel') || sh) : (document.querySelector('main') || document.body);
    const clone = src.cloneNode(true); clone.querySelectorAll('button,.na-ebar,.na-pens,script,nav').forEach(x => x.remove());
    const base = location.href.replace(/[^/]*([?#].*)?$/, '');
    const html = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><base href="${base}"><title>${esc(document.title)}</title><style>@font-face{font-family:Qomra;src:url(fonts/itfQomraArabic-Regular.ttf)}@font-face{font-family:Qomra;src:url(fonts/itfQomraArabic-Bold.ttf);font-weight:700}@font-face{font-family:Qomra;src:url(fonts/itfQomraArabic-Black.ttf);font-weight:900}body{font:16px/1.8 Qomra,Tahoma,sans-serif;color:#111;max-width:780px;margin:30px auto;padding:0 20px}h1,h2{font-weight:900}h3{font-weight:900;margin-top:26px}img{max-width:100%}.b-src,small{color:#666;font-size:13px}*{position:static!important;transform:none!important;opacity:1!important;max-height:none!important;overflow:visible!important;box-shadow:none!important}.pbar{display:flex;gap:10px;align-items:center;justify-content:space-between;background:#fff8e8;border:1px solid #e7cf9c;border-radius:14px;padding:12px 16px;margin-bottom:24px}.pbar button{font:700 17px Qomra,Tahoma,sans-serif;background:#CE9C35;color:#fff;border:0;border-radius:999px;padding:10px 26px;cursor:pointer}.pbar small{color:#6e5a2e}@media print{.pbar{display:none!important}}</style></head><body><div class="pbar"><small>اضغط الزر للطباعة أو الحفظ PDF. إن لم تظهر نافذة الطباعة اضغط Ctrl+P (أو ⌘+P في الماك).</small><button type="button" onclick="window.print()">🖨 اطبع</button></div>${clone.innerHTML}</body></html>`;
    const w = window.open('', '_blank');
    if (!w) return toast('افتح الموقع من رابطه (ammar2525.github.io) لتعمل الطباعة؛ نافذة المعاينة هنا تمنعها.', 8000);
    w.document.open(); w.document.write(html); w.document.close();
    setTimeout(() => { try { w.focus(); w.print(); } catch (_) {} }, 700);
  }
  function doPrint() {
    let framed = false; try { framed = window.top !== window; } catch (_) { framed = true; }
    if (framed) return printInNewTab([...document.querySelectorAll('#rsheet,#sheet')].find(x => x.classList.contains('open')));
    if (typeof window.print !== 'function') return toast('الطباعة غير متاحة في هذا المتصفح. افتح الموقع في Chrome أو Safari.', 7000);
    const sh = [...document.querySelectorAll('#rsheet,#sheet,.lb')].find(x => x.classList.contains('open'));
    document.querySelectorAll('.rv').forEach(x => x.classList.add('in'));
    const hid = [];
    if (sh) { sh.classList.add('na-psheet'); document.body.classList.add('na-ps'); for (let n = sh; n && n !== document.body; n = n.parentElement) [...(n.parentElement ? n.parentElement.children : [])].forEach(s => { if (s !== n && s.style.display !== 'none') { hid.push([s, s.style.display]); s.style.display = 'none'; } }); }
    const done = () => { document.body.classList.remove('na-ps'); sh && sh.classList.remove('na-psheet'); hid.forEach(([s, d]) => s.style.display = d); removeEventListener('afterprint', done); };
    addEventListener('afterprint', done); setTimeout(() => { try { print(); } catch (e) { done(); toast('تعذر فتح نافذة الطباعة في هذا المتصفح. جرّب Chrome أو Safari، أو اضغط Ctrl+P.', 8000); } }, 50);
  }

  window.NA = { load, edit, list, print: doPrint, apply, isAdmin: () => !!ss.get('na-ok'), quickUpload, open: () => (ss.get('na-ok') ? openPanel() : askPass()), init: () => { applyStyles(); setTimeout(applyStyles, 400); bindLogo(); themeBtn(); printBtn(); editToggle(); if (ss.get('na-ok') && FILES.some(([f]) => ss.get('draft:' + f))) { const d = document.createElement('div'); d.className = 'na-msg'; d.style.cssText = 'display:flex;align-items:center;gap:12px'; d.innerHTML = '<span>تعرض الصفحة تعديلاتك غير المنشورة — للمعاينة فقط</span><button type="button" style="border:0;border-radius:999px;padding:6px 14px;background:#CE9C35;color:#fff;font:inherit;font-weight:700;cursor:pointer">اعرض المنشور</button>'; d.querySelector('button').onclick = () => { if (!confirm('سيُلغى عرض التعديلات غير المنشورة في هذا المتصفح وتعود الصفحة للنسخة المنشورة. التعديلات غير المنشورة ستضيع. متابعة؟')) return; FILES.forEach(([f]) => ss.del('draft:' + f)); location.reload(); }; document.body.appendChild(d); setTimeout(() => d.remove(), 12000); } } };
})();
