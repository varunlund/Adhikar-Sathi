import { ConnectorSyncStatus } from '../types';
import {
  ConnectorFetchOptions,
  ConnectorFetchResult,
  DataGovErrorCategory,
  fetchOfficialWithRetry,
  isAllowedOfficialGovernmentUrl,
  NormalizedSchemeCandidate,
  resolveSafeDataGovBaseUrl,
  sanitizeSecretText,
  SourceConnector
} from './types';

/**
 * Confirmed live connectivity-test resource (commodity mandi prices).
 * MUST ONLY be used for API connectivity validation and NEVER imported as a scheme.
 */
export const CONNECTIVITY_TEST_RESOURCE_ID = '9ef84268-d588-465a-a308-a864a43d0070';

const RESOURCE_ID_PATTERN = /^[a-zA-Z0-9_-]{8,80}$/;

export interface DataGovConnectivityResult {
  ok: boolean;
  status: 'success' | 'awaiting_authorization' | 'error';
  httpStatus: number | null;
  responseTimeMs: number;
  errorCategory: DataGovErrorCategory;
  message: string;
  baseUrl: string;
  resourceId: string;
  endpointTested: string;
  datasetTitle: string | null;
  totalReported: number | null;
  recordsValidated: number;
  sampleFields: string[];
  attempts: number;
  isConnectivityTestOnlyResource: boolean;
}

function classifyHttpOrEnvelopeError(status: number, bodyText: string): DataGovErrorCategory {
  if (status === 401 || status === 403) return 'authentication_error';
  if (status === 429) return 'rate_limit';
  if (status === 0) return 'network_timeout';
  if (status >= 500) return 'server_error';
  if (status >= 400) {
    if (/invalid\s*api\s*key|api key not valid|unauthor|authentication/i.test(bodyText)) {
      return 'authentication_error';
    }
    return 'http_client_error';
  }
  return 'none';
}

function isCommodityOrNonSchemeDataset(
  resourceId: string,
  title: string,
  records: Array<Record<string, any>>
): boolean {
  if (resourceId === CONNECTIVITY_TEST_RESOURCE_ID) return true;
  if (records.length === 0) return false;

  const keys = Object.keys(records[0] || {}).map((k) => k.toLowerCase());
  const looksLikeCommodity =
    keys.includes('commodity') &&
    (keys.includes('modal_price') || keys.includes('min_price') || keys.includes('market'));
  if (looksLikeCommodity) return true;

  if (/daily\s*price\s*of\s*commodit/i.test(title)) return true;
  return false;
}

function isStatisticalAggregateRowSet(records: Array<Record<string, any>>): boolean {
  if (records.length === 0) return false;
  const keys = Object.keys(records[0] || {}).map((k) => k.toLowerCase());
  const hasExplicitSchemeColumn = keys.some(
    (k) =>
      k === 'scheme_name' ||
      k === 'name_of_scheme' ||
      k === 'scheme' ||
      k === 'scheme_title' ||
      k === 'yojana_name'
  );
  const hasDetailColumn = keys.some(
    (k) =>
      k.includes('benefit') ||
      k.includes('eligib') ||
      k.includes('official_url') ||
      k.includes('portal_url') ||
      k.includes('application_url') ||
      k.includes('ministry') ||
      k.includes('department')
  );
  if (hasExplicitSchemeColumn && hasDetailColumn) {
    return false;
  }

  // Statistical Parliament / budgetary aggregate tables typically have year/amount/beneficiaries columns
  const looksStatistical = keys.some((k) =>
    /^(sl_no|_sl__no_|year|fy|total|beneficiar|expenditure|funds_released|funds_allocated|enrollments)/i.test(
      k
    )
  );
  return looksStatistical && !hasDetailColumn;
}

/**
 * Open Government Data (OGD) Platform India Connector (https://data.gov.in/).
 *
 * Uses official OGD REST API (`https://api.data.gov.in` by default or validated
 * `DATA_GOV_IN_API_BASE_URL`) with query-parameter `api-key` authentication
 * under the Government Open Data License – India (GODL).
 */
