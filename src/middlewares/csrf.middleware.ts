import { csrf } from 'hono/csrf';

export const csrfMiddleware = csrf({
  origin: ['http://localhost:3000', 'http://localhost:5173'],
});
