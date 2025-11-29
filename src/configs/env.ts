import type { Env } from '../types/env';

function getEnvVariable(key: string, defaultValue?: string): string {
  const value = process.env[key] ?? defaultValue;
  if (!value) {
    throw new Error(`Environment variable ${key} is required but not set`);
  }
  return value;
}

export const env: Env = {
  NODE_ENV: getEnvVariable('NODE_ENV', 'development'),
  DATABASE_URL: getEnvVariable('DATABASE_URL'),
  JWT_SECRET: getEnvVariable('JWT_SECRET'),
  OTEL_EXPORTER_OTLP_ENDPOINT: getEnvVariable('OTEL_EXPORTER_OTLP_ENDPOINT'),
  OTEL_EXPORTER_OTLP_TRACES_ENDPOINT: process.env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT,
  OTEL_EXPORTER_OTLP_METRICS_ENDPOINT: process.env.OTEL_EXPORTER_OTLP_METRICS_ENDPOINT,
  OTEL_EXPORTER_OTLP_LOGS_ENDPOINT: process.env.OTEL_EXPORTER_OTLP_LOGS_ENDPOINT,
  OTEL_EXPORTER_OTLP_HEADERS: process.env.OTEL_EXPORTER_OTLP_HEADERS,
  OTEL_METRIC_EXPORT_INTERVAL: process.env.OTEL_METRIC_EXPORT_INTERVAL,
  SERVICE_NAME: getEnvVariable('SERVICE_NAME', 'hono-starter'),
  SERVICE_VERSION: process.env.SERVICE_VERSION,
  SERVICE_NAMESPACE: getEnvVariable('SERVICE_NAMESPACE', 'development'),
  DEPLOYMENT_ENVIRONMENT: getEnvVariable('DEPLOYMENT_ENVIRONMENT', 'local'),
};
