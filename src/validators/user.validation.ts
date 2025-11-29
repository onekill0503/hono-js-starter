import { z } from 'zod';

export const userIdSchema = z.object({
  id: z.string().regex(/^\d+$/),
});

export type UserIdInput = z.infer<typeof userIdSchema>;
