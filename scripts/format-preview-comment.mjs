// 解析 `cf workers versions create` 写出的 ND-JSON 日志，并结合 git diff 生成包含改动明细与章节块直达链接的 PR 预览评论。
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { loadBook, allLessons, ROOT } from './lib/content.mjs';

function parseArgs(argv) {
  const opts = {
    base: 'origin/main',
    head: 'HEAD',
    pr: '',
    sha: '',
    output: process.env.WRANGLER_OUTPUT_FILE_PATH || '',
    out: '',
  };
  for (let i = 0; i < argv.length; i += 1) {
    const k = argv[i];
    const v = argv[i + 1];
    if (k === '--output' && v) { opts.output = v; i += 1; }
    else if (k === '--base' && v) { opts.base = v; i += 1; }
    else if (k === '--head' && v) { opts.head = v; i += 1; }
    else if (k === '--pr' && v) { opts.pr = v; i += 1; }
    else if (k === '--sha' && v) { opts.sha = v; i += 1; }
    else if (k === '--out' && v) { opts.out = v; i += 1; }
  }
  return opts;
}

function readVersionUpload(ndjsonPath) {
  if (!ndjsonPath || !fs.existsSync(ndjsonPath)) {
    throw new Error(`找不到 Cloudflare 输出文件：${ndjsonPath || '(未指定)'}`);
  }
  const lines = fs.readFileSync(ndjsonPath, 'utf8').split(/\r?\n/).filter((l) => l.trim());
  let latest = null;
  for (const line of lines) {
    try {
      const entry = JSON.parse(line);
      if (entry && entry.type === 'version-upload') latest = entry;
    } catch {
      // 忽略非 JSON 行
    }
  }
  if (!latest || !latest.preview_url) {
    throw new Error('Cloudflare 输出中未找到有效的 version-upload preview_url。');
  }
  return latest;
}

function runGit(args) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' });
}

