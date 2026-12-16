import React from 'react';
import { Shield, ExternalLink, HelpCircle, CheckCircle2, Phone } from 'lucide-react';
import { LanguageCode } from '../types';
import { t } from '../i18n/languages';

interface FooterProps {
  currentLanguage: LanguageCode;
  onOpenChatbot: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  currentLanguage,
  onOpenChatbot
}) => {
  return (
    <footer className="bg-[#0F2942] text-slate-300 border-t border-slate-800 pt-10 pb-8 mt-14 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8 pb-8 border-b border-slate-700/70">
          {/* Brand info */}
          <div className="space-y-3.5 md:col-span-2">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-slate-800/80 border border-emerald-500/30 flex items-center justify-center">
                <Shield className="w-4 h-4 text-emerald-400" />
              </div>
              <span className="font-bold text-lg text-white tracking-tight">
                {t(currentLanguage, 'brandFirst')}{' '}
                <span className="text-emerald-400">{t(currentLanguage, 'brandSecond')}</span>
              </span>
            </div>
            <p className="text-xs text-slate-300/90 leading-relaxed max-w-lg">
              {t(currentLanguage, 'tagline')} {t(currentLanguage, 'footerDesc')}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-300 pt-1">
              <span className="inline-flex items-center space-x-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{t(currentLanguage, 'footerTrust1')}</span>
              </span>
              <span className="inline-flex items-center space-x-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{t(currentLanguage, 'footerTrust2')}</span>
              </span>
            </div>
          </div>

          {/* Official Portals Quick Links */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
              {t(currentLanguage, 'footerPortalsHeader')}
            </h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>
                <a
                  href="https://scholarships.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-emerald-300 inline-flex items-center space-x-1.5 transition-colors"
                >
                  <span>National Scholarship Portal (NSP)</span>
                  <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
                </a>
              </li>
              <li>
                <a
                  href="https://pmkisan.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-emerald-300 inline-flex items-center space-x-1.5 transition-colors"
                >
                  <span>PM-KISAN</span>
                  <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
                </a>
              </li>
              <li>
                <a
                  href="https://beneficiary.nha.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-emerald-300 inline-flex items-center space-x-1.5 transition-colors"
                >
                  <span>Ayushman Bharat (PM-JAY)</span>
                  <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
                </a>
              </li>
              <li>
                <a
                  href="https://pmvishwakarma.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-emerald-300 inline-flex items-center space-x-1.5 transition-colors"
                >
                  <span>PM Vishwakarma</span>
                  <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
                </a>
              </li>
              <li>
                <a
                  href="https://pfms.nic.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-emerald-300 inline-flex items-center space-x-1.5 transition-colors"
                >
                  <span>PFMS DBT Tracker</span>
                  <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
                </a>
              </li>
            </ul>
          </div>

          {/* Citizen Assistance */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
              {t(currentLanguage, 'footerAssistHeader')}
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={onOpenChatbot}
                  className="hover:text-emerald-300 inline-flex items-center space-x-1.5 text-left transition-colors cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{t(currentLanguage, 'footerAskChatbot')}</span>
                </button>
              </li>
              <li className="flex items-center space-x-1.5 text-slate-300">
                <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{t(currentLanguage, 'helpline')}</span>
              </li>
              <li className="pt-1 text-slate-400 text-[11px] leading-relaxed">
                {t(currentLanguage, 'footerNearestHelp')}
              </li>
            </ul>
          </div>
        </div>

        {/* Mandatory Advisory Notice Box */}
        <div className="bg-slate-900/50 border border-slate-700/80 rounded-xl p-4 text-[11px] leading-relaxed text-slate-300/90 space-y-1.5">
          <p className="font-semibold text-white">
            {t(currentLanguage, 'officialDisclaimer')}
          </p>
          <p>{t(currentLanguage, 'footerAdvisoryFull')}</p>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-400 gap-2 text-center sm:text-left">
          <p>{t(currentLanguage, 'footerCopyright')}</p>
          <p>{t(currentLanguage, 'footerPoweredBy')}</p>
        </div>
      </div>
    </footer>
  );
};
