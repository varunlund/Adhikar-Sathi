export type LanguageCode = 'en' | 'hi' | 'mr' | 'bn' | 'ta' | 'te' | 'gu' | 'kn' | 'pa' | 'ml';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
  speechLocale: string;
}

export type Gender = 'male' | 'female' | 'transgender' | 'other' | 'all';

export type CasteCategory = 'General' | 'OBC' | 'SC' | 'ST' | 'EWS' | 'Minority' | 'All';

export type EducationLevel =
  | 'below_10th'
  | '10th_pass'
  | '11th_pass'
  | '12th_pass'
  | 'diploma'
  | 'undergraduate'
  | 'postgraduate'
  | 'phd'
  | 'vocational'
  | 'any';

export type OccupationType =
  | 'student'
  | 'farmer'
  | 'small_marginal_farmer'
  | 'agricultural_labour'
  | 'artisan_craftsman'
  | 'street_vendor'
  | 'daily_wage_worker'
  | 'salaried_private'
  | 'salaried_govt'
  | 'unemployed'
  | 'self_employed'
  | 'homemaker'
  | 'senior_citizen'
  | 'other'
  | 'any';

export type EmploymentStatus =
  | 'employed'
  | 'unemployed'
  | 'self_employed'
  | 'student'
  | 'retired'
  | 'homemaker';

export interface CitizenProfile {
  age?: number;
  gender?: Gender;
  state?: string;
  district?: string;
  annualFamilyIncome?: number; // In Indian Rupees (e.g. 150000)
  casteCategory?: CasteCategory;
  educationLevel?: EducationLevel;
  currentCourse?: string;
  occupation?: OccupationType;
  employmentStatus?: EmploymentStatus;
  isStudent?: boolean;
  isMinority?: boolean;
  hasDisability?: boolean;
  disabilityPercentage?: number;
  landHoldingAcres?: number;
  hasBplOrRationCard?: boolean;
  rationCardType?: 'AAY' | 'BPL' | 'APL' | 'None';
  isFirstGenerationGraduate?: boolean;
  familyCircumstances?: string[];
  fullName?: string;
  supportNeeds?: string[];
}

export type EligibilityStatus = 'LIKELY_ELIGIBLE' | 'MORE_INFO_REQUIRED' | 'DOES_NOT_MATCH';

export interface RuleCheckResult {
  ruleName: string;
  description: string;
  satisfied: boolean;
  isMissingInfo: boolean;
  isOptional?: boolean;
  userValueDescription: string;
  requiredValueDescription: string;
  failureReason?: string;
}

export interface EligibilityEvaluation {
  schemeId: string;
  status: EligibilityStatus;
  matchScore: number; // 0 to 100 transparent score
  matchQualityLabel: string;
  rankScore: number;
  matchedRules: string[];
  unmatchedRules: string[];
  missingFields: string[];
  unverifiedRules: string[];
  detailedRuleChecks: RuleCheckResult[];
  satisfiedMandatoryCount: number;
  totalMandatoryCount: number;
  unverifiedMandatoryCount: number;
  failedMandatoryCount: number;
  satisfiedOptionalCount: number;
  totalOptionalCount: number;
  supportNeedMatch: boolean;
  reasonSummary: string;
  whatCanChangeResult?: string;
  disqualificationReason?: string;
  pathwayMatchedName?: string;
}

export interface SchemeRuleConfig {
  pathwayName?: string;
  minAge?: number;
  maxAge?: number;
  allowedGenders?: Gender[];
  maxFamilyIncome?: number; // INR
  allowedCategories?: CasteCategory[];
  allowedStates?: string[]; // ['All India'] or specific state/UT names
  allowedDistricts?: string[]; // Optional district applicability
  allowedOccupations?: OccupationType[];
  allowedEmploymentStatuses?: EmploymentStatus[];
  allowedEducationLevels?: EducationLevel[];
  disabilityRequired?: boolean;
  minDisabilityPercentage?: number;
  minorityRequired?: boolean;
  maxLandHoldingAcres?: number;
  rationCardRequired?: boolean;
  hasBplOrRationCard?: boolean;
  studentRequired?: boolean;
  familyCircumstancesRequired?: string[];
  customRuleDescription?: string;
  isOptional?: boolean;
  alternativePathways?: SchemeRuleConfig[];
}

export type GovernmentLevel = 'Central' | 'State' | 'UT';

export type VerificationStatus =
  | 'Verified'
  | 'Update Detected'
  | 'Pending Review'
  | 'Verification Failed'
  | 'Stale'
  | 'Discontinued'
  | 'Temporarily Unavailable';

export type SchemeOperationalStatus = 'Active' | 'Discontinued' | 'Suspended' | 'Upcoming';

