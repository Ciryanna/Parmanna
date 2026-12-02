// 生成数字版的 Typst 源文件并编译成 PDF。版式是第一版书稿的组件（typst/book.typ）。
//   node scripts/build-typst.mjs            六册 + 每节单独一份
//   node scripts/build-typst.mjs b1         只出必修一（整册）
//   node scripts/build-typst.mjs b1-1-1     只出一节
//   --no-compile                             只生成 .typ，不编译
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { loadBook, plain, ROOT } from './lib/content.mjs';
import { makeRenderer, renderLesson, linkLabel, typography, tstr, ttext, cnum } from './lib/to-typst.mjs';

const args = process.argv.slice(2);
const noCompile = args.includes('--no-compile');
const only = args.filter((a) => !a.startsWith('--'));
const OUT = path.join(ROOT, 'build/typst');
const PDF = path.join(ROOT, 'dist/pdf');
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(PDF, { recursive: true });

const book = loadBook();
if (book.problems.length) { console.error(book.problems.join('\n')); process.exit(1); }
const today = new Date().toISOString().slice(0, 10);
const site = book.url.replace(/\/$/, '');
const IMPORT = '#import "/typst/book.typ": *\n';
const body = (tree) => tree.children.filter((n) => !(n.type === 'heading' && n.depth === 1));
const chapterName = (ch) => `第${cnum[+ch.digit] || ch.digit}章`;

const show = (vol, online = null) => `#show: book.with(title: ${tstr(`${book.title}·人教版${vol.name}`)}, author: ${tstr(book.author)}${online ? `, online: ${tstr(online)}` : ''})\n`;

function lessonTypst(lesson) {
  return `${IMPORT}#pagebreak(weak: true)\n${renderLesson(lesson, book.columns)}`;
}
// 单节 PDF：页眉要用的章名在这里补上（整册里由章导页提供）
function singleTypst(vol, chap, lesson) {
  const url = `${site}/${vol.id}/${lesson.number.replace(/\./g, '-')}/`;
  return `${IMPORT}${show(vol, url)}
#metadata((digit: ${tstr(chap.digit)}, header: [${ttext(`${chapterName(chap)}　${chap.title}`)}])) <running-chapter>
#include ${tstr(`${lesson.number}.typ`)}
`;
}

function appendixTypst(vol) {
  const out = ['#pagebreak(weak: true)', '#metadata((digit: "附", header: [附　录])) <running-chapter>', '#metadata((header: [附　录])) <running-section>', '#bookmark(1, "附　录")'];
  let n = 0;
  for (const a of vol.appendix) {
    const R = makeRenderer({ lessonDir: path.dirname(a.file) });
    if (n) out.push('#pagebreak(weak: true)');
    out.push(`#major[${ttext(`附录${cnum[++n]}　${a.title}`)}]`);
    let chunk = [];
    const flush = () => { if (chunk.length) out.push(R.blocks(chunk, { tableKind: 'resources' })); chunk = []; };
    for (const node of body(a.tree)) {
      // “（1）……”这类整句条目顶格排
      if (node.type === 'paragraph' && /^[（(]\d+[）)]/.test(plain(node))) { flush(); out.push(`#rule-item[${R.inline(node.children)}]`); }
      else chunk.push(node);
    }
    flush();
  }
  // 素材索引：由各节素材栏目自动汇总
  const rows = [];
  for (const ch of vol.chapters) for (const l of ch.lessons) for (const c of l.columns.filter((c) => c.resource)) for (const b of c.blocks) {
    const R = makeRenderer({ lessonDir: l.dir });
    const link = b.meta.链接;
    const get = link?.url ? `#link(${tstr(link.url)})[#text(fill: accent-dark)[${ttext(linkLabel(link.url, link.label))}]]` : b.meta.获取 ? R.inline(b.meta.获取.nodes) : '';
    rows.push(`[${l.number}], [${b.titleNodes ? R.inline(b.titleNodes) : ''}], [${b.meta.类型 ? R.inline(b.meta.类型.nodes) : ''}], [${get}]`);
  }
  out.push('#pagebreak(weak: true)', `#major[${ttext(`附录${cnum[++n]}　素材索引`)}]`);
  out.push(`#book-table(columns: (14mm, 56mm, 20mm, 70mm), kind: "resources", keep: false, body-align: (center + top, left + top, left + top, left + top),\n  table.header([节], [素材], [类型], [获取]),\n  ${rows.join(',\n  ')})`);
  return out.join('\n\n');
}

