import { ConnectorSyncStatus } from '../types';
import { MySchemeConnector } from './mySchemeConnector';
import { DataGovInConnector } from './dataGovInConnector';
import { ApiSetuConnector } from './apiSetuConnector';
import { OfficialDatasetConnector } from './officialDatasetConnector';
import { ConnectorFetchOptions, ConnectorFetchResult } from './types';

export const mySchemeConnector = new MySchemeConnector();
export const dataGovInConnector = new DataGovInConnector();
export const apiSetuConnector = new ApiSetuConnector();
export const officialDatasetConnector = new OfficialDatasetConnector();

export const ALL_CONNECTORS = [
  mySchemeConnector,
  dataGovInConnector,
  apiSetuConnector,
  officialDatasetConnector
];

export function getAllConnectorStatuses(): ConnectorSyncStatus[] {
  return ALL_CONNECTORS.map((c) => c.getMetadata());
}

export async function invokeConnector(
  connectorId: string,
  options?: ConnectorFetchOptions
): Promise<ConnectorFetchResult> {
  switch (connectorId) {
    case 'myscheme-api':
      return mySchemeConnector.fetchSchemes();
    case 'data-gov-in':
      return dataGovInConnector.fetchSchemes(options);
    case 'api-setu':
      return apiSetuConnector.fetchSchemes();
    case 'official-dataset-feed':
      return officialDatasetConnector.fetchSchemes(options);
    default:
      return {
        connectorId,
        status: 'error',
        message: `Unknown connector ID: ${connectorId}`,
        candidates: [],
        fetchedAt: new Date().toISOString()
      };
  }
}

export { matchAndDeduplicateCandidate } from './deduplicator';
export {
  isAllowedOfficialGovernmentUrl,
  resolveSafeDataGovBaseUrl,
  safeOfficialFetch,
  sanitizeSecretText,
  type ConnectorFetchOptions,
  type ConnectorFetchResult
} from './types';