export class DataGovInConnector implements SourceConnector {
  private lastSyncAt: string | null = null;
  private lastSyncStatus: ConnectorSyncStatus['lastSyncStatus'] = 'awaiting_authorization';
  private recordsFetched = 0;
  private recordsMerged = 0;
  private lastError: string | null = null;

  private getApiKey(): string {
    return (process.env.DATA_GOV_IN_API_KEY || '').trim();
  }

  private isConfigured(): boolean {
    return Boolean(this.getApiKey());
  }

  public getBaseUrl(): string {
    return resolveSafeDataGovBaseUrl(process.env.DATA_GOV_IN_API_BASE_URL);
  }

  private resolveTargetResourceIds(options?: ConnectorFetchOptions): string[] {
    const rawList: string[] = [];
    if (Array.isArray(options?.resourceIds)) {
      rawList.push(...options.resourceIds);
    }
    if (options?.resourceId) {
      rawList.push(options.resourceId);
    }
    if (rawList.length === 0 && process.env.DATA_GOV_IN_RESOURCE_IDS) {
      rawList.push(...process.env.DATA_GOV_IN_RESOURCE_IDS.split(','));
    }
    if (rawList.length === 0 && process.env.DATA_GOV_IN_RESOURCE_ID) {
      rawList.push(process.env.DATA_GOV_IN_RESOURCE_ID);
    }

    const validUnique = Array.from(
      new Set(rawList.map((id) => id.trim()).filter((id) => RESOURCE_ID_PATTERN.test(id)))
    );
    return validUnique;
  }

  getMetadata(): ConnectorSyncStatus {
    const configured = this.isConfigured();
    return {
      id: 'data-gov-in',
      name: 'Open Government Data (data.gov.in)',
      sourcePortal: 'https://data.gov.in/',
      docsUrl: 'https://data.gov.in/apis',
      supportedFormats: ['REST_API', 'JSON', 'CSV', 'XML'],
      requiresApproval: false,
      isConfigured: configured,
      requiredEnvVars: ['DATA_GOV_IN_API_KEY'],
      licenseAndTermsNote:
        'Published under Government Open Data License – India (GODL) with mandatory portal attribution.',
      rateLimitPolicy:
        'Free API key quota; paginated fetches (up to 50 rows/page) with exponential backoff retry on 429/5xx/timeouts',
      lastSyncAt: this.lastSyncAt,
      lastSyncStatus: configured ? this.lastSyncStatus : 'awaiting_authorization',
      recordsFetched: this.recordsFetched,
      recordsMerged: this.recordsMerged,
      lastError: this.lastError
    };
  }

