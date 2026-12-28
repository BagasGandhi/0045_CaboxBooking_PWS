// Vercel Edge Middleware: CORS, Rate Limiting, dan validasi header Authorization
const PUBLIC_PATHS = [
  '/health',
  '/api',
  '/api/',
  '/api/auth/register',
  '/api/auth/login',
  '/api/auth/refresh'
];

// Sliding-window in-memory rate limiter (untuk skenario demo/edge single-region)
// Di production multi-region bisa diganti Upstash Redis.
const rateLimitStore = new Map();
const WINDOW_MS = 60 * 1000; // 1 menit
const MAX_REQUESTS = 60;

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = rateLimitStore.get(ip) || { count: 0, resetAt: now + WINDOW_MS };

  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + WINDOW_MS;
  }

  entry.count += 1;
  rateLimitStore.set(ip, entry);

  return {
    allowed: entry.count <= MAX_REQUESTS,
    remaining: Math.max(0, MAX_REQUESTS - entry.count),
    resetAt: entry.resetAt
  };
}

export const config = {
  matcher: ['/api/:path*', '/health']
};

export default function middleware(request) {
  const { pathname } = new URL(request.url);
  const method = request.method;

  // Preflight CORS
  if (method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': process.env.ALLOWED_ORIGIN || '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization'
      }
    });
  }

  // Rate limiting per IP
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const rl = checkRateLimit(ip);
  if (!rl.allowed) {
    return new Response(
      JSON.stringify({
        success: false,
        message: 'Terlalu banyak permintaan melalui gateway, coba lagi sebentar.'
      }),
      {
        status: 429,
        headers: {
          'Content-Type': 'application/json',
          'X-RateLimit-Limit': String(MAX_REQUESTS),
          'X-RateLimit-Remaining': '0'
        }
      }
    );
  }

  // Validasi format Authorization untuk protected endpoint
  const isPublic = PUBLIC_PATHS.includes(pathname);
  if (!isPublic) {
    const authHeader = request.headers.get('authorization') || '';
    const [scheme, token] = authHeader.split(' ');
    if (scheme !== 'Bearer' || !token) {
      return new Response(
        JSON.stringify({
          success: false,
          message: 'Gateway: Header Authorization Bearer token wajib disertakan'
        }),
        {
          status: 401,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }
  }

  // Lolos validasi gateway, lanjut ke serverless proxy handler
  return undefined;
}
