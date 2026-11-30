// 生成数字版的 Typst 源文件并编译成 PDF。
//   node scripts/build-typst.mjs            六册 + 每节单独一份
//   node scripts/build-typst.mjs b1         只出必修一（整册）
//   node scripts/build-typst.mjs b1-1-1     只出一节
//   --no-compile                             只生成 .typ，不编译
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import { loadBook, ROOT } from './lib/content.mjs';
import { makeRenderer, renderColumn, tstr, escText } from './lib/to-typst.mjs';

const args = process.argv.slice(2);
const noCompile = args.includes('--no-compile');
const only = args.filter((a) => !a.startsWith('--'));
const OUT = path.join(ROOT, 'build/typst');
const PDF = path.join(ROOT, 'dist/pdf');
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(PDF, { recursive: true });

const book = loadBook();
if (book.problems.length) { console.error(book.problems.join('\n')); process.exit(1); }
const colMeta = Object.fromEntries(book.columns.map((c) => [c.编号, c]));
const today = new Date().toISOString().slice(0, 10);
const cn = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
const site = book.url.replace(/\/$/, '');

function lessonTypst(vol, lesson) {
  const parts = ['#import "/typst/digital.typ": *', `#lesson(${tstr(lesson.number)}, [${escText(lesson.title)}], url: ${tstr(`${site}/${vol.id}/${lesson.number.replace(/\./g, '-')}/`)})`,
    '#fig-counter.update(0)', '#tbl-counter.update(0)'];
  for (const col of lesson.columns) {
    const R = makeRenderer({ lessonDir: lesson.dir, colId: col.id });
    parts.push(renderColumn(col, colMeta[col.id], R));
  }
  return parts.join('\n\n') + '\n';
}

function header(vol, { single = false } = {}) {
  return `#import "/typst/digital.typ": *
#show: book.with(title: ${tstr(book.title)}, subtitle: ${tstr(book.subtitle)}, volume: ${tstr(`人教版${vol.name}`)}, color: rgb(${tstr(vol.color)}), author: ${tstr(book.author)}, typesetter: ${tstr(book.typesetter)}, version: ${tstr(book.version)})
`;
}

