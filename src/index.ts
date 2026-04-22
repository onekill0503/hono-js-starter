import { Scalar } from '@scalar/hono-api-reference';
import { Hono } from 'hono';
import { openAPIRouteHandler } from 'hono-openapi';
import { initializeTelemetry } from './configs/telemetry';
import {
  corsMiddleware,
  loggerMiddleware,
  rateLimiterMiddleware,
  telemetryMiddleware,
} from './middlewares';
import routes from './routes';
import type { AppEnv } from './types/context';
import { error } from './utils/response';

const sdk = initializeTelemetry();
sdk.start();

const app = new Hono<AppEnv>();

app.use('*', telemetryMiddleware);
app.use('*', loggerMiddleware);
app.use('*', corsMiddleware);
app.use('*', rateLimiterMiddleware);

app.route('/api', routes);

app.get('/reference', Scalar({ url: '/api/openapi.json' }));

app.get(
  '/api/openapi.json',
  openAPIRouteHandler(app, {
    documentation: {
      info: {
        title: 'Hono Starter API',
        version: '1.0.0',
        description: 'A professional Hono starter project with authentication, validation, and observability',
      },
      servers: [{ url: 'http://localhost:3003', description: 'Development server' }],
      components: {
        securitySchemes: {
          Bearer: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
            description: 'Enter your JWT token',
          },
        },
      },
    },
  })
);

app.get('/', (c) =>
  c.json({
    message: 'Hono Starter API',
    version: '1.0.0',
    documentation: '/reference',
  })
);

app.onError((err, c) => {
  console.error('Unhandled error:', err);
  return error(c, 'Internal server error', 'Unexpected error');
});

process.on('SIGTERM', () => {
  void sdk.shutdown().then(() => {
    process.exit(0);
  });
});

export default app;