  /**
   * Executes a single paginated request to `${baseUrl}/resource/${resourceId}` with retry/backoff
   * and strict validation of JSON structure, error envelopes, and non-empty real records.
   */
  public async fetchResourcePage(params: {
    resourceId: string;
    limit?: number;
    offset?: number;
    maxRetries?: number;
    timeoutMs?: number;
  }): Promise<{
    ok: boolean;
    httpStatus: number;
    responseTimeMs: number;
    attempts: number;
    errorCategory: DataGovErrorCategory;
    errorMessage: string | null;
    datasetTitle: string | null;
    totalReported: number | null;
    fieldNames: string[];
    records: Array<Record<string, any>>;
  }> {
    const apiKey = this.getApiKey();
    const baseUrl = this.getBaseUrl();
    const limit = Math.max(1, Math.min(100, params.limit ?? 25));
    const offset = Math.max(0, params.offset ?? 0);

    if (!apiKey) {
      return {
        ok: false,
        httpStatus: 401,
        responseTimeMs: 0,
        attempts: 0,
        errorCategory: 'missing_secret',
        errorMessage: 'DATA_GOV_IN_API_KEY is not configured in server environment.',
        datasetTitle: null,
        totalReported: null,
        fieldNames: [],
        records: []
      };
    }

    if (!RESOURCE_ID_PATTERN.test(params.resourceId)) {
      return {
        ok: false,
        httpStatus: 400,
        responseTimeMs: 0,
        attempts: 0,
        errorCategory: 'http_client_error',
        errorMessage: 'Invalid data.gov.in resource ID format.',
        datasetTitle: null,
        totalReported: null,
        fieldNames: [],
        records: []
      };
    }

    const requestUrl = `${baseUrl}/resource/${encodeURIComponent(
      params.resourceId
    )}?api-key=${encodeURIComponent(apiKey)}&format=json&limit=${limit}&offset=${offset}`;

    const res = await fetchOfficialWithRetry(
      requestUrl,
      { headers: { Accept: 'application/json' } },
      {
        timeoutMs: params.timeoutMs ?? 10000,
        maxRetries: params.maxRetries ?? 2,
        retryDelayMs: 600,
        exponential: true
      }
    );

    if (!res.ok) {
      const cat = classifyHttpOrEnvelopeError(res.status, res.text || res.error || '');
      let msg = `data.gov.in returned HTTP ${res.status}.`;
      if (cat === 'authentication_error') {
        msg = `DATA_GOV_IN_API_KEY was rejected by data.gov.in (HTTP ${res.status}). Verify key configuration.`;
      } else if (cat === 'rate_limit') {
        msg = 'data.gov.in rate limit reached (HTTP 429) after retries.';
      } else if (cat === 'network_timeout') {
        msg = `data.gov.in connection timed out or failed (${sanitizeSecretText(
          res.error || 'network unreachable',
          apiKey
        )}).`;
      } else if (cat === 'server_error') {
        msg = `data.gov.in upstream server returned HTTP ${res.status} after retries.`;
      }

      return {
        ok: false,
        httpStatus: res.status,
        responseTimeMs: res.responseTimeMs,
        attempts: res.attempts,
        errorCategory: cat,
        errorMessage: sanitizeSecretText(msg, apiKey),
        datasetTitle: null,
        totalReported: null,
        fieldNames: [],
        records: []
      };
    }

    let payload: any;
    try {
      payload = JSON.parse(res.text);
    } catch {
      return {
        ok: false,
        httpStatus: res.status,
        responseTimeMs: res.responseTimeMs,
        attempts: res.attempts,
        errorCategory: 'invalid_response',
        errorMessage: 'HTTP 200 returned, but body is not valid JSON.',
        datasetTitle: null,
        totalReported: null,
        fieldNames: [],
        records: []
      };
    }

    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return {
        ok: false,
        httpStatus: res.status,
        responseTimeMs: res.responseTimeMs,
        attempts: res.attempts,
        errorCategory: 'invalid_response',
        errorMessage: 'data.gov.in returned unexpected JSON envelope shape.',
        datasetTitle: null,
        totalReported: null,
        fieldNames: [],
        records: []
      };
    }

    const apiMsg = String(payload.message || payload.error || '');
    if (payload.status === 'error' || /invalid\s*api\s*key|api key not valid|unauthor/i.test(apiMsg)) {
      const isAuthErr = /key|auth|unauthor/i.test(apiMsg);
      return {
        ok: false,
        httpStatus: res.status,
        responseTimeMs: res.responseTimeMs,
        attempts: res.attempts,
        errorCategory: isAuthErr ? 'authentication_error' : 'invalid_response',
        errorMessage: isAuthErr
          ? 'DATA_GOV_IN_API_KEY rejected in data.gov.in JSON response envelope.'
          : sanitizeSecretText(apiMsg || 'data.gov.in returned status=error envelope.', apiKey),
        datasetTitle: payload.title ? String(payload.title) : null,
        totalReported: typeof payload.total === 'number' ? payload.total : null,
        fieldNames: [],
        records: []
      };
    }

