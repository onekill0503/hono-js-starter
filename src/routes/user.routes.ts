import { Hono } from 'hono';
import { describeRoute, resolver } from 'hono-openapi';
import { jwtMiddleware } from '../middlewares';
import { findUserById } from '../services/user.service';
import type { AppEnv } from '../types/context';
import { notFound, success } from '../utils/response';
import { errorResponseSchema, userDataSchema } from './schemas';

const user = new Hono<AppEnv>();

user.use('/*', jwtMiddleware);

const jsonResponse = (schema: ReturnType<typeof resolver>) => ({
  content: { 'application/json': { schema } },
});

user.get(
  '/me',
  describeRoute({
    tags: ['User'],
    summary: 'Get current user',
    description: 'Get the currently authenticated user information',
    security: [{ Bearer: [] }],
    responses: {
      200: { description: 'User retrieved successfully', ...jsonResponse(resolver(userDataSchema)) },
      401: { description: 'Unauthorized', ...jsonResponse(resolver(errorResponseSchema)) },
      404: { description: 'User not found', ...jsonResponse(resolver(errorResponseSchema)) },
    },
  }),
  async (c) => {
    const userId = c.get('userId');
    const userRecord = await findUserById(Number(userId));

    if (!userRecord) {
      return notFound(c, 'User not found');
    }

    return success(
      c,
      {
        id: userRecord.id,
        email: userRecord.email,
        createdAt: userRecord.createdAt.toISOString(),
      },
      'User retrieved successfully'
    );
  }
);

export default user;
