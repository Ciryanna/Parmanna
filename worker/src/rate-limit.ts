const WINDOW_SECONDS = 600; // 10 minutes
const MAX_REQUESTS = 10;

async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function checkRateLimit(request: Request, limit = MAX_REQUESTS): Promise<{ allowed: boolean; remaining: number }> {
  const cacheStorage = (globalThis as { caches?: { default?: Cache } }).caches;
  const cache = cacheStorage?.default;
  if (!cache) {
    return { allowed: true, remaining: limit };
  }

  const ip =
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    'unknown';
  const bucket = Math.floor(Date.now() / (WINDOW_SECONDS * 1000));
  const keyHash = await sha256Hex(`${ip}:${bucket}`);
  const cacheKey = new Request(`https://rate-limit.parmanna.internal/${keyHash}`);

  try {
    const existing = await cache.match(cacheKey);
    const count = existing ? Number(await existing.text()) || 0 : 0;
    if (count >= limit) {
      return { allowed: false, remaining: 0 };
    }
    const nextCount = count + 1;
    await cache.put(
      cacheKey,
      new Response(String(nextCount), {
        headers: {
          'Cache-Control': `public, max-age=${WINDOW_SECONDS}`,
        },
      }),
    );
    return { allowed: true, remaining: Math.max(0, limit - nextCount) };
  } catch {
    return { allowed: true, remaining: limit };
  }
}
