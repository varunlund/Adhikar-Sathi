import { ConnectorSyncStatus, GovernmentLevel, SchemeCategory } from '../types';
import { ConnectorFetchResult, NormalizedSchemeCandidate, SourceConnector, isAllowedOfficialGovernmentUrl } from './types';

const VALID_CATEGORIES = new Set<SchemeCategory>([
  'Scholarship',
  'Agriculture',
  'Healthcare',
  'Housing',
  'Livelihood',
  'Social Security',
  'Women & Child',
  'Skill & Employment',
  'Pension',
  'Disability Assistance',
  'MSME & Business',
  'Rural & Tribal Welfare',
  'Food & Nutrition',
  'Labour Welfare'
]);

/**
 * RFC-4180 compliant zero-dependency CSV parser supporting quoted commas & newlines.
 */
export function parseCsvRecords(csvText: string): Array<Record<string, string>> {
  const rows: string[][] = [];
  let row: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    const next = csvText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        current += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(current.trim());
      current = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && next === '\n') i++;
      row.push(current.trim());
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.length > 0 || row.length > 0) {
    row.push(current.trim());
    if (row.some((cell) => cell.length > 0)) rows.push(row);
  }

  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim());
  return rows.slice(1).map((cols) => {
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      obj[h] = cols[idx] ?? '';
    });
    return obj;
  });
}

/**
 * Safe zero-dependency XML `<scheme>` / `<record>` parser (ignores DTD/DOCTYPE declarations to prevent XXE).
 */
export function parseXmlSchemeRecords(xmlText: string): Array<Record<string, string>> {
  if (/<!DOCTYPE|<!ENTITY/i.test(xmlText)) {
    throw new Error('Rejected XML payload containing DOCTYPE/ENTITY declarations for security.');
  }

  const results: Array<Record<string, string>> = [];
  const blockRegex = /<(?:scheme|record)\b[^>]*>([\s\S]*?)<\/(?:scheme|record)>/gi;
  let match: RegExpExecArray | null;

  while ((match = blockRegex.exec(xmlText)) !== null) {
    const inner = match[1];
    const entry: Record<string, string> = {};
    const tagRegex = /<([a-zA-Z0-9_]+)>([\s\S]*?)<\/\1>/g;
    let tagMatch: RegExpExecArray | null;
    while ((tagMatch = tagRegex.exec(inner)) !== null) {
      const tagName = tagMatch[1];
      const rawVal = tagMatch[2]
        .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .trim();
      entry[tagName] = rawVal;
    }
    if (Object.keys(entry).length > 0) results.push(entry);
  }

  return results;
}

