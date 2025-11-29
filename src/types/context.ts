import type { Context as HonoContext } from 'hono';
import type { Env } from './env';

export interface Variables {
  userId?: string;
  user?: {
    id: string;
    email: string;
  };
}

export type Context = HonoContext<{ Bindings: Env; Variables: Variables }>;
