// 生成网站（dist/）：首页、六册、111 节、素材库、搜索、资源篮、下载、参与。
// 纯静态 HTML，放到 GitHub Pages 或任何静态托管都能用；链接全是相对路径。
import fs from 'node:fs';
import path from 'node:path';
import { loadBook, allLessons, parseMd, ROOT } from './lib/content.mjs';
import { makeHtmlRenderer, escHtml as e, katexErrors } from './lib/to-html.mjs';
import { renderLessonHtml, cnum as cn } from './lib/lesson-html.mjs';
import { buildWebfonts } from './lib/webfonts.mjs';

const DIST = path.join(ROOT, 'dist');
const book = loadBook();
if (book.problems.length) { console.error(book.problems.join('\n')); process.exit(1); }
const L = allLessons(book);
const site = book.url.replace(/\/?$/, '/');
const repo = book.repo.replace(/\/$/, '');
const today = new Date().toISOString().slice(0, 10);

const colMeta = Object.fromEntries(book.columns.map((c) => [c.编号, c]));
const lessonPath = (l) => `${l.vol}/${l.number.replace(/\./g, '-')}/`;
const volPdf = (v) => `pdf/${encodeURIComponent(`${book.title}·人教版${v.name}·数字版.pdf`)}`;
const lessonPdf = (l) => `pdf/${l.vol}/${l.id}.pdf`;
const editUrl = (file) => `${repo}/edit/main/${encodeURI(file)}`;
const viewUrl = (file) => `${repo}/blob/main/${encodeURI(file)}`;

