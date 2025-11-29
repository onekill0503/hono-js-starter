import { sign, verify } from 'hono/jwt';
import { env } from '../configs/env';

export interface JwtPayload {
  userId: string;
  email: string;
  exp?: number;
}

export async function generateToken(payload: Omit<JwtPayload, 'exp'>): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7;
  return await sign({ ...payload, exp }, env.JWT_SECRET);
}

export async function verifyToken(token: string): Promise<JwtPayload> {
  return await verify(token, env.JWT_SECRET) as JwtPayload;
}
