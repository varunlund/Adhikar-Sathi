import { ConnectorSyncStatus, GovernmentScheme } from '../types';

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

export interface ConnectorFetchResult {
  connectorId: string;
  status: 'success' | 'awaiting_authorization' | 'error';
  message: string;
  candidates: NormalizedSchemeCandidate[];
  fetchedAt: string;
  httpStatus?: number;
}

export interface SourceConnector {
  getMetadata(): ConnectorSyncStatus;
  fetchSchemes(options?: { rawPayload?: string; format?: 'csv' | 'xml' | 'json'; resourceId?: string }): Promise<ConnectorFetchResult>;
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

function sanitizeErrorText(text: string): string {
  return text
    .replace(/([?&](?:api[-_]?key|key|token|secret|password)=)[^&\s]+/gi, '$1[REDACTED]')
    .replace(/(Bearer\s+)[A-Za-z0-9\-._~+/]+=*/gi, '$1[REDACTED]');
}

export async function safeOfficialFetch(
  url: string,
  init: RequestInit = {},
  timeoutMs = 6000
): Promise<{ ok: boolean; status: number; text: string; contentType: string; error?: string }> {
  if (!isAllowedOfficialGovernmentUrl(url)) {
    return {
      ok: false,
      status: 403,
      text: '',
      contentType: '',
      error: 'Blocked non-allowlisted domain for outbound request protection.'
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...init,
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'AdhikaarSaathi-VerificationBot/1.0 (+civic-welfare-verifier)',
        ...(init.headers || {})
      }
    });

    // Enforce allowlist on final redirected host too
    if (response.url && !isAllowedOfficialGovernmentUrl(response.url)) {
      return {
        ok: false,
        status: 403,
        text: '',
        contentType: '',
        error: 'Blocked redirect outside allowlisted official government domains.'
      };
    }

    const contentType = response.headers.get('content-type') || '';
    const text = init.method === 'HEAD' ? '' : (await response.text()).slice(0, 250000);
    return {
      ok: response.ok,
      status: response.status,
      text,
      contentType
    };
  } catch (err: any) {
    const rawMsg = err?.name === 'AbortError' ? 'Request timed out' : (err?.message || 'Network error');
    return {
      ok: false,
      status: 0,
      text: '',
      contentType: '',
      error: sanitizeErrorText(String(rawMsg))
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchOfficialWithRetry(
  url: string,
  init: RequestInit = {},
  options: { timeoutMs?: number; maxRetries?: number; retryDelayMs?: number } = {}
): Promise<{ ok: boolean; status: number; text: string; contentType: string; error?: string; attempts: number }> {
  const timeoutMs = options.timeoutMs ?? 6000;
  const maxRetries = options.maxRetries ?? 1;
  const retryDelayMs = options.retryDelayMs ?? 350;

  let lastRes = await safeOfficialFetch(url, init, timeoutMs);
  let attempts = 1;

  while (
    !lastRes.ok &&
    attempts <= maxRetries &&
    (lastRes.status === 0 || lastRes.status === 429 || lastRes.status >= 500)
  ) {
    await new Promise((r) => setTimeout(r, retryDelayMs * attempts));
    lastRes = await safeOfficialFetch(url, init, timeoutMs);
    attempts++;
  }

  return { ...lastRes, attempts };
}
