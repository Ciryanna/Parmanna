// Markdown 语法树 → 网页 HTML。组件和第一版书稿一一对应（环节条、问题链、重难点标签……），
// 样式在 site/assets/site.css。公式在构建时用 KaTeX 渲染好，网页上不跑脚本也能看。
import fs from 'node:fs';
import path from 'node:path';
import katex from 'katex';
import { plain, ROOT } from './content.mjs';

const sizeCache = new Map();
let unverifiedCache = null;

function loadUnverifiedImages() {
  if (unverifiedCache) return unverifiedCache;
  const set = new Set();
  const listFile = path.join(ROOT, 'content', '图片来源待核.md');
  if (fs.existsSync(listFile)) {
    const contentDir = path.join(ROOT, 'content');
    const src = fs.readFileSync(listFile, 'utf8');
    for (const m of src.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
      const target = m[1].trim();
      if (/^(?:https?:|#)/.test(target)) continue;
      const resolved = path.resolve(contentDir, decodeURI(target));
      const rel = path.relative(ROOT, resolved).split(path.sep).join('/');
      if (rel.startsWith('content/')) set.add(rel);
    }
  }
  unverifiedCache = set;
  return set;
}
function imageSize(file) {
  if (sizeCache.has(file)) return sizeCache.get(file);
  let res = null;
  if (fs.existsSync(file)) {
    const ext = path.extname(file).toLowerCase();
    if (ext === '.svg') {
      const head = fs.readFileSync(file, 'utf8').slice(0, 2000);
      const tag = head.match(/<svg\b[^>]*>/i)?.[0] || '';
      const vb = tag.match(/viewBox\s*=\s*["']\s*[\d.-]+[\s,]+[\d.-]+[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
      if (vb) res = { w: Math.round(+vb[1]), h: Math.round(+vb[2]) };
      else {
        const w = tag.match(/\bwidth\s*=\s*["']([\d.]+)/i);
        const h = tag.match(/\bheight\s*=\s*["']([\d.]+)/i);
        if (w && h) res = { w: Math.round(+w[1]), h: Math.round(+h[1]) };
      }
    } else {
      const buf = fs.readFileSync(file);
      if (ext === '.png' && buf.length >= 24 && buf.toString('ascii', 1, 4) === 'PNG') {
        res = { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
      } else if ((ext === '.jpg' || ext === '.jpeg') && buf.length > 4 && buf[0] === 0xff && buf[1] === 0xd8) {
        let i = 2;
        while (i + 9 < buf.length) {
          if (buf[i] !== 0xff) { i++; continue; }
          while (buf[i] === 0xff) i++;
          const marker = buf[i++];
          if (marker === 0xd9 || marker === 0xda) break;
          const len = buf.readUInt16BE(i);
          if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
            res = { h: buf.readUInt16BE(i + 3), w: buf.readUInt16BE(i + 5) };
            break;
          }
          i += len;
        }
      }
    }
  }
  sizeCache.set(file, res);
  return res;
}

export const escHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const mathErrors = [];
export function katexErrors() { return mathErrors; }
function tex(src, display) {
  try {
    return katex.renderToString(src, { displayMode: display, throwOnError: true, strict: 'ignore', output: 'html' });
  } catch (e) {
    mathErrors.push(`${src}：${e.message}`);
    return `<code class="tex-error">${escHtml(src)}</code>`;
  }
}

export const stripLead = (nodes, re) => {
  if (nodes[0]?.type !== 'text') return nodes;
  return [{ ...nodes[0], value: nodes[0].value.replace(re, '') }, ...nodes.slice(1)];
};

export function makeHtmlRenderer({ counters = { fig: 0, tbl: 0 }, baseDir = null, repoUrl = '' } = {}) {
  const dimOf = (url) => (baseDir && url && !/^https?:/.test(url) ? imageSize(path.join(ROOT, baseDir, decodeURI(url))) : null);
  const isUnverified = (url) => {
    if (!baseDir || !url || /^https?:/.test(url)) return false;
    const rel = path.relative(ROOT, path.join(ROOT, baseDir, decodeURI(url))).split(path.sep).join('/');
    return loadUnverifiedImages().has(rel);
  };
  const figureCodeInfo = (url) => {
    if (!baseDir || !url || /^https?:/.test(url)) return null;
    const rawRel = decodeURI(url);
    const pyRel = rawRel.replace(/\.[^.\/]+$/, '.py');
    if (pyRel === rawRel || !fs.existsSync(path.join(ROOT, baseDir, pyRel))) return null;
    const normalized = pyRel.split(path.sep).join('/');
    return {
      pyRel: normalized,
      fileName: path.basename(normalized),
      ghUrl: repoUrl ? `${repoUrl}/blob/main/${encodeURI(`${baseDir}/${normalized}`)}` : '',
    };
  };
  function inline(nodes) {
    let out = '';
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (n.type === 'html') {
        const m = /^<(\/?)(sup|sub|strong|em|br)\s*\/?>$/i.exec(n.value.trim());
        if (m) out += m[2].toLowerCase() === 'br' ? '<br>' : `<${m[1]}${m[2].toLowerCase()}>`;
        continue;
      }
      // “**情境导入**：”的冒号并进段首提示里
      if (n.type === 'strong' && nodes[i + 1]?.type === 'text' && /^[：:]/.test(nodes[i + 1].value)) {
        out += `<strong>${inline(n.children)}${escHtml(nodes[i + 1].value[0])}</strong>${escHtml(nodes[i + 1].value.slice(1))}`;
        i++;
        continue;
      }
      out += inline1(n);
    }
    return out;
  }
  function inline1(n) {
    switch (n.type) {
      case 'text': return escHtml(n.value);
      case 'strong': return `<strong>${inline(n.children)}</strong>`;
      case 'emphasis': return `<em>${inline(n.children)}</em>`;
      case 'delete': return `<del>${inline(n.children)}</del>`;
      case 'inlineMath': return tex(n.value, false);
      case 'inlineCode': return `<code>${escHtml(n.value)}</code>`;
      case 'break': return '<br>';
      case 'link': {
        const ext = /^https?:/.test(n.url);
        return `<a href="${escHtml(n.url)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${inline(n.children)}</a>`;
      }
      case 'image': {
        const sz = dimOf(n.url);
        const wh = sz ? ` width="${sz.w}" height="${sz.h}"` : '';
        return `<img src="${escHtml(n.url)}" alt="${escHtml(n.alt || '')}"${wh} loading="lazy" decoding="async">`;
      }
      default: return n.children ? inline(n.children) : '';
    }
  }

  const isFigure = (p) => p.type === 'paragraph' && p.children.find((k) => !(k.type === 'text' && !k.value.trim()))?.type === 'image';
  const isTableCaption = (p) => p.type === 'paragraph' && p.children[0]?.type === 'text' && /^表[：:]/.test(p.children[0].value);

  function figure(p) {
    const kids = p.children;
    const img = kids.find((k) => k.type === 'image');
    let rest = kids.slice(kids.indexOf(img) + 1);
    while (rest.length && (rest[0].type === 'break' || (rest[0].type === 'text' && !rest[0].value.trim()))) rest = rest.slice(1);
    rest = stripLead(rest, /^\s*\n?\s*图[：:]\s*/);
    const width = /^\d+%$/.test(img.title || '') ? img.title : '75%';
    const sz = dimOf(img.url);
    const wh = sz ? ` width="${sz.w}" height="${sz.h}"` : '';
    const ar = sz ? `;--ar:${sz.w}/${sz.h}` : '';
    const n = ++counters.fig;
    const code = figureCodeInfo(img.url);
    const figPlain = plain({ type: 'paragraph', children: rest }).replace(/\s+/g, ' ').trim();
    const figTitle = figPlain ? `图 ${n}：${figPlain.slice(0, 48)}${figPlain.length > 48 ? '…' : ''}` : `图 ${n}`;
    const codeAttrs = code
      ? ` data-fig-code="${escHtml(code.pyRel)}" data-fig-code-name="${escHtml(code.fileName)}" data-fig-title="${escHtml(figTitle)}"${code.ghUrl ? ` data-fig-code-gh="${escHtml(code.ghUrl)}"` : ''}`
      : '';
    const codeBtn = code
      ? `<button type="button" class="fig-code-btn no-print" data-fig-code-open title="悬停图片或点击查看 Python 绘图代码">&lt;/&gt; Python</button>`
      : '';
    const tip = '该图片来源尚未核实，暂不在 CC BY-NC-SA 4.0 授权范围内，请勿单独转载；点此查看核查清单或协助替换';
    const badge = isUnverified(img.url)
      ? (repoUrl
        ? `<a class="fig-unverified" href="${escHtml(repoUrl)}/blob/main/${encodeURI('content/图片来源待核.md')}" target="_blank" rel="noopener" title="${tip}">来源待核</a>`
        : `<span class="fig-unverified" title="${tip}">来源待核</span>`)
      : '';
    return `<figure class="fig${code ? ' fig--has-code' : ''}"${codeAttrs}><span class="fig-frame" style="width:${width}${ar}"><img src="${escHtml(img.url)}" alt="${escHtml(img.alt || '')}"${wh} loading="lazy" decoding="async" onload="this.parentNode.classList.add('is-loaded')" onerror="this.parentNode.classList.add('is-error')"></span><figcaption><b>图 ${n}</b>${inline(rest).trim()}${codeBtn}${badge}</figcaption></figure>`;
  }

  function table(t, caption) {
    const [head, ...body] = t.children;
    const cap = caption
      ? `<caption><b>表 ${++counters.tbl}</b>${inline(stripLead(caption.children, /^表[：:]\s*/))}</caption>`
      : '';
    const al = t.align || [];
    // 默认对齐和书里一样：首列居中，其余靠左
    const cls = (i) => (al.some(Boolean) ? al[i] : i === 0 ? 'center' : null) === 'center' ? ' class="c"' : '';
    const row = (r, tag) => `<tr>${r.children.map((c, i) => `<${tag}${tag === 'td' ? cls(i) : ''}>${inline(c.children)}</${tag}>`).join('')}</tr>`;
    return `<div class="tbl-wrap"><table class="tbl">${cap}<thead>${row(head, 'th')}</thead><tbody>${body.map((r) => row(r, 'td')).join('')}</tbody></table></div>`;
  }

  const isOptionList = (l) => !l.ordered && l.children.length > 1 && l.children.every((li) => /^\s*([A-H][.．、]|（\d+）|\(\d+\))/.test(plain(li)));

  function blocks(nodes) {
    const out = [];
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (isTableCaption(n)) {
        let j = i + 1;
        while (nodes[j]?.type === 'html') j++;
        if (nodes[j]?.type === 'table') { out.push(table(nodes[j], n)); i = j; continue; }
      }
      out.push(block(n));
    }
    return out.join('\n');
  }

  function block(n) {
    switch (n.type) {
      case 'paragraph': return isFigure(n) ? figure(n) : `<p>${inline(n.children)}</p>`;
      case 'heading': {
        const t = /^任务\s*([0-9一二三四五六七八九十]+)\s*[：:]?/.exec(plain(n));
        if (t) return `<h4 class="task"><span class="k">探究任务 ${escHtml(t[1])}：</span>${inline(stripLead(n.children, /^任务\s*[0-9一二三四五六七八九十]+\s*[：:]?\s*/))}</h4>`;
        return `<h4 class="label">${inline(n.children)}</h4>`;
      }
      case 'math': return `<div class="math-block">${tex(n.value, true)}</div>`;
      case 'list': {
        const items = n.children.map((li) => `<li>${listItem(li)}</li>`).join('');
        if (isOptionList(n)) return `<ul class="options">${items}</ul>`;
        return n.ordered ? `<ol class="hang"${n.start && n.start !== 1 ? ` start="${n.start}"` : ''}>${items}</ol>` : `<ul class="hang">${items}</ul>`;
      }
      case 'blockquote': return quote(n);
      case 'table': return table(n, null);
      case 'thematicBreak': return '<hr>';
      case 'code': return `<pre><code>${escHtml(n.value)}</code></pre>`;
      case 'html': return '';
      default: return n.children ? blocks(n.children) : '';
    }
  }
  // 列表项只有一段时不包 <p>，紧凑一些
  function listItem(li) {
    if (li.children.length === 1 && li.children[0].type === 'paragraph') return inline(li.children[0].children);
    return blocks(li.children);
  }

  function quote(q) {
    const first = q.children[0];
    let kind = null, rest = q.children;
    if (first?.type === 'paragraph' && first.children[0]?.type === 'strong') {
      kind = plain(first.children[0]).trim().replace(/[：:]$/, '');
      const remain = stripLead(first.children.slice(1), /^[\s：:]+/);
      rest = [...(remain.some((r) => r.type !== 'text' || r.value.trim()) ? [{ ...first, children: remain }] : []), ...q.children.slice(1)];
    }
    if (!kind) return `<blockquote>${blocks(q.children)}</blockquote>`;
    const list = rest.length === 1 && rest[0].type === 'list' && rest[0].ordered ? rest[0] : null;
    if (/问题/.test(kind) && list) return qchain(kind, list);
    if (kind === '解答') return `<div class="answer">${blocks(rest)}</div>`;
    const cls = kind === '对标重难点' ? 'tagline tagline--target' : 'tagline';
    return `<div class="${cls}"><span class="chip chip--line">${escHtml(kind)}</span><div class="tagline-body">${blocks(rest)}</div></div>`;
  }
  function qchain(kind, list) {
    return `<div class="qbox"><div class="qbox-t"><span class="ask" aria-hidden="true">?</span>${escHtml(kind)}</div><ol class="qchain">${list.children.map((li) => `<li><div>${listItem(li)}</div></li>`).join('')}</ol></div>`;
  }

  return { inline, blocks, qchain, listItem };
}
