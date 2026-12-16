import React, { useState, useEffect, useMemo } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  XCircle,
  ExternalLink,
  Bookmark,
  Search,
  Building,
  Calendar,
  ShieldAlert,
  ArrowRight,
  ArrowLeft,
  MessageSquare,
  CheckCheck,
  Info,
  FileText
} from 'lucide-react';
import { GovernmentScheme, EligibilityEvaluation, CitizenProfile, LanguageCode } from '../types';
import {
  t,
  getLocalizedState,
  getLocalizedCategory,
  getLocalizedOccupation,
  getLocalizedSchemeCategory
} from '../i18n/languages';
import { getLocalizedScheme } from '../i18n/schemes';

interface SchemeResultsViewProps {
  currentLanguage: LanguageCode;
  evaluatedSchemes: {
    scheme: GovernmentScheme;
    evaluation: EligibilityEvaluation;
  }[];
  userProfile?: CitizenProfile;
  initialCategory?: string;
  savedSchemeIds: string[];
  onToggleSave: (schemeId: string) => void;
  onEditProfile: () => void;
  onReset: () => void;
  onNavigateDashboard?: () => void;
  onOpenChatbot?: (scheme?: GovernmentScheme, evaluation?: EligibilityEvaluation) => void;
  onViewSchemeDetails: (scheme: GovernmentScheme, evaluation?: EligibilityEvaluation) => void;
}

type StatusFilterTab = 'RECOMMENDED' | 'LIKELY_ELIGIBLE' | 'MORE_INFO_REQUIRED' | 'DOES_NOT_MATCH';

const CATEGORY_FILTER_KEYS = [
  'ALL',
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
];

