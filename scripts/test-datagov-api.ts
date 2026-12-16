import fs from 'fs';
import path from 'path';

// Optional lightweight local .env loader (no external dependency required in CI)
function loadLocalEnvIfPresent() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const rawVal = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
    if (!(key in process.env)) {
      process.env[key] = rawVal;
    }
  }
}

loadLocalEnvIfPresent();

export type ErrorCategory =
  | 'none'
  | 'missing_secret'
  | 'authentication_error'
  | 'rate_limit'
  | 'network_timeout'
  | 'server_error'
  | 'invalid_response'
  | 'http_client_error';

interface EndpointAttemptLog {
  attempt: number;
  httpStatus: number | null;
  responseTimeMs: number;
  errorCategory: ErrorCategory;
  detail: string;
}

interface EndpointTestReport {
  endpointName: string;
  sanitizedUrl: string;
  success: boolean;
  validatedRealData: boolean;
  finalHttpStatus: number | null;
  finalErrorCategory: ErrorCategory;
  totalDurationMs: number;
  attempts: EndpointAttemptLog[];
  responseStructure: {
    isJson: boolean;
    topLevelKeys: string[];
    hasRecordsArray: boolean;
    recordsCount: number;
    totalReported: number | null;
    fieldNames: string[];
  };
  datasetMetadata: {
    title: string | null;
    description: string | null;
    organizations: string[];
    sectors: string[];
    updatedDate: string | null;
    source: string | null;
  } | null;
  sampleRecordKeys: string[];
  samplePreview: Record<string, unknown> | null;
}

interface ConnectivityReport {
  generatedAt: string;
  runnerRegionHint: string;
  apiKeyConfigured: boolean;
  overallStatus: 'success' | 'failed';
  validatedRealData: boolean;
  summaryMessage: string;
  resourceIdTested: string;
  endpoints: EndpointTestReport[];
}

const DEFAULT_PUBLIC_RESOURCE_ID = '9ef84268-d588-465a-a308-a864a43d0070';
const MAX_ATTEMPTS = 4;
const BASE_BACKOFF_MS = 1000;
const REQUEST_TIMEOUT_MS = 10000;

function sanitizeSecrets(input: string, secretValue: string): string {
  let out = input
    .replace(/([?&](?:api[-_]?key|key|token|secret|password)=)[^&\s]+/gi, '$1[REDACTED]')
    .replace(/(Bearer\s+)[A-Za-z0-9\-._~+/]+=*/gi, '$1[REDACTED]');

  if (secretValue && secretValue.length >= 6) {
    out = out.split(secretValue).join('[REDACTED]');
  }
  return out;
}

function classifyHttpStatus(status: number, bodyText: string): ErrorCategory {
  if (status === 401 || status === 403) return 'authentication_error';
  if (status === 429) return 'rate_limit';
  if (status >= 500) return 'server_error';
  if (status >= 400) {
    if (/invalid\s*api\s*key|unauthorized|authentication/i.test(bodyText)) {
      return 'authentication_error';
    }
    return 'http_client_error';
  }
  return 'none';
}