export type SchemeCategory =
  | 'Scholarship'
  | 'Agriculture'
  | 'Healthcare'
  | 'Housing'
  | 'Livelihood'
  | 'Social Security'
  | 'Women & Child'
  | 'Skill & Employment'
  | 'Pension'
  | 'Disability Assistance'
  | 'MSME & Business'
  | 'Rural & Tribal Welfare'
  | 'Food & Nutrition'
  | 'Labour Welfare';

export interface SchemeOfficialReference {
  sourceName: string;
  sourceUrl: string;
  externalSourceId?: string | null;
  lastCheckedAt?: string | null;
}

export interface SchemeChangeRecord {
  version: number;
  detectedAt: string;
  sourceName: string;
  sourceUrl: string;
  changedFields: string[];
  previousValues: Record<string, unknown>;
  proposedValues: Record<string, unknown>;
  reviewStatus: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  notes?: string | null;
}

export interface GovernmentScheme {
  id: string;
  name: string;
  hindiName?: string;
  alternativeNames?: string[] | null;
  ministryOrDept: string;
  department?: string | null;
  governmentLevel?: GovernmentLevel;
  jurisdiction: 'Central (PAN India)' | 'State' | 'Union Territory';
  state?: string | null;
  applicableStateUt?: string | null;
  districtApplicability?: string[] | null;
  category: SchemeCategory;
  targetBeneficiaries?: string | null;
  benefitSummary: string;
  benefitAmount?: string | null;
  briefDescription: string;
  simplifiedDescription?: string | null;
  detailedDescription: string;
  rules: SchemeRuleConfig;
  requiredDocuments: string[];
  applicationProcedure: string[];
  applicationOpeningDate?: string | null;
  applicationClosingDate?: string | null;
  officialApplicationUrl: string;
  officialInformationUrl?: string | null;
  officialSourceName?: string | null;
  sourceUrl: string;
  sourceResourceId?: string | null;
  dataLicense?: string | null;
  lastVerifiedDate: string;
  lastSourceCheckedDate?: string | null;
  lastContentVerificationDate?: string | null;
  lastSuccessfulSyncDate?: string | null;
  verificationStatus?: VerificationStatus;
  schemeOperationalStatus?: SchemeOperationalStatus;
  dataVersion?: number;
  contentHash?: string;
  otherOfficialReferences?: SchemeOfficialReference[];
  changeHistory?: SchemeChangeRecord[];
  isActive: boolean;
  tags: string[];
}

export interface StateUtCoverageRecord {
  code: string;
  name: string;
  type: 'State' | 'UT';
  officialPortalUrl: string;
  authorizedSourceName: string;
  sourceCheckStatus: 'seed_verified' | 'api_authorization_pending' | 'partial_coverage';
  isCompleteCoverage: boolean;
  schemeCount: number;
  lastCheckedAt: string | null;
  notes: string;
}

export interface ConnectorSyncStatus {
  id: string;
  name: string;
  sourcePortal: string;
  docsUrl: string;
  supportedFormats: Array<'REST_API' | 'JSON' | 'CSV' | 'XML' | 'DOWNLOADABLE_DATASET' | 'OFFICIAL_NOTIFICATION'>;
  requiresApproval: boolean;
  isConfigured: boolean;
  requiredEnvVars: string[];
  licenseAndTermsNote: string;
  rateLimitPolicy: string;
  lastSyncAt: string | null;
  lastSyncStatus: 'idle' | 'success' | 'awaiting_authorization' | 'error';
  recordsFetched: number;
  recordsMerged: number;
  lastError?: string | null;
}

export interface PendingSchemeChange {
  id: string;
  schemeId: string;
  schemeName: string;
  sourceName: string;
  sourceUrl: string;
  detectedAt: string;
  previousHash: string;
  newHash: string;
  changedFields: string[];
  previousValues: Record<string, unknown>;
  proposedValues: Record<string, unknown>;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  reviewNotes?: string | null;
}

export interface VerificationRecordState {
  schemeId: string;
  verificationStatus: VerificationStatus;
  operationalStatus: SchemeOperationalStatus;
  lastSourceCheckedDate: string | null;
  lastContentVerificationDate: string | null;
  lastSuccessfulSyncDate: string | null;
  httpStatusCode?: number | null;
  contentHash: string;
  lastError?: string | null;
  consecutiveFailures: number;
  dataVersion: number;
}

export interface VerificationRunSummary {
  runId: string;
  scheduleTier: 'daily' | 'weekly' | 'monthly' | 'manual';
  startedAt: string;
  completedAt: string;
  totalChecked: number;
  verifiedCount: number;
  updateDetectedCount: number;
  pendingReviewCount: number;
  failedCount: number;
  temporarilyUnavailableCount: number;
  staleCount: number;
  discontinuedCount: number;
}

export type DatasetAccessStatus =
  | 'accessible'
  | 'requires_authentication'
  | 'endpoint_unreachable'
  | 'http_error'
  | 'rate_limited'
  | 'format_unusable';

export type DatasetIntegrationStatus =
  | 'integrated'
  | 'pending_approval'
  | 'awaiting_auth'
  | 'rejected'
  | 'failed'
  | 'statistical_reference_only';

