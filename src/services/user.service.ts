import { eq } from 'drizzle-orm';
import { db } from '../configs/database';
import { users } from '../models';
import { hashPassword, verifyPassword } from '../utils/password';
import { createSpan } from '../utils/telemetry';
import type { RegisterInput } from '../validators';

export async function createUser(data: RegisterInput) {
  return createSpan('createUser', async () => {
    const hashedPassword = await hashPassword(data.password);

    const [user] = await db
      .insert(users)
      .values({
        email: data.email,
        password: hashedPassword,
      })
      .returning();

    return user;
  });
}

export async function findUserByEmail(email: string) {
  return createSpan('findUserByEmail', async () => {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  });
}

export async function findUserById(id: number) {
  return createSpan('findUserById', async () => {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  });
}

export async function authenticateUser(email: string, password: string) {
  return createSpan('authenticateUser', async () => {
    const user = await findUserByEmail(email);
    const isValid = await verifyPassword(password, user?.password ?? '');

    return isValid ? user : null;
  });
}
