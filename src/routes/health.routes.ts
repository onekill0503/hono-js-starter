import { Hono } from 'hono';
import { describeRoute, resolver } from 'hono-openapi';
import type { AppEnv } from '../types/context';
import { success } from '../utils/response';
import { healthResponseSchema } from './schemas';

const health = new Hono<AppEnv>();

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
  (c) =>
    success(
      c,
      { status: 'ok', timestamp: new Date().toISOString() },
      'Service is healthy'
    )
);

export default health;
