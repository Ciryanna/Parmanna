// 内容检查：每个 Pull Request 都会跑。只读不写。
//   栏目文件名、信息行、链接写法、图片路径与大小、公式能否渲染、块标题重复。
// 在 GitHub Actions 里，问题会以注释的形式标在 PR 的文件上。
import fs from 'node:fs';
import path from 'node:path';
import katex from 'katex';
import { loadBook, allLessons, walk, ROOT } from './lib/content.mjs';

const errors = [], warns = [];
const gh = !!process.env.GITHUB_ACTIONS;
const err = (file, msg) => errors.push({ file, msg });
const warn = (file, msg) => warns.push({ file, msg });

const book = loadBook();
for (const p of book.problems) { const [file, ...rest] = p.split('：'); err(file, rest.join('：') || p); }

function checkMath(nodes, file) {
  walk(nodes, (n) => {
    if (n.type !== 'inlineMath' && n.type !== 'math') return;
    try { katex.renderToString(n.value, { displayMode: n.type === 'math', throwOnError: true, strict: 'ignore' }); }
    catch (e) { err(file, `第 ${n.position?.start.line ?? '?'} 行公式写错了：$${n.value}$（${e.message.replace(/^KaTeX parse error: /, '')}）`); }
  });
}

for (const { lesson: l } of allLessons(book)) {
  for (const c of l.columns) {
    const titles = new Map();
    for (const b of c.blocks) {
      checkMath(b.nodes, c.file);
      for (const v of Object.values(b.meta)) checkMath(v.nodes, c.file);
      if (b.title) {
        if (titles.has(b.title)) warn(c.file, `有两块都叫「${b.title}」，网站上不好区分`);
        titles.set(b.title, true);
      }
      if (c.resource) {
        if (!b.title) err(c.file, '素材块要有 ## 标题');
        if (!b.meta.类型) warn(c.file, `「${b.title}」没写“类型”`);
        if (!b.meta.链接 && !b.meta.获取) warn(c.file, `「${b.title}」既没有“链接”也没有“获取”`);
      }
      const u = b.meta.链接?.url;
      if (u && !/^https?:\/\/[^\s]+$/.test(u)) err(c.file, `「${b.title}」的链接不是有效网址：${u}`);
      walk(b.nodes, (n) => {
        if (n.type === 'image' && !/^https?:/.test(n.url)) {
          const f = path.join(ROOT, l.dir, decodeURI(n.url));
          if (fs.existsSync(f) && fs.statSync(f).size > 3e6) warn(c.file, `图片 ${n.url} 超过 3 MB，建议压缩`);
          if (n.title && !/^\d{1,3}%$/.test(n.title)) warn(c.file, `图片 ${n.url} 的宽度要写成百分数，如 "70%"`);
        }
      });
    }
  }
  // 粗体收尾是标点、后面紧跟汉字：CommonMark 不认
  for (const c of l.columns) {
    const src = fs.readFileSync(path.join(ROOT, c.file), 'utf8');
    src.split('\n').forEach((line, i) => {
      if (/\*\*[^*\n]*[：，。；、:]\*\*[一-鿿]/.test(line)) warn(c.file, `第 ${i + 1} 行：粗体以标点结尾、后面紧跟汉字，GitHub 上会显示出星号。把标点移到 ** 外面`);
    });
  }
}
for (const v of book.volumes) for (const a of v.appendix) checkMath(a.tree.children, a.file);

const show = (kind, list) => {
  for (const { file, msg } of list) {
    if (gh) console.log(`::${kind} file=${file}::${msg}`);
    else console.log(`${kind === 'error' ? '错误' : '提醒'}  ${file}  ${msg}`);
  }
};
show('error', errors);
show('warning', warns);
const L = allLessons(book);
console.log(`\n检查了 ${book.volumes.length} 册 ${L.length} 节 ${L.reduce((a, { lesson }) => a + lesson.columns.reduce((b, c) => b + c.blocks.length, 0), 0)} 块：错误 ${errors.length}，提醒 ${warns.length}`);
if (errors.length) process.exit(1);
