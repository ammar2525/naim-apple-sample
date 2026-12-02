/* لوحة الأدمن — مركز النعيم الثقافي والتراثي
   الدخول: 5 ضغطات على الشعار خلال 3 ثوانٍ ثم كلمة المرور.
   كلمة المرور تفتح اللوحة فقط؛ الحفظ والنشر يحتاجان مفتاح GitHub الخاص بصاحب الحساب، ويُحفظ في متصفحه وحده. */
(function () {
  const REPO = 'ammar2525/naim-apple-sample', BRANCH = 'main';
  const PASS_HASH = 'd931a74fe3bb28deee7f370e404c97740113e325b75c41335fe7798fbbbb67cc';
  const FILES = [['content.json', 'نصوص الموقع والأقسام'], ['east.json', 'نعيم شرق'], ['center.json', 'نعيم وسط'], ['south.json', 'نعيم جنوب'], ['west.json', 'نعيم غرب'], ['burhama.json', 'البرهامة'], ['ch1.json', 'الباب 1'], ['ch2.json', 'الباب 2'], ['ch3.json', 'الباب 3'], ['ch4.json', 'الباب 4'], ['ch5.json', 'الباب 5'], ['ch6.json', 'الباب 6 · العوائل']];
  const LBL = { texts: 'النصوص الثابتة', chapters: 'الأبواب الخمسة', regions: 'المناطق الخمس', title: 'العنوان', desc: 'الوصف', name: 'الاسم', tag: 'العبارة القصيرة', page: 'رابط الصفحة', id: 'الرمز', label: 'عنوان القسم', value: 'النص',
    hero: 'التعريف في رأس الصفحة', ui: 'نصوص الصفحة', reads: 'قراءات المقدمة والرسالة والرؤية', center: 'المقدمة', mission: 'الرسالة', vision: 'الرؤية', qalafa: 'القلافة', lecture: 'محاضرة حبّات سبحة واحدة', zeraa: 'الزراعة', history: 'تاريخ النعيم', geo: 'جغرافية النعيم', box: 'الصندوق التعريفي', region: 'المنطقة', axes: 'المحاور', entries: 'المداخل', sub: 'النبذة', feature: 'المعلم الأبرز', list: 'النقاط', kick: 'العبارة فوق عنوان القراءة', sheetTitle: 'عنوان القراءة الكاملة', sheet: 'نص القراءة الكاملة', parts: 'الملفات والأقسام', items: 'في أبواب الملف', extras: 'إشارات أخرى', taf: 'وقفة مأتم شهداء الطف', a: 'المحتوى', x: 'النص', t: 'النوع', r: 'صفوف الجدول', path: 'الموضع في الملف', ch: 'الباب', item: 'المحور', ref: 'المرجع' };
  const TYPES = [['p', 'فقرة'], ['h', 'عنوان فرعي'], ['src', 'مصادر'], ['note', 'ملاحظة'], ['conf', 'تعارض بين المصادر'], ['tbl', 'جدول']];
  const ss = { get: k => { try { return sessionStorage.getItem(k) } catch (_) { return null } }, set: (k, v) => { try { sessionStorage.setItem(k, v) } catch (_) {} }, del: k => { try { sessionStorage.removeItem(k) } catch (_) {} } };
  const ls = { get: k => { try { return localStorage.getItem(k) } catch (_) { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch (_) {} }, del: k => { try { localStorage.removeItem(k) } catch (_) {} } };
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const cache = {};

  async function load(file) {
    const draft = ss.get('draft:' + file);
    if (draft) { try { return cache[file] = JSON.parse(draft) } catch (_) {} }
    if (cache[file]) return cache[file];
    const r = await fetch(file + '?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) throw new Error('تعذر تحميل ' + file);
    return cache[file] = await r.json();
  }
  function apply(texts) {
    if (!texts) return;
    document.querySelectorAll('[data-k]').forEach(el => { const t = texts[el.dataset.k]; if (t && typeof t.value === 'string') el.textContent = t.value; });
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
  `;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const toast = (m, ms = 4000) => { const d = document.createElement('div'); d.className = 'na-msg'; d.textContent = m; document.body.appendChild(d); setTimeout(() => d.remove(), ms); };

  async function sha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }

  /* ---------- 5 taps on the logo ---------- */
  function bindLogo() {
    let taps = [], navT;
    document.querySelectorAll('[data-admin-logo]').forEach(el => el.addEventListener('click', e => {
      const now = Date.now(); taps = taps.filter(t => now - t < 3000); taps.push(now);
      const href = el.getAttribute('href') || ''; clearTimeout(navT);
      if (taps.length >= 5) { e.preventDefault(); taps = []; ss.get('na-ok') ? openPanel() : askPass(); return; }
      if (href && !href.startsWith('#')) { e.preventDefault(); navT = setTimeout(() => { location.href = href; }, 700); }
      else if (taps.length > 1) e.preventDefault();
    }));
  }

  function askPass() {
    const ov = document.createElement('div'); ov.className = 'na-ov';
    ov.innerHTML = `<form class="na-box"><h2>دخول الأدمن</h2><p>أدخل كلمة المرور لفتح لوحة التعديل.</p><input class="na-in" type="password" inputmode="numeric" autocomplete="off" aria-label="كلمة المرور"><div class="na-err"></div><div class="na-row"><button class="na-btn" type="submit">دخول</button><button class="na-btn ghost" type="button" data-x>إلغاء</button></div></form>`;
    document.body.appendChild(ov);
    const f = ov.querySelector('form'), inp = ov.querySelector('input'); inp.focus();
    ov.querySelector('[data-x]').onclick = () => ov.remove();
    f.onsubmit = async e => { e.preventDefault(); if (await sha(inp.value.trim()) === PASS_HASH) { ss.set('na-ok', '1'); ov.remove(); openPanel(); } else { ov.querySelector('.na-err').textContent = 'كلمة المرور غير صحيحة'; inp.select(); } };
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
    sel.onchange = () => { b.t = sel.value; if (b.t === 'tbl' && !b.r) { b.r = [['', ''], ['', '']]; delete b.x; } if (b.t !== 'tbl' && !('x' in b)) { b.x = ''; delete b.r; } dirty(); rerender(); };
    w.appendChild(sel);
    if (b.t === 'tbl') w.appendChild(edArray(b.r, 'r')); else w.appendChild(ta(b.x || '', v => b.x = v));
    return w;
  }
  function blank(x) { if (Array.isArray(x)) return x.length ? [blank(x[0])] : []; if (x && typeof x === 'object') { const o = {}; Object.keys(x).forEach(k => o[k] = blank(x[k])); if ('t' in o) o.t = x.t === 'tbl' ? 'p' : x.t; if ('t' in o && !('x' in o)) { o.x = ''; delete o.r; } return o; } return typeof x === 'string' ? '' : x; }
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
  const dirty = () => { changed.add(cur); const s = panel && panel.querySelector('[data-state]'); if (s) s.textContent = 'تعديلات غير منشورة'; };
  const RCOL = { '': '#8E8E93', east: '#0E7C86', center: '#6D4C9F', south: '#D35400', west: '#1F5FAD', burhama: '#3F8F3A' };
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
          r.addEventListener('click', ev => { const b = ev.target.closest('[data-r]'); if (!b) return; e.region = b.dataset.r; paint(); const c = cur; cur = f; dirty(); cur = c; });
          paint(); box.appendChild(r);
        });
        w.appendChild(box);
      });
    });
    return w;
  }
  function rerender() { const ed = panel.querySelector('.na-ed'); const y = panel.querySelector('.na-body').scrollTop; ed.innerHTML = ''; ed.appendChild(cur === '__people' ? peopleView() : edNode(data[cur], FILES.find(f => f[0] === cur)[1], v => data[cur] = v)); panel.querySelector('.na-body').scrollTop = y; }
  async function openPanel() {
    if (panel) return;
    for (const [f] of FILES) { try { data[f] = JSON.parse(JSON.stringify(await load(f))); } catch (e) { data[f] = null; } }
    panel = document.createElement('div'); panel.className = 'na-panel';
    panel.innerHTML = `<div><div class="na-top"><b>لوحة الأدمن</b><small data-state style="color:#6e6e73"></small><button class="na-btn ghost" data-prev>معاينة في الصفحة</button><button class="na-btn" data-pub>حفظ ونشر</button><button class="na-btn ghost" data-key>مفتاح GitHub</button><button class="na-btn dark" data-close>إغلاق</button></div><div class="na-tabs"><button class="na-tab" data-f="__people" aria-pressed="${cur === '__people'}" style="border-color:#CE9C35">توزيع على المناطق</button>${FILES.map(([f, l]) => `<button class="na-tab" data-f="${f}" aria-pressed="${f === cur}">${l}</button>`).join('')}</div></div><div class="na-body"><div class="na-ed"></div></div>`;
    document.body.appendChild(panel); document.body.style.overflow = 'hidden';
    panel.querySelectorAll('.na-tab').forEach(b => b.onclick = () => { cur = b.dataset.f; panel.querySelectorAll('.na-tab').forEach(x => x.setAttribute('aria-pressed', x === b)); rerender(); });
    panel.querySelector('[data-close]').onclick = () => { panel.remove(); panel = null; document.body.style.overflow = ''; };
    panel.querySelector('[data-prev]').onclick = () => { FILES.forEach(([f]) => { if (data[f]) ss.set('draft:' + f, JSON.stringify(data[f])); }); location.reload(); };
    panel.querySelector('[data-key]').onclick = askToken;
    panel.querySelector('[data-pub]').onclick = publish;
    if (FILES.some(([f]) => ss.get('draft:' + f))) { FILES.forEach(([f]) => { if (ss.get('draft:' + f)) changed.add(f); }); dirty(); }
    rerender();
  }

  function askToken(then) {
    const ov = document.createElement('div'); ov.className = 'na-ov';
    ov.innerHTML = `<form class="na-box" style="width:min(520px,100%)"><h2>مفتاح GitHub</h2><div class="na-help">يُحفظ المفتاح في هذا المتصفح فقط، ولا يُرسل إلا إلى GitHub. لإنشائه:<ol><li>GitHub ← Settings ← Developer settings ← Personal access tokens ← Fine-grained tokens ← Generate new token.</li><li>في Repository access اختر Only select repositories ثم <b>naim-apple-sample</b>.</li><li>في Permissions اجعل <b>Contents</b> على Read and write.</li><li>انسخ المفتاح والصقه هنا.</li></ol></div><input class="na-in" style="letter-spacing:0;font-size:15px" type="password" autocomplete="off" placeholder="github_pat_…" aria-label="مفتاح GitHub"><div class="na-err"></div><div class="na-row"><button class="na-btn" type="submit">حفظ المفتاح</button><button class="na-btn ghost" type="button" data-del>حذف المفتاح المحفوظ</button><button class="na-btn ghost" type="button" data-x>إلغاء</button></div></form>`;
    document.body.appendChild(ov);
    const inp = ov.querySelector('input'); inp.focus();
    ov.querySelector('[data-x]').onclick = () => ov.remove();
    ov.querySelector('[data-del]').onclick = () => { ls.del('na-token'); ov.remove(); toast('حُذف المفتاح من هذا المتصفح'); };
    ov.querySelector('form').onsubmit = e => { e.preventDefault(); const v = inp.value.trim(); if (!v) return; ls.set('na-token', v); ov.remove(); toast('حُفظ المفتاح في هذا المتصفح'); if (typeof then === 'function') then(); };
  }

  const b64 = s => { const bytes = new TextEncoder().encode(s); let bin = ''; bytes.forEach(b => bin += String.fromCharCode(b)); return btoa(bin); };
  async function publish() {
    const tok = ls.get('na-token'); if (!tok) return askToken(publish);
    const files = [...changed].filter(f => data[f]); if (!files.length) return toast('لا توجد تعديلات للنشر');
    const st = panel.querySelector('[data-state]'); st.textContent = 'جارٍ النشر…';
    try {
      for (const f of files) {
        const api = `https://api.github.com/repos/${REPO}/contents/${f}`;
        const h = { Authorization: 'Bearer ' + tok, Accept: 'application/vnd.github+json' };
        const g = await fetch(api + '?ref=' + BRANCH, { headers: h });
        if (g.status === 401) throw new Error('المفتاح غير صالح أو انتهت صلاحيته');
        const sha = g.ok ? (await g.json()).sha : undefined;
        const p = await fetch(api, { method: 'PUT', headers: h, body: JSON.stringify({ message: 'تعديل من لوحة الأدمن: ' + f, content: b64(JSON.stringify(data[f], null, 1)), sha, branch: BRANCH }) });
        if (!p.ok) { const j = await p.json().catch(() => ({})); throw new Error((j.message || p.status) + ''); }
        ss.del('draft:' + f); cache[f] = data[f];
      }
      changed.clear(); st.textContent = 'نُشر ✓';
      toast('نُشرت التعديلات. تظهر للزوار خلال دقيقة تقريباً.', 6000);
    } catch (e) { st.textContent = 'لم يُنشر'; toast('تعذر النشر: ' + e.message, 7000); }
  }

  window.NA = { load, apply, init: () => { bindLogo(); if (ss.get('na-ok') && FILES.some(([f]) => ss.get('draft:' + f))) toast('تعرض الصفحة تعديلاتك غير المنشورة — للمعاينة فقط', 5000); } };
})();
