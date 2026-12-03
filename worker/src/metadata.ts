import type { FeedbackItem, FeedbackKind, FeedbackMeta, FeedbackSubmission, GitHubIssue } from './types.ts';

const META_RE = /<!--\s*parmanna-feedback:\s*(\{[\s\S]*?\})\s*-->/;

const VOL_NAME_TO_ID: Record<string, string> = {
  必修一: 'b1',
  必修二: 'b2',
  必修三: 'b3',
  选择性必修一: 'x1',
  选择性必修二: 'x2',
  选择性必修三: 'x3',
};

const COL_NAME_TO_ID: Record<string, string> = {
  课标要求: 'kebiao',
  教材分析: 'jiaocai',
  学情分析: 'xueqing',
  教学目标: 'mubiao',
  重点难点: 'zhongnan',
  教学流程: 'liucheng',
  核心问题链: 'wentilian',
  实验与科普素材: 'sucai',
  情境素材: 'qingjing',
  例题与练习: 'lianxi',
  物理学史与拓展: 'shi',
};

export function encodeMeta(meta: FeedbackMeta): string {
  // Escape "--" sequences inside JSON string values just in case, to keep HTML comments valid
  const safe = JSON.stringify(meta).replaceAll('--', '\\u002d\\u002d');
  return `<!-- parmanna-feedback: ${safe} -->`;
}

