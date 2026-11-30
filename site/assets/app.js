// 网站交互：主题、资源篮、素材筛选、搜索、导出。不依赖框架。
(() => {
  const ROOT = document.documentElement.dataset.root || './';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 隐私模式等：只在本页有效 */ } },
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fetchJSON = (p) => fetch(ROOT + p).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
  const toast = (msg) => {
    let t = $('.e-toast');
    if (!t) { t = document.createElement('div'); t.className = 'e-toast'; t.setAttribute('role', 'status'); Object.assign(t.style, { position: 'fixed', left: '50%', top: '72px', transform: 'translateX(-50%)', zIndex: 40 }); document.body.append(t); }
    t.textContent = msg; t.hidden = false;
    clearTimeout(t._h); t._h = setTimeout(() => { t.hidden = true; }, 2200);
  };

  // ── 主题 ──
  $('[data-theme-toggle]')?.addEventListener('click', () => {
    const dark = document.documentElement.classList.toggle('dark');
    store.set('parmanna.theme', dark ? 'dark' : 'light');
  });
  $('[data-menu]')?.addEventListener('click', () => $('.nav')?.classList.toggle('open'));

  // ── 资源篮：存块编号的数组 ──
  const KEY = 'parmanna.basket';
  let basket = store.get(KEY, []);
  if (!Array.isArray(basket)) basket = [];
  const has = (id) => basket.includes(id);
  function save() { store.set(KEY, basket); sync(); }
  function toggle(id, on) {
    const i = basket.indexOf(id);
    if (on && i < 0) basket.push(id);
    if (!on && i >= 0) basket.splice(i, 1);
  }
  function sync() {
    $$('[data-basket-count]').forEach((el) => { el.textContent = basket.length; el.dataset.n = basket.length; });
    $$('[data-basket-count-plain]').forEach((el) => { el.textContent = basket.length; });
    $$('[data-pick]').forEach((cb) => {
      cb.checked = has(cb.dataset.pick);
      (cb.closest('.blk, .hit') || cb.closest('tr'))?.classList.toggle('is-picked', cb.checked);
    });
    const tray = $('[data-tray]');
    if (tray) tray.classList.toggle('show', basket.length > 0 && !location.pathname.includes('/basket'));
  }
  document.addEventListener('change', (ev) => {
    const cb = ev.target.closest('[data-pick]');
    if (!cb) return;
    toggle(cb.dataset.pick, cb.checked);
    save();
  });
  // 其他标签页改了资源篮，这里跟着变
  window.addEventListener('storage', (ev) => { if (ev.key === KEY) { basket = store.get(KEY, []); sync(); } });

  $('[data-pick-all]')?.addEventListener('click', () => {
    const all = $$('[data-pick]');
    const allOn = all.every((cb) => has(cb.dataset.pick));
    all.forEach((cb) => toggle(cb.dataset.pick, !allOn));
    save();
    toast(allOn ? '已取消本节全部' : `已选用本节 ${all.length} 块`);
  });

  // ── 节页：栏目目录跟着滚动高亮 ──
  const spies = $$('[data-spy]');
  if (spies.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((ents) => {
      for (const en of ents) if (en.isIntersecting) {
        // 同一个大标题下的几个栏目共用一个目录项
        let hit = null;
        for (const s of $$('.col')) { if (spies.some((a) => a.dataset.spy === s.id)) hit = s.id; if (s === en.target) break; }
        spies.forEach((a) => a.setAttribute('aria-current', String(a.dataset.spy === hit)));
      }
    }, { rootMargin: '-80px 0px -70% 0px' });
    $$('.col').forEach((s) => io.observe(s));
  }

  // ── 素材库筛选 ──
  const resRows = $('[data-res-rows]');
  if (resRows) {
    const rows = $$('tr', resRows);
    const state = { vol: '', type: '', kind: '', q: '' };
    const apply = () => {
      const qs = state.q.toLowerCase().split(/\s+/).filter(Boolean);
      let n = 0;
      for (const r of rows) {
        const ok = (!state.vol || r.dataset.vol === state.vol) && (!state.type || r.dataset.type === state.type)
          && (!state.kind || r.dataset.kind === state.kind) && qs.every((q) => r.dataset.q.includes(q));
        r.hidden = !ok; if (ok) n++;
      }
      $('[data-filter-count]').textContent = `${n} 条`;
      $('[data-filter-empty]').hidden = n > 0;
    };
    $$('[data-filter]').forEach((g) => g.addEventListener('click', (ev) => {
      const b = ev.target.closest('button'); if (!b) return;
      $$('button', g).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      state[g.dataset.filter] = b.dataset.v; apply();
    }));
    $('[data-filter-q]').addEventListener('input', (ev) => { state.q = ev.target.value; apply(); });
    $('[data-pick-visible]').addEventListener('click', () => {
      const vis = rows.filter((r) => !r.hidden).map((r) => $('[data-pick]', r).dataset.pick);
      vis.forEach((id) => toggle(id, true)); save();
      toast(`已选用 ${vis.length} 条素材`);
    });
  }

  // ── 搜索 ──
  const results = $('[data-search-results]');
  if (results) {
    const params = new URLSearchParams(location.search);
    const form = $('[data-search-form]');
    const input = form.q;
    input.value = params.get('q') || '';
    const st = { vol: params.get('vol') || '', col: params.get('col') || '' };
    $$('[data-sfilter]').forEach((g) => {
      const key = g.dataset.sfilter;
      $$('button', g).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === st[key])));
      g.addEventListener('click', (ev) => {
        const b = ev.target.closest('button'); if (!b) return;
        $$('button', g).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        st[key] = b.dataset.v; run();
      });
    });
    const status = $('[data-search-status]');
    status.textContent = '正在载入索引……';
    let data = null, index = null;
    Promise.all([fetchJSON('data/search.json'), fetchJSON('data/index.json')]).then(([d, i]) => { data = d; index = i; run(); })
      .catch(() => { status.textContent = '索引没有载入，请刷新重试。'; });
    form.addEventListener('submit', (ev) => { ev.preventDefault(); run(true); });
    input.addEventListener('input', () => { clearTimeout(input._t); input._t = setTimeout(run, 200); });

    function run(push) {
      if (!data) return;
      const q = input.value.trim();
      const u = new URL(location.href);
      for (const [k, v] of Object.entries({ q, vol: st.vol, col: st.col })) v ? u.searchParams.set(k, v) : u.searchParams.delete(k);
      history[push ? 'pushState' : 'replaceState'](null, '', u);
      const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
      if (!terms.length && !st.col && !st.vol) { status.textContent = '输入关键词开始搜索；也可以只点栏目或册别，看这一类的全部资源块。'; results.innerHTML = ''; return; }
      const cols = Object.fromEntries(index.columns.map((c) => [c.id, c.name]));
      const vols = Object.fromEntries(index.volumes.map((v) => [v.id, v.name]));
      const hits = [];
      for (const [id, li, col, title, text] of data) {
        const L = index.lessons[li];
        if (st.vol && L.vol !== st.vol) continue;
        if (st.col && col !== st.col) continue;
        const T = title.toLowerCase(), X = text.toLowerCase(), N = L.title.toLowerCase();
        let score = 0, ok = true;
        for (const t of terms) {
          const inT = T.includes(t), inX = X.includes(t), inN = N.includes(t) || cols[col].includes(t);
          if (!inT && !inX && !inN) { ok = false; break; }
          score += (inT ? 6 : 0) + (inN ? 3 : 0) + (inX ? 1 + Math.min(4, X.split(t).length - 2) : 0);
        }
        if (ok) hits.push({ id, L, col, title, text, score });
      }
      hits.sort((a, b) => b.score - a.score);
      const max = 200;
      status.textContent = hits.length ? `找到 ${hits.length} 块${hits.length > max ? `，先显示前 ${max} 块` : ''}` : '';
      if (!hits.length) { results.innerHTML = `<div class="empty"><b>没有找到“${esc(q)}”</b>换个说法，或少用几个词；也可以去<a href="${ROOT}sucai/">素材库</a>按类型筛选。</div>`; return; }
      const mark = (s) => { let h = esc(s); for (const t of terms) h = h.split(esc(t)).join(`<mark>${esc(t)}</mark>`); return h; };
      const snippet = (s) => {
        const low = s.toLowerCase();
        const at = Math.max(0, Math.min(...terms.map((t) => { const i = low.indexOf(t); return i < 0 ? Infinity : i; }).concat([0])) - 30);
        const p = s.slice(at, at + 140);
        return (at > 0 ? '…' : '') + p + (s.length > at + 140 ? '…' : '');
      };
      results.innerHTML = hits.slice(0, max).map((h) => `<article class="hit">
        <div><h3><a href="${ROOT}${h.L.url}#${h.id}">${mark(h.title || cols[h.col])}</a></h3>
        <div class="where">${esc(vols[h.L.vol])} · ${h.L.number} ${esc(h.L.title)} · ${esc(cols[h.col])}</div></div>
        <label class="pick" title="加入资源篮"><input type="checkbox" data-pick="${h.id}" aria-label="选用"><span class="lbl">选用</span></label>
        <p>${mark(snippet(h.text))}</p></article>`).join('');
      sync();
    }
  }

  // ── 资源篮页 ──
  const list = $('[data-basket-list]');
  if (list) {
    let index = null;
    const cache = {};
    const groupsOf = () => {
      const by = new Map();
      for (const id of basket) {
        const lid = id.split('-').slice(0, 3).join('-');
        if (!by.has(lid)) by.set(lid, []);
        by.get(lid).push(id);
      }
      return by;
    };
    async function render() {
      $('[data-basket-empty]').hidden = basket.length > 0;
      $('[data-basket-tools]').hidden = basket.length === 0;
      if (!basket.length) { list.innerHTML = ''; return; }
      index = index || await fetchJSON('data/index.json');
      const byId = Object.fromEntries(index.lessons.map((l) => [l.id, l]));
      const vols = Object.fromEntries(index.volumes.map((v) => [v.id, v]));
      const groups = groupsOf();
      $('[data-basket-lessons]').textContent = groups.size;
      await Promise.all([...groups.keys()].map(async (lid) => { if (!cache[lid] && byId[lid]) cache[lid] = await fetchJSON(`data/lessons/${lid}.json`).catch(() => null); }));
      list.innerHTML = [...groups].map(([lid, ids]) => {
        const L = byId[lid];
        if (!L || !cache[lid]) return `<div class="empty">有 ${ids.length} 块找不到了（可能节号改了）。<button class="e-btn e-btn--ghost e-btn--sm" data-drop="${ids.join(',')}">移出</button></div>`;
        const blocks = cache[lid].blocks.filter((b) => ids.includes(b.id));
        const v = vols[L.vol];
        return `<section class="basket-group" style="--vol:${v.color}"><h2><a href="${ROOT}${L.url}">${L.number} ${esc(L.title)}</a><span class="muted">${esc(v.name)} · ${blocks.length} 块</span></h2>
          <div class="paper book">${blocks.map((b) => `<div class="basket-item"><button class="e-btn e-btn--ghost e-btn--sm drop no-print" data-drop="${b.id}">移出</button>${b.html.replaceAll('@ROOT@', ROOT)}</div>`).join('')}</div></section>`;
      }).join('');
    }
    list.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-drop]'); if (!b) return;
      b.dataset.drop.split(',').forEach((id) => toggle(id, false)); save(); render();
    });
    $('[data-basket-clear]').addEventListener('click', () => { if (confirm(`清空资源篮里的 ${basket.length} 项？`)) { basket = []; save(); render(); } });
    $('[data-export-print]').addEventListener('click', () => window.print());

    const download = (name, blob) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
    const stamp = () => new Date().toISOString().slice(0, 10);

    $('[data-export-md]').addEventListener('click', () => {
      const byId = Object.fromEntries(index.lessons.map((l) => [l.id, l]));
      const vols = Object.fromEntries(index.volumes.map((v) => [v.id, v]));
      const parts = [`# 资源篮导出（${stamp()}）`, '', `来自《高中物理教学举要》开放资源版：${index.site}`, ''];
      for (const [lid, ids] of groupsOf()) {
        const L = byId[lid]; if (!L || !cache[lid]) continue;
        parts.push(`## ${L.number} ${L.title}（${vols[L.vol].name}）`, '', `> 原文：${index.site}${L.url}`, '');
        for (const b of cache[lid].blocks.filter((x) => ids.includes(x.id))) {
          // 块里的标题降一级，放到节标题下面
          const md = b.md.replace(/^(#{1,5}) /gm, '#$1 ');
          parts.push(md.startsWith('#') ? md : `### ${b.title}\n\n${md}`, '');
        }
      }
      download(`资源篮-${stamp()}.md`, new Blob([parts.join('\n')], { type: 'text/markdown;charset=utf-8' }));
    });

    $('[data-export-links]').addEventListener('click', async () => {
      const lines = [];
      for (const [lid, ids] of groupsOf()) for (const b of (cache[lid]?.blocks || []).filter((x) => ids.includes(x.id) && x.link)) lines.push(`${b.title}\t${b.link}`);
      if (!lines.length) { toast('所选的块里没有素材链接'); return; }
      try { await navigator.clipboard.writeText(lines.join('\n')); toast(`已复制 ${lines.length} 条链接`); }
      catch { download(`素材链接-${stamp()}.txt`, new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })); }
    });

    $('[data-export-zip]').addEventListener('click', async (ev) => {
      const btn = ev.currentTarget;
      const byId = Object.fromEntries(index.lessons.map((l) => [l.id, l]));
      const ls = [...groupsOf().keys()].map((id) => byId[id]).filter(Boolean);
      btn.setAttribute('aria-disabled', 'true');
      try {
        if (!window.JSZip) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = ROOT + 'vendor/jszip.min.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
        const zip = new window.JSZip();
        let i = 0;
        for (const L of ls) {
          toast(`正在打包 ${++i}/${ls.length}：${L.number} ${L.title}`);
          const r = await fetch(ROOT + L.pdf);
          if (r.ok) zip.file(`${L.number} ${L.title}.pdf`, await r.blob());
        }
        download(`所选各节-${stamp()}.zip`, await zip.generateAsync({ type: 'blob' }));
        toast(`已打包 ${ls.length} 节`);
      } catch { toast('打包失败，可以到“下载”页逐节下载'); }
      btn.removeAttribute('aria-disabled');
    });

    window.addEventListener('storage', (ev) => { if (ev.key === KEY) render(); });
    render().then(sync);
  }

  sync();
})();
