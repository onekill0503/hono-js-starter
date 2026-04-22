import { z } from 'zod';

export const userDataSchema = z.object({
  message: z.string(),
  data: z.object({
    id: z.number(),
    email: z.string(),
    createdAt: z.string(),
  }),
});