export function decodeMeta(body: string | null | undefined): FeedbackMeta | null {
  if (!body) return null;
  const m = META_RE.exec(body);
  if (!m) return null;
  try {
    const parsed = JSON.parse(m[1]) as FeedbackMeta;
    if (!parsed || parsed.v !== 1 || (parsed.kind !== 'fix' && parsed.kind !== 'add')) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function buildPageUrl(siteUrl: string, meta: { lessonUrl?: string; block?: string; col?: string }): string {
  const base = siteUrl.replace(/\/?$/, '/');
  if (!meta.lessonUrl) return base;
  const rel = meta.lessonUrl.replace(/^\/+/, '');
  const anchor = meta.block || meta.col || '';
  return `${base}${rel}${anchor ? `#${anchor}` : ''}`;
}

function escapeBlockquote(text: string): string {
  return text
    .trim()
    .split(/\r?\n/)
    .map((line) => `> ${line}`)
    .join('\n');
}

export function buildIssueBody(payload: FeedbackSubmission, siteUrl: string, repoUrl: string): string {
  const meta: FeedbackMeta = {
    v: 1,
    kind: payload.kind,
    vol: payload.vol || undefined,
    volName: payload.volName || undefined,
    lesson: payload.lesson || undefined,
    lessonNum: payload.lessonNum || undefined,
    lessonTitle: payload.lessonTitle || undefined,
    lessonUrl: payload.lessonUrl || undefined,
    col: payload.col || undefined,
    colName: payload.colName || undefined,
    block: payload.block || undefined,
    blockTitle: payload.blockTitle || undefined,
    file: payload.file || undefined,
    excerpt: payload.excerpt ? payload.excerpt.trim().slice(0, 140) : undefined,
  };

  const locParts = [
    payload.volName || '全书',
    payload.lessonNum || payload.lessonTitle ? `§${payload.lessonNum || ''} ${payload.lessonTitle || ''}`.trim() : '',
    payload.colName || '',
    payload.blockTitle || '',
  ].filter(Boolean);

  const pageUrl = buildPageUrl(siteUrl, meta);
  const editLink = payload.file ? `${repoUrl.replace(/\/+$/, '')}/edit/main/${encodeURI(payload.file)}` : '';

  const lines: string[] = [encodeMeta(meta), ''];
  lines.push(`**位置**：${locParts.join(' · ') || '全书'}`);
  const links: string[] = [];
  if (payload.lessonUrl) links.push(`[查看原文位置](${pageUrl})`);
  if (editLink) links.push(`[在 GitHub 上编辑此文件](${editLink})`);
  if (links.length) lines.push(`**快捷入口**：${links.join(' ｜ ')}`);

  if (payload.excerpt && payload.excerpt.trim()) {
    lines.push('', '> **原文摘录**', escapeBlockquote(payload.excerpt.trim().slice(0, 140)));
  }

  lines.push('', payload.kind === 'fix' ? '### 纠错说明' : '### 增补建议', payload.content.trim());

  if (payload.link && payload.link.trim()) {
    lines.push('', `**参考链接**：${payload.link.trim()}`);
  }

  const authorText = payload.author?.trim() ? payload.author.trim() : '匿名';
  lines.push('', '---', `<sub>来源：站内批注（${authorText}）</sub>`);
  return lines.join('\n');
}

export function buildDuplicateComment(payload: FeedbackSubmission): string {
  const lines: string[] = ['### 补充反馈（AI 判定与本问题高度相似，自动合并）', '', payload.content.trim()];
  if (payload.blockTitle || payload.colName) {
    lines.push('', `**提及位置**：${[payload.colName, payload.blockTitle].filter(Boolean).join(' › ')}`);
  }
  if (payload.link && payload.link.trim()) {
    lines.push('', `**补充链接**：${payload.link.trim()}`);
  }
  const authorText = payload.author?.trim() ? payload.author.trim() : '匿名';
  lines.push('', `<sub>附议来源：站内批注（${authorText}）</sub>`);
  return lines.join('\n');
}

function parseFormSections(body: string): Record<string, string> {
  const sections: Record<string, string> = {};
  const parts = body.split(/^###\s+/m);
  for (const part of parts) {
    const nl = part.indexOf('\n');
    if (nl < 0) continue;
    const key = part.slice(0, nl).trim();
    const val = part.slice(nl + 1).trim();
    if (!key || !val || val === '_No response_') continue;
    sections[key] = val;
  }
  return sections;
}

function labelNames(labels: GitHubIssue['labels']): string[] {
  return labels.map((l) => (typeof l === 'string' ? l : l.name));
}

function cleanDisplayTitle(rawTitle: string): string {
  return rawTitle
    .replace(/^\[(纠错|增补|素材|程序)\](?:\[[^\]]+\])?\s*/, '')
    .trim() || rawTitle.trim();
}

function extractSummaryFromBody(body: string): string {
  const withoutMeta = body.replace(META_RE, '').trim();
  const sec = parseFormSections(withoutMeta);
  const candidate =
    sec['纠错说明'] ||
    sec['增补建议'] ||
    sec['错在哪里'] ||
    sec['增补内容与看点'] ||
    withoutMeta;
  const plain = candidate
    .replace(/---[\s\S]*$/, '')
    .replace(/<sub>[\s\S]*?<\/sub>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return plain.length > 160 ? `${plain.slice(0, 159)}…` : plain;
}

export function parseIssueToItem(issue: GitHubIssue, siteUrl: string): FeedbackItem {
  const labels = labelNames(issue.labels);
  const body = issue.body || '';
  const meta = decodeMeta(body);
  const sections = parseFormSections(body);

  let kind: FeedbackKind = 'add';
  if (meta?.kind) kind = meta.kind;
  else if (labels.includes('反馈:纠错') || issue.title.startsWith('[纠错]')) kind = 'fix';

  let volName = meta?.volName || sections['哪一册'] || '';
  if (!volName) {
    const volLabel = labels.find((l) => l.startsWith('册:'));
    if (volLabel) volName = volLabel.slice(2);
  }
  const vol = meta?.vol || VOL_NAME_TO_ID[volName] || '';

  const colName = meta?.colName || sections['哪个栏目'] || sections['建议归入哪个栏目'] || '';
  const col = meta?.col || COL_NAME_TO_ID[colName] || '';

  const rawLesson = sections['哪一节'] || '';
  let lessonNum = meta?.lessonNum || '';
  let lessonTitle = meta?.lessonTitle || '';
  if (!lessonNum && rawLesson) {
    const m = /^(\d+\.\d+)\s*(.*)$/.exec(rawLesson);
    if (m) {
      lessonNum = m[1];
      lessonTitle = m[2].trim();
    } else {
      lessonTitle = rawLesson;
    }
  }
  const lesson = meta?.lesson || (vol && lessonNum ? `${vol}-${lessonNum.replace(/\./g, '-')}` : '');
  const inferredLessonUrl = meta?.lessonUrl || (vol && lessonNum ? `${vol}/${lessonNum.replace(/\./g, '-')}/` : '');

  const block = meta?.block || '';
  const blockTitle = meta?.blockTitle || sections['具体块或小标题（选填）'] || '';
  const linkMatch = /\*\*参考链接\*\*：(\S+)/.exec(body);
  const link = sections['参考链接（选填）'] || linkMatch?.[1] || '';

  return {
    number: issue.number,
    state: issue.state,
    kind,
    vol,
    volName,
    lesson,
    lessonNum,
    lessonTitle,
    col,
    colName,
    block,
    blockTitle,
    title: cleanDisplayTitle(issue.title),
    summary: extractSummaryFromBody(body),
    link,
    comments: issue.comments || 0,
    isMultiReport: labels.includes('多人反馈'),
    needsReview: labels.includes('待人工复核'),
    source: meta || labels.includes('来源:站内') ? 'site' : 'github',
    createdAt: issue.created_at,
    updatedAt: issue.updated_at,
    closedAt: issue.closed_at,
    htmlUrl: issue.html_url,
    pageUrl: buildPageUrl(siteUrl, { lessonUrl: inferredLessonUrl, block, col }),
  };
}
