import { ConnectorSyncStatus, GovernmentScheme } from '../types';

export type DataGovErrorCategory =
  | 'none'
  | 'missing_secret'
  | 'authentication_error'
  | 'rate_limit'
  | 'network_timeout'
  | 'server_error'
  | 'invalid_response'
  | 'http_client_error';

export interface NormalizedSchemeCandidate {
  externalId: string;
  sourceName: string;
  sourceUrl: string;
  dataLicense: string;
  scheme: Partial<GovernmentScheme> & {
    id: string;
    name: string;
    ministryOrDept: string;
    officialApplicationUrl: string;
    sourceUrl: string;
  };
}

export interface ConnectorFetchOptions {
  rawPayload?: string;
  format?: 'csv' | 'xml' | 'json';
  resourceId?: string;
  resourceIds?: string[];
  limit?: number;
  offset?: number;
  maxPages?: number;
}

export interface ConnectorFetchResult {
  connectorId: string;
  status: 'success' | 'awaiting_authorization' | 'error';
  message: string;
  candidates: NormalizedSchemeCandidate[];
  fetchedAt: string;
  httpStatus?: number;
  recordsFetched?: number;
  recordsValidated?: number;
  responseTimeMs?: number;
  errorCategory?: DataGovErrorCategory;
}

export interface SourceConnector {
  getMetadata(): ConnectorSyncStatus;
  fetchSchemes(options?: ConnectorFetchOptions): Promise<ConnectorFetchResult>;
}

/**
 * Strict SSRF allowlist for Indian official government & partner welfare portals.
 * Rejects private IPv4/IPv6 ranges, localhost, file://, or non-official domains.
 */
const ALLOWED_EXACT_HOSTS = new Set([
  'myscheme.gov.in',
  'www.myscheme.gov.in',
  'docs.myscheme.in',
  'api.myscheme.in',
  'data.gov.in',
  'www.data.gov.in',
  'api.data.gov.in',
  'apisetu.gov.in',
  'scholarships.gov.in',
  'pmkisan.gov.in',
  'pmjay.gov.in',
  'pmayg.nic.in',
  'pmaymis.gov.in',
  'pmvishwakarma.gov.in',
  'pmsuryaghar.gov.in',
  'jansamarth.in',
  'www.jansamarth.in',
  'enps.nsdl.com',
  'npscra.nsdl.co.in',
  'www.mudra.org.in',
  'maandhan.in',
  'www.pfrda.org.in',
  'www.alimco.in',
  'pmmvy.wcd.gov.in',
  'www.jansuraksha.gov.in',
  'jansuraksha.gov.in',
  'nsap.nic.in',
  'nfsa.gov.in',
  'eshram.gov.in',
  'nrega.nic.in',
  'udyamregistration.gov.in'
]);

const DEFAULT_DATA_GOV_BASE_URL = 'https://api.data.gov.in';

/**
 * Validates and resolves optional DATA_GOV_IN_API_BASE_URL against strict HTTPS
 * and official *.data.gov.in hostname rules to prevent SSRF or accidental key leakage.
 */
export function resolveSafeDataGovBaseUrl(rawUrl?: string): string {
  const candidate = (rawUrl || process.env.DATA_GOV_IN_API_BASE_URL || '').trim();
  if (!candidate) return DEFAULT_DATA_GOV_BASE_URL;

  try {
    const parsed = new URL(candidate);
    const host = parsed.hostname.toLowerCase();
    const isOfficialDataGovHost =
      host === 'api.data.gov.in' ||
      host === 'data.gov.in' ||
      host === 'www.data.gov.in' ||
      /^[a-z0-9-]+\.data\.gov\.in$/.test(host);

    if (parsed.protocol !== 'https:' || !isOfficialDataGovHost) {
      console.warn(
        `Ignoring unsafe or non-official DATA_GOV_IN_API_BASE_URL host "${host}"; using default ${DEFAULT_DATA_GOV_BASE_URL}.`
      );
      return DEFAULT_DATA_GOV_BASE_URL;
    }

    return `${parsed.protocol}//${parsed.host}${parsed.pathname.replace(/\/+$/, '')}`;
  } catch {
    return DEFAULT_DATA_GOV_BASE_URL;
  }
}

export function isAllowedOfficialGovernmentUrl(rawUrl: string): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
      host.endsWith('.local') ||
      host.endsWith('.internal')
    ) {
      return false;
    }

    if (ALLOWED_EXACT_HOSTS.has(host)) return true;
    if (host.endsWith('.gov.in') || host.endsWith('.nic.in') || host.endsWith('.ac.in')) return true;
    return false;
  } catch {
    return false;
  }
}

