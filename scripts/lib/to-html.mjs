// Markdown 语法树 → 网页 HTML。公式在构建时用 KaTeX 渲染好，网页上不跑脚本也能看。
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
    if (rest[0]?.type === 'text') rest = [{ ...rest[0], value: rest[0].value.replace(/^\s*\n?\s*图[：:]\s*/, '') }, ...rest.slice(1)];
    const width = /^\d+%$/.test(img.title || '') ? img.title : '80%';
    const n = ++counters.fig;
    return `<figure class="fig"><img src="${escHtml(img.url)}" alt="${escHtml(img.alt || '')}" loading="lazy" style="width:${width}"><figcaption><b>图 ${n}</b>${inline(rest).trim()}</figcaption></figure>`;
  }

  function table(t, caption) {
    const [head, ...body] = t.children;
    const cap = caption
      ? `<caption><b>表 ${++counters.tbl}</b>${inline([{ ...caption.children[0], value: caption.children[0].value.replace(/^表[：:]\s*/, '') }, ...caption.children.slice(1)])}</caption>`
      : '';
    const row = (r, tag) => `<tr>${r.children.map((c) => `<${tag}>${inline(c.children)}</${tag}>`).join('')}</tr>`;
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
      case 'heading': { const h = Math.min(6, n.depth + 2); return `<h${h}>${inline(n.children)}</h${h}>`; }
      case 'math': return `<div class="math-block">${tex(n.value, true)}</div>`;
      case 'list': {
        const items = n.children.map((li) => `<li>${listItem(li)}</li>`).join('');
        if (isOptionList(n)) return `<ul class="options">${items}</ul>`;
        return n.ordered ? `<ol${n.start && n.start !== 1 ? ` start="${n.start}"` : ''}>${items}</ol>` : `<ul>${items}</ul>`;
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
      const remain = first.children.slice(1);
      if (remain[0]?.type === 'text') remain[0] = { ...remain[0], value: remain[0].value.replace(/^[\s：:]+/, '') };
      rest = [...(remain.some((r) => r.type !== 'text' || r.value.trim()) ? [{ ...first, children: remain }] : []), ...q.children.slice(1)];
    }
    if (!kind) return `<blockquote>${blocks(q.children)}</blockquote>`;
    const list = rest.length === 1 && rest[0].type === 'list' && rest[0].ordered ? rest[0] : null;
    if (/问题/.test(kind) && list) return qchain(kind, list);
    const cls = { 设计意图: 'intent', 解答: 'answer', 对标重难点: 'target' }[kind] || 'note';
    return `<div class="callout callout--${cls}"><div class="callout-k">${escHtml(kind)}</div>${blocks(rest)}</div>`;
  }
  function qchain(kind, list) {
    return `<div class="callout callout--q"><div class="callout-k">${escHtml(kind)}</div><ol class="qchain">${list.children.map((li) => `<li>${listItem(li)}</li>`).join('')}</ol></div>`;
  }

  return { inline, blocks, qchain };
}
