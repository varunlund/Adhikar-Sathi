import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';
import { INITIAL_36_STATE_UT_COVERAGE } from '../data/stateSchemesAndCoverage';
import {
  fetchOfficialWithRetry,
  isAllowedOfficialGovernmentUrl,
  NormalizedSchemeCandidate,
  resolveSafeDataGovBaseUrl,
  sanitizeSecretText
} from '../connectors/types';
import { CONNECTIVITY_TEST_RESOURCE_ID } from '../connectors/dataGovInConnector';
import {
  DatasetAccessStatus,
  DatasetClassification,
  DatasetDiscoveryPayload,
  DatasetIntegrationStatus,
  DiscoveredDatasetRecord,
  DiscoveryRunSummary,
  GovernmentLevel,
  SchemeCategory
} from '../types';
import { verificationEngine } from '../verification/verificationEngine';

interface PersistedDiscoveryStore {
  datasets: Record<string, DiscoveredDatasetRecord>;
  recentRuns: DiscoveryRunSummary[];
  metadataCacheTimestamps: Record<string, number>;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DISCOVERY_STORE_PATH = path.join(DATA_DIR, 'discovery-state.json');
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6-hour metadata cache

/**
 * Welfare search topics covering Central, State, UT, and citizen-benefit categories
 * per discovery requirements (without restricting to these keywords when scanning /lists).
 */
const OGD_DISCOVERY_KEYWORDS = [
  'scheme',
  'yojana',
  'scholarship',
  'pension',
  'kisan',
  'welfare',
  'housing',
  'women',
  'health',
  'employment',
  'skill',
  'msme',
  'rural',
  'tribal',
  'minority',
  'disability'
];

function pickFirstCatalogValue(val: unknown): string {
  if (Array.isArray(val)) return val.length > 0 ? String(val[0] ?? '').trim() : '';
  if (val === null || val === undefined) return '';
  return String(val).trim();
}

interface CentralMinistryPortalTarget {
  id: string;
  title: string;
  ministry: string;
  category: SchemeCategory;
  portalUrl: string;
  description: string;
}

const CENTRAL_MINISTRY_PORTAL_TARGETS: CentralMinistryPortalTarget[] = [
  {
    id: 'portal-nsp-scholarships',
    title: 'National Scholarship Portal (NSP) — Central & State Schemes',
    ministry: 'Ministry of Electronics & Information Technology / Department of Empowerment of Persons with Disabilities & Social Justice',
    category: 'Scholarship',
    portalUrl: 'https://scholarships.gov.in/',
    description: 'Authoritative single-window national portal for Central, UGC/AICTE, and State scholarship schemes.'
  },
  {
    id: 'portal-pmkisan',
    title: 'PM-KISAN Samman Nidhi Official Portal',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    category: 'Agriculture',
    portalUrl: 'https://pmkisan.gov.in/',
    description: 'Authoritative farmer income-support guidelines, eligibility exclusions, and e-KYC beneficiary portal.'
  },
  {
    id: 'portal-pmjay-nha',
    title: 'Ayushman Bharat PM-JAY Official Portal (NHA)',
    ministry: 'Ministry of Health & Family Welfare',
    category: 'Healthcare',
    portalUrl: 'https://pmjay.gov.in/',
    description: 'National Health Authority official scheme eligibility, empaneled hospitals, and SECC-2011 rules.'
  },
  {
    id: 'portal-pmay-gramin',
    title: 'Pradhan Mantri Awaas Yojana — Gramin (PMAY-G)',
    ministry: 'Ministry of Rural Development',
    category: 'Housing',
    portalUrl: 'https://pmayg.nic.in/',
    description: 'Rural housing assistance portal, beneficiary eligibility criteria, and official implementation circulars.'
  },
  {
    id: 'portal-pmvishwakarma',
    title: 'PM Vishwakarma Artisan & Craftsperson Portal',
    ministry: 'Ministry of Micro, Small & Medium Enterprises',
    category: 'MSME & Business',
    portalUrl: 'https://pmvishwakarma.gov.in/',
    description: 'Traditional artisan recognition, toolkit support, skill stipends, and collateral-free enterprise credit.'
  },
  {
    id: 'portal-eshram',
    title: 'e-Shram National Unorganised Worker Registry',
    ministry: 'Ministry of Labour & Employment',
    category: 'Labour Welfare',
    portalUrl: 'https://eshram.gov.in/',
    description: 'National database of unorganised workers linked to social security and welfare convergence.'
  },
  {
    id: 'portal-nsap',
    title: 'National Social Assistance Programme (NSAP)',
    ministry: 'Ministry of Rural Development',
    category: 'Pension',
    portalUrl: 'https://nsap.nic.in/',
    description: 'Central pension schemes for elderly (IGNOAPS), widows (IGNWPS), and persons with severe disability (IGNDPS).'
  },
  {
    id: 'portal-udyam-msme',
    title: 'Udyam Registration — Ministry of MSME',
    ministry: 'Ministry of Micro, Small & Medium Enterprises',
    category: 'MSME & Business',
    portalUrl: 'https://udyamregistration.gov.in/',
    description: 'Official MSME enterprise registration gateway unlocking credit guarantee and subsidy programmes.'
  },
  {
    id: 'portal-jansamarth',
    title: 'JanSamarth National Credit-Linked Subsidy Portal',
    ministry: 'Ministry of Finance',
    category: 'MSME & Business',
    portalUrl: 'https://www.jansamarth.in/',
    description: 'Unified portal linking education loans, agri-credit, Mudra, PMEGP, and livelihood subsidy schemes.'
  },
  {
    id: 'portal-nfsa',
    title: 'National Food Security Portal (NFSA / ONORC)',
    ministry: 'Department of Food & Public Distribution',
    category: 'Food & Nutrition',
    portalUrl: 'https://nfsa.gov.in/',
    description: 'Official Antyodaya Anna Yojana and priority household food security entitlements across States/UTs.'
  },
  {
    id: 'portal-mgnrega',
    title: 'Mahatma Gandhi NREGA Official Portal',
    ministry: 'Ministry of Rural Development',
    category: 'Skill & Employment',
    portalUrl: 'https://nrega.nic.in/',
    description: 'Statutory 100-day rural wage employment guarantee guidelines and state-wise implementation notifications.'
  }
];

const SCHEME_CATALOG_TEXT_TERMS = [
  'scheme',
  'yojana',
  'welfare',
  'scholarship',
  'pension',
  'subsidy',
  'grant',
  'allowance',
  'benefit',
  'assistance',
  'kisan',
  'awaas',
  'ayushman',
  'mudra',
  'msme',
  'mgnrega',
  'ration',
  'widow',
  'disability',
  'divyang',
  'tribal',
  'minority',
  'maternity',
  'employment',
  'skill'
];

const STATISTICAL_TEXT_TERMS = [
  'state-wise number of',
  'district-wise',
  'year-wise',
  'month-wise',
  'expenditure incurred',
  'funds released',
  'funds allocated',
  'number of beneficiaries',
  'total beneficiaries',
  'physical target',
  'financial achievement',
  'rajya sabha',
  'lok sabha',
  'unstarred question',
  'starred question',
  'state/ut-wise',
  'state-wise',
  'statistical',
  'census',
  'survey',
  'gdp',
  'cpi'
];

function scoreAndClassifyDataset(params: {
  title: string;
  description: string;
  fields?: string[];
  resourceId?: string | null;
}): { relevanceScore: number; classification: DatasetClassification; inferredCategory: string } {
  const combined = `${params.title} ${params.description}`.toLowerCase();
  const fieldsLower = (params.fields || []).map((f) => f.toLowerCase());

  if (
    params.resourceId === CONNECTIVITY_TEST_RESOURCE_ID ||
    (fieldsLower.includes('commodity') &&
      (fieldsLower.includes('modal_price') || fieldsLower.includes('market')))
  ) {
    return {
      relevanceScore: 10,
      classification: 'irrelevant',
      inferredCategory: 'Commodity Market Prices (Excluded)'
    };
  }

  let welfareHits = 0;
  for (const term of SCHEME_CATALOG_TEXT_TERMS) {
    if (combined.includes(term)) welfareHits++;
  }

  let statHits = 0;
  for (const term of STATISTICAL_TEXT_TERMS) {
    if (combined.includes(term)) statHits++;
  }

  const hasSchemeFields =
    fieldsLower.some((f) => f.includes('scheme') || f.includes('yojana')) &&
    fieldsLower.some((f) => f.includes('benefit') || f.includes('eligib') || f.includes('url') || f.includes('ministry'));

  const looksLikeStatRows =
    fieldsLower.length > 0 &&
    !hasSchemeFields &&
    fieldsLower.some((f) =>
      /^(fy|year|20\d{2}|total|count|amount|expenditure|released|beneficiar|enrol|sanction|disburs|sl_no|_sl__no_|state_ut|state\/ut|rs_|fund)/i.test(
        f
      )
    );

  let classification: DatasetClassification = 'irrelevant';
  if (welfareHits === 0 && !hasSchemeFields) {
    classification = 'irrelevant';
  } else if (hasSchemeFields || (welfareHits >= 2 && statHits === 0 && !looksLikeStatRows)) {
    classification = 'scheme_catalog';
  } else if (welfareHits >= 1) {
    classification = 'statistical_reference';
  }

  let score = Math.min(100, welfareHits * 16 + (hasSchemeFields ? 35 : 0) - statHits * 10);
  if (classification === 'scheme_catalog') score = Math.max(score, 62);
  if (classification === 'statistical_reference') score = Math.max(35, Math.min(score, 74));
  if (classification === 'irrelevant') score = Math.min(20, Math.max(0, score));

  let inferredCategory = 'Citizen Welfare';
  if (combined.includes('scholarship') || combined.includes('education') || combined.includes('student')) {
    inferredCategory = 'Scholarship & Education';
  } else if (combined.includes('farmer') || combined.includes('kisan') || combined.includes('agricult')) {
    inferredCategory = 'Agriculture & Farmer Welfare';
  } else if (combined.includes('women') || combined.includes('child') || combined.includes('maternity')) {
    inferredCategory = 'Women & Child Development';
  } else if (combined.includes('health') || combined.includes('ayushman') || combined.includes('medical')) {
    inferredCategory = 'Healthcare';
  } else if (combined.includes('housing') || combined.includes('awaas')) {
    inferredCategory = 'Housing';
  } else if (combined.includes('pension') || combined.includes('senior') || combined.includes('old age')) {
    inferredCategory = 'Pension & Senior Citizen';
  } else if (combined.includes('msme') || combined.includes('entrepreneur') || combined.includes('mudra')) {
    inferredCategory = 'MSME & Entrepreneurship';
  } else if (combined.includes('skill') || combined.includes('employment') || combined.includes('labour')) {
    inferredCategory = 'Employment & Skill Development';
  } else if (combined.includes('tribal') || combined.includes('minority') || combined.includes('rural')) {
    inferredCategory = 'Rural, Tribal & Minority Welfare';
  } else if (combined.includes('disability') || combined.includes('divyang')) {
    inferredCategory = 'Disability Assistance';
  }

  return { relevanceScore: score, classification, inferredCategory };
}

function detectJurisdictionFromMetadata(text: string): { level: GovernmentLevel; stateOrUt: string } {
  const lower = text.toLowerCase();
  for (const jur of INITIAL_36_STATE_UT_COVERAGE) {
    if (lower.includes(jur.name.toLowerCase())) {
      return { level: jur.type, stateOrUt: jur.name };
    }
  }
  return { level: 'Central', stateOrUt: 'All India' };
}

function mapRowsToSchemeCandidates(params: {
  rows: Array<Record<string, any>>;
  resourceId: string;
  sourceName: string;
  sourceUrl: string;
  licenseInfo: string;
  defaultStateOrUt: string;
  defaultLevel: GovernmentLevel;
}): NormalizedSchemeCandidate[] {
  const candidates: NormalizedSchemeCandidate[] = [];

  for (const row of params.rows) {
    const title = row.scheme_name || row.name_of_scheme || row.scheme || row.schemeTitle;
    if (!title || typeof title !== 'string' || title.trim().length < 4) continue;

    const cleanName = title.trim();
    const rawPortalUrl = String(row.official_url || row.portal_url || row.application_url || row.url || '').trim();
    const officialApplicationUrl = isAllowedOfficialGovernmentUrl(rawPortalUrl)
      ? rawPortalUrl
      : 'https://data.gov.in/';

    const slug = cleanName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60);

    candidates.push({
      externalId: String(row.id || row.scheme_code || `${params.resourceId}-${slug}`),
      sourceName: params.sourceName,
      sourceUrl: params.sourceUrl,
      dataLicense: params.licenseInfo,
      scheme: {
        id: `ogd-${slug}`,
        name: cleanName,
        ministryOrDept: String(row.ministry || row.department || 'Government of India (OGD)'),
        officialApplicationUrl,
        sourceUrl: params.sourceUrl,
        benefitSummary: row.benefits ? String(row.benefits) : undefined,
        applicableStateUt: row.state_name ? String(row.state_name) : params.defaultStateOrUt,
        governmentLevel: row.state_name ? 'State' : params.defaultLevel
      }
    });
  }

