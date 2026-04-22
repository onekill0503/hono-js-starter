import type { Context as HonoContext } from 'hono';

export interface AppVariables {
  userId?: string;
  user?: {
    id: string;
    email: string;
  };
}

export interface AppEnv {
  Variables: AppVariables;
}

export type Context = HonoContext<AppEnv>;
