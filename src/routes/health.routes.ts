import { Hono } from 'hono';
import { describeRoute, resolver } from 'hono-openapi';
import { z } from 'zod';
import { success } from '../utils/response';

const health = new Hono();

const healthResponseSchema = z.object({
  message: z.string(),
  data: z.object({
    status: z.string(),
    timestamp: z.string(),
  }),
});

health.get(
  '/',
  describeRoute({
    tags: ['Health'],
    summary: 'Health check endpoint',
    description: 'Check if the service is running and healthy',
    responses: {
      200: {
        description: 'Service is healthy',
        content: {
          'application/json': {
            schema: resolver(healthResponseSchema),
          },
        },
      },
    },
  }),
  (c) => {
    return success(c, {
      status: 'ok',
      timestamp: new Date().toISOString(),
    }, 'Service is healthy');
  }
);

export default health;
