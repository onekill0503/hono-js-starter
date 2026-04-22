import { BEARER_PREFIX } from '../constants';
import type { Context } from '../types/context';
import { verifyToken } from '../utils/jwt';
import { unauthorized } from '../utils/response';

export async function jwtMiddleware(c: Context, next: () => Promise<void>) {
  const authHeader = c.req.header('Authorization');

  if (!authHeader?.startsWith(BEARER_PREFIX)) {
    return unauthorized(c, 'Missing or invalid authorization header');
  }

  const token = authHeader.slice(BEARER_PREFIX.length).trim();

  if (!token) {
    return unauthorized(c, 'Missing or invalid authorization header');
  }

  try {
    const payload = await verifyToken(token);
    c.set('userId', payload.userId);
    c.set('user', { id: payload.userId, email: payload.email });
    await next();
  } catch {
    return unauthorized(c, 'Invalid or expired token');
  }
}
