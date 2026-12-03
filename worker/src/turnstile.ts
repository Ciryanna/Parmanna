export interface TurnstileResult {
  ok: boolean;
  error?: string;
}

export async function verifyTurnstile(
  secretKey: string | undefined,
  token: string | undefined,
  remoteIp: string | null,
): Promise<TurnstileResult> {
  if (!secretKey) {
    return { ok: true };
  }
  if (!token || !token.trim()) {
    return { ok: false, error: '请先完成人机验证后再提交。' };
  }

  const body = new URLSearchParams({
    secret: secretKey,
    response: token.trim(),
  });
  if (remoteIp) body.set('remoteip', remoteIp);

  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });
    if (!res.ok) {
      return { ok: false, error: '人机验证服务暂时不可用，请稍后再试。' };
    }
    const data = (await res.json()) as { success?: boolean; 'error-codes'?: string[] };
    if (!data.success) {
      return { ok: false, error: '人机验证未通过，请刷新重试。' };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: '人机验证请求失败，请稍后重试。' };
  }
}
