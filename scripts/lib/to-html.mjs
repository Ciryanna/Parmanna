// Markdown 语法树 → 网页 HTML。组件和第一版书稿一一对应（环节条、问题链、重难点标签……），
// 样式在 site/assets/site.css。公式在构建时用 KaTeX 渲染好，网页上不跑脚本也能看。
import katex from 'katex';
import { plain } from './content.mjs';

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

export function makeHtmlRenderer({ counters = { fig: 0, tbl: 0 } } = {}) {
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
      case 'image': return `<img src="${escHtml(n.url)}" alt="${escHtml(n.alt || '')}" loading="lazy">`;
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
    const n = ++counters.fig;
    return `<figure class="fig"><img src="${escHtml(img.url)}" alt="${escHtml(img.alt || '')}" loading="lazy" style="width:${width}"><figcaption><b>图 ${n}</b>${inline(rest).trim()}</figcaption></figure>`;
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
