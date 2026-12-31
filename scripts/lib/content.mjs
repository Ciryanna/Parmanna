// 读取 content/ 下的全部内容，得到一棵统一的数据树：书 → 册 → 章 → 节 → 栏目 → 资源块。
// 数字版（Typst）和网站都从这棵树出发。
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkFrontmatter from 'remark-frontmatter';
import { splitSubs } from './subblocks.mjs';

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../..');
const md = unified().use(remarkParse).use(remarkGfm).use(remarkMath).use(remarkFrontmatter, ['yaml']);

export function parseMd(src) { return md.parse(src); }

export function readYaml(p) { return YAML.parse(fs.readFileSync(p, 'utf8')); }

function frontmatter(tree) {
  const fm = tree.children.find((n) => n.type === 'yaml');
  return fm ? YAML.parse(fm.value) || {} : {};
}

const numSort = (a, b) => {
  const pa = a.split(/[^\d]+/).filter(Boolean).map(Number), pb = b.split(/[^\d]+/).filter(Boolean).map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) { const d = (pa[i] ?? -1) - (pb[i] ?? -1); if (d) return d; }
  return a.localeCompare(b);
};
const dirs = (p) => fs.readdirSync(p, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);

// 公式的纯文字近似：\frac{a}{b} → a/b，\theta → θ，去掉 \mathrm{} 之类的外壳（搜索、摘要用）
const GREEK = { alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', varepsilon: 'ε', epsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ', lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', varphi: 'φ', phi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω', Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Pi: 'Π', Sigma: 'Σ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω', times: '×', cdot: '·', div: '÷', pm: '±', approx: '≈', neq: '≠', leq: '≤', geq: '≥', propto: '∝', infty: '∞', rightarrow: '→', Rightarrow: '⇒', circ: '°', angle: '∠', perp: '⊥', parallel: '∥', hbar: 'ħ', ldots: '…', cdots: '⋯', Delta_: 'Δ' };
export function texPlain(s) {
  let t = s;
  for (let i = 0; i < 4; i++) {
    t = t.replace(/\\(mathrm|mathit|text|boldsymbol|vec|overline|operatorname)\{([^{}]*)\}/g, '$2')
      .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)').replace(/\\sqrt\{([^{}]*)\}/g, '√($1)');
  }
  t = t.replace(/\\left|\\right/g, '')
    .replace(/\\([A-Za-z]+)/g, (m, w) => GREEK[w] ?? (/^(sin|cos|tan|cot|ln|lg|log|max|min|exp|lim)$/.test(w) ? w : ''))
    .replace(/\\[,;:! ]/g, ' ').replace(/[{}]/g, '').replace(/\^\s*°/g, '°').replace(/\s+/g, ' ');
  return t.trim();
}

// 纯文字（搜索、摘要用）
export function plain(node) {
  if (!node) return '';
  if (node.type === 'text' || node.type === 'inlineCode') return node.value;
  if (node.type === 'inlineMath' || node.type === 'math') return texPlain(node.value);
  if (node.type === 'html') return '';
  if (node.type === 'break') return ' ';
  if (node.children) return node.children.map(plain).join(node.type === 'paragraph' || node.type === 'listItem' ? '' : node.type === 'root' ? '\n' : '');
  return '';
}
function plainBlock(nodes) {
  return nodes.map((n) => plain(n)).join('\n').replace(/[ \t]+/g, ' ').trim();
}

