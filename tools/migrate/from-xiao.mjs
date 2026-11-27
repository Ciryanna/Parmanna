// 一次性迁移：把旧书稿（D:\Creation\Xiao\成书，Typst 主稿）转成本仓库的 Markdown 内容。
// 用法：node tools/migrate/from-xiao.mjs [旧书稿目录]
// 只在建库时跑一次；之后 content/ 才是主稿，不要再跑（会覆盖手工修改）。
import fs from 'node:fs';
import path from 'node:path';
import { parseMarkup, arg } from './typst-parse.mjs';
import { makeMathConverter } from './math2tex.mjs';

const SRC = process.argv[2] || 'D:/Creation/Xiao/成书';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../..');
const OUT = path.join(ROOT, 'content');

const VOLUMES = [
  { dir: '01-必修一', id: 'b1', name: '必修一', module: '必修 1', color: '#1F7F7D' },
  { dir: '02-必修二', id: 'b2', name: '必修二', module: '必修 2', color: '#356E98' },
  { dir: '03-必修三', id: 'b3', name: '必修三', module: '必修 3', color: '#806496' },
  { dir: '04-选必一', id: 'x1', name: '选择性必修一', module: '选择性必修 1', color: '#A75F70' },
  { dir: '05-选必二', id: 'x2', name: '选择性必修二', module: '选择性必修 2', color: '#9E6B46' },
  { dir: '06-选必三', id: 'x3', name: '选择性必修三', module: '选择性必修 3', color: '#5C7A5A' },
];

// 栏目：旧稿十段 → 新仓库十一个栏目（教材分析、学情分析拆开）
const COL = {
  kebiao: '01-课标要求', jiaocai: '02-教材分析', xueqing: '03-学情分析', mubiao: '04-教学目标',
  zhongnan: '05-重点难点', liucheng: '06-教学流程', wentilian: '07-核心问题链', sucai: '08-实验与科普素材',
  qingjing: '09-情境素材', lianxi: '10-例题与练习', shi: '11-物理学史与拓展',
};
const MAJOR_TO_COL = ['kebiao', 'jiaocai', 'mubiao', 'zhongnan', 'liucheng', 'wentilian', 'sucai', 'qingjing', 'lianxi', 'shi'];

const warnings = [];
const warn = (m) => warnings.push(m);
const tex = makeMathConverter(warn);
const TEXT_WIDTH_MM = 159.3; // 旧稿版心 451.5 pt