export type DatasetClassification =
  | 'scheme_catalog'
  | 'statistical_reference'
  | 'official_portal'
  | 'irrelevant';

export interface DiscoveredDatasetRecord {
  datasetId: string;
  resourceId: string | null;
  datasetName: string;
  description: string;
  ministryOrDepartment: string;
  governmentLevel: GovernmentLevel;
  stateOrUt: string;
  category: string;
  sourcePortal: 'data.gov.in' | 'myScheme' | 'API Setu' | 'Central Ministry' | 'State/UT Portal';
  sourceUrl: string;
  apiEndpoint: string | null;
  availableFormats: string[];
  lastUpdatedDate: string | null;
  updateFrequency: string | null;
  accessType: 'public_api' | 'authenticated_api' | 'downloadable_dataset' | 'portal_directory';
  licenseInfo: string;
  apiAvailable: boolean;
  requiresAuthentication: boolean;
  accessStatus: DatasetAccessStatus;
  classification: DatasetClassification;
  relevanceScore: number; // 0-100
  integrationStatus: DatasetIntegrationStatus;
  failureReason: string | null;
  recordsSampled: number;
  recordsImported: number;
  isNewlyDiscovered: boolean;
  discoveredAt: string;
  lastCheckedDate: string;
  lastSuccessfulSyncDate: string | null;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  reviewNotes?: string | null;
}

export interface DiscoveryRunSummary {
  runId: string;
  scheduleTier: 'daily' | 'weekly' | 'monthly' | 'manual';
  startedAt: string;
  completedAt: string;
  totalDiscovered: number;
  relevantCount: number;
  newlyDiscoveredCount: number;
  integratedCount: number;
  pendingCount: number;
  authRequiredCount: number;
  failedCount: number;
  notes: string;
}

export interface DatasetDiscoveryPayload {
  summary: {
    totalDiscovered: number;
    relevantDatasets: number;
    successfullyIntegrated: number;
    pendingIntegrations: number;
    failedApiConnections: number;
    requiringAuthentication: number;
    newlyDiscovered: number;
    statisticalReferenceCount: number;
    lastDiscoveryRun: string | null;
    lastSynchronization: string | null;
    nextScheduledRuns: {
      dailySync: string;
      weeklyDiscovery: string;
      monthlyReevaluation: string;
    };
  };
  datasets: DiscoveredDatasetRecord[];
  stateCoverage: Array<{ stateOrUt: string; total: number; integrated: number; pendingAuth: number }>;
  departmentCoverage: Array<{ department: string; total: number; integrated: number }>;
  recentRuns: DiscoveryRunSummary[];
}

export interface VerificationDashboardPayload {
  summary: {
    totalSchemes: number;
    verifiedSchemes: number;
    pendingReviewSchemes: number;
    staleSchemes: number;
    updateDetectedSchemes: number;
    discontinuedSchemes: number;
    failedChecks: number;
    temporarilyUnavailable: number;
    lastSuccessfulRun: VerificationRunRecordSummary | null;
    nextScheduledRuns: {
      daily: string;
      weekly: string;
      monthly: string;
    };
  };
  scheduleConfig: {
    dailyEnabled: boolean;
    weeklyEnabled: boolean;
    monthlyEnabled: boolean;
    staleThresholdDays: number;
  };
  records: Array<{
    scheme: GovernmentScheme;
    state: VerificationRecordState;
  }>;
  pendingChanges: PendingSchemeChange[];
  coverageByState: StateUtCoverageRecord[];
  coverageByCategory: Array<{ category: string; count: number; verifiedCount: number }>;
  coverageByLevel: Array<{ level: string; count: number }>;
  connectors: ConnectorSyncStatus[];
  recentRuns: VerificationRunSummary[];
}

export type VerificationRunRecordSummary = VerificationRunSummary;

export interface DiscoveryMessage {
  id: string;
  sender: 'user' | 'assistant' | 'system';
  text: string;
  timestamp: string;
  extractedProfileSnapshot?: Partial<CitizenProfile>;
  suggestedAnswers?: string[];
}

export interface DocumentExtractionResult {
  documentType: 'Aadhaar Card' | 'Income Certificate' | 'Marksheet / Degree' | 'Ration Card' | 'Kisan Credit Card' | 'Other Official Document';
  confidence: number;
  extractedFields: Partial<CitizenProfile>;
  rawSummary: string;
  needsClarificationFields: string[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  matchedSchemesPreview?: Array<{
    schemeId: string;
    name: string;
    status: EligibilityStatus;
    matchScore: number;
    benefitSummary: string;
    reasonSummary: string;
    officialApplicationUrl: string;
  }>;
}

export interface AppUser {
  id: string;
  email: string;
  phoneNumber?: string;
  name?: string;
  authProvider?: 'google' | 'email' | 'phone' | 'demo';
  emailVerified?: boolean;
  isDemo?: boolean;
}
