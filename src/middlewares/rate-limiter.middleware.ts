import { rateLimiter } from 'hono-rate-limiter';

export const rateLimiterMiddleware = rateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-6',
  keyGenerator: (c) => c.req.header('x-forwarded-for') ?? 'anonymous',
});
