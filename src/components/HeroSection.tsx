import React, { useMemo, useState } from 'react';
import {
  Mic,
  FileText,
  Upload,
  CheckCircle2,
  ArrowRight,
  MessageSquareText,
  Landmark
} from 'lucide-react';
import { LanguageCode, GovernmentScheme } from '../types';
import { OFFICIAL_GOVERNMENT_SCHEMES } from '../data/schemesData';
import { t, getLocalizedSchemeCategory } from '../i18n/languages';

interface HeroSectionProps {
  currentLanguage: LanguageCode;
  schemes?: GovernmentScheme[];
  onSelectTypeRequirement: () => void;
  onSelectSpeakRequirement: () => void;
  onOpenChatbot: () => void;
  onSelectManualForm: () => void;
  onSelectDocumentUpload: () => void;
  onBrowseAllSchemes: () => void;
  onBrowseCategory?: (category: string) => void;
}

const DIRECTORY_CATEGORIES = [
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

const HERO_PHOTO_URL = new URL(
  '../assets/images/india_citizen_support_hero_1797265894145.jpg',
  import.meta.url
).href;

export const HeroSection: React.FC<HeroSectionProps> = ({
  currentLanguage,
  schemes,
  onSelectTypeRequirement,
  onSelectSpeakRequirement,
  onOpenChatbot,
  onSelectManualForm,
  onSelectDocumentUpload,
  onBrowseAllSchemes,
  onBrowseCategory
}) => {
  const [imageFailed, setImageFailed] = useState(false);
  const activeSchemes = schemes && schemes.length > 0 ? schemes : OFFICIAL_GOVERNMENT_SCHEMES;

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const scheme of activeSchemes) {
      counts[scheme.category] = (counts[scheme.category] || 0) + 1;
    }
    return counts;
  }, [activeSchemes]);

  const totalSchemesCount = activeSchemes.length;

  return (
    <div className="bg-[#F7F9FC]">
      {/* Split Civic Editorial Hero */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Unboxed Editorial Copy & Primary Actions */}
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                {t(currentLanguage, 'heroBadge')}
              </p>

              <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold text-[#0F2942] tracking-tight leading-[1.15]">
                {t(currentLanguage, 'heroTitleLine1')}
                <br />
                <span className="text-emerald-700">{t(currentLanguage, 'heroTitleLine2')}</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-700 leading-relaxed max-w-2xl">
                {t(currentLanguage, 'subtitle')}
              </p>

              <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
                {t(currentLanguage, 'heroHelperNote')}
              </p>

              {/* Dominant Primary CTA + Secondary Voice Action */}
              <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-3">
                <button
                  type="button"
                  onClick={onSelectTypeRequirement}
                  className="min-h-[48px] px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm rounded-xl shadow-xs transition-colors cursor-pointer inline-flex items-center justify-center space-x-2 whitespace-nowrap"
                >
                  <span>{t(currentLanguage, 'startQuickQuiz')}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={onSelectSpeakRequirement}
                  className="min-h-[48px] px-5 py-3 bg-white hover:bg-slate-50 text-[#0F2942] border border-slate-300 hover:border-[#0F2942] font-semibold text-sm rounded-xl transition-colors cursor-pointer inline-flex items-center justify-center space-x-2 whitespace-nowrap"
                >
                  <Mic className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>{t(currentLanguage, 'startVoiceAssistant')}</span>
                </button>
              </div>

              {/* Quiet Secondary Text Links */}
              <div className="pt-1 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm">
                <button
                  type="button"
                  onClick={onBrowseAllSchemes}
                  className="min-h-[36px] text-[#0F2942] hover:text-emerald-800 font-semibold underline underline-offset-4 cursor-pointer inline-flex items-center space-x-1"
                >
                  <span>{t(currentLanguage, 'browseAllSchemes')}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={onOpenChatbot}
                  className="min-h-[36px] text-slate-700 hover:text-emerald-800 font-medium underline underline-offset-4 cursor-pointer inline-flex items-center space-x-1.5"
                >
                  <MessageSquareText className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span>{t(currentLanguage, 'askChatbot')}</span>
                </button>
              </div>

              {/* Clean Trust Baseline */}
              <div className="pt-4 border-t border-slate-200/80 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600">
                <div className="flex items-center space-x-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>{t(currentLanguage, 'trustDeterministic')}</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>{t(currentLanguage, 'trustOfficialLinks')}</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Central · 28 States · 8 Union Territories</span>
                </div>
              </div>
            </div>

            {/* Right Column: Authentic Civic Editorial Photograph */}
            <div className="lg:col-span-5">
              <figure className="rounded-xl border border-slate-200 overflow-hidden bg-slate-100 shadow-xs">
                {!imageFailed ? (
                  <img
                    src={HERO_PHOTO_URL}
                    alt={t(currentLanguage, 'heroPhotoCaption')}
                    referrerPolicy="no-referrer"
                    onError={() => setImageFailed(true)}
                    className="w-full aspect-[4/3] object-cover block"
                  />
                ) : (
                  <div className="w-full aspect-[4/3] bg-gradient-to-br from-[#0F2942] via-[#173B5E] to-emerald-900 p-6 flex flex-col justify-between text-white">
                    <div className="flex items-center justify-between">
                      <Landmark className="w-7 h-7 text-emerald-300" />
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-200 tabular-nums">
                        {t(currentLanguage, 'schemesCountLabel', { count: totalSchemesCount })}
                      </span>
                    </div>
                    <div>
                      <p className="text-lg font-bold leading-snug">
                        {t(currentLanguage, 'heroTitleLine1')} {t(currentLanguage, 'heroTitleLine2')}
                      </p>
                      <p className="text-xs text-slate-200 mt-1.5">
                        {t(currentLanguage, 'heroPhotoCaption')}
                      </p>
                    </div>
                  </div>
                )}
                <figcaption className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 text-xs text-slate-600 font-medium">
                  {t(currentLanguage, 'heroPhotoCaption')}
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* Section 1: Browse Schemes by Category Directory */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
          <h2 className="text-lg sm:text-xl font-bold text-[#0F2942]">
            {t(currentLanguage, 'exploreByCategory')}
          </h2>
          <button
            type="button"
            onClick={onBrowseAllSchemes}
            className="text-xs sm:text-sm font-semibold text-emerald-800 hover:text-emerald-950 inline-flex items-center space-x-1 cursor-pointer self-start sm:self-auto"
          >
            <span>{t(currentLanguage, 'browseAllSchemes')}</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {DIRECTORY_CATEGORIES.map((category) => {
            const count = categoryCounts[category] || 0;
            return (
              <button
                key={category}
                type="button"
                onClick={() =>
                  onBrowseCategory ? onBrowseCategory(category) : onBrowseAllSchemes()
                }
                className="group text-left bg-white hover:bg-emerald-50/40 border border-slate-200 hover:border-emerald-600 rounded-xl p-4 transition-colors cursor-pointer flex flex-col justify-between min-h-[88px]"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-bold text-[#0F2942] group-hover:text-emerald-900 leading-snug">
                    {getLocalizedSchemeCategory(category, currentLanguage)}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-700 group-hover:translate-x-0.5 transition-all shrink-0 mt-0.5" />
                </div>
                <span className="text-xs text-slate-500 mt-2 tabular-nums">
                  {t(currentLanguage, 'schemesCountLabel', { count })}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={onBrowseAllSchemes}
            className="group text-left bg-[#0F2942] hover:bg-[#163B5E] text-white border border-[#0F2942] rounded-xl p-4 transition-colors cursor-pointer flex flex-col justify-between min-h-[88px]"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-sm font-bold leading-snug">
                {t(currentLanguage, 'allSchemes')}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-emerald-300 group-hover:translate-x-0.5 transition-transform shrink-0 mt-0.5" />
            </div>
            <span className="text-xs text-slate-200 mt-2 tabular-nums">
              {t(currentLanguage, 'schemesCountLabel', { count: totalSchemesCount })}
            </span>
          </button>
        </div>
      </section>

      {/* Section 2: How This Portal Helps You + Other Ways to Start */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          <h2 className="text-lg sm:text-xl font-bold text-[#0F2942] mb-6">
            {t(currentLanguage, 'howItWorksTitle')}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            <div className="pt-4 border-t-2 border-emerald-700">
              <span className="text-xs font-bold text-emerald-800 tabular-nums tracking-wider">
                01.
              </span>
              <h3 className="text-base font-bold text-[#0F2942] mt-1.5">
                {t(currentLanguage, 'howStep1Title')}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                {t(currentLanguage, 'howStep1Desc')}
              </p>
            </div>

            <div className="pt-4 border-t-2 border-slate-300">
              <span className="text-xs font-bold text-slate-500 tabular-nums tracking-wider">
                02.
              </span>
              <h3 className="text-base font-bold text-[#0F2942] mt-1.5">
                {t(currentLanguage, 'howStep2Title')}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                {t(currentLanguage, 'howStep2Desc')}
              </p>
            </div>

            <div className="pt-4 border-t-2 border-slate-300">
              <span className="text-xs font-bold text-slate-500 tabular-nums tracking-wider">
                03.
              </span>
              <h3 className="text-base font-bold text-[#0F2942] mt-1.5">
                {t(currentLanguage, 'howStep3Title')}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                {t(currentLanguage, 'howStep3Desc')}
              </p>
            </div>
          </div>

          {/* Quiet Alternative Entry Row */}
          <div className="mt-8 pt-6 border-t border-slate-200">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              {t(currentLanguage, 'otherWaysTitle')}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={onSelectDocumentUpload}
                className="min-h-[56px] px-4 py-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-left transition-colors cursor-pointer flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#0F2942] leading-snug">
                    {t(currentLanguage, 'uploadDocument')}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                    {t(currentLanguage, 'uploadDocumentSub')}
                  </div>
                </div>
                <Upload className="w-4 h-4 text-slate-500 shrink-0" />
              </button>

              <button
                type="button"
                onClick={onSelectManualForm}
                className="min-h-[56px] px-4 py-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-left transition-colors cursor-pointer flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#0F2942] leading-snug">
                    {t(currentLanguage, 'manualEntry')}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                    {t(currentLanguage, 'manualEntrySub')}
                  </div>
                </div>
                <FileText className="w-4 h-4 text-slate-500 shrink-0" />
              </button>

              <button
                type="button"
                onClick={onOpenChatbot}
                className="min-h-[56px] px-4 py-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-left transition-colors cursor-pointer flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#0F2942] leading-snug">
                    {t(currentLanguage, 'askChatbot')}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                    {t(currentLanguage, 'askChatbotSub')}
                  </div>
                </div>
                <MessageSquareText className="w-4 h-4 text-emerald-700 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
