const DEFAULT_DEV_ORIGINS = ['http://localhost:3000', 'http://localhost:5173'];

export function parseOrigins(value?: string, fallback = DEFAULT_DEV_ORIGINS): string[] {
  if (!value) return fallback;
  return value.split(',').map((origin) => origin.trim()).filter(Boolean);
}
