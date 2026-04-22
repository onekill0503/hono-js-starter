import { z } from 'zod';

export const healthResponseSchema = z.object({
  message: z.string(),
  data: z.object({
    status: z.string(),
    timestamp: z.string(),
  }),
});
