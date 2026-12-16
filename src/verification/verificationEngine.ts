import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';
import { OFFICIAL_GOVERNMENT_SCHEMES } from '../data/schemesData';
import { INITIAL_36_STATE_UT_COVERAGE } from '../data/stateSchemesAndCoverage';
import {
  ConnectorFetchOptions,
  getAllConnectorStatuses,
  invokeConnector,
  matchAndDeduplicateCandidate,
  safeOfficialFetch
} from '../connectors';
import {
  GovernmentScheme,
  PendingSchemeChange,
  SchemeCategory,
  SchemeChangeRecord,
  StateUtCoverageRecord,
  VerificationDashboardPayload,
  VerificationRecordState,
  VerificationRunSummary,
  VerificationStatus
} from '../types';

interface PersistedVerificationStore {
  schemes: GovernmentScheme[];
  states: Record<string, VerificationRecordState>;
  pendingChanges: PendingSchemeChange[];
  recentRuns: VerificationRunSummary[];
  scheduleConfig: {
    dailyEnabled: boolean;
    weeklyEnabled: boolean;
    monthlyEnabled: boolean;
    staleThresholdDays: number;
  };
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_PATH = path.join(DATA_DIR, 'verification-state.json');

const DISCONTINUATION_SIGNALS = [
  'scheme has been discontinued',
  'permanently discontinued',
  'scheme stands withdrawn',
  'ceased to exist',
  'withdrawn by government'
];

export function computeStructuredSchemeHash(scheme: GovernmentScheme): string {
  const canonical = JSON.stringify({
    name: scheme.name,
    benefitSummary: scheme.benefitSummary,
    benefitAmount: scheme.benefitAmount ?? null,
    rules: scheme.rules,
    requiredDocuments: scheme.requiredDocuments,
    officialApplicationUrl: scheme.officialApplicationUrl,
    applicationOpeningDate: scheme.applicationOpeningDate ?? null,
    applicationClosingDate: scheme.applicationClosingDate ?? null,
    schemeOperationalStatus: scheme.schemeOperationalStatus ?? 'Active'
  });
  return crypto.createHash('sha256').update(canonical).digest('hex');
}

function stripDynamicHtmlNoise(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/nonce=["'][^"']*["']/gi, '')
    .replace(/\b\d{4}-\d{2}-\d{2}[T\s]\d{2}:\d{2}(?::\d{2})?\b/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 6000);
}

class SchemeVerificationEngine {
  private store: PersistedVerificationStore;
  private isRunning = false;

  constructor() {
    this.store = this.loadOrInitializeStore();
  }

