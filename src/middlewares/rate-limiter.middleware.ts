import { rateLimiter } from 'hono-rate-limiter';
import type { Context } from 'hono';
import { env } from '../configs/env';
import { RATE_LIMIT_MAX_REQUESTS, RATE_LIMIT_WINDOW_MS } from '../constants';

function clientKey(c: Context): string {
  if (env.TRUSTED_PROXY) {
    const forwardedFor = c.req.header('x-forwarded-for');
    if (forwardedFor) {
      const [clientIp] = forwardedFor.split(',');
      const trimmed = clientIp?.trim();
      if (trimmed) return trimmed;
    }
  }

  const remote =
    c.req.header('x-real-ip') ??
    c.req.header('cf-connecting-ip') ??
    c.req.raw.headers.get('x-forwarded-for');

  return remote?.split(',')[0]?.trim() ?? 'unknown';
}

export const rateLimiterMiddleware = rateLimiter({
  windowMs: RATE_LIMIT_WINDOW_MS,
  limit: RATE_LIMIT_MAX_REQUESTS,
  standardHeaders: 'draft-6',
  keyGenerator: clientKey,
});
