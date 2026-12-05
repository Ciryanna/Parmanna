import type { Env, FeedbackItem, FeedbackSubmission, TriageResult } from './types.ts';

export function fallbackTitleFromContent(content: string): string {
  const clean = content.replace(/\s+/g, ' ').trim();
  return clean.length > 26 ? `${clean.slice(0, 25)}…` : clean;
}

export function extractJsonObject(raw: unknown): Record<string, unknown> | null {
  if (!raw) return null;
  if (typeof raw === 'object' && !Array.isArray(raw)) {
    const obj = raw as Record<string, unknown>;
    if ('decision' in obj) return obj;
    if ('response' in obj) return extractJsonObject(obj.response);
    if (Array.isArray(obj.choices) && obj.choices[0]) {
      const msg = (obj.choices[0] as { message?: { content?: unknown } }).message;
      if (msg?.content) return extractJsonObject(msg.content);
    }
    return null;
  }
  if (typeof raw !== 'string') return null;

  let text = raw
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start >= 0 && end > start) {
    text = text.slice(start, end + 1);
  }
  try {
    const parsed = JSON.parse(text);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

export function normalizeTriageOutput(
  raw: unknown,
  content: string,
  openCandidates: FeedbackItem[],
): TriageResult {
  const obj = extractJsonObject(raw);
  const fallbackTitle = fallbackTitleFromContent(content);
  if (!obj) {
    return { decision: 'create', clean_title: fallbackTitle, fallback: true };
  }

  const decision = obj.decision;
  if (decision === 'reject') {
    const reason =
      typeof obj.reject_reason === 'string' && obj.reject_reason.trim()
        ? obj.reject_reason.trim().slice(0, 80)
        : '内容似乎与本节教学内容无关或信息过少，请补充具体说明。';
    return { decision: 'reject', reject_reason: reason };
  }

  if (decision === 'duplicate') {
    const dupNum = Number(obj.duplicate_of);
    const validOpen = openCandidates.some((c) => c.state === 'open' && c.number === dupNum);
    if (validOpen) {
      return { decision: 'duplicate', duplicate_of: dupNum };
    }
  }

  const cleanTitle =
    typeof obj.clean_title === 'string' && obj.clean_title.trim()
      ? obj.clean_title.replace(/[\r\n]+/g, ' ').trim().slice(0, 32)
      : fallbackTitle;

  return { decision: 'create', clean_title: cleanTitle };
}

export async function triageFeedback(
  env: Env,
  payload: FeedbackSubmission,
  openCandidates: FeedbackItem[],
): Promise<TriageResult> {
  const fallbackTitle = fallbackTitleFromContent(payload.content);
  if (!env.AI) {
    return { decision: 'create', clean_title: fallbackTitle, fallback: true };
  }

  const openList = openCandidates
    .filter((c) => c.state === 'open')
    .slice(0, 20)
    .map((c) => ({
      number: c.number,
      kind: c.kind,
      block: c.blockTitle || c.colName || '',
      title: c.title,
      summary: c.summary.slice(0, 80),
    }));

  const systemPrompt = [
    '你是高中物理教研资源库《高中物理教学举要》的内容反馈审核助手。',
    '请对用户提交的纠错或增补意见做三件事，并严格输出 JSON 对象（不要输出多余文字）：',
    '1. 垃圾/广告/无意义过滤：如果内容是广告推广、刷屏乱码、人身攻击、纯情绪发泄、或完全与高中物理教学/网页内容无关，返回 {"decision":"reject","reject_reason":"简短中文原因"}。',
    '2. 语义判重（仅对比 open_issues 列表里未关闭的 Issue）：如果新反馈和某条已有 open Issue 反映的是同一个具体错误或同一个增补点，返回 {"decision":"duplicate","duplicate_of":对应Issue编号}。注意：如果只是同一节的不同块或不同问题，不要合并。',
    '3. 通过并新建：否则返回 {"decision":"create","clean_title":"不超过24个字的简洁中文标题，点明具体错处或增补内容"}。',
  ].join('\n');

  const userPrompt = JSON.stringify(
    {
      feedback_kind: payload.kind === 'fix' ? '纠错' : '增补',
      location: {
        volume: payload.volName || '',
        lesson: `${payload.lessonNum || ''} ${payload.lessonTitle || ''}`.trim(),
        column: payload.colName || '',
        block: payload.blockTitle || '',
      },
      original_excerpt: (payload.excerpt || '').slice(0, 120),
      user_content: payload.content.trim(),
      reference_link: payload.link || '',
      open_issues: openList,
    },
    null,
    2,
  );

  try {
    const model = env.AI_MODEL || '@cf/qwen/qwen3.8-27b';
    const aiPromise = env.AI.run(model, {
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      chat_template_kwargs: { enable_thinking: false },
      response_format: { type: 'json_object' },
      max_completion_tokens: 400,
      temperature: 0.1,
    });

    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('AI timeout')), 18000),
    );

    const res = await Promise.race([aiPromise, timeoutPromise]);
    return normalizeTriageOutput(res, payload.content, openCandidates);
  } catch {
    return { decision: 'create', clean_title: fallbackTitle, fallback: true };
  }
}
