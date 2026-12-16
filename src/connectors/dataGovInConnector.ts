import { ConnectorSyncStatus } from '../types';
import { ConnectorFetchResult, NormalizedSchemeCandidate, SourceConnector, safeOfficialFetch } from './types';

/**
 * Open Government Data (OGD) Platform India Connector (https://data.gov.in/).
 *
 * Uses official OGD REST API with DATA_GOV_IN_API_KEY under the
 * Government Open Data License – India (GODL).
 */
export class DataGovInConnector implements SourceConnector {
  private lastSyncAt: string | null = null;
  private lastSyncStatus: ConnectorSyncStatus['lastSyncStatus'] = 'awaiting_authorization';
  private recordsFetched = 0;
  private recordsMerged = 0;
  private lastError: string | null = null;

  private isConfigured(): boolean {
    return Boolean(process.env.DATA_GOV_IN_API_KEY);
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
      rateLimitPolicy: 'Free registered API key quota; request batch size capped at 50 rows/call',
      lastSyncAt: this.lastSyncAt,
      lastSyncStatus: configured ? this.lastSyncStatus : 'awaiting_authorization',
      recordsFetched: this.recordsFetched,
      recordsMerged: this.recordsMerged,
      lastError: this.lastError
    };
  }

  async fetchSchemes(options?: { resourceId?: string }): Promise<ConnectorFetchResult> {
    const now = new Date().toISOString();
    this.lastSyncAt = now;

    if (!this.isConfigured()) {
      this.lastSyncStatus = 'awaiting_authorization';
      this.lastError = 'Set free DATA_GOV_IN_API_KEY in .env to fetch live OGD India JSON/CSV resources.';
      return {
        connectorId: 'data-gov-in',
        status: 'awaiting_authorization',
        message: this.lastError,
        candidates: [],
        fetchedAt: now
      };
    }

    const resourceId = options?.resourceId || process.env.DATA_GOV_IN_RESOURCE_ID || '9ef84268-d588-465a-a308-a864a43d0070';
    const url = `https://api.data.gov.in/resource/${encodeURIComponent(resourceId)}?api-key=${encodeURIComponent(
      process.env.DATA_GOV_IN_API_KEY || ''
    )}&format=json&limit=25`;

    const res = await safeOfficialFetch(url, { headers: { Accept: 'application/json' } });

    if (!res.ok) {
      this.lastSyncStatus = res.status === 401 || res.status === 403 ? 'awaiting_authorization' : 'error';
      this.lastError =
        res.status === 401 || res.status === 403
          ? `DATA_GOV_IN_API_KEY was rejected by data.gov.in (HTTP ${res.status}). Please verify the API key value.`
          : res.status === 0
            ? `data.gov.in connection timed out or failed (${res.error || 'network unreachable'}).`
            : `data.gov.in request could not be completed (HTTP ${res.status}).`;
      return {
        connectorId: 'data-gov-in',
        status: res.status === 401 || res.status === 403 ? 'awaiting_authorization' : 'error',
        message: this.lastError,
        candidates: [],
        fetchedAt: now,
        httpStatus: res.status
      };
    }

    try {
      const payload = JSON.parse(res.text);
      const apiMsg = String(payload?.message || payload?.error || '');
      if (payload?.status === 'error' || /invalid\s*api\s*key|unauthor/i.test(apiMsg)) {
        const isAuthErr = /key|auth|unauthor/i.test(apiMsg);
        this.lastSyncStatus = isAuthErr ? 'awaiting_authorization' : 'error';
        this.lastError = isAuthErr
          ? 'DATA_GOV_IN_API_KEY rejected by data.gov.in API response envelope.'
          : 'data.gov.in returned an API error envelope.';
        return {
          connectorId: 'data-gov-in',
          status: isAuthErr ? 'awaiting_authorization' : 'error',
          message: this.lastError,
          candidates: [],
          fetchedAt: now,
          httpStatus: res.status
        };
      }

      const records: any[] = Array.isArray(payload?.records) ? payload.records : [];
      if (records.length === 0) {
        this.recordsFetched = 0;
        this.lastSyncStatus = 'error';
        this.lastError =
          'API responded HTTP 200 with 0 records; integration cannot be marked successful until real records are validated.';
        return {
          connectorId: 'data-gov-in',
          status: 'error',
          message: this.lastError,
          candidates: [],
          fetchedAt: now,
          httpStatus: res.status
        };
      }

      const candidates: NormalizedSchemeCandidate[] = [];

      for (const row of records) {
        const title = row.scheme_name || row.name_of_scheme || row.scheme;
        if (!title) continue;
        const slug = String(title)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
          .slice(0, 60);

        candidates.push({
          externalId: String(row.id || row.scheme_code || slug),
          sourceName: 'OGD Platform India (data.gov.in)',
          sourceUrl: String(row.source_url || `https://data.gov.in/resource/${resourceId}`),
          dataLicense: 'Government Open Data License - India (GODL)',
          scheme: {
            id: `ogd-${slug}`,
            name: String(title),
            ministryOrDept: String(row.ministry || row.department || 'Government of India (OGD)'),
            officialApplicationUrl: String(row.official_url || row.portal_url || 'https://data.gov.in'),
            sourceUrl: `https://data.gov.in/resource/${resourceId}`,
            benefitSummary: row.benefits ? String(row.benefits) : undefined,
            applicableStateUt: row.state_name ? String(row.state_name) : 'All India',
            governmentLevel: row.state_name ? 'State' : 'Central'
          }
        });
      }

      this.recordsFetched = candidates.length;
      this.lastSyncStatus = 'success';
      this.lastError = null;
      return {
        connectorId: 'data-gov-in',
        status: 'success',
        message: `Connected cleanly to data.gov.in (${records.length} real rows validated, ${candidates.length} scheme records normalized).`,
        candidates,
        fetchedAt: now,
        httpStatus: res.status
      };
    } catch {
      this.lastSyncStatus = 'error';
      this.lastError = 'Failed to parse data.gov.in JSON response.';
      return {
        connectorId: 'data-gov-in',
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
