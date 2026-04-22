import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { OTLPLogExporter } from '@opentelemetry/exporter-logs-otlp-http';
import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-http';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { resourceFromAttributes } from '@opentelemetry/resources';
import { BatchLogRecordProcessor } from '@opentelemetry/sdk-logs';
import { AggregationTemporality, PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics';
import { NodeSDK } from '@opentelemetry/sdk-node';
import { BatchSpanProcessor } from '@opentelemetry/sdk-trace-node';
import { ATTR_SERVICE_NAME, ATTR_SERVICE_VERSION } from '@opentelemetry/semantic-conventions';
import { ATTR_SERVICE_INSTANCE_ID } from '@opentelemetry/semantic-conventions/incubating';
import { hostname } from 'os';
import { DEFAULT_METRIC_EXPORT_INTERVAL_MS, DEFAULT_SERVICE_VERSION } from '../constants';
import { env } from './env';

function parseHeaders(headersString?: string): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (!headersString) return headers;

  for (const raw of headersString.split(',')) {
    const entry = raw.trim();
    const separator = entry.indexOf('=');
    if (separator <= 0) continue;

    const key = entry.slice(0, separator).trim();
    const value = entry.slice(separator + 1).trim();
    if (key && value) headers[key] = value;
  }

  return headers;
}

function buildResource() {
  return resourceFromAttributes({
    [ATTR_SERVICE_NAME]: env.SERVICE_NAME,
    [ATTR_SERVICE_VERSION]: env.SERVICE_VERSION ?? DEFAULT_SERVICE_VERSION,
    [ATTR_SERVICE_INSTANCE_ID]: hostname(),
    'service.namespace': env.SERVICE_NAMESPACE,
    'deployment.environment': env.DEPLOYMENT_ENVIRONMENT,
  });
}

function buildExporters(headers: Record<string, string>) {
  const base = env.OTEL_EXPORTER_OTLP_ENDPOINT;

  const traceExporter = new OTLPTraceExporter({
    url: env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT ?? `${base}/v1/traces`,
    headers,
  });

  const metricExporter = new OTLPMetricExporter({
    url: env.OTEL_EXPORTER_OTLP_METRICS_ENDPOINT ?? `${base}/v1/metrics`,
    headers,
    temporalityPreference: AggregationTemporality.CUMULATIVE,
  });

  const logExporter = new OTLPLogExporter({
    url: env.OTEL_EXPORTER_OTLP_LOGS_ENDPOINT ?? `${base}/v1/logs`,
    headers,
  });

  return { traceExporter, metricExporter, logExporter };
}

function buildInstrumentations() {
  return [
    getNodeAutoInstrumentations({
      '@opentelemetry/instrumentation-fs': { enabled: false },
      '@opentelemetry/instrumentation-net': { enabled: false },
      '@opentelemetry/instrumentation-dns': { enabled: false },
    }),
  ];
}

export function initializeTelemetry(): NodeSDK {
  const headers = parseHeaders(env.OTEL_EXPORTER_OTLP_HEADERS);
  const { traceExporter, metricExporter, logExporter } = buildExporters(headers);
  const exportIntervalMillis = env.OTEL_METRIC_EXPORT_INTERVAL ?? DEFAULT_METRIC_EXPORT_INTERVAL_MS;

  return new NodeSDK({
    resource: buildResource(),
    spanProcessors: [new BatchSpanProcessor(traceExporter)],
    metricReader: new PeriodicExportingMetricReader({
      exporter: metricExporter,
      exportIntervalMillis,
    }),
    logRecordProcessors: [new BatchLogRecordProcessor(logExporter)],
    instrumentations: buildInstrumentations(),
  });
}