export const SchemeResultsView: React.FC<SchemeResultsViewProps> = ({
  currentLanguage,
  evaluatedSchemes,
  userProfile,
  initialCategory = 'ALL',
  savedSchemeIds,
  onToggleSave,
  onEditProfile,
  onReset,
  onNavigateDashboard,
  onOpenChatbot,
  onViewSchemeDetails
}) => {
  // Default to RECOMMENDED: Shows strictly Likely Eligible + More Info Required (Hides Does Not Match)
  const [selectedStatus, setSelectedStatus] = useState<StatusFilterTab>('RECOMMENDED');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    setSelectedCategory(initialCategory || 'ALL');
  }, [initialCategory]);

  // Status counts based on verified evaluated dataset
  const { eligibleCount, moreInfoCount, notMatchCount, recommendedCount } = useMemo(() => {
    let eligible = 0;
    let moreInfo = 0;
    let notMatch = 0;
    for (const s of evaluatedSchemes) {
      if (s.evaluation.status === 'LIKELY_ELIGIBLE') eligible++;
      else if (s.evaluation.status === 'MORE_INFO_REQUIRED') moreInfo++;
      else notMatch++;
    }
    return {
      eligibleCount: eligible,
      moreInfoCount: moreInfo,
      notMatchCount: notMatch,
      recommendedCount: eligible + moreInfo
    };
  }, [evaluatedSchemes]);

  // Filter schemes deterministically
  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return evaluatedSchemes.filter(item => {
      if (selectedStatus === 'RECOMMENDED') {
        if (item.evaluation.status === 'DOES_NOT_MATCH') {
          return false;
        }
      } else if (item.evaluation.status !== selectedStatus) {
        return false;
      }

      if (selectedCategory !== 'ALL' && item.scheme.category.toLowerCase() !== selectedCategory.toLowerCase()) {
        return false;
      }

      if (q) {
        const locScheme = getLocalizedScheme(item.scheme, currentLanguage);
        const matchLocName = locScheme.name.toLowerCase().includes(q);
        const matchName = item.scheme.name.toLowerCase().includes(q);
        const matchLocMinistry = locScheme.ministryOrDept.toLowerCase().includes(q);
        const matchMinistry = item.scheme.ministryOrDept.toLowerCase().includes(q);
        const matchTag = item.scheme.tags.some(tg => tg.toLowerCase().includes(q));
        if (!matchLocName && !matchName && !matchLocMinistry && !matchMinistry && !matchTag) {
          return false;
        }
      }

      return true;
    });
  }, [evaluatedSchemes, selectedStatus, selectedCategory, searchQuery, currentLanguage]);

  // Build compact typographic profile summary parts
  const profileSummaryItems: string[] = [];
  if (userProfile) {
    if (userProfile.age) {
      profileSummaryItems.push(`${t(currentLanguage, 'labelAge')} ${userProfile.age} ${t(currentLanguage, 'yrsUnit')}`);
    }
    if (userProfile.state) {
      profileSummaryItems.push(`${t(currentLanguage, 'labelStateDomicile')} ${getLocalizedState(userProfile.state, currentLanguage)}`);
    }
    if (userProfile.casteCategory) {
      profileSummaryItems.push(`${t(currentLanguage, 'labelSocialCategory')} ${getLocalizedCategory(userProfile.casteCategory, currentLanguage)}`);
    }
    if (userProfile.annualFamilyIncome !== undefined) {
      profileSummaryItems.push(
        `${t(currentLanguage, 'labelFamilyIncome')} ₹${userProfile.annualFamilyIncome.toLocaleString('en-IN')} ${t(currentLanguage, 'perYrShort')}`
      );
    }
    if (userProfile.occupation) {
      profileSummaryItems.push(`${t(currentLanguage, 'labelOccupationStatus')} ${getLocalizedOccupation(userProfile.occupation, currentLanguage)}`);
    }
    if (userProfile.currentCourse) {
      profileSummaryItems.push(`${t(currentLanguage, 'labelCourse')} ${userProfile.currentCourse}`);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 font-sans">
      {/* Top Banner: Crisp Civic Evaluation Summary Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-2xs mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
              <span className="font-bold uppercase tracking-wider text-emerald-800">
                {t(currentLanguage, 'resultsBadge')}
              </span>
              <span className="text-slate-400" aria-hidden="true">·</span>
              <span className="text-slate-500">
                {t(currentLanguage, 'resultsEngineTag')}
              </span>
            </div>
            <h1 className="text-xl sm:text-3xl font-extrabold text-[#0F2942] mt-1.5 leading-tight">
              {t(currentLanguage, 'resultsTitle')}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onEditProfile}
              className="min-h-[40px] px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-colors cursor-pointer border border-slate-200"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#0F2942]" />
              <span>{t(currentLanguage, 'prevEditCircumstances')}</span>
            </button>

            {onNavigateDashboard && (
              <button
                type="button"
                onClick={onNavigateDashboard}
                className="min-h-[40px] px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-2xs transition-colors cursor-pointer"
              >
                <span>{t(currentLanguage, 'nextCitizenDashboard')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={onReset}
              className="min-h-[40px] px-3 py-2 bg-white hover:bg-slate-50 text-slate-600 hover:text-[#0F2942] rounded-xl text-xs font-medium transition-colors cursor-pointer border border-slate-200"
            >
              {t(currentLanguage, 'startOver')}
            </button>
          </div>
        </div>

        {/* Clean Typographic Profile Snapshot Bar */}
        {profileSummaryItems.length > 0 && (
          <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-700 leading-relaxed">
            <span className="font-bold text-[#0F2942] mr-2 uppercase tracking-wide text-[11px]">
              {t(currentLanguage, 'evaluatedFor')}
            </span>
            <span className="tabular-nums">
              {profileSummaryItems.join('  ·  ')}
            </span>
          </div>
        )}
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-4 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Status Tabs */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setSelectedStatus('RECOMMENDED')}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl transition-colors cursor-pointer flex items-center space-x-1.5 tabular-nums ${
                selectedStatus === 'RECOMMENDED'
                  ? 'bg-[#0F2942] text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <CheckCheck className={`w-3.5 h-3.5 ${selectedStatus === 'RECOMMENDED' ? 'text-emerald-400' : 'text-emerald-700'}`} />
              <span>{t(currentLanguage, 'tabRecommended', { count: recommendedCount })}</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedStatus('LIKELY_ELIGIBLE')}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl flex items-center space-x-1.5 transition-colors cursor-pointer tabular-nums ${
                selectedStatus === 'LIKELY_ELIGIBLE'
                  ? 'bg-emerald-700 text-white shadow-2xs'
                  : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{t(currentLanguage, 'tabLikelyEligible', { count: eligibleCount })}</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedStatus('MORE_INFO_REQUIRED')}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl flex items-center space-x-1.5 transition-colors cursor-pointer tabular-nums ${
                selectedStatus === 'MORE_INFO_REQUIRED'
                  ? 'bg-amber-600 text-white shadow-2xs'
                  : 'bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-200'
              }`}
            >
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{t(currentLanguage, 'tabNeedsInfo', { count: moreInfoCount })}</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedStatus('DOES_NOT_MATCH')}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl flex items-center space-x-1.5 transition-colors cursor-pointer tabular-nums ${
                selectedStatus === 'DOES_NOT_MATCH'
                  ? 'bg-slate-700 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>{t(currentLanguage, 'tabDoesNotMatch', { count: notMatchCount })}</span>
            </button>
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t(currentLanguage, 'searchPlaceholder')}
              className="w-full min-h-[40px] pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:bg-white focus:ring-2 focus:ring-emerald-600 text-slate-900"
            />
          </div>
        </div>

        {/* Category Filter Buttons */}
        <div className="mt-3.5 pt-3.5 border-t border-slate-100 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-500 text-[11px] uppercase font-bold mr-1">
            {t(currentLanguage, 'categoryLabel')}
          </span>
          {CATEGORY_FILTER_KEYS.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[34px] px-3 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-emerald-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {getLocalizedSchemeCategory(cat, currentLanguage)}
            </button>
          ))}
        </div>
      </div>

      {/* Does Not Match Warning Notice */}
      {selectedStatus === 'DOES_NOT_MATCH' && (
        <div className="mb-6 p-4 bg-slate-100 border border-slate-300 rounded-2xl flex items-start space-x-3 text-xs text-slate-700">
          <Info className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-[#0F2942] block">
              {t(currentLanguage, 'excludedNoticeTitle')}
            </span>
            <p className="mt-0.5 leading-relaxed">
              {t(currentLanguage, 'excludedNoticeBody')}
            </p>
          </div>
        </div>
      )}

      {/* Scheme Cards Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 sm:p-12 text-center text-slate-500">
          <ShieldAlert className="w-10 h-10 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-semibold text-[#0F2942]">
            {t(currentLanguage, 'noSchemesMatchFilter')}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {t(currentLanguage, 'resetFilterHint')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
          {filtered.map(({ scheme, evaluation }) => {
            const locScheme = getLocalizedScheme(scheme, currentLanguage);
            const isSaved = savedSchemeIds.includes(scheme.id);
            const isEligible = evaluation.status === 'LIKELY_ELIGIBLE';
            const isMoreInfo = evaluation.status === 'MORE_INFO_REQUIRED';
            const isNotMatch = evaluation.status === 'DOES_NOT_MATCH';

            const docPreviewList = locScheme.requiredDocuments.slice(0, 3).join(' · ');
            const extraDocCount = locScheme.requiredDocuments.length - 3;

            return (
              <article
                key={scheme.id}
                className={`bg-white rounded-2xl border transition-all duration-150 flex flex-col justify-between shadow-2xs hover:shadow-md ${
                  isEligible
                    ? 'border-emerald-200 hover:border-emerald-400'
                    : isMoreInfo
                    ? 'border-amber-200 hover:border-amber-400'
                    : 'border-slate-200 bg-slate-50/40'
                }`}
              >
                <div className="p-5 sm:p-6">
                  {/* Card Top: Clean Metadata Line + Save Button */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-semibold text-slate-500 mb-1.5">
                        <span className="text-emerald-800 font-bold uppercase tracking-wide">
                          {locScheme.displayCategory}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {locScheme.displayJurisdiction}
                          {locScheme.displayState ? ` (${locScheme.displayState})` : ''}
                        </span>
                        {evaluation.supportNeedMatch && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#0F2942] font-bold">
                              {t(currentLanguage, 'addressesStatedNeed')}
                            </span>
                          </>
                        )}
                      </div>

                      <h3 className="font-bold text-base sm:text-lg text-[#0F2942] leading-snug">
                        {locScheme.name}
                      </h3>
                    </div>

                    {/* Save / Bookmark Button */}
                    <button
                      type="button"
                      onClick={() => onToggleSave(scheme.id)}
                      className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center space-x-1.5 transition-colors cursor-pointer shrink-0 ${
                        isSaved
                          ? 'bg-amber-50 border-amber-300 text-amber-900'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-[#0F2942] hover:bg-slate-100'
                      }`}
                      title={isSaved ? t(currentLanguage, 'schemeSaved') : t(currentLanguage, 'saveForLater')}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-amber-600 text-amber-600' : 'text-slate-400'}`} />
                      <span>{isSaved ? t(currentLanguage, 'saved') : t(currentLanguage, 'saveShort')}</span>
                    </button>
                  </div>

                  {/* Ministry */}
                  <p className="text-xs text-slate-500 flex items-center mt-2">
                    <Building className="w-3.5 h-3.5 mr-1.5 text-slate-400 shrink-0" />
                    <span className="truncate">{locScheme.ministryOrDept}</span>
                  </p>

                  {/* Benefit Summary Box */}
                  <div className="mt-3.5 p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                    <span className="text-[10px] uppercase font-bold tracking-wide text-slate-500 block">
                      {t(currentLanguage, 'benefitEntitlement')}
                    </span>
                    <p className="text-xs sm:text-sm font-semibold text-[#0F2942] mt-0.5 leading-snug">
                      {locScheme.benefitSummary}
                    </p>
                  </div>

                  {/* Eligibility Outcome Box */}
                  <div className={`mt-3.5 p-3.5 rounded-xl border text-xs leading-relaxed ${
                    isEligible
                      ? 'bg-emerald-50/75 border-emerald-200 text-emerald-950'
                      : isMoreInfo
                      ? 'bg-amber-50/75 border-amber-200 text-amber-950'
                      : 'bg-slate-100 border-slate-200 text-slate-700'
                  }`}>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <div className="flex items-center space-x-1.5">
                        {isEligible ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                        ) : isMoreInfo ? (
                          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                        )}
                        <span className="font-bold">
                          {isEligible
                            ? t(currentLanguage, 'likelyEligibleCardTitle')
                            : isMoreInfo
                            ? t(currentLanguage, 'moreInfoCardTitle')
                            : t(currentLanguage, 'doesNotMatchCardTitle')}
                        </span>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border tabular-nums ${
                        isEligible
                          ? 'bg-white border-emerald-200 text-emerald-800'
                          : isMoreInfo
                          ? 'bg-white border-amber-200 text-amber-900'
                          : 'bg-white border-slate-300 text-slate-600'
                      }`}>
                        {evaluation.matchQualityLabel}
                      </span>
                    </div>

                    <p className="text-[11px] sm:text-xs mt-1 text-slate-700">
                      {evaluation.reasonSummary}
                    </p>

                    {/* Satisfied Criteria Highlights */}
                    {isEligible && evaluation.matchedRules.length > 0 && (
                      <div className="mt-2 space-y-1 pt-2 border-t border-emerald-200/70">
                        {evaluation.matchedRules.slice(0, 2).map((rule, idx) => (
                          <div key={idx} className="text-[11px] text-emerald-900 flex items-start space-x-1.5">
                            <span className="font-bold shrink-0">✓</span>
                            <span>{rule}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Missing fields alert if applicable */}
                    {isMoreInfo && evaluation.missingFields.length > 0 && (
                      <div className="mt-2 text-[11px] font-medium text-amber-950 bg-amber-100/70 p-2.5 rounded-lg border border-amber-200">
                        <strong>{t(currentLanguage, 'missingToConfirm')} </strong> {evaluation.missingFields.join(', ')}
                        {evaluation.whatCanChangeResult && (
                          <span className="block mt-0.5 text-amber-900 text-[10px]">
                            {evaluation.whatCanChangeResult}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Disqualification Explanation */}
                    {isNotMatch && (
                      <div className="mt-2 text-[11px] font-medium text-slate-800 bg-slate-200/70 p-2.5 rounded-lg border border-slate-300">
                        <strong className="text-rose-700">{t(currentLanguage, 'reasonForExclusion')} </strong>
                        <span>{evaluation.disqualificationReason || evaluation.unmatchedRules[0]}</span>
                      </div>
                    )}
                  </div>

                  {/* Key Required Documents (Clean Typographic List) */}
                  <div className="mt-3.5 flex items-start space-x-2 text-xs text-slate-600">
                    <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-slate-700 mr-1">
                        {t(currentLanguage, 'keyDocsNeeded')}
                      </span>
                      <span>
                        {docPreviewList}
                        {extraDocCount > 0 && (
                          <span className="text-slate-500 ml-1.5">
                            ({t(currentLanguage, 'moreCount', { count: extraDocCount })})
                          </span>
                        )}
                      </span>
                    </div>
                  </div>
                  {/* Verification Freshness Warning if Non-Verified or Discontinued */}
                  {scheme.verificationStatus && scheme.verificationStatus !== 'Verified' && (
                    <div className="mt-3 p-2.5 bg-amber-50/75 border border-amber-200 rounded-xl text-[11px] text-amber-950">
                      <span className="font-bold">Status: {scheme.verificationStatus}</span>
                      <span className="text-amber-900">
                        {' '}
                        · Please confirm latest dates and eligibility rules on the official portal before applying.
                      </span>
                    </div>
                  )}
                </div>

                {/* Card Footer Actions */}
                <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200/80 rounded-b-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <span className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-1.5 tabular-nums">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>
                      {scheme.verificationStatus || 'Verified'} · {t(currentLanguage, 'verifiedPrefix')}: {scheme.lastVerifiedDate}
                    </span>
                  </span>

                  <div className="flex flex-wrap items-center gap-2">
                    {onOpenChatbot && (
                      <button
                        type="button"
                        onClick={() => onOpenChatbot(scheme, evaluation)}
                        className="min-h-[38px] px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-semibold flex items-center space-x-1 transition-colors cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                        <span>{t(currentLanguage, 'askAssistantBtn')}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onViewSchemeDetails(scheme, evaluation)}
                      className="min-h-[38px] px-3 py-1.5 text-xs font-semibold text-[#0F2942] bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      {t(currentLanguage, 'viewDetails')}
                    </button>

                    <a
                      href={scheme.officialApplicationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[38px] px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold shadow-2xs flex items-center space-x-1 transition-colors"
                    >
                      <span>{t(currentLanguage, 'officialPortalShort')}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Advisory Legal Disclaimer */}
      <div className="mt-8 p-4 bg-white border border-slate-200 rounded-2xl text-xs text-slate-600 leading-relaxed">
        <strong className="text-[#0F2942]">{t(currentLanguage, 'resultsDisclaimerTitle')}</strong> {t(currentLanguage, 'resultsDisclaimerBody')}
      </div>
    </div>
  );
};
