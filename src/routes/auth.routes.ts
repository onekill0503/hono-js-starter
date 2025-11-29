import { Hono } from 'hono';
import { describeRoute, resolver, validator as zValidator } from 'hono-openapi';
import { z } from 'zod';
import { createUser, authenticateUser } from '../services/user.service';
import { generateToken } from '../utils/jwt';
import { created, error, success, unauthorized } from '../utils/response';
import { loginSchema, registerSchema } from '../validators';

const auth = new Hono();

const authResponseSchema = z.object({
  message: z.string(),
  data: z.object({
    token: z.string(),
    user: z.object({
      id: z.number(),
      email: z.string(),
    }),
  }),
});

const errorResponseSchema = z.object({
  message: z.string(),
  error: z.string(),
});

auth.post(
  '/register',
  describeRoute({
    tags: ['Authentication'],
    summary: 'Register a new user',
    description: 'Create a new user account with email and password',
    responses: {
      201: {
        description: 'User registered successfully',
        content: {
          'application/json': {
            schema: resolver(authResponseSchema),
          },
        },
      },
      409: {
        description: 'Email already exists',
        content: {
          'application/json': {
            schema: resolver(errorResponseSchema),
          },
        },
      },
      500: {
        description: 'Registration failed',
        content: {
          'application/json': {
            schema: resolver(errorResponseSchema),
          },
        },
      },
    },
  }),
  zValidator('json', registerSchema),
  async (c) => {
    const data = c.req.valid('json');

    try {
      const user = await createUser(data);
      const userId = String(user.id);

      const token = await generateToken({
        userId,
        email: user.email,
      });

      return created(c, {
        token,
        user: {
          id: user.id,
          email: user.email,
        },
      }, 'User registered successfully');
    } catch (err) {
      if (err instanceof Error && err.message.includes('unique')) {
        return error(c, 'Email already exists', 'Registration failed', 409);
      }
      return error(c, 'Failed to register user', 'Registration failed');
    }
  }
);

auth.post(
  '/login',
  describeRoute({
    tags: ['Authentication'],
    summary: 'Login user',
    description: 'Authenticate user with email and password',
    responses: {
      200: {
        description: 'Login successful',
        content: {
          'application/json': {
            schema: resolver(authResponseSchema),
          },
        },
      },
      401: {
        description: 'Invalid credentials',
        content: {
          'application/json': {
            schema: resolver(errorResponseSchema),
          },
        },
      },
    },
  }),
  zValidator('json', loginSchema),
  async (c) => {
    const { email, password } = c.req.valid('json');

    const user = await authenticateUser(email, password);

    if (!user) {
      return unauthorized(c, 'Invalid credentials', 'Login failed');
    }

    const userId = String(user.id);
    const token = await generateToken({
      userId,
      email: user.email,
    });

    return success(c, {
      token,
      user: {
        id: user.id,
        email: user.email,
      },
    }, 'Login successful');
  }
);

export default auth;
