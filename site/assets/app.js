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
  // 图片占位：补接在脚本运行前已完成加载的图片，以及资源篮动态插入的图片
  const initImages = (scope = document) => {
    $$('.fig-frame img', scope).forEach((img) => {
      const box = img.parentElement;
      if (!box) return;
      if (img.complete) box.classList.add(img.naturalWidth > 0 ? 'is-loaded' : 'is-error');
      else {
        img.addEventListener('load', () => box.classList.add('is-loaded'), { once: true });
        img.addEventListener('error', () => box.classList.add('is-error'), { once: true });
      }
    });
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
  // 编号：大块 5 段（册-章-节-栏目-序号），小块 6 段（大块编号-序号）
  const parentOf = (id) => { const p = id.split('-'); return p.length > 5 ? p.slice(0, 5).join('-') : null; };
  // 小块的个数：节页从页面里数，其他页（搜索、资源篮）读 data/kids.json
  let kidsMap = null;
  const kidsLoad = (['[data-search-results]', '[data-basket-list]'].some((s) => $(s))) ? fetchJSON('data/kids.json').then((m) => { kidsMap = m; sync(); }).catch(() => {}) : null;
  const kidsOf = (par) => {
    if ($('.lesson')) return $$(`[data-item][data-parent="${par}"]`).map((el) => el.dataset.item);
    const n = kidsMap?.[par] || 0;
    return Array.from({ length: n }, (_, i) => `${par}-${i + 1}`);
  };
  const isOn = (id) => has(id) || (parentOf(id) && has(parentOf(id)));
  const SELECT_KEY = 'parmanna.select';
  let selecting = false;
  let lastPicked = null;
  function save() { store.set(KEY, basket); sync(); }
  function toggle(id, on) {
    const i = basket.indexOf(id);
    if (on && i < 0) basket.push(id);
    if (!on && i >= 0) basket.splice(i, 1);
  }
  // 勾选大块：它下面的小块并进来，只存大块；勾选小块：大块已选就先拆成各个小块再去掉这一个；小块全选满就并成大块
  function pick(id, on) {
    const par = parentOf(id);
    if (!par) {
      kidsOf(id).forEach((k) => toggle(k, false));
      toggle(id, on);
      return;
    }
    const kids = kidsOf(par);
    if (has(par)) { toggle(par, false); kids.forEach((k) => toggle(k, true)); }
    toggle(id, on);
    if (kids.length > 1 && kids.every((k) => has(k))) { kids.forEach((k) => toggle(k, false)); toggle(par, true); }
  }
  function setSelecting(on, quiet = false) {
    if (!$('.lesson')) return;
    selecting = !!on;
    try { sessionStorage.setItem(SELECT_KEY, selecting ? '1' : '0'); } catch {}
    document.documentElement.classList.toggle('is-selecting', selecting);
    $$('[data-select-mode]').forEach((b) => b.setAttribute('aria-pressed', String(selecting)));
    const tm = $('[data-tray-mode]'), td = $('[data-tray-done]');
    if (tm) tm.hidden = !selecting;
    if (td) td.hidden = !selecting;
    sync();
    if (!quiet) toast(selecting ? '选材模式：点任意块即可选用，Shift 连选（按 S / Esc 退出）' : '已退出选材模式');
  }
  function sync() {
    $$('[data-basket-count]').forEach((el) => { el.textContent = basket.length; el.dataset.n = basket.length; });
    $$('[data-basket-count-plain]').forEach((el) => { el.textContent = basket.length; });
    $$('[data-pick]').forEach((cb) => {
      const id = cb.dataset.pick;
      const kids = cb.dataset.parent ? [] : kidsOf(id);
      const some = kids.some((k) => isOn(k));
      cb.checked = isOn(id) || (kids.length > 0 && kids.every((k) => isOn(k)));
      cb.indeterminate = !cb.checked && some;
      (cb.closest('.blk, .sub, .hit') || cb.closest('tr'))?.classList.toggle('is-picked', cb.checked);
    });
    // 节页：统一同步叶子块与分组全选按钮
    $$('.book [data-item]').forEach((el) => {
      const id = el.dataset.item;
      const on = isOn(id);
      el.classList.toggle('is-picked', on);
      const btn = $(`[data-pick-btn="${id}"]`, el);
      if (btn) {
        btn.setAttribute('aria-pressed', String(on));
        const txt = $('.pick-txt', btn);
        if (txt) txt.textContent = on ? '已选' : '选用';
      }
    });
    $$('.book [data-pick-group]').forEach((btn) => {
      const gid = btn.dataset.pickGroup;
      const kids = kidsOf(gid);
      const n = kids.filter(isOn).length;
      const all = kids.length > 0 && n === kids.length;
      const some = n > 0 && !all;
      btn.classList.toggle('is-all', all);
      btn.classList.toggle('is-some', some);
      btn.setAttribute('aria-pressed', String(all));
      const txt = $('.pick-txt', btn);
      if (txt) txt.textContent = all ? '已全选' : some ? `已选 ${n}/${kids.length}` : '全选';
      const grp = btn.closest('[data-group]');
      if (grp) { grp.classList.toggle('is-picked', all); grp.classList.toggle('has-picked', some); }
    });
    const pickAllBtn = $('[data-pick-all]');
    if (pickAllBtn) {
      const tops = $$('.book [data-item]:not([data-parent]), .book [data-group]');
      const allOn = tops.length > 0 && tops.every((el) => {
        const id = el.dataset.item || el.dataset.group;
        return el.dataset.group ? kidsOf(id).every(isOn) : isOn(id);
      });
      const span = $('span', pickAllBtn);
      if (span) span.textContent = allOn ? '取消本节全部' : '选用本节全部';
    }
    const tray = $('[data-tray]');
    if (tray) tray.classList.toggle('show', (basket.length > 0 || selecting) && !location.pathname.includes('/basket'));
  }
  function toggleItem(id, shift) {
    const targetOn = !isOn(id);
    if (shift && lastPicked) {
      const ids = $$('.book [data-item]').map((el) => el.dataset.item);
      const a = ids.indexOf(lastPicked), b = ids.indexOf(id);
      if (a >= 0 && b >= 0) {
        const [lo, hi] = a < b ? [a, b] : [b, a];
        for (let i = lo; i <= hi; i++) pick(ids[i], targetOn);
        window.getSelection?.()?.removeAllRanges?.();
        lastPicked = id;
        save();
        return;
      }
    }
    pick(id, targetOn);
    lastPicked = id;
    save();
  }
  document.addEventListener('change', (ev) => {
    const cb = ev.target.closest('[data-pick]');
    if (!cb) return;
    pick(cb.dataset.pick, cb.checked);
    save();
  });
  document.addEventListener('click', (ev) => {
    const modeBtn = ev.target.closest('[data-select-mode]');
    if (modeBtn) { setSelecting(!selecting); return; }
    const grpBtn = ev.target.closest('[data-pick-group]');
    if (grpBtn) {
      ev.stopPropagation();
      const gid = grpBtn.dataset.pickGroup;
      const kids = kidsOf(gid);
      const all = kids.length > 0 && kids.every(isOn);
      pick(gid, !all);
      save();
      return;
    }
    const pill = ev.target.closest('[data-pick-btn]');
    if (pill) {
      ev.stopPropagation();
      toggleItem(pill.dataset.pickBtn, ev.shiftKey);
      return;
    }
    if (selecting || ev.altKey) {
      const item = ev.target.closest('.book [data-item]');
      if (!item) return;
      if (ev.target.closest('a, button, input, label, summary, .edit')) return;
      if (!ev.shiftKey && !ev.altKey && window.getSelection?.()?.toString().trim()) return;
      if (ev.shiftKey || ev.altKey) ev.preventDefault();
      toggleItem(item.dataset.item, ev.shiftKey);
    }
  });
  document.addEventListener('keydown', (ev) => {
    if (!$('.lesson')) return;
    if (ev.target.closest('input, textarea, select, [contenteditable]')) return;
    if (!ev.ctrlKey && !ev.metaKey && !ev.altKey && (ev.key === 's' || ev.key === 'S')) {
      ev.preventDefault();
      setSelecting(!selecting);
    } else if (ev.key === 'Escape' && selecting) {
      ev.preventDefault();
      setSelecting(false);
    }
  });
  // 其他标签页改了资源篮，这里跟着变
  window.addEventListener('storage', (ev) => { if (ev.key === KEY) { basket = store.get(KEY, []); sync(); } });

  $('[data-pick-all]')?.addEventListener('click', () => {
    const tops = $$('.book [data-item]:not([data-parent]), .book [data-group]');
    const allOn = tops.length > 0 && tops.every((el) => {
      const id = el.dataset.item || el.dataset.group;
      return el.dataset.group ? kidsOf(id).every(isOn) : isOn(id);
    });
    tops.forEach((el) => pick(el.dataset.item || el.dataset.group, !allOn));
    save();
    toast(allOn ? '已取消本节全部' : `已选用本节 ${tops.length} 块`);
  });

  if ($('.lesson')) { try { if (sessionStorage.getItem(SELECT_KEY) === '1') setSelecting(true, true); } catch {} }

  // ── 桌面端悬浮锁定：鼠标往右斜滑去点“选用”胶囊时，不因轻微下移或穿过间隙而丢焦点 ──
  if ($('.lesson') && matchMedia('(hover: hover)').matches) {
    document.documentElement.classList.add('has-hover-js');
    let hot = null, lastX = 0, lastY = 0, lockUntil = 0, clearT = null;
    const setHot = (el) => {
      if (hot === el) return;
      hot?.classList.remove('is-hot');
      hot = el;
      hot?.classList.add('is-hot');
    };
    const pillOf = (el) => el && $(`[data-pick-btn="${el.dataset.item}"]`, el);
    const distTo = (r, x, y) => {
      const dx = x < r.left ? r.left - x : x > r.right ? x - r.right : 0;
      const dy = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0;
      return Math.hypot(dx, dy);
    };
    document.addEventListener('pointermove', (ev) => {
      if (ev.pointerType && ev.pointerType !== 'mouse' && ev.pointerType !== 'pen') return;
      const x = ev.clientX, y = ev.clientY, now = performance.now();
      const dx = x - lastX, dy = y - lastY;
      const onPill = ev.target.closest?.('.pick-pill');
      const hit = ev.target.closest?.('.book [data-item]') || null;
      if (hot && onPill && onPill.dataset.pickBtn === hot.dataset.item) {
        clearTimeout(clearT); clearT = null;
        lockUntil = now + 450;
        lastX = x; lastY = y;
        return;
      }
      if (hot && hit !== hot) {
        const r = pillOf(hot)?.getBoundingClientRect();
        if (r && r.width) {
          const dPrev = distTo(r, lastX, lastY);
          const dNow = distTo(r, x, y);
          const movingRight = dx > 1 && dx >= Math.abs(dy) * 0.4 && x >= r.left - 280 && x <= r.right + 20;
          const approaching = dNow < dPrev - 0.5 && dNow < 260;
          if (movingRight || approaching) {
            clearTimeout(clearT); clearT = null;
            lockUntil = now + 420;
            lastX = x; lastY = y;
            return;
          }
          if (now < lockUntil && dNow < 150 && dNow <= dPrev + 4) {
            lastX = x; lastY = y;
            return;
          }
        }
      }
      clearTimeout(clearT); clearT = null;
      if (hit) {
        if (hit !== hot) { setHot(hit); lockUntil = 0; }
      } else if (hot) {
        clearT = setTimeout(() => setHot(null), 220);
      }
      lastX = x; lastY = y;
    }, { passive: true });
    document.addEventListener('pointerleave', () => { clearTimeout(clearT); clearT = null; setHot(null); });
  }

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
      vis.forEach((id) => pick(id, true)); save();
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
    // 一节里选中的东西，按大块排：大块整个选了就放大块；只选了其中几个小块就放这几个小块，前面带大块标题
    const itemsOf = (lid, ids) => {
      const blocks = cache[lid]?.blocks || [];
      const order = [], seen = new Set();
      for (const b of blocks) { const k = b.parent || b.id; if (!seen.has(k)) { seen.add(k); order.push(k); } }
      const out = [];
      for (const k of order) {
        const par = blocks.find((b) => b.id === k);
        if (ids.includes(k)) { if (par) out.push({ b: par, kids: null }); continue; }
        const kids = blocks.filter((b) => b.parent === k && ids.includes(b.id));
        if (kids.length) out.push({ b: par, kids });
      }
      return out;
    };
    const countOf = (items) => items.reduce((n, it) => n + (it.kids ? it.kids.length : 1), 0);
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
        const items = itemsOf(lid, ids);
        const v = vols[L.vol];
        const drop = (id) => `<button class="e-btn e-btn--ghost e-btn--sm drop no-print" data-drop="${id}">移出</button>`;
        const html = (b) => b.html.replaceAll('@ROOT@', ROOT);
        const body = items.map((it) => it.kids
          ? `<div class="basket-part"><h3 class="basket-parent">${esc(it.b?.title || '')}<span class="muted">（选了 ${it.kids.length} 小块）</span></h3>${it.kids.map((k) => `<div class="basket-item basket-item--sub">${drop(k.id)}${html(k)}</div>`).join('')}</div>`
          : `<div class="basket-item">${drop(it.b.id)}${html(it.b)}</div>`).join('');
        return `<section class="basket-group" style="--vol:${v.color}"><h2><a href="${ROOT}${L.url}">${L.number} ${esc(L.title)}</a><span class="muted">${esc(v.name)} · ${countOf(items)} 块</span></h2>
          <div class="paper book">${body}</div></section>`;
      }).join('');
      initImages(list);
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
        for (const { b, kids } of itemsOf(lid, ids)) {
          // 块里的标题降一级，放到节标题下面；只选了小块的，先写大块标题，小块的标题再降一级
          if (!kids) {
            const md = b.md.replace(/^(#{1,5}) /gm, '#$1 ');
            parts.push(md.startsWith('#') ? md : `### ${b.title}\n\n${md}`, '');
            continue;
          }
          parts.push(`### ${b.title}`, '');
          for (const k of kids) {
            const md = k.md.replace(/^(#{1,4}) /gm, '##$1 ');
            parts.push(/^#/.test(md) ? md : `#### ${k.title}\n\n${md}`, '');
          }
        }
      }
      download(`资源篮-${stamp()}.md`, new Blob([parts.join('\n')], { type: 'text/markdown;charset=utf-8' }));
    });

    $('[data-export-links]').addEventListener('click', async () => {
      const lines = [];
      for (const [lid, ids] of groupsOf()) for (const { b, kids } of itemsOf(lid, ids)) for (const x of kids || [b]) if (x.link) lines.push(`${x.title}\t${x.link}`);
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

  initImages();
  sync();
})();
