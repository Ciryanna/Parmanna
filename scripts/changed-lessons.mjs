// 列出相对某个分支改动过的节（输出节编号，空格分隔），PR 检查时只排这些节。
// 用法：node scripts/changed-lessons.mjs origin/main
import { execFileSync } from 'node:child_process';
import { loadBook, allLessons } from './lib/content.mjs';

const base = process.argv[2] || 'origin/main';
// -z：git 默认把中文路径转义成 \345… 这种形式，用 \0 分隔拿原样路径
const files = execFileSync('git', ['diff', '--name-only', '-z', `${base}...HEAD`], { encoding: 'utf8' }).split('\0').filter(Boolean);
const book = loadBook();
const ids = new Set();
for (const { lesson } of allLessons(book)) if (files.some((f) => f.startsWith(lesson.dir + '/'))) ids.add(lesson.id);
// 改了版式或脚本：挑第一节试排
if (files.some((f) => /^(typst|scripts)\//.test(f))) ids.add(allLessons(book)[0].lesson.id);
console.log([...ids].join(' '));
