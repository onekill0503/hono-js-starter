import { Hono } from 'hono';
import { describeRoute, resolver } from 'hono-openapi';
import { z } from 'zod';
import { jwtMiddleware } from '../middlewares';
import { findUserById } from '../services/user.service';
import { success } from '../utils/response';

const user = new Hono();

user.use('/*', jwtMiddleware);

const userDataSchema = z.object({
  message: z.string(),
  data: z.object({
    id: z.number(),
    email: z.string(),
    createdAt: z.string(),
  }),
});

const errorResponseSchema = z.object({
  message: z.string(),
  error: z.string(),
});

user.get(
  '/me',
  describeRoute({
    tags: ['User'],
    summary: 'Get current user',
    description: 'Get the currently authenticated user information',
    security: [
      {
        Bearer: [],
      },
    ],
    responses: {
      200: {
        description: 'User retrieved successfully',
        content: {
          'application/json': {
            schema: resolver(userDataSchema),
          },
        },
      },
      401: {
        description: 'Unauthorized',
        content: {
          'application/json': {
            schema: resolver(errorResponseSchema),
          },
        },
      },
    },
  }),
  async (c) => {
    const userId = c.get('userId');
    const userRecord = await findUserById(Number(userId));

    const userData = {
      id: userRecord.id,
      email: userRecord.email,
      createdAt: userRecord.createdAt.toISOString(),
    };

    return success(c, userData, 'User retrieved successfully');
  }
);

export default user;
