export function parseAllowedOrigins(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

export function isOriginAllowed(origin: string | null, allowedOrigins: string[]): boolean {
  if (!origin) return true; // Non-browser clients / curl / health checks
  const normalized = origin.trim().replace(/\/+$/, '');
  if (allowedOrigins.includes('*')) return true;
  return allowedOrigins.includes(normalized);
}

export function corsHeaders(origin: string | null, allowedOrigins: string[]): Record<string, string> {
  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
  if (origin && isOriginAllowed(origin, allowedOrigins)) {
    headers['Access-Control-Allow-Origin'] = origin.trim().replace(/\/+$/, '');
  } else if (allowedOrigins.length > 0 && !allowedOrigins.includes('*')) {
    headers['Access-Control-Allow-Origin'] = allowedOrigins[0];
  } else {
    headers['Access-Control-Allow-Origin'] = '*';
  }
  return headers;
}

export function jsonResponse(
  data: unknown,
  status: number,
  origin: string | null,
  allowedOrigins: string[],
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders(origin, allowedOrigins),
      ...extraHeaders,
    },
  });
}
