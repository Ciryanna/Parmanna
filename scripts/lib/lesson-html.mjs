// 节页正文：按第一版书的结构排（大标题一、二、三……，素材表、问题链表、例题），
// 同时每个资源块可以单独勾选。返回整页 HTML，以及每块单独拿出来时的 HTML（资源篮用）。
import { plain } from './content.mjs';
import { makeHtmlRenderer, stripLead, escHtml as e } from './to-html.mjs';

export const cnum = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三', '十四', '十五', '十六'];
const linkLabel = (url, label) => (!label || /^https?:\/\//.test(label) ? url.replace(/^https?:\/\/(www\.)?/, '').split(/[/?#]/)[0] : label);

// 单独拿出来（资源篮）的 HTML 里不要选用与反馈控件
const noPick = (h) => h
  .replace(/<span[^>]*class="item-pills[^"]*"[^>]*>[\s\S]*?<\/span>/g, '')
  .replace(/<button[^>]*class="(?:pick-(?:pill|group)|fb-(?:pill|add))[^"]*"[^>]*>[\s\S]*?<\/button>/g, '')
  .replace(/<div class="group-head">[\s\S]*?<\/div>/g, '');
const injectPick = (row, pill) => row.replace(/<\/td>\s*$/, `${pill}</td>`);

export function renderLessonHtml(lesson, columns, { editUrl, icon }) {
  const meta = Object.fromEntries(columns.map((c) => [c.编号, c]));
  const R = makeHtmlRenderer({ counters: { fig: 0, tbl: 0 }, baseDir: lesson.dir });
  const singles = [];
  const toc = [];
  const out = [];

  // 叶子选用按钮 + 纠错批注按钮（大块或小块）；有小块的大块用内嵌在标题条里的全选按钮
  const pickPill = (b, name) => `<button type="button" class="pick-pill" data-pick-btn="${b.id}"${b.parent ? ` data-parent="${b.parent}"` : ''} aria-pressed="false" aria-label="选用「${e(name)}」"><span class="pick-ic" aria-hidden="true"></span><span class="pick-txt">选用</span></button>`;
  const fbPill = (b, name) => `<button type="button" class="fb-pill no-print" data-fb-fix="${b.id}" title="批注这一块的错误或问题" aria-label="对「${e(name)}」批注纠错">${icon('flag')}</button>`;
  const itemPills = (b, name) => `<span class="item-pills no-print">${pickPill(b, name)}${fbPill(b, name)}</span>`;
  const pickGroup = (b, labelText = '全选', extraCls = '') => `<button type="button" class="pick-group${extraCls ? ' ' + extraCls : ''}" data-pick-group="${b.id}" aria-pressed="false" title="全选或取消整个「${e(b.title || '')}」"><span class="pick-ic" aria-hidden="true"></span><span class="pick-txt">${labelText}</span></button>`;
  const edit = (col) => `<a class="edit" href="${editUrl(col.file)}" target="_blank" rel="noopener" title="在 GitHub 上改这一栏">${icon('pencil')}<span>改</span></a><button type="button" class="edit fb-add no-print" data-fb-add="${col.id}" title="向「${e(col.name)}」提增补建议">${icon('plus')}<span>增补</span></button>`;

  let major = 0, last = null, sub = 0;
  const titles = [...new Set(columns.map((c) => c.大标题))];
  const present = new Set(lesson.columns.map((c) => meta[c.id].大标题));

  for (const col of lesson.columns) {
    const m = meta[col.id];
    const shared = columns.filter((c) => c.大标题 === m.大标题).length > 1;
    let head = '';
    if (m.大标题 !== last) {
      last = m.大标题; sub = 0;
      major = titles.filter((t) => present.has(t)).indexOf(m.大标题) + 1;
      head = `<h2 class="major"><span class="bar"></span><span><b>${cnum[major]}、</b>${e(m.大标题)}</span><span class="rule"></span>${shared ? '' : edit(col)}</h2>`;
      toc.push({ id: col.id, num: cnum[major], title: m.大标题 });
    }
    const minor = (text, extra = '') => `<h3 class="minor"><b>${major}.${++sub}</b>${text}${extra}</h3>`;
    if (shared) head += minor(e(col.name), edit(col));

    const B = col.blocks;
    const name = (b) => b.title || col.name;
    const title = (b) => R.inline(b.titleNodes);
    const label = (b) => (b.title ? `<h4 class="label">${title(b)}</h4>` : '');
    const subWrap = (sub, inner) => {
      singles.push({ b: sub, col: col.id, parent: sub.parent, html: `<div class="sub">${noPick(inner)}</div>` });
      return `<div class="sub" id="${sub.id}" data-item="${sub.id}" data-parent="${sub.parent}" data-title="${e(sub.title)}">${itemPills(sub, sub.title)}${inner}</div>`;
    };
    const wrap = (b, inner) => {
      singles.push({ b, col: col.id, html: `<div class="blk">${noPick(inner)}</div>` });
      if (b.subs?.length) return `<div class="blk blk--subs" id="${b.id}" data-group="${b.id}" data-title="${e(name(b))}">${inner}</div>`;
      return `<div class="blk" id="${b.id}" data-item="${b.id}" data-title="${e(name(b))}">${itemPills(b, name(b))}${inner}</div>`;
    };
    const generic = (b) => wrap(b, label(b) + R.blocks(b.nodes));
    // 表格类栏目：每块是表里的一组行（不再单独加“选用”空列）
    const tableOf = (cls, heads, rows) => `<div class="tbl-wrap"><table class="tbl ${cls}"><thead><tr>${heads.map((h) => `<th>${h}</th>`).join('')}</tr></thead>${rows.map((r) => {
      const cleanGroup = `<tbody class="blk">${r.rows.map((cells) => `<tr>${cells}</tr>`).join('')}</tbody>`;
      singles.push({ b: r.b, col: col.id, html: `<div class="tbl-wrap"><table class="tbl ${cls}"><thead><tr>${heads.map((h) => `<th>${h}</th>`).join('')}</tr></thead>${cleanGroup}</table></div>` });
      const pill = itemPills(r.b, name(r.b));
      return `<tbody class="blk" id="${r.b.id}" data-item="${r.b.id}" data-title="${e(name(r.b))}">${r.rows.map((cells, i) => `<tr>${i === 0 ? injectPick(cells, pill) : cells}</tr>`).join('')}</tbody>`;
    }).join('')}</table></div>`;

    let body = '';
    switch (col.id) {
      case 'kebiao':
        body = B.map((b) => {
          let inner = b.title ? minor(title(b)) : '';
          for (let i = 0; i < b.nodes.length; i++) {
            const n = b.nodes[i], next = b.nodes[i + 1];
            const mm = n.type === 'paragraph' && n.children.length === 1 && n.children[0].type === 'strong'
              ? /^(.+?)\s*·\s*主题\s*(\S+)\s+(.+)$/.exec(plain(n)) : null;
            if (mm && next?.type === 'list') {
              inner += `<p class="std-h">${e(mm[1])}　主题 ${e(mm[2])}　${e(mm[3])}</p>` + next.children.map((li) => {
                const p = li.children[0];
                const code = p.children[0]?.type === 'strong' ? plain(p.children[0]) : '';
                const rest = code ? stripLead(p.children.slice(1), /^\s+/) : p.children;
                return `<div class="std"><span><span class="chip chip--tint">${e(code)}</span></span><div>${R.inline(rest)}</div></div>`;
              }).join('');
              i++;
            } else inner += R.blocks([n]);
          }
          return wrap(b, inner);
        }).join('');
        break;

      case 'mubiao':
        if (B.every((b) => b.title && b.nodes.length === 1 && b.nodes[0].type === 'paragraph')) {
          body = tableOf('tbl--goal', ['素养要素', '目标'], B.map((b) => ({ b, rows: [`<td class="c">${title(b)}</td><td>${R.inline(b.nodes[0].children)}</td>`] })));
        } else body = B.map(generic).join('');
        break;

      case 'zhongnan': {
        let strategies = 0;
        body = B.map((b) => {
          const kind = b.title === '教学重点' ? '重点' : b.title === '教学难点' ? '难点' : null;
          const list = b.nodes.length === 1 && b.nodes[0].type === 'list' ? b.nodes[0] : null;
          if (kind && list) {
            const head = b.subs.length ? `<div class="group-head"><span>${e(b.title)}</span>${pickGroup(b)}</div>` : '';
            return wrap(b, head + list.children.map((li, i) => {
              const p = li.children[0];
              const code = p.children[0]?.type === 'strong' ? plain(p.children[0]) : '';
              const rest = code ? stripLead(p.children.slice(1), /^\s+/) : p.children;
              const html = `<div class="keypoint"><span><span class="chip ${kind === '重点' ? 'chip--solid' : 'chip--line'}">${kind}</span><b>${e(code)}</b></span><div>${R.inline(rest)}</div></div>`;
              return b.subs[i] ? subWrap(b.subs[i], html) : html;
            }).join(''));
          }
          if (b.title === '突破策略' && list) {
            const head = b.subs.length ? `<div class="group-head"><span>${e(b.title)}</span>${pickGroup(b)}</div>` : '';
            return wrap(b, `<div class="strategies">${head}${list.children.map((li, i) => { const html = `<div class="keypoint"><span><span class="chip chip--tint">策略</span><b>${++strategies}</b></span><div>${R.listItem(li)}</div></div>`; return b.subs[i] ? subWrap(b.subs[i], html) : html; }).join('')}</div>`);
          }
          return generic(b);
        }).join('');
        break;
      }

      case 'liucheng':
        body = B.map((b) => {
          const mm = b.title && /^(环节\S+)\s+/.exec(b.title);
          if (!mm) return generic(b);
          const time = b.meta.时间 ? `<span class="time">${icon('clock')}${R.inline(b.meta.时间.nodes)}</span>` : '';
          const grp = b.subs.length ? pickGroup(b, '全选', 'pick-group--stage') : '';
          const bar = `<h3 class="stage"><span class="stage-k">${e(mm[1])}</span><span class="stage-t">${R.inline(stripLead(b.titleNodes, /^环节\S+\s+/))}</span>${time}${grp}</h3>`;
          return wrap(b, bar + (b.subs.length ? b.subs.map((u) => subWrap(u, R.blocks(u.nodes))).join('') : R.blocks(b.nodes)));
        }).join('');
        break;

      case 'wentilian':
        body = B.map((b) => {
          const list = b.nodes.length === 1 && b.nodes[0].type === 'list' && b.nodes[0].ordered ? b.nodes[0] : null;
          if (!list) return generic(b);
          return tableOf('tbl--q', ['序号', '核心问题'], [{ b, rows: list.children.map((li, i) => `<td class="c">${i + 1}</td><td class="fang">${R.listItem(li)}</td>`) }]);
        }).join('');
        break;

      case 'sucai':
        body = tableOf('tbl--res', ['素材', '内容与看点', '适用环节<br>对标重难点', '获取'], B.map((b, i) => {
          const v = (k) => (b.meta[k] ? R.inline(b.meta[k].nodes) : '');
          const link = b.meta.链接;
          const parts = [];
          if (link?.url) {
            parts.push(`<a href="${e(link.url)}" target="_blank" rel="noopener" data-url="${e(link.url)}">${e(linkLabel(link.url, link.label))}</a>`);
            parts.push(link.kind === 'search' ? `<span class="kind">检索页 · <a href="${editUrl(col.file)}" target="_blank" rel="noopener" class="no-print">补直达链接</a></span>` : '<span class="kind kind--direct">直达</span>');
          }
          if (b.meta.获取 && !(link?.url && b.meta.获取.text.includes(linkLabel(link.url, link.label)))) parts.push(v('获取'));
          for (const k of ['来源', '许可']) if (b.meta[k]) parts.push(`<span class="kind">${k}：${v(k)}</span>`);
          return {
            b,
            rows: [`<td class="r-name"><span class="r-no">${String(i + 1).padStart(2, '0')}</span> <span class="r-type">${v('类型')}</span><a class="r-title" href="#${b.id}">${b.title ? title(b) : ''}</a></td><td class="r-desc">${R.blocks(b.nodes)}</td><td class="r-use">${v('环节')}<span>${v('对标')}</span></td><td class="r-get">${parts.join('<br>')}</td>`],
          };
        }));
        break;

      case 'qingjing':
        body = B.map((b) => wrap(b, (b.title ? minor(title(b)) : '') + R.blocks(b.nodes))).join('');
        break;

      case 'lianxi':
        body = B.map((b) => {
          const mm = b.title && /^例\s*(.+)$/.exec(b.title);
          if (!mm) return generic(b);
          return wrap(b, `<div class="exercise"><span class="ex-no">例 ${e(mm[1])}</span><div>${R.blocks(b.nodes)}</div></div>`);
        }).join('');
        break;

      case 'xueqing':
        body = B.map((b) => {
          const table = b.nodes.find((n) => n.type === 'table');
          if (!b.subs.length || !table) return generic(b);
          // 每一行是一个小块：行末嵌选用按钮，表不再加空列
          const al = table.align || [];
          const cls = (i) => ((al.some(Boolean) ? al[i] : i === 0 ? 'center' : null) === 'center' ? ' class="c"' : '');
          const [head, ...rows] = table.children;
          const th = head.children.map((c) => `<th>${R.inline(c.children)}</th>`).join('');
          const cells = (r) => r.children.map((c, i) => `<td${cls(i)}>${R.inline(c.children)}</td>`).join('');
          const bodies = rows.map((r, i) => {
            const u = b.subs[i];
            const rowHtml = cells(r);
            singles.push({ b: u, col: col.id, parent: u.parent, html: `<div class="tbl-wrap"><table class="tbl tbl--xq"><thead><tr>${th}</tr></thead><tbody class="sub"><tr>${rowHtml}</tr></tbody></table></div>` });
            return `<tbody class="sub" id="${u.id}" data-item="${u.id}" data-parent="${u.parent}" data-title="${e(u.title)}"><tr>${injectPick(rowHtml, itemPills(u, u.title))}</tr></tbody>`;
          }).join('');
          const hdr = b.title ? `<h4 class="label"><span>${title(b)}</span>${pickGroup(b)}</h4>` : `<div class="group-head"><span>${e(col.name)}</span>${pickGroup(b)}</div>`;
          return wrap(b, hdr + `<div class="tbl-wrap"><table class="tbl tbl--xq"><thead><tr>${th}</tr></thead>${bodies}</table></div>`);
        }).join('');
        break;

      case 'shi':
        body = B.map((b) => (b.subs.length ? wrap(b, (b.title ? `<h4 class="label"><span>${title(b)}</span>${pickGroup(b)}</h4>` : `<div class="group-head"><span>${e(col.name)}</span>${pickGroup(b)}</div>`) + b.subs.map((u) => subWrap(u, R.blocks(u.nodes))).join('')) : generic(b))).join('');
        break;

      default:
        body = B.map(generic).join('');
    }
    out.push(`<section class="col" id="${col.id}" data-col-id="${col.id}" data-col-name="${e(col.name)}" data-col-file="${e(col.file)}">${head}${body}</section>`);
  }
  return { html: out.join('\n'), toc, singles };
}
