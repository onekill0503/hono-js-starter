import { Hono } from 'hono';
import { describeRoute, resolver, validator as zValidator } from 'hono-openapi';
import { HttpStatus } from '../constants';
import { authenticateUser, createUser } from '../services/user.service';
import type { AppEnv } from '../types/context';
import { generateToken } from '../utils/jwt';
import { conflict, created, error, success, unauthorized } from '../utils/response';
import { loginSchema, registerSchema } from '../validators';
import { authResponseSchema, errorResponseSchema } from './schemas';

const auth = new Hono<AppEnv>();

const jsonResponse = (schema: ReturnType<typeof resolver>) => ({
  content: { 'application/json': { schema } },
});

auth.post(
  '/register',
  describeRoute({
    tags: ['Authentication'],
    summary: 'Register a new user',
    description: 'Create a new user account with email and password',
    responses: {
      201: { description: 'User registered successfully', ...jsonResponse(resolver(authResponseSchema)) },
      409: { description: 'Email already exists', ...jsonResponse(resolver(errorResponseSchema)) },
      500: { description: 'Registration failed', ...jsonResponse(resolver(errorResponseSchema)) },
    },
  }),
  zValidator('json', registerSchema),
  async (c) => {
    const data = c.req.valid('json');

    try {
      const user = await createUser(data);
      const token = await generateToken({ userId: String(user.id), email: user.email });

      return created(
        c,
        { token, user: { id: user.id, email: user.email } },
        'User registered successfully'
      );
    } catch (err) {
      if (err instanceof Error && err.message.includes('unique')) {
        return conflict(c, 'Email already exists', 'Registration failed');
      }
      return error(c, 'Failed to register user', 'Registration failed', HttpStatus.INTERNAL_SERVER_ERROR);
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
      200: { description: 'Login successful', ...jsonResponse(resolver(authResponseSchema)) },
      401: { description: 'Invalid credentials', ...jsonResponse(resolver(errorResponseSchema)) },
    },
  }),
  zValidator('json', loginSchema),
  async (c) => {
    const { email, password } = c.req.valid('json');
    const user = await authenticateUser(email, password);

    if (!user) {
      return unauthorized(c, 'Invalid credentials', 'Login failed');
    }

    const token = await generateToken({ userId: String(user.id), email: user.email });

    return success(
      c,
      { token, user: { id: user.id, email: user.email } },
      'Login successful'
    );
  }
);

export default auth;
