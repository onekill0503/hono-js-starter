import { bearerAuth } from 'hono/bearer-auth';
import { env } from '../configs/env';

export const bearerMiddleware = bearerAuth({
  token: env.JWT_SECRET,
});
