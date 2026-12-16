import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ArrowLeft,
  RefreshCw,
  ShieldCheck,
  AlertTriangle,
  Clock,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Lock,
  Unlock,
  Upload,
  Play,
  SlidersHorizontal,
  Search,
  Database,
  Globe
} from 'lucide-react';
import {
  DatasetDiscoveryPayload,
  DatasetIntegrationStatus,
  GovernmentScheme,
  LanguageCode,
  VerificationDashboardPayload,
  VerificationStatus
} from '../types';
import { auth } from '../firebase';
import { getLocalizedSchemeCategory } from '../i18n/languages';

interface VerificationDashboardProps {
  currentLanguage: LanguageCode;
  onBack: () => void;
  onSelectScheme?: (scheme: GovernmentScheme) => void;
  onSchemesUpdated?: () => void;
}

type DashboardTab = 'records' | 'reviews' | 'coverage' | 'discovery' | 'connectors';

const SAMPLE_OFFICIAL_CSV = `scheme_name,ministry,government_level,state,category,benefit_summary,benefit_amount,official_url,source_url,source_name,license
"Pradhan Mantri Mudra Yojana (PMMY)","Ministry of Finance","Central","All India","MSME & Business","Collateral-free institutional micro-credit up to Rs. 20 Lakhs under Shishu, Kishore, Tarun and Tarun Plus categories for non-farm income-generating micro enterprises.","Up to Rs. 20 Lakhs loan","https://www.mudra.org.in/","https://www.myscheme.gov.in/","Open Government Data Platform (data.gov.in)","Government Open Data License - India (GODL)"`;

function getVerificationStatusStyles(status: VerificationStatus): string {
  switch (status) {
    case 'Verified':
      return 'text-emerald-800 bg-emerald-50 border-emerald-200';
    case 'Pending Review':
    case 'Update Detected':
      return 'text-amber-900 bg-amber-50 border-amber-200';
    case 'Stale':
    case 'Temporarily Unavailable':
      return 'text-slate-700 bg-slate-100 border-slate-300';
    case 'Verification Failed':
    case 'Discontinued':
      return 'text-rose-800 bg-rose-50 border-rose-200';
    default:
      return 'text-slate-700 bg-slate-100 border-slate-200';
  }
}

function formatDateShort(iso?: string | null): string {
  if (!iso) return 'Not yet checked';
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return iso;
  return new Date(ts).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short'
  });
}

function getDiscoveryIntegrationStyles(status: DatasetIntegrationStatus): string {
  switch (status) {
    case 'integrated':
      return 'text-emerald-800 bg-emerald-50 border-emerald-200';
    case 'pending_approval':
    case 'awaiting_auth':
      return 'text-amber-900 bg-amber-50 border-amber-200';
    case 'statistical_reference_only':
      return 'text-slate-700 bg-slate-100 border-slate-300';
    case 'failed':
    case 'rejected':
      return 'text-rose-800 bg-rose-50 border-rose-200';
    default:
      return 'text-slate-700 bg-slate-100 border-slate-200';
  }
}