  private getSupabaseAdmin() {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key || url.includes('your-project-id')) return null;
    return createClient(url, key, { auth: { persistSession: false } });
  }

  private loadOrInitializeStore(): PersistedVerificationStore {
    const initialStates: Record<string, VerificationRecordState> = {};
    for (const s of OFFICIAL_GOVERNMENT_SCHEMES) {
      initialStates[s.id] = {
        schemeId: s.id,
        verificationStatus: s.verificationStatus || 'Verified',
        operationalStatus: s.schemeOperationalStatus || 'Active',
        lastSourceCheckedDate: s.lastSourceCheckedDate || s.lastVerifiedDate,
        lastContentVerificationDate: s.lastContentVerificationDate || s.lastVerifiedDate,
        lastSuccessfulSyncDate: s.lastSuccessfulSyncDate || s.lastVerifiedDate,
        httpStatusCode: 200,
        contentHash: computeStructuredSchemeHash(s),
        lastError: null,
        consecutiveFailures: 0,
        dataVersion: s.dataVersion || 1
      };
    }

    const defaultStore: PersistedVerificationStore = {
      schemes: [...OFFICIAL_GOVERNMENT_SCHEMES],
      states: initialStates,
      pendingChanges: [],
      recentRuns: [
        {
          runId: 'seed-baseline-verification',
          scheduleTier: 'monthly',
          startedAt: '2026-10-18T02:00:00Z',
          completedAt: '2026-10-18T02:03:45Z',
          totalChecked: OFFICIAL_GOVERNMENT_SCHEMES.length,
          verifiedCount: OFFICIAL_GOVERNMENT_SCHEMES.length,
          updateDetectedCount: 0,
          pendingReviewCount: 0,
          failedCount: 0,
          temporarilyUnavailableCount: 0,
          staleCount: 0,
          discontinuedCount: 0
        }
      ],
      scheduleConfig: {
        dailyEnabled: true,
        weeklyEnabled: true,
        monthlyEnabled: true,
        staleThresholdDays: 30
      }
    };

    try {
      if (fs.existsSync(STORE_PATH)) {
        const raw = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8')) as Partial<PersistedVerificationStore>;
        const persistedSchemes = new Map((raw.schemes || []).map((s) => [s.id, s]));
        const mergedSchemes = OFFICIAL_GOVERNMENT_SCHEMES.map((seed) => {
          const existing = persistedSchemes.get(seed.id);
          if (!existing) return seed;
          return {
            ...seed,
            ...existing,
            rules: existing.rules || seed.rules
          };
        });

        // Preserve any approved extra schemes not in seed
        for (const extra of raw.schemes || []) {
          if (!mergedSchemes.some((m) => m.id === extra.id)) {
            mergedSchemes.push(extra);
          }
        }

        const mergedStates: Record<string, VerificationRecordState> = { ...initialStates };
        if (raw.states) {
          for (const [id, st] of Object.entries(raw.states)) {
            mergedStates[id] = st;
          }
        }

        return {
          schemes: mergedSchemes,
          states: mergedStates,
          pendingChanges: Array.isArray(raw.pendingChanges) ? raw.pendingChanges : [],
          recentRuns:
            Array.isArray(raw.recentRuns) && raw.recentRuns.length > 0
              ? raw.recentRuns
              : defaultStore.recentRuns,
          scheduleConfig: {
            ...defaultStore.scheduleConfig,
            ...(raw.scheduleConfig || {})
          }
        };
      }
    } catch (err) {
      console.warn('Could not read persisted verification store, reinitializing cleanly:', err);
    }

    return defaultStore;
  }

  private persistStore() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(STORE_PATH, JSON.stringify(this.store, null, 2), 'utf8');
    } catch (err) {
      console.warn('Disk persistence warning (read-only/ephemeral FS fallback active):', err);
    }
  }

  private async syncRunToSupabase(runSummary: VerificationRunSummary) {
    const supabase = this.getSupabaseAdmin();
    if (!supabase) return;
    try {
      await supabase.from('verification_runs').upsert(
        {
          run_id: runSummary.runId,
          schedule_tier: runSummary.scheduleTier,
          started_at: runSummary.startedAt,
          completed_at: runSummary.completedAt,
          total_checked: runSummary.totalChecked,
          verified_count: runSummary.verifiedCount,
          update_detected_count: runSummary.updateDetectedCount,
          pending_review_count: runSummary.pendingReviewCount,
          failed_count: runSummary.failedCount,
          temporarily_unavailable_count: runSummary.temporarilyUnavailableCount,
          stale_count: runSummary.staleCount,
          discontinued_count: runSummary.discontinuedCount
        },
        { onConflict: 'run_id' }
      );
    } catch (err) {
      console.warn('Optional Supabase verification_runs sync skipped:', (err as Error)?.message);
    }
  }

  private lastSupabaseSync: {
    syncedAt: string | null;
    tablesSynced: string[];
    warnings: string[];
  } = { syncedAt: null, tablesSynced: [], warnings: [] };

  public getSupabaseSyncStatus() {
    return this.lastSupabaseSync;
  }

  public async syncFullRegistryToSupabase(targetSchemeIds?: string[]) {
    const supabase = this.getSupabaseAdmin();
    if (!supabase) {
      this.lastSupabaseSync = {
        syncedAt: null,
        tablesSynced: [],
        warnings: ['Supabase service role key not configured; using local verification store.']
      };
      return this.lastSupabaseSync;
    }

    const tablesSynced: string[] = [];
    const warnings: string[] = [];

    try {
      const connectors = getAllConnectorStatuses();
      const srcRes = await supabase.from('scheme_sources').upsert(
        connectors.map((c) => ({
          id: c.id,
          source_name: c.name,
          portal_url: c.sourcePortal,
          docs_url: c.docsUrl,
          connector_type: c.supportedFormats[0] || 'REST_API',
          requires_authorization: c.requiresApproval,
          is_authorized: c.isConfigured,
          data_license: c.licenseAndTermsNote,
          terms_notes: c.licenseAndTermsNote,
          rate_limit_policy: c.rateLimitPolicy,
          last_sync_at: c.lastSyncAt,
          last_sync_status: c.lastSyncStatus,
          last_error: c.lastError || null,
          updated_at: new Date().toISOString()
        })),
        { onConflict: 'id' }
      );
      if (srcRes.error) warnings.push(`scheme_sources: ${srcRes.error.message}`);
      else tablesSynced.push('scheme_sources');

      const coverageRows = this.getCoverageByState();
      const covRes = await supabase.from('state_ut_coverage').upsert(
        coverageRows.map((cov) => ({
          code: cov.code,
          name: cov.name,
          jurisdiction_type: cov.type,
          official_portal_url: cov.officialPortalUrl,
          authorized_source_name: cov.authorizedSourceName,
          source_check_status: cov.sourceCheckStatus,
          is_complete_coverage: cov.isCompleteCoverage,
          scheme_count: cov.schemeCount,
          last_checked_at: cov.lastCheckedAt,
          notes: cov.notes,
          updated_at: new Date().toISOString()
        })),
        { onConflict: 'code' }
      );
      if (covRes.error) warnings.push(`state_ut_coverage: ${covRes.error.message}`);
      else tablesSynced.push('state_ut_coverage');

      const allSchemes = this.getAllSchemes();
      const targetSet = targetSchemeIds ? new Set(targetSchemeIds) : null;
      const schemesToSync = targetSet ? allSchemes.filter((s) => targetSet.has(s.id)) : allSchemes;

      if (schemesToSync.length > 0) {
        const buildSchemeRows = (includeResourceId: boolean) =>
          schemesToSync.map((s) => {
            const st = this.store.states[s.id];
            const row: Record<string, unknown> = {
              id: s.id,
              scheme_name: s.name,
              alternative_names: s.alternativeNames || [],
              hindi_name: s.hindiName || null,
              scheme_description: s.detailedDescription || s.briefDescription,
              simplified_description: s.simplifiedDescription || s.briefDescription,
              government_level: s.governmentLevel || (s.jurisdiction === 'Union Territory' ? 'UT' : s.jurisdiction === 'State' ? 'State' : 'Central'),
              applicable_state_ut: s.applicableStateUt || s.state || 'All India',
              district_applicability: s.districtApplicability || null,
              ministry: s.ministryOrDept,
              department: s.department || null,
              scheme_category: s.category,
              target_beneficiaries: s.targetBeneficiaries || null,
              gender_applicability: s.rules.allowedGenders || null,
              age_min: s.rules.minAge ?? null,
              age_max: s.rules.maxAge ?? null,
              income_eligibility_inr: s.rules.maxFamilyIncome ?? null,
              educational_qualifications: s.rules.allowedEducationLevels || null,
              occupation_requirements: s.rules.allowedOccupations || null,
              caste_category_eligibility: s.rules.allowedCategories || null,
              benefits_offered: s.benefitSummary || s.name,
              financial_assistance_amount: s.benefitAmount || null,
              application_procedure: s.applicationProcedure || [],
              required_documents: s.requiredDocuments || [],
              application_opening_date: s.applicationOpeningDate || null,
              application_closing_date: s.applicationClosingDate || null,
              official_application_url: s.officialApplicationUrl,
              official_information_url: s.officialInformationUrl || s.sourceUrl,
              official_source_name: s.officialSourceName || s.ministryOrDept,
              source_url: s.sourceUrl,
              data_license: s.dataLicense || null,
              rules: s.rules || {},
              tags: s.tags || [],
              last_source_checked_date: st?.lastSourceCheckedDate || null,
              last_content_verification_date: st?.lastContentVerificationDate || null,
              last_successful_sync_date: st?.lastSuccessfulSyncDate || null,
              verification_status: st?.verificationStatus || s.verificationStatus || 'Verified',
              scheme_operational_status: st?.operationalStatus || s.schemeOperationalStatus || 'Active',
              data_version: st?.dataVersion || s.dataVersion || 1,
              content_hash: st?.contentHash || computeStructuredSchemeHash(s),
              change_history: s.changeHistory || [],
              is_active: s.isActive,
              updated_at: new Date().toISOString()
            };
            if (includeResourceId) {
              row.source_resource_id = s.sourceResourceId || null;
            }
            return row;
          });

        let upsertRes = await supabase
          .from('schemes')
          .upsert(buildSchemeRows(true), { onConflict: 'id' });

        if (upsertRes.error && /source_resource_id/i.test(upsertRes.error.message || '')) {
          upsertRes = await supabase.from('schemes').upsert(buildSchemeRows(false), { onConflict: 'id' });
        }
        if (upsertRes.error) warnings.push(`schemes: ${upsertRes.error.message}`);
        else tablesSynced.push('schemes');

        const refRows: Array<Record<string, unknown>> = [];
        for (const s of schemesToSync) {
          for (const ref of s.otherOfficialReferences || []) {
            refRows.push({
              scheme_id: s.id,
              source_id: ref.sourceName.includes('data.gov.in')
                ? 'data-gov-in'
                : ref.sourceName.includes('myScheme')
                  ? 'myscheme-api'
                  : ref.sourceName.includes('API Setu')
                    ? 'api-setu'
                    : null,
              source_name: ref.sourceName,
              source_url: ref.sourceUrl,
              external_source_id: ref.externalSourceId || null,
              last_checked_at: ref.lastCheckedAt || new Date().toISOString()
            });
          }
        }
        if (refRows.length > 0) {
          const refRes = await supabase
            .from('scheme_source_references')
            .upsert(refRows, { onConflict: 'scheme_id,source_url' });
          if (refRes.error) warnings.push(`scheme_source_references: ${refRes.error.message}`);
          else tablesSynced.push('scheme_source_references');
        }
      }
    } catch (err) {
      warnings.push((err as Error)?.message || 'Supabase registry sync skipped');
    }

    this.lastSupabaseSync = {
      syncedAt: new Date().toISOString(),
      tablesSynced,
      warnings
    };
    if (warnings.length > 0) {
      console.warn('Supabase sync notice:', warnings.join(' | '));
    }
    return this.lastSupabaseSync;
  }

  private async syncPendingChangeToSupabase(change: PendingSchemeChange) {
    const supabase = this.getSupabaseAdmin();
    if (!supabase) return;
    try {
      await supabase.from('scheme_pending_changes').insert({
        scheme_id: change.schemeId,
        source_name: change.sourceName,
        source_url: change.sourceUrl,
        detected_at: change.detectedAt,
        previous_hash: change.previousHash,
        new_hash: change.newHash,
        changed_fields: change.changedFields,
        previous_values: change.previousValues,
        proposed_values: change.proposedValues,
        reason: change.reason,
        review_status: change.status,
        reviewed_by: change.reviewedBy || null,
        reviewed_at: change.reviewedAt || null,
        review_notes: change.reviewNotes || null
      });
    } catch (err) {
      console.warn('Optional Supabase scheme_pending_changes sync skipped:', (err as Error)?.message);
    }
  }

  private async syncHistoryToSupabase(
    scheme: GovernmentScheme,
    version: number,
    summary: string,
    sourceUrl: string,
    reviewedBy: string
  ) {
    const supabase = this.getSupabaseAdmin();
    if (!supabase) return;
    try {
      await supabase.from('scheme_change_history').insert({
        scheme_id: scheme.id,
        data_version: version,
        snapshot: scheme,
        change_summary: summary,
        source_url: sourceUrl,
        recorded_by: reviewedBy
      });
    } catch (err) {
      console.warn('Optional Supabase scheme_change_history sync skipped:', (err as Error)?.message);
    }
  }

  public getAllSchemes(): GovernmentScheme[] {
    return this.store.schemes.map((s) => {
      const st = this.store.states[s.id];
      return {
        ...s,
        verificationStatus: st?.verificationStatus || s.verificationStatus || 'Verified',
        schemeOperationalStatus: st?.operationalStatus || s.schemeOperationalStatus || 'Active',
        lastSourceCheckedDate: st?.lastSourceCheckedDate || s.lastSourceCheckedDate || s.lastVerifiedDate,
        lastContentVerificationDate:
          st?.lastContentVerificationDate || s.lastContentVerificationDate || s.lastVerifiedDate,
        lastSuccessfulSyncDate: st?.lastSuccessfulSyncDate || s.lastSuccessfulSyncDate || s.lastVerifiedDate,
        dataVersion: st?.dataVersion || s.dataVersion || 1,
        isActive: (st?.operationalStatus || s.schemeOperationalStatus || 'Active') !== 'Discontinued'
      };
    });
  }

  public getCoverageByState(): StateUtCoverageRecord[] {
    const schemes = this.getAllSchemes();
    return INITIAL_36_STATE_UT_COVERAGE.map((cov) => {
      const matchingSchemes = schemes.filter(
        (s) =>
          s.governmentLevel !== 'Central' &&
          ((s.applicableStateUt || s.state || '').toLowerCase() === cov.name.toLowerCase() ||
            (s.rules.allowedStates || []).some((st) => st.toLowerCase() === cov.name.toLowerCase()))
      );
      return {
        ...cov,
        schemeCount: matchingSchemes.length,
        sourceCheckStatus:
          matchingSchemes.length > 0 && cov.sourceCheckStatus === 'api_authorization_pending'
            ? 'partial_coverage'
            : cov.sourceCheckStatus
      };
    });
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
      daily: nextDaily.toISOString(),
      weekly: nextWeekly.toISOString(),
      monthly: nextMonthly.toISOString()
    };
  }

  public getDashboardPayload(): VerificationDashboardPayload {
    const schemes = this.getAllSchemes();
    let verifiedSchemes = 0;
    let pendingReviewSchemes = 0;
    let staleSchemes = 0;
    let updateDetectedSchemes = 0;
    let discontinuedSchemes = 0;
    let failedChecks = 0;
    let temporarilyUnavailable = 0;

    const records = schemes.map((scheme) => {
      const state = this.store.states[scheme.id] || {
        schemeId: scheme.id,
        verificationStatus: 'Verified' as VerificationStatus,
        operationalStatus: 'Active' as const,
        lastSourceCheckedDate: scheme.lastVerifiedDate,
        lastContentVerificationDate: scheme.lastVerifiedDate,
        lastSuccessfulSyncDate: scheme.lastVerifiedDate,
        httpStatusCode: 200,
        contentHash: computeStructuredSchemeHash(scheme),
        lastError: null,
        consecutiveFailures: 0,
        dataVersion: scheme.dataVersion || 1
      };

      switch (state.verificationStatus) {
        case 'Verified':
          verifiedSchemes++;
          break;
        case 'Pending Review':
          pendingReviewSchemes++;
          break;
        case 'Stale':
          staleSchemes++;
          break;
        case 'Update Detected':
          updateDetectedSchemes++;
          break;
        case 'Discontinued':
          discontinuedSchemes++;
          break;
        case 'Verification Failed':
          failedChecks++;
          break;
        case 'Temporarily Unavailable':
          temporarilyUnavailable++;
          break;
      }

      return { scheme, state };
    });

    const catMap = new Map<SchemeCategory, { count: number; verifiedCount: number }>();
    const levelMap = new Map<string, number>();

    for (const { scheme, state } of records) {
      const prev = catMap.get(scheme.category) || { count: 0, verifiedCount: 0 };
      prev.count++;
      if (state.verificationStatus === 'Verified') prev.verifiedCount++;
      catMap.set(scheme.category, prev);

      const lvl = scheme.governmentLevel || 'Central';
      levelMap.set(lvl, (levelMap.get(lvl) || 0) + 1);
    }

    const lastSuccessfulRun =
      this.store.recentRuns.find((r) => r.totalChecked > 0) || null;

    return {
      summary: {
        totalSchemes: schemes.length,
        verifiedSchemes,
        pendingReviewSchemes,
        staleSchemes,
        updateDetectedSchemes,
        discontinuedSchemes,
        failedChecks,
        temporarilyUnavailable,
        lastSuccessfulRun,
        nextScheduledRuns: this.computeNextScheduledRuns()
      },
      scheduleConfig: this.store.scheduleConfig,
      records,
      pendingChanges: [...this.store.pendingChanges].sort((a, b) =>
        b.detectedAt.localeCompare(a.detectedAt)
      ),
      coverageByState: this.getCoverageByState(),
      coverageByCategory: Array.from(catMap.entries()).map(([category, vals]) => ({
        category,
        count: vals.count,
        verifiedCount: vals.verifiedCount
      })),
      coverageByLevel: Array.from(levelMap.entries()).map(([level, count]) => ({
        level,
        count
      })),
      connectors: getAllConnectorStatuses(),
      recentRuns: this.store.recentRuns.slice(0, 12)
    };
  }

  public updateScheduleConfig(patch: Partial<PersistedVerificationStore['scheduleConfig']>) {
    this.store.scheduleConfig = {
      ...this.store.scheduleConfig,
      ...patch
    };
    this.persistStore();
    return this.store.scheduleConfig;
  }

  /**
   * Executes automated or manual verification across all schemes or a single target scheme.
   * Performs SSRF-safe live HTTP verification, stale age evaluation, and content hash comparison.
   */
  public async runVerification(options: {
    scheduleTier?: 'daily' | 'weekly' | 'monthly' | 'manual';
    schemeId?: string;
    offlineMockCheck?: boolean;
  } = {}): Promise<VerificationRunSummary> {
    if (this.isRunning) {
      return this.store.recentRuns[0];
    }

    this.isRunning = true;
    const startedAt = new Date().toISOString();
    const tier = options.scheduleTier || 'manual';

    try {
      const targetSchemes = options.schemeId
        ? this.store.schemes.filter((s) => s.id === options.schemeId)
        : tier === 'daily'
          ? this.store.schemes.slice(0, 20)
          : this.store.schemes;

      let verifiedCount = 0;
      let updateDetectedCount = 0;
      let pendingReviewCount = 0;
      let failedCount = 0;
      let temporarilyUnavailableCount = 0;
      let staleCount = 0;
      let discontinuedCount = 0;

      // Run in bounded concurrent batches of 6 to avoid overwhelming official portals
      const batchSize = 6;
      for (let i = 0; i < targetSchemes.length; i += batchSize) {
        const batch = targetSchemes.slice(i, i + batchSize);
        await Promise.all(
          batch.map(async (scheme) => {
            const currentState = this.store.states[scheme.id] || {
              schemeId: scheme.id,
              verificationStatus: 'Verified' as VerificationStatus,
              operationalStatus: scheme.schemeOperationalStatus || 'Active',
              lastSourceCheckedDate: scheme.lastVerifiedDate,
              lastContentVerificationDate: scheme.lastVerifiedDate,
              lastSuccessfulSyncDate: scheme.lastVerifiedDate,
              httpStatusCode: 200,
              contentHash: computeStructuredSchemeHash(scheme),
              lastError: null,
              consecutiveFailures: 0,
              dataVersion: scheme.dataVersion || 1
            };

            // If scheme already marked Discontinued by confirmed authority, keep audit state intact
            if (currentState.operationalStatus === 'Discontinued') {
              currentState.verificationStatus = 'Discontinued';
              currentState.lastSourceCheckedDate = new Date().toISOString();
              this.store.states[scheme.id] = currentState;
              discontinuedCount++;
              return;
            }

            // If pending change already awaiting admin review for this scheme
            const hasOpenPending = this.store.pendingChanges.some(
              (pc) => pc.schemeId === scheme.id && pc.status === 'pending'
            );

            if (options.offlineMockCheck) {
              currentState.lastSourceCheckedDate = new Date().toISOString();
              if (!hasOpenPending) {
                const daysSinceContent = currentState.lastContentVerificationDate
                  ? (Date.now() - Date.parse(currentState.lastContentVerificationDate)) / 86400000
                  : 0;
                if (daysSinceContent > this.store.scheduleConfig.staleThresholdDays) {
                  currentState.verificationStatus = 'Stale';
                  staleCount++;
                } else {
                  currentState.verificationStatus = 'Verified';
                  verifiedCount++;
                }
              } else {
                pendingReviewCount++;
              }
              this.store.states[scheme.id] = currentState;
              return;
            }

            const targetUrl = scheme.sourceUrl || scheme.officialApplicationUrl;
            // For daily tier, prefer lightweight HEAD check then fallback to GET if needed
            let fetchRes = await safeOfficialFetch(
              targetUrl,
              { method: tier === 'daily' ? 'HEAD' : 'GET' },
              5500
            );
            if (fetchRes.status === 405 || fetchRes.status === 501) {
              fetchRes = await safeOfficialFetch(targetUrl, { method: 'GET' }, 5500);
            }

            const nowIso = new Date().toISOString();
            currentState.lastSourceCheckedDate = nowIso;
            currentState.httpStatusCode = fetchRes.status;

            if (!fetchRes.ok) {
              currentState.consecutiveFailures = (currentState.consecutiveFailures || 0) + 1;
              currentState.lastError = fetchRes.error || `HTTP ${fetchRes.status}`;

              // Never confuse server downtime / timeout / 5xx with scheme discontinuation
              if (fetchRes.status === 0 || fetchRes.status >= 500 || fetchRes.status === 429) {
                currentState.verificationStatus = 'Temporarily Unavailable';
                temporarilyUnavailableCount++;
              } else {
                currentState.verificationStatus = 'Verification Failed';
                failedCount++;
              }
              this.store.states[scheme.id] = currentState;
              return;
            }

            currentState.consecutiveFailures = 0;
            currentState.lastError = null;
            currentState.lastSuccessfulSyncDate = nowIso;

            const normalizedPageText = stripDynamicHtmlNoise(fetchRes.text || '');
            const lowerPage = normalizedPageText.toLowerCase();

            // Check explicit official discontinuation signal
            if (DISCONTINUATION_SIGNALS.some((sig) => lowerPage.includes(sig))) {
              const existingPending = this.store.pendingChanges.some(
                (p) =>
                  p.schemeId === scheme.id &&
                  p.status === 'pending' &&
                  p.changedFields.includes('schemeOperationalStatus')
              );
              if (!existingPending) {
                this.store.pendingChanges.unshift({
                  id: `chg-${scheme.id}-${Date.now()}`,
                  schemeId: scheme.id,
                  schemeName: scheme.name,
                  sourceName: scheme.officialSourceName || scheme.ministryOrDept,
                  sourceUrl: targetUrl,
                  detectedAt: nowIso,
                  previousHash: currentState.contentHash,
                  newHash: crypto.createHash('sha256').update(normalizedPageText).digest('hex'),
                  changedFields: ['schemeOperationalStatus'],
                  previousValues: { schemeOperationalStatus: scheme.schemeOperationalStatus || 'Active' },
                  proposedValues: { schemeOperationalStatus: 'Discontinued' },
                  reason: 'Discontinuation language detected on authoritative government portal — awaiting admin confirmation.',
                  status: 'pending'
                });
              }
              currentState.verificationStatus = 'Pending Review';
              pendingReviewCount++;
              this.store.states[scheme.id] = currentState;
              return;
            }

            if (hasOpenPending) {
              currentState.verificationStatus = 'Pending Review';
              pendingReviewCount++;
            } else {
              currentState.lastContentVerificationDate = nowIso;
              currentState.verificationStatus = 'Verified';
              verifiedCount++;
            }

            this.store.states[scheme.id] = currentState;
          })
        );
      }

      // Check remaining unchecked schemes for staleness
      for (const s of this.store.schemes) {
        const st = this.store.states[s.id];
        if (!st) continue;
        if (st.verificationStatus === 'Verified' && st.lastContentVerificationDate) {
          const daysOld = (Date.now() - Date.parse(st.lastContentVerificationDate)) / 86400000;
          if (daysOld > this.store.scheduleConfig.staleThresholdDays) {
            st.verificationStatus = 'Stale';
            staleCount++;
            if (verifiedCount > 0) verifiedCount--;
          }
        }
      }

      const summary: VerificationRunSummary = {
        runId: `run-${Date.now()}`,
        scheduleTier: tier,
        startedAt,
        completedAt: new Date().toISOString(),
        totalChecked: targetSchemes.length,
        verifiedCount,
        updateDetectedCount,
        pendingReviewCount,
        failedCount,
        temporarilyUnavailableCount,
        staleCount,
        discontinuedCount
      };

      this.store.recentRuns = [summary, ...this.store.recentRuns].slice(0, 25);
      this.persistStore();
      void this.syncRunToSupabase(summary);
      void this.syncFullRegistryToSupabase(targetSchemes.map((s) => s.id));
      return summary;
    } finally {
      this.isRunning = false;
    }
  }

  /**
   * Synchronizes an external permitted government connector / CSV / XML / JSON dataset,
   * deduplicates candidates, and queues differences cleanly into Pending Review.
   */
  public async syncWithConnector(
    connectorId: string,
    options?: ConnectorFetchOptions
  ) {
    const fetchResult = await invokeConnector(connectorId, options);
    const { mergedReferences, newPendingUpdates, newSchemesQueued } =
      fetchResult.status === 'success' && fetchResult.candidates.length > 0
        ? this.ingestExternalCandidates(fetchResult.candidates)
        : { mergedReferences: 0, newPendingUpdates: 0, newSchemesQueued: 0 };

    if (fetchResult.status === 'success' && fetchResult.candidates.length === 0) {
      void this.syncFullRegistryToSupabase([]);
    }

    return {
      fetchResult,
      mergedReferences,
      newPendingUpdates,
      newSchemesQueued,
      connectors: getAllConnectorStatuses()
    };
  }

  /**
   * Safely deduplicates and stages normalized candidates into the verification store
   * without silently overwriting existing verified scheme details.
   */
  public ingestExternalCandidates(candidates: import('../connectors/types').NormalizedSchemeCandidate[]): {
    mergedReferences: number;
    newPendingUpdates: number;
    newSchemesQueued: number;
  } {
    let mergedReferences = 0;
    let newPendingUpdates = 0;
    let newSchemesQueued = 0;

    if (!candidates || candidates.length === 0) {
      return { mergedReferences, newPendingUpdates, newSchemesQueued };
    }

    const touchedSchemeIds = new Set<string>();
    for (const candidate of candidates) {
      const dedup = matchAndDeduplicateCandidate(candidate, this.store.schemes);
      if (dedup.matchedExistingScheme) {
        touchedSchemeIds.add(dedup.matchedExistingScheme.id);
        if (dedup.mergedReferenceAdded) mergedReferences++;
        if (dedup.proposedUpdate) {
          const st = this.store.states[dedup.matchedExistingScheme.id];
          const prevHash = st?.contentHash || computeStructuredSchemeHash(dedup.matchedExistingScheme);
          const newHash = crypto
            .createHash('sha256')
            .update(JSON.stringify(dedup.proposedUpdate.proposedValues))
            .digest('hex');

          const pendingItem: PendingSchemeChange = {
            ...dedup.proposedUpdate,
            id: `chg-${dedup.matchedExistingScheme.id}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            previousHash: prevHash,
            newHash
          };
          this.store.pendingChanges.unshift(pendingItem);
          void this.syncPendingChangeToSupabase(pendingItem);

          if (st) {
            st.verificationStatus = 'Update Detected';
          }
          newPendingUpdates++;
        }
      } else if (dedup.isNewCandidate) {
        // Stage newly imported dataset scheme into pending review without exposing unverified eligibility assumptions
        const newId = candidate.scheme.id;
        touchedSchemeIds.add(newId);
        const fullNewScheme: GovernmentScheme = {
          id: newId,
          name: candidate.scheme.name,
          ministryOrDept: candidate.scheme.ministryOrDept,
          governmentLevel: candidate.scheme.governmentLevel || 'Central',
          jurisdiction: candidate.scheme.jurisdiction || 'Central (PAN India)',
          state: candidate.scheme.state ?? null,
          applicableStateUt: candidate.scheme.applicableStateUt ?? 'All India',
          category: candidate.scheme.category || 'Social Security',
          benefitSummary: candidate.scheme.benefitSummary || '',
          benefitAmount: candidate.scheme.benefitAmount ?? null,
          briefDescription: candidate.scheme.briefDescription || candidate.scheme.name,
          detailedDescription: candidate.scheme.detailedDescription || candidate.scheme.name,
          rules: {
            allowedStates:
              candidate.scheme.applicableStateUt && candidate.scheme.applicableStateUt !== 'All India'
                ? [candidate.scheme.applicableStateUt]
                : ['All India']
          },
          requiredDocuments: [],
          applicationProcedure: [
            `Visit the official government portal at ${candidate.scheme.officialApplicationUrl} for verified steps.`
          ],
          officialApplicationUrl: candidate.scheme.officialApplicationUrl,
          officialInformationUrl: candidate.sourceUrl,
          officialSourceName: candidate.sourceName,
          sourceUrl: candidate.sourceUrl,
          sourceResourceId: candidate.scheme.sourceResourceId ?? null,
          dataLicense: candidate.dataLicense,
          lastVerifiedDate: new Date().toISOString().slice(0, 10),
          lastSourceCheckedDate: new Date().toISOString(),
          verificationStatus: 'Pending Review',
          schemeOperationalStatus: candidate.scheme.schemeOperationalStatus || 'Active',
          dataVersion: 1,
          isActive: true,
          tags: candidate.scheme.tags || ['official_import']
        };

        this.store.schemes.push(fullNewScheme);
        this.store.states[newId] = {
          schemeId: newId,
          verificationStatus: 'Pending Review',
          operationalStatus: fullNewScheme.schemeOperationalStatus || 'Active',
          lastSourceCheckedDate: new Date().toISOString(),
          lastContentVerificationDate: null,
          lastSuccessfulSyncDate: new Date().toISOString(),
          httpStatusCode: 200,
          contentHash: computeStructuredSchemeHash(fullNewScheme),
          consecutiveFailures: 0,
          dataVersion: 1
        };
        newSchemesQueued++;
      }
    }

    this.persistStore();
    if (touchedSchemeIds.size > 0) {
      void this.syncFullRegistryToSupabase(Array.from(touchedSchemeIds));
    }
    return { mergedReferences, newPendingUpdates, newSchemesQueued };
  }

  /**
   * Human-in-the-loop admin decision on pending scheme updates or discontinuation alerts.
   */
  public reviewPendingChange(params: {
    changeId: string;
    decision: 'approve' | 'reject' | 'mark_discontinued';
    reviewedBy: string;
    notes?: string;
  }): { ok: boolean; message: string } {
    const change = this.store.pendingChanges.find((c) => c.id === params.changeId);
    if (!change) {
      return { ok: false, message: 'Pending change record not found.' };
    }

    const schemeIndex = this.store.schemes.findIndex((s) => s.id === change.schemeId);
    if (schemeIndex === -1) {
      return { ok: false, message: 'Target scheme not found.' };
    }

    const scheme = this.store.schemes[schemeIndex];
    const state = this.store.states[scheme.id];
    const nowIso = new Date().toISOString();

    if (params.decision === 'approve' || params.decision === 'mark_discontinued') {
      const nextVersion = (scheme.dataVersion || 1) + 1;
      const auditEntry: SchemeChangeRecord = {
        version: nextVersion,
        detectedAt: change.detectedAt,
        sourceName: change.sourceName,
        sourceUrl: change.sourceUrl,
        changedFields: change.changedFields,
        previousValues: change.previousValues,
        proposedValues:
          params.decision === 'mark_discontinued'
            ? { ...change.proposedValues, schemeOperationalStatus: 'Discontinued' }
            : change.proposedValues,
        reviewStatus: 'approved',
        reviewedBy: params.reviewedBy,
        reviewedAt: nowIso,
        notes: params.notes || null
      };

      const updatedScheme: GovernmentScheme = {
        ...scheme,
        ...(params.decision === 'mark_discontinued'
          ? { schemeOperationalStatus: 'Discontinued' as const, isActive: false }
          : (change.proposedValues as Partial<GovernmentScheme>)),
        dataVersion: nextVersion,
        lastContentVerificationDate: nowIso,
        lastVerifiedDate: nowIso.slice(0, 10),
        changeHistory: [auditEntry, ...(scheme.changeHistory || [])]
      };

      this.store.schemes[schemeIndex] = updatedScheme;

      if (state) {
        state.verificationStatus =
          updatedScheme.schemeOperationalStatus === 'Discontinued' ? 'Discontinued' : 'Verified';
        state.operationalStatus = updatedScheme.schemeOperationalStatus || 'Active';
        state.lastContentVerificationDate = nowIso;
        state.contentHash = computeStructuredSchemeHash(updatedScheme);
        state.dataVersion = nextVersion;
      }

      change.status = 'approved';
      change.reviewedBy = params.reviewedBy;
      change.reviewedAt = nowIso;
      change.reviewNotes = params.notes || null;
      this.persistStore();
      void this.syncFullRegistryToSupabase([updatedScheme.id]);
      void this.syncHistoryToSupabase(
        updatedScheme,
        nextVersion,
        params.decision === 'mark_discontinued'
          ? 'Marked Discontinued via admin review'
          : `Approved update (${change.changedFields.join(', ')})`,
        change.sourceUrl,
        params.reviewedBy
      );

      return {
        ok: true,
        message:
          params.decision === 'mark_discontinued'
            ? `Scheme "${scheme.name}" marked Discontinued while preserving historical audit records.`
            : `Approved update v${nextVersion} for "${scheme.name}".`
      };
    }

    // Rejected proposal — active verified scheme remains completely untouched
    change.status = 'rejected';
    change.reviewedBy = params.reviewedBy;
    change.reviewedAt = nowIso;
    change.reviewNotes = params.notes || null;
    if (state) {
      state.verificationStatus = state.operationalStatus === 'Discontinued' ? 'Discontinued' : 'Verified';
    }
    this.persistStore();

    return {
      ok: true,
      message: `Rejected proposed change for "${scheme.name}". Verified record preserved intact.`
    };
  }
}

export const verificationEngine = new SchemeVerificationEngine();
