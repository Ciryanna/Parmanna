// 解析 `cf workers versions create` 写出的 ND-JSON 日志，并结合改动章节生成 PR 预览评论 Markdown。
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { loadBook, allLessons, ROOT } from './lib/content.mjs';

function parseArgs(argv) {
  const opts = { base: 'origin/main', pr: '', sha: '', output: process.env.WRANGLER_OUTPUT_FILE_PATH || '', out: '' };
  for (let i = 0; i < argv.length; i += 1) {
    const k = argv[i];
    const v = argv[i + 1];
    if (k === '--output' && v) { opts.output = v; i += 1; }
    else if (k === '--base' && v) { opts.base = v; i += 1; }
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

function detectChangedLessons(baseRef) {
  let files = [];
  try {
    files = execFileSync('git', ['diff', '--name-only', '-z', `${baseRef}...HEAD`], {
      cwd: ROOT,
      encoding: 'utf8',
    })
      .split('\0')
      .filter(Boolean);
  } catch {
    return [];
  }
  const book = loadBook();
  const changed = [];
  for (const { vol, lesson } of allLessons(book)) {
    if (files.some((f) => f.startsWith(`${lesson.dir}/`))) {
      const lessonPath = `${lesson.vol}/${lesson.number.replace(/\./g, '-')}/`;
      changed.push({
        label: `${vol.name} §${lesson.number} ${lesson.title}`,
        path: lessonPath,
      });
    }
  }
  return changed;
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
const changedLessons = detectChangedLessons(opts.base);
const prLabel = opts.pr ? `PR #${opts.pr}` : '本 PR';
const shortSha = opts.sha ? opts.sha.slice(0, 7) : '';

const lines = [`### 🌐 ${prLabel} 网页预览已就绪`, ''];
lines.push(`- **本次提交快照链接**：${snapshotUrl}`);
if (aliasUrl) lines.push(`- **本 PR 最新预览链接**：${aliasUrl}`);
lines.push(`- **构建信息**：${shortSha ? `提交 \`${shortSha}\` · ` : ''}${formatUtc8Timestamp()} (UTC+8)`);
lines.push('');

if (changedLessons.length > 0) {
  lines.push(`#### 本 PR 改动章节直达（共 ${changedLessons.length} 节）`);
  const visible = changedLessons.slice(0, 20);
  for (const item of visible) {
    lines.push(`- [${item.label}](${snapshotUrl}${item.path})`);
  }
  if (changedLessons.length > 20) {
    lines.push('');
    lines.push(`<details><summary>展开其余 ${changedLessons.length - 20} 节</summary>`, '');
    for (const item of changedLessons.slice(20)) {
      lines.push(`- [${item.label}](${snapshotUrl}${item.path})`);
    }
    lines.push('', '</details>');
  }
} else {
  lines.push('#### 快捷入口');
  lines.push(`- [首页](${snapshotUrl}) ｜ [素材库](${snapshotUrl}sucai/) ｜ [搜索](${snapshotUrl}search/) ｜ [勘误看板](${snapshotUrl}feedback/)`);
}

lines.push('', '<sub>纯 HTML 预览（不含 PDF）；Cloudflare Workers Static Assets 免费保留最近 100 个版本 / 30 天。</sub>');

const markdown = lines.join('\n') + '\n';
if (opts.out) {
  fs.writeFileSync(opts.out, markdown, 'utf8');
} else {
  process.stdout.write(markdown);
}