export const VerificationDashboard: React.FC<VerificationDashboardProps> = ({
  currentLanguage,
  onBack,
  onSelectScheme,
  onSchemesUpdated
}) => {
  const [payload, setPayload] = useState<VerificationDashboardPayload | null>(null);
  const [discoveryPayload, setDiscoveryPayload] = useState<DatasetDiscoveryPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<DashboardTab>('records');

  // Admin auth state (held strictly in React memory, never web storage)
  const [requiresFirstTimeSetup, setRequiresFirstTimeSetup] = useState(false);
  const [adminToken, setAdminToken] = useState<string>('');
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [actionBusy, setActionBusy] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Filters for Records tab
  const [recordSearch, setRecordSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [levelFilter, setLevelFilter] = useState<string>('ALL');

  // Filters for Coverage tab
  const [coverageSearch, setCoverageSearch] = useState('');
  const [coverageTypeFilter, setCoverageTypeFilter] = useState<'ALL' | 'State' | 'UT'>('ALL');

  // Filters for Dataset Discovery tab
  const [discoverySearch, setDiscoverySearch] = useState('');
  const [discoveryPortalFilter, setDiscoveryPortalFilter] = useState<string>('ALL');
  const [discoveryStatusFilter, setDiscoveryStatusFilter] = useState<string>('ALL');

  // Permitted dataset import form
  const [importFormat, setImportFormat] = useState<'csv' | 'xml' | 'json'>('csv');
  const [importPayload, setImportPayload] = useState('');

  const getEffectiveBearerToken = useCallback(async (): Promise<string | null> => {
    if (adminToken) return adminToken;
    try {
      const currentUser = auth?.currentUser;
      if (currentUser) {
        return await currentUser.getIdToken();
      }
    } catch {
      // Ignore Firebase ID token lookup failure
    }
    return null;
  }, [adminToken]);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [dashRes, authRes, discRes] = await Promise.all([
        fetch('/api/verification/dashboard'),
        fetch('/api/admin/auth/status'),
        fetch('/api/discovery/dashboard')
      ]);
      if (!dashRes.ok) throw new Error('Unable to load verification dashboard.');
      const dashJson = (await dashRes.json()) as VerificationDashboardPayload;
      setPayload(dashJson);

      if (authRes.ok) {
        const authJson = await authRes.json();
        setRequiresFirstTimeSetup(Boolean(authJson.requiresFirstTimeSetup));
      }
      if (discRes.ok) {
        const discJson = (await discRes.json()) as DatasetDiscoveryPayload;
        setDiscoveryPayload(discJson);
      }
    } catch (err: any) {
      setLoadError(err?.message || 'Failed to load verification telemetry.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchDashboard();
  }, [fetchDashboard]);

  const handleAdminAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthMessage(null);
    if (passcodeInput.trim().length < 8) {
      setAuthMessage('Please enter a passcode of at least 8 characters.');
      return;
    }

    setActionBusy(true);
    try {
      const endpoint = requiresFirstTimeSetup ? '/api/admin/auth/claim' : '/api/admin/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput.trim() })
      });
      const json = await res.json();
      if (!res.ok) {
        setAuthMessage(json.error || 'Authentication failed.');
        return;
      }
      setAdminToken(json.token);
      setRequiresFirstTimeSetup(false);
      setPasscodeInput('');
      setAuthMessage('Admin session unlocked in memory for this visit.');
    } catch {
      setAuthMessage('Network error while authenticating admin session.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleAdminLogout = () => {
    setAdminToken('');
    setAuthMessage('Admin session locked.');
  };

  const runVerificationBatch = async (
    scheduleTier: 'daily' | 'weekly' | 'monthly' | 'manual',
    schemeId?: string
  ) => {
    const token = await getEffectiveBearerToken();
    if (!token) {
      setActionNotice('Sign in as Admin below to run live source checks or approve updates.');
      return;
    }
    setActionBusy(true);
    setActionNotice(null);
    try {
      const res = await fetch('/api/verification/run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ scheduleTier, schemeId })
      });
      const json = await res.json();
      if (!res.ok) {
        setActionNotice(json.error || 'Verification request rejected.');
        return;
      }
      setPayload(json.dashboard);
      setActionNotice(
        `Checked ${json.summary.totalChecked} official sources: ${json.summary.verifiedCount} verified, ${json.summary.temporarilyUnavailableCount} temporarily unavailable, ${json.summary.failedCount} failed.`
      );
      onSchemesUpdated?.();
    } catch {
      setActionNotice('Network error during verification check.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleReviewChange = async (
    changeId: string,
    decision: 'approve' | 'reject' | 'mark_discontinued'
  ) => {
    const token = await getEffectiveBearerToken();
    if (!token) {
      setActionNotice('Admin authorization required to review pending changes.');
      return;
    }
    setActionBusy(true);
    setActionNotice(null);
    try {
      const res = await fetch('/api/verification/review', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ changeId, decision })
      });
      const json = await res.json();
      if (!res.ok) {
        setActionNotice(json.error || 'Unable to process review decision.');
        return;
      }
      setPayload(json.dashboard);
      setActionNotice(json.message);
      onSchemesUpdated?.();
    } catch {
      setActionNotice('Network error while submitting review decision.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleToggleSchedule = async (
    key: 'dailyEnabled' | 'weeklyEnabled' | 'monthlyEnabled',
    nextVal: boolean
  ) => {
    const token = await getEffectiveBearerToken();
    if (!token) {
      setActionNotice('Admin authorization required to modify verification schedule.');
      return;
    }
    setActionBusy(true);
    try {
      const res = await fetch('/api/verification/schedule', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ [key]: nextVal })
      });
      const json = await res.json();
      if (res.ok && json.dashboard) {
        setPayload(json.dashboard);
        setActionNotice('Verification schedule configuration updated.');
      } else {
        setActionNotice(json.error || 'Could not update schedule.');
      }
    } catch {
      setActionNotice('Network error while updating schedule.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleTriggerConnectorSync = async (
    connectorId: string,
    options?: { rawPayload?: string; format?: 'csv' | 'xml' | 'json' }
  ) => {
    const token = await getEffectiveBearerToken();
    if (!token) {
      setActionNotice('Admin authorization required to trigger connector synchronization.');
      return;
    }
    setActionBusy(true);
    setActionNotice(null);
    try {
      const res = await fetch('/api/connectors/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ connectorId, ...options })
      });
      const json = await res.json();
      if (!res.ok) {
        setActionNotice(json.error || 'Connector sync failed.');
        return;
      }
      setPayload(json.dashboard);
      const fr = json.fetchResult;
      if (fr?.status === 'awaiting_authorization') {
        setActionNotice(`${connectorId}: ${fr.message}`);
      } else {
        setActionNotice(
          `${connectorId}: fetched ${fr?.recordsFetched ?? 0}, merged ${json.mergedReferences ?? 0} cross-portal references, staged ${json.newSchemesQueued ?? 0} new & ${json.newPendingUpdates ?? 0} updates into Pending Review.`
        );
      }
      onSchemesUpdated?.();
    } catch {
      setActionNotice('Network error during connector sync.');
    } finally {
      setActionBusy(false);
    }
  };

  const runDatasetDiscovery = async (scheduleTier: 'daily' | 'weekly' | 'monthly' | 'manual') => {
    const token = await getEffectiveBearerToken();
    if (!token) {
      setActionNotice('Admin authorization required to run live automated dataset discovery.');
      return;
    }
    setActionBusy(true);
    setActionNotice(null);
    try {
      const res = await fetch('/api/discovery/run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ scheduleTier, forceRefresh: true })
      });
      const json = await res.json();
      if (!res.ok) {
        setActionNotice(json.error || 'Dataset discovery run failed.');
        return;
      }
      if (json.discovery) setDiscoveryPayload(json.discovery);
      if (json.verificationDashboard) setPayload(json.verificationDashboard);
      setActionNotice(
        `Discovery complete: ${json.summary.totalDiscovered} sources audited (${json.summary.integratedCount} integrated, ${json.summary.authRequiredCount} awaiting auth, ${json.summary.failedCount} unreachable/failed).`
      );
      onSchemesUpdated?.();
    } catch {
      setActionNotice('Network error while executing dataset discovery.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleDatasetDecision = async (
    datasetId: string,
    decision: 'approve' | 'reject' | 'sync_now'
  ) => {
    const token = await getEffectiveBearerToken();
    if (!token) {
      setActionNotice('Admin authorization required to approve, reject, or re-test discovered datasets.');
      return;
    }
    setActionBusy(true);
    setActionNotice(null);
    try {
      const res = await fetch('/api/discovery/decision', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ datasetId, decision })
      });
      const json = await res.json();
      if (!res.ok) {
        setActionNotice(json.error || 'Unable to update dataset status.');
        return;
      }
      if (json.discovery) setDiscoveryPayload(json.discovery);
      setActionNotice(json.message);
      onSchemesUpdated?.();
    } catch {
      setActionNotice('Network error while updating dataset integration status.');
    } finally {
      setActionBusy(false);
    }
  };

  const filteredRecords = useMemo(() => {
    if (!payload) return [];
    const q = recordSearch.trim().toLowerCase();
    return payload.records.filter(({ scheme, state }) => {
      if (statusFilter !== 'ALL' && state.verificationStatus !== statusFilter) return false;
      if (levelFilter !== 'ALL' && (scheme.governmentLevel || 'Central') !== levelFilter) return false;
      if (q) {
        const hitName = scheme.name.toLowerCase().includes(q);
        const hitState = (scheme.applicableStateUt || scheme.state || '').toLowerCase().includes(q);
        const hitCat = scheme.category.toLowerCase().includes(q);
        if (!hitName && !hitState && !hitCat) return false;
      }
      return true;
    });
  }, [payload, recordSearch, statusFilter, levelFilter]);

  const filteredCoverage = useMemo(() => {
    if (!payload) return [];
    const q = coverageSearch.trim().toLowerCase();
    return payload.coverageByState.filter((row) => {
      if (coverageTypeFilter !== 'ALL' && row.type !== coverageTypeFilter) return false;
      if (q && !row.name.toLowerCase().includes(q) && !row.code.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [payload, coverageSearch, coverageTypeFilter]);

  const filteredDatasets = useMemo(() => {
    if (!discoveryPayload) return [];
    const q = discoverySearch.trim().toLowerCase();
    return discoveryPayload.datasets.filter((d) => {
      if (discoveryPortalFilter !== 'ALL' && d.sourcePortal !== discoveryPortalFilter) return false;
      if (discoveryStatusFilter !== 'ALL' && d.integrationStatus !== discoveryStatusFilter) return false;
      if (q) {
        const matchText =
          d.datasetName.toLowerCase().includes(q) ||
          (d.resourceId || '').toLowerCase().includes(q) ||
          d.ministryOrDepartment.toLowerCase().includes(q) ||
          d.stateOrUt.toLowerCase().includes(q);
        if (!matchText) return false;
      }
      return true;
    });
  }, [discoveryPayload, discoverySearch, discoveryPortalFilter, discoveryStatusFilter]);

  const pendingItems = useMemo(
    () => (payload?.pendingChanges || []).filter((c) => c.status === 'pending'),
    [payload]
  );

  if (loading && !payload) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4">
        <div className="h-9 w-64 bg-slate-200 rounded-lg animate-pulse" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-24 bg-white border border-slate-200 rounded-xl" />
          ))}
        </div>
        <div className="h-80 bg-white border border-slate-200 rounded-xl" />
      </div>
    );
  }

  if (loadError || !payload) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <AlertTriangle className="w-10 h-10 text-amber-600 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-[#0F2942]">Unable to Load Verification Monitor</h2>
        <p className="text-sm text-slate-600 mt-1">{loadError || 'No data returned.'}</p>
        <div className="mt-5 flex justify-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[40px] px-4 py-2 border border-slate-300 bg-white text-slate-800 rounded-lg text-xs font-semibold cursor-pointer"
          >
            Back to Home
          </button>
          <button
            type="button"
            onClick={() => void fetchDashboard()}
            className="min-h-[40px] px-4 py-2 bg-[#0F2942] text-white rounded-lg text-xs font-semibold cursor-pointer"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const { summary, scheduleConfig } = payload;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 font-sans">
      {/* Top Breadcrumb & Primary Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-600 hover:text-[#0F2942] cursor-pointer mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Portal</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F2942] tracking-tight">
            Scheme Verification & 36-Jurisdiction Coverage
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Automated source freshness checks, pending-review audit queue, and honest coverage ledger across Central, 28 States, and 8 Union Territories.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={actionBusy}
            onClick={() => void fetchDashboard()}
            className="min-h-[40px] px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 inline-flex items-center space-x-1.5 cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${actionBusy ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            disabled={actionBusy}
            onClick={() => void runVerificationBatch('daily')}
            className="min-h-[40px] px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold text-[#0F2942] inline-flex items-center space-x-1.5 cursor-pointer whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5 text-emerald-700" />
            <span>Run Daily Check</span>
          </button>

          <button
            type="button"
            disabled={actionBusy}
            onClick={() => void runVerificationBatch('manual')}
            className="min-h-[40px] px-4 py-2 bg-[#0F2942] hover:bg-[#163B5E] text-white rounded-lg text-xs font-bold inline-flex items-center space-x-1.5 cursor-pointer whitespace-nowrap"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Run Full Audit</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {actionNotice && (
        <div className="p-3.5 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 flex items-center justify-between gap-3">
          <span>{actionNotice}</span>
          <button
            type="button"
            onClick={() => setActionNotice(null)}
            className="text-slate-500 hover:text-slate-900 font-semibold cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* KPI Summary Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-3.5">
          <div className="text-[11px] text-slate-500 font-medium">Total Schemes</div>
          <div className="text-2xl font-extrabold text-[#0F2942] mt-1 tabular-nums">
            {summary.totalSchemes}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5">
          <div className="text-[11px] text-emerald-800 font-medium">Verified</div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1 tabular-nums">
            {summary.verifiedSchemes}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5">
          <div className="text-[11px] text-amber-800 font-medium">Pending Review</div>
          <div className="text-2xl font-extrabold text-amber-700 mt-1 tabular-nums">
            {summary.pendingReviewSchemes}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5">
          <div className="text-[11px] text-amber-800 font-medium">Update Detected</div>
          <div className="text-2xl font-extrabold text-amber-700 mt-1 tabular-nums">
            {summary.updateDetectedSchemes}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5">
          <div className="text-[11px] text-slate-600 font-medium">Stale</div>
          <div className="text-2xl font-extrabold text-slate-700 mt-1 tabular-nums">
            {summary.staleSchemes}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5">
          <div className="text-[11px] text-rose-800 font-medium">Discontinued</div>
          <div className="text-2xl font-extrabold text-rose-700 mt-1 tabular-nums">
            {summary.discontinuedSchemes}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5">
          <div className="text-[11px] text-rose-800 font-medium">Failed / Unavail.</div>
          <div className="text-2xl font-extrabold text-rose-700 mt-1 tabular-nums">
            {summary.failedChecks + summary.temporarilyUnavailable}
          </div>
        </div>
      </div>

      {/* Automated Schedule & Admin Controls Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-[#0F2942]" />
              <h2 className="text-sm font-bold text-[#0F2942]">Automated Verification Schedule</h2>
            </div>
            <span className="text-xs text-slate-500 tabular-nums">
              Stale threshold: {scheduleConfig.staleThresholdDays} days
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <button
              type="button"
              onClick={() => void handleToggleSchedule('dailyEnabled', !scheduleConfig.dailyEnabled)}
              className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                scheduleConfig.dailyEnabled
                  ? 'bg-emerald-50/60 border-emerald-200 text-emerald-950'
                  : 'bg-slate-50 border-slate-200 text-slate-600'
              }`}
            >
              <div className="flex items-center justify-between font-bold">
                <span>Daily API Check</span>
                <span>{scheduleConfig.dailyEnabled ? 'Enabled' : 'Paused'}</span>
              </div>
              <div className="text-[11px] text-slate-600 mt-1 tabular-nums">
                Next: {formatDateShort(summary.nextScheduledRuns.daily)}
              </div>
            </button>

            <button
              type="button"
              onClick={() => void handleToggleSchedule('weeklyEnabled', !scheduleConfig.weeklyEnabled)}
              className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                scheduleConfig.weeklyEnabled
                  ? 'bg-emerald-50/60 border-emerald-200 text-emerald-950'
                  : 'bg-slate-50 border-slate-200 text-slate-600'
              }`}
            >
              <div className="flex items-center justify-between font-bold">
                <span>Weekly Page Check</span>
                <span>{scheduleConfig.weeklyEnabled ? 'Enabled' : 'Paused'}</span>
              </div>
              <div className="text-[11px] text-slate-600 mt-1 tabular-nums">
                Next: {formatDateShort(summary.nextScheduledRuns.weekly)}
              </div>
            </button>

            <button
              type="button"
              onClick={() => void handleToggleSchedule('monthlyEnabled', !scheduleConfig.monthlyEnabled)}
              className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                scheduleConfig.monthlyEnabled
                  ? 'bg-emerald-50/60 border-emerald-200 text-emerald-950'
                  : 'bg-slate-50 border-slate-200 text-slate-600'
              }`}
            >
              <div className="flex items-center justify-between font-bold">
                <span>Monthly Deep Audit</span>
                <span>{scheduleConfig.monthlyEnabled ? 'Enabled' : 'Paused'}</span>
              </div>
              <div className="text-[11px] text-slate-600 mt-1 tabular-nums">
                Next: {formatDateShort(summary.nextScheduledRuns.monthly)}
              </div>
            </button>
          </div>

          {summary.lastSuccessfulRun && (
            <div className="pt-2 border-t border-slate-100 text-xs text-slate-600 flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
              <span>
                Last run: <strong>{formatDateShort(summary.lastSuccessfulRun.completedAt)}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>Tier: {summary.lastSuccessfulRun.scheduleTier}</span>
              <span aria-hidden="true">·</span>
              <span>Checked: {summary.lastSuccessfulRun.totalChecked}</span>
            </div>
          )}
        </div>

        {/* Admin Authorization Box */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center space-x-2">
              {adminToken ? (
                <Unlock className="w-4 h-4 text-emerald-700" />
              ) : (
                <Lock className="w-4 h-4 text-[#0F2942]" />
              )}
              <h2 className="text-sm font-bold text-[#0F2942]">Reviewer Authorization</h2>
            </div>
            {adminToken && (
              <button
                type="button"
                onClick={handleAdminLogout}
                className="text-xs font-semibold text-rose-700 hover:underline cursor-pointer"
              >
                Lock Session
              </button>
            )}
          </div>

          {adminToken ? (
            <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg p-3">
              Admin reviewer session is active. You can run verification jobs, approve or reject pending updates, and trigger connector syncs.
            </p>
          ) : (
            <form onSubmit={handleAdminAuthSubmit} className="space-y-2.5">
              <p className="text-xs text-slate-600">
                {requiresFirstTimeSetup
                  ? 'First-time setup: enter a new Admin Passcode (min 8 chars) to claim reviewer privileges, or sign in with your authorized Admin Google account.'
                  : 'Enter Admin Passcode or sign in with your authorized Admin Google account to approve scheme edits and trigger syncs.'}
              </p>
              <div className="flex items-center gap-2">
                <input
                  type="password"
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder={requiresFirstTimeSetup ? 'Create admin passcode...' : 'Enter admin passcode...'}
                  className="flex-1 min-h-[38px] px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900"
                />
                <button
                  type="submit"
                  disabled={actionBusy}
                  className="min-h-[38px] px-4 py-1.5 bg-[#0F2942] hover:bg-[#163B5E] text-white rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  {requiresFirstTimeSetup ? 'Claim Admin' : 'Unlock'}
                </button>
              </div>
              {authMessage && <p className="text-[11px] text-amber-800">{authMessage}</p>}
            </form>
          )}
        </div>
      </div>

      {/* Sub-Navigation Segmented Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
        {(
          [
            { id: 'records', label: `Scheme Records (${payload.records.length})` },
            { id: 'reviews', label: `Pending Review Queue (${pendingItems.length})` },
            { id: 'coverage', label: '36 States & UTs Coverage' },
            {
              id: 'discovery',
              label: `Dataset Discovery (${discoveryPayload?.summary.totalDiscovered ?? 0})`
            },
            { id: 'connectors', label: `Data Connectors (${payload.connectors.length})` }
          ] as Array<{ id: DashboardTab; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-[38px] px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
              activeTab === tab.id
                ? 'bg-white text-[#0F2942] shadow-2xs'
                : 'text-slate-600 hover:text-[#0F2942]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Scheme Verification Records */}
      {activeTab === 'records' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
              <input
                type="text"
                value={recordSearch}
                onChange={(e) => setRecordSearch(e.target.value)}
                placeholder="Search schemes, states, or categories..."
                className="w-full min-h-[36px] pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                className="min-h-[36px] px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 cursor-pointer"
              >
                <option value="ALL">All Levels (Central/State/UT)</option>
                <option value="Central">Central</option>
                <option value="State">State</option>
                <option value="UT">Union Territory</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="min-h-[36px] px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 cursor-pointer"
              >
                <option value="ALL">All 7 Verification Statuses</option>
                <option value="Verified">Verified</option>
                <option value="Update Detected">Update Detected</option>
                <option value="Pending Review">Pending Review</option>
                <option value="Verification Failed">Verification Failed</option>
                <option value="Stale">Stale</option>
                <option value="Discontinued">Discontinued</option>
                <option value="Temporarily Unavailable">Temporarily Unavailable</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold">
                  <th className="py-3 px-4">Scheme</th>
                  <th className="py-3 px-4">Jurisdiction</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Verification Status</th>
                  <th className="py-3 px-4">Last Checked</th>
                  <th className="py-3 px-4 text-right">Ver.</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRecords.map(({ scheme, state }) => (
                  <tr key={scheme.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => onSelectScheme?.(scheme)}
                        className="font-semibold text-[#0F2942] hover:text-emerald-800 hover:underline text-left cursor-pointer"
                      >
                        {scheme.name}
                      </button>
                      <div className="text-[11px] text-slate-500 mt-0.5 truncate max-w-xs">
                        {scheme.officialSourceName || scheme.ministryOrDept}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                      {scheme.governmentLevel || 'Central'}
                      {scheme.applicableStateUt && scheme.applicableStateUt !== 'All India'
                        ? ` · ${scheme.applicableStateUt}`
                        : ''}
                    </td>
                    <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                      {getLocalizedSchemeCategory(scheme.category, currentLanguage)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 rounded border text-[11px] font-semibold ${getVerificationStatusStyles(
                          state.verificationStatus
                        )}`}
                      >
                        {state.verificationStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 tabular-nums whitespace-nowrap">
                      {formatDateShort(state.lastSourceCheckedDate)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">
                      v{state.dataVersion}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        disabled={actionBusy}
                        onClick={() => void runVerificationBatch('manual', scheme.id)}
                        className="px-2.5 py-1 border border-slate-300 bg-white hover:bg-slate-100 rounded text-[11px] font-semibold text-[#0F2942] cursor-pointer"
                      >
                        Check
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 2: Pending Review & Diff Queue */}
      {activeTab === 'reviews' && (
        <section className="space-y-4">
          {pendingItems.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
              <CheckCircle2 className="w-9 h-9 text-emerald-700 mx-auto mb-2" />
              <h3 className="text-sm font-bold text-[#0F2942]">No Pending Changes Awaiting Review</h3>
              <p className="text-xs text-slate-600 mt-1 max-w-md mx-auto">
                All detected source modifications or new dataset imports have been reviewed. Trigger a connector sync or run a verification audit to check authoritative portals.
              </p>
            </div>
          ) : (
            pendingItems.map((chg) => (
              <div
                key={chg.id}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-[#0F2942]">
                      {chg.schemeName}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 mt-1 tabular-nums">
                      <span>Source: {chg.sourceName}</span>
                      <span aria-hidden="true">·</span>
                      <span>Detected: {formatDateShort(chg.detectedAt)}</span>
                      <span aria-hidden="true">·</span>
                      <a
                        href={chg.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-emerald-800 hover:underline inline-flex items-center space-x-1"
                      >
                        <span>Official Source</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={() => void handleReviewChange(chg.id, 'reject')}
                      className="min-h-[36px] px-3 py-1.5 border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 rounded-lg text-xs font-semibold inline-flex items-center space-x-1 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5 text-slate-600" />
                      <span>Reject</span>
                    </button>

                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={() => void handleReviewChange(chg.id, 'mark_discontinued')}
                      className="min-h-[36px] px-3 py-1.5 border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-900 rounded-lg text-xs font-semibold cursor-pointer"
                    >
                      Mark Discontinued
                    </button>

                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={() => void handleReviewChange(chg.id, 'approve')}
                      className="min-h-[36px] px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold inline-flex items-center space-x-1 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve Update</span>
                    </button>
                  </div>
                </div>

                <p className="text-xs text-slate-700">{chg.reason}</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                    <div className="font-bold text-slate-600 mb-1">Previous Verified Value</div>
                    <pre className="whitespace-pre-wrap font-mono text-[11px] text-slate-700 overflow-x-auto">
                      {JSON.stringify(chg.previousValues, null, 2)}
                    </pre>
                  </div>
                  <div className="p-3 bg-amber-50/50 border border-amber-200 rounded-lg">
                    <div className="font-bold text-amber-900 mb-1">Proposed Source Value</div>
                    <pre className="whitespace-pre-wrap font-mono text-[11px] text-amber-950 overflow-x-auto">
                      {JSON.stringify(chg.proposedValues, null, 2)}
                    </pre>
                  </div>
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* TAB 3: Honest 36 States & UTs Coverage Matrix */}
      {activeTab === 'coverage' && (
        <section className="space-y-5">
          {/* Category Breakdown Summary */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
            <h2 className="text-sm font-bold text-[#0F2942] mb-3">
              Category & Government Level Breakdown
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 text-xs">
              {payload.coverageByCategory.map((cat) => (
                <div key={cat.category} className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                  <div className="font-semibold text-[#0F2942] truncate">{cat.category}</div>
                  <div className="text-[11px] text-slate-600 mt-0.5 tabular-nums">
                    {cat.count} total · {cat.verifiedCount} verified
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 36 Jurisdictions Table */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-[#0F2942]">
                  All 28 States & 8 Union Territories Coverage Ledger
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Honest audit: Central schemes apply nationwide; state feeds awaiting official API approval remain marked incomplete.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={coverageSearch}
                  onChange={(e) => setCoverageSearch(e.target.value)}
                  placeholder="Filter State or UT..."
                  className="min-h-[36px] px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900"
                />
                <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg border border-slate-200 text-xs">
                  {(['ALL', 'State', 'UT'] as const).map((tOpt) => (
                    <button
                      key={tOpt}
                      type="button"
                      onClick={() => setCoverageTypeFilter(tOpt)}
                      className={`px-2.5 py-1 rounded font-semibold cursor-pointer ${
                        coverageTypeFilter === tOpt
                          ? 'bg-white text-[#0F2942] shadow-2xs'
                          : 'text-slate-600'
                      }`}
                    >
                      {tOpt === 'ALL' ? 'All (36)' : tOpt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold">
                    <th className="py-3 px-4">State / UT</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Verified State Schemes</th>
                    <th className="py-3 px-4">Coverage Status</th>
                    <th className="py-3 px-4">Authorized Source Portal</th>
                    <th className="py-3 px-4">Audit Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCoverage.map((row) => (
                    <tr key={row.code} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-semibold text-[#0F2942] whitespace-nowrap">
                        {row.name} <span className="text-slate-400 font-mono">({row.code})</span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{row.type}</td>
                      <td className="py-3 px-4 font-bold text-[#0F2942] tabular-nums">
                        {row.schemeCount}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded border text-[11px] font-semibold ${
                            row.isCompleteCoverage
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                              : row.sourceCheckStatus === 'seed_verified' ||
                                row.sourceCheckStatus === 'partial_coverage'
                              ? 'bg-amber-50 border-amber-200 text-amber-900'
                              : 'bg-slate-100 border-slate-300 text-slate-700'
                          }`}
                        >
                          {row.isCompleteCoverage
                            ? 'Complete'
                            : row.sourceCheckStatus === 'api_authorization_pending'
                            ? 'Incomplete · API Pending'
                            : 'Partial · Ongoing'}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <a
                          href={row.officialPortalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-emerald-800 hover:underline inline-flex items-center space-x-1"
                        >
                          <span>{row.authorizedSourceName}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      </td>
                      <td className="py-3 px-4 text-slate-600 max-w-md">{row.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* TAB 4: Automated Government Dataset Discovery & Registry */}
      {activeTab === 'discovery' && (
        <section className="space-y-5">
          {/* Header & Action Bar */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <Database className="w-4 h-4 text-[#0F2942]" />
                <h2 className="text-base font-bold text-[#0F2942]">
                  Automated Government Dataset Discovery & Registry
                </h2>
              </div>
              <p className="text-xs text-slate-600">
                Discovers and validates public datasets across data.gov.in (OGD), myScheme, API Setu, Central Ministries, and all 36 States & UTs. Statistical reference files are strictly isolated from scheme eligibility rules.
              </p>
              {discoveryPayload && (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 pt-1 tabular-nums">
                  <span>
                    Last discovery: <strong>{formatDateShort(discoveryPayload.summary.lastDiscoveryRun)}</strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Last sync: <strong>{formatDateShort(discoveryPayload.summary.lastSynchronization)}</strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Schedule: Daily sync · Weekly discovery · Monthly re-evaluation</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => void runDatasetDiscovery('weekly')}
                className="min-h-[40px] px-4 py-2 bg-[#0F2942] hover:bg-[#163B5E] text-white rounded-lg text-xs font-bold inline-flex items-center space-x-1.5 cursor-pointer whitespace-nowrap"
              >
                <Globe className="w-4 h-4 text-emerald-400" />
                <span>Run Live Discovery</span>
              </button>
            </div>
          </div>

          {!discoveryPayload || discoveryPayload.summary.totalDiscovered === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
              <Database className="w-9 h-9 text-slate-400 mx-auto" />
              <h3 className="text-sm font-bold text-[#0F2942]">No Dataset Discovery Audit Run Yet</h3>
              <p className="text-xs text-slate-600 max-w-lg mx-auto">
                Unlock Reviewer Authorization above and run live discovery to scan data.gov.in open datasets, official central ministry portals, and all 36 State/UT registries.
              </p>
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => void runDatasetDiscovery('manual')}
                className="min-h-[40px] px-4 py-2 bg-[#0F2942] text-white rounded-lg text-xs font-bold cursor-pointer"
              >
                Start Initial Discovery Scan
              </button>
            </div>
          ) : (
            <>
              {/* Discovery Metrics Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                <div className="bg-white border border-slate-200 rounded-xl p-3.5">
                  <div className="text-[11px] text-slate-500 font-medium">Total Discovered</div>
                  <div className="text-2xl font-extrabold text-[#0F2942] mt-1 tabular-nums">
                    {discoveryPayload.summary.totalDiscovered}
                  </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5">
                  <div className="text-[11px] text-slate-600 font-medium">Relevant Sources</div>
                  <div className="text-2xl font-extrabold text-[#0F2942] mt-1 tabular-nums">
                    {discoveryPayload.summary.relevantDatasets}
                  </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5">
                  <div className="text-[11px] text-emerald-800 font-medium">Integrated</div>
                  <div className="text-2xl font-extrabold text-emerald-700 mt-1 tabular-nums">
                    {discoveryPayload.summary.successfullyIntegrated}
                  </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5">
                  <div className="text-[11px] text-amber-800 font-medium">Pending Review</div>
                  <div className="text-2xl font-extrabold text-amber-700 mt-1 tabular-nums">
                    {discoveryPayload.summary.pendingIntegrations}
                  </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5">
                  <div className="text-[11px] text-amber-800 font-medium">Requiring Auth</div>
                  <div className="text-2xl font-extrabold text-amber-700 mt-1 tabular-nums">
                    {discoveryPayload.summary.requiringAuthentication}
                  </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5">
                  <div className="text-[11px] text-rose-800 font-medium">Failed Connections</div>
                  <div className="text-2xl font-extrabold text-rose-700 mt-1 tabular-nums">
                    {discoveryPayload.summary.failedApiConnections}
                  </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-3.5">
                  <div className="text-[11px] text-slate-600 font-medium">Newly Discovered</div>
                  <div className="text-2xl font-extrabold text-[#0F2942] mt-1 tabular-nums">
                    {discoveryPayload.summary.newlyDiscovered}
                  </div>
                </div>
              </div>

              {/* Department & State Discovery Summary */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
                  <h3 className="text-xs font-bold text-[#0F2942] mb-3">
                    Department & Ministry Source Coverage
                  </h3>
                  <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto text-xs">
                    {discoveryPayload.departmentCoverage.map((dept) => (
                      <div key={dept.department} className="py-2 flex items-center justify-between gap-3">
                        <span className="text-slate-700 truncate">{dept.department}</span>
                        <span className="text-slate-600 font-mono tabular-nums whitespace-nowrap">
                          {dept.integrated}/{dept.total} active
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
                  <h3 className="text-xs font-bold text-[#0F2942] mb-3">
                    Jurisdiction Discovery Summary (Central, States & UTs)
                  </h3>
                  <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto text-xs">
                    {discoveryPayload.stateCoverage.map((st) => (
                      <div key={st.stateOrUt} className="py-2 flex items-center justify-between gap-3">
                        <span className="text-slate-700 truncate">{st.stateOrUt}</span>
                        <span className="text-slate-600 font-mono tabular-nums whitespace-nowrap">
                          {st.total} sources · {st.integrated} active · {st.pendingAuth} auth pending
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Discovered Datasets Table */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="relative w-full md:w-80">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                    <input
                      type="text"
                      value={discoverySearch}
                      onChange={(e) => setDiscoverySearch(e.target.value)}
                      placeholder="Search dataset, resource ID, ministry, state..."
                      className="w-full min-h-[36px] pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <select
                      value={discoveryPortalFilter}
                      onChange={(e) => setDiscoveryPortalFilter(e.target.value)}
                      className="min-h-[36px] px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 cursor-pointer"
                    >
                      <option value="ALL">All Source Portals</option>
                      <option value="data.gov.in">data.gov.in (OGD)</option>
                      <option value="myScheme">myScheme</option>
                      <option value="API Setu">API Setu</option>
                      <option value="Central Ministry">Central Ministry</option>
                      <option value="State/UT Portal">State / UT Portal</option>
                    </select>

                    <select
                      value={discoveryStatusFilter}
                      onChange={(e) => setDiscoveryStatusFilter(e.target.value)}
                      className="min-h-[36px] px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 cursor-pointer"
                    >
                      <option value="ALL">All Integration States</option>
                      <option value="integrated">Integrated</option>
                      <option value="pending_approval">Pending Approval</option>
                      <option value="awaiting_auth">Requiring Auth</option>
                      <option value="failed">Failed Connection</option>
                      <option value="statistical_reference_only">Statistical Reference</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold">
                        <th className="py-3 px-4">Dataset / Official Source</th>
                        <th className="py-3 px-4">Resource ID & Format</th>
                        <th className="py-3 px-4">Jurisdiction & Dept</th>
                        <th className="py-3 px-4 text-right">Relevance</th>
                        <th className="py-3 px-4">Integration & Access</th>
                        <th className="py-3 px-4 text-right">Admin Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredDatasets.map((d) => (
                        <tr key={d.datasetId} className="hover:bg-slate-50/70 align-top">
                          <td className="py-3 px-4 max-w-xs">
                            <a
                              href={d.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-semibold text-[#0F2942] hover:text-emerald-800 hover:underline inline-flex items-center space-x-1"
                            >
                              <span>{d.datasetName}</span>
                              <ExternalLink className="w-3 h-3 shrink-0" />
                            </a>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              {d.sourcePortal} · {d.classification.replace(/_/g, ' ')} · {d.licenseInfo}
                            </div>
                            {d.failureReason && (
                              <div className="text-[11px] text-slate-600 mt-1">{d.failureReason}</div>
                            )}
                          </td>
                          <td className="py-3 px-4 font-mono text-[11px] text-slate-700 whitespace-nowrap">
                            <div>{d.resourceId || 'Portal Index'}</div>
                            <div className="text-slate-500 mt-0.5">{d.availableFormats.join(', ')}</div>
                          </td>
                          <td className="py-3 px-4 text-slate-700 max-w-[200px]">
                            <div className="font-medium">
                              {d.governmentLevel} · {d.stateOrUt}
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">{d.ministryOrDepartment}</div>
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#0F2942]">
                            {d.relevanceScore}%
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span
                              className={`inline-block px-2 py-0.5 rounded border text-[11px] font-semibold ${getDiscoveryIntegrationStyles(
                                d.integrationStatus
                              )}`}
                            >
                              {d.integrationStatus.replace(/_/g, ' ')}
                            </span>
                            <div className="text-[11px] text-slate-500 mt-1 tabular-nums">
                              Access: {d.accessStatus.replace(/_/g, ' ')}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              {d.sourcePortal === 'data.gov.in' && d.resourceId && (
                                <button
                                  type="button"
                                  disabled={actionBusy}
                                  onClick={() => void handleDatasetDecision(d.datasetId, 'sync_now')}
                                  className="px-2 py-1 border border-slate-300 bg-white hover:bg-slate-100 rounded text-[11px] font-semibold text-[#0F2942] cursor-pointer"
                                >
                                  Re-Test
                                </button>
                              )}
                              {d.integrationStatus !== 'integrated' &&
                                d.classification !== 'statistical_reference' && (
                                  <button
                                    type="button"
                                    disabled={actionBusy}
                                    onClick={() => void handleDatasetDecision(d.datasetId, 'approve')}
                                    className="px-2 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded text-[11px] font-semibold cursor-pointer"
                                  >
                                    Approve
                                  </button>
                                )}
                              {d.integrationStatus !== 'rejected' && (
                                <button
                                  type="button"
                                  disabled={actionBusy}
                                  onClick={() => void handleDatasetDecision(d.datasetId, 'reject')}
                                  className="px-2 py-1 border border-slate-300 bg-white hover:bg-rose-50 text-slate-700 hover:text-rose-800 rounded text-[11px] font-semibold cursor-pointer"
                                >
                                  Reject
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </section>
      )}

      {/* TAB 5: Legal Connectors & Permitted CSV/XML/JSON Dataset Import */}
      {activeTab === 'connectors' && (
        <section className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {payload.connectors.map((conn) => (
              <div
                key={conn.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-[#0F2942]">{conn.name}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {conn.sourcePortal} · {conn.supportedFormats.join(' / ')}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded border text-[11px] font-semibold whitespace-nowrap ${
                        conn.isConfigured
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : conn.requiresApproval
                          ? 'bg-amber-50 border-amber-200 text-amber-900'
                          : 'bg-slate-100 border-slate-300 text-slate-700'
                      }`}
                    >
                      {conn.isConfigured
                        ? 'Configured'
                        : conn.requiresApproval
                        ? 'Awaiting API Approval'
                        : 'On-Demand Upload'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed">{conn.licenseAndTermsNote}</p>
                  <p className="text-[11px] text-slate-500">Rate policy: {conn.rateLimitPolicy}</p>
                  {conn.requiredEnvVars.length > 0 && (
                    <p className="text-[11px] font-mono text-slate-600">
                      Env: {conn.requiredEnvVars.join(', ')}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                  <a
                    href={conn.docsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-800 font-semibold hover:underline inline-flex items-center space-x-1"
                  >
                    <span>API Docs / Portal</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>

                  {conn.id !== 'official-dataset-feed' && (
                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={() => void handleTriggerConnectorSync(conn.id)}
                      className="min-h-[34px] px-3 py-1.5 bg-[#0F2942] hover:bg-[#163B5E] text-white rounded-lg text-xs font-semibold inline-flex items-center space-x-1.5 cursor-pointer"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>Test / Sync</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Permitted Dataset CSV / XML / JSON Importer */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[#0F2942]">
                  Import Permitted Government Dataset (CSV / XML / JSON)
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Deduplicates against existing schemes using cross-portal matching and routes new/changed fields into the Pending Review queue.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setImportFormat('csv');
                  setImportPayload(SAMPLE_OFFICIAL_CSV);
                }}
                className="text-xs font-semibold text-emerald-800 hover:underline self-start sm:self-center cursor-pointer"
              >
                Load Sample Official CSV
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-slate-700">Format:</span>
              {(['csv', 'xml', 'json'] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setImportFormat(fmt)}
                  className={`px-3 py-1 rounded border font-semibold uppercase cursor-pointer ${
                    importFormat === fmt
                      ? 'bg-[#0F2942] text-white border-[#0F2942]'
                      : 'bg-slate-50 text-slate-700 border-slate-300'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>

            <textarea
              rows={5}
              value={importPayload}
              onChange={(e) => setImportPayload(e.target.value)}
              placeholder={`Paste authorized government ${importFormat.toUpperCase()} dataset rows here...`}
              className="w-full p-3 bg-slate-50 border border-slate-300 rounded-lg font-mono text-xs text-slate-900"
            />

            <div className="flex justify-end">
              <button
                type="button"
                disabled={actionBusy || !importPayload.trim()}
                onClick={() =>
                  void handleTriggerConnectorSync('official-dataset-feed', {
                    format: importFormat,
                    rawPayload: importPayload
                  })
                }
                className="min-h-[40px] px-4 py-2 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white rounded-lg text-xs font-bold inline-flex items-center space-x-1.5 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Parse, Deduplicate & Stage for Review</span>
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
