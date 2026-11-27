// Markdown 语法树 → Typst 源码（数字版用）。版式部件定义在 typst/digital.typ。
import { plain } from './content.mjs';

const ESC = /[\\#$*_\[\]<>@~`\/=+-]/g;
export function tstr(s) { return JSON.stringify(s); } // Typst 字符串字面量与 JSON 兼容
export function escText(s) {
  // 软换行：两边都是汉字或中文标点时去掉，否则当一个空格
  const CJK = '\\u2e80-\\u9fff\\uff00-\\uffef\\u3000-\\u303f“”‘’';
  s = s.replace(new RegExp(`([${CJK}])\\s*\\n\\s*(?=[${CJK}])`, 'g'), '$1').replace(/\s*\n\s*/g, ' ');
  return s.replace(ESC, (c) => '\\' + c);
}

export function makeRenderer({ lessonDir, colId }) {
  // 行内
  function inline(nodes) {
    let out = '';
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (n.type === 'html') {
        const tag = /^<(\/?)(sup|sub|strong|em|br)\s*\/?>$/i.exec(n.value.trim());
        if (tag && tag[2].toLowerCase() === 'br') { out += '#linebreak()'; continue; }
        if (tag && !tag[1]) { // 成对标签：收集到结束标签
          const name = tag[2].toLowerCase();
          const inner = [];
          let j = i + 1;
          while (j < nodes.length && !(nodes[j].type === 'html' && nodes[j].value.trim().toLowerCase() === `</${name}>`)) inner.push(nodes[j++]);
          i = j;
          const fn = { sup: 'super', sub: 'sub', strong: 'strong', em: 'emph' }[name];
          out += `#${fn}[${inline(inner)}]`;
          continue;
        }
        continue; // 其他 HTML（注释等）忽略
      }
      let piece = inline1(n);
      // 紧跟在 #函数(...)[...] 后面的 ( 会被 Typst 当成接着调用，转义
      if (/[)\]]$/.test(out) && /^\(/.test(piece)) piece = '\\' + piece;
      out += piece;
    }
    return out;
  }
  function inline1(n) {
    switch (n.type) {
      case 'text': return escText(n.value);
      case 'strong': return `#strong[${inline(n.children)}]`;
      case 'emphasis': return `#emph[${inline(n.children)}]`;
      case 'delete': return `#strike[${inline(n.children)}]`;
      case 'inlineMath': return `#m(${tstr(n.value)})`;
      case 'inlineCode': return `#raw(${tstr(n.value)})`;
      case 'break': return '#linebreak()';
      case 'link': return `#link(${tstr(n.url)})[${inline(n.children)}]`;
      case 'image': return `#box(image(${tstr(asset(n.url))}, height: 1.2em))`;
      case 'footnoteReference': return '';
      default: return n.children ? inline(n.children) : '';
    }
  }
  function asset(url) {
    if (/^https?:/.test(url)) return url;
    return '/' + lessonDir + '/' + decodeURI(url);
  }

  // 段落里的图：![](路径 "宽度") 换行 图：图注
  function figure(p) {
    const kids = p.children;
    const img = kids.find((k) => k.type === 'image');
    let rest = kids.slice(kids.indexOf(img) + 1);
    while (rest.length && (rest[0].type === 'break' || (rest[0].type === 'text' && !rest[0].value.trim()))) rest = rest.slice(1);
    if (rest[0]?.type === 'text') rest = [{ ...rest[0], value: rest[0].value.replace(/^\s*\n?\s*图[：:]\s*/, '') }, ...rest.slice(1)];
    const width = /^\d+%$/.test(img.title || '') ? img.title : '80%';
    return `#fig(${tstr(asset(img.url))}, width: ${width})[${inline(rest).trim()}]`;
  }
  const isFigure = (p) => p.type === 'paragraph' && p.children.find((k) => !(k.type === 'text' && !k.value.trim()))?.type === 'image';
  const isTableCaption = (p) => p.type === 'paragraph' && p.children[0]?.type === 'text' && /^表[：:]/.test(p.children[0].value);

  function table(t, caption, widths) {
    const rows = t.children.map((r) => r.children.map((c) => `[${inline(c.children).trim()}]`));
    const [head, ...body] = rows;
    const cap = caption ? `[${inline([{ ...caption.children[0], value: caption.children[0].value.replace(/^表[：:]\s*/, '') }, ...caption.children.slice(1)]).trim()}]` : 'none';
    const w = widths ? `(${widths.join(', ')},)` : 'none';
    return `#tbl(widths: ${w}, caption: ${cap}, header: (${head.join(', ')},), rows: (${body.map((r) => `(${r.join(', ')},)`).join(',\n  ')},))`;
  }

  function isOptionList(l) {
    return !l.ordered && l.children.length > 1 && l.children.every((li) => /^\s*([A-H][.．、]|（\d+）|\(\d+\))/.test(plain(li)));
  }

  function blocks(nodes) {
    const out = [];
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (n.type === 'paragraph' && isTableCaption(n)) {
        let j = i + 1, widths = null;
        while (nodes[j]?.type === 'html') { const m = /列宽\s+([\d.\s]+)/.exec(nodes[j].value); if (m) widths = m[1].trim().split(/\s+/).map(Number); j++; }
        if (nodes[j]?.type === 'table') { out.push(table(nodes[j], n, widths)); i = j; continue; }
      }
      if (n.type === 'html') {
        const m = /列宽\s+([\d.\s]+)/.exec(n.value);
        if (m && nodes[i + 1]?.type === 'table') { out.push(table(nodes[i + 1], null, m[1].trim().split(/\s+/).map(Number))); i++; }
        continue;
      }
      out.push(block(n));
    }
    return out.filter(Boolean).join('\n\n');
  }

  function block(n) {
    switch (n.type) {
      case 'paragraph': {
        if (isFigure(n)) return figure(n);
        const s = inline(n.children).trim();
        return s;
      }
      case 'heading': return `#sub-title(${Math.min(6, n.depth + 2)})[${inline(n.children)}]`;
      case 'math': return `#mm(${tstr(n.value)})`;
      case 'list': {
        if (isOptionList(n)) return `#options(${n.children.map((li) => `[${blocks(li.children)}]`).join(', ')})`;
        const items = n.children.map((li) => `[${blocks(li.children)}]`).join(',\n  ');
        return n.ordered ? `#enum(start: ${n.start ?? 1}, ${items})` : `#list(${items})`;
      }
      case 'blockquote': return quote(n);
      case 'table': return table(n, null, null);
      case 'thematicBreak': return '#line(length: 100%, stroke: 0.4pt + luma(70%))';
      case 'code': return `#raw(block: true, ${tstr(n.value)})`;
      case 'html': return '';
      default: return n.children ? blocks(n.children) : '';
    }
  }

  // > **问题链** / > **设计意图** 正文 / > **解答** 正文
  function quote(q) {
    const first = q.children[0];
    let kind = null, rest = q.children;
    if (first?.type === 'paragraph' && first.children[0]?.type === 'strong') {
      kind = plain(first.children[0]).trim().replace(/[：:]$/, '');
      const remain = first.children.slice(1);
      if (remain[0]?.type === 'text') remain[0] = { ...remain[0], value: remain[0].value.replace(/^[\s：:]+/, '') };
      rest = [...(remain.some((r) => r.type !== 'text' || r.value.trim()) ? [{ ...first, children: remain }] : []), ...q.children.slice(1)];
    }
    const list = rest.length === 1 && rest[0].type === 'list' && rest[0].ordered ? rest[0] : null;
    if (kind && /问题/.test(kind) && list) {
      return `#qchain(${tstr(kind)}, ${list.children.map((li) => `[${blocks(li.children)}]`).join(', ')})`;
    }
    return `#callout(${tstr(kind || '提示')})[${blocks(rest)}]`;
  }

  return { inline, blocks };
}

