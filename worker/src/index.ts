import { triageFeedback } from './ai.ts';
import { corsHeaders, isOriginAllowed, jsonResponse, parseAllowedOrigins } from './cors.ts';
import { runDailyIssueDigest } from './digest.ts';
import { appendDuplicateComment, createIssue, fetchAllFeedbackIssues, fetchSingleIssue } from './github.ts';
import { buildDuplicateComment, buildIssueBody, parseIssueToItem } from './metadata.ts';
import { checkRateLimit } from './rate-limit.ts';
import { verifyTurnstile } from './turnstile.ts';
import type { Env, FeedbackItem, FeedbackSubmission } from './types.ts';

const FEEDBACK_CACHE_KEY = 'https://cache.parmanna.internal/v1/feedback-all.json';

function getCache(): Cache | null {
  return (globalThis as { caches?: { default?: Cache } }).caches?.default || null;
}

async function loadAllFeedbackItems(env: Env, bypassCache = false): Promise<{ items: FeedbackItem[]; updatedAt: string }> {
  const cache = getCache();
  const cacheReq = new Request(FEEDBACK_CACHE_KEY);

  if (cache && !bypassCache) {
    const hit = await cache.match(cacheReq).catch(() => null);
    if (hit) {
      return (await hit.json()) as { items: FeedbackItem[]; updatedAt: string };
    }
  }

  const rawIssues = await fetchAllFeedbackIssues(env);
  const items = rawIssues.map((issue) => parseIssueToItem(issue, env.SITE_URL));
  const payload = { items, updatedAt: new Date().toISOString() };

  if (cache) {
    const ttl = Math.max(30, Number(env.CACHE_TTL_SECONDS) || 180);
    await cache
      .put(
        cacheReq,
        new Response(JSON.stringify(payload), {
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': `public, max-age=${ttl}`,
          },
        }),
      )
      .catch(() => {});
  }

  return payload;
}

async function invalidateFeedbackCache(): Promise<void> {
  const cache = getCache();
  if (cache) {
    await cache.delete(new Request(FEEDBACK_CACHE_KEY)).catch(() => {});
  }
}

