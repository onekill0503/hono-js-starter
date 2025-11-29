import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { OTLPLogExporter } from '@opentelemetry/exporter-logs-otlp-http';
import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-http';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { envDetector, hostDetector, osDetector, processDetector, resourceFromAttributes } from '@opentelemetry/resources';
import { BatchLogRecordProcessor } from '@opentelemetry/sdk-logs';
import { AggregationTemporality, PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics';
import { NodeSDK } from '@opentelemetry/sdk-node';
import { BatchSpanProcessor } from '@opentelemetry/sdk-trace-node';
import { ATTR_SERVICE_NAME, ATTR_SERVICE_VERSION } from '@opentelemetry/semantic-conventions';
import { ATTR_SERVICE_INSTANCE_ID } from '@opentelemetry/semantic-conventions/incubating';
import { hostname } from 'os';
import { env } from './env';

function parseHeaders(headersString?: string): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (headersString) {
    headersString.split(',').forEach((header) => {
      const [key, value] = header.split('=').map((s) => s.trim());
      if (key && value) {
        headers[key] = value;
      }
    });
  }

  return headers;
}

export function initializeTelemetry(): NodeSDK {
  // Create custom resource with service information
  const serviceResource = resourceFromAttributes({
    [ATTR_SERVICE_NAME]: env.SERVICE_NAME,
    [ATTR_SERVICE_VERSION]: env.SERVICE_VERSION || '1.0.0',
    [ATTR_SERVICE_INSTANCE_ID]: hostname(),
    'service.namespace': env.SERVICE_NAMESPACE,
    'deployment.environment': env.DEPLOYMENT_ENVIRONMENT,
  });

  // Use the service resource directly - NodeSDK will handle additional detection
  const resource = serviceResource;

  // Debug: Log resource attributes
  console.log('OpenTelemetry Resource Attributes:', resource.attributes);

  const headers = parseHeaders(env.OTEL_EXPORTER_OTLP_HEADERS);

  const traceExporter = new OTLPTraceExporter({
    url: env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT ||
         `${env.OTEL_EXPORTER_OTLP_ENDPOINT}/v1/traces`,
    headers,
  });

  const metricExporter = new OTLPMetricExporter({
    url: env.OTEL_EXPORTER_OTLP_METRICS_ENDPOINT ||
         `${env.OTEL_EXPORTER_OTLP_ENDPOINT}/v1/metrics`,
    headers,
    temporalityPreference: AggregationTemporality.CUMULATIVE,
  });

  const logExporter = new OTLPLogExporter({
    url: env.OTEL_EXPORTER_OTLP_LOGS_ENDPOINT ||
         `${env.OTEL_EXPORTER_OTLP_ENDPOINT}/v1/logs`,
    headers,
  });

  const metricExportInterval = env.OTEL_METRIC_EXPORT_INTERVAL
    ? Number.parseInt(env.OTEL_METRIC_EXPORT_INTERVAL, 10)
    : 10000;

  const sdk = new NodeSDK({
    resource,
    spanProcessors: [new BatchSpanProcessor(traceExporter)],
    metricReader: new PeriodicExportingMetricReader({
      exporter: metricExporter,
      exportIntervalMillis: metricExportInterval,
    }),
    logRecordProcessors: [new BatchLogRecordProcessor(logExporter)],
    instrumentations: [
      getNodeAutoInstrumentations({
        '@opentelemetry/instrumentation-fs': {
          enabled: false,
        },
        '@opentelemetry/instrumentation-net': {
          enabled: false,
        },
        '@opentelemetry/instrumentation-dns': {
          enabled: false,
        },
      }),
    ],
  });

  return sdk;
}
