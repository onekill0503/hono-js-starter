import { bearerAuth } from 'hono/bearer-auth';

/**
 * Static-token bearer guard for machine-to-machine/admin endpoints.
 *
 * Configured via API_TOKEN env var. Intentionally separate from JWT_SECRET —
 * never reuse the JWT signing key as a bearer credential.
 */
const apiToken = process.env.API_TOKEN;

export const bearerMiddleware = apiToken
  ? bearerAuth({ token: apiToken })
  : () => {
      throw new Error('API_TOKEN is not configured');
    };
