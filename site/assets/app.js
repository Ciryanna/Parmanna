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
    } else if (ev.key === 'Escape' && selecting && !document.documentElement.classList.contains('is-fb-open')) {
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

  // ── 桌面端悬浮锁定：rAF 合并指针事件、缓存几何，并在鼠标移到右侧闲置时自动淡出 ──
  if ($('.lesson') && matchMedia('(hover: hover)').matches) {
    document.documentElement.classList.add('has-hover-js');
    const paperEl = $('.lesson article.paper');
    let hot = null, hotGrp = null, hotCol = null;
    let hotPillEl = null, hotPillRect = null, paperRect = null;
    let lastX = 0, lastY = 0, lockUntil = 0, clearT = null;
    let rafId = 0, pendingEv = null;

    const pillOf = (el) => el && ($(`[data-pick-btn="${el.dataset.item}"]`, el)?.closest('.item-pills') || $(`[data-pick-btn="${el.dataset.item}"]`, el));
    const setFocus = (item, grp, col) => {
      if (hot !== item) {
        hot?.classList.remove('is-hot');
        hot = item || null;
        hot?.classList.add('is-hot');
        hotPillEl = pillOf(hot);
        hotPillRect = null;
      }
      if (hotGrp !== grp) {
        hotGrp?.classList.remove('is-hot');
        hotGrp = grp || null;
        hotGrp?.classList.add('is-hot');
      }
      if (hotCol !== col) {
        hotCol?.classList.remove('is-hot');
        hotCol = col || null;
        hotCol?.classList.add('is-hot');
      }
    };
    const clearAllHot = () => {
      clearTimeout(clearT); clearT = null;
      lockUntil = 0;
      setFocus(null, null, null);
    };
    const scheduleClear = (ms) => {
      clearTimeout(clearT);
      clearT = setTimeout(clearAllHot, ms);
    };
    const getPaperRect = () => {
      if (!paperRect && paperEl) paperRect = paperEl.getBoundingClientRect();
      return paperRect;
    };

    window.addEventListener('scroll', () => {
      if (paperRect && lastX > paperRect.right - 20) clearAllHot();
      hotPillRect = null;
      paperRect = null;
    }, { passive: true });
    window.addEventListener('resize', () => {
      hotPillRect = null;
      paperRect = null;
    }, { passive: true });

    const distTo = (r, x, y) => {
      const dx = x < r.left ? r.left - x : x > r.right ? x - r.right : 0;
      const dy = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0;
      return Math.hypot(dx, dy);
    };

    const processMove = () => {
      rafId = 0;
      const ev = pendingEv;
      if (!ev) return;
      pendingEv = null;
      const { x, y, target } = ev;
      const now = performance.now();
      const dx = x - lastX, dy = y - lastY;

      if (target?.closest?.('.fb-drawer')) {
        scheduleClear(200);
        lastX = x; lastY = y;
        return;
      }

      const pr = getPaperRect();
      const inRightMargin = !!(pr && x > pr.right - 20);
      const farRight = !!(pr && x > pr.right + 140);
      const onRailCtrl = target?.closest?.('.item-pills, .pick-pill, .fb-pill, .fb-add, .pick-group');
      const onPillItem = onRailCtrl?.closest?.('[data-item]');
      const hit = target?.closest?.('.book [data-item]') || null;
      const hitGrp = target?.closest?.('.blk--subs') || null;
      const hitCol = target?.closest?.('.col') || null;

      if (farRight) {
        if (hot || hotGrp || hotCol) scheduleClear(400);
        lastX = x; lastY = y;
        return;
      }

      if (onRailCtrl) {
        if (onPillItem && hot && onPillItem === hot) lockUntil = now + 450;
        else if (!hot && (hit || hitGrp || hitCol)) setFocus(hit, hitGrp, hitCol);
        else if (target?.closest?.('.fb-add, .pick-group')) setFocus(hot, hitGrp || hotGrp, hitCol || hotCol);
        scheduleClear(2200);
        lastX = x; lastY = y;
        return;
      }

      if (hot && hit !== hot) {
        if (!hotPillRect && hotPillEl) hotPillRect = hotPillEl.getBoundingClientRect();
        const r = hotPillRect;
        if (r && r.width) {
          const dPrev = distTo(r, lastX, lastY);
          const dNow = distTo(r, x, y);
          const movingRight = dx > 1 && dx >= Math.abs(dy) * 0.4 && x >= r.left - 320 && x <= r.right + 28;
          const approaching = dNow < dPrev - 0.5 && dNow < 300;
          if (movingRight || approaching) {
            lockUntil = now + 450;
            scheduleClear(1800);
            lastX = x; lastY = y;
            return;
          }
          if (now < lockUntil && dNow < 190 && dNow <= dPrev + 4) {
            scheduleClear(1800);
            lastX = x; lastY = y;
            return;
          }
        }
      }

      if (inRightMargin) {
        if (hit || hitGrp || hitCol) setFocus(hit || hot, hitGrp || hotGrp, hitCol || hotCol);
        if (hot || hotGrp || hotCol) scheduleClear(1800);
        lastX = x; lastY = y;
        return;
      }

      if (hit || hitGrp || hitCol) {
        clearTimeout(clearT); clearT = null;
        const prevHot = hot;
        setFocus(hit, hitGrp, hitCol);
        if (hit !== prevHot) lockUntil = 0;
      } else if (hot || hotGrp || hotCol) {
        scheduleClear(300);
      }
      lastX = x; lastY = y;
    };

    document.addEventListener('pointermove', (ev) => {
      if (ev.pointerType && ev.pointerType !== 'mouse' && ev.pointerType !== 'pen') return;
      pendingEv = { x: ev.clientX, y: ev.clientY, target: ev.target };
      if (!rafId) rafId = requestAnimationFrame(processMove);
    }, { passive: true });
    document.addEventListener('pointerdown', (ev) => {
      if (ev.target.closest?.('.book [data-item], .item-pills, .pick-pill, .fb-pill, .fb-add, .pick-group, .fb-drawer')) return;
      clearAllHot();
    }, { passive: true });
    document.addEventListener('pointerleave', () => {
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      pendingEv = null;
      clearAllHot();
    });
  }

  // ── 节页：栏目目录跟着滚动高亮（预缓存栏目映射，避免滚动回调频繁查 DOM） ──
  const spies = $$('[data-spy]');
  if (spies.length && 'IntersectionObserver' in window) {
    const cols = $$('.col');
    const spyIds = new Set(spies.map((a) => a.dataset.spy));
    const colToSpy = new Map();
    let curSpy = null;
    for (const s of cols) {
      if (spyIds.has(s.id)) curSpy = s.id;
      if (curSpy) colToSpy.set(s, curSpy);
    }
    let activeSpy = null;
    const io = new IntersectionObserver((ents) => {
      for (const en of ents) if (en.isIntersecting) {
        const hit = colToSpy.get(en.target) || null;
        if (hit && hit !== activeSpy) {
          activeSpy = hit;
          spies.forEach((a) => a.setAttribute('aria-current', String(a.dataset.spy === hit)));
        }
      }
    }, { rootMargin: '-80px 0px -70% 0px' });
    cols.forEach((s) => io.observe(s));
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

  // ── 站内批注纠错、增补建议与勘误看板 ──
  const FEEDBACK_API = (document.documentElement.dataset.feedbackApi || '').replace(/\/+$/, '');
  const TURNSTILE_KEY = (document.documentElement.dataset.turnstileKey || '').trim();
  const REPO_URL = (document.documentElement.dataset.repo || 'https://github.com/Ciryanna/Parmanna').replace(/\/+$/, '');
  const FB_COLUMNS = [
    ['kebiao', '课标要求'],
    ['jiaocai', '教材分析'],
    ['xueqing', '学情分析'],
    ['mubiao', '教学目标'],
    ['zhongnan', '重点难点'],
    ['liucheng', '教学流程'],
    ['wentilian', '核心问题链'],
    ['sucai', '实验与科普素材'],
    ['qingjing', '情境素材'],
    ['lianxi', '例题与练习'],
    ['shi', '物理学史与拓展'],
    ['other', '其他 / 不确定归哪栏'],
  ];
  const FB_VOLUMES = [
    ['b1', '必修一'],
    ['b2', '必修二'],
    ['b3', '必修三'],
    ['x1', '选择性必修一'],
    ['x2', '选择性必修二'],
    ['x3', '选择性必修三'],
  ];

  function extractExcerpt(el) {
    if (!el) return '';
    const clone = el.cloneNode(true);
    $$('.item-pills, .pick-pill, .fb-pill, .fb-badge, .group-head, .pick-group', clone).forEach((n) => n.remove());
    return (clone.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 120);
  }

  function contextFromTrigger(btn, kind) {
    const bookEl = $('.paper.book[data-lesson]');
    const colEl = btn?.closest?.('[data-col-id]');
    const rowEl = btn?.closest?.('tr[data-lesson]');
    const itemEl = btn?.closest?.('[data-item]');

    if (rowEl) {
      return {
        kind,
        vol: rowEl.dataset.vol || '',
        volName: rowEl.dataset.volName || '',
        lesson: rowEl.dataset.lesson || '',
        lessonNum: rowEl.dataset.lessonNum || '',
        lessonTitle: rowEl.dataset.lessonTitle || '',
        lessonUrl: rowEl.dataset.lessonUrl || '',
        col: rowEl.dataset.col || 'sucai',
        colName: rowEl.dataset.colName || '实验与科普素材',
        block: btn.dataset.fbFix || '',
        blockTitle: rowEl.dataset.title || '',
        file: rowEl.dataset.colFile || '',
        excerpt: ($('.where', rowEl)?.textContent || '').trim().slice(0, 120),
      };
    }

    const colId = (kind === 'add' && btn?.dataset?.fbAdd) ? btn.dataset.fbAdd : (colEl?.dataset.colId || '');
    const colMeta = FB_COLUMNS.find(([id]) => id === colId);
    return {
      kind,
      vol: bookEl?.dataset.vol || '',
      volName: bookEl?.dataset.volName || '',
      lesson: bookEl?.dataset.lesson || '',
      lessonNum: bookEl?.dataset.lessonNum || '',
      lessonTitle: bookEl?.dataset.lessonTitle || '',
      lessonUrl: bookEl?.dataset.lessonUrl || '',
      col: colId,
      colName: colEl?.dataset.colName || colMeta?.[1] || '',
      block: kind === 'fix' ? (btn?.dataset?.fbFix || itemEl?.dataset.item || '') : '',
      blockTitle: kind === 'fix' ? (itemEl?.dataset.title || '') : (btn?.dataset?.fbRef || ''),
      file: colEl?.dataset.colFile || '',
      excerpt: kind === 'fix' ? extractExcerpt(itemEl) : '',
    };
  }

  function buildGithubTemplateUrl(ctx, formValues) {
    const isFix = ctx.kind === 'fix';
    const u = new URL(`${REPO_URL}/issues/new`);
    u.searchParams.set('template', isFix ? 'content-fix.yml' : 'content-add.yml');
    if (ctx.volName) u.searchParams.set('volume', ctx.volName);
    const lessonText = [ctx.lessonNum, ctx.lessonTitle].filter(Boolean).join(' ') || formValues.lessonInput || '';
    if (lessonText) u.searchParams.set('lesson', lessonText);
    const colName = formValues.colName || ctx.colName;
    if (colName) u.searchParams.set('column', colName);
    if (isFix && ctx.blockTitle) u.searchParams.set('block', ctx.blockTitle);
    if (formValues.content) u.searchParams.set('detail', formValues.content);
    if (!isFix && formValues.link) u.searchParams.set('link', formValues.link);
    if (formValues.author) u.searchParams.set('author', formValues.author);
    return u.toString();
  }

  let turnstilePromise = null;
  function loadTurnstile() {
    if (!TURNSTILE_KEY) return Promise.resolve(null);
    if (window.turnstile) return Promise.resolve(window.turnstile);
    if (!turnstilePromise) {
      turnstilePromise = new Promise((resolve) => {
        const s = document.createElement('script');
        s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        s.async = true;
        s.onload = () => resolve(window.turnstile || null);
        s.onerror = () => resolve(null);
        document.head.append(s);
      });
    }
    return turnstilePromise;
  }

  let fbDrawer = null;
  let fbCtx = null;
  let fbListCtx = null;
  let annotatingEl = null;
  let tsWidgetId = null;
  let tsToken = '';
  let tsListWidgetId = null;
  let tsListToken = '';

  const getSpeechRec = () => (window.isSecureContext ? (window.SpeechRecognition || window.webkitSpeechRecognition || null) : null);
  let voiceUnavailable = !getSpeechRec();
  let speechRec = null;
  let speechActive = false;

  function syncVoiceBtn(d = fbDrawer) {
    if (!d) return;
    const btn = $('[data-fb-mic]', d);
    const txt = $('[data-fb-mic-txt]', d);
    if (!btn) return;
    btn.hidden = voiceUnavailable || !getSpeechRec();
    btn.setAttribute('aria-pressed', String(speechActive));
    btn.title = speechActive ? '点击停止语音输入' : '点击开始语音输入';
    if (txt) txt.textContent = speechActive ? '正在听… 停止' : '语音输入';
  }

  function stopVoice(abort = false) {
    const rec = speechRec;
    speechRec = null;
    speechActive = false;
    if (rec) {
      try { abort ? rec.abort() : rec.stop(); } catch {}
    }
    syncVoiceBtn();
  }

  function setAnnotating(el) {
    if (annotatingEl === el) return;
    annotatingEl?.classList.remove('is-annotating');
    annotatingEl = el || null;
    annotatingEl?.classList.add('is-annotating');
  }

  function closeFeedbackDrawer() {
    if (!fbDrawer || fbDrawer.hidden) return;
    stopVoice(false);
    fbDrawer.hidden = true;
    document.documentElement.classList.remove('is-fb-open');
    setAnnotating(null);
  }

  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && !ev.isComposing && fbDrawer && !fbDrawer.hidden) {
      ev.preventDefault();
      closeFeedbackDrawer();
    }
  });

  function ensureFbDrawer() {
    if (fbDrawer) return fbDrawer;
    const d = document.createElement('aside');
    d.className = 'fb-drawer no-print';
    d.setAttribute('aria-label', '批注反馈');
    d.hidden = true;
    d.innerHTML = `<div data-fb-pane="form">
      <form class="fb-form" novalidate>
        <div class="fb-head">
          <span class="e-badge" data-fb-badge>批注纠错</span>
          <h3 data-fb-heading>批注这一块的错误</h3>
          <button class="e-btn e-btn--ghost e-btn--sm fb-close" type="button" data-fb-close aria-label="关闭">✕</button>
        </div>
        <div class="fb-loc" data-fb-loc></div>
        <blockquote class="fb-excerpt" data-fb-excerpt hidden></blockquote>
        <div class="fb-scope" data-fb-scope hidden>
          <label class="e-field"><span class="e-label">哪一册</span>
            <select class="e-select" name="vol">${['<option value="">全书 / 不确定</option>', ...FB_VOLUMES.map(([id, n]) => `<option value="${id}">${esc(n)}</option>`)].join('')}</select>
          </label>
          <label class="e-field"><span class="e-label">哪一节 <span class="fb-opt">选填</span></span>
            <input class="e-input" name="lessonInput" type="text" maxlength="60" placeholder="例如 2.4 自由落体运动">
          </label>
        </div>
        <label class="e-field" data-fb-col-wrap hidden>
          <span class="e-label">建议归入哪个栏目</span>
          <select class="e-select" name="col">${FB_COLUMNS.map(([id, n]) => `<option value="${id}">${esc(n)}</option>`).join('')}</select>
        </label>
        <div class="e-field">
          <div class="fb-label-row">
            <label class="e-label" for="fb-content" data-fb-prompt>错在哪里</label>
            <button type="button" class="fb-mic" data-fb-mic hidden aria-pressed="false" title="点击开始语音输入">
              <span class="fb-mic-dot" aria-hidden="true"></span>
              <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10v1a7 7 0 0 0 14 0v-1"/><path d="M12 18v4"/><path d="M8 22h8"/></svg>
              <span data-fb-mic-txt>语音输入</span>
            </button>
          </div>
          <textarea id="fb-content" class="e-textarea" name="content" rows="4" maxlength="1500" required placeholder="一两句话说明错在哪里即可，不需要自己改原文。"></textarea>
          <span class="e-hint" data-fb-hint>不用改源码，提交后系统会自动去重并通知维护者。</span>
        </div>
        <label class="e-field" data-fb-link-wrap hidden>
          <span class="e-label">参考链接 <span class="fb-opt">选填</span></span>
          <input class="e-input" name="link" type="url" maxlength="500" placeholder="选填，如 https://www.bilibili.com/video/BV…">
        </label>
        <label class="e-field">
          <span class="e-label">称呼或学校 <span class="fb-opt fb-opt--em">选填</span></span>
          <input class="e-input" name="author" type="text" maxlength="40" placeholder="选填，不填则匿名提交（例如：南京某中学王老师）">
        </label>
        <input type="text" name="website" tabindex="-1" autocomplete="off" class="fb-hp" aria-hidden="true">
        <div class="fb-ts" data-fb-ts hidden></div>
        <div class="e-alert" data-fb-status hidden></div>
        <div class="e-dialog__actions">
          <button class="e-btn e-btn--ghost e-btn--sm" type="button" data-fb-close>取消</button>
          <button class="e-btn e-btn--sm" type="submit" data-fb-submit>提交反馈</button>
        </div>
      </form>
    </div>
    <div data-fb-pane="list" hidden></div>`;
    document.body.append(d);

    const form = $('form', d);
    let voiceCommitted = '';
    let voiceInterim = '';

    form.content.addEventListener('input', () => {
      if (speechActive) {
        voiceCommitted = form.content.value;
        voiceInterim = '';
      }
    });

    $('[data-fb-mic]', d).addEventListener('click', () => {
      if (speechActive) {
        stopVoice(false);
        return;
      }
      const Rec = getSpeechRec();
      if (voiceUnavailable || !Rec) {
        voiceUnavailable = true;
        syncVoiceBtn(d);
        return;
      }
      const rec = new Rec();
      rec.lang = 'zh-CN';
      rec.continuous = true;
      rec.interimResults = true;
      voiceCommitted = form.content.value;
      voiceInterim = '';

      rec.onresult = (ev) => {
        if (speechRec !== rec) return;
        let interim = '';
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const txt = ev.results[i][0]?.transcript || '';
          if (ev.results[i].isFinal) {
            voiceCommitted = (voiceCommitted + txt).slice(0, 1500);
          } else {
            interim += txt;
          }
        }
        voiceInterim = interim;
        form.content.value = (voiceCommitted + voiceInterim).slice(0, 1500);
      };

      rec.onerror = (ev) => {
        if (speechRec !== rec) return;
        const err = ev?.error || '';
        if (err === 'network' || err === 'service-not-allowed') {
          voiceUnavailable = true;
          form.content.value = voiceCommitted.slice(0, 1500);
          stopVoice(true);
        } else if (err === 'not-allowed' || err === 'audio-capture') {
          stopVoice(true);
          toast(err === 'not-allowed' ? '未开启麦克风权限' : '未检测到可用麦克风');
        } else {
          stopVoice(false);
        }
      };

      rec.onend = () => {
        if (speechRec !== rec) return;
        if (voiceInterim) {
          voiceCommitted = (voiceCommitted + voiceInterim).slice(0, 1500);
          form.content.value = voiceCommitted;
          voiceInterim = '';
        }
        speechRec = null;
        speechActive = false;
        syncVoiceBtn(d);
      };

      try {
        speechRec = rec;
        speechActive = true;
        syncVoiceBtn(d);
        rec.start();
      } catch {
        speechRec = null;
        speechActive = false;
        voiceUnavailable = true;
        syncVoiceBtn(d);
      }
    });

    d.addEventListener('click', (ev) => {
      if (ev.target.closest('[data-fb-close]')) {
        closeFeedbackDrawer();
      }
    });

    const listPane = $('[data-fb-pane="list"]', d);
    listPane.addEventListener('click', async (ev) => {
      const meToo = ev.target.closest('[data-me-too]');
      if (meToo && FEEDBACK_API) {
        if (TURNSTILE_KEY && !tsListToken) {
          toast('请先完成下方人机验证后再附议');
          return;
        }
        const num = meToo.dataset.meToo;
        meToo.disabled = true;
        meToo.textContent = '提交中…';
        try {
          const r = await fetch(`${FEEDBACK_API}/api/feedback/${num}/me-too`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ turnstileToken: tsListToken || undefined }),
          });
          const data = await r.json().catch(() => ({}));
          if (r.ok && data.ok) {
            meToo.textContent = '已附议 +1';
            toast(`已为 #${num} 附议 +1`);
          } else {
            meToo.disabled = false;
            meToo.textContent = '+1 我也遇到了';
            toast(data.message || '附议失败');
          }
        } catch {
          meToo.disabled = false;
          meToo.textContent = '+1 我也遇到了';
          toast('网络错误，请稍后重试');
        } finally {
          if (TURNSTILE_KEY && window.turnstile && tsListWidgetId != null) {
            try { window.turnstile.reset(tsListWidgetId); } catch {}
            tsListToken = '';
          }
        }
        return;
      }
      if (ev.target.closest('[data-fb-new-anyway]') && fbListCtx) {
        openFeedbackDrawer(fbListCtx.ctx, fbListCtx.triggerEl);
      }
    });

    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      if (!fbCtx) return;
      stopVoice(false);

      const content = form.content.value.trim();
      const link = form.link.value.trim();
      const author = form.author.value.trim();
      const website = form.website.value;
      const statusEl = $('[data-fb-status]', d);
      const submitBtn = $('[data-fb-submit]', d);
      const showStatus = (type, html) => {
        statusEl.className = `e-alert e-alert--${type}`;
        statusEl.innerHTML = html;
        statusEl.hidden = false;
      };

      const selectedCol = fbCtx.kind === 'add' ? form.col.value : fbCtx.col;
      const selectedColName = FB_COLUMNS.find(([id]) => id === selectedCol)?.[1] || fbCtx.colName;
      const selectedVol = fbCtx.vol || form.vol?.value || '';
      const selectedVolName = fbCtx.volName || FB_VOLUMES.find(([id]) => id === selectedVol)?.[1] || '';

      if (!FEEDBACK_API) {
        const ghUrl = buildGithubTemplateUrl(
          { ...fbCtx, vol: selectedVol, volName: selectedVolName, col: selectedCol, colName: selectedColName },
          { content, link, author, lessonInput: form.lessonInput?.value?.trim(), colName: selectedColName },
        );
        window.open(ghUrl, '_blank', 'noopener');
        closeFeedbackDrawer();
        return;
      }

      if (content.length < 4) {
        showStatus('warning', '<div><strong>请再多写几个字</strong>至少填写 4 个字的说明，方便维护者定位问题。</div>');
        form.content.focus();
        return;
      }
      if (link && !/^https?:\/\/[^\s]+$/i.test(link)) {
        showStatus('warning', '<div><strong>链接格式有误</strong>参考链接需以 http:// 或 https:// 开头。</div>');
        form.link.focus();
        return;
      }

      submitBtn.disabled = true;
      const origLabel = submitBtn.textContent;
      submitBtn.textContent = 'AI 审核与查重中…';
      statusEl.hidden = true;

      const lessonInput = form.lessonInput?.value?.trim() || '';
      const payload = {
        ...fbCtx,
        vol: selectedVol,
        volName: selectedVolName,
        col: selectedCol === 'other' ? '' : selectedCol,
        colName: selectedColName,
        lessonTitle: fbCtx.lessonTitle || lessonInput,
        content,
        link: link || undefined,
        author: author || undefined,
        website,
        turnstileToken: tsToken || undefined,
      };

      try {
        const res = await fetch(`${FEEDBACK_API}/api/feedback`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));

        if (res.ok && data.ok) {
          const linkHtml = data.issue?.htmlUrl
            ? ` <a href="${esc(data.issue.htmlUrl)}" target="_blank" rel="noopener">查看 #${data.issue.number}</a>`
            : '';
          showStatus('success', `<div><strong>提交成功</strong>${esc(data.message || '已记录到勘误看板。')}${linkHtml}</div>`);
          form.content.value = '';
          form.link.value = '';
          if (fbCtx.lesson && $('.lesson')) loadLessonOpenIssues(fbCtx.lesson);
          if ($('[data-fb-board]')) loadFeedbackBoard(true);
        } else if (res.status === 422 || data.status === 'rejected') {
          showStatus('warning', `<div><strong>未通过自动审核</strong>${esc(data.message || '内容似乎与本节无关或信息不足，请补充具体描述。')}</div>`);
        } else {
          const fallbackUrl = buildGithubTemplateUrl(payload, { content, link, author, lessonInput, colName: selectedColName });
          showStatus('danger', `<div><strong>提交失败</strong>${esc(data.message || '服务暂时不可用。')} <a href="${esc(fallbackUrl)}" target="_blank" rel="noopener">改用 GitHub 表单提交</a></div>`);
        }
      } catch {
        const fallbackUrl = buildGithubTemplateUrl(payload, { content, link, author, lessonInput, colName: selectedColName });
        showStatus('danger', `<div><strong>网络连接失败</strong>无法连接反馈接口。<a href="${esc(fallbackUrl)}" target="_blank" rel="noopener">点此转到 GitHub 表单提交</a></div>`);
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = origLabel;
        if (TURNSTILE_KEY && window.turnstile && tsWidgetId != null) {
          try { window.turnstile.reset(tsWidgetId); tsToken = ''; } catch {}
        }
      }
    });

    fbDrawer = d;
    return d;
  }

  function revealTargetInView(targetEl) {
    if (!targetEl) return;
    requestAnimationFrame(() => {
      const r = targetEl.getBoundingClientRect();
      if (r.top < 64 || r.bottom > window.innerHeight - 20) {
        targetEl.scrollIntoView({ block: 'center', behavior: 'auto' });
      }
    });
  }

  async function openFeedbackDrawer(ctx, triggerEl) {
    fbCtx = ctx;
    const d = ensureFbDrawer();
    stopVoice(false);
    syncVoiceBtn(d);
    const formPane = $('[data-fb-pane="form"]', d);
    const listPane = $('[data-fb-pane="list"]', d);
    const form = $('form', d);
    const isFix = ctx.kind === 'fix';
    const targetEl = triggerEl?.closest?.('[data-item]') || triggerEl?.closest?.('[data-col-id]') || null;

    formPane.hidden = false;
    listPane.hidden = true;

    $('[data-fb-badge]', d).textContent = isFix ? '批注纠错' : '内容增补';
    $('[data-fb-badge]', d).className = `e-badge ${isFix ? 'e-badge--warning' : 'e-badge--accent'}`;
    $('[data-fb-heading]', d).textContent = isFix ? '批注这一块的错误' : '提交内容增补建议';

    const locText = [
      ctx.volName,
      [ctx.lessonNum, ctx.lessonTitle].filter(Boolean).join(' '),
      ctx.colName,
      ctx.blockTitle,
    ].filter(Boolean).join(' · ') || '全书范围';
    $('[data-fb-loc]', d).textContent = `位置：${locText}`;

    const exEl = $('[data-fb-excerpt]', d);
    if (ctx.excerpt) { exEl.textContent = `原文摘录：${ctx.excerpt}`; exEl.hidden = false; }
    else { exEl.hidden = true; }

    $('[data-fb-scope]', d).hidden = !!ctx.lesson;
    $('[data-fb-col-wrap]', d).hidden = isFix;
    $('[data-fb-link-wrap]', d).hidden = isFix;

    if (!isFix) {
      form.col.value = ctx.col && FB_COLUMNS.some(([id]) => id === ctx.col) ? ctx.col : 'sucai';
    }
    if (!ctx.lesson) {
      form.vol.value = ctx.vol || '';
      form.lessonInput.value = '';
    }

    $('[data-fb-prompt]', d).textContent = isFix ? '错在哪里' : '想增加什么内容';
    form.content.placeholder = isFix
      ? '一两句话说明哪里写错了、公式或概念哪里不妥、或哪个链接失效了。'
      : '一两句话说清想增加什么素材、探究任务、例题或拓展，以及用在哪里。';

    const statusEl = $('[data-fb-status]', d);
    const submitBtn = $('[data-fb-submit]', d);
    if (!FEEDBACK_API) {
      $('[data-fb-hint]', d).textContent = '站内直连接口尚未启用：点击提交将打开预填好位置的 GitHub 表单页。';
      submitBtn.textContent = '前往 GitHub 提交';
    } else {
      $('[data-fb-hint]', d).textContent = '不用改原文，提交后会自动筛选垃圾信息并与已有待处理反馈合并去重。';
      submitBtn.textContent = '提交反馈';
    }
    statusEl.hidden = true;
    form.content.value = '';
    form.link.value = '';
    form.website.value = '';

    d.hidden = false;
    d.scrollTop = 0;
    document.documentElement.classList.add('is-fb-open');
    setAnnotating(targetEl);
    revealTargetInView(targetEl);
    form.content.focus({ preventScroll: true });

    const tsBox = $('[data-fb-ts]', d);
    if (FEEDBACK_API && TURNSTILE_KEY) {
      tsBox.hidden = false;
      const ts = await loadTurnstile();
      if (ts) {
        tsBox.innerHTML = '';
        tsToken = '';
        tsWidgetId = ts.render(tsBox, {
          sitekey: TURNSTILE_KEY,
          action: 'feedback',
          theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
          callback: (tok) => { tsToken = tok; },
          'expired-callback': () => { tsToken = ''; },
          'error-callback': () => { tsToken = ''; },
        });
      }
    } else {
      tsBox.hidden = true;
      tsBox.innerHTML = '';
    }
  }

  function openBlockIssuesDrawer(blockTitle, items, ctxForNew, triggerEl) {
    const d = ensureFbDrawer();
    stopVoice(false);
    const formPane = $('[data-fb-pane="form"]', d);
    const listPane = $('[data-fb-pane="list"]', d);
    const targetEl = triggerEl?.closest?.('[data-item]') || null;
    fbListCtx = { ctx: ctxForNew, triggerEl };

    formPane.hidden = true;
    listPane.hidden = false;
    if (tsListWidgetId != null && window.turnstile?.remove) {
      try { window.turnstile.remove(tsListWidgetId); } catch {}
    }
    tsListWidgetId = null;
    tsListToken = '';
    listPane.innerHTML = `<div class="fb-head">
      <span class="e-badge e-badge--warning">待处理勘误</span>
      <h3>${esc(blockTitle || '本块已有反馈')}</h3>
      <button class="e-btn e-btn--ghost e-btn--sm fb-close" type="button" data-fb-close aria-label="关闭">✕</button>
    </div>
    <div class="fb-mini-list">${items.map((it) => `<div class="fb-mini-item">
      <div class="fb-mini-top">
        <a href="${esc(it.htmlUrl)}" target="_blank" rel="noopener"><b>#${it.number}</b> ${esc(it.title)}</a>
        <span class="muted">${it.kind === 'fix' ? '纠错' : '增补'}${it.comments > 0 ? ` · ${it.comments + 1} 人关注` : ''}</span>
      </div>
      <p>${esc(it.summary)}</p>
      <button class="e-btn e-btn--outline e-btn--sm" type="button" data-me-too="${it.number}">+1 我也遇到了</button>
    </div>`).join('')}</div>
    <div class="fb-ts" data-fb-list-ts hidden></div>
    <div class="e-dialog__actions" style="margin-top:14px">
      <button class="e-btn e-btn--ghost e-btn--sm" type="button" data-fb-close>关闭</button>
      <button class="e-btn e-btn--sm" type="button" data-fb-new-anyway>反馈其他问题</button>
    </div>`;

    d.hidden = false;
    d.scrollTop = 0;
    document.documentElement.classList.add('is-fb-open');
    setAnnotating(targetEl);
    revealTargetInView(targetEl);

    const listTsBox = $('[data-fb-list-ts]', listPane);
    if (FEEDBACK_API && TURNSTILE_KEY && listTsBox) {
      listTsBox.hidden = false;
      loadTurnstile().then((ts) => {
        if (!ts || !listTsBox.isConnected) return;
        listTsBox.innerHTML = '';
        tsListToken = '';
        tsListWidgetId = ts.render(listTsBox, {
          sitekey: TURNSTILE_KEY,
          action: 'me-too',
          theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
          callback: (tok) => { tsListToken = tok; },
          'expired-callback': () => { tsListToken = ''; },
          'error-callback': () => { tsListToken = ''; },
        });
      });
    }
  }

  let lessonOpenMap = new Map();
  async function loadLessonOpenIssues(lessonId) {
    if (!FEEDBACK_API || !lessonId) return;
    try {
      const res = await fetch(`${FEEDBACK_API}/api/feedback?lesson=${encodeURIComponent(lessonId)}&state=open`);
      if (!res.ok) return;
      const data = await res.json();
      if (!data.ok || !Array.isArray(data.items)) return;

      $$('.fb-badge').forEach((el) => el.remove());
      lessonOpenMap = new Map();
      for (const it of data.items) {
        if (!it.block) continue;
        if (!lessonOpenMap.has(it.block)) lessonOpenMap.set(it.block, []);
        lessonOpenMap.get(it.block).push(it);
      }
      for (const [blockId, items] of lessonOpenMap) {
        const target = $(`#${CSS.escape(blockId)}`);
        if (!target) continue;
        const badge = document.createElement('button');
        badge.type = 'button';
        badge.className = 'fb-badge no-print';
        badge.dataset.fbList = blockId;
        badge.textContent = `已有 ${items.length} 条待处理`;
        if (target.tagName === 'TBODY') {
          const td = $('td:last-child', target);
          if (td) td.append(badge);
        } else {
          target.append(badge);
        }
      }
    } catch {
      // Fail silently on static lesson pages
    }
  }

  // 全局点击代理：纠错、增补、块内待处理勘误徽章
  document.addEventListener('click', (ev) => {
    const fixBtn = ev.target.closest('[data-fb-fix]');
    if (fixBtn) {
      ev.stopPropagation();
      openFeedbackDrawer(contextFromTrigger(fixBtn, 'fix'), fixBtn);
      return;
    }
    const addBtn = ev.target.closest('[data-fb-add]');
    if (addBtn) {
      ev.stopPropagation();
      openFeedbackDrawer(contextFromTrigger(addBtn, 'add'), addBtn);
      return;
    }
    const listBtn = ev.target.closest('[data-fb-list]');
    if (listBtn) {
      ev.stopPropagation();
      const blockId = listBtn.dataset.fbList;
      const items = lessonOpenMap.get(blockId) || [];
      const ctx = contextFromTrigger(listBtn, 'fix');
      openBlockIssuesDrawer(ctx.blockTitle, items, ctx, listBtn);
    }
  });

  const lessonArticle = $('.paper.book[data-lesson]');
  if (lessonArticle && FEEDBACK_API) {
    loadLessonOpenIssues(lessonArticle.dataset.lesson);
  }

  // ── 勘误与增补看板页 ──
  const fbBoard = $('[data-fb-board]');
  let fbAllItems = [];
  const fbState = { state: 'open', kind: '', vol: '', q: '' };

  function renderFeedbackBoard() {
    if (!fbBoard) return;
    const qs = fbState.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const listItems = fbAllItems.filter((it) => {
      if (fbState.state !== 'all' && it.state !== fbState.state) return false;
      if (fbState.kind && it.kind !== fbState.kind) return false;
      if (fbState.vol && it.vol !== fbState.vol) return false;
      if (qs.length) {
        const hay = `${it.title} ${it.summary} ${it.volName} ${it.lessonNum} ${it.lessonTitle} ${it.colName} ${it.blockTitle}`.toLowerCase();
        if (!qs.every((t) => hay.includes(t))) return false;
      }
      return true;
    });

    const countEl = $('[data-fb-count]');
    if (countEl) countEl.textContent = `显示 ${listItems.length} / 共 ${fbAllItems.length} 条`;

    if (!listItems.length) {
      fbBoard.innerHTML = `<div class="empty"><b>当前筛选下没有记录</b>换个筛选条件，或者点右上角提交一条新的建议。</div>`;
      return;
    }

    fbBoard.innerHTML = listItems.map((it) => {
      const isClosed = it.state === 'closed';
      const stateCls = isClosed ? 'e-badge--success' : 'e-badge--warning';
      const stateLabel = isClosed ? '已修正' : '待处理';
      const kindLabel = it.kind === 'fix' ? '纠错' : '增补';
      const kindCls = it.kind === 'fix' ? 'e-badge--danger' : 'e-badge--accent';
      const loc = [it.volName, [it.lessonNum, it.lessonTitle].filter(Boolean).join(' '), it.colName, it.blockTitle].filter(Boolean).join(' · ') || '全书';
      const date = (it.updatedAt || it.createdAt || '').slice(0, 10);
      const pageHref = it.pageUrl && it.pageUrl.startsWith('http') ? it.pageUrl : `${ROOT}${it.pageUrl || ''}`;
      return `<article class="fb-card">
        <div class="fb-card-top">
          <span class="e-badge ${stateCls}">${stateLabel}</span>
          <span class="e-badge ${kindCls}">${kindLabel}</span>
          ${it.isMultiReport || it.comments > 0 ? `<span class="e-badge e-badge--outline">+${it.comments + 1} 关注</span>` : ''}
          <span class="fb-card-loc"><a href="${esc(pageHref)}">${esc(loc)}</a></span>
          <span class="grow"></span>
          <a class="muted mono fb-num" href="${esc(it.htmlUrl)}" target="_blank" rel="noopener">#${it.number}</a>
        </div>
        <h3><a href="${esc(it.htmlUrl)}" target="_blank" rel="noopener">${esc(it.title)}</a></h3>
        ${it.summary ? `<p>${esc(it.summary)}</p>` : ''}
        <div class="fb-card-foot muted">
          <span>${it.source === 'site' ? '站内批注' : 'GitHub 表单'}</span>
          <span>更新于 ${esc(date)}</span>
        </div>
      </article>`;
    }).join('');
  }

  async function loadFeedbackBoard(fresh = false) {
    if (!fbBoard) return;
    if (!FEEDBACK_API) {
      const openGh = `${REPO_URL}/issues?q=is%3Aissue+is%3Aopen+label%3A%22%E5%86%85%E5%AE%B9%E5%8F%8D%E9%A6%88%22`;
      const closedGh = `${REPO_URL}/issues?q=is%3Aissue+is%3Aclosed+label%3A%22%E5%86%85%E5%AE%B9%E5%8F%8D%E9%A6%88%22`;
      fbBoard.innerHTML = `<div class="empty">
        <b>站内实时看板接口正在等待绑定自定义域名</b>
        <p style="margin:8px 0 14px">目前可直接查看 GitHub 上的内容反馈分类列表，或通过预填模板提交纠错与增补。</p>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
          <a class="e-btn e-btn--sm" href="${esc(openGh)}" target="_blank" rel="noopener">查看待处理反馈</a>
          <a class="e-btn e-btn--outline e-btn--sm" href="${esc(closedGh)}" target="_blank" rel="noopener">查看已修正记录</a>
          <a class="e-btn e-btn--outline e-btn--sm" href="${esc(`${REPO_URL}/issues/new?template=content-fix.yml`)}" target="_blank" rel="noopener">提交纠错</a>
        </div>
      </div>`;
      return;
    }

    try {
      const res = await fetch(`${FEEDBACK_API}/api/feedback?state=all${fresh ? '&fresh=1' : ''}`);
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      if (!data.ok || !Array.isArray(data.items)) throw new Error('invalid payload');
      fbAllItems = data.items;
      renderFeedbackBoard();
    } catch {
      fbBoard.innerHTML = `<div class="empty"><b>暂时无法载入看板数据</b>请稍后刷新，或直接前往 <a href="${esc(`${REPO_URL}/issues?q=is%3Aissue+label%3A%22%E5%86%85%E5%AE%B9%E5%8F%8D%E9%A6%88%22`)}" target="_blank" rel="noopener">GitHub 查看反馈列表</a>。</div>`;
    }
  }

  if (fbBoard) {
    $$('[data-fb-filter]').forEach((g) => g.addEventListener('click', (ev) => {
      const b = ev.target.closest('button'); if (!b) return;
      $$('button', g).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      fbState[g.dataset.fbFilter] = b.dataset.v;
      renderFeedbackBoard();
    }));
    $('[data-fb-q]')?.addEventListener('input', (ev) => {
      fbState.q = ev.target.value;
      renderFeedbackBoard();
    });
    loadFeedbackBoard();
  }

  // ── 自绘图 Python 源码旁注（悬停右侧浮出 + 点击完整代码抽屉） ──
  const figCodeCache = new Map();
  function fetchFigureCode(url) {
    if (!figCodeCache.has(url)) {
      figCodeCache.set(
        url,
        fetch(url).then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status))))),
      );
    }
    return figCodeCache.get(url);
  }

  const PY_TOKEN_RE = /(#[^\n]*|r?(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|\b(?:def|class)\s+[A-Za-z_]\w*|\b(?:import|from|as|return|if|elif|else|for|in|while|with|try|except|finally|pass|break|continue|and|or|not|is|True|False|None|lambda|yield|raise|assert)\b|\b\d+(?:\.\d+)?\b)/g;
  function highlightPython(src) {
    let out = '';
    let last = 0;
    PY_TOKEN_RE.lastIndex = 0;
    let m;
    while ((m = PY_TOKEN_RE.exec(src))) {
      if (m.index > last) out += esc(src.slice(last, m.index));
      const tok = m[0];
      if (tok[0] === '#') {
        out += `<span class="py-c">${esc(tok)}</span>`;
      } else if (/^r?['"]/.test(tok)) {
        out += `<span class="py-s">${esc(tok)}</span>`;
      } else if (/^(def|class)\s+/.test(tok)) {
        const sp = /^(\w+)(\s+)(\w+)$/.exec(tok);
        out += `<span class="py-k">${sp[1]}</span>${sp[2]}<span class="py-f">${esc(sp[3])}</span>`;
      } else if (/^\d/.test(tok)) {
        out += `<span class="py-n">${esc(tok)}</span>`;
      } else {
        out += `<span class="py-k">${esc(tok)}</span>`;
      }
      last = m.index + tok.length;
    }
    if (last < src.length) out += esc(src.slice(last));
    return out;
  }

  function renderNumberedPython(src) {
    return src
      .replace(/\n$/, '')
      .split('\n')
      .map((line, i) => `<span class="code-ln"><i>${i + 1}</i><span>${highlightPython(line) || ' '}</span></span>`)
      .join('');
  }

  let codePop = null;
  let codePopFig = null;
  let codePopTimer = null;
  let codeDrawer = null;
  let codeDrawerMeta = null;

  function ensureCodePopover() {
    if (codePop) return codePop;
    const p = document.createElement('aside');
    p.className = 'fig-code-pop no-print';
    p.hidden = true;
    p.setAttribute('aria-label', '绘图代码旁注');
    p.addEventListener('pointerenter', () => clearTimeout(codePopTimer));
    p.addEventListener('pointerleave', (ev) => {
      if (codePopFig && ev.relatedTarget && codePopFig.contains(ev.relatedTarget)) return;
      scheduleHideCodePopover();
    });
    p.addEventListener('click', async (ev) => {
      if (!codePopFig) return;
      if (ev.target.closest('[data-fig-pop-copy]')) {
        try {
          const text = await fetchFigureCode(codePopFig.dataset.figCode);
          await navigator.clipboard.writeText(text);
          toast('已复制 Python 绘图代码');
        } catch {
          toast('复制失败，请点开完整视图');
        }
        return;
      }
      if (ev.target.closest('[data-fig-code-expand]')) {
        const figEl = codePopFig;
        hideCodePopover();
        openCodeDrawer(figEl);
      }
    });
    document.body.append(p);
    codePop = p;
    return p;
  }

  function hideCodePopover() {
    clearTimeout(codePopTimer);
    codePopFig = null;
    if (codePop) codePop.hidden = true;
  }

  function scheduleHideCodePopover() {
    clearTimeout(codePopTimer);
    codePopTimer = setTimeout(hideCodePopover, 220);
  }

  function positionCodePopover(figEl) {
    if (!codePop || codePop.hidden) return;
    const frame = $('.fig-frame', figEl) || figEl;
    const r = frame.getBoundingClientRect();
    const w = codePop.offsetWidth || 320;
    const h = codePop.offsetHeight || 220;
    const left = Math.max(12, Math.min(r.right + 12, window.innerWidth - w - 12));
    const top = Math.max(64, Math.min(r.top, window.innerHeight - h - 16));
    codePop.style.left = `${Math.round(left)}px`;
    codePop.style.top = `${Math.round(top)}px`;
  }

  async function showCodePopover(figEl) {
    if (document.documentElement.classList.contains('is-selecting')) return;
    if (codeDrawer && !codeDrawer.hidden) return;
    clearTimeout(codePopTimer);
    if (codePopFig === figEl && codePop && !codePop.hidden) return;

    const p = ensureCodePopover();
    codePopFig = figEl;
    const codeUrl = figEl.dataset.figCode;
    const fileName = figEl.dataset.figCodeName || 'figure.py';
    p.innerHTML = `<div class="fig-code-pop__hd">
      <span class="e-badge e-badge--accent">Python</span>
      <code class="fig-code-pop__name">${esc(fileName)}</code>
      <span class="grow"></span>
      <button type="button" class="e-btn e-btn--ghost e-btn--sm" data-fig-pop-copy>复制</button>
      <button type="button" class="e-btn e-btn--outline e-btn--sm" data-fig-code-expand>展开</button>
    </div>
    <pre class="fig-code-pop__pre"><code>载入绘图源码中…</code></pre>`;
    p.hidden = false;
    positionCodePopover(figEl);

    try {
      const text = await fetchFigureCode(codeUrl);
      if (codePopFig !== figEl || p.hidden) return;
      const lines = text.replace(/\n$/, '').split('\n');
      const MAX_PREVIEW = 14;
      const truncated = lines.length > MAX_PREVIEW;
      const snippet = lines.slice(0, MAX_PREVIEW).join('\n');
      p.innerHTML = `<div class="fig-code-pop__hd">
        <span class="e-badge e-badge--accent">Python</span>
        <code class="fig-code-pop__name">${esc(fileName)}</code>
        <span class="fig-code-pop__cnt">${lines.length} 行</span>
        <span class="grow"></span>
        <button type="button" class="e-btn e-btn--ghost e-btn--sm" data-fig-pop-copy>复制</button>
        <button type="button" class="e-btn e-btn--outline e-btn--sm" data-fig-code-expand>展开</button>
      </div>
      <div class="fig-code-pop__body${truncated ? ' is-truncated' : ''}">
        <pre class="fig-code-pop__pre"><code>${highlightPython(snippet)}</code></pre>
      </div>
      ${truncated ? `<button type="button" class="fig-code-pop__more" data-fig-code-expand>查看完整 ${lines.length} 行代码 →</button>` : ''}`;
      positionCodePopover(figEl);
    } catch {
      if (codePopFig === figEl && !p.hidden) {
        $('.fig-code-pop__pre code', p).textContent = '暂时无法载入源码文件。';
      }
    }
  }

  function closeCodeDrawer() {
    if (!codeDrawer || codeDrawer.hidden) return;
    codeDrawer.hidden = true;
    codeDrawerMeta = null;
  }

  function ensureCodeDrawer() {
    if (codeDrawer) return codeDrawer;
    const d = document.createElement('aside');
    d.className = 'code-drawer no-print';
    d.hidden = true;
    d.setAttribute('aria-label', 'Python 绘图源码');
    d.innerHTML = `<div class="fb-head">
      <span class="e-badge e-badge--accent">Python 绘图源码</span>
      <h3 data-cd-title></h3>
      <button class="e-btn e-btn--ghost e-btn--sm fb-close" type="button" data-cd-close aria-label="关闭">✕</button>
    </div>
    <div class="cd-meta">
      <code data-cd-name></code>
      <span class="muted" data-cd-lines></span>
    </div>
    <div class="cd-actions">
      <button class="e-btn e-btn--sm" type="button" data-cd-copy>复制全部</button>
      <button class="e-btn e-btn--outline e-btn--sm" type="button" data-cd-download>下载 .py</button>
      <a class="e-btn e-btn--ghost e-btn--sm" target="_blank" rel="noopener" data-cd-gh hidden>GitHub 查看</a>
    </div>
    <p class="cd-note" data-cd-note hidden>依赖项目公共绘图库 <a target="_blank" rel="noopener" data-cd-tools><code>tools/figures/</code></a>（<code>drawing</code> / <code>art_common</code> / <code>math_labels</code>）。</p>
    <pre class="cd-pre"><code data-cd-code></code></pre>`;
    d.addEventListener('click', async (ev) => {
      if (ev.target.closest('[data-cd-close]')) {
        closeCodeDrawer();
        return;
      }
      if (!codeDrawerMeta?.text) return;
      if (ev.target.closest('[data-cd-copy]')) {
        try {
          await navigator.clipboard.writeText(codeDrawerMeta.text);
          toast('已复制完整 Python 代码');
        } catch {
          toast('复制失败，请手动选中代码复制');
        }
        return;
      }
      if (ev.target.closest('[data-cd-download]')) {
        const blob = new Blob([codeDrawerMeta.text], { type: 'text/x-python;charset=utf-8' });
        const u = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = u;
        a.download = codeDrawerMeta.fileName;
        a.click();
        setTimeout(() => URL.revokeObjectURL(u), 500);
      }
    });
    document.body.append(d);
    codeDrawer = d;
    return d;
  }

  async function openCodeDrawer(figEl) {
    closeFeedbackDrawer();
    hideCodePopover();
    const d = ensureCodeDrawer();
    const codeUrl = figEl.dataset.figCode;
    const fileName = figEl.dataset.figCodeName || 'figure.py';
    const figTitle = figEl.dataset.figTitle || fileName;
    const ghUrl = figEl.dataset.figCodeGh || '';

    $('[data-cd-title]', d).textContent = figTitle;
    $('[data-cd-name]', d).textContent = fileName;
    $('[data-cd-lines]', d).textContent = '载入中…';
    $('[data-cd-code]', d).textContent = '正在读取 Python 源码…';
    const ghLink = $('[data-cd-gh]', d);
    ghLink.hidden = !ghUrl;
    if (ghUrl) ghLink.href = ghUrl;
    $('[data-cd-note]', d).hidden = true;
    $('[data-cd-tools]', d).href = `${REPO_URL}/tree/main/tools/figures`;

    codeDrawerMeta = { fileName, text: '' };
    d.hidden = false;
    d.scrollTop = 0;

    try {
      const text = await fetchFigureCode(codeUrl);
      if (d.hidden || codeDrawerMeta?.fileName !== fileName) return;
      codeDrawerMeta.text = text;
      const lineCount = text.replace(/\n$/, '').split('\n').length;
      $('[data-cd-lines]', d).textContent = `${lineCount} 行`;
      $('[data-cd-code]', d).innerHTML = renderNumberedPython(text);
      $('[data-cd-note]', d).hidden = !/\bfrom\s+(?:drawing|art_common|math_labels|labels)\b/.test(text);
    } catch {
      if (!d.hidden) {
        $('[data-cd-lines]', d).textContent = '';
        $('[data-cd-code]', d).textContent = '无法读取该图的 Python 源码文件。';
      }
    }
  }

  if ($$('figure.fig--has-code').length) {
    const canHoverCode = () => window.matchMedia('(hover: hover) and (min-width: 761px)').matches;
    $$('figure.fig--has-code').forEach((figEl) => {
      figEl.addEventListener('pointerenter', () => {
        if (canHoverCode()) showCodePopover(figEl);
      });
      figEl.addEventListener('pointerleave', (ev) => {
        if (codePop && ev.relatedTarget && codePop.contains(ev.relatedTarget)) return;
        if (codePopFig === figEl) scheduleHideCodePopover();
      });
    });

    document.addEventListener('click', (ev) => {
      const openBtn = ev.target.closest('[data-fig-code-open]');
      if (openBtn) {
        const figEl = openBtn.closest('figure.fig--has-code');
        if (figEl) openCodeDrawer(figEl);
        return;
      }
      if (codeDrawer && !codeDrawer.hidden && !ev.target.closest('.code-drawer, .fig-code-pop')) {
        closeCodeDrawer();
      }
    });

    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && !ev.isComposing) {
        if (codeDrawer && !codeDrawer.hidden) {
          ev.preventDefault();
          closeCodeDrawer();
        } else if (codePop && !codePop.hidden) {
          hideCodePopover();
        }
      }
    });

    window.addEventListener(
      'scroll',
      () => {
        if (!codePop || codePop.hidden || !codePopFig) return;
        const r = codePopFig.getBoundingClientRect();
        if (r.bottom < 60 || r.top > window.innerHeight - 40) hideCodePopover();
        else positionCodePopover(codePopFig);
      },
      { passive: true },
    );
  }

  initImages();
  sync();
})();