    if (!Array.isArray(payload.records)) {
      return {
        ok: false,
        httpStatus: res.status,
        responseTimeMs: res.responseTimeMs,
        attempts: res.attempts,
        errorCategory: 'invalid_response',
        errorMessage: 'data.gov.in response missing required records[] array.',
        datasetTitle: payload.title ? String(payload.title) : null,
        totalReported: typeof payload.total === 'number' ? payload.total : null,
        fieldNames: [],
        records: []
      };
    }

    const records: Array<Record<string, any>> = payload.records;
    const fieldNames: string[] = Array.isArray(payload.field)
      ? payload.field.map((f: any) => String(f.id || f.name || '')).filter(Boolean)
      : records.length > 0 && typeof records[0] === 'object' && records[0] !== null
        ? Object.keys(records[0])
        : [];

    if (records.length === 0 && offset === 0) {
      return {
        ok: false,
        httpStatus: res.status,
        responseTimeMs: res.responseTimeMs,
        attempts: res.attempts,
        errorCategory: 'invalid_response',
        errorMessage:
          'API responded HTTP 200 with 0 records; integration cannot be marked successful until real records are validated.',
        datasetTitle: payload.title ? String(payload.title) : null,
        totalReported: typeof payload.total === 'number' ? payload.total : 0,
        fieldNames,
        records: []
      };
    }