function shouldRetryCategory(category: ErrorCategory): boolean {
  return category === 'network_timeout' || category === 'rate_limit' || category === 'server_error';
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function probeEndpointWithBackoff(params: {
  endpointName: string;
  baseUrl: string;
  apiKey: string;
}): Promise<EndpointTestReport> {
  const attempts: EndpointAttemptLog[] = [];
  const fullUrl = `${params.baseUrl}${params.baseUrl.includes('?') ? '&' : '?'}api-key=${encodeURIComponent(params.apiKey)}`;
  const sanitizedUrl = sanitizeSecrets(fullUrl, params.apiKey);

  const startedTotal = Date.now();
  let finalHttpStatus: number | null = null;
  let finalErrorCategory: ErrorCategory = 'network_timeout';
  let parsedPayload: any = null;
  let isJson = false;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const attemptStart = Date.now();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const res = await fetch(fullUrl, {
        method: 'GET',
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
          'User-Agent': 'AdhikaarSaathi-ConnectivityTester/1.0'
        }
      });

      clearTimeout(timer);
      const elapsed = Date.now() - attemptStart;
      const bodyText = (await res.text()).slice(0, 250000);
      finalHttpStatus = res.status;

      if (!res.ok) {
        const category = classifyHttpStatus(res.status, bodyText);
        finalErrorCategory = category;

        attempts.push({
          attempt,
          httpStatus: res.status,
          responseTimeMs: elapsed,
          errorCategory: category,
          detail: `HTTP ${res.status} (${category})`
        });

        // Do not retry authentication errors or 4xx client errors other than 429
        if (!shouldRetryCategory(category) || attempt === MAX_ATTEMPTS) {
          break;
        }

        const retryAfterHeader = res.headers.get('retry-after');
        const retryAfterSec = retryAfterHeader ? Number(retryAfterHeader) : NaN;
        const backoffMs =
          !Number.isNaN(retryAfterSec) && retryAfterSec > 0
            ? Math.min(retryAfterSec * 1000, 15000)
            : BASE_BACKOFF_MS * Math.pow(2, attempt - 1) + Math.floor(Math.random() * 250);

        await sleep(backoffMs);
        continue;
      }

      // HTTP 2xx — validate JSON structure & detect OGD API-level auth/error envelopes
      try {
        parsedPayload = JSON.parse(bodyText);
        isJson = typeof parsedPayload === 'object' && parsedPayload !== null;
      } catch {
        isJson = false;
        parsedPayload = null;
      }

      if (!isJson) {
        finalErrorCategory = 'invalid_response';
        attempts.push({
          attempt,
          httpStatus: res.status,
          responseTimeMs: elapsed,
          errorCategory: 'invalid_response',
          detail: 'HTTP 200 received, but response body is not valid JSON.'
        });
        break;
      }

      const apiMsg = String(parsedPayload.message || parsedPayload.error || '');
      if (parsedPayload.status === 'error' || /invalid\s*api\s*key|api key not valid/i.test(apiMsg)) {
        finalErrorCategory = /key|auth|unauthor/i.test(apiMsg) ? 'authentication_error' : 'invalid_response';
        attempts.push({
          attempt,
          httpStatus: res.status,
          responseTimeMs: elapsed,
          errorCategory: finalErrorCategory,
          detail: sanitizeSecrets(apiMsg || 'API returned status=error envelope', params.apiKey)
        });
        break;
      }

      finalErrorCategory = 'none';
      attempts.push({
        attempt,
        httpStatus: res.status,
        responseTimeMs: elapsed,
        errorCategory: 'none',
        detail: 'HTTP 200 OK with valid JSON payload'
      });
      break;
    } catch (err: any) {
      clearTimeout(timer);
      const elapsed = Date.now() - attemptStart;
      const errMsg = sanitizeSecrets(
        err?.name === 'AbortError'
          ? `Request timed out after ${REQUEST_TIMEOUT_MS}ms`
          : err?.cause?.code || err?.message || 'Network failure',
        params.apiKey
      );

      finalHttpStatus = null;
      finalErrorCategory = 'network_timeout';
      attempts.push({
        attempt,
        httpStatus: null,
        responseTimeMs: elapsed,
        errorCategory: 'network_timeout',
        detail: errMsg
      });

      if (attempt < MAX_ATTEMPTS) {
        const backoffMs = BASE_BACKOFF_MS * Math.pow(2, attempt - 1) + Math.floor(Math.random() * 250);
        await sleep(backoffMs);
      }
    }
  }

  const totalDurationMs = Date.now() - startedTotal;
  const topLevelKeys = isJson && parsedPayload ? Object.keys(parsedPayload).slice(0, 25) : [];
  const records: any[] = isJson && Array.isArray(parsedPayload?.records) ? parsedPayload.records : [];
  const hasRecordsArray = isJson && Array.isArray(parsedPayload?.records);
  const fieldNames =
    isJson && Array.isArray(parsedPayload?.field)
      ? parsedPayload.field.map((f: any) => String(f.id || f.name || '')).filter(Boolean)
      : records.length > 0 && typeof records[0] === 'object' && records[0] !== null
        ? Object.keys(records[0])
        : [];

  // Requirement #10: Do NOT mark integration as successful until real data has been retrieved and validated
  const validatedRealData =
    finalErrorCategory === 'none' &&
    finalHttpStatus === 200 &&
    isJson &&
    hasRecordsArray &&
    records.length > 0;

  if (finalErrorCategory === 'none' && !validatedRealData) {
    finalErrorCategory = 'invalid_response';
  }

  const datasetMetadata =
    isJson && parsedPayload
      ? {
          title: parsedPayload.title ? String(parsedPayload.title) : null,
          description: parsedPayload.desc ? String(parsedPayload.desc).slice(0, 300) : null,
          organizations: Array.isArray(parsedPayload.org) ? parsedPayload.org.map(String) : [],
          sectors: Array.isArray(parsedPayload.sector) ? parsedPayload.sector.map(String) : [],
          updatedDate: parsedPayload.updated_date ? String(parsedPayload.updated_date) : null,
          source: parsedPayload.source ? String(parsedPayload.source) : null
        }
      : null;

  const sampleRecordKeys =
    records.length > 0 && typeof records[0] === 'object' && records[0] !== null
      ? Object.keys(records[0]).slice(0, 20)
      : [];

  const samplePreview =
    records.length > 0 && typeof records[0] === 'object' && records[0] !== null
      ? Object.fromEntries(
          Object.entries(records[0])
            .slice(0, 6)
            .map(([k, v]) => [k, sanitizeSecrets(String(v ?? ''), params.apiKey).slice(0, 80)])
        )
      : null;

  return {
    endpointName: params.endpointName,
    sanitizedUrl,
    success: validatedRealData,
    validatedRealData,
    finalHttpStatus,
    finalErrorCategory,
    totalDurationMs,
    attempts,
    responseStructure: {
      isJson,
      topLevelKeys,
      hasRecordsArray,
      recordsCount: records.length,
      totalReported: typeof parsedPayload?.total === 'number' ? parsedPayload.total : null,
      fieldNames: fieldNames.slice(0, 25)
    },
    datasetMetadata,
    sampleRecordKeys,
    samplePreview
  };
}

