import { fetchOpenIssues } from './github.ts';
import type { Env, GitHubIssue } from './types.ts';

const BEIJING_OFFSET_MS = 8 * 3600_000;
const DAY_MS = 24 * 3600_000;

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function getIssueLabelNames(issue: GitHubIssue): string[] {
  return (issue.labels || [])
    .map((l) => (typeof l === 'string' ? l : l.name))
    .filter(Boolean);
}

/**
 * Split a comma/whitespace/semicolon-separated recipient list into unique non-empty addresses.
 */
export function parseRecipients(raw?: string): string[] {
  if (!raw) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(/[,;\s]+/)) {
    const addr = part.trim();
    if (!addr || seen.has(addr)) continue;
    seen.add(addr);
    out.push(addr);
  }
  return out;
}

/**
 * Format a Date as YYYY-MM-DD in Beijing Time (UTC+8), deterministic regardless of runtime timezone.
 */
export function formatBeijingDate(date: Date): string {
  const shifted = new Date(date.getTime() + BEIJING_OFFSET_MS);
  const y = shifted.getUTCFullYear();
  const m = pad2(shifted.getUTCMonth() + 1);
  const d = pad2(shifted.getUTCDate());
  return `${y}-${m}-${d}`;
}

/**
 * Format an ISO timestamp as YYYY-MM-DD HH:mm (北京时间) deterministically in UTC+8.
 */
export function formatBeijingDateTime(iso: string): string {
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return iso;
  const shifted = new Date(ts + BEIJING_OFFSET_MS);
  const y = shifted.getUTCFullYear();
  const m = pad2(shifted.getUTCMonth() + 1);
  const d = pad2(shifted.getUTCDate());
  const hh = pad2(shifted.getUTCHours());
  const mm = pad2(shifted.getUTCMinutes());
  return `${y}-${m}-${d} ${hh}:${mm}`;
}

/**
 * Escape HTML special characters for safe interpolation into email HTML bodies.
 */