// ── 行内转换 ──────────────────────────────────────────────
const LB = '\u2028'; // 行内换行占位
function esc(s) {
  return s.replace(/[\u2060\u200b]/g, '').replace(/\u00a0/g, ' ').replace(/([\\`*_\[\]<$])/g, '\\$1');
}
function inl(nodes, ctx = {}) {
  if (!Array.isArray(nodes)) nodes = [nodes];
  let out = '';
  for (const n of nodes) {
    // 紧挨着的两段公式 $a$$b$ 在 Markdown 里会被读成 $$，合成一段
    if (n.t === 'math' && /(^|[^\\])\$$/.test(out)) { out = out.slice(0, -1) + ' ' + tex(n.v) + '$'; continue; }
    out += inl1(n, ctx);
  }
  return out;
}
function inl1(n, ctx) {
  if (n == null) return '';
  switch (n.t) {
    case 'raw': return n.v.replace(/[\u2060]/g, '').replace(/\s+/g, ' ');
    case 'str': return esc(n.v);
    case 'math': return `$${tex(n.v)}$`;
    case 'content': return inl(n.v, ctx);
    case 'num': return n.v;
    case 'ident':
      if (n.name === 'linebreak') return LB;
      if (n.name === 'parbreak') return '\n\n';
      warn(`行内未知标识 #${n.name}`); return '';
    case 'call': {
      const body = () => (n.body.length ? inl(n.body.flat(), ctx) : inl(arg(n, 0), ctx));
      switch (n.name) {
        case 'text': return n.body.length ? inl(n.body.flat(), ctx) : inl(arg(n, 0), ctx);
        case 'strong': { const b = body(); return b.trim() ? `${b}` : b; }
        case 'emph': { const b = body(); if (/[]/.test(b)) return b; return b.trim() ? `${b}` : b; }
        case 'linebreak': return LB;
        case 'parbreak': return '\n\n';
        case 'h': return ' ';
        case 'box': case 'block': return body();
        case 'super': return `<sup>${body()}</sup>`;
        case 'sub': return `<sub>${body()}</sub>`;
        case 'resource-name': case 'resource-use': return n.args.map((a) => inl(a.value, ctx)).join(' ');
        default: warn(`行内未知函数 #${n.name}`); return body();
      }
    }
    default: warn(`行内未知节点 ${n.t}`); return '';
  }
}
// 中文里 **标签：**正文 这种写法，CommonMark 不认（收尾的 ** 前是标点、后是汉字）。
// 统一把粗体首尾的空白和标点挪到外面；挪不动的（以公式、转义开头结尾）改用 <strong>。
const PUNCT = /[\s\p{P}\p{S}]/u;
function fixMarks(s) {
  s = s.replace(/\u0002(\s*)\u0001/g, '$1').replace(/\u0004(\s*)\u0003/g, '$1');
  const fix = (open, close, mark, tag) => {
    const re = new RegExp(`${open}([^${open}${close}]*)${close}`, 'g');
    s = s.replace(re, (_, inner) => {
      let pre = '', post = '';
      while (inner && PUNCT.test(inner[0]) && !'$\\'.includes(inner[0])) { pre += inner[0]; inner = inner.slice(1); }
      while (inner && PUNCT.test(inner.at(-1)) && inner.at(-1) !== '$' && !(inner.length > 1 && inner.at(-2) === '\\')) { post = inner.at(-1) + post; inner = inner.slice(0, -1); }
      if (!inner) return pre + post;
      if (PUNCT.test(inner[0]) || PUNCT.test(inner.at(-1))) return `${pre}<${tag}>${inner}</${tag}>${post}`;
      return pre + mark + inner + mark + post;
    });
  };
  fix('\u0001', '\u0002', '**', 'strong');
  fix('\u0003', '\u0004', '*', 'em');
  return s.replace(/[\u0001-\u0004]/g, '');
}
const clean = (s) => fixMarks(s).replace(new RegExp(LB, 'g'), ' ').replace(/[ \t]+/g, ' ').trim();
const plainText = (md) => md.replace(/\$[^$]*\$/g, (m) => m).replace(/\*\*|\\(?=[\\`*_\[\]<$])/g, '').trim();
const stripColon = (s) => s.trim().replace(/[：:]$/, '').trim();

// 段首会被 Markdown 误认成列表、标题、引用的字符，转义
function guardLine(s) {
  return s.replace(/^(\d+)([.)]) /, '$1\\$2 ').replace(/^([-+#>])/, '\\$1');
}

// ── 把一节的顶层节点切成“段落 / 块级调用”序列 ─────────────────
const BLOCK_CALLS = new Set(['major', 'minor', 'minor-label', 'book-table', 'book-figure', 'stage', 'task', 'question',
  'intent', 'note', 'exercise', 'answer', 'option', 'display-formula', 'keypoint', 'strategy', 'biaozhun',
  'section-title', 'pagebreak', 'align', 'rule-item', 'hanging-item', 'bookmark', 'metadata', 'import', 'include']);
function itemize(nodes) {
  const items = [];
  let buf = [];
  const flush = () => {
    const md = clean(inl(buf));
    if (md) items.push({ k: 'p', md });
    buf = [];
  };
  for (const n of nodes) {
    if (n.t === 'raw' && /\n\s*\n/.test(n.v)) { flush(); continue; }
    if ((n.t === 'call' || n.t === 'ident') && BLOCK_CALLS.has(n.name)) { flush(); items.push({ k: 'call', n }); continue; }
    buf.push(n);
  }
  flush();
  return items;
}

// ── 表格 ────────────────────────────────────────────────
function tableCells(n) {
  const header = [], body = [];
  for (const a of n.args) {
    if (a.name) continue;
    const v = a.value;
    if (v.t === 'call' && v.name === 'table.header') {
      for (const h of v.args) header.push(cellOf(h.value));
    } else body.push(cellOf(v));
  }
  return { header, body };
}
function cellOf(v) {
  if (v.t === 'call' && v.name === 'table.cell') {
    return { md: cellMd(v.body.flat()), colspan: +(arg(v, null, 'colspan')?.v || 1), rowspan: +(arg(v, null, 'rowspan')?.v || 1), node: v };
  }
  return { md: cellMd(v), colspan: 1, rowspan: 1, node: v };
}
function cellMd(v) {
  return fixMarks(inl(v)).replace(new RegExp(LB, 'g'), '<br>').replace(/\n\n/g, '<br>').replace(/\s+/g, ' ').trim().replace(/\|/g, '\\|');
}
function colWidths(n, totalMM) {
  const cols = arg(n, null, 'columns');
  if (!cols || cols.t !== 'array') return null;
  const vals = cols.items.map((x) => x.value.v);
  if (vals.every((v) => /mm$/.test(v))) return vals.map((v) => parseFloat(v));
  if (vals.every((v) => /fr$/.test(v))) {
    const fr = vals.map((v) => parseFloat(v));
    const sum = fr.reduce((a, b) => a + b, 0);
    const tot = totalMM || 160;
    return fr.map((f) => Math.round((f / sum) * tot * 10) / 10);
  }
  return null;
}
function gridRows(cells, ncol) {
  // 按列数排成行；合并单元格摊平（被合并的位置留空）
  const rows = [];
  const pending = {}; // rowspan 占位：列号 → 剩余行数
  let row = [], col = 0;
  const pushRow = () => { rows.push(row); row = []; col = 0; for (const k in pending) { if (--pending[k] <= 0) delete pending[k]; } };
  for (const c of cells) {
    while (pending[col]) { row.push(''); col++; if (col >= ncol) pushRow(); }
    row.push(c.md); col++;
    if (c.rowspan > 1) pending[col - 1] = c.rowspan;
    for (let i = 1; i < c.colspan; i++) { row.push(''); col++; }
    if (c.colspan > 1 || c.rowspan > 1) warn(`合并单元格已摊平：${c.md.slice(0, 20)}`);
    if (col >= ncol) pushRow();
  }
  if (row.length) { while (row.length < ncol) row.push(''); rows.push(row); }
  return rows;
}
function tableMd(n, opts = {}) {
  const widths = colWidths(n, opts.totalMM);
  const { header, body } = tableCells(n);
  const ncol = widths?.length || header.length;
  const hdrRows = +(arg(n, null, 'header-rows')?.v || 1);
  let head = gridRows(header, ncol);
  let rows = gridRows(body, ncol);
  if (hdrRows > 1 && head.length > 1) { // 两层表头合成一行
    const merged = head[0].map((h, i) => [h, ...head.slice(1).map((r) => r[i])].filter(Boolean).join(' '));
    for (let i = 1; i < merged.length; i++) if (!head[0][i] && head[0][i - 1]) merged[i] = head[0][i - 1] + ' ' + (head[1]?.[i] || '');
    head = [merged];
  }
  const lines = [];
  const cap = arg(n, null, 'caption');
  if (cap) lines.push(`表：${clean(inl(cap)).replace(/^表\s*\d+\s*/, '')}`, '');
  if (widths) lines.push(`<!-- 列宽 ${widths.join(' ')} -->`);
  const fmt = (r) => `| ${r.map((c) => c || ' ').join(' | ')} |`;
  lines.push(fmt(head[0] || Array(ncol).fill('')));
  lines.push(`|${Array(ncol).fill(' --- ').join('|')}|`);
  for (const r of rows) lines.push(fmt(r));
  return lines.join('\n');
}

// ── 图 ──────────────────────────────────────────────────
const copied = [];
function figureMd(n, ctx) {
  const p = arg(n, 0).v; // "/01-必修一/assets/image1.jpeg"
  const src = path.join(SRC, p);
  let base = path.basename(p);
  if (/\.tiff?$/i.test(base)) { base = base.replace(/\.tiff?$/i, '.png'); copied.push({ convert: true, src, dst: path.join(ctx.dir, 'assets', base) }); }
  else copied.push({ src, dst: path.join(ctx.dir, 'assets', base) });
  const wv = arg(n, null, 'width')?.v;
  let pct = 80;
  if (wv && /mm$/.test(wv)) pct = Math.min(100, Math.round((parseFloat(wv) / TEXT_WIDTH_MM) * 100));
  const caption = clean(inl(n.body.flat())).replace(/^图\s*\d+\s*/, '');
  const alt = caption.replace(/\$[^$]*\$/g, '').replace(/[*\\\[\]]/g, '').slice(0, 60);
  const out = [`![${alt}](assets/${base} "${pct}%")`, `图：${caption}`].join('\n');
  const after = arg(n, null, 'after-note');
  const res = [out];
  if (after) res.push(calloutMd(after.v || after));
  return res.join('\n\n');
}

// 设计意图、对标重难点这类“标签 + 正文”的提示块 → > **标签** 正文
function calloutMd(nodes) {
  const arr = Array.isArray(nodes) ? nodes : [nodes];
  let md = clean(inl(arr));
  const m = /^\*\*(.+?)\*\*\s*/.exec(md);
  let label = '提示', rest = md;
  if (m) { label = stripColon(m[1]); rest = md.slice(m[0].length); }
  return `> **${label}** ${rest}`.trim();
}

function questionMd(n) {
  const nodes = n.body.flat();
  const parts = [];
  let cur = [];
  for (const c of nodes) {
    if ((c.t === 'call' || c.t === 'ident') && c.name === 'parbreak') { parts.push(cur); cur = []; } else cur.push(c);
  }
  parts.push(cur);
  const items = parts.map((x) => clean(inl(x))).filter(Boolean);
  const title = arg(n, null, 'title');
  const label = title ? stripColon(clean(inl(title.v || title))) : '问题链';
  return [`> **${label}**`, '>', ...items.map((t, i) => `> ${i + 1}. ${t}`)].join('\n');
}

// ── 一节 ────────────────────────────────────────────────
function convertLesson(file, vol, chapter, dir) {
  const src = fs.readFileSync(file, 'utf8');
  const nodes = parseMarkup(src);
  const items = itemize(nodes);
  const lesson = { number: '', title: '', cols: {}, dir };
  for (const k of Object.keys(COL)) lesson.cols[k] = [];
  let major = -1, col = null, block = null, subcol = null;
  const newBlock = (title, meta = {}) => { block = { title, meta, chunks: [] }; lesson.cols[col].push(block); return block; };
  const ensure = () => block || newBlock(null);
  const add = (kind, md) => ensure().chunks.push({ kind, md });

  for (const it of items) {
    if (it.k === 'p') { if (col) add('p', guardLine(it.md)); continue; }
    const n = it.n;
    const name = n.name;
    if (name === 'section-title') {
      lesson.number = (arg(n, null, 'number')?.v || '').replace(/^§\s*/, '');
      lesson.title = clean(inl(n.body.flat()));
      continue;
    }
    if (name === 'pagebreak' || name === 'import' || name === 'include' || name === 'bookmark' || name === 'metadata') continue;
    if (name === 'major') {
      major++; col = MAJOR_TO_COL[major]; block = null; subcol = null;
      if (!col) warn(`${file}: 多出的大标题 ${clean(inl(n.body.flat()))}`);
      continue;
    }
    if (!col) { warn(`${file}: 大标题前的内容 #${name}`); continue; }
    switch (name) {
      case 'minor': {
        const t = stripColon(clean(inl(n.body.flat())).replace(/^\d+\.\d+\s*/, ''));
        if (col === 'jiaocai' && t === '学情分析') { col = 'xueqing'; block = null; continue; }
        if (col === 'jiaocai' && t === '教材分析') { block = null; continue; }
        newBlock(t);
        continue;
      }
      case 'minor-label': {
        const t = stripColon(clean(inl(n.body.flat())));
        if (col === 'liucheng' || col === 'lianxi') add('h4', `#### ${t}`);
        else newBlock(t);
        continue;
      }
      case 'biaozhun': {
        const [mod, theme, tname, list] = [0, 1, 2, 3].map((i) => arg(n, i));
        const b = block && block.title === '内容要求' ? block : newBlock('内容要求');
        b.chunks.push({ kind: 'p', md: `**${mod.v} · 主题 ${theme.v} ${tname.v}**` });
        const lis = list.items.map((x) => {
          const [code, text] = x.value.items.map((y) => y.value.v);
          return `- **${code}** ${esc(text)}`;
        });
        b.chunks.push({ kind: 'list', md: lis.join('\n') });
        continue;
      }
      case 'keypoint': {
        const kind = arg(n, 0).v, code = arg(n, 1).v;
        const title = kind === '重点' ? '教学重点' : '教学难点';
        const b = lesson.cols[col].find((x) => x.title === title) || newBlock(title);
        block = b;
        b.chunks.push({ kind: 'li', md: `- **${code}** ${clean(inl(n.body.flat()))}` });
        continue;
      }
      case 'strategy': {
        const num = arg(n, 0).v;
        const b = lesson.cols[col].find((x) => x.title === '突破策略') || newBlock('突破策略');
        block = b;
        b.chunks.push({ kind: 'li', md: `${num}. ${clean(inl(n.body.flat()))}` });
        continue;
      }
      case 'stage': {
        const label = clean(inl(arg(n, null, 'label').v));
        const time = clean(inl(arg(n, null, 'time').v));
        const t = clean(inl(n.body.flat()));
        newBlock(`${label} ${t}`, { 时间: time });
        continue;
      }
      case 'task': add('h3', `### 任务 ${arg(n, 0).v} ${clean(inl(n.body.flat()))}`); continue;
      case 'question': add('quote', questionMd(n)); continue;
      case 'intent': case 'note': add('quote', calloutMd(n.body.flat())); continue;
      case 'book-figure': add('fig', figureMd(n, { dir: lesson.dir })); continue;
      case 'display-formula': {
        const m = n.body.flat().filter((x) => x.t === 'math');
        add('formula', m.map((x) => `$$\n${tex(x.v)}\n$$`).join('\n\n'));
        continue;
      }
      case 'exercise': {
        const num = clean(inl(arg(n, null, 'number').v)).replace(/[.．]$/, '');
        newBlock(`例 ${num}`);
        add('p', guardLine(clean(inl(n.body.flat()))));
        continue;
      }
      case 'option': add('opt', `- ${clean(inl(n.body.flat()))}`); continue;
      case 'answer': add('answer', clean(inl(n.body.flat()))); continue;
      case 'book-table': handleTable(n, col, lesson, { newBlock, add }); continue;
      case 'align': {
        // #align(center, block(width: 130mm)[#book-table(...)])
        const blk = arg(n, 1);
        const w = blk && arg(blk, null, 'width')?.v;
        const inner = blk?.body?.flat().find((x) => x.t === 'call' && x.name === 'book-table');
        if (inner) handleTable(inner, col, lesson, { newBlock, add }, w ? parseFloat(w) : undefined);
        else warn(`${file}: 未处理的 #align`);
        continue;
      }
      default: warn(`${file}: 未处理的块 #${name}`);
    }
  }
  return lesson;

  function handleTable(n, colKey, lesson, { newBlock, add }, totalMM) {
    const kind = arg(n, null, 'kind')?.v || 'default';
    if (colKey === 'sucai' && kind === 'resources') {
      const { body } = tableCells(n);
      const cells = body.map((c) => c.node);
      for (let i = 0; i + 3 < cells.length; i += 4) {
        const rn = findCall(cells[i], 'resource-name');
        const ru = findCall(cells[i + 2], 'resource-use');
        const code = rn ? clean(inl(arg(rn, 0))) : '';
        const cat = rn ? clean(inl(arg(rn, 1))) : '';
        const nm = rn ? clean(inl(arg(rn, 2))) : clean(inl(cells[i]));
        const stage = ru ? clean(inl(arg(ru, 0))) : '';
        const targets = ru ? clean(inl(arg(ru, 1))) : '';
        const desc = clean(inl(cells[i + 1]));
        const get = clean(inl(cells[i + 3]));
        const meta = { 类型: cat };
        if (stage) meta.环节 = stage;
        if (targets) meta.对标 = targets;
        const link = linkFor(get, nm);
        if (link && /检索|搜索/.test(get)) meta.链接 = `[${get}](${link})`;
        else { meta.获取 = get; if (link) meta.链接 = `<${link}>`; }
        const b = newBlock(nm, meta);
        b.chunks.push({ kind: 'p', md: guardLine(desc) });
        b.code = code;
      }
      return;
    }
    if (colKey === 'wentilian' && kind === 'questions') {
      const { body } = tableCells(n);
      const qs = [];
      for (let i = 0; i + 1 < body.length; i += 2) qs.push(body[i + 1].md);
      const b = newBlock(null);
      b.chunks.push({ kind: 'list', md: qs.map((q, i) => `${i + 1}. ${q}`).join('\n') });
      return;
    }
    if (colKey === 'mubiao') {
      const { header, body } = tableCells(n);
      if (header.length === 2) {
        for (let i = 0; i + 1 < body.length; i += 2) {
          const b = newBlock(body[i].md);
          b.chunks.push({ kind: 'p', md: guardLine(body[i + 1].md.replace(/<br>/g, ' ')) });
        }
        return;
      }
    }
    add('table', tableMd(n, { totalMM }));
  }
}

function findCall(v, name) {
  if (!v) return null;
  if (v.t === 'call' && v.name === name) return v;
  const kids = v.t === 'content' ? v.v : Array.isArray(v) ? v : v.body ? v.body.flat() : [];
  for (const k of kids) { const r = findCall(k, name); if (r) return r; }
  return null;
}

// “获取”一栏：B 站检索词 → 检索链接（真实可点；直达视频链接待逐条补齐）
function linkFor(get, name) {
  const m = /B\s*站检索[“"]([^”"]+)[”"]/.exec(get);
  if (m) return `https://search.bilibili.com/all?keyword=${encodeURIComponent(m[1].trim())}`;
  const s = /搜索[“"]([^”"]+)[”"]/.exec(get);
  if (s) return `https://www.bing.com/search?q=${encodeURIComponent(s[1].trim())}`;
  if (/phet\.colorado\.edu/.test(get)) return 'https://phet.colorado.edu/zh_CN/';
  const u = /(https?:\/\/[^\s）)]+)/.exec(get);
  if (u) return u[1];
  return null;
}

// ── 输出 Markdown ─────────────────────────────────────────
const META_ORDER = ['类型', '时间', '环节', '对标', '获取', '链接'];
function blockMd(b) {
  const lines = [];
  if (b.title) lines.push(`## ${b.title}`, '');
  const keys = Object.keys(b.meta).sort((a, c) => META_ORDER.indexOf(a) - META_ORDER.indexOf(c));
  if (keys.length) {
    for (const k of keys) {
      let v = b.meta[k];
      lines.push(`- ${k}：${v}`);
    }
    lines.push('');
  }
  // 合并：连续列表项、解答（含解答里的独行公式）
  const ch = b.chunks;
  for (let i = 0; i < ch.length; i++) {
    const c = ch[i];
    if (c.kind === 'li' || c.kind === 'opt') {
      const group = [c.md];
      while (ch[i + 1] && ch[i + 1].kind === c.kind) group.push(ch[++i].md);
      lines.push(group.join('\n'), '');
      continue;
    }
    if (c.kind === 'answer') {
      const parts = [c.md];
      while (ch[i + 1] && (ch[i + 1].kind === 'answer' || (ch[i + 1].kind === 'formula' && ch[i + 2]?.kind === 'answer') || (ch[i + 1].kind === 'formula' && !ch[i + 2]))) parts.push(ch[++i].md);
      const q = [];
      parts.forEach((p, j) => {
        const txt = j === 0 ? `**解答** ${p}` : p;
        if (j > 0) q.push('>');
        q.push(...txt.split('\n').map((l) => (l ? `> ${l}` : '>')));
      });
      lines.push(q.join('\n'), '');
      continue;
    }
    lines.push(c.md, '');
  }
  return lines.join('\n').trimEnd();
}

function slug(s) {
  return s.replace(/[\\/:*?"<>|“”‘’「」『』《》（）()，,。.！!？?；;：:、\s—–-]+/g, '-').replace(/^-+|-+$/g, '');
}

function yamlStr(s) { return /^[\w\u4e00-\u9fff][^:#\n]*$/.test(s) && !/^\d/.test(s) ? s : JSON.stringify(s); }

function writeFile(p, s) { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s.replace(/\n{3,}/g, '\n\n').trimEnd() + '\n', 'utf8'); }

// ── 主流程 ──────────────────────────────────────────────
fs.mkdirSync(OUT, { recursive: true });
for (const e of fs.readdirSync(OUT)) fs.rmSync(path.join(OUT, e), { recursive: true, force: true });
let lessonCount = 0, blockCount = 0;
for (const vol of VOLUMES) {
  const vdir = path.join(SRC, vol.dir);
  const main = fs.readFileSync(path.join(vdir, 'main.typ'), 'utf8');
  const nodes = parseMarkup(main);
  const chapters = [];
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    if (n.t === 'call' && n.name === 'chapter-opener') {
      chapters.push({ number: arg(n, null, 'number').v, digit: arg(n, null, 'digit').v, title: clean(inl(arg(n, null, 'title').v)), sections: arg(n, null, 'sections').items.map((x) => x.value.items.map((y) => (y.value.t === 'str' ? y.value.v : clean(inl(y.value.v))))), files: [] });
    } else if (n.t === 'ident' && n.name === 'include') {
      const m = /"([^"]+)"/.exec(nodes[i + 1]?.v || '');
      if (m && chapters.length && /^ch/.test(m[1])) chapters.at(-1).files.push(m[1]);
    }
  }
  const volOut = path.join(OUT, vol.dir);
  writeFile(path.join(volOut, 'README.md'), [
    '---', `册: ${vol.name}`, `编号: ${vol.id}`, `课标模块: ${vol.module}`, `专色: "${vol.color}"`, '---', '',
    `# 人教版 ${vol.name}`, '', `本册共 ${chapters.length} 章 ${chapters.reduce((a, c) => a + c.files.length, 0)} 节。每节一个文件夹，栏目一个文件，写法见仓库根目录的《内容写法》。`,
  ].join('\n'));

  // 前言
  const front = fs.readFileSync(path.join(vdir, 'front.typ'), 'utf8');
  const pre = /#let preface = \(([\s\S]*?)\n\)/.exec(front);
  if (pre) {
    const paras = [...pre[1].matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => esc(JSON.parse(`"${m[1]}"`)));
    writeFile(path.join(volOut, '前言.md'), ['# 前言', '', ...paras.flatMap((p) => [guardLine(p), ''])].join('\n'));
  }

  for (const ch of chapters) {
    const cdir = path.join(volOut, `ch${ch.digit}-${slug(ch.title)}`);
    writeFile(path.join(cdir, 'README.md'), ['---', `章号: ${ch.digit}`, `标题: ${yamlStr(ch.title)}`, '---', '', `# 第${ch.number}章 ${ch.title}`].join('\n'));
    for (const f of ch.files) {
      const file = path.join(vdir, f);
      // 先探一遍节号做目录名
      const head = fs.readFileSync(file, 'utf8');
      const num = /section-title\(number: "§ ([\d.]+)"\)\[#text\("([^"]*)"\)\]/.exec(head);
      const ldir = path.join(cdir, `${num[1]}-${slug(num[2])}`);
      const L = convertLesson(file, vol, ch, ldir);
      lessonCount++;
      writeFile(path.join(ldir, 'README.md'), ['---', `节号: "${L.number}"`, `标题: ${yamlStr(L.title)}`, '---', '', `# ${L.number} ${L.title}`].join('\n'));
      for (const [k, fname] of Object.entries(COL)) {
        const blocks = L.cols[k];
        if (!blocks.length) continue;
        blockCount += blocks.length;
        const colName = fname.replace(/^\d+-/, '');
        writeFile(path.join(ldir, `${fname}.md`), [`# ${colName}`, '', blocks.map(blockMd).join('\n\n')].join('\n'));
      }
    }
  }

  // 附录：素材检索索引改为自动生成，不迁移
  const app = parseMarkup(fs.readFileSync(path.join(vdir, 'appendix.typ'), 'utf8'));
  const appItems = itemize(app);
  let cur = null, idx = 0;
  const flushApp = () => { if (cur && !/素材检索索引/.test(cur.title)) writeFile(path.join(volOut, '附录', `${String(++idx).padStart(2, '0')}-${slug(cur.title.replace(/^附录[一二三四五六七八九十]+\s*/, ''))}.md`), [`# ${cur.title.replace(/^附录[一二三四五六七八九十]+\s*/, '')}`, '', ...cur.lines].join('\n')); };
  for (const it of appItems) {
    if (it.k === 'p') { cur?.lines.push(guardLine(it.md), ''); continue; }
    const n = it.n;
    if (n.name === 'major') { flushApp(); cur = { title: clean(inl(n.body.flat())), lines: [] }; continue; }
    if (!cur) continue;
    if (n.name === 'minor-label' || n.name === 'minor') cur.lines.push(`## ${stripColon(clean(inl(n.body.flat())))}`, '');
    else if (n.name === 'rule-item' || n.name === 'hanging-item') cur.lines.push(guardLine(clean(inl(n.body.flat()))), '');
    else if (n.name === 'book-table') cur.lines.push(tableMd(n), '');
    else if (n.name === 'align') { const blk = arg(n, 1); const inner = blk?.body?.flat().find((x) => x.name === 'book-table'); if (inner) cur.lines.push(tableMd(inner, { totalMM: parseFloat(arg(blk, null, 'width')?.v) }), ''); }
    else if (n.name === 'display-formula') cur.lines.push(n.body.flat().filter((x) => x.t === 'math').map((x) => `$$\n${tex(x.v)}\n$$`).join('\n'), '');
    else if (!['pagebreak', 'bookmark', 'metadata', 'import'].includes(n.name)) warn(`附录未处理 #${n.name}`);
  }
  flushApp();
}

// 复制图片
for (const c of copied) {
  fs.mkdirSync(path.dirname(c.dst), { recursive: true });
  if (c.convert) { c.pending = true; continue; }
  fs.copyFileSync(c.src, c.dst);
}
const conv = copied.filter((c) => c.pending);
fs.writeFileSync(path.join(ROOT, 'tools/migrate/tiff-convert.json'), JSON.stringify(conv.map((c) => [c.src, c.dst]), null, 1));

fs.writeFileSync(path.join(ROOT, 'tools/migrate/warnings.txt'), warnings.join('\n'), 'utf8');
console.log(`节 ${lessonCount}，块 ${blockCount}，图 ${copied.length}（待转 TIFF ${conv.length}），警告 ${warnings.length}`);
