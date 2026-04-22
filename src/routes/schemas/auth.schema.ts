import { z } from 'zod';

export const authResponseSchema = z.object({
  message: z.string(),
  data: z.object({
    token: z.string(),
    user: z.object({
      id: z.number(),
      email: z.string(),
    }),
  }),
});