function getCommitSubject(headRef) {
  try {
    const raw = runGit(['log', '-1', '--pretty=%s', headRef]).replace(/[\r\n`]+/g, ' ').trim();
    return raw.length > 60 ? `${raw.slice(0, 59)}…` : raw;
  } catch {
    return '';
  }
}

function getChangedFiles(baseRef, headRef) {
  let numRaw = '';
  let statusRaw = '';
  try {
    numRaw = runGit(['diff', '--numstat', '--no-renames', '-z', `${baseRef}...${headRef}`]);
    statusRaw = runGit(['diff', '--name-status', '--no-renames', '-z', `${baseRef}...${headRef}`]);
  } catch {
    return { files: [], totalAdded: 0, totalDeleted: 0 };
  }

  const statusMap = new Map();
  const statusParts = statusRaw.split('\0').filter((s) => s.length > 0);
  for (let i = 0; i + 1 < statusParts.length; i += 2) {
    statusMap.set(statusParts[i + 1], statusParts[i]);
  }

  const files = [];
  let totalAdded = 0;
  let totalDeleted = 0;
  for (const entry of numRaw.split('\0').filter(Boolean)) {
    const [addStr, delStr, filePath] = entry.split('\t');
    if (!filePath) continue;
    const binary = addStr === '-' || delStr === '-';
    const added = binary ? 0 : Number(addStr) || 0;
    const deleted = binary ? 0 : Number(delStr) || 0;
    totalAdded += added;
    totalDeleted += deleted;
    files.push({
      path: filePath,
      status: statusMap.get(filePath) || 'M',
      added,
      deleted,
      binary,
    });
  }
  return { files, totalAdded, totalDeleted };
}

function getChangedLineRanges(baseRef, headRef, filePath) {
  try {
    const patch = runGit(['diff', '-U0', '--no-renames', `${baseRef}...${headRef}`, '--', filePath]);
    const ranges = [];
    for (const m of patch.matchAll(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/gm)) {
      const start = Number(m[1]);
      const count = m[2] === undefined ? 1 : Number(m[2]);
      if (count === 0) ranges.push([Math.max(1, start), Math.max(1, start)]);
      else ranges.push([start, start + count - 1]);
    }
    return ranges;
  } catch {
    return [];
  }
}

function offsetToLine(src, offset) {
  let line = 1;
  const limit = Math.min(offset, src.length);
  for (let i = 0; i < limit; i += 1) {
    if (src.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

function findChangedBlocks(col, absFilePath, ranges) {
  if (!ranges.length || !fs.existsSync(absFilePath) || !col.blocks.length) return [];
  const src = fs.readFileSync(absFilePath, 'utf8');
  return col.blocks.filter((b) => {
    const bStart = offsetToLine(src, b.span[0]);
    const bEnd = offsetToLine(src, Math.max(b.span[0], b.span[1] - 1));
    return ranges.some(([rStart, rEnd]) => bStart <= rEnd && bEnd >= rStart);
  });
}

function formatStat(f) {
  if (f.binary) {
    if (f.status === 'A') return '（新增文件）';
    if (f.status === 'D') return '（已删除）';
    return '（文件更新）';
  }
  if (f.status === 'A') return `（新增，+${f.added}）`;
  if (f.status === 'D') return `（已删除，-${f.deleted}）`;
  return `（+${f.added} / -${f.deleted}）`;
}

const OTHER_CATEGORIES = [
  ['site/', '网站前端'],
  ['scripts/', '构建脚本'],
  ['typst/', 'PDF 排版'],
  ['worker/', '反馈后端'],
  ['.github/', '工作流'],
];

function classifyOtherCategory(filePath) {
  for (const [prefix, label] of OTHER_CATEGORIES) {
    if (filePath.startsWith(prefix)) return label;
  }
  return '项目配置';
}

function buildChangeItems(diffInfo, baseRef, headRef, snapshotUrl) {
  if (!diffInfo.files.length) return [];
  const book = loadBook();
  const lessons = allLessons(book);
  const items = [];
  const lessonChanges = new Map();
  const volOtherFiles = [];
  const otherGroups = new Map();

  for (const f of diffInfo.files) {
    const matchedLesson = lessons.find(({ lesson }) => f.path.startsWith(`${lesson.dir}/`));
    if (matchedLesson) {
      const key = matchedLesson.lesson.id;
      if (!lessonChanges.has(key)) lessonChanges.set(key, { entry: matchedLesson, files: [] });
      lessonChanges.get(key).files.push(f);
      continue;
    }

    const matchedVol = book.volumes.find((v) => f.path.startsWith(`content/${v.dir}/`));
    if (matchedVol) {
      volOtherFiles.push({ vol: matchedVol, file: f });
      continue;
    }

    const cat = classifyOtherCategory(f.path);
    if (!otherGroups.has(cat)) otherGroups.set(cat, []);
    otherGroups.get(cat).push(f);
  }

  for (const { entry: { vol, lesson }, files } of lessonChanges.values()) {
    const lessonPath = `${lesson.vol}/${lesson.number.replace(/\./g, '-')}/`;
    const lessonUrl = `${snapshotUrl}${lessonPath}`;
    const colByFile = new Map(lesson.columns.map((c) => [c.file, c]));
    const subParts = [];

    for (const f of files) {
      const col = colByFile.get(f.path);
      if (col) {
        const ranges = f.status !== 'D' ? getChangedLineRanges(baseRef, headRef, f.path) : [];
        const blocks = ranges.length ? findChangedBlocks(col, path.join(ROOT, f.path), ranges) : [];
        if (blocks.length > 0 && blocks.length <= 6) {
          const blockLinks = blocks.map((b) => {
            const text = b.title && b.title !== col.name ? `${col.name} › ${b.title}` : col.name;
            return `[${text}](${lessonUrl}#${b.id})`;
          });
          subParts.push(`${blockLinks.join('、')}${formatStat(f)}`);
        } else if (blocks.length > 6) {
          subParts.push(`[${col.name}](${lessonUrl}#${col.id})（改动 ${blocks.length} 块，${formatStat(f).slice(1, -1)}）`);
        } else {
          subParts.push(`[${col.name}](${lessonUrl}#${col.id})${formatStat(f)}`);
        }
      } else if (f.path === `${lesson.dir}/README.md`) {
        subParts.push(`本节信息 \`README.md\`${formatStat(f)}`);
      } else {
        const rel = f.path.slice(lesson.dir.length + 1);
        const kind = /\.(png|jpe?g|webp|gif|svg)$/i.test(rel) ? '配图' : '附件';
        subParts.push(`${kind} \`${rel}\`${formatStat(f)}`);
      }
    }

    items.push(`- **[${vol.name} §${lesson.number} ${lesson.title}](${lessonUrl})**：${subParts.join('；')}`);
  }

  for (const { vol, file: f } of volOtherFiles) {
    const rel = f.path.slice(`content/${vol.dir}/`.length);
    const volUrl = `${snapshotUrl}${vol.id}/`;
    items.push(`- **[${vol.name}](${volUrl})**：\`${rel}\`${formatStat(f)}`);
  }

  for (const [cat, files] of otherGroups.entries()) {
    const list = files.slice(0, 8).map((f) => `\`${f.path}\`${formatStat(f)}`);
    const more = files.length > 8 ? ` 等共 ${files.length} 个文件` : '';
    items.push(`- **${cat}**：${list.join('、')}${more}`);
  }

  return items;
}

