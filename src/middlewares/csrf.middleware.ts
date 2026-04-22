import { csrf } from 'hono/csrf';
import { env } from '../configs/env';
import { parseOrigins } from '../utils/origins';

export const csrfMiddleware = csrf({
  origin: parseOrigins(env.CSRF_ORIGINS ?? env.CORS_ORIGINS),
});