async function main() {
  const apiKey = (process.env.DATA_GOV_IN_API_KEY || '').trim();
  const resourceId = (process.env.DATA_GOV_IN_RESOURCE_ID || DEFAULT_PUBLIC_RESOURCE_ID).trim();

  if (!/^[a-zA-Z0-9_-]{8,80}$/.test(resourceId)) {
    console.error('Invalid DATA_GOV_IN_RESOURCE_ID format.');
    process.exit(1);
  }

  const dataDir = path.resolve(process.cwd(), '.data');
  const reportPath = path.join(dataDir, 'datagov-connectivity-report.json');

  if (!apiKey) {
    const missingReport: ConnectivityReport = {
      generatedAt: new Date().toISOString(),
      runnerRegionHint: process.env.GITHUB_ACTIONS ? 'github-actions-runner' : 'local-or-preview',
      apiKeyConfigured: false,
      overallStatus: 'failed',
      validatedRealData: false,
      summaryMessage: 'DATA_GOV_IN_API_KEY secret is not configured in the runner environment.',
      resourceIdTested: resourceId,
      endpoints: []
    };

    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true, mode: 0o700 });
    fs.writeFileSync(reportPath, JSON.stringify(missingReport, null, 2), { encoding: 'utf8', mode: 0o600 });
    console.error(missingReport.summaryMessage);
    process.exit(1);
  }

  console.log(`[data.gov.in Connectivity Test] Key present in environment (never logged). Testing resource ${resourceId}...`);

  const resourceReport = await probeEndpointWithBackoff({
    endpointName: 'OGD Resource Data Endpoint',
    baseUrl: `https://api.data.gov.in/resource/${encodeURIComponent(resourceId)}?format=json&limit=5`,
    apiKey
  });

  const listsReport = await probeEndpointWithBackoff({
    endpointName: 'OGD Public Catalogue Lists Endpoint',
    baseUrl: 'https://api.data.gov.in/lists?format=json&limit=5',
    apiKey
  });

  const endpoints = [resourceReport, listsReport];
  const validatedRealData = endpoints.some((e) => e.validatedRealData);

  const report: ConnectivityReport = {
    generatedAt: new Date().toISOString(),
    runnerRegionHint: process.env.GITHUB_ACTIONS ? 'github-actions-runner' : 'local-or-preview',
    apiKeyConfigured: true,
    overallStatus: validatedRealData ? 'success' : 'failed',
    validatedRealData,
    summaryMessage: validatedRealData
      ? 'Successfully connected to api.data.gov.in and retrieved validated real dataset records.'
      : `Connectivity check did not validate live dataset records (resource: ${resourceReport.finalErrorCategory}, lists: ${listsReport.finalErrorCategory}).`,
    resourceIdTested: resourceId,
    endpoints
  };

  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true, mode: 0o700 });
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), { encoding: 'utf8', mode: 0o600 });

  // Print clean sanitized summary to stdout (never contains API key)
  console.log(JSON.stringify(report, null, 2));

  // Append clean Markdown report to GitHub Actions Step Summary when running in CI
  const summaryFile = process.env.GITHUB_STEP_SUMMARY;
  if (summaryFile) {
    const md = [
      '## data.gov.in API Connectivity & Validation Report',
      '',
      `- **Overall Status:** ${report.overallStatus.toUpperCase()}`,
      `- **Validated Real Data:** ${report.validatedRealData ? 'YES' : 'NO'}`,
      `- **Resource ID Tested:** \`${report.resourceIdTested}\``,
      `- **Timestamp:** ${report.generatedAt}`,
      '',
      '| Endpoint | HTTP Status | Error Category | Duration | Records Retrieved | Dataset Title |',
      '| :--- | :--- | :--- | :--- | :--- | :--- |',
      ...endpoints.map(
        (ep) =>
          `| ${ep.endpointName} | ${ep.finalHttpStatus ?? 'Timeout/Network'} | \`${ep.finalErrorCategory}\` | ${ep.totalDurationMs}ms | ${ep.responseStructure.recordsCount} | ${ep.datasetMetadata?.title || '—'} |`
      ),
      ''
    ].join('\n');
    fs.appendFileSync(summaryFile, md, 'utf8');
  }

  if (!validatedRealData) {
    process.exit(1);
  }
}

main().catch((err) => {
  const safeMsg = sanitizeSecrets(err?.message || 'Unexpected error', process.env.DATA_GOV_IN_API_KEY || '');
  console.error('Connectivity test aborted:', safeMsg);
  process.exit(1);
});
