// Markdown 语法树 → Typst 源码。生成的是第一版书稿同一套组件调用（见 typst/book.typ），
// 所以版式和印刷版一致：section-title、major、stage、task、question、keypoint、book-table……
import { plain } from './content.mjs';

export const tstr = (s) => JSON.stringify(s);
const CJK = '\\u2e80-\\u9fff\\uff00-\\uffef\\u3000-\\u303f“”‘’';
const softBreak = new RegExp(`([${CJK}])\\s*\\n\\s*(?=[${CJK}])`, 'g');
// 普通文字一律写成 #text("…")，和旧书稿一样，不用转义标记字符
export const ttext = (s) => {
  let v = s.replace(softBreak, '$1').replace(/\s*\n\s*/g, ' ');
  // 数字与单位之间用不间断空格，“50”和“m”不会被拆到两行（自带排法不管这个；印刷模式靠手工规则）
  if (typography === 'native') v = v.replace(/(\d) (?=[A-Za-zμΩ℃°])/g, '$1 ');
  return v ? `#text(${tstr(v)})` : '';
};
// 直接写网址的链接只显示域名，长网址会撑出表格
export const linkLabel = (url, label) => (!label || /^https?:\/\//.test(label) ? url.replace(/^https?:\/\/(www\.)?/, '').split(/[/?#]/)[0] : label);
export const cnum = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三', '十四', '十五', '十六'];

const stripLead = (nodes, re) => {
  if (nodes[0]?.type !== 'text') return nodes;
  return [{ ...nodes[0], value: nodes[0].value.replace(re, '') }, ...nodes.slice(1)];
};
const firstReal = (p) => p.children.find((k) => !(k.type === 'text' && !k.value.trim()));
export const isFigure = (n) => n.type === 'paragraph' && firstReal(n)?.type === 'image';
const isTableCaption = (n) => n.type === 'paragraph' && n.children[0]?.type === 'text' && /^表[：:]/.test(n.children[0].value);
const isOptionList = (l) => !l.ordered && l.children.length > 1 && l.children.every((li) => /^\s*([A-H][.．、]|（\d+）|\(\d+\))/.test(plain(li)));

// > **名字** 正文
export function readCallout(q) {
  const first = q.children[0];
  if (first?.type !== 'paragraph' || first.children[0]?.type !== 'strong') return { kind: null, rest: q.children };
  const kind = plain(first.children[0]).trim().replace(/[：:]$/, '');
  let remain = stripLead(first.children.slice(1), /^[\s：:]+/);
  if (!remain.some((r) => r.type !== 'text' || r.value.trim())) remain = [];
  return { kind, rest: [...(remain.length ? [{ ...first, children: remain }] : []), ...q.children.slice(1)] };
}

const HAN = /[一-鿿]/;
// 数字版默认用 Typst 自带字排；TYPOGRAPHY=print 时走第一版的手工规则（见 typst/book.typ）
export const typography = process.env.TYPOGRAPHY === 'print' ? 'print' : 'native';
// 公式后面紧跟的单位（可带一个空格）和一个收尾标点
const TAIL = /^(?:[ \u00a0]?[A-Za-zμΩ℃°][A-Za-zμΩ℃°/·\u00b2\u00b3\u00b9\u207b]*)?[，。、；：？！）》】”’]?/;
const UNITMATH = /^\\(mathrm|text)\{/;
const GAP = typography === 'native' ? '#h(0.25em)' : '';

export function makeRenderer({ lessonDir, counters = { fig: 0, tbl: 0 } }) {
  const asset = (url) => (/^https?:/.test(url) ? url : '/' + lessonDir + '/' + decodeURI(url));

  function inline(nodes) {
    let out = '';
    for (let i = 0; i < nodes.length; i++) {
      let n = nodes[i];
      if (n.type === 'html') {
        const tag = /^<(\/?)(sup|sub|strong|em|br)\s*\/?>$/i.exec(n.value.trim());
        if (!tag) continue;
        const name = tag[2].toLowerCase();
        if (name === 'br') { out += '#linebreak()'; continue; }
        if (tag[1]) continue;
        const inner = [];
        let j = i + 1;
        while (j < nodes.length && !(nodes[j].type === 'html' && nodes[j].value.trim().toLowerCase() === `</${name}>`)) inner.push(nodes[j++]);
        i = j;
        out += `#${{ sup: 'super', sub: 'sub', strong: 'strong', em: 'emph' }[name]}[${inline(inner)}]`;
        continue;
      }
      // 段首提示“**情境导入**：”：冒号并进粗体里，和第一版一样
      if (n.type === 'strong' && nodes[i + 1]?.type === 'text' && /^[：:]/.test(nodes[i + 1].value)) {
        const colon = nodes[i + 1].value[0];
        nodes = [...nodes.slice(0, i + 1), { ...nodes[i + 1], value: nodes[i + 1].value.slice(1) }, ...nodes.slice(i + 2)];
        out += `#strong[${inline(n.children)}${ttext(colon)}]`;
        continue;
      }
      // 数字和后面当单位用的公式（\mathrm{m/s}^{2}）之间的空格：改成不间断空格，“0.6”和“m/s²”不拆到两行。
      if (typography === 'native' && n.type === 'text' && nodes[i + 1]?.type === 'inlineMath' && UNITMATH.test(nodes[i + 1].value)
          && (/\d +$/.test(n.value) || (/^ +$/.test(n.value) && nodes[i - 1]?.type === 'inlineMath'))) {
        nodes = [...nodes.slice(0, i), { ...n, value: n.value.replace(/ +$/, '\u00a0') }, ...nodes.slice(i + 1)];
        n = nodes[i];
      }
      // 公式后面紧跟单位：不断行，公式与文字用词连接符粘住（第一版同样处理）
      if (n.type === 'text' && nodes[i - 1]?.type === 'inlineMath') {
        const v = n.value.replace(/^ (?=[A-Za-zμΩ℃°])/, ' ');
        out += `${HAN.test(v[0] || '') && !n.afterTail ? GAP : ''}#[\\u{2060}]${ttext(v)}`;
        continue;
      }
      // 行内公式与紧挨着的汉字之间补 1/4 字的中西间距（Typst 自带排法在公式两侧不加，typst#2703）；
      // 原文里已经写了空格的不重复补。印刷模式靠第一版的手工规则，不补。
      if (n.type === 'inlineMath' && nodes[i - 1]?.type === 'text' && HAN.test(nodes[i - 1].value.slice(-1))) out += GAP;
      // 公式后面紧跟单位或收尾标点（“10⁻⁸ m”“）。”）：Typst 在公式和文字之间可能直接断行，
      // 单位会被拆到下一行、标点会掉到行首。把它们和公式装进同一个盒子。
      if (typography === 'native' && n.type === 'inlineMath' && nodes[i + 1]?.type === 'text') {
        const m = TAIL.exec(nodes[i + 1].value);
        if (m && m[0]) {
          const take = m[0].replace(/^ /, '\u00a0');
          nodes = [...nodes.slice(0, i + 1), { ...nodes[i + 1], value: nodes[i + 1].value.slice(m[0].length), afterTail: true }, ...nodes.slice(i + 2)];
          out += `#box[${inline1(n)}${ttext(take)}]`;
          continue;
        }
      }
      out += inline1(n);
    }
    return out;
  }
  function inline1(n) {
    switch (n.type) {
      case 'text': return ttext(n.value);
      case 'strong': return `#strong[${inline(n.children)}]`;
      case 'emphasis': return `#emph[${inline(n.children)}]`;
      case 'delete': return `#strike[${inline(n.children)}]`;
      case 'inlineMath': return `#mi(${tstr(n.value)})`;
      case 'inlineCode': return `#raw(${tstr(n.value)})`;
      case 'break': return '#linebreak()';
      case 'link': return `#link(${tstr(n.url)})[#text(fill: accent-dark)[${inline(n.children)}]]`;
      case 'image': return `#box(image(${tstr(asset(n.url))}, height: 1.2em))`;
      case 'footnoteReference': return '';
      default: return n.children ? inline(n.children) : '';
    }
  }

  function figure(p, after = null) {
    const img = p.children.find((k) => k.type === 'image');
    let rest = p.children.slice(p.children.indexOf(img) + 1);
    while (rest.length && (rest[0].type === 'break' || (rest[0].type === 'text' && !rest[0].value.trim()))) rest = rest.slice(1);
    rest = stripLead(rest, /^\s*\n?\s*图[：:]\s*/);
    const width = /^\d+%$/.test(img.title || '') ? img.title : '75%';
    const no = ++counters.fig;
    return `#book-figure(${tstr(asset(img.url))}, width: ${width}${after ? `, after-note: [${after}]` : ''})[${ttext(`图 ${no} `)}${inline(rest).trim()}]`;
  }

  function table(t, { caption = null, widths = null, kind = 'default' } = {}) {
    const rows = t.children.map((r) => r.children.map((c) => `[${inline(c.children).trim()}]`));
    const [head, ...body] = rows;
    const total = widths ? widths.reduce((a, b) => a + b, 0) : 160;
    const narrow = total < 150;
    const cols = widths ? widths.map((w) => `${w}mm`) : head.map(() => '1fr');
    const opts = [`columns: (${cols.join(', ')},)`, `kind: "${kind}"`, `keep: ${body.length <= 6}`];
    // 对齐取表格分隔行里的 :---: 写法；没写时用组件默认（首列居中、其余靠左），窄表整体居中
    const al = t.align || [];
    if (al.some(Boolean)) {
      const v = narrow ? 'horizon' : 'top';
      opts.push(al.every((a) => a === 'center') && narrow ? 'body-align: center + horizon' : `body-align: (${head.map((_, i) => `${al[i] || 'left'} + ${v}`).join(', ')},)`);
    } else if (narrow) opts.push('body-align: center + horizon');
    if (caption) {
      const text = stripLead(caption.children, /^表[：:]\s*/);
      opts.push(`caption: [${ttext(`表 ${++counters.tbl} `)}${inline(text)}]`);
    }
    const code = `#book-table(${opts.join(', ')},\n  table.header(${head.join(', ')}),\n  ${body.map((r) => r.join(', ')).join(',\n  ')})`;
    return narrow ? `#align(center, block(width: ${total}mm)[${code}])` : code;
  }

  // 一串块级节点
  function blocks(nodes, opt = {}) {
    const out = [];
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      let cap = null, j = i;
      if (isTableCaption(n)) { cap = n; j++; }
      let widths = null;
      while (nodes[j]?.type === 'html') { const m = /列宽\s+([\d.\s]+)/.exec(nodes[j].value); if (m) widths = m[1].trim().split(/\s+/).map(Number); j++; }
      if ((cap || widths) && nodes[j]?.type === 'table') { out.push(table(nodes[j], { caption: cap, widths, kind: opt.tableKind })); i = j; continue; }
      // 图后面紧跟“对标重难点”时并进图的版式里
      if (isFigure(n)) {
        const next = nodes[i + 1];
        if (next?.type === 'blockquote') {
          const c = readCallout(next);
          if (c.kind === '对标重难点') { out.push(figure(n, tagLine(c.kind, c.rest))); i++; continue; }
        }
      }
      out.push(block(n, opt));
    }
    return out.filter(Boolean).join('\n\n');
  }

  const paragraphs = (nodes) => nodes.map((n) => (n.type === 'paragraph' ? inline(n.children) : blocks([n]))).join('#parbreak()\n');
  const tagLine = (kind, rest) => `#strong[${ttext(`${kind}：`)}]${paragraphs(rest)}`;

  function block(n, opt = {}) {
    switch (n.type) {
      case 'paragraph': return isFigure(n) ? figure(n) : inline(n.children).trim();
      case 'heading': {
        const t = /^任务\s*([0-9一二三四五六七八九十]+)\s*[：:]?\s*(.*)$/.exec(plain(n));
        if (t) {
          const kids = stripLead(n.children, /^任务\s*[0-9一二三四五六七八九十]+\s*[：:]?\s*/);
          return `#task(${tstr(t[1])})[${inline(kids)}]`;
        }
        return `#minor-label[${inline(n.children)}]`;
      }
      case 'math': return `#display-formula[#mi(${tstr(n.value)})]`;
      case 'list': {
        if (isOptionList(n)) return n.children.map((li) => `#option[${paragraphs(li.children)}]`).join('\n');
        // 第一版没有项目符号：列表按序号或“·”悬挂排
        return n.children.map((li, i) => {
          const label = n.ordered ? `${(n.start ?? 1) + i}.` : '·';
          return `#hanging-item([#hei-inline(${tstr(label)})], width: 2em)[${paragraphs(li.children)}]`;
        }).join('\n\n');
      }
      case 'blockquote': return quote(n);
      case 'table': return table(n, { kind: opt.tableKind });
      case 'thematicBreak': return '#strategy-separator()';
      case 'code': return `#raw(block: true, ${tstr(n.value)})`;
      case 'html': return '';
      default: return n.children ? blocks(n.children, opt) : '';
    }
  }

  function question(title, list) {
    const items = list.children.map((li) => paragraphs(li.children));
    return `#question(title: [${ttext(`${title}：`)}])[${items.join('#parbreak()\n')}]`;
  }
  function quote(q) {
    const { kind, rest } = readCallout(q);
    const list = rest.length === 1 && rest[0].type === 'list' && rest[0].ordered ? rest[0] : null;
    if (kind && /问题/.test(kind) && list) return question(kind, list);
    if (kind === '对标重难点') return `#note[${tagLine(kind, rest)}]`;
    if (kind === '解答') return answer(rest);
    return `#intent[${tagLine(kind || '提示', rest)}]`;
  }
  function answer(nodes) {
    return nodes.map((n) => {
      if (n.type === 'paragraph' && !isFigure(n)) return `#answer[${inline(n.children)}]`;
      if (n.type === 'list') return n.children.map((li) => `#answer[${paragraphs(li.children)}]`).join('\n');
      return block(n);
    }).join('\n\n');
  }

  return { inline, blocks, table, question, paragraphs, answer };
}

// ── 一节 ────────────────────────────────────────────────
export function renderLesson(lesson, columns) {
  const meta = Object.fromEntries(columns.map((c) => [c.编号, c]));
  const R = makeRenderer({ lessonDir: lesson.dir });
  const out = [`#section-title(number: ${tstr(`§ ${lesson.number}`)})[${ttext(lesson.title)}]`];
  // 大标题分组与编号
  let major = 0, last = null, sub = 0;
  const present = new Set(lesson.columns.map((c) => meta[c.id].大标题));
  const titles = [...new Set(columns.map((c) => c.大标题))];
  for (const col of lesson.columns) {
    const m = meta[col.id];
    if (m.大标题 !== last) {
      last = m.大标题; sub = 0;
      major = titles.filter((t) => present.has(t)).indexOf(m.大标题) + 1;
      out.push(`#major[${ttext(`${cnum[major]}、${m.大标题}`)}]`);
    }
    const shared = columns.filter((c) => c.大标题 === m.大标题).length > 1;
    const minor = (t) => `#minor[${ttext(`${major}.${++sub} ${t}`)}]`;
    if (shared) out.push(minor(col.name));
    out.push(renderColumn(col, R, { minor, shared }));
  }
  return out.join('\n\n') + '\n';
}

function renderColumn(col, R, { minor }) {
  const B = col.blocks;
  const title = (b) => R.inline(b.titleNodes);
  const label = (b) => `#minor-label[${title(b)}]`;
  const generic = (b) => [b.title ? label(b) : '', R.blocks(b.nodes)].filter(Boolean).join('\n\n');

  switch (col.id) {
    case 'kebiao':
      return B.map((b) => {
        const parts = [b.title ? minor(b.title) : ''];
        for (let i = 0; i < b.nodes.length; i++) {
          const n = b.nodes[i], next = b.nodes[i + 1];
          const m = n.type === 'paragraph' && n.children.length === 1 && n.children[0].type === 'strong'
            ? /^(.+?)\s*·\s*主题\s*(\S+)\s+(.+)$/.exec(plain(n)) : null;
          if (m && next?.type === 'list') {
            const items = next.children.map((li) => {
              const p = li.children[0];
              const code = p.children[0]?.type === 'strong' ? plain(p.children[0]) : '';
              const rest = code ? stripLead(p.children.slice(1), /^\s+/) : p.children;
              return `(${tstr(code)}, [${R.inline(rest)}])`;
            });
            parts.push(`#biaozhun(${tstr(m[1])}, ${tstr(m[2])}, ${tstr(m[3])}, (${items.join(', ')},))`);
            i++;
          } else parts.push(R.blocks([n]));
        }
        return parts.filter(Boolean).join('\n\n');
      }).join('\n\n');

    case 'mubiao':
      if (B.every((b) => b.title && b.nodes.length === 1 && b.nodes[0].type === 'paragraph')) {
        return `#book-table(columns: (28mm, 132mm), kind: "default", keep: true,\n  table.header([素养要素], [目标]),\n  ${B.map((b) => `[${title(b)}], [${R.inline(b.nodes[0].children)}]`).join(',\n  ')})`;
      }
      return B.map(generic).join('\n\n');

    case 'zhongnan': {
      let strategies = 0;
      return B.map((b) => {
        const kind = b.title === '教学重点' ? '重点' : b.title === '教学难点' ? '难点' : null;
        const list = b.nodes.length === 1 && b.nodes[0].type === 'list' ? b.nodes[0] : null;
        if (kind && list) {
          return list.children.map((li) => {
            const p = li.children[0];
            const code = p.children[0]?.type === 'strong' ? plain(p.children[0]) : '';
            const rest = code ? stripLead(p.children.slice(1), /^\s+/) : p.children;
            return `#keypoint(${tstr(kind)}, ${tstr(code)})[${R.inline(rest)}]`;
          }).join('\n\n');
        }
        if (b.title === '突破策略' && list) return list.children.map((li) => `#strategy(${++strategies})[${R.paragraphs(li.children)}]`).join('\n\n');
        return generic(b);
      }).join('\n\n');
    }

    case 'liucheng':
      return B.map((b) => {
        const m = b.title && /^(环节\S+)\s+(.*)$/.exec(b.title);
        if (!m) return generic(b);
        const rest = stripLead(b.titleNodes, /^环节\S+\s+/);
        const time = b.meta.时间 ? R.inline(b.meta.时间.nodes) : '';
        return `#stage(label: [${ttext(m[1])}], time: [${time}])[${R.inline(rest)}]\n\n${R.blocks(b.nodes)}`;
      }).join('\n\n');

    case 'wentilian':
      return B.map((b) => {
        const list = b.nodes.length === 1 && b.nodes[0].type === 'list' && b.nodes[0].ordered ? b.nodes[0] : null;
        if (!list) return generic(b);
        return `${b.title ? label(b) + '\n\n' : ''}#book-table(columns: (14mm, 146mm), kind: "questions", keep: true,\n  table.header([序号], [核心问题]),\n  ${list.children.map((li, i) => `[${i + 1}], [${R.paragraphs(li.children)}]`).join(',\n  ')})`;
      }).join('\n\n');

    case 'sucai': {
      const rows = B.map((b, i) => {
        const v = (k) => (b.meta[k] ? R.inline(b.meta[k].nodes) : '');
        const link = b.meta.链接;
        const get = [link?.url ? `#link(${tstr(link.url)})[#text(fill: accent-dark)[${ttext(linkLabel(link.url, link.label))}]]` : '', link?.url && b.meta.获取?.text.includes(linkLabel(link.url, link.label)) ? '' : v('获取')].filter(Boolean).join('#linebreak()');
        return `[#resource-name([${String(i + 1).padStart(2, '0')}], [${v('类型')}], [${b.title ? title(b) : ''}])], [${R.blocks(b.nodes)}], [#resource-use([${v('环节')}], [${v('对标')}])], [${get}]`;
      });
      return `#book-table(columns: (44mm, 58mm, 23mm, 35mm), kind: "resources", keep: false,\n  table.header([素材], [内容与看点], [适用环节#linebreak()对标重难点], [获取]),\n  ${rows.join(',\n  ')})`;
    }

    case 'qingjing':
      return B.map((b) => [b.title ? minor(b.title) : '', R.blocks(b.nodes)].filter(Boolean).join('\n\n')).join('\n\n');

    case 'lianxi':
      return B.map((b) => {
        const m = b.title && /^例\s*(.+)$/.exec(b.title);
        if (!m) return generic(b);
        const [head, ...rest] = b.nodes;
        const parts = [];
        const stem = head?.type === 'paragraph' && !isFigure(head);
        parts.push(`#exercise(number: [${ttext(`${m[1]}.`)}])[${stem ? R.inline(head.children) : ''}]`);
        const tail = stem ? rest : b.nodes;
        for (let i = 0; i < tail.length; i++) {
          const n = tail[i];
          if (n.type === 'paragraph' && !isFigure(n)) parts.push(`#option[${R.inline(n.children)}]`);
          else if (n.type === 'list') parts.push(n.children.map((li) => `#option[${R.paragraphs(li.children)}]`).join('\n'));
          else {
            // 图、表连同它前面的列宽注释交给通用处理
            let j = i;
            while (tail[j]?.type === 'html') j++;
            parts.push(R.blocks(tail.slice(i, j + 1)));
            i = j;
          }
        }
        return parts.join('\n\n');
      }).join('\n\n');

    default:
      return B.map(generic).join('\n\n');
  }
}