// 资源块的信息行：标题下第一个列表里形如“键：值”的项
function takeMeta(nodes, metaKeys, problems, where) {
  const first = nodes[0];
  if (!first || first.type !== 'list' || first.ordered) return { meta: {}, rest: nodes };
  const meta = {};
  const items = first.children.map((li) => {
    const p = li.children[0];
    if (!p || p.type !== 'paragraph') return null;
    const t = p.children[0];
    if (!t || t.type !== 'text') return null;
    const m = /^([^：:\s]{1,6})[：:]\s*/.exec(t.value);
    if (!m || !metaKeys.has(m[1])) return null;
    return { key: m[1], p, m };
  });
  if (items.some((x) => !x)) return { meta: {}, rest: nodes };
  for (const { key, p, m } of items) {
    const kids = structuredClone(p.children);
    kids[0].value = kids[0].value.slice(m[0].length);
    if (!kids[0].value) kids.shift();
    const val = { nodes: kids, text: kids.map(plain).join('').trim() };
    if (key === '链接') {
      const link = kids.find((k) => k.type === 'link');
      if (link) { val.url = link.url; val.label = plain(link).trim(); }
      else if (/^https?:\/\//.test(val.text)) { val.url = val.text; val.label = val.text; }
      else problems.push(`${where}：“链接”应写成 [说明](网址)`);
      if (val.url) val.kind = /search\.bilibili\.com|bing\.com\/search|baidu\.com\/s\?|\/search\?/.test(val.url) ? 'search' : 'direct';
    }
    meta[key] = val;
  }
  return { meta, rest: nodes.slice(1) };
}

function splitBlocks(tree, metaKeys, problems, where) {
  const kids = tree.children.filter((n) => n.type !== 'yaml');
  let colTitle = null;
  const blocks = [];
  let cur = null;
  for (const n of kids) {
    if (n.type === 'heading' && n.depth === 1) { colTitle = plain(n); continue; }
    if (n.type === 'heading' && n.depth === 2) {
      cur = { title: plain(n).trim(), titleNodes: n.children, nodes: [], span: [n.position.start.offset, n.position.end.offset] };
      blocks.push(cur);
      continue;
    }
    if (!cur) { cur = { title: null, titleNodes: null, nodes: [], span: [n.position.start.offset, n.position.end.offset] }; blocks.push(cur); }
    cur.nodes.push(n);
    cur.span[1] = n.position.end.offset;
  }
  for (const b of blocks) {
    const { meta, rest } = takeMeta(b.nodes, metaKeys, problems, `${where}「${b.title ?? '（无标题）'}」`);
    b.meta = meta;
    b.nodes = rest;
    b.text = plainBlock(rest);
    // 搜索用：信息行（类型、环节、链接说明……）也算进去
    b.searchText = [...Object.values(meta).map((v) => v.text), b.text].join(' ');
  }
  return { colTitle, blocks: blocks.filter((b) => b.title || b.nodes.length) };
}

export function loadBook({ strict = false } = {}) {
  const book = readYaml(path.join(ROOT, 'book.yml'));
  const schema = readYaml(path.join(ROOT, 'schema/columns.yml'));
  const metaKeys = new Set(Object.keys(schema.信息行));
  const columns = schema.栏目.map((c) => ({ ...c, file: `${c.序号}-${c.名称}.md` }));
  const colByFile = new Map(columns.map((c) => [c.file, c]));
  const problems = [];
  const out = {
    title: book.书名, subtitle: book.副题, author: book.编著, typesetter: book.排版, version: book.版本, sign: book.前言落款,
    basis: book.依据, columns, volumes: [],
    // 在 GitHub Actions 里由工作流填入实际的 Pages 地址和仓库地址
    url: process.env.SITE_URL || book.网址,
    repo: process.env.GITHUB_REPOSITORY ? `${process.env.GITHUB_SERVER_URL || 'https://github.com'}/${process.env.GITHUB_REPOSITORY}` : book.仓库,
    feedbackApi: (process.env.FEEDBACK_API ?? book.反馈接口 ?? '').replace(/\/+$/, ''),
    turnstileSiteKey: (process.env.TURNSTILE_SITE_KEY ?? book.Turnstile公钥 ?? '').trim(),
    filing: {
      icp: String(book.备案?.ICP ?? '').trim(),
      mps: String(book.备案?.公安 ?? '').trim(),
    },
  };
  for (const v of book.分册) {
    const vdir = path.join(ROOT, 'content', v.目录);
    if (!fs.existsSync(vdir)) { problems.push(`缺少分册目录 content/${v.目录}`); continue; }
    const vfm = frontmatter(parseMd(fs.readFileSync(path.join(vdir, 'README.md'), 'utf8')));
    const vol = { id: v.编号, dir: v.目录, name: v.名称, color: v.专色, module: vfm.课标模块 || '', chapters: [], appendix: [], preface: null };
    const pre = path.join(vdir, '前言.md');
    if (fs.existsSync(pre)) vol.preface = parseMd(fs.readFileSync(pre, 'utf8'));
    const appDir = path.join(vdir, '附录');
    if (fs.existsSync(appDir)) {
      for (const f of fs.readdirSync(appDir).filter((f) => f.endsWith('.md')).sort(numSort)) {
        const tree = parseMd(fs.readFileSync(path.join(appDir, f), 'utf8'));
        const h1 = tree.children.find((n) => n.type === 'heading' && n.depth === 1);
        vol.appendix.push({ title: h1 ? plain(h1) : f.replace(/\.md$/, ''), tree, file: `content/${v.目录}/附录/${f}` });
      }
    }
    for (const cname of dirs(vdir).filter((d) => /^ch\d+/.test(d)).sort(numSort)) {
      const cdir = path.join(vdir, cname);
      const cfm = frontmatter(parseMd(fs.readFileSync(path.join(cdir, 'README.md'), 'utf8')));
      const chap = { digit: String(cfm.章号 ?? cname.match(/^ch(\d+)/)[1]), title: cfm.标题 || cname.replace(/^ch\d+-/, ''), lessons: [] };
      for (const lname of dirs(cdir).filter((d) => /^\d+\.\d+/.test(d)).sort(numSort)) {
        const ldir = path.join(cdir, lname);
        const rel = path.relative(ROOT, ldir).split(path.sep).join('/');
        const readme = path.join(ldir, 'README.md');
        const lfm = fs.existsSync(readme) ? frontmatter(parseMd(fs.readFileSync(readme, 'utf8'))) : {};
        const number = String(lfm.节号 ?? lname.match(/^[\d.]+/)[0]);
        const lesson = {
          vol: vol.id, number, title: lfm.标题 || lname.replace(/^[\d.]+-/, ''), dir: rel,
          id: `${vol.id}-${number.replace(/\./g, '-')}`, keywords: lfm.关键词 || [], columns: [],
        };
        const files = fs.readdirSync(ldir).filter((f) => f.endsWith('.md') && f !== 'README.md');
        for (const f of files) if (!colByFile.has(f)) problems.push(`${rel}/${f}：文件名不在栏目表里（schema/columns.yml）`);
        for (const col of columns) {
          const fp = path.join(ldir, col.file);
          if (!fs.existsSync(fp)) continue;
          const src = fs.readFileSync(fp, 'utf8');
          const tree = parseMd(src);
          const { blocks } = splitBlocks(tree, metaKeys, problems, `${rel}/${col.file}`);
          blocks.forEach((b, i) => {
            b.id = `${lesson.id}-${col.编号}-${i + 1}`;
            b.col = col.编号;
            b.md = src.slice(b.span[0], b.span[1]); // 原文，资源篮导出 Markdown 用
            // 小块：大块里面还能单独选用的小单元（规则见 subblocks.mjs）；每个小块的编号是“大块编号-序号”
            const mode = columns.find((x) => x.编号 === col.编号)?.细分;
            b.subs = mode ? splitSubs(mode, b, src, plain) : [];
            b.subs.forEach((s, j) => { s.id = `${b.id}-${j + 1}`; s.parent = b.id; s.col = col.编号; s.meta = {}; s.searchText = s.text; });
          });
          lesson.columns.push({ id: col.编号, name: col.名称, resource: !!col.资源, file: `${rel}/${col.file}`, blocks });
        }
        // 图片存在性
        for (const c of lesson.columns) for (const b of c.blocks) walk(b.nodes, (n) => {
          if (n.type === 'image' && !/^https?:/.test(n.url) && !fs.existsSync(path.join(ldir, decodeURI(n.url)))) problems.push(`${c.file}：找不到图片 ${n.url}`);
        });
        chap.lessons.push(lesson);
      }
      vol.chapters.push(chap);
    }
    out.volumes.push(vol);
  }
  out.problems = problems;
  if (strict && problems.length) throw new Error(problems.join('\n'));
  return out;
}

export function walk(nodes, fn) {
  for (const n of nodes || []) { fn(n); if (n.children) walk(n.children, fn); }
}

export function allLessons(book) {
  return book.volumes.flatMap((v) => v.chapters.flatMap((c) => c.lessons.map((l) => ({ vol: v, chap: c, lesson: l }))));
}
