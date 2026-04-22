import type { Context, MiddlewareHandler } from 'hono';
import { SpanStatusCode, type Span } from '@opentelemetry/api';
import { TELEMETRY_IGNORED_PATHS } from '../constants';

function isIgnoredPath(path: string): boolean {
  return TELEMETRY_IGNORED_PATHS.some((ignored) => path.includes(ignored));
}

function setRequestAttributes(span: Span, c: Context, path: string, method: string): void {
  span.setAttribute('http.method', method);
  span.setAttribute('http.url', c.req.url);
  span.setAttribute('http.route', path);

  const userAgent = c.req.header('user-agent');
  if (userAgent) span.setAttribute('http.user_agent', userAgent);

  const clientIp = c.req.header('x-forwarded-for') ?? c.req.header('x-real-ip');
  if (clientIp) span.setAttribute('http.client_ip', clientIp);
}

export const telemetryMiddleware: MiddlewareHandler = async (c, next) => {
  const start = Date.now();
  const path = new URL(c.req.url).pathname;
  const method = c.req.method;

  if (isIgnoredPath(path)) {
    await next();
    c.header('X-Response-Time', `${String(Date.now() - start)}ms`);
    return;
  }

  const { tracer, requestCounter, requestDuration } = await import('../utils/telemetry');

  return tracer.startActiveSpan(`${method} ${path}`, async (span) => {
    try {
      setRequestAttributes(span, c, path, method);

      await next();

      const duration = Date.now() - start;
      const status = c.res.status;

      span.setAttribute('http.status_code', status);
      span.setStatus({
        code: status >= 400 ? SpanStatusCode.ERROR : SpanStatusCode.OK,
      });

      const metricAttributes = { method, route: path, status: String(status) };
      requestCounter.add(1, metricAttributes);
      requestDuration.record(duration, metricAttributes);

      c.header('X-Response-Time', `${String(duration)}ms`);
    } catch (err) {
      span.recordException(err as Error);
      span.setStatus({ code: SpanStatusCode.ERROR });
      throw err;
    } finally {
      span.end();
    }
  });
};
