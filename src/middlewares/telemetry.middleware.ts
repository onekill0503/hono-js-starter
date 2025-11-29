import type { MiddlewareHandler } from 'hono';

const ignoredPaths = ['/health', '/api/health', '/metrics', '/favicon.ico', '/api/openapi.json'];

export const telemetryMiddleware: MiddlewareHandler = async (c, next) => {
  const start = Date.now();
  const path = new URL(c.req.url).pathname;
  const method = c.req.method;

  const shouldIgnore = ignoredPaths.some((ignoredPath) => path.includes(ignoredPath));

  if (shouldIgnore) {
    await next();
    const duration = Date.now() - start;
    c.header('X-Response-Time', `${String(duration)}ms`);
    return;
  }

  const { tracer, requestCounter, requestDuration } = await import('../utils/telemetry');

  return tracer.startActiveSpan(`${method} ${path}`, async (span) => {
    try {
      const spanAttributes: Record<string, string | number> = {
        'http.method': method,
        'http.url': c.req.url,
        'http.route': path,
      };

      span.setAttribute('http.method', method);
      span.setAttribute('http.url', c.req.url);
      span.setAttribute('http.route', path);

      const userAgent = c.req.header('user-agent');
      const clientIp = c.req.header('x-forwarded-for') ?? c.req.header('x-real-ip');

      if (userAgent) {
        span.setAttribute('http.user_agent', userAgent);
        spanAttributes['http.user_agent'] = userAgent;
      }
      if (clientIp) {
        span.setAttribute('http.client_ip', clientIp);
        spanAttributes['http.client_ip'] = clientIp;
      }

      await next();

      const duration = Date.now() - start;
      const status = c.res.status;

      span.setAttribute('http.status_code', status);
      span.setStatus({ code: status >= 400 ? 2 : 1 });
      spanAttributes['http.status_code'] = status;

      const metricAttributes = {
        method,
        route: path,
        status: String(status),
      };

      requestCounter.add(1, metricAttributes);
      requestDuration.record(duration, metricAttributes);

      c.header('X-Response-Time', `${String(duration)}ms`);
    } catch (err) {
      span.recordException(err as Error);
      span.setStatus({ code: 2 });
      throw err;
    } finally {
      span.end();
    }
  });
};