function volumeTypst(vol) {
  const R = makeRenderer({ lessonDir: vol.dir });
  const preface = vol.preface ? body(vol.preface).map((p) => `[${R.inline(p.children || [])}]`) : [];
  const link = (u) => `#link(${tstr(u)})[#text(fill: accent-dark)[${ttext(u.replace(/^https?:\/\//, ''))}]]`;
  const imprint = [
    '#box(image(logo-horizontal, width: 46mm))',
    ttext(`${book.title} · 人教版${vol.name}（数字版 ${book.version}）`),
    ttext(`编著：${book.author}　排版：${book.typesetter}`),
    ttext(`依据：${book.basis.课标}；${book.basis.教材}`),
    `${ttext('在线版：')}${link(site + '/')}`,
    `${ttext('源文件：')}${link(book.repo)}`,
    `${ttext('文字内容按 ')}#link("https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans")[#text(fill: accent-dark)[CC BY-NC-SA 4.0]]${ttext(' 授权；第三方图片版权归原权利人。')}`,
    ttext(`生成日期：${today}`),
  ].join('#parbreak()');

  const out = [`${IMPORT}${show(vol)}`];
  const info = [['series', book.title], ['edition', '人教版'], ['volume', vol.name], ['author', book.author], ['typesetter', book.typesetter], ['date', book.sign?.日期 || ''], ['place', book.sign?.地点 || '']];
  out.push(`#front-matter((${info.map(([k, v]) => `${k}: ${tstr(v)}`).join(', ')}), (${preface.length ? preface.join(', ') + ',' : ''}), [${imprint}])`);
  vol.chapters.forEach((ch, i) => {
    const sections = ch.lessons.map((l) => `(${tstr(l.number)}, [${ttext(l.title)}])`);
    out.push(`#chapter-opener(${i === 0 ? 'first: true, ' : ''}number: ${tstr(cnum[+ch.digit] || ch.digit)}, digit: ${tstr(ch.digit)}, title: [${ttext(ch.title)}], sections: (${sections.join(', ')},))`);
    for (const l of ch.lessons) out.push(`#include ${tstr(`${vol.id}/${l.number}.typ`)}`);
  });
  out.push(appendixTypst(vol));
  return out.join('\n\n') + '\n';
}

// 每册一份带分册色的标识（源文件在 logo/，紫色 #8B0FA3 换成分册色）
const LOGO_DIR = path.join(ROOT, 'build/logo');
fs.mkdirSync(LOGO_DIR, { recursive: true });
for (const v of book.volumes) {
  for (const k of ['icon', 'horizontal']) {
    const svg = fs.readFileSync(path.join(ROOT, `logo/logo-${k}.svg`), 'utf8');
    fs.writeFileSync(path.join(LOGO_DIR, `logo-${k}-${v.id}.svg`), svg.replaceAll('#8B0FA3', v.color));
  }
}

function compile(input, output, color, volId) {
  // 只用 .fonts/ 里的字体，本地与 CI 一致；专色按分册传入
  const a = ['compile', '--ignore-system-fonts', '--root', ROOT, '--font-path', path.join(ROOT, '.fonts'), '--input', `accent=${color}`, '--input', `typography=${typography}`,
    '--input', `logo-icon=/build/logo/logo-icon-${volId}.svg`, '--input', `logo-horizontal=/build/logo/logo-horizontal-${volId}.svg`, input, output];
  try { execFileSync('typst', a, { stdio: ['ignore', 'inherit', 'inherit'] }); }
  catch { console.error(`编译失败：${path.relative(ROOT, input)}`); process.exitCode = 1; return false; }
  return true;
}

const jobs = [];
for (const vol of book.volumes) {
  const vdir = path.join(OUT, vol.id);
  fs.mkdirSync(vdir, { recursive: true });
  for (const ch of vol.chapters) for (const l of ch.lessons) {
    fs.writeFileSync(path.join(vdir, `${l.number}.typ`), lessonTypst(l));
    fs.writeFileSync(path.join(vdir, `${l.number}.main.typ`), singleTypst(vol, ch, l));
    if (!only.length || only.includes(l.id)) jobs.push({ in: path.join(vdir, `${l.number}.main.typ`), out: path.join(PDF, vol.id, `${l.id}.pdf`), color: vol.color, vol: vol.id, single: true });
  }
  fs.writeFileSync(path.join(OUT, `${vol.id}.typ`), volumeTypst(vol));
  if (!only.length || only.includes(vol.id)) jobs.push({ in: path.join(OUT, `${vol.id}.typ`), out: path.join(PDF, `${book.title}·人教版${vol.name}·数字版.pdf`), color: vol.color, vol: vol.id });
}
if (noCompile) { console.log(`已生成 ${jobs.length} 个 Typst 入口（未编译）`); process.exit(0); }
let done = 0;
const t0 = Date.now();
for (const j of jobs) {
  fs.mkdirSync(path.dirname(j.out), { recursive: true });
  if (!compile(j.in, j.out, j.color, j.vol)) continue;
  done++;
  if (!j.single || done % 20 === 0) console.log(`[${done}/${jobs.length}] ${path.relative(ROOT, j.out)}  ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
console.log(`完成 ${done}/${jobs.length} 个 PDF，用时 ${((Date.now() - t0) / 1000).toFixed(0)} s`);
