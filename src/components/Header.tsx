import React, { useState } from 'react';
import { Shield, Globe, MessageSquareText, Bookmark, Menu, X, Home, Layers, User, ShieldCheck } from 'lucide-react';
import { LanguageCode, AppUser } from '../types';
import { SUPPORTED_LANGUAGES, t } from '../i18n/languages';

interface HeaderProps {
  currentLanguage: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  user: AppUser | null;
  savedCount: number;
  activeView: string;
  onOpenDashboard: () => void;
  onOpenVerification?: () => void;
  onOpenChatbot: () => void;
  onOpenAuth: () => void;
  onNavigateHome: () => void;
  onNavigateAllSchemes: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentLanguage,
  onLanguageChange,
  user,
  savedCount,
  activeView,
  onOpenDashboard,
  onOpenVerification,
  onOpenChatbot,
  onOpenAuth,
  onNavigateHome,
  onNavigateAllSchemes
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleMobileAction = (action: () => void) => {
    setMobileMenuOpen(false);
    action();
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
      {/* Subtle Civic Tricolor Ribbon */}
      <div className="h-1 w-full bg-gradient-to-r from-[#FF9933] via-slate-100 to-[#138808]" />

      {/* Main Single-Row Navbar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Zone 1: Brand Emblem & Title */}
        <button
          type="button"
          onClick={() => handleMobileAction(onNavigateHome)}
          className="flex items-center space-x-2.5 sm:space-x-3 cursor-pointer group text-left min-w-0 shrink"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#0F2942] text-white flex items-center justify-center shadow-2xs group-hover:bg-[#163B5E] transition-colors shrink-0">
            <Shield className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="min-w-0">
            <div className="font-extrabold text-base sm:text-xl tracking-tight text-[#0F2942] truncate leading-tight">
              {t(currentLanguage, 'brandFirst')}{' '}
              <span className="text-emerald-700">{t(currentLanguage, 'brandSecond')}</span>
            </div>
            <p className="text-[11px] text-slate-600 hidden md:block truncate">
              {t(currentLanguage, 'tagline')}
            </p>
          </div>
        </button>

        {/* Zone 2: Desktop Navigation Links */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center space-x-2">
          <button
            type="button"
            onClick={onNavigateHome}
            className={`px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap border-b-2 ${
              activeView === 'home'
                ? 'border-emerald-700 text-[#0F2942]'
                : 'border-transparent text-slate-600 hover:text-[#0F2942]'
            }`}
          >
            {t(currentLanguage, 'homeBtn')}
          </button>

          <button
            type="button"
            onClick={onNavigateAllSchemes}
            className={`px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap border-b-2 ${
              activeView === 'all_schemes'
                ? 'border-emerald-700 text-[#0F2942]'
                : 'border-transparent text-slate-600 hover:text-[#0F2942]'
            }`}
          >
            {t(currentLanguage, 'allSchemes')}
          </button>

          <button
            type="button"
            onClick={onOpenDashboard}
            className={`px-3 py-2 text-xs font-semibold transition-colors cursor-pointer flex items-center space-x-1.5 whitespace-nowrap border-b-2 ${
              activeView === 'dashboard'
                ? 'border-emerald-700 text-[#0F2942]'
                : 'border-transparent text-slate-600 hover:text-[#0F2942]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>{t(currentLanguage, 'dashboard')}</span>
            {savedCount > 0 && (
              <span className="px-1.5 py-0.2 text-[10px] font-bold bg-emerald-700 text-white rounded-full tabular-nums">
                {savedCount}
              </span>
            )}
          </button>

          {onOpenVerification && (
            <button
              type="button"
              onClick={onOpenVerification}
              className={`px-3 py-2 text-xs font-semibold transition-colors cursor-pointer flex items-center space-x-1.5 whitespace-nowrap border-b-2 ${
                activeView === 'verification'
                  ? 'border-emerald-700 text-[#0F2942]'
                  : 'border-transparent text-slate-600 hover:text-[#0F2942]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Verification</span>
            </button>
          )}
        </nav>

        {/* Zone 3: Language, Help Desk, Account & Mobile Menu */}
        <div className="flex items-center space-x-1.5 sm:space-x-2.5 shrink-0">
          {/* Sawaal Saathi Help Desk */}
          <button
            type="button"
            onClick={() => handleMobileAction(onOpenChatbot)}
            className="hidden sm:inline-flex items-center space-x-1.5 px-3 py-2 min-h-[40px] text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <MessageSquareText className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{t(currentLanguage, 'chatbotShortName')}</span>
          </button>

          {/* Bookmark quick button on tablet/mobile (compact, clear badge) */}
          <button
            type="button"
            onClick={() => handleMobileAction(onOpenDashboard)}
            className="lg:hidden relative min-w-[40px] min-h-[40px] p-2 text-slate-700 hover:text-[#0F2942] hover:bg-slate-100 rounded-lg transition-colors cursor-pointer flex items-center justify-center"
            title={t(currentLanguage, 'dashboardTitleAttr')}
            aria-label={t(currentLanguage, 'dashboardTitleAttr')}
          >
            <Bookmark className="w-5 h-5" />
            {savedCount > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 bg-emerald-700 text-white text-[10px] font-bold rounded-full flex items-center justify-center tabular-nums">
                {savedCount}
              </span>
            )}
          </button>

          {/* Language Selector (Always visible, bounded width on mobile) */}
          <div className="relative flex items-center">
            <Globe className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 pointer-events-none" />
            <select
              value={currentLanguage}
              onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
              aria-label={t(currentLanguage, 'changeLanguage')}
              className="pl-7 pr-2 sm:pr-3 py-2 min-h-[40px] max-w-[102px] sm:max-w-none text-xs font-semibold bg-slate-100 text-slate-800 border border-slate-200 rounded-lg hover:bg-slate-200/70 focus:outline-hidden focus:ring-2 focus:ring-emerald-600 cursor-pointer truncate"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeLabel}
                </option>
              ))}
            </select>
          </div>

          {/* Account / Sign In (Desktop & Tablet) */}
          {user ? (
            <button
              type="button"
              onClick={() => handleMobileAction(onOpenDashboard)}
              className="hidden sm:flex items-center space-x-2 pl-2 pr-3 py-1.5 min-h-[40px] bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <div className="w-6 h-6 rounded-full bg-[#0F2942] text-white text-xs font-bold flex items-center justify-center">
                {user.name ? user.name[0].toUpperCase() : 'C'}
              </div>
              <span className="text-xs font-semibold text-slate-800 max-w-[90px] truncate hidden md:inline">
                {user.name || t(currentLanguage, 'registeredCitizen')}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleMobileAction(onOpenAuth)}
              className="hidden sm:inline-flex items-center px-3.5 py-2 min-h-[40px] text-xs font-bold bg-[#0F2942] text-white rounded-lg hover:bg-[#163B5E] transition-colors shadow-2xs cursor-pointer whitespace-nowrap"
            >
              {t(currentLanguage, 'login')}
            </button>
          )}

          {/* Mobile Hamburger Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden min-w-[44px] min-h-[44px] p-2 text-slate-700 hover:text-[#0F2942] hover:bg-slate-100 rounded-lg transition-colors cursor-pointer flex items-center justify-center"
            aria-label="Menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Panel */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-3 space-y-2 shadow-md">
          <button
            type="button"
            onClick={() => handleMobileAction(onNavigateHome)}
            className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center space-x-3 transition-colors cursor-pointer ${
              activeView === 'home'
                ? 'bg-emerald-50 text-emerald-800'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Home className="w-4 h-4 shrink-0" />
            <span>{t(currentLanguage, 'homeBtn')}</span>
          </button>

          <button
            type="button"
            onClick={() => handleMobileAction(onNavigateAllSchemes)}
            className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center space-x-3 transition-colors cursor-pointer ${
              activeView === 'all_schemes'
                ? 'bg-emerald-50 text-emerald-800'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Layers className="w-4 h-4 shrink-0" />
            <span>{t(currentLanguage, 'allSchemes')}</span>
          </button>

          <button
            type="button"
            onClick={() => handleMobileAction(onOpenDashboard)}
            className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-between transition-colors cursor-pointer ${
              activeView === 'dashboard'
                ? 'bg-emerald-50 text-emerald-800'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <span className="flex items-center space-x-3">
              <Bookmark className="w-4 h-4 shrink-0" />
              <span>{t(currentLanguage, 'dashboard')}</span>
            </span>
            {savedCount > 0 && (
              <span className="px-2 py-0.5 text-xs font-bold bg-emerald-700 text-white rounded-full tabular-nums">
                {savedCount}
              </span>
            )}
          </button>

          {onOpenVerification && (
            <button
              type="button"
              onClick={() => handleMobileAction(onOpenVerification)}
              className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center space-x-3 transition-colors cursor-pointer ${
                activeView === 'verification'
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Verification & Coverage</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => handleMobileAction(onOpenChatbot)}
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center space-x-3 cursor-pointer"
          >
            <MessageSquareText className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{t(currentLanguage, 'chatbotShortName')}</span>
          </button>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
            {user ? (
              <button
                type="button"
                onClick={() => handleMobileAction(onOpenDashboard)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-100 text-slate-800 text-sm font-semibold flex items-center space-x-2.5 cursor-pointer"
              >
                <User className="w-4 h-4 text-[#0F2942]" />
                <span className="truncate">{user.name || t(currentLanguage, 'registeredCitizen')}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleMobileAction(onOpenAuth)}
                className="w-full min-h-[44px] px-4 py-2.5 bg-[#0F2942] hover:bg-[#163B5E] text-white rounded-xl text-sm font-bold text-center cursor-pointer"
              >
                {t(currentLanguage, 'login')}
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