function normalizeRowToCandidate(row: Record<string, any>): NormalizedSchemeCandidate | null {
  const name = String(row.name || row.schemeName || row.scheme_name || '').trim();
  const ministry = String(row.ministry || row.ministryOrDept || row.department || '').trim();
  const appUrl = String(row.officialApplicationUrl || row.official_application_url || row.applicationUrl || '').trim();
  const sourceUrl = String(row.sourceUrl || row.source_url || appUrl).trim();

  if (!name || !ministry || !appUrl) return null;
  if (!isAllowedOfficialGovernmentUrl(appUrl) || !isAllowedOfficialGovernmentUrl(sourceUrl)) {
    return null;
  }

  const rawId = String(row.id || row.schemeId || row.scheme_id || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
  const govLevelRaw = String(row.governmentLevel || row.government_level || 'Central').trim();
  const governmentLevel: GovernmentLevel =
    govLevelRaw === 'State' ? 'State' : govLevelRaw === 'UT' ? 'UT' : 'Central';

  const rawCategory = String(row.category || 'Social Security').trim() as SchemeCategory;
  const category: SchemeCategory = VALID_CATEGORIES.has(rawCategory) ? rawCategory : 'Social Security';

  return {
    externalId: rawId,
    sourceName: String(row.officialSourceName || row.official_source_name || 'Official Government Dataset'),
    sourceUrl,
    dataLicense: String(row.dataLicense || row.data_license || 'Government Open Data License - India'),
    scheme: {
      id: rawId,
      name,
      ministryOrDept: ministry,
      governmentLevel,
      jurisdiction:
        governmentLevel === 'Central'
          ? 'Central (PAN India)'
          : governmentLevel === 'UT'
            ? 'Union Territory'
            : 'State',
      state: row.applicableStateUt || row.state || null,
      applicableStateUt: row.applicableStateUt || row.state || (governmentLevel === 'Central' ? 'All India' : null),
      category,
      benefitSummary: String(row.benefitSummary || row.benefit_summary || 'Verified official benefit details on portal.'),
      benefitAmount: row.benefitAmount ? String(row.benefitAmount) : null,
      briefDescription: String(row.briefDescription || row.description || name),
      detailedDescription: String(row.detailedDescription || row.briefDescription || name),
      officialApplicationUrl: appUrl,
      officialInformationUrl: sourceUrl,
      sourceUrl,
      applicationOpeningDate: row.applicationOpeningDate ? String(row.applicationOpeningDate) : null,
      applicationClosingDate: row.applicationClosingDate ? String(row.applicationClosingDate) : null,
      schemeOperationalStatus:
        row.schemeOperationalStatus === 'Discontinued' ? 'Discontinued' : 'Active',
      tags: Array.isArray(row.tags)
        ? row.tags
        : typeof row.tags === 'string' && row.tags
          ? row.tags.split(/[;|]/).map((t) => t.trim()).filter(Boolean)
          : [category.toLowerCase().replace(/\s+/g, '_')]
    }
  };
}

/**
 * Official Downloadable Dataset & Ministry Notification Connector (CSV / XML / JSON).
 */
export class OfficialDatasetConnector implements SourceConnector {
  private lastSyncAt: string | null = null;
  private lastSyncStatus: ConnectorSyncStatus['lastSyncStatus'] = 'idle';
  private recordsFetched = 0;
  private recordsMerged = 0;
  private lastError: string | null = null;

  getMetadata(): ConnectorSyncStatus {
    return {
      id: 'official-dataset-feed',
      name: 'Official Downloadable Dataset & Notification Parser',
      sourcePortal: 'https://data.gov.in/',
      docsUrl: 'https://data.gov.in/ogpl_faq',
      supportedFormats: ['CSV', 'XML', 'JSON', 'DOWNLOADABLE_DATASET', 'OFFICIAL_NOTIFICATION'],
      requiresApproval: false,
      isConfigured: true,
      requiredEnvVars: [],
      licenseAndTermsNote:
        'Accepts permitted .gov.in / .nic.in downloadable CSV, XML, and JSON scheme feeds; rejects unverified non-government URLs.',
      rateLimitPolicy: 'Admin-triggered & scheduled batch ingestion (zero external scraping)',
      lastSyncAt: this.lastSyncAt,
      lastSyncStatus: this.lastSyncStatus,
      recordsFetched: this.recordsFetched,
      recordsMerged: this.recordsMerged,
      lastError: this.lastError
    };
  }

  async fetchSchemes(options?: {
    rawPayload?: string;
    format?: 'csv' | 'xml' | 'json';
  }): Promise<ConnectorFetchResult> {
    const now = new Date().toISOString();
    this.lastSyncAt = now;

    const raw = options?.rawPayload?.trim();
    if (!raw) {
      this.lastSyncStatus = 'success';
      this.lastError = null;
      return {
        connectorId: 'official-dataset-feed',
        status: 'success',
        message: 'Official CSV/XML/JSON dataset parser is active and ready for authorized government feed imports.',
        candidates: [],
        fetchedAt: now
      };
    }

    try {
      const detectedFormat =
        options?.format ||
        (raw.startsWith('<') ? 'xml' : raw.startsWith('[') || raw.startsWith('{') ? 'json' : 'csv');

      let rawRows: Array<Record<string, any>> = [];
      if (detectedFormat === 'json') {
        const parsed = JSON.parse(raw);
        rawRows = Array.isArray(parsed) ? parsed : Array.isArray(parsed.schemes) ? parsed.schemes : [parsed];
      } else if (detectedFormat === 'xml') {
        rawRows = parseXmlSchemeRecords(raw);
      } else {
        rawRows = parseCsvRecords(raw);
      }

      const candidates = rawRows
        .map(normalizeRowToCandidate)
        .filter((c): c is NormalizedSchemeCandidate => c !== null);

      this.recordsFetched += candidates.length;
      this.lastSyncStatus = 'success';
      this.lastError = null;

      return {
        connectorId: 'official-dataset-feed',
        status: 'success',
        message: `Parsed ${rawRows.length} ${detectedFormat.toUpperCase()} rows -> ${candidates.length} valid official government scheme records.`,
        candidates,
        fetchedAt: now
      };
    } catch (err: any) {
      this.lastSyncStatus = 'error';
      this.lastError = err?.message || 'Dataset parsing error';
      return {
        connectorId: 'official-dataset-feed',
        status: 'error',
        message: this.lastError || 'Failed to parse official dataset',
        candidates: [],
        fetchedAt: now
      };
    }
  }

  markMergedCount(count: number) {
    this.recordsMerged += count;
  }
}