export function sanitizeSecretText(text: string, extraSecret?: string): string {
  let out = String(text || '')
    .replace(/([?&](?:api[-_]?key|key|token|secret|password)=)[^&\s"']+/gi, '$1[REDACTED]')
    .replace(/(Bearer\s+)[A-Za-z0-9\-._~+/]+=*/gi, '$1[REDACTED]');

  const envKey = (process.env.DATA_GOV_IN_API_KEY || '').trim();
  if (envKey && envKey.length >= 6) {
    out = out.split(envKey).join('[REDACTED]');
  }
  if (extraSecret && extraSecret.length >= 6) {
    out = out.split(extraSecret).join('[REDACTED]');
  }
  return out;
}

export interface SafeFetchOptions {
  omitBotUserAgent?: boolean;
}

export interface SafeFetchResult {
  ok: boolean;
  status: number;
  text: string;
  contentType: string;
  retryAfterMs?: number;
  responseTimeMs: number;
  error?: string;
}

export async function safeOfficialFetch(
  url: string,
  init: RequestInit = {},
  timeoutMs = 6000,
  fetchOptions: SafeFetchOptions = {}
): Promise<SafeFetchResult> {
  const startedAt = Date.now();
  if (!isAllowedOfficialGovernmentUrl(url)) {
    return {
      ok: false,
      status: 403,
      text: '',
      contentType: '',
      responseTimeMs: Date.now() - startedAt,
      error: 'Blocked non-allowlisted domain for outbound request protection.'
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const mergedHeaders: Record<string, string> = {};
    if (!fetchOptions.omitBotUserAgent) {
      mergedHeaders['User-Agent'] = 'AdhikaarSaathi-VerificationBot/1.0 (+civic-welfare-verifier)';
    }
    if (init.headers && typeof init.headers === 'object' && !Array.isArray(init.headers)) {
      Object.assign(mergedHeaders, init.headers as Record<string, string>);
    }

    const response = await fetch(url, {
      ...init,
      redirect: 'follow',
      signal: controller.signal,
      headers: mergedHeaders
    });

    // Enforce allowlist on final redirected host too
    if (response.url && !isAllowedOfficialGovernmentUrl(response.url)) {
      return {
        ok: false,
        status: 403,
        text: '',
        contentType: '',
        responseTimeMs: Date.now() - startedAt,
        error: 'Blocked redirect outside allowlisted official government domains.'
      };
    }

    const contentType = response.headers.get('content-type') || '';
    const retryAfterRaw = response.headers.get('retry-after');
    const retryAfterSec = retryAfterRaw ? Number(retryAfterRaw) : NaN;
    const retryAfterMs =
      !Number.isNaN(retryAfterSec) && retryAfterSec > 0 ? Math.min(retryAfterSec * 1000, 15000) : undefined;

    const text = init.method === 'HEAD' ? '' : (await response.text()).slice(0, 250000);
    return {
      ok: response.ok,
      status: response.status,
      text,
      contentType,
      retryAfterMs,
      responseTimeMs: Date.now() - startedAt
    };
  } catch (err: any) {
    const rawMsg =
      err?.name === 'AbortError' ? `Request timed out after ${timeoutMs}ms` : err?.message || 'Network error';
    return {
      ok: false,
      status: 0,
      text: '',
      contentType: '',
      responseTimeMs: Date.now() - startedAt,
      error: sanitizeSecretText(String(rawMsg))
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchOfficialWithRetry(
  url: string,
  init: RequestInit = {},
  options: {
    timeoutMs?: number;
    maxRetries?: number;
    retryDelayMs?: number;
    exponential?: boolean;
    omitBotUserAgent?: boolean;
  } = {}
): Promise<SafeFetchResult & { attempts: number }> {
  const timeoutMs = options.timeoutMs ?? 6000;
  const maxRetries = options.maxRetries ?? 1;
  const retryDelayMs = options.retryDelayMs ?? 350;
  const fetchOpts: SafeFetchOptions = { omitBotUserAgent: options.omitBotUserAgent };

  let lastRes = await safeOfficialFetch(url, init, timeoutMs, fetchOpts);
  let attempts = 1;

  while (
    !lastRes.ok &&
    attempts <= maxRetries &&
    (lastRes.status === 0 || lastRes.status === 429 || lastRes.status >= 500)
  ) {
    const delayMs =
      lastRes.retryAfterMs ||
      (options.exponential
        ? retryDelayMs * Math.pow(2, attempts - 1)
        : retryDelayMs * attempts);
    await new Promise((r) => setTimeout(r, delayMs));
    lastRes = await safeOfficialFetch(url, init, timeoutMs, fetchOpts);
    attempts++;
  }

  return { ...lastRes, attempts };
}