// ── 清理 dist（保留 Typst 生成的 pdf/）──
fs.mkdirSync(DIST, { recursive: true });
for (const f of fs.readdirSync(DIST)) if (f !== 'pdf') fs.rmSync(path.join(DIST, f), { recursive: true, force: true });
const write = (p, s) => { const f = path.join(DIST, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const copyDir = (from, to) => { if (fs.existsSync(from)) fs.cpSync(from, path.join(DIST, to), { recursive: true }); };

// ── 图标（Lucide，ISC 许可）──
const ICON = {
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
  external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  basket: '<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  pencil: '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  menu: '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  left: '<path d="m15 18-6-6 6-6"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  select: '<rect width="18" height="18" x="3" y="3" rx="3"/><path d="m9 12 2 2 4-4"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
};
const icon = (n, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;

// ── 页面骨架 ──
// 进哪一册，整站（含标识和浏览器图标）就用哪一册的颜色：
// 分册页记下本册；素材库、搜索、资源篮等沿用最近进过的那一册；回首页恢复系列紫。
// 放在 <head> 里先执行，避免打开时颜色闪一下；从后退缓存恢复时重新套一次。
const volColors = Object.fromEntries(book.volumes.map((v) => [v.id, v.color]));
function themeScript(r, vol, isHome) {
  const mode = vol ? JSON.stringify(vol.id) : isHome ? "'home'" : "''";
  return `(function(){var C=${JSON.stringify(volColors)},M=${mode},K='parmanna.vol';
function paint(){var h=document.documentElement,id=C[M]?M:'';
try{if(C[M])sessionStorage.setItem(K,M);else if(M==='home')sessionStorage.removeItem(K);else{var s=sessionStorage.getItem(K);if(C[s])id=s}}catch(e){}
if(C[M])return;
var i=document.querySelector('link[data-icon]'),o=document.querySelector('link[data-ico]');
if(id){h.style.setProperty('--vol',C[id]);if(o)o.remove()}else h.style.removeProperty('--vol');
if(i)i.href='${r}assets/'+(id?'logo-'+id:'logo-icon')+'.svg'}
paint();addEventListener('pageshow',function(e){if(e.persisted)paint()})})()`;
}
function layout({ title, depth, current = null, body, desc = '', vol = null, isLesson = false }) {
  const r = '../'.repeat(depth);
  const nav = [['', '首页'], ['sucai/', '素材库'], ['search/', '搜索'], ['download/', '下载'], ['feedback/', '勘误看板'], ['contribute/', '参与编写']];
  const icpHtml = book.filing?.icp
    ? `\n  <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">${e(book.filing.icp)}</a>`
    : '';
  const mpsCode = book.filing?.mps?.match(/\d+/)?.[0] || '';
  const mpsHtml = book.filing?.mps
    ? `\n  <a class="foot-beian" href="https://beian.mps.gov.cn/#/query/webSearch?code=${encodeURIComponent(mpsCode)}" target="_blank" rel="noopener noreferrer"><img src="${r}assets/beian-mps.png" alt="" width="15" height="15"><span>${e(book.filing.mps)}</span></a>`
    : '';
  return `<!doctype html>
<html lang="zh-CN" data-root="${r}" data-feedback-api="${e(book.feedbackApi)}" data-turnstile-key="${e(book.turnstileSiteKey)}" data-repo="${e(repo)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(title ? `${title} · ${book.title}` : `${book.title} · ${book.subtitle}`)}</title>
<meta name="description" content="${e(desc || `${book.title}：高中物理（人教版）六册 111 节的教学设计与素材，开放编写，可检索、可勾选下载。`)}">
${vol ? '' : `<link rel="icon" href="${r}favicon.ico" sizes="48x48" data-ico>\n`}<link rel="icon" href="${r}assets/${vol ? `logo-${vol.id}` : 'logo-icon'}.svg" type="image/svg+xml" data-icon>
<script>${themeScript(r, vol, current === '')}</script>
<link rel="apple-touch-icon" href="${r}assets/apple-touch-icon.png">
<script>try{var t=localStorage.getItem('parmanna.theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}</script>
<link rel="stylesheet" href="${r}vendor/elwina/tokens.css">
<link rel="stylesheet" href="${r}vendor/elwina/elwina-ui.css">
<link rel="stylesheet" href="${r}vendor/katex/katex.min.css">
<link rel="stylesheet" href="${r}assets/fonts/fonts.css">
<link rel="stylesheet" href="${r}assets/site.css">
</head>
<body class="e-root"${vol ? ` style="--vol:${vol.color}"` : ''}>
<header class="top">
  <div class="top-in">
    <button class="e-btn e-btn--ghost e-btn--icon menu-btn" type="button" aria-label="菜单" data-menu>${icon('menu')}</button>
    <a class="brand" href="${r}"><span class="mark" aria-hidden="true"></span>${e(book.title)}<small>开放资源版</small></a>
    <nav class="nav" aria-label="主导航">${nav.map(([p, t]) => `<a href="${r}${p}"${current === p ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
    <form class="top-search" action="${r}search/" role="search">${icon('search')}<input class="e-input" name="q" type="search" placeholder="搜索素材、情境、例题……" aria-label="搜索"></form>
    ${isLesson ? `<button class="e-btn e-btn--outline e-btn--sm select-btn" type="button" data-select-mode aria-pressed="false" title="进入选材模式：直接点击段落即可选用（快捷键 S）">${icon('select')}<span class="lbl">选材</span><kbd class="kbd">S</kbd></button>` : ''}
    <a class="e-btn e-btn--outline e-btn--sm basket-btn" href="${r}basket/" aria-label="资源篮">${icon('basket')}<span class="lbl">资源篮</span><span class="count" data-basket-count data-n="0">0</span></a>
    <button class="e-btn e-btn--ghost e-btn--icon" type="button" aria-label="切换深色主题" data-theme-toggle>${icon('moon')}</button>
  </div>
</header>
<main>${body}</main>
<div class="tray" data-tray>
  ${isLesson ? '<span class="tray-mode" data-tray-mode hidden><b>选材模式</b><span class="tray-hint">点任意块选用 · Shift 连选</span></span>' : ''}
  <span>已选 <b class="mono" data-basket-count-plain>0</b> 项</span>
  ${isLesson ? '<button class="e-btn e-btn--ghost e-btn--sm tray-done" type="button" data-select-mode data-tray-done hidden>完成</button>' : ''}
  <a class="e-btn e-btn--sm" href="${r}basket/">查看与导出</a>
</div>
<footer class="foot"><div class="foot-in">
  <span>编著 ${e(book.author)} · 页面设计与技术支持 ${e(book.typesetter)}（Elwina）</span>
  <span>依据${e(book.basis.课标)}与${e(book.basis.教材)}</span>
  <span class="grow"></span>
  <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans" target="_blank" rel="license noopener">内容 CC BY-NC-SA 4.0</a>
  <a href="${repo}/blob/main/NOTICE.md" target="_blank" rel="noopener">版权说明</a>
  <a href="${repo}" target="_blank" rel="noopener">GitHub 仓库</a>
  <a href="${r}feedback/">勘误看板</a>
  <a href="${r}contribute/">参与编写</a>
  <span>版本 ${e(book.version)} · ${today}</span>${icpHtml}${mpsHtml}
</div></footer>
<script src="${r}assets/app.js" defer></script>
</body>
</html>
`;
}

const crumbs = (items) => `<nav class="crumbs" aria-label="位置">${items.map(([href, t], i) => (i ? '<span aria-hidden="true">/</span>' : '') + (href ? `<a href="${href}">${e(t)}</a>` : `<span>${e(t)}</span>`)).join('')}</nav>`;

// ── 统计 ──
let nBlocks = 0, nRes = 0, nDirect = 0;
for (const { lesson } of L) for (const c of lesson.columns) for (const b of c.blocks) { nBlocks++; if (c.resource) { nRes++; if (b.meta.链接?.kind === 'direct') nDirect++; } }

// ── 首页 ──
{
  const colCounts = book.columns.map((c) => ({ c, n: L.reduce((a, { lesson }) => a + (lesson.columns.find((x) => x.id === c.编号)?.blocks.length || 0), 0) }));
  const body = `<div class="wrap">
  <section class="hero">
    <span class="mark mark--hero" aria-hidden="true"></span>
    <h1>${e(book.title)}</h1>
    <div class="orn" aria-hidden="true"><i></i><s></s><i></i></div>
    <p class="hero-sub">人教版 · 开放资源版</p>
    <form class="big-search" action="search/" role="search">
      <input class="e-input" name="q" type="search" placeholder="例如：自由落体 视频、超重失重 情境" aria-label="搜索全书">
      <button class="e-btn e-btn--lg" type="submit">${icon('search')}搜索</button>
    </form>
    <p class="stats"><span><b>6</b> 册</span><span><b>${L.length}</b> 节</span><span><b>${nBlocks}</b> 个资源块</span><span><b>${nRes}</b> 条素材（${nDirect} 条直达）</span></p>
  </section>

  <div class="vols">${book.volumes.map((v, i) => {
    const ls = v.chapters.flatMap((c) => c.lessons);
    return `<div class="vol" style="--vol:${v.color}">
      <a class="cover" href="${v.id}/"><span class="cover-no">0${i + 1}</span><span class="cover-name">${e(v.name)}</span><span class="cover-meta">${v.chapters.length} 章 ${ls.length} 节</span></a>
      <ul class="vol-chaps">${v.chapters.map((c) => `<li><a href="${v.id}/#ch${c.digit}"><b>第${cn[+c.digit]}章</b><span>${e(c.title)}</span></a></li>`).join('')}</ul>
      <a class="vol-pdf" href="${volPdf(v)}">${icon('download')}整册 PDF</a>
    </div>`;
  }).join('')}</div>

  <h2 class="sec-title">按栏目找</h2>
  <div class="chips">${colCounts.map(({ c, n }) => `<a class="chip" href="search/?col=${c.编号}">${e(c.名称)}<span class="n">${n}</span></a>`).join('')}</div>

  <h2 class="sec-title">怎么用</h2>
  <div class="steps">
    <div class="step"><b>找</b><p>按册、按节浏览，或者直接搜索。素材库里能按类型、册别筛出视频、实验、仿真。</p></div>
    <div class="step"><b>选</b><p>看到合适的资源块，勾“选用”加入资源篮。资源篮存在你的浏览器里，跨页面保留。</p></div>
    <div class="step"><b>带走</b><p>在资源篮里导出 Markdown、打印成 PDF、复制素材链接，或者打包下载所选各节的 PDF。</p></div>
  </div>
</div>`;
  write('index.html', layout({ title: '', depth: 0, current: '', body }));
}

// ── 册页：章导页色块 + 目录 ──
for (const v of book.volumes) {
  const nLessons = v.chapters.reduce((a, c) => a + c.lessons.length, 0);
  const body = `<div class="wrap narrow">
  ${crumbs([['../', '首页'], [null, `人教版 ${v.name}`]])}
  <header class="vol-head"><div><p>${e(v.module)} · ${v.chapters.length} 章 ${nLessons} 节</p><h1>人教版　${e(v.name)}</h1></div><a class="vol-dl" href="../${volPdf(v)}">${icon('download')}整册 PDF</a></header>
  <div class="paper contents">
  ${v.chapters.map((c) => `<section class="chap" id="ch${c.digit}">
    <h2><span class="k">第${cn[+c.digit]}章</span><span>${e(c.title)}</span></h2>
    <ol>${c.lessons.map((l) => `<li><a class="entry" href="${l.number.replace(/\./g, '-')}/"><b>§${l.number}</b><span>${e(l.title)}</span><i></i></a><a class="pdf" href="../${lessonPdf(l)}" aria-label="下载 ${l.number} PDF">PDF</a></li>`).join('')}</ol>
  </section>`).join('')}
  </div>
  ${v.preface ? `<h2 class="sec-title">前言</h2><div class="paper book prose">${makeHtmlRenderer().blocks(v.preface.children.filter((n) => !(n.type === 'heading' && n.depth === 1)))}<p class="sign">${e(book.author)}</p></div>` : ''}
  ${v.appendix.length ? `<h2 class="sec-title">附录</h2>${v.appendix.map((a) => `<details class="paper"><summary>${e(a.title)}</summary><div class="book">${makeHtmlRenderer().blocks(a.tree.children.filter((n) => !(n.type === 'heading' && n.depth === 1)))}</div></details>`).join('')}` : ''}
</div>`;
  write(`${v.id}/index.html`, layout({ title: `人教版${v.name}`, depth: 1, body, vol: v }));
}

// ── 节页 + 每节数据 ──
const searchRows = [];
const kids = {};   // 大块编号 → 小块个数（资源篮、搜索页里勾选小块时要知道一个大块有几个小块）
const lessonIndex = [];
L.forEach(({ vol, chap, lesson: l }, idx) => {
  const prev = L[idx - 1]?.lesson, next = L[idx + 1]?.lesson;
  const page = renderLessonHtml(l, book.columns, { editUrl, icon, repoUrl: repo });
  const toc = `<aside class="toc" aria-label="本节目录">
    <p class="toc-h">本节目录</p>
    <ol>${page.toc.map((t) => `<li><a href="#${t.id}" data-spy="${t.id}"><b>${t.num}、</b>${e(t.title)}</a></li>`).join('')}</ol>
    <div class="toc-tools">
      <button class="e-btn e-btn--outline e-btn--sm select-btn" type="button" data-select-mode aria-pressed="false">${icon('select')}<span>选材模式</span><kbd class="kbd">S</kbd></button>
      <button class="e-btn e-btn--outline e-btn--sm" type="button" data-pick-all>${icon('check')}<span>选用本节全部</span></button>
      <a class="e-btn e-btn--outline e-btn--sm" href="../../${lessonPdf(l)}">${icon('download')}本节 PDF</a>
      <button class="e-btn e-btn--ghost e-btn--sm" type="button" data-fb-add="">${icon('plus')}<span>向本节提增补建议</span></button>
      <a class="e-btn e-btn--ghost e-btn--sm" href="${viewUrl(l.dir)}" target="_blank" rel="noopener">${icon('file')}在 GitHub 上看源文件</a>
    </div>
  </aside>`;
  const body = `<div class="wrap wrap--lesson">
  <div class="lesson">
    ${toc}
    <div class="lesson-main">
      ${crumbs([['../../', '首页'], ['../', `人教版 ${vol.name}`], [`../#ch${chap.digit}`, `第${cn[+chap.digit]}章 ${chap.title}`]])}
      <article class="paper book" data-lesson="${l.id}" data-vol="${vol.id}" data-vol-name="${e(vol.name)}" data-lesson-num="${l.number}" data-lesson-title="${e(l.title)}" data-lesson-url="${e(lessonPath(l))}">
        <span class="thumb" aria-hidden="true">${chap.digit}</span>
        <div class="running"><span>第${cn[+chap.digit]}章　${e(chap.title)}</span><a href="../../${lessonPdf(l)}">本节 PDF</a></div>
        <header class="sec-head"><h1><span class="sect">§</span> ${l.number}　${e(l.title)}</h1><div class="orn" aria-hidden="true"><i></i><s></s><i></i></div></header>
        ${page.html}
      </article>
      <nav class="pager" aria-label="上一节、下一节">
        ${prev ? `<a href="../../${lessonPath(prev)}"><small>上一节</small>§ ${prev.number} ${e(prev.title)}</a>` : '<span></span>'}
        ${next ? `<a class="next" href="../../${lessonPath(next)}"><small>下一节</small>§ ${next.number} ${e(next.title)}</a>` : ''}
      </nav>
    </div>
  </div>
</div>`;
  write(`${lessonPath(l)}index.html`, layout({ title: `${l.number} ${l.title}（${vol.name}）`, depth: 2, body, vol, isLesson: true, desc: `${book.title} 人教版${vol.name} ${l.number} ${l.title}：${l.columns.map((c) => c.name).join('、')}。` }));
  copyDir(path.join(ROOT, l.dir, 'assets'), `${lessonPath(l)}assets`);

  // 资源篮用的每节数据：HTML 里的图片改成从站点根算起；Markdown 里的图片改成完整网址
  const colName = Object.fromEntries(book.columns.map((c) => [c.编号, c.名称]));
  const blocks = page.singles.map(({ b, col, html, parent }) => ({
    id: b.id, col, parent: parent || undefined, title: b.title || colName[col],
    html: html.replace(/(src=")assets\//g, `$1@ROOT@${lessonPath(l)}assets/`).replace(/href="#/g, `href="@ROOT@${lessonPath(l)}#`),
    md: b.md.replace(/\]\(assets\//g, `](${site}${lessonPath(l)}assets/`),
    link: b.meta?.链接?.url || null,
  }));
  write(`data/lessons/${l.id}.json`, JSON.stringify({ id: l.id, blocks }));
  lessonIndex.push({ id: l.id, vol: vol.id, number: l.number, title: l.title, url: lessonPath(l), pdf: lessonPdf(l) });
  // 有小块的大块，搜索只收小块（命中直接落到小块上）；标题写成“大块 › 小块”
  for (const c of l.columns) for (const b of c.blocks) {
    if (b.subs?.length) for (const u of b.subs) searchRows.push([u.id, idx, c.id, `${b.title ? b.title + ' › ' : ''}${u.title}`, u.text.replace(/\s+/g, ' ')]);
    else searchRows.push([b.id, idx, c.id, b.title || '', b.searchText.replace(/\s+/g, ' ')]);
    if (b.subs?.length) kids[b.id] = b.subs.length;
  }
});

write('data/index.json', JSON.stringify({
  volumes: book.volumes.map((v) => ({ id: v.id, name: v.name, color: v.color })),
  columns: book.columns.map((c) => ({ id: c.编号, name: c.名称 })),
  lessons: lessonIndex, site, version: book.version,
}));
write('data/search.json', JSON.stringify(searchRows));
write('data/kids.json', JSON.stringify(kids));

// ── 素材库 ──
{
  const rows = [];
  const types = new Map();
  for (const { vol, lesson: l } of L) for (const c of l.columns.filter((c) => c.resource)) for (const b of c.blocks) {
    const R = makeHtmlRenderer();
    const type = b.meta.类型?.text || '其他';
    types.set(type, (types.get(type) || 0) + 1);
    const link = b.meta.链接;
    const kind = link?.url ? link.kind : 'none';
    const desc = b.text.slice(0, 80);
    rows.push(`<tr data-vol="${vol.id}" data-vol-name="${e(vol.name)}" data-lesson="${l.id}" data-lesson-num="${l.number}" data-lesson-title="${e(l.title)}" data-lesson-url="${e(lessonPath(l))}" data-col="sucai" data-col-name="实验与科普素材" data-col-file="${e(c.file)}" data-title="${e(b.title)}" data-type="${e(type)}" data-kind="${kind}" data-q="${e((b.title + ' ' + b.text + ' ' + l.title).toLowerCase())}">
      <td><label class="pick"><input type="checkbox" data-pick="${b.id}" aria-label="选用「${e(b.title)}」"></label></td>
      <td><div class="t"><a href="../${lessonPath(l)}#${b.id}">${e(b.title)}</a></div><div class="where">${e(desc)}${b.text.length > 80 ? '…' : ''}</div></td>
      <td><span class="e-badge">${e(type)}</span></td>
      <td><a href="../${lessonPath(l)}">${l.number} ${e(l.title)}</a><div class="where">${e(vol.name)}${b.meta.环节 ? ' · ' + e(b.meta.环节.text) : ''}${b.meta.对标 ? ' · ' + e(b.meta.对标.text) : ''}</div></td>
      <td><div class="res-ops">${link?.url ? `<a class="e-btn e-btn--outline e-btn--sm" href="${e(link.url)}" target="_blank" rel="noopener">${icon('external')}${kind === 'search' ? '检索' : '直达'}</a>` : `<span class="muted">${b.meta.获取 ? e(b.meta.获取.text) : '—'}</span>`}<button class="e-btn e-btn--ghost e-btn--sm res-fb" type="button" data-fb-fix="${b.id}" title="反馈这条素材链接失效或信息有误">改错</button></div></td>
    </tr>`);
  }
  const typeChips = [...types].sort((a, b) => b[1] - a[1]);
  const body = `<div class="wrap">
  <h1 class="page-title">素材库</h1>
  <p class="page-sub">全书各节“实验与科普素材”栏目汇总，共 ${rows.length} 条。直达链接 ${nDirect} 条，其余是检索页链接，<a href="../contribute/">欢迎补直达链接</a>。</p>
  <div class="toolbar">
    <input class="e-input" type="search" placeholder="筛选：名称、内容、节名" data-filter-q aria-label="筛选素材">
    <span class="grow"></span>
    <span class="muted" data-filter-count>${rows.length} 条</span>
    <button class="e-btn e-btn--outline e-btn--sm" type="button" data-fb-add="sucai">${icon('plus')}推荐素材 / 增补</button>
    <button class="e-btn e-btn--outline e-btn--sm" type="button" data-pick-visible>${icon('check')}选用筛出的全部</button>
  </div>
  <div class="toolbar">
    <div class="filter-group" data-filter="vol"><span>册</span><button class="chip" aria-pressed="true" data-v="">全部</button>${book.volumes.map((v) => `<button class="chip" aria-pressed="false" data-v="${v.id}">${e(v.name)}</button>`).join('')}</div>
  </div>
  <div class="toolbar">
    <div class="filter-group" data-filter="type"><span>类型</span><button class="chip" aria-pressed="true" data-v="">全部</button>${typeChips.map(([t, n]) => `<button class="chip" aria-pressed="false" data-v="${e(t)}">${e(t)}<span class="n">${n}</span></button>`).join('')}</div>
  </div>
  <div class="toolbar">
    <div class="filter-group" data-filter="kind"><span>链接</span><button class="chip" aria-pressed="true" data-v="">全部</button><button class="chip" aria-pressed="false" data-v="direct">直达</button><button class="chip" aria-pressed="false" data-v="search">检索页</button><button class="chip" aria-pressed="false" data-v="none">没有链接</button></div>
  </div>
  <div class="e-table-wrap tbl-wrap"><table class="tbl res-table"><thead><tr><th><span class="sr-only">选用</span></th><th>素材</th><th>类型</th><th>所在节</th><th>链接</th></tr></thead><tbody data-res-rows>${rows.join('')}</tbody></table></div>
  <div class="empty" data-filter-empty hidden><b>没有符合条件的素材</b>换个关键词，或者把筛选改回“全部”。</div>
</div>`;
  write('sucai/index.html', layout({ title: '素材库', depth: 1, current: 'sucai/', body }));
}

// ── 搜索 ──
write('search/index.html', layout({ title: '搜索', depth: 1, current: 'search/', body: `<div class="wrap narrow">
  <h1 class="page-title">搜索</h1>
  <p class="page-sub">在全书 ${nBlocks} 个资源块里找。多个词用空格隔开，要求同时出现。</p>
  <form class="big-search" data-search-form><input class="e-input" name="q" type="search" placeholder="例如：自由落体 视频" aria-label="搜索词" autofocus><button class="e-btn e-btn--lg" type="submit">${icon('search')}搜索</button></form>
  <div class="toolbar" style="margin-top:16px"><div class="filter-group" data-sfilter="vol"><span>册</span><button class="chip" aria-pressed="true" data-v="">全部</button>${book.volumes.map((v) => `<button class="chip" aria-pressed="false" data-v="${v.id}">${e(v.name)}</button>`).join('')}</div></div>
  <div class="toolbar"><div class="filter-group" data-sfilter="col"><span>栏目</span><button class="chip" aria-pressed="true" data-v="">全部</button>${book.columns.map((c) => `<button class="chip" aria-pressed="false" data-v="${c.编号}">${e(c.名称)}</button>`).join('')}</div></div>
  <p class="muted" data-search-status></p>
  <div class="results" data-search-results></div>
</div>` }));

// ── 资源篮 ──
write('basket/index.html', layout({ title: '资源篮', depth: 1, body: `<div class="wrap narrow">
  <h1 class="page-title">资源篮</h1>
  <p class="page-sub">在各节勾“选用”的资源块都在这里。资源篮只存在这台设备的浏览器里。</p>
  <div class="export" data-basket-tools hidden>
    <span><b class="mono" data-basket-count-plain>0</b> 项，来自 <b class="mono" data-basket-lessons>0</b> 节</span>
    <span class="grow"></span>
    <button class="e-btn e-btn--sm" type="button" data-export-md>${icon('download')}导出 Markdown</button>
    <button class="e-btn e-btn--outline e-btn--sm" type="button" data-export-print>打印 / 存为 PDF</button>
    <button class="e-btn e-btn--outline e-btn--sm" type="button" data-export-links>复制素材链接</button>
    <button class="e-btn e-btn--outline e-btn--sm" type="button" data-export-zip>${icon('download')}所选各节 PDF（ZIP）</button>
    <button class="e-btn e-btn--ghost e-btn--sm" type="button" data-basket-clear>清空</button>
  </div>
  <div class="basket-list" data-basket-list></div>
  <div class="empty" data-basket-empty hidden><b>资源篮是空的</b>去<a href="../">各册</a>或<a href="../sucai/">素材库</a>勾选“选用”，选中的资源块会出现在这里。</div>
</div>` }));

// ── 下载 ──
{
  const size = (p) => { try { return (fs.statSync(path.join(DIST, decodeURIComponent(p))).size / 1e6).toFixed(1) + ' MB'; } catch { return '构建后生成'; } };
  const body = `<div class="wrap">
  <h1 class="page-title">下载</h1>
  <p class="page-sub">数字版 PDF 由 GitHub Actions 每次更新后自动排版生成，适合屏幕阅读：单面、无出血、目录和链接可点。印刷版另行出版。</p>
  <div class="dl">${book.volumes.map((v) => {
    const ls = v.chapters.flatMap((c) => c.lessons);
    return `<div class="dl-card" style="--vol:${v.color}">
      <h3>人教版 ${e(v.name)}</h3>
      <div class="muted">${ls.length} 节 · 整册 ${size(volPdf(v))}</div>
      <div><a class="e-btn e-btn--outline e-btn--sm" href="../${volPdf(v)}">${icon('download')}整册 PDF</a></div>
      <details class="dl-more"><summary>单节 PDF（${ls.length}）</summary><ul>${ls.map((l) => `<li><a href="../${lessonPdf(l)}">${l.number} ${e(l.title)}</a></li>`).join('')}</ul></details>
    </div>`;
  }).join('')}</div>
  <h2 class="sec-title">只要其中几块？</h2>
  <p>在各节勾选需要的资源块，到<a href="../basket/">资源篮</a>里导出 Markdown 或打印成 PDF。</p>
  <h2 class="sec-title">原始文件</h2>
  <p>全部内容是 Markdown 文本，可以在 <a href="${repo}" target="_blank" rel="noopener">GitHub 仓库</a>直接下载或克隆。</p>
</div>`;
  write('download/index.html', layout({ title: '下载', depth: 1, current: 'download/', body }));
}

// ── 参与编写（渲染仓库里的写法说明）──
{
  const src = fs.readFileSync(path.join(ROOT, 'CONTRIBUTING.md'), 'utf8');
  const tree = parseMd(src);
  const R = makeHtmlRenderer();
  const html = R.blocks(tree.children.filter((n) => !(n.type === 'heading' && n.depth === 1)).map((n) => (n.type === 'heading' ? { ...n, depth: n.depth - 1 } : n)))
    // 文件里写的是 GitHub 上的相对链接，网站上换成完整地址
    .replace(/href="\.\.\/\.\.\/(issues|pulls|blob|tree)\//g, `target="_blank" rel="noopener" href="${repo}/$1/`)
    .replace(/href="(?!https?:|#|\/)([^"]*(?:\.md|LICENSE))"/g, (m, p) => `target="_blank" rel="noopener" href="${repo}/blob/main/${p}"`);
  write('contribute/index.html', layout({ title: '参与编写', depth: 1, current: 'contribute/', body: `<div class="wrap narrow">
    <h1 class="page-title">参与编写</h1>
    <p class="page-sub">内容都在 <a href="${repo}" target="_blank" rel="noopener">GitHub 仓库</a>里，改完合并后网站和 PDF 自动更新。不会用 Git 可以直接在节页内批注，或填表提交<a href="${repo}/issues/new?template=content-fix.yml" target="_blank" rel="noopener">内容纠错</a> / <a href="${repo}/issues/new?template=content-add.yml" target="_blank" rel="noopener">内容增补</a>；待处理列表见<a href="../feedback/">勘误看板</a>。</p>
    <div class="doc prose">${html}</div></div>` }));
}

// ── 勘误与增补看板 ──
write('feedback/index.html', layout({ title: '勘误看板', depth: 1, current: 'feedback/', body: `<div class="wrap narrow">
  <h1 class="page-title">勘误与增补看板</h1>
  <p class="page-sub">汇集来自站内批注与 GitHub 的教材内容纠错和增补建议（与网站/PDF 程序开发 Issue 隔离）。发现问题可直接去对应节页点块旁小旗批注。</p>
  <div class="toolbar">
    <input class="e-input" type="search" placeholder="筛选：节名、关键词、问题描述" data-fb-q aria-label="筛选反馈">
    <span class="grow"></span>
    <span class="muted" data-fb-count></span>
    <button class="e-btn e-btn--outline e-btn--sm" type="button" data-fb-refresh>刷新状态</button>
    <button class="e-btn e-btn--sm" type="button" data-fb-add="">${icon('plus')}提交增补 / 建议</button>
    <a class="e-btn e-btn--outline e-btn--sm" href="${repo}/issues?q=is%3Aissue+label%3A%22%E5%86%85%E5%AE%B9%E5%8F%8D%E9%A6%88%22" target="_blank" rel="noopener">${icon('external')}GitHub 原列表</a>
  </div>
  <div class="toolbar">
    <div class="filter-group" data-fb-filter="state"><span>状态</span><button class="chip" aria-pressed="true" data-v="open">待处理</button><button class="chip" aria-pressed="false" data-v="closed">已修正</button><button class="chip" aria-pressed="false" data-v="all">全部</button></div>
  </div>
  <div class="toolbar">
    <div class="filter-group" data-fb-filter="kind"><span>类型</span><button class="chip" aria-pressed="true" data-v="">全部</button><button class="chip" aria-pressed="false" data-v="fix">纠错</button><button class="chip" aria-pressed="false" data-v="add">增补</button></div>
  </div>
  <div class="toolbar">
    <div class="filter-group" data-fb-filter="vol"><span>册</span><button class="chip" aria-pressed="true" data-v="">全部</button>${book.volumes.map((v) => `<button class="chip" aria-pressed="false" data-v="${v.id}">${e(v.name)}</button>`).join('')}</div>
  </div>
  <div class="fb-board" data-fb-board>
    <div class="empty">正在载入看板数据……</div>
  </div>
</div>` }));

write('404.html', layout({ title: '找不到页面', depth: 0, body: `<div class="wrap narrow"><div class="empty"><b>这个页面不存在</b>可能是节号改了。回<a href="./">首页</a>，或者<a href="search/">搜索</a>。</div></div>` }).replace('data-root=""', `data-root="${new URL(site).pathname}"`).replace('<meta charset="utf-8">', `<meta charset="utf-8">
<base href="${new URL(site).pathname}">`));

// ── 静态文件 ──
copyDir(path.join(ROOT, 'site/assets'), 'assets');
// 标识（源文件在 logo/）
const iconSvg = fs.readFileSync(path.join(ROOT, 'logo/logo-icon.svg'), 'utf8');
for (const v of book.volumes) write(`assets/logo-${v.id}.svg`, iconSvg.replaceAll('#8B0FA3', v.color));
for (const [from, to] of [['logo-icon.svg', 'assets/logo-icon.svg'], ['favicon/favicon.ico', 'favicon.ico'], ['favicon/favicon-180x180.png', 'assets/apple-touch-icon.png']]) fs.copyFileSync(path.join(ROOT, 'logo', from), path.join(DIST, to));
copyDir(path.join(ROOT, 'site/vendor/elwina'), 'vendor/elwina');
fs.mkdirSync(path.join(DIST, 'vendor/katex'), { recursive: true });
fs.copyFileSync(path.join(ROOT, 'node_modules/katex/dist/katex.min.css'), path.join(DIST, 'vendor/katex/katex.min.css'));
copyDir(path.join(ROOT, 'node_modules/katex/dist/fonts'), 'vendor/katex/fonts');
fs.copyFileSync(path.join(ROOT, 'node_modules/jszip/dist/jszip.min.js'), path.join(DIST, 'vendor/jszip.min.js'));
write('.nojekyll', '');

// 网页字体：收集站点里用到的全部文字
const texts = [];
(function walkDir(d) {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name);
    if (f.isDirectory()) { if (f.name !== 'pdf' && f.name !== 'vendor') walkDir(p); } else if (/\.(html|json|js)$/.test(f.name)) texts.push(fs.readFileSync(p, 'utf8'));
  }
})(DIST);
const fontCss = await buildWebfonts(path.join(DIST, 'assets/fonts'), texts);
if (!fontCss) console.warn('提醒：.fonts/ 里字体不全（先运行 npm run fonts），网页将使用系统字体');
write('assets/fonts/fonts.css', fontCss || '/* 未生成网页字体 */\n');

const errs = katexErrors();
if (errs.length) { console.error(`公式渲染失败 ${errs.length} 处：\n` + errs.slice(0, 20).join('\n')); process.exitCode = 1; }
console.log(`网站：${L.length} 节，${nBlocks} 块，素材 ${nRes} 条 → dist/`);
