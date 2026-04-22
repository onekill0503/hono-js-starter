import { eq } from 'drizzle-orm';
import { db } from '../configs/database';
import { users } from '../models';
import type { PublicUser } from '../types/user';
import { hashPassword, verifyPassword } from '../utils/password';
import { createSpan } from '../utils/telemetry';
import type { RegisterInput } from '../validators';

interface UserRecord extends PublicUser {
  password: string;
}

function toPublicUser(user: UserRecord): PublicUser {
  const { password: _password, ...publicUser } = user;
  return publicUser;
}

export async function createUser(data: RegisterInput): Promise<PublicUser> {
  return createSpan('createUser', async () => {
    const hashedPassword = await hashPassword(data.password);

    const [user] = await db
      .insert(users)
      .values({
        email: data.email,
        password: hashedPassword,
      })
      .returning();

    return toPublicUser(user as UserRecord);
  });
}

export async function findUserByEmail(email: string): Promise<UserRecord | undefined> {
  return createSpan('findUserByEmail', async () => {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user as UserRecord | undefined;
  });
}

export async function findUserById(id: number): Promise<PublicUser | null> {
  return createSpan('findUserById', async () => {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user ? toPublicUser(user as UserRecord) : null;
  });
}

export async function authenticateUser(
  email: string,
  password: string
): Promise<PublicUser | null> {
  return createSpan('authenticateUser', async () => {
    const user = await findUserByEmail(email);
    const isValid = await verifyPassword(password, user?.password ?? '');

    return isValid && user ? toPublicUser(user) : null;
  });
}
