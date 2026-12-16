import React from 'react';
import {
  Bookmark,
  User,
  ExternalLink,
  Trash2,
  Calendar,
  LogOut,
  ArrowLeft
} from 'lucide-react';
import { AppUser, CitizenProfile, GovernmentScheme, LanguageCode } from '../types';
import { OFFICIAL_GOVERNMENT_SCHEMES } from '../data/schemesData';
import {
  t,
  getLocalizedState,
  getLocalizedCategory,
  getLocalizedOccupation
} from '../i18n/languages';
import { getLocalizedScheme } from '../i18n/schemes';

interface UserDashboardProps {
  currentLanguage: LanguageCode;
  user: AppUser | null;
  savedSchemeIds: string[];
  savedProfile: CitizenProfile | null;
  onToggleSave: (schemeId: string) => void;
  onLogout: () => void;
  onOpenAuth: () => void;
  onStartDiscovery: () => void;
  onClose: () => void;
  onNavigateResults?: () => void;
  onSelectScheme?: (scheme: GovernmentScheme) => void;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({
  currentLanguage,
  user,
  savedSchemeIds,
  savedProfile,
  onToggleSave,
  onLogout,
  onOpenAuth,
  onStartDiscovery,
  onClose,
  onNavigateResults,
  onSelectScheme
}) => {
  const savedSchemes = OFFICIAL_GOVERNMENT_SCHEMES.filter(s => savedSchemeIds.includes(s.id));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 font-sans">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-6 border-b border-slate-200 gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 block">
            {t(currentLanguage, 'dashboardBadge')}
          </span>
          <h1 className="text-xl sm:text-3xl font-extrabold text-[#0F2942] mt-1">
            {t(currentLanguage, 'dashboardTitle')}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onNavigateResults && (
            <button
              type="button"
              onClick={onNavigateResults}
              className="min-h-[40px] px-3.5 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-xl text-xs font-bold text-[#0F2942] flex items-center space-x-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t(currentLanguage, 'prevMatchedSchemes')}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-3.5 py-2 bg-[#0F2942] hover:bg-[#163B5E] text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
          >
            {t(currentLanguage, 'homeBtn')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Citizen Identity & Profile Card */}
        <div className="space-y-5">
          {/* Account Status Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-[#0F2942] text-emerald-400 font-bold text-lg flex items-center justify-center shrink-0">
                {user ? user.name?.[0].toUpperCase() || 'C' : 'G'}
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-sm text-[#0F2942] truncate">
                  {user ? user.name || t(currentLanguage, 'registeredCitizen') : t(currentLanguage, 'guestCitizen')}
                </h3>
                <p className="text-xs text-slate-500 truncate">
                  {user ? user.email || user.phoneNumber : t(currentLanguage, 'localStorageMode')}
                </p>
                <div className="mt-1">
                  <span className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
                    user && !user.isDemo
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-700'
                  }`}>
                    {user && !user.isDemo
                      ? t(currentLanguage, 'supabaseAuthVerified')
                      : t(currentLanguage, 'demoGuestMode')}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              {user ? (
                <button
                  type="button"
                  onClick={onLogout}
                  className="min-h-[38px] text-xs text-rose-600 hover:text-rose-800 font-semibold flex items-center space-x-1.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t(currentLanguage, 'logOut')}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="w-full min-h-[42px] py-2 bg-[#0F2942] hover:bg-[#163B5E] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer text-center"
                >
                  {t(currentLanguage, 'signInSync')}
                </button>
              )}
            </div>
          </div>

          {/* Stored Profile Record */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <User className="w-4 h-4 text-emerald-700" />
                <h4 className="font-bold text-xs uppercase tracking-wider text-[#0F2942]">
                  {t(currentLanguage, 'verifiedProfileParams')}
                </h4>
              </div>
            </div>

            {savedProfile && Object.keys(savedProfile).length > 0 ? (
              <div className="mt-2 divide-y divide-slate-100 text-xs">
                <div className="flex justify-between py-2.5 gap-2">
                  <span className="text-slate-500">{t(currentLanguage, 'labelAge')}</span>
                  <span className="font-semibold text-[#0F2942] tabular-nums">
                    {savedProfile.age ? `${savedProfile.age} ${t(currentLanguage, 'yearsUnit')}` : '—'}
                  </span>
                </div>
                <div className="flex justify-between py-2.5 gap-2">
                  <span className="text-slate-500">{t(currentLanguage, 'labelStateDomicile')}</span>
                  <span className="font-semibold text-[#0F2942] text-right">
                    {savedProfile.state ? getLocalizedState(savedProfile.state, currentLanguage) : '—'}
                  </span>
                </div>
                <div className="flex justify-between py-2.5 gap-2">
                  <span className="text-slate-500">{t(currentLanguage, 'labelSocialCategory')}</span>
                  <span className="font-semibold text-[#0F2942] text-right">
                    {savedProfile.casteCategory ? getLocalizedCategory(savedProfile.casteCategory, currentLanguage) : '—'}
                  </span>
                </div>
                <div className="flex justify-between py-2.5 gap-2">
                  <span className="text-slate-500">{t(currentLanguage, 'labelFamilyIncome')}</span>
                  <span className="font-semibold text-[#0F2942] tabular-nums">
                    {savedProfile.annualFamilyIncome !== undefined
                      ? `₹${savedProfile.annualFamilyIncome.toLocaleString('en-IN')}`
                      : '—'}
                  </span>
                </div>
                <div className="flex justify-between py-2.5 gap-2">
                  <span className="text-slate-500">{t(currentLanguage, 'labelOccupationStatus')}</span>
                  <span className="font-semibold text-[#0F2942] text-right">
                    {savedProfile.occupation ? getLocalizedOccupation(savedProfile.occupation, currentLanguage) : '—'}
                  </span>
                </div>
                {savedProfile.currentCourse && (
                  <div className="flex justify-between py-2.5 gap-2">
                    <span className="text-slate-500">{t(currentLanguage, 'labelCourse')}</span>
                    <span className="font-semibold text-[#0F2942] text-right">{savedProfile.currentCourse}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-3 text-center py-4 text-xs text-slate-400">
                <p>{t(currentLanguage, 'noProfileYet')}</p>
                <button
                  type="button"
                  onClick={onStartDiscovery}
                  className="mt-2 text-emerald-700 hover:text-emerald-900 font-semibold underline cursor-pointer"
                >
                  {t(currentLanguage, 'startDiscoveryLink')}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right 2 Columns: Saved Government Schemes */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200">
            <div className="flex items-center space-x-2">
              <Bookmark className="w-5 h-5 text-emerald-700 fill-emerald-700" />
              <h3 className="font-bold text-base text-[#0F2942] tabular-nums">
                {t(currentLanguage, 'bookmarkedSchemesTitle', { count: savedSchemes.length })}
              </h3>
            </div>
            <span className="text-xs text-slate-500">
              {t(currentLanguage, 'savedCscSub')}
            </span>
          </div>

          {savedSchemes.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 sm:p-12 text-center text-slate-500">
              <Bookmark className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-[#0F2942]">
                {t(currentLanguage, 'noBookmarksTitle')}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {t(currentLanguage, 'noBookmarksSub')}
              </p>
              <button
                type="button"
                onClick={onStartDiscovery}
                className="mt-4 min-h-[42px] px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                {t(currentLanguage, 'discoverSchemesNow')}
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {savedSchemes.map((scheme) => {
                const locScheme = getLocalizedScheme(scheme, currentLanguage);
                return (
                  <div
                    key={scheme.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:border-emerald-300 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-semibold text-slate-500 mb-1">
                          <span className="text-emerald-800 font-bold uppercase">
                            {locScheme.displayCategory}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{locScheme.displayJurisdiction}</span>
                        </div>
                        <h4 className="font-bold text-sm sm:text-base text-[#0F2942]">{locScheme.name}</h4>
                      </div>

                      <button
                        type="button"
                        onClick={() => onToggleSave(scheme.id)}
                        className="min-w-[38px] min-h-[38px] text-slate-400 hover:text-rose-600 p-2 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer shrink-0 flex items-center justify-center"
                        title={t(currentLanguage, 'removeBookmarkTooltip')}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                      <span className="text-[10px] font-bold uppercase text-slate-500 block">
                        {t(currentLanguage, 'benefitPrefix')}
                      </span>
                      <p className="font-semibold text-[#0F2942] mt-0.5">{locScheme.benefitSummary}</p>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
                      <span className="text-[11px] text-slate-500 flex items-center tabular-nums">
                        <Calendar className="w-3.5 h-3.5 mr-1 text-slate-400" />
                        {t(currentLanguage, 'verifiedPrefix')}: {scheme.lastVerifiedDate}
                      </span>

                      <div className="flex flex-wrap items-center gap-2">
                        {onSelectScheme && (
                          <button
                            type="button"
                            onClick={() => onSelectScheme(scheme)}
                            className="min-h-[38px] px-3 py-1.5 bg-white hover:bg-slate-100 text-[#0F2942] border border-slate-300 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                          >
                            {t(currentLanguage, 'viewDetails')}
                          </button>
                        )}
                        <a
                          href={scheme.officialApplicationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[38px] px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-2xs flex items-center space-x-1.5"
                        >
                          <span>{t(currentLanguage, 'applyOfficial')}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
