import { BCRYPT_COST, PASSWORD_MAX_LENGTH } from '../constants';

function assertSafeLength(password: string): void {
  if (Buffer.byteLength(password, 'utf8') > PASSWORD_MAX_LENGTH) {
    throw new Error(`Password exceeds max length of ${String(PASSWORD_MAX_LENGTH)} bytes`);
  }
}

export async function hashPassword(password: string): Promise<string> {
  assertSafeLength(password);
  return await Bun.password.hash(password, {
    algorithm: 'bcrypt',
    cost: BCRYPT_COST,
  });
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  if (!hash) return false;
  try {
    assertSafeLength(password);
  } catch {
    return false;
  }
  return await Bun.password.verify(password, hash);
}
