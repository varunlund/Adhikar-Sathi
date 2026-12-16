import { ConnectorSyncStatus } from '../types';
import { ConnectorFetchResult, NormalizedSchemeCandidate, SourceConnector, safeOfficialFetch } from './types';

/**
 * Authorized myScheme API Connector (https://docs.myscheme.in/).
 *
 * COMPLIANCE NOTE:
 * Unrestricted HTML scraping of myscheme.gov.in is intentionally disabled to respect
 * portal terms of use, rate limits, and API authorization rules.
 * Configure MYSCHEME_API_KEY and MYSCHEME_API_BASE_URL after obtaining official approval.
 */
export class MySchemeConnector implements SourceConnector {
  private lastSyncAt: string | null = null;
  private lastSyncStatus: ConnectorSyncStatus['lastSyncStatus'] = 'awaiting_authorization';
  private recordsFetched = 0;
  private recordsMerged = 0;
  private lastError: string | null = null;

  private isConfigured(): boolean {
    return Boolean(process.env.MYSCHEME_API_KEY && process.env.MYSCHEME_API_BASE_URL);
  }

  getMetadata(): ConnectorSyncStatus {
    const configured = this.isConfigured();
    return {
      id: 'myscheme-api',
      name: 'myScheme National Portal Connector',
      sourcePortal: 'https://www.myscheme.gov.in/',
      docsUrl: 'https://docs.myscheme.in/',
      supportedFormats: ['REST_API', 'JSON'],
      requiresApproval: true,
      isConfigured: configured,
      requiredEnvVars: ['MYSCHEME_API_KEY', 'MYSCHEME_API_BASE_URL'],
      licenseAndTermsNote:
        'Requires explicit partner onboarding & API key under myScheme Terms of Use; automated scraping is strictly disabled.',
      rateLimitPolicy: 'Partner quota / max 60 req/min with exponential backoff',
      lastSyncAt: this.lastSyncAt,
      lastSyncStatus: configured ? this.lastSyncStatus : 'awaiting_authorization',
      recordsFetched: this.recordsFetched,
      recordsMerged: this.recordsMerged,
      lastError: this.lastError
    };
  }

  async fetchSchemes(): Promise<ConnectorFetchResult> {
    const now = new Date().toISOString();
    this.lastSyncAt = now;

    if (!this.isConfigured()) {
      this.lastSyncStatus = 'awaiting_authorization';
      this.lastError =
        'Pending partner API authorization (set MYSCHEME_API_KEY & MYSCHEME_API_BASE_URL per docs.myscheme.in).';
      return {
        connectorId: 'myscheme-api',
        status: 'awaiting_authorization',
        message: this.lastError,
        candidates: [],
        fetchedAt: now
      };
    }

    const baseUrl = (process.env.MYSCHEME_API_BASE_URL || '').replace(/\/+$/, '');
    const endpoint = `${baseUrl}/schemes?limit=50`;

    const res = await safeOfficialFetch(endpoint, {
      headers: {
        'x-api-key': process.env.MYSCHEME_API_KEY || '',
        Accept: 'application/json'
      }
    });

    if (!res.ok) {
      this.lastSyncStatus = 'error';
      this.lastError = res.error || `HTTP ${res.status} from myScheme API`;
      return {
        connectorId: 'myscheme-api',
        status: 'error',
        message: this.lastError,
        candidates: [],
        fetchedAt: now,
        httpStatus: res.status
      };
    }

    try {
      const payload = JSON.parse(res.text);
      const items: any[] = Array.isArray(payload?.data)
        ? payload.data
        : Array.isArray(payload?.schemes)
          ? payload.schemes
          : [];

      const candidates: NormalizedSchemeCandidate[] = items
        .filter((item) => item && (item.slug || item.id) && (item.schemeName || item.name))
        .map((item) => ({
          externalId: String(item.slug || item.id),
          sourceName: 'myScheme Official API',
          sourceUrl: item.schemeUrl || `https://www.myscheme.gov.in/schemes/${item.slug || item.id}`,
          dataLicense: 'myScheme Partner API License',
          scheme: {
            id: String(item.slug || item.id),
            name: String(item.schemeName || item.name),
            ministryOrDept: String(item.nodalMinistryName || item.ministry || 'Government of India'),
            officialApplicationUrl: String(item.applicationUrl || item.schemeUrl || 'https://www.myscheme.gov.in'),
            sourceUrl: String(item.schemeUrl || `https://www.myscheme.gov.in/schemes/${item.slug || item.id}`),
            benefitSummary: item.briefDescription || item.benefitsSummary || undefined,
            detailedDescription: item.detailedDescription || undefined,
            applicableStateUt: item.stateName || 'All India',
            governmentLevel: item.level === 'State' ? 'State' : 'Central'
          }
        }));

      this.recordsFetched = candidates.length;
      this.lastSyncStatus = 'success';
      this.lastError = null;
      return {
        connectorId: 'myscheme-api',
        status: 'success',
        message: `Fetched ${candidates.length} authorized records from myScheme API.`,
        candidates,
        fetchedAt: now,
        httpStatus: res.status
      };
    } catch (err: any) {
      this.lastSyncStatus = 'error';
      this.lastError = `Invalid JSON from myScheme API: ${err?.message || err}`;
      return {
        connectorId: 'myscheme-api',
        status: 'error',
        message: this.lastError,
        candidates: [],
        fetchedAt: now,
        httpStatus: res.status
      };
    }
  }

  markMergedCount(count: number) {
    this.recordsMerged += count;
  }
}
