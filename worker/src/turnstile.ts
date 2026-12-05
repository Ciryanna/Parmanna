export interface TurnstileResult {
  ok: boolean;
  error?: string;
}

export interface TurnstileVerifyOptions {
  expectedHostnames?: Set<string>;
  expectedAction?: string;
}

export async function verifyTurnstile(
  secretKey: string | undefined,
  token: string | undefined,
  remoteIp: string | null,
  opts?: TurnstileVerifyOptions,
): Promise<TurnstileResult> {
  if (!secretKey) {
    return { ok: true };
  }
  const trimmed = typeof token === 'string' ? token.trim() : '';
  if (!trimmed || trimmed.length > 2048) {
    return { ok: false, error: '请先完成人机验证后再提交。' };
  }

  const body = new URLSearchParams({
    secret: secretKey,
    response: trimmed,
  });
  if (remoteIp) body.set('remoteip', remoteIp);

  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      signal: AbortSignal.timeout(10_000),
      body: body.toString(),
    });
    if (!res.ok) {
      return { ok: false, error: '人机验证服务暂时不可用，请稍后再试。' };
    }
    const data = (await res.json()) as {
      success?: boolean;
      action?: string;
      hostname?: string;
      'error-codes'?: string[];
    };
    if (!data.success) {
      return { ok: false, error: '人机验证未通过，请刷新重试。' };
    }
    if (opts?.expectedAction && data.action !== opts.expectedAction) {
      return { ok: false, error: '人机验证动作不匹配，请刷新重试。' };
    }
    if (opts?.expectedHostnames?.size && (!data.hostname || !opts.expectedHostnames.has(data.hostname))) {
      return { ok: false, error: '人机验证来源域名不匹配。' };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: '人机验证请求失败，请稍后重试。' };
  }
}
