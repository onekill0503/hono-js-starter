import { cors } from 'hono/cors';
import { env } from '../configs/env';
import { parseOrigins } from '../utils/origins';

export const corsMiddleware = cors({
  origin: parseOrigins(env.CORS_ORIGINS),
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
  exposeHeaders: ['Content-Length', 'X-Request-Id'],
  maxAge: 600,
  credentials: true,
});