    return {
      ok: true,
      httpStatus: res.status,
      responseTimeMs: res.responseTimeMs,
      attempts: res.attempts,
      errorCategory: 'none',
      errorMessage: null,
      datasetTitle: payload.title ? String(payload.title) : null,
      totalReported: typeof payload.total === 'number' ? payload.total : records.length,
      fieldNames,
      records
    };
  }

  /**
   * Dedicated connectivity validation against an official resource (defaults to
   * confirmed public test resource 9ef84268-d588-465a-a308-a864a43d0070).
   * Never inserts records into the citizen schemes table.
   */
  public async testConnectivity(
    resourceId: string = CONNECTIVITY_TEST_RESOURCE_ID,
    limit = 5
  ): Promise<DataGovConnectivityResult> {
    const baseUrl = this.getBaseUrl();
    const cleanId = (resourceId || CONNECTIVITY_TEST_RESOURCE_ID).trim();
    const safeLimit = Math.max(1, Math.min(25, limit));
    const page = await this.fetchResourcePage({
      resourceId: cleanId,
      limit: safeLimit,
      offset: 0
    });

    const sanitizedEndpoint = `${baseUrl}/resource/${encodeURIComponent(cleanId)}?format=json&limit=${safeLimit}&offset=0`;
    const isTestResource = isCommodityOrNonSchemeDataset(
      cleanId,
      page.datasetTitle || '',
      page.records
    );

    if (!page.ok) {
      return {
        ok: false,
        status:
          page.errorCategory === 'missing_secret' || page.errorCategory === 'authentication_error'
            ? 'awaiting_authorization'
            : 'error',
        httpStatus: page.httpStatus || null,
        responseTimeMs: page.responseTimeMs,
        errorCategory: page.errorCategory,
        message: page.errorMessage || 'Connectivity verification failed.',
        baseUrl,
        resourceId: cleanId,
        endpointTested: sanitizedEndpoint,
        datasetTitle: page.datasetTitle,
        totalReported: page.totalReported,
        recordsValidated: 0,
        sampleFields: page.fieldNames,
        attempts: page.attempts,
        isConnectivityTestOnlyResource: isTestResource
      };
    }

    return {
      ok: true,
      status: 'success',
      httpStatus: page.httpStatus,
      responseTimeMs: page.responseTimeMs,
      errorCategory: 'none',
      message: isTestResource
        ? `Connected cleanly to ${baseUrl} (${page.records.length} real records validated; test/commodity dataset excluded from scheme ingestion).`
        : `Connected cleanly to ${baseUrl} (${page.records.length} real records validated).`,
      baseUrl,
      resourceId: cleanId,
      endpointTested: sanitizedEndpoint,
      datasetTitle: page.datasetTitle,
      totalReported: page.totalReported,
      recordsValidated: page.records.length,
      sampleFields: page.fieldNames,
      attempts: page.attempts,
      isConnectivityTestOnlyResource: isTestResource
    };
  }

  /**
   * Fetches and normalizes real scheme records across one or multiple configured
   * resource IDs with pagination (`limit`, `offset`, `maxPages`).
   * Safely skips commodity/statistical resources so scheme records stay verified.
   */
  async fetchSchemes(options?: ConnectorFetchOptions): Promise<ConnectorFetchResult> {
    const now = new Date().toISOString();
    this.lastSyncAt = now;

    if (!this.isConfigured()) {
      this.lastSyncStatus = 'awaiting_authorization';
      this.lastError = 'Set free DATA_GOV_IN_API_KEY in server environment to fetch live OGD India JSON resources.';
      return {
        connectorId: 'data-gov-in',
        status: 'awaiting_authorization',
        message: this.lastError,
        candidates: [],
        fetchedAt: now,
        errorCategory: 'missing_secret'
      };
    }

    const configuredIds = this.resolveTargetResourceIds(options);

    // If no explicit welfare resource IDs are configured, validate API connectivity against
    // the confirmed live resource without ever importing commodity prices as government schemes.
    if (configuredIds.length === 0) {
      const conn = await this.testConnectivity(CONNECTIVITY_TEST_RESOURCE_ID, 5);
      if (!conn.ok) {
        this.lastSyncStatus = conn.status === 'awaiting_authorization' ? 'awaiting_authorization' : 'error';
        this.lastError = conn.message;
        return {
          connectorId: 'data-gov-in',
          status: conn.status,
          message: conn.message,
          candidates: [],
          fetchedAt: now,
          httpStatus: conn.httpStatus ?? undefined,
          responseTimeMs: conn.responseTimeMs,
          errorCategory: conn.errorCategory
        };
      }

      this.recordsFetched = conn.recordsValidated;
      this.lastSyncStatus = 'success';
      this.lastError = null;
      return {
        connectorId: 'data-gov-in',
        status: 'success',
        message: `Live data.gov.in API verified (HTTP 200, ${conn.recordsValidated} test rows validated in ${conn.responseTimeMs}ms). Commodity test resource was not imported into schemes.`,
        candidates: [],
        fetchedAt: now,
        httpStatus: conn.httpStatus ?? 200,
        recordsFetched: conn.recordsValidated,
        recordsValidated: conn.recordsValidated,
        responseTimeMs: conn.responseTimeMs,
        errorCategory: 'none'
      };
    }

    const limit = Math.max(1, Math.min(50, options?.limit ?? 25));
    const startOffset = Math.max(0, options?.offset ?? 0);
    const maxPages = Math.max(1, Math.min(10, options?.maxPages ?? 3));

    const candidates: NormalizedSchemeCandidate[] = [];
    let totalValidatedRows = 0;
    let lastHttpStatus = 200;
    let totalDurationMs = 0;
    let skippedNonSchemeResources = 0;
    let authFailure: { message: string; httpStatus: number } | null = null;
    let hardFailure: { message: string; httpStatus: number; category: DataGovErrorCategory } | null = null;

    for (const resourceId of configuredIds) {
      let currentOffset = startOffset;

      for (let pageIdx = 0; pageIdx < maxPages; pageIdx++) {
        const page = await this.fetchResourcePage({
          resourceId,
          limit,
          offset: currentOffset
        });

        totalDurationMs += page.responseTimeMs;
        lastHttpStatus = page.httpStatus || lastHttpStatus;

        if (!page.ok) {
          // If first page fails, record error cleanly
          if (pageIdx === 0) {
            if (page.errorCategory === 'authentication_error' || page.errorCategory === 'missing_secret') {
              authFailure = {
                message: page.errorMessage || 'Authentication error from data.gov.in',
                httpStatus: page.httpStatus
              };
            } else {
              hardFailure = {
                message: page.errorMessage || 'Failed to retrieve data.gov.in resource',
                httpStatus: page.httpStatus,
                category: page.errorCategory
              };
            }
          }
          break;
        }

        if (page.records.length === 0) break;
        totalValidatedRows += page.records.length;

        // Guard 1: Never import connectivity commodity prices as government welfare schemes
        if (isCommodityOrNonSchemeDataset(resourceId, page.datasetTitle || '', page.records)) {
          skippedNonSchemeResources++;
          break;
        }

        // Guard 2: Skip statistical Rajya Sabha Q&A aggregate tables cleanly
        if (isStatisticalAggregateRowSet(page.records)) {
          skippedNonSchemeResources++;
          break;
        }

        for (const row of page.records) {
          const title = row.scheme_name || row.name_of_scheme || row.scheme || row.scheme_title || row.yojana_name;
          if (!title || typeof title !== 'string' || title.trim().length < 4) continue;

          const cleanTitle = title.trim();
          const slug = cleanTitle
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '')
            .slice(0, 60);

          const rawOfficialUrl = String(
            row.official_url || row.portal_url || row.application_url || ''
          ).trim();
          const officialApplicationUrl = isAllowedOfficialGovernmentUrl(rawOfficialUrl)
            ? rawOfficialUrl
            : `https://data.gov.in/resource/${resourceId}`;

          candidates.push({
            externalId: String(row.id || row.scheme_code || `${resourceId}-${slug}`),
            sourceName: 'OGD Platform India (data.gov.in)',
            sourceUrl: `https://data.gov.in/resource/${resourceId}`,
            dataLicense: 'Government Open Data License - India (GODL)',
            scheme: {
              id: `ogd-${slug}`,
              name: cleanTitle,
              ministryOrDept: String(row.ministry || row.department || 'Government of India (OGD)'),
              officialApplicationUrl,
              sourceUrl: `https://data.gov.in/resource/${resourceId}`,
              sourceResourceId: resourceId,
              benefitSummary: row.benefits ? String(row.benefits) : undefined,
              applicableStateUt: row.state_name ? String(row.state_name) : 'All India',
              governmentLevel: row.state_name ? 'State' : 'Central'
            }
          });
        }

        if (page.records.length < limit) break;
        if (page.totalReported !== null && currentOffset + page.records.length >= page.totalReported) break;
        currentOffset += limit;

        await new Promise((r) => setTimeout(r, 150));
      }
    }

    if (authFailure && totalValidatedRows === 0) {
      this.lastSyncStatus = 'awaiting_authorization';
      this.lastError = authFailure.message;
      return {
        connectorId: 'data-gov-in',
        status: 'awaiting_authorization',
        message: authFailure.message,
        candidates: [],
        fetchedAt: now,
        httpStatus: authFailure.httpStatus,
        responseTimeMs: totalDurationMs,
        errorCategory: 'authentication_error'
      };
    }

    if (totalValidatedRows === 0 && hardFailure) {
      this.recordsFetched = 0;
      this.lastSyncStatus = 'error';
      this.lastError = hardFailure.message;
      return {
        connectorId: 'data-gov-in',
        status: 'error',
        message: hardFailure.message,
        candidates: [],
        fetchedAt: now,
        httpStatus: hardFailure.httpStatus,
        responseTimeMs: totalDurationMs,
        errorCategory: hardFailure.category
      };
    }

    this.recordsFetched = totalValidatedRows;
    this.lastSyncStatus = 'success';
    this.lastError = null;
    return {
      connectorId: 'data-gov-in',
      status: 'success',
      message: `Connected cleanly to data.gov.in (${totalValidatedRows} real rows validated, ${candidates.length} scheme candidates normalized${
        skippedNonSchemeResources > 0
          ? `, ${skippedNonSchemeResources} statistical/test resource(s) safely excluded`
          : ''
      }).`,
      candidates,
      fetchedAt: now,
      httpStatus: lastHttpStatus,
      recordsFetched: totalValidatedRows,
      recordsValidated: totalValidatedRows,
      responseTimeMs: totalDurationMs,
      errorCategory: 'none'
    };
  }

  markMergedCount(count: number) {
    this.recordsMerged += count;
  }
}
