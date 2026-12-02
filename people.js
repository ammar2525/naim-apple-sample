/* رجالات وأعلام المنطقة — يُقرأ من ch1.json حسب حقل region لكل شخصية */
(async () => {
  const rid = document.body.dataset.region; if (!rid || !window.NA) return;
  let D; try { D = await NA.load('ch1.json'); } catch (e) { return; }
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const list = [];
  (D.axes || []).forEach((a, i) => (a.entries || []).forEach((e, j) => { if (e.region === rid) list.push({ a, e, i, j }); }));
  const anchor = document.getElementById('doors'); if (!anchor) return;
  const sec = document.createElement('section'); sec.className = 'sec alt'; sec.id = 'people';
  sec.innerHTML = `<div class="wrap center"><div class="eyebrow">رجالات النعيم وأعلامها</div><h2 class="big">رجالات المنطقة.</h2><p class="sub">${list.length ? 'الشخصيات المرتبطة بهذه المنطقة، كما حُددت في لوحة الأدمن.' : 'لم تُحدَّد شخصيات لهذه المنطقة بعد.'}</p></div><div class="wrap"><div class="d-list">${list.map((p, n) => `<a class="dd" href="ch1.html#ax${p.i + 1}" style="text-decoration:none"><span class="g">${(n + 1).toLocaleString('ar-EG')}</span><span><b>${esc(p.e.name)}</b><small>${esc(p.a.title)}${p.e.sub ? ' · ' + esc(p.e.sub) : ''}</small></span><em>اقرأ ‹</em></a>`).join('')}</div></div>`;
  anchor.parentNode.insertBefore(sec, anchor);
  const ln = document.querySelector('nav.top .ln'); if (ln) { const l = document.createElement('a'); l.href = '#people'; l.textContent = 'الرجالات'; const d = ln.querySelector('a[href="#doors"]'); ln.insertBefore(l, d); }
})();