// 一个资源块
export function renderBlock(b, col, R) {
  const out = [];
  const meta = b.meta;
  const chips = ['类型', '环节', '对标'].filter((k) => meta[k]).map((k) => `[${R.inline(meta[k].nodes)}]`);
  // 教学环节的用时排在标题行右端
  const time = meta.时间 && !chips.length ? `#h(1fr)#text(font: fonts.latin, size: small-size, weight: 400, fill: luma(35%))[${R.inline(meta.时间.nodes)}]` : '';
  if (b.title) out.push(`#item-title[${R.inline(b.titleNodes)}${time}]`);
  if (chips.length) out.push(`#meta-line(chips: (${chips.join(', ')}${chips.length ? ',' : ''}), time: ${meta.时间 ? `[${R.inline(meta.时间.nodes)}]` : 'none'})`);
  if (meta.链接?.url) out.push(`#link-line(${tstr(meta.链接.url)}, [${escText(meta.链接.label || meta.链接.url)}], search: ${meta.链接.kind === 'search'})`);
  for (const k of ['获取', '来源', '许可', '年级']) if (meta[k]) out.push(`#info-line(${tstr(k)})[${R.inline(meta[k].nodes)}]`);
  // 核心问题链栏目：整块就是一个有序列表时排成问题链
  if (col.id === 'wentilian' && b.nodes.length === 1 && b.nodes[0].type === 'list' && b.nodes[0].ordered) {
    out.push(`#qchain("核心问题", ${b.nodes[0].children.map((li) => `[${R.blocks(li.children)}]`).join(', ')})`);
  } else out.push(R.blocks(b.nodes));
  return out.join('\n\n');
}

export function renderColumn(col, colMeta, R) {
  const head = `#column(${tstr(colMeta.序号)}, ${tstr(col.name)})`;
  // 教学目标：四个素养一行一个，排成表
  if (col.id === 'mubiao' && col.blocks.every((b) => b.title && b.nodes.length === 1 && b.nodes[0].type === 'paragraph')) {
    const rows = col.blocks.map((b) => `([${R.inline(b.titleNodes)}], [${R.inline(b.nodes[0].children)}])`);
    return `${head}\n\n#tbl(widths: (26, 134), header: ([素养要素], [目标]), rows: (${rows.join(', ')},))`;
  }
  return [head, ...col.blocks.map((b) => renderBlock(b, col, R))].join('\n\n');
}
