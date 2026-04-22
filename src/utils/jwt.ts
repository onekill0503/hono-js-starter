import { sign, verify } from 'hono/jwt';
import { env } from '../configs/env';
import { JWT_EXPIRATION_SECONDS } from '../constants';
import type { JwtPayload, JwtPayloadInput } from '../types/jwt';

const JWT_ALGORITHM = 'HS256';

export async function generateToken(payload: JwtPayloadInput): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const claims: JwtPayload = {
    ...payload,
    iat: now,
    exp: now + JWT_EXPIRATION_SECONDS,
  };
  return await sign(claims, env.JWT_SECRET, JWT_ALGORITHM);
}

export async function verifyToken(token: string): Promise<JwtPayload> {
  const payload = await verify(token, env.JWT_SECRET, JWT_ALGORITHM);
  return payload as JwtPayload;
}