export function escapeHtml(s: string): string {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatOpenAge(createdAt: string, now: Date): string {
  const createdMs = Date.parse(createdAt);
  if (!Number.isFinite(createdMs)) return '';
  const diffDays = Math.floor((now.getTime() - createdMs) / DAY_MS);
  if (diffDays <= 0) return '今日新增';
  return `已打开 ${diffDays} 天`;
}

function normalizeSiteUrl(siteUrl: string): string {
  const trimmed = (siteUrl || '').trim().replace(/\/+$/, '');
  return trimmed ? `${trimmed}/` : '';
}

/**
 * Build subject, HTML body, and plain-text body for the daily open-issues digest email.
 */
export function buildDigestEmail(
  issues: GitHubIssue[],
  env: Env,
  now = new Date(),
): { subject: string; html: string; text: string } {
  const beijingDate = formatBeijingDate(now);
  const subject = `[高中物理教学举要] 今日有 ${issues.length} 条待处理 Issue（${beijingDate}）`;

  const repoIssuesUrl = `https://github.com/${env.GITHUB_OWNER}/${env.GITHUB_REPO}/issues`;
  const siteBase = normalizeSiteUrl(env.SITE_URL);
  const feedbackBoardUrl = siteBase ? `${siteBase}feedback/` : repoIssuesUrl;

  let feedbackCount = 0;
  let needsReviewCount = 0;
  let multiReportCount = 0;

  for (const issue of issues) {
    const names = getIssueLabelNames(issue);
    if (names.includes('内容反馈')) feedbackCount += 1;
    if (names.includes('待人工复核')) needsReviewCount += 1;
    if (names.includes('多人反馈')) multiReportCount += 1;
  }

  const issueCardsHtml = issues
    .map((issue) => {
      const labels = getIssueLabelNames(issue);
      const author = issue.user?.login ? `@${issue.user.login}` : '匿名/系统';
      const assignees = (issue.assignees || []).map((a) => `@${a.login}`).filter(Boolean);
      const ageLabel = formatOpenAge(issue.created_at, now);
      const updatedStr = formatBeijingDateTime(issue.updated_at);

      const badgesHtml = labels
        .map((label) => {
          const isAlert = label === '待人工复核' || label === '多人反馈';
          const bg = isAlert ? '#fef3c7' : '#f1f5f9';
          const fg = isAlert ? '#92400e' : '#334155';
          const border = isAlert ? '#fcd34d' : '#cbd5e1';
          return `<span style="display:inline-block;margin:2px 6px 2px 0;padding:2px 8px;border-radius:999px;font-size:12px;line-height:1.4;background:${bg};color:${fg};border:1px solid ${border};">${escapeHtml(label)}</span>`;
        })
        .join('');

      const metaParts = [
        `发起人：${escapeHtml(author)}`,
        assignees.length ? `负责人：${escapeHtml(assignees.join('、'))}` : '',
        `评论：${issue.comments ?? 0}`,
        ageLabel ? escapeHtml(ageLabel) : '',
        `最近更新：${escapeHtml(updatedStr)}`,
      ].filter(Boolean);

      return `<div style="padding:14px 16px;margin-bottom:12px;border:1px solid #e2e8f0;border-radius:8px;background:#ffffff;">
  <div style="margin-bottom:6px;font-size:15px;font-weight:600;line-height:1.45;">
    <a href="${escapeHtml(issue.html_url)}" style="color:#0f4c81;text-decoration:none;">#${issue.number} ${escapeHtml(issue.title)}</a>
  </div>
  ${badgesHtml ? `<div style="margin-bottom:8px;">${badgesHtml}</div>` : ''}
  <div style="font-size:12.5px;color:#475569;line-height:1.6;">${metaParts.join(' &nbsp;|&nbsp; ')}</div>
</div>`;
    })
    .join('\n');

  const html = `<!doctype html>
<html lang="zh-CN">
<body style="margin:0;padding:0;background:#f8fafc;color:#0f172a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif;">
  <div style="max-width:680px;margin:24px auto;padding:24px;background:#ffffff;border:1px solid #e2e8f0;border-radius:10px;">
    <h2 style="margin:0 0 8px;font-size:18px;color:#0f172a;">高中物理教学举要 · 每日 Issue 提醒（${escapeHtml(beijingDate)}）</h2>
    <p style="margin:0 0 16px;font-size:14px;color:#334155;line-height:1.6;">
      截至北京时间 21:00，仓库共有 <strong>${issues.length}</strong> 条未关闭 Issue（内容反馈 ${feedbackCount} 条 · 待人工复核 ${needsReviewCount} 条 · 多人反馈 ${multiReportCount} 条）。
    </p>
    <div style="margin-bottom:18px;font-size:13px;">
      <a href="${escapeHtml(repoIssuesUrl)}" style="display:inline-block;margin-right:12px;padding:7px 14px;background:#0f4c81;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:500;">查看 GitHub Issues</a>
      <a href="${escapeHtml(feedbackBoardUrl)}" style="display:inline-block;padding:7px 14px;background:#f1f5f9;color:#0f172a;text-decoration:none;border-radius:6px;border:1px solid #cbd5e1;">打开网站勘误看板</a>
    </div>
    <div style="background:#f8fafc;padding:12px 12px 2px;border-radius:8px;border:1px solid #e2e8f0;">
      ${issueCardsHtml}
    </div>
    <p style="margin:16px 0 0;font-size:12px;color:#64748b;line-height:1.6;">
      本邮件由 Cloudflare Worker 定时任务每日自动发送；若当天没有未关闭 Issue，将自动跳过不打扰。
    </p>
  </div>
</body>
</html>`;

  const issueLinesText = issues.map((issue) => {
    const labels = getIssueLabelNames(issue);
    const author = issue.user?.login ? `@${issue.user.login}` : '匿名/系统';
    const assignees = (issue.assignees || []).map((a) => `@${a.login}`).filter(Boolean);
    const ageLabel = formatOpenAge(issue.created_at, now);
    const updatedStr = formatBeijingDateTime(issue.updated_at);
    const details = [
      labels.length ? `标签: ${labels.join(', ')}` : '',
      `发起人: ${author}`,
      assignees.length ? `负责人: ${assignees.join(', ')}` : '',
      `评论: ${issue.comments ?? 0}`,
      ageLabel,
      `更新: ${updatedStr}`,
    ]
      .filter(Boolean)
      .join(' | ');
    return `- #${issue.number} ${issue.title}\n  ${details}\n  ${issue.html_url}`;
  });

  const text = [
    `高中物理教学举要 · 每日 Issue 提醒（${beijingDate}）`,
    '',
    `截至北京时间 21:00，仓库共有 ${issues.length} 条未关闭 Issue（内容反馈 ${feedbackCount} 条 · 待人工复核 ${needsReviewCount} 条 · 多人反馈 ${multiReportCount} 条）。`,
    `GitHub Issues: ${repoIssuesUrl}`,
    `网站勘误看板: ${feedbackBoardUrl}`,
    '',
    ...issueLinesText,
    '',
    '本邮件由 Cloudflare Worker 定时任务每日自动发送；若当天没有未关闭 Issue，将自动跳过不打扰。',
  ].join('\n');

  return { subject, html, text };
}

/**
 * Fetch open GitHub issues and send the daily summary email if at least one open issue exists.
 */
export async function runDailyIssueDigest(
  env: Env,
  now = new Date(),
): Promise<{ sent: boolean; count: number; messageId?: string; skippedReason?: string }> {
  const recipients = parseRecipients(env.DIGEST_TO);
  if (!env.EMAIL || !env.DIGEST_FROM || recipients.length === 0) {
    console.warn('[digest] Missing EMAIL binding, DIGEST_FROM, or DIGEST_TO; skipping.');
    return { sent: false, count: 0, skippedReason: 'missing-email-config' };
  }

  const issues = await fetchOpenIssues(env);
  if (issues.length === 0) {
    console.log('[digest] No open issues; skipping email.');
    return { sent: false, count: 0, skippedReason: 'no-open-issues' };
  }

  const { subject, html, text } = buildDigestEmail(issues, env, now);
  const res = await env.EMAIL.send({
    from: {
      email: env.DIGEST_FROM,
      name: env.DIGEST_FROM_NAME || '高中物理教学举要 · Issue 提醒',
    },
    to: recipients,
    subject,
    html,
    text,
  });

  console.log(`[digest] Sent daily digest for ${issues.length} issue(s); messageId=${res.messageId}`);
  return { sent: true, count: issues.length, messageId: res.messageId };
}
