import { z } from 'zod';

const optionalString = z.string().trim().min(1).optional();

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),

  CORS_ORIGINS: optionalString,
  CSRF_ORIGINS: optionalString,
  TRUSTED_PROXY: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),

  OTEL_EXPORTER_OTLP_ENDPOINT: z.string().url(),
  OTEL_EXPORTER_OTLP_TRACES_ENDPOINT: z.string().url().optional(),
  OTEL_EXPORTER_OTLP_METRICS_ENDPOINT: z.string().url().optional(),
  OTEL_EXPORTER_OTLP_LOGS_ENDPOINT: z.string().url().optional(),
  OTEL_EXPORTER_OTLP_HEADERS: optionalString,
  OTEL_METRIC_EXPORT_INTERVAL: z
    .string()
    .regex(/^\d+$/)
    .optional()
    .transform((value) => (value ? Number.parseInt(value, 10) : undefined)),

  SERVICE_NAME: z.string().default('hono-starter'),
  SERVICE_VERSION: optionalString,
  SERVICE_NAMESPACE: z.string().default('development'),
  DEPLOYMENT_ENVIRONMENT: z.string().default('local'),
});

export type Env = z.infer<typeof envSchema>;