export function filterFeedbackItems(items: FeedbackItem[], url: URL): FeedbackItem[] {
  const state = url.searchParams.get('state') || 'all';
  const vol = url.searchParams.get('vol') || '';
  const lesson = url.searchParams.get('lesson') || '';
  const col = url.searchParams.get('col') || '';
  const kind = url.searchParams.get('kind') || '';
  const q = (url.searchParams.get('q') || '').trim().toLowerCase();

  return items.filter((it) => {
    if (state !== 'all' && it.state !== state) return false;
    if (vol && it.vol !== vol) return false;
    if (lesson && it.lesson !== lesson) return false;
    if (col && it.col !== col) return false;
    if (kind && it.kind !== kind) return false;
    if (q) {
      const hay = `${it.title} ${it.summary} ${it.lessonNum} ${it.lessonTitle} ${it.colName} ${it.blockTitle} ${it.volName}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function validateSubmission(raw: unknown): { ok: true; data: FeedbackSubmission } | { ok: false; message: string } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, message: '请求格式不正确。' };
  }
  const b = raw as Record<string, unknown>;
  if (typeof b.website === 'string' && b.website.trim()) {
    return { ok: false, message: '校验未通过。' };
  }
  if (b.kind !== 'fix' && b.kind !== 'add') {
    return { ok: false, message: '反馈类型必须是纠错（fix）或增补（add）。' };
  }
  const content = typeof b.content === 'string' ? b.content.trim() : '';
  if (content.length < 4) {
    return { ok: false, message: '请至少填写 4 个字的具体说明。' };
  }
  if (content.length > 1500) {
    return { ok: false, message: '反馈内容过长（最多 1500 字），请精简或直接在 GitHub 提交。' };
  }

  const str = (k: string, max = 120) =>
    typeof b[k] === 'string' ? b[k].trim().slice(0, max) : undefined;

  let link = str('link', 500);
  if (link && !/^https?:\/\/[^\s]+$/i.test(link)) {
    return { ok: false, message: '参考链接需以 http:// 或 https:// 开头。' };
  }
  if (!link) link = undefined;

  return {
    ok: true,
    data: {
      kind: b.kind,
      vol: str('vol', 16),
      volName: str('volName', 32),
      lesson: str('lesson', 32),
      lessonNum: str('lessonNum', 16),
      lessonTitle: str('lessonTitle', 80),
      lessonUrl: str('lessonUrl', 120),
      col: str('col', 32),
      colName: str('colName', 40),
      block: str('block', 64),
      blockTitle: str('blockTitle', 80),
      file: str('file', 200),
      excerpt: str('excerpt', 180),
      content,
      link,
      author: str('author', 40),
      turnstileToken: str('turnstileToken', 2048),
    },
  };
}

function buildLabels(payload: FeedbackSubmission, needsReview: boolean): string[] {
  const labels = [
    '内容反馈',
    payload.kind === 'fix' ? '反馈:纠错' : '反馈:增补',
    '来源:站内',
  ];
  if (payload.volName) labels.push(`册:${payload.volName}`);
  if (payload.kind === 'add' && payload.col === 'sucai') labels.push('素材');
  if (needsReview) labels.push('待人工复核');
  return [...new Set(labels)];
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin');
    const allowedOrigins = parseAllowedOrigins(env.ALLOWED_ORIGINS);
    const allowedHostnames = new Set(
      allowedOrigins
        .map((o) => {
          try {
            return new URL(o).hostname;
          } catch {
            return '';
          }
        })
        .filter(Boolean),
    );

    if (request.method === 'OPTIONS') {
      if (!isOriginAllowed(origin, allowedOrigins)) {
        return new Response('Origin not allowed', { status: 403 });
      }
      return new Response(null, { status: 204, headers: corsHeaders(origin, allowedOrigins) });
    }

    if (!isOriginAllowed(origin, allowedOrigins)) {
      return jsonResponse({ ok: false, message: '来源域名未授权。' }, 403, origin, allowedOrigins);
    }

    if (request.method === 'GET' && url.pathname === '/api/health') {
      return jsonResponse({ ok: true, service: 'parmanna-feedback' }, 200, origin, allowedOrigins);
    }

    if (request.method === 'GET' && url.pathname === '/api/feedback') {
      try {
        const bypass = url.searchParams.get('fresh') === '1';
        const { items, updatedAt } = await loadAllFeedbackItems(env, bypass);
        const filtered = filterFeedbackItems(items, url);
        const openCount = items.filter((i) => i.state === 'open').length;
        const closedCount = items.filter((i) => i.state === 'closed').length;
        return jsonResponse(
          {
            ok: true,
            items: filtered,
            counts: { open: openCount, closed: closedCount, total: items.length },
            updatedAt,
          },
          200,
          origin,
          allowedOrigins,
          { 'Cache-Control': bypass ? 'no-store' : 'public, max-age=60' },
        );
      } catch (err) {
        return jsonResponse(
          { ok: false, message: '暂时无法读取勘误看板数据。', detail: (err as Error).message },
          502,
          origin,
          allowedOrigins,
        );
      }
    }

    if (request.method === 'POST' && url.pathname === '/api/feedback') {
      const rate = await checkRateLimit(request);
      if (!rate.allowed) {
        return jsonResponse(
          { ok: false, message: '提交过于频繁，请 10 分钟后再试。' },
          429,
          origin,
          allowedOrigins,
        );
      }

      let rawBody: unknown;
      try {
        rawBody = await request.json();
      } catch {
        return jsonResponse({ ok: false, message: '无效的 JSON 请求体。' }, 400, origin, allowedOrigins);
      }

      const validated = validateSubmission(rawBody);
      if (!validated.ok) {
        return jsonResponse({ ok: false, message: validated.message }, 400, origin, allowedOrigins);
      }
      const payload = validated.data;

      const ts = await verifyTurnstile(
        env.TURNSTILE_SECRET_KEY,
        payload.turnstileToken,
        request.headers.get('CF-Connecting-IP'),
        { expectedHostnames: allowedHostnames, expectedAction: 'feedback' },
      );
      if (!ts.ok) {
        return jsonResponse({ ok: false, message: ts.error || '人机验证失败。' }, 403, origin, allowedOrigins);
      }

      if (!env.GITHUB_TOKEN) {
        return jsonResponse({ ok: false, message: '后端尚未配置 GitHub 写入凭据。' }, 503, origin, allowedOrigins);
      }

      // Only compare against OPEN issues; closed issues are intentionally ignored so recurrences create new issues
      let openCandidates: FeedbackItem[] = [];
      try {
        const { items } = await loadAllFeedbackItems(env, true);
        openCandidates = items.filter((it) => {
          if (it.state !== 'open') return false;
          if (payload.lesson && it.lesson) return it.lesson === payload.lesson;
          if (payload.vol && it.vol) return it.vol === payload.vol;
          return true;
        });
      } catch {
        openCandidates = [];
      }

      const triage = await triageFeedback(env, payload, openCandidates);

      if (triage.decision === 'reject') {
        return jsonResponse(
          {
            ok: false,
            status: 'rejected',
            message: triage.reject_reason || '内容似乎与本节无关或信息不足，请补充后再试。',
          },
          422,
          origin,
          allowedOrigins,
        );
      }

      if (triage.decision === 'duplicate' && triage.duplicate_of) {
        const target = openCandidates.find((c) => c.number === triage.duplicate_of && c.state === 'open');
        if (target) {
          await appendDuplicateComment(env, target.number, buildDuplicateComment(payload));
          await invalidateFeedbackCache();
          return jsonResponse(
            {
              ok: true,
              status: 'merged',
              message: `已有老师提交过类似反馈，已为你附议补充至 #${target.number}`,
              issue: { number: target.number, htmlUrl: target.htmlUrl, title: target.title },
            },
            200,
            origin,
            allowedOrigins,
          );
        }
      }

      const tag = payload.kind === 'fix' ? '[纠错]' : '[增补]';
      const scope = payload.lesson || payload.vol || '全书';
      const title = `${tag}[${scope}] ${triage.clean_title || payload.content.slice(0, 24)}`;
      const repoUrl = `https://github.com/${env.GITHUB_OWNER}/${env.GITHUB_REPO}`;
      const body = buildIssueBody(payload, env.SITE_URL, repoUrl);
      const labels = buildLabels(payload, !!triage.fallback);

      const created = await createIssue(env, { title, body, labels });
      await invalidateFeedbackCache();

      return jsonResponse(
        {
          ok: true,
          status: 'created',
          message: `已收到反馈，已记录为 #${created.number}`,
          issue: {
            number: created.number,
            htmlUrl: created.html_url,
            title: created.title,
          },
        },
        201,
        origin,
        allowedOrigins,
      );
    }

    const meTooMatch = /^\/api\/feedback\/(\d+)\/me-too$/.exec(url.pathname);
    if (request.method === 'POST' && meTooMatch) {
      const rate = await checkRateLimit(request, 10);
      if (!rate.allowed) {
        return jsonResponse({ ok: false, message: '操作过于频繁，请稍后再试。' }, 429, origin, allowedOrigins);
      }
      if (!env.GITHUB_TOKEN) {
        return jsonResponse({ ok: false, message: '后端尚未配置 GitHub 写入凭据。' }, 503, origin, allowedOrigins);
      }

      let rawBody: Record<string, unknown> = {};
      try {
        rawBody = (await request.json()) as Record<string, unknown>;
      } catch {
        // Optional body
      }
      const ts = await verifyTurnstile(
        env.TURNSTILE_SECRET_KEY,
        typeof rawBody.turnstileToken === 'string' ? rawBody.turnstileToken : undefined,
        request.headers.get('CF-Connecting-IP'),
        { expectedHostnames: allowedHostnames, expectedAction: 'me-too' },
      );
      if (!ts.ok) {
        return jsonResponse({ ok: false, message: ts.error || '人机验证失败。' }, 403, origin, allowedOrigins);
      }

      const num = Number(meTooMatch[1]);
      const issue = await fetchSingleIssue(env, num);
      if (!issue || issue.state !== 'open') {
        return jsonResponse({ ok: false, message: '该反馈不存在或已关闭。' }, 404, origin, allowedOrigins);
      }
      const hasContentLabel = issue.labels.some((l) => (typeof l === 'string' ? l : l.name) === '内容反馈');
      if (!hasContentLabel) {
        return jsonResponse({ ok: false, message: '仅支持对内容反馈附议。' }, 400, origin, allowedOrigins);
      }

      const author = typeof rawBody.author === 'string' && rawBody.author.trim() ? rawBody.author.trim().slice(0, 40) : '匿名';
      await appendDuplicateComment(env, num, `+1 同感 / 我也遇到了此问题\n\n<sub>附议来源：站内点击（${author}）</sub>`);
      await invalidateFeedbackCache();

      return jsonResponse(
        { ok: true, status: 'merged', message: `已为 #${num} 附议 +1`, issue: { number: num, htmlUrl: issue.html_url } },
        200,
        origin,
        allowedOrigins,
      );
    }

    return jsonResponse({ ok: false, message: 'Not Found' }, 404, origin, allowedOrigins);
  },

  async scheduled(controller: { scheduledTime?: number; cron?: string }, env: Env): Promise<void> {
    const now = controller?.scheduledTime ? new Date(controller.scheduledTime) : new Date();
    await runDailyIssueDigest(env, now);
  },
};
