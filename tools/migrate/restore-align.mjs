import fs from 'node:fs'; import path from 'node:path';
const files = []; (function w(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? w(p) : p.endsWith('.md') && files.push(p); } })('content');
const count = { prior: 0, left: 0, all: 0 };
for (const f of files) {
  const L = fs.readFileSync(f, 'utf8').split('\n'); let hit = false;
  for (let i = 0; i + 1 < L.length; i++) {
    const sep = L[i + 1];
    if (!L[i].startsWith('|') || !/^\|( --- \|)+\r?$|^\|(\s*---\s*\|)+\s*$/.test(sep)) continue;
    const n = sep.split('|').length - 2;
    const widths = /列宽 ([\d.\s]+)/.exec(L[i - 1] || '')?.[1].trim().split(/\s+/).map(Number);
    const total = widths?.reduce((a, b) => a + b, 0);
    let al = null;
    if (/^\| 来源 \| 内容 \| 与本节的具体衔接点 \|/.test(L[i])) { al = [':---:', ':---', ':---:']; count.prior++; }
    else if (widths && widths.join(',') === '24,52,50') { al = Array(n).fill(':---'); count.left++; }
    else if (/无线电波.*微波/.test(L[i])) { al = Array(n).fill(':---:'); count.all++; }
    if (al && al.length === n) { L[i + 1] = `| ${al.join(' | ')} |`; hit = true; }
  }
  if (hit) fs.writeFileSync(f, L.join('\n'));
}
console.log(count);