  return candidates;
}

class DatasetDiscoveryEngine {
  private store: PersistedDiscoveryStore;
  private isRunning = false;

  constructor() {
    this.store = this.loadStore();
  }

  private getSupabaseAdmin() {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key || url.includes('your-project-id')) return null;
    return createClient(url, key, { auth: { persistSession: false } });
  }

  private loadStore(): PersistedDiscoveryStore {
    try {
      if (fs.existsSync(DISCOVERY_STORE_PATH)) {
        const parsed = JSON.parse(fs.readFileSync(DISCOVERY_STORE_PATH, 'utf8')) as Partial<PersistedDiscoveryStore>;
        return {
          datasets: parsed.datasets || {},
          recentRuns: Array.isArray(parsed.recentRuns) ? parsed.recentRuns : [],
          metadataCacheTimestamps: parsed.metadataCacheTimestamps || {}
        };
      }
    } catch (err) {
      console.warn('Could not load persisted dataset discovery cache, initializing fresh:', err);
    }

    return {
      datasets: {},
      recentRuns: [],
      metadataCacheTimestamps: {}
    };
  }

  private persistStore() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
      }
      fs.writeFileSync(DISCOVERY_STORE_PATH, JSON.stringify(this.store, null, 2), { encoding: 'utf8', mode: 0o600 });
    } catch (err) {
      console.warn('Discovery store write warning:', err);
    }
  }

  private async syncRegistryToSupabase(
    records: DiscoveredDatasetRecord[],
    runSummary: DiscoveryRunSummary
  ) {
    const supabase = this.getSupabaseAdmin();
    if (!supabase) return;

    try {
      if (records.length > 0) {
        const rows = records.map((r) => ({
          dataset_id: r.datasetId,
          resource_id: r.resourceId,
          dataset_name: r.datasetName,
          description: r.description,
          department: r.ministryOrDepartment,
          government_level: r.governmentLevel,
          state_or_ut: r.stateOrUt,
          category: r.category,
          source_portal: r.sourcePortal,
          source_url: r.sourceUrl,
          api_endpoint: r.apiEndpoint,
          available_formats: r.availableFormats,
          last_updated_at: r.lastUpdatedDate,
          update_frequency: r.updateFrequency,
          access_type: r.accessType,
          api_available: r.apiAvailable,
          requires_authentication: r.requiresAuthentication,
          access_status: r.accessStatus,
          classification: r.classification,
          license_info: r.licenseInfo,
          relevance_score: r.relevanceScore,
          integration_status: r.integrationStatus,
          failure_reason: r.failureReason,
          records_sampled: r.recordsSampled,
          records_imported: r.recordsImported,
          is_newly_discovered: r.isNewlyDiscovered,
          discovered_at: r.discoveredAt,
          last_checked_at: r.lastCheckedDate,
          last_successful_sync: r.lastSuccessfulSyncDate,
          reviewed_by: r.reviewedBy || null,
          reviewed_at: r.reviewedAt || null,
          review_notes: r.reviewNotes || null,
          updated_at: new Date().toISOString()
        }));

        await supabase.from('dataset_registry').upsert(rows, { onConflict: 'dataset_id' });
      }

      await supabase.from('dataset_discovery_runs').insert({
        run_id: runSummary.runId,
        schedule_tier: runSummary.scheduleTier,
        started_at: runSummary.startedAt,
        completed_at: runSummary.completedAt,
        total_discovered: runSummary.totalDiscovered,
        relevant_count: runSummary.relevantCount,
        newly_discovered_count: runSummary.newlyDiscoveredCount,
        integrated_count: runSummary.integratedCount,
        pending_count: runSummary.pendingCount,
        auth_required_count: runSummary.authRequiredCount,
        failed_count: runSummary.failedCount,
        notes: runSummary.notes
      });
    } catch (err) {
      console.warn('Optional Supabase dataset_registry sync skipped:', (err as Error)?.message);
    }
  }

  private computeNextScheduledRuns() {
    const now = new Date();
    const nextDaily = new Date(now);
    nextDaily.setUTCHours(2, 0, 0, 0);
    if (nextDaily <= now) nextDaily.setUTCDate(nextDaily.getUTCDate() + 1);

    const nextWeekly = new Date(now);
    const dayOffset = (7 - nextWeekly.getUTCDay()) % 7 || 7;
    nextWeekly.setUTCDate(nextWeekly.getUTCDate() + dayOffset);
    nextWeekly.setUTCHours(3, 0, 0, 0);

    const nextMonthly = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1, 4, 0, 0));

    return {
      dailySync: nextDaily.toISOString(),
      weeklyDiscovery: nextWeekly.toISOString(),
      monthlyReevaluation: nextMonthly.toISOString()
    };
  }

  /**
   * Queries official data.gov.in OGDP v2.0.5 DMS Public Catalog API & api.data.gov.in/lists
   * with neutral Accept headers (avoiding Akamai bot-UA 403s), parses OGDP array fields,
   * and live-tests real REST Resource IDs using server DATA_GOV_IN_API_KEY.
   */
  private async discoverFromDataGovInCatalog(notes: string[]): Promise<DiscoveredDatasetRecord[]> {
    const discovered: DiscoveredDatasetRecord[] = [];
    const seenResourceIds = new Set<string>([CONNECTIVITY_TEST_RESOURCE_ID]);
    const nowIso = new Date().toISOString();
    const apiBaseUrl = resolveSafeDataGovBaseUrl(process.env.DATA_GOV_IN_API_BASE_URL);
    const hasApiKey = Boolean(process.env.DATA_GOV_IN_API_KEY?.trim());
    let consecutiveCatalogFailures = 0;

    interface CandidateMeta {
      datasetId: string;
      resourceId: string | null;
      title: string;
      description: string;
      ministryOrDepartment: string;
      formats: string[];
      lastUpdatedDate: string | null;
      updateFrequency: string | null;
      licenseInfo: string;
      sourceUrl: string;
      preScore: number;
    }

    const candidateQueue: CandidateMeta[] = [];

    // 1. Optional explicitly configured DATA_GOV_IN_RESOURCE_ID / DATA_GOV_IN_RESOURCE_IDS from env
    const envResourceRaw = [
      process.env.DATA_GOV_IN_RESOURCE_ID || '',
      process.env.DATA_GOV_IN_RESOURCE_IDS || ''
    ]
      .join(',')
      .split(',')
      .map((s) => s.trim())
      .filter((s) => /^[a-zA-Z0-9_-]{8,80}$/.test(s) && s !== CONNECTIVITY_TEST_RESOURCE_ID);

    for (const configuredId of Array.from(new Set(envResourceRaw))) {
      seenResourceIds.add(configuredId);
      candidateQueue.push({
        datasetId: `ogd-${configuredId}`,
        resourceId: configuredId,
        title: `Configured OGD Resource (${configuredId})`,
        description: 'Official resource ID configured in server environment for live OGD REST synchronization.',
        ministryOrDepartment: 'Open Government Data Platform (data.gov.in)',
        formats: ['REST_API', 'JSON'],
        lastUpdatedDate: null,
        updateFrequency: null,
        licenseInfo: 'Government Open Data License - India (GODL)',
        sourceUrl: `https://data.gov.in/resource/${configuredId}`,
        preScore: 99
      });
    }

    // 2. Query official data.gov.in OGDP v2.0.5 DMS Public Catalog API across citizen welfare keywords
    for (const keyword of OGD_DISCOVERY_KEYWORDS) {
      if (consecutiveCatalogFailures >= 3) {
        notes.push(
          `data.gov.in DMS catalog endpoint unreachable after ${consecutiveCatalogFailures} probes; continuing with available sources.`
        );
        break;
      }

      const catalogUrl = `https://www.data.gov.in/backend/dmspublic/v1/resources?format=json&limit=15&offset=0&filters%5Btitle%5D=${encodeURIComponent(
        keyword
      )}&filters%5Bis_api_available%5D=1`;

      // Omit custom bot UA so www.data.gov.in Akamai CDN serves clean JSON
      const res = await fetchOfficialWithRetry(
        catalogUrl,
        { headers: { Accept: 'application/json' } },
        { timeoutMs: 5000, maxRetries: 1, retryDelayMs: 250, omitBotUserAgent: true }
      );

      if (!res.ok) {
        consecutiveCatalogFailures++;
        continue;
      }

      consecutiveCatalogFailures = 0;

      try {
        const parsed = JSON.parse(res.text);
        const rows: any[] = Array.isArray(parsed?.data?.rows)
          ? parsed.data.rows
          : Array.isArray(parsed?.records)
            ? parsed.records
            : Array.isArray(parsed?.data)
              ? parsed.data
              : [];

        for (const item of rows) {
          const resourceId =
            pickFirstCatalogValue(item.uuid) ||
            pickFirstCatalogValue(item.index_name) ||
            pickFirstCatalogValue(item.resource_id);
          const title = pickFirstCatalogValue(item.title) || pickFirstCatalogValue(item.name);
          if (!title || !resourceId) continue;
          if (seenResourceIds.has(resourceId)) continue;
          seenResourceIds.add(resourceId);

          const catalogTitle = pickFirstCatalogValue(item.catalog_title);
          const noteText =
            pickFirstCatalogValue(item.note) ||
            pickFirstCatalogValue(item.desc) ||
            pickFirstCatalogValue(item.description);
          const description = [noteText, catalogTitle ? `Catalog: ${catalogTitle}` : '']
            .filter(Boolean)
            .join(' · ') || title;

          const ministry =
            pickFirstCatalogValue(item.ministry_department) ||
            pickFirstCatalogValue(item.cdos_state_ministry) ||
            pickFirstCatalogValue(item.org) ||
            'Government of India (OGD)';

          const fileFmt = pickFirstCatalogValue(item.file_format).toUpperCase();
          const formats = new Set<string>(['REST_API', 'JSON']);
          if (fileFmt.includes('CSV')) formats.add('CSV');
          if (fileFmt.includes('XML')) formats.add('XML');
          if (fileFmt.includes('XLS')) formats.add('XLSX');

          const changedRaw = pickFirstCatalogValue(item.changed);
          let lastUpdatedDate: string | null = null;
          if (changedRaw) {
            const num = Number(changedRaw);
            const parsedDate =
              !Number.isNaN(num) && num > 1000000000 ? new Date(num * 1000) : new Date(changedRaw);
            if (!Number.isNaN(parsedDate.getTime())) {
              lastUpdatedDate = parsedDate.toISOString();
            }
          }

          const freq = pickFirstCatalogValue(item.frequency) || pickFirstCatalogValue(item.freq) || null;
          const nodeAlias = pickFirstCatalogValue(item.node_alias) || pickFirstCatalogValue(item.url);
          const sourceUrl = nodeAlias
            ? nodeAlias.startsWith('http')
              ? nodeAlias
              : `https://data.gov.in${nodeAlias.startsWith('/') ? '' : '/'}${nodeAlias}`
            : `https://data.gov.in/resource/${resourceId}`;

          const scored = scoreAndClassifyDataset({ title, description, resourceId });
          if (scored.classification === 'irrelevant') continue;

          candidateQueue.push({
            datasetId: `ogd-${resourceId}`,
            resourceId,
            title,
            description,
            ministryOrDepartment: ministry,
            formats: Array.from(formats),
            lastUpdatedDate,
            updateFrequency: freq,
            licenseInfo: 'Government Open Data License - India (GODL)',
            sourceUrl,
            preScore: scored.relevanceScore
          });
        }
      } catch {
        consecutiveCatalogFailures++;
      }

      await new Promise((r) => setTimeout(r, 80));
    }

    // 3. Also query official api.data.gov.in/lists endpoint
    const listsUrl = `${apiBaseUrl}/lists?format=json&limit=25&offset=0`;
    const listsRes = await fetchOfficialWithRetry(
      listsUrl,
      { headers: { Accept: 'application/json' } },
      { timeoutMs: 4500, maxRetries: 1, retryDelayMs: 300 }
    );

    if (listsRes.ok) {
      try {
        const listJson = JSON.parse(listsRes.text);
        const listItems: any[] = Array.isArray(listJson?.records)
          ? listJson.records
          : Array.isArray(listJson)
            ? listJson
            : [];

        for (const item of listItems) {
          const resourceId =
            pickFirstCatalogValue(item.index_name) ||
            pickFirstCatalogValue(item.resource_id) ||
            pickFirstCatalogValue(item.uuid);
          const title = pickFirstCatalogValue(item.title) || pickFirstCatalogValue(item.name);
          if (!resourceId || !title || seenResourceIds.has(resourceId)) continue;
          seenResourceIds.add(resourceId);

          const description = pickFirstCatalogValue(item.desc) || title;
          const scored = scoreAndClassifyDataset({ title, description, resourceId });
          if (scored.classification === 'irrelevant') continue;

          candidateQueue.push({
            datasetId: `ogd-${resourceId}`,
            resourceId,
            title,
            description,
            ministryOrDepartment: pickFirstCatalogValue(item.org) || 'Government of India (OGD)',
            formats: ['REST_API', 'JSON'],
            lastUpdatedDate: null,
            updateFrequency: null,
            licenseInfo: 'Government Open Data License - India (GODL)',
            sourceUrl: `https://data.gov.in/resource/${resourceId}`,
            preScore: scored.relevanceScore
          });
        }
      } catch {
        // Ignore non-JSON lists edge shape
      }
    }

    // 4. Rank candidate resources by welfare relevance and live-test top resources against api.data.gov.in
    const prioritizedQueue = candidateQueue
      .sort((a, b) => b.preScore - a.preScore)
      .slice(0, 18);

    const testBatchSize = 3;
    for (let i = 0; i < prioritizedQueue.length; i += testBatchSize) {
      const batch = prioritizedQueue.slice(i, i + testBatchSize);
      const testedBatch = await Promise.all(batch.map((meta) => this.testAndEvaluateOgdResource(meta)));
      for (const evaluated of testedBatch) {
        if (evaluated.classification !== 'irrelevant') {
          discovered.push(evaluated);
        }
      }
    }

    // Register / refresh the OGD Platform Catalog Index status record accurately
    const catalogReachable = consecutiveCatalogFailures === 0 || listsRes.ok || discovered.length > 0;
    discovered.push({
      datasetId: 'ogd-platform-catalog-index',
      resourceId: null,
      datasetName: 'data.gov.in Open Government Data (OGD) Catalogue Index',
      description:
        'Live automated catalog discovery via www.data.gov.in/backend/dmspublic/v1/resources and api.data.gov.in/lists under GODL.',
      ministryOrDepartment: 'National Informatics Centre (NIC) / MeitY',
      governmentLevel: 'Central',
      stateOrUt: 'All India',
      category: 'Cross-Sector Open Data Catalogue',
      sourcePortal: 'data.gov.in',
      sourceUrl: 'https://data.gov.in/apis',
      apiEndpoint: `${apiBaseUrl}/lists`,
      availableFormats: ['REST_API', 'JSON', 'CSV', 'XML'],
      lastUpdatedDate: catalogReachable ? nowIso : null,
      updateFrequency: 'Daily / Publisher-driven',
      accessType: hasApiKey ? 'authenticated_api' : 'public_api',
      licenseInfo: 'Government Open Data License - India (GODL)',
      apiAvailable: true,
      requiresAuthentication: true,
      accessStatus: !hasApiKey
        ? 'requires_authentication'
        : catalogReachable
          ? 'accessible'
          : 'endpoint_unreachable',
      classification: 'official_portal',
      relevanceScore: 95,
      integrationStatus: !hasApiKey ? 'awaiting_auth' : catalogReachable ? 'integrated' : 'failed',
      failureReason: !hasApiKey
        ? 'DATA_GOV_IN_API_KEY is not configured in server environment.'
        : catalogReachable
          ? null
          : 'OGD catalog endpoints were temporarily unreachable during probe.',
      recordsSampled: discovered.length,
      recordsImported: discovered.reduce((acc, d) => acc + d.recordsImported, 0),
      isNewlyDiscovered: !this.store.datasets['ogd-platform-catalog-index'],
      discoveredAt: this.store.datasets['ogd-platform-catalog-index']?.discoveredAt || nowIso,
      lastCheckedDate: nowIso,
      lastSuccessfulSyncDate: catalogReachable
        ? nowIso
        : this.store.datasets['ogd-platform-catalog-index']?.lastSuccessfulSyncDate || null
    });

    if (discovered.length > 1) {
      notes.push(
        `Discovered and live-tested ${discovered.length - 1} welfare-related data.gov.in API resources via ${apiBaseUrl}.`
      );
    }

    return discovered;
  }

  /**
   * Evaluates and live-tests a single OGD Resource ID without ever leaking DATA_GOV_IN_API_KEY.
   */
  private async testAndEvaluateOgdResource(meta: {
    datasetId: string;
    resourceId: string | null;
    title: string;
    description: string;
    ministryOrDepartment: string;
    formats: string[];
    lastUpdatedDate: string | null;
    updateFrequency: string | null;
    licenseInfo: string;
    sourceUrl: string;
  }): Promise<DiscoveredDatasetRecord> {
    const nowIso = new Date().toISOString();
    const existing = this.store.datasets[meta.datasetId];
    const jurisdiction = detectJurisdictionFromMetadata(`${meta.title} ${meta.ministryOrDepartment}`);
    const apiKey = process.env.DATA_GOV_IN_API_KEY?.trim() || '';
    const apiBaseUrl = resolveSafeDataGovBaseUrl(process.env.DATA_GOV_IN_API_BASE_URL);
    const apiEndpoint = meta.resourceId ? `${apiBaseUrl}/resource/${meta.resourceId}` : null;

    let accessStatus: DatasetAccessStatus = 'format_unusable';
    let failureReason: string | null = null;
    let sampleFields: string[] = [];
    let rows: Array<Record<string, any>> = [];
    let recordsImported = existing?.recordsImported || 0;
    let lastSuccessfulSyncDate = existing?.lastSuccessfulSyncDate || null;

    if (!apiEndpoint || !meta.resourceId) {
      accessStatus = 'format_unusable';
      failureReason = 'Dataset catalog entry has no REST Resource ID exposed.';
    } else if (!apiKey) {
      accessStatus = 'requires_authentication';
      failureReason = 'Requires free DATA_GOV_IN_API_KEY from data.gov.in to query api.data.gov.in/resource.';
    } else {
      const testUrl = `${apiEndpoint}?api-key=${encodeURIComponent(apiKey)}&format=json&limit=5&offset=0`;
      const res = await fetchOfficialWithRetry(
        testUrl,
        { headers: { Accept: 'application/json' } },
        { timeoutMs: 9000, maxRetries: 2, retryDelayMs: 500, exponential: true }
      );

      if (!res.ok) {
        accessStatus =
          res.status === 401 || res.status === 403
            ? 'requires_authentication'
            : res.status === 429
              ? 'rate_limited'
              : res.status === 0
                ? 'endpoint_unreachable'
                : 'http_error';
        failureReason =
          res.status === 0
            ? sanitizeSecretText(res.error || 'Endpoint connection failed or timed out.', apiKey)
            : `data.gov.in API returned HTTP ${res.status}.`;
      } else {
        try {
          const json = JSON.parse(res.text);
          const apiErrMsg = String(json?.message || json?.error || '');
          if (json?.status === 'error' || /invalid\s*api\s*key|unauthor/i.test(apiErrMsg)) {
            accessStatus = /key|auth|unauthor/i.test(apiErrMsg) ? 'requires_authentication' : 'http_error';
            failureReason = sanitizeSecretText(apiErrMsg || 'data.gov.in returned error envelope.', apiKey);
          } else {
            rows = Array.isArray(json?.records) ? json.records : [];
            if (rows.length > 0 && typeof rows[0] === 'object' && rows[0] !== null) {
              sampleFields = Object.keys(rows[0]);
            } else if (Array.isArray(json?.field)) {
              sampleFields = json.field.map((f: any) => String(f.id || f.name || ''));
            }
            if (rows.length === 0) {
              accessStatus = 'format_unusable';
              failureReason = 'Resource returned 0 sample records; waiting for publisher records.';
            } else {
              accessStatus = 'accessible';
              lastSuccessfulSyncDate = nowIso;
            }
          }
        } catch {
          accessStatus = 'format_unusable';
          failureReason = 'Endpoint returned non-JSON or malformed payload.';
        }
      }
    }

    const { relevanceScore, classification, inferredCategory } = scoreAndClassifyDataset({
      title: meta.title,
      description: meta.description,
      fields: sampleFields,
      resourceId: meta.resourceId
    });

    let integrationStatus: DatasetIntegrationStatus = 'pending_approval';
    if (existing?.integrationStatus === 'rejected') {
      integrationStatus = 'rejected';
    } else if (accessStatus === 'requires_authentication') {
      integrationStatus = 'awaiting_auth';
    } else if (accessStatus !== 'accessible') {
      integrationStatus = 'failed';
    } else if (classification === 'statistical_reference') {
      integrationStatus = 'statistical_reference_only';
    } else if (classification === 'scheme_catalog' && relevanceScore >= 60) {
      // Safe auto-integration of validated scheme-catalog dataset (never statistical data!)
      const candidates = mapRowsToSchemeCandidates({
        rows,
        resourceId: meta.resourceId!,
        sourceName: `OGD India (${meta.title})`,
        sourceUrl: meta.sourceUrl,
        licenseInfo: meta.licenseInfo,
        defaultStateOrUt: jurisdiction.stateOrUt,
        defaultLevel: jurisdiction.level
      });

      if (candidates.length > 0) {
        const ingestRes = verificationEngine.ingestExternalCandidates(candidates);
        recordsImported += ingestRes.newSchemesQueued + ingestRes.mergedReferences;
        integrationStatus = 'integrated';
      } else {
        integrationStatus = 'statistical_reference_only';
        failureReason =
          'Resource is live and accessible, but rows contain statistical/program summary columns rather than individual citizen eligibility schemas.';
      }
    }

    return {
      datasetId: meta.datasetId,
      resourceId: meta.resourceId,
      datasetName: meta.title,
      description: meta.description,
      ministryOrDepartment: meta.ministryOrDepartment,
      governmentLevel: jurisdiction.level,
      stateOrUt: jurisdiction.stateOrUt,
      category: inferredCategory,
      sourcePortal: 'data.gov.in',
      sourceUrl: meta.sourceUrl,
      apiEndpoint,
      availableFormats: meta.formats,
      lastUpdatedDate: meta.lastUpdatedDate,
      updateFrequency: meta.updateFrequency,
      accessType: meta.resourceId ? 'authenticated_api' : 'downloadable_dataset',
      licenseInfo: meta.licenseInfo,
      apiAvailable: Boolean(meta.resourceId),
      requiresAuthentication: Boolean(meta.resourceId),
      accessStatus,
      classification,
      relevanceScore,
      integrationStatus,
      failureReason,
      recordsSampled: rows.length,
      recordsImported,
      isNewlyDiscovered: !existing,
      discoveredAt: existing?.discoveredAt || nowIso,
      lastCheckedDate: nowIso,
      lastSuccessfulSyncDate,
      reviewedBy: existing?.reviewedBy || null,
      reviewedAt: existing?.reviewedAt || null,
      reviewNotes: existing?.reviewNotes || null
    };
  }

  /**
   * Probes authorized partner platforms (myScheme, API Setu), Central Ministry portals,
   * and all 36 State/UT official portals without bypassing auth or scraping restricted pages.
   */
  private async discoverAuthoritativePortals(): Promise<DiscoveredDatasetRecord[]> {
    const nowIso = new Date().toISOString();
    const targets: Array<{
      datasetId: string;
      datasetName: string;
      description: string;
      ministryOrDepartment: string;
      governmentLevel: GovernmentLevel;
      stateOrUt: string;
      category: string;
      sourcePortal: DiscoveredDatasetRecord['sourcePortal'];
      sourceUrl: string;
      apiEndpoint: string | null;
      requiresAuth: boolean;
      isAuthConfigured: boolean;
      missingAuthReason: string | null;
      licenseInfo: string;
    }> = [];

    // 1. myScheme Partner Platform
    const hasMyScheme = Boolean(process.env.MYSCHEME_API_KEY && process.env.MYSCHEME_API_BASE_URL);
    targets.push({
      datasetId: 'portal-myscheme-national',
      datasetName: 'myScheme National Scheme Discovery API & Catalogue',
      description:
        'Official MeitY / NeGD national citizen scheme catalogue. Partner API integration activates once authorized via docs.myscheme.in; unrestricted HTML scraping is disabled.',
      ministryOrDepartment: 'Ministry of Electronics & Information Technology (NeGD)',
      governmentLevel: 'Central',
      stateOrUt: 'All India',
      category: 'National Scheme Registry',
      sourcePortal: 'myScheme',
      sourceUrl: 'https://www.myscheme.gov.in/',
      apiEndpoint: 'https://docs.myscheme.in/',
      requiresAuth: true,
      isAuthConfigured: hasMyScheme,
      missingAuthReason: hasMyScheme
        ? null
        : 'Requires official partner API approval (MYSCHEME_API_KEY & MYSCHEME_API_BASE_URL per docs.myscheme.in).',
      licenseInfo: 'myScheme Official Terms of Service (Partner API required for automated extraction)'
    });

    // 2. API Setu Platform
    const hasApiSetu = Boolean(process.env.APISETU_CLIENT_ID && process.env.APISETU_API_KEY);
    targets.push({
      datasetId: 'portal-api-setu-directory',
      datasetName: 'API Setu Government Verification & Scheme API Directory',
      description:
        'MeitY Open API gateway for DigiLocker, income/caste credential verification, and welfare agency APIs.',
      ministryOrDepartment: 'Ministry of Electronics & Information Technology (NeGD)',
      governmentLevel: 'Central',
      stateOrUt: 'All India',
      category: 'National Verification & Open API Gateway',
      sourcePortal: 'API Setu',
      sourceUrl: 'https://apisetu.gov.in/',
      apiEndpoint: 'https://apisetu.gov.in/',
      requiresAuth: true,
      isAuthConfigured: hasApiSetu,
      missingAuthReason: hasApiSetu
        ? null
        : 'Requires organizational onboarding credentials (APISETU_CLIENT_ID & APISETU_API_KEY).',
      licenseInfo: 'API Setu Partner Agreement (Open API Platform - MeitY)'
    });

    // 3. Central Ministry Portals
    for (const cm of CENTRAL_MINISTRY_PORTAL_TARGETS) {
      targets.push({
        datasetId: cm.id,
        datasetName: cm.title,
        description: cm.description,
        ministryOrDepartment: cm.ministry,
        governmentLevel: 'Central',
        stateOrUt: 'All India',
        category: cm.category,
        sourcePortal: 'Central Ministry',
        sourceUrl: cm.portalUrl,
        apiEndpoint: null,
        requiresAuth: false,
        isAuthConfigured: true,
        missingAuthReason: 'Official government web portal verified; structured bulk open API not publicly listed.',
        licenseInfo: 'Official Government of India Portal (Source Verification Only)'
      });
    }

    // 4. All 28 States & 8 Union Territories Portals
    for (const jur of INITIAL_36_STATE_UT_COVERAGE) {
      targets.push({
        datasetId: `portal-jurisdiction-${jur.code.toLowerCase()}`,
        datasetName: `${jur.name} — ${jur.authorizedSourceName}`,
        description: jur.notes,
        ministryOrDepartment: `${jur.name} Government Welfare & e-Governance Dept`,
        governmentLevel: jur.type,
        stateOrUt: jur.name,
        category: `${jur.type} Citizen Welfare Portal`,
        sourcePortal: 'State/UT Portal',
        sourceUrl: jur.officialPortalUrl,
        apiEndpoint: null,
        requiresAuth: true,
        isAuthConfigured: false,
        missingAuthReason:
          'Official State/UT portal indexed; structured scheme JSON API awaiting state open-data feed or OGD dataset publication.',
        licenseInfo: `${jur.name} Government Portal Policy`
      });
    }

    const results: DiscoveredDatasetRecord[] = [];
    const batchSize = 18;

    for (let i = 0; i < targets.length; i += batchSize) {
      const batch = targets.slice(i, i + batchSize);
      const batchRes = await Promise.all(
        batch.map(async (t): Promise<DiscoveredDatasetRecord> => {
          const existing = this.store.datasets[t.datasetId];
          const cachedTs = this.store.metadataCacheTimestamps[t.datasetId] || 0;
          const withinCache = existing && Date.now() - cachedTs < CACHE_TTL_MS;

          if (withinCache && existing) {
            return existing;
          }

          let probe = await fetchOfficialWithRetry(
            t.sourceUrl,
            { method: 'HEAD' },
            { timeoutMs: 3500, maxRetries: 0 }
          );
          if (probe.status === 403 || probe.status === 404 || probe.status === 405 || probe.status === 501) {
            probe = await fetchOfficialWithRetry(
              t.sourceUrl,
              { method: 'GET' },
              { timeoutMs: 3500, maxRetries: 0 }
            );
          }

          let accessStatus: DatasetAccessStatus = 'accessible';
          let failureReason: string | null = t.missingAuthReason;

          if (!probe.ok) {
            accessStatus =
              probe.status === 401 || probe.status === 403
                ? 'requires_authentication'
                : probe.status === 429
                  ? 'rate_limited'
                  : probe.status === 0
                    ? 'endpoint_unreachable'
                    : 'http_error';
            failureReason =
              probe.status === 0
                ? `${probe.error || 'Portal timed out from cloud host'}${t.missingAuthReason ? ` · ${t.missingAuthReason}` : ''}`
                : `Portal returned HTTP ${probe.status}${t.missingAuthReason ? ` · ${t.missingAuthReason}` : ''}`;
          } else if (t.requiresAuth && !t.isAuthConfigured) {
            accessStatus = 'requires_authentication';
          }

          let integrationStatus: DatasetIntegrationStatus = 'pending_approval';
          if (existing?.integrationStatus === 'rejected') {
            integrationStatus = 'rejected';
          } else if (existing?.integrationStatus === 'integrated' && probe.ok) {
            integrationStatus = 'integrated';
          } else if (t.sourcePortal === 'Central Ministry' && probe.ok) {
            integrationStatus = 'integrated';
          } else if (t.requiresAuth && !t.isAuthConfigured) {
            integrationStatus = 'awaiting_auth';
          } else if (!probe.ok) {
            integrationStatus = 'failed';
          }

          this.store.metadataCacheTimestamps[t.datasetId] = Date.now();

          return {
            datasetId: t.datasetId,
            resourceId: null,
            datasetName: t.datasetName,
            description: t.description,
            ministryOrDepartment: t.ministryOrDepartment,
            governmentLevel: t.governmentLevel,
            stateOrUt: t.stateOrUt,
            category: t.category,
            sourcePortal: t.sourcePortal,
            sourceUrl: t.sourceUrl,
            apiEndpoint: t.apiEndpoint,
            availableFormats: t.apiEndpoint ? ['REST_API', 'HTML_PORTAL'] : ['HTML_PORTAL'],
            lastUpdatedDate: probe.ok ? nowIso : existing?.lastUpdatedDate || null,
            updateFrequency: 'Portal-maintained',
            accessType: t.apiEndpoint ? 'authenticated_api' : 'portal_directory',
            licenseInfo: t.licenseInfo,
            apiAvailable: Boolean(t.apiEndpoint),
            requiresAuthentication: t.requiresAuth,
            accessStatus,
            classification: 'official_portal',
            relevanceScore: t.sourcePortal === 'myScheme' || t.sourcePortal === 'Central Ministry' ? 92 : 80,
            integrationStatus,
            failureReason,
            recordsSampled: 0,
            recordsImported: existing?.recordsImported || 0,
            isNewlyDiscovered: !existing,
            discoveredAt: existing?.discoveredAt || nowIso,
            lastCheckedDate: nowIso,
            lastSuccessfulSyncDate: probe.ok ? nowIso : existing?.lastSuccessfulSyncDate || null,
            reviewedBy: existing?.reviewedBy || null,
            reviewedAt: existing?.reviewedAt || null,
            reviewNotes: existing?.reviewNotes || null
          };
        })
      );
      results.push(...batchRes);
    }

    return results;
  }

  /**
   * Runs the full Automated Government Dataset Discovery pipeline:
   * - Queries data.gov.in open catalog + tests accessibility
   * - Evaluates myScheme, API Setu, Central Ministries, and all 36 State/UT portals
   * - Registers metadata in Supabase & local store
   * - Safely deduplicates & integrates validated scheme catalogs
   */
  public async runDiscovery(options: {
    scheduleTier?: 'daily' | 'weekly' | 'monthly' | 'manual';
    forceRefresh?: boolean;
  } = {}): Promise<DiscoveryRunSummary> {
    if (this.isRunning && this.store.recentRuns.length > 0) {
      return this.store.recentRuns[0];
    }

    this.isRunning = true;
    const startedAt = new Date().toISOString();
    const tier = options.scheduleTier || 'manual';
    const notes: string[] = [];

    if (options.forceRefresh) {
      this.store.metadataCacheTimestamps = {};
    }

    try {
      const [ogdRecords, portalRecords] = await Promise.all([
        this.discoverFromDataGovInCatalog(notes),
        this.discoverAuthoritativePortals()
      ]);

      const allFound = [...ogdRecords, ...portalRecords];
      let newlyDiscoveredCount = 0;

      // Ensure connectivity-test commodity resource is never persisted as a welfare dataset
      delete this.store.datasets[`ogd-${CONNECTIVITY_TEST_RESOURCE_ID}`];

      for (const rec of allFound) {
        if (rec.isNewlyDiscovered) newlyDiscoveredCount++;
        this.store.datasets[rec.datasetId] = rec;
      }

      const allStored = Object.values(this.store.datasets);
      const relevantCount = allStored.filter((d) => d.relevanceScore >= 50).length;
      const integratedCount = allStored.filter((d) => d.integrationStatus === 'integrated').length;
      const pendingCount = allStored.filter((d) => d.integrationStatus === 'pending_approval').length;
      const authRequiredCount = allStored.filter((d) => d.integrationStatus === 'awaiting_auth').length;
      const failedCount = allStored.filter((d) => d.integrationStatus === 'failed').length;

      const summary: DiscoveryRunSummary = {
        runId: `disc-${Date.now()}`,
        scheduleTier: tier,
        startedAt,
        completedAt: new Date().toISOString(),
        totalDiscovered: allStored.length,
        relevantCount,
        newlyDiscoveredCount,
        integratedCount,
        pendingCount,
        authRequiredCount,
        failedCount,
        notes:
          notes.length > 0
            ? notes.join(' ')
            : `Scanned data.gov.in OGD catalogue, myScheme, API Setu, Central Ministry portals, and all 36 State/UT portals (${tier} cycle).`
      };

      this.store.recentRuns = [summary, ...this.store.recentRuns].slice(0, 25);
      this.persistStore();
      await this.syncRegistryToSupabase(allFound, summary);

      return summary;
    } finally {
      this.isRunning = false;
    }
  }

  /**
   * Admin action: Approve, Reject, or Re-test/Sync an individual discovered dataset.
   */
  public async reviewDatasetIntegration(params: {
    datasetId: string;
    decision: 'approve' | 'reject' | 'sync_now';
    reviewedBy: string;
    notes?: string;
  }): Promise<{ ok: boolean; message: string; dataset?: DiscoveredDatasetRecord }> {
    const existing = this.store.datasets[params.datasetId];
    if (!existing) {
      return { ok: false, message: 'Discovered dataset record not found.' };
    }

    const nowIso = new Date().toISOString();

    if (params.decision === 'reject') {
      const updated: DiscoveredDatasetRecord = {
        ...existing,
        integrationStatus: 'rejected',
        isNewlyDiscovered: false,
        reviewedBy: params.reviewedBy,
        reviewedAt: nowIso,
        reviewNotes: params.notes || 'Rejected by administrator'
      };
      this.store.datasets[params.datasetId] = updated;
      this.persistStore();
      return { ok: true, message: `Marked "${updated.datasetName}" as rejected.`, dataset: updated };
    }

    if (params.decision === 'sync_now' && existing.sourcePortal === 'data.gov.in' && existing.resourceId) {
      const retested = await this.testAndEvaluateOgdResource({
        datasetId: existing.datasetId,
        resourceId: existing.resourceId,
        title: existing.datasetName,
        description: existing.description,
        ministryOrDepartment: existing.ministryOrDepartment,
        formats: existing.availableFormats,
        lastUpdatedDate: existing.lastUpdatedDate,
        updateFrequency: existing.updateFrequency,
        licenseInfo: existing.licenseInfo,
        sourceUrl: existing.sourceUrl
      });
      this.store.datasets[params.datasetId] = retested;
      this.persistStore();
      return {
        ok: true,
        message: `Re-tested "${retested.datasetName}": ${retested.accessStatus} (${retested.integrationStatus}).`,
        dataset: retested
      };
    }

    // Approve action
    if (existing.classification === 'statistical_reference') {
      const updated: DiscoveredDatasetRecord = {
        ...existing,
        integrationStatus: 'statistical_reference_only',
        isNewlyDiscovered: false,
        reviewedBy: params.reviewedBy,
        reviewedAt: nowIso,
        reviewNotes:
          params.notes || 'Kept as statistical reference only to protect verified scheme eligibility records.'
      };
      this.store.datasets[params.datasetId] = updated;
      this.persistStore();
      return {
        ok: true,
        message: `"${updated.datasetName}" contains statistical aggregate data only and will not overwrite scheme eligibility rules.`,
        dataset: updated
      };
    }

    if (existing.requiresAuthentication && existing.accessStatus === 'requires_authentication') {
      const updated: DiscoveredDatasetRecord = {
        ...existing,
        integrationStatus: 'awaiting_auth',
        isNewlyDiscovered: false,
        reviewedBy: params.reviewedBy,
        reviewedAt: nowIso,
        reviewNotes: params.notes || 'Approved for activation once official API key/credentials are configured.'
      };
      this.store.datasets[params.datasetId] = updated;
      this.persistStore();
      return {
        ok: true,
        message: `Approved "${updated.datasetName}" (remains Awaiting Authorization until required API credentials are configured).`,
        dataset: updated
      };
    }

    const updated: DiscoveredDatasetRecord = {
      ...existing,
      integrationStatus: 'integrated',
      isNewlyDiscovered: false,
      lastSuccessfulSyncDate: nowIso,
      reviewedBy: params.reviewedBy,
      reviewedAt: nowIso,
      reviewNotes: params.notes || 'Approved by administrator'
    };
    this.store.datasets[params.datasetId] = updated;
    this.persistStore();
    return {
      ok: true,
      message: `Approved and integrated "${updated.datasetName}".`,
      dataset: updated
    };
  }

  public getDashboardPayload(): DatasetDiscoveryPayload {
    const datasets = Object.values(this.store.datasets).sort((a, b) => {
      if (b.relevanceScore !== a.relevanceScore) return b.relevanceScore - a.relevanceScore;
      return a.datasetName.localeCompare(b.datasetName);
    });

    const stateMap = new Map<string, { total: number; integrated: number; pendingAuth: number }>();
    const deptMap = new Map<string, { total: number; integrated: number }>();

    for (const d of datasets) {
      const stKey = d.stateOrUt || 'All India';
      const stPrev = stateMap.get(stKey) || { total: 0, integrated: 0, pendingAuth: 0 };
      stPrev.total++;
      if (d.integrationStatus === 'integrated') stPrev.integrated++;
      if (d.integrationStatus === 'awaiting_auth') stPrev.pendingAuth++;
      stateMap.set(stKey, stPrev);

      const deptKey = d.ministryOrDepartment || 'Unassigned';
      const dPrev = deptMap.get(deptKey) || { total: 0, integrated: 0 };
      dPrev.total++;
      if (d.integrationStatus === 'integrated') dPrev.integrated++;
      deptMap.set(deptKey, dPrev);
    }

    const syncTimestamps = datasets
      .map((d) => d.lastSuccessfulSyncDate)
      .filter((t): t is string => Boolean(t))
      .sort()
      .reverse();

    return {
      summary: {
        totalDiscovered: datasets.length,
        relevantDatasets: datasets.filter((d) => d.relevanceScore >= 50).length,
        successfullyIntegrated: datasets.filter((d) => d.integrationStatus === 'integrated').length,
        pendingIntegrations: datasets.filter((d) => d.integrationStatus === 'pending_approval').length,
        failedApiConnections: datasets.filter((d) => d.integrationStatus === 'failed').length,
        requiringAuthentication: datasets.filter((d) => d.integrationStatus === 'awaiting_auth').length,
        newlyDiscovered: datasets.filter((d) => d.isNewlyDiscovered).length,
        statisticalReferenceCount: datasets.filter((d) => d.classification === 'statistical_reference').length,
        lastDiscoveryRun: this.store.recentRuns[0]?.completedAt || null,
        lastSynchronization: syncTimestamps[0] || null,
        nextScheduledRuns: this.computeNextScheduledRuns()
      },
      datasets,
      stateCoverage: Array.from(stateMap.entries())
        .map(([stateOrUt, vals]) => ({ stateOrUt, ...vals }))
        .sort((a, b) => b.total - a.total || a.stateOrUt.localeCompare(b.stateOrUt)),
      departmentCoverage: Array.from(deptMap.entries())
        .map(([department, vals]) => ({ department, ...vals }))
        .sort((a, b) => b.total - a.total)
        .slice(0, 14),
      recentRuns: this.store.recentRuns.slice(0, 12)
    };
  }
}

export const datasetDiscoveryEngine = new DatasetDiscoveryEngine();
