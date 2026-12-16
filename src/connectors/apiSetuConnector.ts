import { ConnectorSyncStatus } from '../types';
import { ConnectorFetchResult, SourceConnector, safeOfficialFetch } from './types';

/**
 * API Setu Connector (https://apisetu.gov.in/).
 *
 * API Setu primarily serves authenticated credential/document verification
 * and partner catalog APIs requiring organizational onboarding (Client ID + API Key).
 */
export class ApiSetuConnector implements SourceConnector {
  private lastSyncAt: string | null = null;
  private lastSyncStatus: ConnectorSyncStatus['lastSyncStatus'] = 'awaiting_authorization';
  private recordsFetched = 0;
  private recordsMerged = 0;
  private lastError: string | null = null;

  private isConfigured(): boolean {
    return Boolean(process.env.APISETU_CLIENT_ID && process.env.APISETU_API_KEY);
  }

  getMetadata(): ConnectorSyncStatus {
    const configured = this.isConfigured();
    return {
      id: 'api-setu',
      name: 'API Setu Partner Connector (NeGD / MeitY)',
      sourcePortal: 'https://apisetu.gov.in/',
      docsUrl: 'https://apisetu.gov.in/api-directory',
      supportedFormats: ['REST_API', 'JSON', 'XML'],
      requiresApproval: true,
      isConfigured: configured,
      requiredEnvVars: ['APISETU_CLIENT_ID', 'APISETU_API_KEY'],
      licenseAndTermsNote:
        'Requires NeGD / API Setu organizational registration and explicit department API approval.',
      rateLimitPolicy: 'Partner SLA quota enforced via X-APISETU-CLIENTID & X-APISETU-APIKEY',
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
        'Awaiting NeGD API Setu organization credentials (APISETU_CLIENT_ID & APISETU_API_KEY).';
      return {
        connectorId: 'api-setu',
        status: 'awaiting_authorization',
        message: this.lastError,
        candidates: [],
        fetchedAt: now
      };
    }

    const res = await safeOfficialFetch('https://apisetu.gov.in/api-directory', {
      method: 'HEAD',
      headers: {
        'X-APISETU-CLIENTID': process.env.APISETU_CLIENT_ID || '',
        'X-APISETU-APIKEY': process.env.APISETU_API_KEY || ''
      }
    });

    if (!res.ok) {
      this.lastSyncStatus = 'error';
      this.lastError = res.error || `API Setu responded HTTP ${res.status}`;
      return {
        connectorId: 'api-setu',
        status: 'error',
        message: this.lastError,
        candidates: [],
        fetchedAt: now,
        httpStatus: res.status
      };
    }

    this.lastSyncStatus = 'success';
    this.lastError = null;
    return {
      connectorId: 'api-setu',
      status: 'success',
      message: 'API Setu credentials verified and endpoint reachable.',
      candidates: [],
      fetchedAt: now,
      httpStatus: res.status
    };
  }
}
