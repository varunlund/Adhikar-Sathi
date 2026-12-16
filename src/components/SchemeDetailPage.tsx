import React, { useState } from 'react';
import {
  ArrowLeft,
  ExternalLink,
  Bookmark,
  CheckCircle2,
  AlertCircle,
  FileText,
  Calendar,
  Building,
  MessageSquare,
  Copy,
  Check,
  Video,
  Globe
} from 'lucide-react';
import { GovernmentScheme, EligibilityEvaluation, LanguageCode } from '../types';
import { SUPPORTED_LANGUAGES, t } from '../i18n/languages';
import { getLocalizedScheme } from '../i18n/schemes';
import { SchemeExplainerVideo } from './SchemeExplainerVideo';

interface SchemeDetailPageProps {
  currentLanguage: LanguageCode;
  scheme: GovernmentScheme;
  evaluation?: EligibilityEvaluation;
  isSaved: boolean;
  onToggleSave: (schemeId: string) => void;
  onBack: () => void;
  onOpenChatbot?: (scheme?: GovernmentScheme, evaluation?: EligibilityEvaluation) => void;
}

export const SchemeDetailPage: React.FC<SchemeDetailPageProps> = ({
  currentLanguage,
  scheme,
  evaluation,
  isSaved,
  onToggleSave,
  onBack,
  onOpenChatbot
}) => {
  const locScheme = getLocalizedScheme(scheme, currentLanguage);
  const langMeta =
    SUPPORTED_LANGUAGES.find((l) => l.code === currentLanguage) || SUPPORTED_LANGUAGES[0];

  const [copiedUrl, setCopiedUrl] = useState(false);

  const handleCopyPortalUrl = async () => {
    try {
      await navigator.clipboard.writeText(scheme.officialApplicationUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      setCopiedUrl(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 font-sans space-y-6">
      {/* Top Action Navigation Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[40px] px-3.5 py-2 bg-white hover:bg-slate-100 text-[#0F2942] border border-slate-300 rounded-xl text-xs font-bold flex items-center space-x-2 transition-colors cursor-pointer self-start shadow-2xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t(currentLanguage, 'backToSchemesBtn')}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleSave(scheme.id)}
            className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold border flex items-center space-x-1.5 transition-colors cursor-pointer ${
              isSaved
                ? 'bg-amber-50 text-amber-900 border-amber-300'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-amber-600 text-amber-600' : ''}`} />
            <span>{isSaved ? t(currentLanguage, 'schemeSaved') : t(currentLanguage, 'saveForLater')}</span>
          </button>

          {onOpenChatbot && (
            <button
              type="button"
              onClick={() => onOpenChatbot(scheme, evaluation)}
              className="min-h-[40px] px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-colors cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 text-emerald-700" />
              <span>{t(currentLanguage, 'askAssistantBtn')}</span>
            </button>
          )}

          <a
            href={scheme.officialApplicationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[40px] px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-2xs flex items-center space-x-1.5 transition-colors"
          >
            <span>{t(currentLanguage, 'applyOfficial')}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Main Scheme Banner */}
      <section className="bg-[#0F2942] text-white rounded-2xl p-5 sm:p-7 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-300">
          <span className="font-bold text-emerald-300 uppercase tracking-wider">
            {locScheme.displayCategory}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {locScheme.displayJurisdiction}
            {locScheme.displayState ? ` (${locScheme.displayState})` : ''}
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center tabular-nums">
            <Calendar className="w-3.5 h-3.5 mr-1" />
            {t(currentLanguage, 'verifiedPrefix')}: {scheme.lastVerifiedDate}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
          {locScheme.name}
        </h1>

        <p className="text-xs sm:text-sm text-slate-300 flex items-center">
          <Building className="w-4 h-4 mr-2 text-emerald-400 shrink-0" />
          <span>{locScheme.ministryOrDept}</span>
        </p>

        {/* Entitlement Highlight inside Hero */}
        <div className="mt-4 p-4 bg-white/10 border border-white/15 rounded-xl">
          <span className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider block">
            {t(currentLanguage, 'officialEntitlementHeader')}
          </span>
          <p className="text-sm sm:text-base font-semibold text-white mt-1 leading-snug">
            {locScheme.benefitSummary}
          </p>
          {locScheme.benefitAmount && (
            <div className="mt-2 text-xs sm:text-sm font-bold text-emerald-300 tabular-nums">
              {t(currentLanguage, 'grantAmountLabel')} {locScheme.benefitAmount}
            </div>
          )}
        </div>
      </section>

      {/* Source Verification Alert Banner for Non-Verified or Discontinued Schemes */}
      {scheme.verificationStatus && scheme.verificationStatus !== 'Verified' && (
        <section
          className={`p-4 rounded-2xl border text-xs sm:text-sm ${
            scheme.verificationStatus === 'Discontinued'
              ? 'bg-rose-50 border-rose-200 text-rose-950'
              : 'bg-amber-50 border-amber-200 text-amber-950'
          }`}
        >
          <div className="font-bold">
            Source Verification Notice: {scheme.verificationStatus}
          </div>
          <p className="mt-1 text-xs leading-relaxed">
            {scheme.verificationStatus === 'Discontinued'
              ? 'Authoritative records indicate this scheme has been discontinued or withdrawn. Historical details are preserved here for citizen awareness only.'
              : 'Automated source monitoring flagged a change or temporary check issue on this portal. Confirm current rules and dates directly on the official portal linked below.'}
          </p>
        </section>
      )}

      {/* Personalized Rule Engine Evaluation Verdict */}
      {evaluation && (
        <section
          className={`p-5 rounded-2xl border shadow-2xs ${
            evaluation.status === 'LIKELY_ELIGIBLE'
              ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
              : evaluation.status === 'MORE_INFO_REQUIRED'
              ? 'bg-amber-50/80 border-amber-200 text-amber-950'
              : 'bg-slate-50 border-slate-200 text-slate-800'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div className="flex items-center space-x-2">
              {evaluation.status === 'LIKELY_ELIGIBLE' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
              )}
              <h2 className="font-bold text-sm sm:text-base">
                {evaluation.status === 'LIKELY_ELIGIBLE'
                  ? t(currentLanguage, 'likelyEligibleModalTitle')
                  : evaluation.status === 'MORE_INFO_REQUIRED'
                  ? t(currentLanguage, 'moreInfoModalTitle')
                  : t(currentLanguage, 'doesNotMatchModalTitle')}
              </h2>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-lg bg-white border border-slate-200 tabular-nums">
              {t(currentLanguage, 'matchScoreLabel', { score: evaluation.matchScore })}
            </span>
          </div>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
            {evaluation.reasonSummary}
          </p>

          {evaluation.detailedRuleChecks && evaluation.detailedRuleChecks.length > 0 && (
            <div className="mt-4 pt-3 border-t border-slate-200/80 space-y-2">
              <span className="text-[11px] font-bold uppercase text-slate-600 block">
                {t(currentLanguage, 'ruleAuditTrail')}
              </span>
              {evaluation.detailedRuleChecks.map((rule, idx) => (
                <div
                  key={idx}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs py-1.5 border-b border-slate-200/40 last:border-b-0"
                >
                  <div className="flex items-start sm:items-center space-x-2">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 mt-1 sm:mt-0 ${
                        rule.satisfied
                          ? 'bg-emerald-600'
                          : rule.isMissingInfo
                          ? 'bg-amber-500'
                          : 'bg-rose-500'
                      }`}
                    />
                    <div>
                      <span className="font-semibold text-[#0F2942]">{rule.ruleName}: </span>
                      <span className="text-slate-600">{rule.description}</span>
                    </div>
                  </div>
                  <span className="text-[11px] font-medium text-slate-500 pl-4 sm:pl-2 shrink-0 tabular-nums">
                    {rule.isMissingInfo
                      ? t(currentLanguage, 'pendingInput')
                      : rule.userValueDescription}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Scheme Overview */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs space-y-2">
        <h2 className="text-xs font-bold text-[#0F2942] uppercase tracking-wider">
          {t(currentLanguage, 'schemeOverview')}
        </h2>
        <p className="text-sm text-slate-700 leading-relaxed">
          {locScheme.detailedDescription || locScheme.briefDescription}
        </p>
      </section>

      {/* Scroll-Autoplay Friendly Walkthrough Video */}
      <section className="bg-white rounded-2xl border border-slate-200 p-3 sm:p-6 shadow-2xs space-y-3">
        <div className="flex items-start space-x-2.5 px-1 sm:px-0">
          <div className="p-2 rounded-xl bg-[#0F2942] text-emerald-400 shrink-0">
            <Video className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[#0F2942]">
              {t(currentLanguage, 'watchVideoTitle', { lang: langMeta.nativeLabel })}
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
              {t(currentLanguage, 'watchVideoSub', { lang: langMeta.nativeLabel })}
            </p>
          </div>
        </div>

        <SchemeExplainerVideo
          currentLanguage={currentLanguage}
          scheme={scheme}
          evaluation={evaluation}
        />
      </section>

      {/* Step-by-Step Application Procedure on Official Portal */}
      <section className="rounded-2xl border border-emerald-200 bg-emerald-50/45 p-5 sm:p-6 space-y-4 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-emerald-200">
          <div>
            <h2 className="text-xs sm:text-sm font-bold text-[#0F2942] uppercase tracking-wider">
              {t(currentLanguage, 'portalStepsBannerTitle')}
            </h2>
            <div className="flex flex-wrap items-center gap-1.5 mt-1.5 text-xs sm:text-sm">
              <Globe className="w-4 h-4 text-emerald-700 shrink-0" />
              <span className="text-slate-600 font-medium">
                {t(currentLanguage, 'portalLinkLabel')}
              </span>
              <a
                href={scheme.officialApplicationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono font-bold text-emerald-800 hover:underline break-all"
              >
                {scheme.officialApplicationUrl}
              </a>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
            <button
              type="button"
              onClick={handleCopyPortalUrl}
              className="min-h-[38px] px-3.5 py-1.5 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-[#0F2942] flex items-center space-x-1.5 transition-colors cursor-pointer"
            >
              {copiedUrl ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  <span className="text-emerald-800">{t(currentLanguage, 'copiedLinkBtn')}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                  <span>{t(currentLanguage, 'copyPortalLinkBtn')}</span>
                </>
              )}
            </button>

            <a
              href={scheme.officialApplicationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[38px] px-4 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-colors shadow-2xs"
            >
              <span>{t(currentLanguage, 'applyOfficial')}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <ol className="space-y-2.5">
          {locScheme.applicationProcedure.map((step, idx) => (
            <li
              key={idx}
              className="flex items-start space-x-3 text-xs sm:text-sm text-slate-700 bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs"
            >
              <span className="w-6 h-6 rounded-full bg-[#0F2942] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                {idx + 1}
              </span>
              <span className="leading-relaxed">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Required Documents Checklist */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs space-y-3">
        <h2 className="text-xs font-bold text-[#0F2942] uppercase tracking-wider">
          {t(currentLanguage, 'requiredDocsChecklist')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {locScheme.requiredDocuments.map((doc, idx) => (
            <div
              key={idx}
              className="flex items-start space-x-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm text-slate-700"
            >
              <FileText className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>{doc}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Source Traceability & Audit Metadata (Part 3 & 4) */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs space-y-3">
        <h2 className="text-xs font-bold text-[#0F2942] uppercase tracking-wider">
          Official Source Traceability & Freshness Record
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
            <span className="text-slate-500 block">Official Source</span>
            <a
              href={scheme.sourceUrl || scheme.officialApplicationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-emerald-800 hover:underline inline-flex items-center space-x-1 mt-0.5"
            >
              <span>{scheme.officialSourceName || scheme.ministryOrDept}</span>
              <ExternalLink className="w-3 h-3 shrink-0" />
            </a>
          </div>
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl tabular-nums">
            <span className="text-slate-500 block">Verification Status · Version</span>
            <span className="font-semibold text-[#0F2942] mt-0.5 block">
              {scheme.verificationStatus || 'Verified'} · v{scheme.dataVersion || 1}
            </span>
          </div>
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl tabular-nums">
            <span className="text-slate-500 block">Application Window</span>
            <span className="font-semibold text-[#0F2942] mt-0.5 block">
              {scheme.applicationOpeningDate || scheme.applicationClosingDate
                ? `${scheme.applicationOpeningDate || 'Open'} — ${scheme.applicationClosingDate || 'Rolling'}`
                : 'Ongoing / Check Official Portal'}
            </span>
          </div>
        </div>
        {scheme.dataLicense && (
          <p className="text-[11px] text-slate-500">
            Data license: {scheme.dataLicense}
          </p>
        )}
        {scheme.otherOfficialReferences && scheme.otherOfficialReferences.length > 0 && (
          <div className="pt-2 border-t border-slate-100 text-xs">
            <span className="font-semibold text-slate-700 mr-2">Cross-referenced Official Portals:</span>
            {scheme.otherOfficialReferences.map((ref, idx) => (
              <a
                key={idx}
                href={ref.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-800 hover:underline mr-3 inline-flex items-center space-x-1"
              >
                <span>{ref.sourceName}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            ))}
          </div>
        )}
      </section>

      {/* Guidance Disclaimer Notice */}
      <div className="p-4 bg-slate-100 rounded-2xl border border-slate-200 text-xs text-slate-600 leading-relaxed">
        <strong className="text-[#0F2942]">{t(currentLanguage, 'modalAdvisoryTitle')}</strong>{' '}
        {t(currentLanguage, 'modalAdvisoryBody')}
      </div>
    </div>
  );
};