function formatUtc8Timestamp() {
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(new Date());
}

const opts = parseArgs(process.argv.slice(2));
const upload = readVersionUpload(opts.output);
const snapshotUrl = upload.preview_url.replace(/\/?$/, '/');
const aliasUrl = upload.preview_alias_url ? upload.preview_alias_url.replace(/\/?$/, '/') : '';
const prLabel = opts.pr ? `PR #${opts.pr}` : '本 PR';
const shortSha = opts.sha ? opts.sha.slice(0, 7) : '';
const subject = getCommitSubject(opts.head);
const diffInfo = getChangedFiles(opts.base, opts.head);
const changeItems = buildChangeItems(diffInfo, opts.base, opts.head, snapshotUrl);

const commitPart = shortSha ? `提交 \`${shortSha}\`${subject ? `（${subject}）` : ''} · ` : '';

const lines = [`### 🌐 ${prLabel} 网页预览已就绪`, ''];
lines.push(`- **本次提交快照链接**：${snapshotUrl}`);
if (aliasUrl) lines.push(`- **本 PR 最新预览链接**：${aliasUrl}`);
lines.push(`- **构建信息**：${commitPart}${formatUtc8Timestamp()} (UTC+8)`);
lines.push('');

lines.push('#### 快捷入口');
lines.push(`- [首页](${snapshotUrl}) ｜ [素材库](${snapshotUrl}sucai/) ｜ [搜索](${snapshotUrl}search/) ｜ [勘误看板](${snapshotUrl}feedback/)`);
lines.push('');

if (changeItems.length > 0) {
  lines.push(`#### 本次改动内容（共 ${diffInfo.files.length} 个文件，+${diffInfo.totalAdded} / -${diffInfo.totalDeleted} 行）`);
  for (const line of changeItems.slice(0, 15)) {
    lines.push(line);
  }
  if (changeItems.length > 15) {
    lines.push('');
    lines.push(`<details><summary>展开其余 ${changeItems.length - 15} 项改动</summary>`, '');
    for (const line of changeItems.slice(15)) {
      lines.push(line);
    }
    lines.push('', '</details>');
  }
} else {
  lines.push('#### 本次改动内容');
  lines.push('- 无文件改动（空提交）。');
}

lines.push('', '<sub>纯 HTML 预览（不含 PDF）；Cloudflare Workers Static Assets 免费保留最近 100 个版本 / 30 天。</sub>');

const markdown = lines.join('\n') + '\n';
if (opts.out) {
  fs.writeFileSync(opts.out, markdown, 'utf8');
} else {
  process.stdout.write(markdown);
}