function volumeTypst(vol) {
  const s = [header(vol)];
  s.push(`#cover(title: ${tstr(book.title)}, subtitle: ${tstr(book.subtitle)}, volume: ${tstr(`人教版　${vol.name}`)}, author: ${tstr(book.author)}, typesetter: ${tstr(book.typesetter)}, version: ${tstr(book.version)}, date: ${tstr(today)})`);
  // 版权页
  s.push(`#page(header: none, footer: none, align(bottom, block(width: 100%, {
  set par(first-line-indent: 0pt, justify: false)
  set text(size: small-size)
  [${book.title} · 人教版${vol.name}（数字版 ${book.version}）#linebreak()编著：${book.author}　排版：${book.typesetter}#linebreak()依据：${book.basis.课标}；${book.basis.教材}#linebreak()本书由 GitHub 仓库自动排版生成：#link(${tstr(book.repo)})[${book.repo.replace(/^https?:\/\//, '')}]#linebreak()在线版：#link(${tstr(site + '/')})[${site.replace(/^https?:\/\//, '')}]#linebreak()文字内容按 #link("https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans")[CC BY-NC-SA 4.0] 授权；第三方图片版权归原权利人。#linebreak()生成日期：${today}]
})))`);
  if (vol.preface) {
    const R = makeRenderer({ lessonDir: vol.dir });
    s.push(`#page(header: none)[
#with-accent(a => text(font: fonts.song, size: zh(2), weight: 700, "前　言"))
#v(1.2em)

${R.blocks(vol.preface.children.filter((n) => !(n.type === 'heading' && n.depth === 1)))}

#v(1em)
#align(right)[${book.author}]
]`);
  }
  s.push('#contents()');
  s.push('#counter(page).update(1)');
  for (const ch of vol.chapters) {
    s.push(`#chap(${tstr(`第${cn[+ch.digit] || ch.digit}章`)}, [${escText(ch.title)}])`);
    for (const l of ch.lessons) s.push(`#include ${tstr(`${vol.id}/${l.number}.typ`)}`);
  }
  // 附录：迁移来的几篇 + 自动生成的素材索引
  if (vol.appendix.length) {
    s.push(`#chap("", [附录])`);
    vol.appendix.forEach((a, i) => {
      const R = makeRenderer({ lessonDir: path.dirname(a.file) });
      s.push(`#column(${tstr(String(i + 1).padStart(2, '0'))}, ${tstr(a.title)})`);
      s.push(R.blocks(a.tree.children.filter((n) => !(n.type === 'heading' && n.depth === 1)).map((n) => (n.type === 'heading' && n.depth === 2 ? { ...n, depth: 2 } : n))));
    });
  }
  const rows = [];
  for (const ch of vol.chapters) for (const l of ch.lessons) for (const c of l.columns.filter((c) => c.resource)) for (const b of c.blocks) {
    const link = b.meta.链接;
    const R = makeRenderer({ lessonDir: l.dir });
    rows.push(`([${l.number}], [${R.inline(b.titleNodes || [])}], [${b.meta.类型 ? R.inline(b.meta.类型.nodes) : ''}], [${link?.url ? `#link(${tstr(link.url)})[${link.kind === 'search' ? '检索：' : ''}${(link.label || '').replace(/^B\s*站检索/, 'B 站').replace(/[\\#$*_\[\]<>@~`]/g, (c) => '\\' + c)}]` : b.meta.获取 ? R.inline(b.meta.获取.nodes) : ''}])`);
  }
  s.push(`#column(${tstr(String(vol.appendix.length + 1).padStart(2, '0'))}, "素材索引")`);
  s.push('本索引由各节“实验与科普素材”栏目自动汇总。标“检索”的是检索页链接，欢迎在仓库里补上直达链接。');
  s.push(`#index-table((${rows.join(',\n')},))`);
  return s.join('\n\n') + '\n';
}

function compile(input, output) {
  const fontPath = path.join(ROOT, '.fonts');
  const a = ['compile', '--root', ROOT, '--font-path', fontPath, input, output];
  a.splice(1, 0, '--ignore-system-fonts'); // 只用 .fonts/ 里的字体，本地与 CI 一致
  try { execFileSync('typst', a, { stdio: ['ignore', 'inherit', 'inherit'] }); }
  catch { console.error(`编译失败：${path.relative(ROOT, input)}`); process.exitCode = 1; return false; }
  return true;
}

const jobs = [];
for (const vol of book.volumes) {
  const vdir = path.join(OUT, vol.id);
  fs.mkdirSync(vdir, { recursive: true });
  for (const ch of vol.chapters) for (const l of ch.lessons) {
    fs.writeFileSync(path.join(vdir, `${l.number}.typ`), lessonTypst(vol, l));
    // 单节 PDF 的入口
    fs.writeFileSync(path.join(vdir, `${l.number}.main.typ`), header(vol) + `\n#include ${tstr(`${l.number}.typ`)}\n`);
    if (!only.length || only.includes(l.id)) jobs.push({ in: path.join(vdir, `${l.number}.main.typ`), out: path.join(PDF, vol.id, `${l.id}.pdf`), single: true });
  }
  fs.writeFileSync(path.join(OUT, `${vol.id}.typ`), volumeTypst(vol));
  if (!only.length || only.includes(vol.id)) jobs.push({ in: path.join(OUT, `${vol.id}.typ`), out: path.join(PDF, `${book.title}·人教版${vol.name}·数字版.pdf`) });
}
// 单节 PDF 只在整套构建或点名时出
const run = only.length ? jobs : jobs;
if (noCompile) { console.log(`已生成 ${jobs.length} 个 Typst 入口（未编译）`); process.exit(0); }
let done = 0;
const t0 = Date.now();
for (const j of run) {
  fs.mkdirSync(path.dirname(j.out), { recursive: true });
  compile(j.in, j.out);
  done++;
  if (!j.single || done % 20 === 0) console.log(`[${done}/${run.length}] ${path.relative(ROOT, j.out)}  ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
console.log(`完成 ${done} 个 PDF，用时 ${((Date.now() - t0) / 1000).toFixed(0)} s`);
